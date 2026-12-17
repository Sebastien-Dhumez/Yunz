/* node tests/bestiary.cjs · Duels du bestiaire, piqué et résurrection. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
  ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
  '\nreturn {V:Voyage,G:RPG,P:Profile,T:Tower,W:World}})');
const {P,G,T,V,W}=load({}),pilot=require('./towerpilot.cjs')(V);
const idle={x:0,y:0},cast={...idle,wave:true},strike={...idle,attack:true};
const clone=o=>JSON.parse(JSON.stringify(o));
const until=(r,condition,input=idle,emit,steps=15*60)=>{
  for(let i=0;i<steps&&r.stage==='combat'&&!condition();i++)V.step(r,typeof input==='function'?input(r):input,emit);
  assert(condition(),'État non atteint · '+[r.hunt,r.stage,r.room,r.wave,r.time].join(' / '))
};
const get=(r,type)=>r.enemies.find(e=>e.type===type);
const wind=(r,k)=>r.enemies.find(e=>e.kind===k&&e.state==='wind');
const basic=G.snapshot(P.data),duel=(i,hero=0)=>V.hunt(hero,i,clone(basic),0);
const names=['crab','ray','toad','king','boss','boss','boss','boss','boss','gargoyle','ringer'];

// Un duel utilise les pièces du sanctuaire sans prendre la place d’une partie.
// Lancer les 33 rencontres avec une campagne ET une ascension en cours.
const d=P.data;
Object.assign(d,{rank:4,xp:20000,attempts:1,hero:2});
d.stash=G.outfit(2,4).gear.map(g=>g[2]);
d.worn=d.stash.map(o=>o.id);
const kit=G.snapshot(d);
d.run=V.start(140,d.rank,[],clone(kit));
T.start(d,1);
for(const r of [d.run,d.tower.run])until(r,()=>r.enemies.length);
const original=P.exportJSON(),initial=clone(kit);
assert(load({}).P.importJSON(original,V.valid));
assert(!V.valid({...clone(d.run),hunt:0}));
assert(!V.valid({...clone(d.tower.run),grave:{x:d.tower.run.x,y:d.tower.run.y}},true));
for(const [hero,index] of [[-1,9],[3,9],[0,-1],[0,11],[0,1.5],[1,'9']])
  assert.equal(V.hunt(hero,index,kit,d.rank),null);
for(const hero of [0,1,2])for(const [index,type] of names.entries()){
  const r=V.hunt(hero,index,kit,d.rank);
  assert(r.practice&&r.testForge&&r.hunt===index);
  assert.equal(r.loadout.hero,hero);assert.deepEqual(r.loadout.gear,initial.gear);
  assert.equal(r.loadout.area,type==='boss'?index-4:kit.area);
  assert(!V.valid(clone(r)));
  until(r,()=>r.enemies.length);
  assert(get(r,type));
  assert.equal(r.enemies.length,index===10?2:1);
  if(index===10)assert(get(r,'crab'));
  const gains=[];
  until(r,()=>r.stage!=='combat',pilot,tag=>{
    if(['drop','gearDrop','gear','pickup','contract','chest','clear'].includes(tag))gains.push(tag)
  },120*60);
  assert.equal(r.stage,'won','Duel '+index+' · héros '+hero);
  assert.deepEqual(gains,[]);
  assert(!r.earned&&!r.collected&&!r.crystals.length&&!r.finds?.length&&!r.ground?.length);
  assert.equal(G.finish(d,r),null);
  assert.deepEqual(kit,initial);
  assert.equal(P.exportJSON(),original)
}

// Sans équipement avancé, laisser le Sonneur terminer son rituel puis
// vaincre sa troupe. Deux morts comptabilisées pour trois adversaires.
for(const hero of [0,1,2]){
  const r=duel(10,hero),log=[];
  const record=tag=>{if(['death','revive','banish'].includes(tag))log.push(tag)};
  until(r,()=>get(r,'crab'));
  until(r,()=>r.grave,()=>{
    const a=V.angle(r,get(r,'crab'));
    return {x:Math.cos(a),y:Math.sin(a),attack:true,aim:false}
  },record);
  until(r,()=>r.enemies.some(e=>e.raised),idle,record);
  until(r,()=>r.stage==='won',pilot,record);
  assert.deepEqual(log,['death','revive','banish','death']);
  assert.equal(r.kills,2);
  assert.equal(P.exportJSON(),original)
}
{
  const loss=duel(9);
  until(loss,()=>loss.stage==='lost',idle,undefined,90*60);
  assert(!loss.untouched);
  assert.equal(G.finish(d,loss),null);
  assert.equal(P.exportJSON(),original)
}

// La cible est figée dès l’annonce. Sonder la limite dessinée, puis esquiver.
for(const hero of [0,1,2]){
  const r=duel(9,hero),events=[];
  until(r,()=>wind(r,'dive'),idle,(tag,x,y,k)=>{if(tag==='wind')events.push(k)});
  const e=wind(r,'dive'),{tx,ty}=e;
  assert.deepEqual(events,['dive']);assert.equal(e.total,1.22);
  assert.deepEqual([tx,ty],[r.x,r.y]);
  until(r,()=>e.timer<=V.DT);
  for(const [offset,dash] of [[V.DIVE-.01,false],[V.DIVE+.01,false],[0,true]]){
    const s=clone(r),g=get(s,'gargoyle'),hits=[];
    s.x=tx+offset;
    V.step(s,{x:dash?1:0,y:0,dash},(tag,x,y)=>{if(tag==='dive')hits.push([x,y])});
    assert.deepEqual(hits,[[tx,ty]]);assert.deepEqual([g.x,g.y],[tx,ty]);
    assert.equal(s.perfects,dash?1:0);
    until(s,()=>g.state==='rest');
    assert.equal(r.hp-s.hp,!dash&&offset<V.DIVE?e.dmg:0);
    assert.equal(s.untouched,r.hp===s.hp)
  }
  until(r,()=>e.state==='attack',{x:1,y:0});
  assert.deepEqual([e.x,e.y],[tx,ty]);
  const moving=duel(9,hero);
  until(moving,()=>wind(moving,'dive'));
  const point={x:moving.x,y:moving.y};
  until(moving,()=>get(moving,'gargoyle').state==='attack',{x:-1,y:0});
  assert(V.dist(moving,point)>V.DIVE);
  assert.equal(moving.hp,moving.maxHP);
  assert.equal(V.dist(get(moving,'gargoyle'),point),0)
}

// Une cloche sans sépulture crée une seule onde. Le troisième coup et le
// sort interrompent les préparations, même avec les projectiles de Lyra.
{
  const r=duel(10),events=[];
  until(r,()=>wind(r,'toll'));
  const bell=wind(r,'toll');assert.equal(bell.total,1.15);
  until(r,()=>r.rings.length,idle,(tag,x,y)=>{if(tag==='toll')events.push([x,y])});
  assert.deepEqual(events,[[bell.x,bell.y]]);
  assert.equal(r.rings.length,1);assert.equal(r.rings[0].owner,bell.id)
}
for(const hero of [0,1,2])for(const index of [9,10])for(const command of [cast,strike]){
  const r=duel(index,hero),k=index===9?'dive':'toll',events=[];
  until(r,()=>wind(r,k));
  const e=wind(r,k);
  r.enemies=[e];e.x=r.x+32;e.y=r.y;e.hp=e.max=200;
  until(r,()=>e.state!=='wind',command,(tag,x,y,id)=>{if(tag==='interrupt')events.push(id)});
  assert.equal(e.state,'stun');assert.deepEqual(events,[e.id]);
  if(command===strike)assert.equal(r.combo,3);
  assert(!r.rings.length)
}

// Une frappe simple ne coupe l’attaque que si le contrôle se déclenche.
// L’immobilisation entrave un piqué, mais laisse le Sonneur jouer sa note.
for(const index of [9,10])for(const key of ['','root','silence','stun','fear','charm']){
  const r=duel(index),k=index===9?'dive':'toll';
  until(r,()=>wind(r,k));
  const e=wind(r,k);r.enemies=[e];e.x=r.x+32;e.y=r.y;
  if(key)r.stats[key]=100;
  until(r,()=>e.hp<e.max,strike);
  assert.equal(e.state,!key||key==='root'&&index===10?'wind':'stun')
}

// Parcours avec des entrées ordinaires pour obtenir des vagues réellement
// jouées. Conserver les deux rencontres des Faubourgs pour les cas limites.
const encounters={};
for(let area=0;area<5;area++){
  const gear=area?kit:{...kit,gear:basic.gear};
  const r=V.start(140,d.rank,[],{...clone(gear),area}),seen=new Set();
  let oldRoom=false,oldWay=false;
  until(r,()=>r.room===5,()=>{
    if(r.travel){
      if(!area&&r.room===2&&!oldRoom){
        oldRoom=true;
        // Sauvegardes antérieures au bestiaire, avant la deuxième place.
        for(const queue of [['cr','crc','rrc','ccrc'],['ccr','ccrcc','crcrc','ccrccc']]){
          const old={...clone(r),queue:queue.slice()};
          assert(V.valid(old));assert.deepEqual(old.queue,queue)
        }
      }
      if(!area&&r.room===3&&!oldWay){
        oldWay=true;
        const prior=['tcc','rctc','tcrcc','ccrctc'];
        const legacy=['tc','rt','trc','ccrt'];
        for(const queue of [prior,legacy])for(const route of ['calm','storm']){
          const old={...clone(r),queue:[...queue]};
          assert(V.valid(old));
          assert(V.choose(old,route));assert(V.valid(old));
          assert.deepEqual(old.queue,route==='calm'?queue:[...queue,queue===legacy?'tcrr':'tccrcr'])
        }
      }
      const a=V.angle(r,W.goal(r));return {x:Math.cos(a),y:Math.sin(a)}
    }
    for(const type of ['gargoyle','ringer'])if(get(r,type)&&!seen.has(type)){
      assert(r.room>=2);assert(V.valid(clone(r)));seen.add(type);
      if(!area)encounters[type]=clone(r)
    }
    return pilot(r)
  },undefined,180*60);
  if(!area)assert(oldRoom&&oldWay);
  assert.deepEqual(seen,new Set(['gargoyle','ringer']))
}
for(let n=1;n<=15;n++)assert(!/[gs]/.test(T.plan(n).queue.join('')));

function resume(r){
  const fresh=load({}).P,file=JSON.parse(original);
  file.data.run=r;
  assert(fresh.importJSON(JSON.stringify(file),V.valid),'La campagne et la Tour doivent pouvoir reprendre');
  assert.deepEqual(fresh.data.tower,file.data.tower);
  assert.deepEqual(fresh.data.run,clone(r));
  return fresh.data.run
}
function isolate(type){
  // Laisser les autres adversaires à distance, hors de portée des tirs.
  const r=encounters[type];
  r.stars=[];r.echoes=[];r.bullets=[];r.rings=[];
  r.lock=r.atk=r.combo=r.wd=r.hitStop=r.buffer=r.dash=r.wait=0;r.last=null;
  for(const e of r.enemies){
    if(e.type===type)Object.assign(e,{x:r.x-65,y:r.y,delay:.6});
    else Object.assign(e,{x:r.x+225,y:r.y,delay:15})
  }
  return r
}
{
  const r=isolate('gargoyle');
  until(r,()=>wind(r,'dive'));
  const restored=resume(r),bad=clone(r);delete wind(bad,'dive').ty;
  assert(!V.valid(bad));
  for(let i=0;i<100;i++){V.step(r,idle);V.step(restored,idle)}
  assert.deepEqual(clone(r),clone(restored))
}
{
  const r=isolate('ringer'),victim=get(r,'crab');
  Object.assign(victim,{x:r.x+33,y:r.y,hp:1});
  until(r,()=>r.grave,strike);
  assert(!r.enemies.some(e=>e.id===victim.id));
  until(r,()=>wind(r,'revive'));
  const bell=wind(r,'revive'),{x,y}=r.grave;
  assert.deepEqual([bell.tx,bell.ty,bell.total],[x,y,1.8]);
  const saved=resume(r),corrupt=clone(r);corrupt.grave.x=NaN;
  assert(!V.valid(corrupt));
  const stop=clone(r),events=[];
  V.step(stop,cast,tag=>events.push(tag));
  assert(events.includes('interrupt'));assert(!stop.enemies.some(e=>e.raised));
  assert(V.valid(clone(stop)));
  // Une mort en pleine incantation retire définitivement la marque au sol.
  const slain=clone(r);get(slain,'ringer').hp=1;V.step(slain,cast);
  assert(!get(slain,'ringer')&&!slain.grave);
  assert(V.valid(clone(slain)));
  const shifted=clone(r);shifted.grave.y++;
  assert(!V.valid(shifted));
  for(const s of [r,saved]){
    const births=[];
    until(s,()=>s.enemies.some(e=>e.raised),idle,(tag,x,y)=>{if(tag==='revive')births.push([x,y])});
    assert.deepEqual(births,[[x,y]]);
    assert(!s.grave&&get(s,'ringer').raisedOnce);
    const raised=s.enemies.find(e=>e.raised);
    assert.equal(raised.type,'crab');assert.equal(raised.hp,V.health('crab',0)/2)
  }
  assert.deepEqual(clone(saved),clone(r));
  const after=resume(r),raised=after.enemies.find(e=>e.raised);
  assert(raised.id>victim.id&&new Set(after.enemies.map(e=>e.id)).size===after.enemies.length);
  const duplicate=clone(after);duplicate.enemies.push({...raised,id:++duplicate.uid});
  assert(!V.valid(duplicate));
  const missingFlag=clone(after);delete get(missingFlag,'ringer').raisedOnce;
  assert(!V.valid(missingFlag));
  // Éliminer la sentinelle ressuscitée. La source et la cible sont seules
  // à portée et les gemmes déjà présentes ne comptent pas comme un butin.
  after.stars=[];after.lock=after.atk=after.combo=after.buffer=0;after.last=null;
  get(after,'ringer').x=after.x+88;
  Object.assign(raised,{x:after.x-30,y:after.y,hp:1});
  const kills=after.kills,awards=[];
  until(after,()=>!after.enemies.includes(raised),strike,tag=>{
    if(['drop','gearDrop','death','banish','heal'].includes(tag))awards.push(tag)
  });
  assert.equal(after.kills,kills);assert.deepEqual(awards,['banish']);
  assert(!after.grave);assert(V.valid(clone(after)));
  until(after,()=>wind(after,'toll'));
  assert(!after.grave&&!after.enemies.some(e=>e.raised))
}
console.log('OK · Bestiaire, 33 duels, piqué, interruption, résurrection sans double butin et cinq secteurs.');
