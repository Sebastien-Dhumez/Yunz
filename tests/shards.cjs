/* Simulation à pas fixe, sans moteur graphique. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8');
const {V,S}=vm.runInThisContext('(()=>{'+['loot','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+'\nreturn {V:Voyage,S:Shards}})()');
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0,attack:false,dash:false,wave:false,aim:true};
const sum=gs=>gs.reduce((t,g)=>t+g.value,0);
const run=(rank=0,skill='burst')=>V.start(42,4,[],{area:0,magnet:rank,level:1,gear:[[0,0],[1,0],[2,0]],skill});
const tick=(r,n)=>{
  let gain=0;
  for(let i=0;i<n;i++)gain+=S.step(r,V.DT);
  return gain
};
const freq=[0,0,0];
let rare=0;
for(let seed=0;seed<2000;seed++){
  const a=V.start(seed),b=clone(a),e={id:6,x:a.x+32,y:a.y,type:'bat'};
  b.rng=123;
  const n=S.drop(a,e);
  freq[n]++;
  assert.equal(S.drop(b,e),n);
  assert.deepEqual(a.crystals,b.crystals);
  assert.equal(a.rng,seed);assert.equal(b.rng,123);
  rare+=a.crystals.filter(g=>g.value===3).length;
  assert([2,3].includes(S.drop(a,{...e,id:7,type:'king'})));
  assert(S.valid(a))
}
for(const [i,p] of [.30,.55,.15].entries())assert(Math.abs(freq[i]/2000-p)<.04);
assert(rare>105&&rare<240);
const wallet={magnet:0,shards:14};
assert(!S.upgrade(wallet,0));
wallet.shards=150;
for(const [i,left] of [135,90,0].entries()){
  assert(S.upgrade(wallet,i));assert(!S.upgrade(wallet,i));
  assert.deepEqual(wallet,{magnet:i+1,shards:left})
}
wallet.shards=500;assert(!S.upgrade(wallet,3));
function deposit(r,d){
  S.drop(r,{id:20,type:'king',x:r.x+540,y:r.y});
  tick(r,60);assert(!r.collected);
  const g=r.crystals[0];r.crystals.length=1;
  g.ox=r.x+d-g.dx;g.oy=r.y-g.dy;
  return g
}
for(const [rank,rad] of [40,80,130,200].entries()){
  const r=run(rank);
  assert.equal(S.radius(r),rad);
  const g=deposit(r,rad+1);
  assert.equal(tick(r,180),0);assert.equal(g.flight,-1);
  r.x+=2;tick(r,8);assert(g.flight>0);assert.equal(r.collected,0);
  assert(Math.abs(g.y-r.y)>.01,'La trajectoire doit être courbe.');
  const saved=clone(r);assert(V.valid(saved));
  for(let i=0;i<60;i++){
    r.x-=2;r.y-=.5;saved.x-=2;saved.y-=.5;
    assert.equal(tick(r,1),tick(saved,1));
    assert.deepEqual(saved.crystals,r.crystals);
  }
  assert.equal(r.collected,g.value);assert.equal(r.crystals.length,0);
  assert.equal(tick(r,240),0);assert.equal(S.total(r),g.value);
  r.found=3;r.earned=40;assert.equal(S.total(r),60+g.value);
  for(const skill of ['burst','nova']){
    const b=run(rank,skill),g=deposit(b,2*rad-1);
    const boosts=[];let picked=0;
    for(let i=0;i<94;i++){
      V.step(b,{...idle,wave:true},(tag,x,y,n)=>{
        if(tag==='magnet')boosts.push(n);
        if(tag==='pickup')picked+=n
      });
      if(i===0){assert.equal(b.magnetTime,1.5);assert.equal(S.radius(b),2*rad)}
    }
    assert.deepEqual(boosts,[2*rad]);assert.equal(S.radius(b),rad);
    assert.equal(picked,g.value);assert.equal(b.collected,picked);
    const far=run(rank,skill);
    deposit(far,2*rad+1);far.magnetTime=S.duration;
    assert.equal(tick(far,150),0);assert.equal(far.crystals[0].flight,-1)
  }
}
const boss=run();
assert.equal(S.drop(boss,{id:90,type:'boss',x:boss.x+600,y:boss.y}),6);
const jackpot=sum(boss.crystals);assert(jackpot>=10);
assert.equal(tick(boss,63),jackpot);assert.equal(boss.crystals.length,0);
const data=run();deposit(data,130);tick(data,1);assert(V.valid(data));
for(const mutate of [
  r=>r.crystals.push(r.crystals[0]),r=>r.crystals[0].spin=0,r=>r.crystals[0].value=4,
  r=>r.crystals[0].flight=.2,r=>r.crystals[0].x=-1,r=>r.crystals[0].age=NaN,
  r=>r.crystals[0].dx=500,r=>r.collected=-1,r=>r.collected=2.2,r=>r.magnetTime=2,
  r=>r.loadout.magnet=4,r=>delete r.crystals
]){
  const r=clone(data);mutate(r);assert(!V.valid(r),String(mutate))
}
console.log('OK · Cristaux sur 2 000 graines, 4 portées, 2 sorts, sauvegarde en vol, coûts, boss et validation.');
