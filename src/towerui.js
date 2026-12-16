/* Écrans de la Tour. Les actions et les sauvegardes passent par main.js. */
function TowerUI({panel,icon,clock,btn,row,p,hint,drawHeroes}){
 const $=s=>document.getElementById(s),d=Profile.data;
 const num=n=>n.toLocaleString('fr-FR');
 const banner='<canvas id="spireSky" width="400" height="144" aria-hidden="true"></canvas>';
 const modes=['Duelliste','Sentinelle','Mage à distance'];
 const nimble=()=>d.records.some(v=>v.floor>=5);
 const book='<button data-do="towerGuide" class="spireBook" aria-label="Règles et score">'+icon('book')+'</button>';
 function trim(n){
   const start=Math.floor((n-1)/5)*5;
   return '<div class="spirePath" aria-label="Gardien à l’étage '+(start+5)+'">'+
     [1,2,3,4,5].map(i=>'<b class="'+(i+start<n?'lit':i+start===n?'current':'')+'">'+
       (i===5?icon('skull'):i+start<n?'✓':i+start)+'</b>').join('')+'</div>'
 }
 function animate(t){
   const c=$('spireSky');
   const reduced=d.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(c)TowerArt.draw(c,t,reduced,Math.floor((d.tower?.cleared||0)/5)%5);
   const v=$('halo');
   if(v){
     const ctx=v.getContext('2d');ctx.clearRect(0,0,v.width,v.height);
     View.nimbus(ctx,20,12,reduced?1:t)
   }
 }
 function rule(n){
   const {area,rule:key}=Tower.plan(n),[name,desc,sym]=Tower.rules[key];
   return '<div class="edict">'+icon(sym)+'<span><strong>'+(key==='boss'?RPG.sectors[area].boss:name)+'</strong>'+desc+'</span></div>'
 }
 function nimbus(){
   const can=nimble();
   return '<'+(can?'button data-do="nimbus" aria-pressed="'+d.nimbus+'"':'div')+
     ' class="halo"><canvas id="halo" width="40" height="24" aria-hidden="true"></canvas>'+
     '<span><strong>Nimbe des Échos</strong>'+(can?'':'Bats le gardien de l’étage 5')+'</span>'+
     (can?'<b>'+(d.nimbus?'Activé':'Masqué')+'</b>':'')+'</'+(can?'button':'div')+'>'
 }
 function lobby(){
   const t=d.tower,n=(t?.cleared||0)+1;
   if(t&&!t.run){rest();return}
   const side='<div class="spireVista">'+banner+trim(n)+nimbus()+'</div>';
   const entry='<div class="spirePick"><h3>Choisis ton héros</h3>'+
     RPG.heroes.map((name,i)=>{
       const v=d.records[i];
       return '<button class="spireHero" data-do="climb'+i+'" aria-label="Monter avec '+name+'">'+
         '<canvas width="196" height="104" id="figure'+i+'" aria-hidden="true"></canvas>'+
         '<span><strong>'+name+'</strong><small>'+modes[i]+'</small></span><b>'+
         (v.floor?'Étage '+v.floor+'<small>'+num(v.score)+' pts</small>':'Jouer')+'</b></button>'
     }).join('')+'</div>';
   const resume=t?'<div class="spirePick">'+
     '<h3>'+RPG.heroes[t.hero]+' · Étage '+n+'</h3>'+rule(n)+
     p(t.run.hp+' / '+t.run.maxHP+' PV · '+num(t.score)+' pts')+
     btn('towerResume','Reprendre',true)+btn('towerStop','Terminer l’ascension')+'</div>':'';
   panel('spire','Défi sans fin','Tour des Échos',book+'<div class="spireSplit">'+side+(resume||entry)+'</div>'+
     hint(t?'Ta campagne reste disponible depuis l’accueil.':'Équipement de prêt · Gains conservés à chaque étage'),'home',true);
   if(!t)drawHeroes('tower');
   animate(performance.now()/1000)
 }
 function guide(){
   panel('spireHelp','Tour des Échos','Règles et score',
     p('Triomphe de trois vagues par étage. Tous les cinq étages, un gardien t’affronte seul.')+
     p('Tous les héros empruntent le même équipement au niveau 10. Les vagues et les règles de chaque étage sont identiques à chaque essai.')+
     p('Chaque victoire crédite tes cristaux, une prime et de l’expérience. Ils restent au sanctuaire, même si tu tombes plus haut. La campagne et la Tour ont chacune leur sauvegarde.')+
     '<div class="scoreTable">'+[['Étage franchi','1 000 pts'],['Gardien vaincu','2 000 pts au lieu de 1 000'],['Ennemi vaincu','20 pts'],['Esquive parfaite','40 pts · 5 max.'],['Rapidité','450 pts · 700 sur un gardien']].map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div>'+
     hint('Le bonus de rapidité diminue de 10 points par seconde. Seuls les étages terminés comptent pour les records locaux.')+
     btn('tower','Compris',true),'tower')
 }
 function rest(){
   const t=d.tower,n=t.cleared+1,v=t.last;
   const picks=Tower.choices(t),missing=Tower.maxHP()-t.hp;
   const choices=picks.map((id,j)=>{
     let [name,desc,sym]=id===-1?
       [missing?'Soin · +'+Math.min(40,missing)+' PV':t.powers.length?'Garder mes pouvoirs':'Monter sans pouvoir',
         missing?'Conserve tes pouvoirs actuels.':'Tes PV sont au maximum.','heart']:Voyage.powers[id];
     return '<button class="gift" data-do="bless'+j+'"><i>'+icon(sym)+'</i><span><strong>'+name+'</strong>'+desc+'</span></button>'
   }).join('');
   const festival=v.unlocked?'Nimbe des Échos obtenu':[v.level?'Niveau '+v.level:'',v.record?'Record de '+RPG.heroes[t.hero]:''].filter(Boolean).join(' · ');
   const active=t.powers.map(i=>Voyage.powers[i][0]);
   panel('spireCamp',festival||'Tour des Échos','Étage '+t.cleared+' franchi',
     '<div class="spireTake"><b>'+num(t.score)+' pts</b><i>'+icon('gem')+' +'+v.shards+'</i><i>+'+v.xp+' XP</i><i>'+icon('heart')+' '+t.hp+'/'+Tower.maxHP()+'</i></div>'+
     '<div class="spireNext"><div><h3>Étage '+n+'</h3>'+rule(n)+
     (v.unlocked?'<strong class="newHalo">Nimbe des Échos obtenu</strong>':'')+'</div>'+
     '<div><h3>Pour monter</h3><div class="gifts">'+choices+'</div></div></div>'+
     (active.length?hint('Pouvoirs · '+active.join(' et ')+(active.length===2?'<br>Remplacement possible · '+active[0]:'')):'')+
     row(btn('home','Sauver et quitter'),btn('towerEnd','Terminer ici')),'home',true)
 }
 function pause(r){
   const t=d.tower;
   panel('pause','Tour des Échos · '+clock(t.time+r.time),'Étage '+r.tower,
     rule(r.tower)+p(RPG.heroes[t.hero]+' · '+r.hp+' / '+r.maxHP+' PV')+
     (r.powers.length?hint(r.powers.map(i=>Voyage.powers[i][0]).join(' · ')):'')+
     hint(num(t.score)+' pts · '+t.shards+' fragments déjà acquis')+
     row(btn('resume','Reprendre',true),btn('settings','Réglages'))+
     row(btn('home','Sauver et quitter'),btn('towerStop','Terminer l’ascension')),'resume')
 }
 function confirm(from){
   panel('spireStop','Tour des Échos','Terminer ici ?',
     p('Tu garderas les gains des étages franchis. L’étage en cours sera perdu. La prochaine ascension commencera à l’étage 1.')+
     row(btn('back','Continuer',true),btn('towerEnd','Terminer ici')),from)
 }
 function result(t){
   const record=d.records[t.hero],which=RPG.heroes[t.hero];
   panel('spireEnd','Tour des Échos · '+which,t.lost?'Chute à l’étage '+t.at:'Ascension terminée',
     banner+'<div class="spireTotal">'+num(t.score)+' pts</div>'+
     p(t.cleared+' étage'+(t.cleared===1?' franchi':'s franchis')+' · '+t.kills+' ennemi'+(t.kills===1?' vaincu':'s vaincus')+' · '+clock(t.duration))+
     '<div class="spireTake"><i>'+icon('gem')+' '+t.shards+' fragments</i><i>+'+t.xp+' XP</i></div>'+
     hint('Record de '+which+' · Étage '+record.floor+' · '+num(record.score)+' pts')+
     row(btn('tower','Changer de héros'),btn('retryClimb'+t.hero,'Rejouer',true),btn('port','Sanctuaire')),'home');
   animate(performance.now()/1000)
 }
 return {lobby,guide,rest,pause,result,confirm,animate}
}
