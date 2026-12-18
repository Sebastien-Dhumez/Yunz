/*
 * Yunz — Les Cendres de Vesper
 * Partition et synthèse originales, sans échantillons externes.
 * Les temps de la partition sont en croches, les hauteurs en notes MIDI.
 */
const Sound = (() => {
  'use strict';
  let ac, music, effects, wind, phraseBus, breeze, embers, timer;
  let sceneName='port', lit=false, asleep=false, unavailable=false;
  let levels=[.68,.78,.62], tick=0, next=0, ending=false, towerTick=0;
  let timbre={}, clips={}, active=new Set(), last=Object.create(null);
  const hz=n=>440*Math.pow(2,(n-69)/12);
  const atLevel=(node,v,time=.025)=>node.gain.setTargetAtTime(v,ac.currentTime,time);
  function amp(dest,v=1){
    const g=ac.createGain();g.gain.value=v;g.connect(dest);return g;
  }
  function volume(m,e,a) {
    levels=[m,e,a].map((x,i)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):levels[i]);
    if(levels[1]<.001)clearWarnings();
    if (music) [music,effects,wind].forEach((bus,i)=>atLevel(bus,levels[i]));
  }
  // Crépitements courts, vent entre les pierres et appels au lointain.
  // Les trois textures ont des durées différentes pour éviter une reprise audible.
  function texture(seconds,kind){
    const sr=22050,n=Math.round(sr*seconds),buf=ac.createBuffer(1,n,sr);
    const out=buf.getChannelData(0);
    let seed=38127,lo=0,mid=0,hi=0,spark=0,thump=0;
    for(let i=0;i<n;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=seed/2147483648-1;
      if(kind==='hiss'){out[i]=x;continue;}
      lo+=.009*(x-lo);mid+=.043*(x-mid);hi+=.23*(x-hi);
      const t=i/sr;
      if(kind==='fire'){
        if(x>.99945){spark=.23+Math.abs(lo)*4;thump=spark*.64;}
        spark*=.986;thump*=.994;
        out[i]=(x-hi)*spark+(hi-mid)*thump+mid*(.15+.03*Math.sin(t*7.9));
      }else if(kind==='crow'){
        const f=430-124*t+48*Math.sin(13*t)+13*Math.sin(111*t)+mid*132;
        spark+=2*Math.PI*f/sr;
        const rasp=Math.sin(spark)+.67*Math.sin(2*spark)+.41*Math.sin(3*spark)+.9*(hi-mid);
        out[i]=.34*rasp*Math.pow(Math.sin(Math.PI*i/n),.7)*(.7+.24*Math.cos(172*t));
      }else{
        const gust=.65+.22*Math.sin(1.7*t+.6*Math.sin(3*t))+.11*Math.cos(3.21*t);
        out[i]=((hi-mid)*.116+(mid-lo)*.62+lo*.75)*gust;
      }
      out[i]*=Math.min(1,i/880,(n-i-1)/880);
    }
    return buf;
  }
  function bed(bus,kind,duration,pan){
    const g=amp(bus,0),src=ac.createBufferSource();
    src.buffer=texture(duration,kind);src.loop=true;
    if(ac.createStereoPanner){
      const p=ac.createStereoPanner();p.pan.value=pan;src.connect(p);p.connect(g);
    }else src.connect(g);
    src.start();return g;
  }
  function raven(t,rate){
    const a=ac.createBufferSource(),g=amp(breeze,.07);
    a.buffer=clips.crow;a.playbackRate.value=rate;a.connect(g);
    a.onended=()=>{a.disconnect();g.disconnect();};
    a.start(t);
  }
  function setup(){
    const A=window.AudioContext||window.webkitAudioContext;
    if(!A){unavailable=true;return;}
    ac=new A({latencyHint:'interactive'});
    const limiter=ac.createDynamicsCompressor();
    limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=5;
    limiter.attack.value=.004;limiter.release.value=.16;limiter.connect(ac.destination);
    music=amp(limiter,levels[0]);effects=amp(limiter,levels[1]);wind=amp(limiter,levels[2]);
    // Réflexions du transept. Les indices d'attaque restent nets au premier plan.
    for(const [delay,gain,feedback] of [[.053,.145,.238],[.113,.134,.37],[.184,.114,.405]]){
      const hall=ac.createDelay(.3),wall=ac.createBiquadFilter();
      wall.frequency.value=2610;hall.delayTime.value=delay;hall.connect(wall);
      wall.connect(amp(limiter,gain));wall.connect(amp(hall,feedback));
      music.connect(hall);effects.connect(amp(hall,.53));wind.connect(amp(hall,.36));
    }
    function shape(name,values){
      timbre[name]=ac.createPeriodicWave(new Float32Array(values.length+1),new Float32Array([0,...values]));
    }
    shape('organ',[1,.57,.29,.26,.04,.16,.03,.095,.03,.05,.01,.028]);
    shape('choir',[.85,.22,.52,.34,.06,.02,.055,.064,.016,.009]);
    shape('cello',[1,.59,.31,.39,.204,.128,.09,.04,.012,.02]);
    shape('viol',[1,.46,.39,.26,.21,.156,.125,.061,.071,.044,.024,.027]);
    shape('quill',[1,.63,.36,.25,.2,.17,.04,.08,.14,.12,.034,.017,.041,.013]);
    shape('lute',[1,.37,.24,.046,.09,.062,.015,.029,.012]);
    shape('shiver',[1,.035,.23,0,.18,0,.065,0,.046]);
    clips.hiss=texture(1.2,'hiss');clips.crow=texture(.395,'crow');
    breeze=bed(wind,'wind',11.9,-.22);embers=bed(wind,'fire',5.38,.26);
    changeMusic();
  }
  function start(){
    if(unavailable)return;
    if(!ac)try{setup();}catch(err){unavailable=true;return;}
    if(ac&&!asleep&&ac.state!=='running')resume();
  }
  function suspend(){
    clearWarnings();
    asleep=true;clearInterval(timer);timer=null;
    if(ac&&ac.state==='running')ac.suspend().catch(()=>{});
  }
  function resume(){
    asleep=false;
    if(!ac||unavailable)return;
    if(ac.state!=='running')ac.resume().catch(()=>{});
    if(!ending&&!timer){schedule();timer=setInterval(schedule,55);}
  }
  // Chaque incantation suit son propre ennemi. Couper la cloche n'interrompt
  // ni le battement d'ailes voisin ni la musique, même au milieu d'une horde.
  const warnings=new Map();
  function cutWarning(owner){
    const cue=warnings.get(owner);
    if(!cue)return;
    warnings.delete(owner);
    atLevel(cue.bus,0,.005);
    for(const src of cue.voices)src.stop(ac.currentTime+.028);
  }
  function clearWarnings(){
    for(const owner of warnings.keys())cutWarning(owner);
  }
  // Une voix possède sa propre enveloppe et détruit ses nœuds à la fin.
  function play(bus,kind,t,startHz,endHz,life,level,attack=.005,hold=0,pan=0,cue=null){
    if(!level||active.size>=78||(bus===effects&&active.size>59&&level<.08))return;
    if(cue){
      if(!cue.bus){cue.bus=amp(bus);warnings.set(cue.owner,cue);}
      bus=cue.bus;
    }
    const g=ac.createGain(),p=g.gain,stop=t+life;
    let src,filter,stereo;
    if(kind==='hiss'){
      src=ac.createBufferSource();src.buffer=clips.hiss;
      filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.85;
      filter.frequency.setValueAtTime(startHz,t);filter.frequency.exponentialRampToValueAtTime(endHz,stop);
      src.connect(filter);filter.connect(g);
    }else{
      src=ac.createOscillator();
      if(timbre[kind])src.setPeriodicWave(timbre[kind]);else src.type=kind;
      src.frequency.setValueAtTime(startHz,t);
      if(startHz!==endHz)src.frequency.exponentialRampToValueAtTime(endHz,stop);
      src.connect(g);
    }
    p.setValueAtTime(.00001,t);p.linearRampToValueAtTime(level,t+attack);
    if(hold>0)p.linearRampToValueAtTime(level*.76,t+hold+attack);
    p.exponentialRampToValueAtTime(.00005,stop);
    if(pan&&ac.createStereoPanner){
      stereo=ac.createStereoPanner();stereo.pan.value=pan;g.connect(stereo);stereo.connect(bus);
    }else g.connect(bus);
    active.add(src);
    if(cue)cue.voices.add(src);
    src.onended=()=>{
      active.delete(src);src.disconnect();if(filter)filter.disconnect();if(stereo)stereo.disconnect();g.disconnect();
      if(cue&&cue.voices.delete(src)&&!cue.voices.size){
        cue.bus.disconnect();
        if(warnings.get(cue.owner)===cue)warnings.delete(cue.owner);
      }
    };
    src.start(t);src.stop(stop+.006);
  }
  function note(bus,kind,n,time,d,v,pan=0){
    const f=hz(n);
    const attack={organ:.033,choir:.145,viol:.047,cello:.024,quill:.003}[kind]||.007;
    const start=kind==='choir'?.991:kind==='viol'?.996:1;
    const hold=kind==='quill'?0:Math.max(.01,d*(kind==='cello'?.51:.68)-attack);
    play(bus,kind,time,f*start,f,d,v,attack,hold,pan);
    if(kind==='quill')play(bus,'sine',time,f*4.008,f*3.989,.102,v*.18,.002,0,pan);
  }
  function bell(bus,n,time,v,d=1.6){
    const f=hz(n);
    for(const [ratio,amp,decay,pos] of [[.5,.51,1,-.28],[1,1,.89,0],[1.189,.23,.54,.24],[2.013,.39,.36,.13],[2.72,.21,.22,-.13]]){
      play(bus,'sine',time,f*ratio,f*ratio*.997,d*decay,v*amp,.005,0,pos);
    }
  }
  // La lamelle frappée du célesta laisse la caisse résonner après
  // l'extinction des deux partiels métalliques du marteau.
  function celesta(bus,n,t,d,v,pan){
    const f=hz(n);
    play(bus,'sine',t,f*1.001,f,d,v,.006,.049,pan);
    play(bus,'sine',t,f*2.013,f*2.006,d*.43,v*.26,.004,.009,pan);
    play(bus,'sine',t,f*3.976,f*3.958,.113,v*.17,.002,0,pan);
  }
  // Mi mineur harmonique, mesure à 6/8. Les clés des scènes sont
  // conservées pour les sauvegardes. Dans chaque mesure, la fondamentale
  // précède les quatre notes de clavecin et le chant avec ses durées.
  const chords={
    e:[40,52,59,64,67,71], c:[36,48,55,60,64,67], a:[33,52,57,60,64,69],
    b:[35,51,59,63,66,71], g:[31,50,55,59,62,67], d:[38,50,57,62,66,69],
    f:[41,53,57,60,65,69], h:[42,54,57,60,66,69], m:[35,50,54,59,62,66]
  };
  // Mélodies originales. Une valeur négative prolonge la note précédente,
  // zéro ménage un silence. La seconde reprise enrichit le contrechant.
  const maps={
    // « Les lanternes de Vesper ». Le thème de l'abbaye passe au luth.
    // La seconde moitié lui répond dans le grave avant le retour du mi.
    port:[
      ['e',76,-1,71,72,-1,-1],['c',67,-1,-1,64,-1,67],
      ['a',69,-1,72,76,-1,74],['b',75,-1,-1,71,-1,0],
      ['e',67,-1,66,64,-1,-1],['g',62,-1,-1,59,62,67],
      ['a',69,-1,67,64,-1,60],['b',63,-1,-1,0,0,0],
      ['c',76,-1,79,84,-1,-1],['d',81,-1,78,74,-1,-1],
      ['g',79,-1,-1,74,71,-1],['e',76,-1,-1,0,0,71],
      ['a',72,-1,69,64,-1,69],['h',72,-1,69,66,-1,-1],
      ['b',71,-1,69,66,63,-1],['e',64,-1,-1,-1,0,0],
      ['c',0,64,67,72,-1,71],['g',67,-1,-1,62,-1,59],
      ['a',60,-1,64,69,-1,67],['e',64,-1,-1,0,59,64],
      ['f',65,-1,69,72,-1,69],['c',67,-1,-1,64,-1,60],
      ['h',57,-1,60,66,-1,69],['b',63,-1,-1,0,66,71],
      ['e',76,-1,71,79,-1,-1],['d',78,-1,74,69,-1,74],
      ['g',71,-1,74,79,-1,78],['c',76,-1,-1,72,-1,67],
      ['a',69,-1,72,76,-1,72],['e',71,-1,67,64,-1,59],
      ['h',60,-1,64,66,-1,69],['b',71,-1,-1,0,0,0]
    ],
    // « Le fil des constellations ». Trois phrases de huit mesures.
    // La quinte initiale se resserre en tierce puis bondit à l'octave.
    talents:[
      ['e',71,-1,76,83,-1,-1],['m',78,-1,-1,74,71,-1],
      ['c',72,-1,76,79,-1,-1],['g',74,-1,-1,71,-1,0],
      ['a',69,-1,72,76,-1,79],['e',78,-1,76,71,-1,-1],
      ['h',72,69,66,64,-1,-1],['b',63,-1,-1,0,0,71],
      ['g',74,-1,71,79,-1,-1],['d',78,-1,-1,74,-1,69],
      ['e',71,-1,79,83,-1,-1],['c',84,-1,-1,-1,83,79],
      ['f',81,-1,77,72,-1,-1],['a',76,-1,72,69,-1,67],
      ['h',66,-1,-1,69,72,76],['b',75,-1,-1,0,0,0],
      ['e',64,-1,71,76,-1,-1],['c',79,-1,76,72,-1,71],
      ['a',69,-1,76,81,-1,-1],['d',78,-1,-1,74,-1,69],
      ['g',71,-1,74,79,-1,78],['c',76,-1,72,67,-1,-1],
      ['h',66,-1,69,72,-1,-1],['b',71,-1,-1,0,0,0]
    ],
    sea:[
      ['e',76,-1,71,72,71,67],['d',66,-1,69,74,-1,78],
      ['c',79,-1,76,72,71,67],['b',66,-1,69,75,-1,71],
      ['e',64,67,71,76,-1,79],['m',78,-1,74,71,-1,-1],
      ['a',76,72,69,72,69,64],['b',63,-1,-1,66,69,71],
      ['g',79,-1,-1,74,-1,71],['d',81,-1,-1,78,74,69],
      ['c',79,-1,76,72,-1,67],['b',71,-1,75,78,-1,81],
      ['e',83,-1,79,76,-1,71],['a',72,-1,69,76,-1,72],
      ['h',69,72,69,66,-1,64],['b',63,-1,-1,71,-1,75]
    ],
    // « Le chant des braises ». Le motif mi–si–sol revient une octave
    // plus haut. Une demi-mesure de silence laisse entendre le foyer.
    smithy:[
      ['e',64,-1,71,67,-1,-1],['c',64,-1,-1,0,62,64],
      ['a',69,-1,67,64,-1,60],['b',63,-1,-1,0,0,0],
      ['e',64,-1,71,67,-1,69],['g',71,-1,-1,74,-1,71],
      ['a',72,-1,71,69,-1,64],['b',66,-1,-1,0,0,0],
      ['c',76,-1,83,79,-1,-1],['g',74,-1,-1,71,-1,74],
      ['a',76,-1,74,72,-1,69],['e',71,-1,-1,0,0,0],
      ['f',69,-1,72,65,-1,-1],['a',64,-1,60,69,-1,67],
      ['b',66,-1,63,59,-1,63],['e',64,-1,-1,0,0,0]
    ],
    // « Les soufflets ». Le fa naturel tombe d'un demi-ton sur la
    // pédale de mi, puis la réponse monte vers le do au deuxième passage.
    forge:[
      ['e',64,-1,59,65,-1,64],['f',60,-1,-1,57,60,65],
      ['e',64,-1,59,55,-1,59],['b',63,-1,-1,0,59,63],
      ['a',64,-1,60,69,-1,67],['f',65,-1,-1,60,-1,57],
      ['h',54,57,60,66,-1,64],['b',63,-1,59,0,0,71],
      ['e',76,-1,71,77,-1,76],['c',72,-1,-1,67,72,76],
      ['g',74,-1,71,67,-1,62],['d',66,-1,-1,69,-1,74],
      ['a',72,-1,69,76,-1,72],['f',77,-1,76,72,69,65],
      ['b',66,69,71,75,-1,71],['e',64,-1,-1,0,0,59]
    ],
    // « Les heures suspendues ». La boîte à musique gravit l'accord de mi.
    // Après le sommet en si, un fa naturel annonce le retour à minuit.
    observatory:[
      ['e',0,71,76,79,-1,-1],['c',78,-1,76,72,-1,-1],
      ['d',74,-1,69,66,-1,69],['a',71,-1,72,69,-1,-1],
      ['c',67,-1,-1,72,76,-1],['m',74,-1,71,66,-1,69],
      ['h',72,-1,69,66,-1,64],['b',63,-1,-1,0,66,71],
      ['e',76,-1,79,83,-1,-1],['g',81,-1,79,74,-1,71],
      ['c',72,-1,76,79,-1,76],['d',78,-1,-1,74,-1,0],
      ['a',69,-1,72,76,-1,-1],['e',71,-1,67,64,-1,-1],
      ['f',65,-1,69,72,-1,69],['b',66,-1,63,59,-1,0]
    ],
    // « L’escalier des voix ». L’appel si–mi de l’orgue passe au
    // carillon, puis revient une octave plus bas sur les marches de pierre.
    tower:[
      ['e',71,76,-1,79,-1,78],['c',76,-1,-1,72,71,67],
      ['a',69,72,-1,76,-1,74],['b',75,-1,-1,71,0,66],
      ['e',67,71,76,79,-1,83],['g',81,79,-1,74,-1,71],
      ['h',72,-1,69,66,-1,64],['b',63,-1,66,71,-1,0],
      ['g',0,67,71,74,-1,-1],['d',0,69,74,78,-1,-1],
      ['e',0,71,76,79,-1,78],['c',76,-1,72,67,-1,-1],
      ['a',69,-1,-1,76,-1,-1],['e',71,-1,67,64,-1,0],
      ['f',65,-1,69,72,-1,77],['b',75,-1,-1,0,0,0],
      ['e',59,64,-1,67,-1,66],['f',65,-1,-1,60,57,60],
      ['e',59,64,-1,71,-1,67],['c',64,-1,67,72,-1,-1],
      ['d',66,69,74,78,-1,81],['g',79,-1,74,71,-1,67],
      ['a',69,72,76,81,-1,79],['b',78,-1,-1,75,71,75],
      ['e',76,79,-1,83,-1,81],['c',79,-1,76,72,76,79],
      ['a',81,76,72,69,-1,72],['g',74,-1,-1,71,69,67],
      ['h',66,-1,69,72,-1,76],['b',75,71,66,63,-1,66],
      ['e',64,-1,-1,0,0,0],['b',0,0,63,66,69,75]
    ],
    // « La ronde du guet ». La cloche descend du sol au mi, la viole
    // reprend le motif à la quarte. Le ré dièse final ramène le mi initial.
    belfry:[
      ['e',76,-1,79,78,-1,76],['c',72,-1,-1,67,71,72],
      ['f',77,-1,76,72,-1,69],['b',71,-1,-1,0,66,75],
      ['a',81,-1,84,83,-1,81],['g',79,-1,-1,74,78,79],
      ['h',78,76,72,69,-1,66],['b',71,-1,-1,0,0,0],
      ['c',67,71,72,76,-1,72],['d',69,73,74,78,-1,74],
      ['g',71,-1,74,79,-1,78],['e',76,-1,-1,71,67,64],
      ['a',69,-1,72,76,-1,81],['f',77,-1,76,72,-1,69],
      ['h',66,69,72,78,-1,76],['b',75,-1,-1,0,71,75]
    ],
    // « Les deux visages de l’astre ». Au lever du soleil, le luth
    // monte de si à ré puis sol. L’orgue lui répond en mi mineur
    // au crépuscule, en redescendant de si à sol puis mi.
    dawn:[
      ['g',71,74,-1,79,-1,78],['d',74,-1,-1,69,-1,71],
      ['c',72,76,-1,79,-1,76],['g',74,-1,71,67,-1,0],
      ['a',69,72,-1,76,-1,74],['e',71,-1,-1,67,71,76],
      ['c',79,-1,76,72,71,69],['d',66,-1,-1,0,69,74],
      ['g',79,-1,78,74,-1,71],['m',78,-1,74,71,-1,0],
      ['e',67,71,-1,76,-1,79],['c',84,-1,-1,83,79,76],
      ['a',81,-1,79,76,-1,72],['g',71,74,79,83,-1,81],
      ['c',79,76,72,67,-1,69],['d',74,-1,69,66,-1,0]
    ],
    dusk:[
      ['e',0,0,0,71,67,64],['f',65,-1,69,72,-1,71],
      ['e',67,64,-1,59,-1,55],['b',54,-1,59,63,-1,0],
      ['a',76,72,-1,69,-1,67],['f',65,-1,-1,60,65,69],
      ['h',72,69,66,60,-1,64],['b',63,-1,-1,0,66,71],
      ['e',83,79,-1,76,-1,71],['c',72,-1,76,79,76,72],
      ['g',71,-1,67,62,-1,67],['d',69,-1,-1,74,78,81],
      ['a',84,81,-1,76,-1,72],['e',71,67,64,59,-1,55],
      ['h',54,57,60,66,69,72],['b',71,-1,-1,75,-1,-1]
    ],
    boss:[
      ['e',59,-1,64,67,-1,66],['f',65,-1,-1,60,-1,57],
      ['e',59,-1,64,71,-1,67],['b',66,-1,-1,63,66,69],
      ['c',72,-1,67,64,-1,60],['a',69,-1,-1,72,-1,76],
      ['h',78,-1,72,69,-1,-1],['b',71,-1,-1,75,-1,-1],
      ['e',76,-1,71,72,-1,67],['f',77,-1,72,69,-1,65],
      ['e',76,-1,71,79,-1,76],['d',78,-1,74,69,74,78],
      ['c',79,-1,76,72,-1,67],['a',69,-1,64,60,-1,57],
      ['b',59,63,66,69,71,75],['b',71,-1,-1,0,0,0]
    ],
    rage:[
      ['e',76,71,76,79,76,71],['c',72,-1,67,76,-1,79],
      ['f',81,-1,77,72,69,65],['b',66,-1,71,75,78,81],
      ['e',83,-1,-1,79,76,71],['d',81,-1,-1,78,74,69],
      ['c',79,-1,-1,76,72,67],['b',78,75,71,69,66,63],
      ['a',76,72,69,64,69,72],['e',71,-1,67,64,-1,59],
      ['f',65,69,72,77,-1,81],['b',78,-1,75,71,-1,66],
      ['c',67,-1,72,76,-1,79],['h',78,72,69,66,69,72],
      ['b',75,-1,78,81,-1,83],['b',78,-1,75,71,-1,-1]
    ]
  };
  function beat(t,idx,d){
    const b=phraseBus,m=sceneName,forge=m==='forge',fury=m==='rage',danger=fury||m==='boss';
    const score=maps[m],bar=Math.floor(idx/6)%score.length,s=idx%6,alt=Math.floor(idx/(score.length*6))%2;
    const line=score[bar],c=chords[line[0]],pitch=line[s+1];
    const n=(kind,key,len,level,pan=0,delay=0)=>note(b,kind,key,t+delay,len*d,level,pan);
    if(m==='port'){
      const rest=bar%4===3,side=alt?-.21:.21;
      if(!s){
        n('cello',c[0],rest?3.7:5.9,.071);
        n('choir',c[2]-.035,rest?4.3:6.5,.034,-side,.052);
        if(lit||alt)n('organ',c[4]-12,5.6,.029,side,.024);
        if(bar===0||bar===16)bell(b,c[1],t+.09,.035,3.8);
      }
      if(bar===15&&s===3)bell(b,59,t,.029,2.95);
      // Arpèges au clavecin. Le dernier temps de chaque phrase reste ouvert.
      if(!rest&&(s===1||s===3||s===4)){
        const key=s===1?1:s===3?2:alt?4:3;
        n('quill',c[key],2.65,s===3?.041:.031,-side,.014);
      }
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        const f=hz(pitch),v=s===0?.092:s===3?.081:.069;
        // La chanterelle s'éteint lentement, le pincement s'efface en premier.
        play(b,'lute',t,f*1.002,f,(len+2.7)*d,v,.008,.072,side);
        play(b,'quill',t,f*2.006,f*2,.174,v*.28,.004,0,side);
        if(alt&&len>=3)n('viol',pitch-12,len+.3,.033,-side,.065);
      }
      return;
    }
    if(m==='talents'){
      const side=alt?-.23:.23,rest=bar%8===7;
      if(!s){
        n('cello',c[0],rest?3.7:5.8,.072);
        n('viol',c[2]-.034,rest?3.8:6.25,.032,-side,.052);
        if(alt)n('choir',c[3]+.025,rest?4.1:6.6,.026,side,.024);
      }
      if(!rest&&(s===1||s===4))n('lute',c[s===1?1:alt?3:2],1.6,.038,-side);
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        celesta(b,pitch,t,(len+1.91)*d,!s?.088:s===3?.082:.066,side);
        // À la reprise, la viole rappelle la dernière note dans le grave.
        if(alt&&len>=3)n('viol',pitch-12,len,.038,-side,d*.66);
      }
      return;
    }
    if(m==='smithy'){
      const side=alt?-.23:.23,rest=bar%4===3;
      if(!s){
        n('cello',c[0],rest?3:5.7,.089);
        n('choir',c[2]-.035,rest?3:6.2,.042,-side);
      }
      if(s===1||s===4&&!rest)n('quill',c[s===1?1:alt?4:2],2.1,.045,-side);
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        // Une lame pincée, puis la réponse de la viole à la reprise.
        const f=hz(pitch);
        play(b,'triangle',t,f,f,(len+1.6)*d,.091,.006,.054,side);
        play(b,'sine',t,f*3.98,f*3.96,.14,.019,.003,0,-side);
        if(alt&&len>=2)n('viol',pitch-12,len,.042,-side,.036);
      }
      return;
    }
    if(m==='belfry'){
      const side=alt?-.21:.21,answer=bar>=8;
      // Laisser le piqué et le rituel au premier plan sur un petit haut-parleur.
      const v=warnings.size?.48:1;
      if(!s){
        n('organ',c[1],5.7,.044*v,-side);
        if(bar%4===0)n('quill',c[3],2.7,.055*v,side);
      }
      // Les six coups d'archet sont groupés par trois, puis par deux.
      const bow=(answer?[0,2,1,3,2,4]:[0,2,1,0,3,2])[s];
      const accent=s%(answer?2:3)===0;
      n('cello',c[bow],accent?1.26:.87,(accent?.119:.077)*v,s%2?side:-side);
      if(s===0||s===3){
        // Balancier de bois, puis échappement métallique.
        play(b,'triangle',t,s?1260:889,430,.045,.065*v,.002,0,s?-.35:.35);
        play(b,'hiss',t,s?3950:2760,1160,.066,.059*v,.002);
        play(b,'cello',t,154,s?74:55,.31,(s?.081:.113)*v);
      }
      if(bar%4===3&&s>=4){
        const force=(s===4?.047:.079)*v;
        play(b,'hiss',t,1950,510,.128,force);
        play(b,'hiss',t+d/2,2410,740,.104,force*1.22);
      }
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        if(answer||alt)n('viol',pitch-12,len+.24,.082*v,-side);
        if(!answer||len>1){
          const f=hz(pitch);
          play(b,'sine',t,f,f*.998,(len+1.86)*d,.093*v,.004,.039,side);
          play(b,'sine',t,f*2.016,f*2.008,.26,.034*v,.003,0,-side);
          if(!s)play(b,'sine',t,f*2.72,f*2.705,.164,.021*v,.002);
        }
      }
      return;
    }
    if(m==='dawn'||m==='dusk'){
      const dark=m==='dusk',side=alt?-.23:.23;
      const v=warnings.size?.5:1;
      // Une mesure d'ouverture plus nue laisse entendre le basculement.
      if(!s){
        n('cello',c[0],dark?3.2:5.7,.105*v);
        n(dark?'choir':'viol',c[2],5.78,.045*v,-side);
        if(alt)n('organ',c[4]-12,5.6,.035*v,side);
      }
      if(dark&&bar===0&&s<3)return;
      // Le bourdon se divise en trois pulsations contre les deux frappes
      // du tambour. Le clavecin joue la figure du luth à rebours.
      if(dark&&(s===2||s===4))n('cello',s===2?c[1]:c[0],1.45,.078*v);
      if(s===0||s===3){
        play(b,'cello',t,s?148:177,s?72:54,.32,(dark?.122:.086)*v);
        play(b,'hiss',t,s?2300:1180,364,.127,(dark?.087:.054)*v);
      }else if(bar%4!==3||s<4){
        const key=(dark?[0,4,3,0,2,1]:[0,1,2,0,3,4])[s];
        n(dark?'quill':'lute',c[key],dark?1.83:1.04,.047*v,-side);
      }
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        if(dark)n('organ',pitch,len+.26,.087*v,side);
        else{
          const f=hz(pitch);
          play(b,'lute',t,f*1.003,f,(len+1.6)*d,.109*v,.006,.062,side);
          if(!s)play(b,'sine',t,f*2.013,f*2,.18,.035*v,.003,0,side);
        }
        if(len>=2&&(bar>=8||alt))n('viol',pitch-12,len+.37,.046*v,-side,.036);
      }
      return;
    }
    if(m==='tower'){
      const bells=bar>=8&&bar<16,climb=bar>=20&&bar<30;
      const side=alt?-.26:.26;
      if(!s){
        n('cello',c[0],bells?5.8:3.1,.118);
        n('choir',c[2]-.042,6.4,.046,-side);
        n('organ',c[3],5.85,.044,side,.024);
        if(!(bar%8))bell(b,c[1],t,.061,2.72);
      }
      // Pendant la montée, trois pulsations de basse répondent aux deux
      // frappes du tambour. Le clavecin change de côté à chaque reprise.
      if(climb&&(s===2||s===4))n('cello',c[0]+(s===4?12:line[0]==='h'?6:7),1.85,.096);
      if(!bells&&(s===0||s===3)){
        play(b,'cello',t,s?148:166,52,.34,s?.096:.137);
        play(b,'hiss',t,s?2410:840,s?790:182,.145,.096);
      }
      if(s%3&&(!bells||s%2===0)&&!(bar%8===7&&s>3)){
        const key=(alt?[0,4,2,0,3,1]:[0,2,3,0,4,2])[s];
        n('quill',c[key],2.14,.067,s<3?-side:side);
      }
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        if(bells){
          const f=hz(pitch);
          play(b,'sine',t,f,f*.998,d*(len+3),.103,.004,.066,side);
          play(b,'sine',t,f*2.013,f*2.008,.38,.04,.003,0,-side);
          play(b,'sine',t,f*2.72,f*2.71,.19,.021,.002,0,side);
        }else n(alt?'viol':'organ',pitch,len+.31,.094,.1);
        if(len>=2&&s<3)n('quill',pitch-12,2.95,.054,-side,d*3);
      }
      return;
    }
    if(m==='observatory'){
      // Balancier à deux temps et trois cordes pincées par mesure. Le
      // deuxième tour inverse les arpèges et fait entrer l'orgue grave.
      if(s===0){
        n('cello',c[0],5.8,.115);
        n('choir',c[2]-.046,6.6,.058,-.35);
        n('choir',c[3]+.042,6.5,.049,.35,.042);
        if(alt)n('organ',c[1],5.7,.048);
        if(bar%8===0)bell(b,52,t,.067,3.8);
      }
      if(s%3===0){
        play(b,'hiss',t,s?1950:2970,810,.078,.073,.003,0,s?.34:-.34);
        play(b,'cello',t,s?141:178,58,.32,s?.066:.091);
      }
      if(s%2===0)n('quill',c[alt?4-s/2:2+s/2],2.65,.066,s===2?.21:-.21);
      if(pitch>0){
        let len=1;while(line[s+1+len]===-1)len++;
        const f=hz(pitch);
        // Résonance du métal sur la fondamentale, puis bref éclat de verre.
        play(b,'sine',t,f,f*.998,(len+2.6)*d,.107,.005,.054,.08);
        play(b,'sine',t,f*2.72,f*2.70,.31,.035,.002,0,-.17);
        if(len>=2)n('viol',pitch-12,len+1,.055,-.15,.048);
      }
      return;
    }
    if(!s){
      n('cello',c[0],2.8,.115);
      n('choir',c[2]-.044,6.53,.040,-.38);
      n('choir',c[3]+.042,6.42,.036,.38,.034);
      if(danger||lit)n('organ',c[4]-12,5.75,.046,-.1);
      if(!(bar%8))bell(b,danger?52:c[1],t,.083,3.8);
    }
    if(s===3||s===5||danger&&s===2){
      n('cello',c[0]+(s===3?7:s===5?12:0),s===3?1.7:.9,s===3?.103:.077,.1);
    }
    const key=(forge?[1,2,3,1,2,alt?5:4]:danger?[1,2,1,3,2,4]:[1,2,3,alt?5:4,3,2])[s];
    if(forge){
      // La frappe d'enclume répond au violoncelle, le soufflet reprend
      // sur les silences. Les partiels s'éteignent avant le temps suivant.
      if(s===0||s===3||s===5&&bar%2){
        const f=hz(c[s===0?2:3]),pan=s===0?-.32:.32;
        play(b,'sine',t,f*1.014,f,.38,.062,.002,0,pan);
        play(b,'sine',t,f*2.731,f*2.703,.19,.026,.002,0,pan);
      }else if(s===4)play(b,'hiss',t,320,1360,d*1.98,.088,d*1.28);
      if(s%3!==1)n('quill',c[key],1.6,.063,.21);
    }else n('quill',c[key],2.3,s%3?.055:.078,s%2?.28:-.24);
    if(fury&&s%3===2)n('quill',c[4],1.2,.051,.23,d/2);
    if(pitch>0){
      let len=1;while(line[s+1+len]===-1)len++;
      n(forge||danger?'organ':'viol',pitch,len+.33,danger?.098:.091,.14);
      if((alt||lit||danger)&&s===0)n('viol',pitch-12,len+.8,.048,-.18,.023);
    }
    if(s===0||s===3||(fury&&s===5)||(danger&&s===2&&bar%2)){
      play(b,'cello',t,danger?143:168,52,.37,danger?.154:.102);
      play(b,'hiss',t,880,176,.17,.106);
    }
    if(s===3||s===5&&bar%4===3){
      play(b,'hiss',t,3060,830,.214,danger?.125:.073);
      play(b,'triangle',t,233,128,.175,.094);
    }
    if(danger||s%3===2)play(b,'hiss',t,5700,3110,.123,.041,.004,0,.26);
    if(fury&&bar%4===3&&s===5)play(b,'cello',t+d/2,112,68,.21,.13);
  }
  // Tempo à la noire pointée, niveaux du vent et des braises.
  const mixes={
    port:[56,.34,.36],talents:[58,.19,0],smithy:[54,.08,.61],forge:[84,.25,.71],
    observatory:[78,.38,0],tower:[92,.25,0],belfry:[100,.3,0],quiet:[96,0,0],
    dawn:[90,.26,.1],dusk:[108,.32,0],default:[96,.25,.31]
  };
  const mix=()=>mixes[sceneName]||mixes.default;
  const eighth=()=>20/mix()[0];
  function schedule(){
    if(asleep||!ac||!phraseBus||ending)return;
    const time=ac.currentTime;
    const d=eighth();
    if(next<time-.03)next=time+.015;
    while(next<time+.145){
      if(levels[0]>.001)beat(next,tick,d);
      if(levels[2]>.01&&tick%96===19&&['port','sea'].includes(sceneName)){
        raven(next,.93);raven(next+.68,.83);
      }
      tick++;next+=d;
    }
  }
  function changeMusic(){
    const t=ac.currentTime;
    if(phraseBus){
      const old=phraseBus;atLevel(old,0,.047);setTimeout(()=>old.disconnect(),350);
    }
    ending=!maps[sceneName];
    phraseBus=amp(music,1);
    const [,air,fire]=mix();
    atLevel(breeze,air,.4);
    atLevel(embers,fire,.3);
    if(ending){
      clearInterval(timer);timer=null;
      if(sceneName==='win'||sceneName==='lose'){
        const win=sceneName==='win';
        (win?[52,59,64,68,71,76]:[64,60,59,54,52]).forEach((n,i)=>{
          const when=t+.08+i*(win?.158:.29);
          if(i%2===0)bell(phraseBus,n,when,.088,2.7);
          note(phraseBus,'organ',n,when,win?2.16:1.75,.069);
        });
      }
    }else{next=t+.028;tick=sceneName==='tower'?towerTick:0;schedule();}
    if(!asleep&&!ending&&!timer)timer=setInterval(schedule,55);
  }
  function scene(key,restored=lit){
    if(!Object.prototype.hasOwnProperty.call(maps,key)&&!['quiet','win','lose'].includes(key))return;
    lit=!!restored;
    if(key===sceneName)return;
    clearWarnings();
    // Au palier suivant, reprendre sur le prochain temps fort du morceau.
    if(sceneName==='tower'&&ac)towerTick=Math.ceil(tick/6)*6%(maps.tower.length*12);
    const keep=(key==='boss'||key==='rage')&&(sceneName==='boss'||sceneName==='sea'||sceneName==='rage');
    sceneName=key;
    if(ac&&!unavailable&&!keep)changeMusic();
  }
  // Les cristaux suivent l'accord audible, en tenant compte des croches
  // déjà programmées. Les rafales progressent dans un seul arpège.
  const minInterval={crit:.14,heal:.58,hit:.048,drop:.13,pickup:.086,magnet:.5,raven:.32,contract:.35,familiar:.94,chime:.4,wings:1,talent:.17,attune:.22,sunset:.95};
  const arpeggio=[0,1,2,3,4,3,2,1];
  let step=0;
  function harmony(t){
    const current=Math.max(0,tick+Math.floor((t-next)/eighth()));
    const score=maps[sceneName],row=score&&score[Math.floor(current/6)%score.length];
    return chords[row?.[0]||'e'];
  }
  // Une note par effet de la pièce. Les arpèges s’accordent avec la
  // scène en cours, leur attaque décalée laisse passer le bruit du coup.
  function findGear(tier,t){
    const c=harmony(t);
    const notes=[c[2],c[3],c[4],c[5],c[3]+12];
    play(effects,'hiss',t+.034,2730,880,.084,.103,.004);
    play(effects,'triangle',t+.037,515,178,.136,.096,.003);
    for(let i=0;i<=tier;i++){
      const f=hz(notes[i]+12),when=t+.064+i*.079;
      play(effects,'shiver',when,f*1.004,f,i===tier ? .46 : .28,.094,.004,.014,i%2?-.18:.18)
    }
    if(tier>=3)note(effects,'choir',c[3],t+.16,.7,.05);
    if(tier===4)play(effects,'sine',t+.384,hz(c[3]+12),hz(c[3]+12),.85,.074,.009,.058)
  }
  function crystal(key,t,gap){
    const chord=harmony(t),up=chord[3]<60?24:12;
    if(key==='drop'){
      const f=hz(chord[5]+up);
      play(effects,'shiver',t+.036,f*1.012,f,.15,.043,.002);
      play(effects,'sine',t+.038,f*2.035,f*2.01,.082,.019,.002);
    }else if(key==='pickup'){
      step=gap>.62?0:(step+1)%arpeggio.length;
      const n=arpeggio[step],f=hz(chord[3+n%3]+up+(n>=3?12:0));
      const v=gap<.16?.054:.076;
      play(effects,'sine',t,f,f*.998,.246,v,.004,.024);
      play(effects,'sine',t+.006,f*2.016,f*2,.104,v*.38,.002);
    }else{
      // Souffle aspiré et résolution aiguë au-dessus du brasier.
      const f=hz(chord[3]+up);
      play(effects,'hiss',t,470,2900,.236,.071,.128);
      play(effects,'sine',t+.035,f*.5,f,.177,.045,.112);
      play(effects,'shiver',t+.203,f*2,f*1.997,.276,.058,.006);
    }
  }
  // Lyra monte les trois notes de l’accord. Au dernier tir, deux éclats
  // répondent à l’octave. L’Écho garde le motif, avec une attaque plus douce.
  function star(t,combo,echo){
    const c=harmony(t),f=hz(c[combo===3?5:combo===2?4:3]);
    const v=echo?.061:combo===3?.128:.103;
    play(effects,echo?'choir':'shiver',t,f*(echo?.965:1.03),f,.255,v,echo?.024:.004,.018);
    play(effects,'sine',t+.008,f*2.016,f*2,.186,v*.46,.003,.012);
    if(!echo)play(effects,'hiss',t,610,3890,.138,.136,.019);
    if(combo===3){
      for(let i=0;i<2;i++){
        const high=hz(c[3+i]+12);
        play(effects,'sine',t+.038+i*.044,high*.99,high,.218,v*.52,.006,.014,i?.27:-.27);
      }
    }
  }
  // Deux battements qui s'éloignent, suivis du tintement de la plume d'or.
  // Le familier reprend ce geste et répond en quinte au carillon du bilan.
  function flight(t,familiar){
    play(effects,'hiss',t,1960,280,.124,.168,.026,0,-.18);
    play(effects,'hiss',t+.092,2450,530,.138,.136,.028,0,.16);
    const f=hz(familiar?76:harmony(t)[4]+12);
    play(effects,'shiver',t+.118,f*.81,f,.143,.073,.018,.024,.19);
    if(familiar){
      note(effects,'choir',64,t+.169,.65,.051,-.2);
      bell(effects,83,t+.335,.068,.62);
    }
  }
  function contract(t){
    // Laisser passer les ailes ou les notes rapides du coffre, même si
    // la mission et la collecte sont annoncées dans le même pas de jeu.
    const at=Math.max(t+.038,(last.raven??-1)+.264,(last.chest??-1)+.56);
    const chord=harmony(at);
    note(effects,'quill',chord[2],at,.34,.094,-.17);
    note(effects,'quill',chord[4],at+.054,.31,.083,.17);
    bell(effects,chord[5]+12,at+.124,.079,.53);
  }
  // Signaux en mi mineur. La fin de chaque motif précède l'impact, qui
  // dépend du combat et peut encore être évité ou interrompu.
  function warning(key,t,owner){
    cutWarning(owner);
    const cue={owner,voices:new Set()};
    const add=(type,delay,f,end,d,v,a=.004,h=0,pan=0)=>
      play(effects,type,t+delay,f,end,d,v,a,h,pan,cue);
    if(key==='diveWind'){
      // La pierre grince, deux coups d'ailes et un sifflement en piqué.
      add('viol',0,196,683,.36,.106,.017,.05);
      add('hiss',0,3180,480,.31,.248,.041,0,-.25);
      add('hiss',.232,2080,295,.35,.226,.057,0,.25);
      add('shiver',.244,hz(76),hz(83),.5,.086,.102);
      add('hiss',.51,360,3600,.68,.263,.53);
      add('sine',.66,1730,390,.54,.092,.22,.11);
    }else if(key==='tollWind'){
      // Deux coups étouffés sur le bronze, puis la volée grave.
      for(const dt of [0,.376]){
        add('sine',dt,hz(71),hz(71)*.994,.39,.136);
        add('sine',dt,1344,1332,.21,.066);
        add('hiss',dt,3540,612,.095,.138);
      }
      add('organ',.58,hz(47),hz(59),.55,.097,.37);
    }else{
      // Le Sonneur fait monter trois voix à partir de la tombe.
      for(const [dt,n] of [[0,64],[.47,67],[.94,71]]){
        const f=hz(n);
        add('choir',dt,f*.85,f,.81,.115,.162,.18);
        add('sine',dt,f*2.013,f*2,.52,.082,.009,.038);
      }
      add('hiss',.72,305,2490,1.05,.194,.86);
    }
  }
  function sfx(key,combo=1){
    if(!ac||unavailable||asleep||levels[1]<.001)return;
    // Pour ces événements, le deuxième argument est l'identifiant de la cible.
    if(key==='dive'||key==='toll'||key==='interrupt'||key==='kill'&&arguments.length>1)cutWarning(combo);
    const t=ac.currentTime+(key==='temper'?0:.006);
    const gap=t-(last[key]??-1);
    if(gap<(minInterval[key]??.075))return;
    last[key]=t;
    if(key==='diveWind'||key==='tollWind'||key==='reviveWind')return warning(key,t,combo);
    if(key==='raven'||key==='familiar')return flight(t,key==='familiar');
    if(key==='contract')return contract(t);
    if(key==='attune'){
      const c=harmony(t),ascending=combo===0;
      // Même contour que le morceau, transposé dans l'accord du menu.
      const melody=ascending?[c[2],c[4],c[2]+12]:[c[2]+12,c[4],c[2]];
      melody.forEach((key,i)=>note(effects,ascending?'shiver':'lute',key,t+.068*i,i===2?.29:.11,.09,(i-1)*.19));
      return;
    }
    if(key==='sunset'){
      // Aspiration, impact grave et résolution en quinte. La même coupure
      // que les alertes supprime la queue si le joueur quitte l'arène.
      const cue={owner:'sunset',voices:new Set()};
      const add=(kind,dt,a,b,d,v,attack=.004,pan=0)=>
        play(effects,kind,t+dt,a,b,d,v,attack,0,pan,cue);
      add('hiss',0,305,3120,.353,.245,.238);
      add('shiver',0,hz(83),hz(71),.37,.099,.085,-.25);
      add('cello',.248,182,52,.52,.205);
      add('hiss',.248,2960,240,.42,.193);
      add('sine',.25,hz(64),hz(64),.8,.14);
      add('sine',.253,hz(71),hz(71),.58,.086,.005,.25);
      return;
    }
    if(key==='learn'||key==='unlearn'){
      const chord=harmony(t),learn=key==='learn';
      const pattern=learn?[chord[3],chord[4],chord[3]+12]:[chord[4],chord[2]];
      pattern.forEach((n,i)=>celesta(effects,n,t+.074*i,learn?.69:.36,learn?.112:.082,(i-1)*.18));
      if(learn)note(effects,'choir',chord[2],t+.05,.72,.061,-.12);
      return;
    }
    if(key==='talent'){
      // Accent bref accordé au combat, en retrait pendant une alerte.
      const c=harmony(t),n=c[combo===2?5:combo===5?4:3]+12;
      const force=warnings.size?.025:.059;
      const f=hz(n);
      play(effects,combo===2?'shiver':'sine',t+.032,combo===5?f*1.32:f,f,.255,force,.013);
      if(combo===8)play(effects,'sine',t+.087,f,f*1.5,.28,force*.82,.023);
      return;
    }
    if(key==='chime'){
      // L'appel du beffroi emprunte deux notes au luth de la place.
      const c=harmony(t);
      bell(effects,c[2],t+.034,.083,1.15);
      bell(effects,c[4],t+.209,.071,1.34);
      return;
    }
    if(key==='wings'){
      // Les ailes s'ouvrent en stéréo, suivies d'une quinte sans tierce
      // commune au mi majeur du bilan et au mi mineur du village.
      for(const side of [-1,1]){
        play(effects,'hiss',t+.032*side+.04,470,3970,.56,.163,.176,0,.49*side);
        note(effects,'choir',side<0?59:64,t+.09,1.21,.056,.29*side);
      }
      note(effects,'shiver',71,t+.207,.32,.073,-.16);
      bell(effects,76,t+.345,.079,1.65);
      return;
    }
    if(key==='crit'){
      const c=harmony(t);
      play(effects,'hiss',t,2600,530,.115,.108,.003,0,-.08);
      bell(effects,c[4]+12,t+.025,.081,.27);
      return
    }
    if(key==='rune'){
      const c=harmony(t);
      note(effects,'quill',c[4],t,.18,.082,-.16);
      note(effects,'shiver',c[3]+12,t+.052,.16,.054,.16);
      return;
    }
    if(key==='ascent'){
      const c=harmony(t);
      play(effects,'hiss',t,385,2760,.29,.145,.15);
      note(effects,'quill',c[2],t+.038,.32,.106,-.24);
      note(effects,'quill',c[3],t+.129,.33,.109,.24);
      note(effects,'shiver',c[4],t+.218,.28,.073);
      return;
    }
    if(key==='summit'){
      note(effects,'organ',52,t,.89,.086);
      note(effects,'choir',59,t+.048,.91,.068,-.21);
      note(effects,'quill',71,t+.114,.45,.098,.21);
      bell(effects,76,t+.216,.092,1.14);
      return;
    }
    if(key==='star'||key==='starEcho')return star(t,combo,key==='starEcho');
    if(key==='drop'||key==='pickup'||key==='magnet')return crystal(key,t,gap);
    if(/^gear[0-4]$/.test(key))return findGear(+key[4],t);
    const bend=.956+Math.random()*.082;
    const fx=(type,x,y,d,v,delay=0,attack=.003)=>play(effects,type,t+delay,x*bend,y*bend,d,v,attack);
    const chime=(n,v=.115,delay=0,d=.72)=>bell(effects,n,t+delay,v,d);
    const metal=(f,v,d,delay=0)=>{
      fx('hiss',4580,1300,.072,v*1.6,delay);
      fx('sine',f,f*.992,d,v,delay);
      fx('sine',f*1.694,f*1.686,d*.64,v*.53,delay);
      fx('sine',f*2.589,f*2.57,d*.34,v*.31,delay);
    };
    const flame=(power)=>{
      fx('hiss',460,4940,.23,.26,0,.061);
      fx('cello',169,39,.63,power,.054);
      fx('hiss',1760,165,.82,power*1.68,.068,.024);
      fx('hiss',3120,580,.52,power*.71,.15);
      for(const dt of [.105,.186,.253,.34,.47])fx('hiss',4750,1760,.054,power*.63,dt);
    };
    switch(key){
      case 'click':fx('quill',497,324,.092,.094);fx('hiss',3800,1370,.056,.084);break;
      case 'select':metal(660,.071,.43);fx('quill',988,988,.42,.089,.073);break;
      case 'swing1':fx('hiss',630,5480,.189,.249,0,.024);fx('sine',820,303,.085,.064,.03);break;
      case 'swing2':fx('hiss',4810,660,.22,.295,0,.017);fx('shiver',259,85,.133,.093);break;
      case 'swing3':fx('hiss',360,4620,.215,.37,0,.037);fx('cello',241,57,.29,.183,.034);
        fx('sine',1142,790,.22,.056,.048);break;
      case 'hit':fx('hiss',3510,591,.092,.33);fx('cello',199,72,.172,.177);fx('sine',771,743,.143,.073);break;
      case 'hurt':fx('viol',262,83,.28,.181);fx('hiss',1580,305,.27,.25);fx('cello',98,49,.46,.115);break;
      case 'kill':fx('choir',335,62,.42,.114);fx('hiss',2610,182,.42,.188);fx('quill',748,251,.167,.085,.076);break;
      case 'dash':fx('hiss',4230,426,.31,.308,0,.028);fx('shiver',274,84,.18,.067);break;
      case 'perfect':metal(1244,.111,.85);fx('choir',659,988,.42,.085,.046,.06);break;
      case 'echo':fx('hiss',1350,3360,.257,.197,0,.029);fx('choir',632,330,.382,.087,.006,.02);break;
      case 'guard': // Le timbre du double se résout en quinte.
        fx('shiver',218,440,.22,.076,0,.043);fx('choir',658,657,.46,.085,.075,.061);break;
      case 'block':
        fx('cello',169,96,.19,.184);metal(553,.14,.62);fx('shiver',1321,656,.25,.081,.052);break;
      case 'furnace':
        fx('hiss',3720,421,.46,.29);fx('cello',111,36,.57,.23);
        metal(281,.13,.69);metal(421,.095,.43,.064);
        fx('hiss',292,2620,.28,.155,.026,.077);break;
      case 'astralWind': // Deux appels en quinte, puis une aspiration.
        fx('shiver',484,494,.315,.13);
        fx('shiver',726,741,.44,.121,.137);
        fx('choir',164,329,.64,.099,.011,.13);
        fx('hiss',410,3040,.7,.25,.016,.43);break;
      case 'starfall': // Les éclats se répondent de part et d'autre du dôme.
        fx('hiss',5480,724,.405,.345);
        fx('cello',182,49,.46,.192);
        for(let i=0;i<4;i++){
          const f=hz([88,83,79,76][i]);
          play(effects,'shiver',t+i*.042,f*1.12,f,.48,.088,.004,0,i%2?.35:-.35);
        }
        break;
      case 'orbit': // Une onde grave, doublée par le chœur en mouvement.
        fx('hiss',1430,184,.58,.28);
        fx('cello',132,39,.63,.24);
        play(effects,'choir',t,330,164,.66,.136,.021,.045,-.38);
        play(effects,'choir',t+.067,495,247,.71,.115,.029,.045,.38);
        fx('sine',660,329,.64,.089,.092,.04);break;
      case 'wave':flame(.243);break;
      case 'nova':flame(.256);fx('organ',91,329,.82,.127,.072,.089);
        fx('choir',196,494,.89,.105,.23,.16);metal(932,.088,.88,.13);break;
      case 'crab': // Cliquetis d'ossements
        for(const [f,dt] of [[612,0],[431,.05],[758,.131]])fx('quill',f,f*.62,.094,.133,dt);
        fx('hiss',3160,720,.201,.154);break;
      case 'ray': // Cri et battement d'ailes
        fx('shiver',1320,2670,.103,.071);fx('sine',2503,963,.146,.058,.081);
        fx('hiss',790,2390,.16,.17,.029);fx('hiss',1520,470,.159,.143,.186);break;
      case 'toad': // Incantation du cultiste
        fx('choir',157,245,.56,.119,0,.096);fx('choir',182,292,.56,.088,.014,.096);
        fx('hiss',551,2604,.45,.133,.014,.142);break;
      case 'dive': // Fracas de granit et rebonds des éclats.
        fx('cello',216,46,.49,.225);
        fx('hiss',2590,188,.42,.386);
        fx('triangle',508,92,.158,.121);
        for(const [dt,f] of [[.053,416],[.128,583],[.212,376]]){
          fx('quill',f,f*.5,.087,.07,dt);
          fx('hiss',3350,863,.097,.114,dt);
        }
        break;
      case 'toll':
        chime(52,.171,0,1.17);
        fx('hiss',4130,380,.142,.233);
        fx('cello',182,74,.273,.136);break;
      case 'revive': // Réponse des ossements sur le mi aigu.
        chime(76,.111,0,.49);
        fx('hiss',2520,374,.28,.189);
        fx('quill',595,315,.126,.137,.037);
        fx('quill',772,406,.124,.112,.128);break;
      case 'interrupt':
        fx('hiss',5400,1420,.116,.226);
        fx('shiver',1382,382,.165,.127);
        fx('sine',2170,798,.098,.064,.043);break;
      case 'king':metal(428,.125,.59);fx('cello',139,75,.38,.158,.046);
        fx('hiss',2640,542,.306,.16,.115);break;
      case 'boss':chime(47,.148,0,1.55);fx('cello',129,54,.78,.205);fx('choir',103,81,.57,.135,0,.062);
        fx('hiss',530,1980,.54,.205,.06,.22);break;
      case 'crack':fx('hiss',3620,415,.61,.41);fx('hiss',1670,340,.34,.281,.135);metal(621,.14,.72);break;
      case 'loot':fx('quill',988,988,.283,.11);metal(1320,.063,.48,.082);break;
      case 'heal':[64,67,71,76].forEach((n,i)=>note(effects,'choir',n,t+i*.084,.74,.069));break;
      case 'victory':fx('hiss',334,5460,.92,.16,0,.38);metal(659,.065,.91,.32);break;
      case 'defeat':fx('cello',103,42,.86,.206);fx('hiss',740,168,.825,.175);break;
      case 'zap':fx('hiss',6250,1460,.189,.32);fx('shiver',1445,242,.128,.081);
        fx('hiss',3720,934,.113,.159,.08);break;
      case 'forge':metal(782,.132,.79);fx('cello',192,61,.19,.175);metal(1113,.094,.62,.175);
        fx('hiss',5100,2570,.66,.146,.192,.032);break;
      case 'temper':{
        // Soufflet, puis les deux frappes de l'animation de l'atelier.
        fx('hiss',310,2380,.32,.115,0,.202);
        metal(614,.096,.37,.28);fx('cello',184,61,.19,.145,.28);
        metal(915,.116,.62,.70);fx('cello',205,58,.23,.166,.70);
        const tier=Math.max(0,Math.min(4,combo|0)),c=harmony(t+.78);
        const keys=[c[3],c[4],c[5],c[3]+12,c[4]+12];
        for(let i=0;i<=tier;i++){
          note(effects,'shiver',keys[i]+12,t+.78+i*.072,i===tier?.46:.19,.074-.006*i,i%2?-.18:.18);
        }
        break;
      }
      case 'chest':fx('quill',147,77,.259,.196);fx('viol',148,307,.281,.074,.12,.02);
        metal(582,.091,.53,.213);
        [64,71,76,79,83].forEach((n,i)=>note(effects,'quill',n,t+.275+i*.059,.726,.089));break;
      case 'level':chime(64,.089,0,1.84);
        [52,59,64,67,71,76].forEach((n,i)=>note(effects,'organ',n,t+.082*i,.91,.078));
        fx('hiss',2700,4400,.682,.121,.121,.241);break;
    }
  }
  return {start,scene,sfx,volume,suspend,resume};
})();
