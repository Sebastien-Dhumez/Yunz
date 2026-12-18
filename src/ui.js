/* Icônes de navigation et panneaux de jeu en français. */
const UI=(()=>{
 const $=s=>document.getElementById(s),data=Profile.data,prefs=data.settings;
 const paths={
 lock:'<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke-width="2.7"/><path d="M12 14v3" stroke="#181328" stroke-width="2.8"/>',
 water:'<path d="M12 2C10 6 4.5 10 4.5 15a7.5 7.5 0 0 0 15 0C19.5 10 14 6 12 2Z" fill="#287ede" stroke="#7eeaff"/><path d="M8 14q-1 3 2 4" stroke="#c3fcff"/>',
 earth:'<path d="M3 16 6 7l7-4 5 4 3 9-6 5H8Z" fill="#985335" stroke="#ffcb8b"/><path d="m6 7 6 3 6-3m-6 3 3 11m-3-11-9 6" stroke="#ffcb8b" stroke-width="1.45"/>',
 wind:'<path d="M2 8h10a3 3 0 1 0-3-3M4 12h14a3 3 0 1 0-2-5M2 16h10a3 3 0 1 1-3 3" stroke="#80efca" stroke-width="2.2"/>',
 lightning:'<path d="M14 2 4 14h7l-2 8 11-13h-8Z" stroke="#ebd6ff" fill="#ae72ff"/>',
 smith:'<path d="M2 9h20l-3 5h-3l1 5h2v2H6v-2h2l1-5H7l-5-4Z" fill="#dc8458" fill-opacity=".4"/><path d="m13 7 3-5 3 2-1 3M5 4l2 2m3-4v3"/>',
 spire:'<path d="M4 22h16M6 22l1-8-2-2v-2h14v2l-2 2 1 8M8 10l4-8 4 8M7 14h10m-7 8v-3a2 2 0 0 1 4 0v3" fill="currentColor" fill-opacity=".12"/><path stroke="#ffe0a2" d="M3 5v3M1.5 6.5h3M21 2v3m-1.5-1.5h3"/>',
 spokes:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><circle cx="12" cy="12" r="3" fill="#ffe696"/>',
 annulus:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="7.5" stroke-width="4" opacity=".32"/>',
 scroll:'<path fill="currentColor" fill-opacity=".12" d="M5 3h14c3 0 3 5 1 5h-3v10q0 3-3 3H5q-3 0-3-5h11q0 5 3 4M5 16V6q0-3 3-3m9 5V6q0-3 2-3M8 8h6m-6 4h4"/>',
 bag:'<path d="M8 6V4q0-2 2-2h4q2 0 2 2v2"/><rect x="3" y="6" width="18" height="15" rx="3" fill="currentColor" fill-opacity=".12"/><path d="M4 10q8 6 16 0M8 18h8"/><path d="m12 10 2 3-2 3-2-3Z" fill="#ffe090"/>',
 compass:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" fill-opacity=".4" d="m18 6-4 8-8 4 4-8Z"/><path fill="currentColor" d="m18 6-4 8-4-4Z"/>',
 skull:'<path d="M7 16Q2 15 3 10q0-8 9-8t9 8q1 5-4 6v5H7ZM10 18v3m4-3v3"/><circle cx="8" cy="11" r="2"/><circle cx="16" cy="11" r="2"/>',
 castle:'<path d="M3 21V8h4v4h2V5l3-3 3 3v7h2V8h4v13h-7v-4a2 2 0 0 0-4 0v4ZM2 8V5m6 3V5m8 3V5m6 3V5"/>',
 map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15"/><path d="M4 13Q8 8 12 12t8-2" stroke-dasharray="1 3"/>',
 fire:'<path fill="#ff7341" d="M12 2c1 6-6 7-5 12q-2-1-2-4c-6 15 18 15 15 2l-3-5-1 5Z"/><path stroke="none" fill="#fff5a4" d="M13 11q-7 9 0 10 5-2 0-10"/>',
 nova:'<path fill="#dfa6fb" d="m12 1 1 7 6-4-3 6 7 2-7 2 4 6-7-4-1 7-2-7-6 4 4-6-7-2 7-2-4-6 6 4Z"/>',
 vortex:'<path d="M13 3Q1 3 3 15q3 10 13 6 9-5 2-13-7-6-10 2-2 6 4 6 4 0 2-4-1-2-3 0"/>',
 shield:'<path d="m12 2 9 4q0 12-9 16Q3 18 3 6Zm0 1v18M6 9h12"/>',
 armor:'<path fill="currentColor" fill-opacity=".26" d="m3 4 5-2q3 7 8 0l5 2 2 5-4 1-2 6 1 5-6 1-6-1 1-5-2-6-4-1Zm4 7 5 4 5-4M7 17l5 2 5-2"/>',
 pendant:'<path d="M4 2q2 8 8 8t8-8"/><path fill="currentColor" fill-opacity=".34" d="m12 8 6 6-6 8-6-8Z"/><path d="m12 12 2 2-2 4-2-4Z"/>',
 shell:'<path fill="#a273dd" stroke="#ffe8be" d="m12 2 7 5-2 13-9 2L5 7Z"/><path d="M12 6v11l-3-5 6-3"/>',

 sound:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M15 8q4 4 0 8M18 5q7 7 0 14"/>',
 mute:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 9 6 6m0-6-6 6"/>',
 gear:'<path d="m10 3 .6-1h3l.6 2 2 .8 2-.8 2 2-.7 2 .8 2 2 .6v3l-2 .6-.8 2 .7 2-2 2-2-.7-2 .8-.6 2h-3l-.6-2-2-.8-2 .7-2-2 .7-2-.8-2-2-.6v-3L4 10l.8-2L4 6l2-2 2 .8L10 4Z"/><circle cx="12" cy="12" r="3.6"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 return:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 book:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14M5 9h4m-4 4h3m7-4h4m-3 4h3"/>',
 gem:'<g stroke="#113852" stroke-width="1"><path fill="#e1b4ff" d="m14 1 6 6-2 9-9 7-5-6 2-10Z"/><path fill="#783dc6" d="m20 7-7 4L9 23l9-7Z"/><path fill="#aa64ec" d="m4 17 9-6-4 12Z"/><path fill="#fffbe0" stroke="none" d="M14 2 8 9l-2 6 1-8Z"/></g>',
 sword:'<path fill="#fff0c8" stroke="#fffbea" d="M8 13 17 3l5-1-1 5-10 10Z"/><path stroke="#ac7245" stroke-width="1.2" d="M11 14 20 4"/><path stroke="#ffcc58" stroke-width="2.3" d="M5 12l7 7M8 16l-5 5m-1-1 2 2"/><circle cx="8.5" cy="15.5" r="1.5" fill="#ff5c3a"/>',
 dash:'<path fill="currentColor" stroke="none" d="M2 9h7L7 3l10 9L5 21l3-7H1l5-3Zm11-6 10 9-12 9 8-9Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 axes:'<path fill="currentColor" stroke="none" d="m10 4 2-2 2 2Zm0 16h4l-2 2ZM4 10v4l-2-2Zm16 0 2 2-2 2Z"/>',
 echo:'<path d="M11 3a9 9 0 1 0 10 10M13 7a5 5 0 1 0 4 6"/><path fill="currentColor" d="m17 2 1.5 4L22 7l-4 1-1 4-1-4-4-1 4-1Z"/>',
 heart:'<path fill="#f36462" d="M12 21 3 12C-2 4 7 0 12 7c5-7 14-3 9 5Z"/><path d="M6 9q0-2 2-2"/>',
 zap:'<path fill="#ffd869" d="M13 2 4 14h7l-1 8 10-13h-8Z"/>',
 astral:'<path fill="#9efcf7" stroke-width="1.25" d="M12 1l2.4 8.5L23 12l-8.6 2.5L12 23l-2.4-8.5L1 12l8.6-2.5Z"/><path stroke-width="1.6" d="m5 5 1.7 1.7M19 5l-1.7 1.7m0 10.6L19 19M5 19l1.7-1.7"/><path stroke="#fff" d="M11 12h2m-1-1v2"/>',
 star:'<path fill="#ffe080" d="M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z"/>',
 crown:'<path fill="#ed9344" d="M3 7l5 5 4-8 4 8 5-5-2 12H5Z"/><path d="M5 16h14"/>'
 };
 const icon=k=>'<svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>';
 document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
 const btn=(act,s,g=false,dis=false)=>'<button class="'+(g?'gold':'minor')+'" data-do="'+act+'" '+(dis?'disabled':'')+'>'+s+'</button>';
 const row=(...s)=>'<div class="row">'+s.join('')+'</div>';
 const p=s=>'<p>'+s+'</p>', hint=s=>'<p class="hint">'+s+'</p>';
 const figures=(a,b)=>'<div class="figures"><i>'+icon('gem')+a+' fragment'+(a===1?'':'s')+'</i><i>'+icon('shell')+b+' rune'+(b===1?'':'s')+'</i></div>';
 const card=(id,img,title,desc,note='')=>'<button class="card" data-do="'+id+'"><i>'+icon(img)+'</i><span><strong>'+title+'</strong>'+desc+(note?'<em>'+note+'</em>':'')+'</span></button>';
 const cards=(list)=>'<div class="cards" style="--cols:'+list.length+'">'+list.join('')+'</div>';
 let timer=0,mode='',back='',prev='';
 function toast(text){
   // Dans le sac, utiliser la ligne d’état pour laisser les actions dégagées.
   const status=$('wardStatus');
   if(status){
     const old=status.textContent;
     status.textContent=text;status.classList.add('confirmed');
     setTimeout(()=>{status.textContent=old;status.classList.remove('confirmed')},2400);
     return
   }
   clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=text;
   timer=setTimeout(()=>$('toast').hidden=true,2400)
 }
 function sound(){
   const p=prefs; $('game').classList.toggle('still',p.reduced);Sound.volume(...(p.muted?[0,0,0]:[p.music,p.effects,p.ambient]));
   $('sound').innerHTML=icon(p.muted?'mute':'sound');$('sound').setAttribute('aria-label',p.muted?'Activer le son':'Couper le son');
   $('battle').classList.toggle('left',p.left);$('game').classList.toggle('big',p.large)
 }
 const nameOf=r=>RPG.heroes[r.loadout.hero??0];
 const clock=time=>Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
 function home(){
   $('battle').hidden=true;$('title').hidden=false;hide();
   Village.enter(data);
   Sound.scene('port',data.wins>0)
 }
 function hide(){mode='';back='';$('veil').hidden=true;$('dialog').innerHTML='';$('title').inert=false;$('battle').inert=false}
 function panel(k,over,title,html,close='',wide=false){
   mode=k;back=close;
   $('title').inert=true;$('battle').inert=true;$('veil').hidden=false;
   const gear=title===null;
   $('dialog').className='sheet '+k+(gear?' wardrobe':wide?' wide':'');
   $('dialog').innerHTML=gear?html:(close?'<button class="close" data-do="back" aria-label="Fermer">'+icon('close')+'</button>':'')+
    '<div class="over">'+over+'</div><h2 id="heading">'+title+'</h2>'+html;
   $('dialog').scrollTop=0
 }
 const listPowers=r=>r.powers.map(n=>Voyage.powers[n][0]).concat(r.relic?['Griffe du spectre']:[]).join(' · ');
 function showDrop(o){
   const b=$('lootBanner');
   b.style.setProperty('--tone',tone(o));
   b.innerHTML=art(o)+'<span><small>'+quality(o)+' · '+count(o.mods.length)+'</small><strong>'+RPG.label(o)+'</strong></span>';
   b.hidden=false;
   $('satchel').style.setProperty('--tone',tone(o));
 }
 function reward(which){
   const r=data.run;
   if(which==='route'){
     panel('route',RPG.sectors[r.loadout.area].name+'  ·  3 / 5','Choisis ta route',cards([
       card('calm','heart',RPG.sectors[r.loadout.area].rooms[2],'Repose-toi auprès des cierges avant de combattre.','+25 PV à l’entrée'),
       card('storm','skull','Autel du sang','Affronte une horde de plus pour obtenir un équipement et la Griffe du spectre.','+15 % de dégâts des Échos ensuite')
     ])+hint(nameOf(r)+'  ·  '+r.hp+' / '+r.maxHP+' PV · Par défaut, la voie du soin.'),'resume',true);return
   }
   const synergy=[[0,4,'Deux Échos à longue portée'],[1,2,'La marque alimente les éclairs'],[2,5,'Regroupe les cibles pour les éclairs'],[5,0,'Attire les cibles sur le double'],[0,1,'Ton double applique aussi la marque']];
   panel('power','Lieu '+(r.room-1)+' libéré  ·  +20 fragments','Choisis un pouvoir',cards(r.cards.map(i=>{
     let [n,desc,ico]=Voyage.powers[i],pair=synergy.find(([a,b])=>(i===a&&r.powers.includes(b))||(i===b&&r.powers.includes(a)));
     if(i===0&&RPG.talents.has(r.loadout.talents,5))desc='Ton second Écho passe de 35 % à 55 % de puissance.';
     return card('p'+i,ico,n,desc,[i===r.cards[0]?'Par défaut':'',pair?'Synergie · '+pair[2]:''].filter(Boolean).join(' · '))
   }))+hint(listPowers(r)?'Actif · '+listPowers(r):'Ce pouvoir reste actif jusqu’au retour au sanctuaire.')+(r.reroll?row(btn('again','Relancer les cartes · 1')):''),'resume',true)
 }
 function result(r,prize){
   const win=r.stage==='won',dur=Math.floor(r.time),{area,xp,extra,loot,level,prev,fresh}=prize,s=RPG.sectors[area];
   const gained=[...prize.finds,...loot].map(id=>RPG.find(data,id)).filter(Boolean);
   panel('result',s.name+' · '+Math.floor(dur/60)+' min '+String(dur%60).padStart(2,'0')+' s',win?(area===RPG.sectors.length-1?'Vesper libérée':'Gardien vaincu'):'Retour au sanctuaire',
    '<div class="figures"><i>'+icon('gem')+' +'+(Shards.total(r)+prize.contracts+extra)+' fragments</i><i>'+icon('sword')+r.kills+' vaincus</i><i>+'+xp+' XP</i></div>'+
    hint('Contrats · '+Contracts.count(r)+' / 3 · +'+prize.contracts+' fragments inclus')+
    (prize.familiar?'<div class="familiar"><canvas id="newPet" width="56" height="56" aria-hidden="true"></canvas><div><strong>Corvin débloqué !</strong><div>Il t’accompagnera dès ta prochaine expédition.</div></div></div>':'')+
    (prize.collected?hint('Dont '+prize.collected+(prize.collected===1?' fragment issu des cristaux':' fragments issus des cristaux')):'')+
    (level>prev?'<h3>'+nameOf(r)+' atteint le niveau '+level+'</h3>':'')+
    (RPG.talents.budget(level)>RPG.talents.budget(prev)?row(btn('talents',icon('astral')+' Attribuer mes points de talent')):'')+
    (win?p('<em>'+s.end+'</em>'):hint('Tu conserves ton expérience et le butin ramassé. Après la troisième frappe, esquive pour faire apparaître ton double.'))+
    (r.ground?.length?hint(r.ground.length+(r.ground.length===1?' pièce laissée sur la carte':' pièces laissées sur la carte')):'')+
    (gained.length?'<div class="received">'+pieceList(gained,'item',data.worn)+'</div>'+hint('Touche une pièce pour la comparer ou la gérer.'):'')+
    (prize.treasure?hint('Coffres ouverts · '+World.count(r)+' / 6 · +'+prize.treasure+' fragments inclus'):'')+
    (extra>prize.scrap?hint('Dont '+(extra-prize.scrap)+' fragments en remplacement des pièces de collection déjà obtenues.'):'')+
    (prize.scrap?hint('Sac plein · +'+prize.scrap+' fragments issus du surplus recyclé.'):'')+
    (fresh&&area+1<RPG.sectors.length?p('Nouvelle destination · '+RPG.sectors[area+1].name):'')+
    row(btn('port','Sanctuaire'),btn('map','Campagne'),btn('new',fresh&&area+1<RPG.sectors.length?'Poursuivre':'Rejouer',true))+
    (Profile.available?'':hint('Sauvegarde locale indisponible. Exporte ta partie dans les réglages.')));
   if(prize.familiar)Raven.draw($('newPet').getContext('2d'),28,28,.2,{pet:true})
 }
 function map(){
   const i=data.sector,site=RPG.sectors[i];
   panel('campaign','Royaume de Vesper','Campagne','<div class="places">'+RPG.sectors.map((a,j)=>{
     let open=RPG.unlocked(data,j);
     return '<button class="place '+(i===j?'chosen':'')+'" data-do="area'+j+'" '+(!open||data.run?'disabled':'')+'><canvas width="222" height="102" id="boss'+j+'" aria-hidden="true"></canvas><span><small>'+['I','II','III','IV','V'][j]+' · '+(open?(data.stars[j]?'Vaincu × '+data.stars[j]:'Accessible'):'Verrouillé')+'</small><strong>'+a.name+'</strong><em>'+a.boss+'</em></span></button>'
   }).join('')+'</div>'+elements.affinities(i,true)+p(site.lore)+hint(data.run?'Termine ton expédition pour changer de secteur.':'Vaincs le gardien de chaque secteur pour ouvrir le suivant.')+
    row(btn('port','Sanctuaire'),btn('observatory','Duel d’entraînement'),btn('play',data.run?'Reprendre':'Entrer en jeu',true)),'home',true);
   for(let j=0;j<RPG.sectors.length;j++){
     let canvas=$('boss'+j),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
     const backdrop=document.createElement('canvas');backdrop.width=480;backdrop.height=270;
     if(j===4)backdrop.getContext('2d').drawImage(observatory(),0,0);
     else Scenery.draw(backdrop.getContext('2d'),[1,3,5,5][j],'calm',23,2,1,j);
     ctx.drawImage(backdrop,0,0,480,222,0,0,222,102);ctx.fillStyle='#180b1e6e';ctx.fillRect(0,0,222,102);
     ctx.scale(1.13,1.13);Sprites.enemy(ctx,98,86,j+.4,{type:'boss',sector:j,phase:j>=2?2:1,dir:1.55,state:'walk',progress:.4})
   }
 }
 const nextRun=()=>data.run?hint('Effet à la prochaine expédition.'):'';
 function port(){
   const b=Profile.boat(),co=[20,30,50,100][data.rank],desc=['+10 PV au départ','+2 dégâts sur la première frappe','Une relance de pouvoirs par expédition','Débloque le sort Nova funèbre'][data.rank];
   const s=RPG.snapshot(data),stats=RPG.stats(s),progress=RPG.progression(data.xp);
   panel('port','Sanctuaire de Vesper',RPG.heroes[data.hero]+' · Niveau '+s.level,
    '<div class="xp"><div style="width:'+(progress.next?progress.current/progress.next*100:100)+'%"></div><span>'+(progress.next?progress.current+' / '+progress.next+' XP':'Niveau maximum')+'</span></div>'+
    figures(data.shards,data.shells)+
    '<div class="armory"><button class="loadout" data-do="heroes"><canvas width="60" height="54" id="model"></canvas><span><strong>Héros</strong><small>'+RPG.heroes[data.hero]+'</small></span></button>'+
    '<button class="loadout" data-do="bag"><i class="sigil">'+icon('armor')+'</i><span><strong>Équipement</strong><small>'+(100+(data.rank?10:0)+stats.hp)+' PV · '+(data.hero===2?'Tir':'Lame')+' '+stats.attack+' %</small></span></button>'+
    '<button class="loadout" data-do="spells"><i class="sigil">'+icon(data.skill==='nova'?'nova':'fire')+'</i><span><strong>Sort actif</strong><small>'+(data.skill==='nova'?'Nova funèbre':'Brasier')+'</small></span></button>'+
    '<button class="loadout" data-do="magnet"><i class="sigil">'+icon('gem')+'</i><span><strong>Aimant d’âme</strong><small>Rayon '+Shards.radii[data.magnet]/10+' m</small></span></button></div>'+
    '<div class="elAccess"><button data-do="smithy" class="smithEntry">'+icon('smith')+'<strong>Forge</strong><span>'+(data.stash.length?'Retoucher un effet':'Essai gratuit')+'</span></button>'+
    '<button data-do="elements" class="smithEntry">'+icon('lightning')+'<strong>Éléments</strong><span>Dégâts et résistances</span></button>'+
    '<button data-do="runes" class="smithEntry">'+icon('nova')+'<strong>Effets</strong><span>Essai gratuit</span></button></div>'+
    '<div class="workshop"><div class="block"><h3>Autel · Rang '+data.rank+'</h3>'+
    (desc?p(desc)+row(btn('upgrade','Rang '+(data.rank+1)+' · '+co+' fragments',true,data.shards<co)):p('Les quatre bénédictions sont actives. Change de sort avant le combat.'))+'</div>'+
    '<div class="block"><h3>Reliquaire</h3>'+
    (b.unlocked?p(b.shards+' / 12 fragments · '+b.shells+' / 2 runes')+hint(b.next?'Prochain gain après '+Math.ceil(b.next/60)+' min d’absence.':'Ton reliquaire est plein.')+
     row(btn('collect','Récupérer',false,!b.shards&&!b.shells)):hint('Libère le premier lieu pour débloquer la récolte hors ligne.'))+
     row(btn('dye',data.unlockedBlue?'Écharpe '+(data.blue?'rouge':'bleue'):'Écharpe bleue · 2 runes',false,!data.unlockedBlue&&data.shells<2))+'</div></div>'+
     nextRun()+row(btn('map','Campagne'),btn('play',data.run?'Reprendre':'Jouer',true),btn('settings','Réglages')),'home',true);
   Sprites.hero($('model').getContext('2d'),27,48,.25,{hero:data.hero,gear:s.gear,dir:1.37,blue:data.blue,blade:stats.blade,attack:-1})
 }
 // L’entraînement conserve sa propre simulation, distincte du profil.
 const heroTitle=['Duelliste','Sentinelle','Mage des astres'];
 const heroNote=['Corps à corps · Écho spectral','Corps à corps · Garde','À distance · Tir triple'];
 const guides=[
   'Esquive juste avant l’impact. Le double de Néri répète alors sa frappe à pleine puissance.',
   'L’Écho d’Orin bloque un coup pendant 1,2 s. Sa garde se recharge en 3,6 s et son double inflige 15 % de dégâts de moins.',
   'Lyra tire jusqu’à 17 m. Après le troisième tir, esquive pour que ton Écho relance les trois étoiles.'
 ];
 function heroCards(duel){
   return '<div class="roster">'+RPG.heroes.map((name,i)=>{
     const active=i===data.hero,cmd=duel?'trial':'hero';
     return '<button class="fighter" data-do="'+cmd+i+'" '+(duel?'aria-label="Combattre avec '+name+'"':'aria-pressed="'+active+'"')+'>'+
       '<canvas id="figure'+i+'" width="196" height="104" aria-hidden="true"></canvas>'+
       '<span><strong>'+name+'</strong><em>'+heroTitle[i]+'</em>'+
       '<small>'+heroNote[i]+'</small></span>'+
       '<b>'+(duel?'Combattre':active?'◆ Héros actif':'Choisir')+'</b></button>'
   }).join('')+'</div>'
 }
 function drawHeroes(duel){
   const gear=duel==='tower'?Tower.kit(1,0).gear:duel?[0,1,2].map(n=>[3*duelArea+n,1]):RPG.snapshot(data).gear;
   const blade=duel==='tower'?RPG.items[12][2]:duel?RPG.items[duelArea===4?12:9][2]:RPG.stats(RPG.snapshot(data)).blade;
   for(let i=0;i<RPG.heroes.length;i++){
     const c=$('figure'+i).getContext('2d'),glow=c.createRadialGradient(98,66,2,98,59,105);
     glow.addColorStop(0,['#e16249','#36a7a5','#c188f5'][i]);glow.addColorStop(.55,['#5f233b','#184158','#483185'][i]);glow.addColorStop(1,'#140c1d');
     c.fillStyle=glow;c.fillRect(0,0,196,104);
     c.strokeStyle=i?'#b4fcff6e':'#ffce8080';c.lineWidth=1;
     for(let r of [39,43]){c.beginPath();c.arc(98,54,r,0,Math.PI*2);c.stroke()}
     c.fillStyle=i?'#95ebff':'#ffce91';
     for(let j=1;j<=22;j++){
       const x=5+(j*79%184),y=8+j*41%84;
       if(Math.abs(x-98)<32)continue;
       c.fillRect(x,y,2,2);
       if(j%3===0){c.fillRect(x-2,y,6,1);c.fillRect(x,y-2,1,6)}
     }
     c.fillStyle='#16091799';c.beginPath();c.ellipse(98,90,35,6,0,0,2*Math.PI);c.fill();
     c.imageSmoothingEnabled=false;c.save();c.scale(2,2);
     Sprites.hero(c,49,45,.21,{hero:i,gear,dir:1.55,blade,blue:data.blue,guard:i===1?1:0,attack:-1});
     c.restore()
   }
 }
 function heroes(returnTo='home'){
   panel('heroes','Sanctuaire de Vesper','Choisis ton héros',
     heroCards(false)+
     '<button class="heroTalentLink" data-do="talents">'+icon('astral')+'<span>Talents de '+RPG.heroes[data.hero]+'</span><b>'+RPG.talents.spent(RPG.talents.mask(data,data.hero))+' / '+RPG.talents.budget(RPG.progression(data.xp).level)+'</b></button>'+
     p(guides[data.hero])+
     hint(data.run?'Expédition en cours avec '+nameOf(data.run)+'. Ton choix s’appliquera au prochain départ.':'Niveau, équipement et fragments partagés entre les héros.')+
     row(btn(data.hero===2?'discoverLyra':'duel',data.hero===2?'Découvrir Lyra':'Duel d’entraînement'),btn('play',data.run?'Reprendre':'Jouer',true)),returnTo,true);
   drawHeroes(false)
 }
 // Petite scène du grimoire. Les mêmes sprites et les mêmes étoiles qu’en
 // combat sont dessinés dans un décor isolé, sans avancer le temps de jeu.
 let previewBg=null,previewStart=0;
 function lyra(from='home'){
   const ongoing=!!data.run,continuing=data.run?.loadout?.hero===2;
   panel('lyra','Mage des astres','Lyra',
     '<div class="starShow"><canvas width="308" height="152" id="starPreview" role="img" aria-label="Lyra lance une salve sur trois sentinelles"></canvas></div>'+
     '<div class="starNotes"><div>'+icon('astral')+'<span><strong>Tir astral · 17 m</strong>Maintiens le bouton turquoise ou J. '+(prefs.aim?'Lyra vise même quand tu recules.':'Dirige tes tirs avec le stick ou les flèches.')+'</span></div>'+
     '<div>'+icon('star')+'<span><strong>Salve d’étoiles</strong>Au troisième tir, trois étoiles partent à la fois. Chacune peut toucher un ennemi différent.</span></div>'+
     '<div>'+icon('echo')+'<span><strong>Écho stellaire</strong>Esquive juste après la salve pour que ton double la répète.</span></div></div>'+
     hint(ongoing&&!continuing?'Ton expédition avec '+nameOf(data.run)+' reste intacte. Le choix du héros vaut pour le prochain départ.':'Le duel d’entraînement ne modifie pas ta campagne.')+
     row(btn('trial2','Essayer en duel'),btn(continuing?'play':'useLyra',continuing?'Reprendre':ongoing?'Choisir Lyra':'Jouer avec Lyra',true)),from,true);
   if(!previewBg){
     const scene=document.createElement('canvas');scene.width=480;scene.height=270;
     Scenery.draw(scene.getContext('2d'),3,'calm',437,1.3,1,1);
     previewBg=document.createElement('canvas');previewBg.width=308;previewBg.height=152;
     const c=previewBg.getContext('2d');c.imageSmoothingEnabled=false;
     c.drawImage(scene,48,39,384,190,0,0,308,152);
     const shade=c.createLinearGradient(0,0,0,152);
     shade.addColorStop(0,'#1b0c39aa');shade.addColorStop(.55,'#1b083763');shade.addColorStop(1,'#0e051ea0');
     c.fillStyle=shade;c.fillRect(0,0,308,152);
   }
   previewStart=performance.now()/1000;
   animateLyra(previewStart)
 }
 function animateLyra(now){
   if(mode!=='lyra')return;
   const c=$('starPreview').getContext('2d'),reduced=prefs.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   const t=reduced?1.52:((now-previewStart)+1.52)%3.1;
   c.imageSmoothingEnabled=false;c.drawImage(previewBg,0,0);
   const party=[[222,92],[259,51],[262,132]],combo=t<.55?1:t<1.10?2:3;
   const elapsed=t-(combo-1)*.55,attack=elapsed<.5?elapsed/.5:-1;
   const glow=c.createRadialGradient(64,73,3,64,73,58);
   glow.addColorStop(0,'#76ffe6c9');glow.addColorStop(.5,'#7541e070');glow.addColorStop(1,'#5e3ced00');
   c.fillStyle=glow;c.fillRect(4,13,120,120);
   const shadow=(x,y,n)=>{c.fillStyle='#100c24a1';c.beginPath();c.ellipse(x,y,n,n*.26,0,0,2*Math.PI);c.fill()};
   shadow(65,111,30);
   c.save();c.translate(65,111);c.scale(2,2);
   Sprites.hero(c,0,0,t,{hero:2,gear:RPG.snapshot(data).gear,dir:attack<0?1.47:0,combo,attack,blue:data.blue,blade:RPG.stats(RPG.snapshot(data)).blade});c.restore();
   for(const [j,[x,y]] of party.entries()){
     const dir=Math.atan2(y-93,x-94),travel=Math.hypot(y-93,x-94)-10;
     const d=(elapsed-.14)*340,active=!j||combo===3;
     shadow(x,y,15);
     const hit=active&&d>=travel&&d<travel+34;
     c.save();c.translate(x,y);c.scale(1.3,1.3);
     Sprites.enemy(c,0,0,t+j*.3,{type:'crab',sector:1,dir:Math.PI,state:'walk',hit});c.restore();
     if(!active||d<0||d>=travel)continue;
     View.comet(c,{kind:'hit',x:94+d*Math.cos(dir),y:93+d*Math.sin(dir),ox:94,oy:93,dir,combo,wing:j>0},t,'#fff0aa')
   }
 }
 // Les décors de l’Observatoire sont extraits de la cinquième place. Une
 // vignette reste en mémoire pour éviter de redessiner le secteur en boucle.
 let dome=null,duelArea=3,duelStart=0,rivalBg=null;
 function observatory(){
   if(dome)return dome;
   const r={loadout:{area:4},room:5,phase:1,seed:39,route:'calm',found:0};
   Object.assign(r,World.goal(r));
   const cam={x:r.x-240,y:r.y-259,w:480,h:224};
   dome=document.createElement('canvas');dome.width=cam.w;dome.height=cam.h;
   const c=dome.getContext('2d');c.save();c.translate(-cam.x,-cam.y);
   Terrain.draw(c,r,cam);Monuments.draw(c,r,cam,2);c.restore();
   return dome
 }
 function duel(returnTo='home',area=3){
   duelArea=area;duelStart=performance.now()/1000;
   const astral=area===4,boss=RPG.sectors[area];
   const notes=astral?[
     ['spokes','Rayons','Passe entre les rayons rouges.'],
     ['annulus','Anneau','Vise le centre ou sors du cercle.']
   ]:[
     ['shield','Chaînes','Évite les bandes brûlantes.'],
     ['echo','Écho','Frappe puis esquive pour te dédoubler.']
   ];
   panel('duel','Duel d’entraînement',boss.boss,
     '<div class="rivals">'+[3,4].map(i=>'<button data-do="rival'+i+'" aria-pressed="'+(i===area)+'">'+
       icon(i===4?'astral':'fire')+(i===4?'Observatoire':'Forges')+'</button>').join('')+'</div>'+
     '<div class="showdown"><canvas id="rival" width="320" height="148" aria-hidden="true"></canvas>'+
       '<div class="battlePlan">'+notes.map(([sym,name,desc])=>'<div>'+icon(sym)+'<span><b>'+name+'</b>'+desc+'</span></div>').join('')+'</div></div>'+
     '<h3>Choisis ton héros</h3>'+heroCards(true)+
     hint('Niveau 10 · Équipement prêté · Aucun gain'+(data.run?'<br> Ton expédition en cours est préservée.':'')),returnTo,true);
   $('dialog').classList.toggle('celestial',astral);
   drawHeroes(true);
   rivalBg=document.createElement('canvas');rivalBg.width=320;rivalBg.height=148;
   const c=rivalBg.getContext('2d');c.imageSmoothingEnabled=false;
   if(astral)c.drawImage(observatory(),0,0,320,148);
   else{
     const bg=document.createElement('canvas');bg.width=480;bg.height=270;
     Scenery.draw(bg.getContext('2d'),5,'calm',27,2,2,3);
     c.drawImage(bg,0,0,480,222,0,0,320,148)
   }
   const shade=c.createRadialGradient(160,77,5,160,77,194);
   shade.addColorStop(0,'#12081dbb');shade.addColorStop(.61,'#100d2340');shade.addColorStop(1,'#0e061cd9');
   c.fillStyle=shade;c.fillRect(0,0,320,148);
   c.fillStyle='#0c05289d';c.beginPath();c.ellipse(160,132,46,8,0,0,Math.PI*2);c.fill();
   animateDuel(duelStart)
 }
 function animateDuel(t){
   const c=$('rival').getContext('2d'),time=Math.max(0,t-duelStart);
   c.imageSmoothingEnabled=false;c.drawImage(rivalBg,0,0);
   const sky=duelArea===4;
   if(!prefs.low)for(let i=0;i<30;i++){
     const x=6+(i*113)%308,y=140-((time*12+i*37)%140);
     c.globalAlpha=.5+.46*Math.sin(i+time*2.7);
     c.fillStyle=sky?'#89fff9':'#ffb053';c.fillRect(x,y,2,2);
     if(i%4===0){c.fillRect(x-2,y,6,1);c.fillRect(x,y-2,1,6)}
   }
   c.globalAlpha=1;
   c.save();c.translate(160,132);c.scale(1.48,1.48);
   Sprites.enemy(c,0,0,time,{type:'boss',sector:duelArea,phase:2,dir:1.55,state:'walk'});
   c.restore()
 }
 function duelResult(r){
   const win=r.stage==='won',left=r.enemies[0]?.hp??0,sky=r.loadout.area===4;
   const title=win?(sky?'Tisseuse vaincue':'Colosse vaincu'):'Fin du duel';
   const message=win?(sky?'Les fils d’or se brisent.':'Le Colosse s’effondre.')+' Il te reste '+r.hp+' PV.':
     'Il restait '+left+' PV '+(sky?'à la Tisseuse. Quand l’anneau apparaît, rapproche-toi pour attaquer.':'au Colosse. Esquive entre les chaînes puis attaque dans son dos.');
   panel('result','Duel d’entraînement · '+nameOf(r),title,
     '<div class="figures"><i>'+icon('sword')+clock(r.time)+'</i><i>'+icon('echo')+'Esquives parfaites · '+r.perfects+'</i></div>'+
     p(message)+hint('Aucune récompense en entraînement. Ta campagne reste intacte.')+
     row(btn('trial'+r.loadout.hero,'Rejouer',true),btn('duel','Changer de héros'),btn('home','Accueil')),'home')
 }
 function magnet(){
   const rank=data.magnet,cost=Shards.costs[rank],m=Shards.radii[rank]/10;
   const levels=Shards.radii.map((d,i)=>'<span class="'+(i===rank?'current':i<rank?'unlocked':'')+'"'+(i===rank?' aria-current="step"':'')+'>'+d/10+' m</span>').join('');
   panel('magnet','Sanctuaire de Vesper','Aimant d’âme',
     '<canvas id="orbit" width="262" height="70" aria-hidden="true"></canvas>'+
     '<div class="ranges">'+levels+'</div>'+
     p(RPG.heroes[data.hero]+' attire les cristaux et les équipements à <b>'+m+' m</b>. Brasier et Nova doublent la portée à <b>'+2*m+' m</b> pendant 1,5 s.')+
     '<div class="values"><span>Violet · 1 fragment</span><span>Cyan · 3 fragments</span></div>'+
     (cost?row(btn('attune'+rank,'Passer à '+Shards.radii[rank+1]/10+' m · '+cost+' fragments',true,data.shards<cost)):p('Portée maximale atteinte'))+
     hint('Réserve · '+data.shards+' fragment'+(data.shards===1?'':'s')+(cost&&cost>data.shards?' · Il en manque '+(cost-data.shards):''))+
     nextRun()+row(btn('port','Sanctuaire'),btn('play',data.run?'Reprendre':'Jouer',true)),'port');
   const c=$('orbit').getContext('2d');c.imageSmoothingEnabled=false;
   for(let i=3;i>=0;i--){
     const width=24+Shards.radii[i]*.42;
     c.beginPath();c.ellipse(131,44,width,8+width*.13,0,0,2*Math.PI);
     c.strokeStyle=i===rank?'#f4baff':i<rank?'#916394':'#573452';c.stroke();
     if(i===rank){c.fillStyle='#be5ce72c';c.fill()}
   }
   for(const [x,y,rare] of [[27,29,0],[61,49,1],[91,20,0],[171,37,0],[201,15,1],[234,48,0]]){
     c.drawImage(View.stone(rare),x-17,y-17)
   }
   Sprites.hero(c,131,45,.28,{hero:data.hero,gear:RPG.snapshot(data).gear,dir:1.55,blue:data.blue,blade:RPG.stats(RPG.snapshot(data)).blade,attack:-1})
 }
 // Les pièces de collection gardent leurs propriétés historiques. Une même
 // apparence de butin peut en revanche correspondre à plusieurs tirages.
 const tone=o=>RPG.generated(o)?Loot.colors[o.tier]:RPG.items[o.id][2];
 const quality=o=>RPG.generated(o)?Loot.tiers[o.tier]:o.id<3?'Départ':'Collection';
 const art=o=>'<i class="jewel" style="--tone:'+tone(o)+'">'+ItemArt.icon(o)+'</i>';
 const count=n=>n+' effet'+(n>1?'s':'');
 function piece(o,action,worn=false){
   const suffix=RPG.generated(o)?' · '+count(o.mods.length):'';
   return '<button class="relic'+(worn?' dressed':'')+'" style="--tone:'+tone(o)+'" data-do="'+action+o.id+'">'+art(o)+
    '<span><strong>'+RPG.label(o)+'</strong><small>'+quality(o)+suffix+'</small>'+
    (worn||o.locked?'<small class="status">'+[worn?'Équipé':'',o.locked?'Protégé':''].filter(Boolean).join(' · ')+'</small>':'')+
    '</span></button>'
 }
 const pieceList=(list,action,worn)=>'<div class="relics">'+list.map(o=>piece(o,action,worn.includes(o.id))).join('')+'</div>';
 function properties(o,caption,hero){
   if(!o||o.id<0)return '';
   const mods=RPG.generated(o)?o.mods.map(([k,v])=>elements.mod(k,v,hero)):
     [hero===2&&RPG.lyraTraits[o.id]||RPG.items[o.id][1]];
   return '<section class="traits" style="--tone:'+tone(o)+'"><div>'+art(o)+'<div><small>'+caption+'</small><strong>'+RPG.label(o)+'</strong>'+
     '<em>'+quality(o)+(o.mods?' · '+count(o.mods.length):'')+'</em></div></div>'+
     '<ul>'+mods.map(m=>'<li>'+m+'</li>').join('')+(o.level?'<li class="forged">Forge · '+RPG.upgradeText(o,o.level,hero)+'</li>':'')+'</ul></section>'
 }
 const runes=createRuneUI({$,data,panel,icon,btn,row});
 const elements=ElementUI({$,data,panel,icon,btn,row});
 const armory=Armory({$,data,panel,icon,btn,hint,row,art,tone,quality,properties,mode:()=>mode});
 let oddsBack='home';
 function recycle(id){
   const o=RPG.find(data,id);if(!o)return;
   panel('recycle','Forge','Recycler la pièce ?',p('Tu perdras cet objet (« '+RPG.label(o)+' ») et récupéreras '+RPG.salvage(o)+' fragments.')+row(btn('item'+id,'Conserver',true),btn('salvage'+id,'Recycler')),'item'+id)
 }
 function bulk(){
   const list=RPG.recycleList(data);
   panel('bulk','Sanctuaire · Tri du sac','Recycler les pièces faibles ?',
     p('Cette action retire les pièces de butin normales et magiques, sauf celles portées, protégées ou renforcées.')+
     pieceList(list,'item',[])+row(btn('bag','Conserver'),btn('melt','Recycler '+list.length+' pièces · +'+list.reduce((v,o)=>v+RPG.salvage(o),0)+' fragments',true,!list.length)),'bag',true)
 }
 // Tirages réels choisis pour comparer la progression des dégâts de lame.
 // Ces exemples ne passent ni par le profil ni par le moteur de l’expédition.
 function odds(tier=2,from){
   if(from)oddsBack=from;
   const demo=Loot.sample(tier);
   const odds=Loot.odds(tier);
   const tabs=Loot.tiers.map((t,i)=>'<button aria-pressed="'+(i===tier)+'" style="--tone:'+Loot.colors[i]+'" data-do="tier'+i+'"><strong>'+t+'</strong><small>'+count(i+1)+'</small></button>').join('');
   panel('odds','Grimoire de Vesper','Rareté du butin',
     '<div class="grades">'+tabs+'</div><div class="oddsBody">'+properties(demo,'Exemple de tirage',oddsBack==='finds'?data.run?.loadout?.hero:data.hero)+
     '<div class="probability"><h3>Chance par pièce</h3>'+['Monstre','Chevalier noir','Gardien'].map((s,i)=>'<div>'+s+'<b>'+odds[i]+' %</b></div>').join('')+'</div></div>'+
     hint('Approche-toi du faisceau coloré pour attirer la pièce. Elle rejoint ton sac quand elle te touche.')+
     hint('Un monstre lâche une pièce dans 5 % des cas, un chevalier noir dans 15 % des cas. La première tombe au plus tard à la sixième élimination. Chaque gardien laisse une pièce rare ou supérieure.')+
     row(btn('back',oddsBack==='home'?'Accueil':'Retour'),...(oddsBack==='home'?[btn('play',data.run?'Reprendre':'Jouer',true)]:[])),oddsBack,true)
 }
 function spells(){
   panel('spells','Sanctuaire','Sort actif',cards([
     card('burst','fire','Brasier','Inflige 36 dégâts dans un cône et repousse les monstres. Recharge de 6 s.',data.skill==='burst'?'Équipé':'Choisir'),
     card('nova','nova','Nova funèbre','Inflige 46 dégâts dans toutes les directions. Recharge de 7 s.',data.rank<4?'Autel de rang 4 requis':data.skill==='nova'?'Équipé':'Choisir')
   ])+hint('Les deux sorts doublent la portée de l’aimant pendant 1,5 s.')+nextRun()+row(btn('port','Sanctuaire'),btn('play',data.run?'Reprendre':'Jouer',true)),'port',true);
   if(data.rank<4)$('dialog').querySelector('[data-do="nova"]').disabled=true
 }
 function contracts(from='home'){
   const r=data.run||Contracts.begin({loadout:{hero:data.hero},found:0});
   const n=Contracts.count(r),locked=data.companion==='locked',on=data.companion==='on';
   const quest=Contracts.list(r).map(({name,desc,value,goal,bonus},i)=>{
     const done=value>=goal,guideTo=r.travel&&!done&&(i===1?'trackChest':i===2&&Contracts.anchor(r)?'trackBird':'');
     const bars=Array.from({length:goal},(_,j)=>'<i class="'+(j<value?'lit':'')+'"></i>').join('');
     const target=guideTo&&(i===1?World.chests(r)[Contracts.nearestChest(r)]:Contracts.anchor(r));
     const action=target?'<button data-do="'+guideTo+'">'+icon('compass')+(i===1?'Rejoindre le coffre':'Rejoindre le corbeau')+'<span>· '+Math.ceil(Voyage.dist(r,target)/10)+'&nbsp;m</span></button>':'';
     return '<section class="quest'+(done?' fulfilled':'')+'">'+
       '<canvas id="quest'+i+'" width="56" height="56" aria-hidden="true"></canvas>'+
       '<div class="qHead"><strong>'+name+'</strong><span>+'+bonus+icon('gem')+'</span></div>'+
       '<div class="qText">'+desc+'</div><div class="qBar">'+bars+'<b>'+(done?'✓ ': '')+value+' / '+goal+'</b></div>'+action+'</section>'
   }).join('');
   const pet=locked?(n===3?'Il te rejoindra à la fin de cette expédition.':'Accomplis les 3 contrats en une expédition pour débloquer ce familier.'):'Familier décoratif · '+(on?'Il vole à tes côtés.':'Il reste au sanctuaire.');
   const info=r.travel&&n<3?'Le stick interrompt le guidage.':'Les primes sont versées même en cas de défaite.';
   panel('contracts',data.run?'Expédition en cours':'Prochaine expédition','Contrats de Vesper',
     '<div class="qSummary"><span>'+n+' / 3 contrats</span><span>'+icon('gem')+Contracts.reward(r)+' / 30 fragments</span></div>'+
     '<div class="questList">'+quest+'</div>'+
     '<div class="familiar"><canvas id="corvin" width="56" height="56" aria-hidden="true"></canvas><div><strong>Corvin'+(locked&&n===3?' · Débloqué !':'')+'</strong><div>'+pet+'</div></div>'+
     (locked?'':'<button class="minor" data-do="companion">'+(on?'Masquer':'Afficher')+'</button>')+'</div>'+
     hint(info)+row(btn(from==='home'?'play':'resume',data.run?'Reprendre':'Jouer',true)),from,true);
   const hero=$('quest0').getContext('2d'),chest=$('quest1').getContext('2d');
   Sprites.hero(hero,26,47,.3,{hero:r.loadout.hero??0,gear:r.loadout.gear,blue:data.blue,blade:r.stats?.blade||RPG.stats(RPG.snapshot(data)).blade,dir:1.55,attack:-1});
   chest.scale(1.5,1.5);View.drawChest(chest,19,29,false,0);
   animateContracts(0)
 }
 function animateContracts(t){
   for(const id of ['quest2','corvin']){
     const c=$(id).getContext('2d');
     c.clearRect(0,0,56,56);
     Raven.draw(c,28,29,t+(id==='corvin'?.17:0),{pet:id==='corvin',low:prefs.low,reduced:prefs.reduced,scale:1.14})
   }
 }
 function atlas(fromPause=false,r=data.run){
   const where=Voyage.name(r),s=RPG.sectors[r.loadout.area];
   const raven=Contracts.anchor(r);
   const chestHint=r.travel?(raven?'Touche le corbeau ou un coffre pour le rejoindre.':'Touche un coffre pour y aller. Déplace le stick pour reprendre la main.'):'Élimine les hordes pour ouvrir la route du prochain lieu.';
   const ground=(r.ground||[]).filter(Loot.waiting).sort((a,b)=>Voyage.dist(r,a)-Voyage.dist(r,b));
   const trail=ground.map(q=>{
     const o=q.item,walk=Loot.target(r,o.id);
     const label='<span>✦ '+Loot.tiers[o.tier]+' · '+RPG.label(o)+'</span><b>'+Math.ceil(Voyage.dist(q,r)/10)+' m</b>';
     return walk?'<button data-do="seek'+o.id+'" style="--tone:'+tone(o)+'">'+label+icon('compass')+'</button>':
       '<div style="--tone:'+tone(o)+'">'+label+'</div>'
   }).join('');
   panel('atlas','Étape '+r.room+' / 5',s.name,
      '<div class="atlasview"><canvas id="bigAtlas" width="960" height="540" aria-label="Carte du secteur et position du héros"></canvas></div>'+
      '<div class="legend"><span>◆ '+nameOf(r)+'</span><span>◆ '+where+'</span><span>Coffres '+World.count(r)+' / 6</span></div>'+
      hint(r.completed?'Rejoins le butin du gardien pour achever ton expédition.':!r.travel&&r.room===5?'Vaincs le gardien pour achever ton expédition.':chestHint)+
      row(btn('resume','Reprendre',!r.travel),...(r.travel?[btn('walk','Rejoindre le lieu',true)]:[]))+
      (trail?'<h3>Équipement au sol</h3>'+hint(r.travel?'Touche une pièce pour marcher jusqu’à elle.':'Approche-toi des étoiles de couleur pour récupérer les pièces.')+'<div class="trailLoot">'+trail+'</div>':''),
      fromPause?'pause-panel':'resume',true);
   Atlas.draw($('bigAtlas'),r,false,View.cam);
   if(r.travel)[...World.chests(r),...(raven?[raven]:[])].forEach(({x,y},i)=>{
     if(r.found&(1<<i))return;
     const b=document.createElement('button');b.dataset.do=i===6?'trackBird':'treasure'+i;b.className='pin';
     b.style.left=(x/World.W*100)+'%';b.style.top=(y/World.H*100)+'%';b.setAttribute('aria-label',i===6?'Rejoindre le corbeau doré':'Rejoindre le coffre '+(i+1));
     $('bigAtlas').parentNode.appendChild(b)
   })
 }
 function depart(item){
   panel('depart','Gardien vaincu','Laisser cette pièce ?',
     properties(item,'Au sol',data.run?.loadout?.hero)+hint('Ta victoire et les objets de ton sac seront conservés. Les pièces encore au sol seront perdues.')+
     row(btn('resume','Retour au butin',true),btn('conclude','Terminer sans ramasser')),'resume')
 }
 function pause(r=data.run){
   if(r.tower){tower.pause(r);return}
   if(r.eclipse){
     panel('pause','Éclipse · '+nameOf(r)+' · '+clock(r.time),'Défi en pause',
       p((r.sunset?'Crépuscule':'Aube')+' · '+r.hp+' / '+r.maxHP+' PV')+
       hint(Skies.summary(r.loadout.talents))+
       row(btn('resume','Reprendre',true),btn('smithReturn','Quitter le défi')),'resume');
     return
   }
   if(r.belfry){
     panel('pause','Clocher · Vague '+Math.max(1,r.wave)+' / 2 · '+clock(r.time),'Défi en pause',
       p(nameOf(r)+' · '+r.hp+' / '+r.maxHP+' PV')+
       hint((r.belfry.evaded?'Piqué évité. ':'Sors du cercle violet. ')+(r.belfry.silenced?'Résurrection empêchée.':'Coupe le rituel avec ton sort ou ton troisième coup.'))+
       row(btn('resume','Reprendre',true),btn('smithReturn','Retour au clocher')),'resume');
     return
   }
   if(r.talentTrial){
     panel('pause','Talents · '+nameOf(r)+' · '+clock(r.time),'Essai en pause',p(talents.name)+
       hint('Seuls ce talent et ses prérequis sont actifs pendant le duel. Aucun gain ni dépense.')+
       row(btn('resume','Reprendre',true),btn('smithReturn','Retour aux talents')),'resume');
     return
   }
   if(r.testForge){
     panel('pause',(r.hunt!==undefined?'Bestiaire · ':r.runeTrial?'Grimoire des effets · ':r.fitting?'Essayage · ':'Forge des braises · ')+clock(r.time),'Essai en pause',p(nameOf(r)+' · '+r.hp+' / '+r.maxHP+' PV')+
       elements.affinities(r.loadout.area,true)+row(btn('resume','Reprendre',true),btn('smithReturn',r.hunt!==undefined?'Retour au bestiaire':r.runeTrial?'Retour aux effets':r.fitting?'Retour aux tenues':'Retour à la forge')),'resume');
     return
   }
   if(r.practice){
     panel('pause',RPG.sectors[r.loadout.area].name+' · '+clock(r.time),'Duel en pause',
       p(nameOf(r)+' · '+r.hp+' / '+r.maxHP+' PV')+hint(r.loadout.area===4?'Évite les rayons et la bande rouge de l’anneau.':'Place-toi entre les chaînes avant l’impact.')+
       row(btn('resume','Reprendre',true),btn('settings','Réglages'))+
       row(btn('duel','Changer de héros'),btn('home','Quitter le duel')),'resume');
     return
   }
   const known=RPG.talents.nodes(r.loadout.hero??0).filter((o,i)=>RPG.talents.has(r.loadout.talents,i));
   const balance=Shards.total(r)+Contracts.reward(r);
   panel('pause',Voyage.name(r)+' · '+r.room+' / 5','Pause',
     (known.length?hint('Talents · '+known.map(o=>o.name).join(' · ')):'')+
     (r.powers.length?p(listPowers(r)):'')+hint(nameOf(r)+' · '+r.hp+' / '+r.maxHP+' PV · '+balance+(balance>1?' fragments gagnés':' fragment gagné'))+
     elements.affinities(r.loadout.area,true)+row(btn('resume','Reprendre',true),btn('finds','Butin · '+(r.finds?.length||0)),btn('atlas','Carte'),btn('contracts','Contrats · '+Contracts.count(r)+'/3'),btn('help','Guide'),btn('settings','Réglages'))+
     row(btn('home','Sauver et quitter'),r.completed?(Loot.waiting(Loot.guardian(r))?btn('depart','Terminer sans le butin'):''):btn('leave','Abandonner'))+(Profile.available?'':hint('Stockage local indisponible. Exporte ta partie avant de fermer.')),'resume')
 }
 // Les index des neuf premiers portraits sont aussi les points de retour
 // des anciens duels. L'ordre des deux planches est indépendant de ces index.
 let origin='home',folio=9,scene=null,huntHero,bookBack='guide',bookStart=0;
 const creatures=[9,10,0,1,2,3],guardians=[4,5,6,7,8];
 const entries=[
   ['crab','Sentinelle d’os','Charge','Quand elle baisse la tête, fais un pas de côté. Frappe pendant qu’elle se retourne.'],
   ['ray','Vampire ailé','Tir à distance','Décale-toi dès que le trait apparaît. Pousse le vampire contre un mur pour l’empêcher de reculer.'],
   ['toad','Acolyte du néant','Onde circulaire','Esquive à travers l’onde en direction de l’acolyte. Frappe dès que tu arrives à son contact.'],
   ['king','Chevalier noir','Double charge','Il se retourne après la première charge. Attends la seconde avant de lancer ton enchaînement.'],
   ['boss',RPG.sectors[0].boss,'Frappe en arc','Sors de la zone rouge. Frappe dans son dos pendant son repos pour infliger 40 % de dégâts en plus.'],
   ['boss',RPG.sectors[1].boss,'Salve en éventail','Prends de la distance dès que ses ailes s’ouvrent. Glisse-toi entre les projectiles.'],
   ['boss',RPG.sectors[2].boss,'Sceau de cendre','Éloigne-toi du sceau qui apparaît sous tes pieds. Garde ton esquive pour la prochaine onde.'],
   ['boss',RPG.sectors[3].boss,'Chaînes de fer','Glisse-toi entre les bandes lumineuses. À mi-vie, cinq chaînes tombent à la fois.'],
   ['boss',RPG.sectors[4].boss,'Rayons et anneau','Passe entre les rayons. Pour éviter l’anneau, reste au centre ou recule au-delà du bord.'],
   ['gargoyle','Gargouille','Piqué de pierre','Sors du cercle violet avant l’impact. Ton troisième coup ou un sort peut interrompre son piqué.'],
   ['ringer','Sonneur','Glas des morts','Il peut ranimer une sentinelle une fois. Au son de la cloche, interromps-le avec ton troisième coup ou un sort.']
 ];
 function specimen(c,i,x,y,t,z,pose={}){
   c.save();c.translate(Math.round(x),y);c.scale(z,z);c.imageSmoothingEnabled=false;
   Sprites.enemy(c,0,0,t,{type:entries[i][0],sector:i-4,dir:1.55,phase:i>=6&&i<=8?2:1,state:'walk',...pose});
   c.restore()
 }
 // Les deux nouvelles pages rejouent les signes du combat à leur vrai rythme.
 // Le fond est peint une fois par page, sans toucher à la simulation en cours.
 function animateBook(now){
   if(mode!=='creatures')return;
   const c=$('portraitMonster').getContext('2d');
   const still=prefs.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   const t=still?0:Math.max(0,now-bookStart);
   const dive=folio===9,bell=folio===10,boss=guardians.includes(folio);
   const total=dive?1.22:1.8,elapsed=still?total*.7:(t+.46)%4.8-.85;
   const after=elapsed-total,wind=elapsed>=0&&after<0&&(dive||bell);
   const state=wind?'wind':after<0?'walk':after<.32?'attack':after<1.1?'rest':'walk';
   const kind=dive?'dive':'revive',progress=wind?elapsed/total:state==='attack'?after/.32:0;
   const tx=224,ty=dive?138:146;
   let x=dive?126:bell?130:160;
   if(dive&&after>=0)x+=(tx-x)*Math.max(0,Math.min(1,2.1-after));
   c.save();c.imageSmoothingEnabled=false;c.drawImage(scene,0,0);c.translate(80,0);
   const tint=dive?'#ead6ff':bell?'#ffcd74':'#ffe6c0';
   c.fillStyle=tint;
   for(let j=0;j<20;j++){
     c.globalAlpha=.35+.26*Math.sin(t*2+j);
     c.fillRect(Math.round(j*47%320+4*Math.sin(j+t)),Math.floor((j*79+176-(t*12)%176)%176),1,2)
   }
   c.globalAlpha=1;
   c.fillStyle='#100622a1';c.beginPath();c.ellipse(x,ty,wind&&dive?24:42,8,0,0,Math.PI*2);c.fill();
   if(wind)View.omen(c,{x,y:ty,tx,ty,dir:0,kind,scale:2.5,timer:total-elapsed,total});
   if(bell&&!wind&&after<0)View.grave(c,tx,ty);
   if(after>=0&&(dive||bell)){
     if(after<.42){
       c.globalAlpha=1-after/.42;c.strokeStyle=tint;c.lineWidth=2;
       c.beginPath();c.ellipse(tx,ty,16+after*105,8+after*36,0,0,Math.PI*2);c.stroke()
     }
     if(bell){
       c.globalAlpha=Math.max(0,Math.min(1,after*5,(2-after)*2));
       specimen(c,0,tx,ty+Math.round(Math.max(0,1-after*4)*12),t,2,{dir:Math.PI})
     }
     c.globalAlpha=1
   }
   const pose=(dive||bell)?{kind,state,progress,dir:dive&&after>1.1&&after<2.1?Math.PI:.8,reduced:still}:{reduced:still};
   specimen(c,folio,x,ty,t,boss?1.5:dive?2:bell||folio===3?2.5:3,pose);
   c.restore()
 }
 function bestiary(index=folio,message='',direct=''){
   if(!Number.isInteger(index)||!entries[index])return;
   if(direct==='watchBack'){
     origin='home';bookBack=direct;
     if(mode==='belfry')huntHero=belfry.hero
   }
   if(direct==='home'){origin='home';bookBack='home'}
   if(mode==='help'){bookBack='guide';huntHero=data.hero}
   const switching=mode==='creatures';
   folio=index;huntHero??=data.hero;
   const [type,title,attack,tip]=entries[folio],boss=type==='boss',a=boss?folio-4:data.sector;
   function plate(ids,label,glyph){
     return '<section class="beasts" aria-label="'+label+'"><h3>'+icon(glyph)+label+'</h3><div style="--count:'+ids.length+'">'+ids.map(j=>{
       const name=entries[j][1];
       return '<button data-do="foe'+j+'" aria-pressed="'+(j===folio)+'" aria-label="'+name+'" aria-describedby="medal'+j+'">'+
         '<canvas width="86" height="86" id="minion'+j+'" aria-hidden="true"></canvas>'+
         '<i id="medal'+j+'" class="huntMark"></i></button>'
     }).join('')+'</div></section>'
   }
   const picker=RPG.heroes.map((h,i)=>'<option value="'+i+'"'+(i===huntHero?' selected':'')+'>'+h+'</option>').join('');
   const choose='<label class="huntPick"><canvas id="hunter" width="48" height="48" aria-hidden="true"></canvas>'+
     '<span id="huntName">'+RPG.heroes[huntHero]+'</span><select id="huntHero" aria-label="Héros de l’entraînement">'+picker+'</select></label>';
   const trial=origin==='home'?'<div class="huntControls">'+choose+btn('huntStart','Combattre',true)+'</div>':btn('guide','Retour au grimoire');
   panel('creatures','Bestiaire <span id="huntCount"></span>',title,
     (origin==='home'?'<button class="huntBook" data-do="guide" title="Retour au grimoire" aria-label="Retour au grimoire">'+icon('book')+'</button>':'')+
     '<div class="huntArt"><canvas id="portraitMonster" aria-hidden="true" width="480" height="176"></canvas>'+
       '<span>'+icon('heart')+Voyage.health(type,a)+' PV</span></div>'+
     '<div class="huntTip"><h3>'+attack+'</h3>'+p(tip)+elements.affinities(a)+'</div>'+
     '<div class="huntList">'+plate(creatures,'Créatures','skull')+plate(guardians,'Gardiens','crown')+'</div>'+
     '<div class="huntPlay">'+trial+'<div role="status" id="huntStatus"></div></div>',bookBack,true);
   const status=$('huntStatus');
   function medals(){
     const marks=data.hunts?.[huntHero]||[];
     $('huntCount').textContent='· Sans dégâts '+marks.filter(v=>v===2).length+' / '+entries.length;
     entries.forEach(([,name],j)=>{
       const rank=marks[j]||0,label=['À vaincre','Victoire','Victoire sans dégâts'][rank];
       const medal=$('medal'+j);
       medal.textContent=label;medal.dataset.rank=rank;medal.parentNode.title=name+' · '+label
     })
   }
   medals();
   if(origin==='home'){
     const select=$('huntHero'),c=$('hunter').getContext('2d'),gear=RPG.snapshot(data);
     const showHero=()=>{
       c.clearRect(0,0,48,48);
       Sprites.hero(c,22,44,.3,{hero:huntHero,gear:gear.gear,blue:data.blue,blade:RPG.stats({...gear,hero:huntHero}).blade,dir:1.55,attack:-1});
       $('huntName').textContent=RPG.heroes[huntHero];
       status.textContent='Entraînement · Sans gain ni dépense'
     };
     showHero();
     select.onchange=()=>{huntHero=Number(select.value);showHero();medals()};
     if(message)status.textContent=message
   }else status.textContent='Entraînement disponible depuis l’accueil';
   for(let j=0;j<entries.length;j++){
     specimen($('minion'+j).getContext('2d'),j,43,76,.4,guardians.includes(j)?.84:j===3?1.25:j>=9?1.45:1.7)
   }
   const bg=document.createElement('canvas');bg.width=480;bg.height=270;
   if(a===4)bg.getContext('2d').drawImage(observatory(),0,0);
   else Scenery.draw(bg.getContext('2d'),boss?5:folio>=9?folio-6:folio+1,'calm',27,2,1,a);
   scene=document.createElement('canvas');scene.width=480;scene.height=176;
   const c=scene.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(bg,0,0);
   const shade=c.createRadialGradient(240,96,10,240,96,202);
   shade.addColorStop(0,folio===9?'#8f5cff55':folio===10?'#ff902933':'#21102a30');
   shade.addColorStop(.8,'#13061948');shade.addColorStop(1,'#0e051ed9');
   c.fillStyle=shade;c.fillRect(0,0,480,176);
   bookStart=performance.now()/1000;animateBook(bookStart);
   if(switching)$('dialog').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }
 function help(returnTo=origin){
   origin=returnTo;
   panel('help','Grimoire de Vesper','L’Écho spectral',
     '<button class="minor beastLink" data-do="book">'+icon('skull')+'<span><b>Bestiaire</b><small>'+(returnTo==='home'?'11 adversaires à défier':'Attaques et parades')+'</small></span>'+icon('sword')+'</button>'+
     '<div class="block"><h3>1. Attaque</h3>Maintiens le grand bouton rouge pour frapper ou le bouton turquoise de Lyra pour tirer. Avec la visée assistée, elle cible un ennemi même en reculant. Sans assistance, elle tire dans la direction du déplacement.</div>'+
     '<div class="block"><h3>2. Esquive après une frappe</h3>Touche le bouton violet. Ton double répète ton dernier coup 0,55 s plus tard. Esquive à l’instant où le tracé rouge s’illumine pour un Écho à pleine puissance.</div>'+
     '<div class="block"><h3>3. Invoque ton sort</h3>Le bouton orange déclenche le Brasier. Au rang 4, essaie la Nova funèbre. Contre un gardien, touche deux faces opposées avec ton Écho et ton attaque pour l’étourdir.</div>'+
     '<div class="block"><h3>4. Explore Vesper</h3>Touche la mini-carte pour te repérer. Entre deux combats, suis les lumières dorées ou touche Rejoindre. Le stick interrompt la marche guidée. Chaque coffre rapporte 10 fragments et rend jusqu’à 12 PV.</div>'+
     '<div class="block"><h3>5. Attire les cristaux</h3>Certains monstres laissent des cristaux. Approche-toi pour les ramasser. Un violet vaut 1 fragment, un cyan en vaut 3. Améliore l’Aimant d’âme au sanctuaire ou lance un sort pour doubler sa portée pendant 1,5 s. Seuls les cristaux ramassés sont conservés à la fin de l’expédition.</div>'+
     '<div class="block"><h3>6. Choisis en chemin</h3>Après les lieux 2 et 4, touche le pouvoir affiché pour en choisir un autre. Avant le lieu 3, tu peux aussi remplacer le soin par le défi de l’Autel du sang. Sans intervention, les choix affichés s’appliquent à l’arrivée.</div>'+
     '<div class="block"><h3>7. Change de héros</h3>Touche le portrait en haut à gauche de l’accueil. L’Écho de Néri frappe plus fort. Celui d’Orin bloque aussi un coup pendant 1,2 s, toutes les 3,6 s. Lyra tire trois étoiles au troisième coup. Les bonus de lame améliorent ses tirs. Depuis Campagne, essaie les trois héros en duel face au Colosse ou à la Tisseuse d’astres.</div>'+
     '<div class="block"><h3>8. Suis les lueurs</h3>La couleur et les losanges indiquent la rareté des pièces. Entre dans le rayon de ton Aimant d’âme pour les attirer. Entre deux lieux, ouvre la carte et touche une pièce pour la rejoindre. Le bilan ne conserve que le butin ramassé.</div>'+
     '<div class="block"><h3>9. Remplis les contrats</h3>Touche le parchemin en haut de l’écran ou ouvre Contrats depuis le menu Pause. Entre les combats, tu peux rejoindre un coffre ou un corbeau doré. Termine les trois contrats en une expédition pour débloquer Corvin. Il volera à tes côtés dès le prochain départ.</div>'+
     '<div class="block"><h3>10. Monte au Clocher</h3>Sur la place, touche la cloche. Évite le piqué de la Gargouille, puis empêche le Sonneur de ranimer la sentinelle. Un sort ou le troisième coup de ton enchaînement peut interrompre son rituel. Remporte les deux vagues avec ces objectifs pour débloquer les Ailes du guet. Tu peux les porter ou les masquer au Clocher.</div>'+
     '<div class="block"><h3>11. Relève le reliquaire</h3>De retour au village, touche Récolter au-dessus de la fontaine pour recevoir les fragments et les runes accumulés en ton absence.</div>'+
     '<div class="block"><h3>12. Choisis tes talents</h3>Dans Talents, prépare Aube et Crépuscule pour chaque héros. Choisis Modifier pour répartir les points ou Activer pour comparer les changements avant le prochain départ. Conseil propose une répartition sur une page vide. Tu gagnes un point aux niveaux 1, 2, 3, 5, 8 et 12. Apprends les talents de haut en bas dans chaque voie. Essaie-les librement, même verrouillés. Retire le dernier talent d’une voie pour récupérer son point. La Tour garde son équipement de prêt.</div>'+
     '<div class="block"><h3>13. Le défi de l’Éclipse</h3>Dans Talents, lance le défi pour enchaîner les deux configurations. Repousse la horde à l’aube, puis affronte le Veilleur au crépuscule. Tu gardes tes PV. Ton sort et ton esquive se rechargent entre les vagues. Le défi prête des talents aux pages vides et conserve ton meilleur temps par héros, sans butin.</div>'+
     hint('Clavier · ZQSD, WASD ou flèches pour marcher. J pour frapper, Espace pour esquiver, K pour le sort, B pour le butin, C pour les contrats, M pour la carte, G pour le guidage, P pour le pouvoir, R pour la voie, Échap pour la pause.')+
     row(btn('odds','Rareté du butin'),...(returnTo==='home'?[btn('compareDemo','Comparer deux pièces')]:[]),btn('back','Compris',true)),returnTo)
 }
 function settings(returnTo){
   const check=(k,s)=>'<label class="setting">'+s+'<input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'></label>';
   const range=(k,s)=>'<label class="setting">'+s+'<input type="range" min="0" max="1" step=".05" data-pref="'+k+'" value="'+prefs[k]+'"></label>';
   panel('settings','Yunz  ·  0.18.0','Réglages',check('muted','Couper le son')+range('music','Musique')+range('effects','Effets sonores')+range('ambient','Ambiance')+check('aim','Visée assistée')+check('left','Commandes gaucher')+check('reduced','Réduire les mouvements')+check('large','Texte agrandi')+check('low','Limiter à 30 images/s')+('vibrate' in navigator?check('vibe','Vibrations'):'')+
   hint(Profile.available?'Sauvegarde automatique dans ce navigateur.':'Stockage indisponible ou autre onglet actif. Exporte ta sauvegarde.')+
   row(btn('export','Exporter'),btn('import','Importer'))+row(btn('back','Terminé',true)),returnTo)
 }
 function leave(){panel('leave','Expédition','Quitter la partie ?',p('Tu garderas les '+(Shards.total(data.run)+Contracts.reward(data.run))+' fragments et les pièces déjà ramassées. Les pouvoirs temporaires seront perdus.')+row(btn('resume','Continuer',true),btn('abandon','Abandonner')),'pause-panel')}
 function confirmImport(){prev=back;panel('confirm','Sauvegarde','Restaurer la partie ?',p('Le fichier remplacera ta progression actuelle sur cet appareil.')+row(btn('accept','Restaurer',true),btn('cancel','Annuler')),'cancel')}
 const tower=TowerUI({panel,icon,clock,btn,row,p,hint,drawHeroes});
 const forge=ForgeUI({$,data,panel,icon,art,tone,btn,row,p,hint,clock,mode:()=>mode});
 const talents=TalentUI({$,data,panel,icon});
 const eclipse=EclipseUI({$,data,panel,icon,btn,talents});
 const belfry=BelfryUI({$,data,panel,icon,btn});
 return {talents,eclipse,belfry,get huntBack(){return bookBack},runes,elements,forge,tower,...armory,animateDuel,get duelArea(){return duelArea},contracts,animateContracts,lyra,animateLyra,depart,showDrop,bulk,odds,home,port,heroes,duel,duelResult,clock,magnet,recycle,map,atlas,spells,icon,help,bestiary,get folio(){return folio},get huntName(){return entries[folio][1]},get huntHero(){return huntHero??data.hero},animateBook,settings,toast,hide,reward,result,pause,leave,sound,confirmImport,get mode(){return mode},get back(){return back},get prev(){return prev}}
})();
