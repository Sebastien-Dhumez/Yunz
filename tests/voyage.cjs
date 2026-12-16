/* Contrôles de simulation de Yunz. Lancer depuis le dossier du jeu avec
   node tests/voyage.cjs. Aucun accès réseau, ni horloge système requise. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = f => fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const {V,G,World,Loot} = vm.runInThisContext('(()=>{'+['loot','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+'\nreturn {V:Voyage,G:RPG,World,Loot}})()');
const idle={x:0,y:0,attack:false,dash:false,wave:false,aim:true};
const clone = o=>JSON.parse(JSON.stringify(o));
assert.equal(World.W,3840);
assert.equal(World.H,2160);

function walking(r,p){
  const a=V.angle(r,p);
  return {...idle,x:Math.cos(a),y:Math.sin(a)};
}

/* Le pilote utilise les seules commandes du jeu. Il vise le monstre le plus
   proche, ferme la distance, frappe et cherche à esquiver les signaux visibles. */
function pilot(r,style='dodge'){
  const prize=Loot.guardian(r);
  if(prize)return prize.flight<0&&!prize.burst?walking(r,prize):idle;
  if(r.travel)return walking(r,World.places(r)[r.room-1]);
  const e=r.enemies.slice().sort((a,b)=>V.dist(a,r)-V.dist(b,r))[0];
  if(!e)return idle;
  const d=V.dist(e,r), a=V.angle(r,e);
  const danger=r.enemies.some(b=>b.state==='wind'&&b.timer<.075&&b.kind!=='bells'&&b.kind!=='toad'&&b.kind!=='ray'&&V.dist(b,r)<90)
    ||r.rings.some(w=>w.rad>0&&Math.abs(V.dist(r,w)-w.rad)<9)
    ||r.bullets.some(p=>V.dist(r,p)<16);
  const dash=style!=='basic'&&danger&&!r.cd;
  const move=d>e.rad+16||dash;
  return {x:move?Math.cos(a):0,y:move?Math.sin(a):0,attack:d<e.rad+48,wave:d<100&&!r.wd&&!dash,dash,aim:true};
}
function play(seed,route='calm',rank=0,style='dodge',stopAt=6){
  let r=V.start(seed,rank);
  assert.equal(r.travel,false);
  assert.ok(V.dist(r,World.places(r)[0])<30);
  const summary={spawns:0,clears:[],power:[],phases:0,echoes:0,stuns:0,ms:[],relic:false,arrivals:[],kills:0,dropped:0,collected:0};
  const value=crystals=>crystals.reduce((sum,q)=>sum+q.value,0);
  let finalDrop=[],expectedEnd;
  function event(tag,x,y,n){
    if(tag==='death')summary.kills++;
    if(tag==='drop'){
      const batch=r.crystals.slice(-n);
      assert.equal(batch.length,n);
      assert.ok(batch.every(q=>q.value===1||q.value===3));
      summary.dropped+=value(batch);
      if(r.room===5)finalDrop=batch.map(q=>q.id);
    }
    if(tag==='pickup')summary.collected+=n;
    if(tag==='clear'){
      assert.equal(r.room,n);
      assert.equal(r.earned,20*n);
      assert.equal(summary.clears.length+1,n);
      assert.equal(r.clearing>0,n===5,'Seul le gardien déclenche le délai de bilan');
      if(n===5)expectedEnd=r.time+r.clearing;
      summary.clears.push(n);summary.ms.push(+r.time.toFixed(2));
    }
    if(tag==='spawn'){
      ++summary.spawns;
      for(const e of r.enemies)assert.ok(V.dist(e,r)>80,'Apparition trop proche');
    }
    if(tag==='phase')summary.phases++;
    if(tag==='echo')summary.echoes++;
    if(tag==='stun')summary.stuns++;
  }
  let frame=0;
  while(frame++<60*360 && !['won','lost'].includes(r.stage)){
    const x=r.x,y=r.y,travel=r.travel,room=r.room,earned=r.earned;
    const pending=V.pending(r);
    assert.equal(r.stage,'combat','Aucun écran obligatoire pendant une expédition');
    if(pending==='power'){
      assert.ok(r.travel&&[3,5].includes(room));
      assert.equal(r.cards.length,3);
      assert.equal(new Set(r.cards).size,3);
      assert.ok(V.valid(clone(r)));
      if(r.reroll){
        const original=r.cards.slice().sort().join();
        assert.equal(V.choose(r,'again'),true);
        assert.notEqual(r.cards.slice().sort().join(),original);
        assert.equal(V.choose(r,'again'),false);
      }else assert.equal(V.choose(r,'again'),false);
      assert.equal(r.cards.some(c=>r.powers.includes(c)),false);
      assert.equal(V.choose(r,-1),false);
      const pick=r.cards[0];
      assert.ok(V.choose(r,pick));
      summary.power.push(pick);
      assert.deepEqual(r.powers,summary.power);
      assert.deepEqual(r.cards,[]);
      assert.equal(V.pending(r),room===3?'route':'');
      assert.equal(V.choose(r,pick),false);
    }else if(pending==='route'){
      assert.ok(r.travel&&room===3);
      assert.ok(V.valid(clone(r)));
      const oldHP=r.hp;
      assert.equal(V.choose(r,'void'),false);
      assert.ok(V.choose(r,route));
      assert.equal(r.hp,route==='calm'?Math.min(oldHP+25,r.maxHP):oldHP);
      assert.equal(V.pending(r),'');
      assert.equal(V.choose(r,route),false);
    }else{
      if(!(frame%180))assert.ok(V.valid(clone(r)), 'Reprise invalide');
      V.step(r,!r.travel&&r.room>=stopAt?idle:pilot(r,style),event);
      if(r.room===4)summary.relic=r.relic;
      // Relancer le moteur à partir du JSON juste après le crédit de salle.
      if(r.earned!==earned){
        assert.equal(r.earned,earned+20);
        if(room<5)assert.ok(r.travel&&r.room===room+1);
        assert.ok(V.valid(clone(r)));
        r=clone(r);
      }
      assert.ok(Number.isFinite(r.x)&&Number.isFinite(r.y)&&Number.isFinite(r.hp));
    }
    // Un pas peut cumuler déplacement, visée assistée et poussées de plusieurs
    // adversaires. La sélection des cartes ne doit jamais téléporter Néri.
    assert.ok(Math.hypot(r.x-x,r.y-y)<24,'Saut de position, graine '+seed+', étape '+r.room);
    assert.ok(r.x>=0&&r.x<=World.W&&r.y>=0&&r.y<=World.H);
    if(pending){
      assert.equal(r.x,x);assert.equal(r.y,y);
      assert.equal(r.room,room);assert.equal(r.travel,true);
    }
    if(room!==r.room){
      assert.equal(r.room,room+1);
      assert.equal(r.travel,true);
      assert.equal(V.pending(r),[3,5].includes(r.room)?'power':'');
      assert.ok(Math.hypot(r.x-x,r.y-y)<=330*V.DT+1e-8,'Au plus un pas d’esquive au départ');
    }
    if(r.travel){
      assert.equal(r.stage,'combat');
      assert.equal(r.enemies.length,0);
      assert.equal(r.earned,(r.room-1)*20);
    }else if(travel){
      assert.equal(V.pending(r),'');
      assert.ok(V.dist(r,World.places(r)[r.room-1])<=92,'Arrivée avant le prochain lieu');
      summary.arrivals.push(r.room);
    }
  }
  assert.ok(['won','lost'].includes(r.stage),'Partie bloquée, graine '+seed);
  if(r.stage==='won'){
    assert.ok(r.time>=expectedEnd-1e-8&&r.time<expectedEnd+2,'Temps de marche et de ramassage après le gardien');
    assert.ok(!Loot.guardian(r)&&r.finds.some(o=>Math.floor((o.id-15)/3)===r.uid),'Équipement du gardien ramassé');
    assert.equal(finalDrop.length,6);
    assert.ok(!r.crystals.some(q=>finalDrop.includes(q.id)),'Le bilan doit inclure tous les cristaux du gardien');
  }
  const before=JSON.stringify(r);
  for(let i=0;i<60;i++)V.step(r,idle,event);
  assert.equal(JSON.stringify(r),before,'Une partie close doit rester figée');
  assert.equal(summary.kills,r.kills);
  assert.equal(summary.collected,r.collected);
  assert.equal(summary.dropped,r.collected+value(r.crystals),'Chaque fragment doit être au sol, en vol ou ramassé');
  return {seed,route,status:r.stage,room:r.room,hp:r.hp,earned:r.earned,time:+r.time.toFixed(1),frame,...summary};
}
/* Banc d’essai ciblé de l’Écho. Seules ces deux situations unitaires
   positionnent directement les personnages, pour éliminer les autres dégâts.
   Les 100 parties jouées en dessous ne modifient jamais l’état à la main. */
