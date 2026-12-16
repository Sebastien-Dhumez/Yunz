/* node tests/tower.cjs · Deux sauvegardes parallèles, paliers et records. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const load=vm.runInThisContext('(globalThis=>{'+
 ['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage'].map(src).join('\n')+
 '\nreturn {P:Profile,V:Voyage,G:RPG,T:Tower}})');
const {T,V,G}=load({}),pilot=require('./towerpilot.cjs')(V),copy=o=>JSON.parse(JSON.stringify(o));
const idle={x:0,y:0};
const key='yunz.profile.v1';
const cycles=new Set();
for(let n=1;n<=1000;n++){
 const a=T.plan(n);
 assert.deepEqual(a,T.plan(n));
 assert(a.queue.every(w=>w.length>0&&w.length<=7));
 if(n%5===0){assert.equal(a.rule,'boss');assert.deepEqual(a.queue,['b']);cycles.add(a.area)}
 else assert.equal(a.queue.length,3);
 for(let h=0;h<3;h++)assert.deepEqual(T.kit(n,h),{...T.kit(n,0),hero:h})
}
assert.equal(cycles.size,5);
const mem=new Map();
const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const reload=()=>load({localStorage:storage}).P;
let p=reload(),d=p.data;
const restart=()=>{
 const expected=copy(d);
 assert(p.save());
 p=reload();d=p.data;
 assert.deepEqual(d,expected);
 if(d.tower)assert(T.valid(d.tower,d.records,V.valid));
 if(d.run)assert(V.valid(d.run));
 const fresh=load({}).P;
 assert(fresh.importJSON(p.exportJSON(),V.valid));
 assert.deepEqual(fresh.data,d)
};
const reject=mutate=>{
 const before=p.exportJSON(),file=JSON.parse(before);
 mutate(file.data);assert(!p.importJSON(JSON.stringify(file),V.valid));
 assert.equal(p.exportJSON(),before)
};
// Une ancienne sauvegarde avec membre du groupe et combat interrompu.
d.hero=1;d.companion='on';d.stars=[1,1,1,1,1];d.wins=5;d.sector=4;
d.run=V.start(112,0,[],G.snapshot(d));d.attempts++;
for(let i=0;i<60;i++)V.step(d.run,idle);
const camp=copy(d.run),old=JSON.parse(p.exportJSON());
old.version=5;old.data.worn.length=old.data.run.loadout.gear.length=3;
for(const k of ['tower','nimbus','records'])delete old.data[k];
assert(p.importJSON(JSON.stringify(old),V.valid));
assert.equal(d.nimbus,false);assert.equal(d.tower,null);assert.deepEqual(d.run,camp);
assert.equal(JSON.parse(p.exportJSON()).version,7);
assert.equal(T.maxHP(),178);
let total=0,time=0;
for(const hero of [0,1,2]){
 let r=T.start(d,hero);assert(r);assert.equal(T.start(d,hero),null);
 assert.equal(T.next(d,1),null);
 assert(!p.importJSON(p.exportJSON()));
 reject(o=>{o.tower.hero=8});reject(o=>{o.tower.run.rule='blood'});
 reject(o=>{o.tower.run.tower=3});reject(o=>{o.tower.score=2000});
 reject(o=>{o.run=o.tower.run});reject(o=>{o.records[0].floor=-1});
 if(!hero)reject(o=>{o.nimbus=true});
 let score=0,stash=d.shards,xp=d.xp;
 for(let n=1;n<=5;n++){
   assert.equal(r.tower,n);assert.equal(r.loadout.hero,hero);
   assert.equal(G.finish(d,r),null);
   let replay;
   for(let i=0;r.stage==='combat'&&i<60*90;i++){
     if(i===90){
       replay=copy(r);restart();r=d.tower.run;
       assert.deepEqual(r,replay)
     }
     const input=pilot(r); V.step(r,input);
     if(replay)V.step(replay,input)
   }
   assert.deepEqual(r,replay);
   assert.equal(r.stage,'won');assert.equal(r.crystals.length,0);
   const v=T.finish(d,r);
   assert(v);assert.equal(v.run,null);assert.equal(v.cleared,n);
   assert.equal(T.finish(d,r),null);
   assert.equal(v.last.unlocked,hero===0&&n===5);
   score+=T.points(r);stash+=r.collected+(n===5?25:6);xp+=n===5?50:5+2*r.kills;
   assert.equal(d.shards,stash);assert.equal(d.xp,xp);
   assert.deepEqual(d.records[hero],{score,floor:n});
   assert.deepEqual(d.run,camp);assert.equal(d.hero,1);
   assert.deepEqual(d.stars,[1,1,1,1,1]);assert.equal(d.companion,'on');
   assert.equal(d.nimbus,hero===0&&n===5);
   restart();
   assert.equal(T.finish(d,r),null);assert.equal(d.shards,stash);
   assert.equal(T.next(d,16),null);
   reject(o=>{o.tower.powers=[2,2]});reject(o=>{o.tower.last.shards=-1});
   const t=d.tower,ch=T.choices(t),powers=t.powers.slice(),hp=t.hp;
   assert.equal(new Set(ch).size,3);
   const id=n===5?ch[0]:ch.includes(2)?2:ch.includes(0)?0:-1;
   r=T.next(d,id);assert(r);assert.equal(T.next(d,id),null);
   assert.deepEqual(r.powers,id<0?powers:[...powers.slice(-1),id]);
   assert.equal(r.hp,id<0?Math.min(r.maxHP,hp+40):hp);
   total++;time+=replay.time
 }
 d.nimbus=false;restart();r=d.tower.run;
 if(hero===1){
   for(let i=0;r.stage==='combat'&&i<60*120;i++)V.step(r,idle);
   assert.equal(r.stage,'lost');assert(T.finish(d,r).lost);
   assert.equal(T.finish(d,r),null)
 }else assert.equal(T.leave(d).score,score);
 assert.equal(T.leave(d),null);
 assert.equal(d.tower,null);assert.equal(d.shards,stash);assert.equal(d.xp,xp);
 assert.equal(d.nimbus,false);assert.deepEqual(d.run,camp);
 restart()
}
// Crédits conservés et records stables quand on rejoue un étage moins vite.
const records=copy(d.records),again=T.start(d,2);
for(let i=0;again.stage==='combat'&&i<60*60;i++)V.step(again,pilot(again));
assert.equal(again.stage,'won');assert(!T.finish(d,again).last.record);
assert.deepEqual(d.records,records);T.leave(d);restart();
assert.equal(d.run.loadout.hero,1);
const fresh=load({}).P;assert(fresh.importJSON(mem.get(key+'.backup'),V.valid));
assert.deepEqual(fresh.data,d);
console.log('Tour · '+total+' étages sur 3 ascensions en '+Math.round(time)+' s simulées. Gardien, Nimbe, scores, paliers, reprise, défaite, migration v5 et campagne parallèle validés.');
