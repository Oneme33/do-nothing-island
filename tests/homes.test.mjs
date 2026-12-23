import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { homeShape, keepsView } from '../src/homes.js';
import { dwellingShape, drawCottage, OLD_SHAPES } from '../src/cottages.js';
import { tradeOf, familyRoom, HOME_TRADES, ODD_HOMES, ODD_CATALOG, advanceOddHomes, oddHomeAt, drawTrade, drawFamilyRoom, drawOddHome } from '../src/dwellers.js';
import { COLLECTION_CATALOG } from '../src/collection.js';
import { openPeek, closePeek, roomOf, drawPeek, ROOMS, PEEK_SECONDS } from '../src/peek.js';
import { nl } from '../src/language.js';
import { setLanguage, translate } from '../src/localization.js';
import { describePlot } from '../src/inspection.js';
import { fieldOf, isPasture } from '../src/fields.js';
import { IslandRenderer } from '../src/renderer.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:700})};};
const late=new Civilization(31);while(late.year<2100)late.tick();
const homes=late.land.filter(t=>['house','townhouse'].includes(t.building));

test('a late town has many shapes of home, and none of them takes over',()=>{
 const count={};for(const t of homes){const shape=homeShape(late,t);count[shape]=(count[shape]||0)+1;assert.equal(homeShape(late,t),shape);}
 assert.ok(Object.keys(count).length>=8,JSON.stringify(count));assert.ok(Math.max(...Object.values(count))<homes.length*.4,JSON.stringify(count));
 const early=new Civilization(31);while(early.year<500)early.tick();for(const t of early.houses)assert.equal(homeShape(early,t),'plain','the first centuries are drawn in cottages.js');
});
test('homes and towers leave the view to the mountain open',()=>{
 const front=homes.filter(t=>keepsView(late,t));assert.ok(front.length);
 for(const t of front)assert.ok(['low','court','twin','plain'].includes(homeShape(late,t)));
 assert.equal(late.land.filter(t=>t.building==='tower'&&keepsView(late,t)).length,0);
});
test('neighbouring fields agree about where they join',()=>{
 const farms=late.land.filter(t=>t.building==='farm'),opposite=[2,3,0,1],step=[[-1,0],[0,-1],[1,0],[0,1]];let joined=0;
 for(const t of farms){const f=fieldOf(late,t);assert.equal(f.crop==='pasture',isPasture(t));f.sides.forEach((on,i)=>{if(!on)return;joined++;const n=late.tile(t.x+step[i][0],t.y+step[i][1]),g=fieldOf(late,n);assert.equal(g.crop,f.crop);assert.equal(g.sides[opposite[i]],true);});}
 assert.ok(joined>farms.length*.5);assert.ok(new Set(farms.map(t=>fieldOf(late,t).crop)).size>=4);
});
test('every shape and crop can be drawn in every season without broken numbers',()=>{
 const r=new IslandRenderer(canvas(),late),bad=[];const poly=r.poly.bind(r);r.poly=(points,...rest)=>{if(!points.flat().every(Number.isFinite))bad.push(points);poly(points,...rest);};
 for(const clock of [75,375,675,975]){r.dayClock=clock;r.draw(16);}assert.equal(bad.length,0);
});

