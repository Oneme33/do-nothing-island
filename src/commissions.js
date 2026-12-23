import {wishTally,helpWeighed} from './wishes.js';
import {needsOf,NEEDS,tasteOf,helpWorth} from './balance.js';
// Thank-you presents. The residents come up with three ideas and you pick one; where it goes, they work out among themselves.
// Whoever likes can point at the spot as well.
// `gives` is what a present adds to (and takes from) the needs of the island, `yearly` what it quietly does every year.
export const COMMISSIONS={
 watchtower:{name:'Uitkijktoren',gives:{kennis:2.5,werk:1,rust:-1},yearly:{prosperity:.05},effect:'Je ziet er ver, en er komt altijd iemand kijken.',log:'De bewoners bouwen je een uitkijktoren. Bovenaan zie je het hele eiland, en op heldere dagen zelfs een beetje van morgen.'},
 'rose-garden':{name:'Rozentuin',gives:{rust:2.5,werk:-.5},yearly:{unrest:-.2},effect:'Stil en geurig. De tuiniers doen verder weinig.',log:'De bewoners leggen een rozentuin voor je aan. De tuiniers geven elke roos een naam; één heet naar jou.'},
 'grand-fountain':{name:'Grote fontein',gives:{plezier:1.5,rust:1},yearly:{unrest:-.15,prosperity:.03,water:-.05},effect:'Een ontmoetingsplek die wel veel water drinkt.',log:'De bewoners bouwen een grote fontein voor je. Er belanden binnen een week zeventien muntjes en één verdwaalde sok in.'},
 carillon:{name:'Klokkentoren',since:600,gives:{plezier:2.5,rust:-1},yearly:{unrest:-.05},effect:'Elk uur muziek. Ook ’s nachts.',log:'De bewoners bouwen een klokkentoren voor je. Hij speelt elk uur een liedje dat iedereen na een week kan meefluiten.'},
 'tea-house':{name:'Theehuis',gives:{rust:2.5,werk:-1},yearly:{unrest:-.15},effect:'Een plek om te blijven zitten. Er blijft wel eens werk liggen.',log:'De bewoners bouwen een theehuis voor je. Het eerste kopje staat al klaar, het tweede ook.'},
 bandstand:{name:'Muziekkoepel',since:300,gives:{plezier:2.5,rust:-1},yearly:{unrest:-.1,prosperity:.02},effect:'Er wordt gedanst. De buren slapen iets later.',log:'De bewoners bouwen een muziekkoepel voor je. Het orkest kent één lied, maar wel heel goed.'},
 'book-boat':{name:'Boekenboot',since:250,gives:{kennis:2.5,werk:-.5},yearly:{prosperity:.02},effect:'Verhalen langs de kust. De vissers zijn een ligplaats kwijt.',log:'De bewoners bouwen een boekenboot voor je. Hij vaart langs de kust; te laat inleveren kost een vis.'},
 'bee-garden':{name:'Bijentuin',gives:{werk:1.5,rust:-.5},yearly:{nature:.05,food:.4},effect:'Goed voor alles wat bloeit. Er wordt over gezoem geklaagd.',log:'De bewoners leggen een bijentuin voor je aan. De bijen zijn het er unaniem mee eens.'},
 bathhouse:{name:'Badhuis',since:120,gives:{rust:2,plezier:.5},yearly:{unrest:-.1,water:-.05},effect:'Iedereen schoon en ontspannen. De bron merkt het.',log:'De bewoners bouwen een badhuis voor je. Vanaf nu ruikt de vergadering naar lavendel.'},
 'fire-bell':{name:'Brandklok',gives:{werk:1.5,rust:-.5},yearly:{},effect:'Bij brand rent iedereen sneller. Ook bij aangebrand eten.',log:'De bewoners bouwen een brandklok voor je. Hij is al twee keer geluid, allebei voor soep.'},
 allotment:{name:'Buurtmoestuin',gives:{werk:1.5,plezier:.5},yearly:{food:.6},effect:'Altijd iets te eten. Er gaat wel een mooi veldje aan op.',log:'De bewoners leggen een buurtmoestuin voor je aan. De grootste courgette is naar jou genoemd.'},
 'kite-field':{name:'Vliegerweide',gives:{plezier:2.5,kennis:-.5},yearly:{unrest:-.1},effect:'Volle lucht, lege klaslokalen.',log:'De bewoners maken een vliegerweide voor je. De wind heeft beloofd te komen.'}
};
const MOST_GIFTS=16,EASY_GIFTS=10;
export function ensureCommissions(s){s.commissions??={available:0,earned:0,built:[]};s.commissions.points??=0;return s.commissions;}
export const giftName=type=>COMMISSIONS[type]?.name||'Bouwwerk';
// First you pick a present, then you help: `goal` is what they are saving up for on your behalf ('none' is an answer too).
export const giftPrice=c=>c.earned<EASY_GIFTS?2:3;
export function giftsLeft(s){return ensureCommissions(s).earned<MOST_GIFTS;}
// How many more times you would have to help before they can start.
export function helpsToGo(s){const c=ensureCommissions(s);return c.available?0:Math.max(1,Math.ceil((giftPrice(c)-c.points)/(.65+.35*helpWorth(s.year))-.001));}
export function aimGift(s,type){
 const c=ensureCommissions(s);if(s.ending||type!=='none'&&!c.offer?.types.includes(type))return false;
 c.goal=type;c.offer=null;return true;
}
// Saved up: they start building right away, on a spot they picked themselves. With `byHand` you still get to point at one.
export function settleGoal(s){
 const c=ensureCommissions(s);if(!c.goal||c.available<1||s.ending)return null;
 if(c.goal==='none'){c.goal=null;c.offer??={types:[],year:s.year,until:null};declineGift(s);return null;}
 if(c.byHand)return null;const type=c.goal,spot=giftSpot(s,type);c.goal=null;
 return spot&&placeCommission(s,type,spot.x,spot.y)?spot:null;
}
// Every solved wish counts towards a present, whoever solved it. After the tenth the residents need a bit more reason.
export function earnCommission(s,weight=1){
 const c=ensureCommissions(s);c.points+=weight;
 const price=giftPrice(c);if(c.points<price||c.earned>=MOST_GIFTS)return false;
 c.points-=price;c.available++;c.earned++;return true;
}
// A gift may go almost anywhere: on open ground, a park or field, or on a home whose residents happily move a street over.
const GIFT_GROUND=['tree','forest','park','garden','farm','hut','house','townhouse'];
export function canCommission(s,tile){return !!tile&&tile.kind==='land'&&(!tile.building||GIFT_GROUND.includes(tile.building))&&!tile.buildSite&&!tile.landform&&!tile.reservedFor&&!tile.foundingHome&&!tile.plaque&&tile.district!=='heritage';}
export function placeCommission(s,type,x,y){
 const c=ensureCommissions(s),tile=s.tile(x,y),def=COMMISSIONS[type];
 if(!def||c.available<1||s.ending||s.year<(def.since||0)||!canCommission(s,tile))return false;
 const before=tile.building,moved=['hut','house','townhouse'].includes(before),again=c.built.some(g=>g.type===type);if(GIFT_GROUND.includes(before))tile.building=null;
 if(!s.planBuilding(tile,type,true)){tile.building=before;return false;}
 tile.commissioned=true;tile.buildSite.commissioned=true;c.available--;c.offer=null;c.goal=null;c.nextAt=s.year+6;c.built.push({type,x,y,year:s.year});
 const text=again?`Er komt nog een ${def.name.toLowerCase()} bij. Niemand durfde te zeggen dat er al een stond.`:def.log;
 s.log(moved?`${text} De bewoners van het huisje dat er stond verhuizen graag een straatje verder.`:text,'delight',{x,y});s.signal('celebrate',tile,`${def.name}, voor jou`);
 return true;
}
const giftHash=(s,a,b)=>{let h=Math.imul((s.seed>>>0)^Math.imul(a*73+b*179+11,0x9e3779b1),0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return((h^h>>>16)>>>0)/4294967296;};
const giftSides=(s,t)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>s.tile(t.x+x,t.y+y));
const bySea=(s,t)=>giftSides(s,t).some(n=>n?.kind==='water'&&!n.building);
// A nice spot: preferably open ground, not too far from everybody, and somewhere that suits the present.
export function giftSpot(s,type){
 let best=null,least=Infinity;
 for(const t of s.land){
  if(!canCommission(s,t)||t.river||type==='book-boat'&&!bySea(s,t))continue;
  const around=giftSides(s,t),open=around.filter(n=>n?.kind==='land'&&(!n.building||['farm','park','garden','beach'].includes(n.building))).length;
  let cost=Math.max(0,Math.abs(Math.hypot(t.x-.5,t.y-1)-3.5)-1.5)*.5+giftHash(s,t.x,t.y)*1.5+(!t.building?0:t.building==='tree'?.8:['garden','farm'].includes(t.building)?3:['park','forest'].includes(t.building)?6:9);
  if(type==='kite-field')cost-=open*1.2;
  if(['bee-garden','allotment'].includes(type)&&around.some(n=>['farm','garden','park'].includes(n?.building)))cost-=2;
  if(around.some(n=>COMMISSIONS[n?.building]||COMMISSIONS[n?.buildSite?.type]))cost+=5;
  if(cost<least){least=cost;best=t;}
 }
 return best;
}
// What does the island lack most? They look around, think for a moment, and simply start building.
export function wantedGift(s){
 const standing=type=>[...s.tiles.values()].filter(t=>t.building===type||t.buildSite?.type===type).length,needs=needsOf(s,COMMISSIONS);
 const list=Object.keys(COMMISSIONS).filter(type=>s.year>=(COMMISSIONS[type].since||0)&&standing(type)<2).map((type,i)=>{
  const gives=COMMISSIONS[type].gives,use=NEEDS.reduce((sum,need)=>sum+(gives[need]||0)*(1-needs[need].ratio),0);
  return{type,rank:standing(type)*100-use-giftHash(s,i,ensureCommissions(s).built.length)*.35};
 });
 return list.sort((a,b)=>a.rank-b.rank).map(g=>g.type);
}
// Three ideas: one that would really help, and two that simply sounded nice. Which is which, nobody says.
const OFFER_YEARS=60;
export function giftOffer(s){
 const c=ensureCommissions(s);if(s.ending||c.available<1&&!giftsLeft(s)){c.offer=null;return null;}
 if(c.offer){if(c.available&&c.offer.until==null)c.offer.until=s.year+OFFER_YEARS;return c.offer;}
 const wanted=wantedGift(s).filter(type=>giftSpot(s,type)),n=c.built.length+(c.declined||0)*5,fresh=wanted.filter(type=>!c.built.some(g=>g.type===type)),pool=fresh.length>=3?fresh:wanted;
 if(!pool.length)return null;
 const useful=pool[giftHash(s,n,3)<.6?0:Math.min(1,pool.length-1)],others=pool.filter(type=>type!==useful).map((type,i)=>({type,rank:giftHash(s,n*13+i,5)})).sort((a,b)=>a.rank-b.rank).slice(0,2).map(o=>o.type);
 const types=[useful,...others].map((type,i)=>({type,rank:giftHash(s,n*7+i,9)})).sort((a,b)=>a.rank-b.rank).map(o=>o.type);
 c.offer={types,year:s.year,until:c.available?s.year+OFFER_YEARS:null};if(c.available)s.log('De bewoners willen iets voor je bouwen. Jij mag kiezen wat het wordt.','wish');return c.offer;
}
// Your choice, their spot.
export function chooseGift(s,type){
 const c=ensureCommissions(s);if(!c.offer?.types.includes(type))return null;const spot=giftSpot(s,type);
 return spot&&placeCommission(s,type,spot.x,spot.y)?spot:null;
}
export function declineGift(s){
 const c=ensureCommissions(s);if(!c.offer||c.available<1||s.ending)return false;
 c.available--;c.declined=(c.declined||0)+1;c.offer=null;c.nextAt=s.year+6;
 s.log('Je slaat het cadeau vriendelijk af. De bewoners knikken begripvol en eten de taart dan maar zelf op.','life');return true;
}
const GIFT_REMARKS={
 gifts:'De bewoners hebben weer iets voor je gebouwd. Ze weten alleen niet meer waar ze hun eigen fiets moeten neerzetten.',
 help:'Iemands veter zit los. Iemand kijkt naar de lucht en wacht rustig af.',
 early:'De oudsten vertellen het nog jaren door: toen het dorp klein was, was er iemand.',
 late:'Ze zijn je dankbaar. De ladder stond er wel al.'
};
// Once a year: put up what is waiting, and let every present that stands do its quiet work.
export function advanceCommissions(s){
 const c=ensureCommissions(s);
 if(c.goal&&c.available&&!s.ending)settleGoal(s);
 else if(c.available&&!s.ending&&s.year>=(c.nextAt||0)){
  const offer=giftOffer(s);
  // Whoever does nothing gets a present all the same: after a while they settle it among themselves.
  if(offer&&!c.byHand&&s.year>=offer.until){const order=wantedGift(s).filter(type=>offer.types.includes(type));if(!order.some(type=>chooseGift(s,type))){c.offer=null;c.nextAt=s.year+3;}}
 }
 for(const t of s.land){
  const gift=COMMISSIONS[t.building];if(!gift)continue;const y=gift.yearly;
  if(y.prosperity)s.prosperity=Math.min(94,s.prosperity+y.prosperity);
  if(y.unrest)s.unrest=Math.max(0,(s.unrest||0)+y.unrest);
  if(y.water)s.freshwater=Math.max(0,s.freshwater+y.water);
  if(y.nature)s.environment=Math.min(100,s.environment+y.nature);
  if(y.food)s.food=Math.min(4000,s.food+y.food);
 }
 // A few hints, once each, for whoever listens.
 if(s.ending)return;c.said??={};
 if(!c.said.gifts&&c.built.length>tasteOf(s).gifts+1){c.said.gifts=true;s.log(GIFT_REMARKS.gifts,'life');}
 const helped=wishTally(s,'helped'),asked=helped+wishTally(s,'independent')+wishTally(s,'expired');
 if(!c.said.early&&helped>=3&&s.year<700){c.said.early=true;s.log(GIFT_REMARKS.early,'life');}
 if(!c.said.late&&s.year>=1500&&s.wishes?.history.at(-1)?.status==='helped'){c.said.late=true;s.log(GIFT_REMARKS.late,'life');}
 if(!c.said.help&&asked>=12&&helpWeighed(s).helped/helpWeighed(s).asked>.7){c.said.help=true;s.log(GIFT_REMARKS.help,'life');}
}
