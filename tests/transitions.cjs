/* Dernier coup, mouvement continu, choix facultatifs et reprises de la 0.4.0. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const {V,W,S}=vm.runInThisContext('(()=>{'+['loot','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {V:Voyage,W:World,S:Shards}})()');
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0,attack:false,dash:false,wave:false,aim:true};
const east={...idle,x:1};
const restore=r=>{const s=clone(r);assert(V.valid(s));return s};
const atEnd=(r,input=east)=>{
  // Un seul adversaire à portée, touché au pas suivant par une troisième frappe.
  Object.assign(r,{delay:0,phase:1});
  V.step(r,idle);
  const foe=r.enemies[0];
  Object.assign(foe,{type:'king',x:r.x+23,y:r.y,hp:1,born:0,delay:5});
  Object.assign(r,{wave:r.queue.length,enemies:[foe],dir:0,combo:3,struck:false,atk:.3,atkDur:.398,
    last:{time:r.time,dir:0,combo:3,dmg:26,range:47},lock:.3});
  const from=r.room,x=r.x,events=[];
  let old;
  V.step(r,input,tag=>{
    events.push(tag);
    if(tag==='clear')old=clone(r);
  });
  assert.equal(events.filter(e=>e==='clear').length,1);
  assert.equal(events.filter(e=>e==='stage').length,1);
  assert.equal(r.stage,'combat');assert(r.travel);assert.equal(r.room,from+1);
  assert.equal(r.clearing,0);assert.equal(r.hitStop,0);
  assert.equal(r.earned,from*20);
  assert(r.x>x&&r.x-x<4,'La dernière frappe ne coupe pas la direction');
  return old
};
const arrived=r=>{
  let events=[];
  Object.assign(r,W.goal(r));V.step(r,idle,(tag,x,y,n,b)=>events.push([tag,n,b]));
  assert(!r.travel);assert.equal(r.guide,undefined);assert.equal(V.pending(r),'');
  assert.equal(events.filter(e=>e[0]==='arrive').length,1);
  return events.find(e=>e[0]==='arrive')[2]
};
for(let area=0;area<5;area++){
  let r=V.start(42,3,[],{area,skill:'burst',level:1,gear:[[0,0],[1,0],[2,0]],magnet:0});
  for(let room=1;room<=4;room++){
    r.hp=50;
    const old=atEnd(r);
    const balance=r.earned,x=r.x;
    const drops=r.crystals.reduce((n,g)=>n+g.value,0),before=r.collected;
    assert(drops>=2);
    // Reprendre un ancien gel, sans rejouer la récompense ni les tirages.
    old.clearing=1.05;old.hitStop=0;
    const legacy=restore(old);
    V.step(legacy,east,tag=>assert.notEqual(tag,'clear'));
    assert.equal(legacy.earned,balance);assert.equal(legacy.room,r.room);
    assert(legacy.x>x);assert.deepEqual(legacy.cards,r.cards);
    assert.equal(legacy.rng,r.rng);
    if(room===2||room===4){
      const chosen=r.cards[1];
      const savedMenu={...old,cards:r.cards.slice(),rng:r.rng,clearing:0,stage:'power'};
      const saved=restore(savedMenu);
      assert.equal(saved.stage,'combat');assert.equal(V.pending(saved),'power');
      assert.deepEqual(saved.cards,r.cards);assert.equal(saved.earned,balance);
      if(room===2){
        const route=restore({...savedMenu,stage:'route',powers:[chosen]});
        assert.equal(V.pending(route),'route');assert.equal(route.earned,balance);
        assert.equal(route.rng,r.rng);assert.deepEqual(route.powers,[chosen]);
        assert(V.choose(route,'storm'));assert.equal(route.queue.length,saved.queue.length+1);
        assert(V.choose(saved,'storm'));assert.equal(V.pending(saved),'power')
      }
      assert(V.choose(saved,chosen));assert(!V.choose(saved,chosen));
      assert.equal(arrived(saved),'');assert.equal(saved.powers.at(-1),chosen)
    }
    const dash=restore(r);
    V.step(dash,{...east,dash:true});
    assert(dash.dash>0&&dash.x>x+5,'Esquive ignorée au premier pas du trajet');
    for(let i=0;i<70;i++){
      const prev=r.x;
      V.step(r,east,tag=>assert.notEqual(tag,'clear'));
      assert(r.x>prev&&r.x-prev<=181*V.DT+.0001,'Arrêt en fin de vague');
      if(i===20||i===43)r=restore(r);
    }
    assert.equal(r.collected,before+drops);
    assert.equal(r.earned,balance);assert.equal(S.total(r),balance+r.collected);
    const first=r.cards[0],hp=r.hp,count=r.powers.length;
    r.guide=-1;r=restore(r);assert.equal(r.guide,-1);
    assert(V.valid({...r,guide:6}));assert(!V.valid({...r,guide:7}));assert(!V.valid({...r,found:1,guide:0}));
    if(first!==undefined)assert(!V.valid({...r,cards:[first,first,first]}));
    const auto=arrived(r);
    assert.equal(auto,first===undefined?'':V.powers[first][0]);
    assert.equal(r.powers.length,count+Number(first!==undefined));
    if(first!==undefined)assert.equal(r.powers.at(-1),first);
    if(room===2){assert.equal(r.route,'calm');assert.equal(r.hp,hp+25)}
    assert(!V.choose(r,'calm'));assert.equal(r.earned,balance);r=restore(r)
  }
  assert.equal(r.powers.length,2);
}
const chest=V.start(11);atEnd(chest);chest.guide=0;
Object.assign(chest,W.chests(chest)[0]);
V.step(chest,idle);assert.equal(chest.guide,undefined);assert.equal(chest.found,1);
assert(V.valid(chest));
console.log('OK · 20 fins de manche sans arrêt, esquive, attraction, choix automatiques et reprise des menus 0.4.0.');
