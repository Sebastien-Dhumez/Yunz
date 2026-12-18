/* Ailes du guet · animation en pixels natifs, indépendante des combats.
   Chaque plume fléchit autour du fermoir. Les deux côtés partagent les
   mêmes poses sur une seule planche, 36 × 44 pixels par pose. */
const WatchWings=(()=>{
 const {round,floor,sin,cos,min,max,PI}=Math;
 const colors={x:'12132d',i:'20325d',d:'13506c',t:'087c92',a:'19bfc4',s:'64edef',m:'c0fff3',w:'fffde0',
   h:'683746',b:'b56639',o:'ea9837',g:'ffd273',y:'fff8b6'};
 const rgb=Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,v.match(/../g).map(z=>parseInt(z,16))]));
 const W=36,H=44,N=13,ready=new Uint8Array(2*N);
 let sheet;
 // Bord d'attaque et rémiges, de la plus longue à la plus courte.
 const plumes=[[31,-37,2.4],[32,-30,2.7],[31,-24,2.7],[28,-18,2.7],[25,-13,2.5],[21,-9,2.2],[17,-7,2]];
 function paint(open,parade){
   const im=sheet.createImageData(W,H),ink=new Array(W*H);
   const dot=(x,y,k)=>{ink[(round(y)+H)*W+round(x)]=k};
   const span=parade?1:.8;
   const hinge=round((parade?16:14)+open*2),top=round(-22-open*4);
   function feather(x,y,tx,ty,bend,size,metal=false){
     const dx=tx-x,dy=ty-y,n=Math.hypot(dx,dy);
     const nx=-dy/n,ny=dx/n;
     for(let i=0;i<=n*2;i++){
       const f=i/(n*2),arch=f*(1-f);
       const cx=x+dx*f+nx*bend*4*arch,cy=y+dy*f+ny*bend*4*arch;
       const radius=(.4+size*(1-f*f))*(.9+.3*sin(PI*f));
       for(let j=-radius;j<=radius;j+=.45){
         const q=j/radius;
         const k=metal?(q>.71?'h':q>.16?'b':f>.79?'y':q>-.47?'g':'o'):
          q>.73?'i':q>.27?(f<.40?'t':'a'):q>-.46?(f>.77?'m':f>.48?'s':'a'):
          f>.72?'w':f>.47?'m':f>.28?'s':'t';
         dot(cx+j*nx,cy+j*ny,k)
       }
     }
     dot(tx,ty,metal?'y':'w')
   }
   for(let j=plumes.length-1;j>=0;j--){
     const [a,b,size]=plumes[j],lag=1-j*.07;
     const tx=hinge+(a-17)*span*(.88+.12*open)-2*(1-open);
     const ty=top+(b+25)*span+(1-open)*lag*5;
     feather(hinge-1-.8*j,top+1+j*.74,tx,ty,1.75,size*span)
   }
   // Rangée de petites plumes et armature dorée.
   for(let j=3;j>=0;j--){
     feather(hinge-1-j,top+1+j*.75,hinge+(8-j*2)*span,top+(j*3-2)*span,1.1,1.6*span)
   }
   feather(4,-13,hinge,top,-2,1.7,true);
   feather(hinge,top,hinge+(8+open*2)*span,top-(4+open*2)*span,1,1.05,true);
   const gem=['...y...','..ygb..','.gmsob.','ywsatoh','.osdgh.','..ogh..','...b...'];
   for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(gem[j][i]!=='.')dot(hinge+i-3,top+j-3,gem[j][i]);
   for(let i=0;i<ink.length;i++){
     let k=ink[i];
     if(!k){
       if(!ink[i+1]&&!ink[i-1]&&!ink[i-W]&&!ink[i+W])continue;
       k='x'
     }
     im.data.set(rgb[k],4*i);im.data[4*i+3]=255
   }
   return im
 }
 const lift=[0,-1,-2,-1,0,-1,-2,-1],strike=[[1,2,1,0,1,1],[0,1,1,0,1,1],[0,-1,1,1,0,0]];
 function draw(c,x,y,t,o={}){
   if(!sheet){
     const cv=typeof document==='undefined'?new c.canvas.constructor(W*N,H*2):document.createElement('canvas');
     cv.width=W*N;cv.height=H*2;sheet=cv.getContext('2d')
   }
   const parade=!!o.village,hero=o.hero??0,move=!!o.move,dash=!!o.dash,attack=o.attack??-1;
   const side=cos(o.dir??1.57),profile=Math.abs(sin(o.dir??1.57))<=.72;
   if(o.reduced)t=0;
   const frame=floor(t*(move?11:6))%8,step=min(5,floor(attack*6));
   const rise=dash?4:attack>=0?strike[hero][step]:move?lift[frame]:+(frame>=5);
   const flap=o.reduced?.56:dash?1:attack>=0?.29+.71*sin(attack*PI):move?.48+.34*sin(t*11*PI/4):.64+.29*sin(3.2*t);
   const high=round(max(0,min(1,flap))*(N-1)),key=high+(parade?N:0);
   if(!ready[key]){
     sheet.putImageData(paint(high/(N-1),parade),high*W,parade?H:0);
     ready[key]=1
   }
   c.save();c.imageSmoothingEnabled=false;
   c.translate(round(x),round(y)+rise-(hero===1?1:0));
   c.globalAlpha*=parade?1:dash?.85:.78;
   for(let i=0;i<2;i++){
     // De profil, les ailes pointent toutes deux vers l'arrière.
     const far=profile&&i===0,dir=profile?(side>0?-1:1):2*i-1;
     c.save();
     if(far){c.translate(0,-3);c.globalAlpha*=.68}
     c.scale(dir*(far?.78:1),1);
     c.drawImage(sheet.canvas,high*W,parade?H:0,W,H,0,-H,W,H);
     if(!far&&!o.reduced&&!o.low){
       const opacity=c.globalAlpha;
       for(let j=0;j<(parade?4:2);j++){
         const f=(t*.76+j*.31+(dir>0?.39:0))%1;
         const px=round((parade?26:21)+f*5+4*cos(j+f*2.7));
         const py=round(-11-21*f-3*sin(j));
         c.globalAlpha=opacity*sin(PI*f);
         if(j===0&&f>.35&&f<.66){
           c.fillStyle='#73f7ef';c.fillRect(px-1,py,3,1);c.fillRect(px,py-2,1,5)
         }
         c.fillStyle=j%2?'#ffda79':'#fffedf';c.fillRect(px,py,1,1)
       }
     }
     c.restore()
   }
   c.restore()
 }
 return {draw}
})();
