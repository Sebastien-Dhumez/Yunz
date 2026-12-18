/* Les mêmes signes gravés se retrouvent dans le grimoire et dans le sac.
   Le nom court sert uniquement sous la pierre sélectionnée pour l'essai. */
const runeSigns={
 crit:['Critique','#ffca66','M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z M4 4l2 2m12 0 2-2M4 20l2-2m12 0 2 2'],
 critDmg:['Dég. crit.','#ff946e','M9 2l6 5 5-3-1 7 4 4-6 1-3 6-4-5-7 1 3-6-4-5 7 1Z M15 7l-6 9'],
 physical:['Physique','#ffc795','M8 13 17 3l5-1-1 5-10 9Z M5 12l7 7M3 21l5-5m-6 3 3 3'],
 magic:['Magie','#b9acff','M7 16 17 6l2 2L9 18Zm1-3 3 3m-6 0 3 3M5 3l.7 2.3L8 6l-2.3.7L5 9l-.7-2.3L2 6l2.3-.7Zm13 11 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'],
 armorPen:['Percée','#ffb46b','M3 11 5 5l7-3 3 1M9 21q-5-4-6-10m11 10q6-4 7-11M4 19 21 3m-6 1 6-1-1 6'],
 magicPen:['Brèche','#e699ff','M3 7l6-3h4l-3 5-7 2Zm18 5-1 5-5 4-4-2 4-5ZM17 2 6 14l5-1-4 9L19 9l-5 1Z'],
 drain:['Vol de vie','#ff8491','M3 5q9 4 18 0l-4 10-2-7H9l-2 7ZM12 13q6 8 0 9-6-1 0-9Z'],
 omni:['Omni','#ff83b7','M12 2q-7 8-7 12a7 7 0 1 0 14 0q0-4-7-12Zm0 8v7m-3.5-3.5h7'],
 reach:['Portée','#f9d078','M2 12h19m-6-6 7 6-7 6M4 8l4 4-4 4m5-8 4 4-4 4'],
 area:['Zone','#fabb83','M3 12a9 9 0 1 1 9 9 9 9 0 0 1-9-9Zm5 0a4 4 0 1 1 4 4 4 4 0 0 1-4-4ZM1 12h4m14 0h4M12 1v4m0 14v4'],
 accuracy:['Précision','#ffe49a','M4 12a8 8 0 1 1 8 8 8 8 0 0 1-8-8ZM2 12h5m10 0h5M12 2v5m0 10v5m-1-10 1-1 1 1-1 1Z'],
 speed:['Cadence','#ffca66','M3 7h6M2 12h4m-3 5h4M16 2 7 14h6l-3 8 11-13h-7Z'],
 defense:['Armure','#89caff','M3 5l5-3q4 6 8 0l5 3 2 5-5 1-1 6 1 3-6 2-6-2 1-3-1-6-5-1ZM7 10l5 3 5-3m-10 5 5 3 5-3'],
 ward:['Résist.','#b99ffc','M12 2 3 6q0 12 9 16 9-4 9-16Zm0 4 3 6-3 5-3-5Z'],
 regen:['Régén.','#7ce2b7','M12 21 4 13C-2 7 5 0 12 6c7-6 14 1 8 7ZM12 8v7m-3.5-3.5h7'],
 shield:['Bouclier','#62eadf','M12 2 3 6q0 12 9 16 9-4 9-16ZM6 8l6-2 6 2-2 6-4 4-4-4Zm6-2v12'],
 dodge:['Esquive','#7bc8ff','M2 5l8 7-8 7m7-14 8 7-8 7m7-14 6 7-6 7'],
 block:['Blocage','#97daff','M5 8v7q0 4 7 7 7-3 7-7V8l-7-3ZM2 2l20 16M2 18 22 2'],
 thorns:['Épines','#cfe592','M4 21l6-10V3l3 5 6-6-2 8 5-1-5 5-7 1ZM3 10V6l4 6m5 7 6-2-1 4'],
 mitigation:['Réduc.','#83e4f6','M12 2 3 6q0 12 9 16 9-4 9-16ZM8 9l4 3 4-3m-8 4 4 3 4-3'],
 tenacity:['Ténacité','#99b5ff','M9 5Q18-1 21 6q2 5-4 9l-2 1m0-4 2-2M7 9q-8 7-2 11 5 4 11-2M3 2l6 7H6m15 13-6-7h4'],
 hp:['PV max.','#ff738a','M12 21 4 13C-2 7 5 0 12 6c7-6 14 1 8 7ZM6 9l2-2'],
 move:['Marche','#79e4c8','M4 3h10v8l6 4q2 1 2 4H4l2-7Zm2 5h7m-7 4h7M3 22h18'],
 energy:['Énergie','#c49bff','M12 2l7 5-2 10-5 5-5-5L5 7Zm0 0-2 7 2 13 2-13Zm-7 5 5 2h4l5-2'],
 cost:['Coût','#cca8ff','M2 5l6 6 6-6M2 11l6 6 6-6m4 0q-8 10 0 11 8-1 0-11Z'],
 stealth:['Furtivité','#70e7c7','M4 17q2-12 8-15 6 3 8 15l-4 4-4-3-4 3ZM7 13l4-2h3l3 2m-8 2 1 1m5-1-1 1'],
 unstoppable:['Élan','#94e8c1','M3 4l10 8L3 20l4-8ZM13 4l9 8-9 8 4-8Z'],
 invuln:['Invuln.','#fae079','M12 4 7 7v7l5 7 5-7V7ZM7 8 1 4l2 7 4 2m10-5 6-4-2 7-4 2'],
 cd:['Recharge','#93dfdc','M5 3h14m-13 0q0 5 6 9-6 4-6 9h12q0-5-6-9 6-4 6-9ZM5 21h14M8 7h8m-7 11 3-3 3 3'],
 bleed:['Sang','#ff7585','M9 2q-6 8-6 11a6 6 0 0 0 12 0q0-3-6-11Zm-3 12 2 2M19 11q-5 8 0 10 5-2 0-10Z'],
 poison:['Poison','#a3e077','M8 16q-5-1-5-7 0-7 9-7t9 7q0 6-5 7v5H8ZM8 9l2 2m6-2-2 2m-3 7v3m2-3v3'],
 burn:['Brûlure','#ffa44e','M11 2q8 6 6 12l4-6c2 19-25 17-17-1l3 6q5-4 4-11Zm1 10q-8 9 0 10 5-1 0-10Z'],
 chill:['Gel','#7fe5ff','M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l3-2-1-4m14 6-3-2 1-4M4 13l3 2-1 4m14-6-3 2 1 4'],
 stun:['Choc','#fff382','M3 10q7-4 18 0 3 5-9 5-11 0-9-5ZM10 3l1 3 4 1-4 1-1 3-1-3-4-1 4-1Zm7 10 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'],
 root:['Racines','#c6d878','M12 2v20M5 4l7 7 7-7M3 21l3-7 6-2 6 2 3 7M8 21l4-6 4 6M2 11l4 3m16-3-4 3'],
 silence:['Silence','#dbacff','M3 10h4l6-6v10M3 10v5h4l6 5v-2m4-8 5 5m0-5-5 5'],
 blind:['Cécité','#dda9fc','M3 3l18 18M6 7l-5 5q6 8 14 6m3-2 5-4q-5-8-14-6m1 4a3 3 0 0 0 4 4'],
 fear:['Peur','#deacff','M4 21V10q0-8 8-8t8 8v11l-4-3-4 4-4-4Zm5-13v2m6-2v2m-5 5q2-4 4 0'],
 charm:['Charme','#ff94ce','M12 17 6 11C1 6 8 2 12 7c4-5 11-1 6 4ZM2 6v7l6 5m14-12v7l-6 5m-4 2v2'],
 vulnerable:['Faille','#ff9487','M15 4l6 2q0 11-9 16l2-8-4 1 3-6-4 2 3-9-9 4q0 10 6 14'],
 weakness:['Faiblesse','#e5b3e6','M3 3l5 1 5 6-5 3L4 8Zm12 9 2 3-3 3-3-3Zm-3 8 7-7m-2 4 5 5'],
 hemorrhage:['Hémor.','#ff6f94','M12 2q-8 9-8 13a8 7 0 0 0 16 0q0-4-8-13ZM8 15h8']
};
function runeGlyph(key){
 if(!Object.hasOwn(runeSigns,key))return '';
 const [,color,path]=runeSigns[key];
 return '<svg class="art runeGlyph" viewBox="0 0 24 24" fill="'+color+'" fill-opacity=".16" stroke="'+color+
   '" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>'
}

