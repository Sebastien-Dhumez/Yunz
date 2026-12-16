/* node tests/lyra.cjs · Lyra, salves astrales et reprise en plein vol. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const {G,V,World,Loot}=vm.runInThisContext('(()=>{'+['world','shards','loot','contracts','rpg','arcana','voyage'].map(src).join('\n')+'\nreturn {G:RPG,V:Voyage,World,Loot}})()');
const profile=vm.runInThisContext('(globalThis=>{'+src('loot')+'\n'+src('profile')+'\nreturn Profile})');
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0},fire={...idle,attack:true};
function tick(r,n,input=idle,emit){
  for(let i=0;i<n;i++)V.step(r,input,emit);
}
function until(r,condition,input=idle,emit){
  for(let i=0;i<180&&!condition();i++)V.step(r,input,emit);
  assert.ok(condition(),'État attendu non atteint');
}
function start(hero=2){
  return V.start(47,0,[],{area:0,hero,level:1,gear:[[0,0],[1,0],[2,0]],skill:'burst'});
}
// Un adversaire immobile pour isoler la précision et la portée de l’attaque.
function target(x=100,y=0,hero=2){
  const r=start(hero);
  until(r,()=>r.enemies.length);
  r.enemies.length=1;
  Object.assign(r.enemies[0],{x:r.x+x,y:r.y+y,hp:500,max:500,delay:15,born:0});
  return r;
}
{
  const r=target(0,-100),e=r.enemies[0],{x,y}=r;
  V.step(r,fire);
  until(r,()=>r.stars.length);
  assert.equal(e.hp,e.max,'Le tir doit parcourir la distance avant de blesser');
  assert.equal(r.stars.length,1);
  assert.equal(r.stars[0].kind,'hit');
  assert.equal(r.stars[0].combo,1);
  until(r,()=>e.hp<e.max);
  assert.equal(r.x,x);assert.equal(r.y,y,'Lyra ne se projette pas vers sa cible');
  assert.equal(r.stars.length,0);
  // Les deux autres héros restent au corps à corps.
  for(const hero of [0,1]){
    const melee=target(100,0,hero);
    tick(melee,60,fire);
    assert.equal(melee.enemies[0].hp,500);
    assert.ok(!melee.stars?.length);
  }
}
{
  // Avec la visée assistée, reculer ne détourne pas le tir. Les bonus
  // d'arme s'appliquent également aux étoiles.
  const r=target(),e=r.enemies[0],x=r.x;
  r.loadout.gear[0]=[9,1];r.stats=G.stats(r.loadout);
  V.step(r,{x:-1,y:0,attack:true});
  tick(r,35,{x:-1,y:0});
  assert.ok(r.x<x);
  assert.equal(e.max-e.hp,Math.round(r.last.dmg*r.stats.attack/100));
}
{
  const r=target(),e=r.enemies[0];
  const manual={...fire,aim:false};
  r.dir=Math.PI;
  V.step(r,manual);tick(r,60,{...idle,aim:false});
  assert.equal(e.hp,e.max,'La visée manuelle ne se retourne pas vers un ennemi');
  assert.equal(r.stars.length,0,'Un tir manqué finit par disparaître');
  r.dir=0;
  V.step(r,manual);tick(r,60,{...idle,aim:false});
  assert.ok(e.hp<e.max);
}
{
  const r=target(),salvos=[],hits=[];
  r.enemies[0].rad=42; // Assez large pour croiser les trois trajectoires.
  const emit=(tag,x,y,n,src)=>{
    if(tag==='star')salvos.push(n);
    if(tag==='damage')hits.push([src,n]);
  };
  until(r,()=>salvos.length===3,fire,emit);
  assert.deepEqual(salvos,[1,2,3]);
  const triple=r.stars.filter(o=>o.combo===3);
  assert.equal(triple.length,3);
  assert.equal(new Set(triple.map(o=>o.dir)).size,3);
  tick(r,60,idle,emit);
  assert.deepEqual(hits.map(([kind])=>kind),['hit','hit','hit'],'Une salve ne touche pas trois fois le même adversaire');
  assert.equal(r.stars.length,0);
}
// La salve a trois trajectoires distinctes si des adversaires entourent Lyra.
// Reprendre juste après le premier contact conserve les cibles déjà touchées.
{
  const r=target(76);
  for(const dy of [-130,130])r.enemies.push({...r.enemies[0],x:r.x,y:r.y+dy,id:++r.uid});
  until(r,()=>r.stars.some(s=>s.combo===3),fire);
  const oldHp=r.enemies.map(e=>e.hp);
  until(r,()=>r.stars.length===2);
  assert.ok(r.enemies[0].hp<oldHp[0]);
  const after=r.enemies[0].hp;
  assert.ok(r.stars.every(s=>s.skip.includes(r.enemies[0].id)));
  const copy=clone(r);
  assert.ok(V.valid(copy));
  for(const game of [r,copy])tick(game,35);
  assert.deepEqual(copy,r);
  assert.equal(r.enemies[0].hp,after);
  assert.ok(r.enemies.slice(1).every(e=>e.hp<e.max));
}
// À 20 m de Lyra, seule la portée accrue du troisième tir peut toucher.
for(const extra of [false,true]){
  const r=target(200);
  if(extra)r.powers=[4];
  until(r,()=>r.stars.some(s=>s.combo===3),{...fire,aim:false});
  tick(r,60);
  assert.equal(r.enemies[0].hp<500,extra);
}
{
  const r=target(),hits=[],salvos=[];
  const emit=(tag,x,y,n,src)=>{
    if(tag==='damage')hits.push(src);
    if(tag==='starEcho')salvos.push(n);
  };
  r.powers=[0];
  V.step(r,fire,emit);
  until(r,()=>r.stars.length,idle,emit);
  V.step(r,{x:-1,y:0,dash:true},emit);
  until(r,()=>r.stars.some(s=>s.kind==='echo'),idle,emit);
  assert.ok(r.usedEcho);
  tick(r,90,idle,emit);
  assert.deepEqual(salvos,[1,1]);
  assert.deepEqual(hits,['hit','echo','echo']);
}
// Un profil peut changer de héros au sanctuaire sans modifier le tir en vol.
{
  const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
  const open=()=>profile({localStorage:storage});
  let p=open();
  assert.equal(G.heroes[2],'Lyra');
  assert.ok(G.hero(p.data,2));assert.ok(p.save());
  p=open();assert.equal(p.data.hero,2);
  const r=p.data.run=V.start(51,0,[],G.snapshot(p.data));
  until(r,()=>r.enemies.length);
  until(r,()=>r.stars.length,fire);
  assert.ok(G.hero(p.data,1));
  assert.ok(p.save());
  const restored=open().data;
  assert.equal(restored.hero,1);
  assert.equal(restored.run.loadout.hero,2);
  assert.ok(V.valid(restored.run));
  const raw=p.exportJSON(),copy=profile({});
  assert.ok(copy.importJSON(raw,V.valid));
  assert.deepEqual(copy.data.run,restored.run);
  const before=clone(copy.data);
  for(const edit of [
    q=>q.loadout.hero=0, q=>q.stars=null, q=>q.stars.push(null), q=>q.stars[0].kind='enemy',
    q=>q.stars[0].dir='0', q=>q.stars[0].remaining=-1, q=>q.stars[0].combo=4,
    q=>q.stars[0].mul=99, q=>q.stars[0].skip=[-1], q=>q.stars[0].wing=true,
    q=>q.stars=Array(100).fill(q.stars[0])
  ]){
    const bad=JSON.parse(raw);
    edit(bad.data.run);
    assert.equal(copy.importJSON(JSON.stringify(bad),V.valid),false,String(edit));
    assert.deepEqual(copy.data,before,'Un import incorrect doit conserver le profil');
  }
  for(const game of [r,restored.run,copy.data.run])tick(game,120,fire);
  assert.deepEqual(restored.run,r);assert.deepEqual(copy.data.run,r);
}
// Combats complets avec le seul stick, l’attaque, l’esquive et le sort.
// Le pilote maintient la distance et rejoint le butin du gardien.
function pilot(r){
  const walk=a=>({x:Math.cos(a),y:Math.sin(a)});
  const prize=Loot.guardian(r);
  if(prize)return prize.flight<0&&!prize.burst?walk(V.angle(r,prize)):idle;
  if(r.travel)return walk(V.angle(r,World.goal(r)));
  const e=r.enemies.slice().sort((a,b)=>V.dist(r,a)-V.dist(r,b))[0];
  if(!e)return idle;
  const d=V.dist(e,r),a=V.angle(r,e);
  const warning=r.enemies.some(b=>b.state==='wind'&&b.timer<.075)
    ||r.rings.some(w=>w.rad>0&&Math.abs(V.dist(r,w)-w.rad)<9)||r.bullets.some(p=>V.dist(r,p)<16);
  const dash=warning&&!r.cd;
  const move=dash?walk(a+Math.PI/2):d>130?walk(a):d<85?walk(a+Math.PI):idle;
  return {...move,attack:d<158,wave:d<100&&!dash,dash};
}
for(const duel of [true,false]){
  const {data}=profile({});
  assert.ok(G.hero(data,2));
  const r=duel?V.practice(2):V.start(10,0,[],G.snapshot(data));
  if(!duel)data.run=r;
  assert.equal(r.loadout.hero,2);
  const events=new Set(),emit=tag=>events.add(tag);
  for(let i=0;r.stage==='combat'&&i<60*360;i++){
    if(!duel&&r.room===3&&V.pending(r)==='power'){
      // La salve et son Écho sont déjà lancés lorsque la portée est améliorée.
      until(r,()=>r.stars.some(s=>s.combo===3),fire);
      V.step(r,{x:-1,y:0,dash:true});
      assert.ok(r.echoes.some(g=>g.combo===3));
      assert.ok(V.valid(clone(r)));
      assert.ok(V.choose(r,4));
      assert.ok(V.valid(clone(r)),'Une attaque antérieure au bonus de portée doit rester valide');
      assert.ok(V.choose(r,'calm'));
    }
    V.step(r,pilot(r),emit);
    if(!duel&&i%180===0&&r.stage==='combat')assert.ok(V.valid(clone(r)));
  }
  assert.equal(r.stage,'won',duel?'Duel de Lyra':'Expédition de Lyra');
  assert.ok(events.has('star'));
  assert.equal(r.stars.length,0);
  if(duel){
    assert.equal(r.earned+r.collected+r.found,0);
    for(const tag of ['gearDrop','gear','drop','pickup','chest','clear'])assert.ok(!events.has(tag));
    assert.equal(G.finish({run:r},r),null);
  }else{
    assert.equal(r.earned,100);assert.ok(r.powers.includes(4));
    assert.ok(events.has('gear')&&events.has('drop'));
    assert.ok(G.finish(data,r).finds.length);
    assert.equal(G.finish(data,r),null);
    assert.equal(data.wins,1);
  }
}
console.log('OK · Lyra, portée, visée, salves, Échos, reprise en vol, duel et expédition.');
