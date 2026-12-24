import {localizeCanvasContext} from './localization.js';
import { cinemaVisible } from './spectacle.js';
import {nl} from './language.js';
import {daylightAt,drawDaylight,seasonalLeaf,randomDaylightStart,buildingGrowthScale,LIGHTHOUSE_SCALE,LIGHTHOUSE_LANTERN_Y} from './daylight.js';
import {drawSeaLife} from './sea.js';
import {drawFleet,restFleet} from './fleet.js';
import {swellAt} from './whale.js';
import {drawInterventionFx} from './fx.js';
import {drawAnimals} from './animals.js';
import {drawGift,isGiftArt,drawBookBoats} from './gifts.js';
import {giftName} from './commissions.js';
import {isPasture,fieldOf,drawField,drawPasture,pastureFence} from './fields.js';
import {drawFestive} from './festive.js';
import {drawSeasonal,drawNightSky,drawNightLife,drawSummerSun,drawFestivities,drawIdleEvent} from './ambient.js';
import {drawWeather} from './weatherfx.js';
import {drawOverseas} from './visitors.js';
import {drawIslets,drawCauseway} from './islets.js';
import {drawFamous} from './famous.js';
import {drawEdges} from './edges.js';
import {drawFlair,flairTaken} from './flair.js';
import {drawRegulars} from './regulars.js';
import {drawTogether,drawCrowd,whileQuiet} from './together.js';
import {drawAntics} from './antics.js';
import {drawSurf} from './surf.js';
import {advanceRisings,drawSite,drawRisen,drawWaveFront,drawWave} from './risings.js';
import {centuryLight,momentOn,seaFrozen,drawSeaIce,drawCenturies,drawCenturySky} from './centuries.js';
import {drawMedieval,tulipTime,CATHEDRAL_YEARS} from './medieval.js';
import {drawHazards} from './hazards.js';
import {squareRole} from './square.js';
import {islandIdentity} from './identity.js';
import {drawQuiet} from './quiet.js';
import {bottlePoint,drawBottle,drawNeighbour} from './bottle.js';
import {farewellLight,steerFarewell,drawFarewellIsle,drawFarIsle,drawFarewellFolk,drawFarewellSky} from './farewell.js';
import {drawHome} from './homes.js';
import {dwellingShape,drawCottage,homePalette,OLD_SHAPES} from './cottages.js';
import {drawPeek} from './peek.js';
import {tradeOf,familyRoom,drawTrade,drawFamilyRoom,oddHomeAt,drawOddHome} from './dwellers.js';
import {figureOf,drawFolk,drawLooseHat,paceOf,companyOf} from './people.js';
import {advanceWind,windAt,TREE_BEND,drawWindyGrass,drawWindyField,drawWashing,drawGusts,hatTour,inSight} from './wind.js';
import {lateHoursAt,streetLife,awakeHome,drawLongShadows,drawMorningMist,drawBustle} from './daytime.js';
import {drawPranks} from './pranks.js';
import {openSea,onShore,drawShallowWater,roundCorners,plotOutline,drawReeds,drawOldPosts,drawCoastExtras} from './shore.js';
import {residentOf} from './resident.js';
import {drawReactions,shakeOf} from './react.js';
import {LayerCache} from './layers.js';
import { drawFlames, drawBonfire, drawFestivalGround, drawLifeWorld, drawComicBubbles } from './pageants.js';
const aroundLand=(s,t)=>neighbors(t).every(([x,y])=>s.tile(x,y)?.kind==='land');
import { neighbors, key, bridgeAxis } from './simulation.js';
const TAU=Math.PI*2;
const hash=(x,y=0)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
const mix=(a,b,t)=>a+(b-a)*t;
const palette=['#9daf78','#a8b981','#a1b47b','#a9bb81','#a6b77e','#afbf87'];
// Every home gets its own colours and proportions from its plot, so streets never look copied.
const HOUSE_WALLS=['#d7cdb0','#e2d6bd','#d9c3a5','#cfd3bd','#e0c9b8','#d2c8a8','#e6dcc6','#cbd1c2','#dcc7a0','#e3d2c4'];
const HOUSE_ROOFS=['#9c5a4c','#6f7c86','#5c6468','#7f8a62','#6a8a86','#a8704f','#86705a','#b09862','#7a6a7c','#946f62','#56697a','#a0806c'];
const THATCH=['#c9b27a','#b89a5c','#d1bd84','#a98d5a','#9a957a','#8a6a4c'];
const HOUSE_SHUTTERS=['#6c806c','#7b8c79','#8a6f5c','#6f7f95','#9a7a56','#7d6b84','#5f7d7a'];
const shadeColor=(hex,f)=>'#'+[1,3,5].map(i=>Math.round(Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
const SPECIAL_BIG=new Set(['cathedral','museum','circus','station','pool','spaceport','zoo','theme-park','petting-farm','observatory','ice-cream','greenhouse','watermill','watchtower','rose-garden','grand-fountain','carillon','tea-house','bandstand','book-boat','bee-garden','bathhouse','fire-bell','allotment','kite-field','monument','lighthouse']);
const DEFAULT_LOOK={wall:'#d7cdb0',side:'#b9b99b',roof:null,gable:null,shutter:'#6c806c',shutterSide:'#7b8c79',sx:1,sy:1,extra:0,flowers:null,chimney:null};
function houseLook(t,palette=null){
 const a=hash(t.x,t.y),b=hash(t.y+31,t.x-17),c=hash(t.x*3+7,t.y*5-2);
 const wall=HOUSE_WALLS[Math.floor(a*HOUSE_WALLS.length)],roof=HOUSE_ROOFS[Math.floor(b*HOUSE_ROOFS.length)],shutter=HOUSE_SHUTTERS[Math.floor(c*HOUSE_SHUTTERS.length)];
 return{wall,side:shadeColor(wall,.86),roof,gable:shadeColor(roof,1.12),shutter,shutterSide:shadeColor(shutter,1.1),sx:.86+b*.3,sy:.9+c*.24,extra:Math.floor(a*3)*3,flowers:c<.35?['#d58f7a','#e2c26a','#c98fb0'][Math.floor(a*3)]:null,chimney:b>.25,palette};
}

const STATUE_MATERIALS=[['#718e7a','#a5baa2','#526b5a','#d2ddc5'],['#a28560','#c6ae83','#7d664b','#e4d4af'],['#a3acaa','#d0d6ce','#7b8986','#e6e9df'],['#c4bba7','#e3dbc8','#9b9281','#f4efdf']];
const NO_HOME={shape:'plain',room:{annex:false,kids:false},trade:'',odd:'',key:''};
export class IslandRenderer {
  constructor(canvas,simulation) {
    this.canvas=canvas;
    this.ctx=localizeCanvasContext(canvas.getContext('2d'));
    this.sim=simulation;
    this.width=1000; this.height=570;
    this.zoom=1; this.userZoom=1; this.pan={x:0,y:0};
    this.center={x:0,y:0}; this.time=0;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.ripples=[];this.hover=null;this.particles=[];
    this.dayClock=randomDaylightStart();this.daySpeed=1;this.dayNight=true;this.light=daylightAt(this.dayClock);
    this.effects=[];this.activityTime=0;this.wheelTime=0;this.activityRate=1;this.paused=false;this.mode='nudge';
    this.lastFrame=0;this.fitZoom=1;this.focus=null;this.showHistory=false;this.historySnapshot=null;this.showDistricts=true;this.landmarkSeen=new Map();this.landmarkReveals=[];
    this.kept=new LayerCache(this);
    this.resizeObserver=new ResizeObserver(()=>this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
  }
  resize(){
    const r=this.canvas.getBoundingClientRect();
    // Only a real change of size resets the canvas, and then the next frame is drawn straight away (no blank flash).
    if(Math.abs(r.width-this.width)<.5&&Math.abs(r.height-this.height)<.5&&this.canvas.width)return;
    this.width=r.width;this.height=r.height;this.needsDraw=true;
    this.dpr=Math.min(this.sharpest||2,window.devicePixelRatio||1);
    this.canvas.width=Math.round(r.width*this.dpr);this.canvas.height=Math.round(r.height*this.dpr);
  }
  // Every device starts sharp. A phone that then stays below 25 pictures a second gets a slightly softer one, in small
  // steps. A long pause (another tab, a dialog) says nothing about speed and is skipped.
  keepUp(now){
    const gap=now-(this.pacedAt??now);this.pacedAt=now;if(this.width>=700||this.dpr<=1.25||gap<=0||gap>400)return;
    (this.pace||=[]).push(gap);if(this.pace.length<60)return;
    const slow=[...this.pace].sort((a,b)=>a-b)[30]>40;this.pace=[];if(!slow)return;
    this.sharpest=Math.max(1.25,this.dpr-.375);const {width,height}=this;this.width=0;this.resize();this.width=width;this.height=height;
  }
  p(x,y,z=0){return{x:(x-y)*23,y:(x+y)*11.5-z};}
  point(x,y,z=0){const p=this.p(x,y,z);return{x:this.origin.x+p.x*this.zoom,y:this.origin.y+p.y*this.zoom};}
  screenToTile(sx,sy){
    const x=(sx-this.origin.x)/this.zoom, y=(sy-this.origin.y)/this.zoom;
    return {x:Math.round((x/23+y/11.5)/2),y:Math.round((y/11.5-x/23)/2)};
  }
  pick(sx,sy){
    // Roofs and treetops belong to the building below them, not a tile behind it.
    const candidates=(this.visibleTiles||[]).slice().reverse();
    for(const t of candidates){
      if(!t.building&&!t.buildSite&&!t.landform)continue;
      const p=this.point(t.x,t.y),b=t.building;
      const height=b==='palace'?96:t.landform?(t.relief||55)+8:b==='origin'?64:b==='original-tree'?70:['tower','palace','turbine','church','fairground'].includes(b)?62:['farm','campfire','garden','solar','flowers','beach','playground'].includes(b)?20:42;
      const width=b==='palace'?37:t.landform?33:b==='origin'?25:b==='original-tree'?29:['palace','forest','park','beach','fairground'].includes(b)?25:17;
      if(Math.abs(sx-p.x)<width*this.zoom && sy>=p.y-height*this.zoom && sy<=p.y+5*this.zoom)return{x:t.x,y:t.y};
    }
    return this.screenToTile(sx,sy);
  }
  // Zooming holds on to the spot under the pointer or between the fingers, if one is given.
  setZoom(delta,sx,sy,toX=sx,toY=sy){
    this.userZoom=Math.max(.65,Math.min(2.4,this.userZoom*delta));
    if(sx==null||this.flight||this.follow||!this.origin)return;
    this.focus=null;this.glide=null;
    // During one pinch the fingers keep the same spot, however many moves arrive before the next frame.
    if(!this.held||!this.anchor)this.anchor={x:(sx-this.origin.x)/this.zoom,y:(sy-this.origin.y)/this.zoom};
    this.anchor.sx=toX;this.anchor.sy=toY;
  }
  // How far the island may be pushed aside; zoomed in there is more of it to walk past.
  panLimits(){const grow=Math.max(1,this.userZoom);return{x:this.width*.65*grow,y:this.height*.65*grow};}
  // Past the edge the camera gives way less and less, instead of hitting a wall.
  dragBy(dx,dy){
    const l=this.panLimits(),give=(v,d,limit)=>{const over=Math.abs(v)-limit;return v+(over>0&&v*d>0?d*Math.max(.06,.6-over/160):d);};
    this.focus=null;this.glide=null;this.anchor=null;this.follow=null;
    this.pan={x:give(this.pan.x,dx,l.x),y:give(this.pan.y,dy,l.y)};
  }
  // Letting go while moving lets the camera coast to a stop. Speed in pixels per second.
  letGo(vx=0,vy=0){this.held=false;const speed=Math.hypot(vx,vy);if(!this.reduced&&speed>90){const k=Math.min(1,2600/speed);this.glide={vx:vx*k,vy:vy*k};}}
  stopCamera(){this.pan={x:0,y:0};this.userZoom=1;this.glide=null;this.anchor=null;this.follow=null;}
  moveCamera(dt){
    if(this.held||this.anchor)return;
    const l=this.panLimits(),x=Math.max(-l.x,Math.min(l.x,this.pan.x)),y=Math.max(-l.y,Math.min(l.y,this.pan.y)),out=x!==this.pan.x||y!==this.pan.y;
    if(this.glide){
      const g=this.glide,slow=Math.exp(-dt*(out?16:4.2));this.pan.x+=g.vx*dt;this.pan.y+=g.vy*dt;g.vx*=slow;g.vy*=slow;
      if(Math.hypot(g.vx,g.vy)<8)this.glide=null;
    }
    if(out){const back=this.reduced?1:Math.min(1,dt*7);this.pan.x+=(x-this.pan.x)*back;this.pan.y+=(y-this.pan.y)*back;}
  }
  focusTile(tile,seconds=9){if(!tile)return;this.focus={x:tile.x,y:tile.y,remaining:seconds};this.stopCamera();}
  recenter(){this.focus=null;this.flight=null;this.stopCamera();}
  flyTo(points,duration,{dip=.35,hold=true}={}){this.focus=null;this.stopCamera();this.flight={points:[{x:this.center.x,y:this.center.y,zoom:this.zoom},...points],start:null,duration,dip,hold};}
  // Glide in close to one place for a few seconds; afterwards the camera eases back to the whole island.
  dive(x,y,seconds=6){const p=this.p(x,y);this.flyTo([{x:p.x,y:p.y-24,zoom:this.width<600?1.9:2.35}],2.8,{dip:0,hold:true});this.flight.release=seconds;}
  // A short sightseeing flight from one side of the island to the other, then back to the usual view.
  sweep(seconds=6){
    const land=this.sim.land;if(land.length<4)return;const pts=land.map(t=>this.p(t.x,t.y));const left=pts.reduce((a,b)=>b.x<a.x?b:a),right=pts.reduce((a,b)=>b.x>a.x?b:a),mid=this.p(0,0);
    this.flyTo([{x:left.x+60,y:left.y-20,zoom:1.45},{x:mid.x,y:mid.y-20,zoom:1.25},{x:right.x-60,y:right.y-20,zoom:1.45}],seconds,{dip:.2,hold:false});
  }
  ripple(x,y){this.ripples.push({x,y,time:this.time});}
  addEffect(effect){if(!effect||!Number.isFinite(effect.x)||!Number.isFinite(effect.y))return;this.effects.push({...effect,label:effect.label||effect.title||'',elapsed:0});if(this.effects.length>18){const i=this.effects.reduce((n,e,k,a)=>(e.priority||0)<(a[n].priority||0)?k:n,0);this.effects.splice(i,1);}}
  reserveLabel(x,y,w,h){
    this.labelBoxes||=[];if(this.labelBoxes.length>=3||w>this.width-20||h>this.height-170)return null;
    x=Math.max(10,Math.min(this.width-w-10,x-w/2));
    for(const shift of [0,-h-10,h+10,-2*h-20,2*h+20]){
      const top=Math.max(64,Math.min(this.height-110-h,y+shift));
      // Whole pixels keep the label text crisp.
      const box={x:Math.round(x),y:Math.round(top),w,h};
      const obstacles=[...this.labelBoxes,{x:14,y:55,w:this.width<600?130:185,h:this.width<600?155:180}];
      if(obstacles.some(b=>x<b.x+b.w+8&&x+w+8>b.x&&top<b.y+b.h+8&&top+h+8>b.y))continue;
      this.labelBoxes.push(box);return box;
    }return null;
  }
  poly(points,fill,stroke=null,width=1){
    const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  line(points,color,width=1){const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  ellipse(x,y,rx,ry,color){const c=this.ctx;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=color;c.fill();}
  rect(x,y,w,h,color){this.ctx.fillStyle=color;this.ctx.fillRect(x,y,w,h);}
  diamond(x,y,w,h,color,stroke=null){this.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],color,stroke,.5);}
  draw(now){
    this.labelBoxes=[];this.litWindows=[];this.litLamps=[];this.litLava=[];this.lightBlockers=[];
    // Daylight follows the wall clock, so a slow frame rate never stretches the day.
    const clockDt=Math.max(0,Math.min(.5,(now-this.lastFrame)/1000||.016));
    const dt=Math.max(0,Math.min(.08,(now-this.lastFrame)/1000||.016));this.lastFrame=now;
    if(!this.reduced) this.time+=dt;
    if(!this.paused)this.dayClock+=clockDt*Math.min(4,Math.max(1,this.daySpeed||1));
    this.light=this.farewell?farewellLight(this):centuryLight(this,daylightAt(this.dayClock,this.dayNight!==false),dt);
    if(!this.reduced && !this.paused)this.activityTime+=dt*Math.min(5,Math.max(.5,this.activityRate));
    if(!this.reduced && !this.paused && this.sim.power>0 && !this.sim.storm)this.wheelTime+=dt*Math.min(3,Math.max(.5,this.activityRate));
    for(const effect of this.effects)effect.elapsed+=dt;
    this.effects=this.effects.filter(e=>e.elapsed<4.8);
    const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);
    c.clearRect(0,0,this.width,this.height);
    const land=[...this.sim.tiles.values()].filter(t=>t.kind!=='water'||t.building);
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const t of land){const p=this.p(t.x,t.y);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y-Math.max(52,t.landform?(t.relief||55)*1.9:0));maxY=Math.max(maxY,p.y+25);}
    const mobile=this.width<600;
    const availW=this.width*(mobile?.85:.66), availH=this.height*.65;
    // A young island stays close by; only one that has grown far into the sea is shown from a little further away.
    const nearest=mobile?.74:.86-.1*Math.min(1,Math.max(0,(maxX-minX-840)/420));
    let target=Math.max(nearest,Math.min(mobile?1.08:1.55,availW/(maxX-minX+80),availH/(maxY-minY+75)));
    // The usual view, whatever the camera is following: the far islands take their place by it.
    const grownUp=Math.min(1,Math.max(0,(this.sim.year-1)/350));this.wide={zoom:Math.max(target,mix(mobile?1.3:1.5,target,grownUp)),grown:grownUp};
    // The rare finale moves gently into the engineered city as the last basins disappear.
    if(this.sim.obsessed && this.sim.config.rareEndings && this.sim.config.maxTiles>=600 && this.sim.land.length>500){
      const close=Math.min(1,(this.sim.land.length-500)/95);
      target=mix(target,mobile?1.3:2.1,close);
    }
    // The story starts close to the first home and the first residents, then widens as the island grows.
    const early=this.focus||cinemaVisible(this.sim)?1:Math.min(1,Math.max(0,(this.sim.year-1)/350));
    if(!this.focus)target=Math.max(target,mix(mobile?1.3:1.5,target,early));
    if(this.flight||cinemaVisible(this.sim))this.follow=null;
    const led=this.followed(dt);if(led)target=mobile?1.75:2.2;
    if(cinemaVisible(this.sim)){this.focus=null;target=mobile?.72:.9;}
    if(this.focus){this.focus.remaining-=dt;if(this.focus.remaining<=0)this.focus=null;}
    if(this.focus)target=this.focus.zoom?this.focus.zoom*(mobile?.85:1):mobile?1.65:2.05;
    this.fitZoom=target;
    const desiredZoom=mix(this.zoom,target*this.userZoom,Math.min(1,dt*(this.userZoom!==1||this.anchor?8:2)));
    // Your own zoom (pinch, wheel, buttons) follows quickly; the automatic framing glides.
    const step=this.userZoom!==1?.18:.065;this.zoom+=Math.max(-step,Math.min(step,desiredZoom-this.zoom));
    const focusPoint=led?{x:led.x,y:led.y+18}:this.focus?this.p(this.focus.x,this.focus.y):null,glide=Math.min(1,dt*(led?2.6:.9));
    const home=this.p(-1,1);
    this.center.x=mix(this.center.x,focusPoint?focusPoint.x:mix(home.x,(minX+maxX)/2,early),glide);
    this.center.y=mix(this.center.y,focusPoint?focusPoint.y-24:mix(home.y-10,(minY+maxY)/2+15,early),glide);
    // A camera flight overrides the usual framing: an eased path through waypoints with a gentle zoom-out in the middle.
    if(this.flight){
      const f=this.flight;f.start??=now;const u=this.reduced?1:Math.min(1,(now-f.start)/1000/f.duration),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      const seg=(f.points.length-1)*e,i=Math.min(f.points.length-2,Math.floor(seg)),k=seg-i,a=f.points[i],b=f.points[i+1];
      this.center.x=a.x+(b.x-a.x)*k;this.center.y=a.y+(b.y-a.y)*k;this.zoom=Math.max(.5,a.zoom+(b.zoom-a.zoom)*k-f.dip*Math.sin(Math.PI*u));
      if(u>=1&&!f.hold)this.flight=null;
      if(f.release&&now-f.start>(f.duration+f.release)*1000)this.flight=null;
    }
    steerFarewell(this,clockDt);
    const quake=this.reduced?0:this.effects.filter(e=>e.type==='rumble'&&e.elapsed<1).reduce((s,e)=>s+Math.sin(e.elapsed*55)*(1-e.elapsed)*3,0);
    this.moveCamera(dt);
    const baseX=this.width*(mobile?.54:.55)-this.center.x*this.zoom,baseY=this.height*(cinemaVisible(this.sim)?.62:mobile?.54:.52)-this.center.y*this.zoom;
    if(this.anchor){
      const a=this.anchor;this.pan={x:a.sx-a.x*this.zoom-baseX,y:a.sy-a.y*this.zoom-baseY};
      if(!this.held&&Math.abs(target*this.userZoom-this.zoom)<.004)this.anchor=null;
    }
    this.origin={x:baseX+this.pan.x+quake,y:baseY+this.pan.y};
    // Zoomed out, people are drawn a good deal larger than life, so you can tell them apart; up close they shrink back.
    this.lifeScale=Math.max(.95,Math.min(1.2,1.12/this.zoom));
    if(this.farewell)this.lifeScale=1.3;
    advanceWind(this,dt);
    if(!this.cutout){this.drawWater();drawNightSky(this);}
    c.save();c.translate(this.origin.x,this.origin.y);c.scale(this.zoom,this.zoom);
    let coastTop=Infinity,coastBottom=-Infinity;for(const t of land){const {y}=this.p(t.x,t.y);coastTop=Math.min(coastTop,y);coastBottom=Math.max(coastBottom,y);}
    this.outline={left:minX,right:maxX,top:coastTop,bottom:coastBottom,peak:minY};if(this.farewell)drawFarewellIsle(this);else{drawFarIsle(this);drawNeighbour(this);}drawIslets(this);
    const sorted=land.sort((a,b)=>a.x+a.y-b.x-b.y||a.x-b.x);
    this.visibleTiles=sorted;
    const kept=this.kept;if(kept.on)kept.begin(now);
    advanceRisings(this);
    this.drawTerrain(sorted,{minX,maxX,minY,maxY});if(!this.interacting&&!seaFrozen(this))drawSurf(this);drawWindyGrass(this);drawWaveFront(this);
    if(!this.interacting||this.width>=700)drawLongShadows(this);
    if(this.focus){const p=this.p(this.focus.x,this.focus.y);this.diamond(p.x,p.y-2,31,15,'#ead98c25','#c2ac6b');}
    this.scene=[];
    for(const t of sorted){
      // What stands outside the picture is not drawn at all.
      if(kept.on&&!kept.inView(t))continue;
      const p=this.p(t.x,t.y),depth=p.y+(t.landform?10:['tree','original-tree'].includes(t.building)?0:5);
      if(t.yardOf&&!t.building&&this.sim.tile(t.yardOf.x,t.yardOf.y)?.building===t.yardOf.type)this.scene.push({depth:depth-1,draw:()=>{if(!kept.yard(t))this.delightYard(t);}});
      else if(t.kind==='land'&&!t.building&&!t.buildSite&&!t.landform&&!t.road&&t.reservedFor!=='square'&&t.reservedFor!=='bridge-approach'&&!t.foundingHome&&hash(t.x*5+1,t.y*3-2)<.24&&!flairTaken(this,t))this.scene.push({depth:depth-2,draw:()=>{if(!kept.meadow(t,hash(t.y*3,t.x*7)))this.meadowTree(t);}});
      if(t.treasure&&this.sim.year-t.treasure.year<40)this.scene.push({depth:depth+1,draw:()=>this.treasureChest(t)});
      if(t.building==='farm'&&isPasture(t)&&!t.fire&&!t.buildSite)this.scene.push({depth:depth+6,draw:()=>this.pastureFront(t)});
      else if(t.building==='farm'&&!t.fire&&!t.buildSite)this.scene.push({depth:p.y-11.9,draw:()=>drawWindyField(this,t)});
      // A field lies flat: whoever walks along its far side stays in front of it.
      if(t.landform||t.building||t.buildSite)this.scene.push({depth:t.building==='farm'&&!t.buildSite?p.y-12:depth,draw:()=>{if(t.landform)this.drawLandform(t);if(t.building&&!drawRisen(this,t,p,()=>this.drawBuilding(t))&&!kept.building(t))this.drawBuilding(t);if(t.buildSite)this.drawBuildingSite(t);}});
    }
    // Only the land itself, on a see-through sheet: the island as it looks from the next one over.
    if(this.cutout){this.scene.sort((a,b)=>a.depth-b.depth);for(const item of this.scene)item.draw();this.scene=null;c.restore();return;}
    // On small screens, zooming or dragging lets the decoration wait; desktop keeps the people and animals in view.
    if(!this.interacting){this.drawWorkers();whileQuiet(this,()=>drawBustle(this,(x,y,id,right)=>inSight(this,{x,y})&&drawFolk(this,x,y,id,this.figureAt(id),right,false)));drawPranks(this);drawWashing(this);drawCoastExtras(this);}
    if(!this.interacting){drawFlair(this);if(!this.farewell){drawRegulars(this);whileQuiet(this,()=>drawTogether(this));drawAntics(this);}}
    drawInterventionFx(this);
    drawAnimals(this);drawBookBoats(this);if(!this.interacting)drawSeasonal(this);drawFestive(this);
    drawOverseas(this);drawFamous(this);drawMedieval(this);drawCenturies(this);if(!this.farewell)drawCrowd(this);drawWave(this);drawHazards(this);this.giftMarkers();
    if(!this.interacting)whileQuiet(this,()=>this.drawVisitors());drawLifeWorld(this);if(this.farewell)drawFarewellFolk(this);
    drawQuiet(this);
    if(seaFrozen(this))restFleet(this);else drawFleet(this,swellAt);
    this.scene.sort((a,b)=>a.depth-b.depth);
    for(const item of this.scene)item.draw();
    this.scene=null;
    if(this.showHistory)this.drawCoastOverlay();
    if(!this.interacting)drawGusts(this);
    this.drawWorldEffects();drawReactions(this);this.drawFollowed();
    if(this.hover){
      for(const t of land){const distance=Math.abs(t.x-this.hover.x)+Math.abs(t.y-this.hover.y);if(distance<=(['rain','rumble'].includes(this.mode)?2:0)){const p=this.p(t.x,t.y);this.diamond(p.x,p.y-1,23,11.5,this.mode==='rumble'?'#d39a6c22':'#ffffff22',this.mode==='rain'?'#e9f4e8aa':'#f9f9dbaa');}}
    }
    if(!this.interacting&&!seaFrozen(this))drawSeaLife(this);
    drawBottle(this);
    if(!this.interacting)drawMorningMist(this);
    c.restore();
    if(!this.interacting){this.drawCloudShadows();this.drawClouds();this.drawBirds();}
    this.drawRipples();
    if(this.sim.storm)this.drawRain();
    drawWeather(this);
    drawSummerSun(this);
    drawDaylight(this,this.light);
    drawNightLife(this);drawCenturySky(this);
    drawFestivities(this);drawIdleEvent(this);if(this.farewell)drawFarewellSky(this);
    // The lit room comes after the evening light, so you can always see what goes on inside.
    if(this.peek){c.save();c.translate(this.origin.x,this.origin.y);c.scale(this.zoom,this.zoom);drawPeek(this);c.restore();}
    // A photo shows the island and nothing that talks, asks or points.
    if(!this.quiet&&!this.posing&&!this.farewell)this.drawEffectLabels();
    this.trackLandmarkReveals(now);
    if(!this.quiet&&!this.posing&&!this.farewell&&!cinemaVisible(this.sim))this.drawGiftLabels();
    if(!this.quiet&&!this.posing&&!cinemaVisible(this.sim)){this.drawLandmarkLabels(now);const mail=bottlePoint(this);if(mail)this.landmarkLabel('POST VOOR JOU',this.origin.x+mail.x*this.zoom,this.origin.y+(mail.y-13)*this.zoom-14);}
    if(!this.farewell&&!this.posing){drawComicBubbles(this);this.drawWishResident();if(!cinemaVisible(this.sim))drawEdges(this);}
  }
  // Everything that lies flat: shallow water, beaches, ground, river and roads. The waves move, so they are drawn
  // live between the two kept pictures; the ground then covers them where the land is in front.
  drawTerrain(sorted,{minX,maxX,minY,maxY}){
    const kept=this.kept,isle=this.sim.islets?.linked!=null?this.sim.islets.list[this.sim.islets.linked]:null,far=isle&&this.p(isle.x,isle.y);
    const ice=seaFrozen(this)?36:0,bounds={x0:Math.min(minX,far?far.x:minX)-95-ice,x1:Math.max(maxX,far?far.x:maxX)+95+ice,y0:Math.min(minY,far?far.y:minY)-55-ice,y1:Math.max(maxY,far?far.y:maxY)+55+ice};
    const signature=kept.on?kept.groundSignature():'';
    if(kept.on&&(this.coastSignature!==signature||this.coastSim!==this.sim)){this.coastSignature=signature;this.coastSim=this.sim;this.coastTiles=sorted.filter(t=>onShore(this.sim,t));}
    const shore=()=>{this.drawShallows();for(const t of this.coastTiles)this.drawShore(t,'sand');};
    const ground=()=>{
      for(const t of this.coastTiles)this.drawShore(t,'dunes');
      this.drawFlatLand(sorted);
      for(const t of this.coastTiles)drawReeds(this,t);
    };
    if(kept.on&&kept.layer('shore',signature,bounds,shore)){
      if(!seaFrozen(this))for(const t of this.coastTiles)if(kept.inView(t))this.drawShore(t,'waves');
      if(!kept.layer('ground',signature,bounds,ground))ground();
      return;
    }
    this.drawShallows();
    // Waterline rings softly break up the tile silhouette.
    for(const t of sorted)if(t.kind==='land')this.drawShore(t);
    this.drawFlatLand(sorted);
  }
  drawShallows(){
    // Shore water is derived from current geography, so the coast follows every project.
    drawShallowWater(this);if(seaFrozen(this))drawSeaIce(this);
    drawCauseway(this);
  }
  drawFlatLand(sorted){
    for(const t of sorted)this.drawGround(t);
    this.drawRiver();
    this.drawMoat();
    this.drawHeritage();
    this.drawRoads(sorted);
    this.drawRiverBridges();
    for(const t of sorted)this.drawDetails(t);
  }
  // Something that moves inside a drawing that may be kept: painted now, or handed over to be painted every frame.
  live(draw){if(this.capturing)this.capturing.live.push({draw,m:this.ctx.getTransform()});else draw();}
  // Later at night more lights go out.
  lateHours(){return lateHoursAt(this.light.phase);}
  // A question mark floats over every open wish; in Help mode the asking resident stands beside it.
  wishResidentPoint(){
    // The preference and dismiss button silence the text cloud, never an active map marker.
    const wish=this.sim.wishes?.active;if(!wish||this.sim.ending)return null;
    const ground=this.point(wish.x,wish.y),tile=this.sim.tile(wish.x,wish.y);
    const heights={tower:92,palace:140,'royal-palace':160,manor:80,church:95,cathedral:105,lighthouse:85,'original-tree':75,forest:40,house:48,townhouse:62,hut:38};
    const height=tile?.landform?(tile.relief||55)*1.9:heights[tile?.building]||22;
    const rawX=ground.x,rawY=ground.y-Math.max(30,height+12)*this.zoom;
    const bottom=Math.max(100,this.height-105),x=Math.max(34,Math.min(this.width-34,rawX));
    let y=Math.max(90,Math.min(bottom,rawY));
    if(x<(this.width<600?150:210)&&y<(this.width<600?200:230))y=Math.min(bottom,this.width<600?210:240);
    return {x,y,ground,wish,radius:12,edge:x!==rawX||y!==rawY};
  }
  // The resident under the pointer, if any. People are small, so a near miss counts too.
  pickWalker(sx,sy,reach=11){
    let best=null,near=Math.max(reach,7*this.zoom);
    for(let i=0,count=this.walkerCount();i<count;i++){
      const p=this.sampleWalker(i);if(!p||!Number.isFinite(p.x)||p.alpha<.5||this.indoors(i))continue;
      const d=Math.hypot(this.origin.x+p.x*this.zoom-sx,this.origin.y+(p.y-5*(this.lifeScale||1))*this.zoom-sy);if(d<near){near=d;best=i;}
    }
    return best;
  }
  // It stays an island: even a big village has only a handful of people out and about.
  walkerCount(){return Math.max(4,Math.min(14,Math.round(2+Math.sqrt(Math.max(0,this.sim.population))*.45)));}
  followWalker(index){this.stopCamera();this.focus=null;this.flight=null;this.follow={index,lost:0};}
  // Where the followed resident is now. Indoors the camera waits at the door.
  followed(dt){
    const f=this.follow;if(!f)return null;
    const p=this.sampleWalker(f.index);f.step=p;
    if(p&&Number.isFinite(p.x)){f.x=p.x;f.y=p.y;f.lost=0;}
    else if(p?.stage==='inside')f.lost=0;
    else if((f.lost+=dt)>4){this.follow=null;return null;}
    return Number.isFinite(f.x)?f:null;
  }
  drawFollowed(){
    const f=this.follow;if(!f||!Number.isFinite(f.x)||f.step?.stage==='inside')return;
    const bob=this.reduced?0:Math.sin(this.time*3)*1.2,y=f.y-17*(this.lifeScale||1)-bob;
    this.poly([[f.x-3,y-4],[f.x+3,y-4],[f.x,y]],'#fffdf2','#7c8a5c',.5);
  }
  pickWishResident(x,y){const p=this.wishResidentPoint();return !!p&&Math.hypot(x-p.x,y-p.y)<=22;}
  drawWishResident(){
    const p=this.wishResidentPoint();if(!p||this.posing)return;
    const c=this.ctx,bob=this.reduced||p.edge?0:Math.sin(this.time*2.2)*1.3;
    if(this.mode==='help'&&!p.edge){c.save();c.translate(p.ground.x+16*this.zoom,p.ground.y+8*this.zoom);c.scale(this.zoom,this.zoom);this.ellipse(0,0,7,3,'#8c9e6e44');this.person(0,0,'#a37b5f',0);c.restore();}
    c.save();c.translate(p.x,p.y+bob);
    if(p.edge){
      const dx=p.ground.x-p.x,dy=p.ground.y-p.y,length=Math.hypot(dx,dy)||1,nx=dx/length,ny=dy/length;
      this.poly([[nx*21,ny*21],[nx*14-ny*3,ny*14+nx*3],[nx*14+ny*3,ny*14-nx*3]],'#a48742');
    }else this.line([[0,13],[0,20]],'#a08e63',1.2);
    c.shadowColor='rgba(48,57,35,.23)';c.shadowBlur=5;c.shadowOffsetY=1;
    this.ellipse(0,0,p.radius+2,p.radius+2,'#fffff3');
    c.shadowBlur=0;c.shadowOffsetY=0;this.ellipse(0,0,p.radius,p.radius,'#fbf1d0');
    c.strokeStyle='#aa873e';c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,p.radius,p.radius,0,0,TAU);c.stroke();
    c.fillStyle='#72551e';c.font='bold 17px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,.8);c.restore();
  }
  enqueueActor(depth,draw){if(this.scene)this.scene.push({depth,draw});else draw();}
  streetPoint(tile){const p=this.p(tile.x,tile.y);return{x:p.x,y:p.y+11.5};}
  streetPosition(a,b,t,lane=0){
    const p=this.streetPoint(a),q=this.streetPoint(b),dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1;
    const crossing=this.riverCrossings?.get([key(a.x,a.y),key(b.x,b.y)].sort().join('|'));
    const u=crossing?((key(a.x,a.y)===crossing.from?t:1-t)-crossing.t)*len/crossing.halfSpan:2;
    const lift=this.bridgeLift(a,b,t)+(Math.abs(u)<1?3*(1-u*u):0);
    return{x:mix(p.x,q.x,t)-dy/len*lane,y:mix(p.y,q.y,t)+dx/len*lane-lift};
  }
  entrancePoint(tile){const p=this.p(tile.x,tile.y);return{x:p.x-5,y:p.y};}
  walkingPoint(tile){return tile.road||tile.building||tile.buildSite?this.streetPoint(tile):this.p(tile.x,tile.y);}
  bridgeLift(a,b,t){
    const bridge=a?.building==='bridge'?a:b?.building==='bridge'?b:null;if(!bridge)return 0;
    const u=Math.max(0,Math.min(1,a?.building==='bridge'?1-t:t));
    return 5*u*(2-u);
  }
  walkingPosition(a,b,t,lane=0){
    const lift=this.bridgeLift(a,b,t);
    if(a.roadLinks?.includes(key(b.x,b.y))||a.building==='bridge'||b.building==='bridge')return this.streetPosition(a,b,t,lane);
    const p=this.walkingPoint(a),q=this.walkingPoint(b);
    return{x:mix(p.x,q.x,t),y:mix(p.y,q.y,t)-lift};
  }
  walkerTrip(index,time){
    if(this.walkerSim!==this.sim){this.walkerSim=this.sim;this.walkerTrips=new Map();}
    const routes=this.sim.journeys?.length?this.sim.journeys.map(j=>j.route):this.sim.routes;
    if(!routes?.length)return null;
    const clock=time*.9;
    let trip=this.walkerTrips.get(index);
    if(trip&&time<trip.lastTime)trip=null;
    if(!trip||clock>=trip.start+trip.cycle){
      // Keep a resident on the same trip while the town grows and reorders its destinations.
      const count=this.walkerCount();
      // Back on their own doorstep they pick another place to go, so a handful of people still sees the whole island.
      const turn=trip?trip.turn+1:0,own=trip?routes.filter(r=>r[0]===trip.route[0]):[];
      const route=own.length?own[Math.floor(hash(index+turn*7,turn+31)*own.length)]:routes[Math.floor(index*routes.length/count)%routes.length];
      if(!route||route.length<2)return null;
      // Everybody has their own pace, and keeps it until the trip is done.
      const pace=paceOf(this.figureAt(index)),cycle=((route.length-1)*2+6.2)/pace;
      const phase=trip?((clock-trip.start)%trip.cycle)%cycle:hash(index,79)*cycle;
      trip={route:route.slice(),cycle,pace,turn,start:clock-phase,lastTime:time};
      this.walkerTrips.set(index,trip);
    }
    trip.lastTime=time;
    return {route:trip.route,phase:(clock-trip.start)*trip.pace};
  }
  sampleWalker(index,time=this.activityTime){
    const trip=this.walkerTrip(index,this.reduced?0:time);if(!trip)return null;
    const {route,phase}=trip,steps=route.length-1,doorTime=1.6,insideTime=3;
    const target=this.sim.tiles.get(route.at(-1));if(!target||target.kind!=='land'||target.river&&!target.riverBridge)return null;
    const street=this.walkingPoint(target),door=this.entrancePoint(target);
    // Nobody wanders onto a building site: the builders have it to themselves.
    if(target.buildSite&&phase>=steps)return null;
    const outdoors=!target.building||['forest','beach','park','garden','farm','bonfire','campfire','playground','royal-garden','palace-square','town-square','campus-square'].includes(target.building);
    if(outdoors&&phase>=steps&&phase<steps+doorTime*2+insideTime)return{...street,stage:'visiting',alpha:1,target};
    if(phase>=steps&&phase<steps+doorTime){const t=(phase-steps)/doorTime;return{x:mix(street.x,door.x,t),y:mix(street.y,door.y,t),stage:'entering',alpha:1-Math.max(0,(t-.6)/.4),target};}
    if(phase>=steps+doorTime&&phase<steps+doorTime+insideTime)return{stage:'inside',target};
    if(phase>=steps+doorTime+insideTime&&phase<steps+doorTime*2+insideTime){const t=(phase-steps-doorTime-insideTime)/doorTime;return{x:mix(door.x,street.x,t),y:mix(door.y,street.y,t),stage:'leaving',alpha:Math.min(1,t/.4),target};}
    const distance=phase<steps?phase:steps-(phase-steps-doorTime*2-insideTime);
    const segment=Math.min(steps-1,Math.max(0,Math.floor(distance))),a=this.sim.tiles.get(route[segment]),b=this.sim.tiles.get(route[segment+1]);
    const passable=t=>t&&(!t.river||t.riverBridge)&&(t.kind==='land'||t.kind==='water'&&t.building==='bridge');
    if(!passable(a)||!passable(b)||a.buildSite||b.buildSite)return null;
    const road=a.roadLinks?.includes(key(b.x,b.y));
    return{...this.walkingPosition(a,b,distance-segment,(hash(index,9)-.5)*1.8),stage:road?'road':'walking',alpha:1,a,b,t:distance-segment,target};
  }
  drawLandform(tile){
    // Mountains stand tall above the city: bigger than a tile, and a little taller as the skyline rises.
    const p=this.p(tile.x,tile.y),c=this.ctx,grow=tile.landform==='hill'?1.15:1.45+Math.min(.35,this.sim.year/6000),h=(tile.relief||55)*(tile.landform==='hill'?1:1.1);c.save();c.translate(p.x,p.y-2);c.scale(grow,grow);
    this.ellipse(9,3,31,10,'#697c5020');if((this.light?.darkness||0)>.05)this.recordPeak(h);
    if(tile.landform==='hill'){
      this.poly([[-27,2],[-18,-h*.55],[-4,-h],[7,-h*.75],[25,-3],[7,9]],'#8da575');
      this.poly([[-4,-h],[7,-h*.75],[25,-3],[7,9],[2,-5]],'#a6b784');
      this.line([[-20,0],[-9,-7],[5,-10],[16,-4]],'#c5c69a66',1);
      this.line([[-13,-8],[-4,-17],[4,-15]],'#c5c69a55',.8);
      if(this.light.winter>0)this.poly([[-4,-h],[7,-h*.75],[3,-h*.62],[-3,-h*.7],[-11,-h*.72]],`rgba(246,248,249,${(this.light.winter*.85).toFixed(3)})`);
    }else if(tile.landform==='mountain'){
      this.poly([[-30,2],[-8,-h],[4,-h*.78],[30,0],[7,10]],'#9aab97');
      this.poly([[-8,-h],[4,-h*.78],[30,0],[7,10],[-2,-h*.43]],'#bac0a6');
      this.poly([[-8,-h],[-17,-h*.6],[-9,-h*.67],[-6,-h*.51],[-1,-h*.67],[8,-h*.54],[4,-h*.78]],'#ecead4');
      // A soft ridge from the summit and a few gullies, instead of hard lines.
      this.line([[-8,-h*.86],[-2,-h*.43],[7,10]],'rgba(255,255,250,.18)',1.2);
      for(const [x0,y0,x1,y1] of [[-14,-h*.5,-17,-h*.22],[-9,-h*.45,-10,-h*.15],[10,-h*.42,15,-h*.16]])this.line([[x0,y0],[x1,y1]],'rgba(70,90,72,.16)',1);
    }else{
      // A real volcano: a steep cone of dark lava rock with a ragged crater, glowing inside, and a plume of smoke.
      const active=this.sim.volcanoActiveUntil>this.sim.year,t=this.reduced?0:this.time,glow=active?.85+Math.sin(t*3)*.15:.35;
      this.poly([[-36,3],[-22,-h*.34],[-11,-h+5],[-6,-h+1],[-1,-h+3],[4,-h],[10,-h+4],[21,-h*.38],[36,1],[10,12]],'#6b5f58');
      this.poly([[4,-h],[10,-h+4],[21,-h*.38],[36,1],[10,12],[1,-h*.32]],'#86776a');
      for(const [a,b] of [[[-7,-h+4],[-17,-h*.35]],[[-2,-h+5],[-5,-h*.3]],[[7,-h+5],[13,-h*.32]],[[11,-h+6],[24,-h*.2]]])this.line([a,b],'#564a44',1);
      this.poly([[-36,3],[-27,-5],[-16,-2],[-6,-6],[6,-3],[18,-7],[30,-4],[36,1],[10,12]],'#8aa070');
      this.poly([[-36,3],[-24,-1],[-12,1],[0,-1],[10,12]],'#7a9262');
      this.ellipse(0,-h+3,9.5,3.4,'#3f3530');this.ellipse(0,-h+3.6,6.4,2.1,`rgba(255,${active?120:90},50,${glow.toFixed(3)})`);
      // Lava traces down the flanks: faint and dark when quiet, bright flows when it erupts.
      this.lavaLight(0,-h+3.6,active?1.6:.9);
      // Lava flows: a ribbon that widens as it runs down, with a dark crust, glowing lava and a bright core.
      // Quiet, only a short trickle glows below the crater; in an eruption the flows reach the foot.
      const flows=[[[2,-h+5],[6,-h*.72],[3,-h*.5],[12,-h*.22],[16,-h*.06],[19,4]],[[-3,-h+5],[-8,-h*.66],[-6,-h*.42],[-14,-h*.15],[-19,1]]];
      // Quiet: the old flows lie cooled all the way down, with only a short glowing trickle at the top.
      if(!active)for(const full of flows){const left=[],right=[];full.forEach(([x,y],i)=>{const w=.8+i*.35;left.push([x-w,y]);right.push([x+w,y+.4]);});this.poly([...left,...right.reverse()],'rgba(60,40,34,.55)');}
      for(const [n,full] of flows.entries()){
        const path=active?full:full.slice(0,n?2:3);if(path.length<2)continue;
        const ribbon=(w0,w1)=>{const left=[],right=[];path.forEach(([x,y],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*i/(path.length-1);left.push([x-dy/len*w,y+dx/len*w*.6]);right.push([x+dy/len*w,y-dx/len*w*.6]);});return[...left,...right.reverse()];};
        this.poly(ribbon(active?1.3:.9,active?2.8:1.5),'#4a2a22');
        this.poly(ribbon(active?.85:.55,active?2:1),active?'#d6502a':'#b24a2a');
        this.poly(ribbon(active?.3:.2,active?.9:.45),active?'#ffc24a':'#f08a3a');
        // Glowing clots slide down the stream.
        for(let k=0;k<(active?4:2);k++){const f=((t*(active?.25:.12))+k/(active?4:2)+n*.3)%1,seg=f*(path.length-1),i=Math.min(path.length-2,Math.floor(seg)),u=seg-i,x=path[i][0]+(path[i+1][0]-path[i][0])*u,y=path[i][1]+(path[i+1][1]-path[i][1])*u;this.ellipse(x,y,active?1.1:.7,active?.8:.5,'#fff0b0');if(active||k===0)this.lavaLight(x,y,active?.6:.35);}
      }
      if(active){const c=this.ctx;c.save();c.globalCompositeOperation='lighter';this.ellipse(0,-h+2,18,9,'rgba(255,120,60,.18)');c.restore();for(let i=0;i<4;i++){const f=(t*.9+i*.25)%1;this.ellipse(-3+i*2+Math.sin(i+t)*4,-h-f*16,1.2,1.2,`rgba(255,${150+i*20},80,${(1-f).toFixed(3)})`);}}
      for(let i=0;i<(active?7:3);i++){const f=(t*(active?.32:.1)+i*.17)%1,sh=active?92:150;this.ellipse(-2+f*16+Math.sin(f*5+i)*3,-h-3-f*(active?48:22),3+f*(active?13:6),2.4+f*(active?8:4),`rgba(${sh},${sh-4},${sh-10},${((1-f)*(active?.7:.3)).toFixed(3)})`);}
    }
    this.ellipse(-21,4,4,2,'#a7ae8a');this.ellipse(18,6,3,1.7,'#b5b896');c.restore();
  }
  // A river, not a canal: a smooth meandering line that starts at a spring below the mountain and widens towards the sea, with sandy banks, reeds and stones.
  drawRiver(){
    const river=this.sim.river;if(!river?.tiles?.length){this.riverCrossings=new Map();return;}
    this.drawRiverArm({...river,tiles:river.mainTiles||river.tiles},false);
    for(const arm of river.branches||[])this.drawRiverArm(arm,true);
  }
  drawRiverArm(river,append){
    const c=this.ctx,seed=(this.sim.seed%97)*.7,tiles=river.tiles.map(k=>k.split(',').map(Number));
    const pts=tiles.map(([x,y])=>this.p(x,y));
    if(river.sea){const q=this.p(river.sea.x,river.sea.y),last=pts.at(-1);pts.push({x:(last.x+q.x)/2,y:(last.y+q.y)/2+4});}
    // Bend the line sideways along its course.
    const bent=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=(b.y-a.y)*2,len=Math.hypot(dx,dy)||1,sway=i===0||i===pts.length-1?0:Math.sin(i*1.35+seed)*7;return{x:p.x-dy/len*sway,y:p.y+dx/len*sway*.5};});
    // Remember where the water really runs, so footbridges sit on it.
    this.prepareRiverCrossings(bent,append);
    const n=bent.length,stroke=(width,color)=>{for(let i=0;i<n-1;i++){const a=bent[i],b=bent[i+1],m0=i?{x:(bent[i-1].x+a.x)/2,y:(bent[i-1].y+a.y)/2}:a,m1={x:(a.x+b.x)/2,y:(a.y+b.y)/2};c.beginPath();c.moveTo(m0.x,m0.y);c.quadraticCurveTo(a.x,a.y,m1.x,m1.y);if(i===n-2)c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width(i/(n-1));c.lineCap='round';c.lineJoin='round';c.stroke();}};
    // In a real winter it freezes over, wide enough for skaters.
    const ice=(this.light?.winter||0)>.6;if(!append)this.riverCourse={sim:this.sim,points:bent};
    stroke(u=>6+u*9,ice?'#e3e0d0':'#cdbd8e');stroke(u=>3+u*7+(ice?1.5:0),ice?'#c4dbe1':'#7fb2bd');stroke(u=>(ice?2.2:1.2)+u*(ice?5:2.4),ice?'#e4f0f2':'#a9d4dc');
    // A small spring and waterfall at the source.
    const src=bent[0];if(!append){this.ellipse(src.x,src.y,5,2.4,'#7fb2bd');this.line([[src.x-1,src.y-12],[src.x,src.y-1]],'#cfe8ec',1.4);this.line([[src.x+1.5,src.y-10],[src.x+1,src.y-1]],'#b5dde3',.9);}
    for(let i=1;i<n-1;i++){const p=bent[i],h=hash(i,tiles[0][0]);
      if(h<.45)for(let k=0;k<3;k++)this.line([[p.x+7+k*1.5,p.y+2],[p.x+6+k*1.8,p.y-4-k]],'#6f8f4f',.8);
      else if(h<.6){this.ellipse(p.x-8,p.y+2,1.8,1.1,'#a9a69a');this.ellipse(p.x-5,p.y+3,1.2,.8,'#bdb9ab');}
      if(!this.reduced&&!ice)this.live(()=>{const f=(this.time*.35+i*.37)%1,q=bent[i+1],at={x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f};if(!this.riverBridgeAt(at))this.ellipse(at.x,at.y,1.6,.5,'rgba(255,255,255,.65)');});}
  }
  prepareRiverCrossings(bent,append=false){
    const roads=[...this.sim.tiles.values()].filter(t=>t.road&&t.kind==='land');
    const signature=this.sim.seed+'|'+bent.map(p=>`${p.x},${p.y}`).join(';')+'|'+roads.map(t=>`${t.x},${t.y}:${(t.roadLinks||[]).join('/')}`).join(';');
    this.riverCrossingCache??=new Map();
    const merge=map=>{if(!append)this.riverCrossings=map;else this.riverCrossings=new Map([...this.riverCrossings,...map]);};
    if(this.riverCrossingCache.has(signature)){merge(this.riverCrossingCache.get(signature));return;}
    const crossings=new Map();
    // Sample the same quadratic curves used to paint the water, not the tile centres.
    const water=[];
    for(let i=0;i<bent.length-1;i++){
      const p=bent[i],q=bent[i+1],a=i?{x:(bent[i-1].x+p.x)/2,y:(bent[i-1].y+p.y)/2}:p;
      const b={x:(p.x+q.x)/2,y:(p.y+q.y)/2};
      for(let j=0;j<=8;j++){
        const u=j/8,v=1-u;water.push({x:v*v*a.x+2*v*u*p.x+u*u*b.x,y:v*v*a.y+2*v*u*p.y+u*u*b.y,width:6+9*i/(bent.length-1)});
      }
      if(i===bent.length-2)water.push({...q,width:15});
    }
    const cross=(a,b)=>a.x*b.y-a.y*b.x;
    for(const t of roads)for(const [dx,dy] of [[1,0],[0,1]]){
      const next=this.sim.tile(t.x+dx,t.y+dy);if(next?.kind!=='land'||!t.roadLinks?.includes(key(next.x,next.y)))continue;
      if(this.sim.river?.tiles?.length){const axis=dx===1?'x':'y',front=this.sim.tile(Math.min(t.x,next.x)+1,Math.min(t.y,next.y)+1);if(![t,next,front].some(n=>n?.riverBridge?.axis===axis))continue;}
      const a=this.streetPoint(t),b=this.streetPoint(next),r={x:b.x-a.x,y:b.y-a.y},length=Math.hypot(r.x,r.y);
      for(let i=1;i<water.length;i++){
        const p=water[i-1],q=water[i],s={x:q.x-p.x,y:q.y-p.y},den=cross(r,s);
        const sine=Math.abs(den)/(length*Math.hypot(s.x,s.y));if(!Number.isFinite(sine)||sine<.3)continue;
        const delta={x:p.x-a.x,y:p.y-a.y},u=cross(delta,s)/den,v=cross(delta,r)/den;
        if(u<0||u>1||v<0||v>1)continue;
        const halfSpan=Math.min(length*.8,Math.max(7,(q.width/2+1.5)/sine));
        const crossing={x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),from:key(t.x,t.y),t:u,halfSpan,length,alongX:dx===1,dx:r.x/length,dy:r.y/length};
        crossings.set([key(t.x,t.y),key(next.x,next.y)].sort().join('|'),crossing);break;
      }
    }
    if(this.riverCrossingCache.size>=4)this.riverCrossingCache.clear();this.riverCrossingCache.set(signature,crossings);merge(crossings);
  }
  riverBridgeAt(p){
    for(const b of this.riverCrossings?.values()||[])if(Math.abs((p.x-b.x)*b.dx+(p.y-b.y)*b.dy)<b.halfSpan&&Math.abs((p.x-b.x)*b.dy-(p.y-b.y)*b.dx)<6)return b;
    return null;
  }
  drawRiverBridges(){
    for(const b of this.riverCrossings?.values()||[]){
      this.ctx.save();this.ctx.translate(b.x,b.y);
      this.deck(b.alongX,b.halfSpan/Math.hypot(23,11.5),.22,3,['#b3a07a','#8d7c60','#8c795e']);
      this.ctx.restore();
    }
  }
  drawWater(){
    const c=this.ctx;
    // Flat, related pastel tones keep the sea consistent with the isometric terrain.
    c.fillStyle=this.sim.storm?'#bbcfc9':'#cbdedb';c.fillRect(0,0,this.width,this.height);
    if(!this.reduced)for(let i=0;i<26;i++){const tw=Math.sin(this.time*1.7+i*2.3);if(tw<.7)continue;const x=hash(i,41)*this.width,y=hash(i,43)*this.height;c.fillStyle=`rgba(255,255,250,${(tw-.7)*2})`;c.fillRect(x-2,y,4,.8);c.fillRect(x-.4,y-1.6,.8,4);}
    for(let i=0;i<(this.interacting?24:115);i++){
      const x=hash(i,2)*this.width+Math.sin(this.time*.13+i)*3;
      const y=(hash(i,8)*this.height+(this.seaFlow||0))%this.height;
      const w=6+hash(i,9)*14;
      const alpha=.2+Math.sin(this.time*.7+i)*.1;
      c.strokeStyle=`rgba(255,255,240,${alpha})`;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.3,y+2,x+w*.7,y-2,x+w,y);c.stroke();
      if(i%5===0){c.strokeStyle='#a4c4b227';c.beginPath();c.moveTo(x-2,y+5);c.lineTo(x+w*.6,y+5);c.stroke();}
    }
    // A quiet coordinate grid gives the sea a cartographic quality.
    c.strokeStyle='#8aaf9b0a';c.lineWidth=.6;
    for(let x=-this.height;x<this.width+this.height;x+=72){c.beginPath();c.moveTo(x,0);c.lineTo(x+this.height*2,this.height);c.stroke();c.beginPath();c.moveTo(x,0);c.lineTo(x-this.height*2,this.height);c.stroke();}
  }
  drawShore(t,part=null){
    const sand=!part||part==='sand',waves=!part||part==='waves',dunes=!part||part==='dunes';
    const p=this.p(t.x,t.y),c=this.ctx;
    const corners=[[0,-11.5],[23,0],[0,11.5],[-23,0]];
    const adj=[[t.x,t.y-1],[t.x+1,t.y],[t.x,t.y+1],[t.x-1,t.y]],worn=roundCorners(this.sim,t);
    for(let i=0;i<4;i++){
      const n=this.sim.tile(...adj[i]);
      if(openSea(n)){
        // Where a corner is worn round, sand and foam stop short of the old point.
        const near=(from,to,soft)=>soft?[from[0]+(to[0]-from[0])*.2,from[1]+(to[1]-from[1])*.2]:from,a=near(corners[i],corners[(i+1)%4],worn[i]),b=near(corners[(i+1)%4],corners[i],worn[(i+1)%4]);
        const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,len=Math.hypot(mx,my*2)||1,nx=mx/len,ny=my/len;
        const sandColor=t.landform?'#a9b198':'#e0d8a7';
        const sandDark=t.landform?'#9fa68a':'#d2c594';

        // Organic, meandering coastline: soft rounded sand/rock lobes break the rigid 45-degree grid edge.
        if(sand&&(t.natural||t.building==='beach')){
          for(let k=0;k<5;k++){
            const f=(k+.5)/5,h=hash(t.x*13+i*5+k,t.y*7-k);
            const ex=p.x+a[0]+(b[0]-a[0])*f+nx*(1.6+h*4.4);
            const ey=p.y+a[1]+(b[1]-a[1])*f+ny*(1.6+h*4.4)+2;
            const rw=4.5+h*3.2;
            this.ellipse(ex,ey,rw,rw*.5,sandColor);
            if(h>.6&&t.building==='beach')this.ellipse(ex+nx*.6,ey+ny*.6,rw*.5,rw*.26,sandDark);
          }
          this.ellipse(p.x+a[0],p.y+a[1]+2,3.6,1.9,sandColor);
        }

        // Curved base water rim and shoreline contour instead of straight ruler sticks.
        const ctrlX=p.x+mx+nx*2.2,ctrlY=p.y+my+ny*2.2+2.8;
        if(sand){
          c.beginPath();c.moveTo(p.x+a[0]*1.1,p.y+a[1]*1.1+2.8);
          c.quadraticCurveTo(ctrlX,ctrlY,p.x+b[0]*1.1,p.y+b[1]*1.1+2.8);
          c.strokeStyle='#eaf2dc';c.lineWidth=5;c.lineCap='round';c.stroke();
        }

        if(sand&&t.natural){
          c.beginPath();c.moveTo(p.x+a[0],p.y+a[1]+2);
          c.quadraticCurveTo(p.x+mx+nx*1.8,p.y+my+ny*1.8+2,p.x+b[0],p.y+b[1]+2);
          c.strokeStyle=sandColor;c.lineWidth=6.5;c.lineCap='round';c.stroke();
        }

        // Breathing, curved shoreline waves: scalloped crescent foam lines that surge and recede organically.
        if(!waves){/* Drawn live, between the kept pictures. */}
        else if(this.reduced){
          c.beginPath();c.moveTo(p.x+a[0]*1.06+nx*1.8,p.y+a[1]*1.06+ny*1.8+2.6);
          c.quadraticCurveTo(p.x+mx*1.06+nx*2.5,p.y+my*1.06+ny*2.5+2.6,p.x+b[0]*1.06+nx*1.8,p.y+b[1]*1.06+ny*1.8+2.6);
          c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.4;c.lineCap='round';c.stroke();
        }else{
          const wave=Math.sin(this.time*1.6+t.x*.75+t.y*1.15+i*1.3),surge=Math.max(0,wave);
          const dist=1.8+surge*2.8,foamAlpha=(0.28+surge*.52).toFixed(2);
          const pMidX=p.x+mx+nx*(dist*1.28),pMidY=p.y+my+ny*(dist*1.28)+2.5;

          c.beginPath();c.moveTo(p.x+a[0]*1.04+nx*dist*.7,p.y+a[1]*1.04+ny*dist*.7+2.5);
          c.quadraticCurveTo(pMidX,pMidY,p.x+b[0]*1.04+nx*dist*.7,p.y+b[1]*1.04+ny*dist*.7+2.5);
          c.strokeStyle=`rgba(255,255,255,${foamAlpha})`;c.lineWidth=1.6;c.lineCap='round';c.stroke();

          if(t.building==='beach'||(t.natural&&!t.landform)){
            const washAlpha=(0.13+surge*.26).toFixed(2),washDist=dist*.45;
            c.beginPath();c.moveTo(p.x+a[0]*.98+nx*washDist,p.y+a[1]*.98+ny*washDist+2.2);
            c.quadraticCurveTo(p.x+mx*.98+nx*(washDist*1.25),p.y+my*.98+ny*(washDist*1.25)+2.2,p.x+b[0]*.98+nx*washDist,p.y+b[1]*.98+ny*washDist+2.2);
            c.strokeStyle=`rgba(235,245,240,${washAlpha})`;c.lineWidth=2.6;c.lineCap='round';c.stroke();
            if(surge>.38){
              for(const f of [.28,.72]){
                const fx=p.x+a[0]+(b[0]-a[0])*f+nx*(dist*1.18);
                const fy=p.y+a[1]+(b[1]-a[1])*f+ny*(dist*1.18)+2.5;
                this.ellipse(fx,fy,1.4,.7,`rgba(255,255,255,${(surge*.7).toFixed(2)})`);
              }
            }
          }else{
            const rockDist=1.4+surge*1.3;
            c.beginPath();c.moveTo(p.x+a[0]*1.05+nx*rockDist,p.y+a[1]*1.05+ny*rockDist+2.6);
            c.quadraticCurveTo(p.x+mx*1.05+nx*(rockDist*1.2),p.y+my*1.05+ny*(rockDist*1.2)+2.6,p.x+b[0]*1.05+nx*rockDist,p.y+b[1]*1.05+ny*rockDist+2.6);
            c.strokeStyle=`rgba(255,255,255,${(0.18+surge*.35).toFixed(2)})`;c.lineWidth=1.3;c.lineCap='round';c.stroke();
          }
        }

        // Polder edges soften into sand and grass, and from 1980 into real dunes, so no coast looks ruled with a pencil.
        if(dunes&&t.reclaimed&&!['harbor','dock'].includes(n?.building)){
          for(let k=0;k<5;k++){const f=(k+.5)/5,h=hash(t.x*7+i*3+k,t.y*5-k),out=this.sim.year>=1980?1:.6,ex=p.x+a[0]+(b[0]-a[0])*f+nx*(2+h*6)*out,ey=p.y+a[1]+(b[1]-a[1])*f+ny*(2+h*6)*out+2;this.ellipse(ex,ey,4+h*5*out,(4+h*5*out)*.48,out===1?'#e2d5a6':'#d3cc9f');}
          for(let k=0;k<3;k++){const f=.2+k*.3,h=hash(t.y+k,t.x*3+i),gx=p.x+a[0]+(b[0]-a[0])*f,gy=p.y+a[1]+(b[1]-a[1])*f;if(h<.6)for(let g=0;g<3;g++)this.line([[gx+g*1.4-1.4,gy+1],[gx+g*1.8-2,gy-3]],'#8ea06a',.7);}
        }
      }
    }
  }
  drawGround(t){
    const p=this.p(t.x,t.y),x=p.x,y=p.y;
    if(t.kind==='water')return;
    if(t.kind==='construction'){
      this.live(()=>this.drawConstruction(t,p));return;
    }
    if(t.kind==='flooded'){
      this.diamond(x,y,23,11.5,'#a6c8b5');
      this.diamond(x,y+1,21,10,'#b5d2c0');
      return;
    }
    // Two exposed earth faces, with a grassy top. Corners that stick out into the sea are worn round.
    const corners=roundCorners(this.sim,t),worn=corners.some(Boolean),top=color=>worn?this.poly(plotOutline(x,y-2,23.2,11.6,corners),color):this.diamond(x,y-2,23.2,11.6,color);
    const earth=(side,points,color)=>{
      if(this.sim.tile(t.x+(side?1:0),t.y+(side?0:1))?.kind==='land')return;
      if(!worn){this.poly(points,color);return;}
      // Only the half that faces this way: everything beyond the middle folds onto it.
      this.poly(plotOutline(x,y+4,23.2,11.6,corners).map(([u,v])=>[side?Math.max(x,u):Math.min(x,u),v]),color);
    };
    earth(1,[[x,y+10],[x+23,y-1],[x+23,y+4],[x,y+16]],t.reclaimed?'#a7a184':'#bdb286');
    earth(0,[[x-23,y-1],[x,y+10],[x,y+16],[x-23,y+4]],t.reclaimed?'#b2ac89':'#d2c594');
    const districtColors={heritage:'#bfc29d',knowledge:'#bec9b3',industry:'#b3b8a1',fields:'#afbe7d',town:'#c2c3a1',gardens:'#a4b984',skyline:'#b5c2a3'};
    const terrain={'town-square':this.sim.year>=120?'#d9d1b3':'#cdbf96','palace-square':'#d4d0b0','campus-square':'#d6d6bc',beach:'#e0d2a2',forest:'#91a574',park:'#acc28a',playground:'#c8bc8c',fairground:'#c7bc93',factory:'#b7bba3',powerplant:'#b7bba3','science-center':'#c1d0b8',school:'#c8d2b3'};
    top(terrain[t.building]||(this.showDistricts&&t.building&&t.district?districtColors[t.district]:null)||(t.reservedFor==='bridge-approach'?'#d3c9aa':t.reservedFor==='monument'?'#d6cfb4':t.reclaimed?'#b2bc86':palette[Math.floor(t.variant*palette.length)]));
    if(this.light.autumn>0&&t.building!=='beach')top(`rgba(206,150,80,${(this.light.autumn*.13).toFixed(3)})`);
    if(this.light.winter>0)top(`rgba(244,246,247,${(this.light.winter*.64).toFixed(3)})`);
    if(t.reclaimed){
      const edge=neighbors(t).some(([x,y])=>this.sim.tile(x,y)?.kind==='water');
      if(edge&&!worn)this.line([[x-23,y-1],[x,y+10],[x+23,y-1]],'#a59c7a',2.2);
      this.line([[x-17,y-2],[x+16,y-2]],'#c6c59a88',1);
    }
    if(t.building==='town-square'&&this.sim.year>=120){
      const year=this.sim.year;this.ctx.save();this.ctx.translate(x,y-2);
    // Cobbles: two sets of lines parallel to the diamond's edges.
    if(year>=120)for(let k=1;k<4;k++){const f=k/4;this.line([[-23*f,-11.5+11.5*f],[23-23*f,11.5*f]],'#c4b99466',.5);this.line([[23*f,-11.5+11.5*f],[-23+23*f,11.5*f]],'#c4b99466',.5);}
      this.ctx.restore();
    }
    if(t.variant>.7 && !t.building){
      this.line([[x-5,y-1],[x-5,y-4]],'#85985c',1);
      this.line([[x-5,y-2],[x-8,y-3]],'#85985c',1);
      this.line([[x+9,y+2],[x+10,y-1]],'#8e9e66',1);
    }
  }
  drawDetails(t){
    if(t.kind==='construction')return;
    const p=this.p(t.x,t.y),x=p.x,y=p.y;
    if(!t.building && t.variant>.78 && t.kind==='land'){
      for(let i=0;i<3;i++){const xx=x+(hash(i+t.x,t.y)-.5)*27,yy=y+(hash(t.y,i+t.x)-.5)*8;this.ellipse(xx,yy,1.2,.7,'#d4d7a4');}
    }
    if(t.river){
      // The river: a ribbon of water towards each river neighbour and to the sea at the mouth.
      // A wooden footbridge where a road crosses the river.
      // Only where a road actually crosses (it leads to dry land on both sides), on the water itself, and not every few metres.
      const at=this.riverPoints?.get(key(t.x,t.y)),dry=(t.roadLinks||[]).filter(k=>!this.sim.tiles.get(k)?.river).length;
      if(t.road&&at&&dry>=2&&!this.riverBridges.some(i=>Math.abs(i-at.i)<3)){this.riverBridges.push(at.i);this.ctx.save();this.ctx.translate(at.x,at.y+2);this.deck(!at.alongX,.3,.12,3,['#a08a64','#7f6a4f','#6f5a40']);this.ctx.restore();}
      const mouth=this.sim.river?.mouth;
      if(mouth&&mouth.x===t.x&&mouth.y===t.y&&this.sim.year>=1250&&this.sim.reclaimed.some(r=>Math.hypot(r.x-t.x,r.y-t.y)<=4)){this.rect(x-6,y-9,12,6,'#8a8f94');this.rect(x-5,y-12,2,3,'#6d7278');this.rect(x+3,y-12,2,3,'#6d7278');}
    }
    if(t.wetUntil>=this.sim.year){this.ellipse(x-10,y+4,5,1.7,'#9dbfb388');this.ellipse(x+12,y,4,1.4,'#a6c7bb99');}
    if(t.crackUntil>=this.sim.year)this.line([[x-15,y-1],[x-8,y+1],[x-5,y-2],[x+2,y+4],[x+8,y+2],[x+15,y+5]],'#967d5d',1.5);
    if(t.scorchedUntil>=this.sim.year||t.burntForest){this.diamond(x,y-1,18,8,'#877b6655');for(let i=0;i<3;i++)this.line([[x-10+i*8,y+2],[x-11+i*8,y-5]],'#696552',2);}
    if(t.ashFertility&&t.building==='farm'){for(let i=0;i<4;i++)this.ellipse(x-12+i*8,y-3+(i%2)*4,1.8,1,'#e0c48d');}
    if(t.spring){this.ellipse(x,y-1,9,4,'#bfdcd0');this.ellipse(x,y-2,6,2.8,'#78aaa5');this.line([[x,y-3],[x+1,y-12]],'#d4eee2',1.6);}
    if(t.mudflowYear)this.line([[x-18,y-5],[x-5,y+2],[x+6,y-2],[x+19,y+5]],'#a58e6877',5);
    if(t.upliftedYear)this.line([[x-15,y+2],[x,y+9],[x+15,y+2]],'#c1b08a',2);
    if(t.plannedMarker){this.diamond(x,y,14,7,'#d5c18d');for(const d of [-10,10]){this.line([[x+d,y],[x+d,y-12]],'#ad9567',1);this.poly([[x+d,y-12],[x+d+7,y-10],[x+d,y-7]],'#d2b16a');}}
    if(t.trailhead){this.line([[x+12,y],[x+12,y-15]],'#a18e66',1.3);this.rect(x+9,y-15,11,4,'#c6b38a');}
    if(t.floodMemorial){this.rect(x+15,y-7,3,8,'#b6b395');this.rect(x+15,y-6,3,1,'#7b9c9a');}
    if(t.irrigated&&t.building==='farm'){this.line([[x-20,y-1],[x-2,y+8],[x+19,y-2]],'#8eb5a7',1.8);}
    if(t.retrofitted&&t.building){this.line([[x-13,y],[x,y+6],[x+13,y]],'#9c9b83',2);}
    if(t.kind==='flooded'){
      this.line([[x-12,y+3],[x+5,y+3]],'#dfede0',1);
      this.line([[x+3,y+7],[x+14,y+7]],'#d8e9dd',.7);
    }
  }
  drawRoads(tiles){
    // A bridge tile is walkable and has roadLinks, but its deck is drawn as a bridge, not as a street.
    const isRoad=t=>!!t&&t.road&&t.kind==='land'&&t.building!=='bridge';
    const roads=tiles.filter(isRoad),edges=[];
    const paved=t=>this.sim.era>=3&&!['forest','beach','park','garden','playground'].includes(t.building);
    // Roads grow up: a fresh trail through the grass, a sandy path, cobbles in the old centre, then asphalt.
    const stage=t=>paved(t)?3:this.sim.year>=1250&&Math.hypot(t.x,t.y)<=6?2:this.sim.year-(t.roadYear??-999)<35?0:1;
    const ROAD_WIDTH=[2.6,4.8,5.6,5.4],ROAD_COLOR=['#c3bb8d','#c8b68e','#bfb49a','#8f9792'],JOIN=[5,6.8,7.6,7.8];
    // Cobbles get a darker edge; asphalt gets a pale pavement on both sides.
    const KERB=[0,0,.9,2],KERB_COLOR=['','','#a99d80','#d6d1c0'];
    // Project a strip onto the ground plane, with no raised rim or circular couplings.
    const ribbon=(a,b,half,color)=>{
      const dx=b.x-a.x,dy=(b.y-a.y)*2,length=Math.hypot(dx,dy);if(!length)return;
      const nx=-dy/length*half,ny=dx/length*half*.5;
      this.poly([[a.x+nx,a.y+ny],[b.x+nx,b.y+ny],[b.x-nx,b.y-ny],[a.x-nx,a.y-ny]],color);
    };
    for(const t of roads)for(const [nx,ny]of [[t.x+1,t.y],[t.x,t.y+1]]){
      const next=this.sim.tile(nx,ny);
      if(isRoad(next)&&t.roadLinks?.includes(key(nx,ny))){
        const a=this.streetPoint(t),b=this.streetPoint(next),crossing=this.riverCrossings?.get([key(t.x,t.y),key(nx,ny)].sort().join('|'));
        const parts=crossing?[[0,Math.max(0,crossing.t-crossing.halfSpan/Math.hypot(b.x-a.x,b.y-a.y))],[Math.min(1,crossing.t+crossing.halfSpan/Math.hypot(b.x-a.x,b.y-a.y)),1]]:[[0,1]];
        for(const [u,v] of parts)if(v-u>.001)edges.push({a:{x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)},b:{x:mix(a.x,b.x,v),y:mix(a.y,b.y,v)},paved:paved(t)&&paved(next),stage:Math.min(stage(t),stage(next)),tile:t});
      }
    }
    for(const edge of edges)if(KERB[edge.stage])ribbon(edge.a,edge.b,ROAD_WIDTH[edge.stage]+KERB[edge.stage],KERB_COLOR[edge.stage]);
    for(const t of roads){const p=this.streetPoint(t),k=stage(t);if(KERB[k]&&!this.riverBridgeAt(p))this.diamond(p.x,p.y,JOIN[k]+KERB[k]*1.6,(JOIN[k]+KERB[k]*1.6)/2,KERB_COLOR[k]);}
    for(const edge of edges)ribbon(edge.a,edge.b,ROAD_WIDTH[edge.stage],ROAD_COLOR[edge.stage]);
    // Join every branch with the same flat surface, before any markings or texture.
    for(const t of roads){const p=this.streetPoint(t),k=stage(t);if(!this.riverBridgeAt(p))this.diamond(p.x,p.y,JOIN[k],JOIN[k]/2,ROAD_COLOR[k]);}
    for(const {a,b,paved:hard,stage:k,tile} of edges){
      if(k===0)continue;
      if(k===2){for(let i=1;i<6;i++){const f=i/6;this.ellipse(mix(a.x,b.x,f)+(i%2?1.4:-1.4),mix(a.y,b.y,f)+(i%2?.7:-.7),.9,.5,'#d6ceb5');}continue;}
      if(hard){
        // Two short dashes down the middle of every stretch of asphalt.
        for(const [u,v] of [[.24,.4],[.6,.76]])ribbon({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)},{x:mix(a.x,b.x,v),y:mix(a.y,b.y,v)},.32,'#eee8d2');
      }else{
        for(const sign of [-1,1]){
          const dx=b.x-a.x,dy=(b.y-a.y)*2,length=Math.hypot(dx,dy),ox=-dy/length*sign*1.7,oy=dx/length*sign*.85;
          this.line([[mix(a.x,b.x,.16)+ox,mix(a.y,b.y,.16)+oy],[mix(a.x,b.x,.84)+ox,mix(a.y,b.y,.84)+oy]],'#b6a37d55',.55);
        }
        const f=.3+tile.variant*.4;this.ellipse(mix(a.x,b.x,f),mix(a.y,b.y,f),.65,.35,'#e1d2ae');
      }
    }
    for(const t of roads){
      const p=this.streetPoint(t),hard=paved(t);
      if(t.building&&!['tree','original-tree','bridge','dock','harbor'].includes(t.building))ribbon(p,this.entrancePoint(t),1.6,hard?'#c1c5b1':'#cdbb96');
      if(hard && this.sim.power>0 && t.variant>.81 && !t.building){
        this.line([[p.x-7,p.y+3],[p.x-7,p.y-11],[p.x-4,p.y-13]],'#7f8c77',1);
        this.ellipse(p.x-4,p.y-13,1.7,1.2,'#f5e6ad');this.lampLight(p.x-4,p.y-13,t);
      }
      if(this.sim.power>0 && t.variant>.91){
        const next=this.sim.tile(t.x+1,t.y);
        this.line([[p.x+15,p.y+3],[p.x+15,p.y-19]],'#8f8865',1);
        this.line([[p.x+11,p.y-16],[p.x+19,p.y-16]],'#a39b7c',1.2);
        if(next?.road){const q=this.p(next.x,next.y);this.line([[p.x+15,p.y-17],[(p.x+q.x)/2+15,(p.y+q.y)/2-13],[q.x+15,q.y-17]],'#7f89744f',.6);}
      }
    }
  }
  drawBuildingSite(t){drawSite(this,t);}
  drawConstruction(t,p){
    const c=this.ctx, project=this.sim.project;
    if(!project)return;
    const stage=project.stage,progress=project.elapsed/[7,5,project.manual?17:10,6,8][stage];
    const x=p.x,y=p.y;
    const fill=stage<2?'#bad1bb':stage===2?(progress<.5?'#adc6aa':'#aaa98a'):stage===3?'#aba17d':'#b9ba88';
    this.diamond(x,y,23.2,11.6,fill);
    if(stage>=2 && stage<=3){
      c.globalAlpha=stage===2?1-progress:Math.max(0,.3-progress*.3);
      this.diamond(x,y-1,21,10,'#b6d1bf');c.globalAlpha=1;
      this.line([[x-9,y-2],[x+8,y-2]],'#dce7d0',1);
    }
    if(stage>=3){for(let i=0;i<3;i++)this.line([[x-12+i*8,y-4+i*2],[x-8+i*8,y-1+i*2],[x-12+i*8,y+1+i*2]],'#8e8b6b50',.6);}
    const ids=new Set(project.tiles);
    const corners=[[0,-11.5],[23,0],[0,11.5],[-23,0]];
    const adj=[[t.x,t.y-1],[t.x+1,t.y],[t.x,t.y+1],[t.x-1,t.y]];
    for(let i=0;i<4;i++){
      if(ids.has(key(...adj[i])))continue;
      const a=corners[i],b=corners[(i+1)%4];
      const f=stage===0?Math.min(1,progress*1.4):1;
      this.line([[x+a[0],y+a[1]-2],[x+mix(a[0],b[0],f),y+mix(a[1],b[1],f)-2]],project.manual?'#a0956c':'#97977d',3.5);
      this.line([[x+a[0],y+a[1]-4],[x+mix(a[0],b[0],f),y+mix(a[1],b[1],f)-4]],'#d2c9a4',1.7);
      if(stage===0){this.line([[x+a[0],y+a[1]],[x+a[0],y+a[1]-9]],'#9d8760',1);this.line([[x+a[0]-2,y+a[1]-8],[x+a[0]+3,y+a[1]-8]],'#e6d6a1',1);}
    }
    if(t===this.sim.tiles.get(project.tiles[project.tiles.length-1])){
      const bob=Math.sin(this.time*3)*.7;
      this.person(x+9,y-3+bob,'#a67853',0);
      if(stage===0)this.line([[x+10,y-8],[x+15+Math.sin(this.time*4)*2,y-12]],'#806e50',1.2);
    }
  }
  drawBuilding(t){
    const p=this.p(t.x,t.y), c=this.ctx;
    this.archStyle=t.material==='stone'&&this.sim.year<120?'classical':t.architecture||this.sim.age.id;
    c.save();c.translate(p.x,p.y-2);
    // A soft shadow to the lower right gives every building weight on the ground.
    if(!['beach','forest','farm','park','garden','town-square','palace-square','tree','original-tree','origin','ruins'].includes(t.building))this.ellipse(9,5,18,6,'rgba(40,55,40,.09)');
    const growth=buildingGrowthScale(this.sim.year,t);if(growth!==1)c.scale(growth,growth);
    if(t.kind==='flooded')c.globalAlpha=.78;
    const b=t.building;this.currentTile=t;
    this.look=['hut','house','townhouse'].includes(b)?houseLook(t,homePalette(this.sim)):null;
    if(this.look)c.scale(this.look.sx,this.look.sy);
    // Special places are drawn larger so they stand out between the houses.
    if(SPECIAL_BIG.has(b)){const scale=b==='lighthouse'?LIGHTHOUSE_SCALE:1.4;c.scale(scale,scale);}
    if(b==='original-tree')this.tree(true,t.variant,!!t.bloomYear);
    else if(b==='origin')this.drawOrigin(t);
    else if(b==='tree')this.tree(false,t.variant);
    else if(b==='forest')this.forest(t.variant);
    else if(b==='beach')this.beach(t);
    else if(b==='park')this.park(t.variant);
    else if(['shop','bakery','cafe'].includes(b))this.commercial(b,t.variant);
    else if(b==='playground')this.playground();
    else if(b==='fairground')this.fairground();
    else if(this.look&&this.homeOf(t).odd)drawOddHome(this,t,this.homeOf(t).odd);
    else if((b==='hut'||b==='house')&&this.sim.year>=150&&this.nearFields(t))this.farmhouse(t);
    else if(this.look){const {shape,room,trade}=this.homeOf(t);if(room.annex)drawFamilyRoom(this,t,{annex:true});if(shape==='plain')this.house(t.variant,b==='hut'?t.material==='stone'?1:0:b==='house'?1:2);else if(OLD_SHAPES.has(shape))drawCottage(this,t,shape);else drawHome(this,t,shape,this.look);if(trade)drawTrade(this,t,trade);if(room.kids)drawFamilyRoom(this,t,{kids:true});}
    else if(b==='tower')this.tower(t.variant);
    else if(b==='lighthouse')this.lighthouse();
    else if(b==='town-square')this.townSquare(t);
    else if(b==='petting-farm')this.pettingFarm(t);
    else if(b==='museum')this.museum();
    else if(b==='monument'){c.scale(1.15,1.15);this.monumentStatue(t.monument);}
    else if(b==='royal-palace'){c.scale(2.1,2.1);this.royal=true;this.palace(true,t.variant);this.royal=false;}
    else if(b==='circus')this.circus();
    else if(b==='zoo')this.zoo();
    else if(b==='watermill')this.watermill();
    else if(b==='watchtower')this.watchtower();
    else if(b==='rose-garden')this.roseGarden();
    else if(b==='grand-fountain')this.grandFountain();
    else if(b==='carillon')this.carillon();
    else if(isGiftArt(b))drawGift(this,t);
    else if(b==='theme-park')this.themePark();
    else if(b==='station')this.station(t);
    else if(b==='pool')this.pool();
    else if(b==='spaceport')this.spaceport(t);
    else if(b==='observatory')this.observatory();
    else if(b==='ice-cream')this.iceCream(t);
    else if(b==='greenhouse')this.greenhouse();
    else if(b==='manor'||b==='palace'){const y=this.sim.year;if(b==='palace'&&t.castle){const court=this.sim.court,level=court?.level??(y<1250?0:y<1750?2:y<1950?4:5),grow=1.35+Math.min(7,level)*.045;c.scale(grow,grow);this.castleKeep(y,level,court?.renovating>=this.sim.year);}else{const grow=b==='palace'?(y<1250?1.5:y<1750?1.7:1.8):1.14;c.scale(grow,grow);this.palace(b==='palace',t.variant);}}
    else if(b==='palace-wing'){this.house(t.variant,2);this.line([[0,-40],[0,-53]],'#a39668',1);this.poly([[0,-53],[9,-50],[0,-47]],'#c8af64');}
    else if(b==='royal-garden')this.formalGarden();
    else if(b==='campus-square'){this.line([[-17,0],[0,8],[17,0]],'#aab7a0',2);this.ellipse(0,-3,6,2.5,'#b6c5af');this.poly([[-4,-4],[0,-9],[4,-4],[0,-2]],'#eee9c8');}
    else if(b==='palace-square'){this.ellipse(0,-3,7,3,'#a7beb3');this.line([[0,-3],[0,-16]],'#b9cbbd',1.5);this.ellipse(0,-17,2,1,'#d8e3cf');}
    else if(b==='farm'){const field=this.fieldAt(t);if(field.crop==='pasture')drawPasture(this,t,field);else drawField(this,t,field,tulipTime(this.sim)?['#d9534a','#e8c040','#f1a5c0','#f6f2e6','#c64a42']:null);}
    else if(b==='workshop')this.workshop();
    else if(b==='factory')this.factory();
    else if(b==='campfire'){this.campfire();drawFlames(this,0,-4,.95);}
    else if(b==='bonfire')drawBonfire(this);
    else if(b==='festival-ground')drawFestivalGround(this);
    else if(b==='ruins'){this.diamond(0,0,19,9,'#887b66');for(let i=0;i<5;i++){const x=-14+i*7;this.poly([[x,1],[x+5,3],[x+5,-5-i%2*6],[x,-8-i%2*5]],i%2?'#b0a48c':'#c4b494');}}
    else if(b==='quarry'){for(let i=0;i<3;i++){this.diamond(0,-i*4,21-i*5,10-i*2,'#b7b29d');this.line([[-17+i*5,-i*4],[0,8-i*5],[17-i*5,-i*4]],'#918f7e',1);}this.rect(8,-10,6,6,'#8b8d79');}
    else if(b==='fire-station'){this.house(.3,1);this.poly([[-10,-1],[-2,3],[-2,-14],[-10,-18]],'#aa6550');this.rect(2,-15,8,12,'#a46d53');this.line([[-8,-14],[-8,-3]],'#e7c9a2',1);this.line([[14,1],[14,-36]],'#9b8e68',1.5);this.poly([[14,-36],[25,-32],[14,-27]],'#c16c50');if(this.sim.year>=1920){this.rect(-14,5,19,7,'#bd6e54');this.ellipse(-10,13,2,2,'#6d7867');this.ellipse(1,13,2,2,'#6d7867');}}
    else if(b==='well')this.well();
    else if(b==='market')this.market();
    else if(b==='library')this.library();
    else if(b==='school')this.school();
    else if(b==='science-center')this.scienceCenter();
    else if(b==='powerplant')this.powerplant();
    else if(b==='solar')this.solar();
    else if(b==='turbine')this.turbine();
    else if(b==='windmill')this.windmill();
    else if(b==='statue')this.statue(t.variant);
    else if(b==='garden')this.garden();
    else if(b==='theater')this.theater();
    else if(b==='shrine'||b==='church'){if(b==='church'){const g=1+Math.min(.7,(this.sim.wishes?.tally?.helped||0)*.025);c.scale(g,g);}if(b==='church'&&this.archStyle==='classical')this.library();else this.church(b==='church');}
    else if(b==='dock'||b==='harbor')this.dock(b==='harbor'&&this.sim.era>=2);
    else if(b==='warehouse')this.warehouse(t);
    else if(b==='airfield')this.airfield(t);
    else if(b==='monastery')this.monastery(t);
    else if(b==='cathedral')this.cathedral(t);
    else if(b==='pump')this.pump(t);
    else if(b==='bridge')this.bridge(t);
    else if(b==='castle-garden')this.castleGarden(t);
    else if(b==='flowers')for(let i=0;i<6;i++){const x=(hash(i,t.x)-.5)*25,y=(hash(t.y,i)-.5)*9;this.line([[x,y],[x,y-4]],'#718a4d',.8);this.ellipse(x,y-5,1.7,1.2,i%2?'#e8d2a1':'#d4b1a1');}
    if(t.extensionLevel){this.poly([[12,3],[23,8],[31,3],[31,-8],[19,-14],[12,-9]],'#d5c5a1');this.poly([[10,-8],[20,-17],[34,-9],[24,-1]],'#b68b6c');for(let i=0;i<Math.min(4,t.extensionLevel);i++)this.rect(17+i*3,-6+i,2,3,'#829c8b');}
    if(t.inspired){this.line([[14,4],[14,-8]],'#b2a273',1);this.poly([[14,-8],[21,-6],[14,-3]],'#c9ab60');this.ellipse(16,5,2.4,1.2,'#d5ba86');}
    if(t.retrofitted){this.line([[-12,2],[0,8],[12,2]],'#a49878',2.8);for(const x of [-9,0,9])this.line([[x,4-Math.abs(x)*.4],[x,7-Math.abs(x)*.4]],'#dad0b1',1.7);}
    if(t.material==='stone'&&['hut','house','townhouse'].includes(b)&&this.shapeOf(t)==='plain'){for(let i=0;i<3;i++)this.line([[-11,-3-i*4],[-1,2-i*4]],'#a28f7766',.7);this.ellipse(9,-9,2,2,'#c8a469');}
    if(t.quakeDamage){this.line([[-6,-13],[-2,-9],[-4,-5],[0,0]],'#816c51',1.2);this.person(14,4,'#b69768',3);this.ellipse(9,-21,5,3,'#e6d7a9');}
    if(b==='tree'||b==='original-tree'||b==='forest'||(b==='origin'&&t.originId==='ancient-oak'))this.recordLightBlocker(b);
    c.restore();
  }
  // The shape of a home is worked out once and kept until its plot, age or surroundings change.
  shapeOf(t){
    if(t.building==='farm'){const f=this.fieldAt(t);return f.crop+f.sides.map(Number).join('');}
    return this.homeOf(t).shape;
  }
  // Everything you can see about a home from the street: its shape, who lives there and whether there are children.
  homeOf(t){
    if(!['hut','house','townhouse'].includes(t.building))return NO_HOME;
    this.shapes??=new WeakMap();const kept=this.shapes.get(t),stamp=`${this.sim.year>>2}|${this.sim.character}|${t.building}|${t.architecture}|${t.material}|${t.extensionLevel||0}|${t.builtYear||0}`;if(kept?.stamp===stamp)return kept;
    const shape=dwellingShape(this.sim,t),room=familyRoom(this.sim,t,shape),trade=tradeOf(this.sim,t),odd=oddHomeAt(this.sim,t),home={stamp,shape,room,trade,odd,key:odd||`${shape}|${trade}|${room.annex?1:0}${room.kids?1:0}`};this.shapes.set(t,home);return home;
  }
  fieldAt(t){
    this.fields??=new WeakMap();const kept=this.fields.get(t),stamp=this.sim.year;if(kept?.stamp===stamp)return kept.field;
    const field=fieldOf(this.sim,t);this.fields.set(t,{stamp,field});return field;
  }
  forest(v){
    this.line([[-19,4],[-6,0],[5,3],[18,-3]],'#c7bd8e',2.3);
    for(const [i,x,y,s]of [[0,-5,-5,.48],[1,9,-2,.58],[2,-13,0,.53],[3,0,4,.6],[4,14,5,.44]]){
      this.ctx.save();this.ctx.translate(x,y);this.ctx.scale(s,s);this.tree(false,(v+i*.31)%1);this.ctx.restore();
    }
    for(const x of [-12,7]){this.ellipse(x,6,1.6,.8,'#c9baa0');this.line([[x,6],[x,8]],'#c4bc91',.7);}
  }
  park(v){
    this.line([[-20,0],[-6,6],[7,0],[20,5]],'#ddd1a4',2.3);
    this.ellipse(4,-3,8,3.5,'#cbd2aa');this.ellipse(4,-4,6,2.5,'#92b9a3');
    this.ellipse(2,-4,1.5,.7,'#ede4b6');this.ellipse(3,-5,1,.8,'#ede4b6');
    this.ctx.save();this.ctx.translate(-11,-3);this.ctx.scale(.52,.52);this.tree(false,Math.max(.55,v));this.ctx.restore();
    this.line([[8,4],[17,0]],'#9c8a60',2.4);this.line([[8,2],[17,-2]],'#c6b581',2.4);
    this.line([[9,5],[9,7]],'#8e845d',1);this.line([[16,1],[16,3]],'#8e845d',1);
    for(let i=0;i<5;i++)this.ellipse(-5+i*3,-7+(i%2),1.2,.7,i%2?'#d8ba9d':'#dbd59b');
  }
  beach(tile){
    for(let i=0;i<6;i++)this.ellipse((hash(i,tile.x)-.5)*32,(hash(i,tile.y)-.5)*12,1,.5,'#c9bc8e');
    const water=neighbors(tile).map(([x,y])=>this.sim.tile(x,y)).find(t=>t?.kind==='water'&&!t.building);
    if(water){
      this.live(()=>{const d=this.p(water.x-tile.x,water.y-tile.y),wave=this.reduced?0:Math.sin(this.time*1.2+tile.x)*1.3;
      this.line([[d.x*.55-7,d.y*.55+wave-2],[d.x*.55+5,d.y*.55+wave+3]],'#f3edc9',1.7);});
    }
    const look=hash(tile.x*7+3,tile.y*11-5),winter=(this.light?.winter||0)>.5;
    // Towels, parasols and loungers go indoors for the winter; only the beach huts stay out.
    if(!winter){this.poly([[-12,-2],[-5,1],[-8,5],[-15,2]],'#cfaa8c');this.line([[-12,-1],[-6,2]],'#e9d6b3',1);}
    if(look<.18)for(const [x,y] of [[-16,-4],[-11,-6],[14,3]])this.line([[x,y],[x-1,y-5]],'#a7ae7a',1);
    if(this.sim.year>=1250&&look>.72){
      // A striped beach hut, each in its own colour.
      const stripe=['#c97b6b','#7fa3a8','#e2c26a','#93a77b'][Math.floor(hash(tile.y,tile.x*3)*4)];
      this.poly([[1,-1],[9,3],[9,-9],[1,-13]],'#f1ebd8');this.poly([[9,3],[15,0],[15,-12],[9,-9]],'#d8d0ba');
      for(let i=0;i<3;i++)this.line([[2+i*3,-12+i*1.5],[2+i*3,0+i*1.5]],stripe,1.4);
      this.poly([[0,-13],[9,-9],[16,-12],[7,-17]],winter?'#f1f3f2':stripe);
    }else if(winter)return;
    else if(this.sim.era>=1){
      const shade=['#d3ad8a','#c97b6b','#7fa3a8','#e2c26a'][Math.floor(look*4)];
      this.line([[7,0],[7,-17]],'#a2946b',1);
      this.ellipse(7,-17,9,4,shade);
      this.poly([[7,-22],[-2,-17],[7,-17]],'#e7d7af');this.poly([[7,-22],[16,-17],[7,-17]],'#c2957a');
      this.line([[8,4],[14,0],[12,-5]],'#b09c74',1.2);this.line([[8,4],[9,6]],'#9b8f67',1);
    }else this.line([[5,1],[13,4]],'#b9a57a',2);
    this.poly([[-1,6],[3,8],[6,6],[2,4]],'#cab985');this.rect(1,1,2,4,'#c8b37d');
  }
  commercial(type,v){
    this.house(v,1);
    const color=type==='bakery'?'#b78d69':type==='cafe'?'#82967b':'#a68d7e';
    this.poly([[-16,-13],[-1,-6],[1,-11],[-14,-18]],color);
    for(let i=0;i<3;i++)this.poly([[-15+i*5,-13+i*2.4],[-12+i*5,-11.5+i*2.4],[-10+i*5,-16+i*2.4],[-13+i*5,-17.5+i*2.4]],'#e0d3ad');
    this.poly([[-11,-4],[-3,0],[-3,-6],[-11,-10]],'#c8bb8f');
    if(type==='bakery'){
      for(let i=0;i<3;i++){this.ellipse(-9+i*2.8,-6+i*1.2,2,1.1,'#dbb87b');this.line([[-10+i*2.8,-6+i*1.2],[-9+i*2.8,-7+i*1.2]],'#b58d5a',.5);}
      this.ellipse(6,-21,4,2,'#d9bf84');this.line([[4,-22],[5,-20]],'#b58d5a',.7);
    }else if(type==='shop'){
      for(let i=0;i<4;i++)this.ellipse(-10+i*2.4,-6+i,1.4,1,i%2?'#a1ad6a':'#d2ac6d');
      this.rect(5,-23,6,5,'#d9c89c');this.line([[6,-22],[10,-20]],'#9f9771',.8);
    }else{
      for(const [x,y]of [[-17,3],[10,6]]){
        this.line([[x,y],[x,y-5]],'#9c8d65',1);this.ellipse(x,y-5,4,1.8,'#d3bd8c');
        this.rect(x-1,y-8,2,2,'#ece4c2');this.ellipse(x+5,y,1.5,.8,'#9a9c72');
      }
      this.line([[6,-25],[6,-20]],'#decfad',2);this.ellipse(6,-25,3,1,'#decfad');
    }
  }
  playground(){
    this.line([[-15,2],[-11,-16],[-3,-12],[1,6]],'#a68d62',1.8);
    this.line([[-11,-16],[4,-22],[12,-18],[-3,-12]],'#b5a06f',1.8);
    const swing=this.reduced?0:Math.sin(this.activityTime*2)*3;
    this.line([[-5,-15],[-5+swing,-4]],'#8b9270',.7);this.line([[1,-18],[1+swing,-7]],'#8b9270',.7);
    this.line([[-5+swing,-4],[1+swing,-7]],'#bc9b71',2);
    this.line([[11,-1],[11,-13],[17,-10]],'#a38f66',1.4);
    this.poly([[8,-12],[14,-9],[21,3],[17,5]],'#b4bb94');
    this.line([[-2,8],[3,2]],'#a59469',2);const tilt=this.reduced?0:Math.sin(this.activityTime*1.6);
    this.line([[-6,3+tilt],[7,8-tilt]],'#b58a6b',2);
  }
  fairground(){
    this.diamond(0,0,25,12,'#c7bc93');
    this.line([[-13,0],[-5,-28],[5,4]],'#a69a72',2);
    this.line([[-6,3],[-5,-28],[14,2]],'#8e9a7b',1.4);
    const spin=this.wheelTime*.4;
    this.ctx.save();this.ctx.translate(-5,-30);
    this.ctx.beginPath();this.ctx.ellipse(0,0,17,21,0,0,TAU);this.ctx.strokeStyle='#e4d7b1';this.ctx.lineWidth=1.5;this.ctx.stroke();
    for(let i=0;i<8;i++){
      const a=spin+i*TAU/8,x=Math.cos(a)*17,y=Math.sin(a)*21;
      this.line([[0,0],[x,y]],'#acaf8c',.8);
      this.line([[x,y],[x,y+3]],'#9a9e7d',.7);
      this.rect(x-2.4,y+3,4.8,3,['#bf967b','#a6b394','#d3ba86','#8fa9a0'][i%4]);
    }
    this.ellipse(0,0,2.3,2.3,'#c1b482');this.ctx.restore();
    this.ellipse(15,4,9,4,'#ad9d77');this.line([[15,3],[15,-14]],'#aa976c',1);
    this.poly([[5,-7],[15,-17],[25,-7],[15,-3]],'#c6a17e');this.poly([[15,-17],[15,-3],[25,-7]],'#dec89b');
    for(let i=0;i<3;i++){const a=-spin+i*TAU/3;const x=15+Math.cos(a)*6,y=2+Math.sin(a)*2;this.rect(x-2,y-4,4,2,'#d6c8a1');this.line([[x,y-5],[x,y+2]],'#b5a77c',.6);}
    this.line([[-21,5],[-13,9],[1,5]],'#a79974',.7);this.poly([[-18,6],[-15,7],[-17,10]],'#bb967b');this.poly([[-9,8],[-6,7],[-7,11]],'#c8b377');
  }
  campfire(){
    this.ellipse(0,0,12,5,'#dec38b44');
    this.line([[-6,-2],[6,2]],'#8a7650',2.5);this.line([[-5,3],[5,-3]],'#9f8860',2.5);
    const flicker=this.reduced?0:Math.sin(this.time*8)*1.5;
    this.poly([[-4,0],[-3,-7],[0,-13-flicker],[1,-6],[5,-9],[4,0]],'#d8a35f');
    this.poly([[-2,0],[0,-9-flicker],[3,-2],[2,1]],'#efd48d');
    this.ellipse(-8,2,2,1.4,'#a19e7e');this.ellipse(8,2,2,1.4,'#a19e7e');
  }
  well(){
    this.ellipse(0,-1,9,4,'#b5b196');this.rect(-9,-7,18,6,'#c5c0a3');this.ellipse(0,-7,9,4,'#ded2ab');this.ellipse(0,-7,6,2.3,'#78998a');
    this.line([[-7,-7],[-7,-22],[7,-22],[7,-7]],'#9b8b62',1.8);
    this.poly([[-12,-20],[0,-27],[12,-20],[0,-14]],'#a19168');this.line([[0,-18],[0,-9]],'#867e5c',.8);
  }
  market(){
    this.poly([[-15,-3],[0,5],[16,-3],[1,-11]],'#c8b18c');
    this.line([[-13,0],[-13,-16],[13,-16],[13,0]],'#a58c63',1.5);
    this.poly([[-17,-15],[0,-24],[18,-15],[1,-7]],'#b58668');
    for(let i=0;i<4;i++)this.poly([[-15+i*7,-15-i*.1],[-10+i*7,-18],[5+i*3,-11],[i*5,-8]],i%2?'#e2cda4':'#bd916e');
    for(let i=0;i<4;i++){this.ellipse(-8+i*5,-3+Math.abs(2-i),2,1.4,i%2?'#a5ad65':'#d1ae69');}
    this.person(-18,2,'#9da36b');
  }
  // The first home keeps growing: a manor, a castle, a palace, then wings, a dome and finally gold and banners.
  islandFlag(x,y,size=1){
    // Cloth in four strips: slack in calm weather, stretched and flapping when a gust comes by.
    const id=islandIdentity(this.sim),push=this.reduced?.5:Math.max(.15,this.wind?.push??.4),clock=this.reduced?0:(this.wind?.clock||0)*7+x,long=(7.5+Math.min(1,push)*6)*size,drop=(1-Math.min(1,push*1.3))*7*size;
    const strip=(h0,h1,color)=>{const up=[],down=[];for(let k=0;k<=4;k++){const f=k/4,wave=this.reduced?0:Math.sin(clock-f*4.2)*f*1.9*size,px=x+f*long,py=f*f*drop+wave;up.push([px,y-h0*size+py]);down.unshift([px,y-h1*size+py]);}this.poly([...up,...down],color);};
    this.line([[x,y],[x,y-16*size]],'#7d7464',1);strip(16,9,id.main);strip(10.8,9,id.second);const f=.5,wave=this.reduced?0:Math.sin(clock-f*4.2)*f*1.9*size;this.ellipse(x+f*long,y-13.2*size+f*f*drop+wave,1.6*size,1.6*size,id.second);
  }
  // A moat around the castle, drawn on the ground before anything stands on it.
  drawMoat(){
    const court=this.sim.court,t=court&&this.sim.tile(court.x,court.y);if(!t||t.building!=='palace'||!t.castle)return;
    const p=this.p(t.x,t.y),y=this.sim.year,g=y<1250?1.35:y<1750?1.45:y<1950?1.52:1.6;
    this.ellipse(p.x,p.y+1,32*g,16*g,'#9b8f6e');this.ellipse(p.x,p.y+1,30*g,15*g,'#7fb2bd');this.ellipse(p.x,p.y,29*g,14.2*g,'#8fc0ca');
    if(!this.reduced)this.live(()=>{for(let i=0;i<5;i++){const a=this.time*.2+i*1.25;this.ellipse(p.x+Math.cos(a)*26*g,p.y+1+Math.sin(a)*12.8*g,2,.6,'rgba(255,255,255,.6)');}});
    this.diamond(p.x,p.y+1,25*g,12.5*g,'#b9b39b');
    // The drawbridge from the gate across the water.
    this.ctx.save();this.ctx.translate(p.x-9.5*g-8,p.y+5*g+6);this.ctx.scale(g,g);this.deck(false,.36,.1,1.5,['#8a6a4c','#6f5a40','#5f4c36']);this.ctx.restore();
  }
  // Castle gardens differ per island: a formal parterre, roses, an orchard or a hedge maze.
  castleGarden(t){
    const style=t.gardenStyle||'formal',L=this.light||{},flower=L.autumn>.5?'#d9822b':L.winter>.6?'#eef1f3':L.spring>.5?'#f1c6d0':'#d4644f';
    this.diamond(0,0,22,11,this.lawn('#8fae6a'));
    if(style==='formal'){this.diamond(0,0,18,9,'#5f7d4a');this.diamond(0,0,15.5,7.7,'#d8cfae');this.line([[-15,0],[15,0]],'#d8cfae',2.4);this.line([[0,-7.5],[0,7.5]],'#d8cfae',2.4);for(const [x,y] of [[-8,-3],[8,-3],[-8,3],[8,3]]){this.diamond(x,y,5,2.5,'#6f8f4f');this.ellipse(x,y-2,1.4,1.4,flower);}this.poly([[-1.6,0],[0,-9],[1.6,0]],'#4f6b3e');}
    else if(style==='roses'){for(let i=0;i<16;i++){const x=(hash(i,t.x)-.5)*32,y=(hash(t.y,i)-.5)*15;this.ellipse(x,y-1.5,2.4,1.9,'#5f7d4a');this.ellipse(x,y-2.4,1.3,1.1,i%3?flower:'#f3e9c8');}this.line([[-3,4],[-3,-7]],'#8a7552',1);this.line([[3,4],[3,-7]],'#8a7552',1);this.ctx.beginPath();this.ctx.ellipse(0,-7,3,2.4,0,Math.PI,0);this.ctx.strokeStyle='#5f7d4a';this.ctx.lineWidth=1.6;this.ctx.stroke();}
    else if(style==='orchard'){for(let i=0;i<4;i++){const x=-10+(i%2)*20-(i>1?0:0),y=(i<2?-3:3);this.ctx.save();this.ctx.translate(x+(i>1?5:-5),y);this.ctx.scale(.42,.42);this.tree(false,.7+i*.05);this.ctx.restore();this.ellipse(x+(i>1?5:-5)+2,y-14,1.2,1.2,L.autumn>.5||L.summer>.5?'#d4644f':'#f1c6d0');}}
    else if(style==='park'){
      // The outer castle park: lawn, a clipped hedge, a few old trees and now and then a pond with a swan.
      const h=hash(t.x*3,t.y*7);this.diamond(0,0,20,10,this.lawn('#9cbb76'));this.line([[-20,0],[0,10],[20,0]],'#5f7d4a',1.4);
      if(h<.3){this.ellipse(2,1,9,3.6,'#a9cbc6');this.ellipse(2,.4,7,2.6,'#bcd9d3');this.ellipse(4,-.6,1.6,1,'#fbfaf4');this.line([[5.2,-.8],[5.6,-2.6]],'#fbfaf4',.8);}
      else{for(let i=0;i<2;i++){const x=(hash(i,t.x+t.y)-.5)*22,y=(hash(t.y-i,t.x)-.5)*8;this.ctx.save();this.ctx.translate(x,y);this.ctx.scale(.5,.5);this.tree(false,.85+i*.1);this.ctx.restore();}}
      if(h>.85){this.rect(-6,3,7,1.2,'#8a6a4c');this.rect(-6,4.2,1,1.6,'#6c5038');this.rect(0,4.2,1,1.6,'#6c5038');}
    }
    else{this.diamond(0,0,18,9,'#5f7d4a');for(let k=1;k<4;k++){const f=k/4;this.line([[-18*f,0],[0,-9*f],[18*f,0]],'#8fae6a',1.6);}this.ellipse(0,0,2,1,'#d8cfae');this.person(0,1,'#a37b5f',3);}
  }
  // The island's castle: curtain walls with battlements, round towers with pointed roofs, a keep and a gate.
  // It grows by adding towers, a gatehouse, a palace wing and lights rather than by simply getting bigger.
  castleKeep(year,level=0,renovating=false){
    const stone='#ddd6c1',stoneDark='#bcb49c',roof=year>=1750?'#6f9a8c':'#5f6f7a',roofDark=shadeColor(roof,.8),stage=level>=4?3:level>=3?2:level>=2?1:0;
    // From the first step on, a low outer wall rings the castle.
    if(level>=1){const o=[[-30,2],[0,17],[30,2],[0,-13]];for(let i=0;i<4;i++){const a=o[i],b=o[(i+1)%4];if(i<2)continue;this.poly([a,b,[b[0],b[1]-5],[a[0],a[1]-5]],i===2?'#d3ccb6':'#c4bca4');}}
    const merlons=(a,b,h)=>{for(let i=0;i<=6;i++){const u=i/6,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u-h;this.rect(x-1,y-2.2,2,2.2,stone);}};
    const wall=(a,b,h,face)=>{this.poly([a,b,[b[0],b[1]-h],[a[0],a[1]-h]],face);this.line([[a[0],a[1]-h],[b[0],b[1]-h]],'#c9c2ab',.6);merlons(a,b,h);};
    const tower=(x,y,r,h,flag=false)=>{
      this.ellipse(x,y,r,r*.5,stoneDark);this.rect(x-r,y-h,r,h,stone);this.rect(x,y-h,r,h,stoneDark);this.ellipse(x,y-h,r,r*.5,'#cfc8b2');
      this.window([[x-r*.45,y-h*.55],[x-r*.05,y-h*.55],[x-r*.05,y-h*.55-3.4],[x-r*.45,y-h*.55-3.4]],'#6d7a72');
      this.poly([[x-r-1.2,y-h],[x,y-h-r*2.8],[x,y-h+r*.5]],roof);this.poly([[x,y-h-r*2.8],[x+r+1.2,y-h],[x,y-h+r*.5]],roofDark);this.snow([[x-r-1.2,y-h],[x,y-h-r*2.8],[x,y-h+r*.5]]);this.snow([[x,y-h-r*2.8],[x+r+1.2,y-h],[x,y-h+r*.5]],true);
      if(flag)this.islandFlag(x,y-h-r*2.8,.55);
    };
    this.diamond(0,1,24,12,'#b9b39b');
    // Back towers and walls first, then the keep, then the front.
    tower(0,-11,4.2,22,stage>=1);
    wall([-19,-1],[0,-10.5],10,stoneDark);wall([0,-10.5],[19,-1],10,stoneDark);
    // The keep.
    const kh=26+stage*4;
    this.poly([[-9,-3],[0,1.5],[0,1.5-kh],[-9,-3-kh]],stone);this.poly([[0,1.5],[9,-3],[9,-3-kh],[0,1.5-kh]],stoneDark);
    this.poly([[-11,-3-kh],[0,-14-kh],[11,-3-kh],[0,3-kh]],roof);this.poly([[0,-14-kh],[11,-3-kh],[0,3-kh]],roofDark);this.snow([[-11,-3-kh],[0,-14-kh],[0,3-kh]]);this.snow([[0,-14-kh],[11,-3-kh],[0,3-kh]],true);
    for(let i=0;i<2+Math.min(stage,1);i++){this.window([[-7,-9-i*8],[-4,-7.5-i*8],[-4,-12-i*8],[-7,-13.5-i*8]],'#6d7a72');this.window([[3,-7.5-i*8],[6,-9-i*8],[6,-13.5-i*8],[3,-12-i*8]],'#5f6c65');}
    this.islandFlag(0,-14-kh,.8);
    if(stage>=2){
      // A light palace wing with tall windows in front of the keep.
      this.poly([[-14,2],[-2,8],[-2,-8],[-14,-14]],'#ece4cf');this.poly([[-16,-14],[-8,-19],[0,-14],[-2,-8]],'#8f6f5a');this.snow([[-16,-14],[-8,-19],[0,-14],[-2,-8]]);
      for(let i=0;i<3;i++)this.window([[-12+i*3.6,0+i*1.8],[-10+i*3.6,1+i*1.8],[-10+i*3.6,-6+i*1.8],[-12+i*3.6,-7+i*1.8]],'#7d8f88');
    }
    wall([-19,-1],[0,8.5],8,stone);wall([0,8.5],[19,-1],8,stoneDark);
    // The gate, with a gatehouse from the renaissance on.
    this.poly([[-12,3.5],[-7,6],[-7,-1],[-12,-3.5]],'#6f5a40');this.ctx.save();this.ctx.beginPath();this.ctx.ellipse(-9.5,-1.3,2.5,1.6,0,Math.PI,0);this.ctx.fillStyle='#6f5a40';this.ctx.fill();this.ctx.restore();
    if(stage>=1){this.poly([[-14,4.5],[-5,9],[-5,-9],[-14,-13.5]],'#d3ccb6');merlons([-14,4.5-18],[-5,9-18],0);}
    tower(-19,-1,4.8,16+stage*3,stage>=1);tower(19,-1,4.8,16+stage*3,stage>=1);
    // Torches by the gate and on the towers.
    for(const [x,y] of [[-13,-6],[-6,-2],[-19,-20-stage*3],[19,-20-stage*3]]){this.line([[x,y+3],[x,y]],'#6f5a40',1);this.ellipse(x,y-1,1.2,1.6,this.light.darkness>.2?'#ffcf6a':'#d9a24e');this.lampLight(x,y-1,this.currentTile);}
    if(stage>=1)tower(0,9,4.4,13+stage*2,stage>=3);
    if(stage>=3){this.ellipse(-24,8,6,2.4,'#a8c4bd');this.ellipse(24,8,6,2.4,'#a8c4bd');}
    if(level>=3){tower(-8,-16,3.6,34,true);}
    if(level>=5){const colors=['#d4644f','#e2c26a','#5c8fc0','#8cc07a','#c98fb0'];for(let i=0;i<5;i++){const x=-17+i*8.5,y=-12+Math.abs(i-2)*-1.2,sway=this.reduced?0:Math.sin(this.time*2+i)*1;this.line([[x,y],[x,y-7]],'#6f5a40',.6);this.poly([[x,y-7],[x+4+sway,y-6],[x,y-4.6]],colors[i]);}}
    if(level>=6){const kh=26+stage*4,dy=-14-kh;this.ellipse(0,dy-1,6,4.6,'rgba(190,225,235,.85)');this.ellipse(-1.6,dy-2.6,2,1.4,'rgba(255,255,255,.7)');if(this.light.darkness>.2)this.lampLight(0,dy-1,this.currentTile);}
    if(level>=7){for(const [x,y] of [[-15,-1],[9,1],[-4,5]])this.poly([[x,y],[x+5,y+2.5],[x+5,y],[x,y-2.5]],'#3f5f7a');this.ellipse(-8,-16-34-3,3,1.2,'#7f9f62');}
    if(renovating){
      // Scaffolding up the right side, with a little crane.
      for(let k=0;k<4;k++){this.line([[6+k*4,6-k*2],[6+k*4,-30-k*2]],'#a08a64',.8);}for(let k=0;k<6;k++){this.line([[6,2-k*6],[18,-4-k*6]],'#a08a64',.6);}
      const sw=this.reduced?0:Math.sin(this.time*.5)*.2;this.line([[22,0],[22,-44]],'#c95b4c',1.2);this.ctx.save();this.ctx.translate(22,-44);this.ctx.rotate(-.2+sw);this.line([[-14,0],[10,0]],'#c95b4c',1);this.line([[-12,0],[-12,9]],'#6e6a62',.4);this.rect(-13.5,9,3,2,'#bcb49c');this.ctx.restore();
    }
  }
  palace(grand,v){
    const year=this.sim.year;
    if(!grand){this.house(v,2);for(const x of [-9,-4])this.line([[x,-1+(x+9)*.5],[x,-12+(x+9)*.5]],'#efe6cc',1.6);this.poly([[-12,-12],[-1,-6],[-1,-8],[-12,-14]],'#c8b48c');this.islandFlag(0,-51,.9);return;}
    if(year<1250&&!this.royal){this.castle();this.islandFlag(-14,-58,.9);return;}
    if(this.royal){for(const side of [-1,1]){const x=side*44;this.poly([[x-9,2],[x,6],[x,-30],[x-9,-34]],'#e8dfc2');this.poly([[x,6],[x+9,2],[x+9,-34],[x,-30]],'#c9c8aa');this.poly([[x-11,-34],[x,-47],[x+11,-34],[x,-28]],'#6f8a8c');this.islandFlag(x,-47,.6);}}
    if(year>=1750){
      // Side wings reach out to both sides, each with its own roof and windows.
      for(const side of [-1,1]){const x=side*31;
        this.poly([[x-12,-1],[x,5],[x,-17],[x-12,-23]],'#e4d9b4');this.poly([[x,5],[x+12,-1],[x+12,-23],[x,-17]],'#c3c6a5');this.poly([[x-14,-23],[x-1,-31],[x+14,-23],[x+1,-15]],year>=1950?'#6f8a8c':'#7e9271');
        for(let k=0;k<2;k++)this.window([[x-9+k*5,-7+k*2.5],[x-6+k*5,-5.5+k*2.5],[x-6+k*5,-12+k*2.5],[x-9+k*5,-13.5+k*2.5]],'#8e9b82');}
    }
    this.diamond(0,0,26,13,'#c9c39b');
    this.poly([[-21,-3],[0,8],[0,-25],[-21,-36]],'#e1d5ae');
    this.poly([[0,8],[21,-3],[21,-36],[0,-25]],'#bfc3a0');
    this.poly([[-25,-36],[-4,-51],[25,-36],[4,-22]],'#7e9271');
    this.poly([[-25,-36],[-4,-51],[4,-22]],'#96a17a');
    for(let i=0;i<3;i++){const x=-16+i*6;this.window([[x,-13+i*3],[x+3,-11+i*3],[x+3,-19+i*3],[x,-21+i*3]],'#8e9b82');}
    for(let i=0;i<3;i++){const x=5+i*6;this.window([[x,-11-i*3],[x+3,-13-i*3],[x+3,-21-i*3],[x,-19-i*3]],'#7b967f');}
    this.poly([[-3,6],[4,2],[4,-11],[-3,-7]],'#9b8964');
    for(const x of [-20,19]){this.rect(x-3,-42,6,20,'#dbd0a8');this.poly([[x-6,-41],[x,-53],[x+6,-41]],year>=1950?'#6f8a8c':'#8d9a70');if(year>=1950)this.islandFlag(x,-53,.6);}
    if(year>=1750){
      // A green copper dome with a golden finial.
      this.ellipse(0,-52,11,9,'#8fae9f');this.ellipse(-3,-55,6,5,'#a8c4b6');this.line([[0,-61],[0,-68]],'#c9a24e',1.4);this.ellipse(0,-69,1.6,1.6,'#e0bb55');
    }
    this.islandFlag(-3,year>=1750?-68:-48,1);
    if(year>=1950){this.line([[-21,-36],[0,-25],[21,-36]],'#d8b45c',1);this.ellipse(0,15,9,3.5,'#b9b39b');this.ellipse(0,14.5,7,2.6,'#a8c4bd');if(!this.reduced)this.ellipse(0,9-Math.abs(Math.sin(this.time*2))*4,1.2,2,'rgba(226,241,238,.9)');}
    this.line([[-9,8],[0,13],[9,8]],'#ddd0a7',2);
    this.ellipse(-18,4,3,1.5,'#8da16a');this.ellipse(18,4,3,1.5,'#8da16a');
  }
  castle(){
    this.poly([[-22,-3],[0,8],[22,-3],[22,-27],[0,-16],[-22,-27]],'#b9bca1');
    this.poly([[-22,-3],[0,8],[0,-16],[-22,-27]],'#d4cbb0');
    for(const [x,y]of [[-20,-3],[0,7],[20,-3]]){
      this.poly([[x-5,y],[x,y+3],[x+5,y],[x+5,y-38],[x,y-41],[x-5,y-38]],'#cbc7ab');
      this.poly([[x,y+3],[x+5,y],[x+5,y-38],[x,y-35]],'#abb69c');
      for(let i=0;i<3;i++)this.rect(x-5+i*4,y-42,2,5,'#dcd2b5');
      this.window([[x-1,y-18],[x+1,y-17],[x+1,y-26],[x-1,y-27]],'#7e9079');
    }
    this.poly([[-7,-1],[-2,2],[-2,-10],[-7,-13]],'#8d7d59');
    this.line([[0,-35],[0,-54]],'#a1936b',1);this.poly([[0,-54],[11,-50],[0,-46]],'#c5ab70');
  }
  library(){
    this.poly([[-18,-3],[0,6],[18,-3],[0,-12]],'#cac3a0');
    this.poly([[-17,-4],[0,4],[0,-18],[-17,-26]],'#d9cfad');this.poly([[0,4],[17,-4],[17,-26],[0,-18]],'#b5bda0');
    this.poly([[-21,-25],[0,-38],[21,-25],[0,-14]],'#889775');
    for(let i=0;i<3;i++)this.line([[-13+i*5,-6+i*2.5],[-13+i*5,-20+i*2.5]],'#e7dab7',2);
    this.poly([[3,-5],[8,-7],[8,-19],[3,-17]],'#7e8f78');
    this.poly([[7,-25],[12,-27],[17,-24],[12,-22]],'#e8dbb5');this.line([[12,-27],[12,-22]],'#a69f7b',.7);
  }
  school(){
    if(this.archStyle==='classical'){this.library();return;}
    this.poly([[-19,-3],[0,7],[19,-3],[19,-23],[0,-33],[-19,-23]],'#d8c9a4');
    this.poly([[0,7],[19,-3],[19,-23],[0,-13]],'#b8c0a0');
    this.poly([[-22,-23],[0,-37],[22,-23],[0,-11]],'#a47e66');
    for(let i=0;i<3;i++)this.poly([[-15+i*5,-12+i*2.5],[-12+i*5,-10.5+i*2.5],[-12+i*5,-16+i*2.5],[-15+i*5,-17.5+i*2.5]],'#e3d7a4');
    this.poly([[3,2],[8,-1],[8,-12],[3,-9]],'#8a9b7f');
    this.line([[16,-22],[16,-43]],'#a2936b',1);this.poly([[16,-43],[25,-40],[16,-37]],'#c9b371');
    this.diamond(-4,8,12,6,'#c4b68c');this.person(-9,7,'#b79874',1);this.person(-3,10,'#98a079',2);
  }
  scienceCenter(){
    this.poly([[-22,-3],[-2,7],[21,-4],[1,-15]],'#bdc8ad');
    this.poly([[-21,-4],[-2,6],[-2,-11],[-21,-21]],'#dce0c5');this.poly([[-2,6],[20,-5],[20,-22],[-2,-11]],'#9fb8aa');
    this.poly([[-22,-21],[-2,-11],[21,-22],[0,-33]],'#c9d4bb');
    this.ellipse(1,-26,12,6,'#adc7b9');this.ellipse(1,-29,10,9,'#cbdcc8');
    this.line([[1,-37],[1,-22]],'#92b0a1',.8);this.line([[-7,-30],[9,-25]],'#b8cec0',.8);
    for(let i=0;i<4;i++)this.poly([[-17+i*4,-10+i*2],[-15+i*4,-9+i*2],[-15+i*4,-14+i*2],[-17+i*4,-15+i*2]],'#8daea1');
    this.line([[17,-25],[17,-40]],'#a0ac93',1);this.ellipse(17,-40,5,2,'#d8dfc1');
    this.line([[16,-40],[21,-45]],'#94a58d',1);this.ellipse(21,-45,1.4,1.4,'#cfc896');
  }
  factory(){
    this.poly([[-20,-5],[0,5],[20,-5],[0,-15]],'#b0ae8c');
    this.poly([[-19,-6],[0,4],[0,-15],[-19,-25]],'#b7a38b');this.poly([[0,4],[19,-6],[19,-25],[0,-15]],'#9aab97');
    this.poly([[-21,-24],[-14,-33],[-7,-27],[0,-35],[9,-27],[21,-25],[0,-13]],'#819283');
    for(let i=0;i<3;i++)this.poly([[-15+i*5,-10+i*2.5],[-12+i*5,-8+i*2.5],[-12+i*5,-14+i*2.5],[-15+i*5,-16+i*2.5]],'#d9cb96');
    this.poly([[12,-19],[18,-22],[18,-49],[12,-46]],'#a18c75');this.poly([[9,-21],[12,-19],[12,-46],[9,-48]],'#c0a387');
    for(let i=0;i<4;i++){const f=(this.time*.25+i*.25)%1;this.ellipse(14+f*12,-50-f*30,3+f*6,2+f*4,`rgba(196,199,177,${(1-f)*.6})`);}
  }
  powerplant(){
    this.poly([[-15,-5],[0,3],[15,-5],[0,-13]],'#b5b395');
    this.poly([[-14,-6],[0,1],[0,-18],[-14,-25]],'#c0c1a2');this.poly([[0,1],[14,-6],[14,-25],[0,-18]],'#9cae98');
    this.ellipse(0,-22,14,6,'#bbc7ad');this.poly([[-2,-20],[3,-28],[1,-22],[5,-23],[0,-15],[1,-20]],'#e6cf85');
    this.line([[-10,-22],[-10,-42],[-4,-42],[-4,-23]],'#a3a590',3);
    const spin=this.activityTime*2;this.ellipse(10,-4,4,4,'#7f9481');this.line([[10-Math.cos(spin)*3,-4-Math.sin(spin)*3],[10+Math.cos(spin)*3,-4+Math.sin(spin)*3]],'#c4c8a1',1.3);
    if(this.sim.era>=4){this.ellipse(0,-28,9,3,'#b3c9a244');this.ellipse(0,-32,7,2,'#dce9b8');}
    else for(let i=0;i<3;i++){const f=(this.time*.3+i*.33)%1;this.ellipse(-7+f*8,-45-f*16,2+f*3,2+f*2,`rgba(229,231,211,${(1-f)*.6})`);}
  }
  solar(){
    for(const x of [-10,5]){this.line([[x,0],[x,-10]],'#8f9e84',1);this.poly([[x-6,-13],[x+7,-8],[x+5,1],[x-8,-4]],'#779792');this.line([[x-6,-8],[x+5,-3]],'#bbd0b44f',.7);this.line([[x,-10],[x-1,-1]],'#bbd0b455',.7);}
  }
  turbine(){
    this.ellipse(2,2,9,3,'#78977a19');this.line([[0,0],[0,-46]],'#c5c9ae',2.7);
    const c=this.ctx;c.save();c.translate(0,-45);c.rotate(this.activityTime*.65);
    for(let i=0;i<3;i++){c.rotate(TAU/3);this.poly([[0,0],[-2,-22],[2,-19],[2,-2]],'#e2e3c8');}this.ellipse(0,0,2,2,'#a2b39a');c.restore();
  }
  windmill(){
    this.poly([[-8,0],[0,4],[9,0],[5,-24],[-5,-28]],'#d4c7a5');this.poly([[-9,-25],[0,-36],[9,-25]],'#929776');
    const c=this.ctx;c.save();c.translate(2,-23);c.rotate(this.activityTime*.4);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);this.line([[0,0],[0,-20]],'#a59066',1.2);this.poly([[0,-7],[5,-7],[5,-20],[0,-20]],'#d9cc9c');this.line([[1,-12],[5,-12]],'#b6a980',.7);}this.ellipse(0,0,2,2,'#978766');c.restore();
  }
  statue(variant=0){
    this.ellipse(3,4,16,5,'rgba(40,55,40,.12)');this.diamond(0,1,14,7,'#c3bba3');this.poly([[-14,1],[0,8],[0,10],[-14,3]],'#a8a089');this.poly([[0,8],[14,1],[14,3],[0,10]],'#958d77');
    this.ctx.save();this.ctx.translate(0,-2);this.ctx.scale(1.55,1.55);this.statueFigure(variant);this.ctx.restore();
  }
  statueFigure(variant=0){
    const [body,face,shade,shine]=STATUE_MATERIALS[Math.min(3,Math.floor(variant*4))];
    this.diamond(0,0,12,6,'#c7c5a7');this.poly([[-6,-1],[0,2],[6,-1],[6,-10],[0,-13],[-6,-10]],'#b6b79c');
    const style=Math.floor((variant*100+this.sim.seed)%3);
    if(style===0){this.poly([[-4,-11],[-3,-22],[0,-29],[4,-21],[4,-11]],body);this.ellipse(0,-30,3,4,face);}
    else if(style===1){this.poly([[-4,-12],[-3,-31],[0,-40],[4,-30],[4,-12]],body);this.poly([[0,-40],[4,-30],[4,-12],[0,-10]],shade);}
    else{ // A hare sitting up, ears raised: recognisable from every zoom level.
      this.poly([[-4,-28],[-5.5,-38],[-2.5,-38.5],[-1,-28]],body);this.poly([[-1.4,-28],[.6,-38],[3,-36.6],[1,-27]],shade);
      this.poly([[-5.5,-11],[-5,-18],[-3,-24],[1,-24],[5.5,-18],[6,-11],[0,-9.5]],body);this.poly([[1,-24],[5.5,-18],[6,-11],[1.5,-10]],shade);
      this.ellipse(-2,-26,4.2,3.6,body);this.ellipse(-3.6,-26.6,.7,.8,shade);this.line([[-4.6,-12],[-4.2,-18]],shine,1.1);this.ellipse(6.4,-12.2,1.9,1.7,face);
    }
    this.ellipse(6,1,2,1,'#c9b77d');
  }
  garden(){
    this.diamond(0,-2,21,10,this.lawn('#a1b47a'));this.line([[-17,-3],[0,5],[17,-3]],'#d6c69d',2);
    for(let i=0;i<8;i++){const x=(hash(i,4)-.5)*28,y=(hash(i,8)-.5)*10;this.ellipse(x,y,2.2,1.3,i%3?'#bca5a1':'#e6d09b');}
    this.ellipse(0,-5,5,2,'#b8c4a0');this.ellipse(0,-6,3.3,1.3,'#8fb5a2');
    this.line([[10,2],[15,-1]],'#a2936a',2.5);
  }
  theater(){
    if(this.archStyle==='classical'){
      this.diamond(0,0,24,12,'#cabb9a');
      for(let i=0;i<4;i++){const w=22-i*4,y=-3-i*2;this.line([[-w,2],[-w+3,y-7],[0,y-14],[w-3,y-7],[w,2]],i%2?'#e2d4af':'#c8c3a4',2.3);}
      this.diamond(0,3,12,5,'#b8aa85');this.person(-4,0,'#bca076');this.person(5,2,'#9ca67a');return;
    }
    this.diamond(0,0,22,11,'#c9b692');
    this.poly([[-18,-3],[0,6],[18,-3],[0,-12]],'#b79c7b');
    this.poly([[-18,-3],[-18,-23],[0,-32],[18,-23],[18,-3],[13,-6],[13,-20],[0,-26],[-13,-20],[-13,-6]],'#c9b9a1');
    this.poly([[-12,-5],[0,1],[12,-5],[0,-11]],'#a68371');this.line([[-13,-19],[0,-25],[13,-19]],'#e0cda4',2);
    this.person(-4,-7,'#bc9671',3);this.person(5,-5,'#8f9a72',1);
  }
  church(large){
    if(!large){this.diamond(0,0,9,4,'#c4b995');this.rect(-3,-11,6,11,'#d1c39f');this.poly([[-7,-11],[0,-19],[7,-11]],'#999e74');this.line([[0,-17],[0,-25]],'#a89c6f',1);this.ellipse(0,-25,2,2,'#d6bc7b');return;}
    this.poly([[-15,-4],[0,4],[15,-4],[15,-23],[0,-31],[-15,-23]],'#d5ccb0');
    this.poly([[-19,-23],[-3,-39],[19,-23],[3,-14]],'#899a7b');
    this.poly([[3,-2],[11,-6],[11,-34],[3,-30]],'#c0c2a1');
    this.poly([[-4,-6],[3,-2],[3,-30],[-4,-34]],'#e0d3b2');
    this.poly([[-7,-33],[3,-47],[14,-33],[3,-27]],'#8d9b76');
    this.line([[3,-45],[3,-58]],'#a89d71',1.3);this.line([[-1,-53],[7,-53]],'#a89d71',1.3);
    this.poly([[-8,-6],[-2,-3],[-2,-14],[-8,-17]],'#9ba68a');this.ellipse(7,-22,2,3,'#d7bf85');
  }
  tree(original,v,bloom=false){
    const c=this.ctx;
    this.ellipse(5,3,original?23:15,original?8:5,'#556f3a19');
    if(!original && v<.5){
      this.line([[0,1],[0,-29]],'#7c7650',2.7);
      this.poly([[-13,-8],[0,-31],[13,-8]],'#6f8758');
      this.poly([[-11,-17],[0,-39],[11,-17]],'#829866');
      this.poly([[-8,-26],[0,-45],[8,-26]],'#93a570');
      this.line([[0,-39],[0,-11]],'#9caf762b',1);
      if(this.light.winter>0){const snow=`rgba(246,248,249,${(this.light.winter*.9).toFixed(3)})`;this.poly([[-5,-34],[0,-45],[5,-34],[0,-37]],snow);this.poly([[-9,-21],[-3,-27],[1,-24],[-5,-19]],snow);}
      return;
    }
    const s=original?1.23:.85;c.save();c.scale(s,s);
    if(!this.capturing&&!this.reduced)c.transform?.(1,0,-this.bendAt(this.currentTile,v)/40,1,0,0);
    this.line([[0,0],[-1,-23],[-8,-35]],'#756b45',4);
    this.line([[-1,-15],[7,-29],[12,-36]],'#80764b',2.7);
    this.line([[-1,-21],[-10,-28]],'#756b45',2.2);
    // Late autumn strips most trees; in winter they stand bare with snow on the branches.
    const Lt=this.light||{},bare=!original&&(Lt.winter>.5||Lt.autumn>.62&&v>.42);
    if(bare){
      for(const [a,b,w] of [[[-8,-35],[-13,-44],1.6],[[-8,-35],[-3,-47],1.4],[[12,-36],[17,-45],1.4],[[12,-36],[8,-48],1.2],[[-1,-23],[3,-41],1.6],[[3,-41],[-1,-52],1],[[3,-41],[9,-51],1],[[-10,-28],[-17,-33],1.2]])this.line([a,b],'#6e6444',w);
      if(Lt.winter>.5){for(const [x,y] of [[-13,-44],[-3,-47],[17,-45],[8,-48],[-1,-52],[9,-51],[-17,-33]])this.ellipse(x,y+.6,2.4,1,'#f6f8fa');this.ellipse(4,2,10,3,'rgba(246,248,250,.8)');}
      else{for(const [x,y] of [[-12,-42],[9,-49],[16,-43]].filter((_,i)=>(v*10+i)%3<2))this.ellipse(x,y,2.2,1.6,this.leaf('#c98a3e'));for(let i=0;i<5;i++)this.ellipse(-8+i*4,2+(i%2),2,.8,['#c98a3e','#b5652e','#d9a24e'][i%3]);
        if(!this.reduced)this.live(()=>{for(let i=0;i<2;i++){const f=(this.time*.15+v*3+i*.5)%1;this.ellipse(-10+i*16+Math.sin(f*8+i)*4,-42+f*44,1.3,.8,'#c98a3e');}});}
      c.restore();return;
    }
    this.ellipse(0,-40,19,15,this.leaf('#6f8752'));
    this.ellipse(-12,-35,12,12,this.leaf('#7e965c'));
    this.ellipse(13,-37,13,11,this.leaf('#789151'));
    this.ellipse(-6,-48,13,11,this.leaf('#8da368'));
    this.ellipse(8,-49,11,9,this.leaf('#98ad71'));
    this.ellipse(-16,-41,7,7,this.leaf('#8fa66a'));
    this.ellipse(16,-42,8,8,this.leaf('#91a763'));
    this.ellipse(1,-37,10,9,this.leaf('#819856'));
    this.ellipse(-5,-48,4,2,this.leaf('#a7b97755'));
    // Spring blossom: little clusters of pink and white all over the crown.
    if(this.light.spring>.2&&!bloom){const a=Math.min(1,this.light.spring*1.2);for(const [i,[x,y]] of [[-12,-40],[-4,-50],[8,-47],[14,-38],[2,-36],[-15,-33],[-7,-43],[5,-53],[16,-45],[-2,-41],[10,-40],[-17,-40]].entries()){if((v*13+i)%5<1.2)continue;const col=(i+Math.floor(v*4))%3?`rgba(244,200,210,${a.toFixed(3)})`:`rgba(250,244,240,${a.toFixed(3)})`;for(let k=0;k<3;k++)this.ellipse(x+[0,1.6,-1.4][k],y+[0,1,1.2][k],1.5,1.2,col);}}
    if(original&&bloom){
      for(const [i,[x,y]] of [[-14,-40],[-7,-49],[3,-53],[13,-46],[17,-36],[5,-38],[-5,-32],[-17,-32],[9,-29]].entries()){
        const color=i%2?'#f3d6c5':'#f7e7d1';
        for(let petal=0;petal<4;petal++){const a=petal*Math.PI/2;this.ellipse(x+Math.cos(a)*1.8,y+Math.sin(a)*1.8,1.8,1.5,color);}
        this.ellipse(x,y,1,1,'#cbaa71');
      }
      if(!this.reduced)for(let i=0;i<3;i++){const f=(this.time*.12+i*.32)%1;this.ellipse(-12+i*11+Math.sin(f*6+i)*3,-37+f*43,1.2,.7,'#eed5bfaa');}
    }
    if(original){this.line([[-11,5],[7,10]],'#897c58',1.6);this.line([[-11,3],[7,8]],'#b4aa79',2.3);this.line([[-8,5],[-8,8]],'#7e7650',1.1);this.line([[4,8],[4,11]],'#7e7650',1.1);}
    c.restore();
  }
  // A tree canopy is a real silhouette in front of the windows behind it.
  recordLightBlocker(building){
    const m=this.ctx.getTransform?.();if(!m||typeof m.a!=='number')return;
    const base=this.screenPoint(0,0),center=this.screenPoint(0,building==='forest'?-34:-40);if(!base||!center)return;
    const scale=Math.hypot(m.a,m.b),original=building==='original-tree'||building==='origin';
    const rx=(building==='forest'?27:original?26:19)*scale,ry=(building==='forest'?19:original?20:17)*scale;
    this.lightBlockers.push({x:center[0],y:center[1],rx,ry,depth:base[1]});
  }
  // A mountain hides the lit windows behind it: three ellipses, narrower towards the top.
  recordPeak(h){
    const m=this.ctx.getTransform?.(),base=this.screenPoint(0,6);if(!m||typeof m.a!=='number'||!base)return;const scale=Math.hypot(m.a,m.b);
    for(const [up,wide] of [[.16,23],[.45,14],[.74,8]]){const at=this.screenPoint(-3,-h*up);this.lightBlockers.push({x:at[0],y:at[1],rx:wide*scale,ry:h*.22*scale,depth:base[1]});}
  }
  // How far a crown leans: the wind, and whoever just shook the tree. The old tree has seen worse and bends half as much.
  bendAt(t,v=0){if(this.reduced)return 0;const p=t?this.p(t.x,t.y):{x:v*400,y:v*150};return windAt(this,p.x,p.y)*TREE_BEND*(t?.building==='original-tree'?.5:1)+shakeOf(this,t);}
  leaf(color){return seasonalLeaf(color,this.light);}
  // Lawns of gardens and parks disappear under the same snow as the meadows around them.
  lawn(color){const w=(this.light?.winter||0)>.25?Math.round(this.light.winter*8)/8*.82:0;if(!w)return color;return'#'+[[1,232],[3,237],[5,232]].map(([i,snow])=>{const v=parseInt(color.slice(i,i+2),16);return Math.round(v+(snow-v)*w).toString(16).padStart(2,'0');}).join('');}
  // Record a window or lamp in screen pixels, so the night layer can light exactly that shape.
  screenPoint(x,y){const m=this.ctx.getTransform?.();if(!m||typeof m.a!=='number')return null;return[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f];}
  window(points,color){
    this.poly(points,color);
    if(!this.capturing&&this.light.darkness<.15||!this.currentTile)return;
    // Not every window is lit: each has its own habits, and later at night more lights go out. Castles keep theirs on.
    const t=this.currentTile,grand=t.castle||['palace','manor','royal-palace'].includes(t.building),n=this.windowTile===t?++this.windowNumber:(this.windowTile=t,this.windowNumber=0),habit=hash(t.x*7+n,t.y*13-n);
    if(!this.capturing&&!grand&&habit>.62-this.lateHours()&&awakeHome(this)!==t)return;
    const mapped=points.map(([x,y])=>this.screenPoint(x,y)),base=this.screenPoint(0,0);if(mapped.every(Boolean)&&base)this.litWindows.push({tile:t,points:mapped,baseY:base[1],unit:this.zoom*this.dpr,grand,habit});
  }
  lavaLight(x,y,size=1){if(!this.capturing&&this.light.darkness<.1)return;const p=this.screenPoint(x,y);if(!p)return;const m=this.ctx.getTransform();this.litLava.push({x:p[0],y:p[1],scale:Math.hypot(m.a,m.b)*size});}
  lampLight(x,y,tile=null){
    if(!this.capturing&&this.light.darkness<.15)return;const p=this.screenPoint(x,y),base=this.screenPoint(0,0);if(!p)return;const m=this.ctx.getTransform();
    this.litLamps.push({x:p[0],y:p[1],baseY:base?.[1]??p[1],scale:Math.hypot(m.a,m.b),tile});
  }
  treasureChest(t){
    const p=this.p(t.x,t.y),c=this.ctx;c.save();c.translate(p.x+11,p.y+3);
    this.ellipse(1,2,7,2.5,'#5a5a3d22');
    this.poly([[-5,-1],[0,1.5],[0,-3.5],[-5,-6]],'#8d6542');this.poly([[0,1.5],[5,-1],[5,-6],[0,-3.5]],'#74543a');
    this.poly([[-5,-6],[0,-3.5],[2,-10],[-3,-12.5]],'#a37a4f');this.line([[-2.5,-4.6],[-2.5,-.4]],'#d8b45c',1);
    this.ellipse(-1,-5,3,1.3,'#f1d77a');
    if(!this.reduced)for(let i=0;i<3;i++){const f=(this.time*.5+i*.33)%1;this.ellipse(-1+Math.sin(i*2+f*4)*3,-7-f*10,.9,.9,`rgba(255,236,160,${(1-f)*.9})`);}
    c.restore();
  }
  // The village square grows with the island: a fire circle, a fountain, later a bandstand and lanterns.
  townSquare(t){
    const year=this.sim.year,role=squareRole(t),c=this.ctx;
    const planter=(x,y)=>{this.rect(x-3,y-2,6,3,'#a7957a');this.ellipse(x,y-5,4.5,4,this.leaf('#7e965c'));this.ellipse(x+1.5,y-7,3,2.6,this.leaf('#91a763'));};
    const bench=(x,y)=>{this.line([[x-5,y],[x+5,y-5]],'#8f7a58',1.8);this.line([[x-5,y-3],[x+5,y-8]],'#a58e66',1.2);};
    const lamp=(x,y)=>{if(year<1880)return;this.line([[x,y],[x,y-14]],'#5f6b62',1);this.ellipse(x,y-15,1.8,1.8,this.light.darkness>.2?'#ffe6a6':'#e8e2c2');this.lampLight(x,y-15,null);};
    if(role==='centre'){
      if(year<120){
        this.ellipse(0,0,8,4,'#9c8e72');this.ellipse(0,-.5,5,2.5,'#6f5e4b');for(const [x,y] of [[-12,1],[11,-2],[0,7]])this.line([[x-4,y],[x+4,y-1]],'#8a7552',2.4);
      }else if(year<1750){
        this.ellipse(0,1,11,5.5,'#b9b39b');this.ellipse(0,0,9.5,4.5,'#a8c4bd');this.rect(-1.2,-12,2.4,12,'#c9c3aa');this.ellipse(0,-12,4,1.8,'#bdb69c');
        if(!this.reduced)for(let i=0;i<4;i++){const f=(this.time*.9+i*.25)%1,a=i*Math.PI/2;this.ellipse(Math.cos(a)*f*6,-13+f*12-Math.sin(f*Math.PI)*5,.9,.9,`rgba(226,241,238,${(1-f)*.9})`);}
      }else{
        // A bandstand with a striped roof, where someone is always tuning an instrument.
        this.poly([[-12,0],[0,6],[12,0],[0,-6]],'#c4b796');
        for(const [x,y] of [[-9,0],[0,4.5],[9,0],[0,-4.5]])this.line([[x,y],[x,y-15]],'#efe9d8',1.3);
        this.poly([[-14,-15],[0,-24],[14,-15],[0,-9]],'#b8644f');this.poly([[-14,-15],[0,-9],[0,-24]],'#c97b6b');this.line([[0,-24],[0,-28]],'#8c5a48',1);
        this.person(-3,1,'#7f9481',1);this.person(3,0,'#c09870',2);
      }
      lamp(17,2);
    }else if(role==='market'){
      const awning=['#c97b6b','#7fa3a8','#e2c26a'];
      for(const [i,[x,y]] of [[-8,-2],[7,2]].entries()){this.line([[x-5,y+2],[x-5,y-9]],'#8a7552',1);this.line([[x+5,y-3],[x+5,y-14]],'#8a7552',1);this.poly([[x-7,y-8],[x+7,y-15],[x+8,y-12],[x-6,y-5]],awning[i]);this.poly([[x-5,y],[x+5,y-5],[x+5,y-3],[x-5,y+2]],'#b29b74');this.ellipse(x-1,y-2,1.5,1,'#d7a25a');this.ellipse(x+2,y-3,1.5,1,'#9cae6a');}
      this.person(0,6,'#a37b5f',3);lamp(-18,1);
    }else if(role==='garden'){
      // A small park on the square: a pond with ducks, flower beds and two trees.
      this.ellipse(-4,2,10,4.5,'#9fbfb2');this.ellipse(-4,1.5,8,3.4,'#b3d2c6');
      const swim=this.reduced?0:Math.sin(this.time*.6)*3;this.ellipse(-6+swim,0,1.8,1.1,'#f2efe4');this.ellipse(-4.6+swim,-.8,.9,.8,'#3f6b4c');this.ellipse(-1-swim,2.4,1.6,1,'#a07c55');
      for(let i=0;i<7;i++)this.ellipse(8+i*1.8,4-i*1.6,1.3,1.1,['#d58f7a','#e2c26a','#c98fb0'][i%3]);
      c.save();c.translate(12,-6);c.scale(.5,.5);this.tree(false,.7);c.restore();c.save();c.translate(-15,-4);c.scale(.45,.45);this.tree(false,.62);c.restore();
      lamp(16,6);
    }else if(role==='monument'&&t.monument){
      this.ellipse(0,1,9,4.5,'#c8bd98');this.monumentStatue(t.monument);bench(-13,5);bench(13,4);
    }else if(role==='monument'){
      // A sundial until the island raises its first statue here.
      this.ellipse(0,1,9,4.5,'#c8bd98');this.poly([[-3,0],[0,1.5],[3,0],[3,-7],[0,-5.5],[-3,-7]],'#d9d1b8');this.ellipse(0,-7,4,1.8,'#c9c1a8');this.line([[0,-7],[2,-11]],'#8a7552',1);
      bench(-13,5);bench(13,4);this.person(13,3,'#c09870',5);
    }else if(role==='back'){
      planter(-12,-1);planter(12,-1);bench(0,3);this.person(-2,2,'#899e78',4);
      // The island's own flag on the square.
      const id=islandIdentity(this.sim),wave=this.reduced?0:Math.sin(this.time*2.4)*1.2;
      this.line([[6,-2],[6,-34]],'#6d675a',1);this.poly([[6,-34],[19,-33+wave],[19,-25+wave],[6,-26]],id.main);this.poly([[6,-27.6],[19,-26.6+wave],[19,-25+wave],[6,-26]],id.second);this.ellipse(12.5,-30+wave*.5,1.8,1.8,id.second);
    }else{
      // The front stays low, so the square is never hidden: a flower bed and a bench.
      this.diamond(0,1,9,4.5,'#b9a77d');for(let i=0;i<6;i++)this.ellipse(-5+i*2,1+(i%2?-1:1),1.3,1.1,['#d58f7a','#e2c26a','#c98fb0'][i%3]);
      bench(-13,6);bench(13,-4);lamp(0,-8);
    }
  }
  // Loose trees and shrubs on empty ground; they simply make way when something is built.
  meadowTree(t){
    this.currentTile=t;const p=this.p(t.x,t.y),c=this.ctx,v=hash(t.y*3,t.x*7),dx=(hash(t.x,t.y*9)-.5)*20,dy=(hash(t.x*9,t.y)-.5)*7;
    c.save();c.translate(p.x+dx,p.y+dy);
    if(v<.35){this.ellipse(0,0,7,2.5,'#55703a18');this.ellipse(0,-3,6,4,this.leaf('#86a062'));this.ellipse(3,-4,4,3,this.leaf('#9bb173'));}
    else{c.scale(.55,.55);this.tree(false,v);}
    c.restore();
  }
  // Statues stand tall: a stepped plinth, a little fence with chains, flower boxes and a name plate, and a figure half again as big.
  // A smooth closed shape through the given points, for figures that should not look like polygons.
  blob(points,color){const c=this.ctx,n=points.length;c.beginPath();const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let m=mid(points[n-1],points[0]);c.moveTo(m[0],m[1]);for(let i=0;i<n;i++){const p=points[i],q=points[(i+1)%n],mm=mid(p,q);c.quadraticCurveTo(p[0],p[1],mm[0],mm[1]);}c.closePath();c.fillStyle=color;c.fill();}
  // Statues: a classical pedestal (base, die and cornice) with a bronze or stone figure that reads at a glance.
  monumentStatue(kind){
    const L=this.light||{},flower=L.winter>.6?'#eef1f3':L.autumn>.5?'#d9822b':'#d4644f',stone='#d6cfb9',stoneSide='#b7af98',stoneDark='#a29a83';
    this.ellipse(4,5,22,7,'rgba(40,55,40,.12)');
    this.diamond(0,2,18,9,'#c9c1a8');
    for(const [x,y] of [[-12,5],[12,5]]){this.rect(x-3,y-2,6,2.4,'#8a6a4c');for(let i=0;i<3;i++)this.ellipse(x-2+i*2,y-2.6,1.1,1,i%2?flower:'#f2e6b8');}
    const box=(L,H,lift,top,side,front)=>this.isoBox(L,L,H,lift,top,side,front);
    box(12,3,0,'#e0d9c4',stoneSide,stoneDark);box(8.5,12,3,stone,stoneSide,stoneDark);box(11,2,15,'#e6e0cc',stoneSide,stoneDark);
    const plate=this.isoBox(8.5,8.5,0,9,stone,stoneSide,stoneDark).at;this.poly([plate(4.25,-1.6,6),plate(4.25,1.6,6),plate(4.25,1.6,9.5),plate(4.25,-1.6,9.5)],'#b89a5e');
    this.ctx.save();this.ctx.translate(0,-17);this.monumentFigure(kind);this.ctx.restore();
  }
  monumentFigure(kind){
    const [bronze,light,dark,shine]=STATUE_MATERIALS[(Math.abs(this.sim.seed)+Math.max(0,['founder','hand','watcher','chicken','cat','flame'].indexOf(kind)))%4],stone=light,stoneShade=bronze;
    this.ellipse(0,0,6,2.6,dark);
    if(kind==='founder'){
      // The first resident: coat, hat and a hoe over the shoulder.
      this.blob([[-3.6,0],[-2.6,-9],[-1,-9],[-.8,0]],dark);this.blob([[.6,0],[1,-9],[2.8,-9],[3.4,0]],bronze);
      this.blob([[-5,-7],[-4.4,-17],[-2,-20],[2.4,-20],[4.6,-17],[5,-7],[0,-6]],bronze);this.blob([[0,-20],[2.4,-20],[4.6,-17],[5,-7],[0,-6]],dark);
      this.line([[-4.4,-17],[-6,-11],[-5,-7]],bronze,2);this.line([[4.4,-17],[6.4,-21],[5.5,-25]],light,1.8);
      this.ellipse(0,-23,2.6,2.8,light);this.ellipse(.8,-23,1.5,2.6,bronze);
      this.ellipse(0,-25.6,4.6,1.4,dark);this.blob([[-2.6,-25.8],[-2.2,-29],[2.2,-29],[2.6,-25.8]],bronze);
      this.line([[7.5,-34],[2,-6]],'#4a3a2a',1);this.poly([[7.5,-34],[11,-33],[10.5,-31.5],[7.2,-32]],dark);
      this.line([[-3.8,-16],[-3.2,-9]],shine,.5);
    }else if(kind==='cat'){
      // The lighthouse cat, sitting tall, tail curled round its paws.
      this.blob([[-5,0],[-5.4,-7],[-3.6,-13],[0,-15],[3.4,-13],[4.8,-7],[4.4,0]],bronze);this.blob([[0,-15],[3.4,-13],[4.8,-7],[4.4,0],[1,0]],dark);
      this.blob([[-3.2,-14],[-3.6,-19],[-1.4,-21],[1.6,-21],[3.6,-19],[3,-14],[0,-13]],light);
      this.poly([[-3.2,-19.5],[-3.4,-24],[-1,-21]],bronze);this.poly([[3.2,-19.5],[3.4,-24],[1,-21]],dark);
      this.ellipse(-1.2,-18,.5,.7,'#e8d27a');this.ellipse(1.2,-18,.5,.7,'#e8d27a');
      this.ctx.beginPath();this.ctx.moveTo(4,-1);this.ctx.quadraticCurveTo(9,-2,7,-8);this.ctx.quadraticCurveTo(6,-11,8,-12);this.ctx.strokeStyle=bronze;this.ctx.lineWidth=1.6;this.ctx.lineCap='round';this.ctx.stroke();
      this.line([[-3.6,-11],[-4.2,-4]],shine,.5);
    }else if(kind==='chicken'){
      // The sacred chicken in stone: plump, tail feathers up, a proud comb.
      this.blob([[-6,-4],[-4,-11],[2,-12],[6,-9],[5,-3],[0,-1]],stone);this.blob([[2,-12],[6,-9],[5,-3],[0,-1],[1,-7]],stoneShade);
      for(let i=0;i<3;i++)this.blob([[-5,-8],[-9-i,-15+i*2],[-7.5-i,-16+i*2],[-4,-10]],i%2?stoneShade:stone);
      this.ellipse(5.4,-14,2.6,2.6,stone);this.poly([[7.6,-14.6],[10,-14],[7.6,-13.2]],'#d9a24e');this.blob([[4,-16.4],[4.8,-18.6],[5.8,-17.4],[6.8,-18.4],[7,-16.2]],'#c0574d');this.ellipse(6.2,-14.6,.45,.45,'#3f3a36');
      this.line([[-1,-1],[-1.4,1]],'#8a8270',.7);this.line([[2,-1],[2.4,1]],'#8a8270',.7);
    }else if(kind==='hand'){
      // The invisible hand: a stone hand reaching up from a cloud.
      this.blob([[-11,-2],[-8,-7],[-2,-8],[4,-7],[10,-5],[11,-1],[4,1],[-6,1]],'#f2f3ee');this.blob([[-8,-6],[-3,-10],[2,-9],[0,-5]],'#ffffff');
      this.blob([[-3,-6],[-3.2,-16],[3,-16],[3.2,-6]],stone);this.blob([[0,-16],[3,-16],[3.2,-6],[0,-6]],stoneShade);
      for(let i=0;i<4;i++){const x=-3+i*1.9,top=-25+Math.abs(i-1.4)*1.6;this.blob([[x-.9,-15.6],[x-.8,top+1],[x,top],[x+.8,top+1],[x+.9,-15.6]],i>1?stoneShade:stone);}
      this.blob([[3,-13],[5.6,-17],[6.4,-15.6],[4,-10.5]],stoneShade);
    }else if(kind==='watcher'){
      // For whoever did nothing: an empty pedestal top with a bench, and two flowers someone keeps bringing.
      this.line([[-9,-1],[-1,3]],'#8f7a58',1.8);this.line([[-9,-4],[-1,0]],'#a58e66',1.2);this.ellipse(4,-2,2.6,1.2,'#d58f7a');this.ellipse(-2,-2,2,1,'#e2c26a');
    }else{
      // The great fire, remembered as a flame in gilded bronze.
      this.blob([[-5,0],[-6,-8],[-3,-15],[-1,-12],[0,-22],[2,-14],[4,-17],[5.5,-8],[4.5,0]],'#b88a4a');
      this.blob([[-3,0],[-3.4,-7],[-1,-11],[0,-8],[1.2,-15],[2.6,-9],[3,0]],'#d9b26a');this.blob([[-1,0],[-1.2,-5],[.4,-9],[1.4,-5],[1,0]],'#f2d79a');
    }
  }
  watchtower(){
    this.ellipse(4,4,14,5,'#58654418');
    for(const [x,y] of [[-7,0],[7,0],[0,4],[0,-4]])this.line([[x,y],[x*.5,y*.5-34]],'#7f6a4f',1.6);
    for(let k=1;k<4;k++){const f=k/4;this.line([[-7+3.5*f,-34*f],[7-3.5*f,-34*f]],'#9b8463',1);}
    this.poly([[-9,-34],[0,-30],[9,-34],[0,-38]],'#a08a64');this.line([[0,-37.4],[0,-56]],'#7f6a4f',1.1);
    // Two people on the lookout, under the roof and behind the railing.
    this.person(-2.8,-34.4,'#a37b5f',1);this.person(3.2,-33.8,'#7f9481',2);
    for(const side of [-1,1]){this.line([[side*8.4,-34],[side*8.4,-54]],'#8d7757',1.2);this.line([[side*8.4,-38.6],[0,-34.8]],'#9b8463',1.1);this.line([[side*4.2,-36.7],[side*4.2,-32.2]],'#9b8463',.7);}this.line([[0,-34.8],[0,-30.2]],'#8d7757',1.1);
    this.poly([[-11.5,-53.5],[0,-48.6],[0,-63]],'#b8574a');this.poly([[0,-48.6],[11.5,-53.5],[0,-63]],'#97402f');this.snow([[-11.5,-53.5],[0,-63],[11.5,-53.5],[0,-57]]);this.islandFlag(0,-62,.6);
  }
  roseGarden(){
    this.diamond(0,0,22,11,this.lawn('#9fb47a'));for(const [a,b] of [[[-20,0],[0,-10]],[[0,-10],[20,0]],[[20,0],[0,10]],[[0,10],[-20,0]]])this.line([a,b],'#5f7d4a',3);
    for(let i=0;i<14;i++){const x=(hash(i,3)-.5)*30,y=(hash(i,5)-.5)*14;this.ellipse(x,y-2,2.2,1.8,'#6f8f4f');this.ellipse(x,y-3,1.3,1.1,['#e48aa0','#d4644f','#f1c6d0','#f3e9c8'][i%4]);}
    this.line([[-4,4],[-4,-10]],'#8a7552',1);this.line([[4,4],[4,-10]],'#8a7552',1);this.ctx.beginPath();this.ctx.ellipse(0,-10,4,3,0,Math.PI,0);this.ctx.strokeStyle='#6f8f4f';this.ctx.lineWidth=2;this.ctx.stroke();for(let i=0;i<5;i++)this.ellipse(-4+i*2,-12+Math.abs(i-2)*.8,1,1,'#e48aa0');
  }
  grandFountain(){
    this.diamond(0,0,22,11,'#d9d1b3');this.ellipse(0,1,16,7,'#b9b39b');this.ellipse(0,0,14,6,'#8fc0c8');this.ellipse(0,-6,7,3,'#c9c3aa');this.ellipse(0,-7,6,2.4,'#a8d0d6');this.rect(-1.5,-16,3,9,'#d9d1b3');this.ellipse(0,-16,3,1.3,'#c9c3aa');
    if(!this.reduced)for(let i=0;i<10;i++){const f=(this.time*.8+i/10)%1,a=i/10*Math.PI*2;this.ellipse(Math.cos(a)*f*11,-17+f*16-Math.sin(f*Math.PI)*8,1,1,`rgba(226,241,245,${(1-f)*.95})`);}
  }
  carillon(){
    this.ellipse(4,4,14,5,'#58654418');
    this.poly([[-6,-2],[0,1],[0,-40],[-6,-43]],'#ddd2b4');this.poly([[0,1],[6,-2],[6,-43],[0,-40]],'#bdb699');
    this.poly([[-5,-30],[0,-28],[0,-36],[-5,-38]],'#5d564b');const swing=this.reduced?0:Math.sin(this.time*2)*1.2;this.ellipse(-2.5+swing,-32,1.8,2.2,'#c9a24e');
    this.ellipse(3,-20,2.4,2.4,'#f3eedd');this.line([[3,-20],[3,-22]],'#3f3a36',.6);this.poly([[-8,-43],[0,-54],[8,-43],[0,-40]],'#6f8a8c');this.line([[0,-54],[0,-58]],'#c9a24e',1);
  }
  watermill(){
    this.ellipse(4,4,15,5,'#58654418');
    this.poly([[-12,-2],[0,4],[0,-14],[-12,-20]],'#d9c7a6');this.poly([[0,4],[10,-1],[10,-19],[0,-14]],'#b8a586');this.poly([[-14,-19],[-2,-30],[12,-19],[0,-12]],'#8a6a4c');
    const c=this.ctx;c.save();c.translate(12,-6);c.rotate(this.reduced?0:this.time*1.4);for(let i=0;i<8;i++){c.rotate(Math.PI/4);this.line([[0,0],[0,-9]],'#7a6248',1.2);this.rect(-1.5,-10,3,3,'#9b8463');}c.restore();this.ellipse(12,-6,2,2,'#6f5a40');
    this.window([[-8,-6],[-4,-4],[-4,-10],[-8,-12]],'#7d937c');
  }
  zoo(){
    const t=this.reduced?0:this.time;
    this.diamond(0,0,22,11,this.lawn('#b9c58f'));for(const [a,b] of [[[-22,0],[0,-11]],[[0,-11],[22,0]],[[22,0],[0,11]],[[0,11],[-22,0]]])this.line([a,b],'#8a7552',.9);
    this.line([[-11,-5.5],[11,5.5]],'#8a7552',.8);
    // Giraffe, elephant and a pool of penguins.
    const gx=-10+Math.sin(t*.3)*2;this.ellipse(gx,-6,4,2.4,'#d9a858');this.line([[gx+3,-7],[gx+6,-19]],'#d9a858',2.2);this.ellipse(gx+6.6,-19.5,2,1.3,'#d9a858');for(const lx of [-2,2])this.line([[gx+lx,-4],[gx+lx,0]],'#b88a45',1);this.ellipse(gx-1,-6.5,1,.8,'#9c6d36');this.ellipse(gx+1.6,-5.4,.9,.7,'#9c6d36');
    const ex=8+Math.sin(t*.2)*1.5;this.ellipse(ex,-5,5.5,4,'#9a9c98');this.ellipse(ex+5,-6,2.6,2.6,'#9a9c98');this.line([[ex+7,-5],[ex+8,-1+Math.sin(t*1.4)]],'#9a9c98',1.6);this.ellipse(ex+3,-7,1.8,2.2,'#888a86');for(const lx of [-3,2])this.line([[ex+lx,-2],[ex+lx,1]],'#858782',2);
    this.ellipse(1,6,7,3,'#8fbcc8');for(let i=0;i<3;i++){const px=-3+i*3,hop=this.reduced?0:Math.abs(Math.sin(t*3+i))*1.5;this.ellipse(px,4-hop,1,1.6,'#2f3236');this.ellipse(px,4.4-hop,.6,1,'#f2f0ea');}
  }
  // The grounds next to a special building: enclosures for the zoo, big rides for the theme park, a plaza for the rest.
  // Only some homes deep among the fields are farms; the others stay ordinary houses.
  nearFields(t){let n=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])if(this.sim.tile(t.x+dx,t.y+dy)?.building==='farm')n++;return n>=3&&hash(t.x*3+1,t.y*5+2)<.5;}
  // Among the fields people live in farmhouses: long and low under one big roof, with a barn door and a haystack.
  farmhouse(t){
    const L=26,W=12,H=7,R=9,h=hash(t.x,t.y),wall=['#efe4cc','#e6d6b8','#d9c6a6'][Math.floor(h*3)],roof=this.sim.year<1400?'#bda46c':['#9b4f3f','#7a4b3a','#5e6b63','#8a6a4c'][Math.floor(h*11)%4];
    this.ellipse(4,4,20,6,'rgba(40,55,40,.12)');
    if(h<.7){const hx=-18,hy=4;this.ellipse(hx,hy,5,2,'#5a5a3d22');this.poly([[hx-5,hy],[hx,hy-10],[hx+5,hy]],'#d8b45c');this.line([[hx-2.6,hy-4],[hx+2.6,hy-4]],'#b8943c',.7);}
    const box=this.isoBox(L,W,H,0,wall,shadeColor(wall,.92),shadeColor(wall,.8)),at=box.at,ridgeA=at(-L/2-1,0,H+R),ridgeB=at(L/2+1,0,H+R);
    this.poly([at(-L/2-1,-W/2-1.5,H-1),at(L/2+1,-W/2-1.5,H-1),ridgeB,ridgeA],shadeColor(roof,.82));
    this.poly([at(L/2,-W/2,H),at(L/2,W/2,H),at(L/2,0,H+R)],shadeColor(wall,.8));
    const loft=at(L/2,0,H+R*.4);this.rect(loft[0]-1.2,loft[1]-2.4,2.4,2.4,'#6f5a40');
    this.poly([at(-L/2-1,W/2+1.5,H-1),at(L/2+1,W/2+1.5,H-1),ridgeB,ridgeA],roof);this.snow([at(-L/2-1,W/2+1.5,H-1),at(L/2+1,W/2+1.5,H-1),ridgeB,ridgeA]);
    this.line([ridgeA,ridgeB],shadeColor(roof,.7),.8);
    this.poly([at(2,W/2,0),at(7,W/2,0),at(7,W/2,5.4),at(2,W/2,5.4)],'#6f5a40');this.line([at(4.5,W/2,0),at(4.5,W/2,5.4)],'#5a4632',.5);
    for(const u of [-9,-4])this.window([at(u,W/2,2),at(u+2.4,W/2,2),at(u+2.4,W/2,4.4),at(u,W/2,4.4)],'#7d8f8a');
    const chimney=at(-L/3,0,H+R*.72);this.rect(chimney[0]-1,chimney[1]-5,2,5,'#8a6a5a');
    if(this.sim.year>=1900&&h>.82){const sx=20,sy=-2;this.rect(sx-3,sy-20,6,20,'#c9cfd0');this.rect(sx,sy-20,3,20,'#aeb5b7');this.ellipse(sx,sy-20,3,1.4,'#8f9a9c');}
  }
  // A walled monastery: a small church with a bell tower around a green cloister, and a monk tending herbs.
  monastery(t){
    const stone='#d8cfb8',dark=shadeColor(stone,.82);
    this.ellipse(5,5,20,6,'rgba(40,55,40,.12)');
    this.diamond(0,0,19,9.5,'#a9bf86');this.diamond(0,1,11,5.5,'#8fae6a');
    for(const [a,b,f] of [[[-19,0],[0,-9.5],stone],[[0,-9.5],[19,0],dark]])this.poly([a,b,[b[0],b[1]-5],[a[0],a[1]-5]],f);
    const box=this.isoBox(14,8,11,0,stone,dark,shadeColor(stone,.72),[-11,3,4]),at=box.at;
    this.poly([at(-11,-4,11),at(3,-4,11),at(3,0,17),at(-11,0,17)],'#8a6a5a');this.poly([at(-11,4,11),at(3,4,11),at(3,0,17),at(-11,0,17)],'#9b7a68');this.snow([at(-11,4,11),at(3,4,11),at(3,0,17),at(-11,0,17)]);
    this.poly([at(3,-4,11),at(3,4,11),at(3,0,17)],shadeColor(stone,.72));this.window([at(3,-1,5),at(3,1,5),at(3,1,9),at(3,-1,9)],'#7d8f8a');
    const tw=at(-9,0,17);this.rect(tw[0]-2.5,tw[1]-10,5,10,stone);this.rect(tw[0],tw[1]-10,2.5,10,dark);this.poly([[tw[0]-3.4,tw[1]-10],[tw[0],tw[1]-17],[tw[0]+3.4,tw[1]-10]],'#7a6a5a');this.ellipse(tw[0],tw[1]-7,1,1.2,'#5f4a3c');
    for(const [x,y] of [[7,4],[10,2],[12,5]])this.ellipse(x,y,1.6,1.1,'#6f8f4f');this.person(9,6,'#6e5a44',3);
  }
  // A gothic cathedral near the square; for seventy years it grows inside its scaffolding.
  cathedral(t){
    const stone='#d9d1bd',dark=shadeColor(stone,.82),since=this.sim.year-(t.cathedralFrom??t.builtYear??this.sim.year),k=Math.max(.18,Math.min(1,since/CATHEDRAL_YEARS)),L=30,W=13,H=22*k,R=12*k;
    this.ellipse(6,6,26,8,'rgba(40,55,40,.12)');
    const box=this.isoBox(L,W,H,0,stone,dark,shadeColor(stone,.72)),at=box.at;
    if(k>.5){this.poly([at(-L/2,-W/2,H),at(L/2-4,-W/2,H),at(L/2-4,0,H+R),at(-L/2,0,H+R)],'#6f7f8a');this.poly([at(-L/2,W/2,H),at(L/2-4,W/2,H),at(L/2-4,0,H+R),at(-L/2,0,H+R)],'#7d8e99');this.snow([at(-L/2,W/2,H),at(L/2-4,W/2,H),at(L/2-4,0,H+R),at(-L/2,0,H+R)]);}
    for(let i=0;i<5;i++){const u=-L/2+3+i*5;this.window([at(u,W/2,H*.25),at(u+2,W/2,H*.25),at(u+2,W/2,H*.75),at(u+1,W/2,H*.85),at(u,W/2,H*.75)],'#8fa6b8');}
    // Two west towers with spires and a rose window between them.
    for(const v of [-W/2+2.5,W/2-2.5]){const b=at(L/2-1,v,0),th=(28+12*k)*k;this.rect(b[0]-3,b[1]-th,6,th,stone);this.rect(b[0],b[1]-th,3,th,dark);if(k>.85){this.poly([[b[0]-3.4,b[1]-th],[b[0],b[1]-th-16],[b[0]+3.4,b[1]-th]],'#6f7f8a');this.snow([[b[0]-3.4,b[1]-th],[b[0],b[1]-th-16],[b[0]+3.4,b[1]-th]]);}}
    const rose=at(L/2,0,H*.7);this.ellipse(rose[0],rose[1],2.6,3,'#c98fb0');this.ellipse(rose[0],rose[1],1.2,1.4,'#e2c26a');
    if(k<1){
      // Scaffolding around the unfinished walls and a wooden treadwheel crane.
      for(let i=0;i<6;i++){const u=-L/2+i*6;this.line([at(u,W/2+1.5,0),at(u,W/2+1.5,H+8)],'#a08a64',.7);}for(let j=1;j<4;j++)this.line([at(-L/2,W/2+1.5,j*(H+8)/4),at(L/2,W/2+1.5,j*(H+8)/4)],'#a08a64',.6);
      const cr=at(-L/2+2,-W/2,0);this.line([[cr[0],cr[1]],[cr[0]+2,cr[1]-H-22]],'#6e5a40',1.4);this.line([[cr[0]+2,cr[1]-H-22],[cr[0]+18,cr[1]-H-16]],'#6e5a40',1.2);this.line([[cr[0]+18,cr[1]-H-16],[cr[0]+18,cr[1]-H-6]],'#6e6a62',.5);
    }
  }
  // A small airfield: three tiles of runway along the x axis, a terminal with a tower, and a plane now and then.
  airfield(t){
    const i=t.runway??1,f=[.894,.447],v=[-.894,.447],P=(a,c)=>[f[0]*a+v[0]*c,f[1]*a+v[1]*c],L=this.light||{};
    this.diamond(0,0,22,11,L.winter>.6?'#e4e9e4':'#a9bf86');
    this.poly([P(-13,-4.5),P(13,-4.5),P(13,4.5),P(-13,4.5)],'#7d8580');
    for(let k=0;k<2;k++)this.line([P(-9+k*12,0),P(-4+k*12,0)],'#f2efe4',.8);
    if(i===0)for(let k=0;k<4;k++)this.line([P(-11,-3+k*2),P(-8,-3+k*2)],'#f2efe4',.6);
    if(i===2)for(let k=0;k<4;k++)this.line([P(8,-3+k*2),P(11,-3+k*2)],'#f2efe4',.6);
    if(i===0){const [x,y]=P(0,-10);this.rect(x-6,y-6,12,6,'#e6e2d6');this.rect(x,y-6,6,6,'#c9c5b8');this.window([[x-5,y-4],[x-1,y-4],[x-1,y-2],[x-5,y-2]],'#9fc4d6');this.rect(x+3,y-15,3,9,'#d9d5c8');this.rect(x+2,y-17,5,2.4,'#9fc4d6');this.lampLight(x+4.5,y-17,t);}
    if(i===1){const [x,y]=P(-4,-9);this.line([[x,y],[x,y-9]],'#7d8580',.7);this.poly([[x,y-9],[x+6,y-8],[x,y-7]],'#e48a3a');
      // The plane: rolls down the runway, lifts off and climbs out of view, then a while later lands again.
      const cyc=this.reduced?.2:((this.time*.02+t.x*.1)%1);if(cyc<.55){const u=cyc/.55,a=-30+u*110,alt=Math.max(0,a-6)*.9,[px,py]=P(a,0);this.enqueueActor(this.p(t.x,t.y).y+30,()=>{const c=this.ctx;c.save();c.translate(this.p(t.x,t.y).x+px,this.p(t.x,t.y).y+py-2-alt);this.ellipse(0,alt?alt+4:3,6,1.6,'rgba(40,50,45,.18)');this.ellipse(0,0,6.5,1.8,'#f4f4f0');this.poly([[-1,-.4],[2,-.4],[-2,6],[-4,6]],'#dfe3e4');this.poly([[-1,.2],[2,.2],[-2,-5.5],[-4,-5.5]],'#cfd4d6');this.poly([[-6,0],[-4.6,0],[-6.6,-3.4]],'#c95b4c');this.ellipse(4.6,-.3,1,.6,'#7fb6d6');c.restore();});}}
  }
  // While the residents build your gift, a wrapped present floats over the site with a soft ring around the plot.
  // What stands keeps a red bow, so you can always find your own presents back.
  giftMarkers(){
    if(this.posing)return;
    for(const t of this.visibleTiles||[]){
      if(!t.commissioned)continue;const p=this.p(t.x,t.y);
      if(t.buildSite){
        const beat=this.reduced?.5:(this.time*.6+t.x*.1)%1,bob=this.reduced?0:Math.sin(this.time*2+t.x)*2.4;
        this.enqueueActor(p.y-12,()=>{const c=this.ctx;for(const f of [beat,(beat+.5)%1]){c.beginPath();c.ellipse(p.x,p.y,22+f*17,11+f*8.5,0,0,Math.PI*2);c.strokeStyle=`rgba(212,100,79,${((1-f)*.75).toFixed(3)})`;c.lineWidth=1.8;c.stroke();}});
        this.enqueueActor(p.y+60,()=>{const c=this.ctx,x=0,y=0;c.save();c.translate(p.x,p.y-50+bob);c.scale(1.7,1.7);this.poly([[x-3,y+7],[x+3,y+7],[x,y+11]],'#d4644f');this.rect(x-5,y-4,10,8,'#d4644f');this.rect(x-1,y-4,2,8,'#f2d36b');this.rect(x-5.6,y-5.6,11.2,2.4,'#c64a42');this.rect(x-1,y-5.6,2,2.4,'#f2d36b');this.ellipse(x-2.2,y-7,2.2,1.3,'#f2d36b');this.ellipse(x+2.2,y-7,2.2,1.3,'#f2d36b');c.restore();});
      }else if(isGiftArt(t.building)||['watchtower','rose-garden','grand-fountain','carillon'].includes(t.building)){
        const x=p.x-1,y=p.y+13,sway=this.reduced?0:Math.sin(this.time*1.6+t.x)*.5;
        this.enqueueActor(p.y+13,()=>{this.line([[x,y],[x,y-8]],'#8a6a4c',1.1);this.poly([[x,y-8],[x-4.6,y-10.8],[x-4.6,y-5.4]],'#d4543f');this.poly([[x,y-8],[x+4.6,y-10.8],[x+4.6,y-5.4]],'#c2452f');this.line([[x,y-8],[x-2+sway,y-2.6]],'#d4543f',1.1);this.line([[x,y-8],[x+2.2+sway,y-3]],'#c2452f',1.1);this.ellipse(x,y-8,1.4,1.4,'#f2d36b');});
      }
    }
  }
  // The only words that may stay: what they are building for you, and where.
  drawGiftLabels(){
    const news=this.giftNews;if(news&&this.time>news.until)this.giftNews=null;
    for(const t of this.visibleTiles||[]){
      const fresh=this.giftNews&&this.giftNews.x===t.x&&this.giftNews.y===t.y;if(!t.commissioned||!t.buildSite&&!fresh)continue;
      const p=this.point(t.x,t.y);this.landmarkLabel(`JE ${giftName(t.buildSite?.type||t.building).toUpperCase()}`,p.x,p.y-(t.buildSite?78:64)*this.zoom);
    }
  }
  // A tall brick warehouse with a stepped gable, loading doors and a hoist beam; from 1900 a crane stands beside it.
  warehouse(t){
    const brick=['#a8664f','#9a5d4a','#b2745a'][Math.floor(hash(t.x,t.y)*3)],L=20,W=16,H=20,R=11;
    this.ellipse(5,5,20,6,'rgba(40,55,40,.12)');
    const box=this.isoBox(L,W,H,0,brick,shadeColor(brick,.86),shadeColor(brick,.74)),at=box.at,ridgeBack=at(-L/2,0,H+R),ridgeFront=at(L/2,0,H+R);
    this.poly([at(-L/2,-W/2,H),at(L/2,-W/2,H),ridgeFront,ridgeBack],shadeColor(brick,.62));
    this.poly([at(-L/2,W/2,H),at(L/2,W/2,H),ridgeFront,ridgeBack],shadeColor(brick,.7));
    // The stepped gable on the front: four steps up each side and a small cap.
    const steps=[];for(let k=0;k<=3;k++){const v=-W/2+k*W/8,hk=H+R*(k+1)/4.4;steps.push(at(L/2,v,H+R*k/4.4),at(L/2,v,hk));}
    steps.push(at(L/2,-W/16,H+R),at(L/2,W/16,H+R));for(let k=3;k>=0;k--){const v=W/2-k*W/8,hk=H+R*(k+1)/4.4;steps.push(at(L/2,v,hk),at(L/2,v,H+R*k/4.4));}
    this.poly([at(L/2,-W/2,H),...steps,at(L/2,W/2,H)],shadeColor(brick,.74));
    // Loading doors stacked on the front, a hoist beam at the top, and windows on the long side.
    for(let k=0;k<3;k++){const h0=2+k*6.5;this.poly([at(L/2,-2,h0),at(L/2,2,h0),at(L/2,2,h0+4.6),at(L/2,-2,h0+4.6)],'#5f4a3c');}
    const beam=at(L/2,0,H+R*.75),beamEnd=at(L/2+5,0,H+R*.75);this.line([beam,beamEnd],'#4f3b2e',1.4);this.line([beamEnd,[beamEnd[0],beamEnd[1]+8]],'#6e6a62',.5);this.rect(beamEnd[0]-1,beamEnd[1]+8,2,2,'#8a6a4c');
    for(const u of [-6,-1,4])for(const h0 of [4,11])this.window([at(u,W/2,h0),at(u+2.6,W/2,h0),at(u+2.6,W/2,h0+3.6),at(u,W/2,h0+3.6)],'#7d8f8a');
    this.snow([at(-L/2,W/2,H),at(L/2,W/2,H),ridgeFront,ridgeBack]);
    if(this.sim.year>=1900&&hash(t.y,t.x)<.6){const sw=this.reduced?0:Math.sin(this.time*.3+t.x)*.25;this.line([[22,8],[22,-36]],'#c95b4c',1.8);this.line([[19,8],[25,8]],'#6e6a62',1.4);this.ctx.save();this.ctx.translate(22,-36);this.ctx.rotate(-.35+sw);this.line([[-4,0],[22,0]],'#c95b4c',1.6);this.line([[20,0],[20,14]],'#6e6a62',.5);this.rect(18,14,4,3,'#5c8fc0');this.ctx.restore();}
  }
  delightYard(t){
    const p=this.p(t.x,t.y),c=this.ctx,time=this.reduced?0:this.time,{type,i}=t.yardOf,fence=(color='#8a7552')=>{for(const [a,b] of [[[-21,0],[0,-10.5]],[[0,-10.5],[21,0]],[[21,0],[0,10.5]],[[0,10.5],[-21,0]]])this.line([a,b],color,.9);for(const [x,y] of [[-21,0],[0,-10.5],[21,0],[0,10.5],[-10.5,-5.25],[10.5,-5.25],[10.5,5.25],[-10.5,5.25]])this.line([[x,y],[x,y-3]],color,.8);};
    c.save();c.translate(p.x,p.y-1);
    if(type==='statue'||type==='monument'){this.line([[-14,4],[-7,7]],'#a08d6b',1.6);for(let k=0;k<3;k++)this.ellipse(12+k*2,-3-k,1.1,.7,k%2?'#d9bd82':'#b7ad9b');c.restore();return;}
    if(type==='zoo'&&(i<3||i===5)){
      // At dusk the animals settle down gradually: the waking and the sleeping picture melt into each other.
      const asleep=Math.max(0,Math.min(1,((this.light.darkness||0)-.38)/.3)),base=c.globalAlpha;
      this.diamond(0,0,22,11,i===1?'#c7d8d2':'#b9c58f');
      if(asleep>0){c.globalAlpha=base*asleep;
        for(const [x,y,w,col] of [[-6,-2,6,i===1?'#2f3236':i===0?'#9a9c98':i===5?'#d9a858':'#d1a35c'],[6,1,5,i===1?'#2f3236':i===0?'#9a9c98':i===5?'#d9a858':'#d1a35c']]){this.ellipse(x,y,w,w*.45,col);this.ellipse(x+w*.7,y-1,w*.35,w*.3,col);}
        c.save();c.fillStyle='rgba(250,249,240,.75)';c.font='italic 5px Georgia, serif';const bob=this.reduced?0:Math.sin(this.time*1.2)*1.2;c.fillText('z',-2,-8+bob);c.fillText('z',1,-11+bob);c.restore();
        c.globalAlpha=base;}
      if(asleep<1){c.globalAlpha=base*(1-asleep);
        if(i===0){// Elephants by a muddy pool.
          this.ellipse(4,3,9,3.4,'#9cb7ae');for(const [x,ph] of [[-7,0],[8,2]]){const ex=x+Math.sin(time*.25+ph)*1.5;this.ellipse(ex,-4,6,4.4,'#9a9c98');this.ellipse(ex+5.4,-5.6,2.8,2.8,'#9a9c98');this.ellipse(ex+3,-6.4,2,2.6,'#888a86');this.line([[ex+7.6,-4.6],[ex+8.6,-.6+Math.sin(time*1.3+ph)]],'#9a9c98',1.7);for(const lx of [-3.5,2.5])this.line([[ex+lx,-1.2],[ex+lx,1.8]],'#858782',2.2);}
        }else if(i===1){// Penguins on an ice floe, one diving.
          this.ellipse(0,1,14,5.5,'#8fbcc8');this.poly([[-12,-1],[-4,-5],[4,-3],[2,1],[-9,2]],'#f2f5f6');
          for(let k=0;k<5;k++){const px=-9+k*3,hop=this.reduced?0:Math.max(0,Math.sin(time*3+k))*1.8;this.ellipse(px,-3-hop,1.1,1.8,'#2f3236');this.ellipse(px,-2.6-hop,.7,1.1,'#f2f0ea');this.ellipse(px+.6,-4.4-hop,.4,.25,'#e0a040');}
          const dive=(time*.5)%1;if(!this.reduced&&dive<.3)this.ellipse(8,2-Math.sin(dive/.3*Math.PI)*5,1,1.7,'#2f3236');
        }else if(i===5){// Giraffes nibbling at a tall feeder.
          this.line([[8,4],[8,-24]],'#8a7552',1.2);this.ellipse(8,-25,4,2,'#7f9f62');
          for(const [gx,ph] of [[-6,0],[2,1.7]]){const sway=this.reduced?0:Math.sin(time*.4+ph)*1.2;this.ellipse(gx,-6,4.4,2.6,'#d9a858');for(const lx of [-2.6,-1,1.6,3])this.line([[gx+lx,-4],[gx+lx,1.5]],'#b88a45',1);
            this.line([[gx+3,-7.4],[gx+5+sway,-21]],'#d9a858',2.4);this.ellipse(gx+6+sway,-21.6,2.4,1.4,'#d9a858');this.line([[gx+5.2+sway,-22.8],[gx+5+sway,-24.4]],'#9c6d36',.6);
            for(const [sx,sy] of [[-2,-6.6],[0,-5.4],[1.8,-6.8],[gx>0?0:-1,-8]])this.ellipse(gx+sx,sy,.9,.7,'#9c6d36');}
        }else{// A rock with lions and a monkey tree.
          this.poly([[-14,2],[-8,-8],[0,-6],[3,2]],'#b3a68a');this.poly([[0,-6],[3,2],[-2,3]],'#9d917a');
          const lion=(x,y)=>{this.ellipse(x,y,4,2.2,'#d1a35c');this.ellipse(x+3.6,y-1.4,2.4,2.2,'#a8743a');this.ellipse(x+3.9,y-1.2,1.5,1.4,'#d1a35c');};lion(-9,-8.5);lion(-2,1.5);
          c.save();c.translate(11,0);c.scale(.6,.6);this.tree(false,1);c.restore();const sw=this.reduced?0:Math.sin(time*1.8)*3;this.line([[12,-14],[12+sw,-9]],'#6e5a44',.6);this.ellipse(12+sw,-8,1.4,1.6,'#7a5a40');
        }
        c.globalAlpha=base;}
      fence();
    }else if(type==='theme-park'&&i<3){
      this.diamond(0,0,22,11,'#cfc7ac');
      if(i===0){// A ferris wheel, the tallest thing in town.
        const cx=0,cy=-30,R=22,a0=time*.25;this.line([[-8,4],[cx,cy]],'#7d7464',1.6);this.line([[8,4],[cx,cy]],'#7d7464',1.6);
        c.beginPath();c.ellipse(cx,cy,R,R,0,0,Math.PI*2);c.strokeStyle='#c95b4c';c.lineWidth=1.4;c.stroke();
        for(let k=0;k<10;k++){const a=a0+k*Math.PI/5,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;this.line([[cx,cy],[x,y]],'#d9cbb2',.5);this.rect(x-2.4,y,4.8,3.6,['#e2c26a','#5c8fc0','#8cc07a','#c98fb0','#d4644f'][k%5]);if(k%2===0)this.lampLight(x,y+1,t);}
        // At night the wheel is lit with a ring of bulbs.
        if(this.light.darkness>.2)for(let k=0;k<16;k++){const a=a0+k*Math.PI/8;this.lampLight(cx+Math.cos(a)*R,cy+Math.sin(a)*R,t);}
        this.ellipse(cx,cy,2,2,'#7d7464');
      }else if(i===1){// A roller coaster with a train racing round.
        const track=[[-21,2],[-16,-26],[-8,-30],[-2,-10],[4,-6],[10,-20],[16,-16],[20,2]];this.line(track,'#c95b4c',1.8);if(this.light.darkness>.2)for(const [x,y] of track)this.lampLight(x,y,t);for(const [x,y] of track)this.line([[x,y],[x,3]],'#9b9488',.6);
        const u=(time*.18)%1,seg=u*(track.length-1),k=Math.floor(seg),f=seg-k,a=track[k],b=track[Math.min(track.length-1,k+1)];for(let j=0;j<3;j++){const g=Math.max(0,f-j*.12);this.rect(a[0]+(b[0]-a[0])*g-2,a[1]+(b[1]-a[1])*g-3,4,2.6,['#e2c26a','#5c8fc0','#e2c26a'][j]);}
      }else{// A carousel, a candy-floss stall and balloons.
        this.ellipse(-6,3,10,4,'#e2c26a');this.poly([[-17,1],[-6,-12],[5,1]],'#7fa3a8');this.poly([[-6,-12],[5,1],[-6,3]],'#6b8e93');for(let k=0;k<6;k++){const a=time*1.5+k*Math.PI/3;this.line([[-6+Math.cos(a)*7,1+Math.sin(a)*2.6],[-6+Math.cos(a)*7,-4+Math.sin(a)*2.6]],'#d9cbb2',.5);this.ellipse(-6+Math.cos(a)*7,-1+Math.sin(a)*2.6,1.4,1.8,'#f1ead6');}
        this.rect(9,-6,8,6,'#f1ead6');this.poly([[8,-6],[13,-10],[18,-6]],'#c98fb0');this.ellipse(13,-3,1.6,1.6,'#f1c6d0');
        for(let k=0;k<3;k++){const bx=16+k*2,by=-16-k*2+Math.sin(time*2+k)*1;this.line([[15,-6],[bx,by+3]],'#8a8478',.4);this.ellipse(bx,by,1.8,2.2,['#d4644f','#5c8fc0','#e2c26a'][k]);}
      }
      this.person(-14,6,'#b18d6b',1);this.person(14,5,'#879c76',2);
    }else if(type==='church'){
      // The churchyard: a low wall, a yew and more headstones with every generation.
      const owner=this.sim.tile(t.yardOf.x,t.yardOf.y),age=Math.max(0,this.sim.year-(owner?.builtYear??this.sim.year)),graves=Math.min(14,2+Math.floor(age/35));
      this.diamond(0,0,21,10.5,this.light?.winter>.6?'#e4e9e4':'#9fb47a');for(const [a,b] of [[[-21,0],[0,-10.5]],[[0,-10.5],[21,0]],[[21,0],[0,10.5]],[[0,10.5],[-21,0]]])this.line([a,b],'#b5ad96',1.4);
      for(let k=0;k<graves;k++){const row=Math.floor(k/5),col=k%5,x=-11+col*5.4+row*2.4,y=-5+row*4.2-col*1.2;if(k%4===3){this.line([[x,y],[x,y-5]],'#8f8a7e',.9);this.line([[x-1.6,y-3.6],[x+1.6,y-3.6]],'#8f8a7e',.9);}else{this.rect(x-1.2,y-3.6,2.4,3.6,'#b9b3a4');this.ellipse(x,y-3.6,1.2,.7,'#c9c3b4');}}
      this.ctx.save();this.ctx.translate(13,2);this.ctx.scale(.55,.55);this.tree(false,.2);this.ctx.restore();
    }else if(i>=8){
      // The spaceport apron: concrete with markings, fuel tanks or a small control tower.
      this.diamond(0,0,22,11,'#c9c9c2');this.diamond(0,0,18,9,'#d4d4cd');this.line([[-14,0],[14,0]],'#e8c040',.7);this.line([[0,-7],[0,7]],'#e8c040',.7);
      if(i===9){for(const [x,y] of [[-6,-2],[5,1]]){this.rect(x-3.5,y-9,7,9,'#eef0f1');this.rect(x,y-9,3.5,9,'#d2d6d8');this.ellipse(x,y-9,3.5,1.6,'#f6f7f8');this.line([[x-3.5,y-5],[x+3.5,y-5]],'#d9534a',.8);}}
      else if(i===10){this.rect(-3,-22,6,22,'#e3e5e6');this.rect(0,-22,3,22,'#c9cdd0');this.poly([[-6,-22],[0,-26],[6,-22],[0,-19]],'#9fc4d6');this.ellipse(0,-27,1.4,1.4,this.light.darkness>.2?'#ff6b5a':'#d9534a');}
    }else if(i===6){
      // The green ring around the theme park, drawn like the castle park.
      this.castleGarden({x:t.x,y:t.y,gardenStyle:'park'});
    }else if(i===7){
      // Around the zoo the ring stays low: lawn, a hedge and flowers, so nothing blocks the view of the animals.
      const L=this.light||{},flower=L.autumn>.5?'#d9822b':L.winter>.6?'#eef1f3':'#f1c6d0';this.diamond(0,0,20,10,this.lawn('#a9c482'));this.line([[-20,0],[0,10],[20,0]],'#6f8f4f',1.6);
      for(let k=0;k<6;k++)this.ellipse((hash(k,t.x)-.5)*28,(hash(t.y,k)-.5)*10,1.1,.9,k%2?flower:'#f2e6b8');
    }else{
      // A small paved plaza with benches, flower tubs and a lamp.
      this.diamond(0,0,20,10,'#ddd3bd');this.diamond(0,0,15,7.5,'#e8e0cc');
      for(const [x,y] of [[-11,0],[11,0]]){this.ellipse(x,y-1,2.6,1.4,'#8a6a4c');this.ellipse(x,y-2.4,2.4,1.6,'#6f8f4f');this.ellipse(x-.6,y-3,.8,.8,'#d4644f');}
      this.rect(-4,3,8,1.2,'#8a6a4c');this.line([[6,-2],[6,-12]],'#5d5a52',.8);this.ellipse(6,-12.5,1.4,1.4,'#f2e6b8');this.lampLight(6,-12.5,t);
      // In front of the zoo and the theme park: a snack cart and a few visitors.
      if(type==='zoo'||type==='theme-park'){this.rect(-9,-6,7,4,'#f1ead6');this.poly([[-10,-6],[-5.5,-9.5],[-1,-6]],type==='zoo'?'#8cc07a':'#d4644f');this.ellipse(-7,-1.6,1.2,1.2,'#5d5a52');this.ellipse(-3,-1.6,1.2,1.2,'#5d5a52');this.person(2,2,'#b18d6b',i);this.person(-12,4,'#879c76',i+2);if(type==='theme-park')this.ellipse(-12,-6,1.6,2,'#5c8fc0');}
    }
    c.restore();
  }
  themePark(){
    const t=this.reduced?0:this.time;
    this.diamond(0,0,22,11,'#c9c2a8');
    // A roller coaster with a loop and a little train running along it.
    const track=[[-20,0],[-14,-18],[-6,-24],[0,-12],[4,-8]];this.line(track,'#c95b4c',1.6);for(const [x,y] of track)this.line([[x,y],[x,2]],'#9b9488',.6);
    {const cx=9,cy=-14;this.ctx.beginPath();this.ctx.ellipse(cx,cy,6,7,0,0,Math.PI*2);this.ctx.strokeStyle='#c95b4c';this.ctx.lineWidth=1.6;this.ctx.stroke();this.line([[cx,cy+7],[cx,2]],'#9b9488',.6);
      const a=(t*2)%(Math.PI*2);this.rect(cx+Math.cos(a)*6-1.5,cy+Math.sin(a)*7-1.2,3,2.4,'#e2c26a');}
    // Carousel and a swing ride.
    this.ellipse(-8,6,6,2.8,'#e2c26a');this.poly([[-14,4],[-8,-4],[-2,4]],'#7fa3a8');for(let i=0;i<4;i++){const a=t*1.5+i*Math.PI/2;this.ellipse(-8+Math.cos(a)*4.5,5+Math.sin(a)*1.6,.9,1.4,'#f1ead6');}
    this.line([[14,6],[14,-6]],'#7d7464',1);for(let i=0;i<6;i++){const a=t*2.2+i*Math.PI/3,x=14+Math.cos(a)*7,y=-5+Math.sin(a)*2.4;this.line([[14,-6],[x,y+4]],'#9b9488',.4);this.ellipse(x,y+4.5,.9,.9,['#c98fb0','#93a77b','#d4644f'][i%3]);}
  }
  circus(){
    this.ellipse(4,4,22,7,'#58654414');
    for(let i=0;i<8;i++){const a0=Math.PI+i*Math.PI/8,a1=a0+Math.PI/8;this.poly([[Math.cos(a0)*19,Math.sin(a0)*-9.5-2],[Math.cos(a1)*19,Math.sin(a1)*-9.5-2],[0,-34]],i%2?'#f1ead6':'#c95b4c');}
    this.poly([[-19,-2],[19,-2],[17,4],[-17,4]],'#e8dfc8');for(let i=-3;i<=3;i++)this.line([[i*5,-2],[i*5,4]],'#c95b4c',1.6);
    this.poly([[-3,4],[3,4],[2,-3],[-2,-3]],'#5a3b33');this.line([[0,-34],[0,-42]],'#7d7464',1);const wave=this.reduced?0:Math.sin(this.time*3)*1.2;this.poly([[0,-42],[7,-40+wave],[0,-38]],'#e2c26a');
  }
  station(t){
    this.poly([[-16,-2],[0,6],[16,-2],[16,-14],[0,-22],[-16,-14]],'#d9c7a6');this.poly([[0,6],[16,-2],[16,-14],[0,-6]],'#b8a586');this.poly([[-19,-14],[0,-25],[19,-14],[0,-3]],'#7f6a5e');
    this.ellipse(0,-16,2.4,2.4,'#f3eedd');this.line([[0,-16],[0,-17.6]],'#3f3a36',.6);this.line([[0,-16],[1.2,-16]],'#3f3a36',.6);
    // A short track with a tiny train shuttling back and forth.
    this.line([[-28,14],[28,-14]],'#7a6f60',1.6);this.line([[-24,16],[32,-12]],'#7a6f60',1.6);for(let i=0;i<8;i++){const u=-24+i*7;this.line([[u-2,-u*.5+13],[u+3,-u*.5+16]],'#8a7f6a',1);}
    const run=this.reduced?.5:(Math.sin(this.time*.4+t.x)+1)/2,x=-20+run*40,y=12-run*20;
    this.poly([[x-7,y-1],[x+6,y-4.5],[x+6,y-11],[x-7,y-7.5]],'#3f5f4f');this.poly([[x+6,y-4.5],[x+9,y-6],[x+9,y-12],[x+6,y-11]],'#30483c');this.rect(x+4,y-15,2.4,4,'#2b2b2b');
    if(!this.reduced)for(let i=0;i<3;i++){const f=(this.time*.8+i*.33)%1;this.ellipse(x+5+f*-6,y-17-f*14,2+f*4,1.6+f*3,`rgba(235,235,225,${(1-f)*.7})`);}
  }
  pool(){
    this.diamond(0,0,22,11,'#e4ddc8');this.diamond(0,0,17,8.5,'#7fb9c8');this.diamond(0,-.4,15,7.4,'#9ccfda');
    if(!this.reduced)for(let i=0;i<3;i++){const x=-8+i*7+Math.sin(this.time+i)*2,y=1-i*.6;this.ellipse(x,y,1.8,1.2,'#e9c9a8');this.ellipse(x-2.4,y+.3,2,.6,'rgba(255,255,255,.7)');}
    this.line([[14,-3],[14,-12]],'#8a8f94',1);this.line([[14,-12],[8,-11]],'#c9c3aa',1.6);
    for(const [x,c] of [[-17,'#d4644f'],[-12,'#e2c26a']]){this.line([[x,3],[x,-7]],'#8a7552',.8);this.poly([[x-5,-7],[x,-10],[x+5,-7]],c);}
  }
  spaceport(t){
    this.diamond(0,0,22,11,'#b9bdb4');this.diamond(0,0,10,5,'#9da39b');this.line([[-12,0],[12,0]],'#e2c26a',1);
    this.line([[12,2],[12,-34]],'#7d8580',1.4);this.line([[12,-30],[4,-30]],'#7d8580',1);
    // Every so often the rocket lifts off with a plume, then a new one stands ready.
    const cycle=this.reduced?0:(this.time*.04+t.x*.13)%1,lift=cycle>.8?Math.pow((cycle-.8)/.2,2.2)*2400:0;
    if(lift<2300){const y=-lift;if(lift>0)for(let i=0;i<10;i++){const f=i/10,len=Math.min(lift,260);this.ellipse((Math.sin(i*1.7+this.time*6))*(2+f*4),y+4+f*len,2.5+f*7,2+f*5,`rgba(235,232,224,${((1-f)*.5).toFixed(3)})`);}this.poly([[-3,y-2],[3,y-2],[3,y-24],[0,y-31],[-3,y-24]],'#eeeeea');this.poly([[-3,y-6],[-6,y],[-3,y-1]],'#c95b4c');this.poly([[3,y-6],[6,y],[3,y-1]],'#c95b4c');this.ellipse(0,y-17,1.4,1.4,'#7fa3a8');
      if(lift>0)for(let i=0;i<6;i++){const f=i/6;this.ellipse((Math.random()-.5)*4,y+2+f*18,3+f*6,2+f*4,`rgba(${f<.3?'255,210,140':'230,228,220'},${(1-f)*.85})`);}}
  }
  museum(){
    this.ellipse(4,4,20,6,'#58654414');
    this.poly([[-16,-3],[0,5],[16,-3],[16,-17],[0,-25],[-16,-17]],'#e4dcc4');this.poly([[0,5],[16,-3],[16,-17],[0,-9]],'#c9c1a8');
    for(let i=0;i<5;i++)this.line([[-14+i*3.4,-3+i*1.7],[-14+i*3.4,-16+i*1.7]],'#f3eedd',2);
    this.poly([[-19,-17],[0,-29],[19,-17],[0,-8]],'#9b8a6c');this.poly([[-19,-17],[0,-29],[0,-8]],'#b3a27f');
    this.poly([[-4,-1],[0,1],[0,-7],[-4,-9]],'#7d6a52');this.line([[10,-20],[10,-33]],'#7d7464',.8);this.poly([[10,-33],[18,-30],[10,-27]],'#b8644f');
  }
  pettingFarm(t){
    this.diamond(0,0,21,10.5,'#c9b77f');this.diamond(0,0,18,9,'#d8c68c');
    for(const [a,b] of [[[-21,0],[0,-10.5]],[[0,-10.5],[21,0]],[[21,0],[0,10.5]],[[0,10.5],[-21,0]]]){this.line([a,b],'#94805a',1);this.line([[a[0],a[1]-3],[b[0],b[1]-3]],'#a8946a',.9);}
    this.poly([[-14,-4],[-6,0],[-6,-9],[-14,-13]],'#b97a58');this.poly([[-6,0],[-1,-3],[-1,-12],[-6,-9]],'#9c6649');this.poly([[-16,-12],[-9,-18],[1,-12],[-6,-8]],'#8e8f6c');
    const walk=this.reduced?0:Math.sin(this.time*.7+t.x)*3;
    for(const [i,[x,y]] of [[3+walk,1],[9-walk*.6,-3],[-1,5]].entries()){const goat=i===1;this.ellipse(x,y-3,4,2.6,goat?'#e9e2cf':'#f4f1e6');this.ellipse(x+3.6,y-5,1.8,1.6,goat?'#7d6a55':'#5f5a50');this.line([[x-2,y-1],[x-2,y+1]],'#6f665a',.8);this.line([[x+2,y-1],[x+2,y+1]],'#6f665a',.8);}
  }
  // A round stone tower with a warm copper dome; the slit is open and a telescope points at the sky.
  observatory(){
    const c=this.ctx,winter=(this.light?.winter||0)>.6,dark=(this.light?.darkness||0)>.28;
    this.ellipse(5,4,18,6,'#58654418');
    // A small stone terrace and a path, so the tower belongs to the island.
    this.diamond(0,3,22,10.5,'#c6bb96');
    this.diamond(0,3,18.5,8.8,'#d7cdab');
    this.poly([[-2,3],[3,5],[10,2],[5,0]],'#b8ac87');
    // Drum, built from two flat faces like the other houses.
    this.poly([[-11,-3],[-4,1],[-4,-16],[-11,-20]],'#ded4b8');
    this.poly([[-4,1],[7,-4],[7,-21],[-4,-16]],'#c8bd9f');
    this.poly([[-11,-20],[-4,-16],[7,-21],[0,-25]],'#e8dfc4');
    for(const y of [-8,-13]){this.line([[-10,y],[-4,y+3]],'#b3a78a',.6);this.line([[-4,y+3],[6,y-1]],'#a99d80',.6);}
    // Door, steps and windows.
    this.poly([[-8,-4],[-4,-2],[-4,-10],[-8,-12]],'#7f654d');this.ellipse(-6,-10.4,1.8,1.2,'#6b543f');
    this.diamond(-6,3.4,4.5,1.8,'#bcb08f');
    this.window([[1,-7.5],[4,-9],[4,-12.5],[1,-11]],dark?'#f3dca2':'#83999d');
    this.window([[-9,-15],[-6.4,-13.7],[-6.4,-17],[-9,-18.2]],dark?'#f3dca2':'#83999d');
    // Cornice and railing.
    this.ellipse(0,-19,13,6,'#aa9f83');this.ellipse(0,-20,12.4,5.6,'#d9cfb2');
    for(let k=0;k<9;k++){const a=Math.PI*(.05+k*.1125),x=Math.cos(a)*12,y=-20+Math.sin(a)*5.6;this.line([[x,y],[x,y-2.6]],'#8d867a',.6);}
    c.beginPath();c.ellipse(0,-22.6,12,5.6,0,0,Math.PI);c.strokeStyle='#8d867a';c.lineWidth=.6;c.stroke();
    // A warm copper dome, with a soft highlight instead of a metallic gradient.
    c.beginPath();c.ellipse(0,-21,10.5,13,0,Math.PI,0);c.ellipse(0,-21,10.5,4.6,0,0,Math.PI);c.fillStyle=winter?'#b8c6be':'#8ca695';c.fill();
    c.beginPath();c.ellipse(-3,-25,4.5,6,0,Math.PI,0);c.fillStyle=winter?'#d6dfd8':'#a8bfae';c.fill();
    for(const x of [-6,6]){c.beginPath();c.ellipse(0,-21,Math.abs(x),13,0,Math.PI*(x<0?1:1.5),Math.PI*(x<0?1.5:2));c.strokeStyle='#00000012';c.lineWidth=.5;c.stroke();}
    // The slit and telescope.
    this.poly([[-1.8,-33.8],[1.8,-33.6],[2.6,-17],[-2.6,-17]],'#394743');
    c.save();c.lineCap='round';
    c.beginPath();c.moveTo(-.5,-22);c.lineTo(8,-38);c.strokeStyle='#5d666b';c.lineWidth=4.2;c.stroke();
    c.beginPath();c.moveTo(-.5,-22);c.lineTo(8,-38);c.strokeStyle='#eeebe1';c.lineWidth=3.2;c.stroke();
    c.lineCap='butt';c.beginPath();c.moveTo(5.8,-33.9);c.lineTo(6.4,-35);c.strokeStyle='#c9a24a';c.lineWidth=3.6;c.stroke();c.restore();
    this.ellipse(8.2,-38.3,1.8,1.3,'#2f3a44');this.ellipse(8,-38.4,1,.7,dark?'#e8f0ff':'#8fb1c9');
    this.ellipse(0,-34.4,1.4,.8,'#8a989c');this.line([[0,-34.6],[0,-36.6]],'#7a8589',.6);
    // Bushes, a bench and a tiny weather vane make it feel lived in.
    for(const [x,y,s] of [[-15,2,.9],[14,2,1.1],[16,-1,.8]]){this.ellipse(x,y,4*s,2.4*s,'#7e9567');this.ellipse(x+1,y-2*s,3*s,2*s,'#91a878');}
    this.rect(-16,1,6,1.6,'#a68a62');this.line([[-15,1],[-15,-2]],'#8d744f',.7);this.line([[-11,1],[-11,-2]],'#8d744f',.7);
    this.line([[0,-37],[0,-40]],'#7a8589',.7);this.poly([[0,-40],[-3,-38.6],[0,-37.6],[3,-38.6]],'#c9a24a');
  }
  iceCream(t){
    const stripe=['#e9a8a2','#a9cfc6','#efd58e'][Math.floor(hash(t.x,t.y)*3)];
    this.poly([[-10,-2],[0,3],[0,-10],[-10,-15]],'#f3ecd9');this.poly([[0,3],[10,-2],[10,-15],[0,-10]],'#ddd3bb');
    this.poly([[-12,-15],[0,-9],[12,-15],[0,-21]],stripe);for(let i=0;i<3;i++)this.line([[-9+i*6,-14+i*3],[-3+i*6,-17+i*3]],'#fbf7ea',1.4);
    this.poly([[-7,-6],[-2,-4],[-2,-9],[-7,-11]],'#8aa7a2');
    this.poly([[12,-6],[15,-22],[18,-6]],'#d2a868');this.ellipse(15,-23,4.2,3.6,'#f2c6c9');this.ellipse(15,-26,3,2.6,'#fbf3e4');this.ellipse(16,-28.5,1.2,1.2,'#c0574d');
  }
  greenhouse(){
    this.ellipse(4,4,18,6,'#58654414');
    this.poly([[-14,-3],[0,4],[0,-9],[-14,-16]],'rgba(206,229,226,.75)');this.poly([[0,4],[14,-3],[14,-16],[0,-9]],'rgba(183,212,208,.75)');
    this.poly([[-14,-16],[0,-9],[0,-17],[-14,-24]].map(([x,y],i)=>[x,i>2?-21:y]),'rgba(222,238,235,.8)');this.poly([[0,-9],[14,-16],[14,-21],[0,-17]],'rgba(200,225,221,.8)');this.line([[-14,-21],[0,-17],[14,-21]],'#9fb7b2',1);
    for(let i=0;i<4;i++){this.ellipse(-10+i*3.5,-4+i*1.8,2.4,3,this.leaf(i%2?'#7e965c':'#91a763'));this.ellipse(3+i*3,-1-i*1.5,2.2,2.6,this.leaf('#86a062'));}
    this.ellipse(-6,-8,1,1,'#d4644f');this.ellipse(6,-6,1,1,'#d4644f');
    for(const x of [-7,7])this.line([[x,x<0?.5:.5],[x,x<0?-19:-19]],'#a9bdb8',.6);
  }
  lighthouse(){
    const c=this.ctx;
    this.ellipse(4,4,20,7,'#58654418');
    this.poly([[-15,-2],[0,6],[15,-2],[0,-9]],'#a69f86');this.poly([[-15,-2],[0,6],[0,10],[-15,2]],'#8f8a73');this.poly([[0,6],[15,-2],[15,2],[0,10]],'#7d7a66');
    // A tapering striped tower: four bands, alternating chalk and brick red.
    for(let i=0;i<4;i++){
      const y0=-4-i*13,y1=y0-13,w0=8-i*1.1,w1=8-(i+1)*1.1,color=i%2?'#b8644f':'#efe9d8',side=i%2?'#9c5444':'#d3cdb9';
      this.poly([[-w0,y0],[0,y0+3],[0,y1+3],[-w1,y1]],color);this.poly([[0,y0+3],[w0,y0],[w1,y1],[0,y1+3]],side);
    }
    this.poly([[-1.5,-12],[1.5,-11],[1.5,-17],[-1.5,-18]],'#6f7a74');
    this.diamond(0,-56,7.5,3.4,'#7d6f5c');
    const lamp=this.light.darkness>.15?'#fff0b8':'#f2e2a8';
    this.poly([[-4.2,-57],[0,-55.5],[0,-63],[-4.2,-64.5]],lamp);this.poly([[0,-55.5],[4.2,-57],[4.2,-64.5],[0,-63]],'#e3d197');
    this.poly([[-5,-64.5],[0,-71],[5,-64.5],[0,-62.5]],'#8c5a48');this.line([[0,-71],[0,-75]],'#6d5a4a',1);
    this.line([[-7,-56],[-7,-59]],'#6d675a',.6);this.line([[7,-56],[7,-59]],'#6d675a',.6);this.line([[-7,-59],[0,-56.5],[7,-59]],'#6d675a',.6);
    c.save();c.globalAlpha=.5+this.light.darkness*.5;this.ellipse(0,LIGHTHOUSE_LANTERN_Y,3,3,'#fff6cf');c.restore();
  }
  // The first huts come in three shapes with their own thatch, so a young village never looks copied.
  // Snow settles on roofs in winter: a white layer over the roof plane.
  // Snow per roof face: white on the lit face, cool grey-blue on the shaded one, a strip of tiles left at the eaves
  // and a soft bright lip along the snow's lower edge.
  snow(points,shaded=false){
    const w=this.light?.winter||0;if(w<=.25)return;const k=Math.min(1,(w-.25)*1.6);
    const top=points.reduce((a,p)=>p[1]<a[1]?p:a,points[0]),cover=points.map(([x,y])=>[x+(top[0]-x)*.16,y+(top[1]-y)*.16]);
    this.poly(cover,shaded?`rgba(205,216,224,${(.97*k).toFixed(3)})`:`rgba(240,244,246,${(.97*k).toFixed(3)})`);
    const low=cover.slice().sort((a,b)=>b[1]-a[1]).slice(0,2).sort((a,b)=>a[0]-b[0]);this.line(low,`rgba(255,255,255,${(.7*k).toFixed(3)})`,.8);
  }
  // A brick chimney with a cap, and smoke that curls away.
  chimney(x,y,smoke=true){
    this.poly([[x-2.6,y],[x,y+1.3],[x,y-6.5],[x-2.6,y-7.8]],'#a8664f');this.poly([[x,y+1.3],[x+2.6,y],[x+2.6,y-7.8],[x,y-6.5]],'#8a5242');
    this.poly([[x-3.2,y-7.9],[x,y-6.4],[x+3.2,y-7.9],[x,y-9.4]],'#6e5a52');
    if((this.light?.winter||0)>.4)this.poly([[x-2.8,y-8.6],[x,y-7.4],[x+2.8,y-8.6],[x,y-9.8]],'#f6f8fa');
    if(smoke)this.live(()=>{for(let i=0;i<3;i++){const t=this.reduced?.3+i*.2:(this.time*.3+i*.32)%1;this.ellipse(x+Math.sin(t*3)*2.4+(this.wind?.push||0)*t*(9+t*15),y-11-t*(19-(this.wind?.push||0)*5),1.9+t*3.8,1.6+t*2.6,`rgba(244,244,232,${((1-t)*.5).toFixed(3)})`);}});
  }
  hut(v){
    const L=this.look||DEFAULT_LOOK,h=hash(this.currentTile?.x??1,this.currentTile?.y??2),thatch=THATCH[Math.floor(h*THATCH.length)],shade=shadeColor(thatch,.82),shape=Math.floor(hash((this.currentTile?.y??3)*3,(this.currentTile?.x??4)*7)*3);
    this.ellipse(5,4,17,5.5,'#58654413');
    if(shape===0){
      // A round hut with a conical straw roof.
      this.ellipse(0,-3,12,6,shadeColor(L.wall,.92));this.poly([[-12,-3],[-12,-12],[12,-12],[12,-3]],L.wall);this.ellipse(0,-12,12,6,L.side);this.ellipse(0,-3,12,6,'#00000000');
      this.poly([[-15,-12],[0,-32],[15,-12],[0,-6]],thatch);this.poly([[0,-32],[15,-12],[0,-6]],shade);this.snow([[-15,-12],[0,-32],[0,-6]]);this.snow([[0,-32],[15,-12],[0,-6]],true);for(let i=0;i<4;i++)this.line([[-12+i*6,-11+Math.abs(i-1.5)],[-1+i*.4,-30]],'#00000014',.6);
      this.poly([[3,-3],[7,-4.5],[7,-10],[3,-8.5]],'#6f5a40');
    }else if(shape===1){
      // A long farmhouse, low and wide, with the roof nearly to the ground.
      this.poly([[-17,-4],[0,4],[0,-6],[-17,-14]],L.wall);this.poly([[0,4],[10,-1],[10,-11],[0,-6]],L.side);
      this.poly([[-20,-12],[-6,-26],[13,-12],[0,-3]],thatch);this.poly([[-6,-26],[13,-12],[0,-3]],shade);this.poly([[-20,-12],[-6,-26],[-5,-23],[-17,-11]],shadeColor(thatch,1.08));this.snow([[-20,-12],[-6,-26],[13,-12],[0,-5]]);
      this.window([[-12,-6],[-8,-4],[-8,-8],[-12,-10]],L.shutter);this.poly([[3,-2],[6,-3.5],[6,-9],[3,-7.5]],'#6f5a40');
    }else{
      // A timber cabin with a steep gable.
      this.poly([[-12,-4],[0,2],[0,-10],[-12,-16]],shadeColor(L.wall,.95));this.poly([[0,2],[12,-4],[12,-16],[0,-10]],L.side);
      this.poly([[-15,-15],[-2,-30],[15,-16],[1,-8]],thatch);this.poly([[-2,-30],[15,-16],[1,-8]],shade);this.snow([[-15,-15],[-2,-30],[15,-16],[1,-10]]);
      for(let i=0;i<3;i++)this.line([[-12,-6-i*3.5],[0,0-i*3.5]],'#00000012',.6);
      this.window([[4,-5],[8,-7],[8,-11],[4,-9]],L.shutter);
    }
    if(h>.5){this.rect(-16,-2,3,4,'#b9a27a');this.ellipse(-15,-3,2.3,1.3,'#a39a74');}
    if(L.flowers)for(let i=0;i<3;i++)this.ellipse(-5+i*2.2,1.5,1.1,.9,L.flowers);
  }
  house(v,level){
    const c=this.ctx;
    if(level===0&&this.look){this.hut(v);return;}
    if(level>0&&['classical','medieval','renaissance'].includes(this.archStyle)){this.historicalHouse(v,this.archStyle);return;}
    const L=this.look||DEFAULT_LOOK,h=(level===0?13:level===1?20:31)+(level>0?L.extra:0);
    const roof=L.roof||(level===0?'#ad785c':v>.5?'#a46f56':'#8e8f6c');
    this.ellipse(5,4,18,6,'#58654413');
    this.poly([[-14,-5],[0,2],[14,-5],[0,-12]],'#b5af87');
    this.poly([[-13,-5],[0,2],[0,2-h],[-13,-5-h]],L.wall);
    this.poly([[0,2],[13,-5],[13,-5-h],[0,2-h]],L.side);
    // A gabled roof: the ridge runs along the right wall, with the gable end facing left.
    const r1=[-7.5,-h-16],r2=[7.5,-h-24];
    this.poly([[-15.5,-h-4],r1,r2,[1,-h-13.5]],L.gable||shadeColor(roof,1.12));
    this.poly([[-13,-5-h],[0,2-h],[-6.5,-h-15.5]],shadeColor(L.wall,.97));
    this.poly([[-1.5,4-h],[15.5,-4.5-h],r2,r1],roof);
    this.line([[-1.5,4-h],r1],shadeColor(roof,.8),.8);
    this.snow([[-1.5,4-h],[15.5,-4.5-h],r2,r1],true);
    this.poly([[-8,-2],[-3,0],[-3,-8],[-8,-10]],'#897957');
    this.window([[5,-7],[9,-9],[9,-14],[5,-12]],L.shutter);
    if(L.flowers){this.poly([[4,-6],[10,-9],[10,-7],[4,-4]],'#8d7a5a');for(let i=0;i<3;i++)this.ellipse(5.5+i*2,-6.6-i,1.2,1,L.flowers);}
    this.line([[7,-8],[7,-13]],'#b7c0a0',.6);
    if(level>0){this.window([[-9,-14],[-5,-12],[-5,-17],[-9,-19]],L.shutterSide);this.window([[5,-19],[9,-21],[9,-25],[5,-23]],L.shutter);}
    if(level>1){this.window([[-9,-24],[-5,-22],[-5,-27],[-9,-29]],L.shutterSide);this.window([[5,-29],[9,-31],[9,-35],[5,-33]],L.shutter);}
    if(L.chimney!==false&&(v>.4 || level>0))this.chimney(8,-h-14);
    if(level===0){this.rect(-16,-2,3,4,'#d4c39b');this.ellipse(-15,-3,2.3,1.3,'#aaa980');}
  }
  historicalHouse(v,style){
    if(style==='classical'){
      // Classical villas differ too: their own plaster and a roof of terracotta, ochre, slate or wood.
      const Lc=this.look||DEFAULT_LOOK,croof=['#bd8b69','#a5483c','#c9a14f','#8a6a4c','#6d7a86','#b8643f'][Math.floor(hash((this.currentTile?.x??1)*5,(this.currentTile?.y??1)*3)*6)];
      this.poly([[-16,-4],[0,4],[16,-4],[16,-20],[0,-28],[-16,-20]],this.look?Lc.wall:'#ded3b2');
      this.poly([[0,4],[16,-4],[16,-20],[0,-12]],this.look?Lc.side:'#bcc3a1');
      this.poly([[-20,-21],[0,-34],[20,-21],[0,-11]],croof);
      this.poly([[-20,-21],[0,-34],[0,-11]],shadeColor(croof,1.1));this.snow([[-20,-21],[0,-34],[20,-21],[0,-13]]);
      for(let i=0;i<4;i++)this.line([[-13+i*4,-5+i*2],[-13+i*4,-18+i*2]],'#eee3c3',2.3);
      this.window([[5,-5],[10,-8],[10,-17],[5,-14]],this.look?Lc.shutter:'#84977e');
      this.diamond(-3,5,10,5,'#c8bd98');this.ellipse(12,2,2.5,1.5,'#a7ad75');return;
    }
    const L=this.look||DEFAULT_LOOK,medieval=style==='medieval',h=(medieval?22:27)+L.extra,roof=L.roof?(medieval?shadeColor(L.roof,.95):L.roof):medieval?'#958663':v>.5?'#ae7e65':'#8c9879';
    this.poly([[-14,-4],[0,4],[14,-4],[14,-4-h],[0,4-h],[-14,-4-h]],this.look?L.wall:medieval?'#d4c3a1':'#d6b498');
    this.poly([[0,4],[14,-4],[14,-4-h],[0,4-h]],this.look?L.side:medieval?'#bcc0a0':'#b6b69a');
    // A straight pyramid roof: the top right above the middle, the eaves just outside the walls.
    const rl=[-17,-h-4],rf=[0,-h+6],rr=[17,-h-4],ra=[0,-h-26];
    this.poly([rl,ra,rr,rf],roof);
    this.poly([rl,ra,rf],this.look?L.gable:medieval?'#b0a078':'#c29879');
    this.poly([rf,ra,rr],shadeColor(roof,.9));
    this.snow([rl,ra,rf]);this.snow([rf,ra,rr],true);
    this.poly([[-8,-1],[-3,2],[-3,-9],[-8,-12]],'#8c7958');
    if(medieval){
      for(const x of [-12,-2])this.line([[x,-3+(x+12)*.5],[x,-25+(x+12)*.5]],'#8e7857',1.4);
      this.line([[-13,-15],[-1,-9]],'#8e7857',1.4);this.line([[-12,-24],[-2,-10]],'#8e7857',1.1);this.line([[-12,-6],[-2,-19]],'#8e7857',1.1);
    }else{
      for(let i=0;i<2;i++){const x=-11+i*7;this.poly([[x,-18+i*3],[x+3,-16+i*3],[x+3,-23+i*3],[x,-25+i*3]],'#849580');}
      this.chimney(9,-h-12);
    }
    for(let i=0;i<2;i++)this.window([[5,-10-i*12],[9,-12-i*12],[9,-17-i*12],[5,-15-i*12]],this.look?L.shutter:'#7d937c');
    if(L.flowers)for(let i=0;i<3;i++)this.ellipse(6+i*1.5,-9.5-i*.8,1.1,.9,L.flowers);
    this.ellipse(-15,3,2,1.2,'#b7a37a');
  }
  pastureFront(t){
    const p=this.p(t.x,t.y),c=this.ctx;c.save();c.translate(p.x,p.y-2);
    if(t.builtYear&&this.sim.year-t.builtYear<3){const s=.75+(this.sim.year-t.builtYear)/12;c.scale(s,s);}
    pastureFence(this,this.fieldAt(t),1);c.restore();
  }
  // The harbour grows with the ages: a wooden jetty, a pier on piles, a stone quay with a treadwheel crane,
  // bollards, lamps and a steamer, a concrete quay with containers and a tug, and finally a marina.
  dock(harbor){
    const y=this.sim.year,stage=y<600?0:y<1300?1:y<1750?2:y<1950?3:y<2040?4:5,length=[24,30,34,38,40,40][stage],t=this.reduced?0:this.time;
    const deck=['#a78a5f','#9c7f56','#b3ad9a','#b8b2a0','#c4c4bc','#d6d2c4'][stage],edge=shadeColor(deck,.72),half=[4,5,7,8,9,8][stage];
    // The pier starts at the shared edge with the land (up and to the right) and runs out along the iso axis.
    const S=[11.5,-5.75],u=[-.894,.447],v=[.894,.447],P=(a,c)=>[S[0]+u[0]*a+v[0]*c,S[1]+u[1]*a+v[1]*c];
    const A=P(0,-half),B=P(0,half),C=P(length,half),D=P(length,-half),drop=stage<=1?2:4,down=p=>[p[0],p[1]+drop];
    if(stage<=1)for(let i=0;i<5;i++){const [x,yy]=P(length*i/4,half);this.line([[x,yy],[x,yy+5]],'#6e5a40',1.4);}
    this.poly([B,C,down(C),down(B)],edge);this.poly([D,C,down(C),down(D)],shadeColor(edge,.9));
    this.poly([A,B,C,D],deck);
    for(let i=1;i<(stage<=1?8:5);i++){const f=length*i/(stage<=1?8:5);this.line([P(f,-half),P(f,half)],shadeColor(deck,stage<=1?.85:.9),stage<=1?.6:.5);}
    if(stage>=2)for(let i=0;i<4;i++){const [x,yy]=P(length*(.15+i*.25),half-1.2);this.rect(x-1,yy-3,2,3,'#4f4a44');this.ellipse(x,yy-3,1.2,.6,'#6a645c');}
    if(stage===2){// A wooden treadwheel crane at the end of the quay, and a few barrels.
      const [cx,cy]=P(length*.8,-half+2);this.line([[cx-3,cy+2],[cx,cy-22]],'#6e5a40',1.6);this.line([[cx+3,cy+3],[cx,cy-22]],'#6e5a40',1.6);this.line([[cx,cy-22],[cx-15,cy-15]],'#6e5a40',1.4);this.line([[cx-15,cy-15],[cx-15,cy-6]],'#6e6a62',.5);
      this.ctx.beginPath();this.ctx.ellipse(cx,cy-2,4.5,5.5,0,0,Math.PI*2);this.ctx.strokeStyle='#8a6a4c';this.ctx.lineWidth=1.2;this.ctx.stroke();
      for(const f of [.25,.4]){const [x,yy]=P(length*f,-half+3);this.rect(x-2,yy-3,4,3,'#9a7a55');this.ellipse(x,yy-3,2,1,'#b08a5e');}
    }
    if(stage===3||stage===4)for(const f of [.25,.75]){const [x,yy]=P(length*f,-half+1);this.line([[x,yy],[x,yy-12]],'#4f5a52',.8);this.ellipse(x,yy-12.5,1.3,1.3,'#f2e6b8');this.lampLight(x,yy-12.5,this.currentTile);}
    if(stage===4)for(const [f,c,col] of [[.45,-2,'#c95b4c'],[.55,1,'#5c8fc0'],[.62,-3,'#e2c26a']]){const [x,yy]=P(length*f,c);this.poly([[x-3,yy],[x+3,yy+1.5],[x+3,yy-2.5],[x-3,yy-4]],col);this.poly([[x+3,yy+1.5],[x+5,yy+.5],[x+5,yy-3.5],[x+3,yy-2.5]],shadeColor(col,.75));this.poly([[x-3,yy-4],[x+3,yy-2.5],[x+5,yy-3.5],[x-1,yy-5]],shadeColor(col,1.12));}
    // Boats moored alongside, in the style of the age.
    const [bx,by]=P(length*.6,half+9),bob=Math.sin(t*1.1)*.6;this.ctx.save();this.ctx.translate(bx,by+bob);
    if(stage<=2)this.smallBoat();
    else if(stage===3){this.poly([[-12,0],[12,-3],[9,3],[-9,4]],'#3f4a52');this.poly([[-7,-2],[6,-4],[6,-8],[-6,-6]],'#e8e2d2');this.rect(0,-14,3,7,'#2f3438');this.rect(0,-14,3,2,'#c95b4c');if(!this.reduced)this.ellipse(2-Math.sin(t)*2,-17-((t*3)%5),2,1.6,'rgba(90,90,90,.35)');}
    else if(stage===4){this.poly([[-8,0],[8,-2],[6,3],[-6,4]],'#c95b4c');this.poly([[-4,-2],[3,-3],[3,-7],[-4,-6]],'#f1ede2');this.line([[0,-7],[0,-11]],'#2f3438',1);}
    else for(let k=0;k<3;k++){const x=-9+k*9,yy=-k*4;this.poly([[x-6,yy],[x+6,yy-1.5],[x+4,yy+2],[x-4,yy+2.5]],'#f6f6f2');this.line([[x,yy-1],[x,yy-16]],'#8a8478',.6);this.poly([[x+.4,yy-15],[x+6,yy-3],[x+.4,yy-2.5]],'#ffffff');}
    this.ctx.restore();
  }
  pump(tile){
    const broken=tile?.pumpBrokenUntil>this.sim.year||(!this.sim.brokenPump&&this.sim.pumpBroken);
    this.poly([[-8,0],[0,4],[9,0],[1,-4]],'#969d82');
    this.poly([[-7,-1],[0,3],[0,-10],[-7,-14]],'#c9c4a3');
    this.poly([[0,3],[8,-1],[8,-14],[0,-10]],'#9da58c');
    this.poly([[-10,-13],[0,-19],[11,-13],[0,-7]],'#7e8d78');
    this.line([[6,-3],[15,1],[15,6]],'#7d8f7d',2.4);
    const c=this.ctx;c.save();c.translate(0,-20);c.rotate(broken?0:this.activityTime*1.7);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);this.poly([[1,-1],[2,-12],[-2,-10],[-1,-1]],'#b7b99b');}this.ellipse(0,0,1.7,1.7,'#8b967a');c.restore();
    if(!broken)this.line([[15,6],[19,9+Math.sin(this.time*7)]],'#d4e3d0',1.4);
  }
  // A bridge deck that follows the isometric axis it actually spans, with a gentle arch, railings and posts.
  deck(alongX,length,width,arch,colors=['#b0a98c','#8f8670','#a19b7b']){
    const a=alongX?[23,11.5]:[-23,11.5],b=alongX?[-23,11.5]:[23,11.5],L=length,W=width;
    const at=(u,v,lift=0)=>[a[0]*u+b[0]*v,a[1]*u+b[1]*v-lift];
    const lift=u=>arch*(1-u*u);
    const deck=[],edge=[];for(let i=0;i<=8;i++){const u=-L+2*L*i/8;deck.push(at(u,-W,lift(u/L)));edge.push(at(u,W,lift(u/L)));}
    this.poly([...deck,...edge.reverse()],colors[0]);
    const side=[];for(let i=0;i<=8;i++){const u=-L+2*L*i/8;side.push(at(u,W,lift(u/L)));}for(let i=8;i>=0;i--){const u=-L+2*L*i/8;side.push(at(u,W,lift(u/L)-3));}this.poly(side,colors[1]);
    for(const v of [-W,W]){const rail=[];for(let i=0;i<=8;i++){const u=-L+2*L*i/8;rail.push(at(u,v,lift(u/L)+5));}this.line(rail,colors[2],1.1);for(let i=0;i<=4;i++){const u=-L+2*L*i/4,p=at(u,v,lift(u/L));this.line([p,[p[0],p[1]-5]],colors[2],.9);}}
  }
  bridge(t){
    const alongX=bridgeAxis(this.sim,t)==='x';
    // The street runs along the front of each parcel; the bridge shares that same centreline.
    this.ctx.save();this.ctx.translate(0,13.5);this.deck(alongX,1,.2,5);this.ctx.restore();
  }

  workshop(){
    if(this.sim.era<2){this.house(.2,1);this.line([[6,3],[15,-1]],'#a68e65',2.5);this.line([[7,3],[7,6]],'#9a845c',1);this.rect(12,-5,3,3,'#b7ab80');return;}
    this.house(.8,1);
    this.poly([[9,-4],[16,-8],[16,-37],[9,-33]],'#a99d84');
    this.poly([[6,-6],[9,-4],[9,-33],[6,-35]],'#c0b294');
    for(let i=0;i<3;i++){const f=(this.time*.23+i*.33)%1;this.ellipse(12+f*10,-39-f*22,3+f*5,2+f*3,`rgba(219,220,202,${(1-f)*.5})`);}
  }
  tower(v){
    const h=44+v*20;
    this.poly([[-12,-3],[1,4],[1,4-h],[-12,-3-h]],'#d6d5b9');
    this.poly([[1,4],[13,-2],[13,-2-h],[1,4-h]],'#a4b5a0');
    this.poly([[-12,-3-h],[1,4-h],[13,-2-h],[0,-9-h]],'#c5d0b7');
    for(let y=-7;y>-h;y-=8)for(let x=-8;x<=7;x+=7)this.window([[x,y],[x+3,y+1.5],[x+3,y-2],[x,y-3.5]],'#8baba0');
    this.diamond(0,-h-4,7,3,'#97ad83');
    if(v>.7){this.line([[0,-h-5],[0,-h-16]],'#91a398',1);this.ellipse(0,-h-16,1.5,1.5,'#d5d4a5');}
  }
  // Residents: a little taller, with skin, hair and clothes that differ per person, and arms that swing as they walk.
  // Whoever is drawn in here, with everything they hold, gets the size of people at this zoom, standing at (x,y).
  lifesize(x,y,draw){
    if(this.sized){draw();return;}if(this.capturing){this.live(()=>this.lifesize(x,y,draw));return;}
    const c=this.ctx,k=this.lifeScale||1;c.save();c.translate(x,y);c.scale(k,k);c.translate(-x,-y);this.sized=true;
    try{draw();}finally{this.sized=false;c.restore();}
  }
  // Somebody at a table, on a boat or behind a stall keeps both feet on the floor; only who really goes somewhere walks.
  person(x,y,color,phase=0,walks=false){
    if(!this.sized){this.lifesize(x,y,()=>this.person(x,y,color,phase,walks));return;}
    // The phase says who this is, so it has to stay the same; the movement comes from the clock.
    const n=Math.abs(Math.floor(phase*7.3+3))%6,step=this.reduced||!walks?0:Math.sin(this.activityTime*(3.4+n*.7)+phase),arms=this.reduced||walks?step:Math.sin(this.activityTime*(.7+n*.12)+phase*3)*.35,k=1.2;
    const skin=['#e8c9a4','#d9ad84','#b98560','#8d5f40','#f1d6b8','#c99a72'][n],hair=['#3d2f26','#6b4a2f','#c9a15a','#8a8a86','#a5483c','#2b2b2b'][(n+2)%6],legs=['#5d6670','#6f5a44','#4f5a5e'][n%3];
    this.ellipse(x+1,y+1.2,3.2,1.2,'#3d4a3a2a');
    this.line([[x-.9,y-2.4*k],[x-.9-step*.8,y+1]],legs,1.3);
    this.line([[x+.9,y-2.4*k],[x+.9+step*.8,y+1]],legs,1.3);
    if(n===1||n===4){this.ellipse(x,y-7.4*k,2.1,2.9,hair);this.poly([[x-3,y-1.5],[x+3,y-1.5],[x+1.5,y-6.4*k],[x-1.5,y-6.4*k]],color);}
    else if(n===2){this.ellipse(x,y-4.1*k,3.1,3.2,color);this.poly([[x-1.9,y-4*k],[x+1.9,y-4*k],[x+1.6,y-6.4*k],[x-1.6,y-6.4*k]],color);}
    else this.poly([[x-1.9,y-2.4*k],[x+1.9,y-2.4*k],[x+(n===5?2.6:1.6),y-6.4*k],[x-(n===5?2.6:1.6),y-6.4*k]],color);
    this.line([[x-1.9,y-6*k],[x-2.5+arms*.6,y-3.4*k]],color,1);this.line([[x+1.9,y-6*k],[x+2.5-arms*.6,y-3.4*k]],color,1);
    this.ellipse(x,y-8.2*k,1.8,2,skin);this.ellipse(x,y-9.1*k,2,1.05,hair);if(n===3||n===5)this.poly([[x-1.5,y-7.7*k],[x+1.5,y-7.7*k],[x,y-5.9*k]],hair);
  }
  // At night most people are home; whoever you walk along with simply keeps going.
  indoors(index){return this.follow?.index!==index&&(momentOn(this)==='nothing-day'||hash(index*3+1,17)>streetLife(this.light?.phase??.5));}
  // How a resident looks is settled for as long as they live here.
  figureAt(index){
    const life=Math.floor((this.sim.year-1)/48);if(this.figureSim!==this.sim||this.figureLife!==life){this.figureSim=this.sim;this.figureLife=life;this.figures=new Map();}
    let f=this.figures.get(index);if(!f)this.figures.set(index,f=figureOf(this.sim,index,residentOf(this.sim,index).occupation));return f;
  }
  // Which way somebody walks across the screen; standing still, they keep looking where they were going.
  facing(index,p){
    this.lastSeen??=new Map();const last=this.lastSeen.get(index)||{x:p.x,right:true};if(Math.abs(p.x-last.x)>.02)last.right=p.x>last.x;last.x=p.x;this.lastSeen.set(index,last);return last.right;
  }
  drawWorkers(){
    const count=this.walkerCount(),tour=this.wind?hatTour(this,this.time):null;let chosen=null;
    for(let i=0;i<count;i++){
      const p=this.sampleWalker(i);if(!p||p.stage==='inside'||this.indoors(i)||this.origin&&!inSight(this,p))continue;
      // During something big nearly everybody is there, except for the two who never heard about it.
      const here=i<2||this.follow?.index===i?1:1-(this.gathered||0);if(here<=.02)continue;
      // The wind picks one hat per tour, from somebody who is out on the street the whole time.
      if(tour&&this.figureAt(i).head&&p.alpha===1&&(this.wind.hatTurn===tour.turn?this.wind.hat===i:!chosen&&tour.u<.1&&inSight(this,p,-60)))chosen={i,p};
      this.enqueueActor(p.y+3,()=>{
        this.ctx.save();this.ctx.globalAlpha=p.alpha*here;drawFolk(this,p.x,p.y,i,this.figureAt(i),this.facing(i,p),p.stage!=='visiting');this.ctx.restore();
        // After dark some of them carry a lantern.
        if(this.light.darkness>.35&&i%3===0){this.line([[p.x+2.4,p.y-5],[p.x+4,p.y-4]],'#6b5a4a',.6);this.ellipse(p.x+4,p.y-3,1.1,1.4,'#f7dd96');this.lampLight(p.x+4,p.y-3);}
      });
    }
    if(this.wind)this.wind.hat=chosen?.i??null;
    if(chosen){this.wind.hatTurn=tour.turn;const {i,p}=chosen;this.enqueueActor(p.y+60,()=>drawLooseHat(this,this.figureAt(i),p.x+tour.x,p.y-14*(this.lifeScale||1)+tour.y,tour.spin));}
    this.drawTraffic();
    this.drawBicycles();
    if(this.sim.protestUntil>this.sim.year){
      const center=this.sim.tile(0,1),p=this.p(center.x,center.y);
      const crowd=companyOf(this.sim,Math.round(this.sim.protestUntil));for(let i=0;i<8;i++){
        const x=p.x+(i%4-1.5)*11+(i>3?5:0),y=p.y+12+Math.abs(x-p.x)*.3+Math.floor(i/4)*6;
        this.enqueueActor(y,()=>this.lifesize(x,y,()=>{drawFolk(this,x,y,70+i,crowd[i],i%2===0,false);
        if(i%2===0){this.line([[x+2,y-5],[x+2,y-17]],'#a3916c',1);this.rect(x-2,y-21,9,5,'#e3d2a4');this.line([[x,y-19],[x+5,y-19]],'#ad9470',.6);}}));
      }
    }
  }
  // Vehicles follow history: handcarts, horse and cart, coaches, then oldtimers and finally modern cars.
  drawTraffic(){
    const routes=this.sim.routes.filter(r=>r.length>2),kind=this.sim.vehicleKind,motor=kind==='oldtimer'||kind==='car';
    const count=motor?Math.min(5,Math.max(1,this.sim.carCount)):this.sim.population>=12?Math.min(2,Math.floor(this.sim.population/90)+1):0;
    const speed={handcart:.35,horse:.5,coach:.62,oldtimer:.8,car:1.15}[kind];
    for(let i=0;i<count;i++){
      const route=routes[(i*3)%Math.max(1,routes.length)];if(!route)continue;
      const span=(route.length-1)*2,travel=this.reduced?.5:(this.activityTime*speed+i*2.1)%span;
      const distance=travel<=route.length-1?travel:span-travel,segment=Math.min(route.length-2,Math.floor(distance));
      const a=this.sim.tiles.get(route[segment]),b=this.sim.tiles.get(route[segment+1]);if(!a||!b)continue;
      const back=travel>route.length-1,p=this.streetPosition(a,b,distance-segment,back?.9:-.9),step=this.reduced?0:Math.sin(this.activityTime*9+i);
      const from=this.streetPoint(back?b:a),to=this.streetPoint(back?a:b),flip=(to.x-from.x)*(to.y-from.y)<0,away=to.y<from.y;
      this.enqueueActor(p.y,()=>{this.ctx.save();this.ctx.translate(p.x,p.y);if(flip)this.ctx.scale(-1,1);this.vehicle(kind,i,step,away);this.ctx.restore();});
    }
  }
  horse(x,y,step){
    this.ellipse(x,y-5,5,2.6,'#8a6a4c');this.poly([[x+4,y-6],[x+8,y-10],[x+9,y-8],[x+5,y-4]],'#8a6a4c');this.ellipse(x+9,y-9,1.6,1.2,'#7a5c42');
    for(const [lx,ph] of [[x-3,step],[x+3,-step]])this.line([[lx,y-3],[lx+ph*.8,y+1]],'#6c5038',1);this.line([[x-5,y-6],[x-7,y-3]],'#5e4632',.9);
  }
  // An isometric box along the street: length runs along (1,.5), its near side faces the viewer.
  isoBox(L,W,H,lift,top,side,front,shrink=null){
    const f=[1,.5],s=[-1,.5],at=(u,v,h)=>[f[0]*u+s[0]*v,f[1]*u+s[1]*v-h];
    const [u0,u1,w]=shrink||[-L/2,L/2,W/2];
    const A=at(u0,-w,lift),B=at(u1,-w,lift),C=at(u1,w,lift),D=at(u0,w,lift),up=p=>[p[0],p[1]-H];
    this.poly([D,C,up(C),up(D)],side);this.poly([B,C,up(C),up(B)],front);this.poly([up(A),up(B),up(C),up(D)],top);
    return{at,D,C,B,up};
  }
  car(i,away,{L=13,W=6,H=3.6,cabin=true,color,glass='#cfe0e4',wheels=true,lift=1.6}={}){
    const body=color||['#5c8fc0','#d4644f','#e2c26a','#8cc07a','#e8e4da','#4d5b66'][i%6],dark=shadeColor(body,.78),darker=shadeColor(body,.64);
    this.ellipse(0,1,L*.75,L*.32,'rgba(35,45,40,.18)');
    const box=this.isoBox(L,W,H,lift,body,dark,darker);
    if(wheels)for(const u of [-L*.3,L*.3]){const [x,y]=box.at(u,W/2,lift-1.2);this.ellipse(x,y,1.8,1.6,'#2b2b2b');this.ellipse(x,y,.8,.7,'#9a9a96');}
    if(cabin){const c=this.isoBox(L,W,H*.85,lift+H,shadeColor(body,1.06),glass,shadeColor(glass,.85),[-L*.32,L*.12,W*.42]);this.line([c.at(-L*.1,W*.42,lift+H+.3),c.at(-L*.1,W*.42,lift+H*1.75)],dark,.7);}
    // Headlights at the front, red lights at the back when it drives away from you.
    // The visible end is the front when it comes towards you, the back when it drives away.
    const [hx,hy]=box.at(L/2,W*.28,lift+H*.45),[gx,gy]=box.at(L/2,-W*.28,lift+H*.45);
    for(const [x,y] of [[hx,hy],[gx,gy]])this.ellipse(x,y,away?.9:1.1,away?.7:.9,away?'#d9534a':'#fff2b8');
  }
  vehicle(kind,i,step,away=false){
    const wheel=(x,y,r=2,c='#627464')=>this.ellipse(x,y,r,r*.9,c);
    if(kind==='car'){
      if(this.sim.year>=2080){const bob=this.reduced?0:Math.sin(this.activityTime*2+i)*1;this.ellipse(0,2,8,3,'rgba(120,200,220,.25)');this.ctx.save();this.ctx.translate(0,-3+bob);this.car(i,away,{wheels:false,color:['#e8eef0','#9fd3dc','#c9b6e4'][i%3],glass:'#7fb6d6',L:12,H:3});this.ctx.restore();return;}
      if(i%7===3){this.car(i,away,{L:22,W:7,H:7,cabin:false,color:'#e2c26a'});const box=this.isoBox(22,7,0,1.6+7,'#e2c26a','#e2c26a','#e2c26a');for(let k=0;k<5;k++){const [x,y]=box.at(-8+k*4,3.5,1.6+5);this.poly([[x-1.4,y-.7],[x+1.4,y+.7],[x+1.4,y-1.6],[x-1.4,y-3]],'#cfe0e4');}return;}
      this.car(i,away);return;
    }
    if(kind==='oldtimer'){this.car(i,away,{L:12,W:5.6,H:3.2,color:['#3d3a36','#6e2f2a','#2f4a3e','#c9b27a'][i%4],glass:'#d8dcc4'});return;}
    if(kind==='handcart'){wheel(-2,2,2.2,'#7c6a4c');this.poly([[-7,-2],[1,1],[5,-1],[-3,-4]],'#b79c70');this.rect(-4,-5,4,2,'#cdb37a');this.line([[3,-1],[7,-3]],'#8a7552',1);this.person(9,1,'#a2926e',i,true);}
    else if(kind==='horse'){wheel(-6,2,2.4,'#7c6a4c');wheel(1,3,2.4,'#7c6a4c');this.poly([[-10,-2],[2,2],[5,0],[-7,-4]],'#a88a5e');this.rect(-7,-6,8,3,'#c9a76c');this.line([[4,0],[8,-3]],'#7c6a4c',1);this.horse(11,1,step);}
    else if(kind==='coach'){wheel(-7,2);wheel(1,3);this.poly([[-10,-2],[2,3],[2,-8],[-10,-13]],'#3f5f4f');this.poly([[2,3],[5,1],[5,-10],[2,-8]],'#30483c');this.poly([[-10,-13],[2,-8],[5,-10],[-7,-15]],'#2b3d33');this.rect(-7,-10,4,3,'#e7d9a7');this.line([[5,-1],[9,-3]],'#5f5040',1);this.horse(13,1,step);}
    else if(kind==='oldtimer'){const color=['#3d3a36','#6e2f2a','#2f4a3e'][i%3];wheel(-5,2,2.3,'#2b2b2b');wheel(5,2,2.3,'#2b2b2b');this.poly([[-9,-2],[1,3],[10,-2],[0,-7]],color);this.poly([[-6,-4],[-1,-12],[5,-9],[0,-2]],color);this.poly([[-1,-11],[4,-8.5],[2,-5],[-3,-7]],'#d8dcc4');this.ellipse(9,-3,1.3,1.1,'#f0dda2');}
    else{const color=['#789a94','#af8266','#c3b487','#8b9b77'][i%4];wheel(-5,2);wheel(5,2);this.poly([[-9,-2],[1,3],[10,-2],[0,-8]],color);this.poly([[-6,-5],[0,-11],[8,-6],[3,-1]],color);this.poly([[0,-10],[5,-7],[3,-4],[-2,-7]],'#dce0be');this.ellipse(9,-2,1.4,1,'#f0dda2');this.ellipse(-8,-2,1,.8,'#c59475');}
  }
  drawBicycles(){
    const routes=this.sim.routes.filter(r=>r.length>2);
    for(let i=0;i<Math.min(3,this.sim.bikeCount);i++){
      const route=routes[(i*5+1)%Math.max(1,routes.length)];if(!route)continue;
      const span=(route.length-1)*2,travel=this.reduced?.5:(this.activityTime*.85+i*1.7)%span;
      const distance=travel<=route.length-1?travel:span-travel,segment=Math.min(route.length-2,Math.floor(distance));
      const a=this.sim.tiles.get(route[segment]),b=this.sim.tiles.get(route[segment+1]);if(!a||!b)continue;
      const p=this.streetPosition(a,b,distance-segment,1.7);
      this.enqueueActor(p.y,()=>{this.ctx.save();this.ctx.translate(p.x,p.y);
      for(const x of [-4,4]){this.ctx.beginPath();this.ctx.ellipse(x,0,2.5,2.2,0,0,TAU);this.ctx.strokeStyle='#758c78';this.ctx.lineWidth=.8;this.ctx.stroke();}
      this.line([[-4,0],[-1,-4],[1,0],[-4,0],[1,0],[4,-4],[4,0]],'#a48368',.8);
      this.line([[3,-5],[5,-5]],'#7d8b73',.8);this.line([[-1,-6],[0,-9],[3,-6]],'#a3ad79',1.8);
      this.line([[0,-5],[2,Math.sin(this.activityTime*6+i)*1.5]],'#8e8e6c',1);
      this.ellipse(1,-11,1.5,1.7,'#d8c399');this.ctx.restore();});
    }
  }
  formalGarden(){
    this.diamond(0,-1,22,11,this.lawn('#a9b582'));
    this.line([[-21,-1],[0,9],[21,-1]],'#e1d7b2',3);
    this.line([[0,-11],[0,9]],'#d9cfaa',2.5);
    this.line([[-20,-1],[20,-1]],'#d9cfaa',2);
    for(const [x,y] of [[-10,-2],[10,-2],[0,5]]){this.ellipse(x,y,5,2.8,'#809d71');this.ellipse(x,y-1,3.5,2,'#9eaf7a');}
    this.ellipse(0,-5,5,2.5,'#c9d3b4');this.ellipse(0,-5,3.7,1.6,'#8fb5a6');
  }
  // The one old place that was already there before the first hut.
  drawOrigin(t){
    const id=t.originId,c=this.ctx;
    if(id==='ancient-oak'){this.ellipse(0,2,22,8,'#728d5c33');this.tree(true,t.variant,!!t.bloomYear);return;}
    if(id==='stone-circle'){
      this.ellipse(0,2,23,9,'#8fa373');this.ellipse(0,1,18,7,'#a9b985');
      for(let i=0;i<7;i++){const a=i/7*TAU-Math.PI/2,x=Math.cos(a)*13,y=Math.sin(a)*6,h=6+hash(i,t.x)*5;
        this.ellipse(x,y+1,3.4,1.4,'#6f7c5b44');
        this.poly([[x-2.2,y+1],[x+2.2,y+1],[x+1.7,y-h],[x-1.6,y-h-1]],i%2?'#8b8b7e':'#9a998a');
        this.poly([[x-1.6,y-h-1],[x+.2,y-h-2],[x+.2,y-1],[x-1.7,y]],'#b2af99');
      }
      this.ellipse(0,-1,3.2,1.6,'#c4b98d');this.line([[0,-2],[0,-5]],'#8b8269',1);return;
    }
    if(id==='dolmen'){
      this.ellipse(0,3,23,9,'#8fa373');this.poly([[-17,3],[-12,-4],[0,-7],[13,-4],[18,3],[5,8]],'#a7b482');
      for(const x of [-7,6]){this.poly([[x-2.5,2],[x+2.5,2],[x+2.2,-10],[x-2.2,-10]],'#858579');this.poly([[x-2.2,-10],[x-.2,-11],[x-.2,1],[x-2.5,1]],'#aaa892');}
      this.poly([[-11,-10],[10,-12],[12,-8],[-9,-6]],'#9a998a');this.poly([[-11,-10],[-9,-6],[8,-5],[10,-12]],'#b7b39b');
      this.ellipse(0,5,7,2,'#7c8d64');return;
    }
    if(id==='rock-arch'){
      this.ellipse(0,4,24,9,'#a7b482');this.ellipse(0,7,20,6,'#c7c39b');
      this.poly([[-15,4],[-11,-8],[-5,-9],[-2,4]],'#8d8878');this.poly([[3,4],[7,-8],[14,-6],[16,4]],'#958f7d');
      this.poly([[-13,-7],[-6,-14],[0,-13],[7,-15],[13,-8],[6,-10],[0,-9],[-6,-10]],'#a8a28d');
      this.line([[-12,-7],[-5,-12],[1,-11],[7,-13],[13,-7]],'#c3bda3',1.4);
      this.line([[-8,1],[-8,-7]],'#736f62',1);this.line([[8,1],[9,-7]],'#736f62',1);return;
    }
    if(id==='warm-spring'){
      this.ellipse(0,3,21,8,'#8fa373');this.ellipse(0,1,15,6,'#a7b482');this.ellipse(0,1,11,4,'#8fc2bd');this.ellipse(0,1,8,2.8,'#b7ded4');
      for(const [x,y] of [[-13,3],[-9,-2],[-3,-4],[4,-4],[10,-2],[14,3]])this.ellipse(x,y,2.4,1.2,'#9a998a');
      for(let i=0;i<3;i++){const x=-4+i*4,bob=this.reduced?0:Math.sin(this.time*1.7+i)*1.5;c.save();c.globalAlpha=.55;this.line([[x,0],[x-1+bob,-7],[x+1+bob,-13],[x-1+bob,-19]],'#f4f1e7',1.6);c.restore();}
      return;
    }
    if(id==='shipwreck'){
      this.ellipse(0,4,23,9,'#c8bb8f');this.ellipse(0,7,19,5,'#e0d5ae');
      this.poly([[-16,1],[-10,6],[8,8],[15,2],[11,-2],[-4,-4]],'#6e5a45');
      this.poly([[-13,1],[-7,4],[7,5],[11,1],[3,0],[-4,-1]],'#8f7456');
      for(const x of [-7,-1,5])this.line([[x,-1],[x+1,5]],'#4f4234',1.2);
      this.line([[2,0],[8,-15]],'#5a4a3a',2);this.poly([[8,-15],[15,-13],[8,-9]],'#d7c9a2');
      this.line([[-12,2],[-15,-7]],'#5a4a3a',1.3);
      c.save();c.globalAlpha=.7;this.line([[-18,7],[-11,9],[-4,8],[3,10]],'#f7f0dc',1.4);c.restore();return;
    }
    this.ellipse(0,2,18,7,'#8fa373');this.tree(false,t.variant);
  }
  drawHeritage(){
    const c=this.ctx,tiles=[...this.sim.tiles.values()];
    if(this.showHistory){
      const original=this.historySnapshot?new Set(this.historySnapshot.land):new Set(tiles.filter(t=>t.natural).map(t=>key(t.x,t.y)));
      for(const id of original){const t=this.sim.tiles.get(id);if(!t)continue;const p=this.p(t.x,t.y),corners=[[0,-11.5],[23,0],[0,11.5],[-23,0]],adj=[[t.x,t.y-1],[t.x+1,t.y],[t.x,t.y+1],[t.x-1,t.y]];for(let i=0;i<4;i++)if(!original.has(key(...adj[i]))){const a=corners[i],b=corners[(i+1)%4];this.line([[p.x+a[0],p.y+a[1]],[p.x+b[0],p.y+b[1]]],'#a07851',2.5);}}
      for(const t of tiles.filter(t=>t.interventionMemory)){const p=this.p(t.x,t.y);this.diamond(p.x,p.y-2,20,10,'#d6bf7433',t.interventionMemory.type==='rumble'?'#b48368':'#789eaa');}
    }
    for(const t of tiles){
      const p=this.p(t.x,t.y);
      if(t.oldDike&&t.kind==='land'&&aroundLand(this.sim,t)){this.line([[p.x-17,p.y],[p.x,p.y+8],[p.x+17,p.y]],'#9e9c7b',1.2);}
      if(t.abandonedYear&&t.kind==='water')drawOldPosts(this,t);
      if(this.showHistory&&t.floodHistory)this.diamond(p.x,p.y,21,10,'#88b2be33','#82a4b0');
    }
  }
  drawCoastOverlay(){
    const ids=this.historySnapshot?new Set(this.historySnapshot.land):new Set([...this.sim.tiles.values()].filter(t=>t.natural).map(t=>key(t.x,t.y)));
    const corners=[[0,-11.5],[23,0],[0,11.5],[-23,0]];
    for(const id of ids){const t=this.sim.tiles.get(id);if(!t)continue;const p=this.p(t.x,t.y),adj=[[t.x,t.y-1],[t.x+1,t.y],[t.x,t.y+1],[t.x-1,t.y]];for(let i=0;i<4;i++)if(!ids.has(key(...adj[i]))){const a=corners[i],b=corners[(i+1)%4],points=[[p.x+a[0],p.y+a[1]],[p.x+b[0],p.y+b[1]]];this.line(points,'#f8f0d9cc',4);this.line(points,'#b88b54',1.8);}}
  }
  // Landmarks only introduce themselves when they appear, then the island gets its picture back.
  landmarkRevealsFor(){
    const court=this.sim.court&&this.sim.tile(this.sim.court.x,this.sim.court.y),list=[];
    if(['royal-palace','palace'].includes(court?.building))list.push({tile:court,label:court.building==='palace'?(this.sim.year<1250?'DE BURCHT':'HET KASTEEL'):'HET NIEUWE PALEIS',lift:court.building==='palace'?(this.sim.year<1250?80:100):100});
    const origin=this.sim.origin&&this.sim.tile(this.sim.origin.x,this.sim.origin.y);
    if(origin?.building==='origin')list.push({tile:origin,label:(origin.originName||this.sim.origin.name).toUpperCase(),lift:66});
    const home=this.sim.buildings.find(t=>t.foundingHome);
    if(home&&['manor','palace'].includes(home.building))list.push({tile:home,label:home.building==='palace'?(court?'HET OUDE PALEIS · HET EERSTE HUIS':'PALEIS · HET EERSTE HUIS'):'HET EERSTE HUIS',lift:home.building==='palace'?104:82});
    return list;
  }
  trackLandmarkReveals(now){
    for(const item of this.landmarkRevealsFor()){
      const id=key(item.tile.x,item.tile.y),signature=`${item.tile.building}|${item.tile.builtYear??''}|${item.label}`;
      if(this.landmarkSeen.get(id)===signature)continue;
      this.landmarkSeen.set(id,signature);
      this.landmarkReveals=this.landmarkReveals.filter(r=>r.id!==id);
      this.landmarkReveals.push({id,tile:item.tile,label:item.label,lift:item.lift,until:now+6000});
    }
    this.landmarkReveals=this.landmarkReveals.filter(r=>r.until>now);
  }
  drawLandmarkLabels(now){
    if(!this.showDetails)return;
    for(const r of this.landmarkReveals){
      if(r.until<=now)continue;
      const p=this.point(r.tile.x,r.tile.y);
      this.landmarkLabel(r.label,p.x,p.y-r.lift*this.zoom);
    }
  }
  landmarkLabel(label,x,y){
    const p={x},c=this.ctx;
    if(p.x<25||p.x>this.width-25||y<25||y>this.height-40)return;
    c.save();c.font='600 9.5px "DM Sans", sans-serif';const w=Math.round(c.measureText(label).width+18);
    const box=this.reserveLabel(p.x,y-12,w,21);if(!box){c.restore();return;}
    c.fillStyle='#faf5dfed';c.fillRect(box.x,box.y,w,21);c.fillStyle='#80704b';c.textAlign='center';c.fillText(label,Math.round(box.x+w/2),box.y+14);c.restore();
  }
  drawVisitors(){
    if(this.sim.storm)return;
    let budget=Math.min(8,Math.max(2,Math.round(Math.sqrt(Math.max(0,this.sim.population))*.3)));
    const available=this.sim.land.filter(t=>t.walkable&&['forest','park','beach','bonfire','festival-ground','playground','fairground','shop','bakery','cafe'].includes(t.building)&&(t.building!=='fairground'||this.sim.power>0)).sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));
    const count=Math.min(available.length,Math.floor(budget/2));
    const places=Array.from({length:count},(_,i)=>available[Math.floor((i+.5)*available.length/count)]);
    // Visitors spread over reachable places; a beach does not consume the entire crowd.
    for(const tile of places){
      if(budget<=0)break;
      if(tile.building==='fairground'&&this.sim.power<=0)continue;
      const p=this.p(tile.x,tile.y),c=this.ctx;
      this.enqueueActor(p.y+8,()=>{c.save();c.translate(p.x,p.y-2);
      const type=tile.building;
      if(type==='beach'){
        const water=neighbors(tile).map(([x,y])=>this.sim.tile(x,y)).find(t=>t?.kind==='water'&&!t.building);
        if(water){const d=this.p(water.x-tile.x,water.y-tile.y),bob=this.reduced?0:Math.sin(this.activityTime*1.4)*.5;
          this.ellipse(d.x*.85,d.y*.85,4,1.3,'#e1edda');this.ellipse(d.x*.85,d.y*.85-2+bob,1.5,1.8,'#d5bd93');}
        this.ellipse(-10,1,1.5,1,'#cfb48d');this.line([[-9,2],[-7,3]],'#a8896a',1.4);
      }else if(['bonfire','festival-ground'].includes(type)){this.person(-15,9,'#bc9d70',1);this.person(14,8,'#92a17d',2);
      }else if(type==='park'){
        this.person(13,4,'#b7a37d',1);this.poly([[12,-1],[15,-2],[18,0],[15,1]],'#e2d9b6');
      }else if(type==='forest'){
        const walk=this.reduced?0:Math.sin(this.activityTime*.6+tile.x)*5;
        this.lifesize(walk,5,()=>{this.person(walk,5,'#ac9a73',2,true);this.rect(walk-2,0,2,3,'#8d9b6f');});
      }else if(type==='playground'){
        const swing=this.reduced?0:Math.sin(this.activityTime*2)*3;
        this.ellipse(-2+swing,-9,1.4,1.6,'#dac398');this.line([[-2+swing,-7],[-2+swing,-5]],'#ab8970',2);
        this.person(16,4,'#9fa875',3);
      }else if(type==='cafe'){
        this.person(-21,3,'#9ca37d',0);this.person(15,6,'#b5a078',2);
      }else{
        this.person(-8,10,'#a38e70',2);this.person(-14,7,'#9fa97f',4);
      }
      c.restore();});budget-=2;
    }
  }
  drawWorldEffects(){
    for(const effect of this.effects){
      const p=this.p(effect.x,effect.y),age=effect.elapsed,fade=Math.min(1,age*3,4.8-age);
      this.ctx.save();this.ctx.globalAlpha=fade*.8;
      // A finished gift: confetti fountains up and a few small fireworks pop overhead.
      if(effect.type==='gift'){const c=this.ctx;c.globalAlpha=fade;for(let i=0;i<26;i++){const f=((age*.55)+hash(i,31))%1,a=hash(i,7)*Math.PI*2,rr=f*30;this.rect(p.x+Math.cos(a)*rr,p.y-34+f*f*40-Math.sin(f*Math.PI)*30,2,1.4,['#d4644f','#e2c26a','#5c8fc0','#c98fb0','#8cc07a'][i%5]);}
        for(let k=0;k<3;k++){const cyc=(age*.6+k*.33)%1,bx=p.x+(k-1)*22,by=p.y-70-k*8;if(cyc>.2){const open=(cyc-.2)/.8;c.globalAlpha=fade*(1-open);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;this.ellipse(bx+Math.cos(a)*open*18,by+Math.sin(a)*open*14,1.4,1.4,['#ffd36a','#ff6b5a','#7fd0ff'][k]);}}}
        c.restore();continue;}
      const danger=effect.type==='rumble',color=danger?'#d1a179':'#e8d49b';
      this.diamond(p.x,p.y,25,12,danger?'#dbab7133':'#edf0be33',color);
      if(effect.type==='rain'){
        this.ellipse(p.x-10,p.y-46,13,7,'#e9ecde');this.ellipse(p.x+3,p.y-49,16,9,'#eef0e0');this.ellipse(p.x+17,p.y-45,10,6,'#e5eadc');
        for(let i=0;i<11;i++){const fall=this.reduced?.5:(age*1.4+i*.17)%1;const x=p.x-17+i*3;this.line([[x,p.y-37+fall*33],[x-2,p.y-32+fall*33]],'#8baea2',1);}
      }else if(['celebrate','palace','nudge','built'].includes(effect.type)){
        for(let i=0;i<7;i++){const a=i*TAU/7+age*.3,r=12+(this.reduced?0:age*5);const x=p.x+Math.cos(a)*r,y=p.y-14+Math.sin(a)*r*.5;this.line([[x,y],[x,y-3]],i%2?'#c5b177':'#9cad78',1.4);}
      }else if(danger){for(let i=0;i<5;i++)this.ellipse(p.x+(i-2)*9,p.y-2,3+age,1.5+age*.4,'#d6c09c77');}
      this.ctx.restore();
    }
  }
  drawEffectLabels(){
    const c=this.ctx;
    // Look, do not read: only a present for you and the moment of the century get a few words.
    const worth=e=>e.moment||['gift','ending','endgame','crisis'].includes(e.type);
    for(const effect of this.effects.filter(e=>e.label&&e.elapsed<1.9&&worth(e)).sort((a,b)=>(b.priority||0)-(a.priority||0)||a.elapsed-b.elapsed).slice(0,1)){
      const p=this.point(effect.x,effect.y),rise=this.reduced?0:Math.min(12,effect.elapsed*4);
      c.save();c.globalAlpha=Math.max(0,Math.min(1,effect.elapsed*5,(1.9-effect.elapsed)/.6));c.font='500 11px "DM Sans", sans-serif';
      const translated=nl(effect.label),label=translated.length>46?translated.slice(0,43)+'…':translated,width=Math.round(Math.min(this.width-24,c.measureText(label).width+16));
      const box=this.reserveLabel(p.x,p.y-64*this.zoom-rise,width,22);if(!box){c.restore();continue;}
      c.fillStyle=effect.type==='rumble'?'#f1e2c9f0':'#f9f8e8ee';c.fillRect(box.x,box.y,width,22);
      c.fillStyle=effect.type==='rumble'?'#9a7051':'#65784e';c.textAlign='center';c.fillText(label,Math.round(box.x+width/2),box.y+14);c.restore();
    }
  }
  smallBoat(){
    this.ellipse(0,4,14,4,'#86b29c18');
    this.poly([[-11,0],[10,-3],[5,5],[-6,5]],'#a6936c');
    this.poly([[-11,0],[-3,2],[10,-3],[2,-5]],'#d2c09a');
  }
  // Soft cloud shadows drift across the island, matching the shape of the clouds above.
  drawCloudShadows(){
    if(this.reduced||this.sim.storm)return;
    const c=this.ctx,through=Math.max(0,Math.min(1,1-(this.zoom/Math.max(.3,this.fitZoom||1)-1)/.7));
    if(through<=.02)return;
    const night=this.light?.night?.18:1,alpha=(0.068*through*night).toFixed(3);
    c.save();c.fillStyle=`rgba(32,54,44,${alpha})`;
    const span=1700;
    for(let i=0;i<4;i++){
      const wx=((hash(i,55)*span+this.time*(i%2?.8:1.3))%span)-span/2,wy=hash(i,22)*560-430;
      const x=this.origin.x+(wx+45)*this.zoom,y=this.origin.y+(wy+115)*this.zoom,s=(.6+hash(i,5)*.55)*this.zoom;
      c.save();c.translate(x,y);c.scale(s*1.22,s*.72);
      c.beginPath();
      c.ellipse(-18,0,25,11,0,0,TAU);
      c.ellipse(0,-6,24,15,0,0,TAU);
      c.ellipse(22,-1,25,12,0,0,TAU);
      c.ellipse(6,5,36,10,0,0,TAU);
      c.fill();c.restore();
    }
    c.restore();
  }
  drawClouds(){
    const c=this.ctx;
    for(let i=0;i<4;i++){
      // In world space, so zooming and panning move the clouds too.
      const span=1700,wx=((hash(i,55)*span+this.time*(i%2?.8:1.3))%span)-span/2,wy=hash(i,22)*560-430;
      const x=this.origin.x+wx*this.zoom,y=this.origin.y+wy*this.zoom,s=(.6+hash(i,5)*.55)*this.zoom;
      // Zooming in takes you through the clouds: they thin out and are gone when you are close.
      const through=Math.max(0,Math.min(1,1-(this.zoom/Math.max(.3,this.fitZoom||1)-1)/.7));if(through<=.02)continue;
      c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=.34*through;
      this.ellipse(15,40,44,13,'#86a58b13');
      this.ellipse(-18,0,23,10,'#f7f9e9');this.ellipse(0,-6,22,15,'#f7f9e9');this.ellipse(22,-1,23,11,'#f7f9e9');this.ellipse(6,5,34,9,'#f7f9e9');c.restore();
    }
  }
  drawBirds(){
    const c=this.ctx;
    // A few birds of prey soaring in slow circles around the highest peak.
    const key=`${this.sim.seed}|${this.sim.land.length}`;if(this.peakKey!==key){this.peakKey=key;this.peak=this.sim.land.filter(t=>t.landform==='mountain'||t.landform==='volcano').sort((a,b)=>(b.relief||0)-(a.relief||0))[0]||null;}
    if(this.peak&&!this.sim.storm){const base=this.point(this.peak.x,this.peak.y),h=(this.peak.relief||55)*1.9*this.zoom,z=this.zoom;c.strokeStyle='#4f5a52aa';c.lineWidth=1.2;
      for(let i=0;i<3;i++){const a=(this.reduced?i*2:this.time*.18+i*2.1),rx=(34+i*12)*z,ry=rx*.38,x=base.x+Math.cos(a)*rx,y=base.y-h*(.7+i*.12)+Math.sin(a)*ry,wing=(1.6+Math.sin(this.time*1.2+i)*.6)*z,span=6*z;
        c.beginPath();c.moveTo(x-span,y-wing*.4);c.quadraticCurveTo(x-span*.45,y-wing,x,y);c.quadraticCurveTo(x+span*.45,y-wing,x+span,y-wing*.4);c.stroke();}}
    c.strokeStyle='#7d978579';c.lineWidth=1;
    for(let i=0;i<5;i++){
      const x=this.width*(.66+hash(i,7)*.2)+Math.sin(this.time*.12+i)*17;
      const y=this.height*(.2+hash(i,6)*.14)+Math.cos(this.time*.2+i)*7;
      const wing=2+Math.sin(this.time*3+i)*1.3;
      c.beginPath();c.moveTo(x-4,y-wing);c.quadraticCurveTo(x-1,y-wing,x,y);c.quadraticCurveTo(x+1,y-wing,x+4,y-wing);c.stroke();
    }
  }
  drawRipples(){
    this.ripples=this.ripples.filter(r=>this.time-r.time<2.5);
    for(const r of this.ripples){const t=(this.time-r.time)/2.5;const c=this.ctx;c.strokeStyle=`rgba(249,250,226,${(1-t)*.9})`;c.lineWidth=1;c.beginPath();c.ellipse(r.x,r.y,10+t*50,5+t*25,0,0,TAU);c.stroke();}
  }
  drawRain(){
    const c=this.ctx;c.fillStyle='#657e6d0c';c.fillRect(0,0,this.width,this.height);
    for(let i=0;i<70;i++){
      const x=(hash(i,2)*this.width+this.time*28)%this.width;
      const y=(hash(i,3)*this.height+this.time*150)%this.height;
      this.line([[x,y],[x-3,y+9]],'#ecf1dd66',.8);
    }
  }
}
