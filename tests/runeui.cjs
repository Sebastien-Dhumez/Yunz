/* node tests/runeui.cjs · Du grimoire au combat, sans écriture sur le profil. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const source=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {createRuneUI,Loot,Profile,RPG,Voyage,Tower,runeGlyph}=vm.runInThisContext('(globalThis=>{'+
  ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','runeui'].map(source).join('\n')+
  '\nreturn {createRuneUI,Loot,Profile,RPG,Voyage,Tower,runeGlyph}})')({});
const keys=[...Object.keys(Loot.runes),'speed','cd','hp'];
assert.equal(keys.length,42);
for(const key of keys)assert.match(runeGlyph(key),/^<svg.*<path d="M[^"]+"\/><\/svg>$/);

const data=Profile.data;
data.run=Voyage.start(130,data.rank,[],RPG.snapshot(data));data.attempts++;
assert.ok(Tower.start(data,1));
const before=JSON.stringify(data);
const dialog={querySelector:()=>({focus(){}}),classList:{toggle(){}}};
let content='',nodes={};
function panel(name,over,title,html,close){
  assert.equal(name,'runes');assert.equal(close,'port');
  content=html;
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
  nodes={dialog};
  for(const [,id] of html.matchAll(/\bid="([^"]+)"/g))nodes[id]={scrollTop:0,focus(){}};
}
const btn=(key,label,gold,disabled)=>'<button data-do="'+key+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const ui=createRuneUI({$:id=>nodes[id],data,panel,icon:()=>'',btn});
function click(key){
  assert.ok(content.includes('data-do="'+key+'"'),key);
  ui.action(key)
}
ui.open();
for(const k of ['burn','shield','crit'])click('runeDrop-'+k);
assert.ok(content.includes('data-do="runeTry" disabled'));
assert.equal(ui.trial(),null);

// Partir des boutons réellement proposés et essayer chaque effet seul.
const tested=new Set();
for(let group=0;group<4;group++){
  click('runeGroup'+group);
  for(const [,key] of [...content.matchAll(/data-do="runeView-(\w+)"/g)]){
    assert.ok(!tested.has(key));tested.add(key);
    click('runeView-'+key);nodes.runeList.scrollTop=15;
    if(Loot.runes[key])assert.ok(content.includes(Loot.runes[key].info));
    for(const [tier,label] of Loot.tiers.entries()){
      const [lo,hi]=Loot.range(key,tier);
      assert.ok(content.includes(label+' '+(lo===hi?lo:lo+' à '+hi)+' '),key+' · '+label)
    }
    click('runeToggle');
    for(let hero=0;hero<3;hero++){
      nodes.runeHero.value=String(hero);nodes.runeHero.onchange();
      const r=ui.trial(),max=Loot.range(key,4)[1],base=RPG.stats(r.loadout);
      assert.ok(r.practice&&r.testForge&&r.runeTrial);
      assert.equal(r.loadout.hero,hero);
      const expected=key==='hp'?base.hp+max:['speed','cd'].includes(key)?base[key]*(1-max/100):max;
      assert.equal(r.stats[key],expected,key+' · '+RPG.heroes[hero]);
      Voyage.step(r,{x:0,y:0,attack:true});
      ui.restore('Retour');
      assert.ok(content.includes('Retour')&&content.includes('data-do="runeDrop-'+key+'"'));
      assert.ok(content.includes('value="'+hero+'" selected'));
      assert.equal(nodes.runeList.scrollTop,15)
    }
    click('runeToggle');assert.equal(ui.trial(),null)
  }
}
assert.deepEqual(tested,new Set(keys));

// Une sixième ligne est refusée, mais libérer une place permet de la choisir.
ui.open();
click('runeView-omni');click('runeToggle');click('runeView-drain');click('runeToggle');
click('runeView-magic');
assert.ok(content.includes('data-do="runeToggle" disabled'));
ui.action('runeToggle');assert.equal(ui.trial().stats.magic,undefined);
click('runeDrop-shield');click('runeToggle');
assert.equal(ui.trial().stats.magic,Loot.range('magic',4)[1]);
assert.equal(JSON.stringify(Profile.data),before);
console.log('OK · Grimoire, 42 effets sur 3 héros, limites, retour de l’essai et sauvegardes intactes.');
