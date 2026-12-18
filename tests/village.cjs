/* node tests/village.cjs · Place de Vesper, horloge et écran simulés. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
const frames=[],motion={matches:false};
let now=0;
const ctx={
  save(){},restore(){},rotate(){},translate(){},scale(){},clearRect(){},fillRect(){},beginPath(){},
  arc(){},ellipse(){},fill(){},stroke(){},drawImage(){},putImageData(){},
  createRadialGradient:()=>({addColorStop(){}}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
};
const node=()=>({
  style:{},dataset:{},classList:{toggle(k,v){this[k]=v}},span:{},getContext:()=>ctx,
  querySelector(s){return this[s]},setAttribute(k,v){this[k]=v}
});
const html=src('index.html').split('<section id="battle"')[0];
const nodes=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],node()]));
const emblems=[...html.matchAll(/data-emblem="([^"]+)"/g)].map(m=>({...node(),dataset:{emblem:m[1]}}));
const document={getElementById:id=>nodes[id],querySelectorAll:()=>emblems,createElement:node};
const code=['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage',
  'belfryart','watchwings','talentart','villageicons','villagers','villagefx','village'].map(f=>src(f+'.js')).join('\n');
const {Profile,RPG,Voyage,Tower,Village,VillageFX}=vm.runInNewContext(code+'\n;({Profile,RPG,Voyage,Tower,Village,VillageFX})',{
  document,window:{devicePixelRatio:3},performance:{now:()=>now},matchMedia:()=>motion,
  Sprites:{hero(c,x,y,t,model){if(!x&&!y)frames.push({t,...model})}},Raven:{draw(){}}
});
const d=Profile.data,last=()=>frames.at(-1),tick=ms=>Village.frame(now+=ms);
const draw=VillageFX.draw;
VillageFX.draw=(c,portrait,t,low)=>{
  assert.equal(portrait,nodes.villageArt.classList.tall,'Les effets doivent suivre le décor choisi en pixels CSS');
  draw(c,portrait,t,low);
};
Object.assign(nodes.game,{clientWidth:360,clientHeight:800});
Village.enter(d);
assert.equal(nodes.play.span.textContent,'Jouer');
assert.equal(last().hero,0);
assert.equal(nodes.vPoints.textContent,1);
assert.equal(nodes.vPoints.hidden,false);
assert(!last().pet);

// Une expédition d’Orin, Lyra pour le prochain départ et Néri dans la Tour.
RPG.hero(d,1);
d.run=Voyage.start(47,d.rank,[],RPG.snapshot(d));
Tower.start(d,0);
RPG.hero(d,2);
Object.assign(d,{companion:'on',shards:48,shells:2,xp:40});
d.bag[0].level=1;
const old=JSON.parse(Profile.exportJSON());
old.version=6;
old.data.worn.length=old.data.run.loadout.gear.length=3;
assert(Profile.importJSON(JSON.stringify(old),Voyage.valid));
const saved=Profile.exportJSON();
Village.enter(d);
assert.equal(nodes.play.span.textContent,'Reprendre');
assert.equal(nodes.vPlace.textContent,'Orin · '+RPG.sectors[d.run.loadout.area].name);
assert.equal(nodes.champion.span.textContent,'Lyra');
assert.equal(nodes.towerHome.span.textContent,'Tour · 1');
assert.deepEqual([nodes.vShards.textContent,nodes.vShells.textContent,nodes.vXP.style.width],['48','2','50%']);
assert(last().hero===2&&last().pet);
assert.deepEqual(last().gear,RPG.snapshot(d).gear);
assert.notDeepEqual(last().gear,d.run.loadout.gear);

// Le décor couvre chaque écran. La rotation recadre le héros sans avancer le temps.
for(const [w,h] of [[320,568],[360,800],[844,390],[568,320],[474,600],[768,1024],[1920,1080]]){
  const {x,y,dw,dh,feet,unit}=Village.layout(w,h);
  assert(x<=0&&y<=0&&x+dw>=w&&y+dh>=h);
  assert(feet-39*unit>0&&feet<h);
  Object.assign(nodes.game,{clientWidth:w,clientHeight:h});
  Village.resize();
  assert.equal(nodes.vFountain.style.left, Math.round(w*.5)+'px');
  for(const anchor of [nodes.vBell,nodes.vFountain]){
    assert(parseInt(anchor.style.left)>=56&&parseInt(anchor.style.left)<=w-56);
    assert(parseInt(anchor.style.top)>=22&&parseInt(anchor.style.top)<=h-22);
  }
  assert.equal(last().t,0);
}
tick(40);
assert(last().t>0);
for(const [setting,key] of [[d.settings,'reduced'],[motion,'matches']]){
  setting[key]=true;
  tick(40);
  const still=last();
  assert(still.reduced);
  tick(5000);
  assert.equal(last(),still,'Aucune nouvelle image pendant la pause');
  setting[key]=false;
  tick(40);
  assert(!last().reduced&&last().t===still.t,'Reprise sans rattraper le temps de pause');
  tick(40);
  assert(last().t>still.t);
}
assert.equal(Profile.exportJSON(),saved,'Le village doit préserver le profil et les deux parties');
console.log('Village · ancien profil, héros, Tour, sept formats et réduction des mouvements validés.');
