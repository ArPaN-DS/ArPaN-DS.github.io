const get = id => document.getElementById(id);
const motionButton = get("motion");
const motionURL = new URL(location.href);
const motionKey = "arpan.wake.motion";
let motionChoice = motionURL.searchParams.get("motion");
if (motionChoice === "full" || motionChoice === "reduced") {
  // Consume the preview option once so reloading respects later button presses.
  try { localStorage.setItem(motionKey, motionChoice) } catch {}
  motionURL.searchParams.delete("motion");
  history.replaceState(history.state, "", motionURL);
} else {
  motionChoice = null;
  try { motionChoice = localStorage.getItem(motionKey) } catch {}
}
function applyMotion(){
  const still = motionChoice === "reduced";
  document.documentElement.dataset.motion = still ? "reduced" : "full";
  motionButton.textContent = still ? "Motion off" : "Motion on";
  motionButton.setAttribute("aria-pressed", String(!still));
  motionButton.hidden = false;
  return still;
}
let reducedMotion = applyMotion();
const small = matchMedia("(max-width:760px)");
const projects=Object.keys(PROJECT_DETAILS);
const features=[
  {name:"Neuro-Symbolic Agentic RAG",short:"Agentic RAG",area:"Retrieval systems",asset:"retrieval",stack:"Qwen / Milvus / BGE-M3 / Django"},
  {name:"AI Interview System",short:"Voice AI",area:"Conversational systems",asset:"voice",stack:"FastAPI / Gemini Live / WebSockets"},
  {name:"Enterprise Credit Risk Engine",short:"Credit risk",area:"Data science",asset:"risk",stack:"Python / Scikit-learn / AWS"}
];
const slug = title => title.toLowerCase().replace("neuro-symbolic ","").replace(/[^a-z0-9]+/g,"-");
const projectLink = title => "#project/"+slug(title);
const specialties = {
  agent: ["agentic-rag","audio-text-ai-agent"],
  retriev: ["agentic-rag","ai-interview-system"],
  speech: ["ai-interview-system","swar-chihnayan","real-time-call-screener","face-meet","live-deepfake-audio-detector","speech-emotion-recognition","audio-text-ai-agent","ai-audio-cutter-service","browser-audio-editing-suite"],
  data: ["enterprise-credit-risk-engine","llm-sustainability-pipeline","speech-emotion-recognition","live-deepfake-audio-detector"],
  API: ["ai-interview-system","real-time-call-screener","ai-audio-cutter-service","enterprise-credit-risk-engine","agentic-rag","face-meet"]
};
let specialty="";
const crystal = makeCrystal();
const track=get('frames');
const preview=get('skyPreview');
const sheet = get("sheet");
const details = get("details");
const headline = get("headline");
const statement = headline.textContent;
const faces = Array.from(document.querySelectorAll(".disciplines button"));
let topic=0, active=-1, audio, volume, elapsed=0, last=0, dive=0;
let mode="wake", origin, unit=0, layout, search="";
const clamp=value=>Math.max(0,Math.min(1,value));
const smooth=value=>{const p=clamp(value);return p*p*(3-2*p)};
const mix=(a,b,t)=>a+(b-a)*t;

