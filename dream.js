function createDream(onWake, chime) {
  const get = id => document.getElementById(id);
  const surface = get("dream");
  const canvas = get("flight");
  const preview = get("skyPreview");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let renderer, scene, camera, portal, kite, stars, landscape, path;
  let playing=false, state="intro", score=0, distance=0, clock=0, last=0, frame=0;
  let targetX=0, targetY=0, x=0, y=0;
  const keys = new Set();
  const signals = [[-.46,.16],[.52,-.24],[.08,.45]];
  const names = ["Agentic RAG","Voice interviews","Credit risk"];
  const previewContext = preview.getContext("2d");
  const background = document.createElement("canvas");

  function sky(ctx,w,h) {
    const gradient=ctx.createLinearGradient(0,0,0,h);
    ["#090626","#2c1e69","#8646ae","#eda4bf","#382269"].forEach((c,i)=>gradient.addColorStop(i/4,c));
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<1400;i++){
      ctx.fillStyle="rgba(255,255,255,"+Math.random()*.9+")";
      ctx.fillRect(Math.random()*w,Math.random()*h*.8,Math.random()*2,1.4);
    }
    const px=w*.76, py=h*(w<h?.17:.29), r=Math.min(w*.15,h*.145);
    ctx.save();
    ctx.translate(px,py);
    ctx.rotate(-.3);
    const moon=ctx.createLinearGradient(-r,-r,r,r);
    moon.addColorStop(0,"#fff6e4"); moon.addColorStop(.4,"#f7c2e5"); moon.addColorStop(1,"#8556b5");
    ctx.fillStyle=moon;
    ctx.shadowBlur=42;
    ctx.shadowColor="#f8bdff";
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;
    for(let i=0;i<16;i++){
      ctx.beginPath();
      ctx.ellipse(0,0,r*(1.65+i*.04),r*(.19+i*.007),0,-.97,4.1);
      ctx.strokeStyle="rgba(255,239,250,"+(.2+.18*Math.sin(i))+")";
      ctx.stroke();
    }
    ctx.restore();
    for(let band=0; band<5;band++){
      ctx.fillStyle=["#9257a9","#693e93","#44266c","#281851","#130e36"][band];
      ctx.beginPath();ctx.moveTo(0,h);
      for(let i=0;i<=w+3;i+=3) {
        const u=i/w, t=u*17+band*38;
        const ridge=.05*Math.sin(t)+.017*Math.cos(2.6*t)+.006*Math.sin(9*t)+.005*Math.random();
        ctx.lineTo(i,h*(.7+.06*band+ridge-.24*Math.abs(u-.5)));
      }
      ctx.lineTo(w,h);ctx.fill();
    }
  }
  preview.width=1152;
  preview.height=650;
  sky(previewContext,preview.width,preview.height);

  function buildScene() {
    if (renderer || !window.THREE || !canvas.getContext("webgl2",{antialias:true})) return;
    renderer=new THREE.WebGLRenderer({ canvas,antialias:true });
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(60,1,.05,140);
    camera.position.z=6;
    scene.fog=new THREE.FogExp2(0x68509d,.024);
    const positions=[];
    for(let i=0;i<2600;i++) positions.push((Math.random()-.5)*80,(Math.random()-.5)*44,-Math.random()*80);
    const dust = new THREE.BufferGeometry();
    dust.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    stars=new THREE.Points(dust,new THREE.PointsMaterial({color:0xffe6ff,size:.048,transparent:true,opacity:.84,blending:THREE.AdditiveBlending}));
    scene.add(stars);
    landscape = new THREE.Group();
    const ground = new THREE.PlaneGeometry(90,110,124,112);
    const vertices=ground.attributes.position;
    for(let i=0;i<vertices.count;i++) {
      const a=vertices.getX(i), b=vertices.getY(i);
      const amplitude=Math.min(1,Math.max(0,(Math.abs(a)-3)/12));
      vertices.setZ(i,amplitude*(3+2.6*Math.sin(a*.65+b*.17)+Math.cos(b*.93)+Math.random()*1.1));
    }
    ground.computeVertexNormals();
    const hills=new THREE.Mesh(ground,new THREE.MeshStandardMaterial({color:0x372056,flatShading:true,roughness:.55}));
    hills.rotation.x=-Math.PI/2;
    hills.position.set(0,-4.6,-45);
    landscape.add(hills);
    scene.add(landscape,new THREE.HemisphereLight(0xe9b5ff,0x180a42,2.3));
    const sun=new THREE.DirectionalLight(0xffb0cb,3.6);
    sun.position.set(7,4,-9);
    scene.add(sun);
    portal=new THREE.Group();
    for (let i=0;i<3;i++){
      const rim=new THREE.Mesh(new THREE.TorusGeometry(1.12+.12*i,.029-i*.009,8,96),
        new THREE.MeshBasicMaterial({color:i===0?0xfffada:0xf4c8ff,transparent:true,opacity:1-i*.29}));
      rim.position.z=-i*.12;
      portal.add(rim);
    }
    const jewel=new THREE.Mesh(new THREE.OctahedronGeometry(.28),new THREE.MeshNormalMaterial({flatShading:true}));
    portal.add(jewel);
    scene.add(portal);
    kite=new THREE.Group();
    const wings = new THREE.BufferGeometry();
    wings.setAttribute("position",new THREE.Float32BufferAttribute([
      0,.14,-.69, -.7,.03,.28, -.11,-.055,.18,
      0,.14,-.69, -.11,-.055,.18, 0,-.21,.35,
      0,.14,-.69, 0,-.21,.35, .11,-.055,.18,
      0,.14,-.69, .11,-.055,.18, .7,.03,.28
    ],3));
    wings.computeVertexNormals();
    kite.add(new THREE.Mesh(wings,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:0xf7e7ff,emissive:0x9775de,flatShading:true})));
    scene.add(kite);
    path=new THREE.Group();
    for (let i=0;i<48;i++){
      const glint=new THREE.Mesh(new THREE.OctahedronGeometry(.035),new THREE.MeshBasicMaterial({color:0xffeeff,transparent:true,opacity:.72}));
      path.add(glint);
    }
    scene.add(path);
  }

  function resize() {
    const w=innerWidth, h=innerHeight;
    const scale=Math.min(1.5,1600/Math.max(w,h));
    background.width=Math.round(w*scale);
    background.height=Math.round(h*scale);
    sky(background.getContext("2d"),background.width,background.height);
    if (renderer) {
      scene.background?.dispose();
      scene.background=new THREE.CanvasTexture(background);
      scene.background.colorSpace=THREE.SRGBColorSpace;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    } else { canvas.width=w; canvas.height=h }
  }

  function paint(dt) {
    const [sx,sy]=signals[score%3];
    if (!renderer) {
      const ctx=canvas.getContext("2d");
      const w=canvas.width,h=canvas.height;
      ctx.drawImage(background,0,0,w,h);
      const radius=Math.min(w,h)*(.025+distance*.115);
      ctx.lineWidth=3;
      ctx.strokeStyle="#fff";
      if(state==="running"||state==="pause"){
        ctx.beginPath();ctx.arc(w*(.5+sx*.5),h*(.5-sy*.5),radius,0,Math.PI*2);ctx.stroke();
      }
      ctx.save();ctx.translate(w*(.5+x*.5),h*(.5-y*.5));ctx.fillStyle="#fff";
      ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(22,13);ctx.lineTo(0,6);ctx.lineTo(-22,13);ctx.fill();ctx.restore();
      return;
    }
    const k=6*Math.tan(Math.PI/6);
    const aspect=camera.aspect;
    const scale=Math.min(1,aspect*1.35);
    kite.scale.setScalar(scale);
    kite.position.set(x*k*aspect,y*k,0);
    kite.rotation.set(.18+.09*Math.sin(clock*2.4),-.22*x,(x-targetX)*.85);
    camera.position.x=x*.08;
    camera.position.y=y*.08;
    const z=-(1-distance)*30;
    const depthScale=(6-z)/6;
    portal.position.set(sx*k*aspect*depthScale,sy*k*depthScale,z);
    portal.scale.setScalar(scale);
    portal.children[3].rotation.set(clock,clock*.83,0);
    portal.rotation.z=clock*.35;
    portal.visible=state==="running"||state==="pause";
    for (let i=path.children.length-1;i>=0;i--){
      const point=path.children[i];
      point.position.lerp(i>0?path.children[i-1].position:kite.position,1-Math.exp(-dt*30));
      point.position.z=i*.055;
      point.scale.setScalar(1-i/48);
    }
    const p=stars.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const depth=p.getZ(i)+dt*(state==="running"?6:1);
      p.setZ(i,depth>5?-75:depth);
    }
    p.needsUpdate=true;
    landscape.position.z=4*Math.sin(clock*.31);
    renderer.render(scene,camera);
  }

  function tick(now) {
    if (!playing) return;
    const dt=Math.min((now-last)/1000,.06);
    last=now;
    if (state!=="pause" && !document.hidden && (!reduced.matches || !dt || state==="running")) {
      clock+=dt;
      if(state==="running"){
        targetX=Math.max(-.9,Math.min(.9,targetX+dt*1.25*(keys.has("ArrowRight")-keys.has("ArrowLeft"))));
        targetY=Math.max(-.85,Math.min(.85,targetY+dt*1.25*(keys.has("ArrowUp")-keys.has("ArrowDown"))));
        distance+=dt/(reduced.matches?8:5.2);
        if(distance>=1){
          const [a,b]=signals[score];
          const ratio=innerWidth/innerHeight;
          const delta=Math.hypot((x-a)*ratio,y-b);
          if(delta<.345*Math.min(1,ratio*1.35)){
            chime([330,415,523][score]);
            get("message").textContent=names[score]+" recovered";
            score++;
            get("score").textContent="0"+score+" / 03";
            if(score===3) {
              setState("found");
              get("rewards").querySelector("a").focus();
            }
          } else get("message").textContent="Missed it. Follow the next ring.";
          distance=0;
        }
      } else if(state==="intro") { targetY=-.54; targetX=.2*Math.sin(clock) }
      x+=(targetX-x)*(1-Math.exp(-dt*8));
      y+=(targetY-y)*(1-Math.exp(-dt*8));
      paint(dt);
    }
    frame=requestAnimationFrame(tick);
  }
  function setState(next) {
    state=next;
    get("rules").hidden=state!=="intro";
    get("found").hidden=state!=="found";
    get("pause").hidden=!["running","pause"].includes(state);
    get("pause").textContent=state==="pause"?"Resume":"Pause";
    get("message").textContent="";
    keys.clear();
  }
  function start() {
    score=distance=targetX=targetY=0;
    get("score").textContent="00 / 03";
    setState("running");
    get("pause").focus({preventScroll:true});
  }
  function close() {
    if(!playing) return;
    playing=false;
    cancelAnimationFrame(frame);
    surface.hidden=true;
    document.body.classList.remove("playing");
    onWake();
  }
  get("start").onclick=get("replay").onclick=start;
  get("pause").onclick=()=>setState(state==="pause"?"running":"pause");
  get("exit").onclick=close;
  get("rewards").onclick=close;
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&playing&&state==="running") setState("pause");
  });
  window.addEventListener("resize",()=>{ if(playing) resize() });
  window.addEventListener("keydown",event=>{
    if(!playing) return;
    if(event.key==="Escape") close();
    if(event.key.startsWith("Arrow")) { keys.add(event.key); event.preventDefault() }
  });
  window.addEventListener("keyup",event=>keys.delete(event.key));
  canvas.onpointermove=canvas.onpointerdown=event=>{
    targetX=event.clientX/innerWidth*2-1;
    targetY=1-event.clientY/innerHeight*2;
  };
  function open(){
    playing=true;
    score=distance=0;
    x=targetX=0;
    y=targetY=-.56;
    surface.hidden=false;
    document.body.classList.add("playing");
    buildScene();
    if(path) for(const point of path.children) point.position.set(0,y*6*Math.tan(Math.PI/6),0);
    resize();
    setState("intro");
    get("score").textContent="00 / 03";
    get("start").focus({preventScroll:true});
    last=performance.now();
    tick(last);
  }
  return {open, close};
}