function verifyEcho(perfect){
  const r=V.start(8);
  while(!r.enemies.length)V.step(r,idle);
  const foe=r.enemies[0];
  r.enemies=[foe];
  Object.assign(foe,{x:r.x+20,y:r.y,delay:5,speed:0,hp:500,max:500});
  Object.assign(r,{last:{dir:0,time:r.time,range:47,dmg:26,combo:3},ifr:0});
  if(perfect)Object.assign(foe,{state:'attack',timer:.05,dir:Math.PI});
  const echoes=[];
  function event(tag,x,y,n,src){if(tag==='damage'&&src==='echo')echoes.push(n)}
  V.step(r,{...idle,x:1,dash:true},event);
  const snap=clone(r);
  assert.ok(V.valid(snap));
  for(let i=0;i<30;i++)V.step(r,idle,event);
  assert.deepEqual(echoes,[]);
  for(let i=0;i<60;i++)V.step(r,idle,event);
  assert.deepEqual(echoes,[perfect?26:18]);
  assert.equal(r.perfects,perfect?1:0);
  for(let i=0;i<90;i++)V.step(snap,idle);
  assert.deepEqual(clone(r),snap,'Un Écho chargé doit être rejoué une seule fois après reprise');
}
verifyEcho(false);
verifyEcho(true);

