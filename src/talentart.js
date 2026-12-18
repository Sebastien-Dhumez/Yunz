/* Vesper · sceaux des constellations. Les facettes, filets d'or et flammes
   sont tracés à la résolution de l'icône. Aucun texte dans les images. */
const TalentArt=(()=>{
 const {cos,sin,round,PI,abs,max,hypot}=Math;
 const ink=0x100c20,white=0xfffef3;
 const gold=[0x5d2435,0xa34b2c,0xe68b30,0xffbf39,0xffe883,0xfff9c2];
 const sea=[0x142454,0x1b4682,0x078197,0x12cdbf,0x70ffe9,0xc0fffd];
 const violet=[0x321f61,0x6234a7,0x9550de,0xc97bff,0xf6bdff,0xffe8fd];
 const glints=[
  [0x691b43,0xb02144,0xff4131,0xff851f,0xffcf48,0xfff89e],
  [0x233272,0x2559b1,0x279aea,0x6ae2ff,0xa2f9ff,0xe0ffff],
  [0x512594,0x8c38b8,0xd956bb,0xff91d5,0xffddbe,0xfff7f4]
 ];
 const cache=new Map();
 function paint(c,hero,i,n){
   const image=c.createImageData(n,n),color=glints[hero],pixels=new Uint32Array(n*n);
   function dot(x,y,k){
     x=round(x);y=round(y);
     if(x>=0&&y>=0&&x<n&&y<n)pixels[y*n+x]=k
   }
   function line(k,x,y,u,v,r=0){
     const count=max(1,abs(u-x),abs(v-y));
     for(let j=0;j<=count;j++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)
       dot(x+dx+(u-x)*j/count,y+dy+(v-y)*j/count,k)
   }
   function poly(k,...p){
     const ends=[];
     for(let j=0;j<p.length;j+=2){
       const x=p[j],y=p[j+1],u=p[(j+2)%p.length],v=p[(j+3)%p.length];
       line(k,x,y,u,v);
       for(let a=Math.min(y,v);a<max(y,v);a++)(ends[a]??=[]).push(x+(u-x)*(a-y)/(v-y))
     }
     ends.forEach((xs,y)=>{
       xs.sort((a,b)=>a-b);
       for(let j=0;j<xs.length;j+=2)line(k,round(xs[j]),y,round(xs[j+1]),y)
     })
   }
   function disc(x,y,r,k){
     for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(hypot(a,b)<r+.35)dot(x+a,y+b,k)
   }
   function flare(x,y,p=gold,r=3){
     line(p[3],x-r+1,y,x+r-1,y);line(p[4],x,y-r,x,y+r);
     if(r>3)disc(x,y,2,p[5]);disc(x,y,1,white)
   }
   function gem(x,y,r,p){
     poly(ink,x-r-1,y,x,y-r-1,x+r+1,y,x,y+r+1);
     poly(p[2],x-r,y,x,y-r,x+r,y,x,y+r);
     poly(p[4],x-r,y,x,y-r,x,y+r);
     poly(p[1],x,y+r,x,y,x+r,y);
     disc(x,y,round(r*.42),p[3]);disc(x-1,y-1,1,white)
   }
   function star(x,y,r,p){
     for(let j=0;j<8;j++){
       const a=j*PI/4,span=j%2?r*.62:r;
       const X=round(x+cos(a)*span),Y=round(y+sin(a)*span);
       for(const side of [-1,1]){
         const b=a+side*PI/8;
         const u=round(x+cos(b)*r*.44),v=round(y+sin(b)*r*.44);
         poly(p[[[2,4],[4,2],[3,1],[4,2],[5,3],[4,2],[3,5],[2,4]][j][side>0?1:0]],X,Y,u,v,x,y)
       }
     }
     gem(x,y,round(r*.39),p);flare(x,y,p,round(r*.3))
   }
   function sword(){
     if(hero===2){
       // Queue fourchue de la comète, puis étoile à huit rayons.
       poly(color[1],4,42,12,24,11,30,22,10,19,21,32,14,39,23,29,33,12,42,17,35);
       poly(color[2],5,42,29,13,35,23,21,35,22,31);
       poly(gold[3],5,42,24,16,30,23,14,37,18,31);
       line(gold[5],9,38,25,20,1);
       star(29,18,16,gold);
       flare(12,13,color);flare(33,36,color);return
     }
     if(hero===0){
       poly(color[1],10,26,10,17,14,21,13,9,21,16,23,8,35,6,40,9,40,18,32,30,28,30,25,37);
       poly(color[2],12,25,14,23,15,14,20,19,23,17,25,10,36,6,37,21,26,33);
       poly(color[4],15,25,17,20,21,22,24,18,27,11,33,10,26,29,25,32)
     }else{
       for(const [x,y,a,b] of [[15,29,11,15],[22,20,20,6],[24,32,37,30],[31,22,43,17]]){
         poly(color[2],x-4,y,a,b,x+4,y,x,y+3);
         poly(color[4],x-4,y,a,b,x,y);line(white,a,b,x-1,y-3)
       }
     }
     poly(ink,10,27,31,6,42,4,40,15,19,36);
     poly(color[1],12,27,32,7,41,5,39,14,19,34);
     poly(color[5],12,27,32,7,41,5,15,30);
     poly(color[3],15,30,41,5,37,14,18,33);
     line(white,15,25,31,9,1);
     line(gold[0],6,40,15,31,2);line(gold[3],6,39,14,31);
     for(const a of [9,12])line(gold[2],a-1,44-a,a+2,47-a);
     gem(7,39,4,gold);
     poly(ink,4,23,7,20,25,38,22,42,18,36,12,34,10,28);
     poly(gold[2],5,22,11,23,23,35,24,41,17,34,12,33,11,28);
     line(gold[5],7,22,23,38,1);line(gold[3],10,27,20,37);
     gem(15,31,6,gold);gem(15,31,4,color);
     flare(31,11,color,5);flare(37,34,gold,2)
   }
   function speed(){
     for(let j=0;j<3;j++){
       const x=6+j*3,y=13+j*9;
       line(gold[2],x,y,22,y,1);line(gold[5],x,y-1,23,y-1)
     }
     poly(color[1],22,5,39,5,26,20,43,18,13,43,20,26,9,27);
     poly(gold[3],23,6,37,6,24,21,39,19,15,40,22,25,11,26);
     poly(gold[5],23,6,35,6,19,22,12,25);
     poly(color[3],19,22,33,11,24,21,36,20,19,31,23,23);
     line(white,23,7,14,23);line(white,20,22,34,21);
     flare(34,31,color,4);flare(12,6,color,2)
   }
   function triple(){
     for(let j=0;j<3;j++){
       const x=4+j*9,y=37+(j===1?6:-1),u=24+j*9,v=j===1?4:11;
       poly(color[1],x,y,x+1,y-10,u-10,v+4,u,v,u-2,v+9,x+8,y-6);
       poly(gold[3],x,y,x+3,y-12,u-9,v+6,u,v,u-7,v+13);
       poly(gold[5],x,y,x+6,y-15,u-2,v+2,u-9,v+13)
     }
     star(32,18,10,gold);flare(13,11,color,3);flare(33,36,color,3)
   }
   function dash(){
     // Un soulier ailé dont les plumes prennent la couleur du héros.
     poly(sea[1],11,13,28,6,32,16,29,26,40,27,44,32,44,37,16,40,14,34,19,25);
     poly(sea[2],12,13,28,7,31,16,27,26,36,28,42,31,38,33,26,30,21,33);
     poly(sea[4],12,14,28,7,29,11,14,18);
     line(gold[4],15,18,29,12,1);line(gold[0],15,20,30,14);
     poly(sea[3],21,24,29,19,26,27,32,29,26,31,19,29);
     poly(sea[4],32,30,37,28,42,30,44,34,35,33);
     line(white,36,29,40,30);
     line(gold[2],16,38,43,36,1);line(gold[5],17,37,43,35);
     for(let a=0;a<3;a++){
       const x=4+a*2,y=15+a*8;
       poly(color[1],x,y,21,24+a*3,21,30+a,x+3,y+5);
       poly(color[4],x,y,19,24+a*3,11,y+4);line(white,x,y,15,21+a*4)
     }
     gem(21,27,5,gold);gem(21,27,3,sea);flare(37,17,sea,4)
   }
   function ghost(x,y,rear){
     const p=rear?[0x12244c,0x263164,0x225788,0x2084a1,0x3dcdd5,0xacfff2]:sea;
     poly(ink,x-12,y+4,x-9,y-7,x+2,y-14,x+11,y-6,x+12,y+1,x+10,y+11,x+4,y+12,x+1,y+16,x-8,y+13,x-13,y+15);
     poly(p[2],x-11,y+3,x-8,y-7,x+2,y-13,x+10,y-6,x+11,y,x+9,y+10,x+3,y+11,x,y+15,x-6,y+11,x-12,y+14,x-9,y+7);
     poly(p[4],x-10,y+1,x-5,y-7,x+2,y-13,x+9,y-6,x+3,y-9,x-3,y-5);
     poly(p[0],x-6,y,x+3,y-7,x+9,y-3,x+9,y+6,x+4,y+10,x-3,y+6);
     line(p[5],x-6,y,x+2,y-7);line(p[4],x+3,y-7,x+9,y-3);
     line(p[3],x-3,y+1,x,y+2,1);line(p[3],x+6,y+2,x+7,y+1,1);
     line(white,x-3,y,x,y+1);line(white,x+6,y+1,x+7,y);
     poly(p[3],x-10,y+3,x-6,y+7,x+2,y+11,x+8,y+9,x+2,y+13,x-7,y+9);
     line(p[5],x-9,y+6,x+1,y+11);
     if(rear)return;
     // Néri porte une écharpe, Orin un diadème et Lyra un chapeau.
     if(hero===0){
       poly(color[1],x-13,y+9,x-12,y+4,x+2,y+8,x+9,y+5,x+10,y+9,x+2,y+13);
       line(color[3],x-11,y+6,x+2,y+9,1);line(color[4],x+2,y+10,x+9,y+6)
     }else if(hero===1){
       poly(gold[1],x-10,y-11,x+1,y-7,x+9,y-11,x+6,y-5,x+1,y-3,x-7,y-5);
       line(gold[5],x-10,y-11,x+1,y-6);line(gold[4],x+1,y-6,x+9,y-11);
       gem(x+2,y-7,3,color)
     }else{
       poly(violet[1],x-13,y-5,x-8,y-9,x-2,y-18,x+2,y-15,x+7,y-9,x+11,y-6);
       poly(violet[3],x-9,y-6,x-3,y-17,x+1,y-10);
       line(violet[4],x-12,y-5,x+10,y-7,1);gem(x+1,y-7,3,gold)
     }
   }
   function echoes(){
     if(i===5)ghost(16,18,true);
     else{
       for(let j=0;j<3;j++)line(sea[j+1],4,14+j*8,23,19+j*5,1);
       flare(10,31,sea,3);flare(37,12,sea,3)
     }
     ghost(i===5?30:26,i===5?27:24,false);
     flare(i===5?11:16,i===5?37:11,sea,4)
   }
   function spell(){
     for(let j=0;j<6;j++){
       const a=j*Math.PI/3;
       const p=(r,t)=>[round(23+r*cos(a+t)),round(23+r*sin(a+t))];
       poly(violet[1],...p(20,0),...p(12,-.4),...p(6,-.6),...p(14,.35));
       poly(violet[3],...p(20,0),...p(9,-.6),...p(11,0));
       line(violet[5],...p(20,0),...p(12,-.28))
     }
     disc(23,23,12,violet[0]);disc(23,23,11,violet[3]);disc(23,23,9,color[1]);
     disc(21,21,7,color[3]);disc(19,19,4,color[5]);flare(18,18,violet,5);
     line(violet[4],23,33,31,29);flare(38,11,color,3);flare(9,36,color,3)
   }
   function hourglass(){
     for(let j=0;j<2;j++){
       for(let a=0;a<93;a++){
         const t=(a*1.5+17)*PI/180+j*PI;
         for(let r=17;r<21;r++)dot(23+r*cos(t),23+r*sin(t),violet[r-16])
       }
     }
     poly(violet[2],2,20,13,22,5,30);poly(violet[2],44,26,33,24,41,16);
     poly(violet[5],2,20,8,21,5,29);poly(violet[5],44,26,38,25,41,17);
     for(const side of [-1,1]){
       const y=23+side*10;
       poly(violet[1],14,y,32,y,31,y-side*4,24,23,22,23,15,y-side*4);
       poly(violet[5],15,y,31,y,30,y-side*4,23,23,16,y-side*4);
       poly(color[2],17,y,29,y,28,y-side*4,23,23,18,y-side*4);
       line(gold[1],13,y+2*side,33,y+2*side,1);
       line(gold[4],13,y+2*side-1,33,y+2*side-1);
       line(white,15,y+2*side-1,19,y+2*side-1);
     }
     poly(gold[4],18,16,28,16,23,22);line(white,23,21,23,32);
     poly(gold[3],17,33,23,29,29,33);line(gold[5],18,33,23,30)
   }
   function heal(){
     for(const s of [-1,1])for(let j=0;j<3;j++){
        const x=23+s*(21-2*j),y=8+j*8;
        poly(violet[1],x,y,x-s*14,y+6,x-s*14,y+15,x-s*3,y+7);
        poly(violet[3],x,y,x-s*14,y+6,x-s*14,y+12,x-s*2,y+5);
        line(violet[5],x,y,x-s*12,y+6,1)
     }
     for(const [r,p] of [[9,ink],[8,violet[4]],[6,color[1]],[5,color[2]]]){
       for(const x of [17,29])disc(x,22,r,p);
       poly(p,17-r,24,29+r,24,23,33+r)
     }
     line(color[4],12,22,16,18,1);line(color[4],29,18,33,21);
     line(color[0],23,20,23,32,2);line(color[0],17,26,29,26,2);
     line(white,23,19,23,31,1);line(white,17,25,29,25,1);flare(23,9,gold,4)
   }
   if(i===9)star(15,15,14,gold);
   else [sword,speed,triple,dash,echoes,echoes,spell,hourglass,heal][i]();
   // Chaque forme reçoit un liseré sombre d'un pixel, même sur fond clair.
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const a=y*n+x;
     const k=pixels[a]||((pixels[a-1]||pixels[a+1]||pixels[a-n]||pixels[a+n])?ink:0);
     if(!k)continue;
     image.data.set([k>>16,k>>8&255,k&255,255],4*a)
   }
   return image
 }
 function draw(c,hero,i,size){
   const key=hero*10+i;
   if(!cache.has(key))cache.set(key,paint(c,hero,i,size));
   c.putImageData(cache.get(key),0,0)
 }
 return {icon:(c,hero,i)=>draw(c,hero,i,48),star:c=>draw(c,0,9,32)}
})();
