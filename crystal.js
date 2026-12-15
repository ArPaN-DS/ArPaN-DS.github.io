// Each seed defines a solid cell bounded by the outer cut planes and its neighbours.
function cutIce(seeds, index, detail) {
  const geometry = new THREE.IcosahedronGeometry(1,detail);
  const origin = seeds[index] || new THREE.Vector3();
  const planes = [
    [.92,.32,.18,.82],[-.51,.67,.24,.84],[-.94,-.19,.15,.79],
    [.13,-.92,.22,.77],[.04,.17,1,.73],[-.25,.18,-1,.82],
    [.78,-.38,.21,.86],[-.48,-.34,.78,.84],[.08,1,-.3,.86],
    [.66,.4,-.6,.79],[-.42,-.88,-.24,.79],[.19,-.6,-.72,.86]
  ].map(([x,y,z,d])=>[new THREE.Vector3(x,y,z).normalize(),d]);
  for(const other of seeds){
    if(other===origin) continue;
    const n=other.clone().sub(origin).normalize();
    planes.push([n,n.dot(origin.clone().lerp(other,.5))]);
  }
  const positions=geometry.attributes.position;
  const frost=new Float32Array(positions.count);

  const v=new THREE.Vector3(),p=new THREE.Vector3();
  for(let i=0;i<positions.count;i++){
    v.fromBufferAttribute(positions,i);
    const b=v.dot(origin);
    let t=Math.sqrt(b*b+1-origin.lengthSq())-b;
    p.copy(v).multiplyScalar(t).add(origin);
    const {x,y,z}=p;
    const melt=.064*Math.sin(5*x+3*z)*Math.cos(4*y-2*x)+.018*Math.sin(14*y+9*z)*Math.cos(7*x);
    const outer=t+melt;
    t=outer;
    for(const [n,d] of planes){
      const slope=v.dot(n);
      if(slope<=.001) continue;
      const hit=(d-n.dot(origin))/slope;
      const blend=Math.max(0,.042-Math.abs(t-hit));
      t=Math.min(t,hit)-blend*blend/.168;
    }
    const rough=Math.max(0,1-11*(outer-t));
    frost[i]=rough;
    p.copy(v).multiplyScalar(t).add(origin);
    const chip=(.00036+.005*rough)*Math.sin(p.x*41+p.z*32)*Math.cos(p.y*49-p.x*23);
    p.addScaledVector(v,chip);
    positions.setXYZ(i,(p.x-origin.x)*.91,(p.y-origin.y)*1.27,(p.z-origin.z)*.91);
  }

  // Share normals across the triangle seams, keeping sharp cuts where the planes meet.
  const lookup=new Map(), indices=[], vertices=[], weather=[];
  for(let i=0;i<positions.count;i++){
    const p=v.fromBufferAttribute(positions,i);
    const key=[p.x,p.y,p.z].map(n=>Math.round(n*100000)).join("/");
    if(!lookup.has(key)){
      lookup.set(key,weather.length);
      vertices.push(p.x,p.y,p.z);
      weather.push(frost[i]);
    }
    indices.push(lookup.get(key));
  }
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("frost",new THREE.Float32BufferAttribute(weather,1));
  geometry.setAttribute("markId",new THREE.BufferAttribute(new Float32Array(weather.length).fill(seeds.length?index:-1),1));
  geometry.deleteAttribute("uv");
  geometry.deleteAttribute("normal");
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// The marks are extruded so the sides catch light as each project turns.
function projectMarks(){
  const metal=new THREE.MeshStandardMaterial({color:0xb6c3d2,metalness:.32,roughness:.22,transparent:false});
  const marks=[0,1,2].map(()=>new THREE.Group());
  function bar(i,x,y,width,height,angle=0) {
    const box=new THREE.Mesh(new THREE.BoxGeometry(width,height,.115),metal);
    box.rotation.z=angle;
    box.position.set(x,y,0);
    box.renderOrder=4;
    marks[i].add(box);
  }
  for(let j=0;j<3;j++){
    const y=.23-j*.23;
    bar(0,-.17,y,.396,.115,-.48);
    bar(0,.17,y,.396,.115,.48);
  }
  [.25,.49,.76,.46,.63,.34,.2].forEach((h,i)=>bar(1,(i-3)*.115,0,.072,h));
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    bar(2,.27*Math.cos(a),.27*Math.sin(a),.32,.069,a);
  }
  const stage=new THREE.Scene();
  const lens=new THREE.OrthographicCamera(-1.8,1.8,.6,-.6,.1,12);
  lens.position.z=4;
  marks.forEach((mark,i)=>{
    stage.add(mark);
    mark.position.x=(i-1)*1.2;
  });
  const map=new THREE.WebGLRenderTarget(864,288,{samples:2});
  return {marks,stage,lens,map};
}

