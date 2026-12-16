/* node tests/forgeui.cjs · Édition, essai et validation des gravures. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const source=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {ForgeUI,Loot,Profile,RPG}=vm.runInThisContext(
  '((globalThis,Sound,ForgeArt,setTimeout)=>{'+
  ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','compare','reforge','forgeui'].map(source).join('\n')+
  '\nreturn {ForgeUI,Loot,Profile,RPG}})')({},{scene(){},sfx(){}},{draw(){}},fn=>fn());
const data=Profile.data;
data.settings.reduced=true;
const dialog={scrollTop:0,querySelector:()=>({focus(){}})};
let nodes={},html='',mode='';
function panel(page,balance,title,content){
  mode=page;html=content;
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
  nodes={dialog};
  for(const [,id] of html.matchAll(/\bid="([^"]+)"/g))nodes[id]={focus(){}};
}
const ui=ForgeUI({$:id=>nodes[id],data,panel,icon:()=>'',art:()=>'',tone:()=>'',mode:()=>mode,
  btn:(key,label)=>'<button data-do="'+key+'">'+label+'</button>',row:s=>s});
const change=(id,key)=>{nodes[id].value=String(key);nodes[id].onchange()};
const command=key=>{assert.ok(html.includes('data-do="'+key+'"'),key);ui.command(key)};
const active=()=>html.match(/id="forgeRune"[^>]*>(.*?)<\/select>/)[1].match(/value="(\w+)" selected/)[1];

// L'exemple du Veilleur donne accès aux 39 effets. Changer de famille
// conserve le choix tant que la ligne à modifier reste la même.
const fresh=JSON.stringify(data);
ui.open();
assert.equal((html.match(/role="tab"/g)||[]).length,7);
command('smithGroup0');assert.equal(ui.trial().loadout.area,0);
for(const [i,group] of ['Attaque','Défense','Mobilité','Altérations'].entries()){
  command('smithGroup'+(i+3));
  const keys=Object.keys(Loot.runes).filter(k=>Loot.runes[k].group===group);
  const first=active();
  command('smithPrev');assert.equal(active(),keys.at(-1));
  command('smithNext');assert.equal(active(),first);
  for(const key of keys){
    const {info,cap,unit}=Loot.runes[key];
    change('forgeRune',key);assert.equal(active(),key);
    const sign=key==='cost'?'−':'+';
    assert.ok(html.includes(info)&&html.includes('Plafond du bonus · '+sign+cap+' '+unit));
    const r=ui.trial();
    assert.ok(r.practice&&r.testForge&&r.stats[key]>0);
  }
  command('smithGroup1');command('smithGroup'+(i+3));
  assert.equal(active(),keys.at(-1));
}
for(let area=0;area<RPG.sectors.length;area++){
  change('forgeDuel',area);assert.equal(ui.trial().loadout.area,area);
  ui.restore();assert.equal(active(),'hemorrhage');
}
command('smithReview');assert.ok(html.includes(Loot.runes.hemorrhage.info));
command('smithAccept');ui.exit();assert.equal(JSON.stringify(data),fresh);

// Sur une pièce de la réserve, une simulation ou une annulation reste gratuite.
const item=Loot.sample(2);
data.stash.push(item);data.shards=24;
const before=JSON.stringify(data);
ui.open(item.id);command('smithGroup3');change('forgeRune','crit');
const preview=ui.trial();
command('smithReview');command('smithCancel');
assert.equal(active(),'crit');assert.equal(JSON.stringify(data),before);
command('smithReview');command('smithAccept');ui.command('smithAccept');
assert.equal(data.shards,0);
assert.deepEqual(item.mods[0],['crit',preview.stats.crit]);
assert.equal(ui.exit(),item.id);

// Des points perdus au plafond sont signalés avant toute dépense.
for(const id of [19,23]){
  const piece={id,tier:4,name:0,level:0,locked:false,
    mods:[['regen',6],['fire',18],['water',18],['wind',18],['earth',18]]};
  assert.ok(Loot.valid(piece));
  data.stash.push(piece);data.worn[Loot.kind(piece)]=id;
}
ui.open(item.id);command('smithGroup4');change('forgeRune','regen');
assert.ok(html.includes('Déjà au plafond · +8 PV/s'));
assert.equal(ui.trial().stats.regen,8);
console.log('OK · Forge, 7 familles, 39 effets, 5 gardiens, simulation, annulation et confirmation.');
