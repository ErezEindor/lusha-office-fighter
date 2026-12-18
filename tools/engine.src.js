/* ================= match engine ================= */
const GY0=112,GY1=198,XL=34,XR=350;
const CORNER=[[XL+6,GY1-4],[XR-6,GY0+4]];
// the four turnbuckles anyone can climb (top-rope moves); inside the ring floor, height comes from z
// climbable corners: only the two front posts. A back turnbuckle's top pad sits so high on screen that a fighter
// standing on it would be cut off by the HUD and the top edge.
const POSTS=[[XL+8,GY1-4],[XR-8,GY1-4]];
const PERCH_X=[XL,XR],PERCH_Z=24;// standing on the top turnbuckle, just inside each front post (art: post top y 156, pads y 168-175)
const APRON=[[24,216],[366,134]];
const TEAMN=['THE DATA LAKE','TEAM MEDIUM RARE'];
const DEF={
 erez:{hp:110,pow:3,spd:4,light:'BASS NECK SUPLEX',heavy:'DROP-D POWERBOMB',whip:'GROOVE WHIP',run:'FRETBOARD TACKLE',fin:'THE BASS DROP',taunt:'FUNK IT UP!',bass:1,set:1,hrana:'HURRICANRANA',dropk:'STANDING DROPKICK',snap:'SNAP SUPLEX',belly:'BELLY TO BELLY',ddt:'THE DROP-D DDT'},
 lahav:{hp:120,pow:5,spd:4,light:'PITA ROLL',heavy:'FALAFEL SPIN',whip:'TRAIL TOSS',run:'BOULDER ROLL',fin:'THE TAHINI SPLASH',taunt:'TAHINI TIME!',splash:1},
 shahar:{hp:110,pow:4,spd:4,light:'SIDE B SUPLEX',heavy:'GRILL SLAM',whip:'SPIN THE RECORD',run:'SIDE B SPIN',fin:'THE MEDIUM RARE DROP',taunt:'DROP THE NEEDLE!',build:{at:[4,14,24,34],say:['*SCRATCH*','*SIZZLE*','*FLIP*','ORDER UP!'],sfx:'swish',c:'#ff8a3a',fx:'note'}},
 yair:{hp:115,pow:4,spd:3,light:'POWER CHORD CHOP',heavy:'THE AMP STACK SLAM',whip:'FEEDBACK LOOP',run:'STAGE DIVE TACKLE',fin:'IMAGINE',taunt:'ARE YOU READY TO ROCK?!',build:{at:[4,14,24,34],say:['CLOSE YOUR EYES...','PICTURE THIS...','NOW IMAGINE...','IMAGINE!'],sfx:'cheer',c:'#ffb347',fx:'note'}},
};
const WORDS=['SYNERGY!','PING!','ESCALATED!','BLOCKER!','DEADLINE!','CIRCLE BACK!','SHIP IT!','OOF!'];

/* ---------- drawing a fighter ---------- */
function sprRot(L,x,y,f,fr,flash){
 const th=-f*Math.PI/2,co=Math.cos(th)*2,si=Math.sin(th)*2;
 g.save();
 for(const[ox,oy]of[[-1,0],[1,0],[0,-1],[0,1]]){g.setTransform(co,si,-si,co,Math.round(x)+ox,Math.round(y)+oy);spr(g,L,f>0?1:1,'idle',fr,'#0a0a14')}
 g.setTransform(co,si,-si,co,Math.round(x),Math.round(y));spr(g,L,1,'idle',fr,flash?'#fff':null);
 g.restore();
}
// entrance-only frames ('e' prefix, e.g. Erez with his bass): props stay out of the ring
function entPose(F,p,fr){const r=F&&F.L.fr;if(r&&r.etaunt&&!r.eidle)return p==='taunt'||p==='win'?'etaunt':p;if(!r||!r.eidle)return p;
 if(p==='walk')return r.ewalk1?['ewalk1','eidle','ewalk2','eidle'][(fr>>3)&3]:'eidle';if(p==='idle')return'eidle';if(p==='win'||p==='taunt')return r.ewin?'ewin':'eidle';return p}
// XF: extra draw transform for the next drawF (rotation about the body's middle, scale, alpha), set by drawFighter
let XF={r:0,sx:1,sy:1,a:1};
function drawF(L,x,y,f,pose,fr,flash){
 if(L.img){
  let n='idle',ox=0,oy=0,ff=f;const has=k=>L.fr[k];
  if(L.fr[pose]&&pose!=='idle'&&pose!=='down'&&pose!=='win')n=pose;
  else if(pose==='walk')n=['walk1','idle','walk2','idle'][(fr>>3)&3];
  else if(pose==='run')n=has('run1')?['run1','run2'][(fr>>2)&1]:['walk1','walk2'][(fr>>2)&1];
  else if(pose==='jab')n='punch';
  else if(pose==='apron'&&has('apronwait'))n='apronwait';
  else if(pose==='apron'||pose==='climb')n='grab';
  else if(pose==='perch')n=has('taunt')?'taunt':'win';
  else if(pose==='elbowdrop')n='thrown';
  else if(pose==='crossbody'){n='thrown';ff=-f}
  else if(pose==='tag')n='punch';
  else if(pose==='kick'){n='punch';oy=3;ox=2}
  else if(pose==='grab'||pose==='lift')n='grab';
  else if(pose==='thrown')n='thrown';
  else if(pose==='dropkick'){if(has('dropkick'))n='dropkick';else{n='thrown';ff=-f}}
  else if(pose==='down')n='down';
  else if(pose==='taunt')n=has('taunt')?'taunt':'win';
  else if(pose==='win')n='win';
  else if(pose==='hit')ox=-5;
  const [fx,fw,fh,ax,ay]=L.fr[n];
  g.save();g.setTransform(ff*XF.sx,0,0,XF.sy,Math.round(x),Math.round(y));g.imageSmoothingEnabled=false;
  if(XF.r){const cy=-ay+fh/2+oy;g.translate(0,cy);g.rotate(XF.r);g.translate(0,-cy)}if(XF.a<1)g.globalAlpha=XF.a;
  g.drawImage(L.img,fx,0,fw,fh,-ax+ox,-ay+oy,fw,fh);
  if(flash&&(fr&2)){g.globalAlpha=.45;g.drawImage(L.wimg,fx,0,fw,fh,-ax+ox,-ay+oy,fw,fh)}g.restore();
 }else{
  if(pose==='down'||pose==='thrown'||pose==='dropkick'){sprRot(L,x,y-14,pose==='dropkick'?-f:f,fr,flash);return}
  drawSpr(g,L,x,y,f,{jab:'jab',kick:'jab',grab:'jab',lift:'taunt',taunt:'taunt',win:'win',hit:'hit',walk:'walk',run:'walk'}[pose]||'idle',fr,flash);
 }
}

/* ---------- state ---------- */
const G={scene:'title',menu:0,mode:1,fr:0,T:[],fx:[],pops:[],ban:null,hs:0,shake:0,rope:0,hype:0,lk:null,pin:null,over:null,intro:0,time:0,ref:{x:196,y:120,f:1,pose:'idle'},msg:'',msgT:0,cnt:null,pause:false};
function mk(key,team){const D=DEF[key];return{k:key,L:LOOKS[key],D,team,x:0,y:0,z:0,vx:0,vy:0,vz:0,f:1,hp:D.hp,max:D.hp,lag:D.hp,st:'idle',t:0,dur:0,meter:0,c:{},pc:{},hitDone:false,cs:0,comboT:0,flash:0,ai:{t:0,l:0,r:0,u:0,d:0},rb:0,mash:0,full:0}}
const legal=i=>G.T[i].f[G.T[i].legal],partner=i=>G.T[i].f[1-G.T[i].legal];
function set(F,s,d){F.st=s;F.t=0;F.dur=d||0;F.hitDone=false}
function pop(s,x,y,c){G.pops.push({s,x,y,l:55,c:c||'#fff'})}
function ban(s,t,big){G.ban={s,t,big}}
function burst(x,y,c,n){for(let i=0;i<n;i++)G.fx.push({x,y,vx:(Math.random()*2-1)*2.6,vy:-Math.random()*2.6,l:14+Math.random()*10,c,gr:.15})}
function dust(x,y){for(let i=0;i<8;i++)G.fx.push({x:x+(Math.random()*30-15),y:y-2,vx:(Math.random()*2-1)*1.2,vy:-Math.random()*1.2,l:16,c:'#cfd8f0',gr:.05})}
function ring(x,y,c){G.fx.push({x,y,vx:0,vy:0,l:14,c,ring:1})}
function note(x,y){G.fx.push({x,y,vx:Math.random()*.6-.3,vy:-.6,l:50,c:MG,note:1})}
const word=()=>WORDS[Math.random()*WORDS.length|0];

function startMatch(){
 G.T=[{f:[mk('erez',0),mk('lahav',0)],legal:0,human:true,map:G.mode===1?MERGE:MAP1},{f:[mk('shahar',1),mk('yair',1)],legal:0,human:G.mode===2,map:MAP2}];
 const[A,B]=[legal(0),legal(1)];A.x=120;A.y=170;A.f=1;B.x=260;B.y=140;B.f=-1;
 for(const i of[0,1]){const P=partner(i);set(P,'apron');P.x=APRON[i][0];P.y=APRON[i][1];P.f=i?-1:1}
 G.fx=[];G.pops=[];G.lk=G.pin=G.over=G.ban=G.sub=null;G.intro=130;G.time=300*60;G.msg=TEAMN[0]+' VS';G.msgT=70;G.scene='fight';G.pause=false;
 startEnt();
}
/* ---------- ring entrances ---------- */
const ENT={
 shahar:{nick:'"MEDIUM RARE"',line:'SPINS VINYL. GRILLS STEAK.',c:'#ff8a3a',fx:'vinyl',sfx:'swish'},
 yair:{nick:'"YOKO"',line:'ONE MORE SONG. ONE MORE SLAM.',c:'#ffb347',fx:'note',sfx:'cheer'},
 lahav:{nick:'THE TAHINI TITAN',line:'FUELED BY SESAME.',c:'#e8c070',fx:'sesame',sfx:'cheer'},
 erez:{nick:'THE FUNK ENGINEER',line:'SLAPS BASS. SHIPS CODE.',c:MG,fx:'note',sfx:'bass'},
 ref:{nick:'THE CEO',line:"6'3\" OF FINAL DECISIONS.",c:'#fff',fx:'flash',sfx:'bell'}
};
function startEnt(){
 const T0=G.T[0],T1=G.T[1];
 G.ent={i:0,t:0};
 G.ent.list=[[T1.f[0],'INTRODUCING, FROM '+TEAMN[1]],[T1.f[1],'AND HIS TAG PARTNER'],[T0.f[1],'AND FROM '+TEAMN[0]],[T0.f[0],'AND HIS TAG PARTNER'],[null,'AND YOUR REFEREE']];
 for(const[F]of G.ent.list)if(F){F.ex=F.x;F.ey=F.y;F.ef=F.f;F.in=0}
 G.ref.ex=196;G.ref.ey=120;G.ref.in=0;G.scene='ent';G.fx=[];G.pops=[];
}
function stepEnt(skip){
 const E=G.ent;if(G.shake>0)G.shake--;
 if(skip){for(const[F]of E.list){const o=F||G.ref;o.in=1;o.x=o.ex;o.y=o.ey;if(F)F.f=F.ef}G.scene='fight';G.msg=TEAMN[0]+' VS';G.msgT=70;G.intro=130;return}
 const[F,ann]=E.list[E.i],o=F||G.ref,key=F?F.k:'ref',D=ENT[key],t=E.t;
 if(t===0){o.side=o.ex<192?-1:1;o.x=o.ex<192?-30:W+30;o.y=152;o.in=0.5;snd(D.sfx)}
 if(t<50){const a=t/50;o.x=(o.side<0?-30:W+30)+(192-(o.side<0?-30:W+30))*a;o.y=152;o.pose='walk';if(F)F.f=-o.side}
 else if(t<120){o.pose=F?((t>>4)&1?'taunt':'win'):(t<85?'over':'point');if(t===50){G.hype=160;G.shake=3}
  if(t%6===0)entFx(D,o);if(t%16===0)snd(D.sfx);if(key==='lahav'){const i=[60,76,92].indexOf(t);if(i>=0)G.pops.push({s:['TA-','HI-','NI!!'][i],x:192+(i-1)*40,y:96,l:40,c:D.c})}}
 else if(t<160){const a=(t-120)/40;o.x=192+(o.ex-192)*a;o.y=152+(o.ey-152)*a;o.pose='walk';if(F)F.f=o.ex>192?1:-1}
 else{o.x=o.ex;o.y=o.ey;o.in=1;o.pose='idle';if(F)F.f=F.ef;E.i++;E.t=0;if(E.i>=E.list.length){G.ref.x=G.ref.ex;G.ref.y=G.ref.ey;G.scene='fight';G.msg=TEAMN[0]+' VS';G.msgT=70;G.intro=130}return}
 E.t++;
}
function entFx(D,o){
 const x=o.x+(Math.random()*60-30),y=o.y-110-Math.random()*20;
 if(D.fx==='note'){note(o.x+(Math.random()*50-25),o.y-100);burst(o.x,o.y-60,D.c,3)}
 else if(D.fx==='sesame')for(let i=0;i<4;i++)G.fx.push({x:192+(Math.random()*240-120),y:20,vx:Math.random()*.6-.3,vy:.8+Math.random(),l:90,c:Math.random()<.5?'#f4e2b0':'#e8c070'});
 else if(D.fx==='vinyl')G.fx.push({x,y,vx:(Math.random()*2-1)*1.4,vy:-1,l:50,c:'#111',disc:1,gr:.04});
 else if(D.fx==='mail')G.fx.push({x,y,vx:(Math.random()*2-1)*1.2,vy:-.8,l:50,c:'#fff',mail:1,gr:.03});
 else burst(o.x,o.y-90,'#fff',6);
}
function drawEnt(){
 SX=SY=0;if(G.shake>0){SX=(Math.random()*2-1)*G.shake|0;SY=(Math.random()*2-1)*G.shake|0}
 g.drawImage(BGR,SX,SY);if(G.hype>0){G.hype--;const bb=(G.fr>>2)&1?2:1;g.drawImage(BGR,0,26,W,36,SX,26-bb+SY,W,36)}
 const E=G.ent,[CF]=E.list[Math.min(E.i,E.list.length-1)],cur=CF||G.ref,D=ENT[CF?CF.k:'ref'];
 g.globalAlpha=.55;R(-8,-8,W+16,H+16,'#05040c');g.globalAlpha=1;
 // spotlight cone
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.16+((G.fr>>3)&1)*.03;g.fillStyle=D.c==='#fff'?'#fff8d0':D.c;
 g.beginPath();g.moveTo(cur.x-10+SX,0);g.lineTo(cur.x+10+SX,0);g.lineTo(cur.x+38+SX,cur.y+4+SY);g.lineTo(cur.x-38+SX,cur.y+4+SY);g.closePath();g.fill();
 g.globalAlpha=.25;g.beginPath();g.ellipse(cur.x+SX,cur.y+SY,40,9,0,0,Math.PI*2);g.fill();g.restore();
 const ents=[];
 for(const[F]of E.list){const o=F||G.ref;if(!o.in)continue;
  ents.push({y:o.y,d:()=>{shadow(o.x,o.y,F?undefined:24);drawF(F?F.L:LOOKS.ref,o.x+SX,o.y+SY,F?F.f:G.ref.f,entPose(F,o.in===1?'idle':o.pose,G.fr+(F?F.team*13:0)),G.fr+(F?F.team*13:0),false)}})}
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
 for(const p of G.fx){if(p.note){R(p.x,p.y,3,2,p.c);R(p.x+2,p.y-6,1,6,p.c);R(p.x+2,p.y-6,3,1,p.c)}
  else if(p.disc){R(p.x-4,p.y-4,9,9,'#111');R(p.x-5,p.y-2,11,5,'#111');R(p.x-1,p.y-1,3,3,'#ff8a3a');R(p.x+((G.fr>>2)&1?2:-3),p.y-3,1,1,'#555')}
  else if(p.mail){R(p.x-4,p.y-3,9,6,'#fff');R(p.x-4,p.y-3,9,1,'#9ab');R(p.x-1,p.y-1,3,1,'#9ab')}
  else R(p.x,p.y,2,2,p.c)}
 frontRopes();
 for(const p of G.pops)otxt(p.s,p.x,p.y,8,p.c,'center');
 SX=SY=0;
 if(E.i<E.list.length){const[F,ann]=E.list[E.i],t=E.t;
  otxt(ann,192,30,8,'#fff','center');
  if(t>=40){const k=Math.min(1,(t-40)/12),y=H-58+Math.round((1-k)*60);
   g.globalAlpha=.85;R(0,y,W,46,'#0a0818');g.globalAlpha=1;R(0,y,W,2,D.c);R(0,y+44,W,2,D.c);
   otxt(F?(F.L.name+(F.L.last?' '+F.L.last:'')):'YONI',192,y+8,16,D.c,'center');otxt(D.nick,192,y+26,8,'#fff','center');otxt(D.line,192,y+36,8,'#9aa','center')}}
 if((G.fr>>5)&1)otxt('PRESS ENTER TO SKIP',376,6,8,'#777','right');
}


