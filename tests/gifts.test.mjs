import {test} from 'node:test';
import assert from 'node:assert/strict';
import {IslandRenderer} from '../src/renderer.js';
import {Civilization} from '../src/simulation.js';
import {COMMISSIONS,ensureCommissions,earnCommission,placeCommission,giftSpot,wantedGift,giftOffer,chooseGift,declineGift,aimGift,settleGoal,helpsToGo} from '../src/commissions.js';
import {justRight,tasteOf,needsOf,NEEDS,helpWorth} from '../src/balance.js';
import {ensureWishes,helpActiveWish,canHelpWish,helpWeighed} from '../src/wishes.js';
import {islandScores,islandMood,currentScores,explainScore,SCORE_MAX,SCORE_RECIPE} from '../src/finale.js';
import {drawGift,giftPicture,isGiftArt,drawBookBoats} from '../src/gifts.js';
import {daylightAt,DAY_SECONDS} from '../src/daylight.js';
import {PLACE_NAMES} from '../src/inspection.js';

const grown=new Civilization(31);while(grown.year<620){grown.tick();grown.events=[];grown.signals=[];}
const saved=grown.serialize(),fresh=()=>Civilization.restore(saved);
const calm=s=>{if(s.wishes.active)s.wishes.active.deadline=s.year+50;};
test('left to themselves the residents choose in the end, and build one kind at a time',()=>{
 const s=fresh(),c=ensureCommissions(s);Object.assign(c,{available:0,earned:0,built:[],points:0,offer:null,nextAt:0});
 for(let i=0;i<20;i++)earnCommission(s);assert.equal(c.available,10);
 for(let i=0;i<40;i++){s.tick();calm(s);}assert.equal(c.built.length,0,'first they ask you');assert.equal(c.offer.types.length,3);
 for(let i=0;i<900&&c.available;i++){s.tick();calm(s);if(c.offer)c.offer.until=s.year;}
 assert.equal(c.available,0,'nothing waits for a click forever');assert.equal(new Set(c.built.map(g=>g.type)).size,c.built.length,'no doubles as long as there is something new');
 for(let i=0;i<60;i++)s.tick();for(const g of c.built.slice(0,8))assert.equal(s.tile(g.x,g.y).building,g.type);
 const boat=c.built.find(g=>g.type==='book-boat');if(boat)assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>s.tile(boat.x+x,boat.y+y)?.kind==='water'));
 const again=Civilization.restore(s.serialize());assert.deepEqual(again.commissions,s.commissions);
});
test('you pick one of three different ideas, they find the spot, and no is an answer too',()=>{
 const s=fresh(),c=ensureCommissions(s);Object.assign(c,{available:3,earned:3,built:[],points:0,offer:null,nextAt:0});
 s.tick();const first=c.offer;assert.equal(new Set(first.types).size,3);assert.ok(first.until>=s.year+55);assert.equal(giftOffer(s),first,'the ideas stay the same while you think');
 assert.equal(chooseGift(s,Object.keys(COMMISSIONS).find(t=>!first.types.includes(t))),null,'only what is on offer');
 const spot=chooseGift(s,first.types[1]);assert.equal(spot.buildSite.type,first.types[1]);assert.equal(c.offer,null);assert.equal(c.available,2);
 s.tick();assert.equal(c.offer,null,'one thing at a time');for(let i=0;i<8;i++)s.tick();assert.ok(c.offer&&!c.offer.types.includes(first.types[1]));
 assert.equal(declineGift(s),true);assert.equal(c.available,1);assert.equal(c.declined,1);assert.equal(c.built.length,1);assert.equal(declineGift(s),false,'nothing left to decline right now');
 c.byHand=true;for(let i=0;i<90;i++){s.tick();calm(s);}assert.equal(c.built.length,1,'whoever points out the spot is never rushed');assert.equal(c.available,1);
});
test('first you pick a present, then you help, and the last bit of help starts the building',()=>{
 const s=fresh(),c=ensureCommissions(s);Object.assign(c,{available:0,earned:0,built:[],points:0,offer:null,goal:null,nextAt:0});
 const offer=giftOffer(s);assert.equal(offer.types.length,3,'you can choose before anything is earned');assert.equal(offer.until,null,'and nothing rushes you');
 assert.equal(aimGift(s,'bestaat-niet'),false);assert.equal(aimGift(s,offer.types[2]),true);assert.equal(c.goal,offer.types[2]);assert.equal(settleGoal(s),null,'no help, no present');
 const first=helpsToGo(s);assert.ok(first>=1&&first<=3);let n=0;while(!c.available){earnCommission(s);n++;assert.ok(n<9);if(!c.available)assert.ok(helpsToGo(s)<=first);}
 const again=Civilization.restore(s.serialize());assert.equal(again.commissions.goal,c.goal,'the choice is kept');
 const spot=settleGoal(s);assert.equal(spot.buildSite.type,offer.types[2]);assert.equal(c.goal,null);assert.equal(c.available,0);assert.equal(c.built.length,1);
 assert.ok(giftOffer(s).types.every(t=>t!==offer.types[2]),'and then you choose again');
 // No present is an answer as well: the help stays, and the residents understand.
 assert.equal(aimGift(s,'none'),true);while(!c.available)earnCommission(s);const refused=c.declined||0;assert.equal(settleGoal(s),null);assert.equal(c.declined,refused+1);assert.equal(c.available,0);assert.equal(c.built.length,1);assert.equal(c.goal,null);
 // Whoever points out the spot keeps the choice until then.
 c.byHand=true;const pick=giftOffer(s).types[0];aimGift(s,pick);while(!c.available)earnCommission(s);assert.equal(settleGoal(s),null);assert.equal(c.goal,pick);
 // And who never picks anything gets a present anyway, in the end.
 const idle=fresh(),d=ensureCommissions(idle);Object.assign(d,{available:1,earned:1,built:[],points:0,offer:null,goal:null,nextAt:0});for(let i=0;i<90;i++){idle.tick();calm(idle);}assert.equal(d.built.length,1);
});
test('presents get slower after the tenth and stop at sixteen; old saves simply go on',()=>{
 const s=fresh();s.commissions={available:0,earned:0,built:[]};let n=0;while(earnCommission(s)||n<20){n++;if(n>200)break;}
 for(let i=0;i<200;i++)earnCommission(s);assert.equal(ensureCommissions(s).earned,16);
 const own=fresh();own.commissions={available:0,earned:0,built:[]};let times=0;for(let i=0;i<13;i++)if(earnCommission(own,.5))times++;assert.equal(times,3,'wishes they solve themselves count for half');
});
test('the residents look at what the island lacks',()=>{
 const s=fresh();for(const t of s.tiles.values())if(['school','library','museum','campus-square'].includes(t.building))t.building='house';
 assert.ok(COMMISSIONS[wantedGift(s)[0]].gives.kennis>0,wantedGift(s)[0]);
 for(const t of s.land)if(!t.building&&!t.reservedFor)t.building='farm';assert.ok(giftSpot(s,'tea-house'),'there is always a corner somewhere');
});
test('every island has its own quiet idea of enough, and a present always takes something as well',()=>{
 const tastes=Array.from({length:60},(_,i)=>{const s={seed:i*977+5,character:['harbor','garden','inventor','builder'][i%4]};assert.deepEqual(tasteOf(s),tasteOf(s));return tasteOf(s);});
 assert.deepEqual([...new Set(tastes.map(t=>t.gifts))].sort((a,b)=>a-b),[7,8,9]);assert.ok(Math.max(...tastes.map(t=>t.help))-Math.min(...tastes.map(t=>t.help))>.12);
 assert.equal(justRight(1,1,.1,.5,.5),1);assert.ok(justRight(1.4,1,.1,.5,.5)<.5&&justRight(.6,1,.1,.5,.5)<.5);
 for(const [type,def] of Object.entries(COMMISSIONS)){assert.ok(NEEDS.some(n=>def.gives[n]>0),type);assert.ok(def.effect&&def.log.includes('voor je')||def.log.includes('bouwen je'),type);assert.ok(PLACE_NAMES[type]===def.name);}
});
test('piling up presents costs points, and nobody spells out the arithmetic',()=>{
 const s=fresh(),ideal=tasteOf(s).gifts,give=n=>{s.commissions.built=Array.from({length:n},()=>({type:'tea-house',x:0,y:0,year:1}));return islandScores(s).values.balans;};
 assert.ok(give(ideal)>give(ideal-6)&&give(ideal)>give(16)&&give(16)<give(ideal)-5);
 assert.equal(Object.values(SCORE_MAX).reduce((a,b)=>a+b,0),100);assert.ok(islandMood(s).length>=1&&islandMood(s).length<=2);
 for(const line of [...islandMood(s),SCORE_RECIPE])assert.ok(!/\d/.test(line),line);
 assert.notEqual(explainScore('band',8,20,1).verdict,explainScore('band',8,20,-1).verdict);
 const old={checklist:[],values:{compleet:17,band:33},maxes:{compleet:20,band:35},total:92};assert.equal(currentScores(s,old),old,'finished islands keep the score they got');assert.ok(explainScore('compleet',17,20).what);
 for(const need of NEEDS)assert.ok(needsOf(s,COMMISSIONS)[need].wanted>0);
});
test('all presents draw by day, by night, in every season and during a fire, without touching the island',()=>{
 const s=fresh(),before=s.serialize(),ctx=new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)}),numbers=(...a)=>{for(const v of a.flat(3))if(typeof v==='number')assert.ok(Number.isFinite(v));};
 const r={sim:s,time:3,zoom:1,ctx,wind:{push:.5,clock:3,force:.8,field:[]},p:(x,y)=>({x:(x-y)*32,y:(x+y)*16}),ellipse:numbers,line:numbers,poly:numbers,rect:numbers,diamond:numbers,snow:numbers,lampLight:numbers,person:numbers,enqueueActor:(d,draw)=>{numbers(d);draw();}};
 const types=Object.keys(COMMISSIONS).filter(isGiftArt);assert.equal(types.length,8);
 for(const clock of [.5,.98,3.5,5.5,7.5])for(const reduced of [false,true])for(const type of types){r.reduced=reduced;r.light=daylightAt(DAY_SECONDS*clock);assert.doesNotThrow(()=>drawGift(r,{building:type,x:2,y:3}),type);}
 assert.equal(s.serialize(),before);
 const spot=giftSpot(s,'book-boat');spot.building='book-boat';const seen=new Set();for(let i=0;i<400;i++){r.reduced=false;r.time=i*.5;drawBookBoats(r);}
 const path=[...r.bookRoutes.values()][0].path;for(const t of path){assert.ok(t.kind==='water'&&!t.building);seen.add(t);}assert.ok(path.length>=3&&seen.size===path.length,`${path.length} stops`);
});

