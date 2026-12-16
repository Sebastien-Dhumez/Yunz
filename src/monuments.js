/* Vesper · reliefs du monde ouvert.
   Chaque motif est gravé une seule fois dans une petite image transparente.
   Les flammes, la brume et les bannières s'animent ensuite indépendamment. */
const Monuments = (() => {
  const {sin,cos,PI,round,floor,max,min,abs,sqrt,hypot}=Math,T=2*PI;
  let W,H,buf,state,S,P,R,ash,crypt,blood,flags,flames,smoke,spouts,dials;
  let layoutKey,artKey,rows,glows,torches,mist;
  const cache=new Map(),silk=new Map();
  const black=0x100e20, iron=0x272338, gold=0xb38554, pale=0xffdb8d;
  const sets=[
    {floor:0x777883, rim:0x524f62, sky:0x989bc3, gleam:0xffae59, shade:0x373956, drape:0xb12f3e, fog:'#9fbdde', stone:0x796f71},
    {floor:0x776b8b, rim:0x49405d, sky:0xa982ff, gleam:0x70e2ff, shade:0x442f62, drape:0x792fa0, fog:'#d2a6ff',stone:0x705e87},
    {floor:0x896969, rim:0x5d414a, sky:0xff6952, gleam:0xff732b, shade:0x5b2739, drape:0xb10f2b, fog:'#ff9678',stone:0x8c6561},
    {rim:0x3e495d, sky:0xf68f3c, gleam:0xffb03e, drape:0x117d86, fog:'#a0c1db',stone:0x74808f},
    {rim:0x38406a, sky:0x56c2fd, gleam:0x58e6ff, drape:0x346bad, fog:'#99beff',stone:0x7584aa}
  ];
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const num=(l,h)=>floor(rnd()*(h-l+1))+l, any=a=>a[num(0,a.length-1)];
  const mix=(a,b,t)=>((((a>>16)*(1-t)+(b>>16)*t)|0)<<16)|(((((a>>8)&255)*(1-t)+((b>>8)&255)*t)|0)<<8)|(((a&255)*(1-t)+(b&255)*t)|0);
  const light=(a,t)=>mix(a,t<0?black:0xfff8d7,abs(t));
  // Dessin entier, pour des contours découpés sans lissage.
  // Mémoire linéaire en RVB, sans arrondi subpixel sur les contours.
  function dot(x,y,col,a=1){
    x=round(x);y=round(y);
    if(x<0||y<0||x>=W||y>=H)return;
    const k=x+y*W;
    if(a>=1)buf[k]=col;
    else if(buf[k])buf[k]=mix(buf[k],col,a)
  }
  function box(x,y,w,h,col,a=1){
    let u=max(0,round(x)),v=min(W,round(x+w)),b=min(H,round(y+h));
    if(u>=v)return;
    for(let i=max(0,round(y));i<b;i++){
      let k=i*W+u,end=i*W+v;
      if(a>=1){if(end-k<18){while(k<end)buf[k++]=col}else buf.fill(col,k,end)}
      else for(;k<end;k++)if(buf[k])buf[k]=mix(buf[k],col,a)
    }
  }
  function line(x,y,u,v,col,a=1,w=1){
    let n=max(1,round(max(abs(x-u),abs(y-v))));
    for(let j=0;j<=n;j++){
      let xx=x+(u-x)*j/n,yy=y+(v-y)*j/n;
      if(w>1)box(xx,yy,w,w,col,a);else dot(xx,yy,col,a)
    }
  }
  function oval(x,y,r,h,col,a=1){
    x=round(x);y=round(y);h=round(h);
    for(let j=-h;j<=h;j++){
      let w=round(r*sqrt(max(0,1-(j/(h+.35))**2)));
      if(a===1&&x>=w&&x+w<W&&y+j>=0&&y+j<H){
        const center=(y+j)*W+x;
        for(let i=center-w;i<=center+w;i++)buf[i]=col
      }else box(x-w,y+j,2*w+1,1,col,a)
    }
  }
  function ring(x,y,r,h,col,a=1){
    let n=round(max(1,1.15*r*T));
    for(let i=0;i<n;i++)dot(x+sin(i*T/n)*r,y+cos(i*T/n)*h,col,a)
  }
  function gem(x,y,r,h,col,a=1){
    for(let j=-h;j<=h;j++){
      let w=round(r*(1-abs(j)/(h+.2)));box(x-w,y+j,2*w+1,1,col,a)
    }
  }
  function halo(x,y,r,h,color,a){
    for(let j=max(0,y-h);j<min(H,y+h);j++){
      let d=((j-y)/h)**2;
      for(let i=max(0,x-r);i<min(W,x+r);i++){
        let f=1-((i-x)/r)**2-d;
        if(f>0)dot(i,j,color,a*f*f)
      }
    }
  }
  function renderCanvas(w,h){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;
  }
  function brick(x,y,w,h,tone,seam){
    let edge=light(tone,-.23), glint=light(tone,.15),base=light(tone,-.08);
    box(x,y,w,h,seam);box(x+1,y,w-2,h-1,base);box(x,y+1,w-1,h-3,base);
    box(x+1,y+1,w-3,h-3,tone);
    box(x+1,y,w-3,1,glint);box(x,y+1,1,h-3,light(tone,.06));
    box(x+1,y+h-2,w-2,1,edge);box(x+w-2,y+2,1,h-4,base);
    if(rnd()<.42){
      let dx=num(2,w-5);box(x+dx,y,num(1,3),1,edge);dot(x+dx+1,y+1,glint);
    }
    for(let i=0;i<w*.55;i++){
      let xx=num(1,w-4),yy=num(1,h-3);
      box(x+xx,y+yy,min(w-xx-1,num(1,6)),1,rnd()<.5?base:glint,rnd()*.55)
    }
  }
  function ledge(x,y,w,h,tone){
    box(x-1,y-1,w+2,h+2,black);
    box(x,y,w,h,tone);box(x,y,w,1,light(tone,.32));
    box(x,y+1,1,h-1,light(tone,.15));
    box(x,y+h-1,w,1,light(tone,-.55));box(x+w-2,y+1,2,h-1,light(tone,-.3));
  }
  function steps(x,y,w){
    for(let i=0;i<4;i++)ledge(x-(w>>1)-3*i,y+3*i,w+6*i,3,light(P.stone,-.21+i*.06))
  }
  function skull(x,y){
    oval(x,y,5,5,black);oval(x,y-1,4,4,0xbdb6a4);box(x-3,y+1,7,4,0x897877);
    box(x-3,y-1,2,3,black);box(x+1,y-1,2,3,black);
    dot(x,y+2,black);for(let dx of [-2,0,2])box(x+dx,y+3,1,2,0xcac0a4);
  }
  function cross(x,y,h,m){
    const d=floor(h*.34),w=floor(h*.35);
    box(x-2,y-h-1,5,h+2,black);box(x-w-1,y-h+d-2,2*w+3,5,black);
    box(x-1,y-h,3,h,m);box(x-w,y-h+d-1,2*w+1,3,m);
    box(x-1,y-h,1,h,light(m,.25));box(x-w,y-h+d-1,w*2+1,1,light(m,.34));
    gem(x,y-h+d,2,2,iron);dot(x,y-h+d,pale)
  }
  function tomb(x,y,kind=0){
    oval(x,y+1,15,4,black,.65);
    const h=kind===1?24:19,tone=light(P.stone,.1);
    oval(x,y-h,9,8,black);box(x-10,y-h,21,h,black);
    oval(x,y-h,8,7,tone);box(x-8,y-h,17,h,tone);
    oval(x,y-h+1,6,5,P.rim);box(x-6,y-h+1,13,h-2,P.rim);
    if(kind===1){cross(x,y-h-5,13,tone);skull(x,y-h+4)}
    else cross(x,y-11,13,light(P.stone,.3));
    for(let j=0;j<2;j++)box(x-4,y-8+j*2,9-j*2,1,light(P.stone,-.2));
    ledge(x-11,y-4,23,4,P.stone)
  }
  function statue(x,y){
    oval(x,y,18,4,black,.65);
    let p=light(P.stone,.09);
    // Capuche et plis de la robe d'une sentinelle.
    ledge(x-13,y-8,26,8,p);
    for(let j=0;j<30;j++){
      let m=6+round(j*.19);
      box(x-m-1,y-38+j,m*2+3,1,black);
      for(let i=-m;i<=m;i++)dot(x+i,y-38+j,light(p,-.27+.25*sin(i*10/m)-i*.018));
    }
    for(let i=0;i<2;i++){
      let d=i===0?-1:1;
      line(x+8*d,y-37,x+d,y-28,black,1,4);
      line(x+8*d-2,y-37,x+d-2,y-28,p,1,3);
      line(x+8*d-1,y-37,x+d-1,y-28,light(p,.24));
    }
    oval(x,y-42,7,9,black);oval(x,y-42,6,8,p);oval(x,y-41,5,7,P.rim);
    oval(x,y-40,4,5,black);dot(x-2,y-40,ash);dot(x+1,y-40,ash);
    line(x-5,y-37,x,y-35,light(p,.36));line(x+5,y-37,x,y-35,light(p,.36));
    box(x-1,y-29,3,16,gold);box(x,y-29,1,16,pale);box(x-5,y-28,11,2,light(gold,.12));
    gem(x,y-32,2,3,pale)
  }
  function ironwork(x,y,w){
    for(let i=x;i<x+w;i+=9){
      let h=i%3===0?17:15;
      box(i-1,y-h,3,h,black);box(i,y-h,1,h,light(P.rim,.08));
      gem(i,y-h,2,5,black);line(i-1,y-h,i,y-h-3,P.stone)
    }
    box(x,y-9,w,3,black);box(x,y-9,w,1,P.rim);
  }
  function chain(x,y,u,v,sag=7){
    const n=max(1,round(Math.hypot(u-x,v-y)/6));
    let wide=abs(u-x)>abs(v-y);
    for(let i=0;i<=n;i++){
      let t=i/n,xx=x+(u-x)*t,yy=y+(v-y)*t+4*t*(1-t)*sag;
      let a=wide?5:i%2?2:3,b=wide?i%2?2:3:5;
      oval(xx,yy,a,b,black);
      oval(xx,yy,a-1,b-1,0x574e5a);
      oval(xx,yy,max(0,a-2),max(0,b-2),black);
      box(xx-2,yy-b+1,3,1,0xbca390);dot(xx-a+1,yy-1,0x9996a3);
    }
  }
  function rose(x,y,r,tones){
    oval(x,y,r+3,r+3,black);
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      let d=Math.hypot(i,j),t=(Math.atan2(j,i)+PI)*6/PI;
      if(d>r)continue;
      let col=tones[(floor(t)+floor(3*d/r))%tones.length];
      if(abs(t-round(t))<.085||abs(d-r*.74)<1||abs(d-r*.36)<.85)col=iron;
      dot(x+i,y+j,col);
    }
    ring(x,y,r+1,r+1,gold);gem(x,y,3,5,pale);
  }
  function vault(x,y,w,h,kind){
    const cool=crypt||S===1||S===4&&!blood;
    const red=blood||S===2||R===5;
    let tones=cool?[0xa5d9ff,0x725bd5,0xca79e2,0x4288cd,0x8beffc]:red?
      [0x9c2047,0xf4743e,0xb8204a,0xffcf73,0xeb4132]:
      [0xe46a4b,0x5886dc,0xc84875,0xf4c562,0x7063c7];
    // Arcs imbriqués et réseaux de plomb.
    const arch=(radius,ht,shade)=>{
      for(let j=0;j<ht;j++){
        let f=min(1,j/(radius*1.21));
        let m=round(radius*sqrt(1-(1-f)**2.12));
        box(x-m,y-ht+j,2*m+1,1,shade);
      }
    };
    arch(w+7,h+7,black);arch(w+6,h+6,P.stone);arch(w+5,h+5,P.rim);
    arch(w+3,h+3,black);arch(w+2,h+2,light(gold,-.32));arch(w,h,black);
    if(kind==='glass'||kind==='broken'){
      let m=max(3,round(w/3)),offset=num(0,3);
      for(let j=0;j<h;j++){
        let f=min(1,j/(w*1.2));
        let z=round(w*sqrt(1-(1-f)**2));
        for(let i=-z+1;i<z;i++){
          let v=abs(i),t=(j+v)%10;
          let gap=kind==='broken'&&((v+floor(j*1.51)+x)%27<9&&j>h*.33||v+j<14);
          let col=tones[(offset+floor((j+v)/10)+floor((h+j-v)/10)+5)%tones.length];
          if(t<1||(j-v)%10===0||v%m<1)col=iron;
          if(gap)col=j%19===0?P.sky:black;
          dot(x+i,y-h+j,col)
        }
      }
      rose(x,y-h+round(w*1.24),max(4,w-4),tones);
      halo(x,y-12,round(w*1.58),31,P.sky,.16)
    }else if(kind==='door'){
      for(let i=-w+3;i<w-2;i+=6){
        let ht=h-round(w*1.21*(1-sqrt(1-(i/w)**2)))-2;
        box(x+i-1,y-ht,4,ht-1,0x352137);
        box(x+i,y-ht,1,ht-1,0x986346);
        box(x+i+1,y-ht,1,ht-1,0x6a4243);
      }
      for(let j of [9,20]){
        box(x-w+1,y-j,2*w-1,4,black);box(x-w+2,y-j,2*w-3,1,P.stone);
        for(let i=-w+6;i<w;i+=8)dot(x+i,y-j+2,pale)
      }
      for(let i=0;i<6;i++)gem(x,y-16,9-i,12-i,[black,gold,iron,iron,black,P.drape][i]);
      box(x-1,y-18,3,6,pale);box(x-3,y-16,7,1,pale)
    }else if(kind==='skull'){
      for(let j=0;j<3;j++){
        for(let d of [-1,1])skull(x+d*5,y-6-j*11);
        box(x-w,y-j*11-1,w*2,1,P.rim);
      }
    }else if(kind==='hole'){
      for(let j=0;j<10;j++)dot(x+num(-w+1,w-1),y-num(4,24),P.sky,.5)
    }
    ledge(x-w-5,y,2*w+11,4,P.rim)
  }
  function fire(x,y,rad=4,ghost=false){
    flames.push({x,y,rad,ghost,phase:rnd()*T});
    const shade=ghost?0x48cbf6:blood?0xfe3810:0xff7c28;
    halo(x,y+5,rad*6+5,rad*6+4,shade,.33);
    if(rad>2)halo(x,y+20,rad*10,rad*8,shade,.2)
  }
  function sconce(x,y){
    box(x-2,y-8,5,8,black);box(x-1,y-7,1,6,gold);
    for(let j=0;j<=5;j++){
      box(x-j-1,y-3-j,j*2+3,1,black);
      box(x-j,y-3-j,j*2+1,1,j===4?gold:P.rim)
    }
    box(x-6,y-9,13,1,pale);
    fire(x,y-10,4,crypt||(S===1||S===4)&&!blood)
  }
  function votive(x,y){
    for(let i=-1;i<=1;i++){
      let xx=x+i*5,h=num(4,9)+(i===0?4:0);
      box(xx-2,y-h,5,h+1,black);box(xx-1,y-h,3,h,0xd19361);
      box(xx-1,y-h,1,h,0xffda98);box(xx+1,y-h,1,num(1,4),pale);
      fire(xx,y-h-1,1,crypt&&i===0)
    }
  }
  function fern(x,y,r,scarlet=false){
    let p=S===4?greens[4]:S===3?[0x121628,0x192534,0x2d3e51,0x4c666c,0x6d8899]:
      scarlet?[0x221020,0x41182c,0x672134,0xa62938,0xce4150]:
      S===1?[0x141128,0x231e40,0x332960,0x594171,0x96699f]:
      [0x13182a,0x183036,0x2d4550,0x486454,0x718657];
    for(let j=0;j<r*3;j++){
      let u=x+num(-r,r),v=y+num(-6,4);
      oval(u,v,4,3,p[0]);oval(u,v-1,3,2,p[1]);
      for(let i=0;i<4;i++){
        let dx=u+num(-2,3),dy=v-num(1,4);
        line(dx,dy,dx+num(1,3),dy-1,p[num(1,3)],1,2);dot(dx+2,dy-1,p[4])
      }
      if(scarlet&&rnd()<.15){oval(u,v-5,2,2,0xb31731);dot(u-1,v-6,0xff7081)}
    }
  }
  function rocks(x,y,r){
    for(let j=0;j<r;j++){
      let u=x+num(-r,r),v=y+num(-5,5),w=num(1,4);
      oval(u,v,w,2,black,.68);box(u-w+1,v-2,w*2-1,2,P.rim);box(u-w+1,v-3,w,1,P.stone)
    }
  }
  function pennant(x,y,len,wide){
    const w=wide?17:12;
    box(x-w+1,y-3,w*2-1,3,black);box(x-w+1,y-2,w*2-1,1,gold);
    gem(x-w,y-2,2,3,pale);gem(x+w,y-2,2,3,pale);
    flags.push({x,y,len,w,phase:rnd()*T})
  }
  function makeMist(){
    let fog=renderCanvas(156,33),g=fog.getContext('2d');
    for(let i=0;i<12;i++){
      let x=num(16,137),y=num(9,24),r=num(4,11);
      let h=g.createRadialGradient(x,y,1,x,y,r);h.addColorStop(0,P.fog+'45');h.addColorStop(1,P.fog+'00');
      g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r);
    }
    return fog;
  }
  function makeGlow(col){
    let h=renderCanvas(65,65),q=h.getContext('2d');
    const g=q.createRadialGradient(32,32,1,32,32,32);
    g.addColorStop(0,col+'f0');g.addColorStop(.28,col+'70');g.addColorStop(1,col+'00');
    q.fillStyle=g;q.fillRect(0,0,65,65);return h;
  }
  function ribbon(flag){
    let {w,len}=flag;
    let h=renderCanvas(2*w+6,len),g=h.getContext('2d');
    let tone=S===1?0x88244c:P.drape;
    // Les huit poses d’une bannière sont partagées par tous les portails.
    const frames=[];
    for(let k=0;k<8;k++){
      if(k)h=renderCanvas(2*w+6,len);
      g=h.getContext('2d');
      const img=g.createImageData(h.width,len),dest=img.data;
      for(let j=0;j<len;j++){
        let x=w+3+round((j/len)*2.5*sin(T*k/8-j*.16));
        let z=min(1,(len-j)/8),m=round(w*.57*z);
        for(let i=-m;i<=m;i++){
          let col=abs(i)===m?black:abs(i)===m-2?gold:light(tone,-.11+.18*sin(i-j*.06+.38*sin(T*k/8)));
          if(abs(i)<m-2&&j<len-7){
            const dy=j-round(len*.39);
            if((abs(i)<1&&abs(dy)<8)||(abs(i)<5&&dy===-3)||(abs(i)*2+abs(dy)===8))col=pale;
          }
          const q=4*(h.width*j+x+i);
          dest[q]=col>>16;dest[q+1]=(col>>8)&255;dest[q+2]=col&255;dest[q+3]=255
        }
      }
      g.putImageData(img,0,0);frames.push(h)
    }
    return frames
  }
  function flameStrip(blue){
    const sheet=renderCanvas(8*15,18),g=sheet.getContext('2d');
    const shades=blue?['#5026d8','#248dfa','#33ffff','#faffff']:['#a92419','#ff5510','#ffb72a','#fff8ab'];
    for(let f=0;f<8;f++){
      for(let j=0;j<4;j++){
        let top=2+round(sin(f*PI/2)*1.5)+j*3;
        let h=18-top,r=5-j;
        g.fillStyle=shades[j];
        for(let y=0;y<h;y++){
          let k=y/h,m=max(0,round(r*sin(k*PI*.93)*(.45+k*.72)));
          let off=round((1-k)*2.3*sin(f*PI/4-y*.57));
          g.fillRect(f*15+7+off-m,y+top,2*m+1,1)
        }
      }
    }
    return sheet;
  }
  // Maçonnerie, toitures d'ardoise, chevet et tours à pinacles.
  function wall(x,y,w,h,tone=P.rim){
    box(x-w-2,y-h-2,2*w+4,h+3,black);
    for(let j=0;j<h;j+=7){
      let dx=-w;
      while(dx<w){
        let size=min(w-dx,dx===-w&&j%2?10:19);
        if(w-dx-size<7)size=w-dx;
        brick(x+dx,y-h+j,size,7,light(tone,rnd()*.23-.22),iron);
        dx+=size
      }
    }
    for(let i=0;i<6;i++)box(x-w,y-h+i*2,w*2,2,black,.66-i*.1);
    box(x+w-4,y-h,4,h,black,.46);
    ledge(x-w-4,y-h-5,2*w+8,6,P.stone);
    ledge(x-w-3,y-5,w*2+6,6,P.stone)
  }
  function roof(x,y,w,h,top=0){
    const tone=[0x3c465e,0x423e68,0x5e3549,0x214759,0x265273][S];
    for(let j=0;j<h;j++){
      const radius=round(top+(w-top)*((j+1)/h)**1.39);
      box(x-radius-2,y-h+j,2*radius+5,1,black);
      for(let i=-radius;i<=radius;i++){
        const side=i/(radius+1),seam=j%6===0||(i+5*(floor(j/6)%2))%11===0;
        const k=(j%6===1?.06:0)+(.05*rnd())-(side>.29?.38:side<-.44?-.04:.04)-.1*side;
        const t=abs(side+.41)<.048||i===-radius?.21:abs(side-.31)<.034?-.36:seam?-.54:k;
        dot(x+i,y-h+j,light(tone,t))
      }
    }
    ledge(x-w-1,y,w*2+2,3,light(P.rim,-.27));
    if(top<3){
      line(x,y-h-8,x,y-h+4,iron,1,2);
      gem(x,y-h-7,2,6,gold);dot(x-1,y-h-7,pale)
    }
  }
  function buttress(x,y,h,w){
    const p=P.stone;
    box(x-w-2,y-h,w*2+4,h,black);
    for(let i=-w;i<=w;i++)box(x+i,y-h,1,h,light(p,-.6+.58*sin((i+w)/w*1.63+.39)));
    for(let i=-w+2;i<w;i+=4){
      box(x+i,y-h,1,h,iron,.8);box(x+i-1,y-h,1,h,light(p,.15),.6)
    }
    for(let j=12;j<h;j+=19)box(x-w,y-j,w*2,1,black,.62);
    for(let off of [h,h-6,13,9,4]){
      const u=w+(off===4||off===h?4:off===9?2:1);
      ledge(x-u,y-off,2*u+1,4,off===13?light(gold,-.23):p)
    }
    if(h>60){
      gem(x,y-27,6,9,black);gem(x,y-27,5,8,gold);gem(x,y-27,4,7,iron);
      gem(x,y-27,2,4,ash);dot(x-1,y-29,pale)
    }
  }
  function turret(x,y,h,d){
    const w=17;
    wall(x,y,w,h);
    roof(x,y-h-5,w+5,R===5?74:58);
    vault(x,y-h+39,8,31,S===1?'hole':'glass');
    if(S===1)ironwork(x-9,y-h+39,19);
    for(let v of [-1,1])buttress(x+w*v,y,h+6,4);
    ledge(x-w,y-h+43,2*w+1,4,P.rim);
    if(R===2||R===5||S===1)statue(x,y+2);
    else pennant(x,y-56,43,true);
    votive(x+(d*12),y+3)
  }
  function garland(x,y,len){
    const leaf=S===1?0x464677:0x305046;
    for(let i=0;i<len;i++){
      let m=x+round(2.5*sin(i*.33));
      box(m,y+i,2,1,black);
      if(rnd()<.42){
        const d=any([-1,1]);line(m,y+i,m+d*4,y+i+2,leaf,1,2);
        dot(m+d*3,y+i,light(leaf,.2));
        if(rnd()<(S===2?.41:.16)){
          oval(m,y+i,2,2,0xa21a37);dot(m,y+i-1,0xff8480)
        }
      }
    }
  }
  function gate(x,y){
    // L'arc central demeure ouvert et ses degrés indiquent la sortie nord.
    const width=R===2?98:R===5?133:108;
    const high=R===5?92:R===2?64:76;
    wall(x,y-5,width,high);
    if(R===1||R===4){
      for(let i=-width;i<=width-12;i+=19){
        brick(x+i,y-18-high,12,10,P.rim,black);
        ledge(x+i-1,y-21-high,14,4,P.stone)
      }
    }else roof(x,y-high-10,width+3,30,width-14);
    for(let d of [-1,1]){
      const u=x+d*(width-5);
      vault(x+66*d,y-20,12,high-26,R===2?'broken':'glass');
      if(R===5)vault(x+97*d,y-20,10,high-27,'glass');
      if(R===1||R===5||S===2)turret(u,y,98+S*7);
      else{
        buttress(u,y,high+13,9);
        roof(u,y-high-14,13,39);
        if(R===4)statue(u,y+4);
        else sconce(u,y-41)
      }
      chain(u,y-54,x+47*d,y-61,20);
      for(let j=0;j<4;j++)garland(u+d*num(3,14),y-num(50,74),num(9,43));
      if(S===1)tomb(u+d*30,y+1,1);
      else fern(u+d*24,y+1,16,S===2);
      rocks(u+d*8,y+5,18);
      if(R===2)rocks(u-d*16,y+2,22);
      else if(width<124)fern(u-d*18,y+3,13,R===1||R===3)
    }
    wall(x,y-3,42,high+24,light(P.rim,.05));
    roof(x,y-high-32,49,R===5?65:45,4);
    cross(x,y-high-(R===5?96:77),17,gold);
    const ht=R===5?68:56;
    vault(x,y-7,27,ht,'hole');
    for(let j=0;j<31;j++){
      let w=round(27*(1-j/37));
      box(x-w,y-8-j,w*2,1,light(P.rim,-.4-j*.018));
      if(!(j%5))box(x-w,y-8-j,w*2,1,black,.6);
    }
    for(let i=-22;i<24;i+=5){
      const h=ht-4-round(i*i/28);
      box(x+i,y-7-h,3,14,black);
      box(x+i,y-7-h,1,13,P.stone);
      gem(x+i+1,y+5-h,2,4,gold)
    }
    rose(x,y-ht-27,12,S===1?[0x766ad4,0x9fe5ff,0x8357a6,0x4077b4]:[0xbc2545,0xffcb74,0x79539f,0xeb7054]);
    steps(x,y-4,56);
    for(let d of [-1,1]){
      let m=x+42*d;
      buttress(m,y+3,high+38,8);
      roof(m,y-high-36,12,31);
      sconce(m,y-16);
      if(R===2||R===4)pennant(x+65*d,y-60,47,true);
      if(R===3||R===5)statue(x+66*d,y+4);
      if(R!==3)garland(m+9*d,y-61,num(14,32));
      votive(x+32*d,y+6)
    }
    if(R===3){
      ledge(x-19,y-22,39,20,blood?0x803641:P.rim);
      ledge(x-23,y-25,47,5,P.stone);skull(x,y-12);
      for(let d of [-1,1])votive(x+d*16,y-27);
      fire(x,y-26,5,crypt)
    }
  }
  function chapel(x,y){
    wall(x,y-8,38,49);
    roof(x,y-62,43,42,13);cross(x,y-103,19,gold);
    vault(x,y-9,15,37,S===1?'skull':'door');
    steps(x,y-8,30);
    for(let d of [-1,1]){
      const u=x+31*d;
      buttress(u,y-2,65,6);sconce(u,y-24);
      fern(u+d*6,y,10,S===2);rocks(u,y+2,11);
      garland(u-d*4,y-42,num(13,28))
    }
  }
  function watch(x,y){
    // Maison à colombages et lucarne.
    wall(x,y-3,40,41,0x83625c);
    wall(x+22,y-45,6,42);smoke.push([x+22,y-93]);
    roof(x,y-49,46,29,30);
    for(let i of [-39,-16,16,39]){
      box(x+i-2,y-46,5,42,black);box(x+i-1,y-46,3,40,0x623b36);box(x+i-1,y-45,1,40,0xab6750)
    }
    for(let d of [-1,1]){
      let u=x+27*d;
      box(u-8,y-35,17,22,black);
      for(let i of [-6,1])for(let j of [-33,-23]){
        box(u+i,y+j,5,8,0xf89234);box(u+i,y+j,5,3,0xffdb7a);
        dot(u+i+2,y+j+6,0xffbb4e)
      }
      ledge(u-10,y-12,21,3,0x76504b);halo(u,y-22,18,24,0xff701d,.44);
      fern(u+d*11,y,11,true)
    }
    vault(x,y-6,10,28,'door');roof(x,y-38,19,30,1);
    rose(x,y-48,5,[0xffb84b,0xdd7146,0xfbd776]);ledge(x-13,y-3,27,4,P.stone)
  }
  // Vieux ifs de Vesper. Chaque ramure se sépare en branches noueuses.
  const greens=[
    [0x111722,0x142932,0x1d3d40,0x275549,0x3f7057,0x68945c,0xa6b869],
    [0x141528,0x27223e,0x39345a,0x454577,0x536198,0x8180ae,0xadadd1],
    [0x1b1121,0x381527,0x5d1a31,0x882439,0xb4353b,0xdd4c39,0xf9944c],
    [0x101324,0x192133,0x1d3447,0x2f485a,0x476075,0x617c8e,0x84a8ab],
    [0x0e142b,0x12223b,0x173b4c,0x145964,0x37868d,0x75b6ae,0xadedd5]
  ];
  function leaves(x,y,k,p){
    for(let i=0;i<k;i++){
      const a=i*T/k,u=round(x+k*.72*cos(a)),v=round(y+k*.47*sin(a));
      const size=num(4,8);
      oval(u,v,size,size-2,p[0]);oval(u,v-1,size-1,size-3,p[1])
    }
    oval(x,y,k,k*.68,p[1]);
    for(let i=0;i<k*3;i++){
      const a=rnd()*T,r=sqrt(rnd()),u=round(x+k*r*cos(a)),v=round(y+k*.6*r*sin(a));
      const rank=max(1,min(4,round(2.5-(u-x)/k*.45-(v-y)/k*2+rnd()-.5)));
      const size=num(3,5);
      oval(u,v,size,2,p[rank-1]);oval(u-1,v-1,size-1,2,p[rank]);
      for(let j=0;j<4;j++){
        let dx=u+num(-4,3),dy=v-num(1,4);
        line(dx,dy,dx-1,dy+1,p[rank+1],1,2);
        if(rnd()<.42)box(dx-1,dy,2,1,p[rank+2])
      }
    }
  }
  function oak(x,y,bare,flavor){
    const palette=greens[(S===0&&flavor%6===4)?2:S];
    const bark=[0x110e1c,0x291e2a,0x3e2e38,0x63434a,0x905e49,0xad8262];
    let crowns=[];
    function limb(u,v,a,len,r,n){
      let dx=round(u+cos(a)*len),dy=round(v+sin(a)*len);
      let count=round(len);
      for(let j=0;j<count;j++){
        let f=j/len,b=max(1,round(r*(1-.45*f)));
        let cx=round(u+f*(dx-u)+r*.43*sin(f*PI*2)),cy=round(v+f*(dy-v));
        oval(cx,cy,b+1,max(1,b*.6),bark[0]);
        for(let i=-b;i<=b;i++){
          let z=sin(i*1.67+j*.24)+cos(i*2-j*.37)-i/b;
          box(cx+i,cy,1,2,bark[max(1,min(5,round(z*.78+2.42)))])
        }
      }
      if(n){
        limb(dx,dy,a-rnd()*.7-.25,len*.72,r*.62,n-1);
        limb(dx,dy,a+rnd()*.7+.25,len*.68,r*.61,n-1);
      }else crowns.push([dx,dy])
    }
    for(let d of [-1,1]){
      for(let i=0;i<4;i++)limb(x,y-5,d===1?i*.21:PI-i*.23,num(11,24),5,0);
      limb(x,y-27,d===1?-.61:PI+.54,28,5,2)
    }
    limb(x,y,-1.59,39,11,2);
    if(!bare){
      crowns.sort((a,b)=>b[1]-a[1]);
      for(let [u,v] of crowns){
        const k=num(11,16);
        leaves(u,v,k,palette);
        if(S===4)wisteria(u-k,v+2,k*2,16)
      }
      leaves(x-4,y-56,18,palette);leaves(x+7,y-71,14,palette)
    }else{
      for(let [u,v] of crowns){
        for(let j=0;j<4;j++)line(u,v,u+num(-11,11),v-num(3,15),bark[j]);
        if(rnd()<.22)garland(u,v,num(8,19))
      }
      if(flavor%2){line(x+22,y-45,x+22,y-31,black);lantern(x+22,y-29)}
    }
    fern(x-6,y,9,flavor%3===0);rocks(x+7,y+3,8)
  }
  function pine(x,y){
    const p=greens[S];
    box(x-6,y-75,13,76,black);box(x-4,y-75,9,76,0x3b242e);box(x-3,y-75,2,75,0x784c47);
    const n=num(5,7);
    for(let i=0;i<n;i++){
      const w=(n-i)*4+3;
      for(let d of [-1,1]){
        for(let j=w;j>=0;j--){
          const xx=x+d*j,yy=y-i*12-18-round((w-j)*.69);
          const z=num(0,6);
          box(xx,yy-5,1,9+z,p[0]);box(xx,yy-5,1,7+z,p[1]);box(xx,yy-6,1,5+z,p[2]);
          const u=j%6===0?2:3;
          box(xx,yy-6,1,z+1,p[u]);box(xx,yy-7,1,num(1,4),p[d===1?3:4]);
          if(rnd()<.35)box(xx,yy-8,1,2,p[d===1?4:5])
        }
      }
    }
    fern(x-4,y,7,S===2)
  }
  function lantern(x,y){
    box(x-5,y-6,11,13,black);
    box(x-4,y-5,9,10,ash);box(x-3,y-4,5,7,S===1||S===4?0xc6faff:pale);
    for(let d of [-2,2])box(x+d,y-5,1,10,iron);
    gem(x,y-7,6,3,iron);box(x-6,y-7,13,1,gold);gem(x,y+7,2,2,gold);
    flames.push({x,y,rad:0,ghost:S===1||S===4,phase:rnd()*T})
  }
  function post(x,y,kind){
    if(kind===0){
      ledge(x-7,y-5,15,6,P.stone);ledge(x-4,y-9,9,4,P.rim);
      box(x-2,y-52,5,43,black);box(x-1,y-52,1,43,gold);
      for(let i of [18,43,48])ledge(x-3,y-i,7,3,gold);
      gem(x,y-55,3,6,gold);
      for(let d of [-1,1]){
        line(x,y-49,x+d*13,y-49,black,1,2);
        line(x,y-48,x+d*12,y-48,P.stone);
        line(x,y-38,x+d*10,y-48,black,1,2);
        lantern(x+d*10,y-39)
      }
    }else{
      buttress(x,y,27,6);sconce(x,y-23);
      if(kind===2){cross(x,y-28,16,gold);fern(x+9,y,8,true)}
    }
  }
  function cluster(x,y,k){
    if(k%3===2){
      wall(x,y,29,14);ironwork(x-29,y-19,58);
      buttress(x-26,y,36,5);rocks(x+22,y,8)
    }else if(k%3===1){
      tomb(x-13,y-8,1);tomb(x+14,y);fern(x-3,y,13,S===2);votive(x+19,y+2)
    }else{
      statue(x,y);votive(x-13,y+1);fern(x+13,y,8,S!==1)
    }
  }
  // Les Forges de l’Éclipse. Les viroles de cuivre et les boulons restent
  // gravés dans le décor. Seules les coulées, la fumée et les braises bougent.
  const steel=0x304151,copper=0xa65d3e,ember=0xff6722;
  function girder(x,y,w,tone=steel){
    ledge(x-w,y,2*w+1,6,tone);
    box(x-w+1,y+1,2*w-1,1,black,.52);
    for(let i=3;i<2*w;i+=8){
      box(x-w+i-1,y+2,3,3,black);
      box(x-w+i-1,y+2,2,2,gold);dot(x-w+i-1,y+2,pale)
    }
  }
  function pipe(x,y,w,h,tone){
    box(x-w-2,y-h,w*2+5,h,black);
    for(let dx=-w;dx<=w;dx++){
      const z=dx/w;
      box(x+dx,y-h,1,h,light(tone,-.25-.19*z+.34*cos(z*4)+.32*cos(z*9+4)));
    }
    box(x+w,y-h,1,h,0xcb794d);
    box(x-w,y-h,1,h,0x8292ae);
    for(let j=12;j<h-10;j+=22){
      box(x-w,y-j,w*2,2,black,.83);box(x-w,y-j+2,w*2,1,P.stone,.58)
    }
  }
  function chimney(x,y,w,h,lit=true){
    const top=y-h;
    pipe(x,y,w,h,steel);
    for(let j of [y-6,y-19,top+14,top+3])girder(x,j,w+3,j===top+14?copper:steel);
    // Bouche ovale vue de haut. Reflets sur la couronne et écailles de suie.
    oval(x,top,w+4,6,black);oval(x,top,w+3,5,P.stone);oval(x,top,w,4,iron);
    if(lit){
      oval(x,top+1,w-2,2,ember);box(x-w+4,top+1,w*2-7,1,pale);
      smoke.push([x,top]);fire(x,top,3)
    }
    for(let i=-1;i<=1;i++){
      const u=x+i*5,j=top+26;
      box(u-2,j-1,4,16,black);box(u-1,j,2,14,lit?ember:P.rim);
      if(lit)box(u-1,j+6,2,7,pale)
    }
    if(lit)halo(x,top+33,22,22,ember,.38)
  }
  function sunwheel(x,y,r,eclipse=false){
    // Une couronne dentée entoure le disque noir de l’éclipse.
    for(let i=0;i<12;i++){
      const a=i*T/12,dx=sin(a),dy=cos(a);
      line(x+dx*r-3,y+dy*r-3,x+dx*(r+3)-3,y+dy*(r+3)-3,black,1,7);
      box(x+dx*(r+2)-2,y+dy*(r+2)-2,5,5,copper);
      box(x+dx*(r+2)-2,y+dy*(r+2)-2,4,1,pale)
    }
    for(let [i,k] of [black,copper,gold,steel,black].entries())oval(x,y,r+1-i,r+1-i,k);
    if(eclipse){
      oval(x,y,r-4,r-4,ember);oval(x,y+1,r-6,r-6,pale);
      oval(x,y-2,r-8,r-8,black);
      ring(x,y-2,r-8,r-8,copper);
      for(let d of [-1,1])gem(x+d*(r-5),y,3,7,0xffedb5);
      halo(x,y+r-8,r+9,15,ember,.32);fire(x,y+r-5,0)
    }else{
      for(let j=0;j<6;j++){
        const u=x+(r-4)*cos(j*PI/3),v=y+(r-4)*sin(j*PI/3);
        line(x-1,y-1,u-1,v-1,copper,1,3);line(x,y-1,u,v-1,gold)
      }
      oval(x,y,5,5,black);oval(x,y,4,4,gold);
      gem(x,y,3,4,iron);gem(x,y,2,2,ash)
    }
  }
  function hearth(x,y,w,h){
    vault(x,y,w,h,'hole');
    for(let i=1;i<h;i++){
      const n=round((w-1)*sqrt(1-max(0,1-i/(w*1.25))**2));
      const shade=i<h*.5?mix(0x731a24,ember,i*2/h):mix(ember,0xffec93,2*i/h-1);
      box(x-n,y-h+i,2*n+1,1,shade);
      if(i<h*.8&&rnd()<.6)box(x+num(-n,n),y-h+i,1,2,pale)
    }
    for(let i=-w+4;i<w-1;i+=7){
      const j=y-h+round(i*i/(w*1.37));
      box(x+i-1,j,3,y-j,black);box(x+i-1,j,1,y-j,copper);
      gem(x+i,y-7,2,4,black)
    }
    halo(x,y-5,w+20,32,ember,.44);
    for(let i=-1;i<=1;i++)fire(x+round(i*w*.55),y-1,3)
  }
  function spill(x,y,h){
    // Un canal de fonte plonge dans le moule.
    ledge(x-7,y-h-5,15,7,copper);box(x-5,y-h-3,11,h+3,black);
    box(x-4,y-h-1,9,h,0xce3420);box(x-3,y-h,7,h,0xff8118);
    box(x-2,y-h-1,4,h,0xffdc5d);
    oval(x,y,14,6,black);oval(x,y,13,5,copper);oval(x,y,11,4,ember);
    oval(x,y-1,9,3,pale);box(x-5,y-2,9,2,0xffffac);
    halo(x,y-3,29,25,ember,.42);spouts.push([x,y,h])
  }
  function foundry(x,y){
    const bridge=R===1,core=R===5;
    const width=bridge?142:core?151:123;
    if(bridge){
      // Viaduc suspendu à deux pylônes.
      for(let j of [-3,-1,1,3]){
        let u=x+36*j;
        wall(u,y-1,36,55,steel);hearth(u,y-7,24,38)
      }
      ironwork(x-width,y-63,2*width);girder(x,y-64,width+4,copper);
      chain(x-100,y-133,x+100,y-133,53)
    }else{
      for(let d of [-1,1]){
        const u=x+d*(width-20);
        chimney(u+d*14,y-3,10,core?145:190);
        chimney(u-d*12,y-8,9,core?194:149);
        chimney(u-d*44,y-23,13,core?125:99);
        chain(u+d*14,y-112,x+d*43,y-96,42)
      }
      wall(x,y-4,width,59,steel);
      girder(x,y-63,width+3,copper)
    }
    for(let d of [-1,1]){
      const u=x+d*(bridge?104:width-18);
      if(bridge){
        wall(u,y-4,15,136,steel);girder(u,y-143,20,copper);
        for(let i of [-11,11])pipe(u+i,y-8,4,130,steel);
        roof(u,y-144,21,49,1);
        chain(u,y-132,u+d*63,y-3,27);
        pennant(u,y-114,43,true);
        sunwheel(u,y-41,15)
      }else{
        hearth(u,y-9,15,44);
        for(let v of [-1,1])pipe(u+21*v,y,5,66,copper);
        girder(u,y-70,28);spill(u,y+4,16)
      }
      rocks(u+d*18,y+4,14)
    }
    if(bridge){
      wall(x,y-6,43,66,steel);vault(x,y-7,26,47,'door');
      girder(x,y-83,49);sunwheel(x,y-67,14);steps(x,y-6,56)
    }else{
      wall(x,y-6,core?67:55,core?116:84,steel);
      const k=core?126:96;
      for(let d of [-1,1]){
        const u=x+d*(core?61:50);
        buttress(u,y,k,9);roof(u,y-k,15,49);
        if(core)chain(u,y-k+4,x+d*23,y-13,16);
        else chimney(u+d*23,y-4,9,76,false);
        sconce(u,y-13)
      }
      girder(x,y-k,50,copper);
      if(core){
        sunwheel(x,y-99,37,true);hearth(x,y-11,30,44);
        for(let d of [-1,1])spill(x+d*43,y+4,46);
        steps(x,y-7,49)
      }else{
        sunwheel(x,y-84,22);hearth(x,y-24,28,30);
        girder(x,y-21,35);spill(x,y+3,19)
      }
    }
    for(let d of [-1,1]){
      const u=x+d*(bridge?54:core?86:46);
      if(bridge){
        pipe(u,y-3,9,86,copper);girder(u,y-9,11);girder(u,y-92,11);
        spill(u,y+4,29)
      }else if(core)sunwheel(u,y-37,10);
      else pennant(u,y-55,32,false)
    }
  }
  function abbey(x,y){
    const ruin=R===2;
    for(let d of [-1,1]){
      const u=x+d*92,h=ruin?(d<0?97:63):87;
      wall(u,y-5,36,h);
      if(ruin){
        for(let i=-2;i<3;i++){
          for(let j=0;j<2-i*d;j++)brick(u+i*14-7,y-h-17-j*7,14,7,P.stone,black)
        }
        rocks(u,y-h-12,31)
      }else roof(u,y-h-10,40,59,8);
      vault(u,y-12,15,h-21,ruin?'broken':'glass');
      buttress(u+d*33,y,h+10,7);
      if(ruin)statue(u+21*d,y+1);
      else chimney(u+d*38,y-4,8,68);
      chain(u+d*33,y-h+5,x+d*39,y-89,32);
      rocks(u,y+3,24);votive(u,y+1)
    }
    wall(x,y-4,54,104);
    if(ruin){
      for(let d of [-1,1]){
        for(let i=0;i<5;i++){
          ledge(x+d*(50-i*7)-6,y-115-i*5,13,6,P.stone)
        }
      }
      vault(x,y-6,27,51,'hole');steps(x,y-6,57);
      rose(x,y-86,21,[0xecaa59,0x177785,0x9feced,0x358eb3]);
      sunwheel(x,y-86,10)
    }else{
      roof(x,y-113,59,57,9);cross(x,y-170,19,gold);
      vault(x,y-11,24,79,'glass');sunwheel(x,y-56,18);
      ledge(x-22,y-24,45,21,blood?0x813043:0x317480);ledge(x-26,y-27,53,5,P.stone);
      if(blood)skull(x,y-13);else cross(x,y-6,14,pale);
      fire(x,y-28,4,crypt)
    }
    for(let d of [-1,1]){
      const u=x+d*48;
      buttress(u,y+3,126,9);roof(u,y-125,14,41);
      pennant(u,y-79,42,true);sconce(u,y-13);
      if(ruin)spill(u+d*17,y+2,19);
      else votive(x+d*17,y-29)
    }
  }
  function smelter(x,y,i){
    if(i%3===0){
      // Creuset suspendu entre deux montants.
      for(let d of [-1,1]){
        pipe(x+24*d,y,3,33,steel);chain(x+24*d,y-32,x+11*d,y-16,3)
      }
      for(let j=0;j<=16;j++){
        const w=10+round(.31*j);
        box(x-w,y-1-j,2*w+1,1,black);box(x-w+1,y-1-j,2*w-1,1,j===10?gold:steel)
      }
      oval(x,y-18,16,6,black);oval(x,y-18,15,5,gold);
      oval(x,y-18,13,4,ember);oval(x,y-17,10,2,pale);
      fire(x,y-18,3);smoke.push([x,y-18])
    }else if(i%3===1){
      wall(x,y,16,23,steel);hearth(x,y-5,9,18);
      girder(x,y-36,22);rocks(x-13,y+1,12)
    }else{
      wall(x,y,28,16,steel);girder(x,y-21,32);
      sunwheel(x+12,y-12,10);pipe(x-19,y-5,4,30,copper);rocks(x-13,y,12)
    }
  }
  // Observatoire de minuit. Les côtes en laiton soulignent les facettes
  // des dômes. Les aiguilles et les lunes seront animées après le dessin.
  const teal=0x65efef,ice=0xd5feff,night=0x182043;
  function wisteria(x,y,width,height){
    const blooms=[0x302450,0x554088,0x8954ae,0xbc85d9,0xf1bcf4];
    for(let i=0;i<width;i+=num(2,5)){
      const u=x+i,v=y+num(-2,3),h=num(3,height);
      oval(u,v,4,3,greens[4][1]);oval(u-1,v-1,4,2,greens[4][3]);
      line(u-2,v-2,u+1,v-3,greens[4][5]);
      if(rnd()<.17)continue;
      line(u,v,u+2,v+h,night,1,2);
      for(let j=h;j>=0;j-=2){
        const off=u+num(-1,1)+round(2*j/h),r=j>h*.64?1:2;
        const shade=num(0,2);
        oval(off,v+j,r,2,blooms[shade]);
        box(off-1,v+j-1,r+1,2,blooms[shade+1]);
        dot(off-1,v+j-1,blooms[shade+2])
      }
    }
  }
  function moon(x,y,r,side){
    oval(x,y,r+2,r+2,black);oval(x,y,r+1,r+1,gold);
    oval(x,y,r,r,pale);oval(x+side*round(r*.38),y-round(r*.29),r-1,r-1,night);
    gem(x+side*round(r*.49),y-1,2,4,teal);dot(x+side*round(r*.49),y-2,ice)
  }
  function dome(x,y,r,h){
    const segments=r>=36?5:3;
    for(let j=0;j<h;j++){
      const v=y-h+j,wide=round(r*sqrt(1-((h-j-1)/h)**2));
      box(x-wide-2,v,2*wide+5,1,black);
      for(let i=-wide;i<=wide;i++){
        const side=i/wide,a=Math.asin(side)*segments*2/PI;
        const seam=abs(a-round(a))*wide/segments;
        const tiles=(j%6===0||abs(i+floor(j/6)*3)%9===0);
        const lum=1.02-(side+.36)**2*.67-j/h*.68;
        const metal=seam<.58?(a>round(a)?0x825049:pale):seam<1.6?black:null;
        const tile=mix(night,0x39afc1,min(1,max(.04,lum+rnd()*.14-(tiles?.24:0))));
        dot(x+i,v,metal||tile)
      }
    }
    ledge(x-r-2,y,r*2+5,5,gold);
    ledge(x-r-1,y+4,r*2+3,4,P.rim);
    for(let i=-r+4;i<r;i+=8)gem(x+i,y+4,2,3,pale);
    ledge(x-6,y-h-4,13,5,gold);
    line(x-1,y-h-20,x-1,y-h-6,black,1,3);
    line(x,y-h-20,x,y-h-6,pale);
    if(r>25)moon(x,y-h-17,8,1);
    else {gem(x,y-h-15,4,7,gold);gem(x,y-h-16,2,4,ice)}
  }
  function dial(x,y,r){
    const col=blood?0xff7767:teal;
    for(const [d,c] of [[6,black],[5,P.stone],[4,P.rim],[2,gold],[1,pale],[0,black],[-2,night]])
      oval(x,y,r+d,r+d,c);
    for(let j=0;j<r*3;j++){
      const a=rnd()*T,b=r*sqrt(rnd())*.92;
      dot(x+b*cos(a),y+b*sin(a),any([P.sky,ice,gold]),.6)
    }
    ring(x,y,r-5,r-5,gold);ring(x,y,r-8,r-8,0x507399);
    const count=r<26?24:60;
    for(let i=0;i<count;i++){
      const u=sin(T*i/count),v=cos(T*i/count);
      const n=i%(count/12)===0?6:3;
      line(x+(r-n)*u,y+(r-n)*v,x+(r-1)*u,y+(r-1)*v,n===6?pale:gold);
      if(n===6)gem(x+(r-5)*u,y+(r-5)*v,2,2,i%5?col:pale)
    }
    for(let i=0;i<8;i++){
      const a=i*T/8,start=r*.12,end=i%2?r*.41:r*.65;
      line(x+start*cos(a),y+start*sin(a),x+end*cos(a),y+end*sin(a),gold)
    }
    ring(x,y,r*.54,r*.54,col);
    oval(x,y,6,6,gold);oval(x,y,5,5,night);gem(x,y,3,4,ice);
    halo(x,y,r,r,col,.27);
    dials.push({x,y,r})
  }
  function telescope(x,y,s){
    // Le fût se prolonge en diagonale vers l’objectif en cristal.
    for(const d of [-1,0,1]){
      line(x-1,y-29,x+d*14-1,y-3,black,1,4);
      line(x,y-29,x+d*14,y-2,gold,1,2);
      line(x,y-29,x+d*14,y-2,pale)
    }
    oval(x,y-29,9,10,black);oval(x,y-30,7,8,gold);oval(x,y-30,5,6,P.rim);
    for(let i=-21;i<=35;i++){
      const u=x+s*i,v=y-33-round(i*.56),w=i< -12?3:i<12?6:9;
      const collar=i===-21||abs(i+12)<2||abs(i-12)<2||i===32;
      for(let j=-w-1;j<=w+1;j++){
        const tone=collar?0xcc8842:i>=12?0x2a6085:0xb98356;
        dot(u,v+j,abs(j)>w?black:light(tone,-.19+.44*sin(PI*(j+w)/w-.1)))
      }
    }
    for(let i=0;i<4;i++)oval(x+s*(34+i),y-52,6,11,[black,gold,pale,black][i]);
    oval(x+s*37,y-52,4,9,0x2c6294);oval(x+s*38,y-53,3,6,teal);
    oval(x+s*38,y-55,2,3,ice);halo(x+s*37,y-52,13,19,teal,.29)
  }
  function stargazer(x,y,i){
    if(i%6===0){
      // Une sphère armillaire sur un socle de marbre.
      buttress(x,y,18,8);
      const v=y-34;
      oval(x,v,18,18,black);oval(x,v,17,17,gold);oval(x,v,15,15,night);
      ring(x,v,11,15,0x437998);ring(x,v,15,6,0x437998);
      oval(x,v,8,8,0x1e5494);oval(x-2,v-2,6,6,0x2488b9);
      oval(x-3,v-4,4,3,teal);box(x-4,v-5,3,2,ice);
      for(let j=0;j<120;j++){
        const a=T*j/120,u=22*sin(a),h=6*cos(a);
        const dx=.86*u+.5*h,dy=.86*h-.5*u;
        if(h<0&&abs(u)<17)continue;
        dot(x+dx,v+dy+1,black);dot(x+dx,v+dy,h<0?gold:pale)
      }
      gem(x+11,v-5,3,4,gold);gem(x+11,v-6,1,2,ice);
      halo(x,v,20,20,P.sky,.24);
      fern(x-10,y+2,9);fern(x+9,y+2,6)
    }else if(i===3){
      wall(x,y,20,12);telescope(x,y-2,-1)
    }else if(i%3===1){
      buttress(x,y,25,7);moon(x,y-36,10,i%2?1:-1);
      fern(x-11,y,7);wisteria(x-17,y-14,13,10)
    }else{
      wall(x,y,29,16);ironwork(x-29,y-19,58);
      buttress(x-26,y,36,5);wisteria(x-28,y-20,55,18);rocks(x+17,y,9)
    }
  }
  function lookout(x,y,r,h){
    wall(x,y,r,h);
    dome(x,y-h-8,r+4,r+6);
    vault(x,y-12,8,min(h-23,42),'glass');
    for(let d of [-1,1])buttress(x+r*d,y,h+4,4);
    if(r>=21)moon(x,y-h+16,8,-1)
  }
  function observatory(x,y){
    const grand=R===5,garden=R===2,zodiac=R===3,spire=R===4;
    const w=grand?142:garden?111:128,h=grand?83:garden?54:69;
    wall(x,y-5,w,h);
    roof(x,y-h-14,w+6,23,w-19);
    for(const d of [-1,1]){
      const u=x+d*(w-6);
      if(garden){
        oak(u,y-1,false,1);lookout(u,y-2,15,h+18)
      }else if(spire||R===1){
        turret(u,y-1,h+(d<0?21:8),d);
      }else lookout(u,y-2,grand?20:17,h+(grand?28:10));
      for(let j=0;j<2;j++){
        const a=x+d*(grand?67+j*23:49+j*24);
        if(zodiac){
          rose(a,y-49,9,blood?[0x912239,0xe73947,0xcd4635,0xff9638]:[0x3067ad,teal,0x8c74eb,0xbdeeff]);
          moon(a,y-21,8,d)
        }else vault(a,y-13,7,garden?30:44,'glass')
      }
      if(!spire)wisteria(x+d*(w-38)-24,y-h-11,48,garden?30:17);
      if(garden||grand)wisteria(u-18,y-23,34,17);
      fern(u+d*13,y+1,13);
    }
    if(garden){
      // La glycine encadre la lune et forme une galerie ouverte.
      wall(x,y-7,37,84);dome(x,y-102,41,31);
      vault(x,y-9,21,54,'hole');moon(x,y-37,16,1);
      wisteria(x-38,y-69,76,23);
    }else{
      const b=grand?54:spire?30:39,ht=grand?118:spire?145:zodiac?96:90;
      wall(x,y-4,b,ht);
      if(spire){
        roof(x,y-ht-10,b+8,62);
        vault(x,y-79,13,53,'glass');
        dial(x,y-41,24)
      }else{
        dome(x,y-ht-13,b+6,grand?61:43);
        if(grand){
          for(let k=-3;k<=3;k++)vault(x+k*14,y-91,4,17,'glass');
          dial(x,y-48,37)
        }else{
          vault(x,y-10,15,43,zodiac?'hole':'door');
          if(zodiac)rose(x,y-32,14,blood?[0xa73927,0xfb702a,0xffd975,0x902238]:[0x2785a6,0xc0eaff,0x8679d5,0x63cade]);
          dial(x,y-70,16)
        }
      }
      for(const d of [-1,1]){
        const u=x+d*b;
        buttress(u,y-3,ht+14,6);
        roof(u,y-ht-17,11,26);
        if(zodiac||grand)pennant(u,y-ht+11,40,false)
      }
    }
    steps(x,y-10,grand?81:53);
    for(const d of [-1,1]){
      const u=x+d*(grand?55:36);
      buttress(u,y+2,29,8);sconce(u,y-22);
      if(R===1||spire)telescope(x+78*d,y+3,d);
      else if(grand)moon(x+89*d,y-75,10,-d)
    }
  }
  function clockwork(c,left,top,g,t,opacity){
    c.globalAlpha=opacity;
    for(const {x,y,r} of g.dials){
      const u=left+x,v=top+y;
      // Axe plus lent que le passage des deux satellites sur l’orbite.
      for(const [speed,offset,length] of [[.016,-.71,.42],[.19,.47,.8]]){
        const a=t*speed+offset,m=round(length*r),dx=sin(a),dy=cos(a);
        for(let k=1;k>=0;k--){
          c.fillStyle=k?'#160f2c':'#ffd987';
          for(let i=4;i<=m;i++)c.fillRect(u+round(dx*i)-k,v-round(dy*i)-k,1+2*k,2+2*k)
        }
      }
      for(const d of [-1,1]){
        const a=t*.54,x=u+round(d*cos(a)*r*.54),y=v+round(d*sin(a)*r*.54);
        c.drawImage(glows[d<0?0:1],x-10,y-10,21,21);
        c.fillStyle=d<0?'#ffe5a0':'#baffff';
        c.fillRect(x-1,y-2,3,5);c.fillRect(x-2,y-1,5,3);
        c.fillStyle='#ffffff';c.fillRect(x-1,y-1,2,2)
      }
    }
  }
  // Atlas borné, partagé entre tous les exemplaires d'un motif dans le secteur.
  function sprite(kind,i){
    const key=kind+'#'+i;
    if(cache.has(key))return cache.get(key);
    const wide=kind==='gate',small=['post','cluster','pine'].includes(kind);
    W=wide?378:small?94:168; H=wide?258:small?132:158;
    const x=W>>1,y=H-20;
    buf=new Uint32Array(W*H);
    state=(i*236829+kind.charCodeAt(1)*182959+S*835453+76365221)>>>0;
    flags=[];flames=[];smoke=[];spouts=[];dials=[];R=wide?i%10:0;blood=wide&&i===13;crypt=R===3&&!blood;
    ash=crypt?0x64dedb:blood?0xfe512d:P.gleam;
    let span=12;
    if(S===4&&wide){observatory(x,y);span=R===2?150:R===5?166:156}
    else if(S===4&&kind==='cluster'){stargazer(x,y,i);span=31}
    else if(S===4&&kind==='chapel'){lookout(x,y,17,68);span=22}
    else if(S===3&&wide){
      if(R===2||R===3)abbey(x,y);else foundry(x,y);
      span=R===1?162:R===5?152:132
    }
    else if(S===3&&kind==='cluster'){smelter(x,y,i);span=27}
    else if(S===3&&kind==='chapel'){
      chimney(x-12,y-4,9,92+i*14);
      chimney(x+14,y-6,9,82-i*8,false);
      smelter(x,y,1);span=27
    }
    else if(wide){gate(x,y);span=R===5?148:125}
    else if(kind==='post'){post(x,y,i);span=10}
    else if(kind==='cluster'){cluster(x,y,i);span=i%3?28:18}
    else if(kind==='chapel'){chapel(x,y);span=46}
    else if(kind==='house'){watch(x,y);span=46}
    else if(kind==='pine'){pine(x,y);span=20}
    else {oak(x,y,kind==='dead',i);span=37}
    let l=x,r=x,top=y,bottom=y;
    for(let j=0;j<H;j++)for(let u=0;u<W;u++){
      if(!buf[j*W+u])continue;
      if(u<l)l=u;if(u>r)r=u;if(j<top)top=j;if(j>bottom)bottom=j
    }
    let cv=renderCanvas(r+1-l,bottom+1-top),g=cv.getContext('2d'),img=g.createImageData(cv.width,cv.height),a=img.data;
    let offset=0;
    for(let j=top;j<=bottom;j++)for(let u=l;u<=r;u++){
      const col=buf[j*W+u];
      if(col){
        a[offset]=col>>16;a[offset+1]=(col>>8)&255;a[offset+2]=col&255;a[offset+3]=255
      }
      offset+=4
    }
    g.putImageData(img,0,0);
    for(let f of flags){
      const size=f.len*256+f.w;
      if(!silk.has(size))silk.set(size,ribbon(f));
      f.frames=silk.get(size)
    }
    const made={cv,x,y,l:l-x,top:top-y,span,flags,flames,smoke,spouts,dials};
    cache.set(key,made);buf=null;
    return made
  }
  // Les éléments sont rangés par bande horizontale afin que la hauteur
  // ou la largeur du monde n'influe pas sur le coût du dessin courant.
  function nearby(p,x,y,d){return abs(x-p.x)<d&&abs(y-p.y)<d&&(x-p.x)**2+(y-p.y)**2<d*d}
  function scatter(r){
    S=r.loadout.area;P=sets[S];
    if(artKey!==S){
      cache.clear();silk.clear();artKey=S;
      state=457+S;
      glows=[makeGlow('#ff8c2f'),makeGlow('#46bfff'),makeGlow('#ec3026')];mist=makeMist();
      torches=[flameStrip(false),flameStrip(true)]
    }
    const hubs=World.places(r),loot=World.chests(r),poles=[];
    state=(r.seed^Math.imul(S+87,1986349))>>>0;
    rows=Array.from({length:Math.ceil(World.H/128)+1},()=>[]);
    function put(x,y,kind,i){
      x=round(x);y=round(y);
      if(x<0||x>World.W||y<0||y>World.H)return;
      rows[y>>7].push({x,y,kind,i,k:num(0,7)})
    }
    function postAt(x,y,type){
      put(x,y,'post',type);poles.push({x,y})
    }
    // Entre les monuments, les lanternes encadrent la route principale.
    const roads=World.paths(r);
    for(let i=0;i<roads.length;i++){
      const [a,b]=roads[i],dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy);
      const n=max(1,round(len/(i<8?166:237)));
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        for(let d of [-1,1]){
          if(i>=8&&d===(j%2?1:-1))continue;
          const x=a.x+dx*f-60*d*dy/len,y=a.y+dy*f+60*d*dx/len;
          if(hubs.some(p=>nearby(p,x,y,185))||loot.some(p=>nearby(p,x,y,60))||
            World.nearPath(r,x,y)<51||poles.some(p=>nearby(p,x,y,65)))continue;
          postAt(x,y,i<8?0:1)
        }
      }
    }
    hubs.forEach(({x,y},i)=>{
      put(x,y-83,'gate',i+1);
      for(let d of [-1,1]){
        for(let s of [-1,1]){
          let u=x+d*(S>=3&&s<0?182:135),v=y+s*72;
          if(World.nearPath(r,u,v)>52)postAt(u,v,(i+S)%2?0:2)
        }
        let u=x+d*193,v=y+45;
        if(World.nearPath(r,u,v)>73)put(u,v,S===0?'oak':S===1?'dead':'cluster',i*2+(d>0?1:0));
        u=x+d*102;v=y+139;
        if(World.nearPath(r,u,v)>67)put(u,v,'cluster',i%3);
        u=x+d*74;v=y+103;
        if(World.nearPath(r,u,v)>63)postAt(u,v,1)
      }
    });
    for(const {x,y} of loot)for(let d of [-1,1]){
      if(World.nearPath(r,x+d*57,y-21)>35)put(x+d*57,y-21,'cluster',0);
      if(World.nearPath(r,x+d*39,y+34)>31)postAt(x+d*39,y+34,1)
    }
    // Bosquets denses en lisière et clairières jouables en leur centre.
    for(let y0=22;y0<World.H;y0+=61)for(let x0=16;x0<World.W;x0+=72){
      const x=x0+num(-22,22),y=y0+num(-20,20);
      let wild=sin(x*.012+y*.006)+cos(y*.021-x*.007)+sin((y+x)*.016);
      if(rnd()>.58+.20*wild&&min(x,y,World.W-x,World.H-y)>160)continue;
      if(hubs.some(p=>nearby(p,x,y,205)||abs(x-p.x)<179&&y<p.y&&y>p.y-(S>=3?309:192))||
        loot.some(p=>nearby(p,x,y,105))||poles.some(p=>nearby(p,x,y,62)))continue;
      let d=World.nearPath(r,x,y);
      if(d<80)continue;
      const a=rnd();
      let kind=a<.065?(S===0?'house':'chapel'):a<(S===0||S===3?.24:.39)?'cluster':
        a<.55?(S===1?'dead':'pine'):a<.74&&S!==0&&S!==4?'dead':'oak';
      if(d<108||d<136&&World.nearPath(r,x,y-52)<84)kind='cluster';
      if(d<87&&World.nearPath(r,x,y-29)<58)continue;
      put(x,y,kind,num(0,kind==='cluster'&&S!==3?5:kind==='pine'?2:kind==='oak'?6:2))
    }
    for(let group of rows)group.sort((a,b)=>a.y-b.y)
  }
  function decorate(c,node,g,t,opacity){
    const left=node.x-g.x,top=node.y-g.y,frame=floor(t*9)+node.k;
    for(const f of g.flags)c.drawImage(f.frames[(frame+floor(f.phase))&7],left+f.x-f.w-3,top+f.y);
    for(let [u,v,h] of g.spouts){
      const x=left+u,y=top+v;
      c.fillStyle='#fffee2';
      for(let j=-1;j<2;j++){
        c.fillRect(x+2*j,y-h+((frame*3+u+7*j)%(h-5)),1,4);
        const f=(t*1.6+u*.16+j/3)%1;
        c.fillRect(x+round((j*8+2)*f),y-round(16*f*(1-f))-2,1,1)
      }
    }
    for(const [u,v] of g.smoke){
      for(let i=0;i<3;i++){
        const progress=(t*.33+node.k*.3+i/3)%1;
        c.globalAlpha=opacity*.54*(1-progress);
        c.drawImage(mist,round(left+u-44+progress*24),round(top+v-7-progress*49),87,21)
      }
      if(S===3){
        c.fillStyle='#ffc15f';
        for(let i=0;i<5;i++){
          const f=(t*.73+node.k*.3+i/5)%1;
          c.globalAlpha=opacity*(1-f);
          c.fillRect(round(left+u+f*16+5*cos(31*i+5*f)),round(top+v-f*48),1,2)
        }
      }
    }
    if(g.dials.length)clockwork(c,left,top,g,t,opacity);
    if(!g.flames.length)return;
    c.globalCompositeOperation='lighter';
    for(let f of g.flames){
      let {x,y,rad,ghost,phase:p}=f;
      let z=rad===1?17:rad===0?54:rad===3?43:69;
      c.globalAlpha=opacity*(.55+.13*sin(t*8+p)+.08*sin(t*13+p*2));
      c.drawImage(glows[ghost?1:0],left+x-(z>>1),top+y-(z>>1)-rad,z,z);
      if(rad!==1&&(S!==3||top+y>node.y-45)){
        c.globalAlpha*=.53;
        c.drawImage(glows[ghost?1:0],left+x-46,node.y-12,94,34)
      }
    }
    c.globalAlpha=opacity;c.globalCompositeOperation='source-over';
    for(let {x,y,rad,ghost,phase:p} of g.flames){
      if(!rad)continue;
      let f=(frame+floor(p*1.58))&7,w=rad===1?5:13,h=rad===1?6:15;
      c.drawImage(torches[ghost?1:0],15*f,0,15,18,left+x-(w>>1),top+y-h+1,w,h);
    }
  }
  function draw(c,r,cam,t){
    let key=r.seed+'|'+r.loadout.area;
    if(key!==layoutKey){scatter(r);layoutKey=key}
    c.save();c.imageSmoothingEnabled=false;
    const minY=cam.y-37,maxY=cam.y+cam.h+244,lo=cam.x,hi=lo+cam.w;
    for(let k=max(0,floor(minY/128));k<rows.length&&k<=floor(maxY/128);k++){
      for(const node of rows[k]){
        const {x,y,kind,i}=node,wide=kind==='gate',margin=wide?203:83;
        if(x<lo-margin||x>hi+margin||y<minY||y>maxY||(!wide&&y>maxY-94))continue;
        const g=sprite(kind,i===3&&wide&&r.route==='storm'?13:i);
        if(y+g.top>cam.y+cam.h+40)continue;
        const reach=max(abs(x-r.x)-g.span,r.y-y-3,g.top+y-r.y);
        const opacity=reach>=23?1:.24+.76*max(0,reach/23);
        c.globalAlpha=opacity;
        c.fillStyle='#0c082c73';
        c.beginPath();c.ellipse(x+3,y+1,g.span+7,max(5,min(14,g.span*.31)),0,0,T);c.fill();
        c.drawImage(g.cv,x+g.l,y+g.top);
        if(g.dials.length||g.flags.length||g.flames.length||g.smoke.length||g.spouts.length)decorate(c,node,g,t,opacity)
      }
    }
    // La brume et les étincelles dérivent dans le repère du monde.
    const late=r.phase===2&&r.room===5;
    c.globalCompositeOperation='lighter';
    for(let j=floor(cam.y/115)-1;j<=(cam.y+cam.h)/115+1;j++){
      for(let i=floor(lo/245)-1;i<=hi/245+1;i++){
        const p=sin(i*79+j*61)*13;
        const x=round(i*245+48*sin(t*.24+p)),y=round(j*115+42*cos(p*4+t*.19));
        c.globalAlpha=(S===1?.59:.31)+.14*sin(p+t*.56);
        c.drawImage(mist,x-128,y-20,256,39);
      }
    }
    c.globalCompositeOperation='source-over';
    c.fillStyle=S===4?'#b8ffff':S===1&&!late?'#aaf4ff':S===2||late?'#ff9b53':'#ffce83';
    for(let j=floor(cam.y/79)-1;j<=(cam.y+cam.h)/79+1;j++){
      for(let i=floor(lo/79)-1;i<=hi/79+1;i++){
        const p=sin(i*451+j*113)*23;
        const x=round(i*79+19*cos(p*5)+14*sin(p+t*.72)),y=round(j*79+30*sin(p)+24*cos(p+t*.67));
        const a=sin(p*3+t*1.23);c.globalAlpha=max(0,.29+.57*a);
        c.fillRect(x,y,1,2);
        if(a>.89){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,4)}
      }
    }
    c.restore()
  }
  return {draw};
})();
