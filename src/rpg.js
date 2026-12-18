/* Le profil est chargé avant le sanctuaire dans le script autonome.
   Cette fonction déclarée partage les règles de progression dès la lecture
   de la sauvegarde, sans dépendre de l’initialisation de RPG. */
function yunzProgressionRules(){
 const needed=l=>80+(l-1)*35;
 function progression(xp){
   let level=1;
   while(level<20&&xp>=needed(level)){xp-=needed(level);level++}
   return {level,current:xp,next:level===20?0:needed(level)}
 }
 const levels=[1,2,3,5,8,12];
 const budget=level=>levels.filter(n=>level>=n).length;
 const next=level=>levels.find(n=>n>level)??0;
 const has=(mask,i)=>Number.isInteger(i)&&i>=0&&i<9&&(mask&(1<<i))!==0;
 function spent(mask){
   let n=0;
   for(let i=0;i<9;i++)if(has(mask,i))n++;
   return n
 }
 function valid(mask,level){
   if(!Number.isInteger(level)||level<1||level>20||!Number.isInteger(mask)||mask<0||mask>511)return false;
   // Une branche occupe trois bits. Tout rang actif exige les précédents.
   for(let i=0;i<9;i+=3)if(![0,1,3,7].includes((mask>>i)&7))return false;
   return spent(mask)<=budget(level)
 }
 const validSlot=slot=>slot===0||slot===1;
 const validTime=n=>Number.isInteger(n)&&n>=0&&n<=1_000_000;
 return {progression,budget,next,spent,has,valid,validSlot,validTime}
}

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
   end:'Le dernier maillon cède. Sur les toits de Vesper, la neige fond. Pour la première fois depuis cent ans, les cloches sonnent midi.'},
  {name:'Observatoire de minuit',boss:'La Tisseuse d’astres',sigil:'astral',rooms:['Cour des comètes','Jardin des lunes','Galerie du zodiaque','Flèche sidérale','Dôme de minuit'],
   lore:'Au douzième coup, Lyra aperçoit un fil d’or entre le clocher et la lune. Là-haut, la Tisseuse s’apprête à remonter le temps.',
   end:'Lyra dénoue le dernier fil. Pour la première fois, la grande aiguille dépasse midi. Dans les rues de Vesper, chacun découvre le bruit de la minute suivante.'}
 ];
 const heroes=['Néri','Orin','Lyra'];
 const slots=['Arme','Armure','Amulette','Casque','Bottes','Anneau I','Anneau II'], items=[
   ['Lame de veille','Acier trempé','#ffdfb5'],['Cuirasse de novice','Cuir renforcé','#ffdaab'],['Sceau de Néri','Gravure familiale','#e8d1b3'],
   ['Épine de Vesper','+10 % de dégâts de lame','#ffe6ab'],['Cotte du Veilleur','+18 PV','#ffbd5b'],['Œil de corbeau','+25 % aux Échos','#eeab4a'],
   ['Rapière des ombres','+14 % de dégâts et frappes 10 % plus rapides','#cd99ff'],['Manteau funèbre','+20 PV et +5 PV tous les 5 ennemis','#d0a6ff'],['Sablier du prélat','Sort rechargé 20 % plus vite','#d3acfc'],
   ['Reine des épines','+20 % de dégâts et le 3ᵉ coup rend 2 PV toutes les 2 s','#ff7661'],['Égide royale','+30 PV et −2 dégâts reçus par coup','#ff8766'],['Cœur du roi','+35 % aux Échos et esquive rechargée 20 % plus vite','#ff8d72'],
   ['Tranche-soleil','+25 % de dégâts de lame et frappes 10 % plus rapides','#ffdb7a'],['Plastron de braise','+35 PV et +8 PV tous les 5 ennemis','#ff995d'],['Astre captif','+40 % aux Échos et −20 % de recharge du sort','#8ef5ff'],
   ['Lame du zénith','+28 % de dégâts de lame et +20 % aux Échos','#bcacff'],['Manteau de nébuleuse','+38 PV et −3 dégâts reçus par coup','#7ce2ff'],['Boussole céleste','+25 % aux sorts et esquive rechargée 20 % plus vite','#ffe698']
 ];
 const lyraTraits={
  3:'+10 % de dégâts de tir',6:'+14 % de dégâts et tirs 10 % plus rapides',
  9:'+20 % de dégâts et le 3ᵉ tir rend 2 PV toutes les 2 s',
  12:'+25 % de dégâts de tir et tirs 10 % plus rapides',
  15:'+28 % de dégâts de tir et +20 % aux Échos'
 };
 const quality=Loot.tiers;
 const forgeCosts=[15,35,70];
 const {progression,...points}=yunzProgressionRules();
 // L’ordre des rangs est commun aux trois héros et fait partie du schéma 7.
 const potency=[
   [8,7,30,10,20,35,12,8,5],
   [6,6,35,12,25,35,10,10,7],
   [7,8,25,8,15,35,15,12,4]
 ];
 const names=[
   ['Fil ardent','Danse des lames','Coup de grâce','Pas de brume','Reflet ardent','Lame jumelle','Braise vive','Étincelle','Cœur de feu'],
   ['Fer givré','Poigne vive','Brise-garde','Pas d’acier','Reflet de givre','Fer jumeau','Forge runique','Soufflet','Acier trempé'],
   ['Comète','Pulsation','Pluie d’astres','Pas lunaire','Lune miroir','Astre jumeau','Zénith','Orbite','Clair de lune']
 ];
 function nodes(hero){
   if(!isHero(hero))return [];
   const [attack,speed,third,dash,echo,repeat,spell,cd,heal]=potency[hero];
   const desc=[
     'Dégâts de '+(hero===2?'tir':'lame')+' +'+attack+' points de pourcentage.',
     'Durée '+(hero===2?'du tir':'de frappe')+' réduite de '+speed+' %.',
     'Ton 3ᵉ '+(hero===2?'tir':'coup')+' direct inflige '+third+' % de dégâts en plus.',
     'Temps de recharge de l’esquive réduit de '+dash+' %.',
     'Puissance des Échos +'+echo+' points de pourcentage.',
     'Second Écho à '+repeat+' % de puissance, ou 55 % avec Double spectral.',
     'Dégâts du sort +'+spell+' points de pourcentage.',
     'Temps de recharge du sort réduit de '+cd+' %.',
     'Récupère '+heal+' PV si ton sort touche au moins un ennemi.'
   ];
   return names[hero].map((name,i)=>({name,desc:desc[i]}))
 }
 // Aube garde le champ historique. Un emplacement vide reste indépendant
 // de l’autre, y compris si on l’active avant d’apprendre le premier talent.
 const talentKeys=['talents','dusk'];
 function active(d,hero){
   return isHero(hero)&&d.activeSets?.[hero]===1?1:0
 }
 function activate(d,hero,slot){
   if(!isHero(hero)||!points.validSlot(slot))return false;
   if(active(d,hero)===slot)return true;
   d.activeSets??=[0,0,0];
   d.activeSets[hero]=slot;
   return true
 }
 function mask(d,hero,slot=active(d,hero)){
   if(!isHero(hero)||!points.validSlot(slot))return 0;
   return d[talentKeys[slot]]?.[hero]??0
 }
 function setTalents(d,hero,m,slot=active(d,hero)){
   if(!isHero(hero)||!points.validSlot(slot)||!points.valid(m,progression(d.xp).level))return false;
   if(mask(d,hero,slot)===m)return true;
   const key=talentKeys[slot];
   d[key]??=[0,0,0];
   d[key][hero]=m;
   return true
 }
 function record(d,hero,seconds){
   if(!isHero(hero)||!Number.isFinite(seconds))return false;
   const time=Math.round(seconds*100),best=d.eclipse?.[hero];
   if(!points.validTime(time)||!time||(best&&time>=best))return false;
   d.eclipse??=[0,0,0];
   d.eclipse[hero]=time;
   return true
 }
 const talents={...points,nodes,active,activate,mask,set:setTalents,record,
   value:(hero,i)=>isHero(hero)&&Number.isInteger(i)?potency[hero][i]??0:0
 };
 const generated=o=>o.id>=items.length;
 const find=(d,id)=>(id>=items.length?d.stash:d.bag)?.find(o=>o.id===id);
 const gearItem=g=>g[2]||{id:g[0],level:g[1],locked:false};
 const entry=o=>[o.id,o.level,{...o,mods:o.mods.map(pair=>pair.slice())}];
 // Les anneaux partagent un inventaire. Respecter la main choisie
 // et employer le premier doigt libre pour une comparaison hors du sac.
 function slotFor(o,ids,preferred){
   if(o.id<0)return o.slot;
   if(Loot.kind(o)!==5)return Loot.kind(o);
   const worn=ids.indexOf(o.id);
   if(worn>=5)return worn;
   if(preferred===5||preferred===6)return preferred;
   return ids[5]>=0&&!(ids[6]>=0)?6:5
 }
 function snapshot(d,hero=d.hero??0){
   const gear=slots.map((_,slot)=>{
     const id=d.worn[slot]??-1;
     const o=find(d,id);
     return o&&generated(o)?entry(o):[id,o?.level||0]
   });
   // Chaque monstre a un numéro unique dans l’expédition. Le décalage
   // évite les collisions avec le stock, y compris après un recyclage.
   const lootBase=(d.stash||[]).reduce((n,o)=>Math.max(n,Loot.ordinal(o.id)),0);
   const mask=talents.mask(d,hero);
   return{area:d.sector,hero,magnet:d.magnet??0,level:progression(d.xp).level,skill:d.skill,gear,
     ...(lootBase?{lootBase}:{}),...(mask?{talents:mask}:{})}
 }
 // Sept tirages de la même rareté. Les numéros restent locaux à cet
 // essayage, sans réserver ni modifier une pièce dans la sauvegarde.
 const swatches=[
   [587,197,193,20,5,91,57],
   [101,80,27,101,0,54,217],
   [340,563,131,722,1035,7,339],
   [154,1212,380,1336,269,613,3043],
   [1065,9173,1053,16133,1625,357,671]
 ];
 function outfit(hero=0,variant=4){
   const loadout={area:0,hero,level:1,gear:[],skill:'burst'};
   loadout.gear=swatches[variant].map((seed,i)=>{
     const o=Loot.roll({seed,kills:6,loadout:{area:0,gear:slots}},{id:i+1,type:'crab'});
     return entry(o)
   });
   return loadout
 }
 function valid(s){
   return !!s&&isSector(s.area)&&(s.hero===undefined||isHero(s.hero))&&['burst','nova'].includes(s.skill)&&Number.isInteger(s.level)&&s.level>=1&&s.level<=20&&
    (s.talents===undefined||isHero(s.hero)&&talents.valid(s.talents,s.level))&&
    (s.lootBase===undefined||Number.isSafeInteger(s.lootBase)&&s.lootBase>=0&&s.lootBase<=(Number.MAX_SAFE_INTEGER-1000)/3)&&
    Array.isArray(s.gear)&&[3,slots.length].includes(s.gear.length)&&s.gear.every((g,i)=>{
      if(!Array.isArray(g)||!Number.isSafeInteger(g[0])||![0,1,2,3].includes(g[1]))return false;
      if(g[0]===-1)return g.length===2&&g[1]===0;
      if(g[0]<0||!Loot.fits(gearItem(g),i)||s.gear.some((other,j)=>j<i&&other[0]===g[0]))return false;
      if(g[0]<items.length)return g.length===2;
      return g.length===3&&Loot.valid(g[2])&&g[2].id===g[0]&&g[2].level===g[1]
    })
 }
 function stats(s){
   const [[w,a],[v,b],[t,c]]=s.gear,l=s.level-1;
   const result={blade:items[w]?.[2]||Loot.colors[s.gear[0][2]?.tier]||'#fff3cb',attack:100+2*l+a*4+({3:10,6:14,9:20,12:25,15:28}[w]||0),
    hp:l*3+b*6+({4:18,7:20,10:30,13:35,16:38}[v]||0),spell:100+c*7+(t===17?25:0),speed:(w===6||w===12) ? .9 : 1,leech:w===9,
    heal:v===7?11:v===13?14:6,armor:v===16?3:v===10?2:0,echo:(t===5?1.25:t===11?1.35:t===14?1.4:1)+(w===15?.2:0),cd:(t===8||t===14) ? .8 : 1,dash:t===11||t===17?1:1.25};
   const level=i=>s.gear[i]?.[0]>=0?s.gear[i][1]:0;
   result.hp+=level(3)*4;
   result.dash*=1-level(4)*.03;
   result.echo+=(level(5)+level(6))*.04;
   Loot.apply(result,s.gear);
   if(s.talents){
     const m=s.talents,v=potency[s.hero];
     if(talents.has(m,0))result.attack+=v[0];
     if(talents.has(m,1))result.speed*=1-v[1]/100;
     if(talents.has(m,3))result.dash*=1-v[3]/100;
     if(talents.has(m,4))result.echo+=v[4]/100;
     if(talents.has(m,6))result.spell+=v[6];
     if(talents.has(m,7))result.cd*=1-v[7]/100
   }
   return result
 }
 const isSector=i=>Number.isInteger(i)&&i>=0&&i<sectors.length;
 const isHero=i=>Number.isInteger(i)&&i>=0&&i<heroes.length;
 function hero(d,i){if(!isHero(i))return false;d.hero=i;return true}
 const unlocked=(d,i)=>isSector(i)&&(i===0||d.stars[i-1]>0);
 function sector(d,i){if(d.run||!unlocked(d,i))return false;d.sector=i;return true}
 const label=o=>(generated(o)?Loot.title(o):items[o.id][0])+(o.level?' +'+o.level:'');
 const upgradeText=(o,n=o.level,hero)=>['+'+(4*n)+(hero===2?' % tir':' % lame'),'+'+(6*n)+' PV','+'+(7*n)+' % sort','+'+(4*n)+' PV','−'+(3*n)+' % recharge esquive','+'+(4*n)+' % Échos'][Loot.kind(o)];
 const salvage=o=>generated(o)?Loot.salvage(o):[4,12,22,32,42,52][Math.floor(o.id/3)]+5*o.level;
 function change(d,action,id,slot){
   const o=find(d,id);if(!o)return false;
   if(action==='equip'){
     slot??=slotFor(o,d.worn);
     if(!Loot.fits(o,slot)||d.worn.some((v,i)=>v===id&&i!==slot))return false;
     while(d.worn.length<slots.length)d.worn.push(-1);
     d.worn[slot]=id
   }else if(action==='unequip'){
     const at=d.worn.indexOf(id);
     if(at<0||slot!==undefined&&at!==slot)return false;
     d.worn[at]=-1
   }
   else if(action==='lock')o.locked=!o.locked;
   else if(action==='forge'){
     if(o.level>=3||d.shards<forgeCosts[o.level])return false;
     d.shards-=forgeCosts[o.level];o.level++;
   }else if(action==='salvage'){
     if(d.worn.includes(id)||o.locked||id<3)return false;
     const stock=generated(o)?d.stash:d.bag;
     d.shards+=salvage(o);stock.splice(stock.indexOf(o),1)
   }else return false;
   return true
 }
 const recycleList=d=>d.stash.filter(o=>o.tier<=1&&!o.locked&&!o.level&&!d.worn.includes(o.id)&&!d.run?.loadout?.gear.some(g=>g[0]===o.id));
 function canWear(d,r,id,slot){
   if(!r||d.run!==r||r.practice||r.stage!=='combat'||!r.finds?.some(o=>o.id===id))return false;
   const item=r.finds.find(o=>o.id===id),ids=r.loadout.gear.map(g=>g[0]);
   slot??=slotFor(item,ids);
   if(!Loot.fits(item,slot)||slot>=ids.length||ids.some((v,i)=>v===id&&i!==slot))return false;
   const reserved=ids.filter((w,i)=>i!==slot&&r.finds.some(o=>o.id===w)).length;
   return (d.stash?.length||0)+reserved<Loot.CAP
 }
 function switchGear(r,slot,gear){
   const before=Arcana.energy(r);
   r.loadout={...r.loadout,gear:r.loadout.gear.map((g,i)=>slot===i?gear:g)};
   r.stats=stats(r.loadout);
   Arcana.setGear(r,false,before);
   r.maxHP=(r.rank?110:100)+r.stats.hp;
   // Changer de pièce ne remplit ni la barre de vie ni les sorts.
   r.hp=Math.min(r.hp,r.maxHP);
   return true
 }
 function equipFind(d,r,id,slot){
   if(!canWear(d,r,id,slot))return false;
   const o=r.finds.find(o=>o.id===id);
   if(!Loot.valid(o))return false;
   r.initialGear??=r.loadout.gear;
   return switchGear(r,slot??slotFor(o,r.loadout.gear.map(g=>g[0])),entry(o))
 }
 function restoreGear(d,r,id){
   const slot=r?.loadout?.gear.findIndex(g=>g[0]===id)??-1;
   if(slot<0||d.run!==r||r.stage!=='combat'||!r.initialGear||r.loadout.gear[slot][0]!==id||!r.finds?.some(o=>o.id===id))return false;
   return switchGear(r,slot,r.initialGear[slot])
 }
 function storeFinds(d,r,reward){
   if(!r.finds?.length)return;
   d.stash??=[];
   const equipped=o=>r.loadout.gear.some(g=>g[0]===o.id);
   // Les anciennes pièces ne sont jamais sacrifiées pour faire de la place.
   // Réserver d’abord les objets portés, puis les trouvailles les plus rares.
   const finds=r.finds.slice().sort((a,b)=>Number(equipped(b))-Number(equipped(a))||b.tier-a.tier);
   for(const o of finds){
     if(find(d,o.id))continue;
     if(d.stash.length>=Loot.CAP){reward.scrap+=salvage(o);continue}
     d.stash.push(o);reward.finds.push(o.id);
     const slot=r.loadout.gear.findIndex(g=>g[0]===o.id);
     if(slot>=0&&(d.worn[slot]??-1)===r.initialGear?.[slot][0])change(d,'equip',o.id,slot)
   }
   reward.extra+=reward.scrap
 }
 function finish(d,r){
   if(!r||r.practice||r.tower||d.run!==r||!['won','lost'].includes(r.stage))return null;
   const win=r.stage==='won',area=r.loadout.area,clears=r.earned/20;
   const xp=2*r.kills+10*clears+(win?30+area*10:0);
   let reward={xp,area,collected:r.collected,treasure:World.bonus(r),prev:progression(d.xp).level,loot:[],finds:[],scrap:0,extra:0,fresh:false};
   d.xp+=xp;reward.level=progression(d.xp).level;
   const pool=[3,4,5].map(i=>i+area*3);
   const count=Number(clears>=2)+Number(win)+Number(r.route==='storm'&&clears>=3);
   for(let j=0;j<count;j++){
     let missing=pool.filter(id=>!d.bag.some(o=>o.id===id));
     if(!missing.length){reward.extra+=12+area*10;continue}
     let id=missing[((r.seed>>>0)+j*13)%missing.length];
     d.bag.push({id,locked:false,level:0});reward.loot.push(id)
   }
   storeFinds(d,r,reward);
   if(win){
     reward.fresh=d.stars[area]===0;
     d.wins++;d.stars[area]++;
     if(reward.fresh&&area+1<sectors.length)d.sector=area+1
   }
   reward.contracts=Contracts.reward(r);
   reward.familiar=Contracts.count(r)===3&&(!d.companion||d.companion==='locked');
   if(reward.familiar)d.companion='on';
   d.run=null;d.shards+=Shards.total(r)+reward.contracts+reward.extra;return reward
 }
 return {talents,outfit,slotFor,recycleList,generated,find,gearItem,canWear,equipFind,restoreGear,sectors,isSector,heroes,isHero,hero,items,lyraTraits,slots,quality,forgeCosts,salvage,progression,stats,snapshot,valid,sector,unlocked,change,label,upgradeText,finish}
})();
