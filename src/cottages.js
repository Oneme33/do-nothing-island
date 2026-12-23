import {homeShape,keepsView,at,walls,tint,saddle,hipped,paneLeft,paneRight,doorLeft,bush} from './homes.js';
// The first twelve centuries: huts, villas and timbered houses, each with a shape you recognise from the air.
// Every one of them has at least one r.window, so somebody can be home at night; a hut without glass glows through its doorway.
// What an island is good at decides which shapes it likes best and which paint it buys.
const cotHash=(x,y=0)=>{const n=Math.sin(x*91.3+y*257.9)*28571.7;return n-Math.floor(n);};
const SHAPES_OF_OLD={
 early:{any:['roundhut','longhall','turf','stilts','aframe'],low:['turf','longhall','aframe'],harbor:['stilts','longhall','stilts'],garden:['turf','roundhut','turf'],inventor:['aframe','stilts','roundhut'],builder:['longhall','roundhut','longhall']},
 classical:{any:['atrium','terrace','trullo','porch','vine'],low:['atrium','vine','trullo'],harbor:['terrace','trullo','terrace'],garden:['vine','atrium','vine'],inventor:['trullo','terrace','porch'],builder:['porch','atrium','porch']},
 medieval:{any:['timber','stair','stork','smithy','keep','row'],low:['stork','smithy','stork'],harbor:['row','stair','row'],garden:['stork','timber','stork'],inventor:['smithy','keep','timber'],builder:['keep','row','timber']}
};
export const OLD_SHAPES=new Set(Object.values(SHAPES_OF_OLD).flatMap(set=>set.any));
const HOME_PALETTES={
 harbor:{plaster:['#f4f1e6','#eef2ee','#e3ecee','#f6f3ea','#d9e6ea','#f1ead8'],tiles:['#5f7f92','#6f8fa0','#577286','#8397a0','#a8704f'],brick:['#c9b7a0','#b98d78','#c7a78f'],shutter:['#3f7391','#5b8fae','#2f5f7c'],thatch:['#d3c08d','#bfae83','#a9a488']},
 garden:{plaster:['#f1e7c9','#e9dfb9','#dfe3c0','#f0dcc0','#e6e6cc','#f3ead2'],tiles:['#b5694a','#c07a4e','#7f9358','#93a063','#a85f48'],brick:['#c9936e','#c58a70','#d0a47c'],shutter:['#5f8a4c','#7a9a55','#4e7a52'],thatch:['#c9b56e','#b7a35a','#a3a158']},
 inventor:{plaster:['#ecdcb4','#e4cfa6','#d6ddd0','#e8d5c4','#dcd3c0','#efe0bd'],tiles:['#4f8a83','#5f9a8c','#8a5f7c','#b0803f','#6a6f96'],brick:['#b98363','#a9785f','#c49a6c'],shutter:['#b0803f','#7a5f96','#3f7f78'],thatch:['#c2a765','#a98d5a','#8a7a5c']},
 builder:{plaster:['#e9ddc6','#dcd2bf','#e2cdb4','#d5cbbb','#e6d8cc','#cfc9ba'],tiles:['#9c4f42','#8a4a40','#a65a45','#6e6a6c','#7d5548'],brick:['#b0634c','#a85a46','#bd7257','#9f5f4e'],shutter:['#7a4a3c','#5f5a58','#8a6242'],thatch:['#b89a5c','#a98d5a','#8a6a4c']}
};
export const homePalette=s=>HOME_PALETTES[s.character]||null;
const rawShape=(s,x,y,set)=>{
 const own=cotHash(x*3+s.seed%89,y*7+1),liking=set[s.character],list=liking&&cotHash(x+s.seed%53,y*5-3)<.55?liking:set.any,shape=list[Math.floor(own*list.length)];
 return shape==='smithy'&&cotHash(y*11,x*3+s.seed%31)<.45?'timber':shape;
};
// Which shape a home has. The first twelve centuries live here, everything after that in homes.js.
export function dwellingShape(s,t){
 const age=t.building==='hut'?'early':t.architecture||s.age.id,set=SHAPES_OF_OLD[age];
 if(!set||!['hut','house','townhouse'].includes(t.building))return homeShape(s,t);
 if(t.foundingHome)return'plain';
 if(keepsView(s,t))return set.low[Math.floor(cotHash(t.x*3+s.seed%89,t.y*7+1)*set.low.length)];
 const shape=rawShape(s,t.x,t.y,set),next=s.tile(t.x-1,t.y),beside=s.tile(t.x,t.y-1),same=n=>n&&n.building===t.building&&(n.building==='hut'||n.architecture===t.architecture)&&rawShape(s,n.x,n.y,set)===shape;
 return same(next)||same(beside)?set.any[(set.any.indexOf(shape)+1+Math.floor(cotHash(t.x,t.y)*(set.any.length-1)))%set.any.length]:shape;
}
export const cotArc=(x,y,rad,from,to,n=8)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return[x+Math.cos(a)*rad,y+Math.sin(a)*rad/2];}),FRONT=Math.PI/2;
export function drum(r,x,y,rad,h,color){
 r.poly([...cotArc(x,y,rad,FRONT,Math.PI),...cotArc(x,y-h,rad,Math.PI,FRONT)],color);r.poly([...cotArc(x,y,rad,0,FRONT),...cotArc(x,y-h,rad,FRONT,0)],tint(color,.85));
}
export function cone(r,x,y,rad,rise,color,rings=0){
 const left=[...cotArc(x,y,rad,FRONT,Math.PI),[x,y-rise]],right=[...cotArc(x,y,rad,0,FRONT),[x,y-rise]];r.poly(left,color);r.poly(right,tint(color,.85));
 for(let i=1;i<=rings;i++){const f=1-i/(rings+1);r.line(cotArc(x,y-rise*(1-f),rad*f,.1,Math.PI-.1),tint(color,.74),.8);}
 r.snow(left);r.snow(right,true);
}
const doorRight=(r,u,v,color,w=3,h=5.6,from=0)=>r.poly([at(u,v,from),at(u,v-w,from),at(u,v-w,from+h),at(u,v,from+h)],color);
// Smoke straight from a hole in the roof.
export const wisp=(r,x,y,strong=1)=>r.live(()=>{for(let i=0;i<3;i++){const f=r.reduced?.3+i*.2:(r.time*.26+i*.33)%1,push=r.wind?.push||0;r.ellipse(x+Math.sin(f*3+i)*2+push*f*(9+f*15),y-2-f*(18-push*5),(1.5+f*3.6)*strong,(1.3+f*2.4)*strong,`rgba(240,240,230,${((1-f)*.46).toFixed(3)})`);}});
function beams(r,side,fixed,a,b,h0,h1,parts,color,cross=true){
 const spot=(k,h)=>side==='left'?at(a+(b-a)*k,fixed,h):at(fixed,a+(b-a)*k,h);
 for(let i=0;i<=parts;i++)r.line([spot(i/parts,h0),spot(i/parts,h1)],color,1.1);
 r.line([spot(0,h0),spot(1,h0)],color,1.3);r.line([spot(0,h1),spot(1,h1)],color,1.3);
 if(cross){r.line([spot(0,h0),spot(1/parts,h1)],color,.9);r.line([spot(1,h0),spot(1-1/parts,h1)],color,.9);}
}
export function drawCottage(r,t,shape){
 const s=r.sim,pal=homePalette(s)||HOME_PALETTES.garden,a=cotHash(t.x,t.y),b=cotHash(t.y+31,t.x-17),c=cotHash(t.x*3+7,t.y*5-2),of=(list,n)=>list[Math.floor(n*list.length)];
 const wall=of(pal.plaster,a),roof=of(pal.tiles,b),thatch=of(pal.thatch,b),glass=of(pal.shutter,c),door=['#7a5a44','#5f7a6c','#8a4f42','#56697a'][Math.floor(c*4)],wood='#8e7857',clay=['#d9c29a','#cfb48a','#dccba6','#c9b692'][Math.floor(a*4)],winter=(r.light?.winter||0)>.6;
 r.ellipse(5,4,18,6,'#58654413');
 if(shape==='roundhut'){
  const [x,y]=at(0,1),big=1+b*.12;drum(r,x,y,10*big,8,clay);r.window([[x+2,y+4.7],[x+6.6,y+3.4],[x+6.6,y-4],[x+2,y-2.8]],'#6f5a40');
  cone(r,x,y-7,14.5*big,21,thatch,3);r.line([[x-1.6,y-29.5],[x+1.4,y-25]],'#8a7048',1.2);r.line([[x+1.6,y-29.5],[x-1.4,y-25]],'#8a7048',1.2);wisp(r,x,y-28);
 }else if(shape==='longhall'){
  // A hall like a boat turned over, with crossed beams at both ends.
  walls(r,-12,12,-5.5,5.5,5,clay);if(s.character==='harbor')for(let i=0;i<5;i++){const [x,y]=at(-10+i*3.4,5.6,3);r.ellipse(x,y,1.7,1.9,['#c8573f','#f1e6cc','#4f7f96'][i%3]);r.ellipse(x,y,.5,.5,'#d8b45c');}
  r.window([at(12,2),at(12,-2),at(12,-2,5),at(12,2,5)],'#6f5a40');saddle(r,-12,12,-5.5,5.5,5,15,thatch,clay,true,2);
  for(const u of [-14,14]){const [x,y]=at(u,0,20);r.line([[x-3.4,y-4.4],[x+2,y+2.4]],'#7d6440',1.5);r.line([[x+3.4,y-4.4],[x-2,y+2.4]],'#7d6440',1.5);}
  for(let i=0;i<4;i++)r.line([at(-10+i*6.6,7.2,4.7),at(-10+i*6.6,0,20)],tint(thatch,.84),.7);const [x,y]=at(-3,0,20);wisp(r,x,y);
 }else if(shape==='turf'){
  // Nobody mows this roof. The goat does.
  const green=winter?'#e6ebe2':(r.light?.autumn||0)>.6?'#a9a45e':'#8fb060';walls(r,-9.5,9.5,-6,7,6,'#b89b72');for(const h of [2,4])r.line([at(-9.5,7,h),at(9.5,7,h)],'#9a7f5a',.6);
  doorLeft(r,-1.4,7,'#6f5a40',3.2);paneLeft(r,4.4,7,1.8,3,2.8,glass);saddle(r,-9.5,9.5,-6,7,6,10,green,'#a88b64',true,1.8);
  for(let i=0;i<9;i++){const u=-9+cotHash(i,t.x)*18,v=2+cotHash(t.y,i)*5.4,[x,y]=at(u,v,6+10*(1-(v-.5)/7.6));if(!winter){r.line([[x,y],[x,y-2]],'#6f9148',.8);r.ellipse(x,y-2.6,1.1,.9,['#f6f1df','#e8c74f','#dc8fa4'][i%3]);}}
  if(b<.45&&!winter){const [x,y]=at(-2,.5,16);r.line([[x-2.6,y],[x-2.6,y-3]],'#d9d2c2',1);r.line([[x+2,y],[x+2,y-3]],'#d9d2c2',1);r.ellipse(x-.3,y-4.4,3.9,2.1,'#f6f2e6');r.ellipse(x+3.9,y-7,1.7,1.4,'#f6f2e6');r.line([[x+3.4,y-8.2],[x+2.2,y-10.4]],'#8a7a5c',.9);r.line([[x+4.6,y-5.8],[x+4.6,y-4.4]],'#e6dfcc',.9);}
  else{const [x,y]=at(5,0,16);r.chimney(x,y+3);}
 }else if(shape==='stilts'){
  // High and dry, whatever the sea is planning.
  for(const [u,v] of [[-8,8],[1,8],[9,8],[9,0],[9,-7]])r.line([at(u,v,0),at(u,v,9)],'#80684a',1.7);
  r.poly([at(-9.5,-8.5,9),at(10.5,-8.5,9),at(10.5,9.5,9),at(-9.5,9.5,9)],'#cdb285');r.line([at(-9.5,9.5,8.4),at(10.5,9.5,8.4),at(10.5,-8.5,8.4)],'#a48a60',1.8);
  walls(r,-7.5,7,-7.5,4.5,17,clay,undefined,9);r.poly([at(-1.5,4.5,9),at(1.8,4.5,9),at(1.8,4.5,14.6),at(-1.5,4.5,14.6)],'#6f5a40');paneRight(r,7,1.4,11.6,3.2,3,glass);
  saddle(r,-7.5,7,-7.5,4.5,17,11,thatch,clay,true,2);
  r.line([at(4.6,9.6,9),at(4.6,14,0)],'#8a7048',1);r.line([at(7,9.6,9),at(7,14,0)],'#8a7048',1);for(let i=1;i<5;i++)r.line([at(4.6,9.6+i*.88,9-i*1.8),at(7,9.6+i*.88,9-i*1.8)],'#8a7048',.8);
 }else if(shape==='aframe'){
  saddle(r,-8,8,-8.5,8,1,23,thatch,'#8a6d49',false,1);r.window([at(-3.2,8.2,0),at(3.2,8.2,0),at(0,8.2,12)],'#54432f');
  for(const v of [-9.5,9]){const [x,y]=at(0,v,24);r.line([[x-3,y-5],[x+1.2,y+2]],'#7d6440',1.4);r.line([[x+3,y-5],[x-1.2,y+2]],'#7d6440',1.4);}
  for(let i=1;i<4;i++)r.line([at(8.4-i*2.1,9,1+i*5.6),at(8.4-i*2.1,-9.5,1+i*5.6)],tint(thatch,.72),.7);
 }else if(shape==='atrium'){
  // Four low wings around a pool, so the roof has somewhere to put the rain.
  const tile=of(['#c0714f','#b5694a','#c98257'],b),h=8;walls(r,-10.5,10.5,-10.5,-4.5,h,wall);saddle(r,-10.5,10.5,-10.5,-4.5,h,5,tile,wall,true,.7);walls(r,-10.5,-4.5,-10.5,10.5,h,wall);
  r.poly([at(-4.5,-4.5),at(10.5,-4.5),at(10.5,10.5),at(-4.5,10.5)],'#e3d6b8');r.poly([at(-.6,-.8),at(6.8,-.8),at(6.8,6.6),at(-.6,6.6)],winter?'#dfe9ec':'#86bcc4');r.line([at(-.6,6.6),at(-.6,-.8),at(6.8,-.8)],'#6d9ea6',.9);r.line([at(1.4,2),at(3.4,2)],'#d3e8e8',.8);
  saddle(r,-10.5,-4.5,-10.5,10.5,h,5,tile,wall,false,.7);for(const u of [-2.4,1.8,6,10])r.line([at(u,-3.6,0),at(u,-3.6,7.6)],'#f6efdd',1.7);for(const v of [1,5.4,9.8])r.line([at(-3.4,v,0),at(-3.4,v,7.6)],'#f6efdd',1.7);
  doorLeft(r,-8.8,10.5,door,2.6);paneRight(r,10.5,-6,3,2.6,3,glass);for(const [u,v] of [[9,8.8],[-1.6,8.8]]){const [x,y]=at(u,v);r.poly([[x-1.4,y],[x+1.4,y],[x+1.9,y-3],[x-1.9,y-3]],'#b5694a');r.ellipse(x,y-5,2.4,2.4,'#7f9f58');}
 }else if(shape==='terrace'){
  // White blocks with the stairs on the outside and the laundry on the roof.
  const white=tint(wall,1.04),flat=tint(wall,.94);walls(r,-8.5,8,-8,6,12,white);r.poly([at(-8.5,-8,12),at(8,-8,12),at(8,6,12),at(-8.5,6,12)],winter?'#eef1ef':flat);
  walls(r,-8.5,-.5,-8,0,20,white,undefined,12);r.poly([at(-8.5,-8,20),at(-.5,-8,20),at(-.5,0,20),at(-8.5,0,20)],winter?'#eef1ef':tint(flat,1.02));paneRight(r,-.5,-2,14.4,3,3.8,glass);r.poly([at(-7,0,12),at(-4,0,12),at(-4,0,17.4),at(-7,0,17.4)],glass);
  for(let i=0;i<6;i++){const u=7.4-i*2.5,h=2+i*2;r.poly([at(u-2.5,9,0),at(u,9,0),at(u,9,h),at(u-2.5,9,h)],tint(white,.97));r.poly([at(u-2.5,6,h),at(u,6,h),at(u,9,h),at(u-2.5,9,h)],tint(white,1.03));r.poly([at(u,9,Math.max(0,h-2)),at(u,6,Math.max(0,h-2)),at(u,6,h),at(u,9,h)],tint(white,.84));}
  doorRight(r,8,2.4,glass,3.4);for(let i=0;i<4;i++)r.poly([at(8,4-i*1.7,8),at(8,2.3-i*1.7,8),at(11.4,2.3-i*1.7,6.2),at(11.4,4-i*1.7,6.2)],i%2?'#f4efe2':['#d58f7a','#6f9fb4','#e2c26a'][Math.floor(c*3)]);
  r.line([at(.8,-6.6,12),at(.8,-6.6,18)],wood,.8);r.line([at(7,-6.6,12),at(7,-6.6,18)],wood,.8);r.line([at(.8,-6.6,17.6),at(7,-6.6,17.4)],'#f2ecdc',.6);for(let i=0;i<3;i++)r.poly([at(1.4+i*1.9,-6.6,17.4),at(2.9+i*1.9,-6.6,17.4),at(2.9+i*1.9,-6.6,14.2),at(1.4+i*1.9,-6.6,14.2)],['#c96f8b','#5f8fae','#e2b74a'][i]);
  for(const [u,v] of [[6.4,4.4],[3.8,4.6]]){const [x,y]=at(u,v,12);r.ellipse(x,y-1.8,1.6,2,'#b5694a');r.rect(x-.8,y-4.4,1.6,1,'#9a5640');}
 }else if(shape==='trullo'){
  const stone=of(['#a9a596','#9c9a90','#b0a48e'],b),white=tint(wall,1.05);
  for(const [u,v,rad,h,up] of [[-5.5,-4,7.6,9,14],[4.5,-3.5,6.6,8,12],[-1,5,7.8,8,14]]){const [x,y]=at(u,v);drum(r,x,y,rad,h,white);cone(r,x,y-h+.6,rad+1.4,up,stone,4);r.ellipse(x,y-h-up+.4,1.6,1.6,'#fbf8ee');r.rect(x-.7,y-h-up-2.6,1.4,2.2,'#fbf8ee');}
  const [x,y]=at(-1,5);r.poly([[x-3.4,y+3.6],[x+.4,y+4.1],[x+.4,y-2.4],[x-1.5,y-3.8],[x-3.4,y-2.9]],door);r.window([[x+3,y+.8],[x+5.4,y-.1],[x+5.4,y-3.3],[x+3,y-2.4]],glass);bush(r,8.6,8.4,.9);
 }else if(shape==='porch'){
  // A house that would rather have been a temple.
  const tile=of(['#c0714f','#a95c46','#b98a57'],b);r.poly([at(-10,-9),at(10,-9),at(10,11),at(-10,11)],'#ded3ba');r.line([at(-10,11,-.4),at(10,11,-.4),at(10,-9,-.4)],'#bdb197',1.2);
  walls(r,-8,8,-8,5,12,wall);doorLeft(r,-1.8,5,door,3.6);paneLeft(r,-6.6,5,3,2.6,4,glass);paneLeft(r,4,5,3,2.6,4,glass);for(const v of [3,-2])paneRight(r,8,v,3.6,3,4,glass);
  for(const u of [-8.4,-2.9,2.9,8.4]){r.line([at(u,9.6,0),at(u,9.6,12)],'#f8f2e2',2.2);r.line([at(u+.7,9.6,0),at(u+.7,9.6,12)],'#d9cfb8',.7);}
  saddle(r,-8.6,8.6,-8.4,10,12.4,7,tile,'#f3ead6',false,1);const [x,y]=at(0,10.1,15.4);r.ellipse(x,y,1.7,1.7,['#5f8fae','#c98a3f','#7f9f58'][Math.floor(a*3)]);
 }else if(shape==='vine'){
  // More garden than house, and nobody minds.
  const tile=of(['#b5694a','#a9704f','#93a063'],b);r.poly([at(-11,-10),at(11,-10),at(11,11),at(-11,11)],winter?'#e6ebe4':'#b3c486');walls(r,-10.5,3,-9.5,-1,9,wall);doorLeft(r,-5,-1,door);paneLeft(r,-9,-1,2.6,2.4,3.2,glass);paneLeft(r,-.8,-1,2.6,2.4,3.2,glass);paneRight(r,3,-3.6,2.8,2.8,3.2,glass);hipped(r,-10.5,3,-9.5,-1,9,8,tile);
  for(const [u,v] of [[-9.6,8.6],[-1.6,8.6],[-1.6,1.6]])r.line([at(u,v,0),at(u,v,8)],wood,1.1);for(let i=0;i<4;i++)r.line([at(-10.4,1.4+i*2.4,8.2),at(-.8,1.4+i*2.4,8.2)],'#a08a62',1);
  if(!winter)for(let i=0;i<12;i++){const [x,y]=at(-9.6+cotHash(i,t.x)*8.6,1.4+cotHash(t.y,i)*7.4,8.6);r.ellipse(x,y,2.5,1.5,['#7f9f58','#93b068','#6f8f50'][i%3]);if(i%3===0)r.ellipse(x+.6,y+2,1,1.5,'#8a5f8c');}
  const [x,y]=at(7,3);r.line([[x,y],[x-.6,y-6]],'#8d7a5a',1.8);r.ellipse(x-1.6,y-9,4.6,4,winter?'#cfd6c4':'#9fae78');r.ellipse(x+2,y-8,3.4,3,winter?'#c2cab8':'#8a9c66');for(let i=0;i<4;i++){const [fx,fy]=at(9.4,-7+i*2.6);r.ellipse(fx,fy-1.4,1.3,1.1,['#d58f7a','#e2c26a','#c98fb0','#f1ead4'][i]);}
 }else if(shape==='timber'){
  // The upper floor sticks out, because the tax is counted on the ground.
  const beam=['#6f553c','#7d5f42','#5f4c3c'][Math.floor(c*3)];walls(r,-7.4,7.4,-7,6.6,8,'#c9bda4');doorLeft(r,-5,6.6,door);paneLeft(r,1,6.6,2.4,3.6,3.6,glass);paneRight(r,7.4,3,2.4,3.6,3.6,glass);
  walls(r,-9,9,-8,8.2,18,wall,undefined,8);beams(r,'left',8.2,-9,9,8.4,18,4,beam);beams(r,'right',9,8.2,-8,8.4,18,3,beam);for(const u of [-3.4,1.2])paneLeft(r,u,8.2,11,2.4,4.2,glass);paneRight(r,9,1.8,11,3,4.2,glass);
  saddle(r,-9,9,-8,8.2,18,14,roof,wall,false,1.2);r.line([at(0,8.4,18),at(0,8.4,30)],beam,1);r.line([at(-5,8.4,24),at(5,8.4,24)],beam,1);paneLeft(r,-1.3,8.5,20,2.6,3.2,glass);const [x,y]=at(5.4,-3,26);r.chimney(x,y+2);
 }else if(shape==='stair'){
  // Living upstairs, storing cabbages downstairs.
  const stone=of(['#c4bba6','#b9b3a3','#cdbfa3'],b);walls(r,-9,8,-7.5,5.5,10,stone);for(let i=0;i<5;i++){const [x,y]=at(-7+i*3.4,5.5,3+(i%2)*3.4);r.ellipse(x,y,1.2,.8,tint(stone,.88));}r.poly([at(3.4,5.5,0),at(7,5.5,0),at(7,5.5,5),at(5.2,5.5,6.6),at(3.4,5.5,5)],'#6b5640');paneRight(r,8,2.4,3.4,2.4,2.6,glass);
  walls(r,-9,8,-7.5,5.5,19,wall,undefined,10);r.poly([at(-7.8,5.5,10),at(-4.6,5.5,10),at(-4.6,5.5,16),at(-7.8,5.5,16)],door);for(const u of [-2,3])paneLeft(r,u,5.5,12.4,2.6,3.8,glass);for(const v of [3.4,-2])paneRight(r,8,v,12.4,3,3.8,glass);
  for(let i=0;i<7;i++){const u=5.8-i*1.7,h=8.6-(6-i)*1.35;r.poly([at(u-1.7,5.6,h),at(u,5.6,h),at(u,8.8,h),at(u-1.7,8.8,h)],'#b3946a');r.line([at(u-1.7,8.8,h-.5),at(u,8.8,h-.5)],'#8a7048',1);}r.poly([at(-9,5.6,10),at(-4.6,5.6,10),at(-4.6,9,10),at(-9,9,10)],'#b3946a');r.line([at(-8.8,9,0),at(-8.8,9,14)],'#8a7048',1.2);r.line([at(-4.8,9,1),at(-4.8,9,14)],'#8a7048',1.2);r.line([at(-8.8,9,13.6),at(-4.8,9,13.6),at(5.8,9,4.6)],'#8a7048',.9);
  hipped(r,-9,8,-7.5,5.5,19,11,roof,1.6);const [x,y]=at(3.6,-1,27);r.chimney(x,y+2);
 }else if(shape==='stork'){
  // One enormous roof. The best room is taken by storks.
  walls(r,-11.4,11,-7.5,6.5,7,'#b9966b');for(let i=0;i<8;i++)r.line([at(-10+i*2.8,6.5,0),at(-10+i*2.8,6.5,7)],'#9b7b54',.6);r.poly([at(-3.4,6.5,0),at(3,6.5,0),at(3,6.5,6.4),at(-3.4,6.5,6.4)],'#6b5238');r.line([at(-3.4,6.5,0),at(3,6.5,6.4)],'#8f7350',.9);r.line([at(3,6.5,0),at(-3.4,6.5,6.4)],'#8f7350',.9);paneRight(r,11,1.4,2,3,3,glass);
  hipped(r,-11.4,11,-7.5,6.5,7,17,thatch,2);const [x,y]=at(-3.4,-.5,24.6);r.ellipse(x,y+.6,5.4,2.3,'#8a7048');r.ellipse(x,y-.4,4.6,1.7,'#a98d5a');for(const k of [-4,-1.6,1,3.6])r.line([[x+k,y+1.4],[x+k*1.5,y-1.2]],'#7a6240',.8);
  if((r.light?.winter||0)<.45)r.live(()=>{const clap=r.reduced?0:Math.max(0,Math.sin(r.time*.5+a*9))**6*Math.sin(r.time*22)*.9,up=y-1;r.line([[x-.8,up],[x-.8,up-5]],'#d8694a',.9);r.line([[x+.8,up],[x+.8,up-5]],'#d8694a',.9);r.ellipse(x,up-6.6,3.7,2.1,'#fbf9f1');r.ellipse(x-2.4,up-6.4,2.4,1.4,'#3f4246');r.line([[x+2.6,up-7.4],[x+3.6,up-11.4]],'#fbf9f1',1.6);r.ellipse(x+3.9,up-12.2,1.4,1.2,'#fbf9f1');r.line([[x+5,up-12.2],[x+9,up-11.4-clap]],'#d8694a',.9);r.line([[x+5,up-12],[x+9,up-11+clap]],'#d8694a',.9);});
 }else if(shape==='smithy'){
  const stone='#a59b8a';walls(r,-10,8,-7.5,4.5,10,stone);r.poly([at(-8.4,4.5,0),at(1.6,4.5,0),at(1.6,4.5,8),at(-8.4,4.5,8)],'#3b302b');
  r.live(()=>{const f=r.reduced?.8:.72+.18*Math.sin(r.time*9+a*7)+.1*Math.sin(r.time*17),[x,y]=at(-3.4,3.6,2.4);r.ellipse(x,y,5.6*f,3.4*f,'#e2763a99');r.ellipse(x,y+.4,3.4*f,2.3*f,'#f4a63f');r.ellipse(x,y+.8,1.7*f,1.3*f,'#fdeaa4');if(!r.reduced)for(let i=0;i<3;i++){const q=(r.time*.9+i*.35)%1;r.ellipse(x-2+i*2+Math.sin(q*7+i)*1.6,y-q*9,.6,.6,`rgba(255,196,92,${(1-q).toFixed(2)})`);}});
  const [lx,ly]=at(-3.4,5,3);r.lampLight?.(lx,ly,t);paneRight(r,8,1.6,3.4,3.4,3.4,glass);saddle(r,-10,8,-7.5,4.5,10,9,of(['#6d7b86','#7a7585','#86705a'],b),stone,true,1.6);
  const [cx,cy]=at(4.6,-2,17);r.poly([[cx-3.6,cy+2],[cx,cy+3.8],[cx,cy-9],[cx-3.6,cy-10.8]],'#97897a');r.poly([[cx,cy+3.8],[cx+3.6,cy+2],[cx+3.6,cy-10.8],[cx,cy-9]],'#7d7064');wisp(r,cx,cy-10,1.35);
  const [ax,ay]=at(2.4,9);r.rect(ax-1.8,ay-2.4,3.6,2.8,'#7a6142');r.poly([[ax-3.6,ay-4.6],[ax+3,ay-4.6],[ax+1.8,ay-2.6],[ax-1.6,ay-2.6]],'#55595c');r.poly([at(4.6,4.7,9),at(7.4,4.7,9),at(7.4,4.7,6),at(4.6,4.7,6)],'#d8b45c');
 }else if(shape==='keep'){
  // Somebody was expecting enemies, or at least visitors.
  const stone=of(['#b9b2a2','#c4b89f','#aaa89c'],a);walls(r,2,10.5,-6.5,6,8,wall);saddle(r,2,10.5,-6.5,6,8,7,roof,wall,true,.8);paneLeft(r,5.4,6,2.6,2.8,3,glass);
  walls(r,-8.5,3.5,-7,5.5,25,stone);for(let i=0;i<7;i++){const [x,y]=at(-7+cotHash(i,t.y)*9,5.5,3+i*3);r.ellipse(x,y,1.3,.8,tint(stone,.88));}doorLeft(r,-4,5.5,door);for(const h of [11,18]){paneLeft(r,-5.4,5.5,h,1.6,4,glass);paneLeft(r,-.6,5.5,h,1.6,4,glass);paneRight(r,3.5,.6,h,1.8,4,glass);}
  r.poly([at(-9.3,-7.8,25),at(4.3,-7.8,25),at(4.3,6.3,25),at(-9.3,6.3,25)],tint(stone,.9));
  if(b<.5){for(let i=0;i<4;i++){const u=-9.3+i*3.9;r.poly([at(u,6.3,24.4),at(u+2.1,6.3,24.4),at(u+2.1,6.3,28.6),at(u,6.3,28.6)],stone);const v=6.3-i*4;r.poly([at(4.3,v,24.4),at(4.3,v-2.1,24.4),at(4.3,v-2.1,28.6),at(4.3,v,28.6)],tint(stone,.82));}const [x,y]=at(-2.4,-1,26);r.line([[x,y],[x,y-13]],wood,1);r.live(()=>{const w=r.reduced?0:Math.sin(r.time*3+a*8)*1.2;r.poly([[x,y-13],[x+8,y-11.4+w],[x,y-8.6]],of(pal.tiles,c));});}
  else hipped(r,-8.5,3.5,-7,5.5,25,12,roof,1.4);
 }else if(shape==='row'){
  // Two houses that lean on each other after a long day.
  for(const [i,u0,u1] of [[0,-10.5,-.4],[1,-.4,10.5]]){const h=[17,21][(i+(a<.5?0:1))%2],paint=of(pal.plaster,cotHash(t.x*5+i,t.y*3-i)),beam=['#6f553c','#5f4c3c'][i],cap=of(pal.tiles,cotHash(t.y+i,t.x));walls(r,u0,u1,-6.5,6.8,h,paint);beams(r,'left',6.8,u0,u1,8,h,3,beam,i===0);if(i)beams(r,'right',u1,6.8,-6.5,8,h,3,beam);saddle(r,u0,u1,-6.5,6.8,h,11,cap,paint,false,.6);
   doorLeft(r,u0+(i?6.6:1.4),6.8,['#5f7a6c','#8a4f42'][i],2.6);paneLeft(r,u0+(i?1.6:5.4),6.8,2,3.4,3.8,glass);paneLeft(r,(u0+u1)/2-1.3,6.8,10.6,2.6,4,glass);paneLeft(r,(u0+u1)/2-1,7,h+2,2,2.8,glass);}
  for(const v of [3.4,-1.8])paneRight(r,10.5,v,10.8,2.6,4,glass);const [x,y]=at(6,-3,28);r.chimney(x,y+3);
 }
}
