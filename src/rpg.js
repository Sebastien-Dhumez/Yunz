/* Le sanctuaire. Les identifiants sont stables, même si les noms changent. */
const RPG=(()=>{
 const sectors=[
  {name:'Faubourgs de Vesper',boss:'Le Veilleur',sigil:'shield',rooms:['Cour des corbeaux','Cloître brisé','Crypte des saints','Escalier des damnés','Nef du jugement'],
   lore:'À chaque minuit, le Veilleur raye un nom du registre des vivants. Ce soir, il a choisi celui de Néri.',
   end:'Sous le heaume, aucun visage. Une clé de bronze tombe sur les dalles. Elle ouvre la nécropole.'},
  {name:'Nécropole des voiles',boss:'L’Évêque creux',sigil:'skull',rooms:['Portail des veuves','Allée des gisants','Chapelle de grâce','Degrés du silence','Tombeau du prélat'],
   lore:'Des voix sans corps récitent ton nom. Évite les salves violettes du prélat qui garde les tombeaux.',
   end:'Les murmures s’éteignent. Dans la mitre fendue, Néri trouve le dernier fragment du sceau royal.'},
  {name:'Cathédrale écarlate',boss:'Le Roi des Cendres',sigil:'crown',rooms:['Parvis du bûcher','Galerie des épines','Oratoire des anges','Marches du trône','Trône de cendre'],
   lore:'Le dernier roi de Vesper a lié son âme à la cathédrale. Fuis les sceaux qu’il trace sous tes pas.',
   end:'Le nom de Néri disparaît du registre. L’aube traverse les vitraux de Vesper. Sous les dalles, un marteau frappe trois fois.'},
  {name:'Forges de l’Éclipse',boss:'Le Colosse de fer',sigil:'fire',rooms:['Viaduc des scories','Abbaye du fer','Chapelle de la braise','Hauts fourneaux','Cœur de la forge'],
   lore:'Sous l’abbaye, le Colosse retient le soleil dans ses chaînes. Orin reconnaît le bruit de son ancien atelier.',
   end:'Le dernier maillon cède. Sur les toits de Vesper, la neige fond. Pour la première fois depuis cent ans, les cloches sonnent midi.'}
 ];
 const heroes=['Néri','Orin'];
 const slots=['Arme','Armure','Talisman'], items=[
   ['Lame de veille','Acier trempé','#ffdfb5'],['Cuirasse de novice','Cuir renforcé','#ffdaab'],['Sceau de Néri','Gravure familiale','#e8d1b3'],
   ['Épine de Vesper','+10 % de dégâts de lame','#ffe6ab'],['Cotte du Veilleur','+18 PV','#ffbd5b'],['Œil de corbeau','+25 % aux Échos','#eeab4a'],
   ['Rapière des ombres','+14 % de dégâts et frappes 10 % plus rapides','#cd99ff'],['Manteau funèbre','+20 PV et +5 PV tous les 5 ennemis','#d0a6ff'],['Sablier du prélat','Sort rechargé 20 % plus vite','#d3acfc'],
   ['Reine des épines','+20 % de dégâts et le 3ᵉ coup rend 2 PV toutes les 2 s','#ff7661'],['Égide royale','+30 PV et −2 dégâts reçus par coup','#ff8766'],['Cœur du roi','+35 % aux Échos et esquive rechargée 20 % plus vite','#ff8d72'],
   ['Tranche-soleil','+25 % de dégâts de lame et frappes 10 % plus rapides','#ffdb7a'],['Plastron de braise','+35 PV et +8 PV tous les 5 ennemis','#ff995d'],['Astre captif','+40 % aux Échos et −20 % de recharge du sort','#8ef5ff']
 ];
 const quality=['Commun','Rare','Épique','Légendaire','Mythique'];
 const forgeCosts=[15,35,70];
 const needed=l=>80+(l-1)*35;
 function progression(xp){
   let level=1;
   while(level<20&&xp>=needed(level)){xp-=needed(level);level++}
   return {level,current:xp,next:level===20?0:needed(level)}
 }
 function snapshot(d){
   return{area:d.sector,hero:d.hero??0,magnet:d.magnet??0,level:progression(d.xp).level,skill:d.skill,gear:d.worn.map(id=>[id,d.bag.find(b=>b.id===id)?.level||0])}
 }
 function valid(s){
   return !!s&&isSector(s.area)&&(s.hero===undefined||isHero(s.hero))&&['burst','nova'].includes(s.skill)&&Number.isInteger(s.level)&&s.level>=1&&s.level<=20&&
    Array.isArray(s.gear)&&s.gear.length===3&&s.gear.every((g,i)=>Array.isArray(g)&&g.length===2&&Number.isInteger(g[0])&&
    (g[0]===-1||(g[0]<items.length&&g[0]>=0&&g[0]%3===i))&&[0,1,2,3].includes(g[1]))
 }
 function stats(s){
   const [[w,a],[v,b],[t,c]]=s.gear,l=s.level-1;
   return{blade:items[w]?.[2]||'#fff3cb',attack:100+2*l+a*4+({3:10,6:14,9:20,12:25}[w]||0),
    hp:l*3+b*6+({4:18,7:20,10:30,13:35}[v]||0),spell:100+c*7,speed:(w===6||w===12) ? .9 : 1,leech:w===9,
    heal:v===7?11:v===13?14:6,armor:v===10?2:0,echo:t===5?1.25:t===11?1.35:t===14?1.4:1,cd:(t===8||t===14) ? .8 : 1,dash:t===11?1:1.25}
 }
 const isSector=i=>Number.isInteger(i)&&i>=0&&i<sectors.length;
 const isHero=i=>Number.isInteger(i)&&i>=0&&i<heroes.length;
 function hero(d,i){if(!isHero(i))return false;d.hero=i;return true}
 const unlocked=(d,i)=>isSector(i)&&(i===0||d.stars[i-1]>0);
 function sector(d,i){if(d.run||!unlocked(d,i))return false;d.sector=i;return true}
 const label=o=>items[o.id][0]+(o.level?' +'+o.level:'');
 const upgradeText=(o,n=o.level)=>['+'+(4*n)+' % lame','+'+(6*n)+' PV','+'+(7*n)+' % sort'][o.id%3];
 const salvage=o=>[4,12,22,32,42][Math.floor(o.id/3)]+5*o.level;
 function change(d,action,id){
   const o=d.bag.find(x=>x.id===id);if(!o)return false;
   if(action==='equip')d.worn[id%3]=id;
   else if(action==='lock')o.locked=!o.locked;
   else if(action==='forge'){
     if(o.level>=3||d.shards<forgeCosts[o.level])return false;
     d.shards-=forgeCosts[o.level];o.level++;
   }else if(action==='salvage'){
     if(d.worn.includes(id)||o.locked||id<3)return false;
     d.shards+=salvage(o);d.bag.splice(d.bag.indexOf(o),1)
   }else return false;
   return true
 }
 function finish(d,r){
   if(!r||r.practice||d.run!==r||!['won','lost'].includes(r.stage))return null;
   const win=r.stage==='won',area=r.loadout.area,clears=r.earned/20;
   const xp=2*r.kills+10*clears+(win?30+area*10:0);
   let reward={xp,area,collected:r.collected,treasure:World.bonus(r),prev:progression(d.xp).level,loot:[],extra:0,fresh:false};
   d.xp+=xp;reward.level=progression(d.xp).level;
   const pool=[3,4,5].map(i=>i+area*3);
   const count=Number(clears>=2)+Number(win)+Number(r.route==='storm'&&clears>=3);
   for(let j=0;j<count;j++){
     let missing=pool.filter(id=>!d.bag.some(o=>o.id===id));
     if(!missing.length){reward.extra+=12+area*10;continue}
     let id=missing[((r.seed>>>0)+j*13)%missing.length];
     d.bag.push({id,locked:false,level:0});reward.loot.push(id)
   }
   if(win){
     reward.fresh=d.stars[area]===0;
     d.wins++;d.stars[area]++;
     if(reward.fresh&&area+1<sectors.length)d.sector=area+1
   }
   d.run=null;d.shards+=Shards.total(r)+reward.extra;return reward
 }
 return {sectors,heroes,hero,items,slots,quality,forgeCosts,salvage,progression,stats,snapshot,valid,sector,unlocked,change,label,upgradeText,finish}
})();
