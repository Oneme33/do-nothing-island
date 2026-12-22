// While the island grows, a compact diary keeps what stood where; at the end that becomes a film of twenty seconds.
export const FILM_STEP=20,FILM_SECONDS=20;
const stateOf=t=>[t.kind,t.building||'',t.architecture||'',(t.castle?1:0)|(t.road?2:0)|(t.material==='stone'?4:0)].join('|');
const remembered=new WeakMap();
// What the diary says each plot looks like after its last page.
function lastPage(s){
 let state=remembered.get(s);if(state?.film===s.film)return state;
 state={film:s.film,tiles:new Map()};for(const [,,changes] of s.film.frames)for(let i=0;i<changes.length;i+=3)state.tiles.set(`${changes[i]},${changes[i+1]}`,changes[i+2]);
 remembered.set(s,state);return state;
}
export function recordFilm(s,force=false){
 if(!s.film||s.film.v!==1||!Array.isArray(s.film.frames))s.film={v:1,names:[],frames:[]};
 const film=s.film,last=film.frames.at(-1);if(last&&(s.year<=last[0]||!force&&s.year-last[0]<FILM_STEP))return false;
 const state=lastPage(s),changes=[];state.names??=new Map(film.names.map((n,i)=>[n,i]));
 for(const t of s.tiles.values()){
  const name=stateOf(t);let i=state.names.get(name);if(i==null){i=film.names.length;film.names.push(name);state.names.set(name,i);}
  const id=`${t.x},${t.y}`;if(state.tiles.get(id)===i)continue;state.tiles.set(id,i);changes.push(t.x,t.y,i);
 }
 film.frames.push([s.year,Math.round(s.population),changes]);return true;
}
export const filmReady=s=>(s.film?.frames?.length||0)>=8;
