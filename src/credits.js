import {islandIdentity} from './identity.js';
import {TREASURE_CATALOG} from './coast.js';
import {nl} from './language.js';
import {wishTally} from './wishes.js';
import {currentScores} from './finale.js';
// Credits written from this island's own history, for the end card.
const credHash=(a,b=0)=>{const n=Math.sin(a*91.17+b*57.3)*43758.5453;return n-Math.floor(n);};
const credPick=(s,list,salt)=>list[Math.floor(credHash((s.seed>>>0)%9973,salt)*list.length)];
const nlNumber=n=>n>=1e6?`${(n/1e6).toFixed(1).replace('.',',')} miljoen`:Math.round(n).toLocaleString('nl-NL');
function islandAnimal(s){
 if(s.land.some(t=>t.building==='zoo'))return'de giraf, die alles van bovenaf zag';
 if((s.wishes?.history||[]).some(w=>w.kind==='sheep'))return'schaap Bertha, van het schuurdak';
 if(s.coast?.lighthouse)return'de vuurtorenkat en haar trap';
 return credPick(s,['een eend met ambitie','de haan die leerde klokkijken','een meeuw met een patatverleden'],3);
}
export function creditsFor(s){
 const id=islandIdentity(s),family=s.family,o=s.outcome||{},helped=wishTally(s,'helped'),unasked=Math.max(0,(s.interferences||0)-helped);
 const houses=s.houses.length,towers=s.houses.filter(t=>t.building==='tower').length,years=s.year,pop=Math.floor(s.population);
 const keur=currentScores(s,o.scores);
 const treasure=TREASURE_CATALOG.find(t=>t.id===s.coast?.treasures?.[0]?.id);
 const influence=s.influence||{},gestures={fire:'vuur',rain:'regen',nudge:'een duwtje',rumble:'bevingen',rescues:'reddingen'};
 const dominant=Object.keys(gestures).filter(kind=>(influence[kind]||0)>0).sort((a,b)=>(influence[b]||0)-(influence[a]||0))[0];
 const lines=[
  {kind:'title',text:id.name,sub:nl(o.title||'Een eilandverhaal')},
  {kind:'head',text:'In de hoofdrol'},
  {kind:'line',text:`${nlNumber(pop)} eilanders`,sub:'die het allemaal zelf bedachten (min of meer)'},
  {kind:'line',text:`Familie ${family?.lastName||'van het eerste huis'}`,sub:`${family?.generations.length||1} generaties sleutelhouders`},
  {kind:'head',text:'Bijrollen'},
  {kind:'line',text:'De oude boom',sub:'was er als eerste, en is er nog'},
  ...(s.origin?[{kind:'line',text:s.origin.name,sub:'het oudste spoor van dit eiland'}]:[]),
  {kind:'line',text:islandAnimal(s)},
  ...(treasure?[{kind:'line',text:treasure.title,sub:'gevonden, gepoetst en in het museum gezet'}]:[]),
  ...(s.court?[{kind:'line',text:'Het kasteel',sub:credPick(s,['met meer kamers dan mensen','en een trap die nooit ophoudt','dat elke eeuw een stukje groter werd'],5)}]:[]),
  {kind:'head',text:'De eilandkeur'},
  {kind:'award',text:keur.level.title,sub:`${keur.total} van 100 · ${keur.done} van ${keur.items} dingen erop en eraan`},
  {kind:'head',text:'Prijzen'},
  {kind:'award',text:'Langste vergadering',sub:`de gemeenteraad, ${nlNumber(years/3)} uur over de kleur van de bankjes`},
  {kind:'award',text:'Mooiste dak',sub:`familie ${credPick(s,['Bos','Visser','de Boer','Steen','van Dijk'],7)}, voor ‘onverwacht petrol’`},
  {kind:'award',text:'Beste uitzicht',sub:s.land.some(t=>t.building==='watchtower')?'de uitkijktoren die jij liet bouwen':s.land.some(t=>t.building==='lighthouse')?'de vuurtorenwachter, elke ochtend':'iedereen die even op de heuvel ging zitten'},
  {kind:'head',text:'In cijfers'},
  {kind:'stat',text:'Gebakken broden',sub:nlNumber(pop*years*.6)},
  {kind:'stat',text:'Kopjes koffie op het plein',sub:nlNumber(pop*Math.max(1,years-40)*.4)},
  {kind:'stat',text:'Huizen',sub:`${nlNumber(houses)}${towers?`, waarvan ${towers} torenflats`:''}`},
  {kind:'stat',text:'Feesten',sub:`${s.partiesHeld||0}, waarvan ${Math.max(0,(s.partiesHeld||0)-1)} met taart`},
  {kind:'stat',text:'Keren dat iemand ‘wat was dát?’ riep',sub:nlNumber((s.interferences||0)*37+(s.fireCount||0)*12+3)},
  {kind:'head',text:'Met dank aan'},
  {kind:'thanks',text:s.interferences===0?'Jou, voor het geduld. Je deed helemaal niets, en dat was precies goed.':unasked===0?`Jou, voor ${helped} keer helpen. Ze vroegen het zelf, dus het telt niet.`:unasked>8?`De Hand, die echt niet kon stilzitten (${unasked} keer).`:`De Hand, voor ${helped} keer helpen en ${unasked} keer… nou ja.`},
  ...(dominant?[{kind:'line',text:`De hemel noemt je “${gestures[dominant]}”`,sub:`${influence[dominant]}× ${gestures[dominant]} · ${s.interferences||0} ingrepen in totaal`}]:[]),
  {kind:'line',text:o.quote?`“${nl(o.quote)}”`:'Einde.',sub:''},
  {kind:'end',text:'Do Nothing Island',sub:'Geen dieren of eilanders kwamen iets tekort tijdens het maken van dit eiland.'}
 ];
 return lines;
}