function makeCrystal(){
  const root=document.querySelector("#object");
  const canvas=document.querySelector("#glass");
  const orbit=document.querySelector("#orbit");
  const ink=orbit.getContext("2d");
  const hit=document.querySelector("#touch");
  const cursor=document.querySelector("#cursor");
  const light=document.querySelector("#light");
  const windowSky=document.querySelector("#openingSky");
  const skyCtx=windowSky.getContext("2d");
  const paper=document.createElement("canvas");
  paper.width=paper.height=768;
  const painter=paper.getContext("2d");
  let renderer,scene,camera,whole,uniforms,emblems,drawWidth=0,drawHeight=0;
  let width=0,height=0,tiltX=0,tiltY=0,twist=0,holdStart=0,hold=0,hovered=false;
  let openDream,canEnter=false,pressed=false,visit=0;
  let pointer={x:innerWidth/2,y:innerHeight/2},mouse=null;
  const blocks=[],chips=[];
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  const lerp=(a,b,t)=>a+(b-a)*t;
  if(window.THREE && canvas.getContext("webgl2",{alpha:true,antialias:true})){
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(39,1,.1,45);
    camera.position.z=6.1;
    const texture=new THREE.CanvasTexture(paper);
    texture.generateMipmaps=false;
    texture.minFilter=THREE.LinearFilter;
    emblems=projectMarks();
    uniforms={logos:{value:emblems.map.texture},current:{value:0},strength:{value:0},page:{value:texture},night:{value:0},fracture:{value:0}};
    const material=new THREE.ShaderMaterial({
      uniforms,
      vertexShader:`
      attribute float frost,markId;
      varying vec3 label;
      varying float rough;
      varying vec3 viewN,local,eye;
      void main(){
        local=position;
        rough=frost;
        viewN=normalMatrix*normal;
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=-view.xyz;
        vec3 center=modelViewMatrix[3].xyz;
        label=vec3((view.xy-center.xy*view.z/center.z)/length(modelViewMatrix[0].xyz),markId);
        gl_Position=projectionMatrix*view;
      }`,
      fragmentShader:`
      varying vec3 label;
      uniform sampler2D page,logos;
      uniform float current,strength;
      uniform float night,fracture;
      varying float rough;
      varying vec3 viewN,local,eye;
      float hash(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float noise(vec3 x){
        vec3 i=floor(x), f=fract(x);
        f=f*f*(3.-2.*f);
        vec2 a=vec2(1.,0.);
        return mix(mix(mix(hash(i),hash(i+a.xyy),f.x),mix(hash(i+a.yxy),hash(i+a.xxy),f.x),f.y),
          mix(mix(hash(i+a.yyx),hash(i+a.yyx+a.xyy),f.x),mix(hash(i+a.yxx),hash(i+1.),f.x),f.y),f.z);
      }
      void main(){
        vec3 v=normalize(eye);
        vec3 n=normalize(viewN);
        float grain=.35*noise(local*94.)+.4*noise(local*31.)+.25*noise(local*5.);
        float weather=smoothstep(.56,.86,grain+.23*rough);
        vec3 ripple=vec3(noise(local*4.),noise(local*6.+7.),noise(local*10.+3.))-.5;
        n=normalize(n+.079*ripple+(grain-.5)*vec3(.06,.06,.02)+weather*(noise(local*165.)-.5)*.34);
        float facing=abs(dot(n,v));
        float rim=pow(1.-facing,1.75);
        vec3 r=reflect(-v,n);
        vec2 screen=.5-eye.xy/(eye.z*.708);
        vec2 bend=n.xy*(.126+.13*facing)+.021*ripple.xy;
        vec2 uv=screen-bend;
        vec2 fringe=bend*(.009+.037*rim);
        vec3 pageLight=vec3(texture2D(page,uv+fringe).r,texture2D(page,uv).g,texture2D(page,uv-fringe).b);
        vec3 ice=mix(vec3(.78,.815,.82),vec3(.99,1.025,1.03),.53+.45*n.y);
        vec3 body=pageLight*ice+vec3(.018,.026,.034);
        float strip=abs(r.y*.84-r.x*.45+.025*grain);
        float shine=1.-smoothstep(.01,.12,abs(strip-.57));
        vec3 room=mix(vec3(.065,.075,.10),vec3(.68,.73,.75),smoothstep(-.4,.61,r.y));
        room*=.13+.87*smoothstep(.06,.21,strip);
        room+=.8*shine+.85*smoothstep(.87,.99,r.x);
        float frame=smoothstep(.29,.84,1.-facing+.18*rough);
        vec3 color=mix(body,room,.036+.68*rim);
        color*=1.-frame*.21;
        color=mix(color,vec3(.81,.875,.89),.27*(1.-smoothstep(.16,.47,length(screen-.5)*2.)));
        float crease=abs(noise(local*3.4+grain*.08)-.52);
        color+=.13*(1.-smoothstep(.0,.005,crease))*rough;
        color+=.047*cos(11.*r.x+7.*r.y+vec3(0.,2.,4.))*rim;
        color=mix(color,vec3(.91,.95,.97),weather*.36);
        color+=.16*pow(max(0.,dot(r,normalize(vec3(-.45,.83,.47)))),14.);
        float edges=.43*pow(1.-facing,8.)+.32*(1.-smoothstep(.0,.014,abs(strip-.55)))+.3*smoothstep(.70,.81,grain);
        float a=abs(dot(local,vec3(.34,.93,-.29))+.05*ripple.x-.15);
        float b=abs(dot(local,vec3(-.78,.18,.59))+.08*ripple.z+.18);
        float seams=1.-smoothstep(.002,.013,min(a,b));
        vec3 dusk=vec3(.027,.021,.078)+room*.135+rim*vec3(.12,.14,.23)+weather*.05;
        color=mix(color,dusk,night);
        vec2 q=(label.xy-.112*n.xy+.028*ripple.xy+.068*(grain-.5)*weather)/1.2+.5;
        float index=label.z<-.5?current:label.z;
        q.x=(clamp(q.x,0.,1.)+index)/3.;
        vec4 emblem=texture2D(logos,q);
        vec3 silver=pow(emblem.rgb,vec3(.385));
        float cover=strength*emblem.a*(1.-.8*weather)*(1.-rim);
        color=mix(color,silver,cover);
        color+=edges*(1.-.46*night)+seams*(.05+.59*fracture);
        gl_FragColor=vec4(color,1.);
      }`
    });
    function add(geometry){
      const obj=new THREE.Mesh(geometry,material);
      scene.add(obj);
      return obj;
    }
    whole=add(cutIce([],0,46));
    const seeds=[[-.4,.08,.07],[.29,.45,-.1],[.23,-.45,.06]].map(a=>new THREE.Vector3(...a));
    seeds.forEach((v,i)=>{
      const obj=add(cutIce(seeds,i,24));
      obj.userData.center=v.clone().multiply(new THREE.Vector3(.91,1.27,.91));
      blocks.push(obj);
    });
    for(let i=0;i<19;i++) chips.push(add(blocks[i%3].geometry));
    emblems.stage.add(new THREE.HemisphereLight(0xf4fbff,0x4b475f,1.38));
    const sun=new THREE.DirectionalLight(0xffffff,2.1);
    sun.position.set(-3,5,1.1);
    emblems.stage.add(sun);
  }

  const labels=["AGENTIC RAG  ·  EVIDENCE RETRIEVAL","VOICE AI  ·  LIVE INTERVIEWS","CREDIT RISK  ·  DATA SCIENCE"];
  function ring(ctx,side,view){
    const text=(labels[view.symbol]+"   ✦   ").repeat(3);
    ctx.save();
    ctx.translate(side/2,side/2);
    ctx.rotate(-.49+.086*Math.sin(view.time*.4));
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.font="400 "+Math.max(9,side*.016)+"px DM";
    ctx.letterSpacing="0px";
    for(let i=0;i<text.length;i++){
      const a=i/text.length*Math.PI*2+view.time*.145;
      const d=Math.sin(a),c=Math.cos(a);
      if((ctx===painter && d>0) || (ctx===ink && d<=0 && Math.abs(c)<.52) || text[text.length-1-i]===" ") continue;
      ctx.save();
      ctx.translate(side*.432*c,side*.099*d);
      ctx.rotate(Math.atan2(-.229*c,d));
      ctx.scale(Math.max(.16,Math.abs(d)),.8+d*.21);
      ctx.fillStyle=view.night>.4?"#e2e2ff":d>0?"#49494e":"#88888b";
      ctx.fillText(text[text.length-1-i],0,0);
      ctx.restore();
    }
    ctx.restore();
  }

  let lastPaint="";
  function paint(view,side,alpha){
    const key=view.scroll>1 && alpha<.01 ? Math.round(view.x)+"/"+Math.round(side):[view.x,view.y,side,view.offset,view.baseline,alpha>0?view.time*30:0,view.symbol].map(Math.round).join("/");
    if(lastPaint===key) return;
    lastPaint=key;
    const {x,y,baseline,font,headline,offset}=view;
    const scale=paper.width/side;
    painter.setTransform(scale,0,0,scale,0,0);
    painter.fillStyle="#eceae4";
    painter.fillRect(0,0,side,side);
    const step=width*(view.mobile?.904/6:.9444/12);
    painter.fillStyle="#d6d5d0";
    for(let i=-9;i<=9;i++) painter.fillRect(width/2+step*i-x+side/2,0,1,side);
    if(view.scroll<1 && !view.still){
      painter.fillStyle="#121212";
      painter.font=font;
      painter.letterSpacing=view.spacing;
      painter.textBaseline="middle";
      painter.fillText(headline,offset-x+side/2,baseline-y+side/2);
    }
    if(alpha>.01){
      painter.globalAlpha=alpha;
      ring(painter,side,view);
      painter.globalAlpha=1;
    }
    if(uniforms) uniforms.page.value.needsUpdate=true;
  }

  function drawSky(view,opening){
    const ctx=skyCtx,t=view.time;
    windowSky.style.opacity=ease(opening*2);
    if(opening<.001) return;
    ctx.clearRect(0,0,800,800);
    ctx.save();
    ctx.translate(400,400);
    const radius=309*ease(opening);
    ctx.beginPath();
    for(let i=0;i<=280;i++){
      const a=i/280*Math.PI*2;
      const r=radius*(1+.021*Math.sin(a*7+t*1.5)+.012*Math.cos(a*13-t*3)+.006*Math.sin(a*71+t*5)+.004*Math.cos(a*101-t*4));
      ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.drawImage(view.sky,-575+18*Math.sin(t*.3),-347,1220,690);
    const glow=ctx.createLinearGradient(0,-300,0,300);
    glow.addColorStop(0,"#07033433");glow.addColorStop(.6,"#35149145");glow.addColorStop(1,"#251051bd");
    ctx.fillStyle=glow;ctx.fillRect(-400,-400,800,800);
    ctx.fillStyle="#fff";
    for(let i=0;i<140;i++){
      const z=(i*.618+t*.10)%1;
      const a=31*i;
      ctx.globalAlpha=Math.sin(Math.PI*z);
      ctx.fillRect(Math.cos(a)*330*z,Math.sin(a)*330*z,1+z*2,1+z*2);
    }
    ctx.restore();
    ctx.shadowBlur=42;ctx.shadowColor="#864aff";
    ctx.lineWidth=18;ctx.strokeStyle="#9768ff9c";ctx.stroke();
    ctx.shadowBlur=12;ctx.lineWidth=8;ctx.strokeStyle="#d8cfff";ctx.stroke();
    ctx.shadowBlur=0;ctx.lineWidth=4;ctx.strokeStyle="#fff";ctx.stroke();
    ctx.restore();
  }

  function arrange(view,opening){
    const {diameter,time,portal,spread,night,dive,work,passage,progress}=view;
    const separate=Math.max(opening,spread);
    const scale=diameter*2.09;
    // The intact sculpture only needs a small drawing buffer. Expand it for flying fragments.
    const compact=separate<.001 && night===0 && (!work || view.after===1);
    const extent=Math.ceil(Math.min(width*(view.mobile?.83:.49),height*.78));
    const w=compact?extent:width, h=compact?extent:height;
    if(drawWidth!==w||drawHeight!==h){
      drawWidth=w;drawHeight=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(3100000/(w*h))));
      renderer.setSize(w,h,false);
      canvas.style.width=w+"px";canvas.style.height=h+"px";
    }
    const left=compact?Math.round(view.x-w/2):0;
    const top=compact?Math.round(view.y-h/2):0;
    canvas.style.transform="translate3d("+left+"px,"+top+"px,0)";
    camera.setViewOffset(scale,scale,scale/2-view.x+left,scale/2-view.y+top,w,h);
    const orientation=new THREE.Euler(.15+tiltY+.22*Math.sin(time*.69),time*.48+tiltX+twist-.55,.54+.32*Math.cos(time*.68)+.32*spread);
    whole.rotation.copy(orientation);
    whole.visible=separate<.001;
    whole.scale.setScalar(1-.075*Math.sin(dive*Math.PI));
    uniforms.night.value=night;
    uniforms.fracture.value=Math.max(passage,hold,dive);
    const unit=diameter*.484;
    const activeFilm=work*(1-passage)*(1-night)*(1-view.contact)*(1-view.after);
    const radiusX=Math.min(width*.325/unit,2.13),radiusY=Math.min(height*.29/unit,1.18);
    for(let i=0;i<3;i++){
      const block=blocks[i];
      block.visible=!whole.visible;
      const smooth=ease(separate*(1.17+i*.1)-i*.085);
      const x=[-radiusX,radiusX*.78,radiusX*.72][i];
      const y=[-.08,radiusY,-radiusY][i];
      const sway=Math.sin(time*1.13+i*2.5)*.105;
      const start=block.userData.center.clone().applyEuler(orientation);
      const end=new THREE.Vector3(x+sway,y+.14*Math.cos(time+i*3),.42*Math.sin(time*.56+i*2));
      if(spread>opening) end.multiplyScalar(.65);
      block.position.copy(start).lerp(end,smooth);
      block.quaternion.copy(whole.quaternion).slerp(new THREE.Quaternion().setFromEuler(
        new THREE.Euler(.43*Math.sin(time+i),time*.35+i*1.73,.45*Math.cos(time*.8+i))),smooth);
      block.scale.setScalar(1-smooth*(view.mobile?.63:.42));
      block.position.multiplyScalar(1+dive*1.5);
      block.position.z+=dive*(2.2+i);
      const mark=emblems.marks[i];
      mark.visible=i===view.symbol||separate>0;
      mark.scale.setScalar(lerp(1.06,.90,smooth));
      mark.rotation.set(.24*Math.sin(time+i),.65*Math.sin(time*.84+i)+view.turn*1.47,.24*Math.cos(time*.6+i)-.15);
    }
    uniforms.current.value=view.symbol;
    const logoVisibility=lerp(.56+.11*Math.sin(time*2.1),.71,ease(view.scroll));
    uniforms.strength.value=logoVisibility*(1-passage*(1-portal))*(1-dive)*(1-view.turn);
    renderer.setRenderTarget(emblems.map);
    renderer.render(emblems.stage,emblems.lens);
    renderer.setRenderTarget(null);
    const debris=Math.max(spread,opening,activeFilm,night*.48);
    chips.forEach((chip,i)=>{
      chip.visible=debris>.01 && !view.still;
      if(!chip.visible) return;
      const a=i*2.4+time*.085+progress*.45;
      const distance=(.35+.06*(i%5));
      const dx=(width*.5-view.x+width*distance*Math.cos(a))/unit;
      const filmBand=height*(i%2?.84:.18)+Math.sin(a)*height*.054;
      const screenY=lerp(height*(.5-distance*.84*Math.sin(a)),filmBand,activeFilm);
      const dy=(view.y-screenY)/unit;
      const f=ease(debris*(1.6-(i%6)*.093));
      const z=Math.sin(i*2.47+time*.44)*1.62+dive*3;
      chip.position.set(dx*f,dy*f*(1-activeFilm*z/6.1),z);
      chip.rotation.set(i+time*.34,time*.57+i*3,Math.cos(time*.88+i)*1.08);
      chip.scale.setScalar((.062+Math.pow(i%5,2)*.013)*f*(1-activeFilm*(view.mobile?.85:.28)));
    });
    renderer.render(scene,camera);
  }
  function render(view){
    const {x,y,diameter,time,dt,still,scroll,mobile,night}=view;
    const side=diameter*2.09;
    if(width!==innerWidth||height!==innerHeight){
      width=innerWidth;height=innerHeight;
      drawWidth=0;
    }
    const ready=view.passage>.84;
    hit.hidden=!(scroll<.48 || ready) || view.opacity<.5;
    if(hit.hidden) { hovered=false;pressed=false;cursor.classList.remove("over") }
    if(pressed){
      hold=Math.min(1,(performance.now()-holdStart)/940);
      if(hold>=1){ pressed=false;openDream() }
    } else if(view.dive===0) hold=0;
    const damp=still?1:1-Math.exp(-dt*7);
    visit+=((hold>0?hold:0)-visit)*damp;
    const opening=Math.max(view.portal,ease((visit-.16)*1.4),ease(view.dive*2.2));
    canEnter=ready||still;
    root.style.opacity=view.opacity*(1-ease((view.dive-.55)*2.23));
    if(view.opacity<.001) return;
    const point="translate3d("+x+"px,"+y+"px,0)";
    for(const el of [light,orbit,windowSky]) el.style.transform=point;
    hit.style.transform="translate3d("+x+"px,"+Math.round(view.hitY)+"px,0)";
    light.style.width=diameter*1.61+"px";
    light.style.height=diameter*1.85+"px";
    light.style.opacity=(1-opening)*(1-night*.91)*(1-.75*view.work*(1-view.contact));

    orbit.style.width=side+"px";
    hit.style.left=hit.style.top=0;
    hit.style.width=hit.style.height=diameter*.93+"px";
    const hint=ready?"Enter the dream":"Hold to dream";
    hit.firstElementChild.hidden=ready;
    if(hit.firstElementChild.textContent!==hint) hit.firstElementChild.textContent=hint;
    windowSky.style.width=diameter*(1.12+view.dive*3)+"px";
    const res=Math.max(128,Math.round(side*Math.min(devicePixelRatio*1.35,1.65)/64)*64);
    if((!renderer||(!mobile && (scroll<1.15||view.contact>0))) && orbit.width!==res) orbit.width=orbit.height=res;
    tiltX+=((pointer.x/width-.5)*.8-tiltX)*damp;
    tiltY+=((pointer.y/height-.5)*.52-tiltY)*damp;
    twist+=(view.angle-twist)*damp;
    const alpha=mobile||still?0:(1-opening)*(1-view.turn)*Math.max(1-view.scroll*.87,view.contact,0);
    paint(view,side,alpha);
    drawSky(view,opening);
    if(!renderer||alpha>.01){
      ink.setTransform(res/side,0,0,res/side,0,0);
      ink.clearRect(0,0,side,side);
    }
    orbit.hidden=!!renderer && alpha<=.01;
    if(renderer) arrange(view,opening);
    else if(opening<.1){
      ink.save();
      ink.translate(side/2,side/2);
      ink.rotate(.43+.22*Math.sin(time*.6));
      ink.beginPath();
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9;
        ink.lineTo(Math.sin(a)*side*.18,Math.cos(a)*side*.265);
      }
      ink.closePath();ink.clip();
      ink.drawImage(paper,-side*.42,-side*.42,side*.84,side*.84);
      const tint=ink.createLinearGradient(-side*.15,0,side*.15,side*.13);
      ["#434959","#ecfaff99","#aed4e456","#fff","#697585"].forEach((c,i)=>tint.addColorStop(i/4,c));
      ink.fillStyle=tint;ink.fillRect(-side/2,-side/2,side,side);
      ink.restore();
    }
    if(alpha>.01){
      ink.globalAlpha=alpha;
      ring(ink,side,view);
      ink.globalAlpha=1;
    }
    if(mouse){
      cursor.classList.toggle("over",hovered);
      cursor.style.setProperty("--progress",1-hold);
      if(cursor.dataset.ready!==String(ready)){
        cursor.dataset.ready=ready;
        cursor.querySelector("b").innerHTML=ready?"Enter<br>the dream":"Hold<br>to dream";
      }
    }
  }
  window.addEventListener("pointermove",event=>{
    if(event.pointerType!=="mouse") return;
    pointer={x:event.clientX,y:event.clientY};
    mouse=true;
    cursor.style.transform="translate3d("+pointer.x+"px,"+pointer.y+"px,0)";
    cursor.hidden=false;
  });
  document.addEventListener("pointerleave",()=>cursor.hidden=true);
  hit.onpointerenter=event=>{hovered=event.pointerType==="mouse"};
  hit.onpointerleave=()=>{hovered=false;pressed=false};
  hit.onpointerdown=event=>{
    if(event.button!==0 || canEnter) return;
    holdStart=performance.now();
    pressed=true;
  };
  hit.onpointercancel=hit.onpointerup=()=>{pressed=false};
  window.addEventListener("blur",()=>{pressed=hovered=false;cursor.hidden=true});
  hit.oncontextmenu=event=>event.preventDefault();
  hit.onclick=event=>{if(canEnter || event.detail===0)openDream()};
  return {render,onEnter(fn){openDream=fn},reset(){pressed=false;hold=visit=0;hovered=false}};
}
