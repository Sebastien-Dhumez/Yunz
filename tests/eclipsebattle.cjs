/* node tests/eclipsebattle.cjs · L’Éclipse alterne deux configurations de talents dans une même arène. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower,W:World}})');
const {P,G,T,V,W}=load({}),pilot=require('./towerpilot.cjs')(V);
const d=P.data,kit=G.snapshot(d),clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0},done=r=>r.stage!=='combat';
function until(r,condition,input=idle,emit){
  for(let n=0;n<75*60&&r.stage==='combat'&&!condition(r);n++){
    V.step(r,typeof input==='function'?input(r):input,emit);
    assert([r,...r.enemies].every(o=>V.dist(o,W.goal(r))<=V.RADIUS+1e-6),'Sortie du cercle')
  }
  assert(condition(r),'Étape non atteinte · '+[r.stage,r.time,r.wave])
}
for(const args of [[],[null],[{}],[{...kit,hero:-1}],[{...kit,talents:3}],[kit,5],[kit,-1],
                   [kit,1.5],[kit,0,-1],[kit,0,9],[kit,0,2],[kit,0,'1']])
  assert.equal(V.eclipse(...args),null);
assert.deepEqual(V.eclipse(kit),V.eclipse(kit,0,0));
assert(!V.valid(V.eclipse(kit)));
d.attempts++;
d.run=V.start(42,0,[],kit);T.start(d,2);
for(const r of [d.run,d.tower.run]){
  assert(V.valid(clone(r),!!r.tower));
  for(const flags of [{eclipse:true},{eclipse:false},{sunset:true}]){
    assert(!V.valid({...clone(r),...flags},!!r.tower))
  }
}
const saved=P.exportJSON();
// Le combat reste gagnable dès le niveau 1 sans avoir attribué de point.
// Le premier et le second jeu de talents peuvent aussi être très différents.
for(const hero of [0,1,2])for(const skill of ['burst','nova'])for(const high of [false,true]){
  const [aube,dusk]=high?[455,63]:[0,0];
  const set={...(high?G.outfit(hero):kit),hero,level:high?20:1,area:4,skill,talents:aube};
  const original=clone(set),r=V.eclipse(set,high||skill==='nova'?4:0,dusk);
  assert(r.practice&&r.testForge&&r.eclipse&&!r.sunset&&!r.contracts);
  assert.equal(r.loadout.hero,hero);assert.equal(r.loadout.area,0);
  assert.deepEqual(r.loadout.gear,set.gear);
  assert.notEqual(r.loadout.gear[0],set.gear[0]);
  if(high)assert.notEqual(r.loadout.gear[0][2],set.gear[0][2]);
  const events=[],waves=[];
  let split;
  until(r,done,pilot,(tag,x,y,v)=>{
    if(tag==='spawn'){
      waves.push(r.enemies.map(e=>e.type));
      assert.equal(r.waveHP,r.enemies.reduce((s,e)=>s+e.max,0));
      assert.equal(r.sunset,v===2);
      assert.equal(r.loadout.talents,v===2?dusk:aube);
      assert.deepEqual(r.stats,G.stats(r.loadout));
      if(v===2)assert(Math.abs(r.time-split-1.5)<1e-7)
    }
    if(tag==='sunset'){
      split=r.sunsetAt;
      assert.equal(split,r.time);
      assert(r.sunset&&!r.waveHP&&r.wave===1&&!r.enemies.length);
      assert.equal(r.loadout.talents,dusk)
    }
    if(['spawn','sunset','stage','drop','gearDrop','gear','pickup','contract','chest','clear'].includes(tag))events.push(tag)
  });
  assert.equal(r.stage,'won');assert.equal(r.kills,9);
  assert.deepEqual(waves,[['crab','crab','ray','crab','crab','ray'],['boss','crab','crab']]);
  assert.deepEqual(events,['spawn','sunset','spawn','stage']);
  assert(!r.earned&&!r.collected&&!r.crystals.length&&!r.finds?.length&&!r.ground?.length);
  assert.deepEqual(set,original);
  assert(!P.medal(r));assert.equal(G.finish(d,r),null);
  assert.equal(P.exportJSON(),saved);
  if(!high&&skill==='burst')assert(r.time>=25&&r.time<=60)
}
// Les 16 paires possibles au départ incluent une ou deux voies vides.
const first=[0,1,8,64];
for(const hero of [0,1,2])for(const talents of first)for(const dusk of first){
  const r=V.eclipse({...kit,hero,talents},0,dusk);
  until(r,done,pilot);
  assert.equal(r.stage,'won');
  assert.equal(r.loadout.talents,dusk)
}
// Le dernier coup de l’Aube est aussi le dernier coup dont les dégâts sont
// calculés avec ses talents. On vérifie séparément le coût en énergie et le bouclier.
const armor={id:19,level:0,tier:1,name:0,locked:false,mods:[['energy',6],['shield',10]]};
for(const hero of [0,1,2]){
  const set={...clone(kit),hero,talents:1};
  set.gear[1]=[armor.id,0,armor];
  const r=V.eclipse(set,0,64);
  until(r,()=>r.wave===1);
  r.enemies=r.enemies.slice(0,1);
  Object.assign(r.enemies[0],{x:r.x+32,y:r.y,hp:1});
  Object.assign(r.arcana,{spent:6,shield:4});
  r.hp=47;r.cd=1;r.combo=2;
  r.echoes=[{x:r.x,y:r.y,dir:0,combo:2,age:.05,played:0,range:40,dmg:16}];
  if(hero===1)r.guard=r.guardCd=1;
  V.step(r,{...idle,wave:true,attack:true});
  assert(r.sunset&&!r.cd&&!r.wd&&!r.combo&&!r.atk&&!r.guard&&!r.guardCd);
  assert(!r.echoes.length&&!r.stars?.length&&!r.last&&!r.target);
  assert.equal(r.arcana.energy,100);assert.equal(r.arcana.shield,4);assert.equal(r.hp,47);
  assert.equal(r.stats.attack,100);assert(r.stats.spell>100);
  assert.equal(r.delay,1.5);
  for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]]){
    const edge=clone(r),center=W.goal(edge);
    edge.x=center.x+x*V.RADIUS;edge.y=center.y+y*V.RADIUS;
    for(let i=1;i<90;i++)V.step(edge,{x,y,attack:true,dash:true,wave:true});
    assert(edge.wave===1&&!edge.cd&&!edge.wd&&!edge.atk);
    V.step(edge,idle);
    assert.equal(edge.wave,2);
    assert(edge.enemies.every(e=>V.dist(e,center)<V.RADIUS&&V.dist(e,edge)>106));
    for(const a of edge.enemies)for(const b of edge.enemies)if(a!==b)assert(V.dist(a,b)>a.rad+b.rad)
  }
}
const loss=V.eclipse(kit);
until(loss,done);
assert.equal(loss.stage,'lost');
assert.equal(P.exportJSON(),saved);
console.log('OK · Éclipse, 3 héros, 2 sorts, passage au Crépuscule, équipement, chronomètre et parties suspendues.');
