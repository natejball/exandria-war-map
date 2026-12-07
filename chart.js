// Atlas coordinates use 810 by 540 world units. One unit is ten original map pixels.
const milesPerUnit = 200 / 30;
function createChart(canvas) {
 const ctx=canvas.getContext("2d"), coast=new Path2D(), groups=new Map();
 function addRing(pts,group){
  const path=new Path2D();
  for(let i=0;i<pts.length;i+=2){const x=pts[i]/10,y=pts[i+1]/10;i?path.lineTo(x,y):path.moveTo(x,y)}
  path.closePath();coast.addPath(path);
  if(!groups.has(group))groups.set(group,new Path2D());
  groups.get(group).addPath(path);
 }
 for(const pts of survey.rings){
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(let i=0;i<pts.length;i+=2){minX=Math.min(minX,pts[i]);maxX=Math.max(maxX,pts[i]);minY=Math.min(minY,pts[i+1]);maxY=Math.max(maxY,pts[i+1])}
  const x=(minX+maxX)/20,y=(minY+maxY)/20;
  addRing(pts,x<355&&y>318?'marquet':x<310?'issylra':x<473?'taldorei':y<95&&x<648?'eiselcross':'wildemount');
 }
 for(const island of survey.archipelago)addRing(island.ring,island.control);
 // Cache original terrain glyphs by tile, so zoom and panning only paint visible groups.
 const tiles=new Map(),tileSize=40;
 function tileAt(x,y){
  const col=Math.floor(x/tileSize),row=Math.floor(y/tileSize),key=row*32+col;
  if(!tiles.has(key))tiles.set(key,{x:col*tileSize,y:row*tileSize,canopy:new Path2D(),trunks:new Path2D(),slopes:new Path2D(),shade:new Path2D(),ridges:new Path2D()});
  return tiles.get(key);
 }
 for(const [px,py] of survey.relief.trees){
  const x=px/10,y=py/10,t=tileAt(x,y),r=.63+((px+py)%7)*.055;
  t.canopy.moveTo(x-r,y);t.canopy.bezierCurveTo(x-1.4*r,y-.7*r,x-.52*r,y-1.63*r,x,y-1.87*r);
  t.canopy.bezierCurveTo(x+.64*r,y-1.44*r,x+1.38*r,y-.67*r,x+r,y);
  t.canopy.quadraticCurveTo(x+.2*r,y+.48*r,x-r,y);t.canopy.closePath();
  t.trunks.moveTo(x,y-.25*r);t.trunks.lineTo(x,y+.56*r);
 }
 for(const [px,py] of survey.relief.peaks){
  const x=px/10,y=py/10,t=tileAt(x,y),h=1.65+((px+py)%9)*.13,l=x-h*.91,r=x+h*.87,top=y-h;
  t.slopes.moveTo(l,y);t.slopes.lineTo(x-.24*h,top+.24*h);t.slopes.lineTo(x,top);t.slopes.lineTo(r,y);t.slopes.closePath();
  t.shade.moveTo(x,top);t.shade.lineTo(r,y);t.shade.lineTo(x+.13*h,y-.16*h);t.shade.lineTo(x+.24*h,y-.45*h);t.shade.closePath();
  t.ridges.moveTo(l,y);t.ridges.lineTo(x,top);t.ridges.lineTo(r,y);
 }
 function drawRelief(v){
  const edgeX=v.w/(2*v.k)+4,edgeY=v.h/(2*v.k)+4;
  for(const t of tiles.values()){
   if(t.x>v.cx+edgeX||t.x+tileSize<v.cx-edgeX||t.y>v.cy+edgeY||t.y+tileSize<v.cy-edgeY)continue;
   ctx.fillStyle='#527455a8';ctx.fill(t.canopy);ctx.lineWidth=.19;ctx.strokeStyle='#3c624d';ctx.stroke(t.canopy);ctx.stroke(t.trunks);
   ctx.fillStyle='#d3c6a4';ctx.fill(t.slopes);ctx.fillStyle='#796f5ce6';ctx.fill(t.shade);ctx.lineWidth=.32;ctx.strokeStyle='#554f43';ctx.stroke(t.ridges);
  }
 }
 // Approximate free border follows the Alabaster Sierras from the northern headland to the southeast foothills.
 const freeSierras=new Path2D();
 [[432.5,155.6],[434.1,151.9],[435.9,149.9],[438.2,146.3],[441.3,146.1],[443.2,150.1],[444.7,152.9],[447,155.1],[448.6,158.5],[449.6,161.1],[450.2,164.2],[451.1,167.8],[449.3,168.6],[447,168.1],[445.9,165.4],[444.4,162.6],[442.2,160.7],[440.8,160.3],[438,160.5],[435.1,159.6],[433.1,158.3]].forEach(([x,y],i)=>i?freeSierras.lineTo(x,y):freeSierras.moveTo(x,y));
 freeSierras.closePath();
 const continent=[['ISSYLRA',153,194],['TAL’DOREI',395,226],['WILDEMOUNT',656,186],['MARQUET',168,433],['EISELCROSS',576,20],['SHATTERED TEETH',636,477]];
 function strokeLine(points,color,width,dash=[]){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
 function text(t,x,y,sz,color,italic=false,halo='#e5dfbf'){
  ctx.font=(italic?'italic ':'')+sz+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=sz*.19;ctx.strokeStyle=halo;ctx.lineJoin='round';ctx.strokeText(t,x,y);ctx.fillStyle=color;ctx.fillText(t,x,y)
 }
 return function paint(v){
  const {w,h,k,cx,cy,zoom,territory,names,fog,measurement}=v,dpr=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.translate(w/2-cx*k,h/2-cy*k);ctx.scale(k,k);
  ctx.fillStyle='#aec0ae';ctx.fillRect(0,0,810,540);
  for(let x=0;x<=810;x+=30)strokeLine([[x,0],[x,540]],'#536e6044',.4);
  for(let y=0;y<=540;y+=30)strokeLine([[0,y],[810,y]],'#536e6044',.4);
  ctx.lineJoin='round';ctx.strokeStyle='#5c80783b';ctx.lineWidth=4;ctx.stroke(coast);ctx.strokeStyle='#e0e1bf';ctx.lineWidth=2;ctx.stroke(coast);
  ctx.fillStyle='#d5c7a1';ctx.fill(coast,'evenodd');
  // Every control color is intersected with the surveyed land, preserving channels and lakes.
  ctx.save();ctx.clip(coast,'evenodd');
  if(territory){
   const colors={issylra:'#cdb67e',taldorei:'#c88f79',wildemount:'#c88f79',marquet:'#aba99b',eiselcross:'#cecbb7',unknown:'#d9caa6',disputed:'#d9caa6',empire:'#c88f79',order:'#cdb67e'};
   for(const [reg,p] of groups){ctx.fillStyle=colors[reg];ctx.fill(p,'evenodd')}
   ctx.save();ctx.clip(groups.get('taldorei'),'evenodd');
   ctx.fillStyle='#80b5a6';ctx.fill(freeSierras);ctx.strokeStyle='#356c60';ctx.lineWidth=.53;ctx.setLineDash([1.3,.85]);ctx.stroke(freeSierras);ctx.setLineDash([]);ctx.restore();
   ctx.save();ctx.clip(groups.get('issylra'),'evenodd');const south=[[35,291],[79,289],[102,294],[124,289],[149,296],[179,288],[207,293],[231,291],[275,294]];
   ctx.beginPath();south.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(275,320);ctx.lineTo(35,320);ctx.closePath();ctx.fillStyle=colors.wildemount;ctx.fill();strokeLine(south,'#704e44',.8,[2,1.5]);ctx.restore();
   // The Imperial report covers Borinken. The fate of the island interior is disputed.
   ctx.save();ctx.clip(groups.get('disputed'));
   for(let x=646;x<680;x+=1.55)strokeLine([[x,394],[x-8,409]],'#876c538c',.55);
   ctx.fillStyle=colors.empire;ctx.beginPath();ctx.arc(658,400,1.45,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  if(v.relief)drawRelief(v);
  ctx.restore();ctx.lineWidth=.58;ctx.strokeStyle='#5d6756';ctx.stroke(coast);
  if(fog){ctx.save();for(const [x,y] of survey.clouds){ctx.beginPath();ctx.ellipse(x,y,2.8,1.5,-.22,0,Math.PI*2);ctx.fillStyle='#f1f2da70';ctx.fill();ctx.beginPath();ctx.ellipse(x,y,2.6,1.4,-.22,Math.PI,Math.PI*1.9);ctx.strokeStyle='#69837b99';ctx.lineWidth=.42;ctx.stroke()}ctx.restore();
   text('Fool’s Curtain',578,388,6,'#465d59',true,'#d6e2cf')}
  if(territory){strokeLine([[619,394],[629,394],[638,394],[644,394]],'#8b3e30',1.5,[3,1.5]);strokeLine([[641,392],[644.5,394],[641,396]],'#8b3e30',1.25)}
  for(const [t,x,y] of continent)text(t,x,y,t==='SHATTERED TEETH'?6:9,'#414737',false,'#e6dfbd');
  for(const [t,x,y] of [['Frigid Depths',381,56],['Ozmit Sea',255,285],['Lucidian Ocean',452,379],['Beryl Sea',315,522]])text(t,x,y,8,'#516e64',true,'#aec0ae');
  if(v.relief&&zoom>=2.2){
   const size=10/k;
   for(const [label,x,y] of survey.relief.labels){
    if(Math.abs(x-cx)*k>w/2+60||Math.abs(y-cy)*k>h/2+10)continue;
    text(label,x,y,size,'#45503e',true,'#e6dcbb');
   }
  }
  if(names){
   const boxes=[];const fontSize=Math.max(3.2,Math.min(9,11/k));
   for(const [t,x,y] of survey.islands){ctx.font='italic '+fontSize+'px Georgia';const bw=ctx.measureText(t).width/2,b=[x-bw-1,y-fontSize*.6,x+bw+1,y+fontSize*.6];if(zoom<4&&boxes.some(a=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]))continue;boxes.push(b);text(t,x,y,fontSize,'#354b44',true,'#e9e6c9')}
  }
  if(measurement.length){
   if(measurement.length===2){strokeLine(measurement,'#f5e4af',4/k);strokeLine(measurement,'#273a3c',2/k,[6/k,4/k])}
   for(const [x,y] of measurement){ctx.beginPath();ctx.arc(x,y,4.5/k,0,2*Math.PI);ctx.fillStyle='#273a3c';ctx.fill();ctx.lineWidth=1.8/k;ctx.strokeStyle='#fff0b8';ctx.stroke()}
  }
 }
}