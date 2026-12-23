// Late towns: a handful of home shapes, so that streets get their own character instead of one repeated gable.
// Shapes are pure decoration. They follow from the plot, the age and the view, and never change the rules.
const homeHash=(x,y=0)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
export const tint=(hex,f)=>'#'+[1,3,5].map(i=>Math.round(Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
const BRICK=['#c58a70','#b97c63','#cfa07c','#c9a98a','#b58d78'],PLASTER=['#efe6d2','#e8d9c2','#e6d3c6','#dde2d2','#eadfb9','#d9dfe0'];
const TILES=['#9c5a4c','#a8704f','#6f7c86','#7f8a62','#86705a','#946f62'],SLATE=['#6d7b86','#707f7c','#7a7585'];
const LOW={house:['low','twin','court','low','twin'],townhouse:['low','court','twin','court']};
const HOUSE_SHAPES={renaissance:['plain','plain','stepped','low','canal'],later:['plain','low','twin','stepped','court','corner','plain']};
const TOWN_SHAPES={renaissance:['plain','stepped','canal','stepped'],industrial:['stepped','canal','mansard','corner','plain','mansard'],later:['mansard','corner','roofgarden','stepped','canal','roofgarden','plain','court']};
// Straight towards the viewer from a mountain or the oldest tree, homes stay low, so the view stays open.
export function keepsView(s,t){
 for(let k=1;k<=4;k++)for(const [dx,dy] of [[k,k],[k,k-1],[k-1,k]]){const back=s.tile(t.x-dx,t.y-dy);if(back&&(k<=3&&back.landform&&back.landform!=='hill'||k<=2&&back.building==='original-tree'))return true;}
 return false;
}
export function homeShape(s,t){
 const kind=t.building;if(kind!=='house'&&kind!=='townhouse')return'plain';
 const age=t.material==='stone'&&s.year<120?'classical':t.architecture||s.age.id;if(['early','classical','medieval'].includes(age))return'plain';
 const own=homeHash(t.x*3+s.seed%89,t.y*7+1),spot=homeHash(t.x+s.seed%53,t.y*5-3);
 if(keepsView(s,t))return LOW[kind][Math.floor(own*LOW[kind].length)];
 const list=kind==='house'?HOUSE_SHAPES[age]||HOUSE_SHAPES.later:TOWN_SHAPES[age]||TOWN_SHAPES.later;
 // Half of the homes follow their neighbourhood, the others go their own way.
 const area=homeHash(Math.floor((t.x+s.seed%3)/3)*13+s.seed%71,Math.floor(t.y/3)*17);
 return list[Math.floor((spot<.5?area:own)*list.length)];
}
// Ground coordinates: u runs to the lower right, v to the lower left, h goes up.
export const at=(u,v,h=0)=>[u-v,(u+v)/2-h-2.5];
export function walls(r,u0,u1,v0,v1,h,left,right=tint(left,.84),from=0){
 r.poly([at(u0,v1,from),at(u1,v1,from),at(u1,v1,h),at(u0,v1,h)],left);
 r.poly([at(u1,v1,from),at(u1,v0,from),at(u1,v0,h),at(u1,v1,h)],right);
}
export const paneLeft=(r,u,v,h,w,tall,color)=>r.window([at(u,v,h),at(u+w,v,h),at(u+w,v,h+tall),at(u,v,h+tall)],color);
export const paneRight=(r,u,v,h,w,tall,color)=>r.window([at(u,v,h),at(u,v-w,h),at(u,v-w,h+tall),at(u,v,h+tall)],color);
export const doorLeft=(r,u,v,color,w=3)=>r.poly([at(u,v,0),at(u+w,v,0),at(u+w,v,5.6),at(u,v,5.6)],color);
// A saddle roof with its ridge along u (gable on the right) or along v (gable on the left).
export function saddle(r,u0,u1,v0,v1,h,rise,color,wall,alongU,over=1){
 if(alongU){
  const m=(v0+v1)/2,a=at(u0-over,m,h+rise),b=at(u1+over,m,h+rise);
  r.poly([at(u0-over,v0-over,h-.6),at(u1+over,v0-over,h-.6),b,a],tint(color,.82));
  if(wall)r.poly([at(u1,v1,h),at(u1,v0,h),at(u1,m,h+rise)],tint(wall,.84));
  const front=[at(u0-over,v1+over,h-.6),at(u1+over,v1+over,h-.6),b,a];r.poly(front,color);r.snow(front);r.line([a,b],tint(color,.74),.7);
 }else{
  const m=(u0+u1)/2,a=at(m,v0-over,h+rise),b=at(m,v1+over,h+rise);
  r.poly([at(u0-over,v0-over,h-.6),at(u0-over,v1+over,h-.6),b,a],tint(color,1.08));
  if(wall)r.poly([at(u0,v1,h),at(u1,v1,h),at(m,v1,h+rise)],wall);
  const front=[at(u1+over,v0-over,h-.6),at(u1+over,v1+over,h-.6),b,a];r.poly(front,tint(color,.88));r.snow(front,true);r.line([a,b],tint(color,.74),.7);
 }
}
export function hipped(r,u0,u1,v0,v1,h,rise,color,over=1.2){
 const inset=Math.min(u1-u0,v1-v0)/2,alongU=u1-u0>=v1-v0,m=(v0+v1)/2,n=(u0+u1)/2,a=alongU?at(u0+inset,m,h+rise):at(n,v0+inset,h+rise),b=alongU?at(u1-inset,m,h+rise):at(n,v1-inset,h+rise);
 const A=at(u0-over,v0-over,h-.6),B=at(u1+over,v0-over,h-.6),C=at(u1+over,v1+over,h-.6),D=at(u0-over,v1+over,h-.6);
 r.poly([A,B,C,D],tint(color,.8));
 const left=alongU?[D,C,b,a]:[D,C,b],right=alongU?[C,B,b]:[C,B,a,b];r.poly(left,color);r.poly(right,tint(color,.86));r.snow(left);r.snow(right,true);r.line([a,b],tint(color,.74),.7);
}
export const bush=(r,u,v,size=1,color='#86a062')=>{const [x,y]=at(u,v);r.ellipse(x,y-1.6*size,2.6*size,2.1*size,color);r.ellipse(x-.6*size,y-2.4*size,1.5*size,1.1*size,tint(color,1.12));};
export function drawHome(r,t,shape,look){
 const a=homeHash(t.x,t.y),b=homeHash(t.y+31,t.x-17),c=homeHash(t.x*3+7,t.y*5-2),tall=t.building==='townhouse',paint=look.palette,own=paint&&homeHash(t.x*11+3,t.y*13)<.72,tiles=own?paint.tiles:TILES,plasters=own?paint.plaster:PLASTER,bricks=own?paint.brick:BRICK,glass=own?paint.shutter[Math.floor(c*paint.shutter.length)]:look.shutter,roof=tiles[Math.floor(b*tiles.length)],plaster=plasters[Math.floor(a*plasters.length)],door=['#7a5a44','#5f7a6c','#8a4f42','#56697a'][Math.floor(c*4)];
 r.ellipse(5,4,19,6,'#58654413');
 if(shape==='stepped'){
  // A brick front with a stepped gable, whitestone on every step.
  const brick=bricks[Math.floor(a*bricks.length)],h=tall?25+Math.floor(c*3)*3:15,trim='#efe6d3',u0=-6.5,u1=6.5,v=8;
  walls(r,u0,u1,-7,v,h,brick);saddle(r,u0,u1,-7,v-1.4,h,12,roof,null,false,.4);
  const steps=[[6.5,3.2],[5,6.2],[3.4,9.2],[1.9,12.4]];let from=h;for(const [w,up] of steps){r.poly([at(-w,v,from),at(w,v,from),at(w,v,h+up),at(-w,v,h+up)],brick);r.poly([at(w,v,from),at(w,v-1.4,from),at(w,v-1.4,h+up),at(w,v,h+up)],tint(brick,.8));r.line([at(-w,v,h+up),at(w,v,h+up)],trim,1);from=h+up;}
  for(let y=8;y<h;y+=8.5)for(const u of [-4.6,-1.2,2.2]){if(y+5<h+2)paneLeft(r,u,v,y,2.4,4.6,glass);}
  paneLeft(r,-1.2,v,h+3,2.4,3.6,glass);for(let y=5;y<h;y+=8.5)for(const w of [4,-1])paneRight(r,u1,w,y,2.6,4.2,glass);
  r.line([at(u0,v,7),at(u1,v,7)],trim,.7);doorLeft(r,-4.8,v,door);
 }else if(shape==='canal'){
  // Three narrow houses that lean on each other, each with its own colour and top.
  const base=tall?23:13,v=7.5;
  for(let i=0;i<3;i++){
   const u0=-10+i*6.7,u1=u0+6.7,n=homeHash(t.x*5+i,t.y*3-i),wall=n<.5?bricks[Math.floor(n*2*bricks.length)]:plasters[Math.floor((n-.5)*2*plasters.length)],h=base+Math.floor(homeHash(t.x+i*3,t.y*7)*4)*2.4,cap=tiles[Math.floor(homeHash(t.y+i,t.x)*tiles.length)],top=Math.floor(homeHash(t.x*7,t.y+i*5)*3);
   walls(r,u0,u1,-6,v,h,wall);
   if(top===0){r.poly([at(u0,-6,h),at(u1,-6,h),at(u1,v,h),at(u0,v,h)],tint(cap,.95));r.poly([at(u0-.3,v+.4,h-.6),at(u1+.3,v+.4,h-.6),at(u1+.3,v+.4,h+1.8),at(u0-.3,v+.4,h+1.8)],'#efe8d8');}
   else{saddle(r,u0,u1,-6,v,h,top===1?8:6,cap,wall,false,.3);if(top===2){const m=(u0+u1)/2;r.poly([at(u0+.4,v+.2,h-.5),at(u1-.4,v+.2,h-.5),at(m+1.8,v+.2,h+4),at(m+1.6,v+.2,h+7.4),at(m-1.6,v+.2,h+7.4),at(m-1.8,v+.2,h+4)],wall);r.line([at(m-1.8,v+.2,h+7.6),at(m+1.8,v+.2,h+7.6)],'#efe8d8',1);}}
   for(let y=8;y+4<h;y+=7.6){paneLeft(r,u0+1.1,v,y,1.7,4.4,glass);paneLeft(r,u0+3.9,v,y,1.7,4.4,glass);}
   doorLeft(r,u0+(i%2?3.6:1),v,['#5f7a6c','#8a4f42','#56697a'][i],2);
  }
  for(const w of [4,-1])for(let y=6;y<base-3;y+=8)paneRight(r,10.1,w,y,2.2,4,glass);
 }else if(shape==='mansard'){
  // A stately block: pale walls, a cornice, and a steep slate roof with dormers.
  const h=tall?22:13,s=SLATE[Math.floor(b*SLATE.length)],w=8.5,k=6.4,up=8;
  walls(r,-w,w,-7,7.5,h,plaster);
  const eave=[at(-w-.8,8.3,h),at(w+.8,8.3,h),at(w+.8,-7.8,h)];r.poly([eave[0],eave[1],at(w+.8,8.3,h+1.6),at(-w-.8,8.3,h+1.6)],'#f3ecdc');r.poly([eave[1],eave[2],at(w+.8,-7.8,h+1.6),at(w+.8,8.3,h+1.6)],'#d5ccb8');
  const L=[at(-w-.4,8,h+1.6),at(w+.4,8,h+1.6),at(k,5.4,h+up),at(-k,5.4,h+up)],R=[at(w+.4,8,h+1.6),at(w+.4,-7.4,h+1.6),at(k,-5,h+up),at(k,5.4,h+up)];r.poly(L,s);r.poly(R,tint(s,.84));r.snow(L);r.snow(R,true);r.poly([at(-k,-5,h+up),at(k,-5,h+up),at(k,5.4,h+up),at(-k,5.4,h+up)],tint(s,1.16));
  for(const u of [-5,2.4]){r.poly([at(u-.5,7.6,h+2.2),at(u+3,7.6,h+2.2),at(u+3,7.6,h+6.4),at(u+1.25,7.6,h+7.8),at(u-.5,7.6,h+6.4)],'#f3ecdc');paneLeft(r,u+.2,7.6,h+2.6,2.1,3.2,glass);}
  for(let y=8;y+4<h;y+=7)for(const u of [-6.8,-2.8,1.2,5.2])paneLeft(r,u,7.5,y,1.8,4.6,glass);for(let y=1.6;y+4<h;y+=6.8)for(const v of [5,.6,-3.6])paneRight(r,w,v,y,1.9,4.2,glass);
  r.line([at(-w,7.5,7),at(w,7.5,7)],'#d8cdb6',.8);r.line([at(w,7.5,7),at(w,-7,7)],'#bfb5a0',.8);
  for(const u of [-6.8,1.2,5.2])paneLeft(r,u,7.5,1.6,2,4,glass);doorLeft(r,-2.8,7.5,door);const chimney=at(3.6,-3.4,h+up);r.chimney(chimney[0],chimney[1]+1);
 }else if(shape==='corner'){
  // A corner house: a round bay with its own pointed cap turns the street.
  const h=tall?22:13,q=5.2;walls(r,-7.5,7,-7.5,7,h,plaster);hipped(r,-7.5,7,-7.5,7,h,10,roof);
  for(let y=2.6;y+4<h;y+=7.4){for(const u of [-5.8,-2])paneLeft(r,u,7,y,2.2,4.4,glass);for(const v of [-1.8,-5.4].map(n=>n+3))paneRight(r,7,v-2.6,y,2.2,4.4,glass);}
  const [x,y]=at(6.2,6.2),H=h+3,side=tint(plaster,.88);r.ellipse(x,y,q,q/2,side);r.poly([[x-q,y],[x,y+q/2],[x,y-H+q/2],[x-q,y-H]],tint(plaster,1.03));r.poly([[x,y+q/2],[x+q,y],[x+q,y-H],[x,y-H+q/2]],side);r.ellipse(x,y+q/4,q*.72,q*.28,tint(plaster,.95));
  for(let k=8.5;k+4<H;k+=7.4){r.window([[x-3.7,y-k+.6],[x-1.7,y-k+1.4],[x-1.7,y-k-3],[x-3.7,y-k-3.8]],glass);r.window([[x+1.5,y-k+1.4],[x+3.5,y-k+.6],[x+3.5,y-k-3.8],[x+1.5,y-k-3]],glass);}
  r.poly([[x-1.7,y+2.2],[x+1.7,y+2.2],[x+1.7,y-4],[x-1.7,y-4]],door);
  r.poly([[x-q-1,y-H],[x,y-H+q/2+.6],[x,y-H-12]],tint(roof,1.1));r.poly([[x,y-H+q/2+.6],[x+q+1,y-H],[x,y-H-12]],tint(roof,.9));r.snow([[x-q-1,y-H],[x,y-H+q/2+.6],[x,y-H-12]]);r.snow([[x,y-H+q/2+.6],[x+q+1,y-H],[x,y-H-12]],true);r.ellipse(x,y-H-12.6,1,1,'#d8b45c');
 }else if(shape==='court'){
  // Two low wings around a shared green, with a small tree and a bench.
  const wall=c<.5?'#efe9da':plaster,h=8.5,green=(r.light?.winter||0)>.6?'#e6ebe4':'#a5bf7e';
  r.poly([at(-10,-10),at(10.5,-10),at(10.5,10.5),at(-10,10.5)],'#d9cda9');r.poly([at(-3.4,-3.4),at(9,-3.4),at(9,9),at(-3.4,9)],green);
  walls(r,-10,10.5,-10,-4,h,wall);for(const u of [-1.6,3.4,7.6])paneLeft(r,u,-4,2.8,2,3.4,glass);doorLeft(r,.9,-4,door,2);doorLeft(r,5.6,-4,'#5f7a6c',1.8);saddle(r,-10,10.5,-10,-4,h,6.5,roof,wall,true,.8);
  walls(r,-10,-4,-10,10.5,h,wall);for(const v of [8.6,4,-.4])paneRight(r,-4,v,2.8,2,3.4,glass);r.poly([at(-4,6.4),at(-4,4.8),at(-4,4.8,5.4),at(-4,6.4,5.4)],door);saddle(r,-10,-4,-10,10.5,h,6.5,roof,wall,false,.8);paneLeft(r,-8,10.5,3,2,3.4,glass);
  const [x,y]=at(3.4,2.4);r.line([[x,y],[x,y-7]],'#8d7a5a',1.4);r.ellipse(x,y-9.5,4.6,4.4,(r.light?.autumn||0)>.5?'#c99a55':'#8aa765');r.ellipse(x-1.2,y-11,2.6,2.2,'#a3ba7a');
  r.line([at(6.6,-.6,1.4),at(6.6,3.4,1.4)],'#94784f',1.3);bush(r,-1.6,7.4,.8);bush(r,7.6,7.6,.7,'#95ab6b');for(let i=0;i<4;i++){const [fx,fy]=at(-1.8+i*2.4,8.2);r.ellipse(fx,fy-1,.9,.8,['#d58f7a','#e2c26a','#c98fb0','#f1ead4'][i]);}
 }else if(shape==='twin'){
  // Two homes under one roof: one door each, and opinions about the paint.
  const other=plasters[Math.floor(c*plasters.length)],h=tall?17:11;walls(r,-10,10,-5.5,6,h,plaster);r.poly([at(0,6,0),at(10,6,0),at(10,6,h),at(0,6,h)],other);r.poly([at(10,6,0),at(10,-5.5,0),at(10,-5.5,h),at(10,6,h)],tint(other,.84));
  doorLeft(r,-3.6,6,door,2.4);doorLeft(r,1.4,6,['#c98f55','#5f7a6c','#8a4f42'][Math.floor(a*3)],2.4);
  for(let y=2.2;y+4<h+1;y+=7){paneLeft(r,-8.4,6,y,3,3.8,glass);paneLeft(r,5.6,6,y,3,3.8,glass);paneRight(r,10,2.2,y,3,3.6,glass);}
  if(tall)for(const u of [-3.6,1.4])paneLeft(r,u,6,9.2,2.4,3.8,glass);
  saddle(r,-10,10,-5.5,6,h,9.5,roof,other,true);for(const u of [-6,4.6]){const [x,y]=at(u,1.2,h+6.5);r.chimney(x,y+2,u<0);}bush(r,-7,8.4,.8);bush(r,8,8.2,.7,'#a3b06c');
 }else if(shape==='low'){
  // Long and low, a wide roof almost to the ground, and a garden with a hedge.
  const h=7,wide=tall?5.8:5.2;r.poly([at(-11,-8),at(11,-8),at(11,10.5),at(-11,10.5)],(r.light?.winter||0)>.6?'#e6ebe4':'#a9bf82');
  walls(r,-10,10,-wide-1,wide-1,h,plaster);paneLeft(r,-8,wide-1,2,3,3.4,glass);doorLeft(r,-3,wide-1,door,2.4);paneLeft(r,1.4,wide-1,1.8,5.4,3.6,glass);paneRight(r,10,1.6,2,3.4,3.4,glass);hipped(r,-10,10,-wide-1,wide-1,h,10,roof,1.8);
  const [cx,cy]=at(-3,-1,h+9);r.chimney(cx,cy+2);
  r.line([at(-11,10.3,1.4),at(-1.8,10.3,1.4)],'#7f9a5c',2.4);r.line([at(2.4,10.3,1.4),at(11,10.3,1.4)],'#7f9a5c',2.4);r.line([at(11,10.3,1.4),at(11,-4,1.4)],'#6f8a52',2.4);
  for(let i=0;i<5;i++){const [x,y]=at(-8.6+i*4.2,7.6);if(i===2)continue;r.line([[x,y],[x,y-3]],'#7b9354',.7);r.ellipse(x,y-3.6,1.1,1,['#e2c26a','#d58f7a','','#c98fb0','#f1ead4'][i]);}
 }else if(shape==='roofgarden'){
  // A flat roof that nobody left empty: plants, a parasol and somewhere to sit.
  const h=(tall?23:14)+Math.floor(c*2)*5,wall=['#eee8da','#dfe4da','#e9dccb','#d8dee0'][Math.floor(a*4)],trim=tint(wall,.72);walls(r,-8.5,8.5,-7,7.5,h,wall);
  for(let y=2.6;y+4.4<h;y+=7){paneLeft(r,-7,7.5,y,5.4,4.2,glass);if(y>4)paneLeft(r,1.2,7.5,y,5.6,4.2,glass);paneRight(r,8.5,5.6,y,4.4,4.2,glass);paneRight(r,8.5,-.6,y,4.4,4.2,glass);}
  for(let y=9.4;y+3<h;y+=7){r.poly([at(.8,9.4,y-.8),at(7.2,9.4,y-.8),at(7.2,9.4,y+1.8),at(.8,9.4,y+1.8)],trim);r.poly([at(7.2,9.4,y-.8),at(7.2,7.5,y-.8),at(7.2,7.5,y+1.8),at(7.2,9.4,y+1.8)],tint(trim,.86));for(const u of [2,4.2,6])if(homeHash(u*9+y,t.x+t.y)<.5){const [x,yy]=at(u,9.4,y+2);r.ellipse(x,yy,1.4,1,'#8aa765');}}
  doorLeft(r,2.4,7.5,door);
  r.poly([at(-8.5,-7,h),at(8.5,-7,h),at(8.5,7.5,h),at(-8.5,7.5,h)],'#cfc8b4');r.poly([at(-7,-5.6,h),at(7,-5.6,h),at(7,6,h),at(-7,6,h)],(r.light?.winter||0)>.6?'#e9eeea':'#a4bd7c');
  const roofAt=(u,v)=>{const [x,y]=at(u,v,h);return[x,y];};
  for(const [u,v,s] of [[-5,-3.6,1.1],[-1.4,-4.2,.9],[-5.2,2.6,.8]]){const [x,y]=roofAt(u,v);r.ellipse(x,y-2.4*s,3*s,2.6*s,'#7f9a5c');r.ellipse(x-.8*s,y-3.4*s,1.6*s,1.3*s,'#a0b775');}
  const [px,py]=roofAt(2.8,1.6),parasol=['#d58f7a','#e2c26a','#8fb0b8'][Math.floor(b*3)];if((r.light?.winter||0)<=.6){r.line([[px,py],[px,py-8]],'#9b8760',.8);r.poly([[px-5,py-6.6],[px,py-10],[px+5,py-6.6],[px,py-4.8]],parasol);r.poly([[px,py-10],[px+5,py-6.6],[px,py-4.8]],tint(parasol,.86));}
  r.poly([at(-8.5,7.5,h),at(8.5,7.5,h),at(8.5,7.5,h+1.6),at(-8.5,7.5,h+1.6)],tint(wall,1.03));r.poly([at(8.5,7.5,h),at(8.5,-7,h),at(8.5,-7,h+1.6),at(8.5,7.5,h+1.6)],tint(wall,.88));
 }
}
