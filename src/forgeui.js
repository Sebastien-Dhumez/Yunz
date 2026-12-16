/* Le panier de la forge est local à l'atelier. Un essai ne fait que
   suspendre l'édition, sans confirmer le devis ni vider les exemples. */
const ForgeUI=({$,data,panel,icon,art,tone,btn,row,p,hint,clock,mode})=>{
 let original=null,examples=[],pieces=[],item,index,q,page,struck=-1,saved=true;
 const demo=()=>examples.includes(item);
 const worn=o=>!examples.includes(o)&&data.worn.includes(o.id);
 const text=mod=>Loot.describe(...mod,data.hero);
 const amount=n=>icon('gem')+' '+n;
 const order=o=>Number(worn(o))*100+o.tier*10+o.level;
 const names=()=>({attack:data.hero===2?'Tir':'Lame',speed:data.hero===2?'Durée du tir':'Durée de frappe',
   echo:'Échos',hp:'PV max.',heal:'PV / 5 ennemis',cd:'Recharge du sort',dash:'Délai esquive',spell:'Sort'});
 const glyphs={attack:'sword',speed:'zap',echo:'echo',hp:'heart',heal:'heart',cd:'vortex',dash:'dash',spell:'fire'};
 function open(id=null){
   original=id;struck=-1;
   examples=[36,163,276].map(seed=>Loot.roll({seed,kills:6,loadout:{area:0}},{id:6,type:'crab'}));
   const stash=data.stash.slice().sort((a,b)=>order(b)-order(a)||b.id-a.id);
   pieces=stash.concat(examples);
   item=stash.find(o=>o.id===id)||pieces[0];
   Sound.scene('smithy');choose(0)
 }
 function exit(){
   const id=original;
   examples=[];pieces=[];item=q=null;
   Sound.scene('port',data.wins>0);
   return id
 }
 function choose(i,key){
   const options=Reforge.options(item,i);
   if(!options.length)return;
   index=i;
   q=Reforge.preview(data,item,index,key??options[0].key);
   if(q)show('edit')
 }
 function change(control,value){
   if(mode()!=='smithy'||page!=='edit')return;
   if(control==='forgePiece'&&pieces[value]){item=pieces[value];choose(0)}
   else if(control==='forgeEffect'&&item.mods[value])choose(+value);
   else return;
   Sound.sfx('rune');$(control).focus({preventScroll:true})
 }
 function piecePicker(){
   const choice=(o,i)=>'<option value="'+i+'"'+(item===o?' selected':'')+'>'+RPG.label(o)+' · '+Loot.tiers[o.tier]+
     (worn(o)?' · Équipé':'')+(o.locked?' · Protégé':'')+(examples.includes(o)?'':' · № '+Loot.ordinal(o.id))+'</option>';
   const n=pieces.length-examples.length;
   return '<select id="forgePiece" aria-label="Pièce à retoucher">'+
     (n?'<optgroup label="Réserve">'+pieces.slice(0,n).map(choice).join('')+'</optgroup>':'')+
     '<optgroup label="Exemples gratuits">'+examples.map((o,i)=>choice(o,n+i)).join('')+'</optgroup></select>'
 }
 function source(){
   const editable=page==='edit';
   const tags=[Loot.tiers[item.tier],RPG.slots[item.id%3],worn(item)?'Équipé':'',item.locked?'Protégé':''].filter(Boolean).join(' · ');
   const piece='<div class="smithItem" style="--ore:'+tone(item)+'">'+art(item)+'<div><strong>'+RPG.label(item)+'</strong><small>'+tags+'</small></div>'+
     (editable?'<b>⌄</b>'+piecePicker():'')+'</div>';
   const effect='<div class="smithMod"><div><small>Effet à modifier · '+(index+1)+' / '+item.mods.length+'</small><strong>'+text(item.mods[index])+'</strong></div>'+
     (item.mods.length>1?'<b>⌄</b><select id="forgeEffect" aria-label="Effet à modifier">'+item.mods.map((mod,i)=>
       '<option value="'+i+'"'+(i===index?' selected':'')+'>'+text(mod)+'</option>').join('')+'</select>':'')+'</div>';
   return '<div class="smithSource"><canvas id="hearth" width="400" height="136" aria-label="Le forgeron de Vesper à son enclume"></canvas>'+piece+(editable?effect:'')+'</div>'
 }
 function choices(){
   const labels=names();
   return '<div class="smithLabel">Choisis la retouche</div><div class="smithChoices">'+Reforge.options(item,index).map(({key,value,polish})=>{
     const title=polish?'Polir':labels[key],unit=['hp','heal'].includes(key)?'':' %';
     const sign=['cd','dash','speed'].includes(key)?'−':'+';
     const label=(polish?'Polir':'Graver')+' · '+text([key,value]);
     return '<button data-do="rune-'+key+'" aria-label="'+label+'" aria-pressed="'+(q.key===key)+'">'+
       icon(polish?'star':glyphs[key])+'<span>'+title+'</span><b>'+sign+value+unit+'</b></button>'
   }).join('')+'</div>'
 }
 function impact(){
   return '<div class="smithStats" aria-live="polite"><div class="smithLabel">'+RPG.heroes[data.hero]+' · Si la pièce est portée</div>'+
     q.rows.map(r=>'<div class="smithStat"><span>'+r.label+'</span><span>'+r.before+'</span><i>→</i><b class="'+(r.good?'gain':'loss')+'">'+r.after+'</b></div>').join('')+'</div>'
 }
 function review(done){
   return '<div class="smithReview"><div class="smithLabel">'+(done?(demo()?'Simulation terminée':q.polish?'Effet poli':'Effet gravé'):q.polish?'Polir au maximum ?':'Graver cet effet ?')+'</div>'+
     '<div>'+text(q.before.mods[index])+'</div><strong>→ '+text(q.after.mods[index])+'</strong></div>'
 }
 function actions(done){
   const missing=q.cost-data.shards;
   let note,buttons;
   if(page==='edit'){
     note=demo()?'Exemple gratuit · Le butin rejoint la réserve en fin de partie.':
       missing>0?'Il manque '+missing+' fragment'+(missing>1?'s':'')+'. L’essai reste gratuit.':'Essai gratuit contre le Veilleur · Prix en fragments';
     buttons=btn('smithTry','Essayer')+btn('smithReview',(q.polish?'Polir':'Graver')+(demo()?' · Gratuit':' · '+amount(q.cost)),true,!demo()&&missing>0)
   }else if(!done){
     note=demo()?'Simulation gratuite · Une vraie retouche coûterait '+q.cost+' fragments.':
       'Retouche définitive · Il te restera '+(data.shards-q.cost)+' fragment'+(data.shards-q.cost>1?'s':'')+'.';
     buttons=btn('smithCancel','Annuler')+btn('smithAccept',demo()?'Simuler':'Confirmer · '+amount(q.cost),true)
   }else{
     note=demo()?'Seul l’exemple a changé. Ta réserve reste intacte.':
       !saved?'Sauvegarde locale indisponible. Exporte ta partie dans les réglages.':
       worn(item)?'Pièce prête pour la prochaine expédition.':'La pièce est en réserve. Équipe-la avant de repartir.';
     buttons=btn('smithMore','Retoucher')+btn('smithExit','Terminé',true)
   }
   return '<div class="smithNote">'+note+'</div>'+row(buttons)
 }
 function show(step){
   const scroll=(mode()==='smithy'&&page==='edit'&&step==='edit')?$('dialog').scrollTop:0;
   page=step;
   const done=step==='done';
   const balance=demo()?'Démonstration':amount(data.shards)+' fragments';
   panel('smithy',balance,'Forge des braises',source()+'<div class="smithBench">'+(step==='edit'?choices():review(done))+impact()+actions(done)+'</div>',
     step==='review'?'smithCancel':'smithExit',true);
   $('dialog').scrollTop=scroll;
   // Une deuxième pression au même endroit ne doit pas valider le prix.
   if(step==='review'){
     const confirm=$('dialog').querySelector('[data-do=smithAccept]');
     confirm.disabled=true;
     setTimeout(()=>{confirm.disabled=false},400)
   }
   animate(performance.now()/1000);
   for(const id of ['forgePiece','forgeEffect']){
     const select=$(id);
     if(select)select.onchange=()=>change(id,select.value)
   }
 }
 function restore(){
   Sound.scene('smithy');show('edit')
 }
 function command(key){
   if(mode()!=='smithy')return;
   if(page==='edit'){
     if(key.startsWith('rune-')){
       const name=key.slice(5);
       if(!Reforge.options(item,index).some(o=>o.key===name))return;
       Sound.sfx('rune');choose(index,name);
       $('dialog').querySelector('[aria-pressed=true]').focus({preventScroll:true})
     }else if(key==='smithReview'&&(demo()||data.shards>=q.cost))show('review')
   }else if(page==='review'){
     if(key==='smithCancel')show('edit');
     if(key!=='smithAccept')return;
     if(demo())item.mods[index]=q.after.mods[index].slice();
     else if(Reforge.commit(data,q))saved=Profile.save();
     else{open(original);return}
     struck=performance.now()/1000;
     Sound.sfx('temper',item.tier);show('done')
   }else if(key==='smithMore'){struck=-1;choose(index)}
 }
 function animate(now){
   const reduced=data.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   const elapsed=now-struck;
   ForgeArt.draw($('hearth'),item,now,reduced,!reduced&&page==='done'&&elapsed>=0&&elapsed<1.6?elapsed:-1)
 }
 function verdict(r){
   panel('smithResult','Essai · '+clock(r.time),r.stage==='won'?'Veilleur vaincu':'Essai terminé',
     p(RPG.heroes[r.loadout.hero]+' · '+RPG.label(item))+p(text(q.after.mods[index]))+
     hint('Aucune dépense, aucun gain. La retouche reste à confirmer.')+
     row(btn('smithTry','Réessayer'),btn('smithReturn','Retour à la forge',true)),'smithReturn')
 }
 function trial(){
   return (mode()==='smithy'&&page==='edit'||mode()==='smithResult')?Reforge.trial(data,q):null
 }
 return {open,exit,command,trial,verdict,restore,animate}
};