let soundEnabled=false, musicTimer, nextBeat, beat=0, dreamLayer;
function chime(frequency,t=audio?.currentTime,level=.075,output=volume) {
  if(!soundEnabled || audio?.state!=="running") return;
  for(const multiple of [1,2.01,3.98]){
    const tone=audio.createOscillator();
    const gain=audio.createGain();
    tone.frequency.value=frequency*multiple;
    gain.gain.value=0;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level/multiple,t+.025);
    gain.gain.exponentialRampToValueAtTime(.00001,t+1.7/multiple);
    tone.connect(gain).connect(output);
    tone.start(t);tone.stop(t+2);
  }
}
function createScore(){
  audio=new AudioContext();
  volume=audio.createGain();
  volume.gain.value=0;
  volume.connect(audio.destination);
  dreamLayer=audio.createGain();
  dreamLayer.gain.value=mode==="wake"?0:1;
  dreamLayer.connect(volume);
  for(const [i,hz] of [130.81,196,261.8,329.63,392.4,523.25].entries()){
    const tone=audio.createOscillator(), swell=audio.createOscillator();
    const depth=audio.createGain(), voice=audio.createGain();
    tone.frequency.value=hz;
    voice.gain.value=.049/(1+i*.34);
    swell.frequency.value=.052+i*.019;
    depth.gain.value=voice.gain.value*.74;
    swell.connect(depth).connect(voice.gain);
    tone.connect(voice).connect(i<4?volume:dreamLayer);
    swell.start();
    tone.start();
  }
  audio.onstatechange=syncSound;
  nextBeat=0;
}
const melody=[523.25,659.25,784,587.33,440,523.25,392,587.33];
function scheduleScore(){
  if(!soundEnabled || document.hidden || audio.state!=="running") return;
  const now=audio.currentTime;
  if(nextBeat<now) nextBeat=now+.08;
  while(nextBeat<now+.4){
    const note=melody[beat%melody.length];
    if(beat%2===0) chime(note,nextBeat,.038);
    chime(note*.5,nextBeat+.5,.055,dreamLayer);
    nextBeat+=1.25;
    beat++;
  }
}
function syncSound(){
  const on=soundEnabled && audio?.state==="running";
  const label=on?"Sound on":"Sound off";
  for(const button of [get("sound"),get("mobileSound"),get("dreamSound")]){
    if(!button) continue;
    button.setAttribute("aria-pressed",String(on));
    (button.querySelector("span")||button).textContent=label;
  }
}
async function updateAudio(){
  clearInterval(musicTimer);
  if(!audio) return;
  if(!soundEnabled || document.hidden){
    volume.gain.setTargetAtTime(0,audio.currentTime,.012);
    await new Promise(resolve=>setTimeout(resolve,85));
    if(!soundEnabled || document.hidden) await audio.suspend();
  }else{
    await audio.resume();
    if(!soundEnabled || document.hidden) return;
    volume.gain.setTargetAtTime(1,audio.currentTime,.04);
    clearInterval(musicTimer);
    scheduleScore();
    musicTimer=setInterval(scheduleScore,200);
  }
  syncSound();
}
function soundError(){
  soundEnabled=false;
  clearInterval(musicTimer);
  if(volume) volume.gain.value=0;
  syncSound();
  for(const button of [get("sound").querySelector("span"),get("mobileSound"),get("dreamSound")]){
    if(button) button.textContent="Sound unavailable";
  }
}
async function soundToggle(){
  try {
    if(!audio || audio.state==="closed") createScore();
    soundEnabled=!(soundEnabled && audio.state==="running");
    await updateAudio();
    if(soundEnabled) chime(392);
  } catch { soundError() }
}
document.addEventListener("visibilitychange",()=>updateAudio().catch(soundError));
get("sound").onclick=soundToggle;
const studies = [
  ["Evidence retrieval","A second model checks each draft against the passages the agent retrieved."],
  ["Live audio","The interviewer looks up relevant context while the candidate is still speaking."],
  ["Credit risk","A credit risk model scores the likelihood of default."]
];
track.innerHTML=features.map((f,i)=>`
  <article class="frame" style="--index:${i}">
    <a class="cover" href="${projectLink(f.name)}" aria-label="View ${f.name}" tabindex="-1"><img src="assets/${f.asset}-study.webp" alt=""></a>
    <div class="study" aria-hidden="true"><span>${studies[i][0]}</span><canvas width="720" height="420"></canvas></div>
    <p class="study-note">${studies[i][1]}</p>
    <div class="description">
      <span class="eyebrow">0${i+1} / ${f.area}</span>
      <h3>${f.short}</h3>
      <p>${f.stack}</p>
      <a href="${projectLink(f.name)}" class="action">Open project →</a>
    </div>
  </article>`).join("");
get("rewards").innerHTML=features.map(f=>`<a href="${projectLink(f.name)}">${f.short} ↗</a>`).join("");
const frames=[...document.querySelectorAll(".frame")];
function choose(index){
  if(index===active) return;
  active=index;
  get("counter").textContent="0"+(index+1)+" / 03";
  frames.forEach((frame,i)=>{
    frame.classList.toggle("active",index===i);
    frame.querySelector(".description a").tabIndex=index===i?0:-1;
  });
  if(scrollY>=get("work").offsetTop-50) chime([370,440,494][index]);
}
function goToFrame(index){
  const work=get("work");
  const step=layout.workStep;
  window.scrollTo({top:work.offsetTop+step*index,behavior:reducedMotion?"instant":"smooth"});
}
get("next").onclick=()=>goToFrame((active+1)%3);
get("previous").onclick=()=>goToFrame((active+2)%3);
function showArchive(filter=""){
  search="";
  specialty=filter;
  location.hash="projects";
}
get("archive").onclick=()=>showArchive();
faces.forEach((button,index)=>{
  function select() {
    if(topic!==index) chime(320+index*35);
    topic=index;
    requestDraw();
    faces.forEach(el=>el.classList.toggle("active",el===button));
  }
  button.onmouseenter=button.onfocus=select;
  button.onclick=()=>{
    if(button.dataset.topic==="research") location.hash="research";
    else showArchive(button.dataset.topic);
  };
});
faces[0].classList.add("active");