// Une branche d'exploration issue du premier trajet. Les commandes franchissent
// plusieurs écrans sans charger de nouvelle scène ni réinitialiser la position.
function freeRoam(){
  const r=V.start(8);
  for(let i=0;i<60*90&&!r.travel;i++)V.step(r,pilot(r));
  assert.ok(r.travel&&r.room===2);
  function dashDistance(x,y){
    const probe=clone(r);
    for(let i=0;i<10;i++)V.step(probe,{...idle,x,y,dash:i===0});
    return V.dist(probe,r);
  }
  const east=dashDistance(1,0);
  assert.ok(east>40);
  for(const [x,y] of [[0,1],[0,-1],[1,1],[-1,0]]){
    assert.ok(Math.abs(dashDistance(x,y)-east)<1e-6,'Esquive asymétrique en déplacement');
  }
  function cross(x,y){
    for(let i=0;i<60*30;i++){
      const oldX=r.x,oldY=r.y;
      V.step(r,{...idle,x,y});
      assert.ok(r.travel&&World.contains(r));
      const distance=Math.hypot(r.x-oldX,r.y-oldY);
      assert.ok(distance<10);
      if(!distance)return;
    }
    assert.fail('Le bord de la carte est introuvable');
  }
  cross(-1,1);
  const west=r.x,south=r.y;
  cross(1,0);
  const eastEdge=r.x;
  assert.ok(eastEdge-west>480*7);
  cross(0,-1);
  const north=r.y;
  assert.ok(south-north>270*6);
  cross(-1,0);
  assert.equal(r.x,west);
  assert.equal(r.y,north);
  assert.ok(V.valid(clone(r)));
  console.log('Étendue parcourue dans les deux axes',eastEdge-west,'×',south-north);
}
freeRoam();

