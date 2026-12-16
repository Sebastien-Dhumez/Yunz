/* node tests/loot.cjs · Échantillons reproductibles, indépendants du navigateur. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const L=vm.runInThisContext('(()=>{'+fs.readFileSync(path.join(__dirname,'../src/loot.js'),'utf8')+'\nreturn Loot})()');
assert.equal(L.CAP,180);
assert.deepEqual(L.tiers,['Normal','Magique','Rare','Légendaire','Mythique']);
assert.equal(new Set(L.colors).size,5);
assert.deepEqual(L.tiers.map((_,i)=>L.odds(i)),[
  [50,30,0],[30,35,0],[15,25,70],[4,8,25],[1,2,5]
]);
let previous=0;
for(let tier=0;tier<L.tiers.length;tier++){
  const demo=L.sample(tier);
  assert.ok(L.valid(demo));
  assert.equal(demo.tier,tier);
  const blade=new Map(demo.mods).get('attack');
  assert.ok(blade>previous);
  previous=blade;
}
const clone=o=>JSON.parse(JSON.stringify(o));
const example=Object.freeze({seed:42,kills:6,loadout:Object.freeze({area:0})});
const enemy=Object.freeze({id:6,type:'crab'});
const a=L.roll(example,enemy);
assert.deepEqual(a,{id:33,tier:2,name:4,mods:[['speed',5],['echo',15],['hp',16]],level:0,locked:false});
assert.equal(L.title(a),'Flamberge solaire');
assert.deepEqual(a,L.roll({...example,rng:57,age:913,crystals:[{}]},enemy));
assert.deepEqual(a,L.roll(clone(example),clone(enemy)));
const other=L.roll({...example,loadout:{area:0,lootBase:128}},enemy);
assert.deepEqual(other,{...a,id:a.id+3*128});
assert.equal(L.roll({...example,practice:true},{...enemy,type:'boss'}),null);
assert.equal(L.roll({...example,finds:[a]},enemy),null);
assert.equal(L.roll({...example,kills:5},enemy),null);

// Les probabilités sont conditionnelles à la chute d'une pièce. Les
// tirages du sixième adversaire ne font pas partie de cette distribution.
const complete=[[0,0],[1,0],[2,0],[-1,0],[-1,0],[-1,0],[-1,0]];
const draws=100000;
function checkFrequency(value,total,p){
  if(p===0||p===1)return assert.equal(value,p*total);
  const mean=total*p,sigma=Math.sqrt(mean*(1-p));
  assert.ok(Math.abs(value-mean)<5*sigma,'Fréquence inattendue '+value+'/'+total+' pour '+p);
}
for(const [type,rate,weights] of [
  ['crab',.05,[.50,.30,.15,.04,.01]],
  ['king',.15,[.30,.35,.25,.08,.02]],
  ['boss',1,[0,0,.70,.25,.05]]
]){
  const freq=[0,0,0,0,0];
  for(let seed=0;seed<draws;seed++){
    const o=L.roll({seed,kills:1,loadout:{area:seed%5,gear:complete}},{id:1,type});
    if(!o)continue;
    assert.ok(L.valid(o));
    freq[o.tier]++;
  }
  const found=freq.reduce((a,b)=>a+b,0);
  checkFrequency(found,draws,rate);
  weights.forEach((p,i)=>checkFrequency(freq[i],found,p));
}

// Un tirage au plus bas du rang supérieur dépasse toujours le meilleur
// du rang précédent. Certains soins progressent d'un point par palier.
const runes=Object.keys(L.runes);
assert.equal(runes.length,39);
const keys=['attack','hp','speed','spell','echo','heal','dash','cd',...L.elements,...L.elements.map(L.resistKey),...runes];
const ranges=Object.fromEntries(keys.map(k=>[k,L.tiers.map(()=>new Set())]));
const chances=Array.from({length:6},()=>({lines:0,elem:0,offense:0,runes:0}));
const titles=new Set(),slots=chances.map(()=>new Set());
const prices=[4,8,14,24,40];
for(let seed=0;seed<50000;seed++){
  const o=L.roll({seed,kills:6,loadout:{area:0,gear:complete}},enemy);
  assert.ok(o&&L.valid(o));
  assert.equal(o.mods.length,o.tier+1);
  assert.equal(new Set(o.mods.map(m=>m[0])).size,o.mods.length);
  assert.equal(L.salvage(o),prices[o.tier]);
  assert.equal(L.salvage({...o,level:3}),prices[o.tier]+15);
  titles.add(L.title(o));
  for(const [key,v] of o.mods){
    assert.ok(keys.includes(key)&&Number.isInteger(v)&&v>0);
    ranges[key][o.tier].add(v);
    const count=chances[L.kind(o)];count.lines++;
    if(L.elementKey(key))count.elem++;
    if(L.elements.includes(key))count.offense++;
    if(L.runes[key])count.runes++;
    slots[L.kind(o)].add(key);
  }
}
for(const [i,t] of chances.entries()){
  checkFrequency(t.elem,t.lines,.35);
  checkFrequency(t.runes,t.lines,.35);
  checkFrequency(t.offense,t.elem,[.70,.30,.50,.30,.50,.70][i])
}
assert.equal(titles.size,48);
for(const [kind,pool] of slots.entries()){
  assert.equal(pool.size,56);assert.deepEqual(pool,new Set(L.pool(kind)));
}
for(const key of keys){
  let max=0;
  for(const [tier,values] of ranges[key].entries()){
    const [lo,hi]=L.range(key,tier);
    assert.ok(lo>max&&lo<=hi,key);
    if(lo===hi)assert.ok(['drain','omni','regen'].includes(key),key);
    assert.ok(values.size>=(lo===hi?1:2),key);
    assert.ok(Math.min(...values)>max,key);
    max=Math.max(...values);
    assert.ok(L.describe(key,max).includes(String(max)));
  }
}
// Les quantités des 39 runes sont validées à l'import et cumulées sans
// perte avant leur plafond, même si les deux anneaux portent la même rune.
for(const key of runes){
  const {name,unit,info,group,cap}=L.runes[key];
  assert.ok(name&&unit&&info&&group&&Number.isInteger(cap),key);
  for(let tier=0;tier<5;tier++){
    const [lo,hi]=L.range(key,tier);
    assert.ok(hi<=cap,key);
    const other=L.elements.slice(0,tier).map(k=>[k,L.range(k,tier)[0]]);
    const make=(v,kind=0,i=0)=>({id:L.FIRST+3*i+kind%3,name:0,tier,level:0,locked:false,mods:[[key,v],...other],
      ...(kind>=3?{kind}:{})});
    for(const v of [lo,hi,lo-1,hi+1,lo+.5,String(lo)])assert.equal(L.valid(make(v)),v===lo||v===hi,key);
    const gear=[0,1,2,3,4,5,5].map((kind,i)=>{
      const piece=make(hi,kind,i);
      assert.ok(L.valid(piece)&&L.fits(piece,i));
      return [piece.id,0,piece]
    });
    assert.equal(L.apply({},gear)[key],Math.min(cap,7*hi),key);
  }
}

// Les valeurs et les noms fournis par un fichier de sauvegarde sont bornés.
for(const invalid of [null,undefined,[],{},13,{arbitrary:'texte'},{id:14},{id:1.5},
  {id:Number.MAX_SAFE_INTEGER+1},{tier:1},{tier:5},{tier:-1},{name:'Brume'},{name:8},
  {name:-1},{level:-1},{level:4},{level:1.1},{locked:1},{mods:null},{mods:[1,2,3]}]){
  assert.equal(L.valid(invalid),false);
  if(invalid&&typeof invalid==='object'&&!Array.isArray(invalid)&&Object.keys(invalid).length)
    assert.equal(L.valid({...a,...invalid}),false);
}
for(const mod of [['speed',4],['speed',7],['speed',5.3],['speed','5'],['heal',5],['echo',15],
  ['unknown',1],['__proto__',5],['speed',5,0],null]){
  assert.equal(L.valid({...a,mods:[mod,...a.mods.slice(1)]}),false);
}
assert.ok(L.valid({...a,level:3,locked:true}));

// Les améliorations se combinent avec le profil de départ sans modifier
// les pièces. Les réductions s'appliquent chacune à la durée restante.
const armor={id:34,name:0,tier:4,mods:[['heal',9],['dash',15],['hp',32],['cd',12],['speed',10]],locked:true,level:1};
const amulet={id:35,name:2,tier:3,mods:[['spell',18],['echo',23],['attack',14],['cd',9]],locked:false,level:2};
const gear=[a,armor,amulet].map(o=>{assert.ok(L.valid(o));return [o.id,o.level,o]});
const original=clone(gear);
const stats={attack:116,hp:20,spell:114,echo:1,speed:1,heal:6,dash:1.25,cd:1,armor:0,blade:''};
const untouched=clone(stats);
assert.deepEqual(L.apply(stats,[[0,0],[1,0],[2,0]]),untouched);
assert.equal(L.apply(stats,gear),stats);
assert.deepEqual(gear,original);
assert.equal(stats.attack,130);
assert.equal(stats.hp,68);
assert.equal(stats.spell,132);
assert.equal(stats.heal,15);
assert.equal(stats.armor,0);
assert.equal(stats.blade,L.colors[2]);
assert.ok(Math.abs(stats.echo-1.38)<1e-8);
assert.ok(Math.abs(stats.speed-.95*.90)<1e-8);
assert.ok(Math.abs(stats.cd-.88*.91)<1e-8);
assert.ok(Math.abs(stats.dash-1.25*.85)<1e-8);
console.log('Butin · 300 000 tirages, garantie au 6ᵉ ennemi, 5 raretés, 48 noms, 57 effets, cumuls et validation.');