test('the same help means more to a young village than to an old town',()=>{
 assert.ok(helpWorth(60)>1.5&&helpWorth(900)<1.2&&helpWorth(2100)===.4);
 const help=year=>{const s=fresh();s.wishes.active=null;s.wishes.nextAt=s.year;for(let i=0;i<200&&!(s.wishes.active&&canHelpWish(s,s.wishes.active));i++)s.tick();
  const before={...helpWeighed(s)},points=ensureCommissions(s).points,wish=s.wishes.active;assert.ok(wish,'somebody wants something');s.year=year;helpActiveWish(s,wish.id);
  if(s.wishes.active)s.wishes.active=null;const now=helpWeighed(s);return{helped:now.helped-before.helped,points:s.commissions.points-points,s};};
 const early=help(100),late=help(1900);assert.ok(early.helped>3*late.helped,`${early.helped} ${late.helped}`);
 const old=fresh();delete old.wishes.weighed;const tally=helpWeighed(old);assert.ok(tally.asked>=tally.helped&&Number.isFinite(tally.asked),'an old save starts from what was counted before');
 const at=share=>{const s=fresh();ensureWishes(s).weighed={helped:share*20,asked:20};return islandScores(s).values.band;},ideal=tasteOf(fresh()).help;
 assert.ok(at(ideal)>at(ideal/2)&&at(ideal/2)>at(0)&&at(ideal)>at(1));
});
test('a brand-new island has nothing to complain about yet',()=>{
 const s=new Civilization(31);assert.equal(islandMood(s).length,1);assert.match(islandMood(s)[0],/nog bijna niets/);
});
test('whoever sits or sails keeps both feet still, whoever walks does not',()=>{
 const feet=(walks,time)=>{const legs=[],r={sized:true,reduced:false,activityTime:time,ellipse(){},poly(){},line:(points,color,width)=>{if(width===1.3)legs.push(points[1][0]);}};IslandRenderer.prototype.person.call(r,10,0,'#4f6f86',1,walks);return legs;};
 assert.equal(feet(false,0).length,2);for(const time of [.2,.7,1.9,40])assert.deepEqual(feet(false,time),feet(false,0));assert.notDeepEqual(feet(true,.2),feet(true,.7));
});
test('the picture of a present is the building itself, whole, however tall it is',()=>{
 const before=globalThis.document,K=1.5;
 for(const [left,top,right,bottom] of [[120,14,180,262],[40,150,262,268]]){
  const pixels=new Uint8ClampedArray(300*300*4);for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)pixels[(y*300+x)*4+3]=255;
  globalThis.document={createElement:()=>({getContext:()=>({setTransform(){},clearRect(){},getImageData:()=>({data:pixels})})})};
  const built=[],moves=[],r={light:{winter:0,darkness:.8},ellipse(){},poly(){},diamond(){},drawBuilding:t=>built.push([t.building,r.light.darkness])},canvas={width:420,height:350,getContext:()=>({setTransform:(...m)=>moves.push(m),clearRect(){}})};
  try{giftPicture(r,'carillon',canvas);}finally{globalThis.document=before;}
  assert.deepEqual(built,[['carillon',0],['carillon',0]],'by daylight, first to measure and then for real');assert.equal(r.light.darkness,.8);
  const [k,,,,x,y]=moves.at(-1),at=(px,py)=>[x+(px-150)/K*k,y+(py-240)/K*k],[x0,y0]=at(left,top),[x1,y1]=at(right,bottom);
  assert.ok(x0>=0&&y0>=0&&x1<=420&&y1<=350,`${x0} ${y0} ${x1} ${y1}`);assert.ok(x1-x0>390||y1-y0>320,'and as large as fits');
 }
});
