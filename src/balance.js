// How much is enough? Every island has its own, unspoken idea of it. Too little costs, and so does too much.
// Nothing here is ever shown as a number: the residents only mumble about it.
const tasteHash=(seed,k)=>{let h=Math.imul((seed>>>0)^Math.imul(k+1,0x9e3779b1),0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return((h^h>>>16)>>>0)/4294967296;};
// One within the comfortable range, and sliding down to nothing on either side of it.
export function justRight(value,ideal,slack,below,above){const off=Math.abs(value-ideal)-slack;return off<=0?1:Math.max(0,1-off/(value<ideal?below:above));}
// A young village needs a hand; a grown town would rather do it itself. So the same help is worth less and less.
export const helpWorth=year=>Math.max(.4,Math.min(1.6,1.6-1.2*(year-100)/1700));
export const NEEDS=['rust','plezier','kennis','werk'];
const LEANINGS={
 harbor:{help:.41,rust:.92,plezier:1.08,kennis:.95,werk:1.06},
 garden:{help:.46,rust:1.14,plezier:.95,kennis:.95,werk:.96},
 inventor:{help:.37,rust:.95,plezier:.95,kennis:1.18,werk:1},
 builder:{help:.33,rust:.92,plezier:1,kennis:1,werk:1.1}
};
export function tasteOf(s){
 const lean=LEANINGS[s.character]||{help:.4,rust:1,plezier:1,kennis:1,werk:1},own=k=>tasteHash(s.seed,k)-.5,needs={};
 NEEDS.forEach((need,i)=>{needs[need]=lean[need]*(1+own(i+3)*.16);});
 return{help:lean.help+own(1)*.06,gifts:7+Math.floor(tasteHash(s.seed,2)*3),needs};
}
// What each kind of place gives. The gifts bring their own list, with something taken away as well.
const GIVES={
 rust:{park:1,garden:1,well:.5,monastery:2,church:1.5,cathedral:2,'castle-garden':.15,'royal-garden':.5},
 plezier:{playground:1,fairground:1,theater:1,circus:1,zoo:1,'theme-park':1,pool:1,'ice-cream':1,'petting-farm':1,'festival-ground':1,bonfire:1,cafe:1},
 kennis:{school:1,library:1,museum:1,observatory:1,'science-center':1,spaceport:1,'campus-square':1},
 werk:{market:1,shop:1,bakery:1,warehouse:1,factory:1,station:1,harbor:1,dock:.5,workshop:1,airfield:1,windmill:1,quarry:1,watermill:1,lighthouse:1,greenhouse:1}
};
const GIVEN=new Map();for(const need of NEEDS)for(const [type,amount] of Object.entries(GIVES[need]))GIVEN.set(type,{...GIVEN.get(type),[need]:amount});
// How much a grown island of 3400 residents asks for, and how fast that grows along with it.
const ASKED={rust:[28.5,.6],plezier:[21,.45],kennis:[16,.55],werk:[36.5,.72]};
export function needsOf(s,gifts={}){
 const have={rust:0,plezier:0,kennis:0,werk:0},taste=tasteOf(s).needs,crowd=Math.max(20,s.population)/3400;
 for(const t of s.tiles.values()){
  const type=t.building||t.buildSite?.commissioned&&t.buildSite.type;if(!type)continue;
  const gives=gifts[type]?.gives||GIVEN.get(type);if(gives)for(const need in gives)have[need]+=gives[need];
 }
 return Object.fromEntries(NEEDS.map(need=>{const wanted=ASKED[need][0]*Math.pow(crowd,ASKED[need][1])*taste[need];return[need,{have:have[need],wanted,ratio:Math.max(0,have[need])/wanted}];}));
}
