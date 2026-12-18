/* Vesper · les habitants. Les coordonnées de chaque pose sont relatives
   à la chaussée. Le cycle de marche est indépendant de la simulation. */
const Villagers = (() => {
  const ink={
    x:'191529',b:'27213e',v:'43345a',u:'694975',
    n:'233455',d:'3d547b',s:'6284ae',i:'96c4db',w:'edeee4',
    a:'34404d',t:'216460',e:'349484',m:'76cab0',
    k:'582b44',r:'992f49',p:'d85249',f:'fd8b54',
    h:'623b42',c:'995437',o:'ce783e',g:'efaa4c',l:'ffe28c',
    j:'ad6162',q:'e99674',y:'ffd698',W:'fff5d5',
    V:'483970',P:'6550a0',U:'9b76ce',I:'ccacef'
  };
  const rgba=Object.fromEntries(Object.entries(ink).map(([k,c])=>[k,c.match(/../g).map(s=>parseInt(s,16))]));
  const row={basket:0,traveler:4,cat:8,guard:12};
  const width=32,height=44,base=41,ready=new Uint8Array(12*14);
  let atlas;
  function paint(kind,phase,walk,blink){
    const im=atlas.createImageData(width,height),pixels=im.data;
    const grid=new Array(width*height);
    const dot=(x,y,k)=>{grid[(y+base)*width+16+x]=k};
    function tile(x,y,rows){
      for(let j=0;j<rows.length;j++){
        const row=rows[j];
        for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(x+i,y+j,row[i]);
      }
    }
    const cat=kind==='cat',angle=phase*Math.PI/6,round=Math.round;
    const stride=walk?Math.cos(angle):0,sway=round(stride*2);
    const rise=walk&&Math.abs(Math.sin(angle))>.7?-1:0;
    const breath=!walk&&phase>6?-1:rise;
    if(cat){
      // La pointe de la queue décrit un arc retardé par rapport à la croupe.
      for(let j=0;j<8;j++){
        const x=-5-j,y=-6+rise-round(j*.78+Math.sin(angle-j*.35)*j*.32);
        tile(x,y,j>5?['y','w']:['g','o']);
        if(j>0&&j<7)dot(x,y+2,j%3?'c':'h');
      }
      for(let side of [1,-1]){
        for(let hip of [-4,3]){
          const sign=hip<0?side:-side;
          const x=hip+round(sign*stride*2.5),y=walk&&Math.sin(angle)*sign<-.5?-1:0;
          tile(hip,-5+rise,side>0?['hh','hc']:['co','og']);
          tile(round((x+hip)/2),-4,side>0?['hc','cc']:['og','oy']);
          tile(x,-3+y,side>0?['cc','cw','bii']:['og','oy','byw']);
        }
      }
      tile(-6,-8+rise,[
        '.ggcggcggo..','oggcggcgggw.','cgocgccgoyyw','cogggggooyyw','.cooyyyyyyw.','..ch...hcc..'
      ]);
      const head=-12+breath;
      tile(2,head,[
        'g.....g','ogy..yg','ojgocog','ogogcgg','cggogyy','coxygxy','coyyyyc','.cywwy.',
        '.krpl..','..l....'
      ]);
      if(!blink){dot(4,head+4,'x');dot(7,head+4,'x')}
      else {dot(5,head+5,'x');dot(8,head+5,'x')}
    }else{
      // Pied d'appui et pied libre décalés d'une demi-période.
      for(const side of [1,-1]){
        const step=side*stride,up=walk&&Math.sin(angle)*side<-.1?-round(Math.abs(Math.sin(angle))*2):0;
        const foot=walk?round(step*4):side*2;
        const leg=round((foot+side)/2)+(up<0?1:0);
        tile(leg-1,-10+rise,side>0?['nnnb','bnnb','bdnb','bnnb','bbbn','bnnn']:['bvvd','bvsd','bsvd','bvvd','bvvv','bbvv']);
        tile(foot-1,-6+up,side>0?['nhc','bhh','bhh','bhc.','bhcco','bbbbb']:['hoc','bhc','bhc','hho.','hcogc','bbbbb']);
      }
      if(kind==='basket'){
        // La marchande tient son panier de pommes à deux mains.
        const hem=round(stride);
        tile(-7+hem,-13+rise,[
          '....tteme....','...tteemmt...','..tteeiiwwi..','..teeewwwwi..',
          '..ttemwiwwy..','.tnteewiwwy..','.tntemwiwwy..','ntnteeiiiyy..',
          'nenmeegyyylg.','ndtemmmemete.','.nnntatttt...'
        ]);
        tile(-5,-19+breath,[
          '.iitwyly.','dwwttewe.','iiwetwgty','diwtewgty','dswttwgtg',
          'tswhhcolc','tteyyttte'
        ]);
        tile(-7,-28+breath,[
          '....iiwwwy..','..siwwyyllg.','.diwycoooogl','.diwcooogcolg',
          'nsiwoochccoc.','dswhocqqyycy.','ddhccjqyyxyy.',
          '.skoqqqyyxyyy','..hojqjjqyyq.','..cchhqqqqy..','..hoh.hit....'
        ]);
        if(blink)tile(2,-22+breath,['yy','xx']);
        tile(-6+hem,-18+breath,['diww','siwy','nsiw','ndsi','bdsi','.twyq','..jqyq']);
        tile(1+hem,-18+breath,[
          '...cggc..','..c...g..','..c.t.g..','.mteprgem','rppkprrpp',
          'kprkrrkpr','gglgglglg','hcoocogoc','.cococog.','.hccoco..','..hhhch..'
        ]);
        tile(-1+hem,-14+breath,['iqy','syq','nh.']);
      }else if(kind==='traveler'){
        // L'ourlet de la cape suit le pas avec un léger retard.
        for(let j=0;j<14;j++){
          const fold=round(j/14*((walk?-5:-2)+Math.sin(angle-j*.35)*1.45));
          tile(-5+fold,j-18+breath,[j===12?'iuugggug':'VPUPVPPV']);
        }
        tile(3-sway,-17+breath,['mm.','ety','tmq','etq','nml','.ll','.qq','.hy']);
        tile(-5,-19+breath,[
          '...VVPUUU.','..PUUgPPIg','..PPUgUUPg','.VPPgooUUl',
          '.VPPVtmmmg','VPPVhtemeg','VPPVhoocog','VPPVhbhglh',
          'VPVVhebbhn','VVVnteetet','VVndtmttet','.ndtttene.','..nnnygng.'
        ]);
        tile(-7,-29+breath,[
          '....PPUUII...','..PPUUUIIUI..','.VPUUIIUgggg.','.PPUUUlgUUPgl',
          'VPPUUgUPVbgll','VPPUgPVbxxbyy','VPUUgVxxyyyqy','VPUPgVxqyxyyy',
          '.PPUgVbqyxyyy','.VPPUgnhjqyyq','..VPUUgghqqq.','...VVPUUgggg.'
        ]);
        if(blink)tile(2,-22+breath,['yy','xx']);
        tile(-9,-17+breath,['.gggl','cocog','hccco','bvghc','hclyo','bchoo','hccco','.hhh.']);
        tile(-5+sway,-17+breath,[
          '.UUgo','PUgo.','PPen.','Vmet.','Veet.','Vtttm','Vnllg','.nqyy','..hqq'
        ]);
      }else{
        // La main du garde et sa lance gardent le même repère.
        const lance=8+round(stride),tip=-38+rise;
        tile(lance-2,tip,['..w..','..i..','.siw.','.siw.','dsiww','ndsiw','.dsi.','..g..','.ogl.']);
        for(let j=tip+9;j<-1;j++)tile(lance-1,j,['ho']);
        tile(lance-5,tip+9,['..kppg','.prrfh','rrk..c']);
        tile(-6,-20+breath,[
          '..nisiiwii..','.diwwwsiwiy.','.siwysisdwyi','ndsisdiysdys',
          'bndsdiiwsdiw','bndndsiisdsw','bddndssdiisi','bnnddddssiii',
          'nndbhoolgloo','ndbbhhcglhch','nnnddrppmrsd','nddskrrrksii',
          'ndsisrfrksdy','.nndkrrrknd.','....kolgk...'
        ]);
        tile(-5,-28+breath,[
          '....ssii...','..dsiwwwii.','.dsisiiwwiy','dsiiddiiwii',
          'dsisdsiwwyy','dsgggglggll','ndsdxbyxyxx','ndsdnsiwsyi',
          'bdsdbndisis','.nddnndsdid','..nkrrpppp.'
        ]);
        tile(-7+round(Math.sin(angle)),-32+breath,['..prffpf.','.rpfffrpg','kprrrkrpg','rpkk..kgl','rk.....g.','k......g.']);
        tile(-7+sway,-19+breath,[
          '..siiw','.siwwy','ddsiiy','nndssi','dgoggg','.ndsd.','.ndsi.','.ddiw.',
          '.nssw.','..bho.','..ndis','..bnds'
        ]);
        tile(5,-16+breath,['is..','ssdi','ndsi']);
        tile(lance-2,-15+rise,['.dw.','siiw','ndsi','.nd.']);
      }
    }
    // Une seule image par pose, ombre de contact et liseré compris.
    for(let i=0;i<grid.length;i++){
      let color=grid[i];
      if(!color&&(grid[i-1]||grid[i+1]||grid[i-width]||grid[i+width]))color='x';
      if(color){
        pixels.set(rgba[color],i*4);pixels[i*4+3]=255;
      }else{
        const r=((i%width-15)/9)**2+((Math.floor(i/width)-base)/(cat?1.5:2.5))**2;
        if(r<1){pixels.set(rgba.x,i*4);pixels[i*4+3]=r<.6?146:78}
      }
    }
    return im
  }
  function draw(ctx,kind,x,y,scale,t,dir=1,walking=true){
    // Une planche partagée, réservée au premier affichage. Deux rangées
    // par cycle (yeux ouverts ou fermés), sauf pour le casque du garde.
    if(!atlas){
      const sheet=typeof document==='undefined'?new ctx.canvas.constructor(width*12,height*14):document.createElement('canvas');
      sheet.width=width*12;sheet.height=height*14;
      atlas=sheet.getContext('2d')
    }
    const fps=walking?kind==='cat'?18:kind==='guard'?11:13:5;
    const phase=Math.floor(t*fps)%12;
    const blink=kind!=='guard'&&t%3.8>3.64;
    const strip=row[kind]+(walking?0:1)+(blink?2:0),key=strip*12+phase;
    if(!ready[key]){
      atlas.putImageData(paint(kind,phase,walking,blink),phase*width,strip*height);
      ready[key]=1
    }
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(x,y);
    ctx.scale(dir<0?-scale:scale,scale);
    ctx.drawImage(atlas.canvas,phase*width,strip*height,width,height,-16,-base,width,height);
    ctx.restore()
  }
  return {draw}
})();
