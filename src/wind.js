// One wind for the whole island: gusts roll over it as a front, and trees, grain, grass, washing, flags and smoke
// all bend to the same one. Only drawing; the simulation never feels a thing.
import {weatherActive} from './weather.js';
import {isPasture,cropOf} from './fields.js';
const windHash=(a,b=0)=>{const n=Math.sin(a*41.3+b*97.1)*20117.7;return n-Math.floor(n);};
const SPEED=105;
// How hard it blows: storms pull, summer evenings hold their breath.
export function windForce(r){
 const s=r.sim,L=r.light||{},w=weatherActive(s);
 if(s.storm>0||w==='thunder'||w==='snowstorm')return 1.6;
 if(w==='fog'||w==='heatwave'||(r.mood?.mist||0)>.3)return .22;
 return (w==='shower'?1.15:.86+.3*(L.autumn||0)+.12*(L.spring||0)-.14*(L.summer||0))*(1-.45*Math.min(1,(L.darkness||0)*1.6));
}
export function advanceWind(r,dt){
 const w=r.wind??={force:windForce(r),clock:windHash(r.sim.seed%991)*900,push:0,hat:null};
 if(r.reduced){w.push=0;w.hat=null;return;}
 w.force+=Math.max(-dt*.35,Math.min(dt*.35,windForce(r)-w.force));w.clock+=dt*(.55+.55*w.force);
 w.push=w.force*(.35+.3*Math.sin(w.clock*.62)+.18*Math.sin(w.clock*1.7));
}
const bump=f=>f<.42?Math.sin(f/.42*Math.PI)**2:0;
// The gust itself at a spot on the island, from 0 to about 1.6. Two trains of fronts, coming in from the upper left.
export function gustAt(r,x,y){
 const w=r.wind;if(!w||r.reduced)return 0;const along=x*.9+y*.7+Math.sin(y*.013)*46,a=(w.clock*SPEED-along)/690,b=(w.clock*SPEED*.72-along)/430+.4;
 return w.force*Math.max(bump(a-Math.floor(a)),bump(b-Math.floor(b))*.55);
}
// How far something leans right now: a slow breath, the gust, and a flutter as long as the gust holds.
export function windAt(r,x,y){
 const w=r.wind;if(!w||r.reduced)return 0;const g=gustAt(r,x,y);
 return w.force*(.1+.13*Math.sin(w.clock*1.5+x*.03+y*.02))+g*(1+.24*Math.sin(w.clock*8.5+x*.11));
}
// Trees bend by this many units at the height of their crown.
export const TREE_BEND=8;
const DWELLINGS=new Set(['hut','house','townhouse']);
const meadow=t=>t.kind==='land'&&!t.building&&!t.buildSite&&!t.landform&&!t.road&&!t.river;
const lawn=t=>meadow(t)||DWELLINGS.has(t.building)&&!t.fire&&!t.buildSite;
// Grass lies down where the gust passes: a light band that rolls over the meadows and between the houses.
export function drawWindyGrass(r){
 if(r.reduced||!r.wind)return;const c=r.ctx,L=r.light||{},winter=(L.winter||0)>.5,sheen=[[],[],[]],rough=[],few=r.width<700?2:1;let any=false;
 for(const t of r.visibleTiles||[])if(t.kind==='land'&&(lawn(t)||t.building==='farm'&&!t.fire)){const p=r.p(t.x,t.y);if(!inSight(r,p))continue;const g=gustAt(r,p.x,p.y);if(g>.05&&(t.building!=='farm'||isPasture(t)))rough.push([t,p]);if(g>.14)sheen[g>.75?2:g>.4?1:0].push({...p,w:DWELLINGS.has(t.building)?19:23.2});}
 for(const [i,list] of sheen.entries()){if(!list.length)continue;c.beginPath();for(const {x,y,w} of list){c.moveTo(x-w,y);c.lineTo(x,y-w/2);c.lineTo(x+w,y);c.lineTo(x,y+w/2);c.closePath();}c.fillStyle=winter?`rgba(255,255,255,${[.12,.22,.32][i]})`:`rgba(244,246,196,${[.07,.14,.21][i]})`;c.fill();}
 c.beginPath();
 for(const [t,p] of rough){
  const home=DWELLINGS.has(t.building);
  for(let i=0;i<7;i+=few){
   const u=windHash(t.x*7+i,t.y)-.5,v=windHash(t.y*5+i,t.x+3)-.5;if(home&&Math.max(Math.abs(u),Math.abs(v))<.3)continue;const x=p.x+(u-v)*19,y=p.y+(u+v)*9.5,g=gustAt(r,x,y);if(g<.16)continue;any=true;
   const k=Math.min(1.25,g),f=Math.sin(r.wind.clock*9+i+x)*.6*k;c.moveTo(x-k*2.4,y);c.quadraticCurveTo(x,y-3.4*k,x+k*5.4+f,y-2.2*k);
  }
 }
 if(!any)return;c.strokeStyle=winter?'rgba(255,255,255,.95)':(L.autumn||0)>.5?'rgba(226,212,150,.85)':'rgba(214,228,158,.85)';c.lineWidth=1.15;c.lineCap='round';c.stroke();
}
export const inSight=(r,p,m=24+32*r.zoom)=>{const x=r.origin.x+p.x*r.zoom,y=r.origin.y+p.y*r.zoom;return x>-m&&x<r.width+m&&y>-m&&y<r.height+m*2;};
const EARS={wheat:'#fbf0b8',rape:'#fdf3a0',flax:'#dcd3ee',cabbage:'#c5dba4',beet:'#bcd39a'};
// Grain rolls like water: the ears light up and lean over, field after field.
export function drawWindyField(r,t){
 const L=r.light||{};if(r.reduced||!r.wind||(L.winter||0)>.5)return;const crop=cropOf(r.sim,t),color=EARS[crop];if(!color)return;
 const p=r.p(t.x,t.y);if(gustAt(r,p.x,p.y)<.1&&gustAt(r,p.x-20,p.y)<.1&&gustAt(r,p.x+20,p.y)<.1)return;
 const c=r.ctx,low=crop==='cabbage'||crop==='beet',few=r.width<700?2:1;let any=false;c.beginPath();
 for(let k=0;k<5;k++)for(let i=k%few;i<5;i+=few){
  const u=-8.6+k*4.3,v=-8.2+i*4.1+(k%2),x=p.x+u-v,y=p.y-.6+(u+v)/2,g=gustAt(r,x,y);if(g<.2)continue;any=true;
  const h=low?1.6:4.6,q=Math.min(1.2,g),d=q*(low?1.6:4.4)+Math.sin(r.wind.clock*9+x*.3)*.5*q;c.moveTo(x,y);c.quadraticCurveTo(x+d*.2,y-h*.8,x+d,y-h+q*1.3);
 }
 if(!any)return;c.strokeStyle=color;c.lineWidth=low?1.4:1.5;c.lineCap='round';c.stroke();
}
// Washing on the line: in an open spot beside a home, or right in front of it. In the rain and the snow it is taken in.
export function washingSpots(r){
 const s=r.sim,at=`${s.year}|${s.tiles.size}`;if(r.washing?.sim===s&&r.washing.at===at)return r.washing.spots;
 const open=[],front=[];for(const t of s.land){
  if(DWELLINGS.has(t.building)&&!t.fire&&!t.buildSite&&!t.quakeDamage&&windHash(t.x*3+1,t.y*7)<.16){front.push({t,front:true});continue;}
  if(meadow(t)&&!t.yardOf&&!t.reservedFor&&!t.foundingHome&&windHash(t.x*3+1,t.y*7)<.5&&[[-1,0],[0,-1],[1,0],[0,1]].some(([x,y])=>DWELLINGS.has(s.tile(t.x+x,t.y+y)?.building)))open.push({t});
 }
 const order=(a,b)=>windHash(a.t.x,a.t.y*3)-windHash(b.t.x,b.t.y*3);r.washing={sim:s,at,spots:[...open.sort(order).slice(0,8),...front.sort(order).slice(0,14)]};return r.washing.spots;
}
const LINEN=['#fbf8ee','#e2674c','#f7f3e6','#5a88b2','#f0c25a','#fbf8ee','#c96f8b','#86b35c'];
export function drawWashing(r){
 const s=r.sim,L=r.light||{};if(s.storm>0||(L.winter||0)>.5||(L.darkness||0)>.45||['shower','thunder','snowstorm'].includes(weatherActive(s)))return;
 for(const {t,front} of washingSpots(r)){
  const p=r.p(t.x,t.y);if(!inSight(r,p))continue;const flip=windHash(t.y,t.x)<.5?1:-1,n=4,first=Math.floor(windHash(t.x,t.y+9)*LINEN.length);
  // In front of a home the line runs along one of its two front walls, close to the street.
  const [x0,y0,x1,y1]=front?flip>0?[p.x-20,p.y+.5,p.x-2.5,p.y+9.2]:[p.x+2.5,p.y+9.2,p.x+20,p.y+.5]:[p.x-15,p.y-flip*7.5,p.x+15,p.y+flip*7.5];
  r.enqueueActor(p.y+(front?8.5:3),()=>{
   for(const [x,y] of [[x0,y0],[x1,y1]])r.line([[x,y],[x,y-18]],'#8a6a45',1.5);r.line([[x0,y0-17.4],[(x0+x1)/2,(y0+y1)/2-16],[x1,y1-17.4]],'#f0ead8',.8);
   for(let i=0;i<n;i++){
    const f=.13+i*.215,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f-17.2+Math.sin(f*Math.PI)*1.3,w=(x1-x0)*.18,dy=(y1-y0)*.18,l=i%2?8:11,b=windAt(r,x+i*9,y)*5.4,q=r.reduced?0:Math.sin(r.wind.clock*7+i*1.9+t.x)*Math.min(1.6,.35+Math.abs(b)*.25);
    // Cloth hangs from the line and swings out with the wind.
    r.poly([[x,y],[x+w,y+dy],[x+w+b+q,y+dy+l-Math.abs(b)*.5],[x+w*.5+b*.8-q,y+dy*.5+l-Math.abs(b)*.35+.6],[x+b+q*.6,y+l-Math.abs(b)*.5]],LINEN[(first+i)%LINEN.length]);
   }
  });
 }
}
// A gust you can point at: long curls that travel with the front, and whatever the season has lying around.
export function drawGusts(r){
 const w=r.wind,o=r.outline,L=r.light||{};if(r.reduced||!w||!o||w.force<.35||r.sim.ending)return;
 const c=r.ctx,width=o.right-o.left+260,span=width+500,strong=Math.min(1,w.force);c.lineCap='round';
 for(let i=0;i<4;i++){
  const total=w.clock*SPEED*1.25+i*span*.27,turn=Math.floor(total/span),far=total%span,u=far/span,h=windHash(i*7+1,turn),fade=Math.sin(Math.min(1,Math.max(0,u))*Math.PI);if(fade<.05)continue;
  const x=o.left-200+far,y=o.top-30+h*((o.bottom||o.top+200)-o.top+10)+far*.05,len=74+h*46,at=k=>[x-len+k*len,y+Math.sin(k*5+h*9+w.clock*.8)*5];
  c.beginPath();for(let k=0;k<=10;k++){const [px,py]=at(k/10);k?c.lineTo(px,py):c.moveTo(px,py);}
  // The curl at the front, as if the wind changed its mind.
  const [ex,ey]=at(1);for(let k=1;k<=9;k++){const a=k/9*4.6-Math.PI/2,q=7*(1-k/13);c.lineTo(ex+3+Math.cos(a)*q,ey+7+Math.sin(a)*q);}
  c.strokeStyle=`rgba(255,255,250,${(.62*fade*strong).toFixed(3)})`;c.lineWidth=1.7;c.stroke();
 }
 const kinds=(L.winter||0)>.5?['#ffffff','#f4f8fb']:(L.autumn||0)>.4?['#d9822b','#c4552f','#e2b03f']:(L.spring||0)>.4?['#f6cbd6','#fdf3ee','#eeb4c4']:['#a9c46c','#f4f0d8','#8fb25c'];
 for(let i=0;i<(r.width<700?9:16);i++){
  const total=w.clock*SPEED*(.8+windHash(i,2)*.5)+windHash(i,5)*span,far=total%span,turn=Math.floor(total/span),x=o.left-200+far,y=o.top-20+windHash(i,turn)*((o.bottom||o.top+200)-o.top)+Math.sin(w.clock*3+i)*9,a=w.clock*5+i,fade=Math.min(1,Math.sin(far/span*Math.PI)*2.4)*strong;if(fade<.08)continue;
  c.save();c.globalAlpha=fade;c.translate(x,y);c.rotate(a);r.ellipse(0,0,2.3,1.1*Math.abs(Math.cos(a*.7))+.35,kinds[i%kinds.length]);c.restore();
 }
}
// Now and then the wind takes a hat for a little tour and, politely, brings it back.
const HAT_TOUR=5.2;
export function hatTour(r,time){
 const w=r.wind;if(!w||r.reduced)return null;const turn=Math.floor(time/26),u=(time-turn*26-6)/HAT_TOUR;
 if(u<0||u>1||w.force<.55){w.hat=null;w.hatTurn=null;return null;}
 return{turn,u,x:Math.sin(u*Math.PI)**.8*62+Math.sin(u*Math.PI*2)*14,y:-Math.sin(u*Math.PI)*34-Math.sin(u*Math.PI*3)*7,spin:u*Math.PI*4};
}
