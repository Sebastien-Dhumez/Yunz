/* Simulation strictement déterministe, 60 pas par seconde. Les effets ne participent
   ni aux tirages ni aux collisions. Toutes les valeurs de temps sont en secondes. */
const Voyage = (()=>{
 const PI=Math.PI, TAU=2*PI, {sin,cos,hypot,atan2,round,max,min,abs}=Math;
 const clamp=(v,l,h)=>max(l,min(h,v)), dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),
  angle=(a,b)=>atan2(b.y-a.y,b.x-a.x), arc=(a,b)=>abs(atan2(sin(a-b),cos(a-b)));
 const DT=1/60,GUARD=1.2,GUARD_CD=3.6,RADIUS=205,DIVE=35;
 const STAR_RANGE=170,STAR_SPEED=330,STAR_SPREAD=.34;
 const reach=(range,s)=>range*(1+(s?.reach||0)/100);
 const starRange=(combo,long,s)=>reach(combo===3&&long?STAR_RANGE*1.4:STAR_RANGE,s);
 const starRadius=s=>3+.12*(s?.accuracy||0);
 const swingArc=(combo,s)=>(combo===3?1.86:1.26)*(1+(s?.accuracy||0)/100);
 const starPower=(combo,rank)=>combo===3?32:combo===2?20:rank>=2?20:18;
 // Chaque combat garde les talents de son propre héros au départ.
 const talent=(r,i)=>RPG.talents.has(r.loadout.talents,i)?RPG.talents.value(r.loadout.hero,i):0;
 // Le pouvoir et le talent partagent la même seconde attaque.
 function repeatPower(r){
   const bonus=talent(r,5);
   if(!r.powers.includes(0))return bonus/100;
   return bonus?.55:.35
 }
 // La visée reste indépendante du stick. Lyra peut reculer en tirant.
 // Le centre cherche la cible la plus proche. Les deux rayons latéraux
 // visent d'autres ennemis ou continuent en éventail si la place est vide.
 function starAim(r,o,assisted){
   const targets=assisted?r.enemies.filter(e=>e.hp>0&&dist(e,o)-e.rad<=o.range):[];
   targets.sort((a,b)=>(dist(a,o)-a.rad)-(dist(b,o)-b.rad)||a.id-b.id);
   const main=targets[0],dir=main?angle(o,main):o.dir,dirs=[dir];
   if(o.combo===3){
     const extra=targets.slice(1,3).map(e=>angle(o,e));
     const side=extra.length&&sin(extra[0]-dir)<0?-1:1;
     dirs.push(extra[0]??dir+side*STAR_SPREAD,extra[1]??dir-side*STAR_SPREAD)
   }
   return {dirs,target:main?.id||0}
 }
 const foes={
   crab:[38,8,34,11,.67],ray:[30,7,28,12,.87],toad:[72,12,25,14,.91],
   gargoyle:[78,11,41,15,1.22],ringer:[94,10,31,15,1.15],
   king:[210,14,39,19,.78],boss:[2000,15,28,31,.96]
 };
 const health=(type,area)=>round(foes[type][0]*(1+area*(type==='boss'?.17:.12)));
 const enemyType={c:'crab',r:'ray',t:'toad',k:'king',b:'boss',g:'gargoyle',s:'ringer'};
 const herald=e=>e.type==='gargoyle'||e.type==='ringer';
 function attributes(type,area,plan){
   const [,base,pace,rad]=foes[type];
   return {max:max(1,round(health(type,area)*(plan?.hp??1))),
     dmg:max(1,round((base+area)*(plan?.damage??1))),
     speed:pace*(1+.04*area)*(plan?.speed??1),rad}
 }
 const powers=[
 ['Double spectral','L’Écho répète encore une fois ton coup à 35 % de puissance.','echo'],
 ['Marque impie','Le 3ᵉ coup marque sa cible pendant 3 s. Les frappes suivantes infligent +15 %.','star'],
 ['Foudre noire','Ton sort foudroie deux voisins. Une marque ajoute 18 dégâts.','zap'],
 ['Pacte vermeil','Une esquive parfaite rend 4 PV, une fois toutes les 5 s.','heart'],
 ['Lame sépulcrale','Le 3ᵉ coup et son Écho gagnent 40 % de portée.','sword'],
 ['Poigne du vide','Ton sort attire les ennemis légers et se recharge 1 s plus tôt.','vortex']
 ];
 const name=r=>r.room===3&&r.route==='storm'?'Autel du sang':RPG.sectors[r.loadout.area].rooms[r.room-1];
 // Une ancienne expédition termine sa place avec les groupes déjà enregistrés.
 const archived=[
   [[],['c','cc','ccc'],['cr','crc','rrc','ccrc'],['tc','rt','trc','ccrt'],['trc','tcrr','kc','krt'],['b']],
   [[],['cr','ct','rrc'],['tc','ctr','rct','kt'],['rrc','crt','tct','krr'],['rcr','ttr','kk','kkrt'],['b']],
   [[],['tc','cct','kr'],['krc','ttc','crrt','kkt'],['ccrt','ktc','rrtt','kktr'],['kct','ktrr','kkt','kkrc'],['b']]
 ];
 // Les renforts sont surtout des sentinelles. Les attaques de zone et les
 // doubles charges restent espacées, même pendant les grandes hordes.
 const waves=[
   [[],['cc','ccc','ccccc'],['ccr','ccrcc','crcrc','ccrccc'],['tcc','rctc','tcrcc','ccrctc'],['trcc','tcrrcc','kccc','kcrctc'],['b']],
   [[],['ccr','ctcc','rcrcc'],['tcc','cctrc','rctcc','kctc'],['crcrc','crtcc','tcct','kcrcrc'],['rccr','tctrc','kckc','kkcrtc'],['b']],
   [[],['tcc','ccctc','kccrc'],['kcrcc','tctcc','ccrcrt','kcctk'],['ccrctc','kcctc','rctrtc','kckctrc'],['kccct','kctcrr','ckckt','kckcrcc'],['b']],
   [[],['rctc','kccrc','kcctctc'],['kctcc','tcrcc','ckrkcc','ktccr'],['kccrc','tcctcc','kkcrcc','rtcckt'],['tckrcc','kctrcc','kcckct','krckctc'],['b']],
   [[],['crctc','kccrtc','rtccctc'],['kcrcc','tcctcr','crkcrc','ktcctc'],['rctccr','tckccr','kctkcc','rcctctc'],['kctcrc','tcrkcc','crkctcc','kctckcr'],['b']]
 ];
 // Les deux rencontres remplacent des ennemis, sans allonger les hordes.
 // Une salle enregistrée conserve sa composition jusqu'au prochain trajet.
 function lineup(area,n,route,edition='current'){
   const old=edition==='legacy';
   const list=[...(old?archived:waves)[area][n]];
   if(edition==='current'){
     if(n===2)list[0]=list[0].replace('c','g');
     if(n===3)list[1]=list[1].replace('t','s');
     if(n===4){
       list[0]=list[0].replace('c','g');
       list[1]=list[1].replace('t','s')
     }
   }
   if(n===3&&route==='storm')list.push(old?'tcrr':'tccrcr');
   return list
 }
 function matchesQueue(r,edition){
   if(edition==='legacy'&&!archived[r.loadout.area])return false;
   const expected=lineup(r.loadout.area,r.room,r.route,edition);
   return r.queue.length===expected.length&&r.queue.every((s,i)=>s===expected[i])
 }
 function migrate(r){
   if(!r||typeof r!=='object'||r.tower)return r;
   Contracts.begin(r);
   if(r.loadout){World.migrate(r);Shards.init(r);return r}
   // Une partie de la version 0.1 garde ses PV, ses tirages et sa salle en cours.
   r.loadout={area:0,hero:0,level:1,gear:[[0,0],[1,0],[2,0],[-1,0],[-1,0],[-1,0],[-1,0]],skill:'burst'};
   r.stats=RPG.stats(r.loadout);r.sigil=[];r.hex=4;r.siphon=0;World.migrate(r);Shards.init(r);
   return r
 }
 const {cooldown,energy}=Arcana;
 function random(r){r.rng=(Math.imul(r.rng,1664525)+1013904223)>>>0;return r.rng/4294967296}
 function prep(r,n){
   delete r.grave;
   const site=World.places(r)[n-1];
   if(n===1){Contracts.begin(r);Shards.init(r);r.x=site.x-12;r.y=site.y+8;r.dir=0;r.found=0}
   Object.assign(r,{room:n,travel:n>1,moving:false,stage:'combat',age:0,
     enemies:[],bullets:[],rings:[],echoes:[],wave:0,delay:.35,completed:false,lock:0,combo:0,atk:0,atkDur:0,
     dash:0,ifr:.8,hit:0,cd:0,wd:0,cdHeal:0,last:null,target:0,clearing:0,phase:1,hitStop:0,
     sigil:[],hex:4,siphon:0,queue:lineup(r.loadout.area,n,r.route),cards:[],buffer:0,wait:0});
   if(n===4 && r.route==='storm')r.relic=true;
   if(n===5)r.hp=min(r.maxHP,r.hp+18);
   if(r.loadout.hero===1)r.guard=r.guardCd=0;
   if(r.loadout.hero===2)r.stars=[];
   Arcana.setGear(r,true);
   return r
 }
 function start(seed,rank=0,last=[],loadout={area:0,level:1,gear:[[0,0],[1,0],[2,0],[-1,0],[-1,0],[-1,0],[-1,0]],skill:'burst'}){
   const stats=RPG.stats(loadout),cap=(rank?110:100)+stats.hp;
   return prep({loadout:{...loadout},stats,rank,seed,rng:seed>>>0,hp:cap,maxHP:cap,time:0,uid:0,earned:0,kills:0,
   reroll:rank>=3,powers:[],previous:last.slice(),route:'',relic:false,usedEcho:false,usedWave:false,perfects:0},1)
 }
 // Le duel utilise son propre équipement et ne peut pas être repris en campagne.
 function practice(hero=0,area=3){
   if(area!==4)area=3;
   const gear=[0,1,2].map(slot=>[area*3+slot,1]);
   const r=start(505,4,[],{area,hero:RPG.isHero(hero)?hero:0,level:10,gear,skill:'burst'});
   prep(r,5);delete r.contracts;
   const p=World.goal(r);
   return Object.assign(r,{practice:true,travel:false,reroll:false,route:'calm',powers:[0,1],x:p.x-72,y:p.y+8})
 }
 // Le bestiaire emprunte la tenue du prochain départ. Aucune référence
 // à la campagne active, aucun gain ni dépense de ressource.
 function hunt(hero,index,snapshot=RPG.snapshot(Profile.data,hero),rank=0){
   if(!RPG.isHero(hero)||!Number.isInteger(index)||index<0||index>10||
      !RPG.valid(snapshot)||!Number.isInteger(rank)||rank<0||rank>4)return null;
   const boss=index>=4&&index<=8,area=boss?index-4:snapshot.area;
   const kit={...snapshot,hero,area};
   const r=boss?sparring(kit,rank,area):start(7140+index,rank,[],kit);
   delete r.contracts;
   const group=['c','r','t','k','b','b','b','b','b','g','cs'][index];
   return Object.assign(r,{hunt:index,untouched:true,practice:true,testForge:true,reroll:false,queue:[group]})
 }
 // Le clocher occupe toujours les Faubourgs, quel que soit le secteur
 // sélectionné en campagne. Même le butin généré reste une copie de prêt.
 function belfry(hero,snapshot=RPG.snapshot(Profile.data,hero),rank=0){
   if(!RPG.isHero(hero)||!RPG.valid(snapshot)||!Number.isInteger(rank)||rank<0||rank>4)return null;
   const kit={...snapshot,hero,area:0,gear:JSON.parse(JSON.stringify(snapshot.gear))};
   const r=start(16016,rank,[],kit);
   delete r.contracts;
   return Object.assign(r,{belfry:{evaded:false,silenced:false},practice:true,testForge:true,
     reroll:false,queue:['g','cs'],waveHP:0,dir:-PI/2})
 }
 // Le héros apporte son équipement, mais chaque moitié de l’Éclipse a
 // sa propre constellation. Le choix du prochain départ reste indépendant.
 function eclipse(snapshot,rank=0,duskMask=0){
   if(!RPG.valid(snapshot)||!RPG.isHero(snapshot.hero)||!Number.isInteger(rank)||rank<0||rank>4||
      !RPG.talents.valid(duskMask,snapshot.level))return null;
   const kit={...snapshot,area:0,gear:JSON.parse(JSON.stringify(snapshot.gear))};
   const r=start(18018,rank,[],kit);
   delete r.contracts;
   return Object.assign(r,{eclipse:true,sunset:false,duskMask,practice:true,testForge:true,
     reroll:false,queue:['ccrccr','bcc'],waveHP:0,dir:-PI/2})
 }
 // Le changement de ciel conserve les PV et les dégâts absorbés. Aucun
 // projectile, coup en attente ou double de l’Aube ne doit passer le seuil.
 function sunset(r){
   r.loadout.talents=r.duskMask;
   r.stats=RPG.stats(r.loadout);
   Object.assign(r,{sunset:true,sunsetAt:r.time,delay:1.5,waveHP:0,echoes:[],last:null,combo:0,
     target:0,wait:0,atk:0,atkDur:0,lock:0,buffer:0,hitStop:0,dash:0,cd:0,wd:0,magnetTime:0});
   if(r.loadout.hero===1)r.guard=r.guardCd=0;
   Arcana.setGear(r,false,100)
 }
 // L'essai de forge emprunte le héros et ses pièces, sans pouvoirs de manche.
 function sparring(loadout,rank,area=0){
   if(!RPG.isSector(area))return null;
   const r=start(1001,rank,[],{...loadout,area});
   prep(r,5);delete r.contracts;
   const p=World.goal(r);
   return Object.assign(r,{practice:true,testForge:true,travel:false,reroll:false,route:'calm',x:p.x-72,y:p.y+8})
 }
 // Les lignes d'essai ne sont jamais inscrites dans l'inventaire.
 function runeTrial(hero,keys){
   if(!RPG.isHero(hero)||!Array.isArray(keys)||!keys.length||keys.length>5||
     new Set(keys).size!==keys.length||!keys.every(k=>typeof k==='string'&&
       (Object.hasOwn(Loot.runes,k)||['speed','hp','cd'].includes(k))))return null;
   const mods=keys.map(k=>[k,Loot.range(k,4)[1]]);
   const r=start(130,4,[],{area:0,hero,level:10,gear:[[0,0],[1,0],[2,0]],skill:'burst'});
   Loot.apply(r.stats,[[18,0,{id:18,tier:4,mods}]]);
   r.maxHP=r.hp=110+r.stats.hp;
   Arcana.setGear(r,true);
   delete r.contracts;
   return Object.assign(r,{practice:true,testForge:true,runeTrial:true,queue:['ccr','kct','b'],reroll:false})
 }
 // Un étage a son propre tirage, son équipement de prêt et une seule place.
 // Les PV restants et les pouvoirs sont fournis par la montée en cours.
 function floor(n,hero,life=null,selected=[]){
   const plan=Tower.plan(n),r=start(plan.seed,4,[],Tower.kit(n,hero));
   if(plan.room!==1)prep(r,plan.room);
   delete r.contracts;
   const p=World.goal(r);
   if(plan.rule==='swift')r.stats.dash*=.5;
   if(plan.rule==='echo')r.stats.echo*=2;
   return Object.assign(r,{tower:n,rule:plan.rule,queue:plan.queue.slice(),
     hp:life??r.maxHP,powers:selected.slice(),travel:false,reroll:false,route:'calm',
     x:p.x-(plan.room===5?72:0),y:p.y})
 }
 // Les mêmes rectangles servent au dessin et au calcul de l’impact.
 // Leur centre reste fixe pendant l’armement, même si le joueur se déplace.
 function chains(e){
   const lanes=[],side=e.laneCount===5?2:1;
   for(let i=-side;i<=side;i++){
     const d=i*64;
     lanes.push(e.vertical?{x:e.tx+d-13,y:e.ty-148,w:26,h:296}:{x:e.tx-148,y:e.ty+d-13,w:296,h:26})
   }
   return lanes
 }
 // La Tisseuse reste immobile pendant l'annonce. Le rendu et les impacts
 // partagent les mêmes bornes, même après une reprise en pleine attaque.
 const constellations=[
   ['starfall','orbit','volley','starfall','slam','orbit'],
   ['orbit','slam','starfall','orbit','bells','starfall','volley','orbit']
 ];
 const stellar=kind=>kind==='starfall'||kind==='orbit';
 const astralWind=phase=>phase===1?1.2:1.1;
 function astral(e){
   const {x,y}=e;
   if(e.kind==='orbit')return {x,y,inner:50,outer:119,halfWidth:0,angles:[]};
   if(e.kind!=='starfall')return null;
   const angles=Array.from({length:e.spokes},(_,i)=>e.dir+TAU*i/e.spokes);
   return {x,y,inner:16,outer:182,halfWidth:9,angles}
 }
 function astralHit(e,r){
   const zone=astral(e),x=r.x-zone.x,y=r.y-zone.y;
   if(!zone.angles.length){
     const d=hypot(x,y);
     return d>=zone.inner&&d<=zone.outer
   }
   return zone.angles.some(a=>{
     const along=x*cos(a)+y*sin(a);
     return along>=zone.inner&&along<=zone.outer&&abs(x*sin(a)-y*cos(a))<=zone.halfWidth
   })
 }
 function roll(r){
   let ids=powers.map((_,i)=>i).filter(i=>!r.powers.includes(i));
   for(let i=ids.length-1;i>0;i--){let j=Math.floor(random(r)*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
   if(ids.slice(0,3).every(i=>(r.cards.length?r.cards:r.previous).includes(i)))ids.reverse();
   r.cards=ids.slice(0,3)
 }
 // Les choix appartiennent au trajet. Ils ne suspendent pas la simulation.
 function pending(r){
   if(r.stage!=='combat'||!r.travel)return '';
   if(r.cards.length)return 'power';
   return r.room===3&&!r.route?'route':''
 }
 function choose(r,id){
   if(r.stage!=='combat'||!r.travel)return false;
   if(r.room===3&&!r.route&&['storm','calm'].includes(id)){
     // Un trajet repris peut déjà avoir enregistré les vagues d'une ancienne version.
     const edition=matchesQueue(r,'legacy')?'legacy':matchesQueue(r,'prior')?'prior':'current';
     r.route=id;r.queue=lineup(r.loadout.area,3,id,edition);
     if(id==='calm')r.hp=min(r.maxHP,r.hp+25);
     return true
   }
   if(!r.cards.length)return false;
   if(id==='again'&&r.reroll){r.reroll=false;roll(r);return true}
   if(!r.cards.includes(id))return false;
   r.powers.push(id);r.cards=[];return true
 }
 function depart(r){
   // Une ancienne sauvegarde peut se trouver entre le crédit de salle et
   // le départ, y compris devant des cartes déjà tirées ou une voie à choisir.
   const old=r.stage,from=r.room,draw=old==='power'?r.cards:null;
   const movement={moving:r.moving,dash:r.dash,dir:r.dir,atk:r.atk,atkDur:r.atkDur,
     struck:r.struck,last:r.last,combo:r.combo,lock:r.lock};
   prep(r,from+1);
   Object.assign(r,movement);
   if(draw)r.cards=draw;
   else if(old!=='route'&&(from===2||from===4))roll(r);
   // Une gemme sous les pieds de Néri doit pouvoir finir son rebond
   // et la suivre même si le sprint démarre immédiatement.
   for(const g of r.crystals)if(g.flight<0&&dist(r,g)<=Shards.radius(r))g.burst=true
 }
 function limit(o,k=0,r=o){
   if(r.tower||r.belfry||r.eclipse){
     const p=World.goal(r),d=dist(p,o);
     if(d>RADIUS){
       const s=(RADIUS-1e-8)/d;
       o.x=p.x+(o.x-p.x)*s;o.y=p.y+(o.y-p.y)*s
     }
     return
   }
   o.x=clamp(o.x,86+k,World.W-86-k);o.y=clamp(o.y,118+k,World.H-144-k)
 }
 function arrival(r,dir){
   // Tester des positions sur des couronnes plus larges près des bords
   // du monde. Aucune apparition à moins de 106 unités de Néri.
   const radius=106+random(r)*11,center=(r.tower||r.eclipse)&&World.goal(r);
   for(let band=0;band<=2;band++){
     for(let j=0;j<24;j++){
       const a=dir+Math.ceil(j/2)*(j%2?1:-1)*TAU/24;
       const x=r.x+cos(a)*(radius+band*51),y=r.y+sin(a)*(radius+band*51);
       if(x<89||x>World.W-89||y<121||y>World.H-147)continue;
       if(center&&hypot(x-center.x,y-center.y)>RADIUS-12)continue;
       if(r.enemies.every(e=>hypot(e.x-x,e.y-y)>43))return {x,y}
     }
   }
   // Sur ce cercle, 12 places sont distantes de plus de 86 unités.
   // Le héros en exclut au plus trois et chaque monstre une seule.
   if(center)for(let j=0;j<12;j++){
     const a=dir+j*TAU/12,x=center.x+cos(a)*170,y=center.y+sin(a)*170;
     if(hypot(r.x-x,r.y-y)>=106&&r.enemies.every(e=>hypot(e.x-x,e.y-y)>43))return {x,y}
   }
   // Grille de secours vers l'intérieur. Les huit points sont espacés de
   // plus de 2 × 43, donc les six monstres précédents ne peuvent tous les bloquer.
   const dx=r.x>World.W/2?-1:1,dy=r.y>World.H/2?-1:1;
   for(let j=1;j<9;j++){
     const x=r.x+dx*(12+j%3*96),y=r.y+dy*(12+Math.floor(j/3)*96);
     if(r.enemies.every(e=>hypot(e.x-x,e.y-y)>43))return {x,y}
   }
 }
 function monster(r,type,x,y,delay,plan){
   const {max:hp,dmg,speed,rad}=attributes(type,r.loadout.area,plan);
   return {id:++r.uid,type,hp,max:hp,dmg,speed,rad,x,y,dir:angle({x,y},r),state:'walk',timer:0,total:1,delay,
     hit:0,mark:0,cycle:0,stun:0,gate:0,face:0,pair:0,pairDir:0,kx:0,ky:0,kind:'',second:false,born:.32}
 }
 // Au centre, les assaillants viennent du nord. Sur le pourtour, on
 // tourne la même formation vers le centre pour rester sur le toit.
 function belfryFoe(r,type){
   const center=World.goal(r),a=dist(r,center)>80?angle(r,center):-PI/2;
   const [forward,side,hp,delay]={
     gargoyle:[102,14,174,.31],crab:[66,-18,42,.49],ringer:[103,27,220,.94]
   }[type];
   const x=r.x+forward*cos(a)-side*sin(a),y=r.y+forward*sin(a)+side*cos(a);
   const e=monster(r,type,x,y,delay,{damage:1.35});
   e.max=e.hp=hp;
   return e
 }
 // Le Veilleur entre en formation avec ses deux escortes. Même si
 // le joueur longe le bord, les trois cibles restent dans l’arène.
 function escort(r,type,i){
   const center=World.goal(r),a=dist(r,center)>65?angle(r,center):-PI/2;
   const forward=i?90:133,side=i===0?0:i===1?-61:61;
   const x=r.x+forward*cos(a)-side*sin(a),y=r.y+forward*sin(a)+side*cos(a);
   const foe=monster(r,type,x,y,.55+i*.29,{damage:.8});
   foe.hp=foe.max=i?100:1740;
   return foe
 }
 function spawn(r){
   delete r.grave;
   const group=r.queue[r.wave++],heading=random(r)*TAU,plan=r.tower?Tower.plan(r.tower):null;
   [...group].forEach((letter,i)=>{
     const type=enemyType[letter];
     if(r.belfry){r.enemies.push(belfryFoe(r,type));return}
     if(r.eclipse&&r.sunset){r.enemies.push(escort(r,type,i));return}
     let x,y;
     if(type==='boss'&&plan){
       const a=angle(r,World.goal(r));x=r.x+cos(a)*144;y=r.y+sin(a)*144
     }else if(type==='boss'){x=r.x+(r.x>World.W-263?-1:1)*144;y=r.y-16}
     else ({x,y}=arrival(r,heading+(i+random(r)*.33)*TAU/group.length));
     const e=monster(r,type,x,y,.55+i*.29,plan);
     if(r.runeTrial&&type==='boss')e.max=e.hp=720;
     if(r.eclipse)e.max=e.hp=type==='crab'?96:78;
     r.enemies.push(e)
   });
   if(r.belfry||r.eclipse||r.runeTrial||r.hunt!==undefined)r.waveHP=r.enemies.reduce((n,e)=>n+e.max,0)
 }
 function set(e,state,t){e.state=state;e.timer=t;e.total=t}
 function step(r,input,emit=()=>{}){
   if(r.stage!=='combat')return;
   const ranged=r.loadout.hero===2;
   const dt=DT, power=n=>r.powers.includes(n),say=(tag,o,val,more)=>emit(tag,o.x,o.y,val,more);
   function liberated(){
     r.completed=true;if(ranged)r.stars=[];r.sigil=[];r.rings=[];r.bullets=[];r.echoes=[];
     if(r.tower){
       // Laisser les dernières gemmes terminer leur envol avant le bilan.
       for(const q of r.crystals)q.burst=true;
       r.clearing=.38;return
     }
     if(r.practice){r.clearing=.38;return}
     r.earned+=20;
     if(r.room===5)r.clearing=1.05;
     say('clear',r,r.room)
   }
   function next(){depart(r);say('stage',r,'combat')}
   if(r.completed&&!r.tower&&!r.practice&&r.room<5)next();
   if(r.hitStop>0){r.hitStop-=dt;if(input.attack)r.buffer=.12;if(!input.dash&&!input.wave)return}
   r.time+=dt;r.age+=dt;
   Loot.step(r,dt,say);
   const picked=Shards.step(r,dt);
   if(picked)say('pickup',r,picked);
   for(let k of ['lock','atk','dash','ifr','hit','cd','wd','cdHeal','siphon','buffer','wait'])r[k]=max(0,r[k]-dt);
   if(r.loadout.hero===1){r.guard=max(0,r.guard-dt);r.guardCd=max(0,r.guardCd-dt)}
   Arcana.tick(r,dt,say);
   if(r.completed&&(r.room===5||r.tower||r.practice)){
     // Après le gardien, rester libre de marcher jusqu'à sa pièce. Le délai
     // de bilan laisse les cristaux et les équipements déjà attirés arriver.
     r.clearing=max(0,r.clearing-dt);
     if(!r.clearing&&(!r.tower||!r.crystals.length)&&(input.finish||!Loot.guardian(r))&&!r.ground?.some(q=>q.flight>=0||q.burst)){
       r.stage='won';say('stage',r,'won');return
     }
     if(r.practice)return
   }
   if(r.travel&&dist(r,World.goal(r))<=92){
     let granted='';
     if(r.cards.length){const id=r.cards[0];choose(r,id);granted=powers[id][0]}
     if(r.room===3&&!r.route)choose(r,'calm');
     delete r.guide;
     r.travel=false;r.age=0;r.delay=.32;r.ifr=.8;
     if(ranged){r.stars=[];r.target=0}
     r.echoes=[];r.combo=0;r.atk=0;r.lock=0;r.last=null;
     say('arrive',r,r.room,granted)
   }
   if(!r.travel&&!r.completed&&!r.enemies.length){
     r.delay-=dt;
     if(r.delay<=0||r.eclipse&&r.delay<1e-8){
       if(r.wave<r.queue.length){spawn(r);say('spawn',r,r.wave)}
       else {
         liberated();
         if(r.room===5||r.tower||r.practice)return;
         next()
       }
     }
   }
   // Libre de se placer pendant la transition, sans consommer les
   // compétences rechargées sur une arène encore vide.
   if(r.eclipse&&r.sunset&&!r.enemies.length)input={x:input.x,y:input.y};
   const v=hypot(input.x,input.y),walk=atan2(input.y,input.x),aim=input.aim!==false;
   r.moving=v>.12;
   if(r.dash<=0&&r.moving){if(!r.atk)r.dir=walk;const speed=(r.travel?181:103)*(r.atk?.86:1)*
     (1+(r.stats.move||0)/100)*(r.arcana?.hinder ? .65 : 1)*min(1,v)*dt;r.x+=cos(walk)*speed;r.y+=sin(walk)*speed}
   function target(reach){
     let best,score=1e6;
     for(const e of r.enemies){
       if(e.hp<=0)continue;const d=dist(e,r)-e.rad,a=arc(r.moving?walk:r.dir,angle(r,e));
       if(d>reach||(!aim&&a>1.3))continue;
       const s=d+(r.moving?13:5)*a-(r.target===e.id?6:0);
       if(s<score){score=s;best=e}
     }return best
   }
   function objective(e,key){
     if(!r.belfry||r.belfry[key])return;
     r.belfry[key]=true;
     say('belfry',e,key)
   }
   function interrupt(e){
     if(r.belfry){
       if(e.kind==='dive')objective(e,'evaded');
       // Le rituel du clocher ne peut reprendre après une interruption.
       if(e.kind==='revive'){delete r.grave;objective(e,'silenced')}
     }
     set(e,'stun',.86);
     e.kx=e.ky=0;
     say('interrupt',e,e.id)
   }
   function harm(e,n,source,kind,knock=0,combo=0){
     if(e.hp<=0)return;
     let boss=e.type==='boss',a=angle(e,source);
     const dot=Arcana.periodic.includes(kind),direct=!dot&&kind!=='thorns'&&kind!=='charm';
     let crit=false;
     if(direct){
       if(kind==='hit'||kind==='echo')n*=r.stats.attack/100;
       if(kind==='hit'&&combo===3){
         const bonus=talent(r,2);
         if(bonus){n*=1+bonus/100;say('talent',e,2)}
       }
       if(kind==='echo')n*=r.stats.echo*(r.loadout.hero===1 ? .85 : 1);
       if(kind==='wave'||kind==='zap')n*=r.stats.spell/100;
       if(e.mark>0)n*=1.15;
       if(boss&&e.state==='rest'&&arc(e.face,a)>PI/2)n*=1.4;
       if(boss&&e.state==='stun')n*=1.25;
       ({n,crit}=Arcana.attack(r,e,n,kind));
       const extra=Loot.bonus(r.stats,r.loadout.area);
       n=extra?round(n*(100+extra)/100+1e-9):round(n);
       if(combo===3&&power(1))e.mark=3;
       if(knock&&!boss&&e.type!=='king'){e.kx=-cos(a)*knock;e.ky=-sin(a)*knock}
     }
     const dealt=min(n,e.hp);
     e.hp-=n;e.hit=.12;
     if(kind==='thorns')say('affix',e,'thorns',n);
     else say(dot?'dot':crit?'crit':'damage',e,n,kind);
     Arcana.siphon(r,kind,dealt,say);
     if(direct&&e.hp>0){
       Arcana.inflict(r,e,n,say);
       if(herald(e)&&e.state==='wind'&&(combo===3||kind==='wave'))interrupt(e)
     }
     if(kind==='echo'&&!(r.loadout.hero??0))Contracts.master(r,say);
     if(boss&&['hit','echo'].includes(kind)){
       if(e.pair>0&&e.pairType!==kind&&e.gate<=0&&arc(a,e.pairDir)>PI*.56){
         set(e,'stun',1.8);e.gate=8;e.pair=0;say('stun',e);
       }else{e.pair=.4;e.pairDir=a;e.pairType=kind}
     }
     if(boss&&e.hp<=e.max*.5&&r.phase===1){
       r.phase=2;set(e,'rest',1.45);e.cycle=2;say('phase',e)
     }
     if(e.hp<=0){
       if(r.belfry){
         // Une élimination précoce vaut une interruption. Tuer le monstre
         // après un impact ou une résurrection ne valide rien rétroactivement.
         if(e.type==='gargoyle'&&(!e.kind||e.state==='wind'))objective(e,'evaded');
         if(e.type==='ringer'&&!e.raisedOnce)objective(e,'silenced')
       }
       say(e.raised?'banish':'death',e,e.type,e.id);
       // Une sentinelle ressuscitée a déjà donné son butin et son expérience.
       if(e.raised)return;
       if(e.type==='ringer')delete r.grave;
       if(e.type==='crab'&&!r.grave&&r.enemies.some(a=>a.type==='ringer'&&a.hp>0&&!a.raisedOnce)){
         r.grave={x:e.x,y:e.y}
       }
       r.kills++;
       const drops=!r.practice&&Shards.drop(r,e);if(drops)say('drop',e,drops);
       const piece=!r.practice&&!r.tower&&Loot.roll(r,e);
       if(piece){
         Loot.drop(r,e,piece);
         say('gearDrop',e,piece)
       }
       const heal=(r.kills%5===0&&!boss?r.stats.heal:0)+(r.rule==='blood'?2:0);
       if(heal&&r.hp<r.maxHP){const gain=min(heal,r.maxHP-r.hp);r.hp+=gain;say('heal',r,gain)}
     }
   }
   function impact(o,kind,combo){
     say('impact',o,combo);
     if(combo!==3)return;
     r.hitStop=.04;
     if(kind==='hit'&&r.stats.leech&&!r.siphon&&r.hp<r.maxHP){
       r.siphon=2;const h=min(2,r.maxHP-r.hp);r.hp+=h;say('heal',r,h)
     }
   }
   function cast(o,kind,mul){
     const {dirs,target}=starAim(r,o,aim);
     if(kind==='hit'){
       r.target=target;r.dir=dirs[0];r.last.dir=r.dir
     }else o.dir=dirs[0];
     for(const [index,dir] of dirs.entries()){
       r.stars.push({x:o.x,y:o.y,ox:o.x,oy:o.y,dir,remaining:o.range,combo:o.combo,
         kind,mul,wing:index!==0,cast:r.time,skip:[]})
     }
     say(kind==='hit'?'star':'starEcho',o,o.combo,dirs[0])
   }
   function moveStars(){
     for(const p of r.stars){
       // Une étoile disparaît au premier contact. Toutes les étoiles issues
       // du même geste partagent les cibles touchées, y compris à la reprise.
       const d=min(p.remaining,STAR_SPEED*dt),ux=cos(p.dir),uy=sin(p.dir);
       let first=null,near=Infinity;
       for(const e of r.enemies){
         if(e.hp<=0||p.skip.includes(e.id))continue;
         const x=e.x-p.x,y=e.y-p.y,along=x*ux+y*uy,side=x*uy-y*ux;
         const inner=(e.rad+starRadius(r.stats))**2-side*side;
         if(inner<0)continue;
         const edge=Math.sqrt(inner),enter=max(0,along-edge);
         if(along+edge<0||enter>d||enter>=near)continue;
         near=enter;first=e
       }
       if(first){
         const source={x:p.ox,y:p.oy};
         const dmg=starPower(p.combo,r.rank)*p.mul*(p.wing ? .75 : 1);
         harm(first,dmg,source,p.kind,p.combo===3?66:8,p.combo);
         if(p.combo===3&&p.skip.length===1)Contracts.master(r,say);
         impact(first,p.kind,p.combo);say('stardust',first,p.combo,p.kind);
         p.remaining=0;
         if(p.combo===3)for(const other of r.stars){
           if(other!==p&&other.kind===p.kind&&other.cast===p.cast)other.skip.push(first.id)
         }
       }else{
         p.x+=ux*d;p.y+=uy*d;p.remaining-=d
       }
     }
     r.stars=r.stars.filter(p=>p.remaining>0&&World.contains(p))
   }
   function strike(o,kind,mul=1){
     if(ranged){cast(o,kind,mul);return}
     let count=0;
     for(let e of r.enemies){
       if(e.hp<=0||dist(e,o)>o.range+e.rad)continue;
       if(dist(e,o)>e.rad+7&&arc(angle(o,e),o.dir)>swingArc(o.combo,r.stats))continue;
       harm(e,o.dmg*mul,o,kind,o.combo===3?100:10,o.combo);count++
     }
     if(count)impact(o,kind,o.combo)
   }
   if(input.dash&&r.cd<=0){
     r.dash=.20;r.ifr=max(.15,r.ifr);r.cd=r.travel?.56:r.stats.dash;r.perfect=false;r.atk=0;r.lock=.19;
     r.dashDir=r.moving?walk:r.dir+PI;
     if(r.last&&r.time-r.last.time<=1.2){
       const g={...r.last,x:r.x,y:r.y,age:0,perfect:false,played:0};
       r.echoes.push(g);r.usedEcho=true;
       if(r.loadout.hero===1&&!r.guardCd){
         r.guard=GUARD;r.guardCd=GUARD_CD;say('guard',r)
       }
     }
     Arcana.dash(r,say);say('dash',r)
   }
   if(r.dash>0){r.x+=cos(r.dashDir)*dt*(r.travel?330:195);r.y+=sin(r.dashDir)*dt*(r.travel?330:195)}
   limit(r);
   if(r.travel)Contracts.catchBird(r,say);
   const treasure=World.chests(r);
   for(let j=0;!r.practice&&!r.tower&&j<treasure.length;j++)if(!(r.found&(1<<j))&&dist(r,treasure[j])<=27){
     r.found|=1<<j;
     if(r.guide===j)delete r.guide;
     const gain=min(12,r.maxHP-r.hp);r.hp+=gain;
     say('chest',treasure[j],j,gain);
     if(World.count(r)===2)say('contract',r,1)
   }
   if(input.wave&&r.wd<=0&&!r.dash){
     const t=target(170);if(t&&aim)r.dir=angle(r,t);
     const nova=r.loadout.skill==='nova';
     Arcana.cast(r);r.usedWave=true;
     r.magnetTime=Shards.duration;say('magnet',r,Shards.radius(r));
     say(nova?'nova':'wave',r,r.dir,power(5));
     const radius=(nova?93:105)*(1+(r.stats.area||0)/100);
     const affected=r.enemies.filter(e=>e.hp>0&&dist(r,e)<radius+e.rad&&(nova||arc(r.dir,angle(r,e))<1.38));
     for(const e of affected){
       let mark=e.mark>0;harm(e,nova?46:36,r,'wave',power(5)?-260:330);
       if(power(2)){
         let others=r.enemies.filter(a=>a!==e&&a.hp>0&&dist(e,a)<145).slice(0,2);
         if(!others.length)harm(e,12,r,'zap');
         for(let a of others){say('zap',e,a.x,a.y);harm(a,18,r,'zap')}
         if(mark){e.mark=0;harm(e,18,r,'zap')}
       }
     }
     // Un seul soin par sort, quel que soit le nombre de cibles et d'éclairs.
     const gain=min(talent(r,8),r.maxHP-r.hp);
     if(affected.length&&gain>0){
       r.hp+=gain;say('talent',r,8);say('heal',r,gain)
     }
   }
   if(input.attack&&r.lock<=.12)r.buffer=.125;
   if((input.attack||r.buffer>0)&&!r.lock&&!r.dash){
     r.buffer=0;r.combo=r.last&&r.time-r.last.time<.72?r.combo%3+1:1;
     if(ranged){
       const range=starRange(r.combo,power(4),r.stats);
       const guide=starAim(r,{x:r.x,y:r.y,dir:r.dir,range,combo:r.combo},aim);
       r.dir=guide.dirs[0];r.target=guide.target;
       r.atkDur=(r.combo===3?.48:.36)*r.stats.speed;
       r.last={time:r.time,dir:r.dir,combo:r.combo,dmg:starPower(r.combo,r.rank),range}
     }else{
       const t=target(reach(73,r.stats));if(t&&aim){r.dir=angle(r,t);r.target=t.id}
       if(t&&dist(r,t)>t.rad+24&&aim){r.x+=cos(r.dir)*6;r.y+=sin(r.dir)*6;limit(r)}
       r.atkDur=(r.combo===3?.398:.292)*r.stats.speed;
       r.last={time:r.time,dir:r.dir,combo:r.combo,dmg:[0,r.rank>=2?14:12,16,26][r.combo],
         range:reach(r.combo===3?(power(4)?65:47):40,r.stats)};
       say('swing',r,r.combo)
     }
     r.lock=r.atk=r.atkDur;r.struck=false
   }
   if(r.atk>0&&!r.struck&&r.atkDur-r.atk>=(ranged ? .10*r.stats.speed : .067)){
     r.struck=true;strike({...r.last,x:r.x,y:r.y},'hit')
   }
   const repeat=repeatPower(r);
   for(const g of r.echoes){
     g.age+=dt;
     if(!g.played&&g.age>=.55){g.played=1;strike(g,'echo',(g.perfect?1:.7)*(r.relic?1.15:1));if(!ranged)say('echo',g)}
     if(repeat&&g.played===1&&g.age>=.9){
       g.played=2;
       if(talent(r,5))say('talent',g,5);
       strike(g,'echo',repeat*(r.relic?1.15:1));
       if(!ranged)say('echo',g)
     }
   }
   r.echoes=r.echoes.filter(g=>g.age<(repeat?1.2:.88));
   if(ranged&&r.stars.length)moveStars();
   function hurt(n,source,magic=true,heavy=false){
     if(r.ifr>0){
       if(r.dash>.044&&!r.perfect){
         r.perfect=true;r.perfects++;say('perfect',r);
         if(r.loadout.hero===1)Contracts.master(r,say);
         let ghost=r.echoes.at(-1);if(ghost&&ghost.age<.2)ghost.perfect=true;
         if(power(3)&&r.cdHeal<=0){r.hp=min(r.maxHP,r.hp+4);r.cdHeal=5;say('heal',r,4)}
       }return
     }
     // Une esquive parfaite est prioritaire et ne consomme pas la garde.
     if(r.loadout.hero===1&&r.guard>0){r.guard=0;say('block',r);Contracts.master(r,say);return}
     const before=r.hp;
     Arcana.defend(r,source,n,magic,heavy,say,harm);
     if(r.hunt!==undefined&&r.hp<before)r.untouched=false
   }
   function ring(e,delay,gap){
     r.rings.push({owner:e.id,x:e.x,y:e.y,speed:e.type==='boss'?103:72,dmg:e.dmg,rad:-delay*103,limit:e.type==='boss'?208:107,gap,done:false})
   }
   function plan(e){
     const b=e.type==='boss',a=angle(e,r);
     if(herald(e)){
       const revive=e.type==='ringer'&&r.grave&&!e.raisedOnce;
       const target=revive?r.grave:r;
       e.kind=revive?'revive':e.type==='ringer'?'toll':'dive';
       e.dir=e.face=angle(e,target);
       e.tx=target.x;e.ty=target.y;e.kx=e.ky=0;
       set(e,'wind',revive?1.8:foes[e.type][4]);
       say('wind',e,e.kind,e.id);
       return
     }
     if(b&&r.loadout.area===4){
       const pattern=constellations[r.phase-1];
       e.kind=pattern[e.cycle++%pattern.length]
     }else if(b&&r.loadout.area===3){
       const pattern=r.phase===2?['chains','bells','chains','sweep','chains','slam']:['chains','sweep','chains','slam'];
       e.kind=pattern[e.cycle++%pattern.length]
     }else e.kind=b?['slam','sweep','bells'][e.cycle++%(r.phase===2?3:2)]:e.type;
     let duration=foes[e.type][4];if(e.kind==='bells')duration=1.1;
     if(e.kind==='chains'){
       e.vertical=!e.vertical;e.laneCount=r.phase===2?5:3;
       duration=r.phase===2?1.05:1.2
     }
     if(b&&r.loadout.area===1&&e.cycle%3===2)e.kind='volley';
     if(b&&r.loadout.area===2&&e.cycle%4===2)e.kind='volley';
     if(stellar(e.kind))duration=astralWind(r.phase);
     if(e.kind==='starfall')e.spokes=r.phase===1?6:8;
     e.dir=e.face=a;e.tx=r.x;e.ty=r.y;e.done=false;set(e,'wind',duration);
     say('wind',e,stellar(e.kind)?e.kind:e.type)
   }
   for(let e of r.enemies){
     if(e.hp<=0)continue;
     Arcana.pulse(e,dt,harm);
     if(e.hp<=0)continue;
     const h=e.hexes,slow=h?.chill?1-h.chillPct/100:1;
     const simple=['crab','king','ray'].includes(e.type);
     if(h?.root||h?.stun||h?.charm||h?.fear)e.kx=e.ky=0;
     for(let k of ['delay','timer','mark','hit','gate','pair','born'])e[k]=max(0,e[k]-dt);
     e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.87;e.ky*=.87;
     const d=dist(r,e),b=e.type==='boss',to=angle(e,r);
     // Une interruption annule aussi le signal au sol. Une attaque déjà
     // partie, comme un projectile, continue son trajet indépendamment.
     // Un contrôle coupe le rituel. L'immobilisation bloque aussi le plongeon.
     const pinned=e.type==='gargoyle'&&h?.root;
     if(herald(e)&&e.state==='wind'&&(h?.stun||h?.fear||h?.charm||h?.silence||pinned))interrupt(e);
     if(h?.stun||h?.fear||h?.charm){
       if(e.state==='wind'||e.state==='attack'){set(e,'walk',0);e.second=false;e.delay=.22}
       if(!h.stun&&h.charm){
         h.turn=max(0,h.turn-dt);
         let ally,near=180;
         for(const other of r.enemies)if(other!==e&&other.hp>0&&dist(e,other)<near){
           ally=other;near=dist(e,other)
         }
         if(ally){
           e.dir=angle(e,ally);
           if(near>60&&!h.root){e.x+=cos(e.dir)*80*dt*slow;e.y+=sin(e.dir)*80*dt*slow}
           else if(!h.turn){h.turn=.65;say('zap',e,ally.x,ally.y);harm(ally,e.dmg,e,'charm')}
         }
       }else if(!h.stun&&h.fear&&!h.root){
         e.dir=to+PI;e.x-=cos(to)*74*dt*slow;e.y-=sin(to)*74*dt*slow
       }
       limit(e,b?18:0,r);continue
     }
     if(h?.silence&&!simple&&e.state==='wind'){set(e,'walk',0);e.delay=.22}
     if(e.state==='walk'){
       if(r.arcana?.stealth)continue;
       e.dir=to;
       const goal=b?62:e.type==='ray'?142:e.type==='toad'?75:e.type==='gargoyle'?112:e.type==='ringer'?78:67;
       let move=d>goal?1:(e.type==='ray'&&d<76?-.65:0);
       // Les retardataires réduisent la distance sans se téléporter.
       let pace=e.speed+clamp((d-165)*.67,0,124);
       if(e.delay<=.55&&!h?.root){e.x+=cos(to)*pace*dt*move*slow;e.y+=sin(to)*pace*dt*move*slow}
       const reach=b&&r.loadout.area===4?132:e.type==='gargoyle'?152:goal+12;
       const canRaise=e.type==='ringer'&&r.grave&&!e.raisedOnce;
       if(!e.delay&&!pinned&&(canRaise||d<=reach)&&(!h?.silence||simple)&&r.wait<=0&&r.enemies.filter(a=>a.state==='wind').length<2){
         plan(e);r.wait=.37
       }
     }else if(e.state==='wind'&&e.timer<=0){
       let k=e.kind;
       set(e,'attack',k==='king'?.34:.32);
       if(k==='ray'&&!h?.blind){r.bullets.push({owner:e.id,x:e.x,y:e.y,vx:cos(e.dir)*94,vy:sin(e.dir)*94,life:4.6})}
       if(k==='volley'){
         const count=r.phase===2?3:2;
         for(let j=-count;j<=count;j++)r.bullets.push({owner:e.id,x:e.x,y:e.y,vx:cos(e.dir+j*.34)*86,vy:sin(e.dir+j*.34)*86,life:4.2})
       }
       if(k==='toad')ring(e,0,null);
       if(k==='dive'){
         const from={x:e.x,y:e.y};
         e.x=e.tx;e.y=e.ty;e.kx=e.ky=0;
         say('dive',e,e.id,from);
         const inside=dist(e,r)<=DIVE;
         if(!inside||r.dash>0&&r.ifr>0)objective(e,'evaded');
         if(inside)hurt(e.dmg,e,false)
       }
       if(k==='toll'){ring(e,0,null);say('toll',e,e.id)}
       if(k==='revive'&&r.grave&&!e.raisedOnce){
         const ally=monster(r,'crab',r.grave.x,r.grave.y,.85);
         ally.raised=true;ally.max=ally.hp=round(ally.hp/2);
         e.raisedOnce=true;delete r.grave;
         r.enemies.push(ally);say('revive',ally,ally.id,e.id)
       }
       if(k==='bells'){let gap=to+1.02;ring(e,0,gap);ring(e,.78,gap-.55)}
       if(k==='slam'){if(hypot(e.tx-r.x,e.ty-r.y)<38)hurt(e.dmg,e,false,true);emit('slam',e.tx,e.ty)}
       if(k==='chains'){
         if(chains(e).some(l=>r.x>=l.x&&r.x<=l.x+l.w&&r.y>=l.y&&r.y<=l.y+l.h))hurt(e.dmg,e,true,true);
         say('furnace',e)
       }
       if(stellar(k)){
         if(astralHit(e,r))hurt(e.dmg,e);
         say(k,e)
       }
       if(k==='sweep'){if(d<91&&arc(to,e.dir)<1.9)hurt(e.dmg,e,false);say('sweep',e,e.dir)}
     }else if(e.state==='attack'){
       if(['crab','king'].includes(e.type)){
         const speed=h?.root?0:(e.type==='king'?310:235)*slow;
         e.x+=cos(e.dir)*speed*dt;e.y+=sin(e.dir)*speed*dt;
         if(!e.done&&dist(r,e)<e.rad+8){e.done=true;if(!h?.blind)hurt(e.dmg,e,false,e.type==='king')}
       }
       if(e.timer<=0){
         if(e.type==='king'&&!e.second&&!r.arcana?.stealth){plan(e);e.second=true}
         else {e.second=false;set(e,'rest',b?1.48:e.type==='king'?1.5:.84)}
       }
     }else if((e.state==='rest'||e.state==='stun')&&!e.timer){set(e,'walk',0);e.delay=b?.18:.43+random(r)*.33}
     if(!h?.root&&(e.state==='walk'||e.state==='rest')){
       for(let other of r.enemies)if(other!==e&&other.hp>0&&dist(e,other)<e.rad+other.rad+2){
         let a=angle(other,e);e.x+=cos(a)*.52;e.y+=sin(a)*.52
       }
     }
     if(!r.dash&&e.state!=='attack'&&dist(e,r)<e.rad+3){
       r.x+=cos(to)*1.6;r.y+=sin(to)*1.6;limit(r)
     }
     limit(e,b?18:0,r)
   }
   const cursed=r.tower&&r.room!==5?r.rule==='curse':r.loadout.area===2;
   if(cursed&&r.enemies.some(e=>e.hp>0)){
     // Les sceaux du roi se forment sous les pas du joueur, sans le poursuivre.
     r.hex-=dt;
     if(r.hex<=0){r.hex=r.room===5?4.7:7.8;r.sigil.push({x:r.x,y:r.y,ttl:1.55});say('wind',r,'toad')}
     for(const g of r.sigil){
       g.ttl-=dt;
       if(g.ttl<=0){if(dist(g,r)<=29)hurt(r.tower?max(1,round(10*Tower.plan(r.tower).damage)):10);say('slam',g)}
     }
     r.sigil=r.sigil.filter(g=>g.ttl>0)
   }else r.sigil=[];
   for(let p of r.bullets){
     p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
     if(dist(p,r)<12){
       const dmg=7+r.loadout.area;
       hurt(r.tower?max(1,round(dmg*Tower.plan(r.tower).damage)):dmg,r.enemies.find(e=>e.id===p.owner));p.life=0
     }
   }
   r.bullets=r.bullets.filter(p=>p.life>0&&World.contains(p));
   for(let w of r.rings){
     w.rad+=dt*w.speed;
     if(!w.done&&w.rad>0&&abs(dist(w,r)-w.rad)<6&&(w.gap===null||arc(w.gap,angle(w,r))>.6)){w.done=true;hurt(w.dmg,r.enemies.find(e=>e.id===w.owner))}
   }
   r.rings=r.rings.filter(w=>w.rad<w.limit);
   let count=r.enemies.length;r.enemies=r.enemies.filter(e=>e.hp>0);
   if(!r.hp){r.stage='lost';say('stage',r,'lost');return}
   if(count&&!r.enemies.length){
     r.bullets=[];r.rings=[];if(ranged)r.stars=[];
     if(r.eclipse&&!r.sunset){sunset(r);say('sunset',r)}
     else if(r.wave<r.queue.length)r.delay=r.belfry?1.05:.70;
     else if(r.tower||r.belfry||r.eclipse||r.runeTrial||r.hunt!==undefined)liberated();
     else if(r.room===5)r.delay=.16;
     else {liberated();next()}
   }
 }
 // Aucun profil de campagne ne peut reprendre un étage, et réciproquement.
 // On reconstitue la distribution de ses vagues et de ses cristaux à partir
 // du numéro d’étage, sans faire avancer le générateur du combat.
 function validFloor(r,ref){
   if(r.stage!=='combat'||r.room!==ref.room||r.rule!==ref.rule||r.seed!==ref.seed||
     r.rank!==4||r.route!=='calm'||r.travel||r.relic||r.reroll||r.found||r.earned||
     r.cards.length||r.previous.length||r.guide!==undefined||r.contracts!==undefined||
     r.ground!==undefined||r.finds!==undefined||r.initialGear!==undefined||
     !Number.isInteger(r.hp)||!Number.isSafeInteger(r.perfects)||r.perfects<0||
     r.time<0||r.time!==r.age||r.rng!==(r.rng>>>0)||r.queue.length!==ref.queue.length||
     r.queue.some((s,i)=>s!==ref.queue[i])||!Number.isInteger(r.wave)||r.wave<0||r.wave>r.queue.length)return false;
   const kit=ref.loadout;
   if(Object.keys(r.loadout).length!==Object.keys(kit).length||
      !Object.keys(kit).every(k=>k==='gear'||kit[k]===r.loadout[k])||
      JSON.stringify(kit.gear)!==JSON.stringify(r.loadout.gear))return false;
   const spawned=r.queue.slice(0,r.wave).join(''),center=World.goal(r);
   if(r.uid!==spawned.length||r.kills!==r.uid-r.enemies.length||dist(r,center)>RADIUS||
      r.completed!==(r.wave===r.queue.length&&!r.enemies.length)||
      r.completed&&(r.clearing<0||r.clearing>.38||r.crystals.some(q=>!q.burst)))return false;
   const live=new Set(),plan=Tower.plan(r.tower);
   for(const e of r.enemies){
     if(!r.wave||!e||!Number.isInteger(e.id)||live.has(e.id)||e.id>r.uid||
        e.id<=r.uid-r.queue[r.wave-1].length||e.type!==enemyType[spawned[e.id-1]]||
        !Number.isInteger(e.hp)||e.hp<=0||e.hp>e.max||dist(e,center)>RADIUS)return false;
     const stats=attributes(e.type,plan.area,plan);
     if(!Object.keys(stats).every(k=>stats[k]===e[k]))return false;
     live.add(e.id)
   }
   const drops={loadout:kit,seed:r.seed,crystals:[]};
   for(let id=1;id<=r.uid;id++)if(!live.has(id))Shards.drop(drops,{id,type:enemyType[spawned[id-1]],x:0,y:0});
   const values=new Map(drops.crystals.map(q=>[q.id,q.value]));
   return r.crystals.every(q=>q.value===values.get(q.id))&&
     r.collected+r.crystals.reduce((sum,q)=>sum+q.value,0)===drops.crystals.reduce((sum,q)=>sum+q.value,0)
 }
 function valid(r,tower=false){
   if(!r||typeof r!=='object'||r.practice||r.belfry!==undefined||r.eclipse!==undefined||r.sunset!==undefined||r.runeTrial||r.testForge||r.fitting||r.hunt!==undefined)return false;
   if(tower===true){
     if(!Number.isSafeInteger(r.tower)||r.tower<1||!RPG.isHero(r.loadout?.hero))return false
   }else{
     if(r.tower!==undefined||r.rule!==undefined)return false;
     migrate(r)
   }
   if(!Shards.valid(r)||!World.contains(r)||typeof r.travel!=='boolean'||!Number.isInteger(r.found)||r.found<0||r.found>63)return false;
   if(r.travel&&(r.room===1||r.stage!=='combat'||r.completed||r.wave||r.enemies?.length))return false;
   if(!RPG.valid(r.loadout)||(r.rank<4&&r.loadout.skill==="nova")||!Array.isArray(r.sigil)||r.sigil.length>4||!r.sigil.every(g=>g&&[g.x,g.y,g.ttl].every(Number.isFinite)))return false;
   if(r.loadout.hero===1){
     if(!Number.isFinite(r.guard)||!Number.isFinite(r.guardCd)||
       r.guard<0||r.guard>GUARD||r.guardCd<r.guard||r.guardCd>GUARD_CD)return false
   }else if(r.guard!==undefined||r.guardCd!==undefined)return false;
   const fromRun=g=>Loot.ordinal(g[0])>(r.loadout.lootBase??0);
   if(r.initialGear!==undefined&&(r.initialGear?.length!==r.loadout.gear.length||!RPG.valid({...r.loadout,gear:r.initialGear})||r.initialGear.some(fromRun)))return false;
   if(r.loadout.gear.some(fromRun)&&!Array.isArray(r.finds))return false;
   if(r.finds!==undefined||r.ground!==undefined){
     const finds=r.finds===undefined?[]:r.finds,ground=r.ground===undefined?[]:r.ground;
     if(!Array.isArray(finds)||!Array.isArray(ground)||finds.length+ground.length>128||
        finds.length+ground.length>r.kills||r.loadout.gear.some(g=>fromRun(g)&&!finds.some(o=>o?.id===g[0])))return false;
     const seen=new Set(),base=r.loadout.lootBase??0;
     for(const q of ground){
       if(!Shards.validMotion(q)||(q.flight===-1&&q.burst&&q.age>=.34))return false
     }
     for(const o of [...finds,...ground.map(q=>q.item)]){
       if(!Loot.valid(o)||o.level!==0||o.locked)return false;
       const n=Loot.ordinal(o.id)-base;
       if(n<1||n>r.uid||seen.has(n)||!Array.isArray(r.enemies)||r.enemies.some(e=>e?.id===n))return false;
       seen.add(n);
       const g=r.loadout.gear.find(g=>g[0]===o.id);
       if(g&&(!r.initialGear||g[2].kind!==o.kind||g[2].name!==o.name||g[2].tier!==o.tier||g[1]!==0||
           JSON.stringify(g[2].mods)!==JSON.stringify(o.mods)))return false
     }
   }
   if(!Number.isInteger(r.room)||r.room<1||r.room>5||!['combat','power','route'].includes(r.stage))return false;
   if(!r.tower&&!Contracts.valid(r))return false;
   const ref=r.tower?floor(r.tower,r.loadout.hero):start(1);
   r.stats=r.tower?ref.stats:RPG.stats(r.loadout);
   const fields=(o,keys)=>o&&keys.split(' ').every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<1e8);
   const item=k=>Number.isInteger(k)&&k>=0&&k<powers.length;
   // Une pièce peut être remplacée après le tir. Garder la portée
   // mémorisée par les Échos et étoiles jusqu'à leur dernier impact.
   const maxReach=r.initialGear?Loot.runes.reach.cap:r.stats.reach||0;
   const validRange=o=>{
     const span=starRange(o.combo,r.powers.includes(4));
     return [STAR_RANGE,span].some(v=>{
       const bonus=round(100*(o.range/v-1));
       return bonus>=0&&bonus<=maxReach&&o.range===reach(v,{reach:bonus})
     })
   };
   const hit=o=>fields(o,'dir time dmg range combo')&&[1,2,3].includes(o.combo)&&
     (r.loadout.hero!==2||validRange(o)&&o.dmg===starPower(o.combo,r.rank));
   if(!['queue','cards','previous','powers','enemies','rings','bullets','echoes'].every(k=>Array.isArray(r[k])&&r[k].length<40))return false;
   if(!Arcana.valid(r))return false;
   if(!Object.keys(ref).every(k=>typeof r[k]===typeof ref[k]&&(typeof ref[k]!=='number'||Number.isFinite(r[k]))))return false;
   if(r.loadout.hero===2){
     // Une étoile à 35 % peut déjà être en vol quand le joueur choisit
     // Double spectral sur le trajet. Seuls les prochains tirs passeront à 55 %.
     const multipliers=[1,.7],repeat=repeatPower(r);
     if(repeat)multipliers.push(.35);
     if(repeat>.35)multipliers.push(repeat);
     const validStar=p=>fields(p,'x y ox oy dir remaining combo mul cast')&&World.contains(p)&&World.contains({x:p.ox,y:p.oy})&&
       [1,2,3].includes(p.combo)&&typeof p.wing==='boolean'&&(!p.wing||p.combo===3)&&
       p.remaining>0&&p.remaining<=starRange(p.combo,r.powers.includes(4),{reach:maxReach})&&p.cast>=0&&p.cast<=r.time&&
       (p.kind==='hit'&&p.mul===1||p.kind==='echo'&&multipliers.some(n=>p.mul===n*(r.relic?1.15:1)))&&
       Array.isArray(p.skip)&&p.skip.length<=2&&p.skip.every(n=>Number.isSafeInteger(n)&&n>0&&n<=r.uid);
     if(!Array.isArray(r.stars)||r.stars.length>24||!r.stars.every(validStar))return false
   }else if(r.stars!==undefined)return false;
   if(r.guide!==undefined){
     if(!Number.isSafeInteger(r.guide))return false;
     if(r.guide===6){if(!Contracts.anchor(r))return false}
     else if(r.guide>=Loot.FIRST){if(!Loot.target(r,r.guide))return false}
     else if(!r.travel||r.guide< -1||r.guide>5||(r.guide>=0&&r.found&(1<<r.guide)))return false
   }
   if(r.stage!=='combat'&&!r.completed)return false;
   if(r.stage==='power'&&(![2,4].includes(r.room)||new Set(r.cards).size!==3||r.cards.length!==3))return false;
   if(r.stage==='route'&&(r.room!==2||r.powers.length!==1))return false;
   if(!['','calm','storm'].includes(r.route)||r.room>=3&&!r.route&&!(r.room===3&&r.travel))return false;
   if(r.stage==='combat'&&r.cards.length&&(!r.travel||![3,5].includes(r.room)||r.cards.length!==3||
     new Set(r.cards).size!==3||r.cards.some(id=>r.powers.includes(id))||r.powers.length!==(r.room===3?0:1)))return false;
   if(r.completed&&(r.enemies.length||r.wave!==r.queue.length))return false;
   const validAstral=e=>{
     if(!stellar(e.kind))return true;
     if(r.loadout.area!==4||r.room!==5||e.type!=='boss'||e.kx||e.ky)return false;
     if(e.kind==='starfall'&&![6,8].includes(e.spokes))return false;
     // Un changement de phase ou un étourdissement interrompt la figure.
     if(e.state!=='wind'&&e.state!=='attack')return true;
     const duration=e.state==='wind'?astralWind(r.phase):.32;
     return e.timer>0&&e.timer<=duration&&e.total===duration&&
       (e.kind==='orbit'||e.spokes===(r.phase===1?6:8))
   };
   // Le tombeau appartient uniquement à sa vague. Un second chargement
   // pendant la sonnerie ne peut ni dupliquer le mort ni oublier la cible.
   const group=r.queue[r.wave-1];
   const validNewFoes=()=>{
     if(r.grave===undefined&&!r.enemies.some(e=>herald(e)||e.raised!==undefined||e.raisedOnce!==undefined||
       ['dive','toll','revive'].includes(e.kind)))return true;
     if(r.travel||r.tower||r.completed||typeof group!=='string')return false;
     const bells=r.enemies.filter(e=>e.type==='ringer');
     if(bells.length>1||r.enemies.filter(e=>e.type==='gargoyle').length>1)return false;
     if(r.grave!==undefined&&(!fields(r.grave,'x y')||!World.contains(r.grave)||!bells.length||bells[0].raisedOnce))return false;
     const raised=r.enemies.filter(e=>e.raised);
     if(raised.length>1||raised.length&&(!group.includes('s')||bells.length&&!bells[0].raisedOnce))return false;
     return r.enemies.every(e=>{
       if(e.raised!==undefined&&(e.raised!==true||e.type!=='crab'||e.max!==round(health('crab',r.loadout.area)/2)))return false;
       if(e.raisedOnce!==undefined&&(e.raisedOnce!==true||e.type!=='ringer'))return false;
       if(!herald(e))return !['revive','toll','dive'].includes(e.kind);
       const flyer=e.type==='gargoyle';
       if(!group.includes(flyer?'g':'s')||!World.contains(e)||e.hp<=0||e.hp>e.max||
          e.max!==health(e.type,r.loadout.area))return false;
       if(!e.kind)return e.state==='walk';
       if(flyer?e.kind!=='dive':!['revive','toll'].includes(e.kind))return false;
       if(e.state!=='wind')return true;
       const raise=e.kind==='revive',duration=raise?1.8:foes[e.type][4];
       return fields(e,'tx ty')&&World.contains({x:e.tx,y:e.ty})&&e.total===duration&&e.timer>0&&e.timer<=duration&&
         (!raise||!!r.grave&&r.grave.x===e.tx&&r.grave.y===e.ty)
     })
   };
   const ok=(r.tower?validFloor(r,ref):matchesQueue(r)||matchesQueue(r,'prior')||matchesQueue(r,'legacy'))&&validNewFoes()&&
     Number.isInteger(r.wave)&&r.wave>=0&&r.wave<=r.queue.length&&
     [0,1,2,3,4].includes(r.rank)&&[1,2].includes(r.phase)&&r.maxHP===(r.rank?110:100)+r.stats.hp&&
     r.hp>0&&r.hp<=r.maxHP&&(r.tower||r.earned===20*(r.room-(r.completed?0:1)))&&r.cards.every(item)&&
     r.powers.length<=2&&new Set(r.powers).size===r.powers.length&&r.powers.every(item)&&
     (r.last===null?r.atk<=0:hit(r.last))&&(!r.dash||Number.isFinite(r.dashDir))&&
     r.enemies.every(e=>fields(e,'x y id dir hp max kx ky mark pair gate hit timer total delay cycle speed rad dmg born')&&
       Object.hasOwn(foes,e.type)&&['walk','wind','attack','rest','stun'].includes(e.state)&&
       validAstral(e)&&(e.kind!=='slam'||fields(e,'tx ty'))&&
       (e.kind!=='chains'||r.loadout.area===3&&e.type==='boss'&&fields(e,'tx ty')&&
         typeof e.vertical==='boolean'&&[3,5].includes(e.laneCount)))&&
     r.rings.every(e=>fields(e,'x y rad limit speed dmg')&&(e.gap===null||Number.isFinite(e.gap)))&&
     r.bullets.every(e=>fields(e,'x y vx vy life'))&&r.echoes.every(e=>fields(e,'x y age played')&&hit(e))
   if(ok&&r.stage!=='combat')depart(r);
   return ok
 }
 return {start,practice,sparring,runeTrial,hunt,belfry,eclipse,DIVE,floor,starAim,starRange,starRadius,swingArc,energy,chains,astral,migrate,health,cooldown,pending,choose,step,name,powers,valid,DT,GUARD,GUARD_CD,RADIUS,clamp,dist,angle,arc}
})();
