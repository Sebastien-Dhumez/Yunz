/* node tests/drops.cjs · Du coup fatal au sac du sanctuaire. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('localStorage=>{const globalThis={localStorage};'+
  ['loot','profile','world','shards','rpg','voyage'].map(src).join('\n')+
  '\nreturn {V:Voyage,G:RPG,P:Profile,L:Loot,W:World,S:Shards}}');
const {V,G,L,W,S}=load();
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0};
function start(d,seed){
  d.attempts++;
  return d.run=V.start(seed,d.rank,d.lastTrio,G.snapshot(d));
}
function reload(p){
  const mem=new Map();
  const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
  const next=load(storage).P;
  assert.ok(next.importJSON(p.exportJSON(),V.valid));
  const resumed=load(storage).P;
  if(resumed.data.run)assert.ok(V.valid(resumed.data.run));
  assert.deepEqual(resumed.data,clone(p.data));
  return resumed;
}
// Accélérer la vague en groupant les cibles blessées devant le Brasier.
// Les éliminations, les objets, les cristaux et les transitions passent par le moteur.
function clearWave(r){
  r.delay=0;V.step(r,idle);
  assert.ok(r.enemies.length);
  for(const e of r.enemies)Object.assign(e,{x:r.x+32,y:r.y,hp:1,born:0,delay:1});
  const events=[];
  r.wd=0;
  V.step(r,{...idle,wave:true},(tag,x,y,item)=>{
    if(tag==='gear')events.push({kill:r.kills,item});
  });
  assert.equal(r.enemies.length,0);
  return events;
}
function firstRoom(d,seed){
  const r=start(d,seed);
  assert.deepEqual(clearWave(r),[]);
  assert.deepEqual(clearWave(r),[]);
  assert.equal(r.kills,5);
  const before=clone(r),events=clearWave(r);
  assert.equal(events[0].kill,6);
  assert.deepEqual(events.map(e=>e.item),r.finds);
  assert.deepEqual(clearWave(before),events,'Le rechargement ne relance pas le tirage');
  assert.deepEqual(before,r);
  assert.ok(r.travel&&V.valid(clone(r)));
  return r;
}
function lose(d){
  const r=d.run;
  r.hp=1;r.ifr=0;
  r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});
  V.step(r,idle);
  assert.equal(r.stage,'lost');
  const funds=d.shards,reward=G.finish(d,r);
  assert.equal(d.shards,funds+S.total(r)+reward.extra);
  const credited=clone(d);
  assert.equal(G.finish(d,r),null);
  assert.deepEqual(d,credited,'Le bilan ne crédite les objets qu’une fois');
  return reward;
}
{
  let {P:p}=load(),d=p.data,r=firstRoom(d,144);
  // Cette graine donne une arme mythique puis un talisman normal.
  const [weapon,talisman]=r.finds;
  assert.deepEqual(r.finds.map(o=>[o.id%3,o.tier]),[[0,4],[2,0]]);
  assert.equal(d.stash.length,0);
  assert.equal(G.change(d,'equip',weapon.id),false);
  assert.equal(G.equipFind(d,clone(r),weapon.id),false);
  assert.equal(G.equipFind(d,r,999),false);
  const original=clone(r.loadout.gear),mods=new Map(weapon.mods);
  r.hp=53;r.cd=.8;r.wd=3.1;
  const timers=[r.cd,r.wd];
  assert.ok(G.equipFind(d,r,weapon.id));
  assert.equal(r.maxHP,100+mods.get('hp'));
  assert.equal(r.stats.attack,100+mods.get('attack'));
  assert.equal(r.stats.speed,1-mods.get('speed')/100);
  assert.equal(V.cooldown(r),6*(1-mods.get('cd')/100));
  assert.equal(r.stats.echo,1+mods.get('echo')/100);
  assert.equal(r.hp,53);
  assert.deepEqual([r.cd,r.wd],timers);
  assert.deepEqual(d.worn,[0,1,2]);
  p=reload(p);d=p.data;r=d.run;
  assert.ok(G.restoreGear(d,r,weapon.id));
  assert.equal(r.maxHP,100);
  assert.deepEqual(r.loadout.gear,original);
  assert.ok(G.equipFind(d,r,weapon.id));
  assert.equal(r.hp,53);
  assert.deepEqual([r.cd,r.wd],timers);
  r.hp=r.maxHP;
  assert.ok(G.restoreGear(d,r,weapon.id));
  assert.equal(r.hp,100);
  assert.ok(G.equipFind(d,r,weapon.id));
  assert.equal(r.hp,100,'Changer d’arme ne soigne pas');
  assert.ok(G.equipFind(d,r,talisman.id));
  assert.equal(r.stats.spell,100+talisman.mods[0][1]);

  const saved=p.exportJSON();
  for(const tamper of [
    q=>delete q.finds,
    q=>q.finds.shift(),
    q=>q.initialGear[0]=q.loadout.gear[0],
    q=>q.finds.push(q.finds[0]),
    q=>q.finds[0].mods[0][1]=1000,
    q=>q.finds[0].mods.pop(),
    q=>q.loadout.gear[0][2].mods[1][1]=-1,
    q=>q.loadout.gear[0][2].id+=3,
    q=>q.initialGear[2]=q.initialGear[0]
  ]){
    const changed=JSON.parse(saved);
    tamper(changed.data.run);
    assert.equal(V.valid(clone(changed.data.run)),false);
    assert.equal(p.importJSON(JSON.stringify(changed),V.valid),false);
    assert.equal(p.exportJSON(),saved);
  }
  // Vérifier les dégâts effectivement infligés au lieu suivant.
  Object.assign(r,W.goal(r));V.step(r,idle);
  r.delay=0;V.step(r,idle);
  const target=r.enemies[0],hp=target.hp;
  Object.assign(target,{x:r.x+20,y:r.y,born:0,delay:1});
  V.step(r,{...idle,attack:true});
  for(let i=0;i<6;i++)V.step(r,idle);
  assert.equal(target.hp,hp-Math.round(12*r.stats.attack/100));
  const reward=lose(d);
  assert.deepEqual(reward.finds,[weapon.id,talisman.id]);
  assert.equal(reward.scrap,0);
  assert.deepEqual(d.worn,[weapon.id,1,talisman.id]);
  assert.deepEqual(d.stash,[weapon,talisman]);

  p=reload(p);d=p.data;
  const w=G.find(d,weapon.id);
  d.shards=120;
  for(let i=0;i<3;i++)assert.ok(G.change(d,'forge',w.id));
  assert.equal(d.shards,0);
  assert.equal(G.change(d,'forge',w.id),false);
  assert.deepEqual(w.mods,weapon.mods);
  assert.equal(G.change(d,'salvage',w.id),false);
  r=firstRoom(d,144);
  assert.equal(r.stats.attack,100+mods.get('attack')+12);
  assert.deepEqual(r.finds[0].mods,w.mods);
  assert.notEqual(r.finds[0].id,w.id,'Une graine rejouée produit une nouvelle instance');
  assert.ok(G.equipFind(d,r,r.finds[0].id));
  assert.ok(G.change(d,'equip',0));
  assert.ok(G.change(d,'lock',w.id));
  assert.equal(G.change(d,'salvage',w.id),false);
  assert.ok(G.change(d,'lock',w.id));
  assert.ok(G.change(d,'salvage',w.id));
  assert.equal(d.shards,L.salvage(w));
  assert.equal(G.change(d,'salvage',w.id),false);
  // La copie de départ reste utilisable même après recyclage au sanctuaire.
  p=reload(p);d=p.data;r=d.run;
  assert.ok(G.restoreGear(d,r,r.finds[0].id));
  assert.equal(r.stats.attack,100+mods.get('attack')+12);
  assert.ok(G.equipFind(d,r,r.finds[0].id));
  lose(d);
  assert.equal(d.worn[0],0,'Choix du prochain départ conservé');
  reload(p);
}

// Une place libre. Priorité à la pièce portée, puis à la plus rare.
for(const mode of ['plein','équipé','rareté']){
  const {P:p}=load(),d=p.data;
  const size=mode==='plein'?L.CAP:L.CAP-1;
  for(let i=1;i<=size;i++)d.stash.push(L.roll({seed:8,kills:i,loadout:{area:1}},{id:i,type:'boss'}));
  assert.ok(G.change(d,'equip',d.stash[0].id));
  assert.ok(G.change(d,'lock',d.stash[1].id));
  const prior=clone(d.stash),r=firstRoom(d,953),[magic,rare]=r.finds;
  assert.deepEqual([magic.tier,rare.tier],[1,2]);
  if(mode==='plein')assert.equal(G.equipFind(d,r,magic.id),false);
  if(mode==='équipé'){
    assert.ok(G.equipFind(d,r,magic.id));
    assert.equal(G.equipFind(d,r,rare.id),false);
  }
  reload(p);
  const reward=lose(d);
  const kept=mode==='plein'?[]:[mode==='équipé'?magic.id:rare.id];
  assert.deepEqual(reward.finds,kept);
  assert.equal(d.stash.length,L.CAP);
  assert.deepEqual(d.stash.slice(0,size),prior);
  const scrap=r.finds.filter(o=>!kept.includes(o.id)).reduce((n,o)=>n+L.salvage(o),0);
  assert.equal(reward.scrap,scrap);
  assert.equal(reward.extra,scrap);
  reload(p);
}

// Le tri groupé laisse intactes les pièces renforcées, protégées, rares
// et celles choisies pour l’expédition en cours ou la suivante.
{
  const {P:p}=load(),d=p.data;
  const make=(tier,i)=>{const o=L.sample(tier);o.id+=3*i;d.stash.push(o);return o};
  const active=make(0,0),worn=make(1,1),locked=make(1,2),forged=make(0,3);
  for(let tier=2;tier<5;tier++)make(tier,4+tier);
  const spare=[make(0,9),make(1,10)];
  assert.ok(G.change(d,'equip',active.id));
  start(d,105);
  assert.ok(G.change(d,'equip',worn.id));
  assert.ok(G.change(d,'lock',locked.id));
  d.shards=15;
  assert.ok(G.change(d,'forge',forged.id));
  assert.deepEqual(G.recycleList(d),spare);
  for(const item of G.recycleList(d))assert.ok(G.change(d,'salvage',item.id));
  assert.equal(d.shards,12);
  assert.deepEqual(G.recycleList(d),[]);
  reload(p);
}

// Le même gardien est vaincu en duel puis en campagne.
{
  const duel=V.practice(1);
  assert.deepEqual(clearWave(duel),[]);
  assert.equal(duel.finds?.length||0,0);
  const {P:p}=load(),d=p.data,r=start(d,505);
  for(let i=1;i<=4;i++){
    r.wave=r.queue.length;r.delay=0;V.step(r,idle);
    Object.assign(r,W.goal(r));V.step(r,idle);
  }
  assert.equal(r.room,5);
  const events=clearWave(r);
  assert.equal(events.length,1);
  assert.ok(events[0].item.tier>=2);
  for(let i=0;i<120&&r.stage==='combat';i++)V.step(r,idle);
  assert.equal(r.stage,'won');
  const reward=G.finish(d,r);
  assert.deepEqual(reward.finds,[events[0].item.id]);
  assert.equal(reward.loot.length,2,'Les récompenses fixes restent accessibles');
  reload(p);
}
console.log('OK · Butin en combat, restauration, statistiques, crédit unique, forge, recyclage et réserve pleine.');
