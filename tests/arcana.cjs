/* node tests/arcana.cjs · Du bonus de la pièce à son effet en combat. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','compare','reforge'].map(src).join('\n')+
 '\nreturn {P:Profile,L:Loot,G:RPG,V:Voyage}})');
const {P,L,G,V}=load({}),pilot=require('./towerpilot.cjs')(V);
const idle={x:0,y:0},attack={...idle,attack:true},cast={...idle,wave:true};
const proc=['crit','dodge','block','stealth','unstoppable','invuln','stun','root','silence','blind','fear','charm'];
function tick(r,n,input=idle){
  for(let i=0;i<n;i++)V.step(r,input)
}
// Compléter la pièce mythique par des résistances sans effet dans les Faubourgs.
// Seules les probabilités des scénarios isolés sont forcées à 100 %.
function setup(keys,hero){
  const mods=[...keys,'resFire','resWind','resWater','resLightning'].slice(0,5).map(k=>[k,L.range(k,4)[1]]);
  const o={id:18,name:0,tier:4,level:0,locked:false,mods};
  assert(L.valid(o));
  return {...P.data,hero,stash:[o],worn:[18,1,2,-1,-1,-1,-1]}
}
function scene(keys=[],hero=0){
  const d=keys.length?setup(keys,hero):{...P.data,hero};
  const r=V.start(47,0,[],G.snapshot(d));
  r.delay=0;V.step(r,idle);r.ifr=0;r.enemies.length=1;
  Object.assign(r.enemies[0],{type:'king',x:r.x+32,y:r.y,hp:500,max:500,delay:15,born:0});
  for(const key of keys)if(proc.includes(key))r.stats[key]=100;
  return r
}
function hit(keys=[],hero=0,input=attack,x=32,y=0){
  const r=scene(keys,hero),e=r.enemies[0];
  e.x=r.x+x;e.y=r.y+y;
  V.step(r,input);tick(r,hero===2?50:9,{...idle,aim:input.aim});
  return e.max-e.hp
}
for(const hero of [0,1,2]){
  const base=hit([],hero),magical=hero===2;
  assert.equal(hit(['crit'],hero),Math.round(base*1.5));
  assert(hit(['crit','critDmg'],hero)>hit(['crit'],hero));
  assert.equal(hit(['critDmg'],hero),base);
  for(const key of ['physical','armorPen','magic','magicPen']){
    const spell=key==='magic'||key==='magicPen';
    assert.equal(hit([key],hero)>base,spell===magical,key+' · attaque du héros '+hero);
    assert.equal(hit([key],hero,cast)>hit([],hero,cast),spell,key+' · sort')
  }
}
// La portée, la précision et la zone doivent modifier les collisions réelles.
for(const [key,hero,input,x,y] of [
  ['reach',0,attack,59,0],['reach',2,attack,193,0],['area',1,cast,125,0],
  ['accuracy',0,{...attack,aim:false},6,37],['accuracy',2,{...attack,aim:false},64,15]
]){
  assert.equal(hit([],hero,input,x,y),0);
  assert(hit([key],hero,input,x,y)>0,key+' · héros '+hero)
}
{
  function walk(keys){
    const r=scene(keys),x=r.x;
    tick(r,15,{x:-1,y:0});return x-r.x
  }
  assert(walk(['move'])>walk([]));
  for(const keys of [['energy'],['cost'],['energy','cost','cd']]){
    const r=scene(keys),delay=V.cooldown(r);
    assert(delay<V.cooldown(scene()));
    V.step(r,cast);const left=V.energy(r);
    assert(left<100&&r.wd>0);
    tick(r,60);assert(V.energy(r)>left);
    tick(r,Math.ceil(60*delay));
    assert.equal(r.wd,0);assert(V.energy(r)>=100-(r.stats.cost||0))
  }
}

// Charge physique, onde magique, soins et bouclier.
function charge(r){
  const e=r.enemies[0];
  Object.assign(e,{x:r.x+15,y:r.y,dir:Math.PI,state:'attack',kind:'king',timer:.3,done:false,dmg:20});
  V.step(r,idle);return r.maxHP-r.hp
}
function magic(keys){
  const r=scene(keys);
  r.rings.push({x:r.x-10,y:r.y,rad:9,speed:60,dmg:20,gap:null,limit:100,done:false});
  V.step(r,idle);return r.maxHP-r.hp
}
assert.equal(charge(scene()),20);assert.equal(magic([]),20);
for(const key of ['defense','ward','mitigation']){
  assert.equal(charge(scene([key]))<20,key!=='ward');
  assert.equal(magic([key])<20,key!=='defense')
}
assert.equal(charge(scene(['dodge'])),0);
assert.equal(charge(scene(['block'])),8);
{
  const r=scene(['shield']),before=r.stats.shield;
  assert.equal(charge(r),0);assert.equal(r.arcana.shield,before-20);
  r.ifr=0;assert.equal(charge(r),40-before);assert.equal(r.arcana.shield,0);
  const t=scene(['thorns']);charge(t);assert.equal(t.enemies[0].hp,500-Math.round(20*t.stats.thorns/100));
  const g=scene(['regen']);g.hp-=20;
  tick(g,61);assert.equal(g.hp,g.maxHP-20+g.stats.regen);
  tick(g,240);assert.equal(g.hp,g.maxHP)
}
for(const key of ['drain','omni'])for(const action of [attack,cast]){
  const r=scene([key]);r.hp-=30;
  V.step(r,action);tick(r,19);
  if(action===attack){V.step(r,attack);tick(r,10)}
  assert.equal(r.hp>r.maxHP-30,key==='omni'||action===attack,key+' · soin par type de dégât')
}
for(const key of ['stealth','unstoppable','invuln']){
  const r=scene([key]);V.step(r,{x:-1,y:0,dash:true});tick(r,18);
  assert(r.arcana[key]>0);
  if(key==='stealth'){
    const e=r.enemies[0];e.delay=0;e.x=r.x+40;
    tick(r,12);assert.equal(e.state,'walk')
  }else{
    assert.equal(charge(r),key==='invuln'?0:20);
    assert(!r.arcana.hinder)
  }
  tick(r,125);assert(!r.arcana[key])
}
{
  const a=scene(),b=scene(['tenacity']);charge(a);charge(b);
  assert(b.arcana.hinder>0&&b.arcana.hinder<a.arcana.hinder)
}

// Un seul impact, puis trois secondes sans attaque. Aucun effet ne se relance seul.
function applied(key){
  const r=scene([key]);
  V.step(r,attack);tick(r,8);assert(r.enemies[0].hexes[key]>0,key);
  return r
}
for(const key of ['bleed','poison','burn']){
  const r=applied(key),e=r.enemies[0],initial=e.hp;
  tick(r,190);assert.equal(initial-e.hp,Math.round((e.max-initial)*r.stats[key]/100),key);
  const after=e.hp;tick(r,120);assert.equal(e.hp,after)
}
{
  const a=scene(['bleed','burn','poison','omni','crit']),e=a.enemies[0],rng=a.rng;
  a.hp-=30;tick(a,25,attack);tick(a,200);
  const hits=[12,16].map(n=>Math.round(n*1.5));
  const total=hits.reduce((sum,n)=>sum+n+3*Math.round(n*a.stats.poison/100),0);
  assert.equal(e.hp,e.max-total,'Chaque impact doit conserver ses trois dégâts périodiques');
  assert.equal(a.hp,a.maxHP-30+Math.floor(total*a.stats.omni/100));
  assert.equal(a.rng,rng,'Les critiques ne déplacent pas le tirage des vagues')
}
{
  const r=applied('poison');r.enemies[0].hp=1;
  tick(r,200);assert.equal(r.kills,1);assert.equal(r.wave,2);
  assert(charge(applied('weakness'))<20);
  const v=applied('vulnerable'),e=v.enemies[0],hp=e.hp;
  tick(v,50);V.step(v,attack);tick(v,9);
  assert(hp-e.hp>hit([]))
}
for(const key of ['chill','stun','root','fear','silence','blind','charm','hemorrhage']){
  const r=applied(key),e=r.enemies[0];
  if(['chill','stun','root','fear'].includes(key)){
    e.x=r.x+110;e.delay=0;
    const x=e.x;tick(r,10);
    if(key==='chill')assert(e.x<x&&e.x>x-e.speed*10*V.DT);
    else if(key==='fear')assert(e.x>x);
    else assert.equal(e.x,x,key)
  }
  if(key==='blind')assert.equal(charge(r),0);
  if(key==='charm'){
    const other={...e,id:++r.uid,x:e.x+38,delay:5};delete other.hexes;
    const hp=other.hp;r.enemies.push(other);tick(r,75);assert(other.hp<hp)
  }
  if(key==='hemorrhage'){
    const a=scene(),b=a.enemies[0],hp=e.hp;b.hp=hp;
    charge(r);charge(a);
    assert(e.hp>hp&&e.hp<b.hp)
  }
  if(key==='silence'){
    Object.assign(e,{type:'toad',delay:0});
    tick(r,70);assert.equal(r.rings.length,0)
  }
  tick(r,190);assert(!e.hexes?.[key],key+' doit expirer')
}

// Reprise avec bouclier entamé, étoile en vol et poison actif. Les vrais jets
// de critiques doivent reprendre la même séquence, sans consommer le tirage des vagues.
{
  const {P:p}=load({}),{P:restored}=load({});
  const d=Object.assign(p.data,setup(['shield','reach','crit','poison','cost'],2));
  const r=d.run=V.start(121,0,[],G.snapshot(d));d.attempts++;
  r.delay=0;V.step(r,idle);r.ifr=0;
  Object.assign(r.enemies[0],{x:r.x+165,y:r.y,hp:500,max:500,delay:10,born:0});
  Object.assign(r.enemies[1],{x:r.x-240,y:r.y,delay:10});
  r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});
  V.step(r,cast);tick(r,40,attack);
  assert(r.stars.length&&r.enemies[0].hexes.poison>0&&r.arcana.shield<r.stats.shield);
  const raw=p.exportJSON();
  assert(restored.importJSON(raw,V.valid));
  assert.deepEqual(restored.data.run,r);
  for(const edit of [
    q=>q.arcana.shield=9999,q=>q.enemies[0].hexes.poison=99,q=>q.arcana.hinder=-1,
    q=>q.enemies[0].wounds[0].age=180,q=>q.enemies[0].wounds[0].key='crit',
    q=>q.arcana.energy=-1,q=>q.arcana.rng=1.5
  ]){
    const broken=JSON.parse(raw);edit(broken.data.run);
    assert(!restored.importJSON(JSON.stringify(broken),V.valid),String(edit));
    assert.deepEqual(restored.data.run,r)
  }
  // L'arme remplacée en plein tir n'annule ni l'étoile ni le poison déjà lancé.
  // La remettre ne doit pas non plus rendre les points de bouclier consommés.
  for(const game of [d,restored.data]){
    const run=game.run,shield=run.arcana.shield;
    const id=L.FIRST+3*(run.loadout.lootBase+run.enemies.pop().id-1);
    run.kills++;run.finds=[{id,name:0,tier:0,level:0,locked:false,mods:[['attack',3]]}];
    assert(G.equipFind(game,run,id));assert.equal(run.arcana.shield,0);
    assert(V.valid(JSON.parse(JSON.stringify(run))));
    assert(G.restoreGear(game,run,id));assert.equal(run.arcana.shield,shield);
    tick(run,150,attack)
  }
  assert.deepEqual(restored.data.run,r)
}
// Le grimoire accepte aussi les trois effets classiques, sans doublon ni sixième ligne.
for(const keys of [null,[],['crit','crit'],['unknown'],['crit','reach','armorPen','drain','move','speed']])
  assert.equal(V.runeTrial(0,keys),null);
const kit=V.runeTrial(1,['hp','speed','cd']),base=V.runeTrial(1,['reach']);
assert(kit.maxHP>base.maxHP&&kit.stats.speed<base.stats.speed&&V.cooldown(kit)<V.cooldown(base));
for(const hero of [0,1,2]){
  const original=P.exportJSON(),keys=['crit','shield','burn','reach','regen'];
  const r=V.runeTrial(hero,keys);
  assert(r.practice&&r.testForge&&r.runeTrial&&!V.valid(r));
  assert(!V.valid({...r,practice:false,testForge:false}));
  for(const k of keys)assert.equal(r.stats[k],L.range(k,4)[1]);
  for(let i=0;i<60*180&&r.stage==='combat';i++)V.step(r,pilot(r));
  assert.equal(r.stage,'won');assert.equal(r.wave,3);assert.equal(r.kills,r.queue.join('').length);
  assert(!r.earned&&!r.finds?.length&&!r.crystals.length);
  assert.equal(G.finish(P.data,r),null);assert.equal(P.exportJSON(),original)
}
console.log('OK · 39 effets de combat, altérations, énergie, reprise de Lyra et essais sans gain des trois héros.');
