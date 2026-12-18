'use strict'
const Night = (() => {
  const limit = 22, goal = 15
  const types = ['Anchor','Drift','Ebb','Swell','Lens']
  const effects = ['Target only','+2 right','+2 left','+1 to both','On light +1 oil']
  function random(s) {
    let x = (s + 0x6D2B79F5) >>> 0
    let k = Math.imul(x ^ x >>> 15, x | 1)
    k ^= k + Math.imul(k ^ k >>> 7, k | 61)
    return [x, ((k ^ k >>> 14) >>> 0) / 4294967296]
  }
  function forecastStorm(key) {
    const [next,r]=random(key)
    const target=Math.floor(r*3), kind=r*3%1
    if(kind<.125)return [next,{target,second:(target+1)%3,drain:1}]
    return [next,{target,drain:kind<.875?1:2}]
  }
  const targets = attack => attack.second==null?[attack.target]:[attack.target,attack.second]
  function fresh(seed,tutorial=false,calm=false) {
    let key = seed
    const roll = n => {
      const [x,r] = random(key)
      key = x
      return Math.floor(n*r)
    }
    const hand = [4,3,5,2,1].map((n,type)=>({n,type}))
    const towers = [{v:5,max:9},{v:9,max:10},{v:6,max:8}]
    const deck = Array.from({length:limit-1},(_,i)=>({n:1+((i+roll(2))%5),type:i%5}))
    for(let i=deck.length-1;i>0;i--){
      let j = roll(i+1)
      ;[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    if(!tutorial){
      deck.push(...hand.splice(0))
      while(hand.length<5)hand.push(deck.splice(roll(deck.length),1)[0])
      for(let i=deck.length-1;i>0;i--){
        const j=roll(i+1)
        ;[deck[i],deck[j]]=[deck[j],deck[i]]
      }
    }
    const storm=[]
    for(let i=0;i<3;i++){
      const [next,card]=forecastStorm(key)
      key=next
      storm.push(card)
    }
    if(tutorial)storm[0]={target:0,drain:2}
    // Keep the same shuffle and forecasts, even when the watch lasts an extra turn.
    if(calm)deck.unshift({n:3,type:0})
    const plays=limit+Number(calm)
    return {seed,key,tutorial,calm,limit:plays,storm,hand,towers,deck,left:plays,lit:0,oil:2,score:0,best:0,busts:0,end:null}
  }
  // Resolve simultaneous hits before each echo. Spent towers cannot react again this turn.
  function resolve(towers,{type,n},target) {
    const adds = [0,0,0], waves = [], bust = [], spent = new Set()
    adds[target] = n
    if(type===1 || type===2) adds[(target+type)%3]=2
    if(type===3) adds[(target+1)%3]=adds[(target+2)%3]=1
    const values = towers.map((t,i)=>t.v+adds[i])
    while(true){
      const hits = []
      towers.forEach(({max},i)=>{
        if(spent.has(i) || values[i]<max) return
        spent.add(i)
        if(values[i]===max) hits.push(i)
        else bust.push(i)
      })
      if(!hits.length) break
      waves.push(hits)
      towers.forEach((_,i)=>{ if(!spent.has(i)) values[i]+=hits.length })
    }
    return {waves,bust,values,hits:waves.flat(),adds}
  }
  // Only the direct target is guarded. Echoes finish before a squall can drain a tower.
  function defendAgainstStorm(towers,attack,target){
    const losses=[0,0,0]
    for(const i of targets(attack)){
      if(i===target)continue
      losses[i]=Math.min(towers[i].v,attack.drain)
      towers[i].v-=losses[i]
    }
    return losses
  }
  function play(s,index,target,trim=0) {
    const card=s.hand[index]
    if(s.end || !card || !s.towers[target] || ![-1,0,1].includes(trim) ||
      (trim && !s.oil) || card.n+trim<1) return null
    const result = resolve(s.towers,{...card,n:card.n+trim},target)
    const {hits,bust,values}=result, count=hits.length
    let key=s.key
    const towers=s.towers.map(({max},i)=>{
      if(hits.includes(i)){
        const [x,r]=random(key)
        key=x
        return {v:0,max:7+Math.floor(r*5)}
      }
      return {v:bust.includes(i)?0:values[i],max}
    })
    const attack=s.storm[0],losses=defendAgainstStorm(towers,attack,target)
    const lost=losses[0]+losses[1]+losses[2]
    const [next,incoming]=forecastStorm(key)
    const storm=[...s.storm.slice(1),incoming]
    const deck=s.deck.slice(), hand=s.hand.slice()
    if(deck.length) hand[index]=deck.pop()
    else hand.splice(index,1)
    const lit=s.lit+count, left=s.left-1
    const end=lit>=goal?'win':left===0?'loss':null
    const oil=Math.min(3,s.oil-Math.abs(trim)+(count>=2?1:0)+
      (card.type===4 && hits.includes(target)?1:0))
    const points=100*count+50*count*(count-1)/2+(end==='win'?left*40:0)
    return {...s,key:next,storm,hand,deck,lit,left,end,towers,oil,score:s.score+points,
      best:Math.max(s.best,count),busts:s.busts+bust.length,last:{...result,points,index,target,trim,attack,lost,losses}}
  }
  return {fresh,resolve,play,targets,limit,goal,types,effects}
})()
if(typeof module!=='undefined') module.exports=Night
