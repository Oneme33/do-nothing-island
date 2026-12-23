// A whale that takes its time: a shadow under water, a back, a breath, a swim along the coast and a tail to say goodbye.
// It follows the clock on the wall, never the years, so at ten times the speed it is still in no hurry.
const whaleHash=(a,b=0)=>{const n=Math.sin(a*77.1+b*31.7)*15731.7;return n-Math.floor(n);};
const clampOne=n=>Math.max(0,Math.min(1,n));
const glide=(a,b,x)=>{const t=clampOne((x-a)/(b-a));return t*t*(3-2*t);};
const SKIN='#5b7a8c',LIGHT='#86a0ad',DEEP='#46606f',FOAM='#f3f8f4';
export const WHALE_VISIT=48,GUEST_STAY=34,GUEST_LEAVE=12;
const SWIM=6.4;
// Breaths: when it comes up and when it goes under again. The last one ends in the dive.
const BREATHS=[[6,15],[18.5,27],[30.5,37.5]],DIVE=37.5;
export function whaleRise(t){let up=0;for(const [a,b] of BREATHS)up=Math.max(up,glide(a,a+2.4,t)*(1-glide(b-1.8,b,t)));return t>=DIVE-1.8?Math.max(up,glide(DIVE-2,DIVE-.4,t)*(1-glide(DIVE+.9,DIVE+2.3,t))):up;}
const ring=(r,x,y,rx,ry,alpha,width=1.1)=>{if(alpha<=.02)return;const c=r.ctx;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.strokeStyle=`rgba(246,250,246,${Math.min(1,alpha).toFixed(3)})`;c.lineWidth=width;c.stroke();};
// The long shape under the surface, tail and all.
function underWater(r,x,y,side,size,alpha,beat){
 if(alpha<=.02)return;const c=r.ctx;c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(side*size,size);
 r.ellipse(2,3,35,8,'#5f8a94');r.poly([[-28,1],[-46,2.4+beat],[-46,5+beat],[-28,6]],'#5f8a94');r.poly([[-44,3.6+beat],[-55,-2+beat*1.6],[-51,4+beat*1.4],[-55,9.6+beat*1.6]],'#5f8a94');r.poly([[8,8],[0,15],[-6,14],[-2,8]],'#5f8a94');c.restore();
}
// The part above water: a smooth back, steeper towards the head, with a small fin.
function backOf(r,x,y,side,size,up,arch=0){
 if(up<=.03)return;const c=r.ctx,h=12.5*up*(1+arch*.35),w=31*(.6+.4*up)*(1-arch*.18),curve=(k,f=1)=>[-w+k*w*2,-Math.pow(Math.sin(Math.PI*Math.pow(k,1.25-.25*arch)),.72)*h*f];
 c.save();c.translate(x,y);c.scale(side*size,size);
 const outline=[];for(let i=0;i<=14;i++)outline.push(curve(i/14));r.poly(outline,SKIN);
 const shine=[];for(let i=4;i<=12;i++)shine.push(curve(i/14,.93));for(let i=12;i>=4;i--)shine.push(curve(i/14,.66));r.poly(shine,LIGHT);
 const [fx,fy]=curve(.3);r.poly([[fx-5,fy+1.2],[fx-4.4,fy-5.2*up],[fx+4.6,fy-.6]],DEEP);
 if(up>.75&&!arch){const [ex]=curve(.86);r.ellipse(ex,-h*.32,1.3,1.4,'#22313a');r.ellipse(ex+.4,-h*.32-.4,.45,.45,'#ffffff');r.line([[ex+3.5,-h*.1],[ex-1.5,-.8]],DEEP,.9);}
 // Foam where the back cuts the water.
 r.line([[-w-3,.8],[-w*.4,1.8],[w*.4,1.8],[w+3,.6]],FOAM,1.7);c.restore();
}
function breath(r,x,y,side,size,t){
 if(t<0||t>3.4)return;const push=(r.wind?.push||0)*16,rise=glide(0,.7,t),fall=glide(1.3,3.4,t),alpha=(1-glide(1.7,3.4,t))*.92,c=r.ctx;c.save();c.translate(x+side*15*size,y-11*size);
 for(let i=0;i<22;i++){const spread=whaleHash(i,3)*2-1,tall=(i+1)/22,high=tall*(1-spread*spread*.4)*38*size*rise,px=spread*(1.5+12*tall*rise)*size*(.8+fall*.7)+push*rise*tall,py=-high+fall*fall*24*size*tall;r.ellipse(px,py,(1.2+tall*2.6+whaleHash(i,7)*1.4+fall*1.5)*size,(1.5+tall*2.4+whaleHash(i,9)*1.4+fall)*size,`rgba(247,251,250,${(alpha*(.55+whaleHash(i,1)*.45)).toFixed(3)})`);}
 c.restore();
}
// The tail comes up, stands still for a moment, and slides away.
function flukes(r,x,y,side,size,t){
 const up=glide(.5,2,t)*(1-glide(3.6,5.2,t));if(up<=.02)return;const c=r.ctx,h=27*up,tilt=(glide(.5,2.2,t)-.5)*.34;c.save();c.translate(x,y);c.scale(side*size,size);
 r.poly([[-6.5,1.5],[-2.4,-h],[2.4,-h],[5.5,1.5]],SKIN);r.poly([[1,1.5],[1.2,-h],[2.4,-h],[5.5,1.5]],DEEP);c.translate(0,-h);c.rotate(tilt);
 r.poly([[0,-1.4],[-5,-6],[-13,-9.4],[-20,-8.6],[-16,-3.6],[-8,2.4],[0,4.4],[8,2.4],[16,-3.6],[20,-8.6],[13,-9.4],[5,-6]],SKIN);r.poly([[0,-1.4],[-5,-6],[-13,-9.4],[-20,-8.6],[-13,-7],[-5,-3],[0,1],[5,-3],[13,-7],[20,-8.6],[13,-9.4],[5,-6]],LIGHT);
 if(t>1&&t<4.4)for(let i=0;i<8;i++){const f=(t*1.1+whaleHash(i,4))%1;r.ellipse(-16+i*4.6,1+f*f*(h+6)-2,.9,1.7,`rgba(246,250,248,${((1-f)*.95).toFixed(3)})`);}
 c.restore();
}
function splash(r,x,y,size,t,strong=1){for(const [delay,wide] of [[0,30],[.5,42],[1.1,56]]){const u=(t-delay)/4.4;if(u>0&&u<1)ring(r,x,y+2,(8+wide*u)*size,(3.4+wide*.36*u)*size,(1-u)*.95*strong,2.1*(1-u)+.6);}}
// One whale at time t of its visit. at(t) says where it swims.
function drawVisit(r,at,t,size,seed){
 const p=at(Math.min(t,DIVE+1.6)),next=at(Math.min(t,DIVE+1.6)+.2),side=next.x>=p.x?1:-1,up=whaleRise(t),beat=Math.sin(t*2.1)*1.8;
 underWater(r,p.x,p.y+2,side,size,.62*glide(0,4,t)*(1-glide(DIVE+2.5,DIVE+6.5,t)),beat);
 // A wake that slowly closes behind it.
 for(let i=1;i<=6;i++){const q=at(Math.max(0,t-i*1.3)),then=whaleRise(t-i*1.3);ring(r,q.x-side*16*size,q.y+2,(7+i*4.4)*size,(2+i*1.5)*size,then*(.52-i*.075),1.2);}
 for(const [a] of BREATHS)if(t>a-.6)splash(r,at(a).x+side*8*size,at(a).y,size*.8,t-a+.6,.8);
 backOf(r,p.x,p.y+(r.reduced?0:Math.sin(t*1.5+seed)*.7),side,size,up,glide(DIVE-1.6,DIVE,t));
 for(const [a] of BREATHS)breath(r,at(a+1.6).x+(p.x-at(a+1.6).x)*.8,p.y,side,size,t-a-1.6);
 flukes(r,p.x-side*6*size,p.y+1,side,size,t-DIVE-1.5);splash(r,p.x-side*4*size,p.y+1,size*1.25,t-DIVE-5.8);splash(r,p.x+side*14*size,p.y,size*.9,t-DIVE-.9,.7);
}
// Look for a stretch of open water in the picture, along the coast and out of the way of harbours and buttons.
function planVisit(r,layout,turn){
 const small=r.width<700,z=r.zoom,left=((small?30:96)-r.origin.x)/z,right=(r.width-(small?30:70)-r.origin.x)/z,top=((small?150:125)-r.origin.y)/z,bottom=(r.height-(small?205:112)-r.origin.y)/z,length=SWIM*DIVE;
 const shore=[...[...layout.coast,...layout.docks].map(t=>r.p(t.x,t.y)),...(layout.boats||[])];for(const n of r.sim.islets?.list||[])if(Number.isFinite(n?.x)){const q=r.p(n.x,n.y);shore.push(q,{x:q.x-46,y:q.y},{x:q.x+46,y:q.y});}
 let best=null;for(let i=0;i<150;i++){
  const x=left+whaleHash(i,turn+1)*(right-left),y=top+whaleHash(i+200,turn+1)*(bottom-top),side=whaleHash(i,turn+7)<.5?1:-1,rise=[.42,-.42,.12][i%3],norm=Math.hypot(1,rise),dx=side/norm,dy=side*rise/norm;let near=1e9,out=0;
  for(let k=0;k<=8&&!out;k++){const px=x+dx*length*k/8,py=y+dy*length*k/8;if(px<left||px>right||py<top||py>bottom){out=1;break;}const n=r.sim.tile(Math.round((px/23+py/11.5)/2),Math.round((py/11.5-px/23)/2));if(n&&(n.kind!=='water'||n.building)){out=1;break;}for(const q of shore){const d=Math.hypot(px-q.x,(py-q.y)*1.7);if(d<near)near=d;if(d<50){out=1;break;}}}
  if(out)continue;const score=Math.abs(near-66)+(dy<0?6:0)+(r.outline&&y<r.outline.top+40?45:0);if(!best||score<best.score)best={x,y,dx,dy,score};
 }
 return best;
}
export function drawWhale(r,layout){
 if(r.reduced||r.sim.ending){r.whale=null;return;}
 if(r.whale?.sim!==r.sim)r.whale={sim:r.sim,next:r.time+38,turn:0,visit:null};
 const w=r.whale;
 if(!w.visit){
  if(r.time<w.next||(r.light?.darkness||0)>.35||r.guest)return;
  const path=planVisit(r,layout,w.turn+r.sim.seed%97);w.turn++;
  // No room in this picture? Then it waits a little and looks again.
  if(!path){w.next=r.time+7;return;}
  w.visit={...path,at:r.time,calf:w.turn%3===2,size:r.width<700?.92:1.12};
 }
 const v=w.visit,t=r.time-v.at;if(t>WHALE_VISIT||t<0){w.visit=null;w.next=r.time+75+whaleHash(w.turn,5)*70;return;}
 const at=u=>({x:v.x+v.dx*u*SWIM,y:v.y+v.dy*u*SWIM});
 if(v.calf)drawVisit(r,u=>{const q=at(u);return{x:q.x-(v.dx>0?1:-1)*(v.dy*v.dx>0?66:30),y:q.y-(v.dy*v.dx>0?32:25)};},Math.max(0,t-.9),v.size*.5,3);
 drawVisit(r,at,t,v.size,0);
}
// How much the water rocks at a spot while a whale is near.
export function swellAt(r,x,y){const v=r.whale?.visit;if(!v||r.reduced)return 0;const t=r.time-v.at,d=Math.hypot(v.x+v.dx*t*SWIM-x,(v.y+v.dy*t*SWIM-y)*1.6);return d>190?0:(1-d/190)*Math.sin(r.time*2.6-d*.05)*3.4;}
// The whale that lost its way comes swimming in, stays a while, and leaves again when the year is over and it has been seen.
export function guestStage(r,active){
 if(r.reduced)return null;let g=r.guest;const now=r.time;
 if(g&&(g.sim!==r.sim||now<g.at||r.sim.ending))g=r.guest=null;
 const here=active?.id==='lost-whale'?active:null;
 if(here&&!g&&r.guestSeen!==`${r.sim.seed}|${here.year}`){r.guestSeen=`${r.sim.seed}|${here.year}`;g=r.guest={sim:r.sim,at:now,a:here,leave:null};}
 if(!g)return null;
 const water=r.sim.tile(g.a.x,g.a.y);if(water&&(water.kind!=='water'||water.building))return r.guest=null;
 if(g.leave==null&&!here&&now-g.at>=GUEST_STAY)g.leave=now;
 if(g.leave!=null&&now-g.leave>GUEST_LEAVE)return r.guest=null;
 return{a:g.a,age:now-g.at,going:g.leave==null?null:now-g.leave};
}
// Swimming in or away along the line between the coast and the open sea.
export function drawPassing(r,x,y,out,far,t,leaving){
 const px=x+out.x*far,py=y+out.y*far,side=(leaving?1:-1)*(out.x>=0?1:-1);
 underWater(r,px,py+2,side,1.05,.62*(leaving?1-glide(9,12,t):glide(0,2.5,t)),Math.sin(t*2.1)*1.8);
 const up=leaving?1-glide(6,7.4,t):glide(2.5,4.6,t);backOf(r,px,py+Math.sin(t*1.5)*.7,side,1.05,up,leaving?glide(4.8,6.2,t):0);
 if(leaving){breath(r,px,py,side,1.05,t-1);flukes(r,px-side*6,py+1,side,1.05,t-5.6);splash(r,px,py+1,1.3,t-9.8);}else{breath(r,px,py,side,1.05,t-4.6);splash(r,px,py,.9,t-2.6);}
}
