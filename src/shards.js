/* Fragments d’âme. La physique est simulée à pas fixe, même hors champ.
   Les tirages sont indépendants des vagues, des cartes et du rafraîchissement. */
const Shards=(()=>{
 const {hypot,min,max,sin,cos,PI,imul}=Math,TAU=PI*2;
 const radii=[40,80,130,200],costs=[15,45,90],duration=1.5;
 const radius=r=>radii[r.loadout.magnet]*(r.magnetTime>0?2:1);
 const total=r=>r.earned+World.bonus(r)+r.collected;
 function upgrade(d,from){
   const cost=costs[from];
   if(!Number.isInteger(from)||from!==d.magnet||!cost||d.shards<cost)return false;
   d.shards-=cost;d.magnet++;return true
 }
 function init(r){
   if(!r.loadout||typeof r.loadout!=='object')return;
   if(r.crystals===undefined&&r.collected===undefined&&r.magnetTime===undefined){
     r.crystals=[];r.collected=0;r.magnetTime=0;
     if(r.loadout.magnet===undefined)r.loadout.magnet=0
   }
 }
 function toss(seed){
   let u=seed>>>0;
   return ()=>{
     u=(u+0x9e3779b9)>>>0;
     let v=imul(u^(u>>>16),0x21f0aaad);v=imul(v^(v>>>15),0x735a2d97);
     return ((v^(v>>>15))>>>0)/4294967296
   }
 }
 function drop(r,e){
   const rand=toss(r.seed^imul(e.id,0x68e31da4)^imul(r.loadout.area+1,0x3c6ef35f));
   const king=e.type==='king',boss=e.type==='boss',lot=rand();
   const n=boss?6:king?(lot<.45?2:3):lot<.30?0:lot<.85?1:2;
   const start=rand()*TAU;
   for(let j=0;j<n;j++){
     const a=start+TAU*(j+rand()*.16)/n;
     const length=boss?20+rand()*19:12+rand()*15;
     const value=(boss&&j<2)||rand()<(king?.24:.10)?3:1;
     const x=e.x,y=e.y;
     r.crystals.push({id:e.id*8+j,x,y,z:13,age:0,value,flight:-1,spin:rand()<.5?1:-1,
        ox:x,oy:y,dx:length*cos(a),dy:length*sin(a),duration:0,burst:boss})
   }
   return n
 }
 function attract(r,q,d){
   q.ox=q.x;q.oy=q.y;q.flight=0;
   q.duration=.39+min(.24,d/750);
   // La tangente initiale dépend de la position de chute. L'arrivée suit Néri.
   const a=Math.atan2(r.y-q.y,r.x-q.x)+q.spin*PI/2;
   const curl=min(30,14+d*.20);
   q.dx=cos(a)*curl;q.dy=sin(a)*curl
 }
 function move(r,q,dt,reach){
   q.age+=dt;
   if(q.flight<0){
     const u=min(1,q.age/.34),k=u*(2-u);
     q.x=q.ox+q.dx*k;q.y=q.oy+q.dy*k;
     // Brève éjection, petit rebond puis suspension au-dessus du sol.
     q.z=5+8*(1-u)+18*sin(PI*u);
     if(u<1)return false;
     const t=q.age-.34;
     q.z=5+(t<.14?4*sin(t*PI/.14):sin((t-.14)*4.7+(q.id??q.item.id))*1.6);
     const d=hypot(q.x-r.x,q.y-r.y);
     if(!q.burst&&d>reach)return false;
     attract(r,q,d)
   }
   q.flight+=dt;
   const t=min(1,q.flight/q.duration);
   const p=t*t*(3-2*t),twist=sin(PI*t),a=q.spin*t*3.65;
   q.x=q.ox+(r.x-q.ox)*p+(q.dx*cos(a)-q.dy*sin(a))*twist;
   q.y=q.oy+(r.y-q.oy)*p+(q.dy*cos(a)+q.dx*sin(a))*twist;
   q.z=5+11*p+12*twist;
   return t>=1
 }
 function step(r,dt){
   const reach=radius(r);
   r.magnetTime=max(0,r.magnetTime-dt);
   if(!r.crystals.length)return 0;
   let keep=0,amount=0;
   for(const q of r.crystals){
     if(move(r,q,dt,reach))amount+=q.value;
     else r.crystals[keep++]=q
   }
   r.crystals.length=keep;
   r.collected+=amount;
   return amount
 }
 // Cristaux et équipements partagent la trajectoire, mais leurs récompenses
 // et leurs listes de sauvegarde restent indépendantes.
 function validMotion(q){
   return !!q&&[-1,1].includes(q.spin)&&typeof q.burst==='boolean'&&World.contains(q)&&
      [q.x,q.y,q.z,q.age,q.flight,q.ox,q.oy,q.dx,q.dy,q.duration].every(Number.isFinite)&&
      q.z>=0&&q.z<=64&&q.age>=0&&q.age<=1e8&&Math.abs(q.dx)<=42&&Math.abs(q.dy)<=42&&
      q.ox>=0&&q.ox<=World.W&&q.oy>=0&&q.oy<=World.H&&
      (q.flight===-1?q.duration===0:q.flight>=0&&q.flight<q.duration&&q.duration>=.39&&q.duration<=.64)
 }
 function valid(r){
   if(!Array.isArray(r.crystals)||r.crystals.length>256||!Number.isInteger(r.collected)||
       r.collected<0||r.collected>2048||!Number.isFinite(r.magnetTime)||r.magnetTime<0||
       r.magnetTime>duration||![0,1,2,3].includes(r.loadout?.magnet))return false;
   const ids=new Set();
   for(const q of r.crystals){
     if(!validMotion(q)||!Number.isSafeInteger(q.id)||q.id<0||ids.has(q.id)||![1,3].includes(q.value))return false;
     ids.add(q.id)
   }
   return true
 }
 return {radii,costs,duration,radius,total,init,drop,move,step,valid,validMotion,upgrade}
})();
