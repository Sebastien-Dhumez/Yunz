/* Le tracé seul ne suffit pas. Les marches passent par le moteur de jeu,
   qui déclenche un combat à 92 unités de la place et ouvre un coffre à 27. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8');
const {V,W}=vm.runInThisContext('(()=>{'+['loot','world','shards','rpg','voyage'].map(source).join('\n')+
  '\nreturn {V:Voyage,W:World}})()');
const clone=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0,attack:false,dash:false,wave:false,aim:true};
let journeys=0,extra=0;

function check(run,start,target,restore=false){
  let r=Object.assign(clone(run),start);
  const place=W.goal(r),chest=target!==null,end=chest?W.chests(r)[target]:place;
  const note='Secteur '+r.loadout.area+', lieu '+r.room+', cible '+target;
  let nav=W.guide(r,target),length=0,arrivals=0,opened=0;
  for(let i=0;i<2400&&r.travel&&!opened;i++){
    if(restore&&i===25){
      r=clone(r);assert(V.valid(r));
      nav=W.guide(r,target)
    }
    const p=W.aim(nav,r),d=V.dist(p,r),from={x:r.x,y:r.y};
    assert(d>=5,'Guidage interrompu. '+note);
    V.step(r,{...idle,x:(p.x-r.x)/d,y:(p.y-r.y)/d},(tag,x,y,n)=>{
      if(tag==='arrive')arrivals++;
      if(tag==='chest'&&n===target)opened++
    });
    const step=V.dist(from,r);
    assert(step>0&&step<=181*V.DT+.0001,'Arrêt ou saut. '+note);
    length+=step;
    if(chest)assert(V.dist(r,place)>92,'Traversée de la place active. '+note)
  }
  assert.equal(arrivals,chest?0:1,note);
  assert.equal(opened,chest?1:0,note);
  assert.equal(r.travel,chest,note);
  assert.equal(r.earned,run.earned,note);
  assert.equal(r.room,run.room,note);
  assert(V.valid(r));
  if(chest)assert(r.found&(1<<target));
  assert(V.dist(r,end)<=(chest?27:92),note);
  // Le guidage privilégie les chemins jusqu'à 1,8 fois la ligne droite.
  // Le détour peut ajouter au plus un demi-cercle moins son diamètre.
  assert(length<=V.dist(start,end)*1.8+190,'Détour excessif. '+note)
}

for(let area=0;area<4;area++){
  const r=V.start(42,0,[],{area,skill:'burst',level:1,gear:[[0,0],[1,0],[2,0]],magnet:0});
  for(let room=2;room<=5;room++){
    // Isoler le dernier pas de la salle précédente, sans rejouer les hordes.
    const origin=W.places(r)[room-2];
    Object.assign(r,origin,{wave:r.queue.length,delay:0});
    V.step(r,idle);
    assert(r.travel&&r.room===room&&V.valid(r));
    for(const target of [null,0,1,2,3,4,5]){
      check(r,origin,target);journeys++
    }
    // Reprise juste avant un embranchement et départ à la limite du combat,
    // le coffre se trouvant de l'autre côté de la place.
    const branch=W.paths(r)[(room-2)*2][1],hub=W.goal(r);
    for(let i=0;i<6;i++){
      const a=V.angle(hub,W.chests(r)[i]);
      check(r,{x:branch.x-8,y:branch.y+5},i,true);
      check(r,{x:hub.x-92.01*Math.cos(a),y:hub.y-92.01*Math.sin(a)},i,true);
      extra+=2
    }
    Object.assign(r,hub);V.step(r,idle);
    assert(!r.travel&&V.valid(r))
  }
}
assert.equal(journeys,112);assert.equal(extra,192);
console.log('OK · '+journeys+' trajets guidés et '+extra+' reprises près des bifurcations et des places.');