function measure(){
  headline.textContent=statement;
  unit=headline.getBoundingClientRect().width;
  if(!reducedMotion) headline.textContent=statement.repeat(2);
  const css=getComputedStyle(headline);
  const work=get("work");
  layout={
    height:get("home").offsetHeight,
    disciplines:get("disciplines").offsetTop,
    work:work.offsetTop,
    workStep:(work.offsetHeight-work.firstElementChild.offsetHeight)/(small.matches||reducedMotion?2:2.48),
    portal:get("portal").offsetTop,
    research:get("research").offsetTop,
    blog:get("blog").offsetTop,
    contact:get("contact").offsetTop,
    total:document.documentElement.scrollHeight,
    rows:faces.map(el=>el.offsetTop+el.offsetHeight/2+get("disciplines").offsetTop),
    font:"600 "+css.fontSize+" Tight",
    spacing:css.letterSpacing,
    fontSize:parseFloat(css.fontSize)
  };
}
measure();
document.fonts.ready.then(()=>{measure(); requestDraw()});
window.addEventListener("resize",measure);

const plots=frames.map(frame=>frame.querySelector("canvas").getContext("2d"));
function diagram(index,time) {
  const ctx=plots[index];
  ctx.clearRect(0,0,720,420);
  ctx.strokeStyle="#ffffff30";
  for(let i=0;i<720;i+=36) {
    ctx.beginPath();ctx.moveTo(i,64);ctx.lineTo(i,385);ctx.stroke();
  }
  if(index===0){
    for(let i=0;i<9;i++){
      const y=96+i*32, selected=i===2||i===4||i===7;
      ctx.strokeStyle=selected?"#eee":"#ffffff60";
      ctx.beginPath();ctx.moveTo(53,y);ctx.bezierCurveTo(315,y,330,225,590,225);ctx.stroke();
      const f=selected?(time*.41+i*.2)%1:0;
      ctx.fillStyle=selected?"#ff7840":"#eceae4";
      ctx.beginPath();ctx.arc(53+537*f,mix(y,225,smooth(f)),selected?7:3,0,2*Math.PI);ctx.fill();
    }
    ctx.strokeStyle="#fff";ctx.strokeRect(590,190,68,68);
  } else if(index===1){
    for(let i=0;i<104;i++){
      const x=i*6.5+22;
      const f=Math.sin(i*.12-time*3)*Math.cos(i*.23+time);
      const height=3+Math.abs(f*130*Math.sin(i*.03));
      ctx.fillStyle=i>72?"#ff7840":"#eceae4";
      ctx.fillRect(x,223-height,3,height*2);
    }
  } else {
    for(let i=0;i<48;i++){
      const h=230*Math.exp(-(((i-20)/11)**2));
      ctx.fillStyle=i>30?"#ff7840":"#eceae4";
      ctx.fillRect(30+i*14,360-h,10,h);
    }
  }
}
let priorScroll=scrollY, visualScroll=scrollY, lastNight="", lastCaption="";
const filmLink=get("filmLink");
const twilight=get("twilight");
const revealObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) target.classList.toggle("pending",!isIntersecting);
},{rootMargin:"5% 0px -3% 0px"});
for(const el of document.querySelectorAll(".statement,.bio,.disciplines button,.ledger>*")){
  el.classList.add("reveal");
  revealObserver.observe(el);
}
function draw(now){
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));
  last=now;
  if(mode==="dream" || document.hidden || sheet.open) return;
  const still=reducedMotion, mobile=small.matches;
  if(!still) elapsed+=dt;
  const w=innerWidth, h=layout.height;
  const goal=Math.max(0,scrollY);
  visualScroll+= (goal-visualScroll)*(still||mobile?1:1-Math.exp(-dt*12));
  if(Math.abs(goal-visualScroll)<.5 || Math.abs(goal-visualScroll)>h*.42) visualScroll=goal;
  const scroll=visualScroll;
  const hero=scroll/h;
  const about=smooth(hero*1.42);
  const discipline=smooth((scroll-layout.disciplines+h*.83)/(.73*h));
  const work=smooth((scroll-layout.work+h*.8)/(.77*h));
  const progress=Math.max(0,Math.min(mobile||still?2:2.48,(scroll-layout.work)/layout.workStep));
  const index=Math.min(2,Math.floor(progress+(mobile||still?.5:.30)));
  const toPortal=smooth((scroll-layout.portal+h*.77)/(h*.77));
  const open=still?1:smooth((scroll-layout.portal+h*.02)/(h*(mobile?.57:.96)));
  const rejoin=smooth((scroll-layout.research+h*.72)/(h*.66));
  const dawn=smooth((scroll-layout.blog+h*.76)/(.56*h));
  const contact=smooth((scroll-layout.contact+.76*h)/(.72*h));
  const night=smooth((scroll-layout.portal+h*.75)/(h*1.14))*(1-dawn);
  const passage=toPortal*(1-rejoin);
  const phase=Math.round(night*200);
  if(phase!==lastNight){
    lastNight=phase;
    const blend=(1-night)*night*4;
    twilight.style.opacity=Math.min(1,night*1.35);
    const gradient=[ [10,8,29],[12,10,35] ].map((base,i)=>{
      const warm=i?[150,81,67]:[72,56,95];
      return "rgb("+base.map((n,j)=>Math.round(mix(n,warm[j],blend))).join(" ")+")";
    });
    twilight.style.background="linear-gradient("+gradient.join(",")+")";
    document.body.classList.toggle("night",night>.44);
  }
  if(discipline>0 && work<1 && priorScroll!==scroll && !document.querySelector(".disciplines button:focus-visible")){
    const center=scroll+h*.48;
    const nearest=layout.rows.reduce((a,b)=>Math.abs(b-center)<Math.abs(a-center)?b:a);
    topic=layout.rows.indexOf(nearest);
    faces.forEach((el,i)=>el.classList.toggle("active",i===topic));
  }
  priorScroll=scroll;
  choose(index);
  const film=mobile?Math.floor(progress)+smooth((progress%1-.25)*2):progress;
  const caption=mobile||still||Math.abs(film-index)<.13?"":features[index].short;
  if(caption!==lastCaption){
    filmLink.hidden=!caption;
    filmLink.href=projectLink(features[index].name);
    filmLink.textContent=caption+" ↗";
    frames[index].querySelector(".description a").tabIndex=caption?-1:0;
    lastCaption=caption;
  }
  track.style.transform=still?"none":"translate3d("+(-film*(mobile?100:157))+"%,0,0)";
  if(!mobile && !still && work>0 && toPortal<1) diagram(Math.floor(progress),elapsed);
  // Let the first composition settle before revealing the rest of the line.
  const travel=Math.max(0,elapsed-4);
  const offset=w*.028-(travel*smooth(travel/3)*(mobile?31:65)+scroll*.83)%Math.max(1,unit);
  headline.style.transform=still?"none":"translate3d("+offset+"px,0,0)";
  const startX=mix(mix(.5,.795,about),.829,discipline);
  const projectX=still?.28:.28-1.57*(film-Math.round(Math.min(2,film)));
  const desktopX=mix(mix(mix(startX,projectX,work),.5,toPortal),.797,rejoin);
  const heroSize=Math.min(w*.318,h*.51);
  let diameter=heroSize*mix(mix(mix(1,.79,about),.66,discipline),.57,work);
  diameter=mix(mix(diameter,heroSize,toPortal),heroSize*(.62+.14*contact),rejoin);
  let x=w*desktopX, y=h*(.5-.10*work*(1-toPortal));
  let opacity=1;
  if(mobile){
    const heading=Math.min(92,h*.11);
    const size=Math.min(w*.55,h*.35);
    const rest=Math.min(w*.20,h*.13);
    const stops=[h,layout.disciplines,layout.research,layout.blog,layout.contact];
    const target=stops.reduce((a,b)=>Math.abs(b-scroll)<Math.abs(a-scroll)?b:a);
    const dock=smooth(hero*1.18);
    x=mix(mix(w*.50,w*.82,dock),w*.5,passage);
    y=mix(mix(h*.50-scroll*.35,target-scroll+heading,dock),h*.5,passage);
    diameter=mix(mix(size,rest,dock),size,passage);
    opacity=mix(1,1-smooth((Math.abs(target-scroll)/h-.07)*3),dock);
    if(work>0 && toPortal<1) {
      const visible=work*(1-toPortal);
      x=mix(x,w*.81,visible);
      y=mix(y,h*.51,visible);
      diameter=mix(diameter,rest*1.18,visible);
      opacity=mix(opacity,h<600?0:1,visible);
    }
    opacity=mix(opacity,1,passage);
  }
  if(still && hero<.6){ diameter=Math.min(w*.38,h*.25);y=h*.56-scroll }
  const cycle=elapsed/3;
  const symbol=work>.45 && rejoin<.5?Math.round(Math.min(2,film)):discipline>.4 && work<=.45?[0,0,1,2,0,2][topic]:Math.floor(cycle+.1)%3;
  const turn=still?0:Math.sin(Math.PI*smooth((cycle%1-.8)*5))*(work<.3&&discipline<.4?1:0);
  const spread=still?0:Math.sin(Math.PI*work)*(1-toPortal);
  const portal=passage*open;
  crystal.render({x,y:y+Math.sin(elapsed*.93)*6,hitY:y,opacity,diameter,time:elapsed,dt,
    angle:about*1.15+discipline*topic*.65*(1-work)+work*(2+progress*1.4),scroll:hero,work,symbol,turn,
    night,portal,spread,passage,after:rejoin,contact,dive,still,mobile,sky:preview,progress,
    headline:headline.textContent,font:layout.font,spacing:layout.spacing,offset,baseline:h*.5-scroll+layout.fontSize*.03});
}
let raf=0;
function requestDraw() {
  if(!raf && !document.hidden && mode!=="dream" && !sheet.open) raf=requestAnimationFrame(loop);
}
function loop(now){
  raf=0;
  draw(now);
  if(!reducedMotion || mode==="falling") requestDraw();
}
window.addEventListener("scroll",()=>{
  document.body.classList.toggle("scrolled",scrollY>layout.height*.76);
  requestDraw();
},{passive:true});
window.addEventListener("resize",requestDraw);
document.addEventListener("visibilitychange",requestDraw);
function changeMotion(){
  const before=layout;
  const position=scrollY;
  reducedMotion=applyMotion();
  measure();
  // Work and the portal have different scroll lengths in the two layouts.
  let top=position;
  if(position>=before.research) {
    top=layout.research+position-before.research;
  } else if(position>=before.portal) {
    const progress=(position-before.portal)/(before.research-before.portal);
    top=layout.portal+progress*(layout.research-layout.portal);
  } else if(position>=before.work) {
    top=layout.work+Math.max(0,active)*layout.workStep;
  }
  window.scrollTo({top,behavior:"instant"});
  visualScroll=scrollY;
  elapsed=0;
  requestDraw();
}
motionButton.onclick=()=>{
  motionChoice=reducedMotion?"full":"reduced";
  try { localStorage.setItem(motionKey,motionChoice) } catch {}
  changeMotion();
};
requestDraw();

