// People you can tell apart: a hat, a basket, a child by the hand, a stick, a small dog. Small, but readable.
import {weatherActive} from './weather.js';
const folkHash=(a,b)=>{const n=Math.sin(a*63.3+b*29.9)*31415.9;return n-Math.floor(n);};
const COATS=['#a18463','#d4c08a','#7a8d6b','#b89774','#d6d0ae','#b9705a','#6d8b96','#c79a4e','#857599','#5f7f6c'];
const HATTED=/boer|tuin|vis|imker|herder|molenaar|kapitein|schipper|postbode|mijn/i,BASKETED=/bak|markt|koop|kok|kaas|wever|kruiden|winkel/i;
// Who somebody is does not change halfway down the street: it follows from the resident and the era.
export function figureOf(s,index,occupation=''){
 const life=Math.floor((s.year-1)/48),h=folkHash(index+s.seed%61,life),k=folkHash(index*3+1,life+s.seed%37);
 let kind=h<.13?'parent':h<.24?'elder':h<.36?'dog':h<.44?'child':h<.6?'basket':h<.78?'hat':'plain';
 if(kind==='plain'||kind==='hat'){if(HATTED.test(occupation))kind='hat';else if(BASKETED.test(occupation))kind='basket';}
 return{kind,skirt:k<.42&&kind!=='child',coat:COATS[Math.floor(folkHash(index+7,life*3)*COATS.length)],small:COATS[5+Math.floor(k*5)],umbrella:folkHash(index,life+11)<.55,dog:['#8a6a4c','#e7e0d0','#4a4542','#c79a5c'][Math.floor(k*4)]};
}
const era=y=>y<600?0:y<1750?1:y<1920?2:3;
function hat(r,x,top,year,winter,coat){
 if(winter){r.ellipse(x,top+.3,2.2,1.6,'#b9604e');r.ellipse(x,top-1.4,.8,.8,'#f1ece0');return;}
 const e=era(year);
 if(e===2){r.rect(x-1.6,top-3.6,3.2,3.8,'#4b4a4c');r.line([[x-2.9,top+.3],[x+2.9,top+.3]],'#4b4a4c',1);r.line([[x-1.6,top-.7],[x+1.6,top-.7]],'#9a5a4c',.7);}
 else if(e===3){r.ellipse(x,top,2.2,1.3,coat);r.line([[x,top+.5],[x+3.2,top+.7]],coat,1);}
 else{r.ellipse(x,top+.4,4,1.4,'#d9bf7d');r.ellipse(x,top-.7,2,1.4,'#e5cf94');r.line([[x-1.8,top],[x+1.8,top]],'#a5683f',.6);}
}
function smallDog(r,x,y,color,run){
 r.ellipse(x,y+1,3.4,1,'#3d4a3a22');const wag=run*.9;
 for(const [d,f] of [[-1.7,1],[1.7,-1]])r.line([[x+d,y-1.2],[x+d+run*.7*f,y+.9]],color,.9);
 r.ellipse(x,y-2,2.7,1.4,color);r.ellipse(x+2.9,y-3.5,1.4,1.2,color);r.line([[x+2.3,y-4.2],[x+1.8,y-3]],'#3d352f',.8);r.ellipse(x+4.1,y-3.3,.5,.4,'#2f2a27');r.line([[x-2.5,y-2.5],[x-4.1,y-4.4+wag]],color,.9);
}
function umbrella(r,x,y,color){
 r.line([[x+2,y-6],[x+2,y-17]],'#6b5a4a',.7);r.poly([[x-4.8,y-14.4],[x-2.8,y-17.6],[x+2,y-19.2],[x+6.8,y-17.6],[x+8.8,y-14.4],[x+5.4,y-15.2],[x+2,y-14.2],[x-1.4,y-15.2]],color);r.line([[x+2,y-19],[x+2,y-14.4]],'#ffffff33',.6);
}
export function drawFolk(r,x,y,index,figure,right=true){
 const step=r.reduced?0:Math.sin(r.activityTime*5+index),winter=(r.light?.winter||0)>.6,s=r.sim,wet=s.storm>0||['shower','thunder'].includes(weatherActive(s)),side=right?1:-1,c=r.ctx;
 const body=(px,py,size,color,phase,skirt)=>{
  c.save();c.translate(px,py);c.scale(size,size);r.person(0,0,color,phase);
  if(skirt)r.poly([[-1.8,-5.4],[1.8,-5.4],[3.1,-1.1],[-3.1,-1.1]],color);
  if(winter)r.line([[-1.6,-7.6],[1.6,-7.6],[2.2,-5.4]],'#c98f55',1.1);
  c.restore();
 };
 if(figure.kind==='child'){
  // A child alone, with a balloon once balloons exist, and a stick to roll a hoop before that.
  body(x,y,.72,figure.small,index,false);
  if(s.year>=1850&&!wet){const sway=r.reduced?0:Math.sin(r.time*1.3+index)*1.4;r.line([[x+1.6,y-5],[x+3+sway,y-15]],'#8b8577',.4);r.ellipse(x+3+sway,y-17.4,2.3,2.8,['#d4644f','#e2c26a','#8fb0c4'][index%3]);r.ellipse(x+2.3+sway,y-18.4,.6,.9,'#ffffff88');}
  else{const q=x+side*4.6;c.beginPath();c.ellipse(q,y-2.2,2.7,2.7,0,0,Math.PI*2);c.strokeStyle='#8a6a45';c.lineWidth=.9;c.stroke();r.line([[x+side*1.4,y-4],[q,y-2.6]],'#8a6a45',.6);}
  return;
 }
 if(figure.kind==='elder'){
  // A little bent, white hair, never without the stick.
  body(x,y,.94,figure.coat,index,figure.skirt);r.ellipse(x,y-10.3,2,1.3,'#efece4');r.line([[x+side*2.2,y-5.6],[x+side*(3.7+step*.4),y+1]],'#6f553b',.9);r.line([[x+side*2.2,y-5.6],[x+side*1.2,y-6.1]],'#6f553b',.9);
  if(wet&&figure.umbrella)umbrella(r,x,y,'#5f7a88');return;
 }
 if(figure.kind==='parent'){body(x-side*4.4,y+1.2,.62,figure.small,index+2,false);r.line([[x-side*1.9,y-4.6],[x-side*3.4,y-3.6]],figure.coat,.9);}
 if(figure.kind==='dog'){const dx=x+side*7.5,dy=y+1.4;c.save();if(side<0){c.translate(dx,0);c.scale(-1,1);c.translate(-dx,0);}smallDog(r,dx,dy,figure.dog,step);c.restore();r.line([[x+side*2.3,y-4.4],[x+side*4.4,y-1.6],[dx+side*1.6,dy-3]],'#7a6a52',.4);}
 body(x,y,1,figure.coat,index,figure.skirt);
 if(figure.kind==='basket'){
  if(era(s.year)===3){const q=x-side*2.6;r.poly([[q-1.8,y-5],[q+1.8,y-5],[q+1.5,y-1.2],[q-1.5,y-1.2]],'#efe3c6');r.line([[q-1,y-5],[q,y-7],[q+1,y-5]],'#a89468',.5);r.ellipse(q-.6,y-5.4,1,.9,'#8aa765');}
  else{const q=x-side*2.8;r.poly([[q-2.5,y-4.6],[q+2.5,y-4.6],[q+1.8,y-1.8],[q-1.8,y-1.8]],'#b98f56');r.line([[q-2.3,y-4.6],[q,y-7.2],[q+2.3,y-4.6]],'#94703f',.7);r.ellipse(q-1,y-5,1.1,.9,'#c9604c');r.ellipse(q+.9,y-5.1,1.1,.9,'#e0b85a');}
 }
 if(figure.kind==='hat'||winter&&index%2===0)hat(r,x,y-11.1,s.year,winter,figure.coat);
 if(wet&&figure.umbrella)umbrella(r,x,y,['#b9604e','#5f7a88','#c79a4e','#6f8a5e'][index%4]);
}
