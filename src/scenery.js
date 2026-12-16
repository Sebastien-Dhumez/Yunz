/* Yunz 0.2 — Les marches du jugement.
   La pierre, les reliefs et les verrières sont gravés une seule fois dans une
   mémoire de 480 × 270 pixels. Seuls le feu, la brume et les étoffes bougent. */
const Scenery = (() => {
  const W=480,H=270,{sin,cos,PI,round,floor,max,min,abs,sqrt}=Math,T=PI*2;
  const black=0x100e20, iron=0x272338, gold=0xb38554, pale=0xffdb8d;
  const sets=[
    {floor:0x777883, rim:0x524f62, sky:0x989bc3, gleam:0xffae59, shade:0x373956, drape:0xb12f3e, fog:'#9fbdde', stone:0x796f71},
    {floor:0x776b8b, rim:0x49405d, sky:0xa982ff, gleam:0x70e2ff, shade:0x442f62, drape:0x792fa0, fog:'#d2a6ff',stone:0x705e87},
    {floor:0x896969, rim:0x5d414a, sky:0xff6952, gleam:0xff732b, shade:0x5b2739, drape:0xb10f2b, fog:'#ff9678',stone:0x8c6561},
    {floor:0x555369,rim:0x354258,sky:0xf68f3c,gleam:0xffb03e,drape:0x117d86,fog:'#efa784',stone:0x74808f}
  ];
  let img,layer,ctx,mask,buf,key,cycles,state,R,S,P,blood,crypt,flames,flags,fx,torch,ash,slab;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const num=(l,h)=>floor(rnd()*(h-l+1))+l, any=a=>a[num(0,a.length-1)];
  const mix=(a,b,t)=>((((a>>16)*(1-t)+(b>>16)*t)|0)<<16)|(((((a>>8)&255)*(1-t)+((b>>8)&255)*t)|0)<<8)|(((a&255)*(1-t)+(b&255)*t)|0);
  const light=(a,t)=>mix(a,t<0?black:0xfff8d7,abs(t));
  // Dessin entier, pour des contours découpés sans lissage.
  function dot(x,y,col,a=1){
    x=round(x);y=round(y);
    if(x>=0&&x<W&&y>=0&&y<H){
      let k=y*W+x;buf[k]=a===1?col:mix(buf[k],col,a);
    }
  }
  function box(x,y,w,h,col,a=1){
    const l=max(0,round(x)),r=min(W,round(x+w)),b=min(H,round(y+h));
    if(r<=l)return;
    for(let j=max(0,round(y));j<b;j++){
      let i=j*W+l,end=j*W+r;
      if(a===1){while(i<end)buf[i++]=col}
      else{while(i<end){buf[i]=mix(buf[i],col,a);i++}}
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
    for(let j=-h;j<=h;j++){
      let w=round(r*sqrt(max(0,1-(j/(h+.35))**2)));
      box(x-w,y+j,2*w+1,1,col,a)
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
  function paint(){
    let target=img.data;
    for(let i=0,j=0;i<buf.length;i++){
      let value=buf[i];target[j++]=value>>16;target[j++]=(value>>8)&255;target[j++]=value&255;target[j++]=255;
    }
    ctx.putImageData(img,0,0);
  }
  // Pavage jointoyé et ébréché, avec une ombre à chaque cassure.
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
  function fracture(x,y,len,di=1){
    let dx=di;
    for(let i=0;i<len;i++){
      let d=dx*num(0,2);
      line(x+1,y,x+d+1,y+1,0xcac0ad,.24);line(x,y,x+d,y+1,0x211c33,.5);
      y++;x+=d;if(rnd()<.25)dx=-dx;
      if(i===5&&len>13)fracture(x,y,6,-dx)
    }
  }
  function flagstones(){
    slab=crypt?mix(P.floor,0x2a817f,.46):blood?mix(P.floor,0x7d3440,.57):
      R===5?mix(P.floor,0x463255,.34):R===4?light(P.floor,-.04):P.floor;
    box(0,0,W,H,black);
    for(let j=0,y=42;y<251;j++){
      const h=R===4?9:14;
      let x=(j%2?-1:19);
      while(x<470){
        let size=R===4?num(35,59):num(19,35);
        brick(x,y,size,h,light(slab,(rnd()-.55)*.155),light(slab,-.35));x+=size;
      }
      y+=h;
    }
    for(let i=0;i<(R===2?34:17);i++){
      let x=num(30,447),y=num(45,236);
      fracture(x,y,num(3,14),rnd()<.5?1:-1);
    }
    for(let j=0;j<90;j++){
      const x=num(35,440),y=num(52,233);
      for(let i=0;i<num(3,9);i++){
        const sx=x+num(-7,7),sy=y+num(-5,5);
        box(sx,sy,num(1,3),1,light(slab,-.35),.52);dot(sx-1,sy+1,light(slab,.31),.48)
      }
    }
    // Ciselures le long du passage.
    for(let y of [51,236]){
      box(31,y-3,415,7,iron,.67);box(31,y-2,415,1,gold,.78);box(31,y+2,415,1,gold,.78);
      for(let x=38;x<447;x+=12){gem(x,y,3,2,gold,.75);dot(x,y,black)}
    }
    for(let x of [40,440]){
      box(x-3,53,7,181,iron,.7);box(x-2,53,1,181,gold,.73);box(x+2,53,1,181,gold,.73);
      for(let y=59;y<235;y+=12){gem(x,y,2,3,gold,.78);dot(x,y,black)}
    }
    halo(240,150,225,129,light(slab,.42),.34);
  }
  function stepped(){
    for(let y=73;y<241;y+=36){
      box(28,y-7,424,7,black,.53);
      box(32,y-8,416,1,gold,.78);
      for(let x=33;x<443;x+=16){
        box(x,y-6,14,4,P.rim,.68);box(x,y-5,13,1,P.stone,.55);
        if((x-33)%64===0)gem(x+6,y-4,2,1,gold,.72)
      }
      box(33,y-1,414,1,black,.36)
    }
    for(let x of [70,411]){
      box(x,46,3,198,iron,.68);box(x+1,46,1,198,gold,.85);
      for(let y=70;y<232;y+=36){gem(x+1,y,5,4,iron);gem(x+1,y,3,3,gold);dot(x+1,y,pale)}
    }
  }
  function rug(){
    const red=S===1?0x652941:0x7d2133;
    box(172,44,136,208,black,.78);
    box(174,44,132,208,red);
    for(let x=174;x<306;x++){
      box(x,44,1,208,rnd()<.5?0x430e27:0xe75a43,.12*rnd())
    }
    for(let y=44;y<251;y++){
      box(174,y,132,1,rnd()<.5?0x260d26:0xf37453,.07*rnd());
    }
    for(let x of [178,291]){
      box(x,46,11,205,0x41182a,.83);
      for(let xx of [x-2,x,x+10,x+12])box(xx,48,1,204,gold,.6);
      for(let y=48;y<256;y+=10){
        gem(x+5,y,4,5,gold,.69);gem(x+5,y,3,3,red);
        gem(x+5,y,1,2,0xecbe6e,.68);
      }
    }
    for(let i=0;i<115;i++){
      let x=any([174,302]),y=num(50,248);
      box(x,y,num(1,4),1,any([black,gold]),.54);
    }
  }
  // Rosaces rituelles et alphabet runique.
  const glyphs=[[0,3,2,4,5,8],[6,0,4,2,8],[0,2,6,8],[6,1,8,7,5,3],[2,4,0,6,8],[6,0,5,4,7],[0,4,2,8,6],[1,7,8,0,2,5]];
  function sigil(x,y,r,violent){
    const a=violent?0xff6349:0xe2b26c,b=violent?0x541328:0x2c1b33;
    const point=(k,f)=>[x+sin(k)*f,y-cos(k)*f*.63];
    oval(x,y,r+3,round(r*.63)+2,b,.36);
    for(let d of [r+2,r-2,r-15,r-18,r*.56,r*.25]){
      ring(x,y,d,d*.63,b,.9);ring(x,y-1,d,d*.63,a,.7)
    }
    for(let i=0;i<32;i++){
      let t=T*i/32,mark=glyphs[(i+S)%8];
      const p=z=>point(t+(z%3-1)*.033,r-4-Math.floor(z/3)*4);
      for(let j=1;j<mark.length;j++)line(...p(mark[j-1]),...p(mark[j]),a,.59);
      line(...point(t+.097,r-7),...point(t+.097,r-10),a,.71);
    }
    const count=violent?5:8;
    for(let i=0;i<count;i++){
      let t=T*i/count+(violent?PI:0);
      if(violent){
        line(...point(t,r-21),...point(t+T*2/5,r-21),b,.99,3);
        line(...point(t,r-21),...point(t+T*2/5,r-21),a,.88,2);
      }else{
        let d=r-19;
        for(let z of [-1,1]){
          line(...point(t,d),...point(t+z*.49,r*.24),a,.71);
          line(...point(t,d-7),...point(t+z*.32,r*.30),a,.4);
          let target=point(t+z*.39,r*.58);
          line(...point(t,d),...target,a,.48);line(...target,...point(t+z*.785,d),a,.48)
        }
        let [u,v]=point(t+.392,r*.72);
        ring(u,v,8,5,a,.7);gem(u,v,4,3,gold,.75)
      }
      let [u,v]=point(t,r-15);
      gem(u,v,6,5,b);gem(u,v,4,3,a,.8);gem(u,v,2,2,b,.79)
    }
    for(let j=0;j<3;j++)gem(x,y,17-j*5,23-j*7,j===1?b:a,.65)
  }
  function polygon(points,col,alpha){
    const Y=points.map(p=>p[1]);
    for(let y=min(...Y);y<=max(...Y);y++){
      const crossings=[];
      for(let i=0;i<points.length;i++){
        const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
        if((y0<=y&&y1>y)||(y1<=y&&y0>y))crossings.push(round(x0+(x1-x0)*(y-y0)/(y1-y0)))
      }
      crossings.sort((a,b)=>a-b);
      for(let i=0;i<crossings.length-1;i+=2)box(crossings[i],y,1+crossings[i+1]-crossings[i],1,col,alpha)
    }
  }
  function corvid(){
    const col=0x241c2a,lit=0xd4ac70;
    ring(240,144,63,40,col,.42);ring(240,144,60,38,lit,.57);
    for(let d of [-1,1]){
      const x=i=>240+d*i;
      let pts=[[6,137],[18,125],[41,124],[77,104],[69,116],[56,124],[76,118],[66,128],[46,134],[68,132],[55,139],[35,143],[58,144],[38,151],[20,148],[32,154],[9,151]];
      polygon(pts.map(([i,j])=>[x(i),j]),col,.76);
      for(let i=0;i<5;i++){
        let [u,v]=pts[[3,5,8,11,14][i]];
        line(x(12),136+i*3,x(u),v,lit,.45)
      }
      polygon([[239,161],[x(17),175],[x(5),174],[240,180]],col,.7);
      line(x(6),151,x(12),162,col,.6,2);line(x(8),163,x(15),163,col,.86);
      gem(x(72),144,5,4,col,.56);
    }
    polygon([[226,138],[238,128],[253,135],[244,160],[240,171],[232,157]],col,.82);
    oval(239,126,9,7,col,.78);
    polygon([[235,122],[224,125],[221,131],[229,128],[236,128]],col,.76);
    line(231,123,238,125,lit,.72);dot(234,125,pale);
    gem(240,145,5,7,lit,.6);gem(240,145,3,5,col,.7);
  }
  function floorGlass(){
    // Projection of the stained glass, skewed as the shafts descend.
    const pal=[0x577dc9,0xc16293,0xffcb74,0x8bdded,0xe68c49,0x9f84e0];
    for(let cx of [68,194,324]){
      const u=num(36,68),v=num(65,96);
      for(let j=0;j<131;j++){
        let x=cx+round(.49*j),y=u+j;
        for(let dx=-40;dx<=40;dx++){
          let dy=j-71;
          let dis=(dx/38)**2+(dy/56)**2;
          if(dis>1)continue;
          let t=(Math.atan2(dy*.61,dx)+PI)*10/PI;
          let z=(floor(t)+S*3)%6;
          let shade=(1-dis*.65)*.34;
          if(abs(t-round(t))<.07||abs(dis-.33)<.045||dis>.91)dot(x+dx,y,iron,.23);
          else dot(x+dx,y,dis<.33?pal[(z+2)%6]:pal[z],shade);
        }
      }
      for(let i=0;i<74;i++){
        let x=cx+num(-21,31),y=v+num(-7,21),k=any(pal);
        line(x,y,x+num(-1,4),y+1,k,.82);dot(x,y-1,0xf1dfd4,.58)
      }
    }
  }
  function moon(){
    for(let i=0;i<3;i++){
      let x=85+125*i;
      for(let j=0;j<182;j++){
        let d=.18*(1-j/190);
        box(x+j*.47,45+j,30+j*.15,1,0x99eee9,d);
        box(x+44+j*.47,45+j,7+j*.04,1,0xbbefff,d*.75);
      }
    }
    for(let i of [25,31,77,80])ring(240,148,i,i*.61,0xacffda,.47);
    for(let i=0;i<10;i++){
      let t=i*T/10,x=240+47*sin(t),y=148+28*cos(t);
      ring(x,y,24,14,0xc2ffe8,.44);
    }
    gem(240,148,5,13,0xbcf6cc,.73);box(226,144,29,3,0xbcf6cc,.68);
    halo(240,144,128,95,0x85e2d3,.22);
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
  function column(x,y,w=8){
    const p=P.stone;
    box(x-w-2,0,w*2+5,y,black);
    for(let j=-w;j<=w;j++){
      box(x+j,0,1,y,light(p,-.61+.62*sin((j+w)/w*1.63+.39)));
    }
    for(let dx of [-5,0,5]){
      box(x+dx,0,1,y,iron,.7);box(x+dx-1,0,1,y,light(p,.34),.6);
    }
    for(let j=12;j<y;j+=18)box(x-w,j,w*2,1,black,.55);
    for(let j of [y-12,y-7,y-3]){
      let m=w+(j===y-3?5:j===y-7?3:1);
      ledge(x-m,j,2*m+1,4,j===y-12?light(gold,-.23):p)
    }
    let h=y-25;
    gem(x,h,7,9,black);gem(x,h,6,8,gold);gem(x,h,5,7,iron);
    gem(x,h,2,4,ash);dot(x-1,h-1,pale)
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
    // Hood and folded robes of a sentinel.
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
    const cool=crypt||S===1;
    const red=blood||S===2||R===5;
    let tones=cool?[0xa5d9ff,0x725bd5,0xca79e2,0x4288cd,0x8beffc]:red?
      [0x9c2047,0xf4743e,0xb8204a,0xffcf73,0xeb4132]:
      [0xe46a4b,0x5886dc,0xc84875,0xf4c562,0x7063c7];
    // Double pointed arch, with interlaced tracery.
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
    fire(x,y-10,4,crypt||S===1&&!blood)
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
    let p=scarlet?[0x221020,0x41182c,0x672134,0xa62938,0xce4150]:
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
  function upper(){
    for(let y=-7;y<45;y+=7)for(let x=(y%14===0?-6:-14);x<W;x+=17){
      brick(x,y,17,7,light(P.rim,-.51+rnd()*.4),black)
    }
    ledge(0,42,W,6,P.rim);
    for(let i=0;i<W;i+=25){box(i,42,1,6,iron);box(i+1,42,1,5,P.stone)}
    let wings=R===1||R===4;
    for(let d of [-1,1]){
      if(wings){
        for(let i of [87,145,192]){
          let x=240+d*i;
          vault(x,39,13,42,S===1?'skull':S===2?'glass':'hole');
          if(S===0)ironwork(x-9,38,19);
        }
        let x=240+d*51;
        column(x,47,10);sconce(x,41);
        column(240+d*116,48,7);
        pennant(240+d*116,2,41,true);
        if(R===4)chain(x,7,x+112*d,5,20);
        if(S===1)tomb(240+d*158,48,1);
        else if(S===2)statue(240+d*164,50);
        else fern(240+d*150,44,13);
      }else{
        for(let idx=0;idx<4;idx++){
          let x=240+d*(48+idx*50);
          vault(x,38,13,39,R===2&&idx%2===0?'broken':crypt&&idx%2?'skull':blood?'hole':'glass');
          column(x+d*25,48,6);
        }
        if(R===2){
          rocks(240+d*116,46,16);rocks(240+d*42,48,11);
          pennant(240+d*173,4,35,false);sconce(240+d*73,40);
        }else if(crypt){
          statue(240+d*65,51);votive(240+d*84,49);
          tomb(240+d*156,49,1);
        }else if(blood){
          statue(240+d*73,50);statue(240+d*173,50);
          chain(240+d*73,8,240+d*173,2,16);
          votive(240+d*91,50);sconce(240+d*123,39);
        }else{
          statue(240+d*73,52);pennant(240+d*123,3,39,true);
          sconce(240+d*173,38);votive(240+d*50,50);
        }
      }
    }
    if(wings){
      vault(240,41,33,45,'door');
      steps(240,41,69);
      if(R===1){chain(182,2,203,32,1);chain(298,2,277,32,1)}
    }else if(blood){
      vault(240,40,22,44,'hole');skull(240,16);
      ledge(218,32,44,15,0x83323d);ledge(214,30,52,5,P.stone);
      for(let i of [-15,15])votive(240+i,29);
      gem(240,39,7,7,iron);gem(240,39,4,6,0xf42b36)
    }else{
      vault(240,41,22,45,crypt?'hole':'glass');
      steps(240,42,43);
      if(crypt){statue(240,45);halo(240,17,33,40,0x90f4ff,.36)}
    }
  }
  function edges(){
    for(let d of [-1,1]){
      const x=d<0?16:464;
      box(x-17,0,34,H,black);
      for(let j=0;j<20;j++){
        let y=13*j;
        brick(x-6*d-6,y,13,13,light(P.rim,-.33-rnd()*.23),black);
        brick(x+6*d-7,y,13,13,light(P.rim,-.11-rnd()*.35),black);
      }
      box(x-16*d,0,3,H,black);
      for(let y=5;y<243;y+=29)ledge(x-16*d,y,3,28,P.rim);
      for(let y of [63,155,242]){
        ledge(x-15,y-40,30,40,P.rim);ledge(x-11,y-39,22,39,P.stone);
        for(let i of [-8,-4,0,4,8])box(x+i,y-38,3,38,light(P.rim,-.1));
        for(let i of [1,6,36,39])ledge(x-15,y-i,30,4,P.rim);
        if(y!==242)sconce(x,y-11);
      }
      if(R===4||R===5){
        for(let y of [66,152]){
          chain(x+2*d,y,x-9*d,y+57,1);
          chain(x+3*d,y+9,x-16*d,y+45,0);
          gem(x+2*d,y+3,6,5,black);gem(x+2*d,y+3,4,4,gold);
          dot(x+2*d,y+3,iron)
        }
        statue(x,243)
      }else if(R===2){
        rocks(x,87,16);rocks(x,177,16);
        ledge(x-9,81,18,26,P.rim);ledge(x-11,102,22,7,P.stone);
        pennant(x-3*d,78,23,false);
        fern(x,181,13,S===2);
        if(d>0)tomb(x,228,1);
      }else{
        tomb(x,111,S===1||crypt?1:0);
        tomb(x-6*d,202,1);
        fern(x-5*d,213,11,S===2||blood);
        if(R===1)pennant(x,0,20,false)
      }
      for(let y of [115,195]){
        if(R===1||R===2||crypt)rocks(x-5*d,y,10);
        if(R!==4)votive(x-10*d,y+6);
      }
      if(S===0)fern(x,65,11);
      if(S===1){
        skull(x,228);skull(x,57);
        gem(x-17*d,145,3,4,0xc0adff)
      }
      if(S===2){cross(x,92,24,gold);halo(x,76,15,15,0xeb1f16,.58)}
    }
    // Parapet au premier plan
    box(0,245,480,25,black);
    for(let x=-7;x<480;x+=26){
      brick(x,246,26,10,P.rim,black);
      brick(x-7,256,26,10,light(P.rim,-.52),black);
    }
    ledge(0,243,W,4,P.stone);
    for(let i=0;i<480;i+=30){dot(i,243,iron);box(i+1,244,1,3,iron)}
    if(S===1||crypt){
      for(let i=0;i<9;i++){
        let u=24+i*54;tomb(u,num(268,275),i%2);fern(u+14,266,10,S===2||blood)
      }
    }else if(R===4||R===5||S===2){
      for(let i=0;i<7;i++){
        let u=i*74+18;
        if(i!==6)chain(u,247,u+74,247,11);
        ledge(u-10,248,20,22,P.rim);ledge(u-13,244,26,5,P.stone);
        if(S===2||i%2)cross(u,246,14,light(gold,-.3));
        if(i%2===0)skull(u,259)
      }
    }else{
      ironwork(0,260,480);
      for(let i of [34,129,213,347,433]){
        if(i!==213)tomb(i,276,i%2);
        fern(i+10,265,14,blood||S===2);
      }
    }
    for(let x of [49,160,320,431]){
      if(R===4||blood)ledge(x-9,248,18,8,P.rim);
      if(R===2&&x===320)rocks(x,254,18);
      else votive(x,257)
    }
  }
  function debris(){
    for(let i=0;i<52;i++){
      let d=i%2?1:-1,x=d>0?num(357,454):num(26,104),y=rnd()<.5?num(43,79):num(213,251);
      let col=R===2?any([0xefcb9e,0xeca5aa,0x6ba3fa]):any([P.rim,0x524659,0x8c7371]);
      let r=num(1,3);
      box(x-1,y+1,r*2+1,2,black,.55);box(x,y,r*2,2,col);
      line(x,y,x+r,y-1,light(col,.18))
    }
    if(R===2){
      for(let x of [111,356]){
        fracture(x,51,num(24,41),x>200?-1:1);
        fracture(x,184,num(24,46),x>200?1:-1);
      }
    }
    if(S===0&&R===1){
      for(let i=0;i<68;i++){
        let x=num(45,434),y=any([num(60,77),num(204,229)]);
        line(x,y,x+num(1,4),y-2,any([0xc37b42,0x795141,0x8b5442]),.76)
      }
    }
    // Décors des deux sanctuaires intérieurs.
    if(S!==0){
      const hues=S===1?[0x544473,0x9785c6,0xc9a4ff]:[0x671f34,0xbc6551,0xe89c54];
      for(let x of [58,422])for(let y of [72,215]){
        gem(x,y,11,9,hues[0],.85);gem(x,y,10,8,hues[1],.79);
        gem(x,y,8,7,hues[0],.95);
        if(S===1){
          ring(x,y,5,4,hues[1],.78);box(x,y-5,1,10,hues[2],.91);box(x-4,y-2,9,1,hues[2],.95)
        }else{
          gem(x,y,4,5,hues[1]);gem(x,y,1,3,hues[2])
        }
      }
    }
  }
  function shading(){
    for(let y=0;y<H;y++){
      const dy=((y-142)/143)**2;
      for(let x=0;x<W;x++){
        let dx=((x-239)/254)**2;
        let edge=dx+dy;
        let fade=min(.78,.33*edge**1.5);
        if(y>45&&y<240)fade+=max(0,(67-y)/22)*.21;
        dot(x,y,0x08091d,min(.82,fade));
      }
    }
    if(R===1||R===2){
      for(let x of [58,82,199,319]){
        let w=num(7,38);
        for(let y=38;y<=236;y++){
          let z=(236-y)/204;
          box(x+y*.59,y,w+z*13,1,P.sky,.14*z)
        }
      }
    }
    if(S===1){
      halo(0,137,156,165,0x651cce,.21);
      halo(480,137,156,165,0x651cce,.21);
    }else if(S===2){
      halo(0,144,167,168,0xa01325,.3);halo(480,144,167,168,0xa01325,.3)
    }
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
    const css=n=>'#'+n.toString(16).padStart(6,'0');
    // Eight successive billows, cached once per banner.
    const frames=[];
    for(let k=0;k<8;k++){
      if(k)h=renderCanvas(2*w+6,len);
      g=h.getContext('2d');
      for(let j=0;j<len;j++){
        let x=w+3+round((j/len)*2.5*sin(T*k/8-j*.16));
        let z=min(1,(len-j)/8),m=round(w*.57*z);
        for(let i=-m;i<=m;i++){
          let col=abs(i)===m?black:abs(i)===m-2?gold:light(tone,-.11+.18*sin(i-j*.06+.38*sin(T*k/8)));
          if(abs(i)<m-2&&j<len-7){
            const dy=j-round(len*.39);
            if((abs(i)<1&&abs(dy)<8)||(abs(i)<5&&dy===-3)||(abs(i)*2+abs(dy)===8))col=pale;
          }
          g.fillStyle=css(col);g.fillRect(x+i,j,1,1)
        }
      }
      frames.push(h)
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
  // Panorama des Forges visible dans la campagne et le bestiaire.
  function eclipse(){
    const horizon=124,red=0xe45127;
    for(let j=0;j<horizon;j++)box(0,j,W,1,mix(0x301c3e,0xff963f,j/horizon));
    for(let i=0;i<130;i++){
      const x=num(-30,W),y=num(0,horizon);
      box(x,y,num(4,58),num(1,3),0x241d37,rnd()*.35)
    }
    // L'auréole déborde de la silhouette du Colosse.
    halo(240,63,193,142,0xff7c1d,.96);
    for(let j=0;j<90;j++){
      const a=j*T/90,r=num(55,87);
      line(240,63,240+sin(a)*r,63+cos(a)*r,pale,.28)
    }
    oval(240,63,55,55,0xffad38);oval(240,63,52,52,0xffef9c);
    oval(240,60,49,49,red);oval(240,60,47,47,0x211328);
    for(let i=0;i<60;i++){
      const x=num(0,W),w=num(4,12),y=num(71,112);
      box(x,y,w,horizon-y,0x622835);
      box(x-1,y,w+2,3,0x481e31);
      if(i%2)box(x+1,y+7,2,6,gold)
    }
    for(let d of [-1,1]){
      for(let i of [0,1,2,3]){
        const x=240+d*(88+i*39),y=[50,17,29,4][i]+(d===1?10:0);
        const h=horizon-y;
        box(x-11,y,23,h,black);box(x-8,y,17,h,iron);box(x-d*9,y,2,h,red);
        for(let j of [y,y+8,y+42])ledge(x-13,j,27,4,P.rim);
        for(let j of [-5,0,5]){
          box(x+j-1,y+18,3,17,red);box(x+j-1,y+24,2,11,pale)
        }
        halo(x,y+30,22,32,red,.36);
        if(i!==3)chain(x,y+13,x+39*d,32,24)
      }
      chain(240+d*67,112,240+d*163,47,23);
      const x=240+d*101;
      ledge(x-16,89,33,38,P.rim);
      ledge(x-20,86,41,7,gold);
      fire(x,85,5);fire(x-9,86,4);fire(x+9,86,4)
    }
    ledge(0,horizon,W,7,P.rim);
    for(let x=3;x<W;x+=9)dot(x,horizon+2,gold);
    for(let i of [82,88,103]){
      ring(240,176,i,i*.36,gold,.78);ring(240,177,i,i*.36,iron,.91)
    }
    for(let d of [-1,1]){
      const x=240+d*155;
      ledge(x-10,131,21,111,iron);
      box(x-6,132,13,109,red);box(x-3,132,6,109,pale);
      halo(x,166,43,77,red,.36);
      for(let y=136;y<241;y+=13)ledge(x-11,y,23,3,P.rim)
    }
  }
  function newScene(room,route,seed,sector){
    R=room;S=sector;P=sets[S];
    state=((seed|0)^Math.imul(S+1,197039)^Math.imul(room,155071))>>>0;
    blood=R===3&&route==='storm';crypt=R===3&&!blood;
    ash=crypt?0x64dedb:blood?0xfe512d:P.gleam;flames=[];flags=[];
    if(!layer){
      layer=renderCanvas(W,H);ctx=layer.getContext('2d');img=ctx.createImageData(W,H);
      buf=new Uint32Array(W*H);
      torch=[flameStrip(false),flameStrip(true)];
    }
    flagstones();
    if(S===3)eclipse();
    else{
      if(R===1)corvid();
      if(R===2)floorGlass();
      if(crypt)moon();
      if(blood)sigil(240,144,126,true);
      if(R===4)stepped();
      if(R===5){rug();sigil(240,145,132,false)}
      debris();upper()
    }
    edges();shading();paint();
    for(let f of flags)f.frames=ribbon(f);
    cycles=new Array(8);
    mask=[makeGlow(blood?'#ff3e1a':'#ff922f'),makeGlow('#32adff'),makeGlow('#eb2421'),makeMist()];
    fx=Array.from({length:76},()=>({x:rnd()*W,y:rnd()*H,f:rnd()*T,d:rnd()}));
  }
  function drawFlames(c,frame){
    for(let f of flags){
      c.drawImage(f.frames[(frame+floor(f.phase))&7],f.x-f.w-3,f.y)
    }
    c.globalCompositeOperation='lighter';
    for(let f of flames){
      let {x,y,rad,ghost,phase:p}=f;
      let id=ghost?1:0,z=rad===1?16:57;
      c.globalAlpha=.57+.115*sin(frame*T/8+p)+.12*sin(frame*T/4+p*2);
      c.drawImage(mask[id],x-(z>>1),y-(z>>1)-rad,z,z);
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    for(let {x,y,rad,ghost,phase:p} of flames){
      let f=(frame+floor(p*1.58))&7,w=rad===1?5:13,h=rad===1?6:15;
      c.drawImage(torch[ghost?1:0],15*f,0,15,18,x-(w>>1),y-h+1,w,h);
    }
  }
  function draw(c,room,route,seed,t,phase=1,sector=0){
    t=t||0;room=min(5,max(1,room|0));sector=min(sets.length-1,max(0,sector|0));
    const k=room+'|'+route+'|'+seed+'|'+sector;
    if(k!==key){newScene(room,route,seed,sector);key=k}
    c.save();c.imageSmoothingEnabled=false;
    const frame=floor(t*9)&7;
    // Le cache des huit images reste limité à la salle en cours (4 Mio).
    if(!cycles[frame]){
      const cv=renderCanvas(W,H),q=cv.getContext('2d');
      q.imageSmoothingEnabled=false;q.drawImage(layer,0,0);
      drawFlames(q,frame);cycles[frame]=cv;
    }
    c.drawImage(cycles[frame],0,0);
    const late=room===5&&phase===2;
    if(late){c.fillStyle='#87152042';c.fillRect(0,0,W,H)}
    c.globalCompositeOperation='lighter';
    if(late||blood){
      const count=late?8:5,r=late?117:111;
      for(let i=0;i<count;i++){
        let a=i*T/count+(late?0:PI),px=round(240+r*sin(a)),py=round(145-r*.63*cos(a));
        c.globalAlpha=(late?.66:.43)+.19*sin(t*2.7+i);
        c.drawImage(mask[2],px-29,py-18,59,37);
      }
      if(late){
        c.globalAlpha=.56+.09*sin(t*3);
        c.drawImage(mask[2],30,178,420,150);
        c.drawImage(mask[2],30,-55,420,126)
      }
    }
    for(let i=0;i<8;i++){
      let p=fx[i],x=round((p.x+t*(3+p.d*6))%745)-221;
      let y=round((i<4?47:203)+10*sin(t*.4+p.f)+p.d*24);
      c.globalAlpha=(crypt||S===1?.49:.27)+sin(p.f+t*.5)*.11;
      c.drawImage(mask[3],x,y,223,26)
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    let count=late||blood?76:31;
    for(let i=0;i<count;i++){
      let {x,y,f,d}=fx[i],a=sin(t*(1+d)+f);
      let u=round(x+7*sin(f+t*.72)),v=round((y+H-t*(7+d*(late?37:16))%H)%H);
      c.globalAlpha=max(0,.35+.56*a);
      c.fillStyle=late||blood?'#ffad43':crypt||S===1?'#bdffff':'#ffd78a';
      c.fillRect(u,v,1,d>.79?2:1);
      if(a>.89&&d>.7){c.fillRect(u-1,v+1,3,1);c.fillRect(u,v-1,1,4)}
    }
    c.restore()
  }
  return {draw};
})();
