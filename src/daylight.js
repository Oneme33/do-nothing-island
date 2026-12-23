// Days, nights and seasons are ambience only: they never touch the simulation or its randomness.
export const DAY_SECONDS=150;
export const SEASON_DAYS=2;
export const SEASON_NAMES=['lente','zomer','herfst','winter'];
export const DAYLIGHT_START=DAY_SECONDS*.32;
// Every visit begins on a morning, in any of the four seasons.
export const randomDaylightStart=(roll=Math.random())=>DAYLIGHT_START+DAY_SECONDS*SEASON_DAYS*Math.min(3,Math.floor(roll*4));
const dayClamp=n=>Math.max(0,Math.min(1,n));
const DAY_TAU=Math.PI*2;
const SUMMER_NOON={phase:.5,darkness:0,dusk:0,night:false,season:1,seasonName:'zomer',spring:0,summer:1,autumn:0,winter:0};
// A season has a plateau and soft edges, so leaves turn gradually instead of switching.
function seasonAmount(position,index){
 let distance=Math.abs(position-(index+.5));distance=Math.min(distance,4-distance);
 return dayClamp((.62-distance)/.24);
}
export function daylightAt(clock,enabled=true){
 if(!enabled||!Number.isFinite(clock))return SUMMER_NOON;
 const phase=((clock/DAY_SECONDS)%1+1)%1,sun=-Math.cos(DAY_TAU*phase);
 const darkness=dayClamp((.2-sun)/.7),dusk=dayClamp(1-Math.abs(sun-.05)/.3)*(1-darkness*.5);
 const position=((clock/DAY_SECONDS/SEASON_DAYS)%4+4)%4,season=Math.floor(position);
 return{phase,darkness,dusk,night:darkness>.5,season,seasonName:SEASON_NAMES[season],spring:seasonAmount(position,0),summer:seasonAmount(position,1),autumn:seasonAmount(position,2),winter:seasonAmount(position,3)};
}
const leafCache=new Map();
const toRgb=hex=>{const n=parseInt(hex.slice(1,7),16);return[n>>16&255,n>>8&255,n&255];};
const toHex=rgb=>'#'+rgb.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
// Deciduous leaves turn amber in autumn and frosted in winter.
export function seasonalLeaf(hex,light){
 if(!light||(!light.autumn&&!light.winter)||typeof hex!=='string'||hex[0]!=='#'||hex.length<7)return hex;
 const autumn=Math.round(light.autumn*8)/8,winter=Math.round(light.winter*8)/8,cacheKey=`${hex}|${autumn}|${winter}`;
 if(leafCache.has(cacheKey))return leafCache.get(cacheKey);
 let rgb=toRgb(hex);const warm=(rgb[0]+rgb[1])%3===0?[204,132,70]:(rgb[0]+rgb[1])%3===1?[219,166,82]:[190,112,72];
 rgb=rgb.map((v,i)=>v+(warm[i]-v)*autumn*.85);
 rgb=rgb.map((v,i)=>v+([222,226,219][i]-v)*winter*.5);
 const result=toHex(rgb)+hex.slice(7);
 if(leafCache.size>600)leafCache.clear();leafCache.set(cacheKey,result);return result;
}
export const buildingGrowthScale=(year,tile)=>tile.building!=='bridge'&&tile.builtYear&&year-tile.builtYear<3?.75+(year-tile.builtYear)/12:1;
export const LIGHTHOUSE_SCALE=1.4;
export const LIGHTHOUSE_LANTERN_Y=-60;
const FIRES=new Set(['campfire','bonfire']);
// Lights are painted after the island, so anything standing right in front must hide them.
const LOW_FRONT=new Set(['airfield','castle-garden','farm','beach','park','garden','campfire','bonfire','playground','campus-square','palace-square','town-square','royal-garden','ruins']);
const TALL=new Set(['tower','townhouse','palace','manor','factory','powerplant','science-center','church','lighthouse']);
const coversLight=t=>!!t&&t.kind==='land'&&(!!t.landform||!!t.buildSite||!!t.building&&!LOW_FRONT.has(t.building));
// Rough visible heights of what may stand in front, in tile units, to decide which windows are covered.
const FRONT_HEIGHT={cathedral:70,monastery:34,warehouse:34,hut:28,house:38,townhouse:52,tower:72,manor:52,palace:110,'royal-palace':140,factory:52,powerplant:55,church:62,lighthouse:75,windmill:56,museum:32,station:26,observatory:36,carillon:56,watchtower:50,'tea-house':32,bandstand:32,'book-boat':22,'bee-garden':14,bathhouse:28,'fire-bell':52,allotment:18,'kite-field':10,'science-center':40,school:34,library:34,workshop:40,tree:42,forest:36};
export function windowHidden(sim,w){
 const lowest=Math.max(...w.points.map(p=>p[1]));
 for(const [dx,dy,rows] of [[1,1,1],[2,2,2]]){
  const front=sim.tile(w.tile.x+dx,w.tile.y+dy);if(!front||front.kind!=='land'||!front.building)continue;
  const height=FRONT_HEIGHT[front.building]??(LOW_FRONT.has(front.building)?0:35);
  if(lowest>=w.baseY+23*rows*w.unit-height*w.unit)return true;
 }
 return false;
}
// Trees and other silhouettes recorded while the island was drawn can cover a window that is behind them.
export function lightBlocked(r,w){
 const points=w.points||[],center=points.length?[points.reduce((n,p)=>n+p[0],0)/points.length,points.reduce((n,p)=>n+p[1],0)/points.length]:null;
 for(const b of r.lightBlockers||[]){
  if(b.depth<=w.baseY+.5)continue;
  for(const [x,y] of center?[...points,center]:points){const dx=(x-b.x)/b.rx,dy=(y-b.y)/b.ry;if(dx*dx+dy*dy<=1)return true;}
 }
 return false;
}
export function lightHidden(sim,t){
 return coversLight(sim.tile(t.x+1,t.y+1))||TALL.has(sim.tile(t.x+2,t.y+2)?.building);
}
// Darkness is multiplied over the finished island; windows, fires and streetlights glow on top.
const FAREWELL_NIGHT=[74,62,116];
// A pool of light without an edge: full in the middle (up to `core`), nothing at the rim. Every colour is mixed once.
const softColours=new WeakMap();
function softLight(c,x,y,rx,ry,colour,strength,core=0,turn=0){
 let mixed=softColours.get(c);if(!mixed)softColours.set(c,mixed=new Map());const key=`${colour}/${core}`;let light=mixed.get(key);
 if(!light){light=c.createRadialGradient(0,0,0,0,0,1);if(!light)return;for(const [stop,a] of [[0,1],[core+(1-core)*.25,.82],[core+(1-core)*.55,.36],[core+(1-core)*.8,.09],[1,0]])light.addColorStop(stop,`rgba(${colour},${a})`);mixed.set(key,light);}
 c.save();c.globalAlpha*=Math.min(1,strength);c.translate(x,y);if(turn)c.rotate(turn);c.scale(rx,ry);c.fillStyle=light;c.fillRect(-1,-1,2,2);c.restore();
}
export function drawDaylight(r,light){
 if(!light||(!light.darkness&&!light.dusk))return;
 const c=r.ctx;c.save();c.setTransform(r.dpr,0,0,r.dpr,0,0);
 if(light.dusk>0){c.globalCompositeOperation='source-over';c.fillStyle=`rgba(240,160,96,${(light.dusk*.14).toFixed(3)})`;c.fillRect(0,0,r.width,r.height);}
 if(light.darkness>0){
  const k=light.darkness*.52,night=(r.farewell?FAREWELL_NIGHT:[56,72,118]).map(v=>Math.round(255+(v-255)*k));
  c.globalCompositeOperation='multiply';c.fillStyle=`rgb(${night.join(',')})`;c.fillRect(0,0,r.width,r.height);
  c.globalCompositeOperation='lighter';c.translate(r.origin.x,r.origin.y);c.scale(r.zoom,r.zoom);
  const d=light.darkness,glow=(x,y,rx,ry,color)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,DAY_TAU);c.fillStyle=color;c.fill();};
   for(const t of r.visibleTiles||[]){
   if(t.kind!=='land')continue;const p=r.p(t.x,t.y);
   if(t.building==='lighthouse'){
    if(r.lightsOut||r.farewell)continue;
    // A slow sweep of light over the sea; the beam is a soft wedge from the lantern room.
    const angle=(r.dayClock*.8)%DAY_TAU,x=p.x,y=p.y-2+LIGHTHOUSE_LANTERN_Y*LIGHTHOUSE_SCALE*buildingGrowthScale(r.sim.year,t),len=280,spread=.12;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(angle-spread)*len,y+Math.sin(angle-spread)*len*.5);c.lineTo(x+Math.cos(angle+spread)*len,y+Math.sin(angle+spread)*len*.5);c.closePath();
    c.fillStyle=`rgba(255,236,170,${(.11*d).toFixed(3)})`;c.fill();
    glow(x,y,20,14,`rgba(255,225,150,${(.22*d).toFixed(3)})`);glow(x,y,5,5,`rgba(255,245,200,${(.6*d).toFixed(3)})`);continue;
   }
   if(lightHidden(r.sim,t))continue;
   // Two small lamps in the grass. The statue itself gets its daylight back, a little warmer, and the light fades out softly:
   // no beams with an edge, those hide what they should show. Before electricity they are oil lamps, and dimmer.
   if((t.building==='statue'||t.building==='monument')&&!r.lightsOut&&!t.fire){
    const k=d*(r.sim.power>0?1:.85),tall=t.building==='statue'?74:84;
    c.globalCompositeOperation='color-dodge';softLight(c,p.x,p.y-tall*.55,25,tall*.68,'118,108,78',k,.45);softLight(c,p.x,p.y+4,36,16,'62,54,34',k*.8,.1);
    c.globalCompositeOperation='lighter';
    for(const side of [-1,1]){
     // A house right in front of a lamp keeps its light behind the house.
     if(coversLight(r.sim.tile(t.x+(side>0?1:0),t.y+(side>0?0:1)))||FRONT_HEIGHT[r.sim.tile(t.x+(side>0?2:1),t.y+(side>0?1:2))?.building]>=36)continue;
     const x=p.x+side*21,y=p.y+7;softLight(c,x-side*7,y-14,7,23,'255,222,150',.1*k,0,side*-.5);softLight(c,x,y,9,5,'255,228,170',.34*k);softLight(c,x,y,2.4,1.6,'255,244,214',.75*k,.1);}
    continue;
   }
   if(FIRES.has(t.building)||t.fire){glow(p.x,p.y-8,34,17,`rgba(255,150,70,${(.13*d).toFixed(3)})`);glow(p.x,p.y-8,12,7,`rgba(255,190,110,${(.22*d).toFixed(3)})`);continue;}
  }
  // Only real windows and real lamp posts light up: their shapes were recorded while the island was drawn.
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';
  // One night without a single lamp.
  if(!r.lightsOut)for(const w of r.litWindows||[]){if((!w.grand&&windowHidden(r.sim,w))||lightBlocked(r,w))continue;c.beginPath();w.points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=`rgba(255,214,130,${(.85*d).toFixed(3)})`;c.fill();}
  c.globalCompositeOperation='lighter';
  // Glowing lava stays bright in the dark.
  for(const l of r.litLava||[]){glow(l.x,l.y,16*l.scale,8*l.scale,`rgba(255,110,40,${(.32*d).toFixed(3)})`);glow(l.x,l.y,5*l.scale,2.6*l.scale,`rgba(255,190,90,${(.75*d).toFixed(3)})`);}
  if(!r.lightsOut)for(const l of r.litLamps||[]){if(l.tile&&lightHidden(r.sim,l.tile))continue;if(lightBlocked(r,{baseY:l.baseY??l.y,points:[[l.x,l.y]]}))continue;softLight(c,l.x,l.y,15*l.scale,11*l.scale,'255,215,150',.36*d);softLight(c,l.x,l.y,3*l.scale,2.8*l.scale,'255,236,180',.85*d,.35);}
 }
 c.restore();
}
