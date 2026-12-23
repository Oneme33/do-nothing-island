import {ENDINGS} from './story.js';
import {CHALLENGE_CATALOG} from './challenges.js';
import {nl} from './language.js';
import {TREASURE_CATALOG} from './coast.js';
import {QUIET_CATALOG} from './quiet.js';
import {CENTURY_CATALOG} from './centuries.js';
import {ODD_CATALOG} from './dwellers.js';
import {REGULAR_CATALOG} from './regulars.js';

export const COLLECTION_STORAGE_KEY='do-nothing-island-collection-v1';
const endingHints={artists:'Een eiland vol beroemde makers kiest misschien voor de kunst.',funfair:'Wie houdt van dieren, draaimolens en feest…',seafarers:'Bezoekers, buren en veerboten verbinden een eiland met de wereld.',independent:'Soms is blijven kijken genoeg.',sanctuary:'Misschien hoeft vooruitgang niet alles te vullen.',miracles:'Wat als de hemel deel van de begroting wordt?',fortress:'Een onrustige grond laat sporen in een cultuur.',phoenix:'As kan het begin van iets moois zijn.',retreat:'Een stap terug kan ook een toekomst zijn.','last-drop':'Er bestaat een grens aan winnen van de zee.'};
export const SECRET_CATALOG=[
 {discovery:'old-tree-bloom',title:'Hij wist nog hoe het moest',description:'Na drie gerichte regenbuien bloeit de oude boom. De bloesem blijft als herinnering.',hint:'Misschien herinnert een oude vriend zich de lente nog.'},
 {discovery:'quake-volcano',title:'De slapende berg',description:'Een beving bij de vulkaan veroorzaakte een uitbarsting. As verrijkte de grond.',hint:'Sommige slapende reuzen voelen de grond bewegen.'},
 {discovery:'rain-quake',title:'De grond stroomt',description:'Een beving na regen werd een modderstroom. Een laag vruchtbaar slib bleef achter.',hint:'Wat doet bewegende grond die pas nog doorweekt raakte?'},
 {discovery:'landslide',title:'Wat er onder de berg zit',description:'Een aardverschuiving legde gesteente bloot. De bouwers vonden er een steengroeve.',hint:'Een berg bewaart meer dan alleen een uitzicht.'},
 {discovery:'uplift',title:'Land uit de zee',description:'Een beving tilde de kust op. Er ontstond nieuw land zonder inpoldering.',hint:'De zee hoeft niet altijd te vertrekken door een pomp.'},
 {discovery:'rift',title:'De overkant bleef liggen',description:'Een beving opende een kloof. Een brug kan de twee kanten weer verbinden.',hint:'De grond onthoudt herhaalde onrust.'},
 {discovery:'spring',title:'De verborgen bron',description:'Een beving opende een blijvende zoetwaterbron.',hint:'Soms ligt het antwoord op dorst onder je voeten.'},
 {discovery:'fire-tradition',title:'Een feest dat terugkomt',description:'Een bestaand kampvuur werd een jaarlijkse traditie. Ook vuur tijdens een feest kan zo een lichtfeest worden.',hint:'Een vuurplaats kent misschien een tweede begin. Er mogen hapjes bij.'}
];
export const COLLECTION_CATALOG=[
 ...Object.entries(ENDINGS).map(([id,ending])=>({id:`ending:${id}`,group:'endings',title:nl(ending.title),description:nl(ending.description),hint:endingHints[id]})),
 {id:'moment:manor',group:'moments',title:'De eerste grote voordeur',description:'De eerste hut groeide uit tot een landhuis. De sleutel bleef in de familie.',hint:'Ook een bescheiden voordeur kan ambities krijgen.'},
 {id:'moment:palace',group:'moments',title:'Van hut tot paleis',description:'Op de plek van de eerste hut staat nu een paleis, met tuinen en bijzonder veel gordijnen.',hint:'Sommige uitbouwen lopen een beetje uit de hand.'},
 {id:'moment:generations',group:'moments',title:'Tien keer de sleutel',description:'Tien generaties hebben de sleutel van het eerste huis doorgegeven.',hint:'Niet alles wat groeit, staat op de kaart.'},
 {id:'moment:volcano',group:'moments',title:'De berg heeft een mening',description:'Je zag een vulkaan ontwaken. De bouwers houden de gratis steen.',hint:'Niet iedere berg blijft voor altijd stil.'},
 {id:'moment:rebirth',group:'moments',title:'Sterker uit de as',description:'Een uitgebrand gebouw werd herbouwd in steen. De oude brand bleef in de gevel herdacht.',hint:'Een ruïne hoeft geen eindpunt te zijn.'},
 {id:'moment:letter',group:'moments',title:'Post van het vorige eiland',description:'Een fles met een brief van een eiland dat je al kende. Bij helder weer ligt het aan de horizon.',hint:'Wie ooit ergens anders keek, krijgt soms nog post.'},
 {id:'moment:waterfront',group:'moments',title:'De wijk komt terug',description:'Een overstroomde wijk heropende met hoogwaterstrepen en sterkere funderingen.',hint:'Zoek een nieuw begin waar het water net vertrokken is.'},
 {id:'intervention:fire',group:'interventions',title:'Het eerste vuur',description:'Je eerste vonk werd een kampvuur, een verhaal en een gewoonte om naar te kijken.',hint:'Soms begint een traditie met één klein vuur.'},
 {id:'intervention:rain',group:'interventions',title:'De eerste regen',description:'Je eerste bui trok irrigatieslootjes en een beetje vertrouwen door de akkers.',hint:'Een droge akker onthoudt de eerste regen.'},
 {id:'intervention:nudge',group:'interventions',title:'Het eerste duwtje',description:'Eén klein duwtje gaf een gebouw een aanbouw, een verhaal en een eigen idee.',hint:'Een huis kan soms wel een extra kamer gebruiken.'},
 {id:'intervention:rumble',group:'interventions',title:'De eerste beving',description:'Je eerste beving leerde de bewoners voorzichtiger bouwen. De scheuren bleven in het geheugen.',hint:'De grond hoeft maar één keer te bewegen.'},
 {id:'intervention:rescues',group:'interventions',title:'De eerste redding',description:'Je eerste redding werd een verhaal dat ze elkaar op het plein bleven vertellen.',hint:'Er is altijd wel ergens iets dat aandacht nodig heeft.'},
 {id:'intervention:all',group:'interventions',title:'Het volledige handpalet',description:'Vuur, regen, een duwtje, een beving en een redding: dit eiland kent je hele repertoire.',hint:'Misschien past elke soort hulp wel een keer op dit eiland.'},
 {id:'intervention:many',group:'interventions',title:'De hand die bleef',description:'Vijfentwintig ingrepen later is de Hand geen bezoek meer, maar een weerbericht met meningen.',hint:'Blijf je wel eens vaker dan je van plan was?'},
 ...SECRET_CATALOG.map(secret=>({...secret,id:`secret:${secret.discovery}`,group:'secrets'})),
 ...TREASURE_CATALOG.map(t=>({id:`treasure:${t.id}`,group:'treasures',title:t.title,description:t.description,hint:t.hint})),
 ...QUIET_CATALOG.map(({id,title,description,hint})=>({id:`quiet:${id}`,group:'quiet',title,description,hint})),
 ...CENTURY_CATALOG,
 ...ODD_CATALOG,
 ...REGULAR_CATALOG,
 ...CHALLENGE_CATALOG.map(goal=>({id:`challenge:${goal.id}`,group:'challenges',title:goal.title,description:goal.description,hint:goal.experiment?'Een ongewoon idee van een eiland wacht op uitvoering.':'Sommige eilanden hebben een klein extra idee. Zoek hun uitdagingen op.'}))
];
export const COLLECTION_GROUPS={endings:'Eindes',moments:'Bijzondere momenten',interventions:'Jouw ingrepen',challenges:'Uitdagingen',secrets:'Geheimen',treasures:'Schatten',quiet:'Stille gasten',centuries:'Eeuwmomenten',odd:'Rare huizen',faces:'Bekende gezichten'};
const validCollectionRecord=r=>r&&Number.isInteger(r.seed)&&r.seed>=0&&r.seed<=0xffffffff&&Number.isInteger(r.year)&&r.year>=1;
export function readCollection(raw){
 const result={version:1,entries:{}};let parsed;
 try{parsed=typeof raw==='string'?JSON.parse(raw):raw;}catch{return result;}
 if(parsed?.version!==1||!parsed.entries||typeof parsed.entries!=='object')return result;
 for(const {id} of COLLECTION_CATALOG){const record=parsed.entries[id];if(validCollectionRecord(record))result.entries[id]={seed:record.seed,year:record.year};}
 return result;
}
export function mergeCollections(target,source){
 let changed=false;
 for(const {id} of COLLECTION_CATALOG){const record=source.entries?.[id];if(!target.entries[id]&&validCollectionRecord(record)){target.entries[id]={seed:record.seed,year:record.year};changed=true;}}
 return changed;
}
export function advanceCollection(s){
 s.collectionRecords ||= {};
 const remember=(id,year=s.year)=>{if(!Number.isInteger(s.collectionRecords[id]))s.collectionRecords[id]=Number.isInteger(year)&&year>0?year:s.year;};
 if(s.outcome&&ENDINGS[s.outcome.id])remember(`ending:${s.outcome.id}`,s.outcome.year);
 for(const goal of s.challenges?.goals||[])if(goal.status==='completed'&&CHALLENGE_CATALOG.some(g=>g.id===goal.id))remember(`challenge:${goal.id}`,goal.completedAt);
 for(const secret of SECRET_CATALOG){
  if(!s.discoveries?.includes(secret.discovery))continue;
  const field={'old-tree-bloom':'bloomYear','quake-volcano':'volcanicAshYear','rain-quake':'mudflowYear',landslide:'landslideYear',uplift:'upliftedYear',rift:'riftYear',spring:'springYear','fire-tradition':'traditionYear'}[secret.discovery];
  const evidence=s.land.find(t=>Number.isInteger(t[field]));
  remember(`secret:${secret.discovery}`,s.discoveryRecords?.[secret.discovery]?.year||evidence?.[field]);
 }
 for(const odd of Object.values(s.oddHomes||{}))if(ODD_CATALOG.some(c=>c.id===`odd:${odd.id}`))remember(`odd:${odd.id}`,odd.year);
 for(const t of s.coast?.treasures||[])if(TREASURE_CATALOG.some(c=>c.id===t.id))remember(`treasure:${t.id}`,t.year);
 const home=s.tile(-1,1),building=home?.building==='ruins'?home.rebuildFrom:home?.building;
 if(['manor','palace'].includes(building))remember('moment:manor',s.snapshots.find(p=>p.label==='The first manor')?.year||(building==='manor'?home.builtYear:s.year));
 if(building==='palace'||s.court)remember('moment:palace',s.snapshots.find(p=>p.label==='The palace and its gardens')?.year||home.builtYear);
 const tenth=s.family?.generations.find(p=>p.generation>=10&&!p.reconstructed);if(tenth)remember('moment:generations',tenth.since);
 if(s.volcanoActiveUntil>0)remember('moment:volcano');
 if(s.rebuiltFires>0)remember('moment:rebirth',s.land.find(t=>t.rebuiltYear&&t.material==='stone')?.rebuiltYear);
 const repaired=s.land.find(t=>t.floodMemorial);if(repaired)remember('moment:waterfront',repaired.rebuiltYear);
 // A first intervention is a reward in itself: the island remembers the kind of help you brought.
 const first={fire:'intervention:fire',rain:'intervention:rain',nudge:'intervention:nudge',rumble:'intervention:rumble',rescues:'intervention:rescues'};
 for(const [kind,id] of Object.entries(first))if((s.influence?.[kind]||0)>0){
  const touch=s.interventionLedger?.find(e=>e.type===kind||(kind==='rescues'&&e.type==='repair'));
  remember(id,touch?.year);
 }
 if(Object.keys(first).every(kind=>(s.influence?.[kind]||0)>0))remember('intervention:all');
 if((s.interferences||0)>=25)remember('intervention:many');
 return s.collectionRecords;
}
export function collectIsland(collection,s){
 const facts=advanceCollection(s);let changed=false;
 for(const {id} of COLLECTION_CATALOG){const year=facts[id];if(!collection.entries[id]&&Number.isInteger(year)&&year>=1){collection.entries[id]={seed:s.seed,year};changed=true;}}
 return changed;
}
// What this visitor has not met on any island yet: an ending, two of the moments a century can bring, and a surprise.
export function missedThings(collection,seed=0){
 const open=group=>COLLECTION_CATALOG.filter(e=>e.group===group&&!collection.entries[e.id]),picked=[];
 const take=(group,salt)=>{const list=open(group).filter(e=>!picked.includes(e));if(list.length)picked.push(list[((Math.imul((seed>>>0)+salt*977,2654435761)>>>0)>>>7)%list.length]);};
 take('endings',1);take('centuries',2);take('centuries',3);take('quiet',4);
 for(const [i,group] of ['odd','faces','secrets','treasures','centuries','challenges'].entries())if(picked.length<5)take(group,5+i);
 return{list:picked,seen:COLLECTION_CATALOG.filter(e=>collection.entries[e.id]).length,all:COLLECTION_CATALOG.length};
}
// Silhouettes on a 24 by 24 field: just enough to wonder about.
const SHADOWS={
 'century:frozen-sea':'M3 17h18l-2 3H5zM12 3v11M7 6l10 5M17 6 7 11','century:lost-whale':'M2 14c1-5 6-7 11-6 4 1 6 3 6 6l3-3 1 1-3 6c-6 3-15 3-18-4zM9 7V3M7 4l2-2 2 2',
 'century:cheese-quarrel':'M2 15 15 6c4 1 6 4 6 9v4H2z','century:no-lanterns':'M8 7h8l2 10H6zM9 4h6v2H9zM8 18h8v2H8z','century:geese':'M4 9l5-3 2 2-3 1c0 4 3 5 7 4l6-1c-1 5-5 7-9 7-5 0-7-4-6-9z',
 'century:long-table':'M1 9h22v3h-2v8h-2v-8H5v8H3v-8H1zM5 4h3v4H5zM11 3h2v5h-2zM16 5h3v3h-3z','century:pumpkin':'M12 7c8-3 11 2 10 7s-5 7-10 7-9-2-10-7 2-10 10-7zM11 6V2h3l-1 4z',
 'century:elephant':'M3 12c0-5 4-7 9-7 3 0 4 1 5 2 4 0 5 3 5 7v4h-2v-5l-2 1v6h-3v-4H9v4H6v-4c-2-1-3-2-3-4z','century:fog':'M3 7h13v2H3zM7 11h14v2H7zM2 15h15v2H2zM8 19h11v2H8z',
 'century:comet':'M16 12l2 3 4 1-3 3 0 4-3-2-4 2 1-4-3-3 4-1zM2 2l10 10M7 2l7 8M2 7l8 7','century:tubs':'M2 11h20v2c0 4-3 6-6 6H8c-3 0-6-2-6-6zM5 10V5c0-3 4-3 4 0H7v5zM7 20h2v2H7zM15 20h2v2h-2z',
 'century:no-screens':'M2 5h20v12H2zM8 19h8v2H8z','century:nothing-day':'M2 6c4 8 16 8 20 0l-1 6c-4 5-14 5-18 0zM2 3v17M22 3v17','century:long-scarf':'M7 3h10v5H7zM8 8h4v13H8zM14 8h3v9h-3z',
 'quiet:deer':'M7 11h9l3-4V2l2 3 2-2-1 5-3 5v8h-2v-6H9v6H7l-1-7zM6 11l-3 1','quiet:fox':'M3 5l4 3h6l4-3 1 7-8 8-8-8z','quiet:seals':'M2 19c3-8 9-6 12-11 1-3 6-3 6 1 0 5-4 10-9 10z','quiet:whale':'M2 14c1-5 6-7 11-6 4 1 6 3 6 6l3-3 1 1-3 6c-6 3-15 3-18-4z',
 'quiet:aurora':'M2 18C5 6 8 20 11 8s5 8 7-2l4 0v14H2z','quiet:meteors':'M3 3l9 9-2 2zM12 2l8 8-2 2zM3 13l7 7-2 2z',
 endings:'M2 17c3-4 17-4 20 0-3 4-17 4-20 0zM11 3h2v11h-2zM13 3l7 3-7 3z',centuries:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',quiet:'M12 11c4 0 7 4 6 7s-4 2-6 2-5 1-6-2 2-7 6-7zM5 7h3v4H5zM9 3h3v5H9zM14 4h3v5h-3z',
 faces:'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21c0-6 3-9 7-9s7 3 7 9z',
 odd:'M4 21V10H2L12 2l4 3V3h3v5l3 2h-2v11h-6v-6h-4v6z',secrets:'M8 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 10l10 9-2 2-2-2-2 1-1-3-5-5z',treasures:'M3 10c0-6 18-6 18 0zM3 11h18v9H3zM10 9h4v5h-4z',challenges:'M5 2h2v20H5zM8 3h12l-3 5 3 5H8z'
};
export const shadowOf=entry=>SHADOWS[entry.id]||SHADOWS[entry.group]||SHADOWS.centuries;
