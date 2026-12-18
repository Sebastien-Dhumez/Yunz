/* Le cadran de Vesper. Deux calques fixes (ville répétable et toit), trois
   petites roues et deux aiguilles. Tout est dessiné en pixels du monde. */
const BelfryGround=(()=>{
 const {PI,round,floor,abs,max,min,sin,cos,sqrt,atan2}=Math,T=2*PI;
 const ink=0x100e23,gold=0xc59359,pale=0xffdaa1,bronze=0x704838;
 const mix=(a,b,t)=>(((a>>16)*(1-t)+(b>>16)*t)<<16)|
   ((((a>>8)&255)*(1-t)+((b>>8)&255)*t)<<8)|(((a&255)*(1-t)+(b&255)*t)|0);
 let cache;
 function canvas(ctx,w,h){
   const tile=typeof document==='undefined'?new ctx.canvas.constructor(w,h):document.createElement('canvas');
   tile.width=w;tile.height=h;
   return tile
 }
 // Les décors ont leur propre graine. Les bords de la ville se rejoignent.
 function sheet(ctx,w,h,paint,repeat=false){
   const tile=canvas(ctx,w,h);
   const c=tile.getContext('2d'),img=c.createImageData(w,h),pixels=new Uint32Array(w*h);
   let seed=64;
   function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return floor(seed*n/4294967296)}
   function dot(x,y,col,a=1){
     x=round(x)+w/2;y=round(y)+h/2;
     if(repeat){x=(x+w)%w;y=(y+h)%h}
     else if(x<0||y<0||x>=w||y>=h)return;
     const i=x+y*w;
     pixels[i]=0x1000000|(a===1?col:mix(pixels[i]&0xffffff,col,a))
   }
   function box(x,y,W,H,col,a=1){
     for(let j=0;j<H;j++)for(let i=0;i<W;i++)dot(x+i,y+j,col,a)
   }
   function line(x,y,u,v,col,a=1){
     const n=max(1,round(max(abs(x-u),abs(y-v))));
     for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,col,a)
   }
   function disk(x,y,r,col,a=1){
     for(let j=-r;j<=r;j++){
       const d=floor(sqrt(r*r-j*j));box(x-d,y+j,2*d+1,1,col,a)
     }
   }
   function glow(x,y,r,col,a){
     for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
       const f=1-(i*i+j*j)/(r*r);
       if(f>0)dot(x+i,y+j,col,f*f*a)
     }
   }
   paint({dot,box,line,disk,glow,rand});
   for(let i=0;i<pixels.length;i++){
     const n=pixels[i];if(!n)continue;
     const k=i*4;img.data[k]=n>>16&255;img.data[k+1]=n>>8&255;img.data[k+2]=n&255;img.data[k+3]=255
   }
   c.putImageData(img,0,0);
   return tile
 }
 function city({dot,box,line,disk,glow,rand}){
   box(-240,-196,480,392,0x151433);
   // Ruelles, faîtages, lucarnes, petits clochers et vitraux au loin.
   function window(x,y,lit){
     if(lit)glow(x,y,10,0xdc4936,.35);
     box(x-3,y-3,7,9,0x16132c);
     for(const i of [-2,1]){
       box(x+i,y-2,2,7,lit?0xc34f36:0x322c53);
       box(x+i,y,2,3,lit?0xffba57:0x40396a);
       if(lit)dot(x+i,y,0xffebb2)
     }
     box(x-3,y+5,7,1,0x58425b)
   }
   for(let j=0;j<8;j++)for(let i=0;i<10;i++){
     const x=-240+i*48+13+rand(10)+(j%2)*16,y=-196+j*49+13+rand(16);
     const half=14+rand(8),rise=18+rand(10);
     const roof=[0x33396b,0x483661,0x2a3265,0x463052,0x312c5c][rand(5)];
     if(rand(9)===0){
       for(let n=0;n<11;n++){
         const a=x+rand(34)-17,b=y+rand(34)-17,r=5+rand(7);
         disk(a,b,r,0x101329);disk(a,b-3,r-1,0x202447);disk(a-1,b-5,r-3,0x2b3259)
       }
       glow(x+13,y+12,14,0xb34539,.43);box(x+12,y+11,3,3,0xffbb60);continue
     }
     box(x-half+1,y+8,half*2+4,18,0x0d0e25);box(x-half,y+5,half*2,16,0x292340);
     for(let k=-half;k<half;k+=9)box(x+k,y+5,2,16,0x15112d);
     window(x-7,y+13,!!rand(3));window(x+6,y+13,!rand(3));
     for(let k=0;k<rise;k++){
       const d=half+2-floor(k*.26);
       const tone=mix(roof,0x10132b,.4-.34*k/rise);
       box(x-d,y+5-k,d*2,1,k%4?tone:mix(tone,0x14102c,.45));
       if(k%4===1)for(let f=-d+2;f<d;f+=5)box(x+f,y+5-k,3,1,0x808ae2,.13);
       dot(x-d,y+5-k,0x6965a6);dot(x+d,y+5-k,0x0f112c)
     }
     line(x-half+6,y+5-rise,x+half-6,y+5-rise,0x72679b);
     if((i*3+j)%5<2){
       const X=x-5,Y=y-4;
       box(X-6,Y-3,13,10,0x1f1b39);box(X-5,Y-4,9,10,0x47385d);
       window(X,Y-1,!!(i%2));
       for(let s=0;s<8;s++){
         box(X-7+s,Y-4-s,15-2*s,1,0x17142e);
         dot(X-7+s,Y-4-s,0x8881bc);dot(X-6+s,Y-4-s,0x585f99)
       }
     }
     if(rand(2)){
       box(x+5,y-rise-2,5,11,0x17142e);box(x+5,y-rise-2,2,11,0x5d548b);
       box(x+4,y-rise-3,7,2,0x797297)
     }
     if(!rand(5)){
       const X=x-half+1,Y=y-2;
       box(X-7,Y,15,20,0x1d1b3c);box(X-6,Y,6,19,0x312958);
       window(X,Y+6,!!rand(2));
       for(let k=0;k<37;k++){
         const d=1+floor(9*(1-k/37)**2);
         box(X-d,Y-k,d,1,0x434579);box(X,Y-k,d+1,1,0x201e41);dot(X-d,Y-k,0x8377b5)
       }
       dot(X,Y-38,0xe6a257)
     }
   }
   box(-240,-196,480,392,0x312662,.35)
 }
 // Chiffres droits, gravés à la main. Le pied et les empattements
 // restent alignés sur les pixels quelle que soit la taille de l'écran.
 function numeral({box,line},n,x,y){
   const text=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][n];
   const wide=ch=>ch==='I'?6:11;
   const width=[...text].reduce((w,ch)=>w+wide(ch),-1);
   for(const [dy,col] of [[2,ink],[1,bronze],[0,0xd3a367]]){
     let a=round(x-width/2),b=round(y)-7+dy;
     for(const ch of text){
       const w=wide(ch)-1;
       if(ch==='I'){
         box(a,b,w,1,col);
         box(a+2,b,2,15,col);box(a,b+14,w,1,col)
       }else{
         box(a,b,4,1,col);box(a+6,b,4,1,col);
         for(let j=0;j<2;j++){
           const p=ch==='X'?8:4,q=ch==='X'?0:4;
           line(a+j,b,a+p+j,b+14,col);line(a+8+j,b,a+q+j,b+14,col)
         }
         if(ch==='X'){box(a,b+14,4,1,col);box(a+6,b+14,4,1,col)}
         else box(a+4,b+14,2,1,col)
       }
       a+=wide(ch)
     }
   }
 }
 const gears=[[-57,-26,20,1],[52,-35,18,-1],[6,64,15,1]];
 function roof(p,R,lights){
   const {box,dot,line,disk,glow,rand}=p;
   // Maçonnerie verticale visible seulement sous la corniche avant.
   for(let x=-R-10;x<=R+10;x++){
     const b=round(sqrt((R+10)**2-x*x));
     box(x,b,1,86,0x111028);
     box(x,b,1,65,mix(0x231e40,0x090c22,.75*abs(x/R)));
     box(x,b+6,1,2,0x41385c);box(x,b+62,1,2,0x3e3554)
   }
   for(let i=-7;i<=7;i++){
     const a=i*T/32,x=round(sin(a)*(R+8)),b=round(cos(a)*(R+8)),w=max(5,round(cos(a)*14));
     for(let y=0;y<38;y++){
       const d=min(w,1+floor(y*.77));
       box(x-d-2,b+14+y,d*2+5,1,0x554263);
       box(x-d,b+14+y,d*2+1,1,ink);
       if(y>4&&y%12!==7)for(let j=-d+2;j<=d-2;j++)if(j%6)dot(x+j,b+14+y,mix(0x762f48,0xffab5b,.20+.46*y/38))
     }
     glow(x,b+40,w+7,0xf17348,.28)
   }
   const edge=R+10;
   // Faïence bleu nuit. Chaque assise a son propre décalage, ses joints
   // taillés et ses irrégularités, sans texture mouvante sous le héros.
   const stone=[0x393e63,0x393959,0x3d3f60,0x3b4166,0x45496e,0x404160,0x43466c,0x444969];
   for(let y=-edge;y<=edge;y++)for(let x=-edge;x<=edge;x++){
     const d=sqrt(x*x+y*y);if(d>edge)continue;
     const a=atan2(y,x)/T+.5,band=floor(d/16);
     const count=max(5,band*4),k=(a*count+.5*(band%2))%1;
     const joint=min(k,1-k)*T*d/count;
     const upper=y<0,metal=upper?0xd4a15f:0xae7650;
     let c;
     if(d>R+8)c=ink;
     else if(d>R+6)c=bronze;
     else if(d>R+1)c=(a*72)%1<.054?ink:0x373055;
     else if(d>R-1)c=upper?0xffda86:0xd19a56;
     else if(d>R-3)c=bronze;
     else if(d>R-6)c=0x161931;
     else if(d>R-7)c=metal;
     else if(d>149&&d<152||d>109&&d<111)c=ink;
     else if(d>147&&d<=149||d>111&&d<113)c=metal;
     else if(d>145&&d<=147||d>113&&d<115)c=bronze;
     else if(d>115&&d<=145)c=d>137?0x211c38:0x2a2644;
     else {
       const slot=floor(a*count+.5*(band%2))%count;
       c=stone[(slot*43+band*51+floor(slot*.3))%stone.length];
       const seam=d%16;
       if(seam<.95||joint<.55)c=mix(c,ink,.60);
       else if(seam<1.82||joint<1.24)c=mix(c,0x9b9aca,.27);
       if(d>153)c=mix(c,ink,.12)
     }
     if(rand(9)===0)c=mix(c,rand(2)?0xb3a7d2:ink,.13);
     dot(x,y,c)
   }
   // Repères des minutes et clous de laiton sur l'anneau extérieur.
   for(let i=0;i<60;i++){
     const a=T*i/60-PI/2,u=cos(a),v=sin(a),long=i%5===0;
     line(u*144,v*144,u*(long?137:141),v*(long?137:141),0xb9844d);
     if(long){
       disk(round(u*141),round(v*141),2,bronze);disk(round(u*141),round(v*141),1,pale);
       numeral(p,i/5,u*126,v*126)
     }
     const x=round(u*(R-11)),y=round(v*(R-11));
     if(long){
       disk(x,y,6,ink);disk(x,y,5,gold);disk(x,y,4,0x362a49);
       disk(x,y,3,0x2a6478);dot(x-1,y-1,0x94eff3);
       for(const s of [-1,1]){
         line(u*184,v*184,u*162-v*s*6,v*162+u*s*6,0x987653);
         line(u*153,v*153,u*162-v*s*6,v*162+u*s*6,0x987653)
       }
     }else{
       disk(x,y+1,2,ink);disk(x,y,1,gold)
     }
   }
   // Rose des vents, passages des rouages et rosaces aux points cardinaux.
   for(let i=0;i<16;i++){
     const a=i*T/16,u=cos(a),v=sin(a),r=i%2?53:99;
     for(const s of [-1,1]){
       line(u*r,v*r,u*29-v*s*10,v*29+u*s*10,0x99805f,.53);
       line(u*30-v*s*10,v*30+u*s*10,0,0,0xb38652,.55)
     }
     if(i%2===0)disk(round(u*104),round(v*104),2,0x987963)
   }
   for(const [x,y,r] of gears){
     disk(x,y,r+4,0x292035);disk(x,y,r+3,0x8e694e);
     disk(x,y,r+2,0x25223e);disk(x,y,r+1,0x322b48)
   }
   disk(0,0,24,0x29233c);disk(0,0,22,0x8b684e);disk(0,0,21,0x40355a);
   for(let i=0;i<12;i++){
     const a=i*T/12,u=cos(a),v=sin(a);
     disk(round(u*17),round(v*17),1,gold)
   }
   // Les contreforts et les lanternes restent au-delà de la zone jouable.
   for(let i=0;i<12;i++){
     const a=(i+.5)*T/12,x=round(cos(a)*(R+26)),y=round(sin(a)*(R+26));
     const h=y>0?81:17;
     box(x-14,y,29,h,ink);box(x-12,y,25,h-2,0x2c2649);
     box(x-10,y,3,h-2,0x51436a);box(x+7,y,3,h-2,0x1b1931);
     if(y>0){
       for(let j=0;j<46;j++){
         const w=j<38?7:45-j;box(x-w,y+15+j,w*2+1,1,0x87283d);
         dot(x-w,y+15+j,gold);dot(x+w,y+15+j,gold)
       }
       line(x,y+24,x,y+44,gold);line(x-4,y+30,x+4,y+30,pale);
       for(const s of [-1,1]){line(x,y+31,x+s*4,y+37,gold);line(x+s*4,y+37,x,y+43,gold)}
     }
     for(const [z,col] of [[15,ink],[14,0x785069],[12,0x433452],[10,bronze],[9,0x292139]])disk(x,y,z,col);
     box(x-7,y-6,15,9,ink);box(x-5,y-12,11,13,0x9f4331);
     box(x-4,y-11,9,10,0xffb03f);box(x-2,y-9,5,7,0xfff0a0);
     for(const s of [-1,1])box(x+s*3,y-13,1,12,bronze);
     for(let j=0;j<10;j++)box(x-8+min(j,8),y-13-j,max(1,17-2*j),1,j===1?gold:ink);
     dot(x,y-23,pale);lights.push([x,y-6])
   }
 }
 function wheel({disk,dot,line},r){
   for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
     const d=sqrt(x*x+y*y),teeth=(atan2(y,x)/T+.5)*12%1;
     const edge=r-(teeth<.5?0:3);
     if(d>edge||d<r-7)continue;
     dot(x,y,d>edge-1?0xb28762:d<r-6?0x594054:0x87614a)
   }
   for(let i=0;i<6;i++)line(0,0,(r-6)*cos(i*T/6),(r-6)*sin(i*T/6),0x926f59);
   disk(0,0,4,0x765040);disk(0,0,2,0xb28e66)
 }
 function hand({box,line,disk},n,w){
   for(let i=-16;i<=n;i++){
     const b=round(max(1,w*max(0,1-abs(i-(n-13))/13),.49*w*(1-i/n)));
     box(i,-b,1,b*2+1,0x231e37);box(i,-b+1,1,b*2-1,0x966d4d);
     if(b>1)box(i,-b+1,1,1,0xc19a6c)
   }
   line(8,0,n-21,0,0xcdab75);disk(n-13,0,2,0x3e3959);disk(-16,0,3,bronze)
 }
 function bake(c,R){
   const lights=[];
   const town=c.createPattern(sheet(c,480,392,city,true),'repeat');
   const dial=sheet(c,536,640,p=>roof(p,R,lights));
   const parts=gears.map(([x,y,r,d])=>({x,y,d,art:sheet(c,48,48,p=>wheel(p,r))}));
   const minute=sheet(c,220,18,p=>hand(p,106,5)),hour=sheet(c,160,20,p=>hand(p,74,7));
   const pivot=sheet(c,24,24,({disk,dot})=>{
     for(const [r,col] of [[10,ink],[9,gold],[7,bronze],[6,0x423473],[4,0x347a88],[2,0x81d0c0]])disk(0,0,r,col);
     dot(-1,-1,0xffebb5)
   });
   const halo=canvas(c,74,74);
   const h=halo.getContext('2d'),g=h.createRadialGradient(37,37,0,37,37,37);
   g.addColorStop(0,'#ffec99');g.addColorStop(.21,'#ffb13a99');g.addColorStop(1,'#ff661b00');
   h.fillStyle=g;h.fillRect(0,0,74,74);
   return {lights,town,dial,parts,minute,hour,pivot,halo}
 }
 function draw(c,r,cam,t,low,still){
   const {x,y}=World.goal(r),{lights,town,dial,parts,minute,hour,pivot,halo}=cache??=bake(c,Voyage.RADIUS);
   const time=still?0:low?floor(t*8)/8:t;
   c.save();c.imageSmoothingEnabled=false;
   // À cette hauteur, les toits défilent plus lentement que le cadran.
   const speed=still?1:.42,dx=round((x-cam.x)*speed),dy=round((y-cam.y)*speed);
   c.save();c.translate(cam.x+dx,cam.y+dy);c.fillStyle=town;
   c.fillRect(-dx-3,-dy-3,cam.w+6,cam.h+6);c.restore();
   c.translate(x,y);c.drawImage(dial,-dial.width/2,-dial.height/2);
   function turn(art,u,v,a){
     c.save();c.translate(u,v);c.rotate(a);c.drawImage(art,-art.width/2,-art.height/2);c.restore()
   }
   for(const g of parts)turn(g.art,g.x,g.y,time*g.d*.28);
   turn(hour,0,0,-PI*.81+time*T/720);
   turn(minute,0,0,-PI*.30+time*T/60);
   c.drawImage(pivot,-12,-12);
   for(const [u,v] of lights){
     if(abs(x+u-cam.x-cam.w/2)>cam.w/2+38||abs(y+v-cam.y-cam.h/2)>cam.h/2+38)continue;
     c.globalAlpha=.63+(low||still?0:.1*sin(time*4+u)+.05*sin(time*11+v));
     c.drawImage(halo,u-37,v-37)
   }
   c.restore()
 }
 return {draw,clear(){cache=null}}
})();
