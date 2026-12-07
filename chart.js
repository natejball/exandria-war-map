// Atlas coordinates use 810 by 540 world units. One unit is ten original map pixels.
const milesPerUnit = 200 / 30;
function createChart(canvas) {
 const ctx=canvas.getContext("2d"), coast=new Path2D(), groups=new Map();
 for(const pts of survey.rings){
  const p=new Path2D();let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(let i=0;i<pts.length;i+=2){const x=pts[i]/10,y=pts[i+1]/10;i?p.lineTo(x,y):p.moveTo(x,y);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
  p.closePath();coast.addPath(p);const x=(minX+maxX)/2,y=(minY+maxY)/2;
  const region=x>490&&y>350?'teeth':(x<355&&y>318?'marquet':x<310?'issylra':x<473?'taldorei':y<95&&x<648?'eiselcross':'wildemount');
  if(!groups.has(region))groups.set(region,new Path2D());groups.get(region).addPath(p)
 }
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
   const colors={issylra:'#cdb67e',taldorei:'#c88f79',wildemount:'#c88f79',marquet:'#aba99b',eiselcross:'#cecbb7',teeth:'#d9caa6'};
   for(const [reg,p] of groups){ctx.fillStyle=colors[reg];ctx.fill(p,'evenodd')}
   ctx.save();ctx.clip(groups.get('issylra'),'evenodd');const south=[[35,291],[79,289],[102,294],[124,289],[149,296],[179,288],[207,293],[231,291],[275,294]];
   ctx.beginPath();south.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(275,320);ctx.lineTo(35,320);ctx.closePath();ctx.fillStyle=colors.wildemount;ctx.fill();strokeLine(south,'#704e44',.8,[2,1.5]);ctx.restore();
   ctx.save();ctx.clip(groups.get('teeth'),'evenodd');ctx.fillStyle=colors.wildemount;ctx.fillRect(490,348,151,67);ctx.fillStyle=colors.issylra;ctx.fillRect(641,348,159,67);ctx.restore()
  }
  // Engraved relief is decorative. Geographic boundaries come from the survey above.
  ctx.strokeStyle='#67765430';ctx.lineWidth=.37;
  for(let j=0;j<65;j++){ctx.beginPath();for(let x=0;x<=810;x+=4){let y=j*8.8+2*Math.sin(x*.063+j)+4*Math.sin(x*.023-j*.25);x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
  ctx.restore();ctx.lineWidth=.58;ctx.strokeStyle='#5d6756';ctx.stroke(coast);
  if(fog){ctx.save();for(const [x,y] of survey.clouds){ctx.beginPath();ctx.ellipse(x,y,2.8,1.5,-.22,0,Math.PI*2);ctx.fillStyle='#f1f2da70';ctx.fill();ctx.beginPath();ctx.ellipse(x,y,2.6,1.4,-.22,Math.PI,Math.PI*1.9);ctx.strokeStyle='#69837b99';ctx.lineWidth=.42;ctx.stroke()}ctx.restore();
   text('Fool’s Curtain',578,388,6,'#465d59',true,'#d6e2cf')}
  if(territory){strokeLine([[615,386],[629,385.7],[640,385.4],[650,384.8]],'#8b3e30',1.5,[3,1.5]);strokeLine([[646.8,382.7],[650.5,384.8],[647.4,387.4]],'#8b3e30',1.25)}
  for(const [t,x,y] of continent)text(t,x,y,t==='SHATTERED TEETH'?6:9,'#414737',false,'#e6dfbd');
  for(const [t,x,y] of [['Frigid Depths',381,56],['Ozmit Sea',255,285],['Lucidian Ocean',452,379],['Beryl Sea',315,522]])text(t,x,y,8,'#516e64',true,'#aec0ae');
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