/* node tests/campaign.cjs • profil local, expéditions, sanctuaire et migration.
   Les combats complets n'utilisent que les commandes du jeu. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const vm = require('node:vm'), assert = require('node:assert/strict');
const src = f => fs.readFileSync(path.resolve(__dirname, '../src',f+'.js'),'utf8');
const {G,V,World,Shards,Loot} = vm.runInThisContext('(()=>{'+['world','shards','loot','contracts','rpg','arcana','voyage'].map(src).join('\n')+'\nreturn {G:RPG,V:Voyage,World,Shards,Loot}})()');
const loadProfile=vm.runInThisContext('((localStorage,Date,globalThis)=>{'+src('loot')+'\n'+src('profile')+'\nreturn Profile})');
const clone = o=>JSON.parse(JSON.stringify(o));
// Depuis le schéma 7, les pièces existantes restent à leur place. Le casque,
// les bottes et les deux anneaux n'ajoutent aucun bonus à une ancienne partie.
const worn7=worn=>[...worn,-1,-1,-1,-1];
const kit7=kit=>({...kit,gear:[...kit.gear,[-1,0],[-1,0],[-1,0],[-1,0]]});

// Instantané de test issu du moteur v0.1 (72f19dc). Un Écho en cours, une
// salle déjà récompensée et un profil existant. Aucun fichier externe requis.
const legacy = {"version":1,"revision":0,"savedAt":1700000000000,"data":{"rank":2,"shards":48,"shells":1,"blue":false,"unlockedBlue":false,"wins":2,"attempts":5,"run":{"rank":2,"seed":12,"rng":3795116716,"hp":110,"maxHP":110,"time":12.96666666666689,"uid":8,"earned":20,"kills":7,"reroll":false,"powers":[],"previous":[],"route":"","relic":false,"usedEcho":true,"usedWave":true,"perfects":2,"room":2,"x":337.97915804392665,"y":161.02332450176004,"dir":-0.08050754514737314,"moving":true,"stage":"combat","age":2.3166666666666633,"enemies":[{"id":7,"type":"crab","hp":8,"max":38,"dmg":8,"speed":34,"rad":11,"x":359.2921852383109,"y":159.3037482721104,"dir":3.061085108442415,"state":"wind","timer":0.053333333333332955,"total":0.67,"delay":0,"hit":0.08666666666666667,"mark":0,"cycle":0,"stun":0,"gate":0,"face":3.061085108442415,"pair":0,"pairDir":0,"kx":7.544484142215466,"ky":-0.6087035632057382,"kind":"crab","second":false,"born":0,"tx":280.02680797330925,"ty":165.69903212062115,"done":false}],"bullets":[],"rings":[],"echoes":[{"time":12.866666666666886,"dir":-0.08050754514737314,"combo":2,"dmg":16,"range":40,"x":334.7396847367262,"y":161.2846914697107,"age":0.016666666666666666,"perfect":false,"played":0}],"wave":1,"delay":-0.016666666666666618,"completed":false,"lock":0.19,"combo":2,"atk":0,"atkDur":0.292,"dash":0.2,"ifr":0.15,"hit":0,"cd":1.25,"wd":4.416666666666672,"cdHeal":0,"last":{"time":12.866666666666886,"dir":-0.08050754514737314,"combo":2,"dmg":16,"range":40},"target":7,"clearing":0,"phase":1,"hitStop":0,"queue":["cr","crc","rrc","ccrc"],"cards":[],"buffer":0,"wait":0,"struck":true,"perfect":false,"dashDir":-0.08050754514737413},"lastTrio":[0,1,2],"settings":{"music":0.55,"effects":0.8,"ambient":0.4,"muted":false,"left":false,"reduced":false,"aim":true,"large":false,"vibe":false,"low":false}},"cargo":{"unlocked":true,"crystalMs":0,"shellMs":0}};
// État réel de la 0.2 (2b5158e), pendant la salve du Roi des Cendres.
const legacyV2 = {"version":2,"revision":112,"savedAt":1700000002100,"data":{"rank":4,"shards":0,"shells":0,"blue":false,"unlockedBlue":false,"wins":2,"attempts":3,"run":{"loadout":{"area":2,"level":4,"skill":"nova","gear":[[6,0],[7,0],[8,0]]},"stats":{"blade":"#cd99ff","attack":120,"hp":29,"spell":100,"speed":0.9,"leech":false,"heal":11,"armor":0,"echo":1,"cd":0.8,"dash":1.25},"rank":4,"seed":3,"rng":4058055022,"hp":47,"maxHP":139,"time":113.26666666666152,"uid":54,"earned":80,"kills":53,"reroll":true,"powers":[3,1],"previous":[5,1,4],"route":"storm","relic":true,"usedEcho":true,"usedWave":true,"perfects":21,"room":5,"x":290.73672015492895,"y":159.2268375550483,"dir":-0.02346986811467352,"moving":false,"stage":"combat","age":5.33333333333332,"enemies":[{"id":54,"type":"boss","hp":2314,"max":2680,"dmg":17,"speed":30.240000000000002,"rad":31,"x":311.2567446504277,"y":158.74514683919259,"dir":3.1181227854751197,"state":"attack","timer":0.32,"total":0.32,"delay":0,"hit":0,"mark":2.3333333333333357,"cycle":2,"stun":0,"gate":0,"face":3.1181227854751197,"pair":0.10000000000000009,"pairDir":3.1181227854751197,"kx":0,"ky":0,"kind":"volley","second":false,"born":0,"tx":276.2643736720145,"ty":159.5665639983085,"done":false,"pairType":"hit"}],"bullets":[{"x":310.16368144403424,"y":159.67232388338275,"vx":-65.58379238360982,"vy":55.630622651409915,"life":4.183333333333334},{"x":309.9170526365162,"y":159.25472485314737,"vx":-80.3815208346922,"vy":30.574680837286646,"life":4.183333333333334},{"x":309.8238060638489,"y":158.7787838952155,"vx":-85.97631519473025,"vy":2.01822336137433,"life":4.183333333333334},{"x":309.89461758851365,"y":158.29899180823827,"vx":-81.72762371484298,"vy":-26.769301857258743,"life":4.183333333333334},{"x":310.1213799516828,"y":157.87028030920743,"vx":-68.12188192469638,"vy":-52.49199179910897,"life":4.183333333333334}],"rings":[],"echoes":[{"time":113.16666666666153,"dir":-0.02346986811467352,"combo":2,"dmg":16,"range":40,"x":277.7403004161907,"y":159.53191783060493,"age":0.06666666666666667,"perfect":false,"played":0}],"wave":1,"delay":-0.016666666666666618,"completed":false,"lock":0.14,"combo":2,"atk":0,"atkDur":0.2628,"dash":0.15000000000000002,"ifr":0.1,"hit":0,"cd":1.2000000000000002,"wd":1.500000000000015,"cdHeal":2.033333333333344,"last":{"time":113.16666666666153,"dir":-0.02346986811467352,"combo":2,"dmg":16,"range":40},"target":54,"clearing":0,"phase":1,"hitStop":-0.009999999999999998,"sigil":[{"x":276.2643736720145,"y":159.5665639983085,"ttl":0.5666666666666673}],"hex":3.733333333333337,"siphon":0,"queue":["b"],"cards":[],"buffer":0,"wait":0,"struck":false,"perfect":false,"dashDir":-0.02346986811467352},"lastTrio":[4,3,5],"settings":{"music":0.55,"effects":0.8,"ambient":0.4,"muted":false,"left":false,"reduced":false,"aim":true,"large":false,"vibe":false,"low":false},"xp":354,"sector":2,"stars":[1,1,0],"skill":"nova","bag":[{"id":0,"level":0,"locked":false},{"id":1,"level":0,"locked":false},{"id":2,"level":0,"locked":false},{"id":4,"locked":false,"level":0},{"id":3,"locked":false,"level":0},{"id":5,"locked":false,"level":0},{"id":8,"locked":false,"level":0},{"id":7,"locked":false,"level":0},{"id":6,"locked":false,"level":0}],"worn":[6,7,8]},"cargo":{"unlocked":true,"crystalMs":0,"shellMs":0}};
// Partie v0.3 (93d4116) juste après une première élimination, au début de la deuxième vague.
const legacyV3 = {"version":2,"revision":2,"savedAt":1700000000000,"data":{"rank":0,"shards":0,"shells":0,"blue":false,"unlockedBlue":false,"wins":0,"attempts":1,"run":{"loadout":{"area":0,"level":1,"skill":"burst","gear":[[0,0],[1,0],[2,0]]},"stats":{"blade":"#ffdfb5","attack":100,"hp":0,"spell":100,"speed":1,"leech":false,"heal":6,"armor":0,"echo":1,"cd":1,"dash":1.25},"rank":0,"seed":8,"rng":4162937008,"hp":100,"maxHP":100,"time":2.1833333333333305,"uid":3,"earned":0,"kills":1,"reroll":false,"powers":[],"previous":[],"route":"","relic":false,"usedEcho":false,"usedWave":true,"perfects":0,"x":330.69357519819135,"y":1592.4333887706591,"dir":-2.8713908350231367,"found":0,"room":1,"travel":false,"moving":false,"stage":"combat","age":2.1833333333333305,"enemies":[{"id":2,"type":"crab","hp":38,"max":38,"dmg":8,"speed":34,"rad":11,"x":482.0678748971216,"y":1608.5186411846832,"dir":-3.0357284669450806,"state":"walk","timer":0,"total":1,"delay":0.5333333333333333,"hit":0,"mark":0,"cycle":0,"stun":0,"gate":0,"face":0,"pair":0,"pairDir":0,"kx":0,"ky":0,"kind":"","second":false,"born":0.30333333333333334},{"id":3,"type":"crab","hp":38,"max":38,"dmg":8,"speed":34,"rad":11,"x":175.30318631748978,"y":1665.3624444476197,"dir":-0.438810306205046,"state":"walk","timer":0,"total":1,"delay":0.8133333333333334,"hit":0,"mark":0,"cycle":0,"stun":0,"gate":0,"face":0,"pair":0,"pairDir":0,"kx":0,"ky":0,"kind":"","second":false,"born":0.30333333333333334}],"bullets":[],"rings":[],"echoes":[],"wave":2,"delay":-0.013333333333334484,"completed":false,"lock":0,"combo":1,"atk":0,"atkDur":0.292,"dash":0,"ifr":0,"hit":0,"cd":0,"wd":4.333333333333339,"cdHeal":0,"last":{"time":1.1666666666666674,"dir":-2.8713908350231367,"combo":1,"dmg":12,"range":40},"target":1,"clearing":0,"phase":1,"hitStop":0,"sigil":[],"hex":4,"siphon":0,"queue":["c","cc","ccc"],"cards":[],"buffer":0,"wait":0,"struck":true},"lastTrio":[],"settings":{"music":0.55,"effects":0.8,"ambient":0.4,"muted":false,"left":false,"reduced":false,"aim":true,"large":false,"vibe":false,"low":false},"xp":0,"sector":0,"stars":[0,0,0],"skill":"burst","bag":[{"id":0,"level":0,"locked":false},{"id":1,"level":0,"locked":false},{"id":2,"level":0,"locked":false}],"worn":[0,1,2]},"cargo":{"unlocked":false,"crystalMs":0,"shellMs":0}};
// Partie v0.4.1 (d61774e) après le Roi, rejouée avec le guidage, un cristal
// en vol et trois pouvoirs proposés sur le trajet du troisième lieu.
const legacyV41 = {"version":2,"revision":11,"savedAt":1700000000000,"data":{"rank":4,"shards":359,"shells":0,"blue":false,"unlockedBlue":false,"wins":3,"attempts":4,"run":{"loadout":{"area":0,"magnet":1,"level":5,"skill":"nova","gear":[[9,0],[10,0],[11,0]]},"stats":{"blade":"#ff7661","attack":128,"hp":42,"spell":100,"speed":1,"leech":true,"heal":6,"armor":2,"echo":1.35,"cd":1,"dash":1},"rank":4,"seed":4,"rng":3505603754,"hp":148,"maxHP":152,"time":30.933333333332858,"uid":29,"earned":40,"kills":29,"reroll":true,"powers":[],"previous":[0,3,4],"route":"","relic":false,"usedEcho":true,"usedWave":true,"perfects":7,"crystals":[{"id":232,"x":1188.9349189205766,"y":1138.6149485080896,"z":9.054860807814563,"age":0.3833333333333333,"value":3,"flight":0.05,"spin":-1,"ox":1189.0858508294125,"oy":1147.2877591894503,"dx":2.674354101936284,"dy":-29.69258071112088,"duration":0.49541849619272227,"burst":true}],"collected":25,"magnetTime":0,"x":1276.2770962760956,"y":1157.6306294803082,"dir":0.36737358260804803,"found":0,"room":3,"travel":true,"moving":true,"stage":"combat","age":0.3833333333333333,"enemies":[],"bullets":[],"rings":[],"echoes":[],"wave":0,"delay":0.35,"completed":false,"lock":0,"combo":1,"atk":0,"atkDur":0.292,"dash":0,"ifr":0.41666666666666585,"hit":0,"cd":0,"wd":0,"cdHeal":0,"last":{"time":30.466666666666217,"dir":2.624359987096332,"combo":1,"dmg":14,"range":40},"target":0,"clearing":0,"phase":1,"hitStop":0,"sigil":[],"hex":4,"siphon":0,"queue":["tcc","rctc","tcrcc","ccrctc"],"cards":[3,1,4],"buffer":0,"wait":0,"struck":true,"perfect":true,"dashDir":-0.5172326664934335,"guide":-1},"lastTrio":[3,1,4],"settings":{"music":0.55,"effects":0.8,"ambient":0.4,"muted":false,"left":false,"reduced":false,"aim":true,"large":false,"vibe":false,"low":false},"xp":744,"magnet":1,"sector":0,"stars":[1,1,1],"skill":"nova","bag":[{"id":0,"level":0,"locked":false},{"id":1,"level":0,"locked":false},{"id":2,"level":0,"locked":false},{"id":4,"locked":false,"level":0},{"id":3,"locked":false,"level":0},{"id":5,"locked":false,"level":0},{"id":8,"locked":false,"level":0},{"id":7,"locked":false,"level":0},{"id":6,"locked":false,"level":0},{"id":9,"locked":false,"level":0},{"id":10,"locked":false,"level":0},{"id":11,"locked":false,"level":0}],"worn":[9,10,11]},"cargo":{"unlocked":true,"crystalMs":0,"shellMs":0}};
// Export 0.5.0 (07fc35c), Orin dans les Forges avec la garde active.
const legacyV50 = {"version":3,"revision":3,"savedAt":1700000000000,"data":{"rank":4,"shards":116,"shells":2,"blue":false,"unlockedBlue":false,"wins":4,"attempts":6,"run":{"loadout":{"area":3,"hero":1,"magnet":3,"level":7,"skill":"nova","gear":[[12,0],[13,1],[14,2]]},"stats":{"blade":"#ffdb7a","attack":137,"hp":59,"spell":114,"speed":0.9,"leech":false,"heal":14,"armor":0,"echo":1.4,"cd":0.8,"dash":1.25},"rank":4,"seed":991,"rng":2768000410,"hp":169,"maxHP":169,"time":0.5666666666666668,"uid":4,"earned":0,"kills":0,"reroll":true,"powers":[],"previous":[0,1,4],"route":"","relic":false,"usedEcho":true,"usedWave":false,"perfects":0,"crystals":[],"collected":0,"magnetTime":0,"x":423.27366666666666,"y":693,"dir":0,"found":0,"room":1,"travel":false,"moving":true,"stage":"combat","age":0.5666666666666668,"enemies":[{"id":1,"type":"ray","hp":41,"max":41,"dmg":10,"speed":31.360000000000003,"rad":12,"x":354.6365213595549,"y":611.0113118682511,"dir":0.8738075562529879,"state":"walk","timer":0,"total":1,"delay":0.3333333333333333,"hit":0,"mark":0,"cycle":0,"stun":0,"gate":0,"face":0,"pair":0,"pairDir":0,"kx":0,"ky":0,"kind":"","second":false,"born":0.10333333333333339},{"id":2,"type":"crab","hp":52,"max":52,"dmg":11,"speed":38.080000000000005,"rad":11,"x":520.9528742415322,"y":624.65664696555,"dir":2.5310872249732643,"state":"walk","timer":0,"total":1,"delay":0.6233333333333327,"hit":0,"mark":0,"cycle":0,"stun":0,"gate":0,"face":0,"pair":0,"pairDir":0,"kx":0,"ky":0,"kind":"","second":false,"born":0.10333333333333339},{"id":3,"type":"toad","hp":98,"max":98,"dmg":15,"speed":28.000000000000004,"rad":14,"x":481.78278052336316,"y":790.6890888921963,"dir":-2.1104301061794386,"state":"walk","timer":0,"total":1,"delay":0.9133333333333333,"hit":0,"mark":0,"cycle":0,"stun":0,"gate":0,"face":0,"pair":0,"pairDir":0,"kx":0,"ky":0,"kind":"","second":false,"born":0.10333333333333339},{"id":4,"type":"crab","hp":52,"max":52,"dmg":11,"speed":38.080000000000005,"rad":11,"x":330.54699386516484,"y":750.376695576721,"dir":-0.5541084215589688,"state":"walk","timer":0,"total":1,"delay":1.203333333333334,"hit":0,"mark":0,"cycle":0,"stun":0,"gate":0,"face":0,"pair":0,"pairDir":0,"kx":0,"ky":0,"kind":"","second":false,"born":0.10333333333333339}],"bullets":[],"rings":[],"echoes":[{"time":0.3833333333333333,"dir":0,"combo":1,"dmg":14,"range":40,"x":426.52366666666666,"y":693,"age":0.016666666666666666,"perfect":false,"played":0}],"wave":1,"delay":-0.016666666666666618,"completed":false,"lock":0.19,"combo":1,"atk":0,"atkDur":0.2628,"dash":0.2,"ifr":0.23333333333333256,"hit":0,"cd":1.25,"wd":0,"cdHeal":0,"last":{"time":0.3833333333333333,"dir":0,"combo":1,"dmg":14,"range":40},"target":0,"clearing":0,"phase":1,"hitStop":0,"sigil":[],"hex":4,"siphon":0,"queue":["rctc","kccrc","kcctctc"],"cards":[],"buffer":0,"wait":0,"guardCd":3.6,"guard":1.2,"struck":true,"perfect":false,"dashDir":3.141592653589793},"lastTrio":[0,1,4],"settings":{"music":0.55,"effects":0.8,"ambient":0.4,"muted":false,"left":false,"reduced":false,"aim":true,"large":false,"vibe":false,"low":false},"xp":1012,"magnet":3,"hero":1,"sector":3,"stars":[1,1,1,1],"skill":"nova","bag":[{"id":0,"level":0,"locked":false},{"id":1,"level":0,"locked":false},{"id":2,"level":0,"locked":false},{"id":3,"level":3,"locked":true},{"id":4,"level":0,"locked":false},{"id":5,"level":1,"locked":false},{"id":6,"level":2,"locked":true},{"id":7,"level":3,"locked":false},{"id":8,"level":0,"locked":false},{"id":9,"level":1,"locked":true},{"id":10,"level":2,"locked":false},{"id":11,"level":3,"locked":false},{"id":12,"level":0,"locked":true},{"id":13,"level":1,"locked":false},{"id":14,"level":2,"locked":false}],"worn":[12,13,14]},"cargo":{"unlocked":true,"crystalMs":0,"shellMs":0}};
const KEY='yunz.profile.v1';
function account(old){
  const mem=new Map();
  if(old)mem.set(KEY,JSON.stringify(old));
  let now=1700000000000;
  const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
  const open=()=>loadProfile(storage,{now:()=>now},{localStorage:storage});
  const session={P:open(),tick(ms=420){now+=ms},reload(){
    const snapshot=clone(this.P.data);
    assert.ok(this.P.save());
    this.P=open();
    if(snapshot.run)assert.ok(V.valid(this.P.data.run));
    assert.deepEqual(clone(this.P.data),snapshot);
  }};
  return session;
}
const idle={x:0,y:0,attack:false,dash:false,wave:false,aim:true};
function walk(r,destination){
  const a=V.angle(r,destination);
  return {...idle,x:Math.cos(a),y:Math.sin(a)};
}
function pilot(r){
  const prize=Loot.guardian(r);
  if(prize)return prize.flight<0&&!prize.burst?walk(r,prize):idle;
  if(r.travel)return walk(r,World.places(r)[r.room-1]);
  const e=r.enemies.slice().sort((a,b)=>V.dist(a,r)-V.dist(b,r))[0];
  if(!e)return idle;
  const d=V.dist(e,r),a=V.angle(r,e);
  const warning=r.enemies.some(b=>b.state==='wind'&&b.timer<.075&&!['bells','toad','ray'].includes(b.kind)&&V.dist(b,r)<90)
    ||r.rings.some(w=>w.rad>0&&Math.abs(V.dist(r,w)-w.rad)<9)||r.bullets.some(p=>V.dist(r,p)<16);
  const dash=warning&&!r.cd,move=d>e.rad+16||dash;
  const input={x:move?Math.cos(a):0,y:move?Math.sin(a):0,attack:d<e.rad+48,wave:d<100&&!r.wd&&!dash,dash,aim:true};
  if(!dash&&r.sigil.some(g=>g.ttl<.58&&V.dist(r,g)<34)){
    // Traverser le cercle vers le côté le plus dégagé.
    input.x=r.x>World.places(r)[r.room-1].x?-1:1;
    input.y=0;
  }
  return input;
}
function play(user,seed,route='storm',stop=6){
  const initial=user.P.data;
  if(!initial.run){
    initial.attempts++;
    initial.run=V.start(seed,initial.rank,initial.lastTrio,G.snapshot(initial));
  }
  const area=initial.run.loadout.area;
  assert.equal(initial.run.loadout.magnet,initial.magnet);
  const startingBalance=initial.shards;
  const startingStash=clone(initial.stash);
  const drops=clone(initial.run.finds||[]);
  let collected=initial.run.collected;
  assert.equal(G.finish(initial,initial.run),null);
  assert.equal(G.sector(initial,0),false);
  let frame=0,stages=new Set(),boss=false,sigils=false,volley=false,chains=false,nova=false,phase=false;
  while(frame++<360*60){
    const d=user.P.data,r=d.run;
    if(r.stage==='lost'||r.stage==='won')break;
    assert.equal(r.stage,'combat');
    stages.add(r.room);
    const pending=V.pending(r),earned=r.earned;
    if(pending==='power'){
      assert.ok(r.travel&&[3,5].includes(r.room));
      if(r.room===3)d.lastTrio=r.cards.slice();
      const id=[1,3,4,0,2,5].find(i=>r.cards.includes(i));
      assert.ok(V.choose(r,id));
      assert.equal(r.powers.at(-1),id);
      assert.equal(V.pending(r),r.room===3?'route':'');
    }else if(pending==='route'){
      assert.ok(r.travel&&r.room===3);
      assert.ok(V.choose(r,route));
      assert.equal(V.name(r),route==='storm'?'Autel du sang':G.sectors[area].rooms[2]);
      assert.equal(V.pending(r),'');
    }else{
      V.step(r,!r.travel&&r.room>=stop?idle:pilot(r),(tag,x,y,n)=>{
        if(tag==='gear'){
          assert.ok(Loot.valid(n));
          assert.ok(!drops.some(item=>item.id===n.id));
          drops.push(clone(n));
        }
        if(tag==='pickup'){
          assert.ok(Number.isInteger(n)&&n>0);
          collected+=n;
        }
        if(tag==='clear')user.P.unlockBoat();
        if(tag==='phase')phase=true;
        if(tag==='furnace')chains=true;
        if(tag==='nova')nova=true;
      });
      if(r.enemies.some(e=>e.type==='boss'))boss=true;
      if(r.room===5&&r.bullets.length>=3)volley=true;
      if(r.sigil.length)sigils=true;
    }
    // Reprendre dès le départ et après chaque choix, y compris entre le pouvoir et la voie.
    if(r.stage==='combat'&&(frame%720===0||pending||r.earned!==earned))user.reload();
  }
  const d=user.P.data,r=d.run;
  assert.ok(['won','lost'].includes(r.stage),'Blocage de la partie');
  assert.equal(d.shards,startingBalance,'Les gains restent en attente jusqu’au bilan');
  assert.equal(r.collected,collected);
  assert.deepEqual(d.stash,startingStash,'Les trouvailles sont en attente du bilan');
  assert.deepEqual(r.finds||[],drops,'Les trouvailles restent identiques après les reprises');
  const before=clone(d),win=r.stage==='won';
  if(win){
    assert.ok(boss&&phase);
    const guardian=drops.find(o=>Math.floor((o.id-15)/3)===(r.loadout.lootBase??0)+r.uid);
    assert.ok(guardian?.tier>=2,'Le pilote a ramassé la pièce du gardien, au moins rare');
    assert.equal(r.earned,100);
    assert.equal(r.relic,route==='storm');
    assert.equal(sigils,area===2);
    assert.equal(nova,r.loadout.skill==='nova');
    assert.equal(volley,area===1||area===2);
    assert.equal(chains,area===3);
  }
  assert.equal(G.finish(d,clone(r)),null,'Un combat distinct ne peut être crédité');
  const reward=G.finish(d,r);
  assert.ok(reward);
  const sorted=xs=>xs.slice().sort((a,b)=>a.id-b.id);
  const expected=sorted([...startingStash,...drops]);
  assert.ok(expected.length<=Loot.CAP);
  assert.deepEqual(sorted(d.stash),expected);
  assert.deepEqual(reward.finds.slice().sort((a,b)=>a-b),sorted(drops).map(item=>item.id));
  const xp=2*r.kills+10*(r.earned/20)+(win?30+10*area:0);
  assert.equal(reward.xp,xp);
  assert.equal(d.xp,before.xp+xp);
  assert.equal(reward.treasure,World.bonus(r));
  assert.equal(reward.collected,collected);
  const balance=before.shards+r.earned+reward.extra+reward.treasure+reward.contracts+collected;
  assert.equal(d.shards,balance);
  assert.equal(reward.level,G.progression(d.xp).level);
  assert.equal(d.wins,before.wins+Number(win));
  assert.equal(d.stars[area],before.stars[area]+Number(win));
  assert.equal(d.run,null);
  assert.equal(G.finish(d,r),null,'Deuxième crédit de la même partie');
  assert.equal(d.shards,balance);
  assert.equal(d.xp,before.xp+xp);
  user.reload();
  assert.equal(user.P.data.shards,balance);
  assert.deepEqual(sorted(user.P.data.stash),expected,'Crédit unique des pièces après recharge');
  console.log(G.sectors[area].name,route,r.stage,r.room+' lieux visités',Math.round(r.time)+' s',r.hp+'/'+r.maxHP+' PV',reward.xp+' XP',collected+' fragments ramassés');
  return {r,reward,stages};
}

// Les quatre expéditions s'enchaînent sans argent ni équipement simulés.
const accountA=account();
assert.ok(G.hero(accountA.P.data,1),'Orin est accessible dès le départ');
assert.equal(G.hero(accountA.P.data,3),false);
assert.equal(G.snapshot(accountA.P.data).hero,1);
assert.ok(G.hero(accountA.P.data,0));
assert.equal(G.change(accountA.P.data,'forge',0),false);
assert.equal(accountA.P.upgrade(),false);
let crystalBalance=0;
for(let sector=0;sector<4;sector++){
  const p=accountA.P.data;
  for(let i=sector+1;i<=4;i++)assert.equal(G.sector(p,i),false);
  assert.equal(p.sector,sector);
  assert.ok(G.unlocked(p,sector));
  assert.equal(p.rank,[0,3,4,4][sector]);
  if(sector===3)assert.ok(G.hero(p,1));
  const {r,reward,stages}=play(accountA,sector+1);
  assert.equal(r.loadout.hero,sector===3?1:0);
  assert.equal(r.stage,'won');
  assert.equal(r.kills,[74,75,88,92][sector]);
  assert.ok(r.collected>0);
  crystalBalance+=r.collected+reward.contracts;
  assert.equal(stages.size,5);
  assert.equal(reward.fresh,true);
  assert.deepEqual(reward.loot.slice().sort((a,b)=>a-b),[3,4,5].map(i=>i+sector*3));
  assert.equal(reward.extra,0);
  const d=accountA.P.data;
  for(const id of reward.loot)assert.ok(G.change(d,'equip',id));
  if(sector===0){
    for(let n=1;n<=3;n++){
      accountA.tick();
      assert.ok(accountA.P.upgrade());
      assert.equal(d.rank,n);
      assert.equal(accountA.P.upgrade(),false);
    }
    assert.equal(d.shards,crystalBalance);
    const bad=JSON.parse(accountA.P.exportJSON());bad.data.skill='nova';
    assert.equal(accountA.P.importJSON(JSON.stringify(bad),V.valid),false);
    assert.equal(d.skill,'burst');
  }
  if(sector===1){
    accountA.tick();assert.ok(accountA.P.upgrade());assert.equal(d.rank,4);
    assert.equal(d.shards,crystalBalance);
    d.skill='nova';
    accountA.tick();assert.equal(accountA.P.upgrade(),false);
  }
  accountA.reload();
}
assert.deepEqual(accountA.P.data.stars,[1,1,1,1,0]);
assert.equal(accountA.P.data.sector,4);
assert.ok(G.unlocked(accountA.P.data,4));
assert.ok(G.sector(accountA.P.data,3));
assert.equal(accountA.P.data.bag.length,15);
assert.deepEqual(accountA.P.data.worn,worn7([12,13,14]));
assert.equal(accountA.P.data.hero,1);
assert.ok(G.hero(accountA.P.data,0));
assert.ok(accountA.P.boat().unlocked);
assert.ok(Shards.upgrade(accountA.P.data,0));
accountA.reload();
const forges=play(accountA,5,'calm');
assert.equal(forges.r.stage,'won');
assert.equal(forges.r.kills,86);
assert.equal(forges.r.loadout.hero,0);
assert.equal(forges.reward.fresh,false);
assert.deepEqual(forges.reward.loot,[]);
assert.equal(forges.reward.extra,84);
assert.deepEqual(accountA.P.data.stars,[1,1,1,2,0]);
assert.ok(G.sector(accountA.P.data,2));
for(const id of [9,10,11])assert.ok(G.change(accountA.P.data,'equip',id));
const replay=play(accountA,4);
assert.equal(replay.r.loadout.magnet,1);
assert.equal(replay.reward.fresh,false);
assert.equal(replay.reward.extra,96);
assert.deepEqual(replay.reward.loot,[]);
assert.equal(accountA.P.data.bag.length,15);
assert.ok(G.sector(accountA.P.data,0));

// Les coûts de forge, les effets de chaque tier et les protections du sac.
{
  const d=accountA.P.data;
  const snapshot=()=>G.snapshot(d);
  const old=snapshot();
  const stats=s=>G.stats(s||snapshot());
  const base=stats(),money=d.shards;
  assert.equal(base.attack,120+2*(old.level-1));
  assert.equal(base.hp,30+3*(old.level-1));
  assert.equal(base.leech,true);
  assert.equal(base.echo,1.35);
  assert.equal(base.armor,2);
  assert.equal(base.dash,1);
  assert.equal(G.change(d,'salvage',9),false);
  assert.equal(G.change(d,'salvage',0),false);
  for(const [i,cost] of [15,35,70].entries()){
    const shards=d.shards;
    assert.ok(G.change(d,'forge',9));
    assert.equal(d.shards,shards-cost);
    assert.equal(stats().attack,base.attack+4*(i+1));
  }
  assert.equal(G.change(d,'forge',9),false);
  assert.equal(d.shards,money-120);
  assert.ok(G.change(d,'forge',10));
  assert.ok(G.change(d,'forge',11));
  assert.equal(stats().hp,base.hp+6);
  assert.equal(stats().spell,107);
  assert.deepEqual(stats(old),base,'Équipement de départ immuable');
  for(const id of [12,13,14])assert.ok(G.change(d,'equip',id));
  assert.equal(stats().attack,125+2*(old.level-1));
  assert.equal(stats().speed,.9);
  assert.equal(stats().hp,35+3*(old.level-1));
  assert.equal(stats().heal,14);
  assert.equal(stats().echo,1.4);
  assert.equal(stats().cd,.8);
  assert.ok(G.change(d,'forge',12));
  assert.equal(stats().attack,129+2*(old.level-1));
  assert.equal(G.salvage(d.bag.find(o=>o.id===12)),47);
  for(const id of [3,4,5])assert.ok(G.change(d,'equip',id));
  assert.equal(stats().attack,110+2*(old.level-1));
  assert.equal(stats().hp,18+3*(old.level-1));
  assert.equal(stats().echo,1.25);
  for(const id of [6,7,8])assert.ok(G.change(d,'equip',id));
  assert.equal(stats().speed,.9);
  assert.equal(stats().heal,11);
  assert.equal(stats().cd,.8);
  assert.equal(G.change(d,'salvage',8),false);
  assert.equal(G.change(d,'equip',-99),false);
  assert.ok(G.change(d,'lock',5));
  accountA.reload();
  const updated=accountA.P.data;
  assert.equal(G.change(updated,'salvage',5),false);
  const purse=updated.shards;
  assert.ok(G.change(updated,'lock',5));
  assert.ok(G.change(updated,'salvage',5));
  assert.equal(updated.shards,purse+12);
  assert.equal(G.change(updated,'salvage',5),false);
  assert.equal(G.change(updated,'equip',5),false);
  assert.equal(updated.bag.length,14);
  assert.ok(G.change(updated,'equip',9));
  assert.equal(G.snapshot(updated).gear[0][1],3);
  assert.equal(G.valid({...G.snapshot(updated),gear:[[1,0],[0,0],[2,0]]}),false);
  assert.equal(G.valid({...G.snapshot(updated),hero:3}),false);
  accountA.reload();
}
assert.deepEqual(G.progression(79),{level:1,current:79,next:80});
assert.deepEqual(G.progression(80),{level:2,current:0,next:115});
assert.equal(G.progression(99999).level,20);
assert.equal(G.progression(99999).next,0);

// Cibles de part et d'autre du personnage, sans visée automatique.
// La nova frappe derrière le personnage et son temps de recharge est distinct.
function cast(spell,talisman,grip){
  const rank=spell==='nova'?4:0;
  const r=V.start(2,rank,[],{area:0,magnet:0,level:1,gear:[[0,0],[1,0],[talisman,0]],skill:spell});
  if(grip)r.powers=[5];
  while(!r.enemies.length)V.step(r,idle);
  const sample=r.enemies[0];
  r.enemies=[-35,35,180].map((dx,i)=>({...sample,x:r.x+dx,y:r.y,id:i+1,hp:100,max:100}));
  r.dir=0;
  const events=[];
  V.step(r,{...idle,wave:true,aim:false},tag=>events.push(tag));
  assert.ok(events.includes(spell==='nova'?'nova':'wave'));
  assert.equal(r.wd,V.cooldown(r));
  const hp=r.enemies.map(e=>e.hp);
  V.step(r,{...idle,wave:true});
  assert.deepEqual(r.enemies.map(e=>e.hp),hp);
  return {hp,cd:V.cooldown(r)};
}
assert.deepEqual(cast('burst',2,false),{hp:[100,64,100],cd:6});
assert.deepEqual(cast('nova',2,false),{hp:[54,54,100],cd:7});
assert.deepEqual(cast('nova',8,true),{hp:[54,54,100],cd:6*.8});

// Butin de la route calme, défaite après deux salles, puis après l'autel.
const calm=play(account(),1,'calm');
assert.equal(calm.r.stage,'won');
assert.equal(calm.reward.loot.length,2);
for(const [stop,amount] of [[3,1],[4,2]]){
  const failed=account();
  const {r,reward}=play(failed,1,'storm',stop);
  assert.equal(r.stage,'lost');
  assert.equal(reward.loot.length,amount);
  assert.ok(reward.finds.length,'La défaite conserve les trouvailles des monstres');
  assert.equal(failed.P.data.shards,(stop-1)*20+r.collected+reward.contracts);
  assert.deepEqual(failed.P.data.stars,[0,0,0,0,0]);
  assert.equal(G.sector(failed.P.data,1),false);
}

// Quitter le sentier pour ouvrir un coffre, reprendre le trajet puis revenir
// au même coffre. Ni le soin ni les fragments ne doivent être crédités deux fois.
{
  const user=account(),d=user.P.data;
  let r=d.run=V.start(1);
  for(let i=0;i<60*90&&!r.travel;i++)V.step(r,pilot(r));
  assert.ok(r.travel&&r.room===2);
  assert.equal(r.found,0);
  assert.equal(r.earned,20);
  const chest=World.chests(r)[0],hp=r.hp,events=[];
  function moveTo(p){
    for(let i=0;i<60*30&&V.dist(r,p)>4;i++){
      assert.ok(r.travel);
      V.step(r,walk(r,p),(tag,x,y,index,gain)=>{
        if(tag==='chest')events.push([index,gain]);
      });
    }
    assert.ok(V.dist(r,p)<=4);
  }
  moveTo(chest);
  assert.equal(r.found,1);
  assert.equal(r.hp,Math.min(hp+12,r.maxHP));
  assert.equal(World.bonus(r),10);
  assert.equal(user.P.data.shards,0);
  user.reload();
  r=user.P.data.run;
  moveTo({x:chest.x+90,y:chest.y});
  moveTo(chest);
  assert.deepEqual(events,[[0,Math.min(12,r.maxHP-hp)]]);
  const lost=play(user,1,'storm',2);
  assert.equal(lost.r.stage,'lost');
  assert.equal(lost.reward.treasure,10);
  assert.equal(user.P.data.shards,30+lost.r.collected+lost.reward.contracts);
}

// Les acteurs, les avertissements au sol et les tirs d’une ancienne partie
// doivent tous subir le même décalage. La transformation n'a lieu qu'une fois.
function checkReposition(old,r){
  assert.equal(r.loadout.magnet,0);
  assert.equal(r.collected,0);
  assert.deepEqual(r.crystals,[]);
  assert.equal(r.travel,false);
  assert.equal(r.found,0);
  assert.equal(r.room,old.room);
  assert.equal(r.hp,old.hp);
  assert.equal(r.earned,old.earned);
  assert.ok(V.dist(World.goal(r),r)<250);
  const dx=r.x-old.x,dy=r.y-old.y;
  for(const key of ['enemies','bullets','rings','echoes','sigil']){
    const prior=old[key]||[];
    assert.equal(r[key].length,prior.length);
    for(const [i,item] of prior.entries()){
      for(const field of ['x','y','tx','ty']){
        if(field in item){
          const delta=field.endsWith('x')?dx:dy;
          assert.ok(Math.abs((r[key][i][field]-item[field])-delta)<1e-8,key+' '+field);
        }
      }
    }
  }
  const shifted=clone(r);
  assert.ok(V.valid(r));
  assert.deepEqual(r,shifted);
}

// Ancienne partie réellement jouable, lue localement et par import manuel.
const migrated=account(legacy);
const d=migrated.P.data;
assert.equal(JSON.parse(migrated.P.exportJSON()).version,7);
assert.deepEqual(d.run,legacy.data.run);
assert.ok(V.valid(d.run));
checkReposition(legacy.data.run,d.run);
assert.equal(d.run.loadout.area,0);
assert.deepEqual(d.run.loadout,G.snapshot(d));
assert.equal(d.run.echoes.length,1);
assert.deepEqual(d.stars,[2,0,0,0,0]);
assert.deepEqual(d.lastTrio,[0,1,2]);
assert.deepEqual(d.worn,worn7([0,1,2]));
assert.equal(d.xp,0);
assert.equal(d.shards,48);
assert.equal(d.rank,2);
assert.equal(d.shells,1);
assert.equal(G.unlocked(d,1),true);
assert.equal(G.unlocked(d,2),false);
const manual=account();
assert.ok(manual.P.importJSON(JSON.stringify(legacy),V.valid));
assert.deepEqual(manual.P.data,d);
migrated.reload();
const result=play(migrated,legacy.data.run.seed);
assert.equal(result.r.stage,'won');
assert.equal(result.reward.fresh,false);
assert.equal(migrated.P.data.shards,148+result.r.collected+result.reward.contracts);
assert.equal(migrated.P.data.wins,3);
assert.deepEqual(migrated.P.data.stars,[3,0,0,0,0]);
assert.equal(migrated.P.data.xp,result.reward.xp);
assert.equal(migrated.P.data.run,null);
const restored=account(legacyV2);
assert.ok(V.valid(restored.P.data.run));
checkReposition(legacyV2.data.run,restored.P.data.run);
assert.deepEqual(restored.P.data.worn,worn7(legacyV2.data.worn));
assert.deepEqual(restored.P.data.bag,legacyV2.data.bag);
assert.deepEqual(restored.P.data.stars,[1,1,0,0,0]);
assert.equal(restored.P.data.skill,'nova');
const imported=account();
assert.ok(imported.P.importJSON(JSON.stringify(legacyV2),V.valid));
assert.deepEqual(imported.P.data,restored.P.data);
restored.reload();
const king=play(restored,legacyV2.data.run.seed);
assert.equal(king.r.stage,'won');
assert.equal(restored.P.data.shards,100+king.r.collected+king.reward.contracts);
assert.deepEqual(restored.P.data.stars,[1,1,1,0,0]);
assert.equal(restored.P.data.sector,3);
// La migration 0.3 conserve la vague en cours sans créer de cristaux rétroactifs.
// La deuxième salle doit commencer avec la même horde qu’une nouvelle partie.
{
  const old=legacyV3.data.run,user=account(legacyV3),run=user.P.data.run;
  assert.equal(user.P.data.magnet,0);
  assert.ok(V.valid(run));
  assert.deepEqual(run,{...old,loadout:kit7({...old.loadout,magnet:0}),contracts:{mastery:0,ravens:0},crystals:[],collected:0,magnetTime:0});
  const manual=account();
  assert.ok(manual.P.importJSON(JSON.stringify(legacyV3),V.valid));
  assert.deepEqual(manual.P.data,user.P.data);
  user.reload();
  const resumed=user.P.data.run,fresh=V.start(old.seed);
  for(const r of [resumed,fresh]){
    for(let i=0;i<60*90&&!r.travel;i++)V.step(r,pilot(r));
    assert.ok(r.travel&&r.room===2);
    assert.equal(r.earned,20);
    assert.ok(V.valid(r));
  }
  assert.equal(resumed.kills,6);
  assert.equal(fresh.kills,10);
  assert.deepEqual(resumed.queue,fresh.queue);
}
{
  const user=account(legacyV41),d=user.P.data,manual=account();
  assert.ok(V.valid(d.run));
  const migratedRun={...legacyV41.data.run,loadout:kit7(legacyV41.data.run.loadout),contracts:{mastery:0,ravens:0}};
  assert.deepEqual(d,{...legacyV41.data,worn:worn7(legacyV41.data.worn),tower:null,nimbus:false,watch:{times:[0,0,0],full:[0,0,0],wings:false},hunts:Array.from({length:3},()=>Array(11).fill(0)),records:[0,1,2].map(()=>({floor:0,score:0})),hero:0,stars:[1,1,1,0,0],stash:[],companion:'locked',run:migratedRun});
  assert.ok(manual.P.importJSON(JSON.stringify(legacyV41),V.valid));
  assert.deepEqual(manual.P.data,d);
  assert.ok(G.unlocked(d,3));
  assert.equal(G.sector(d,3),false,'Une expédition est en cours');
  assert.ok(G.hero(d,1));
  user.reload();
  const resumed=user.P.data.run;
  assert.deepEqual(resumed,migratedRun,'Changer de héros préserve la partie en cours');
  assert.equal(V.pending(resumed),'power');
  for(let i=0;i<60;i++)V.step(resumed,pilot(resumed));
  assert.equal(resumed.collected,28,'Le cristal cyan a rejoint Néri');
  user.reload();
  const result=play(user,resumed.seed);
  assert.equal(result.r.stage,'won');
  assert.equal(result.reward.fresh,false);
  assert.ok(G.sector(user.P.data,3),'La victoire du Roi donne accès aux Forges sans rejouer la cathédrale');
  assert.equal(G.snapshot(user.P.data).hero,1);
}
// Le nouveau système ne change ni les pièces historiques ni le combat
// en cours. Les premières trouvailles proviennent des prochains adversaires.
{
  const user=account(legacyV50),manual=account();
  const expected={...legacyV50.data,worn:worn7(legacyV50.data.worn),tower:null,nimbus:false,watch:{times:[0,0,0],full:[0,0,0],wings:false},hunts:Array.from({length:3},()=>Array(11).fill(0)),records:[0,1,2].map(()=>({floor:0,score:0})),stars:[...legacyV50.data.stars,0],stash:[],companion:'locked',run:{...legacyV50.data.run,loadout:kit7(legacyV50.data.run.loadout),contracts:{mastery:0,ravens:0}}};
  assert.ok(V.valid(user.P.data.run));
  assert.deepEqual(user.P.data,expected);
  assert.ok(manual.P.importJSON(JSON.stringify(legacyV50),V.valid));
  assert.deepEqual(manual.P.data,expected);
  user.reload();
  const r=user.P.data.run;
  assert.equal(r.guard,1.2);
  assert.equal(r.guardCd,3.6);
  for(let i=0;i<60*90&&!r.ground?.length;i++)V.step(r,pilot(r));
  assert.ok(r.ground?.length&&r.kills<=6);
  assert.equal(r.finds?.length||0,0,'La première chute n’est pas encore dans le sac');
  assert.equal(user.P.data.stash.length,0);
  user.reload();
  const imported=account();
  assert.ok(imported.P.importJSON(user.P.exportJSON(),V.valid));
  assert.deepEqual(imported.P.data,user.P.data);
  const completed=play(imported,r.seed);
  const d=imported.P.data;
  assert.equal(completed.r.stage,'won');
  assert.deepEqual(d.bag,legacyV50.data.bag);
  const o=d.stash[0],slot=Loot.kind(o);
  assert.ok(G.change(d,'equip',o.id));
  assert.equal(d.worn[slot],o.id);
  assert.ok(G.change(d,'forge',o.id));
  assert.ok(G.change(d,'lock',o.id));
  const snap=G.snapshot(d);
  assert.ok(G.valid(snap));
  assert.deepEqual(snap.gear[slot],[o.id,1,o]);
  const run=d.run=V.start(42,d.rank,d.lastTrio,snap);
  imported.reload();
  assert.deepEqual(imported.P.data.run,run);
  assert.ok(V.valid(imported.P.data.run));
}
console.log('Campagne, butin généré, coffres, forge, sorts, reprises et migrations 0.1 à 0.5.0 validés.');
