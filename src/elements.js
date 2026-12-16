/* Lecture seule. Choisir un autre secteur simule les affinités de ses
   ennemis sans changer de destination ni équiper la tenue d'exemple. */
const ElementUI=({$,data,panel,icon,btn,row})=>{
 const glyph=k=>'<span class="elGlyph" style="--el:'+Loot.elementColors[k]+'">'+icon(k)+Loot.elementNames[k]+'</span>';
 const percent=v=>String(v).replace('.',',')+' %';
 let back,kit,area,demo,visible;
 function affinities(i,link=false){
   const {attack,weak}=Loot.affinity(i);
   const html='<span>Attaque '+glyph(attack)+'</span><span>Faiblesse '+glyph(weak)+'</span>';
   return link?'<button class="elPair" data-do="elements">'+html+'</button>':'<div class="elPair">'+html+'</div>'
 }
 function mod(k,v,hero){
   const e=Loot.elementKey(k),text=Loot.describe(k,v,hero);
   return e?'<span class="elGlyph" style="--el:'+Loot.elementColors[e]+'">'+icon(e)+text+'</span>':text
 }
 function open(from,r=null,direct=false){
   back=from;
   kit=r?r.loadout:RPG.snapshot(data);
   area=kit.area;
   demo=direct&&!kit.gear.some(g=>g[2]?.mods.some(([k])=>Loot.elementKey(k)));
   show()
 }
 function example(){
   // Trois tirages normaux du jeu réunissant les dix propriétés.
   return {...kit,gear:[342,160,83650].map(seed=>{
     const o=Loot.roll({seed,kills:6,loadout:{area:0}},{id:6,type:'crab'});
     return [o.id,o.level,o]
   })}
 }
 function scene(){
   const select=RPG.sectors.map((a,i)=>'<option value="'+i+'"'+(i===area?' selected':'')+'>'+a.name+'</option>').join('');
   return '<div class="elScene"><div class="elPreview"><canvas id="elScene" aria-hidden="true" width="360" height="112"></canvas>'+
     '<label><strong>'+RPG.sectors[area].name+'</strong><b>⌄</b><select aria-label="Aperçu du secteur" id="elSector">'+select+'</select></label>'+
     affinities(area)+'</div></div>'
 }
 function table(stats){
   const {attack,weak}=Loot.affinity(area);
   const lines=Loot.elements.map(k=>{
     const hit=stats[k]||0,def=stats[Loot.resistKey(k)]||0;
     return '<tr style="--el:'+Loot.elementColors[k]+'"><th scope="row">'+glyph(k)+'</th>'+
       '<td'+(weak===k?' class="elOn"':'')+'>'+(hit?'+'+percent(hit):'0 %')+'</td>'+
       '<td'+(attack===k?' class="elOn"':'')+'>'+percent(def)+'</td></tr>'
   }).join('');
   const control=(key,label,on)=>'<button data-do="'+key+'" aria-pressed="'+on+'">'+label+'</button>';
   const damage=Loot.bonus(stats,area),res=stats[Loot.resistKey(attack)]||0;
   return '<div class="elStats"><div class="elTabs">'+control('myElements','Mon équipement',!demo)+control('demoElements','Exemple',demo)+'</div>'+
     '<table aria-label="Bonus cumulés des pièces équipées"><thead><tr><th>Élément</th><th>Dégâts</th><th>Résistance</th></tr></thead><tbody>'+lines+'</tbody></table>'+
     '<div class="elTotals" aria-live="polite"><div>Dégâts ajoutés<strong>+'+percent(damage)+'</strong></div>'+
     '<div>Dégâts reçus<strong>'+(res?'−':'')+percent(res)+'</strong></div></div></div>'
 }
 function show(){
   const field=back==='pause-panel',hero=RPG.heroes[kit.hero??0];
   visible=demo?example():kit;
   const stats=RPG.stats(visible);
   const {weak,attack}=Loot.affinity(area),name=Loot.elementNames;
   const boosted=stats[weak]?name[weak]+' · +'+percent(stats[weak])+' × 1,5 = +'+percent(Loot.contribution(stats,weak,weak)):
     'Bonus de dégâts × 1,5 pour l’élément '+name[weak];
   const tip='<div class="elTip"><b style="color:'+Loot.elementColors[weak]+'">'+boosted+
     '</b>Les dégâts se cumulent. Seule la résistance '+name[attack]+' protège ici.</div>';
   const buttons=field?row(btn('back','Pause'),btn('resume','Reprendre',true)):
     row(btn('back',back==='map'?'Campagne':'Sanctuaire'),btn('smithy',icon('smith')+'Forge',true));
   panel('elements',hero+' · '+(demo?'Exemple de butin':field?'En combat':'Prochain départ'),'Les cinq éléments',
     scene()+table(stats)+'<div class="elFoot">'+tip+buttons+'</div>',back,true);
   const picker=$('elSector');
   picker.onchange=()=>{
     const next=+picker.value;
     if(!RPG.isSector(next))return;
     area=next;Sound.sfx('rune');show();$('elSector').focus({preventScroll:true})
   };
   animate(performance.now()/1000)
 }
 function toggle(key){
   demo=key==='demoElements';show();
   $('dialog').querySelector('[data-do="'+key+'"]').focus({preventScroll:true})
 }
 function animate(t){
   const reduced=data.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   ElementArt.draw($('elScene'),area,kit.hero??0,t,reduced,visible.gear,data.blue)
 }
 return {open,animate,toggle,mod,affinities,get area(){return area}}
};
