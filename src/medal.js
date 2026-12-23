import {localizeCanvasContext} from './localization.js';
// The inspection medal: a ribbon in the colours of the island, a scalloped rim, laurel and the engraved score. Flat colours only.
const medalMix=(hex,to,k)=>{const n=parseInt(hex.slice(1),16),m=parseInt(to.slice(1),16),part=s=>Math.round((n>>s&255)*(1-k)+(m>>s&255)*k);return`#${((1<<24)+(part(16)<<16)+(part(8)<<8)+part(0)).toString(16).slice(1)}`;};
// Drawn on a sheet of 120 by 150, with the middle of the coin at (60, 92).
export function drawMedal(c,{color='#e2b84a',score=0,main='#d4644f',second='#fbf7ec',top=false}={}){
 const poly=(points,fill)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();},disc=(x,y,rx,ry,fill,turn=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,turn,0,Math.PI*2);c.fillStyle=fill;c.fill();};
 const dark=medalMix(color,'#3a3428',.34),deep=medalMix(color,'#3a3428',.55),light=medalMix(color,'#fffdf2',.5),pale=medalMix(color,'#fffdf2',.74),X=60,Y=92;
 // Two bands that cross behind the coin, each with a stripe and a darker fold.
 for(const d of [-1,1]){const at=(x,y)=>[X+d*x,y],shade=d<0?0:.13;poly([at(37,2),at(13,2),at(-9,56),at(11,64)],medalMix(main,'#2f3a34',shade));poly([at(29,2),at(21,2),at(-1,59),at(5,62)],medalMix(second,'#2f3a34',shade));}
 poly([[X-15,46],[X+15,46],[X+10,58],[X-10,58]],medalMix(main,'#2f3a34',.3));disc(X,52,7.5,5,dark);disc(X,51.4,4.6,2.8,medalMix(main,'#2f3a34',.42));
 // The rim, cut like a biscuit.
 disc(X,Y+4,47,46,'rgba(60,56,36,.18)');for(let i=0;i<24;i++){const a=i/24*Math.PI*2;disc(X+Math.cos(a)*42.5,Y+Math.sin(a)*42.5,6.1,6.1,i%2?dark:medalMix(color,'#3a3428',.2));}
 disc(X,Y,43,43,color);disc(X,Y,38.5,38.5,dark);disc(X,Y,37,37,light);
 // Two halves, like every roof on the island: one in the light, one in the shade.
 c.save();c.beginPath();c.arc(X,Y,37,0,Math.PI*2);c.clip();poly([[X+4,Y-40],[X+40,Y-40],[X+40,Y+40],[X-14,Y+40]],medalMix(color,'#fffdf2',.34));poly([[X-40,Y-6],[X-6,Y-40],[X+7,Y-40],[X-40,Y+7]],pale);c.restore();
 // Laurel on both sides, pressed into the metal: a light edge below, a dark one above.
 for(const [ox,oy,tone,late] of [[.5,.8,pale,pale],[0,0,deep,dark]]){
  for(const d of [-1,1])for(let i=0;i<7;i++){const a=Math.PI/2-d*(.3+i*.3),r=30,x=X+ox+Math.cos(a)*r,y=Y+oy+Math.sin(a)*r;disc(x-Math.cos(a)*2.6,y-Math.sin(a)*2.6,4.1,1.6,tone,a+Math.PI/2-d*.65);disc(x+Math.cos(a)*1.7,y+Math.sin(a)*1.7,3.9,1.5,late,a+Math.PI/2+d*.5);}
  disc(X+ox,Y+oy+30.4,2.1,2.1,tone);
 }
 // The score is engraved as well: cut away at the top, catching the light at the bottom.
 const text=String(score);c.textAlign='center';c.textBaseline='alphabetic';c.font=`bold ${text.length>2?23:33}px Georgia, serif`;
 const size=c.measureText(text),up=size?.actualBoundingBoxAscent,down=size?.actualBoundingBoxDescent,base=Y+(Number.isFinite(up)&&Number.isFinite(down)?(up-down)/2:11);
 for(const [ox,oy,tone] of [[.7,1.3,pale],[-.4,-.7,medalMix(color,'#2c281e',.78)],[0,0,medalMix(color,'#3a3428',.62)]]){c.fillStyle=tone;c.fillText(text,X+ox,base+oy);}
 // Only the very best island gets a few sparks.
 if(top)for(const [x,y,q] of [[17,60,5],[104,68,6.5],[108,124,4.4],[14,122,5.4]]){poly([[x,y-q],[x+q*.24,y-q*.24],[x+q,y],[x+q*.24,y+q*.24],[x,y+q],[x-q*.24,y+q*.24],[x-q,y],[x-q*.24,y-q*.24]],'#f4c95a');}
}
// On its own small canvas, sharp on every screen.
export function medalOn(canvas,facts,dpr=2){
 const plain=canvas.getContext?.('2d');if(!plain)return false;const c=localizeCanvasContext(plain),k=Math.max(2,Math.min(4,dpr*1.2));canvas.width=Math.round(120*k);canvas.height=Math.round(150*k);c.setTransform(k,0,0,k,0,0);drawMedal(c,facts);return true;
}
