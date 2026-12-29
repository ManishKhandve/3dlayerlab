import {init,build,templates} from './models.js';
import {draw,initialView} from './render.js';
import {openWhatsApp} from './orders.js';

const $=s=>document.querySelector(s);
const nav=$('#navigation');
function toggleMenu(open){
  nav.classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
$('#custom-order').onsubmit=e=>{
  e.preventDefault();
  const idea=$('#idea').value.trim(),city=$('#city').value.trim();
  if(!idea){$('#idea').focus();return}
  openWhatsApp(['Hi 3d layerweb! Could I get a quote for a custom print?',idea,
    'Quantity: '+$('#quantity').value,city&&'Delivery city: '+city]);
};

const categories={
  Keychains:['plate','keychain','cricket'],
  Miniatures:['plane','car','rocket'],
  'Home & desk':['nameplate','planter','lamp'],
  Gifts:['bank','trophy','wedding']
};
const colors=['#fff0df','#edf0fa','#e7f2fc','#ebf4e7','#f4eefa','#fff0ed','#fff5d9','#f9e8ed','#e9f5ed','#eeeefb','#fff0dd','#fbecef'];
const items=templates.map((t,i)=>{
  const a=document.createElement('a');
  a.className='item';a.href='studio.html?model='+t.id;
  a.style.setProperty('--tint',colors[i]);
  a.innerHTML='<div class="photo"><canvas aria-hidden="true"></canvas><svg aria-hidden="true"><use href="#diagonal"/></svg></div><h3>'+t.name+'</h3><p>'+(t.price?'From ₹'+t.price:'Get a quote')+'</p>';
  $('#products').append(a);
  return {a,canvas:a.querySelector('canvas'),design:t.defaults};
});
$('.filters').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  for(const option of $('.filters').children)option.setAttribute('aria-pressed',b===option);
  const ids=categories[b.textContent];
  for(const {a,design} of items)a.hidden=!!ids&&!ids.includes(design.id);
};
await init(async path=>opentype.parse(await (await fetch(path)).arrayBuffer()));
const onResize=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
    if(!contentRect.width)continue;
    const item=items.find(i=>i.canvas===target);
    item.mesh??=build(item.design);
    draw(target,item.mesh,item.design,initialView(item.design.id),false,true);
  }
});
const visible=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries){
    if(isIntersecting)onResize.observe(target);
    else onResize.unobserve(target);
  }
},{rootMargin:'240px'});
items.forEach(item=>visible.observe(item.canvas));
