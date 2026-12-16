/* Le vestiaire de Vesper. Le vitrail et les pierres sont peints une seule
   fois. Les flammes, la poussière et les poses utilisent l’horloge du menu. */
const FittingArt=(()=>{
 'use strict';
 const {round,floor,abs,max,sin,cos,sqrt,PI}=Math;
 const W=96,H=80,night='#110e21',ash='#302337';
 const flames=[];
 let room,portrait;
 function canvas(ctx,w,h){
   const el=typeof document==='undefined'?new ctx.canvas.constructor(w,h):document.createElement('canvas');
   el.width=w;el.height=h;return el
 }
 function paint(c){
   const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(round(x),round(y),w,h)};
   function line(x,y,a,b,t){
     const n=max(1,abs(x-a),abs(y-b));
     for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,1,1,t)
   }
   function oval(x,y,w,h,t){
     for(let j=-h;j<=h;j++){
       const n=round(w*sqrt(1-(j/(h+.15))**2));box(x-n,y+j,2*n+1,1,t)
     }
   }
   function light(x,y,w,h,color,amount){
     c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=amount;c.globalCompositeOperation='lighter';
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(.4,color+'63');g.addColorStop(1,color+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   return {box,line,oval,light}
 }
 const candles=[[9,41,49],[13,36,49],[17,43,49],[2,56,66],[7,60,67],[12,56,68],[15,64,69]];
 function chapel(ctx){
   if(room)return room;
   room=canvas(ctx,W,H);
   const c=room.getContext('2d'),{box,line,oval,light}=paint(c);
   function arch(x,y,w,h,t){
     for(let j=y;j<=48;j++){
       const n=j>=y+h?w:round(w*(1-(1-(j-y)/h)**2));
       box(x-n,j,2*n+1,1,t)
     }
   }
   box(0,0,W,H,night);
   for(let j=0;j<7;j++)for(let i=-1;i<8;i++){
     const x=14*i+(j%2?7:0),y=8*j;
     box(x,y,13,7,['#211a32','#241c35','#1a172f'][(i+j*7+1)%3]);
     box(x+1,y,8,1,'#30233a')
   }
   // Moulures de pierre, ogive et lancettes de verre bleu.
   for(const [w,y,t] of [[35,-9,night],[33,-8,'#413251'],[32,-6,'#221b36'],[29,-4,'#564268'],[28,-3,'#211b36'],[25,-2,'#483866'],[24,0,'#84605b'],[23,1,night],[21,3,'#364477'],[19,5,'#1b1b42']])arch(48,y,w,26,t);
   for(let i=-1;i<=1;i++){
     const x=48+14*i,y=i?18:13;
     arch(x,y,6,12,'#131630');
     arch(x,y+1,5,11,'#385092');
     arch(x,y+3,4,10,'#343c7b');
     for(let j=26;j<48;j++){
       const w=j<31?3:4;
       box(x-w,j,w*2+1,1,['#324579','#303b6e','#2a335c','#252845','#201e37'][floor((j-26)/5)]);
       const p=abs(j%12-6);if(p<=w){
         box(x-p,j,1,1,'#253057');box(x+p,j,1,1,'#212043')
       }
     }
     box(x-1,31,3,1,'#4e5590');box(x,29,1,5,'#5666a4');
     box(x,23,1,4,'#7481bf');box(x-1,25,3,1,'#586eaf');box(x,25,1,1,'#a6d7f0')
   }
   // Rosace à huit pétales. Chaque pétale est serti dans une nervure.
   for(const [r,t] of [[13,night],[12,'#6b5371'],[11,'#212044'],[10,'#414d8b'],[9,'#171638']])oval(48,15,r,r,t);
   for(let i=0;i<8;i++){
     const a=i*PI/4,dx=cos(a),dy=sin(a);
     for(const [r,w,t] of [[6,2,'#3e4c96'],[7,1,'#5e79bf'],[5,1,'#344b80'],[8,0,'#86bae0'],[11,0,'#efa95f']])
       oval(48+round(dx*r),15+round(dy*r),w,w,t)
   }
   oval(48,15,4,4,night);oval(48,15,3,3,'#765771');oval(48,15,2,2,'#efd59c');oval(49,14,2,2,'#483a75');
   light(48,20,36,36,'#226cd1',.38);
   box(24,46,49,6,'#1b182b');box(25,46,46,1,'#363151');box(23,51,51,1,'#453250');
   function sides(fn){
     fn();c.save();c.translate(W,0);c.scale(-1,1);fn();c.restore()
   }
   sides(()=>{
     // Piliers cannelés et rideaux grenat brodés d’or.
     box(11,10,14,44,night);
     for(let j=0;j<4;j++)box(9+j*2,8+j*2,18-j*2,2,['#171427','#4d3952','#2a1c3a','#413141'][j]);
     for(let i=0;i<5;i++){
       box(13+i*3,11,2,2,'#24172c');box(13+i*3,10,1,1,'#91605a')
     }
     for(const [x,w,t] of [[12,3,ash],[14,2,'#4b3147'],[16,1,'#301f3a'],[19,5,'#312539'],[19,1,'#443149'],[23,1,'#514061']])box(x,16,w,34,t);
     for(const y of [16,20,44,48,53]){
       box(10,y-1,16,4,night);box(11,y,14,2,'#403048');box(14,y,4,1,'#755468');box(22,y,3,1,'#76586d')
     }
     for(let i=0;i<2;i++){
       const x=14+7*i;
       box(x,17,1,5,'#9b6154');box(x-1,18,3,1,'#c18255');box(x,18,1,1,'#ffd978')
     }
     for(let y=0;y<40;y++){
       const w=round(y<25?5+16*(1-y/25)**2:5+(y-25)*.46);
       box(0,y,w,1,'#4c1b33');box(round(w*.14),y,2,1,'#2c1629');box(round(w*.5),y,2,1,'#37152a');
       box(w-2,y,1,1,'#773248');box(w,y,1,1,'#a16a4e');box(w+1,y,1,1,night);
       if(y%5===1)box(w,y,1,1,'#db9862')
     }
     box(0,24,7,3,'#71404a');box(0,24,7,1,'#e49c54');line(6,25,9,29,'#c67b4e');box(9,29,1,4,'#ea9756');
     box(4,49,17,10,'#1f1729');box(2,49,21,2,'#583445');box(4,49,16,1,'#d78959');box(6,52,13,1,'#442d42');
   });
   // Reflets de l’ogive sur les dalles.
   for(let j=54;j<H;j++){
     const a=round((j-54)*.6);
     box(0,j,W,1,'#20192d');box(31-a,j,36+2*a,1,'#2b2546');
     box(37-a,j,23+2*a,1,'#302a4b')
   }
   for(let i=-3;i<=3;i++)line(48+13*i,54,48+26*i,79,'#151326');
   for(const y of [54,58,65,75]){
     box(0,y,W,1,'#141221');
     for(let i=0;i<6;i++)box((13*y+i*19)%W,y+1,4+(i*3)%9,1,i%2?'#3c2b43':'#48334c')
   }
   light(48,49,28,47,'#446ee9',.23);
   // Socle octogonal et filet d’or. Traces de coups sur les arêtes.
   function step(y,w,t){
     for(let j=-6;j<=6;j++){
       const a=w-2*max(abs(j)-2,0);
       box(48-a,y+j,2*a+1,1,t)
     }
   }
   oval(48,68,31,7,'#141222');
   step(67,27,night);step(66,26,'#513246');step(64,26,'#342234');
   for(let i=0;i<5;i++){box(32+i*8,68,1,4,night);box(33+i*8,69,1,3,'#815453')}
   for(const [y,w,t] of [[63,27,night],[62,27,'#91605a'],[61,26,'#775767'],[61,25,'#463850'],[61,22,'#61516d']])step(y,w,t);
   oval(48,61,20,5,'#392640');oval(48,61,19,4,'#aa785c');oval(48,61,17,4,'#514369');
   for(let i=0;i<7;i++)box(33+5*i,68,2,1,'#dda671');
   for(let j=-2;j<=2;j++)box(46+abs(j),70+j,5-2*abs(j),1,'#df9f55');
   box(47,69,3,3,'#763444');box(48,69,1,2,'#fff2bf');
   sides(()=>{
     for(const [x,y,b] of candles){
       box(x-2,b-1,5,2,'#221624');
       box(x-1,y,3,b-y,'#8e4a42');box(x-1,y,2,b-y-1,'#b56a4c');
       box(x-1,y,3,1,'#e8a358');box(x,y-1,1,1,'#2b1624');box(x,y+1,1,2,'#da8f4e')
     }
     light(11,42,18,26,'#fa5629',.21);
     light(9,64,23,15,'#fe6927',.18);
     for(let i=0;i<12;i++){
       const y=70+i%9,x=(7*i+2)%22;
       box(x,y,2+(i%3),1,i%2?'#633641':'#50303c')
     }
   });
   const shade=c.createRadialGradient(48,37,29,48,37,60);
   shade.addColorStop(0,'#09081900');shade.addColorStop(1,'#09081993');
   box(0,0,W,H,shade);
   return room
 }
 function flame(ctx,h){
   if(flames[h])return flames[h];
   const el=canvas(ctx,16,18);
   const {light,box}=paint(el.getContext('2d'));
   light(8,9,4+h,5+h,'#ff7924',.22+h*.05);
   box(8,10-h,1,h,'#ff7b13');box(7,9,3,1,'#ff9212');box(8,8,1,2,'#ffdd9c');
   flames[h]=el;
   return el
 }
 function draw(ctx,time,loadout,blue=false,reduced=false,pose='auto'){
   const t=reduced ? .28 : max(0,time),u=t%6;
   const {box,oval}=paint(ctx);
   ctx.save();ctx.imageSmoothingEnabled=false;
   ctx.drawImage(chapel(ctx),0,0);
   ctx.globalCompositeOperation='lighter';
   for(const s of [-1,1]){
     for(const [i,[a,y]] of candles.entries()){
       const x=s===1?a:W-1-a,phase=10*t+i*3.1+s;
       const h=round(2.4+.68*sin(phase)+.35*sin(phase*1.6));
       ctx.drawImage(flame(ctx,h),x-8,y-11);
       if(sin(phase)>.67)box(x+s,y-4,1,1,'#bc7f24')
     }
   }
   ctx.globalCompositeOperation='source-over';
   for(let i=0;i<15;i++){
     const v=(t/6+i*.37)%1,x=19+i*37%59+2*sin(2*PI*v+i),y=57-51*v;
     ctx.globalAlpha=.6*sin(PI*v)**2;
     box(x,y,1,1,i%2?'#ffcd76':'#acdaff')
   }
   ctx.globalAlpha=1;
   oval(48,62,13,3,'#34243b');oval(48,62,9,2,night);
   const p=pose==='auto'?(u<3.8?'front':u<5.2?'walk':'attack'):pose;
   const slash=pose==='auto'?u-5.2:t%1.5;
   const attack=p==='attack'&&slash<.66?slash/.66:-1;
   const dir=p==='back'?-PI/2:p==='front'?PI/2:p==='walk' ? .1 : -.42;
   // Composer toutes les couches du héros à leur échelle native avant
   // l’agrandissement pour que les reflets des armes restent nets.
   portrait??=canvas(ctx,80,64);
   const sprite=portrait.getContext('2d');sprite.clearRect(0,0,80,64);
   Sprites.hero(sprite,40,48,t,{hero:loadout.hero,gear:loadout.gear,blade:RPG.stats(loadout).blade,
     attack,dir,move:p==='walk',range:29,reduced,blue});
   ctx.drawImage(portrait,-2,2,100,80);ctx.restore()
 }
 return {draw}
})();
