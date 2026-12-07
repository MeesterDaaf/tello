/* 3D-zaal (Three.js): vloer, muren, platforms, ringen, tafels, drone, schaduw, vliegspoor en camera.
   Leest alleen de vluchttoestand en past die nooit aan. Geeft null terug als THREE niet geladen is. */
function createWorld(fig){
 if(!window.THREE)return null;
 const renderer=new THREE.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 fig.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x1d2a44); /* donker plafond, zodat de zaal oplicht */
 const cam=new THREE.PerspectiveCamera(50,1,0.05,100);
 scene.add(new THREE.HemisphereLight(0xf4f7ff,0x6b5636,0.72));
 const sun=new THREE.DirectionalLight(0xfff4e0,0.55);sun.position.set(3,8,5);scene.add(sun);
 const L=c=>new THREE.MeshLambertMaterial({color:c});
 const W=(x,y,h)=>new THREE.Vector3(x/100,h/100,2-y/100); /* level-cm -> zaal-m */

 /* vloer */
 const fc=document.createElement('canvas');fc.width=fc.height=1024;const g=fc.getContext('2d');
 /* esdoorn: planken in twee tinten met donkere naden */
 for(let i=0;i<64;i++){g.fillStyle=['#dcb07a','#e3bb86','#d7a971'][i%3];g.fillRect(0,i*16,1024,16);
  g.fillStyle='rgba(90,55,15,.18)';for(let x=(i*137)%180;x<1024;x+=180+(i*53)%90)g.fillRect(x,i*16,2,16);}
 g.fillStyle='rgba(90,55,15,.22)';for(let i=0;i<64;i++)g.fillRect(0,i*16,1024,1);
 g.strokeStyle='rgba(110,70,20,.12)';g.lineWidth=2;
 for(let i=0;i<=10;i++){const p=i*102.4;g.beginPath();g.moveTo(p,0);g.lineTo(p,1024);g.moveTo(0,p);g.lineTo(1024,p);g.stroke();}
 g.strokeStyle='#1747a6';g.lineWidth=7;g.strokeRect(40,40,944,944);
 g.beginPath();g.moveTo(40,512);g.lineTo(984,512);g.stroke();g.beginPath();g.arc(512,512,110,0,Math.PI*2);g.stroke();
 g.strokeStyle='#d93636';g.lineWidth=6;g.beginPath();g.arc(512,40,190,0,Math.PI);g.stroke();g.beginPath();g.arc(512,984,190,Math.PI,Math.PI*2);g.stroke();
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(fc)}));
 floor.rotation.x=-Math.PI/2;scene.add(floor);
 /* muren */
 /* muren: hoge ramen, lichte wand, blauwe valmatten met naden en een oranje lijn */
 const wc=document.createElement('canvas');wc.width=512;wc.height=256;const wg=wc.getContext('2d');
 wg.fillStyle='#f1f3f6';wg.fillRect(0,0,512,256);
 for(let x=20;x<512;x+=102){wg.fillStyle='#c4cfdf';wg.fillRect(x,16,82,34);
  const sky=wg.createLinearGradient(0,18,0,48);sky.addColorStop(0,'#bcd6f5');sky.addColorStop(1,'#eaf3ff');
  wg.fillStyle=sky;for(const dx of[2,42])wg.fillRect(x+dx,18,38,30);}
 wg.fillStyle='#1747a6';wg.fillRect(0,180,512,76);
 wg.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<512;x+=64)wg.fillRect(x,180,2,76);
 wg.fillStyle='#ff6b1a';wg.fillRect(0,172,512,8);
 const wm=new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(wc)});
 [[0,-5,0],[-5,0,Math.PI/2],[5,0,-Math.PI/2],[0,5,Math.PI]].forEach(([x,z,r])=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(10,4),wm);w.position.set(x,2,z);w.rotation.y=r;scene.add(w);});
 /* platforms */
 function padMesh(letter,color){
  const c=document.createElement('canvas');c.width=c.height=128;const p=c.getContext('2d');
  p.fillStyle=color;p.fillRect(0,0,128,128);p.fillStyle='#fff';p.font='bold 84px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(letter,64,68);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.5),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}));m.rotation.x=-Math.PI/2;return m;}
 const home=padMesh('H','#ff6b1a');home.position.copy(W(0,0,0.4));scene.add(home);

 /* level-objecten */
 const lvl=new THREE.Group();scene.add(lvl);let ringMeshes=[];
 function build(level,tables){
  /* oude objecten opruimen, anders loopt het grafisch geheugen vol bij elk levelwissel */
  lvl.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
  lvl.clear();
  ringMeshes=level.rings.map(r=>{
   const m=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.035,12,48),L(0xff6b1a));m.position.copy(W(r.x,r.y,r.h));m.rotation.y=-r.d*Math.PI/180;lvl.add(m);
   const ph=r.h/100-0.43,pole=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,ph,8),L(0x5a606c));pole.position.copy(W(r.x,r.y,ph*50));lvl.add(pole);
   return m;});
  for(const p of level.pads){const m=padMesh(p.id,'#1747a6');m.position.copy(W(p.x,p.y,0.4));lvl.add(m);}
  for(const t of tables){
   const top=new THREE.Mesh(new THREE.BoxGeometry(t.w/100,0.04,t.d/100),L(0xc98a4b));top.position.copy(W(t.x,t.y,t.h-2));lvl.add(top);
   for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const leg=new THREE.Mesh(new THREE.BoxGeometry(0.04,(t.h-4)/100,0.04),L(0x6b4a2b));leg.position.copy(W(t.x+sx*(t.w/2-4),t.y+sz*(t.d/2-4),(t.h-4)/2));lvl.add(leg);}}}

 /* drone */
 const drone=new THREE.Group(),body=new THREE.Group();drone.add(body);scene.add(drone);drone.scale.setScalar(1.7);
 const white=L(0xf4f4f4),dark=L(0x23272f);
 body.add(new THREE.Mesh(new THREE.BoxGeometry(0.11,0.05,0.15),white));
 const lens=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.03,0.02),dark);lens.position.set(0,0,-0.08);body.add(lens);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(0.112,0.012,0.03),L(0xff6b1a));nose.position.set(0,0.027,-0.055);body.add(nose);
 for(const r of [Math.PI/4,-Math.PI/4]){const a=new THREE.Mesh(new THREE.BoxGeometry(0.018,0.014,0.21),white);a.rotation.y=r;body.add(a);}
 const rotors=[];
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([sx,sz])=>{
  const gd=new THREE.Mesh(new THREE.TorusGeometry(0.052,0.006,6,24),white);gd.rotation.x=Math.PI/2;gd.position.set(sx*0.075,0.004,sz*0.075);body.add(gd);
  const rt=new THREE.Mesh(new THREE.BoxGeometry(0.095,0.003,0.012),dark);rt.position.set(sx*0.075,0.016,sz*0.075);body.add(rt);rotors.push(rt);});
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(0.2,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.25}));
 shadow.rotation.x=-Math.PI/2;scene.add(shadow);

 /* vliegspoor */
 const MAXP=8000,tp=new Float32Array(MAXP*3),tg=new THREE.BufferGeometry();
 tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setDrawRange(0,0);
 const trail=new THREE.Line(tg,new THREE.LineBasicMaterial({color:0xd94a00}));trail.frustumCulled=false;scene.add(trail);let tn=0;
 function addTrail(S){
  if(!S.flying||S.y<=0.01||tn>=MAXP)return;
  const i=tn*3,dx=tp[i-3]-S.x,dy=tp[i-2]-S.y,dz=tp[i-1]-S.z;
  if(!tn||dx*dx+dy*dy+dz*dz>0.0004){tp[i]=S.x;tp[i+1]=S.y;tp[i+2]=S.z;tn++;tg.setDrawRange(0,tn);tg.attributes.position.needsUpdate=true;}}

 /* camera: slepen = draaien; scrollen, knijpen (trackpad/touch) of zoom() = zoomen.
    De afstand glijdt in render() naar radT, zodat zoomen vloeiend gaat. */
 let th=0.6,ph=1.08,rad=9,radT=9,drag=null,pinch=0;const tgt=new THREE.Vector3(0,1,0),want=new THREE.Vector3();
 const zoom=f=>{radT=Math.min(15,Math.max(1.5,radT*f));};
 const pts=new Map(),spread=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1;};
 fig.addEventListener('pointerdown',e=>{
  if(e.target.closest('.follow'))return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});fig.setPointerCapture(e.pointerId);
  if(pts.size===2){pinch=spread();drag=null;}else{drag={x:e.clientX,y:e.clientY};fig.style.cursor='grabbing';}});
 fig.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const d=spread();zoom(pinch/d);pinch=d;return;}
  if(!drag)return;th-=(e.clientX-drag.x)*0.008;ph=Math.min(1.45,Math.max(0.25,ph-(e.clientY-drag.y)*0.006));drag={x:e.clientX,y:e.clientY};});
 const endDrag=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=0;if(!pts.size){drag=null;fig.style.cursor='';}};
 fig.addEventListener('pointerup',endDrag);fig.addEventListener('pointercancel',endDrag);
 /* Evenredig met de beweging: een trackpad stuurt veel kleine events, een muiswiel weinig grote.
    Knijpen op een trackpad komt binnen als wheel met ctrlKey. deltaMode 1 = regels (Firefox-muiswiel). */
 fig.addEventListener('wheel',e=>{e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?16:1);zoom(Math.exp(dy*(e.ctrlKey?0.01:0.0015)));},{passive:false});
 /* Safari stuurt knijpen als gesture-events. */
 let g0=0;fig.addEventListener('gesturestart',e=>{e.preventDefault();g0=radT;});
 fig.addEventListener('gesturechange',e=>{e.preventDefault();radT=g0;zoom(1/e.scale);});
 new ResizeObserver(()=>{const w=fig.clientWidth,h=fig.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;}).observe(fig);

 /* Tekent één frame. S = Flight.S, rings = Flight.rings, ground = hoogte onder de drone (m),
    view = 'hall' (zaal), 'follow' (volgt drone) of 'fpv' (vanuit de drone). */
 let fov=50,dirty=true,lastKey='';
 function render(S,rings,ground,view,dt){
  /* Alleen tekenen als er iets verandert: scheelt veel op zwakke laptops als de drone stilstaat.
     Vliegen = rotors draaien = altijd tekenen. */
  want.set(...(view==='follow'?[S.x,S.y,S.z]:[0,1,0]));
  const key=[S.x,S.y,S.z,S.yaw,S.spin,!!S.flip,view,th,ph,rings.map(r=>r.passed).join()].join();
  if(!dirty&&!S.flying&&key===lastKey&&Math.abs(radT-rad)<1e-3&&tgt.distanceToSquared(want)<1e-6)return;
  dirty=false;lastKey=key;
  addTrail(S);
  ringMeshes.forEach((m,i)=>m.material.color.setHex(rings[i]?.passed?0x1f9d55:0xff6b1a));
  body.rotation.set(0,0,0);
  if(S.flip){const{dir,a}=S.flip;if(dir==='f')body.rotation.x=-a;else if(dir==='b')body.rotation.x=a;else if(dir==='l')body.rotation.z=a;else body.rotation.z=-a;}
  else body.rotation.z=S.spin;
  drone.position.set(S.x,S.y+0.045,S.z);drone.rotation.y=S.yaw;
  if(S.flying)rotors.forEach((r,i)=>r.rotation.y+=(i%2?-1:1)*45*dt);
  shadow.position.set(S.x,ground+0.006,S.z);shadow.material.opacity=Math.max(0.06,0.3-(S.y-ground)*0.06);
  const fpv=view==='fpv';
  drone.visible=!fpv;
  const f=fpv?75:50;if(f!==fov){fov=cam.fov=f;cam.updateProjectionMatrix();} /* Tello-camera kijkt breed */
  if(fpv){
   /* camera voorop de drone, kijkt in de vliegrichting en iets omlaag */
   const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw),p=drone.position;
   cam.position.set(p.x+fx*0.15,p.y,p.z+fz*0.15);cam.lookAt(p.x+fx*2,p.y-0.25,p.z+fz*2);}
  else{
   rad+=(radT-rad)*Math.min(1,dt*12);
   tgt.lerp(want,0.08);
   cam.position.set(tgt.x+rad*Math.sin(ph)*Math.sin(th),tgt.y+rad*Math.cos(ph),tgt.z+rad*Math.sin(ph)*Math.cos(th));cam.lookAt(tgt);}
  renderer.render(scene,cam);}

 return{
  zoom,
  orbit:d=>{th+=d;},
  /* Bouwt de objecten van een level opnieuw op en wist het vliegspoor. */
  reset(level,tables){build(level,tables);tn=0;tg.setDrawRange(0,0);dirty=true;},
  render};
}