/* ---------- input ---------- */
const MAP1={left:['KeyA'],right:['KeyD'],up:['KeyW'],down:['KeyS'],s:['KeyF'],g:['KeyG'],r:['KeyH'],t:['KeyR']};
const MAP2={left:['ArrowLeft'],right:['ArrowRight'],up:['ArrowUp'],down:['ArrowDown'],s:['KeyK'],g:['KeyL'],r:['Semicolon'],t:['KeyO']};
const MERGE={};for(const k in MAP1)MERGE[k]=MAP1[k].concat(MAP2[k]);
const held=new Set(),vk=new Set();
const isDown=c=>held.has(c)||vk.has(c);
function readCtrl(map){const o={};for(const k in map)o[k]=map[k].some(isDown);return o}
const GK=new Set(Object.values(MERGE).flat().concat(['Enter','Space','Escape','KeyQ']));
let engaged=false;const scr=document.getElementById('scr');
addEventListener('keydown',e=>{if(e.code==='KeyM'){mute=!mute;return}if(engaged&&GK.has(e.code))e.preventDefault();au();held.add(e.code)});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>held.clear());
scr.addEventListener('pointerdown',()=>{engaged=true;au();scr.focus();vk.add('Enter');setTimeout(()=>vk.delete('Enter'),80)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.cab'))engaged=false});
for(const bt of document.querySelectorAll('#pad button')){const k=bt.dataset.k;
 bt.addEventListener('pointerdown',e=>{e.preventDefault();au();engaged=true;vk.add(k);bt.setPointerCapture(e.pointerId)});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])bt.addEventListener(ev,()=>vk.delete(k));}
let M={},Mp={};

/* ---------- audio extras ---------- */
Object.assign(SND,{
 big:()=>{noise(.16,.26,1500);tone(120,.2,'square',40,.08)},
 slam:()=>{noise(.32,.35,700);tone(90,.3,'sine',30,.3)},
 rope:()=>tone(150,.18,'triangle',80,.14),
 grab:()=>tone(220,.08,'square',330,.05),
 thud:()=>noise(.12,.2,500),
 bell:()=>{for(let i=0;i<3;i++)tone(1250,.35,'triangle',null,.12,i*.22)},
 count:()=>{noise(.06,.3,900);tone(300,.08,'square',200,.05)},
 tag:()=>{tone(660,.06,'square',null,.06);tone(880,.08,'square',null,.06,.07)},
 deadline:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.09,'square',null,.05,i*.06)),
 kick:()=>tone(400,.25,'square',900,.06),
 sel:()=>tone(660,.05,'square',null,.05),
 taunt:()=>{tone(523,.1,'square',null,.05);tone(659,.12,'square',null,.05,.1)},
 slap:()=>{tone(110,.08,'sawtooth',70,.12);noise(.03,.1,4000)}
});
const snd=k=>SND[k]&&SND[k]();

/* ---------- helpers ---------- */
const STANDING=F=>['idle','walk','run','jab','kick','taunt','twhiff','hit','stomp','whipped'].includes(F.st);
const FROZEN=new Set(['lock','hold','held','mv','lifted','sub','subbed','pin','pinned','apron','win','celebrate','dejected']);
function clampF(F){let hx=0,hy=0;if(F.x<XL){F.x=XL;hx=1}if(F.x>XR){F.x=XR;hx=1}if(F.y<GY0){F.y=GY0;hy=1}if(F.y>GY1){F.y=GY1;hy=1}return hx||hy?{x:hx,y:hy}:null}
const downDur=F=>Math.round(70+(1-F.hp/F.max)*50);
function chkMeter(F){if(F.meter>=100&&!F.full){F.full=1;if(G.T[F.team].f[G.T[F.team].legal]===F){ban('DEADLINE!',50);snd('deadline')}}if(F.meter<100)F.full=0}
function dmg(A,D,d){D.hp=Math.max(0,D.hp-d);A.meter=Math.min(100,A.meter+d);D.meter=Math.min(100,D.meter+d*.5);chkMeter(A);chkMeter(D)}
function knock(D,dir,vz=3.2){set(D,'fall');D.vz=vz;D.z=Math.max(D.z,1);D.vx=dir*1.8;D.vy=0}
function hit(A,D,d,kind){
 if(D.st==='whipped'){d+=6;kind='down'}
 dmg(A,D,d);D.flash=3;const dir=D.x>A.x?1:-1;
 G.hs=kind==='down'?6:4;G.shake=kind==='down'?4:2;G.hype=Math.max(G.hype,kind==='down'?60:25);snd(kind==='down'?'big':'hit');
 burst(D.x-dir*8,D.y-60,YL,kind==='down'?14:8);if(kind==='down')ring(D.x,D.y-2,'#fff');if(d>=8)pop(word(),D.x,D.y-104);
 if(kind==='down')knock(D,dir);else{set(D,'hit',kind==='stagger'?26:14);D.hk=kind;D.vx=dir*(kind==='stagger'?2.4:1.3);D.vy=0}
}
const DKHIT={hx:-6,hw:50,dmg:10,kind:'down'};// the running dropkick's hitbox (not a table yet)
// a strike step connects when the opponent's middle is inside its hitbox (and close enough in depth)
function att(F,O,st){
 if(F.hitDone||!STANDING(O)||Math.abs(O.y-F.y)>12)return;
 const dx=(O.x-F.x)*F.f,x0=+st.hx||0;
 if(dx>x0&&dx<x0+(+st.hw||0)){F.hitDone=true;hit(F,O,Math.round((+st.dmg||0)*(.85+F.D.pow*.05)),st.kind||'light');if(F.st==='jab')F.comboT=26}
}
function land(F){
 if(F.st==='dropkick'){set(F,'down',26);dust(F.x,F.y);snd('thud');return}
 set(F,'down',downDur(F));F.vx*=.3;F.vy=0;G.shake=Math.max(G.shake,3);snd('thud');dust(F.x,F.y);
}

/* ---------- actions ---------- */
const ROPE_T=18;// frames to step through the ropes on a tag
function ropeStep(F){const a=Math.min(1,F.t/ROPE_T),e=a*a*(3-2*a);F.x=F.sx+(F.tx-F.sx)*e;F.y=F.sy+(F.ty-F.sy)*e;return a>=1}
function tag(F){const T=G.T[F.team],P=T.f[1-T.legal];if(P.hp<5)return false;
 T.legal=1-T.legal;const[cx,cy]=CORNER[F.team];
 // the fresh partner ducks through the ropes into the ring; the tagged fighter climbs out to the apron
 set(P,'stepin',ROPE_T);P.sx=APRON[F.team][0];P.sy=APRON[F.team][1];P.tx=cx+(F.team?-14:14);P.ty=cy+(F.team?6:-6);P.x=P.sx;P.y=P.sy;P.z=0;P.vx=P.vy=0;P.f=F.team?-1:1;P.pc={...F.c};P.c={};
 set(F,'stepout',ROPE_T);F.sx=F.x;F.sy=F.y;F.tx=APRON[F.team][0];F.ty=APRON[F.team][1];F.vx=F.vy=0;F.z=0;F.f=F.team?1:-1;F.callT=180;
 ban('TAG!',50);snd('tag');return true}
/* ---------- top-rope moves (any fighter, any corner) ---------- */
function nearPost(F){return POSTS.find(([x,y])=>Math.hypot(F.x-x,(F.y-y)*1.4)<34)}
function climbStart(F,[cx,cy]){set(F,'climb',ACT.dive.climb);F.sx=F.x;F.sy=F.y;F.cx=PERCH_X[cx<(XL+XR)/2?0:1];F.cy=cy;F.ch=PERCH_Z;
 F.vx=F.vy=0;snd('swish')}
function diveStart(F,O){F.dk=O.st==='down'||O.st==='pinned'?'elbow':'cross';set(F,'dive',ACT.dive.flight);F.sx=F.x;F.sy=F.y;F.z=F.ch;
 // aim at where the opponent is now; he can still roll or step away
 const tx=Math.max(XL,Math.min(XR,O.x-(F.dk==='cross'?F.f*10:0))),ty=Math.max(GY0,Math.min(GY1,O.y));F.tx=tx;F.ty=ty;
 ban(F.dk==='elbow'?'TOP-ROPE ELBOW!':'FLYING CROSSBODY!',50);snd('swish');G.hype=Math.max(G.hype,90)}
function diveLand(F,O){const ad=Math.abs(O.x-F.x),ady=Math.abs(O.y-F.y),D=ACT.dive;
 if(F.dk==='elbow'&&O.st==='down'&&ad<D.reach&&ady<D.depth){dmg(F,O,D.elbow[0]);O.t=0;O.flash=4;set(F,'down',D.elbow[1]);G.shake=7;G.hs=8;snd('slam');snd('big');burst(O.x,O.y-10,'#fff',18);dust(O.x,O.y);pop(word(),O.x,O.y-70);G.hype=Math.max(G.hype,140)}
 else if(F.dk==='cross'&&STANDING(O)&&ad<D.reach&&ady<D.depth){hit(F,O,D.cross[0],'down');set(F,'down',D.cross[1]);dust(F.x,F.y)}
 else{dmg(O,F,D.crash[0]);set(F,'down',D.crash[1]);F.crashT=G.fr+D.crash[1];F.flash=4;G.shake=5;snd('thud');dust(F.x,F.y);ban('CRASH!',40)}}
function lockUp(F,O){const mid=(F.x+O.x)/2;F.f=O.x>F.x?1:-1;O.f=-F.f;F.x=mid-F.f*15;O.x=mid+F.f*15;O.y=F.y;clampF(F);clampF(O);
 set(F,'lock');set(O,'lock');F.vx=F.vy=O.vx=O.vy=0;F.mash=O.mash=0;{const R=ACT.lockup.cpuRate;G.lk={a:F,b:O,t:0,ra:R[0]+Math.random()*R[1],rb:R[0]+Math.random()*R[1]}}snd('grab')}
// grapple moves per fighter, chosen by the opponent's health: healthy (any button), hurt (F / FWD+F), weak (any).
// Each entry: [name, kind]. Kinds share one animation each; a fighter's sheet B frames gr1a..gr4b (tier, beat)
// replace the stand-in poses, and the victim uses sheet V frames (flipped, heldflat, heldup, shoulders, slammed,
// headdrop) when present. How each kind moves is in MOVES below. Erez keeps his own tiered set (W.D.set).
// A 5th entry, when there is one, is the heavy move once the opponent is weak (FWD+grab under a third of his health).
// The 5th moves and Shahar's GRILL SLAM follow the phases of classic arcade moves: grab, lift, turn, contact.
const GRAP={lahav:[['PITA ROLL','armdrag'],['TAHINI TWIST','scissors'],['FALAFEL SPIN','tornado'],['THE SESAME DESTROYER','destroyer'],['HUMMUS DIP','neckbreaker']],
 shahar:[['FLIP THE PATTY','toss'],['SIDE B SUPLEX','suplex'],['GRILL SLAM','powerslam'],['WELL DONE','bomb'],['CUTTING BOARD','backbreaker']],
 yair:[['ROADIE TOSS','toss'],['FEEDBACK SUPLEX','suplex'],['THE AMP STACK SLAM','slam'],['HEADLINER','bomb'],['FINAL CHORUS','piledriver']]};
