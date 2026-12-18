/* node tests/belfry.cjs · Deux vagues sur le toit, deux objectifs indépendants. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower,W:World}})');
const {P,G,T,V,W}=load({}),pilot=require('./towerpilot.cjs')(V);
const d=P.data,kit=G.snapshot(d),clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0},wind=(r,k)=>r.enemies.some(e=>e.kind===k&&e.state==='wind');
const trial=()=>V.belfry(0,kit,0);
function until(r,condition,input=idle,emit){
  for(let n=0;n<60*60&&r.stage==='combat'&&!condition(r);n++){
    V.step(r,typeof input==='function'?input(r):input,emit);
    assert([r,...r.enemies].every(o=>V.dist(o,W.goal(r))<=V.RADIUS+1e-6),'Sortie du toit')
  }
  assert(condition(r),'Étape non atteinte · '+[r.stage,r.time,r.wave])
}
const done=r=>r.stage!=='combat';
for(const args of [[-1],[3],[0,null],[1,{}],[2,kit,-1],[0,kit,5],[2,kit,1.5]])
  assert.equal(V.belfry(...args),null);
assert.deepEqual(trial(),trial());
assert.deepEqual(trial().belfry,{evaded:false,silenced:false});
assert(!V.valid(trial()));
d.attempts++;
d.run=V.start(23,0,[],G.snapshot(d));T.start(d,2);
for(const r of [d.run,d.tower.run]){
  assert(V.valid(clone(r),!!r.tower));
  for(const flag of [{},false,null])assert(!V.valid({...clone(r),belfry:flag},!!r.tower))
}
const saved=P.exportJSON();
// Les deux bonus s'obtiennent dès le premier départ, ainsi qu'avec les
// sept pièces mythiques qui peuvent éliminer la Gargouille en un coup.
for(const hero of [0,1,2])for(const skill of ['burst','nova'])for(const high of [false,true]){
  const set={...(high?G.outfit(hero,4):kit),level:high?20:1,area:4,skill};
  const r=V.belfry(hero,set,high?4:0),waves=[],goals=[],forbidden=[];
  assert(r.practice&&r.testForge&&!r.contracts&&r.hunt===undefined);
  assert.equal(r.loadout.hero,hero);assert.equal(r.loadout.area,0);
  assert.deepEqual(r.loadout.gear,set.gear);
  assert.notEqual(r.loadout.gear[0],set.gear[0]);
  if(high)assert.notEqual(r.loadout.gear[0][2],set.gear[0][2]);
  until(r,done,pilot,(tag,x,y,v)=>{
    if(tag==='spawn'){
      waves.push(r.enemies.map(e=>e.type));
      assert.equal(r.waveHP,r.enemies.reduce((s,e)=>s+e.max,0))
    }
    if(tag==='belfry')goals.push(v);
    if(['drop','gearDrop','gear','pickup','contract','chest','clear','revive'].includes(tag))forbidden.push(tag)
  });
  assert.equal(r.stage,'won');assert.equal(r.kills,3);
  assert.deepEqual(waves,[['gargoyle'],['crab','ringer']]);
  assert.deepEqual(goals,['evaded','silenced']);assert.deepEqual(forbidden,[]);
  assert.deepEqual(r.belfry,{evaded:true,silenced:true});
  assert(!r.earned&&!r.collected&&!r.crystals.length&&!r.finds?.length&&!r.ground?.length);
  assert(!P.medal(r));assert.equal(G.finish(d,r),null);
  assert.equal(P.exportJSON(),saved)
}
// Sortie du cercle, interruption par Brasier et esquive à l'instant de l'impact.
const first=trial();
until(first,()=>wind(first,'dive'));
for(const input of [{x:1,y:0},{...idle,wave:true}]){
  const r=clone(first);
  until(r,()=>!wind(r,'dive'),input);
  assert(r.belfry.evaded&&r.hp===r.maxHP);
  if(input.wave)assert.equal(r.enemies[0].state,'stun')
}
until(first,()=>first.enemies[0].timer<=V.DT);
for(const dash of [true,false]){
  const r=clone(first);
  V.step(r,{...idle,dash});
  assert.equal(r.belfry.evaded,dash);assert.equal(r.hp===r.maxHP,dash)
}
// Rater un piqué puis vaincre avant le suivant ne compte pas comme esquive.
V.step(first,idle);
first.enemies[0].hp=1;
until(first,()=>!first.enemies.length,{...idle,attack:true});
assert(!first.belfry.evaded);
// Long appui sur le stick avant la relève, dans les quatre directions.
// Même au bord du toit, les arrivants apparaissent face au joueur.
for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]]){
  const edge=clone(first),center=W.goal(edge);
  edge.x=center.x+x*V.RADIUS;edge.y=center.y+y*V.RADIUS;
  until(edge,()=>edge.wave===2,{x,y});
  assert(edge.enemies.every(e=>V.dist(e,center)<V.RADIUS-40));
  assert(V.dist(...edge.enemies)>43)
}
until(first,()=>first.wave===2);
const second=clone(first);
until(second,()=>wind(second,'revive'),()=>{
  if(second.grave)return idle;
  const a=V.angle(second,second.enemies.find(e=>e.type==='crab'));
  return {x:Math.cos(a),y:Math.sin(a),attack:true,aim:false}
});
assert(!second.belfry.silenced);
const interrupted=clone(second);
V.step(interrupted,{...idle,wave:true});
assert(interrupted.belfry.silenced&&!interrupted.grave);
until(interrupted,()=>interrupted.time>second.time+5);
assert(!interrupted.enemies.some(e=>e.raised));
until(interrupted,done,pilot);
assert.equal(interrupted.stage,'won');
// Une résurrection verrouille le bonus mais laisse le combat se terminer.
until(second,()=>second.enemies.some(e=>e.raised));
until(second,done,pilot);
assert.equal(second.stage,'won');assert.equal(second.kills,3);
assert.deepEqual(second.belfry,{evaded:false,silenced:false});
const loss=trial();
until(loss,done);
assert.equal(loss.stage,'lost');
assert.equal(P.exportJSON(),saved);
console.log('OK · Clocher, 3 héros, 2 sorts, matériel initial ou mythique, piqué, rituel et parties suspendues.');
