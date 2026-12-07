function drawChart(canvas){
 const c=canvas.getContext("2d");c.save();c.scale(canvas.width/810,canvas.height/540);
 let seed=1729;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const ocean=c.createLinearGradient(0,0,810,540);ocean.addColorStop(0,"#9db7aa");ocean.addColorStop(.55,"#9daf9c");ocean.addColorStop(1,"#829e92");c.fillStyle=ocean;c.fillRect(0,0,810,540);
 c.strokeStyle="#516e6240";c.lineWidth=.5;for(let x=0;x<810;x+=45){c.beginPath();c.moveTo(x,0);c.lineTo(x,540);c.stroke()}for(let y=0;y<540;y+=45){c.beginPath();c.moveTo(0,y);c.lineTo(810,y);c.stroke()}
 for(let i=0;i<3800;i++){let x=rand()*810,y=rand()*540;c.strokeStyle=i%2?"#e3e3ca40":"#4d766d22";c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y-1,x+4+rand()*5,y);c.stroke()}
 function points(s){return s.split(" ").map(p=>p.split(",").map(Number))}
 function rugged(a,b,depth,out){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(depth===0||len<3){out.push(b);return}let v=(rand()-.5)*.34,m=[(a[0]+b[0])/2-dy*v,(a[1]+b[1])/2+dx*v];rugged(a,m,depth-1,out);rugged(m,b,depth-1,out)}
 function land(p,tone,mountains=true){
 const coords=typeof p==="string"?points(p):p,coast=[coords[0]];coords.forEach((a,i)=>rugged(a,coords[(i+1)%coords.length],4,coast));
 const path=new Path2D();coast.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
 c.lineJoin="round";for(const [w,color] of [[7,"#456d632f"],[4,"#c7cdb47f"],[1.8,"#465e50"]]){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
 c.fillStyle=tone;c.fill(path);c.save();c.clip(path);const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
 const relief=c.createLinearGradient(x0,y0,x0+w,y0+h);relief.addColorStop(0,"#fcf0c774");relief.addColorStop(.45,"#efdcb326");relief.addColorStop(1,"#706d533e");c.fillStyle=relief;c.fillRect(x0,y0,w,h);
 c.strokeStyle="#6a74573d";c.lineWidth=2;c.stroke(path);c.lineWidth=.45;
 for(let i=0;i<w*h/14;i++){let x=x0+rand()*w,y=y0+rand()*h;c.strokeStyle=i%3?"#6a725637":"#f9edcb80";c.beginPath();c.moveTo(x,y);c.lineTo(x+1+rand()*5,y-rand()*2);c.stroke()}
 if(mountains){for(let j=0;j<Math.ceil(w*h/4500);j++){let x=x0+w*rand(),y=y0+h*rand(),v=rand()*6.28;for(let i=0;i<18;i++){x+=Math.cos(v)*2.3+(rand()-.5)*4;y+=Math.sin(v)*2.3+(rand()-.5)*4;v+=(rand()-.5)*.45;let s=2+rand()*4;c.beginPath();c.moveTo(x-s,y+s*.35);c.lineTo(x,y-s*.75);c.lineTo(x+s*.8,y+s*.35);c.fillStyle="#9c9a79";c.fill();c.strokeStyle="#657157a8";c.stroke();c.beginPath();c.moveTo(x,y-s*.75);c.lineTo(x+s*.8,y+s*.35);c.lineTo(x+.1*s,y+.1*s);c.fillStyle="#737e6399";c.fill()}}}
 c.restore()
 }
 land("46,238 69,204 92,192 88,172 106,166 91,149 123,145 152,161 173,149 176,128 145,109 135,91 109,90 103,70 127,64 153,53 179,66 192,80 206,73 225,85 250,78 266,95 246,115 266,131 276,154 263,176 240,181 226,170 205,175 193,197 196,218 173,224 147,217 140,241 147,259 130,263 116,247 111,276 134,289 144,303 128,316 103,308 84,316 68,292 65,266","#c8c399");
 land("331,247 339,225 321,211 332,191 346,174 351,154 373,145 370,127 390,128 406,148 416,143 420,164 439,154 459,157 467,174 453,187 467,205 454,224 439,228 427,252 411,252 406,277 429,298 412,313 393,312 377,335 360,327 361,313 342,307 345,284 338,272 351,259","#c9bc93");
 land("484,207 479,183 493,159 519,154 530,143 558,149 575,134 598,133 606,107 625,112 641,103 647,85 640,68 655,64 680,86 694,97 721,80 735,85 720,110 702,125 715,148 739,153 743,143 760,145 774,164 792,174 782,195 772,200 783,214 769,236 751,245 735,252 718,272 704,287 690,285 673,263 655,265 651,290 635,298 619,279 609,259 586,248 568,251 551,239 542,250 520,243 512,225 495,224","#cebd99");
 land("42,444 54,414 51,391 69,368 93,373 109,391 144,376 160,355 177,348 200,344 207,363 226,372 233,397 251,413 258,437 280,450 295,463 299,479 277,481 267,499 244,504 219,518 200,514 182,528 159,517 143,523 120,510 106,510 102,486 115,474 109,453 95,448 81,462 65,452","#d2b387");
 land("558,44 569,33 583,38 595,28 602,36 605,49 619,57 608,68 596,63 586,66 581,54 567,59","#d9d4b9",false);
 function island(x,y,rx,ry,col){let p=[];for(let i=0;i<11;i++){let a=i*2*Math.PI/11,v=.7+rand()*.45;p.push([x+Math.cos(a)*rx*v,y+Math.sin(a)*ry*v])}land(p,col,false)}
 [[556,35,9,6],[620,42,9,6],[625,69,11,6],[574,68,9,6],[540,276,6,8],[547,304,8,10],[549,328,3,9],[263,342,8,5],[323,484,8,4],[583,436,10,10],[593,420,13,10],[611,400,17,7],[620,412,15,5],[623,436,13,7],[649,393,7,10],[664,391,15,7],[672,404,11,6],[668,423,12,8],[689,418,12,8],[712,400,7,4],[566,439,5,3],[608,442,5,4],[517,455,5,2]].forEach(a=>island(...a,"#c8c09b"));
 function name(t,x,y,size,sea=false){c.save();c.textAlign="center";c.font=(sea?"italic ":"")+size+"px Georgia";c.fillStyle=sea?"#436a64":"#484a36";c.shadowColor=sea?"transparent":"#f0e5c4";c.shadowBlur=3;c.fillText(t,x,y);c.restore()}
 name("I S S Y L R A",152,195,12);name("T A L ’ D O R E I",391,229,9);name("W I L D E M O U N T",651,185,12);name("M A R Q U E T",174,441,13);name("E I S E L C R O S S",568,24,8);name("S H A T T E R E D   T E E T H",634,467,8);
 name("Frigid Depths",376,57,10,true);name("Ozmit Sea",252,285,11,true);name("Lucidian Ocean",455,379,13,true);
 c.restore()
}