// ACT: the tunable rules of the starter moves (docs/animation-system.md, section 10). Frames at 60 fps, damage in HP.
// cooldown = frames before the same fighter may start that move again; interrupt = what can cut it short.
let ACT={
 lockup:{struggle:60,powBonus:.1,cpuRate:[.08,.05],holdDur:45,interrupt:'none: the mash decides'},
 taunt:{dur:44,meterAt:22,meter:10,cooldown:60,interrupt:'roll-up by the opponent while taunting'},
 dive:{climb:22,perch:70,flight:24,arc:28,reach:30,depth:16,elbow:[14,22],cross:[13,20],crash:[6,50],interrupt:'target moves away: crash'},
 runslam:{reach:40,depth:14,dmg:16,cooldown:0,interrupt:'none once lifted'},
 sub:{apply:16,max:420,tick:30,dmg:3,tapAt:0,need:16,needHp:24,cpuRate:.12,ropeDist:22,ropeAfter:20,cooldown:300,interrupt:'escape mash, rope break, time limit; tap-out at tapAt HP wins'}
};
const RUNGRAB={shahar:'HOT PLATE',yair:'STAGE CRASH'};// running power slam (needs RUN then grab near a standing opponent)
const SUBN={erez:'SLOW JAM',lahav:'THE BIG SQUEEZE',shahar:'LOW AND SLOW',yair:'LULLABY'};// submission from the facelock: DOWN+grab
function cdOk(F,k){return !(F.cd&&F.cd[k]>G.fr)}
function cdSet(F,k){const c=ACT[k]&&ACT[k].cooldown;if(c)(F.cd||(F.cd={}))[k]=G.fr+c}
// MOVES: each grapple kind is a list of steps, played by mvAt() in matches and in the move editor (index.html#editor),
// so what is tuned in the editor is exactly what happens in a match. The editor's "Copy all moves" gives this object.
// A step lasts d frames (60 a second). Attacker: a = sheet B beat ('a','b','c' -> frame gr<tier><beat>) or a pose name,
// af = the pose to use when that frame is missing, az = height, ar = rotation. Victim: vs 'h' held (standing) or 'l' lifted,
// v = his pose (a sheet V frame), dx/dz = offset from the attacker (facing right), r = rotation, bk 1 = drawn behind,
// vf 1 = he ends facing the same way as the attacker. tw 1 = glide to the next step's numbers; arc/aarc = extra height
// for the victim/attacker in the middle of the glide; ph/spin = turn the pair round (in half turns) during the step.
// ev 'impact' = the victim lands here (dx is where), 'shake' = a small screen shake. heavy 1 = a longer hit stop at tier 4.
// Strikes (type 'strike', the first of the Versus moves): a step with hit 1 can connect. Its hitbox runs hx..hx+hw in
// front of the attacker and hy..hy+hh above the floor (height is for Versus crouching; the ring only checks depth);
// dmg and kind ('light', 'stagger', 'down') say what it does. down 1 = it only hits a fighter lying on the mat.
let MOVES={
 "toss":{"s":[
  {"d":18,"a":"a","af":"grab","vs":"h","dx":22,"tw":1},
  {"d":29,"a":"b","af":"lift","vs":"l","v":"flipped","dx":22,"dz":18,"r":-0.6,"tw":1,"arc":34},
  {"d":18,"a":"b","af":"idle","ev":"impact","dx":54,"r":0.8},
  {"d":22,"a":"idle"}]},
 "slam":{"s":[
  {"d":29,"a":"a","af":"lift","vs":"l","v":"heldflat","dx":16,"tw":1},
  {"d":18,"a":"b","af":"lift","vs":"l","v":"heldflat","dx":16,"dz":42,"tw":1},
  {"d":22,"a":"b","af":"idle","ev":"impact","dx":42},
  {"d":25,"a":"idle"}]},
 "suplex":{"s":[
  {"d":22,"a":"a","af":"grab","vs":"h","dx":24,"tw":1},
  {"d":25,"a":"a","af":"lift","vs":"l","v":"heldup","dx":24,"dz":8,"tw":1,"arc":44},
  {"d":22,"a":"b","af":"down","ev":"impact","dx":-38,"r":-1.1},
  {"d":25,"a":"idle"}]},
 "bomb":{"heavy":1,"s":[
  {"d":32,"a":"a","af":"lift","vs":"l","v":"shoulders","dx":14,"tw":1},
  {"d":22,"a":"a","af":"lift","vs":"l","v":"shoulders","dz":60,"tw":1},
  {"d":11,"a":"b","af":"lift","vs":"l","v":"slammed","dz":60,"tw":1},
  {"d":22,"a":"b","af":"idle","ev":"impact","dx":36},
  {"d":21,"a":"idle"}]},
 "armdrag":{"s":[
  {"d":14,"a":"a","af":"grab","vs":"h","dx":20,"tw":1},
  {"d":25,"a":"b","af":"lift","vs":"l","v":"flipped","dx":20,"dz":8,"r":-0.7,"tw":1,"arc":26,"aarc":14},
  {"d":22,"a":"c","af":"down","ev":"impact","dx":52,"r":0.8},
  {"d":18,"a":"idle"}]},
 "scissors":{"s":[
  {"d":14,"a":"a","af":"lift","vs":"h","dx":22,"tw":1},
  {"d":25,"a":"b","af":"thrown","vs":"l","v":"flipped","dx":22,"dz":8,"az":40,"r":-0.5,"ar":0.25,"tw":1,"arc":26},
  {"d":22,"a":"c","af":"down","ev":"impact","dx":58,"r":0.8},
  {"d":22,"a":"idle"}]},
 "tornado":{"s":[
  {"d":18,"a":"a","af":"grab","vs":"h","dx":20,"tw":1},
  {"d":14,"a":"b","af":"thrown","vs":"h","dx":20,"ph":0,"spin":2.3,"tw":1},
  {"d":11,"a":"b","af":"thrown","vs":"h","v":"headdrop","dx":20,"dz":9,"az":20,"ph":2.3,"spin":1.7,"tw":1},
  {"d":29,"a":"c","af":"down","ev":"impact","dx":24,"vf":1},
  {"d":25,"a":"idle"}]},
 "destroyer":{"heavy":1,"s":[
  {"d":22,"a":"a","af":"lift","vs":"h","dx":18,"tw":1},
  {"d":17,"a":"b","af":"thrown","vs":"l","v":"heldup","dx":18,"dz":18,"az":30,"tw":1},
  {"d":12,"a":"b","af":"thrown","vs":"l","v":"headdrop","dx":11,"dz":32,"az":55,"tw":1},
  {"d":29,"a":"c","af":"down","ev":"impact","dx":14,"r":0.3},
  {"d":28,"a":"idle"}]},
 "backbreaker":{"s":[
  {"d":20,"a":"a","af":"grab","vs":"h","dx":20,"tw":1},
  {"d":22,"a":"a","af":"lift","vs":"l","v":"heldflat","dx":14,"dz":30,"tw":1},
  {"d":12,"a":"b","af":"lift","vs":"l","v":"heldflat","dx":8,"dz":46,"r":0.25,"tw":1},
  {"d":10,"a":"c","af":"getup","vs":"l","v":"slammed","dx":6,"dz":20,"ev":"shake","tw":1},
  {"d":14,"a":"c","af":"getup","vs":"l","v":"slammed","dx":10,"dz":22,"tw":1},
  {"d":18,"a":"c","af":"getup","ev":"impact","dx":30,"r":0.6},
  {"d":20,"a":"idle"}]},
 "powerslam":{"s":[
  {"d":22,"a":"a","af":"lift","vs":"l","v":"heldflat","dx":16,"dz":20,"tw":1},
  {"d":16,"a":"a","af":"lift","vs":"l","v":"heldflat","dx":16,"dz":42,"tw":1},
  {"d":10,"a":"b","af":"thrown","vs":"l","v":"slammed","dx":28,"dz":18,"az":10,"ar":0.5,"tw":1},
  {"d":26,"a":"c","af":"down","ev":"impact","dx":32},
  {"d":22,"a":"idle"}]},
 "piledriver":{"heavy":1,"s":[
  {"d":22,"a":"a","af":"grab","vs":"h","dx":18,"tw":1},
  {"d":24,"a":"a","af":"lift","vs":"l","v":"heldup","dx":14,"dz":8,"tw":1,"arc":18},
  {"d":20,"a":"b","af":"lift","vs":"l","v":"heldup","dx":8,"dz":24,"tw":1},
  {"d":9,"a":"c","af":"getup","vs":"l","v":"headdrop","dx":8,"dz":2,"ev":"shake"},
  {"d":24,"a":"c","af":"getup","ev":"impact","dx":18,"r":0.3},
  {"d":24,"a":"idle"}]},
 "runslam":{"dmg":16,"heavy":1,"s":[
  {"d":14,"a":"a","af":"lift","vs":"l","v":"heldflat","dx":12,"dz":28,"adx":18,"tw":1},
  {"d":14,"a":"b","af":"lift","vs":"l","v":"heldflat","dx":14,"dz":40,"adx":16,"tw":1},
  {"d":12,"a":"b","af":"thrown","vs":"l","v":"slammed","dx":26,"dz":14,"az":8,"ar":0.5,"adx":8,"tw":1},
  {"d":26,"a":"c","af":"down","ev":"impact","dx":30},
  {"d":22,"a":"idle"}]},
 "neckbreaker":{"s":[
  {"d":18,"a":"a","af":"grab","vs":"h","dx":18,"tw":1},
  {"d":14,"a":"b","af":"grab","vs":"h","dx":12,"r":-0.35,"tw":1},
  {"d":11,"a":"b","af":"thrown","az":10,"ar":-0.4,"vs":"l","v":"slammed","dx":16,"dz":14,"tw":1},
  {"d":26,"a":"c","af":"down","ev":"impact","dx":26,"r":-0.4},
  {"d":22,"a":"idle"}]},
 "jab":{"type":"strike","s":[
  {"d":3,"a":"jab"},
  {"d":4,"a":"jab","hit":1,"hx":-6,"hw":50,"hy":56,"hh":22,"dmg":3,"kind":"light"},
  {"d":7,"a":"jab"}]},
 "jab3":{"type":"strike","s":[
  {"d":5,"a":"jab"},
  {"d":5,"a":"jab","hit":1,"hx":-6,"hw":54,"hy":56,"hh":22,"dmg":6,"kind":"down"},
  {"d":12,"a":"jab"}]},
 "kick":{"type":"strike","s":[
  {"d":8,"a":"kick"},
  {"d":5,"a":"kick","hit":1,"hx":-6,"hw":56,"hy":36,"hh":24,"dmg":8,"kind":"stagger"},
  {"d":11,"a":"kick"}]},
 "stomp":{"type":"strike","down":1,"s":[
  {"d":9,"a":"stomp","af":"kick"},
  {"d":1,"a":"stomp","af":"kick","hit":1,"hx":-52,"hw":104,"hy":0,"hh":14,"dmg":4,"kind":"light"},
  {"d":10,"a":"stomp","af":"kick"}]}
};
const MOVES0=JSON.stringify(MOVES);
function mvLen(k){return MOVES[k].s.reduce((n,s)=>n+(s.d|0),0)}
// where a move is at frame t: the step, how far through it (u), and the glided numbers
function mvAt(k,t){const S=MOVES[k].s;let i=0,t0=0;while(i<S.length-1&&t>=t0+(S[i].d|0)){t0+=S[i].d|0;i++}
 const s=S[i],u=s.d?Math.max(0,Math.min(1,(t-t0)/s.d)):1,n=S[i+1],e=u*u*(3-2*u),N=k=>{const a=+s[k]||0;return s.tw&&n?a+((+n[k]||0)-a)*e:a},b=Math.sin(u*Math.PI);
 const o={i,s,u,t0,dx:N('dx'),dz:N('dz')+(s.tw?b*(+s.arc||0):0),az:N('az')+(s.tw?b*(+s.aarc||0):0),r:N('r'),ar:N('ar'),c:1,bk:!!s.bk};
 if(s.spin){const a=((+s.ph||0)+u*s.spin)*Math.PI,c=Math.cos(a);o.c=c;o.dx*=c;o.bk=Math.sin(a)<=0}
 return o}
// the attacker's pose for a step: his sheet B frame for this tier and beat, or the fallback
// a strike step's pose: the frame if the atlas has it, a pose drawF knows, or the fallback
const PSEUDO=new Set(['jab','kick','walk','run','idle','down','win','taunt','grab','lift','thrown','hit']);
function stPose(L,s){const r=L.fr||{};return r[s.a]?s.a:PSEUDO.has(s.a)?s.a:(s.af||'idle')}
function mvPose(L,s,i){if(s.a==='a'||s.a==='b'||s.a==='c'){const n='gr'+(i+1)+s.a;return L.fr&&L.fr[n]?n:(s.af||'grab')}
 if(s.a&&s.af&&!PSEUDO.has(s.a)&&!(L.fr&&L.fr[s.a]))return s.af;return s.a||'idle'}
// the victim's pose while held, as in a match (fpose 'held' / 'lifted')
function mvVPose(L,s){const r=L.fr||{};if(s.v&&r[s.v])return s.v;return s.vs==='l'?(r.heldflat?'heldflat':'thrown'):(r.facelocked?'facelocked':'grab')}
function grapTier(L,mt,n){const r=L.hp/L.max;return r>.66?0:r>.33?(mt==='heavy'?2:1):mt==='heavy'&&n>4?4:3}
// the names a hold would do right now, for the hint line: [F, FWD+F]
function grapNames(W,L){const G2=GRAP[W.k];if(G2)return[G2[grapTier(L,'light',G2.length)][0],G2[grapTier(L,'heavy',G2.length)][0]];
 if(W.D.set){const r=L.hp/L.max,m=r>.66?['dropk','hrana']:r>.33?['snap','belly']:['ddt','ddt'];return m.map(k=>W.D[k])}return[W.D.light,W.D.heavy]}
function startTable(W,L,kind,i,nm){
 set(W,'mv',mvLen(kind));W.mt='g';W.prevP=null;W.recT=null;W.trail=[];W.mi=-1;W.vdone=0;W.gk=kind;W.gi=i;W.gf=W.f;W.vx=W.vy=0;set(L,'held');L.z=0;L.vp=null;W.y=Math.min(W.y,GY1-.5);L.y=W.y+.5;
 ban(nm+'!',60);snd('grab')}
