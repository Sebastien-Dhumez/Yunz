/* Forge des braises · miniature de 400 × 136 points. Le foyer, la verrière
   et le mobilier restent en cache. Les coups du forgeron suivent le temps
   de l'animation de succès sans modifier les tirages de l'équipement. */
const ForgeArt=(()=>{
 'use strict';
 const {round,floor,cos,sin,abs,sqrt,max,min,PI}=Math,T=2*PI,W=400,H=136;
 const k='#100b1b',iron='#42394e',red='#b04026',amber='#ff9940',gold='#ffd97a',ice='#97c4ef',white='#fff7c0';
 let c,room,mallet,seed;
 const rand=n=>floor((seed= Math.imul(seed,1664525)+1013904223>>>0)*n/4294967296);
 function rect(x,y,w,h,t){
   c.fillStyle=t;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function line(x,y,a,b,t,s=1){
   const n=max(1,round(max(abs(x-a),abs(y-b))));
   c.fillStyle=t;
   for(let i=0;i<=n;i++)c.fillRect(round(x+(a-x)*i/n),round(y+(b-y)*i/n),s,s)
 }
 function oval(x,y,w,h,t){
   for(let j=-h;j<=h;j++){
     const a=round(w*sqrt(1-(j/(h+.15))**2));rect(x-a,y+j,2*a+1,1,t)
   }
 }
 function hoop(x,y,r,t){
   for(let i=0;i<r*8;i++)rect(x+cos(i*T/(r*8))*r,y+sin(i*T/(r*8))*r,1,1,t)
 }
 function radial(x,y,w,h,color,alpha){
   c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=alpha;
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(.51,color+'65');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function glint(x,y,r,t){
   rect(x-r,y,r*2+1,1,t);rect(x,y-r-1,1,2*r+3,t);rect(x,y,1,1,white)
 }
 function arch(x,y,w,h,top,color){
   for(let j=0;j<=h;j++){
     const r=round(w*(j<top?1-(1-j/top)**2:1));
     rect(x-r,y+j,r*2+1,1,color)
   }
 }
 function chain(x,y,l){
   for(let j=0;j<l;j++,y+=7){
     rect(x-2,y,5,6,k);rect(x-1,y+1,3,4,iron);rect(x,y+1,1,4,k);
     rect(x-1,y+1,1,2,'#b17f65');rect(x-1,y+4,3,5,k);rect(x,y+4,1,4,'#62586c')
   }
 }
 function column(x,b){
   rect(x-11,-1,23,105,k);rect(x-8,0,15,104,'#211832');
   for(let y=-7;y<100;y+=12){
     rect(x-8,y,15,11,'#30243e');rect(x+b*7,y,2,10,'#91605c');
     rect(x+b*3,y,2,11,'#4d394b');rect(x-2,y,3,11,'#20162e');
     rect(x-b*5,y,2,10,'#171225')
   }
   for(const y of [6,11,45,87,97]){
     rect(x-10,y-1,21,6,k);rect(x-10,y,21,3,'#554053');
     rect(x-8,y,11,1,'#856460');rect(x+b*7,y,3,2,'#d68956')
   }
 }
 function glass(){
   const x=298;
   arch(x,-7,44,103,41,k);arch(x,-5,41,98,40,'#675673');
   arch(x,-4,39,95,40,'#251935');arch(x,-2,36,89,39,'#7590cc');
   arch(x,0,35,86,39,k);
   for(const j of [-22,0,22]){
     const a=x+j,v=j?30:14;
     arch(a,v,10,84-v,16,'#6560ad');arch(a,v+1,9,83-v,16,'#383883');
     for(let i=0;i<7;i++)rect(a-9,48+i*4,19,4,['#4760af','#506bb6','#597bbc','#6998d2','#89b5e3','#a2d4ef','#9ae3fa'][i]);
     for(let i=0;i<18;i++)rect(a+rand(14)-7,v+11+rand(31),1,1,'#c7daff');
     for(let i=0;i<3;i++){
       const y=v+18+i*19;
       line(a-9,y,a+9,y+19,'#262254');line(a+9,y,a-9,y+19,'#262254')
     }
     rect(a-10,63,21,2,'#282448')
   }
   oval(x,30,8,8,ice);oval(x+3,28,7,7,'#414595');
   for(const s of [-1,1]){
     const a=x+14*s;hoop(a,25,5,'#554d8e');hoop(a,25,3,ice);glint(x+22*s,44,2,'#93f7ff')
   }
   radial(x,49,81,69,'#3b81fc',.28)
 }
 function furnace(){
   arch(88,2,49,91,36,k);arch(88,5,47,85,32,'#754047');arch(88,6,46,83,32,'#402334');
   for(const side of [-1,1]){
     for(let i=0;i<=7;i++){
       const t=i/7;
       line(88+side*47*(1-t*t),39-33*t,88+side*36*(1-t*t),48-28*t,k,2)
     }
     for(let y=43;y<90;y+=11){
       const x=side<0?41:123;
       rect(x,y,13,10,'#67312f');rect(x+1,y,11,1,'#ad5530');rect(x+(side<0?11:0),y+1,2,9,'#f87223')
     }
     rect(side<0?38:123,39,16,5,k);rect(side<0?38:123,40,16,2,'#ac5434')
   }
   arch(88,17,37,69,29,'#210f1b');arch(88,19,34,65,28,'#b9371c');arch(88,21,33,63,27,'#430f1a');
   for(let j=0;j<=7;j++){
     const w=round(34*(j<4?1-(1-j/4)**2:1));
     rect(88-w,25+j*8,2*w,7,'#54121a');
     for(let x=88-w+j%2*8;x<88+w-11;x+=15)rect(x,26+j*8,13,6,'#62181b')
   }
   radial(88,72,48,44,'#ff4407',.96);radial(85,71,81,76,'#fc4e0b',.42);
   for(let i=0;i<110;i++)rect(56+rand(65),78+rand(8),1+rand(5),1+rand(2),[amber,'#ff4111','#ffd550',red][i%4]);
   rect(39,85,100,21,k);rect(37,86,101,6,'#57252b');rect(38,86,99,2,'#ff7327');
   for(let x=40;x<=126;x+=15){
     rect(x,89,13,4,'#8e3b2b');rect(x,88,11,1,'#c05627');
     rect(x,95,11,7,'#582b37');rect(x,95,10,1,'#8c4334')
   }
   // Pierre de clef et écusson doré du four.
   rect(82,5,13,13,k);rect(83,6,11,10,'#803228');
   for(let i=0;i<3;i++)oval(88,11,4-i,6-i,[k,'#d06a27','#ffb627'][i]);
   rect(88,8,1,5,white)
 }
 function wood(x,y,w,h){
   rect(x,y,w,h,k);rect(x+1,y+1,w-2,h-2,'#613038');rect(x+2,y+2,w-4,2,'#ab5032');
   for(let j=0;j<w*h/22;j++)rect(x+2+rand(w-11),y+3+rand(h-4),1+rand(8),1,['#773730','#361d28','#461d28'][rand(3)])
 }
 function desk(){
   wood(313,90,90,34);wood(310,86,90,9);
   for(let i=0;i<3;i++){
     rect(315+i*33,89,5,32,k);rect(316+i*33,91,3,19,'#494159');rect(317+i*33,92,2,2,ice)
   }
   for(let i=0;i<4;i++){
     let x=353+rand(5),y=80-i*5;
     rect(x,y,27,6,k);rect(x+1,y+1,25,4,['#b74929','#373b76','#3b6d6c','#A14a51'][i]);rect(x+7,y+2,18,2,'#dc9c65')
   }
   for(const [x,y,t] of [[342,79,'#199fb5'],[327,79,'#ae2561'],[391,82,'#e56723']]){
     rect(x-2,y-14,6,10,k);rect(x-1,y-12,4,8,'#514764');rect(x-3,y-14,8,3,'#8b583e');
     oval(x,y,7,6,k);oval(x,y,6,5,'#514764');oval(x,y+1,5,4,t);
     rect(x-4,y-2,2,3,ice);rect(x-2,y+3,5,1,'#ffcc9966')
   }
   wood(352,20,45,8);
   for(let x=358;x<399;x+=11){
     const y=34+rand(11);
     rect(x-2,24,5,y-7,k);rect(x-1,30,2,y-15,'#a75b43');
     rect(x-3,27,8,11,k);rect(x-2,28,6,8,'#534963');rect(x-2,28,5,1,ice);rect(x-2,29,1,6,'#8394a6')
   }
 }
 function bellows(){
   const x=13;
   for(let j=0;j<43;j++)rect(12+j,63+j*.35,1,29-j*.65,j%7===0?'#472132':'#652b26');
   for(let i=0;i<4;i++){
     const y=65+i*7;
     line(x,y,54,78,k,4);line(x,y,54,78,['#a74523','#bd6930','#692e24','#a94924'][i],2)
   }
   line(7,61,55,77,k,4);line(7,61,55,77,'#ef953c',2);
   line(7,91,55,80,k,5);line(7,91,55,80,'#904537',3);
   rect(51,75,8,8,k);rect(53,76,6,6,'#674153');rect(54,76,5,1,amber);
   wood(-5,94,58,8);wood(2,101,37,29);
   for(const a of [9,31]){
     rect(a,99,5,30,k);rect(a+1,100,3,28,iron);
     for(const y of [102,124])rect(a+2,y,2,2,'#b48460')
   }
 }
 function ore(){
   oval(114,125,30,6,'#12091abf');
   // Les lingots reflètent la lumière du foyer.
   for(const [x,y] of [[85,116],[108,116],[98,109]]){
     for(let j=0;j<9;j++){
       const a=floor(j*.42);
       rect(x-a,y+j,18+2*a,1,k);
       if(j>0&&j<8){
         rect(x+1-a,y+j,16+2*a,1,j<3?'#fb9644':'#994437');
         rect(x+13-a,y+j,4+2*a,1,j<3?'#da612e':'#542735')
       }
     }
     rect(x+1,y+1,9,1,gold);rect(x+1,y+3,4,1,'#e68239')
   }
   oval(341,128,30,6,'#100a19bf');
   // Seau de charbon et améthystes brutes sur le devant de l'établi.
   rect(323,110,33,18,k);wood(324,111,31,17);
   for(let x=328;x<356;x+=7)rect(x,111,1,16,k);
   oval(339,110,18,4,k);
   for(let j=0;j<12;j++){
     const x=325+rand(27),y=106+rand(5);
     oval(x,y,4,3,k);rect(x-2,y-2,4,2,iron);rect(x-2,y-2,2,1,'#777998')
   }
   for(const [x,y,h] of [[332,98,12],[340,92,18],[346,100,9]]){
     for(let j=0;j<h;j++){
       const a=min(3,j);
       rect(x-a,y+j,2*a+1,1,'#6948b2');rect(x-a,y+j,a,1,'#db82fa');rect(x-a,y+j,1,1,ice)
     }
   }
   radial(338,101,19,21,'#b855ee',.3);
   for(const y of [112,123]){
     rect(322,y,35,5,k);rect(323,y+1,33,3,iron);rect(323,y+1,17,1,'#806977');
     for(const x of [326,337,348])rect(x,y+1,2,2,'#b4a0ac')
   }
 }
 function anvil(){
   oval(201,125,77,11,'#0a0815c0');
   wood(161,110,78,17);
   for(let i=0;i<6;i++)rect(166+i*13,113,2,12,'#271424');
   rect(160,115,80,7,k);rect(160,116,80,4,'#453044');rect(161,116,78,1,'#87554e');
   for(let i=0;i<7;i++)rect(163+i*11,117,2,2,'#d99b59');
   rect(172,105,58,8,k);rect(173,106,56,4,iron);
   for(let j=0;j<=15;j++){
     const w=15+round(.17*(j-7)**2);
     rect(200-w,90+j,2*w+1,1,k);
     rect(202-w,90+j,2*w-3,1,j<4?'#252037':'#3e2e43');
     rect(202-w,90+j,4,1,'#965043');rect(202-w,90+j,1,1,amber);
     rect(197+w,90+j,2,1,'#796987')
   }
   // Table polie, bec en biseau et chant riveté.
   for(let j=0;j<=12;j++){
     const u=140+round(j*3),v=240-round(.11*j*j);
     rect(u,79+j,v-u,1,k);
     if(j>0&&j<12){
       rect(u+3,79+j,v-u-5,1,j<4?'#816980':iron);
       rect(u+4,79+j,24-j*2,1,'#ae5843');rect(u+1,79+j,5,1,'#fb924a');
       rect(v-3,79+j,2,1,'#7ba3d2')
     }
   }
   rect(167,76,75,9,k);rect(168,77,73,4,'#bfa5a4');rect(168,77,72,1,'#fff5cc');
   rect(168,78,21,2,'#feae61');rect(172,78,8,2,'#ffd77c');rect(216,78,23,3,'#a1bbe4');
   rect(140,79,29,1,'#ffd68a');rect(169,81,71,2,'#73607d');
   for(let x=177;x<=224;x+=9){rect(x,85,3,3,k);rect(x,85,2,1,ice)}
   for(let j=0;j<=8;j++){
     const w=abs(4-j);
     rect(196+w,93+j,9-2*w,1,'#c56b37');
     if(w<3)rect(198+w,93+j,5-2*w,1,gold)
   }
 }
 function smith(){
   oval(276,115,41,7,'#0e0716d5');
   const palette={
     '#':k,'~':'#271533','a':'#692138','b':'#ab3436','c':'#ea5325','o':amber,'y':gold,
     'w':'#fff4c4','i':'#d7c3ba','s':'#8d7a8d','d':'#4a3955','n':'#f97739','m':'#b7432c',
     'p':'#4a2538','r':'#7b3731','f':'#9cdcff','v':'#5466a6'
   };
   const rows=[
   '          #######',
   '        ##ocbbbba##',
   '       #ocbbaaabbav##',
   '     ##ocbaaaabbbbaav##',
   '    #ocbabbbbaaaaabaaa#',
   '   #ocbbccccbbbbaaaaa~v#',
   '  #occcocbbaacccbbaaa~~#',
   ' #oyyyo#####baabcbaa~~v#',
   ' #oc###~~~~~##babcbaa~~#',
   ' ###~~~~~~~~~~##abcbaa~#',
   '  #~~##~~~~##~~~#abbbav#',
   '  #~#yw#~~#yw#~~#aba~~v#',
   ' ##~#oo#mm#oo#~~#a~~~~#',
   ' #wi#~nnonm~~~##baa~#vv#',
   ' #iwyinmnmmiwi#cbba#vsvv#',
   '  #siwiwwwiwwi#cba#v##aav#',
   '  #siwiiiwwiis#ba#foy#bbav#',
   ' ##siwiisiiisd#a#v#no#raa~#',
   ' #ossiiisdsisd###br##pbba~#',
   ' ##ysiisisdss#~#rrppp##av#',
   ' #r#ssiiisss#~#rrppp#sssvf#',
   ' #rr#siisssd#oy#rppp#iiivf#',
   ' #or#ssisd#r#no#pppp#sssv#',
   ' #rrr#ssd#rrr##ppppp#ppdp#',
   '  ###p#d#rrrpprrpppp#rrp~#',
   '    #~#######oyoo####rrp~#',
   '   ##dssssssdoppo~d~#pp~~#',
   '   #rp#######oooo#######~#',
   '  #orrrrppppppppppprrp~##',
   '  #orppppppppppppppprp~#',
   '  #rppppp~~~~~ppppppp~~#',
   '   #####~~~~###~~~~####',
   '   #pppp###~# #~###~pv#',
   '  #orrrpp~~~# #~prrrpp#',
   ' #orrrppp~~#   #ppprrpp#',
   ' #ppppp~~~#    #~pppppp#',
   ' #########     #########'
   ];
   rows.forEach((s,j)=>[...s].forEach((a,i)=>{if(palette[a])rect(253+i*2,42+j*2,2,2,palette[a])}))
 }
 function backdrop(canvas){
   room=typeof document==='undefined'?new canvas.constructor(W,H):document.createElement('canvas');
   room.width=W;room.height=H;c=room.getContext('2d');seed=237;
   rect(0,0,W,H,k);
   for(let j=0;j<14;j++){
     const y=j*10;
     for(let i=0;i<20;i++){
       const x=i*23-(j%2)*11;
       rect(x,y,22,9,['#21192e','#21172b','#281c31','#181126'][rand(4)]);
       rect(x+1,y,19,1,j>=10?'#543449':'#30223b');
       for(let d=0;d<6;d++)rect(x+rand(18),y+rand(7),1+rand(3),1,'#51395548')
     }
   }
   radial(82,104,121,45,'#f05313',.58);radial(320,106,65,21,'#386fde',.33);
   for(let j=0;j<60;j++)rect(35+rand(94),102+rand(30),2+rand(14),1,'#ff934048');
   glass();column(252,-1);column(344,-1);column(148,-1);column(28,1);
   furnace();desk();bellows();
   for(const [x,n] of [[48,6],[129,5],[161,6],[239,3],[327,5],[369,3],[7,8]])chain(x,-3,n);
   for(let i=0;i<3;i++)hoop(200,40,33+i*3,['#3f2438','#713938','#382338'][i]);
   for(let i=0;i<16;i++){
     const a=i*T/16;rect(199+36*cos(a),39+36*sin(a),2,2,'#da7c3e')
   }
   ore();anvil();smith();
   radial(109,79,80,74,'#fa4a0b',.18);
   const shadow=c.createLinearGradient(0,0,W,0);
   shadow.addColorStop(0,'#090719a6');shadow.addColorStop(.18,'#09071900');
   shadow.addColorStop(.8,'#09071900');shadow.addColorStop(1,'#090719a6');
   c.fillStyle=shadow;c.fillRect(0,0,W,H);
   mallet=typeof document==='undefined'?new canvas.constructor(30,52):document.createElement('canvas');
   mallet.width=30;mallet.height=52;c=mallet.getContext('2d');c.translate(15,39);
   hammerSprite()
 }
 function fire(t){
   c.save();c.globalCompositeOperation='lighter';
   radial(87,67,86,67,'#ff4c06',.26+.04*sin(t*19));c.restore();
   for(let i=0;i<10;i++){
     const a=2.51*i+t*8,h=round(13+(i>1&&i<8?13:3)+7*sin(a)+5*cos(a*.8));
     for(let j=0;j<h;j+=2){
       const u=j/h,w=round(6*(1-u)+.7);
       const x=61+i*6+sin(t*5+u*5+i)*3*u;
       rect(x-w,79-j,2*w,2,u<.55?'#ffb620':'#ff6110');
       if(w>2)rect(x-w+2,79-j,2*w-3,2,u<.45?'#fff092':'#ffc938')
     }
   }
   for(let i=0;i<28;i++){
     const u=(t*.63+i*.618)%1;
     rect(60+(i*19)%56+sin(t*4+i)*3,77-u*49,1+(i%3===0),2,u>.78?amber:white)
   }
   radial(88,76,45,19,'#fff886',.59+.07*cos(t*16));
 }
 function hammerSprite(){
   rect(-3,-34,6,46,k);rect(-2,-32,4,42,'#883625');rect(-2,-31,1,39,amber);
   rect(-12,-37,24,16,k);rect(-10,-35,20,12,iron);rect(-10,-35,20,3,'#9b8cb1');
   for(const a of [-12,7]){
     rect(a-1,-38,7,18,k);rect(a,-37,5,16,'#7f83a2');
     rect(a,-36,3,14,a<0?'#d06946':ice);rect(a,-37,5,2,white)
   }
   rect(-4,-37,8,16,k);rect(-3,-36,6,14,'#b6693f');
   rect(-2,-35,4,12,'#632f36');rect(-1,-33,2,8,gold);rect(-3,-30,6,2,gold);
 }
 function hammer(t,e){
   const wind=a=>a<-.21||a>.24?0:a<-.09?-(a+.21)*2.8:a<0?1+14.84*a:((1-a/.24)**3);
   const v=wind(e-.28)+wind(e-.70),x=249-3*v,y=80+round(1.3*sin(t*3))-9*v;
   line(x-3,y-3,261,84,k,9);line(x-1,y-2,261,85,'#823734',6);
   line(x+6,y-2,263,83,'#d58b63',3);
   c.save();c.translate(round(x),round(y));c.rotate(-.16-1.21*v);
   c.drawImage(mallet,-15,-39);
   c.restore();
   oval(x,y,7,7,k);oval(x,y,6,5,'#782933');
   for(let j=0;j<3;j++){rect(x-5,y-5+j*3,8,2,'#b94823');rect(x-5,y-5+j*3,3,2,amber)}
   rect(x+1,y-5,4,6,'#eb702c')
 }
 function burst(a,tint){
   if(a<0||a>=.74)return;
   const v=1-a/.74;
   c.save();c.globalAlpha=v*v;c.globalCompositeOperation='lighter';
   radial(216,76,106,65,'#ff912a',.82);
   radial(200,40,52,55,tint,.64);
   hoop(200,40,round(16+112*a),tint);c.restore();
   for(let i=0;i<43;i++){
     const w=2.8+(i*.618%1)*3.9,u=60+i*77%136;
     const x=216+a*cos(w)*u,y=76+a*sin(w)*u+120*a*a;
     if(y>120)continue;
     line(x,y,x-cos(w)*6*v,y-sin(w)*6*v,[white,amber,tint][i%3],v>.57&&i%3===0?2:1)
   }
   if(a<.21)glint(216,76,round((.21-a)*95),white)
 }
 function draw(canvas,item,t,reduced=false,elapsed=-1){
   if(!room)backdrop(canvas);
   if(canvas.width!==W)canvas.width=W;
   if(canvas.height!==H)canvas.height=H;
   if(reduced){t=0;elapsed=-1}
   c=canvas.getContext('2d');c.save();c.imageSmoothingEnabled=false;c.drawImage(room,0,0);
   fire(t);hammer(t,elapsed);
   const tint=item&&Loot.colors[item.tier]||gold;
   const y=40+round(2.4*sin(t*3));
   radial(200,y,49,51,tint,.61+.07*sin(3*t));
   radial(200,77,32,8,tint,.7);
   for(let i=0;i<12;i++){
     const a=T*i/12+t*.3,r=29+3*cos(t*3+i);
     glint(200+cos(a)*r,40+sin(a)*r,round(1+cos(3*a+3*t)),i%3?tint:white)
   }
   if(item){
     c.save();c.translate(200,y);c.scale(2,2);
     ItemArt.draw(c,item,-14,-14);c.restore()
   }
   burst(elapsed-.28,tint);burst(elapsed-.70,tint);c.restore()
 }
 return {draw}
})();
