/* node tests/camera.cjs · Cadrage en combat et pendant les rotations du mobile. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const {V,World,createCamera}=vm.runInThisContext('(()=>{'+
  ['world','shards','loot','contracts','rpg','arcana','voyage','camera'].map(src).join('\n')+
  '\nreturn {V:Voyage,World,createCamera}})()');
const idle={x:0,y:0};
const lyra=()=>V.start(47,0,[],{area:0,hero:2,level:1,gear:[[0,0],[1,0],[2,0]],skill:'burst'});

// La première cible passe hors de portée. Les tirs suivants partent de l'autre côté.
{
  const r=lyra(),cam=createCamera(),targets=new Set();
  for(let i=0;i<24;i++)V.step(r,idle);
  r.enemies.forEach((e,i)=>Object.assign(e,{x:r.x+(i?-170:169),y:r.y,delay:5,born:0,hp:500,max:500}));
  cam.layout(390,844,r);cam.follow(r,V.DT,false);
  const start={...cam.frame};
  for(let i=0;i<110;i++){
    if(i===18)r.enemies[0].x=r.x+240;
    V.step(r,{...idle,attack:i<50});
    targets.add(r.target);
    cam.follow(r,V.DT,false);
    assert.deepEqual(cam.frame,start,'Une cible ou une salve a déplacé le cadre');
  }
  assert.deepEqual([...targets],r.enemies.map(e=>e.id));
  assert.ok(r.combo===3&&r.time-r.last.time>.72,'Expiration de la salve');
}
// En portrait, le gardien entre dans le cadre sans décaler Lyra, même en mode réduit.
for(const reduced of [false,true])for(const hero of [2,0,1]){
  const r=V.practice(hero,3),cam=createCamera();
  cam.layout(390,844,r);cam.follow(r,V.DT,reduced);
  const start={...cam.frame};
  for(let i=0;i<36;i++){
    V.step(r,idle);cam.follow(r,V.DT,reduced);
    if(hero===2)assert.deepEqual(cam.frame,start);
  }
  assert.equal(r.enemies[0].type,'boss');
  if(hero!==2)assert.ok(cam.frame.x>start.x,'Néri et Orin partagent le cadre avec le gardien');
}
{
  const r=lyra(),cam=createCamera(),range=V.starRange(1,false);
  r.x=World.W/2;r.y=World.H/2;
  for(const [w,h] of [[360,800],[844,390],[300,900],[900,300],[600,600],[601,600]]){
    const prev=cam.frame.w;
    assert.ok(cam.layout(w,h,r));cam.follow(r,0,false);
    const {x,y,w:a,h:b}=cam.frame;
    assert.ok(Math.min(a,b)>=400&&Math.abs(a*h/(b*w)-1)<.003,'Proportions '+w+' × '+h);
    assert.ok(Math.min(r.x-x,x+a-r.x,r.y-y,y+b-r.y)>=range,'Tir visible dans les quatre directions');
    if(w===601)assert.ok(Math.abs(a-prev)<=2,'Saut de zoom au format carré');
    assert.equal(cam.layout(0,h,r),false);
    assert.equal(cam.layout(w,0,r),false);
    assert.equal(cam.layout(w,h,r),false);
    assert.deepEqual(cam.frame,{x,y,w:a,h:b});
  }
  assert.ok(cam.layout(601,600,V.practice(0)),'Recalcul lors du changement de héros');
}
// Esquive diagonale en direction des limites du monde, puis retour au centre.
for(const dir of [-1,1]){
  const r=lyra(),cam=createCamera(),f=cam.frame;
  cam.layout(360,800,r);r.delay=10;
  r.x=dir<0?f.w/2+50:World.W-f.w/2-50;
  r.y=dir<0?f.h/2+50:World.H-f.h/2-50;
  cam.follow(r,V.DT,false);
  const anchor=[Math.round(r.x)-f.x,Math.round(r.y)-f.y];
  for(const d of [dir,-dir]){
    for(let i=0;i<120;i++){
      const {x,y}=f;
      V.step(r,{x:d,y:d,dash:i===0});
      cam.follow(r,V.DT,false);
      assert.ok(d*(f.x-x)>=0&&d*(f.y-y)>=0,'Rebond aux limites de la carte');
      assert.ok(f.x>=0&&f.y>=0&&f.x+f.w<=World.W&&f.y+f.h<=World.H);
      if(f.x>0&&f.y>0&&f.x+f.w<World.W&&f.y+f.h<World.H)
        assert.deepEqual([Math.round(r.x)-f.x,Math.round(r.y)-f.y],anchor,'Décalage pendant le déplacement');
    }
    if(d===dir)assert.deepEqual([f.x,f.y],dir<0?[0,0]:[World.W-f.w,World.H-f.h]);
    else assert.ok(f.x>0&&f.y>0&&f.x+f.w<World.W&&f.y+f.h<World.H);
  }
}
console.log('OK · Caméra de Lyra, salve, gardien, rotation, esquive, bords et cadrage de Néri et Orin.');
