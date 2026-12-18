/* La place est une scène indépendante. Ni temps de partie ni tirage de butin
   pendant l'accueil. Les deux illustrations ont chacune leurs points d'ancrage. */
const Village=(()=>{
 const $=s=>document.getElementById(s);
 const {min,max,sin,cos,round,PI}=Math;
 function layout(w,h,portrait=w/h<.79){
   const width=portrait?941:1536,height=portrait?1672:1024;
   // On coupe d'abord les bords. La fontaine et la rosace au sol
   // gardent leur place, même sur les téléphones très allongés.
   const dw=max(w,h*(portrait?.519:1.425));
   const dh=portrait?max(h,w/.665):h;
   const x=(w-dw)*.5,y=(h-dh)*.59;
   return {w,h,portrait,x,y,dw,dh,sx:dw/width,sy:dh/height,
     feet:round(y+dh*(portrait?.70:.685)),unit:min(h/(portrait?305:274),w/111)}
 }
 function stroll(c,kind,t,a,b,y,scale,phase,idle,still){
   const span=b-a,leg=span/((kind==='cat'?15:17)*scale);
   const p=((still?0:t)+phase*2*(leg+idle))%(2*(leg+idle)),dir=p<leg+idle?1:-1;
   const s=p%(leg+idle),f=min(1,s/leg);
   Villagers.draw(c,kind,round(a+span*(dir===1?f:1-f)),round(y),scale,t+phase*6,dir,!still&&s<leg)
 }
 function aura(c,t,u,low){
   c.save();c.scale(u,u);
   c.fillStyle='#0c08266b';c.beginPath();c.ellipse(0,0,14,4.4,0,0,2*PI);c.fill();
   c.scale(1,.31);
   c.lineWidth=.68;c.strokeStyle='#ffce79';c.globalAlpha=.72+.18*sin(2*t);
   c.beginPath();c.arc(0,0,17,0,2*PI);c.stroke();
   if(!low){
     for(let j=0;j<4;j++){
       c.beginPath();c.arc(0,0,19,t*.38+j*PI/2,t*.38+j*PI/2+.92);c.stroke()
     }
   }
   c.restore()
 }
 function motes(c,w,h,t,low){
   const px=max(1,round(h/480));
   for(let j=0;j<(low?13:32);j++){
     const a=(j*.618+t*(.077+.013*sin(j)))%1;
     const x=round(w*(.5+.47*sin(3.43*j))+.039*h*sin(t*.71+j));
     const y=round((.88-.49*a)*h);
     c.globalAlpha=sin(a*PI)*(.6+.4*sin(3*t+j));c.fillStyle=j%4?'#ffe091':'#bdfbff';
     c.fillRect(x,y,px,px);c.globalAlpha*=.25;c.fillRect(x-px,y-px,3*px,3*px);
   }
   c.globalAlpha=1
 }
 function paint(c,rect,t,model,low=false,still=false){
   const {w,h,portrait,x,y,dw,dh,sx,sy,feet,unit}=rect;
   c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
   c.save();c.translate(x,y);c.scale(sx,sy);
   VillageFX.draw(c,portrait,t,low);c.restore();
   const mid=round(w/2),path=portrait?.621:.607;
   const length=portrait?w*.248:min(w*.38,dw*.35);
   stroll(c,'basket',t,mid-length,mid+length,y+dh*path,unit*.49,.039,3,still);
   stroll(c,'traveler',t,mid-length*1.07,mid+length*1.07,y+dh*(path+.034),unit*.59,.435,2.4,still);
   if(!portrait){
     Villagers.draw(c,'guard',round(mid-dw*.204),round(y+dh*.577),unit*.5,t,1,false);
     Villagers.draw(c,'guard',round(mid+dw*.196),round(y+dh*.577),unit*.5,t+1.6,-1,false)
   }
   c.save();c.translate(mid,feet);
   aura(c,t,unit,low);
   c.scale(unit,unit);
   if(model.wings)WatchWings.draw(c,0,0,t,{...model,low,village:true,reduced:still});
   if(model.nimbus)View.nimbus(c,0,-[42,44,47][model.hero],t);
   if(model.pet)Raven.draw(c,-19,(model.wings?-40:-25)+1.4*sin(t*3),t,{scale:.53,pet:true,reduced:still,low});
   Sprites.hero(c,0,0,t,model);
   c.restore();
   stroll(c,'cat',t,mid-length*1.1,mid+length*1.1,feet+.049*h,unit*.56,.23,4,still);
   motes(c,w,h,t,low)
 }
 function appearance(data){
   const set=RPG.snapshot(data);
   return {hero:data.hero,gear:set.gear,blade:RPG.stats(set).blade,blue:data.blue,pet:data.companion==='on',nimbus:data.nimbus,wings:data.watch.wings,dir:1.55,attack:-1}
 }
 let canvas,art,rect,model,prefs,motion,previous=null,time=0,stopped=false;
 function resize(){
   if(!canvas)return;
   const w=$('game').clientWidth,h=$('game').clientHeight;
   if(!w||!h)return;
   const scale=min(window.devicePixelRatio||1,prefs.low?1:1.6,Math.sqrt((prefs.low?650000:1480000)/(w*h)));
   const box=layout(w,h);
   art.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+box.dw+'px;height:'+box.dh+'px';
   art.classList.toggle('tall',box.portrait);
   // Positionner le repère au-dessus de l'horloge, en gardant la
   // colonne d'icônes libre sur les écrans très étroits.
   const bell=$('vBell'),spring=$('vFountain');
   bell.style.left=round(max(min(158,w*.5),box.x+box.dw*(box.portrait?.274:.351)))+'px';
   bell.style.top=round(box.y+box.dh*(box.portrait?.343:.222))+'px';
   spring.style.left=round(box.x+box.dw*.5)+'px';
   spring.style.top=round(box.y+box.dh*(box.portrait?.522:.437))+'px';
   const tap=$('vModel');
   tap.style.cssText='top:'+(box.feet-39*box.unit)+'px;height:'+40*box.unit+'px;width:'+32*box.unit+'px';
   const width=round(w*scale),height=round(h*scale);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   rect=layout(width,height,box.portrait);previous=null;frame(performance.now())
 }
 function frame(now){
   if(!rect||document.hidden)return;
   const still=!!(motion.matches||prefs.reduced);
   if(previous!==null){
     if(still&&stopped)return;
     const dt=now-previous;
     if(!still&&dt<(prefs.low?49:1000/60-1))return;
     if(!still&&!stopped)time+=min(dt*.001,.08)
   }
   previous=now;stopped=still;model.reduced=still;
   BelfryArt.bell($('vChime').getContext('2d'),time,still);
   paint(canvas.getContext('2d'),rect,time,model,prefs.low,still)
 }
 function compact(n){
   if(n<10000)return String(n);
   const p=min(5,Math.floor(Math.log10(n)/3));
   return Math.floor(n/1000**p)+['',' k',' M',' G',' T',' P'][p]
 }
 function wealth({shards,shells}){
   return shards+' fragment'+(shards===1?'':'s')+' · '+shells+' rune'+(shells===1?'':'s')
 }
 function enter(data){
   if(!canvas){
     canvas=$('villageLife');art=$('villageArt');
     motion=matchMedia('(prefers-reduced-motion: reduce)');
     document.querySelectorAll('[data-emblem]').forEach(n=>VillageIcons.draw(n.getContext('2d'),n.dataset.emblem))
   }
   prefs=data.settings;model=appearance(data);
   const i=data.hero,name=RPG.heroes[i],b=$('champion'),p=RPG.progression(data.xp);
   b.querySelector('span').textContent=name;
   $('vLevel').textContent='Niv. '+p.level;
   $('vXP').style.width=(p.next?100*p.current/p.next:100)+'%';
   b.setAttribute('aria-label','Choisir un héros · '+name+' · Niveau '+p.level+' · '+(p.next?p.current+' / '+p.next+' XP':'Niveau maximum'));
   b.dataset.hero=i;
   const free=RPG.talents.budget(p.level)-RPG.talents.spent(RPG.talents.mask(data,i));
   $('vPoints').textContent=free;$('vPoints').hidden=!free;
   $('vTalents').setAttribute('aria-label','Talents de '+name+(free?' · '+free+(free===1?' point libre':' points libres'):''));
   TalentArt.star($('vStar').getContext('2d'));
   const c=$('championIcon').getContext('2d');c.clearRect(0,0,42,42);
   c.save();c.imageSmoothingEnabled=false;c.scale(1.38,1.38);Sprites.hero(c,15,37,.3,model);c.restore();
   $('vShards').textContent=compact(data.shards);$('vShells').textContent=compact(data.shells);
   $('vWallet').setAttribute('aria-label','Sanctuaire · '+wealth(data));
   const r=data.run,t=data.tower,site=RPG.sectors[r?r.loadout.area:data.sector],cargo=Profile.boat();
   $('vPlace').textContent=(r?RPG.heroes[r.loadout.hero??0]+' · ':'')+site.name;
   $('play').querySelector('span').textContent=r?'Reprendre':'Jouer';
   $('play').classList.toggle('continue',!!r);
   $('vHarvest').hidden=!(cargo.shards||cargo.shells);
   $('vFountain').setAttribute('aria-label',$('vHarvest').hidden?'Fontaine · Reliquaire':'Récolter au reliquaire · '+wealth(cargo));
   $('dot').hidden=!(cargo.shards||cargo.shells||data.shards>=[20,30,50,100][data.rank]||data.shards>=Shards.costs[data.magnet]);
   $('port').setAttribute('aria-label','Sanctuaire'+($('dot').hidden?'':cargo.shards||cargo.shells?' · Récolte disponible':' · Amélioration disponible'));
   const tower=$('towerHome');
   tower.querySelector('span').textContent=t?'Tour · '+(t.cleared+1):'Tour';
   tower.setAttribute('aria-label',t?'Reprendre la Tour des Échos · Étage '+(t.cleared+1):'Tour des Échos');
   tower.classList.toggle('saved',!!t);
   resize()
 }
 function collect(shards,shells){
   if(prefs.reduced||motion.matches||!$('vFountain').animate)return;
   const source=$('vFountain').getBoundingClientRect();
   const x=source.x+source.width/2,y=source.y+source.height/2;
   for(const [key,n] of [['shards',shards],['shells',shells]]){
     if(!n)continue;
     const goal=document.querySelector('[data-emblem="'+key+'"]').getBoundingClientRect();
     const dx=goal.x+goal.width/2-x,dy=goal.y+goal.height/2-y;
     for(let i=0;i<min(n,8);i++){
       const gem=document.createElement('canvas');
       gem.width=gem.height=32;gem.className='harvestGem';
       gem.style.left=x-12+'px';gem.style.top=y-12+'px';
       VillageIcons.draw(gem.getContext('2d'),key);
       $('villageMenu').appendChild(gem);
       const flight=gem.animate([
         {transform:'scale(.4)',opacity:0},
         {transform:'translate('+(i%2?1:-1)*(26+4*i)+'px,-48px) scale(1.15)',opacity:1,offset:.3},
         {transform:'translate('+dx+'px,'+dy+'px) scale(.75)',opacity:1}
       ],{duration:570,delay:55*i,easing:'ease-in',fill:'backwards'});
       flight.onfinish=flight.oncancel=()=>gem.remove()
     }
   }
 }
 return {enter,resize,frame,layout,paint,appearance,collect}
})();
