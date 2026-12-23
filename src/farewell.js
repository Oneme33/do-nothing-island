import {DAY_SECONDS,daylightAt} from './daylight.js';
import {companyOf,drawFolk,drawDancer} from './people.js';
import {ensureFamily,currentRelative} from './family.js';
import {wishTally} from './wishes.js';
import {cinemaVisible} from './spectacle.js';
import {weatherActive} from './weather.js';
import {farPoint} from './bottle.js';
// The last evening in one take: the island grows up once more, everybody walks to the beach with a lantern, they let
// the lanterns go, and the lanterns lead the way to an island where nothing has happened yet.
export const FAREWELL_FILM=20;
const EVENING=[['dusk',7],['lanterns',15],['words',8],['horizon',9]],EVENING_DAY=2;
export const farewellSeconds=film=>EVENING.reduce((n,[,length])=>n+length,0)+(film?FAREWELL_FILM:0);
// Which part of the evening it is. `clock` counts from the moment the living island is in the picture.
export function farewellAt(movie){
 let t=movie?.elapsed||0;if(movie?.film){if(t<FAREWELL_FILM)return{stage:'film',t,length:FAREWELL_FILM,clock:0};t-=FAREWELL_FILM;}
 const clock=t;for(const [stage,length] of EVENING){if(t<length)return{stage,t,length,clock};t-=length;}
 return{stage:'horizon',t:EVENING.at(-1)[1],length:EVENING.at(-1)[1],clock};
}
// One sentence about what the visitor did, or did not do.
export function farewellWords(s){
 const all=s.outcome?.interferences??s.interferences??0,helped=wishTally(s,'helped'),unasked=Math.max(0,all-helped);
 if(all===0)return'Jij deed niets. En kijk eens wat daarvan gekomen is.';
 if(unasked>8)return'Jij kon het niet laten. Ze vertellen er nog steeds over.';
 if(helped>14)return`Jij hielp ${helped} keer. De helft hadden ze ook zelf gekund. Zeggen ze.`;
 if(helped===1)return'Jij hielp één keer. Precies toen het nodig was.';
 if(helped>1)return`Jij hielp ${helped} keer, en liet de rest aan hen over.`;
 return'Jij raakte het eiland bijna niet aan. Dat hebben ze gemerkt.';
}
export function farewellWave(s){const family=ensureFamily(s),last=currentRelative(s);return`${last.name} ${family.lastName}, generatie ${last.generation} van het eerste huis, zwaait naar je.`;}
const dusk=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v);},smooth=u=>{const x=Math.max(0,Math.min(1,u));return x*x*(3-2*x);};
const OPEN=new Set(['beach','garden','park','farm','town-square','palace-square','campfire','bonfire']);
const canWalk=t=>t?.kind==='land'&&!t.landform&&!t.buildSite&&!t.fire&&(!t.building||OPEN.has(t.building));
const NEXT_TO=[[1,0],[-1,0],[0,1],[0,-1]];
// A spot on the near coast for a jetty, the ways that lead there, and a place on the planks for everybody.
export const JETTY=4.4;
export function farewellPlan(s){
 const water=(x,y)=>{const t=s.tile(x,y);return!t||t.kind!=='land'&&!t.building;};
 // The sea itself, not a ditch or a river: open water around the whole jetty and for quite a way beyond.
 const sea=(t,dx,dy)=>{for(let k=1;k<9;k++)for(const side of k<6?[-1,0,1]:[0])if(!water(t.x+dx*k+dy*side,t.y+dy*k+dx*side))return false;return true;};
 const waysTo=spot=>{const queue=[{t:spot,from:null,d:0}],seen=new Set([`${spot.x},${spot.y}`]);for(const n of queue){if(n.d>=9)continue;for(const [dx,dy] of NEXT_TO){const t=s.tile(n.t.x+dx,n.t.y+dy),id=`${n.t.x+dx},${n.t.y+dy}`;if(!canWalk(t)||seen.has(id))continue;seen.add(id);queue.push({t,from:n,d:n.d+1});}}return queue;};
 let spot=null,ways=[],dir=null,best=-Infinity;
 for(const t of s.land){if(!canWalk(t))continue;for(const [dx,dy] of [[0,1],[1,0]]){if(!sea(t,dx,dy))continue;
  const found=waysTo(t),value=Math.min(9,found.length*.4)+(t.x+t.y)*.12-Math.abs(t.x-t.y)*.14+(t.road?2:t.building==='beach'?1.5:t.building==='farm'?-1.5:0);if(value>best){best=value;spot=t;ways=found;dir=[dx,dy];}}}
 if(!spot)return null;
 const [dx,dy]=dir,far=ways.filter(n=>n.d>=Math.min(4,ways.at(-1).d));
 const folk=Array.from({length:10},(_,i)=>{
  // The child has the best place, right at the end; the others stand two by two behind.
  const along=i?JETTY-.55-Math.floor((i-1)/2)*.78-(i%2)*.3:JETTY-.12,aside=i?(i%2?.21:-.21):0,x=spot.x+dx*along+dy*aside,y=spot.y+dy*along+dx*aside;
  const start=far[Math.floor(dusk(s.seed%97+i*3)*far.length)]||ways[0],route=[];for(let n=start;n;n=n.from)route.push([n.t.x,n.t.y]);route.push([spot.x+dx*.8+dy*aside,spot.y+dy*.8+dx*aside],[x,y]);
  let length=0;const marks=[0];for(let k=1;k<route.length;k++)marks.push(length+=Math.hypot(route[k][0]-route[k-1][0],route[k][1]-route[k-1][1]));
  return{route,marks,length,leave:3.6+i*.42,x,y};});
 const homes=s.land.filter(t=>['hut','house','townhouse','tower','manor'].includes(t.building)),rising=homes.length?Array.from({length:Math.min(18,homes.length)},(_,i)=>homes[Math.floor(dusk(i*5+s.seed%53)*homes.length)]):[];
 return{spot:{x:spot.x,y:spot.y},dir,folk,rising};
}
export const openFarewell=s=>({sim:s,clock:0,plan:farewellPlan(s),isle:null,at:null,cross:null});
// Where somebody is on the way to the water. A calm walk, a little quicker for whoever has further to go.
export function folkAt(f,clock){
 const pace=Math.max(.75,f.length/9.5),gone=Math.max(0,clock-f.leave)*pace;if(gone>=f.length)return{x:f.x,y:f.y,moving:false,right:true};
 let i=1;while(i<f.marks.length-1&&f.marks[i]<gone)i++;const a=f.route[i-1],b=f.route[i],u=(gone-f.marks[i-1])/Math.max(.001,f.marks[i]-f.marks[i-1]);
 return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,moving:clock>f.leave,right:(b[0]-a[0])-(b[1]-a[1])>=0};
}
export const RELEASE=22.4;
// The middle of the picture lies elsewhere on a phone; this puts one spot of the world at one spot of the screen.
export function aimAt(r,x,y,sx,sy,zoom){const phone=r.width<600;return{x:x+(r.width*(phone?.54:.55)-sx)/zoom,y:y+(r.height*(cinemaVisible(r.sim)?.62:phone?.54:.52)-sy)/zoom,zoom};}
const horizonOf=r=>{const f=r.farewell,o=r.outline||{left:-300,right:300,top:-160};f.at??={x:(o.left+o.right)/2,y:Math.min(o.peak??o.top,o.top)-190};return f.at;};
// The camera for each part of the evening, as flights for the renderer.
export function farewellShot(r,stage){
 const f=r.farewell,phone=r.width<600,o=r.outline||{left:-300,right:300,top:-160,bottom:160},middle=[(o.left+o.right)/2,(o.top+o.bottom)/2],fit=Math.min(phone?.95:1.4,r.width*(phone?1.25:.7)/Math.max(200,o.right-o.left),r.height*.62/Math.max(150,o.bottom-o.top));
 if(stage==='dusk')return{from:aimAt(r,...middle,r.width/2,r.height*.52,fit),points:[aimAt(r,...middle,r.width/2,r.height*.52,fit*1.08)],seconds:9};
 if(stage==='lanterns'||stage==='words'){const spot=f.plan?.spot;if(!spot)return null;const [dx,dy]=f.plan.dir,p=r.p(spot.x+dx*JETTY*.62,spot.y+dy*JETTY*.62),close=phone?1.9:2.5;return stage==='lanterns'?{points:[aimAt(r,p.x,p.y,r.width/2,r.height*.5,close)],seconds:6}:{points:[aimAt(r,p.x,p.y,r.width/2,r.height*.62,close*.85)],seconds:7};}
 const isle=horizonOf(r),zoom=phone?1:1.3;return{points:[aimAt(r,isle.x,(o.top+isle.y)/2+60,r.width/2,r.height*.5,Math.min(zoom,fit*1.15)),aimAt(r,isle.x,isle.y,r.width*(phone?.5:.31),r.height*(phone?.2:.44),zoom)],seconds:stage==='rest'?0:7};
}
// A summer evening that stays warm: the sun is just gone and does not hurry.
export function farewellLight(r){
 const f=r.farewell,cross=f.cross?smooth(f.cross.t/f.cross.length):0;
 // On the way to the other island the night passes, and you arrive in the morning.
 const phase=.735+.047*smooth(f.clock/20)+cross*.538;f.dayClock=(EVENING_DAY+phase)*DAY_SECONDS;return daylightAt(f.dayClock,true);
}
// While crossing, the camera and the distance to the other side move together, so the island grows as you come closer.
export function steerFarewell(r,dt){
 const f=r.farewell,cross=f?.cross;if(!cross)return;const isle=horizonOf(r);
 cross.t=Math.min(cross.length,cross.t+dt);const e=smooth(cross.t/cross.length);
 if(!cross.from){cross.from={x:r.origin.x+isle.x*r.zoom,y:r.origin.y+isle.y*r.zoom,zoom:r.zoom,at:isle.y};r.flight=null;r.focus=null;}
 const from=cross.from,to=f.isle?.arrive||{x:r.width*.5,y:r.height*.5,zoom:1.5},zoom=from.zoom+(to.zoom-from.zoom)*e,was=isle.y;isle.y=from.at-900*e;
 r.zoom=zoom;const c=aimAt(r,isle.x,isle.y,from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e,zoom);r.center={x:c.x,y:c.y};r.seaFlow=(r.seaFlow||0)+(was-isle.y)*zoom*.8;
}
const SUNSET=[['soft-light',[[0,'255,150,60',.85],[.5,'255,140,80',.6],[1,'112,100,190',.5]]],['screen',[[0,'255,140,70',.3],[.3,'255,140,90',.1],[.6,'255,140,90',0]]]];
const PAPER=['#f8d583','#f5b973','#f9e3a8','#f0a27c','#f6cf9a'];
// The jetty goes up plank by plank while the evening falls.
function drawJetty(r,plan,clock){
 const [dx,dy]=plan.dir,built=smooth((clock-1.5)/4)*JETTY;if(built<=.45)return;const at=(along,aside)=>{const p=r.p(plan.spot.x+dx*along+dy*aside,plan.spot.y+dy*along+dx*aside);return[p.x,p.y];},W=.4;
 for(let k=1;k<=built;k+=1.1)for(const side of [-W,W]){const [x,y]=at(k,side);r.line([[x,y-1],[x,y+6]],'#7d6247',2);r.ellipse(x,y+6,3.2,1.1,'#ffffff30');}
 r.poly([at(.4,-W),at(built,-W),at(built,W),at(.4,W)].map(([x,y])=>[x,y+2.4]),'#8a6d4f');r.poly([at(.4,-W),at(built,-W),at(built,W),at(.4,W)],'#c9a87c');
 for(let k=.6;k<built;k+=.2)r.line([at(k,-W),at(k,W)],'#a88760',.6);
 for(const [k,side] of [[built,-W],[built,W],[built*.5,-W],[built*.5,W]]){const [x,y]=at(k,side);r.line([[x,y+1],[x,y-5]],'#8a6d4f',1.8);}
}
// Everybody on the jetty. Their lanterns are painted later, on top of the dark.
export function drawFarewellFolk(r){
 const f=r.farewell,plan=f?.plan;f.lights=[];if(!plan||f.cross||f.clock<1.5)return;const foot=r.p(plan.spot.x,plan.spot.y);r.enqueueActor(foot.y+5.5,()=>drawJetty(r,plan,f.clock));const s=r.sim,crowd=companyOf(s,s.year+7,10),child=crowd.find(c=>c.kind==='child')||crowd[0],others=crowd.filter(c=>c!==child);
 plan.folk.forEach((who,i)=>{
  if(f.clock<who.leave-1)return;const w=folkAt(who,f.clock),p=r.p(w.x,w.y),figure=i?{...others[(i-1)%others.length],tool:''}:{...child,build:'small',kind:'plain',head:'',coat:'#e2674c'},let_=RELEASE+i*.45,holds=f.clock<let_,wave=!i&&!w.moving&&f.clock>12;
  r.enqueueActor(p.y+6,()=>wave?drawDancer(r,p.x,p.y,900,figure,true):drawFolk(r,p.x,p.y,900+i,figure,w.right,w.moving));
  if(!wave&&holds)f.lights.push({x:p.x+(w.right?7:-7)*(r.lifeScale||1),y:p.y-6.5*(r.lifeScale||1),size:.62*(r.lifeScale||1),paper:i,held:p,water:!w.moving});
 });
}
// Lanterns in the hand, lanterns in the air. They drift to the horizon and wait there.
function airborne(r,f){
 const list=[],plan=f.plan;if(!plan)return list;const goal=horizonOf(r),time=r.reduced?0:r.time;
 const rise=(x,y,start,i)=>{const t=f.clock-start;if(t<0)return;const far=smooth(t/(17+dusk(i)*5)),up=Math.min(60,t*9)+t*2,tx=goal.x+(dusk(i+7)-.5)*300,ty=goal.y-12+(dusk(i+13)-.35)*170;
  list.push({x:x+(tx-x)*far+Math.sin(time*.7+i*2)*5,y:(y-up)*(1-far)+ty*far+Math.sin(time*.9+i)*3,size:(1.35-far*.75)*(.85+dusk(i+3)*.4),paper:i,fade:Math.min(1,t/.8)});};
 plan.folk.forEach((who,i)=>{const p=r.p(who.x,who.y),k=r.lifeScale||1;rise(p.x+7*k,p.y-7*k,RELEASE+i*.45,i);});
 plan.rising.forEach((t,i)=>{const p=r.p(t.x,t.y);rise(p.x,p.y-30,RELEASE+2+i*.42,i+20);});
 return list;
}
export function drawFarewellSky(r){
 const f=r.farewell;if(!f)return;const c=r.ctx,L=r.light||{},cross=f.cross?smooth(f.cross.t/f.cross.length):0,warm=smooth(f.clock/8)*Math.max(0,1-cross*2.2);
 c.save();c.setTransform(r.dpr,0,0,r.dpr,0,0);
 // The last of the sun hangs over the far side of the sea and colours everything it touches.
 if(warm>0)for(const [mode,stops] of SUNSET){const g=c.createLinearGradient?.(0,0,0,r.height);if(!g?.addColorStop)break;c.globalCompositeOperation=mode;for(const [at,color,alpha] of stops)g.addColorStop(at,`rgba(${color},${(alpha*warm).toFixed(3)})`);c.fillStyle=g;c.fillRect(0,0,r.width,r.height);}
 c.globalCompositeOperation='source-over';c.translate(r.origin.x,r.origin.y);c.scale(r.zoom,r.zoom);
 // The other side catches a little more light than the rest: that is where the story goes.
 if(cross<1){c.globalAlpha=.42*(1-cross);drawFarewellIsle(r);c.globalAlpha=1;}
 const lights=[...(f.lights||[]),...airborne(r,f)],flicker=i=>r.reduced?1:.9+Math.sin(r.time*5+i*1.9)*.1;
 c.globalCompositeOperation='lighter';
 for(const l of lights){const a=(l.fade??1)*flicker(l.paper)*(1-cross*.6);
  if(l.held){r.ellipse(l.held.x,l.held.y,15,6,`rgba(255,176,84,${(.09*a).toFixed(3)})`);
   // Its light lies broken on the water below.
   if(l.water)for(let k=0;k<4;k++){const sway=r.reduced?0:Math.sin(r.time*2.2+k*1.7+l.paper)*(1+k*.6);r.ellipse(l.x+sway,l.held.y+12+k*5,4.4-k*.6,1.1,`rgba(255,196,120,${((.3-k*.06)*a).toFixed(3)})`);}}
  const b=l.held?.6:1;r.ellipse(l.x,l.y,17*l.size,17*l.size,`rgba(255,160,70,${(.07*a*b).toFixed(3)})`);r.ellipse(l.x,l.y,10*l.size,10*l.size,`rgba(255,170,80,${(.12*a*b).toFixed(3)})`);r.ellipse(l.x,l.y,5.5*l.size,5.5*l.size,`rgba(255,196,110,${(.2*a*b).toFixed(3)})`);}
 c.globalCompositeOperation='source-over';
 for(const l of lights){c.globalAlpha=l.fade??1;const z=l.size,x=l.x,y=l.y,paper=PAPER[l.paper%PAPER.length];
  r.poly([[x-2.3*z,y-3.4*z],[x+2.3*z,y-3.4*z],[x+3*z,y-.6*z],[x+1.9*z,y+3*z],[x-1.9*z,y+3*z],[x-3*z,y-.6*z]],paper);r.poly([[x-1.2*z,y+3*z],[x+1.2*z,y+3*z],[x+.8*z,y-.4*z],[x-.8*z,y-.4*z]],'#fff6d2');r.line([[x-1.9*z,y+3*z],[x+1.9*z,y+3*z]],'#b9793f',.6*z);
  if(l.held)r.line([[x,y-3.4*z],[x,y-5.4*z]],'#7a5a3a',.6*z);}
 c.globalAlpha=1;c.restore();
}
// The other side: a real island, the one you would sail to, before anybody lives there. Without a picture of it
// (no second canvas) a sandbank with a tree does the job.
export function drawFarewellIsle(r){
 const f=r.farewell;if(!f||f.clock<20&&!f.cross)return;const at=horizonOf(r),c=r.ctx,cross=f.cross?smooth(f.cross.t/f.cross.length):0,k=.23+.77*cross,picture=f.isle;
 c.save();c.translate(at.x,at.y);
 if(picture?.canvas){c.scale(k/picture.arrive.zoom,k/picture.arrive.zoom);c.drawImage(picture.canvas,-picture.anchor.x,-picture.anchor.y,picture.width,picture.height);}
 else{c.scale(k,k);r.ellipse(0,8,130,42,'#c0d9ca');r.ellipse(0,5,108,32,'#e3d4ad');r.ellipse(0,1,92,26,'#a9c08a');c.translate(6,0);r.tree(true,.4);}
 c.restore();
 // Mail from the old island is already on its way.
 if(f.cross){const time=r.reduced?0:r.time,x=at.x-92*k-10,y=at.y+66*k+34*(1-cross);c.save();c.translate(x,y+Math.sin(time*1.4));c.rotate(-.5+Math.sin(time*.9)*.2);c.scale(.9,.9);
  r.poly([[-3,2],[3,2],[3,-6],[1.4,-9],[1.4,-12],[-1.4,-12],[-1.4,-9],[-3,-6]],'#8fbda2dd','#5f8f77',.6);r.poly([[-1.9,1],[1.6,1],[1.6,-5],[-1.9,-5]],'#fbf6e2');r.poly([[-1.5,-12],[1.5,-12],[1.2,-14.2],[-1.2,-14.2]],'#b58b58');c.restore();}
}
// The same island during the game: small and pale, far away, and always there. Bad weather takes it out of sight.
const FAR_ISLE=.155;
export function drawFarIsle(r){
 const picture=r.nextIsle?.from===r.sim.seed?r.nextIsle.picture:null;if(!picture?.canvas)return;
 const hidden=r.sim.storm||weatherActive(r.sim)?0:.94;r.isleShown=(r.isleShown||0)+(hidden-(r.isleShown||0))*(r.reduced?1:.02);if(r.isleShown<.02)return;
 const p=farPoint(r,-1,128,32),k=FAR_ISLE/picture.arrive.zoom,c=r.ctx;c.save();c.globalAlpha*=r.isleShown;c.translate(p.x,p.y);c.scale(k,k);if('imageSmoothingQuality' in c)c.imageSmoothingQuality='high';c.drawImage(picture.canvas,-picture.anchor.x,-picture.anchor.y,picture.width,picture.height);
 // It snows over there as well.
 const winter=r.light?.winter||0;if(winter>.02&&picture.snow){c.globalAlpha*=winter;c.drawImage(picture.snow,-picture.anchor.x,-picture.anchor.y,picture.width,picture.height);}c.restore();
}
export function pickFarIsle(r,sx,sy){
 if(r.nextIsle?.from!==r.sim.seed||(r.isleShown||0)<.4||!r.farAt?.[-1])return false;const p=r.farAt[-1];return Math.abs(sx-r.origin.x-p.x*r.zoom)<Math.max(26,62*r.zoom)&&Math.abs(sy-r.origin.y-p.y*r.zoom)<Math.max(20,30*r.zoom);
}
// Is the little island on the horizon under this spot of the screen?
export function pickFarewellIsle(r,sx,sy){const f=r.farewell;if(!f?.at||!r.origin)return false;return Math.abs(sx-r.origin.x-f.at.x*r.zoom)<75*r.zoom&&Math.abs(sy-r.origin.y-f.at.y*r.zoom)<45*r.zoom;}
