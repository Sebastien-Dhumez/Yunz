/* node tests/armory.cjs · Écrans réels dans un document minimal, sans navigateur. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const script=new vm.Script("'use strict';\n"+
  ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','compare','itemart','armory','towerui','reforge','forgeui','elements','runeui','belfryui','talentui','eclipseui','ui'].map(source).join('\n')+
  '\n;({UI,d:Profile.data,G:RPG,L:Loot,V:Voyage,C:Compare})');

const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const fixed=(id,level=0,locked=false)=>({id,level,locked});
function load(){
  const nodes={dialog:{},veil:{},title:{},battle:{},wardScroll:{},gearOrder:{}};
  const document={getElementById:id=>nodes[id]??null,querySelectorAll:()=>[]};
  const api=script.runInNewContext({document});
  function render(fn){
    const before=JSON.stringify(api.d);
    nodes.dialog.innerHTML='';
    fn();
    assert.equal(JSON.stringify(api.d),before,'Consulter les pièces doit préserver toute la sauvegarde');
    const html=nodes.dialog.innerHTML;
    assert.equal(nodes.veil.hidden,false);
    assert.equal((html.match(/id="heading"/g)||[]).length,1,'Titre unique du panneau');
    assert.ok(!/undefined|NaN|\[object Object\]/.test(html),'Valeur manquante dans le panneau');
    return {text:clean(html),actions:[...html.matchAll(/<button\b[^>]*>/g)].filter(([s])=>!/\bdisabled\b/.test(s))
      .map(([s])=>s.match(/data-do="([^"]+)"/)?.[1]).filter(Boolean)};
  }
  const drop=(seed,id=6,loadout={area:0})=>api.L.roll({seed,kills:6,loadout},{id,type:'crab'});
  const gear=key=>render(()=>assert.equal(api.UI.gearCommand(key),true,key));
  const order=value=>render(()=>nodes.gearOrder.onchange({target:{value}}));
  return {...api,render,drop,gear,order,scroll:nodes.wardScroll};
}

function checkValues(view,rows){
  assert.ok(rows.some(o=>o.good)&&rows.some(o=>!o.good));
  for(const row of rows){
    const line=[row.label,row.before,row.after,row.good?'↑':'↓',row.delta].join(' ');
    assert.ok(view.text.includes(clean(line)),'Comparaison incomplète · '+line);
  }
}

// Profil neuf, démonstration et ancien profil ayant un emplacement vide.
{
  const {d,G,UI,render,gear}=load();
  for(let i=0;i<3;i++)assert.ok(render(()=>UI.bag(i)).text.includes(G.items[i][0]));
  const demo=render(()=>UI.demo(0));
  const examples=[demo,gear('laterGear'),gear('laterGear')];
  for(const [i,view] of examples.entries()){
    assert.ok(view.text.includes(G.slots[i]));
    assert.ok(!view.actions.some(k=>/^(wear|equip|forge|salvage|lock|restore)\d+$/.test(k)));
  }
  assert.equal(gear('laterGear').text,demo.text);
  d.worn[1]=-1;
  assert.ok(!render(()=>UI.bag(1)).actions.includes('wornInfo'));
  assert.ok(render(()=>UI.detail(1)).actions.includes('equip1'));
}

// Une pièce forgée porte les effets de collection et les bonus de la forge.
// Les deux pièces de même nom doivent rester distinguables par leur identifiant.
{
  const {d,G,UI,C,render,drop,gear,scroll,order}=load();
  Object.assign(d,{rank:2,xp:1980,shards:120,worn:[6,1,11]});
  d.bag.push(fixed(6,3),fixed(11));
  const a=drop(144),b={...drop(144),id:a.id+3,locked:true};
  d.stash.push(a,b);
  const bag=render(()=>UI.bag(0));
  assert.ok(bag.actions.includes('item'+a.id)&&bag.actions.includes('item'+b.id));
  scroll.scrollTop=122;
  const view=render(()=>UI.detail(a.id));
  assert.ok(view.text.includes(G.items[6][0])&&view.text.includes(G.label(a)));
  assert.ok(view.actions.includes('equip'+a.id));
  checkValues(view,C.rows(G.snapshot(d),a,d.rank));
  const effects=gear('viewItems');
  for(const item of [G.find(d,6),a]){
    for(const effect of C.effects(item))assert.ok(effects.text.includes(effect),effect);
  }
  assert.equal(gear('viewStats').text,view.text);
  assert.ok(gear('earlierGear').actions.includes('equip'+b.id));
  const manage=gear('managePiece');
  assert.ok(manage.actions.includes('lock'+b.id)&&!manage.actions.includes('recycle'+b.id));
  gear('compareBack');
  assert.ok(gear('laterGear').actions.includes('equip'+a.id));
  scroll.scrollTop=0; // Nouveau panneau, nouveau conteneur de défilement.
  render(()=>UI.bag());
  assert.equal(scroll.scrollTop,122);
  const safe=order('safe');
  assert.equal(scroll.scrollTop,0);
  assert.ok(safe.actions.includes('item'+b.id)&&!safe.actions.includes('item'+a.id));
  assert.ok(gear('slot2').actions.includes('allGear'));
  gear('allGear');
  assert.ok(gear('slot0').actions.includes('item'+a.id));
}

// Une même pièce applique sa statistique d’attaque aux tirs de Lyra.
{
  const {d,G,UI,render,gear}=load();
  G.hero(d,2);
  d.bag.push(fixed(12,1));
  render(()=>UI.bag(0));
  const stats=render(()=>UI.detail(12)).text;
  assert.ok(stats.includes('Dégâts de tir')&&stats.includes('Durée du tir'));
  const bonuses=gear('viewItems').text;
  assert.ok(bonuses.includes('+29 % tir')&&bonuses.includes('−10 % durée du tir'));
  const forge=gear('managePiece').text;
  assert.ok(forge.includes('dégâts de tir')&&forge.includes('+8 % tir'));
}

// Une partie suspendue conserve sa propre pièce de départ et les pouvoirs
// temporaires, indépendamment du choix effectué ensuite au sanctuaire.
{
  const {d,G,UI,C,V,render,drop,gear}=load();
  Object.assign(d,{rank:2,xp:1980,worn:[6,1,11]});
  d.bag.push(fixed(6,3),fixed(9),fixed(11));
  const r=d.run=V.start(144,d.rank,[],G.snapshot(d));
  const a=drop(144,6,r.loadout);
  r.uid=r.kills=6;r.finds=[a];r.powers=[5];
  d.worn[0]=9;d.rank=4;d.skill='nova';
  assert.ok(render(()=>UI.finds('resume')).actions.includes('found'+a.id));
  const field=render(()=>UI.found(a.id));
  assert.ok(field.text.includes(G.items[6][0])&&!field.text.includes(G.items[9][0]));
  assert.ok(field.actions.includes('wear'+a.id));
  checkValues(field,C.rows(r.loadout,a,r.rank,r.powers));
  assert.ok(G.equipFind(d,r,a.id));
  const next=render(()=>UI.finds());
  assert.ok(next.actions.includes('initialGear')&&next.text.includes('Au départ'));
  assert.ok(gear('initialGear').actions.includes('restore'+a.id));
  render(()=>UI.finds());
  const active=gear('wornInfo');
  assert.ok(active.actions.includes('restore'+a.id));
  assert.ok(!active.actions.includes('wear'+a.id));
  assert.ok(G.restoreGear(d,r,a.id));
  assert.equal(d.worn[0],9);
}

// La pièce initiale reste accessible dans les deux sens de navigation, même
// si la sauvegarde avait un emplacement vide. Les autres emplacements vides
// ne doivent pas apparaître parmi les trouvailles.
{
  const {d,G,UI,V,render,drop,gear}=load();
  d.worn=[-1,-1,-1];
  const r=d.run=V.start(144,0,[],G.snapshot(d));
  const a=drop(144),b={...drop(144),id:a.id+3};
  r.finds=[a,b];r.uid=r.kills=7;
  assert.ok(G.equipFind(d,r,a.id));
  const view=render(()=>UI.finds('resume'));
  assert.equal(view.actions.filter(k=>k==='initialGear').length,1);
  assert.ok(view.actions.includes('found'+b.id));
  const original=gear('initialGear');
  assert.ok(original.actions.includes('restore'+a.id));
  const alternative=gear('laterGear');
  assert.ok(alternative.actions.includes('wear'+b.id));
  assert.ok(!alternative.actions.includes('restore'+a.id));
  assert.equal(gear('earlierGear').text,original.text);
  assert.ok(G.restoreGear(d,r,a.id));
  assert.equal(r.loadout.gear[0][0],-1);
  assert.ok(!render(()=>UI.finds()).actions.includes('initialGear'));
}

// Réserve pleine. Un aperçu reste possible sans réserver de place,
// et le tri groupe seulement les pièces admissibles au recyclage.
{
  const {d,G,L,UI,V,render,drop,order,C}=load();
  d.stash=Array.from({length:L.CAP},(_,i)=>drop(i,i+1));
  const locked=G.recycleList(d)[0];
  locked.locked=true;
  const slot=locked.id%3;
  render(()=>UI.bag(slot));
  const candidates=d.stash.filter(o=>o.id%3===slot);
  const recent=order('recent').actions.filter(k=>/^item\d+$/.test(k));
  assert.deepEqual(recent,candidates.slice().reverse().map(o=>'item'+o.id));
  const up=order('up');
  for(const item of candidates){
    const rows=C.rows(G.snapshot(d),item);
    assert.equal(up.actions.includes('item'+item.id),rows.length>0&&rows.every(o=>o.good));
  }
  const bulk=render(()=>UI.bulk());
  assert.ok(!bulk.actions.includes('item'+locked.id));
  assert.ok(G.recycleList(d).every(o=>bulk.actions.includes('item'+o.id)));
  const r=d.run=V.start(144,0,[],G.snapshot(d));
  const a=drop(144,6,r.loadout);
  r.uid=r.kills=6;r.finds=[a];
  render(()=>UI.finds('resume'));
  const view=render(()=>UI.found(a.id));
  assert.ok(view.text.includes(G.label(a)));
  assert.ok(!view.actions.includes('wear'+a.id));
}
// Les deux modes de sac gardent le filtre pendant le changement d'emplacement.
// On doit retrouver à la fois les lignes de dégâts et celles de résistance.
for(const field of [false,true]){
  const {d,G,L,UI,V,render,gear,order}=load();
  const items=[];
  for(const [i,k] of ['poison','crit','energy','speed','hp','cd'].entries())items.push({id:18+4*i,tier:0,level:0,name:0,locked:false,mods:[[k,L.range(k,0)[0]]]});
  for(const key of L.elements)for(const slot of [0,1,2])for(const def of [false,true]){
    const id=18+3*items.length+slot;
    items.push({id,tier:0,level:0,name:0,locked:false,mods:[[def?L.resistKey(key):key,def?7:4]]})
  }
  if(field){
    const r=d.run=V.start(144,0,[],G.snapshot(d));
    r.uid=r.kills=items.length;r.finds=items;
    render(()=>UI.finds('resume'))
  }else{
    d.stash=items;render(()=>UI.bag(0))
  }
  for(const [i,k] of ['poison','crit','energy','speed','hp','cd'].entries()){
    const jump=order(k);
    assert(jump.actions.includes((field?'found':'item')+items[i].id));
    const view=gear('slot'+i%3);
    assert.deepEqual(view.actions.filter(a=>/^(item|found)\d+$/.test(a)),[(field?'found':'item')+items[i].id]);
    assert.ok(view.text.includes(L.describe(...items[i].mods[0])));
  }
  for(const key of L.elements){
    order(key);
    for(const slot of [0,1,2]){
      const view=gear('slot'+slot);
      const ids=view.actions.filter(k=>/^(item|found)\d+$/.test(k));
      assert.equal(ids.length,2);
      for(const o of items)assert.equal(ids.includes((field?'found':'item')+o.id),
        slot===o.id%3&&L.elementKey(o.mods[0][0])===key)
    }
  }
}
console.log('OK · Armurerie, aperçu, forge, réserve pleine, protection et comparaison en expédition.');

// L’essayage et les portraits comparés ne modifient jamais la tenue réelle.
{
  const {UI,G,V,d,render,gear}=load();
  const worn=G.outfit(0,3).gear,extra=G.outfit(0,4).gear;
  d.stash=worn.map(g=>g[2]).concat(extra.map(g=>({...g[2],id:g[0]+21})));
  d.worn=worn.map(g=>g[0]);
  const a=render(()=>UI.bag(6));
  assert.equal(a.actions.filter(k=>/^slot\d$/.test(k)).length,7);
  for(const id of d.worn)assert(!a.actions.includes('item'+id));
  const other=d.stash.at(-2);
  assert(a.actions.includes('item'+other.id));
  const compare=render(()=>UI.detail(other.id));
  assert(compare.actions.includes('viewLook'));
  assert(compare.text.includes(G.label(worn[6][2])));
  assert.equal(UI.selectedSlot(),6);
  assert(gear('hand5').text.includes(G.label(worn[5][2])));
  assert.equal(UI.selectedSlot(),5);
  assert(gear('viewLook').text.includes('Avant Après'));
  assert(gear('hand6').text.includes(G.label(worn[6][2])));
  assert.equal(UI.selectedSlot(),6);
  render(()=>UI.bag());
  assert(gear('wornInfo').actions.includes('unequip'+d.worn[6]));
  render(()=>UI.bag());
  assert(gear('fitDemo').text.includes('Zénith'));
  assert(gear('fitHeroPick2').text.includes('Lyra'));
  assert(gear('fitSlot3').text.includes('retiré'));
  const r=UI.gearTrial();
  assert(r.practice&&r.fitting&&r.testForge);
  assert.equal(r.loadout.hero,2);
  assert.equal(r.loadout.gear[3][0],-1);
  assert(G.valid(r.loadout)&&!V.valid(r));
  assert(gear('fitPrev').text.includes('Braise'));
  assert(gear('fitOriginal').text.includes('Mon équipement'));
  assert.deepEqual(UI.gearTrial().loadout.gear,G.snapshot(d).gear);
  for(let i=0;i<5;i++)gear('fitPose'+i);
  const run=d.run=V.start(267,0,[],G.snapshot(d));
  run.finds=[{...other,id:other.id+60}];run.uid=run.kills=30;
  render(()=>UI.finds('resume'));
  const field=gear('fitOpen');
  assert(!field.actions.includes('fitTry')&&!UI.gearTrial());
  render(()=>UI.finds());
  render(()=>UI.found(run.finds[0].id));
  gear('hand6');
  assert.equal(UI.selectedSlot(),6);
  assert(G.equipFind(d,run,run.finds[0].id,UI.selectedSlot()));
  render(()=>UI.finds());
  assert(!gear('slot5').actions.includes('found'+run.finds[0].id));
  assert(gear('slot6').actions.includes('initialGear'));
  assert(gear('initialGear').actions.includes('restore'+run.finds[0].id));
}
console.log('OK · Tenues, retrait, sélection des deux anneaux, retour à la tenue de départ et duel libre.');