function focusSheet(){
  if(!sheet.open) sheet.showModal();
  sheet.scrollTop=0;
  get("sheetTitle").tabIndex=-1;
  get("sheetTitle").focus({preventScroll:true});
}
function archive(){
  const title=faces.find(button=>button.dataset.topic===specialty)?.getAttribute("aria-label");
  details.innerHTML=`<h2 id="sheetTitle">${title||"All projects"}</h2>${title?'<button class="action" id="clearTopic">Show all projects</button>':""}<input type="search" id="filter" aria-label="Search projects" placeholder="Search projects and technologies"><div id="matches"></div>`;
  if(title) get("clearTopic").onclick=()=>{specialty=search="";archive()};
  const filter=get("filter");
  filter.value=search;
  filter.oninput=()=>{
    search=filter.value;
    const results=projects.filter(name=>(!specialty||specialties[specialty].includes(slug(name))) && (name+" "+JSON.stringify(PROJECT_DETAILS[name])).toLowerCase().includes(search.trim().toLowerCase()));
    get("matches").innerHTML=results.map(name=>`<a href="${projectLink(name)}">${name} ↗</a>`).join("") || '<p role="status">No projects found. Try “speech” or “AWS”.</p>';
  };
  filter.oninput();
  get("back").textContent="← Work";
  focusSheet();
}
function projectPage(name){
  const data=PROJECT_DETAILS[name];
  const feature=features.find(f=>f.name===name);
  details.innerHTML=`<span class="eyebrow">${data.category}</span><h2 id="sheetTitle">${name}</h2>
    <p class="lede">${data.tagline}</p>
    ${feature?`<img src="assets/${feature.asset}-study.webp" alt="">`:""}
    ${data.architecture.map(item=>{
      const colon=item.indexOf(": ");
      return `<article><h3>${item.slice(0,colon)}</h3><p>${item.slice(colon+2)}</p></article>`;
    }).join("")}
    ${name===features[0].name?'<a class="action" href="blog/rag-source-checks/index.html">Read the RAG article →</a>':""}
    <a href="#contact">Get in touch ↗</a>`;
  get("back").textContent="← Projects";
  focusSheet();
}
function route(){
  const name=projects.find(title=>projectLink(title)===location.hash);
  if(mode==="dream") play.close();
  if(mode==="falling") leaveDream();
  if(name) projectPage(name);
  else if(location.hash==="#projects") archive();
  else { sheet.close();requestDraw() }
}
function closeSheet(){
  specialty=search="";
  sheet.close();
  if(location.hash.startsWith("#project")) history.replaceState(null,"",location.pathname+location.search);
  requestDraw();
}
get("menu").onclick=()=>{
  get("back").textContent="← Back";
  details.innerHTML=`<h2 id="sheetTitle">Menu</h2><a href="#work">Work</a>
    <a href="#projects">All projects</a><a href="#about">About</a><a href="#research">Research</a>
    <a href="blog/index.html">Blog</a><a href="assets/Arpan_Majumdar_Resume.pdf" target="_blank" rel="noopener">Résumé ↗</a>
    <a href="#contact">Contact</a><button class="action" id="mobileSound">${get("sound").querySelector("span").textContent}</button>`;
  get("mobileSound").onclick=soundToggle;
  syncSound();
  focusSheet();
};
get("back").onclick=()=>{
  if(location.hash.startsWith("#project/")) location.hash="projects";
  else closeSheet();
};
get("close").onclick=closeSheet;
sheet.oncancel=event=>{event.preventDefault();closeSheet()};
sheet.onclick=event=>{
  const anchor=event.target.closest("a");
  if(anchor && anchor.hash && !anchor.hash.startsWith("#project")) closeSheet();
};
window.addEventListener("hashchange",route);

