// People do things with each other: they greet, carry a piano, run after a dog, doze off on a bench and shelter from the rain.
// And you can see how the island is doing: bored or worn out, quiet or far too loud.
import {companyOf,drawFolk,drawDancer} from './people.js';
import {between,easing,arrival,comer,stageFor} from './stages.js';
import {inSight} from './wind.js';
import {needsOf,NEEDS} from './balance.js';
import {COMMISSIONS} from './commissions.js';
import {weatherActive} from './weather.js';
const togHash=(a,b=0)=>{const n=Math.sin(a*61.7+b*149.3)*24137.9;return n-Math.floor(n);};
const PLACES=new Set(['park','town-square','beach','garden','campus-square','royal-garden','palace-square']);
const AWNINGS=new Set(['market','shop','bakery','cafe','ice-cream','workshop','station','school','library','theater']);
// Straight pieces of road without a building on them, long enough for something to happen.
export function stretchesOf(r){
 const s=r.sim,key=`${s.land.length}|${s.year>>3}|${s.routes?.length||0}`;if(r.stretches?.sim===s&&r.stretches.key===key)return r.stretches.list;
 const list=[],free=(x,y)=>{const n=s.tile(x,y);return n?.kind==='land'&&n.road&&!n.building&&!n.buildSite&&!n.river&&!n.landform;};
 for(const t of s.land)for(const [dx,dy] of [[1,0],[0,1]]){if(!free(t.x,t.y)||free(t.x-dx,t.y-dy))continue;let n=1;while(n<6&&free(t.x+dx*n,t.y+dy*n))n++;if(n>=3)list.push({x:t.x,y:t.y,dx,dy,n:n-1});}
 r.stretches={sim:s,key,list};return list;
}
const alongRoad=(r,q,u,side=0)=>r.p(q.x+q.dx*u-q.dy*side,q.y+q.dy*u-q.dx*side);
const guestsFor=(r,q,turn)=>companyOf(r.sim,700+(q.x*13+q.y*7+turn*3&255),10);
const grown=f=>({...f,...(f.kind==='child'||f.kind==='elder'?{kind:'plain',build:'slim',gait:'stride'}:{}),tool:''});
const seenBy=(r,alpha,draw)=>{const c=r.ctx;if(alpha>=1)return draw();if(alpha<=0)return;c.save();c.globalAlpha*=alpha;draw();c.restore();};
// Every act gets a piece of road, the time since it began and how long it lasts.
const ACTS=[
 {id:'greet',last:17,play(r,q,g,t){
  // Two people who know each other. Hats off, a chat, and on they go.
  const mid=q.n/2;for(const side of [0,1]){const way=side?-1:1,walk=t<6?(t/6-1)*mid*way-.16*way:t<11?-.16*way:(t-11)/6*mid*way-.16*way*(1-(t-11)/6),p=alongRoad(r,q,mid+walk,.1*way),next=alongRoad(r,q,mid+walk+way*.1,.1*way),still=t>=6&&t<11,right=next.x>=p.x,who=grown(g[side+1]),a=Math.min(1,t*1.5,(17-t)*1.5);
   r.enqueueActor(p.y+3,()=>seenBy(r,a,()=>still&&t<8.4?drawDancer(r,p.x,p.y,side,{...who,build:'tall'},right):drawFolk(r,p.x,p.y,120+side,who,right,!still)));
  }}},
 {id:'piano',last:24,play(r,q,g,t){
  // Carry, carry, put it down, wipe your forehead, and once more.
  const rest=t>10&&t<14,u=(t<10?t:t<14?10:t-4)/20*q.n,p=alongRoad(r,q,u),far=alongRoad(r,q,u+.1),right=far.x>=p.x,d=right?1:-1,slope=(far.y-p.y)/Math.max(.1,Math.abs(far.x-p.x)),up=rest?0:6+Math.sin(t*7)*.7,a=Math.min(1,t*1.5,(24-t)*1.5),grand=r.sim.year>=1700;
  for(const [i,k] of [[0,-17],[1,17]]){const x=p.x+d*k,y=p.y+slope*k;r.enqueueActor(y+(i?4:2),()=>seenBy(r,a,()=>{const who={...grown(g[i+1]),build:'broad'};drawFolk(r,x,y,130+i,who,rest?(i===0):right,!rest);if(rest)r.lifesize(x,y,()=>r.line([[x+2,y-7],[x+3,y-12+Math.sin(t*5)]],who.shade,1.4));}));}
  r.enqueueActor(p.y+3.4,()=>seenBy(r,a,()=>{const Q=(x,y)=>[p.x+d*x,p.y-up+y+slope*x],box=(x,y,w,h,color)=>r.poly([Q(x,y),Q(x+w,y),Q(x+w,y+h),Q(x,y+h)],color),dot=(x,y,rx,ry,color)=>r.ellipse(...Q(x,y),rx,ry,color);
   if(grand){dot(0,up+1,13,3,'#3d4a3a22');box(-12,-17,24,15,'#4a3a34');box(-12,-18.4,24,2,'#6b5348');box(-10,-8.6,20,3,'#fbf8ee');for(let k=0;k<7;k++)box(-8.6+k*2.7,-8.6,1.2,1.8,'#2f2a27');for(const x of [-10.6,9])r.line([Q(x,-2),Q(x,0)],'#2f2a27',1.6);dot(6,-14,2,1.4,'#c98d4c');}
   else{dot(0,up+1,14,3,'#3d4a3a22');box(-16,-8,32,6,'#b98f56');box(-16,-8,32,1.8,'#d0ac70');dot(16,-5,2,3,'#e3c892');dot(16,-5,1,1.6,'#b98f56');}
   if(rest)for(let k=0;k<3;k++){const f=(t*.8+k/3)%1;r.line([[p.x-6+k*6,p.y-24-f*6],[p.x-6+k*6,p.y-26-f*6]],`rgba(95,138,153,${(1-f).toFixed(2)})`,1.2);}}));
  // One who only gives directions.
  const x=p.x+d*2,y=p.y-13;r.enqueueActor(y,()=>seenBy(r,a,()=>drawDancer(r,x,y,3,{...grown(g[5]),build:'round'},right)));}},
 {id:'chase',last:13,play(r,q,g,t){
  // The dog has the sausages. The butcher has an opinion about that.
  const at=(dt)=>{const u=(t-dt)/11;return u<0||u>1?null:{p:alongRoad(r,q,-.6+u*(q.n+1.2),Math.sin(u*14)*.12),n:alongRoad(r,q,-.6+(u+.02)*(q.n+1.2)),a:Math.min(1,u*9,(1-u)*9)};};
  const dog=at(0);if(dog){const {p,n,a}=dog,d=n.x>=p.x?1:-1,run=Math.sin(t*22);r.enqueueActor(p.y+3,()=>seenBy(r,a,()=>{const c=r.ctx;c.save();c.translate(p.x,p.y-Math.abs(run)*2.4);c.scale(d*1.35,1.35);r.ellipse(0,1,5,1.3,'#3d4a3a26');for(const [k,f] of [[-3,1],[-2,-1],[2,-1],[3,1]])r.line([[k,-2],[k+run*2.4*f,1]],'#6b4a34',1.1);r.ellipse(0,-3.6,4.4,2.2,'#8a6a4c');r.ellipse(4.6,-5.6,2.2,1.9,'#8a6a4c');r.line([[3.6,-7],[2.4,-4.6]],'#5e4630',1.4);r.line([[-4,-4.4],[-7,-7.6+run]],'#8a6a4c',1.4);for(let k=0;k<4;k++)r.ellipse(5.4-k*3.6,-4+Math.sin(t*9+k)*1.4+k*.4,1.9,1.1,'#c9604c');c.restore();}));}
  for(const [i,dt] of [[0,1.3],[1,1.9],[2,2.5]]){const f=at(dt);if(!f)continue;const {p,n,a}=f,who=i===2?{...g[0],kind:'child',build:'small',gait:'hop'}:{...grown(g[i+1]),gait:'rush',head:i?'':'toque'};r.enqueueActor(p.y+3,()=>seenBy(r,a,()=>drawFolk(r,p.x,p.y+(i-1)*2,140+i,who,n.x>=p.x,true)));}}},
 {id:'ball',last:26,play(r,q,g,t){
  const mid=q.n/2,A=alongRoad(r,q,mid-.55,.12),B=alongRoad(r,q,mid+.55,-.12),a=Math.min(1,t,(26-t)),beat=(t*.55)%2,u=beat%1,to=beat>=1,F=to?B:A,G=to?A:B;
  for(const [i,p,o] of [[0,A,B],[1,B,A]])r.enqueueActor(p.y+3,()=>seenBy(r,a,()=>(u<.25)===(to===!!i)?drawDancer(r,p.x,p.y,i,{...g[0],kind:'child',build:'small',gait:'hop',coat:i?'#5aa0b4':'#e2674c'},o.x>p.x):drawFolk(r,p.x,p.y,150+i,{...g[0],kind:'plain',build:'small',gait:'hop',coat:i?'#5aa0b4':'#e2674c',shade:i?'#3f7f92':'#b84c36'},o.x>p.x,false)));
  const x=F.x+(G.x-F.x)*u,y=F.y+(G.y-F.y)*u,h=Math.sin(u*Math.PI)*17;r.enqueueActor(y+3.4,()=>seenBy(r,a,()=>{r.ellipse(x,y+.6,2.8,1,'#3d4a3a2a');r.ellipse(x,y-2.4-h,2.8,2.8,'#f6f1e2');r.ellipse(x+.6,y-2-h,1.2,1.2,'#c9584a');}));}},
 {id:'gossip',last:22,play(r,q,g,t){
  // Three heads together. And then, all at once, they look at you.
  const p=alongRoad(r,q,q.n/2,.24),look=t%11>8.4,a=Math.min(1,t,(22-t));for(const [i,dx,dy] of [[0,-9,1],[1,9,1],[2,0,-5]])r.enqueueActor(p.y+dy+3,()=>seenBy(r,a,()=>drawFolk(r,p.x+dx,p.y+dy,160+i,grown(g[i+2]),look?i%2===0:dx<=0,false)));}}
];
const SLOT=29;
export function actsOf(r){
 const list=stretchesOf(r);if(!list.length||r.sim.population<12)return[];const slots=1,out=[],used=new Set();
 for(let i=0;i<slots;i++){const now=r.time+i*7.3,turn=Math.floor(now/SLOT),act=ACTS[(turn+i+r.sim.seed%5)%ACTS.length];let k=Math.floor(togHash(turn+11,i*5+r.sim.seed%61)*list.length);
  // One little scene at a time, and preferably somewhere you can see it.
  for(let j=0;j<list.length&&(used.has(k)||r.origin&&!inSight(r,alongRoad(r,list[k],list[k].n/2),-20));j++)k=(k+1)%list.length;if(used.has(k))continue;used.add(k);out.push({act,q:list[k],t:now-turn*SLOT,turn});}
 return out;
}
const isWet=s=>s.storm>0||['shower','thunder'].includes(weatherActive(s));
// Two on a bench. One of them is asleep on the other, who does not dare to move.
function benchPair(r){
 const s=r.sim,t=r.reduced?6:r.time;let left=1;
 for(const b of r.visibleTiles||[]){
  if(left<=0)break;if(!PLACES.has(b.building)||b.fire||togHash(b.x,b.y+s.seed%37)>(b.building==='town-square'?1:.4))continue;const p=r.p(b.x,b.y);if(r.origin&&!inSight(r,p))continue;left--;
  const x=p.x+(b.building==='town-square'?24:-5),y=p.y+5,g=companyOf(s,300+(b.x*7+b.y&63)+Math.floor(s.year/40),10),lean=easing(3,7,(t+togHash(b.y,b.x)*30)%30)*(1-easing(24,26,(t+togHash(b.y,b.x)*30)%30));
  r.enqueueActor(y+4,()=>{r.poly([[x-13,y-2.4],[x+5,y+6.6],[x+8.4,y+4.8],[x-9.6,y-4.2]],'#b98f56');r.poly([[x-9.6,y-4.2],[x+8.4,y+4.8],[x+8.4,y+1],[x-9.6,y-8]],'#a9824f');for(const [u,v] of [[-12,-1.6],[4.6,6.6]])r.line([[x+u,y+v],[x+u,y+v+3]],'#7d6a50',1.2);
   for(const [i,dx,dy] of [[0,-6.6,-4],[1,3,.8]])r.lifesize(x+dx,y+dy,()=>{const f=g[i*2+1],X=x+dx,Y=y+dy,tip=i===0?lean*3.4:0;r.line([[X+1.4,Y+.6],[X+3.6,Y+3.8]],f.legs,1.5);r.poly([[X-2.2,Y+1],[X+2.2,Y+1.6],[X+1.8+tip*.5,Y-5.6],[X-1.8+tip*.5,Y-5.8]],f.coat);r.ellipse(X+tip,Y-7.8+tip*.3,2.1,2.2,f.skin);r.poly([[X-2.1+tip,Y-7.6],[X-1.4+tip,Y-10],[X+1.4+tip,Y-10],[X+2.1+tip,Y-8.2]],f.hair);});});
 }
}
// It rains. Everybody happens to need something from the shop.
function shelters(r){
 let left=2;for(const b of r.visibleTiles||[]){if(left<=0)break;if(!AWNINGS.has(b.building)||b.fire||b.buildSite)continue;const p=r.p(b.x,b.y);if(r.origin&&!inSight(r,p))continue;left--;
  const g=companyOf(r.sim,500+(b.x*5+b.y&63),10),color=['#c9584a','#5f8a99','#dba43a'][Math.floor(togHash(b.x,b.y)*3)],x=p.x+12,y=p.y+10;
  for(const [i,dx,dy] of [[0,-8,3.6],[1,0,0],[2,8,-3.6]])r.enqueueActor(y+dy+2,()=>drawFolk(r,x+dx,y+dy,170+i,{...grown(g[i+3]),umbrella:false},i%2===0,false));
  r.enqueueActor(y+9,()=>{for(const [u,v] of [[-17,8.4],[17,-8.4]])r.line([[x+u,y+v],[x+u,y+v-22]],'#7d6a50',1.2);for(let k=0;k<6;k++){const u=-19+k*6.4,w=u+6.4;r.poly([[x+u,y-u*.5-20],[x+w,y-w*.5-20],[x+w-4,y-w*.5-28],[x+u-4,y-u*.5-28]],k%2?'#f6f1e2':color);}if(!r.reduced)for(let k=0;k<5;k++){const f=(r.time*1.6+k*.23)%1,u=-16+k*8;r.line([[x+u,y-u*.5-19+f*20],[x+u,y-u*.5-16+f*20]],'#8baea2aa',.9);}});}
}
// When something big happens most of the village stands around it, and everywhere else it is quiet.
const NO_CROWD=new Set(['fog','frozen-sea','dragon','nothing-day','pilgrims']),STANDING_ROOM=new Set(['farm','beach','park','garden','town-square','campus-square','palace-square','playground','bonfire','campfire']);
function crowdSpots(r,x,y){
 const s=r.sim,at=r.p(x,y),out=[],most=Math.min(r.width<700?9:15,Math.round(4+Math.sqrt(s.population)*.5));
 for(let row=0;row<4&&out.length<most;row++)for(let i=0;i<9&&out.length<most;i++){
  // In front and to the sides, so everybody can see and nobody is in the way.
  const a=(-.12+(i+(row%2)*.5)/8.5*1.24)*Math.PI,X=at.x+Math.cos(a)*(47+row*15)+(togHash(i,row+s.seed%19)-.5)*7,Y=at.y+4+Math.sin(a)*(23+row*8)+(togHash(row,i)-.5)*4,t=s.tile(Math.round((X/23+Y/11.5)/2),Math.round((Y/11.5-X/23)/2));
  if(t?.kind==='land'&&!t.river&&!t.landform&&!t.buildSite&&!t.fire&&(!t.building||STANDING_ROOM.has(t.building)))out.push({x:X,y:Y});
 }
 return out;
}
export function drawCrowd(r){
 const s=r.sim,f=s.festival&&Number.isFinite(s.festival.x)?{id:'party',x:s.festival.x,y:s.festival.y,year:s.festival.until}:null,party=stageFor(r,f,'party',30);
 const g=[r.fair&&{a:r.fair.a,age:r.time-r.fair.at,going:r.fair.leave==null?null:r.time-r.fair.leave},r.moment,party].find(g=>g&&!NO_CROWD.has(g.a.id||g.a.kind));
 if(!g||s.ending||s.population<12){r.gathered=0;return;}
 const [x,y]=g.a.shore||[g.a.x,g.a.y],key=`${g.a.id||g.a.kind}|${g.a.year}|${s.land.length}`;if(r.crowdSpots?.key!==key)r.crowdSpots={key,list:crowdSpots(r,x,y)};
 r.gathered=arrival(g,0,0,0,5);const centre=r.p(x,y);
 r.crowdSpots.list.forEach((spot,i)=>comer(r,{...g.a,x,y,year:Math.round(g.a.year||900)+Math.floor(i/10)*9},g,i,spot.x,spot.y,{centre,from:.6,each:.35,walk:5,far:64,still:i%4!==1,salt:3}));
}
// Everything ordinary makes way while the village is somewhere else.
export function whileQuiet(r,draw){
 const k=1-(r.gathered||0);if(k<=.02)return;if(k>=1)return draw();
 const own=r.enqueueActor;r.enqueueActor=(depth,paint)=>own.call(r,depth,()=>{const c=r.ctx;c.save();c.globalAlpha*=k;paint();c.restore();});try{draw();}finally{r.enqueueActor=own;}
}
export function drawTogether(r){
 const s=r.sim;if(s.ending)return;const dark=r.light?.darkness||0;
 if(isWet(s)){shelters(r);return;}if(s.storm||dark>.7)return;
 benchPair(r);drawBalance(r);if(dark>.45||r.reduced)return;
 for(const {act,q,t,turn} of actsOf(r))if(t<act.last)act.play(r,q,guestsFor(r,q,turn),t);
}
// How the island is doing, once a year: the two needs that are furthest off.
export function strainOf(s){
 const key=`${s.year}|${s.land.length}|${s.commissions?.built?.length||0}`;if(s.strain?.key===key)return s.strain.list;
 const needs=needsOf(s,COMMISSIONS),list=s.year<150?[]:NEEDS.map(need=>({need,ratio:needs[need].ratio,side:needs[need].ratio<.7?'low':needs[need].ratio>1.25?'high':''})).filter(n=>n.side).sort((a,b)=>Math.abs(Math.log(Math.max(.05,b.ratio)))-Math.abs(Math.log(Math.max(.05,a.ratio)))).slice(0,2);
 Object.defineProperty(s,'strain',{value:{key,list},writable:true,configurable:true,enumerable:false});return list;
}
const lowWall=(r,x,y)=>{for(let k=0;k<5;k++){const u=-18+k*7.4;r.poly([[x+u,y+u*.5],[x+u+7.2,y+(u+7.2)*.5],[x+u+7.2,y+(u+7.2)*.5-6],[x+u,y+u*.5-6]],k%2?'#cfc6ae':'#dcd4bf');r.poly([[x+u,y+u*.5-6],[x+u+7.2,y+(u+7.2)*.5-6],[x+u+10,y+(u+7.2)*.5-7.4],[x+u+2.8,y+u*.5-7.4]],'#ece5d3');}};
const standsBy=(r,x,y,i,f,right,extra)=>r.enqueueActor(y+3,()=>{drawFolk(r,x,y,180+i,{...f,tool:''},right,false);if(extra)r.lifesize(x,y,()=>extra(x,y));});
export const STRAINS={
 'plezier-low'(r,x,y,g,t){r.enqueueActor(y+2,()=>lowWall(r,x,y));for(const i of [0,1,2]){const u=-11+i*11,X=x+u,Y=y+u*.5-6;r.enqueueActor(y+u*.5+4,()=>r.lifesize(X,Y,()=>{const f=g[i+1],swing=r.reduced?0:Math.sin(t*1.4+i*2)*1.2;r.line([[X-1,Y],[X-1.4+swing,Y+4.4]],f.legs,1.4);r.line([[X+1,Y],[X+1.2-swing,Y+4.4]],f.legs,1.4);r.poly([[X-2.2,Y+.4],[X+2.2,Y+.4],[X+1.8,Y-5.4],[X-1.8,Y-5.4]],f.coat);r.ellipse(X+.6,Y-7.2,2.1,2.1,f.skin);r.poly([[X-1.6,Y-7.4],[X-1,Y-9.6],[X+1.8,Y-9.6],[X+2.6,Y-7.9]],f.hair);r.line([[X+2,Y-3.4],[X+1.4,Y-5.6]],f.shade,1.3);}));}},
 'plezier-high'(r,x,y,g,t){const F=['#c9604c','#e2b955','#5f8a99','#e58aa0'];r.enqueueActor(y-8,()=>{for(const [o,s] of [[0,1],[7,-1]])r.line(Array.from({length:9},(_,k)=>[x-26+k*6.4,y+o-6+Math.sin(k*1.4)*3*s]),F[o?2:0],1);for(let k=0;k<26;k++)r.ellipse(x-28+togHash(k,1)*56,y-10+togHash(k,2)*20,1.2,.8,F[k%4]);for(let k=0;k<3;k++){const X=x-20+k*18,Y=y+6-k*4;r.poly([[X-2.4,Y+1],[X+2.4,Y+1],[X,Y-6]],F[k]);}});standsBy(r,x-7,y,0,grown(g[3]),true,(X,Y)=>{for(const d of [-2,2])r.ellipse(X+d,Y-10.6,1.5,1.5,'#ffffff');});standsBy(r,x+13,y+3,1,grown(g[5]),false,(X,Y)=>{r.ellipse(X-2,Y-10.6,1.5,1.5,'#ffffff');});},
 'rust-low'(r,x,y,g,t){for(const [i,dx,dy] of [[0,-15,2],[1,13,-3]])standsBy(r,x+dx,y+dy,i,grown(g[i+2]),i===0,(X,Y)=>{for(const d of [-1,1])r.line([[X+d*2,Y-7],[X+d*4,Y-10],[X+d*2,Y-10.8]],g[i+2].shade,1.4);});const hit=Math.floor(t*4)%2;r.enqueueActor(y+9,()=>r.lifesize(x,y+6,()=>{const Y=y+6;r.person(x,Y,'#e2674c',5);r.ellipse(x+4,Y-3.4,3.4,2.6,'#f6f1e2');r.rect(x+.6,Y-3.4,6.8,3,'#c9584a');r.line([[x+1.6,Y-6],[x+3.4,Y-5-hit*3]],'#6e5a44',.9);r.line([[x+2,Y-6],[x+6,Y-8+hit*3]],'#6e5a44',.9);}));if(!r.reduced)for(let k=0;k<3;k++){const f=(t*1.4+k/3)%1;r.enqueueActor(y+20,()=>{const c=r.ctx;c.beginPath();c.ellipse(x+4,y-4,6+f*17,4+f*10,0,0,Math.PI*2);c.strokeStyle=`rgba(201,88,74,${((1-f)*.6).toFixed(3)})`;c.lineWidth=1.2;c.stroke();});}},
 'rust-high'(r,x,y,g,t){r.enqueueActor(y+5,()=>{r.ellipse(x,y+1,19,8,'#3d4a3a1e');r.ellipse(x,y-5,16,7,'#b98f56');r.ellipse(x,y-6.6,16,7,'#d0ac70');for(const [i,dx,dy] of [[0,-10,-7],[1,2,-10],[2,11,-6]]){const f=g[i+2];r.ellipse(x+dx,y+dy,4.6,2.6,f.coat);r.ellipse(x+dx+(i-1)*-2,y+dy-2.6,2.5,2.4,f.hair);}const c=r.ctx;c.fillStyle='#4a5f66';for(let k=0;k<3;k++){const f=((r.reduced?.4:t*.2)+k/3)%1;c.save();c.globalAlpha*=(1-f)*.9;c.font=`italic ${(6+f*4).toFixed(1)}px Georgia, serif`;c.fillText('z',x-10+k*10+f*5,y-15-f*15);c.restore();}});},
 'kennis-low'(r,x,y,g,t){const turn=r.reduced?0:Math.floor(t/3)%4*Math.PI/2;for(const [i,dx] of [[0,-9],[1,9]])standsBy(r,x+dx,y+Math.abs(dx)*.1,i,grown(g[i+3]),i===0);r.enqueueActor(y+9,()=>{const c=r.ctx;c.save();c.translate(x,y-11);c.rotate(turn+.1);r.rect(-6.4,-5,12.8,10,'#f3e6c0');r.line([[-4.6,2.6],[-1,-1.6],[2,1],[4.6,-3]],'#c9584a',1);r.ellipse(-3,-2.4,1.6,1,'#86ab5e');c.restore();});},
 'kennis-high'(r,x,y,g,t){const w=r.reduced?0:Math.sin(t*2.4);standsBy(r,x,y,0,{...grown(g[3]),build:'tall'},true,(X,Y)=>{for(let k=0;k<9;k++)r.rect(X+1+w*k*.16-1,Y-7-k*1.9,6,1.7,['#a9493e','#e6d9b4','#4f7f8b','#dba43a'][k%4]);});standsBy(r,x-17,y+4,1,grown(g[6]),true,(X,Y)=>{r.poly([[X+2,Y-7],[X+6,Y-8.6],[X+6,Y-4.6],[X+2,Y-3]],'#e6d9b4');r.poly([[X+6,Y-8.6],[X+9,Y-7],[X+9,Y-3.2],[X+6,Y-4.6]],'#fbf8ee');});},
 'werk-low'(r,x,y,g,t){r.enqueueActor(y+5,()=>{r.poly([[x-14,y-1],[x,y+6],[x,y-3],[x-14,y-10]],'#c9a77a');r.poly([[x,y+6],[x+12,y],[x+12,y-9],[x,y-3]],'#a9824f');for(let k=0;k<4;k++)r.poly([[x-17+k*7,y-22+k*3.4],[x-10+k*7,y-18.6+k*3.4],[x-8+k*7,y-25+k*3.4],[x-15+k*7,y-28.4+k*3.4]],k%2?'#f6f1e2':'#8a5b95');for(const [a,b] of [[-15,-1],[11,1]])r.line([[x+a,y+b],[x+a,y+b-21]],'#7d6a50',1.2);const f=g[4];r.ellipse(x-5,y-9,5,2.8,f.coat);r.ellipse(x-8,y-11.6,2.8,2.7,f.hair);r.ellipse(x+15,y+5,3,1.4,'#3d4a3a22');});if(!r.reduced){const f=(t*.07)%1;r.enqueueActor(y+13,()=>{const X=x-34+f*68,Y=y+11;for(let k=0;k<3;k++){const a=t*3+k*Math.PI/3;r.line([[X-Math.cos(a)*4,Y-4-Math.sin(a)*4],[X+Math.cos(a)*4,Y-4+Math.sin(a)*4]],'#b39b6a',.9);}});}},
 'werk-high'(r,x,y,g,t){for(const i of [0,1,2]){const w=(r.reduced?i:t*1.5)+i*2.1,X=x+Math.cos(w)*19,Y=y+Math.sin(w)*8,right=-Math.sin(w)>0;r.enqueueActor(Y+3,()=>{drawFolk(r,X,Y,190+i,{...grown(g[i+2]),gait:'rush'},right,true);const d=right?1:-1;r.lifesize(X,Y,()=>{for(let k=0;k<4;k++)r.rect(X+d*2-2,Y-6-k*1.1,5,.9,k%2?'#e6d9b4':'#fffdf4');});for(let k=0;k<2;k++){const f=(t*.9+k/2+i*.3)%1;r.poly([[X-d*(6+f*12)-2,Y-12+f*8],[X-d*(6+f*12)+2,Y-13+f*8],[X-d*(6+f*12)+2.4,Y-10+f*8],[X-d*(6+f*12)-1.6,Y-9+f*8]],`rgba(255,253,244,${(1-f).toFixed(3)})`);}});}}
};
// On the grass or the road next to the square, always the same place for the same complaint.
function drawBalance(r){
 const s=r.sim,list=strainOf(s).slice(0,1);if(!list.length||s.population<30)return;const cached=r.strainSpots;let spots=cached?.sim===s&&cached.year===s.year>>4&&cached.land===s.land.length?cached.spots:null;
 if(!spots){const ok=t=>!t.landform&&!t.river&&!t.buildSite&&!t.building&&!t.foundingHome&&!t.yardOf&&t.reservedFor!=='bridge-approach';const near=s.land.filter(t=>ok(t)&&Math.hypot(t.x,t.y-2)>=1.4).sort((a,b)=>Math.hypot(a.x,a.y-2)+(a.road?1.5:0)-Math.hypot(b.x,b.y-2)-(b.road?1.5:0)||a.x-b.x);spots=[near[0],near.find(t=>near[0]&&Math.hypot(t.x-near[0].x,t.y-near[0].y)>2.5)];r.strainSpots={sim:s,year:s.year>>4,land:s.land.length,spots};}
 list.forEach((e,i)=>{const spot=spots[i];if(!spot||spot.building||spot.buildSite)return;const p=r.p(spot.x,spot.y);if(r.origin&&!inSight(r,p))return;STRAINS[`${e.need}-${e.side}`]?.(r,p.x,p.y+2,companyOf(s,40+Math.floor(s.year/40),10),r.reduced?1:r.time);});
}
