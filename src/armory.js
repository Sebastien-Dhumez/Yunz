/* Même lecture des pièces au sanctuaire et en expédition. Les commandes de
   modification restent dans main.js et passent toutes par RPG. */
const Armory=({$,data,panel,icon,btn,hint,row,art,tone,quality,properties,mode})=>{
 const labels=['Armes','Armures','Talismans'];
 const empty=o=>!o||o.id<0;
 const slotOf=o=>o.slot??o.id%3;
 const name=o=>empty(o)?'Emplacement vide':RPG.label(o);
 const accent=o=>empty(o)?'#c0b1ad':tone(o);
 const grade=o=>empty(o)?'Aucune pièce':quality(o);
 const glyph=o=>empty(o)?'<i class="jewel">'+icon('bag')+'</i>':art(o);
 const matchesElement=(o,element)=>o.mods?.some(([key])=>Loot.elementKey(key)===element);
 function elementIcon(key){
   const element=Loot.elementKey(key);
   return element?'<i class="wardElement" style="--el:'+Loot.elementColors[element]+'">'+icon(element)+'</i>':''
 }
 function elementList(o){
   const keys=Loot.elements.filter(element=>matchesElement(o,element));
   return keys.length?'<i class="wardElements" role="img" aria-label="'+keys.map(k=>Loot.elementNames[k]).join(', ')+'">'+keys.map(elementIcon).join('')+'</i>':''
 }
 const check='<svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
 const wornLabel=o=>empty(o)?'Actuel':check+' Équipé';
 const lock='<svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v4"/></svg>';
 const arrow='<svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
 const protect=o=>o?.locked?'<i class="wardLock" aria-label="Protégé">'+lock+'</i>':'';
 const shell=(key,content,back)=>panel(key,null,null,content,back,true);
 const control=(key,label,design='',attr='')=>'<button class="'+design+'" data-do="'+key+'" '+attr+'>'+label+'</button>';
 const title=(heading,context,extra='',close='Fermer')=>'<header class="wardHead"><div><small>'+context+'</small><h2 id="heading">'+heading+'</h2></div>'+extra+
    control('back',icon(close==='Retour'?'return':'close'),'wardClose','aria-label="'+close+'"')+'</header>';
 const foot=(...buttons)=>'<footer class="wardFoot">'+buttons.join('')+'</footer>';
 const badge=n=>'<span class="funds">'+icon('gem')+n+'</span>';
 const pill=(n,pos,full=true)=>{
   if(!n)return '';
   const text=pos?'gain':'perte',desc=n+' '+text+(n===1?'':'s');
   return '<span class="'+(pos?'gain':'loss')+'" aria-label="'+desc+'"><b aria-hidden="true">'+(pos?'↑':'↓')+'</b> '+(full?desc:n)+'</span>'
 };
 function balance(rows,full=true){
   const up=rows.filter(v=>v.good).length;
   return '<span class="balance">'+(rows.length?pill(up,true,full)+pill(rows.length-up,false,full):'<span class="equal">'+(full?'Aucun changement':'=')+'</span>')+'</span>'
 }
 function part(o,label){
   return '<div class="wardPart" style="--tone:'+accent(o)+'"><small>'+label+'</small>'+glyph(o)+
     '<div><strong>'+name(o)+'</strong><span>'+grade(o)+protect(o)+'</span></div></div>'
 }
 const listState=()=>({slot:0,order:'tier',scroll:0});
 let bagState=listState(),fieldState=listState(),fieldBack='resume',returnTo='bag',focus=null,exampleBack='home';
 function context(field){
   const r=field?data.run:null;
   const set=r?r.loadout:RPG.snapshot(data);
   const items=r?(r.finds||[]):[...data.stash,...data.bag];
   // Une pièce de départ remplacée reste disponible, sans compter comme butin.
   const initial=(r?.initialGear||[]).map((g,slot)=>({...RPG.gearItem(g),slot,initial:true}));
   return {field,set,items,options:items.concat(initial),rank:r?r.rank:data.rank,powers:r?r.powers:[],state:field?fieldState:bagState,
     hero:RPG.heroes[set.hero??0]}
 }
 const metrics=(c,o)=>Compare.rows(c.set,o,c.rank,c.powers);
 function current(c,slot){
   const o=RPG.gearItem(c.set.gear[slot]);
   return c.field?o:RPG.find(data,o.id)||o
 }
 function choices(c){
   const {slot,order}=c.state,id=c.set.gear[slot][0];
   const list=c.options.filter(o=>slotOf(o)===slot&&o.id!==id).map(o=>({o,rows:metrics(c,o)}));
   const newest=(a,b)=>b.o.id-a.o.id;
   const rare=(a,b)=>(b.o.tier??-1)-(a.o.tier??-1)||b.o.level-a.o.level||newest(a,b);
   list.sort(order==='recent'?newest:order==='name'?(a,b)=>name(a.o).localeCompare(name(b.o),'fr'):rare);
   const filtered=Loot.elements.includes(order)?list.filter(v=>matchesElement(v.o,order)):
     order==='up'?list.filter(v=>v.rows.length&&v.rows.every(x=>x.good)):order==='safe'?list.filter(v=>v.o.locked):list;
   return {filtered,total:list.length}
 }
 function itemLine(c,o,rows){
   const effects=Compare.effects(o,c.set.hero),n=effects.length;
   const subtitle=o.initial?(grade(o)==='Départ'?'Pièce de départ':'Au départ · '+grade(o)):grade(o)+' · '+(n>1?n+' effets':effects[0]||'Aucun bonus');
   return control(o.initial?'initialGear':(c.field?'found':'item')+o.id,
     glyph(o)+'<span class="wardName"><strong>'+name(o)+protect(o)+'</strong><small>'+subtitle+elementList(o)+'</small></span>'+
     balance(rows,false)+arrow,'wardLine','style="--tone:'+accent(o)+'"')
 }
 function inventory(c){
   const {state,field,set,hero}=c,{slot,order}=state,wear=current(c,slot);
   const element=Loot.elements.includes(order)?order:null;
   const tabs=labels.map((s,i)=>{
     const o=current(c,i),n=c.options.filter(a=>slotOf(a)===i&&a.id!==o.id&&(!element||matchesElement(a,element))).length;
     return control('slot'+i, glyph(o)+'<span>'+s+'</span>'+(n?'<b>'+n+'</b>':''),'wardSlot',
       'style="--tone:'+accent(o)+'" aria-pressed="'+(i===slot)+'" aria-label="'+s+' · '+n+' à comparer"')
   }).join('');
   const {filtered,total}=choices(c);
   const options=[['tier','Rareté'],['recent','Récentes'],['name','Nom'],['up','Sans perte'],...(field?[]:[['safe','Protégées']])];
   const option=([id,text])=>'<option value="'+id+'" '+(id===order?'selected':'')+'>'+text+'</option>';
   const orderBy='<div class="wardFilter">'+(element?elementIcon(element):'')+'<select id="gearOrder" aria-label="Trier ou filtrer les pièces">'+
     options.map(option).join('')+'<optgroup label="Dégâts ou résistance">'+
     Loot.elements.map(k=>option([k,Loot.elementNames[k]])).join('')+'</optgroup></select></div>';
   const active=control('wornInfo','<span class="wardName"><small>'+(empty(wear)?RPG.slots[slot]:check+' Équipé · '+grade(wear))+'</small><strong>'+name(wear)+protect(wear)+'</strong></span>'+(empty(wear)?'':arrow),
       'wearLine','style="--tone:'+accent(wear)+'"'+(empty(wear)?' disabled':''));
   const advice=field&&data.run.ground?.some(Loot.waiting)?'Des pièces t’attendent au sol. Ouvre la carte pour les retrouver.':
      field?'Approche-toi des faisceaux de lumière pour récupérer des pièces.':'Les monstres peuvent laisser des pièces. La première tombe au plus tard au sixième ennemi vaincu.';
   const blank='<div class="noGear">'+(element?elementIcon(element):icon('bag'))+'<strong>'+(total?'Aucun résultat':'Aucune autre pièce de ce type')+'</strong>'+
      (total?control('allGear','Tout afficher','minor'):hint(advice)+(!field?control('previewGear','Voir un exemple de comparaison','minor'):''))+'</div>';
   const cap=data.stash.length,overflow=cap+(field?c.items.length:0)>Loot.CAP;
   const info=overflow?'Réserve pleine au bilan. Les pièces portées puis les plus rares sont prioritaires.':
     !field&&cap>=Loot.CAP-10?'Réserve de butin · '+cap+' / '+Loot.CAP+' pièces. Le surplus sera recyclé au bilan.':
     field&&data.run.ground?.some(Loot.waiting)&&total?'Des pièces sont encore au sol. Repère les étoiles sur la carte.':'';
   const header=title(field?'Butin':'Équipement',hero+' · Niv. '+set.level+(field?' · En cours':data.run?' · Prochain départ':''),field?'':badge(data.shards));
   const primary=field?'Reprendre':data.run?'Reprendre':'Jouer';
   const actions=foot(btn('odds','Raretés'),!field&&RPG.recycleList(data).length?btn('bulk','Recyclage'):'',btn(field?'resume':'play',primary,true));
   const scroll='<div class="wardScroll" id="wardScroll">'+(info?hint(info):'')+
     (filtered.length?filtered.map(({o,rows})=>itemLine(c,o,rows)).join(''):blank)+'</div>';
   shell(field?'finds':'bag',header+'<div class="wardInventory"><section class="wardSetup"><div class="wardTabs">'+tabs+'</div>'+active+
     '<div class="wardReserve" id="wardStatus" role="status">'+(field?c.items.length+' pièce'+(c.items.length>1?'s':'')+' ramassée'+(c.items.length>1?'s':''): 'Réserve de butin · '+cap+' / '+Loot.CAP)+'</div></section>'+
     '<section class="wardStock"><div class="wardOrder"><strong>À comparer <span>'+filtered.length+'</span></strong>'+orderBy+'</div>'+scroll+'</section></div>'+actions,field?fieldBack:'port');
   $('wardScroll').scrollTop=state.scroll;
   $('gearOrder').onchange=e=>{state.order=e.target.value;state.scroll=0;inventory(c)}
 }
 function bag(slot){
   if(slot!==undefined)bagState={...listState(),slot};
   inventory(context(false))
 }
 function finds(from){
   if(from){
     fieldBack=from;
     const r=data.run,latest=r.finds?.at(-1);
     fieldState={...listState(),order:'recent',slot:latest?latest.id%3:0}
   }
   inventory(context(true))
 }
 function rememberPosition(c){
   if(mode()===(c.field?'finds':'bag'))c.state.scroll=$('wardScroll').scrollTop
 }
 function table(rows){
   if(!rows.length)return '<div class="noGear">'+icon('shield')+'<strong>Statistiques identiques</strong>'+hint('Changer de pièce ne modifiera pas les caractéristiques du héros.')+'</div>';
   const icons={attack:'sword',hp:'heart',spell:'fire',echo:'echo',speed:'zap',cd:'vortex',dash:'compass',heal:'heart',armor:'shield',leech:'heart'};
   return '<table class="impact"><thead><tr><th>Statistique</th><th>Avant</th><th>Après</th><th>Écart</th></tr></thead><tbody>'+
    rows.map(({key,label,before,after,delta,good})=>'<tr class="'+(good?'gain':'loss')+'"><th scope="row"><span>'+(elementIcon(key)||icon(icons[key]))+label+'</span></th><td>'+before+'</td><td>'+after+'</td>'+
     '<td><span><b aria-label="'+(good?'Gain':'Perte')+'">'+(good?'↑':'↓')+'</b> '+delta+'</span></td></tr>').join('')+
    '</tbody></table>'
 }
 function effects(a,b,hero){
   const heading=o=>'<strong style="--tone:'+accent(o)+'">'+name(o)+'</strong>';
   const forge=o=>'<small>'+(o?.level?'Forge +'+o.level+' incluse':'')+'</small>';
   const cell=(key,value)=>value?'<span>'+elementIcon(key)+value+'</span>':'<span class="absent" aria-label="Sans cet effet">—</span>';
   const pairs=Compare.pairedEffects(a,b,hero,(key,x,y)=>cell(key,x)+cell(key,y));
   return '<div class="wardEffects">'+heading(a)+heading(b)+(pairs.join('')||'<span>Aucun bonus</span><span>Aucun bonus</span>')+
     (a?.level||b?.level?forge(a)+forge(b):'')+'</div>'
 }
 function preview(){
   const {c,o,examples,back}=focus,slot=slotOf(o),restore=o.initial;
   const a=current(c,slot),rows=metrics(c,o);
   const index=examples?focus.page:focus.list.findIndex(item=>item.id===o.id),itemCount=examples?pairs.length:focus.list.length;
   const pager=itemCount>1&&index>=0?'<nav class="wardPage">'+control('earlierGear',arrow,'','aria-label="Pièce précédente"')+'<span>'+(index+1)+' / '+itemCount+'</span>'+control('laterGear',arrow,'','aria-label="Pièce suivante"')+'</nav>':'';
   const tab=(v,text)=>control('view'+v,text,'','aria-pressed="'+(focus.view===v)+'"');
   const heads='<div class="wardPair">'+part(a,wornLabel(a))+'<i class="swap">'+arrow+'</i>'+part(o,restore?'Départ':'Sélection')+'</div>';
   const summary='<div class="wardReading"><div class="wardSwitch">'+tab('Stats','Sur le héros')+tab('Items','Effets des pièces')+'</div>'+
     '<div class="wardScroll" id="gearStats">'+(focus.view==='Stats'?table(rows):
       effects(a,o,c.set.hero))+'</div></div>';
   let note='',main='',second='';
   if(examples){
     note='Exemple · Ton équipement reste inchangé.';
     main=btn('bag','Mon équipement',true);second=btn('back',back==='home'?'Accueil':'Retour')
   }else if(c.field){
     const space=restore||RPG.canWear(data,data.run,o.id);
     note=!space?'Sac plein. Libère une place au sanctuaire.':rows.some(v=>v.key==='hp')?'Changer le maximum de PV ne soigne pas le héros.':'Dès la reprise du combat';
     main=btn(restore?'restore'+a.id:'wear'+o.id,restore?'Remettre la pièce initiale':'Équiper maintenant',true,!space);
     second=btn('finds','Butin')
   }else{
     if(data.run)note='Pour la prochaine expédition';
     main=btn('equip'+o.id,'Équiper',true);
     second=btn('managePiece','Gérer')
   }
   if(!note&&c.set.hero===2&&slot===0)note='Les bonus de lame renforcent les tirs de Lyra.';
   if(!note&&rows.some(r=>['speed','cd','dash'].includes(r.key)))note='Une durée plus courte est un gain.';
   const heading=title('Comparer',(examples?'Exemple':c.hero)+' · '+RPG.slots[slot],pager,'Retour');
   const body='<div class="wardCompare"><section class="wardVisual">'+heads+balance(rows)+'</section>'+summary+'</div>';
   shell(examples?'example':c.field?'found':'detail',heading+body+(note?'<div class="wardNote">'+note+'</div>':'')+foot(second,main),back);
 }
 function manage(c,o,back){
   const worn=c.set.gear[o.id%3][0]===o.id,cost=RPG.forgeCosts[o.level];
   const forge=cost?'<div class="wardForge"><small>Forge · Rang '+o.level+' / 3</small><strong>Prochain rang · '+RPG.upgradeText(o,o.level+1,c.set.hero)+'</strong>'+
     btn('forge'+o.id,'Renforcer · '+cost+' fragments',true,data.shards<cost)+(data.shards<cost?hint('Il manque '+(cost-data.shards)+' fragments.'):'')+'</div>':hint('Forge au rang maximal');
   const tools=c.field?'':(RPG.generated(o)?btn('etch'+o.id,icon('smith')+'Retoucher un effet'):'')+forge+row(btn('lock'+o.id,o.locked?'Déverrouiller':'Protéger'),o.id>=3?btn('recycle'+o.id,'Recycler · +'+RPG.salvage(o),false,worn||o.locked):'');
   const body='<div class="wardScroll wardTools">'+properties(o,worn?'Équipé':RPG.slots[o.id%3],c.set.hero)+tools+'</div>';
   const action=worn?btn(c.field?'resume':'play',c.field||data.run?'Reprendre':'Jouer',true):btn('equip'+o.id,'Équiper',true);
   shell(c.field?'found':'manage',title(worn?'Pièce portée':'Gérer la pièce',c.hero+' · '+RPG.slots[o.id%3],c.field?'':badge(data.shards),'Retour')+body+
     (!c.field?'<div class="wardNote" id="wardStatus" role="status">'+(data.run?'Pour la prochaine expédition':'')+'</div>':'')+foot(btn(back,back==='compareBack'?'Comparer':back==='bilan'?'Bilan':back==='bulk'?'Recyclage':c.field?'Butin':'Équipement'),action),back)
 }
 function detail(id){
   const c=context(false),o=RPG.find(data,id);if(!o)return bag();
   const origin=mode();
   rememberPosition(c);
   if(origin==='bag'||origin==='bulk'||origin==='result')returnTo=origin==='result'?'bilan':origin;
   if(c.state.slot!==id%3){c.state.slot=id%3;c.state.scroll=0}
   if(data.worn[id%3]===id){manage(c,o,returnTo);return}
   const list=returnTo==='bag'?choices(c).filtered.map(v=>v.o):[o];
   focus={c,o,back:returnTo,list,view:'Stats'};
   if(origin==='manage'||origin==='recycle'||origin==='smithy')manage(c,o,'compareBack');
   else preview()
 }
 function found(id){
   const c=context(true),r=data.run;
   rememberPosition(c);
   const slot=id%3,worn=r.loadout.gear[slot][0]===id;
   const o=r.finds?.find(item=>item.id===id);
   if(!o){
     if(worn)manage(c,current(c,slot),'finds');else finds();
     return
   }
   const item=worn?c.options.find(t=>t.initial&&t.slot===slot):o;
   if(!item){finds();return}
   const list=choices(c).filtered.map(v=>v.o);
   focus={c,o:item,back:'finds',list,view:'Stats'};
   preview()
 }
 // Les trois exemples du grimoire montrent les dix bonus élémentaires.
 // La première dague correspond aux forces et faiblesses des Faubourgs.
 const pairs=[[117,7381],[26,163],[54500,276]];
 function demo(i=0,from='home',view='Stats'){
   exampleBack=from;
   const [before,after]=pairs[i].map(seed=>Loot.roll({seed,kills:6,loadout:{area:0}},{id:6,type:'crab'}));
   const slot=before.id%3,gear=[[0,0],[1,0],[2,0]];
   gear[slot]=[before.id,0,before];
   const set={area:0,level:1,gear,skill:'burst'};
   focus={examples:true,c:{field:true,set,hero:'Néri',rank:0,powers:[]},o:after,page:i,view,back:from};
   preview()
 }
 function gearCommand(key){
   const m=mode();
   if(m==='bag'||m==='finds'){
     const c=context(m==='finds');
     if(/^slot[0-2]$/.test(key)||key==='allGear'){
       if(key==='allGear')c.state.order='tier';else c.state.slot=+key.at(-1);
       c.state.scroll=0;inventory(c);return true
     }
     if(key==='wornInfo'||key==='initialGear'&&c.field){
       const id=c.set.gear[c.state.slot][0];
       if(id>=0)(c.field?found:detail)(id);
       return true
     }
     if(key==='previewGear'&&!c.field){demo(0,'bag');return true}
     if(['odds','bulk'].includes(key))rememberPosition(c)
   }
   if(key==='compareBack'&&m==='manage'){preview();return true}
   if(!['found','detail','example'].includes(m)||!focus)return false;
   if(key==='managePiece'&&m==='detail'){manage(focus.c,focus.o,'compareBack');return true}
   if(key==='viewStats'||key==='viewItems'){
     focus.view=key.slice(4);preview();return true
   }
   if(key==='earlierGear'||key==='laterGear'){
     const {list,page,examples,view}=focus,delta=key==='earlierGear'?-1:1;
     if(examples)demo((page+pairs.length+delta)%pairs.length,exampleBack,view);
     else if(list.length){
       const index=list.findIndex(item=>item.id===focus.o.id);
       focus.o=list[(index+list.length+delta)%list.length];
       preview()
     }
     return true
   }
   return false
 }
 return {bag,detail,finds,found,gearCommand,demo}
};
