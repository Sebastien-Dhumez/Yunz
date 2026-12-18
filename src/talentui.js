/* Le panneau possède son propre héros. Le seul chemin d’écriture est apply().
   La page éditée peut être inactive. Les essais travaillent sur une copie de la tenue et une seule voie. */
function TalentUI({$,data,panel,icon}){
 const T=RPG.talents,paths=['Attaque','Écho','Sort'],ranks=['I','II','III'];
 const mask=()=>T.mask(data,hero,slot),level=()=>RPG.progression(data.xp).level;
 const reduced=()=>data.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const palette=['#ffc16b','#65f5ed','#dfadff'];
 const branch=i=>Math.floor(i/3);
 const points=n=>n+' point'+(n>1?'s':'');
 let hero,selected,back,nodes,slot=0,reset=false;
 function animate(t){
   const sky=$('talentSky');
   if(!sky)return;
   StarVault.draw(sky.getContext('2d'),sky.width,sky.height,t,hero,reduced())
 }
 function paint(){
   nodes=T.nodes(hero);
   for(let i=0;i<9;i++)TalentArt.icon($('skillIcon'+i).getContext('2d'),hero,i);
   for(let i=0;i<3;i++)$('talentHero'+i).setAttribute('aria-pressed',String(i===hero));
   animate(0)
 }
 function state(i){
   const m=mask(),on=T.has(m,i),prereq=i%3>0&&!T.has(m,i-1),higher=i%3<2&&T.has(m,i+1);
   const free=T.budget(level())-T.spent(m);
   return {on,prereq,higher,free,allowed:on?!higher:!prereq&&free>0}
 }
 // Les deux valeurs sont calculées avec la même tenue. Les effets de
 // troisième rang se déclenchent en combat et gardent leur description.
 function preview(i){
   if(i%3===2)return nodes[i].desc;
   const kit=RPG.snapshot(data,hero),bit=1<<i;
   const labels=[hero===2?'Dégâts de tir':'Dégâts de lame',hero===2?'Durée du premier tir':'Durée du premier coup','',
     'Recharge de l’esquive','Puissance des Échos','','Dégâts du sort','Recharge du sort'];
   function measure(active){
     const gear={...kit,talents:active?mask()|bit:mask()&~bit};
     const s=RPG.stats(gear);
     const value=[s.attack,(hero===2?360:292)*s.speed,0,s.dash,100*s.echo,0,s.spell,Voyage.cooldown({loadout:gear,stats:s,powers:[]})][i];
     const unit=i===1?'ms':i===3||i===7?'s':'%';
     const scale=unit==='ms'?1:100;
     return String(Math.round(value*scale)/scale).replace('.',',')+'&nbsp;'+unit
   }
   const a=measure(false),b=measure(true);
   return labels[i]+'<span class="stValues" aria-label="Sans talent '+a+', avec talent '+b+'">'+a+'<i aria-hidden="true">→</i><strong>'+b+'</strong></span>'
 }
 function refresh(message=''){
   const m=mask(),lvl=level(),{on,prereq,higher,free,allowed}=state(selected);
   const all=T.budget(lvl),spent=T.spent(m);
   $('talentBalance').textContent=points(free)+(free>1?' libres':' libre');
   $('talentLevel').textContent='Niv. '+lvl+' · '+(T.next(lvl)?'+1 au niv. '+T.next(lvl):'Plafond atteint');
   $('talentReset').textContent=spent?'Réinitialiser':'Conseil';
   $('talentReset').dataset.do=spent?'talentReset':'talentAdvice';
   for(let h=0;h<3;h++){
     const n=all-T.spent(T.mask(data,h,slot));
     $('talentHero'+h).setAttribute('aria-label',RPG.heroes[h]+' · '+points(n)+(n>1?' libres':' libre'));
     $('heroFree'+h).hidden=!n
   }
   for(let i=0;i<9;i++){
     const el=$('skill'+i),s=state(i);
     el.dataset.state=s.on?'active':s.prereq?'locked':s.free?'ready':'empty';
     el.setAttribute('aria-pressed',String(i===selected));
     el.setAttribute('aria-label',paths[branch(i)]+' '+ranks[i%3]+' · '+nodes[i].name+' · '+
       (s.on?'appris':s.prereq?'verrouillé':s.free?'disponible':'point requis'))
   }
   const i=selected,b=branch(i),name=nodes[i].name;
   $('talentCard').style.setProperty('--beam',palette[b]);
   $('talentName').textContent=name;
   $('talentRank').textContent=paths[b]+' '+ranks[i%3]+' · '+(on?'Appris':prereq?'Verrouillé':free?'Disponible':'Point requis');
   $('talentDesc').innerHTML=preview(i);
   TalentArt.icon($('talentGlyph').getContext('2d'),hero,i);
   $('talentInfo').textContent=message||(prereq?'Requiert '+nodes[i-1].name+'.':higher?'Retire d’abord '+nodes[i+1].name+'.':
     !on&&!free?'Retire un talent pour libérer un point.':
     slot!==T.active(data,hero)?'À activer dans Constellations.':data.run?'Effet au prochain départ.':on?'Tu peux récupérer ton point gratuitement.':'Chaque talent coûte un point.');
   $('talentApply').textContent=on?'Retirer':'Apprendre';
   $('talentApply').disabled=!allowed;
   $('talentApply').dataset.do=on?'talentRemove':'talentLearn';
   $('talentTest').setAttribute('aria-label','Essayer '+name+' et ses prérequis contre le Veilleur');
   $('talentConfirm').hidden=!reset;
   $('talentDetails').hidden=reset;
   if(reset){
     const advice=reset==='advice';
     $('talentRefund').textContent=advice?'Apprendre les talents conseillés ?':'Rendre '+(spent===1?'le point':'les '+points(spent))+' de '+RPG.heroes[hero]+' ?';
     $('talentReason').textContent=advice?Skies.summary(Skies.preset(slot,all))+' · '+points(all):'Ton autre configuration reste intacte.';
     $('talentOK').dataset.do=advice?'talentAccept':'talentClear'
   }
   $('talentStatus').textContent=Profile.available?'':'Sauvegarde locale indisponible'
 }
 function show(message=''){
   reset=false;
   const tabs=RPG.heroes.map((h,i)=>'<button data-do="talentHero'+i+'" id="talentHero'+i+'"><canvas width="42" height="42" aria-hidden="true" id="starPortrait'+i+'"></canvas><span>'+h+'</span><i id="heroFree'+i+'" aria-hidden="true"></i></button>').join('');
   const map=paths.map((title,j)=>'<div class="stPath" style="--beam:'+palette[j]+'"><b>'+title+'</b>'+
     ranks.map((_,k)=>{
       const i=j*3+k;
       return '<button class="stNode" id="skill'+i+'" data-do="skill'+i+'"><span><canvas aria-hidden="true" width="48" height="48" id="skillIcon'+i+'"></canvas><i aria-hidden="true">'+icon('lock')+'</i></span></button>'
     }).join('')+'</div>').join('');
   panel('talents','Constellations',Skies.names[slot],
    '<div class="stHeroes" role="group" aria-label="Talents par héros">'+tabs+'</div>'+
    '<div class="stMap"><canvas width="360" height="268" id="talentSky" aria-hidden="true"></canvas>'+map+'</div>'+
    '<div class="stBank"><div><strong><canvas width="32" height="32" id="talentStar" aria-hidden="true"></canvas><span id="talentBalance"></span></strong><small id="talentLevel"></small></div>'+
      '<button data-do="talentReset" id="talentReset">Réinitialiser</button></div>'+
    '<div id="talentDetails"><div id="talentCard" aria-live="polite" aria-atomic="true"><canvas id="talentGlyph" width="48" height="48" aria-hidden="true"></canvas>'+
     '<div><div id="talentRank"></div><h3 id="talentName"></h3></div><div id="talentDesc"></div></div>'+
     '<div id="talentInfo" role="status"></div><div class="stActions"><button id="talentTest" class="minor" data-do="talentTest">Essayer</button>'+
       '<button id="talentApply" class="gold"></button></div></div>'+
    '<div id="talentConfirm" hidden><h3 id="talentRefund"></h3><div id="talentReason"></div>'+
     '<div class="stActions"><button class="minor" id="talentCancel" data-do="talentCancel">Annuler</button><button class="gold" id="talentOK" data-do="talentClear">Confirmer</button></div></div>'+
    '<div id="talentStatus" role="status"></div>',back,true);
   const gear=RPG.snapshot(data).gear;
   for(let i=0;i<3;i++){
     const c=$('starPortrait'+i).getContext('2d');
     c.imageSmoothingEnabled=false;
     Sprites.hero(c,20,39,.2,{hero:i,gear,dir:1.55,attack:-1,blue:data.blue,reduced:true})
   }
   TalentArt.star($('talentStar').getContext('2d'));
   paint();refresh(message);Sound.scene('talents')
 }
 function open(origin='home',id=data.hero,page=T.active(data,id)){
   back=origin;hero=id;slot=page;selected=0;show()
 }
 function apply(m,action){
   if(m===mask()||!T.set(data,hero,m,slot))return;
   Profile.save();
   const add=action==='talentLearn'||action==='talentAccept',cleared=action==='talentClear';
   Sound.sfx(add?'learn':'unlearn');
   reset=false;
   const msg=cleared?'Points de '+RPG.heroes[hero]+' rendus.':(action==='talentAccept'?'Conseil appliqué':add?'Talent appris':'Point récupéré')+(slot!==T.active(data,hero)?' · Configuration inactive':data.run?' · Prochain départ':'');
   refresh(msg);
   if(!reduced()&&add){
     $('skill'+selected).animate?.([{filter:'brightness(1.9)',scale:1.14},{filter:'brightness(1)',scale:1}],{duration:420,easing:'ease-out'})
   }
   if(cleared)$('skill'+selected).focus({preventScroll:true})
 }
 function action(k){
   if(/^talentHero[0-2]$/.test(k)){
     reset=false;hero=+k.at(-1);paint();refresh();return
   }
   if(/^skill[0-8]$/.test(k)){
     reset=false;selected=+k.at(-1);refresh();return
   }
   if((k==='talentReset'&&mask())||(k==='talentAdvice'&&!mask())){
     reset=mask()?'clear':'advice';refresh();$('talentCancel').focus({preventScroll:true});return
   }
   if(reset){
     if(k==='talentCancel'){reset=false;refresh();$('talentReset').focus({preventScroll:true})}
     else if(k==='talentClear'&&reset==='clear')apply(0,k);
     else if(k==='talentAccept'&&reset==='advice'&&!mask()){
       selected=slot?0:6;
       apply(Skies.preset(slot,T.budget(level())),k);
       $('skill'+selected).focus({preventScroll:true})
     }
     return
   }
   const {on,allowed}=state(selected);
   if(allowed&&k===(on?'talentRemove':'talentLearn'))apply(mask()^(1<<selected),k)
 }
 function trial(){
   if(reset)return null;
   const kit=RPG.snapshot(data,hero),rank=selected%3+1;
   kit.talents=((1<<rank)-1)<<(branch(selected)*3);
   kit.level=Math.max(rank,kit.level);
   const r=Voyage.sparring(kit,data.rank,0);
   r.talentTrial=true;
   // L'essai de soin doit rester lisible dès la première incantation.
   if(selected===8)r.hp-=10;
   return r
 }
 return {open,show,action,trial,animate,get hero(){return hero},get slot(){return slot},get confirming(){return reset},get name(){return nodes[selected].name},
   get hint(){return ['Enchaîne trois attaques','Frappe puis esquive pour créer un Écho','Lance ton sort près du Veilleur'][branch(selected)]}}
}