test('old villages have their own shapes, and neighbours differ',()=>{
 for(const year of [100,300,900]){
  const s=new Civilization(7);while(s.year<year)s.tick();const homes=s.houses.filter(t=>['hut','house'].includes(t.building)),count={};let same=0,pairs=0;
  for(const t of homes){const shape=dwellingShape(s,t);assert.ok(OLD_SHAPES.has(shape)||t.foundingHome||shape==='plain');count[shape]=(count[shape]||0)+1;const n=s.tile(t.x+1,t.y);if(homes.includes(n)){pairs++;if(dwellingShape(s,n)===shape)same++;}}
  assert.ok(Object.keys(count).length>=(year<200?3:year<500?4:7),`${year} ${JSON.stringify(count)}`);assert.ok(same<=pairs*.3,`${same}/${pairs}`);
 }
});
test('some homes show who lives there, never all of them, and it stays that way for a lifetime',()=>{
 const s=new Civilization(31);while(s.year<800)s.tick();const homes=s.houses,seen=homes.map(t=>tradeOf(s,t)),shown=seen.filter(Boolean);
 assert.ok(shown.length>homes.length*.12&&shown.length<homes.length*.45,`${shown.length}/${homes.length}`);assert.ok(new Set(shown).size>=5);
 s.year++;assert.ok(homes.filter((t,i)=>tradeOf(s,t)===seen[i]).length>homes.length*.95);s.year--;
 const home=homes.find(t=>tradeOf(s,t));assert.ok(describePlot(s,home).includes(nl(HOME_TRADES[tradeOf(s,home)].line)));
 assert.ok(homes.some(t=>familyRoom(s,t,'plain').kids));assert.ok(homes.some(t=>familyRoom(s,t,'plain').annex));
});
test('every age gets one home nobody approved, and finding it counts for the collection',()=>{
 const odd=Object.values(late.oddHomes);assert.ok(odd.length>=5);assert.equal(new Set(odd.map(o=>o.id)).size,odd.length);
 for(const o of odd){assert.ok(ODD_HOMES[o.id]);assert.ok(late.collectionRecords[`odd:${o.id}`]);}
 assert.equal(advanceOddHomes(late),null,'never two in one age');assert.ok(late.houses.some(t=>oddHomeAt(late,t)));
 for(const item of ODD_CATALOG)assert.ok(COLLECTION_CATALOG.some(c=>c.id===item.id));
});
test('cottages, trades and odd homes draw without broken numbers',()=>{
 const r=new IslandRenderer(canvas(),late),bad=[];r.draw(16);for(const name of ['poly','line'])r[name]=points=>{if(!points.flat().every(Number.isFinite))bad.push(name);};r.ellipse=(...n)=>{if(!n.slice(0,4).every(Number.isFinite))bad.push('ellipse');};
 for(const clock of [75,975]){r.dayClock=clock;const t={x:3,y:4,building:'house'};r.currentTile=t;for(const shape of OLD_SHAPES)drawCottage(r,t,shape);for(const trade of Object.keys(HOME_TRADES))drawTrade(r,t,trade);for(const odd of Object.keys(ODD_HOMES))drawOddHome(r,t,odd);drawFamilyRoom(r,t,{annex:true,kids:true});}
 assert.deepEqual(bad,[]);
});
test('trades and odd homes have an English text',()=>{
 setLanguage('en');for(const text of [...Object.values(HOME_TRADES).map(t=>t.line),...Object.values(ODD_HOMES).flatMap(o=>[o.title,o.description,o.hint])])assert.notEqual(translate(text),text,text);setLanguage('nl');
});

test('a tap lifts the roof: at least ten rooms, never the same next door, and it closes by itself',()=>{
 const s=late,homes=s.houses.filter(t=>['house','townhouse'].includes(t.building)),rooms=new Set(homes.map(t=>roomOf(s,t)));assert.ok(rooms.size>=10);assert.ok(Object.keys(ROOMS).length>=10);
 let same=0,pairs=0;for(const t of homes){const n=s.tile(t.x+1,t.y);if(!homes.includes(n))continue;pairs++;if(roomOf(s,t)===roomOf(s,n))same++;}assert.ok(same<=pairs*.06,`${same}/${pairs}`);
 const before=s.serialize(),r=new IslandRenderer(canvas(),s),bad=[];r.draw(1000);const poly=r.poly.bind(r);r.poly=(p,...rest)=>{if(!p.flat().every(Number.isFinite))bad.push(p);poly(p,...rest);};
 const home=homes.find(t=>!t.fire&&!t.quakeDamage);for(const id of Object.keys(ROOMS)){r.peek=null;assert.ok(ROOMS[openPeek(r,home)]);r.peek.room=id;r.peek.since=r.lastFrame/1000-3;r.draw(r.lastFrame+16);assert.ok(r.peek,id);}
 // A tap beside it closes the roof within a second, and the house simply stands there again.
 assert.equal(closePeek(r),true);let frames=0;while(r.peek&&frames<90){r.draw(r.lastFrame+16);frames++;}assert.ok(frames>10&&frames<60,`closed after ${frames} frames`);assert.equal(closePeek(r),false);assert.equal(s.tile(home.x,home.y).building,home.building);
 assert.ok(openPeek(r,home));
 r.peek.since-=PEEK_SECONDS;r.draw(r.lastFrame+16);assert.equal(r.peek,null);assert.equal(bad.length,0);assert.equal(openPeek(r,s.land.find(t=>t.building==='farm')),null);assert.equal(s.serialize(),before,'looking inside changes nothing');
 setLanguage('en');for(const line of Object.values(ROOMS))assert.notEqual(translate(line),line,line);setLanguage('nl');
});
test('somebody can be home at night in every shape of house, even the odd ones',()=>{
 const r=new IslandRenderer(canvas(),late);r.draw(16);let panes=0;r.window=()=>{panes++;};const t={x:3,y:4,building:'house'};r.currentTile=t;
 for(const shape of OLD_SHAPES){panes=0;drawCottage(r,t,shape);assert.ok(panes>0,shape);}
 for(const odd of Object.keys(ODD_HOMES)){panes=0;drawOddHome(r,t,odd);assert.ok(panes>0,odd);}
});
