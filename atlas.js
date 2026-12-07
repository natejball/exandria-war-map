(() => {
 const $=id=>document.getElementById(id), vp=$("viewport"), list=$("list"),info=$("info"),pins=$("pins"),filter=$("filter"),query=$("query");
 const palette={empire:"#ad6256",order:"#b39550",hold:"#54897b",loss:"#ad764f",report:"#a88246",violet:"#8566a0",neutral:"#777e74"};
 let chosen=atlas.locations[0], zoom=1, cx=405,cy=270, fit=1;
 const touches=new Map();let pinch=0, tapping=null, measuring=false, measurement=[], frame=0;
 const paint=createChart($("chart"));
 function draw(){
  const w=vp.clientWidth,h=vp.clientHeight,k=fit*zoom;if(!w||!h)return;
  paint({w,h,k,cx,cy,zoom,measurement,relief:$("reliefLayer").checked,territory:$("controlLayer").checked,names:$("islandLayer").checked,fog:$("fogLayer").checked});
  const choices=[1,2,5,10,20,25,50,100,200,500,1000,2000],target=Math.min(w*.23,96)*milesPerUnit/k;
  const miles=choices.filter(n=>n<=target).pop()||1;$("scaleBar").style.width=(miles*k/milesPerUnit)+"px";$("scaleText").textContent=miles+" mi";
 }
 function invalidate(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
 function endpoints(p){
  if(!p||p[0]<0||p[0]>810||p[1]<0||p[1]>540)return;
  if(measurement.length===2)measurement=[];
  measurement.push(p);measureStatus();invalidate()
 }
 function measureStatus(){
  const [a,b]=measurement;
  $("measureText").textContent=b?"Straight-line distance · "+(Math.hypot(a[0]-b[0],a[1]-b[1])*milesPerUnit).toLocaleString(undefined,{maximumFractionDigits:1})+" mi":a?"Choose the second point.":"Choose two points on the map.";
  $("clearMeasure").disabled=!a
 }
 function measureMode(on){measuring=on;measurement=[];$("measurePanel").hidden=!on;$("measure").setAttribute("aria-pressed",on);vp.classList.toggle("measuring",on);measureStatus();invalidate();if(on)vp.focus({preventScroll:true})}
 $("measure").onclick=()=>measureMode(!measuring);$("endMeasure").onclick=()=>measureMode(false);$("clearMeasure").onclick=()=>{measurement=[];measureStatus();invalidate()};
 for(const name of ["controlLayer","islandLayer","fogLayer","reliefLayer"])$(name).onchange=()=>{$("legend").hidden=!$("controlLayer").checked;invalidate()};
 // Project pins directly into viewport pixels. Labels keep their CSS size at every zoom.
 const labelMetrics=document.createElement("canvas").getContext("2d");
 function layoutPins(){
  const w=vp.clientWidth,h=vp.clientHeight,k=fit*zoom;
  const occupied=[];
  const ranked=Array.from(pins.children).sort((a,b)=>b.dataset.rank-a.dataset.rank);
  for(const pin of ranked){
   const site=atlas.locations[Number(pin.dataset.idx)];
   const x=w/2+(site.x-cx)*k, y=h/2+(site.y-cy)*k;
   pin.style.left=x+"px";pin.style.top=y+"px";
   pin.hidden=x<0||x>w||y<0||y>h;
   if(pin.hidden)continue;
   const active=site===chosen;
   const detailed=zoom>1.05;
   if(!active&&!detailed&&Number(pin.dataset.rank)<2){pin.classList.add("small");continue}
   const label=pin.firstElementChild;
   const width=Math.ceil(labelMetrics.measureText(site.name).width)+(active?16:4);
   const height=active?24:17;
   const slots=[[12,-height/2],[-12-width,-height/2],[-width/2,-13-height],[-width/2,13],[10,-height-9],[-width-10,9]];
   let best=null;
   for(const [dx,dy] of slots){
    const left=clamp(x+dx,2,Math.max(2,w-width-2)),top=clamp(y+dy,2,Math.max(2,h-height-2));
    const right=left+width,bottom=top+height;
    let score=Math.abs(left-x-dx)+Math.abs(top-y-dy);
    for(const r of occupied)score+=Math.max(0,Math.min(right,r.right)-Math.max(left,r.left))*Math.max(0,Math.min(bottom,r.bottom)-Math.max(top,r.top));
    if(!best||score<best.score)best={left,top,right,bottom,score};
    if(!score)break;
   }
   const small=!active&&!detailed&&best.score>4;
   pin.classList.toggle("small",small);
   if(!small){
    label.style.left=(10+best.left-x)+"px";label.style.top=(10+best.top-y)+"px";
    occupied.push(best)
   }
  }
 }
 function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
 function selected(){return atlas.locations.filter(s=>(!filter.value||filter.value===s.region)&&(!query.value||[s.name,s.region,s.status,s.alias||""].join(" ").toLowerCase().includes(query.value.trim().toLowerCase())))}
 function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
 function transform(){
  const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;fit=Math.min(w/810,h/540);const k=fit*zoom,halfX=w/(2*k),halfY=h/(2*k);
  cx=halfX>=405?405:clamp(cx,halfX,810-halfX);cy=halfY>=270?270:clamp(cy,halfY,540-halfY);
  labelMetrics.font=getComputedStyle(vp).getPropertyValue("--city-label-font").trim();
  $("level").textContent=Number(zoom.toFixed(1))+"×";$("minus").disabled=zoom<=1;$("plus").disabled=zoom>=9;layoutPins();invalidate();
 }
 function setZoom(z,x=vp.clientWidth/2,y=vp.clientHeight/2){const next=clamp(z,1,9),offX=x-vp.clientWidth/2,offY=y-vp.clientHeight/2;cx+=offX/fit*(1/zoom-1/next);cy+=offY/fit*(1/zoom-1/next);zoom=next;transform()}
 function home(){zoom=1;cx=405;cy=270;transform()}
 function display(s,focus){chosen=s;if(focus){cx=s.x;cy=s.y;zoom=Math.max(zoom,2.3);transform()}render()}
 function render(){
  const sites=selected();if(!sites.includes(chosen))chosen=sites[0];pins.replaceChildren();list.replaceChildren();info.replaceChildren();info.hidden=!chosen;$("count").textContent=sites.length;
  if(chosen){info.style.setProperty("--tint",palette[chosen.kind]);info.append(el("div","kicker",chosen.region),el("h3","recordTitle",chosen.name),el("div","status",chosen.status),el("p","desc",chosen.text))}
  if(!sites.length)list.append(el("p","empty","No locations match. Try another name or region."));
  for(const s of sites){
   let active=s===chosen;let row=el("button","row");row.style.setProperty("--tint",palette[s.kind]);row.setAttribute("aria-pressed",active);let span=el("span");span.append(el("span","locationName",s.name),el("span","region",s.region));row.append(el("span","dot"),span);row.onclick=()=>display(s,true);list.append(row);
   let p=el("button","pin"+(active?" selected":""));p.dataset.name=s.name;p.dataset.idx=atlas.locations.indexOf(s);p.dataset.rank=active?10:s.capital?3:s.featured?2:1;p.style.left=s.x+"px";p.style.top=s.y+"px";p.style.setProperty("--tint",palette[s.kind]);p.setAttribute("aria-label",s.name+" — "+s.status);p.setAttribute("aria-pressed",active);p.append(el("span","pinlabel",s.name));
   p.onclick=e=>{if(e.detail&&suppressPinClick)return;if(measuring){endpoints([s.x,s.y]);return}display(s,false);pins.querySelector(".selected")?.focus({preventScroll:true})};pins.append(p)
  }layoutPins();
 }
 const regions=[...new Set(atlas.locations.map(s=>s.region))].sort();for(const r of regions)filter.append(new Option(r,r));
 query.oninput=filter.onchange=render;
 $("plus").onclick=()=>setZoom(zoom*1.5);$("minus").onclick=()=>setZoom(zoom/1.5);$("home").onclick=home;
 vp.addEventListener("wheel",e=>{e.preventDefault();const r=vp.getBoundingClientRect();setZoom(zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0025),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 function pair(){let [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 let suppressPinClick=false;
 vp.onpointerdown=e=>{
  const pin=e.target.closest(".pin");
  if(e.button!==0||(!pin&&e.target.closest("button,output")))return;
  e.preventDefault();
  suppressPinClick=false;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  tapping=touches.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY,pin}:null;
  (pin||vp).setPointerCapture(e.pointerId);
  if(touches.size===2){pinch=pair();suppressPinClick=true}
 };
 vp.onpointermove=e=>{
  const previous=touches.get(e.pointerId);if(!previous)return;
  if(tapping&&Math.hypot(e.clientX-tapping.x,e.clientY-tapping.y)<=4)return;
  e.preventDefault();tapping=null;suppressPinClick=true;vp.classList.add("dragging");
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===1){cx-=(e.clientX-previous.x)/(fit*zoom);cy-=(e.clientY-previous.y)/(fit*zoom);transform()}
  else if(touches.size===2){
   const d=pair(),[u,v]=[...touches.values()],r=vp.getBoundingClientRect();
   if(pinch>0)setZoom(zoom*d/pinch,(u.x+v.x)/2-r.left,(u.y+v.y)/2-r.top);pinch=d
  }
 };
 vp.onpointerup=vp.onpointercancel=vp.onlostpointercapture=e=>{
  if(!touches.has(e.pointerId))return;
  if(measuring&&e.type==="pointerup"&&tapping?.id===e.pointerId&&!tapping.pin){
   const r=vp.getBoundingClientRect();
   endpoints([cx+(e.clientX-r.left-vp.clientWidth/2)/(fit*zoom),cy+(e.clientY-r.top-vp.clientHeight/2)/(fit*zoom)])
  }
  tapping=null;touches.delete(e.pointerId);if(touches.size<2)pinch=0;
  if(!touches.size)vp.classList.remove("dragging")
 };
 vp.onselectstart=vp.ondragstart=e=>e.preventDefault();
 vp.onkeydown=e=>{if(e.target!==vp)return;let step=65/(fit*zoom);switch(e.key){case "Escape":measureMode(false);break;case "Enter":if(measuring)endpoints([cx,cy]);break;case "+":case "=":setZoom(zoom*1.5);break;case "-":setZoom(zoom/1.5);break;case "Home":home();break;case "ArrowLeft":cx-=step;break;case "ArrowRight":cx+=step;break;case "ArrowUp":cy-=step;break;case "ArrowDown":cy+=step;break;default:return}e.preventDefault();transform()};
 $("layers").onclick=()=>{let open=$("layerpanel").hidden;$("layerpanel").hidden=!open;$("layers").setAttribute("aria-expanded",open)};
 $("showPins").onchange=()=>{pins.hidden=!$("showPins").checked;$("showNames").disabled=pins.hidden};$("showNames").onchange=()=>pins.classList.toggle("nonames",!$("showNames").checked);
 $("maptab").onclick=()=>{query.value="";filter.value="";home();render();vp.focus({preventScroll:true})};
 $("logs").onclick=()=>$("dispatch").showModal();$("closeLog").onclick=()=>$("dispatch").close();
 for(const d of atlas.dispatches){let item=el("article","dispatchItem");item.append(el("div","eyebrow",d.date),el("h3","dlgtitle",d.title),el("p","desc",d.text));let jump=el("button","","Locate "+d.site);jump.onclick=()=>{$("dispatch").close();filter.value="";query.value="";display(atlas.locations.find(s=>s.name===d.site),true)};item.append(jump);$("entries").append(item)}
 document.querySelector(".edition").textContent=atlas.edition;new ResizeObserver(transform).observe(vp);transform();render();
})();