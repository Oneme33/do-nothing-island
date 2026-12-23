import {keepsView,at,walls,tint,saddle,paneLeft,paneRight,doorLeft} from './homes.js';
import {drawCottage,cotArc,drum,cone,wisp} from './cottages.js';
// Who lives where. You can see it from the street: nets, a pretzel, a pile of books, and an extra room when there are children.
// All of it follows from the plot and the year, so it never touches the dice of the island.
const dwellHash=(x,y=0)=>{const n=Math.sin(x*61.7+y*173.3)*19373.1;return n-Math.floor(n);};
const DWELLINGS=new Set(['hut','house','townhouse']);
export const HOME_TRADES={
 fisher:{since:1,line:'Aan de netten zie je het al: hier woont een visser. Aan de geur ook.'},
 gardener:{since:1,line:'Hier woont een tuinder. De pompoenen hebben voorrang.'},
 potter:{since:1,line:'Hier woont een pottenbakker. Er ontbreekt altijd één kopje.'},
 weaver:{since:1,line:'Hier woont een wever. De was hangt nooit alleen voor de was.'},
 carpenter:{since:30,line:'Hier woont een timmerman. De eigen deur klemt al jaren.'},
 baker:{since:120,line:'Hier woont een bakker. De straat staat graag vroeg op.'},
 teacher:{since:120,line:'Hier woont een onderwijzer. De uil doet de moeilijke vakken.'},
 musician:{since:200,line:'Hier woont een muzikant. De buren kennen alle toonladders.'},
 painter:{since:600,line:'Hier woont een schilder. Het schilderij is bijna af, al sinds de lente.'},
 inventor:{since:600,line:'Hier woont een uitvinder. Niemand weet wat het ding doet, ook het ding niet.'}
};
const LIKES={harbor:['fisher','fisher','weaver'],garden:['gardener','gardener','baker'],inventor:['inventor','teacher','painter'],builder:['carpenter','carpenter','potter']};
const lifeOf=(s,t)=>Math.floor((s.year+dwellHash(t.x,t.y*3)*90)/90);
// The trade of a home: the surroundings count first, then what this island is good at. A new family brings a new trade.
export function tradeOf(s,t){
 if(!DWELLINGS.has(t.building)||t.foundingHome||s.year<14)return'';
 const life=lifeOf(s,t),chance=dwellHash(t.x*5+life,t.y*7+s.seed%41);if(chance>.56)return'';
 const near=(...kinds)=>{for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const n=s.tile(t.x+dx,t.y+dy);if(n&&kinds.includes(n.building)||n&&kinds.includes(n.kind)&&Math.abs(dx)+Math.abs(dy)<2)return true;}return false;};
 const pick=dwellHash(t.y*3+life,t.x*11),choice=near('water')&&pick<.62?'fisher':near('school','library','campus-square')&&pick<.55?'teacher':near('bakery','market')&&pick<.4?'baker':near('farm','garden')&&pick<.42?'gardener':pick>.72?(LIKES[s.character]||[])[Math.floor(dwellHash(t.x,t.y+life)*3)]:null;
 const open=Object.keys(HOME_TRADES).filter(id=>HOME_TRADES[id].since<=s.year),trade=choice&&HOME_TRADES[choice].since<=s.year?choice:open[Math.floor(dwellHash(t.x*13+life,t.y)*open.length)];
 return trade==='fisher'&&!near('water')?'weaver':trade;
}
const NARROW=new Set(['plain','timber','stair','keep','smithy','porch','terrace','trullo','roundhut','turf','vine','stepped','mansard','corner','roofgarden']);
// A family with children builds a room on; the hobby horse outside goes again when they have grown up.
export function familyRoom(s,t,shape){
 if(!DWELLINGS.has(t.building)||t.extensionLevel||s.year<35)return{annex:false,kids:false};
 const phase=(s.year+dwellHash(t.y*3,t.x)*64)%64,kids=phase<24&&dwellHash(t.x*7,t.y*5+Math.floor((s.year+dwellHash(t.y*3,t.x)*64)/64))<.42;
 return{annex:NARROW.has(shape)&&s.year-(t.builtYear||1)>20+dwellHash(t.x,t.y)*50&&dwellHash(t.x*17,t.y*3)<.4,kids};
}
export function drawFamilyRoom(r,t,room){
 const a=dwellHash(t.x*3,t.y),winter=(r.light?.winter||0)>.6;
 if(room.annex){
  // Planks, a crooked little roof and a stovepipe: somebody measured once.
  const wood=['#c9a673','#bd9a72','#d3b389','#b58f66'][Math.floor(a*4)],cap=['#7f8a62','#9c5a4c','#6f7c86','#a8704f'][Math.floor(dwellHash(t.y,t.x)*4)];
  walls(r,7.5,13.6,-8.4,-.6,7.6,wood);for(const v of [-2.6,-4.6,-6.6])r.line([at(13.6,v,0),at(13.6,v,7.6)],tint(wood,.72),.5);
  paneRight(r,13.7,-2.6,2.8,3.6,3.4,'#7d8f8a');const front=[at(14.6,.4,6.8),at(14.6,-9.4,6.8),at(7,-9.4,11.6),at(7,.4,11.6)];r.poly(front,cap);r.snow(front);r.poly([at(7.5,-.6,7.6),at(13.6,-.6,7.6),at(7.5,-.6,11.2)],tint(wood,.96));
  const [x,y]=at(11,-6.4,9.4);r.line([[x,y],[x,y-5]],'#6f6a64',1.6);r.line([[x-1.6,y-5.4],[x+1.6,y-5.4]],'#55514c',1.2);
 }
 if(room.kids){
  const [x,y]=at(9,11.4);if(winter){r.ellipse(x+1,y-1.4,2.8,2.4,'#f7faf9');r.ellipse(x+1,y-4.8,2,1.8,'#f7faf9');r.line([[x+2.2,y-4.9],[x+4.6,y-4.4]],'#e08a3f',1);r.rect(x-.4,y-8.6,2.8,2.4,'#4f5f80');r.line([[x-1.2,y-6.3],[x+3.2,y-6.3]],'#4f5f80',.9);return;}
  if(a<.5){r.line([[x-3,y],[x-1.8,y-3.4]],'#a5563f',1);r.line([[x+2.6,y],[x+1.4,y-3.4]],'#a5563f',1);r.ellipse(x,y-4,3.2,1.6,'#d9795a');r.line([[x+2.2,y-4.6],[x+3.6,y-8]],'#d9795a',2);r.ellipse(x+4.4,y-8.2,1.7,1.1,'#d9795a');r.line([[x+2.4,y-7.6],[x+1.4,y-5.4]],'#f0d9a0',1);r.line([[x-4,y+.6],[x+4,y+.6]],'#8a5a3c',.9);}
  else{r.line([[x-4.4,y+1],[x-3,y-9],[x-1.6,y+.6]],'#8a7048',1);r.line([[x+4.6,y-1],[x+4,y-10.6],[x+6.4,y-1.6]],'#8a7048',1);r.line([[x-3,y-9],[x+4,y-10.6]],'#8a7048',1.2);r.live(()=>{const swing=r.reduced?0:Math.sin(r.time*1.8+a*9)*2.4;r.line([[x-.6,y-9.6],[x-.6+swing,y-3]],'#d9cba8',.6);r.line([[x+1.8,y-10.1],[x+1.8+swing,y-3.5]],'#d9cba8',.6);r.line([[x-1.2+swing,y-2.9],[x+2.4+swing,y-3.6]],'#c8573f',1.3);});}
 }
}
export function drawTrade(r,t,trade){
 const a=dwellHash(t.x*3+1,t.y),[x,y]=at(-10.4,11.2),[u,v]=at(4,11.6),winter=(r.light?.winter||0)>.6;
 if(trade==='fisher'){
  r.line([[x-6,y-3],[x-6,y-15]],'#7d6440',1.3);r.line([[x+6,y+3],[x+6,y-9]],'#7d6440',1.3);const net=(p,q)=>[x-6+12*p,y-14+6*p+(p*(1-p)*8+9*q)*(1-.12*Math.abs(p-.5))];
  r.poly([net(0,0),net(.25,0),net(.5,0),net(.75,0),net(1,0),net(1,1),net(.75,1),net(.5,1),net(.25,1),net(0,1)],'#5f8b9455');for(let i=0;i<=4;i++)r.line([net(i/4,0),net(i/4,1)],'#4f7680',.6);for(let i=0;i<=3;i++)r.line([net(0,i/3),net(.25,i/3),net(.5,i/3),net(.75,i/3),net(1,i/3)],'#4f7680',.6);
  for(const p of [.15,.5,.85]){const [fx,fy]=net(p,0);r.ellipse(fx,fy,1.3,1.2,'#d8694a');}
  r.poly([[u-8,v-1.4],[u-5,v-4.6],[u+4,v-4.8],[u+8,v-1.6],[u+4,v+.4],[u-5,v+.6]],a<.5?'#c8573f':'#3f8290');r.line([[u-7.4,v-1.6],[u,v-3],[u+7.4,v-1.8]],'#f4ecd8',.9);
 }else if(trade==='gardener'){
  if(winter){r.ellipse(u,v-1.4,4,2,'#eef2ef');return;}
  for(const [dx,h] of [[-6,15],[-1.6,18],[3,14]]){r.line([[x+dx,y+dx*.4],[x+dx,y+dx*.4-h]],'#6f8f48',1.2);r.ellipse(x+dx-1.8,y+dx*.4-h*.5,2,1,'#7fa052');r.ellipse(x+dx,y+dx*.4-h,3.4,3.3,'#efc13f');r.ellipse(x+dx,y+dx*.4-h,1.6,1.6,'#7a5232');}
  for(const [dx,s] of [[-3,1.1],[3.4,.8]]){r.ellipse(u+dx,v-2*s,3.6*s,2.8*s,'#e08a3f');r.ellipse(u+dx,v-2*s,1.4*s,2.8*s,'#eda257');r.rect(u+dx-.5,v-5.6*s,1,1.8,'#6f8f48');}
 }else if(trade==='potter'){
  for(const h of [0,6]){r.poly([[x-6,y-4-h],[x+6,y+2-h],[x+6,y+3-h],[x-6,y-3-h]],'#a88a5e');for(let i=0;i<3;i++){const px=x-4+i*4,py=y-3.6+i*2-h;r.ellipse(px,py-1.6,1.6,1.8,['#c0714f','#d9a45f','#6f9fb4','#b5694a'][(i+h)%4]);r.rect(px-.8,py-4,1.6,.9,'#8f5238');}}
  r.line([[x-6,y-1],[x-6,y-12]],'#8a7048',1);r.line([[x+6,y+5],[x+6,y-6]],'#8a7048',1);r.ellipse(u,v-2.6,3.2,3.2,'#c0714f');r.ellipse(u,v-5,1.9,.9,'#7a4532');r.ellipse(u-1,v-3.4,1,1.2,'#d98f6c');
 }else if(trade==='weaver'){
  r.line([[x-8,y-4],[x-8,y-17]],'#7d6440',1.2);r.line([[x+7,y+3.5],[x+7,y-9.5]],'#7d6440',1.2);
  r.live(()=>{const w=r.reduced?0:r.wind?.push||0,wave=i=>r.reduced?0:Math.sin(r.time*2.4+i+a*7)*.8+w*2.4;r.line([[x-8,y-16.4],[x+7,y-9]],'#e9dfc8',.7);['#c8573f','#e2b74a','#4f7f96'].forEach((color,i)=>{const px=x-7+i*4.8,py=y-15.9+i*2.36;r.poly([[px,py],[px+4,py+2],[px+4+wave(i),py+11],[px+wave(i),py+9]],color);r.line([[px+wave(i)*.6,py+5.6],[px+4+wave(i)*.6,py+7.6]],'#f6eedb',.9);});});
 }else if(trade==='carpenter'){
  for(let i=0;i<4;i++)r.poly([[x-7,y-4-i*1.8],[x+5,y+2-i*1.8],[x+7,y+1-i*1.8],[x-5,y-5-i*1.8]],i%2?'#d8b684':'#c49c68');
  r.line([[u-4,v+.6],[u-2,v-4.4],[u,v+1]],'#8a6242',1.3);r.line([[u+4,v-1],[u+6,v-5.6],[u+8,v-.6]],'#8a6242',1.3);r.line([[u-5,v-4],[u+9,v-6]],'#d8b684',2.2);r.poly([[u,v-5.4],[u+1,v-11.6],[u+4,v-10.6],[u+1.6,v-5]],'#c9ced0');r.line([[u+1,v-12],[u+4.2,v-11]],'#a5563f',1.6);
 }else if(trade==='baker'){
  r.line([[x,y+1],[x,y-19]],'#7d6440',1.4);r.line([[x,y-18],[x+8,y-18]],'#7d6440',1.1);const c=r.ctx,px=x+5,py=y-12.6;c.save();c.lineWidth=2;c.strokeStyle='#b5712f';for(const [dx,dy,w,h] of [[-2,0,2.2,2.4],[2,0,2.2,2.4],[0,2,3.4,2.2]]){c.beginPath();c.ellipse(px+dx,py+dy,w,h,0,0,Math.PI*2);c.stroke();}c.lineWidth=.6;c.strokeStyle='#e9b264';for(const [dx,dy,w,h] of [[-2,0,2.2,2.4],[2,0,2.2,2.4]]){c.beginPath();c.ellipse(px+dx,py+dy,w,h,0,Math.PI,Math.PI*1.8);c.stroke();}c.restore();
  r.poly([[u-5,v-3],[u+5,v-3],[u+3.8,v+1],[u-3.8,v+1]],'#a8804e');for(const [dx,dy] of [[-2.8,-3.6],[.4,-4.4],[3,-3.6]])r.ellipse(u+dx,v+dy,2.2,1.4,'#d99a4e');r.line([[u-1.4,v-5],[u+2,v-4.2]],'#f0c680',.7);
 }else if(trade==='teacher'){
  const books=['#c8573f','#e2b74a','#4f7f96','#7f9f58','#8a5b95'];books.forEach((color,i)=>{const o=(i%2?1:-1)*.7;r.poly([[x-5+o,y-2-i*2.4],[x+1+o,y+1-i*2.4],[x+1+o,y-1.2-i*2.4],[x-5+o,y-4.2-i*2.4]],color);r.poly([[x+1+o,y+1-i*2.4],[x+6+o,y-1.5-i*2.4],[x+6+o,y-3.7-i*2.4],[x+1+o,y-1.2-i*2.4]],'#f4ecd8');r.poly([[x-5+o,y-4.2-i*2.4],[x+o,y-6.6-i*2.4],[x+6+o,y-3.7-i*2.4],[x+1+o,y-1.2-i*2.4]],tint(color,1.1));});
  const oy=y-15.6;r.ellipse(x+.4,oy-2.6,2.4,3,'#9a7a56');r.ellipse(x-.6,oy-4,1.1,1.1,'#fdf6e2');r.ellipse(x+1.4,oy-4,1.1,1.1,'#fdf6e2');r.ellipse(x-.5,oy-4,.45,.5,'#2f2a27');r.ellipse(x+1.5,oy-4,.45,.5,'#2f2a27');r.poly([[x+.1,oy-3.4],[x+.8,oy-3.4],[x+.4,oy-2.5]],'#e08a3f');r.line([[x-1.6,oy-5],[x-2,oy-6.4]],'#9a7a56',1);r.line([[x+2.4,oy-5],[x+2.8,oy-6.4]],'#9a7a56',1);
  r.line([[u-4,v+1],[u-2.4,v-9]],'#7d6440',1);r.line([[u+5,v-.6],[u+3.4,v-10]],'#7d6440',1);r.poly([[u-4.6,v-3],[u+5,v-4.6],[u+5,v-11.6],[u-4.6,v-10]],'#3f5a4e');r.line([[u-3,v-5],[u-2,v-8.6],[u-1,v-5.4]],'#f4f1e4',.7);r.line([[u+.4,v-5.8],[u+3.4,v-6.4]],'#f4f1e4',.7);r.line([[u+.4,v-8],[u+3.4,v-8.6]],'#f4f1e4',.7);
 }else if(trade==='musician'){
  r.ellipse(x,y-3.4,4.4,4.2,'#b5693a');r.ellipse(x+.2,y-8.4,3.2,3.2,'#b5693a');r.ellipse(x,y-3.4,3.2,3,'#cc8148');r.line([[x+.4,y-10],[x+1.6,y-20]],'#5f4030',1.6);r.ellipse(x+1.8,y-20.6,1.4,1.2,'#5f4030');r.line([[x+.2,y-2],[x+1.5,y-19]],'#f4ecd8',.5);r.line([[x-3.6,y-5.4],[x+6.4,y-8]],'#e9dfc8',.8);
  r.live(()=>{if(r.reduced)return;for(let i=0;i<2;i++){const q=(r.time*.3+i*.5+a)%1,nx=x+4+i*4+Math.sin(q*6+i)*2.4,ny=y-14-q*18;r.ctx.globalAlpha*=1-q;r.ellipse(nx,ny,1.5,1.1,'#4f5f80');r.line([[nx+1.3,ny],[nx+1.3,ny-5],[nx+3.4,ny-4]],'#4f5f80',.8);r.ctx.globalAlpha/=1-q||1;}});
 }else if(trade==='painter'){
  r.line([[x-5,y+1],[x,y-17]],'#8a6242',1.2);r.line([[x+6,y+3],[x+1,y-17]],'#8a6242',1.2);r.poly([[x-6,y-5.4],[x+6,y-1.4],[x+6,y-11.4],[x-6,y-15.4]],'#fbf7ea');r.poly([[x-5,y-6],[x+5,y-2.7],[x+5,y-6.7],[x-5,y-10]],'#8fb3bd');r.poly([[x-3,y-8],[x-.6,y-12],[x+2.4,y-6.4]],'#8aa765');r.ellipse(x+3,y-9.2,1.1,1.1,'#efc13f');
  for(const [dx,dy,color] of [[-4,0,'#c8573f'],[0,1.4,'#e2b74a'],[4,-.4,'#4f7f96']]){r.rect(u+dx-1.4,v+dy-3,2.8,3,'#e6e0d2');r.ellipse(u+dx,v+dy-3,1.5,.8,color);}
 }else if(trade==='inventor'){
  r.poly([[x-5,y-3],[x+5,y+2],[x+5,y-6],[x-5,y-11]],'#8f7a5c');r.poly([[x+5,y+2],[x+9,y],[x+9,y-8],[x+5,y-6]],'#75634a');r.line([[x-2,y-10],[x-2,y-19],[x+4,y-19]],'#b98a45',1.8);
  r.live(()=>{const turn=r.reduced?0:r.time*1.4;for(const [gx,gy,rad,dir,color] of [[x-1,y-5.6,3.4,1,'#d8b45c'],[x+4.2,y-8,2.5,-1.4,'#5f9a8c']]){for(let i=0;i<6;i++){const q=turn*dir+i*Math.PI/3;r.line([[gx,gy],[gx+Math.cos(q)*rad,gy+Math.sin(q)*rad]],color,1.4);}r.ellipse(gx,gy,rad*.62,rad*.62,color);r.ellipse(gx,gy,.8,.8,'#5a4632');}const puff=r.reduced?.4:(r.time*.7)%1;r.ellipse(x+5+puff*3,y-20-puff*7,1.4+puff*2.4,1.2+puff*2,`rgba(245,240,226,${(.8*(1-puff)).toFixed(2)})`);});
 }
}
// Once in every age somebody builds a home that nobody had approved.
export const ODD_HOMES={
 boat:{title:'Het huis dat een boot was',description:'Een omgekeerde boot met een voordeur. Bij regen kloppen de vissen aan.',hint:'Niet elke boot wil de zee op.'},
 treehouse:{title:'Het huis in de boom',description:'De boom stond er eerst. Dus kwam het huis erbovenop.',hint:'Kijk eens omhoog waar anderen zouden kappen.'},
 crooked:{title:'Het scheve huis',description:'Scheef gebouwd, met twee balken ertegenaan. De bewoners lopen er recht van.',hint:'Een waterpas is ook maar een mening.'},
 mushroom:{title:'Het huis in de paddenstoel',description:'Het rook er naar herfst, maar de huur was laag.',hint:'Na veel regen groeit er soms een woning.'},
 upside:{title:'Het huis ondersteboven',description:'De tekening lag verkeerd om. Niemand durfde er iets van te zeggen.',hint:'Leg een bouwtekening nooit zomaar neer.'},
 balloon:{title:'Het huis aan een ballon',description:'Geen last van muizen. Wel van de wind.',hint:'Iemand vond de begane grond te druk.'},
 teapot:{title:'De theepot',description:'Een huis in de vorm van een theepot. Uit de tuit komt echte stoom.',hint:'Sommige architecten hebben altijd dorst.'},
 boot:{title:'Het huis in de laars',description:'Eén grote laars, drie verdiepingen. De andere laars is nooit gevonden.',hint:'Ergens op een eiland mist een reus iets.'}
};
const ODD_PLANS={classical:['boat','mushroom'],medieval:['treehouse','crooked'],renaissance:['crooked','mushroom','boat'],industrial:['balloon','upside'],modern:['teapot','upside'],contemporary:['boot','teapot','balloon']};
export const ODD_CATALOG=Object.entries(ODD_HOMES).map(([id,odd])=>({id:`odd:${id}`,group:'odd',...odd}));
export function advanceOddHomes(s){
 const age=s.age,plan=ODD_PLANS[age.id];s.oddHomes??={};if(!plan||s.oddHomes[age.id]||s.year<age.year+25)return null;
 const used=new Set(Object.values(s.oddHomes).map(o=>o.id)),id=plan.map((id,i)=>[id,dwellHash(s.seed%997+i,age.year)]).filter(([id])=>!used.has(id)).sort((a,b)=>a[1]-b[1])[0]?.[0];if(!id)return null;
 const homes=s.houses.filter(t=>['house','townhouse'].includes(t.building)&&!t.foundingHome&&!t.fire&&!t.quakeDamage&&!t.landmark&&!keepsView(s,t)&&!Object.values(s.oddHomes).some(o=>o.x===t.x&&o.y===t.y));
 // A spot at the front, so you can find it.
 const spot=homes.map(t=>[t,(t.x+t.y)*.05+dwellHash(t.x*7+s.seed%61,t.y*11)]).sort((a,b)=>b[1]-a[1])[0]?.[0];if(!spot)return null;
 s.oddHomes[age.id]={id,x:spot.x,y:spot.y,year:s.year};s.log(`${ODD_HOMES[id].title}: ${ODD_HOMES[id].description}`,'life',{x:spot.x,y:spot.y});return s.oddHomes[age.id];
}
export const oddHomeAt=(s,t)=>DWELLINGS.has(t.building)&&Object.values(s.oddHomes||{}).find(o=>o.x===t.x&&o.y===t.y)?.id||'';
const roundWindow=(r,x,y,rad)=>{r.ellipse(x,y,rad+.8,rad+.8,'#e9dcc0');r.window([[x-rad*.8,y+rad*.7],[x+rad*.8,y+rad*.7],[x+rad,y-rad*.3],[x,y-rad],[x-rad,y-rad*.3]],'#7f9aa0');};
export function drawOddHome(r,t,id){
 const a=dwellHash(t.x,t.y),c=r.ctx;r.ellipse(5,4,19,6.5,'#58654422');
 if(id==='boat'){
  const paint='#c8604a',low='#4f7f96',keel=[[-16,3],[-13.6,8.6],[-10,12.6],[-5,15.2],[0,16],[5,15.2],[10,12.6],[13.6,8.6],[16,3]].map(([u,h])=>at(u,.6,h)),rim=[[15,0],[9,0],[-9,0],[-15,0]].map(([u],i)=>at(u,i===0||i===3?2:6.8,i===0||i===3?1.4:0));
  r.poly([at(16,.6,3),at(9,-5.4,0),at(9,6.8,0)],tint(low,.8));r.poly([...keel,...rim],paint);r.poly([...rim,...[[-14.6,3,4],[-9.4,6,5.4],[9.4,6,5.4],[14.6,3,4]].map(p=>at(...p))],low);
  r.line([[-14.6,3,4],[-9.4,6,5.4],[9.4,6,5.4],[14.6,3,4]].map(p=>at(...p)),'#f4ecd8',1.4);r.line([[-13.6,2.4,7],[-8.6,4,10],[8.6,4,10],[13.6,2.4,7]].map(p=>at(...p)),tint(paint,.82),.7);r.line(keel,'#7a4a35',2);r.snow([at(-10,.6,12.6),at(0,.6,16),at(10,.6,12.6),at(6,4,9.6),at(-6,4,9.6)]);
  doorLeft(r,-3.6,6.7,'#6f5a40',4);const p=at(-3.6,6.7),q=at(4.6,5.6,4);r.ellipse(p[0]+2,p[1]-4.8,2.1,1.7,'#6f5a40');roundWindow(r,q[0],q[1],1.9);const z=at(-7.4,5.4,4);roundWindow(r,z[0],z[1],1.7);const k=at(5,0,16);r.line([k,[k[0],k[1]-7]],'#6f6a64',2);wisp(r,k[0],k[1]-7);
  const [x,y]=at(10,10);r.line([[x,y-7],[x,y-.6]],'#55595c',1.3);r.line([[x-3,y-2.4],[x-1.6,y-.4],[x,y],[x+1.6,y-.4],[x+3,y-2.4]],'#55595c',1.2);r.line([[x-2,y-5.6],[x+2,y-5.6]],'#55595c',1);
 }else if(id==='treehouse'){
  const green=(r.light?.autumn||0)>.5?['#c98f45','#d8a552','#b87b3f']:(r.light?.winter||0)>.6?['#d9e0d6','#e6ebe4','#c7d0c4']:['#7f9f58','#93b068','#6b8a4c'];r.ellipse(-10,-36,11,9,green[2]);r.ellipse(9,-41,12,10,green[0]);r.ellipse(-1,-48,11,9,green[1]);
  r.poly([[-3.6,3],[3.6,3],[2.6,-24],[-2.6,-24]],'#8a6a4c');r.poly([[.6,3],[3.6,3],[2.6,-24],[.6,-24]],'#75583e');r.line([[-2,-14],[-12,-24]],'#8a6a4c',2.4);r.line([[2,-14],[12,-24]],'#75583e',2.4);r.line([[-3,3],[-8,5]],'#8a6a4c',2);r.line([[3,3],[8,5]],'#75583e',2);
  r.poly([at(-9,-9,21),at(9,-9,21),at(9,9,21),at(-9,9,21)],'#cdb285');r.line([at(-9,9,20.4),at(9,9,20.4),at(9,-9,20.4)],'#a48a60',1.7);walls(r,-6.5,6.5,-6.5,5.5,31,'#dcc08e',undefined,21);r.poly([at(-1.8,5.5,21),at(1.6,5.5,21),at(1.6,5.5,27),at(-1.8,5.5,27)],'#6f5a40');paneRight(r,6.5,1.6,23.4,3.4,3.6,'#7f9aa0');saddle(r,-6.5,6.5,-6.5,5.5,31,10,'#a8604a','#dcc08e',false,1.6);
  r.ellipse(-13,-29,7,6,green[0]);r.ellipse(14,-31,6.4,5.6,green[1]);const [x,y]=at(5.6,9.4,20);r.line([[x,y],[x-1,y+20]],'#d9c9a0',.9);r.line([[x+3.4,y-1.6],[x+2.6,y+18.6]],'#d9c9a0',.9);for(let i=1;i<7;i++)r.line([[x-.1*i,y+i*3-.4],[x+3.2-.1*i,y+i*3-1.8]],'#b89a6c',1);
  r.live(()=>{const s=r.reduced?0:Math.sin(r.time*1.5+a*8)*2.6;r.line([[-12,-22],[-12+s,-5]],'#d9c9a0',.6);r.line([[-9,-21],[-9+s,-4]],'#d9c9a0',.6);r.line([[-12.8+s,-5],[-8.4+s,-3.6]],'#c8573f',1.6);});
 }else if(id==='crooked'){
  r.line([at(12,2,0),at(5,1,19)],'#8a6242',2);r.line([at(13,-6,0),at(6,-6,15)],'#75583e',2);c.save();c.translate(1,2);c.rotate(.19);drawCottage(r,t,'timber');c.restore();r.ellipse(-12,0,2.4,1.6,'#b7ad98');r.ellipse(-9,1.6,1.8,1.2,'#a59b86');
 }else if(id==='mushroom'){
  drum(r,0,0,9,15,'#f3ead2');r.poly([[-3.4,4.2],[1.4,4.6],[1.4,-3],[-1,-5],[-3.4,-3.4]],'#8a4f42');roundWindow(r,5.4,-4.4,1.7);const x=0,y=-15,W=18,cap=[];for(let i=0;i<=16;i++){const q=Math.PI+i/16*Math.PI;cap.push([x+Math.cos(q)*W,y+Math.sin(q)*19]);}
  r.ellipse(x,y,W,6.6,'#e2d3b4');r.poly([...cap,...cotArc(x,y,W,0,Math.PI,12)],'#d0563f');r.poly([[x+4,y-18],[x+12,y-14],[x+17.4,y-5],[x+W,y],...cotArc(x,y,W,0,1.2,6)],'#b9462f');for(const [dx,dy,s] of [[-9,-6,2.9],[1,-12.6,2.5],[8,-3.4,3],[-2,-1.6,2.3],[-13.4,.6,1.8],[13.6,-8,1.8]])r.ellipse(x+dx,y+dy,s,s*.8,'#fdf6e6');r.snow([[-17,-17],[-10,-31],[0,-34],[10,-31],[17,-17],[0,-24]]);
  r.line([[7,-28],[7,-37]],'#6f6a64',2);wisp(r,7,-37);r.ellipse(-14,2.6,2.2,3,'#f3ead2');r.poly([[-18,1],[-14,-4],[-10,1]],'#d0563f');
 }else if(id==='upside'){
  const wall='#efe2c4',roof='#6f8fa0';r.poly([at(-9.6,8.6,14),at(9.6,8.6,14),at(6,.4,0),at(-6,.4,0)],roof);r.poly([at(9.6,8.6,14),at(9.6,-8.2,14),at(6,.4,0)],tint(roof,.78));walls(r,-8.6,8.6,-7.4,7.6,28,wall,undefined,14);
  r.poly([at(-3,7.6,28),at(.6,7.6,28),at(.6,7.6,21.4),at(-3,7.6,21.4)],'#8a4f42');r.ellipse(...at(-.1,7.6,23.4),.6,.6,'#d8b45c');for(const u of [-7.4,3.6])paneLeft(r,u,7.6,17.6,3.2,4.2,'#6c8f96');for(const v of [4.6,-1.4])paneRight(r,8.6,v,17.6,3.4,4.2,'#6c8f96');
  r.poly([at(-9.4,-8.2,28),at(9.4,-8.2,28),at(9.4,8.4,28),at(-9.4,8.4,28)],'#8f7350');r.line([at(-9.4,8.4,27.4),at(9.4,8.4,27.4),at(9.4,-8.2,27.4)],'#6f573b',1.6);for(let i=0;i<6;i++){const p=at(-7+i*2.8,-4+dwellHash(i,3)*9,28);r.line([p,[p[0]+(i%2?1.6:-1.4),p[1]-4-i%3*1.6]],'#7d6440',.9);}r.ellipse(...at(2,1,29),3.6,1.8,'#93b068');
  r.poly([at(9.8,2,8),at(9.8,-1,8),at(8,-1,1),at(8,2,1)],'#a8664f');const [x,y]=at(0,7.8,28);r.poly([[x-7,y-2],[x-3,y],[x-3,y+3],[x-7,y+1]],'#a5563f');
 }else if(id==='balloon'){
  const [gx,gy]=at(6,8);r.poly([[gx-2.4,gy],[gx+2.4,gy],[gx+1.6,gy-3],[gx-1.6,gy-3]],'#8f8a80');
  r.live(()=>{const lift=r.reduced?0:Math.sin(r.time*.8+a*9)*1.6,side=(r.reduced?0:Math.sin(r.time*.5+a*5)*1.2)+(r.wind?.push||0)*3;r.line([[gx,gy-3],[gx*.6+side*.5,gy-8],[side+1,-11-lift]],'#d9c9a0',.8);c.save();c.translate(side,-9-lift);
   for(const dx of [-8,0,8])r.line([[dx*.9,-14],[dx*1.1,-26]],'#c9b88c',.7);walls(r,-7,7,-6,6,9,'#e9d6ae');doorLeft(r,-4.6,6,'#5f7a6c');paneLeft(r,1.4,6,2.6,3.4,3.6,'#7f9aa0');paneRight(r,7,2,2.6,3.6,3.6,'#7f9aa0');saddle(r,-7,7,-6,6,9,7,'#a8604a','#e9d6ae',true,1.2);
   for(let i=0;i<7;i++){const u=i/7,v=(i+1)/7,X=q=>Math.cos(Math.PI*(1-q)),color=['#e2674c','#f6ecd2','#5aa0b4','#f6ecd2','#efc13f','#f6ecd2','#7fa052'][i],curve=[];for(let k=0;k<=8;k++){const q=-Math.PI/2+k/8*Math.PI;curve.push([X(u)*15*Math.cos(q),-38+Math.sin(q)*13]);}for(let k=8;k>=0;k--){const q=-Math.PI/2+k/8*Math.PI;curve.push([X(v)*15*Math.cos(q),-38+Math.sin(q)*13]);}r.poly(curve,color);}
   r.poly([[-5,-26.4],[5,-26.4],[3.4,-23.6],[-3.4,-23.6]],'#8a5a3c');c.restore();});
 }else if(id==='teapot'){
  const pot='#9fc3c9',shade='#7fa6ae';r.line([[13,-16],[19,-18],[20,-10],[14,-5]],shade,3);r.poly([[-10,-5],[-15,-8],[-21,-19],[-18.4,-20],[-13,-14],[-9,-15]],shade);r.ellipse(0,-10,15.5,13.5,pot);r.poly([[4,2.6],[10,-.4],[14.4,-6],[15.4,-12],[13,-18],[9,-21.6],[11,-12],[9,-4]],shade);r.ellipse(0,2.6,9,2.6,'#6f929a');
  r.ellipse(0,-22.6,8.4,3,'#e9dcc0');r.ellipse(0,-24.4,6.6,3,pot);r.ellipse(0,-28,2.2,2,'#d8694a');for(let i=0;i<5;i++){const x=-9+i*4.4;r.ellipse(x,-13.6+Math.abs(i-2)*.8,1.6,1.4,['#e58aa0','#f6ecd2'][i%2]);r.ellipse(x,-13.6+Math.abs(i-2)*.8,.6,.6,'#efc13f');}
  r.poly([[-4.4,2.4],[.6,2.8],[.6,-5],[-1.8,-7],[-4.4,-5.4]],'#8a4f42');r.ellipse(-.4,-1.6,.5,.5,'#efc13f');roundWindow(r,5.8,-4.6,2);roundWindow(r,-9.4,-5,1.6);wisp(r,-20,-20,.9);
 }else if(id==='boot'){
  const hide='#b5784a',shade='#96603a';r.poly([[-12,2],[15,5],[19,1],[19,-1],[-12,-2]],'#5a4632');r.poly([[-12,-1],[16,1.6],[18.4,-3],[15,-9.6],[7,-13],[3,-18],[3,-34],[-12,-36]],hide);r.poly([[7,-13],[15,-9.6],[18.4,-3],[16,1.6],[8,1],[9,-6]],shade);r.ellipse(12,-6.4,4.4,3,'#c98c5c');r.poly([[-13,-34],[4,-32],[4,-37],[-13,-39]],'#d9a877');r.ellipse(-4.4,-38,8.4,2.6,'#6b4a30');
  for(let i=0;i<4;i++){r.line([[-1.4,-14-i*5],[4.4,-16-i*5]],'#f4ecd8',1);r.line([[-1.4,-16-i*5],[4.4,-14-i*5]],'#f4ecd8',1);}
  cone(r,-4.4,-37,8.6,11,'#a5483c',2);r.poly([[-10.6,-.6],[-6,-.2],[-6,-8],[-8.2,-9.6],[-10.6,-8.4]],'#5f7a6c');for(const [x,y] of [[-8,-15],[-8,-26],[9.4,-3]])roundWindow(r,x,y,1.7);r.line([[1.6,-40],[1.6,-46]],'#6f6a64',1.9);wisp(r,1.6,-46);
 }
}
