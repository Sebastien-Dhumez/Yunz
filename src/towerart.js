/* La Tour des Échos. Panorama sur une grille de 400 × 144.
   La gravure reste en mémoire. Seuls les reflets des anneaux, les étoiles
   et les étincelles suspendues dans la brume sont repris à chaque image. */
const TowerArt=(()=>{
 'use strict';
 const {sin,cos,abs,min,max,round,floor,sqrt,PI}=Math;
 const W=400,H=144,N=W*H,T=PI*2,C=200,ink=0x100d22;
 const image=new Uint32Array(N),still=new Uint32Array(N);
 const last=new WeakMap(),stars=[],sparks=[];
 let state,nightKey;
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const int=(a,b)=>a+floor((b+1-a)*random());
 const mix=(a,b,f)=>{
   return ((a>>16)*(1-f)+(b>>16)*f)<<16|(((a&65280)*(1-f)+(b&65280)*f)&65280)|
     ((a&255)*(1-f)+(b&255)*f)|0
 };
 function dot(x,y,c,a=1){
   x=round(x);y=round(y);
   if(x<0||x>=W||y<0||y>=H)return;
   const i=y*W+x;
   image[i]=a===1?c:mix(image[i],c,a)
 }
 function box(x,y,w,h,c,a=1){
   const l=max(0,round(x)),r=min(W,round(x+w)),b=min(H,round(y+h));
   if(l>=r)return;
   for(let j=max(0,round(y));j<b;j++){
     let i=j*W+l,end=j*W+r;
     if(a===1){while(i<end)image[i++]=c}
     else while(i<end){image[i]=mix(image[i],c,a);i++}
   }
 }
 function line(x1,y1,x2,y2,c,a=1){
   const n=max(1,round(max(abs(x1-x2),abs(y1-y2))));
   for(let i=0;i<=n;i++)dot(x1+i*(x2-x1)/n,y1+i*(y2-y1)/n,c,a)
 }
 function disc(x,y,w,h,c,a=1){
   h=round(h);
   for(let i=-h;i<=h;i++){
     let r=round(w*sqrt(1-(i/(h+.26))**2));box(x-r,y+i,2*r+1,1,c,a)
   }
 }
 function glow(x,y,w,h,c,a){
   for(let j=max(0,floor(y-h));j<=min(H-1,y+h);j++){
     const v=1-((j-y)/h)**2;
     for(let i=max(0,floor(x-w));i<=min(W-1,x+w);i++){
       const q=v-((i-x)/w)**2;
       if(q>0)dot(i,j,c,a*q*q)
     }
   }
 }
 function gleam(x,y,l,c,k){
   glow(x,y,l*2,l*2,c,.42*k);
   for(let j=1;j<=l;j++){
     const a=(1-j/(l+1))*k;
     dot(x,y-j,c,a);dot(x,y+j,c,a);
     if(j<l){dot(x-j,y,c,a);dot(x+j,y,c,a)}
   }
   dot(x,y,0xffffff,k)
 }
 // Disque de la lune et mers lunaires, légèrement colorées dans sa pénombre.
 function firmament(n){
   const dusk=[0x7534c0,0x244fc8,0xc53389,0xcc3c44,0x1e6fa9][n];
   for(let y=0;y<H;y++){
     const f=floor(y*.7)/74;
     box(0,y,W,1,f<.6?mix(0x0b0c2e,dusk,f):mix(mix(0x0b0c2e,dusk,.6),0xf3a5cc,min(1,(f-.6)*2.5)))
   }
   const x=210,y=52;
   glow(x,y,169,112,0xa680ff,.5);
   glow(x,y,128,80,[0xffbbdc,0x67d9ff,0xfc85e9,0xff7967,0x58ede7][n],.5);
   glow(x,y,69,67,0xffdfb1,.88);
   stars.length=0;
   for(let i=0;i<330;i++){
     const u=int(0,W-1),v=int(0,77);
     if((u-x)**2+(v-y)**2<48**2)continue;
     dot(u,v,0xfff9ff,.27+random()*.73);
     if(i<24)stars.push([u,v,random()*T,int(2,4)])
   }
   disc(x,y,43,43,0xffd9ab,.5);disc(x,y,42,42,0xfff8d1);
   disc(x,y,41,41,0xffe6aa);disc(x-3,y-2,39,39,0xfff5cc);
   for(let i=0;i<105;i++){
     const a=random()*T,u=x+cos(a)*int(13,36),v=y+sin(a)*int(18,36);
     if((u-x)**2+(v-y)**2>37**2)continue;
     const r=int(1,5);
     disc(u,v,r,r,0xf5c38c,.17);disc(u-r*.5,v+1,r,r*.65,0xffedb5,.25)
   }
   glow(x-14,y-10,32,31,0xffffee,.66);
 }
 // Les volutes se superposent par petites masses éclairées du côté de la lune.
 function clouds(x,y,w,h,color,light){
   const s=x<C?1:-1;
   let lumps=[[x,y,w,h*.4]];
   for(let i=0;i<16;i++){
     let d=random()*2-1;
     const r=(1-.48*abs(d))*(.32+.52*random());
     lumps.push([x+d*w*.91,y-random()*h*.66,r*w*.48,r*h]);
   }
   for(let [u,v,a,b] of lumps)disc(u+s*2,v-1,a,b,light,.7);
   for(let [u,v,a,b] of lumps)disc(u,v,a,b,mix(color,light,.37));
   for(let [u,v,a,b] of lumps)disc(u-s*3,v+2,a,b,color);
   for(let i=0;i<24;i++){
     const u=x+w*(2*random()-1),v=y+int(-h*.2,h*.85);
     disc(u,v,int(2,w*.46),int(0,1),random()<.7?color:light,.16)
   }
 }
 function skyline(){
   for(let s of [-1,1]){
     const x=d=>C+s*d;
     clouds(x(130),39+(s+1)*5,57,9,0x593e99,0xcb99e7);
     clouds(x(191),29,63,18,0x242558,0x927cdb);
     clouds(x(120),72,87,9,0xbc75c4,0xffcfcc);
     clouds(x(68),69+s*6,39,6,0xe29fd7,0xffe2ce);
     clouds(x(160),67,80,17,0x564099,0xe6b3f8);
     clouds(x(185),57+s*6,56,19,0x352c74,0xab7ad7);
     for(let i=0;i<39;i++){
       const a=x(int(51,195)),y=int(41,81),l=int(2,34);
       box(a-l/2,y,l,1,0xffc7ea,random()*.31)
     }
   }
   // Les contreforts du massif et les clochers de la ville en contrebas.
   for(let i=0;i<3;i++){
     const c=[0x825cbb,0x513795,0x2c285d][i],d=[0xfee3eb,0xb698e7,0x937cc3][i];
     let z=0;
     for(let x=0;x<W;x++){
       z=z*.75+int(-2,2);
       let y=round(99-abs(C-x)*.15+13*i-abs(sin(x*.07+i*4))*6-sin(x*.029-i*5)*9+z);
       box(x,y,1,H-y,c);
       if(random()<.56)box(x,y,1,int(1,4),d,.27);
       if(i&&random()<.15){
         const h=int(6,23),r=int(1,4);
         box(x-r,y-h,2*r+1,h,c);
         for(let j=0;j<=r;j++)box(x-j,y-h+3*(j-r),2*j+1,4,c);
         for(let j=0;j<4;j++)dot(x+int(-r+1,r-1),y-int(1,h-2),0xffbd8b,.85)
       }
     }
     if(i===1){
       const seed=state;
       // Les faîtes ébréchés du palais et les fenêtres de la vieille ville.
       for(const [x,y,r] of [[85,68,4],[101,72,5],[108,76,3],[120,82,2],[283,73,4],[301,63,5],[307,58,3],[311,67,4],[318,73,2]]){
         box(x-r,y,r*2+1,H-y,c);
         for(let j=0;j<=r;j++)box(x-j,y-((r-j)*3),1+j*2,4,c);
         box(x,y-r*3-4,1,6,c);dot(x,y-r*3-4,0xffdca3);
         box(x-r-1,y,2*r+3,1,c);
         for(let j=2-r;j<r;j+=2){
           box(x+j,y+3,1,4,0xffc692,.8);
           for(let k=0;k<4;k++)box(x+j,y+10+k*4,1,2,0xffbd9b,random())
         }
       }
       state=seed
     }
     glow(200,111+i*13,235,29,0xcf8eed,.77)
   }
 }
 function fir(x,y,h,c,d){
   box(x,y-h,1,h,c);
   for(let i=2;i<h;i++){
     const w=round(i*.22*(.3+random()*.7));
     line(x,y-h+i,x+w,y-h+i+3,c);
     line(x,y-h+i,x-w,y-h+i+3,c);
     if(i%3===0)dot(x+(x<C?w:-w),y-h+i+2,d,.68)
   }
 }
 function cliffs(s){
   const x=i=>s>0?W-1-i:i;
   for(let j=0;j<2;j++){
     const col=j?0x110e27:0x19183d, b=j?101:130;
     let y=0;
     for(let i=0;i<b;i++){
       if(i%6===0)y=round(81+28*j+i*.325+sin(i*.086+3*s)*4+int(-5,5));
       const v=y+int(-1,1);
       box(x(i),v,1,H-v,col);
       if(i%3===0)box(x(i),v,1,int(3,14),0x6a489d,.32);
       if(i%8===1)fir(x(i),v+2,int(8,31),col,0x755bb7);
       if(random()<.9)box(x(i),v,1,2,j?0x634386:0x9565b8,.61)
     }
   }
 }
 // Silhouettes des hêtres de Vesper, au premier plan.
 function canopy(s){
   const x=i=>s>0?W-1-i:i;
   const shade=0x100d26,color=0x2d1f4d;
   for(let i=0;i<60;i++){
     let y=round((61-i)**1.17/5)-2;
     box(x(i),0,1,y,shade);
     if(i%4===0){
       let j=int(1,13);
       for(let k=0;k<j;k++){
         dot(x(i),y+k,shade);
         if(random()<.8)box(x(i-1),y+k,2,1,k>j*.75?0x5d3882:color);
         if(random()<.8)dot(x(i+1),y+k+1,k%3?0x59478c:shade)
       }
     }
     if(i%3===0){
       for(let j=0;j<7;j++){
         const u=x(i+int(-6,6)),v=y+int(-3,4);
         disc(u,v,int(2,5),int(1,2),j%4?color:shade);
         dot(u+int(-1,1),v+1,0x9660bd,.65)
       }
     }
   }
 }
 // Toitures fuselées, fleurons, vitraux et corniches de l'abbatiale.
 const gold=0xcb8650,honey=0xffdb80,shadow=0x211c42,light=0x7874a3;
 function roof(x,y,r,h,lantern){
   box(x,y-h-5,1,8,ink);box(x-1,y-h-2,3,1,gold);dot(x,y-h-5,honey);
   for(let j=0;j<h;j++){
     const a=floor(((j+1)/h)**1.48*r);
     box(x-a,y-h+j,2*a+1,1,ink);
     if(a>0){
       box(x-a+1,y-h+j,a,1,j%3===0?0x282653:0x474079);
       dot(x-a,y-h+j,light);dot(x+round(a*.38),y-h+j,0x554580)
     }
   }
   box(x-r,y,r*2+1,2,ink);box(x-r,y,r*2+1,1,gold);
   if(lantern)gleam(x,y-h-5,4,0xffe990,1)
 }
 function column(x,y,r,h){
   box(x-r,y,r*2+1,h,ink);box(x-r+1,y,2*r-1,h,shadow);
   box(x-r+1,y,r,h,0x393259);box(x-r+1,y,1,h,light);box(x+r-1,y,1,h,0x4a4572);
   for(let i=0;i<r*h*.23;i++){
     let a=int(-r+1,r-2);
     box(x+a,y+int(0,h-1),min(r-a,int(1,4)),1,random()<.5?ink:0xb793d0,.27)
   }
 }
 function pane(x,y,h,r=1){
   for(let j=-r-1;j<=r+1;j++){
     let v=y+abs(j)*2;
     box(x+j,v,1,h-(v-y)+1,ink);
     if(abs(j)<=r){
       box(x+j,v+1,1,h-(v-y)-1,0xff892f);
       box(x+j,v+2,1,max(1,h-(v-y)-4),honey)
     }
   }
   if(r>1)box(x,y+3,1,h-3,0x873828);
   if(h>8)box(x-r,y+h-4,2*r+1,1,0x9d462d);
   if(r>1)box(x-r+1,y+2,1,h-7,0xfff9a4);
   glow(x,y+h*.6,r*3+3,h,0xff8224,.35)
 }
 function ledge(x,y,r){
   box(x-r,y,2*r+1,5,ink);
   box(x-r+1,y+1,r*2-1,1,gold);box(x-r,y,r*2+1,1,0xa890a8);
   box(x-r+1,y+3,2*r-1,1,0x4e3b61);
   for(let i=-r+1;i<r;i+=4){dot(x+i,y,honey);box(x+i,y+2,1,3,ink)}
 }
 function belfry(x,y,r,h,spire){
   column(x,y,r,h);roof(x,y,r+2,spire);
   pane(x,y+3,min(9,h-3),r>=4?1:0);
   if(h>17){ledge(x,y+14,r+1);pane(x,y+19,min(8,h-19),0)}
 }
 function tower(){
   // Le beffroi et sa flèche.
   column(C,37,11,32);
   roof(C,38,14,26,true);
   for(let s of [-1,1]){
     belfry(C+s*12,43,3,23,15);
     belfry(C+s*24,76,5,39,21);
     belfry(C+s*34,96,4,28,17)
   }
   for(let s of [-1,1]){
     box(C+s*5,25,1,10,ink);
     box(C+s*5,27,1,2,gold);
     line(C+s*5,31,C+s*10,37,gold);
     line(C+s*5,31,C,37,0x876f87);
     dot(C+s*5,24,honey);
   }
   for(let x of [-6,0,6])pane(C+x,41,11,1);
   ledge(C,54,13);
   column(C,60,17,55);ledge(C,58,18);
   for(let s of [-1,1]){
     belfry(C+s*16,55,4,56,17);
     line(C+s*12,65,C,54,ink);
     line(C+s*12,66,C,55,gold)
   }
   for(let i=-1;i<=1;i++)pane(C+i*8,64+abs(i)*4,21-abs(i)*4,2);
   for(let i of [-12,-4,4,12]){
     box(C+i-1,66,2,21,ink);box(C+i-1,66,1,19,light)
   }
   for(let j=-1;j<=1;j++){
     let x=C+8*j,y=69+abs(j)*4;
     box(x-1,y-1,3,3,0x7d423f);dot(x,y,0xfff3a2);
   }
   ledge(C,87,18);
   // Portail flanqué de tourelles et de pinacles.
   column(C,92,26,47);
   for(let i of [-1,1]){
     belfry(C+i*23,100,6,38,17);belfry(C+i*32,111,5,27,15);
     pane(C+i*13,98,15,1);
     box(C+i*9,99,1,23,light);
     ledge(C+i*23,128,7)
   }
   for(let j=-8;j<=8;j++){
     let y=94+abs(j)+round(j*j*.043);
     let c=[0x8beaff,0x62deff,0x54d9fb,0x286be0,0x1f3997,ink,gold,ink,light][abs(j)];
     box(C+j,y,1,31,c)
   }
   glow(C,113,13,19,0x40f5ff,.53);
   box(C-36,123,73,25,ink);ledge(C,122,38);
   for(let i of [-1,1]){
     for(let j=0;j<3;j++){
       const x=C+i*(13+j*8);
       box(x-2,127,5,17,shadow);box(x-2,127,1,14,0x554870);
       dot(x,128,gold)
     }
     for(const j of [0,1]){
       let x=C+i*(12+10*j),y=121+13*j;
       box(x-2,y,5,8,ink);box(x-1,y,1,7,light);ledge(x,y-2,3);
       box(x-1,y-5,3,3,0xf9753a);box(x,y-6,1,4,honey);dot(x,y-6,0xffffff);
       glow(x,y-4,9,10,0xff8034,.56)
     }
   }
   for(let j=0;j<11;j++){
     let w=6+round(j*1.35);
     box(C-w,122+j*2,w*2+1,2,shadow);box(C-w,122+j*2,w*2+1,1,0x8777ad);
     box(C+int(-w,1),122+j*2,int(2,w),1,0xb8ffff,.5)
   }
 }
 function bridge(){
   for(let s of [-1,1]){
     for(let i=21;i<=163;i++){
       const x=C+s*i,y=106+round(i*.045),d=(i+11)%31-15;
       const h=7+round(20*(abs(d)/12)**3);
       box(x,y,1,h,0x1a1832);dot(x,y,0x9982a4);dot(x,y+3,0x4c4471);
       dot(x,y+h-2,0x806794);
       if(abs(d)>12){box(x,y,1,40,0x161125);dot(x,y,0xb98c8d)}
       if(i%5===1)box(x,y-2,2,2,0x302440)
     }
     for(let j=0;j<4;j++){
       const x=C+s*(51+31*j),y=108+round(j*1.5);
       box(x-1,y-7,3,7,ink);dot(x,y-8,honey);
       glow(x,y-7,6,7,0xff842e,.55)
     }
   }
 }
 // Deux ellipses, chacune occultée à mi-course par la maçonnerie.
 const rings=[[39,56,6,-.19],[66,89,10,.12]];
 function orbit(y,rx,ry,tilt,a){
   const u=rx*cos(a);
   return [C+u,y+u*tilt+ry*sin(a)]
 }
 function halo(back){
   for(let [r,y,h,m] of rings){
     const n=round(r*PI*1.4);
     for(let i=0;i<=n;i++){
       const a=PI*(i/n+(back?1:0));
       const [x,v]=orbit(y,r,h,m,a);
       glow(x,v,5,5,0x00f8e9,.087)
     }
     for(let i=0;i<=n;i++){
       const a=PI*(i/n+(back?1:0));
       const [x,v]=orbit(y,r,h,m,a);
       if((i%13)<9)dot(x,v+3,0x32dee5,.88);
       if(i%13===3)box(x,v+1,1,2,0x86fff9,.77);
       dot(x,v+1,0x0ccdcf);dot(x,v,back?0x77f6fa:0xcbfff2)
     }
   }
 }
 function engrave(n){
   nightKey=n;state=9045;
   firmament(n);skyline();bridge();halo(true);tower();halo(false);
   for(let s of [-1,1])cliffs(s);
   for(let s of [-1,1])canopy(s);
   sparks.length=0;
   for(let i=0;i<58;i++)sparks.push([int(4,396),random(),int(1,4),random()*T]);
   still.set(image)
 }
 function lightUp(t){
   image.set(still);
   for(let [x,y,a,l] of stars)gleam(x,y,l,0xb6f8ff,.49+.48*sin(a+t*1.9));
   for(let [r,y,h,m] of rings){
     for(let i=0;i<9;i++){
       const a=(T*i/9+t*.48*(m>0?1:-1))%T;
       const [x,v]=orbit(y,r,h,m,a);
       if(sin(a)<0&&abs(x-C)<(r>40?30:19))continue;
       if(i%3===0)gleam(x,v,5,0x85ffff,1);
       else {glow(x,v,4,4,0x52ffff,.55);dot(x,v,0xffffff)}
     }
   }
   for(let [x,q,h,a] of sparks){
     const f=(t*h*.019+q)%1,u=x+5*cos(a+5*f),v=145-54*f;
     const k=sin(f*PI)*(.77+.21*cos(t+a)),c=h>1?0xffbc53:0x45fffe;
     if(h===3)glow(u,v,4,4,c,k*.45);
     dot(u,v,c,k);dot(u,v+1,c,k*.42)
   }
   // Trois corbeaux suivent le même courant d’air, loin des fenêtres.
   for(let i=0;i<3;i++){
     const a=t*.22+.15*i,x=round(256+13*cos(a)+6*i),y=round(33+6*sin(2*a)+(i===1?4:-i));
     const flap=round(sin(t*7-i)*1.3);
     dot(x,y,ink);
     for(const s of [-1,1]){
       dot(x+s,y-1,ink);dot(x+2*s,y-1+flap,ink);
       if(i===1)dot(x+3*s,y-1+flap,ink)
     }
   }
   glow(C,114,10,16,0xcdfffc,.28+.16*sin(t*2.7));
   gleam(C,7,4,0xffdc91,.53+.4*sin(3*t));
 }
 function draw(canvas,t=0,reduced=false,night=0){
   const n=abs(night|0)%5,frame=reduced?0:floor(t*18);
   let memo=last.get(canvas);
   if(!memo||canvas.width!==W||canvas.height!==H){
     if(canvas.width!==W)canvas.width=W;
     if(canvas.height!==H)canvas.height=H;
     const c=canvas.getContext('2d');
     memo={c,pixels:c.createImageData(W,H)};
     last.set(canvas,memo)
   }
   if(memo.frame===frame&&memo.night===n)return;
   if(n!==nightKey)engrave(n);
   lightUp(frame/18);
   const p=memo.pixels.data;
   for(let i=0,j=0;i<N;i++){
     const u=image[i];
     p[j++]=u>>16;p[j++]=u>>8&255;p[j++]=u&255;p[j++]=255
   }
   memo.c.putImageData(memo.pixels,0,0);
   memo.frame=frame;memo.night=n
 }
 return {draw}
})();