/* Le grimoire est un brouillon local. Il montre séparément les valeurs
   de la tenue du sanctuaire et les pierres prêtées pour l'essai. */
const runeCatalog={
   ...Loot.runes,
   speed:{name:'Vitesse d’attaque',group:'Attaque',unit:'%',info:'Réduit la durée de chaque frappe ou tir. Les réductions se multiplient.'},
   hp:{name:'Vie maximale',group:'Défense',unit:'PV',info:'Augmente la réserve de vie du héros dès le départ.'},
   cd:{name:'Recharge du sort',group:'Mobilité',unit:'%',info:'Réduit le délai entre deux sorts. Les réductions se multiplient.'}
 };

function createRuneUI({$,data,panel,icon,btn}){
 const catalog=runeCatalog;
 const groups=['Attaque','Défense','Mobilité','Altérations'];
 const families=groups.map(name=>Object.keys(catalog).filter(k=>catalog[k].group===name));
 const tones=['#ffc084','#92dfff','#94e9c5','#e7b6ff'];
 const shown=(value,k)=>String(Math.round(value*10)/10).replace('.',',')+' '+catalog[k].unit;
 const sign=k=>['speed','cd','cost'].includes(k)?'−':'+';
 let hero,stats,selected,group,picks,scroll;
 const key=()=>picks[group];
 function open(){
   hero=data.hero??0;
   // Le bonus de PV du niveau ne provient pas de l'équipement.
   stats=RPG.stats({...RPG.snapshot(data),level:1,talents:0});
   selected=['crit','shield','burn'];group=0;
   picks=families.map(keys=>keys[0]);scroll=groups.map(()=>0);
   show()
 }
 function worn(k){
   const value=k==='cd'||k==='speed'?(1-stats[k])*100:stats[k]||0;
   return (value?sign(k):'')+shown(value,k)
 }
 function list(){
   const tabs=groups.map((label,i)=>'<button data-do="runeGroup'+i+'" aria-pressed="'+(i===group)+'" style="--inkRune:'+tones[i]+'">'+
     icon(['sword','shield','dash','skull'][i])+label+'</button>').join('');
   const choices=families[group].map(k=>{
     const title=catalog[k].name,taken=selected.includes(k);
     return '<button data-do="runeView-'+k+'" aria-pressed="'+(key()===k)+'" aria-label="'+title+
       (taken?' · Dans l’essai':'')+'" style="--inkRune:'+runeSigns[k][1]+'"><i>'+runeGlyph(k)+'</i>'+
       '<span>'+title+'</span>'+(taken?'<b aria-hidden="true">✓</b>':'')+'</button>'
   }).join('');
   return '<div class="runeGroups" role="group" aria-label="Famille d’effets">'+tabs+'</div>'+
    '<div id="runeList" role="group" aria-label="'+groups[group]+'">'+choices+'</div>'
 }
 function detail(){
   const k=key(),{name,info,cap,unit}=catalog[k];
   const taken=selected.includes(k),limit=!taken&&selected.length===5;
   const levels=Loot.tiers.map((tier,i)=>{
     const [lo,hi]=Loot.range(k,i);
     return '<span style="color:'+Loot.colors[i]+'" aria-label="'+tier+' '+(lo===hi?lo:lo+' à '+hi)+' '+unit+'">'+
       '<small>'+(i===3?'Légend.':tier)+'</small><b>'+(lo===hi?lo:lo+'–'+hi)+'</b></span>'
   }).join('');
   const label=limit?'Retire un effet pour en ajouter un':(taken?'Retirer de l’essai':'Ajouter à l’essai')+
     ' <b>'+sign(k)+shown(Loot.range(k,4)[1],k)+'</b>';
   return '<div class="runeDetail" style="--inkRune:'+runeSigns[k][1]+'"><div aria-live="polite">'+
     '<div class="runeHeading"><i>'+runeGlyph(k)+'</i><div><h3>'+name+'</h3>'+
     '<div>Porté <b>'+worn(k)+'</b>'+(cap?' · Plafond '+shown(cap,k):'')+'</div></div></div>'+
     '<p>'+info+'</p><div class="runeLevels" aria-label="Valeurs par rareté en '+unit+'">'+levels+'</div></div>'+
     btn('runeToggle',label,false,limit)+'</div>'
 }
 function advice(){
   if(!selected.length)return 'Ajoute au moins un effet.';
   const alerts=[];
   if(selected.includes('critDmg')&&!selected.includes('crit'))alerts.push('Ajoute « Chance de critique » pour les dégâts critiques.');
   if(hero===2&&selected.some(k=>k==='physical'||k==='armorPen'))alerts.push('Lyra n’inflige pas de dégâts physiques.');
   return alerts.join(' ')||'3 vagues · Sans gain ni dépense'
 }
 function kit(message){
   const slots=Array.from({length:5},(_,i)=>{
     const k=selected[i];
     if(!k)return '<i aria-hidden="true">◇</i>';
     const label='Retirer '+catalog[k].name+' de l’essai';
     return '<button style="--inkRune:'+runeSigns[k][1]+'" data-do="runeDrop-'+k+'" aria-label="'+label+'" title="'+label+'">'+
       runeGlyph(k)+'<span>'+runeSigns[k][0]+'</span><b aria-hidden="true">×</b></button>'
   }).join('');
   const picker=RPG.heroes.map((h,i)=>'<option value="'+i+'"'+(hero===i?' selected':'')+'>'+h+'</option>').join('');
   return '<div class="runeKit"><div class="runeCaption"><strong>Essai mythique · '+selected.length+'/5</strong>'+
    '<span>Valeurs maximales</span></div><div class="runeSlots" role="group" aria-label="Effets de l’essai">'+slots+'</div></div>'+
    '<div class="runeFoot"><div class="runeLaunch"><label>'+icon(['sword','shield','astral'][hero])+RPG.heroes[hero]+
    ' <b>⌄</b><select id="runeHero" aria-label="Héros de l’essai">'+picker+'</select></label>'+
    btn('runeTry','Essai gratuit',true,!selected.length)+'</div>'+
    '<div role="status">'+(message||advice())+'</div></div>'
 }
 function show(focus='',message=''){
   panel('runes','Grimoire de Vesper','Effets du butin <small>'+Object.keys(catalog).length+'</small>',
     list()+detail()+kit(message),'port',true);
   const dialog=$('dialog'),picker=$('runeHero');
   dialog.classList.toggle('runeStill',data.settings.reduced);
   $('runeList').scrollTop=scroll[group];
   picker.onchange=()=>{
     if(!RPG.isHero(+picker.value))return;
     hero=+picker.value;scroll[group]=$('runeList').scrollTop;show('hero')
   };
   if(focus){
     const control=focus==='hero'?picker:dialog.querySelector('[data-do="'+focus+'"]');
     control?.focus({preventScroll:true})
   }
 }
 function action(cmd){
   scroll[group]=$('runeList').scrollTop;
   const family=groups.findIndex((_,i)=>cmd==='runeGroup'+i);
   if(family!==-1)group=family;
   else if(cmd.startsWith('runeView-')){
     const k=cmd.slice(9);
     if(!families[group].includes(k))return;
     picks[group]=k
   }else if(cmd==='runeToggle'||cmd.startsWith('runeDrop-')){
     const k=cmd==='runeToggle'?key():cmd.slice(9);
     if(selected.includes(k))selected=selected.filter(v=>v!==k);
     else if(cmd==='runeToggle'&&selected.length<5)selected.push(k);
     else return;
     cmd='runeToggle'
   }else return;
   show(cmd)
 }
 function trial(){
   if(!selected?.length)return null;
   scroll[group]=$('runeList').scrollTop;
   return Voyage.runeTrial(hero,selected.slice())
 }
 return {open,action,trial,restore(message){show('runeTry',message)}}
}
