import {Civilization} from './simulation.js';
import {offstage} from './timelapse.js';
import {DAY_SECONDS} from './daylight.js';
// Pictures of a whole island, taken behind the scenes: the next one before anybody lives there, and this one for the end card.
const settle=(r,frames=3)=>{for(let i=0;i<frames;i++)r.draw(100+i*16);r.zoom=r.fitZoom;for(let i=0;i<2;i++)r.draw(200+i*16);};
// The next island as it will appear, minus the people and what they built, with room around it. `anchor` is the middle of
// the world in the picture, `arrive` the same spot on the screen, so sailing there ends exactly on the real thing.
export function islePicture(next,width,height,dpr=1){
 const empty=Civilization.restore(next.serialize());empty.islets=null;empty.neighbour=null;empty.project=null;if(empty.wishes)empty.wishes.active=null;
 for(const t of empty.tiles.values()){t.foundingHome=false;t.buildSite=null;if(t.building&&!['original-tree','forest','tree'].includes(t.building))t.building=null;}
 empty.rebuildRoads();for(const t of empty.tiles.values())t.road=false;
 const {canvas,renderer:r}=offstage(empty,width,height,dpr);r.cutout=true;r.dayClock=2.5*DAY_SECONDS;r.reduced=true;
 // How close the camera starts follows from the real size of the window.
 r.width=width;r.height=height;r.draw(100);const zoom=r.fitZoom,home=r.p(-1,1),center={x:home.x,y:home.y-10},o=r.outline;
 const wide=Math.min(2400,Math.ceil((o.right-o.left+300)*zoom)),high=Math.min(1800,Math.ceil((o.bottom-o.peak+220)*zoom));r.width=wide;r.height=high;canvas.width=Math.round(wide*dpr);canvas.height=Math.round(high*dpr);
 const middle={x:(o.left+o.right)/2+wide*(wide<600?.04:.05)/zoom,y:(o.peak+o.bottom)/2+high*(wide<600?.04:.02)/zoom};
 for(let i=0;i<3;i++){r.zoom=zoom;r.center={...middle};r.lastFrame=199;r.draw(200);}
 const phone=width<600;r.kept?.clear();
 return{canvas,width:wide,height:high,anchor:{...r.origin},arrive:{x:width*(phone?.54:.55)-center.x*zoom,y:height*(phone?.54:.52)-center.y*zoom,zoom},center};
}
// Which island comes after this one? Always the same, so what lies on the horizon all game long is where you end up.
export function nextSeed(seed){let h=Math.imul((seed>>>0)^0x5bd1e995,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);h=(h^h>>>13)>>>0;return h&&h!==seed?h:(seed+1)>>>0||1;}
// The same picture in the size of a postage stamp, for the horizon. Halved step by step, so it stays crisp.
export function isleStamp(next,width,height){
 const picture=islePicture(next,width,height,1);let from=picture.canvas;
 while(from.width>640){const half=document.createElement('canvas');half.width=Math.round(from.width/2);half.height=Math.round(from.height/2);const c=half.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(from,0,0,half.width,half.height);from.width=from.height=0;from=half;}
 // Air lies between here and there.
 const c=from.getContext('2d');c.globalCompositeOperation='source-atop';c.fillStyle='rgba(203,222,219,.34)';c.fillRect(0,0,from.width,from.height);c.globalCompositeOperation='source-over';
 const snow=document.createElement('canvas');snow.width=from.width;snow.height=from.height;const w=snow.getContext('2d');w.drawImage(from,0,0);w.globalCompositeOperation='source-atop';w.fillStyle='rgba(238,243,244,.62)';w.fillRect(0,0,snow.width,snow.height);
 return{...picture,canvas:from,snow};
}
// The finished island on a summer evening, as large as fits, on a canvas of the end card.
export function islandPortrait(target,s){
 const width=target.width,height=target.height,copy=Civilization.restore(s.serialize());
 Object.assign(copy,{storm:0,weather:null,festival:null,project:null,neighbour:null,ending:null,cinematic:null,protestUntil:0});if(copy.wishes)copy.wishes.active=null;
 const {canvas,renderer:r}=offstage(copy,width,height);r.farewell={sim:copy,clock:12,plan:null};r.paused=true;settle(r);
 const o=r.outline,fit=Math.min(width*.92/(o.right-o.left+60),height*.86/(o.bottom-o.peak+50));r.userZoom=fit/r.fitZoom;r.zoom=fit;r.center={x:(o.left+o.right)/2+width*(width<600?.04:.05)/fit,y:(o.peak+o.bottom)/2+height*(width<600?.04:.02)/fit};
 const keep={...r.center};for(let i=0;i<2;i++){r.draw(300);r.zoom=fit;r.center={...keep};}r.draw(300);
 target.getContext('2d').drawImage(canvas,0,0,width,height);r.kept?.clear();canvas.width=canvas.height=0;return true;
}