function doMove(W,L,mt){
 if(GRAP[W.k]&&(mt==='light'||mt==='heavy')){const i=grapTier(L,mt,GRAP[W.k].length),[nm,kind]=GRAP[W.k][i];
  return startTable(W,L,kind,i,nm)}
 if(mt==='sub')return subStart(W,L);
 if(W.D.set&&(mt==='light'||mt==='heavy')){const r=L.hp/L.max;mt=r>.66?(mt==='light'?'dropk':'hrana'):r>.33?(mt==='light'?'snap':'belly'):'ddt'}
 const nm=W.D[mt];
 if(mt==='whip'){const dir=L.x>W.x?1:-1;set(W,'idle');set(L,'whipped');L.vx=dir*3.4;L.vy=0;L.rb=0;L.f=dir;ban(nm,50);snd('swish');return}
 if(mt==='fin'){W.meter=0;W.full=0}
 set(W,'mv',{light:56,heavy:50,hrana:48,dropk:40,snap:48,belly:52,ddt:72,fin:W.D.bass?104:W.D.splash?134:124}[mt]);W.mt=mt;W.vx=W.vy=0;
 set(L,W.D.set&&mt!=='fin'?'held':'lifted');L.z=0;W.y=Math.min(W.y,GY1-.5);L.y=W.y+.5;
 ban(nm+'!',mt==='fin'?110:60,mt==='fin');snd(mt==='fin'?'cheer':'grab');if(mt==='fin')G.hype=160;
}
function moveUpd(W,L){
 const t=W.t,f=W.f,fin=W.mt==='fin',bass=fin&&W.D.bass;
 const impact=(d,x,big)=>{L.vp=null;L.rot=0;L.spx=1;L.bk=0;L.sqT=G.fr;W.sqT=G.fr;L.x=x;L.y=W.y+.5;L.z=0;clampF(L);ring(L.x,L.y-2,big?YL:'#fff');dmg(W,L,d);L.flash=4;set(L,'down',downDur(L));G.shake=big?8:5;G.hs=big?10:6;snd('slam');if(big)snd('big');burst(L.x,L.y-8,'#fff',big?26:14);dust(L.x,L.y);G.hype=Math.max(G.hype,big?160:80);pop(word(),L.x,L.y-70)};
 let s=0;W.pose='lift';
 const end=()=>{if(t>=W.dur){set(W,'idle');W.pose=null;W.z=0;L.vp=null}};
 const hold=(dx,dz)=>{L.st='held';L.x=W.x+f*dx;L.y=W.y+.5;L.z=dz||0};
 const arc=(a,x0,x1,h)=>{L.st='lifted';const e=a*a*(3-2*a);L.x=W.x+f*(x0+(x1-x0)*e);L.y=W.y+.5;L.z=Math.sin(a*Math.PI)*h+(1-a)*8};
 if(W.mt==='g'){const M=MOVES[W.gk],o=mvAt(W.gk,W.t),st=o.s,i=W.gi,g2=W.gf,big=i>=3;
  W.f=g2;W.z=o.az;W.rot=o.ar;W.spx=st.spin?Math.sign(o.c||1)*Math.max(.18,Math.abs(o.c)):1;W.pose=mvPose(W.L,st,i);
  for(let j=W.mi+1;j<=o.i;j++){const e=M.s[j];
   if(e.ev==='impact'&&!W.vdone){W.vdone=1;impact(M.dmg!=null?+M.dmg:[12,15,17,21,22][i],W.x+g2*(+e.dx||0),big);if(e.vf)L.f=g2;if(big&&M.heavy)G.hs=12}
   else if(e.ev==='shake')G.shake=Math.max(G.shake,3)}
  W.mi=o.i;if(st.adx){W.x+=g2*(+st.adx)/(st.d||1);clampF(W)}
  if(!W.vdone){L.st=st.vs==='l'?'lifted':'held';L.x=W.x+g2*o.dx;L.z=o.dz;L.vp=st.v||null;L.rot=o.r;L.spx=W.spx;L.bk=o.bk;L.y=W.y+(o.bk?-.5:.5)}
  {const pv=W.prevP;W.prevP=W.pose;if(W.pose==='idle'&&pv&&pv!=='idle'&&pv!=='getup'&&(/c$/.test(pv)||pv==='down'))W.recT=W.t;
   if(W.recT!=null&&W.t-W.recT<18&&W.L.fr&&W.L.fr.getup){W.pose='getup';W.prevP='getup'}}
  end();return}
 switch(W.mt){
  case'hrana':if(t<10){W.pose='hrana1';W.z=t*5;hold(30)}else if(t<26){const a=(t-10)/16;W.pose='hrana2';W.z=50*(1-a);arc(a,30,54,36)}else if(t===26){W.z=0;impact(13,W.x+f*56)}else W.pose=t<36?'hrana2':'idle';end();return;
  case'dropk':if(t<8){W.pose='sdkick';W.z=t*3;hold(36)}else if(t===8){L.st='idle';hit(W,L,11,'down')}else if(t<18){W.pose='sdkick';W.z=Math.max(0,24-(t-8)*3)}else{W.z=0;W.pose=t<30?'down':'idle'}end();return;
  case'snap':if(t<12){W.pose='sgrip';hold(24)}else if(t<26){const a=(t-12)/14;W.pose='sfall';arc(a,24,-34,46)}else if(t===26)impact(15,W.x-f*38);else W.pose=t<38?'down':'idle';end();return;
  case'belly':if(t<14){W.pose='blift';hold(18,t*2)}else if(t<28){const a=(t-14)/14;W.pose='bthrow';W.z=Math.sin(a*Math.PI)*10;arc(a,18,-42,60)}else if(t===28){W.z=0;impact(17,W.x-f*46)}else W.pose=t<40?'down':'idle';end();return;
  case'ddt':if(t<26){W.pose='signal';hold(30);L.dizzy=1;L.x+=Math.sin(t*.25)*3;if(t===4){pop('DROP IT!',W.x,W.y-122,YL);snd('cheer');G.hype=Math.max(G.hype,100)}}else if(t<36){W.pose='ddtset';L.dizzy=0;hold(22)}else if(t<40){W.pose='ddtdrop';hold(26)}else if(t===40){impact(23,W.x+f*30);G.shake=7}else W.pose=t<58?'ddtdrop':'idle';end();return;
 }
 if(bass){
  if(t<12){W.pose='sgrip';hold(24)}
  else if(t===12){W.pose='sgrip';impact(4,W.x+f*42);L.dur=999;pop('ON THE MAT...',W.x,W.y-112,YL)}
  else if(t<60){L.t=0;W.pose=(t>>3)&1?'windup':'idle';if(t%8===0){snd('bass');note(W.x,W.y-96);G.shake=1;G.hype=Math.max(G.hype,60+t*2)}
   if(t===36)pop('DROP THE BASS...',W.x,W.y-118,YL);
   if(t>=40){L.st='held';L.dizzy=1;L.flash=0;L.z=0;L.y=W.y+.5;L.x=W.x+f*44+Math.sin(t*.25)*3;if(t===40)pop('...HE GETS UP',L.x,L.y-110)}}
  else if(t<68){W.pose='windup';L.st='held';L.dizzy=1;L.x=W.x+f*44}
  else if(t===68){W.pose='superkick';L.dizzy=0;L.flash=6;impact(35,W.x+f*66,true);G.hs=22;G.shake=12;burst(W.x+f*34,W.y-80,MG,30);note(W.x+f*34,W.y-90);pop('BASS DROP!',W.x,W.y-124,MG)}
  else W.pose=t<84?'superkick':'win';
  end();return}
 if(fin&&W.D.splash){
  if(t<14){W.pose='lift';L.st='lifted';L.x=W.x+f*20;L.z=t*5}
  else if(t===14){impact(6,W.x+f*34,false);L.dur=999;W.cx=W.x<(XL+XR)/2?XL+8:XR-8;W.cy=W.y<(GY0+GY1)/2?GY0+4:GY1-4;W.sx=W.x;W.sy=W.y;pop('TO THE TOP ROPE!',W.x,W.y-112,YL)}
  else if(t<44){L.t=0;const a=(t-14)/30;W.x=W.sx+(W.cx-W.sx)*a;W.y=W.sy+(W.cy-W.sy)*a;W.pose='run';W.f=W.cx>W.sx?1:-1}
  else if(t<58){L.t=0;W.z=(t-44)*3;W.pose='idle';W.f=L.x>W.x?1:-1}
  else if(t<90){L.t=0;W.z=42;W.f=L.x>W.x?1:-1;W.pose=(t>>3)&1?'taunt':'idle';const i=[62,72,82].indexOf(t);if(i>=0){pop(['TA-','HI-','NI!!'][i],W.x+W.f*40,W.y-130-i*6,'#e8c070');snd('cheer');G.shake=1;G.hype=Math.max(G.hype,90+i*30);burst(W.x,W.y-130,'#e8c070',8)}if(t===89){W.sx=W.x;W.sy=W.y;snd('swish')}}
  else if(t<112){L.t=0;const a=(t-90)/22;W.x=W.sx+(L.x-W.sx)*a;W.y=W.sy+(L.y-W.sy)*a;W.z=42*(1-a)+Math.sin(a*Math.PI)*56;W.pose='dropkick'}
  else if(t===112){W.x=L.x;W.y=L.y-.5;W.z=0;W.pose='down';impact(35,L.x,true);G.hs=18;burst(L.x,L.y-20,'#e8c070',30);pop('TAHINI SPLASH!',L.x,L.y-120,'#e8c070')}
  else W.pose=t<126?'down':'idle';
  if(t>=W.dur){set(W,'idle');W.pose=null;W.z=0}return}
 if(fin){s=40;if(t<40){const B=W.D.build;W.pose=(t>>3)&1?'taunt':'idle';L.st='held';L.dizzy=1;L.flash=0;L.x=W.x+f*42+Math.sin(t*.25)*3;L.z=0;L.y=W.y+.5;
  const i=B.at.indexOf(t);if(i>=0){pop(B.say[i],W.x,W.y-112-i*4,B.c);snd(B.sfx);G.shake=1;G.hype=Math.max(G.hype,80+i*30);if(B.fx==='note')note(W.x,W.y-96);else burst(W.x,W.y-90,B.c,8)}}
  if(t===40){L.st='lifted';L.dizzy=0;snd('big')}}
 const u=t-s;
 if(u>=0)switch(W.mt){
  case'light':if(u<10){L.x=W.x+f*24;L.z=56+u*3}else if(u<34){const a=(u-10)/24*Math.PI;L.x=W.x+f*Math.cos(a)*26;L.z=60+Math.sin(a)*30}else if(u===34)impact(12,W.x-f*42);if(u>=34)W.pose='down';break;
  case'heavy':if(u<18){L.x=W.x+f*(20-u);L.z=Math.min(96,u*6)}else if(u<26){L.x=W.x+f*30;L.z=96-(u-18)*12}else if(u===26)impact(18,W.x+f*38);break;
  case'fin':if(u<14){L.x=W.x+f*14;L.z=u*7}else if(u<44){const a=(u-14)/30;L.x=W.x+f*14*(1-a);L.z=98+Math.sin(a*Math.PI)*40;L.f=(u>>2)&1?1:-1}else if(u===44)impact(35,W.x+f*36,true);if(u>44)W.pose='win';break;
 }
 if(t>=W.dur){set(W,'idle');W.pose=null}
}
function holdUpd(F,O){
 const c=F.c,pr=k=>c[k]&&!F.pc[k],fw=F.f>0?c.right:c.left,bk=F.f>0?c.left:c.right;
 let mt=null;
 if(pr('t')&&F.meter>=100)mt='fin';else if(pr('s'))mt=c.down&&!fw&&!bk?'sub':fw?'heavy':bk?'whip':'light';else if(F.t>=F.dur)mt='light';
 if(mt)doMove(F,O,mt);
}
function pinStart(F,O){set(F,'pin');set(O,'pinned');clampF(O);F.x=O.x+O.f*4;F.y=O.y+1;F.f=O.f;F.vx=F.vy=0;O.vx=O.vy=0;const cl=clampF(F);if(cl&&cl.x){F.x=O.x-O.f*4;clampF(F)}
 const hook=O.hp<O.max*.33;G.pin={a:F,b:O,t:0,n:0,m:0,ref:0,rt:0,cy:48,hook,need:Math.ceil(Math.max(4,4+(100-O.hp)/8))+(hook?1:0),rate:.07+Math.random()*.05};snd('grab');pop(hook?'HOOKS THE LEG!':'PIN!',O.x,O.y-50,YL)}
// roll-up: a surprise pin on an opponent who whiffed a grab or is showing off; fast count, easy to kick out of
function rollUp(F,O){pinStart(F,O);const P=G.pin;P.roll=1;P.cy=34;P.hook=0;P.need=Math.ceil(2+(100-O.hp)/25);G.msgT=0;pop('ROLL-UP!',O.x,O.y-50,YL);snd('swish')}
function lockStep(){const L=G.lk;L.t++;
 for(const[X,rt]of[[L.a,L.ra],[L.b,L.rb]]){if(G.T[X.team].human){if(X.c.g&&!X.pc.g)X.mash++}else if(Math.random()<rt)X.mash++}
 // the pair sways toward whoever is behind on the mash, so you can see who is winning
 const lead=L.a.mash-L.b.mash,dir=L.b.x>=L.a.x?1:-1,push=Math.max(-1,Math.min(1,lead/3))*.45;
 if(push){L.a.x+=dir*push;L.b.x+=dir*push;if(clampF(L.a)||clampF(L.b)){L.a.x-=dir*push;L.b.x-=dir*push}}
 if(L.t%12===0&&Math.abs(lead)>=2)G.shake=Math.max(G.shake,1);
 if(L.t>=ACT.lockup.struggle){const sa=L.a.mash*(1+L.a.D.pow*ACT.lockup.powBonus),sb=L.b.mash*(1+L.b.D.pow*ACT.lockup.powBonus);const w=sa>=sb?L.a:L.b,l=w===L.a?L.b:L.a;G.lk=null;set(w,'hold',ACT.lockup.holdDur);set(l,'held');snd('grab')}
}
// submission hold (from the facelock, DOWN+grab): the defender mashes to escape, the ropes break it, and the
// referee stops it after ACT.sub.max frames. If the defender's health reaches ACT.sub.tapAt, he taps out and loses.
function subStart(W,L){if(!cdOk(W,'sub'))return doMove(W,L,'light');
 set(W,'sub');set(L,'subbed');W.vx=W.vy=L.vx=L.vy=0;L.f=W.f;L.x=W.x+W.f*10;L.y=W.y+.5;L.z=0;clampF(L);L.mash=0;L.dizzy=0;
 G.sub={a:W,b:L,t:0};cdSet(W,'sub');ban((SUBN[W.k]||'SLEEPER')+'!',60);snd('grab')}
function subStep(){const S=ACT.sub,Q=G.sub,W=Q.a,L=Q.b;Q.t++;
 if(W.st!=='sub'||L.st!=='subbed')return subEnd(null);// whoever leaves the hold frees the other
 if(Q.t<=S.apply)return;
 if(G.T[L.team].human){if(L.c.g&&!L.pc.g)L.mash++}else if(Math.random()<S.cpuRate)L.mash++;
 if((Q.t-S.apply)%S.tick===0){dmg(W,L,S.dmg);L.flash=2;snd('hit');if(L.hp<=S.tapAt){subEnd(null);win(W.team,'TAP OUT!');return}}
 const need=S.need+S.needHp*(1-L.hp/L.max),rope=L.x<XL+S.ropeDist||L.x>XR-S.ropeDist||L.y>GY1-S.ropeDist*.5;
 if(L.mash>=need)return subEnd('ESCAPED!');
 if(rope&&Q.t>S.ropeAfter)return subEnd('ROPE BREAK!');
 if(Q.t>=S.max)return subEnd('BREAK IT UP!');
 if(Q.t%90===0&&L.hp<L.max*.3)pop('THE REF CHECKS THE ARM...',G.ref.x,G.ref.y-110,'#fff')}
function subEnd(why){const Q=G.sub;G.sub=null;if(!Q)return;const W=Q.a,L=Q.b,esc=why==='ESCAPED!';
 if(W.st==='sub')esc?(set(W,'hit',16),W.hk='stagger'):set(W,'idle');
 if(L.st==='subbed')esc?set(L,'idle'):set(L,'down',30);
 if(why)ban(why,45)}
// pin break-up: the pinned fighter's partner ducks in from the apron, runs over and knocks the pinner off,
// then goes back to the apron. A human calls it with the TAG key while pinned; the CPU calls it by itself.
const SAVE_ST=new Set(['savein','save','savehit','saveback']);
function saveEntry(i){const[cx,cy]=CORNER[i];return[cx+(i?-14:14),cy+(i?6:-6)]}
function trySave(i){const P=partner(i),T=G.T[i];if(!G.pin||P.st!=='apron'||(T.saveT||0)>G.fr)return false;
 const[ex,ey]=saveEntry(i);set(P,'savein',ROPE_T);P.sx=P.x;P.sy=P.y;P.tx=ex;P.ty=ey;P.vx=P.vy=P.z=0;P.f=i?-1:1;T.saveT=G.fr+600;
 pop(['I GOT YOU!','HOLD ON!','NOT TODAY!'][(G.fr>>3)%3],Math.min(Math.max(P.x,48),336),Math.max(P.y-104,50),i?'#aef':'#fcd');snd('rope');return true}
