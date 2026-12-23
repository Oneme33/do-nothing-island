import {at,walls,tint,hipped} from './homes.js';
import {homePalette} from './cottages.js';
import {tradeOf} from './dwellers.js';
import {companyOf,drawFolk,drawDancer} from './people.js';
// Tap a home and its roof goes up for a moment. One room, seventeen things that could be going on in there.
const peekHash=(x,y=0)=>{const n=Math.sin(x*53.9+y*197.1)*23719.7;return n-Math.floor(n);};
export const PEEK_SECONDS=8;
const PEEK_HOMES=new Set(['hut','house','townhouse']),W=13,H=21;
export const ROOMS={
 dinner:'Het eten staat op tafel. Al een uur, want ze zijn nog aan het praten.',
 bath:'Daar zit iemand in bad. Die eend was er eerst.',
 stove:'De kat ligt op het fornuis. Er wordt vandaag niet gekookt.',
 meeting:'Er wordt vergaderd over wie de vergadering heeft bedacht.',
 bed:'Hier slaapt iemand uit. Sinds dinsdag.',
 sheep:'Het schaap heeft de stoel. De bewoner heeft de grond.',
 knit:'Het bolletje wol was in de aanbieding.',
 music:'Eén speelt, één luistert, één zoekt de deur.',
 plants:'Het begon met één stekje.',
 paint:'De muur is bijna af. De kat ook.',
 dance:'Ze oefenen voor het feest. Welk feest, dat zien ze nog wel.',
 hide:'Verstoppertje. Niemand zegt iets over die voeten.',
 boat:'De boot is klaar. Nu de deur nog.',
 nothing:'Hier doet iemand helemaal niets. Vakwerk.',
 leak:'Het dak lekt op drie plekken. Samen klinkt het best aardig.',
 cake:'Er is taart. Er was meer taart.',
 books:'Nog één bladzijde. Dat was vier hoofdstukken geleden.'
};
const ROOM_IDS=Object.keys(ROOMS),TRADE_ROOMS={musician:'music',painter:'paint',weaver:'knit',gardener:'plants',carpenter:'boat',teacher:'books',baker:'cake',fisher:'bath'};
// Steps of 5 and 3 through seventeen rooms: next door it is always something else.
export function roomOf(s,t){
 const turn=Math.floor(s.year/25),trade=tradeOf(s,t);if(trade&&TRADE_ROOMS[trade]&&peekHash(t.x*3+turn,t.y)<.4)return TRADE_ROOMS[trade];
 return ROOM_IDS[(((t.x*5+t.y*3+turn+s.seed%17)%17)+17)%17];
}
export const canPeek=(s,t)=>!!t&&PEEK_HOMES.has(t.building)&&!t.buildSite&&!t.fire&&!t.quakeDamage&&t.kind==='land';
// A tap anywhere puts the roof back on. True as long as a room was open, so that tap does nothing else.
export function closePeek(r){
 const k=r.peek;if(!k)return false;const now=r.lastFrame/1000;if(r.reduced){r.peek=null;r.needsDraw=true;return true;}
 k.since=Math.min(k.since,now-PEEK_SECONDS+.6);r.needsDraw=true;return true;
}
export function openPeek(r,t){
 if(!canPeek(r.sim,t))return null;const now=r.lastFrame/1000,old=r.peek;
 if(old&&old.sim===r.sim&&old.x===t.x&&old.y===t.y&&now-old.since<PEEK_SECONDS-.6){old.since=Math.min(old.since,now-PEEK_SECONDS+.6);return null;}
 const room=roomOf(r.sim,t);r.peek={sim:r.sim,x:t.x,y:t.y,room,since:now,folk:companyOf(r.sim,Math.floor(r.sim.year/25)*25+t.x*3+t.y,6)};r.needsDraw=true;return room;
}
const peekEase=u=>{const v=Math.max(0,Math.min(1,u));return v*v*(3-2*v);};
const eraOf=y=>y<120?0:y<600?1:y<1250?2:y<1750?3:y<1900?4:5;
const STYLES=[
 {wall:'#cdb48a',floor:'#b99c72',board:'#a5875e',wood:'#8a6a48',cloth:'#b5694a',light:'fire'},
 {wall:'#efe3c8',floor:'#d9b48e',board:'#c0714f',wood:'#a07a50',cloth:'#5f8fae',light:'oil'},
 {wall:'#e6d9bd',floor:'#b98f62',board:'#9c744c',wood:'#75583e',cloth:'#a5483c',light:'candle'},
 {wall:'#dfe0cc',floor:'#efe8d6',board:'#5f6f78',wood:'#7d5f42',cloth:'#3f7391',light:'candle'},
 {wall:'#c9d3b8',floor:'#b5875c',board:'#96693f',wood:'#6b4a34',cloth:'#8a5b72',light:'lamp'},
 {wall:'#f3ecdc',floor:'#d9b98c',board:'#c4a070',wood:'#b08a5c',cloth:'#5aa0a4',light:'pendant'}
];
// A box on the floor: from (u0,v0) to (u1,v1), standing h high from height z.
function crate(r,u0,u1,v0,v1,h,color,z=0,top=tint(color,1.1)){
 r.poly([at(u0,v1,z),at(u1,v1,z),at(u1,v1,z+h),at(u0,v1,z+h)],color);r.poly([at(u1,v1,z),at(u1,v0,z),at(u1,v0,z+h),at(u1,v1,z+h)],tint(color,.84));r.poly([at(u0,v0,z+h),at(u1,v0,z+h),at(u1,v1,z+h),at(u0,v1,z+h)],top);
}
function table(r,u0,u1,v0,v1,h,color){for(const [u,v] of [[u0+.6,v1-.6],[u1-.6,v1-.6],[u1-.6,v0+.6]])r.line([at(u,v,0),at(u,v,h)],tint(color,.76),1.2);crate(r,u0,u1,v0,v1,1.1,color,h-1.1);}
const steam=(r,x,y,n=3)=>{for(let i=0;i<n;i++){const q=r.reduced?.4:(r.lastFrame/1000*.5+i/n)%1;r.ellipse(x+Math.sin(q*6+i*2)*1.6,y-q*8,1+q*1.6,.9+q*1.3,`rgba(255,255,250,${(.7*(1-q)).toFixed(2)})`);}};
function catOn(r,x,y,color,flip=1){r.ellipse(x,y-1.8,3.6,2.1,color);r.ellipse(x+3.2*flip,y-3.6,1.8,1.6,color);r.poly([[x+1.9*flip,y-4.4],[x+2.3*flip,y-6.6],[x+3.2*flip,y-5]],color);r.poly([[x+3.4*flip,y-5],[x+4.4*flip,y-6.4],[x+4.8*flip,y-4.2]],color);const tail=r.reduced?0:Math.sin(r.lastFrame/600)*1.6;r.line([[x-3*flip,y-1.4],[x-5.6*flip,y-2.4],[x-6.2*flip,y-5-tail]],color,1.2);r.line([[x+2.7*flip,y-3.6],[x+3.5*flip,y-3.5]],'#3a332c',.5);}
function chair(r,u,v,color){crate(r,u-1.7,u+1.7,v-1.7,v+1.7,3.4,color);r.poly([at(u-1.7,v-1.7,3.4),at(u-1.7,v+1.7,3.4),at(u-1.7,v+1.7,9),at(u-1.7,v-1.7,9)],tint(color,1.06));}
function drawRoomShell(r,style,era,a){
 const {wall,floor,board}=style;r.poly([at(-W,-W),at(W,-W),at(W,W),at(-W,W)],floor);
 if(era===3)for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2){const k=W/3;r.poly([at(-W+i*k,-W+j*k),at(-W+(i+1)*k,-W+j*k),at(-W+(i+1)*k,-W+(j+1)*k),at(-W+i*k,-W+(j+1)*k)],board);}
 if(era>3||era===2)for(let i=1;i<7;i++)r.line([at(-W,-W+i*W*2/7),at(W,-W+i*W*2/7)],tint(floor,.88),.6);
 if(era===1){r.line([at(-W+2,-W+2),at(W-2,-W+2),at(W-2,W-2),at(-W+2,W-2),at(-W+2,-W+2)],board,1.3);}
 // The two walls at the back, with their thickness on top.
 r.poly([at(-W,-W),at(-W,W),at(-W,W,H),at(-W,-W,H)],tint(wall,.9));r.poly([at(-W,-W),at(W,-W),at(W,-W,H),at(-W,-W,H)],wall);
 if(era===4)for(let i=1;i<9;i++){r.line([at(-W+i*W*2/9,-W,2.4),at(-W+i*W*2/9,-W,H)],tint(wall,.93),1);r.line([at(-W,-W+i*W*2/9,2.4),at(-W,-W+i*W*2/9,H)],tint(wall,.84),1);}
 if(era===2)for(const u of [-W+.6,-4,4.6,W-.6]){r.line([at(u,-W,0),at(u,-W,H)],'#75583e',1.3);if(u<W-1)r.line([at(-W,u,0),at(-W,u,H)],'#6b4f38',1.3);}
 r.line([at(-W,W,.8),at(-W,-W,.8),at(W,-W,.8)],tint(wall,.74),1.3);
 r.poly([at(-W-1.2,-W-1.2,H),at(W,-W-1.2,H),at(W,-W,H),at(-W,-W,H),at(-W,W,H),at(-W-1.2,W,H)],tint(wall,1.12));r.poly([at(W,-W),at(W,-W-1.2),at(W,-W-1.2,H),at(W,-W,H)],tint(wall,.78));r.poly([at(-W-1.2,W),at(-W,W),at(-W,W,H),at(-W-1.2,W,H)],tint(wall,.96));
 r.poly([at(-W,W,-1.8),at(W,W,-1.8),at(W,W),at(-W,W)],tint(floor,.76));r.poly([at(W,W,-1.8),at(W,-W,-1.8),at(W,-W),at(W,W)],tint(floor,.64));
 // A window with weather in it, and something on the other wall.
 const dark=(r.light?.darkness||0)>.4,sky=dark?'#3f4f6e':'#a9d3de',u=a<.5?-1:4.4;r.poly([at(u-3.2,-W,7),at(u+3.2,-W,7),at(u+3.2,-W,15.6),at(u-3.2,-W,15.6)],style.wood);r.poly([at(u-2.4,-W,7.8),at(u+2.4,-W,7.8),at(u+2.4,-W,14.8),at(u-2.4,-W,14.8)],sky);r.line([at(u,-W,7.8),at(u,-W,14.8)],style.wood,.8);r.line([at(u-2.4,-W,11.3),at(u+2.4,-W,11.3)],style.wood,.7);if(!dark)r.ellipse(...at(u+1.2,-W,13),.9,.9,'#fff6d2');else r.ellipse(...at(u+1.2,-W,13),.8,.8,'#f6f0d8');
 r.poly([at(u-4.4,-W,16.4),at(u-1.9,-W,16.4),at(u-3.3,-W,6.4),at(u-4.4,-W,6.4)],style.cloth);r.poly([at(u+4.4,-W,16.4),at(u+1.9,-W,16.4),at(u+3.3,-W,6.4),at(u+4.4,-W,6.4)],style.cloth);
 if(era>=3){const v=1.5;r.poly([at(-W,v-2.6,8.6),at(-W,v+2.6,8.6),at(-W,v+2.6,14.8),at(-W,v-2.6,14.8)],'#b98a45');r.poly([at(-W,v-1.9,9.4),at(-W,v+1.9,9.4),at(-W,v+1.9,14),at(-W,v-1.9,14)],'#8fb3bd');r.ellipse(...at(-W,v,11),1.5,1.7,'#e8c9a4');r.ellipse(...at(-W,v,12.6),1.6,.9,'#6b4a2f');}
 else{r.line([at(-W,-3,11),at(-W,7,11)],style.wood,1.4);for(const [v,color] of [[-2,'#c0714f'],[1,'#d9a45f'],[4.2,'#6f9fb4'],[6.4,'#c0714f']])r.ellipse(...at(-W,v,12.6),1.3,1.6,color);}
}
function lampOf(r,style,era){
 const now=r.lastFrame/1000,f=r.reduced?1:.9+Math.sin(now*9)*.06+Math.sin(now*17)*.04;
 if(style.light==='pendant'){const p=at(0,0,H+2),q=at(0,0,H-4);r.line([p,q],'#6b625a',.6);r.poly([[q[0]-4,q[1]+1.6],[q[0]+4,q[1]+1.6],[q[0]+2,q[1]-1.6],[q[0]-2,q[1]-1.6]],'#efc13f');r.ellipse(q[0],q[1]+1.8,3.8,1.2,'#fff3c4');}
 else{const [x,y]=at(-W+1,-W+3,12);r.line([[x,y+2],[x+1.6,y+2]],'#6b5a44',1);r.rect(x+.9,y-1.6,1.5,3.4,'#f4ecd8');r.ellipse(x+1.6,y-2.8,1.1*f,1.7*f,'#f4a63f');r.ellipse(x+1.6,y-2.4,.6*f,1*f,'#fff0b8');r.ellipse(x+1.6,y-2.6,7*f,6*f,'rgba(255,214,130,.13)');}
}
const DRAW_ROOM={
 dinner(r,k,s,folk,who){who(0,-5.6,-5.4);who(1,3.6,-6.4,false);table(r,-5,5.4,-3,3.6,6,s.wood);r.ellipse(...at(0,0,6.6),2.6,1.6,'#8a4f42');r.ellipse(...at(0,0,7.6),2.2,1,'#e2b74a');steam(r,...at(0,0,8));for(const [u,v] of [[-3.4,-1.4],[3.6,-1.2],[-2.6,2.4],[3.4,2.2]])r.ellipse(...at(u,v,6),1.5,.8,'#fbf7ea');who(2,8.6,3.4,false);who(3,-4,8.4);},
 bath(r,k,s,folk,who){const [x,y]=at(0,0),bob=r.reduced?0:Math.sin(r.lastFrame/500);r.ellipse(x,y+2.6,12,4.2,'#00000018');r.poly([[x-11,y-6],[x+11,y-6],[x+8.6,y+3],[x-8.6,y+3]],'#fbf8f0');r.poly([[x+2,y-6],[x+11,y-6],[x+8.6,y+3],[x+2,y+3]],'#e6e2d6');r.ellipse(x,y-6,11,3.6,'#fffdf6');r.ellipse(x,y-6,9.6,2.8,'#9fd0dc');r.ellipse(x-4,y-11,2.7,2.8,folk[1].skin);r.ellipse(x-4.2,y-13.2,2.9,1.7,'#e07a96');r.line([[x-6.8,y-7.4],[x-9.8,y-9.4]],folk[1].skin,1.5);
  for(const [dx,dy,q] of [[-6,-6.6,2],[-2.4,-7,2.3],[1,-6.2,1.8],[-4.4,-5,1.7],[4,-7,1.4]])r.ellipse(x+dx,y+dy,q,q*.8,'#ffffffe6');r.ellipse(x+6.4,y-7.6+bob*.4,2,1.4,'#efc13f');r.ellipse(x+7.6,y-9.6+bob*.4,1.2,1.1,'#efc13f');r.poly([[x+8.6,y-9.8+bob*.4],[x+10.2,y-9.3+bob*.4],[x+8.6,y-8.9+bob*.4]],'#e08a3f');steam(r,x-1,y-10,4);r.line([[x-7,y+3],[x-8,y+5.4]],'#c9a24e',1.4);r.line([[x+7,y+3],[x+8,y+5.4]],'#c9a24e',1.4);
  r.line([at(8,-9.6,0),at(8,-9.6,12)],s.wood,1);r.poly([at(8,-9.6,12),at(12,-9.6,12),at(12,-9.6,4),at(8,-9.6,4)],s.cloth);},
 stove(r,k,s,folk,who){crate(r,-10.4,-3,-11,-4.6,9,'#5f6468');r.poly([at(-9,-4.5,2),at(-5,-4.5,2),at(-5,-4.5,6.4),at(-9,-4.5,6.4)],'#2f2b2a');const f=r.reduced?1:.85+Math.sin(r.lastFrame/90)*.15;r.ellipse(...at(-7,-4.4,3.4),2*f,1.7*f,'#f4a63f');r.line([at(-9,-10,9),at(-9,-10,H+1)],'#4f5458',2.6);const [x,y]=at(-6,-7.6,9);catOn(r,x,y,'#d98f4a');table(r,2.4,10,-10,-4,6,s.wood);r.ellipse(...at(5,-7,7.6),2,1.8,'#c0714f');r.ellipse(...at(8.4,-7,7),1.6,1.2,'#7f9f58');who(1,2,3,false);const z=at(2,3,17);r.line([[z[0]-3,z[1]-3],[z[0]-1.6,z[1]-6]],'#6b5a4a',.6);},
 meeting(r,k,s,folk,who){for(const [i,u,v] of [[0,-7,-5],[1,-1,-7.4],[2,5.6,-6.6]])who(i,u,v,i<2);table(r,-6,6.4,-3.4,3.4,6,s.wood);for(const [u,v] of [[-3,-1],[1.4,.6],[4,-1.4]])r.poly([at(u-1.2,v-.9,6.1),at(u+1.2,v-.9,6.1),at(u+1.2,v+.9,6.1),at(u-1.2,v+.9,6.1)],'#fdfaf0');who(3,8.8,2.6,false);who(4,-3,8);const now=r.lastFrame/1000,i=Math.floor(now/1.3)%3,[x,y]=at([-7,-1,5.6][i],[-5,-7.4,-6.6][i],20);r.poly([[x-6,y-7],[x+6,y-7],[x+6,y-1],[x+1,y-1],[x-1,y+1.6],[x-2,y-1],[x-6,y-1]],'#fffdf4');for(let j=0;j<3;j++)r.ellipse(x-3+j*3,y-4,.8,.8,'#8a7d6c');},
 bed(r,k,s,folk,who){crate(r,-9.6,3.4,-9.6,-1,3.4,s.wood);r.poly([at(-9.6,-9.6,3.4),at(-9.6,-1,3.4),at(-9.6,-1,9.6),at(-9.6,-9.6,9.6)],tint(s.wood,.9));crate(r,-9,3,-9.2,-1.4,1.8,'#fbf7ec',3.4);const breath=r.reduced?0:Math.sin(r.lastFrame/900)*.6,[x,y]=at(-6.6,-5.3,6);r.ellipse(x,y,3.8,2.2,'#ffffff');r.ellipse(x+.4,y-1.6,2.4,2.3,folk[1].skin);r.poly([[x-2.2,y-2.4],[x+2.8,y-2.6],[x-3.6,y-7.6]],s.cloth);r.ellipse(x-3.8,y-7.6,1.1,1.1,'#fbf7ec');r.poly([at(-4.4,-9.4,5.2),at(3.2,-9.4,5.2),at(3.2,-1.2,5.2),at(-4.4,-1.2,5.2)],s.cloth);const m=at(-.6,-5.3,6);r.ellipse(m[0],m[1],6.4,3.4+breath,tint(s.cloth,1.1));r.poly([at(-4.4,-1.2,5.2),at(3.2,-1.2,5.2),at(3.2,-1.2,1.6),at(-4.4,-1.2,1.6)],tint(s.cloth,.86));
  const now=r.lastFrame/1000,c=r.ctx;c.save();c.fillStyle='#6f7c86';for(let i=0;i<3;i++){const q=r.reduced?.4:(now*.3+i/3)%1;c.globalAlpha=Math.sin(q*Math.PI);c.font=`${(3.4+q*3.6).toFixed(1)}px Georgia`;c.fillText('z',x+4+q*7+Math.sin(q*5)*1.4,y-6-q*13);}c.restore();crate(r,6.4,10.4,-9.6,-6,5,s.wood);r.ellipse(...at(8.4,-7.8,6.2),1.3,1.6,'#6f9fb4');for(const [u,v] of [[4,4],[6,3]])r.ellipse(...at(u,v),1.8,.9,'#a5563f');const [cx,cy]=at(-3,7);catOn(r,cx,cy,'#8a8a86',-1);},
 sheep(r,k,s,folk,who){crate(r,-7,3.4,-9.4,-3.4,4.4,s.cloth);r.poly([at(-7,-9.4,4.4),at(3.4,-9.4,4.4),at(3.4,-9.4,12),at(-7,-9.4,12)],tint(s.cloth,1.08));crate(r,-8.6,-7,-9.4,-3.4,7,tint(s.cloth,.94));crate(r,3.4,5,-9.4,-3.4,7,tint(s.cloth,.94));const [x,y]=at(-1.8,-5.4,5);r.ellipse(x,y-3.6,6.2,4.2,'#f7f3e8');for(const [dx,dy] of [[-4,-6],[-1,-7.4],[2.4,-6.6],[4.6,-4]])r.ellipse(x+dx,y+dy,2.2,1.8,'#fffdf5');r.ellipse(x+6,y-7,2.2,2.5,'#4a4542');r.ellipse(x+5.6,y-9.4,2.2,1.2,'#f7f3e8');r.ellipse(x+6.8,y-7.4,.5,.5,'#fff');r.line([[x-3,y],[x-3,y+2.6]],'#4a4542',1.2);r.line([[x+2,y+.4],[x+2,y+3]],'#4a4542',1.2);who(1,2.6,5.6,false);const [mx,my]=at(-6,4);r.ellipse(mx,my-1.6,2,1.7,'#fbf7ec');steam(r,mx,my-3,2);},
 knit(r,k,s,folk,who){chair(r,-7,-7,s.wood);who(5,-5,-5.4);const roll=r.reduced?0:Math.sin(r.lastFrame/700)*.5,[x,y]=at(3.4,1.6);r.ellipse(x,y+.6,10,3.4,'#00000018');r.ellipse(x+roll,y-8,10,9.4,s.cloth);for(let i=0;i<5;i++){r.ctx.save();r.ctx.beginPath();r.ctx.ellipse(x+roll,y-8,9.4-i*1.8,3.4+i*1.4,.5+i*.35,0,Math.PI*2);r.ctx.strokeStyle=tint(s.cloth,i%2?1.18:.82);r.ctx.lineWidth=.8;r.ctx.stroke();r.ctx.restore();}r.line([[x-8,y-3],[x-13,y-1],at(-6,-1.4),at(-5,-4,6)],s.cloth,1.1);const [cx,cy]=at(8.6,8);catOn(r,cx,cy,'#efe8d8',-1);},
 music(r,k,s,folk,who){who(3,-6.6,-5.6);const [x,y]=at(-4,-4.4);r.ellipse(x+2.4,y-3.6,3.8,3.8,'#b5693a');r.ellipse(x+2.6,y-8,2.8,2.8,'#b5693a');r.line([[x+2.6,y-9],[x+4,y-18]],'#5f4030',1.5);const bow=r.reduced?0:Math.sin(r.lastFrame/220)*3.4;r.line([[x-3+bow,y-5.6],[x+8+bow,y-8]],'#efe4c8',.9);who(1,5,-3.6,false);const e=at(5,-3.6);r.ellipse(e[0]-3,e[1]-11,1.3,1.3,'#fbf7ec');r.ellipse(e[0]+3,e[1]-11,1.3,1.3,'#fbf7ec');who(4,6.4,7.6);for(let i=0;i<3;i++){const q=r.reduced?.4:(r.lastFrame/1000*.4+i/3)%1,nx=x+6+i*3+Math.sin(q*6+i)*2,ny=y-16-q*13;r.ctx.globalAlpha=1-q;r.ellipse(nx,ny,1.5,1.1,'#4f5f80');r.line([[nx+1.3,ny],[nx+1.3,ny-5],[nx+3.2,ny-4]],'#4f5f80',.8);}r.ctx.globalAlpha=1;},
 plants(r,k,s,folk,who){const leaf=(u,v,h,n,color)=>{const [x,y]=at(u,v);r.poly([[x-2,y],[x+2,y],[x+2.6,y-3.6],[x-2.6,y-3.6]],'#b5694a');for(let i=0;i<n;i++){const q=-Math.PI*(.12+.76*i/(n-1)),sway=r.reduced?0:Math.sin(r.lastFrame/900+i+u)*.05,l=h*(.75+.3*peekHash(i,u+v));r.line([[x,y-3.6],[x+Math.cos(q+sway)*l*.6,y-3.6+Math.sin(q+sway)*l*.7],[x+Math.cos(q+sway)*l,y-3.6+Math.sin(q+sway)*l*.86]],color,2.2);}};leaf(-10,-10,17,7,'#6f9148');leaf(-3,-10.4,13,6,'#86a85a');leaf(8.4,-9.6,16,7,'#5f8a4c');who(1,1.4,-1.4);const [wx,wy]=at(4,-.4,6);r.poly([[wx-2,wy],[wx+2,wy],[wx+2,wy-3],[wx-2,wy-3]],'#6f9fb4');r.line([[wx+2,wy-1],[wx+5,wy-3.4]],'#6f9fb4',1);if(!r.reduced)for(let i=0;i<3;i++){const q=(r.lastFrame/500+i/3)%1;r.ellipse(wx+5.4+q*1.6,wy-3+q*7,.5,.8,'#9fd0dc');}leaf(9,2,10,6,'#93b068');leaf(-8,4,14,7,'#7fa052');leaf(1,9.4,11,6,'#6f9148');},
 paint(r,k,s,folk,who){const spread=r.reduced?.7:.45+.3*Math.min(1,(r.lastFrame/1000-r.peek.since)/6);r.poly([at(-W,W,1.6),at(-W,W-W*2*spread,1.6),at(-W,W-W*2*spread+1.6,H-1),at(-W,W,H-1)],s.cloth);who(3,-7.4,W-W*2*spread+1);const [x,y]=at(-10.6,W-W*2*spread,12+(r.reduced?0:Math.sin(r.lastFrame/300)*2.4));r.line([[x,y],[x+5,y+4]],s.wood,1);r.rect(x-1.6,y-2.4,3,4.6,tint(s.cloth,1.15));const [px,py]=at(-1,2);r.rect(px-2.2,py-4,4.4,4,'#d9d2c2');r.ellipse(px,py-4,2.2,1,s.cloth);for(const [u,v,q] of [[2,5,1.4],[-3,6,1],[4,1,.9],[6.6,6,1.2]])r.ellipse(...at(u,v),q*1.6,q*.8,s.cloth);const [cx,cy]=at(5.6,-3.4);catOn(r,cx,cy,'#f1ead8');r.ellipse(cx-1,cy-2.6,1.5,1,s.cloth);for(let i=0;i<3;i++)r.ellipse(...at(7+i*1.7,-1.4+i*1.8),.7,.4,s.cloth);},
 dance(r,k,s,folk,who){r.ellipse(...at(0,0),12,6,tint(s.cloth,1.15));r.ellipse(...at(0,0),9.4,4.6,s.cloth);drawDancer(r,...at(-5.4,4.6),1,folk[1],true);drawDancer(r,...at(4.6,-4),2,folk[2],false);who(5,-9,-7);crate(r,6,10.6,-11,-7,6,s.wood);r.ellipse(...at(8.3,-9,7.4),1.8,1.8,'#c0714f');for(let i=0;i<3;i++){const q=r.reduced?.5:(r.lastFrame/1000*.45+i/3)%1,[x,y]=at(8.3,-9,9);r.ctx.globalAlpha=1-q;const nx=x-q*9+Math.sin(q*7+i)*2,ny=y-q*9;r.ellipse(nx,ny,1.4,1,'#8a5b95');r.line([[nx+1.2,ny],[nx+1.2,ny-4.6]],'#8a5b95',.8);}r.ctx.globalAlpha=1;},
 hide(r,k,s,folk,who){const giggle=r.reduced?0:Math.sin(r.lastFrame/110)*Math.max(0,Math.sin(r.lastFrame/900))*.7;crate(r,-11,-5,-11.6,-7,15,s.wood);r.line([at(-8,-6.9,0),at(-8,-6.9,15)],tint(s.wood,.7),.8);r.ellipse(...at(-7.2,-6.9,7),.6,.6,'#d8b45c');const p=at(5,-10.6);r.poly([[p[0]-6+giggle,p[1]-1.6],[p[0]+6+giggle,p[1]+4],[p[0]+5,p[1]-17],[p[0]-5,p[1]-22]],s.cloth);for(const q of [-3,0,3])r.line([[p[0]+q,p[1]-19+q*.5],[p[0]+q+giggle,p[1]+1+q*.5]],tint(s.cloth,.82),.7);r.ellipse(p[0]-1.8,p[1]+3,1.9,1,'#5a4632');r.ellipse(p[0]+2,p[1]+4.8,1.9,1,'#5a4632');who(2,-7.6,5.4,false);const [x,y]=at(-7.6,5.4,18);r.poly([[x-5,y-6],[x+9,y-6],[x+9,y],[x+2,y],[x,y+2.4],[x-1,y],[x-5,y]],'#fffdf4');const c=r.ctx;c.save();c.fillStyle='#5a5148';c.font='4.4px Georgia';c.fillText(`${1+Math.floor((r.lastFrame/1000-r.peek.since)*1.3)} …`,x-2.6,y-1.6);c.restore();crate(r,3,8,3,8,4,s.wood);r.line([at(4,8.1,2),at(7,8.1,2)],tint(s.wood,.7),.7);},
 boat(r,k,s,folk,who){const [x,y]=at(0,-1);for(const dx of [-7,7])r.line([[x+dx-1.8,y+3+dx*.3],[x+dx,y-1+dx*.3],[x+dx+1.8,y+3+dx*.3]],s.wood,1.2);r.poly([[x-17,y-14],[x-9,y-2],[x+8,y+3],[x+18,y-3],[x+15,y-6],[x,y-9]],'#c8604a');r.poly([[x-17,y-14],[x,y-9],[x+15,y-6],[x+18,y-3],[x+17,y-7],[x+2,y-12],[x-12,y-15]],'#8f5a3c');r.line([[x-17,y-14],[x,y-8.6],[x+15,y-5.6]],'#f4ecd8',1.2);r.line([[x,y-9],[x,y-24]],s.wood,1.3);r.poly([[x+1,y-24],[x+10,y-12],[x+1,y-11]],'#fbf7ec');who(1,-6,7.4);const h=r.reduced?0:Math.abs(Math.sin(r.lastFrame/190))*3,[hx,hy]=at(-3,6,7);r.line([[hx,hy+2],[hx+3.6,hy-1-h]],s.wood,1);r.line([[hx+2.6,hy-2.4-h],[hx+5.4,hy-.6-h]],'#55595c',1.8);r.poly([at(W,3.4,0),at(W,-.6,0),at(W,-.6,9),at(W,3.4,9)],'#6f5a4066');},
 nothing(r,k,s,folk,who){r.ellipse(...at(0,0),9,4.5,tint(s.cloth,1.2));chair(r,-1,-1,s.wood);const [x,y]=at(-.4,-.2,3.4),f=folk[1],breath=r.reduced?0:Math.sin(r.lastFrame/1100)*.3;r.poly([[x-2.4,y+.4],[x+2.4,y+.4],[x+2,y-6-breath],[x-2,y-6-breath]],f.coat);r.line([[x-1,y],[x+3,y+1.2],[x+3.2,y+4.6]],f.legs,1.6);r.line([[x+.8,y-.4],[x+4.8,y+.8],[x+5,y+4]],f.legs,1.6);r.ellipse(x,y-8-breath,2.2,2.3,f.skin);r.ellipse(x-.2,y-9.6-breath,2.3,1.3,f.hair);r.line([[x-1.8,y-5],[x+1,y-2]],f.shade,1.4);crate(r,4.6,8,-4.6,-1.4,4.6,s.wood);r.ellipse(...at(6.2,-3,5.6),1.3,1.1,'#fbf7ec');steam(r,...at(6.2,-3,6.6),2);},
 leak(r,k,s,folk,who){const spots=[[-5,-4,'#c0714f'],[3.6,-6,'#6f9fb4'],[2,4,'#d9a45f']];spots.forEach(([u,v,color],i)=>{const q=r.reduced?.5:(r.lastFrame/1000*(.8+i*.17)+i*.4)%1,[x,y]=at(u,v),top=at(u,v,H)[1];r.poly([[x-3,y-3.4],[x+3,y-3.4],[x+2.2,y+.8],[x-2.2,y+.8]],color);r.ellipse(x,y-3.4,3,1.3,tint(color,1.1));r.ellipse(x,y-3.4,2.3,.9,'#9fd0dc');if(q<.7)r.ellipse(x,top+(y-4-top)*(q/.7)**2,.7,1.2,'#7fb8c9');else{const w=(q-.7)/.3;for(const d of [-1,1])r.ellipse(x+d*w*3.4,y-4-Math.sin(w*Math.PI)*3,.5,.5,'#7fb8c9');}});who(1,-8,5.4);who(0,8,2,false);},
 cake(r,k,s,folk,who){who(0,-6,-5);table(r,-4.6,4.6,-4,3.6,5.6,s.wood);const [x,y]=at(0,-.2,5.6);r.ellipse(x,y,6,2.8,'#fbf7ec');for(const [w,h,z,color] of [[5,4,0,'#f1c9b4'],[3.6,3.6,4,'#fbf0dc'],[2.2,3,7.6,'#f1c9b4']]){r.rect(x-w,y-z-h,w*2,h,color);r.ellipse(x,y-z,w,w*.42,color);r.ellipse(x,y-z-h,w,w*.42,'#fffaf0');for(let i=0;i<4;i++)r.ellipse(x-w+w*2*(i+.5)/4,y-z-h+1.1,.8,1.1,'#d8694a');}r.poly([[x+1.6,y-3.8],[x+5.4,y-3],[x+5,y+.8],[x+2,y+1.4]],'#c98c5c');r.ellipse(x,y-12.4,1,1,'#c8573f');who(4,8,4,false);const m=at(8,4);r.ellipse(m[0]-.8,m[1]-9,1.1,.8,'#fffaf0');who(5,-3.4,8.6);},
 books(r,k,s,folk,who){for(let j=0;j<3;j++)for(let i=0;i<8;i++){const u=-11+i*1.5,h=3+peekHash(i,j)*1.4,z=2+j*5.4;r.poly([at(u,-W+.1,z),at(u+1.3,-W+.1,z),at(u+1.3,-W+.1,z+h),at(u,-W+.1,z+h)],['#c8573f','#e2b74a','#4f7f96','#7f9f58','#8a5b95'][Math.floor(peekHash(i*3,j)*5)]);}for(let j=0;j<4;j++)r.line([at(-11.6,-W+.2,1.8+j*5.4),at(1.2,-W+.2,1.8+j*5.4)],s.wood,1);chair(r,2,-1,s.cloth);who(2,4,.6);const [x,y]=at(5.4,1.6,8.4);r.poly([[x-3.4,y-1],[x,y],[x,y-3.4],[x-3.4,y-4.4]],'#fbf7ec');r.poly([[x,y],[x+3.4,y-1],[x+3.4,y-4.4],[x,y-3.4]],'#efe6d0');for(let i=0;i<5;i++){const [bx,by]=at(-5+(i%2)*.7,5,i*1.8);r.poly([[bx-3.4,by],[bx+3.4,by],[bx+3.4,by-1.8],[bx-3.4,by-1.8]],['#4f7f96','#c8573f','#e2b74a','#7f9f58','#8a5b95'][i]);}const [cx,cy]=at(-4.8,5,9);catOn(r,cx,cy,'#4a4542');}
};
// The room floats a little above its own plot, as large as the screen needs to read it.
export function drawPeek(r){
 const k=r.peek;if(!k)return;if(k.sim!==r.sim||r.farewell||r.posing){r.peek=null;return;}
 const age=r.lastFrame/1000-k.since;if(age>PEEK_SECONDS){r.peek=null;return;}const t=r.sim.tile(k.x,k.y);if(!canPeek(r.sim,t)){r.peek=null;return;}
 r.needsDraw=true;
 const open=r.reduced?1:peekEase(age/.55)*peekEase((PEEK_SECONDS-age)/.5);if(open<=0)return;
 const wide=Math.min(230,Math.max(168,r.width*.2)),size=Math.max(1,wide/(W*4)/r.zoom),scale=.5+(size-.5)*open,lift=r.reduced?1:peekEase((age-.25)/.7)*peekEase((PEEK_SECONDS-age-.15)/.5),p=r.p(k.x,k.y),c=r.ctx,a=peekHash(k.x,k.y),era=eraOf(r.sim.year),style=STYLES[era],pal=homePalette(r.sim),roof=(era<1?['#c9b27a','#b89a5c']:pal?.tiles||['#a8604a'])[Math.floor(a*(era<1?2:pal?.tiles.length||1))];
 // Keep the whole room on the screen, also for a home at the edge.
 const half=W*2*scale*r.zoom+10,sx=r.origin.x+p.x*r.zoom,sy=r.origin.y+p.y*r.zoom,up=62*scale*r.zoom,dx=(Math.max(half,Math.min(r.width-half,sx))-sx)/r.zoom,dy=(Math.max(up+8,Math.min(r.height-22*scale*r.zoom-(r.width<700?120:64),sy+6*scale*r.zoom))-sy)/r.zoom;
 c.save();c.translate(p.x+dx*open,p.y+dy*open);c.scale(scale,scale);c.globalAlpha=Math.min(1,open*1.6);r.ellipse(1,5,33,17,'#2f3d3630');r.ellipse(0,2,29,15,'#2f3d3626');
 const sized=r.sized;r.sized=true;
 try{
  drawRoomShell(r,style,era,a);lampOf(r,style,era);
  const who=(i,u,v,right=true)=>{const [x,y]=at(u,v);drawFolk(r,x,y+1.4,i,{...k.folk[i],kind:k.folk[i].kind==='child'?'plain':k.folk[i].kind,tool:'',umbrella:false},right,false);};
  c.save();c.scale(1,1);DRAW_ROOM[k.room](r,k,style,k.folk,who);c.restore();
  if((r.light?.darkness||0)>.4){c.save();c.globalAlpha*=.16;r.poly([at(-W,W),at(-W,W,H),at(-W,-W,H),at(W,-W,H),at(W,-W),at(W,W)],'#ffcf7a');c.restore();}
  // Up goes the roof, and it hangs there until everybody has had a look.
  const bob=r.reduced?0:Math.sin(age*2.2)*.8;c.save();c.translate(0,-lift*(25+bob));c.globalAlpha*=1-.12*lift;if(lift<.4){c.save();c.globalAlpha*=1-lift/.4;walls(r,-W,W,-W,W,H,style.wall);c.restore();}hipped(r,-W,W,-W,W,H,13,roof,2);const [x,y]=at(5,-2,H+8);r.chimney(x,y+2,false);c.restore();
 }finally{r.sized=sized;c.restore();}
}
