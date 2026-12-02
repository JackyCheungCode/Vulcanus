import { configureHref } from './configure-link.js';
import './style.css';
import './monoblock.css';
import './forged-navigation.js';

const navDrilldown=document.getElementById('nav-drilldown');
const navButton=document.getElementById('nav-button');
if(navDrilldown&&navButton){
  navButton.addEventListener('click',()=>{navDrilldown.open=true;});
  navDrilldown.addEventListener('dismiss',e=>{e.target.open=false;});
  navDrilldown.addEventListener('update',e=>{e.target.activeIdentifier=e.detail.activeIdentifier;});
}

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
// Presentation-only records: identities and taxonomy remain placeholders pending verified catalogue ingestion.
const demoProducts=[
{design:'Y-Spoke',style:'Performance',profile:'Concave',purpose:'Street',image:0},
{design:'Multi-Spoke',style:'Luxury',profile:'Deep Concave',purpose:'Sport',image:7},
{design:'Mesh',style:'Classic',profile:'Standard Face',purpose:'Street',image:8},
{design:'Split-Spoke',style:'Motorsport',profile:'Concave',purpose:'Track',image:10},
{design:'5-Spoke',style:'Performance',profile:'Deep Concave',purpose:'Sport',image:4},
{design:'Directional',style:'Modern',profile:'Flat Face',purpose:'Motorsport',image:5},
{design:'Y-Spoke',style:'Motorsport',profile:'Deep Concave',purpose:'Track',image:6},
{design:'Split-Spoke',style:'Luxury',profile:'Deep Dish',purpose:'Street',image:2},
{design:'Multi-Spoke',style:'Modern',profile:'Concave',purpose:'Sport',image:1},
{design:'Mesh',style:'Performance',profile:'Flat Face',purpose:'Track',image:9},
{design:'5-Spoke',style:'Classic',profile:'Standard Face',purpose:'Street',image:3}
];
const filters={design:document.querySelector('#filter-design'),style:document.querySelector('#filter-style'),profile:document.querySelector('#filter-profile'),purpose:document.querySelector('#filter-purpose')};
const pageSize=document.querySelector('#page-size');
const grid=document.querySelector('#product-grid');
let page=1;
const icon={design:'grid',style:'configurate',fitment:'tire',purpose:'steering-wheel',size:'adjust',finish:'paint-brush'};
const field=(key,label,value)=>'<div class="subcategory-card__fact"><p-icon name="'+icon[key]+'" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">'+label+'</span><span class="subcategory-card__fact-value">'+value+'</span></div></div>';
const card=(p,index)=>'<article class="subcategory-card mono-card"><div class="subcategory-card__media"><img src="'+wheelImages[p.image]+'" alt="Forged wheel design reference '+String(index+1).padStart(2,'0')+'" loading="lazy" decoding="async"></div><div class="subcategory-card__body"><p-heading tag="h3" size="md">DESIGN REFERENCE '+String(index+1).padStart(2,'0')+'</p-heading><div class="subcategory-card__facts">'+field('design','DESIGN',p.design)+field('style','STYLE',p.style)+field('fitment','FITMENT','Custom fitment / all vehicles')+field('purpose','PURPOSE',p.purpose)+field('size','SIZE','Fully custom specification')+'<div class="subcategory-card__fact"><p-icon name="configurate" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">FINISH</span><span class="subcategory-card__fact-value mono-finish"><i class="mono-swatch" style="background:#171717"></i><i class="mono-swatch" style="background:#9d9d9d"></i><i class="mono-swatch" style="background:#b08a56"></i><i class="mono-swatch" style="background:#d8d8d8"></i><em>Custom</em></span></div></div></div><div class="subcategory-card__actions"><p-button class="subcategory-card__explore" icon="arrow-up-right"><a href="mailto:contact@vulcanus.com?subject=Monoblock%20Design%20Reference%20'+String(index+1).padStart(2,'0')+'">Explore</a></p-button><p-button-pure class="subcategory-card__configure" icon="configurate"><a href="'+configureHref({brand:'Vulcanus',model:'Design Reference '+String(index+1).padStart(2,'0'),image:wheelImages[p.image],design:p.design,series:p.style,profile:p.profile,application:p.purpose},'monoblock')+'">Configure</a></p-button-pure></div></div></article>';
function render(){
 const items=demoProducts.filter(p=>Object.entries(filters).every(([key,el])=>!el.value||p[key]===el.value));
 const size=Number(pageSize.value),pages=Math.max(1,Math.ceil(items.length/size)),start=(page-1)*size;
 page=Math.min(page,pages);
 const visible=items.slice((page-1)*size,page*size);
 grid.innerHTML=visible.length?visible.map((p,i)=>card(p,(page-1)*size+i)).join(''):'<div class="mono-empty">No designs match the selected filters. Adjust your selection and try again.</div>';
 document.querySelector('#result-count').textContent=String(items.length).padStart(2,'0')+' DESIGNS';
 document.querySelector('#page-status').textContent='PAGE '+String(page).padStart(2,'0')+' / '+String(pages).padStart(2,'0');
 document.querySelector('#prev-page').disabled=page===1;
 document.querySelector('#next-page').disabled=page===pages;
 const nums=document.querySelector('#page-numbers');nums.innerHTML='';
 for(let n=1;n<=pages;n++){const b=document.createElement('button');b.type='button';b.textContent=String(n).padStart(2,'0');if(n===page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=n;render()});nums.append(b);}
}
Object.values(filters).forEach(el=>el.addEventListener('change',()=>{page=1;render();}));
document.querySelector('#clear-filters').addEventListener('click',()=>{Object.values(filters).forEach(el=>el.value='');page=1;render();});
pageSize.addEventListener('change',()=>{page=1;render();});
document.querySelector('#prev-page').addEventListener('click',()=>{page=Math.max(1,page-1);render();});
document.querySelector('#next-page').addEventListener('click',()=>{page++;render();});
render();
