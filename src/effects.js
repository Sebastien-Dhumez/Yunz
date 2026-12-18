/* Tout le rendu se fait dans le repère du monde, sans changer l'état des combats. */
const View=(()=>{
 const $=s=>document.getElementById(s),c=$('arena').getContext('2d',{alpha:false}),fx=[],S=Profile.data.settings;
 const {PI,cos,sin,round,abs,min,max}=Math,TAU=2*PI;
 const clip=Voyage.clamp;
 let shake=0,w=0,h=0,lastText='',lastTime=0;
 let atlasAt=-1,hudAt=-1,nav=null;
 const camera=createCamera(),cam=camera.frame;
 const panels=['player','progress','endhud','towerHud','boss','minimap','crossroads',
   'lootBanner','tip','notice','advance','base','swing','roll','cast'].map($);
 function layout(run){
   const game=$('game');
   if(!camera.layout(game.clientWidth,game.clientHeight,run))return false;
   w=game.clientWidth;h=game.clientHeight;
   const cv=$('arena');cv.width=cam.w;cv.height=cam.h;
   c.imageSmoothingEnabled=false;
   atlasAt=-1;resetPanels();
   return true
 }
 function resetPanels(){
   if(hudAt>=0)panels.forEach(el=>el.classList.remove('overHero'));
   hudAt=-1
 }
 // Au bord de la carte, le décor s'arrête mais Lyra continue à se déplacer.
 // Mesurer les commandes à leur position réelle (encoches et mode gaucher).
 function uncover(r){
   if(cam.x>0&&cam.y>0&&cam.x+cam.w<World.W&&cam.y+cam.h<World.H)return resetPanels();
   const now=performance.now();
   if(hudAt>=0&&now-hudAt<50)return;
   hudAt=now;
   const sx=w/cam.w,sy=h/cam.h,x=(round(r.x)-cam.x)*sx,y=(round(r.y)-cam.y)*sy;
   const covered=panels.map(el=>{
     if(el.hidden)return false;
     const box=el.getBoundingClientRect();
     return box.width>0&&x+20*sx>box.left&&x-20*sx<box.right&&
       y+(r.stats.shield||r.stats.energy||r.stats.cost?29:6)*sy>box.top&&y-(r.arcana?76:50)*sy<box.bottom
   });
   panels.forEach((el,i)=>el.classList.toggle('overHero',covered[i]))
 }
 function follow(r,dt){
   camera.follow(r,dt,S.reduced);
   if(r.stars)uncover(r);
   if(!r.practice&&!r.tower&&(performance.now()-atlasAt>94||atlasAt<0)){
     Atlas.draw($('mini'),r,true,cam);atlasAt=performance.now();
     const ux=(r.x-cam.x)*w/cam.w,uy=(r.y-cam.y-25)*h/cam.h;
     $('minimap').classList.toggle('obscures',!r.stars&&uy<152&&(w>h?ux<194:ux>w-154))
   }
 }
 function circle(x,y,r,color,stroke='',line=1,a=0,b=TAU){
   c.beginPath();c.arc(x,y,max(.01,r),a,b);
   if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
 }
 function txt(s,x,y,col,sz=11){
   c.font='900 '+sz+'px Nunito, sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=2.8;c.strokeStyle='#09162e';c.strokeText(s,round(x),round(y));c.fillStyle=col;c.fillText(s,round(x),round(y))
 }
 function shadow(x,y,r,ctx=c){ctx.fillStyle='#19213758';ctx.beginPath();ctx.ellipse(x,y-1,r,r*.37,0,0,TAU);ctx.fill()}
 function flash(text,sec=1.35){lastText=text;lastTime=performance.now()+sec*1000;$('notice').textContent=text;$('notice').style.opacity=1}
 function burst(x,y,col,n=10){
   if(S.reduced)n=3;
   for(let j=0;j<n;j++){let a=Math.random()*TAU,d=18+Math.random()*75;fx.push({kind:'p',x,y:y-10,dx:cos(a)*d,dy:sin(a)*d-22,col,t:0,dur:.2+Math.random()*.32})}
 }
 // L'améthyste reprend les facettes de l'icône du compteur. Toute la
 // lumière diffuse est précalculée, y compris pour les variantes cyan.
 const trails=new WeakMap(),gems=[];
 let chain=null,pulse=null;
 function stone(rare){
   const i=+rare;
   if(gems[i])return gems[i];
   const pixels=['......00...','.....0550..','....054430.','...05444330','..055443210','..054332210','.0543322210','.043321110.','.032211110.','0322111120.','022111230..','.0211230...','..01130....','...030.....','....0......'];
   const tones=rare?['#091649','#0364bd','#039ce5','#24e6fb','#94fcff','#ffffff']:['#28104a','#6425ba','#9c44fa','#c880ff','#f4beff','#fffbed'];
   const tile=document.createElement('canvas');
   tile.width=tile.height=35;
   const p=tile.getContext('2d'),g=p.createRadialGradient(17,17,1,17,17,17);
   g.addColorStop(0,'#fff');g.addColorStop(.4,rare?'#20ffffa3':'#e886ffb5');
   g.addColorStop(1,rare?'#03cefe00':'#9e39ff00');
   p.fillStyle=g;p.fillRect(0,0,35,35);
   pixels.forEach((s,y)=>{for(let x=0;x<s.length;x++)if(s[x]!=='.'){
     p.fillStyle=tones[+s[x]];p.fillRect(12+x,10+y,1,1)
   }});
   return gems[i]=tile
 }
 function glint(x,y,size,col){
   x=round(x);y=round(y);
   c.fillStyle=col;c.fillRect(x-size,y,2*size+1,1);c.fillRect(x,y-size-1,1,2*size+3);
   c.fillStyle='#fff';c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3)
 }
 // Les traînées suivent les positions réellement dessinées, sans les
 // inscrire dans la sauvegarde. Fenêtre temporelle identique à 30 et 60 Hz.
 function trail(g,x,y,col){
   let path=trails.get(g);
   if(!path){path=[];trails.set(g,path)}
   if(!path.length||g.flight>path[path.length-1].t)path.push({x,y,t:g.flight});
   while(path.length>10||path[0].t<g.flight-.15)path.shift();
   if(path.length<2)return;
   c.strokeStyle=col;c.lineCap='round';
   for(let j=1;j<path.length;j++){
     const a=path[j-1],b=path[j],u=j/path.length;
     c.globalAlpha=.7*u;c.lineWidth=1+3*u;
     c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
     if(j%3===1){
       c.fillStyle='#fffaff';c.fillRect(a.x+2*g.spin,a.y-2,2,2)
     }
   }
   c.globalAlpha=1
 }
 function crystals(r){
   if(!r.crystals?.length)return;
   c.save();
   for(const g of r.crystals){
     const x=round(g.x),y=round(g.y-g.z);
     if(x<cam.x-20||y<cam.y-22||x>cam.x+cam.w+20||y>cam.y+cam.h+22)continue;
     const rare=g.value===3,flying=g.flight>=0,col=rare?'#7effff':'#ebb5ff';
     const f=S.reduced?0:g.age*4.8+g.id*2.39;
     shadow(x,round(g.y)+2,rare?7:5);
     if(flying&&!S.reduced)trail(g,x,y,col);
     const size=rare?39:33;
     const angle=S.reduced?0:round((flying?g.flight*12*g.spin:.25*sin(f))*8)/8;
     c.save();c.translate(x,y);if(angle)c.rotate(angle);
     c.drawImage(stone(rare),-(size>>1),-(size>>1),size,size);c.restore();
     const shine=sin(f);
     if(!S.reduced&&shine>.43)glint(x-4,y-5,round(shine*2.6),col);
     if(rare&&!S.reduced)glint(x+7,y+3,1,col)
   }
   c.restore()
 }
 function magnet(r,t,dt){
   if(!(r.magnetTime>0)){pulse=null;return}
   c.save();c.translate(round(r.x),round(r.y));
   c.globalAlpha=min(1,r.magnetTime*4);
   for(let j=0;j<3;j++){
     const a=TAU*j/3+(S.reduced?0:t*3.8);
     c.strokeStyle=j?'#e095ff':'#69efff';c.lineWidth=1.6;
     c.beginPath();c.ellipse(0,-1,18,8,0,a,a+1.6);c.stroke();
     glint(18*cos(a),8*sin(a)-1,1,'#a1f2ff')
   }
   if(pulse&&!S.reduced){
     const u=min(1,pulse.t+=dt/.55),radius=15+(pulse.radius-15)*(1-u)**1.5;
     c.globalAlpha=.72*sin(PI*u);
     for(let j=0;j<6;j++){
       const a=j*TAU/6+u*1.65,col=j%2?'#a6f9ff':'#d99cff';
       circle(0,-4,radius,'',col,1.3,a-.49,a);
       glint(cos(a)*radius,sin(a)*radius-4,2,col);
       c.fillStyle=col;c.fillRect(round(cos(a+.25)*radius*.76),round(sin(a+.25)*radius*.76)-5,2,2)
     }
     if(u===1)pulse=null
   }
   c.restore()
 }
 function pickup(r,dt){
   if(!chain)return;
   const u=chain.t+=dt;
   if(u>.75){chain=null;return}
   c.save();
   const x=round(r.x),y=round(r.y);
   if(u<.27&&!S.reduced){
     c.globalAlpha=1-u/.27;
     for(let j=0;j<6;j++){
       const a=TAU*j/6+u*3,d=9+u*51;
       glint(x+cos(a)*d,y-13+sin(a)*d,1,j%2?'#a5efff':'#e0adff')
     }
   }
   c.globalAlpha=min(1,(.75-u)*4);
   const top=y-(buffs.some(k=>r.arcana?.[k]>0)?76:49)-(S.reduced?0:round((1-Math.exp(-7*u))*10));
   const near=r.ground?.find(q=>abs(q.x-x)<35&&abs(q.y-q.z-11-top)<25);
   const shift=near?(near.x<x?38:-38):0,left=x+shift-(chain.value>9?16:12);
   c.drawImage(stone(false),left-13,top-16,26,26);
   txt('+'+chain.value,x+shift+6,top,'#f1cbff',12);c.restore()
 }
 // Le moteur possède la position, la hauteur, le vol et le ramassage.
 // Les cinq textures de lumière sont indépendantes de la durée du séjour au sol.
 const beams=[];
 function beam(tier){
   if(beams[tier])return beams[tier];
   const image=document.createElement('canvas'),col=Loot.colors[tier];
   image.width=109;image.height=142;
   const p=image.getContext('2d'),height=54+tier*15,base=16+tier*2;
   p.translate(54,116);
   // Une nappe elliptique sur les dalles, puis la colonne derrière l’objet.
   function glow(y,rx,ry,alpha){
     p.save();p.translate(0,y);p.scale(rx,ry);
     const g=p.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,'#ffffff');g.addColorStop(.24,col+alpha);g.addColorStop(1,col+'00');
     p.fillStyle=g;p.fillRect(-1,-1,2,2);p.restore()
   }
   glow(0,33+5*tier,14+2*tier,'e6');
   glow(-height*.36,19+3*tier,height*.64,'96');
   function ray(x,width,h,color){
     const g=p.createLinearGradient(0,-h,0,0);
     g.addColorStop(0,col+'00');g.addColorStop(.68,color);g.addColorStop(1,col+'d6');
     p.fillStyle=g;p.fillRect(x-width,-h,width*2+1,h)
   }
   ray(0,9+tier,height,col+'40');
   ray(0,3+(tier>>1),height,col+'96');
   ray(0,1,height,col+'df');ray(0,0,height-3,'#ffffff');
   for(const sign of [-1,1]){
     if(tier>=2)ray(sign*6,0,height*.78,col+'aa');
     if(tier>=3)ray(sign*13,1,height*.53,col+'91')
   }
   p.lineWidth=1.5;p.strokeStyle=col;
   p.beginPath();p.ellipse(0,0,base,base*.35,0,0,TAU);p.stroke();
   p.fillStyle='#fffcde';p.fillRect(-base+2,0,base*2-3,1);
   // Même sans couleur, le nombre de losanges indique la rareté.
   for(let i=0;i<=tier;i++){
     const x=(2*i-tier)*3;
     p.fillStyle='#180b26';p.fillRect(x-2,4,5,5);p.fillRect(x-3,5,7,3);p.fillRect(x-1,3,3,7);
     p.fillStyle=col;p.fillRect(x-1,5,3,3);p.fillRect(x,4,1,5);p.fillRect(x-2,6,5,1);
     p.fillStyle='#fff';p.fillRect(x,6,1,1)
   }
   return beams[tier]=image
 }
 // Les faisceaux ne sont visibles qu’au sol. Les pièces passent derrière
 // les personnages et les zones d’attaque pour garder les combats lisibles.
 function groundGear(r){
   if(!r.ground?.length)return;
   for(const q of r.ground){
     const x=round(q.x),y=round(q.y),{item}=q,tier=item.tier,col=Loot.colors[tier];
     if(x<cam.x-55||x>cam.x+cam.w+55||y<cam.y-26||y>cam.y+cam.h+116)continue;
     const flying=q.flight>=0,t=q.age,phase=t*3+item.id*.71;
     const z=S.reduced&&!flying?6:q.z,top=round(q.y-z-11);
     c.save();
     if(!flying){
       c.globalAlpha=S.reduced?1:.9+.1*sin(phase);
       c.drawImage(beam(tier),x-54,y-116);
       if(!S.reduced&&!S.low){
         for(let j=0;j<4+2*tier;j++){
           const a=(t*.72+j*.382+item.id*.13)%1;
           const px=x+round(sin(j*2.39+item.id)*(10+11*a)),py=y-round(a*(39+tier*12));
           c.globalAlpha=sin(a*PI);
           if(j%4===0)glint(px,py,1+(tier>>1),col);
           else{c.fillStyle=j%2?col:'#fff';c.fillRect(px,py,1,j%3===1?4:2)}
         }
       }
       c.globalAlpha=1
     }else if(!S.reduced){
       trail(q,x,top,col);
       const fade=clip((q.duration-q.flight)/.13,0,1);
       c.globalAlpha=fade;c.translate(x,top);c.scale(.48+.52*fade,.48+.52*fade);
       c.translate(-x,-top)
     }
     ItemArt.draw(c,item,x-14,top-14);
     if(!S.reduced&&!flying&&sin(phase)>.68)glint(x+10,top-10,round(2*sin(phase)),col);
     c.restore()
   }
 }
 // Un seul signe par impact, de la couleur du bonus le plus puissant.
 // Les chiffres indiquent toujours le total réellement infligé ou reçu.
 function elemental(f,t){
   const {x,y,el,col}=f;
   c.translate(round(x),round(y)-10);
   if(f.ward){
     c.strokeStyle=col;c.lineWidth=2;
     c.beginPath();c.moveTo(0,-17-t*4);c.lineTo(13,-11);c.quadraticCurveTo(13,6,0,13+t*3);
     c.quadraticCurveTo(-13,6,-13,-11);c.closePath();c.stroke();return
   }
   if(el==='wind'){
     for(let i=0;i<3;i++){
       const a=t*3+TAU*i/3;
       circle(0,0,7+t*16,'',col,1.8,a,a+1.25)
     }
   }else if(el==='lightning'){
     c.beginPath();
     for(const sign of [-1,1]){
       c.moveTo(0,0);c.lineTo(12*sign,-6*sign);c.lineTo(9*sign,1*sign);c.lineTo((14+t*13)*sign,-11*sign)
     }
     c.strokeStyle=col;c.lineWidth=3;c.stroke();c.strokeStyle='#fff9ff';c.lineWidth=1;c.stroke()
   }else{
     for(let j=-2;j<=2;j++){
       const dx=round(j*(4+t*6)),dy=round(-t*(23+(j%2)*6)+(el==='fire'?0:t*t*28));
       if(el==='water'){circle(dx,dy,2.4,col);circle(dx,dy-1,1,'#e1faff')}
       else if(el==='earth'){c.fillStyle='#9b6047';c.fillRect(dx-2,dy-3,5,6);c.fillStyle=col;c.fillRect(dx-2,dy-3,4,3)}
       else{c.fillStyle=col;c.fillRect(dx-2,dy-4,4,7);c.fillStyle='#fff4a8';c.fillRect(dx-1,dy,2,3)}
     }
   }
 }
 // Les sceaux de combat se distinguent aussi par leur forme. On grave chaque
 // pictogramme une seule fois, quelle que soit la taille de la horde.
 const glyphs={
   stun:['#ffe46c','...#... #..#..# .#####. ..###.. .#####. #..#..# ...#...'],
   root:['#c6d878','...#... #..#..# .#.#.#. ..###.. ...#... .#####. #..#..#'],
   silence:['#cbafff','...#... ..##..# .###.#. ######. .###.#. ..##..# ...#...'],
   blind:['#cbc9ff','......# ..####. .#..##. #..#..# .##..#. .####.. #......'],
   fear:['#cdbaff','..###.. .#####. ##.#.## ####### ###.### .##.##. .#.#.#.'],
   charm:['#ff8eb6','....... .##.##. ####### ####### .#####. ..###.. ...#...'],
   chill:['#88eaff','...#... .#.#.#. ..###.. ####### ..###.. .#.#.#. ...#...'],
   burn:['#ff9b4e','....#.. ...##.. .#.###. .###### ###.### .##.##. ..###..'],
   poison:['#b8f667','..###.. .#####. ####### #..#..# .#####. ..###.. ..#.#..'],
   bleed:['#ff6e79','...#... ...#... ..###.. ..###.. .##.##. .#####. ..###..'],
   vulnerable:['#ff9a76','#..#..# .#####. .#...#. ###.### .#...#. .#####. #..#..#'],
   weakness:['#e5b3e6','.#...#. ..#.#.. ...#... ....... #.....# .#...#. ..###..'],
   hemorrhage:['#ff8d8d','...#..# ...#.#. ....#.. ##.#.## ..#.... .#.#... #..#...'],
   stealth:['#70e7c7','..###.. .#..... ##..... ##..... ###.... .###..# ..####.'],
   unstoppable:['#94e8c1','#..#... .#..#.. ..#..#. ...#..# ..#..#. .#..#.. #..#...'],
   invuln:['#ffed82','...#... ..###.. ####### ##.#.## .#####. ..###.. ...#...'],
   shield:['#65eafa','####### #.....# #.....# #.....# .#...#. ..#.#.. ...#...'],
   energy:['#d4a7ff','...###. ..###.. .###... ####### ...###. ..###.. ..#....'],
   thorns:['#cfe592','...#... ...#... #..#..# .#.#.#. .#####. ..###.. ...#...'],
   mend:['#9ce971','..###.. ..###.. ####### ####### ####### ..###.. ..###..'],
   raised:['#ffce69','.#####. ####### #..#..# #..#..# .##.##. ..###.. .#.#.#.']
 };
 glyphs.hinder=glyphs.chill;
 const hexes=['stun','root','silence','blind','fear','charm','chill','burn','poison','bleed','vulnerable','weakness','hemorrhage'];
 const buffs=['stealth','unstoppable','invuln','hinder'];
 const seals=new Map(),barLift={crab:31,king:47,toad:38,ray:35,gargoyle:43,ringer:43,boss:69};
 function enemyLift(e){
   return barLift[e.type]+(e.type==='gargoyle'?Sprites.rise(e.state,e.total?1-e.timer/e.total:0,S.reduced):0)
 }
 function seal(key){
   if(seals.has(key))return seals.get(key);
   const cv=document.createElement('canvas'),[col,shape]=glyphs[key];
   cv.width=cv.height=11;
   const p=cv.getContext('2d');
   p.fillStyle='#120e22';p.fillRect(0,1,11,9);p.fillRect(1,0,9,11);
   p.fillStyle=col+'80';p.fillRect(2,0,7,1);p.fillRect(2,10,7,1);
   shape.split(' ').forEach((row,j)=>{
     p.fillStyle=j===1?'#fff':col;
     for(let i=0;i<row.length;i++)if(row[i]==='#')p.fillRect(i+2,j+2,1,1)
   });
   seals.set(key,cv);return cv
 }
 function statuses(state,list,x,y){
   if(!state)return;
   const active=list.filter(k=>state[k]>0);
   if(!active.length)return;
   // Laisser visibles les barres de vie et le signal d'attaque des voisins.
   const n=min(active.length,3),size=w<cam.w?15:11;
   x-=round((n-1)*(size+1)*.5);
   for(let i=0;i<n;i++){
     c.drawImage(seal(active[i]),x-(size>>1),y-(size>>1),size,size);
     x+=size+1
   }
   if(active.length>n)txt('+'+(active.length-n),x,y+3,'#fff0ce',9)
 }
 function gauges(r,x,y){
   const {shield,energy,cost}=r.stats;
   function bar(key,fraction,threshold){
     const len=round(26*clip(fraction,0,1)),col=glyphs[key][0];
     c.drawImage(seal(key),x-19,y-5);
     c.fillStyle='#120e22';c.fillRect(x-9,y-2,28,6);
     c.fillStyle='#3f3754';c.fillRect(x-8,y-1,26,4);
     c.fillStyle=col;c.fillRect(x-8,y-1,len,3);
     c.fillStyle='#ffffffaa';c.fillRect(x-8,y-1,len,1);
     if(threshold<1)c.fillRect(x-8+round(26*threshold),y-2,1,6)
   }
   if(shield){bar('shield',(r.arcana?.shield??0)/shield);y+=11}
   if(energy||cost)bar('energy',Voyage.energy(r)/100,1-(cost||0)/100)
 }
 // Une traînée légère part des pieds de l'ennemi pendant l'altération.
 // Les pictogrammes restent affichés lorsque les particules sont désactivées.
 function hexDust(a,x,y,t){
   if(S.low||S.reduced||!a.hexes)return;
   const z=a.hexes;
   for(const key of ['charm','burn','poison','chill','bleed']){
     if(!(z[key]>0))continue;
     const col=glyphs[key][0],radius=min(26,a.rad+1);
     for(let i=0;i<3;i++){
       const u=(t*1.35+i/3+a.id*.39)%1;
       const dx=x+round((i===1?-1:1)*(radius+3*sin(u*6+i))),dy=y-round(3+(key==='bleed'?1-u:u)*22);
       c.fillStyle=col;
       if(key==='poison')circle(dx,dy,2-u,'#74f55aaa',col);
       else if(key==='chill')glint(dx,dy,1,col);
       else if(key==='charm'){
         c.fillRect(dx-2,dy-1,2,2);c.fillRect(dx+1,dy-1,2,2);c.fillRect(dx-1,dy,3,2);c.fillRect(dx,dy+2,1,1)
       }else{
         c.fillRect(dx,dy,2,4);
         if(key==='burn'){c.fillStyle='#ffec94';c.fillRect(dx,dy+2,1,2)}
       }
     }
     break
   }
 }
 // Chaque talent utilise une silhouette différente. De petits éclats
 // en périphérie de la cible laissent les zones de danger lisibles.
 const quietSky=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
 function talent(f,t){
   const x=round(f.x),y=round(f.y)-15,still=S.reduced||quietSky.matches;
   const light=f.v===2?'#ffcd57':f.v===5?'#5effe0':'#ffa6ec';
   if(still){glint(x-19,y,3,light);glint(x+19,y,3,light);return}
   if(f.v===2){
     // Huit pointes d'or qui s'écartent, une sur deux en mode économe.
     for(let j=0;j<8;j+=S.low?2:1){
       const a=j*PI/4+.22,span=j%2?13:19;
       const d=8+span*(1-(1-t)**3),tail=round((1-t)*11);
       for(let i=tail;i>=0;i--){
         c.fillStyle=i>tail*.55?'#ff963b':light;
         c.fillRect(x+round((d-i)*cos(a)),y+round((d-i)*sin(a)),2,2)
       }
       if(j%2===0)glint(x+d*cos(a),y+d*sin(a),round(3*(1-t)),light)
     }
   }else if(f.v===5){
     // Deux croissants turquoise autour du point de départ du double.
     for(const side of [-1,1]){
       const len=S.low?6:11;
       for(let i=0;i<len;i++){
         const a=(t-.42)*2.2-.1*i,sideX=x+side*(19+6*t)*cos(a),dy=y+side*17*sin(a);
         c.fillStyle=i<len*.45?light:'#2395ba';
         c.fillRect(round(sideX),round(dy),i<len*.6?2:1,2);
         if(!i)glint(sideX,dy,3,light)
       }
     }
   }else{
     // Les cristaux de soin montent par paires puis s'ouvrent en fleurs.
     for(const side of [-1,1])for(let i=0;i<(S.low?1:3);i++){
       const u=(t-.112*i)*1.3;
       if(u<0||u>=1)continue;
       const a=x+side*round(13+5*i+5*sin(PI*u)),b=y+10-round(u*(34-4*i));
       c.fillStyle='#be65ef';c.fillRect(a-1,b,3,5);
       glint(a,b,1+round(3*sin(PI*u)),light)
     }
   }
 }
 function cue(k,x,y,v,b,r){
   function pop(text,col,lift=26,size=0,icon='',offset=0){
     const dx=offset||(S.reduced?0:Math.random()*13-7);
     fx.push({kind:'txt',x:x+dx,y:y-lift,text,col,size,icon,t:0,dur:.62})
   }
   function aboveTarget(fallback){
     const e=r?.enemies.find(e=>e.x===x&&e.y===y);
     // Sur le premier impact, les altérations arrivent juste après les dégâts.
     return e&&e.hp>0&&(e.hexes||hexes.some(k=>r.stats[k]))?
       enemyLift(e)+(e.mark>0?32:21):fallback
   }
   // Plusieurs blessures peuvent arriver à échéance sur le même adversaire.
   // Additionner leurs valeurs avant de dessiner, de même pour les soins.
   function tally(col,healing){
     const px=x+(healing?23:0),py=y-(healing?35:13);
     const old=fx.find(f=>f.tally===k&&f.t<.12&&abs(px-f.x)<5&&abs(py-f.y)<5);
     if(old){
       old.sum+=v;old.text=(healing?'+':'')+old.sum;
       if(old.col!==col)old.col='#fce7ff'
     }else fx.push({kind:'txt',x:px,y:py,text:(healing?'+':'')+v,sum:v,tally:k,
       col,size:healing?11:10,t:0,dur:.52})
   }
   let aoe=(dur)=>fx.push({kind:k,x,y,t:0,v,b,dur});
   if(k==='talent'){
     // Une salve peut toucher plusieurs monstres au même instant.
     if(v===2&&fx.some(f=>f.kind===k&&f.v===v&&f.t<.09&&(S.low||abs(x-f.x)+abs(y-f.y)<40)))return;
     aoe(v===2?.29:v===5?.38:.56)
   }else if(k==='gearDrop'||k==='gear'){
     if(!S.reduced)burst(x,y,Loot.colors[v.tier],k==='gearDrop'?5+v.tier*2:8)
   }else if(k==='pickup')chain={t:0,value:v+(chain&&chain.t<.38?chain.value:0)};
   else if(k==='magnet')pulse={t:0,radius:v};
   else if(k==='contract'&&v===0){burst(x,y-16,'#87ffe6',12)}
   else if(k==='raven'){burst(x,y-20,'#ffd366',22);pop(v+' / 2','#ffec93')}
   else if(k==='chest'){burst(x,y,'#ffdc62',26);pop('+10','#fff295');flash('Coffre · +10 fragments'+(b?' · +'+b+' PV':''),1.75)}
   else if(k==='damage'||k==='crit'){
     const critical=k==='crit',rise=aboveTarget(critical?43:26);
     const el=r&&b!=='charm'&&Loot.dominant(r.stats,r.loadout.area);
     const col=Loot.elementColors[el]||({echo:'#69fff7',hit:'#fff9cf',zap:'#ffea55',wave:'#ffbf52',charm:glyphs.charm[0]})[b]||'#fff';
     if(el&&!S.reduced&&!S.low)fx.push({kind:'element',el,x,y,col,dur:.27,t:0});
     if(critical){
       if(!S.reduced){burst(x,y,'#ffcc42',S.low?4:9);if(!S.low)aoe(.24)}
       pop(v+' !','#ffdf61',rise,16)
     }else{burst(x,y,col,5);pop(v,col,rise)}
   }else if(k==='dot'){
     const col=glyphs[b]?.[0]||'#e4aeff';
     if(!S.low&&!S.reduced)burst(x,y,col,2);
     tally(col,false)
   }else if(k==='affix'){
     const col=glyphs[v]?.[0]||({block:'#90feec',dodge:'#d9fcff'})[v]||'#fcd083';
     if(!S.reduced)burst(x,y,col,S.low?2:5);
     if(v==='dodge')pop('Esquivé',col,31);
     if(v==='block')pop('Paré',col,35);
     if(v==='shield'){
       pop('−'+b,col,17,11,'shield',-22);
       if(!S.reduced&&!S.low)fx.push({kind:'element',ward:true,x,y,col,dur:.3,t:0})
     }
     if(v==='mend')pop('+'+b,col,aboveTarget(43),12,'mend',18);
     if(v==='thorns')pop(b,col,aboveTarget(43),12,'thorns',-14)
   }else if(k==='hurt'){
     const el=r&&Loot.affinity(r.loadout.area).attack,ward=el&&r.stats[Loot.resistKey(el)]>0;
     const col=ward?Loot.elementColors[el]:'#ff7352';
     if(ward&&!S.reduced)fx.push({kind:'element',ward,el,x,y,col,dur:.33,t:0});
     shake=.18;pop('−'+v,'#ff9779',22,0,'',r?.stats.shield?24:0);burst(x,y,col);if(S.vibe&&navigator.vibrate)navigator.vibrate(24)
   }
   else if(k==='heal')tally('#a9ffab',true);
   else if(k==='stardust'){
     if(!S.reduced){aoe(.24);burst(x,y,b==='echo'?'#d9b4ff':'#76fff5',v===3?10:4)}
   }else if(k==='impact'&&v===3&&!r?.stars)shake=.09;
   else if(k==='death')burst(x,y,'#ffe276',22);
   else if(k==='banish'&&!S.reduced)burst(x,y-8,'#93f6cd',S.low?4:10);
   else if(k==='perfect'){burst(x,y,'#73ffe9');pop('Parfait !','#73fff3')}
   else if(k==='guard')burst(x,y,'#6dfff2',6);
   else if(k==='block'){aoe(.32);burst(x,y,'#a9fffa',14);pop('Bloqué !','#a5fff2',51)}
   else if(k==='furnace')shake=.16;
   else if(k==='dive')aoe(.32);
   else if(k==='toll')aoe(.25);
   else if(k==='revive'){aoe(.56);pop('Ranimé','#ffdf87',42,12)}
   else if(k==='interrupt'){
     pop('Interrompu','#99ffec',max(67,aboveTarget(45)+18),12);
     if(!S.reduced)burst(x,y-15,'#99ffec',S.low?4:9)
   }
   else if(k==='starfall'||k==='orbit'){shake=.11;burst(x,y-20,'#ffe7a7',14)}
   else if(k==='wave'||k==='sweep'||k==='nova')aoe(.37);
   else if(k==='slam'){aoe(.31);shake=.18}
   else if(k==='zap')aoe(.2);
   else if(k==='dash')burst(x,y,'#bafff7',9);
   else if(k==='stun')flash('Garde brisée !',1.25);
   else if(k==='phase')flash(b===4?'La Tisseuse déploie ses ailes !':'Le gardien entre en rage !',1.45);
   else if(k==='clear')flash(v===1?'Reliquaire ouvert  ·  +20 fragments':'+20 fragments',1)
 }
 // Les bandes sont ancrées dans le décor dès l’armement. Le dessin et
 // l’impact se servent des mêmes rectangles, sans suivre les déplacements.
 const links=new Map();
 function rail(length,width,hot){
   const key=length+' '+width+' '+hot;
   if(links.has(key))return links.get(key);
   const cv=document.createElement('canvas');
   cv.width=length;cv.height=width;
   const p=cv.getContext('2d'),mid=width>>1;
   const box=(x,y,w,h,tone)=>{p.fillStyle=tone;p.fillRect(x,y+mid,w,h)};
   box(0,-mid,length,width,hot?'#ff6023c9':'#cb173c85');
   // Maillons entrelacés et dents du bord. Le passage sûr reste intact.
   for(let x=6;x<length;x+=16){
     for(let j=0;j<4;j++){
       box(x-j,-mid+2+j,6,1,'#ffb07599');
       box(x-j,mid-3-j,6,1,'#ffb07599')
     }
     box(x-6,-3,13,7,hot?'#ffe373':'#4c111f');
     box(x-4,-4,9,9,hot?'#ffe373':'#4c111f');
     box(x-5,-2,11,5,hot?'#fffbd9':'#ff8549');
     box(x-3,-3,7,7,hot?'#fffbd9':'#ff8549');
     box(x-4,-1,9,3,hot?'#ff9927':'#4c111f');
     box(x+3,-1,11,3,hot?'#fffbd9':'#581623');
     box(x+3,0,11,1,hot?'#ffe373':'#ffd797');
     box(x-3,-3,5,1,hot?'#fff':'#ffe6b4')
   }
   links.set(key,cv);return cv
 }
 // Les limites colorées suivent exactement la figure testée au moment de
 // l’impact. Le filet doré progresse vers sa cible sans déplacer le danger.
 function constellation(e,t){
   const {x,y,inner,outer,halfWidth:w,angles}=Voyage.astral(e);
   const hit=e.state==='attack',u=clip(1-e.timer/e.total,0,1),urgent=!hit&&e.timer<=.19;
   const glow=hit?'#fffbd9':urgent?'#ffe381':'#ff7169',ink=hit?'#ffb947bf':urgent?'#fa3e5299':'#b00d4288';
   function sparkle(px,py,size){
     c.fillStyle='#ffbc4c';c.fillRect(px-size,py-1,size*2,2);c.fillRect(px-1,py-size,2,size*2);
     c.fillStyle='#fff9ce';c.fillRect(px-1.5,py-1.5,3,3)
   }
   c.save();c.translate(x,y);
   if(hit)c.globalAlpha=1-u;
   if(angles.length){
     const length=outer-inner;
     for(const a of angles){
       c.save();c.rotate(a);
       c.fillStyle=ink;c.fillRect(inner,-w,length,2*w);
       c.lineWidth=1.5;c.strokeStyle=glow;c.strokeRect(inner,-w,length,2*w);
       if(hit){
         c.fillStyle='#ff663e';c.fillRect(inner,-5,length,10);
         c.fillStyle='#fff6bf';c.fillRect(inner,-2,length,4)
       }else{
         c.fillStyle='#ffdeb6';
         for(const dy of [-w,w-1])c.fillRect(outer-length*u,dy,length*u,1.5);
         c.strokeStyle='#ff979ca1';c.lineWidth=1;c.beginPath();
         for(let j=inner+6;j<outer-8;j+=18){
           c.moveTo(j+5,-4);c.lineTo(j,0);c.lineTo(j+5,4)
         }
         c.stroke()
       }
       sparkle(outer-6,0,5);
       if(!S.low&&!S.reduced)sparkle(outer-7-(length-14)*(hit?1-u:u),0,hit?9:4);
       c.restore()
     }
   }else{
     c.fillStyle=ink;c.beginPath();c.arc(0,0,outer,0,TAU);c.arc(0,0,inner,0,TAU,true);c.fill('evenodd');
     for(const r of [inner,outer]){
       circle(0,0,r,'',glow,2);
       circle(0,0,r+(r===outer?-4:4),'','#ffb1819c',1)
     }
     if(hit){
       const wave=inner+(outer-inner)*u;
       circle(0,0,wave,'','#ff9e38dc',9);circle(0,0,wave,'','#fff4bd',4)
     }else{
       circle(0,0,(outer+inner)*.5,'','#ffc391aa',1);
       circle(0,0,outer-2,'','#ffe598',3,-PI/2,-PI/2+u*TAU);
       circle(0,0,inner+2,'','#ffe598',3,-PI/2,-PI/2+u*TAU)
     }
     const n=S.low?8:16;
     for(let j=0;j<n;j++){
       c.save();c.rotate(TAU*j/n+(S.reduced?0:t*.18));
       const d=(outer+inner)*.5;
       c.lineWidth=1;c.strokeStyle=glow;
       c.beginPath();c.moveTo(d-15,0);c.lineTo(d,7);c.lineTo(d+15,0);c.lineTo(d,-7);c.closePath();c.stroke();
       sparkle(d,0,hit?8:4);c.restore()
     }
   }
   c.restore()
 }
 function furnace(e){
   const hot=e.state==='attack',u=clip(1-e.timer/e.total,0,1);
   for(const l of Voyage.chains(e)){
     const length=max(l.w,l.h),width=min(l.w,l.h);
     c.save();c.translate(round(l.x),round(l.y));
     if(l.h>l.w){c.translate(width,0);c.rotate(PI/2)}
     // Une fois l’impact passé la chaîne refroidit. Aucun dégât prolongé.
     if(hot)c.globalAlpha=min(1,(1-u)*1.5);
     c.drawImage(rail(length,width,hot),0,0);
     if(!hot){
       c.strokeStyle='#ff5947';c.lineWidth=2;c.strokeRect(1,1,length-2,width-2);
       // La jauge se ferme sur l’axe du maillon juste avant le choc.
       const d=round(u*length/2);
       c.fillStyle='#ffef9d';
       for(let y of [0,width-2]){
         c.fillRect(0,y,d,2);c.fillRect(length-d,y,d,2)
       }
       if(e.timer<.18){
         c.strokeStyle='#fff9bb';c.lineWidth=2;c.strokeRect(2,2,length-4,width-4);
         c.fillStyle='#ff782a47';c.fillRect(0,0,length,width)
       }
     }else{
       c.fillStyle='#fff6a6';c.fillRect(0,0,length,2);c.fillRect(0,width-2,length,2)
     }
     c.restore()
   }
 }
 // Garde d’Orin. Le haut du petit écu indique la recharge, l’enceinte
 // turquoise persiste tant que le prochain impact peut être bloqué.
 function guard(r,x,y,t,marker){
   const active=r.guard>0,ready=!(r.guardCd>0);
   if(active){
     const u=r.guard/Voyage.GUARD;
     c.save();c.translate(x,y-15);
     const radius=22+(S.reduced?0:round(cos(t*10)));
     circle(0,0,radius,'#23ffd612','#3fe8d586',3);
     circle(0,0,radius,'','#e9ffff',1.5,-PI/2,-PI/2+u*TAU);
     for(let i=0;i<4;i++){
       const a=PI*.25+i*PI*.5+t*1.7;
       glint(cos(a)*radius,sin(a)*radius,2,'#57ffe0')
     }
     c.restore()
   }
   y=marker;
   c.fillStyle='#111934';c.fillRect(x-5,y-46,11,7);c.fillRect(x-3,y-39,7,2);c.fillRect(x-1,y-37,3,1);
   c.fillStyle=active?'#ceffff':ready?'#ffde63':'#596481';
   c.fillRect(x-4,y-45,9,5);c.fillRect(x-2,y-40,5,2);c.fillRect(x,y-38,1,1);
   c.fillStyle=active?'#00a4a0':ready?'#475568':'#89f9ff';
   if(!active&&!ready)c.fillRect(x-4,y-45,round(9*(1-r.guardCd/Voyage.GUARD_CD)),2);
   else{c.fillRect(x-2,y-43,5,1);c.fillRect(x,y-44,1,5)}
 }
 // Les effets du butin sont purement visuels. L’armure s’anime aux pieds,
 // la lame sur le tranchant et l’amulette au-dessus du double spectral.
 const signs={
   5:['..+++..','.+...+.','+..+..+','.+...+.','..+++..'],
   8:['+++++','.+.+.','..+..','.+.+.','+++++'],
   11:['.++.++.','+++++++','+++++++','.+++++.','..+++..','...+...'],
   14:['...+...','..+++..','.++.++.','++...++','.++.++.','..+++..','...+...']
 };
 function emblem([id,,item],e,t){
   if(item){
     const x=round(e.x),y=round(e.y)-42+round(sin(t*4));
     c.fillStyle='#17122d';c.fillRect(x-6,y-5,13,11);
     const col=Loot.colors[item.tier];c.fillStyle=col;
     for(let i=-4;i<=4;i++){
       const d=4-abs(i);c.fillRect(x-d,y+i,2*d+1,1)
     }
     c.fillStyle='#fff';c.fillRect(x-1,y-2,2,4);
     for(let i=0;i<item.tier;i++){
       const dx=round((i%2?-1:1)*(8+3*(i>>1)));
       glint(x+dx,y-1-(i>>1)*3,1,col)
     }
     return
   }
   const rows=signs[id];if(!rows)return;
   const x=round(e.x)-5,y=round(e.y)-45+round(sin(t*4));
   c.fillStyle='#142238';c.fillRect(x-1,y-2,13,9);c.fillRect(x+1,y-4,9,13);
   c.fillStyle=RPG.items[id][2];
   rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]==='+')c.fillRect(x+i+round((11-s.length)/2),y+j,1,1)})
 }
 function armor(r,x,y,t){
   const [id,,item]=r.loadout.gear[1];if(id<4)return;
   if(item){
     const col=Loot.colors[item.tier],n=item.tier+1;
     c.save();c.fillStyle=col;
     for(let i=0;i<n;i++){
       const a=i*TAU/n+t*1.4,dx=round(x+cos(a)*15),dy=round(y+sin(a)*6);
       c.globalAlpha=.7;c.fillRect(dx-1,dy-1,3,3);
       if(n>2){c.fillRect(dx-2,dy,5,1);c.fillRect(dx,dy-2,1,5)}
       c.fillStyle='#fff';c.fillRect(dx,dy,1,1);c.fillStyle=col;
       if(n>3&&!S.reduced){
         const u=(t*1.1+i*.36)%1;c.globalAlpha=1-u;
         c.fillRect(dx,dy-round(u*11),1,3)
       }
     }
     c.restore();return
   }
   c.save();c.fillStyle=RPG.items[id][2];
   for(let i=0;i<6;i++){
     const a=i*TAU/6+t*1.8,dx=round(x+cos(a)*13),dy=round(y+sin(a)*5);
     if(id===4){
       c.fillRect(dx-1,dy,3,1);c.fillRect(dx,dy-1,1,3)
     }else{
       const u=(t*1.25+i*.382)%1,h=dy-round(u*17);
       c.globalAlpha=1-u;
       if(id===7){c.fillRect(dx-1,h,3,2);c.fillRect(dx,h-2,2,2)}
       if(id===10){c.fillRect(dx-1,h,3,1);c.fillRect(dx,h-1,1,4)}
       if(id===13){c.fillRect(dx,h,2,4);c.fillRect(dx+1,h-2,1,2);c.fillStyle='#fff9ac';c.fillRect(dx,h+2,1,2);c.fillStyle=RPG.items[id][2]}
     }
   }
   c.restore()
 }
 // Silhouette en croix, cœur blanc et sillage astral. Les projectiles
 // ennemis conservent leur cercle violet, même en mode mouvements réduits.
 function comet(ctx,p,t,blade,stats){
   const echo=p.kind==='echo',large=p.combo===3&&!p.wing;
   const x=round(p.x),y=round(p.y)-13,col=echo?'#dcaaff':'#57ffed',outer=echo?'#894ddd':'#0986b8';
   const reach=stats?.accuracy?Voyage.starRadius(stats)-3:0;
   const length=min(large?33:24,Math.hypot(p.x-p.ox,p.y-p.oy));
   ctx.save();ctx.translate(x,y);ctx.rotate(p.dir);
   if(!S.reduced){
     for(let i=1;i<=length;i++){
       const q=1-i/length;
       ctx.globalAlpha=.72*q;ctx.fillStyle=outer;
       ctx.fillRect(-i,-round(q*4),1,1+round(q*4)*2);
       ctx.fillStyle=col;ctx.fillRect(-i,-1,1,3);
       if(i%5===1){
         ctx.fillStyle=i%2?blade:'#fbf2a4';
         ctx.fillRect(-i,round(sin(t*22+i*1.6)*(4+3*q)),2,2)
       }
     }
   }
   ctx.restore();ctx.save();
   if(!S.low){
     ctx.globalAlpha=.19;ctx.fillStyle=col;
     ctx.beginPath();ctx.arc(x,y,(large?13:9)+reach,0,TAU);ctx.fill()
   }
   ctx.globalAlpha=1;
   const size=(large?8:p.wing?5:6)+round(reach*.6);
   for(let j=-size;j<=size;j++){
     const n=abs(j),l=n===0?size:n===1?size-3:n<4?2:1;
     ctx.fillStyle=outer;ctx.fillRect(x-l-1,y+j,2*l+3,1);
     ctx.fillStyle=col;ctx.fillRect(x-l,y+j,2*l+1,1);
     if(l>1){ctx.fillStyle=large?'#fff5b4':'#fff';ctx.fillRect(x-l+1,y+j,2*l-1,1)}
   }
   ctx.fillStyle='#fff';ctx.fillRect(x,y-size+2,1,size*2-3);
   ctx.restore()
 }
 function sight(r,t){
   if(r.travel||r.completed||r.dash)return;
   const combo=r.atk?r.combo:r.last&&r.time-r.last.time<.72?r.combo%3+1:1;
   const source={x:r.x,y:r.y,dir:r.dir,combo,range:Voyage.starRange(combo,r.powers.includes(4),r.stats)};
   const guide=Voyage.starAim(r,source,S.aim);
   const target=r.enemies.find(e=>e.id===guide.target);
   if(target){
     const x=round(target.x),y=round(target.y),rad=target.rad+6;
     c.save();c.translate(x,y);c.scale(1,.54);
     for(let i=0;i<4;i++){
       const a=.43+i*PI/2+(S.reduced?0:.1*sin(t*4));
       circle(0,0,rad,'','#152234',4,a,a+.72);
       circle(0,0,rad,'',combo===3?'#ffe9a0':'#72fce9',2,a,a+.72)
     }
     c.restore()
   }else if(!S.aim){
     const span=r.stats.reach?source.range:57;
     for(let j=25;j<span;j+=S.low?10:8){
       c.fillStyle=j<62?'#76eae8bf':'#76eae875';c.fillRect(round(r.x+j*cos(r.dir)),round(r.y-13+j*sin(r.dir)),2,2)
     }
     glint(r.x+span*cos(r.dir),r.y-13+span*sin(r.dir),1,'#76eae8')
   }
 }
 function edge(r,x,y){
   if(r.stars)return;
   if(!r.atk||!r.last)return;
   const {dir,range,combo}=r.last,arc=Voyage.swingArc(combo,r.stats);
   if(r.stats.accuracy||r.stats.reach){
     const col=combo===3?'#ffda88':'#90ffef';
     circle(x,y,range,'',col+'be',1.5,dir-arc,dir+arc);
     for(const a of [dir-arc,dir+arc])glint(x+range*cos(a),y+range*sin(a),1,col)
   }
   const [id,,item]=r.loadout.gear[0];if(id<3||S.reduced)return;
   const u=1-r.atk/r.atkDur;if(u<.13||u>.87)return;
   c.save();c.translate(x,y-10);c.rotate(dir);
   c.globalAlpha=.86*sin((u-.13)/.74*PI);
   if(item){
     const tone=Loot.colors[item.tier],n=item.tier+1,d=range*(.68+u*.36);
     if(n>=3)circle(0,0,d-3,'',tone,1,-arc*.8,arc*.8);
     for(let j=0;j<n;j++){
       const a=arc*((2*j+1)/n-1);
       c.save();c.rotate(a);c.fillStyle=tone;
       c.fillRect(round(d)-2-n,0,4+n*2,1);
       if(n>=4)glint(d,0,2,tone);
       c.restore()
     }
     c.restore();return
   }
   const tone=RPG.items[id][2];
   if(id===12)circle(0,0,range-6,'',tone,2,-arc,arc);
   for(let i=-4;i<=4;i++){
     const a=i*arc*.23,d=range*(.62+u*.36);
     const px=round(cos(a)*d),py=round(sin(a)*d);
     c.fillStyle=tone;
     if(id===3){c.fillRect(px,py,2,2)}
     if(id===6){c.fillRect(px-6,py,9,1)}
     if(id===9){c.fillRect(px,py,3,2);c.fillRect(px+1,py-2,1,2)}
     if(id===12){c.save();c.rotate(a);c.fillRect(round(d)-6,0,i%2?7:11,2);c.restore()}
     if(i%2===0)glint(px,py,id===12?3:1,tone)
   }
   c.restore()
 }
 // Les mêmes empreintes au sol servent au bestiaire et au combat.
 // L’ombre marque la zone de chute. Les os pâles distinguent une dépouille
 // réanimable du butin, même en mode économie.
 const prints={};
 function imprint(p,key){
   if(!prints[key]){
     const bat=key==='bat',cv=document.createElement('canvas');
     const shape=bat?[
       '...000...............000...',
       '..00.000..0.....0..000.00..',
       '.00...000000...000000...00.',
       '00..0000000000000000000..00',
       '0.00000000000000000000000.0',
       '000000000012000210000000000',
       '000000000002202200000000000',
       '00...00000000000000000...00',
       '0.....000000000000000.....0',
       '......00..0000000..00......',
       '......0....00000....0......',
       '............000............',
       '.............0.............'
     ]:[
       '.......0000000.......',
       '..00..022222210..00..',
       '.0210022222221100210.',
       '.0221022222221101210.',
       '..00102000200010000..',
       '....0020302030100....',
       '.....01001110010.....',
       '....0001102010000....',
       '..00210021212012000..',
       '.0211000000000001210.',
       '.0210...........0210.',
       '..00.............00..'
     ];
     const palette=bat?['#1b0d2f','#e573ff','#fff3ca']:key==='lit'?
       ['#38172c','#e48e38','#fff4ba','#ff9936']:['#1d1429','#76687d','#c8b7b2','#1d1429'];
     cv.width=shape[0].length;cv.height=shape.length;
     const q=cv.getContext('2d');
     shape.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!=='.'){
       q.fillStyle=palette[s[i]];q.fillRect(i,j,1,1)
     }});
     prints[key]=cv
   }
   const cv=prints[key];
   p.drawImage(cv,-(cv.width>>1),-(cv.height>>1))
 }
 function grave(p,x,y){
   p.save();p.translate(round(x),round(y));
   shadow(0,3,14,p);imprint(p,'bones');p.restore()
 }
 function omen(p,e){
   const u=clip(1-e.timer/e.total,0,1),urgent=e.timer<.2,still=S.reduced||S.low;
   const arc=(r,ink,line=1,a=0,b=TAU,fill='')=>{
     p.beginPath();p.arc(0,0,r,a,b);
     if(fill){p.fillStyle=fill;p.fill()}
     p.lineWidth=line;p.strokeStyle=ink;p.stroke()
   };
   p.save();
   if(e.kind==='dive'){
     // Ne jamais corriger le rayon pour la perspective, ni recentrer la
     // frappe sur le joueur s'il quitte la marque.
     p.translate(e.tx,e.ty);
     const d=Voyage.DIVE;
     arc(d,'#230d2a',4,0,TAU,urgent?'#f62954ab':'#92197985');
     arc(d,urgent?'#fff4c4':'#ff7398',2);
     arc(d-3,'#451539',3);
     arc(d-3,'#ffec9c',3,-PI/2,-PI/2+TAU*u);
     imprint(p,'bat');
     // Quatre serres convergent vers le centre jusqu'au piqué.
     p.fillStyle=urgent?'#fff7b2':'#ffade7';
     for(let j=0;j<4;j++){
       p.rotate(PI/2);
       const h=d-7-(still?2:round(u*4));
       p.beginPath();p.moveTo(-5,h);p.lineTo(0,h-7);p.lineTo(5,h);p.lineTo(0,h-2);p.closePath();
       p.lineWidth=2;p.strokeStyle='#311031';p.stroke();p.fill()
     }
   }else if(e.kind==='revive'){
     // Une chaîne dorée, sans remplissage rouge, relie la cloche à sa cible.
     const scale=e.scale||1,raised=u>=.25;
     const sx=e.x+(cos(e.dir)<-.51?-1:1)*(raised?19:15)*scale,sy=e.y-(raised?26:19)*scale;
     const dx=e.tx-sx,dy=e.ty-sy;
     p.beginPath();p.moveTo(sx,sy);p.lineTo(e.tx,e.ty);
     p.lineWidth=4;p.strokeStyle='#461636cc';p.stroke();
     p.setLineDash([6,3]);p.lineDashOffset=still?0:-u*54;
     p.lineWidth=2;p.strokeStyle='#ffbb48';p.stroke();p.setLineDash([]);
     p.fillStyle='#fffbca';
     if(!still)for(let i=0;i<3;i++){
       const t=(u*2+i/3)%1;
       p.fillRect(round(sx+t*dx)-1,round(sy+t*dy)-1,3,3)
     }
     p.translate(round(e.tx),round(e.ty));
     arc(22,'#35142c',3,0,TAU,'#442034bd');
     arc(22,'#df8434',1.5);
     arc(22,'#fff1a7',3,-PI/2,-PI/2+TAU*u);
     arc(17,'#ffb945',1);
     p.save();p.fillStyle='#ffdc7f';
     for(let i=0;i<8;i++){p.rotate(PI/4);p.fillRect(-1,15,2,5)}
     p.restore();imprint(p,'lit');
     if(!still)for(let i=0;i<5;i++){
       const h=(i*.6+u*2)%1;
       p.fillStyle=h<.6?'#ffbf43':'#fff8c9';
       p.fillRect(i*6-12,-9-round(16*h),1,3)
     }
   }else if(e.kind==='toll'){
     // Les arcs latéraux annoncent le départ d'une onde, pas un disque plein.
     p.translate(e.x,e.y);
     arc(22,'#48122e',4);arc(22,'#ff5b56',2);
     arc(22,'#ffe9a0',3,-PI/2,-PI/2+TAU*u);
     for(const side of [0,PI])for(let i=0;i<3;i++){
       const r=26+5*i+(still?0:u*4);
       arc(r,'#451330',3,side-.46,side+.46);
       arc(r,urgent||u*3>i?'#ffeb89':'#f05750',2,side-.46,side+.46)
     }
   }
   p.restore()
 }
 // Les traces du choc restent sous les acteurs. La reprise d'une partie
 // ne nécessite pas ces particules, seules les marques d'armement persistent.
 function afterglow(f){
   const u=f.t/f.dur;
   c.save();c.translate(f.x,f.y);c.globalAlpha=1-u;
   if(f.kind==='dive'){
     if(!S.reduced&&f.b&&u<.55){
       const dx=f.b.x-f.x,dy=f.b.y-f.y-32;
       for(const side of [-1,1]){
         c.beginPath();c.moveTo(side*8,-7);c.lineTo(dx*(1-u*1.8)+side*16,dy*(1-u*1.8));
         c.lineTo(side*19,-15);c.fillStyle='#bd75ff83';c.fill();
         c.lineWidth=1;c.strokeStyle='#edbcff';c.stroke()
       }
     }
     const d=Voyage.DIVE;
     for(let i=0;i<8;i++){
       c.rotate(PI/4);
       const r=d*(i%2?.83:1);
       c.beginPath();c.moveTo(6,0);c.lineTo(r*.51,3);c.lineTo(r*.59,-2);c.lineTo(r,1);
       c.lineWidth=4;c.strokeStyle='#24152f';c.stroke();c.lineWidth=1.5;c.strokeStyle='#edb1ff';c.stroke();
       if(!S.low&&!S.reduced){
         const x=round(r*(.64+.6*u)),y=round(-sin(u*PI)*7);
         c.fillStyle='#382752';c.fillRect(x-2,y-2,5,5);
         c.fillStyle='#aba0ce';c.fillRect(x-2,y-2,4,3);
         c.fillStyle='#fff0c1';c.fillRect(x-2,y-2,2,1)
       }
     }
   }else if(f.kind==='revive'){
     c.scale(1,.48);
     circle(0,0,20,'#ffc45c65','#fffca4',2);
     c.fillStyle='#fffbc3';
     for(let i=-2;i<=2;i++){
       const rise=S.reduced?0:u*(i%2?54:90);
       c.fillRect(i*8,-5-rise,2,-(i%2?37:16))
     }
   }else{
     for(const side of [0,PI]){
       const radius=S.reduced?28:23+u*19;
       circle(0,0,radius,'','#fff29a',3,side-.46,side+.46)
     }
   }
   c.restore()
 }
 function danger(e){
   let k=e.kind,now=e.timer<.18,x=e.x,y=e.y,p=1-(e.timer/e.total);
   c.save();c.translate(x,y);c.rotate(e.dir);c.beginPath();
   if(k==='slam'){c.rotate(-e.dir);c.arc(e.tx-x,e.ty-y,38,0,TAU)}
   else if(k==='sweep'){c.moveTo(0,0);c.arc(0,0,91,-1.9,1.9);c.closePath()}
   else if(k==='toad'||k==='bells'){c.arc(0,0,26+17*p,0,TAU)}
   else if(k==='volley'){
     const n=e.max>0&&e.hp<=e.max/2?3:2;
     for(let i=-n;i<=n;i++){
       let a=i*.34;
       c.moveTo(0,0);c.lineTo(cos(a)*180-sin(a)*4,sin(a)*180+cos(a)*4);
       c.lineTo(cos(a)*180+sin(a)*4,sin(a)*180-cos(a)*4);c.closePath()
     }
   }
   else if(k==='ray'){c.setLineDash([6,3]);c.rect(0,-3,280,6)}
   else {let r=e.rad+8;c.rect(0,-r,k==='king'?105:76,r*2)}
   c.fillStyle=now?'#ff3e3696':'#b6132654';c.fill();
   c.strokeStyle=now?'#ffef9d':'#fa564b';c.lineWidth=now?3:1.75;c.stroke();c.clip();c.lineWidth=1;c.strokeStyle='#ffddb06b';c.beginPath();
   for(let j=-150;j<290;j+=7){c.moveTo(j,140);c.lineTo(j+90,-140)}c.stroke();c.restore();
   if(now){circle(x,y-31,7,'#cd3033','#fff7a4');txt('!',x,y-27,'#fff8a1',13)}
 }
 function chest(x,y,used,t){
   if(x<cam.x-32||y<cam.y-36||x>cam.x+cam.w+32||y>cam.y+cam.h+55)return;
   drawChest(c,x,y,used,t)
 }
 function drawChest(c,x,y,used,t){
   c.save();c.translate(x,y);
   const rect=(x,y,w,h,tone)=>{c.fillStyle=tone;c.fillRect(x,y,w,h)};
   shadow(0,1,16,c);
   if(!used){
     const glow=c.createRadialGradient(0,-11,0,0,-11,29);
     glow.addColorStop(0,'#ffd265a8');glow.addColorStop(1,'#ffb32000');
     rect(-29,-40,58,58,glow);
   }
   const rim=used?'#806a5f':'#e5a545';
   rect(-12,-15,24,16,'#180f1d');rect(-10,-13,20,12,'#7f3128');
   rect(-10,-12,20,3,rim);rect(-10,-8,20,2,'#38192c');
   for(let i of [-9,6]){rect(i,-13,3,12,rim);rect(i,-12,1,9,used?'#b59868':'#ffeb9e')}
   if(used){
     rect(-10,-20,20,10,'#231520');rect(-9,-19,18,8,'#59303a');rect(-10,-10,20,4,'#271625');
   }else{
     rect(-3,-10,6,6,'#ffe99c');rect(-1,-9,2,3,'#56222a');
     let k=round(sin(t*4)*2)-26;rect(-1,k-5,2,10,'#ffcd53');rect(-4,k-1,8,2,'#fff2a1');rect(-1,k-2,2,4,'#fff');
   }
   c.restore()
 }
 // La Tour réemploie le dallage de chaque place. La couronne est circulaire
 // dans le repère du combat, seule la rose du dallage est en perspective.
 // Graver l'ensemble une seule fois, quelle que soit la taille de l'écran.
 const rim=Voyage.RADIUS,veil='#0c0b27a1',half=254;
 let engraving;
 function towerSeal(){
   const tile=document.createElement('canvas');
   tile.width=tile.height=half*2;
   const p=tile.getContext('2d');
   p.translate(half,half);
   const ink='#0b102b',bronze='#a27141',gold='#ffd792',aqua='#60fce5';
   function line(points,col,width=1,fill=''){
     p.beginPath();for(const [x,y] of points)p.lineTo(x,y);
     if(fill){p.closePath();p.fillStyle=fill;p.fill()}
     p.strokeStyle=col;p.lineWidth=width;p.stroke()
   }
   function halo(d,col,width=1){
     p.beginPath();p.arc(0,0,d,0,TAU);p.strokeStyle=col;p.lineWidth=width;p.stroke()
   }
   function facet(x,w,h,body,edge){
     line([[x-w,0],[x,-h],[x+w,0],[x,h]],edge,1,body)
   }
   const g=p.createRadialGradient(0,0,183,0,0,half);
   ['#10375300','#00647238','#24fff2a1','#087f94a0','#241846be',veil]
     .forEach((col,i)=>g.addColorStop([0,.23,.31,.39,.61,1][i],col));
   p.fillStyle=g;p.fillRect(-half,-half,2*half,2*half);
   halo(213,'#101233dd',13);halo(220,ink,3);halo(220,bronze);
   halo(207,ink,3);halo(209,bronze);halo(218,'#486580');
   halo(205,aqua,2.4);halo(205,'#e3fffc');
   // Huit pinacles sertis de verre et quatre runes entre deux clefs.
   const runes=[
     [[-3,-2],[0,2],[3,-2],[0,-2],[0,2]],
     [[-3,2],[3,2],[0,-2],[-3,2]],
     [[-3,0],[0,-2],[3,0],[0,2],[-3,0]],
     [[-3,2],[0,0],[3,2],[3,-2],[0,0],[-3,-2]]
   ];
   for(let i=0;i<80;i++){
     if(i%10===0){
       line([[206,-14],[218,-12],[222,-7],[244,0],[222,7],[218,12],[206,14]],ink,3,'#151430');
       line([[208,-13],[217,-11],[222,-6],[240,0],[222,6],[217,11],[208,13]],gold);
       for(const y of [-1,1]){
         line([[218,y*14],[228,y*11],[224,y*8]],bronze,1,ink);
         line([[214,y*7],[219,y*6],[230,0]],bronze)
       }
       facet(215,11,8,ink,gold);facet(215,7,5,'#106184',aqua);
       facet(215,4,2,aqua,'#ceffea')
     }else if(i%5===0){
       facet(214,9,7,'#1c1730',gold);facet(214,4,3,bronze,gold)
     }else{
       p.save();p.translate(213.5,0);p.rotate(PI/2);
       line(runes[i%5-1],i%2?'#b9fff0':'#eec78f',1.25);
       p.fillStyle='#be9b6b';p.fillRect(7,0,1.5,1.5);p.restore()
     }
     p.rotate(TAU/80)
   }
   p.scale(1,.72);
   const pool=p.createRadialGradient(0,0,0,0,0,67);
   pool.addColorStop(0,'#1a6368');pool.addColorStop(.64,'#152c49');pool.addColorStop(1,'#0e102b');
   p.fillStyle=pool;p.beginPath();p.arc(0,0,67,0,TAU);p.fill();
   halo(67,bronze,2);halo(62,'#41bab2');halo(39,'#356186');
   for(let i=0;i<8;i++){
     line([[19,-9],[34,-10],[58,0],[34,10],[19,9]],i%2?'#70b8b2':'#cdac76',1.1,'#101934');
     line([[22,0],[33,-6],[52,0],[33,6]],'#3c826f',1,'#18445a');
     line([[35,0],[49,0]],aqua);
     facet(62,5,4,ink,gold);
     p.rotate(PI/8);
     line([[28,0],[50,-8],[43,0],[50,8],[28,0]],'#63879b');
     facet(53,4,2,'#439e98',aqua);
     p.rotate(PI/8)
   }
   halo(21,gold);halo(18,'#3ab5c2');
   facet(0,9,16,'#154863',gold);facet(0,5,10,'#4fc4bc',aqua);
   return tile
 }
 function towerField(r,t){
   const {x,y}=World.goal(r);
   c.save();c.translate(x,y);
   // Au-delà du cercle on devine encore le secteur du palier.
   const span=round(half*rim/205);
   c.fillStyle=veil;c.beginPath();c.rect(cam.x-x-4,cam.y-y-4,cam.w+8,cam.h+8);
   c.rect(-span,-span,span*2,span*2);c.fill('evenodd');
   c.drawImage(engraving??=towerSeal(),-span,-span,span*2,span*2);
   if(!S.reduced){
     const count=S.low?16:56;
     for(let i=0;i<count;i++){
       const a=TAU*(i/count+.005*sin(t+i)),u=(i*.382+t*.52)%1;
       const d=rim+3+13*sin(i*7)+17*u;
       const px=round(cos(a)*d),py=round(sin(a)*d-14*u);
       if(abs(px+x-cam.x-cam.w/2)>cam.w/2+6||abs(py+y-cam.y-cam.h/2)>cam.h/2+6)continue;
       c.globalAlpha=sin(u*PI);
       if(i%5===0)glint(px,py,2,'#6dfbe7');
       else{c.fillStyle=i%3?'#98fff2':'#fee2a4';c.fillRect(px,py,1,2)}
     }
     // Un faisceau se résorbe à l'arrivée, les sceaux d'attaque restent devant.
     const start=max(0,1-r.age/1.35);
     if(start>0){
       c.globalAlpha=.16*start;c.fillStyle='#51eedc';
       c.beginPath();c.ellipse(0,0,64,46,0,0,TAU);c.fill();
       for(let i=0;i<(S.low?8:24);i++){
         const a=i*2.4+t*.6,px=round(cos(a)*52),py=round(sin(a)*37),len=round((44+30*sin(i*7))*start);
         c.globalAlpha=.36*start;c.fillRect(px,py-len,1,len);
         if(i%2){c.globalAlpha=start;glint(px,py-len,2,'#befff7')}
       }
     }
     for(let i=0;i<8;i++){
       const a=i*PI/4;
       c.globalAlpha=.38+.25*cos(t*2+a*3);
       glint(cos(a)*62,sin(a)*45,2,'#9bfff1')
     }
   }
   c.restore()
 }
 // Le centre reste libre pour la garde d'Orin et les charges de Lyra.
 let haloArt;
 function makeHalo(){
   const tile=document.createElement('canvas');
   tile.width=28;tile.height=15;
   const p=tile.getContext('2d');p.translate(14,8);
   p.fillStyle='#111232b8';p.fillRect(-10,-4,21,8);
   for(const side of [-1,1]){
     p.save();p.scale(side,1);
     const bar=(i,j,w,h,tone)=>{p.fillStyle=tone;p.fillRect(i,j,w,h)};
     bar(0,-6,9,3,'#3a1c30');bar(7,-5,5,3,'#3a1c30');bar(10,-4,4,6,'#3a1c30');
     bar(8,1,5,3,'#3a1c30');bar(5,3,6,2,'#3a1c30');bar(0,4,7,2,'#3a1c30');
     bar(0,-5,8,1,'#ffc056');bar(8,-4,3,1,'#ffeeb1');bar(11,-3,2,4,'#faaa46');
     bar(11,-3,1,4,'#fff6be');bar(9,1,3,2,'#ffd23f');bar(6,3,4,1,'#ffb83d');
     bar(0,4,6,1,'#ffe990');bar(8,2,3,1,'#ffffbd');bar(7,-6,1,2,'#ffdd72');
     p.restore()
   }
   p.fillStyle='#ffd451';p.fillRect(-2,-6,5,2);p.fillRect(-1,-7,3,4);
   p.fillStyle='#fff9c9';p.fillRect(0,-8,1,6);p.fillRect(-1,-6,3,2);
   p.fillStyle='#86ffef';p.fillRect(-1,4,3,2);p.fillRect(0,3,1,4);
   return tile
 }
 function nimbus(p,x,y,t=0){
   x=round(x);y=round(y);
   p.drawImage(haloArt??=makeHalo(),x-14,y-7);
   if(!S.reduced&&!S.low){
     const k=round(11*sin(t*2.8));
     p.save();p.fillStyle='#fffefa';p.fillRect(x+k,y+5-round(k*k/39),2,1);p.restore()
   }
 }
 function destination(r,t){
   const p=World.goal(r);
   if(!r.travel||abs(p.x-cam.x-cam.w/2)>cam.w/2+96||abs(p.y-cam.y-cam.h/2)>cam.h/2+96)return;
   c.save();c.translate(p.x,p.y);
   c.scale(1,.79);
   circle(0,0,86,'#ffc55418','#e5b761ac',1.8);
   for(let i=0;i<8;i++){
     c.rotate(PI/4);
     circle(0,0,79,'','#ffe597',2,.04+t*.25,.70+t*.25);
     circle(85,0,3,'#fffcb5','#5f2c07')
   }
   c.restore()
 }
 function pointer(x,y,a,tone,sz){
   c.save();c.translate(round(x),round(y));c.rotate(a);
   c.beginPath();c.moveTo(sz,0);c.lineTo(-sz*.68,sz*.69);c.lineTo(-sz*.33,0);c.lineTo(-sz*.68,-sz*.69);c.closePath();
   c.lineWidth=2.2;c.strokeStyle='#1f101c';c.stroke();c.fillStyle=tone;c.fill();c.restore()
 }
 // Balises posées au sol tous les 9 px, comptées depuis la destination pour
 // rester fixes dans le décor. La clarté se propage dans le sens de la marche.
 function pathlight(r,t){
   const path=nav?[r,...(nav.via||[]),nav]:[r,World.goal(r)];
   let angle=Voyage.angle(r,path[1]);
   // Adoucir le premier virage avant que le guidage ne passe au tronçon
   // suivant, sans changer l'itinéraire ni l'état du joueur.
   if(path.length>2){
     const p=path[1],s=clip((Voyage.dist(r,p)-14)/64,0,1);
     if(s<1){
       const turn=Voyage.angle(r,path[2])-angle;
       angle+=Math.atan2(sin(turn),cos(turn))*(1-s);
       path[1]={x:r.x+(p.x-r.x)*s,y:r.y+(p.y-r.y)*s}
     }
   }
   const end=path.length-1,remaining=[];
   remaining[end]=0;
   for(let i=end-1;i>=0;i--)remaining[i]=remaining[i+1]+Voyage.dist(path[i],path[i+1]);
   const ink=nav?'#83f7ff':'#ffdb75',aura=nav?'#29dbff':'#ffad38';
   c.save();
   for(let i=0;i<end;i++){
     const from=remaining[0]-remaining[i],to=remaining[0]-remaining[i+1];
     if(from>176)break;
     if(to===from)continue;
     const p=path[i],vx=(path[i+1].x-p.x)/(to-from),vy=(path[i+1].y-p.y)/(to-from);
     for(let j=Math.floor(remaining[i]/9);j>0;j--){
       const s=remaining[0]-9*j;
       if(s>=to||s>176)break;
       if(s<=20||j<3)continue;
       const x=round(p.x+vx*(s-from)),y=round(p.y+vy*(s-from));
       const wave=S.reduced?.6:(.5+.5*cos(s*.051-t*5))**2;
       const alpha=min(1,(s-20)/18,(176-s)/43)*(.62+.38*wave);
       c.globalAlpha=alpha;c.fillStyle=ink;
       if(j%3){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3);continue}
       c.globalAlpha=alpha*.2;c.fillStyle=aura;
       c.fillRect(x-6,y-2,13,5);c.fillRect(x-4,y-3,9,7);c.fillRect(x-3,y-4,7,9);
       c.globalAlpha=alpha;c.fillStyle=ink;
       for(let v=-3;v<=3;v++){
         const u=3-abs(v);c.fillRect(x-u,y+v,1,1);c.fillRect(x+u,y+v,1,1)
       }
       c.fillStyle='#fffee5';c.fillRect(x,y,1,1);
       if(wave>.5){c.fillRect(x-5,y,2,1);c.fillRect(x+4,y,2,1)}
     }
   }
   c.restore();return angle
 }
 function guides(r,t,a){
   const x=r.x-cam.x,y=r.y-cam.y;
   for(let e of r.enemies){
     const u=e.x-cam.x,v=e.y-16-cam.y;
     if(u>4&&u<cam.w-4&&v>12&&v<cam.h-4)continue;
     const a=Math.atan2(v-y,u-x),len=min(93,cam.w*.35);
     const tone=e.state==='wind'&&(e.kind==='revive'?'#ffcb64':e.kind==='dive'?'#eea1ff':null);
     pointer(x+cos(a)*len,y+sin(a)*len,a,tone||'#ff8274',tone?9:7);
   }
   if(!r.travel)return;
   const d=Voyage.dist(r,nav||World.goal(r)),rad=clip(d*.7,56,68)+(S.reduced?0:3*sin(t*4));
   if(d<54)return;
   const px=x+rad*cos(a),py=y+rad*sin(a);
   pointer(px,py,a,nav?'#83f7ff':'#ffdb75',11);
   // La distance reste du même côté du trajet en passant par l'horizontale.
   if(d>75)txt(Math.ceil(d/10)+' m',px-25*sin(a),py+20*cos(a)+4,'#fff4b6',11)
 }
 let petX=null,petY;
 function companion(r,t,dt){
   if(r.practice||Profile.data.companion!=='on'){petX=null;return}
   const x=r.x-29*cos(r.dir),y=r.y-49-5*sin(r.dir);
   if(petX===null||S.reduced||Math.hypot(petX-x,petY-y)>95){petX=x;petY=y}
   const k=1-Math.exp(-7*dt);
   petX+=(x-petX)*k;petY+=(y-petY)*k;
   Raven.draw(c,petX,petY+2*sin(3*t),t,{dir:r.dir,scale:.7,pet:true,low:S.low,reduced:S.reduced})
 }
 function draw(r,dt){
   follow(r,dt);
   const t=S.reduced?3:r.time;
   c.save();c.translate(-cam.x,-cam.y);
   if(!S.reduced&&shake>0)c.translate(round(sin(r.time*148)*1.5),round(cos(r.time*123)*1.4));shake=max(0,shake-dt);
   if(r.eclipse)EclipseGround.draw(c,r,cam,t,S.low,S.reduced);
   else if(r.belfry)BelfryGround.draw(c,r,cam,t,S.low,S.reduced);
   else{
     Terrain.draw(c,r,cam);Monuments.draw(c,r,cam,t);
     if(r.tower)towerField(r,t);else destination(r,t)
   }
   const heading=!r.tower&&r.travel?pathlight(r,t):0;
   const bird=!r.tower&&Contracts.bird(r);
   if(bird){
     const {x,y,dir}=bird;
     shadow(x,y,14);
     c.save();c.translate(x,y);c.scale(1,.52);
     circle(0,0,26,'#ffc03520','#ffdf77b3',1.8);
     c.restore();
     Raven.draw(c,x,y-20,t,{dir,low:S.low,reduced:S.reduced})
   }
   const loot=r.practice||r.tower?[]:World.chests(r);
   for(let i=0;i<loot.length;i++)chest(loot[i].x,loot[i].y,r.found&(1<<i),t);
   if(w>h){
     const u=(r.x-cam.x)*w/cam.w,v=(r.y-cam.y)*h/cam.h;
     $('battle').classList.toggle('dimL',!r.stars&&v>h*.7&&u<min(h*.38,249));
     $('battle').classList.toggle('dimR',!r.stars&&v>h*.64&&u>w-min(h*.45,290))
   }
   const visible=(x,y,d)=>x>cam.x-d&&x<cam.x+cam.w+d&&y>cam.y-d&&y<cam.y+cam.h+d;
   for(const f of fx)if((f.kind==='dive'||f.kind==='toll'||f.kind==='revive')&&visible(f.x,f.y,160))afterglow(f);
   if(r.grave&&visible(r.grave.x,r.grave.y,16)&&!r.enemies.some(e=>e.kind==='revive'&&e.state==='wind')){
     grave(c,r.grave.x,r.grave.y)
   }
   magnet(r,t,dt);
   crystals(r);
   groundGear(r);
   for(let g of r.sigil){
     const x=g.x,y=g.y;
     circle(x,y,29,'#7f032675','#ff604b',1.8);
     circle(x,y,29*(1-g.ttl/1.55),'#ba164849','#ffdd8a',1.7);
     c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+Math.cos(i*TAU*.4-1.57)*26,y+Math.sin(i*TAU*.4-1.57)*26);
     c.strokeStyle='#ffb167';c.stroke()
   }
   for(let e of r.enemies){
     if(e.kind==='chains'&&(e.state==='wind'||e.state==='attack'))furnace(e);
     else if((e.kind==='orbit'||e.kind==='starfall')&&(e.state==='wind'||e.state==='attack'))constellation(e,t);
     else if(e.state==='wind'){
       if(e.kind==='dive'){if(visible(e.tx,e.ty,Voyage.DIVE+4))omen(c,e)}
       else if(e.kind==='revive'||e.kind==='toll'){if(visible(e.x,e.y,44)||e.kind==='revive'&&visible(e.tx,e.ty,24))omen(c,e)}
       else danger(e)
     }
   }
   for(let m of r.rings)if(m.rad>0){
     let a=m.gap===null?0:m.gap+.6,b=m.gap===null?TAU:m.gap+TAU-.6;
     circle(m.x,m.y,m.rad,'','#c33342bd',7,a,b);circle(m.x,m.y,m.rad,'','#ffeb89',2,a,b)
   }
   if(r.stars)sight(r,t);
   for(let e of r.echoes){
     c.save();c.globalAlpha=.7;
     if(r.stars&&!e.played){
       for(const a of Voyage.starAim(r,e,S.aim).dirs){
         for(let j=20;j<60;j+=6){
           c.fillStyle='#dcaaff';c.fillRect(round(e.x+j*cos(a)),round(e.y-13+j*sin(a)),2,2)
         }
       }
     }else if(!e.played){let a=Voyage.swingArc(e.combo,r.stats);c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,e.range,e.dir-a,e.dir+a);c.closePath();c.fillStyle='#44efff58';c.fill();c.strokeStyle='#cbffff';c.stroke()}
     const f=(e.age-(e.played===2?.9:.55)+(r.stars ? .09 : 0))/.31;
     Sprites.hero(c,round(e.x),round(e.y),r.time,{dir:e.dir,hero:r.loadout.hero,gear:r.loadout.gear,reduced:S.reduced,echo:true,move:false,combo:e.combo,range:e.range,attack:f<0||f>1?-1:f});
     c.restore();emblem(r.loadout.gear[2],e,t)
   }
   let sorted=[r,...r.enemies].sort((a,b)=>a.y-b.y);
   for(let a of sorted){
     let x=round(a.x),y=round(a.y);
     if(a===r){
       shadow(x,y,12);armor(r,x,y,t);edge(r,x,y);c.save();
       if(r.arcana?.stealth>0)c.globalAlpha=.58;
       else if(!S.reduced&&r.ifr>0&&r.hit===0&&!r.dash&&r.time>.82&&r.time*16%2>1)c.globalAlpha=.67;
       const pose={dir:r.dir,hero:r.loadout.hero,gear:r.loadout.gear,reduced:S.reduced,guard:r.guard,attack:r.atk>0?1-r.atk/r.atkDur:-1,range:r.last?.range||40,combo:r.combo||1,move:r.moving,dash:r.dash>0,hit:r.hit>.1,blue:Profile.data.blue,blade:r.stats.blade,low:S.low};
       if(Profile.data.watch.wings)WatchWings.draw(c,x,y,r.time,pose);
       Sprites.hero(c,x,y,r.time,pose);c.restore();
       // L'anneau est séparé du chapeau, y compris au sommet d'un pas.
       const crowned=Profile.data.nimbus===true,marker=crowned?y-4:y;
       if(crowned)nimbus(c,x,marker-(r.stars?46:r.loadout.hero===1?42:40)-1,t);
       if(r.stars){
         const charged=r.last&&r.time-r.last.time<.72?r.combo:0;
         for(let j=0;j<3;j++){
           const px=x+(j-1)*7,py=marker-46;
           circle(px,py,2.6,j<charged?'#73ffed':'#392949','#191426');
           if(j<charged)glint(px,py,1,charged===3?'#ffeb89':'#75ffef')
         }
       }else if(r.loadout.hero===1)guard(r,x,y,t,marker);
       else{
         c.fillStyle='#17213e';c.fillRect(x-4,marker-42,9,3);c.fillRect(x-2,marker-39,5,2);
         c.fillStyle='#ffdf62';c.fillRect(x-3,marker-42,7,2);c.fillRect(x-1,marker-40,3,2)
       }
     }else{
       if(!visible(x,y,115))continue;
       const lift=enemyLift(a);
       c.save();c.globalAlpha=1-a.born*2.8;
       shadow(x,y,a.rad*1.1-(lift-barLift[a.type])*.35);
       if(a.raised){
         c.save();c.translate(x,y);c.scale(1,.42);
         circle(0,0,15,'#ffbb473f','#ffd974',1.8);
         c.restore();
         c.drawImage(seal('raised'),x-24,y-35)
       }
       Sprites.enemy(c,x,y,r.time+a.id*.41,{dir:a.dir,type:a.type,state:a.state,kind:a.kind,progress:a.total?1-a.timer/a.total:0,hit:a.hit>.054,phase:r.phase,sector:r.loadout.area,reduced:S.reduced});c.restore();
       hexDust(a,x,y,t);
       const z=y-lift;
       if(a.type!=='boss'&&a.hp<a.max){
         c.fillStyle='#161329';c.fillRect(x-12,z,24,4);c.fillStyle='#ff6652';c.fillRect(x-11,z+1,round(a.hp/a.max*22),2)
       }
       if(a.mark>0)txt('✦',x,z-3,'#9bfff9',14);
       statuses(a.hexes,hexes,x,z-(a.mark>0?22:10));
       if(a.type==='boss'&&a.state==='rest')circle(x-cos(a.face)*20,y-sin(a.face)*18-21,6+sin(r.time*12),'#ffe464b8','#fffbcf',2)
     }
   }
   companion(r,t,dt);
   if(r.arcana||r.stats.energy||r.stats.cost||r.stats.shield){
     const x=round(r.x),y=round(r.y);
     statuses(r.arcana,buffs,x,y-(Profile.data.nimbus?68:59));
     if(r.stats.shield||r.stats.energy||r.stats.cost)gauges(r,x,y+12)
     if(r.arcana?.invuln>0&&!S.reduced&&!S.low){
       for(const side of [-1,1]){
         glint(x+18*side,y-15+sin(t*6)*9,3,'#ffdd60');
         glint(x+15*side,y-18-sin(t*6)*9,1,'#ffed82')
       }
     }
   }
   if(r.stars)for(const p of r.stars)comet(c,p,t,r.stats.blade,r.stats);
   for(let b of r.bullets){circle(b.x,b.y-4,6,'#8e35e0','#341249');circle(b.x,b.y-5,4,'#e198fe');circle(b.x,b.y-6,2,'#fffada')}
   for(let i=fx.length-1;i>=0;i--){
     const f=fx[i];f.t+=dt;let t=f.t/f.dur;if(t>=1){fx.splice(i,1);continue}
     c.save();c.globalAlpha=min(1,(1-t)*2.5);
     if(f.kind==='element')elemental(f,t);
     if(f.kind==='talent')talent(f,t);
     if(f.kind==='stardust'){
       const col=f.b==='echo'?'#daa7ff':'#80fff2',d=4+(f.v===3?22:14)*t;
       circle(f.x,f.y-13,d,'',col,1.3);
       for(let j=0;j<6;j++){
         const a=j*PI/3+.26;
         glint(f.x+cos(a)*d,f.y-13+sin(a)*d,round((1-t)*2),col)
       }
     }
     if(f.kind==='crit'&&!S.reduced&&!S.low){
       for(let j=0;j<6;j++){
         const a=j*PI/3+.25,d=8+t*22;
         glint(f.x+cos(a)*d,f.y-14+sin(a)*d,round((1-t)*3),'#ffbd50')
       }
     }
     if(f.kind==='txt'){
       const size=f.size||(f.t<.09&&!S.reduced?13:11),text=String(f.text),y=max(cam.y+17,f.y-(S.reduced?0:t*20));
       txt(text,f.x,y,f.col,size);
       if(f.icon)c.drawImage(seal(f.icon),round(f.x-c.measureText(text).width/2)-13,round(y)-10)
     }
     if(f.kind==='p'){c.fillStyle=f.col;c.fillRect(round(f.x+f.dx*f.t),round(f.y+f.dy*f.t+f.t*f.t*98),2,2)}
     if(f.kind==='nova'){
       const radius=(f.b?1-t:t)*93*(1+(r.stats.area||0)/100);
       circle(f.x,f.y,radius,'#be69f338','#8a39f8bf',16);
       circle(f.x,f.y,radius,'','#f4e3ff',2);
       for(let j=0;j<12;j++){let a=t+j*TAU/12;circle(f.x+cos(a)*radius,f.y+sin(a)*radius,3,'#fef4d4')}
     }
     if(f.kind==='wave'||f.kind==='sweep'){
       const wave=f.kind==='wave',a=wave?1.38:1.9,range=wave?105*(1+(r.stats.area||0)/100):91;
       const d=12+(range-12)*(f.b?1-t:t);
       circle(f.x,f.y,d,'',wave?'#ff582bbb':'#ffa235bb',15,f.v-a,f.v+a);
       circle(f.x,f.y,d+6,'','#ffea9e',2,f.v-a,f.v+a);
       if(wave)for(let k=-15;k<=15;k++){
         let v=f.v+k*.086,h=d+5+6*cos(k*8+t*4);
         circle(f.x+h*cos(v),f.y+h*sin(v),2+cos(t*6+k),'#ffc04b')
       }
     }
     if(f.kind==='block'&&!S.reduced){
       for(let j=0;j<8;j++){
         const a=j*PI/4+t*.6,d=22+t*18;
         circle(f.x,f.y-15,d,'','#7ffde4',2,a,a+.5);
         glint(f.x+cos(a)*d,f.y-15+sin(a)*d,2,'#f8fffd')
       }
     }
     if(f.kind==='slam')circle(f.x,f.y,38*t,'#ff7b4555','#ffda7f',4);
     if(f.kind==='zap'){c.strokeStyle='#ffef79';c.lineWidth=3;c.beginPath();c.moveTo(f.x,f.y);c.lineTo((f.x+f.v)/2+sin(t*12)*8,(f.y+f.b)/2);c.lineTo(f.v,f.b);c.stroke()}
     c.restore()
   }
   pickup(r,dt);
   c.restore();
   guides(r,t,heading);
   if(r.hit>.08&&!S.reduced){c.fillStyle='#ff114d26';c.fillRect(0,0,cam.w,cam.h)}
   if(lastText&&performance.now()>lastTime){$('notice').style.opacity=0;lastText=''}
 }
 function avatar(r){
   let a=$('avatar').getContext('2d');a.clearRect(0,0,32,32);a.save();a.scale(1.31,1.31);
   Sprites.hero(a,12,r.stars?37:34,0,{dir:PI/2,hero:r.loadout.hero,gear:r.loadout.gear,reduced:S.reduced,blue:Profile.data.blue,blade:r.stats.blade,attack:-1});a.restore()
 }
 function clear(){
   petX=null;camera.reset();atlasAt=-1;resetPanels();nav=null;chain=pulse=null;
   fx.length=0;shake=0;$('notice').textContent='';lastText=''
 }
 return {draw,drawChest,layout,comet,flash,cue,avatar,stone,nimbus,omen,grave,cam,get nav(){return nav},set nav(p){nav=p},clear}
})();
