/* Le même défilé de Vesper à l'aube, au crépuscule et à la conjonction.
   Les trois gravures sont fixes. Seuls les oiseaux, les braises et la
   lumière des astres suivent l'horloge du panneau. */
const EclipseArt=(()=>{
 const {floor,round,sqrt,sin,cos,min,max,abs,PI}=Math;
 const scenes=[],icons=[];
 const limit=f=>max(0,min(1,f));
 function mix(a,b,u){
   const f=1-u;
   return (f*(a>>16)+u*(b>>16))<<16 | (f*(a>>8&255)+u*(b>>8&255))<<8 | (f*(a&255)+u*(b&255))|0
 }
 function sheet(c,w,h){
   if(typeof document==='undefined')return new c.canvas.constructor(w,h);
   const v=document.createElement('canvas');
   v.width=w;v.height=h;return v
 }
 function paper(c,w,h){
   const out=sheet(c,w,h),ctx=out.getContext('2d'),image=ctx.createImageData(w,h),p=image.data;
   function dot(x,y,k){
     if(x<0||x>=w||y<0||y>=h)return;
     const i=4*(y*w+x);
     p[i]=k>>16;p[i+1]=k>>8&255;p[i+2]=k&255;p[i+3]=255
   }
   function block(x,y,u,v,k){
     for(let j=max(0,y);j<min(h,y+v);j++)for(let i=max(0,x);i<min(w,x+u);i++)dot(i,j,k)
   }
   function flare(x,y,r,k){
     for(let j=1;j<=r;j++){
       dot(x,y+j,k);dot(x,y-j,k);dot(x+j,y,k);dot(x-j,y,k)
     }
     dot(x,y,0xfffefc)
   }
   return {dot,block,flare,finish(){ctx.putImageData(image,0,0);return out}}
 }
 function render(c,slot){
   const dual=slot===2,dusk=slot===1,w=dual?350:240,h=70;
   const {dot,block,flare,finish}=paper(c,w,h);
   const mx=w/2,my=dual?30:dusk?28:34,r=dual?16:dusk?15:14;
   let seed=63931;
   const roll=n=>floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
   const night=x=>dual?limit(.5+(x-mx)/75):slot;
   const stars=[],lamps=[];
   // Strates d'aquarelle et bancs de nuages taillés par le vent.
   const table=Array.from({length:512},()=>roll(1024)/1024);
   function noise(x,y){
     const u=floor(x),v=floor(y),i=u+v*73,a=x-u,b=y-v;
     return (1-b)*((1-a)*table[i&511]+a*table[i+1&511])+b*((1-a)*table[i+73&511]+a*table[i+74&511])
   }
   for(let x=0;x<w;x++){
     const n=night(x),dx=x-mx,ax=abs(dx);
     const zen=mix(0x632d69,0x0b103e,n),peak=mix(0xf77968,0x462e91,n);
     const foot=mix(0xffcd6e,0xd975b2,n),rim=mix(0xfff1a3,0xffb5c9,n);
     const cloud=mix(0x97406b,0x282468,n);
     for(let y=0;y<h;y++){
       const dy=y-my,d=sqrt(dx*dx+dy*dy);
       const f=limit(y/48);
       let k=f<.47?mix(zen,peak,f/.47):mix(peak,foot,(f-.47)/.53);
       const q=y+ax*.11-5*sin(x*.034);
       const v=.60*noise(x/25,q/10)+.27*noise(x/9,q/5)+.13*noise(x/4,q/2);
       const u=(v-.52)*limit((ax-18)/20);
       if(u>.04){
         const bank=mix(peak,cloud,u>.14?1:.56);
         k=mix(k,u>.07?bank:rim,u>.07?.64:n>.55?.24:.42)
       }
       const halo=limit(1-(d-r)/(dual?51:45));
       k=mix(k,mix(0xffbf4f,dual?0xdb71ff:0x7d9fff,n),halo*halo*(dual?.97:.82));
       if(d<26||dual){
         const a=Math.atan2(dy,dx);
         const spikes=.22+.78*Math.pow(abs(cos(a*13+.18*sin(39*a))),6);
         const light=limit(1-(d-r)/(dual?35:10));
         const edge=mix(0xffef99,0xc0eaff,n);
         k=mix(k,edge,limit(light**3*(.38+spikes*.62)));
         if(d<r+1.6)k=0xfffadc;
         if(dual&&d<r){
           k=mix(0x110e2a,0x663565,(d/r)**7);
         }else if(dusk&&d<r){
           const z=(dx-5)**2+(dy+4)**2;
           k=z<r*r?mix(0x2b215f,0x604397,(d/r)**3):z<268?0xa9d9ff:0xe4fdff
         }else if(!dual&&!dusk&&d<r)k=dy<8?0xfffee2:0xfff5ac
       }
       if(dual){
         const a=abs(dx+12),b=abs(dy+11);
         const glow=max(1-a/63-b*1.14,1-a/19-b/2.5,1-b/13-a/1.1,1-sqrt(a*a+b*b)/6);
         k=mix(k,0xfffdea,limit(glow*1.55))
       }
       dot(x,y,k)
     }
   }
   for(let i=0;i<w/3;i++){
     const x=roll(w),y=roll(38);
     if(abs(x-mx)<r+6||night(x)<.5&&roll(4))continue;
     if(i%8===0){flare(x,y,1,0x98bfff);stars.push([x,y])}
     else dot(x,y,mix(0xa6a0cf,0xfff2d2,roll(9)/10))
   }
   if(dusk)flare(mx+7,my-6,3,0xfff0bf);
   if(dual)flare(mx+12,my+11,3,0xffa4fb);
   // Relief des deux versants. La brume laisse une ouverture dans l'axe du ciel.
   for(let i=0;i<3;i++)for(let x=0;x<w;x++){
     const a=abs(x-mx)/mx,n=night(x);
     const y=round(59+i*7-a*22-noise(x/18,7*i)*8-noise(x/3,7*i)*3);
     const k=mix([0xd5626e,0xa44965,0x65325a][i],[0x814698,0x513783,0x2e255f][i],n);
     for(let j=y;j<h;j++)dot(x,j,mix(k,mix(0xffbe71,0xffadcd,n),limit((j-y)/20)*.4))
   }
   // Les contreforts et les lancettes des tours sont éclairés du côté de l'astre.
   function tower(x,y,b,roof,layer){
     const n=night(x),dir=x>mx?-1:1;
     const dark=mix([0x813c5b,0x411d40,0x1e132e][layer],[0x452a73,0x221746,0x110d29][layer],n);
     const light=mix([0xb35367,0x863953,0x502042][layer],[0x7253a6,0x4b3583,0x312458][layer],n);
     const edge=mix(light,mix(0xffbf5b,0xbbacff,n),layer?.73:.27);
     block(x-b,y,b*2+1,h,dark);block(x+(dir<0?-b:0),y,b+1,h,light);block(x+dir*b,y,1,h,edge);
     for(let j=0;j<roof;j++){
       const q=floor((b+2)*(j/roof)**1.55),v=y-roof+j;
       block(x-q,v,q*2+1,1,dark);block(x-(dir<0?q:0),v,q,1,j%5===4?dark:light);
       dot(x+dir*q,v,edge)
     }
     block(x,y-roof-(b>=3?4:1),1,b>=3?5:2,dark);
     if(layer&&b>=3){
       block(x-1,y-roof-3,3,1,dark);dot(x,y-roof-4,edge);
       block(x-b-1,y,b*2+3,2,dark);block(x-b-1,y,b*2+3,1,edge);
       for(let j=y+3;j<h;j+=10){
         block(x-b,j+5,b*2+1,1,dark);
         for(let u=x-b+2;u<=x+b-1;u+=3){
           const lit=roll(3)>0;
           block(u-1,j+1,3,4,dark);
           block(u,j,1,4,lit?0xef753c:light);
           if(lit){
             dot(u,j+1,0xffdc7e);dot(u,j+2,0xffbf58);
             if(roll(2))lamps.push([u,j+1])
           }
         }
       }
     }
   }
   for(let i=0;i<2;i++)for(let x=0;x<w;x+=3+roll(6)){
     const a=abs(x-mx)/mx;
     tower(x,round(56+i*8-a*12)+roll(5),1+roll(3),3+roll(5)+floor(a*7),i)
   }
   for(const s of [-1,1]){
     const at=u=>s<0?u:w-1-u;
     const x=round(w*(s<0?.18:.146)),y=s<0?33:39;
     for(const side of [-1,1])tower(at(x+side*10),y+9,3,14+roll(6),2);
     tower(at(x),y,6,22,2);
     tower(at(x+22),y+14,4,12,2);
     for(let a=-5;a<6;a++)for(let b=-5;b<6;b++){
       const d=a*a+b*b;
       if(d<=25)dot(at(x+a),y+15+b,d>19?0x261533:d>12?0xe16e53:
         a*b===0||abs(a)===abs(b)?0xffdf84:0xae324d)
     }
     for(let j=0;j<mx-15;j+=6+roll(7)){
       const q=floor(j/mx*22);
       tower(at(j),50+q+roll(8),4+roll(4),5+roll(10),2)
     }
   }
   const out=finish(),ctx=out.getContext('2d');
   const shade=ctx.createLinearGradient(0,51,0,h);
   shade.addColorStop(0,'#10092700');shade.addColorStop(1,'#0e071db0');
   ctx.fillStyle=shade;ctx.fillRect(0,51,w,h-51);
   const fire=sheet(c,17,17),f=fire.getContext('2d'),g=f.createRadialGradient(8,8,0,8,8,8);
   g.addColorStop(0,'#ffffb3');g.addColorStop(.25,'#ffb045aa');g.addColorStop(1,'#ff573200');
   f.fillStyle=g;f.fillRect(0,0,17,17);
   return {out,w,h,mx,my,stars,lamps,fire}
 }
 function banner(c,w,h,slot,t=0,reduced=false){
   if(!(w>0&&h>0))return;
   const frame=scenes[slot]??=render(c,slot);
   const {out,mx,my,stars,lamps,fire}=frame;
   if(reduced)t=0;
   c.save();c.imageSmoothingEnabled=false;c.globalAlpha=1;
   c.scale(w/frame.w,h/frame.h);c.drawImage(out,0,0);
   c.fillStyle='#fffded';
   for(const [x,y] of stars){
     c.globalAlpha=.5+.46*sin(x+t*2);
     c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5)
   }
   for(const [x,y] of lamps){
     c.globalAlpha=.27+.1*sin(x+t*3);c.drawImage(fire,x-5,y-5,11,11)
   }
   if(slot===2){
     const size=round(16+4*sin(2*t));
     c.globalAlpha=.68;c.drawImage(fire,mx-12-size,my-11-size,size*2+1,size*2+1)
   }
   for(let i=1;i<=12;i++){
     const u=(t*.085+i*.618)%1;
     c.globalAlpha=.8*sin(PI*u);
     c.fillRect(round((i*71)%frame.w+3*sin(i+t)),round(69-u*26),1,1)
   }
   if(slot!==1){
     c.fillStyle='#3b193d';c.globalAlpha=.9;
     for(let i=0;i<4;i++){
       const x=round(((t*6+i*7+mx-42)%(frame.w+18))-9),y=round(21+i*4+4*sin(t*.71+i*4));
       const d=round(1.3*sin(6*t+i));
       c.fillRect(x-1,y,3,1);
       for(const side of [-1,1])c.fillRect(x+(side>0?1:-2),y+d,2,1)
     }
   }
   c.restore()
 }
 // Insignes de la cité. Le croissant et la couronne ont chacun leur étoile.
 function seal(c,slot){
   const {dot,flare,finish}=paper(c,40,40);
   const gold=[0x4f2030,0xab4827,0xf0882f,0xffc143,0xffed91,0xffffe0];
   const cold=[0x191844,0x463b9f,0x7373de,0x7bbcff,0xccecff,0xfdffff];
   const ink=0x100b23;
   for(let y=-19;y<=19;y++)for(let x=-19;x<=19;x++){
     const d=sqrt(x*x+y*y),a=Math.atan2(y,x);
     const tip=abs(cos(a*4))**12,side=abs(sin(a*4))**16;
     const m=(slot===2&&x>0)||slot===1?cold:gold;
     let k;
     if(slot===1){
       const cut=sqrt((x-6)**2+(y+5)**2);
       if(d>15.5||cut<11.5)continue;
       k=d>14.1||cut<12.5?ink:d>13.2||cut<13.4?m[4]:d>11.8?m[5]:cut<15?m[2]:y<1?m[4]:m[3]
     }else{
       const r=12+6*tip+2*side;
       if(d>r+1)continue;
       k=d>r?ink:d>r-1.6?m[4]:d>10?m[2]:d>9?ink:d>7.5?m[5]:
         slot===2?d>6?m[1]:0x201438:y<0?m[4]:m[3];
       if(slot===0&&abs(x)+abs(y)<6)k=m[5]
     }
     dot(19+x,19+y,k)
   }
   if(slot===1){flare(26,12,5,gold[4]);flare(31,20,2,cold[4]);flare(11,25,2,cold[5])}
   if(slot===2)flare(13,13,4,gold[4]);
   return finish()
 }
 function icon(c,slot){
   const out=icons[slot]??=seal(c,slot);
   c.clearRect(0,0,40,40);c.drawImage(out,0,0)
 }
 return {banner,icon}
})();
