/* Le butin dépend de la graine et de l’adversaire. Aucune lecture des
   générateurs réservés aux combats, aux cartes ou aux cristaux. */
const Loot=(()=>{
 // Le premier monstre porte le numéro 1. Ne pas déplacer les identifiants
 // de la réserve quand la collection du sanctuaire s’agrandit.
 const CAP=180,FIRST=18;
 // Trois numéros par monstre comme auparavant. Le type additionnel,
 // quand il existe, est porté par la pièce, jamais déduit du rang du héros.
 const kind=o=>o.kind??o.id%3;
 const fits=(o,slot)=>kind(o)===(slot===6?5:slot);
 const ordinal=id=>Math.floor((id-FIRST)/3)+1;
 const tiers=['Normal','Magique','Rare','Légendaire','Mythique'];
 const colors=['#d7dfea','#6bbdff','#ffe16c','#ff954b','#ff78e6'];
 // Les indices de nom restent stables pour les sauvegardes et les icônes.
 const names=[
   ['Lame de brume','Rapière du deuil','Sabre des ombres','Épée de minuit','Flamberge solaire','Dague du guet','Glaive de givre','Croc du couchant'],
   ['Cotte de veillée','Cuirasse de fer','Cape des voiles','Plastron d’ivoire','Robe du chœur','Harnois du roi','Manteau de suie','Égide de l’aube'],
   ['Sceau des âmes','Œil de jais','Lune captive','Larme des saints','Clé du tombeau','Croix de nacre','Rose des cendres','Étoile de Vesper'],
   ['Heaume de veille','Couronne des cendres','Bassinet du guet','Diadème lunaire','Casque du corbeau','Visière d’ivoire','Cimier solaire','Heaume du crépuscule'],
   ['Bottes de veille','Grèves du roi','Bottines des ombres','Solerets d’ivoire','Pas du corbeau','Bottes de braise','Grèves de givre','Bottes du zénith'],
   ['Jonc de veille','Anneau du deuil','Chevalière du roi','Alliance de lune','Œil des cendres','Griffe de corbeau','Bague de givre','Anneau du zénith']
 ];
 const title=o=>names[kind(o)][o.name];
 const salvage=o=>[4,8,14,24,40][o.tier]+5*o.level;
 // Les anciennes clés restent valables sur leurs emplacements respectifs.
 const classics=[
   ['attack','speed','echo','spell','dash','cd','hp'],
   ['hp','heal','dash','echo','cd','spell','speed'],
   ['spell','echo','cd','hp','heal','dash','attack'],
   ['hp','heal','cd','attack','spell','echo','dash'],
   ['dash','speed','hp','heal','echo','cd','attack'],
   ['echo','spell','attack','speed','hp','dash','cd']
 ];
 const elements=['fire','water','earth','wind','lightning'];
 const elementNames={fire:'Feu',water:'Eau',earth:'Terre',wind:'Vent',lightning:'Foudre'};
 const elementColors={fire:'#ff976a',water:'#74d7ff',earth:'#efbc85',wind:'#79eecb',lightning:'#d6afff'};
 const resistKey=k=>'res'+k[0].toUpperCase()+k.slice(1);
 const defences=elements.map(resistKey);
 const elementKey=k=>elements.includes(k)?k:elements[defences.indexOf(k)]??null;
 const pools=classics.map(keys=>keys.concat(elements,defences));
 // Attaques des ennemis, puis vulnérabilité commune à tout le secteur.
 const affinities=[
   {attack:'earth',weak:'wind'},{attack:'water',weak:'lightning'},{attack:'wind',weak:'fire'},
   {attack:'fire',weak:'water'},{attack:'lightning',weak:'earth'}
 ];
 const affinity=area=>affinities[area]??affinities[0];
 const contribution=(stats,k,weak)=>(stats[k]||0)*(k===weak?1.5:1);
 function dominant(stats,area){
   const {weak}=affinity(area);
   let best=null,high=0;
   for(const k of elements){
     const n=contribution(stats,k,weak);
     if(n>high){best=k;high=n}
   }
   return best
 }
 function bonus(stats,area){
   const {weak}=affinity(area);
   let sum=0;
   for(const k of elements)sum+=contribution(stats,k,weak);
   return sum
 }
 function protect(stats,area,hit){
   const resistance=stats[resistKey(affinity(area).attack)]||0;
   return Math.max(1,Math.round(hit*(100-resistance)/100))
 }
 // Une tranche par rareté. La borne supérieure est exclue et devient
 // le minimum de la rareté suivante, y compris au moment d’un import.
 const bands={
   attack:[3,6,9,13,17,23], hp:[5,9,14,20,27,36], speed:[1,3,5,7,9,12],
   spell:[4,8,12,17,22,28], echo:[5,10,15,21,28,36], heal:[1,3,5,7,9,11],
   dash:[2,4,6,9,12,16], cd:[2,4,6,9,12,16]
 };
 for(const k of elements){
   bands[k]=[4,7,10,14,18,23];
   bands[resistKey(k)]=[6,9,13,17,21,26]
 }
 const effects={
   attack:v=>'+'+v+' % de dégâts de lame',
   hp:v=>'+'+v+' PV maximum',
   speed:v=>'−'+v+' % de durée des frappes',
   spell:v=>'+'+v+' % de dégâts du sort',
   echo:v=>'+'+v+' % de dégâts des Échos',
   heal:v=>'+'+v+' PV tous les 5 ennemis',
   dash:v=>'−'+v+' % de recharge de l’esquive',
   cd:v=>'−'+v+' % de recharge du sort'
 };
 const damageNames=['de feu','d’eau','de terre','de vent','de foudre'];
 const resistanceNames=['au feu','à l’eau','à la terre','au vent','à la foudre'];
 elements.forEach((k,i)=>{
   effects[k]=v=>'+'+v+' % de dégâts '+damageNames[i];
   effects[resistKey(k)]=v=>'+'+v+' % de résistance '+resistanceNames[i]
 });
 function describe(key,value,hero){
   if(hero===2&&key==='attack')return '+'+value+' % de dégâts de tir';
   if(hero===2&&key==='speed')return '−'+value+' % de durée des tirs';
   return effects[key](value)
 }
 function valid(o){
   if(!o||typeof o!=='object'||Array.isArray(o))return false;
   const extra=Object.hasOwn(o,'kind');
   if(Object.keys(o).length!==(extra?7:6)||
     extra&&(![3,4,5].includes(o.kind)||o.kind%3!==o.id%3)||
     !Number.isSafeInteger(o.id)||o.id<FIRST||!Number.isInteger(o.tier)||o.tier<0||o.tier>=tiers.length||
     !Number.isInteger(o.name)||o.name<0||o.name>=names[kind(o)].length||
     !Number.isInteger(o.level)||o.level<0||o.level>3||typeof o.locked!=='boolean'||
     !Array.isArray(o.mods)||o.mods.length!==o.tier+1)return false;
   const pool=pools[kind(o)],seen=new Set();
   for(const mod of o.mods){
     if(!Array.isArray(mod)||mod.length!==2)return false;
     const [key,v]=mod;
     if(!pool.includes(key)||seen.has(key)||!Number.isInteger(v)||
       v<bands[key][o.tier]||v>=bands[key][o.tier+1])return false;
     seen.add(key)
   }
   return true
 }
 // Les seuils cumulés de rareté sont en pourcentage, après le jet de chute.
 const ordinary={chance:5,limits:[50,80,95,99,100]};
 const knight={chance:15,limits:[30,65,90,98,100]};
 const guardianTable={chance:100,limits:[0,0,70,95,100]};
 function odds(tier){
   return [ordinary,knight,guardianTable].map(({limits})=>limits[tier]-(limits[tier-1]??0))
 }
 function roll(r,e){
   if(r.practice)return null;
   let seed=r.seed^Math.imul(e.id,0x632be59b)^Math.imul(r.loadout.area+1,0x85157af5);
   function draw(count){
     seed=(seed+0x6d2b79f5)|0;
     let t=Math.imul(seed^(seed>>>15),1|seed);
     t^=t+Math.imul(t^(t>>>7),61|t);
     return Math.floor(((t^(t>>>14))>>>0)/4294967296*count)
   }
   const table=e.type==='boss'?guardianTable:e.type==='king'?knight:ordinary;
   const first=r.kills===6&&!r.finds?.length&&!r.ground?.length;
   if(draw(100)>=table.chance&&!first)return null;
   const chance=draw(100),tier=table.limits.findIndex(limit=>chance<limit);
   // Les vieux kits des démonstrations reproduisent leurs tirages à l’identique.
   const slot=draw(r.loadout.gear?.length===7?names.length:3),name=draw(names[slot].length),pool=classics[slot].slice(),mods=[];
   for(let i=0;i<=tier;i++){
     const [key]=pool.splice(draw(i?pool.length:3),1),b=bands[key];
     mods.push([key,b[tier]+draw(b[tier+1]-b[tier])])
   }
   // Après les tirages historiques, chaque ligne a 35 % de chances de
   // devenir élémentaire. Le type de pièce favorise l'attaque ou la défense.
   // Deux listes distinctes permettent de cumuler dégâts et résistance
   // d'un même élément, sans tirer deux fois le même bonus.
   const offense=elements.slice(),defense=defences.slice();
   for(let i=0;i<mods.length;i++){
     if(draw(100)>=35)continue;
     const choices=draw(100)<[70,30,50,30,50,70][slot]?offense:defense;
     const [key]=choices.splice(draw(choices.length),1),b=bands[key];
     mods[i]=[key,b[tier]+draw(b[tier+1]-b[tier])]
   }
   const id=FIRST+3*((r.loadout.lootBase??0)+e.id-1)+slot%3;
   return {id,tier,name,mods,level:0,locked:false,...(slot>=3?{kind:slot}:{})}
 }
 // Une pièce reste sur la carte jusqu'à l'arrivée de son vol. Espacer
 // les pièces tombées au même endroit sans avancer le générateur du combat.
 function drop(r,e,item){
   const ground=r.ground??=[],{x,y}=e;
   let dx=0,dy=0;
   for(let i=0;i<8;i++){
     if(!ground.some(q=>q.flight<0&&Math.hypot(x+dx-q.ox-q.dx,y+dy-q.oy-q.dy)<26))break;
     const a=(i+e.id)*Math.PI/4;
     dx=32*Math.cos(a);dy=32*Math.sin(a)
   }
   const q={item,x,y,ox:x,oy:y,dx,dy,z:13,age:0,spin:e.id%2?1:-1,flight:-1,duration:0,
     burst:Math.hypot(x-r.x,y-r.y)<=Shards.radius(r)};
   ground.push(q);
   return q
 }
 function step(r,dt,say){
   if(!r.ground?.length)return;
   const reach=Shards.radius(r);
   let keep=0;
   for(const q of r.ground){
     // Une esquive peut traverser le rayon avant la fin du rebond.
     if(q.flight<0&&q.age<.34&&Math.hypot(r.x-q.x,r.y-q.y)<=reach)q.burst=true;
     const arrived=Shards.move(r,q,dt,reach);
     if(r.guide===q.item.id&&(q.flight>=0||q.burst))delete r.guide;
     if(arrived){
       (r.finds??=[]).push(q.item);
       say('gear',r,q.item)
     }else r.ground[keep++]=q
   }
   r.ground.length=keep
 }
 function guardian(r){
   if(!r.completed||r.room!==5)return;
   const n=r.uid+(r.loadout.lootBase??0);
   return r.ground?.find(q=>ordinal(q.item.id)===n)
 }
 const waiting=q=>q&&q.flight<0&&!q.burst;
 function target(r,id){
   if(r.travel)return r.ground?.find(q=>q.item.id===id&&waiting(q));
   const q=guardian(r);
   if(waiting(q)&&q.item.id===id)return q
 }
 // Exemples du grimoire avec un même effet à chaque palier.
 function sample(tier){
   return roll({seed:[4,76,82,117,1021][tier],kills:6,loadout:{area:0}},{id:6,type:'crab'})
 }
 // Les durées se multiplient. Chaque réduction garde son effet et aucune
 // combinaison ne peut supprimer entièrement une recharge.
 function apply(stats,gear){
   for(const [id,,piece] of gear){
     if(!piece)continue;
     if(kind(piece)===0)stats.blade=colors[piece.tier];
     for(const [key,v] of piece.mods){
       if(key==='speed'||key==='cd'||key==='dash')stats[key]*=1-v/100;
       else if(key==='echo')stats.echo+=v/100;
       else stats[key]=(stats[key]??0)+v
     }
   }
   for(const k of defences)if(stats[k]>75)stats[k]=75;
   return stats
 }
 const pool=slot=>pools[slot].slice();
 const range=(key,tier)=>[bands[key][tier],bands[key][tier+1]-1];
 return {kind,fits,elements,resistKey,elementKey,elementNames,elementColors,affinity,bonus,protect,dominant,contribution,
   CAP,FIRST,ordinal,tiers,colors,title,describe,valid,roll,drop,step,guardian,waiting,target,sample,apply,salvage,odds,pool,range}
})();
