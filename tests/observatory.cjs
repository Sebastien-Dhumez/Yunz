/* node tests/observatory.cjs · L'Observatoire de minuit et la Tisseuse d'astres. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
  ['loot','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
  '\nreturn {V:Voyage,G:RPG,P:Profile,W:World,C:Contracts,S:Shards,L:Loot}})');
const {V,G,W,C,S,L}=load({});
const idle={x:0,y:0},clone=o=>JSON.parse(JSON.stringify(o));
const until=(r,condition,input=idle,emit)=>{
  for(let i=0;i<60*15&&!condition(r);i++)V.step(r,input,emit);
  assert(condition(r),'La gardienne n’a pas atteint l’état attendu')
};
const wind=k=>r=>r.enemies[0]?.kind===k&&r.enemies[0].state==='wind';
const attack=r=>r.enemies[0].state==='attack';
// Un pas avant l’impact, placer les pieds du héros de part et d’autre
// de la limite annoncée. Le point de visée ne doit plus le suivre.
function probe(r,along,side=0,a=0,dash=false){
  const copy=clone(r),e=copy.enemies[0],events=[];
  copy.x=e.x+along*Math.cos(a)-side*Math.sin(a);
  copy.y=e.y+along*Math.sin(a)+side*Math.cos(a);
  V.step(copy,dash?{x:Math.cos(a),y:Math.sin(a),dash}:idle,tag=>events.push(tag));
  assert(attack(copy));assert.equal(events.filter(k=>k===e.kind).length,1);
  if(dash)assert.equal(copy.perfects,r.perfects+1);
  const lost=r.hp-copy.hp;
  until(copy,s=>s.enemies[0].state==='rest');
  assert.equal(r.hp-copy.hp,lost,'Un seul impact par figure');
  return lost
}
function telegraph(r,phase,kind){
  const calls=[];
  until(r,wind(kind),idle,(tag,x,y,n)=>{if(tag==='wind')calls.push(n)});
  const e=r.enemies[0],zone=V.astral(e);
  assert.equal(calls.at(-1),kind);
  assert.equal(e.total,phase===1?1.2:1.1);
  assert.equal(r.phase,phase);
  const start=r.time;
  until(r,()=>e.timer<=V.DT);
  assert.deepEqual(V.astral(e),zone);
  assert(Math.abs(r.time-start-e.total)<=V.DT+1e-8);
  return zone
}
assert.equal(V.practice(1).loadout.area,3);
assert.equal(V.practice(2,98).loadout.area,3);
assert.equal(V.astral({kind:'chains'}),null);
for(const phase of [1,2]){
  const r=V.practice(0,4);
  assert.deepEqual(r.loadout.gear,[[12,1],[13,1],[14,1]]);
  if(phase===2){
    // Traverser le seuil de mi-vie pendant la première annonce doit
    // annuler la figure en cours avant de tracer la suivante.
    until(r,wind('starfall'));
    const e=r.enemies[0];e.hp=e.max/2+1;
    V.step(r,{...idle,wave:true});
    assert.equal(e.state,'rest');assert.equal(r.hp,r.maxHP)
  }
  const zone=telegraph(r,phase,'starfall'),e=r.enemies[0];
  assert.equal(zone.angles.length,phase===1?6:8);
  assert.equal(zone.angles[0],e.dir);assert.equal(zone.halfWidth,9);
  assert.equal(r.hp,r.maxHP);
  for(const a of zone.angles){
    assert.equal(probe(r,100,8.99,a),e.dmg);
    assert.equal(probe(r,100,9.01,a),0);
    assert.equal(probe(r,100,-9.01,a),0);
    assert.equal(probe(r,100,0,a+Math.PI/zone.angles.length),0)
  }
  assert.equal(probe(r,zone.outer+.01,0,e.dir),0);
  assert.equal(probe(r,zone.outer-.01,0,e.dir),e.dmg);
  assert.equal(probe(r,zone.inner-.01,0,e.dir),0);
  assert.equal(probe(r,zone.inner+.01,0,e.dir),e.dmg);
  assert.equal(probe(r,80,0,e.dir,true),0);
  V.step(r,idle);assert.equal(r.hp,r.maxHP-e.dmg);
  const ring=telegraph(r,phase,'orbit');
  assert.deepEqual(ring.angles,[]);
  for(const radius of [49.99,119.01])assert.equal(probe(r,radius),0);
  for(const radius of [50.01,118.99])assert.equal(probe(r,radius),e.dmg);
  assert.equal(probe(r,75,0,0,true),0);
  assert(!V.valid(clone(r)));
}
// Les entrées de combat suivantes ne modifient ni les statistiques ni les
// coordonnées. Lyra conserve ses distances, Néri et Orin ferment l’écart.
const walk=(r,p)=>({x:Math.cos(V.angle(r,p)),y:Math.sin(V.angle(r,p))});
function pilot(r){
  const q=L.guardian(r);
  if(q)return L.waiting(q)?walk(r,q):idle;
  const e=r.enemies.slice().sort((a,b)=>V.dist(r,a)-V.dist(r,b))[0];
  if(!e)return idle;
  const d=V.dist(e,r),mage=r.loadout.hero===2;
  const danger=r.enemies.some(b=>b.state==='wind'&&b.timer<.075&&!['bells','toad','ray'].includes(b.kind)&&V.dist(r,b)<140)
    ||r.rings.some(w=>w.rad>0&&Math.abs(V.dist(r,w)-w.rad)<9)||r.bullets.some(p=>V.dist(r,p)<16);
  const dash=danger&&!r.cd,move=d>(mage?93:e.rad+16)||dash;
  return {...(move?walk(r,e):idle),attack:d<e.rad+(mage?170:48),wave:d<100&&!r.wd&&!dash,dash}
}
for(const hero of [0,1,2]){
  const r=V.practice(hero,4),seen=new Set(),events=new Set();
  for(let i=0;r.stage==='combat'&&i<90*60;i++){
    if(wind('starfall')(r))seen.add(V.astral(r.enemies[0]).angles.length);
    V.step(r,pilot(r),tag=>events.add(tag))
  }
  assert.equal(r.stage,'won');assert.equal(r.phase,2);
  assert.deepEqual([...seen],[6,8]);
  for(const tag of ['starfall','orbit'])assert(events.has(tag));
  for(const tag of ['pickup','drop','gear','gearDrop','clear','chest','raven','contract'])assert(!events.has(tag));
  assert.equal(r.earned+r.collected+r.found,0);
  assert.equal(G.finish({run:r},r),null)
}
// Reprendre un vrai profil à mi-annonce et comparer pas à pas la suite
// du combat avec celle du même héros qui ne s'est jamais arrêté.
function resume(p){
  const copy=load({}).P;
  assert(copy.importJSON(p.exportJSON(),V.valid));
  assert.deepEqual(copy.data.run,p.data.run);
  return copy
}
function rejectCorruption(r){
  const e=r.enemies[0];
  const check=patch=>assert(!V.valid({...r,enemies:[{...e,...patch}]}));
  check({type:'crab'});check({kx:1});check({timer:e.total+1});check({total:99});
  if(e.kind==='starfall'){
    check({spokes:undefined});check({spokes:12});check({spokes:r.phase===1?8:6})
  }
  assert(!V.valid({...r,loadout:{...r.loadout,area:3}}))
}
function runCampaign(hero,route){
  const p=load({}).P,d=p.data;
  Object.assign(d,{hero,rank:4,xp:980,wins:4,attempts:5,magnet:2,stars:[1,1,1,1,0]});
  d.worn.splice(0,3,12,13,14);
  d.bag.push(...d.worn.slice(0,3).map(id=>({id,locked:false,level:1})));
  assert(G.sector(d,4));
  const r=d.run=V.start(42,d.rank,[],G.snapshot(d));
  const visits=new Set(),saved=new Set();
  let replay,nav;
  for(let i=0;r.stage==='combat'&&i<300*60;i++){
    if(!visits.has(r.room)){
      visits.add(r.room);
      assert(r.queue.every(group=>group.length<=7));
      if(r.room===5)assert.deepEqual(r.queue,['b'])
    }
    const e=r.enemies[0];
    if(e?.state==='wind'&&V.astral(e)&&e.timer<e.total/2&&!saved.has(e.kind+r.phase)){
      saved.add(e.kind+r.phase);
      replay=resume(p).data.run;rejectCorruption(r)
    }
    let input;
    if(r.travel){
      if(r.cards.length)assert(V.choose(r,[1,3,4,0,2,5].find(n=>r.cards.includes(n))));
      if(V.pending(r)==='route')assert(V.choose(r,route));
      const target=C.anchor(r)?6:W.count(r)<2?C.nearestChest(r):null;
      if(!nav||nav.id!==target){
        nav={id:target,path:W.guide(r,target)};
        r.guide=target??-1
      }
      input=walk(r,W.aim(nav.path,r))
    }else{
      nav=null;input=pilot(r)
    }
    V.step(r,input);
    if(replay){
      V.step(replay,input);
      assert.deepEqual(replay,r);
      // Recharger juste après le choc ne doit pas l'infliger à nouveau.
      if(e.state==='attack'&&e.timer===e.total)replay=resume(p).data.run;
      if(e.state!=='wind'&&e.state!=='attack')replay=null
    }
    if(i%600===0&&r.stage==='combat')resume(p)
  }
  assert.equal(r.stage,'won');
  assert.equal(r.kills,route==='storm'?99:93);
  assert.equal(visits.size,5);assert.equal(saved.size,4);
  assert.equal(C.count(r),3);assert.equal(C.reward(r),30);
  const reward=G.finish(d,r);
  assert.equal(reward.contracts,30);assert.equal(d.companion,'on');
  assert.equal(d.shards,S.total(r)+30+reward.extra);
  assert.equal(G.finish(d,r),null);
  assert.equal(reward.loot.length,route==='storm'?3:2);
  assert(reward.loot.every(id=>[15,16,17].includes(id)));
  assert.equal(d.stars[4],1);
  if(route==='storm'){
    for(const id of [15,16,17])assert(G.change(d,'equip',id));
    const kit=G.snapshot(d);
    assert(G.valid(kit));
    assert.deepEqual(kit.gear,[[15,0],[16,0],[17,0],[-1,0],[-1,0],[-1,0],[-1,0]]);
    const {attack,hp,armor,dash,spell,echo}=G.stats(kit);
    assert.deepEqual([attack,hp,armor,dash,spell,echo],[128+2*(kit.level-1),38+3*(kit.level-1),3,1,125,1.2]);
  }
  assert.deepEqual(resume(p).data,d);
  return Math.round(r.time)
}
const times=[];
for(const hero of [0,1,2])for(const route of ['calm','storm'])times.push(runCampaign(hero,route));
console.log('Observatoire · 3 duels, 6 victoires avec tous les contrats, de '+Math.min(...times)+' à '+Math.max(...times)+' s. Reprises avant et après impact validées.');
