// People you can tell apart from a distance: their own build, their own walk and something to carry.
// Everything is drawn facing right, at one size; the renderer makes it as large as the zoom needs.
import {weatherActive} from './weather.js';
const folkHash=(a,b)=>{const n=Math.sin(a*63.3+b*29.9)*31415.9;return n-Math.floor(n);};
const COATS=['#c8573f','#dba43a','#3f8290','#5a78b2','#8a5b95','#5f8c4c','#e08c50','#c96f8b','#4f5f80','#b9673c'];
const BRIGHT=['#e2674c','#f0be4b','#5aa0b4','#e58aa0','#86b35c'];
const SKINS=['#eccba6','#dcae84','#b98560','#8d5f40','#f2d8ba','#c99a72'],HAIRS=['#3d2f26','#6b4a2f','#c9a15a','#8a5a3c','#a5483c','#2b2b2b'],LEGS=['#5a6270','#6f5a44','#4f5a5e','#7a5648'];
const darker=(color,f=.8)=>'#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
// How somebody is built: length of the legs, width at the hips and chest, height of the shoulders, size of the head.
const BUILDS={
 tall:{leg:4.3,hip:1.4,chest:1.8,top:10.2,head:1.9,shade:3},
 slim:{leg:3.6,hip:1.5,chest:1.5,top:8.8,head:2,shade:3},
 round:{leg:2.2,hip:3.7,chest:3.7,top:8.4,head:2.1,shade:4.4},
 broad:{leg:3,hip:2,chest:3.6,top:9,head:2.1,shade:4},
 bent:{leg:2.7,hip:1.8,chest:1.9,top:7.2,head:2,bend:3,shade:3.6},
 small:{leg:1.9,hip:1.4,chest:1.4,top:5,head:2.3,shade:2.6}
};
// How somebody moves: steps per second, length of the step, spring, lean, roll of the hips, swing of the arms, and pace.
const GAITS={
 shuffle:{rate:3,stride:.9,bounce:.1,raise:.2,lean:.6,roll:0,arm:.5,pace:.55},
 hop:{rate:7.5,stride:1.1,bounce:3.6,raise:.3,lean:.2,roll:.05,arm:2.2,pace:1.05},
 rush:{rate:10.5,stride:3.3,bounce:.9,raise:1.5,lean:2.3,roll:0,arm:2.6,pace:1.5},
 stroll:{rate:3.7,stride:2.3,bounce:.5,raise:.5,lean:-.5,roll:.05,arm:.8,pace:.72},
 stride:{rate:5.4,stride:2.8,bounce:.6,raise:.8,lean:.4,roll:0,arm:1.6,pace:1},
 waddle:{rate:5.6,stride:1.6,bounce:.3,raise:.6,lean:0,roll:.15,arm:1,pace:.82},
 dance:{rate:6,stride:1.5,bounce:0,raise:1,lean:0,roll:0,arm:.6,pace:1},
 pulled:{rate:8,stride:2.5,bounce:.7,raise:1.1,lean:-1.8,roll:.03,arm:.4,pace:1.3}
};
export const paceOf=figure=>GAITS[figure?.gait]?.pace||1;
// Work decides what you carry, and mostly how you walk.
const TRADES=[
 [/akkerb|boer|tuin|molen|herder|imker/i,{kind:'hat',tool:'fork',head:'straw',build:'broad',gait:'stroll'}],
 [/vis|schipper|kapitein/i,{kind:'hat',tool:'rod',head:'oilskin',build:'broad',gait:'stroll'}],
 [/bak|kok/i,{kind:'basket',tool:'bread',head:'toque',build:'round',gait:'rush'}],
 [/koop|kaas|markt|winkel|kruiden/i,{kind:'basket',tool:'sack',head:'cap',build:'round',gait:'waddle'}],
 [/wever|ecoloog/i,{kind:'basket',tool:'basket',head:'',build:'slim',gait:'stride'}],
 [/timmer|bouwer|steenhouw|fabriek|elektric/i,{kind:'plain',tool:'plank',head:'cap',build:'broad',gait:'stride'}],
 [/onderwijz|biblio|kaarten|boekdruk|onderzoek|klokken|fotograaf|program/i,{kind:'plain',tool:'book',head:'tall',build:'tall',gait:'stride'}]
];
// Who somebody is does not change halfway down the street: it follows from the resident and the era.
export function figureOf(s,index,occupation=''){
 const life=Math.floor((s.year-1)/48),h=folkHash(index+s.seed%61,life),k=folkHash(index*3+1,life+s.seed%37),pick=(list,n)=>list[Math.floor(folkHash(index+n,life*3+n)*list.length)];
 const trade=TRADES.find(([work])=>work.test(occupation))?.[1]||{kind:'plain',tool:'',head:'',build:k<.5?'tall':'slim',gait:'stride'};
 const own=h<.12?{kind:'parent',build:k<.5?'slim':'tall',gait:'stroll'}:h<.24?{kind:'elder',build:'bent',gait:'shuffle'}:h<.35?{kind:'dog',build:k<.5?'tall':'round',gait:'pulled'}:h<.47?{kind:'child',build:'small',gait:'hop'}:trade;
 const skirt=k<.46&&own.build!=='broad'&&own.kind!=='child',coat=pick(COATS,7);
 return{tool:'',head:'',...own,skirt,coat,shade:darker(coat),small:pick(BRIGHT,11),skin:pick(SKINS,13),hair:own.kind==='elder'?'#f1eee6':pick(HAIRS,17),legs:pick(LEGS,19),long:skirt||k>.86,beard:own.build==='broad'&&k>.62,umbrella:folkHash(index,life+11)<.55,dog:['#8a6a4c','#efe8d8','#4a4542','#c98d4c'][Math.floor(k*4)]};
}
const era=y=>y<600?0:y<1750?1:y<1920?2:3;
// Two strokes in one go: cheaper than one after the other, and there are many legs on this island.
function pairOf(r,a,b,color,width){const c=r.ctx;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[2],a[3]);c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3]);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
// The bare figure at (0,0). Returns where the head, the hands and the shoulders ended up, so things can be held.
function drawBody(r,f,clock,moving,look={}){
 const b=BUILDS[f.build]||BUILDS.slim,g=GAITS[f.gait]||GAITS.stride,w=clock*g.rate,s=moving?Math.sin(w):0,q=moving?Math.cos(w):0;
 const hop=f.gait==='hop',lift=moving?(hop?Math.max(0,s):Math.abs(q))*g.bounce:r.reduced?0:(1+Math.sin(clock*1.7))*.12;
 const lean=(b.bend||0)+(moving?g.lean:0),color=look.coat||f.coat,shade=look.shade||f.shade,hip=-b.leg-lift,top=-b.top-lift,mid=(hip+top)/2;
 const step=hop?s*g.stride*.6:s*g.stride,air=hop?lift*.7:0;
 const lx=-step-.7,rx=step+.7,ly=-Math.max(0,-q)*(moving?g.raise:0)-air,ry=-Math.max(0,q)*(moving?g.raise:0)-air;
 pairOf(r,[lx>0?.7:-.7,hip+.4,lx,ly],[rx>0?.7:-.7,hip+.4,rx,ry],f.legs,1.5);pairOf(r,[lx-.2,ly,lx+1.1,ly],[rx-.2,ry,rx+1.1,ry],'#40392f',1.2);
 // Shoulders, with the far arm behind the body and the near one in front of it.
 const sx=lean,sy=top+1,swing=s*g.arm,arm=(dx,dy,c)=>r.line([[sx+dx*.3,sy],[lean*.5+dx,dy]],c,1.4);
 const stroll=f.gait==='stroll'&&!f.tool;if(look.cheer)r.line([[sx-.5,sy],[sx-3.8,sy-4.2-s*.9]],shade,1.4);else arm(stroll?-2.6:-swing-.9,hip-.3,shade);
 if(f.build==='round')r.ellipse(lean*.5,mid+.3,b.hip,(hip-top)/2+1.1,color);
 else r.poly([[-b.hip,hip+.6],[b.hip,hip+.6],[sx+b.chest,top+.6],[sx+b.chest*.6,top],[sx-b.chest*.6,top],[sx-b.chest,top+.6]],color);
 if(f.skirt){const sway=moving?-s*.7:0;r.poly([[lean*.3-b.hip,mid+.4],[lean*.3+b.hip,mid+.4],[b.hip+1.7+sway,-1.4-lift],[-b.hip-1.7+sway,-1.4-lift]],color);r.line([[-b.hip-1.5+sway,-1.7-lift],[b.hip+1.5+sway,-1.7-lift]],shade,.8);}
 if(look.apron)r.poly([[lean*.6+.2,top+1.8],[lean*.6+b.chest*.85,top+2.2],[b.hip*.95,hip+.6],[.1,hip+1]],'#faf6ea');
 const hx=lean*1.2+(b.bend?.8:0),hy=top-b.head*.82;
 // Hair first at the back, then the face, so you can see which way somebody looks.
 if(f.long)r.ellipse(hx-b.head*.55,hy+b.head*.45,b.head*.75,b.head*1.15,f.hair);
 r.ellipse(hx,hy,b.head,b.head*1.05,f.skin);r.poly([[hx-b.head*1.02,hy+b.head*.25],[hx-b.head*.9,hy-b.head*.75],[hx,hy-b.head*1.2],[hx+b.head*.85,hy-b.head*.72],[hx+b.head*.55,hy-b.head*.3],[hx-b.head*.35,hy-b.head*.35]],f.hair);
 if(f.beard)r.poly([[hx-.4,hy+.5],[hx+b.head*.95,hy+.3],[hx+b.head*.6,hy+b.head*1.35]],f.hair);
 return{hx,hy,head:b.head,sx,sy,hip,mid,lift,hand:(dx,dy)=>{r.line([[sx+.5,sy],[dx,dy]],shade,1.4);r.ellipse(dx,dy,.7,.7,f.skin);},free:()=>arm(swing+.9,hip-.3,shade),s,top};
}
function headwear(r,b,kind,year,winter,coat){
 const {hx,hy,head}=b,y=hy-head*.75,e=era(year);
 if(winter){r.ellipse(hx,y+.2,head*1.15,head*.85,'#c9584a');r.line([[hx-head,y+.7],[hx+head,y+.7]],'#f3eee2',1.1);r.ellipse(hx,y-head*.9,1,1,'#f6f1e6');return;}
 if(kind==='straw'){r.ellipse(hx,y+.5,head*2.5,head*.75,'#d9b765');r.ellipse(hx,y-.7,head*1.15,head*.95,'#ecd08c');r.line([[hx-head*1.05,y],[hx+head*1.05,y]],'#a5583f',.9);}
 else if(kind==='oilskin'){r.poly([[hx-head*2.1,y+1.9],[hx-head*.9,y-.9],[hx,y-head],[hx+head*.9,y-.7],[hx+head*1.4,y+.9]],'#efc13f');r.line([[hx-head*1.9,y+1.7],[hx+head*1.3,y+.8]],'#cf9d2c',.8);}
 else if(kind==='toque'){r.rect(hx-head*.8,y-1.6,head*1.6,2,'#fffdf5');r.ellipse(hx-.9,y-2.9,1.7,1.6,'#fffdf5');r.ellipse(hx+1,y-3,1.7,1.7,'#fffdf5');r.ellipse(hx,y-3.9,1.6,1.4,'#fffdf5');}
 else if(kind==='tall'&&e===2){r.rect(hx-head*.85,y-4.6,head*1.7,5,'#3f3d42');r.line([[hx-head*1.6,y+.4],[hx+head*1.6,y+.4]],'#3f3d42',1.2);r.line([[hx-head*.85,y-.8],[hx+head*.85,y-.8]],'#a9493e',.9);}
 else if(kind==='tall'&&e<2){r.poly([[hx-head*1.5,y+.6],[hx+head*1.5,y+.6],[hx+head*.7,y-1.5],[hx-head*.7,y-1.5]],'#574a68');}
 else if(kind==='cap'){r.ellipse(hx-.1,y+.1,head*1.1,head*.7,darker(coat,.7));r.line([[hx+head*.3,y+.6],[hx+head*1.7,y+.8]],darker(coat,.55),1.1);}
}
function smallDog(r,x,y,color,run){
 r.ellipse(x,y+.8,4.4,1.1,'#3d4a3a26');const wag=run*1.5,dark=darker(color);
 for(const [d,f] of [[-2.1,1],[-1.3,-1],[1.5,-1],[2.3,1]])r.line([[x+d,y-1.9],[x+d+run*1.3*f,y+.5]],dark,1);
 r.ellipse(x,y-2.9,3.5,1.8,color);r.ellipse(x+3.7,y-4.9,1.9,1.6,color);r.ellipse(x+5.4,y-4.4,1,.7,color);r.line([[x+2.9,y-5.9],[x+2.1,y-3.9]],dark,1.2);r.ellipse(x+6.1,y-4.7,.5,.4,'#2f2a27');r.line([[x-3.2,y-3.5],[x-5.4,y-6.3+wag]],color,1.2);
}
function umbrella(r,x,y,color){
 r.line([[x,y+9],[x,y-2]],'#6b5a4a',.9);r.poly([[x-8,y],[x-5.6,y-4.4],[x,y-6.4],[x+5.6,y-4.4],[x+8,y],[x+4,y-1.1],[x,y+.3],[x-4,y-1.1]],color);r.line([[x,y-6.2],[x,y-.2]],'#ffffff40',.7);
}
// What the trade needs. The near hand holds it, so it moves along with the step.
function carry(r,f,b,s,year){
 const {sx,sy,hip,mid,lift,hand}=b,bob=s*.4;
 if(f.tool==='fork'){r.line([[sx-5.5,sy-5.5+bob],[sx+4.6,hip+1.4+bob]],'#8a6a42',1.1);for(const d of [-1.3,0,1.3])r.line([[sx-5.5+d*.6,sy-5.5+bob-d*.6],[sx-8+d*.7,sy-7.6+bob-d*.9]],'#6c6f6c',.8);hand(sx+2.8,mid+1+bob);}
 else if(f.tool==='rod'){r.line([[sx+3.4,hip+bob],[sx-9.5,sy-9+bob]],'#7a5f3c',1);r.line([[sx-9.5,sy-9+bob],[sx-9.8+s*.7,sy-3]],'#f4f1e6',.5);r.ellipse(sx-9.8+s*.7,sy-1.6,1,2,'#8fb0b8');r.poly([[sx-10.6+s*.7,sy+1.4],[sx-9+s*.7,sy+1.4],[sx-9.8+s*.7,sy]],'#8fb0b8');hand(sx+2.4,mid+.6+bob);}
 else if(f.tool==='bread'){const x=sx+3.8,y=mid+1.6-lift*.2;for(const [d,c] of [[-1.6,'#d9a04e'],[0,'#e8b765'],[1.6,'#cf9443']])r.line([[x+d,y+.6],[x+d+1.4,y-6.4]],c,1.6);r.poly([[x-3.4,y-.6],[x+3.6,y-.6],[x+2.7,y+3],[x-2.6,y+3]],'#b0834a');r.line([[x-3.4,y-.5],[x+3.6,y-.5]],'#8f6636',.9);hand(x-1.4,y-.4);}
 else if(f.tool==='sack'){r.ellipse(sx-4.2,sy+1.6+bob,3.9,4.4,'#c9a66b');r.poly([[sx-3.6,sy-2.4+bob],[sx-1,sy-3.4+bob],[sx-1.6,sy-1+bob]],'#b08b52');r.line([[sx-1.4,sy-2+bob],[sx+2.2,sy+1.8]],'#8f7040',.9);hand(sx+2.2,sy+1.8);}
 else if(f.tool==='plank'){r.poly([[sx-10,sy-3.4+s],[sx+9.5,sy-1.6-s],[sx+9.5,sy-.2-s],[sx-10,sy-2+s]],'#d3a765');r.line([[sx-10,sy-2.1+s],[sx+9.5,sy-.3-s]],'#a67d42',.7);hand(sx+2.2,sy-.9);}
 else if(f.tool==='book'){const x=sx+3,y=mid+.2;if(era(year)===3){r.poly([[sx-4.6,sy],[sx-1.7,sy-.4],[sx-1.7,hip-.4],[sx-4.6,hip-1]],'#c9584a');r.line([[sx-1.7,sy],[sx+.8,mid]],'#8f3c34',.8);b.free();}else{for(const [i,c] of ['#a9493e','#e6d9b4','#4f7f8b'].entries())r.rect(x-1.4,y-1.6*i,4.2,1.4,c);hand(x-.6,y+1);}}
 else if(f.tool==='bucket'){const x=sx+3.8,y=hip+.6+bob*1.6;r.poly([[x-2.1,y-2.2],[x+2.1,y-2.2],[x+1.5,y+2],[x-1.5,y+2]],'#8a8f94');r.ellipse(x,y-2.2,2.1,.8,'#8fc3da');r.line([[x-2,y-2.2],[x,y-4.8],[x+2,y-2.2]],'#6c7175',.7);hand(x,y-4.8);}
 else if(f.tool==='basket'){const x=sx+3.6,y=hip-.4+bob;r.poly([[x-3.6,y-1.4],[x+3.6,y-1.4],[x+2.6,y+2.6],[x-2.6,y+2.6]],'#b98f56');r.ellipse(x-1.5,y-1.7,1.6,1.3,'#c9604c');r.ellipse(x+1.3,y-1.8,1.6,1.3,'#e0b85a');r.line([[x-3.2,y-1.4],[x,y-5.4],[x+3.2,y-1.4]],'#8f6a38',.9);hand(x,y-5.3);}
 else b.free();
}
export function drawFolk(r,x,y,index,figure,right=true,moving=true){
 const s=r.sim,c=r.ctx,winter=(r.light?.winter||0)>.6,wet=s.storm>0||['shower','thunder'].includes(weatherActive(s)),clock=(r.reduced?.3:r.activityTime)+index*1.7,shade=(BUILDS[figure.build]||BUILDS.slim).shade;
 r.lifesize(x,y,()=>{
  c.save();c.translate(x,y);if(!right)c.scale(-1,1);
  r.ellipse(.8,.7,shade,1.3,'#3d4a3a30');
  const gait=GAITS[figure.gait]||GAITS.stride,run=moving&&!r.reduced?Math.sin(clock*gait.rate):0;
  // A dog that knows the way, on a tight leash.
  if(figure.kind==='dog'){const trot=r.reduced?0:Math.sin(clock*(moving?15:2.5))*(moving?1:.15),dx=moving?13:8;smallDog(r,dx,1,figure.dog,trot);r.line(moving?[[2.6,-6.4],[dx+2.2,-3.4]]:[[2.2,-5.6],[5,-1.6],[dx+2.2,-3]],'#7a4a3a',.7);}
  if(figure.kind==='parent'){c.save();c.translate(-6.6,.8);c.scale(.92,.92);r.ellipse(.6,.6,2.4,1,'#3d4a3a26');const kid=drawBody(r,{...figure,build:'small',gait:'hop',skirt:false,long:false,beard:false,legs:'#5f6a70'},clock*.8+1,moving,{coat:figure.small,shade:darker(figure.small)});c.restore();r.line([[-1.2,-7.6],[-5.2,-4.4-kid.lift*.8]],figure.shade,1.2);}
  if(run&&gait.roll)c.rotate(run*gait.roll);
  const small=figure.kind==='child',body=drawBody(r,figure,clock,moving,{apron:figure.head==='toque',...(small?{coat:figure.small,shade:darker(figure.small)}:{})});
  if(winter)r.line([[body.sx-1.7,body.top+.2],[body.sx+1.7,body.top+.4],[body.sx+2.5,body.top+3.4]],'#e0a040',1.5);
  if(small){
   // A balloon once balloons exist, and a hoop to roll before that.
   if(s.year>=1850&&!wet){const sway=r.reduced?0:Math.sin(r.time*1.3+index)*1.6-(r.wind?.push||0)*5,top=body.top-13;r.line([[body.sx+2.4,body.sy-.4],[body.sx+2.8+sway*.6,top+6],[body.sx+3+sway,top+3.4]],'#8b8577',.5);r.ellipse(body.sx+3+sway,top,3.2,3.9,['#e0584a','#f0be4b','#6fb0cf'][index%3]);r.ellipse(body.sx+2+sway,top-1.4,.9,1.3,'#ffffff99');body.hand(body.sx+2.4,body.sy-.4);}
   else{const q=6.4;c.beginPath();c.ellipse(q,-3.6,3.7,3.7,0,0,Math.PI*2);c.strokeStyle='#96693a';c.lineWidth=1.2;c.stroke();const spin=moving?clock*7:0;r.line([[q,-3.6],[q+Math.cos(spin)*3.4,-3.6+Math.sin(spin)*3.4]],'#96693a66',.6);r.line([[body.sx+1.6,body.mid],[q-1.6,-5.6]],'#7a5432',.8);body.hand(body.sx+1.6,body.mid);}
  }else if(figure.kind==='elder'){const q=r.reduced?0:moving?Math.sin(clock*GAITS.shuffle.rate)*1.3:0;body.hand(5.4,body.mid+.8);r.line([[5.4,body.mid+.6],[6.4+q,.6]],'#6f4f30',1.2);r.line([[5.4,body.mid+.6],[4.2,body.mid]],'#6f4f30',1.2);}
  else if(figure.kind==='dog')body.hand(2.6,moving?-6.4:-5.6);
  else if(!moving&&!r.reduced&&Math.sin(clock*.55)>.72){const wave=Math.sin(clock*9)*1.2;body.hand(body.sx+3.8+wave,body.sy-5);}
  else if(wet&&figure.umbrella&&figure.tool!=='plank')body.hand(body.sx+2.6,body.sy+2.4);
  else carry(r,figure,body,run,s.year);
  const loose=r.wind?.hat===index;if(figure.head||winter&&index%2===0)if(!loose)headwear(r,body,figure.head,s.year,winter,figure.coat);
  if(wet&&figure.umbrella&&!small)umbrella(r,body.sx+2.6,body.hy-2.4,['#c9584a','#4f7f9b','#dba43a','#5f8c4c'][index%4]);
  c.restore();
 });
}
// A company of people for one occasion: no two neighbours share a build, a coat or a way of moving, and all of them
// stay who they are for as long as it lasts.
const COMPANY=[
 {kind:'child',build:'small',gait:'hop'},{kind:'hat',build:'broad',gait:'stroll',head:'straw',beard:true},{kind:'plain',build:'slim',gait:'stride',skirt:true,long:true},{kind:'hat',build:'tall',gait:'stride',head:'tall'},
 {kind:'basket',build:'round',gait:'waddle',head:'toque'},{kind:'elder',build:'bent',gait:'shuffle',hair:'#f1eee6'},{kind:'plain',build:'tall',gait:'stride',skirt:true,long:true},{kind:'plain',build:'round',gait:'waddle',head:'cap',beard:true},
 {kind:'child',build:'small',gait:'hop',long:true},{kind:'hat',build:'broad',gait:'stroll',head:'oilskin'}
];
const companies=new Map();
export function companyOf(s,since,size=8){
 const key=`${s.seed}:${since}`;let list=companies.get(key);
 if(!list){
  const start=Math.floor(folkHash(s.seed%89,since%97)*10),n=k=>folkHash(start*7+k,since%53+3);
  list=COMPANY.map((_,i)=>{const own=COMPANY[(start+i*3)%10],coat=COATS[(start+i*7)%10];return{tool:'',head:'',skirt:false,long:false,beard:false,hair:HAIRS[Math.floor(n(i+30)*HAIRS.length)],...own,coat:own.kind==='child'?BRIGHT[i%5]:coat,shade:darker(own.kind==='child'?BRIGHT[i%5]:coat),small:BRIGHT[(i+2)%5],skin:SKINS[(start+i*5)%6],legs:LEGS[(start+i)%4],umbrella:false,dog:'#8a6a4c'};});
  if(companies.size>24)companies.clear();companies.set(key,list);
 }
 return list.slice(0,size);
}
// Everybody dances the way they walk: the children jump, the baker rolls from side to side and grandpa swings his cane.
const DANCES={small:{rate:8.4,bounce:4.2,roll:.06},broad:{rate:4.2,bounce:1.1,roll:.13},slim:{rate:6.3,bounce:2.2,roll:.1},tall:{rate:5.2,bounce:1.6,roll:.16},round:{rate:4.6,bounce:.9,roll:.24},bent:{rate:3.4,bounce:.4,roll:.09}};
export function drawDancer(r,x,y,index,figure,right=true){
 const c=r.ctx,own=DANCES[figure.build]||DANCES.slim,clock=(r.reduced?.4:r.activityTime)+index*1.3,winter=(r.light?.winter||0)>.6,beat=Math.sin(clock*own.rate);
 r.lifesize(x,y,()=>{
  c.save();c.translate(x,y);if(!right)c.scale(-1,1);r.ellipse(.6,.7,(BUILDS[figure.build]||BUILDS.slim).shade,1.2,'#3d4a3a30');
  const hop=figure.gait==='hop'?Math.max(0,beat)*own.bounce:Math.abs(beat)*own.bounce;c.translate(0,-hop);c.rotate(beat*own.roll);
  const body=drawBody(r,{...figure,gait:'dance'},clock*own.rate/GAITS.dance.rate,!r.reduced,{cheer:figure.build!=='bent',apron:figure.head==='toque'});
  if(figure.build==='bent'){const tip=[body.sx+7.4,body.sy-7+beat*1.6];body.hand(body.sx+3.6,body.sy-2.6+beat*.8);r.line([[body.sx+3,body.sy-1.4+beat*.6],tip],'#6f4f30',1.2);r.line([tip,[tip[0]-1.6,tip[1]-.8]],'#6f4f30',1.2);}
  else body.hand(body.sx+3.8,body.sy-4.4+beat*1.1);
  if(winter)r.line([[body.sx-1.7,body.top+.2],[body.sx+1.7,body.top+.4],[body.sx+2.5,body.top+3.4]],'#e0a040',1.5);
  if(figure.head||winter&&index%2===0)headwear(r,body,figure.head,r.sim.year,winter,figure.coat);
  c.restore();
 });
}
// The hat that somebody just lost, in the air.
export function drawLooseHat(r,figure,x,y,turn){const c=r.ctx;r.lifesize(x,y,()=>{c.save();c.translate(x,y);c.rotate(turn);headwear(r,{hx:0,hy:1.6,head:2.1},figure.head,r.sim.year,(r.light?.winter||0)>.6,figure.coat);c.restore();});}
