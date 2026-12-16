/* node tests/profile.cjs · Horloge et stockage simulés, aucune dépendance. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname,'../src/profile.js'),'utf8');
let now = 1760000000000;
const clock = {now: () => now};
const advance = minutes => { now += minutes*60000; };
const mem = new Map();
const storage = {
  getItem: key => mem.get(key) ?? null,
  setItem: (key,value) => mem.set(key,String(value)),
  removeItem: key => mem.delete(key)
};
const load = (localStorage = storage) =>
  vm.runInNewContext(source + '\nProfile', {localStorage, Date:clock});
const waitOffline = minutes => {
  p.background();
  advance(minutes);
  p.foreground();
};
let p = load();
assert(p.available);
assert.equal(p.data.hero,0);
assert.deepEqual([...p.data.stars],[0,0,0,0]);
assert.equal(p.boat().unlocked,false);
waitOffline(12*60);
assert(!p.collect());
assert(p.unlockBoat());
assert(!p.unlockBoat());
assert.equal(p.boat().next,3600);
advance(60*24);
p.heartbeat();
p.foreground();
assert(!p.collect(), 'Le temps de jeu actif est exclu.');
waitOffline(90);
assert.equal(p.boat().shards,1);
assert.equal(p.boat().next,1800);
assert(p.collect());
assert(!p.collect());
waitOffline(30);
assert(p.collect());
assert.equal(p.data.shards,2);
assert.equal(p.data.shells,0);
p.background();
advance(3*60);
p.background();
p.heartbeat();
advance(60);
p.foreground();
p.foreground();
assert.equal(p.boat().shards,4);
assert.equal(p.boat().shells,1);
assert(p.collect());
waitOffline(8*60);
assert.equal(p.boat().shards,8);
assert.equal(p.boat().shells,1);
assert(p.collect());
waitOffline(36*60);
assert.equal(p.boat().shards,12);
assert.equal(p.boat().shells,2);
assert.equal(p.boat().next,0);
assert(p.collect());
assert.equal(p.data.shards,26);
assert.equal(p.data.shells,4);
assert(!p.collect());
waitOffline(-120);
assert(!p.collect());
p.background();
advance(65);
p = load();
assert.equal(p.boat().shards,1);
assert.equal(p.boat().next,3300);
assert(p.collect());
p = load();
assert(!p.collect());
assert(p.dye());
assert.equal(p.data.blue,true);
assert.equal(p.data.shells,2);
assert(!p.dye());
advance(1);
assert(p.dye());
assert.equal(p.data.blue,false);
assert.equal(p.data.shells,2);
p.data.shards=100;
for (const [rank,balance] of [[1,80],[2,50],[3,0]]) {
  advance(1);
  assert(p.upgrade());
  assert.equal(p.data.rank,rank);
  assert.equal(p.data.shards,balance);
  assert(!p.upgrade());
}
p.data.shards=99;
advance(1);
assert(!p.upgrade(),'Le quatrième rang exige 100 fragments.');
p.data.shards=100;
assert(p.upgrade());
assert.equal(p.data.rank,4);
assert.equal(p.data.shards,0);
assert.equal(p.data.skill,'burst','Le rang 4 donne le choix de la compétence.');
p.data.shards=100;
advance(1);
assert(!p.upgrade(),'Le rang 4 est le dernier rang disponible.');
p.data.skill='nova';
p.data.run={room:3,hp:54,seed:4123,powers:['sel'],trial:{x:50}};
p.data.settings.music=0;
assert(p.save());
const original = p.exportJSON();
p=load();
assert.equal(p.data.run.trial.x,50);
assert.equal(p.data.settings.music,0);
const before = p.exportJSON();
for(const invalid of ['{', '{}', original.replace('"rank": 4','"rank": 5'),
     original.replace('"blue": false','"blue": "false"'),
     original.replace('"shellMs":','"__proto__":')]) {
  assert(!p.importJSON(invalid,()=>true));
  assert.equal(p.exportJSON(),before);
}
assert(!p.importJSON(original,()=>false));
assert.equal(p.exportJSON(),before);
p.data.run=null;
const data=p.data, settings=data.settings;
assert(p.importJSON(original,r=>r.trial.x===50));
assert.equal(data,p.data);
assert.equal(settings,p.data.settings);
assert.equal(data.run.room,3);
mem.set('yunz.profile.v1','{');
p = load();
assert.equal(p.data.shards,100,'Récupération du miroir');
const otherTab=load();
otherTab.data.shards=123;
assert(otherTab.save());
assert(!p.save(),'Pas de réécriture après une mise à jour concurrente.');
assert.equal(load().data.shards,123);
p=load({getItem(){throw Error('disabled')}});
assert(!p.available);
p.data.shards=20;
assert(p.upgrade());
assert.equal(p.data.rank,1);
p=load({getItem(){return null},setItem(){throw Error('quota')}});
assert(!p.available);
assert(p.importJSON(original,()=>true));
assert.equal(p.data.shards,100);
assert.equal(p.data.skill,'nova');
console.log('OK · Reliquaire, temps actif, plafonds, teinture, rangs, validation JSON, miroir et stockage indisponible.');

// Profil de la première version avec une partie en cours et du butin en attente.
const legacy = {
  version: 1, revision: 42, savedAt: now,
  data: {
    rank: 3, shards: 65, shells: 2, blue: true, unlockedBlue: true,
    wins: 7, attempts: 13, run: {room:3,hp:54,seed:4123,powers:['sel'],trial:{x:50}},
    lastTrio:[0,1,3], settings:{music:0,effects:.8,ambient:.4,muted:false,
      left:true,reduced:false,aim:true,large:false,vibe:false,low:false}
  },
  cargo:{unlocked:true,crystalMs:1800000,shellMs:19800000}
};
const textV1=JSON.stringify(legacy);
mem.set('yunz.profile.v1',textV1);
advance(30);
p=load();
const migrated=JSON.parse(p.exportJSON());
assert.equal(migrated.version,3);
for(const [key,value] of Object.entries(legacy.data)) assert.deepEqual(migrated.data[key],value);
assert.deepEqual(migrated.data.stars,[7,0,0,0]);
assert.equal(migrated.data.hero,0);
assert.equal(migrated.data.xp,0);
assert.equal(migrated.data.magnet,0);
assert.equal(migrated.data.sector,0);
assert.equal(migrated.data.skill,'burst');
assert.deepEqual(migrated.data.bag,[0,1,2].map(id=>({id,level:0,locked:false})));
assert.deepEqual(migrated.data.worn,[0,1,2]);
assert.equal(p.boat().shards,1);
assert.equal(p.boat().shells,1);
assert(p.collect());
p=load();
assert.equal(p.data.shards,66);
assert.equal(p.data.shells,3);
assert(!p.collect(),'La migration ne réattribue pas le butin.');
assert(p.importJSON(textV1,r=>JSON.stringify(r)===JSON.stringify(legacy.data.run)));
assert.equal(p.data.shards,65);
assert(!p.collect(),'La date de l’export ne crée pas de ressources.');
assert.deepEqual(JSON.parse(p.exportJSON()).data,migrated.data);

p.data.shards=150;
assert(p.upgrade());
p.data.skill='nova';
p.data.xp=1300;
p.data.magnet=3;
p.data.sector=2;
p.data.stars=[7,2,1,0];
p.data.wins=10;
p.data.bag.push({id:11,level:3,locked:true});
p.data.worn=[0,-1,11];
assert(p.save());
const newData=JSON.parse(p.exportJSON()).data;
p=load();
assert.deepEqual(JSON.parse(p.exportJSON()).data,newData);
// Le schéma 2 couvre à la fois les profils précédant l’Aimant et la 0.4.1.
const legacy2=JSON.parse(p.exportJSON());
legacy2.version=2;
delete legacy2.data.hero;
legacy2.data.stars.pop();
const exportV2=JSON.stringify(legacy2);
mem.set('yunz.profile.v1',exportV2);
p=load();
assert.deepEqual(JSON.parse(p.exportJSON()).data,newData);
const beforeCrystals=JSON.parse(exportV2);
delete beforeCrystals.data.magnet;
assert(p.importJSON(JSON.stringify(beforeCrystals),()=>true));
assert.equal(p.data.magnet,0);
assert(p.importJSON(exportV2,()=>true));
assert.deepEqual(JSON.parse(p.exportJSON()).data,newData);
for(const edit of [d=>d.stars.push(0),d=>d.sector=3,d=>d.bag[1].id=12]){
  const file=JSON.parse(exportV2);
  edit(file.data);
  assert(!p.importJSON(JSON.stringify(file),()=>true),String(edit));
  assert.deepEqual(JSON.parse(p.exportJSON()).data,newData);
}

p.data.hero=1;
p.data.sector=3;
for(const id of [12,13,14]) p.data.bag.push({id,level:3,locked:true});
p.data.worn=[12,13,14];
p.data.stars[3]++;
p.data.wins++;
assert(p.save());
const forgeData=JSON.parse(p.exportJSON()).data;
p=load();
assert.deepEqual(JSON.parse(p.exportJSON()).data,forgeData);
const exportV3=p.exportJSON();
for(const edit of [
  d=>d.run.practice=true,
  d=>delete d.hero, d=>d.hero=-1, d=>d.hero=2, d=>d.hero='1', d=>d.hero=.5,
  d=>delete d.magnet,
  d=>d.magnet=-1, d=>d.magnet=4, d=>d.magnet=1.5, d=>d.magnet=null,
  d=>delete d.xp, d=>d.xp=-1, d=>d.xp=2.2, d=>d.sector=4, d=>d.sector='1',
  d=>d.stars=[7,2,1], d=>d.stars=[1,-1,3,1], d=>d.stars=[4,5,1,0.5],
  d=>d.stars=[7,2,0,0], d=>d.stars.push(0),
  d=>d.skill='unknown', d=>d.rank=3, d=>d.bag=null, d=>d.bag.push(d.bag[0]),
  d=>d.bag[0].level=4, d=>d.bag[1].id=15, d=>d.bag[2].locked=0,
  d=>d.worn=[0,1], d=>d.worn=[0,1,8], d=>d.worn=[0,2,1], d=>d.worn=[0,-2,11]
]) {
  const file=JSON.parse(exportV3);
  edit(file.data);
  assert(!p.importJSON(JSON.stringify(file),()=>true),String(edit));
  assert.equal(p.exportJSON(),exportV3);
}
assert(!p.importJSON(textV1.replace('"rank":3','"rank":4'),()=>true));
assert(!p.importJSON(exportV3.replace('"version": 3','"version": 4'),()=>true));
assert.equal(p.exportJSON(),exportV3);
assert(p.importJSON(exportV2,()=>true));
assert.deepEqual(JSON.parse(p.exportJSON()).data,newData);
assert(p.importJSON(exportV3,()=>true));
assert.deepEqual(JSON.parse(p.exportJSON()).data,forgeData);
console.log('OK · Migrations v1 et v2, import v3, partie conservée, 4 secteurs, 2 héros, expérience, rang 4, compétence et équipement.');
