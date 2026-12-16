/* Comparaison en lecture seule. La forge, la collection et les tirages
   passent par les mêmes calculs que le combat. */
const Compare=(()=>{
 const fields=[
   ['attack','Dégâts de lame','%'],
   ['hp','Vie maximale','PV'],
   ['spell','Dégâts du sort','%'],
   ['echo','Force des Échos','%'],
   ['speed','Durée de frappe','%'],
   ['cd','Recharge du sort','s'],
   ['dash','Recharge esquive','s'],
   ['heal','Soin / 5 ennemis','PV'],
   ['armor','Dégâts bloqués',''],
   ['leech','Soin au 3ᵉ coup',''],
   ...Object.entries(Loot.runes).map(([key,{name,unit}])=>[key,name,unit]),
   ...Loot.elements.flatMap(key=>{
     const name=Loot.elementNames[key].toLowerCase();
     return [[key,key==='water'?'Dégâts d’eau':'Dégâts de '+name,'%'],
       [Loot.resistKey(key),'Résist. '+name,'%']]
   })
 ];
 const mageLabels={attack:'Dégâts de tir',speed:'Durée du tir'};
 const shorter=key=>key==='speed'||key==='cd'||key==='dash'||key==='cost';
 const bare={level:1,gear:RPG.slots.map(()=>[-1,0])};
 const base=RPG.stats(bare);

 // Pour comparer un retour à un emplacement initialement vide, fournir
 // {id:-1,slot:0}, {id:-1,slot:1} ou {id:-1,slot:2}.
 function replace(loadout,item,slot){
   slot??=RPG.slotFor(item,loadout.gear.map(g=>g[0]));
   const next=[item.id,item.level??0];
   if(RPG.generated(item))next.push(item);
   return {...loadout,gear:loadout.gear.map((g,i)=>i===slot?next:g)}
 }
 function totals(loadout,rank,powers){
   const stats=RPG.stats(loadout);
   // Les puissances et la durée des frappes sont exprimées en pourcentage
   // de leur base. Les temps de recharge sont les durées complètes en combat.
   return {...stats,hp:stats.hp+(rank?110:100),speed:stats.speed*100,echo:stats.echo*100,
     critDmg:150+(stats.critDmg??0),cost:100-(stats.cost??0),
     cd:Voyage.cooldown({loadout,stats,powers})}
 }
 function rows(loadout,item,rank=0,powers=[],slot){
   if(!item||item.id<0&&!RPG.slots[item.slot])return [];
   const current=totals(loadout,rank,powers),next=totals(replace(loadout,item,slot),rank,powers);
   const result=[];
   for(const [key,label,unit] of fields){
     // Un héros sans affixe de cet élément part de zéro.
     const a=current[key]??0,b=next[key]??0;
     if(a===b)continue;
     if(key==='leech'){
       result.push({key,label,before:a?'Oui':'Non',after:b?'Oui':'Non',delta:b?'Acquis':'Perdu',good:b});
       continue
     }
     // Soustraire les nombres affichés. Si le cumul de trois réductions
     // masque un écart au centième de seconde, passer aux millisecondes.
     let scale=unit==='s'?100:key==='speed'?10:1;
     let x=Math.round(a*scale+1e-8),y=Math.round(b*scale+1e-8),suffix=unit?' '+unit:'';
     if(x===y&&unit==='s'){
       x=Math.round(a*1000);y=Math.round(b*1000);scale=1;suffix=' ms'
     }
     if(x===y)continue;
     const number=n=>String(n/scale).replace('.',',');
     const diff=unit==='%'?(Math.abs(y-x)<2*scale?' pt':' pts'):suffix;
     result.push({key,label:loadout.hero===2&&mageLabels[key]||label,before:number(x)+suffix,after:number(y)+suffix,
       delta:(y>x?'+':'−')+number(Math.abs(y-x))+diff,good:shorter(key)?y<x:y>x})
   }
   return result
 }

 // Sur la pièce seule, exprimer les réductions en % de la durée de base.
 // Additionner les bonus de forge aux effets de même nature.
 function effectMap(item,hero){
   if(!item||item.id<0)return {};
   const stats=RPG.stats(replace(bare,item)),list={};
   const names={attack:'% lame',hp:'PV max.',spell:'% sort',echo:'% Échos',speed:'% durée de frappe',
     cd:'% recharge du sort',dash:'% recharge esquive',heal:'PV / 5 ennemis',armor:'dégâts reçus par coup'};
   if(hero===2){names.attack='% tir';names.speed='% durée du tir'}
   for(const [key] of fields){
     if(key==='leech'){
       if(stats.leech)list[key]='+2 PV au 3ᵉ coup (délai 2 s)';
       continue
     }
     if(Loot.elementKey(key)||Object.hasOwn(Loot.runes,key)){
       if(stats[key])list[key]=Loot.describe(key,stats[key],hero);
       continue
     }
     let amount=stats[key]-base[key];
     if(shorter(key))amount=amount/base[key]*100;
     if(key==='echo')amount*=100;
     if(key==='armor')amount=-amount;
     const value=Math.round(amount);
     if(value)list[key]=(value>0?'+':'−')+Math.abs(value)+' '+names[key];
   }
   return list
 }
 const effects=(item,hero)=>Object.values(effectMap(item,hero));
 function pairedEffects(a,b,hero,format=(key,before,after)=>[before,after]){
   const left=effectMap(a,hero),right=effectMap(b,hero);
   return fields.filter(([key])=>left[key]||right[key]).map(([key])=>format(key,left[key],right[key]))
 }
 return {rows,effects,pairedEffects,replace}
})();
