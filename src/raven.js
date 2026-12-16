/* Le corbeau des contrats. Le plumage se dessine sur une grille de 48 px.
   La dernière rémige suit le poignet avec un léger retard. */
const Raven=(()=>{
 const {sin,cos,round,abs}=Math,N=48,H=N/2,TAU=2*Math.PI;
 const palette={
   k:'100d20',i:'201a39',v:'362b59',l:'5c569b',p:'9d9dde',
   r:'743b32',b:'c47029',g:'ffb837',s:'ffe474',f:'fffcc6',
   t:'117389',u:'2de3dd',a:'b6ffff',W:'ffffff'
 };
 const colors=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,v.match(/../g).map(n=>parseInt(n,16))]));
 const tail=[
   '...gssggblvvii..',
   '....bgslppvlii..',
   '....rfglvvlvvii.',
   '..sgglllviilvvi.',
   '...bsppiilllvvi.',
   '...gbvillvviik..',
   '.gslllviikkk....',
   '.sfgviikk.......',
   'ggbikk..........'
 ];
 const body=[
   '.........lvvvvlv....',
   '......vlpppllliivl..',
   '....vlllvvviivlllvv.',
   '..vivviiivvvvkkvilvi',
   '.vllvkkvvkkivilikivi',
   'ilviivlvillikvvviivi',
   '..iiivkkiiivliiiivik',
   '....iiiiiikvvikkvil.',
   '.....krbiikkkiviik..',
   '....bgrbirikkkii....',
   '....r.brk...kk......'
 ];
 const head=[
   '.....lppplv......',
   '...ilppvvllv.....',
   '.vipllvviivli....',
   'vllvvkiggggii....',
   '..vviifsgkkkgbb..',
   '.lvvikkaWukigssgb',
   'vlvivikuuikrkbbgs',
   '.vivilvkkviiikrr.',
   '..iivivvlvik.....',
   '.ibriivilvi......',
   '..bgsrvivki......',
   '...kgsbivk.......',
   '.....rbgi........',
   '.......r.........'
 ];
 // Rémiges, couvertures, puis l'épaule. L'or dessine un second chevron
 // dans le tiers supérieur de chaque aile.
 const wing=[
   '......s..............',
   '......fg.............',
   '...g...fsg...........',
   '...sb..bfsb..........',
   '...gsg..bgsgb........',
   '.g..gsgr.vssgb.......',
   '.sgr.ggsrvplgsgb.....',
   '..gsbgigglvlvbgsg....',
   'g..bsggvilpviiigsg...',
   'gsgrbllgvilvvglplsg..',
   '.bggglvlivvlssbvlvsb.',
   '...gblviivsgrviglivg.',
   '.gbglivvgbvlvbllivvg.',
   '..bgllggiivigpvigllv.',
   '...bsgvivvlsslvlpiivi',
   '..bggvvvgbviivvviiiv.',
   '...rlilviillpvvkiii..',
   '....vvviivvviikii....',
   '......viikii.........'
 ];
 const far={f:'s',s:'g',g:'b',b:'r',r:'i',p:'l',l:'v',v:'i',i:'k'};
 const trims={r:'t',b:'t',g:'u',s:'a',f:'W'};
 const poses=[],halos=[];
 function canvas(ctx,n){
   const el=typeof document==='undefined'?new ctx.canvas.constructor(n,n):document.createElement('canvas');
   el.width=el.height=n;return el
 }
 function pose(ctx,frame,pet){
   const key=frame+(pet?16:0);
   if(poses[key])return poses[key];
   const tile=canvas(ctx,N),c=tile.getContext('2d'),img=c.createImageData(N,N),grid=new Array(N*N);
   const dot=(x,y,k)=>{if(k!=='.')grid[(H+y)*N+H+x]=k};
   const stamp=(x,y,rows)=>rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)dot(x+i,y+j,s[i])});
   const phase=frame*TAU/16,up=cos(phase),lift=round(1.3*sin(phase-.65));
   function feathers(back){
     const beat=cos(phase-.16),fold=Math.max(0,-sin(phase)),amp=beat*(1-.2*fold);
     const span=round((back?-3:1)-amp*(back?16:21)),base=back?-2:1;
     const height=Math.max(3,abs(span-base)),direction=span<base?-1:1;
     const width=round((back?14:21)*(1-.18*fold-.21*(1-abs(up))));
     const reach=back?1:11*abs(beat)-5+Math.max(0,-beat)*4;
     for(let j=0;j<=height;j++){
       const u=j/height;
       const row=wing[height<=4?7+round((1-u)*7):round((1-u)*(wing.length-1))];
       const sway=round(u*(reach-fold*3)+sin(u*Math.PI)*sin(phase)*2);
       const right=back?5+round(13*u):4;
       for(let i=0;i<width;i++){
         const k=row[Math.min(row.length-1,Math.floor(i*row.length/width))];
         const x=right-width+i+sway,y=base+direction*j;
         dot(x,y,back?(far[k]||k):pet&&j<=3?(trims[k]||k):k)
       }
     }
   }
   feathers(true);
   stamp(-19,-1+round(sin(phase+.3)),tail);
   stamp(-10,-3,body);
   feathers(false);
   stamp(2,-8,head);
   const jewel=pet?'u':'g';
   stamp(6,3,['.b.','b'+jewel+'b',jewel+'W'+jewel,'.'+jewel+'.','.r.']);
   if(pet){
     stamp(4,-8,['...g...','..sag..','.gsugs.','s.k.ki.']);
     stamp(6,3,['.u.','uaW','tWu','.u.','.t.','.a.'])
   }
   for(let i=0;i<grid.length;i++){
     const k=grid[i]||(grid[i-1]||grid[i+1]||grid[i+N]||grid[i-N]?'k':null);
     if(!k)continue;
     const [r,g,b]=colors[k],n=i*4;
     img.data[n]=r;img.data[n+1]=g;img.data[n+2]=b;img.data[n+3]=255
   }
   c.putImageData(img,0,0);
   return poses[key]={tile,lift}
 }
 function halo(ctx,pet){
   const i=+pet;
   if(halos[i])return halos[i];
   const tile=canvas(ctx,56),c=tile.getContext('2d'),light=c.createRadialGradient(28,28,2,28,28,28);
   light.addColorStop(0,pet?'#a0ffed':'#fff696');
   light.addColorStop(.4,pet?'#42eaf082':'#ffb42996');
   light.addColorStop(1,pet?'#23dbff00':'#ff8b1000');
   c.fillStyle=light;c.fillRect(0,0,56,56);
   return halos[i]=tile
 }
 function draw(ctx,x,y,t,{dir=0,scale=1,pet=false,reduced=false,low=false}={}){
   const time=reduced?0:Math.max(0,t),frame=low?Math.floor(time*15)%8*2:Math.floor(time*30)%16;
   const sprite=pose(ctx,frame,pet);
   ctx.save();ctx.imageSmoothingEnabled=false;
   ctx.translate(round(x),round(y));ctx.scale(cos(dir)<0?-scale:scale,scale);
   const opacity=ctx.globalAlpha;
   ctx.globalAlpha=opacity*(.82+.14*cos(time*6));
   ctx.drawImage(halo(ctx,pet),-28,-28);
   ctx.globalAlpha=opacity;
   ctx.drawImage(sprite.tile,-H,-H+sprite.lift);
   if(!low)for(let i=0;i<6;i++){
     const u=(time*.85+i*.382)%1,px=round(-21+3*sin(i*10+u*5)+i*6),py=round((i%2?17:-9)-u*10);
     const size=sin(Math.PI*u);
     ctx.globalAlpha=opacity*size;
     ctx.fillStyle=pet?'#73ffee':'#ffde61';
     if(size>.75&&i%3!==2){ctx.fillRect(px-1,py,3,1);ctx.fillRect(px,py-2,1,5)}
     ctx.fillStyle='#fffee2';ctx.fillRect(px,py,1,1)
   }
   ctx.restore()
 }
 return {draw}
})();
