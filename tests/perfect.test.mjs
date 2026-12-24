import test from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {islandScores,PATIENCE} from '../src/finale.js';
import {ensureWishes,canHelpWish,helpActiveWish,helpWeighed} from '../src/wishes.js';
import {COMMISSIONS,ensureCommissions,giftOffer,aimGift,settleGoal,giftsLeft} from '../src/commissions.js';
import {NEEDS,needsOf,tasteOf} from '../src/balance.js';
import {whispersOf,ensureWhispers,SECRET_WORTH} from '../src/whispers.js';

// One secret short is still a wonderful island, but not the perfect one.
test('patience does not make up for a missing secret',()=>assert.ok(PATIENCE<SECRET_WORTH));
// Somebody who helps in moderation, picks presents with some thought and lets go in time.
function careful(seed){
 const s=new Civilization(seed);let seen=null,helped=0;
 while(!s.ending&&s.year<2700){
  s.tick();if(s.ending)break;const c=ensureCommissions(s),taste=tasteOf(s),early=s.year<1780;
  if(early&&!c.goal&&giftsLeft(s)){
   const offer=giftOffer(s);
   if(offer){const needs=needsOf(s,COMMISSIONS),off=type=>NEEDS.reduce((sum,n)=>sum+Math.abs(1-(needs[n].have+(COMMISSIONS[type].gives[n]||0))/needs[n].wanted),0)+c.built.filter(g=>g.type===type).length*.3;
    aimGift(s,c.built.length>=taste.gifts?'none':[...offer.types].sort((a,b)=>off(a)-off(b))[0]);}
  }
  const wish=ensureWishes(s).active;
  if(wish&&wish.id!==seen&&canHelpWish(s,wish)){seen=wish.id;const h=helpWeighed(s);if(early&&(!helped||h.helped/h.asked<taste.help)&&helpActiveWish(s,wish.id))helped++;settleGoal(s);}
  if([700,1100].includes(s.year)){const homes=s.houses.filter(t=>!t.foundingHome&&!t.fire),t=homes[(s.year*7)%homes.length];s.interfere(t.x,t.y,'fire');s.interfere(t.x,t.y,'rain');}
 }
 return s;
}
test('a perfect island exists: all five secrets, help in moderation, and watched at 1x',()=>{
 for(const seed of [42,360]){
  const s=careful(seed),plain=islandScores(s);const living=plain.total-plain.values.geheimen;assert.ok(living>=77&&living<=80,`${seed}: ${living} for living well`);
  s.watch={total:3000,slow:1000};assert.equal(islandScores(s).patience,0,'hurrying earns nothing');
  s.watch.slow=2900;assert.equal(islandScores(s).patience,PATIENCE);
  assert.ok(islandScores(s).total<100,'not without the secrets');
  const whispers=ensureWhispers(s),ids=whispersOf(s).map(w=>w.id);whispers.found=Object.fromEntries(ids.map(id=>[id,500]));
  assert.equal(islandScores(s).secrets.filter(w=>w.found).length,5);assert.equal(islandScores(s).total,100,`${seed}: ${JSON.stringify(islandScores(s).values)}`);
 }
});