function saveStep(i){const P=partner(i);if(!SAVE_ST.has(P.st))return;P.t++;
 const toward=(tx,ty,sp)=>{const dx=tx-P.x,dy=ty-P.y,d=Math.hypot(dx,dy);if(d>sp){P.x+=dx/d*sp;P.y+=dy/d*sp*.75}else{P.x=tx;P.y=ty}if(Math.abs(dx)>2)P.f=dx>0?1:-1;clampF(P);return d<=sp};
 if(P.st==='savein'){if(ropeStep(P))set(P,'save');return}
 if(P.st==='save'){const a=G.pin&&G.pin.b.team===i?G.pin.a:null;if(!a||G.over){set(P,'saveback');return}
  toward(a.x-(a.x>P.x?18:-18),a.y,3.2);
  if(Math.abs(a.x-P.x)<24&&Math.abs(a.y-P.y)<12){const b=G.pin.b;G.pin=null;G.cnt=null;set(b,'down',24);knock(a,a.x<P.x?-1:1,2.4);a.hp=Math.max(1,a.hp-6);
   ban('SAVE!',60);snd('kick');snd('cheer');G.hype=140;G.shake=2;G.hs=6;ring(a.x,a.y-30,'#fff');set(P,'savehit',16)}
  else if(P.t>150)set(P,'saveback');return}
 if(P.st==='savehit'){if(P.t>=16)set(P,'saveback');return}
 if(P.st==='saveback'){const[ex,ey]=saveEntry(i);if(toward(ex,ey,2.6)){set(P,'stepout',ROPE_T);P.sx=P.x;P.sy=P.y;P.tx=APRON[i][0];P.ty=APRON[i][1];P.f=i?1:-1;P.callT=120}}
}
function pinStep(){const P=G.pin,a=P.a,b=P.b;P.t++;
 if(G.T[b.team].human?(b.c.t&&!b.pc.t):(P.n>=1&&b.hp<b.max*.5&&Math.random()<.02))trySave(b.team);
 if(G.T[b.team].human){for(const k of['s','g','r'])if(b.c[k]&&!b.pc[k])P.m++}else if(Math.random()<P.rate)P.m++;
 if(P.m>=P.need){G.pin=null;
  if(P.roll){set(b,'down',16);b.escT=G.fr+14;set(a,'down',22);ban('KICK-OUT!',50);snd('kick');G.hype=60;return}
  if(P.n>=2){set(b,'down',34);b.koT=G.fr+14;b.exT=G.fr+34;set(a,'shock',46);a.vx=a.vy=0;a.x+=(a.x<b.x?-1:1)*18;clampF(a);a.f=a.x<b.x?1:-1;ban('NEAR FALL!',60);snd('kick');snd('cheer');G.hype=140;G.shake=2;return}
  set(b,'down',20);b.koT=G.fr+16;knock(a,a.x<b.x?-1:1,2.4);ban('KICK-OUT!',50);snd('kick');G.hype=60;return}
 // the count only runs once the referee is down beside them (see the referee in stepFight)
 if(P.ref){P.rt++;if(P.rt%P.cy===0){P.n++;G.cnt={n:P.n,t:36};snd('count');dust(G.ref.x+G.ref.f*14,G.ref.y);G.shake=Math.max(G.shake,1);if(P.n>=3)win(a.team)}}
}
// end of match: the winning partner comes in, both winners walk to the referee in the middle, who raises their hands;
// the losers get up and stand dejected near their corner. Uses 'handraised'/'dejected' (fighters) and 'raisehands'
// (referee) frames when an atlas has them.
const CEL_X=192,CEL_Y=150;
function celebStart(team){
 G.T[team].f.forEach((F,k)=>{const side=F===legal(team)?(F.x<CEL_X?-1:1):(legal(team).x<CEL_X?1:-1);
  set(F,'celebrate');F.vx=F.vy=F.z=0;F.tx=CEL_X+side*30;F.ty=CEL_Y+(k?2:0);F.mv=1;F.dejT=0});
 const L=legal(1-team);L.dejT=L.st==='down'||L.st==='pinned'?50:0;
}
function celebStep(O){
 const walk=(F,tx,ty,sp)=>{const dx=tx-F.x,dy=ty-F.y,d=Math.hypot(dx,dy);if(d>1.5){F.x+=dx/d*sp;F.y+=dy/d*sp*.75;F.f=dx>0?1:-1;F.mv=1}else{F.mv=0}};
 for(const F of G.T[O.team].f){walk(F,F.tx,F.ty,1.4);if(!F.mv)F.f=F.x<CEL_X?1:-1}
 const L=legal(1-O.team);
 if(L.st!=='dejected'){if(L.dejT>0)L.dejT--;else if(L.st!=='fall'&&L.st!=='dropkick'){set(L,'dejected');L.vx=L.vy=L.z=0;L.mv=1}}
 else{const[cx,cy]=CORNER[L.team];walk(L,cx+(cx<CEL_X?26:-26),cy+(cy<150?10:-10),.7);if(!L.mv)L.f=L.x<CEL_X?-1:1}
}
function celebReady(){const O=G.over;return O&&O.t>=60&&G.T[O.team].f.every(F=>F.st==='celebrate'&&!F.mv)}
function win(team,how){subEnd(null);G.over={team,t:0};G.pin=G.lk=null;ban(how||'3! PINFALL!',140,true);G.hype=260;snd('bell');snd('cheer')}

/* ---------- per-fighter update ---------- */
function upd(F,O){
 F.t++;if(F.flash>0)F.flash--;if(F.lag>F.hp)F.lag=Math.max(F.hp,F.lag-.4);if(F.comboT>0)F.comboT--;
 const c=F.c,pr=k=>c[k]&&!F.pc[k],fw=()=>(F.f>0?c.right:c.left);
 if(F.st==='fall'||F.st==='dropkick'){F.vz-=.32;F.z+=F.vz;F.x+=F.vx;F.y+=F.vy;
  if(F.st==='dropkick'&&F.z>=30&&F.t<=36)att(F,O,DKHIT);// feet reach chest height first
  if(F.z<=0){F.z=0;F.vz=0;land(F)}clampF(F);return}
 if(FROZEN.has(F.st)){if(F.st==='mv'){moveUpd(F,O);clampF(F);clampF(O)}if(F.st==='hold')holdUpd(F,O);return}
 F.x+=F.vx;F.y+=F.vy;const r=clampF(F);
 const dx=O.x-F.x,ad=Math.abs(dx),ady=Math.abs(O.y-F.y),ds=O.st==='down';
 switch(F.st){
  case'stepin':{if(ropeStep(F)){set(F,'idle');F.f=F.team?-1:1}break}
  case'idle':case'walk':{
   if(ad>2)F.f=dx>0?1:-1;
   if(pr('t')){const[cx,cy]=CORNER[F.team];if(Math.hypot(F.x-cx,(F.y-cy)*1.4)<40&&tag(F))return;const pc=nearPost(F);if(pc)return climbStart(F,pc);if(!cdOk(F,'taunt'))return;cdSet(F,'taunt');set(F,'taunt',ACT.taunt.dur);F.vx=F.vy=0;pop(F.D.taunt,F.x,F.y-108,YL);snd(F.D.bass?'bass':'taunt');return}
   if(pr('g')){if(ds&&ad<50&&ady<18)return pinStart(F,O);if((O.st==='twhiff'||O.st==='taunt')&&ad<44&&ady<14)return rollUp(F,O);if(STANDING(O)&&ad<38&&ady<12)return lockUp(F,O);set(F,'twhiff',16);F.vx=F.vy=0;snd('swish');return}
   if(pr('s')){F.vx=F.vy=0;
    if(ds&&ad<48&&ady<16){set(F,'stomp',mvLen('stomp'));F.sk='stomp';snd('swish');return}
    if(fw()&&F.comboT<=0){set(F,'kick',mvLen('kick'));F.sk='kick';snd('swish');return}
    F.cs=F.comboT>0&&F.cs<3?F.cs+1:1;F.comboT=0;F.sk=F.cs===3?'jab3':'jab';set(F,'jab',mvLen(F.sk));snd('swish');return}
   if(pr('r')){let mx=(c.right?1:0)-(c.left?1:0),my=(c.down?1:0)-(c.up?1:0);if(!mx&&!my)mx=F.f;const n=Math.hypot(mx,my);F.vx=mx/n*2.8;F.vy=my/n*1.8;F.rb=0;set(F,'run');if(mx)F.f=Math.sign(mx);return}
   const mx=(c.right?1:0)-(c.left?1:0),my=(c.down?1:0)-(c.up?1:0);
   if(mx||my){const n=Math.hypot(mx,my),s=.9+F.D.spd*.2;F.vx=mx/n*s;F.vy=my/n*s*.7;if(F.st!=='walk')set(F,'walk')}else{F.vx=F.vy=0;if(F.st!=='idle')set(F,'idle')}
   break}
  case'climb':{const a=Math.min(1,F.t/ACT.dive.climb);F.x=F.sx+(F.cx-F.sx)*a;F.y=F.sy+(F.cy-F.sy)*a;F.z=a*F.ch;
   // climbing: face the turnbuckle so the raised foot steps onto it; turn back toward the ring once on top
   F.f=F.cx<(XL+XR)/2?-1:1;
   if(F.t>=ACT.dive.climb){set(F,'perch',ACT.dive.perch);F.z=F.ch;F.f=-F.f}break}
  case'perch':{F.z=F.ch;if(ad>2)F.f=dx>0?1:-1;
   // knocked off the turnbuckle by a strike
   if((O.st==='jab'||O.st==='kick')&&O.t>=3&&O.t<=12&&ad<38&&ady<14){dmg(O,F,6);F.flash=4;knock(F,F.x<O.x?-1:1,1);ban('KNOCKED OFF!',50);G.shake=4;snd('hit');return}
   if(pr('s')||F.t>=F.dur)diveStart(F,O);break}
  case'dive':{const D=ACT.dive,a=Math.min(1,F.t/D.flight);F.x=F.sx+(F.tx-F.sx)*a;F.y=F.sy+(F.ty-F.sy)*a;F.z=F.ch*(1-a)+Math.sin(a*Math.PI)*D.arc;
   if(F.t>=D.flight){F.z=0;diveLand(F,O)}break}
  case'run':{
   if(F.ropeT>0){if(--F.ropeT===0){F.vx=F.svx;F.vy=F.svy;F.f=Math.sign(F.vx)||F.f}else{F.vx=F.vy=0;break}}
   if(r){F.rb++;let vx=F.vx,vy=F.vy;if(r.x){vx=-vx*1.25;vx=Math.max(-4,Math.min(4,vx))}if(r.y)vy=-vy;
    // pressed into the ropes for a moment, then spring back faster
    F.svx=vx;F.svy=vy;F.vx=F.vy=0;F.ropeT=7;G.rope=16;snd('rope');break}
   if(pr('s')){set(F,'dropkick',48);F.vz=5.6;F.z=1;snd('kick');return}
   if(pr('g')&&O.st==='taunt'&&ad<44&&ady<14){F.vx=F.vy=0;set(F,'idle');return rollUp(F,O)}
   if(pr('g')&&RUNGRAB[F.k]&&STANDING(O)&&ad<ACT.runslam.reach&&ady<ACT.runslam.depth&&cdOk(F,'runslam')){cdSet(F,'runslam');F.vx=F.vy=0;F.f=dx>0?1:-1;return startTable(F,O,'runslam',2,RUNGRAB[F.k])}
   if(pr('g')&&STANDING(O)&&ad<40&&ady<14){set(F,'jab',24);F.sk='jab';F.vx*=.3;F.vy=0;ban(F.D.run+'!',50);hit(F,O,12,'down');F.hitDone=true;return}
   if(pr('r')||F.rb>3||F.t>240){set(F,'idle');F.vx=F.vy=0;return}
   if(O.st==='taunt'&&ad<30&&ady<12&&Math.sign(dx)===Math.sign(F.vx)){F.vx=F.vy=0;set(F,'idle');return rollUp(F,O)}
   if(STANDING(O)&&O.st!=='run'&&ad<26&&ady<10&&Math.sign(dx)===Math.sign(F.vx)){hit(F,O,5,'down');set(F,'idle');F.vx=F.vy=0}
   break}
  case'whipped':{
   if(r){if(!F.rb){F.rb=1;F.vx=-F.vx;F.vy=0;F.f=Math.sign(F.vx);G.rope=12;snd('rope')}else{set(F,'idle');F.vx=0}}
   if(F.t>150){set(F,'idle');F.vx=0}
   if(F.rb&&ad<24&&ady<12&&STANDING(O)&&!['jab','kick'].includes(O.st)){set(F,'hit',14);F.vx=-F.vx*.3}
   break}
  case'jab':{const st=mvAt(F.sk||'jab',F.t).s;if(st.hit)att(F,O,st);F.vx*=.8;if(F.t>=F.dur){set(F,'idle');F.vx=0}break}
  case'kick':{const st=mvAt(F.sk||'kick',F.t).s;if(st.hit)att(F,O,st);if(F.t>=F.dur)set(F,'idle');break}
  case'stomp':{const st=mvAt(F.sk||'stomp',F.t).s,dx=(O.x-F.x)*F.f;if(st.hit&&!F.hitDone&&O.st==='down'&&dx>(+st.hx||0)&&dx<(+st.hx||0)+(+st.hw||0)&&ady<18){F.hitDone=true;dmg(F,O,+st.dmg||0);O.t=Math.max(0,O.t-12);O.flash=3;G.shake=2;snd('hit');burst(O.x,O.y-8,'#fff',6)}if(F.t>=F.dur)set(F,'idle');break}
  case'shock':{if(F.t===22)pop(['THAT WAS THREE!','COME ON, REF!','HOW?!'][(G.fr>>3)%3],F.x,F.y-96,YL);if(F.t>=F.dur)set(F,'idle');break}
  case'taunt':{if(F.t===ACT.taunt.meterAt){F.meter=Math.min(100,F.meter+ACT.taunt.meter);chkMeter(F);G.hype=Math.max(G.hype,40)}if(F.D.bass&&F.t%8===0)note(F.x,F.y-96);if(F.t>=F.dur)set(F,'idle');break}
  case'twhiff':case'hit':{F.vx*=.82;F.vy*=.82;if(F.t>=F.dur){set(F,'idle');F.vx=F.vy=0}break}
  case'down':{F.vx*=.8;F.vy*=.8;if(F.t>=F.dur&&!(G.over&&G.over.team!==F.team))set(F,'idle');break}
 }
}

/* ---------- CPU ---------- */
function ai(F,O,T){
 const c={left:F.ai.l,right:F.ai.r,up:F.ai.u,down:F.ai.d};
 const dx=O.x-F.x,ad=Math.abs(dx),ady=Math.abs(O.y-F.y);
 const fwk=F.f>0?'right':'left',bkk=F.f>0?'left':'right';
 if(F.st==='hold'){if(F.ai.h===undefined)F.ai.h=10+(Math.random()*20|0);if(--F.ai.h<=0){F.ai.h=undefined;if(F.meter>=100&&Math.random()<.85)c.t=true;else{const r=Math.random();c.s=true;c.left=c.right=c.up=c.down=false;if(r<.4)c[fwk]=true;else if(r<.6)c[bkk]=true;else if(r>.88)c.down=true}}return c}
 if(F.st==='climb'||F.st==='dive')return{};
 if(F.st==='perch'){if(F.t>20&&(O.st==='down'||ad<140))c.s=true;return c}
 if(F.st==='run'&&O.st==='taunt'&&ad<44&&ady<14){c.g=true;return c}
 if(F.st==='run'&&ad<40&&ady<14&&STANDING(O)){Math.random()<.5?c.s=true:c.g=true;return c}
 // punish a taunt (sometimes) or a whiffed grab with a roll-up: rush in while they show off
 if(O.st==='taunt'&&O.t<=1)F.ai.ru=Math.random()<.5;
 if((O.st==='twhiff'||(O.st==='taunt'&&F.ai.ru))&&(F.st==='idle'||F.st==='walk')&&ad<140){if(ad<40&&ady<12){c.g=true;return c}
  c.left=c.right=c.up=c.down=false;c[dx>0?'right':'left']=true;if(ady>4)c[O.y>F.y?'down':'up']=true;if(ad>60&&ady<6&&F.st!=='run')c.r=true;return c}
 if(O.st==='whipped'&&O.rb&&ad<46&&ady<14&&Math.random()<.5){c.s=true;return c}
 if(--F.ai.t>0)return c;
 F.ai.t=12+(Math.random()*22|0);c.left=c.right=c.up=c.down=false;const r=Math.random();
 const go=(tx,ty)=>{const a=tx-F.x,b=ty-F.y;if(Math.abs(a)>6)c[a>0?'right':'left']=true;if(Math.abs(b)>4)c[b>0?'down':'up']=true};
 const P=T.f[1-T.legal];
 if(F.hp<30&&P.hp>F.hp+10){const[cx,cy]=CORNER[F.team];if(Math.hypot(F.x-cx,(F.y-cy)*1.4)<36)c.t=true;else go(cx,cy)}
 else if(O.st==='down'){
  // sometimes head for a turnbuckle (not his own corner, where the tag button tags) and fly
  if(F.ai.cn===undefined&&r<.22&&F.hp>35&&O.t<20)F.ai.cn=POSTS.map((p,i)=>[i,Math.hypot(F.x-p[0],F.y-p[1])]).filter(([i])=>Math.hypot(POSTS[i][0]-CORNER[F.team][0],POSTS[i][1]-CORNER[F.team][1])>20).sort((a,b)=>a[1]-b[1])[0][0];
  if(F.ai.cn!==undefined){const[cx,cy]=POSTS[F.ai.cn];if(Math.hypot(F.x-cx,(F.y-cy)*1.4)<30){c.t=true;F.ai.cn=undefined}else go(cx,cy)}
  else if(ad<46&&ady<16){if(O.hp<40)c.g=true;else c.s=true}else go(O.x-Math.sign(dx||1)*20,O.y)}
 else if(O.st==='climb'||O.st==='perch'){F.ai.cn=undefined;
  // opponent on the turnbuckle: often walk over and knock him off
  if(r<.55){if(ad<34&&ady<12)c.s=true;else go(O.x-Math.sign(dx||1)*22,O.y)}}
 else if(STANDING(O)){F.ai.cn=undefined;
  if(ad>90){if(r<.6)go(O.x,O.y);else if(r<.75)c.r=true;else if(r<.8)c.t=true}
  else if(ad>36){if(r<.65)go(O.x,O.y);else if(r<.8)c.r=true}
  else{if(ady>10)go(F.x,O.y);else if(r<.3)c.s=true;else if(r<.6)c.g=true;else if(r<.72){c.s=true;c[fwk]=true}else go(F.x-Math.sign(dx)*30,F.y)}
 }
 F.ai.l=c.left;F.ai.r=c.right;F.ai.u=c.up;F.ai.d=c.down;return c;
}

