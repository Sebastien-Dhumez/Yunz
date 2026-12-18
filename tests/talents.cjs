/* node tests/talents.cjs · Constellations et reprise d’un profil du schéma 7. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
// Même ordre que dans le HTML. La lecture du profil précède le sanctuaire.
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower}})');
const state=new Map(),storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v)};
const {P,G,T,V}=load({localStorage:storage}),d=P.data,t=G.talents;
const fresh=JSON.parse(P.exportJSON());
assert.equal(fresh.version,7);
assert(!('talents' in d));
assert(!('talents' in G.snapshot(d)));
assert.equal(t.mask(d,0),0);
assert(t.set(d,0,0));
assert.deepEqual(d,fresh.data);

// Tous les masques possibles, toutes les étapes de la progression.
const steps=[1,2,3,5,8,12],xp=[0,0];
for(let lv=1;lv<=20;lv++){
  xp[lv+1]=xp[lv]+80+(lv-1)*35;
  assert.equal(G.progression(xp[lv]).level,lv);
  assert.equal(G.progression(xp[lv+1]-1).level,lv);
  const limit=steps.filter(n=>n<=lv).length;
  assert.equal(t.budget(lv),limit);
  assert.equal(t.next(lv),steps[limit]??0);
  for(let m=0;m<512;m++){
    const bits=m.toString(2).padStart(9,'0'),cost=bits.split('1').length-1;
    const legal=cost<=limit&&[0,3,6].every(i=>!bits.slice(i,i+3).includes('10'));
    assert.equal(t.spent(m),cost);
    assert.equal(t.valid(m,lv),legal);
    for(let i=0;i<9;i++)assert.equal(t.has(m,i),bits[8-i]==='1');
  }
}
for(const m of [-1,1.25,2,3,7,9,512,2**32+1,Infinity,NaN,null,'1',true,[]]){
  assert(!t.set(d,0,m));
  assert(!G.valid({...G.snapshot(d),talents:m}));
}
for(const hero of [-1,1.5,3,null,'1'])assert(!t.set(d,hero,1));
assert.deepEqual(d,fresh.data);

// Les bonus viennent après l’équipement, sans cumul lors d’un recalcul.
const names=new Set();
for(const hero of [0,1,2]){
  const list=t.nodes(hero);
  assert.equal(t.value(hero,2),[30,35,25][hero]);
  assert.equal(t.value(hero,5),35);
  assert.equal(t.value(hero,8),[5,7,4][hero]);
  assert.equal(list.length,9);
  for(const node of list){
    assert(node.desc.length>0&&node.desc.length<=84);
    assert(node.name&&!names.has(node.name));
    names.add(node.name);
  }
  const kit={...G.outfit(hero,4),level:12},baseline=G.stats(kit);
  for(let m=0;m<512;m++){
    const set={...kit,talents:m};
    assert.equal(G.valid(set),t.valid(m,12));
    if(!G.valid(set))continue;
    const expected={...baseline};
    if(m&1)expected.attack+=[8,6,7][hero];
    if(m&2)expected.speed*=1-[7,6,8][hero]/100;
    if(m&8)expected.dash*=1-[10,12,8][hero]/100;
    if(m&16)expected.echo+=[20,25,15][hero]/100;
    if(m&64)expected.spell+=[12,10,15][hero];
    if(m&128)expected.cd*=1-[8,10,12][hero]/100;
    assert.deepEqual(G.stats(set),expected);
    assert.deepEqual(G.stats(kit),baseline);
  }
}

// Trois répartitions gratuites et indépendantes. Les deux parties en cours
// doivent rester intactes quand le héros change de talents au village.
d.xp=xp[3];
d.hero=1;
const before=structuredClone(d);
for(const [hero,m] of [7,56,448].entries()){
  assert(t.set(d,hero,m));
  const kit=G.snapshot(d,hero);
  assert.equal(kit.hero,hero);
  assert.equal(kit.talents,m);
  assert(G.valid(kit));
}
assert.deepEqual(d,{...before,talents:[7,56,448]});
d.attempts++;
d.run=V.start(306,d.rank,[],G.snapshot(d));
assert.equal(d.run.loadout.talents,56);
const tower=T.start(d,2);
assert.deepEqual(tower.loadout,T.kit(1,2));
assert(!('talents' in tower.loadout));
const active=structuredClone(d);
assert(t.set(d,1,0));
assert(!('talents' in G.snapshot(d)));
assert(t.set(d,1,73));
assert.deepEqual(d,{...active,talents:[7,73,448]});
assert(P.save());
assert.deepEqual(load({localStorage:storage}).P.data,d);
const imported=load({}).P;
assert(imported.importJSON(P.exportJSON(),V.valid));
assert.deepEqual(imported.data,d);

// Chaque import illégal est atomique. Les talents du départ et ceux de la
// prochaine expédition utilisent chacun le niveau qui leur correspond.
for(const talents of [null,5,[],{},[1,8],[1,8,64,0],['1',0,0],[1,null,0],
 [2,0,0],[1,8,128],[0,9,511],[512,0,0],[0,0,-1],[0,0,1.5]]){
  const file=JSON.parse(P.exportJSON());
  file.data.talents=talents;
  assert(!imported.importJSON(JSON.stringify(file),V.valid));
  assert.deepEqual(imported.data,d);
}
for(const patch of [
  a=>a.xp=0,
  a=>a.run.loadout.talents=4,
  a=>a.run.loadout.level=1,
  a=>a.run.loadout.level=20,
  a=>a.tower.run.loadout.talents=1
]){
  const file=JSON.parse(P.exportJSON());
  patch(file.data);
  assert(!imported.importJSON(JSON.stringify(file),V.valid));
  assert.deepEqual(imported.data,d);
}

// Si la copie principale est corrompue, reprendre le miroir valide.
const key='yunz.profile.v1',bad=JSON.parse(P.exportJSON());
bad.data.talents=[7,56,500];
state.set(key+'.backup',P.exportJSON());
state.set(key,JSON.stringify(bad));
assert.deepEqual(load({localStorage:storage}).P.data,d);

// Un ancien profil importé après un profil spécialisé repart sans talents.
for(const version of [6,7]){
  const old=structuredClone(fresh);
  old.version=version;
  if(version===6)old.data.worn.length=3;
  assert(imported.importJSON(P.exportJSON(),V.valid));
  assert(imported.importJSON(JSON.stringify(old),V.valid));
  assert.deepEqual(imported.data,fresh.data);
  assert(!('talents' in imported.data));
}
console.log('OK · Constellations, 512 masques sur 20 niveaux, 27 talents, équipement, Tour, reprises et migrations.');
