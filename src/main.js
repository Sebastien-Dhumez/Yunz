/* Adaptateurs du navigateur. Les entrées sont lues une fois par pas du jeu. */
(()=>{
 const $=s=>document.getElementById(s),data=Profile.data,sets=data.settings;
 let forgeOriginRun=null,forgeFromVillage=false;
 let heroReturn='home',lastResult=null,saveFind=false,bannerUntil=0,ending=false;
 let lastAttune=-Infinity,run=null,pendingImport='',pointers=new Map(),keys=new Set(),stick=null,jx=0,jy=0,
   tap=false,dash=false,wave=false,active=false,t0=0,acc=0,drawAt=0,seenRoom=0,wasTravel=false;
 const setText=(id,text)=>{if($(id).textContent!==String(text))$(id).textContent=text};
 const opts={passive:false};
 const ids={attack:'swing',wave:'cast',dash:'roll'};
 function clearStick(){
   stick=null;jx=jy=0;
   $('knob').style.removeProperty('left');$('knob').style.removeProperty('top');
   $('base').style.removeProperty('left');$('base').style.removeProperty('top')
 }
 function release(){
   keys.clear();pointers.clear();tap=dash=wave=false;clearStick();
   Object.values(ids).forEach(id=>$(id).classList.remove('pressed'))
 }
 function stop(){active=false;release();acc=0}
 function restoreGuide(){
   if(run.guide===undefined){View.nav=null;return}
   if(run.guide===6||run.guide>=Loot.FIRST){View.nav=World.guide(run,run.guide);return}
   if(!run.travel){View.nav=null;return}
   const chest=run.guide===-1?null:run.guide;
   if(!View.nav||View.nav.chest!==chest)View.nav=World.guide(run,chest)
 }
 function guide(target){
   if(!run||(!run.travel&&!run.completed))return;
   if(target===undefined){delete run.guide;View.nav=null}
   else{run.guide=target;restoreGuide()}
   Profile.save()
 }
 function rememberCards(){
   if(run.room===3&&run.cards.length)data.lastTrio=run.cards.slice()
 }
 function music(){Sound.scene(run.completed?'quiet':run.eclipse?(run.sunset?'dusk':'dawn'):run.belfry?'belfry':run.tower?'tower':run.room===5&&!run.travel?(run.phase===2?'rage':'boss'):run.loadout.area===4?'observatory':run.loadout.area===3?'forge':'sea')}
 function play(trialHero=null,trialArea=3,ascent=null,test=null){
   stop();UI.hide();
   // Le duel ne devient jamais data.run. Les sauvegardes périodiques et la
   // reprise après mise en veille restent celles de la campagne.
   const duel=trialHero!==null||!!test;
   if(!duel&&!ascent&&!data.run){
     let a=new Uint32Array(1);if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(a);else a[0]=Date.now()>>>0;
     data.run=Voyage.start(a[0],data.rank,data.lastTrio,RPG.snapshot(data));data.attempts++;
   }
   run=test||ascent||(duel?Voyage.practice(trialHero,trialArea):data.run);
   $('battle').classList.toggle('ascending',!!ascent);
   $('towerHud').hidden=!ascent||run.room===5;
   lastBonus=-1;
   $('battle').classList.toggle('practice',duel);
   $('battle').classList.toggle('onClock',!!(run.belfry||run.eclipse));
   const mage=run.loadout.hero===2;
   $('battle').classList.toggle('mage',mage);
   $('swing').querySelector('i').innerHTML=UI.icon(mage?'astral':'sword');
   $('swing').setAttribute('aria-label',mage?'Tirer une étoile':'Frapper');
   $('minimap').hidden=duel||!!ascent;$('wallet').hidden=duel;$('duelClock').hidden=!duel||!!test;$('leaveTest').hidden=!test;
   if(test){
     $('leaveTest').textContent=test.eclipse?'Éclipse':test.talentTrial?'Talents':test.belfry?'Clocher':test.hunt!==undefined?'Bestiaire':test.runeTrial?'Effets':test.fitting?'Tenues':'Forge';
     $('leaveTest').setAttribute('aria-label',test.eclipse?'Quitter le défi de l’Éclipse':test.talentTrial?'Retour aux talents':test.belfry?'Retour au clocher':test.hunt!==undefined?'Retour au bestiaire':test.runeTrial?'Retour aux effets':test.fitting?'Retour aux tenues':'Retour à la forge')
   }
   ending=false;bannerUntil=0;$('lootBanner').hidden=true;
   $('satchel').style.removeProperty('--tone');
   seenRoom=0;$('title').hidden=true;$('battle').hidden=false;
   View.clear();restoreGuide();if(!duel&&!ascent)rememberCards();View.avatar(run);
   $('cast').querySelector('i').innerHTML=UI.icon(run.loadout.skill==='nova'?'nova':'fire');
   $('cast').setAttribute('aria-label',run.loadout.skill==='nova'?'Nova funèbre':'Brasier');
   if(!run.age){
     if(run.eclipse)View.flash('Aube · La horde',.9);
     else if(run.talentTrial)View.flash(UI.talents.name,1);
     else if(run.belfry)View.flash('Le Clocher',.58);
     else if(run.hunt!==undefined)View.flash('Défi du bestiaire',.9);
     else if(run.runeTrial)View.flash('Essai mythique',1);
     else if(ascent)View.flash(Voyage.name(run),1.25);
     else if(run.room===1)View.flash(RPG.sectors[run.loadout.area].name)
   }
   sync();View.layout(run);View.draw(run,.1);if(!duel)Profile.save();music();
   if(ascent&&!run.age)Sound.sfx('ascent');
   active=true;t0=performance.now()
 }
 function pause(){if(!active)return;stop();Sound.scene('quiet');Profile.save();UI.pause(run)}
 function resume(){if(!run)return;UI.hide();release();restoreGuide();music();sync();active=true;t0=performance.now();acc=0}
 function home(){stop();Profile.save();run=null;UI.home();View.layout()}
 function finish(giveUp=false){
   if(!run)return;
   if(run.tower){
     stop();
     const t=Tower.finish(data,run);
     if(!t){home();return}
     Profile.save();
     if(t.lost){Sound.scene('lose');UI.tower.result(t)}
     else{Sound.scene('quiet');Sound.sfx('summit');UI.tower.rest()}
     return
   }
   if(run.eclipse){endEclipse(true);return}
   if(run.belfry){endBelfry(true);return}
   if(run.practice){
     stop();Sound.scene(run.stage==='won'?'win':'lose');if(run.fitting)return endTrial(run.stage==='won'?'Victoire · Duel terminé':'Défaite · Réessaie avec une autre tenue');
     if(run.hunt!==undefined){
       if(run.stage!=='won')return endTrial('Défaite · Réessaie');
       Profile.medal(run);
       return endTrial((run.untouched?'Or · Sans dégâts':'Argent · Victoire')+' · '+run.time.toFixed(1).replace('.',',')+' s')
     }
     if(run.talentTrial)return endTrial((run.stage==='won'?'Victoire':'Défaite')+' · '+UI.clock(run.time)+' · Essai terminé');
     if(run.runeTrial)return endTrial(run.stage==='won'?'Victoire · Trois vagues vaincues':'Défaite · Essaie une autre combinaison');
     if(run.testForge)UI.forge.verdict(run);else UI.duelResult(run);return
   }
   if(run!==data.run)return;stop();if(giveUp)run.stage='lost';
   const prize=RPG.finish(data,run);
   Profile.save();Sound.scene(run.stage==='won'?'win':'lose');
   if(prize.familiar)Sound.sfx('familiar');
   if(giveUp){
     home();
     if(prize.familiar)UI.toast('Corvin t’accompagnera dès la prochaine expédition.')
   }else{
     lastResult=prize;UI.result(run,prize);
     if(!prize.familiar){if(prize.prev<prize.level)Sound.sfx('level');else if(prize.loot.length)Sound.sfx('chest')}
   }
 }
 function choose(id){
   if(!run||!['power','route'].includes(UI.mode)||!Voyage.choose(run,id))return;
   Sound.sfx('select');rememberCards();Profile.save();
   if(id==='again'){UI.reward('power');return}
   seenRoom=0;resume();
   View.flash(id==='storm'?'Autel du sang · Défi':id==='calm'?'Voie du soin':Voyage.powers[id][0],1.2)
 }
 function endBelfry(finished){
   const trial=run;
   stop();run=null;BelfryGround.clear();UI.home();View.layout();
   if(!finished){UI.belfry.again();return}
   const award=Profile.watch(trial);
   UI.belfry.finish(trial,award);
   Sound.sfx(award?.unlocked?'wings':award?'chime':'hurt')
 }
 function endEclipse(finished){
   const trial=run;
   stop();run=forgeOriginRun;forgeOriginRun=null;
   EclipseGround.clear();UI.home();View.layout();
   if(finished)UI.eclipse.finish(trial);
   else UI.eclipse.lobby()
 }
 function endTrial(message){
   if(run.eclipse){endEclipse(false);return}
   if(run.belfry){endBelfry(false);return}
   const {fitting,runeTrial,hunt,talentTrial}=run;
   stop();run=forgeOriginRun;forgeOriginRun=null;
   UI.home();View.layout();
   if(talentTrial)UI.talents.show(message);
   else if(hunt!==undefined)UI.bestiary(hunt,message,UI.huntBack==='watchBack'?'watchBack':'home');
   else if(runeTrial)UI.runes.restore(message);else if(fitting)UI.showFit(message);else UI.forge.restore()
 }
 function command(key){
   if(['skies','attune','eclipse'].includes(UI.mode)){
     const v=UI.eclipse;
     if(key==='skyPlay'){
       const test=v.trial();
       if(test){forgeOriginRun=run;play(null,3,null,test)}
     }else if(!v.action(key)){
       if(v.origin==='roster'){Sound.scene('port',data.wins>0);UI.heroes(heroReturn)}
       else if(v.origin==='bilan'&&run&&lastResult){Sound.scene('quiet');UI.result(run,lastResult)}
       else home()
     }
     return
   }
   if(UI.mode==='talents'){
     const v=UI.talents;
     if(key==='back'){
       if(v.confirming){v.action('talentCancel');return}
       UI.eclipse.returnFromEditor(v.hero,v.slot);
     }else if(key==='talentTest'){
       const test=v.trial();
       if(test){forgeOriginRun=run;play(null,3,null,test)}
     }else v.action(key);
     return
   }
   if(key==='talents'){
     if(UI.mode==='heroes'){heroReturn=UI.back;UI.eclipse.open('roster')}
     else if(UI.mode==='result'&&run&&!run.practice&&lastResult)UI.eclipse.open('bilan',run.loadout.hero??0);
     else if(!UI.mode&&!run)UI.eclipse.open();
     return
   }
   if(key==='back'){if(UI.back)command(UI.back);return}
   if(key==='belfry'&&!UI.mode&&!run){Sound.sfx('chime');UI.belfry.open();return}
   if(key==='watchBack'&&!run){UI.belfry.show();return}
   if(key==='fountain'&&!UI.mode&&!run){
     const {shards,shells}=Profile.boat();
     if(!Profile.collect()){UI.port();return}
     Village.collect(shards,shells);UI.home();Sound.sfx('loot');
     UI.toast([shards&&'+'+shards+' fragment'+(shards===1?'':'s'),shells&&'+'+shells+' rune'+(shells===1?'':'s')].filter(Boolean).join(' · '));
     return
   }
   if(UI.mode==='belfry'){
     const v=UI.belfry;
     if(key==='watchStart'){
       const trial=Voyage.belfry(v.hero,RPG.snapshot(data,v.hero),data.rank);
       if(trial)play(null,3,null,trial)
     }else if(key==='watchAgain')v.again();
     else if(key==='watchGear')UI.bag(0,'watchBack');
     else if(key==='wearWings')v.toggle();
     else if(/^watchHero[0-2]$/.test(key))v.pick(+key.at(-1));
     else if(key==='study1'||key==='study2')UI.bestiary(key==='study1'?9:10,'','watchBack');
     else if(key==='home')home();
     return
   }
   if(key==='runes'&&UI.mode==='port'){UI.runes.open();return}
   if(UI.mode==='runes'&&key.startsWith('rune')&&key!=='runeTry'){UI.runes.action(key);return}
   if(key==='elements'){
     if(UI.mode==='pause'&&run)UI.elements.open('pause-panel',run);
     else if(UI.mode==='port'||UI.mode==='campaign')UI.elements.open(UI.mode==='campaign'?'map':'port');
     return
   }
   if((key==='myElements'||key==='demoElements')&&UI.mode==='elements'){UI.elements.toggle(key);return}
   if(key==='smithy'){
     forgeFromVillage=!UI.mode&&!run;
     if(forgeFromVillage||UI.mode==='port')UI.forge.open();
     if(UI.mode==='elements'&&UI.back!=='pause-panel')UI.forge.open(null,UI.elements.area);
     return
   }
   if(/^etch[0-9]+$/.test(key)&&UI.mode==='manage'){
     const id=Number(key.slice(4));
     if(data.stash.some(o=>o.id===id))UI.forge.open(id);
     return
   }
   if(key==='huntStart'&&UI.mode==='creatures'&&$('huntHero')){
     const test=Voyage.hunt(UI.huntHero,UI.folio,RPG.snapshot(data,UI.huntHero),data.rank);
     if(!test)return;
     forgeOriginRun=run;
     play(null,3,null,test);return
   }
   if(key==='smithTry'||key==='fitTry'||key==='runeTry'&&UI.mode==='runes'){
     const test=key==='runeTry'?UI.runes.trial():key==='fitTry'?UI.gearTrial():UI.forge.trial();
     if(!test)return;
     if(!run?.testForge)forgeOriginRun=run;
     play(null,3,null,test);return
   }
   if(key==='smithReturn'&&run?.testForge){
     endTrial();return
   }
   if(UI.mode==='smithy'){
     if(key==='smithExit'){
       const id=UI.forge.exit();
       if(id!==null)UI.detail(id);
       else if(forgeFromVillage)home();
       else UI.port();
       forgeFromVillage=false
     }else UI.forge.command(key);
     return
   }
   if(UI.gearCommand(key))return;
   const climb=key.match(/^(climb|retryClimb|bless)([0-2])$/);
   if(climb){
     const [,act,i]=climb;
     if(({climb:'spire',retryClimb:'spireEnd',bless:'spireCamp'})[act]!==UI.mode)return;
     const r=act==='bless'?Tower.next(data,Tower.choices(data.tower)[+i]):Tower.start(data,+i);
     if(r)play(null,3,r);
     return
   }
   if(/^seek[0-9]+$/.test(key)&&UI.mode==='atlas'&&run){
     const id=Number(key.slice(4));
     if(Loot.target(run,id)){guide(id);resume()}
     return
   }
   if(/^treasure[0-5]$/.test(key)&&UI.mode==='atlas'&&run?.travel){
     const n=+key.at(-1);if(run.found&(1<<n))return;
     guide(n);resume();View.flash('Vers le coffre · Stick pour annuler');return
   }
   if(/^hero[0-2]$/.test(key)&&UI.mode==='heroes'){
     if(RPG.hero(data,+key.at(-1))){Profile.save();Sound.sfx('select');UI.heroes(UI.back)}
     return
   }
   if(/^trial[0-2]$/.test(key)&&(UI.mode==='duel'||UI.mode==='lyra'||(UI.mode==='result'&&run?.practice))){
     const area=UI.mode==='duel'?UI.duelArea:UI.mode==='result'?run.loadout.area:3;
     play(+key.at(-1),area);return
   }
   if(/^tier[0-4]$/.test(key)&&UI.mode==='odds'){UI.odds(+key.at(-1));return}
   const dropAction=key.match(/^(found|wear|restore)([0-9]+)$/);
   if(dropAction){
     if(!run||run!==data.run||!['found','finds'].includes(UI.mode))return;
     const action=dropAction[1],id=Number(dropAction[2]);
     if(action==='found'){UI.found(id);return}
     if(UI.mode==='found'&&(action==='wear'?RPG.equipFind:RPG.restoreGear)(data,run,id,UI.selectedSlot())){
       Profile.save();Sound.sfx('select');View.avatar(run);sync();
       UI.finds();UI.toast(action==='wear'?'Pièce équipée':'Équipement de départ rétabli')
     }
     return
   }
   if(/^foe([0-9]|10)$/.test(key)){UI.bestiary(+key.slice(3));return}
   if(/^attune[0-2]$/.test(key)&&UI.mode==='magnet'){
     const now=performance.now();
     if(now-lastAttune>450&&Shards.upgrade(data,+key.at(-1))){
       lastAttune=now;Profile.save();Sound.sfx('magnet');UI.magnet()
     }
     return
   }
   const match=key.match(/^(area|item|equip|unequip|lock|forge|recycle|salvage)([0-9]+)$/);
   if(match){
     const cmd=match[1],id=Number(match[2]);
     if(cmd==='area'){if(RPG.sector(data,id)){Profile.save();UI.map();Sound.sfx('select')}return}
     if(cmd==='item'){UI.detail(id);return}
     if(cmd==='recycle'){UI.recycle(id);return}
     if(cmd==='salvage'&&UI.mode!=='recycle')return;
     if(cmd==='unequip'&&UI.mode!=='manage')return;
     if(RPG.change(data,cmd,id,['equip','unequip'].includes(cmd)?UI.selectedSlot():undefined)){
       Profile.save();Sound.sfx(cmd==='forge'?'forge':'select');
       if(cmd==='salvage'){UI.bag();UI.toast('Fragments récupérés')}
       else if(cmd==='equip'||cmd==='unequip'){
         UI.bag();
         UI.toast((cmd==='equip'?'Pièce équipée':'Pièce retirée')+(data.run?' pour le prochain départ':''))
       }else UI.detail(id)
     }
     return
   }
   switch(key){
     case 'tower':if(!active)UI.tower.lobby();break;
     case 'towerGuide':if(UI.mode==='spire')UI.tower.guide();break;
     case 'towerResume':
       if(UI.mode==='spire'&&data.tower?.run)play(null,3,data.tower.run);
       break;
     case 'nimbus':
       if(UI.mode==='spire'&&data.records.some(v=>v.floor>=5)){
         data.nimbus=!data.nimbus;Profile.save();UI.tower.lobby();
         if(data.nimbus)Sound.sfx('summit')
       }
       break;
     case 'towerStop':
       if(data.tower?.run&&['pause','spire'].includes(UI.mode))UI.tower.confirm(UI.mode==='pause'?'pause-panel':'tower');
       break;
     case 'towerEnd':
       if(['spireStop','spireCamp'].includes(UI.mode)&&data.tower){
         const summary=Tower.leave(data);
         stop();Profile.save();Sound.scene('win');UI.tower.result(summary)
       }
       break;
     case 'discoverLyra':
       if(UI.mode==='heroes'){heroReturn=UI.back;UI.lyra('lyraRoster')}
       break;
     case 'lyraRoster':UI.heroes(heroReturn);break;
     case 'useLyra':
       if(UI.mode==='lyra'&&RPG.hero(data,2)){
         Profile.save();Sound.sfx('select');
         if(data.run)UI.heroes(UI.back==='lyraRoster'?heroReturn:'home');else play()
       }
       break;
     case 'heroes':UI.heroes(UI.mode==='port'?'port':'home');break;
     case 'rival3':case 'rival4':
       if(UI.mode==='duel')UI.duel(UI.back,+key.at(-1));
       break;
     case 'duel':case 'observatory':{
       const from=UI.mode,area=run?.practice?run.loadout.area:key==='observatory'?4:3;
       if(run?.practice)home();
       UI.duel(({campaign:'map',heroes:'heroes',creatures:'foe'+(4+area)})[from]||'home',area);break}
     case 'book':UI.bestiary();break;
     case 'guide':UI.help();break;
     case 'map':UI.map();break;
     case 'contracts':{
       if(run?.practice||run?.tower)break;
       const back=active?'resume':UI.mode==='pause'?'pause-panel':'home';
       if(active){stop();Sound.scene('quiet');Profile.save()}
       UI.contracts(back);break}
     case 'companion':
       if(UI.mode==='contracts'&&data.companion!=='locked'){
         data.companion=data.companion==='on'?'off':'on';
         if(data.companion==='on')Sound.sfx('raven');
         Profile.save();UI.contracts(UI.back)
       }
       break;
     case 'trackBird':case 'trackChest':{
       const r=data.run;
       if(!r?.travel||!['atlas','contracts'].includes(UI.mode))break;
       const id=key==='trackBird'?(Contracts.anchor(r)?6:null):Contracts.nearestChest(r);
       if(id===null)break;
       if(!run)play();
       guide(id);resume();View.flash((id===6?'Corbeau':'Coffre')+' · Stick pour annuler');break}
     case 'atlas':{
       if(!run||run.practice||run.tower||run.stage!=='combat')return;
       const fromPause=UI.mode==='pause';if(active){stop();Sound.scene('quiet');Profile.save()}
       UI.atlas(fromPause,run);break}
     case 'walk':if(UI.mode==='atlas'&&run?.travel){guide(-1);resume()}break;
     case 'advance':
       if(active&&(run.travel||Loot.waiting(Loot.guardian(run)))){
         if(View.nav)guide();
         else {clearStick();guide(run.travel?-1:Loot.guardian(run).item.id)}
         sync()
       }
       break;
     case 'depart':{
       if(!run||run!==data.run||!run.completed||run.room!==5)break;
       const q=Loot.guardian(run);
       if(!Loot.waiting(q))break;
       stop();Profile.save();UI.depart(q.item);break
     }
     case 'conclude':
       if(UI.mode==='depart'&&run?.completed&&run.room===5){
         guide();ending=true;resume()
       }
       break;
     case 'power':case 'route':
       if(!active||!run.travel||(key==='power'?!run.cards.length:run.room!==3||run.route))break;
       stop();Sound.scene('quiet');Profile.save();UI.reward(key);break;
     case 'magnet':UI.magnet();break;
     case 'bag':
       if(!UI.mode&&!run)UI.bag(0,'home');
       else if(UI.mode==='port')UI.bag(0);
       else UI.bag();
       break;
     case 'bilan':if(lastResult&&run&&run.stage!=='combat')UI.result(run,lastResult);break;
     case 'compareDemo':if(UI.mode==='help')UI.demo(0,'guide');break;
     case 'bulk':if(['bag','detail','manage'].includes(UI.mode))UI.bulk();break;
     case 'melt':if(UI.mode==='bulk'){
       const pieces=RPG.recycleList(data);
       for(const piece of pieces)RPG.change(data,'salvage',piece.id);
       Profile.save();Sound.sfx('loot');UI.bag();UI.toast('Fragments récupérés')
     }break;
     case 'odds':UI.odds(2,({bag:'bag',finds:'finds',help:'guide'})[UI.mode]||'home');break;
     case 'finds':{
       if(!run||run!==data.run||run.stage!=='combat')return;
       const from=active?'resume':UI.mode==='pause'?'pause-panel':undefined;
       if(active){stop();Sound.scene('quiet');Profile.save()}
       $('lootBanner').hidden=true;$('satchel').style.removeProperty('--tone');
       UI.finds(from);break
     }
     case 'spells':UI.spells();break;
     case 'burst':case 'nova':
       if(key==='nova'&&data.rank<4)return;
       data.skill=key;Profile.save();UI.port();Sound.sfx('select');break;
     case 'home':home();break;
     case 'new':case 'play':play();break;
     case 'port':stop();run=null;UI.home();UI.port();View.layout();break;
     case 'pause':pause();break;
     case 'resume':resume();break;
     case 'help':UI.help(UI.mode==='pause'?'pause-panel':'home');break;
     case 'settings':UI.settings(UI.mode==='pause'?'pause-panel':UI.mode==='port'?'port':'home');break;
     case 'pause-panel':UI.pause(run);break;
     case 'sound':sets.muted=!sets.muted;UI.sound();Profile.save();break;
     case 'full':
       try{let p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p)p.catch(()=>UI.toast('Plein écran indisponible ici.'))}
       catch{UI.toast('Plein écran indisponible ici.')}break;
     case 'again':case 'storm':case 'calm':choose(key);break;
     case 'dye':case 'upgrade':case 'collect':
       if(Profile[key]()){Sound.sfx('loot');UI.port();UI.toast(key==='upgrade'?'Rang '+data.rank+' débloqué':key==='dye'?'Écharpe équipée':'Récolte ajoutée')};break;
     case 'leave':UI.leave();break;
     case 'abandon':finish(true);break;
     case 'export':{
       Profile.save();let url=URL.createObjectURL(new Blob([Profile.exportJSON()],{type:'application/json'})),a=document.createElement('a');
       a.href=url;a.download='Yunz_sauvegarde.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);break}
     case 'import':$('file').click();break;
     case 'cancel':pendingImport='';UI.settings(UI.prev);break;
     case 'accept':
       if(Profile.importJSON(pendingImport,Voyage.valid)){UI.sound();home();UI.toast('Partie restaurée')}
       else{UI.settings(UI.prev);UI.toast('Fichier invalide. Partie actuelle conservée.')}
       pendingImport='';break;
     default:if(/^p[0-5]$/.test(key))choose(Number(key[1]))
   }
 }
 $('file').onchange=async e=>{
   let f=e.target.files[0];e.target.value='';if(!f)return;
   if(f.size>1000000){UI.toast('Fichier trop volumineux.');return}
   try{pendingImport=await f.text();UI.confirmImport()}catch{UI.toast('Lecture impossible.')}
 };
 document.addEventListener('input',e=>{
   const n=e.target,k=n.dataset.pref;
   if(!k)return;
   sets[k]=n.type==='checkbox'?n.checked:Number(n.value);
   UI.sound();Profile.save()
 });
 document.addEventListener('click',e=>{
   let b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
   Sound.start();if(b.dataset.do!=='sound')Sound.sfx('click');command(b.dataset.do);
 });
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.code==='KeyC'&&!e.repeat&&(UI.mode==='contracts'||run&&!run.practice&&(active||UI.mode==='pause'))){
     e.preventDefault();command(UI.mode==='contracts'?'back':'contracts');return
   }
   if(e.code==='KeyB'&&!e.repeat&&run&&!run.practice&&(active||UI.mode==='finds'||UI.mode==='found')){
     e.preventDefault();command(active?'finds':'resume');return
   }
   if(e.code==='KeyM'&&(active||UI.mode==='atlas')&&!e.repeat){
     e.preventDefault();command(active?'atlas':'back');return
   }
   if(active&&(run.travel||run.completed)&&!e.repeat){
     const key=({KeyG:'advance',KeyP:'power',KeyR:'route'})[e.code];
     if(key){e.preventDefault();command(key);return}
   }
   if(e.code==='Escape'){
     e.preventDefault();if(e.repeat)return;
     if(active)pause();else if(UI.back)command('back');return;
   }
   if(!active)return;
   if(!['KeyW','KeyA','KeyS','KeyD','KeyZ','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyJ','KeyK','Space'].includes(e.code))return;
   e.preventDefault();keys.add(e.code);if(e.repeat)return;
   if(e.code==='Space')dash=true;if(e.code==='KeyK')wave=true;if(e.code==='KeyJ')tap=true
 });
 document.addEventListener('keyup',e=>keys.delete(e.code));
 const zone=$('stickzone');
 function track(e){
   if(stick?.id!==e.pointerId)return;const x=e.clientX-stick.x,y=e.clientY-stick.y,n=Math.hypot(x,y),range=stick.rad;
   const q=Math.max(range,n);jx=x/q;jy=y/q;$('knob').style.left=(50+jx*36)+'%';$('knob').style.top=(50+jy*36)+'%'
 }
 zone.addEventListener('pointerdown',e=>{
   if(!active||stick||e.button!==0)return;e.preventDefault();
   const rect=zone.getBoundingClientRect(),base=$('base').getBoundingClientRect(),r=base.width/2;
   let x=Voyage.clamp(e.clientX,rect.left+r*.75,rect.right-r*.75),y=Voyage.clamp(e.clientY,rect.top+r*.75,rect.bottom-r*.75);
   if(Math.hypot(e.clientX-(base.left+r),e.clientY-(base.top+r))<r*1.14){x=base.left+r;y=base.top+r}
   $('base').style.left=x-rect.left+'px';$('base').style.top=y-rect.top+'px';
   stick={id:e.pointerId,x,y,rad:r*.69};zone.setPointerCapture(e.pointerId);track(e)
 },opts);
 zone.addEventListener('pointermove',track);
 function push(e,key,node){
   if(!active||e.button!==0)return;e.preventDefault();Sound.start();
   if(key==='attack')tap=true;if(key==='dash')dash=true;if(key==='wave')wave=true;
   pointers.set(e.pointerId,key);$(ids[key]).classList.add('pressed');node.setPointerCapture(e.pointerId)
 }
 for(let [key,id] of Object.entries(ids))$(id).addEventListener('pointerdown',e=>push(e,key,$(id)),opts);
 $('board').addEventListener('pointerdown',e=>push(e,'attack',$('board')),opts);
 for(let type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
   let cmd=pointers.get(e.pointerId);if(cmd){pointers.delete(e.pointerId);if(![...pointers.values()].includes(cmd))$(ids[cmd]).classList.remove('pressed')}
   if(stick?.id===e.pointerId)clearStick()
 });
 function read(){
   if(ending)return {x:0,y:0,finish:true};
   let down=(...ks)=>+ks.some(k=>keys.has(k));
   const a={x:jx+down('KeyD','ArrowRight')-down('KeyA','KeyQ','ArrowLeft'),y:jy+down('KeyS','ArrowDown')-down('KeyW','KeyZ','ArrowUp'),
    attack:tap||keys.has('KeyJ')||[...pointers.values()].includes('attack'),dash,wave,aim:sets.aim};
   if(View.nav){
     if((View.nav.gear&&run.guide!==View.nav.gear)||(View.nav.raven&&run.guide!==6))View.nav=null;
     else if((!run.travel&&!run.completed)||Math.hypot(a.x,a.y)>.12)guide();
     else{
       let p=World.aim(View.nav,run),d=Voyage.dist(run,p);
       if(d<5)guide();
       else{a.x=(p.x-run.x)/d;a.y=(p.y-run.y)/d}
     }
   }
   tap=dash=wave=false;return a
 }
 const sfx={crit:'crit',starfall:'starfall',orbit:'orbit',guard:'guard',block:'block',furnace:'furnace',drop:'drop',pickup:'pickup',magnet:'magnet',nova:'nova',hurt:'hurt',wave:'wave',impact:'hit',dash:'dash',perfect:'perfect',echo:'echo',zap:'zap',clear:'loot',heal:'heal',stun:'perfect',phase:'crack',slam:'crack'};
 function event(tag,x,y,n,b){
   View.cue(tag==='banish'?'death':tag,x,y,n,tag==='phase'?run.loadout.area:b,run);
   if(tag==='star'||tag==='starEcho'||tag==='talent')Sound.sfx(tag,n);
   else if(tag==='death'||tag==='banish')Sound.sfx('kill',b);
   else if(tag==='dive'||tag==='toll'||tag==='interrupt')Sound.sfx(tag,n);
   else if(tag==='revive')Sound.sfx(tag,b);
   else if(tag==='wind'&&['dive','toll','revive'].includes(n))Sound.sfx(n+'Wind',b);
   else if(tag==='swing')Sound.sfx('swing'+n);
   else if(tag==='wind')Sound.sfx(n==='starfall'||n==='orbit'?'astralWind':n);
   else if(tag==='affix'&&['block','shield','dodge'].includes(n))Sound.sfx(n==='dodge'?'perfect':'block');
   else if(sfx[tag])Sound.sfx(sfx[tag]);
   if(tag==='belfry'){
     Sound.sfx('perfect');
     View.flash(n==='evaded'?'Piqué évité !':'Rituel déjoué !',.76)
   }
   if(tag==='gearDrop')saveFind=true;
   if(run.tower&&(tag==='spawn'||tag==='pickup'))saveFind=true;
   if(tag==='gear'){
     Sound.sfx('gear'+n.tier);
     UI.showDrop(n);bannerUntil=run.time+2.7;
     // Attendre la fin du pas de simulation pour que la sauvegarde ne
     // contienne pas le monstre vaincu parmi les adversaires actifs.
     saveFind=true
   }
   if(tag==='pickup'&&!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     $('cash').parentNode.animate?.([{boxShadow:'0 0 15px #e392ff',color:'#fff'},{boxShadow:'0 0 0 transparent'}],{duration:350})
   }
   if(tag==='arrive'){
     View.nav=null;View.flash(b?'Pouvoir · '+b:Voyage.name(run));music();Profile.save()
   }
   if(tag==='raven'){
     if(View.nav?.raven)View.nav=null;
     Sound.sfx('raven');View.flash('Corbeau doré · '+n+' / 2');saveFind=true
   }
   if(tag==='contract'){
     const task=Contracts.list(run)[n];
     Sound.sfx('contract');
     View.flash(task.name+' · +'+task.bonus+' fragments',1.85);
     saveFind=true
   }
   if(tag==='chest'){
     if(View.nav?.chest===n)View.nav=null;
     Sound.sfx('chest');Profile.save()
   }
   if(tag==='clear'){
     if(n===1&&!Profile.unlockBoat())View.flash('Lieu libéré · +20 fragments',1);
     if(n===2){View.flash('Butin garanti · +20 fragments',1.25);Sound.sfx('chest')}
     if(n===3&&run.route==='storm')View.flash('Griffe du spectre · Écho +15 %');
     if(n===5){music();Profile.save()}
   }
   if(tag==='phase'&&!run.tower&&!run.eclipse)Sound.scene('rage');
   if(tag==='sunset'){
     music();Sound.sfx('sunset');View.flash('Crépuscule · Le Veilleur',1.25)
   }
   if(tag==='stage'){
     if(n==='won'||n==='lost')finish();
     else{rememberCards();Profile.save()}
   }
 }
 function updateSkill(id,t,max){
   let el=$(id);el.classList.toggle('cool',t>0);let v=t>0?Math.ceil(t):'';
   if(el.querySelector('span').textContent!==String(v))el.querySelector('span').textContent=v;
   if(t>0)el.style.setProperty('--cd',(t/max*360)+'deg')
 }
 function travelHud(r){
   const showPower=r.travel&&r.cards.length>0,showWay=r.travel&&r.room===3&&!r.route;
   const prize=Loot.guardian(r),atEnd=!!Loot.waiting(prize)&&!ending;
   $('advance').hidden=!r.travel&&!atEnd;
   $('depart').hidden=!atEnd||r.clearing>0;
   $('crossroads').hidden=!(showPower||showWay||!$('depart').hidden);
   if(!r.travel&&!atEnd)return;
   $('pickWay').hidden=!showWay;$('pickPower').hidden=!showPower;
   if(showPower){
     const [label,,symbol]=Voyage.powers[r.cards[0]];
     if($('powerTitle').textContent!==label){
       setText('powerTitle',label);$('powerIcon').innerHTML=UI.icon(symbol)
     }
   }
   const guided=!!View.nav;
   $('advance').classList.toggle('guided',guided);
   const target=View.nav||(atEnd?prize:World.goal(r));
   setText('walkDistance',Math.ceil(Voyage.dist(r,target)/10)+' m');
   setText('walkLabel',guided?(View.nav.raven?'Corbeau · Arrêter':View.nav.gear?'Butin · Arrêter':View.nav.chest!=null?'Coffre · Arrêter':'Arrêter'):atEnd?'Rejoindre le butin':'Rejoindre')
 }
 let lastBonus=-1;
 function sync(){
   const r=run;
   const amount=r.finds?.length||0;
   $('satchel').hidden=!amount||!!r.practice;
   setText('findCount',amount);
   if(r.time>bannerUntil||Voyage.pending(r)||r.completed&&Loot.waiting(Loot.guardian(r)))$('lootBanner').hidden=true;
   if(View.nav?.gear&&r.guide!==View.nav.gear)View.nav=null;
   if(seenRoom!==r.room||wasTravel!==r.travel){
     seenRoom=r.room;wasTravel=r.travel;
     $('boss').hidden=r.room!==5||r.travel;$('progress').hidden=r.room===5&&!r.travel;
     setText('bossName',RPG.sectors[r.loadout.area].boss);setText('where',Voyage.name(r));$('steps').innerHTML=[1,2,3,4,5].map(i=>'<i class="'+(i===r.room?'now':i<r.room?'passed':'')+'"></i>').join('');
   }
   if(r.tower){
     $('progress').hidden=true;
     if(r.room===5)setText('bossName',r.tower+' · '+RPG.sectors[r.loadout.area].boss);
     else{
       setText('floorName','Étage '+r.tower+' · '+Tower.rules[r.rule][0]);
       setText('floorInfo',r.completed?'Étage franchi':'Vague '+Math.max(1,r.wave)+'/3 · '+((data.tower?.score||0)+Tower.aliveScore(r))+' pts')
     }
   }
   if(r.completed&&!r.practice&&!r.tower){
     $('boss').hidden=true;$('progress').hidden=false;setText('where','Gardien vaincu')
   }
   setText('hpText',r.hp+' / '+r.maxHP+' PV');$('hp').style.width=r.hp/r.maxHP*100+'%';if(r.practice)setText('duelClock',UI.clock(r.time));
   else if(r.tower)setText('cash',r.collected);
   else{
     const bonus=Contracts.reward(r);
     setText('cash',Shards.total(r)+bonus);
     if(lastBonus!==bonus){
       lastBonus=bonus;
       const n=Contracts.count(r);
       setText('met',n+'/3');
       $('progress').setAttribute('aria-label','Contrats de Vesper · '+n+' sur 3');
       $('contractsHud').classList.toggle('allDone',n===3)
     }
   }
   if(r.eclipse||r.belfry||r.hunt!==undefined||r.runeTrial){
     $('progress').hidden=true;$('boss').hidden=false;
     const last=r.wave===r.queue.length;
     if(r.eclipse){
       setText('bossName',(r.sunset?'2/2 · Crépuscule':'1/2 · Aube')+' · '+UI.clock(r.time))
     }else if(r.belfry){
       const mark=last?r.belfry.silenced:r.belfry.evaded;
       setText('bossName',(last?'2/2 · Sonneur':'1/2 · Gargouille')+(mark?' ✓':'')+' · '+UI.clock(r.time))
     }else setText('bossName',r.hunt!==undefined?UI.huntName:last?RPG.sectors[0].boss:'Essai · Vague '+Math.max(1,r.wave)+' / '+r.queue.length);
     const hp=r.enemies.reduce((n,e)=>n+Math.max(0,e.hp),0);
     $('boss').querySelector('.bar div').style.width=(r.waveHP?Math.min(1,hp/r.waveHP)*100:100)+'%'
   }else if(r.room===5)$('boss').querySelector('.bar div').style.width=(r.enemies.length?r.enemies[0].hp/r.enemies[0].max*100:r.wave?0:100)+'%';
   updateSkill('roll',r.cd,r.travel?.56:r.stats.dash);updateSkill('cast',r.wd,Voyage.cooldown(r));
   travelHud(r);
   let tip='';
   if(r.travel||r.completed){setText('tip','');return}
   const guard=r.loadout.hero===1,chains=r.enemies[0];
   const warning=r.enemies.find(e=>e.state==='wind'&&e.kind==='dive')||
     r.enemies.find(e=>e.state==='wind'&&(e.kind==='revive'||e.kind==='toll'));
   if(warning?.kind==='dive')tip='Quitte le cercle violet !';
   else if(warning?.kind==='revive')tip='Interromps le Sonneur avec ton sort !';
   else if(warning?.kind==='toll')tip='Esquive à travers l’onde !';
   else if(chains?.kind==='starfall'&&chains.state==='wind')tip='Glisse-toi entre les rayons !';
   else if(chains?.kind==='orbit'&&chains.state==='wind')tip='Évite l’anneau rouge !';
   else if(chains?.kind==='chains'&&chains.state==='wind')tip='Place-toi entre les chaînes !';
   else if(r.belfry){
     if(r.wave<2)tip=r.wave&&!r.enemies.length?'Le Sonneur approche…':r.belfry.evaded?'Piqué évité · Termine la vague':'Sors du cercle ou interromps le piqué';
     else tip=r.belfry.silenced?'Rituel déjoué · Termine la vague':r.enemies.some(e=>e.raised||e.raisedOnce)?'Sentinelle ranimée · Termine la vague':'Vise le Sonneur avant la résurrection'
   }
   else if(r.eclipse&&r.sunset&&r.wave<2)tip='Sort et esquive rechargés';
   else if(r.eclipse&&r.sunset&&r.time-r.sunsetAt<5)tip='Bats le Veilleur et ses gardes';
   else if(r.talentTrial)tip=UI.talents.hint;
   else if(r.hunt!==undefined&&r.time>5&&!r.sigil.length)tip=r.untouched?'Or · Aucune perte de PV':'Argent · Remporte le combat';
   else if(r.guard>0)tip='Écho protecteur · Garde active';
   else if(r.sigil.length)tip='Sors du sceau rouge !';
   else if(r.magnetTime>0&&!r.practice)tip='Aimant ×2  ·  '+Shards.radius(r)/10+' m';
   else if(r.tower&&r.room!==5&&r.age<7)tip=Tower.rules[r.rule][1];
   else if(!amount&&r.ground?.some(q=>Loot.waiting(q)&&q.age>.5&&Voyage.dist(r,q)<155))tip='Approche-toi de la lueur pour récupérer l’équipement';
   else if(!r.collected&&r.crystals.some(g=>g.flight<0&&g.age>.6&&Voyage.dist(r,g)<140))tip='Approche-toi des cristaux pour les attirer';
   else if(r.loadout.hero===2&&(r.room===1||r.practice)&&!r.usedEcho&&r.age<11){
     const touch=matchMedia('(pointer:coarse)').matches;
     if(!r.last)tip=touch?'Maintiens l’étoile turquoise pour tirer':'Maintiens J pour tirer';
     else if(r.combo===3||r.age>5)tip=touch?'Après la salve, esquive pour la répéter':'Après la salve, Espace pour ton Écho';
     else tip='Troisième tir · Trois étoiles'
   }
   else if(r.room===1&&r.age<9&&!r.kills&&r.loadout.hero!==2)tip=matchMedia('(pointer:coarse)').matches?'Approche-toi et maintiens le bouton rouge':'Déplace-toi avec les flèches et maintiens J';
   else if((r.room===1||r.practice)&&!r.usedEcho&&guard)tip=matchMedia('(pointer:coarse)').matches?'Frappe puis esquive pour lever le bouclier':'Frappe puis appuie sur Espace pour te protéger';
   else if((r.room===1||r.practice)&&!r.usedEcho)tip=matchMedia('(pointer:coarse)').matches?'Frappe puis esquive avec le bouton violet':'Frappe puis appuie sur Espace pour ton Écho';
   else if(r.tower)tip='';
   else if(r.room===2&&!r.usedWave)tip=matchMedia('(pointer:coarse)').matches?'Bouton orange · Lance ton sort':'Appuie sur K pour lancer ton sort';
   else if(r.room===5&&r.age<6)tip='Esquive au dernier instant pour renforcer ton Écho';
   else if(r.enemies.some(e=>e.state==='wind'&&e.timer<.25&&Voyage.dist(r,e)<94)&&!r.cd)tip='Esquive !';
   else if(r.eclipse)tip=Skies.summary(r.loadout.talents);
   else if(r.practice)tip='Entraînement · '+RPG.heroes[r.loadout.hero];
   else if(innerHeight>=innerWidth)tip='Horde '+Math.max(1,r.wave)+' / '+r.queue.length+'   ·   Lieu '+r.room+' / 5';
   setText('tip',tip)
 }
 function frame(now){
   let elapsed=Math.min(.09,(now-t0)/1000);t0=now;
   if(active){
     const current=run;
     acc+=Math.max(0,elapsed);
     while(acc>=Voyage.DT&&active){
       acc-=Voyage.DT;Voyage.step(run,read(),event);
       if(saveFind){saveFind=false;if(run===data.run||run===data.tower?.run)Profile.save()}
     }
     // Un essai terminé a déjà rendu la main au menu ou à la partie suspendue.
     if(run===current&&(!sets.low||now-drawAt>=31||!active)){
       sync();View.draw(run,Math.min(.08,(now-drawAt)/1000));drawAt=now
     }
   }else if(['bag','finds','detail','found','example','fitting'].includes(UI.mode)){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?83:40)){
       UI.animateGear(now/1000);drawAt=now
     }
   }else if(UI.mode==='smithy'||UI.mode==='elements'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?83:33)){
       (UI.mode==='elements'?UI.elements:UI.forge).animate(now/1000);drawAt=now
     }
   }else if(UI.mode==='spire'||UI.mode==='spireEnd'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?100:55)){
       UI.tower.animate(now/1000);drawAt=now
     }
   }else if(UI.mode==='duel'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?85:55)){
       UI.animateDuel(now/1000);drawAt=now
     }
   }else if(UI.mode==='contracts'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?65:33)){
       UI.animateContracts(now/1000);drawAt=now
     }
   }else if(UI.mode==='lyra'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?65:33)){
       UI.animateLyra(now/1000);drawAt=now
     }
   }else if(UI.mode==='skies'||UI.mode==='eclipse'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?100:55)){
       UI.eclipse.animate(now/1000);drawAt=now
     }
   }else if(UI.mode==='talents'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?84:40)){
       UI.talents.animate(now/1000);drawAt=now
     }
   }else if(UI.mode==='belfry'){
     if(!sets.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-drawAt>(sets.low?82:40)){
       UI.belfry.animate(now/1000);drawAt=now
     }
   }else if(UI.mode==='creatures'){if(!sets.reduced&&now-drawAt>70){UI.animateBook(now/1000);drawAt=now}}
   else if(!UI.mode&&!$('title').hidden)Village.frame(now)
   requestAnimationFrame(frame)
 }
 function resize(){
   if(!$('title').hidden)Village.resize();
   if(!View.layout(run))return;
   release();
   if(run)View.draw(run,0)
 }
 function background(){pause();release();Profile.background();Sound.suspend()}
 function foreground(){Profile.foreground();Sound.resume();if(UI.mode==='port')UI.port();if(!run&&!UI.mode)UI.home();resize()}
 window.addEventListener('pagehide',background);
 window.addEventListener('pageshow',foreground);
 window.addEventListener('resize',resize);
 window.addEventListener('blur',()=>{release();pause()});
 document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
 $('full').hidden=!document.fullscreenEnabled;
 if(data.run&&!Voyage.valid(data.run)){data.run=null;UI.toast('La progression du sanctuaire a été conservée.')}
 if(data.tower&&!Tower.valid(data.tower,data.records,Voyage.valid)){
   data.tower=null;Profile.save();UI.toast('Ascension invalide. Tes gains et tes records sont conservés.')
 }
 UI.sound();UI.home();View.layout();
 if(location.hash==='#talents')UI.eclipse.open();
 if(location.hash==='#eclipse')UI.eclipse.open('home',data.hero,true);
 if(location.hash==='#clocher')UI.belfry.open();
 if(location.hash==='#bestiaire'||location.hash==='#gargouille')UI.bestiary(9,'','home');
 if(location.hash==='#sonneur')UI.bestiary(10,'','home');
 if(location.hash==='#effets')UI.runes.open();
 if(location.hash==='#elements')UI.elements.open('port',null,true);
 if(location.hash==='#forge')UI.forge.open();
 if(location.hash==='#tour')UI.tower.lobby();
 if(location.hash==='#contrats')UI.contracts();
 if(location.hash==='#lyra')UI.lyra();
 if(location.hash==='#duel')UI.duel();
 if(location.hash==='#observatoire')UI.duel('home',4);
 if(location.hash==='#butin')UI.odds(2,'home');
 if(location.hash==='#comparaison')UI.demo();
 if(location.hash==='#equipement')UI.bag(0);
 if(location.hash==='#tenues')UI.fitting();
 if(!Profile.available)UI.toast('Stockage local indisponible. Pense à exporter ta partie.');
 setInterval(()=>{Profile.heartbeat()},5000);
 requestAnimationFrame(frame)
})();
