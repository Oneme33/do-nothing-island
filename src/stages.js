// Every big moment gets a beginning, a middle and an end. It follows the clock on the wall, never the years:
// people come walking, watch for a while and go home again, however fast the island is running.
import {companyOf,drawFolk,drawDancer} from './people.js';
export const GUEST_STAY=34,GUEST_LEAVE=12;
const QUEUE_STAY=13;
const stageName=(s,a)=>`${s.seed}|${a.id||a.kind}|${a.year}`;
// `slot` keeps the moments of the century and the fairs apart. At high speed the next one waits its turn, and the first one hurries a little.
export function stageFor(r,active,slot='guest',stay=GUEST_STAY){
 const now=r.time,s=r.sim,seen=`${slot}Seen`;let g=r[slot];if(r.reduced||s.ending)return r[slot]=null;
 if(g&&(g.sim!==s||now<g.at))g=r[slot]=null;
 if(active&&r[seen]!==stageName(s,active)){r[seen]=stageName(s,active);const coming={sim:s,at:now,a:active,leave:null,on:s.tile(active.x,active.y)?.building||''};if(g)g.next=coming;else g=r[slot]=coming;}
 if(!g)return null;
 const here=active&&stageName(s,active)===stageName(s,g.a),t=s.tile(g.a.x,g.a.y),taken=t&&t.kind!=='water'&&(t.buildSite||t.building&&t.building!==g.on);
 if(g.leave==null&&(taken||!here&&now-g.at>=(g.next?Math.min(QUEUE_STAY,stay):stay)))g.leave=now;
 if(g.leave!=null&&now-g.leave>GUEST_LEAVE){g=r[slot]=g.next?{...g.next,at:now}:null;if(!g)return null;}
 return{a:g.a,age:now-g.at,going:g.leave==null?null:now-g.leave};
}
export const between=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
export const easing=(a,b,x)=>{const t=between(a,b,x);return t*t*(3-2*t);};
// Something that lands: a little too far, and then right.
export const landing=(a,b,x)=>{const t=between(a,b,x);return t>=1?1:t<=0?0:1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);};
// How far somebody has come: 0 is still at home, 1 is there. They arrive one by one and go home the same way.
export const arrival=(g,i=0,from=1.5,each=.8,walk=4.5)=>g.going!=null?1-between(i*.3,i*.3+walk,g.going):between(from+i*each,from+i*each+walk,g.age);
// One person who comes to look: walks in from `far` away, does something when there, and leaves again.
export function comer(r,a,g,i,x,y,o={}){
 const k=arrival(g,i,o.from,o.each,o.walk);if(k<=0)return 0;
 const p=o.centre||r.p(a.x,a.y),dx=o.way?o.way.x:x-p.x,dy=o.way?o.way.y:(y-p.y)*.9,n=Math.hypot(dx,dy)||1,far=(o.far??44)*(1-k),X=x+dx/n*far,Y=y+dy/n*far;
 const who=companyOf(r.sim,Math.round(a.year||900),10)[(i+(o.salt||0))%10],faces=o.side??(dx<=0),outward=g.going!=null&&k<1;
 r.enqueueActor(Y+(o.depth??3),()=>{
  const c=r.ctx,alpha=Math.min(1,k*4);if(alpha<1){c.save();c.globalAlpha*=alpha;}
  if(k<1)drawFolk(r,X,Y,i+70,who,outward?dx>0:dx<=0,true);else if(o.pose)o.pose(X,Y,who,faces);else if(o.still)drawFolk(r,X,Y,i+70,who,faces,false);else drawDancer(r,X,Y,i,who,faces);
  if(alpha<1)c.restore();
 });
 return k;
}
