// Small seasonal jokes: skaters on the moat, a sandcastle that the tide takes back, and a kite in the oldest tree.
import {shakeOf} from './react.js';
const prankHash=(a,b)=>{const n=Math.sin(a*83.1+b*47.7)*21973.3;return n-Math.floor(n);};
const SCARVES=['#c9604c','#d8a94e','#5f8a99','#8a6f9c','#6f8a5e'];
// A point on the river, along the same curve that paints the water.
function alongRiver(points,s){
 const i=Math.min(points.length-2,Math.max(0,Math.floor(s))),u=Math.min(1,s-i),v=1-u,mid=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2}),p=points[i],a=i?mid(points[i-1],p):p,b=mid(p,points[i+1]);
 return{x:v*v*a.x+2*v*u*p.x+u*u*b.x,y:v*v*a.y+2*v*u*p.y+u*u*b.y};
}
export const freezing=r=>(r.light?.winter||0)>.6&&r.riverCourse?.sim===r.sim&&r.riverCourse.points.length>5;
function skaters(r){
 if(!freezing(r))return;const s=r.sim,points=r.riverCourse.points,from=points.length*.24,span=points.length-1.6-from,time=r.reduced?0:r.time,count=Math.min(6,2+Math.floor(s.population/30));
 for(let i=0;i<count;i++){
  // Up the river and back again. One of them sits down now and then, quite unexpectedly.
  const pace=.34+prankHash(i,s.seed%31)*.16,way=(time*pace+i*span*.41)%(span*2),up=way<span,at=from+(up?way:span*2-way),p=alongRiver(points,at),q=alongRiver(points,at+(up?.05:-.05)),lane=up?1.6:-1.6,x=p.x+lane*.6,y=p.y+lane,right=q.x>=p.x;
  if(r.riverBridgeAt(p))continue;
  const fallen=i===1&&!r.reduced&&(time*.07)%1>.84,glide=Math.sin(time*2.6+i*2),lean=(right?1:-1)*(.2+glide*.06),scarf=SCARVES[i%5],c=r.ctx;
  r.enqueueActor(y+6,()=>{c.save();c.translate(x+(fallen?0:glide*.8),y);
   if(fallen){c.translate(0,-1);c.rotate(right?-1.25:1.25);}else c.rotate(lean);
   r.lifesize(0,0,()=>{r.person(0,0,['#6d8b96','#b9705a','#857599','#5f7f6c','#c79a4e'][i%5],i);r.ellipse(0,-11.6,2.1,1.4,scarf);r.line([[-1.6,-7.6],[1.6,-7.6]],scarf,1.3);if(!fallen)r.line([[right?-1.5:1.5,-7.6],[right?-5.6:5.6,-8.4+Math.sin(time*6+i)]],scarf,1.1);});
   r.line([[-2.6,1.7],[1.6,1.7]],'#8fa4ad',.7);c.restore();
   if(fallen)for(let k=0;k<3;k++){const w=time*4+k*2.1;r.ellipse(x+Math.cos(w)*4,y-9+Math.sin(w)*1.4,.8,.8,'#f0cf72');}
  });
 }
}
export const CASTLE_SECONDS=64;
// Built with great care, gone in one wave, and then once more from the start.
function sandcastle(r){
 const s=r.sim;if((r.light?.winter||0)>.4||(r.light?.darkness||0)>.5||s.storm||s.year<60)return;
 if(r.castleSim!==s||r.castleYear!==s.year){r.castleSim=s;r.castleYear=s.year;const sea=t=>[[1,0],[0,1]].map(([x,y])=>[x,y,s.tile(t.x+x,t.y+y)]).find(([, ,n])=>n?.kind==='water'&&!n.building);const list=s.land.filter(t=>t.building==='beach'&&sea(t));const t=list.sort((a,b)=>prankHash(a.x+s.seed%17,a.y)-prankHash(b.x+s.seed%17,b.y))[0];r.castleSpot=t?{t,sea:sea(t)}:null;}
 const spot=r.castleSpot;if(!spot)return;
 const [dx,dy]=spot.sea,p=r.p(spot.t.x+.26+dx*.08,spot.t.y+.26+dy*.08),x=p.x,y=p.y,time=r.reduced?30:r.time%CASTLE_SECONDS,built=Math.min(1,time/38),wave=Math.max(0,Math.min(1,(time-46)/3.5)),back=Math.max(0,Math.min(1,(time-51)/5)),gone=wave>.75,sand='#e2c78f',dark='#b3915c';
 r.enqueueActor(y+1,()=>{
  const c=r.ctx;c.save();c.translate(x,y);c.scale(1.25,1.25);
  r.ellipse(0,1,9,3.8,'#bfa26a');
  if(gone){r.ellipse(0,0,6.4*(1-back*.35),2.4*(1-back*.5),sand);r.ellipse(-1.4,-.7,3,1.3*(1-back*.6),'#e3cc99');}
  else{
   const block=(u,v,w,h)=>{const H=h*Math.min(1,Math.max(0,built*2.2-(u+5)*.09));if(H<.4)return;r.poly([[u-w,v],[u,v+w*.5],[u,v+w*.5-H],[u-w,v-H]],sand);r.poly([[u,v+w*.5],[u+w,v],[u+w,v-H],[u,v+w*.5-H]],dark);r.poly([[u-w,v-H],[u,v-w*.5-H],[u+w,v-H],[u,v+w*.5-H]],'#f3e2b6');};
   block(0,-2.2,3,8);block(-5,-.4,2,5.4);block(5,-.4,2,5.4);block(0,1.6,1.9,4);
   if(built>=1){const flap=r.reduced?0:Math.sin(r.time*5)*.6;r.line([[0,-10],[0,-15]],'#8a6a45',.6);r.poly([[0,-15],[4.2,-13.8+flap],[0,-12.4]],s.flagColour||'#c9604c');}
  }
  c.restore();
 });
 // One flat tongue of water, up and back again.
 if(wave>0&&back<1)r.enqueueActor(y+2,()=>{const reach=wave*(1-back),q=r.p(dx*.5,dy*.5),fx=x+q.x*(1-reach)*.9,fy=y+q.y*(1-reach)*.9;r.ellipse(fx,fy+1,15*Math.max(.25,reach),6*Math.max(.25,reach),'#b9d9d2cc');r.ellipse(fx-2,fy,9*reach,3.2*reach,'#eef6f0aa');});
 const kidX=x+(dx?-13:13),kidY=y+1,sad=gone&&time<58;
 r.enqueueActor(kidY+2,()=>{const c=r.ctx;c.save();c.translate(kidX,kidY);c.scale(.74,.74);r.lifesize(0,0,()=>{r.person(0,0,'#d4644f',sad?0:3);if(sad){r.line([[-1.9,-7],[-4.2,-11]],'#d4644f',1);r.line([[1.9,-7],[4.2,-11]],'#d4644f',1);}else if(built<1){const dig=r.reduced?0:Math.sin(r.time*5)*1.6;r.line([[dx?2:-2,-5],[dx?6:-6,-1+dig]],'#5f8a99',1.2);}});c.restore();
  if(sad)r.ellipse(kidX,kidY-14,.1,.1,'#fff');});
}
export function kiteDay(r){return r.sim.year>=737&&((r.light?.autumn||0)>.5||(r.light?.spring||0)>.5)&&!r.sim.storm;}
// It hangs there until somebody shakes the tree.
function kite(r){
 const s=r.sim;if(!kiteDay(r)){r.kiteGone=null;return;}
 const t=s.land.find(t=>t.building==='original-tree');if(!t)return;
 const p=r.p(t.x,t.y),now=r.time;if(r.kiteGone==null&&Math.abs(shakeOf(r,t))>.4)r.kiteGone=now;
 const a=r.kiteGone==null?0:now-r.kiteGone,free=r.kiteGone!=null;if(a>9)return;
 const sway=r.reduced?0:Math.sin(now*2.1),x=p.x+19+(free?a*13+Math.sin(a*2)*8:0),y=p.y-50-(free?a*17:0),turn=free?Math.sin(a*2.4)*.3:.5+sway*.05;
 r.enqueueActor(p.y+30,()=>{const c=r.ctx;c.save();c.globalAlpha=free?Math.max(0,1-Math.max(0,a-6)/3):1;
  // The tail keeps waving, stuck or not.
  let tx=x,ty=y+8;const tail=[[tx,ty]];for(let i=1;i<7;i++){tx=x-i*2.4+Math.sin(now*4+i)*1.6*(r.reduced?0:1);ty=y+8+i*3.4;tail.push([tx,ty]);}r.line(tail,'#8a7a5c',.7);for(const i of [2,4,6])r.poly([[tail[i][0]-2.2,tail[i][1]-1.2],[tail[i][0]+2.2,tail[i][1]+1.2],[tail[i][0]+2.2,tail[i][1]-1.2],[tail[i][0]-2.2,tail[i][1]+1.2]],i===4?'#e2c26a':'#5f8a99');
  c.translate(x,y);c.rotate(turn);r.poly([[0,-11],[7,-1],[0,10],[-7,-1]],'#d4644f');r.poly([[0,-11],[7,-1],[0,-1]],'#e2c26a');r.poly([[0,-1],[0,10],[-7,-1]],'#e2c26a');r.line([[0,-11],[0,10]],'#8a4f42',.6);r.line([[-7,-1],[7,-1]],'#8a4f42',.6);c.restore();});
 // The owner waits below, with a neighbour who has advice.
 const px=p.x+20,py=p.y+15;r.enqueueActor(py+3,()=>{const c=r.ctx,jump=free&&a<5&&!r.reduced?Math.abs(Math.sin(a*6))*3:0;c.save();c.translate(px,py-jump);c.scale(.74,.74);r.lifesize(0,0,()=>{r.person(0,0,'#5f8a99',2);r.line([[1.9,-7],[4,-12]],'#5f8a99',1);});c.restore();if(!free)r.lifesize(px+8,py+1,()=>{r.person(px+8,py+1,'#c79a4e',5);r.line([[px+6.2,py-6.4],[px+3.6,py-11]],'#c79a4e',1);});});
}
export function drawPranks(r){if(r.sim.ending)return;skaters(r);sandcastle(r);kite(r);}
