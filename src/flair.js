// Every island has a character, and you should be able to see which one from the other side of the water:
// nets and crooked jetties, orchards, odd windmills, or scaffolding on everything.
import {inSight} from './wind.js';
const flairHash=(a,b=0)=>{const n=Math.sin(a*37.7+b*211.3)*30113.9;return n-Math.floor(n);};
const SEAWARD=[[1,0],[0,1]];
const plainMeadow=t=>t.kind==='land'&&!t.building&&!t.buildSite&&!t.landform&&!t.road&&!t.river&&!t.reservedFor&&!t.foundingHome&&!t.yardOf&&!t.treasure;
const LIVED=new Set(['hut','house','townhouse']);
// Who stands where only depends on the spot itself, so nothing jumps about when the island grows.
export function flairOf(r){
 const s=r.sim,key=`${s.character}|${s.land.length}|${s.year>>2}`;if(r.flair?.sim===s&&r.flair.key===key)return r.flair;
 const list=[],open=n=>!n||n.kind==='water'&&!n.building,far=new Map();
 if(s.character&&s.year>=20)for(const t of s.land){
  const h=flairHash(t.x+s.seed%53,t.y);
  if(plainMeadow(t)){if(h<.42)list.push({t,kind:'field',pick:Math.floor(flairHash(t.y+3,t.x)*3)});}
  else if(LIVED.has(t.building)&&!t.foundingHome&&!t.fire){if(h<(s.character==='garden'?.55:s.character==='builder'?.2:.24))list.push({t,kind:'home',pick:Math.floor(flairHash(t.y+9,t.x)*2)});}
  if(s.character==='harbor'&&!t.landform&&!['harbor','dock','warehouse','lighthouse','airfield','spaceport'].includes(t.building)&&h>.45)for(const [dx,dy] of SEAWARD)if(open(s.tile(t.x+dx,t.y+dy))&&open(s.tile(t.x+dx*2,t.y+dy*2))&&[...far.values()].every(q=>Math.hypot(q.x-t.x,q.y-t.y)>2.4)){far.set(`${t.x},${t.y}`,t);list.push({t,kind:'quay',dx,dy,pick:Math.floor(h*97)%3});break;}
 }
 // The most striking ones first, and never so many that the island turns into a shop.
 const cap={field:16,home:26,quay:9},count={};const kept=list.sort((a,b)=>flairHash(a.t.x,a.t.y+5)-flairHash(b.t.x,b.t.y+5)).filter(e=>(count[e.kind]=(count[e.kind]||0)+1)<=cap[e.kind]);
 return r.flair={sim:s,key,list:kept};
}
const blockOf=(r,x,y,w,h,top,left,right)=>{r.poly([[x-w,y],[x,y+w/2],[x,y+w/2-h],[x-w,y-h]],left);r.poly([[x,y+w/2],[x+w,y],[x+w,y-h],[x,y+w/2-h]],right);r.poly([[x-w,y-h],[x,y+w/2-h],[x+w,y-h],[x,y-w/2-h]],top);};
const FIELD_FLAIR={
 harbor:[
  // Nets hung out to dry, a boat upside down, and a rack of fish.
  (r,t,w)=>{for(const x of [-13,0,13])r.line([[x,x*.3+3],[x,x*.3-13]],'#8a6a4c',1.5);const sway=w*2;for(const i of [0,1]){const a=-13+i*13;r.poly([[a,a*.3-12],[a+13,(a+13)*.3-12],[a+11+sway,(a+13)*.3-1],[a+2+sway,a*.3-2]],'#5f8a9966');for(let k=1;k<4;k++){r.line([[a+k*3.2,(a+k*3.2)*.3-12],[a+k*2.7+1+sway,(a+k*3)*.3-1.6]],'#e9e4d2',.6);r.line([[a+sway*k/4,a*.3-12+k*2.6],[a+13+sway*k/4,(a+13)*.3-12+k*2.6]],'#e9e4d2',.6);}}for(const x of [-9,-2,6])r.ellipse(x+sway,x*.3-1,1.4,1.4,'#e07a4a');},
  r=>{r.ellipse(1,2,16,5,'#3d4a3a22');r.poly([[-15,1],[-9,-7],[7,-9],[15,-2],[9,4],[-8,6]],'#c9584a');r.poly([[-15,1],[-9,-7],[7,-9],[15,-2]],'#dc7a63');r.line([[-14,0],[14,-3]],'#f6f1e2',1.4);r.line([[-2,8],[14,2]],'#b38f63',1.5);},
  (r,t,w)=>{r.line([[-12,0],[-12,-14]],'#8a6a4c',1.5);r.line([[12,4],[12,-10]],'#8a6a4c',1.5);r.line([[-13,-14],[13,-10]],'#8a6a4c',1.2);for(let i=0;i<6;i++){const x=-9+i*3.7,y=-13.2+i*.6;r.poly([[x-1.3,y],[x+1.3,y],[x+1+w,y+6],[x+2+w,y+8],[x-1+w,y+8],[x-.4+w,y+6]],i%2?'#b9ccd0':'#9db4ba');}}
 ],
 garden:[
  // Three fruit trees in a row with a ladder, tulips in stripes, and an arch of roses.
  (r,t,w,L)=>{const bare=L.winter>.6,leaf=bare?'#b9ad98':L.autumn>.5?'#d99a4a':L.spring>.5?'#f3c6cf':'#86ab5e',fruit=L.spring>.5?'#fff3f2':'#d9503f';for(const [x,y] of [[-13,-3],[0,1],[13,5]]){r.ellipse(x+1,y+1,6,2,'#3d4a3a22');r.line([[x,y+1],[x,y-7]],'#8a6a4c',1.8);r.ellipse(x+w,y-11,7,6.4,leaf);r.ellipse(x-2+w,y-12.6,3.4,2.6,'#ffffff40');if(!bare)for(const [a,b] of [[-3,-9],[2,-12],[4,-8.6],[-1,-14]])r.ellipse(x+a+w,y+b,1.2,1.2,fruit);}r.line([[4,3],[2,-10]],'#c9a566',1);r.line([[7,4],[4.4,-10]],'#c9a566',1);for(let k=0;k<4;k++)r.line([[3.6-k*.4,.6-k*3],[6.4-k*.5,1.4-k*3]],'#c9a566',.8);},
  (r,t,w,L)=>{const cold=L.winter>.6||L.autumn>.6;['#d9503f','#f0be4b','#e58aa0','#f6f1e2','#8a5b95'].forEach((color,i)=>{const o=(i-2)*5;for(let k=0;k<5;k++){const x=-8+k*4+o,y=4+k*-2+o*.5-2;r.line([[x,y+2],[x+w*.6,y-1.6]],'#7d9a5e',.9);if(!cold)r.ellipse(x+w*.6,y-2.6,1.7,1.9,color);}});},
  (r,t,w,L)=>{const cold=L.winter>.6;for(const x of [-8,8])r.line([[x,x*.4+4],[x,x*.4-10]],'#8a6a4c',1.6);const pts=[];for(let k=0;k<=10;k++){const a=Math.PI-k/10*Math.PI;pts.push([Math.cos(a)*8,Math.cos(a)*3.2-10-Math.sin(a)*8]);}r.line(pts,'#7d9a5e',2.8);for(const [i,[x,y]] of pts.entries())if(!cold)r.ellipse(x,y+(i%2)*1.4,2,1.8,i%3?'#e58aa0':'#fff3f2');for(const x of [-8,8])for(let k=0;k<4;k++)r.ellipse(x+(k%2?1:-1),x*.4+2-k*3.4,1.9,1.7,cold?'#b9ad98':k%2?'#e58aa0':'#86ab5e');}
 ],
 inventor:[
  // A windmill with whatever was left over for blades, a bubbling machine, and a telescope that points at the neighbours.
  (r,t,w)=>{const a=r.reduced?.4:r.time*(1.1+flairHash(t.x,t.y));r.line([[-5,3],[0,-26]],'#7d6a50',1.4);r.line([[5,3],[0,-26]],'#7d6a50',1.4);for(const k of [.3,.6])r.line([[-5+5*k,3-29*k],[5-5*k,3-29*k]],'#7d6a50',1);const c=r.ctx;c.save();c.translate(0,-27);for(const [i,color] of ['#e2674c','#f0be4b','#5aa0b4','#f6f4ea','#86b35c'].entries()){c.save();c.rotate(a+i*Math.PI*.4);r.poly([[-.8,0],[.8,0],[2.6+i*.3,-9-i*1.3],[-2.6,-10-i%2*3]],color);c.restore();}r.ellipse(0,0,1.8,1.8,'#c98d4c');c.restore();},
  r=>{const t=r.reduced?1:r.time;blockOf(r,0,2,9,8,'#c98d4c','#a9713a','#8f5c2c');r.ellipse(-3,-10,4.4,5.6,'#bfe0dc');r.ellipse(-3,-8.4,3.8,3.4,'#6fbfa8');for(let k=0;k<3;k++){const f=(t*.5+k/3)%1;r.ellipse(-3+Math.sin(k*3)*2,-7-f*6,.9,.9,'#e9fbf4');}r.line([[2,-7],[8,-10],[8,-17]],'#c98d4c',2);for(let k=0;k<3;k++){const f=(t*.4+k/3)%1;r.ellipse(8+Math.sin(f*6)*2,-18-f*12,1.6+f*3,1.3+f*2,`rgba(250,249,244,${((1-f)*.75).toFixed(3)})`);}const c=r.ctx;c.save();c.translate(5,-1);c.rotate(t*1.4);for(let k=0;k<6;k++){c.rotate(Math.PI/3);r.rect(-1,-5,2,3,'#6f7f86');}r.ellipse(0,0,3.4,3.4,'#8b9aa0');r.ellipse(0,0,1.2,1.2,'#c98d4c');c.restore();},
  r=>{const turn=r.reduced?0:Math.sin(r.time*.2)*3;for(const x of [-7,0,7])r.line([[x,x===0?5:1],[0,-9]],'#7d6a50',1.5);r.line([[-8,-4],[11,-16+turn]],'#5f7a8a',5);r.line([[-8,-4],[11,-16+turn]],'#86a0ad',2);r.line([[9,-14.6+turn],[12,-16.6+turn]],'#c98d4c',6);r.ellipse(-9,-3.4,1.8,1.8,'#c98d4c');}
 ],
 builder:[
  // A treadwheel crane, a tower of poles with nothing in it yet, and neat piles of everything.
  r=>{const t=r.reduced?0:r.time,lift=5+Math.sin(t*.5)*5;r.line([[0,4],[0,-22]],'#8a6a4c',2.4);r.line([[-7,5],[0,-8]],'#8a6a4c',1.5);r.line([[7,5],[0,-8]],'#8a6a4c',1.5);r.line([[-9,-17],[15,-26]],'#a9824f',2);r.line([[14,-25.6],[14,-14+lift]],'#5a4a3a',.7);blockOf(r,14,-9+lift,4,5,'#e3dcc8','#cfc6ae','#b3a98f');const c=r.ctx;c.beginPath();c.ellipse(-9,-13,5,5.6,0,0,Math.PI*2);c.strokeStyle='#a9824f';c.lineWidth=1.6;c.stroke();for(let k=0;k<3;k++){const a=t*.5+k*Math.PI/3;r.line([[-9-Math.cos(a)*5,-13-Math.sin(a)*5.6],[-9+Math.cos(a)*5,-13+Math.sin(a)*5.6]],'#a9824f',.8);}},
  r=>{const P=[[-9,-1],[0,4],[9,-1],[0,-6]];for(const [x,y] of P)r.line([[x,y],[x,y-30]],'#a9824f',1.5);for(const h of [9,19,29]){r.poly(P.map(([x,y])=>[x*1.08,y*1.08-h]),'#d3b27c','#a9824f',.6);}r.line([[-9,-1],[0,-6]],'#a9824f',1);r.line([[-9,-10],[0,-15]],'#a9824f',1);r.line([[0,4],[9,-20]],'#a9824f',1);r.person(-1,-28.6,'#5a78b2',3);r.line([[0,-30],[0,-41]],'#6e5a44',.9);r.poly([[0,-41],[8,-39+(r.reduced?0:Math.sin(r.time*4))],[0,-36]],'#f0be4b');},
  r=>{blockOf(r,-8,1,7,6,'#e3dcc8','#cfc6ae','#b3a98f');blockOf(r,-7,-5,5,5,'#ece5d3','#d6cdb6','#bbb198');for(let i=0;i<5;i++)r.line([[4,7-i*2.2],[17,.6-i*2.2]],i%2?'#d0ac70':'#b98f56',2.1);for(const [x,y] of [[1,-4],[5,-6],[3,-9]]){r.ellipse(x,y,2.4,2.4,'#a5663f');r.ellipse(x,y,1,1,'#5f3d29');}}
 ]
};
// What people put against their own house.
const HOME_FLAIR={
 harbor:[(r,p,t,w)=>{r.ellipse(p.x+15,p.y+4.6,3.4,3.4,'#f6f1e2');r.ellipse(p.x+15,p.y+4.6,1.6,1.6,'#c9584a');r.line([[p.x+11,p.y+9],[p.x+17,p.y-6]],'#b38f63',1.4);},(r,p)=>{r.ellipse(p.x-13,p.y+7,4.4,2.6,'#5f8a99');for(let k=-1;k<2;k++)r.line([[p.x-16,p.y+7+k],[p.x-10,p.y+7+k]],'#e9e4d2',.5);r.ellipse(p.x-9,p.y+9,1.4,1.4,'#e07a4a');}],
 garden:[(r,p,t,w,L)=>{const cold=L.winter>.6;for(let k=0;k<7;k++){const u=k/6,x=p.x+1+u*17,y=p.y+11-u*8.5;r.ellipse(x,y,2.4,2,cold?'#dfe5dc':'#86ab5e');if(!cold)r.ellipse(x,y-1.6,1.4,1.3,['#e58aa0','#f0be4b','#fff3f2'][(k+t.x)%3]);}},(r,p,t,w,L)=>{const cold=L.winter>.6;for(let k=0;k<7;k++){const u=k/6,x=p.x-1-u*17,y=p.y+11-u*8.5;r.ellipse(x,y,2.4,2,cold?'#dfe5dc':'#7fa35c');if(!cold)r.ellipse(x,y-1.6,1.4,1.3,['#c9584a','#e58aa0','#f6f1e2'][(k+t.y)%3]);}}],
 inventor:[(r,p,t)=>{const s=r.reduced?.3:r.time;r.line([[p.x+17,p.y+4],[p.x+17,p.y-8],[p.x+20,p.y-9.6],[p.x+20,p.y-16]],'#c98d4c',2);for(let k=0;k<2;k++){const f=(s*.4+k/2+flairHash(t.x,t.y))%1;r.ellipse(p.x+20+Math.sin(f*6)*2,p.y-17-f*11,1.3+f*2.4,1+f*1.8,`rgba(250,249,244,${((1-f)*.7).toFixed(3)})`);}},(r,p,t,w)=>{const a=r.reduced?0:r.time*2+t.x;r.line([[p.x-17,p.y+4],[p.x-17,p.y-15]],'#7d6a50',1.2);for(let k=0;k<3;k++){const q=a+k*Math.PI*2/3;r.line([[p.x-17,p.y-15],[p.x-17+Math.cos(q)*5.4,p.y-15+Math.sin(q)*2.2]],'#5f7a8a',1);r.ellipse(p.x-17+Math.cos(q)*5.4,p.y-15+Math.sin(q)*2.2,1.7,1.7,'#e2674c');}}],
 builder:[(r,p)=>{for(const u of [0,.5,1]){const x=p.x+2+u*19,y=p.y+12-u*9.5;r.line([[x,y],[x,y-22]],'#a9824f',1.3);}for(const h of [9,18])r.poly([[p.x+1,p.y+12.6-h],[p.x+22,p.y+2-h],[p.x+20,p.y+.6-h],[p.x-1,p.y+11.2-h]],'#d3b27c');r.line([[p.x+2,p.y+12],[p.x+11.6,p.y-12]],'#a9824f',1);},(r,p)=>{for(let i=0;i<4;i++)r.line([[p.x-20,p.y+3-i*1.8],[p.x-9,p.y+8.6-i*1.8]],i%2?'#d0ac70':'#b98f56',1.7);}]
};
// A jetty laid by somebody with a good eye for a bargain and no spirit level.
function quay(r,e){
 const {t,dx,dy}=e,at=(u,v,h=0)=>{const p=r.p(t.x+dx*u+dy*v,t.y+dy*u+dx*v,h);return[p.x,p.y];},time=r.reduced?0:r.time,h=k=>flairHash(t.x*7+k,t.y),bob=Math.sin(time*1.2+t.x)*.8,colors=['#c9584a','#5f8a99','#e2b955'];
 const [px,py]=at(.9,0);r.enqueueActor(py+5,()=>{
  let v=(h(1)-.5)*.2;const mid=[];for(let k=0;k<=5;k++){mid.push([.44+k*.24,v]);v+=(h(k+2)-.5)*.24;}
  for(const [k,[u,w]] of mid.entries()){if(k%2===0)for(const s of [-.14,.14]){const [x,y]=at(u,w+s);r.line([[x,y+3.4],[x+(h(k+9)-.5)*2,y-4-h(k)*3]],'#7d6a50',1.5);}}
  for(let k=0;k<mid.length-1;k++){const [u,a]=mid[k],[w,b]=mid[k+1],lift=1.6+h(k+20)*1.6;r.poly([at(u,a-.13,lift),at(w-.02,b-.13,lift),at(w-.02,b+.13,lift),at(u,a+.13,lift)],k%2?'#c9ab7e':'#b89a70','#91775388',.5);}
  // A boat in a cheerful colour, some pots, and a ring of rope.
  const [bx,by]=at(1.15,mid[3][1]+.42);r.ellipse(bx,by+1.6+bob,10,3.2,'#d9e8e2');r.poly([[bx-10,by-2.4+bob],[bx-5.6,by+2+bob],[bx+6,by+2+bob],[bx+11,by-3+bob]],colors[e.pick]);r.poly([[bx-10,by-2.4+bob],[bx+11,by-3+bob],[bx+6,by-.6+bob],[bx-5.6,by-.2+bob]],'#8a6a4c');r.line([[bx,by-1+bob],[bx,by-15+bob]],'#7d6a50',1);r.poly([[bx+.8,by-14+bob],[bx+.8,by-3+bob],[bx+8,by-4.6+bob]],'#f6f1e2');
  const [x,y]=at(.62,mid[1][1],2);r.poly([[x-3,y],[x+2.4,y],[x+2.8,y-4],[x-3.4,y-4]],'#a9824f');for(const k of [-1.6,.4])r.line([[x+k,y],[x+k,y-4]],'#7d6a50',.6);
 });
}
export function drawFlair(r){
 const s=r.sim;if(!FIELD_FLAIR[s.character]||s.ending&&!r.farewell)return;const L=r.light||{},c=r.ctx;
 for(const e of flairOf(r).list){
  const p=r.p(e.t.x,e.t.y);if(r.origin&&!inSight(r,p))continue;
  if(e.kind==='quay'){quay(r,e);continue;}
  const sway=r.reduced?0:Math.sin(r.time*1.6+e.t.x)*.7+(r.wind?.push||0)*2;
  if(e.kind==='field'){if(!plainMeadow(e.t))continue;r.enqueueActor(p.y+3,()=>{c.save();c.translate(p.x,p.y);c.scale(1.12,1.12);FIELD_FLAIR[s.character][e.pick](r,e.t,sway,L);c.restore();});}
  else if(!e.t.fire&&!e.t.buildSite&&LIVED.has(e.t.building))r.enqueueActor(p.y+6.5,()=>HOME_FLAIR[s.character][e.pick](r,p,e.t,sway,L));
 }
}
// A meadow that carries something of its own has no room for a tree.
export const flairTaken=(r,t)=>!!r.flair&&r.flair.sim===r.sim&&(r.flair.taken??=new Set(r.flair.list.filter(e=>e.kind==='field').map(e=>`${e.t.x},${e.t.y}`))).has(`${t.x},${t.y}`);
