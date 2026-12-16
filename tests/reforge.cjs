/* node tests/reforge.cjs · Forge des braises, essais libres et parties suspendues. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','compare','reforge'].map(src).join('\n')+
 '\nreturn {P:Profile,L:Loot,T:Tower,G:RPG,V:Voyage,C:Compare,F:Reforge}})');
const {P,L,T,G,V,C,F}=load({}),pilot=require('./towerpilot.cjs')(V);
const copy=o=>JSON.parse(JSON.stringify(o)),idle={x:0,y:0};
const engrave=[8,14,24,40,65],polish=[5,9,16,26,42];
const keys=['attack','speed','echo','spell','dash','cd','hp','heal',...L.elements,...L.elements.map(L.resistKey),...Object.keys(L.runes)];
function rejected(d,q){
 const before=copy(d);
 assert.equal(F.commit(d,q),false);
 assert.deepEqual(d,before)
}

// Construire les attentes à partir des valeurs acceptées à l'import,
// sans dépendre de l'ordre des choix ni des tables internes de la forge.
const pieces=new Map(),loadout=G.snapshot(P.data);
for(let seed=1;seed<=10000&&pieces.size<30;seed++){
 const item=L.roll({seed,kills:6,loadout},{id:6,type:'crab'});
 pieces.set(6*item.tier+L.kind(item),item)
}
assert.equal(pieces.size,30);
let checked=0;
for(const item of pieces.values()){
 const {tier,id}=item,slot=L.kind(item);
 for(const [index,[current,value]] of item.mods.entries()){
   const choices=F.options(item,index);
   assert.equal(new Set(choices.map(o=>o.key)).size,choices.length);
   for(const key of keys){
     const candidate=copy(item),allowed=[];
     for(let v=1;v<=60;v++){
       candidate.mods[index]=[key,v];
       if(L.valid(candidate))allowed.push(v)
     }
     const d=copy(P.data),piece=copy(item),same=key===current;
     d.stash.push(piece);d.hero=slot%3;d.shards=same?polish[tier]:engrave[tier];
     const choice=choices.find(o=>o.key===key),max=allowed.at(-1);
     if(!allowed.length||same&&value===max){
       assert.equal(choice,undefined);
       assert.equal(F.preview(d,piece,index,key),null);
       continue
     }
     const next=same?max:Math.floor((allowed[0]+max)/2);
     assert.deepEqual(choice,{key,value:next,cost:d.shards,polish:same});
     candidate.mods[index]=[key,next];
     const before=copy(d),q=F.preview(d,piece,index,key);
     assert.deepEqual(d,before);
     assert.deepEqual(q.before,item);assert.deepEqual(q.after,candidate);
     assert.notEqual(q.before,piece);assert.notEqual(q.after,piece);
     for(const [i,pair] of piece.mods.entries()){
       assert.notEqual(q.before.mods[i],pair);assert.notEqual(q.after.mods[i],pair)
     }
     assert.equal(q.index,index);assert.equal(q.key,key);
     assert.equal(q.cost,d.shards);assert.equal(q.polish,same);
     const worn=d.worn.slice();worn[slot]=id;
     assert.deepEqual(q.rows,C.rows(G.snapshot({...d,worn}),candidate,d.rank));
     assert.equal(F.commit(d,q),true);
     assert.deepEqual(d,{...before,shards:0,stash:[candidate]});
     assert(L.valid(d.stash[0]));
     if(same)assert.equal(F.preview(d,d.stash[0],index,key),null);
     checked++
   }
 }
}

function prepare(d){
 const piece={...L.sample(2),level:2,locked:true};
 const armor={id:37,level:1,locked:false,tier:4,name:1,
   mods:[['heal',9],['dash',15],['hp',32],['cd',15],['speed',10]]};
 assert(L.valid(armor));
 Object.assign(d,{shards:120,rank:4,skill:'nova',xp:1980,stars:[1,1,1,1,0],wins:4,sector:4,
   hero:2,stash:[piece,armor],worn:[piece.id,armor.id,2,-1,-1,-1,-1]});
 return d
}
const quote=d=>F.preview(d,d.stash[0],0,'cd');
// Un exemple est disponible dès le premier lancement, même sans fragments.
// Fermer le duel ou le perdre laisse le profil de départ intact.
for(let tier=0;tier<5;tier++){
 const novice=copy(P.data),sample=L.sample(tier),choice=F.options(sample,0).find(o=>!o.polish);
 const demo=F.preview(novice,sample,0,choice.key),trial=F.trial(novice,demo);
 assert(trial.practice&&trial.testForge);
 assert.deepEqual(trial.loadout.gear[sample.id%3][2],demo.after);
 if(!tier){
   for(let i=0;i<60*90&&trial.stage==='combat';i++)V.step(trial,idle);
   assert.equal(trial.stage,'lost');assert.equal(G.finish(novice,trial),null)
 }
 assert.deepEqual(novice,P.data);
 novice.shards=120;rejected(novice,demo)
}
const d=prepare(P.data),piece=d.stash[0];
for(const item of [null,d.bag[0],{...piece,tier:5},{...piece,mods:[['attack',0]]}]){
 assert.deepEqual(F.options(item,0),[]);
 assert.equal(F.preview(d,item,0,'cd'),null)
}
for(const index of [-1,.5,3,'0',NaN]){
 assert.deepEqual(F.options(piece,index),[]);
 assert.equal(F.preview(d,piece,index,'cd'),null)
}
for(const key of ['heal','speed','unknown','__proto__',null])assert.equal(F.preview(d,piece,0,key),null);
rejected(d,null);rejected(d,{});
rejected(d,copy(quote(d)));
rejected(copy(d),quote(d));
// Un exemple peut être identique en tous points à une pièce possédée.
const twin=F.preview(d,copy(piece),0,'cd');
assert(F.trial(d,twin).practice);rejected(d,twin);
const poor=copy(d);poor.shards=23;
const tooDear=quote(poor);
assert(F.trial(poor,tooDear).practice);
rejected(poor,tooDear);
// Les devis obsolètes et les altérations ne doivent ni coûter ni créditer.
for(const mutate of [
 p=>p.shards=23,p=>p.stash.shift(),p=>p.stash[0].level++,p=>p.stash[0].mods[0][1]++,
 p=>p.stash[0].locked=false,p=>p.worn[0]=0,p=>p.worn[1]=1,p=>p.stash[1].level++,
 p=>p.hero=1,p=>p.skill='burst',p=>p.xp=0,p=>p.rank=3
]){
 const profile=copy(d),q=quote(profile);
 mutate(profile);rejected(profile,q)
}
for(const mutate of [
 q=>q.cost=0,q=>q.polish=true,q=>q.key='spell',q=>q.index=1,q=>q.before.level++,
 q=>q.after.mods[0][1]++,q=>q.after.locked=false,q=>q.rows.length=0
]){
 const before=copy(d),q=quote(d);
 mutate(q);assert.deepEqual(d,before);
 assert.equal(F.trial(d,q),null);rejected(d,q)
}

// Une campagne et une ascension existent déjà. Leur équipement et les
// tirages des combats restent ceux du départ, y compris à la reprise.
d.hero=1;d.run=V.start(142,d.rank,[],G.snapshot(d));d.attempts++;
T.start(d,0);
for(let i=0;i<70;i++){V.step(d.run,idle);V.step(d.tower.run,idle)}
const start=copy(d);
for(const hero of [0,1,2]){
 d.hero=hero;
 const before=copy(d),q=quote(d),trial=F.trial(d,q);
 assert(trial.practice&&trial.testForge);
 assert.equal(trial.room,5);assert.equal(trial.loadout.area,0);
 assert.equal(trial.loadout.hero,hero);assert.equal(trial.loadout.skill,'nova');
 assert.equal(trial.rank,d.rank);assert.equal(trial.loadout.level,10);
 assert.deepEqual(trial.queue,['b']);assert(!trial.contracts);
 assert(!V.valid(trial));
 const expected=G.snapshot({...d,stash:[q.after,d.stash[1]]});
 assert.deepEqual(trial.loadout.gear,expected.gear);
 assert.notEqual(trial.loadout.gear[0][2],q.after);
 assert.notEqual(trial.loadout.gear[1][2],d.stash[1]);
 assert.deepEqual(trial.stats,G.stats(expected));assert.equal(trial.maxHP,110+trial.stats.hp);
 assert.deepEqual(q.rows,C.rows(G.snapshot(d),q.after,d.rank));
 assert.equal(q.rows.find(o=>o.key==='cd').after,'5,53 s');
 if(hero===2)assert.equal(q.rows.find(o=>o.key==='attack').label,'Dégâts de tir');
 assert.deepEqual(F.trial(d,q),trial);
 for(let i=0;i<60*90&&trial.stage==='combat';i++)V.step(trial,pilot(trial));
 assert.equal(trial.stage,'won');assert.equal(trial.kills,1);
 assert.equal(trial.earned,0);assert.equal(trial.collected,0);
 assert(!trial.ground?.length&&!trial.finds?.length&&!trial.crystals.length);
 assert.equal(G.finish(d,trial),null);assert.equal(T.finish(d,trial),null);
 assert.deepEqual(d,before)
}
const q=quote(d),before=copy(d);
assert(F.commit(d,q));
assert.deepEqual(d,{...before,shards:96,stash:[q.after,before.stash[1]]});
assert.deepEqual(d.run,start.run);assert.deepEqual(d.tower,start.tower);
assert.equal(G.change(d,'salvage',piece.id),false);
assert.deepEqual(G.snapshot(d).gear[0][2],q.after);
rejected(d,q);
const fresh=load({}).P,file=JSON.parse(P.exportJSON());
assert.equal(file.version,7);
assert(fresh.importJSON(P.exportJSON(),V.valid));assert.deepEqual(fresh.data,d);
// L'import remplace les objets de la réserve même si leurs valeurs sont
// identiques. Un formulaire ouvert avant cet import ne peut plus débiter.
const old=quote(fresh.data);
assert.equal(old.cost,polish[2]);
assert(fresh.importJSON(fresh.exportJSON(),V.valid));
assert.equal(F.trial(fresh.data,old),null);rejected(fresh.data,old);
file.data.stash[0].mods[0]=file.data.stash[0].mods[1];
assert(!fresh.importJSON(JSON.stringify(file),V.valid));assert.deepEqual(fresh.data,d);
for(const run of [d.run,d.tower.run]){
 const restored=run.tower?fresh.data.tower.run:fresh.data.run;
 for(let i=0;i<120;i++){const input=pilot(run);V.step(run,input);V.step(restored,input)}
 assert.deepEqual(restored,run)
}
console.log('Forge des braises · '+checked+' modifications sur 30 combinaisons de type et de rareté, essais des trois héros, devis et reprise simultanée de la campagne et de la Tour validés.');
