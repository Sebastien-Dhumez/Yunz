/* Les Constellations · ogive de l'observatoire, au-dessus des toits de Vesper.
   Une seule gravure en cache. Les particules suivent l’horloge du panneau. */
const StarVault=(()=>{
 const {max,min,sin,cos,abs,round,floor,sqrt,PI}=Math;
 const W=360,M=W/2,ink=0x100d22;
 const gold=[0x3e2235,0x714037,0xb4693e,0xe29d54,0xffdb8b];
 const stone=[0x0d0a1c,0x1e1836,0x32274d,0x51395f,0x795275];
 // Reflets de l'écharpe de Néri, du givre d'Orin et des étoiles de Lyra.
 const hues=[
   [0x223777,0x513875,0xff8d84,0x611b44,0xd6465b,0xff976f],
   [0x12356c,0x1e556e,0x66ceca,0x103554,0x118bb1,0x80e9db],
   [0x292f86,0x553485,0xe690fa,0x361b61,0x8864e0,0xffabfa]
 ];
 function blend(a,b,f){
   const inv=1-f;
   return (inv*(a>>16)+f*(b>>16))<<16 | (inv*(a>>8&255)+f*(b>>8&255))<<8 | (inv*(a&255)+f*(b&255))|0
 }
 function sheet(ctx,w,h){
   if(typeof document==='undefined')return new ctx.canvas.constructor(w,h);
   const v=document.createElement('canvas');
   v.width=w;v.height=h;return v
 }
 function paint(ctx,H,hero){
   const out=sheet(ctx,W,H);
   const c=out.getContext('2d'),img=c.createImageData(W,H),pix=img.data;
   const [night,dusk,rim,lead,glass,gem]=hues[hero];
   const twinkles=[],lanterns=[];
   let seed=127;
   const roll=n=>floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
   function dot(x,y,col){
     if(x<0||x>=W||y<0||y>=H)return;
     const i=(y*W+x)*4;
     pix[i]=col>>16;pix[i+1]=col>>8&255;pix[i+2]=col&255;pix[i+3]=255
   }
   function block(x,y,w,h,col){
     const u=min(W,x+w),v=min(H,y+h);
     for(let j=max(y,0);j<v;j++)for(let i=max(x,0);i<u;i++)dot(i,j,col)
   }
   function line(x,y,u,v,col){
     const n=max(abs(x-u),abs(y-v),1);
     for(let i=0;i<=n;i++)dot(round(x+(u-x)*i/n),round(y+(v-y)*i/n),col)
   }
   function disk(x,y,r,col){
     for(let i=-r;i<=r;i++){
       const q=round(sqrt(r*r-i*i));
       block(x-q,y+i,q*2+1,1,col)
     }
   }
   // Voie lactée en biais. Les mêmes étoiles restent visibles à chaque visite.
   const horizon=round(H*.74),mx=121,my=round(H*.31);
   const ripples=Array.from({length:W},(_,x)=>(x-M)*.35+sin(x*.07)*3);
   for(let y=0;y<H;y++){
     const offset=y-H*.394+sin(y*.17)*2;
     const a=y/horizon,col=a<.58?blend(0x080c2a,night,a/.58):
       a<.94?blend(night,dusk,(a-.58)/.36):blend(dusk,rim,min(.42,(a-.94)*2.6));
     for(let x=0;x<W;x++){
       const z=abs(ripples[x]+offset);
       const m=max(0,1-z/34);
       let tone=blend(col,0x867ad9,m*m*(.09+roll(7)*.01));
       const d=(x-mx)**2+(y-my)**2;
       if(d<48*48)tone=blend(tone,0x83a5ff,.55*(1-sqrt(d)/48)**2);
       if(roll(105)<1+4*m*m)tone=blend(tone,0xd9eaff,.11+roll(8)*.04);
       dot(x,y,tone)
     }
   }
   for(let i=0;i<80;i++){
     const x=25+roll(310),y=20+roll(horizon-25);
     if((x-mx)**2+(y-my)**2<190)continue;
     const warm=roll(4)===1;
     if(i%3===0&&y>35+abs(x-M)*.35)twinkles.push([x,y,warm]);
     dot(x,y,warm?0xe8a898:0xa7bef8)
   }
   // Croissant à double liseré, traversé par deux filaments.
   for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){
     const d=x*x+y*y,q=(x-5)**2+(y+4)**2;
     if(d<155&&q>122)dot(mx+x,my+y,d>=135||q<144?0xbab9ef:0xffe6c1)
   }
   for(let i=0;i<44;i++){
     const x=roll(W),y=round(horizon*(.66+roll(30)*.01));
     for(let j=0;j<7;j++){
       const u=x+j*4,v=y-floor(j*.52)+roll(3);
       block(u,v,roll(14)+4,1+roll(4),blend(dusk,night,.58));
       if(j%2===0)block(u,v+3,4+roll(7),1,blend(dusk,rim,.15))
     }
   }
   // Trois plans de flèches. Les toits proches ont deux pans et un filet de lune.
   function turret(x,y,b,h,layer){
     const dark=layer===0?blend(dusk,night,.6):layer===1?0x222250:0x100f28;
     const lit=layer===0?blend(dark,rim,.11):layer===1?0x38326a:0x262146;
     const edge=blend(lit,rim,.27);
     block(x-b,y,b*2+1,H,dark);block(x-b,y,b,H,lit);
     block(x-b,y,1,H,edge);
     if(layer){
       for(let j=y+5;j<H;j+=10)for(let k=x-b+2;k<x+b-1;k+=4){
         const q=roll(layer===2?5:7)===0;
         block(k,j,2,4,q?(layer===1?0xc47775:0xfa9b5b):dark);
         if(q&&layer===2)dot(k,j+1,0xffe68d)
       }
       block(x-b-1,y,2*b+3,2,ink);block(x-b-1,y,2*b+2,1,lit);
       block(x-b-1,y+11,2*b+3,1,dark)
     }
     for(let j=0;j<h;j++){
       const r=floor((b+2)*(j/h)**1.43);
       block(x-r,y-h+j,2*r+1,1,dark);
       block(x-r,y-h+j,r,1,j%5===4?dark:lit);
       dot(x-r,y-h+j,edge)
     }
     block(x,y-h-6,1,7,dark);
     if(layer){block(x-2,y-h-4,5,1,dark);dot(x,y-h-6,gold[2])}
   }
   for(let x=0;x<W;x+=6+roll(10))turret(x,horizon+roll(17),3+roll(8),7+roll(23),0);
   for(let x=0;x<W;x+=10+roll(13))turret(x,horizon+23+roll(16),5+roll(8),9+roll(24),1);
   for(const [x,b,h] of [[85,5,28],[100,8,47],[114,5,32],[215,6,36],[255,5,29],[270,8,48],[283,5,26],[300,6,35]])
     turret(x,horizon+24,b,h,1);
   // Grandes lancettes de la cathédrale et enseignes des horlogers.
   function belfry(x,y,h){
     turret(x-13,y+15,4,36,2);turret(x+13,y+15,4,36,2);
     turret(x,y,10,h,2);
     block(x-9,y+2,19,17,0x17142f);
     for(let i=-1;i<=1;i++){
       const u=x+i*5,j=y+4+abs(i)*2;
       block(u-1,j+1,3,y+15-j,0xae4a51);block(u,j,1,y+14-j,0xffb76b);
       block(u-1,j+5,3,1,stone[1]);dot(u,j+2,0xffeead)
     }
     block(x-10,y+17,21,1,stone[3]);block(x-10,y+18,21,1,ink);
     lanterns.push([x,y+9,17])
   }
   belfry(57,horizon+2,54);belfry(232,horizon+4,45);
   belfry(316,horizon-6,62);
   for(let x=1;x<W;x+=14+roll(13))turret(x,H-10+roll(19),10+roll(9),13+roll(32),2);
   // L'ogive se compose de deux arcs elliptiques. Le bronze est serti de verre.
   const spring=min(122,round(H*.42)),R=229,D=(spring-10)/.95;
   const bands=[ink,gold[1],gold[3],gold[1],ink,stone[2],stone[3],stone[1],ink,gold[2],gold[0],ink];
   for(let y=0;y<spring;y++)for(let x=0;x<M;x++){
     const dx=(R+22-x)/R,dy=(spring-y)/D;
     if(dx*dx+dy*dy<1)break;
     const r=sqrt(dx*dx+dy*dy);
     // Distance à la naissance de la courbe, corrigée pour garder le filet régulier.
     const q=floor((r-1)*r/sqrt((dx/R)**2+(dy/D)**2));
     const p=round(Math.atan2(dy,dx)*154);
     let col=stone[1];
     if(q<bands.length)col=bands[q];
     else if(q<24){
       const d=abs(p%17-8)+abs(q-17);
       col=d>8?ink:d===8?gold[1]:d===7?gold[0]:d===6?ink:d>3?lead:d===3?glass:gem
     }else if(q<29)col=[ink,gold[1],gold[2],gold[0],ink][q-24];
     else{
       const d=abs((x+y)%11-5)+abs((x-y+H*11)%11-5);
       col=d<3?stone[2]:d===3?stone[3]:d>8?ink:stone[1]
     }
     if((q===5||q===6)&&p%13<2)col=gold[p%13?1:3];
     dot(x,y,col);dot(W-1-x,y,col)
   }
   // Les chapiteaux et les rosaces sont symétriques, comme dans une gravure.
   for(const s of [-1,1]){
     const at=x=>s<0?x:W-1-x;
     const bar=(x,y,n,h,col)=>block(at(x)- (s>0?n-1:0),y,n,h,col);
     for(let x=0;x<=22;x++)bar(x,spring,1,H,[
       ink,stone[3],stone[2],stone[1],ink,gold[1],gold[0],ink,stone[2],stone[3],stone[2],
       stone[1],stone[1],ink,gold[1],gold[2],ink,stone[1],stone[2],stone[3],gold[1],gold[3],ink][x]);
     for(let y=spring+8;y<H-22;y++){
       const z=abs((y-spring)%22-11);
       bar(11-floor(z/3),y,1+floor(z/3)*2,1,z===10?gold[2]:z===9?ink:z>5?lead:glass)
     }
     for(const y of [spring-6,H-27]){
       for(let i=0;i<11;i++){
         const k=3-abs(5-i);
         bar(0,y+i,24+k,1,[ink,gold[1],gold[3],gold[0],ink,stone[3],stone[1],ink,gold[2],gold[0],ink][i])
       }
       for(let i=3;i<22;i+=4)bar(i,y+5,2,2,gold[2])
     }
     for(let y=-19;y<=19;y++)for(let x=-19;x<=19;x++){
       const r=sqrt(x*x+y*y);
       if(r>=19)continue;
       const theta=Math.atan2(y,x);
       const d=r*abs(sin(theta*4));
       const col=r>=18?ink:r>=17?gold[3]:r>=16?gold[1]:r>=15?ink:
         r>=13?d<4?gold[2]:stone[2]:r<=2?gold[4]:r<=4?gold[1]:
         d<2?ink:d<4?lead:r<=9?gem:glass;
       dot(at(x+21),y+21,col)
     }
     // Lanternes de la corniche.
     for(const x of [30,39,45]){
       const y=H-(x===30?36:x===39?26:21);
       bar(x-2,y,5,H,0x582e37);bar(x-1,y,3,H,0xb35b43);bar(x,y,1,H,0xffb569);
       bar(x-2,y,5,2,0xffcc73);
       disk(at(x),y-4,2,0xff892f);disk(at(x),y-4,1,0xffffca);
       dot(at(x),y-7,0xffce65);lanterns.push([at(x),y-4,12])
     }
   }
   for(let y=0;y<11;y++)block(0,H-11+y,W,1,[ink,gold[3],gold[1],ink,stone[2],stone[1],ink,stone[2],stone[3],stone[2],ink][y]);
   for(let i=2;i<W;i+=9)block(i,H-6,3,2,gold[1]);
   c.putImageData(img,0,0);
   const v=c.createLinearGradient(0,0,0,H);
   v.addColorStop(0,'#09032119');v.addColorStop(.4,'#08072128');
   v.addColorStop(.82,'#05061e60');v.addColorStop(1,'#08052122');
   c.fillStyle=v;c.fillRect(0,0,W,H);
   // Les halos et les deux bancs de brume se déplacent sans recréer de dégradés.
   const halo=sheet(ctx,35,35),lamp=halo.getContext('2d');
   const g=lamp.createRadialGradient(17,17,0,17,17,17);
   g.addColorStop(0,'#ffb554');g.addColorStop(.35,'#ff7b32a6');g.addColorStop(1,'#ff451600');
   lamp.fillStyle=g;lamp.fillRect(0,0,35,35);
   const mist=sheet(ctx,202,45),fog=mist.getContext('2d');
   fog.fillStyle='#'+rim.toString(16);
   for(let i=0;i<32;i++){
     const x=24+roll(148),y=8+roll(22);
     for(let j=0;j<7;j++){
       fog.globalAlpha=.018+roll(7)*.006;
       fog.fillRect(x-18+3*j,y+roll(5)-floor(j*.5),11+roll(16),1+roll(5))
     }
   }
   return {H,hero,out,twinkles,lanterns,halo,mist}
 }
 let cache;
 function draw(c,w,h,t=0,hero=0,still=false){
   if(!(w>0&&h>0))return;
   const H=max(178,min(412,round(W*h/w)));
   if(!cache||cache.H!==H||cache.hero!==hero)cache=paint(c,H,hero);
   const {out,twinkles,lanterns,halo,mist}=cache;
   if(still)t=0;
   c.save();c.imageSmoothingEnabled=false;c.scale(w/W,h/H);
   c.globalAlpha=1;c.drawImage(out,0,0);
   c.globalAlpha=.61+.09*sin(.71*t);
   c.drawImage(mist,round(56+20*sin(.23*t)),round(H*.63));
   c.globalAlpha=.34+.07*sin(.46*t);
   c.drawImage(mist,round(103+21*cos(.17*t)),round(H*.73));
   for(let i=0;i<twinkles.length;i++){
     const [x,y,warm]=twinkles[i];
     const a=.5+.5*sin(i*3.4+t*(1+i%5*.25)),z=a>.95?2:1;
     c.globalAlpha=.74*a;c.fillStyle=warm?'#ffdab8':'#c6f4ff';
     c.fillRect(x-z,y,z*2+1,1);c.fillRect(x,y-z,1,z*2+1)
   }
   for(const [x,y,r] of lanterns){
     c.globalAlpha=.48+.08*sin(4*t+x)+.06*sin(8*t+y);
     c.drawImage(halo,x-r,y-r,2*r+1,2*r+1)
   }
   c.fillStyle='#ffe2bb';
   for(let i=1;i<=21;i++){
     const q=(i*.618+t*.053)%1;
     c.globalAlpha=sin(q*PI)*.58;
     c.fillRect(round(39+i*173%280+7*sin(i+t*.83)),round(H*(.92-q*.37)),1,i%4?1:2)
   }
   const u=(t+3)%7;
   if(u<1){
     const x=round(89+u*172),y=round(47+u*48);
     c.fillStyle='#c9f3ff';
     for(let i=0;i<34;i++){
       c.globalAlpha=sin(u*PI)*.78*(1-i/34)**2;
       c.fillRect(x-i,y-round(i*.28),1,1)
     }
   }
   c.restore()
 }
 return {draw}
})();
