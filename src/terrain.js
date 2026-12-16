/* Vesper — mosaïque du sol. Les positions des pavés, fissures et plantes
   sont attachées aux coordonnées de la carte. Leur tirage est indépendant
   du sens de défilement, de la fréquence d'affichage et de la simulation. */
const Terrain = (() => {
  const {min,max,round,floor,abs,sqrt,sin,cos,imul,PI}=Math;
  const W=160,H=144,LIMIT=60, TAU=2*PI;
  const colors=[
    { // Sous-bois et roses sauvages
      earth:[0x1b2532,0x243338,0x2d4342,0x3c5547,0x526546,0x617250],
      blade:[0x1c2a32,0x314433,0x54733e,0x79934e,0xa9b866],
      flower:[0x631c3c,0xc6314e,0xf96850,0xffcb71], fallen:[0x784138,0xb06a44,0xd18c45,0x97383c],
      soil:0x5d4942, gravel:0xa68c6d,stone:0x77747c,paver:0x8b7f75,
      accent:0xd9ae6a, alloy:0x876050, enamel:0x622b42,glint:0xffe6a3
    },{ // Lichen et violettes de la nécropole
      earth:[0x181b36,0x242845,0x2b3850,0x304b59,0x406462,0x507973],
      blade:[0x1c213b,0x344458,0x417068,0x5e9f91,0x92d8b7],
      flower:[0x482d75,0x7d51be,0xb99bfe,0xdde8ff],fallen:[0x723f70,0x815b99,0x857aa6,0x61b8b2],
      soil:0x493d57,gravel:0x8d7f9d,stone:0x686b88,paver:0x6a7284,
      accent:0x87bfca,alloy:0x56628d,enamel:0x422f67,glint:0xcaf8ff
    },{ // Roche volcanique, braises et pétales de cendre
      earth:[0x221b2c,0x332332,0x43313a,0x533c40,0x644847,0x7f574c],
      blade:[0x251e30,0x493041,0x863b44,0xb14e36,0xe68c47],
      flower:[0x4d1825,0xa83127,0xeb5c29,0xffc15b],fallen:[0x8f5242,0xb63632,0xcd6e36,0xd59649],
      soil:0x593838,gravel:0xa77962,stone:0x806566,paver:0x826864,
      accent:0xe29d5b,alloy:0x975044,enamel:0x79283a,glint:0xffdb87
    },{ // Ardoise, suie, laiton et fer bleui des Forges
      earth:[0x13182c,0x182439,0x203042,0x2d3f52,0x465460,0x605e66],
      blade:[0x151b29,0x243546,0x334955,0x506573,0x668396],
      flower:[0x412c36,0x7d463a,0xd66d37,0xffbe64],fallen:[0x36485c,0x735045,0x966049,0xcb8848],
      soil:0x433e49,gravel:0x837982,stone:0x656877,paver:0x5b6072,
      accent:0xe5a662,alloy:0xa25c3c,enamel:0x1d2b42,glint:0xffdf8d
    },{ // Sous-bois alpin, glycine, mosaïque de lapis et d’or
      earth:[0x111730,0x151f39,0x192f44,0x1e4252,0x2d595f,0x4c7b79],
      blade:[0x101b34,0x164058,0x25736e,0x529e99,0x97e6c6],
      flower:[0x551d65,0xa84aa8,0xec99da,0xffeee6],fallen:[0x44326e,0x6a4892,0xa076c3,0x789dd4],
      soil:0x303454,gravel:0x7d99b2,stone:0x4b5476,paver:0x5c6e8f,
      accent:0xe8c180,alloy:0xa38458,enamel:0x182043,glint:0x9ff8ff
    }
  ];
  const ink=0x171427, ivory=0xffeed4;
  const cache=new Map(),pens=new Uint32Array(W*H);
  let seed,area,palette,worldKey,originX,originY,sites,trails,nearby,lanes,local;
  function hash(x,y){
    let h=imul(x,97951393)^imul(y,606217381)^seed;
    h=imul(h^(h>>>16),0x7feb352d);h=imul(h^(h>>>15),0x846ca68b);
    return (h^(h>>>16))>>>0
  }
  function random(){local=(imul(local,1664525)+1013904223)>>>0;return local/4294967296}
  const int=(m,n)=>m+floor(random()*(n-m+1));
  function blend(a,b,t){
    const u=256-(t*256|0),v=256-u;
    return (((a&0xff00ff)*u+(b&0xff00ff)*v)>>>8 & 0xff00ff)
         | (((a&0xff00)*u+(b&0xff00)*v)>>>8 & 0xff00)
  }
  const tone=(a,d)=>d>0?blend(a,ivory,d):blend(a,ink,-d);
  function put(x,y,col,a=1){
    const i=round(x)-originX,j=round(y)-originY;
    if(i<0||j<0||i>=W||j>=H)return;
    const k=j*W+i;pens[k]=a===1?col:blend(pens[k],col,a)
  }
  function row(x,y,w,col,a=1){
    const j=round(y)-originY;
    if(j<0||j>=H)return;
    const i=round(x)-originX;
    let k=j*W+max(i,0),end=j*W+min(i+w,W);
    if(a===1){while(k<end)pens[k++]=col}
    else while(k<end){pens[k]=blend(pens[k],col,a);k++}
  }
  function line(x,y,endX,endY,col,a=1){
    const n=max(1,round(max(abs(x-endX),abs(y-endY))));
    for(let i=0;i<=n;i++)put(x+(endX-x)*i/n,y+(endY-y)*i/n,col,a)
  }
  function diamond(x,y,w,h,col,a=1){
    for(let j=-h;j<=h;j++){
      const n=round(w*(1-abs(j)/h));row(x-n,y+j,2*n+1,col,a)
    }
  }
  function ellipse(x,y,w,h,col,a){
    for(let j=-h;j<=h;j++){
      const n=round(w*sqrt(1-j*j/(h*h)));row(x-n,y+j,2*n+1,col,a)
    }
  }
  function polygon(points,col,a){
    const y=points.map(p=>p[1]),xs=[];
    for(let j=max(originY,Math.ceil(min(...y)));j<min(originY+H,max(...y));j++){
      xs.length=0;
      for(let k=0,last=points.length-1;k<points.length;last=k++){
        const [x0,y0]=points[last],[x1,y1]=points[k];
        if((y0<=j&&y1>j)||(y0>j&&y1<=j))xs.push(round(x0+(j-y0)*(x1-x0)/(y1-y0)))
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2)row(xs[i],j,xs[i+1]-xs[i]+1,col,a)
    }
  }

  // Champs continus à trois échelles. Les bordures de la chaussée se
  // découpent sur une grille de deux pixels pour garder le grain du décor.
  function noise(x,y){
    const i=floor(x),j=floor(y),u=x-i,v=y-j;
    return ((1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+
              v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1)))/4294967296
  }
  function distance(x,y){
    let d=300;
    for(let i=0;i<lanes.length;i++){
      const s=lanes[i],dx=x-s.x,dy=y-s.y,t=min(1,max(0,(dx*s.u+dy*s.v)*s.inv));
      const l=dx-t*s.u,b=dy-t*s.v;
      d=min(d,sqrt(l*l+b*b)-s.w)
    }
    return d
  }
  function plaza(x,y){
    let d=300;
    for(let i=0;i<nearby.length;i++){
      const p=nearby[i],dx=(x-p.x)*.948,dy=y-p.y;d=min(d,sqrt(dx*dx+dy*dy)-165)
    }
    return d
  }
  function base(){
    const P=palette;
    for(let j=0;j<H;j+=4){
      const y=j+originY;
      for(let i=0;i<W;i+=4){
        const x=i+originX,k=j*W+i;
        const cloud=noise(x/83,y/67), moss=noise(x/21,y/14),
              fleck=noise(x/6,y/4), salt=(hash(x,y)&255)/256;
        const shade=cloud*.40+moss*.38+fleck*.17+salt*.05;
        let col=P.earth[min(5,max(0,floor(shade*8-1)))];
        const erosion=(moss-.5)*27+(fleck-.5)*14+(salt-.5)*8;
        const d=min(distance(x,y)+erosion,plaza(x,y)+erosion*.43);
        if(d<9){
          const soil=tone(P.soil,(shade-.5)*.51);
          col=d<0?soil:blend(col,soil,d<5?.64:.32)
        }
        const alt=tone(col,(salt-.5)*.11);
        pens[k]=pens[k+1]=pens[k+W]=pens[k+W+1]=col;
        pens[k+2]=pens[k+3]=pens[k+W+2]=pens[k+W+3]=salt<.5?alt:col;
        pens[k+2*W]=pens[k+2*W+1]=pens[k+3*W]=pens[k+3*W+1]=salt>.5?alt:col;
        pens[k+2*W+2]=pens[k+2*W+3]=pens[k+3*W+2]=pens[k+3*W+3]=col
      }
    }
  }
  function fracture(x,y,len,tilt){
    for(let j=0;j<len;j++){
      const n=int(0,2)*tilt;
      line(x+1,y,x+n+1,y+1,ivory,.18);
      line(x,y,x+n,y+1,ink,.5);
      y++;x+=n;if(random()<.31)tilt=-tilt
    }
  }
  function slab(x,y,w,h,col){
    const lo=tone(col,-.32),top=tone(col,.18),rim=tone(col,-.15);
    const chip=int(1,3),nick=int(1,3);
    for(let j=0;j<h;j++){
      const u=max(0,chip-j),v=max(0,nick+j-h+1);
      const start=x+u,length=w-u-v;
      row(start,y+j,length,j===h-1?ink:j===h-2?lo:j===0?top:col,j===h-1?.6:1);
      if(j<h-2){
        put(start,y+j,top,.45);put(start+length-2,y+j,rim);
        put(start+length-1,y+j,ink,.55)
      }
    }
    const cut=int(4,w-4);
    if(random()<.43){row(x+cut,y,2,lo);put(x+cut+1,y+1,top)}
    for(let j=0;j<w*.28;j++){
      const i=int(2,w-5);
      row(x+i,y+int(2,h-3),min(int(1,6),w-i-2),random()<.57?rim:top,random()*.71)
    }
    if(random()<.064)fracture(x+int(1,w-1),y+int(0,h-4),int(5,14),random()<.5?1:-1)
  }
  function paving(){
    const P=palette;
    for(let j=floor((originY-28)/13); j*13<originY+H; j++){
      const y=j*13+2,edge=i=>i*25+(j%2)*12+hash(i,j)%9;
      for(let i=floor((originX-72)/25); i*25<originX+W+36; i++){
        const x=edge(i),w=edge(i+1)-x,cx=x+(w>>1),cy=y+6;
        const courtyard=plaza(cx,cy),road=distance(cx,cy);
        if(courtyard>10&&(area===3||road>15))continue;
        local=hash(i+123,j);const weather=noise(cx/44,cy/30);
        const d=min(courtyard,road+(weather-.5)*24);
        if(d>int(-10,6)||(d>-18&&random()<.32))continue;
        let stone=courtyard<0?P.stone:P.paver;
        if(courtyard>-23&&random()<.4)stone=blend(stone,P.soil,.45);
        stone=tone(stone,(weather-.52)*.28+(random()-.5)*.105);
        if(courtyard>=-14&&w>=21&&random()<.57){
          const w1=int(9,w-9);
          slab(x,y,w1,13,stone);slab(x+w1,y,w-w1,13,tone(stone,-.12))
        }else slab(x,y,w,13,stone)
      }
    }
  }
  // Dalles de métal embouties en losange. La trame reste continue aux
  // bifurcations et la couleur varie légèrement d’une plaque à l’autre.
  function iron(x,y,k){
    const u=x+2*y,v=x-2*y,a=u&63,b=v&63;
    const i=min(a,63-a),j=min(b,63-b),m=min(i,j);
    let col;
    if(m<2)col=0x1c1d30;
    else if(m<4)col=a===m||b!==m&&a!==63-m?0x9b93a1:0x38354a;
    else if(i>=8&&i<=12&&j>=8&&j<=12)col=(a<32?1:-1)*(i-10)>(b<32?1:-1)*(j-10)?ink:0xc9a16d;
    else{
      const tone=hash(u>>6,v>>6)&3;
      col=tone===0?0x5b5e71:tone===1?0x62697c:tone===2?0x6a6d7f:0x6a7180;
      if(i+j>45)col=blend(col,0x2f3349,.22);
      if(m===7||i+j===45)col=blend(col,0xaab4c3,.33);
      const wear=hash(x>>2,y)&127;
      if(wear<8)col=blend(col,wear<3?0xffead5:0x151d3a,.16)
    }
    pens[k]=blend(col,pens[k],.17)
  }
  // Bordure de marbre et tesselles de turquoise serties dans le laiton.
  function inlay(edge,band,k){
    const d=round(edge),r=abs(d+3),notch=abs(band-21);
    if(d>9){pens[k]=blend(pens[k],0x101631,.034*(27-d));return}
    if(d< -11)return;
    let c=r===8||r===5||d===9?ink:r===7?0xc2a166:r===6?0x685362:
      r===4?0x58638d:r===3?0x1d304d:r===2?0x206382:0x54aebf;
    if(d>5)c=d===6?0x9489a5:0x383b61;
    const m=notch+r;
    if(m<10)c=m===9?ink:m===8?0xb38154:m===7?0xffdc92:m>3?0x1c2442:m===3?0x295a83:m>1?0x5dbad2:0xe1ffff;
    else if(r<5&&(band<2||band===11||band===31))c=band?0x4a5172:ink;
    pens[k]=c
  }
  // Les rigoles sont encastrées sous une grille. La largeur et la distance
  // au bord sont calculées sur l’union des tronçons, sans raccord aux tuiles.
  const edges=new Float32Array(W),bands=new Uint8Array(W);
  function causeways(){
    if(!lanes.length)return;
    for(let j=0;j<H;j++){
      const y=j+originY;
      let first=W,last=0;
      edges.fill(27);
      for(const s of lanes){
        // Réduire le calcul à la seule portion de la bande qui coupe
        // cette ligne de la tuile. En dehors du pont, garder le sol.
        const rad=s.w+27,dy=y-s.y;
        if(y<s.top-rad||y>s.bottom+rad)continue;
        const center=s.v?s.x+dy*s.u/s.v:0;
        const half=s.v?rad*s.length/abs(s.v):Infinity;
        const l=max(0,Math.ceil(max(s.left-rad,center-half))-originX);
        const h=min(W-1,floor(min(s.right+rad,center+half))-originX);
        for(let i=l;i<=h;i++){
          const dx=i+originX-s.x;
          const t=(dx*s.u+dy*s.v)*s.inv;
          let edge,band;
          if(t>0&&t<1){
            edge=abs(dx*s.v-dy*s.u)/s.length-s.w;
            band=round(t*s.length)%42
          }else{
            const u=t<=0?dx:dx-s.u,v=t<=0?dy:dy-s.v;
            edge=sqrt(u*u+v*v)-s.w;
            band=edge< -10?0:round((Math.atan2(v,u)+PI)*s.w)%42
          }
          if(edge<edges[i]){edges[i]=edge;bands[i]=band}
        }
        first=min(l,first);last=max(h,last)
      }
      for(let i=first;i<=last;i++){
        const edge=edges[i],x=i+originX,k=j*W+i;
        if(edge>=27||plaza(x,y)<-1)continue;
        if(area===4){inlay(edge,bands[i],k);continue}
        if(edge< -10){
          iron(x,y,k);
          if(edge> -21)pens[k]=blend(pens[k],0xe57d39,.023*(21+edge));
          continue
        }
        const d=round(edge),band=bands[i];
        const wide=band<6,bolt=wide&&band>1&&band<4;
        let c;
        if(d>15){
          pens[k]=blend(pens[k],0x100f21,.072*(27-d));continue
        }else if(d===15||d===10||d===-10||d===-3)c=ink;
        else if(d===14||d===-9)c=0x976749;
        else if(d===11||d===-4)c=0xeaa75e;
        else if(d>=12||d<=-5)c=0x544354;
        else if(d===-2||d===9)c=0x8c4a34;
        else if(d===-1||d===8)c=0xbe5c2e;
        else if(d===0||d===7)c=0x412635;
        else{
          const z=hash(x>>2,y>>2)&7;
          c=z===0?0xd8632c:z<4?0xf18a32:z<7?0xffac47:0xffdc78;
          if(band%7<2)c=band%7?0x7f4530:ink
        }
        if(wide&&d>-10&&d<15){
          c=band===0?0xe2a266:band===5?ink:0x614d52;
          if(bolt&&(d===-7||d===12))c=0xffda8b;
          if(bolt&&(d===-6||d===13))c=ink
        }
        pens[k]=c
      }
    }
  }
  function tuft(x,y,height,flower){
    const P=palette,L=P.blade,F=P.flower;
    row(x-4,y,9,ink,.62);
    for(let i=0;i<5;i++){
      let u=x+i-2,n=round((i-2)*.65),h=int(2,height);
      line(u+1,y,u+n+1,y-h,L[0]);line(u,y,u+n,y-h,L[i<2?1:2]);
      line(u+round(n*.66),y-round(h*.66),u+n,y-h,L[int(2,4)]);
      if(flower&&i%2===0&&random()<.59){
        const cx=u+n,cy=y-h;
        row(cx-1,cy,3,F[0]);row(cx-1,cy-1,3,F[1]);row(cx,cy-2,2,F[2]);put(cx,cy-1,F[3])
      }
    }
  }
  function pebble(x,y,n,col){
    row(x-n,y+1,n*2+2,ink,.63);row(x-n,y,n*2+1,tone(col,-.31));
    row(x-n+1,y-1,n*2,col);row(x-n+1,y-2,n,tone(col,.21))
  }
  function litter(){
    const P=palette;
    // Débord de chaque cellule décorative dans les tuiles adjacentes.
    for(let j=floor((originY-30)/12);j*12<originY+H+30;j++){
      for(let i=floor((originX-30)/14);i*14<originX+W+30;i++){
        local=hash(i-777,j);
        const x=14*i+int(0,13),y=12*j+int(0,11);
        const g=plaza(x,y),d=min(distance(x,y),g),v=noise(x/37,y/23);
        if(area===3&&g>0&&d<=20||area===4&&g>0&&d>=-12&&d<10||random()<(d<-20?.84:d<2?.36:.29))continue;
        const trail=d<10;
        if(random()<(trail?.64:.33)){
          const n=int(2,9);
          for(let k=0;k<n;k++){
            const cx=x+int(-8,8),cy=y+int(-5,5);
            row(cx,cy,int(1,3),ink,.43);
            put(cx,cy+1,P.gravel,.77)
          }
          if(d>-18&&random()<.49)pebble(x,y,int(1,3),P.gravel)
        }else if(d<-12||v<.35||random()<.21){
          const n=int(2,d<-12?4:6);
          for(let k=0;k<n;k++){
            const cx=x+int(-12,12),cy=y+int(-5,5);
            const c=P.fallen[int(0,3)];
            row(cx-1,cy,3,ink,.42);row(cx-1,cy-1,2,c,.85);
            put(cx+1,cy-2,c);put(cx,cy-1,tone(c,.14))
          }
        }else if((area===2||area===3)&&random()<.61){
          for(let k=0;k<4;k++)pebble(x+int(-6,6),y+int(-4,4),int(1,3),tone(P.soil,random()*.19));
          if(random()<.36){row(x,y,4,0xba342a);put(x+1,y,0xffbc47)}
        }else{
          const n=v>.63?4:1;
          for(let k=0;k<n;k++){
            tuft(x+int(-8,8),y+int(-5,5),int(3,8),v>.72&&d>0)
          }
        }
      }
    }
  }
  // Les constellations sont gravées dans l’émail sombre de chaque place.
  const stars=[
    [[-48,-15],[-25,-25],[-7,-16],[11,-13],[45,-14],[40,9],[7,10],[11,-13]],
    [[-49,1],[-29,19],[-6,-14],[19,4],[37,-24]],
    [[-30,-26],[-6,-6],[2,1],[9,9],[35,22],[-13,27],[9,9],[29,-24],[-30,-26]],
    [[-38,-21],[-16,4],[21,-4],[38,16],[1,24],[-16,4]],
    [[-42,21],[-17,10],[6,-4],[25,-16],[43,-24],null,[-35,-15],[-11,-14],[6,-4],[19,17],[29,27]]
  ];
  function constellation(x,y,n){
    const nodes=stars[n];
    ellipse(x,y,65,47,0x142140,.85);
    for(let i=0;i<96;i++){
      const h=hash(i,n),u=(h&127)-64,v=(h>>>10&127)-64;
      if(u*u+v*v*2<3900)put(x+u,y+v,h%5?0x6282a6:0x91dce7,.7)
    }
    for(let i=1;i<nodes.length;i++){
      if(!nodes[i]||!nodes[i-1])continue;
      const [u,v]=nodes[i-1],[a,b]=nodes[i];
      line(x+u,y+v+1,x+a,y+b+1,ink);
      line(x+u,y+v,x+a,y+b,palette.accent,.8)
    }
    nodes.forEach((p,i)=>{
      if(!p)return;
      const u=x+p[0],v=y+p[1],r=i===0||i===2?6:3;
      diamond(u,v,r,r+1,ink);diamond(u,v,r-1,r,palette.alloy);
      row(u-r,v,2*r+1,palette.accent);line(u,v-r-1,u,v+r+1,palette.accent);
      diamond(u,v,1,2,palette.glint)
    })
  }
  // Cinq emblèmes incrustés dans le dallage, entre deux filets de cuivre.
  function arms(x,y,n){
    const P=palette,F=P.accent,B=ink,E=P.enamel;
    const poly=(a,c=B,t=.78,s=1)=>polygon(a.map(([u,v])=>[x+s*u,y+v]),c,t);
    const stroke=(u,v,a,b,c=F,t=.7)=>line(x+u,y+v,x+a,y+b,c,t);
    const gem=(u,v,h=3)=>{
      diamond(x+u,y+v,h+2,h+2,B,.87);diamond(x+u,y+v,h+1,h+1,F,.75);
      diamond(x+u,y+v,h,h,E);put(x+u,y+v-1,P.glint,.93)
    };
    if(area===4)constellation(x,y,n);
    else if(area===3&&n===4){
      // L’éclipse et l’enclume du Colosse.
      ellipse(x,y-16,23,16,B,.96);ellipse(x,y-16,22,15,F,.88);
      ellipse(x+4,y-19,18,13,E,.98);
      poly([[-50,-3],[44,-3],[44,6],[27,6],[20,12],[30,20],[30,24],[-20,24],
        [-20,20],[-11,14],[-15,9],[-30,8],[-44,3]],B,.96);
      stroke(-49,-3,44,-3);stroke(-48,-2,-29,7);stroke(-29,7,-17,7);
      stroke(-19,22,29,22);stroke(41,4,26,4);stroke(-17,2,27,2);
      gem(5,9,6)
    }else if(n===0){
      for(const s of [-1,1]){
        poly([[3,-5],[16,-15],[29,-15],[55,-28],[52,-19],[37,-11],[51,-14],
              [42,-6],[29,-3],[45,-4],[35,2],[22,4],[33,7],[20,10],[9,9],[3,4]],B,.75,s);
        for(const [u,v,k] of [[53,-24,-6],[45,-11,-3],[39,-2,0],[28,7,3]])stroke(s*10,k,u*s,v,F,.52);
        poly([[0,10],[14,26],[4,24],[0,30]],B,.72,s)
      }
      poly([[-13,-7],[0,-9],[11,-6],[7,10],[0,21],[-7,10]]);
      ellipse(x,y-11,7,7,B,.8);poly([[-3,-16],[-13,-14],[-16,-9],[-8,-11],[-3,-9]]);
      stroke(-6,-14,0,-13);put(x-4,y-12,P.glint);gem(0,0,4)
    }else if(n===1){
      for(let k=0;k<8;k++){
        const a=k*PI/4,p=(r,b)=>[x+round(r*sin(a+b)),y-round(.73*r*cos(a+b))];
        polygon([p(9,0),p(27,-.37),p(43,-.27),p(47,0),p(43,.27),p(27,.37)],B,.7);
        polygon([p(9,0),p(28,-.29),p(40,-.22),p(44,0),p(40,.22),p(28,.29)],E,.74);
        line(...p(31,-.23),...p(37,.12),F,.65);line(...p(17,0),...p(34,-.06),F,.7)
      }
      ellipse(x,y,18,14,B,.8);gem(0,0,8)
    }else if(n===2){
      for(const s of [-1,1]){
        poly([[12,-14],[37,-28],[55,-20],[43,-17],[53,-14],[34,-10],[46,-6],[15,5]],B,.63,s);
        for(let i=0;i<3;i++)stroke(19*s,-11+i*5,(46-i*4)*s,-21+i*7)
      }
      ellipse(x,y-4,23,19,B,.86);ellipse(x,y-5,21,17,F,.66);
      poly([[-16,1],[-13,19],[-5,24],[5,24],[13,19],[16,1]],F,.62);
      for(const s of [-1,1]){
        ellipse(x+10*s,y-1,7,5,B,.91);
        for(let j=1;j<=3;j++)stroke(4*j*s,14,4*j*s,24-j,B,.8)
      }
      diamond(x,y+8,3,5,B,.91);gem(0,-14,2)
    }else if(n===3){
      for(let i=0;i<16;i++){
        const a=i*PI/8,p=(r,b)=>[x+round(r*sin(a+b)),y-round(.69*r*cos(a+b))];
        polygon([p(13,-.31),p(i%2?34:52,0),p(13,.31)],B,.79);
        polygon([p(18,-.21),p(i%2?30:47,0),p(15,0)],F,.62)
      }
      ellipse(x,y,23,17,B,.84);ellipse(x,y,21,15,F,.72);
      ellipse(x+5,y-3,17,13,E,.96);gem(6,-3,4)
    }else{
      for(const s of [-1,1]){
        poly([[0,-28],[18,-3],[41,-20],[33,15],[0,21]],B,.81,s);
        poly([[0,-23],[17,0],[37,-14],[30,11],[0,16]],E,.76,s);
        stroke(0,-24,17*s,1);stroke(17*s,1,37*s,-14);stroke(37*s,-14,30*s,11);
        stroke(0,16,30*s,11);stroke(0,20,32*s,15);gem(42*s,-21);gem(23*s,5,2)
      }
      gem(0,-27);gem(0,3,7)
    }
  }
  function site(p){
    const x=p.x,y=p.y,P=palette,F=P.accent;
    const ring=(r,k,col,a)=>{
      const h=round(k*r);
      for(let j=max(-h,originY-y);j<=min(h,originY+H-1-y);j++){
        let dx=round(r*sqrt(1-j*j/(h*h)));
        const prev=round(r*sqrt(1-max(0,abs(j)-1)**2/(h*h)));
        row(x+dx,y+j,prev-dx+1,col,a);row(x-prev,y+j,prev-dx+1,col,a)
      }
    };
    const medallion=(u,v,n)=>{
      diamond(u,v,n+2,n+1,ink,.91);diamond(u,v,n,n-1,F,.86);
      diamond(u,v,n-2,n-3,P.enamel);put(u,v-1,P.glint)
    };
    const ornament=(r,k,count,outer)=>{
      for(let i=0;i<count;i++){
        const a=i*TAU/count,dx=sin(a),dy=cos(a)*k;
        const u=x+r*dx,v=y+r*dy;
        if(abs(u-originX-W/2)>W/2+12||abs(v-originY-H/2)>H/2+12)continue;
        if(i%8===0){medallion(u,v,outer?9:6);continue}
        const d=i%2===0?2:1;
        line(u-d*dx,v-d*dy,u+d*dx,v+d*dy,F,.74);
        if(outer&&i%2===0)put(u,v,P.glint,.56)
      }
    };
    for(let i=0;i<11;i++)ring(161+i,.948,ink,.55);
    for(const d of [160,162,170]){
      ring(d,.948,ink,.7);ring(d-1,.948,F,.76)
    }
    ornament(165,.948,128,true);
    if(abs(x-originX-W/2)>W/2+143||abs(y-originY-H/2)>H/2+120)return;
    for(const d of [99,101,125])ring(d,.75,ink,.21);
    for(let i=0;i<8;i++){
      const point=(r,a)=>[x+sin(i*PI/4+a)*r,y+cos(i*PI/4+a)*r*.75];
      const p1=point(86,-.106),p2=point(86,.106),p3=point(114,0);
      polygon([p1,p2,point(114,0)],ink,.48);line(...p1,...p3,F,.53);line(...p2,...p3,F,.45);
      line(...point(86,0),...point(108,0),P.alloy,.75);
      medallion(...point(125,0),5)
    }
    if(area===4){
      for(let i=0;i<16;i++){
        const a=i*PI/8,u=round(x+132*sin(a)),v=round(y+107*cos(a));
        if(i%2===0){medallion(u,v,4);continue}
        ellipse(u,v,12,10,ink,.88);ellipse(u,v,11,9,F,.8);ellipse(u,v,10,8,P.enamel);
        ellipse(u,v,7,6,P.glint,.82);
        // Le terminateur décrit les huit phases de la lune.
        const phase=(i-1)/2;
        for(let j=-6;j<=6;j++){
          const w=round(7*sqrt(1-j*j/36)),d=round((w+.5)*(1+cos(phase*PI/4)));
          row(phase<4?u-w:u+w-d+1,v+j,d,P.enamel)
        }
      }
    }else if(area===3){
      // L’engrenage sertit chaque médaillon dans l’ardoise. Une flamme
      // en cuivre émaillé occupe l’emplacement libre entre deux dents.
      for(let i=0;i<24;i++){
        const a=i*TAU/24,pt=(s,b)=>[x+sin(a+b)*s,y+cos(a+b)*s*.72];
        const tooth=(r,s,b,col)=>polygon([pt(r,-b),pt(s,-b),pt(s,b),pt(r,b)],col,.87);
        tooth(82,103,.08,ink);tooth(86,101,.068,P.alloy);tooth(86,99,.054,P.enamel);
        line(...pt(100,-.06),...pt(100,.06),F,.84);
        line(...pt(89,-.053),...pt(98,-.053),F,.67);
        const [u,v]=pt(92,0);
        diamond(u,v,2,2,P.alloy,.8);put(u,v,P.glint);
        if(i%3!==1)continue;
        const [tx,ty]=pt(134,PI/24);
        diamond(tx,ty,13,9,ink,.82);diamond(tx,ty,11,7,P.alloy);
        diamond(tx,ty,9,6,P.enamel);diamond(tx,ty,6,4,0xf58a3d);
        diamond(tx,ty,3,2,P.glint)
      }
    }
    ellipse(x,y,83,60,ink,.19);
    for(let i=75;i<=85;i++)ring(i,.72,ink,.58);
    for(const d of [67,72,74,84,86])ring(d,.72,F,.72);
    ornament(79,.72,64,false);
    arms(x,y,p.index)
  }
  function border(){
    const dx=World.W-originX,dy=World.H-originY;
    if(min(originX,originY,dx-W,dy-H)>90)return;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const d=min(i+originX,j+originY,dx-1-i,dy-1-j);
      if(d<80){
        const k=j*W+i;pens[k]=blend(pens[k],0x100c21,.95*(1-d/80)**2)
      }
    }
  }
  function bake(i,j){
    originX=i*W;originY=j*H;
    const l=originX-75,r=originX+W+75,t=originY-60,b=originY+H+60;
    nearby=sites.filter(p=>p.x>l-205&&p.x<r+205&&p.y>t-205&&p.y<b+205);
    lanes=trails.filter(p=>p.right>l-90&&p.left<r+90&&p.bottom>t-90&&p.top<b+90);
    base();paving();
    if(area===3||area===4)causeways();
    litter();
    for(const p of nearby)site(p);
    border();
    let tile;
    if(cache.size>=LIMIT){
      const oldest=cache.keys().next().value;
      tile=cache.get(oldest);cache.delete(oldest)
    }else{
      tile=document.createElement('canvas');tile.width=W;tile.height=H
    }
    const c=tile.getContext('2d',{alpha:false}),img=c.createImageData(W,H),pix=img.data;
    for(let k=0,n=0;k<pens.length;k++){
      const color=pens[k];pix[n++]=color>>16;pix[n++]=(color>>8)&255;
      pix[n++]=color&255;pix[n++]=255
    }
    c.putImageData(img,0,0);
    return tile
  }
  function setup(r,key){
    worldKey=key;area=r.loadout.area;seed=(r.seed^imul(area+1,223741))>>>0;
    cache.clear();palette=colors[area];
    sites=World.places(r).map((p,index)=>({x:round(p.x),y:round(p.y),index}));
    const points=World.chests(r),paths=World.paths(r);
    const forks=paths.filter(([,b])=>points.some(ch=>ch.x===b.x&&ch.y===b.y)).map(([a])=>a);
    trails=paths.map(([a,b],i)=>{
      const u=b.x-a.x,v=b.y-a.y;
      const branch=forks.some(p=>p===a||p===b);
      const w=area===3?(branch?27:42):(branch?24:37+(hash(i,55)%9));
      return {x:a.x,y:a.y,u,v,inv:1/max(.01,u*u+v*v),w,length:sqrt(u*u+v*v),
        left:min(a.x,b.x),right:max(a.x,b.x),top:min(a.y,b.y),bottom:max(a.y,b.y)}
    })
  }
  function draw(c,r,cam){
    const key=r.seed+'/'+r.loadout.area;
    if(key!==worldKey)setup(r,key);
    const x0=max(0,floor((cam.x-3)/W)),x1=min(World.W/W-1,floor((cam.x+cam.w+3)/W));
    const y0=max(0,floor((cam.y-3)/H)),y1=min(World.H/H-1,floor((cam.y+cam.h+3)/H));
    let missing=false;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const id=j*32+i;let tile=cache.get(id);
      if(tile)cache.delete(id);else {tile=bake(i,j);missing=true}
      cache.set(id,tile);c.drawImage(tile,i*W,j*H)
    }
    // Anticiper une seule tuile par image. On étale ainsi le coût des
    // changements de colonne ou de rangée pendant une course diagonale.
    if(missing||(x1-x0+3)*(y1-y0+3)>LIMIT)return;
    const west=max(0,floor((cam.x-63)/W)),east=min(World.W/W-1,floor((cam.x+cam.w+63)/W));
    const north=max(0,floor((cam.y-63)/H)),south=min(World.H/H-1,floor((cam.y+cam.h+63)/H));
    for(let j=north;j<=south;j++)for(let i=west;i<=east;i++){
      const id=j*32+i;
      if(!cache.has(id)){cache.set(id,bake(i,j));return}
    }
  }
  return {draw}
})();
