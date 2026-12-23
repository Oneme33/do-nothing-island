// Nothing big happens behind your back: what is going on outside the picture gets a small sign at the edge.
const calmRoom=r=>r.width<600?{left:30,right:30,top:104,bottom:176}:{left:80,right:44,top:100,bottom:96};
// What is worth a sign: the moment of the century, the fair, a party and a fire that is still burning.
export function newsOf(r){
 const s=r.sim,list=[];if(s.ending)return list;
 if(r.moment&&r.moment.going==null)list.push({kind:'moment',x:r.moment.a.x,y:r.moment.a.y});
 if(r.fair&&r.fair.leave==null)list.push({kind:'moment',x:r.fair.a.x,y:r.fair.a.y});
 if(s.festival&&Number.isFinite(s.festival.x))list.push({kind:'party',x:s.festival.x,y:s.festival.y});
 const gift=(r.visibleTiles||[]).find(t=>t.commissioned&&(t.buildSite||r.giftNews&&r.giftNews.x===t.x&&r.giftNews.y===t.y));if(gift)list.push({kind:'gift',x:gift.x,y:gift.y});
 const fire=(r.visibleTiles||[]).find(t=>t.fire);if(fire)list.push({kind:'fire',x:fire.x,y:fire.y});
 return list;
}
export function edgeSigns(r){
 if(r.posing||r.farewell||r.follow||r.flight||!r.origin)return[];
 const m=calmRoom(r),out=[],wish=r.wishResidentPoint?.();
 for(const n of newsOf(r)){
  const p=r.point(n.x,n.y),y0=p.y-14*r.zoom;if(p.x>m.left-14&&p.x<r.width-m.right+14&&y0>m.top-46&&y0<r.height-m.bottom+40)continue;
  let x=Math.max(m.left,Math.min(r.width-m.right,p.x)),y=Math.max(m.top,Math.min(r.height-m.bottom,y0));
  // Signs do not lie on top of each other, nor on somebody's question mark.
  for(const q of [...out,...(wish?.edge?[wish]:[])])if(Math.hypot(q.x-x,q.y-y)<36)y=q.y+(y>r.height/2?-38:38);
  out.push({...n,x,y,tx:n.x,ty:n.y,angle:Math.atan2(y0-y,p.x-x)});if(out.length===2)break;
 }
 return out;
}
export function pickEdge(r,x,y,reach=24){return edgeSigns(r).find(e=>Math.hypot(e.x-x,e.y-y)<=reach)||null;}
export function drawEdges(r){
 const c=r.ctx;for(const e of edgeSigns(r)){
  const beat=r.reduced?1:1+Math.sin(r.time*3.2)*.05,dx=Math.cos(e.angle),dy=Math.sin(e.angle);c.save();c.translate(e.x,e.y);c.scale(beat,beat);
  r.poly([[dx*22,dy*22],[dx*14-dy*5,dy*14+dx*5],[dx*14+dy*5,dy*14-dx*5]],'#6f855c');r.ellipse(0,1.4,15.4,15.4,'#3d4a3a22');r.ellipse(0,0,15,15,'#fbf9ec');
  if(e.kind==='fire'){r.poly([[0,-9],[5,-1.6],[5.4,3.6],[2.6,7.4],[-2.6,7.4],[-5.4,3.6],[-4,-1.4],[-1.6,-2.8]],'#d9633f');r.poly([[.2,-1.6],[2.8,3],[1.6,6.6],[-1.8,6.6],[-2.6,3]],'#f0c35a');}
  else if(e.kind==='gift'){r.rect(-6,-2.6,12,9,'#d4644f');r.rect(-7,-5.4,14,3.4,'#c64a42');r.rect(-1.2,-5.4,2.4,11.8,'#f2d36b');r.ellipse(-2.8,-7,2.8,1.7,'#f2d36b');r.ellipse(2.8,-7,2.8,1.7,'#f2d36b');}
  else if(e.kind==='party'){for(const [i,x] of [-6,0,6].entries())r.poly([[x-3,-4],[x+3,-4],[x,3.6]],['#c9604c','#e2b955','#5f8a99'][i]);r.line([[-10,-4.4],[10,-4.4]],'#8a7a5c',1);}
  else{const pts=[];for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?3.6:8.6;pts.push([Math.cos(a)*q,Math.sin(a)*q]);}r.poly(pts,'#d9a441');}
  c.restore();
 }
}
