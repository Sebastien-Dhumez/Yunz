/* Les cinq éléments · Duel miniature sans état de jeu ni tirage aléatoire.
   Le héros montre la faiblesse du secteur, le gardien son attaque. */
const ElementArt=(()=>{
 const W=360,H=112,T=2*Math.PI;
 const {round,floor,sin,cos,min,max,abs}=Math;
 const rooms=[],white='#fff9df';
 const palette={
   fire:['#a52334','#ff5e20','#ffb42c','#ffef85'],
   water:['#264cbc','#138ef5','#49d8ff','#bffbff'],
   wind:['#11766b','#0ecf95','#55ffc1','#ceffe6'],
   earth:['#552737','#af5b3e','#f59d41','#ffe3a3'],
   lightning:['#5c22ba','#984aff','#d898ff','#f6e8ff']
 };
 let c;
 function box(x,y,w,h,col){
   c.fillStyle=col;c.fillRect(round(x),round(y),w,h)
 }
 function line(x,y,X,Y,col,width=1){
   const steps=max(1,round(max(abs(X-x),abs(Y-y))));
   c.fillStyle=col;
   for(let i=0;i<=steps;i++)c.fillRect(round(x+(X-x)*i/steps),round(y+(Y-y)*i/steps),width,width)
 }
 function oval(x,y,w,h,col){
   for(let i=-h;i<=h;i++){
     const l=round(w*Math.sqrt(1-i*i/((h+.25)*(h+.25))));
     box(x-l,y+i,2*l+1,1,col)
   }
 }
 function glow(x,y,w,h,key,amount){
   c.save();c.globalAlpha*=amount;c.globalCompositeOperation='lighter';
   c.translate(round(x),round(y));c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,Loot.elementColors[key]);g.addColorStop(.42,palette[key][1]+'85');g.addColorStop(1,palette[key][0]+'00');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function field(area){
   if(rooms[area])return rooms[area];
   const bg=document.createElement('canvas'),scene=document.createElement('canvas');
   bg.width=W;bg.height=H;scene.width=480;scene.height=270;
   const b=bg.getContext('2d'),s=scene.getContext('2d');
   s.imageSmoothingEnabled=false;b.imageSmoothingEnabled=false;
   if(area===4){
     const r={loadout:{area:4},room:5,phase:1,seed:39,route:'calm',found:0};
     Object.assign(r,World.goal(r));
     const cam={x:r.x-240,y:r.y-259,w:480,h:270};
     s.translate(-cam.x,-cam.y);Terrain.draw(s,r,cam);Monuments.draw(s,r,cam,2);
     b.drawImage(scene,0,24,480,200,0,0,W,76);
     b.drawImage(scene,0,224,480,46,0,76,W,36)
   }else{
     Scenery.draw(s,[1,3,5,5][area],'calm',23,2,1,area);
     if(area===3){
       b.drawImage(scene,0,14,480,111,0,0,W,76);
       b.drawImage(scene,0,125,480,48,0,76,W,36)
     }else b.drawImage(scene,0,0,480,150,0,0,W,H)
   }
   const shade=b.createLinearGradient(0,0,0,H);
   shade.addColorStop(0,'#0908225c');shade.addColorStop(.45,'#0e061e96');
   shade.addColorStop(.8,'#130d264a');shade.addColorStop(1,'#0c091edb');
   b.fillStyle=shade;b.fillRect(0,0,W,H);
   return rooms[area]=bg
 }
 function glint(x,y,r,col){
   box(x-r,y,r*2+1,1,col);box(x,y-r-1,1,r*2+3,col);box(x,y,1,1,white)
 }
 function seal(x,y,key,r,t){
   glow(x,y,r+17,12,key,.7);
   oval(x,y,r-5,4,'#0e071ada');
   const p=palette[key];
   for(let i=0;i<96;i++){
     const a=T*i/96;
     box(x+r*cos(a),y+6*sin(a),2,1,i%12===0?p[3]:p[1]);
     if(i%8===0)box(x+(r+4)*cos(a+t),y+8*sin(a+t),2,1,p[3])
   }
 }
 function flame(p,t){
   for(let k=0;k<3;k++){
     const n=42-k*8;
     for(let i=0;i<n;i++){
       const f=i/n,h=round((10-k*3)*(1-f)+2*sin(i*.36-t*11+k));
       const y=2*sin(i*.18-t*9)-f*f*10;
       if(h>0)box(-i,y-h,1,h*2,p[1+k])
     }
     oval(0,0,10-k*3,10-k*3,p[1+k])
   }
   oval(2,1,4,4,white)
 }
 function stream(p,t,key){
   const wind=key==='wind';
   if(wind){
     for(let i=0;i<3;i++){
       const q=(i*.333+t*1.35)%1,x=-q*54,y=sin(i*15+t*8)*14;
       line(x,y,x+4,y-2,p[2],2);line(x,y+1,x+2,y,p[3])
     }
   }
   for(let i=0;i<54;i++){
     const u=i/54,amp=sin(u*Math.PI)*(wind?10:6),a=wind?i*.08-t*6:i*.18-t*9;
     const y=round((2+amp)*sin(a)),h=round((1-u)*7);
     if(!wind)box(-i,y-h,1,h*2+1,p[1]);
     box(-i,y-h,1,1+floor(3*(1-u)),p[2]);
     box(-i,-y+h,1,1+floor(2*(1-u)),p[3]);
     if(wind&&i<42)box(-i,y+3-h,1,1,p[3])
   }
   if(!wind){
     oval(0,0,10,9,p[1]);oval(-1,-2,9,7,p[2]);oval(3,0,5,7,p[3]);
     box(3,-5,4,4,white);box(5,-3,3,5,white)
   }else{
     for(let k=0;k<3;k++)for(let f=0;f<=32;f++){
       const a=T*(k/3-f/124)-t*9,r=4+f*.28;
       box(r*cos(a),r*sin(a),2,2,f<20?p[3]:p[2])
     }
     glint(1,0,3,white)
   }
 }
 function stone(p,t){
   for(let j=0;j<4;j++){
     const s=j===3?10:4,x=j===3?0:-15-j*9,y=j===3?0:round(sin(t*11+j*5)*11);
     for(let i=-s;i<=s;i++){
       const r=round((s-min(4,abs(i)*.42))*(abs(i)===s?.58:1));
       const off=round(i*sin(t*9+j)*.45);
       box(x-r+off,y+i,r*2+1,1,p[0]);
       if(abs(i)<s){
         box(x-r+off+1,y+i,r*2-1,1,p[1]);
         box(x+off+min(1,i),y+i,r-min(1,i),1,i<0?p[3]:p[2])
       }
     }
   }
   line(-6,-8,-2,0,p[2]);line(-2,0,4,2,p[3]);line(4,2,1,9,p[2])
 }
 function arc(p,t){
   const n=floor(t*23);
   for(let k=0;k<2;k++){
     let x=0,y=0;
     for(let i=1;i<=7;i++){
       const X=-i*8+4*sin(i*3),Y=sin(i*13.4+n*2+k*4)*10;
       line(x,y,X,Y,p[1+k],3);line(x+1,y+1,X+1,Y+1,k?white:p[2]);
       x=X;y=Y
     }
   }
   oval(0,0,9,8,p[2]);glint(0,0,12,p[3]);oval(0,0,5,5,white);
   line(3,-11,-6,2,p[3],3);line(-6,2,5,-2,p[3],3);line(5,-2,-2,11,p[3],3)
 }
 // La trajectoire haute et la trajectoire basse restent lisibles au croisement.
 function spell(key,t,start,x0,x1,y0,y1,curve){
   const p=palette[key],u=(t-start),side=x1>x0?1:-1;
   if(u<-.33||u>1.45)return;
   const f=min(1,max(0,u)),x=x0+(x1-x0)*f,y=y0+(y1-y0)*f+curve*sin(f*Math.PI);
   const strength=min(1,(u+.33)*3.1,(1.45-u)*2.8);
   glow(x,91,36,9,key,strength*.46);glow(x,y,40,36,key,strength);
   c.save();c.translate(round(x),round(y));c.scale(side,1);
   if(u<0){
     for(let j=0;j<9;j++){
       const a=j*T/9+t*6,r=22*(1-strength);
       box(cos(a)*r,sin(a)*r,2,2,p[3])
     }
     oval(0,0,round(strength*8),round(strength*7),p[2]);glint(0,0,round(strength*5),white)
   }else if(u<1){
     c.save();
     if(u<.16)c.scale(.55+u*2.8,.55+u*2.8);
     for(let i=0;i<18;i++){
       const r=(i*.335+t*1.35)%1;
       box(-r*59,round(sin(i*31.7+t*4)*(8+r*10)),i%3+1,i%2+1,p[1+i%3])
     }
     if(key==='fire')flame(p,t);
     else if(key==='earth')stone(p,t);
     else if(key==='lightning')arc(p,t);
     else stream(p,t,key);
     c.restore()
   }else{
     const age=(u-1)/.45;
     c.globalAlpha=1-age*age;
     for(let i=0;i<16;i++){
       const a=i*T/16,r=6+Math.sqrt(age)*(17+13*sin(i*4.49)),h=(1-age)*15;
       line(cos(a)*r,sin(a)*r,cos(a)*(r+h),sin(a)*(r+h),p[i%2+2],i%3===0?2:1)
     }
     if(age<.45)glint(0,0,round(16*(1-age*2)),white)
   }
   c.restore()
 }
 function draw(canvas,area,hero,t,reduced=false,gear,blue=false){
   if(canvas.width!==W)canvas.width=W;
   if(canvas.height!==H)canvas.height=H;
   c=canvas.getContext('2d');c.save();c.imageSmoothingEnabled=false;
   c.drawImage(field(area),0,0);
   t=reduced?1.12:t%2.4;
   const {attack,weak}=Loot.affinity(area);
   const step=sin(Math.PI*min(1,max(0,(t-.15)/.73))),rush=sin(Math.PI*min(1,max(0,(t-.59)/.32)));
   const x=round(51+step*13-6*sin(Math.PI*min(1,max(0,(t-1.72)/.3))));
   const b=round(303-rush*12+4*sin(Math.PI*min(1,max(0,(t-1.44)/.28))));
   seal(x,92,weak,31,t);seal(b,92,attack,41,-t);
   for(let j=0;j<22;j++){
     const key=j%2?weak:attack,px=(j*31.1)%159+13,py=(90-j*13%81-t*15+96)%96;
     box((j%2?px:W-px)+sin(t*3+j)*4,py,1,1+j%2,palette[key][j%3+1])
   }
   c.save();c.translate(x,91);c.scale(1.5,1.5);
   Sprites.hero(c,0,0,t,{hero,gear,blue,reduced,dir:-.16,blade:Loot.elementColors[weak],attack:t<.15||t>.84?-1:(t-.15)/.69,
     hit:t>=1.72&&t<1.78,guard:t>1.5&&t<2.1?1:0});
   c.restore();
   Sprites.enemy(c,b,91,t,{type:'boss',sector:area,dir:Math.PI,phase:1,kind:area===4?'starfall':'slam',
     state:t<.27||t>1?'walk':t<.62?'wind':'attack',progress:t<.62?(t-.27)/.35:(t-.62)/.38,hit:t>=1.44&&t<1.50});
   spell(weak,t,.44,99,284,60,54,-22);
   spell(attack,t,.72,265,76,58,66,14);
   c.restore()
 }
 return {draw}
})();
