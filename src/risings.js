// Building that is worth watching: posts, walls, rafters, and then the roof comes down with a small bounce.
// And every new age runs over the island like a wave: the houses hop, something goes up, and the first of its kind drives by.
import {between,easing,landing} from './stages.js';
import {companyOf,drawFolk,drawDancer} from './people.js';
import {centuryPlace} from './centuries.js';
const WAVE_SECONDS=7;
const riseHash=(a,b=0)=>{const n=Math.sin(a*57.3+b*131.1)*18143.7;return n-Math.floor(n);};
// What lies flat gets stakes and a rope; nobody puts a roof on a field.
const LOW_WORK=new Set(['farm','garden','park','forest','tree','flowers','beach','playground','solar','campfire','bonfire','town-square','campus-square','palace-square','castle-garden','royal-garden','pool','airfield','allotment','fairground','festival-ground','quarry','well']);
const ROOF_LINE={hut:9,house:15,townhouse:28,tower:40,manor:22,palace:30,factory:18,warehouse:14,church:18,school:16,library:16,museum:18};
const siteId=t=>`${t.x},${t.y}`;
const clipBox=(c,x,y,w,h)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.clip?.();};
// Once per frame: which sites are growing and which ones have just been finished.
export function advanceRisings(r){
 const s=r.sim,now=r.time;if(r.rising?.sim!==s)r.rising={sim:s,at:now,sites:new Map(),landed:new Map(),age:s.age.id,wave:null,first:true};
 const w=r.rising,dt=Math.max(0,Math.min(.3,now-w.at));w.at=now;
 for(const t of s.land){
  const id=siteId(t),known=w.sites.get(id);
  if(t.buildSite){const goal=Math.min(1,(t.buildSite.progress+.7)/t.buildSite.duration);if(known)known.shown+=(goal-known.shown)*Math.min(1,dt*1.3);else w.sites.set(id,{shown:w.first?goal:0,type:t.buildSite.type});}
  else if(known){w.sites.delete(id);if(t.building===known.type&&!LOW_WORK.has(t.building)&&!r.reduced&&!r.posing&&w.landed.size<12)w.landed.set(id,now);}
 }
 for(const [id,from] of w.landed)if(now-from>5.4||now<from)w.landed.delete(id);
 if(w.age!==s.age.id){w.age=s.age.id;if(!w.first&&!r.reduced&&!r.posing&&!s.ending)w.wave={id:s.age.id,at:now,road:centuryPlace(s,'road'),far:Math.max(6,...s.land.map(t=>Math.hypot(t.x,t.y-1)))};}
 if(w.wave&&(now-w.wave.at>WAVE_SECONDS+10||s.ending))w.wave=null;
 w.first=false;
}
export function drawSite(r,t){
 const p=r.p(t.x,t.y),s=t.buildSite,k=r.rising?.sites.get(siteId(t))?.shown??s.progress/s.duration,x=p.x,y=p.y,wood='#a8885c',light='#d8c193',dark='#bfa273';
 r.diamond(x,y-2,17,8.5,'#c1b189');
 if(LOW_WORK.has(s.type)){
  for(const [i,[dx,dy]] of [[-14,-2],[0,5],[14,-2],[0,-9]].entries()){const up=landing(i*.12,i*.12+.2,k)*8;if(up>.3)r.line([[x+dx,y+dy],[x+dx,y+dy-up]],wood,1.5);}
  if(k>.55)r.line([[x-14,y-8],[x,y-1],[x+14,y-8],[x,y-15],[x-14,y-8]],'#e8dfc4',.7);
  for(let i=0;i<Math.floor(k*5);i++)r.line([[x-11+i*4.4,y-3-i*1.1],[x-3+i*4,y+1.4-i*1.6]],'#9c835a',1.6);
 }else{
  const H=Math.min(24,ROOF_LINE[s.type]||15),wall=easing(.26,.72,k)*H,L=[x-14,y-3],F=[x,y+4],R=[x+14,y-3],B=[x,y-10],post=(q,i)=>{const up=landing(i*.055,i*.055+.14,k)*H;if(up>.4)r.line([q,[q[0],q[1]-up]],wood,1.7);};
  post(B,0);post(L,1);post(R,3);
  if(wall>.5){
   r.poly([L,F,[F[0],F[1]-wall],[L[0],L[1]-wall]],light);r.poly([F,R,[R[0],R[1]-wall],[F[0],F[1]-wall]],dark);
   for(let h=3.4;h<wall;h+=3.4){r.line([[L[0],L[1]-h],[F[0],F[1]-h],[R[0],R[1]-h]],'#a88f6266',.7);}
   if(wall>7){r.poly([[x-8.6,y-.2],[x-4.6,y+1.8],[x-4.6,y-6],[x-8.6,y-8]],'#6d5640');if(wall>10)r.poly([[x+5,y-6],[x+9,y-8],[x+9,y-12],[x+5,y-10]],'#7d684e');}
  }
  post(F,2);
  // Rafters: the shape of a roof, with the sky still in it.
  const beam=between(.72,.96,k);if(beam>0){const top=H+8*beam;for(const u of [0,.33,.66,1]){const a=[L[0]+(F[0]-L[0])*u,L[1]+(F[1]-L[1])*u-H],b=[B[0]+(R[0]-B[0])*u,B[1]+(R[1]-B[1])*u-H],m=[(a[0]+b[0])/2,(a[1]+b[1])/2+H-top];if(beam>=u*.8)r.line([a,m,b],wood,1.1);}if(beam>=1)r.line([[x-7,y-6.5-top],[x+7,y+.5-top]],wood,1.3);}
 }
 // The pile gets smaller; one hammers, the other fetches.
 const left=Math.ceil((1-k)*5);for(let i=0;i<left;i++)r.line([[x+15,y+5.4-i*1.5],[x+25,y+.4-i*1.5]],i%2?'#d0ac70':'#b98f56',1.5);
 r.lifesize(x-16,y+3,()=>{r.person(x-16,y+3,'#bd996c',2);const hammer=r.reduced?0:Math.sin(r.activityTime*7)*4;r.line([[x-15,y-2],[x-10,y-7+hammer]],'#887953',1.3);r.line([[x-12,y-8+hammer],[x-8,y-7+hammer]],'#8b8e74',2);});
 if(!r.reduced&&k<.92){const u=(r.activityTime*.22+riseHash(t.x,t.y))%1,back=u>.5,v=back?2-u*2:u*2,X=x+22-v*18,Y=y+7+v*1.2,who=companyOf(r.sim,900+(t.x*7+t.y&31),10)[1];r.enqueueActor(Y+3,()=>drawFolk(r,X,Y,90+(t.x+t.y&7),{...who,kind:'plain',build:'broad',gait:'stride',skirt:false,head:'cap',tool:back?'':'plank'},back,true));}
}
// Around everything that stands: a finished roof that lands, or a hop when the wave of a new age passes.
export function drawRisen(r,t,p,draw){
 const w=r.rising;if(!w)return false;const from=w.landed.get(siteId(t)),c=r.ctx;
 if(from!=null){
  const age=r.time-from,H=ROOF_LINE[t.building]||15,k=between(0,.75,age);
  if(k<1){
   c.save();clipBox(c,p.x-50,p.y-H,100,H+40);draw();c.restore();
   c.save();c.globalAlpha*=Math.min(1,k*3);c.translate(0,-(1-k*k)*40);clipBox(c,p.x-60,p.y-H-130,120,130);draw();c.restore();
  }else{const give=age<1.6?Math.sin((age-.75)*15)*Math.exp(-(age-.75)*5)*.1:0;c.save();c.translate(p.x,p.y);c.scale(1+give*.6,1-give);c.translate(-p.x,-p.y);draw();c.restore();}
  // Dust, and then somebody with a bag who gets the key.
  if(age>.7&&age<1.7){const u=age-.7;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;r.ellipse(p.x+Math.cos(a)*(13+u*15),p.y+Math.sin(a)*(6+u*7)-u*3,(3.4-u*1.4),(2.2-u),`rgba(236,226,196,${(1-u).toFixed(3)})`);}}
  if(age>1.9&&age<5.2&&['hut','house','townhouse','manor'].includes(t.building)){const u=between(1.9,4.9,age),x=p.x+26-u*31,y=p.y+16-u*14,who=companyOf(r.sim,t.x*31+t.y+(t.builtYear||0),10)[2];r.enqueueActor(p.y+9,()=>{c.save();c.globalAlpha*=1-between(.88,1,u);drawFolk(r,x,y,97,{...who,kind:'basket',tool:'sack'},false,true);c.restore();});}
  return true;
 }
 const wave=w.wave;if(!wave||LOW_WORK.has(t.building)||t.building==='original-tree')return false;
 const u=waveAt(r,wave,t);if(u<=0||u>=.9)return false;
 const hop=Math.sin(u/.9*Math.PI),give=Math.sin(u/.9*Math.PI*2)*.07;c.save();c.translate(p.x,p.y-hop*5);c.scale(1-give,1+give);c.translate(-p.x,-p.y);draw();c.restore();return true;
}
const waveAt=(r,wave,t)=>r.time-wave.at-.6-Math.hypot(t.x,t.y-1)/wave.far*WAVE_SECONDS;
// The front of the wave, on the ground.
export function drawWaveFront(r){
 const wave=r.rising?.wave;if(!wave)return;const c=r.ctx,[light]=AGE_COLOURS[wave.id]||AGE_COLOURS.classical;c.save();c.fillStyle=light;
 for(const t of r.visibleTiles||[]){if(t.kind!=='land'||t.landform)continue;const u=waveAt(r,wave,t);if(u<-.2||u>.95)continue;const p=r.p(t.x,t.y);c.globalAlpha=.78*Math.sin(between(-.2,.95,u)*Math.PI);c.beginPath();c.moveTo(p.x,p.y-11.5);c.lineTo(p.x+23,p.y);c.lineTo(p.x,p.y+11.5);c.lineTo(p.x-23,p.y);c.closePath();c.fill();}
 c.restore();
}
export const AGE_COLOURS={classical:['#f4e3b4','#c96f4a','#e8d9b8','#7d9a5e'],medieval:['#f0d58a','#b8433a','#e2b955','#3f6a8f'],renaissance:['#fff0c2','#5a78b2','#e2b955','#8a5b95'],industrial:['#fbe9cf','#6c5f58','#c98d4c','#a9493e'],modern:['#fff0b8','#e2674c','#f0be4b','#5aa0b4'],contemporary:['#dff0e2','#e58aa0','#6fb0cf','#f0be4b'],future:['#d3f0ee','#5aa0b4','#9fd8cf','#f6f4ea']};
// What goes up from the roofs as the wave passes: something that belongs to the new age.
export const AGE_GIFTS={
 classical(r,x,y,u,i,k){r.line([[x-7,y],[x,y-3],[x+7,y]],k[3],1);for(let j=-3;j<=3;j++)r.ellipse(x+j*2.2,y-2.6+Math.abs(j)*.8,1.5,.9,j%2?k[3]:'#97b277');},
 medieval(r,x,y,u,i,k){const w=Math.sin(r.time*5+i)*1;r.line([[x,y+7],[x,y-8]],'#6e5a44',.9);r.poly([[x,y-8],[x+9,y-6+w],[x+6.4,y-4+w],[x+9,y-1.6+w],[x,y-1]],k[1+i%3]);},
 renaissance(r,x,y,u,i,k){for(let j=0;j<7;j++){const a=j/7*Math.PI*2,q=3+Math.min(1,u*1.3)*8;r.ellipse(x+Math.cos(a)*q,y-4+Math.sin(a)*q*.8,1.1,1.1,k[1+(i+j)%3]);}},
 industrial(r,x,y,u,i){for(let j=0;j<3;j++){const f=(u*.6+j/3)%1;r.ellipse(x+Math.sin(f*6+i)*2,y-f*15,2+f*3.4,1.6+f*2.4,`rgba(250,249,244,${((1-f)*.8).toFixed(3)})`);}},
 modern(r,x,y,u){const on=u>.45&&Math.sin(u*26)>-.6;if(on)r.ellipse(x,y-4,7,7,'#ffe48f55');r.ellipse(x,y-4,2.8,3.2,on?'#ffe07a':'#d9d6c8');r.rect(x-1.3,y-1.4,2.6,2,'#8a8f94');},
 contemporary(r,x,y,u,i,k){const h=u*8;r.line([[x,y+3-h],[x+1,y-4-h]],'#8b8577',.5);r.ellipse(x+1,y-8-h,3.4,4.1,k[1+i%3]);r.ellipse(x,y-9.4-h,1,1.4,'#ffffff99');},
 future(r,x,y,u,i,k){const w=Math.sin(r.time*2+i)*2,s=Math.sin(r.time*30)*3.4;r.rect(x-2.6+w,y-7,5.2,2.4,k[3]);r.ellipse(x+w,y-4.2,1.2,.9,k[1]);for(const d of [-4.6,4.6]){r.line([[x+w,y-6.4],[x+w+d,y-7.6]],'#7f8f96',.8);r.line([[x+w+d-Math.abs(s),y-8.2],[x+w+d+Math.abs(s),y-8.2]],'#b8c6c9',.8);}}
};
// The very first one drives down the longest road, and everybody comes out to see it.
export const AGE_FIRSTS={
 classical(r,t){r.ellipse(-5,-3,3.4,3.4,'#8a6a45');r.ellipse(5,-3,3.4,3.4,'#8a6a45');r.rect(-9,-8,18,3.4,'#b98f56');for(const x of [-6,-1,4]){r.ellipse(x,-11,2.2,3.2,'#c96f4a');r.rect(x-1,-15.4,2,2,'#a9583a');}r.horse(17,0,Math.sin(t*9));},
 medieval(r,t){r.horse(0,0,Math.sin(t*10));r.rect(-2.4,-13,4.6,6,'#b8433a');r.ellipse(0,-14.6,2.2,2.2,'#b8bcc0');r.line([[3,-9],[3,-25]],'#6e5a44',1);r.poly([[3,-25],[-8,-23+Math.sin(t*6)],[-5,-20],[-8,-17+Math.sin(t*6)],[3,-17]],'#e2b955');},
 renaissance(r,t){r.ellipse(-6,-3,3.6,3.6,'#5b4a3c');r.ellipse(6,-3,3.6,3.6,'#5b4a3c');r.poly([[-9,-5],[9,-5],[10,-14],[-10,-14]],'#5a78b2');r.rect(-4,-12,8,5,'#d9e4f2');r.poly([[-11,-14],[11,-14],[7,-18],[-7,-18]],'#e2b955');r.horse(19,0,Math.sin(t*9));},
 industrial(r,t){r.rect(-14,-9,10,7,'#a9493e');r.rect(-15,-16,8,8,'#8a3a32');r.rect(-13.4,-14,4.6,4,'#f3dfae');r.poly([[-16.4,-16],[-5.4,-16],[-6.4,-18.4],[-15.4,-18.4]],'#4a4542');r.rect(-6,-10,18,7,'#4f5f58');r.ellipse(12,-6.5,2.4,3.5,'#3c4a44');r.rect(6,-17,3.4,7,'#3c4a44');r.rect(5,-18.4,5.4,1.8,'#c98d4c');r.ellipse(-1,-10.4,2.6,2,'#c98d4c');for(const x of [-11,-4,3,9]){r.ellipse(x,-1.8,2.8,2.8,'#3b3733');r.ellipse(x,-1.8,1.2,1.2,'#c98d4c');}const rod=Math.sin(t*10)*1.6;r.line([[-4+rod,-1.8],[9+rod,-1.8]],'#b8bcc0',1);for(let k=0;k<5;k++){const f=(t*.7+k/5)%1;r.ellipse(7.6-f*26,-20-f*13,2.4+f*5,1.9+f*3.6,`rgba(250,249,244,${((1-f)*.85).toFixed(3)})`);}},
 modern(r,t){r.poly([[-11,-3],[11,-3],[11,-7],[5,-8],[2,-13],[-6,-13],[-8,-8],[-11,-7]],'#e2674c');r.poly([[-5.4,-8],[1.6,-8],[.8,-11.8],[-4.8,-11.8]],'#dff0f2');for(const x of [-6.4,6.4]){r.ellipse(x,-2,2.9,2.9,'#3b3733');r.ellipse(x,-2,1.2,1.2,'#d9d6c8');}r.ellipse(10.6,-5.6,1.2,1.2,'#ffe07a');for(let k=0;k<3;k++){const f=(t*1.1+k/3)%1;r.ellipse(-12-f*9,-3-f*5,1+f*2.6,.8+f*2,`rgba(120,114,106,${((1-f)*.5).toFixed(3)})`);}},
 contemporary(r,t){r.poly([[-13,-3],[13,-3],[13,-9],[9,-15],[-13,-15]],'#f6f4ea');r.rect(-13,-7,26,2,'#e58aa0');r.rect(-9,-13.4,11,5,'#bfe0e6');r.poly([[5,-9],[11,-9],[8.4,-13.4],[5,-13.4]],'#bfe0e6');for(const x of [-7.4,7.4]){r.ellipse(x,-2,2.8,2.8,'#3b3733');r.ellipse(x,-2,1.1,1.1,'#d9d6c8');}r.poly([[-6,-20],[-1,-20],[-3.5,-14.6]],'#dba86a');r.ellipse(-3.5,-21,3,2.6,'#e58aa0');r.ellipse(-3.5,-23.4+Math.sin(t*4)*.3,2.2,1.9,'#fff6dc');},
 future(r,t){const h=3+Math.sin(t*3);r.ellipse(0,1,13,2.6,'#3d4a3a22');r.poly([[-13,-5-h],[-9,-1-h],[9,-1-h],[14,-5-h],[8,-9-h],[-9,-9-h]],'#f6f4ea');r.poly([[-6,-9-h],[6,-9-h],[3,-13.4-h],[-4,-13.4-h]],'#9fd8cf');r.line([[-10,-3-h],[10,-3-h]],'#5aa0b4',1.2);for(const x of [-7,7])r.ellipse(x,-.2-h*.4,3,1,'#9fd8cf88');}
};
export function drawWave(r){
 const wave=r.rising?.wave;if(!wave)return;const t=r.time,age=t-wave.at,k=AGE_COLOURS[wave.id]||AGE_COLOURS.classical,gift=AGE_GIFTS[wave.id],first=AGE_FIRSTS[wave.id],c=r.ctx;
 if(gift)for(const [i,h] of r.sim.houses.entries()){
  if(riseHash(h.x,h.y)>.62||h.fire||h.buildSite)continue;const u=waveAt(r,wave,h);if(u<=.1||u>=6)continue;
  const p=r.p(h.x,h.y),roof=(ROOF_LINE[h.building]||15)+13,up=landing(.1,.9,u),show=Math.min(1,up*1.4,(6-u)*1.2);
  r.enqueueActor(p.y+7,()=>{c.save();c.globalAlpha*=Math.max(0,show);c.translate(p.x,p.y-roof-5+(1-up)*12);c.scale(1.35,1.35);gift(r,0,0,u/6,i,k);c.restore();});
 }
 const road=wave.road;if(!first||!road||age<1.5)return;
 const n=road.length-1,u=(age-1.5)/12,at=v=>r.p(road.x+road.dir[0]*v,road.y+road.dir[1]*v),right=road.dir[0]>0;
 if(u<1){const q=at(-1+u*(n+2));r.enqueueActor(q.y+5,()=>{c.save();c.globalAlpha*=Math.min(1,u*8,(1-u)*8);c.translate(q.x,q.y);if(!right)c.scale(-1,1);c.scale(1.5,1.5);r.ellipse(0,0,15,3,'#3d4a3a22');first(r,t);c.restore();});}
 for(let i=0;i<Math.min(9,n*2+2);i++){const v=(i+.5)/(Math.min(9,n*2+2))*n,side=i%2?.44:-.44,q=r.p(road.x+road.dir[0]*v-road.dir[1]*side,road.y+road.dir[1]*v-road.dir[0]*side),there=between(1.5+i*.3,3.5+i*.3,age)*(1-between(14,16.5,age));if(there<=0)continue;const who=companyOf(r.sim,Math.floor(r.sim.age.year)+i,10)[i%10];r.enqueueActor(q.y+4,()=>{c.save();c.globalAlpha*=there;drawDancer(r,q.x,q.y,i,who,i%2>0);c.restore();});}
}
