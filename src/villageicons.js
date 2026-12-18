/* Vesper · insignes du village. Dessin à la taille native de 32 × 32.
   Les ombres portées et les liserés suivent la silhouette de chaque objet. */
const VillageIcons=(()=>{
 const colors={
  x:'#160f22',k:'#2a1c36',d:'#502a39',b:'#8e482f',o:'#d58035',g:'#ffbb4a',y:'#ffdf77',w:'#fff4b6',W:'#fffcf4',
  '0':'#20203e','1':'#30345e','2':'#495487','3':'#697eae','4':'#93b7dc','5':'#c6ebff',
  l:'#6c1939',r:'#b6223d',R:'#f64343',p:'#ff8364',
  n:'#125171',c:'#078ba2',C:'#29e1e4',a:'#b5fff8',
  v:'#52257e',u:'#8540be',P:'#bf66f6',V:'#eda8ff',
  h:'#b66b3c',s:'#dd9952',t:'#ffcd7f',m:'#ffe3a2'
 };
 function design(key){
  const px=Array.from({length:32},()=>Array(32).fill(''));
  function put(x,y,c){if(x>=0&&y>=0&&x<32&&y<32)px[y][x]=c}
  function tile(x,y,rows,mirror=false){
   rows.forEach((s,j)=>{
    for(let i=0;i<s.length;i++)if(s[i]!=='.'){
     put(x+i,y+j,s[i]);
     if(mirror)put(31-x-i,y+j,s[i])
    }
   })
  }
  function sides(x,y,rows){tile(x,y,rows,true)}
  function flare(x,y,c){tile(x-1,y-1,['.'+c,c+'W'+c,'.'+c])}
  switch(key){
   case 'hero':
    // Le panache passe derrière la visière et descend sur le côté du heaume.
    tile(2,1,[
     '......lrrrrrrl','....lrRppppppRrl','...rRpwwwpRppRpRl','..rpppRRRRrrRRRrR',
     '.lRpRRrrllrrlrrrl','.RpRrrll...lrllr','lRpRrl......ll','lRrrl','Rprl..l',
     'Rrl..ll','rrl.ll','rlll','rrl','rl','l'
    ]);
    sides(3,5,[
     '............o','...........gy','..........bww','........433bg','......55443go',
     '.....W55443gy','....5544332gy','...45443332gy','..d44333221go','..bwyyyyyggoy',
     '.oboggggggogg','wygdkxxxxxxbw','wgodk0aaaaa1o','ogobk01nCCC1o','bogo2111112bg',
     '.bdb3544332bw','..db45k4k32by','...b45k4k32bg','...b44k3k32bo','..d.3333221ob',
     '.oybd234321bk','gygord1111dkd','ywbRRRrlldlrr','gbrRRppRRrRRR','obllrrRRpppRR',
     '...llrrrrrRRR'
    ]);
    tile(13,13,['..ww','.wggg','ogWWgo','.ogo','.bb']);
    flare(8,12,'5');break;
   case 'gear':
    sides(2,3,[
     '......oyywgggg','.....owgbbdbbb','....gyb0123321','..goggo1011221',
     '.wwygbgo000011','wwygoooygbk000','yggbo34bogggbb','go4554432boggg',
     'b45554332kddbo','45444321bg5443','3432211gy55443','2211boog544433',
     'bbooggd4433322','yyggb02333222b','obbk01222211og','...01222211oow',
     '....0bbbboogyw','....1yygoobgoa','....144321bgoC','....1332211bgc',
     '...o0222211dbo','..oygbbbbbbbdb','..goggyggogggo','..o23321bogyyg',
     '.b243321dgoogg','.g4333211bdobb','ogggggoob22211','bbb...booggggg'
    ]);
    // Sertissage du plastron.
    sides(10,11,['w....o','wy..ow','owyowg','.oyyoc','..ogaC','..boCn','...bog','....bo','.....b']);
    sides(12,21,['..2bo','.11bo','11bgg','bgwyb','ogygc','boogn','.dboo','..ddb']);
    flare(5,12,'5');break;
   case 'forge':
    tile(2,18,[
     '........5555555555555555555','W55555544444444444443333333',
     '444443344433333333222222211','.32222221111111111111100000','..111111bdoddd111111110',
     '....11221111100222110','.........22211111110','........3432221111110',
     '.......454433222222110','......55555554444444443','.....4333333222222222211',
     '.....2222111000000000000'
    ]);
    for(let n=0;n<11;n++)tile(14+n,7+n,['.d','bgb','dhob','kbhd','..d']);
    tile(3,1,[
     '........bggo','.......owyggo','......bwyb3yob','.....bgyb53byob',
     '....43bg4432byod','...5432b4321obd','..55432k332bo','..45432k32bo',
     '.gyb3211kbo','wygyb21001','ygggybk01','b443oybk','b5523og','..432o','...31'
    ]);
    flare(12,15,'g');flare(24,7,'g');tile(18,12,['..w','gy','g']);
    tile(2,6,['y','og','..o']);tile(7,16,['gy','.o']);break;
   case 'shrine':
    sides(2,1,[
     '.............y','............gw','.............o','............o4',
     '...........oy3','...........y42','...g......o431','..ow.....oy431',
     '..g3.....y4322','..y2....o54321','.oy3...oy4322b','.y32..o5432boy',
     'ow432oy432boow','og23ow43bogwg3','bgyoy32ogw432C','doby2ogy432CaW',
     'b32oog4322nCaC','g44b55332b2nCC','o33b4322oob222','g21d441ogygo22',
     'bC1b41ogbbyygo','ga1b4ogbo43bog','gC1bgwb43ncnbo','b21bgo53nCaaCn',
     'ooggbo42cCaCCc','yywgdg41cCCcnc','obbbbo31cccnnn','..344444555555',
     '.5555555444444','44443333222222'
    ]);
    flare(15,3,'y');break;
   case 'map':
    // Pli central, relief et chemin jusqu'à la croix.
    for(let x=0;x<26;x++){
     const top=5+Math.round(Math.abs((x+10)%17-9)*.45);
     const face=x<8?'m':x<17?'s':'t';
     for(let j=0;j<20;j++){
      const c=j===0||j===18||x===0||x===25?'o':j===1||x===8||x===17?'w':j===19?'b':face;
      put(3+x,top+j,c)
     }
    }
    tile(4,9,[
     '...mmt.','..tssh','.tsbmt.t..s..','..shm..t.bms','.stmm..sbhhb',
     '.mm.Cm...sbb','m..CCa....sh','..CCa..dd','s.Ca....d','tCa....d','CC....d..d',
     'Ca...d...','.t..d....','..dd...ts'
    ]);
    tile(17,7,['RR...pR','lRp.pRl','.lRRRl','..rRr','.rRrRr','RRl.lrR','rl...l.']);
    tile(16,16,[
     '.....gooo','...gyyyyggb','..ywgobboogb','.owob23yy43ob','.yg332ywb123o',
     'wgb22gygo113og','ygb1ogoob112ob','ogb1oCRrb112ob','.obngpRl123bb',
     '.bo23rr132bo','..bob212boo','...bogggob','.....bbb'
    ]);
    flare(19,18,'w');break;
   case 'contracts':
    tile(5,2,[
     '..gyyyyyyyyyyyyyygoo','.ymwwwwwwwwwwwwwwtmgo','gytttstttttttttttttmgo',
     'ysbbshhhhhhhhhhhhstmsg','gbkbdhhhhhhhhhhhhstmg','obubdsttttttttttmmttb',
     '.bbbdstmwwwwwwmmmmtso','....btmmmmmmmmmmttsb','....btmhhhhhmmhmmtsb',
     '...btmtttttttmmmtssb','...btmbbbbbhbbhmtsb','...bmtmmmmmmtmmttsb','...bmtbhhhbttbttsb',
     '..btmttttmmmmmttsb','..btmhbbbhbhhmttsb','..btmttttsstmtttsb','..btmhhhhhmttttsb',
     '..btmttttttttttsb','..btmtttststtttsb','..btmttssssstttsb','..otmttssssssstsohb',
     '..bymtttttttmmmtsdsb','...ymmwwwwwwwwmtodtb','...bttmmtttttttsbosb',
     '....ossssssssshbobb','.....bbbbooooooo'
    ]);
    tile(16,20,[
     '...lrrl','..rrRrrl','..rRRrrl','.lRrllRrr','lrRrllRrr','rrrl.lRRrl',
     'rRrl..rRrl','Rlll..rrlr','l..l...l'
    ]);
    tile(16,14,[
     '...lrrrl','..rRpppRr','.rppRyRRRr','lRpgwygRrrl','rpgwygygrrl',
     'rRRgygoorrl','rRRRgorrrrl','lrRrrorrrll','.lrRrrrll','..llrrll','....ll'
    ]);
    flare(8,4,'w');break;
   case 'tower':
    // Le donjon se reconnaît à ses créneaux, même en mode compact.
    tile(15,1,['y','gwppRRrrr','ogRRRrrrl','blrrrll','b','b','b','b']);
    sides(5,7,[
     'yggg...gygg','w554...5544','5443...4432','54433334432',
     'gyyyyyyyyyy','ogggogooggg','45554354433','.g43bog43bo',
     '..g2bb43bbo','...gggggggg','....4433322','....5432b32','....452bgb2',
     '....43bgVgb','....3bgVWVg','....3boVWWV','....4boPWWV',
     '...344oPVVP','...544boPPo','..445443bb2','..oyyyyyyyy','.bggooooogg',
     '.4554444333','34433222333'
    ]);
    tile(1,1,['...5','..a','.5a','5aC','.5aC','..Caaa']);
    tile(19,17,['.22','.32','.22','.32','..2','..2','..2','..21','..32','..231']);
    flare(27,4,'5');flare(4,21,'V');flare(26,18,'V');break;
   case 'book':
    // Reliure en cuir violet, fermoir doré, pages et signet cinabre.
    for(let i=0;i<22;i++){
     const x=5+i,y=6-Math.round(i/5);
     const cover=i===0?'b':i===1?'P':i===2?'u':i===3?'v':i===4?'b':'v';
     for(let j=0;j<20;j++)put(x,y+j,j===0?'y':j===1||j===18?'o':j===2?'P':j===19?'d':cover);
     tile(x,y+20,['s','w','s','b','v'])
    }
    tile(4,6,['.g','ob','b','b','d','d','d','d','d','d','d','d','d','d','d','d','d','d','b','b','o','b','d','d']);
    for(let y of [8,20])tile(4,y,['.yywo','wygoo','obbdb']);
    tile(19,3,['....yyww','..gggyyy','...ogyoy','....ooog','.....b.o']);
    tile(11,7,[
     '......w','.....gyy','....gggyo','...bogVPgb','..bogVaaVgb','.boyVaWWaVgg',
     'yggVaWaaCCywy','.ogPaCCCCCgo','..ogPCCncgo','...bgVncgb','....ogPgb',
     '.....ogo','......b'
    ]);
    tile(11,10,['u','u','u','u','u','u','u','u','u','u','u']);
    tile(21,8,['.P','.u','.u']);
    tile(22,16,['u','u','u']);
    tile(22,11,['...bygo','..byywg','.bywwyg','.gogygb','..bobb']);
    tile(12,21,['..yg','wggb','gyb','ob']);
    tile(17,24,['lRRrl','lRRrl','lRRrl','rRRrl','rRllr','ll..l']);flare(17,12,'a');break;
   case 'swords':
    for(const flip of [false,true]){
     const sword=(x,y,s)=>{
      for(let i=0;i<s.length;i++)if(s[i]!=='.')put(flip?31-x-i:x+i,y,s[i])
     }
     sword(2,2,'W554');sword(2,3,'W5543');sword(2,4,'W54432');
     for(let n=5;n<22;n++)sword(n-4,n,n%6===0?'xWW55332x':'xW554322x');
     for(let n=0;n<6;n++)sword(20+n,22+n,n%2?'xobbbx':'xrrllx');
     sword(25,26,'xgygox');sword(26,27,'wygb');sword(26,28,'ogob');sword(26,29,'bb');
     for(let n=0;n<11;n++)sword(15+n,26-n,'xwgobx');
     const hilt=['...g','..ywg','.yggygo','ygWaCgo','.gCCcob','..goo','...b'];
     hilt.forEach((s,j)=>sword(19,19+j,flip?s.replace('WaC','WpR').replace('CCc','Rrr'):s))
    }
    flare(6,5,'5');break;
   case 'shards':
    tile(6,2,[
     '.............VVP','...........VVWVPu','.........VVWWVVPuu','........VVWWVVVPPuu',
     '......VVWWWVVVVPuPuu','....VVWWWWVVVVPPuPPuu','...VWWWWWWVVVVPPuPPuu',
     '..VWWWWWWVVVVVPPuPPuu','..VWWWWVVVVVVPPuPPuuu','..VWWWVVVVVVVPPuPuuu',
     '..VWWVVVVVPPPPuPPuuu','.VWWWVVVPPPuuvPuuuuu','.VWWVVPPuuvvvPuuuuu',
     '.VWVPPuuvvuuPuuuuuv','.VPPuuvvuuPPuuuuuv','.PPuvvuuPPPuuuuuv','PuvvuuuuPPPuuuuv',
     'uuvVPPPPPPuPuuv','uVPPPPPPPPuPuv','VPPPPPPPPuPuv','.VPPPPPPuPuv',
     '.VPPPPPPuuv','..PPPPPPuv','..PPPPPuv','...PPPPv','...PPPv','....Pu','....u'
    ]);flare(10,9,'W');break;
   case 'shells':
    sides(5,2,[
     '..........g','........oyw','......gywww','....oywwygo','..gywwygouv',
     '.gywygouuPP','ywwygoPuPPV','yygoPuPPVVP','ogoPuPVPuuw','bgPPVPuuugw',
     'bguVPuuvvgw','bguPuuvvbgw','bgPuvvwgvgw','.gouvvgwvgw','.yguvvgwwgw',
     '.oguvvvgwyw','.bgPuvvvgww','.bgPuvvvvgw','.bguPuvvvgw','..goPPuvvgw',
     '..bgPPuvvgw','..bgPPPuugg','..bgouPPuuu','..bygoPPuuu','..bgyygouuu',
     '...bbooyygg','.......bboo'
    ]);
    tile(10,10,[
     'uuuvvwwvvuu','uvvvvwwvvyw','uvvvvwwwyyw','vvyvvwwywv','vwyvvwwwv',
     'vvwwvwwvv','vvvwwwwvv','vvvvwwwvv','vvvvvwwvv','vvvvvwwvv','vvvvvwwvv','vvvvvyyvv'
    ]);
    flare(10,7,'w');break;
  }
  return px
 }
 function draw(ctx,key){
  const px=design(key);
  ctx.save();
  ctx.clearRect(0,0,32,32);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const c=px[y][x];
   if(c)ctx.fillStyle=colors[c];
   else if(px[y][x-1]||px[y][x+1]||px[y-1]?.[x]||px[y+1]?.[x])ctx.fillStyle=colors.x;
   else continue;
   ctx.fillRect(x,y,1,1)
  }
  ctx.restore()
 }
 return {draw}
})();
