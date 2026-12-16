/* Vesper · miniatures sur une grille de 28 pixels. La fiche de la pièce et
   sa chute dans le monde utilisent le même dessin, sans ressource externe. */
const ItemArt=(()=>{
 const size=28, cache=new Map();
 // Les pièces de collection gardent leurs propres couleurs et silhouettes.
 const heirlooms=[[0,1,0],[7,0,1],[1,6,8],[4,7,9],[3,5,7],[6,2,6]];
 function palette(color){
   const rgb=color.slice(1).match(/../g).map(c=>parseInt(c,16));
   const tint=(target,n)=>'#'+rgb.map((v,i)=>Math.round(v+(target[i]-v)*n).toString(16).padStart(2,'0')).join('');
   return {
     x:'#0d091a',k:'#2a1c39',d:'#513044',b:'#875039',g:'#d38d44',y:'#ffda82',w:'#fff4c6',W:'#ffffff',
     '1':tint([25,14,46],.82),'2':tint([27,15,62],.6),'3':tint([26,23,70],.33),
     '4':color,'5':tint([255,251,242],.51),
     r:'#af234b',R:'#ff4f67',c:'#068f9d',C:'#63fce6',
     N:'#24253e',P:'#5a6485',I:'#bcf7ff',i:'#389fdb'
   }
 }
 function paint(slot,form,tier){
   const pixels=Array(size*size).fill('');
   function set(x,y,c){if(x>=0&&y>=0&&x<size&&y<size)pixels[x+y*size]=c}
   function line(x,y,u,v,c,r=0){
     const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
     for(let i=0;i<=n;i++){
       const a=Math.round(x+(u-x)*i/n),b=Math.round(y+(v-y)*i/n);
       for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++)set(a+j,b+k,c)
     }
   }
   function tile(x,y,rows,flip=false){
     rows.forEach((s,j)=>{
       for(let i=0;i<s.length;i++)if(s[i]!=='.')set(x+(flip?-i:i),y+j,s[i])
     })
   }
   function sides(x,y,rows){tile(x,y,rows);tile(26-x,y,rows,true)}
   function oval(x,y,rx,ry,c){
     for(let j=-ry;j<=ry;j++){
       const w=Math.round(rx*Math.sqrt(1-(j/(ry+.24))**2));
       line(x-w,y+j,x+w,y+j,c)
     }
   }
   function shine(x,y,n){
     line(x-n,y,x+n,y,'4');line(x,y-n,x,y+n,'4');set(x,y,'W')
   }
   function stone(x,y){
     const ruby=tier<2||tier===4;
     tile(x-2,y-2,['..w..','.yyd.',ruby?'yWRrd':'yWCcd',ruby?'.Rrb.':'.Ccb.','..d..'])
   }
   function blade(){
     // Demi-largeur du fil et découpe de chaque lame, de la garde à la pointe.
     const edge=['2233333333333221','1211111111111111','2223333344433321','3343333333333321',
       '2333223332233321','33444433321','2334444444443321','22334444333321'][form];
     for(let i=0;i<edge.length;i++){
       const a=i/edge.length,w=+edge[i];
       const curve=form===2?Math.round(a*(1-a)*10):form===4?Math.round(Math.sin(a*16)):form===7?Math.round(Math.sin(a*3.1)*3):0;
       const x=9+i+curve,y=18-i;
       line(x-w,y,x+w,y,'2');line(x-w,y,x,y,'4');
       set(x-w,y,i%7<3?'W':'5');set(x+w,y,i%5?'3':'5');
       if(w>1)set(x,y,tier>1?'w':'5');
       if(w>2&&i<edge.length-3)set(x+1,y,'1');
       if(w>2&&i%6===4)line(x-w,y,x,y,'W')
     }
     set(8+edge.length,18-edge.length,'W');
     line(3,24,9,18,'k',1);
     for(let i=0;i<6;i++)tile(3+i,23-i,[i%2?'gb':'3k']);
     tile(1,21,['.yyb.','ywggd','g44bd','bgyd.','.dd..']);
     const wing=tier>=2||form===1||form===6;
     for(let i=-5;i<=5;i++){
       const x=9+i,y=18+i;
       line(x-1,y,x,y+1,'d');set(x,y,'g');set(x,y-1,'y');
       if(i%3===0)set(x,y-1,'w');
       if(wing&&Math.abs(i)>2){set(x+1,y-2,'b');set(x+1,y-1,'g')}
     }
     if(form===1){
       line(13,22,10,25,'g');line(10,25,5,23,'b');line(11,23,8,24,'y')
     }
     if(tier>=3){
       tile(3,8,['...w','..y','..g4','.yb','.g4w','y4b','wb']);
       tile(14,19,['..w..y','..ygg','...b','bygd','yyb','d']);
     }
     tile(3,12,['.y.','wyb','.bd']);tile(13,22,['.yd','wyg','.bd']);
     stone(9,18);
     if(tier===4)tile(9,12,['...w4','..y4','..g4','.w3','y2'])
   }
   function armor(){
     const cloth=[2,4,6].includes(form),mail=form===0;
     if(form===7){
       sides(3,3,['.........yy','.......ywy4','..gyyyw5444','yww55443222','y4543322111','y4322111234','y3211233444','g3234444444','g2345444444','b2344554444','b2234455544','.b223344554','.g223334454','.b223334444','..g22333444','..b23333444','...g2233344','....b223334','.....g22334','......b2234','.......g224','........b24','.........g2']);
       for(let j=0;j<7;j++){
         const a=j*Math.PI/6;
         line(13,15,13+Math.round(Math.cos(a)*7),15-Math.round(Math.sin(a)*7),j%2?'g':'y')
       }
       oval(13,15,4,4,'b');oval(13,14,3,3,'y');stone(13,14);
       if(tier>1)sides(1,5,['w','g4','g3b','b44b','b43b','..b']);
       if(tier>=3)sides(2,11,['y','g4','b4g','.g3b','.b4g','..b']);
       return
     }
     if(cloth){
       sides(2,7,['.......23','......23','.....23','....233','....234','...2334','...2334','..22334','..32443','.232443','.234432','2234432','2344322','3443321','3433221','4322211','3221111','21.1111']);
       sides(5,16,['...1232','..12243','..12343','.122343','.123343','1123343','1233442','22334g2','33ygb11','ygb1..1'])
     }
     // Col, pans de la taille et reflets du plastron.
     sides(7,3,['.2gb','y3b112k','b22111k','k232111','.k23211']);
     sides(7,15,['.232221','.344322','.122211','.bygbyb','.1bb2bb','.344322','2343321','3433211','43ygb11','gb1..21']);
     if(!cloth)sides(7,22,['.bbg432','.23yg32','....bg4']);
     sides(6,7,['2233g222','345543g1','3445543g','34555432','23444322','12333211','.1233211','.2334432','..234332','..123222']);
     if(mail)for(let y=10;y<=16;y+=2)for(let x=8+(y/2%2);x<=18;x+=2)set(x,y,'2');
     if(cloth){
       sides(7,7,['2113g21','3233yg1','42323y1','33223gy','233113y','233213g','132213b','123213b','123213b','122213b','122213b']);
       if(form===4)sides(10,10,['..b4','..gy','..by','..bg','..bg','..bg','..bb','..bg','..by','..bg','..bg','..bg','..bg','..by','..by','..by'])
     }
     // Spallières plus hautes sur les pièces des derniers rangs.
     if(tier>=3||form===5)sides(2,2,['.w','..y','..g4','..b44','..yg44','..bygb']);
     if(form===2||form===4){
       sides(4,4,['.....3321','....35432','...344321','..3343221','.233g2211','.34yg2211','34yg22111','ygb221111','b1..22111'])
     }else{
       sides(2,5,['....25432','...355543','..45W5443','.34554322','.34543211','3443321b','44gygb','.yb21','..32','.23']);
       if(form===3||form===6)sides(3,6,['...yywg','..bygb','..y4b','.g5b','ywb','b']);
       if(form===5)sides(3,11,['.321','..RRr','..Rrr','.rRrr','.rRr1','rRRr1','rRrr1','rRrr1','rRr11','rRr11','rRr11','rRr12','ygbyb','b.1..']);
       if(mail)sides(3,11,['..21','.3211','.2321','23231','32321','23231','bgbdy'])
     }
     if(form===3)sides(4,8,['...W','..wy','wygb','gb43','..y43','..gw53','...gwy3','....bggg']);
     if(form===2)sides(7,3,['.....11','....343','...3542','..35421','.354211','3542211','3221111']);
     if(tier>0)sides(8,12,['y','byg','.byg','..by','...bg']);
     if(tier>1)sides(3,7,['...w4','..yg','.g4','y4','g']);
     if(tier===4)sides(1,12,['y','g4','b43','.b43','..bg']);
     stone(13,form===4?9:12);
     if(tier>=2)tile(12,17,['.w.','y4b','.b.'])
   }
   function jewel(){
     for(let i=0;i<8;i++){
       const x=4+i,y=2+Math.round(Math.sqrt(i)*3);
       for(const u of [x,26-x]){set(u,y,'y');set(u,y+1,'b');if(i%2===0)set(u+1,y,'g')}
     }
     if(tier>=3)sides(4,3,['.y','.g','.g4','..g','..y4','..by','...b']);
     tile(11,7,['.ygy.','yb1gy','gb1bg','.ybg.']);
     if(form===0||form===1||form===9){
       oval(13,17,9,8,'d');oval(13,16,9,8,'g');oval(13,15,8,7,'y');oval(13,16,7,7,'1');
       oval(13,16,6,6,'3');oval(12,14,5,4,'4');oval(11,13,3,2,'5');
       if(form===0){
         tile(9,11,['....d....','...dyb...','..dywyb..','.dyg4gyb.','dybbbbygg','..dw4yb..','...bgg...','...byb...','....g....','....b....'])
       }else if(form===1){
         oval(13,16,7,4,'1');oval(13,16,6,3,'5');oval(13,16,3,3,'3');
         oval(13,16,1,3,'x');set(12,15,'W');set(11,15,'W')
       }else{
         tile(7,11,['.rrr.....rrr.','rRRRr...rRRRr','rRWWRr.rRWWRr','rRWRRRrRRRRRr','rRRRRRRRRRrrr','.rRRRRRRRrrr.','..rRRRRRrrr..','...rRRRrrr...','....rRrrr....','.....rrr.....','......r......'])
       }
     }else if(form===2){
       oval(13,17,9,8,'2');oval(13,16,9,8,'4');oval(13,15,8,7,'5');
       oval(16,14,7,7,'3');oval(17,13,7,7,'');
       shine(16,14,3);shine(22,9,1)
     }else if(form===3){
       for(let j=0;j<16;j++){
         const w=[0,1,1,2,3,4,5,5,6,6,6,5,4,3,2,0][j],y=9+j;
         line(13-w,y,13+w,y,'2');line(13-w,y,13,y,'4');set(13-w,y,'5');
         if(w>1){set(14,y,'3');set(13+w,y,'g')}
       }
       tile(8,15,['..W','..W','.W5','WW5','55']);tile(13,21,['...5','..5','.44'])
     }else if(form===4){
       oval(13,12,6,5,'2');oval(13,12,6,4,'4');oval(13,12,4,3,'y');oval(13,12,3,2,'');
       tile(11,16,['.w43','..w3','..y3','..w4gyg','..w344b','..y3','..y3ygb','..y443b','.by3','..b2']);
       stone(13,10)
     }else if(form===5){
       tile(10,8,['..ygy..','.yw54b.','..y43..','..y43..']);
       sides(4,11,['.g....g4','ygbgbyw4','w5555444','y4444332','bg333222','.b...bg3','......y4','......w4','......y4','......y4','......y3','.....yg3','....by44','.....by3','......bb']);
       line(13,11,13,25,'4');line(14,11,14,24,'3');line(13,15,13,22,'5');stone(13,13)
     }else if(form===6){
       for(let j=0;j<6;j++){
         const a=j*Math.PI/3,x=13+Math.round(Math.cos(a)*5),y=16+Math.round(Math.sin(a)*5);
         oval(x,y,4,4,'1');oval(x,y-1,4,3,'3');oval(x,y-2,3,2,'4');set(x-1,y-2,'5')
       }
       oval(13,16,5,5,'1');oval(13,15,4,4,'4');oval(13,16,3,3,'2');stone(13,16)
       tile(7,8,['.4W553...45','.5...24.4WW','....32.3','....3','..34','45','W'])
     }else if(form===7){
       for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){
         const a=Math.max(Math.abs(x),Math.abs(y)),b=Math.min(Math.abs(x),Math.abs(y));
         const diagonal=a<=6&&a-b<=Math.round(3-.5*a);
         if(!diagonal&&a+2*b>9)continue;
         const c=diagonal?(x*y<0?'g':'y'):b===0?'5':a+2*b>7?'g':Math.abs(x)>Math.abs(y)?(y<0?'4':'2'):(x<0?'4':'2');
         set(13+x,16+y,c)
       }
       oval(13,16,4,4,'1');oval(13,16,3,3,'y');
       stone(13,16)
     }else{
       sides(6,8,['.ywwyyg','ygggggy','.g45554','.b25554','..b2444','..b2444','...b244','....b23','.....b2','....bb4','...b145','..b1434','..b1443','.b14544','.b45444','ygggggy','.bbbbbb'])
     }
     if(tier>=2)sides(3,10,['y.','b4','b3','.b']);
     if(tier===4)sides(3,19,['y4','g43','.g4','..yg'])
   }
   function helmet(){
     // Couronne évidée, velours rouge et cabochon.
     if(form===1){
       sides(2,4,['.......yggb4','......wggb32','.....wggb321','....ygbd1111','...wgdrrRRRR','..ygdrrRRRRR','.ygdrRRRRRRR','ygdrRRRRRRrr','gdrRRRRrrrdd','gdrRRrrddg44','bgdddgg44444','.g4445555www','.b5544433333','.bg333222222','..byyyggggby','..1b44322211','..1b24455444','...kbg4555ww','....1bgggggy']);
       sides(2,4,['.w.........w','.yy...w...wy','.yg...yg..yg','wyy..wygy.y4','y4b..y4b.y54','g4by.y4by54g','g3bgwy34443g','g344g334332b','g343333222by','by433222bgyw','.gyyygggyww5','.bg344444333','..g3g333ygby','..bwyggggyyg','..by44332222','...gggyyyyyw']);
       sides(5,15,['.w','w4g','.b']);
       tile(10,9,['...w...','..wyb..','.ywRrb.','ywWRRrb','gRWRRrb','.gRrrb.','..grb..','...b...']);
       return
     }
     // Croissant de lune posé sur le bandeau du diadème.
     if(form===3){
       sides(1,7,['w','54','544','3544','24554g','2.3554g','.W.4554g','.542445444','.3555yyy5555w','..354ggg44445','..w43324g3334','...44432bg432','....4g331bggy','.....g43221bg','.....b4byb1.b','.....b3.d...g','......b.....4']);
       oval(13,10,6,6,'2');oval(13,9,6,6,'4');oval(13,9,5,5,'5');oval(15,7,5,5,'');
       tile(8,6,['.W','W5','W','W5','.55','..55']);
       shine(16,7,2);stone(13,18);tile(12,21,['.y','y5b','g4b','.b']);
       return
     }
     if(form===6)tile(8,1,['.....rRRRRRrrr','...rRRwwRRRRRrrr','..rRRwRRRRrrrRRrr','.rRRRRrrrd...rrRr','rRRRrrdd.......rR','RRRrd...........r','RRrd','rrd']);
     if(form===2)sides(10,2,['...W','..54','..54','.543','5433']);
     const top=form===6?8:5;
     // Coiffe en acier avec une arête, lumière venant du haut à gauche.
     oval(13,top+8,9,8,'2');oval(12,top+7,8,7,'3');
     oval(11,top+6,7,6,'4');oval(9,top+5,4,4,'5');oval(8,top+4,2,2,'W');
     sides(2,12,['..32232','..3322211111','.g4321111111','yg421xxxxxxx','b3421xxxxxxx','g3421xxxxxxx','.b431xxxxxxx','..g421xxxxx1','..g4321xxx12','..b4332xxx23','..b4y43xxx34','...bb4gxxxg4','.....bgxxxg4','......b...bd']);
     tile(12,top,['.y','y54','y54','y43','y43','y43','g42','g42','g42']);
     if(form===0||form===6){
       sides(3,10,['..b...b','..gg..gb','..544334gg','.w55443333','.4444yyygg5','wggbgggbyw5','g34kxxxxxg4','y44kxxxxxg4','.g4kxxxxxg3','.3421xxxxg2','.g343xxxxbg','.g2442','.b244g','..gggy','....bb']);
       tile(12,14,['y54','y43','g43','g43','g32','g32','bg2','.b']);
       if(form===6){
         sides(2,9,['..w','..yy','..yg4','..y54g','...y54g','..gg554g','.gybggggg','y54gbxxyyg','g44bxxxxbg','b34byxxxxg','.gygyy','.bgyyg','..bygyg','...g4gg','...g43yg','....b34y','.....bgg']);
         stone(13,12)
       }
     }else{
       // Visière, fentes de ventilation et mentonnière.
       sides(3,11,['.2443333322','.4555444333','.bg44333222','244yyyyyggg','g4kxxxxxxxx','b3211xxxxxx','.b443322222','.1445544445','..b34432234','..b24143134','...b4143134','...b3133124','....b333224','.....byyyg4','.......bggy']);
       if(form===2){
         sides(7,4,['.....54','....543','...5432','..54321','.543212','..22223','...2223','....223','.....g4']);
         tile(12,17,['.54','554','543','543','432','432','432','32']);
       }
       if(form===5){
         sides(4,5,['....wwwyyy','...wWWWwyg','..wWWWwyyg','.wWWwwyygg','wwwwwyyggb','wwgyyyyggg','wyyyggggbg','w55wwwwwww','ygbb333334','wyyggggggy','bxxxxxxxxx','gg111111bb','byyyyyyygw','.g34333gyw','.bybybygww','.bybybygww','..gbgybgww','..gbggbgwy','...ggggbyy','....ggggbw','......bbgy']);
         sides(1,11,['..w','.wy','wy4','y44b','g3yb','by4b','.gb','.b']);
         sides(6,7,['..455554','.4gg4443','45..3443','5...g443','...gy44g','..yygggg']);
         stone(13,9)
       }
       if(form===4||form===7){
         sides(6,5,['....PP44','...P4432','..P33PN2','.P33PNN2','P33PNN12']);
         sides(3,8,['...P1113222','..P1NN12334','.P1NNN12334','.1NNN123343','.NNN1233432','1P443333211','1NNP5544211','NPPNNP55421','1PNNNNNP543','.1NNxxxxP53','.P1NNrrxx14','.1PNNN1Rr14','.P1PNNNN143','.PN1PNNP343','..PN1P1P343','..NPN1NP343','...NPN1P343','....NP.1P32','........N12']);
         tile(12,15,['.y.','y4b','54b','54b','43b','43b','32b','22b','12b','.1.','.1.']);
         if(form===4){
           sides(1,2,['.P','.P1','.P4N','..P4N','P.P43N','P1.433N','P4N3432N','.P4P4321N','.P44P4321','..P3444432','P.NP3444432','P4.NPP344443','N34PNNPP3444','.NP444NNPP34','..NPP344NNPP','...NNP344N','....NNP33','.....NNP']);
           tile(11,16,['..w..','.wyb.','wyygb','yyygg','gyygb','byygb','.ygb.','.ggb.','..b..']);
         }else{
           sides(1,2,['...w','..w4','.w3','.532','w431','5431','4321','53221','24321b','14332bg','134433gb','.1334gyb','..123gb','...1bb']);
           stone(13,12)
         }
       }
     }
     if(tier>=2&&form!==4)sides(3,16,['w','yb','b']);
     if(tier===4&&[0,2,6].includes(form))stone(13,11)
   }
   function boots(){
     // Deux pieds en décalage. Le revers, les sangles et la pointe font
     // partie de la même botte, y compris au pied le plus éloigné.
     const shade={W:'5',w:'y',5:'4',4:'3',3:'2',y:'g',g:'b',b:'d',R:'r',I:'C',C:'i'};
     function boot(x,y,back){
       function part(dx,dy,rows){
         tile(x+dx,y+dy,back?rows.map(s=>s.replace(/[Ww543ygbRIC]/g,c=>shade[c])):rows)
       }
       part(0,0,['.xxxxxxx','x5433332x','x4532212x','x4432212x','.3421212x','.2243221x','.1423221x','.1433221x','.b433221x','.b3432211x','.b33222111x','.1332212221x','.14432123221x','x34543211143321x','x344332123455443x','x322111123444322x','xgggbbyygggyyygbx','xdddxxddddddddddx']);
       if(form===0||form===2||form===5){
         part(0,0,['.gyyyyggb','b4222211b','b4455432b','b4433322b','.gggyggg','.bgbbbbd','.gbgdgbd','.gbdgdbd','.gdbgggd','.bgbgggb','.bbybbgyb','.bgbyygbdg','.bgbygbdgggb']);
         if(form===2){
           part(0,0,['xP44PPNNx','xP445443x','xNP3333Nx','xPNN1NNNx','xPNN1NNNx','xNPNN11Nx','x54PPNN1x','x24554432x','x1134454P1','xPNNNN11N1','.P4PNN1NP1','.NP4PNNNNP1','.NNP34PNNNP1','.NPP434NNPP33','.PNN3333433P3344']);
           part(0,5,['P43','N4443','.N3333','.PNNN3','..P']);
           part(14,11,['..4','..4','..5','.44b','34gb']);
         }else if(form===5){
           part(-1,-2,['.y....R....y','.4y...Rw..yg','.34y.rRRrgyg','..r4yRwyr4yg','..R4454454g','..rR333343g','...bg4444g','...yrRRrRb','...gRRrrRg','...gRRrRrb','...bRRrrbg','...rRrbbg','..rRybrRr','..y4rrrRgg','.g43rrRRyRrr','..g2rRRrrRygrrR','..bgrrRRrrrRRR']);
           part(10,12,['....y','..y44g','.y4444g','yg43333']);
         }else{
           part(2,9,['..WWy','gggbbby','gbdgyyg','.y4ggb']);
           part(11,14,['4442','3333b']);
         }
       }else{
         part(0,0,['.wywyygyg','y45554443g','g23444433b','b123444321','.bgggyyyg','.y4455432b','.bg333332b','.g4555432b','.bg333332b','.g4534332b','.b34323222b','.g431322222b','.bybg43gggggb','.y4344gyg4454yb','.44332g433344443','.32221b322233332']);
         if(form===1){
           part(0,-2,['.w...w..w','..y..y..y','.y44yyg4gg','.g4yyRrygb','.bg4Rrr4gb','..gyyggyg','..gwyygby','..g4wygyg','..g44yygb','..gygygyb','..g44yygb','..gygygyb','..g44yygby','..byyyyybgy','..byygb4g4yg','..y4g444ggwyy','..g3b333bgywwygg']);
         }else if(form===3){
           part(1,0,['.wwwwyyg','wwWWwwygg','y4444433g','wWWwwyybg','.gyygbgd','.wwWwyygg','.g433322b','.wWWwwygg','.g444433b','.wWWwwygg','.ywgwygggg','.g4gy4gggyy','.bggy4wyywwwg','wyyyb4wwwwwwwy','wwwwygww4445443g','yyyygbgyyyyyyygg'])
         }else if(form===4){
           part(-2,-2,['P....P','P4...PP','P43..P4P','N343.P44P44g','.P344P4443Ng','.NPP4443NNNg','P.NNP344PNN','.P34PNP43NN','.NP3443PNNN','..NPP34PNNN','...NP443NNN','P...NP43PNN','P3PNNNP34NN','.NP334433NNN','..NPP33PNNNNP','...NNPNNPNNNNP44','...NNNNPNNNP34443','...PPNNNNNPP33NPPg']);
         }else if(form===6){
           part(-1,-2,['...I....W','...I4..WI..I','.W.I4I.II.4I','.I4WIiICi44','.CiII4I4CCi','..i4IiIiiC4','...iIii44i','...WI4CC4i','...iI4CC4i','...WIi4C4i','...ICi4CC4','...4iii4C4','...iWI4i4Ci','...Ii4CC4iC4','..iI4Ci4C44CI','..i4CC4i4C44CII','..I4iiCi4iiI4ICI']);
         }else if(form===7){
           part(-2,-2,['w','w5','y55','g545','b4455','gy4455','.y5445g','wgy5445g','y55y544g','.y45554g','..yg54gg','..wy4gg','...ygb']);
           part(11,12,['..w','.ywyg','w5444g','yg4333'])
         }
       }
       if(tier>=2||form===1||form===7)stone(x+6,y+(form===2?7:3));
       if(tier===4)part(5,12,['.w','y4g','.b'])
     }
     boot(9,4,true);boot(3,8,false);
   }
   function ring(){
     // Bord intérieur, chanfreins et reflets du jonc.
     const silver=[1,3,5,6].includes(form);
     oval(13,16,10,9,silver?'1':'d');oval(13,15,10,9,silver?'3':'g');
     oval(13,14,10,8,silver?'5':'y');oval(13,15,9,8,'3');
     oval(13,16,8,7,'1');oval(13,17,8,6,silver?'3':'g');
     oval(13,17,7,6,silver?'5':'w');oval(13,17,7,5,'');
     sides(3,12,['.5','54','4','35','34','24','23','.34','.3W5','..345','...3444','.....33333']);
     tile(4,18,['.W','W5','..55','...5544']);
     if(tier>=2)sides(3,12,['.wyg','y43g','g43b','gyb']);
     if(tier===4)sides(1,8,['y','g4','g44','bg4','.g43','.bg3','..gb']);
     if(form===0){
       sides(5,5,['.......wy','......wy4','.....wy54','....wy554','..wyb5544','wy4bg4443','y44b33443','gggyg3332','...bgg32b','.....bgbg','......byy','........b']);
       tile(10,8,['..W5','.W543','W544332','.44322','..322','...2'])
     }else if(form===1){
       sides(4,6,['...P','.PP4','P44P','P4NP','N4PN','NPN1','P1N']);
       oval(13,9,6,7,'N');oval(13,8,5,6,'4');oval(13,8,4,5,'P');oval(13,9,4,4,'N');
       tile(9,5,['.W5','W5','5','4..1NN1','..1xxxN1','..1xxxN1','..1xxN13','...1NP3','....34'])
     }else if(form===2){
       sides(5,3,['..gwyyyyy','.y4555444','y44gggggg','g34gyywyw','yg3ggyg4g','yg3bgyygg','g43bg414g','g33bgbggb','b33by4444','bgygyyyyy','.byg43333','..bgggggg']);
       tile(8,5,['....wwy','wy..yyg..yw','yygwyRryyyg','.ygbRRrbyyg','.gyyRrryyg.','..ggggggg','..wwyygyg'])
     }else if(form===3){
       oval(13,9,7,7,'2');oval(13,8,7,6,'4');oval(12,8,6,6,'5');oval(15,6,6,6,'');
       tile(7,3,['....W5','..WW5','.W5','W5','W5','W5','.55','..544','...5444']);
       shine(15,7,2);shine(22,4,1)
     }else if(form===4){
       sides(3,4,['....3...wy4','....34.wy4b','.w..345g444','..gg3444333','...gyyyywww','..gy4444333','gy4444RRRRR','bg4433RrrrR','..by4333rr4','....bg44444','......byyyy']);
       oval(13,10,6,3,'R');oval(13,10,4,3,'4');oval(13,10,1,3,'x');
       tile(10,8,['WW5','W5']);set(15,12,'W')
     }else if(form===5){
       oval(13,9,7,6,'N');oval(13,8,6,5,'3');oval(13,8,5,4,'4');oval(12,7,3,3,'5');
       for(let j=0;j<3;j++)tile(6+j*5,j===1?2:4,['..P44N','.P4PNN','P4PNN.','P4NN','4PN','PNN','PP1','.P43','..P54','...P4']);
       sides(4,10,['.PN','NP4','N4P','.N4','.NN'])
     }else if(form===6){
       for(let i=0;i<6;i++){
         const a=i*Math.PI/3,x=13+Math.round(9*Math.cos(a)),y=9+Math.round(8*Math.sin(a));
         line(13,9,x,y,'i',1);line(13,9,x,y,'I');set(x,y,'W')
       }
       tile(8,2,['.....W','....WIi','...WI4Ci','..WI44Cii','.WI4444Cii','.I54444Cii','I55444CCiii','I444CCCiiC4','.IiCCi44C4','.ICii44Ci','..Ii44C4i','...I4C4i','....ICi','.....i'])
     }else{
       for(let y=-7;y<=7;y++)for(let x=-8;x<=8;x++){
         const l=Math.abs(x),v=Math.abs(y);
         if(l+v>8||Math.min(l,v)>2&&l!==v)continue;
         set(13+x,9+y,l+v>6?'w':l===v?'g':l>v?(y<0?'5':'3'):(x<0?'4':'2'))
       }
       stone(13,9);sides(4,3,['w','gy','g4y','.g4g','.bg4'])
     }
   }
   [blade,armor,jewel,helmet,boots,ring][slot]();
   if(tier>0)shine([6,23,6,6,5,6][slot],[6,6,16,6,5,6][slot],1);
   if(tier>2)shine(slot===0?21:23,[16,21,21,21,14,21][slot],2);
   if(tier===4)shine(slot===0?11:4,slot===0?3:4,2);
   // Une bordure d’encre d’un pixel isole le sprite sur les fonds lumineux.
   return pixels.map((p,i)=>p||([i-size,i+size,i-1,i+1].some(j=>pixels[j])?'x':''))
 }
 function art(o,emptySlot){
   const empty=emptySlot!==undefined,slot=empty?Math.min(emptySlot,5):Loot.kind(o);
   const heritage=!empty&&!RPG.generated(o),tier=empty?0:heritage?Math.floor(o.id/3):o.tier;
   const form=empty?0:heritage?heirlooms[tier][slot]:o.name;
   const key=empty?'empty'+slot:heritage?'h'+o.id:slot+':'+tier+':'+form;
   if(!cache.has(key)){
     const colors=palette(heritage?RPG.items[o.id][2]:Loot.colors[tier]);
     // Même silhouette en acier mat pour les cases encore vides.
     if(empty){
       for(const [keys,gray] of [['x','#211926'],['k1dN','#43384a'],['b2rcP','#584f5e'],['3giR','#736d7c'],['4yC','#938c99'],['5wWI','#b3acb9']]){
         for(const k of keys)colors[k]=gray
       }
     }
     const pixels=paint(slot,form,tier),paths={};
     for(let y=0;y<size;y++)for(let x=0;x<size;){
       const color=pixels[y*size+x],a=x++;
       if(!color)continue;
       while(x<size&&pixels[y*size+x]===color)x++;
       paths[color]=(paths[color]||'')+'M'+a+' '+y+'h'+(x-a)+'v1h-'+(x-a)+'Z'
     }
     const svg='<svg class="itemArt" width="28" height="28" viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+
       Object.entries(paths).map(([k,p])=>'<path fill="'+colors[k]+'" d="'+p+'"/>').join('')+'</svg>';
     cache.set(key,{svg,colors,pixels})
   }
   return cache.get(key)
 }
 function draw(ctx,item,x,y){
   const a=art(item);
   if(!a.canvas){
     const cv=typeof document==='undefined'?new ctx.canvas.constructor(size,size):document.createElement('canvas');
     cv.width=cv.height=size;
     const c=cv.getContext('2d');
     a.pixels.forEach((p,i)=>{if(p){c.fillStyle=a.colors[p];c.fillRect(i%size,Math.floor(i/size),1,1)}});
     a.canvas=cv
   }
   ctx.drawImage(a.canvas,Math.round(x),Math.round(y))
 }
 return {icon:o=>art(o).svg,empty:slot=>art(null,slot).svg,draw}
})();
