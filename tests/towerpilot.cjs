// Le héros va à la rencontre de la cible la plus proche. Lyra tire
// depuis l'extérieur de la zone de frappe. Les trois évitent les impacts.
module.exports=V=>function pilot(r){
  const e=r.enemies.slice().sort((a,b)=>V.dist(r,a)-V.dist(r,b))[0];
  if(!e)return {x:0,y:0};
  const d=V.dist(e,r),mage=r.loadout.hero===2;
  const danger=r.enemies.some(b=>b.state==='wind'&&b.timer<.075&&!['bells','toad','ray'].includes(b.kind)&&V.dist(r,b)<140)
    ||r.rings.some(w=>w.rad>0&&Math.abs(V.dist(r,w)-w.rad)<9)||r.bullets.some(p=>V.dist(r,p)<16);
  const dash=danger&&!r.cd,move=d>(mage?93:e.rad+16)||dash,a=V.angle(r,e);
  return {x:move?Math.cos(a):0,y:move?Math.sin(a):0,attack:d<e.rad+(mage?170:48),wave:d<100&&!r.wd&&!dash,dash}
}
