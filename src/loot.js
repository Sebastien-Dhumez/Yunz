/* Le butin dépend de la graine et de l’adversaire. Aucune lecture des
   générateurs réservés aux combats, aux cartes ou aux cristaux. */
const Loot=(()=>{
 const CAP=180;
 const tiers=['Normal','Magique','Rare','Légendaire','Mythique'];
 const colors=['#d7dfea','#6bbdff','#ffe16c','#ff954b','#ff78e6'];
 // Les indices de nom restent stables pour les sauvegardes et les icônes.
 const names=[
   ['Lame de brume','Rapière du deuil','Sabre des ombres','Épée de minuit','Flamberge solaire','Dague du guet','Glaive de givre','Croc du couchant'],
   ['Cotte de veillée','Cuirasse de fer','Cape des voiles','Plastron d’ivoire','Robe du chœur','Harnois du roi','Manteau de suie','Égide de l’aube'],
   ['Sceau des âmes','Œil de jais','Lune captive','Larme des saints','Clé du tombeau','Croix de nacre','Rose des cendres','Étoile de Vesper']
 ];
 const title=o=>names[o.id%3][o.name];
 const salvage=o=>[4,8,14,24,40][o.tier]+5*o.level;
 // La première propriété est tirée parmi les trois spécialités de la pièce.
 // Les suivantes sont tirées sans remise dans toute la ligne.
 const pools=[
   ['attack','speed','echo','spell','dash','cd','hp'],
   ['hp','heal','dash','echo','cd','spell','speed'],
   ['spell','echo','cd','hp','heal','dash','attack']
 ];
 // Une tranche par rareté. La borne supérieure est exclue et devient
 // le minimum de la rareté suivante, y compris au moment d’un import.
 const bands={
   attack:[3,6,9,13,17,23], hp:[5,9,14,20,27,36], speed:[1,3,5,7,9,12],
   spell:[4,8,12,17,22,28], echo:[5,10,15,21,28,36], heal:[1,3,5,7,9,11],
   dash:[2,4,6,9,12,16], cd:[2,4,6,9,12,16]
 };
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
 const describe=(key,value)=>effects[key](value);
 function valid(o){
   if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==6||
     !Number.isSafeInteger(o.id)||o.id<15||!Number.isInteger(o.tier)||o.tier<0||o.tier>=tiers.length||
     !Number.isInteger(o.name)||o.name<0||o.name>=names[o.id%3].length||
     !Number.isInteger(o.level)||o.level<0||o.level>3||typeof o.locked!=='boolean'||
     !Array.isArray(o.mods)||o.mods.length!==o.tier+1)return false;
   const pool=pools[o.id%3],seen=new Set();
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
 const guardian={chance:100,limits:[0,0,70,95,100]};
 function odds(tier){
   return [ordinary,knight,guardian].map(({limits})=>limits[tier]-(limits[tier-1]??0))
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
   const table=e.type==='boss'?guardian:e.type==='king'?knight:ordinary;
   const first=r.kills===6&&!r.finds?.length;
   if(draw(100)>=table.chance&&!first)return null;
   const chance=draw(100),tier=table.limits.findIndex(limit=>chance<limit);
   const slot=draw(3),name=draw(names[slot].length),pool=pools[slot].slice(),mods=[];
   for(let i=0;i<=tier;i++){
     const [key]=pool.splice(draw(i?pool.length:3),1),b=bands[key];
     mods.push([key,b[tier]+draw(b[tier+1]-b[tier])])
   }
   const id=15+3*((r.loadout.lootBase??0)+e.id)+slot;
   return {id,tier,name,mods,level:0,locked:false}
 }
 // Exemples du grimoire avec un même effet à chaque palier.
 function sample(tier){
   return roll({seed:[46,76,82,117,1021][tier],kills:6,loadout:{area:0}},{id:6,type:'crab'})
 }
 // Les durées se multiplient. Chaque réduction garde son effet et aucune
 // combinaison ne peut supprimer entièrement une recharge.
 function apply(stats,gear){
   for(const [id,,piece] of gear){
     if(!piece)continue;
     if(id%3===0)stats.blade=colors[piece.tier];
     for(const [key,v] of piece.mods){
       if(key==='speed'||key==='cd'||key==='dash')stats[key]*=1-v/100;
       else if(key==='echo')stats.echo+=v/100;
       else stats[key]+=v
     }
   }
   return stats
 }
 return {CAP,tiers,colors,title,describe,valid,roll,sample,apply,salvage,odds}
})();
