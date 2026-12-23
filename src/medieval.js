import {stageFor,arrival,comer,between,easing,landing} from './stages.js';
// The long middle of the story gets a moment per century: monks, markets, knights, a dragon (a kite), a cathedral, tulips.
const medHash=(seed,a,b=0)=>{let x=(seed^Math.imul(a+41,0x2545f491)^Math.imul(b+9,0x9e3779b1))>>>0;x=Math.imul(x^(x>>>15),0x85ebca6b);x^=x>>>13;return(x>>>0)/4294967296;};
export const MEDIEVAL=[
 {year:537,kind:'monastery',years:0,label:'Een klooster!',sound:'chime',text:'Monniken stichten een klooster aan de rand van het eiland. Ze brouwen bier, kweken kruiden en zwijgen over allebei.'},
 {year:637,kind:'market',years:6,label:'Jaarmarkt!',sound:'fanfare',text:'De eerste jaarmarkt op het plein. Er is een kraam met kaas, een met kazen en een met twijfelachtig mooie kazen.'},
 {year:737,kind:'dragon',years:5,label:'Een draak!',sound:'whoosh',text:'Iemand ziet een draak boven de berg. Het blijkt een vlieger van de bakkersdochter. De vlieger krijgt een naam en een eigen feestdag.'},
 {year:837,kind:'tournament',years:6,label:'Een toernooi!',sound:'fanfare',text:'Een riddertoernooi! Twee ridders stormen op elkaar af, missen elkaar allebei en worden samen uitgeroepen tot winnaar.'},
 {year:937,kind:'pilgrims',years:4,label:'Pelgrims',sound:'chime',text:'Pelgrims trekken over het eiland, op weg naar de oude boom. Ze vinden hem prachtig en blijven een week.'},
 {year:1137,kind:'cathedral',years:0,label:'Een kathedraal',sound:'fanfare',text:'De bouw van een kathedraal begint. De bouwmeester zegt dat het zeventig jaar duurt. Hij zegt het met een heel rustig gezicht.'},
 {year:1237,kind:'market',years:6,label:'Gildenfeest',sound:'fanfare',text:'De gilden houden hun grote feest: bakkers, smeden en mandenmakers paraderen over het plein, elk iets te trots.'},
 {year:1337,kind:'tournament',years:5,label:'Troubadours',sound:'chime',text:'Troubadours zingen op het toernooiveld over de daden van de ridders. De meeste daden zijn verzonnen, alle liedjes zijn goed.'},
 {year:1457,kind:'printing',years:0,label:'Een drukpers!',sound:'chime',text:'Er komt een drukpers. Het eerste boek is een kookboek. Het tweede ook.'},
 {year:1537,kind:'market',years:6,label:'Kermis!',sound:'fanfare',text:'Kermis op het plein, met een draaimolen die met de hand wordt rondgeduwd door drie zeer sterke neven.'},
 {year:1637,kind:'tulips',years:20,label:'Tulpenmanie',sound:'chime',text:'Tulpenmanie! Iedereen wil tulpen, een bol kost meer dan een koe. De akkers kleuren rood, geel en roze.'}
];
export const CATHEDRAL_YEARS=70;
export function ensureMedieval(s){s.medieval??={done:[],active:null};return s.medieval;}
function placeMonastery(s){
 const spots=s.land.filter(t=>!t.building&&!t.buildSite&&!t.reservedFor&&!t.landform&&!t.road&&!t.river&&!t.foundingHome&&Math.hypot(t.x,t.y)>=6);
 return spots.sort((a,b)=>Math.hypot(b.x,b.y)-Math.hypot(a.x,a.y))[Math.floor(medHash(s.seed,5)*Math.min(6,spots.length))]||null;
}
function placeCathedral(s){
 const ok=t=>t&&t.kind==='land'&&!t.landform&&!t.buildSite&&!t.reservedFor&&!t.foundingHome&&!t.river&&!t.castle&&!t.plaque&&(!t.building||['hut','house','tree','garden','park','farm'].includes(t.building));
 return s.land.filter(t=>ok(t)&&Math.hypot(t.x-.5,t.y-2)<=5&&Math.hypot(t.x-.5,t.y-2)>=2).sort((a,b)=>Number(!!a.building)-Number(!!b.building)||Math.hypot(a.x,a.y-2)-Math.hypot(b.x,b.y-2))[0]||null;
}
export function advanceMedieval(s){
 const m=ensureMedieval(s);if(s.ending)return;
 if(m.active&&s.year>m.active.until)m.active=null;
 const event=MEDIEVAL.find(e=>s.year===e.year&&!m.done.includes(e.year));if(!event)return;
 m.done.push(event.year);
 let at=s.tile(0,2)||s.tile(0,0);
 if(event.kind==='monastery'){const t=placeMonastery(s);if(!t)return;t.building='monastery';t.builtYear=s.year;at=t;s.rebuildRoads();}
 else if(event.kind==='cathedral'){const t=placeCathedral(s);if(!t)return;t.building='cathedral';t.builtYear=s.year;t.cathedralFrom=s.year;t.landmark=true;at=t;s.rebuildRoads();}
 else if(event.kind==='tournament'){const c=s.court&&s.tile(s.court.x+2,s.court.y+2);at=c?.kind==='land'?c:s.tile(1,1)||at;}
 else if(event.kind==='dragon')at=s.land.filter(t=>t.landform).sort((a,b)=>(b.relief||0)-(a.relief||0))[0]||at;
 if(event.years)m.active={kind:event.kind,year:s.year,until:s.year+event.years,x:at.x,y:at.y};
 if(event.kind==='printing')s.printingPress=s.year;
 s.prosperity=Math.min(94,s.prosperity+1.5);
 s.log(event.text,'culture',{x:at.x,y:at.y});
 s.signal('celebrate',at,event.label,{sound:event.sound,text:event.text.split('. ')[0]+'.'});
}
export const tulipTime=s=>s.medieval?.active?.kind==='tulips';
// Drawing the temporary scenes: market stalls, a tournament, pilgrims and the dragon kite over the mountain.
// They are put up, there is something to see for half a minute, and everything is cleared away again.
export function drawMedieval(r){
 const s=r.sim,on=s.medieval?.active&&s.medieval.active.kind!=='tulips'?s.medieval.active:null,g=r.reduced?(on&&!s.ending?{a:on,age:60,going:null}:null):stageFor(r,on,'fair',26);if(!g)return;
 const a=g.a,t=r.reduced?0:r.time,p=r.p(a.x,a.y),c=r.ctx,leaving=g.going!=null;
 if(a.kind==='market'){
  const stalls=[[-14,-2,'#d4644f'],[2,-8,'#5c8fc0'],[12,2,'#e2c26a'],[-4,6,'#8cc07a']];
  stalls.forEach(([dx,dy,col],i)=>{
   // First the table, then the roof drops onto it, then the cheese.
   const table=leaving?1-easing(6+i*.5,7.5+i*.5,g.going):easing(.6+i*1.1,1.6+i*1.1,g.age),roof=leaving?1-easing(4+i*.5,5.4+i*.5,g.going):landing(1.6+i*1.1,2.6+i*1.1,g.age),goods=leaving?g.going<3+i*.4:g.age>3.6+i*1.1;if(table<=.02)return;
   r.enqueueActor(p.y+dy*1.5+6,()=>{const x=0,y=0,up=(1-roof)*16;c.save();c.translate(p.x+dx*1.5,p.y+dy*1.5);c.scale(1.5,1.5);r.rect(x-5,y-6*table,10,6*table,'#c9a77a');
    if(roof>.02){c.save();c.globalAlpha*=Math.min(1,Math.max(0,roof*2));c.translate(0,-up);r.poly([[x-7,y-6],[x,y-12],[x+7,y-6]],col);for(let k=0;k<3;k++)r.poly([[x-7+k*4.6,y-6],[x-4.7+k*4.6,y-9.5],[x-2.4+k*4.6,y-6]],'#f6f2e6');c.restore();}
    if(goods)for(let k=0;k<3;k++)r.ellipse(x-3+k*3,y-6.5,1.1,.8,['#e8c040','#d9822b','#a05a3a'][k]);c.restore();r.person(p.x+dx*1.5+11,p.y+dy*1.5+4,'#a07a5a',dx);});});
  for(const [i,dx,dy,side] of [[0,-36,6,1],[1,-13,18,1],[2,15,17,-1],[3,36,8,-1],[4,0,3,1],[5,27,-10,-1]])comer(r,a,g,i,p.x+dx,p.y+dy,{from:4,each:1,still:i%2===0,side:side>0});
 }else if(a.kind==='tournament'){
  const tents=leaving?1-easing(6,8,g.going):1,ride=leaving?-between(1,6,g.going):1-between(3.5,7,g.age);
  r.enqueueActor(p.y+10,()=>{c.save();c.translate(p.x,p.y);c.scale(1.5,1.5);c.translate(-p.x,-p.y);
   for(const [i,[dx,dy,col]] of [[-18,-6,'#d4644f'],[18,-8,'#5c8fc0']].entries()){const up=Math.max(0,leaving?tents:landing(.5+i*1.2,1.9+i*1.2,g.age));if(up<.02)continue;c.save();c.translate(p.x+dx,p.y+dy);c.scale(1,up);const x=0,y=0;r.ellipse(x,y+1,6,2.5,'rgba(40,50,35,.15)');for(let k=0;k<6;k++){const a0=Math.PI+k*Math.PI/6,a1=a0+Math.PI/6;r.poly([[x+Math.cos(a0)*6,y+Math.sin(a0)*-2.6],[x+Math.cos(a1)*6,y+Math.sin(a1)*-2.6],[x,y-14]],k%2?'#f6f2e6':col);}const w=r.reduced?0:Math.sin(t*4+i)*.8;r.line([[x,y-14],[x,y-19]],'#6e5a44',.6);r.poly([[x,y-19],[x+4,y-18+w],[x,y-17]],col);c.restore();}
   const rail=leaving?tents:easing(2,4,g.age);if(rail>.02)r.line([[p.x-12,p.y+2],[p.x-12+24*rail,p.y+2+6*rail]],'#8a6a4c',1.2);
   // The riders come in from both sides, charge at each other, miss, and ride off as friends.
   const joust=g.age>8&&!leaving,u=((g.age-8)*.35)%1,k=joust?(u<.5?u*2:2-u*2):0,hush=Math.min(1,(1-Math.abs(ride))*4);
   if(hush>0)for(const [side,col] of [[-1,'#d4644f'],[1,'#5c8fc0']]){const lane=side>0?3:0,x=p.x+side*(14-k*11+Math.max(0,ride)*40)+(leaving?ride*-60:0),y=p.y+5+side*(-3+k*1.8)+lane;c.save();c.globalAlpha*=hush;c.translate(x,y);if(leaving?false:side>0)c.scale(-1,1);const run=ride!==0||joust,gallop=run?Math.sin(t*11+side):0;c.translate(0,-Math.abs(gallop)*1.2);r.ellipse(0,-4,4.6,2.4,'#8a6a4c');r.poly([[3,-5],[6,-9],[7.4,-8],[4.4,-4]],'#8a6a4c');for(const lx of [-2.6,2.6])r.line([[lx,-2.6],[lx+gallop*1.6,1]],'#6c5038',.9);r.rect(-1.6,-10,3.2,5,col);r.ellipse(0,-11,1.6,1.6,'#b8bcc0');r.line([[1,-8],joust?[11,-10]:[4,-17]],'#d8cfb8',.9);c.restore();}
   c.restore();});
  for(const [i,dx,dy,side] of [[0,-38,12,1],[1,-20,21,1],[2,2,25,1],[3,23,24,-1],[4,40,14,-1],[5,-46,3,1]])comer(r,a,g,i,p.x+dx,p.y+dy,{from:2.5,each:.7,side:side>0});
 }else if(a.kind==='pilgrims'){
  // One procession: in on one side, out on the other.
  for(let i=0;i<8;i++){const u=r.reduced?.25+i*.07:(g.age-1-i*1.5)/24;if(u<=0||u>=1)continue;const x=p.x-60+u*120,y=p.y+20-u*40+i%2*2,k=Math.min(1,u*9,(1-u)*9);r.enqueueActor(y,()=>{c.save();c.globalAlpha*=k;r.lifesize(x,y,()=>{r.person(x,y,['#8a7a62','#7d6a58','#978a70'][i%3],i,true);r.line([[x+2.6,y-9],[x+3,y+1]],'#6e5a44',.6);if(i===0){r.line([[x-2.6,y-6],[x-4,y-17]],'#6e5a44',.9);r.poly([[x-4,y-17],[x-9,y-15.6],[x-4,y-13.6]],'#d9b765');}});c.restore();});}
 }else if(a.kind==='dragon'){
  // A red dragon kite on a long string: it is let up, dances above the mountain, and comes down again.
  const z=r.zoom,base=r.point(a.x,a.y),up=leaving?1-easing(0,8,g.going):easing(1,8,g.age),anchor={x:base.x+60*z,y:base.y-20*z},x=anchor.x+(base.x+40*z+Math.sin(t*.6)*14*z-anchor.x)*up,y=anchor.y+(base.y-150*z+Math.cos(t*.8)*8*z-anchor.y)*up;if(up<.02)return;
  c.save();c.setTransform(r.dpr,0,0,r.dpr,0,0);c.globalAlpha=Math.min(1,up*5);c.strokeStyle='rgba(90,80,70,.5)';c.lineWidth=.8;c.beginPath();c.moveTo(anchor.x,anchor.y);c.quadraticCurveTo(anchor.x+10*z,(anchor.y+y)/2+10*z,x,y);c.stroke();
  c.translate(x,y);c.scale(z*1.5,z*1.5);c.rotate(Math.sin(t*1.3)*.15);
  c.fillStyle='#c64a42';c.beginPath();c.moveTo(0,-9);c.lineTo(7,0);c.lineTo(0,9);c.lineTo(-7,0);c.closePath();c.fill();c.fillStyle='#e2c26a';c.beginPath();c.ellipse(-1,-2,1.4,1.4,0,0,Math.PI*2);c.ellipse(2,-2,1.4,1.4,0,0,Math.PI*2);c.fill();
  c.strokeStyle='#c64a42';c.lineWidth=2;c.beginPath();c.moveTo(0,9);for(let k=1;k<=6;k++)c.lineTo(Math.sin(t*3+k)*4,9+k*5);c.stroke();
  for(let k=1;k<=6;k+=2){c.fillStyle=k%4===1?'#e2c26a':'#5c8fc0';c.beginPath();c.ellipse(Math.sin(t*3+k)*4,9+k*5,1.8,1,0,0,Math.PI*2);c.fill();}
  c.restore();
 }
}
