// Drawings that are kept between frames. The ground is painted once and shown until something on it changes;
// houses, fields and trees are kept as small pictures. Everything that moves (smoke, waves, falling leaves, people)
// is drawn live on top. When a picture is missing, the renderer simply draws the real thing, so nothing ever lacks.

import {seaFrozen} from './centuries.js';
import {shakeOf} from './react.js';
import {awakeHome} from './daytime.js';
// How far each kind of building reaches around its spot, in island units: left, top, right, bottom.
// An annexe from the visitor (extensionLevel) sticks out further to the right.
export const KEPT_BUILDINGS={
 hut:[-25,-61,29,12],house:[-28,-67,29,12],townhouse:[-28,-73,29,12],'palace-wing':[-22,-60,24,12],
 farm:[-25,-23,25,13],'castle-garden':[-26,-33,26,12],forest:[-26,-36,26,11],tree:[-23,-55,23,10],park:[-24,-34,24,11],
 garden:[-23,-22,23,11],beach:[-20,-26,24,11],tower:[-17,-86,24,12],school:[-25,-49,28,15],library:[-24,-43,24,12],
 'science-center':[-25,-52,25,12],solar:[-21,-22,21,12]
};
const YARD_BOX=[-25,-40,25,16],MEADOW_BOX=[-26,-40,26,14];
const LEAFY=new Set(['tree','forest']);
export const keepsYard=t=>['statue','monument','church'].includes(t.yardOf?.type)||t.yardOf?.i===6||t.yardOf?.i===7;
const MEGABYTE=1048576,LARGEST_LAYER=14e6;

