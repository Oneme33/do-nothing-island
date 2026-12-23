// Postcards from the island: a framed photo of the canvas in four styles, and a shareable card for the ending.
import {localizeCanvasContext} from './localization.js';
function drawFlag(c,id,x,y,w){
 const h=w*2/3;c.fillStyle=id.main;c.fillRect(x,y,w,h);c.fillStyle=id.second;c.globalAlpha=.75;
 if(id.stripe)c.fillRect(x,y+h*.75,w,h*.25);else c.fillRect(x,y,w*.2,h);c.globalAlpha=1;
 c.beginPath();c.arc(x+w/2,y+h*.45,h*.2,0,Math.PI*2);c.fill();
}
function paper(width,height){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=localizeCanvasContext(canvas.getContext('2d'));
 c.fillStyle='#f7f4e8';c.fillRect(0,0,width,height);c.strokeStyle='#d9d2b8';c.lineWidth=2;c.strokeRect(14,14,width-28,height-28);
 return{canvas,c};
}
export function makePostcard(source,{identity,year,line}){
 const w=1500,h=1000,{canvas,c}=paper(w,h),pad=48,photoH=h-210;
 c.fillStyle='#dcebe4';c.fillRect(pad,pad,w-pad*2,photoH);
 const scale=Math.min((w-pad*2)/source.width,photoH/source.height),sw=source.width*scale,sh=source.height*scale;
 c.drawImage(source,pad+(w-pad*2-sw)/2,pad+(photoH-sh)/2,sw,sh);
 drawFlag(c,identity,pad,h-140,54);
 c.fillStyle='#293d32';c.font='48px Georgia, serif';c.fillText(`Groeten uit ${identity.name}`,pad+72,h-102);
 c.fillStyle='#6f7f61';c.font='22px "DM Sans",sans-serif';c.fillText(`Jaar ${year} · ${line}`,pad+72,h-64);
 c.textAlign='right';c.fillText('Do Nothing Island',w-pad,h-64);
 return canvas;
}
export const CARD_STYLES=[{id:'card',label:'Ansichtkaart'},{id:'polaroid',label:'Polaroid'},{id:'miniature',label:'Miniatuur'},{id:'chart',label:'Zeekaart'}];
export function makeStyledCard(style,source,facts){return style==='polaroid'?polaroid(source,facts):style==='miniature'?miniature(source,facts):style==='chart'?seaChart(source,facts):makePostcard(source,facts);}
const sheet=(w,h)=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return{canvas,c:localizeCanvasContext(canvas.getContext('2d'))};};
// Fill a frame with the photo, cut to size around its middle.
function cover(c,source,x,y,w,h,closer=1,middle=.5){const scale=Math.max(w/source.width,h/source.height)*closer,sw=w/scale,sh=h/scale;c.drawImage(source,(source.width-sw)/2,Math.max(0,Math.min(source.height-sh,source.height*middle-sh/2)),sw,sh,x,y,w,h);}
function polaroid(source,{identity,year}){
 const w=1200,h=1400,{canvas,c}=sheet(w,h);c.fillStyle='#d9d4c2';c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.rotate(-.03);c.fillStyle='rgba(70,64,48,.22)';c.fillRect(-490,-580,1000,1190);c.fillStyle='#fdfbf4';c.fillRect(-500,-595,1000,1190);
 // The same square as the frame in photo mode.
 cover(c,source,-440,-535,880,880,Math.max(1,Math.min(source.width,source.height)/Math.min(source.height*.66,source.width*.78)),.46);c.globalCompositeOperation='multiply';c.fillStyle='rgba(255,236,204,.55)';c.fillRect(-440,-535,880,880);c.globalCompositeOperation='source-over';
 c.fillStyle='rgba(222,205,150,.72)';c.save();c.translate(0,-598);c.rotate(.035);c.fillRect(-110,-26,220,52);c.restore();
 c.fillStyle='#4a5242';c.textAlign='center';c.font='58px "Bradley Hand","Segoe Print","Ink Free",cursive';c.fillText(identity.name,0,445);c.font='38px "Bradley Hand","Segoe Print","Ink Free",cursive';c.fillStyle='#7a7a66';c.fillText(`Jaar ${year}. Niets gedaan.`,0,512);
 return canvas;
}
// As if the island stands on a table: sharp in the middle, soft in front and behind, colours a little too cheerful.
function miniature(source,{identity,year,line}){
 const w=1500,h=1000,{canvas,c}=sheet(w,h);cover(c,source,0,0,w,h);c.globalCompositeOperation='soft-light';c.globalAlpha=.8;cover(c,source,0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 // Blur by shrinking and enlarging, which every browser can do.
 const tiny=(from,k)=>{const {canvas:small,c:s}=sheet(Math.round(w/k),Math.round(h/k));s.imageSmoothingEnabled=true;s.imageSmoothingQuality='high';s.drawImage(from,0,0,small.width,small.height);return small;};
 const layers=[[tiny(canvas,5),.37,.63],[tiny(tiny(canvas,4),11),.22,.8]];
 for(const [small,top,bottom] of layers){const {canvas:mask,c:m}=sheet(w,h);m.imageSmoothingEnabled=true;m.imageSmoothingQuality='high';m.drawImage(small,0,0,w,h);m.globalCompositeOperation='destination-in';const g=m.createLinearGradient(0,0,0,h);g.addColorStop(0,'#000');g.addColorStop(Math.max(0,top-.12),'#000');g.addColorStop(top+.06,'rgba(0,0,0,0)');g.addColorStop(bottom-.06,'rgba(0,0,0,0)');g.addColorStop(Math.min(1,bottom+.12),'#000');g.addColorStop(1,'#000');m.fillStyle=g;m.fillRect(0,0,w,h);c.drawImage(mask,0,0);}
 c.strokeStyle='#fdfbf4';c.lineWidth=44;c.strokeRect(22,22,w-44,h-44);c.fillStyle='#fdfbf4';c.fillRect(0,h-104,w,104);
 c.fillStyle='#293d32';c.font='38px Georgia, serif';c.fillText(identity.name,48,h-44);c.fillStyle='#6f7f61';c.font='21px "DM Sans",sans-serif';c.textAlign='right';c.fillText(`Jaar ${year} · ${line}`,w-48,h-46);
 return canvas;
}
// An old sea chart: parchment, compass lines, a scale nobody can read, and a sea monster that means well.
function seaChart(source,{identity,year}){
 const w=1500,h=1000,{canvas,c}=sheet(w,h),ink='#6b5236',thin='rgba(107,82,54,.3)';c.fillStyle='#e8d8b2';c.fillRect(0,0,w,h);
 c.globalCompositeOperation='luminosity';cover(c,source,60,60,w-120,h-120);c.globalCompositeOperation='multiply';c.fillStyle='#f3e2ba';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
 c.save();c.beginPath();c.rect(60,60,w-120,h-120);c.clip();c.strokeStyle=thin;c.lineWidth=1.2;const rx=1290,ry=780;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;c.beginPath();c.moveTo(rx+Math.cos(a)*84,ry+Math.sin(a)*84);c.lineTo(rx+Math.cos(a)*1700,ry+Math.sin(a)*1700);c.stroke();}c.restore();
 // The compass rose.
 c.save();c.translate(rx,ry);c.fillStyle='#eadbb6';c.beginPath();c.arc(0,0,84,0,Math.PI*2);c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke();c.beginPath();c.arc(0,0,58,0,Math.PI*2);c.stroke();
 for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);const long=i%2?46:78;c.fillStyle=i%2?'#a48a5e':ink;c.beginPath();c.moveTo(0,-long);c.lineTo(9,-10);c.lineTo(0,0);c.closePath();c.fill();c.fillStyle='#f4e8c8';c.beginPath();c.moveTo(0,-long);c.lineTo(-9,-10);c.lineTo(0,0);c.closePath();c.fill();c.stroke();c.restore();}
 c.fillStyle=ink;c.textAlign='center';c.font='bold 30px Georgia, serif';c.fillText('N',0,-94);c.restore();
 // The monster, three humps and a friendly eye.
 c.save();c.translate(190,800);c.strokeStyle=ink;c.fillStyle='#d8c493';c.lineWidth=3;for(let i=0;i<3;i++){const s=1-i*.2;c.beginPath();c.arc(78+i*62,0,26*s,Math.PI,0);c.closePath();c.fill();c.stroke();}c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-14,-62,14,-74);c.quadraticCurveTo(48,-84,52,-62);c.quadraticCurveTo(50,-48,24,-50);c.quadraticCurveTo(18,-26,26,0);c.closePath();c.fill();c.stroke();c.fillStyle=ink;c.beginPath();c.arc(24,-65,3.6,0,Math.PI*2);c.fill();
 c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-30+i*70,10+i%2*5);c.quadraticCurveTo(-12+i*70,2,6+i*70,10+i%2*5);c.stroke();}c.restore();
 // The border, black and white like every honest chart.
 c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(36,36,w-72,h-72);c.strokeRect(60,60,w-120,h-120);for(let i=0;i<24;i++)if(i%2){c.fillStyle=ink;const step=(w-120)/24;c.fillRect(60+i*step,42,step,12);c.fillRect(60+i*step,h-54,step,12);}for(let i=0;i<16;i++)if(i%2){const step=(h-120)/16;c.fillRect(42,60+i*step,12,step);c.fillRect(w-54,60+i*step,12,step);}
 // The title in a scroll.
 c.font='italic 44px Georgia, serif';const wide=Math.max(360,c.measureText(identity.name).width+90);c.fillStyle='#f1e4c2';c.strokeStyle=ink;c.lineWidth=3;c.fillRect(100,96,wide,126);c.strokeRect(100,96,wide,126);c.strokeRect(108,104,wide-16,110);c.fillStyle='#4f3b25';c.textAlign='center';c.fillText(identity.name,100+wide/2,158);c.font='20px Georgia, serif';c.fillText(`Zoals gezien in het jaar ${year}`,100+wide/2,194);
 return canvas;
}
function cardMiniMap(c,land,x,y,size){
 c.fillStyle='#dbe7da';c.fillRect(x,y,size,size);c.fillStyle='#a8ba85';const cell=size/29;
 for(const id of land||[]){const [a,b]=id.split(',').map(Number);if(Math.abs(a)<=14&&Math.abs(b)<=14)c.fillRect(x+(a+14)*cell,y+(b+14)*cell,cell+.5,cell+.5);}
 c.fillStyle='#546f43';c.beginPath();c.arc(x+size/2,y+size/2,4,0,Math.PI*2);c.fill();
}
function wrap(c,text,x,y,width,lineHeight){
 const words=String(text).split(' ');let line='';
 for(const word of words){if(c.measureText(line+word).width>width&&line){c.fillText(line.trim(),x,y);y+=lineHeight;line='';}line+=word+' ';}
 c.fillText(line.trim(),x,y);return y;
}
// The end card: a real photo of the island, the verdict, three awards and a stamp of approval from the old tree.
export function makeEndCard({identity,title,quote,familyName,generations,seed,year,score,keur,before,after,link,photo,awards=[],stats=[]}){
 const w=1500,h=1000,{canvas,c}=paper(w,h);
 c.fillStyle='#dcebe4';c.fillRect(48,48,860,560);
 if(photo&&photo.width){const scale=Math.max(860/photo.width,560/photo.height),pw=photo.width*scale,ph=photo.height*scale;c.save();c.beginPath();c.rect(48,48,860,560);c.clip();c.drawImage(photo,48+(860-pw)/2,48+(560-ph)/2,pw,ph);c.restore();}
 c.strokeStyle='#fbf8ee';c.lineWidth=10;c.strokeRect(53,53,850,550);
 drawFlag(c,identity,950,60,64);c.fillStyle='#7b866e';c.font='600 18px "DM Sans",sans-serif';c.fillText(`${identity.name.toUpperCase()} · JAAR ${year}`,1030,88);
 c.fillStyle='#293d32';c.font='48px Georgia, serif';wrap(c,title,950,170,500,52);
 c.fillStyle='#5c6c4e';c.font='italic 24px Georgia, serif';wrap(c,`“${quote}”`,950,260,500,32);
 cardMiniMap(c,before,950,360,150);cardMiniMap(c,after,1120,360,150);c.fillStyle='#7b866e';c.font='14px "DM Sans",sans-serif';c.fillText('toen',950,530);c.fillText('nu',1120,530);
 // The inspection medal, in the colour of its level.
 c.fillStyle=keur?.level?.color||'#e2c26a';c.beginPath();c.ellipse(1360,445,62,62,0,0,Math.PI*2);c.fill();c.fillStyle='#293d32';c.textAlign='center';c.font='bold 40px Georgia, serif';c.fillText(String(score),1360,452);c.font='13px "DM Sans",sans-serif';c.fillText('VAN 100',1360,475);if(keur){c.font='italic 18px Georgia, serif';c.fillText(keur.level.title,1360,535);c.font='13px "DM Sans",sans-serif';c.fillText(`${keur.done} van ${keur.items} dingen erop en eraan`,1360,558);}c.textAlign='left';
 c.fillStyle='#293d32';c.font='600 16px "DM Sans",sans-serif';c.fillText('PRIJZEN',60,660);
 awards.slice(0,3).forEach((a,i)=>{c.fillStyle='#8a7552';c.font='600 20px "DM Sans",sans-serif';c.fillText(`🏆 ${a.text}`,60,700+i*58);c.fillStyle='#5f6a5e';c.font='17px "DM Sans",sans-serif';wrap(c,a.sub,92,724+i*58,780,20);});
 c.fillStyle='#293d32';c.font='600 16px "DM Sans",sans-serif';c.fillText('IN CIJFERS',950,600);
 stats.slice(0,4).forEach((st,i)=>{c.fillStyle='#5f6a5e';c.font='17px "DM Sans",sans-serif';c.fillText(`${st.text}: ${st.sub}`,950,636+i*30);});
 c.fillStyle='#293d32';c.font='20px "DM Sans",sans-serif';c.fillText(`Familie ${familyName} · ${generations} generaties`,950,790);
 c.fillStyle='#6f7f61';c.font='17px "DM Sans",sans-serif';c.fillText(`Speel hetzelfde eiland: seed ${seed}`,950,830);if(link)c.fillText(link,950,856);
 // The stamp.
 c.save();c.translate(1330,900);c.rotate(-.14);c.strokeStyle='#a5483c';c.lineWidth=4;c.strokeRect(-150,-38,300,76);c.fillStyle='#a5483c';c.textAlign='center';c.font='bold 18px "DM Sans",sans-serif';c.fillText('GOEDGEKEURD DOOR',0,-6);c.fillText('DE OUDE BOOM',0,20);c.restore();
 c.fillStyle='#6f7f61';c.font='16px "DM Sans",sans-serif';c.fillText('Do Nothing Island',60,h-50);
 return canvas;
}
export function downloadCanvas(canvas,filename){
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);},'image/png');
}
