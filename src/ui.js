/* Icônes de navigation et panneaux de jeu en français. */
const UI=(()=>{
 const $=s=>document.getElementById(s),data=Profile.data,prefs=data.settings;
 const paths={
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
 function toast(text){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=text;timer=setTimeout(()=>$('toast').hidden=true,2400)}
 function sound(){
   const p=prefs;Sound.volume(...(p.muted?[0,0,0]:[p.music,p.effects,p.ambient]));
   $('sound').innerHTML=icon(p.muted?'mute':'sound');$('sound').setAttribute('aria-label',p.muted?'Activer le son':'Couper le son');
   $('battle').classList.toggle('left',p.left);$('game').classList.toggle('big',p.large)
 }
 const nameOf=r=>RPG.heroes[r.loadout.hero??0];
 const clock=time=>Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
 function champion(){
   const i=data.hero,name=RPG.heroes[i],b=$('champion');
   b.querySelector('span').textContent=name;
   b.setAttribute('aria-label','Choisir un héros · '+name);
   b.classList.toggle('orin',i===1);
   const c=$('championIcon').getContext('2d');c.clearRect(0,0,48,48);
   Sprites.hero(c,22,44,.3,{hero:i,blue:data.blue,blade:RPG.stats(RPG.snapshot(data)).blade,dir:1.55,attack:-1})
 }
 function home(){
   $('battle').hidden=true;$('title').hidden=false;hide();
   $('play').firstChild.textContent=data.run?'Reprendre':'Jouer';$('play').classList.toggle('continue',!!data.run);
   $('dot').hidden=!(Profile.boat().shards||data.shards>=[20,30,50,100][data.rank]||data.shards>=Shards.costs[data.magnet]);
   champion();Sound.scene('port',data.wins>0)
 }
 function hide(){mode='';back='';$('veil').hidden=true;$('dialog').innerHTML='';$('title').inert=false;$('battle').inert=false}
 function panel(k,over,title,html,close='',wide=false){
   mode=k;back=close;
   $('title').inert=true;$('battle').inert=true;$('veil').hidden=false;
   $('dialog').className='sheet '+k+(wide?' wide':'');
   $('dialog').innerHTML=(close?'<button class="close" data-do="back" aria-label="Fermer">'+icon('close')+'</button>':'')+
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
     return card('p'+i,ico,n,desc,[i===r.cards[0]?'Par défaut':'',pair?'Synergie · '+pair[2]:''].filter(Boolean).join(' · '))
   }))+hint(listPowers(r)?'Actif · '+listPowers(r):'Ce pouvoir reste actif jusqu’au retour au sanctuaire.')+(r.reroll?row(btn('again','Relancer les cartes · 1')):''),'resume',true)
 }
 function result(r,prize){
   const win=r.stage==='won',dur=Math.floor(r.time),{area,xp,extra,loot,level,prev,fresh}=prize,s=RPG.sectors[area];
   const gained=[...prize.finds,...loot].map(id=>RPG.find(data,id));
   panel('result',s.name+' · '+Math.floor(dur/60)+' min '+String(dur%60).padStart(2,'0')+' s',win?(area===RPG.sectors.length-1?'Vesper libérée':'Gardien vaincu'):'Retour au sanctuaire',
    '<div class="figures"><i>'+icon('gem')+' +'+(Shards.total(r)+extra)+' fragments</i><i>'+icon('sword')+r.kills+' vaincus</i><i>+'+xp+' XP</i></div>'+
    (prize.collected?hint('Dont '+prize.collected+(prize.collected===1?' fragment issu des cristaux':' fragments issus des cristaux')):'')+
    (level>prev?'<h3>'+nameOf(r)+' atteint le niveau '+level+'</h3>':'')+
    (win?p('<em>'+s.end+'</em>'):hint('Tu conserves ton expérience et le butin ramassé. Après la troisième frappe, esquive pour faire apparaître ton double.'))+
    (r.ground?.length?hint(r.ground.length+(r.ground.length===1?' pièce laissée sur la carte':' pièces laissées sur la carte')):'')+
    (gained.length?'<div class="received">'+pieceList(gained,'item',data.worn)+'</div>'+hint('Butin conservé · Touche un objet pour l’équiper.'):'')+
    (prize.treasure?hint('Coffres ouverts · '+World.count(r)+' / 6 · +'+prize.treasure+' fragments inclus'):'')+
    (extra>prize.scrap?hint('Dont '+(extra-prize.scrap)+' fragments en remplacement des pièces de collection déjà obtenues.'):'')+
    (prize.scrap?hint('Sac plein · +'+prize.scrap+' fragments issus du surplus recyclé.'):'')+
    (fresh&&area+1<RPG.sectors.length?p('Nouvelle destination · '+RPG.sectors[area+1].name):'')+
    row(btn('port','Sanctuaire'),btn('map','Campagne'),btn('new',fresh&&area+1<RPG.sectors.length?'Poursuivre':'Rejouer',true))+
    (Profile.available?'':hint('Sauvegarde locale indisponible. Exporte ta partie dans les réglages.')))
 }
 function map(){
   const i=data.sector,site=RPG.sectors[i];
   panel('campaign','Royaume de Vesper','Campagne','<div class="places">'+RPG.sectors.map((a,j)=>{
     let open=RPG.unlocked(data,j);
     return '<button class="place '+(i===j?'chosen':'')+'" data-do="area'+j+'" '+(!open||data.run?'disabled':'')+'><canvas width="222" height="102" id="boss'+j+'" aria-hidden="true"></canvas><span><small>'+['I','II','III','IV'][j]+' · '+(open?(data.stars[j]?'Vaincu × '+data.stars[j]:'Accessible'):'Verrouillé')+'</small><strong>'+a.name+'</strong><em>'+a.boss+'</em></span></button>'
   }).join('')+'</div>'+p(site.lore)+hint(data.run?'Termine ton expédition pour changer de secteur.':'Vaincs le gardien de chaque secteur pour ouvrir le suivant.')+
    row(btn('port','Sanctuaire'),btn('duel','Duel d’entraînement'),btn('play',data.run?'Reprendre':'Entrer en jeu',true)),'home',true);
   for(let j=0;j<RPG.sectors.length;j++){
     let canvas=$('boss'+j),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
     const backdrop=document.createElement('canvas');backdrop.width=480;backdrop.height=270;
     Scenery.draw(backdrop.getContext('2d'),[1,3,5,5][j],'calm',23,2,1,j);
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
    '<button class="loadout" data-do="bag"><i class="sigil">'+icon('armor')+'</i><span><strong>Équipement</strong><small>'+(100+(data.rank?10:0)+stats.hp)+' PV · '+stats.attack+' %</small></span></button>'+
    '<button class="loadout" data-do="spells"><i class="sigil">'+icon(data.skill==='nova'?'nova':'fire')+'</i><span><strong>Sort actif</strong><small>'+(data.skill==='nova'?'Nova funèbre':'Brasier')+'</small></span></button>'+
    '<button class="loadout" data-do="magnet"><i class="sigil">'+icon('gem')+'</i><span><strong>Aimant d’âme</strong><small>Rayon '+Shards.radii[data.magnet]/10+' m</small></span></button></div>'+
    '<div class="workshop"><div class="block"><h3>Autel · Rang '+data.rank+'</h3>'+
    (desc?p(desc)+row(btn('upgrade','Rang '+(data.rank+1)+' · '+co+' fragments',true,data.shards<co)):p('Les quatre bénédictions sont actives. Change de sort avant le combat.'))+'</div>'+
    '<div class="block"><h3>Reliquaire</h3>'+
    (b.unlocked?p(b.shards+' / 12 fragments · '+b.shells+' / 2 runes')+hint(b.next?'Prochain gain après '+Math.ceil(b.next/60)+' min d’absence.':'Ton reliquaire est plein.')+
     row(btn('collect','Récupérer',false,!b.shards&&!b.shells)):hint('Libère le premier lieu pour débloquer la récolte hors ligne.'))+
     row(btn('dye',data.unlockedBlue?'Écharpe '+(data.blue?'rouge':'bleue'):'Écharpe bleue · 2 runes',false,!data.unlockedBlue&&data.shells<2))+'</div></div>'+
     nextRun()+row(btn('map','Campagne'),btn('play',data.run?'Reprendre':'Jouer',true),btn('settings','Réglages')),'home',true);
   Sprites.hero($('model').getContext('2d'),27,48,.25,{hero:data.hero,dir:1.37,blue:data.blue,blade:stats.blade,attack:-1})
 }
 // Les deux portraits de l’entraînement lancent une simulation distincte du profil.
 const heroTitle=['Écho spectral','Écho protecteur'];
 function heroCards(duel){
   return '<div class="roster">'+RPG.heroes.map((name,i)=>{
     const active=i===data.hero,cmd=duel?'trial':'hero';
     return '<button class="fighter" data-do="'+cmd+i+'" '+(duel?'aria-label="Combattre avec '+name+'"':'aria-pressed="'+active+'"')+'>'+
       '<canvas id="figure'+i+'" width="196" height="104" aria-hidden="true"></canvas>'+
       '<span><strong>'+name+'</strong><em>'+heroTitle[i]+'</em>'+
       '<small>'+(i?'Bloque un coup pendant 1,2 s. Recharge en 3,6 s.':'Répète ta frappe à pleine puissance après une esquive parfaite.')+'</small></span>'+
       '<b>'+(duel?'Combattre':active?'◆ Héros actif':'Choisir')+'</b></button>'
   }).join('')+'</div>'
 }
 function drawHeroes(duel){
   const blade=duel?RPG.items[9][2]:RPG.stats(RPG.snapshot(data)).blade;
   for(let i=0;i<2;i++){
     const c=$('figure'+i).getContext('2d'),glow=c.createRadialGradient(98,66,2,98,59,105);
     glow.addColorStop(0,i?'#36a7a5':'#e16249');glow.addColorStop(.55,i?'#184158':'#5f233b');glow.addColorStop(1,'#140c1d');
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
     Sprites.hero(c,49,45,.21,{hero:i,dir:1.55,blade,blue:data.blue,guard:i,attack:-1});
     c.restore()
   }
 }
 function heroes(returnTo='home'){
   panel('heroes','Sanctuaire de Vesper','Choisis ton héros',
     heroCards(false)+p(data.hero?'Orin se protège en créant un Écho. Son double inflige 15 % de dégâts de moins que celui de Néri.':'Avec Néri, frappe puis esquive. Ton double répète le coup après 0,55 s. Croise tes attaques avec les siennes pour étourdir le gardien.')+
     hint(data.run?'Ton expédition avec '+nameOf(data.run)+' continue. Le changement prendra effet au prochain départ.':'Les héros partagent leur niveau, leur équipement et leurs fragments.')+
     row(btn('duel','Duel d’entraînement'),btn('play',data.run?'Reprendre':'Jouer',true)),returnTo);
   drawHeroes(false)
 }
 function duel(returnTo='home'){
   panel('duel','Forges de l’Éclipse · Entraînement','Le Colosse de fer',
     '<div class="duelIntro"><canvas id="rival" width="216" height="104" aria-hidden="true"></canvas><span>Glisse-toi entre les chaînes incandescentes. Frappe puis esquive pour créer un Écho.</span></div>'+
     heroCards(true)+hint('Niveau 10 · Équipement prêté · Aucun gain'+(data.run?' · Expédition en cours préservée':'')),returnTo);
   drawHeroes(true);
   const bg=document.createElement('canvas');bg.width=480;bg.height=270;
   Scenery.draw(bg.getContext('2d'),5,'calm',27,2,2,3);
   const c=$('rival').getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(bg,60,0,360,174,0,0,216,104);
   c.fillStyle='#180b1e63';c.fillRect(0,0,216,104);specimen(c,7,108,94,.6,1)
 }
 function duelResult(r){
   const win=r.stage==='won',left=r.enemies[0]?.hp??0;
   panel('result','Duel d’entraînement · '+nameOf(r),win?'Colosse vaincu':'Fin du duel',
     '<div class="figures"><i>'+icon('sword')+clock(r.time)+'</i><i>'+icon('echo')+'Esquives parfaites · '+r.perfects+'</i></div>'+
     p(win?'Le Colosse s’effondre. Il te reste '+r.hp+' PV.':'Il restait '+left+' PV au Colosse. Esquive entre les chaînes puis attaque dans son dos.')+
     hint('Aucune récompense en entraînement. Ta campagne reste intacte.')+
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
   Sprites.hero(c,131,45,.28,{hero:data.hero,dir:1.55,blue:data.blue,blade:RPG.stats(RPG.snapshot(data)).blade,attack:-1})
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
 function properties(o,caption){
   if(!o||o.id<0)return '';
   const mods=RPG.generated(o)?o.mods.map(([k,v])=>Loot.describe(k,v)):[RPG.items[o.id][1]];
   return '<section class="traits" style="--tone:'+tone(o)+'"><div>'+art(o)+'<div><small>'+caption+'</small><strong>'+RPG.label(o)+'</strong>'+
     '<em>'+quality(o)+(o.mods?' · '+count(o.mods.length):'')+'</em></div></div>'+
     '<ul>'+mods.map(m=>'<li>'+m+'</li>').join('')+(o.level?'<li class="forged">Forge · '+RPG.upgradeText(o)+'</li>':'')+'</ul></section>'
 }
 function comparison(o,loadout){
   const slot=o.id%3,other=RPG.gearItem(loadout.gear[slot]),same=other.id===o.id;
   const candidate=[o.id,o.level];if(RPG.generated(o))candidate.push(o);
   const before=RPG.stats(loadout),after=RPG.stats({...loadout,gear:loadout.gear.map((g,i)=>slot===i?candidate:g)});
   const delta=[];
   // Afficher le changement de chaque statistique affectée, y compris les
   // effets perdus. Une durée plus courte est un avantage.
   for(const [key,title,unit='%',scale=1] of [
     ['attack','Lame'],['hp','Vie',' PV'],['spell','Sort'],['echo','Écho','%',100],
     ['speed','Durée des frappes','%',100],['dash','Esquive',' s',1],
     ['cd','Recharge du sort','%',100],['heal','Soin / 5',' PV'],['armor','Réduction',' dégâts']
   ]){
     const n=Math.round((after[key]-before[key])*scale*100)/100;
     if(!n)continue;
     const good=['speed','dash','cd'].includes(key)?n<0:n>0;
     delta.push('<span class="'+(good?'up':'down')+'">'+title+' '+(n>0?'+':'')+String(n).replace('.',',')+unit+'</span>')
   }
   if(before.leech!==after.leech)delta.push(after.leech?'<span class="up">+ Vol de vie</span>':'<span class="down">− Vol de vie</span>');
   return '<div class="contrast">'+properties(o,same?'Équipé':RPG.slots[slot])+(same?'':properties(other,'Équipé'))+'</div>'+
     (delta.length?'<div class="delta">'+delta.join('')+'</div>':'')
 }
 let bagSlot=0,bagPage=0,fieldBack='resume',oddsBack='home';
 function bag(slot=bagSlot,page=bagPage){
   bagSlot=slot;
   const stock=[...data.stash,...data.bag].filter(o=>o.id%3===slot);
   const worn=data.worn[slot],perPage=8;
   stock.sort((a,b)=>Number(b.id===worn)-Number(a.id===worn)||(b.tier??-1)-(a.tier??-1)||b.id-a.id);
   const pages=Math.max(1,Math.ceil(stock.length/perPage));
   bagPage=Math.max(0,Math.min(pages-1,page));
   const tabs=['Armes','Armures','Talismans'].map((t,i)=>'<button data-do="slot'+i+'" aria-pressed="'+(i===slot)+'">'+t+'</button>').join('');
   panel('bag','Sanctuaire · '+data.shards+' fragments','Équipement',
     '<div class="gearTabs">'+tabs+'</div>'+pieceList(stock.slice(bagPage*perPage,bagPage*perPage+perPage),'item',data.worn)+
     (pages>1?row(btn('prevPage','Précédent',false,!bagPage),'<span>'+(bagPage+1)+' / '+pages+'</span>',btn('nextPage','Suivant',false,bagPage===pages-1)):'')+
     hint('Butin · '+data.stash.length+' / '+Loot.CAP+' pièces'+(data.stash.length>=Loot.CAP-10?' · Le surplus est recyclé au bilan.':''))+
     row(btn('odds','Raretés'),...(RPG.recycleList(data).length?[btn('bulk','Trier le sac')]:[]),btn('play',data.run?'Reprendre':'Jouer',true)),'port',true)
 }
 function shiftPage(n){bag(bagSlot,bagPage+n)}
 function detail(id){
   const o=RPG.find(data,id);if(!o)return bag();
   const worn=data.worn[id%3]===id,cost=RPG.forgeCosts[o.level];bagSlot=id%3;
   panel('detail',RPG.slots[id%3]+' · '+data.shards+' fragments',worn?'Pièce portée':'Comparer',
    comparison(o,RPG.snapshot(data))+
    (cost?row(btn('forge'+id,'Renforcer · '+cost+' fragments',false,data.shards<cost))+hint('Après la forge · '+RPG.upgradeText(o,o.level+1)):hint('Renforcement maximal'))+
    row(...(worn?[]:[btn('equip'+id,'Équiper',true)]),btn('lock'+id,o.locked?'Déverrouiller':'Protéger'),...(id<3?[]:[btn('recycle'+id,'Recycler',false,worn||o.locked)]))+
    nextRun()+row(btn('bag','Équipement'),btn('play',data.run?'Reprendre':'Jouer')),'bag',true)
 }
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
 function finds(from){
   if(from)fieldBack=from;
   const r=data.run,items=r.finds?.slice().reverse()||[];
   panel('finds','Expédition · '+nameOf(r),'Butin',
     (items.length?pieceList(items,'found',r.loadout.gear.map(g=>g[0])):p('Approche-toi des faisceaux de lumière pour récupérer les équipements. Le premier tombe au plus tard au sixième ennemi vaincu.'))+
     (r.ground?.some(Loot.waiting)?hint('Des pièces sont encore au sol. Repère les étoiles de couleur sur la carte.'):'')+
     (items.length?hint('Touche une pièce pour la comparer et la porter dès maintenant.'):'')+
     (items.length+data.stash.length>Loot.CAP?hint('Sac plein · Les nouvelles pièces équipées puis les plus rares sont prioritaires. Le surplus sera recyclé.'):'')+
     row(btn('odds','Raretés'),btn('resume','Reprendre',true)),fieldBack,true)
 }
 function found(id){
   const r=data.run,o=r.finds?.find(item=>item.id===id);if(!o)return finds();
   const active=r.loadout.gear[id%3][0]===id,space=RPG.canWear(data,r,id);
   const old=active&&r.initialGear?RPG.gearItem(r.initialGear[id%3]):null;
   panel('found','Butin · '+RPG.slots[id%3],active?'Pièce portée':'Comparer',
     comparison(o,r.loadout)+
     (active&&old?.id>=0?hint('Pièce de départ · '+RPG.label(old)):!space?hint('Sac plein. Libère une place au Sanctuaire pour garder une nouvelle pièce.'):hint('L’effet s’applique dès la reprise. Changer de pièce ne rend pas de PV.'))+
     row(btn('finds','Butin'),...(active?[btn('restore'+id,'Remettre la pièce de départ')]:[btn('wear'+id,'Équiper maintenant',true,!space)]),btn('resume','Reprendre',active)),'finds',true)
 }
 // Tirages réels choisis pour comparer la progression des dégâts de lame.
 // Ces exemples ne passent ni par le profil ni par le moteur de l’expédition.
 function odds(tier=2,from){
   if(from)oddsBack=from;
   const demo=Loot.sample(tier);
   const odds=Loot.odds(tier);
   const tabs=Loot.tiers.map((t,i)=>'<button aria-pressed="'+(i===tier)+'" style="--tone:'+Loot.colors[i]+'" data-do="tier'+i+'"><strong>'+t+'</strong><small>'+count(i+1)+'</small></button>').join('');
   panel('odds','Grimoire de Vesper','Rareté du butin',
     '<div class="grades">'+tabs+'</div><div class="oddsBody">'+properties(demo,'Exemple de tirage')+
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
 function atlas(fromPause=false,r=data.run){
   const where=Voyage.name(r),s=RPG.sectors[r.loadout.area];
   const chestHint=r.travel?'Touche un coffre pour y aller. Déplace le stick pour reprendre la main.':'Élimine les hordes pour ouvrir la route du prochain lieu.';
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
   if(r.travel)World.chests(r).forEach(({x,y},i)=>{
     if(r.found&(1<<i))return;
     const b=document.createElement('button');b.dataset.do='treasure'+i;b.className='pin';
     b.style.left=(x/World.W*100)+'%';b.style.top=(y/World.H*100)+'%';b.setAttribute('aria-label','Rejoindre le coffre '+(i+1));
     $('bigAtlas').parentNode.appendChild(b)
   })
 }
 function depart(item){
   panel('depart','Gardien vaincu','Laisser cette pièce ?',
     properties(item,'Au sol')+hint('Ta victoire et les objets de ton sac seront conservés. Les pièces encore au sol seront perdues.')+
     row(btn('resume','Retour au butin',true),btn('conclude','Terminer sans ramasser')),'resume')
 }
 function pause(r=data.run){
   if(r.practice){
     panel('pause','Forges de l’Éclipse · '+clock(r.time),'Duel en pause',
       p(nameOf(r)+' · '+r.hp+' / '+r.maxHP+' PV')+hint('Place-toi entre les chaînes avant l’impact.')+
       row(btn('resume','Reprendre',true),btn('settings','Réglages'))+
       row(btn('duel','Changer de héros'),btn('home','Quitter le duel')),'resume');
     return
   }
   panel('pause',Voyage.name(r)+' · '+r.room+' / 5','Pause',
     (r.powers.length?p(listPowers(r)):'')+hint(nameOf(r)+' · '+r.hp+' / '+r.maxHP+' PV · '+Shards.total(r)+' fragments gagnés')+
     row(btn('resume','Reprendre',true),btn('finds','Butin · '+(r.finds?.length||0)),btn('atlas','Carte'),btn('help','Guide'),btn('settings','Réglages'))+
     row(btn('home','Sauver et quitter'),r.completed?(Loot.waiting(Loot.guardian(r))?btn('depart','Terminer sans le butin'):''):btn('leave','Abandonner'))+(Profile.available?'':hint('Stockage local indisponible. Exporte ta partie avant de fermer.')),'resume')
 }
 let origin='home',folio=0,scene=null;
 const entries=[
   ['crab','Sentinelle d’os','Charge','Elle baisse la tête et fonce en ligne droite. Fais un pas de côté, puis frappe quand elle se retourne.'],
   ['ray','Vampire ailé','Tir à distance','Il recule quand tu approches. Décale-toi dès que le trait apparaît, puis coince-le contre un mur.'],
   ['toad','Acolyte du néant','Onde circulaire','Son cercle grandit autour de lui. Traverse la ligne en esquivant vers le centre pour arriver à son contact.'],
   ['king','Chevalier noir','Double charge','Il se retourne après la première charge. Attends la seconde avant de lancer ton enchaînement.'],
   ['boss',RPG.sectors[0].boss,'Gardien des faubourgs','Quitte la zone rouge. Quand il se repose, frappe dans son dos pour infliger 40 % de dégâts en plus.'],
   ['boss',RPG.sectors[1].boss,'Gardien de la nécropole','Ses projectiles se déploient en éventail. Prends de la distance pour te glisser dans un intervalle.'],
   ['boss',RPG.sectors[2].boss,'Gardien de la cathédrale','Le sceau reste là où tu te trouvais. Sors-en à pied et garde ton esquive pour sa prochaine onde.'],
   ['boss',RPG.sectors[3].boss,'Gardien des forges','Les chaînes frappent sur les bandes lumineuses. Glisse-toi entre elles. À mi-vie, cinq chaînes tombent à la fois.']
 ];
 function specimen(c,i,x,y,t,z){
   c.save();c.translate(x,y);c.scale(z,z);c.imageSmoothingEnabled=false;
   Sprites.enemy(c,0,0,t,{type:entries[i][0],sector:Math.max(0,i-4),dir:1.55,phase:i>=6?2:1,state:'walk'});
   c.restore()
 }
 function animateBook(t){
   if(mode!=='creatures')return;
   const c=$('portraitMonster').getContext('2d');
   c.drawImage(scene,0,0);
   specimen(c,folio,120,98,prefs.reduced?0:t,folio>=4?1:folio===3?1.5:2)
 }
 function bestiary(index=folio){
   folio=index;
   const [type,title,attack,tip]=entries[folio],a=folio>=4?folio-4:data.sector;
   const pages=entries.map((e,j)=>'<button data-do="foe'+j+'" aria-pressed="'+(j===folio)+'" aria-label="'+e[1]+'"><canvas width="86" height="86" id="minion'+j+'" aria-hidden="true"></canvas></button>').join('');
   panel('creatures','Bestiaire · '+(folio+1)+' / '+entries.length,title,
      '<div class="folio"><canvas id="portraitMonster" aria-hidden="true" width="240" height="112"></canvas><div><h3>'+attack+' · '+Voyage.health(type,a)+' PV</h3>'+p(tip)+'</div></div>'+
      '<div class="minions">'+pages+'</div>'+row(btn('guide','Retour au grimoire',true),folio===7&&origin==='home'?btn('duel','Duel d’entraînement'):''),'guide',true);
   for(let j=0;j<entries.length;j++)specimen($('minion'+j).getContext('2d'),j,43,78,.4,j>=4?.84:j===3?1.25:1.7);
   const bg=document.createElement('canvas');bg.width=480;bg.height=270;
   Scenery.draw(bg.getContext('2d'),folio>=4?5:folio+1,'calm',27,2,folio>=6?2:1,a);
   scene=document.createElement('canvas');scene.width=240;scene.height=112;
   const c=scene.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(bg,60,0,360,168,0,0,240,112);
   c.fillStyle='#16051c57';c.fillRect(0,0,240,112);
   c.fillStyle='#110d2069';c.beginPath();c.ellipse(120,98,36,6,0,0,Math.PI*2);c.fill();
   animateBook(0)
 }
 function help(returnTo=origin){
   origin=returnTo;
   panel('help','Grimoire de Vesper','L’Écho spectral',
     '<div class="block"><h3>1. Approche et frappe</h3>Utilise le stick. Maintiens le grand bouton rouge pour enchaîner trois coups. La visée assistée oriente les frappes à proximité.</div>'+
     '<div class="block"><h3>2. Esquive après une frappe</h3>Touche le bouton violet. Ton double répète ton dernier coup 0,55 s plus tard. Esquive à l’instant où le tracé rouge s’illumine pour un Écho à pleine puissance.</div>'+
     '<div class="block"><h3>3. Invoque ton sort</h3>Le bouton orange déclenche le Brasier. Au rang 4, essaie la Nova funèbre. Contre un gardien, touche deux faces opposées avec ton Écho et ta lame pour l’étourdir.</div>'+
     '<div class="block"><h3>4. Explore Vesper</h3>Touche la mini-carte pour te repérer. Entre deux combats, suis les lumières dorées ou touche Rejoindre. Le stick interrompt la marche guidée. Chaque coffre rapporte 10 fragments et rend jusqu’à 12 PV.</div>'+
     '<div class="block"><h3>5. Attire les cristaux</h3>Certains monstres laissent des cristaux. Approche-toi pour les ramasser. Un violet vaut 1 fragment, un cyan en vaut 3. Améliore l’Aimant d’âme au sanctuaire ou lance un sort pour doubler sa portée pendant 1,5 s. Seuls les cristaux ramassés sont conservés à la fin de l’expédition.</div>'+
     '<div class="block"><h3>6. Choisis en chemin</h3>Après les lieux 2 et 4, touche le pouvoir affiché pour en choisir un autre. Avant le lieu 3, tu peux aussi remplacer le soin par le défi de l’Autel du sang. Sans intervention, les choix affichés s’appliquent à l’arrivée.</div>'+
     '<div class="block"><h3>7. Change de héros</h3>Touche le portrait en haut à gauche de l’accueil. L’Écho de Néri frappe plus fort. Celui d’Orin bloque aussi un coup pendant 1,2 s, toutes les 3,6 s. Dans Campagne, lance un duel pour essayer les deux héros contre le Colosse.</div>'+
     '<div class="block"><h3>8. Suis les lueurs</h3>La couleur et les losanges indiquent la rareté des pièces. Entre dans le rayon de ton Aimant d’âme pour les attirer. Entre deux lieux, ouvre la carte et touche une pièce pour la rejoindre. Le bilan ne conserve que le butin ramassé.</div>'+
     hint('Clavier · ZQSD, WASD ou flèches pour marcher. J pour frapper, Espace pour esquiver, K pour le sort, B pour le butin, M pour la carte, G pour le guidage, P pour le pouvoir, R pour la voie, Échap pour la pause.')+
     row(btn('book','Bestiaire'),btn('odds','Rareté du butin'),btn('back','Compris',true)),returnTo)
 }
 function settings(returnTo){
   const check=(k,s)=>'<label class="setting">'+s+'<input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'></label>';
   const range=(k,s)=>'<label class="setting">'+s+'<input type="range" min="0" max="1" step=".05" data-pref="'+k+'" value="'+prefs[k]+'"></label>';
   panel('settings','Yunz  ·  0.6.1','Réglages',check('muted','Couper le son')+range('music','Musique')+range('effects','Effets sonores')+range('ambient','Ambiance')+check('aim','Visée assistée')+check('left','Commandes gaucher')+check('reduced','Réduire les mouvements')+check('large','Texte agrandi')+check('low','Limiter à 30 images/s')+('vibrate' in navigator?check('vibe','Vibrations'):'')+
   hint(Profile.available?'Sauvegarde automatique dans ce navigateur.':'Stockage indisponible ou autre onglet actif. Exporte ta sauvegarde.')+
   row(btn('export','Exporter'),btn('import','Importer'))+row(btn('back','Terminé',true)),returnTo)
 }
 function leave(){panel('leave','Expédition','Quitter la partie ?',p('Tu garderas les '+Shards.total(data.run)+' fragments et les pièces déjà ramassées. Les pouvoirs temporaires seront perdus.')+row(btn('resume','Continuer',true),btn('abandon','Abandonner')),'pause-panel')}
 function confirmImport(){prev=back;panel('confirm','Sauvegarde','Restaurer la partie ?',p('Le fichier remplacera ta progression actuelle sur cet appareil.')+row(btn('accept','Restaurer',true),btn('cancel','Annuler')),'cancel')}
 return {depart,showDrop,finds,found,shiftPage,bulk,odds,home,port,heroes,duel,duelResult,clock,magnet,bag,detail,recycle,map,atlas,spells,icon,help,bestiary,animateBook,settings,toast,hide,reward,result,pause,leave,sound,confirmImport,get mode(){return mode},get back(){return back},get prev(){return prev}}
})();
