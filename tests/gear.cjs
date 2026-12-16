/* node tests/gear.cjs · Emplacements, reprise et port des deux anneaux. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','compare','reforge'].map(src).join('\n')+
 '\nreturn {P:Profile,L:Loot,T:Tower,G:RPG,V:Voyage,C:Compare,F:Reforge}})');
const {P,L,T,G,V,C,F}=load({});
const copy=o=>JSON.parse(JSON.stringify(o)),idle={x:0,y:0};
const initial=[0,1,2,-1,-1,-1,-1],kinds=[0,1,2,3,4,5,5];
const entry=o=>[o.id,o.level,o];
const approx=(a,b)=>assert(Math.abs(a-b)<1e-10,a+' ≠ '+b);
function piece(kind,ordinal,mods=[['fire',4]]){
 const item={id:L.FIRST+3*(ordinal-1)+kind%3,tier:mods.length-1,mods,name:ordinal%8,
   level:0,locked:false,...(kind>=3?{kind}:{})};
 assert(L.valid(item));
 return item
}
function importData(profile){
 const result=load({}).P;
 assert(result.importJSON(profile.exportJSON(),V.valid));
 assert.deepEqual(result.data,copy(profile.data));
 return result.data
}
function reject(profile,mutate){
 const saved=profile.exportJSON(),file=JSON.parse(saved);
 mutate(file.data);
 assert(!profile.importJSON(JSON.stringify(file),V.valid),String(mutate));
 assert.equal(profile.exportJSON(),saved)
}
assert.equal(G.slots.length,7);
assert.equal(G.items.length,18);
assert.deepEqual(P.data.worn,initial);
assert.deepEqual(G.snapshot(P.data).gear,initial.map(id=>[id,0]));

// Les pièces de collection ne changent pas de type et un emplacement vide
// ne peut conférer de bonus de forge.
reject(P,d=>{d.bag[0].kind=3;d.worn[3]=0;d.worn[0]=-1});
for(const slot of initial.keys()){
 const kit=G.snapshot(P.data);
 kit.gear[slot]=[-1,3];
 assert(!G.valid(kit))
}

// Chaque tenue d'essai doit présenter sept vrais objets de la rareté annoncée.
for(const hero of [0,1,2])for(let tier=0;tier<5;tier++){
 const saved=P.exportJSON(),kit=G.outfit(hero,tier);
 assert(G.valid(kit));assert.equal(kit.hero,hero);
 assert.deepEqual(kit.gear.map(g=>L.kind(g[2])),kinds);
 assert(kit.gear.every(g=>g[2].tier===tier));
 const trial=V.sparring(kit,0);
 assert(trial.practice);assert.deepEqual(trial.stats,G.stats(kit));
 assert.equal(G.finish(P.data,trial),null);
 assert.equal(P.exportJSON(),saved)
}

// Le jet de chute, la rareté et le numéro de l'ennemi restent indépendants
// du nombre d'emplacements. Les six types existent aux cinq raretés.
{
 const current=G.snapshot(P.data),legacy={...current,gear:current.gear.slice(0,3)};
 const totals=Array(6).fill(0),titles=new Set(),variants=new Set();
 const enemy={id:6,type:'crab'};
 for(let seed=0;seed<30000;seed++){
   const r={seed,kills:6,loadout:current,rng:42};
   const item=L.roll(r,enemy),old=L.roll({...r,loadout:legacy},enemy);
   assert(L.valid(item));assert.equal(r.rng,42);
   assert.equal(item.tier,old.tier);
   assert.equal(L.ordinal(item.id),6);
   const kind=L.kind(item);
   assert.equal(item.id%3,kind%3);
   totals[kind]++;titles.add(L.title(item));variants.add(kind+'/'+item.tier);
   if(seed<100){
     assert.deepEqual(L.roll(copy(r),enemy),item);
     assert.deepEqual(L.roll({...r,loadout:{...current,lootBase:13}},enemy),{...item,id:item.id+39})
   }
 }
 assert.equal(titles.size,48);assert.equal(variants.size,30);
 for(const count of totals)assert(Math.abs(count-5000)<350);
 const ring=piece(5,1);
 for(const kind of [-1,0,1,2,3,4,6,7,5.5,'5',null])
   assert(!L.valid({...ring,kind}),'Type non valide · '+kind);
 assert(!L.valid({...ring,id:ring.id+1}))
}

// Chaque objet modifie le bon emplacement, sans confondre les accessoires
// avec les trois pièces de base partageant le même reste de division.
{
 const p=load({}).P,d=p.data;
 const stash=d.stash=kinds.map((kind,i)=>piece(kind,i+1));
 const other=piece(5,8,[['water',6]]);stash.push(other);
 const expected=initial.slice();
 for(const [slot,kind] of kinds.entries()){
   const o=stash[slot];
   assert.equal(L.kind(o),kind);
   assert(G.change(d,'equip',o.id));
   expected[slot]=o.id;
   assert.deepEqual(d.worn,expected);
   assert(!G.change(d,'salvage',o.id));
   assert(!G.recycleList(d).includes(o));
   assert(G.valid(G.snapshot(d)))
 }
 const set=G.snapshot(d),base=G.stats(set);
 assert.equal(base.fire,28);
 assert.equal(base.blade,L.colors[0]);
 assert.deepEqual(set.gear,stash.slice(0,7).map(entry));
 assert.equal(set.lootBase,8);
 assert.deepEqual(C.rows(set,stash[6]),[]);
 for(const slot of [5,6]){
   const kit=C.replace(set,other,slot),twin=11-slot;
   assert.equal(kit.gear[slot][0],other.id);
   assert.equal(kit.gear[twin][0],stash[twin].id);
   const rows=C.rows(set,other,0,[],slot);
   assert.deepEqual(rows.map(row=>[row.key,row.after]),[['fire','24 %'],['water','6 %']]);
   assert.deepEqual(G.snapshot(d),set);
   assert(G.change(d,'equip',other.id,slot));assert.deepEqual(G.snapshot(d),kit);
   assert(G.change(d,'equip',stash[slot].id,slot))
 }
 for(const change of [
   file=>file.worn[6]=file.worn[5],
   file=>file.worn[3]=file.worn[0],
   file=>file.worn[0]=file.stash[3].id,
   file=>file.worn[6]=file.stash[4].id,
   file=>file.stash[3].kind=6,
   file=>file.stash[5].kind=3
 ])reject(p,change);
 const duplicate=copy(set);duplicate.gear[5]=duplicate.gear[6];
 assert(!G.valid(duplicate));
 const switched=copy(set);[switched.gear[3],switched.gear[0]]=[switched.gear[0],switched.gear[3]];
 assert(!G.valid(switched));
 assert(G.change(d,'unequip',stash[5].id));assert.equal(d.worn[5],-1);
 assert.equal(d.worn[6],stash[6].id);
 assert(G.change(d,'equip',stash[5].id));
 assert.deepEqual(d.worn,expected);

 // Le deuxième anneau est retouché dans son propre emplacement.
 d.shards=1000;
 const quote=F.preview(d,stash[6],0,'wind'),trial=F.trial(d,quote);
 assert.deepEqual(trial.loadout.gear[5],set.gear[5]);
 assert.deepEqual(trial.loadout.gear[6][2],quote.after);
 assert.deepEqual(quote.rows,C.rows(set,quote.after,0,[],6));
 assert(F.commit(d,quote));
 assert.deepEqual(stash[5].mods,[['fire',4]]);
 assert.deepEqual(stash[6].mods,[['wind',5]]);
 const etched=G.snapshot(d);
 const compareFinger=slot=>C.rows(etched,other,0,[],slot).map(row=>[row.key,row.after]);
 assert.deepEqual(compareFinger(5),[['fire','20 %'],['water','6 %']]);
 assert.deepEqual(compareFinger(6),[['water','6 %'],['wind','0 %']]);
 for(let level=1;level<=3;level++){
   for(const o of stash.slice(3,7))assert(G.change(d,'forge',o.id));
   const stats=G.stats(G.snapshot(d));
   assert.equal(stats.hp,4*level);
   approx(stats.echo,1+.08*level);approx(stats.dash,1.25*(1-.03*level));
   assert.equal(stats.fire,24);
   assert.equal(stats.wind,5);
   importData(p)
 }
 assert.deepEqual(set.gear.map(g=>g[1]),[0,0,0,0,0,0,0]);
 assert.equal(G.stats(set).fire,28)
}

// Le plafond est appliqué au total effectif. Un retrait ne doit pas faire
// apparaître de perte quand les six pièces restantes plafonnent encore.
{
 const d=copy(P.data);
 d.stash=kinds.map((kind,i)=>piece(kind,i+1,[['resFire',16],['resWind',13],['earth',12]]));
 d.worn=d.stash.map(o=>o.id);
 const kit=G.snapshot(d),s=G.stats(kit);
 assert.equal(s.resFire,75);assert.equal(s.resWind,75);
 assert.equal(L.protect(s,3,100),25);assert.equal(L.protect(s,2,100),25);
 assert.equal(L.protect(s,0,100),100);
 assert.deepEqual(C.rows(kit,{id:-1,slot:6}).map(row=>row.key),['earth']);
 assert.equal(G.stats(C.replace(kit,{id:-1,slot:6})).resFire,75)
}

// Les ennemis affaiblis arrivent au même endroit, mais le butin est tiré,
// attiré et ramassé par le moteur de campagne.
function room(d,seed,legacy=false){
 const kit=G.snapshot(d);
 if(legacy)kit.gear.length=3;
 const r=d.run=V.start(seed,d.rank,[],kit);
 d.attempts++;
 for(let i=0;i<3;i++){
   r.delay=0;V.step(r,idle);
   for(const e of r.enemies)Object.assign(e,{x:r.x+32,y:r.y,hp:1,born:0,delay:1});
   r.wd=0;V.step(r,{...idle,wave:true})
 }
 for(let i=0;i<90;i++)V.step(r,idle);
 assert(r.travel&&r.kills===10&&V.valid(copy(r)));
 return r.finds.slice().sort((a,b)=>a.id-b.id)
}
function end(d){
 const r=d.run;
 r.hp=1;r.ifr=0;
 r.bullets.push({x:r.x,y:r.y,vx:0,vy:0,life:1});
 V.step(r,idle);assert.equal(r.stage,'lost');
 const reward=G.finish(d,r),result=copy(d);
 assert.equal(G.finish(d,r),null);
 assert.deepEqual(d,result);
 return reward
}
{
 const p=load({}).P,d=p.data;
 const [a,b]=room(d,267),r=d.run;
 assert.deepEqual([L.kind(a),L.kind(b)],[5,5]);
 const before=copy(r.loadout);
 assert(!G.equipFind(d,r,a.id,2));
 assert(G.equipFind(d,r,a.id,6));
 assert(!G.canWear(d,r,a.id,5));
 assert(!G.equipFind(d,r,a.id,5));
 assert(G.equipFind(d,r,b.id));
 assert.deepEqual(r.loadout.gear.slice(5),[entry(b),entry(a)]);
 assert.deepEqual(r.initialGear,before.gear);
 assert.deepEqual(d.worn,initial);
 assert.deepEqual(r.stats,G.stats(C.replace(C.replace(before,a,6),b,5)));
 for(const edit of [
   file=>file.run.loadout.gear[6]=file.run.loadout.gear[5],
   file=>file.run.initialGear.length=3,
   file=>file.run.loadout.gear[6][2].name=(a.name+1)%8,
   file=>delete file.run.finds.find(o=>o.id===a.id).kind,
   file=>file.run.initialGear[6]=file.run.loadout.gear[6]
 ])reject(p,edit);
 const resumed=importData(p),run=resumed.run;
 assert(G.restoreGear(resumed,run,a.id));
 assert.deepEqual(run.loadout.gear.slice(5),[entry(b),[-1,0]]);
 assert(!G.restoreGear(resumed,run,a.id));
 assert(G.restoreGear(resumed,run,b.id));
 assert.deepEqual(run.loadout,before);
 assert(G.equipFind(resumed,run,b.id,5));assert(G.equipFind(resumed,run,a.id,6));
 assert.deepEqual(run,copy(r));
 const reward=end(resumed);
 assert.deepEqual(reward,end(d));
 assert.deepEqual(resumed,d);
 assert.deepEqual(d.worn.slice(5),[b.id,a.id]);
 assert.deepEqual(d.stash.map(o=>o.id).sort((x,y)=>x-y),[a.id,b.id]);
 assert(!G.change(d,'equip',b.id,6));assert(!G.change(d,'equip',a.id,2));
 assert(!G.change(d,'unequip',b.id,6));
 assert.deepEqual(d.worn.slice(5),[b.id,a.id]);
 importData(p)
}

// Les deux anneaux se partagent la réserve. Avec une seule place, on
// peut en remplacer un, sans réserver ce même emplacement une seconde fois.
{
 const p=load({}).P,d=p.data;
 d.stash=Array.from({length:L.CAP-1},(_,i)=>piece(3,i+1));
 const [a,b]=room(d,267),r=d.run;
 assert(G.equipFind(d,r,a.id,6));
 assert(!G.canWear(d,r,b.id,5));assert(!G.equipFind(d,r,b.id,5));
 assert(G.equipFind(d,r,b.id,6));importData(p);
 const reward=end(d);
 assert.deepEqual(reward.finds,[b.id]);assert.equal(reward.scrap,G.salvage(a));
 assert.deepEqual(d.worn.slice(5),[-1,b.id]);
 assert.equal(d.stash.length,L.CAP);
 importData(p)
}

// Ancien talisman déjà porté au cours d'une expédition et défi parallèle.
// La migration étend les deux tenues de campagne, sans nouveau tirage,
// et le prêt de la Tour reste strictement le même pour tous.
{
 const old=load({}).P,d=old.data;
 const [blade,amulet]=room(d,144,true),r=d.run;
 assert.deepEqual([L.kind(blade),L.kind(amulet)],[0,2]);
 assert(G.equipFind(d,r,amulet.id));
 assert.equal(r.stats.spell,100+amulet.mods[0][1]);
 T.start(d,2);
 for(let i=0;i<70;i++)V.step(d.tower.run,idle);
 const file=JSON.parse(old.exportJSON());file.version=6;
 file.data.worn.length=3;
 const raw=JSON.stringify(file);
 const p=load({}).P;
 assert(p.importJSON(raw,V.valid));
 const records=new Map([['yunz.profile.v1',raw]]);
 const loaded=load({localStorage:{getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)}}).P;
 assert.deepEqual(p.data,loaded.data);
 assert.equal(JSON.parse(p.exportJSON()).version,7);
 const expanded=copy(d);
 for(const gear of [expanded.run.initialGear,expanded.run.loadout.gear])
   gear.push([-1,0],[-1,0],[-1,0],[-1,0]);
 assert.deepEqual(p.data,expanded);
 const next=importData(p);
 assert(G.restoreGear(next,next.run,amulet.id));
 assert.deepEqual(next.run.loadout.gear,initial.map(id=>[id,0]));
 assert(G.equipFind(next,next.run,amulet.id));
 assert.deepEqual(next,p.data);
 end(next);
 assert.equal(next.worn[2],amulet.id);
 assert.deepEqual(next.tower,d.tower)
}
console.log('Équipement · 48 modèles, 15 essayages, 7 emplacements, 2 anneaux distincts, forge, réserve pleine, sortie et reprise du schéma 6 validés.');
