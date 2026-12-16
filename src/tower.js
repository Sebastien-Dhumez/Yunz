/* La Tour des Échos. Un seul étage est simulé à la fois. La suite des
   épreuves ne dépend ni du héros choisi, ni de la campagne, ni de l'heure. */
const Tower=(()=>{
 'use strict';
 const {min,max,round,floor,imul}=Math;
 const rules={
   echo:['Miroirs','Les Échos infligent le double de dégâts.','echo'],
   haste:['Étincelle','Ton sort se recharge en 3 secondes.','zap'],
   blood:['Moisson','Chaque ennemi vaincu te rend 2 PV.','heart'],
   curse:['Malédiction','Sors des sceaux rouges avant leur explosion.','skull'],
   swift:['Vent vif','Ton esquive se recharge deux fois plus vite.','vortex'],
   boss:['Gardien','Frappe dans le dos du gardien pendant son repos.','crown']
 };
 const pattern=['echo','haste','curse','blood','swift'];
 // Trois vagues. Les groupes les plus lourds ne se présentent pas au départ.
 const hordes=[
   ['ccr','tcc','crcc','crrc','ctrc','ctcc'],
   ['tccr','rctrc','ccrtc','rtccc','tcctc','crcrc'],
   ['kccr','tcrtc','ctcrcc','cktcc','tcctcr','crkcrc'],
   ['kctrc','crkctc','tcrctrc','kccrtcc','cckrtc','ktccrcc'],
   ['kctcrcc','rctcktc','kcckrc','trktcrc','tkcckrc','kcrctkc']
 ];
 function plan(n){
   const lap=floor((n-1)/5),place=(n-1)%5,boss=place===4;
   const area=(4-place+lap)%5,room=boss?5:1+(place+lap)%4;
   const seed=(0x7452554e^imul(n,0x9e3779b1))>>>0;
   let rng=seed;
   const queue=boss?['b']:[0,1,2].map(j=>{
     rng=(imul(1664525,rng)+1013904223)>>>0;
     const pool=hordes[min(4,lap+floor(place/2)+j)];
     return pool[floor(rng/4294967296*pool.length)]
   });
   // Compenser les écarts de base des secteurs, puis augmenter la difficulté
   // progressivement. Les gardiens gardent leurs propres figures d'attaque.
   const hp=(boss?.64+.095*lap:1+.035*(n-1))/(1+area*(boss?.17:.12));
   const damage=(boss?1.02+.11*lap:.92+.027*(n-1))/(1+area/(boss?15:9));
   const speed=(1+min(.52,(n-1)*.025))/(1+.04*area);
   const rule=boss?'boss':pattern[(4*lap+place)%5];
   return {area,room,queue,seed,hp,damage,speed,rule}
 }
 const kit=(n,hero)=>({area:plan(n).area,hero,level:10,gear:[[12,1],[13,1],[14,1]],skill:'burst',magnet:2});
 const maxHP=()=>110+RPG.stats(kit(1,0)).hp;
 const aliveScore=r=>20*r.kills+min(r.perfects,5)*40;
 const bonus=r=>max(0,(r.room===5?700:450)-floor(r.time*10));
 const points=r=>aliveScore(r)+(r.room===5?2000:1000)+bonus(r);
 const start=(d,hero)=>{
   if(d.tower||!RPG.isHero(hero))return null;
   const run=Voyage.floor(1,hero,null,[]);
   d.tower={hero,cleared:0,score:0,shards:0,xp:0,kills:0,time:0,hp:run.maxHP,powers:[],last:null,run};
   return run
 };
 function choices(t){
   // Deux pouvoirs absents du duo actif. Le soin conserve ce duo.
   const pool=[0,1,2,3,4,5].filter(p=>!t.powers.includes(p));
   const a=pool.splice((t.cleared*7+1)%pool.length,1)[0];
   return [a,pool[(t.cleared*13+2)%pool.length],-1]
 }
 function next(d,choice){
   const t=d.tower;
   if(!t||t.run||!choices(t).includes(choice))return null;
   if(choice===-1)t.hp=min(maxHP(),t.hp+40);
   else t.powers=[...t.powers.slice(-1),choice];
   t.run=Voyage.floor(t.cleared+1,t.hero,t.hp,t.powers.slice());
   return t.run
 }
 function finish(d,r){
   const t=d.tower;
   if(!t||!r||r!==t.run||r.tower!==t.cleared+1||!['won','lost'].includes(r.stage))return null;
   if(r.stage==='lost'){
     d.tower=null;
     return {...t,run:null,lost:true,at:r.tower,duration:t.time+r.time}
   }
   const boss=r.room===5,record=d.records[t.hero],score=points(r);
   const shards=r.collected+(boss?25:6),xp=boss?50:5+2*r.kills;
   const unlocked=boss&&!d.records.some(v=>v.floor>=5);
   const level=RPG.progression(d.xp).level;
   // Crédit et retrait du combat dans la même sauvegarde. Relire le bilan
   // ou changer de héros dans la campagne ne peut pas rejouer ce transfert.
   t.run=null;t.cleared++;t.shards+=shards;t.xp+=xp;t.score+=score;
   t.kills+=r.kills;t.time+=r.time;t.hp=min(r.maxHP,r.hp+(boss?30:12));
   d.shards+=shards;d.xp+=xp;
   t.last={score,shards,xp,record:t.score>record.score,unlocked,heal:t.hp-r.hp,
     level:RPG.progression(d.xp).level>level?RPG.progression(d.xp).level:0};
   record.score=max(t.score,record.score);record.floor=max(t.cleared,record.floor);
   if(unlocked)d.nimbus=true;
   return t
 }
 function leave(d){
   const t=d.tower;
   if(!t)return null;
   d.tower=null;
   return {...t,run:null,lost:false,duration:t.time+(t.run?.time||0)}
 }
 // Tri structurel avant chargement du moteur, validation complète à
 // l'import ou au démarrage. Aucun calcul proportionnel à l'étage déclaré.
 const uint=(n,m=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=m;
 const seconds=n=>Number.isFinite(n)&&n>=0&&n<1e10;
 function valid(t,records,check){
   if(!t||typeof t!=='object'||!uint(t.hero,2)||!uint(t.cleared)||
      !uint(t.score)||!uint(t.shards)||!uint(t.xp)||!uint(t.kills)||!seconds(t.time)||
      !uint(t.hp,178)||!t.hp||!Array.isArray(t.powers)||t.powers.length>min(t.cleared,2)||
      t.powers.some(n=>!uint(n,5))||new Set(t.powers).size!==t.powers.length||
      t.cleared>records[t.hero].floor||t.score>records[t.hero].score||
      t.score<t.cleared*1000||t.score>t.cleared*3000)return false;
   const v=t.last,r=t.run;
   if(t.cleared===0){
     if(v!==null||!r||t.kills||t.shards||t.time||t.xp||t.hp!==178)return false
   }else if(!v||!uint(v.score,t.score)||!uint(v.shards,t.shards)||!uint(v.xp,t.xp)||
       !uint(v.heal,30)||!uint(v.level,20)||typeof v.record!=='boolean'||typeof v.unlocked!=='boolean')return false;
   if(r===null)return true;
   return !!r&&r.tower===t.cleared+1&&r.loadout?.hero===t.hero&&!r.practice&&
     r.stage==='combat'&&Array.isArray(r.powers)&&r.powers.length===t.powers.length&&
     r.powers.every((p,i)=>p===t.powers[i])&&(!check||check(r,true))
 }
 return {rules,plan,kit,maxHP,start,next,choices,finish,leave,valid,points,aliveScore}
})();
