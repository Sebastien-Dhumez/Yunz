/* Le héros du défi est local au panneau, sans effet sur la prochaine campagne.
   Au retour, le bilan n'a besoin que du temps et des deux objectifs. */
function BelfryUI({$,data,panel,icon,btn}){
 let hero=0,result=null,kit=null;
 const time=cs=>cs?(cs>=6000?Math.floor(cs/6000)+' min ':'')+((cs%6000)/100).toFixed(2).replace('.',',')+' s':'—';
 const earned=()=>data.watch.full.some(Boolean);
 const reduced=()=>data.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function goal(i,label,detail,completed){
   const state=result?completed?'done':result.wave>=i?'missed':'':'';
   const mark=state==='done'?'✓':state==='missed'?'×':i;
   return '<button class="watchGoal '+state+'" data-do="study'+i+'" aria-label="Bestiaire · '+label+
     (state==='done'?' · Réussi':state==='missed'?' · Manqué':'')+'">'+
     '<b>'+mark+'</b><span><strong>'+label+'</strong>'+detail+'</span>'+icon('book')+'</button>'
 }
 function toggleLabel(){
   const b=$('wearWings');
   if(!b)return;
   b.textContent=data.watch.wings?'Masquer':'Porter';
   b.setAttribute('aria-pressed',String(data.watch.wings));
   b.setAttribute('aria-label',b.textContent+' les Ailes du guet')
 }
 function animate(t){
   const still=reduced();if(still)t=0;
   const scene=$('watchScene');
   if(!scene)return;
   BelfryArt.draw(scene.getContext('2d'),scene.width,scene.height,t,still);
   const preview=$('watchLook'),c=preview.getContext('2d');
   c.clearRect(0,0,preview.width,preview.height);
   c.imageSmoothingEnabled=false;
   const o={hero,gear:kit.gear,blade:kit.blade,dir:1.55,blue:data.blue,attack:-1,low:data.settings.low,reduced:still,village:true};
   if(!earned()||data.watch.wings)WatchWings.draw(c,48,49,t,o);
   Sprites.hero(c,48,49,t,o)
 }
 function pick(i){
   if(!RPG.isHero(i)||result)return;
   hero=i;
   for(let j=0;j<3;j++)$('watchHero'+j).setAttribute('aria-pressed',String(j===hero));
   $('watchMedal').textContent=data.watch.full[hero]?'Deux objectifs · '+time(data.watch.full[hero]):'';
   animate(0)
 }
 function show(){
   kit=RPG.snapshot(data);kit.hero=hero;kit.blade=RPG.stats(kit).blade;
   const unlocked=earned(),won=result?.won;
   const title=result?(won?'Victoire':'Défaite'):'Le Clocher';
   const over=result?'Clocher · '+RPG.heroes[hero]+' · '+time(result.cs):'Défi en deux vagues';
   const note=!Profile.available?'Sauvegarde locale indisponible.':!result?'Essais libres · Aucun coût':result.award?.unlocked?'Tes ailes sont visibles au village et en combat.':won?(result.evaded&&result.silenced?'Les deux objectifs sont validés.':'Vise les deux objectifs en une victoire.'):'Retente le défi avec un autre héros.';
   const wingInfo=unlocked?(result?.award?.unlocked?'Débloquées !':'Apparence du héros'):'Remporte le défi avec les deux objectifs.';
   const record=won?(result.award?.fullRecord?'Record · Deux objectifs':result.award?.record?'Nouveau record':'Meilleur temps · '+time(data.watch.times[hero])):'';
   const reward='<div class="watchReward'+(unlocked?' obtained':'')+'"><canvas id="watchLook" width="96" height="56" aria-hidden="true"></canvas>'+
     '<span><strong>Ailes du guet</strong>'+wingInfo+'</span>'+
     (unlocked?'<button id="wearWings" data-do="wearWings"></button>':'')+'</div>';
   const picker='<div class="watchHeroes" role="group" aria-label="Choisir le héros du défi">'+RPG.heroes.map((h,i)=>
     '<button id="watchHero'+i+'" data-do="watchHero'+i+'" aria-pressed="'+(hero===i)+'"><canvas width="42" height="42" aria-hidden="true" id="watchPortrait'+i+'"></canvas>'+
     '<span><strong>'+h+'</strong><small>'+(data.watch.times[i]?time(data.watch.times[i]):'—')+'</small></span></button>').join('')+'</div>';
   const recap=result?'<div class="watchRecap">'+(won?icon('crown')+record:icon('shield')+'Vague '+result.wave+' sur 2 · Essaie encore')+'</div>':picker;
   const actions='<div class="watchActions">'+btn(result?'watchAgain':'watchGear',result?'Préparer':'Équipement')+
     btn('watchStart',result?'Réessayer':'Combattre',true)+'</div>';
   panel('belfry',over,title,
     '<section class="watchStory"><canvas width="480" height="160" id="watchScene" role="img" aria-label="La Gargouille et le Sonneur sur les toits de Vesper"></canvas>'+
       goal(1,'Gargouille','Évite ou interromps le piqué.',result?.evaded)+
       goal(2,'Sonneur','Interromps le rituel ou bats le Sonneur avant la résurrection.',result?.silenced)+
     '</section><section class="watchKit">'+reward+recap+
       (!result?'<div id="watchMedal" aria-live="polite"></div>':'')+
       '<div class="watchNotice">'+note+'</div>'+
       actions+'</section>','home',true);
   if(!result){
     for(let i=0;i<3;i++){
       const c=$('watchPortrait'+i).getContext('2d');
       c.imageSmoothingEnabled=false;Sprites.hero(c,19,39,.2,{hero:i,gear:kit.gear,dir:1.55,attack:-1,blue:data.blue,reduced:true})
     }
     pick(hero)
   }else animate(0);
   toggleLabel()
 }
 function open(){hero=data.hero;result=null;show()}
 function finish(r,award){
   hero=r.loadout.hero;
   result={won:r.stage==='won',cs:Math.round(r.time*100),wave:Math.max(1,r.wave),...r.belfry,award};
   show()
 }
 function again(){result=null;show()}
 function toggle(){
   if(Profile.toggleWings()){toggleLabel();animate(0)}
 }
 return {get hero(){return hero},open,show,finish,again,animate,pick,toggle}
}
