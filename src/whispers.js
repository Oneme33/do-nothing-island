import {wishTally} from './wishes.js';
// What makes an island truly perfect is not on any list. Every island keeps five secrets out of eleven: two that ask you
// to look, two that ask you to do something, and one about knowing when. The residents only whisper about them.
export const SECRET_WORTH=4;
// Mostly watched at the island's own pace, and for long enough to mean it.
export const tookTime=s=>(s.watch?.total||0)>=600&&s.watch.slow/s.watch.total>=.75;
export const WHISPERS=[
 {id:'patience',kind:'look',title:'Op het tempo van het eiland',told:'Je keek bijna altijd op 1×, zoals zij het zelf ook beleefden.',hint:'De klok op het plein loopt het mooist op zijn eigen tempo.',live:true,done:tookTime},
 {id:'guests',kind:'look',title:'Twee stille gasten',told:'Je bleef zo lang stil dat er twee schuwe dieren tevoorschijn kwamen.',hint:'Er wonen hier meer gasten dan op de lijst staan. Ze houden niet van klikken.',done:s=>Object.keys(s.collectionRecords||{}).filter(id=>id.startsWith('quiet:')).length>=2},
 {id:'company',kind:'look',title:'Een eindje mee',told:'Je liep met iemand mee, zonder haast en zonder reden.',hint:'Iemand zou best een eindje willen lopen. Samen is gezelliger.',done:s=>(s.whispers?.walked||0)>=40},
 {id:'portrait',kind:'look',title:'Voor op de schoorsteen',told:'Je maakte een ansichtkaart van het eiland.',hint:'Er hangt een leeg lijstje in het raadhuis. Niemand weet wat erin moet.',done:s=>!!s.whispers?.portrait},
 {id:'blossom',kind:'do',title:'De oude boom bloeit',told:'Drie buien, en de oude boom wist weer hoe het moest.',hint:'De oude boom heeft dorst. Eén bui is niet genoeg.',done:s=>!!s.discoveries?.includes('old-tree-bloom')},
 {id:'lights',kind:'do',title:'Het jaarlijkse lichtfeest',told:'Je blies een bestaand kampvuur aan, en nu vieren ze het elk jaar.',hint:'Wie een kampvuur aanwakkert, krijgt er misschien een feest voor terug.',done:s=>!!s.discoveries?.includes('fire-tradition')},
 {id:'rescue',kind:'do',title:'Net op tijd',told:'Er brandde iets, en jij liet het regenen.',hint:'Wie “brand” roept, kijkt daarna naar de lucht.',done:s=>(s.influence?.rescues||0)>0||!!s.whispers?.quenched},
 {id:'hands',kind:'do',title:'Alle vijf de vingers',told:'Vuur, regen, een duwtje, een beving en een redding: ze kennen je hele hand.',hint:'Een hand heeft vijf vingers, en ze kunnen allemaal iets anders.',done:s=>['fire','rain','nudge','rumble'].every(kind=>(s.influence?.[kind]||0)>0)&&((s.influence?.rescues||0)>0||!!s.whispers?.quenched)},
 {id:'first',kind:'when',title:'Het allereerste vraagteken',told:'De eerste die iets vroeg, kreeg meteen antwoord.',hint:'De eerste die iets durft te vragen, vergeet het antwoord nooit.',done:s=>s.wishes?.first??(wishTally(s,'helped')>=3)},
 {id:'letgo',kind:'when',title:'Loslaten',told:'Je was er toen het nodig was, en de laatste drie eeuwen liet je ze hun gang gaan.',hint:'Ooit redden ze zich zelf. Merk jij wanneer?',live:true,done:s=>wishTally(s,'helped')>=5&&s.year-(s.interventionLedger?.at(-1)?.year||0)>=300},
 {id:'modest',kind:'when',title:'Nee, dank je',told:'Je sloeg een cadeau af. Ze begrepen het, na enig overleg.',hint:'Wie nooit nee zegt, krijgt vanzelf een derde klokkentoren.',done:s=>(s.commissions?.declined||0)>0}
];
const whisperHash=(seed,k)=>{let h=Math.imul((seed>>>0)^Math.imul(k+31,0x9e3779b1),0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return((h^h>>>16)>>>0)/4294967296;};
export function whispersOf(s){
 const pick=(kind,n,salt)=>WHISPERS.filter(w=>w.kind===kind).map((w,i)=>({w,rank:whisperHash(s.seed,salt+i)})).sort((a,b)=>a.rank-b.rank).slice(0,n).map(p=>p.w);
 return[...pick('look',2,0),...pick('do',2,10),...pick('when',1,20)];
}
export function ensureWhispers(s){return s.whispers??={found:{},walked:0};}
// Once found, a secret stays found. Two of them can only be judged at the very end.
export function whisperStates(s){const found=s.whispers?.found||{};return whispersOf(s).map(w=>({...w,found:w.live?!!w.done(s):!!found[w.id]||!!w.done(s)}));}
export function advanceWhispers(s){
 if(s.ending)return;const state=ensureWhispers(s);
 for(const w of whispersOf(s))if(!w.live&&!state.found[w.id]&&w.done(s)){state.found[w.id]=s.year;s.log(`Een geheim van het eiland: ${w.title}. ${w.told}`,'delight');}
}
// One whisper at a time, and somebody else's turn every century or so.
export function whisperNow(s){const open=whisperStates(s).filter(w=>!w.found);return open.length?open[Math.floor(s.year/110)%open.length].hint:'Niemand fluistert meer. Je weet alles al.';}
