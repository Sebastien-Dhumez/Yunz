/* node tests/drops.cjs · Du coup fatal au sac du sanctuaire. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('localStorage=>{const globalThis={localStorage};'+
  ['loot','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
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
function tick(r,n,input=idle){
  const taken=[];
  for(let i=0;i<n;i++)V.step(r,input,(tag,x,y,item)=>{
    if(tag==='gear')taken.push(item);
  });
  return taken;
}
const byDrop=items=>items.slice().sort((a,b)=>a.id-b.id);
// Accélérer la vague en groupant les cibles blessées devant le Brasier.
// Les éliminations, les objets, les cristaux et les transitions passent par le moteur.
function clearWave(r,offset=32){
  r.delay=0;V.step(r,idle);
  assert.ok(r.enemies.length);
  for(const e of r.enemies)Object.assign(e,{x:r.x+offset,y:r.y,hp:1,born:0,delay:1});
  const events=[];
  r.wd=0;
  V.step(r,{...idle,wave:true},(tag,x,y,item)=>{
    if(tag==='gearDrop')events.push({kill:r.kills,item});
    if(tag==='gear')assert.fail('Un objet doit atteindre le héros avant de rejoindre le sac');
  });
  assert.equal(r.enemies.length,0);
  return events;
}
function dropRoom(d,seed,offset=114){
  const r=start(d,seed);
  assert.deepEqual(clearWave(r),[]);
  assert.deepEqual(clearWave(r),[]);
  assert.equal(r.kills,5);
  const before=clone(r),events=clearWave(r,offset);
  assert.equal(events[0].kill,6);
  assert.deepEqual(events.map(e=>e.item),r.ground.map(q=>q.item));
  assert.equal(r.finds?.length||0,0);
  assert.deepEqual(clearWave(before,offset),events,'Le rechargement ne relance pas le tirage');
  assert.deepEqual(before,r);
  assert.ok(r.travel&&V.valid(clone(r)));
  return r;
}
function firstRoom(d,seed){
  const r=dropRoom(d,seed,32),expected=r.ground.map(q=>q.item);
  const taken=tick(r,90);
  assert.deepEqual(byDrop(taken),expected);
  assert.deepEqual(taken,r.finds);
  assert.equal(r.ground?.length||0,0);
  return r;
}
function lose(d){
  const r=d.run;
  r.hp=1;r.ifr=0;
  r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});
  V.step(r,idle);
  assert.equal(r.stage,'lost');
  const funds=d.shards,reward=G.finish(d,r);
  assert.equal(d.shards,funds+S.total(r)+reward.extra+reward.contracts);
  const credited=clone(d);
  assert.equal(G.finish(d,r),null);
  assert.deepEqual(d,credited,'Le bilan ne crédite les objets qu’une fois');
  return reward;
}

// Une pièce hors de portée demeure à sa place. La chute avant le sixième
// ennemi suffit à lever la garantie, y compris si le sac est encore vide.
{
  const {P:p}=load(),d=p.data,r=start(d,2);
  const [early]=clearWave(r,114);
  assert.equal(early.kill,2);
  assert.deepEqual(clearWave(r,114),[]);
  assert.deepEqual(clearWave(r,114),[]);
  assert.ok(r.travel);
  assert.deepEqual(tick(r,180),[]);
  const [q]=r.ground;
  assert.deepEqual(q.item,early.item);
  assert.equal(q.flight,-1);
  assert.equal(G.equipFind(d,r,q.item.id),false);
  Object.assign(r,W.goal(r));V.step(r,idle);
  assert.ok(!r.travel&&r.room===2);
  assert.deepEqual(r.ground.map(g=>g.item),[early.item]);
  reload(p);
  const reward=lose(d);
  assert.deepEqual(reward.finds,[]);
  assert.equal(reward.scrap,0);
  assert.deepEqual(d.stash,[]);
}

// Réutiliser la même chute stabilisée pour tester chaque limite de l’aimant.
{
  const {P:p}=load(),r=dropRoom(p.data,1);
  assert.deepEqual(tick(r,180),[]);
  const ground=reload(p).data.run, [piece]=ground.ground;
  assert.equal(piece.flight,-1);
  for(const [rank,reach] of [40,80,130,200].entries()){
    const at=distance=>{
      const state=clone(ground);
      state.loadout.magnet=rank;
      state.x=piece.x-distance;state.y=piece.y;
      return state;
    };
    const b=at(reach+1);
    assert.deepEqual(tick(b,60),[]);
    assert.equal(b.ground[0].flight,-1);
    b.x+=2;
    assert.deepEqual(tick(b,3),[]);
    assert.ok(b.ground[0].flight>=0);
    // Changer de direction après le passage à portée ne perd pas l’objet.
    const dash={x:-1,y:0,dash:true};
    assert.deepEqual(tick(b,90,dash),[piece.item]);
    assert.deepEqual(b.finds,[piece.item]);
    for(const skill of ['burst','nova']){
      const inside=at(2*reach-1),outside=at(2*reach+1);
      for(const s of [inside,outside]){
        s.loadout.skill=skill;s.wd=0;
        V.step(s,{...idle,wave:true});
        assert.equal(S.radius(s),2*reach);
      }
      assert.deepEqual(tick(inside,120),[piece.item]);
      assert.deepEqual(tick(outside,120),[]);
      assert.equal(outside.ground[0].flight,-1);
      assert.equal(S.radius(outside),reach);
    }
  }
  const saved=p.exportJSON();
  for(const tamper of [
    b=>b.ground=null,
    b=>b.ground.push(b.ground[0]),
    b=>b.finds=[b.ground[0].item],
    b=>b.ground[0].item.mods[0][1]=1000,
    b=>b.ground[0].item.level=1,
    b=>b.ground[0].item.id+=300,
    b=>b.ground[0].x=-1,
    b=>b.ground[0].age=-1,
    b=>b.ground[0].flight=1,
    b=>b.ground[0].duration=-1
  ]){
    const changed=JSON.parse(saved);
    tamper(changed.data.run);
    assert.equal(V.valid(clone(changed.data.run)),false,String(tamper));
    assert.equal(p.importJSON(JSON.stringify(changed),V.valid),false);
    assert.equal(p.exportJSON(),saved);
  }
  // Marcher vers l’objet, interrompre le vol, reprendre et comparer les
  // deux simulations jusqu’au bilan.
  for(let i=0;i<100&&r.ground[0].flight<0;i++){
    const a=V.angle(r,r.ground[0]);
    V.step(r,{x:Math.cos(a),y:Math.sin(a)});
  }
  assert.ok(r.ground[0].flight>=0);
  assert.equal(r.finds?.length||0,0);
  assert.equal(G.equipFind(p.data,r,piece.item.id),false);
  const resumed=reload(p).data.run;
  assert.deepEqual(tick(r,90),[piece.item]);
  assert.deepEqual(tick(resumed,90),[piece.item]);
  assert.deepEqual(resumed,clone(r));
  assert.deepEqual(tick(r,60),[]);
  assert.equal(r.ground?.length||0,0);
  // Les sauvegardes 0.6.0 ne comportaient aucune propriété ground.
  delete r.ground;
  const legacy=reload(p).data;
  assert.deepEqual(legacy.run.finds,[piece.item]);
  assert.deepEqual(tick(legacy.run,90),[]);
  assert.deepEqual(lose(legacy).finds,[piece.item.id]);
  assert.deepEqual(legacy.stash,[piece.item]);
}

// Deux objets lâchés ensemble restent distincts. Seul celui à portée
// entre dans le sac et reste acquis si l’expédition échoue.
{
  const {P:p}=load(),r=dropRoom(p.data,144);
  assert.deepEqual(tick(r,180),[]);
  const [a,b]=r.ground,dist=V.dist(a,b);
  assert.ok(dist>0);
  r.x=a.x+(a.x-b.x)/dist*39;r.y=a.y+(a.y-b.y)/dist*39;
  assert.deepEqual(tick(r,90),[a.item]);
  const resumed=reload(p).data;
  assert.deepEqual(resumed.run.ground.map(q=>q.item),[b.item]);
  assert.deepEqual(lose(resumed).finds,[a.item.id]);
  assert.deepEqual(resumed.stash,[a.item]);
}

{
  let {P:p}=load(),d=p.data,r=firstRoom(d,144);
  // Cette graine donne une arme mythique puis un anneau normal.
  const [weapon,ring]=byDrop(r.finds);
  assert.deepEqual(byDrop(r.finds).map(o=>[L.kind(o),o.tier]),[[0,4],[5,0]]);
  // La même graine conserve les identifiants, les types, les raretés et
  // l’élément. Les nouvelles runes sont utilisables dès le ramassage.
  const rolled=clone(weapon.mods);
  assert.ok(G.equipFind(d,r,weapon.id)&&G.equipFind(d,r,ring.id));
  assert.equal(r.stats.armorPen,29);assert.equal(r.stats.stun,1);
  assert.deepEqual(reload(p).data.run.stats,r.stats);
  assert.ok(G.restoreGear(d,r,ring.id)&&G.restoreGear(d,r,weapon.id));
  // Reprendre à présent les deux objets de la sauvegarde 0.12.1. Une
  // partie en cours garde ses anciens affixes sans relancer les dés.
  weapon.mods=[['speed',10],['attack',21],['cd',14],['hp',33],['earth',20]];
  ring.mods=[['echo',9]];
  assert.deepEqual(reload(p).data.run.finds,r.finds);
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
  assert.equal(r.stats.earth,20);
  assert.equal(L.bonus(r.stats,r.loadout.area),20);
  assert.equal(r.hp,53);
  assert.deepEqual([r.cd,r.wd],timers);
  assert.deepEqual(d.worn,[0,1,2,-1,-1,-1,-1]);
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
  assert.ok(G.equipFind(d,r,ring.id));
  assert.equal(r.stats.echo,1+ring.mods[0][1]/100);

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
  assert.equal(target.hp,hp-Math.round(12*r.stats.attack/100*1.2));
  const reward=lose(d);
  assert.deepEqual(reward.finds,[weapon.id,ring.id]);
  assert.equal(reward.scrap,0);
  assert.deepEqual(d.worn,[weapon.id,1,2,-1,-1,ring.id,-1]);
  assert.deepEqual(d.stash,[weapon,ring]);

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
  const next=byDrop(r.finds)[0];
  assert.deepEqual(next.mods,rolled);
  assert.notEqual(next.id,w.id,'Une graine rejouée produit une nouvelle instance');
  assert.ok(G.equipFind(d,r,next.id));
  assert.ok(G.change(d,'equip',0));
  assert.ok(G.change(d,'lock',w.id));
  assert.equal(G.change(d,'salvage',w.id),false);
  assert.ok(G.change(d,'lock',w.id));
  assert.ok(G.change(d,'salvage',w.id));
  assert.equal(d.shards,L.salvage(w));
  assert.equal(G.change(d,'salvage',w.id),false);
  // La copie de départ reste utilisable même après recyclage au sanctuaire.
  p=reload(p);d=p.data;r=d.run;
  assert.ok(G.restoreGear(d,r,next.id));
  assert.equal(r.stats.attack,100+mods.get('attack')+12);
  assert.ok(G.equipFind(d,r,next.id));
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
  const prior=clone(d.stash),r=firstRoom(d,953),[magic,rare]=byDrop(r.finds);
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

// Enchaîner la sortie d’une salle et une esquive pendant le rebond.
// Le héros traverse le rayon de l’objet et en ressort avant le décollage.
{
  const {P:p}=load(),r=dropRoom(p.data,1),[q]=r.ground;
  r.magnetTime=0;
  r.x=q.x-42;
  tick(r,1,{x:1,y:0,dash:true});
  tick(r,17,{x:1,y:0});
  assert.ok(V.dist(r,q)>S.radius(r)&&q.flight<0);
  const resumed=reload(p).data.run;
  assert.deepEqual(tick(resumed,90),[q.item]);
}

// Le même gardien est vaincu en duel puis en campagne.
{
  const duel=V.practice(1);
  assert.deepEqual(clearWave(duel),[]);
  assert.equal(duel.finds?.length||0,0);
  assert.equal(duel.ground?.length||0,0);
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

// Une pièce oubliée au premier lieu n’empêche pas de conclure la partie.
// À distance du gardien, le héros a le choix de s’approcher ou de partir.
{
  const {P:p}=load(),d=p.data,r=dropRoom(d,1);
  for(let i=2;i<=5;i++){
    Object.assign(r,W.goal(r));V.step(r,idle);
    if(i<5){r.wave=r.queue.length;r.delay=0;V.step(r,idle)}
  }
  const [{item}]=clearWave(r,130);
  assert.deepEqual(tick(r,180),[]);
  assert.equal(r.stage,'combat');
  assert.equal(r.ground.length,2);
  assert.ok(r.completed&&r.earned===100);
  const skip=reload(p).data;
  V.step(skip.run,{...idle,finish:true});
  assert.equal(skip.run.stage,'won');
  const prize=G.finish(skip,skip.run);
  assert.deepEqual(prize.finds,[]);
  assert.equal(prize.scrap,0);
  assert.equal(prize.loot.length,2);
  assert.equal(skip.stash.length,0);
  // La victoire est créditée automatiquement dès l’arrivée de la pièce.
  const take=reload(p).data;
  const origin=take.run.x;
  assert.deepEqual(tick(take.run,180,{x:1,y:0}),[item]);
  assert.ok(take.run.x>origin);
  assert.equal(take.run.stage,'won');
  const reward=G.finish(take,take.run);
  assert.deepEqual(reward.finds,[item.id]);
  assert.deepEqual(take.stash,[item]);
  assert.equal(take.shards,skip.shards);
}
console.log('OK · Équipements au sol et en vol, portées, sorts, reprise, bilan du gardien, statistiques, forge et recyclage.');
