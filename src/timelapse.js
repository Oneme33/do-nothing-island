import {IslandRenderer} from './renderer.js';
import {islandIdentity} from './identity.js';
import {localizeCanvasContext} from './localization.js';
import {recordFilm,FILM_SECONDS} from './filmlog.js';
// Your island in twenty seconds, drawn with the real thing from the diary it kept.
// Slow at the first hut, a little pause on the last picture.
export function filmPosition(seconds,frames){const u=Math.max(0,Math.min(1,seconds/(FILM_SECONDS-3)));return Math.min(frames-1,(frames-1)*Math.pow(u,1.4));}
// A second island behind the scenes, on a canvas nobody sees.
export function offstage(sim,width,height,dpr=1){
 const canvas=document.createElement('canvas');canvas.getBoundingClientRect=()=>({width,height,left:0,top:0});
 const r=new IslandRenderer(canvas,sim);r.resizeObserver?.disconnect?.();r.dpr=dpr;r.width=width;r.height=height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 r.quiet=true;r.posing=true;r.reduced=false;return{canvas,renderer:r};
}
// Plays inside a copy of the island, so the real one never notices.
export class IslandFilm{
 constructor(canvas,copy,{width=1280,height=720,dpr=1,adapt=false}={}){
  this.canvas=canvas;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);this.dpr=dpr;this.adapt=adapt;this.pace=[];this.c=localizeCanvasContext(canvas.getContext('2d'));this.width=width;this.height=height;
  this.identity=islandIdentity(copy);this.helped=copy.interferences||0;recordFilm(copy,true);this.film=copy.film;this.sim=copy;
  Object.assign(copy,{storm:0,weather:null,festival:null,ending:null,cinematic:null,protestUntil:0,project:null,neighbour:null,projectSites:[]});if(copy.wishes)copy.wishes.active=null;if(copy.hazards)copy.hazards.events=[];copy.centuries=null;
  for(const t of copy.tiles.values())for(const k of ['buildSite','fire','quakeDamage','treasure','wetUntil','crackUntil','scorchedUntil','burntForest','extensionLevel','builtYear','yardOf','plannedMarker','futureBuilding','abandonedYear','mudflowYear'])delete t[k];
  this.isles=copy.islets?JSON.parse(JSON.stringify(copy.islets)):null;
  this.original=new Map([...copy.tiles].map(([id,t])=>[id,{...t}]));
  const {canvas:stage,renderer}=offstage(copy,width,height,dpr);this.stage=stage;this.renderer=renderer;
  this.rewind();
 }
 rewind(){this.page=-1;this.turnTo(0);const r=this.renderer;r.userZoom=1;r.pan={x:0,y:0};r.lastFrame=0;for(let i=0;i<3;i++)r.draw(i*16);r.zoom=r.fitZoom;const home=r.p(-1,1);r.center={x:home.x,y:home.y-10};}
 turnTo(index){
  if(index<this.page){this.page=-1;}
  if(index===this.page)return;
  const s=this.sim,film=this.film;if(this.page<0)for(const [id,t] of this.original)Object.assign(s.tiles.get(id),t,{building:null,road:false,castle:false});
  let changed=false;
  while(this.page<index){const [,,changes]=film.frames[++this.page];for(let i=0;i<changes.length;i+=3){
   const t=s.tile(changes[i],changes[i+1]);if(!t)continue;const [kind,building,architecture,flags]=film.names[changes[i+2]].split('|');changed=true;
   t.kind=kind;t.building=building||null;t.architecture=architecture||undefined;t.castle=!!(flags&1);t.road=!!(flags&2);t.material=flags&4?'stone':undefined;}}
  s.year=film.frames[index][0];s.population=film.frames[index][1];s.era=s.year>=2080?4:s.year>=1920?3:s.year>=1750?2:s.year>=120?1:0;
  // The islets fill up and get their causeway in their own time.
  const isles=this.isles;if(isles&&s.islets){const y=s.year;s.islets.ferry=isles.ferry&&y>=isles.ferry?isles.ferry:null;s.islets.linked=isles.linked!=null&&y>=1965?isles.linked:null;isles.list.forEach((islet,i)=>{s.islets.list[i].houses=isles.ferry?Math.max(0,Math.min(islet.houses||0,Math.floor((y-isles.ferry-i*40)/45)+1)):0;});}
  if(changed)s.rebuildRoads();
 }
 // A device that cannot keep up gets a slightly softer picture instead of a stuttering one.
 keepUp(now){
  const gap=now-(this.at??now);this.at=now;if(!this.adapt||this.dpr<=1||gap<=0||gap>400)return;this.pace.push(gap);if(this.pace.length<24)return;
  const slow=[...this.pace].sort((a,b)=>a-b)[12]>30;this.pace=[];if(!slow)return;
  this.dpr=Math.max(1,this.dpr*.75);const r=this.renderer;r.dpr=this.dpr;for(const canvas of [this.stage,this.canvas]){canvas.width=Math.round(this.width*this.dpr);canvas.height=Math.round(this.height*this.dpr);}
 }
 // One picture of the film, at a given second. Inside the closing scene the page itself shows the year, and it ends at dusk.
 draw(seconds,{bare=false}={}){
  this.keepUp(typeof performance==='undefined'?0:performance.now());
  const frames=this.film.frames,at=filmPosition(seconds,frames.length),index=Math.floor(at),next=frames[Math.min(frames.length-1,index+1)];this.turnTo(index);
  const s=this.sim,r=this.renderer,page=frames[index],year=Math.round(page[0]+(next[0]-page[0])*(at-index)),end=Math.max(0,Math.min(1,(seconds-(FILM_SECONDS-3.4))/2.6));
  // Two years of seasons pass by, always around noon; only at the very end the evening falls.
  const day=Math.floor(Math.min(.999,seconds/(FILM_SECONDS-3))*16);r.dayClock=150*((end>0?18:day)+.5+end*(bare?.235:.42));r.paused=true;r.draw(100+seconds*1000);
  const c=this.c,w=this.canvas.width,h=this.canvas.height,k=h/720;c.drawImage(this.stage,0,0,w,h);if(bare)return{year,population:page[1]};
  c.save();c.scale(k,k);const W=w/k;c.textAlign='left';
  c.fillStyle='rgba(251,248,238,.92)';c.fillRect(40,588,344,92);c.fillStyle=this.identity.main;c.fillRect(40,588,7,92);
  c.fillStyle='#293d32';c.font='46px Georgia, serif';c.fillText(String(year),66,648);const wide=c.measureText('0000').width;c.font='17px "DM Sans",sans-serif';c.fillStyle='#5c6c4e';c.fillText(this.identity.name,82+wide,626);c.fillStyle='#7b866e';c.fillText(`${page[1].toLocaleString('nl-NL')} inwoners`,82+wide,651);
  if(end>.35){c.globalAlpha=Math.min(1,(end-.35)*2.4);c.textAlign='center';c.font='34px Georgia, serif';c.fillStyle='#fdfbf4';c.strokeStyle='rgba(34,52,48,.55)';c.lineWidth=5;c.lineJoin='round';const line=this.helped===0?'En jij deed niets.':this.helped<=10?'En jij deed bijna niets.':'En jij kon het niet laten.';c.strokeText(line,W/2,92);c.fillText(line,W/2,92);c.globalAlpha=1;}
  c.restore();
 }
 close(){this.renderer.kept?.clear();this.stage.width=this.stage.height=0;}
}
const FILM_TYPES=['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp9','video/webm'];
export const filmType=()=>typeof MediaRecorder==='undefined'?null:FILM_TYPES.find(t=>MediaRecorder.isTypeSupported?.(t))||null;
// Films the canvas while it plays. Resolves to a file, or to nothing where the browser cannot do it.
export function filmRecorder(canvas){
 const type=filmType();if(!type||typeof canvas.captureStream!=='function')return null;
 try{const recorder=new MediaRecorder(canvas.captureStream(30),{mimeType:type,videoBitsPerSecond:5e6}),parts=[];recorder.ondataavailable=e=>{if(e.data?.size)parts.push(e.data);};
  const done=new Promise(resolve=>{recorder.onstop=()=>resolve(parts.length?new Blob(parts,{type:type.split(';')[0]}):null);recorder.onerror=()=>resolve(null);});recorder.start(1000);
  return{stop(){if(recorder.state!=='inactive')recorder.stop();return done;},extension:type.includes('mp4')?'mp4':'webm'};}catch{return null;}
}
