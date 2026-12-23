import {gustAt,inSight} from './wind.js';
import {seaFrozen} from './centuries.js';
// The presents of the residents. Each stands on its own plot, drawn from its middle, and each one moves.
const giftNoise=(a,b=0)=>{const n=Math.sin(a*31.7+b*157.3)*31573.7;return n-Math.floor(n);};
const giftClock=r=>r.reduced?.4:r.time;
const giftGround=(r,color,edge)=>{r.diamond(0,0,21.5,10.7,color);if(edge)for(const [a,b] of [[[-21,0],[0,-10.5]],[[0,-10.5],[21,0]],[[21,0],[0,10.5]],[[0,10.5],[-21,0]]])r.line([a,b],edge,1.2);};
const puff=(r,x,y,t,seed,height=20,size=2.4,alpha=.55)=>{for(let i=0;i<3;i++){const f=(t*.22+i/3+seed)%1;r.ellipse(x+Math.sin(f*5+i)*2+(r.wind?.push||0)*f*10,y-f*height,size*(.6+f),size*(.5+f*.8),`rgba(250,250,244,${(alpha*Math.sin(Math.min(1,f*1.15)*Math.PI)).toFixed(3)})`);}};
function lowTable(r,x,y,t,k){
 r.ellipse(x,y+.6,4.6,2.1,'rgba(50,50,30,.16)');r.rect(x-.6,y-2.6,1.2,3,'#7a5c42');r.ellipse(x,y-3,3.8,1.7,'#b88a5e');r.ellipse(x-1,y-3.6,.8,.5,'#fbf7ec');r.ellipse(x+1.3,y-3.3,.8,.5,'#fbf7ec');
 puff(r,x,y-4,t,k*.3,6,.8,.5);
}
const GIFT_ART={
 // A round pavilion with an open front. Whoever sits down here stays a while.
 'tea-house'(r,t){
  const c=giftClock(r);giftGround(r,'#a7bd80');r.ellipse(-2,-1,15,7.2,'#d9caa2');r.ellipse(-2,-2,13.6,6.4,'#e6d9b6');
  for(const [x,y] of [[-13,-4],[-8,1.6],[4,1.6],[9,-4]])r.line([[x,y],[x,y-14]],'#8a5a44',1.5);
  r.poly([[-12,-6],[-2,-10],[8,-6],[8,-15],[-12,-15]],'#efe3c8');r.poly([[-4,-9.2],[0,-9.2],[0,-14],[-4,-14]],'#b9785a');
  r.poly([[-19,-15],[-2,-9.6],[15,-15],[7,-22],[-11,-22]],'#4f8377');r.poly([[-19,-15],[-2,-9.6],[-2,-22],[-11,-22]],'#5f978a');r.poly([[-11,-22],[7,-22],[-2,-30]],'#457468');r.snow([[-11,-22],[7,-22],[-2,-30]]);r.ellipse(-2,-30.6,1.4,1.4,'#e2b84a');
  puff(r,3,-24,c,.1,18,2.2,.6);
  for(const x of [-16,12]){const swing=(r.wind?.push||0)*2+Math.sin(c*1.3+x)*.5;r.line([[x,-15.6],[x+swing*.5,-11.6]],'#6e5a44',.5);r.ellipse(x+swing*.5,-10.4,1.5,1.8,'#d4644f');r.lampLight(x+swing*.5,-10.4,t);}
  lowTable(r,-9,6,c,1);r.person(-14,6.4,'#8a6fa0',2);r.person(-4,7,'#6d94ad',1);lowTable(r,11,4.4,c,2);r.person(16,4.6,'#c98a4f',4);
 },
 // The band knows one song. Two people do not mind at all.
 bandstand(r,t){
  const c=giftClock(r),night=(r.light?.darkness||0)>.7;giftGround(r,'#9fb878');r.ellipse(-3,0,15,7,'#c7b98f');r.ellipse(-3,-3,14,6.4,'#efe6cf');r.ellipse(-3,-3,14,6.4,'rgba(180,120,90,.12)');
  for(const [x,y] of [[-14,-6],[-3,-8.6],[8,-6]])r.line([[x,y],[x,y-15]],'#f7f1e0',1.3);
  if(!night)for(const [i,[x,color]] of [[-10,'#b04a45'],[-3,'#b04a45'],[4,'#b04a45']].entries()){
   const nod=r.reduced?0:Math.sin(c*4+i)*.7;r.person(x,-2+nod*.3,color,i+1);
   if(i===0){r.ellipse(x+3.4,-7+nod,2.2,2.8,'#d8a63e');r.line([[x+1.4,-9],[x+3,-8+nod]],'#d8a63e',1);}else if(i===1){r.ellipse(x+3,-5,2.6,1.6,'#e9dcc0');r.line([[x+1,-8+nod*2],[x+4,-5.4]],'#7a5c42',.7);}else{r.line([[x+1,-10],[x+8,-12+nod]],'#d8a63e',1.5);r.ellipse(x+8.4,-12+nod,1.6,1.9,'#e8bd58');}
  }
  for(const [x,y] of [[-14,-1],[-3,3.4],[8,-1]])r.line([[x,y],[x,y-15.6]],'#fbf7ea',1.4);
  r.poly([[-20,-19],[-3,-13],[14,-19],[-3,-30]],'#c25b4c');r.poly([[-20,-19],[-3,-13],[-3,-30]],'#d9705d');r.poly([[-3,-13],[2.6,-15],[-3,-30]],'#f0e4cc');r.poly([[-14.4,-17],[-8.6,-15],[-3,-30]],'#f0e4cc');r.snow([[-20,-19],[-3,-13],[14,-19],[-3,-30]]);r.ellipse(-3,-30.6,1.3,1.3,'#e2b84a');
  if(r.light?.darkness>.2)for(let i=0;i<5;i++)r.lampLight(-17+i*7,-17+Math.sin(i/4*Math.PI)*3.6,t);
  if(night)return;
  const turn=c*1.8,dx=Math.cos(turn)*2.4;r.person(13-dx,5.4,'#e2c26a',5,true);r.person(13+dx,6,'#8a6fa0',2,true);
  const ctx=r.ctx;ctx.save();ctx.font='7px Georgia, serif';for(let i=0;i<3;i++){const f=(c*.28+i/3)%1;ctx.fillStyle=`rgba(80,66,52,${(Math.sin(f*Math.PI)*.85).toFixed(3)})`;ctx.fillText(i%2?'♪':'♫',-9+i*8+Math.sin(f*6+i)*3+(r.wind?.push||0)*f*12,-24-f*22);}ctx.restore();
 },
 // Where the boat comes home: a jetty on the shore, a rack of books and somebody who waits.
 'book-boat'(r,t){
  giftGround(r,'#c9bd94');r.poly([[-16,0],[0,-8],[14,-1],[-2,7]],'#b99a70');for(let i=0;i<5;i++)r.line([[-13+i*3.4,1.4+i*1.4-0],[1.4+i*3.4-1,-6.4+i*1.5]],'#9d7f58',.5);
  r.poly([[-13,-3],[-4,1],[-4,-12],[-13,-16]],'#6f8fa0');r.poly([[-4,1],[2,-2],[2,-15],[-4,-12]],'#577586');r.poly([[-15,-15],[-6,-21],[4,-15],[-4,-10.6]],'#e9ddc2');r.snow([[-15,-15],[-6,-21],[4,-15],[-4,-10.6]]);
  for(let row=0;row<2;row++)for(let i=0;i<5;i++)r.poly([[-12+i*1.6,-5.4+i*.7-row*4.6],[-10.8+i*1.6,-4.9+i*.7-row*4.6],[-10.8+i*1.6,-8.4+i*.7-row*4.6],[-12+i*1.6,-8.9+i*.7-row*4.6]],['#d4644f','#e2c26a','#f3ecd8','#8cb07a','#c98fb0'][(i+row*2)%5]);
  r.line([[9,2],[9,-13]],'#7a5c42',1.2);r.poly([[4,-13],[14,-13],[14,-7.6],[4,-7.6]],'#f6efdc');r.poly([[5.4,-11.8],[9,-11],[9,-8.6],[5.4,-9.4]],'#6f8fa0');r.poly([[12.6,-11.8],[9,-11],[9,-8.6],[12.6,-9.4]],'#87a5b4');
  r.person(3,3.6,'#c98a4f',4);r.rect(4.6,-3.4,2.6,2,'#d4644f');
 },
 // Hives in a row, flowers in between, and a cloud that has its own opinion.
 'bee-garden'(r,t){
  const c=giftClock(r),winter=(r.light?.winter||0)>.6,night=(r.light?.darkness||0)>.55;giftGround(r,winter?'#dfe5da':'#97b46c','#7f9a5c');
  if(!winter)for(let i=0;i<26;i++){const x=(giftNoise(i,t.x+3)-.5)*34,y=(giftNoise(i,t.y+9)-.5)*(17-Math.abs(x)*.42);r.line([[x,y],[x+(r.wind?.push||0),y-3]],'#6b8c4a',.6);r.ellipse(x+(r.wind?.push||0),y-3.4,1.2,1,['#b592c4','#f0cd62','#e98a8f','#f7f1e4'][i%4]);}
  for(const [x,y,color] of [[-10,-1,'#e8b94f'],[0,-5,'#f0dfae'],[9,-1,'#e39a4d'],[-1,4.6,'#d9d2bd']]){
   r.ellipse(x,y+1,5,2,'rgba(40,50,30,.18)');for(const lx of [-2.6,2.6])r.line([[x+lx,y-1],[x+lx,y+1]],'#7a5c42',1);
   r.poly([[x-4,y-2],[x,y],[x,y-9],[x-4,y-11]],color);r.poly([[x,y],[x+4,y-2],[x+4,y-11],[x,y-9]],'rgba(110,80,40,.35)');r.poly([[x,y],[x+4,y-2],[x+4,y-11],[x,y-9]],color+'99');r.line([[x-4,y-6.6],[x,y-4.6]],'rgba(80,60,30,.4)',.6);
   r.poly([[x-5,y-11],[x,y-8.6],[x+5,y-11],[x,y-13.6]],'#8f7a5a');r.snow([[x-5,y-11],[x,y-8.6],[x+5,y-11],[x,y-13.6]]);r.ellipse(x-2,y-2,.8,.6,'#4a3a26');
  }
  if(!winter&&!night&&!r.reduced)for(let i=0;i<14;i++){const h=giftNoise(i,5),a=c*(1.6+h*1.8)+i*2.1,rx=7+h*13;r.ellipse(Math.cos(a)*rx,-9-h*9+Math.sin(a*1.7)*4.4,.95,.75,i%3?'#e0a52c':'#5a4422');}
  if(!winter)r.person(15,3.4,'#f2efe2',3);
 },
 // Three little domes, warm water, and wet footprints that lead straight to the towels.
 bathhouse(r,t){
  const c=giftClock(r);giftGround(r,'#d6cdb0');
  r.poly([[-17,-3],[-2,4],[-2,-8],[-17,-15]],'#efe2cc');r.poly([[-2,4],[10,-2],[10,-14],[-2,-8]],'#d2bfa2');r.poly([[-17,-15],[-5,-21],[10,-14],[-2,-8]],'#e6d6bb');r.snow([[-17,-15],[-5,-21],[10,-14],[-2,-8]]);
  for(const [x,y,k] of [[-9,-15,1],[3,-14,.8],[-3,-18,.7]]){r.ctx.beginPath();r.ctx.ellipse(x,y,6*k,6.6*k,0,Math.PI,0);r.ctx.fillStyle='#5fa0a0';r.ctx.fill();r.ellipse(x,y,6*k,2*k,'#5fa0a0');r.ellipse(x-1.8*k,y-3.4*k,1.6*k,1.8*k,'rgba(255,255,255,.3)');r.ellipse(x,y-7*k,.8,.9,'#e2b84a');}
  for(const x of [-13,-8]){r.poly([[x,-3+(x+17)*.47],[x+3,-1.6+(x+17)*.47],[x+3,-6.6+(x+17)*.47],[x,-8+(x+17)*.47]],'#7a6a55');}
  r.ellipse(11,3.6,8.4,3.9,'#c3b48f');r.ellipse(11,3,7.4,3.2,'#86c0c2');r.ellipse(11+Math.sin(c)*1.2,2.8,4,1.4,'rgba(255,255,255,.35)');
  const bob=Math.sin(c*1.1)*.4;for(const [x,color] of [[8,'#dcb68c'],[13,'#b5835d']]){r.ellipse(x,1.2+bob*(x>10?1:-1),1.7,1.8,color);r.ellipse(x,-.2+bob*(x>10?1:-1),1.7,.9,x>10?'#4a3626':'#e8e2d4');}
  puff(r,9,0,c,.2,17,2.8,.6);puff(r,14,1,c,.6,14,2.2,.5);puff(r,-3,-24,c,.4,15,2.4,.5);
  // Fresh footprints, one after the other.
  for(let i=0;i<5;i++){const f=(c*.25+i*.14)%1;r.ellipse(2-i*2.7,6.6+(i%2)*1.2-i*.3,.9,.5,`rgba(90,130,140,${(.6*(1-f)).toFixed(3)})`);}
 },
 // A bell in a wooden tower. When something burns it swings like mad, and so does everybody else.
 'fire-bell'(r,t){
  const c=giftClock(r),alarm=r.sim.land?.some(n=>n.fire),swing=r.reduced?0:alarm?Math.sin(c*11)*3.4:Math.sin(c*.9)*.5;giftGround(r,'#b9b08a');
  for(const [x,y] of [[-7,-1],[7,-1],[0,3.5]])r.line([[x,y],[x*.55,y-33]],'#7d4f3b',1.8);for(let k=1;k<4;k++){const f=k/4;r.line([[-7+3.1*f,-1-33*f],[0,3.5-33*f]],'#95624a',.9);r.line([[0,3.5-33*f],[7-3.1*f,-1-33*f]],'#95624a',.9);}
  r.poly([[-6,-32],[0,-29],[6,-32],[0,-35]],'#a4785a');r.line([[-4,-33],[-4,-42]],'#7d4f3b',1);r.line([[4,-33],[4,-42]],'#7d4f3b',1);
  r.poly([[-2.6+swing,-34.6],[2.6+swing,-34.6],[1.6+swing*.5,-40],[-1.6+swing*.5,-40]],'#d8a63e');r.ellipse(swing,-34.6,2.8,1,'#b98a2d');r.ellipse(swing*1.4,-33.6,.8,.8,'#6b5230');
  r.poly([[-8,-41],[0,-37.4],[8,-41],[0,-51]],'#b5483c');r.poly([[-8,-41],[0,-37.4],[0,-51]],'#cc5d4e');r.snow([[-8,-41],[0,-37.4],[8,-41],[0,-51]]);
  if(alarm&&!r.reduced){const ctx=r.ctx;ctx.save();ctx.strokeStyle='#c5533f';ctx.lineWidth=1;for(const side of [-1,1])for(let i=0;i<2;i++){ctx.globalAlpha=.4+.6*Math.abs(Math.sin(c*8+i));ctx.beginPath();ctx.ellipse(0,-37,10+i*4,8+i*3,0,side>0?-.5:Math.PI-.5,side>0?.5:Math.PI+.5);ctx.stroke();}ctx.restore();}
  for(let i=0;i<4;i++){const x=10+i%2*4.4,y=1+Math.floor(i/2)*3-i%2*1.4;r.poly([[x-1.7,y-3],[x+1.7,y-3],[x+1.2,y],[x-1.2,y]],i%2?'#c25b4c':'#9aa7a8');r.ellipse(x,y-3,1.7,.6,'#7fb2c0');}
  r.person(-12,3,'#c25b4c',1);
 },
 // Everybody has one bed and an opinion about the neighbour's.
 allotment(r,t){
  const L=r.light||{},winter=(L.winter||0)>.6,spring=(L.spring||0)>.4,autumn=(L.autumn||0)>.4,c=giftClock(r);giftGround(r,winter?'#e2e6dd':'#a9b77c');
  const beds=[[-10,0],[0,-5],[0,5],[10,0]];
  beds.forEach(([x,y],k)=>{r.poly([[x-8.6,y],[x,y-4.3],[x+8.6,y],[x,y+4.3]],winter?'#eef0ea':'#8d6f4e');r.poly([[x-8.6,y],[x,y+4.3],[x,y+5.6],[x-8.6,y+1.3]],'#a98a60');r.poly([[x,y+4.3],[x+8.6,y],[x+8.6,y+1.3],[x,y+5.6]],'#917450');
   if(!winter)for(let i=0;i<6;i++){const u=(i%3-1)*3.1,v=i<3?-1.4:1.4,px=x+u+v,py=y+(u-v)*.5-(0)*.5,push=(r.wind?.push||0)*.6;
    if(spring){r.line([[px,py],[px+push,py-2]],'#7fa356',.9);continue;}
    if(k===0){r.ellipse(px,py-1.6,1.9,1.5,'#8fb070');r.ellipse(px,py-2,1,.8,'#b7cf95');}
    else if(k===1){r.line([[px,py],[px+push,py-7]],'#6b8c4a',.8);r.ellipse(px+push,py-7.6,1.5,1.4,autumn?'#c98a3e':'#f0c23f');r.ellipse(px+push,py-7.6,.6,.6,'#6b4a26');}
    else if(k===2){r.ellipse(px,py-1.2,2,1.3,'#7f9f55');if(i%2)r.ellipse(px+.6,py-1.2,1.7,1.4,autumn?'#e08a35':'#d9553f');}
    else{r.line([[px,py],[px,py-5]],'#8a7552',.5);r.ellipse(px+push*.4,py-3.4,1.2,2,'#75984f');}}
  });
  // The scarecrow is the most punctual member.
  const flap=(r.wind?.push||0)*2+Math.sin(c*2)*.3;r.line([[17,2],[17,-11]],'#7a5c42',1);r.line([[12.4,-7.4+flap*.4],[21.6,-7.4-flap*.4]],'#7a5c42',.9);r.poly([[13,-8+flap*.4],[21,-8-flap*.4],[19.4+flap,-2],[14.6+flap,-2]],'#6d94ad');r.ellipse(17,-11.6,2,2,'#e9d3a0');r.poly([[13.8,-12.6],[20.2,-12.6],[17,-17]],'#b98a4a');
  if(!winter)r.person(-17,2,'#7d9a5a',4);
 },
 // A meadow, three children and all the wind there is.
 'kite-field'(r,t){
  const p=r.p?r.p(t.x,t.y):{x:0,y:0},c=giftClock(r),night=(r.light?.darkness||0)>.6,force=r.wind?gustAt(r,p.x,p.y):0;giftGround(r,(r.light?.winter||0)>.6?'#e4e9e2':'#a4bf78');
  for(let i=0;i<14;i++){const x=(giftNoise(i,t.x+11)-.5)*34,y=(giftNoise(i,t.y+2)-.5)*(18-Math.abs(x)*.45);r.line([[x,y],[x+.8+(r.wind?.push||0),y-2.4]],'#7f9f55',.6);if(i%4===0)r.ellipse(x,y-1.6,.8,.7,'#f7f1e4');}
  if(night){r.poly([[-6,2],[-2,0],[2,2],[-2,4]],'#d4644f');return;}
  [[-12,1.4,'#d4644f',0,46],[1,5.4,'#5c8fc0',2.1,58],[12,0,'#e2b84a',4.2,40]].forEach(([x,y,color,ph,h],i)=>{
   const hop=r.reduced?0:Math.max(0,Math.sin(c*3+ph))*1.2*(.4+force);r.person(x,y-hop,['#7d9a5a','#c98a4f','#8a6fa0'][i],i*2+1);
   const pull=.35+force*.6,kx=x+14+pull*22+Math.sin(c*.9+ph)*7,ky=y-h*(.72+pull*.35)+Math.sin(c*1.3+ph)*5,ctx=r.ctx;
   ctx.beginPath();ctx.moveTo(x+2.4,y-9-hop);ctx.quadraticCurveTo((x+kx)/2+3,(y+ky)/2+9*(1-pull*.6),kx,ky);ctx.strokeStyle='rgba(90,84,70,.5)';ctx.lineWidth=.45;ctx.stroke();
   ctx.save();ctx.translate(kx,ky);ctx.rotate(.5+Math.sin(c*1.7+ph)*.22);r.poly([[0,-6.4],[4.4,0],[0,5.6],[-4.4,0]],color);r.poly([[0,-6.4],[4.4,0],[0,5.6]],'rgba(255,255,255,.22)');r.line([[-4.4,0],[4.4,0]],'rgba(60,50,40,.35)',.4);
   ctx.beginPath();ctx.moveTo(0,5.6);for(let k=1;k<=8;k++)ctx.lineTo(Math.sin(c*4+ph+k*.9)*2.2,5.6+k*2.1);ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.stroke();for(const k of [3,6]){const q=Math.sin(c*4+ph+k*.9)*2.2;r.poly([[q-1.7,4.8+k*2.1],[q,5.6+k*2.1],[q-1.7,6.6+k*2.1]],'#f3ecd8');r.poly([[q+1.7,4.8+k*2.1],[q,5.6+k*2.1],[q+1.7,6.6+k*2.1]],'#f3ecd8');}ctx.restore();
  });
 }
};
export const isGiftArt=type=>type in GIFT_ART;
// A small portrait of a present, for whoever has to choose one: look, do not read.
export function giftPicture(r,type,canvas){
 const c=canvas.getContext?.('2d');if(!c)return;const keep={ctx:r.ctx,scene:r.scene,litWindows:r.litWindows,litLamps:r.litLamps,litLava:r.litLava,lightBlockers:r.lightBlockers,light:r.light,sized:r.sized,currentTile:r.currentTile},light={...r.light,darkness:0,dusk:0,night:false};
 const paint=(ctx,k,x,y)=>{
  Object.assign(r,{ctx,scene:null,litWindows:[],litLamps:[],litLava:[],lightBlockers:[],light,sized:false,currentTile:null});ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas?.width||canvas.width,ctx.canvas?.height||canvas.height);ctx.setTransform(k,0,0,k,x,y);
  const snow=(light.winter||0)>.6;if(type==='book-boat'){r.ellipse(-25,13,28,11,'#bdd8cc');r.ellipse(-25,13,23,8.6,'#c9e0d6');}
  r.poly([[-31,0],[0,15.5],[0,19],[-31,3.5]],'#b9a57c');r.poly([[0,15.5],[31,0],[31,3.5],[0,19]],'#a8946c');r.diamond(0,0,31,15.5,snow?'#e4e9e2':'#a9c08a');
  r.drawBuilding({x:0,y:0,kind:'land',building:type});if(type==='book-boat'){ctx.save();ctx.translate(-26,14);bookBoat(r,false);ctx.restore();}
 };
 try{
  // First on a rough sheet, to see how much room it takes: a bell tower needs more sky than a garden.
  const w=canvas.width,h=canvas.height;let box=[-34,-62,34,20];
  try{const sheet=document.createElement('canvas'),K=1.5,X=150,Y=240;sheet.width=300;sheet.height=300;const g=sheet.getContext('2d',{willReadFrequently:true});paint(g,K,X,Y);const data=g.getImageData(0,0,300,300).data,seen=[300,300,0,0];
   for(let y=0;y<300;y++)for(let x=0;x<300;x++)if(data[(y*300+x)*4+3]>70){seen[0]=Math.min(seen[0],x);seen[1]=Math.min(seen[1],y);seen[2]=Math.max(seen[2],x+1);seen[3]=Math.max(seen[3],y+1);}
   if(seen[2]>seen[0])box=[(seen[0]-X)/K,(seen[1]-Y)/K,(seen[2]-X)/K,(seen[3]-Y)/K];}catch{/* Then the usual size will do. */}
  const k=Math.min(w*.94/(box[2]-box[0]),h*.94/(box[3]-box[1]));paint(c,k,w/2-(box[0]+box[2])/2*k,h/2-(box[1]+box[3])/2*k);
 }finally{Object.assign(r,keep);}
}
export function drawGift(r,tile){GIFT_ART[tile.building](r,tile);}
// The boat itself follows the coast from its jetty, turns around at the end, and waits a while at home.
function bookRoute(r,home){
 const s=r.sim,key=`${home.x},${home.y}|${s.land.length}|${s.reclaimed?.length||0}`;r.bookRoutes??=new Map();const kept=r.bookRoutes.get(`${home.x},${home.y}`);if(kept?.key===key&&kept.sim===s)return kept.path;
 const free=t=>t?.kind==='water'&&!t.building&&!t.river,round=(t,n)=>n.map(([x,y])=>s.tile(t.x+x,t.y+y)),four=[[1,0],[0,1],[-1,0],[0,-1]],eight=[...four,[1,1],[1,-1],[-1,1],[-1,-1]],shore=t=>free(t)&&round(t,eight).some(n=>n?.kind==='land');
 const start=round(home,four).find(free),path=[];
 if(start){const seen=new Set([start]);let now=start;path.push(start);while(path.length<15){const next=round(now,four).filter(t=>shore(t)&&!seen.has(t)).sort((a,b)=>round(b,four).filter(n=>n?.kind==='land').length-round(a,four).filter(n=>n?.kind==='land').length||a.x-b.x)[0];if(!next)break;seen.add(next);path.push(next);now=next;}}
 r.bookRoutes.set(`${home.x},${home.y}`,{key,sim:s,path});return path;
}
function bookBoat(r,sails){
   const c=r.ctx;c.save();c.scale(1.25,1.25);
   if(sails)for(let k=0;k<3;k++)r.line([[-13-k*5,1.4+k*.6],[-17-k*5,1.4+k*.6]],`rgba(255,255,250,${.6-k*.17})`,.8);
   // She stands behind the gunwale, not on it.
   r.ellipse(0,3.4,14,3.4,'rgba(60,110,110,.18)');r.line([[8,-2.4],[8,-20]],'#7a5c42',1);r.person(8.4,.2,'#4f6f86',1);r.poly([[-13,-1],[13,-2.6],[8,4],[-9,4]],'#b5523f');r.poly([[-13,-1],[13,-2.6],[11.6,-.6],[-11.8,.9]],'#f0e4cc');
   r.rect(-8,-9.4,13,8,'#e9ddc2');r.rect(-9.4,-11,15.6,1.9,'#6f8fa0');for(let row=0;row<2;row++)for(let k=0;k<7;k++)r.rect(-7.4+k*1.7,-8.6+row*3.6,1.3,2.9,['#d4644f','#e2c26a','#5c8fc0','#8cb07a','#c98fb0'][(k*2+row*3)%5]);
   const wave=(r.wind?.push||0)+Math.sin((r.reduced?0:r.time)*3)*.6;r.poly([[8,-20],[8,-14.6],[0+wave,-14.4],[1+wave,-18.6]],'#f7f1e0');r.poly([[2.4+wave,-17.6],[4.8+wave*.6,-17.2],[4.8+wave*.6,-15.4],[2.4+wave,-15.8]],'#6f8fa0');r.poly([[7.4+wave*.2,-17.7],[4.8+wave*.6,-17.2],[4.8+wave*.6,-15.4],[7.4+wave*.2,-15.9]],'#87a5b4');
   c.restore();
}
export function drawBookBoats(r){
 for(const home of r.sim.land){
  if(home.building!=='book-boat')continue;const path=bookRoute(r,home);if(!path.length)continue;
  const legs=path.length-1,trip=legs*5.5,rest=9,span=trip*2+rest*2,frozen=r.sim.centuries&&seaFrozen(r),u=r.reduced||frozen||!legs?0:(r.time+giftNoise(home.x,home.y)*span)%span;
  const far=u<rest?0:u<rest+trip?(u-rest)/5.5:u<rest*2+trip?legs:legs-(u-rest*2-trip)/5.5,i=Math.min(legs,Math.floor(far)),a=r.p(path[i].x,path[i].y),b=r.p(path[Math.min(legs,i+1)].x,path[Math.min(legs,i+1)].y),f=far-i;
  const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f+Math.sin((r.reduced?0:r.time)*1.3)*.8;if(r.origin&&!inSight(r,{x,y}))continue;
  const back=u>=rest*2+trip,right=(b.x-a.x)*(back?-1:1)>=0,sails=u>=rest&&(u<rest+trip||back);
  r.enqueueActor(y+4,()=>{const c=r.ctx;c.save();c.translate(x,y);if(!right)c.scale(-1,1);bookBoat(r,sails);c.restore();});
 }
}
