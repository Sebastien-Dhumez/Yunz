/* Yunz · silhouettes animées de la cité maudite. Les dessins sont produits à
   leur résolution native sur une grille, sans image distante ni interpolation. */
const Sprites = (() => {
  const TAU = Math.PI * 2, sin=Math.sin, cos=Math.cos, round=Math.round;
  const colors = {
    x:'110f20', v:'332444', u:'533055', d:'73394a', w:'a75350',
    o:'d77b56', l:'ffb976', f:'ffda99', i:'fff3c8', W:'ffffff',
    n:'14244a', b:'263868', m:'405889', h:'6282aa', j:'9ac2ce',
    q:'11405c', g:'13616d', t:'14908a', e:'38bf9f', a:'81edbc',
    y:'c4ffdd', A:'5eddf1', B:'289ad6', C:'10599b', D:'0f396c',
    R:'651d40', r:'aa2443', s:'e64237', k:'ff7144', p:'ffab66',
    G:'94502d', H:'cf812d', J:'ffbe34', K:'ffe679', L:'fff4ac',
    V:'3e2777', P:'6e41ad', U:'ae66d7', I:'ef99e7', T:'fcd7ed',
    '0':'090916', '1':'1d1b32', '2':'302e48', '3':'484867',
    '4':'6c6d88','5':'9399b0','6':'b9c9d6','7':'e6effc',
    z:'441530', c:'c8153c', E:'ff2832', F:'ff8891',
    M:'705337', N:'ac8050', O:'edbf79', Q:'ffe7af',
    Z:'292047', Y:'4a3675', X:'8954d5', S:'e4bcff'
  };
  const rgba=Object.fromEntries(Object.entries(colors).map(([k,c])=>[k,c.match(/../g).map(s=>parseInt(s,16))]));
  const css=Object.fromEntries(Object.entries(colors).map(([k,c])=>[k,'#'+c]));
  const cache=new Map();
  let grid,S,O,F;
  // Le repère des poses est fixé au sol, entre les deux pieds.
  function dot(x,y,c){let i=O+round(x)*F,j=S-8+round(y);if(i>=0&&i<S&&j>=0&&j<S) grid[j*S+i]=c}
  function rect(x,y,w,h,c){x=round(x);y=round(y);for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
  function oval(x,y,rx,ry,c){
    for(let i=-ry;i<=ry;i++){
      let d=Math.floor(rx*Math.sqrt(1-i*i/((ry+.25)*(ry+.25)))+.24);
      rect(x-d,y+i,2*d+1,1,c)
    }
  }
  function line(x,y,X,Y,c,r=0){
    let d=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let i=0;i<=d;i++)rect(x+(X-x)*i/d-r,y+(Y-y)*i/d-r,r*2+1,r*2+1,c)
  }
  function tile(x,y,art,inks){
    art.forEach((s,j)=>{for(let i=0;i<s.length;i++) if(s[i]!=='.'&&s[i]!==' ')dot(x+i,y+j,inks?.[s[i]]??s[i])})
  }
  function pair(fn){let f=F;for(let s of [-1,1]){F=s*f;fn(s)} F=f}
  function gem(x,y,c='A'){
    line(x,y-2,x,y+2,'n');line(x-1,y,x+1,y,'n',1);
    line(x,y-1,x,y+1,c);line(x-1,y,x+1,y,c);dot(x,y-1,'W')
  }
  function shine(x,y,c='W'){rect(x-1,y,3,1,c);rect(x,y-2,1,5,c)}
  function draw(ctx,x,y,key,size,flip,hit,echo,paint){
    let id=key+(hit?'!':echo?'*':'');
    let pose=cache.get(id);
    if(!pose){
      F=1; S=size; O=S/2; grid=Array(S*S).fill('');
      const jewels=paint();
      const canvas=typeof document==='undefined'?new ctx.canvas.constructor(S,S):document.createElement('canvas');
      canvas.width=canvas.height=S;
      let c=canvas.getContext('2d'),im=c.createImageData(S,S),p=im.data;
      for(let i=0;i<S*S;i++){
        let k=grid[i];
        if(!k){
          if(!grid[i+1]&&!grid[i-1]&&!grid[i+S]&&!grid[i-S])continue;
          k='x'
        }
        let [r,g,b]=rgba[k];
        if(hit){r=255;g=197+(g>>3);b=171+(b>>2)}
        else if(echo){
          let l=(r+2*g+b)/4;r=30+l;g=168+l*.53;b=209+l*.35;
          if(k==='x'){r=211;g=255;b=255}
        }
        p[4*i]=r;p[4*i+1]=g;p[4*i+2]=b;p[4*i+3]=echo?205:255
      }
      c.putImageData(im,0,0);
      if(cache.size>=520)cache.delete(cache.keys().next().value);
      pose={image:canvas,jewels};cache.set(id,pose);grid=null
    }
    if(flip){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(pose.image,-size/2,-size+8);ctx.restore()}
    else ctx.drawImage(pose.image,x-size/2,y-size+8);
    return pose.jewels
  }
  // Chaque pièce est dessinée dans le repère du membre qui la porte. La
  // couleur de l’émail est celle du butin ou de la pièce de collection.
  const enamel=new Map();
  function lacquer(color){
    if(enamel.has(color))return enamel.get(color);
    const rgb=color.slice(1).match(/../g).map(s=>parseInt(s,16)),inks={};
    const swatches=[[16,12,39,.88],[28,22,61,.64],[36,31,76,.34],[0,0,0,0],[255,253,237,.56]];
    swatches.forEach(([r,g,b,u],i)=>{
      const key=color+i;
      inks[i+1]=key;
      rgba[key]=[r,g,b].map((v,j)=>round(rgb[j]*(1-u)+v*u));
      css[key]='rgb('+rgba[key].join(',')+')'
    });
    enamel.set(color,inks);
    return inks
  }
  const heirlooms=[[0,1,0],[7,0,1],[1,6,8],[4,7,9],[3,5,7],[6,2,6]];
  const fallback=['#d7dfea','#6bbdff','#ffe16c','#ff954b','#ff78e6'];
  function attire(gear){
    if(!gear)return [];
    return gear.map(([id,,item],slot)=>{
      if(id<0)return null;
      const tier=item?.tier??Math.floor(id/3),form=item?.name??heirlooms[tier]?.[slot]??0;
      const color=(!item&&typeof RPG!=='undefined'&&RPG.items[id]?.[2])||
        (typeof Loot!=='undefined'&&Loot.colors[tier])||fallback[tier]||'#fff3cb';
      return {color,tier,form,inks:lacquer(color)}
    })
  }
  // Motif symétrique centré sur sa dernière colonne.
  function wings(x,y,rows,p){
    pair(s=>tile(s*x-rows[0].length+1,y,rows,p))
  }
  const shoes=[
    ['.KNON.','b4MN2.','MlwoM.','M4MGG.','o4wwwM','111111'],
    ['O3443O','KOrEQN','.N44M.','.O32ON','KQO433','111111'],
    ['.1223.','4Y21Z.','Y42ZZ.','.ZYZY.','325PP2','111111'],
    ['Q54O55','.7QON.','.Q43O.','O7O75N','W5QON4','111111'],
    ['b3B4D.','1mnDb.','qQjDn.','31n2b.','h3nqDn','111111'],
    ['s4JO4.','.NksR.','.rOrR.','.krsRG','4pksoG','111111'],
    ['.A.5..','jW4A4.','DhABq.','.B4qD.','AW4hBq','111111'],
    ['.QO44.','WO4ON.','7y43N.','j4M42.','KQ4NO1','111111']
  ];
  function boot(piece,x,y,side,view){
    if(!piece)return;
    const {inks:p,form,tier}=piece;
    tile(x-2,y-5,shoes[form],p);
    const out=view===1?-1:side;
    if(form===4||form===7){
      for(let j=0;j<3;j++){
        line(x+out*2,y-4+j,x+out*(5-j),y-6+j*2,form===4?['m','b','n'][j]:['7','Q','O'][j]);
        dot(x+out*2,y-4+j,p[4])
      }
    }else if(tier>=2)dot(x+out*2,y-3,tier>2?'W':'K');
    dot(x+2,y-1,p[4])
  }
  // Les tissus s’ouvrent sur le mouvement. Les postures restent propres
  // à chaque héros, même avec une cuirasse ou un manteau identique.
  const doublets=[
    ['.433323334.','35434343443','24323232342','13232323231','.MNNOQNOM.','.234343232.','34324242323','33221O12232','NO321.123OM'],
    ['.O4433344O.','45545454332','34443434332','23322322321','.MOONOONM.','.243343332.','34532O23332','45321212332','O321...123N'],
    ['.422333224.','34O23332O43','24O31213O42','24O32123O42','.3NONQON3.','.3O2232O3.','34O21212O43','34O1.1.1O43','3ON1...1NO3'],
    ['.O5443444O.','Q45543O544O','34O54544O42','23O34Q43O32','.MOOOQOOM.','.354OOO443.','453O444O343','5QO1.3.1O43','O331...133N'],
    ['.353222353.','245O313O542','234O313O432','2342O4O2432','.3NONQON3.','.342O4O243.','2452O4O2542','3452O4O2543','2452O4O2542','3431O4O1343','231.N4N.132'],
    ['.Q4455544Q.','4Q5435344Q3','34O43434O42','232QQ4QQ232','.MOONQOOM.','.433434334.','34OONQNNO43','4O32NrN23O4','O421.r.124O'],
    ['.343444434.','24441314442','34432323443','22O23132O22','.2OOO4OO2.','.332343233.','34331313343','3421.1.1243','43N.....N34'],
    ['.543OOO345.','4534O4O4353','3453OQO3543','2343O4O3432','.2OONQOO2.','.34O343O43.','3343OOO3433','23421512432','1321.O.1231']
  ];
  function cuirass(piece,x,y,view,phase,hero){
    if(!piece)return;
    const {form,inks:p,tier}=piece,back=view===2,cloth=form===2||form===4||form===6;
    if(!back)tile(x-5,y-14,doublets[form],p);
    else wings(x,y-13,['..O3455','.O43213','432O312','4323O21','43213O2','321123Q','O21.134','1O1.1N3'],p);
    for(const s of [-1,1]){
      const tx=x+s*(hero===1?7:6),ty=y-14;
      if(cloth){
        for(let j=0;j<=8;j++){
          const u=j/8,b=round(tx+s*(1+u*2)+u*sin(phase-j*.42)*2);
          rect(b-1,ty+j,3,1,j===8?'N':p[2]);
          dot(b+s,ty+j,j===7?'O':p[4]);
          dot(b,ty+j,form===4&&j%3===0?'Q':p[3])
        }
      }
      const cap=cloth?['..43..','.35432','34321.','O3211.']:
        ['..5443.','.55W543','4543432','3322211','NNOONM.'];
      F=-s;tile(-s*tx-3,ty-1,cap,p);F=1;
      if(form===3||form===5||form===7||tier>=3){
        line(tx+s,ty+1,tx+s*4,ty-3,'M');
        line(tx,ty+1,tx+s*4,ty-4,'O');dot(tx+s*4,ty-4,'Q');
        dot(tx,ty+1,p[5]);dot(tx+s,ty+2,p[4])
      }
      if(form===5)line(tx+s,ty+3,tx+s*3,ty+7,'r');
      if(form===0)for(let k=0;k<3;k++)dot(tx+k-1,ty+(k%2),p[2]);
      if(form===7)dot(tx,ty,'J')
    }
  }
  // Le bord des heaumes s’arrête au-dessus des yeux. Les éléments ouverts
  // laissent apparaître les cheveux et le chapeau de la mage.
  function helm(piece,x,y,view,hero,ph){
    if(!piece)return;
    const {form,inks:p,tier}=piece,side=view===1,back=view===2;
    const centre=x+(side?6:0),right=side?x+8:x+9;
    if(form===1||form===3){
      const offset=hero===2?-3:0;
      y+=offset;
      if(form===1){
        wings(x,y-4,[
          '..........Q','.........QO','Q...Q....Q4','O..QO...Q43','ON.Q4Q..Q43','O44O44OO444',
          'O4343344323','O4343232321','QOOKOOOOOQO','NNOONNNNNOO','..NNNOOOOOO'
        ],p);
        if(!back){
          tile(centre-2,y-1,['..Q..','.OQO.','QFEcN','.OsN.','..N..']);
          dot(centre-1,y+1,'W')
        }
      }else{
        wings(x,y-4,[
          'W...........','75..........','.754........','.7754.......','..7543......','..O7543.....','...O754O....','...3O5O44...',
          '....O54O444O','.....NO44444','......NNOOO4','.........NNQ'
        ],p);
        tile(centre-3,y-2,['.7...7.','7Q...Q7','7O...O7','.QO.OQ.','..OQO..','...N...']);
        gem(centre,y+4,p[4])
      }
      if(tier>=3){dot(x-6,y-2,'W');dot(x+6,y-2,p[5])}
      return
    }
    if(form===2)wings(x,y-6,['.....7','....54','...544','..54O3','.544O3','5443O3'],p);
    if(form===6){
      const wave=round(sin(ph)*1.5);
      tile(x-11,y-7,['.....rskppkkkssrR','...rskksssrRRRRrRr','..rksrrrR...srrRRsR','.rssrR.....kpkssrRR','srrR.......sksrsrR','rR.........OQOOOO']);
      line(x-11,y-3,x-13,y+1+wave,'r',1);
      dot(x-10,y-2,'s')
    }
    const crown=form===4;
    wings(x,y-2,crown?[
      '......hjjhm','....hjmhmmb','...hmmmbbbn','..mmmbbbbnq','.hmbbnbbngg','.mbbnnhmhbg',
      'hmbnmhjhmnb','mbbhhjhmbbm','bnhjhmbbbnm','nmbbnnhmhbb'
    ]:[
      '......45554','....4555443','...55444333','..544443332','.5444333322','.4433323222',
      '44333322212','33222221111','OOONMNNNNMO','32111.....N'
    ],p);
    if(form===7){
      wings(x,y-7,[
        '5......','45.....','344....','.344...','.2345..','..2345.','..22344','..12343',
        '...2332','...O232','...NOO1','....3NO','.....23'
      ].map(row=>row+'.......'),p)
    }
    if(form===4){
      wings(x,y-5,[
        'h............','mh...........','nhh..........','nmhh.........','.bmbmh.......','..nmmhh......','..nbmmbm.....',
        '...nbnmhj....','....nnmbm....','.....bmnb....'
      ]);
      for(let j=-8;j<=8;j++)dot(x+j,y+4-round(Math.abs(j)*.42),p[4]);
      tile(centre-2,y+5,['.4Q4.','jhOmb','bmNnn','.NO1.','.ON..','..N..'],p)
    }else{
      const gold=form===6;
      for(let j=0;j<8;j++){
        const sx=side?x+3+round(j*.5):x;
        rect(sx-1,y-2+j,3,1,gold?'N':p[2]);
        dot(sx-1,y-2+j,gold?'Q':p[5]);dot(sx,y-2+j,gold?'O':p[4])
      }
      if(form===5){
        wings(x,y+3,['.QOQOQOQOQ','Q777QQ7777','7QOONNOOQQ','N211111111','N1........']);
        tile(centre-2,y+3,['.OQO.','NQ4ON','.ONN.','..N..'],p)
      }else if(!back){
        tile(centre-2,y+4,['.454.','OO4ON','.NON.','..N..',form===0?'..O..':'.....'],p);
        if(form===2)wings(x,y+5,['5555444444','4444333333','OMMMMMMMMO','1.........'],p)
      }
    }
    for(const sign of [-1,1]){
      if(side&&sign===1)continue;
      const px=side?x-3:sign===-1?x-9:right;
      tile(px-1,y+6,form===4?['mbh','hmb','mnb','bn.','n..']:['54O','4O3','432','321','32.','N..'],p);
      if(tier>=2)dot(px,y+7,tier===4?'W':p[4])
    }
    if(back)wings(x,y+7,['5444333322','4433322211','3211121111','.222232221','.NOONNNNNO','..11111111'],p)
  }
  const charms=[
    ['.QO.','Q54N','O43N','.NN.'],['.OO.','54x4','34x3','.NN.'],['.5..','54.W','54..','.454'],
    ['..5..','.54..','5434.','.43..','..3..'],['.Q4.','Q14N','.4..','.43.','.4..'],['..Q..','Q545O','..4..','..3..','..N..'],
    ['.4O4.','45O34','OQROO','43434','.434.'],['..5..','.O4O.','54443','.O4O.','..3..'],
    ['Q55O','.43.','.34.','ONNN'],['.FEF.','FERRE','RErrR','.RrR.','..R..']
  ];
  function pendant(piece,x,y,view,ph){
    if(!piece||view===2)return;
    const {form,inks:p}=piece,mid=x+(view===1?2:0)+round(sin(ph)*.7);
    line(x-4,y-15,mid,y-12,'N');line(x+4,y-15,mid,y-12,'Q');
    const fig=charms[form];
    const u=mid-2,v=y-13;
    for(let i=0;i<fig.length;i++)for(let j=0;j<fig[i].length;j++){
      if(fig[i][j]!=='.'){
        rect(u+j-1,v+i,3,1,'1');rect(u+j,v+i-1,1,3,'1')
      }
    }
    tile(u,v,fig,p);
    dot(mid-1,y-12,'W');
    if(form===0)dot(mid,y-12,'A');
    return [mid,y-12]
  }
  function ring(piece,x,y){
    if(!piece)return;
    const {form,inks:p}=piece;
    const stones=[p[5],'1','E','7','s','b','A','K'];
    rect(x-2,y,5,1,'N');rect(x-1,y-1,3,3,'M');
    dot(x-1,y-1,'Q');dot(x+1,y-1,'O');dot(x,y-1,p[5]);
    dot(x,y,stones[form]);dot(x+1,y,p[4]);dot(x,y+1,p[3]);
    return [x,y]
  }
  const front=[
    '......vvvuvv......',
    '....vuudddduuv....',
    '...vudowwwdwduu...',
    '..vuddwllpwwdduv..',
    '..udowwdwododddu..',
    '.vuwdwddwwwduuduv.',
    '.vudddudddwuuvdvv.',
    '.vuuduluvduwlfudu.',
    '.vduvfffuvlfffluv.',
    '.vdufnnflllfnnluv.',
    '.vulfWnfffffWnflu.',
    '.volfnqfffffnqflw.',
    '..JvlooofffooolvJ.',
    '..KvulffddffffuvK.',
    '...vvvdllllldvvv..',
    '...v...ddddd...v..'
  ];
  const side=[
    '.....vvvvvvv.....',
    '...vuuddddduuv...',
    '..vuudwwwwddddu..',
    '.vudowolloowdduv.',
    '.uddwwdwwwdwdwdu.',
    'vudwdwddduwdduudv',
    'vudddduuluduuvldv',
    'vuudduudflvulfflv',
    'vvduuuowloflffnnu',
    '.vduulfolfffffWnl',
    '.vvuuolldfffffnql',
    '.vvuuJdfffoooofff',
    '..vu.Kulfffffffll',
    '..v..ivudlffddfl.',
    '......vuddlllll..',
    '.......v..ddd....'
  ];
  const back=[
    '......vvvvvv......',
    '....vuudddduuv....',
    '...vuddowwwdduu...',
    '..vudowlloowdddu..',
    '..udwwoowwwowduu..',
    '.vudwdwwddwddwduv.',
    '.vuudduddwddudddu.',
    '.vududduuuuuddduu.',
    '.vuuudduuuvudduuv.',
    '.vuduuuudduuudduv.',
    '.vvduvududuuuvuuv.',
    '.vuuvvudduduvvuvv.',
    '..vvvvuuduuuvvvv..',
    '...vvvuuuuuvvvv...',
    '...v..vuuvvv..v...',
    '.......vv.........'
  ];
  function neri(view,frame,move,att,step,dash,blue,blink,guard,kit){
    const R=blue?'D':'R',r=blue?'C':'r',s=blue?'B':'s',k=blue?'A':'k';
    const bob=dash?4:att?[1,2,1,0,1,1][step]:move?[0,-1,-2,-1,0,-1,-2,-1][frame]:[0,0,0,0,0,1,1,1][frame];
    const bend=dash?5:att?[0,1,3,4,3,2][step]:0;
    const dx=view===1?bend:0,dy=bob+(view===0?1:view===2?-1:0)*Math.floor(bend*.5);
    const ph=frame*Math.PI/4;
    function scarf(){
      for(let j=1;j>=0;j--){
        let prevx=dx,prevy=dy-15,len=(move||att||dash?21:15)+3*j;
        for(let i=1;i<=len;i++){
          let x=dx-i,y=dy-15+round(sin(ph-i*.43+j)*1.6)+round(i*(view===2?.55:dash?-.25:move||att?-.13:.23))+j*round(i*.30);
          line(prevx,prevy,x,y,R,1);line(prevx,prevy-1,x,y-1,i===len-2?'J':j?r:s,1);
          dot(x,y-2,i===len-2?'K':j?s:k);prevx=x;prevy=y
        }
      }
    }
    scarf();
    // Bottines à revers et épaulières.
    for(let sign of [-1,1]){
      let stride=sign*sin(ph), lift=move&&!att?round(3*Math.max(0,cos(ph)*sign)):0;
      let x=sign*(att?5:3)+(move&&view===1&&!att?round(stride*3):0)-(dash?3:0),y=-1-lift;
      line(sign*2,bob-8,x,y-1,'1',1);rect(x-2,y-3,5,4,'1');
      rect(x-1,y-2,3,2,'3');rect(x-2,y-4,5,2,'2');rect(x-1,y-4,3,1,'6');
      rect(x-2+(view===1?1:0),y-1,5,1,'4');rect(x-2+(view===1?1:0),y,5,1,'0');
      dot(x-2,y-1,'7');dot(x+1,y-3,'N');
      boot(kit[4],x,y,sign,view);
      let ax=dx+sign*6,ay=dy-10+(move?round(stride*2):0);
      line(dx+sign*4,dy-14,ax,ay,'0',2);line(dx+sign*4,dy-14,ax,ay,'3',1);
      rect(ax-1,ay,3,2,'N');rect(ax-1,ay+1,3,2,'1');dot(ax,ay+1,'6');
      let a=dx+sign*6;
      rect(a-2,dy-15,5,4,'1');rect(a-2,dy-15,5,2,'5');
      rect(a-1,dy-15,3,1,'7');dot(a+2*sign,dy-13,'Q');dot(a,dy-12,'N')
    }
    tile(dx-6,bob-15,[
      '..155555551..',
      '.17654234561.',
      '.26334143362.',
      '..1556O6441..',
      '..1235Q5321..',
      '..0MNQOONM0..',
      '..1220O0221..',
      '.14620102451.',
      '.1543NOO2341.',
      '165310R013451',
      '1ON10rsr01NO1'
    ]);
    cuirass(kit[1],dx,bob,view,ph,0);
    // Lanterne de cuivre et cœur de lumière.
    let lx=dx-6,ly=bob-7+round(sin(ph));
    rect(lx-1,ly-3,3,2,'d');rect(lx-2,ly-2,5,5,'G');
    rect(lx-1,ly-2,3,4,'J');rect(lx-1,ly-1,3,2,'L');rect(lx-2,ly+2,5,1,'H');dot(lx,ly+3,'J');
    let hx=dx-9,hy=dy-32;
    // Haute queue de cheval attachée par une épingle dorée.
    const streaming=move||att||dash;
    for(let i=14;i>=0;i--){
      const x=dx-7-round((streaming ? 1.04 : .56)*i)-round(sin(ph-i*.4)*1.3),
        y=hy+1+round((streaming ? .29 : .91)*i)+round(sin(ph+i*.35)*2),
        radius=i<8?3:i<12?2:1;
      oval(x,y,radius+1,radius+1,'v');oval(x,y,radius,radius,'u');
      line(x-radius,y-radius,x+1,y-radius+1,i<8?'d':'u');
      dot(x-radius-1,y-radius,i<6?'o':'w');dot(x-radius+1,y-radius,'d');
      if(i<10)dot(x-radius+1,y-radius-1,i===5?'l':'w')
    }
    let cx=dx-(view===1?7:4);
    oval(cx,hy+1,4,3,'v');oval(cx,hy,3,2,'d');line(cx-1,hy-2,cx+1,hy-2,'o');
    line(cx-3,hy,cx+2,hy+3,r,1);line(cx-3,hy-1,cx+2,hy+2,k);
    tile(hx,hy,view===1?side:view===2?back:front);
    if(blink&&view!==2){
      for(const eyeX of view===1?[14]:[5,12]){
        rect(hx+eyeX,hy+9,2,3,'f');rect(hx+eyeX,hy+11,2,1,'v')
      }
    }
    let pin=dx-(view===1?5:7);
    line(pin-1,hy+6,pin+2,hy+4,'J');line(pin-1,hy+4,pin+2,hy+6,'H');
    dot(pin,hy+5,'L');dot(pin-1,hy+4,'K');dot(pin+1,hy+6,'K');
    helm(kit[3],dx,hy,view,0,ph);
    rect(dx-5,dy-16,11,3,R);rect(dx-5,dy-17,11,3,r);
    line(dx-5,dy-17,dx,dy-15,s,1);line(dx+1,dy-15,dx+5,dy-17,s,1);
    rect(dx-5,dy-18,5,1,k);rect(dx+1,dy-16,3,1,k);rect(dx-2,dy-14,5,1,R);
    if(view===2){rect(dx-3,dy-16,5,3,r);dot(dx-2,dy-16,k);dot(dx-1,dy-15,s)}
    return [pendant(kit[2],dx,dy,view,ph),
      ring(kit[5],lx-1,ly-3),ring(kit[6],dx+6,dy-9+(move?round(sin(ph)*2):0))]
  }
  // Orin, sentinelle des Forges. Les lames du diadème encadrent des mèches
  // argentées. Le fanion noué à l'épaule conserve la teinture du profil.
  const orinHeads=[[
    '.........76....7..',
    '......777W76677...',
    '....77WWWWWW766...',
    '...67W7777765557..',
    '.6677776677664676.',
    '..77667566776645..',
    '.6764d675d67d5456.',
    '756MOON6dd5NOOM453',
    '65NMddOOMMOOddM356',
    '46dwwddwOwdwwwd654',
    '35w101woooow101w54',
    '.5oWg1olloloWg1o5.',
    '.Noae1ooooloae1oN.',
    '.OwwooooooooowwdO.',
    '..Q.ddoooowwdd.Q..',
    '......ddwwdd......'
  ],[
    '..........7...7...',
    '.....777777777....',
    '...777WWWWWW777...',
    '.6677W7777766677..',
    '..677766667755577.',
    '67666566676765556.',
    '.6756466556576554.',
    '656435655Nd6756ddM',
    '.4643545MOOOM6MMON',
    '4533444NNddwOOOON.',
    '.44NNMOddwwwwo101.',
    '45OOddowwwwooowWg1',
    '.566lOdwwwwooooae1',
    '..44.Qdwwwwwwoooo.',
    '...4.A.ddwwwwwoo..',
    '.........ddwwwd...'
  ],[
    '.......77..7......',
    '...7..77777777....',
    '....777777WW776...',
    '..67777766777767..',
    '.6776667777677767.',
    '..665677776667656.',
    '.66466566667666656',
    '65646665566655654.',
    '.44556545655556554',
    '45535443455344545.',
    '.43443344434433454',
    '.NMMNNNOOONNNMMMN.',
    '.O435445O4445434O.',
    '..Q34435A534443Q..',
    '...3.34343343.3...',
    '.......3.3........'
  ]];
  const buckler=[
    '.......Q.......',
    '.....QQOON.....',
    '...QQO776NON...',
    '.QQO7jjjh66NON.',
    'QO76mbnAnbm65ON',
    'O6mbnbnynbnbm5N',
    'O6bQOngygnOQm5N',
    'O5nNOQeyeQONb4M',
    'Nhn1NQyWyQN1b4M',
    'Mmbbntayaengm3M',
    '.NmngOtatOng4M.',
    '.M4bONgtgNOb3M.',
    '..M4bngtgnb3M..',
    '...M3bnenb3M...',
    '....O3bgb3N....',
    '.....O434N.....',
    '......OON......',
    '.......N.......'
  ];
  function orin(view,frame,move,att,step,dash,blue,blink,guard,kit){
    const ph=frame*Math.PI/4,pace=move&&!att&&!dash,walking=pace?sin(ph):0;
    const bob=dash?4:att?[0,1,1,0,1,1][step]:pace?-round(1-cos(ph*2)):+(frame>=5);
    const bend=dash?5:att?[0,1,3,4,3,2][step]:0;
    const dx=view===1?bend:0,dy=bob+(1-view)*Math.floor(bend*.5),back=view===2;
    const R=blue?'D':'R',r=blue?'C':'r',s=blue?'B':'s',k=blue?'A':'k';
    const flow=move||att||dash;
    function mantle(){
      // L'ourlet lesté suit le haut du tissu avec un temps de retard.
      for(let j=12;j>=0;j--){
        const u=j/12,trail=view===1?(flow?17:8):flow?6:3;
        const x=dx+round(u*(sin(ph-j*.43)*2-trail)),w=round(6+u*5);
        for(let i=-w;i<=w;i++){
          const v=i/w,fold=cos(10*v+u*sin(ph)*1.5);
          const y=dy-14+j+round(u*(fold-1-v*v+v*(flow&&view===1?6:1)))-
            round(u*(dash?9:flow?2:0));
          const col=fold>.5?'t':fold>-.5?'g':'q';
          rect(x+i,y,1,3,j===12?'n':j===11?'O':j===10?'q':col);
          if(Math.abs(i)===w)dot(x+i,y,'e')
        }
      }
    }
    if(!back)mantle();
    for(let side of [-1,1]){
      const advance=side*walking,x=side*(att?5:4)+(view===1?round(advance*3):0)-(dash?4:0);
      const y=-1-(pace?round(3*Math.max(0,cos(ph)*side)):0);
      line(dx+side*2,bob-8,x,y-2,'0',2);
      line(dx+side*2,bob-8,x,y-2,'b',1);
      tile(x-2,y-5,['.676.','6hjmb','ONNNM','4mnbb','65m345','111111']);
      boot(kit[4],x,y,side,view);
      const ax=dx+side*7-round(advance*2),ay=dy-9+round(advance*2);
      line(dx+side*5,dy-13,ax,ay,'1',2);
      line(dx+side*5,dy-13,ax,ay,'m',1);
      tile(ax-2,ay-2,['.7j6.','5mmm4','NOONM','14431','.111.']);
    }
    tile(dx-6,bob-15,[
      '.17776666661.',
      '..6jjbNbhh5..',
      '..mhjjOjhmb..',
      '..nmmhOhmbn..',
      '..nbbmNmbbn..',
      '..1MMOQONM1..',
      '.15nbNONbnh1.',
      '.6jhngOgnjm4.',
      '5hmbngtgmbbm3',
      'ONM1ntetn1MNN',
      '1n1.gOeNg.1n1'
    ]);
    if(back)mantle();
    pair(side=>{
      tile(dx*side+4,dy-16,['.7776..','67jjh65','6hhmmmb','bNOOONM','.bbmnn.'])
    });
    cuirass(kit[1],dx,bob,view,ph,1);
    tile(dx-9,dy-32,orinHeads[view]);
    if(blink&&!back){
      for(let x of view===1?[6]:[-6,3]){
        rect(dx+x,dy-22,3,3,'o');rect(dx+x,dy-20,3,1,'v')
      }
    }
    const cx=dx-(view===1?4:0),cy=dy-24;
    tile(cx-2,cy-2,['..Q..','.OQO.','QOaON','.NON.','..N..']);
    helm(kit[3],dx,dy-32,view,1,ph);
    for(let i=1;i<=13;i++){
      const y=dy-16+round(sin(ph-i*.5)*1.2+i*(flow?-.18:.2));
      rect(dx-3-i,y,1,3,i===11?'O':r);dot(dx-3-i,y,i===11?'Q':s)
    }
    rect(dx-5,dy-17,11,3,R);
    line(dx-5,dy-17,dx+2,dy-15,r,1);line(dx-5,dy-18,dx+2,dy-16,s);
    line(dx+1,dy-15,dx+5,dy-17,s);dot(dx+3,dy-17,k);
    if(back)gem(dx,dy-12,'A');
    // Au déclenchement de la garde, le bras ramène l'écu devant le torse.
    const raised=guard||dash;
    const sx=dx+(raised?(view===1?6:-6):att?-12:-10);
    const sy=dy-19+round(walking)-(raised?2:0);
    const jewel=pendant(kit[2],dx,dy,view,ph);
    tile(sx-7,sy,buckler);
    if(guard){
      pair(side=>{
        line(sx*side,sy,sx*side+7,sy+4,'y');
        line(sx*side+7,sy+4,sx*side+6,sy+11,'A');
        line(sx*side+6,sy+11,sx*side,sy+17,'A');
        line(sx*side+1,sy+8,sx*side+4,sy+6,'y')
      });
      shine(sx,sy+8);dot(sx-4,sy+2,'W');dot(sx+4,sy+13,'W')
    }
    return [raised?null:jewel,
      ring(kit[5],sx-4,sy+6),ring(kit[6],dx+7-round(walking*2),dy-9+round(walking*2))]
  }
  // Lyra. Le chapeau découpe une silhouette large, les deux mèches claires
  // restent lisibles même quand seul le visage apparaît dans le médaillon.
  const lyraHeads=[[
    '677776777777667765',
    '677765777776567776',
    '6WW76567776567WW76',
    '67765l56765l567765',
    '5775lff564lffl5765',
    '576lxxxfflffxxxl65',
    '676lWn1fffffWn1l76',
    '776lAq1fffffAq1l77',
    '675looofffffoool67',
    '56Ndlffffdffffld65',
    '57O5dlllllllld5O75',
    '67K63.dddddd.36K76',
    '66A74........47A66',
    '65573........37556'
  ],[
    '677777776777776776',
    '676557765677776776',
    '677657655677765677',
    '6WW7676665W765lf67',
    '67767776l5765lffl6',
    '5766776lo576lfxxx.',
    '5667557ll576lfWn1.',
    '6575lllfd576lfAq1.',
    '5766dlodl576lfooof',
    '67675ONd6576lfffll',
    '67676K675575wllld.',
    '57676A775573dddd..',
    '56675766756.......',
    '5665676575........'
  ],[
    '677776667777666776',
    '677677765676776776',
    '676676666777765676',
    '766776675777676677',
    '776776776776677677',
    '676767776776677666',
    '566767676677676665',
    '576677667676776675',
    '567677666666676765',
    '566766756657667665',
    '567566756657665765',
    '565575676676575565',
    '55.565556655565.55',
    '5..55.565565.55..5'
  ]];
  const witchHat=[
    '......PPPPPPVVV........',
    '...PXXUXXPPPPVVVV......',
    '.PXUSXPPVZZVXXPVVV.....',
    'PXPPVZZ..ZVXUPPVVVZ....',
    'PVZ.....ZXUPPVVVZVVZ...',
    'Z......VUXPPVVZZZVPVZ..',
    '......PUXPPVVZZZQVPPVZ.',
    '.....VUXPVVQVVZVWQVPVZ.',
    '.....XPPVVVVVVZZQVZZVZ.',
    '....VPPVVZZZNNNOOONNMZ.',
    '...PPVZMNOOOQOOONNNMZZ.',
    '...VNOQQOOONMMZZZZZVVV.'
  ];
  function lyra(view,frame,move,att,step,dash,blue,blink,kit){
    const ph=frame*Math.PI/4,pace=move&&!att&&!dash,walking=pace?sin(ph):0;
    const profile=view===1,back=view===2,wind=move||att||dash;
    const gesture=dash?5:att?[-2,2,3,2,1,0][step]:0;
    const bob=dash?4:att?[0,-1,1,1,0,0][step]:pace?-round(1-cos(ph*2)):+(frame>4);
    const dx=profile?gesture:0,dy=bob+(1-view)*round(gesture*.38);
    const dark=blue?'D':'Z',shade=blue?'C':'V',cloth=blue?'B':'P',light=blue?'A':'U';
    const hx=dx-9,hy=dy-28;
    // Du voile brodé partent deux pans à pointes lestées, plus souples
    // que la jupe et progressivement soulevés par la course.
    for(let s of [-1,1]){
      for(let j=17;j>=0;j--){
        const u=j/17,trail=wind&&profile?11:dash?8:wind?5:1;
        const x=dx+s*5+round((s*10-trail+sin(ph-u*4)*2)*u);
        const y=dy-15+round(u*((dash?-1:wind?5:11)+sin(ph-u*5+s)*2));
        const w=j>=16?1:j>=12?2:3;
        rect(x-w,y-1,w*2+1,4,dark);
        rect(x-w+1,y-1,w*2-1,3,j===15?'O':j===16?'Q':shade);
        dot(x-w,y-1,j===15?'Q':cloth);
        dot(x+s*w,y,light);
        if(j===13)dot(x+s*(w-1),y+1,'O');
        if(j===17){dot(x,y+1,'O');dot(x,y+2,'K')}
      }
    }
    for(let s of [-1,1]){
      const x=s*(att?5:4)+(profile?round(s*walking*3):0)-(dash?4:0);
      const y=-1-(pace?round(3*Math.max(0,cos(ph)*s)):0);
      line(x,y-2,s*2,bob-8,'1',1);
      tile(x-2,y-4,['.NON.','.VVZ.','.XZZ.','Q65YZ','11111']);
      boot(kit[4],x,y,s,view)
    }
    // Jupe de velours à godets, doublure lilas et semis d'étoiles.
    for(let j=0;j<=9;j++){
      const w=4+round(j*j*.085),cx=dx+round(j*((dash?-.62:profile&&wind?-.28:0)+sin(ph-j*.5)*.11));
      for(let i=-w;i<=w;i++){
        const fold=cos(i/w*10),y=bob-14+j-(kit[4]&&j>6?1:0)+round((fold*.5-(i/w)**2*2)*j/9);
        rect(cx+i,y,1,3,j===9?'1':j===8?(fold>0?'O':'N'):fold>.5?cloth:fold>-.33?shade:dark);
        if(j===7&&fold>.88)dot(cx+i,y,'Q');
        if(j===9)dot(cx+i,y+1,fold>.38?light:shade)
      }
    }
    tile(dx-5,bob-15,[
      '.OZPPPPPZO.',
      '..ZQVVVQZ..',
      '..ZVOQOVZ..',
      '..ZVZAZVZ..',
      '..NXZgZXN..',
      '.ZNNOQONNZ.',
      '.ZPVVVVVPZ.',
      '.PXVZQZVXP.'
    ]);
    // Longues mèches sur les côtés du visage et derrière le col.
    for(let s of profile?[-1]:[-1,1]){
      for(let j=10;j>=0;j--){
        const u=j/10,x=dx+s*7+round(u*(sin(ph-u*4)*2-(profile&&wind?10:1)));
        const y=dy-19+round(u*(dash?3:wind?8:11));
        rect(x-1,y,3,2,'4');rect(x-1,y,j>8?1:2,2,'6');dot(x-1,y,j===6?'O':'7')
      }
    }
    if(back){
      tile(dx-4,dy-15,['.VPPXPPV.','VVXZOZXVV','VPZOQOZPV','VZOQWQOZV','VZPOQOPZV','VPPZOZPPV','.XPPVPPX.'])
    }
    cuirass(kit[1],dx,bob,view,ph,2);
    tile(hx,hy,lyraHeads[view]);
    if(blink&&!back){
      for(let x of profile?[14]:[4,12]){
        rect(hx+x,hy+5,3,3,'f');rect(hx+x,hy+7,3,1,'v')
      }
    }
    const jewels=[];
    // Les manches en cloche se déploient à l'impulsion de la paume.
    for(let s of [-1,1]){
      const cast=s>0,arm=cast&&att;
      const reach=arm?(profile?[7,12,13,12,11,11]:[8,5,4,6,9,11])[step]:dash?6:cast?11:9;
      const px=dx+s*reach+round(walking*s),py=dy-(arm?(profile?12:back?16:8):cast?10:8)+round(walking*s);
      line(dx+s*5,dy-12,px-s*3,py,'1',2);
      line(dx+s*5,dy-12,px-s*3,py,cloth,1);
      line(dx+s*5,dy-13,px-s*3,py-1,light);
      const cuff=px-s*2;
      tile(cuff-2,py-2,['.QP..','OZVVP','NZZVP','VZZZV','XOPNV','.VNV.']);
      if(cast){
        line(cuff,py,px+s,py,'d',1);
        line(cuff,py-1,px+s,py-1,'f');
        line(cuff,py,px+s,py,'l');
        dot(px+s*2,py-2,'i');dot(cuff,py-2,'Q')
      }else{
        tile(px-1,py-1,['.ON.','6ZZZ','.1YV','..V.'])
      }
      jewels[cast?2:1]=ring(kit[cast?6:5],px,py);
    }
    if(!kit[2]&&!back){
      line(dx-5,dy-15,dx,dy-13,'N');line(dx+5,dy-15,dx,dy-13,'O');
      gem(dx+(profile?3:0),dy-13,'A')
    }
    jewels[0]=pendant(kit[2],dx,dy+1,view,ph);
    if(kit[3]&&![1,3].includes(kit[3].form)){
      helm(kit[3],dx,dy-32,view,2,ph);
      return jewels
    }
    const hatY=dy-41+(dash?1:0);
    tile(dx-13,hatY,witchHat);
    for(let i=-17;i<=16;i++){
      const slope=round(-i*i*.009+i*(profile&&wind?.14:-.04)),x=dx+i,y=hatY+12+slope;
      const edge=Math.abs(i)>13;
      rect(x,y,1,edge?2:4,'Z');dot(x,y,i<0?'U':'P');
      dot(x,y+1,i<0?'P':'V');dot(x,y+(edge?1:2),i<-7?'Q':i<5?'O':'N');
      if(i===-13||i===6||i===12)dot(x,y,'S')
    }
    const pin=dx+(back?7:profile?-5:-8);
    tile(pin-3,hatY+7,['..QO...','.QO....','QO.A.O.','O.AWA.O','OO.A.OO','.OQQOO.','...O...','...A...']);
    const chain=dx-14-round(sin(ph)*1.5)-(wind?2:0);
    line(dx-14,hatY+12,chain,hatY+16,'N');gem(chain,hatY+18,'A');
    helm(kit[3],dx,dy-32,view,2,ph);
    return jewels
  }
  // Foyer de l'astre. Le cristal flotte au-dessus de la paume, s'illumine
  // au départ du trait puis se reforme. L'orbite suit l'angle exact du tir.
  const crystal=['...A...','..AyA..','.AyWyB.','ByWWyBg','.AyWBg.','..ABg..','...B...'];
  function star(ctx,x,y,t,ang,attack,combo,echo,dash,move,flip,blade,piece){
    const active=attack>=0,burst=combo===3&&active,s=flip?-1:1;
    const u=active?attack:0,release=echo?.09/.31:.1/(burst?.48:.36);
    const pulse=active?Math.max(0,1-Math.abs(u-release)*4):0;
    const launch=active?sin(Math.PI*.5*Math.min(1,u/release))*Math.min(1,(1-u)*1.8):0;
    const cx=x+s*(dash?10:14)*(1-launch)+cos(ang)*18*launch;
    const cy=y-13+((dash?3:sin(t*5)*1.5-2)-(move?1:0))*(1-launch)+sin(ang)*13*launch;
    const time=t*3+u*5,alpha=ctx.globalAlpha*(echo?.72:1);
    const edge=echo?css.y:typeof blade==='string'&&/^#[a-f0-9]{6}$/i.test(blade)?blade:css.Q;
    ctx.save();
    if(piece){
      ctx.save();ctx.translate(round(cx),round(cy));ctx.scale(s,1);
      const a=-1.05+sin(t*3)*.1+launch*((flip?Math.PI-ang:ang)+1.05);
      steel(ctx,0,0,a,16,piece,echo,true,t);
      ctx.restore()
    }
    const pixel=(i,j,c,size=1)=>{ctx.fillStyle=c;ctx.fillRect(round(cx+i),round(cy+j),size,size)};
    for(let i=3;i>0;i--){
      const r=round(2+i*(1.6+pulse));
      ctx.globalAlpha=alpha*(.18-i*.04+pulse*.11);
      ctx.fillStyle=echo?css.A:i>1?css.B:css.y;
      for(let j=-r;j<=r;j++){
        const d=round(Math.sqrt(r*r-j*j));
        ctx.fillRect(round(cx)-d,round(cy)+j,d*2+1,1)
      }
    }
    ctx.globalAlpha=alpha;
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const color=crystal[j][i];if(color!=='.')pixel(i-3,j-3,css[color])
    }
    const radius=5+pulse*(burst?6:3);
    for(let i=0;i<3;i++){
      const a=time+i*TAU/3,r=radius+sin(time+i)*.8;
      pixel(cos(a)*r,sin(a)*r*.75,i===1?edge:css.W,burst?2:1)
    }
    if(pulse>0){
      ctx.globalAlpha=alpha*pulse;
      for(let j=0;j<(burst?8:4);j++){
        const a=ang+j*TAU/(burst?8:4);
        for(let i=0;i<radius;i++)pixel(i*cos(a),i*sin(a),i<4?css.W:j%2?edge:css.A)
      }
    }
    ctx.restore()
  }
  // La pointe, le tranchant et le fil de lumière partagent un angle.
  function weapon(ctx,x,y,angle,attack,combo,echo,dash,range,blade,piece,t){
    const active=attack>=0, k=combo===2?-1:1, reach=combo===3?29:24;
    let swing=active?Math.min(1,Math.max(0,(attack-.10)/.68)):0;
    let a=active?angle+k*(Math.sin((swing-.5)*Math.PI)*(combo===3?1.72:1.26)):dash?2.95:-.77;
    function pixel(px,py,w,h,c){
      ctx.fillStyle=c==='edge'?edge:css[c];ctx.fillRect(round(px),round(py),w,h)
    }
    function ray(a,r,w,c,off=0){pixel(x+r*cos(a)-sin(a)*off-Math.floor(w/2),y+r*sin(a)+cos(a)*off-Math.floor(w/2),w,w,c)}
    const edge=echo?css.A:typeof blade==='string'&&/^#[a-f0-9]{6}$/i.test(blade)?blade:css.O;
    let alpha=ctx.globalAlpha;
    if(echo)ctx.globalAlpha*=.78;
    if(active && attack>.1 && attack<.9){
      let span=Math.min(1.7,swing*3)*(combo===3?1.65:1);ctx.globalAlpha*=Math.min(1,(.9-attack)*4);
      // L’onde externe matérialise la portée du coup, y compris Lame de fond.
      if(range>reach&&swing>.18){
        let base=ctx.globalAlpha,wide=Math.min(swing*2.7,span*.86);
        ctx.globalAlpha=base*.75;
        for(let i=0;i<wide;i+=.025){
          const u=i/wide,b=a-(.08+i)*k,r=reach+1+(range-reach-1)*Math.pow(Math.sin(u*Math.PI*.72),.74);
          ray(b,r,u<.63?2:1,echo?'y':'Q');
          if(u<.55)ray(b,r-2,1,'edge')
        }
        ctx.globalAlpha=base
      }
      for(let i=0;i<span;i+=.026){
        let u=i/span,b=a-i*k;
        ray(b,reach-4+u*3,2,'edge');
        ray(b,reach-1,2,echo?'A':'Q');
        if(u<.87)ray(b,reach,1,'W');
        if(u<.64)ray(b,reach-3,2,'i')
      }
    }
    ctx.globalAlpha=alpha*(echo?.8:1);
    let len=active?reach:dash?24:23;
    if(piece){
      steel(ctx,x,y,a,len,piece,echo,false,t);
      ctx.globalAlpha=alpha;
      return
    }
    for(let i=2;i<len;i++)ray(a,i,i<7?3:4,echo?'t':'n');
    for(let i=7;i<=len;i++)ray(a,i,i<len-1?3:1,'edge');
    for(let i=7;i<=len;i+=.8){ray(a,i,1,echo?'y':'7');ray(a,i,1,'W',i>len-1?0:-1)}
    ray(a,len-4,2,'W');ray(a,len,1,'W');
    for(let j=-4;j<=4;j++)ray(a,6+Math.floor(Math.abs(j)*.42),2,'M',j);
    for(let j=-4;j<=4;j++)ray(a,6+Math.floor(Math.abs(j)*.42),1,'Q',j);
    ray(a,4,3,'2');ray(a,4,2,'5');ray(a,7,3,'N');ray(a,7,2,echo?'A':'E');
    ray(a,7,1,'W');ray(a,10,1,'edge');ray(a,1,2,'O');
    ctx.globalAlpha=alpha
  }
  // Les huit profils de lames partagent la trajectoire de l’attaque. Lyra
  // les porte en lévitation dans sa main de lanceuse de sorts.
  function steel(ctx,x,y,a,len,piece,echo,magic,t){
    const {tier,form,color}=piece,edge=echo?css.A:color;
    const c=cos(a),s=sin(a),h=magic?0:6;
    function pt(u,v,ink,size=1){
      ctx.fillStyle=ink;
      ctx.fillRect(round(x+c*u-s*v)-Math.floor(size/2),round(y+s*u+c*v)-Math.floor(size/2),size,size)
    }
    const end=len-(form===5?5:form===7?2:0);
    const curve=u=>form===2||form===7?sin(u*Math.PI)*(form===7?3:2):
      form===4?sin(u*14):form===3?-1.5*u*u:0;
    const width=[2,1,2,2,2,3,3,2][form];
    const glint=(t*.53)%1*2.6-.4;
    // Un passage par couche pour éviter les trous sur les diagonales.
    for(let i=-1;i<=h;i++)pt(i,0,css.x,3);
    for(let i=0;i<h;i++)pt(i,0,i%2?edge:css.O);
    pt(-1,0,css.O,2);pt(-1,0,css.Q);
    for(let pass=0;pass<4;pass++)for(let i=h;i<=end;i++){
      const u=(i-h)/(end-h),v=curve(u);
      const w=Math.min(width,end-i+1);
      if(pass===0)pt(i,v,css.x,w*2+1);
      if(pass===1)pt(i,v,edge,2*w-1);
      if(pass===2&&w>1){
        pt(i,v+w-1,echo?css.B:css[piece.inks[3]]);
        if(w===3)pt(i,v+1,echo?css.y:css[piece.inks[5]])
      }
      if(pass===3){
        if(w>1||i%4===0)pt(i,v-w+1,css.W);
        if(u>.3&&u<.72&&w===3)pt(i,v,css.Q);
        if(Math.abs(glint-u)<.06||i===end)pt(i,v,css.W)
      }
    }
    if(tier>=2&&glint>.23&&glint<.91){
      const u=h+round(glint*(end-h)),v=curve(glint);
      for(const d of [-1,1])pt(u,v+d*(width+1),edge)
    }
    for(let j=-4;j<=4;j++){
      const v=h+Math.abs(j)*(form===7?-.48:.4);
      pt(v,j,css.M,2);pt(v,j,j%2===0?css.Q:css.O);
      if((form===3||form===6||tier>=3)&&Math.abs(j)>2)pt(v+1,j,edge)
    }
    if(form===1)for(let i=0;i<10;i++)pt(3+cos(i*.32)*3,sin(i*.32)*4,css.O);
    pt(h,0,css.M,4);pt(h,0,edge,3);pt(h,0,css.W)
  }
  const runes=[
    ['..4..','.4.4.','4.5.4','.4.4.','..4..'],['.444.','4...4','4.x.4','4...4','.444.'],
    ['..4..','.4Q4.','44E44','.4O4.','..4..'],['.44..','44...','4...W','44...','.444.'],
    ['.....','.444.','4.E.4','.444.','.....'],['4.4.4','4.4.4','.444.','..4..','.....'],
    ['..4..','4.4.4','.4A4.','4.4.4','..4..'],['..4..','.444.','44K44','.444.','..4..']
  ];
  // Les deux sceaux s’allument près des mains, même derrière l’écu. Les
  // points d’ancrage sont mémorisés avec la pose et non avec l’objet.
  function adornment(ctx,x,y,t,o,kit,jewels,flip,angle){
    if(!kit.length||o.hit)return;
    const mirror=flip?-1:1;
    ctx.save();ctx.translate(x,y);
    const alpha=ctx.globalAlpha*(o.echo?.64:1),time=o.reduced?0:t;
    function spot(px,py,c,size=1,a=1){
      ctx.fillStyle=c;ctx.globalAlpha=alpha*a;
      ctx.fillRect(round(px)-Math.floor(size/2),round(py)-Math.floor(size/2),size,size)
    }
    function glow(u,v,col,a){
      ctx.fillStyle=col;
      for(let i=0;i<3;i++){
        const w=4-i,h=2-i;
        ctx.globalAlpha=alpha*a*(i+1)*.025;
        ctx.fillRect(round(u)-w,round(v)-h,w*2+1,h*2+1);
        ctx.fillRect(round(u)-h,round(v)-w,h*2+1,w*2+1)
      }
    }
    if(kit[4]&&(o.dash||o.move)&&!o.reduced){
      const color=o.echo?css.A:kit[4].color;
      for(let j=0;j<4;j++){
        const f=(t*2+j*.25)%1,d=(o.dash?30:14)*f;
        const u=(j%2?3:-3)-cos(angle)*d,v=-1-sin(angle)*d*.67-f*5;
        spot(u,v,color,f>.42?1:2,.77*(1-f));
        if(f<.25)spot(u,v,css.W)
      }
    }
    if(jewels[0]&&!o.reduced){
      const [x,y]=jewels[0],pulse=Math.max(0,cos(time*4))**12;
      if(pulse>.08){
        const ink=o.echo?css.A:kit[2].color;
        glow(x*mirror,y,ink,pulse);
        spot(x*mirror,y,css.W,1,pulse);
        for(let i of [-1,1]){
          spot(x*mirror,y+i*2,ink,1,pulse);spot(x*mirror+i,y,css.W,1,pulse)
        }
      }
    }
    for(let j=0;j<2;j++){
      const piece=kit[j+5];if(!piece||!jewels[j+1])continue;
      const [px,py]=jewels[j+1],dir=j?1:-1;
      const a=time*2.7+j*2,u=mirror*(px+dir*(8+cos(a)*2)),v=py+sin(a)*2+1;
      const col=o.echo?css.A:piece.color;
      glow(u,v,col,.85);
      const rune=runes[piece.form];
      for(let i=0;i<5;i++)for(let k=0;k<5;k++){
        const mark=rune[i][k];
        if(mark!=='.')spot(u+k-2,v+i-2,mark==='4'?col:css[mark],1,.85)
      }
      if(piece.form!==1)spot(u,v,css.W,1,.68+sin(a)*.3);
      if(!o.reduced){
        for(let i=0;i<3;i++)spot(u-mirror*dir*(3+i),v+cos(a-i)*1.5,col,1,(3-i)*.16)
      }
    }
    ctx.restore()
  }
  function hero(ctx,x,y,t,o={}){
    x=round(x);y=round(y);
    if(o.reduced&&!o.move)t=0;
    let ang=o.dir??1.57,flip=cos(ang)<-.08,view=sin(ang)>.72?0:sin(ang)<-.72?2:1;
    let attack=o.attack??-1,active=attack>=0,combo=o.combo||1,dash=!!o.dash,move=!!o.move;
    let frame=Math.floor(t*(move?11:6))%8,step=active?Math.min(5,Math.floor(attack*6)):0;
    if(active||dash)frame=step;
    const blink=!active&&!move&&!dash&&t%3.8>3.67;
    const kit=attire(o.gear);
    const costume=kit.map(p=>p?p.color+p.form:'').join('/');
    const spark=jewels=>adornment(ctx,x,y,t,o,kit,jewels,flip,ang);
    if(o.hero===2){
      const jewels=draw(ctx,x,y,costume+'lyra'+[view,frame,+move,+active,step,+dash,+!!o.blue,+blink].join(''),64,flip,o.hit,o.echo,
        ()=>lyra(view,frame,move,active,step,dash,o.blue,blink,kit));
      spark(jewels);
      star(ctx,x,y,t,ang,attack,combo,o.echo,dash,move,flip,o.blade,kit[0]);
      return
    }
    const blade=()=>{
      if(kit[0]===null&&!active)return;
      ctx.save();ctx.translate(x,y-10+(dash?3:active?0:move?-1+round(sin(frame*Math.PI/4)*2):(frame===5||frame===6?1:0)));
      if(flip)ctx.scale(-1,1);
      weapon(ctx,active?(view===1?2:0):dash?0:5,0,flip?Math.PI-ang:ang,attack,combo,o.echo,dash,o.range??(combo===3?47:40),o.blade,kit[0],o.reduced?0:t);ctx.restore()
    };
    const swing=active?Math.min(1,Math.max(0,(attack-.10)/.68)):0;
    const aim=(flip?Math.PI-ang:ang)+(combo===2?-1:1)*Math.sin((swing-.5)*Math.PI)*(combo===3?1.72:1.26);
    const behind=dash||view===2||(active&&sin(aim)<-.84);
    if(behind)blade();
    const knight=o.hero===1,guard=knight&&o.guard>0;
    const jewels=draw(ctx,x,y,costume+(knight?'o':'h')+[view,frame,+move,+active,step,+dash,+!!o.blue,+blink,+guard].join(''),64,flip,o.hit,o.echo,
      ()=>(knight?orin:neri)(view,frame,move,active,step,dash,o.blue,blink,guard,kit));
    spark(jewels);
    if(!behind)blade()
  }
  // Les identifiants de sauvegarde restent stables. Chaque nouvelle
  // silhouette possède ses propres poses et son point d'ancrage au sol.
  function blade(x,y,angle,length,width,edge,pulse=false){
    let ax=cos(angle),ay=sin(angle);
    const band=(l,w,c)=>dot(x+ax*l-ay*w,y+ay*l+ax*w,c);
    const stroke=(l,w,L,W,c,r=0)=>line(x+ax*l-ay*w,y+ay*l+ax*w,x+ax*L-ay*W,y+ay*L+ax*W,c,r);
    stroke(-5,0,6,0,'0',1);stroke(-5,0,6,0,'N');
    stroke(-6,0,-5,0,'O',1);band(-6,0,edge);
    for(let i=3;i<=length;i++){
      let thick=Math.min(width,Math.ceil((length-i)*.54));
      stroke(i-1,-thick-1,i-1,thick+1,'1')
    }
    for(let j=width;j>=-width;j--){
      let col=j===-width?'7':j===width?edge:j<0?'5':j===0?'3':'2';
      stroke(3,j,length-2*Math.abs(j),j,col)
    }
    stroke(length-2*width,-width,length,0,'W');
    stroke(length-2*width,width,length,0,edge);
    if(width>1){
      stroke(6,0,length-6,0,edge);
      for(let i=8;i<length-9;i+=5){stroke(i,0,i+2,-1,'Q');band(i+2,1,'Q')}
    }
    for(let j=-1;j<=1;j+=2){
      let z=(width+3)*j;
      stroke(2,0,3,z,'M',1);stroke(2,z,5,z+j,'M',1);
      stroke(2,0,3,z,'O');stroke(3,z,5,z+j,'Q');band(5,z+j,'L')
    }
    gem(x+ax*3,y+ay*3,edge);oval(x,y,width+1,width+1,'0');
    oval(x,y,width,width,'4');rect(x-1,y-1,2,1,'6');
    if(pulse)shine(x+ax*(length-3),y+ay*(length-3))
  }
  function cloak(x,y,w,h,ph,base,shade,rim){
    // L'ourlet et les plis se déplacent plus que les attaches.
    for(let i=0;i<h;i++){
      let r=i/h,mid=round(x+sin(ph*.65-i*.26)*r*3),size=round(w*(.43+.58*r));
      for(let n=-size;n<=size;n++){
        const side=Math.abs(n/size),ripple=cos(side*14+sin(ph)*r);
        if(h-i<Math.abs(ripple*3)+side)continue;
        let c=side>.94?rim:ripple>.55?shade:ripple>-.53?base:'0';
        if(i>h-6&&i<h-4)c=shade;
        dot(mid+n,y+i,c)
      }
    }
  }
  function skull(hx,hy,stun,pulse){
    tile(hx-7,hy-8,[
      '.....66666.....',
      '...6iiiiiif6...',
      '..6iffffffff6..',
      '.6iiiffffffll5.',
      '.7fffiffflllo5.',
      '.6fffllflllll5.',
      '.6fflllllllll5.',
      '.5f0000l0000l4.',
      '.5f0000f0000o4.',
      '..of00fxf00fo..',
      '..5fffx0xffl5..',
      '...0ofloflo0...',
      '....fxfxlxl....',
      '....5lllll4....'
    ]);
    if(!stun){
      rect(hx-3,hy,2,1,pulse?'J':'E');rect(hx+3,hy,2,1,pulse?'J':'E');
      dot(hx-2,hy,'i');dot(hx+4,hy,'i')
    }
    tile(hx-7,hy-11,[
      '.....55555.....',
      '...66jOQO465...',
      '..7644ONN3346..',
      '.76432ONM22346.',
      '.65222ONM12235.',
      '765211ONM112346',
      '745444QON344456',
      '6OOO7OMNOOOONN5',
      '1M1212242221121',
      '12...........21'
    ])
  }
  function sentinel(ph,lift,rush,stun,gaze){
    let y=-12+round(sin(ph*2)+lift*2+stun*2),x=round(rush*3-lift);
    cloak(x-1,y-6,8,15,ph,'q','g','e');
    pair(sign=>{
      let fx=3+round(sin(ph)*1.5),fy=-1-round(Math.max(0,cos(ph)*sign*3));
      line(2,y+4,fx,fy,'1',1);line(2,y+4,fx,fy,'f');rect(fx-2,fy-3,5,4,'1');
      rect(fx-1,fy-3,3,2,'4');rect(fx-1,fy-3,2,1,'7');rect(fx-1,fy-1,4,1,'5')
    });
    tile(x-7,y-6,[
      '.667.11311.676.',
      '653321OOO123446',
      '5432ff0M0ff1235',
      '22M1ll0M0ll1M22',
      '12.101fQf101.21',
      '...1fl0f0fl1...',
      '...101fff101...',
      '...3MNNOONM3...',
      '...041QNO150...',
      '...43tggg134...',
      '..41tg0ggg124..',
      '..NNN1011NNNN..'
    ]);
    let ax=x+9+round(2*rush),ay=y+1-round(lift*5);
    line(x+6,y-3,ax,ay,'0',2);line(x+6,y-3,ax,ay,'6',1);
    skull(x+gaze,y-9+round(lift),stun,lift>.25);
    blade(ax,ay,-1.03-lift*.58+rush*1.15,18,1,lift>.25?'E':'O',lift>.6);
    let sx=x-9+round(lift*3),sy=y-4-round(2*lift);
    tile(sx-5,sy,[
      '....676....',
      '..66ONN66..',
      '.7N42222N6.',
      '7N321Q123N5',
      '6M211O112M5',
      '6M1QOQON1M5',
      '6M111O110M5',
      '5M111N110M4',
      '.5N21M12M4.',
      '.45N111M43.',
      '..35N1M43..',
      '...35N43...',
      '....343....'
    ])
  }
  function blackKnight(ph,lift,rush,stun,gaze){
    let y=-16+round(sin(ph*2)+lift*3+stun*2),x=round(rush*3-lift*2);
    cloak(x-4,y-8,20,24,ph,'R','r','s');
    // Pan de velours à liseré d'or rejeté derrière les épaulières.
    for(let i=0;i<17;i++){
      let m=x-4-i,w=round(4+sin(i*.28)*2),a=y-6+round(i*.74+sin(ph-i*.5)*2);
      rect(m,a,1,w+2,'R');rect(m,a,1,w-1,'r');dot(m,a,'s');
      dot(m,a+w,i%4===0?'N':'k')
    }
    pair(sign=>{
      let fx=5+round(sin(ph)*2),fy=-1-round(Math.max(0,cos(ph)*sign*4));
      line(3,y+2,fx,fy,'0',2);line(3,y+2,fx,fy-1,'3',1);
      rect(fx-3,fy-4,6,5,'1');rect(fx-2,fy-4,5,2,'3');
      rect(fx-1,fy-4,5,1,'5');rect(fx-2,fy-1,6,1,'4');dot(fx+2,fy-1,'O');
      line(5,y+5,9,y+8,'4',1);line(4,y+5,8,y+8,'O')
    });
    let a=x+12,b=y+1-round(lift*6);
    line(x+7,y-4,a,b,'1',3);line(x+7,y-4,a,b,'3',2);
    line(x-7,y-4,x-12,y+4,'1',3);line(x-8,y-4,x-12,y+4,'3',2);
    gem(x-12,y+5,'E');
    pair(sign=>{
      let X=x*sign;
      tile(X,y-8,[
        '.....r....7..',
        '...Rrr...62..',
        '..001445631..',
        '.0124465321..',
        '001134554432.',
        '1011112222334',
        '10N33111112NO',
        '010NN5444ONM.',
        '31000NNOOM0..',
        '2421001110...',
        '124321101....',
        '010OONON1....',
        'rr0012211....',
        'RrN1323441...',
        'RrN1132221...',
        'RrN00111MN...'
      ]);
    });
    gem(x,y,'E');gem(x,y+5,'J');
    let hy=y-14;
    pair(sign=>{
      let X=x*sign;
      tile(X,hy-8,[
        '............Q.',
        '...........QO.',
        '..........QOM.',
        '.........QON1.',
        '...6...QOONM..',
        '..63..QONNM1..',
        '.6312QONMM1...',
        '6211QONMM1....',
        '411MNNM11.....',
        '3211M11241....',
        '1234445556....'
      ]);
      line(X+6,hy-1,X+11,hy-9,'N',1);line(X+6,hy-2,X+12,hy-10,'O');
    });
    tile(x-8,hy-7,[
      '.......765.......',
      '.....64QN46......',
      '....653ON3356....',
      '...6422NM12235...',
      '..54211OM111245..',
      '.532110ON0011234.',
      '.421000ON0001124.',
      '1433334QO33333431',
      '.1OO543O3345NN11.',
      '.10r0000000r0011.',
      '..1000s0s000001..',
      '..1211000111211..',
      '...1214M412121...',
      '...1312O212321...',
      '....111M11111....',
      '.....0111110.....'
    ]);
    if(!stun)pair(sign=>{
      line(x*sign+2,hy+3,x*sign+5,hy+2,'E',1);
      line(x*sign+2,hy+3,x*sign+5,hy+2,lift?'L':'F')
    });
    blade(a,b,-1.17-lift*.39+rush*1.21,24,2,'E',lift>.5)
  }
  function vampire(ph,lift,rush,stun,gaze){
    let h=-17+round(sin(ph)*2-lift*2+rush*3),flap=sin(ph)*8-lift*4+rush*7;
    // Membrane tendue entre les doigts et les flancs.
    pair(sign=>{
      for(let x=3;x<=18;x++){
        let r=(x-3)/15,y=h-2-round(sin(r*2.7)*6)+round(flap*r);
        let edge=4-Math.abs((x%7)-3.5);
        let size=round((11-edge*1.9)*(1-r*.5));
        if(x>15)size=round((19-x)*1.5);
        rect(x,y,1,size+1,'R');rect(x,y+1,1,Math.max(1,size-2),x>10?'c':'r');
        dot(x,y,'5');dot(x,y+1,'2');dot(x,y+2,r<.4?'u':'0');
        if(x%7===0)rect(x,y+2,1,size-1,'1')
      }
      let finger=h-8+round(flap*.6);
      line(11,finger+1,12,finger-3,'6');dot(12,finger-3,'i');
      line(2,h+6,3,h+9,'3');dot(4,h+10,'5');
      tile(1,h-10,[
        '.....5.',
        '....65.',
        '...5r3.',
        '..5rc3.',
        '.3rFr3.',
        '12Rr12.',
        '22211..'
      ])
    });
    let x=gaze;
    tile(x-6,h-5,[
      '...3232323...',
      '..433232234..',
      '.43222111234.',
      '.22111111112.',
      '2210000000122',
      '2200000000022',
      '.1000rw00001.',
      '..201rrr102..',
      '..11irEri11..',
      '...1iRrRi1...',
      '....31213....',
      '....43334....',
      '.....111.....'
    ]);
    if(!stun){
      rect(x-4,h-1,3,2,'E');rect(x+2,h-1,3,2,'E');
      dot(x-2,h,'K');dot(x+4,h,'K')
    }
    if(lift>.2){
      oval(x,h+6,2+round(lift),2+round(lift),'r');oval(x,h+6,2,2,'E');shine(x,h+6,'K')
    }
  }
  function cultist(ph,lift,rush,stun,gaze){
    const y=-18+round(sin(ph)*2-lift*3+stun*2),x=round(sin(ph)*1.3);
    for(let i=0;i<15;i++){
      let m=x+round(sin(ph-i*.43)*i*.25),r=8-round(i*.4);
      rect(m-r+1,y+i,r*2-1,1,'Z');
      rect(m-r+2,y+i,r,1,'Y');dot(m-r+1,y+i,'U');
      if(i>7){
        dot(m-r+2,y+i,'A');dot(m+r,y+i,'a');
        dot(m-6-round(sin(i+ph)),y+i,'t')
      }
    }
    pair(sign=>{
      let X=x*sign;
      tile(X,y-4,[
        '...731.....',
        '..YWI5511..',
        '.YPSU432Z..',
        '.2225NPZY..',
        '1Z111QNYZ1.',
        'PY011YNO2Z.',
        '1XZ01YPON1.',
        '1UY101YXP11',
        '.1PZ10YYZ21',
        '..1U211X1.2',
        '...Y1YP1..1',
        '...Y2P1....',
        '...1Y1.....'
      ])
    });
    let h=y-4;
    tile(x-8,h-12,[
      '..........5......',
      '........67Y......',
      '.......6UY2......',
      '......6UPYY2.....',
      '.....6UYZYZ22....',
      '....SUYZZZZYY2...',
      '...SYZZZ122ZZY2..',
      '..6YZZ15O511YZY2.',
      '.6PZ11QN1NO111P4.',
      '.UP11QN000NO11Y4.',
      '5Y21ON00000NO11Y4',
      '321ON0000000NO1Y3',
      '21ON000000000NO12',
      '1ON00000000000NO1',
      '1NN11100000111NN1',
      '1NZZZZ11111ZZZZN1',
      '.2YZNNZZZZZNNZY2.',
      '..1YYZNNONNZZY1..'
    ]);
    if(!stun)pair(sign=>{
      let a=x*sign;
      line(a+1,h,a+3,h-1,'e',1);line(a+1,h,a+3,h-1,'y');
    });
    gem(x,y+2,'a');
    let sx=x+10,sy=y+1-round(lift*3);
    line(sx,sy-9,sx,sy+11,'1',1);line(sx,sy-8,sx,sy+11,'N');line(sx-1,sy-8,sx-1,sy+10,'O');
    rect(sx-2,sy-1,5,3,'g');rect(sx-2,sy-1,4,1,'a');
    for(let d of [-1,1]){
      line(sx,sy-6,sx+4*d,sy-10,'M',1);
      line(sx+4*d,sy-10,sx+3*d,sy-14,'N');
      line(sx,sy-7,sx+4*d,sy-10,'Q')
    }
    let top=sy-11;
    oval(sx,top,2,3,'t');oval(sx,top,1,2,'a');
    line(sx,top-2,sx+round(cos(ph)*2),top-4,'e');dot(sx-1,top,'W');
    if(lift>.25){shine(sx,top,'W');shine(sx+3,top-4,'a')}
    const j=y+2-round(lift*4);
    line(x-7,y+2,x-11,j,'t',1);
    line(x-11,j,x-13,j-3,'a');dot(x-11,j-2,'y');dot(x-8,j,'W');
    if(lift>.5){oval(x-11,j-4,3,3,'t');oval(x-11,j-4,2,2,'a');shine(x-11,j-4,'W')}
  }
  const orders=[
    {ink:'1',base:'2',fold:'3',rim:'6',gold:'N',gilt:'Q',fire:'J',light:'L',shade:'G'},
    {ink:'Z',base:'Y',fold:'P',rim:'U',gold:'5',gilt:'7',fire:'I',light:'T',shade:'U'},
    {ink:'z',base:'R',fold:'r',rim:'s',gold:'N',gilt:'K',fire:'E',light:'Q',shade:'c'}
  ];
  function cathedralWing(y,ph,lift,rush,sector,p){
    const shift=round(sin(ph-.7)*3-lift*6+rush*7);
    pair(sign=>{
      const peak=30+(sector===2?3:0);
      // Larges pennes superposées, nervures de métal et serres au sommet.
      for(let j=5;j>=0;j--){
        let x1=15+j*2,y1=y+3-j*3+round(shift*j*.12);
        let x2=20+j*6,y2=y+18-j*5+shift;
        for(let i=0;i<18;i++){
          let r=i/17,x=round(x1+(x2-x1)*r+sin(r*Math.PI)*4),
            yy=round(y1+(y2-y1)*r-sin(r*Math.PI)*3),radius=round(4*(1-r));
          oval(x,yy,radius+1,radius+1,'0');oval(x,yy,radius,radius,p.ink);
          dot(x+radius,yy,p.fold);dot(x+radius,yy+1,p.base)
        }
        line(x1+2,y1-1,x2-3,y2-3,p.fold);
        line(x1+2,y1-2,x2-4,y2-4,p.base);
        if(j%2===0)line(x2-5,y2-5,x2-2,y2-2,p.rim);
        line(x2-3,y2-3,x2,y2,p.rim);
        if(sector===2)dot(x2+1,y2+1,'E');
        if(sector===0)dot(x2,y2,'Q');
        if(sector===1)dot(x2,y2,'S')
      }
      for(let x=10;x<=peak;x++){
        let r=(x-10)/(peak-10),a=y-round(9+15*r+shift*-r*.65);
        let w=round(14-8*r);
        rect(x,a,1,w+1,p.base);rect(x,a,1,3,p.fold);
        if(x%4===0)rect(x,a+5,1,w-4,p.ink);
        dot(x,a,p.rim)
      }
      let high=y-24+round(shift*.65);
      line(11,y-8,peak,high,'1',2);
      line(11,y-8,peak,high,'3',1);line(11,y-10,peak,high-1,p.rim);
      line(peak,high,45,y-15+shift,'1',2);
      line(peak,high,45,y-15+shift,p.fold,1);
      line(peak,high-1,45,y-16+shift,p.rim);
      line(peak-2,high+3,peak+1,high-6,p.gold,1);
      line(peak-3,high+2,peak+1,high-7,p.gilt);
      line(peak+1,high-7,peak+3,high-8,p.gilt);
      gem(peak,high,p.fire);
      if(sector===1){
        // Halo ajouré derrière la mitre.
        for(let a=-1.52;a<1.53;a+=.032){
          dot(cos(a)*20,y-12+sin(a)*20,'U');
          dot(cos(a)*22,y-12+sin(a)*22,'5');
          if(Math.round(a*13)%5===0)dot(cos(a)*23,y-12+sin(a)*23,'T')
        }
        shine(20,y-12,'W')
      }
      if(sector===2){
        line(24,high+12,41,high+18,'s');
        line(22,high+15,35,high+21,'r')
      }
    })
  }
  function deathMask(x,y,ph,sector,p,phase,stun,lift){
    // Masques des trois gardiens, autour d'un même regard incandescent.
    pair(sign=>{
      let X=sign*x;
      tile(X,y-11,[
        '....65431....',
        '..66433451...',
        '.6421212451..',
        '542110012351.',
        '4311000112331',
        '3210000011221',
        '1211111111111',
        '1MN2333223431',
        '11MNNNNOON321',
        '0111111111411',
        '0000000001211',
        '0000000001211',
        '1100000011231',
        '1211000112251',
        '1232111123341',
        '1133211112431',
        '110133121353.',
        '10111223342..',
        '3010101121...',
        '40101111.....',
        '310011.......'
      ]);
      line(X+10,y-4,X+13,y-12,p.gold);
      line(X+10,y-5,X+12,y-11,p.gilt);
      line(X+2,y-2,X+8,y-4,p.gold);line(X+2,y-3,X+8,y-5,p.gilt);
      if(!stun){
        line(X+2,y+1,X+7,y-1,p.shade,1);
        line(X+2,y,X+7,y-1,p.fire);
        line(X+3,y+1,X+5,y,p.light);
        if(phase===2||lift>.6){
          line(X+2,y+1,X+7,y-1,p.fire,1);line(X+2,y,X+7,y-1,'W');
          for(let j=0;j<7;j++){
            let dy=round(sin(ph-j*.6)*1.5);
            dot(X+8+j,y-1+dy-j*.54,p.fire);dot(X+8+j,y+dy-j*.54,p.shade)
          }
          dot(X+12,y-5,p.light);dot(X+15,y-4,p.fire)
        }
      }
      if(sector===0){
        // Bassinet à cornes d'ivoire du Veilleur.
        tile(X+9,y-20,[
          '.......Q..',
          '.......7Q.',
          '.......7QO',
          '.......QON',
          '......QQON',
          '......QONM',
          '.....QONN1',
          '....QOONM1',
          '...QOONM1.',
          '..QOONM1..',
          '.QOONM1...',
          '1ONMM1....',
          'MM111.....'
        ]);
        line(X+2,y+3,X+6,y+2,'4');line(X+1,y+5,X+4,y+4,'5');
        line(X+2,y+7,X+3,y+7,'3')
      }
      if(sector===1){
        // Face d'os, étole et haute mitre traversée d'une croix.
        line(X+3,y+3,X+7,y+2,'6');line(X+2,y+4,X+6,y+3,'5');
        for(let i=0;i<3;i++)rect(X+1+i*2,y+5,1,3-i,'7');
        for(let j=0;j<=16;j++){
          let w=round((j<11?j:11)*.85);
          rect(X,y-22+j,w+1,1,j<10?'Y':'V');dot(X+w,y-22+j,'7');
          dot(X+w-1,y-22+j,j<10?'U':'4');
          if(j===15)rect(X,y-22+j,w+1,1,'6')
        }
        line(X,y-21,X,y-8,'7');line(X,y-15,X+4,y-15,'7');
        gem(X+8,y-7,'I');
        line(X+10,y-6,X+10,y+5,'U');line(X+11,y-6,X+11,y+8,'6')
      }
      if(sector===2){
        // Diadème d'épines du Roi des Cendres.
        for(let j=0;j<4;j++){
          let start=X+j*3,h=y-22+(j%2?7:2),end=start+j*2;
          line(start,y-7,end,h,'G',1);line(start-1,y-8,end,h,'K');
          dot(end,h-1,'L')
        }
        line(X,y-8,X+10,y-12,'G',2);line(X,y-9,X+10,y-13,'O');
        line(X,y-6,X+10,y-10,'K');gem(X+6,y-11,'E');
        line(X+1,y+7,X+4,y+4,'r');line(X+1,y+4,X+6,y+2,'s')
      }
    });
    if(sector===0){
      line(x,y-17,x,y-4,'N',1);line(x-1,y-17,x-1,y-4,'Q');
      line(x-4,y-13,x+4,y-13,'O');shine(x,y-17,'Q')
    }
    line(x,y-7,x,y+1,p.gold);gem(x,y-6,p.fire);
    if(phase===2){
      line(x,y+3,x,y+7,p.fire);
      shine(x,y-6,p.light)
    }
  }
  function lord(ph,lift,rush,stun,gaze,phase,sector){
    const p=orders[sector],bob=round(sin(ph)*1.4+stun*5+lift*2-rush*2),
      x=round(rush*3-lift*2),y=-29+bob;
    cathedralWing(y,ph,lift,rush,sector,p);
    cloak(x,y-3,26,30,ph,p.ink,p.fold,p.rim);
    pair(sign=>{
      let step=sin(ph)*sign,fx=10+round(step*3),fy=-1-round(Math.max(0,cos(ph)*sign)*3);
      if(sector===1){
        // L'évêque flotte, son étole frôle le sol.
        let X=x*sign;
        for(let i=0;i<24;i++){
          let w=10+round(i*.3+sin(ph-i*.25)*sign*1.6);
          rect(X,y+5+i,w,1,i%10===5?'Z':'1');
          rect(X+w-4,y+5+i,4,1,'Y');dot(X+w,y+5+i,'U');dot(X+w-5,y+5+i,'5');
          if(i>18)dot(X+w-3,y+5+i,'7')
        }
      } else {
        line(6,y+9,fx,fy-3,'0',5);line(6,y+9,fx,fy-3,'2',3);
        rect(fx-4,fy-6,9,7,'1');rect(fx-3,fy-5,6,3,'3');
        rect(fx-4,fy-6,8,2,'4');rect(fx-4,fy-6,4,1,'6');
        line(fx-2,fy-1,fx+5,fy-1,'4');line(fx+2,fy-1,fx+4,fy-3,'6');
        line(fx+2,fy-3,fx+3,fy-10,'5');
        line(fx-3,fy-10,fx+3,fy-6,p.gold);line(fx-3,fy-11,fx+3,fy-7,p.gilt)
      }
    });
    let bx=x+22,by=y+10-round(lift*8)+round(rush*2);
    pair(sign=>{
      let X=x*sign;
      line(X+12,y+1,X+21,sign===1?by:y+11,'0',5);line(X+12,y+1,X+21,sign===1?by:y+11,'3',4);
      line(X+15,y+2,X+21,sign===1?by:y+11,'1',2);
      line(X+16,y+1,X+23,sign===1?by:y+10,'5');
      tile(X,y-3,[
        '1221111344321...',
        '1311112334311...',
        '1321001132111...',
        '1421100111111...',
        '1321110011122...',
        '1122210001234...',
        '1014321111241...',
        '1001243224431...',
        '2100011223111...',
        '2310000000111...',
        '2122100001121...',
        '1101233333211...',
        '1000111111111...',
        '11000011111111..',
        '111121101234431.',
        '121131110013421.',
        '0111322111111432',
        '0011411110001111'
      ]);
      for(let j=0;j<3;j++){
        line(X+2,y+4+j*3,X+10,y+j*3,'3');
        dot(X+9,y+j*3+1,'5')
      }
      line(X+1,y+10,X+11,y+8,p.gold);line(X+1,y+9,X+11,y+7,p.gilt);
      line(X+4,y+15,X+12,y+13,p.gold);line(X+10,y+14,X+16,y+16,p.gilt);
      for(let i=0;i<18;i++){
        let a=y-5-round(sin(i*.23)*5),w=X+i+8;
        rect(w,a,1,9,'1');rect(w,a,1,5,p.base);
        dot(w,a+2,p.fold);dot(w,a+1,p.rim);dot(w,a,'6');
        dot(w,a+5,p.gold);dot(w,a+6,p.gilt)
      }
      line(X+17,y-8,X+20,y-16,'M',1);
      line(X+16,y-8,X+20,y-16,p.gilt);
      line(X+21,y-6,X+26,y-11,'3',1);line(X+21,y-7,X+26,y-12,'6');
      gem(X+17,y-5,p.fire);
      for(let j=0;j<3;j++){
        let a=X+17+j*3;
        line(a,y+3,a-2,y+5,'4');dot(a,y+3,'7')
      }
    });
    for(let i=0;i<14;i++){
      let m=x+round(sin(ph-i*.31)*i*.12),w=i<11?4:14-i;
      rect(m-w,y+11+i,w*2+1,1,p.base);dot(m-w,y+11+i,p.gold);
      dot(m+w,y+11+i,p.gold);dot(m,y+11+i,i<10?p.fold:p.gilt)
    }
    rect(x-2,y+17,5,1,p.gilt);
    gem(x,y+10,p.fire);gem(x,y+2,p.fire);
    deathMask(x+gaze,y-13,ph,sector,p,phase,stun,lift);
    // Poing gauche et bras armé, articulés selon le télégraphe.
    oval(x-21,y+11,5,4,'0');oval(x-21,y+10,4,3,'3');
    for(let i=0;i<4;i++){rect(x-25+2*i,y+9,1,4,'4');dot(x-25+2*i,y+9,'7')}
    if(sector===1){
      let z=x-23,h=y+3-round(lift*7);
      oval(z,h,6,6,'V');oval(z,h,5,5,'P');oval(z,h-1,4,4,'U');
      oval(z-1,h-2,2,2,'I');shine(z-1,h-2,'W');shine(z+4,h-4,'S')
    }
    blade(bx,by,-1.03-lift*.47+rush*.98,35,3,p.fire,lift>.55||phase===2);
    if(phase===2||lift>.5){
      for(let i=0;i<5;i++){
        let a=ph+TAU*i/5,X=round(x+cos(a)*25),Y=y-14+round(sin(a)*15);
        dot(X,Y,p.light);dot(X+1,Y-1,p.fire)
      }
    }
  }
  // Le Colosse. Deux hauts fourneaux montés dans son dos alimentent la
  // chambre circulaire du plastron, dont les volets s'ouvrent en phase 2.
  const chimney=[
    '7h6hhh6h5',
    '633222314',
    '6NOMMMNO4',
    '.4532224.',
    '.4532124.',
    '.4532124.',
    '.3432113.',
    '.3432113.',
    'hONMMMMN5',
    'h43211124',
    'j6hhhhhm3',
    'mGdGdGdGM',
    'mGdGdGdGM',
    'mGdGdGdGM',
    '344443333',
    'nhhmmbbbb',
    '213322112',
    '535421115',
    '535321115',
    '535321115'
  ];
  function flue(x,y,ph,hot,stun){
    tile(x-4,y,chimney);
    if(stun)return;
    for(let i=-1;i<=1;i++)rect(x+i*2,y+11,1,3,hot?'J':'k');
    for(let j=0;j<3;j++){
      const length=(hot?8:4)+round(2*sin(ph*2+j)+cos(ph+j*3));
      for(let i=0;i<length;i++){
        const w=i/length,m=x-2+2*j+round(sin(ph-i*.7)*w*1.6+i*.25);
        rect(m-1,y-1-i,3,1,w>.8?'s':'k');dot(m,y-1-i,w>.55?'J':'K');
        if(w<.18)dot(m,y-1-i,'L')
      }
    }
    for(let k=0;k<4;k++){
      const t=(ph/TAU+k*.25)%1;
      dot(x-3+k*2+round(sin(ph+k*4)*2+5*t),y-6-t*(hot?12:7),t>.8?'s':'J')
    }
    line(x-3,y,x+3,y,'J')
  }
  const pauldron=[
    '...........QN..',
    '..........O4N..',
    '.........ON1M..',
    '...77666ONM145.',
    '..6765hh6hj6665',
    '.76hmmmmmhhh5m3',
    '65mmm3333333221',
    '3b3OO3b333bOO13',
    '4b3312b2b223113',
    '2nn1nnn1nnn1nn2',
    '6ONMMNMMMMMNNO5',
    '2b3bbnnb11nnmb3',
    '133322211112321',
    '.5655hhmmhh654.',
    '..22221111121..',
    '...OOMMMMMNN...',
    '.....11111.....'
  ];
  const glove=[
    '...66hhhhhh65...',
    '..6hmmm3333335..',
    '..343222211112..',
    '.OQONNMMMMMNONM.',
    '.M322111111122M.',
    '6742464246424654',
    '5h32hh32hh32hmm2',
    '3m21mm21mm21mmb1',
    '1b11bb11bb11bnn1',
    '3111111111111122',
    '6554hh34hh345662',
    '442bmm22mm22mm32',
    '1321bn11bn11n221',
    '.11111111111111.'
  ];
  function chain(x,y,ph,hot,extension){
    // Maillons vus de face et de profil. La tension en dessine la courbe
    // pendant que les poings remontent, avant la détente de l'impact.
    let m=x,n=y;
    for(let i=1;i<=7;i++){
      const f=i/7;
      const fall=y+f*(18+10*extension),slack=Math.max(0,fall-2);
      const X=round(x+cos(ph+i*.35)*2+sin(f*Math.PI)*(5+extension*6)+extension*f*4+slack);
      const Y=round(fall-slack+sin(f*3-ph)*1.5);
      line(m,n,X,Y,'0',1);line(m,n,X,Y,hot?'k':'4');
      if(i&1){
        rect(X-2,Y-2,5,5,'1');rect(X-1,Y-2,3,5,hot?'k':'5');
        rect(X-2,Y-1,5,3,hot?'J':'N');rect(X-1,Y-1,3,3,'0');
        dot(X-1,Y-2,hot?'L':'7');dot(X+1,Y+2,hot?'Q':'O')
      }
      m=X;n=Y
    }
  }
  const greave=[
    '..6hhhmhh65..',
    '.675m33335h5.',
    '.54bONONMb43.',
    '..422111223..',
    '..3ONOMMMN3..',
    '..353221123..',
    '.64321111125.',
    '.75545455452.',
    '6hhmmmbbbmm32',
    '3mm3222222231',
    '1NNMMNNMMMMN1',
    '1221122112211',
    '0100010000100'
  ];
  function furnace(x,y,ph,hot,stun,lift,phase){
    // Le moyeu noir éclipse le cœur pendant la première phase.
    oval(x,y,14,14,'0');oval(x,y,13,13,'3');
    for(let j=0;j<12;j++){
      const a=ph*.25+j*Math.PI/6,dx=cos(a),dy=sin(a);
      const px=round(x+dx*13),py=round(y+dy*13);
      line(px-dy,py+dx,px+dy,py-dx,'1',1);
      line(px-dy,py+dx,px+dy,py-dx,'N');
      dot(px-1,py-1,'Q')
    }
    oval(x,y,12,12,'5');oval(x,y,11,11,'1');oval(x,y,10,10,'M');oval(x,y,9,9,'0');
    for(let j=0;j<8;j++){
      let a=j*TAU/8,px=round(x+cos(a)*11),py=round(y+sin(a)*11);
      dot(px,py,'O');dot(px,py-1,'Q')
    }
    if(stun){oval(x,y,8,8,'d');oval(x,y,7,7,'1');return}
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
      let dist=i*i+j*j;
      if(dist>82)continue;
      const flicker=sin(ph*2+i*.71+sin(j*.8+ph))*1.4+sin(i+j+ph);
      const t=Math.sqrt(dist)+flicker*.72-lift*2-(hot?1:0);
      dot(x+i,y+j,t<4?'L':t<5?'K':t<6.2?'J':t<7.7?'k':t<9?'s':'G')
    }
    const r=phase===2?3:6;
    oval(x,y-1,r,r,hot?'J':'G');oval(x,y-2,r-1,r-1,'1');
    if(hot)shine(x,y+3,'W');
    if(phase===1){
      for(let sign of [-1,1]){
        let px=x+sign*7;
        line(px,y-6,px,y+6,'1');dot(px,y+5,'J')
      }
    }
  }
  function colossus(ph,lift,rush,stun,gaze,phase,kind){
    const hot=phase===2||lift>=.5||rush>0;
    const chains=kind==='chains',sweep=kind==='sweep',bells=kind==='bells';
    const bob=round(sin(ph*2)*1.3+stun*5-lift*2+rush*3);
    const x=round(rush*3-lift*2),y=-30+bob;
    const sway=round(sin(ph)*2);
    pair(side=>{
      const X=x*side;
      const fx=10+side*sway,fy=-round(Math.max(0,cos(ph)*side)*(stun?0:4));
      // Membres porteurs articulés et rivets de cuivre.
      line(X+6,y+5,fx,fy-7,'0',6);line(X+6,y+5,fx,fy-7,'3',4);
      line(X+7,y+6,fx+3,fy-8,'5');line(X+3,y+8,fx-3,fy-9,'N');
      for(let i=0;i<3;i++)line(X+7+i,y+9+i*2,X+14+i,y+7+i*2,'1',1);
      tile(fx-6,fy-12,greave);
      flue(X+16,y-29,ph+side*.6,hot,stun);
      // Arcs de renfort et clous qui relient la boîte à feu aux tuyères.
      line(X+8,y-7,X+13,y-22,'1',3);line(X+8,y-7,X+13,y-22,'N',1);
      line(X+10,y-9,X+15,y-22,'Q');
      rect(X,y-12,16,26,'1');rect(X+10,y-9,6,16,'3');
      line(X+15,y-4,X+15,y+9,'N');line(X+14,y-5,X+14,y+3,'2');
      for(let j=0;j<3;j++)line(X+13,y+8+j*3,X+7,y+11+j*3,j===2?'N':'3');
      const raised=chains?29:bells?14:sweep?(side===1?10:4):side===1?28:0;
      const fist=X+30+round(lift*(chains?4:bells?9:3)+rush*(sweep?10:-4)+side*sway);
      const floor=round(-14+stun*5+cos(ph)*side*2);
      const impact=bells?-22:sweep?-24:-6;
      const arm=round(floor-raised*lift+(impact-floor)*rush);
      line(X+18,y-5,fist,arm,'0',6);line(X+18,y-5,fist,arm,'3',4);
      line(X+14,y-6,fist-3,arm,'5',1);line(X+14,y-6,fist-3,arm,'7');
      line(X+19,y-5,fist+3,arm,'M',1);line(X+19,y-5,fist+3,arm,'O');
      tile(X+12,y-17-round(lift*5),pauldron);
      if(!stun){
        for(let i=0;i<3;i++)rect(X+15+i*4,y-8-round(lift*5),2,1,hot?'J':'G');
      }
      if(chains&&(lift||rush))chain(fist+6,arm-3,ph,hot,lift);
      else chain(X+24,y-6,ph,false,0);
      tile(fist-8,arm-8,glove);
      line(fist-6,arm-5,fist+6,arm-5,stun?'3':hot?'J':'G');
      if(hot&&!stun){
        for(let i=0;i<3;i++)rect(fist-5+i*4,arm-2,1,4,'k');
        line(fist-5,arm+1,fist+4,arm+1,'J');
        dot(fist-5,arm+1,'L')
      }
    });
    furnace(x,y+3,ph,hot,stun,lift,phase);
    // La visière s'enfonce entre les épaules lorsque la machine cale.
    const hx=x+gaze,hy=y-14+stun*3;
    pair(side=>{
      let X=hx*side;
      tile(X,hy-13,[
        'N..........',
        'ON...7.....',
        'OOON76...6.',
        'OQOOONM.65.',
        '5655h6NONM.',
        '64554333NM.',
        'N331112314.',
        'O411122311.',
        'N221334425.',
        'QOOONMOMMN.',
        'ON11111111.',
        'N100000013.',
        'N100000013.',
        'M100011124.',
        'M111123431.',
        '111123321..',
        '32323441...',
        '5252441....',
        '323231.....',
        '11111......'
      ]);
      if(!stun){
        line(X+2,hy,X+7,hy-2,'s',1);line(X+2,hy,X+7,hy-2,'J');
        line(X+3,hy,X+5,hy-1,hot?'W':'L');
        for(let j=0;j<2;j++)rect(X+j*2+1,hy+3,1,3-j,hot?'J':'G')
      }
    });
    gem(hx,hy-6,stun?'3':hot?'J':'k')
  }
  // La Tisseuse d’astres. Les aiguilles de son astrolabe tournent derrière
  // son voile. Les deux croissants s’écartent à l’ouverture du second ciel.
  function weaver(ph,lift,rush,stun,gaze,phase,kind){
    const risen=phase===2,flare=risen||lift>=.75||rush>.5;
    const ring=kind==='orbit',rays=kind==='starfall';
    const y=-35+round(2*sin(ph)+stun*5-lift*4+rush*3),hx=gaze+round(rush*2);
    const gold=stun?'5':flare?'K':'J',glint=stun?'6':flare?'W':'L';
    const core=risen?'J':'U',light=risen?'L':'I';
    function star(x,Y,size){
      x=round(x);Y=round(Y);
      line(x-size,Y,x+size,Y,gold);
      line(x,Y-size-1,x,Y+size+1,gold);
      if(size>=3){
        line(x-1,Y-1,x+1,Y+1,light);
        line(x-1,Y+1,x+1,Y-1,light);
        shine(x,Y,glint)
      }
      dot(x,Y,'W')
    }
    const cy=y-5,rx=(risen?39:34)+round(lift*3+rush*5-stun*7);
    // Filigrane elliptique, index gradués et pierres en mouvement.
    for(let i=0;i<176;i++){
      const a=i/176*TAU;
      const X=rx*cos(a),Y=cy+28*sin(a);
      dot(X,Y,stun?'4':i%22===0?'L':'N');
      if(i%4===0)dot(X*.94,cy+26*sin(a),gold);
      if(i%22===0)line(X*.9,cy+25*sin(a),X*1.08,cy+30*sin(a),gold)
    }
    pair(side=>{
      // Chaque flanc porte un arc lunaire aux pointes effilées.
      const offset=round((risen?5:1)+lift*3+rush*6-stun*6);
      for(let j=-27;j<=25;j++){
        const w=Math.sqrt(1-(j/28)**2),X=round(13+18*w)+offset;
        const Y=cy+j;
        const span=round((risen?6:5)*w*w);
        for(let i=0;i<=span;i++)
          dot(X-i,Y,i===0?glint:i===1?gold:i===span?'G':i===span-1?'H':j<0?'O':'J');
        if(span>=4&&j%6===0)dot(X-3,Y,'G')
      }
      if(risen&&!stun){
        // Les éclats extérieurs se déploient comme des plumes d’horloge.
        for(let j=0;j<3;j++){
          const bx=offset+27-j*2,by=cy-7-j*6;
          const tx=bx+13-j+round(sin(ph+j)*1.5),ty=by-8-j*2;
          for(let k=0;k<=14;k++){
            const t=k/14,x=bx+t*(tx-bx),Y=by+t*(ty-by)+sin(t*Math.PI)*3;
            line(x,Y-1,x,Y+round((1-t)*5),'V');
            dot(x,Y-1,'K');dot(x,Y,'H');if(k<11)dot(x,Y+2,'U')
          }
          dot(tx,ty-1,'W')
        }
      }
      const ax=offset+29,ay=cy+1;
      oval(ax,ay,4,5,'G');oval(ax,ay,3,4,gold);
      oval(ax,ay,2,3,'v');gem(ax,ay,core);
      // Pendeloques lestées d’une étoile.
      let q=ax+round(sin(ph+side)*2),h=ay+19+round(cos(ph+side)*2-lift*4);
      line(ax,ay+6,q,h,'N');
      gem(q,h-3,light);star(q,h+2,2)
    });
    if(!stun){
      const tilt=.38*sin(ph),radius=rx+6;
      for(let i=0;i<132;i++){
        const a=i*TAU/132,X=radius*cos(a),Y=cy+13*sin(a)+X*tilt;
        if(i%3!==0)dot(X,Y,flare?'S':'X')
      }
      // Avance d’un cran par boucle de huit images.
      for(let j=0;j<6;j++){
        const a=(j+ph/TAU)*TAU/6,X=radius*cos(a),Y=cy+13*sin(a)+X*tilt;
        star(X,Y,risen?3:2)
      }
    }
    // Doublure du manteau et mèches en suspension.
    pair(side=>{
      const width=(risen?29:25)+round(lift*7+sin(ph+side)*2);
      let prev,px,py;
      for(let i=0;i<width;i++){
        const u=i/width,edge=round(y+24-7*u*u+sin(ph-u*5+side)*2);
        const top=y-4+round(19*u*u-sin(u*Math.PI)*lift*8),h=edge-top;
        if(h<=0)continue;
        const fold=cos(u*17+side*.4+sin(ph)*.3);
        rect(i,top,1,h,fold>.7?'P':fold>.1?'V':fold>-.5?'Z':'1');
        if(h>4)dot(i,edge-3,'N');
        if(i>7&&h>5){
          dot(i,top,'X');dot(i,top+1,'P');
          if(i%5===3)dot(i,edge-6,'S')
        }
        if(prev!==undefined)line(i-1,prev,i,edge,gold);
        dot(i,edge+1,'G');prev=edge;
        if(i>10&&h>8&&i%5===1){
          const Y=edge-7-(i%3)*2;
          if(px)line(px,py,i,Y,'U');
          dot(i,Y,'Q');dot(i,Y-1,'I');px=i;py=Y
        }
      }
      for(let j=0;j<30;j++){
        const m=round(9+hx*side+sin(j*.35)*2+j*.24+sin(ph-j*.22+side)*j*.17);
        const w=j<12?4:round((30-j)*.26),Y=y-20+j;
        rect(m-w,Y,w*2+1,1,'Y');rect(m,Y,w,1,risen?'U':'X');
        if(w>2){
          dot(m+w-1,Y,risen?'I':'S');
          dot(m-1,Y,'P');
          dot(m+1,Y,j>12?'U':'S')
        }
        if(j<22)dot(m-w+1,Y,'P')
      }
    });
    // Les plis du jupon suivent le flottement du buste avec un retard.
    for(let j=0;j<25;j++){
      const t=j/24,sw=round(2*sin(ph-j*.24)*t);
      const width=round(5+11*t*t+2*t),Y=y+5+j;
      for(let i=-width;i<=width;i++){
        const d=Math.abs(i)/width,f=d*4;
        const row=Y-round(4*d*d*t+2*t*sin(f*Math.PI));
        const silk=sin(f*Math.PI+.4);
        const tone=silk>.78?(risen?'U':'P'):silk>0?(risen?'P':'V'):silk>-.55?'Z':'1';
        const k=sw+i;
        rect(k,row,1,2,j===24?'G':j===23?gold:j===21?'N':tone);
        if(d>.94)dot(k,row,'O');
        if(j<21&&j>7&&Math.abs(i)===round(width*.54))dot(k,row,risen?'J':'X')
      }
    }
    pair(side=>{
      // Le poignet se lève pour saisir un fil, puis le tend à l’impact.
      const rise=ring?6:rays?20:side>0?17:10;
      const px=round(22+side*cos(ph)*2+(ring?9:3)*lift+9*rush-stun*6);
      const py=y+round(1+sin(ph+side)*2-lift*rise+rush*(rays?4:-6)+stun*9);
      const elbow=round((px+8)/2),ey=round((py+y)/2)+6;
      line(7,y-3,elbow,ey,'1',4);line(elbow,ey,px-2,py+1,'1',3);
      line(7,y-3,elbow,ey,'V',3);line(elbow,ey,px-2,py+1,'P',2);
      line(elbow,ey-2,px-2,py-1,'X');
      line(9,y-2,elbow,ey-1,'P');
      line(9,y+1,elbow,ey+2,'Y');
      line(elbow,ey+2,px-3,py+3,'N');
      for(let j=0;j<16;j++){
        const t=j/15,X=round(elbow+5+t*4+sin(ph-j*.2+side)*t*2),Y=ey+j-2,w=round(7*(1-t));
        rect(X-w,Y,w+1,1,'Z');dot(X-w,Y,'P');
        if(w>1)dot(X-1,Y,'X');
        dot(X,Y,j===15?'K':'N')
      }
      line(px-3,py-1,px-1,py+3,'G',1);line(px-3,py-1,px-1,py+3,gold);
      line(px-1,py,px+3,py-1,'d',1);
      rect(px,py-1,4,2,'l');rect(px+3,py-2,2,2,'f');dot(px+5,py-3,'i');
      line(px,py,px-1,py-3,'f');dot(px+1,py-1,'i');
      if(!stun){
        const X=px+2,Y=py-7-round(sin(ph+side)),r=round(2+(risen?1:0)+lift*2);
        if(lift||rush){
          if(ring){
            for(let i=0;i<30;i++)dot(X+cos(i*TAU/30)*(r+2),Y+sin(i*TAU/30)*(r+2),gold)
          }else{
            oval(X,Y,r+1,r+1,'V');oval(X,Y,r,r,'P');oval(X,Y,r-1,r-1,core)
          }
        }
        star(X,Y,r)
      }
      tile(0,y-7,[
        'ZZZVPPZ....O..',
        'VVXPPVXNNNQO..',
        '0VVPVONXPOQO..',
        'O0ZZOHVVVVNMN.',
        'JONNMPZZZVMVO.',
        'JHVPPV1...O..N',
        'Z1ZZVV1......',
        'V0XPPV0......',
        'V1ZVV1.......',
        'NZ111N.......',
        'OGNNJO.......',
        'NOOKOV.......',
        'PVNMVVP......',
        'VVPZV1VO.....',
        'ZPVZ11VNO....'
      ]);
      for(let j=0;j<18;j++){
        const w=round((18-j)*.2),X=round(sin(ph-j*.3)*j*.09)*side,Y=y+6+j;
        rect(X,Y,w+1,1,risen?'r':'P');
        dot(X+w,Y,j<13?'N':'J');
        if(j===8||j===11)dot(X,Y,'Q')
      }
    });
    gem(0,y+3,light);star(0,y-3,2);
    // Un diadème à trois branches entoure les franges argentées.
    const top=y-26+stun*3;
    pair(side=>{
      const x=hx*side;
      tile(x,top,[
        'SSSSSXV.......',
        '777SSSSX......',
        'SS777SSSX.....',
        'SSSSSSXXXP....',
        '7SSSXSSSXXP...',
        '7SSSSXS7SXXP..',
        'SSSXXXS7SSXP..',
        'SXXPowSS7SXV..',
        'XPowllXS7SXV..',
        'owllfflS7SXV..',
        'llfffflXS7XVGf',
        'fffffffwSSXfl.',
        'fffffffwX7ll..',
        'fffffffwXSJO..',
        'fffffllwXSXG..',
        'flflldVVXSXJ..',
        'lllwd..PXSXK..',
        'owd....VXSX...',
        'lww....PXSV...',
        '.......VXP....',
        '.......XP.....'
      ]);
      if(!stun){
        rect(x+2,top+10,4,3,'v');dot(x+6,top+9,'0');dot(x+6,top+10,'0');
        rect(x+2,top+11,3,2,risen?'c':'V');
        dot(x+3,top+11,risen?'K':'S');dot(x+4,top+11,'W');
        dot(x+3,top+12,risen?'L':'I');dot(x+5,top+12,'i');
        dot(x+5,top+13,'o');dot(x+2,top+10,'o')
      }else line(x+2,top+11,x+5,top+12,'u');
      dot(x,top+14,'d');
      rect(x+10,top+11,1,6,'H');dot(x+10,top+11,'L');gem(x+10,top+17,light);
      tile(x,top-5,[
        '..........L..',
        '.........KJ..',
        '......N..JO..',
        '......O.OJN..',
        '......QHJH...',
        'O....NJHHG...',
        'J...OJJOG....',
        'KONOJOG......',
        'KJJHM........',
        'ONG..........',
        'G............'
      ]);
      if(risen&&!stun){
        line(x+5,top,x+14,top-8,'O');line(x+7,top-1,x+14,top-7,'H');
        star(x+14,top-8,2)
      }
    });
    line(hx,top-7,hx,top,'H');
    star(hx,top-6,risen?4:3);gem(hx,top+3,stun?'4':risen?'F':'I')
  }
  // Même altitude pour le dessin, la barre de vie et le tracé du piqué.
  const windStep=p=>Math.max(0,Math.min(7,Math.floor(p*8)));
  function rise(state,progress=0,reduced=false){
    return state==='wind'?round((reduced?5:17)*sin(windStep(progress)*Math.PI/14)):0
  }
  function gargoyle(ph,up,land,stun,gaze,rest,reduced){
    const soaring=up/(reduced?5:17),beat=sin(ph),squat=land||stun||rest;
    const flap=(reduced ? .18 : 1)*(squat ? .25 : 1);
    const y=-15-up+round(flap*2*beat+3*squat);
    const spread=round(27+soaring*7-10*squat+cos(ph)*flap*2);
    // Trois nervures de basalte tendent une membrane de vitrail.
    pair(side=>{
      const joint=round(spread*.68),top=y-18-round(5*soaring+7*flap*cos(ph))+round(7*squat);
      const tip=top+8+round(6*flap*sin(ph));
      for(let x=6;x<=spread;x++){
        const a=x<=joint?(x-6)/(joint-6):(x-joint)/(spread-joint);
        const h=round(x<=joint?y-5+(top-y+5)*a:top+(tip-top)*a);
        const r=(x-6)/(spread-6),scallop=r*3%1;
        const b=round(y+5+(tip-y-5)*r**3-3*sin(scallop*Math.PI));
        const size=Math.max(2,b-h);
        rect(x,h,1,size+1,'1');
        if(size>4){
          rect(x,h+2,1,size-2,'V');
          rect(x,h+3,1,Math.ceil((size-4)*.52),up?'X':'P');
          if(size>8&&scallop>.48)rect(x,h+3,1,up?4:3,up?'I':'U');
          if(size>7&&scallop<.5)dot(x,b-1,'X')
        }
        dot(x,h,side<0?'6':'5');dot(x,h+1,'3');
        if(x%4===0)dot(x,h+2,'4')
      }
      for(let n=1;n<3;n++){
        const x=round(6+(spread-6)*n/3),b=round(y+5+(tip-y-5)*(n/3)**3);
        line(joint,top+2,x,b+2,'1',1);line(joint,top+2,x,b+2,'4');
        line(joint,top+2,x,round((top+b)/2),side<0?'6':'5');
        line(x,b,x,b+2,'6')
      }
      line(joint-3,top+3,joint+1,top-3,'2',1);
      line(joint-3,top+2,joint+1,top-4,'6');dot(joint+1,top-4,'7');
      line(joint,top,spread,tip,'4');line(joint,top-1,spread-2,tip-2,'6');
      // Jarrets repliés et serres qui s'ouvrent à la réception.
      const foot=5+round(3*squat),fy=-4-up+round(2*flap*side*cos(ph)+3*squat);
      line(5,y+4,foot+1,fy-3,'1',2);line(6,y+4,foot+1,fy-3,'4',1);
      tile(foot-3,fy-5,['.55543.','4634332','5322211','.21113.','2654543','6141315'])
    });
    tile(-7,y-7,[
      '..3456666543...',
      '.5312233421234.',
      '6412XZ222ZX1235',
      '5332P05550P2334',
      '32211Y464Y11223',
      '255432X7X234542',
      '1655421X1245431',
      '.2443211123322.',
      '..53443223342..',
      '..23565225532..',
      '...322444222...',
      '...243323342...',
      '....2322232....',
      '.....24242.....'
    ]);
    gem(0,y+1,up?'S':'U');
    const hx=gaze+(land?1:0),hy=y-9+round(land*2+stun*2+soaring);
    pair(side=>{
      const x=hx*side;
      // Cornes recourbées, oreilles dentelées et museau sculpté.
      tile(x+4,hy-12,[
        '......6.', '.....63.', '....643.', '...5431.', '..5432..', '.64322..',
        '53321...', '2122..65', '1233653.', '145YV3..','14332...','2211....'
      ]);
      tile(x,hy-8,[
        '6.......', '754..5..', '5455544.', '33543453','22432134',
        '64323543','15456532','21V11123','42100035','44211354',
        '34645332','5624331.', '520111..', '02061...', '5224....','3442....','232.....'
      ]);
      if(!stun){
        line(x+2,hy,x+5,hy-1,'P',1);line(x+2,hy,x+5,hy-1,'I');
        dot(x+3,hy,'W');dot(x+4,hy-1,'S');dot(x+5,hy-1,'T')
      }
      const palm=10+round(3*squat+soaring*2),py=y+4+round(2*flap*cos(ph))-round(4*soaring);
      line(7,y-4,palm,py,'1',2);line(8,y-5,palm+1,py,'3',1);
      line(8,y-6,palm+1,py-2,'5');
      tile(palm-3,py-2,['..6664.', '.544432','4332211','2215143','516.514','6.7.6..'])
    });
    dot(hx,hy-5,'S');line(hx,hy-4,hx,hy-3,'X');
    if(land||up>9)tile(hx-3,hy+4,['6011106','70PXP07','.61316.'])
  }
  // Trois cisaillements entiers font pivoter le bronze autour du manche.
  // Chaque pixel du motif reste distinct, y compris au sommet du balancement.
  const bellMetal=[
    '......QOM......',
    '......ONM......',
    '......NOM......',
    '.....MNNNM.....',
    '....QKKJOHG....',
    '...OKLJHHHGM...',
    '...GHHGGGMGM...',
    '..OKWLJHNMGHG..',
    '..JLKJJHGMNHG..',
    '..KLKJHHOHGGM..',
    '.NJKOHHQKHGGGM.',
    '.QJOHHHHHGGNGM.',
    'QKLLKKKKKJJJJHG',
    'ONNGHHHHHGGGGMG',
    '.1M000000000M1.',
    '..GGMMMMMMMG...'
  ];
  function tollBell(x,y,angle,chime,bright){
    const k=Math.tan(angle/2),s=sin(angle);
    const turn=(i,j,c)=>{
      i+=round(k*j);j-=round(i*s);i+=round(k*j);
      dot(x+i,y+j,c)
    };
    for(let j=0;j<bellMetal.length;j++){
      const row=bellMetal[j];
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c!=='.')turn(i-7,j,bright&&(j===12||j===4)&&c==='K'?'W':c)
      }
    }
    const offset=round(chime*3);
    turn(round(offset/2),14,'G');
    for(let i=-1;i<=1;i++){
      turn(offset+i,15,'H');turn(offset+i,16,i<0?'L':'J')
    }
    turn(offset,17,'G')
  }
  function ringer(ph,raise,ring,stun,gaze,rest,revive,reduced){
    const sway=reduced ? .25 : 1,step=raise||ring||rest||stun?0:sway;
    const y=-17+round(sin(ph*2)*step+(stun+rest)*2),x=round(sin(ph)*step);
    const lift=raise?Math.min(1,raise*1.7):ring;
    pair(side=>{
      let fx=4+round(sin(ph)*step*2),fy=-1-round(Math.max(0,cos(ph)*side*step*3));
      tile(fx-2,fy-4,['.343.','4322.','1111.','NONMM','21111'])
    });
    // Les pans de velours et les bandes brodées ont un léger retard sur le pas.
    for(let i=0;i<17;i++){
      const w=6+round(i*.28),m=x+round(sin(ph-i*.32)*i*.12*sway);
      const h=y+i-3;
      rect(m-w,h,w*2+1,1,'z');rect(m-w+1,h,w-2,1,'R');rect(m+2,h,w-3,1,'R');
      pair(side=>{
        const q=m*side;
        rect(q+2+round(i*.14),h,2,1,side<0?'r':'d');
        dot(q+w-1,h,i%6===0?'O':'G');
        if(i>12)line(q+3,h,q+w-1,h,i===14?'N':i===15?'R':'1')
      });
      rect(m-1,h,3,1,'1');dot(m-2,h,'N');dot(m+2,h,'M');
      if(i%4===0)dot(m,h,'J')
    }
    const sx=x-12,sy=y+4-round(10*lift+cos(ph)*sway);
    const ax=x+11+round(6*lift),ay=y-3-round(16*lift+cos(ph)*sway);
    for(const [a,b,d] of [[sx,sy,-1],[ax,ay,1]]){
      const m=x+d*7;
      line(m,y-4,a,b,'1',3);line(m,y-5,a,b,'R',2);line(m,y-6,a,b-1,'r',1);
      line(m,y-7,a,b-3,'s');line(a-d*2,b-2,a-d*2,b+2,'N');
      tile(a-2,b-2,['.QON.','M4432','26331','.111.'])
    }
    pair(side=>tile(x*side,y-7,[
      '...4432.....','..3224434...','11113455543.',
      '3211112NOOON','33211NOHGGG.','1OOOONRrrz..',
      '21111Rssrz..','RzRrsssrz...','zrRRRRz.....','OOHHGM......'
    ]));
    // Capuche à cimier replié, masque de bronze sous la visière.
    const hx=x+gaze,hy=y-7+stun;
    tile(hx-9,hy-14,[
      '....rrrz...........',
      '...srrRRrrR........',
      '..rrRRRrrsrrR......',
      '..rRzrssssrrrR.....',
      '....rssrrrRRrrz....',
      '...rsrrrONOrrrrz...',
      '..rssrrOJQHNrRrrR..',
      '.rsrrrONR1RMNrRRrR.',
      '.rsrRONz1011zMNzRR.',
      '.rrRON13332321GMRz.',
      'rrRNN1111211111NMzR',
      'rRzO100000000001NzR',
      'rRN1100000000011MMz',
      'RzM11111111111111Mz',
      'z1M213NOHNHON3111Mz',
      '11zN112MNJNM2111NMz',
      '.1RzO121GOG1211MMz.',
      '..1RzO121M1211MMz..',
      '...RRzO112111MMz...',
      '.....RzOOHHHGM.....'
    ]);
    if(!stun)pair(side=>{
      const a=hx*side;
      line(a+2,hy-2,a+4,hy-3,'G',1);line(a+2,hy-2,a+4,hy-3,'K');dot(a+3,hy-2,'W');dot(a+4,hy-3,'L')
    });
    gem(hx,hy-8,revive?'a':'J');gem(x,y+1,'J');
    // La main gauche désigne les os lorsque le Sonneur rappelle un allié.
    const spell=revive&&lift;
    line(sx+1,sy,sx-1,sy-2,'N');dot(sx-2,sy-3,'O');dot(sx-3,sy-1,'Q');
    if(spell){
      const g=sy-6+round(sway*sin(ph));
      oval(sx-2,g,3,3,'g');oval(sx-2,g,2,2,'e');shine(sx-2,g,'y')
    }else{
      const px=sx+round(2*sin(ph)*sway);
      line(sx,sy+1,px,sy+4,'N');gem(px,sy+5,'J')
    }
    const swing=sin(ph+.7)*sway;
    const angle=.04+.29*lift+(.2+.31*lift)*swing;
    tollBell(ax,ay,angle,cos(ph)*sway,!!lift);
    tile(ax-1,ay-2,['.NO.','N542','O531','221.']);
    if(lift>.6)shine(ax+3,ay-3,spell?'a':'K')
  }
  // Le piqué se termine au sol dès l'impact, la cloche redescend plus lentement.
  const strikeFrames=[.31,.69,1,.92,.72],landingFrames=[1,.9,.65,.82,1],bellFrames=[1,.93,.7,.38,.15];
  function enemy(ctx,x,y,t,o={}){
    x=round(x);y=round(y);
    const kind=o.type||'crab',phase=kind==='boss'?(o.phase||1):1,ang=o.dir??1.57;
    const sector=kind==='boss'?Math.max(0,Math.min(4,o.sector|0)):0;
    const special=kind==='gargoyle'||kind==='ringer',reduced=special&&!!o.reduced;
    const progress=Math.min(1,Math.max(0,o.progress||0));
    const state=o.state||'walk',stun=+(state==='stun'),rest=+(state==='rest');
    const rate=(kind==='boss'?7:kind==='ray'?13:9)*(rest||stun ? .5 : 1);
    const frame=reduced?0:Math.floor(t*rate)%8,ph=frame*TAU/8;
    const up=kind==='gargoyle'?rise(state,progress,reduced):0;
    const lift=state!=='wind'?0:kind==='ringer'?(windStep(progress)+1)/8:(.25+Math.floor(progress*3.99)*.25);
    const frames=kind==='ringer'?bellFrames:kind==='gargoyle'?landingFrames:strikeFrames;
    const rush=state!=='attack'?0:kind==='ray'||kind==='toad'?1:frames[Math.min(4,Math.floor(progress*5))];
    const revive=kind==='ringer'&&o.kind==='revive'&&!!(lift||rush);
    const gaze=Math.abs(cos(ang))>.51?1:0,flip=cos(ang)<-.51;
    let key=kind+sector+phase+frame+':'+lift+':'+rush+':'+stun+gaze;
    if(sector>=3&&(lift||rush))key+=':'+o.kind;
    if(special)key+=':'+up+':'+rest+':'+Number(reduced)+':'+Number(revive);
    else if(lift>=.75)x+=frame%2;
    draw(ctx,x,y,key,kind==='boss'?128:(kind==='king'||special)?88:64,flip,o.hit,false,()=>{
      switch(kind){
        case 'boss':
          if(sector===4)weaver(ph,lift,rush,stun,gaze,phase,o.kind);
          else if(sector===3)colossus(ph,lift,rush,stun,gaze,phase,o.kind);
          else lord(ph,lift,rush,stun,gaze,phase,sector);
          break;
        case 'gargoyle':gargoyle(ph,up,rush,stun,gaze,rest,reduced);break;
        case 'ringer':ringer(ph,lift,rush,stun,gaze,rest,revive,reduced);break;
        case 'ray':vampire(ph,lift,rush,stun,gaze);break;
        case 'toad':cultist(ph,lift,rush,stun,gaze);break;
        case 'king':blackKnight(ph,lift,rush,stun,gaze);break;
        default:sentinel(ph,lift,rush,stun,gaze)
      }
    });
    if(stun){
      ctx.save();
      let h=({crab:33,king:49,gargoyle:43,ringer:42,ray:33,toad:38,boss:69})[kind]||30;
      for(let i=0;i<3;i++){
        let a=ph*2+TAU*i/3;
        let px=round(x+cos(a)*(kind==='boss'?15:9)),py=round(y-h+sin(a)*2);
        ctx.fillStyle=css.J;ctx.fillRect(px-2,py,5,1);ctx.fillRect(px,py-2,1,5);
        ctx.fillStyle=css.L;ctx.fillRect(px-1,py-1,2,2)
      }
      ctx.restore()
    }
  }
  return {hero,enemy,rise};
})();
