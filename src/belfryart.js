/* Le clocher. Le village et les pierres sont peints une seule fois.
   Les ennemis gardent les poses et les couleurs du combat. */
const BelfryArt=(()=>{
 const {sin,cos,abs,round,floor,sqrt,PI}=Math;
 const ink='#170f28',steel=['#171332','#27204a','#423566','#595189','#8783bc','#c4c6ec'];
 const bronze=['#432037','#803637','#bc5b38','#ef9740','#ffcd57','#fff09a','#fffce4'];
 function plate(c,w,h){
   const el=typeof document==='undefined'?new c.canvas.constructor(w,h):document.createElement('canvas');
   el.width=w;el.height=h;return el.getContext('2d')
 }
 function box(c,x,y,w,h,tone){
   c.fillStyle=tone;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function line(c,x,y,u,v,tone){
   const n=Math.max(1,abs(u-x),abs(v-y));
   c.fillStyle=tone;
   for(let i=0;i<=n;i++)c.fillRect(round(x+i*(u-x)/n),round(y+i*(v-y)/n),1,1)
 }
 function disc(c,x,y,r,tone){
   for(let j=-r;j<=r;j++){
     const w=round(sqrt(r*r-j*j));box(c,x-w,y+j,2*w+1,1,tone)
   }
 }
 function glow(c,x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
   box(c,x-r,y-r,2*r,2*r,g)
 }
 function gleam(c,x,y,k){
   box(c,x-k,y,2*k+1,1,'#fffae9');box(c,x,y-k,1,2*k+1,'#fff')
 }
 // Deux gravures, l'une suspendue dans la nef, l'autre nouée au ruban.
 function cast(ctx,ribbon){
   const c=plate(ctx,32,32),colors={x:ink,r:'#76153c',R:'#c32342',p:'#ff684e',a:'#ffe393',e:'#9a2940',w:'#fffceb'};
   function tiles(x,y,rows){
     for(const row of rows){
       for(let i=0;i<row.length;i++){
         const a=row[i];if(a!=='.')box(c,x+i,y,1,1,colors[a]||bronze[+a])
       }
       y++
     }
   }
   tiles(2,2,[
     '............xxxx............',
     '...........x6543x...........',
     '...........x4xx2x...........',
     '...........x3xx2x...........',
     '..........x544432x..........',
     '........xx53333221xx........',
     '.......x465555544432x.......',
     '......x65444443332221x......',
     '......x54433333322211x......',
     '.....x5445444333222110x.....',
     '.....x6456544433222112x.....',
     '.....x4456644433222113x.....',
     '....x354565444332221120x....',
     '....x354554443333221120x....',
     '....x354454443333221120x....',
     '....x344444333332221220x....',
     '...x34443433333322211210x...',
     '...x32222222222211110021x...',
     '..x5655544444444433332221x..',
     '..x4322222111111111100111x..',
     '.x655555445555444443333221x.',
     'x65444444433333333222221110x',
     'x32111110000000000000011100x',
     '.xx0000xxxxx1221xxxxx0000xx.',
     '...xxxxxxxxx4552xxxxxxxxx...',
     '...........x3651x...........',
     '............x32x............',
     '.............xx.............'
   ]);
   if(ribbon)tiles(1,0,[
     '....xxxx.............xxxx.....',
     '...xppppxx.........xxppppx....',
     '...xpRppRRxx.xxxx.xxpRrRRx....',
     '...xRrrrRppxx6554xxRRrxrrx....',
     '....xRrRrRRx54aa33xrrxrrx.....',
     '....xrRppRRx64wa43xRRRprx.....',
     '.....xRrrxxx544432xxxRrrx.....',
     '....xprxx..xx4321xx..xxxx.....',
     '...xpRrx.....xxxx.....xRrx....',
     '..xpRRrx..............xRrrx...',
     '.xppRrx................xRRrx..',
     '.xrRrrx................xrRrrx.',
     '.xxrxrx................xxrrrx.',
     '...x.xx.................xx.xx.'
   ]);
   tiles(12,13,['...00...','..0450..','.044450.','044rr340','.04pR30.','..0430..','...30...']);
   return c.canvas
 }
 let badge,chime,city;
 function bell(c,t=0,still=false){
   badge??=cast(c,true);
   const swing=still?0:.13*sin(3.2*t)*(.55+.45*cos(1.6*t));
   c.save();c.imageSmoothingEnabled=false;c.clearRect(0,0,32,32);
   c.translate(16,6);c.rotate(swing);c.drawImage(badge,-16,-6);
   if(!still&&sin(2.6*t)>.68)gleam(c,-7,7,2);
   c.restore()
 }
 function paint(ctx){
   const c=plate(ctx,480,160);
   let seed=105;
   function rand(n){
     seed=(1664525*seed+1013904223)>>>0;return floor(seed/4294967296*n)
   }
   const band=(x,y,w,h,q)=>box(c,x,y,w,h,q);
   const wall=(x,y,w,h)=>band(x,y,w,h,steel[1]);
   const sky=c.createLinearGradient(0,0,0,112);
   ['#0b1244','#242e93','#7353bc','#f378a2','#ffc27e'].forEach((col,i)=>sky.addColorStop(i*.25,col));
   band(0,0,480,160,sky);
   glow(c,229,34,98,'#a2b9ff70');
   for(let i=0;i<180;i++)band(rand(480),rand(67),1,1,rand(3)?'#9aafff':'#ffedd4');
   disc(c,229,36,23,'#ffe5cf');disc(c,228,35,22,'#fff8df');
   for(const [x,y,r] of [[214,27,3],[219,20,2],[215,22,1],[237,47,5],[241,40,2],[230,51,2]])
     disc(c,x,y,r,'#ffe4c5');
   glow(c,229,36,53,'#fff5b480');
   // Bancs de brume étagés, ourlés de la dernière lueur du couchant.
   for(let i=0;i<32;i++){
     const x=rand(500),y=18+rand(61);
     for(let j=0;j<10;j++){
       const u=x+j*6,v=y-floor(j*.5)+rand(4);
       band(u,v,8+rand(19),2+rand(6),'#8660b966');
       band(u,v+5,3+rand(14),1,'#ffadc956')
     }
   }
   for(let k=0;k<2;k++){
     for(let x=0;x<480;x++){
       const y=76+16*k+8*sin(x*.047+k)+3*sin(x*.17)+2*sin(x*.39)+rand(3);
       band(x,y,1,90,k?'#664688':'#9561a0')
     }
   }
   function roof(x,y,w,h,q){
     for(let i=0;i<h;i++){
       const d=round(w*(i/h)**1.25);
       band(x-d,y+i,2*d+1,1,q);
       band(x+d,y+i,1,1,'#ac6b9f')
     }
   }
   function spire(x,y,w){
     const n=round(w*.8);
     band(x-n,y,n*2+1,130,'#413564');
     band(x+n-2,y,2,130,'#764c78');
     roof(x,y-w*3,w,w*3,steel[1]);
     band(x,y-w*3-5,1,7,steel[1]);band(x-2,y-w*3-2,5,1,steel[1]);
     for(let j=0;j<3;j++)band(x-4+j*4,y+2,2,w,'#ffa77c');
     band(x-w,y+w+4,w*2+1,2,steel[1])
   }
   for(const [x,y,w] of [[169,75,10],[188,84,7],[200,100,6],[246,97,9],[268,91,8],[359,90,8],[445,89,10],[460,73,7],[478,53,11]])spire(x,y,w);
   for(let k=0;k<3;k++){
     for(let x=0;x<502;){
       const w=8+rand(12)+k*5,h=9+rand(14),y=100+14*k-rand(13);
       const m=floor(w/2);
       band(x,y,w,70,['#514274','#352b5a','#221d3e'][k]);
       band(x+3,y-h+5,3,h,steel[1]);
       roof(x+m,y-h,m+2,h,k?steel[0]:steel[1]);
       band(x-1,y,w+2,2,steel[1]);
       for(let j=x+3;j<x+w-2;j+=5){
         if(!rand(3))continue;
         const tint=rand(3)?'#ff9868':'#fff79e';
         band(j,y+5,2,4,tint);band(j,y+7,2,1,'#a6566d');
         if(k&&rand(2))glow(c,j,y+7,8,'#ff8b414a')
       }
       x+=w+1
     }
   }
   glow(c,223,105,66,'#ffb2614b');
   glow(c,362,97,95,'#b2acff63');
   function blocks(x,y,w,h){
     wall(x,y,w,h);
     for(let j=0;j<h;j+=7){
       for(let i=(j%2?-6:0);i<w;i+=14){
         const l=Math.max(0,i),len=Math.min(w,i+13)-l;
         band(x+l,y+j,len,6,steel[2+rand(2)]);
         band(x+l,y+j,len,1,steel[4]);band(x+l,y+j+5,len,1,'#2d2043bb');
         if(len>5)band(x+l+1+rand(len-3),y+j+1,2,1,steel[4])
       }
     }
   }
   function trim(x,y,w){
     for(const [i,tone] of [1,4,3,2,0].entries())band(x,y+i,w,1,steel[tone]);
     band(x+1,y+1,w-2,1,'#e1b5b4')
   }
   // Grande arcade de pierre. Les deux voussures épousent la silhouette de la cloche.
   blocks(19,0,130,148);
   for(let i=-54;i<=54;i++){
     const dx=abs(i),peak=round(41+53*(1-sqrt(1-(dx/54)**1.3)));
     for(const [dy,col] of [[-2,steel[1]],[0,steel[4]],[2,steel[2]],[7,steel[0]],[9,bronze[3]],[10,bronze[1]],[11,ink]])
       band(84+i,peak+dy,1,137-peak-dy,col);
     if(dx%8===0)band(84+i,peak,1,7,steel[1])
   }
   for(const side of [-1,1]){
     const x=84+side*54;
     for(const [offset,w] of [[-12,7],[0,11],[11,6]]){
       const u=x+offset-floor(w/2);
       wall(u,0,w,146);band(u+1,0,w-2,146,steel[2]);
       band(u+2,0,1,142,steel[4]);band(u+w-2,0,1,146,steel[1]);
       for(let k=5;k<138;k+=22)band(u+1,k,w-2,1,steel[1]);
       trim(u-2,70,w+4);trim(u-3,124,w+6)
     }
     trim(x-20,28,40);trim(x-15,34,30);
     const f=x+side*20;
     band(f-17,41,34,3,ink);band(f-17,41,34,1,bronze[4]);
     for(let i=-10;i<=10;i++){
       const h=57-abs(i);
       band(f+i,44,1,h,abs(i)===10?bronze[3]:abs(i)===8?'#fb5755':abs(i)<6?'#ad1e40':'#651432');
       band(f+i,41+h,1,1,bronze[4])
     }
     for(const d of [-1,1]){
       line(c,f,61,f+4*d,70,bronze[4]);line(c,f+4*d,70,f,79,bronze[4]);
       band(f+6*d,67,1,7,bronze[3]);band(f+4*d-2,69,5,1,bronze[3])
     }
     band(f,57,1,28,bronze[4]);gleam(c,f,70,2)
   }
   glow(c,84,100,46,'#d76536');
   for(const side of [-1,1]){
     const x=84+side*41;
     for(let j=0;j<4;j++){
       const u=84+18*side;
       band(u-1,55+j*3,3,4,ink);band(u,56+j*3,1,2,bronze[2])
     }
     for(let i=0;i<6;i++)disc(c,x-4*side,93+i*5,1,bronze[1]);
     band(x-4*side,91,1,32,bronze[3]);
     band(x-1,86,3,45,steel[1]);band(x,88,1,41,bronze[3]);
     band(x+side*2,83,1,46,steel[4])
   }
   band(60,64,49,7,ink);band(60,65,49,2,'#954739');band(60,69,49,1,bronze[1]);
   for(let j=0;j<4;j++)disc(c,66+j*12,68,1,bronze[4]);
   for(let i=0;i<3;i++)trim(14-i*4,130+i*5,140+i*8);
   // Rosaces latérales de verre.
   for(const x of [49,119]){
     disc(c,x,14,9,steel[0]);disc(c,x,14,7,steel[3]);disc(c,x,14,6,steel[0]);
     for(let j=0;j<4;j++)disc(c,x+3*cos(j*PI/2),14+3*sin(j*PI/2),1,'#ffb55c');
     disc(c,x,14,1,'#fffdaa')
   }
   // Cadran en laiton et verre, aiguilles fixes à minuit.
   for(const [r,tone] of [[28,ink],[26,steel[4]],[24,steel[1]],[22,bronze[4]],[20,bronze[0]],[18,'#642734'],[15,'#ffb64f'],[11,'#ffd77c']])disc(c,84,20,r,tone);
   for(let i=0;i<12;i++){
     const a=i*PI/6;
     line(c,84+cos(a)*13,20+sin(a)*13,84+cos(a)*18,20+sin(a)*18,bronze[0]);
     disc(c,84+cos(a)*17,20+sin(a)*17,1,bronze[4])
   }
   band(83,6,3,16,bronze[0]);line(c,84,20,84,8,bronze[4]);
   disc(c,84,20,4,ink);disc(c,84,20,2,bronze[4]);
   glow(c,84,20,33,'#ff943b57');
   for(let x=0;x<480;x+=26){
     const y=x<162?146:140;
     blocks(x,y,25,26);band(x,y,25,2,steel[5]);band(x,y+3,25,1,'#3b285d')
   }
   for(let x=0;x<480;x+=26){
     band(x,149,25,11,steel[1]);
     for(let j=0;j<5;j++)band(x+j*2,150+j*2,25-j*4,2,steel[0]);
     band(x+1,149,23,1,steel[4]);band(x+10,151,5,4,steel[2])
   }
   for(const x of [3,165,453]){
     blocks(x,121,27,19);trim(x-3,119,33);trim(x-3,136,33)
   }
   return c.canvas
 }
 function draw(c,w=480,h=160,t=0,still=false){
   city??=paint(c);chime??=cast(c,false);
   if(still)t=0;
   c.save();c.imageSmoothingEnabled=false;c.scale(w/480,h/160);c.drawImage(city,0,0);
   c.save();c.translate(84,69);c.rotate(.22*sin(t*2.9));c.scale(2.25,2.25);
   c.drawImage(chime,-16,-2);c.restore();
   for(const x of [16,178,466]){
     const flicker=round(1.4*sin(11*t+x));
     glow(c,x,111,24,'#ff873880');
     box(c,x-4,115,9,4,ink);box(c,x-3,115,7,1,bronze[3]);
     disc(c,x,111,4,'#fa5633');disc(c,x,111,3,bronze[4]);
     box(c,x-1,105+flicker,3,7-flicker,bronze[4]);box(c,x,109,1,5,bronze[6])
   }
   for(let j=0;j<7;j++){
     const fade=.5+.5*sin(j*19+t*1.63);
     c.globalAlpha=fade*fade;
     gleam(c,173+j*47,8+(j*19)%28,j%2+1)
   }
   c.globalAlpha=1;
   for(let j=0;j<6;j++){
     const u=round(169+(j*47+t*18)%325),v=round(18+j%3*8+9*sin(t*1.6+j));
     const flap=round(3*sin(t*11+j));
     for(const s of [-1,1]){
       line(c,u,v,u+3*s,v-flap,ink);line(c,u+3*s,v-flap,u+5*s,v-flap+1,ink)
     }
     box(c,u-1,v-1,3,3,ink)
   }
   for(let j=0;j<32;j++){
     const p=(j*.618+t*.2)%1,x=157+((j*91+round(sin(t+j)*8))%320);
     c.globalAlpha=sin(p*PI);
     if(j%8===0)gleam(c,x,round(138-p*85),1);
     else box(c,x,138-p*67,1,2,bronze[4])
   }
   c.globalAlpha=1;
   c.save();c.translate(288,97+round(sin(t*3)*6));c.scale(2,2);
   Sprites.enemy(c,0,0,t,{type:'gargoyle',dir:PI,state:'walk',reduced:still});c.restore();
   box(c,376,138,63,3,'#20122d');c.translate(408,139);c.scale(2,2);
   Sprites.enemy(c,0,0,t,{type:'ringer',dir:PI,state:'wind',kind:'revive',progress:.55+.14*sin(t*2),reduced:still});
   c.restore()
 }
 return {draw,bell}
})();
