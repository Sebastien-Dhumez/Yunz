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
     r:'#af234b',R:'#ff4f67',c:'#068f9d',C:'#63fce6'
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
   if(slot===0)blade();else if(slot===1)armor();else jewel();
   if(tier>0)shine(slot===1?23:6,slot===2?16:6,1);
   if(tier>2)shine(slot===0?21:23,slot===0?16:21,2);
   if(tier===4)shine(slot===0?11:4,slot===0?3:4,2);
   // Une bordure d’encre d’un pixel isole le sprite sur les fonds lumineux.
   return pixels.map((p,i)=>p||([i-size,i+size,i-1,i+1].some(j=>pixels[j])?'x':''))
 }
 function art(o){
   const slot=o.id%3,heritage=!RPG.generated(o),tier=heritage?Math.floor(o.id/3):o.tier;
   const form=heritage?heirlooms[tier][slot]:o.name;
   const key=heritage?'h'+o.id:slot+':'+tier+':'+form;
   if(!cache.has(key)){
     const colors=palette(heritage?RPG.items[o.id][2]:Loot.colors[tier]);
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
 return {icon:o=>art(o).svg,draw}
})();
