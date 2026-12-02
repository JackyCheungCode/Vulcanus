import './style.css';
import './monoblock.css';
import { designProducts } from './design-products.js';
import './forged-navigation.js';

const navDrilldown=document.getElementById('nav-drilldown');
const navButton=document.getElementById('nav-button');
if(navDrilldown&&navButton){navButton.addEventListener('click',()=>{navDrilldown.open=true;});navDrilldown.addEventListener('dismiss',e=>{e.target.open=false;});navDrilldown.addEventListener('update',e=>{e.target.activeIdentifier=e.detail.activeIdentifier;});}

const pageCategory=document.body.dataset.designCategory||'';
const filters={design:document.querySelector('#filter-design'),style:document.querySelector('#filter-style'),profile:document.querySelector('#filter-profile'),purpose:document.querySelector('#filter-purpose')};
const pageSize=document.querySelector('#page-size'),grid=document.querySelector('#product-grid');
if(!pageSize||!grid||Object.values(filters).some(el=>!el)) throw new Error('Design catalogue template controls are incomplete.');
let page=1;
const icon={design:'grid',style:'configurate',fitment:'tire',purpose:'steering-wheel',size:'adjust',finish:'paint-brush'};
const field=(key,label,value)=>'<div class="subcategory-card__fact"><p-icon name="'+icon[key]+'" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">'+label+'</span><span class="subcategory-card__fact-value">'+value+'</span></div></div>';
const card=(p,index)=>'<article class="subcategory-card mono-card"><div class="subcategory-card__media"><img src="'+p.image+'" alt="'+p.brand+' '+p.model+' forged wheel" loading="lazy" decoding="async"></div><div class="subcategory-card__body"><p-heading tag="h3" size="md">'+p.brand+' '+p.model+'</p-heading><div class="subcategory-card__facts">'+field('design','DESIGN',p.design.join(' / '))+field('style','STYLE',p.style)+field('fitment','FITMENT','Custom fitment / all vehicles')+field('purpose','PURPOSE',p.purpose)+field('size','SIZE',p.sizes||'Fully custom specification')+'<div class="subcategory-card__fact"><p-icon name="configurate" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">FINISH</span><span class="subcategory-card__fact-value mono-finish"><i class="mono-swatch" style="background:#171717"></i><i class="mono-swatch" style="background:#9d9d9d"></i><i class="mono-swatch" style="background:#b08a56"></i><i class="mono-swatch" style="background:#d8d8d8"></i><em>Custom</em></span></div></div></div><div class="subcategory-card__actions"><p-button class="subcategory-card__explore" icon="arrow-up-right"><a href="'+p.source+'" target="_blank" rel="noopener noreferrer">Explore</a></p-button><p-button-pure class="subcategory-card__configure" icon="configurate"><a href="/configure/?category=design&brand='+encodeURIComponent(p.brand)+'&product='+encodeURIComponent(p.model)+'&image='+encodeURIComponent(p.image)+'">Configure</a></p-button-pure></div></div></article>';
function render(){
 const items=designProducts.filter(p=>(!pageCategory||p.design.includes(pageCategory))&&Object.entries(filters).every(([key,el])=>!el.value||(key==='design'?p.design.includes(el.value):p[key]===el.value)));
 const size=Number(pageSize.value),pages=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,pages);
 const visible=items.slice((page-1)*size,page*size);
 grid.innerHTML=visible.length?visible.map((p,i)=>card(p,(page-1)*size+i)).join(''):'<div class="mono-empty">No verified products are currently available in this category. Catalogue verification is continuing.</div>';
 document.querySelector('#result-count').textContent=String(items.length).padStart(2,'0')+' DESIGNS';
 document.querySelector('#page-status').textContent='PAGE '+String(page).padStart(2,'0')+' / '+String(pages).padStart(2,'0');
 document.querySelector('#prev-page').disabled=page===1;document.querySelector('#next-page').disabled=page===pages;
 const nums=document.querySelector('#page-numbers');nums.innerHTML='';
 for(let n=1;n<=pages;n++){const b=document.createElement('button');b.type='button';b.textContent=String(n).padStart(2,'0');if(n===page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=n;render()});nums.append(b);}
}
Object.values(filters).forEach(el=>el.addEventListener('change',()=>{page=1;render()}));
document.querySelector('#clear-filters').addEventListener('click',()=>{Object.values(filters).forEach(el=>el.value='');page=1;render()});
pageSize.addEventListener('change',()=>{page=1;render()});
document.querySelector('#prev-page').addEventListener('click',()=>{page=Math.max(1,page-1);render()});
document.querySelector('#next-page').addEventListener('click',()=>{page++;render()});
render();
