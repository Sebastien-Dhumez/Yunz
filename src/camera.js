/* Un même cadre en unités du monde pour le décor, les acteurs et la carte. */
function createCamera(){
 const {min,max,round,floor}=Math;
 const frame={x:0,y:0,w:480,h:270};
 let w=0,h=0,ranged=false,ready=false,cx=0,cy=0;
 function layout(width,height,run){
   const mage=run?.loadout?.hero===2;
   if(!(width>0&&height>0)||(width===w&&height===h&&mage===ranged))return false;
   w=width;h=height;ranged=mage;
   if(ranged){
     // Portée de base de part et d'autre, avec 34 unités pour les silhouettes.
     // Plafonner le grand côté avec une échelle unique, même en écran partagé.
     const span=2*(Voyage.starRange(1,false)+34);
     const scale=max(min(w,h)/span,max(w,h)/1280);
     frame.w=max(1,round(w/scale));frame.h=max(1,round(h/scale))
   }else{
     const scale=h>=w?min(w/254,h/385):min(w/483,h/304);
     frame.w=min(920,round(w/scale));frame.h=min(780,round(h/scale))
   }
   ready=false;
   return true
 }
 function follow(r,dt,reduced){
   if(ranged){
     // Même arrondi que le sprite. Le point d'ancrage est à hauteur de tir,
     // indépendant de la direction, de la cible et de l'apparition du gardien.
     cx=round(r.x)-floor(frame.w/2);
     cy=round(r.y)-12-floor(frame.h/2)
   }else{
     // Pour Néri et Orin, conserver le cadrage partagé du duel en portrait.
     const boss=w<h&&r.room===5&&!r.travel?r.enemies[0]:null;
     const offset=boss?Voyage.clamp((boss.x-r.x)*.5,-frame.w*.25,frame.w*.25):0;
     const tx=r.x-frame.w*.5+offset,ty=r.y-frame.h*(h>w?.49:.54);
     const k=ready&&!reduced?1-Math.exp(-max(.001,dt)*13):1;
     cx+=(tx-cx)*k;cy+=(ty-cy)*k
   }
   ready=true;
   frame.x=Voyage.clamp(round(cx),0,World.W-frame.w);
   frame.y=Voyage.clamp(round(cy),0,World.H-frame.h)
 }
 return {frame,layout,follow,reset(){ready=false}}
}
