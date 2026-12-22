// The longer nobody touches the island, the more it dares to show. One touch and the visitors are gone.
// Only scenery: the simulation never notices them, but what you saw goes into the collection.
export const QUIET_CATALOG=[
 {id:'deer',after:60,title:'Het hert op de open plek',description:'Een minuut lang raakte je niets aan. Toen durfde het hert, met haar kalf.',hint:'Wie een minuutje stil is, ziet meer.',seen:'Er stond een hert op de open plek. Het is weg, maar je hebt het gezien.'},
 {id:'fox',after:180,title:'De vos op straat',description:'Na drie stille minuten stak een vos de straat over alsof die van hem was. Dat klopte ook een beetje.',hint:'Drie minuten niets doen, en de straat krijgt een andere eigenaar.',seen:'Er zat een vos op straat. Hij deed alsof hij hier woonde.'},
 {id:'seals',after:300,title:'Zeehonden op bezoek',description:'Na vijf stille minuten kwamen de zeehonden aan land. Eentje zwaaide. Niemand zwaaide terug, uit beleefdheid.',hint:'Vijf minuten rust is precies genoeg voor de kust.',seen:'Er lagen zeehonden aan de kust. Ze komen terug als het weer stil is.'},
 {id:'whale',after:600,title:'De walvis die even keek',description:'Tien minuten niets doen, midden op de dag. Een walvis kwam kijken hoe je dat deed.',hint:'Tien minuten, bij daglicht. De zee let op.'},
 {id:'aurora',after:600,title:'Licht zonder lantaarns',description:'Tien stille minuten in de nacht, en de lucht begon vanzelf.',hint:'Tien minuten, bij nacht. Kijk omhoog.'},
 {id:'meteors',after:600,title:'Een lucht vol wensen',description:'Tien stille minuten in de nacht. Er vielen meer sterren dan er wensen waren.',hint:'Tien minuten, in een andere nacht. Houd een wens klaar.'}
];
const quietHash=(a,b)=>{const n=Math.sin(a*57.7+b*191.3)*27183.1;return n-Math.floor(n);};
const FLAT=new Set(['farm','garden','beach','park','flowers','town-square','palace-square','campus-square','campfire','playground','castle-garden']);
const HIGH=new Set(['townhouse','tower','palace','royal-palace','palace-wing','manor','church','cathedral','factory','powerplant','windmill','lighthouse','monastery','museum','theater']);
const WOODS=new Set(['forest','park','tree','original-tree']);
const lowTile=t=>!t||t.kind!=='land'||!t.landform&&!t.buildSite&&(!t.building||FLAT.has(t.building));
// Small animals only make sense where you can see them, so nothing tall may stand in front.
const openInFront=(s,t)=>[[1,1],[1,0],[0,1]].every(([x,y])=>lowTile(s.tile(t.x+x,t.y+y)))&&[[2,2],[2,1],[1,2]].every(([x,y])=>!HIGH.has(s.tile(t.x+x,t.y+y)?.building));
const tilesBeside=(s,t)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>s.tile(t.x+x,t.y+y)).filter(Boolean);
const bare=t=>t?.kind==='land'&&!t.building&&!t.buildSite&&!t.landform&&!t.fire;
const HABITS={
 deer:{stay:75,walk:7,flee:1.3,fits:(s,t)=>bare(t)&&!t.road||['farm','park'].includes(t?.building)&&!t.buildSite&&!t.fire,home:(s,t)=>tilesBeside(s,t).find(n=>WOODS.has(n.building))||tilesBeside(s,t).find(n=>bare(n)&&!n.road)},
 fox:{stay:55,walk:6,flee:1,fits:(s,t)=>bare(t)&&(t.road||t.reservedFor==='square')||t?.building==='town-square',home:(s,t)=>tilesBeside(s,t).find(n=>n.road&&!n.building)||tilesBeside(s,t).find(n=>n.kind==='land'&&!n.landform)},
 seals:{stay:80,walk:9,flee:1.6,fits:(s,t)=>(bare(t)&&!t.road||t?.building==='beach'&&!t.buildSite)&&[[1,0],[0,1]].some(([x,y])=>s.tile(t.x+x,t.y+y)?.kind==='water'),home:(s,t)=>[[1,0],[0,1]].map(([x,y])=>s.tile(t.x+x,t.y+y)).find(n=>n?.kind==='water'&&!n.building)}
};
function findPlace(r,id,visit){
 const s=r.sim,h=HABITS[id];let best=null,score=-1;
 for(const t of s.tiles.values()){
  if(t.kind!=='land'||!h.fits(s,t)||!openInFront(s,t))continue;
  const p=r.point(t.x,t.y),x=p.x/r.width,y=p.y/r.height;if(x<.08||x>.92||y<.18||y>.8)continue;
  const home=h.home(s,t);if(!home)continue;
  // Woods nearby for the deer, sand for the seals, and otherwise somewhere else every time.
  const value=quietHash(t.x+visit*3.1,t.y+s.seed%89)+(id==='deer'&&WOODS.has(home.building)?.8:0)+(t.building==='beach'?.6:0)+(t.building==='town-square'?.5:0)-Math.hypot(x-.5,y-.5)*.8;
  if(value>score){score=value;best={x:t.x,y:t.y,home:{x:home.x,y:home.y}};}
 }
 return best;
}
// `still` is the number of seconds nobody touched anything. Returns the guests that came into full view just now, once per visit.
export function advanceQuiet(r,still){
 const s=r.sim,now=r.time;if(r.quietSim!==s){r.quietSim=s;r.guests=new Map();}
 const seen=[];
 for(const {id,after} of QUIET_CATALOG){
  const h=HABITS[id];if(!h)continue;const g=r.guests.get(id);
  if(!g||g.away){
   if(still<after){if(g&&still<1)r.guests.delete(id);continue;}
   if(g&&now<g.until)continue;
   const place=findPlace(r,id,(g?.visit||0)+1);
   r.guests.set(id,place?{...place,visit:(g?.visit||0)+1,since:now}:{away:true,until:now+4,visit:g?.visit||0});continue;
  }
  if(g.left==null){
   if(!g.counted&&now-g.since>h.walk+2){g.counted=true;seen.push(id);}
   if(still<after||!h.fits(s,s.tile(g.x,g.y))){g.left=now;g.startled=true;}
   else if(now-g.since>h.walk+h.stay)g.left=now;
  }else if(now-g.left>(g.startled?h.flee:h.walk))r.guests.set(id,{away:true,until:now+(g.startled?0:35),visit:g.visit});
 }
 return seen;
}
const easeQuiet=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
export function drawQuiet(r){
 for(const [id,g] of r.guests||[]){
  if(g.away||r.quietSim!==r.sim)continue;const h=HABITS[id],a=r.p(g.home.x,g.home.y),b=r.p(g.x,g.y);
  // From cover to the open and back; startled animals do not take the scenic route.
  let u=Math.min(1,(r.time-g.since)/h.walk);if(g.left!=null)u=Math.min(u,1-(r.time-g.left)/(g.startled?h.flee:h.walk));
  if(u<=0)continue;if(r.reduced)u=1;
  const e=g.startled?u:easeQuiet(u),x=a.x+(b.x-a.x)*e,y=a.y+(b.y-a.y)*e+3,moving=u<1,out=g.left!=null,face=(b.x>=a.x?1:-1)*(out?-1:1);
  const pose={moving,startled:!!g.startled,t:r.reduced?0:r.time,seed:quietHash(g.x,g.y)*9};
  r.enqueueActor(y+3,()=>{const c=r.ctx;c.save();c.globalAlpha*=Math.min(1,u*5);c.translate(x,y);GUEST_ART[id](r,face,pose);c.restore();});
 }
}
const turned=(r,face,size,draw)=>{r.ctx.save();r.ctx.scale(face*size,size);draw();r.ctx.restore();};
const shadowBelow=(r,rx)=>r.ellipse(0,.6,rx,rx*.28,'rgba(40,50,35,.18)');
function shyDeer(r,p,size,antlers,offset){
 const step=p.moving?Math.sin((p.t+offset)*(p.startled?22:7))*1.7:0,leap=p.startled?Math.abs(Math.sin((p.t+offset)*11))*4:0,graze=!p.moving&&Math.sin(p.t*.45+offset*2+p.seed)>.25,ear=Math.sin(p.t*5+offset)>.93?1:0;
 shadowBelow(r,6);
 r.ctx.save();r.ctx.translate(0,-leap);
 for(const [lx,k] of [[-3.4,1],[-2.1,-1],[2,-1],[3.3,1]])r.line([[lx,-5],[lx+step*k*.5,-2.4],[lx+step*k,.2]],k>0?'#7d5a3e':'#694a33',.95);
 r.poly([[-5,-6.6],[-4,-9],[3.4,-9.2],[4.8,-7],[3.6,-4.6],[-4,-4.8]],'#b88457');r.poly([[-4,-4.8],[3.6,-4.6],[4.8,-7],[-1,-6]],'#a3734a');
 for(const [sx,sy] of [[-2.8,-7.8],[-1,-8.2],[.8,-7.8],[-1.8,-6.8]])r.ellipse(sx,sy,.42,.38,'#ecd9b8');
 r.poly([[-5,-6.8],[-6.4,-8],[-5.6,-6]],'#f6f1e4');
 if(graze){r.poly([[3,-8.6],[4.8,-7.2],[7.4,-2.8],[6,-2.2]],'#b88457');r.poly([[5.8,-3.2],[7.6,-3.4],[9,-1],[7.4,-.6]],'#a87549');r.poly([[6,-3.4],[4.4,-4.6],[6.4,-4]],'#caa07a');}
 else{
  r.poly([[2.6,-8.8],[4.6,-13.6],[6.4,-13],[4.8,-6.8]],'#b88457');r.poly([[4.2,-14.8],[6.6,-15],[9.2,-12.8],[8.4,-11.9],[5,-12.4]],'#a87549');r.ellipse(9,-12.5,.6,.5,'#3a2a20');r.ellipse(6.4,-13.8,.42,.45,'#2c211a');
  r.poly([[4.6,-14.4],[2.4,-15.6-ear],[4.2,-13.4]],'#caa07a');
  if(antlers){r.line([[5,-15],[3.6,-18.4],[4.4,-21]],'#7a6248',.8);r.line([[3.7,-18.2],[1.9,-19.6]],'#7a6248',.7);r.line([[6,-15],[7,-18.4],[6.4,-21.2]],'#7a6248',.8);r.line([[6.9,-18],[8.8,-19.6]],'#7a6248',.7);}
 }
 r.ctx.restore();
}
function shyFox(r,p){
 const step=p.moving?Math.sin(p.t*(p.startled?26:12))*1.6:0;shadowBelow(r,5);
 if(p.moving){
  for(const [lx,k] of [[-2.6,1],[-1.6,-1],[1.8,-1],[2.8,1]])r.line([[lx,-3],[lx+step*k,.2]],'#4c332a',.9);
  r.poly([[-4,-3.4],[-3.4,-5.6],[3,-5.8],[4,-4],[3,-2.6],[-3.4,-2.6]],'#cf7440');r.poly([[-3.4,-5.2],[-9,-5.6],[-10.4,-4],[-8,-3],[-3.6,-3.6]],'#c2673a');r.poly([[-9,-5.6],[-11.4,-4.4],[-9.4,-3.4]],'#f7f0e2');
  foxHead(r,4.2,-6.4);
 }else{
  // Sitting down, tail wrapped around, watching the street.
  const tail=Math.sin(p.t*1.3)*.8;
  r.poly([[-3.4,.2],[-3.8,-3.4],[-1.4,-7],[1.4,-7.2],[2.4,-3],[2.2,.2]],'#cf7440');r.poly([[.2,-6.6],[1.6,-6.8],[2.4,-3],[1.4,-2.4]],'#f7f0e2');
  r.line([[1.6,-3.4],[1.9,.2]],'#4c332a',.9);r.line([[.6,-3],[.7,.3]],'#4c332a',.9);
  r.poly([[-3,-.6],[-6.6,-1.8],[-8.6-tail*.4,-3.8+tail],[-7.4,-.2],[-3,.8]],'#c2673a');r.poly([[-7,-2.2],[-8.9-tail*.4,-4.4+tail],[-7.8,-1]],'#f7f0e2');
  foxHead(r,1.4,-8.6);
 }
}
function foxHead(r,x,y){
 r.poly([[x-2,y-1.4],[x-1.8,y-4.2],[x-.2,y-2.2]],'#a9542e');r.poly([[x+.4,y-2.2],[x+1.6,y-4.4],[x+2,y-1.4]],'#cf7440');
 r.poly([[x-2.2,y-1.6],[x+2,y-1.8],[x+4.4,y+.8],[x+1.4,y+1.6],[x-1.6,y+1]],'#cf7440');r.poly([[x-.4,y+1.2],[x+1.8,y+.2],[x+4.4,y+.8],[x+1.4,y+1.6]],'#f7f0e2');
 r.ellipse(x+4.4,y+.7,.5,.45,'#2b2320');r.ellipse(x+1.1,y-.4,.38,.42,'#2b2320');
}
function shySeal(r,p,color,offset){
 const wave=!p.moving&&Math.sin(p.t*.6+offset)>.55?Math.sin(p.t*7)*1.4-2.4:0,hump=p.moving?Math.abs(Math.sin((p.t+offset)*(p.startled?12:4)))*1.4:0;
 r.ellipse(.4,.5,8,1.9,'rgba(40,60,60,.18)');
 r.poly([[-8,-.4],[-10.4,-2.4],[-9.6,-.2],[-10.6,1.2],[-7.6,.6]],color[1]);
 r.poly([[-8.2,-.6],[-4,-3.4-hump],[1,-4.4-hump],[4.4,-6.6],[6.6,-6.4],[6.8,-3.4],[4.4,.2],[-3,.8]],color[0]);r.poly([[-6,-.2],[0,-1.6],[5.8,-2.6],[4.4,.2],[-3,.8]],color[2]);
 r.poly([[2.6,-1.8],[4.6,-1.6],[3.8+wave*-.6,1.2+wave*2]],color[1]);
 r.ellipse(6.4,-7.2,2.5,2.2,color[0]);r.ellipse(8.2,-6.7,1.3,1,color[2]);r.ellipse(9.1,-7,.5,.4,'#26282a');r.ellipse(6.9,-7.8,.5,.55,'#26282a');
 for(const d of [-.5,.3])r.line([[8.4,-6.4],[10.4,-6.2+d]],'#f4f1e8',.25);
}
const GUEST_ART={
 deer(r,face,p){turned(r,face,1.55,()=>shyDeer(r,p,1,true,0));r.ctx.save();r.ctx.translate(-face*13,4);turned(r,face,.95,()=>shyDeer(r,p,1,false,1.7));r.ctx.restore();},
 fox(r,face,p){turned(r,face,1.5,()=>shyFox(r,p));},
 seals(r,face,p){
  for(const [dx,dy,size,color,offset] of [[-9,-5,1.05,['#9aa3a6','#7e888c','#b9c0c0'],2],[7,-2,1.3,['#87796c','#6d6156','#b0a292'],0],[-6,4,.85,['#c9c6ba','#aeab9f','#e2dfd3'],4]]){r.ctx.save();r.ctx.translate(dx,dy);turned(r,offset===2?-face:face,size,()=>shySeal(r,p,color,offset));r.ctx.restore();}
 }
};
