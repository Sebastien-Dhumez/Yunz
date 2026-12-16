/* Carte de Vesper. Le fond gravé et le plan miniature ont chacun une seule
   feuille en cache. Les repères mobiles utilisent la projection du monde. */
const Atlas=(()=>{
  const {min,max,round,hypot,sin,cos,PI}=Math, TAU=2*PI;
  const paper=[null,null], dark='#1a0f1c',gold='#ffd581';
  const dim=['#22232b','#191b32','#2a1521','#152437','#17244a'];
  const pigments=[[135,94,58],[102,81,91],[143,72,48],[76,93,110],[64,91,144]];
  const project=p=>({x:640*p.x/World.W,y:360*p.y/World.H});

  function line(c,x,y,u,v,col,w=1){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function poly(c,points,col,edge='',w=1){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=col;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function circle(c,x,y,r,col,edge='',w=1){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function diamond(c,x,y,s,col,edge,w){
    poly(c,[x,y-s,x+s,y,x,y+s,x-s,y],col,edge,w)
  }
  function haze(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  // Lavis en aplats, avec strates d’altitude et grain du parchemin.
  function relief(c,area,mini,random){
    const w=mini?160:320,h=w*9/16,tex=document.createElement('canvas');
    tex.width=w;tex.height=h;
    const b=tex.getContext('2d'),img=b.createImageData(w,h),p=img.data;
    const grid=Float32Array.from({length:64*64},random);
    function noise(x,y){
      const i=(x|0)+64*(y|0),a=x%1,d=y%1;
      const s=a*a*(3-2*a),t=d*d*(3-2*d);
      const n=grid[i]+(grid[i+1]-grid[i])*s,m=grid[i+64]+(grid[i+65]-grid[i+64])*s;
      return n+(m-n)*t
    }
    const tone=pigments[area],mist=area===1?10:0;
    const high=(x,y)=>.55*noise(x,y)+.28*noise(x*2,y*2)+
                        .13*noise(x*4,y*4)+.04*noise(x*8,y*8);
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
      const n=high(i*7/w,j*7/w),edge=min(i,j,w-1-i,h-1-j)*320/w;
      const ridge=n*11%1,v=round((random()-.5)*12+(ridge<.09?10:ridge<.17?-7:0));
      const f=(.28+n*.65+v*.008)*min(1,.32+edge*.042)*(mini?.57:1);
      p[k++]=12+tone[0]*f;p[k++]=11+tone[1]*f;p[k++]=21+tone[2]*f+mist;p[k++]=255
    }
    b.putImageData(img,0,0);c.imageSmoothingEnabled=false;c.drawImage(tex,0,0,640,360);
    if(mini)return;
    const pen='#201421',light=area===4?'#b8eeff':'#edbc7e';
    // Massifs hachurés et bois à l’encre, uniquement sur la grande feuille.
    c.globalAlpha=.6;
    for(let i=0;i<380;i++){
      const x=random()*640,y=random()*360,z=high(x*7/640,y*7/640);
      if(z>.613){
        const s=6+random()*11;
        for(let j=-1;j<2;j++){
          const u=round(x+j*s),t=y+random()*6,m=s*(j?.68:1.15);
          poly(c,[u-m,t,u,t-m,u+m,t],dim[area],pen);
          poly(c,[u-m,t,u,t-m,u+1,t-m*.5],light+'65');
          line(c,u-m,t,u,t-m,light+'95');
          for(let k=1;k<m-1;k+=3)line(c,u+k,t-m+k+1,u+k*.5,t-1,light+'4a')
        }
      }else if(area===4&&z<.46){
        if(random()<.63)continue;
        const n=2+round(random()*3);
        let u=x,v=y;
        for(let j=0;j<n;j++){
          const a=u+4+random()*11,b=v+random()*16-8;
          line(c,u,v,a,b,'#9cc1ef63');
          diamond(c,u,v,j===0?2.3:1.5,'#cfffff');
          u=a;v=b
        }
      }else if(z<.46&&area===3){
        // Cheminées et rejets de suie le long des veines de minerai.
        for(let j=0;j<3;j++){
          const u=round(x)+6*j,t=round(y)+j,h=5+round(random()*11);
          c.fillStyle=pen;c.fillRect(u-2,t-h,5,h);
          c.fillStyle='#ff9f54';c.fillRect(u-1,t-h,3,1);
          line(c,u-1,t-h+2,u-1,t,light+'95');
          line(c,u,t-h-2,u+6,t-h-5,pen,2)
        }
      }else if(z<.46){
        for(let j=0;j<4;j++){
          const u=round(x+random()*17),t=round(y+random()*9),m=5+round(random()*5);
          c.fillStyle=pen;c.fillRect(u-1,t-4,2,4);
          poly(c,[u-4,t-2,u-2,t-6,u-3,t-6,u,t-m-3,u+3,t-6,u+2,t-6,u+4,t-2],dim[area],pen);
          line(c,u-3,t-4,u,t-m-3,light+'67')
        }
      }else{
        line(c,x,y,x+6,y-2,pen);line(c,x+3,y+1,x+8,y,light+'90')
      }
    }
    c.globalAlpha=1
  }
  function compass(c,x,y){
    c.save();c.translate(x,y);
    circle(c,0,0,27,'#1c10217d','#dbae6d');
    circle(c,0,0,23,'','#ce9d5a');
    for(let i=0;i<32;i++){
      line(c,0,-27,0,i%4?-24:-20,'#e5bf7e');c.rotate(TAU/32)
    }
    for(let i=0;i<8;i++){
      const h=i%2?17:i===0?37:32,s=i%2?3:5;
      poly(c,[0,-h,s,-s,0,0,-s,-s],i===0?'#d73642':'#deb16e',dark);
      poly(c,[0,-h,0,0,-s,-s],i===0?'#ff8b67':'#ffeba0');
      c.rotate(PI/4)
    }
    circle(c,0,0,5,'#791f31',gold,2);c.restore()
  }
  function frame(c){
    c.strokeStyle='#c6935b98';c.lineWidth=1;c.strokeRect(4.5,4.5,631,351);
    for(let i=0;i<4;i++){
      c.save();c.translate(i%2?640:0,i>1?360:0);c.scale(i%2?-1:1,i>1?-1:1);
      diamond(c,8,8,4,'#96243a','#efbb70');
      for(let j=0;j<2;j++){
        line(c,9,16,16,9,gold);line(c,16,9,36,9,'#a37b52');diamond(c,38,9,2,gold);
        c.transform(0,1,1,0,0,0)
      }
      c.restore()
    }
  }
  // Tours, murailles et clochers dessinés à l'échelle de la carte.
  function keep(c,p,i,area){
    c.save();c.translate(round(p.x),round(p.y)-5);
    const stone=['#90715c','#777091','#925452','#8b8ba0','#879ddd'][area],roof=['#681d30','#35335e','#861b32','#26324e','#204868'][area];
    const w=i===4?30:21,glass=area===1||area===4?'#8ae5ef':'#ffc566';
    const rect=(x,y,b,h,col)=>{c.fillStyle=col;c.fillRect(x,y,b,h)};
    function tower(x,h,b,spire){
      rect(x-b-1,-h-1,2*b+2,h,dark);rect(x-b,-h,b*2,h-5,'#402334');
      rect(x-b,-h,b,h-4,stone);rect(x-b,-h,1,h-5,'#dda36b');
      for(let y=-h+4;y<-9;y+=8){
        rect(x-2,y-2,4,6,dark);rect(x-1,y-1,2,4,glass)
      }
      if(spire){
        const top=-h-spire;
        poly(c,[x-b-3,-h-1,x,top,x+b+3,-h-1],roof,dark,1.8);
        line(c,x-b-2,-h-1,x,top,'#ecb26c',1);
        line(c,x,top+2,x+1,-h-2,'#ce705e',1)
      }else{
        rect(x-b-2,-h-3,b*2+4,5,dark);
        for(let k=x-b-1;k<=x+b;k+=5)rect(k,-h-4,3,4,stone)
      }
    }
    rect(-w,-15,2*w,12,dark);rect(-w,-15,2*w,3,stone);
    for(let k=-w;k<w;k+=6)rect(k,-18,3,3,stone);
    tower(-w+4,18+i*2,4,i===0?0:10);
    tower(w-4,20+i*2,4,i===0?0:10);
    if(area===4){
      const y=i===3?-41:i===4?-35:-27,r=i===4?15:10;
      tower(0,-y,r-2,0);
      circle(c,0,y,r,roof,dark,2);
      rect(-r,y,r*2,r,dim[area]);
      rect(-r-1,y,2*r+2,2,gold);
      for(const d of [-1,0,1]){
        line(c,0,y-r,d*r*.68,y-1,'#cca164',1);
        rect(d*5-1,y+4,2,5,glass)
      }
      if(i===4){
        haze(c,0,y+11,27,'#53e1ffdc');
        circle(c,0,y+11,9,dim[area],gold,1.5);
        circle(c,-1,y+11,6,glass);circle(c,1,y+9,5,roof)
      }
      if(i===0||i===3){
        line(c,-2,y-5,18,y-16,dark,7);
        line(c,-2,y-6,18,y-17,gold,3);
        line(c,15,y-20,20,y-12,gold,3)
      }else diamond(c,0,y-r-4,4,gold,dark,1);
    }else if(area===3){
      // L’abbaye et la chapelle gardent leurs flèches. Les fourneaux
      // se reconnaissent à leurs cheminées de fer et à l’éclipse finale.
      if(i===1||i===2)tower(0,32,8,17);
      else{
        for(let side of [-1,1]){
          const x=side*(i===4?15:7),h=i===0?30:37+side*2;
          tower(x,h,4,0);
          rect(x-6,-h-3,12,4,dark);rect(x-5,-h-2,10,2,'#ffb251');
          for(let y=-h+4;y<-15;y+=7)rect(x-5,y,10,2,'#bd6f3a');
          for(let j=0;j<4;j++)circle(c,x+3*j,-h-6-j*2,j+2,'#241925b0')
        }
        if(i===4){
          tower(0,43,7,0);
          haze(c,0,-49,26,'#ff8e31d9');
          circle(c,0,-49,12,'#ffc252',dark,2);
          circle(c,2,-51,10,dim[area])
        }
      }
      poly(c,[-12,-11,-12,-22,0,-31,12,-22,12,-11],dark,'#d08757',1.5);
      haze(c,0,-20,17,'#fc5e1cce');
      for(const x of [-5,0,5])rect(x-1,-23,3,9,'#ffd56a')
    }else if(i===4){
      tower(-13,31,4,16);tower(13,31,4,16);tower(0,39,7,21)
    }else{
      tower(0,27+i*2,7,i%2?14:0);
      if(!(i%2)){
        line(c,0,-29-i*2,0,-47-i*2,dark,2);
        poly(c,[0,-47-i*2,-16,-45-i*2,-12,-42-i*2,-16,-39-i*2,0,-40-i*2],'#bb3445',dark);
        line(c,-13,-45-i*2,0,-47-i*2,'#ffb372')
      }
    }
    c.restore()
  }
  function backdrop(r,mini){
    const area=r.loadout.area,key=[area,r.seed,r.route].join('/'),id=+mini;
    if(paper[id]?.key===key)return paper[id];
    let seed=(r.seed^((area+1)*0x2454e3))>>>0;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const sheet=document.createElement('canvas');
    sheet.width=mini?224:640;sheet.height=mini?126:360;
    const c=sheet.getContext('2d'),places=World.places(r).map(project),chests=World.chests(r).map(project);
    const roads=World.paths(r).map(([a,b])=>[project(a),project(b)]);
    c.scale(sheet.width/640,sheet.height/360);c.lineJoin='round';c.lineCap='round';
    relief(c,area,mini,random);
    if(!mini){
      for(const p of places)haze(c,p.x,p.y,51,'#f1bc6960');
      // Placer la rose dans le coin le moins occupé par les repères.
      const marks=places.concat(chests,places.map(p=>({x:p.x,y:p.y-52})));
      let best=-1,corner;
      for(const x of [51,589])for(const y of [55,305]){
        const d=min(...marks.map(p=>hypot(x-p.x,y-p.y)));
        if(d>best){best=d;corner=[x,y]}
      }
      compass(c,...corner);frame(c)
    }
    // Deux tronçons joignent chaque paire de places. Les chemins secondaires
    // menant aux coffres restent en pointillé pour distinguer les bifurcations.
    const n=(places.length-1)*2;
    function routes(part,layers){
      c.beginPath();
      for(const [p,q] of part){c.moveTo(p.x,p.y);c.lineTo(q.x,q.y)}
      for(const [color,width,dash] of layers){
        c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.stroke()
      }
      c.setLineDash([])
    }
    routes(roads.slice(n),mini?[['#86694e',5,[]]]:
      [['#311c26ba',5,[]],['#ceb699',2.5,[3,5]]]);
    routes(roads.slice(0,n),mini?[[dark,15,[]],['#e3b46e',8,[]]]:
      [['#2f1821b0',9,[]],['#bf874c',5,[]],['#ffdf95',2,[]]]);
    if(!mini)places.forEach((v,i)=>keep(c,v,i,area));
    return paper[id]={sheet,places,chests,key}
  }
  function chest(c,p,found,mini){
    const x=p.x,y=p.y,brass=found?'#82777c':'#ffbc47';
    if(mini){c.fillStyle=dark;c.fillRect(x-13,y-13,26,26);c.fillStyle=brass;c.fillRect(x-9,y-9,18,18);return}
    c.save();c.translate(x,y);c.globalAlpha=found?.72:1;
    const wood=found?'#48404d':'#9a4826';
    c.fillStyle=dark;c.fillRect(-12,-7,24,16);c.fillRect(-10,-10,20,19);
    c.fillStyle=wood;c.fillRect(-10,-6,20,13);
    c.fillStyle=brass;c.fillRect(-9,-8,18,3);c.fillRect(-10,-1,20,2);
    for(const s of [-9,6])c.fillRect(s,-6,3,13);
    c.fillStyle=dark;c.fillRect(-4,-2,8,6);
    if(found)c.fillRect(-10,-4,20,4);
    else{c.fillStyle='#ffec8e';c.fillRect(-2,-2,4,5);c.fillRect(-9,-8,8,1)}
    c.restore()
  }
  function site(c,p,i,r,mini,player){
    const x=p.x,y=p.y,step=i+1,done=step<r.room||step===r.room&&r.completed,goal=step===r.room&&!done;
    const tint=goal?'#ffdc62':done?'#a1cf99':'#bfa3a8';
    if(mini){
      if(goal)circle(c,x,y,27,'#961734',tint,7);
      diamond(c,x,y,goal?18:16,tint,dark,4);return
    }
    if(goal)haze(c,x,y,37,'#ffb235ba');
    // Dégager le numéro du lieu si le personnage se trouve sur ce même repère.
    let v=y;
    if(hypot(player.x-x,player.y-y)<30){
      // Garder les silhouettes visibles au-dessus des numéros.
      v=y+36;
      if(player.y>y+8&&Math.abs(player.x-x)<25)v=y+55;
      line(c,x,y,x,v,dark,5);line(c,x,y,x,v,tint,2);
      diamond(c,x,y,6,tint,dark,2)
    }
    const bg=goal?'#911c35':done?'#263f39':'#271d2d';
    if(goal){
      diamond(c,x,v,24,'#661d31','#ffe490',2);
      circle(c,x,v,18,'#561c2a',dark,2)
    }
    circle(c,x,v,16,bg,dark,4);circle(c,x,v,15,'',tint,2);
    c.fillStyle=goal?'#ffebac':done?'#d3ffcb':'#edd5c2';
    c.font='bold 22px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText(String(step),x,v+1)
  }
  function draw(canvas,r,mini=false,cam){
    const c=canvas.getContext('2d'),map=backdrop(r,mini),p=project(r);
    c.save();c.scale(canvas.width/640,canvas.height/360);
    c.lineJoin='round';c.drawImage(map.sheet,0,0,640,360);
    if(cam){
      const a=project(cam),w=cam.w*640/World.W,h=cam.h*360/World.H;
      c.fillStyle='#6befff17';c.fillRect(a.x,a.y,w,h);
      c.lineWidth=mini?4:1.6;c.strokeStyle='#abfbff91';c.strokeRect(a.x,a.y,w,h)
    }
    map.chests.forEach((v,i)=>chest(c,v,(r.found&(1<<i))!==0,mini));
    map.places.forEach((v,i)=>site(c,v,i,r,mini,p));
    const raven=Contracts.anchor(r);
    if(raven){
      const {x,y}=project(raven);
      circle(c,x,y,mini?20:19,'#35192d','#ffdd75',mini?5:2);
      Raven.draw(c,x,y,0,{scale:.87,reduced:true,low:true})
    }
    for(const e of r.enemies){
      const q=project(e);circle(c,q.x,q.y,mini?9:5,'#ff4245','#4f0e24',mini?3:2)
    }
    // Une étoile de la couleur du faisceau. Légèrement décalée lorsqu’elle
    // serait masquée par le losange du héros sur la miniature.
    const markers=[];
    for(const q of (r.ground||[]).filter(Loot.waiting).sort((a,b)=>a.item.tier-b.item.tier)){
      const pos=project(q),d=hypot(pos.x-p.x,pos.y-p.y)||1;
      const gap=mini?32:17,s=mini?17:9,tone=Loot.colors[q.item.tier];
      let x=pos.x,y=pos.y;
      if(d<gap){
        x=max(s,min(640-s,p.x+(x-p.x)*gap/d));
        y=max(s,min(360-s,p.y+(y-p.y)*gap/d))
      }
      // Sur la grande carte, séparer les étoiles proches d'un même lieu.
      // La liste affiche toujours les distances réelles.
      if(!mini&&markers.some(m=>hypot(m.x-x,m.y-y)<14)){
        for(let i=0;i<8;i++){
          const a=i*PI/4,u=x+17*cos(a),v=y+17*sin(a);
          if(u<s||u>640-s||v<s||v>360-s||hypot(u-p.x,v-p.y)<gap||markers.some(m=>hypot(m.x-u,m.y-v)<14))continue;
          x=u;y=v;break
        }
      }
      markers.push({x,y});
      const a=s*.34;
      poly(c,[x,y-s,x+a,y-a,x+s,y,x+a,y+a,x,y+s,x-a,y+a,x-s,y,x-a,y-a],tone,dark,mini?4:2);
      if(!mini)circle(c,x,y,1.8,'#fff')
    }
    const s=mini?20:11;
    const x=max(s,min(640-s,p.x)),y=max(s,min(360-s,p.y));
    diamond(c,x,y,s+1,dark,dark,mini?6:3);
    diamond(c,x,y,s-1,'#23ddff','#e1ffff',mini?4:2);
    if(!mini)diamond(c,x,y,4,'#193255');
    c.restore()
  }
  return {draw}
})();
