// A sea that is alive: small waves that roll up the beach, wakes, nets that come up full, and dolphins. Flat colours, no gradients.
import {between} from './stages.js';
const surfHash=(a,b=0)=>{const n=Math.sin(a*29.3+b*173.1)*31273.9;return n-Math.floor(n);};
const calmSea=n=>!n||n.kind==='water'&&!n.building;
// Every front-coast tile gets two waves in turn; next to each other they arrive a little later, so they run along the shore.
export function drawSurf(r){
 const s=r.sim,c=r.ctx;if(r.reduced)return;const t=r.time,rough=s.storm?1.7:1,phone=r.width<700;
 for(const b of r.coastTiles||[]){
  if(b.landform||['harbor','dock','warehouse'].includes(b.building)||r.kept?.on&&!r.kept.inView(b))continue;const beach=b.building==='beach'||b.natural,p=r.p(b.x,b.y);
  for(const [dx,dy] of [[1,0],[0,1]]){
   if(!calmSea(s.tile(b.x+dx,b.y+dy)))continue;
   const a=dx?[23,0]:[0,11.5],e=dx?[0,11.5]:[-23,0],nx=dx?.9:-.9,ny=.45;
   for(let k=0;k<(phone?1:2);k++){
    const u=(t*.16*rough+k/2+(b.x*dy+b.y*dx)*.13+surfHash(b.x,b.y)*.06)%1,out=(1-u)*(1-u)*21+1.4,alpha=Math.min(1,u*3.2)*(1-between(.82,1,u))*(beach?.8:.5);if(alpha<.04)continue;
    // Short of the corners, and further out at sea even shorter, so two waves never cross.
    const swell=Math.sin(u*Math.PI)*1.9,cut=.13+(1-u)*.12,mx=a[0]+(e[0]-a[0])*cut,my=a[1]+(e[1]-a[1])*cut,qx=e[0]+(a[0]-e[0])*cut,qy=e[1]+(a[1]-e[1])*cut;c.beginPath();c.moveTo(p.x+mx+nx*out,p.y+my+ny*out+3);c.quadraticCurveTo(p.x+(a[0]+e[0])/2+nx*(out+swell*1.8),p.y+(a[1]+e[1])/2+ny*(out+swell*1.8)+3,p.x+qx+nx*out,p.y+qy+ny*out+3);
    c.strokeStyle=`rgba(247,251,244,${alpha.toFixed(3)})`;c.lineWidth=.9+swell*.6*rough;c.lineCap='round';c.stroke();
   }
  }
 }
}
// A trail of foam behind a boat that is really on its way, and a net that goes down empty and comes up with something in it.
export function drawWake(r,boat){const {x,y,side,speed}=boat;if(speed<.12)return;const a=Math.min(.75,speed*.7);for(let k=0;k<4;k++){const f=((r.time*.7+k/4)%1);r.line([[x-side*(11+f*26),y+2+f*7],[x-side*(17+f*28),y+3+f*8]],`rgba(247,251,244,${((1-f)*a).toFixed(3)})`,1.4);r.line([[x-side*(11+f*26),y+1-f*5],[x-side*(17+f*28),y+.4-f*6]],`rgba(247,251,244,${((1-f)*a).toFixed(3)})`,1.4);}}
export function drawNet(r,x,y,i){
 const u=((r.time+i*6.4)%19)/19,down=between(.05,.2,u)*(1-between(.55,.75,u)),full=u>.5,Y=y-9+down*17,catchy=surfHash(Math.floor((r.time+i*6.4)/19),i)>.25;
 r.line([[x+6,y-15],[x+15,y-13]],'#7e7a62',1.2);r.line([[x+15,y-13],[x+15,Math.min(Y,y+4)]],'#6b6a58',.7);
 if(down<.75){r.poly([[x+11,Y],[x+19,Y],[x+18,Y+6],[x+15,Y+8],[x+12,Y+6]],full&&catchy?'#8fb0b8':'#9aa48a66');for(const k of [-2,0,2])r.line([[x+15+k,Y],[x+15+k*.8,Y+7]],'#6b7a68',.5);if(full&&catchy){for(let k=0;k<3;k++)r.ellipse(x+13+k*2,Y+3+k%2*2,1.6,.8,'#e9f1f0');if(u>.7)for(let k=0;k<3;k++){const f=(r.time*1.3+k/3)%1;r.line([[x+12+k*3,Y+8+f*8],[x+12+k*3,Y+10+f*8]],`rgba(233,244,238,${(1-f).toFixed(2)})`,.9);}}}
 else r.ellipse(x+15,y+5,3+Math.sin(r.time*3)*.6,1.1,'#f7fbf466');
}
function oneDolphin(r,x,y,side,tilt,size){const c=r.ctx;c.save();c.translate(x,y);c.scale(side*size,size);c.rotate(tilt);r.poly([[-13,1],[-8,-3.4],[0,-5.4],[7,-3.8],[11,-1],[16,0],[11,1.6],[3,3],[-6,2.6]],'#6f8fa3');r.poly([[-6,2.6],[3,3],[11,1.6],[15,.4],[8,.2],[0,.8]],'#dfe9e8');r.poly([[-2,-5],[-4.6,-9.4],[2.6,-5]],'#587789');r.poly([[-12,1],[-18,-3],[-15.6,1],[-18.6,4.4]],'#587789');r.poly([[3,2],[1,6.4],[6,2.2]],'#587789');r.ellipse(9.4,-1.4,.7,.7,'#22313a');c.restore();}
// Three dolphins swim along for a while, in a long arc in front of the coast.
export function drawDolphins(r){
 const s=r.sim,o=r.outline;if(r.reduced||s.storm||!o||(r.light?.darkness||0)>.5||s.year<20)return;const EVERY=58,LAST=22,turn=Math.floor((r.time+30)/EVERY),t=r.time+30-turn*EVERY;if(t>LAST||r.moment?.a.id==='frozen-sea')return;
 const right=turn%2===0,cx=(o.left+o.right)/2,cy=(o.top+o.bottom)/2,rx=(o.right-o.left)/2+74,ry=(o.bottom-o.top)/2+46,from=right?2.35:.8,to=right?.8:2.35;
 for(let i=0;i<3;i++){
  const u=(t-i*.55)/(LAST-2);if(u<=0||u>=1)continue;const a=from+(to-from)*u,x=cx+Math.cos(a)*(rx+i*7),y=cy+Math.sin(a)*(ry+i*9),beat=((t-i*.55)*.62)%1,up=Math.sin(beat*Math.PI*2),side=right?1:-1,n=s.tile(Math.round((x/23+y/11.5)/2),Math.round((y/11.5-x/23)/2));if(!calmSea(n))continue;
  const fade=Math.min(1,u*8,(1-u)*8),c=r.ctx;c.save();c.globalAlpha*=fade;
  if(up>0)oneDolphin(r,x,y-up*17,side,Math.cos(beat*Math.PI*2)*-.75,1.05);else r.ellipse(x,y+1,15,3.6,'#6f8fa355');
  for(const [at,k] of [[0,1],[.5,-1]]){const f=(beat-at+1)%1;if(f<.3){const v=f/.3;c.beginPath();c.ellipse(x-side*4,y+2,4+v*15,1.6+v*5,0,0,Math.PI*2);c.strokeStyle=`rgba(247,251,244,${((1-v)*.9).toFixed(3)})`;c.lineWidth=1.5;c.stroke();for(let d=0;d<4;d++)r.ellipse(x-side*4+(d-1.5)*6*v,y-Math.sin(v*Math.PI)*8-d%2*2,1.2,1.4,`rgba(247,251,244,${(1-v).toFixed(3)})`);}}
  c.restore();
 }
}
