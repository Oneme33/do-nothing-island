import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { DAY_SECONDS, SEASON_DAYS } from '../src/daylight.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.window={devicePixelRatio:1};
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
// A canvas that keeps track of its transform and counts what is painted on it.
const counts={fill:0,drawImage:0};
function fakeCanvas(){
 let m=[1,0,0,1,0,0];const stack=[],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const known={save(){stack.push(m);},restore(){m=stack.pop()||m;},setTransform(...v){m=v;},transform(...v){m=mul(m,v);},translate(x,y){m=mul(m,[1,0,0,1,x,y]);},scale(x,y){m=mul(m,[x,0,0,y,0,0]);},
  rotate(a){m=mul(m,[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);},getTransform:()=>({a:m[0],b:m[1],c:m[2],d:m[3],e:m[4],f:m[5]}),
  fill(){counts.fill++;},drawImage(){counts.drawImage++;},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:text=>({width:String(text).length*5})};
 const context=new Proxy(known,{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});
 return{width:0,height:0,getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:700})};
}
globalThis.document={createElement:()=>fakeCanvas()};
const {IslandRenderer}=await import('../src/renderer.js');
const grown=new Civilization(31);while(grown.year<700)grown.tick();
const setup=(clock=1.5*SEASON_DAYS*DAY_SECONDS+DAY_SECONDS/2)=>{const r=new IslandRenderer(fakeCanvas(),grown);r.reduced=true;r.dayClock=clock;return r;};
const settle=(r,from=0,n=60)=>{for(let i=0;i<n;i++)r.draw(from+i*16);return from+n*16;};
const work=(r,now)=>{counts.fill=counts.drawImage=0;r.draw(now);return{...counts};};

test('an island at rest is mostly shown from kept pictures and leaves the simulation alone',()=>{
 const before=grown.serialize(),r=setup();assert.equal(r.kept.on,true);
 const now=settle(r),kept=work(r,now);r.kept.on=false;const direct=work(r,now+16);
 assert.ok(kept.drawImage>40);assert.ok(kept.fill<direct.fill*.5,`${kept.fill} fills instead of ${direct.fill}`);
 assert.equal(grown.serialize(),before);
});
test('a changed building or road shows at once, and another island starts clean',()=>{
 const r=setup();let now=settle(r);const house=[...grown.tiles.values()].find(t=>t.building==='house'&&!t.buildSite&&!(grown.year-t.builtYear<3)),id=`b${house.x},${house.y}`;
 const old=r.kept.sprites.get(id).look,ground=r.kept.groundSignature();
 house.building='garden';r.draw(now+=16);assert.notEqual(r.kept.sprites.get(id).look,old);house.building='house';
 const field=[...grown.tiles.values()].find(t=>t.kind==='land'&&!t.road);field.road=true;grown.interferences++;r.draw(now+=16);assert.notEqual(r.kept.groundSignature(),ground);
 field.road=false;grown.interferences--;
 const pictures=new Set(r.kept.sprites.values());r.sim=new Civilization(7);r.draw(now+=16);assert.ok([...r.kept.sprites.values()].every(e=>!pictures.has(e)));
});
test('the same windows are lit whether a house is drawn directly or shown from its picture',()=>{
 const r=setup(1.5*SEASON_DAYS*DAY_SECONDS),now=settle(r),lit=()=>{const n={};for(const w of r.litWindows){const k=`${w.tile.x},${w.tile.y}`;n[k]=(n[k]||0)+1;}return n;};
 const kept=lit();r.kept.on=false;r.draw(now);assert.ok(Object.keys(kept).length>15);assert.deepEqual(kept,lit());
});