/* ---------- step ---------- */
function stepFight(){
 if(G.hs>0){G.hs--;return}
 if(G.shake>0)G.shake--;if(G.rope>0)G.rope--;if(G.hype>0)G.hype--;if(G.ban&&--G.ban.t<=0)G.ban=null;if(G.msgT>0)G.msgT--;if(G.cnt&&--G.cnt.t<=0)G.cnt=null;
 if(G.intro>0){G.intro--;if(G.intro===70){G.msg=TEAMN[1];G.msgT=45}if(G.intro===24){G.msg='RING THE BELL!';G.msgT=40;snd('bell')}}
 const A=legal(0),B=legal(1),live=G.intro<=0&&!G.over;
 for(const i of[0,1]){const T=G.T[i],F=legal(i);F.pc=F.c;F.c=!live?{}:T.human?readCtrl(T.map):ai(F,i?A:B,T)}
 if(G.lk)G.lk&&lockStep();
 if(G.sub)subStep();
 upd(A,B);upd(B,A);
 if(G.pin)pinStep();
 const A2=legal(0),B2=legal(1);
 if(STANDING(A2)&&STANDING(B2)&&Math.abs(A2.x-B2.x)<24&&Math.abs(A2.y-B2.y)<10){const o=(24-Math.abs(A2.x-B2.x))/2*(B2.x>=A2.x?1:-1);A2.x-=o;B2.x+=o;clampF(A2);clampF(B2)}
 for(const i of[0,1])saveStep(i);
 for(const i of[0,1]){const P=partner(i);if(P.st==='stepout'){P.t++;if(ropeStep(P)){set(P,'apron');P.f=i?-1:1}}}
 for(const i of[0,1]){const P=partner(i);if(P.hp<P.max*.6)P.hp=Math.min(P.max*.6,P.hp+1/60);if(P.lag>P.hp)P.lag=P.hp;if(P.lag<P.hp)P.lag=P.hp}
 if(live)for(const i of[0,1]){const P=partner(i);if(P.st!=='apron')continue;if(P.callT>0){P.callT--;continue}
  // the partner shouts for the tag when the legal fighter is hurting and in trouble or close to the corner
  if(apronCall(P)){pop(['TAG ME!','TAG!','IN HERE!','HAND! HAND!'][(G.fr>>4)&3],Math.min(Math.max(P.x,48),336),Math.max(P.y-104,50),i?'#aef':'#fcd');P.callT=150}}
 // referee
 const R0=G.ref;let tx,ty;
 if(G.over&&G.over.t>=60){tx=CEL_X;ty=CEL_Y-1}else if(G.pin){const P=G.pin,sd=-(Math.sign(P.a.x-P.b.x)||1);tx=P.b.x+sd*30;if(tx<XL+4||tx>XR-4)tx=P.b.x-sd*30;tx=Math.max(XL,Math.min(XR,tx));ty=Math.max(GY0,P.b.y-3)}else{const mx=(A2.x+B2.x)/2;tx=mx<192?300:90;ty=120}
 const dd=Math.hypot(tx-R0.x,ty-R0.y),sp=G.pin?(G.pin.roll?4:3.2):1.6;
 if(dd>2){const k=Math.min(1,dd/sp);R0.x+=(tx-R0.x)/dd*sp*k;R0.y+=(ty-R0.y)/dd*sp*.75*k;R0.pose=G.pin?'run':'walk'}
 else if(G.pin){const P=G.pin;if(!P.ref){P.ref=1;P.rt=P.cy-22;pop('THE REF IS THERE!',R0.x,R0.y-118,'#fff')}
  // kneel, raise the hand, bring it down on the count
  const c=P.rt%P.cy;R0.pose=(P.n>0&&c<9)||c>=P.cy-4?'countslap':'countup'}
 else R0.pose=G.over?(G.over.t<70?'over':'point'):'idle';
 R0.f=G.pin?(G.pin.b.x>R0.x?1:-1):((A2.x+B2.x)/2)>R0.x?1:-1;
 if(celebReady()){R0.pose=LOOKS.ref.fr&&LOOKS.ref.fr.raisehands?'raisehands':'point';R0.f=(G.fr>>5)&1?1:-1}
 if(live){G.time--;if(G.time<=0){const w=A2.hp>=B2.hp?0:1;win(w);G.ban={s:'TIME!',t:120,big:true}}}
 if(G.over){const O=G.over;O.t++;if(O.t===60)celebStart(O.team);if(O.t>=60)celebStep(O);if(O.t>=330){G.scene='over';G.oT=0}}
}
function tickFx(){for(const p of G.fx){p.x+=p.vx;p.y+=p.vy;p.vy+=p.gr||0;p.l--}G.fx=G.fx.filter(p=>p.l>0);for(const p of G.pops){p.y-=.4;p.l--}G.pops=G.pops.filter(p=>p.l>0)}
function step(){
 G.fr++;Mp=M;M=readCtrl(MERGE);M.ok=isDown('Enter')||isDown('Space')||M.s;M.esc=isDown('Escape');M.q=isDown('KeyQ');
 const e=k=>M[k]&&!Mp[k];
 if(G.scene==='title'){if(e('up')||e('down')){G.menu=(G.menu+(e('down')?1:2))%3;snd('sel')}if(e('ok')){snd('sel');if(G.menu===2)G.scene='how';else{G.mode=G.menu+1;startMatch()}}}
 else if(G.scene==='how'){if(e('ok')||e('esc')||e('q')){G.scene='title';snd('sel')}}
 else if(G.scene==='ent'){if(e('q')){G.scene='title';snd('sel')}else stepEnt(e('ok')||e('esc'))}
 else if(G.scene==='editor')edStep();
 else if(G.scene==='fight'){
  // pause menu: Esc pauses (RESUME selected), Q opens it with MAIN MENU selected; up/down to choose, Enter to confirm
  if(e('esc')){G.pause=!G.pause;G.pm=0;snd('sel')}else if(e('q')){if(G.pause&&G.pm===1){G.scene='title';G.pause=false}else{G.pause=true;G.pm=1}snd('sel')}
  else if(G.pause){if(e('up')||e('down')){G.pm^=1;snd('sel')}else if(e('ok')){snd('sel');if(G.pm)G.scene='title';G.pause=false}}
  if(G.scene==='fight'&&!G.pause)stepFight()}
 else if(G.scene==='over'){G.oT++;if(G.oT>50&&e('ok'))startMatch();if(e('esc')||e('q'))G.scene='title'}
 tickFx();
}

