/* node tests/talentui.cjs · Écran, attribution, réinitialisation et essais. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const script=['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','eclipseui','talentui'].map(src).join('\n');
const {UI,d,G,V,T,P}=vm.runInNewContext(script+'\n;({UI:TalentUI,d:Profile.data,G:RPG,V:Voyage,T:Tower,P:Profile})',{
 Sound:{scene(){},sfx(){}},Sprites:{hero(){}},TalentArt:{icon(){},star(){}},StarVault:{draw(){}},
 matchMedia:()=>({matches:true})
});
let elements,returnTo;
const $=id=>elements[id];
function panel(mode,over,title,html,close){
 assert.equal(mode,'talents');
 returnTo=close;
 elements={};
 for(const [,id] of html.matchAll(/\bid="([^"]+)"/g)){
  assert(!elements[id],'Identifiant en double');
  elements[id]={dataset:{},style:{setProperty(){}},setAttribute(k,v){this[k]=v},getContext(){return {}},focus(){}}
 }
}
const ui=UI({$,data:d,panel,icon:()=>''}),act=ui.action,mask=i=>G.talents.mask(d,i);
const before=P.exportJSON();
ui.open();
assert.equal(returnTo,'home');
assert.equal($('talentBalance').textContent,'1 point libre');
assert.equal($('skill0').dataset.state,'ready');
assert($('talentDesc').innerHTML.includes('108&nbsp;%'));

assert.equal($('skill1').dataset.state,'locked');
assert.equal($('skill2').dataset.state,'locked');
for(let h=0;h<3;h++){
 act('talentHero'+h);
 for(let i=0;i<9;i++){
  act('skill'+i);
  assert.equal($('skill'+i)['aria-pressed'],'true');
  assert.equal($('talentName').textContent,G.talents.nodes(h)[i].name);
  if(i%3)act('talentLearn');
  const r=ui.trial();
  assert(r.practice&&r.talentTrial&&r.testForge&&!V.valid(r));
  assert.equal(r.loadout.hero,h);
  assert.equal(r.loadout.talents,((1<<(i%3+1))-1)<<(3*Math.floor(i/3)));
  assert.equal(r.loadout.level,i%3+1);
  assert(G.valid(r.loadout));
  assert.equal(r.hp,r.maxHP-(i===8?10:0));
  r.loadout.gear[0][1]=3;
  ui.show('Essai terminé');
  assert.equal($('talentInfo').textContent,'Essai terminé');
  assert.equal($('skill'+i)['aria-pressed'],'true');
 }
}
assert.equal(P.exportJSON(),before);
ui.open('roster');
act('talentLearn');act('talentLearn');
assert.equal(mask(0),1);
assert.equal($('talentBalance').textContent,'0 point libre');
act('skill3');act('talentLearn');
assert.equal(mask(0),1);
assert($('talentApply').disabled);
act('skill0');act('talentRemove');assert.equal(mask(0),0);
act('skill3');act('talentLearn');assert.equal(mask(0),8);
d.xp=4200;
d.run=V.start(234,d.rank,[],G.snapshot(d));
T.start(d,1);
const runs=()=>JSON.stringify([d.run,d.tower]),keep=runs();
ui.open('roster');
assert.equal(returnTo,'roster');
act('talentHero2');
for(const i of [0,1,2,6,7,8,3]){act('skill'+i);act('talentLearn')}
assert.equal(mask(2),455);
assert.equal(d.hero,0);
act('skill0');act('talentRemove');
assert.equal(mask(2),455,'Un prérequis actif ne peut pas être retiré');
act('skill2');act('talentRemove');
assert.equal(mask(2),451);
act('talentReset');
assert(ui.confirming&&!ui.trial());
act('talentCancel');assert.equal(mask(2),451);
act('talentReset');act('talentHero1');act('talentClear');
assert.equal(mask(2),451);
act('talentHero2');act('talentReset');act('talentClear');
assert.equal(mask(2),0);
assert.equal(mask(0),8);
assert.equal(d.hero,0);
assert.equal(keep,runs(),'La campagne et la Tour restent suspendues');
console.log('OK · 27 essais isolés, niveau de prêt, plafonds, retrait, annulation et héros indépendants.');
