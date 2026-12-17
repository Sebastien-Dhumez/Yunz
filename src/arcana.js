/* Simulation des effets d'équipement. Le flux de hasard propre aux effets,
   les soins fractionnaires et les altérations voyagent avec la sauvegarde. */
const Arcana=(()=>{
 const {max,min,round,floor}=Math;
 const durations={stealth:1.5,unstoppable:2,invuln:1,hinder:.8};
 const controls={stun:.7,root:1.2,silence:1.8,blind:1.5,fear:.9,charm:1.6};
 const periodic=['bleed','poison','burn'];
 const debuffs=['chill','weakness','vulnerable','hemorrhage'];
 const timers={...controls,chill:2,weakness:3,vulnerable:3,hemorrhage:3,bleed:3,poison:3,burn:3};
 const state=r=>r.arcana??={rng:(r.seed^0x7f4a7c15)>>>0,spent:0,shield:r.stats.shield||0,
   recovery:0,regen:0,stealth:0,unstoppable:0,invuln:0,hinder:0};
 function setGear(r,fresh=false,previousEnergy){
   if(!r.arcana&&!Object.keys(r.stats).some(k=>Object.hasOwn(Loot.runes,k)))return;
   const a=state(r);
   if(fresh){
     for(const k in durations)a[k]=0;
     a.spent=a.regen=a.recovery=0;
     delete a.energy
   }
   // Retirer puis remettre une pièce ne reconstitue pas le bouclier.
   a.shield=max(0,(r.stats.shield||0)-a.spent);
   if(powered(r)){
     a.energy=previousEnergy??a.energy??100;
     r.wd=max(0,(cost(r)-a.energy)/rate(r))
   }else if(a.energy!==undefined){
     r.wd=(100-a.energy)/rate(r);
     delete a.energy
   }
 }
 function chance(r,percent){
   if(!percent)return false;
   const a=state(r);
   a.rng=(Math.imul(a.rng,1664525)+1013904223)>>>0;
   return a.rng/4294967296*100<percent
 }
 // Le temps de recharge historique est le temps de remplissage d'une
 // jauge entière. L'énergie non dépensée reste disponible au lancer suivant.
 const base=r=>r.rule==='haste'?3:((r.loadout.skill==='nova'?7:6)-(r.powers.includes(5)?1:0))*r.stats.cd;
 const powered=r=>!!(r.stats.energy||r.stats.cost);
 const cost=r=>100-(r.stats.cost||0);
 const rate=r=>(100+(r.stats.energy||0))/base(r);
 const cooldown=r=>powered(r)?cost(r)/rate(r):base(r);
 const energy=r=>r.arcana?.energy??max(0,100-100*r.wd/base(r));
 function cast(r){
   if(!powered(r)){r.wd=base(r);return}
   const a=state(r);
   a.energy=max(0,energy(r)-cost(r));
   r.wd=max(0,(cost(r)-a.energy)/rate(r))
 }
 function recover(r,amount,say){
   if(!amount||r.hp<=0||r.hp>=r.maxHP)return;
   const a=state(r);
   a.recovery+=amount;
   const gain=min(r.maxHP-r.hp,floor(a.recovery/100));
   a.recovery%=100;
   if(gain){r.hp+=gain;say('heal',r,gain)}
 }
 function tick(r,dt,say){
   if(!r.arcana)return;
   const a=r.arcana;
   for(const k in durations)if(a[k])a[k]=max(0,a[k]-dt);
   if(powered(r)){
     a.energy=min(100,(a.energy??energy(r))+rate(r)*dt);
     if(a.energy>cost(r)-1e-8)a.energy=max(a.energy,cost(r));
     r.wd=max(0,(cost(r)-a.energy)/rate(r))
   }
   if(!r.completed&&!r.travel&&r.enemies.length&&r.stats.regen){
     if(++a.regen>=60){a.regen=0;recover(r,r.stats.regen*100,say)}
   }
 }
 function dash(r,say){
   for(const k of ['stealth','unstoppable','invuln'])if(chance(r,r.stats[k])){
     const a=state(r);
     a[k]=durations[k];if(k==='unstoppable')a.hinder=0;
     say('affix',r,k)
   }
 }
 // Les dégâts historiques sont nets de protection. On retrouve la part
 // absorbée avant de restituer seulement la fraction percée par l'équipement.
 const protections={crab:[18,12],ray:[12,24],toad:[22,18],king:[35,20],gargoyle:[32,14],ringer:[14,30],boss:[30,30]};
 function attack(r,e,n,kind){
   const s=r.stats,magic=r.loadout.hero===2||kind==='wave'||kind==='zap';
   const pen=magic?s.magicPen:s.armorPen,bonus=magic?s.magic:s.physical;
   if(bonus)n*=1+bonus/100;
   if(pen){
     const protection=protections[e.type][+magic];
     n*=1+pen/100*protection/(100-protection)
   }
   if(e.hexes?.vulnerable)n*=1+e.hexes.vulnerablePct/100;
   const crit=chance(r,s.crit);
   if(crit)n*=(150+(s.critDmg||0))/100;
   return {n,crit}
 }
 function siphon(r,kind,dealt,say){
   const efficiency=(kind==='hit'?r.stats.drain||0:0)+(r.stats.omni||0);
   if(efficiency)recover(r,dealt*efficiency,say)
 }
 function inflict(r,e,n,say){
   const s=r.stats,guard=e.type==='boss'?.5:1;
   for(const k of debuffs)if(s[k]){
     const h=e.hexes??={};
     h[k]=timers[k]*(k==='chill'?guard:1);h[k+'Pct']=s[k]
   }
   for(const k in controls)if(chance(r,s[k])){
     const h=e.hexes??={};
     h[k]=controls[k]*guard;
     if(k==='charm')h.turn=0;
     say('affix',e,k)
   }
   for(const k of periodic)if(s[k]){
     const h=e.hexes??={};
     h[k]=3;
     // Chaque impact a ses propres trois échéances, même si les frappes
     // se succèdent à moins d'une seconde d'intervalle.
     const value=max(1,round(n*s[k]/100));
     (e.wounds??=[]).push({key:k,value,age:0})
   }
 }
 function pulse(e,dt,harm){
   const h=e.hexes;
   if(!h)return;
   for(const k in timers)if(h[k])h[k]=max(0,h[k]-dt);
   if(e.wounds?.length){
     let keep=0;
     for(const p of e.wounds){
       if(++p.age%60===0){
         const t=p.age/60;
         const damage=Math.ceil(p.value*t/3)-Math.ceil(p.value*(t-1)/3);
         if(damage)harm(e,damage,e,p.key)
       }
       if(p.age<180)e.wounds[keep++]=p
     }
     e.wounds.length=keep
   }
 }
 function defend(r,source,hit,magic,heavy,say,harm){
   const s=r.stats,h=source?.hexes;
   if(r.arcana?.invuln)return;
   if(chance(r,s.dodge)){r.ifr=.57;say('affix',r,'dodge');return}
   if(h?.weakness)hit*=1-h.weaknessPct/100;
   hit=max(0,hit-s.armor)*(1-((magic?s.ward:s.defense)||0)/100)*(1-(s.mitigation||0)/100);
   if(chance(r,s.block)){hit*=.4;say('affix',r,'block')}
   let n=Loot.protect(s,r.loadout.area,hit);
   r.ifr=.57;
   if(r.arcana?.shield){
     const a=r.arcana,absorbed=min(a.shield,n);
     a.shield-=absorbed;a.spent+=absorbed;n-=absorbed;
     say('affix',r,'shield',absorbed)
   }
   if(!n)return;
   const lost=min(n,r.hp);
   r.hp-=lost;r.hit=.2;say('hurt',r,n);
   if(heavy&&!r.tower&&!r.arcana?.unstoppable)state(r).hinder=.8*(1-(s.tenacity||0)/100);
   if(!source||source.hp<=0)return;
   if(source.hp>0&&!r.tower&&source.hp<source.max){
     const gain=min(source.max-source.hp,round(lost*.5*(h?.hemorrhage?1-h.hemorrhagePct/100:1)));
     if(gain){source.hp+=gain;say('affix',source,'mend',gain)}
   }
   if(s.thorns)harm(source,max(1,round(lost*s.thorns/100)),r,'thorns');
 }
 const number=(v,cap)=>Number.isFinite(v)&&v>=0&&v<=cap;
 const integer=(v,cap)=>Number.isInteger(v)&&number(v,cap);
 function valid(r){
   const a=r.arcana;
   if(a!==undefined){
     if(r.tower||!a||typeof a!=='object'||Array.isArray(a)||!integer(a.rng,4294967295)||
       !integer(a.spent,90)||a.shield!==max(0,(r.stats.shield||0)-a.spent)||
       !integer(a.recovery,99)||!integer(a.regen,59)||
       !Object.entries(durations).every(([k,v])=>number(a[k],v))||
       (powered(r)?!number(a.energy,100):a.energy!==undefined))return false
   }else if(Object.keys(r.stats).some(k=>Object.hasOwn(Loot.runes,k)))return false;
   return r.enemies.every(e=>{
     if(!e)return false;
     const h=e.hexes;
     if(h===undefined)return e.wounds===undefined;
     if(!a||!h||typeof h!=='object'||Array.isArray(h)||!Object.keys(h).every(k=>{
       if(k==='turn')return number(h.turn,1);
       if(Object.hasOwn(timers,k))return number(h[k],timers[k]);
       const name=k.slice(0,-3);
       return k.endsWith('Pct')&&debuffs.includes(name)&&integer(h[k],Loot.runes[name].cap)
     })||debuffs.some(k=>h[k]&&!h[k+'Pct']))return false;
     return e.wounds===undefined||Array.isArray(e.wounds)&&e.wounds.length<=512&&
       e.wounds.every(p=>p&&periodic.includes(p.key)&&integer(p.age,179)&&integer(p.value,100000)&&p.value>0)
   })
 }
 return {setGear,energy,cooldown,cast,tick,dash,attack,siphon,inflict,pulse,defend,valid,periodic}
})();
