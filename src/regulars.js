// Eight familiar faces. They return every century, always as the child of the child of the last one, and always with the same habit.
import {drawFolk} from './people.js';
import {inSight} from './wind.js';
import {between} from './stages.js';
const regHash=(a,b=0)=>{const n=Math.sin(a*91.3+b*17.7)*27183.1;return n-Math.floor(n);};
const faceOf=(o)=>({tool:'',head:'',skirt:false,long:false,beard:false,kind:'plain',build:'slim',gait:'stride',skin:'#eccba6',hair:'#6b4a2f',legs:'#5a6270',small:'#e2674c',umbrella:false,dog:'#8a6a4c',shade:'#444444',coat:'#888888',...o});
export const REGULARS=[
 {id:'post',from:240,walks:true,title:'De postbode',names:['Joost','Neel','Teun','Saar'],line:'Altijd te laat, en altijd met een goed verhaal.',figure:faceOf({coat:'#2f62a8',shade:'#244c85',gait:'rush',head:'cap',hair:'#c9a15a'}),thoughts:['Deze brief is van vorig jaar. Hij is er in elk geval bijna.','Ik ben niet te laat. De brief was te vroeg.','Eentje kwijt. Dat was vast reclame.'],hint:'Wie rent er altijd, en komt toch nooit op tijd?'},
 {id:'goose',from:40,walks:true,title:'De vrouw met de gans',names:['Griet','Marie','Fenna','Bo'],line:'De gans loopt voorop. De gans beslist.',figure:faceOf({coat:'#c8503f',shade:'#a03f32',build:'round',gait:'waddle',skirt:true,long:true,head:'straw'}),thoughts:['Ik ga waar de gans gaat. Dat scheelt nadenken.','Hij heet Gijs. Ze heten allemaal Gijs.','De gans mag de bakker niet. Ik mag de gans.'],hint:'Iemand wordt hier al eeuwen uitgelaten door een vogel.'},
 {id:'mayor',from:150,walks:true,title:'De burgemeester',names:['Hendrik','Agnes','Floris','Wilma'],line:'De ketting is elk jaar iets groter dan het eiland nodig heeft.',figure:faceOf({coat:'#3a3550',shade:'#29263a',build:'round',gait:'stroll',head:'tall',beard:true,hair:'#f1eee6'}),thoughts:['Ik open vandaag iets. Desnoods een deur.','De ketting is zwaar. Het ambt ook, zeg ik dan.','Ik zwaai naar iedereen. Soms zwaait er iemand terug.'],hint:'De ketting hoor je al van ver.'},
 {id:'inventor',from:420,walks:true,title:'De uitvinder',names:['Balthasar','Ida','Quirijn','Tess'],line:'Er komt rook uit de hoed. Dat hoort zo, zegt de uitvinder.',figure:faceOf({coat:'#f4f0e2',shade:'#cfc9b4',build:'tall',gait:'stride',hair:'#a5483c',legs:'#5b4a3c'}),thoughts:['Het werkt bijna. Dat doet het al dertig jaar.','Die knal was gepland. Later dan nu, maar gepland.','Ik heb iets uitgevonden. Nu nog waarvoor.'],hint:'Let op rook waar geen schoorsteen is.'},
 {id:'cats',from:90,walks:true,title:'De kattenoma',names:['Mien','Truus','Aaltje','Coba'],line:'Vier katten. Vroeger waren het er minder, zegt ze. Dat is niet waar.',figure:faceOf({coat:'#8a5b95',shade:'#6b4674',build:'bent',gait:'shuffle',kind:'elder',skirt:true,hair:'#f1eee6'}),thoughts:['Ze lopen niet achter mij aan. Ze moeten toevallig ook deze kant op.','Eén kat is van mij. Welke, dat weet alleen de kat.','Ik haal vis. Voor mezelf, zeg ik altijd.'],hint:'Een heel klein optochtje met staarten.'},
 {id:'watch',from:310,walks:true,title:'De nachtwacht',names:['Gerrit','Barend','Loes','Dirk'],line:'Slaapt overdag op het bankje, en loopt ’s nachts rond om te fluisteren dat alles goed is.',figure:faceOf({coat:'#3f5168',shade:'#2f3d4f',build:'broad',gait:'stroll',head:'tall',beard:true}),thoughts:['Alles is rustig. Ik ook, bijna.','Tien uur en alles wel. Elf uur ook, denk ik.','Ik hoor iets. O. Dat was ik.'],hint:'Als het donker is, loopt er nog één lamp rond.'},
 {id:'fisher',from:30,walks:false,title:'De visser die nooit iets vangt',names:['Krelis','Jet','Siem','Aagje'],line:'De vissen springen er lachend omheen.',figure:faceOf({coat:'#e0a83a',shade:'#b98527',build:'broad',gait:'stroll',head:'oilskin',beard:true}),thoughts:['Ik heb beet. O nee, dat is een laars.'],hint:'Aan het water zit iemand met heel veel geduld.'},
 {id:'painter',from:500,walks:false,title:'De schilder',names:['Vincent','Judith','Piet','Roos'],line:'Schildert elke dag de zee. Die is nog nooit blauw genoeg.',figure:faceOf({coat:'#4f7fae',shade:'#3d648a',build:'slim',gait:'stride',hair:'#2b2b2b'}),thoughts:['Nog één keer blauw. Daarna zie ik wel.'],hint:'Iemand heeft altijd blauwe vingers.'}
];
export const REGULAR_INDEX=400;
export const REGULAR_CATALOG=REGULARS.map(({id,title,line,hint})=>({id:`face:${id}`,group:'faces',title,description:line,hint}));
export const regularAt=index=>REGULARS[index-REGULAR_INDEX]||null;
// The how manieth of the family is on duty now.
export function regularPerson(s,def){const nth=1+Math.max(0,Math.floor((s.year-def.from)/55));return{index:REGULAR_INDEX+REGULARS.indexOf(def),name:def.names[(nth+s.seed%4)%4],lastName:'',occupation:def.title,quirk:def.line.replace(/\.$/,''),nth,bond:`Al de ${nth}e op rij.`};}
const plainShore=t=>!t.landform&&!t.buildSite&&!t.reservedFor&&!t.river&&(!t.building||t.building==='beach');
// Two of them have a regular spot at the water; they only move when somebody builds on it.
function regularSpotsOf(r){
 const s=r.sim,key=`${s.land.length}|${s.year>>3}`;if(r.regularSpots?.sim===s&&r.regularSpots.key===key)return r.regularSpots;
 const open=n=>!n||n.kind==='water'&&!n.building,old=r.regularSpots?.sim===s?r.regularSpots:{},list=s.land.filter(t=>plainShore(t)&&[[1,0],[0,1]].some(([x,y])=>open(s.tile(t.x+x,t.y+y)))),busy=new Set((r.flair?.list||[]).filter(e=>e.kind==='quay').map(e=>`${e.t.x},${e.t.y}`));
 const pick=(salt,was,not)=>was&&list.includes(was)?was:list.filter(t=>t!==not&&!busy.has(`${t.x},${t.y}`)).sort((a,b)=>regHash(a.x*3+salt,a.y+s.seed%29)-regHash(b.x*3+salt,b.y+s.seed%29))[0]||null;
 const fisher=pick(1,old.fisher),painter=pick(2,old.painter,fisher),bench=s.buildings.find(t=>t.building==='town-square')||s.tile(0,2);
 return r.regularSpots={sim:s,key,fisher,painter,bench};
}
const larger=(r,x,y,draw)=>{const c=r.ctx;c.save();c.translate(x,y);c.scale(1.2,1.2);c.translate(-x,-y);draw();c.restore();};
function leadGoose(r,x,y,right,step){const d=right?1:-1;r.ellipse(x+.6,y+.8,3.8,1.3,'#3d4a3a26');r.line([[x-.8,y-1.4],[x-.8-step,y+.9]],'#e08b3e',.9);r.line([[x+.9,y-1.4],[x+.9+step,y+.9]],'#e08b3e',.9);r.ellipse(x,y-3,3.9,2.4,'#fbfaf2');r.poly([[x-d*2.8,y-4],[x-d*6,y-5.2],[x-d*2.8,y-2.2]],'#e9e6d8');r.line([[x+d*2.6,y-3.6],[x+d*3.6,y-8.8]],'#fbfaf2',1.8);r.ellipse(x+d*4,y-9.2,1.5,1.3,'#fbfaf2');r.poly([[x+d*5,y-9.8],[x+d*7.6,y-8.9],[x+d*5,y-8.4]],'#e08b3e');r.line([[x+d*2.8,y-5.4],[x+d*4,y-5.6]],'#c8503f',1.2);}
function trailCat(r,x,y,right,color,step){const d=right?1:-1;r.ellipse(x,y+.5,3,.9,'#3d4a3a22');for(const [q,f] of [[-1.8,1],[1.6,-1]])r.line([[x+q,y-1.6],[x+q+step*f,y+.4]],color,.9);r.ellipse(x,y-2.4,2.9,1.5,color);r.ellipse(x+d*3,y-4,1.6,1.5,color);r.poly([[x+d*2.2,y-4.8],[x+d*2.2,y-6.4],[x+d*3,y-5.3]],color);r.poly([[x+d*3.4,y-5.3],[x+d*4.2,y-6.4],[x+d*4.2,y-4.6]],color);r.line([[x-d*2.6,y-2.8],[x-d*4.4,y-6-step*.6]],color,1);}
// What makes them who they are, drawn around the figure. `right` is where they are going.
const HABITS_OF={
 post(r,x,y,right,t,walk){const d=right?1:-1;r.lifesize(x,y,()=>{r.poly([[x-d*1,y-6.6],[x-d*5.4,y-6],[x-d*5,y-1.6],[x-d*.8,y-2.4]],'#b0834a');r.line([[x-d*4,y-6.2],[x+d*1.6,y-9.4]],'#8a6237',.9);});if(walk)for(let i=0;i<3;i++){const f=(t*.5+i/3)%1;r.enqueueActor(y+2,()=>{const X=x-d*(8+f*24),Y=y-13+f*13+Math.sin(f*9+i)*2,tilt=Math.sin(f*8+i)*1.6;r.poly([[X-3,Y-1.6+tilt],[X+3,Y-1.6-tilt],[X+3,Y+2-tilt],[X-3,Y+2+tilt]],`rgba(255,253,244,${(1-f*f).toFixed(3)})`);r.line([[X-3,Y-1.6+tilt],[X,Y+.6],[X+3,Y-1.6-tilt]],`rgba(150,120,90,${(1-f*f).toFixed(3)})`,.5);});}},
 mayor(r,x,y,right){const d=right?1:-1;r.lifesize(x,y,()=>{r.line([[x-2.6,y-8],[x-1.4,y-4.4],[x+d*.8,y-3.4],[x+2.4,y-5],[x+2.8,y-8]],'#e8b93c',1.7);r.ellipse(x+d*.8,y-2.8,2.3,2.3,'#e8b93c');r.ellipse(x+d*.8,y-2.8,1.1,1.1,'#fbe9a8');});},
 inventor(r,x,y,right,t){r.lifesize(x,y,()=>{r.rect(x-2.4,y-19.4,4.8,5,'#5b4a3c');r.rect(x-3.8,y-15,7.6,1.4,'#5b4a3c');r.ellipse(x+(right?1:-1)*1.3,y-13.2,1.3,1.3,'#8fc3da');});const bang=(t*.11)%1;for(let k=0;k<4;k++){const f=(t*.45+k/4)%1;r.ellipse(x+Math.sin(f*6+k)*3-(r.wind?.push||0)*8*f,y-28-f*19,2+f*4,1.6+f*3,`rgba(120,112,116,${((1-f)*.6).toFixed(3)})`);}if(!r.reduced&&bang<.07){const q=bang/.07;for(let k=0;k<8;k++){const a=k/8*Math.PI*2;r.line([[x+Math.cos(a)*(4+q*6),y-30+Math.sin(a)*(3+q*5)],[x+Math.cos(a)*(7+q*10),y-30+Math.sin(a)*(5+q*8)]],`rgba(240,176,64,${(1-q).toFixed(3)})`,1.6);}}},
 watch(r,x,y,right){const d=right?1:-1;r.lifesize(x,y,()=>{r.line([[x+d*2,y-6],[x+d*5.4,y-8]],'#2f3d4f',1.3);r.line([[x+d*5.4,y-8],[x+d*5.4,y-5.6]],'#5a4a3a',.8);r.rect(x+d*5.4-1.5,y-5.6,3,3.6,'#ffdf8e');r.line([[x-d*3,y+.6],[x-d*4,y-15]],'#6e5a44',1);r.poly([[x-d*4-1.6,y-15],[x-d*4,y-19],[x-d*4+1.6,y-15]],'#b8bcc0');});if((r.light?.darkness||0)>.2){r.ellipse(x+d*7,y-5,15,9,'rgba(255,224,146,.2)');r.lampLight?.(x+d*7,y-5);}}
};
const CAT_COATS=['#3e3a38','#e0a15c','#f4f1e8','#8f8a80'];
// Keeps a short trail of where somebody walked, for whoever comes after.
function trailOf(r,id,x,y){const all=r.regularTrail??=new Map();let list=all.get(id);if(!list||Math.hypot((list[0]?.x??x)-x,(list[0]?.y??y)-y)>40)all.set(id,list=[]);if(!list.length||Math.hypot(list[0].x-x,list[0].y-y)>.8)list.unshift({x,y});if(list.length>90)list.length=90;return list;}
const napBench=(r,x,y)=>{r.poly([[x-10,y-1],[x+3,y+5.4],[x+6.4,y+3.6],[x-6.6,y-2.8]],'#b98f56');r.poly([[x-6.6,y-2.8],[x+6.4,y+3.6],[x+6.4,y-1],[x-6.6,y-7.4]],'#a9824f');for(const [a,b] of [[-9,0],[3,5.6]])r.line([[x+a,y+b],[x+a,y+b+3]],'#7d6a50',1.2);};
export function drawRegulars(r){
 const s=r.sim;if(s.ending)return;const t=r.reduced?1:r.time,dark=r.light?.darkness||0,place=regularSpotsOf(r),seen=r.regularSeen=new Map();
 REGULARS.forEach((def,i)=>{
  if(s.year<def.from)return;const index=REGULAR_INDEX+i;
  if(!def.walks){
   const tile=place[def.id];if(!tile||s.storm>0||dark>.6)return;const p=r.p(tile.x,tile.y),sea=[[1,0],[0,1]].find(([x,y])=>s.tile(tile.x+x,tile.y+y)?.kind!=='land'),d=sea[0]?1:-1,x=p.x+d*7,y=p.y+4;if(r.origin&&!inSight(r,p))return;
   seen.set(def.id,{x,y});r.enqueueActor(y+4,()=>larger(r,x,y,()=>def.id==='fisher'?drawFisher(r,x,y,d,t,def):drawPainter(r,x,y,d,t,def)));return;
  }
  // The night watch sleeps by day, on the bench in the square, where everybody can see it.
  if(def.id==='watch'&&dark<.32){
   if(!place.bench||s.storm>0)return;const p=r.p(place.bench.x,place.bench.y),x=p.x-26,y=p.y+3;seen.set(def.id,{x,y});
   r.enqueueActor(y+6,()=>larger(r,x,y,()=>{napBench(r,x,y);r.lifesize(x-2,y-2,()=>{const X=x-2,Y=y-2;r.line([[X-4.4,Y-3],[X+4.6,Y+1.4]],def.figure.coat,4.6);r.ellipse(X-6,Y-4.6,2.1,2.1,def.figure.skin);r.ellipse(X-6.4,Y-5.6,2.4,1.4,'#574a68');});const c=r.ctx;for(let k=0;k<2;k++){const f=(t*.2+k/2)%1;c.save();c.globalAlpha*=(1-f)*.9;c.fillStyle='#4a5f66';c.font=`italic ${(6+f*4).toFixed(1)}px Georgia, serif`;c.fillText('z',x-8-f*5,y-14-f*13);c.restore();}}));return;
  }
  const p=r.sampleWalker(index);if(!p||p.stage==='inside'||!Number.isFinite(p.x)||r.origin&&!inSight(r,p))return;
  const right=r.facing(index,p),walk=p.stage!=='visiting'&&!r.reduced,c=r.ctx,x=p.x,y=p.y,step=walk?Math.sin(t*9)*.9:0;seen.set(def.id,{x,y,index});
  r.enqueueActor(y+3.2,()=>{c.save();c.globalAlpha*=p.alpha;larger(r,x,y,()=>{drawFolk(r,x,y,index,def.figure,right,walk);HABITS_OF[def.id]?.(r,x,y,right,t,walk);});c.restore();});
  if(def.id==='goose'){const ahead=(right?1:-1)*17;r.enqueueActor(y+5,()=>{c.save();c.globalAlpha*=p.alpha;const X=x+ahead,Y=y+(p.b&&p.a?Math.abs(ahead)*.5*Math.sign((p.b.x+p.b.y)-(p.a.x+p.a.y)||1)*(p.t!=null?1:0)*.6:0);leadGoose(r,X,Y,right,step);r.line([[X-(right?1:-1)*1,Y-5],[x+(right?1:-1)*3,y-8]],'#c8503f',.6);c.restore();});}
  if(def.id==='cats'){const trail=trailOf(r,def.id,x,y);CAT_COATS.forEach((color,k)=>{const q=trail[Math.min(trail.length-1,14+k*11)]||{x:x-(right?1:-1)*(11+k*8),y};r.enqueueActor(q.y+2,()=>{c.save();c.globalAlpha*=p.alpha;trailCat(r,q.x,q.y+(k%2?1.4:-1),right,color,walk?Math.sin(t*10+k)*1:0);c.restore();});});}
 });
}
function drawFisher(r,x,y,d,t,def){
 // Every now and then a pull on the line. A boot, a pan, somebody's hat. The fish jump right beside it.
 const cycle=(t%17)/17,pull=r.reduced?0:between(.6,.7,cycle)*(1-between(.92,1,cycle)),catchOf=Math.floor(t/17)%3;
 r.poly([[x-d*6,y-3.4],[x,y-.6],[x+d*1,y-2],[x-d*5,y-4.8]],'#b98f56');for(const q of [-5,-.6])r.line([[x+d*q,y-2.6],[x+d*q,y+1.4]],'#7d6a50',1.1);
 drawFolk(r,x-d*2,y-1.6,406,def.figure,d>0,false);const tip=[x+d*22,y-17-pull*8],end=[x+d*24,y+11-pull*20];
 r.line([[x+d*2,y-8],tip],'#7a5f3c',1.3);r.line([tip,end],'#fbf8ee',.6);
 if(pull>.05){const [X,Y]=end;if(catchOf===0){r.poly([[X-2.4,Y],[X+1.6,Y],[X+1.6,Y+5],[X+5,Y+7],[X+5,Y+8.6],[X-2.4,Y+8.6]],'#6d5640');}else if(catchOf===1){r.ellipse(X,Y+5,4.4,3.4,'#6f767a');r.line([[X+4,Y+4],[X+10,Y+1]],'#6f767a',1.4);}else{r.poly([[X-5,Y+5],[X+5,Y+5],[X+2.6,Y+3.6],[X+2.2,Y],[X-2.2,Y],[X-2.6,Y+3.6]],'#c9584a');}r.ellipse(X,Y+10+pull*8,5,1.6,'#e9f4ee');}else r.ellipse(end[0],end[1],1.7,1.7,'#e2674c');
 const hop=(t*.31)%1;if(!r.reduced&&hop<.3){const u=hop/.3,X=x+d*(10+u*14),Y=y+15-Math.sin(u*Math.PI)*15;r.ellipse(X,Y,4,1.8,'#86a0ad');r.poly([[X-d*3.4,Y],[X-d*6.4,Y-2],[X-d*6.4,Y+2]],'#86a0ad');r.ellipse(X+d*2.4,Y-.5,.5,.5,'#22313a');}
}
function drawPainter(r,x,y,d,t,def){
 const X=x+d*9,stroke=r.reduced?0:Math.sin(t*3)*2.4;r.line([[X-4,y+2],[X,y-15]],'#8a6a4c',1.1);r.line([[X+4,y+2],[X,y-15]],'#8a6a4c',1.1);r.rect(X-6,y-15,12,9.6,'#fffdf4');
 // Blue, and then some more blue.
 const done=((r.sim.year%24)/24);for(const [i,color] of ['#cfe3e8','#9cc7d4','#6aa7bf','#3f86a6','#2f6f92'].entries())if(done*5+1>i)r.rect(X-5,y-14+i*1.6,10,1.8,color);
 drawFolk(r,x-d*2,y,407,def.figure,d>0,false);r.lifesize(x-d*2,y,()=>{const q=x-d*2;r.ellipse(q-d*.6,y-13.4,3,1.5,'#b8433a');r.line([[q+d*1.6,y-7],[q+d*5.6,y-9+stroke]],def.figure.shade,1.3);r.line([[q+d*5.6,y-9+stroke],[q+d*8,y-10+stroke]],'#8a6a4c',.8);});
 r.ellipse(x-d*9,y+2.6,3.2,1.8,'#3f86a6');r.ellipse(x-d*9,y+2,2.4,1.2,'#6aa7bf');
}
// Somebody you know, close to where you tapped.
export function pickRegular(r,sx,sy,reach=16){
 let best=null,near=Math.max(reach,11*r.zoom);for(const [id,p] of r.regularSeen||[]){const d=Math.hypot(r.origin.x+p.x*r.zoom-sx,r.origin.y+(p.y-8*(r.lifeScale||1))*r.zoom-sy);if(d<near){near=d;best={def:REGULARS.find(q=>q.id===id),...p};}}return best;
}
