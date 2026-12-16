/* Un secteur est un paysage continu. Les coordonnées de jeu, du décor et de
   l’atlas sont identiques. Les tracés restent stables pendant la sauvegarde. */
const World=(()=>{
 const W=3840,H=2160;
 const point=([x,y])=>({x,y});
 const maps=[
   // Places principales puis points d'intérêt facultatifs, associés à une route.
   [[[435,1610],[1140,1010],[2010,1440],[2640,695],[3380,470]],
    [[350,845,0],[1040,365,1],[1470,1860,1],[2100,630,2],[2910,1540,3],[3510,1150,3]]],
   [[[495,535],[1280,1110],[1990,535],[2710,1210],[3380,1625]],
    [[340,1380,0],[880,1830,1],[1550,335,1],[2220,1420,2],[2940,415,3],[3500,945,3]]],
   [[[440,1355],[1180,625],[2010,1070],[2750,1565],[3400,705]],
    [[365,520,0],[1055,1820,0],[1770,340,1],[2200,1830,2],[2670,575,2],[3520,1640,3]]],
   // Forges de l’Éclipse. La dernière rampe remonte vers le cœur au nord-est.
   [[[440,685],[1240,1480],[1990,760],[2770,1190],[3360,520]],
    [[350,1470,0],[1180,380,0],[1810,1810,1],[2160,1440,2],[2560,355,2],[3420,1640,3]]],
   // L’Observatoire suit les cinq étoiles d’une constellation en W.
   [[[450,520],[1150,1510],[1920,835],[2670,1540],[3370,450]],
    [[335,1410,0],[1115,370,0],[1740,1820,1],[2240,360,2],[2760,735,3],[3465,1585,3]]]
 ].map(([ps,cs],area)=>{
   const places=ps.map(point),chests=cs.map(point),paths=[];
   const branches=[];
   for(let i=0;i<4;i++){
     const a=places[i],b=places[i+1],dir=(i+area)%2?-1:1;
     const j={x:(a.x+b.x)*.5+dir*56,y:(a.y+b.y)*.5+dir*77};
     paths.push([a,j],[j,b]);branches.push(j);
   }
   cs.forEach(([x,y,i],k)=>{
     let start=branches[i],a=places[i],b=places[i+1];
     if(Math.hypot(a.x-x,a.y-y)<Math.hypot(start.x-x,start.y-y)*.72&&Math.abs(a.x-x)>310)start=a;
     if(Math.hypot(b.x-x,b.y-y)<Math.hypot(start.x-x,start.y-y)*.72&&Math.abs(b.x-x)>310)start=b;
     let bend={x:Math.round((start.x+x)/2)+((k%2)?72:-72),y:Math.round((start.y+y)/2)};
     paths.push([start,bend],[bend,chests[k]]);
   });
   return {places,chests,paths}
 });
 const places=r=>maps[r.loadout.area].places;
 const paths=r=>maps[r.loadout.area].paths;
 const chests=r=>maps[r.loadout.area].chests;
 const goal=r=>places(r)[r.room-1];
 function nearPath(r,x,y){
   let d=Infinity;
   for(let [a,b] of paths(r)){
     let X=b.x-a.x,Y=b.y-a.y,k=Math.min(1,Math.max(0,((x-a.x)*X+(y-a.y)*Y)/(X*X+Y*Y)));
     const dx=x-(a.x+k*X),dy=y-(a.y+k*Y);
     d=Math.min(d,dx*dx+dy*dy)
   }
   return Math.sqrt(d)
 }
 // Pour aller au coffre, contourner la place active sans en franchir le
 // seuil (92). La couronne reste sur les pavés. Chaque corde de 45° au
 // plus laisse de la marge pour couper un virage au changement de repère.
 function bypass(r,via,destination){
   const hub=goal(r),radius=160,result=[];
   const bearing=p=>Math.atan2(p.y-hub.y,p.x-hub.x);
   let a=r,through=false;
   for(const b of [...via,destination]){
     if(b===hub){through=true;continue}
     // Un départ hors chemin peut aussi couper la place sans passer
     // par le nœud central. Contrôler le segment, pas seulement ses bouts.
     const dx=b.x-a.x,dy=b.y-a.y;
     const t=((hub.x-a.x)*dx+(hub.y-a.y)*dy)/(dx*dx+dy*dy||1);
     if(through||t>0&&t<1&&Math.hypot(a.x+t*dx-hub.x,a.y+t*dy-hub.y)<110){
       const start=bearing(a),turn=bearing(b)-start;
       const arc=Math.atan2(Math.sin(turn),Math.cos(turn));
       const n=Math.max(1,Math.ceil(Math.abs(arc)/(Math.PI/4)));
       for(let i=0;i<=n;i++){
         const angle=start+arc*i/n;
         result.push({x:hub.x+radius*Math.cos(angle),y:hub.y+radius*Math.sin(angle)})
       }
     }
     through=false;a=b;
     if(b!==destination)result.push(b)
   }
   return result
 }
 // Les itinéraires guidés privilégient le réseau de chemins. On peut le
 // rejoindre depuis n’importe quelle position, y compris après une reprise.
 function guide(r,index=null){
   // Les coffres sont numérotés de 0 à 5. Les pièces ont un identifiant
   // supérieur ou égal à 18 et un point de chute fixé dès leur apparition.
   if(index===6){
     const end=Contracts.anchor(r);
     return end?{...end,raven:true,via:bypass(r,[],end)}:null
   }
   if(index>=Loot.FIRST){
     const q=Loot.target(r,index);
     if(!q)return null;
     const end={x:q.ox+q.dx,y:q.oy+q.dy};
     return {...end,gear:index,via:r.travel?bypass(r,[],end):[]}
   }
   const destination=index===null?goal(r):chests(r)[index];
   const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
   const edges=paths(r),open=new Set(edges.flat()),cost=new Map(),prev=new Map();
   for(const node of open)cost.set(node,dist(r,node)*1.8);
   while(open.size){
     let best;
     for(const node of open)if(!best||cost.get(node)<cost.get(best))best=node;
     if(best===destination)break;
     open.delete(best);
     for(const [a,b] of edges){
       const next=best===a?b:best===b?a:null;
       if(!next||!open.has(next))continue;
       const n=cost.get(best)+dist(best,next);
       if(n<cost.get(next)){cost.set(next,n);prev.set(next,best)}
     }
   }
   const via=[];
   for(let p=prev.get(destination);p;p=prev.get(p))via.unshift(p);
   while(via.length&&dist(r,via[0])<35)via.shift();
   return {...destination,chest:index,via:index===null?via:bypass(r,via,destination)}
 }
 function aim(nav,player){
   while(nav.via.length&&Math.hypot(player.x-nav.via[0].x,player.y-nav.via[0].y)<14)nav.via.shift();
   return nav.via[0]||nav
 }
 function count(r){let n=0,f=r.found&63;while(f){n++;f&=f-1}return n}
 const bonus=r=>10*count(r);
 // Avant la 0.3, les acteurs et les effets étaient tous en coordonnées d'arène.
 function migrate(r){
   if(r.found!==undefined||r.travel!==undefined)return;
   if(!Number.isInteger(r.room)||r.room<1||r.room>5||!maps[r.loadout?.area])return;
   const p=goal(r),dx=p.x-229,dy=p.y-155;
   const shift=o=>{
     if(!o||typeof o!=='object')return;
     if(Number.isFinite(o.x))o.x+=dx;
     if(Number.isFinite(o.y))o.y+=dy;
     if(Number.isFinite(o.tx))o.tx+=dx;
     if(Number.isFinite(o.ty))o.ty+=dy;
   };
   shift(r);
   for(let key of ['enemies','bullets','rings','echoes','sigil'])if(Array.isArray(r[key]))r[key].forEach(shift);
   r.travel=false;r.found=0
 }
 const contains=o=>o&&o.x>=0&&o.y>=0&&o.x<=W&&o.y<=H;
 return {W,H,places,paths,chests,nearPath,goal,count,bonus,migrate,contains,guide,aim};
})();
