"use strict";

const templates = [
  {id:"nameplate", name:"Desk nameplate", short:"Nameplate", code:"NP–01", price:349, size:"120 × 28 × 48 mm", max:12, sample:"MANISH", icon:'<path d="M4 25h28v3H4zM6 9h24v16H6z"/><path d="M10 17h2m2 0h3m2 0h3m2 0h3"/>', thumb:"Ivory", text:"Graphite"},
  {id:"lamp", name:"LED name lamp", short:"Name lamp", code:"LM–02", price:799, size:"125 × 33 × 88 mm", max:12, sample:"MIRA", icon:'<path d="M5 25h26v3H5zM8 25V14a10 10 0 0 1 20 0v11M14 17h8"/><path d="M18 2v3m12 1-2 3M6 6l2 3"/>', thumb:"Sand",text:"Graphite"},
  {id:"bank", name:"Personalized piggy bank", short:"Piggy bank", code:"BK–03", price:499, size:"86 × 86 × 75 mm", max:10, sample:"SAVE", icon:'<path d="M8 11h20v16H8zM10 8h16v3H10zM15 8h6M10 27h3m10 0h3M14 18h8"/>',thumb:"Clay",text:"Ivory"},
  {id:"planter", name:"Personalized planter", short:"Planter", code:"PL–04", price:449, size:"92 × 92 × 85 mm", max:10, sample:"GROW",icon:'<path d="M6 12h24l-3 15H9zM11 7q7 8 7 5M18 12q1-9 9-8"/><path d="M13 19h10"/>',thumb:"Moss",text:"Ivory"},
  {id:"trophy", name:"Custom trophy", short:"Trophy", code:"TR–05", price:549, size:"85 × 72 × 96 mm", max:10, sample:"WINNER",icon:'<path d="M11 5h14v6a7 7 0 0 1-14 0zM11 7H7v5q0 5 6 5m12-10h4v5q0 5-6 5M18 18v6M12 24h12v4H12z"/>',thumb:"Graphite",text:"Sand"},
  {id:"wedding", name:"Wedding keepsake", short:"Wedding gift", code:"WG–06", price:599, size:"110 × 25 × 84 mm", max:12, sample:"A + M",icon:'<path d="M7 26h22v3H7zM10 26V13a8 8 0 0 1 16 0v13"/><path d="M18 18c-7-5-5-9 0-5 5-4 7 0 0 5z"/>',thumb:"Ivory",text:"Clay"}
];
const colors = [
  {name:"Ivory",hex:"#e9e3d4"}, {name:"Graphite",hex:"#393a34"}, {name:"Sand",hex:"#b8a98e"},
  {name:"Moss",hex:"#848b73"}, {name:"Clay",hex:"#ab7564"}, {name:"Slate",hex:"#777e84"}
];
const state={id:"nameplate",text:"MANISH",body:"Ivory",letter:"Graphite",yaw:-0.37,pitch:0.28,zoom:1};
const $=s=>document.querySelector(s);
const getTemplate=()=>templates.find(t=>t.id===state.id);
const getColor=n=>colors.find(c=>c.name===n)?.hex||colors[0].hex;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const font={
A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
" ":[0,0,0,0,0,0,0],"+":[0,4,4,31,4,4,0],"-":[0,0,0,31,0,0,0],".":[0,0,0,0,0,12,12],"&":[12,18,20,8,21,18,13],"/":[1,2,2,4,8,8,16],"!":[4,4,4,4,4,0,4],"?":[14,17,1,2,4,0,4],"'":[4,4,8,0,0,0,0]
};
function face(mesh,pts,col){mesh.push({pts,col});}
function box(mesh,x,y,z,w,h,d,c){ const start=mesh.length;
 const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;
 face(mesh,[[a,l,f],[b,l,f],[b,t,f],[a,t,f]],c);
 face(mesh,[[b,l,n],[a,l,n],[a,t,n],[b,t,n]],c);
 face(mesh,[[b,l,f],[b,l,n],[b,t,n],[b,t,f]],c);
 face(mesh,[[a,l,n],[a,l,f],[a,t,f],[a,t,n]],c);
 face(mesh,[[a,t,f],[b,t,f],[b,t,n],[a,t,n]],c);
 face(mesh,[[a,l,n],[b,l,n],[b,l,f],[a,l,f]],c); for(let i=start;i<mesh.length;i++)mesh[i].part=start;
}
function roundRect(w,h,r){const out=[];for(let k=0;k<4;k++){const sx=[1,-1,-1,1][k],sy=[1,1,-1,-1][k];let base=k*Math.PI/2;for(let i=0;i<=5;i++){const a=base+i*Math.PI/10;out.push([sx*(w/2-r)+Math.cos(a)*r,sy*(h/2-r)+Math.sin(a)*r]);}}return out;}
function extrude(mesh,poly,z,d,c,transform=p=>p){ const start=mesh.length;
 const f=poly.map(p=>transform([p[0],p[1],z+d/2])),b=poly.map(p=>transform([p[0],p[1],z-d/2]));
 face(mesh,f,c);face(mesh,[...b].reverse(),c);
 for(let i=0;i<f.length;i++){let n=(i+1)%f.length;face(mesh,[b[i],b[n],f[n],f[i]],c);} for(let i=start;i<mesh.length;i++)mesh[i].part=start;
}
function plaque(mesh,x,y,z,w,h,d,r,c){extrude(mesh,roundRect(w,h,r).map(p=>[p[0]+x,p[1]+y]),z,d,c);}
function base(mesh,x,y,z,w,d,h,r,c){extrude(mesh,roundRect(w,d,r),y,h,c,p=>[p[0]+x,p[2],-p[1]+z]);}
function lathe(mesh,profile,c,seg=40,scaleX=1,scaleZ=1,offset=[0,0,0]){ const start=mesh.length;
 const p=(r,y,i)=>{let a=i/seg*Math.PI*2;return [Math.cos(a)*r*scaleX+offset[0],y+offset[1],Math.sin(a)*r*scaleZ+offset[2]];};
 for(let j=0;j<profile.length-1;j++){let [r,y]=profile[j],[r2,y2]=profile[j+1];for(let i=0;i<seg;i++){
 const a=p(r,y,i),b=p(r2,y2,i),c1=p(r2,y2,i+1),d=p(r,y,i+1);
 if(r<.001)face(mesh,[a,b,c1],c);else if(r2<.001)face(mesh,[a,b,d],c);else face(mesh,[a,b,c1,d],c);
 }} for(let i=start;i<mesh.length;i++)mesh[i].part=start;
}
function arch(w,h){const r=w/2,y=h-r,points=[[-r,0],[r,0],[r,y]];for(let i=1;i<=32;i++){const a=i/32*Math.PI;points.push([Math.cos(a)*r,y+Math.sin(a)*r]);}return points;}
function lettering(mesh,txt,x,y,z,maxWidth,maxHeight,c){
 const chars=[...txt];if(!chars.length)return;
 const s=Math.min(maxHeight/7,maxWidth/(chars.length*6-1)),depth=1.5;
 const x0=x-(chars.length*6-1)*s/2;
 chars.forEach((char,ci)=>{
 let glyph=font[char]||font["?"];
 for(let row=0;row<7;row++){let col=0;while(col<5){if(!(glyph[row]&(1<<(4-col)))){col++;continue;}let end=col+1;while(end<5&&(glyph[row]&(1<<(4-end))))end++;
 box(mesh,x0+(ci*6+(col+end)/2)*s,y+(3-row)*s,z+depth*.45,(end-col)*s,s,depth,c);
 col=end;}}
 });
}
// A circular lid with an open coin slot, constructed from an outer ring and a rectangular opening.
function slottedLid(mesh,r,low,high,c){ const start=mesh.length;
 const seg=64,angles=[];for(let i=0;i<seg;i++)angles.push(i/seg*Math.PI*2);
 const corner=Math.atan2(2,13);angles.push(corner,Math.PI-corner,Math.PI+corner,2*Math.PI-corner);angles.sort((a,b)=>a-b);
 const point=(angle,y,inner)=>{let x=Math.cos(angle),z=Math.sin(angle);const k=inner?Math.min(13/Math.max(1e-8,Math.abs(x)),2/Math.max(1e-8,Math.abs(z))):r;return [x*k,y,z*k];};
 for(let i=0;i<angles.length;i++){const a=angles[i],b=angles[(i+1)%angles.length];const al=point(a,low,false),bl=point(b,low,false),ah=point(a,high,false),bh=point(b,high,false),ail=point(a,low,true),bil=point(b,low,true),aih=point(a,high,true),bih=point(b,high,true);
 face(mesh,[al,ah,bh,bl],c);face(mesh,[ail,bil,bih,aih],c);face(mesh,[ah,aih,bih,bh],c);face(mesh,[al,bl,bil,ail],c);
 } for(let i=start;i<mesh.length;i++)mesh[i].part=start;
}
function model(id,text,body,letter){
 const m=[],c=getColor(body),l=getColor(letter);
 switch(id){
 case "nameplate":
   base(m,0,3,0,120,28,6,4,c);plaque(m,0,26,1,112,41,9,7,c);
   lettering(m,text,0,26,5.5,99,20,l);break;
 case "lamp":
   base(m,0,4,0,125,33,8,7,c);
   extrude(m,arch(112,76).map(([x,y])=>[x,y+7]),0,12,c);
   plaque(m,0,34,6.5,104,28,2,5,c);lettering(m,text,0,34,7.5,94,16,l);break;
 case "bank":
   lathe(m,[[0,0],[38,0],[41,4],[43,9],[43,71],[40,71],[37,71],[37,8],[0,8]],c,48);
   slottedLid(m,42,70,75,c);plaque(m,0,35,38,68,20,10,4,c);lettering(m,text,0,35,43,61,11,l);break;
 case "planter":
   lathe(m,[[0,0],[34,0],[36,3],[46,78],[46,85],[42,85],[42,79],[32,7],[0,7]],c,48);
   plaque(m,0,45,37,67,21,14,5,c);lettering(m,text,0,45,44,60,12,l);break;
 case "trophy":
   base(m,0,5,0,85,60,10,5,c);
   lathe(m,[[0,9],[17,9],[18,14],[10,18],[8,44],[16,48],[19,50],[0,50]],c,32);
   lathe(m,[[0,47],[16,47],[22,56],[28,70],[35,91],[36,96],[32,96],[31,92],[25,72],[17,56],[0,54]],c,44);
   plaque(m,0,15,22,70,27,10,4,c);lettering(m,text,0,15,27,62,12,l);break;
 case "wedding":{
   base(m,0,3.5,0,110,25,7,5,c);
   extrude(m,arch(95,77).map(([x,y])=>[x,y+6]),0,10,c);
   const hp=[];for(let i=0;i<64;i++){const a=-i*Math.PI*2/64;hp.push([16*Math.sin(a)**3*1.03, (13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.92+56]);}
   extrude(m,hp,5.7,1.8,l);lettering(m,text,0,26,5,80,17,l);break;
 }
 }
 return m;
}
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
function shade(hex,s){
 const n=parseInt(hex.slice(1),16);return "rgb("+[n>>16&255,n>>8&255,n&255].map(x=>Math.round(clamp(x*s,0,255))).join(",")+")";
}
function prepareCanvas(canvas){
 const b=canvas.getBoundingClientRect(),width=Math.max(1,b.width),height=Math.max(1,b.height),dpr=Math.min(2,devicePixelRatio||1);
 if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
 const ctx=canvas.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);return {ctx,width,height};
}
function drawModel(canvas,mesh,yaw,pitch,zoom=1,thumbnail=false){
 const {ctx,width:w,height:h}=prepareCanvas(canvas);if(w<5||h<5||!mesh.length)return;
 ctx.clearRect(0,0,w,h);
 const coords=mesh.flatMap(f=>f.pts);
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),zs=coords.map(p=>p[2]);
 const minY=Math.min(...ys),maxY=Math.max(...ys),midY=(minY+maxY)/2;
 const totalW=Math.max(...xs)-Math.min(...xs),totalD=Math.max(...zs)-Math.min(...zs);
 const span=Math.max(totalW,totalD,maxY-minY);
 const sc=Math.min(w/(span*1.45),h/(span*1.35))*zoom*(thumbnail?1.1:1);
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const cx=w/2,oy=h*(thumbnail?.47:.53);
 const project=p=>{let x=p[0]*cy-p[2]*sy,z=p[0]*sy+p[2]*cy,y=p[1]-midY;return [x,y*cp-z*sp,y*sp+z*cp];};
 const shape=mesh.map(f=>{
  const p=f.pts.map(project),n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0])));
  return {p,n,col:f.col,z:p.reduce((s,p)=>s+p[2],0)/p.length};
 }).filter(f=>f.n[2]>.001).sort((a,b)=>a.z-b.z);
 const ground=oy+(maxY-minY)*.46*sc;
 ctx.save();ctx.translate(cx,ground);ctx.scale(1,.3);let radius=Math.max(totalW,totalD)*sc*.6,g=ctx.createRadialGradient(0,0,0,0,0,radius);
 g.addColorStop(0,"rgba(46,44,33,.23)");g.addColorStop(.45,"rgba(46,44,33,.12)");g.addColorStop(1,"rgba(46,44,33,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.restore();
 const light=norm([-.45,.75,.65]);
 shape.forEach(f=>{
   const lighting=.64+.43*Math.max(0,dot(f.n,light))+.06*Math.max(0,f.n[1]);
   ctx.fillStyle=shade(f.col,lighting);ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;
   ctx.beginPath();f.p.forEach((p,i)=>{const xx=cx+p[0]*sc,yy=oy-p[1]*sc;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.closePath();ctx.fill();ctx.stroke();
 });
}
const mainCanvas=$("#model-canvas");mainCanvas.tabIndex=0;
let currentMesh=[],pendingRender=false;
function render(){drawModel(mainCanvas,currentMesh,state.yaw,state.pitch,state.zoom);}
function requestRender(){if(!pendingRender){pendingRender=true;requestAnimationFrame(()=>{pendingRender=false;render();});}}
function refreshModel(){currentMesh=model(state.id,state.text,state.body,state.letter);requestRender();}
function updateSwatches(){
 ["body","text"].forEach(target=>{
   const current=target==="body"?state.body:state.letter;
   $("#"+target+"-color-name").textContent=current;
   document.querySelectorAll("#"+target+"-swatches button").forEach(b=>{b.classList.toggle("active",b.dataset.name===current);b.setAttribute("aria-pressed",String(b.dataset.name===current));});
 });
}
function selectTemplate(id,scroll=false){
 const t=templates.find(t=>t.id===id);if(!t)return;
 state.id=t.id;state.text=t.sample;state.body=t.thumb;state.letter=t.text;state.yaw=-.37;state.pitch=.28;state.zoom=1;
 $("#preview-name").textContent=t.name;$("#preview-code").textContent=t.code;$("#preview-size").textContent=t.size;
 $("#custom-text").maxLength=t.max;$("#custom-text").value=state.text;
 $("#char-count").textContent=state.text.length+"/"+t.max;$("#price").textContent="₹"+t.price.toLocaleString("en-IN");
 document.querySelectorAll(".template-button").forEach(b=>{b.classList.toggle("active",b.dataset.id===id);b.setAttribute("aria-pressed",String(b.dataset.id===id));});
 updateSwatches();refreshModel();if(scroll)$("#studio").scrollIntoView({behavior:reduced?"instant":"smooth"});
}
$("#template-grid").innerHTML=templates.map(t=>'<button type="button" class="template-button" data-id="'+t.id+'" aria-pressed="false"><svg viewBox="0 0 36 32" aria-hidden="true">'+t.icon+'</svg><span>'+t.short+'</span></button>').join("");
$("#template-grid").addEventListener("click",e=>{let b=e.target.closest("[data-id]");if(b)selectTemplate(b.dataset.id);});
["body","text"].forEach(group=>{
 const el=$("#"+group+"-swatches");
 colors.forEach(c=>{let b=document.createElement("button");b.className="swatch";b.type="button";b.title=c.name;b.dataset.name=c.name;b.setAttribute("aria-label",c.name);b.setAttribute("aria-pressed","false");b.style.background=c.hex;b.style.color=c.name==="Graphite"?"#f1ece0":"#3c3b34";b.addEventListener("click",()=>{if(group==="body")state.body=c.name;else state.letter=c.name;updateSwatches();refreshModel();});el.appendChild(b);});
});
$("#custom-text").addEventListener("input",e=>{
 const value=[...e.target.value.toUpperCase()].filter(c=>Object.hasOwn(font,c)).join("").slice(0,getTemplate().max);
 state.text=value;e.target.value=value;$("#char-count").textContent=value.length+"/"+getTemplate().max;refreshModel();
});
const objectMeshes=templates.map(t=>model(t.id,t.sample,t.thumb,t.text));
$("#object-grid").innerHTML=templates.map((t,i)=>'<button class="object-card" data-id="'+t.id+'" aria-label="Customize '+t.name+'"><canvas class="object-image" data-index="'+i+'" aria-hidden="true"></canvas><div class="object-caption"><div><h3>'+t.short+'</h3><p>From ₹'+t.price+'</p></div><span>↗</span></div></button>').join("");
$("#object-grid").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)selectTemplate(b.dataset.id,true);});
function drawThumbs(){document.querySelectorAll(".object-image").forEach(c=>drawModel(c,objectMeshes[Number(c.dataset.index)],-.42,.30,1,true));}
const resizeObserver=new ResizeObserver(()=>{requestRender();drawThumbs();});
resizeObserver.observe(mainCanvas);document.querySelectorAll(".object-image").forEach(c=>resizeObserver.observe(c));
const pointers=new Map();let oldPinch=0;
mainCanvas.addEventListener("pointerdown",e=>{pointers.set(e.pointerId,[e.clientX,e.clientY]);mainCanvas.setPointerCapture(e.pointerId);if(pointers.size===2){const [a,b]=[...pointers.values()];oldPinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
mainCanvas.addEventListener("pointermove",e=>{
 if(!pointers.has(e.pointerId))return;
 const [x,y]=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===1){state.yaw+=(e.clientX-x)*.012;state.pitch=clamp(state.pitch+(e.clientY-y)*.01,-.8,1.2);}
 else if(pointers.size===2){const [a,b]=[...pointers.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(oldPinch>0)state.zoom=clamp(state.zoom*d/oldPinch,.55,2.1);oldPinch=d;}
 requestRender();
});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>mainCanvas.addEventListener(ev,e=>{pointers.delete(e.pointerId);if(pointers.size<2)oldPinch=0;}));
mainCanvas.addEventListener("wheel",e=>{e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.0014),.55,2.1);requestRender();},{passive:false});
mainCanvas.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(e.key)){e.preventDefault();if(e.key==="ArrowLeft")state.yaw-=.12;if(e.key==="ArrowRight")state.yaw+=.12;if(e.key==="ArrowUp")state.pitch=clamp(state.pitch-.1,-.8,1.2);if(e.key==="ArrowDown")state.pitch=clamp(state.pitch+.1,-.8,1.2);if(e.key==="+")state.zoom=clamp(state.zoom+.12,.55,2.1);if(e.key==="-")state.zoom=clamp(state.zoom-.12,.55,2.1);requestRender();}});
$("#reset-camera").onclick=()=>{state.yaw=-.37;state.pitch=.28;state.zoom=1;requestRender();};
$("#zoom-in").onclick=()=>{state.zoom=clamp(state.zoom+.15,.55,2.1);requestRender();};
$("#zoom-out").onclick=()=>{state.zoom=clamp(state.zoom-.15,.55,2.1);requestRender();};
const menu=$(".menu-button"),mobile=$(".mobile-nav");
menu.onclick=()=>{const open=mobile.hidden;mobile.hidden=!open;menu.setAttribute("aria-expanded",String(open));};
mobile.addEventListener("click",e=>{if(e.target.tagName==="A"){mobile.hidden=true;menu.setAttribute("aria-expanded","false");}});
function designDetails(){
 const t=getTemplate();return {product:t.name,code:t.code,customText:state.text,bodyColor:state.body,letteringColor:state.letter,material:"PLA (subject to confirmation)",dimensions:t.size,startingEstimateINR:t.price,manufacturing:{lettering:"Raised, 1.5 mm nominal depth",supportedCharacters:"A–Z, digits, spaces and basic punctuation",status:"Prototype design — review printability, color changes and final quote before fabrication."}};
}
function download(data,name,type="application/json"){
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("#download-design").onclick=()=>download(JSON.stringify(designDetails(),null,2),"3dlayer-"+state.id+"-design.json");
const dialog=$("#order-dialog");
$("#order-button").onclick=()=>{
 const d=designDetails();$("#order-summary").textContent=d.product+' · "'+(d.customText||"(no text)")+'" · '+d.bodyColor+" / "+d.letteringColor+" · starting ₹"+d.startingEstimateINR;
 $("#order-result").textContent="";dialog.showModal();
};
$("#close-dialog").onclick=()=>dialog.close();
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
$("#order-form").addEventListener("submit",e=>{
 e.preventDefault();
 const request={...designDetails(),customerName:$("#customer-name").value.trim(),email:$("#customer-email").value.trim(),notes:$("#customer-notes").value.trim(),createdAt:new Date().toISOString()};
 download(JSON.stringify(request,null,2),"3dlayer-order-request.json");
 $("#order-result").textContent="Your design brief has been downloaded. Share it with 3dlayer to request a confirmed quote.";
});

function drawAscii(time=0){
 const W=82,H=42,depth=new Float32Array(W*H).fill(-999),grid=Array(W*H).fill(" "),chars=" .:-=+*#%@";
 const yaw=.35+time*.00022,cy=Math.cos(yaw),sy=Math.sin(yaw),pitch=.13;
 for(let j=0;j<=130;j++){
  let v=j/130,y=(v-.5)*2.65;
  for(let i=0;i<190;i++){
   let a=i/190*Math.PI*2,twist=a+v*5.4;
   let r=.42+.35*Math.sin(Math.PI*v)**.9+.14*Math.cos(twist*5)+.055*Math.cos(twist*10);
   r*=.77+.21*Math.cos(v*Math.PI*2);
   let x=Math.cos(a)*r,z=Math.sin(a)*r,xx=x*cy-z*sy,zz=x*sy+z*cy;
   let py=y*Math.cos(pitch)-zz*Math.sin(pitch),pz=y*Math.sin(pitch)+zz*Math.cos(pitch);
   let ix=Math.round(W/2+xx*42),iy=Math.round(H/2-py*14.1);
   if(ix<0||ix>=W||iy<0||iy>=H)continue;
   let k=iy*W+ix;if(pz>depth[k]){depth[k]=pz;let light=.55+.34*Math.cos(a+yaw-1.7)+.1*Math.cos(twist*5);let layer=j%4===0?.08:0;grid[k]=chars[clamp(Math.floor((light+layer)*chars.length),1,chars.length-1)];}
  }
 }
 let out=[];for(let row=0;row<H;row++)out.push(grid.slice(row*W,(row+1)*W).join(""));
 $("#ascii-art").textContent=out.join("\n");
}
if(reduced)drawAscii();else{
 let last=0;function animate(t){if(t-last>75){last=t;drawAscii(t);}requestAnimationFrame(animate);}requestAnimationFrame(animate);
}
selectTemplate("nameplate");drawThumbs();

// Manufacturing prototype export. Rasterizing each closed solid independently, then
// unioning occupancy, prevents the overlapping-body STL problem of direct mesh export.
function faceTriangles(pts){
 if(pts.length===3)return [pts];
 if(pts.length===4)return [[pts[0],pts[1],pts[2]],[pts[0],pts[2],pts[3]]];
 const center=[0,1,2].map(k=>pts.reduce((s,p)=>s+p[k],0)/pts.length);
 return pts.map((p,i)=>[center,p,pts[(i+1)%pts.length]]);
}
function voxelUnion(mesh,step=.6){
 const ext=[[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];
 const parts=new Map();
 for(const f of mesh){
   if(!parts.has(f.part))parts.set(f.part,[]);
   parts.get(f.part).push(...faceTriangles(f.pts));
   for(const p of f.pts)for(let k=0;k<3;k++){ext[k][0]=Math.min(ext[k][0],p[k]);ext[k][1]=Math.max(ext[k][1],p[k]);}
 }
 const origin=ext.map(([min])=>Math.floor(min/step)*step);
 const dims=ext.map(([,max],k)=>Math.ceil((max-origin[k])/step));
 const [nx,ny,nz]=dims,vox=new Uint8Array(nx*ny*nz);
 let ambiguous=0;
 for(const tris of parts.values()){
   const lines=new Map();
   for(const [a,b,c] of tris){
     const by=b[1]-a[1],bz=b[2]-a[2],cy=c[1]-a[1],cz=c[2]-a[2],det=by*cz-bz*cy;
     if(Math.abs(det)<1e-10)continue;
     const ymin=clamp(Math.ceil((Math.min(a[1],b[1],c[1])-origin[1])/step-.500173),0,ny-1);
     const ymax=clamp(Math.floor((Math.max(a[1],b[1],c[1])-origin[1])/step-.500173),0,ny-1);
     const zmin=clamp(Math.ceil((Math.min(a[2],b[2],c[2])-origin[2])/step-.500381),0,nz-1);
     const zmax=clamp(Math.floor((Math.max(a[2],b[2],c[2])-origin[2])/step-.500381),0,nz-1);
     for(let z=zmin;z<=zmax;z++)for(let y=ymin;y<=ymax;y++){
       const yy=origin[1]+(y+.500173)*step-a[1],zz=origin[2]+(z+.500381)*step-a[2];
       const u=(yy*cz-zz*cy)/det,v=(by*zz-bz*yy)/det;
       if(u<0||v<0||u+v>1)continue;
       const x=a[0]+u*(b[0]-a[0])+v*(c[0]-a[0]),key=y+ny*z;
       if(!lines.has(key))lines.set(key,[]);
       lines.get(key).push(x);
     }
   }
   for(const [key,raw] of lines){
     raw.sort((a,b)=>a-b);const hits=raw.filter((x,i)=>i===0||x-raw[i-1]>1e-7);
     if(hits.length%2){ambiguous++;continue;}
     for(let k=0;k<hits.length;k+=2){
       const start=clamp(Math.ceil((hits[k]-origin[0])/step-.5),0,nx-1),end=clamp(Math.floor((hits[k+1]-origin[0])/step-.5),0,nx-1);
       for(let x=start;x<=end;x++)vox[x+nx*key]=1;
     }
   }
 }
 return {vox,dims,origin,step,ambiguous};
}
const sides=[
 {d:[-1,0,0],p:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},
 {d:[1,0,0],p:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
 {d:[0,-1,0],p:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},
 {d:[0,1,0],p:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
 {d:[0,0,-1],p:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]},
 {d:[0,0,1],p:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]}
];
function stlBuffer(mesh){
 const grid=voxelUnion(mesh),{vox,dims:[nx,ny,nz],origin,step}=grid;
 const index=(x,y,z)=>x+nx*(y+ny*z);
 function traverse(callback){
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   if(!vox[index(x,y,z)])continue;
   for(const side of sides){
     const a=x+side.d[0],b=y+side.d[1],c=z+side.d[2];
     if(a<0||b<0||c<0||a>=nx||b>=ny||c>=nz||!vox[index(a,b,c)])callback(x,y,z,side);
   }
  }
 }
 let quadCount=0;traverse(()=>quadCount++);
 if(quadCount===0)throw Error("Empty model");
 const buffer=new ArrayBuffer(84+quadCount*100),view=new DataView(buffer);
 const header=new TextEncoder().encode("3dlayer prototype STL — voxel-unioned, review before fabrication");
 new Uint8Array(buffer).set(header.slice(0,80));view.setUint32(80,quadCount*2,true);
 let offset=84;
 const convert=p=>[p[0],-p[2],p[1]];
 function writeTriangle(normal,triangle){
   for(const p of [normal,...triangle])for(const v of p){view.setFloat32(offset,v,true);offset+=4;}
   view.setUint16(offset,0,true);offset+=2;
 }
 traverse((x,y,z,side)=>{
  const pts=side.p.map(p=>convert([origin[0]+(x+p[0])*step,origin[1]+(y+p[1])*step,origin[2]+(z+p[2])*step]));
  const n=convert(side.d);writeTriangle(n,[pts[0],pts[1],pts[2]]);writeTriangle(n,[pts[0],pts[2],pts[3]]);
 });
 return {buffer,quads:quadCount,ambiguous:grid.ambiguous};
}
const stlButton=$("#download-stl");
if(stlButton)stlButton.onclick=()=>{
 stlButton.disabled=true;stlButton.textContent="Preparing STL…";
 setTimeout(()=>{
  try{
    const output=stlBuffer(currentMesh);
    if(output.ambiguous)throw Error("The design requires review before exporting.");
    download(output.buffer,"3dlayer-"+state.id+"-prototype.stl","model/stl");
    $("#export-status").textContent="Prototype STL exported. Color details are in the design brief.";
  }catch(err){$("#export-status").textContent="Unable to export this configuration. Save the design brief for review.";}
  finally{stlButton.disabled=false;stlButton.textContent="Download prototype STL";}
 },40);
};