/* ---------- draw ---------- */
function frontRopes(){
 // front ropes and corner posts are art layers drawn over the fighters; the ropes shake on a rope bounce
 const w=G.rope>0?((G.rope>>1)&1?1:-1):0;
 g.drawImage(RROPE,SX,SY+w);g.drawImage(RPOST,SX,SY);
}
function shadow(x,y,w=28){g.globalAlpha=.35;R(x-w/2,y-2,w,4,'#000');g.globalAlpha=1}
function fpose(F){
 switch(F.st){case'walk':return'walk';case'run':return F.ropeT>0&&F.L.fr&&F.L.fr.ropehit?'ropehit':'run';case'whipped':return'run';case'jab':case'kick':case'stomp':return stPose(F.L,mvAt(F.sk||F.st,F.t).s);case'dropkick':return F.t<8&&F.L.fr&&F.L.fr.dkjump?'dkjump':'dropkick';case'taunt':return'taunt';
  case'lock':{const L=G.lk,o=L&&(L.a===F?L.b:L.a),lead=o?F.mash-o.mash:0,fr=F.L.fr||{};return lead>=2&&fr.lockwin?'lockwin':lead<=-2&&fr.locklose?'locklose':fr.lockup?'lockup':'grab'}
  case'held':{const r=F.L.fr||{};if(F.vp&&r[F.vp])return F.vp;if(F.dizzy)return r.dazed?'dazed':'hit';if(F.flash)return r.hit1?'hit1':'hit';return r.facelocked?'facelocked':'grab'}
  case'sub':return F.L.fr&&F.L.fr.sleeper?'sleeper':'grab';
  case'subbed':{const r=F.L.fr||{};return r.sleepered?'sleepered':r.facelocked?'facelocked':'hit'}
  case'twhiff':return F.dizzy?'hit':'grab';case'hold':return F.dizzy?'hit':F.L.fr&&F.L.fr.facelock?'facelock':'grab';case'hit':return F.L.fr&&F.L.fr.hit1?(F.hk==='stagger'&&F.L.fr.hit2?'hit2':'hit1'):'hit';case'mv':return F.pose||'lift';
  case'fall':return F.L.fr&&F.L.fr.fallback?'fallback':'thrown';case'lifted':{const r=F.L.fr||{};return F.vp&&r[F.vp]?F.vp:r.heldflat?'heldflat':'thrown'}case'down':return F.dur&&F.t>=F.dur-10&&F.L.fr&&F.L.fr.getup&&!G.over?'getup':F.escT>G.fr&&F.L.fr&&F.L.fr.rollescape?'rollescape':F.koT>G.fr&&F.L.fr&&F.L.fr.kickout?'kickout':F.exT>G.fr&&F.L.fr&&F.L.fr.exhausted?'exhausted':F.crashT>G.fr&&F.L.fr&&F.L.fr.crash?'crash':'down';case'pinned':{const r=F.L.fr||{};return G.pin&&G.pin.roll&&r.rolledup?'rolledup':r.pinned?'pinned':'down'}case'pin':{const r=F.L.fr||{},P=G.pin;return P&&P.roll&&r.rollup?'rollup':P&&P.hook&&r.coverhook?'coverhook':r.cover?'cover':'down'}case'shock':{const r=F.L.fr||{};return F.t>=22&&r.argue?'argue':r.shocked?'shocked':'idle'}case'win':return'win';case'apron':return apronPose(F);case'celebrate':return F.mv?'walk':F.L.fr&&F.L.fr.handraised?'handraised':'win';case'dejected':return F.mv?'walk':F.L.fr&&F.L.fr.dejected?'dejected':'idle';case'stepin':{const r=F.L.fr||{};return r.stepover?'stepover':r.stepin?'stepin':'grab'}case'stepout':return F.L.fr&&F.L.fr.stepin?'stepin':'grab';case'savein':{const r=F.L.fr||{};return r.stepover?'stepover':r.stepin?'stepin':'grab'}case'save':case'saveback':return'run';case'savehit':return F.L.fr&&F.L.fr.stomp?'stomp':'kick';case'climb':return'climb';case'perch':return'perch';case'dive':return F.dk==='elbow'?'elbowdrop':'crossbody';default:return reachTag(F)?(F.L.fr&&F.L.fr.reach?'reach':'tag'):'idle'}
}
// partner on the apron: holds the top rope, reaches out for the tag when the legal partner is near the corner,
// urges them on when they are in trouble, and cheers on big moments. Uses 'apron'/'tag' frames when an atlas has them.
function apronNear(F){const L=legal(F.team),[cx,cy]=CORNER[F.team];return L.st!=='down'&&L.st!=='pinned'&&Math.hypot(L.x-cx,(L.y-cy)*1.4)<64}
function apronCall(F){const L=legal(F.team),[cx,cy]=CORNER[F.team];return L.hp<L.max*.45&&(L.st==='held'||L.st==='down'||L.st==='hit'||Math.hypot(L.x-cx,(L.y-cy)*1.4)<90)}
// legal fighter, hurt and near his own corner, reaches for his partner's hand
function reachTag(F){if(F.hp>=F.max*.35||(F.st!=='idle'&&F.st!=='walk'))return false;const P=partner(F.team);if(P.st!=='apron')return false;const[cx,cy]=CORNER[F.team];return Math.hypot(F.x-cx,(F.y-cy)*1.4)<80}
function apronPose(F){
 if(G.over&&G.over.team!==F.team)return'apron';
 const r=F.L.fr||{},T=k=>r[k]?k:null;
 if(G.hype>0)return T('apronclap')||'win';
 if(apronNear(F))return(G.fr>>3)&1?(T('apronask')||'tag'):'apron';
 if(apronCall(F))return(G.fr>>3)&1?(T('apronask')||'tag'):(T('apronyell')||'apron');
 const L=legal(F.team);if(L.st==='held'||L.st==='pinned'||L.st==='down'||L.st==='hit'||L.st==='lifted')return(G.fr>>4)&1?(T('apronpoint')||'tag'):'apron';
 return'apron';
}
function drawFighter(F){
 const p=fpose(F);if(F.st!=='lifted')shadow(F.x,F.y);else shadow(F.x,F.y,20);
 let y=F.y-F.z,x=F.x;if(F.st==='pin')y-=p==='cover'?10:8;
 let f=F.f;if(F.st==='apron'){if(apronNear(F)||apronCall(F))x+=F.f*((G.fr>>3)&1?4:1);else y+=(G.fr>>5)&1}
 else if(p==='tag'||p==='reach'){f=CORNER[F.team][0]>F.x?1:-1;x+=f*((G.fr>>4)&1?2:0)}
 if(F.st==='idle')y+=((G.fr+F.team*13)>>5)&1;// breathing
 if(F.flash>0)x+=(Math.sign(F.vx)||-F.f)*2;// recoil
 const moving=F.st==='lifted'||F.st==='held'||(F.st==='mv'&&F.mt==='g');
 const r=moving?F.rot||0:F.st==='dropkick'&&F.L.fr&&F.L.fr.dropkick?-Math.min(F.L.fr.dkjump?.15:.6,F.t*.07):0,// the old seated frame needs a bigger tilt
 spx=moving&&F.spx<0?-1:1;
 XF={r,sx:spx,sy:1,a:1};
 drawF(F.L,x+SX,y+SY,f,p,G.fr+(F.team*13),F.flash>0);XF={r:0,sx:1,sy:1,a:1};
 if(F.dizzy&&F.st!=='held')F.dizzy=0;
}
function slotHud(x,F,lc,isLegal,label){
 slot(x,F.L,label,lc,F.hp/F.max,isLegal);
 R(x+29,26,60,2,'#2a1640');R(x+29,26,60*F.meter/100|0,2,F.meter>=100&&(G.fr>>3)&1?'#fff':MG);
}
function drawFight(){
 SX=SY=0;if(G.shake>0){SX=(Math.random()*2-1)*G.shake|0;SY=(Math.random()*2-1)*G.shake|0}
 g.drawImage(BGR,SX,SY);
 if(G.hype>0){const bb=(G.fr>>2)&1?2:1;g.drawImage(BGR,0,26,W,36,SX,26-bb+SY,W,36)}
 const P1=partner(1);if(P1.st==='apron'||P1.st==='win'){drawFighter(P1);if(P1.st==='apron')g.drawImage(BRSIDE,SX,SY)}
 const UP=new Set(['climb','perch']),onPost=F=>UP.has(F.st)||(F.st==='dive'&&F.t<8);
 const inRing=[legal(0),legal(1)];for(const i of[0,1])if(partner(i).st==='celebrate'||partner(i).st==='stepout'||SAVE_ST.has(partner(i).st))inRing.push(partner(i));
 const ents=inRing.filter(F=>!onPost(F)).map(F=>({y:F.y+(F.st==='lifted'&&!F.bk?2:0)+(F.st==='pin'?1:0),d:()=>drawFighter(F)}));
 ents.push({y:G.ref.y,d:()=>{shadow(G.ref.x,G.ref.y,24);drawF(LOOKS.ref,G.ref.x+SX,G.ref.y+SY,G.ref.f,G.ref.pose,G.fr,false)}});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
 for(const p of G.fx){if(p.ring){const r=(14-p.l)*3+4;for(let a=0;a<16;a++){const t=a*.3927;R(p.x+Math.cos(t)*r|0,p.y+Math.sin(t)*r*.45|0,2,1,p.c)}}else if(p.note){R(p.x,p.y,3,2,p.c);R(p.x+2,p.y-6,1,6,p.c);R(p.x+2,p.y-6,3,1,p.c)}else R(p.x,p.y,2,2,p.c)}
 frontRopes();
 for(const F of[legal(0),legal(1)])if(onPost(F))drawFighter(F);// on the turnbuckle: in front of the post
 const P0=partner(0);if(P0.st==='apron'||P0.st==='win')drawFighter(P0);
 for(const p of G.pops)otxt(p.s,p.x,p.y,8,p.c,'center');
 SX=SY=0;
 if(G.hs>=8&&!G.over){const z=1+Math.min(G.hs,16)*.02,a=legal(0),b=legal(1),vw=W/z,vh=H/z;// impact zoom
  const cx=Math.max(vw/2,Math.min(W-vw/2,(a.x+b.x)/2)),cy=Math.max(vh/2,Math.min(H-vh/2,(a.y+b.y)/2-50));
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(g.canvas,cx-vw/2,cy-vh/2,vw,vh,0,0,W,H);g.restore()}
 // HUD
 const T0=G.T[0],T1=G.T[1];
 slotHud(2,T0.f[0],RD,T0.legal===0,T0.human?'1P':'');slotHud(98,T0.f[1],RD,T0.legal===1,'');
 slotHud(194,T1.f[0],CY,T1.legal===0,T1.human?'2P':'');slotHud(290,T1.f[1],CY,T1.legal===1,'');
 const s=Math.max(0,G.time/60|0);otxt('TIME '+String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0'),8,212,8,'#b6ff7a');otxt('CREDIT: 1',376,212,8,'#fff','right');
 if(G.msgT>0)otxt(G.msg,192,70,16,YL,'center');
 if(G.ban){const c=G.ban.big?((G.fr>>2)&1?YL:RD):'#fff';otxt(G.ban.s,192,40,G.ban.s.length>22?8:16,c,'center')}
 if(G.cnt)otxt(String(G.cnt.n),192,56,24,YL,'center');
 // hints for humans: one line per human player, on a dark strip so they read over the sprites
 const A=legal(0),B=legal(1),hints=[];
 for(const[F,O,T]of[[A,B,G.T[0]],[B,A,G.T[1]]]){if(!T.human||G.over)continue;const K=F.team===0||G.mode===1?{s:'F',g:'G',r:'H',t:'R'}:{s:'K',g:'L',r:';',t:'O'};
  const[cx,cy]=CORNER[F.team],nearC=Math.hypot(F.x-cx,(F.y-cy)*1.4)<40,P=T.f[1-T.legal],free=F.st==='idle'||F.st==='walk'||F.st==='run';let h='';
  if(G.lk&&(G.lk.a===F||G.lk.b===F))h='MASH '+K.g+' TO WIN THE TIE-UP!';
  else if(F.st==='subbed')h='MASH '+K.g+' TO ESCAPE!';else if(F.st==='sub')h='HOLD ON...';
  else if(F.st==='hold'){const[n1,n2]=grapNames(F,O);h=K.s+' '+n1+(n2!==n1?' · FWD+'+K.s+' '+n2:'')+' · BACK+'+K.s+' ROPES · DOWN+'+K.s+' '+(SUBN[F.k]||'SLEEPER')+(F.meter>=100?' · '+K.t+' FINISH':'')}
  else if(F.st==='pinned')h='MASH '+K.s+' '+K.g+' '+K.r+' TO KICK OUT'+(partner(F.team).st==='apron'&&(T.saveT||0)<=G.fr?' · '+K.t+' PARTNER':'!');
  else if(O.st==='down'&&Math.abs(O.x-F.x)<50&&Math.abs(O.y-F.y)<18)h=K.g+' PIN · '+K.s+' STOMP';
  else if(O.st==='whipped'&&O.rb)h=K.s+' NOW! HIT THEM OFF THE ROPES';
  else if(F.st==='perch')h=K.s+' TO DIVE!'+(O.st==='down'?' (ELBOW DROP)':' (CROSSBODY)');
  else if(free&&O.st==='down'&&nearPost(F)&&!nearC)h=K.t+' TO CLIMB THE TOP ROPE!';
  else if(free&&F.meter>=100)h='METER FULL! '+K.g+' GRAB, THEN '+K.t+' FINISHER';
  else if(free&&F.hp<F.D.hp*.4&&P.hp>=5)h=nearC?K.t+' NOW TO TAG YOUR PARTNER!':'HURT? GO TO YOUR CORNER, '+K.t+' TAGS';
  else if(G.time>300*60-480)h=K.s+' STRIKE · '+K.g+' GRAB · '+K.r+' RUN · '+K.t+' TAG';
  if(h)hints.push([h,F.team])}
 hints.forEach(([h,t],i)=>{const y=184-i*14;g.globalAlpha=.6;R(0,y-3,W,14,'#000');g.globalAlpha=1;otxt(h,192,y,8,hints.length>1?(t?'#aef':'#fcd'):'#fff','center')});
 if(G.pause){g.globalAlpha=.5;R(0,0,W,H,'#000');g.globalAlpha=1;otxt('PAUSED',192,84,16,'#fff','center');
  ['RESUME','MAIN MENU'].forEach((o,i)=>{const on=(G.pm|0)===i;otxt((on?'> ':'  ')+o,192,116+i*18,10,on?YL:'#fff','center')});otxt('ENTER TO CHOOSE',192,162,7,'#aab','center')}
}
function drawTitle(){
 g.drawImage(BGR,0,0);g.globalAlpha=.55;R(0,0,W,H,'#05060f');g.globalAlpha=1;
 otxt('LUSHA',192,22,16,'#fff','center','#0b1a5a');otxt('OFFICE FIGHTER',192,44,24,YL,'center',RD);
 otxt('BI BRAWL · TAG TEAM EXHIBITION',192,76,8,CY,'center');
 const keys=['erez','lahav','shahar','yair'];keys.forEach((k,i)=>{const x=[54,110,274,330][i];shadow(x,206);drawF(LOOKS[k],x,206,i<2?1:-1,'idle',G.fr+i*9,false)});
 otxt('VS',192,150,16,RD,'center');
 ['1 PLAYER VS CPU','2 PLAYERS','HOW TO PLAY'].forEach((s,i)=>otxt((G.menu===i&&(G.fr>>4)&1?'> ':'  ')+s,192,100+i*16,8,G.menu===i?'#fff':'#9aa3c8','center'));
 if((G.fr>>5)&1)otxt(engaged?'PRESS ENTER':'CLICK HERE, THEN ENTER',192,190,8,'#fff','center');
}
function drawHow(){SX=SY=0;
 g.drawImage(BGR,0,0);g.globalAlpha=.85;R(0,0,W,H,'#05060f');g.globalAlpha=1;
 otxt('HOW TO PLAY',192,10,16,YL,'center',RD);
 otxt('P1',236,34,8,RD,'center');otxt('P2',320,34,8,CY,'center');
 [['MOVE','WASD','ARROWS'],['STRIKE','F','K'],['GRAB','G','L'],['RUN','H',';'],['TAG/FINISH','R','O']].forEach(([a,p1,p2],i)=>{const y=48+i*12;
  otxt(a,40,y,8,'#9aa3c8');otxt(p1,236,y,8,'#fff','center');otxt(p2,320,y,8,'#fff','center')});
 ['GRAB A STANDING FOE, MASH GRAB TO WIN',
  'HOLD: STRIKE SLAM · BACK+STRIKE ROPES',
  'PIN: GRAB A DOWNED FOE. THREE COUNT WINS!',
  'PINNED? MASH STRIKE, GRAB OR RUN',
  'TAG: PRESS TAG IN YOUR OWN CORNER',
  'P1 CORNER: BOTTOM LEFT · P2: TOP RIGHT',
  'TOP ROPE: TAG AT A FRONT CORNER, STRIKE',
  'FINISHER: FILL METER, GRAB, THEN TAG'].forEach((s,i)=>otxt(s,16,108+i*12,8,i===5?CY:'#fff'));
 if((G.fr>>5)&1)otxt('ENTER OR ESC: BACK',192,204,8,YL,'center');
}
function drawOver(){
 g.drawImage(BGR,0,0);g.globalAlpha=.6;R(0,0,W,H,'#05060f');g.globalAlpha=1;
 const T=G.T[G.over.team];
 otxt(TEAMN[G.over.team]+' WIN!',192,30,16,YL,'center',RD);
 T.f.forEach((F,i)=>{const x=150+i*90;shadow(x,170);drawF(F.L,x,170,1,'win',G.fr+i*7,false)});
 if(G.oT>50&&(G.fr>>4)&1)otxt('ENTER: REMATCH · ESC: MENU',192,196,8,'#fff','center');
}
function draw(){g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);
 if(G.scene==='title')drawTitle();else if(G.scene==='how')drawHow();else if(G.scene==='ent')drawEnt();else if(G.scene==='fight')drawFight();else if(G.scene==='editor')edDraw();else drawOver()}

let acc=0,last=performance.now(),BGR=null,BRSIDE=null;
function loop(now){acc+=Math.min(100,now-last);last=now;while(acc>=1000/60){step();acc-=1000/60}draw();requestAnimationFrame(loop)}
function start(){if(BGR)return;const im=[ARENA,RROPE,RPOST].find(i=>!i.complete);if(im){im.onload=start;return}BGR=mkRing();BRSIDE=mkBackRightSide();requestAnimationFrame(loop)}
// the back-right post and the right side ropes, cut from the ring background; drawn over the blue team's apron partner
// so he stands outside the ring behind the post and ropes instead of on top of them
function mkBackRightSide(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.beginPath();x.rect(340,55,20,50);
 const e=y=>342.6+.192*y;x.moveTo(e(98)-11,98);x.lineTo(e(98),98);x.lineTo(e(180),180);x.lineTo(e(180)-11,180);x.closePath();
 x.clip();x.drawImage(BGR,0,0);return c}
/* ---------- move editor (index.html#editor) ----------
   Step through a grapple move frame by frame with any two fighters, nudge the victim into place and change every
   number of a step. Edits are kept in this browser; "Copy all moves" gives the MOVES object to paste into the engine. */
const ED={atk:'lahav',vic:'shahar',k:'armdrag',tier:0,t:0,play:1,spd:.5,sel:0,onion:1,el:null,gap:36,
 ref:null,refOp:.5,refSc:1,refX:0,refY:0,refTop:0};// ref: a picture loaded from your computer to line moves up against (never saved)
const ED_KEY='lof.moves.v1';
function edSave(){try{localStorage.setItem(ED_KEY,JSON.stringify(MOVES))}catch(e){}}
function edLoad(){try{const m=JSON.parse(localStorage.getItem(ED_KEY)||'null');if(m)for(const k in MOVES)if(m[k]&&Array.isArray(m[k].s)&&m[k].s.length)MOVES[k]=m[k]}catch(e){}}
function edJSON(){return '{\n'+Object.entries(MOVES).map(([k,m])=>' "'+k+'":{'+(m.type?'"type":"'+m.type+'",':'')+(m.down?'"down":1,':'')+(m.heavy?'"heavy":1,':'')+'"s":[\n'+m.s.map(x=>'  '+JSON.stringify(x)).join(',\n')+']}').join(',\n')+'\n}'}
function edStep(){const n=mvLen(ED.k);if(ED.play){ED.t+=ED.spd;if(ED.t>=n+30)ED.t=0}
 const i=mvAt(ED.k,Math.min(ED.t,n-.001)).i;if(i!==ED.sel){ED.sel=i;edForm()}if(ED.el)edSync()}
function edPair(o,al,imp){const A=LOOKS[ED.atk],V=LOOKS[ED.vic],x=150,y=172,s=o.s,spx=s.spin?Math.sign(o.c||1)*Math.max(.18,Math.abs(o.c)):1;
 const dv=()=>{if(imp){if(al===1)shadow(x+imp.x,y);XF={r:0,sx:1,sy:1,a:al};drawF(V,x+imp.x,y,imp.f,'down',G.fr,false);return}
  if(al===1)shadow(x+o.dx,y,s.vs==='l'?20:28);XF={r:o.r,sx:spx<0?-1:1,sy:1,a:al};drawF(V,x+o.dx,y-o.dz,-1,mvVPose(V,s),G.fr,false)};
 const da=()=>{if(al===1)shadow(x,y);XF={r:o.ar,sx:spx<0?-1:1,sy:1,a:al};drawF(A,x,y-o.az,1,mvPose(A,s,ED.tier),G.fr,false)};
 const front=imp?0:o.bk?0:1;if(front){da();dv()}else{dv();da()}XF={r:0,sx:1,sy:1,a:1}}
function edRef(){const im=ED.ref;if(!im)return;const sc=224/im.height*ED.refSc;g.globalAlpha=ED.refOp;g.imageSmoothingEnabled=true;
 g.drawImage(im,192-im.width*sc/2+ED.refX,112-im.height*sc/2+ED.refY,im.width*sc,im.height*sc);g.imageSmoothingEnabled=false;g.globalAlpha=1}
