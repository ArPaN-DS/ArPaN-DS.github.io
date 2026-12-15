function createDream(onWake, chime, names) {
  const get = id => document.getElementById(id);
  const surface = get("dream");
  const canvas = get("flight");
  const preview = get("skyPreview");
  const still=()=>document.documentElement.dataset.motion==="reduced";
  const trails=[];
  let travel=0,skyUniforms,skySize="";
  let renderer, scene, camera, portal, kite, stars, landscape;
  let playing=false, state="intro", score=0, distance=0, clock=0, last=0, frame=0;
  let targetX=0, targetY=0, x=0, y=0;
  const keys = new Set();
  const signals = [[-.46,.16],[.52,-.24],[.08,.45]];
  const previewContext = preview.getContext("2d");
  const background = document.createElement("canvas");

  function sky(ctx,w,h) {
    let seed=831;
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const field=Float32Array.from({length:65536},()=>random()-.5);
    function noise(x,y){
      const i=Math.floor(x), j=Math.floor(y), p=(i+256*j)&65535;
      let a=x-i,b=y-j;
      a*=a*(3-2*a); b*=b*(3-2*b);
      return (field[p]*(1-a)+field[(p+1)&65535]*a)*(1-b)
        +(field[(p+256)&65535]*(1-a)+field[(p+257)&65535]*a)*b;
    }
    const portrait=w<h, px=w*(portrait ? .68:.751), py=h*(portrait ? .442:.337);
    const r=Math.min(w*.194,h*(portrait ? .107 : .177)), horizon=.662*h;
    const colors=[[5,10,26],[14,30,57],[39,69,103],[132,124,147],[251,164,128],[255,215,151]];
    const img=ctx.createImageData(w,h), data=img.data;
    for(let j=0;j<=horizon;j++){
      const t=Math.min(4.999,j/horizon*5), k=Math.floor(t), f=t-k;
      const base=colors[k].map((c,i)=>c+(colors[k+1][i]-c)*f);
      for(let i=0;i<w;i++){
        const x=(i-px)/r, y=(j-py)/r, d=Math.sqrt(x*x+y*y);
        const u=i/h, v=j/h;
        const mist=noise(4*u,6*v)+.48*noise(9*u,16*v)+.24*noise(19*u,40*v);
        const cloud=Math.exp(-Math.abs(v+.26*u-.56+.13*mist)*11)*(mist+.38)*34;
        const light=1/(.28+d*d);
        const grain=(random()-.5)*8;
        let red=base[0]+light*36+cloud,green=base[1]+light*19+cloud,blue=base[2]+light*9+cloud*1.18;
        if(d<1){
          const z=Math.sqrt(1-d*d), lat=y*.93+x*.37;
          const band=lat+.06*noise(5*x,9*lat)+.012*noise(x*22,y*26);
          const gas=10*noise(x*3,band*24)+9*noise(x*5,band*86)+6*noise(x*12,band*183);
          const sun=Math.max(0,-.76*x-.63*y+.12*z);
          const glow=Math.pow(1-z,3)*105;
          const lum=Math.pow(sun,.55);
          red=37+245*lum+glow+gas;
          green=45+175*sun+glow+gas;
          blue=73+91*sun*sun+glow+gas;
        }
        const p=4*(j*w+i);
        data[p]=red+grain; data[p+1]=green+grain; data[p+2]=blue+grain; data[p+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
    for(let i=0;i<w*h/340;i++){
      const x=random()*w,y=random()*h*.6;
      if(Math.hypot(x-px,y-py)<r) continue;
      const a=random()**5;
      ctx.fillStyle='rgba(255,246,226,'+(.13+.85*a)*(1-y/h)+')';
      ctx.fillRect(x,y,.65+a,.65+a);
      if(a>.987){
        ctx.fillRect(x-3,y+.5,8,.55);ctx.fillRect(x+.5,y-4,.6,10);
      }
    }
    ctx.save();
    ctx.translate(px,py);
    ctx.rotate(-.38);
    for(let i=0;i<310;i++){
      const rad=r*(1.26+i*.0032);
      const angle=Math.asin(Math.sqrt(Math.max(0,(r*r/(rad*rad)-.0225)/.9775)));
      ctx.beginPath();
      ctx.ellipse(0,0,rad,rad*.15,0,-Math.PI/2+angle,Math.PI*1.5-angle);
      ctx.strokeStyle='rgba(255,224,183,'+(.04+.43*random()**2)*(i>153&&i<172 ? .05:i>225 ? .32:1)+')';
      ctx.lineWidth=Math.max(.45,r*.003);ctx.stroke();
    }
    ctx.restore();
    for(let layer=0;layer<7;layer++){
      ctx.fillStyle=['#dc9281','#b77677','#8e6174','#665574','#394360','#1b2b47','#101d36'][layer];
      ctx.beginPath();ctx.moveTo(0,horizon+1);
      for(let i=0;i<=w;i++){
        const u=i/h, edge=Math.abs(i/w-.5)*2;
        let ridge=0;
        for(let scale=2;scale<=512;scale*=2) ridge+=noise(u*scale,layer*31+scale)*Math.pow(2/scale,.84);
        const height=(.102-.016*layer+edge**2*.135)*(.96+ridge*.86);
        ctx.lineTo(i,horizon-h*Math.max(.002,height));
      }
      ctx.lineTo(w,horizon+1);ctx.fill();
    }
    const reflection=document.createElement("canvas");
    reflection.width=w; reflection.height=Math.ceil(horizon);
    reflection.getContext("2d").drawImage(ctx.canvas,0,0);
    for(let j=Math.ceil(horizon);j<h;j++){
      const t=(j-horizon)/(h-horizon);
      const shift=(random()-.5)*w*.044*t;
      ctx.drawImage(reflection,0,Math.floor(horizon-(j-horizon)*1.55),w,1,shift,j,w,1);
      ctx.fillStyle='rgba(1,11,30,'+(.32+.62*t+.04*random())+')';
      ctx.fillRect(0,j,w,1);
    }
  }
  preview.width=768;
  preview.height=432;
  sky(previewContext,preview.width,preview.height);

  function buildScene() {
    if (renderer || !window.THREE || !canvas.getContext("webgl2",{antialias:true})) return;
    renderer=new THREE.WebGLRenderer({ canvas,antialias:true });
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(60,1,.05,140);
    camera.position.z=6;
    const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      uniforms:{image:{value:null},time:{value:0},drift:{value:new THREE.Vector2()}},
      depthWrite:false,depthTest:false,
      vertexShader:`
        varying vec2 v;
        void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader:`
        varying vec2 v;
        uniform sampler2D image;
        uniform float time;
        uniform vec2 drift;
        float hash(vec2 p){
          vec3 f=fract(p.xyx*.1031);
          f+=dot(f,f.yzx+33.33);
          return fract((f.x+f.y)*f.z);
        }
        float wave(vec2 p){
          vec2 i=floor(p), f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                     mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)-.5;
        }
        void main(){
          vec2 p=(v-.5)*.977+.5+drift;
          float d=.338-p.y;
          vec3 col;
          if(d>0.){
            vec2 q=vec2((p.x-.5)*5.,10.)/(d+.055);
            q.y+=time*2.3;
            float a=wave(q)+.6*wave(q*2.4+time*.4)+.3*wave(q*6.-time*.7);
            float b=wave(q*vec2(2.,5.)-time);
            vec2 uv=vec2(p.x+d*b*.14,.339+d*(1.5+.48*a+.22*b));
            col=texture2D(image,uv).rgb*vec3(.67,.78,.91);
            col=mix(col,vec3(.013,.042,.115),smoothstep(.0,.43,d)*.92);
            col+=vec3(.96,.74,.48)*max(0.,a+b-.53)*.62;
          } else col=texture2D(image,p).rgb;
          gl_FragColor=vec4(col,1.);
        }`
    }));
    backdrop.frustumCulled=false;
    backdrop.renderOrder=-10;
    scene.add(backdrop);
    skyUniforms=backdrop.material.uniforms;
    scene.fog=new THREE.Fog(0x17243f,18,39);
    const positions=[];
    for(let i=0;i<720;i++) positions.push((Math.random()-.5)*54,(Math.random()-.5)*28,5-Math.random()*55);
    const dust = new THREE.BufferGeometry();
    dust.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    stars=new THREE.Points(dust,new THREE.PointsMaterial({color:0xffebc6,size:.036,transparent:true,opacity:.72,blending:THREE.AdditiveBlending}));
    scene.add(stars);
    landscape=new THREE.Group();
    for(const side of [-1,1]){
      const geo=new THREE.PlaneGeometry(1,1,30,280);
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const u=pos.getX(i)+.5, z=pos.getY(i)*80, a=z*Math.PI/20+side*4;
        const shore=8+1.4*Math.sin(a)+1.8*Math.cos(2*a);
        const peak=Math.pow(u,.8)*(4+2*Math.cos(a)+1.5*Math.sin(3*a+u*6)+Math.sin(u*24+a*7)+.26*Math.sin(17*a+u*50)+.18*Math.sin(29*a+u*98));
        pos.setXYZ(i,side*(shore+u*21),-5.6+peak,z);
      }
      geo.computeVertexNormals();
      const rock=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x1b2841,flatShading:true,side:THREE.DoubleSide}));
      rock.material.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
          vec3 transformed=position;
          float depth=-(modelViewMatrix*vec4(position,1.)).z;
          float farBank=smoothstep(17.,36.,depth);
          transformed.y=mix(position.y,-.185*depth,farBank);
        `);
      };
      landscape.add(rock);
    }
    scene.add(landscape,new THREE.HemisphereLight(0xb9cfee,0x0c1226,1.1));
    const sun=new THREE.DirectionalLight(0xffb083,2.1);
    sun.position.set(2,1,-9);
    scene.add(sun);
    portal=new THREE.Group();
    for(let i=0;i<3;i++){
      const rim=new THREE.Mesh(new THREE.TorusGeometry(1+i*.115,i===0 ? .038:.012,8,112),
        new THREE.MeshBasicMaterial({color:i===0?0xfff6ce:0xffbe74,transparent:true,opacity:1-i*.22,fog:false}));
      portal.add(rim);
    }
    const jewel=new THREE.Mesh(new THREE.OctahedronGeometry(.24),new THREE.MeshStandardMaterial({color:0xffdd91,emissive:0xf47319,flatShading:true,fog:false}));
    portal.add(jewel);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      const tick=new THREE.Mesh(new THREE.BoxGeometry(.017,i%4 ? .055:.18,.015),portal.children[0].material);
      tick.rotation.z=a;
      tick.position.set(-1.37*Math.sin(a),1.37*Math.cos(a),0);
      portal.add(tick);
    }
    scene.add(portal);
    kite=new THREE.Group();
    for(const side of [-1,1]){
      const wing=new THREE.Group();
      const nose=[0,.15,-.78], fold=[side*.17,.025,.29], tail=[0,-.18,.41];
      const tip=[side*.87,.175,.3], edge=[side*.42,.035,.18];
      const faces=[[nose,tip,edge],[nose,edge,fold],[nose,fold,tail],[fold,tail,[side*.05,-.045,.47]]];
      faces.forEach((corners,i)=>{
        const geo=new THREE.BufferGeometry();
        geo.setAttribute("position",new THREE.Float32BufferAttribute(corners.flat(),3));
        const colors=side<0?[0xfff6dc,0xffcc98,0xb26253,0xffe2ae]:[0xffdeb4,0xfffcf3,0xff9c5c,0xfff2cd];
        wing.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:colors[i]})));
      });
      kite.add(wing);
      const geo=new THREE.BufferGeometry();
      const attr=new THREE.BufferAttribute(new Float32Array(42*3),3);
      geo.setAttribute('position',attr);
      const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffdc9f,transparent:true,opacity:.66}));
      line.frustumCulled=false;
      scene.add(line);
      trails.push({wing,tip:new THREE.Vector3(...tip),attr,line,side});
    }
    scene.add(kite);
  }

  function resize() {
    const w=innerWidth, h=innerHeight;
    const scale=Math.min(2,1920/Math.max(w,h));
    if(skySize!==w+"x"+h){
      skySize=w+"x"+h;
      background.width=Math.round(w*scale);
      background.height=Math.round(h*scale);
      sky(background.getContext("2d"),background.width,background.height);
      if(renderer){
        skyUniforms.image.value?.dispose();
        skyUniforms.image.value=new THREE.CanvasTexture(background);
      }
    }
    if (renderer) {
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,1920/Math.max(w,h)));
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
      const radius=h*Math.min(1,w/h*1.3)*(.35+.65*distance**2)/6.928;
      ctx.lineWidth=3;
      ctx.strokeStyle=aligned()?"#9affe3":"#fff";
      if(state==="running"||state==="pause"){
        ctx.beginPath();ctx.arc(w*(.5+sx*.5),h*(.5-sy*.5),radius,0,Math.PI*2);ctx.stroke();
      }
      if(state==="found") return;
      ctx.save();
      ctx.translate(w*(.5+x*.5),h*(.5-y*.5));
      ctx.rotate((targetX-x)*.76);
      const size=Math.min(h*.095,w*.125);
      for(const side of [-1,1]){
        ctx.fillStyle=side<0?"#fff6dc":"#ffcf9e";
        ctx.beginPath();ctx.moveTo(0,-size*.45);ctx.lineTo(side*size,size*.15);
        ctx.lineTo(side*size*.2,size*.09);ctx.lineTo(0,size*.45);ctx.fill();
      }
      ctx.restore();
      return;
    }
    const k=6*Math.tan(Math.PI/6);
    const aspect=camera.aspect;
    const scale=Math.min(1,aspect*1.3);
    skyUniforms.time.value=clock;
    skyUniforms.drift.value.set(x*.009,y*.009);
    kite.scale.setScalar(scale*.76);
    kite.position.set(x*k*aspect,y*k,0);
    kite.rotation.set(.32+.04*Math.sin(clock*2.4),-.13*x,(x-targetX)*.76);
    const active=state==="running"||state==="pause";
    const radius=scale*(.35+.65*distance**2);
    const z=-(1-distance)*21, depthScale=(6-z)/6;
    portal.position.set(sx*k*aspect*depthScale,sy*k*depthScale,z);
    portal.scale.setScalar(radius*depthScale);
    portal.children[3].rotation.set(clock,clock*.83,0);
    portal.rotation.z=clock*.35;
    portal.visible=active;
    portal.children[0].material.color.set(aligned()?0x9affe3:0xfff6ce);
    kite.visible=state!=="found";
    for(const {wing,tip,attr,line,side} of trails){
      wing.rotation.z=side*.055*Math.sin(clock*2.7);
      line.visible=kite.visible;
      const point=wing.localToWorld(tip.clone());
      const follow=1-Math.exp(-dt*44);
      for(let i=attr.count-1;i>=0;i--){
        const a=attr.array, n=i*3;
        const tx=i && dt ? a[n]+(a[n-3]-a[n])*follow : point.x;
        const ty=i && dt ? a[n+1]+(a[n-2]-a[n+1])*follow : point.y;
        attr.setXYZ(i,tx,ty,point.z+i/attr.count*3.4);
      }
      attr.needsUpdate=true;
    }
    const p=stars.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const depth=p.getZ(i)+dt*(active?8:1.4);
      p.setZ(i,depth>5?-50:depth);
    }
    p.needsUpdate=true;
    travel=(travel+dt*(active?7:1.65))%40;
    landscape.position.z=travel-32;
    renderer.render(scene,camera);
  }

  function aligned(){
    const [a,b]=signals[score%3];
    const ratio=innerWidth/innerHeight;
    return Math.hypot((x-a)*ratio,y-b)<.29*Math.min(1,ratio*1.3);
  }

  function tick(now) {
    if (!playing) return;
    const dt=Math.min((now-last)/1000,.06);
    last=now;
    if (state!=="pause" && !document.hidden && (!still() || !dt || state==="running")) {
      if(!still()) clock+=dt;
      if(state==="running"){
        targetX=Math.max(-.9,Math.min(.9,targetX+dt*1.25*(keys.has("ArrowRight")-keys.has("ArrowLeft"))));
        targetY=Math.max(-.85,Math.min(.85,targetY+dt*1.25*(keys.has("ArrowUp")-keys.has("ArrowDown"))));
        distance+=dt/(still()?6:4.2);
        if(distance>.4 && get("message").textContent) get("message").textContent="";
        get("approach").style.transform="scaleX("+Math.min(distance,1)+")";
        if(distance>=1){
          if(aligned()){
            chime([330,415,523][score]);
            get("message").textContent=names[score]+" collected";
            score++;
            get("score").textContent="0"+score+" / 03";
            if(score<3) get("target").textContent=names[score];
            if(score===3) {
              setState("found");
              get("rewards").querySelector("a").focus();
            }
          } else get("message").textContent="Try again. Aim for the centre.";
          distance=0;
        }
      } else if(state==="intro") { targetY=-.47+.025*Math.sin(clock*1.5); targetX=.075*Math.sin(clock*.82) }
      x+=(targetX-x)*(1-Math.exp(-dt*8));
      y+=(targetY-y)*(1-Math.exp(-dt*8));
      paint(still()?0:dt);
    }
    frame=requestAnimationFrame(tick);
  }
  function setState(next) {
    state=next;
    surface.dataset.state=state;
    get("hud").hidden=state!=="running";
    get("paused").hidden=state!=="pause";
    get("rules").hidden=state!=="intro";
    get("found").hidden=state!=="found";
    get("pause").hidden=state!=="running";
    get("score").hidden=state==="found" && score===0;
    get("message").textContent="";
    keys.clear();
    if(state==="pause") get("resume").focus({preventScroll:true});
  }
  function start() {
    score=distance=targetX=targetY=0;
    get("score").textContent="00 / 03";
    get("target").textContent=names[0];
    get("approach").style.transform="scaleX(0)";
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
  get("pause").onclick=()=>setState("pause");
  get("resume").onclick=()=>{setState("running");get("pause").focus()};
  get("skip").onclick=()=>{setState("found");paint(0);get("rewards").querySelector("a").focus()};
  get("exit").onclick=close;
  get("rewards").onclick=e=>{ if(e.target.closest("a")) close() };
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&playing&&state==="running") setState("pause");
  });
  window.addEventListener("resize",()=>{ if(playing){ resize();paint(0) } });
  window.addEventListener("keydown",event=>{
    if(!playing) return;
    if(event.key==="Escape") close();
    if(event.code==="Space" && !event.repeat && ["running","pause"].includes(state)
        && !["exit","dreamSound"].includes(event.target.id)){
      event.preventDefault();
      get(state==="pause"?"resume":"pause").click();
    }
    if(event.key.startsWith("Arrow")) { keys.add(event.key); event.preventDefault() }
  });
  window.addEventListener("keyup",event=>keys.delete(event.key));
  canvas.onpointermove=canvas.onpointerdown=event=>{
    if(state!=="running") return;
    targetX=Math.max(-.9,Math.min(.9,event.clientX/innerWidth*2-1));
    targetY=Math.max(-.85,Math.min(.85,1-event.clientY/innerHeight*2));
  };
  function open(){
    playing=true;
    score=distance=0;
    x=targetX=0;
    y=targetY=-.56;
    surface.hidden=false;
    document.body.classList.add("playing");
    buildScene();
    resize();
    setState("intro");
    get("score").textContent="00 / 03";
    get("start").focus({preventScroll:true});
    last=performance.now();
    tick(last);
  }
  return {open, close};
}
