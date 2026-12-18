/* Vesper au crépuscule. Les repères suivent les deux illustrations originales,
   en pixels. Aucune particule ne consomme les tirages de l'expédition. */
const VillageFX=(()=>{
 const {sin,round,PI}=Math;
 const wide={
   stars:[[379,21],[511,17],[570,48],[641,50],[669,109],[711,28],[743,54]],
   meteor:[750,8,-230,90],
   smoke:[[309,102,317,79,283,66,312,43,286,13],[423,264,414,253,436,232,433,223]],
   // Sources au premier plan puis fenêtres, vitrail et horloge.
   lamps:[[76,458,83],[382,406,73],[644,517,44],[892,516,46],[1147,380,70],[1472,743,104],
     [534,505,32],[988,505,33],[1053,168,122],[539,296,49],[212,181,70],[224,341,59],
     [409,536,48],[990,457,36],[136,521,56],[1394,274,67],[583,396,28]],
   floor:[[173,612,87],[391,589,68],[1149,604,80],[1395,610,108]],
   fire:[1449,516,30],
   pool:[770,523,78],
   // Chaque filet relie un bec de la vasque au point de chute de l'eau.
   jets:[[766,413,760,431],[775,413,783,431],[754,434,751,468],[787,434,790,468],
     [749,434,742,468],[792,434,800,468],[718,472,706,522],[733,472,726,522],[765,472,764,517],
     [776,472,777,517],[806,472,814,522],[821,472,835,522]],
   falls:[[874,293,870,344,10],[858,348,851,397,15]]
 };
 const tall={
   stars:[[120,37],[259,51],[328,108],[380,29],[524,90],[638,43],[728,24],[836,44],
     [491,160],[661,142],[160,166],[397,255],[331,353],[783,184],[108,259]],
   meteor:[753,76,-301,169],
   smoke:[[95,549,103,526,76,511,84,493,103,479],[881,539,876,511,886,494,907,479,910,454],
     [149,613,156,604,145,586]],
   lamps:[[46,897,69],[213,845,58],[375,937,42],[563,936,43],[714,827,60],[889,1395,116],
     [301,910,32],[614,910,32],[647,566,111],[257,680,43],[100,681,41],[102,789,54],
     [224,946,37],[599,854,38],[69,942,46],[847,727,53],[360,808,25]],
   floor:[[117,1013,79],[210,999,62],[717,1008,73],[857,1018,81]],
   fire:[883,935,21],
   pool:[469,947,61],
   jets:[[466,856,461,872],[473,856,478,872],[457,874,453,902],[482,874,485,902],
     [453,874,446,902],[485,874,492,902],[428,905,417,946],[439,905,434,946],[465,905,464,941],
     [473,905,473,941],[500,905,505,946],[511,905,521,946]],
   falls:[[495,685,490,732,10],[483,735,478,776,15]]
 };
 // Trois dégradés partagés entre les halos. Le dessin ne touche qu'aux petits
 // rectangles éclairés, sans aucun flou appliqué à la scène entière.
 let amber,aqua,mist;
 function halo(c,core,edge){
   const g=c.createRadialGradient(0,0,0,0,0,64);
   g.addColorStop(0,core);g.addColorStop(.4,edge);g.addColorStop(1,'#00000000');
   return g
 }
 function light(c,g,x,y,w,h,alpha){
   c.save();c.translate(x,y);c.scale(w/64,h/64);
   c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(-64,-64,128,128);c.restore()
 }
 function glint(c,x,y,k){
   c.fillRect(x-k,y-1,2*k,2);c.fillRect(x-1,y-k,2,2*k);c.fillRect(x-2,y-2,4,4)
 }
 function sky(c,p,t,low){
   c.fillStyle='#edfbff';
   for(let i=0;i<p.stars.length;i+=low?2:1){
     const s=p.stars[i],q=.5+.5*sin(t*(1.38+i*.09)+i*4.2);
     c.globalAlpha=.78*q*q;glint(c,s[0],s[1],round(3+q*7))
   }
   const u=(t+10)%13.7;
   if(!low&&u<1){
     const a=p.meteor;
     for(let i=0;i<18;i++){
       const f=u-i*.014;
       if(f<0)break;
       const x=round(a[0]+a[2]*f),y=round(a[1]+a[3]*f);
       c.globalAlpha=(1-i/18)*sin(PI*u);
       if(i===0)glint(c,x,y,6);
       else c.fillRect(x-2,y-1,5,2)
     }
   }
   for(let i=0;i<p.smoke.length;i++){
     if(low&&i)break;
     const a=p.smoke[i],last=a.length/2-1;
     for(let j=0;j<(low?4:8);j++){
       const f=(t*(.22+i*.035)+j*(low ? .25 : .125))%1;
       const n=Math.floor(f*last),r=f*last-n,k=n*2;
       const x=a[k]+(a[k+2]-a[k])*r+4*f*sin(5*t+j),y=a[k+1]+(a[k+3]-a[k+1])*r;
       const size=5+16*f;
       light(c,mist,x,y,size,size*.84,.32*sin(f*PI))
     }
   }
 }
 function street(c,p,t,low){
   for(let i=0;i<(low?8:p.lamps.length);i++){
     const a=p.lamps[i],k=t+i*1.72;
     const pulse=i<8 ? .41+.10*sin(k*3.1)+.06*sin(k*9.7)+.035*sin(k*14) : .20+.12*sin(k*1.32);
     light(c,amber,a[0],a[1],a[2],a[2],pulse)
   }
   if(!low)for(let i=0;i<p.floor.length;i++){
     const a=p.floor[i];light(c,amber,a[0],a[1],a[2],27,.28+.10*sin(t*3.1+i*4))
   }
   const x=p.fire[0],y=p.fire[1],r=p.fire[2];
   light(c,amber,x,y-9,r*3.3,r*3,.56+.13*sin(t*9)+.09*sin(t*14));
   c.fillStyle='#ffed84';
   for(let i=0;i<(low?4:9);i++){
     const f=(t*(.95+i*.07)+i*.381)%1;
     const dx=r*.73*sin(i*7)+4*sin(t*4+i);
     const h=round((1-f)*(r*.6+7*sin(t*11+i)));
     c.globalAlpha=.85*(1-f);
     c.fillRect(round(x+dx),y-h,4,h);
     c.fillRect(round(x+dx+f*10),round(y-f*2.7*r),2,3)
   }
 }
 function water(c,p,t,low){
   const x=p.pool[0],y=p.pool[1],w=p.pool[2];
   light(c,aqua,x,y-9,w*1.56,63,.37+.12*sin(t*3));
   light(c,aqua,x,y+70,w*1.3,18,.21+.06*sin(t*4));
   c.fillStyle='#b8f8ff';
   for(let i=0;i<p.falls.length;i++){
     const a=p.falls[i];
     for(let j=0;j<(low?3:7);j++){
       const f=(t*1.18+j*.37+i*.21)%1;
       const dx=a[0]+(a[2]-a[0])*f+a[4]*sin(j*2.41);
       c.globalAlpha=.39*sin(f*PI);
       c.fillRect(round(dx),round(a[1]+(a[3]-a[1]-8)*f),2,9)
     }
     light(c,aqua,a[2],a[3],29,14,.32+.1*sin(t*4+i))
   }
   c.fillStyle='#edffff';
   for(let i=0;i<p.jets.length;i++){
     const a=p.jets[i],h=a[3]-a[1];
     for(let j=0;j<(low?1:3);j++){
       const f=(t*(1.39+(i%3)*.06)+(i*.56+j*.33))%1;
       const dx=round(a[0]+(a[2]-a[0])*f*(2-f));
       const dy=round(a[1]+h*f*f);
       c.globalAlpha=.37+.5*f;c.fillRect(dx-1,dy,3,2+round(f*4))
     }
   }
   for(let i=0;i<(low?12:37);i++){
     const f=(t*(1.34+.16*(i%5))+i*.618)%1;
     const dx=round(x+w*sin(i*4.7)+(f-.5)*18*sin(i)),dy=round(y-f*(1-f)*(31+10*(i%8)));
     c.globalAlpha=.82*sin(PI*f);
     if(i%7===0)glint(c,dx,dy,4);
     else c.fillRect(dx,dy,2,3)
   }
 }
 function draw(c,portrait,t,low){
   if(!amber){
     amber=halo(c,'#fff797','#ff8a2c72');aqua=halo(c,'#acffff','#39c7ff77');mist=halo(c,'#fff2eb','#e4c9ff99')
   }
   const p=portrait?tall:wide;
   c.save();sky(c,p,t,low);street(c,p,t,low);water(c,p,t,low);c.restore()
 }
 return {draw}
})();
