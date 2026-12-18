'use strict'
const $ = selector => document.querySelector(selector)
const names = ['Pine Reach','Ember Rock','Moon Bay']
const icons = (n,k)=>Array.from({length:n},(_,i)=>'<i class="'+(i<k?'on':'')+'"></i>').join('')
const towers=[], cards=[], pictures=[], historyStack=[]
let s=Night.fresh(newSeed(),true), selected=-1, trim=0, hover=-1, sound=false, audio, busy=false
const scene=$('#scene'), table=$('main')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const panel=$('#panel')
function newSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]}
function fit(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1440,innerHeight/900))}
fit()
window.addEventListener('resize',fit)
function chime(notes,decay=.52){
  if(!sound)return
  try{
    audio ||= new AudioContext({latencyHint:'interactive'})
    audio.resume()
    notes.forEach((freq,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.085
      osc.type='sine';osc.frequency.value=freq
      gain.gain.setValueAtTime(.001,t)
      gain.gain.exponentialRampToValueAtTime(.075,t+.009)
      gain.gain.exponentialRampToValueAtTime(.0001,t+decay)
      osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+decay+.02)
    })
  }catch{sound=false;setSound()}
}
function setSound(){
  const b=$('#sound')
  b.title='Turn sound '+(sound?'off':'on');b.setAttribute('aria-label',b.title)
  $('#soundIcon').setAttribute('d',sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 10L21 15M21 10L16 15')
}
$('#sound').onclick=()=>{sound=!sound;setSound();if(!sound){audio?.close();audio=null}else chime([440,660])}
Plates.coast($('#coast'))
Plates.card($('#stock canvas'),5)
names.forEach((name,i)=>{
  const b=document.createElement('button')
  b.className='tower'
  b.innerHTML='<canvas></canvas><i class="lamp"></i><span class="name">'+name+'</span><span class="reading"><span class="level"></span><span class="forecast"></span></span><span class="pips"></span>'
  Plates.plate(b.firstChild,i)
  b.onmouseenter=()=>preview(i)
  b.onmouseleave=()=>preview(-1)
  b.onfocus=()=>preview(i)
  b.onblur=()=>preview(-1)
  b.onclick=()=>place(i)
  $('#beacons').append(b);towers.push(b)
})
Night.types.forEach((name,i)=>{
  const pic=document.createElement('canvas')
  Plates.card(pic,i);pictures.push(pic)
  const b=document.createElement('button')
  b.className='card'
  b.innerHTML='<canvas></canvas><b></b><em></em><span></span>'
  b.onclick=()=>select(i)
  $('#hand').append(b);cards.push(b)
})
function say(title,detail){
  $('#notice').textContent=title
  $('#hint').textContent=detail
}
function info(){
  const last=s.last
  if(selected>=0){
    const card=s.hand[selected]
    say('Choose a beacon',Night.types[card.type]+' adds '+(card.n+trim)+' here. '+Night.effects[card.type]+'. Hover to preview.')
  }else if(!last){
    say('Choose a card',s.tutorial?'Try Anchor 4 on Pine Reach. Watch its light travel to both other towers.':'Match a target exactly. Each light sends +1 to the other towers.')
  }else{
    const n=last.hits.length
    let title=['Choose a card','Beacon lit','Double light','Triple light'][n]
    if(n) title+='  +'+last.points
    if(last.bust.length) title+=(n?'  /  ':'')+'Overflow'
    if(last.bust.length && !n) title='Overflow'
    const details=[]
    if(n)details.push(last.hits.map(i=>names[i]).join(' + ')+' lit.')
    if(last.bust.length) details.push(last.bust.map(i=>names[i]).join(' + ')+' reset to zero.')
    if(last.lost)details.push(stormReport(last)+'.')
    if(Night.targets(last.attack).includes(last.target))details.push(names[last.target]+' guarded.')
    if(!details.length)details.push('Match the target exactly. Going over resets that beacon to zero.')
    say(title,details.join(' '))
  }
}
function stormReport(result,separator=' · '){
  return result.losses.map((loss,i)=>loss?names[i]+' −'+loss:'').filter(Boolean).join(separator)
}
function preview(i){
  if(busy)return
  hover=i
  const a=selected<0||i<0?null:Night.play(s,selected,i,trim)
  const result=a?.last
  towers.forEach((b,j)=>{
    const {v,max}=s.towers[j],raw=result?result.values[j]:v
    const loss=result?.losses[j]||0
    const val=raw-loss
    const lit=val===max,over=val>max
    b.classList.toggle('hit',lit);b.classList.toggle('over',over)
    b.classList.toggle('drained',loss>0)
    const label=over?'Over':lit?'Light!':loss?'−'+loss:result&&j===i&&Night.targets(result.attack).includes(j)?'Guard':val>v?'+'+(val-v):''
    b.querySelector('.forecast').textContent=label
    b.querySelector('.level').innerHTML='<b>'+val+'</b> / '+max
    b.querySelector('.pips').innerHTML=icons(max,Math.min(v,val))
    if(!over)for(let k=v;k<val;k++) b.querySelector('.pips').children[k].className='future'
    b.setAttribute('aria-label',names[j]+', '+val+' of '+max+' '+label)
  })
  const attack=s.storm[0]
  const guarded=result&&Night.targets(attack).includes(i)
  $('#counter').textContent=result?
    [guarded?names[i]+' guarded':'',stormReport(result,'\n')].filter(Boolean).join('\n')||'No light lost':
    attack.second!=null?'Surge hits both. Aim at one to guard it.':'Play on '+names[attack.target]+' to block the storm.'
  if(!result){info();return}
  const count=result.hits.length
  const warning=result.bust.length?'Overflow resets '+result.bust.map(j=>names[j]).join(' and ')+'.':''
  const title=['Send light to '+names[i],'Light one beacon','Double light','Triple light'][count]
  say((warning&&!count?'Overflow':title)+(count?'  +'+result.points:''),[warning, 'Click '+names[i]+' to play.',trim?'Costs 1 oil.':''].join(' '))
}
function hand(){
  cards.forEach((b,i)=>{
    const card=s.hand[i]
    b.hidden=!card
    if(!card)return
    const picked=selected===i, delta=picked?trim:0
    if(b.dataset.type!==String(card.type)){
      b.dataset.type=card.type
      const canvas=b.firstChild,pic=pictures[card.type]
      canvas.width=pic.width;canvas.height=pic.height;canvas.getContext('2d',{willReadFrequently:true}).drawImage(pic,0,0)
    }
    b.setAttribute('aria-pressed',picked)
    b.children[1].textContent=card.n+delta
    b.children[1].className=delta?'changed':''
    b.children[2].textContent=Night.types[card.type]
    b.children[3].textContent=Night.effects[card.type]
    b.setAttribute('aria-label',(card.n+delta)+' '+Night.types[card.type]+', '+Night.effects[card.type])
  })
  $('#beacons').classList.toggle('ready',selected>=0)
  $('#minus').disabled=selected<0||!s.oil||s.hand[selected].n===1
  $('#plus').disabled=selected<0||!s.oil
  $('#minus').setAttribute('aria-pressed',trim===-1)
  $('#plus').setAttribute('aria-pressed',trim===1)
  $('#oilHelp').textContent=!s.oil?'Oil depleted':trim?'1 oil on play':selected<0?'Adjust a card':'Costs 1 oil'
  $('.drops').innerHTML=icons(3,s.oil-Math.abs(trim))
  $('#fuel').textContent=s.oil+'/3'
  $('#oil').setAttribute('aria-label',s.oil+' lamp oil remaining')
}
function showStormHand(){
  const cloud='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 29H10C0 29 0 14 12 14C14 1 34 1 36 16C47 15 49 29 39 29H32"/><path fill="currentColor" d="M22 18L14 33H23L20 45L35 26H26L30 18Z"/></svg>'
  const wave='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 32Q12 32 17 19C22 6 39 6 44 20Q31 15 31 25Q31 32 45 32M3 39Q10 43 17 38Q24 43 31 38Q38 43 45 38"/></svg>'
  $('#storm').innerHTML=s.storm.map((attack,i)=>{
    const surge=attack.second!=null
    const label=surge?Night.targets(attack).map(j=>names[j].split(' ')[0]).join(' + '):names[attack.target]
    return '<div class="squall">'+(surge?wave:cloud)+'<div class="'+(surge?'pair':'')+'"><small>'+['Now','Next','Then'][i]+(surge?' · Surge':'')+'</small>'+label+'</div><b>−'+attack.drain+'</b></div>'
  }).join('')
  towers.forEach((b,i)=>b.classList.toggle('threat',Night.targets(s.storm[0]).includes(i)))
}
function draw(){
  selected=-1;trim=0;hover=-1
  $('#lit').textContent=s.lit;$('#track').innerHTML=icons(Night.goal,s.lit)
  $('#plays').textContent=s.left;$('#score').textContent=s.score
  $('#remaining').textContent=s.deck.length+' in deck'
  $('#stock canvas').style.opacity=s.deck.length?1:.2
  $('#undo').disabled=!historyStack.length
  $('#tip').textContent=s.left===s.limit?'Go over the target and the beacon resets to zero.':
    ['Drift and Ebb wrap around the ends.','Light two or more at once to recover 1 oil.','Click a selected card again to put it back.','Each unused play is worth 40 points on a win.'][s.left%4]
  for(const b of cards)for(const motion of b.getAnimations())if(motion.id==='draw-card')motion.cancel()
  showStormHand();hand();preview(-1)
}
function select(i){
  if(busy||s.end||!s.hand[i])return
  selected=selected===i?-1:i;trim=0;chime([selected<0?247:370])
  hand();preview(-1)
}
function tune(delta){
  if(busy||selected<0 || !s.oil || s.hand[selected].n+delta<1)return
  trim=trim===delta?0:delta;hand();preview(hover);chime([440])
}
$('#minus').onclick=()=>tune(-1)
$('#plus').onclick=()=>tune(1)
function flyToTower(source,destination,duration){
  if(reduced.matches)return Promise.resolve()
  const a=source.getBoundingClientRect(),b=destination.getBoundingClientRect()
  const scale=table.getBoundingClientRect().width/1440
  const dx=(b.left+b.width/2-a.left-a.width/2)/scale
  const dy=(b.top+b.height*.33-a.top-a.height/2)/scale
  const end='translate('+dx+'px,'+dy+'px)'
  const motion=source.animate([{easing:'cubic-bezier(.28,.58,.36,1)'},{transform:end+' scale(.53)',opacity:1,offset:.76},
    {transform:end+' scale(.16)',opacity:0}],{duration,fill:'forwards'})
  return motion.finished
}
function dealFromStock(i,delay=0){
  if(reduced.matches)return
  cards[i].animate([{transform:'translateX('+(-220-i*176)+'px) scale(.7) rotateY(95deg)',opacity:.3},
    {opacity:1,offset:.55},{}],{id:'draw-card',duration:295,delay,fill:'backwards',easing:'cubic-bezier(.2,.76,.24,1)'})
}
const beat=ms=>reduced.matches?Promise.resolve():new Promise(done=>setTimeout(done,ms))
function ignite(j){
  if(reduced.matches)return
  const b=towers[j]
  b.querySelector('.lamp').animate([
    {opacity:1,scale:.24},{opacity:1,scale:.98,offset:.24},{opacity:0,scale:2.05}
  ],{duration:670,easing:'cubic-bezier(.16,.62,.32,1)'})
  b.animate([{boxShadow:'0 0 60px #ffd57b, inset 0 0 28px #ffcf67',filter:'brightness(1.4)'},{}],
    {duration:620,easing:'ease-out'})
}
async function resolveWaves({waves,bust}){
  if(bust.length)chime([196,147],.32)
  let lit=0
  for(const wave of waves){
    // A simultaneous pair shares a downbeat. Only echoes wait for the next beat.
    wave.forEach(ignite)
    for(const note of [523,659,784].slice(lit,lit+wave.length))chime([note],.83)
    lit+=wave.length
    await beat(145)
  }
}
async function strike({attack,losses,lost,target}){
  const squall=$('.squall'),aim=Night.targets(attack)
  const flights=aim.map((j,k)=>{
    let card=squall
    if(k&&!reduced.matches){
      card=squall.cloneNode(true)
      card.setAttribute('aria-hidden','true')
      card.style.cssText='position:absolute;inset:0'
      squall.parentNode.append(card)
    }
    return flyToTower(card,towers[j],185)
  })
  await Promise.all(flights)
  if(lost)chime([147,98],.31)
  else if(aim.includes(target))chime([392,523],.29)
  if(!reduced.matches)losses.forEach((n,j)=>{
    if(n)towers[j].animate([{filter:'brightness(.46) saturate(.45)',translate:'0 5px'},{}],
      {duration:390,easing:'cubic-bezier(.16,.8,.3,1)'})
  })
}
async function place(i){
  if(busy||s.end)return
  if(selected<0){
    say(names[i]+' needs '+(s.towers[i].max-s.towers[i].v)+' more','Choose one of the five cards below, then click this beacon.')
    return
  }
  const a=Night.play(s,selected,i,trim)
  if(!a)return
  preview(i)
  busy=true
  table.classList.add('playing')
  const {index}=a.last
  const played=cards[index]
  played.style.zIndex=5
  chime([294],.18)
  await flyToTower(played,towers[i],225)
  await resolveWaves(a.last)
  await strike(a.last)
  played.getAnimations().forEach(m=>m.cancel())
  played.style.zIndex=''
  historyStack.push(s);s=a;busy=false;draw()
  table.classList.remove('playing')
  if(!s.end)dealFromStock(index)
  if(s.end){
    busy=true
    table.inert=true
    setTimeout(()=>{busy=false;table.inert=false;finish()},reduced.matches?0:560)
  }
}
function undo(){
  if(!busy&&historyStack.length&&!s.end){s=historyStack.pop();draw();chime([330,247])}
}
$('#undo').onclick=undo
function modal(title,html,buttons){
  $('#content').innerHTML='<h2 id="heading">'+title+'</h2>'+html+'<div class="buttons"></div>'
  for(const [label,fn,primary] of buttons){
    const b=document.createElement('button')
    b.textContent=label;b.classList.toggle('main',!!primary)
    b.onclick=()=>{panel.close();fn?.()}
    $('#content .buttons').append(b)
  }
  panel.showModal()
}
function restart(seed,tutorial=false,calm=s.calm){
  historyStack.length=0
  scene.hidden=true;table.hidden=false
  s=Night.fresh(seed,tutorial,calm);draw();chime([294,392])
  cards.forEach((b,i)=>dealFromStock(i,i*65))
}
function newGame(){restart(newSeed())}
function replay(){restart(s.seed,s.tutorial)}
$('#restart').onclick=()=>!busy&&modal('Restart this watch?','<p>Your current progress will be lost. Retry the same deck or shuffle a new one.</p>',[['Keep playing'],['Retry deck',replay],['New deck',newGame,true]])
$('#guide').onclick=()=>!busy&&modal('How to play',`
  <div class="rules">
  <p><b>Light 15 beacons in 22 plays, or 23 on Calm.</b> Pick a card, then hover over a tower to preview. Click to add the big number and draw a replacement.</p>
  <p><b>Hit the target exactly.</b> Each lit tower sends +1 to both others. This can start a chain. Simultaneous echoes add together. Go over and that tower goes dark.</p>
  <p>Lit and overfilled towers sit out the rest of the play. Both reset to zero. Lit towers draw a new target from 7 to 11.</p>
  <p><b>The Storm</b> plays its leftmost card after each chain. It drains the shown amount, down to zero. Aim directly at a tower to guard it. Next and Then advance one place.</p>
  <p><b>Surge</b> takes 1 from each named tower, sparing the one you target directly.</p>
  <p><b>Drift</b> adds 2 to the next tower on the right. <b>Ebb</b> does the same to the left. Both wrap around. <b>Swell</b> adds 1 to both others. <b>Anchor</b> affects only its target.</p>
  <p><b>Oil</b> changes the big number by 1, once per play. A <b>Lens</b> lighting its target and a multi-light play each restore 1 oil, up to 3.</p>
  <p>One, two or three lights earn <b>100, 250 or 450</b> points. Win for 40 more per unused play. Undo is free until the watch ends.</p>
  <p><b>Keys</b> 1–5 select a card, − / + tune it, Q W E play left to right. Esc clears a selection. Z undoes a play.</p>
  </div>`,[['Got it',null,true]])
function showTitle(){
  Plates.headland($('#headland'))
  $('#emblem').append($('h1 svg').cloneNode(true))
  for(const i of [1,0,3]){
    const b=cards[i].cloneNode(true)
    b.disabled=true
    const canvas=b.firstChild,pic=pictures[i]
    canvas.width=pic.width;canvas.height=pic.height
    canvas.getContext('2d',{willReadFrequently:true}).drawImage(pic,0,0)
    $('#souvenirs').append(b)
  }
  const modes=[...document.querySelectorAll('#difficulty button')]
  modes.forEach(b=>b.onclick=()=>modes.forEach(option=>option.setAttribute('aria-pressed',option===b)))
  $('#begin').onclick=()=>restart(s.seed,true,modes[1].getAttribute('aria-pressed')==='true')
  $('#secondary').onclick=$('#guide').onclick
}
function finish(){
  const won=s.end==='win'
  Plates.headland($('#headland'),s.end)
  table.hidden=true;scene.hidden=false;scene.className=s.end
  $('#eyebrow').textContent='Nightwatch   /   '+(won?'Safe passage':'Lost at sea')
  $('#sceneTitle').textContent=won?'Victory':'Defeat'
  $('#verse').textContent=won?'Your beacons brought the fleet home.':'The storm took the coast before dawn.'
  $('#souvenirs').hidden=true
  $('#difficulty').hidden=true
  $('#ledger').hidden=false
  $('#ledger').innerHTML='<small>Final score</small><strong>'+s.score+'</strong><div class="tally">'+
    icons(Night.goal,Math.min(s.lit,Night.goal))+'</div><p>'+s.lit+' / '+Night.goal+' beacons &nbsp; · &nbsp; '+(s.limit-s.left)+' plays &nbsp; · &nbsp; Best chain '+s.best+'</p>'+
    '<div>'+(won?'Includes '+s.left*40+' bonus points for unused plays.':(Night.goal-s.lit)+' more needed. Save oil for a chain.')+'</div>'
  $('#begin').textContent='New watch';$('#begin').onclick=newGame
  $('#secondary').textContent='Retry deck';$('#secondary').onclick=replay
  chime(won?[392,494,587,784,988,1175]:[330,294,196])
  if(won&&!reduced.matches)celebrate()
}
function celebrate(){
  for(let i=0;i<52;i++){
    const star=document.createElement('i'),angle=i*2.4,r=145+Math.random()*235
    $('#flare').append(star)
    const m=star.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0,transform:'translate('+r*Math.cos(angle)+'px,'+r*Math.sin(angle)+'px) scale(.2)'}],
      {duration:1400,delay:i*14,easing:'ease-out'})
    m.onfinish=()=>star.remove()
  }
}
document.addEventListener('keydown',e=>{
  if(busy||!scene.hidden||panel.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  const k=e.key.toLowerCase()
  if('12345'.includes(k))select(Number(k)-1)
  if(['q','w','e'].includes(k))place('qwe'.indexOf(k))
  if(k==='escape'&&selected>=0)select(selected)
  if(k==='z')undo()
  if(k==='-'||k==='+'||k==='=')tune(k==='-'?-1:1)
})
draw()
showTitle()
