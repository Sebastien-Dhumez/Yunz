/* node tests/contracts.cjs · Contrats de Vesper, guidage et bilan. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
  ['loot','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
  '\nreturn {Profile,V:Voyage,W:World,C:Contracts,G:RPG,S:Shards}})');
const {V,W,C,G,S}=load({}),profile=()=>load({}).Profile;
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0},fire={...idle,attack:true},dash={x:-1,y:0,dash:true};
function start(hero=0,area=0){
  return V.start(47,0,[],{area,hero,level:1,gear:G.snapshot(profile().data).gear,skill:'burst'});
}
function resume(r){
  const before=profile(),after=profile();
  before.data.run=r;
  assert(after.importJSON(before.exportJSON(),V.valid),'La sauvegarde doit se recharger');
  return after.data.run
}
function until(r,done,input=idle,emit){
  for(let i=0;i<240&&!done();i++)V.step(r,input,emit);
  assert(done(),'État attendu non atteint')
}
function targets(hero,positions){
  const r=start(hero);
  until(r,()=>r.enemies.length);
  const foe=r.enemies[0];
  r.enemies=positions.map(([x,y])=>({...foe,id:++r.uid,x:r.x+x,y:r.y+y,
    hp:500,max:500,speed:0,delay:15,born:0}));
  return r
}
function projectile(r,emit){
  r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});
  V.step(r,idle,emit)
}
function log(){
  const events=[];
  function emit(tag,x,y,n){if(tag==='contract'||tag==='raven')events.push(tag==='contract'?n:tag)}
  return {events,emit}
}
// Néri. Deux ennemis dans l'arc du Double spectral. La frappe initiale
// ne compte pas. Chaque impact de l'Écho contribue à la maîtrise.
{
  const r=targets(0,[[32,-14],[32,14]]),{events,emit}=log();
  r.powers=[0];
  until(r,()=>r.struck,fire,emit);
  assert(r.enemies.every(e=>e.hp<e.max));
  assert.equal(r.contracts.mastery,0);
  V.step(r,dash,emit);
  until(r,()=>r.echoes[0].played===1,idle,emit);
  assert.equal(r.contracts.mastery,2);
  assert.equal(C.reward(r),0);
  const copy=resume(r);
  until(copy,()=>!copy.echoes.length,idle,emit);
  until(r,()=>!r.echoes.length);
  assert.deepEqual(copy,r);
  assert.equal(r.contracts.mastery,4);
  assert.deepEqual(events,[0]);
  assert.equal(C.reward(r),12);
}
// Orin. Deux projectiles lors d'une seule esquive ne valent qu'un point.
// La garde survit à la reprise et bloque ensuite un seul projectile.
{
  const r=start(1),{events,emit}=log();
  r.delay=10;r.ifr=0;
  until(r,()=>r.struck,fire,emit);
  V.step(r,dash,emit);
  assert.equal(r.contracts.mastery,0);
  projectile(r,emit);projectile(r,emit);
  assert.equal(r.contracts.mastery,1);assert(r.guard>0);
  until(r,()=>!r.ifr);
  const copy=resume(r);
  projectile(copy,emit);
  assert.equal(copy.hp,copy.maxHP);assert.equal(copy.guard,0);
  assert.equal(copy.contracts.mastery,2);
  projectile(copy,emit);
  assert(copy.hp<copy.maxHP);
  until(copy,()=>!copy.cd&&!copy.ifr);
  V.step(copy,dash,emit);projectile(copy,emit);
  assert.equal(copy.perfects,2);assert.equal(copy.contracts.mastery,2);
  assert.deepEqual(events,[0]);assert.equal(C.reward(copy),12);
}
// Lyra. Un seul adversaire sur les trois trajectoires ne suffit pas.
{
  const r=targets(2,[[100,0]]);
  r.enemies[0].rad=42;
  until(r,()=>r.stars.some(s=>s.combo===3),fire);
  until(r,()=>!r.stars.length);
  assert.equal(r.contracts.mastery,0);
}
// Reprise après le premier contact puis après le deuxième. Le troisième
// contact ne revalide pas la salve, celle de l'Écho est indépendante.
{
  let r=targets(2,[[76,0],[0,110],[0,-145]]);
  const {events,emit}=log();
  until(r,()=>r.stars.some(s=>s.combo===3),fire,emit);
  V.step(r,dash,emit);
  for(const left of [2,1,0]){
    until(r,()=>r.stars.length===left,idle,emit);
    assert.equal(r.contracts.mastery,left===2?0:1);
    r=resume(r);
  }
  until(r,()=>!r.echoes.length&&!r.stars.length,idle,emit);
  assert.equal(r.contracts.mastery,2);
  assert.deepEqual(events,[0]);assert.equal(C.reward(r),12);
}
function depart(r){
  // Laisser le moteur créditer la salle et préparer la suivante.
  Object.assign(r,{wave:r.queue.length,delay:0});
  V.step(r,idle);
  assert(r.travel&&V.valid(r))
}
function arrive(r){
  Object.assign(r,W.goal(r));V.step(r,idle);
  assert(!r.travel&&V.valid(r));
  assert.equal(C.anchor(r),null)
}
// Vérifier le rayon de 26 autour de l'oiseau mobile. Une rencontre en
// chemin n'annule pas le guidage du coffre et ne modifie aucun tirage.
{
  const r=start(),{events,emit}=log();
  depart(r);
  const rng=r.rng,anchor=C.anchor(r),bird=C.bird({...r,time:r.time+V.DT});
  const a=V.angle(anchor,bird);
  r.guide=C.nearestChest(r);
  for(const distance of [-26.01,25.99]){
    const copy=clone(r);
    copy.x=bird.x+distance*Math.cos(a);copy.y=bird.y+distance*Math.sin(a);
    V.step(copy,idle,emit);
    assert.equal(copy.contracts.ravens,distance<0?0:1);
    assert.equal(copy.guide,r.guide);assert.equal(copy.rng,rng);
  }
  assert.deepEqual(events,['raven']);
  const order=W.chests(r).map((p,id)=>({id,d:V.dist(p,r)})).sort((a,b)=>a.d-b.d);
  for(const {id} of order){
    assert.equal(C.nearestChest(r),id);r.found|=1<<id
  }
  assert.equal(C.nearestChest(r),null);
}
// Les 20 trajets sont accessibles, y compris depuis l'autre côté du seuil
// du prochain combat. Restaurer le guidage au milieu de chaque marche.
function follow(r){
  const anchor=C.anchor(r),{events,emit}=log();
  r.guide=6;
  assert(V.valid(r));
  let nav=W.guide(r,6);
  assert.equal(V.dist(nav,anchor),0);
  for(let i=0;i<1800&&r.guide===6;i++){
    if(i===18){
      r=resume(r);assert.equal(r.guide,6);
      assert.deepEqual(C.anchor(r),anchor);nav=W.guide(r,6)
    }
    const a=V.angle(r,W.aim(nav,r));
    V.step(r,{x:Math.cos(a),y:Math.sin(a)},emit);
    assert(r.travel&&V.dist(r,W.goal(r))>92,'Le détour doit éviter la place active')
  }
  assert.equal(r.guide,undefined);assert(V.valid(r));
  assert.equal(r.contracts.ravens,1<<(r.room-2));
  assert.equal(C.anchor(r),null);assert.equal(W.guide(r,6),null);
  assert(!V.valid({...r,guide:6}));
  V.step(r,idle,emit);
  assert.deepEqual(events,['raven']);
}
for(let area=0;area<5;area++){
  const r=start(0,area);
  assert.deepEqual(r.contracts,{mastery:0,ravens:0});
  assert.equal(C.anchor(r),null);assert(!V.valid({...r,guide:6}));
  for(let i=0;i<4;i++){
    depart(r);
    const anchor=C.anchor(r),goal=W.goal(r),a=V.angle(anchor,goal);
    assert(W.contains(anchor));
    follow(clone(r));
    follow({...clone(r),x:goal.x+92.01*Math.cos(a),y:goal.y+92.01*Math.sin(a)});
    arrive(r)
  }
}
// Combiner les trois primes indépendantes. Les deux premiers coffres
// rapportent toujours leur butin de base, même si la prime est déjà acquise.
function expedition(mask){
  let r=start();
  r.contracts.mastery=mask&1?4:3;
  const {events,emit}=log();
  function visit(point){
    Object.assign(r,point);
    V.step(r,idle,emit);V.step(r,idle,emit)
  }
  depart(r);
  visit(W.chests(r)[0]);
  visit(C.anchor(r));
  r=resume(r);
  if(mask&2){
    visit(W.chests(r)[1]);visit(W.chests(r)[2]);
  }
  assert.equal(W.count(r),mask&2?3:1);
  arrive(r);depart(r);
  if(mask&4)visit(C.anchor(r));
  assert.deepEqual(events,['raven',...(mask&2?[1]:[]),...(mask&4?['raven',2]:[])]);
  arrive(r);depart(r);
  assert.equal(C.anchor(r)===null,!!(mask&4));
  assert.equal(r.contracts.ravens,mask&4?3:1);
  return resume(r)
}
function finish(d,mask,win=false){
  const r=d.run=expedition(mask),before=d.shards;
  const bonuses=[12,8,10].filter((_,i)=>mask&(1<<i));
  const amount=bonuses.reduce((a,b)=>a+b,0);
  assert.equal(C.count(r),bonuses.length);
  assert.equal(C.reward(r),amount);
  assert.equal(G.finish(d,r),null,'Aucune prime avant le bilan');
  if(win){
    arrive(r);depart(r);arrive(r);
    r.wave=r.queue.length;r.delay=0;
    until(r,()=>r.stage==='won')
  }else{
    r.hp=1;r.ifr=0;projectile(r);
    assert.equal(r.stage,'lost')
  }
  const base=r.earned+10*W.count(r)+r.collected;
  assert.equal(S.total(r),base);
  assert.equal(G.finish(d,clone(r)),null);
  const prize=G.finish(d,r);
  assert.equal(prize.contracts,amount);assert.equal(d.run,null);
  assert.equal(G.finish(d,r),null);
  assert.equal(d.shards,before+base+prize.extra+amount);
  return prize
}
for(let mask=0;mask<8;mask++){
  const p=profile(),d=p.data;
  assert.equal(d.companion,'locked');
  const prize=finish(d,mask);
  assert.equal(!!prize.familiar,mask===7);
  assert.equal(d.companion,mask===7?'on':'locked');
  if(mask===7){
    const copy=profile();
    d.companion='off';
    assert(copy.importJSON(p.exportJSON(),V.valid));
    assert(!finish(copy.data,7,true).familiar);
    assert.equal(copy.data.companion,'off','Respecter la désactivation de Corvin')
  }
}
// Import d'un profil 0.6.3, puis tentatives d'import corrompu.
{
  const p=profile(),old=JSON.parse(p.exportJSON());
  old.data.run=start();delete old.data.run.contracts;delete old.data.companion;
  assert(p.importJSON(JSON.stringify(old),V.valid));
  assert.equal(p.data.companion,'locked');
  assert.deepEqual(p.data.run.contracts,{mastery:0,ravens:0});
  const file=JSON.parse(p.exportJSON()),before=p.exportJSON();
  for(const companion of ['enabled',false,2,null]){
    file.data.companion=companion;
    assert(!p.importJSON(JSON.stringify(file),V.valid))
  }
  file.data.companion='locked';
  for(const contracts of [null,{},[],{mastery:0,ravens:1},{mastery:0,ravens:16},
    {mastery:0,ravens:-1},{mastery:0,ravens:1.5},{mastery:5,ravens:0},
    {mastery:-1,ravens:0},{mastery:.5,ravens:0}]){
    file.data.run.contracts=contracts;
    assert(!p.importJSON(JSON.stringify(file),V.valid),JSON.stringify(contracts))
  }
  assert.equal(p.exportJSON(),before);
  const late=expedition(0);
  late.contracts.ravens=7;assert(!V.valid(late));
  for(const hero of [1,2]){
    const r=start(hero);r.contracts.mastery=3;assert(!V.valid(r))
  }
}
for(const hero of [0,1,2]){
  const r=V.practice(hero),{events,emit}=log();
  V.step(r,dash,emit);projectile(r,emit);
  assert.equal(r.contracts,undefined);
  assert.equal(C.anchor(r),null);
  assert.equal(C.count(r),0);assert.equal(C.reward(r),0);
  assert.deepEqual(events,[]);
  r.stage='lost';assert.equal(G.finish({run:r},r),null)
}
console.log('Contrats validés · 3 héros, 40 marches guidées, 8 combinaisons de primes, reprise et Corvin.');