const calm=play(1,'calm');
assert.deepEqual(play(1,'calm'),calm,'Rejouer les mêmes commandes avec la même graine');
assert.equal(calm.status,'won');
assert.deepEqual(calm.arrivals,[2,3,4,5]);
assert.equal(calm.earned,100);
assert.equal(calm.kills,68);
assert.ok(calm.collected>0&&calm.collected<calm.dropped);
assert.equal(calm.phases,1);
assert.ok(calm.echoes>0);
assert.ok(!calm.relic);
const storm=play(1,'storm');
assert.equal(storm.status,'won');
assert.deepEqual(storm.arrivals,[2,3,4,5]);
assert.ok(storm.relic);
assert.equal(storm.spawns,calm.spawns+1);
assert.equal(storm.kills,calm.kills+6);
const loss=play(1,'calm',0,'dodge',3);
assert.equal(loss.status,'lost');
assert.equal(loss.earned,40);
const basic=play(1,'calm',0,'basic');
const seeds=[], pairs=new Set();
for(let i=1;i<=100;i++){
  const result=play(i,i%2?'calm':'storm',i%4);
  seeds.push(result);
  if(result.power.length===2)pairs.add(result.power.slice().sort().join('+'));
}
const successes=seeds.filter(r=>r.status==='won');
console.log('Paires naturelles',pairs.size,'sur 15.');
console.log('Victoire sur',successes.length,'graines sur 100. Boss atteint sur',seeds.filter(s=>s.room===5).length);
const times=successes.map(s=>s.time).sort((a,b)=>a-b);
console.log('Durées d’expédition simulées (s), min, médiane, max',times[0],times[Math.floor(times.length/2)],times.at(-1));
console.log('Défaites',seeds.filter(s=>s.status==='lost').map(s=>s.seed));
console.log('Graine 1 sans esquive',basic.status,basic.room,basic.earned,basic.time);
assert.equal(pairs.size,15);
assert.equal(seeds.filter(s=>s.arrivals.includes(5)).length,100,'Chaque graine doit permettre de rejoindre le boss avec le pilote');
console.log('Tests de simulation réussis.');
const testSave=V.start(5);
assert.ok(V.valid(testSave));
assert.ok(!V.valid({...testSave, stage:'power'}));
assert.ok(!V.valid({...testSave, last:{dmg:'x'}}));
assert.ok(!V.valid({...testSave, queue:[]}));
assert.ok(!V.valid({...testSave,earned:60}));
assert.ok(!V.valid({...testSave,x:World.W+1}));
assert.ok(!V.valid({...testSave,y:-1}));
assert.ok(!V.valid({...testSave,found:64}));
assert.ok(!V.valid({...testSave,collected:-1}));
assert.ok(!V.valid({...testSave,crystals:[{}]}));
assert.ok(!V.valid({...testSave,loadout:{...testSave.loadout,magnet:4}}));
/* Simulation + véritable module de sauvegarde avec support mémoire. */
const storeMap=new Map();
const localStorage={getItem:k=>storeMap.get(k)??null,setItem:(k,v)=>storeMap.set(k,v),removeItem:k=>storeMap.delete(k)};
function mount(){
  return vm.runInNewContext(src('loot')+'\n'+src('profile')+'\nProfile',{localStorage});
}
let profile=mount(),r=V.start(3810),saves=0,resumedFlight=false;
const journeys=new Set();
for(let frame=0;frame<60*360;frame++){
  if(r.stage!=='combat')break;
  const pending=V.pending(r),earned=r.earned;
  if(pending==='power')assert.ok(V.choose(r,r.cards[0]));
  else if(pending==='route')assert.ok(V.choose(r,'storm'));
  else V.step(r,pilot(r));
  const flight=!resumedFlight&&r.crystals.some(q=>q.flight>=0);
  if((flight||frame%113===0||earned!==r.earned||pending)&&r.stage==='combat'){
    profile.data.run=r;
    if(r.earned)profile.unlockBoat();
    assert(profile.save());profile=mount();
    assert(V.valid(profile.data.run));
    assert.deepEqual(clone(profile.data.run),clone(r));
    if(flight)resumedFlight=true;
    if(r.travel)journeys.add(r.room);
    r=profile.data.run;saves++;
  }
}
assert.equal(r.stage,'won');assert.equal(r.earned,100);
assert.ok(resumedFlight,'Il faut reprendre au moins une fois en pleine attraction');
assert.equal(r.collected,play(3810,'storm').collected,'La reprise ne modifie pas les gains');
assert.deepEqual([...journeys],[2,3,4,5],'Chaque trajet a été repris depuis la sauvegarde');
const reward=G.finish(profile.data,r);
assert.equal(reward.collected,r.collected);
assert.equal(G.finish(profile.data,r),null);
profile.save();profile=mount();
assert.equal(profile.data.shards,100+r.collected+reward.contracts);assert(profile.boat().unlocked);assert.equal(profile.data.run,null);
console.log('Reprises intégrées pendant une victoire',saves,'· crédit au bilan',profile.data.shards);

// Les tracés de marche guidée sont indépendants du framerate et du profil.
for(let area=0;area<G.sectors.length;area++){
  for(let room=2;room<=5;room++){
    for(let target of [null,0,1,2,3,4,5]){
      const r={room,loadout:{area}};
      Object.assign(r,World.places(r)[room-2]);
      const nav=World.guide(r,target);
      const end=target===null?World.goal(r):World.chests(r)[target];
      let steps=0;
      while(V.dist(r,end)>5 && steps++<3000){
        const p=World.aim(nav,r),a=V.angle(r,p);
        r.x+=Math.cos(a)*3;r.y+=Math.sin(a)*3;
        assert.ok(World.contains(r))
      }
      assert.ok(V.dist(r,end)<=5,'Le guidage doit mener à destination');
    }
  }
}
console.log('140 parcours guidés validés.');
