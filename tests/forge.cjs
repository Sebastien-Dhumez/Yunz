/* node tests/forge.cjs – Garde d’Orin, chaînes du Colosse et duels libres. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const {V,G}=vm.runInThisContext('(()=>{'+['loot','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+'\nreturn {V:Voyage,G:RPG}})()');
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0};
const tick=(r,n,emit)=>{for(let i=0;i<n;i++)V.step(r,idle,emit)};
function until(r,condition,input=idle){
  for(let i=0;i<60*20&&!condition();i++)V.step(r,input);
  assert.ok(condition(),'État attendu non atteint');
}
function testRun(hero){
  const r=V.start(8,0,[],{area:0,hero,level:1,gear:[[0,0],[1,0],[2,0]],skill:'burst'});
  r.delay=10;r.ifr=0;
  return r
}
function strikeDash(r,emit){
  V.step(r,{...idle,attack:true},emit);
  tick(r,6,emit);
  V.step(r,{x:1,y:0,dash:true},emit)
}
function projectile(r,emit){
  r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});
  V.step(r,idle,emit)
}
{
  const empty=testRun(1);
  V.step(empty,{...idle,dash:true});
  assert.equal(empty.guard,0,'Sans frappe, pas de garde');
  const r=testRun(1),events=[],emit=tag=>events.push(tag);
  strikeDash(r,emit);
  assert.equal(r.guard,1.2);assert.equal(r.guardCd,3.6);
  projectile(r,emit);
  assert.equal(r.perfects,1);
  assert.ok(r.guard>0,'Une esquive parfaite préserve la garde');
  tick(r,12);
  const save=clone(r);
  assert.ok(V.valid(save));
  assert.ok(!V.valid({...save,guard:2}));
  assert.ok(!V.valid({...save,guardCd:-1}));
  assert.ok(!V.valid({...save,loadout:{...save.loadout,hero:0}}));
  for(const a of [r,save]){
    projectile(a,a===r?emit:undefined);
    assert.equal(a.hp,100);assert.equal(a.guard,0);
    projectile(a,a===r?emit:undefined);
    assert.equal(a.hp,93,'Le bouclier bloque un seul impact');
  }
  assert.deepEqual(r,save);
  assert.deepEqual(events.filter(tag=>['guard','block','hurt'].includes(tag)),['guard','block','hurt']);
  until(r,()=>!r.cd);strikeDash(r);
  assert.equal(r.guard,0,'Garde encore en recharge');
  until(r,()=>!r.guardCd);strikeDash(r);
  assert.equal(r.guard,1.2);
  tick(r,73);projectile(r);
  assert.equal(r.hp,86,'La protection inutilisée a expiré');
}
// Isoler la frappe de l’Écho et comparer les dégâts à équipement égal.
for(const hero of [0,1]){
  const r=testRun(hero);r.delay=0;V.step(r,idle);
  r.enemies.length=1;
  Object.assign(r.enemies[0],{x:r.x+20,y:r.y,speed:0,delay:5});
  const hits=[],emit=(tag,x,y,n,src)=>{if(tag==='damage')hits.push([src,n])};
  strikeDash(r,emit);tick(r,60,emit);
  assert.deepEqual(hits,[['hit',12],['echo',hero?7:8]]);
}
// Après l’annonce, le centre ne suit plus le héros. La zone libre entre
// deux chaînes protège des dégâts, rester au centre coûte 16 PV.
for(const dodge of [false,true]){
  const r=V.practice();
  until(r,()=>r.enemies[0]?.state==='wind');
  const e=r.enemies[0],lanes=V.chains(e);
  assert.equal(e.kind,'chains');assert.ok(e.vertical);assert.equal(lanes.length,3);
  assert.equal(e.total,1.2);
  assert.ok(!V.valid(clone(r)),'Un duel ne peut pas être importé en campagne');
  // Reconstituer le même instant en campagne pour tester la reprise.
  const save=clone(r);delete save.practice;save.earned=80;
  assert.ok(V.valid(save));
  assert.equal(V.valid({...save,queue:['bb']}),false);
  for(const field of ['tx','ty','vertical','laneCount']){
    const bad=clone(save);delete bad.enemies[0][field];assert.ok(!V.valid(bad))
  }
  if(dodge)for(let i=0;i<18;i++)V.step(r,{x:-1,y:0});
  until(r,()=>e.state==='attack');
  assert.deepEqual(V.chains(e),lanes);
  assert.equal(r.hp,r.maxHP-(dodge?0:16));
  until(r,()=>e.state==='wind'&&e.kind==='chains');
  assert.ok(!e.vertical);
  assert.ok(V.chains(e).every(l=>l.w>l.h));
}
// Les deux héros peuvent vaincre le Colosse avec les commandes ordinaires.
for(const hero of [0,1]){
  const r=V.practice(hero),events=[],counts=new Set();
  assert.equal(r.loadout.hero,hero);
  for(let i=0;r.stage==='combat'&&i<60*90;i++){
    const e=r.enemies[0];
    if(!e){V.step(r,idle);continue}
    if(e.kind==='chains'&&e.state==='wind'){
      const count=V.chains(e).length;
      assert.equal(count,r.phase===1?3:5);
      assert.equal(e.total,r.phase===1?1.2:1.05);counts.add(count)
    }
    const d=V.dist(e,r),a=V.angle(r,e);
    const dash=!r.cd&&e.state==='wind'&&e.timer<.075,move=d>e.rad+16||dash;
    V.step(r,{x:move?Math.cos(a):0,y:move?Math.sin(a):0,attack:d<e.rad+48,wave:d<100&&!dash,dash},tag=>events.push(tag))
  }
  assert.equal(r.stage,'won');assert.equal(r.phase,2);
  assert.deepEqual([...counts],[3,5]);assert.ok(events.includes('furnace'));
  assert.ok(!events.some(tag=>['clear','drop','pickup','chest'].includes(tag)));
  assert.equal(r.earned+r.collected+r.found,0);
  assert.equal(G.finish({run:r},r),null);
}
const loss=V.practice();
tick(loss,60*90);
assert.equal(loss.stage,'lost');
assert.equal(G.finish({run:loss},loss),null);
console.log('Garde d’Orin, chaînes du Colosse, reprise et duels sans gains validés.');