export class LayerCache{
 constructor(renderer){
  this.r=renderer;this.sprites=new Map();this.layers=new Map();this.bytes=0;this.frame=0;this.names=new Map();
  this.on=LayerCache.supported();
 }
 static supported(){
  try{const c=typeof document!=='undefined'&&document.createElement('canvas');return !!c&&typeof c.getContext==='function'&&typeof c.getContext('2d')?.getTransform==='function';}catch{return false;}
 }
 clear(){for(const e of [...this.sprites.values(),...this.layers.values()])if(e.canvas)e.canvas.width=e.canvas.height=0;this.sprites.clear();this.layers.clear();this.bytes=0;this.epoch='';}
 // Once per frame, after the camera is known.
 begin(now){
  const r=this.r,s=r.sim,k=r.zoom*r.dpr,x=r.origin.x*r.dpr,y=r.origin.y*r.dpr,L=r.light;
  if(this.sim!==s){this.clear();this.sim=s;}
  this.frame++;this.now=now;
  if(Math.abs(x-this.x)>.02||Math.abs(y-this.y)>.02||Math.abs(k/this.k-1)>.0002||this.k==null)this.movedAt=now;
  this.k=k;this.x=x;this.y=y;this.still=now-this.movedAt>250;
  this.viewWidth=r.width*r.dpr;this.viewHeight=r.height*r.dpr;
  this.painted=0;this.spent=0;
  const epoch=`${s.year}|${s.interferences}|${s.history.length}|${s.tiles.size}`;
  this.fresh=epoch!==this.epoch;this.epoch=epoch;
  this.season=[L.autumn,L.winter,L.spring,L.summer].map(n=>Math.round((n||0)*32)).join('|')+(tulips(s)?'|t':'')+(seaFrozen(r)?'|i':'');
  this.limit=(r.width<700?48:120)*MEGABYTE;
  if(this.frame%180===0)this.evict(180);
 }
 evict(age){for(const [id,e] of this.sprites)if(this.frame-e.seen>age){this.bytes-=e.bytes;e.canvas.width=e.canvas.height=0;this.sprites.delete(id);}}
 // Is any part of this tile, with what stands on it, on the screen? Generous, because castles are tall.
 inView(t){
  const p=this.r.p(t.x,t.y),x=this.x+p.x*this.k,y=this.y+p.y*this.k,k=this.k;
  return x>-120*k&&x<this.viewWidth+120*k&&y>-50*k&&y<this.viewHeight+230*k;
 }
 // Draw something into another canvas. Lights and moving parts are collected instead of painted, in island units.
 capture(canvas,k,ox,oy,draw){
  const r=this.r,c=canvas.getContext('2d'),keep={ctx:r.ctx,windows:r.litWindows,lamps:r.litLamps,lava:r.litLava,blockers:r.lightBlockers,capturing:r.capturing};
  const lists={windows:[],lamps:[],lava:[],blockers:[],live:[]};
  r.ctx=c;r.litWindows=lists.windows;r.litLamps=lists.lamps;r.litLava=lists.lava;r.lightBlockers=lists.blockers;r.capturing=lists;r.windowTile=null;
  try{c.setTransform(k,0,0,k,ox,oy);draw();}
  finally{r.ctx=keep.ctx;r.litWindows=keep.windows;r.litLamps=keep.lamps;r.litLava=keep.lava;r.lightBlockers=keep.blockers;r.capturing=keep.capturing;r.windowTile=null;}
  const wx=x=>(x-ox)/k,wy=y=>(y-oy)/k;
  for(const w of lists.windows){w.points=w.points.map(([x,y])=>[wx(x),wy(y)]);w.baseY=wy(w.baseY);}
  for(const l of lists.lamps){l.x=wx(l.x);l.y=wy(l.y);l.baseY=wy(l.baseY);l.scale/=k;}
  for(const l of lists.lava){l.x=wx(l.x);l.y=wy(l.y);l.scale/=k;}
  for(const b of lists.blockers){b.x=wx(b.x);b.y=wy(b.y);b.rx/=k;b.ry/=k;b.depth=wy(b.depth);}
  for(const v of lists.live){const m=v.m;v.m=[m.a/k,m.b/k,m.c/k,m.d/k,wx(m.e),wy(m.f)];}
  return lists;
 }
 // The moving parts and the lights of a kept picture, at their place on the screen now.
 replay(lists){
  const r=this.r,c=r.ctx,k=this.k,X=x=>this.x+x*k,Y=y=>this.y+y*k,L=r.light;
  for(const v of lists.live){c.save();c.transform(...v.m);v.draw();c.restore();}
  if(L.darkness>=.1)for(const l of lists.lava)r.litLava.push({x:X(l.x),y:Y(l.y),scale:l.scale*k});
  if(L.darkness<.15)return;
  const late=r.lateHours(),awake=awakeHome(r);
  for(const w of lists.windows)if(w.grand||w.habit<=.62-late||w.tile===awake)r.litWindows.push({tile:w.tile,points:w.points.map(([x,y])=>[X(x),Y(y)]),baseY:Y(w.baseY),unit:k,grand:w.grand});
  for(const l of lists.lamps)r.litLamps.push({x:X(l.x),y:Y(l.y),baseY:Y(l.baseY),scale:l.scale*k,tile:l.tile});
  for(const b of lists.blockers)r.lightBlockers.push({x:X(b.x),y:Y(b.y),rx:b.rx*k,ry:b.ry*k,depth:Y(b.depth)});
 }
 restore(){this.r.ctx.setTransform(this.k,0,0,this.k,this.x,this.y);}
 building(t){
  const r=this.r,box=KEPT_BUILDINGS[t.building],year=r.sim.year;
  if(!box||t.kind!=='land'||t.quakeDamage||t.builtYear&&year-t.builtYear<3)return false;
  const look=`${t.building}|${t.material||''}|${t.architecture||r.sim.age.id}|${t.extensionLevel||0}|${t.inspired?1:0}|${t.retrofitted?1:0}|${t.gardenStyle||''}|${r.shapeOf(t)}`;
  return this.sprite('b',t,look,t.extensionLevel?[box[0],box[1],42,box[3]]:box,()=>r.drawBuilding(t),LEAFY.has(t.building)?t.variant:null);
 }
 yard(t){return keepsYard(t)&&this.sprite('y',t,`${t.yardOf.type}|${t.yardOf.i}`,YARD_BOX,()=>this.r.delightYard(t),null);}
 meadow(t,v){return this.sprite('m',t,'',MEADOW_BOX,()=>this.r.meadowTree(t),v>=.35?v:null);}
 sprite(slot,t,look,box,draw,leaves){
  if(!this.on||this.k>5)return false;
  const r=this.r,p=r.p(t.x,t.y),x=this.x+p.x*this.k,y=this.y+p.y*this.k,k=this.k,id=`${slot}${t.x},${t.y}`;
  if(x+box[2]*k<0||x+box[0]*k>this.viewWidth||y+box[3]*k<0||y+box[1]*k>this.viewHeight)return true;
  let e=this.sprites.get(id);
  const missing=!e||e.look!==look;
  let stale=missing||e.season!==this.season||Math.abs(k/e.k-1)>.05||this.now-e.at>12000;
  // At rest every picture lines up with the pixels of the screen again, so it is as sharp as a fresh drawing.
  if(!stale&&this.still&&leaves==null)stale=Math.abs(k/e.k-1)>.0002||offGrid(x-e.ax)||offGrid(y-e.ay);
  if(stale&&this.mayPaint(missing))e=this.paint(id,e,look,box,p,x,y,draw)||e;
  if(!e||e.look!==look)return false;
  e.seen=this.frame;
  const c=r.ctx,scale=k/e.k,exact=Math.abs(scale-1)<=.0002,X=x-e.ax*scale,Y=y-e.ay*scale;
  if(leaves!=null&&!r.reduced){const lean=-(Math.sin(r.time*.8+leaves)*.8+shakeOf(r,t))/40;c.setTransform(scale,0,lean*scale,scale,X-lean*e.ay*scale,Y);c.drawImage(e.canvas,0,0);}
  else if(exact){c.setTransform(1,0,0,1,0,0);c.drawImage(e.canvas,offGrid(X)?X:Math.round(X),offGrid(Y)?Y:Math.round(Y));}
  else{c.setTransform(scale,0,0,scale,X,Y);c.drawImage(e.canvas,0,0);}
  this.restore();this.replay(e.lists);
  return true;
 }
 // New pictures are spread over a few frames. Without a picture the real thing is drawn, which takes as long as
 // painting it, so missing ones may take more time than ones that only need a fresh coat.
 mayPaint(missing){return this.painted<3||this.spent<(missing?8:3);}
 paint(id,old,look,box,p,x,y,draw){
  const k=this.k,ax=Math.ceil(-box[0]*k)+1+x-Math.floor(x),ay=Math.ceil(-box[1]*k)+1+y-Math.floor(y);
  const w=Math.ceil(ax+box[2]*k)+1,h=Math.ceil(ay+box[3]*k)+1,bytes=w*h*4,extra=bytes-(old?.bytes||0);
  if(this.bytes+extra>this.limit){this.evict(2);if(this.bytes+extra>this.limit)return null;}
  const from=performance.now(),canvas=old?.canvas||document.createElement('canvas');canvas.width=w;canvas.height=h;
  const lists=this.capture(canvas,k,ax-p.x*k,ay-p.y*k,draw);
  this.painted++;this.spent+=performance.now()-from;
  this.bytes+=extra;
  const e={canvas,bytes,look,season:this.season,k,ax,ay,at:this.now,seen:this.frame,lists};this.sprites.set(id,e);return e;
 }
 // A big picture of (part of) the island. Returns false when it cannot be kept; then the caller draws it directly.
 layer(name,signature,bounds,draw){
  if(!this.on)return false;
  const k=this.k,vw=this.viewWidth,vh=this.viewHeight;let e=this.layers.get(name);
  const need={x0:Math.max(0,this.x+bounds.x0*k),y0:Math.max(0,this.y+bounds.y0*k),x1:Math.min(vw,this.x+bounds.x1*k),y1:Math.min(vh,this.y+bounds.y1*k)};
  if(need.x1<=need.x0||need.y1<=need.y0)return true;
  let stale=!e||e.signature!==signature||this.now-e.at>12000;
  if(!stale){
   const scale=k/e.k,X=this.x-e.ox*scale,Y=this.y-e.oy*scale;
   stale=scale<.8||scale>1.2||X>need.x0+1||Y>need.y0+1||X+e.canvas.width*scale<need.x1-1||Y+e.canvas.height*scale<need.y1-1||
    this.still&&(Math.abs(scale-1)>.0002||offGrid(X)||offGrid(Y));
  }
  if(stale){
   let margin=.15,rect;
   for(;;){
    const x0=Math.floor(Math.max(-vw*margin,this.x+bounds.x0*k)),y0=Math.floor(Math.max(-vh*margin,this.y+bounds.y0*k));
    rect={x0,y0,w:Math.ceil(Math.min(vw*(1+margin),this.x+bounds.x1*k))-x0,h:Math.ceil(Math.min(vh*(1+margin),this.y+bounds.y1*k))-y0};
    if(rect.w*rect.h<=LARGEST_LAYER)break;
    if(margin===0)return false;margin=0;
   }
   const canvas=e?.canvas||document.createElement('canvas');canvas.width=rect.w;canvas.height=rect.h;
   const ox=this.x-rect.x0,oy=this.y-rect.y0;
   e={canvas,signature,k,ox,oy,at:this.now,lists:this.capture(canvas,k,ox,oy,draw)};this.layers.set(name,e);
  }
  const c=this.r.ctx,scale=k/e.k,X=this.x-e.ox*scale,Y=this.y-e.oy*scale;
  if(Math.abs(scale-1)<=.0002){c.setTransform(1,0,0,1,0,0);c.drawImage(e.canvas,offGrid(X)?X:Math.round(X),offGrid(Y)?Y:Math.round(Y));}
  else{c.setTransform(scale,0,0,scale,X,Y);c.drawImage(e.canvas,0,0);}
  this.restore();this.replay(e.lists);
  return true;
 }
 // One number for everything that shows on the ground, so it is only repainted when it really looks different.
 groundSignature(){
  const r=this.r,s=r.sim,year=s.year;
  if(this.fresh||this.ground==null){
   let h=2166136261;const add=n=>{h=Math.imul(h^n,16777619);},name=v=>{if(v==null)return 0;let n=this.names.get(v);if(!n)this.names.set(v,n=this.names.size+1);return n;};
   for(const t of s.tiles.values()){
    if(t.kind==='water'&&!t.building&&!t.rift&&!t.abandonedYear)continue;
    add(t.x*64+t.y);add(name(t.kind));add(name(t.building));add(name(t.district));add(name(t.reservedFor));
    add((t.road?1:0)|(t.natural?2:0)|(t.reclaimed?4:0)|(t.river?8:0)|(t.rift?16:0)|(t.landform?32:0)|(t.oldDike?64:0)|(t.abandonedYear?128:0)|(t.wetUntil>=year?256:0)|(t.crackUntil>=year?512:0)|(t.scorchedUntil>=year?1024:0)|(t.burntForest?2048:0)|(t.ashFertility?4096:0)|(t.spring?8192:0)|(t.mudflowYear?16384:0)|(t.upliftedYear?32768:0)|(t.plannedMarker?65536:0)|(t.trailhead?131072:0)|(t.floodMemorial?262144:0)|(t.irrigated?524288:0)|(t.retrofitted?1048576:0)|(year-(t.roadYear??-999)<35?2097152:0)|(t.interventionMemory?4194304:0)|(t.floodHistory?8388608:0));
    if(t.riverBridge)add(name(`bridge-${t.riverBridge.axis}`));
    for(const link of t.roadLinks||[])add(name(link));
   }
   const court=s.court,river=s.river;
   this.ground=`${h}|${s.era}|${s.power>0}|${year>=120}|${year>=1250}|${year>=1750}|${year>=1950}|${year>=1980}|${court?`${court.x},${court.y}`:''}|${river?.tiles?.length||0}|${river?.branches?.length||0}|${s.islets?.linked??''}`;
  }
  const L=r.light;
  return `${this.ground}|${Math.round((L.autumn||0)*48)}|${Math.round((L.winter||0)*48)}|${r.showDistricts}|${seaFrozen(r)}|${r.showHistory?`${r.historySnapshot?.year??'natural'}|${year}`:''}`;
 }
}
const offGrid=n=>Math.abs(n-Math.round(n))>.06;
const tulips=s=>s.medieval?.active?.kind==='tulips';
