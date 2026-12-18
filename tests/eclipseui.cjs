/* node tests/eclipseui.cjs · Le menu contrôle une copie du jeu, jamais la campagne. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const code=['loot','tower','profile','world','shards','contracts','rpg','arcana','voyage','eclipseui','talentui'].map(src).join('\n');
const noop=()=>{},stored=new Map(),layers=[];
const {Menu,Editor,D,G,V,T,P,S}=vm.runInNewContext(code+'\n;({Menu:EclipseUI,Editor:TalentUI,D:Profile.data,G:RPG,V:Voyage,T:Tower,P:Profile,S:Skies})',{
 Sound:{scene:noop,sfx:noop},Sprites:{hero:noop},TalentArt:{icon:noop,star:noop},StarVault:{draw:noop},
 EclipseArt:{icon:noop,banner(c,w,h,s,t,reduced){layers.push([s,t,reduced])}},
 EclipseGround:{warm:noop,clear:noop},matchMedia:()=>({matches:false}),
 localStorage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)}
});
let text,mode,els,heading;
const $=id=>els[id];
function panel(k,over,title,html){
 mode=k;heading=title;text=over+' '+html;els={};
 for(const [,id] of html.matchAll(/\bid="([^"]+)"/g)){
   assert(!els[id],'Identifiant en double '+id);
   els[id]={dataset:{},style:{setProperty:noop},setAttribute(k,v){this[k]=v},getContext(){return {}},focus:noop}
 }
}
const args={$,data:D,panel,icon:()=>'',btn:(id,title)=>'<button data-do="'+id+'">'+title+'</button>'};
const editor=Editor(args),menu=Menu({...args,talents:editor});
const act=menu.action,skill=editor.action,t=G.talents,play=require('./towerpilot.cjs')(V);
assert(P.available);
for(let n=1;n<=6;n++){
 const level=[1,2,3,5,8,12][n-1];
 for(const slot of [0,1]){
   const mask=S.preset(slot,n);
   assert(t.valid(mask,level));
   assert.equal(t.spent(mask),n);
   assert.equal(S.rank(mask,1),Math.max(n-3,0));
   assert.equal(S.rank(mask,slot?0:2),Math.min(3,n))
 }
}
assert.equal(S.span(6042),'1 min 0,42 s');
const base=P.exportJSON();
menu.open();
assert.equal(mode,'skies');
assert.equal(menu.trial(),null);
assert($('ecEdit0')&&$('ecEdit1')&&$('ecAsk1')&&!$('ecAsk0'));
assert.equal(act('back'),false);
for(let h=0;h<3;h++){
 act('skyPick'+h);
 act('skyAsk1');assert.equal(mode,'attune');
 assert.match(text,/sans talent/);
 act('skyCancel');act('skyApply');assert.equal(mode,'skies');
 act('skyChallenge');
 assert.equal(mode,'eclipse');assert.match(text,/Prêt/);
 const r=menu.trial();
 assert.equal(r.loadout.hero,h);assert.equal(r.loadout.talents,64);assert.equal(r.duskMask,1);
 act('back');
}
assert.equal(P.exportJSON(),base);
D.settings.reduced=true;
menu.animate(9);assert.deepEqual(layers.slice(-2),[[0,0,true],[1,0,true]]);
D.xp=3800;D.talents=[7,56,504];D.run=V.start(559,0,[],G.snapshot(D,2));T.start(D,1);
const runs=()=>JSON.stringify([D.run,D.tower]),unchanged=runs();
menu.open('bilan',2);
assert.equal(menu.origin,'bilan');
act('skyEdit1');assert.equal(heading,'Crépuscule');assert.equal(editor.slot,1);
skill('talentAdvice');assert(editor.confirming);assert(!editor.trial());
skill('talentCancel');assert(!D.dusk);
skill('talentAdvice');skill('talentAccept');skill('talentAccept');
assert.equal(t.mask(D,2,1),63);
assert.equal(t.mask(D,2),504);
assert.equal(D.hero,0);
menu.returnFromEditor(editor.hero,editor.slot);
act('skyAsk1');assert.match(text,/Comète/);assert.match(text,/Clair de lune/);
assert(!text.includes('Astre jumeau'),'Les talents communs sont déjà actifs');
act('back');assert.equal(t.active(D,2),0);
act('skyAsk1');act('skyApply');act('skyApply');
assert.equal(G.snapshot(D,2).talents,63);
assert.equal(G.snapshot(D,0).talents,7);
assert.equal(unchanged,runs());
act('skyChallenge');
assert(!text.includes('Prêt'));
const r=menu.trial();
assert.equal(r.loadout.talents,504);
assert.equal(r.duskMask,63);
let n=0;
while(r.stage==='combat'&&n++<4800)V.step(r,play(r));
assert.equal(r.stage,'won');
const noProgress=()=>JSON.stringify({...D,eclipse:undefined});
const noGain=noProgress();
menu.finish(r);
assert.equal(heading,'Victoire');assert.match(text,/Nouveau record/);
assert.match(text,/Réessayer/);
assert.equal(D.eclipse[2],Math.round(r.time*100));
assert.equal(noProgress(),noGain);
const save=P.exportJSON();
const again=menu.trial();
assert.equal(again.loadout.hero,2);assert.equal(again.loadout.talents,504);
for(let i=0;i<5000&&again.stage==='combat';i++)V.step(again,{x:0,y:0});
assert.equal(again.stage,'lost');
menu.finish(again);assert.equal(heading,'Défaite');assert.match(text,/Non atteinte/);
assert.equal(P.exportJSON(),save);
act('skyPlan');act('skyEdit1');
skill('talentReset');skill('talentClear');
assert.equal(t.mask(D,2),0);assert.equal(t.mask(D,2,0),504);
assert.equal(unchanged,runs());
menu.open('home',2,true);
assert.equal(menu.trial().duskMask,63);
assert(P.importJSON(save,V.valid));assert.equal(t.mask(D,2),63);assert.equal(unchanged,runs());
console.log('OK · Configurations, comparaison, prêt, conseil, victoire et défaite, retour et campagne intacte.');
