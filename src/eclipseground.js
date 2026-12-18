/* Le vitrail suspendu. Les deux états de la verrière et des îles lointaines
   partagent le même tracé. L'ombre de la lune dévoile le second décor. */
const EclipseGround=(()=>{
 const {abs,sin,cos,sqrt,round,floor,max,min,PI,atan2}=Math,turn=2*PI;
 const ink=0x100d22;
 const palettes=[
   {sky:0x49365d,cloud:0xff9f65,rim:0xffdc92,metal:0xc78643,core:0xffdaa4,
     glass:[0x814749,0x563651,0x995240,0x875267,0x695179],stone:0x574354},
   {sky:0x100d38,cloud:0x7142b9,rim:0x82fff0,metal:0x629caa,core:0x8eedff,
     glass:[0x453e88,0x344075,0x2d6c92,0x693787,0x5351a4],stone:0x37335b}
 ];
 const cache=[];
 function tint(a,b,f){
   const inv=1-f;
   return ((a>>16)*inv+(b>>16)*f)<<16|((a>>8&255)*inv+(b>>8&255)*f)<<8|((a&255)*inv+(b&255)*f)|0
 }
 function sheet(ctx,w,h,paint,repeat=false){
   const tile=typeof document==='undefined'?new ctx.canvas.constructor(w,h):document.createElement('canvas');
   tile.width=w;tile.height=h;
   const c=tile.getContext('2d'),img=c.createImageData(w,h),data=img.data;
   let seed=381;
   const rand=n=>floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
   function dot(x,y,color,f=1){
     x=round(x)+w/2;y=round(y)+h/2;
     if(repeat){if(x<0)x+=w;else if(x>=w)x-=w;if(y<0)y+=h;else if(y>=h)y-=h}
     else if(x<0||y<0||x>=w||y>=h)return;
     const i=(y*w+x)*4;
     if(f!==1&&!data[i+3]){
       data[i]=color>>16;data[i+1]=color>>8&255;data[i+2]=color&255;data[i+3]=round(f*255);return
     }
     if(f!==1)color=tint(data[i]<<16|data[i+1]<<8|data[i+2],color,f);
     data[i]=color>>16;data[i+1]=color>>8&255;data[i+2]=color&255;data[i+3]=255
   }
   function line(x,y,u,v,col,f){
     const n=max(1,round(max(abs(x-u),abs(y-v))));
     for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,col,f)
   }
   function box(x,y,a,b,col,f){
     for(let j=0;j<b;j++)for(let i=0;i<a;i++)dot(x+i,y+j,col,f)
   }
   function disk(x,y,r,col,f){
     for(let i=-r;i<=r;i++){
       const d=floor(sqrt(r*r-i*i));box(x-d,y+i,d*2+1,1,col,f)
     }
   }
   function glow(x,y,r,col,f){
     for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
       const k=1-(i*i+j*j)/(r*r);
       if(k>0)dot(x+i,y+j,col,k*k*f)
     }
   }
   paint({dot,box,line,disk,glow,rand});
   c.putImageData(img,0,0);return tile
 }
 // Nuages en terrasses et îles des couvents, suspendues dans la brume.
 function sky({dot,box,line,glow,rand},p){
   const {sky,cloud,rim}=p;
   box(-320,-216,640,432,sky);
   for(let i=0;i<42;i++)glow(rand(640)-320,rand(432)-216,50+rand(120),cloud,.16);
   for(let i=0;i<930;i++){
     const x=rand(640)-320,y=rand(432)-216;
     dot(x,y,rim,.3+rand(7)*.09);
     if(i%36===0){
       glow(x,y,10,rim,.45);
       line(x-1,y,x+1,y,rim);line(x,y-2,x,y+2,rim)
     }
   }
   for(let i=0;i<28;i++){
     const u=rand(640)-320,v=rand(432)-216;
     for(let j=0;j<14;j++){
       const x=u+rand(115)-58,y=v+rand(22),r=15+rand(28);
       for(let s=0;s<r;s++){
         const d=floor(sqrt(r*r-s*s));
         box(x-d,y-floor(s*.55),2*d,1,s>r-2?rim:cloud,.14)
       }
     }
     for(let j=0;j<18;j++)box(u+rand(170)-115,v+rand(35)-14,rand(47),1,rim,.2)
   }
   for(const [x,y] of [[-255,-168],[247,35],[0,-25],[-102,170]]){
     glow(x,y,115,cloud,.4);
     for(let i=-46;i<=46;i++){
       const h=floor(7+(46-abs(i))*.7)+rand(10);
       box(x+i,y,1,h,tint(sky,ink,.55));
       for(let j=0;j<h;j++)dot(x+i,y+j,cloud,.46*j/h)
     }
     for(let i=-3;i<=3;i++){
       const u=x+i*13,h=16+rand(26)+(i?0:30),v=y-h;
       const stone=tint(sky,ink,.6);
       box(u-7,v,15,h+3,stone);box(u-7,v,3,h,tint(stone,cloud,.22));
       for(let k=0;k<32;k++){
         const b=max(0,round(10*(1-k/31)**2));
         box(u-b,v-k,b*2+1,1,stone);dot(u-b,v-k,cloud,.34)
       }
       dot(u,v-32,rim);
       for(let k=3;k<h-4;k+=10)for(let j=-1;j<2;j++)box(u+3*j,v+k,1,5,rim,rand(3)?.58:.14)
     }
     for(let i=0;i<24;i++)box(x-75+rand(105),y+rand(36)-14,18+rand(70),1+rand(2),cloud,.16)
   }
   box(-320,-216,640,432,ink,.26)
 }
 function rose({dot,box,disk,rand},R,p,night){
   const {rim,metal,core,glass,stone}=p;
   const brass=0xb67c48,shadow=0x291e3c;
   // Arcs brisés du bord extérieur et le jour entre leurs colonnettes.
   for(let i=-8;i<=8;i++){
     const a=i*PI/18,x=round(sin(a)*(R+8)),y=round(cos(a)*(R+8)),w=max(5,round(cos(a)*19));
     for(let j=0;j<68;j++){
       const d=min(w,round(j*.7));
       box(x-d,y+11+j,d*2+1,1,ink);
       if(j>4&&j<62&&j%18!==3)for(let k=-d+2;k<=d-2;k++)if(k%6)
         dot(x+k,y+11+j,tint(glass[1],core,.08+.47*j/68));
       for(const s of [-1,1]){
         box(x+d*s-2,y+11+j,5,1,shadow);dot(x+d*s-1,y+11+j,0x644561);
         dot(x+d*s+2,y+11+j,ink)
       }
     }
   }
   const edge=R+11;
   // Une trame de plomb sépare les lancettes et les facettes de chaque pétale.
   // Le contraste reste bas au centre pour laisser lire les attaques.
   for(let y=-edge;y<=edge;y++)for(let x=-edge;x<=edge;x++){
     const d=sqrt(x*x+y*y);if(d>edge)continue;
     const a=(atan2(y,x)/turn+.5)*16;
     const u=abs(a-round(a))*d*turn/16;
     const band=floor(d/15),seam=d%15;
     let c;
     if(d>R+9)c=ink;
     else if(d>R+6)c=0x49314a;
     else if(d>R+4)c=brass;
     else if(d>R+1)c=ink;
     else if(d>R-1)c=rim;
     else if(d>R-3)c=metal;
     else if(d>R-6)c=ink;
     else if(d>R-32){
       const k=abs(a*3-round(a*3))*8+abs(d-R+19)*.35;
       c=k<1.6?metal:k<3?tint(glass[2],core,d<R-19?.16:.02):k<3.7?metal:k<4.4?ink:shadow
     }else if(d>R-34)c=brass;
     else if(d>R-36)c=ink;
     else if(d>136){
       const k=(a*3+band*.5)%1;
       c=seam<1||k<.052?shadow:tint(stone,0x9c93bb,((floor(a*3+band*.5)*37+band)%9)*.018);
       if(seam>=1&&seam<2||k>.052&&k<.085)c=tint(c,core,.16)
     }else if(d>133||d>126&&d<129||d>51&&d<54)c=shadow;
     else if(d>131||d>129&&d<130||d>124&&d<126||d>49&&d<51)c=tint(metal,stone,.22);
     else if(d>54){
       const k=round(a)%2,e=k?108:119;
       const leaf=abs(d-83)*.22+u+(d>96?(d-96)*.44:0);
       const outer=leaf-(k?12:18);
       const tracery=abs(d-e)+abs(u-0)*1.5;
       if(tracery<5)c=metal;
       else if(outer>0)c=u<1.3||seam<.85?shadow:glass[1];
       else if(outer>-1.6||u<.95)c=shadow;
       else if(outer>-2.6)c=tint(metal,stone,.37);
       else {
         const cut=abs(d-84)+u*1.35;
         c=abs(cut-20)<1||abs(cut-11)<1?shadow:glass[(k?3:0)+(cut<11?1:0)];
         if(cut>20)c=glass[k?4:2];
         if(a<round(a))c=tint(c,core,.12)
       }
     }else if(d>31){
       const flare=d+u*2.7;
       c=flare<(round(a)%2?41:49)?metal:shadow
     }else if(d>28)c=metal;
     else if(d>26)c=shadow;
     else if(night)c=(x-5)**2+(y+4)**2<24**2?0x241d4d:tint(metal,core,.4);
     else c=tint(glass[2],core,.48-.22*y/26);
     if(d<R-3)c=tint(c,0x211c39,.17);
     if(rand(9)===0)c=tint(c,rand(2)?0xb3a7d2:ink,.13);
     dot(x,y,c)
   }
   // Losanges sertis dans les claveaux et clous sur la bordure du vitrail.
   for(let i=0;i<16;i++){
     const a=turn*i/16,dx=cos(a),dy=sin(a);
     const x=round(dx*152),y=round(dy*152);
     disk(x,y,10,shadow);disk(x,y,9,brass);disk(x,y,8,ink);
     disk(x,y,7,glass[0]);disk(x+1,y-1,6,shadow);
     for(let j=-4;j<=4;j++)box(x-floor((4-abs(j))*.7),y+j,1+2*floor((4-abs(j))*.7),1,metal);
     dot(x,y-1,rim);dot(x-1,y,rim);
     for(let j=-1;j<=1;j++){
       const b=a+j*.12;disk(round(130*cos(b)),round(130*sin(b)),1,brass)
     }
   }
   // Les croissants porteurs des étoiles restent en dehors de l'aire jouable.
   for(let i=0;i<12;i++){
     const a=(i+.5)*turn/12,x=round(cos(a)*(R+27)),y=round(sin(a)*(R+27));
     const h=y>0?72:22;
     box(x-12,y,25,h,ink);box(x-10,y,21,h-2,shadow);
     for(let j=0;j<5;j++)box(x-9+j*4,y+1,1,h-5,j%2?stone:0x75536a);
     for(const j of [9,h-7]){box(x-12,y+j,25,4,ink);box(x-11,y+j,23,1,brass)}
     disk(x,y,15,ink);disk(x,y,13,brass);disk(x,y,12,shadow);
     disk(x,y,10,ink);disk(x,y,8,glass[1]);disk(x,y,6,metal);disk(x,y,4,shadow);
     for(let s=-1;s<=1;s+=2){
       for(let k=0;k<30;k++){
         const d=round(14*sin(PI*(k+4)/39)),w=round(3*(1-k/30));
         box(x+s*d-w-1,y-5-k,2*w+3,1,ink);
         box(x+s*d-w,y-5-k,2*w+1,1,brass);
         dot(x+s*d-w*s,y-5-k,0xffd18a)
       }
     }
     for(let k=-10;k<=10;k++){
       const w=round(8*(1-abs(k/10))**3);
       box(x-w,y-20+k,2*w+1,1,metal);
       if(w>0)box(x-w+1,y-20+k,2*w-1,1,rim)
     }
     for(let k=-3;k<=3;k++)dot(x,y-20+k,0xfffce5);
     for(const s of [-1,1]){
       box(x+s*9,y+12,1,7,brass);
       dot(x+s*9,y+19,rim)
     }
     if(y>0){
       for(let j=0;j<55;j++){
         const w=round(j<40?7:7*(54-j)/14);
         box(x-w,y+13+j,1+2*w,1,night?0x2a3473:0x661838);
         dot(x-w,y+13+j,brass);dot(x+w,y+13+j,brass)
       }
       box(x,y+21,1,30,brass);box(x-4,y+29,9,1,brass);
       for(let j=-5;j<=5;j++){
         dot(x+5-abs(j),y+40+j,brass);dot(x-5+abs(j),y+40+j,brass)
       }
     }
   }
 }
 // Chaque feuille est précalculée à part. La même ressource reste disponible
 // immédiatement si le joueur démarre avant la fin du préchargement.
 function bake(c,n,part){
   const p=palettes[n],art=cache[n]??={};
   if(!part||part==='glass')art.glass??=sheet(c,540,640,q=>rose(q,Voyage.RADIUS,p,n));
   if(!part||part==='clouds')art.clouds??=sheet(c,640,432,q=>sky(q,p),true);
   art.halo??=sheet(c,54,54,q=>q.glow(0,0,26,p.rim,.43));
   return art
 }
 let idle,expiry;
 function clear(){
   cache.length=0;
   if(idle!==undefined){
     if(typeof cancelIdleCallback==='function')cancelIdleCallback(idle);else clearTimeout(idle);
     idle=undefined
   }
   if(expiry!==undefined){clearTimeout(expiry);expiry=undefined}
 }
 function warm(c){
   if(typeof window==='undefined'||typeof setTimeout!=='function'||idle!==undefined)return;
   const n=cache[0]?.glass&&cache[0]?.clouds?1:0;
   if(cache[n]?.glass&&cache[n]?.clouds)return;
   if(expiry===undefined)expiry=setTimeout(clear,45000);
   const next=()=>{
     idle=undefined;
     bake(c,n,cache[n]?.glass?'clouds':'glass');
     warm(c)
   };
   idle=typeof requestIdleCallback==='function'?requestIdleCallback(next):setTimeout(next,48)
 }
 function draw(c,r,cam,t,low,still){
   if(expiry!==undefined){clearTimeout(expiry);expiry=undefined}
   const {x,y}=World.goal(r);
   const elapsed=r.sunset?(still?1.5:max(0,r.time-(r.sunsetAt??0))):0;
   const f=min(1,elapsed/1.26);
   const time=still?0:low?floor(t*8)/8:t;
   function layer(n){
     const {clouds,glass,halo}=bake(c,n);
     const speed=still?1:.35;
     const dx=round((x-cam.x-cam.w/2)*speed+cam.w/2),dy=round((y-cam.y-cam.h/2)*speed+cam.h/2);
     const sx=(dx+4)%640-644,sy=(dy+4)%432-436;
     for(let v=sy;v<cam.h+4;v+=432)for(let u=sx;u<cam.w+4;u+=640){
       const left=max(-4,u),top=max(-4,v);
       const w=min(u+640,cam.w+4)-left,h=min(v+432,cam.h+4)-top;
       if(w>0&&h>0)c.drawImage(clouds,left-u,top-v,w,h,cam.x+left,cam.y+top,w,h)
     }
     c.drawImage(glass,x-270,y-320);
     c.save();c.translate(x,y);
     c.fillStyle=n?'#b8ffff':'#fff0ab';
     for(let i=0;i<12;i++){
       const a=(i+.5)*turn/12,u=round(cos(a)*(Voyage.RADIUS+27)),v=round(sin(a)*(Voyage.RADIUS+27))-20;
       if(abs(x+u-cam.x-cam.w/2)>cam.w/2+30||abs(y+v-cam.y-cam.h/2)>cam.h/2+52)continue;
       const k=still?.5:.5+.5*cos(time*2.7+5*i);
       c.globalAlpha=.6+.4*k;c.drawImage(halo,u-27,v-27);
       c.globalAlpha=k;c.fillRect(u-1,v-1,3,3);
       if(!low&&!still){
         for(let j=0;j<3;j++){
           const age=(time*.42+i*.38+j*.33)%1;
           c.globalAlpha=sin(age*PI)*.86;
           c.fillRect(u+round(10*sin(time+2*j+i)),v-round(30*age),1,2)
         }
       }
     }
     c.restore()
   }
   c.save();c.imageSmoothingEnabled=false;
   if(f<1)layer(0);
   if(f===1)layer(1);
   else if(f>0){
     // Le bord ralentit sur la rosace, puis accélère hors de la zone jouable.
     const e=f-.5,u=x+430,v=y-250,rad=500+600*e+1600*e**3+400*max(0,2*e)**5;
     c.save();c.beginPath();c.arc(u,v,rad,0,turn);c.clip();layer(1);c.restore();
     for(const [w,col] of [[20,'#deb5ff33'],[6,'#ffe7c344'],[1,'#ffeec7']]){
       c.strokeStyle=col;c.lineWidth=w;c.stroke()
     }
   }
   c.restore()
 }
 return {draw,warm,clear}
})();
