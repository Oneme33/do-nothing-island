import {currentRelative,ensureFamily,islanderAt} from './family.js';
// Walk along with one of the residents: who they are and what goes through their head on the way.
const residentHash=(a,b)=>{const n=Math.sin(a*91.7+b*37.3)*19283.7;return n-Math.floor(n);};
const PLACE_KIND={forest:'woods',park:'woods',tree:'woods','original-tree':'oldTree',beach:'beach',farm:'farm',garden:'farm','royal-garden':'woods',market:'shop',shop:'shop',bakery:'bread',cafe:'bread','ice-cream':'bread',school:'learn',library:'learn','science-center':'learn',museum:'learn',observatory:'learn',factory:'work',workshop:'work',powerplant:'work',pump:'work',warehouse:'work',church:'church',cathedral:'church',monastery:'church',statue:'statue',monument:'statue',hut:'home',house:'home',townhouse:'home',tower:'home',manor:'home',palace:'palace',theater:'fun',fairground:'fun',playground:'fun',circus:'fun',zoo:'fun','theme-park':'fun',pool:'beach',harbor:'harbor',dock:'harbor',lighthouse:'harbor','town-square':'square','palace-square':'palace','campus-square':'learn',well:'square',campfire:'square',bonfire:'square'};
export const THOUGHTS={
 woods:['Even naar het groen. Daar stelt niemand vragen.','Deze boom stond hier gisteren ook al. Betrouwbaar.','Ik ga niet wandelen. Ik ga staan, maar dan verderop.'],
 oldTree:['Ik zeg even goedemorgen tegen de oude boom. Je weet maar nooit.','De oude boom heeft vandaag weer niets gezegd. Wijs, hoor.'],
 beach:['Handdoek. Boterham. Verder heb ik geen plan.','De zee is er nog. Dat scheelt.','Ik ga kijken of het water nog nat is.'],
 farm:['De kool groeit sneller dan ik loop.','Even de wortels gedag zeggen.','Als het regent, was dat mijn idee.'],
 shop:['Ik heb niets nodig. Dus ik ga even kijken.','Eén ding kopen. Hooguit vier.','Wat ruilen we vandaag? Meningen zijn gratis.'],
 bread:['Brood. En misschien iets erbij. Zeker iets erbij.','Ik ruik het al. Nu kan ik niet meer terug.','Even zitten. Dat was toch al het plan.'],
 learn:['Ik ga iets leren. Of doen alsof.','Er staat vast ergens in een boek waarom ik hier loop.','Vandaag wil ik één ding weten. Nog geen idee welk.'],
 work:['Naar het werk. In mijn eigen tempo, dat staat in het contract.','Als ik langzaam loop, is de pauze dichterbij.','Iemand moet het doen. Vandaag loop ik er alvast heen.'],
 church:['De klok loopt voor. Of ik loop achter.','Even stil zijn met een heleboel mensen.'],
 statue:['Dat beeld kijkt me al jaren aan.','Later wil ik ook een beeld. Met de goede neus.'],
 home:['Bijna thuis. De soep roept.','Het dak staat er nog op. Goed begin.','Als ik binnen ben, ga ik eerst een tijdje zitten.'],
 palace:['Eens kijken of ze daar ook gewoon stof hebben.','Al die gordijnen. Wie wast dat?'],
 fun:['Ik ga alleen even kijken. Dat zei ik vorige keer ook.','Eén rondje. Daarna nog één rondje.'],
 harbor:['Er komt vast een boot aan. Of juist niet, ook mooi.','De meeuwen weten altijd alles eerder.'],
 square:['Op het plein staat altijd iemand die het beter weet.','Even horen wat er vandaag niet gebeurd is.'],
 building:['Ik ga kijken hoe anderen werken. Heel leerzaam.','Er wordt gebouwd. Ik heb er al een mening over.'],
 fire:['Brand! Waar is mijn emmer?','Rennen. Maar wel netjes.'],
 road:['Mooi weer om ergens nog niet te zijn.','Deze weg ging vroeger om een boom heen. Nu ga ik eromheen, uit gewoonte.','Links of rechts? Rechtdoor. Ook goed.','Ik heb de tijd. Ik heb hem van niemand geleend.','Zal ik groeten? Ik groet. Te laat.','Er zit een steentje in mijn schoen. Het mag blijven.'],
 watched:['Ik heb het gevoel dat er iemand meeloopt.','Is daar iemand? Nee? Gezellig.'],
 inside:['is even binnen. Je hoort kopjes.','is binnen. De deur ging zachtjes dicht.','zit binnen aan tafel. Over een momentje gaan we weer.'],
 leaving:['Zo. Genoeg binnen geweest voor vandaag.','Waar was ik gebleven? O ja. Buiten.'],
 visiting:['Hier blijf ik even staan. Dat mag gewoon.','Mooi hoor. Ik ga niets doen, maar wel hier.'],
 storm:['Wie dit weer heeft besteld, mag het terugbrengen.','Mijn hoed is al thuis. Nu ik nog.'],
 night:['De maan loopt ook mee. Dat scheelt een lamp.','Iedereen slaapt. Bijna iedereen. Ik niet, dus.'],
 winter:['Mijn sokken hebben sokken aan.','Sneeuw. Eindelijk zie ik waar ik geweest ben.'],
 summer:['Te warm om te haasten. Gelukkig haastte ik al niet.','Ik loop van schaduw naar schaduw.'],
 autumn:['Elk blad dat valt, hoef ik niet meer te tellen.','De wind doet het harken. Prima verdeling.'],
 spring:['Alles bloeit. Ik moet ervan niezen.','Iemand heeft het gras weer aangezet.']
};
// Someone keeps their name and trade for a lifetime; every few people it is one of the founding family.
export function residentOf(s,index){
 const family=ensureFamily(s),life=Math.floor((s.year-1)/48+residentHash(index,s.seed%97)),keyholder=index===(s.seed+life)%9;
 if(keyholder){const p=currentRelative(s);return{index,name:p.name,lastName:p.lastName,occupation:p.occupation,quirk:p.quirk,bond:'Heeft de sleutel van het eerste huis.'};}
 const person=islanderAt(s,index*64+life),kin=residentHash(index+life,s.seed%53)<.16;
 return{index,...person,lastName:kin?family.lastName:person.lastName,bond:kin?'Nazaat van de eerste familie.':''};
}
export function thoughtFor(s,step,{turn=0,light={},index=0}={}){
 const pick=kind=>{const list=THOUGHTS[kind];return list[Math.floor(residentHash(index+turn*3.7,kind.length+turn))%list.length]||list[(turn+index)%list.length];};
 if(!step)return pick('road');
 if(step.stage==='inside')return pick('inside');
 const target=step.target;
 if(target?.fire)return pick('fire');
 if(step.stage==='leaving')return pick('leaving');
 // The first thing people notice is you; after that the weather and the road take turns with where they are going.
 if(turn===1)return pick('watched');
 if(turn%3===2){
  if(s.storm)return pick('storm');if(light.night)return pick('night');
  const season=['winter','summer','autumn','spring'].find(n=>(light[n]||0)>.6);if(season&&turn%2===0)return pick(season);
  return pick('road');
 }
 if(step.stage==='visiting'&&turn%2)return pick('visiting');
 return pick(target?.buildSite?'building':PLACE_KIND[target?.building]||'road');
}
