// Animals with a plan. Usually not a good plan, but they stick to it.
import {stretchesOf} from './together.js';
import {drawFolk,companyOf} from './people.js';
import {between} from './stages.js';
import {inSight} from './wind.js';
const planHash=(a,b=0)=>{const n=Math.sin(a*47.9+b*83.3)*19927.7;return n-Math.floor(n);};
const planSpot=(r,q,u,side=0)=>r.p(q.x+q.dx*u-q.dy*side,q.y+q.dy*u-q.dx*side);
const planFade=(r,a,draw)=>{const c=r.ctx;if(a>=1)return draw();if(a<=0)return;c.save();c.globalAlpha*=a;draw();c.restore();};
const planFlip=(r,x,right,draw)=>{if(right)return draw();const c=r.ctx;c.save();c.translate(x*2,0);c.scale(-1,1);draw();c.restore();};
function ewe(r,x,y,step,wool){r.ellipse(x,y+.6,5.4,1.6,'rgba(40,50,35,.18)');for(const [l,f] of [[-2.8,1],[-1.2,-1],[1.6,1],[3,-1]])r.line([[x+l,y-1.6],[x+l+step*f,y+.8]],'#3f3b36',.9);for(const [a,b,q] of [[-2.6,-3.6,2.4],[0,-4.4,2.7],[2.4,-3.8,2.4],[-1,-2.6,2.5],[1.6,-2.7,2.3]])r.ellipse(x+a,y+b,q,q*.85,wool);r.ellipse(x+4.8,y-5,1.6,1.9,'#3f3b36');r.ellipse(x+4,y-6.4,1,.5,'#3f3b36');}
function heifer(r,x,y,chew){r.ellipse(x,y+.9,8,2.2,'rgba(40,50,35,.2)');for(const l of [-4.6,-2.8,3,4.6])r.line([[x+l,y-2.4],[x+l,y+1]],'#4a4540',1.4);r.ellipse(x,y-5,6.8,3.7,'#f4f1ea');r.ellipse(x-2.6,y-6,2.5,1.8,'#2f2b28');r.ellipse(x+1.8,y-4,2,1.4,'#2f2b28');r.line([[x-6.6,y-6],[x-8.4,y-2+chew]],'#8a8278',.8);r.ellipse(x+7.8,y-6.8,2.6,2.3,'#f4f1ea');r.ellipse(x+9.4,y-6+chew*.3,1.7,1.2,'#e8b4b0');r.ellipse(x+7.2,y-7.6,.7,.7,'#2f2b28');r.line([[x+6.6,y-8.6],[x+5.8,y-10.6]],'#d8cfb8',.8);r.line([[x+8.6,y-8.8],[x+9.6,y-10.6]],'#d8cfb8',.8);}
function leaper(r,x,y,right,stretch,color){const d=right?1:-1;r.ellipse(x,y-2.6,3.4+stretch*1.6,1.7,color);r.ellipse(x+d*(3.6+stretch*1.4),y-4.6,1.8,1.7,color);r.poly([[x+d*(2.6+stretch*1.4),y-5.6],[x+d*(2.8+stretch*1.4),y-7.6],[x+d*(3.7+stretch*1.4),y-6]],color);r.poly([[x+d*(4+stretch*1.4),y-6],[x+d*(5+stretch*1.4),y-7.6],[x+d*(5+stretch*1.4),y-5.4]],color);r.line([[x-d*(3+stretch*1.4),y-3],[x-d*(5.6+stretch*2.4),y-6.4]],color,1.2);if(stretch>.2){r.line([[x+d*3,y-1.8],[x+d*7,y-.4]],color,1.1);r.line([[x-d*3,y-1.8],[x-d*7,y+.2]],color,1.1);}else for(const q of [-2,2])r.line([[x+q,y-1.4],[x+q,y+.6]],color,1);}
const ANIMAL_PLANS={
 // Five sheep, one idea. The first one has no idea either.
 row:{last:30,every:47,play(r,q,t){for(let i=0;i<6;i++){const u=(t-i*1.15)/22;if(u<=0||u>=1)continue;const wait=i===3&&t>11&&t<13,p=planSpot(r,q,-.5+(wait?(11-i*1.15)/22:u)*(q.n+1),.06*(i%2?1:-1)),n=planSpot(r,q,-.5+(u+.02)*(q.n+1)),hop=Math.abs(Math.sin(t*6+i))*1.2;r.enqueueActor(p.y+2.6,()=>planFade(r,Math.min(1,u*8,(1-u)*8),()=>planFlip(r,p.x,n.x>=p.x,()=>ewe(r,p.x,p.y-(wait?0:hop),wait?0:Math.sin(t*9+i)*1.2,i===2?'#5c5752':'#f4f1e6'))));}}},
 // A cow in the middle of the road. It is not in the way; the road is.
 cow:{last:34,every:61,play(r,q,t){
  const mid=q.n/2,u=t<8?(t/8)*mid+(1-t/8)*-.5:t<26?mid:mid+(t-26)/8*(q.n+.5-mid),p=planSpot(r,q,u),n=planSpot(r,q,u+.05),still=t>=8&&t<26,a=Math.min(1,t,(34-t)),right=n.x>=p.x;
  r.enqueueActor(p.y+3,()=>planFade(r,a,()=>planFlip(r,p.x,right,()=>heifer(r,p.x,p.y-(still?0:Math.abs(Math.sin(t*5))*.8),Math.sin(t*3)*.8))));
  if(t<9||t>27)return;const g=companyOf(r.sim,600+(q.x*3+q.y&31),10),there=between(9,11.5,t)*(1-between(25,27,t)),d=right?-1:1,push=t>13&&t<24?Math.sin(t*4)*1.2:0;
  for(const [i,k] of [[0,14],[1,22]]){const x=p.x+d*(k+(1-there)*22),y=p.y+d*(k+(1-there)*22)*.5*Math.sign((n.y-p.y)*(n.x-p.x)||1);r.enqueueActor(y+3,()=>planFade(r,there,()=>drawFolk(r,x+(i?0:-d*push),y,195+i,{...g[i*3+1],kind:'plain',build:i?'round':'broad',gait:'stride',tool:''},d<0,there<1||i===0&&t>13&&t<24)));}
  if(t>14&&t<23&&t%3<1.7)r.enqueueActor(p.y+40,()=>{const c=r.ctx,x=p.x+d*20,y=p.y-30;r.ellipse(x,y,6.4,5,'#fffdf2');r.poly([[x-3,y+3.6],[x-2,y+8.4],[x+2,y+4.4]],'#fffdf2');c.fillStyle='#4a5f66';c.font='bold 8px Georgia, serif';c.textAlign='center';c.fillText('?!',x,y+2.8);});}},
};
const ROOF_TOPS={hut:19,house:31,townhouse:45,shop:29,bakery:29};
// From roof to roof. The street is for other animals.
function roofCat(r){
 const s=r.sim,key=`${s.land.length}|${s.year>>3}`;
 if(r.roofPath?.sim!==s||r.roofPath.key!==key){
  let best=[];const ok=t=>t&&ROOF_TOPS[t.building]&&!t.fire&&!t.buildSite;
  for(const t of s.houses)for(const [dx,dy] of [[1,0],[0,1]]){if(!ok(t)||ok(s.tile(t.x-dx,t.y-dy)))continue;const run=[t];while(run.length<6&&ok(s.tile(t.x+dx*run.length,t.y+dy*run.length)))run.push(s.tile(t.x+dx*run.length,t.y+dy*run.length));if(run.length>best.length||run.length===best.length&&planHash(t.x,t.y+s.seed%13)>.7)best=run;}
  r.roofPath={sim:s,key,run:best.length>=2?best:null};
 }
 const run=r.roofPath.run;if(!run||run.some(t=>!ROOF_TOPS[t.building]||t.fire))return;
 const t=r.time,legs=run.length-1,each=2.6,rest=8,full=(legs*each+rest)*2,v=t%full,back=v>=full/2,w=v%(full/2),leg=Math.min(legs,Math.floor(w/each)),k=leg>=legs?0:between(.58,1,(w%each)/each),from=back?legs-leg:leg,to=leg>=legs?from:back?from-1:from+1,A=run[from],B=run[to],a=r.p(A.x,A.y),b=r.p(B.x,B.y),h=ROOF_TOPS[A.building]+(ROOF_TOPS[B.building]-ROOF_TOPS[A.building])*k;
 const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,jump=Math.sin(k*Math.PI)*13,right=to===from?!back:b.x>=a.x;
 r.enqueueActor(Math.max(a.y,b.y)+8,()=>{const c=r.ctx;c.save();c.translate(x,y-h-jump);c.scale(1.35,1.35);leaper(r,0,0,right,Math.sin(k*Math.PI),'#3e3a38');c.restore();});
}
// A flock comes down on a meadow, finds something, or not, and leaves again as one.
function birdFlock(r){
 const s=r.sim,EVERY=41,LAST=27,turn=Math.floor(r.time/EVERY),t=r.time-turn*EVERY;if(t>LAST||s.storm)return;
 if(r.flockTurn?.turn!==turn||r.flockTurn.sim!==s){const list=s.land.filter(n=>!n.building&&!n.buildSite&&!n.landform&&!n.river&&!n.foundingHome&&!n.reservedFor);const near=list.filter(n=>!r.origin||inSight(r,r.p(n.x,n.y),-30)),from=near.length?near:list;r.flockTurn={sim:s,turn,at:from.length?from[Math.floor(planHash(turn,s.seed%71)*from.length)]:null};}
 const at=r.flockTurn.at;if(!at)return;const p=r.p(at.x,at.y),c=r.ctx,small=r.width<700;
 for(let i=0;i<(small?10:16);i++){
  const h=planHash(i,turn),down=between(1+h*1.6,6+h*1.6,t),up=between(18+h*.5,23+h*.7,t),fly=up>0?up:1-down,side=turn%2?1:-1,gx=p.x+(planHash(i,3)-.5)*38,gy=p.y+(planHash(i,5)-.5)*15;if(down<=0||up>=1)continue;
  const curve=fly*fly,x=gx+side*(up>0?1:-1)*curve*(170+h*40)+Math.sin(fly*7+i)*8*fly,y=gy-curve*120-Math.sin(fly*Math.PI)*22,right=up>0?side>0:side>0,color=i%4?'#f8f6ee':'#8b8f94';
  r.enqueueActor(fly>0?p.y+60:gy+2,()=>{c.save();c.globalAlpha*=Math.min(1,(1-fly)*5);
   if(fly>0){const wing=Math.sin(t*17+i*2)*4.4;r.line([[x-5.6,y-wing],[x,y],[x+5.6,y-wing]],color,2.1);r.ellipse(x,y,2.6,1.3,color);}
   else{const peck=Math.sin(t*3.1+i*1.9)>.35?1:0,d=right?1:-1;r.ellipse(gx,gy+.6,2.8,.9,'#3d4a3a22');r.ellipse(gx,gy-1.8,2.7,1.6,color);r.ellipse(gx+d*2.4,gy-3.6+peck*2.6,1.2,1.1,color);r.line([[gx+d*3.4,gy-3.4+peck*2.6],[gx+d*4.6,gy-3+peck*3]],'#e0a040',.8);}
   c.restore();});
 }
}
export function drawAntics(r){
 const s=r.sim;if(r.reduced||s.ending||s.storm)return;const dark=r.light?.darkness||0;if(dark<.8)roofCat(r);if(dark>.4)return;birdFlock(r);
 const list=stretchesOf(r);if(!list.length)return;
 for(const [i,plan] of Object.values(ANIMAL_PLANS).entries()){const now=r.time+i*23+5,turn=Math.floor(now/plan.every),t=now-turn*plan.every;if(t>plan.last)continue;let k=Math.floor(planHash(turn+i*9,s.seed%67)*list.length);for(let j=0;j<list.length&&r.origin&&!inSight(r,planSpot(r,list[k],list[k].n/2),-20);j++)k=(k+1)%list.length;plan.play(r,list[k],t);}
}
