/* node tests/talentbattle.cjs · Talents actifs en combat, cumuls et reprises. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,G:RPG,P:Profile}})');
const {V,G,P}=load({}),clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0},attack={...idle,attack:true},spell={...idle,wave:true};
const dash={x:-1,y:0,dash:true};
function arena(hero,talents,skill='burst'){
  const kit={...G.snapshot(P.data),hero,level:3,skill};
  if(talents)kit.talents=talents;
  const r=V.start(47,skill==='nova'?4:0,[],kit);
  r.delay=0;V.step(r,idle);
  // Deux cibles sans recul pour isoler les dégâts et les soins.
  r.enemies.forEach((e,i)=>Object.assign(e,{type:'king',x:r.x+(hero===2?90:32),y:r.y+42*i,
    hp:500,max:500,delay:15,born:0}));
  return r
}
function recorder(){
  const damage=[],talents=[],heal=[];
  const emit=(tag,x,y,n,src)=>{
    if(tag==='damage')damage.push([src,n]);
    if(tag==='talent'){assert(Number.isFinite(x)&&Number.isFinite(y));talents.push(n)}
    if(tag==='heal')heal.push(n)
  };
  return {damage,talents,heal,emit}
}
function until(r,condition,input=idle,emit){
  for(let n=0;n<180&&!condition();n++)V.step(r,input,emit);
  assert(condition(),'Étape non atteinte')
}
function restored(r){
  const copy=clone(r);
  assert(V.valid(copy),'La copie doit être jouable');
  return copy
}
for(const hero of [0,1,2]){
  const ranged=hero===2,base=ranged?[18,20,32]:[12,16,26];
  const boost=[1.30,1.35,1.25][hero],life=[5,7,4][hero];
  // Le troisième coup profite du talent. L’Écho qui le répète n’en profite pas.
  for(const mask of [undefined,7]){
    const r=arena(hero,mask),log=recorder();
    r.enemies.length=1;
    until(r,()=>log.damage.length===3,attack,log.emit);
    const mult=r.stats.attack/100;
    assert.deepEqual(log.damage,base.map((n,i)=>['hit',Math.round(n*mult*(i===2&&mask?boost:1))]));
    V.step(r,dash,log.emit);
    until(r,()=>!r.echoes.length,idle,log.emit);
    assert.deepEqual(log.damage.slice(3),[['echo',Math.round(base[2]*.7*mult*(hero===1?.85:1))]]);
    assert.deepEqual(log.talents,mask?[2]:[])
  }
  // Les deux sources de répétition se renforcent mais il n'y a pas de troisième Écho.
  for(const mask of [undefined,56])for(const power of [false,true])for(const relic of [false,true]){
    const r=arena(hero,mask),log=recorder();
    r.enemies.length=1;r.relic=relic;
    if(power)r.powers=[0];
    V.step(r,attack,log.emit);
    until(r,()=>log.damage.length===1,idle,log.emit);
    V.step(r,dash,log.emit);
    until(r,()=>r.echoes[0]?.played===1,idle,log.emit);
    const back=restored(r);
    const saved=recorder();
    for(let i=0;i<70;i++){V.step(r,idle,log.emit);V.step(back,idle,saved.emit)}
    assert.deepEqual(back,r);
    assert.deepEqual(saved.talents,log.talents);
    const expected=[.7];
    if(mask||power)expected.push(mask&&power?.55:.35);
    const scale=base[0]*(relic?1.15:1)*(r.stats.attack/100)*r.stats.echo*(hero===1?.85:1);
    assert.deepEqual(log.damage.slice(1),expected.map(k=>['echo',Math.round(k*scale)]));
    assert.deepEqual(log.talents,mask?[5]:[]);
    assert.equal(r.echoes.length,0)
  }
  for(const skill of ['burst','nova'])for(const missing of [0,2,20]){
    const r=arena(hero,448,skill),log=recorder();
    r.enemies.forEach((e,i)=>Object.assign(e,{x:r.x+32,y:r.y+30*i}));
    r.hp-=missing;
    r.powers=[2];
    V.step(r,spell,log.emit);
    assert.equal(log.damage.filter(([kind])=>kind==='wave').length,2);
    assert(log.damage.some(([kind])=>kind==='zap'));
    const gain=Math.min(missing,life);
    assert.equal(r.hp,r.maxHP-missing+gain);
    assert.deepEqual(log.heal,gain?[gain]:[]);
    assert.deepEqual(log.talents,gain?[8]:[]);
    const back=restored(r);
    V.step(r,spell,log.emit);V.step(back,spell);
    assert.deepEqual(r,back);
    assert.equal(log.heal.length,gain?1:0,'La recharge empêche un deuxième soin')
  }
  const missed=arena(hero,448),log=recorder();
  missed.hp-=50;
  for(const e of missed.enemies)e.x=missed.x+150;
  V.step(missed,spell,log.emit);
  assert.equal(missed.hp,missed.maxHP-50);
  assert.deepEqual(log.talents,[])
}
// La salve d’un troisième tir touche chaque cible une seule fois.
{
  const r=arena(2,7),log=recorder();
  until(r,()=>r.stars.length===3,attack,log.emit);
  const copy=restored(r);
  for(let i=0;i<38;i++){V.step(r,idle,log.emit);V.step(copy,idle)}
  const base=32*r.stats.attack/100*1.25;
  assert.deepEqual(log.damage.slice(2),[['hit',Math.round(base)],['hit',Math.round(base*.75)]]);
  assert.deepEqual(log.talents,[2,2]);
  assert.deepEqual(r,copy)
}
// La puissance 55 % est réservée au cumul. La sauvegarde en vol doit inclure
// la Griffe du spectre sans jamais appliquer deux fois son multiplicateur.
for(const relic of [false,true]){
  const r=arena(2,56);
  r.powers=[0];r.relic=relic;
  V.step(r,attack);until(r,()=>r.stars.length);
  V.step(r,dash);
  until(r,()=>r.echoes[0]?.played===2&&r.stars.length);
  assert.equal(r.stars[0].mul,.55*(relic?1.15:1));
  const copy=restored(r);
  for(const edit of [q=>q.powers=[],q=>delete q.loadout.talents,q=>q.stars[0].mul=.56]){
    const invalid=clone(r);edit(invalid);
    assert(!V.valid(invalid))
  }
  const hp=r.enemies[0].hp;
  for(let i=0;i<35;i++){V.step(r,idle);V.step(copy,idle)}
  assert(r.enemies[0].hp<hp);
  assert.deepEqual(r,copy)
}
// Choisir Double spectral pendant le vol ne modifie pas une étoile déjà lancée.
{
  const r=arena(2,56);
  V.step(r,attack);until(r,()=>r.stars.length);
  V.step(r,dash);
  until(r,()=>r.echoes[0]?.played===2&&r.stars.length);
  assert.equal(r.stars[0].mul,.35);
  r.powers.push(0);
  const copy=restored(r);
  for(let i=0;i<35;i++){V.step(r,idle);V.step(copy,idle)}
  assert.deepEqual(r,copy)
}
// Sur les anciennes parties, Double spectral seul garde sa valeur historique.
{
  const r=arena(0),log=recorder();
  delete r.loadout.hero;
  r.powers=[0];r.enemies.length=1;
  V.step(r,attack,log.emit);
  until(r,()=>log.damage.length,idle,log.emit);
  V.step(r,dash,log.emit);
  until(r,()=>!r.echoes.length,idle,log.emit);
  assert.deepEqual(log.damage,[['hit',12],['echo',9],['echo',4]]);
  assert.deepEqual(log.talents,[])
}
// Le choix du héros en entraînement est indépendant du héros de campagne.
P.data.xp=195;
P.data.talents=[7,56,448];
for(const hero of [0,1,2]){
  const mask=P.data.talents[hero];
  for(const r of [V.belfry(hero),V.hunt(hero,3),V.sparring(G.snapshot(P.data,hero),0)]){
    assert.equal(r.loadout.talents,mask);
    assert.equal(r.loadout.hero,hero);
    assert(!V.valid(r))
  }
  for(const r of [V.practice(hero),V.runeTrial(hero,['hp']),V.floor(1,hero)])assert(!r.loadout.talents);
  const floor=V.floor(1,hero);
  floor.loadout.talents=mask;
  assert(!V.valid(floor,true))
}
console.log('OK · Talents des trois héros, coups directs, répétition, soins, tirs en vol et équipement de prêt.');
