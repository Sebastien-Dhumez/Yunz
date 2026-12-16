/* Le panier de la forge est local à l'atelier. Un essai ne fait que
   suspendre l'édition, sans confirmer le devis ni vider les exemples. */
const ForgeUI=({$,data,panel,icon,art,tone,btn,row,p,hint,clock,mode})=>{
 let original=null,examples=[],pieces=[],item,index,q,page,struck=-1,saved=true,duelArea=0,selection=[];
 const demo=()=>examples.includes(item);
 const worn=o=>!examples.includes(o)&&data.worn.includes(o.id);
 const text=mod=>Loot.describe(...mod,data.hero);
 const amount=n=>icon('gem')+' '+n;
 const order=o=>Number(worn(o))*100+o.tier*10+o.level;
 const names=()=>({attack:data.hero===2?'Tir':'Lame',speed:data.hero===2?'Durée du tir':'Durée de frappe',
   echo:'Échos',hp:'PV max.',heal:'PV / 5 ennemis',cd:'Recharge du sort',dash:'Délai esquive',spell:'Sort'});
 const glyphs={attack:'sword',speed:'zap',echo:'echo',hp:'heart',heal:'heart',cd:'vortex',dash:'dash',spell:'fire'};
 const families=['Classique','Dégâts','Résistances','Attaque','Défense','Mobilité','Altérations'];
 const family=key=>Loot.runes[key]?families.indexOf(Loot.runes[key].group):
   !Loot.elementKey(key)?0:Loot.elements.includes(key)?1:2;
 const related=()=>Reforge.options(item,index).filter(o=>family(o.key)===family(q.key));
 const rune=k=>'<i class="smithRune" style="color:'+Loot.elementColors[k]+'">'+icon(k)+'</i>';
 function open(id=null,area=data.sector){
   original=id;struck=-1;duelArea=area;
   // Vent et terre font découvrir les deux affinités du Veilleur aux novices.
   examples=[1436,8010,276].map(seed=>Loot.roll({seed,kills:6,loadout:{area:0}},{id:6,type:'crab'}));
   examples.push(...RPG.outfit(data.hero,2).gear.slice(3,6).map(g=>g[2]));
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
   // Commencer dans la famille de l'effet actuel. Le polissage, quand
   // il est possible, y figure toujours avant les nouvelles gravures.
   if(!key){
     selection=[];
     const active=family(item.mods[i][0]);
     key=(options.find(o=>family(o.key)===active)||options[0]).key
   }
   index=i;
   q=Reforge.preview(data,item,index,key);
   if(q){selection[family(key)]=key;show('edit')}
 }
 function change(control,value){
   if(mode()!=='smithy'||page!=='edit')return;
   if(control==='forgePiece'&&pieces[value]){item=pieces[value];choose(0)}
   else if(control==='forgeEffect'&&item.mods[value])choose(+value);
   else if(control==='forgeRune'&&related().some(o=>o.key===value))choose(index,value);
   else if(control==='forgeDuel'&&RPG.sectors[value]){duelArea=+value;show('edit')}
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
   const tags=[Loot.tiers[item.tier],worn(item)?RPG.slots[data.worn.indexOf(item.id)]:Loot.kind(item)===5?'Anneau':RPG.slots[Loot.kind(item)],worn(item)?'Équipé':'',item.locked?'Protégé':''].filter(Boolean).join(' · ');
   const piece='<div class="smithItem" style="--ore:'+tone(item)+'">'+art(item)+'<div><strong>'+RPG.label(item)+'</strong><small>'+tags+'</small></div>'+
     (editable?'<b>⌄</b>'+piecePicker():'')+'</div>';
   const effect='<div class="smithMod"><div><small>Effet à modifier · '+(index+1)+' / '+item.mods.length+'</small><strong>'+text(item.mods[index])+'</strong></div>'+
     (item.mods.length>1?'<b>⌄</b><select id="forgeEffect" aria-label="Effet à modifier">'+item.mods.map((mod,i)=>
       '<option value="'+i+'"'+(i===index?' selected':'')+'>'+text(mod)+'</option>').join('')+'</select>':'')+'</div>';
   return '<div class="smithSource"><canvas id="hearth" width="400" height="136" aria-label="Le forgeron de Vesper à son enclume"></canvas>'+piece+(editable?effect:'')+'</div>'
 }
 // Le sélecteur natif ouvre la famille entière. Les flèches permettent
 // de parcourir les effets sans perdre de vue la comparaison.
 function runePicker(options){
   const pos=options.findIndex(o=>o.key===q.key);
   const list=options.map(({key,value,polish},i)=>'<option value="'+key+'"'+(i===pos?' selected':'')+'>'+
     (polish?'Polir · ':'')+text([key,value])+'</option>').join('');
   const arrow=(action,label)=>'<button id="'+action+'" data-do="'+action+'" aria-label="'+label+'">'+
     icon('return')+'</button>';
   return '<div class="smithPicker">'+arrow('smithPrev','Effet précédent')+
     '<div class="smithSelect"><div><small>'+(q.polish?'Polir':'Graver')+' · '+(pos+1)+' / '+options.length+
     '</small><strong>'+text(q.after.mods[index])+'</strong></div><b>⌄</b>'+
     '<select id="forgeRune" aria-label="Effet proposé">'+list+'</select></div>'+
     arrow('smithNext','Effet suivant')+'</div>'
 }
 function details(){
   const effect=Loot.runes[q.key];
   if(!effect)return '';
   const [low,high]=Loot.range(q.key,item.tier);
   const cap=(q.key==='cost'?'−':'+')+effect.cap+' '+effect.unit;
   const capped=RPG.stats(Compare.replace(RPG.snapshot(data),q.after))[q.key]>=effect.cap;
   const label=!capped?'Plafond du bonus':q.rows.some(r=>r.key===q.key)?'Plafond atteint':'Déjà au plafond';
   return '<div class="smithInfo">'+effect.info+'<small>'+Loot.tiers[item.tier]+' · '+
     (low===high?low:low+'–'+high)+' '+effect.unit+'<b'+(capped?' class="atCap"':'')+'>'+
     label+' · '+cap+'</b></small></div>'
 }
 function choices(){
   const labels=names(),active=family(q.key),groups=families.map(()=>[]);
   for(const option of Reforge.options(item,index))groups[family(option.key)].push(option);
   const tabs=families.map((label,i)=>'<button id="smithGroup'+i+'" data-do="smithGroup'+i+'" role="tab" aria-controls="smithOptions" aria-selected="'+(i===active)+'" tabindex="'+(i===active?0:-1)+'"'+(groups[i].length?'':' disabled')+'>'+label+'</button>').join('');
   const options=groups[active];
   const body=Loot.runes[q.key]?runePicker(options):'<div class="smithChoices">'+options.map(({key,value,polish})=>{
     const element=Loot.elementKey(key);
     const title=element?Loot.elementNames[element]+(polish?'<small>Polir</small>':''):polish?'Polir':labels[key];
     const unit=['hp','heal'].includes(key)?'':' %';
     const sign=['cd','dash','speed'].includes(key)?'−':'+';
     const label=(polish?'Polir':'Graver')+' · '+text([key,value]);
     const color=element?' class="smithElement" style="--rune:'+Loot.elementColors[element]+'"':'';
     return '<button data-do="rune-'+key+'" aria-label="'+label+'" aria-pressed="'+(q.key===key)+'"'+color+'>'+
       icon(element||(polish?'star':glyphs[key]))+'<span>'+title+'</span><b>'+sign+value+unit+'</b></button>'
   }).join('')+'</div>';
   return '<div id="smithTabs" role="tablist" aria-label="Famille de la retouche">'+tabs+'</div>'+
     '<div id="smithOptions" role="tabpanel" aria-labelledby="smithGroup'+active+'">'+body+'</div>'
 }
 function duelPicker(){
   const {attack,weak}=Loot.affinity(duelArea),name=Loot.elementNames;
   const list=RPG.sectors.map(({boss},i)=>{
     const a=Loot.affinity(i);
     return '<option value="'+i+'"'+(i===duelArea?' selected':'')+'>'+boss+' · Attaque '+name[a.attack]+' · Faiblesse '+name[a.weak]+'</option>'
   }).join('');
   return '<div class="smithDuel"><strong>Essai gratuit · '+RPG.sectors[duelArea].boss+'</strong>'+
     '<small>Attaque '+rune(attack)+name[attack]+' · Faiblesse '+rune(weak)+name[weak]+'</small><b>⌄</b>'+
     '<select id="forgeDuel" aria-label="Gardien à affronter">'+list+'</select></div>'
 }
 function impact(){
   const changes=q.rows.map(r=>'<div class="smithStat"><span>'+r.label+'</span><span>'+r.before+'</span><i>→</i><b class="'+(r.good?'gain':'loss')+'">'+r.after+'</b></div>').join('');
   return '<div class="smithStats" aria-live="polite">'+details()+'<div class="smithLabel">'+RPG.heroes[data.hero]+' · Si la pièce est portée</div>'+
     (changes||'<div class="smithNote">Aucun changement des statistiques.</div>')+'</div>'
 }
 function review(done){
   return '<div class="smithReview"><div class="smithLabel">'+(done?(demo()?'Simulation terminée':q.polish?'Effet poli':'Effet gravé'):q.polish?'Polir au maximum ?':'Graver cet effet ?')+'</div>'+
     '<div>'+text(q.before.mods[index])+'</div><strong>→ '+text(q.after.mods[index])+'</strong></div>'
 }
 function actions(done){
   const missing=q.cost-data.shards;
   let note,buttons;
   if(page==='edit'){
     note=family(q.key)&&(demo()||missing<=0)?'':demo()?'Exemple gratuit · Le butin rejoint la réserve en fin de partie.':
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
   return (note?'<div class="smithNote">'+note+'</div>':'')+row(buttons)
 }
 function show(step){
   const scroll=(mode()==='smithy'&&page==='edit'&&step==='edit')?$('dialog').scrollTop:0;
   page=step;
   const done=step==='done';
   const balance=demo()?'Démonstration':amount(data.shards)+' fragments';
   const picker=step==='edit'&&family(q.key)?duelPicker():'';
   panel('smithy',balance,'Forge des braises',source()+'<div class="smithBench"><div class="smithEffects">'+
     (step==='edit'?choices():review(done))+impact()+'</div>'+picker+'<div class="smithFoot">'+actions(done)+'</div></div>',
     step==='review'?'smithCancel':'smithExit',true);
   $('dialog').scrollTop=scroll;
   // Une deuxième pression au même endroit ne doit pas valider le prix.
   if(step==='review'){
     const confirm=$('dialog').querySelector('[data-do=smithAccept]');
     confirm.disabled=true;
     setTimeout(()=>{confirm.disabled=false},400)
   }
   animate(performance.now()/1000);
   const tabs=$('smithTabs');
   if(tabs)tabs.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
     e.preventDefault();
     const list=Array.from(tabs.children).filter(el=>!el.disabled),next=list.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1);
     list[e.key==='Home'?0:e.key==='End'?list.length-1:(next+list.length)%list.length].click()
   };
   for(const id of ['forgePiece','forgeEffect','forgeRune','forgeDuel']){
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
     if(/^smithGroup[0-6]$/.test(key)){
       const id=+key.at(-1),first=Reforge.options(item,index).find(o=>family(o.key)===id);
       if(!first||id===family(q.key))return;
       Sound.sfx('rune');choose(index,selection[id]??first.key);
       $(key).focus({preventScroll:true})
     }else if((key==='smithPrev'||key==='smithNext')&&Loot.runes[q.key]){
       const list=related(),i=list.findIndex(o=>o.key===q.key);
       const next=(i+list.length+(key==='smithPrev'?-1:1))%list.length;
       Sound.sfx('rune');choose(index,list[next].key);
       $(key).focus({preventScroll:true})
     }else if(key.startsWith('rune-')){
       const name=key.slice(5);
       if(!Reforge.options(item,index).some(o=>o.key===name))return;
       Sound.sfx('rune');choose(index,name);
       ($('forgeRune')||$('dialog').querySelector('[aria-pressed=true]')).focus({preventScroll:true})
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
   const area=r.loadout.area,boss=RPG.sectors[area].boss;
   panel('smithResult','Essai · '+clock(r.time),r.stage==='won'?boss+(area===4?' vaincue':' vaincu'):'Essai terminé',
     p(RPG.heroes[r.loadout.hero]+' · '+RPG.label(item))+p(text(q.after.mods[index]))+
     hint('Aucune dépense, aucun gain. La retouche reste à confirmer.')+
     row(btn('smithTry','Réessayer'),btn('smithReturn','Retour à la forge',true)),'smithReturn')
 }
 function trial(){
   return (mode()==='smithy'&&page==='edit'||mode()==='smithResult')?Reforge.trial(data,q,family(q.key)?duelArea:0):null
 }
 return {open,exit,command,trial,verdict,restore,animate}
};
