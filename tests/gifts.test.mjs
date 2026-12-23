import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {COMMISSIONS,ensureCommissions,earnCommission,placeCommission,giftSpot,wantedGift} from '../src/commissions.js';
import {justRight,tasteOf,needsOf,NEEDS,helpWorth} from '../src/balance.js';
import {ensureWishes,helpActiveWish,canHelpWish,helpWeighed} from '../src/wishes.js';
import {islandScores,islandMood,currentScores,explainScore,SCORE_MAX,SCORE_RECIPE} from '../src/finale.js';
import {drawGift,isGiftArt,drawBookBoats} from '../src/gifts.js';
import {daylightAt,DAY_SECONDS} from '../src/daylight.js';
import {PLACE_NAMES} from '../src/inspection.js';

const grown=new Civilization(31);while(grown.year<620){grown.tick();grown.events=[];grown.signals=[];}
const saved=grown.serialize(),fresh=()=>Civilization.restore(saved);
test('left to themselves the residents choose what is missing and build it, one kind at a time',()=>{
 const s=fresh(),c=ensureCommissions(s);Object.assign(c,{available:0,earned:0,built:[],points:0});
 for(let i=0;i<20;i++)earnCommission(s);assert.equal(c.available,10);
 for(let i=0;i<160&&c.available;i++){s.tick();if(s.wishes.active)s.wishes.active.deadline=s.year+50;}
 assert.equal(c.available,0,'nothing waits for a click');assert.equal(new Set(c.built.map(g=>g.type)).size,c.built.length,'no doubles as long as there is something new');
 for(let i=0;i<60;i++)s.tick();for(const g of c.built.slice(0,8))assert.equal(s.tile(g.x,g.y).building,g.type);
 const boat=c.built.find(g=>g.type==='book-boat');if(boat)assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>s.tile(boat.x+x,boat.y+y)?.kind==='water'));
 const again=Civilization.restore(s.serialize());assert.deepEqual(again.commissions,s.commissions);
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
 assert.deepEqual([...new Set(tastes.map(t=>t.gifts))].sort((a,b)=>a-b),[9,10,11]);assert.ok(Math.max(...tastes.map(t=>t.help))-Math.min(...tastes.map(t=>t.help))>.12);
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
