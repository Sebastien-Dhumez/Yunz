/* Aube et Crépuscule sont propres à chaque héros. Les prêts ne quittent
   jamais le défi, la campagne continue d'utiliser son instantané de départ. */
const Skies=(()=>{
 const names=['Aube','Crépuscule'],paths=['Attaque','Écho','Sort'];
 const rank=(m,b)=>RPG.talents.spent((m>>(b*3))&7);
 function preset(slot,budget){
   const first=(1<<Math.min(3,budget))-1,rest=(1<<Math.max(0,budget-3))-1;
   return (first<<(slot?0:6))|(rest<<3)
 }
 const span=cs=>(Math.floor(cs/6000)?Math.floor(cs/6000)+' min ':'')+
   ((cs%6000)/100).toFixed(2).replace('.',',')+' s';
 const summary=m=>paths.map((name,b)=>rank(m,b)?name+' '+rank(m,b):'').filter(Boolean).join(' · ');
 return {names,paths,rank,preset,span,summary}
})();

function EclipseUI({$,data,panel,icon,btn,talents}){
 const T=RPG.talents,{names,paths,rank,preset,span,summary}=Skies;
 const budget=()=>T.budget(RPG.progression(data.xp).level);
 const current=()=>T.active(data,hero),mask=s=>T.mask(data,hero,s);
 const free=s=>budget()-T.spent(mask(s));
 const available=s=>free(s)+(free(s)>1?' points libres':' point libre');
 const time=()=>data.eclipse?.[hero]||0;
 const name=()=>RPG.heroes[hero];
 const stageMask=s=>mask(s)||preset(s,budget());
 const status=msg=>'<div class="ecNote" role="status">'+(Profile.available?msg:'Sauvegarde locale indisponible.')+'</div>';
 let hero=0,origin='home',screen='',target=-1;
 function banner(i){
   return '<canvas id="ecSky'+i+'" width="'+(i===2?480:240)+'" height="'+(i===2?100:70)+'" aria-hidden="true"></canvas>'
 }
 function emblem(i){
   return '<canvas id="ecIcon'+i+'" width="40" height="40" aria-hidden="true"></canvas>'
 }
 function animate(t){
   const still=data.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   for(let i=0;i<3;i++){
     const c=$('ecSky'+i);
     if(c)EclipseArt.banner(c.getContext('2d'),c.width,c.height,i,still?0:t,still)
   }
 }
 function paint(){
   const gear=RPG.snapshot(data,hero).gear;
   for(let i=0;i<3;i++){
     const canvas=$('ecIcon'+i);
     if(canvas)EclipseArt.icon(canvas.getContext('2d'),i);
     const ctx=$('ecHero'+i)?.getContext('2d');
     if(ctx){
       ctx.imageSmoothingEnabled=false;
       Sprites.hero(ctx,20,39,.2,{hero:i,gear,dir:1.55,attack:-1,blue:data.blue,reduced:true})
     }
   }
   animate(0)
 }
 function roster(){
   return '<div class="stHeroes" role="group" aria-label="Choisir le héros à préparer">'+RPG.heroes.map((h,i)=>
     '<button data-do="skyPick'+i+'" id="ecPick'+i+'" aria-pressed="'+(hero===i)+'"><canvas id="ecHero'+i+
     '" width="42" height="42" aria-hidden="true"></canvas>'+h+'</button>').join('')+'</div>'
 }
 function card(s){
   const m=mask(s),active=s===current();
   const ranks=paths.map((p,b)=>{
     const n=rank(m,b);
     return '<div class="ecTrack" aria-label="'+p+' '+n+' sur 3"><span>'+p+'</span><span class="ecPips" aria-hidden="true">'+
       [0,1,2].map(j=>'<i class="'+(j<n?'lit':'')+'"></i>').join('')+'</span></div>'
   }).join('');
   return '<section class="ecCard sky'+s+(active?' chosen':'')+'" aria-label="'+names[s]+(active?' active':'')+'">'+
     '<div class="ecTitle">'+banner(s)+'<h3>'+names[s]+'</h3></div><strong>'+available(s)+'</strong>'+
     '<div class="ecTracks">'+ranks+'</div>'+
     '<button class="ecEdit" data-do="skyEdit'+s+'" id="ecEdit'+s+'" aria-label="Modifier '+names[s]+'">Modifier</button>'+
     (active?'<div class="ecActive">✓ Active</div>':'<button class="ecActivate" data-do="skyAsk'+s+'" id="ecAsk'+s+'" aria-label="Activer '+names[s]+'">Activer</button>')+'</section>'
 }
 function overview(msg=''){
   screen='overview';target=-1;EclipseGround.clear();
   const note=msg||(data.run?'Les changements s’appliqueront au prochain départ.':'Une seule configuration active par héros.');
   const challenge='<button id="ecChallenge" data-do="skyChallenge">'+emblem(2)+
     '<span><b>Défi de l’Éclipse</b><small>'+(time()?'Record de '+name()+' · '+span(time()):'Deux vagues, deux configurations')+'</small></span></button>';
   panel('skies','Talents des héros','Constellations',
     '<div class="ecPair">'+card(0)+card(1)+'</div><div class="ecControls">'+roster()+
     '<div class="ecGuide"><b>'+name()+' · Niv. '+RPG.progression(data.xp).level+'</b>'+status(note)+'</div>'+
     challenge+'</div>',origin,true);
   paint();Sound.scene('talents')
 }
 function open(from='home',id=data.hero,challenge=false){
   hero=id;origin=from;
   if(challenge)lobby();else overview()
 }
 function returnFromEditor(id,s){
   hero=id;overview();$('ecEdit'+s).focus({preventScroll:true})
 }
 function confirm(s){
   if(s===current())return;
   screen='switch';target=s;
   const old=mask(current()),next=mask(s),nodes=T.nodes(hero);
   function changes(i,title,bits){
     const rows=nodes.map((n,j)=>T.has(bits,j)?'<span>'+n.name+'</span>':'').join('');
     return '<section class="ecChanges sky'+i+'"><h3>'+emblem(i)+title+'</h3>'+
       '<div>'+(rows||'Aucun talent')+'</div></section>'
   }
   panel('attune',name()+' · '+names[current()]+' / '+names[s],'Activer '+names[s]+' ?',
     '<div class="ecDiff">'+changes(current(),'Retirés',old&~next)+changes(s,'Ajoutés',next&~old)+'</div>'+
     status(!next?'Cette configuration est vide. Tu partiras sans talent.':
       old===next?'Les deux configurations sont identiques.':(free(s)?available(s)+' · ':'')+'Ton autre configuration reste disponible.')+
     '<div class="ecButtons">'+btn('skyCancel','Annuler')+btn('skyApply','Confirmer',true)+'</div>','backToSkies');
   paint()
 }
 function phase(s,result){
   const m=stageMask(s),loan=!mask(s);
   const detail=result?(s&&!result.switched?'Non atteinte':span(s?result.cs-result.split:result.split)):
     s?'Le Veilleur et ses deux gardes':'Quatre sentinelles et deux vampires';
   return '<div class="ecPhase sky'+s+'">'+emblem(s)+'<div><b>'+names[s]+'</b> <span>'+
     (result?'':loan?'Prêt':'Tes talents')+'</span><small>'+detail+'</small>'+
     (!result?'<strong>'+summary(m)+'</strong>':'')+'</div></div>'
 }
 function lobby(result=null){
   screen=result?'result':'lobby';target=-1;
   const title=result?(result.won?'Victoire':'Défaite'):'Défi de l’Éclipse';
   const over=result?'Éclipse · '+name()+' · '+span(result.cs):'Contre la montre';
   const note=result?(result.best?'Nouveau record pour '+name()+' !':result.won?'Deux vagues vaincues.':'Garde ton esquive pour éviter une charge.'):
     (!mask(0)||!mask(1)?'Les configurations vides reçoivent des talents pour ce défi uniquement.':'À la seconde vague, ton sort et ton esquive se rechargent.');
   const record=time()?'Record · '+span(time()):'Aucun record';
   panel('eclipse',over,title,
     '<section class="ecJourney">'+banner(2)+'<div class="ecPhases">'+phase(0,result)+phase(1,result)+'</div></section>'+
     '<section class="ecControls">'+(result?'':roster())+'<div class="ecRecord">'+icon('crown')+record+'</div>'+
     status(note)+'<div class="ecButtons">'+btn('skyPlan','Talents')+btn('skyPlay',result?'Réessayer':'Combattre',true)+'</div></section>',
     'backToSkies',true);
   paint();
   EclipseGround.warm($('ecSky2').getContext('2d'));
   if(!result)Sound.scene('talents')
 }
 function trial(){
   if(screen!=='lobby'&&screen!=='result')return null;
   const kit=RPG.snapshot(data,hero);
   kit.talents=stageMask(0);
   return Voyage.eclipse(kit,data.rank,stageMask(1))
 }
 function finish(r){
   if(!r?.eclipse||!['won','lost'].includes(r.stage))return;
   const won=r.stage==='won',cs=Math.round(r.time*100);
   hero=r.loadout.hero;
   const best=won&&T.record(data,hero,r.time);
   if(best)Profile.save();
   lobby({won,cs,best,switched:r.sunset,split:r.sunset?Math.round(r.sunsetAt*100):cs});
   Sound.scene(won?'win':'lose')
 }
 function action(k){
   if(k==='back'){
     if(screen==='overview')return false;
     const last=target;
     overview();
     $(last<0?'ecChallenge':'ecAsk'+last)?.focus({preventScroll:true});
     return true
   }
   if(k==='skyCancel'&&screen==='switch')return action('back');
   if(k==='skyApply'&&screen==='switch'&&target!==current()&&T.activate(data,hero,target)){
     Profile.save();Sound.sfx('attune',target);
     overview(names[target]+' activée pour '+name()+'.'+(data.run?' Expédition en cours inchangée.':''));
     $('ecEdit'+current()).focus({preventScroll:true});
     return true
   }
   if((screen==='overview'||screen==='lobby')&&/^skyPick[0-2]$/.test(k)){
     const next=+k.at(-1);
     if(next!==hero){
       hero=next;
       if(screen==='lobby')lobby();else overview();
       $('ecPick'+hero).focus({preventScroll:true})
     }
   }
   if(screen==='overview'){
     if(/^skyEdit[01]$/.test(k))talents.open('skies',hero,+k.at(-1));
     if(/^skyAsk[01]$/.test(k))confirm(+k.at(-1));
     if(k==='skyChallenge')lobby()
   }else if(k==='skyPlan'&&(screen==='lobby'||screen==='result'))overview();
   return true
 }
 return {open,returnFromEditor,trial,lobby,finish,action,animate,get origin(){return origin}}
}
