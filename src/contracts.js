/* Contrats de Vesper. Deux compteurs suffisent : les coffres sont déjà
   suivis par le monde. Le vol des corbeaux ne consomme aucun tirage du jeu. */
const Contracts=(()=>{
 'use strict';
 const bonuses=[12,8,10];
 const mastery=[
   ['Écho de Néri','Frappe puis esquive. Ton Écho doit toucher 4 fois.',4],
   ['Garde d’Orin','Bloque une attaque ou réussis une esquive parfaite, 2 fois.',2],
   ['Salve de Lyra','Touche deux ennemis avec la salve du 3ᵉ tir. Réussis deux salves.',2]
 ];
 const goal=r=>mastery[r.loadout.hero??0][2];
 function begin(r){
   if(!r.practice&&r.contracts===undefined)r.contracts={mastery:0,ravens:0};
   return r
 }
 function birds(mask){return (mask&1)+(mask>>1&1)+(mask>>2&1)+(mask>>3&1)}
 function valid(r){
   const c=r.contracts;
   return !!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===2&&
     Number.isSafeInteger(c.mastery)&&c.mastery>=0&&c.mastery<=goal(r)&&
     Number.isSafeInteger(c.ravens)&&c.ravens>=0&&c.ravens<(1<<(r.room-1))&&birds(c.ravens)<=2
 }
 function list(r){
   const [name,desc,n]=mastery[r.loadout.hero??0],c=r.contracts;
   return [
     {name,desc,value:c.mastery,goal:n,bonus:bonuses[0]},
     {name:'Trésors cachés',desc:'Ouvre deux coffres sur les sentiers de Vesper.',value:Math.min(2,World.count(r)),goal:2,bonus:bonuses[1]},
     {name:'Ailes d’or',desc:'Approche deux corbeaux dorés. Il y en a un par trajet.',value:birds(c.ravens),goal:2,bonus:bonuses[2]}
   ]
 }
 const count=r=>!r.contracts?0:list(r).filter(o=>o.value>=o.goal).length;
 // Appelé aussi à chaque image pour la bourse.
 function reward(r){
   const c=r.contracts;
   if(!c||r.practice)return 0;
   return (c.mastery>=goal(r)?bonuses[0]:0)+(World.count(r)>=2?bonuses[1]:0)+(birds(c.ravens)>=2?bonuses[2]:0)
 }
 function master(r,say){
   const c=r.contracts;
   if(!c||c.mastery>=goal(r))return;
   c.mastery++;
   if(c.mastery===goal(r))say('contract',r,0)
 }
 // On place chaque oiseau sur le détour vers un coffre, à distance du seuil du combat.
 function anchor(r){
   const c=r.contracts,i=r.room-2;
   if(!r.travel||!c||i<0||i>3||birds(c.ravens)>=2||c.ravens&(1<<i))return null;
   const junction=World.paths(r)[i*2][1],dist=p=>Math.hypot(p.x-junction.x,p.y-junction.y);
   const p=World.chests(r).reduce((a,b)=>dist(a)<dist(b)?a:b),k=106/dist(p);
   return {x:junction.x+(p.x-junction.x)*k,y:junction.y+(p.y-junction.y)*k}
 }
 function bird(r){
   const a=anchor(r);
   if(!a)return null;
   const phi=r.time*1.6+r.room;
   return {x:a.x+14*Math.cos(phi),y:a.y+9*Math.sin(phi),dir:Math.sin(phi)>0?Math.PI:0}
 }
 function catchBird(r,say){
   const b=bird(r);
   if(!b||Math.hypot(r.x-b.x,r.y-b.y)>26)return;
   r.contracts.ravens|=1<<(r.room-2);
   if(r.guide===6)delete r.guide;
   const n=birds(r.contracts.ravens);
   say('raven',b,n);
   if(n===2)say('contract',r,2)
 }
 function nearestChest(r){
   let best=null,near=Infinity;
   World.chests(r).forEach((p,i)=>{
     const d=Math.hypot(p.x-r.x,p.y-r.y);
     if(!(r.found&(1<<i))&&d<near){best=i;near=d}
   });
   return best
 }
 return {begin,valid,count,reward,list,master,anchor,bird,catchBird,nearestChest}
})();
