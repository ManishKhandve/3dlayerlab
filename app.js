import {openWhatsApp} from './orders.js';
import {init,build,templates,palette,styles,icons,isFlat} from './models.js';
import {bounds,draw,initialView,clamp} from './render.js';

const $=selector=>document.querySelector(selector);
const canvas=$('#model-canvas');
const paths={
  heart:'M20.5 5.6a5.3 5.3 0 0 0-7.5 0L12 6.7l-1-1.1a5.3 5.3 0 0 0-7.5 7.5L12 21.2l8.5-8.1a5.3 5.3 0 0 0 0-7.5Z',
  cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  collapse:'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  reset:'M3.5 11a8.5 8.5 0 1 1 2 6.6M3.5 5.5V11h5.4',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.1 2.8c-1 .45-1.1 1.2-1.1 2.1M12 17h.01',
  orbit:'M9 6.5C4.6 7.2 2 9 2 11.8 2 15 6.5 17 12 17s10-2.1 10-5.2c0-2.2-2-4.2-6-5.1M9 14l3 3-3 3',
  ruler:'m2 15 13-13 7 7L9 22zM6 11l2 2m2-6 2 2m2-6 2 2',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4',
  image:'M3 4h18v16H3zM3 17l5-6 5 5 3-3 5 5M15 8h.01',
  arrow:'M5 12h14m-6-6 6 6-6 6',check:'m5 12 4.5 4.5L19 7',
  close:'M6 6l12 12M18 6 6 18',trash:'M3 6h18M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',
  star:'M11.1 3a1 1 0 0 1 1.8 0l2.4 5.1 5.5.7a1 1 0 0 1 .6 1.7l-4 4 .9 5.5a1 1 0 0 1-1.5 1L12 18.4 7.2 21a1 1 0 0 1-1.5-1l.9-5.5-4-4a1 1 0 0 1 .6-1.7l5.5-.7z',
  bolt:'M13.7 2 3 14h8l-.9 8L21 9.5h-8.5z',
  moon:'M21 14A9.6 9.6 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z',
  flower:'M9 6a3.1 3.1 0 1 1 6 0c5-2 8 4 4 6 4 2 1 8-4 6a3.1 3.1 0 1 1-6 0c-5 2-8-4-4-6-4-2-1-8 4-6ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
};
const svg=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name.toLowerCase()]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
function button(title,content,fn){
  const b=document.createElement('button');
  b.type='button';b.title=title;b.setAttribute('aria-label',title);
  b.innerHTML=content;b.onclick=fn;return b;
}
for(const dlg of document.querySelectorAll('dialog')){
  const close=button('Close',svg('close'),()=>dlg.close());
  close.className='circle close';dlg.append(close);
  dlg.onclick=e=>{
    const r=dlg.getBoundingClientRect();
    if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close();
  };
}
$('#help').onclick=()=>$('#how').showModal();
let design,mesh,view,renderFrame,settleTimer,toastTimer;
const drafts=new Map();
const template=()=>templates.find(t=>t.id===design.id);
const textInput=$('#custom-text');
const storageKey='3dlayer.designs.v1';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{}
const matches=d=>Object.keys(design).every(k=>design[k]===d[k]);
function notify(message){
  $('#toast').textContent=message;$('#toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,1900);
}
function savedStatus(){
  const active=saved.some(matches);
  $('#save').setAttribute('aria-pressed',active);
  $('#save').title=active?'Remove from my designs':'Save design';
  $('#save').setAttribute('aria-label',$('#save').title);
  $('#count').hidden=!saved.length;$('#count').textContent=saved.length;
}
function store(list){
  try{localStorage.setItem(storageKey,JSON.stringify(list))}
  catch{notify('Browser storage unavailable');return false}
  saved=list;savedStatus();return true;
}
$('#save').onclick=()=>{
  const active=saved.some(matches);
  if(store(active?saved.filter(d=>!matches(d)):[{...design},...saved]))
    notify(active?'Removed from My designs':'Saved to My designs');
};
function showLibrary(){
  const list=$('#saved-list');list.replaceChildren();
  $('#saved-hint').textContent=saved.length?'Saved in this browser. Choose a design to edit it.':'Tap the heart beside a model to save your first design here.';
  saved.forEach(d=>{
    const t=templates.find(t=>t.id===d.id);
    const row=document.createElement('div');
    const open=button('Edit '+t.name+' '+d.text,'<canvas></canvas><span></span>',()=>{
      $('#saved').close();select(t,{...d});window.scrollTo(0,0);
    });
    open.className='open';
    const label=open.querySelector('span');
    label.textContent=d.text||t.name;
    const sub=document.createElement('em');sub.textContent=t.label+' · '+d.base;label.append(sub);
    const remove=button('Remove '+t.label,svg('trash'),()=>{
      if(store(saved.filter(item=>item!==d)))showLibrary();
    });
    remove.className='circle';
    row.append(open,remove);list.append(row);
    draw(open.querySelector('canvas'),build(d),d,initialView(d.id),false,true);
  });
}
$('#library').onclick=()=>{$('#saved').showModal();showLibrary()};

function redraw(quick=false){
  cancelAnimationFrame(renderFrame);clearTimeout(settleTimer);
  renderFrame=requestAnimationFrame(()=>draw(canvas,mesh,design,view,quick));
  if(quick)settleTimer=setTimeout(()=>redraw(),125);
}
function sync(rebuild=true){
  if(rebuild){
    mesh=build(design);
    const [w,h,d]=bounds(mesh).size.map(Math.round);
    const dimensions=isFlat(design.id)?[w,h,d]:[w,d,h];
    $('#dimensions').textContent=dimensions.join(' × ')+' mm';
  }
  $('#char-count').textContent=design.text.length+' / '+template().max;
  for(const key of ['font','base','ink','icon']){
    for(const b of $('#'+key).children)b.setAttribute('aria-pressed',b.title===design[key]);
  }
  $('#base-name').textContent=design.base;
  $('#ink-name').textContent=design.ink;
  savedStatus();redraw();
}
function select(t,d=drafts.get(t.id)||{...t.defaults}){
  design=d;drafts.set(t.id,d);view=initialView(d.id);
  textInput.maxLength=t.max;textInput.value=d.text;
  $('#notice').textContent='';
  $('#product').textContent=t.name;
  $('#price').textContent=t.price?'₹'+t.price:'';
  $('#text-label').textContent=t.id==='plate'?'Vehicle number':'Your text';
  textInput.placeholder=t.id==='plate'?'MH 12 AB 1234':'Type a name';
  for(const b of $('#models').children){
    const active=b.dataset.id===t.id;b.setAttribute('aria-pressed',active);
    if(active){
      const row=b.parentNode;
      row.scrollLeft=b.offsetLeft-row.offsetLeft-(row.clientWidth-b.clientWidth)/2;
    }
  }
  sync();
}
function makeControls(){
  for(const [key,values] of Object.entries({font:styles,base:Object.keys(palette),ink:Object.keys(palette),icon:icons})){
    for(const value of values){
      const swatch=key==='base'||key==='ink';
      const b=button(value,swatch?svg('check'):key==='font'||value==='None'?value:svg(value),()=>{
        if(design[key]===value)return;
        design[key]=value;sync(!swatch);
      });
      if(key==='font')b.style.fontFamily=value;
      if(swatch){
        b.style.background=palette[value];
        if(['Ink','Tangerine','Ocean'].includes(value))b.style.color='white';
      }
      $('#'+key).append(b);
    }
  }
  textInput.oninput=()=>{
    if(!design)return;
    const raw=textInput.value;
    const value=design.id==='plate'?raw.toUpperCase().replace(/[^A-Z0-9 -]/g,''):raw.replace(/[^ -~\u00c0-\u00ff]/g,'');
    if(value!==raw)textInput.value=value;
    $('#notice').textContent=design.id==='plate'?'':raw===value?'':'Use Latin letters, numbers or basic punctuation.';
    design.text=value;sync();
  };
  const thumbs=[];
  templates.forEach(t=>{
    const b=button(t.name,'<canvas aria-hidden="true"></canvas>'+t.label,()=>select(t));
    b.className='model';b.dataset.id=t.id;$('#models').append(b);
    thumbs.push({canvas:b.firstChild,d:t.defaults});
  });
  const id=new URLSearchParams(location.search).get('model');
  select(templates.find(t=>t.id===id)||templates[0]);
  $('#loading').hidden=true;
  new ResizeObserver(()=>redraw()).observe(canvas);
  new ResizeObserver(()=>{
    for(const item of thumbs){
      item.mesh??=build(item.d);
      draw(item.canvas,item.mesh,item.d,initialView(item.d.id),false,true);
    }
  }).observe($('#models'));
}

function zoom(factor){view.zoom=clamp(view.zoom*factor,.55,2.6);redraw(true)}
function orbit(x,y){view.yaw+=x;view.pitch=clamp(view.pitch+y,-1.45,1.52);redraw(true)}
$('#plus').onclick=()=>zoom(1.18);
$('#minus').onclick=()=>zoom(1/1.18);
$('#reset').onclick=()=>{view=initialView(design.id);redraw()};
$('#expand').onclick=()=>{
  const expanded=$('.viewer').classList.toggle('expanded');
  $('#expand').innerHTML=svg(expanded?'collapse':'expand');
  $('#expand').title=expanded?'Exit expanded preview':'Expand preview';
  $('#expand').setAttribute('aria-label',$('#expand').title);
  $('header').inert=$('#models').inert=$('.options').inert=expanded;
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.expanded'))$('#expand').click()});
const pointers=new Map();
const pinch=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId);
  if(!prev)return;
  const dist=pointers.size===2?pinch():0;
  pointers.set(e.pointerId,e);
  if(dist)zoom(pinch()/dist);
  else if(pointers.size===1)orbit((e.clientX-prev.clientX)*.012,(e.clientY-prev.clientY)*.01);
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))};
canvas.onkeydown=e=>{
  const moves={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
  if(moves[e.key])orbit(...moves[e.key]);
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.18:1.18);
  else return;
  e.preventDefault();
};

