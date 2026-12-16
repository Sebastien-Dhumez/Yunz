/* La forge travaille sur une copie de la pièce. Aucun tirage de butin,
   aucune écriture dans les équipements figés au départ d'une partie. */
const Reforge=(()=>{
 const engrave=[8,14,24,40,65],polish=[5,9,16,26,42];
 const quotes=new WeakMap();
 const copy=o=>({...o,mods:o.mods.map(pair=>pair.slice())});
 function options(item,index){
   if(!Loot.valid(item)||!Number.isInteger(index)||!item.mods[index])return [];
   const {mods,tier}=item,[old,v]=mods[index],result=[];
   const max=Loot.range(old,tier)[1];
   if(v<max)result.push({key:old,value:max,cost:polish[tier],polish:true});
   for(const key of Loot.pool(Loot.kind(item))){
     if(mods.some(([k])=>k===key))continue;
     const [lo,hi]=Loot.range(key,tier);
     result.push({key,value:Math.floor((lo+hi)/2),cost:engrave[tier],polish:false})
   }
   return result
 }
 const context=(d,item)=>JSON.stringify([item,d.rank,d.xp,RPG.snapshot(d)]);
 function preview(d,item,index,key){
   const option=options(item,index).find(o=>o.key===key);
   if(!option)return null;
   const before=copy(item),after=copy(item);
   after.mods[index]=[key,option.value];
   const rows=Compare.rows(Compare.replace(RPG.snapshot(d),before),after,d.rank);
   const q={before,after,index,key,rows,cost:option.cost,polish:option.polish};
   quotes.set(q,{d,item,real:d.stash.includes(item),state:context(d,item),shown:JSON.stringify(q)});
   return q
 }
 // Les exemples peuvent partager un numéro avec le butin. Seule l'instance
 // originale de la réserve peut être modifiée par son devis encore valable.
 function current(d,q){
   const ref=quotes.get(q);
   return ref&&ref.d===d&&ref.state===context(d,ref.item)&&ref.shown===JSON.stringify(q)&&
     (!ref.real||d.stash.includes(ref.item))?ref:null
 }
 function commit(d,q){
   const ref=current(d,q);
   if(!ref?.real||!Number.isSafeInteger(d.shards)||d.shards<q.cost)return false;
   quotes.delete(q);
   ref.item.mods[q.index]=q.after.mods[q.index].slice();
   d.shards-=q.cost;
   return true
 }
 function trial(d,q,area=0){
   return current(d,q)?Voyage.sparring(Compare.replace(RPG.snapshot(d),copy(q.after)),d.rank,area):null
 }
 return {options,preview,commit,trial}
})();
