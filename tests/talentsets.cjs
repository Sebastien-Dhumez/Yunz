/* node tests/talentsets.cjs · Aube, Crépuscule et records de l’Éclipse. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower}})');
const state=new Map();
const read=store=>load({localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
const {P,G,T,V}=read(state),d=P.data,t=G.talents;
const fresh=P.exportJSON();

// Une simple consultation ou une valeur hors limites ne crée aucun champ.
for(const hero of [0,1,2]){
  assert.equal(t.active(d,hero),0);
  assert(t.activate(d,hero,0));
  assert.equal(t.mask(d,hero,1),0);
  assert(t.set(d,hero,0,1));
  assert(!t.set(d,hero,3,1)); // Deux points au niveau 1.
}
for(const bad of [-1,1.5,2,'1',true,NaN,null]){
  assert(!t.activate(d,0,bad));
  assert(!t.set(d,0,1,bad));
}
for(const hero of [-1,3,1.2,'1',false,null]){
  assert(!t.activate(d,hero,1));
  assert(!t.set(d,hero,1,1));
  assert(!t.record(d,hero,10));
}
for(const s of [-1,0,.001,10000.01,Infinity,NaN,'4',null])assert(!t.record(d,1,s));
assert.equal(P.exportJSON(),fresh);

// Au niveau 12 chaque répartition peut utiliser ses six points. Les trois
// héros du profil 0.17 conservent leurs talents de départ dans Aube.
d.xp=2805;
assert.equal(G.progression(d.xp).level,12);
d.hero=2;
const dawn=[63,455,504],dusk=[455,504,63];
for(const [hero,m] of dawn.entries())assert(t.set(d,hero,m));
d.attempts++;
d.run=V.start(180,d.rank,[],G.snapshot(d));
T.start(d,1);
const legacy=P.exportJSON(),original=JSON.parse(legacy).data;
assert.deepEqual(original.talents,dawn);
assert(!('dusk' in original));
assert(!('activeSets' in original));

// Activer un emplacement vide ne donne aucun bonus emprunté à l’autre.
assert(t.activate(d,2,1));
assert.equal(t.mask(d,2),0);
assert.equal(t.mask(d,2,0),dawn[2]);
assert(!('talents' in G.snapshot(d)));
assert(P.save());
assert.deepEqual(read(new Map(state)).P.data,d);
assert(t.set(d,2,dusk[2]));
for(const hero of [0,1])assert(t.set(d,hero,dusk[hero],1));
assert(t.activate(d,0,1));
assert.deepEqual(d.activeSets,[1,0,1]);
assert.deepEqual(d.dusk,dusk);
assert.deepEqual(d.talents,dawn);
assert.equal(d.hero,2);
for(const hero of [0,1,2]){
  const expected=hero===1?dawn[hero]:dusk[hero];
  assert.equal(t.mask(d,hero),expected);
  const kit=G.snapshot(d,hero);
  assert.equal(kit.talents,expected);
  assert.equal(V.belfry(hero).loadout.talents,expected);
  assert.equal(V.hunt(hero,3).loadout.talents,expected);
  assert(!('talents' in G.outfit(hero)));
}
assert.equal(V.start(181,d.rank,[],G.snapshot(d)).loadout.talents,dusk[2]);
assert.equal(d.run.loadout.talents,dawn[2]);
assert(!('talents' in d.tower.run.loadout));

// Seule une amélioration au centième près remplace le record du héros.
assert(t.record(d,1,10000));
assert(t.record(d,0,16.478));
assert(t.record(d,2,21.03));
assert(!t.record(d,0,16.476));
assert(!t.record(d,2,22));
assert(t.record(d,2,20.216));
assert.deepEqual(d.eclipse,[1648,1000000,2022]);
const {dusk:_,activeSets,eclipse,...rest}=d;
assert.deepEqual(rest,original);
assert(P.save());
assert.deepEqual(read(new Map(state)).P.data,d);
const imported=load({}).P,saved=P.exportJSON();
assert(imported.importJSON(saved,V.valid));
assert.deepEqual(imported.data,d);

// Un masque illégal dans une répartition inactive invalide aussi l’import.
const intact=imported.exportJSON();
function reject(change){
  const file=JSON.parse(saved);
  change(file.data);
  assert(!imported.importJSON(JSON.stringify(file),V.valid));
  assert.equal(imported.exportJSON(),intact);
}
for(const key of ['talents','dusk','activeSets','eclipse']){
  for(const a of [null,{},[],[0,0],[0,0,0,0],[0,null,0],[1,0,-1],['1',0,0],[0,1.5,0]])
    reject(o=>o[key]=a);
}
reject(o=>o.activeSets[1]=2);
reject(o=>o.eclipse[2]=1000001);
reject(o=>o.dusk[1]=128);
reject(o=>o.talents[0]=511);
reject(o=>{o.run=null;o.xp=0;o.talents=[1,8,64];o.dusk=[0,3,0]});
reject(o=>o.tower.run.loadout.talents=1);
const key='yunz.profile.v1',corrupt=JSON.parse(saved);
corrupt.data.activeSets=[1,0,42];
state.set(key,JSON.stringify(corrupt));
assert.deepEqual(read(new Map(state)).P.data,d);

// Réimporter une sauvegarde 0.17 rétablit Aube et efface les champs récents.
assert(imported.importJSON(legacy,V.valid));
assert.deepEqual(imported.data,original);
assert.equal(t.active(imported.data,2),0);
assert.equal(G.snapshot(imported.data).talents,dawn[2]);
assert(imported.importJSON(fresh,V.valid));
assert.deepEqual(imported.data,JSON.parse(fresh).data);
console.log('OK · Deux répartitions par héros, records de l’Éclipse, campagne, Tour et reprise du schéma 7.');
