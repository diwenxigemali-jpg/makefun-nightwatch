// Original miniature seascapes. All distances in the plates use a fixed design grid.
'use strict'
const Plates=(()=>{
let c,seed
const tau=2*Math.PI, gold='#e5c188',ink='#123040',ivory='#fff1ce'
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function init(el,w,h,k=2){
  el.width=w*k;el.height=h*k;c=el.getContext('2d',{willReadFrequently:true})
  c.scale(k,k);c.lineJoin='round';c.lineCap='round';seed=8421
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(x,y,u,v,color,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function path(d,fill,stroke,width=1){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function circle(x,y,r,fill,stroke,w=1){
  c.beginPath();c.arc(x,y,r,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function poly(pts,fill,stroke,w=1){path('M'+pts.join('L')+'Z',fill,stroke,w)}
function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function halo(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circle(x,y,r,g)
}
function star(x,y,r,color){
  poly([[x,y-r],[x+r*.17,y-r*.16],[x+r*.72,y],[x+r*.17,y+r*.16],[x,y+r],[x-r*.17,y+r*.16],[x-r*.72,y],[x-r*.17,y-r*.16]],color)
}
function sky(w,h,n){
  for(let j=0;j<n;j++){
    let x=rand()*w,y=rand()*h,r=rand()
    if(r>.96)star(x,y,1.4+rand()*3,ivory)
    else circle(x,y,.2+r*.55,'#ffe9c5a8')
  }
}
function birds(x,y,size){
  for(const [a,b,k] of [[0,0,1],[11,-9,.7],[-9,7,.52]]){
    c.save();c.translate(x+a*size,y+b*size);c.rotate(-.14);c.scale(k*size,k*size)
    path('M-8 -3Q-2 -3 0 0Q3 -4 9 -3Q4 -2 0 2Q-3 -2 -8 -3',ink);c.restore()
  }
}
function grain(amount){
  const image=c.getImageData(0,0,c.canvas.width,c.canvas.height),p=image.data
  for(let i=0;i<p.length;i+=4){
    const d=(rand()+rand()-1)*amount
    p[i]+=d;p[i+1]+=d;p[i+2]+=d
  }
  c.putImageData(image,0,0)
}
function pine(x,y,h,col){
  line(x,y,x,y-h,col,h*.022)
  for(let i=1;i<=17;i++){
    let q=i/18, a=y-h+q*h,b=(.028+q*.16)*h*(.6+rand()*.6)
    poly([[x,a-h*.14],[x+b,a],[x+b*.41,a-h*.014],[x+b*.64,a+h*.024],[x,a],[x-b*.92,a+h*.026],[x-b*.46,a-h*.01],[x-b,a]],col)
  }
}
function ridge(points,floor,color,rough=3,trees=0){
  let pts=[],v=0
  for(let i=1;i<points.length;i++){
    let [x,y]=points[i-1],[u,t]=points[i]
    for(let j=x;j<u;j+=1.5){
      v=v*.84+(rand()-.5)*rough
      const h=y+(t-y)*(j-x)/(u-x)+v
      pts.push([j,h])
      if(trees && rand()<.31) pine(j,h+3,trees*(rand()**2+.13),color)
    }
  }
  poly([...pts,points.at(-1),[points.at(-1)[0],floor],[points[0][0],floor]],color)
}
function sea(w,h,y,x,scale){
  rect(0,y,w,h-y,grad(y,h-y,'#416b74','#123a4b','#081c2d'))
  for(let j=0;j<w*4;j++){
    const t=rand(),a=rand()*w,b=y+t*(h-y),k=(.25+t*t)*scale
    const len=(rand()*26+1)*k
    line(a,b,a+len,b-(rand()-.5)*k,rand()<.6?'#07192869':'#aed3ca55',k*(rand()+.25))
  }
  for(let j=0;j<160*scale;j++){
    let t=rand(),a=x+(rand()-rand())*(10+34*t)*scale,b=y+t*(h-y)
    line(a,b,a+scale*(rand()*10+1),b,'#ffcf8588',(.35+rand())*scale)
  }
}
function oval(x,y,w,h,fill,stroke,weight=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
}
// The window, desk and chart share the same coordinates as the pieces on top.
function coast(el){
  init(el,1440,900,1.25)
  rect(0,0,1440,900,'#21151a')
  rect(0,0,1440,193,grad(0,150,'#071524','#173754','#387087'))
  sky(1440,109,205)
  circle(72,114,21,'#f2e6bd');circle(80,107,21,'#234761')
  sea(1440,201,139,67,1.3)
  ridge([[0,122],[25,135],[48,141],[87,142],[131,117],[195,143],[320,145]],147,'#0a2233',3)
  for(let x of [0,144,380,692,1045,1296,1429]){
    rect(x,0,17,182,'#100f16');rect(x+15,0,3,180,'#68504a')
  }
  rect(0,0,1440,88,grad(0,88,'#050e1bdb','#08101bec'))
  rect(160,88,1120,95,'#0e141de8')
  rect(0,179,1440,25,grad(179,25,'#976140','#4d2719','#170c0d'))
  for(let i=0;i<8;i++){
    const y=201+i*91
    rect(0,y,1440,89,grad(y,90,'#754025','#51271c','#64331f','#321716'))
    line(0,y+1,1440,y+1,'#ffbf756b',2)
    for(let j=0;j<147;j++){
      const x=rand()*1570-230,b=y+rand()*87,a=rand()*324
      path('M'+[x,b]+'q'+[a*.52,rand()*10-5,a,rand()*3],null,rand()<.42?'#f8a45222':'#16091857',rand()*2)
    }
  }
  // Ragged deckle, rhumb lines, two soundings and an inked coast.
  c.save();c.translate(728,431);c.rotate(-.022)
  c.shadowColor='#0f0809';c.shadowBlur=19;c.shadowOffsetY=11
  const paper=new Path2D('M-580 -217L-354 -214L-196 -218L-24 -215L4 -220L192 -216L591 -219L585 -51L590 110L585 242L299 237L244 241L115 238L-394 242L-590 236L-584 28Z')
  c.fillStyle=grad(-222,470,'#9c6137','#e5b365','#dab275','#b78347');c.fill(paper)
  c.shadowColor='transparent';c.clip(paper)
  for(let j=0;j<720;j++)circle(rand()*1200-600,rand()*470-220,rand()**4*9,'#75411a13')
  const pen='#522c1ed1'
  c.strokeStyle=pen
  for(let k of [0,5,12])c.strokeRect(-569+k,-202+k,1140-2*k,422-2*k)
  for(let j=-560;j<=560;j+=10)for(let y of [-197,208])rect(j,y,j%20?0:10,7,pen)
  for(let j=-190;j<=200;j+=20)for(let x of [-564,559])rect(x,j,7,10,pen)
  for(let j=-540;j<=540;j+=60)line(j,-200,j,220,'#602f195e',.7)
  for(let j=-180;j<=200;j+=60)line(-574,j,574,j,'#602f195e',.7)
  for(let [x,y,r] of [[-458,-39,72],[471,20,55]]){
    for(let i=0;i<32;i++)line(x,y,x+1200*Math.cos(tau*i/32),y+1200*Math.sin(tau*i/32),'#582f1b66',.75)
    for(let k of [.52,.68,.8,.85])circle(x,y,r*k,null,pen,1)
    compass(x,y,r,'#eaba72',pen)
  }
  for(const [x,y,w,h] of [[-531,133,110,52],[469,-143,134,71],[527,176,86,69],[-212,-60,90,60],[-401,116,22,17],[390,-75,26,20]]){
    let pts=[],jitter=0
    for(let j=0;j<152;j++){
      const t=tau*j/152
      jitter=jitter*.8+(rand()-.5)*.23
      pts.push([Math.cos(t)*(1+jitter)*w,Math.sin(t)*(1+jitter)*h])
    }
    c.save();c.translate(x,y)
    for(let i=0;i<5;i++){poly(pts,i?null:'#92633987',i?'#70371d88':pen,i?.7:2);c.scale(1.065,1.065)}
    c.restore()
  }
  c.setLineDash([6,6]);path('M-545 58Q-400 45 -310 117T75 72T458 114L536 57',null,'#8f311f',3);c.setLineDash([])
  c.restore()
  // Candlelight falls off across the drawing. The forecast and hand sit in shadow.
  rect(0,189,1440,711,grad(190,570,'#180e15ad','#461a0745','#431e1355','#140c13ee','#1e1012a8'))
  rect(0,620,1440,280,grad(620,280,'#160b1066','#100b0fe6'))
  for(const x of [406,720,1034]){
    oval(x+9,512,145,25,'#1c0e0e63')
    for(let j=0;j<4;j++)rect(x-132,508+j*4,264,5,['#efc57b','#896043','#3e2319','#180f10'][j])
    for(let j of [-123,123])circle(x+j,514,2,gold)
  }
  // Turned brass saucer and a pool of melted wax.
  c.save();c.translate(90,425)
  halo(0,-127,280,'#ff982796');oval(22,15,93,29,'#170b0b8c')
  oval(0,7,76,31,'#25141a','#c78642',2)
  oval(0,0,78,29,grad(-25,53,'#6c361a','#d08844','#382023'),'#ffcc77',3)
  oval(0,0,56,20,'#58311b','#e49f50',2)
  oval(0,-3,38,13,'#ffc578')
  const wax=c.createLinearGradient(-26,0,25,0)
  ;['#793719','#ee9e51','#ffe7a4','#c46a28'].forEach((color,i)=>wax.addColorStop(i/3,color))
  path('M-25 -99H25V-5Q4 8 -25 -5Z',wax)
  path('M-25 -99Q-18 -91 -6 -95Q8 -90 25 -99L24 -71Q20 -60 17 -77L14 -85Q7 -92 5 -64Q0 -43 -2 -73Q-5 -100 -19 -83Z','#ffe8a5')
  oval(0,-99,25,7,'#ffd277');line(0,-99,-3,-116,'#481f18',3)
  halo(0,-124,89,'#ffd047d9')
  path('M-2 -105C-28 -117 3 -150 4 -170C8 -146 29 -109 -2 -105','#ffbc38')
  path('M-1 -106Q-16 -116 4 -152Q4 -137 10 -123Q13 -109 -1 -106','#ffffdf')
  c.restore()
  // Gimballed compass, turned off north.
  c.save();c.translate(1328,397);c.rotate(.38)
  circle(8,16,91,'#180909a6');circle(0,-95,14,null,'#a57239',6)
  for(let [r,v] of [[86,'#422517'],[83,'#e5ac5d'],[79,'#7a4729'],[76,'#ffcf7d'],[72,'#281c1c'],[68,'#152333']])circle(0,0,r,v)
  for(let i=0;i<96;i++){c.rotate(tau/96);line(0,-65,0,i%4?-61:-55,gold,i%4?1:2)}
  circle(0,0,46,null,gold);compass(0,0,51,'#553521',gold)
  poly([[-8,0],[0,-61],[8,0]],'#e76932');poly([[-8,0],[0,61],[8,0]],ivory)
  circle(0,0,8,gold,'#37221a',2);c.restore()
  grain(12)
}
function lighthouse(x,y,h,style,lit=true){
  c.save();c.translate(x,y);c.scale(h/100,h/100)
  const dark='#102433', light='#ffdfa4'
  poly([[-17,0],[-10,-76],[10,-76],[18,0]],dark)
  poly([[-14,0],[-9,-75],[2,-75],[5,0]],'#edc58c')
  poly([[-4,0],[-3,-75],[2,-75],[5,0]],'#b7926b')
  for(let i=0;i<74;i+=2.3)line(-5-rand()*6,-i,5,-i,'#624e4680',.6)
  for(let i=0;i<2;i++){
    const a=-19-i*32,r=15-i*3
    if(style===1)poly([[-r,a],[r,a],[r-1,a-12],[-r+1,a-12]],dark)
    else poly([[-r,a-3],[r,a+3],[r-1,a-9],[-r+1,a-15]],style?'#713f30':dark)
  }
  rect(-13,-80,26,6,dark);rect(-16,-82,32,2,dark)
  rect(-10,-95,20,14,dark);rect(-8,-94,16,12,lit?'#ffc671':'#526572')
  for(let j=-14;j<=14;j+=4)line(j,-81,j,-87,dark,1)
  line(-15,-87,15,-87,dark,.9)
  poly([[-14,-95],[0,-105],[14,-95]],dark)
  line(0,-104,0,-111,dark,1.5);circle(0,-110,1.5,dark)
  rect(-5,-14,6,14,dark)
  for(let j of [-36,-66])rect(-4,j,3,6,dark)
  if(lit){halo(0,-89,30,'#ffad3ae0');circle(0,-89,4,light)}
  c.restore()
}
function plate(el,id){
  init(el,240,202,3);seed+=id*739
  const tones=[['#0a283d','#2f7481','#f0d298'],['#2f3147','#b66548','#ffc773'],['#0d253a','#44628a','#f6b580']][id]
  rect(0,0,240,202,grad(0,149,...tones));sky(240,94,93)
  let sun=[76,120,168][id],sy=[76,79,72][id],r=[26,45,26][id]
  halo(sun,sy,r*1.85,'#ffca6855')
  for(let i=0;i<3;i++)circle(sun,sy,r+4+i*3,null,'#ffe9b071',.48)
  circle(sun,sy,r,grad(sy-r,r*2,'#fff0b9','#ffcc79'))
  if(id===2)circle(sun-9,sy-8,r-2,'#405c80')
  for(let j=0;j<125;j++){
    let x=rand()*240,y=66+rand()*80
    line(x,y,x+rand()*44,y,'#fce6ba4a',rand()*.8+.1)
  }
  sea(240,208,143,sun,1)
  ridge([[0,94],[68,132],[93,131],[130,145],[192,120],[240,104]],147,'#284252',3)
  ridge([[0,127],[57,139],[95,149],[171,139],[214,119],[240,128]],150,'#162f40',3,6)
  const x=[144,120,94][id],h=[79,89,75][id],y=[134,127,135][id],lamp=y-h*.89
  for(let side of [-1,1]){
    const g=c.createLinearGradient(x,lamp,x+side*134,lamp)
    g.addColorStop(0,'#ffdf86ce');g.addColorStop(1,'#ffe9b000')
    poly([[x,lamp-1],[x+side*146,lamp-19],[x+side*146,lamp+9],[x,lamp+1]],g)
  }
  lighthouse(x,y,h,id)
  const dx=id===0?22:-24
  rect(x+dx-11,y-12,23,14,'#cb9d6b')
  poly([[x+dx-15,y-11],[x+dx-7,y-20],[x+dx+10,y-20],[x+dx+15,y-11]],ink)
  rect(x+dx-5,y-10,16,12,'#172536');rect(x+dx,y-8,4,5,'#ffce78')
  const base=[[0,158],[x-54,155],[x-31,y+3],[x-11,y-2],[x+33,y],[x+40,149],[x+62,155],[240,159]]
  ridge(base,161,'#0a1e2d',3)
  for(let i=0;i<72;i++){
    let t=rand(),a=x-31+t*63,b=y+3+rand()*14
    line(a,b,a-2-rand()*6,b+rand()*7,'#d090554f',rand()*1.8)
  }
  for(let i=0;i<27;i++){
    let a=x-65+rand()*122,b=161+rand()*7
    line(a,b,a+rand()*17,b,'#d6e5c479',.7)
  }
  if(id===2){c.translate(240,0);c.scale(-1,1)}
  if(id!==1)ridge([[0,112],[18,127],[36,157],[55,161],[78,175]],181,'#071b29',4,26)
  ridge([[0,164],[29,174],[93,187],[180,174],[211,151],[240,132]],210,'#081925',4,14)
  for(let j=0;j<7;j++)pine(216+rand()*26,158,28+rand()*68,'#081925')
  birds(id===1?60:90,id===1?91:99,.83)
  rect(0,163,240,40,grad(163,36,'#08192500','#081925'))
  grain(20)
}
function compass(x,y,r,fill,stroke){
  for(let a=0;a<8;a++){
    c.save();c.translate(x,y);c.rotate(a*tau/8)
    let h=a%2?r*.64:r
    poly([[0,-h],[r*.13,-r*.12],[0,0],[-r*.13,-r*.12]],fill,stroke,.75)
    poly([[0,-h],[0,0],[-r*.13,-r*.12]],stroke)
    c.restore()
  }
  circle(x,y,r*.12,fill,stroke,1);circle(x,y,r*.055,stroke)
}
function card(el,id){
  init(el,160,226,3);seed+=id*919
  const back=id===5
  const red=['#254461','#a14628','#12675c','#34538e','#81395a','#9e4e30'][id],paper='#f6e6c5',blue='#205262'
  rect(0,0,160,226,back?grad(0,226,'#21465a','#102537'):grad(0,226,'#fff4d6','#ecd6ae'))
  const pen=back?gold:ink
  for(let i=0;i<320;i++){
    let a=rand()*160,b=rand()*226
    line(a,b,a+rand()*3,b+rand()*2,'#5b361416',.4)
  }
  for(let k of [5,8]){
    c.strokeStyle=back?gold:'#91643d';c.lineWidth=k===5?1:.5
    c.strokeRect(k,k,160-k*2,226-k*2)
  }
  for(let x of [8,152])for(let y of [8,218])star(x,y,5,back?gold:red)
  c.save();c.translate(80,back?113:96)
  let rad=back?55:48
  if(back){
    for(let a=0;a<64;a++){
      c.rotate(tau/64)
      c.beginPath();c.ellipse(0,0,24,62,0,0,tau);c.lineWidth=.45;c.strokeStyle='#dcbb794d';c.stroke()
    }
    for(let y of [-80,80]){star(0,y,10,gold);circle(0,y,14,null,gold,.5)}
  }
  for(let j=0;j<96;j++){
    const t=j*tau/96,dx=Math.cos(t),dy=Math.sin(t),r=rad+(j%4===0?8:rand()*4)
    line(dx*(rad-9),dy*(rad-9),dx*r,dy*r,back?'#e7c7908f':'#ae703e99',.65)
  }
  circle(0,0,rad, null,back?gold:'#b78850',.85)
  circle(0,0,rad-6,back?'#0d2b3d':['#b9cfce','#f0c28a','#aed4bc','#b4c9e6','#e8babc'][id],back?gold:red,.9)
  if(id===0){
    circle(0,-38,9,paper,ink,4)
    path('M-3 -30H3L5 30Q24 26 32 11L25 10L44 -3L43 22L38 17Q30 35 0 46Q-30 35 -38 17L-43 22L-44 -3L-25 10L-32 11Q-24 26 -5 30Z',ink)
    line(-22,-23,22,-23,ink,7)
    line(-21,-25,20,-25,paper,.9);line(-2,-18,-2,31,paper,1)
    const rope='M-4 -36C-39 -11 28 -18 14 2S-27 3 -17 26Q-12 38 7 38'
    path(rope,null,red,4);c.setLineDash([1,3]);path(rope,null,paper,3);c.setLineDash([])
  } else if(id===1){
    // A chambered shell, each rib bends out to the previous winding.
    c.rotate(-.55)
    const point=t=>[Math.cos(t)*4.5*Math.exp(.189*t),Math.sin(t)*4.5*Math.exp(.189*t)]
    for(let i=79;i>=0;i--){
      let t=i*tau/40,[a,b]=point(t),[x,y]=point(t+.16),[u,v]=point(t-tau+.16),[e,f]=point(t-tau)
      path('M'+[a,b]+'L'+[x,y]+'Q'+[x*.7-y*.45,y*.7+x*.45]+' '+[u,v]+'L'+[e,f]+'Q'+[a*.7-b*.45,b*.7+a*.45]+' '+[a,b],i%3?paper:'#d4ab71',ink,1.15)
      line(a,b,a*.85-b*.19,b*.85+a*.19,blue,1.2)
    }
    circle(0,0,5,ink)
  } else if(id===2){
    path('M-54 -18Q-28 -26 -4 -12Q1 -10 4 -14Q24 -31 54 -30C37 -23 47 -3 13 7Q5 15 17 36L-12 36C-8 8 -12 10 -27 6Q-43 3 -54 -18',ink)
    for(let j=0;j<17;j++){
      let x=-46+j*5.6
      path('M'+x+' '+(-12-Math.abs(x)*.11-x*.12)+'Q'+x*.77+' 1 '+x*.23+' 5T'+x*.15+' 31',null,'#8aaca4',.7)
    }
    for(let j=0;j<6;j++){
      let y=23+j*3
      line(-35+rand()*18,y,34-rand()*13,y,blue,1.3)
      line(-8+rand()*6,y,rand()*15,y,paper,.8)
    }
    birds(1,-26,.67)
  } else if(id===3){
    circle(14,-20,16,'#c36a39')
    path('M-52 12C-29 19 -21 -10 -3 -11Q8 -13 19 0Q4 -6 6 5Q12 25 51 11L40 31Q5 46 -31 30Z',blue)
    for(let j=0;j<8;j++){
      const a=16+j*2.4
      path('M'+(-45+j*2)+' '+a+'Q-28 '+(a+4)+' -15 '+(j*4-3)+'Q-7 '+(j*4-12)+' '+(1+j*2)+' '+(j*4+1)+'T'+(45-j*2)+' '+a,null,paper,1)
    }
    path('M-50 9Q-34 12 -24 -5T-1 -16Q9 -19 20 -6L14 -8L18 -2L7 -6L5 -2L0 -6L-5 -3L-9 -6Q-24 14 -44 15Z',paper,ink,1.6)
    for(let j=0;j<23;j++)circle(-33+rand()*47,-8-rand()*19,rand()*1.4,ink)
  } else {
    for(let r of [31,34,38])circle(0,0,r,null,pen,.75)
    for(let i=0;i<48;i++){c.rotate(tau/48);line(0,31,0,i%3?33:38,pen,.7)}
    compass(0,0,back?55:49,back?'#163747':paper,pen)
    if(!back)circle(0,0,4,red)
  }
  c.restore()
  if(!back){
    line(21,181,70,181,'#a87947',.65);line(90,181,139,181,'#a87947',.65);star(80,181,4.5,red)
    c.save();c.translate(132,27)
    if(id===0)poly([[0,-12],[11,0],[0,12],[-11,0]],red)
    if(id===1)poly([[-9,-11],[12,0],[-9,11],[-4,0]],red)
    if(id===2)poly([[9,-11],[-12,0],[9,11],[4,0]],red)
    if(id===3)path('M-12 0Q-5 -13 1 -5T12 -6V3Q5 14 -1 7T-12 8Z',red)
    if(id===4){circle(0,0,11,red);star(0,0,9,paper)}
    c.restore()
  }
  grain(22)
}
function cutter(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  const hull='#341e24',sail='#562a24'
  for(let i=0;i<65;i++){
    const a=rand()*104-62,b=rand()**2*44
    line(a,b,a+3+rand()*22,b,rand()<.6?'#4822209f':'#fff2b382',rand()*2.3)
  }
  path('M-65 -18Q-8 -10 64 -22L43 -3Q10 4 -49 -2Z',hull)
  line(-59,-14,53,-12,'#ffbc5a',1.4)
  line(38,-13,82,-31,hull,2)
  for(let [a,h] of [[-21,119],[17,94]]){
    line(a,-8,a,-h,hull,3)
    path('M'+[a,-h]+'q-10 -5 -29 3l29 4Z','#90391d')
    for(let j=0;j<3;j++){
      const b=-h+10+j*(h-30)/3,w=11+5*j,d=(h-30)/3-3
      line(a-w-4,b,a+w+4,b,hull,2)
      path('M'+[a-w,b]+'q'+[w,-1,w*2,0,-7,d*.6,3,d,-w,-5,-w*2-6,0,8,-d/2,3,-d],sail,hull,1)
      line(a+w,b+2,a+w+2,b+d-1,'#ffd581',1)
    }
    line(a,-h+8,a<0?-65:74,-22,hull,1)
  }
  poly([[36,-63],[63,-27],[40,-27]],hull)
  c.restore()
}
function sunrise(el){
  init(el,1440,900,1.5)
  rect(0,0,1440,540,grad(0,530,'#d97b39','#ffbf60','#ffc967','#ffe69b','#fff6ce'))
  halo(720,272,550,'#fff7bcde')
  // Alternating narrow and broad fans, centred just above the horizon.
  for(let i=0;i<86;i++){
    const t=i/86*tau,a=.008+rand()*.06
    const point=d=>[720+Math.cos(d)*1090,489+Math.sin(d)*1090]
    poly([[720,489],point(t),point(t+a)],i%2?'#ffeeb543':'#fff7c826')
  }
  for(let side of [0,1]){
    c.save()
    if(side){c.translate(1440,0);c.scale(-1,1)}
    for(let j=0;j<38;j++){
      const x=rand()*353-80,y=rand()*359+36,l=rand()*160+27
      for(let k=0;k<6;k++)oval(x+rand()*l,y+rand()*15,l*rand(),rand()*8+1,'#fff1a952')
      line(x-l*.55,y+20,x+l*1.4,y+18,'#aa51292b',2)
    }
    c.restore()
  }
  for(let r of [143,149,180,242,248])circle(720,490,r,null,'#fffaddb3',1.7)
  halo(720,490,234,'#fffda6');circle(720,490,132,'#ffffe5')
  const water=506
  rect(0,water,1440,394,grad(water,224,'#ffe796','#ec933e','#c8602c','#672c24','#291922'))
  for(let j=0;j<4400;j++){
    let t=rand(),x=rand()*1440,y=water+t*224,w=(.15+t)*rand()*82
    line(x,y,x+w,y-.8,rand()<.6?'#6c262254':'#ffe59388',(.4+t)*rand()*3)
  }
  for(let j=0;j<1290;j++){
    const t=rand(),x=720+(rand()-rand())*(143+140*t),y=water+t*214
    line(x,y,x+(1+t)*rand()*31,y,'#ffffc9b8',.4+rand()*3)
  }
  ridge([[0,416],[260,452],[330,429],[393,467],[493,455],[631,506]],509,'#cf773a',4)
  ridge([[801,506],[1042,456],[1229,389],[1440,350]],509,'#d48039',6)
  ridge([[0,460],[308,494],[374,483],[510,526]],531,'#91452b',5,12)
  ridge([[887,519],[1020,487],[1099,465],[1142,459],[1253,476],[1440,394]],528,'#873e29',6,9)
  const towers=[[180,476,287,0],[1115,470,140,1],[1280,527,352,2]]
  for(const [x,y,h] of towers){
    const b=y-.89*h
    // Three beams meet at one bearing, continuing into the mist beyond it.
    const dx=720-x,dy=319-b,g=c.createLinearGradient(x,b,x+dx*1.46,b+dy*1.46)
    g.addColorStop(0,'#fffef9');g.addColorStop(.68,'#fffff3dc');g.addColorStop(1,'#ffed9d00')
    for(let s of [30,9])poly([[x,b-3],[x+dx*1.46,b+dy*1.46-s],[x+dx*1.46,b+dy*1.46+s],[x,b+3]],g)
  }
  for(const [x,y,h,i] of towers){
    c.save();c.translate(x,y);if(x<720)c.scale(-1,1)
    lighthouse(0,0,h,i)
    halo(0,-.89*h,h*.34,'#ff9e16cf');halo(0,-.89*h,h*.16,'#fffbc1')
    star(0,-.89*h,h*.146,'#fffef1');c.restore()
  }
  halo(720,319,74,'#ffcc47c4');star(720,319,48,'#ffffff')
  birds(382,340,2.9);birds(963,395,2);birds(1060,188,3.6)
  for(const side of [0,1]){
    c.save()
    if(side){c.translate(1440,48);c.scale(-1,1)}
    ridge([[0,411],[58,458],[142,462],[216,470],[257,485],[295,547],[395,568]],573,'#592927',9,13)
    for(let j=0;j<150;j++){
      const a=rand()*255,b=rand()*78+477
      line(a,b,a+rand()*20,b+rand()*39,'#f8a34239',rand()*4)
    }
    ridge([[0,420],[70,492],[163,534],[250,551],[400,591],[523,654],[594,723]],750,'#341c22',8,14)
    for(let j=0;j<20;j++)pine(rand()*105,523,53+rand()*158,'#321e24')
    c.restore()
  }
  for(const boat of [[583,530,.38],[853,533,.48],[953,559,.58],[515,590,.77],[644,567,.57],[774,647,1.45]])cutter(...boat)
  for(let j=0;j<46;j++)star(470+rand()*542,512+rand()*166,rand()*6+1,'#fff9c5')
  rect(0,635,1440,265,grad(635,118,'#26141c00','#31191ddd','#28161d'))
  grain(14)
}
// Long engraved streaks follow the curl. The ragged lip breaks into airborne foam.
function breaker(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  path('M-100 360C146 325 130 -30 370 -31Q486 -33 503 111C412 19 301 180 420 260Q520 348 903 332L903 651H-100Z',
    grad(-34,451,'#c5e9e9','#4f9ab1','#155478','#0b314f','#07182d'))
  for(let j=0;j<190;j++){
    const u=rand(),b=322+u*191,d=rand()*24
    const p='M'+[-15,b]+'C'+[196+u*170,b-53,97+u*123,-29+u*145+d,381+u*9,-22+u*105+d]+'Q'+[432, -24+u*111+d,478,64+u*32]
    c.setLineDash([rand()*108+8,rand()*31+10])
    path(p,null,j%4?'#0719325a':'#beebf7ab',rand()*3+.5)
  }
  c.setLineDash([])
  for(let i=0;i<1700;i++){
    let t=rand(),u=1-t
    const a=80*u**3+3*240*u*u*t+3*407*u*t*t+505*t**3
    const b=279*u**3-3*8*u*u*t-3*170*u*t*t+103*t**3
    const r=rand()**3*9+1
    const v=b+rand()*50-25+12*Math.sin(t*45)
    const tilt=rand()*2-1
    line(a-r*tilt,v-r,a+r*tilt,v+r,i%3?'#a5d3e8cc':'#e3f6fbd9',r*1.23)
    if(i%3===0){
      const h=rand()**2*89
      line(a-h*.9,b-h,a-h*.9+r*.42,b-h+r*.7,'#d8fbffbf',rand()*4)
    }
  }
  for(let i=0;i<42;i++){
    const a=376+rand()*120,b=-24+(a-376)**2*.007
    path('M'+[a,b]+'q'+[rand()*38+12,12,rand()*45+17,rand()*65+27],null,'#cceef8c0',rand()*4)
  }
  for(let i=0;i<144;i++){
    const v=rand(),a=242+rand()*110,b=133+v*162
    c.setLineDash([rand()*52+5,rand()*13+6])
    path('M'+[a,b]+'Q'+[326,342+v*115,804,345+v*128],null,i%4?'#02112a69':'#92d7ee80',rand()*3)
  }
  c.restore()
}
function spindrift(x,y,h){
  c.save();c.translate(x,y);c.scale(h/200,h/200)
  // The splash follows a fan of arcs from one point of impact. Fine droplets
  // detach only near the ends, leaving the base connected to the white water.
  for(let j=0;j<210;j++){
    const a=(rand()-.58)*300,b=rand()*134+38-Math.abs(a)*.31
    const start=(rand()-.5)*81
    const pt=t=>[start*(1-t)+a*t,45-(b+45)*t*(1.9-t)]
    const t=rand()*.48+.36
    const p=pt(t),q=pt(t*.5)
    path('M'+[start,45]+'Q'+[q[0],2*q[1]-(p[1]+45)*.5,...p],null,j%4?'#83bed96e':'#ebffffbb',rand()*5+.4)
    for(let i=0;i<12;i++){
      const [u,v]=pt(rand()*.69+.42),d=rand()**3*5
      line(u,v,u-d*.5,v+d,'#bdeaffbd',rand()*2+.2)
    }
  }
  c.restore()
}
function tempest(el){
  init(el,1440,900,1.5)
  rect(0,0,1440,900,grad(0,635,'#060e20','#1a354f','#7796ad','#264864'))
  halo(467,302,371,'#c7e9f3ab')
  for(let i=0;i<8;i++){
    const y=281-i*39
    c.save();c.translate(0,y);c.rotate(-.095)
    const cloud=grad(-82,170,'#061123','#0b1c32','#24394e00')
    for(let j=0;j<28;j++){
      const x=rand()*1540
      oval(x,Math.cos(x*.009+i)*30+rand()*30,55+rand()*203,18+rand()*49,cloud)
    }
    c.restore()
  }
  const bolt='M425 20L392 101L400 94L348 160L365 156L311 235L351 211L334 251L351 242L298 337L310 331L260 417'
  for(const [w,color] of [[46,'#92dbff0d'],[15,'#bcefff26'],[5,'#bcddff7a'],[2,'#e8fbff']])path(bolt,null,color,w)
  path('M355 151L297 173L271 213L211 235L163 289M334 251L370 287L388 286L422 335M294 177L240 183L208 212',null,'#aadef5ba',1.6)
  ridge([[0,458],[110,479],[308,555],[482,490],[693,555],[840,431],[1100,521],[1440,417]],900,'#263c53',8)
  rect(0,551,1440,349,grad(551,344,'#385873','#08172a'))
  // A dark lantern, unlit glass, and the last ember in the keeper's window.
  c.save();c.translate(585,529);c.scale(3.16,3.16)
  const stone='#091729'
  poly([[-19,2],[-11,-76],[11,-76],[19,2]],stone)
  poly([[-17,0],[-10,-76],[0,-76],[-4,0]],grad(-75,78,'#87aabb','#425f74','#192f46'))
  for(let j=0;j<92;j++){
    let y=-rand()*75
    line(-16-y*.08,y,-rand()*6,y,'#09182982',rand()*.9)
  }
  for(let j of [-27,-61])poly([[-16-j*.08,j],[6,j+9],[6,j+21],[-17-j*.08,j+12]],stone)
  rect(-16,-81,32,6,stone);rect(-18,-82,36,2,stone)
  rect(-11,-98,22,17,stone);rect(-9,-96,18,14,'#33495a')
  for(let x=-16;x<=16;x+=4)line(x,-89,x,-81,stone,.9)
  for(let x of [-5,0,5])line(x,-97,x,-81,stone,1.4)
  line(-17,-89,17,-89,stone)
  poly([[-15,-98],[0,-109],[15,-98]],stone)
  line(0,-108,0,-118,stone,1.4)
  line(-14,-98,-1,-108,'#9dbbcd',.9)
  rect(-8,-44,3,6,stone);rect(-8,-43,2.4,4,'#ffb462');halo(-7,-41,10,'#f9973366')
  halo(0,-87,7,'#ffc47a45');circle(0,-87,.7,'#e8ac69')
  c.restore()
  ridge([[307,710],[421,631],[505,538],[545,511],[644,515],[682,544],[708,596],[900,692],[1050,772]],914,'#091629',16)
  for(let i=0;i<216;i++){
    const a=437+rand()*255,b=533+rand()*150+Math.max(0,532-a)
    line(a,b,a-5-rand()*44,b+rand()*77,'#759eb740',rand()*4)
  }
  breaker(-77,444,1.04)
  for(let i=0;i<280;i++){
    const a=rand()*660+94,b=665+rand()*196+48*Math.sin(a*.008)
    line(a,b,a+rand()*93,b+rand()*15,rand()<.6?'#305673b3':'#a7d9ed9c',rand()*3)
  }
  spindrift(509,663,258)
  spindrift(605,706,182)
  c.save();c.translate(1137,0);c.scale(-1,1);breaker(0,625,.86);c.restore()
  for(let i=0;i<470;i++){
    const x=rand()*340+319,y=713+Math.sin(x*.024)*15+rand()**2*73
    const w=rand()*66
    path('M'+[x,y]+'q'+[w*.42,rand()*20-10,w,rand()*36-18],null,i%3?'#143953c7':'#a5d9ecab',rand()*4)
  }
  ridge([[0,796],[89,743],[171,757],[239,695],[273,714],[323,810],[466,853],[546,792],[587,828],[703,758],[763,723],[860,775],[1440,811]],901,'#050f20',13)
  for(let i=0;i<2150;i++){
    const x=rand()*1510,y=rand()*962-62,h=10+rand()**2*73
    line(x,y,x-h*.54,y+h,i%4?'#d2eeff38':'#def5ff60',rand()*1.45+.35)
  }
  const shadow=c.createLinearGradient(564,0,1280,0)
  shadow.addColorStop(0,'#040e2000');shadow.addColorStop(.48,'#071528e5');shadow.addColorStop(1,'#030e1bf5')
  rect(564,0,876,900,shadow)
  grain(16)
}
// Each ending takes over the whole frontispiece canvas.
function headland(el,ending){
  if(ending==='win')return sunrise(el)
  if(ending==='loss')return tempest(el)
  init(el,1440,900,1.5)
  rect(0,0,1440,900,grad(0,700,'#030e20','#164158','#80b7af'))
  sky(1440,560,750)
  const mx=1050,my=368
  halo(mx,my,478,'#ffde92ab')
  for(let r of [252,258,312,383])circle(mx,my,r,null,'#f8da9a61',1)
  for(let a=0;a<240;a++){
    const t=a*tau/240,x=Math.sin(t),y=Math.cos(t),r=a%10===0?282:264
    line(mx+258*x,my+258*y,mx+r*x,my+r*y,'#ffe1aba6',a%10?1:2)
    if(!(a%30))star(mx+312*x,my+312*y,10,gold)
  }
  circle(mx,my,217,grad(146,428,'#fff2bd','#f3bd75','#de8153'))
  c.save();c.beginPath();c.arc(mx,my,217,0,tau);c.clip()
  for(let i=0;i<550;i++){
    const x=800+rand()*500,y=150+rand()*438
    line(x,y,x+rand()*150,y-1,'#7636201c',rand()*2)
  }
  c.restore()
  for(let i=0;i<90;i++){
    const x=726+rand()*715,y=380+rand()*204
    line(x,y,x+rand()*280,y-5,'#132f4340',rand()*6)
  }
  birds(931,338,3.3);birds(1227,401,1.85)
  sea(1440,900,607,940,2.7)
  ridge([[0,401],[180,449],[368,512],[493,504],[720,573],[800,562],[960,614]],620,'#254758',7,15)
  ridge([[0,473],[150,450],[301,546],[381,536],[590,615],[740,624]],631,'#0d2a38',9,30)
  ridge([[1170,608],[1310,533],[1440,495]],620,'#203948',6,26)
  // Keep the fan above the lettering, with a narrower hot core through the mist.
  {
    const beam=c.createLinearGradient(1120,0,440,0)
    beam.addColorStop(0,'#fffce4fa');beam.addColorStop(.55,'#ffe6a4b0');beam.addColorStop(1,'#fff6da00')
    poly([[1120,238],[440,9],[440,132],[1120,251]],beam)
    poly([[1120,241],[440,52],[440,81],[1120,248]],beam)
  }
  lighthouse(1120,518,307,2)
  halo(1120,245,119,'#ffad3baf');halo(1120,245,55,'#fff7b5e0');star(1120,245,50,'#fffde9')
  for(const [x,y,r] of [[1014,517,1],[1210,517,.75]]){
    c.save();c.translate(x,y);c.scale(r,r)
    rect(-40,-44,80,46,'#c88751');poly([[-53,-42],[-31,-73],[24,-73],[48,-42]],ink)
    rect(-5,-45,45,47,ink);rect(17,-82,9,27,ink)
    for(let j of [-31,-16,8,23])rect(j,-33,8,14,'#ffe5a3')
    c.restore()
  }
  ridge([[810,727],[886,646],[948,619],[977,541],[1029,509],[1128,510],[1214,503],[1342,580],[1440,561]],747,'#0c202d',11)
  for(let i=0;i<240;i++){
    const x=881+rand()*440,y=535+Math.max(0,1010-x)*1.1+rand()*112
    line(x,y,x-rand()*31,y+rand()*49,'#eab57942',rand()*3)
  }
  ridge([[630,904],[877,760],[984,728],[1123,669],[1240,687],[1440,583]],940,'#071725',18,54)
  for(let i=0;i<24;i++)pine(1300+rand()*152,674,85+rand()*238,'#051522')
  const shade=c.createLinearGradient(0,0,922,0)
  shade.addColorStop(0,'#04111ff5');shade.addColorStop(.54,'#061728d9');shade.addColorStop(1,'#05152200')
  rect(0,0,930,900,shade)
  grain(14)
}
return {coast,plate,card,headland}
})()
