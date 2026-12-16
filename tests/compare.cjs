/* node tests/compare.cjs · Comparaison sans écriture dans le profil ou le combat. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {C,G,L,V}=vm.runInThisContext('(()=>{'+
  ['world','shards','loot','contracts','rpg','arcana','voyage','compare'].map(source).join('\n')+
  '\nreturn {C:Compare,G:RPG,L:Loot,V:Voyage}})()');
const fixed=(id,level=0)=>({id,level,locked:false});
const entry=o=>G.generated(o)?[o.id,o.level,o]:[o.id,o.level];
const item=(id,tier,mods,level=0)=>{
  const o={id,tier,mods,name:2,level,locked:false};
  assert.ok(L.valid(o));
  return o
};
const short=rows=>Object.fromEntries(rows.map(o=>[o.key,[o.before,o.after,o.delta,o.good]]));
const initial=V.start(8).loadout;

for(const o of [null,fixed(-1),fixed(0),fixed(1),fixed(2)]){
  assert.deepEqual(C.effects(o),[]);
  assert.deepEqual(C.rows(initial,o),[]);
}
assert.deepEqual(C.pairedEffects(fixed(7),fixed(10)),[
  ['+20 PV max.','+30 PV max.'],['+5 PV / 5 ennemis',undefined],[undefined,'−2 dégâts reçus par coup']
]);
assert.deepEqual(C.effects(fixed(0,3)),['+12 % lame']);
assert.deepEqual(C.effects(fixed(7,2)),['+32 PV max.','+5 PV / 5 ennemis']);
assert.deepEqual(C.effects(fixed(9)),['+20 % lame','+2 PV au 3ᵉ coup (délai 2 s)']);
assert.deepEqual(C.effects(fixed(10)),['+30 PV max.','−2 dégâts reçus par coup']);
assert.deepEqual(C.effects(fixed(11)),['+35 % Échos','−20 % recharge esquive']);
assert.deepEqual(C.effects(fixed(14,3)),['+21 % sort','+40 % Échos','−20 % recharge du sort']);
assert.deepEqual(short(C.rows(initial,fixed(9))),{
  attack:['100 %','120 %','+20 pts',true],leech:['Non','Oui','Acquis',true]
});
const empty={...initial,gear:[[-1,0],[-1,0],[-1,0]]};
assert.deepEqual(short(C.rows(empty,fixed(4),1)),{hp:['110 PV','128 PV','+18 PV',true]});
assert.deepEqual(short(C.rows(initial,fixed(1,1))),{hp:['100 PV','106 PV','+6 PV',true]});
assert.deepEqual(short(C.rows(initial,fixed(8),0,[5])),{cd:['5 s','4 s','−1 s',true]});

// Une pièce affiche son bonus. Sur le héros, on lit le multiplicateur
// critique et le coût restant, avec la bonne couleur pour une réduction.
for(const [key,{name,unit}] of Object.entries(L.runes)){
  const value=L.range(key,0)[0],o=item(33,0,[[key,value]]);
  const line=C.rows(initial,o).find(v=>v.key===key);
  const before=key==='critDmg'?150:key==='cost'?100:0;
  assert.equal(line.label,name);
  assert.equal(line.before,before+' '+unit);
  assert.equal(line.after,(before+(key==='cost'?-value:value))+' '+unit);
  assert.ok(line.good&&line.delta.startsWith(key==='cost'?'−':'+'));
  assert.deepEqual(C.effects(o),[L.describe(key,value)]);
  assert.deepEqual(C.pairedEffects(o,null),[[L.describe(key,value),undefined]]);
  const removed=C.rows(C.replace(initial,o),fixed(0)).find(v=>v.key===key);
  assert.ok(!removed.good&&removed.before===line.after&&removed.after===line.before);
}
const vamp=(id,amount)=>item(id,4,[['omni',amount],['fire',18],['water',18],['wind',18],['earth',18]]);
const vampKit={...initial,gear:[vamp(33,6),vamp(37,6),vamp(41,6)].map(entry)};
assert.equal(G.stats(vampKit).omni,12);
assert.ok(!C.rows(vampKit,fixed(0)).some(v=>v.key==='omni'),'Le plafond masque la perte excédentaire');
assert.deepEqual(short(C.rows(C.replace(vampKit,fixed(0)),fixed(1))).omni,['12 %','6 %','−6 pts',false]);
const fastSpell=item(33,2,[['cost',5],['energy',10],['cd',7]]);
assert.deepEqual(short(C.rows(initial,fastSpell)),{
  cd:['6 s','4,82 s','−1,18 s',true],
  energy:['0 %','10 %','+10 pts',true],
  cost:['100 %','95 %','−5 pts',true]
});

// Les pièces combinent des bonus générés, la forge et les propriétés
// de collection. La comparaison sous Poigne du vide inclut le délai de Nova.
const weapon=item(33,2,[['attack',12],['speed',5],['echo',15]],1);
const armor=item(37,4,[['heal',9],['dash',15],['hp',32],['cd',12],['speed',10]],1);
const charm=item(41,3,[['spell',18],['echo',23],['attack',14],['cd',9]],2);
const profile={stash:[armor,charm],bag:[fixed(9,2)],worn:[9,37,41],xp:1980,skill:'nova',sector:0};
const r=V.start(144,4,[],G.snapshot(profile));
assert.equal(r.loadout.level,10);
r.finds=[weapon];r.powers=[1,5];r.hp=72;
profile.run=r;
const saved=JSON.stringify(profile);
const preview=C.rows(r.loadout,weapon,r.rank,r.powers);
assert.deepEqual(C.effects(weapon),['+16 % lame','+15 % Échos','−5 % durée de frappe']);
assert.deepEqual(short(preview),{
  attack:['160 %','148 %','−12 pts',false],echo:['123 %','138 %','+15 pts',true],
  speed:['90 %','85,5 %','−4,5 pts',true],leech:['Oui','Non','Perdu',false]
});
assert.equal(JSON.stringify(profile),saved);
assert.ok(G.equipFind(profile,r,weapon.id));
assert.equal(preview.find(o=>o.key==='attack').after,r.stats.attack+' %');
assert.equal(r.hp,72);
assert.deepEqual(C.rows(r.loadout,weapon,r.rank,r.powers),[]);
assert.deepEqual(short(C.rows(r.loadout,fixed(14,1),r.rank,r.powers)),{
  attack:['148 %','134 %','−14 pts',false],echo:['138 %','155 %','+17 pts',true],
  spell:['132 %','107 %','−25 pts',false],cd:['4,8 s','4,22 s','−0,58 s',true]
});
assert.deepEqual(short(C.rows(r.loadout,fixed(10),r.rank,r.powers)),{
  hp:['175 PV','167 PV','−8 PV',false],speed:['85,5 %','95 %','+9,5 pts',false],
  cd:['4,8 s','5,46 s','+0,66 s',false],dash:['1,06 s','1,25 s','+0,19 s',false],
  heal:['15 PV','6 PV','−9 PV',false],armor:['0','2','+2',true]
});
assert.deepEqual(short(C.rows(r.loadout,{...armor,level:2},4)),{hp:['175 PV','181 PV','+6 PV',true]});
assert.deepEqual(short(C.rows(r.loadout,{id:-1,slot:0},4)),{
  attack:['148 %','132 %','−16 pts',false],echo:['138 %','123 %','−15 pts',false],
  speed:['85,5 %','90 %','+4,5 pts',false]
});

// Un écart réel de quelques ms ne doit pas produire deux valeurs identiques.
function triple(id,dash){
  return item(id,4,[['dash',dash],['hp',30],['echo',31],['cd',14],['spell',22]])
}
const tripleDash={...initial,gear:[triple(33,13),triple(37,15),triple(41,14)].map(entry)};
assert.deepEqual(short(C.rows(tripleDash,triple(44,15))),{dash:['795 ms','786 ms','−9 ms',true]});

// Les deux sens d'une permutation donnent les mêmes valeurs, inversées.
for(const candidate of [...Array.from({length:G.items.length},(_,id)=>fixed(id,2)),...[0,1,2,3,4].map(L.sample)]){
  const slot=candidate.id%3;
  const before=r.loadout,after={...before,gear:before.gear.map((g,i)=>i===slot?entry(candidate):g)};
  const left=C.rows(before,candidate,4,[5]);
  const right=C.rows(after,G.gearItem(before.gear[slot]),4,[5]);
  assert.equal(left.length,right.length);
  for(const [i,row] of left.entries()){
    assert.equal(row.key,right[i].key);
    assert.equal(row.before,right[i].after);
    assert.equal(row.after,right[i].before);
    assert.notEqual(row.before,row.after);
    assert.notEqual(row.good,right[i].good);
    assert.ok(row.label&&row.delta);
  }
}
console.log('OK · Comparaison des équipements, attributs cumulés, effets uniques, durées et forge.');
