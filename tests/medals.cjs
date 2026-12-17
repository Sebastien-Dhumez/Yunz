/* node tests/medals.cjs · Le meilleur résultat survit à la reprise et à l'import. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower}})');
const state=new Map(),storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v),removeItem:k=>state.delete(k)};
const {P,G,T,V}=load({localStorage:storage});
const d=P.data;
assert.equal(new Set(d.hunts).size,3);
assert(d.hunts.every(row=>row.length===11&&row.every(n=>n===0)));
d.attempts++;
d.run=V.start(22,d.rank,[],G.snapshot(d));
T.start(d,2);
const legacy=JSON.parse(P.exportJSON());
delete legacy.data.hunts;
const pilot=require('./towerpilot.cjs')(V);
assert(!P.medal(d.run)&&!P.medal(d.tower.run)&&!P.medal(V.practice()));
const fight=V.hunt(2,0,G.snapshot(d),d.rank);
assert(!P.medal(fight));
for(let t=0;t<60*90&&fight.stage==='combat';t++)V.step(fight,pilot(fight));
assert.equal(fight.stage,'won');
assert.equal(fight.untouched,true);
assert(P.medal({...fight,untouched:false}));
assert.equal(d.hunts[2][0],1);
assert(P.medal(fight));
assert(!P.medal(fight));
assert(!P.medal({...fight,untouched:false}));
assert(!P.medal({...fight,hunt:11}));
assert(!P.medal({...fight,hunt:9,stage:'lost'}));
assert.equal(d.hunts.flat().reduce((s,n)=>s+n),2);
const reloaded=load({localStorage:storage}).P;
assert.deepEqual(reloaded.data,d);
const imported=load({}).P;
assert(imported.importJSON(P.exportJSON(),V.valid));
assert.deepEqual(imported.data,d);
for(const value of [false,null,[],[1,2],[[1],[1],[1]],d.hunts.map(a=>[...a.slice(0,10),3])]){
  const file=JSON.parse(P.exportJSON());file.data.hunts=value;
  assert(!imported.importJSON(JSON.stringify(file),V.valid));
  assert.deepEqual(imported.data,d)
}
assert(imported.importJSON(JSON.stringify(legacy),V.valid));
assert(imported.data.hunts.flat().every(n=>n===0));
const {hunts,...other}=imported.data;
assert.deepEqual(other,legacy.data);
console.log('OK · Médailles des 3 héros, victoire sans dégâts, import v7, campagne et Tour préservées.');
