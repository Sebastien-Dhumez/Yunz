/* node tests/watch.cjs · Records du Clocher et préférence des Ailes du guet. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower}})');
const state=new Map(),storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v)};
const {P,G,T,V}=load({localStorage:storage}),d=P.data;
const blank={times:[0,0,0],full:[0,0,0],wings:false};
assert.deepEqual(d.watch,blank);
assert(!P.toggleWings());

// Le profil antérieur au Clocher contient déjà deux parties et une médaille.
d.hunts[2][10]=1;
d.attempts++;
d.run=V.start(22,d.rank,[],G.snapshot(d));
T.start(d,2);
const legacy=JSON.parse(P.exportJSON());
delete legacy.data.watch;
assert.equal(legacy.version,7);
assert.equal(P.watch(d.run),null);
assert.equal(P.watch(d.tower.run),null);
const r=V.belfry(1,G.snapshot(d),d.rank),pilot=require('./towerpilot.cjs')(V);
assert.equal(P.watch(r),null);
for(let t=0;t<60*90&&r.stage==='combat';t++)V.step(r,pilot(r));
assert.equal(r.stage,'won');
const saved=P.exportJSON();
for(const patch of [
  {practice:1},{testForge:false},{wave:1},{stage:'lost'},{tower:1},{hunt:0},
  {time:0},{time:-1},{time:Infinity},{time:NaN},{time:'1'},{time:Number.MAX_SAFE_INTEGER},
  {belfry:null},{belfry:{evaded:true,silenced:1}},{loadout:{hero:3}}
])assert.equal(P.watch({...r,...patch}),null);
assert.equal(P.exportJSON(),saved);

// Deux actions réussies sur des essais distincts ne suffisent pas.
const finish=(hero,time,evaded=true,silenced=true)=>
  P.watch({...r,loadout:{...r.loadout,hero},time,belfry:{evaded,silenced}});
const unchanged={record:false,fullRecord:false,unlocked:false};
assert.deepEqual(finish(1,5.257,true,false),{...unchanged,record:true});
assert.deepEqual(finish(1,6,false,true),unchanged);
assert.equal(d.watch.times[1],526);
assert(!P.toggleWings());
assert(r.belfry.evaded&&r.belfry.silenced);
const realTime=Math.round(r.time*100);
assert.deepEqual(P.watch(r),{record:realTime<526,fullRecord:true,unlocked:true});
assert.equal(d.watch.full[1],realTime);
assert(d.watch.wings);
const won=P.exportJSON();
assert.deepEqual(P.watch(r),unchanged);
assert.equal(P.exportJSON(),won);
assert(P.toggleWings());
assert(!d.watch.wings);
assert.deepEqual(finish(1,6),{...unchanged,fullRecord:realTime>600});
for(const hero of [0,2])assert.deepEqual(finish(hero,7+hero),{record:true,fullRecord:true,unlocked:false});
assert.deepEqual(finish(0,4,false,false),{...unchanged,record:true});
assert.deepEqual(d.watch,{times:[400,Math.min(526,realTime),900],full:[700,Math.min(600,realTime),900],wings:false});
const {watch,...other}=d;
assert.deepEqual(other,legacy.data);
assert.deepEqual(JSON.parse(P.exportJSON()).cargo,legacy.cargo);
assert.deepEqual(load({localStorage:storage}).P.data,d);
const imported=load({}).P;
assert(imported.importJSON(won,V.valid));
assert(imported.data.watch.wings);
assert(imported.importJSON(P.exportJSON(),V.valid));
assert.deepEqual(imported.data,d);
assert(imported.toggleWings() && imported.data.watch.wings);
assert(imported.toggleWings() && !imported.data.watch.wings);

// Un import invalide ne doit pas écraser le profil courant.
for(const invalid of [
  null,[],{}, {...blank,wings:1}, {...blank,wings:true}, {...blank,full:[300,0,0]},
  {...watch,times:[0,2]}, {...watch,times:[1,2,-3]}, {...watch,full:[700,600,830]},
  {...watch,full:[700.5,600,900]}, {...watch,full:[700,600,'900']},
  {...watch,times:[0,1,Number.MAX_SAFE_INTEGER+1]}, {...watch,other:true}
]){
  const file=JSON.parse(P.exportJSON());
  file.data.watch=invalid;
  assert(!imported.importJSON(JSON.stringify(file),V.valid));
  assert.deepEqual(imported.data,d)
}
assert(imported.importJSON(JSON.stringify(legacy),V.valid));
assert.deepEqual(imported.data,{...legacy.data,watch:blank});
assert(!imported.toggleWings());
console.log('OK · Clocher, chronos des trois héros, victoire complète, ailes, import v7 et parties suspendues.');
