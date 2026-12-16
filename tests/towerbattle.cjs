/* node tests/towerbattle.cjs · Simuler un palier sans toucher au profil. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const {V,G,T,S,W}=vm.runInThisContext('(()=>{'+
  ['loot','world','shards','contracts','rpg','arcana','voyage','tower'].map(src).join('\n')+
  '\nreturn {V:Voyage,G:RPG,T:Tower,S:Shards,W:World}})()');
const idle={x:0,y:0},clone=o=>JSON.parse(JSON.stringify(o));
const until=(r,check,input=idle)=>{
  for(let i=0;i<60*15&&!check(r);i++)V.step(r,input);
  assert(check(r))
};
function resume(r){
  const copy=clone(r);
  assert(!V.valid(clone(r)));
  assert(V.valid(copy,true));
  assert.deepEqual(copy,r);
  return copy
}
assert(!V.valid(V.start(0),true));assert(!V.valid(V.practice(0),true));
assert.equal(V.RADIUS,205);
const stages=new Map();
for(let n=1;n<=25;n++){
  const plan=T.plan(n),r=V.floor(n,1,71,[1,5]),p=W.goal(r);
  if(!stages.has(plan.rule))stages.set(plan.rule,n);
  assert.equal(r.hp,71);assert.equal(r.room,plan.room);assert.equal(r.tower,n);
  assert.equal(r.maxHP,T.maxHP());assert.deepEqual(r.loadout,T.kit(n,1));
  assert.deepEqual(r.queue,plan.queue);assert.equal(r.seed,plan.seed);
  const base=G.stats(r.loadout);
  assert.equal(r.stats.echo,base.echo*(r.rule==='echo'?2:1));
  assert.equal(r.stats.dash,base.dash*(r.rule==='swift' ? .5 : 1));
  assert.equal(V.cooldown(r),r.rule==='haste'?3:5*base.cd);
  resume(r);
  const angle=n*Math.PI/12;
  // Un joueur déjà au bord de la place ne doit pas recevoir un ennemi
  // sur la tête à l'apparition de la vague, même avec sept adversaires.
  r.x=p.x+204*Math.cos(angle);r.y=p.y+204*Math.sin(angle);
  until(r,s=>s.enemies.length);
  for(const e of r.enemies){
    assert(V.dist(e,r)>=104);
    assert.equal(e.hp,Math.round(V.health(e.type,plan.area)*plan.hp));
    for(const other of r.enemies)if(other!==e)assert(V.dist(e,other)>40)
  }
  V.step(r,{x:Math.cos(angle),y:Math.sin(angle),dash:true});
  assert.equal(r.cd,r.stats.dash);
  for(let i=0;i<120;i++){
    V.step(r,{x:Math.cos(angle+i/70),y:Math.sin(angle+i/70)});
    for(const o of [r,...r.enemies])assert(V.dist(p,o)<=V.RADIUS)
  }
  resume(r);
  for(const bad of [{seed:r.seed+1},{tower:n+1},{kills:r.kills+1},{collected:12},{found:1},
      {queue:['cc']},{contracts:{}},{travel:true},{x:p.x+206},{rule:'inconnue'},
      {loadout:{...r.loadout,level:19}}])assert(!V.valid({...clone(r),...bad},true));
  const corrupt=clone(r);corrupt.enemies[0].max++;
  assert(!V.valid(corrupt,true))
}
assert.equal(stages.size,6);
for(const [rule,n] of stages){
  const r=V.floor(n,0,50);
  V.step(r,{...idle,wave:true});assert.equal(r.wd,V.cooldown(r));
  until(r,s=>s.time>4.5);
  assert.equal(r.sigil.length,rule==='curse'?1:0);
  resume(r);
  if(rule==='blood'){
    const e=r.enemies[0];
    e.hp=1;e.x=r.x+15;e.y=r.y;r.wd=0;
    const before=r.hp;
    V.step(r,{...idle,wave:true});
    assert.equal(r.hp,before+2)
  }
}
const pilot=require('./towerpilot.cjs')(V);
let remote=0;
for(const hero of [0,1,2])for(const n of stages.values()){
  const r=V.floor(n,hero,null,n>2?[0,2]:n>1?[0]:[]),events=[];
  const onEvent=(tag,x,y,n)=>events.push([tag,n]);
  let replay,seenWave=0;
  for(let i=0;r.stage==='combat'&&i<5400;i++){
    if(r.wave!==seenWave){
      seenWave=r.wave;
      replay=resume(r)
    }
    const input=pilot(r);
    V.step(r,input,onEvent);
    if(replay){
      V.step(replay,input);
      assert.deepEqual(replay,r)
    }
    if(r.completed&&r.crystals.length&&r.clearing===.38){
      assert(r.crystals.every(q=>q.burst));
      if(r.crystals.some(q=>V.dist(r,q)>S.radius(r)))remote++;
      replay=resume(r);
      const corrupt=clone(r);
      corrupt.crystals[0].burst=false;
      assert(!V.valid(corrupt,true));
      corrupt.crystals[0].burst=true;corrupt.crystals[0].id+=500;
      assert(!V.valid(corrupt,true))
    }
  }
  assert.equal(r.stage,'won');assert.equal(r.kills,r.queue.join('').length);
  assert.equal(r.crystals.length,0);assert.equal(r.earned,0);assert.equal(r.found,0);
  assert.equal(r.ground,undefined);assert.equal(r.finds,undefined);assert.equal(r.contracts,undefined);
  assert.equal(G.finish({run:r},r),null);
  assert.equal(r.collected,events.filter(([k])=>k==='pickup').reduce((n,[,v])=>n+v,0));
  for(const tag of ['gearDrop','gear','chest','raven','contract','clear'])assert(!events.some(([k])=>k===tag));
  V.step(r,idle,onEvent);assert.deepEqual(events.filter(([k])=>k==='stage'),[['stage','won']])
}
assert(remote>0,'Tester la reprise avec un cristal lointain pendant le dernier appel');
const lost=V.floor(1,0,1);
until(lost,r=>r.stage==='lost');
assert(!V.valid(lost,true));
console.log('Tour · 25 arènes, 6 règles, 18 victoires avec reprise, aspiration finale et défaite validées.');