function leaveDream(){
  mode="wake";
  if(dreamLayer) dreamLayer.gain.setTargetAtTime(0,audio.currentTime,.25);
  dive=0;
  crystal.reset();
  get("portfolio").style.opacity="";
  get("dream").hidden=true;
  document.body.classList.remove("playing");
  for(const el of document.querySelectorAll("#portfolio,#modes,#topbar,#touch")) el.inert=false;
  origin?.focus({preventScroll:true});
  requestDraw();
}
get("dreamSound").onclick=soundToggle;
const play=createDream(leaveDream,chime,features.map(f=>f.short));
function dream(){
  if(mode!=="wake") return;
  mode="falling";
  if(dreamLayer) dreamLayer.gain.setTargetAtTime(1,audio.currentTime,.25);
  requestDraw();
  origin=document.activeElement;
  chime(249);
  const start=performance.now();
  function descend(now){
    if(mode!=="falling") return;
    dive=reducedMotion?1:clamp((now-start)/830);
    get("portfolio").style.opacity=1-dive;
    if(dive<1) requestAnimationFrame(descend);
    else {
      mode="dream";
      get("portfolio").style.opacity="";
      for(const el of document.querySelectorAll("#portfolio,#modes,#topbar,#touch")) el.inert=true;
      play.open();
    }
  }
  requestAnimationFrame(descend);
}
for(const button of document.querySelectorAll("#sleep,[data-play]")) button.onclick=dream;
crystal.onEnter(dream);
get("wake").onclick=()=>window.scrollTo({top:0});
route();

if (!location.hash && !reducedMotion) {
  const opening=get("opening");
  opening.hidden=false;
  const reveal=()=>{
    opening.classList.add("done");
    setTimeout(()=>opening.hidden=true,720);
  };
  get("enter").onclick=reveal;
  setTimeout(reveal,920);
}
