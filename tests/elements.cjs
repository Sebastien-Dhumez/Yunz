/* node tests/elements.cjs · Du tirage élémentaire au coup reçu après la reprise. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','compare','reforge'].map(src).join('\n')+
 '\nreturn {P:Profile,L:Loot,G:RPG,V:Voyage,C:Compare,F:Reforge}})');
const {P,L,G,V,C,F}=load({}),pilot=require('./towerpilot.cjs')(V);
const idle={x:0,y:0},copy=o=>JSON.parse(JSON.stringify(o));
const names=['fire','water','earth','wind','lightning'];
const res=['resFire','resWater','resEarth','resWind','resLightning'];
const keys=[...names,...res];
const areas=[['earth','wind'],['water','lightning'],['wind','fire'],['fire','water'],['lightning','earth']];
const limits=key=>names.includes(key)?[4,7,10,14,18,23]:[6,9,13,17,21,26];
const piece=(id,mods)=>({id,name:0,tier:mods.length-1,mods,locked:false,level:0});
assert.deepEqual(L.elements,names);
assert.deepEqual(names.map(k=>L.resistKey(k)),res);
assert.deepEqual(keys.map(k=>L.elementKey(k)),names.concat(names));
assert.equal(L.elementKey('speed'),null);

// Ne pas confondre un effet autorisé à l'import et un effet réellement tiré.
const rolls=new Set(),gear=G.snapshot(P.data).gear;
for(let seed=1;seed<=60000;seed++){
 const monster={id:6,type:seed%2?'crab':'boss'};
 const r={seed,kills:6,loadout:{area:seed%5,gear},rng:91};
 const o=L.roll(r,monster);
 assert(L.valid(o));
 assert.equal(r.rng,91);
 assert.equal(new Set(o.mods.map(([k])=>k)).size,o.tier+1);
 for(const [k,v] of o.mods){
   if(!keys.includes(k))continue;
   const band=limits(k);
   assert(Number.isInteger(v)&&v>=band[o.tier]&&v<band[o.tier+1]);
   rolls.add([k,o.tier,L.kind(o)].join('/'))
 }
}
for(const key of keys){
 for(let tier=0;tier<=4;tier++)for(let slot=0;slot<6;slot++){
   const k=[key,tier,slot].join('/');
   assert(rolls.has(k),'Tirage absent · '+k);
   const b=limits(key),lo=b[tier],hi=b[tier+1]-1;
   assert.deepEqual(L.range(key,tier),[lo,hi]);
   const other=keys.filter(v=>v!==key).slice(0,tier).map(v=>[v,limits(v)[tier]]);
   for(const v of [lo,hi,lo-1,hi+1,lo+.5,String(lo)]){
     const item=piece(18+slot%3,[[key,v],...other]);
     if(slot>=3)item.kind=slot;
     assert.equal(L.valid(item),v===lo||v===hi,k)
   }
 }
 // Chaque effet peut être gravé puis poli, avec la bonne comparaison.
 const o=piece(18,[['attack',4]]),d={...copy(P.data),stash:[o],shards:13};
 const q=F.preview(d,o,0,key),after=limits(key)[0]+1;
 assert(q&&!q.polish&&q.cost===8);
 const row=q.rows.find(v=>v.key===key);
 assert(row.good&&row.before==='0 %'&&row.after===after+' %');
 assert.equal(F.trial(d,q).stats[key],after);
 assert(F.commit(d,q));
 const polish=F.preview(d,o,0,key);
 assert(polish.polish&&polish.cost===5&&F.commit(d,polish));
 assert.equal(o.mods[0][1],after+1);assert.equal(d.shards,0);
 assert.equal(F.preview(d,o,0,key),null);
 assert(C.effects(o).some(s=>s.includes(String(after+1))&&!s.includes('undefined')))
}

// Une même pièce peut porter l'attaque et la résistance d'un élément.
// Les cumuls se lisent sur les trois emplacements et restent indépendants.
for(const [i,key] of names.entries()){
 const stash=[18,22,26].map(id=>piece(id,[[key,9],[res[i],12]]));
 const kit=G.snapshot({...P.data,stash,worn:stash.map(o=>o.id)}),s=G.stats(kit);
 assert.equal(s[key],27);assert.equal(s[res[i]],36);
 const rows=C.rows(kit,{id:1,level:0,locked:false});
 assert.equal(rows.length,2);
 for(const [k,v] of stash[1].mods){
   const row=rows.find(r=>r.key===k);
   assert(!row.good&&row.before===3*v+' %'&&row.after===2*v+' %')
 }
}
assert.equal(L.bonus({fire:10,wind:5},0),17.5);
for(const [area,[attack,weak]] of areas.entries()){
 assert.deepEqual(L.affinity(area),{attack,weak});
 assert.equal(L.bonus({},area),0);
 for(const [i,k] of names.entries()){
   const stats={[k]:15,[res[i]]:25};
   assert.equal(L.bonus(stats,area),k===weak?22.5:15);
   assert.equal(L.protect(stats,area,20),k===attack?15:20)
 }
 // Une onde de 18 dégâts perd d'abord les 3 points d'armure, puis 16 %.
 const k=L.resistKey(attack),o=piece(18,[[k,16],[weak,11],['hp',14]]);
 const kit=G.snapshot({...P.data,sector:area,stash:[o],worn:[18,16,2]});
 const r=V.start(21,0,[],kit);
 r.ifr=0;
 r.rings.push({x:r.x-10,y:r.y,rad:9,speed:60,dmg:18,gap:null,limit:100,done:false});
 V.step(r,idle);
 assert.equal(r.maxHP-r.hp,13);
 assert.equal(L.protect({[k]:75},area,1),1)
}

// Cible unique, assez résistante pour encaisser le geste, l'Écho et le sort.
// Le sort déclenche aussi Foudre noire. Le bonus de vent est majoré à Vesper.
for(const hero of [0,1,2]){
 const o=piece(18,[['wind',11],['fire',10],['resEarth',16]]);
 const kit=G.snapshot({...P.data,hero,stash:[o],worn:[18,1,2]});
 const r=V.start(42,0,[],kit),events=[];
 r.delay=0;V.step(r,idle);r.enemies.length=1;
 const target=r.enemies[0];
 Object.assign(target,{x:r.x+32,y:r.y,hp:500,max:500,delay:15,born:0});
 function act(action,ticks){
   for(let i=0;i<ticks;i++)V.step(r,i?idle:{...idle,[action]:true},(tag,x,y,n,kind)=>{
     if(tag==='damage')events.push([kind,n])
   })
 }
 act('attack',22);act('dash',54);
 if(hero===1){
   assert(r.guard>0);
   const hp=r.hp;
   r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});V.step(r,idle);
   assert.equal(r.guard,0);assert.equal(r.hp,hp)
 }
 r.powers=[2];act('wave',1);
 const base=hero===2?18:12,damage=n=>Math.round(n*1.265);
 const expected=[['hit',damage(base)],['echo',damage(base*.7*(hero===1?.85:1))],['wave',damage(36)],['zap',damage(12)]];
 assert.deepEqual(events,expected);
 assert.equal(target.hp,500-expected.reduce((sum,[,n])=>sum+n,0))
}

// Dans les cinq duels, une retouche suffit à cibler la faiblesse du gardien.
// L'atelier prête la pièce à chaque héros et ne valide aucune récompense.
for(const [area,[attack,weak]] of areas.entries()){
 const o=piece(18,[['attack',22],[L.resistKey(attack),25],['speed',11],['hp',35],['echo',35]]);
 for(const hero of [0,1,2]){
   const d={...copy(P.data),hero,stash:[o],worn:[18,1,2],rank:4,xp:18000,skill:'nova'};
   const before=copy(d),q=F.preview(d,o,4,weak),trial=F.trial(d,q,area);
   assert.equal(F.trial(d,q,5),null);
   assert(trial.practice&&trial.testForge);
   assert.equal(trial.loadout.area,area);
   assert.equal(trial.stats[weak],20);
   assert.equal(L.bonus(trial.stats,trial.loadout.area),30);
   assert.equal(trial.stats[L.resistKey(attack)],25);
   for(let i=0;i<60*90&&trial.stage==='combat';i++)V.step(trial,pilot(trial));
   assert.equal(trial.stage,'won');assert.equal(trial.kills,1);
   assert(!trial.earned&&!trial.finds?.length&&!trial.crystals.length);
   assert.equal(G.finish(d,trial),null);assert.deepEqual(d,before)
 }
}

// Ramasser une vraie pièce élémentaire, l'équiper dans la salle et recharger.
// Le sac et la copie portée doivent conserver strictement les mêmes propriétés.
{
 const d=P.data;
 d.stash=[piece(18,[['wind',11],['fire',10],['resEarth',16]])];d.worn[0]=18;
 const kit=G.snapshot(d);
 let seed=1;
 for(;seed<5000;seed++){
   const o=L.roll({seed,kills:1,loadout:kit},{id:1,type:'crab'});
   if(o?.mods.some(([k])=>keys.includes(k)))break
 }
 assert(seed<5000);
 const r=d.run=V.start(seed,0,[],kit);d.attempts++;
 r.delay=0;V.step(r,idle);
 Object.assign(r.enemies[0],{x:r.x+28,y:r.y,hp:1,born:0});
 V.step(r,{...idle,wave:true});
 for(let i=0;i<90&&!r.finds?.length;i++)V.step(r,idle);
 const item=r.finds[0],previous=copy(r.stats);
 assert(G.equipFind(d,r,item.id));
 assert.deepEqual(r.stats,G.stats(C.replace(kit,item)));
 const profile=JSON.parse(P.exportJSON()),storage=new Map();
 assert.equal(profile.version,7);
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 profile.data.run.stats.fire=999;
 assert(load({localStorage}).P.importJSON(JSON.stringify(profile),V.valid));
 const restored=load({localStorage}).P;
 assert(V.valid(restored.data.run));assert.deepEqual(restored.data,d);
 for(const change of [
   file=>file.stash[0].mods[0][1]=14,
   file=>file.stash[0].mods[1][0]='mist',
   file=>file.stash[0].mods[2][1]=16.5,
   file=>file.run.finds[0].mods[0][1]=999,
   file=>file.run.loadout.gear[L.kind(item)][2].mods[0][1]=999
 ]){
   const broken=copy(profile);change(broken.data);
   assert(!restored.importJSON(JSON.stringify(broken),V.valid));assert.deepEqual(restored.data,d)
 }
 for(let i=0;i<60;i++){V.step(r,idle);V.step(restored.data.run,idle)}
 assert.deepEqual(restored.data.run,r);
 assert(G.restoreGear(d,r,item.id));assert.deepEqual(r.stats,previous)
}
console.log('Éléments · '+rolls.size+' combinaisons tirées, forge, résistances des cinq secteurs, coups des trois héros, 15 duels et reprise validés.');
