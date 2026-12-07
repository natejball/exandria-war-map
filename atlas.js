(() => {
 const $=id=>document.getElementById(id), vp=$("viewport"),world=$("world"), list=$("list"),info=$("info"),pins=$("pins"),filter=$("filter"),query=$("query");
 const palette={empire:"#ad6256",order:"#b39550",hold:"#54897b",loss:"#ad764f",report:"#a88246",violet:"#8566a0"};
 let chosen=atlas.locations[0], zoom=1, cx=405,cy=270, fit=1;
 const touches=new Map();let pinch=0;
 function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
 function selected(){return atlas.locations.filter(s=>(!filter.value||filter.value===s.region)&&(!query.value||[s.name,s.region,s.status].join(" ").toLowerCase().includes(query.value.trim().toLowerCase())))}
 function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
 function transform(){
  const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;fit=Math.min(w/810,h/540);const k=fit*zoom,halfX=w/(2*k),halfY=h/(2*k);
  cx=halfX>=405?405:clamp(cx,halfX,810-halfX);cy=halfY>=270?270:clamp(cy,halfY,540-halfY);
  world.style.transform="translate("+(w/2-cx*k)+"px,"+(h/2-cy*k)+"px) scale("+k+")";world.style.setProperty("--inverse",1/k);
  $("level").textContent=Number(zoom.toFixed(1))+"×";$("minus").disabled=zoom<=1;$("plus").disabled=zoom>=9;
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
   let p=el("button","pin"+(active?" selected":""));p.dataset.name=s.name;p.style.left=s.x+"px";p.style.top=s.y+"px";p.style.setProperty("--tint",palette[s.kind]);p.setAttribute("aria-label",s.name+" — "+s.status);p.setAttribute("aria-pressed",active);p.append(el("span","pinlabel",s.name));
   p.onclick=()=>{display(s,false);pins.querySelector(".selected")?.focus({preventScroll:true})};pins.append(p)
  }
 }
 const regions=[...new Set(atlas.locations.map(s=>s.region))].sort();for(const r of regions)filter.append(new Option(r,r));
 query.oninput=filter.onchange=render;
 $("plus").onclick=()=>setZoom(zoom*1.5);$("minus").onclick=()=>setZoom(zoom/1.5);$("home").onclick=home;
 vp.onwheel=e=>{e.preventDefault();const r=vp.getBoundingClientRect();setZoom(zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0025),e.clientX-r.left,e.clientY-r.top)};
 vp.addEventListener("wheel",e=>e.preventDefault(),{passive:false});
 function pair(){let [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 vp.onpointerdown=e=>{if(e.target.closest("button,output")||e.button!==0)return;vp.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2)pinch=pair();vp.classList.add("dragging")};
 vp.onpointermove=e=>{if(!touches.has(e.pointerId))return;let a=touches.get(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===1){cx-=(e.clientX-a.x)/(fit*zoom);cy-=(e.clientY-a.y)/(fit*zoom);transform()}else if(touches.size===2){let d=pair(),[u,v]=[...touches.values()],r=vp.getBoundingClientRect();if(pinch>0)setZoom(zoom*d/pinch,(u.x+v.x)/2-r.left,(u.y+v.y)/2-r.top);pinch=d}};
 vp.onpointerup=vp.onpointercancel=vp.onlostpointercapture=e=>{touches.delete(e.pointerId);if(touches.size<2)pinch=0;if(!touches.size)vp.classList.remove("dragging")};
 vp.onkeydown=e=>{if(e.target!==vp)return;let step=65/(fit*zoom);switch(e.key){case "+":case "=":setZoom(zoom*1.5);break;case "-":setZoom(zoom/1.5);break;case "Home":home();break;case "ArrowLeft":cx-=step;break;case "ArrowRight":cx+=step;break;case "ArrowUp":cy-=step;break;case "ArrowDown":cy+=step;break;default:return}e.preventDefault();transform()};
 $("layers").onclick=()=>{let open=$("layerpanel").hidden;$("layerpanel").hidden=!open;$("layers").setAttribute("aria-expanded",open)};
 $("showPins").onchange=()=>{pins.hidden=!$("showPins").checked;$("showNames").disabled=pins.hidden};$("showNames").onchange=()=>pins.classList.toggle("nonames",!$("showNames").checked);
 $("maptab").onclick=()=>{query.value="";filter.value="";home();render();vp.focus({preventScroll:true})};
 $("logs").onclick=()=>$("dispatch").showModal();$("closeLog").onclick=()=>$("dispatch").close();
 for(const d of atlas.dispatches){let item=el("article","dispatchItem");item.append(el("div","eyebrow",d.date),el("h3","dlgtitle",d.title),el("p","desc",d.text));let jump=el("button","","Locate "+d.site);jump.onclick=()=>{$("dispatch").close();filter.value="";query.value="";display(atlas.locations.find(s=>s.name===d.site),true)};item.append(jump);$("entries").append(item)}
 document.querySelector(".edition").textContent=atlas.edition;drawChart($("chart"));new ResizeObserver(transform).observe(vp);transform();render();
})();