// a strike: the attacker, a target standing (or lying, for a down-only move) ED.gap px in front, and the hitbox
function edStrike(o){const A=LOOKS[ED.atk],V=LOOKS[ED.vic],x=150,y=172,s=o.s,dn=MOVES[ED.k].down,vx=x+ED.gap;
 shadow(vx,y);drawF(V,vx,y,-1,dn?'down':'idle',G.fr,false);shadow(x,y);drawF(A,x,y,1,stPose(A,s),G.fr,false);
 if(s.hit){const x0=x+(+s.hx||0),w=+s.hw||0,top=y-(+s.hy||0)-(+s.hh||0),h=+s.hh||0,on=ED.gap>(+s.hx||0)&&ED.gap<(+s.hx||0)+w;
  g.globalAlpha=.18;R(x0,top,w,h,on?'#ff3048':'#ffb000');g.globalAlpha=1;R(x0,top,w,1,'#fff');R(x0,top+h-1,w,1,'#fff');R(x0,top,1,h,'#fff');R(x0+w-1,top,1,h,'#fff');
  otxt(on?'HIT  '+(s.dmg||0)+' '+(s.kind||'light').toUpperCase():'MISS',x0+w/2,top-12,7,on?YL:'#fff','center')}
 R(vx,y+4,1,4,'#fff')}
function edDraw(){if(BGR)g.drawImage(BGR,0,0);if(!ED.refTop)edRef();
 if(MOVES[ED.k].type==='strike'){const S=MOVES[ED.k].s,n=mvLen(ED.k),t=Math.min(ED.t,n-.001),o=mvAt(ED.k,t);edStrike(o);if(ED.refTop)edRef();
  R(0,0,W,14,'#000a');otxt('MOVE EDITOR  '+ED.k.toUpperCase()+'  STEP '+(o.i+1)+'/'+S.length+'  FRAME '+Math.floor(t)+'/'+n+(ED.play?'':'  PAUSED'),6,3,7,'#fff');return}
 const S=MOVES[ED.k].s,n=mvLen(ED.k),t=Math.min(ED.t,n-.001),o=mvAt(ED.k,t);
 // once the impact step is reached the victim lies where he landed
 let t0=0,imp=null;for(const s of S){if(s.ev==='impact'&&t>=t0){imp={x:+s.dx||0,f:s.vf?1:-1};break}t0+=s.d|0}
 if(ED.onion&&!ED.play&&o.i>0){const p=mvAt(ED.k,o.t0-.001);let q=0,pi=null;for(const s of S){if(s.ev==='impact'&&o.t0-.001>=q){pi={x:+s.dx||0,f:s.vf?1:-1};break}q+=s.d|0}edPair(p,.3,pi)}
 edPair(o,1,imp);if(ED.refTop)edRef();
 R(0,0,W,14,'#000a');otxt('MOVE EDITOR  '+ED.k.toUpperCase()+'  STEP '+(o.i+1)+'/'+S.length+'  FRAME '+Math.floor(t)+'/'+n+(ED.play?'':'  PAUSED'),6,3,7,'#fff');
 if(o.s.ev==='impact')otxt('IMPACT',192,40,10,YL,'center')}
function edEl(id){return document.getElementById('ed-'+id)}
function edOpts(list,v){return list.map(o=>{const[val,lab]=Array.isArray(o)?o:[o,o];return '<option value="'+val+'"'+(String(val)===String(v??'')?' selected':'')+'>'+lab+'</option>'}).join('')}
const ED_F=[['d','Frames','n',1],['a','Attacker pose','a'],['af','If frame missing','af'],['az','Attacker height','n',1],['ar','Attacker turn','n',.05],['aarc','Attacker hop','n',1],
 ['vs','Victim','vs'],['v','Victim pose','v'],['dx','Victim across','n',1],['dz','Victim height','n',1],['r','Victim turn','n',.05],['arc','Victim arc','n',1],
 ['bk','Victim behind','c'],['tw','Glide to next step','c'],['ph','Spin start','n',.1],['spin','Spin (half turns)','n',.1],['ev','Event','ev'],['vf','Victim ends facing same way','c']];
const ED_FS=[['d','Frames','n',1],['a','Pose','pa'],['af','If frame missing','af'],['hit','Can hit','c'],['dmg','Damage','n',1],['kind','Hit makes them','kind'],
 ['hx','Hitbox from','n',1],['hw','Hitbox width','n',1],['hy','Hitbox from floor','n',1],['hh','Hitbox height','n',1]];
function edForm(){if(!ED.el)return;const s=MOVES[ED.k].s[ED.sel];const strike=MOVES[ED.k].type==='strike';if(!s)return;const A=Object.keys(LOOKS[ED.atk].fr||{}),V=Object.keys(LOOKS[ED.vic].fr||{});
 edEl('form').innerHTML='<b>Step '+(ED.sel+1)+'</b>'+(strike?ED_FS:ED_F).map(([k,lab,ty,stp])=>{let inp;
  if(ty==='n')inp='<input type="number" step="'+stp+'" data-f="'+k+'" value="'+(s[k]??0)+'">';
  else if(ty==='c')inp='<input type="checkbox" data-f="'+k+'"'+(s[k]?' checked':'')+'>';
  else{const L=ty==='pa'?[...new Set(['jab','kick','idle','walk','grab',...A])]:ty==='kind'?[['light','flinch'],['stagger','stagger back'],['down','fall down']]:ty==='a'?[['a','beat a (gr'+(ED.tier+1)+'a)'],['b','beat b (gr'+(ED.tier+1)+'b)'],['c','beat c (gr'+(ED.tier+1)+'c)'],...A]:ty==='af'?['',...A]:ty==='vs'?[['h','held, standing'],['l','lifted']]:ty==='v'?[['','(normal held pose)'],...V]:[['','none'],'impact','shake'];
   inp='<select data-f="'+k+'">'+edOpts(L,s[k])+'</select>'}
  return '<label>'+lab+' '+inp+'</label>'}).join('');
 edChips()}
function edChips(){const S=MOVES[ED.k].s;edEl('steps').innerHTML=S.map((s,j)=>'<button data-step="'+j+'" style="flex:'+Math.max(1,s.d|0)+' 1 0'+(j===ED.sel?';outline:3px solid #ffd23a':'')+'">'+(j+1)+(s.ev==='impact'?' !':'')+'</button>').join('')}
function edSync(){const n=mvLen(ED.k),sc=edEl('scrub');sc.max=n;if(document.activeElement!==sc)sc.value=Math.min(ED.t,n);edEl('play').textContent=ED.play?'Pause':'Play'}
function edSet(k,v){const s=MOVES[ED.k].s[ED.sel];if(v===''||v===0||v===false||v==null)delete s[k];else s[k]=v;if(k==='d'&&!(s.d>0))s.d=1;edSave();edChips()}
function edGo(j){const S=MOVES[ED.k].s;ED.sel=Math.max(0,Math.min(S.length-1,j));ED.play=0;ED.t=S.slice(0,ED.sel).reduce((n,s)=>n+(s.d|0),0);edForm()}
function edBuild(){const fs=['erez','lahav','shahar','yair'].filter(k=>LOOKS[k]),ks=Object.keys(MOVES);
 const d=document.createElement('div');d.id='ed';d.innerHTML='<style>#ed{background:#16161f;color:#eee;padding:12px;border-radius:12px;margin:12px 0;font:14px/1.4 system-ui,sans-serif}#ed .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}#ed select,#ed input,#ed button{font:inherit;font-size:16px;min-height:36px}#ed button{background:#2c2c3c;color:#fff;border:1px solid #556;border-radius:8px;padding:4px 10px;cursor:pointer}#ed #ed-steps{display:flex;gap:3px}#ed #ed-steps button{min-width:28px;padding:4px 2px}#ed #ed-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 12px;margin:8px 0}#ed #ed-form label{display:flex;justify-content:space-between;gap:6px;align-items:center}#ed #ed-form input[type=number]{width:80px}#ed #ed-form select{max-width:130px}#ed textarea{width:100%;height:140px;font:12px monospace;background:#0c0c12;color:#cfe}#ed p{margin:6px 0;color:#aab}</style>'
  +'<div class="row"><b>Move editor</b> <label>Attacker <select id="ed-atk">'+edOpts(fs,ED.atk)+'</select></label><label>Victim <select id="ed-vic">'+edOpts(fs,ED.vic)+'</select></label><label>Move <select id="ed-k">'+edOpts(ks,ED.k)+'</select></label><label>Tier <select id="ed-tier">'+edOpts([[0,'1 healthy'],[1,'2 hurt'],[2,'3 hurt, forward'],[3,'4 weak'],[4,'5 weak, forward']],ED.tier)+'</select></label></div>'
  +'<div class="row"><button id="ed-play">Pause</button><button id="ed-prev">&lt; Frame</button><button id="ed-next">Frame &gt;</button><label>Speed <select id="ed-spd">'+edOpts([[.25,'1/4'],[.5,'1/2'],[1,'Full']],ED.spd)+'</select></label><label><input type="checkbox" id="ed-onion" checked> Ghost of the previous step</label></div>'
  +'<div class="row"><label>Reference picture <input type="file" id="ed-reffile" accept="image/*"></label><label>Fade <input type="range" id="ed-refop" min="0" max="100" value="50"></label><label>Size <input type="range" id="ed-refsc" min="20" max="300" value="100"></label><label><input type="checkbox" id="ed-reftop"> Over the fighters</label><button id="ed-refclear">Remove picture</button><label>Strike target distance <input type="number" id="ed-gap" value="36" step="1" style="width:70px"></label></div>'
  +'<input type="range" id="ed-scrub" min="0" value="0" step="1" style="width:100%" aria-label="Frame">'
  +'<div id="ed-steps"></div><div id="ed-form"></div>'
  +'<div class="row"><button id="ed-add">Add step</button><button id="ed-dup">Duplicate step</button><button id="ed-del">Delete step</button><button id="ed-left">Move step left</button><button id="ed-right">Move step right</button></div>'
  +'<div class="row"><button id="ed-copy">Copy all moves</button><button id="ed-reset">Reset this move</button><button id="ed-exit">Back to the game</button><span id="ed-msg"></span></div>'
  +'<textarea id="ed-out" readonly hidden aria-label="Moves"></textarea>'
  +'<p>Load a screenshot as the reference picture, fade and size it, and drag it on the game screen until its attacker stands where ours does. Click a numbered step to pause on it. Arrow keys nudge the victim in the selected step, or the hitbox of a strike (Shift for 5 px), Space plays or pauses, comma and full stop step one frame. Changes stay in this browser; Copy all moves and send the text to put them in the game for everyone.</p>';
 (document.querySelector('.cab')||document.body).after(d);ED.el=d;
 d.addEventListener('change',e=>{const t=e.target,id=t.id,f=t.dataset.f;
  if(f){const ty=([...ED_F,...ED_FS].find(x=>x[0]===f)||[])[2];edSet(f,ty==='n'?(+t.value||0):ty==='c'?(t.checked?1:0):t.value);return}
  if(id==='ed-reffile'){const fl=t.files&&t.files[0];if(fl){const im=new Image();im.onload=()=>{ED.ref=im;ED.refX=ED.refY=0};im.src=URL.createObjectURL(fl)}return}
  if(id==='ed-reftop'){ED.refTop=t.checked?1:0;return}if(id==='ed-gap'){ED.gap=+t.value||0;return}
  if(id==='ed-atk')ED.atk=t.value;else if(id==='ed-vic')ED.vic=t.value;else if(id==='ed-k'){ED.k=t.value;ED.t=0;ED.sel=0}else if(id==='ed-tier')ED.tier=+t.value;else if(id==='ed-spd')ED.spd=+t.value;else if(id==='ed-onion')ED.onion=t.checked;edForm()});
 d.addEventListener('input',e=>{const t=e.target;if(t.id==='ed-scrub'){ED.play=0;ED.t=+t.value}else if(t.id==='ed-refop')ED.refOp=t.value/100;else if(t.id==='ed-refsc')ED.refSc=t.value/100});
 // drag the reference picture on the game screen to line it up
 const scr=document.getElementById('scr');let drag=null;
 if(scr){scr.addEventListener('pointerdown',e=>{if(G.scene==='editor'&&ED.ref){const r=scr.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,ox:ED.refX,oy:ED.refY,k:384/r.width}}});
  addEventListener('pointermove',e=>{if(drag){ED.refX=drag.ox+(e.clientX-drag.x)*drag.k;ED.refY=drag.oy+(e.clientY-drag.y)*drag.k}});addEventListener('pointerup',()=>{drag=null})}
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const S=MOVES[ED.k].s,id=b.id;
  if(b.dataset.step!=null)return edGo(+b.dataset.step);
  if(id==='ed-play')ED.play=!ED.play;else if(id==='ed-prev'){ED.play=0;ED.t=Math.max(0,Math.floor(ED.t)-1)}else if(id==='ed-next'){ED.play=0;ED.t=Math.floor(ED.t)+1}
  else if(id==='ed-add'||id==='ed-dup'){S.splice(ED.sel+1,0,id==='ed-dup'?JSON.parse(JSON.stringify(S[ED.sel])):{d:10,a:'idle'});edSave();edGo(ED.sel+1)}
  else if(id==='ed-del'){if(S.length>1){S.splice(ED.sel,1);edSave();edGo(ED.sel-1)}}
  else if(id==='ed-left'||id==='ed-right'){const j=ED.sel+(id==='ed-left'?-1:1);if(j>=0&&j<S.length){[S[j],S[ED.sel]]=[S[ED.sel],S[j]];edSave();edGo(j)}}
  else if(id==='ed-reset'){MOVES[ED.k]=JSON.parse(MOVES0)[ED.k];edSave();edGo(0)}
  else if(id==='ed-copy'){const o=edEl('out'),txt=edJSON();o.value=txt;o.hidden=false;const ok=()=>{edEl('msg').textContent='Copied. Paste it in the chat.'};
   try{navigator.clipboard.writeText(txt).then(ok,()=>{o.select();edEl('msg').textContent='Select the text below and copy it.'})}catch(err){o.select();edEl('msg').textContent='Select the text below and copy it.'}}
  else if(id==='ed-refclear'){ED.ref=null;edEl('reffile').value=''}
  else if(id==='ed-exit'){location.hash='';edClose()}
  edSync()});
 addEventListener('keydown',e=>{if(G.scene!=='editor'||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const s=MOVES[ED.k].s[ED.sel],m=e.shiftKey?5:1;let hit=1;
  const X=MOVES[ED.k].type==='strike'?'hx':'dx',Z=MOVES[ED.k].type==='strike'?'hy':'dz';// strikes: arrows move the hitbox
  if(e.code==='ArrowLeft')s[X]=(+s[X]||0)-m;else if(e.code==='ArrowRight')s[X]=(+s[X]||0)+m;else if(e.code==='ArrowUp')s[Z]=(+s[Z]||0)+m;else if(e.code==='ArrowDown')s[Z]=(+s[Z]||0)-m;
  else if(e.code==='Space')ED.play=!ED.play;else if(e.code==='Comma'){ED.play=0;ED.t=Math.max(0,Math.floor(ED.t)-1)}else if(e.code==='Period'){ED.play=0;ED.t=Math.floor(ED.t)+1}else hit=0;
  if(hit){e.preventDefault();if(e.code.startsWith('Arrow')){ED.play=0;edSave();edForm()}edSync()}})}
function edOpen(){if(!ED.el){edLoad();edBuild()}ED.el.hidden=false;G.pause=false;G.scene='editor';edForm();edSync();const c=document.getElementById('scr');if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'})}
function edClose(){if(ED.el)ED.el.hidden=true;if(G.scene==='editor')G.scene='title'}
if(typeof window!=='undefined')window.__ED={ED,get MOVES(){return MOVES}};// for tests, like window.__G
if(typeof location!=='undefined'&&typeof addEventListener==='function'){addEventListener('hashchange',()=>location.hash==='#editor'?edOpen():edClose());if(location.hash==='#editor')edOpen()}
(document.fonts&&document.fonts.load?Promise.race([document.fonts.load('16px "Press Start 2P"'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(start,start);
window.__G=G;