function brief(){
  return {product:template().name,customText:design.text,font:design.font,decoration:design.icon,
    baseColor:design.base,letteringColor:design.ink,dimensions:$('#dimensions').textContent,
    material:'PLA',startingEstimateINR:template().price};
}
function download(blob,file){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='3d-layerweb-'+design.id+'-'+file;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const json=(data,file)=>download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),file);
$('#export').onclick=()=>{
  $('#export-status').textContent='STL files are single color. Check the model in your slicer before printing.';
  $('#files').showModal();
};
$('#picture').onclick=()=>canvas.toBlob(blob=>download(blob,'preview.png'));
$('#brief').onclick=()=>json(brief(),'design.json');
$('#stl').onclick=()=>{
  try{
    download(new Blob([build(design,true)],{type:'model/stl'}),'prototype.stl');
    $('#export-status').textContent='STL prepared. Save the design brief for your color choices.';
  }catch{
    $('#export-status').textContent='This design has separate pieces. Try changing the text or decoration before exporting.';
  }
};
$('#order').onclick=()=>{
  const d=brief();
  $('#summary').textContent=[d.product,d.customText,d.baseColor+' & '+d.letteringColor,d.startingEstimateINR?'From ₹'+d.startingEstimateINR:'Price on request'].filter(Boolean).join(' · ');
  $('#request').showModal();
};
function orderDetails(){
  return {...brief(),customerName:$('#name').value.trim(),quantity:$('#quantity').value,
    notes:$('#notes').value.trim(),createdAt:new Date().toISOString()};
}
$('#download-request').onclick=()=>json(orderDetails(),'order-request.json');
$('#order-form').onsubmit=e=>{
  e.preventDefault();
  const d=orderDetails();
  openWhatsApp(['Hi 3d layerweb! I’m '+d.customerName+'. Could I get a quote for this print?',
    d.product+' × '+d.quantity,'Text: '+(d.customText||'None'),'Font: '+d.font,
    'Base: '+d.baseColor,'Lettering: '+d.letteringColor,'Decoration: '+d.decoration,
    'Size: '+d.dimensions,d.notes&&'Notes: '+d.notes]);
};
try{
  await init(async path=>opentype.parse(await (await fetch(path)).arrayBuffer()));
  makeControls();
}catch(error){
  $('#loading').textContent='Could not load the studio. Refresh to try again.';
  console.error(error);
}
