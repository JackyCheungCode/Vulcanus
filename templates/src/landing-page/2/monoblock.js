import './monoblock.css';

const wheelImages=[
'https://bcforged.com.tw/upload_image/product/product_38252.png',
'https://bcforged.com.tw/upload_image/product/product_42859.png',
'https://bcforged.com.tw/upload_image/product/product_33331.png',
'https://bcforged.com.tw/upload_image/product/product_31665.png',
'https://bcforged.com.tw/upload_image/product/product_32625.png',
'https://bcforged.com.tw/upload_image/product/product_42860.png',
'https://bcforged.com.tw/upload_image/product/product_33330.png',
'https://bcforged.com.tw/upload_image/product/product_24131.png',
'https://bcforged.com.tw/upload_image/product/product_32626.png',
'https://bcforged.com.tw/upload_image/product/product_24130.png',
'https://bcforged.com.tw/upload_image/product/product_38251.png'
];
// Presentation-only records: model identities and taxonomy are placeholders pending verified catalogue ingestion.
const demoProducts=[
{design:'Y-Spoke',style:'Performance',profile:'Concave',fitment:'Porsche',purpose:'Street',image:0},
{design:'Multi-Spoke',style:'Luxury',profile:'Deep Concave',fitment:'BMW',purpose:'Sport',image:7},
{design:'Mesh',style:'Classic',profile:'Standard Face',fitment:'Mercedes-Benz',purpose:'Street',image:8},
{design:'Split-Spoke',style:'Motorsport',profile:'Concave',fitment:'Porsche',purpose:'Track',image:10},
{design:'5-Spoke',style:'Performance',profile:'Deep Concave',fitment:'Audi',purpose:'Sport',image:4},
{design:'Directional',style:'Modern',profile:'Flat Face',fitment:'Ferrari',purpose:'Motorsport',image:5},
{design:'Y-Spoke',style:'Motorsport',profile:'Deep Concave',fitment:'Lamborghini',purpose:'Track',image:6},
{design:'Split-Spoke',style:'Luxury',profile:'Deep Dish',fitment:'BMW',purpose:'Street',image:2},
{design:'Multi-Spoke',style:'Modern',profile:'Concave',fitment:'Porsche',purpose:'Sport',image:1},
{design:'Mesh',style:'Performance',profile:'Flat Face',fitment:'Mercedes-Benz',purpose:'Track',image:9},
{design:'5-Spoke',style:'Classic',profile:'Standard Face',fitment:'Audi',purpose:'Street',image:3}
];
const swatches=[['#171717','#9d9d9d','#b08a56','#d8d8d8'],'#111'];
const grid=document.querySelector('#product-grid');
const filters={design:document.querySelector('#filter-design'),style:document.querySelector('#filter-style'),profile:document.querySelector('#filter-profile'),fitment:document.querySelector('#filter-fitment'),purpose:document.querySelector('#filter-purpose')};
const pageSize=document.querySelector('#page-size');
let page=1;
const getFiltered=()=>demoProducts.filter(p=>Object.entries(filters).every(([key,el])=>!el.value||p[key]===el.value));
const card=(p,index)=>`<article class="mono-card">
<div class="mono-card__media"><img src="${wheelImages[p.image]}" alt="Forged wheel design reference ${String(index+1).padStart(2,'0')}" loading="lazy" decoding="async"></div>
<div class="mono-card__body">
<div class="mono-card__top"><span class="eyebrow" style="margin:0">MONOBLOCK / DESIGN REFERENCE</span><span class="mono-card__code">REF. ${String(index+1).padStart(2,'0')}</span></div>
<h3 class="mono-card__title">Design Reference ${String(index+1).padStart(2,'0')}</h3>
<div class="mono-card__field"><span class="mono-card__label">DESIGN</span><div class="mono-tags"><span class="mono-tag">${p.design}</span></div></div>
<div class="mono-card__field"><span class="mono-card__label">STYLE</span><div class="mono-tags"><span class="mono-tag">${p.style}</span></div></div>
<div class="mono-card__field"><span class="mono-card__label">FITMENT</span><div class="mono-tags"><span class="mono-tag">${p.fitment}</span></div></div>
<div class="mono-card__field"><span class="mono-card__label">PURPOSE</span><div class="mono-tags"><span class="mono-tag">${p.purpose}</span></div></div>
<div class="mono-custom-row"><span>SIZE</span><strong>Fully custom specification</strong></div>
<div class="mono-custom-row"><span>FINISH</span><div class="mono-finish"><i class="mono-swatch" style="background:#171717"></i><i class="mono-swatch" style="background:#9d9d9d"></i><i class="mono-swatch" style="background:#b08a56"></i><i class="mono-swatch" style="background:#d8d8d8"></i><em>Custom</em></div></div>
<button class="mono-card__action" type="button" data-reference="${index+1}">VIEW DESIGN <span>↗</span></button>
</div></article>`;
function render(){
 const items=getFiltered(),size=Number(pageSize.value),pages=Math.max(1,Math.ceil(items.length/size));
 page=Math.min(page,pages);const start=(page-1)*size;const visible=items.slice(start,start+size);
 grid.innerHTML=visible.length?visible.map((p,i)=>card(p,start+i)).join(''):'<div class="mono-empty">No designs match the selected filters. Adjust your selection and try again.</div>';
 document.querySelector('#result-count').textContent=String(items.length).padStart(2,'0')+' DESIGNS';
 document.querySelector('#page-status').textContent='PAGE '+String(page).padStart(2,'0')+' / '+String(pages).padStart(2,'0');
 document.querySelector('#prev-page').disabled=page===1;document.querySelector('#next-page').disabled=page===pages;
 const nums=document.querySelector('#page-numbers');nums.innerHTML='';
 for(let n=1;n<=pages;n++){const b=document.createElement('button');b.type='button';b.textContent=String(n).padStart(2,'0');if(n===page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=n;render()});nums.append(b)}
}
Object.values(filters).forEach(el=>el.addEventListener('change',()=>{page=1;render()}));
document.querySelector('#clear-filters').addEventListener('click',()=>{Object.values(filters).forEach(el=>el.value='');page=1;render()});
pageSize.addEventListener('change',()=>{page=1;render()});
document.querySelector('#prev-page').addEventListener('click',()=>{page=Math.max(1,page-1);render()});
document.querySelector('#next-page').addEventListener('click',()=>{page++;render()});
grid.addEventListener('click',e=>{const button=e.target.closest('[data-reference]');if(button)window.alert('Design reference only. Verified product details and configuration flow will be connected after catalogue ingestion.')});
render();
