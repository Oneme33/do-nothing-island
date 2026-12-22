// Fields that belong together: neighbouring plots share a crop, lose the road between them and follow the seasons.
const plotHash=(a,b)=>{const n=Math.sin(a*91.7+b*37.3)*24634.6345;return n-Math.floor(n);};
const blend=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
// Meadows come in blocks of two by two, so a herd has some room.
export const isPasture=t=>plotHash(Math.floor(t.x/2)*7+3,Math.floor(t.y/2)*11+5)<.34;
// Per crop: the soil and the rows in spring, summer and autumn.
const CROPS={
 wheat:{soil:['#a9b071','#cdb975','#c7b283'],row:['#94a75d','#dfcb82','#d6c294'],ear:['#a8b96d','#efdf9c',null]},
 cabbage:{soil:['#ab9a72','#a29a6b','#ab9a72'],row:['#a1ac72','#86a565','#97a56e'],ear:['#b2c184','#aac389','#b7be86']},
 rape:{soil:['#a4ae66','#b3b265','#b7a878'],row:['#cfc65f','#c2bd62','#c5b687'],ear:['#ecdc74','#d3cf78',null]},
 flax:{soil:['#a8a378','#a9a57c','#b3a37e'],row:['#a3ab7a','#a59cb9','#bfb08c'],ear:['#b8bd90','#bfb5d2',null]},
 beet:{soil:['#af9c75','#a39869','#a99670'],row:['#a5ab73','#7f9c5b','#8a9a62'],ear:['#b4bb85','#9bb274','#a5a96f']},
 fallow:{soil:['#b5a07a','#b09f74','#ae9973'],row:['#a48e69','#a3946b','#9d8762'],ear:[null,'#b9b983',null]}
};
const EARLY=['wheat','cabbage','wheat','fallow'],LATER=['wheat','rape','cabbage','wheat','flax','beet','fallow'];
export function cropOf(s,t){
 if(isPasture(t))return'pasture';
 const list=s.year<600?EARLY:LATER,x=Math.floor((t.x+s.seed%3)/3),y=Math.floor((t.y+s.seed%2)/2);
 return list[Math.floor(plotHash(x*5+s.seed%61,y*9)*list.length)];
}
// Crop, plus the sides where the same field simply goes on: up-left, up-right, down-right, down-left.
export function fieldOf(s,t){
 const crop=cropOf(s,t),on=(dx,dy)=>{const n=s.tile(t.x+dx,t.y+dy);return n?.building==='farm'&&n.kind==='land'&&!n.fire&&cropOf(s,n)===crop;};
 return{crop,sides:[on(-1,0),on(0,-1),on(1,0),on(0,1)]};
}
const EDGE=9.8,FULL=11.8;
const spot=(u,v,h=0)=>[u-v,(u+v)/2+1.4-h];
const reach=sides=>({u0:sides[0]?-FULL:-EDGE,v0:sides[1]?-FULL:-EDGE,u1:sides[2]?FULL:EDGE,v1:sides[3]?FULL:EDGE});
function strokes(r,parts,color,width){if(!parts.length)return;const c=r.ctx;c.beginPath();for(const [a,b] of parts){c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);}c.strokeStyle=color;c.lineWidth=width;c.lineCap='butt';c.stroke();}
const seasonal=(L,[spring,summer,autumn],winter)=>{let c=summer||spring||autumn;if(spring)c=blend(c,spring,Math.min(1,L.spring||0));if(autumn)c=blend(c,autumn,Math.min(1,L.autumn||0));return blend(c,winter,Math.min(1,L.winter||0)*.86);};
export function drawField(r,t,field,flowers=null){
 const crop=CROPS[field.crop]||CROPS.wheat,L=r.light||{},s=r.sim,{u0,u1,v0,v1}=reach(field.sides),along=plotHash(Math.floor((t.x+s.seed%3)/3)*3+1,Math.floor((t.y+s.seed%2)/2)*7+2)<.5;
 r.poly([spot(u0,v0),spot(u1,v0),spot(u1,v1),spot(u0,v1)],seasonal(L,crop.soil,'#e3e2d6'));
 // Rows continue exactly where the next plot begins.
 const rows=[],plants=[],a0=along?u0:v0,a1=along?u1:v1,b0=along?v0:u0,b1=along?v1:u1,place=(a,b,h)=>along?spot(a,b,h):spot(b,a,h),low=field.crop==='fallow',round=field.crop==='cabbage'||field.crop==='beet';
 for(let k=0;k<5;k++){
  const b=-9.2+k*4.6;if(b<b0+.8||b>b1-.8)continue;rows.push([place(a0+.5,b),place(a1-.5,b)]);
  if(!low)for(let i=0;i<6;i++){const a=-9.6+i*3.84+(k%2)*1.1;if(a<a0+.8||a>a1-.8)continue;const q=place(a,b);plants.push(round?[[q[0]-1.3,q[1]-1.4],[q[0]+1.3,q[1]-1.4]]:[[q[0],q[1]],[q[0]+.5,q[1]-3.6]]);}
 }
 strokes(r,rows,seasonal(L,crop.row,'#d3d0bf'),round?2:2.4);
 const show=(L.winter||0)<.6&&(crop.ear[2]||(L.autumn||0)<.55);if(show&&crop.ear[1])strokes(r,plants,seasonal(L,crop.ear,'#e3e2d6'),round?2.2:1.2);
 if(flowers)for(let k=0;k<5;k++)for(let i=0;i<4;i++){const a=-8+i*5.2,b=-9.2+k*4.6;if(b<b0+.8||b>b1-.8||a<a0+.8||a>a1-.8)continue;const [x,y]=place(a,b);r.line([[x,y],[x,y-3]],'#8aa35f',.8);r.ellipse(x,y-4,1.3,1.5,flowers[(k+2)%5]);}
 if(t.irrigated){const b=b1-1.2;r.line([place(a0+.6,b),place(a1-.6,b)],'#8eb5a7',1.8);}
 if(t.variant>.86){const [x,y]=spot(3,-2);r.line([[x,y],[x,y-11]],'#9b8760',1.1);r.line([[x-4.4,y-8.6],[x+4.4,y-8]],'#a18f62',1.6);r.poly([[x-2,y-8.6],[x+2,y-8.4],[x+2.4,y-3.4],[x-2.4,y-3.8]],'#b0785c');r.ellipse(x,y-11.4,1.7,1.7,'#e3cf9a');r.poly([[x-3,y-12.2],[x+3,y-12.2],[x,y-15.6]],'#8a6a4c');}
}
export function drawPasture(r,t,field){
 const L=r.light||{},{u0,u1,v0,v1}=reach(field.sides),grass=seasonal(L,['#a5c274','#9fbb73','#a9b06e'],'#e4e9e4');
 r.poly([spot(u0,v0),spot(u1,v0),spot(u1,v1),spot(u0,v1)],grass);
 const tufts=[];for(let i=0;i<7;i++){const [x,y]=spot((plotHash(i,t.x)-.5)*17,(plotHash(t.y,i)-.5)*17);tufts.push([[x,y],[x-1,y-2.4]],[[x+1,y],[x+1.6,y-2]]);}strokes(r,tufts,blend(grass,'#6d8a4c',.35),.8);
 // Only the back half of the fence here; the front half is drawn after the animals, so they stand inside it.
 pastureFence(r,field,0);
 if(t.variant>.45){const [x,y]=spot(5,-3);r.poly([[x-3,y],[x+3,y+3],[x+3,y+1.5],[x-3,y-1.5]],'#7f6a52');r.poly([[x-3,y-1.5],[x+3,y+1.5],[x+4,y+1],[x-2,y-2]],'#9fc4cf');}
}
// Fences stand on the outside of a meadow only: half 0 is the back, half 1 the front.
export function pastureFence(r,field,half){
 const {u0,u1,v0,v1}=reach(field.sides),sides=[[[u0,v1],[u0,v0]],[[u0,v0],[u1,v0]],[[u1,v0],[u1,v1]],[[u1,v1],[u0,v1]]],posts=[],top=[],low=[];
 for(let i=half*2;i<half*2+2;i++){if(field.sides[i])continue;const [p,q]=sides[i];
  for(let k=0;k<=4;k++){const f=k/4,[x,y]=spot(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f);posts.push([[x,y],[x,y-4]]);}
  top.push([spot(...p,3),spot(...q,3)]);low.push([spot(...p,1.6),spot(...q,1.6)]);}
 strokes(r,posts,'#8a6a4a',.9);strokes(r,top,'#a08260',.7);strokes(r,low,'#a08260',.6);
}
