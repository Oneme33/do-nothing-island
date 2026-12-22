// Looking around may tickle things a little. Nothing here touches the simulation, the score or the story.
const reactHash=(a,b)=>{const n=Math.sin(a*63.1+b*151.7)*31337.7;return n-Math.floor(n);};
const REACT_KIND={tree:'tree',forest:'tree','original-tree':'tree',park:'tree','royal-garden':'tree',church:'bell',cathedral:'bell',monastery:'bell',carillon:'bell',school:'bell',statue:'pigeons',monument:'pigeons','town-square':'pigeons','palace-square':'pigeons',beach:'gulls',harbor:'gulls',dock:'gulls',lighthouse:'gulls',hut:'home',house:'home',townhouse:'home',tower:'home',manor:'home',palace:'home',shop:'home',bakery:'home',cafe:'home',garden:'butterflies',flowers:'butterflies','castle-garden':'butterflies'};
const REACT_SECONDS={tree:2.6,bell:3.6,pigeons:2.8,gulls:2.8,home:3.2,butterflies:3.4,animal:2.2,echo:3.6,water:1.7,meadow:1.8};
const REACT_SOUND={tree:'rustle',bell:'bell',pigeons:'flutter',gulls:'gulls',home:'knock',butterflies:'chime-soft',animal:'animal',echo:'echo',water:'splash',meadow:'rustle'};
export function reactionKind(sim,tile,pasture=()=>false){
 if(!tile||tile.kind==='water'&&!tile.building)return 'water';
 if(tile.fire||tile.buildSite||tile.kind!=='land')return null;
 if(tile.landform)return 'echo';
 if(tile.building==='farm')return pasture(tile)?'animal':'butterflies';
 if(!tile.building)return tile.road?null:'meadow';
 return REACT_KIND[tile.building]||null;
}
// Returns the name of the sound that goes with it, or null when this spot has nothing to say.
export function react(r,tile,point,pasture){
 const kind=reactionKind(r.sim,tile,pasture);if(!kind)return null;
 const now=r.lastFrame/1000,list=r.reactions=(r.reactions||[]).filter(e=>now-e.at<REACT_SECONDS[e.kind]&&e.sim===r.sim);
 // Impatient tapping does not pile up: the same spot first finishes its story.
 if(kind!=='water'&&list.some(e=>e.x===tile.x&&e.y===tile.y&&now-e.at<.7))return null;
 list.push({kind,at:now,sim:r.sim,x:tile?.x,y:tile?.y,px:point?.x,py:point?.y,voice:kind==='animal'?pasture(tile):null,seed:reactHash((tile?.x??point?.x)+now%7,tile?.y??point?.y)});if(list.length>10)list.shift();
 return REACT_SOUND[kind];
}
// How far a tree leans right now because someone touched it.
export function shakeOf(r,t){
 if(!t||r.reduced||!r.reactions?.length)return 0;const now=r.lastFrame/1000;let lean=0;
 for(const e of r.reactions)if(e.kind==='tree'&&e.x===t.x&&e.y===t.y&&e.sim===r.sim){const a=now-e.at;if(a<1.6)lean+=Math.sin(a*21)*3.2*Math.pow(1-a/1.6,2);}
 return lean;
}
function flyUp(r,x,y,a,seed,color,n,size=1){
 for(let i=0;i<n;i++){
  const h=reactHash(i+1,seed*40),delay=h*.35,u=a-delay;if(u<=0)continue;
  const side=i%2?1:-1,bx=x+(h-.5)*16+side*u*(16+h*14),by=y-u*(26+h*16)-u*u*4,flap=Math.sin(u*22+i)*2.4*size,fade=Math.max(0,1-u/2.2);if(!fade)continue;
  r.ctx.globalAlpha=fade;r.line([[bx-3.4*size,by-1.2-flap],[bx,by],[bx+3.4*size,by-1.2-flap]],color,1.1*size);
 }
 r.ctx.globalAlpha=1;
}
const drawReaction={
 tree(r,p,a,e){
  for(let i=0;i<7;i++){const h=reactHash(i,e.seed*50),u=a-h*.5;if(u<=0||u>2)continue;r.ctx.globalAlpha=Math.max(0,1-u/2);const x=p.x+(h-.5)*26+Math.sin(u*4+i)*4,y=p.y-26+u*15;r.poly([[x-1.7,y],[x,y-1.1],[x+1.7,y],[x,y+1.1]],r.leaf(i%2?'#8fa866':'#a9bb74'));}
  r.ctx.globalAlpha=1;flyUp(r,p.x,p.y-32,a,e.seed,'#4f5a4a',3);
 },
 bell(r,p,a){
  const y=p.y-50;for(let i=0;i<3;i++){const u=a-i*1.05;if(u<=0||u>1.5)continue;r.ctx.save();r.ctx.globalAlpha=(1-u/1.5)*.75;r.ctx.strokeStyle='#fff6d6';r.ctx.lineWidth=1.3;r.ctx.beginPath();r.ctx.ellipse(p.x+2,y,6+u*22,4+u*14,0,0,Math.PI*2);r.ctx.stroke();r.ctx.restore();
   const nx=p.x+(i-1)*13+Math.sin(u*4)*3,ny=y-10-u*17;r.ctx.globalAlpha=1-u/1.5;r.ellipse(nx,ny,1.9,1.5,'#5d6b4e');r.line([[nx+1.6,ny],[nx+1.6,ny-6.4],[nx+4,ny-5.2]],'#5d6b4e',.9);r.ctx.globalAlpha=1;}
 },
 pigeons(r,p,a,e){flyUp(r,p.x,p.y-14,a,e.seed,'#77827f',6);},
 gulls(r,p,a,e){flyUp(r,p.x,p.y-10,a,e.seed,'#f9faf4',4,1.35);},
 home(r,p,a,e){
  // Someone looks out of the window to see who is there, and the kettle goes on.
  for(let i=0;i<4;i++){const u=a-i*.35;if(u<=0||u>1.9)continue;r.ctx.globalAlpha=(1-u/1.9)*.55;r.ellipse(p.x+9+Math.sin(u*2+i)*3+u*4,p.y-42-u*15,2+u*2.4,1.7+u*2,'#f5f2e6');}
  r.ctx.globalAlpha=Math.min(1,a*5)*Math.max(0,Math.min(1,(3-a)*2));const words=['Ja?','Hallo!','Wie is daar?','Binnen!','Momentje!'],text=words[Math.floor(e.seed*words.length)%words.length];
  speech(r,p.x-2,p.y-52,text);r.ctx.globalAlpha=1;
 },
 butterflies(r,p,a,e){for(let i=0;i<4;i++){const h=reactHash(i+3,e.seed*30),u=a-h*.4;if(u<=0)continue;const x=p.x+(h-.5)*24+Math.sin(u*3+i*2)*9,y=p.y-6-u*11+Math.cos(u*5+i)*3,w=1+Math.abs(Math.sin(u*14+i))*2;r.ctx.globalAlpha=Math.max(0,1-u/3);const c=['#f1c6d0','#f5e3a3','#c9d9ee','#f7f3e6'][i];r.poly([[x,y],[x-w,y-2.2],[x-w*.8,y+1.2]],c);r.poly([[x,y],[x+w,y-2.2],[x+w*.8,y+1.2]],c);}r.ctx.globalAlpha=1;},
 animal(r,p,a,e){r.ctx.globalAlpha=Math.min(1,a*6)*Math.max(0,Math.min(1,(2.2-a)*2));const says={sheep:['Mèèè.','Mèh.'],cow:['Boe?','Boe.'],horse:['Hihihi.','Prrr.']}[e.voice]||['Mèh.'];speech(r,p.x+4,p.y-17,says[Math.floor(e.seed*2)%2]||says[0]);r.ctx.globalAlpha=1;},
 echo(r,p,a){['Hallo!','allo…','lo…'].forEach((text,i)=>{const u=a-i*.75;if(u<=0||u>1.9)return;r.ctx.globalAlpha=Math.min(1,u*5)*(1-u/1.9)*(1-i*.18);speech(r,p.x+(i-1)*24,p.y-62-i*13-u*6,text,.95-i*.14);});r.ctx.globalAlpha=1;},
 meadow(r,p,a,e){for(let i=0;i<5;i++){const h=reactHash(i+5,e.seed*20),u=a-h*.25;if(u<=0||u>1.5)continue;const x=p.x+(h-.5)*22+u*10,y=p.y-3-u*12+Math.sin(u*5+i)*2;r.ctx.globalAlpha=1-u/1.5;r.line([[x,y],[x,y-2.6]],'#e9ecd2',.5);r.ellipse(x,y-3,1.3,1.1,'#fbfbf1');}r.ctx.globalAlpha=1;},
 water(r,p,a){
  // A fish, slightly offended.
  const u=Math.min(1,a/.95);if(u<1){const x=p.x-9+u*18,y=p.y-Math.sin(u*Math.PI)*17,angle=-.95+u*1.9;r.ctx.save();r.ctx.translate(x,y);r.ctx.rotate(angle);r.ellipse(0,0,4.6,1.9,'#8fa9a6');r.ellipse(.6,.6,3.2,.9,'#dbe6df');r.poly([[-4,0],[-7.2,-2.3],[-6.4,0],[-7.2,2.3]],'#7d9895');r.ellipse(2.9,-.4,.45,.45,'#2f3a3a');r.ctx.restore();}
  for(const [at,x] of [[0,p.x-9],[.85,p.x+9]]){const v=a-at;if(v<=0||v>.8)continue;r.ctx.globalAlpha=1-v/.8;for(let i=0;i<4;i++){const s=(i-1.5)*3.2;r.ellipse(x+s*(1+v),p.y-Math.sin(Math.min(1,v/.6)*Math.PI)*(6-Math.abs(s)*.6),.9,.9,'#f3f8f2');}}
  r.ctx.globalAlpha=1;
 }
};
function speech(r,x,y,text,size=1){
 const c=r.ctx,fit=size*Math.min(1.15,1.3/Math.max(.6,r.zoom));c.save();c.translate(x,y);c.scale(fit,fit);c.font='600 8.5px "DM Sans",sans-serif';c.textAlign='center';const w=c.measureText(text).width+11;
 r.poly([[-w/2,-7],[w/2,-7],[w/2,6],[2.4,6],[-1,10],[-1.6,6],[-w/2,6]],'#fdfcf3','#cfd6bd',.6);c.fillStyle='#41513a';c.fillText(text,0,2.4);c.restore();
}
export function drawReactions(r){
 if(!r.reactions?.length)return;const now=r.lastFrame/1000;
 r.reactions=r.reactions.filter(e=>now-e.at<REACT_SECONDS[e.kind]&&e.sim===r.sim);
 for(const e of r.reactions){const p=e.kind==='water'?{x:e.px,y:e.py}:r.p(e.x,e.y),age=r.reduced?.8:now-e.at;if(Number.isFinite(p.x))drawReaction[e.kind](r,p,age,e);}
}
