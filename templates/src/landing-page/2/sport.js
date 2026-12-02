import './style.css';
import './monoblock.css';
import './sport.css';
import './forged-navigation.js';
const navDrilldown=document.getElementById('nav-drilldown'),navButton=document.getElementById('nav-button');
if(navDrilldown&&navButton){navButton.addEventListener('click',()=>{navDrilldown.open=true});navDrilldown.addEventListener('dismiss',e=>{e.target.open=false});navDrilldown.addEventListener('update',e=>{e.target.activeIdentifier=e.detail.activeIdentifier})}
const products=[
  {
    "model": "DS3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/6943161708_d682363855_o-PNG-large-32-1-v1.png?v=1781251888",
    "source": "https://www.forgeline.com/products/ds3"
  },
  {
    "model": "GA3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/7089233053_09b5c59df2_o-PNG-large-33-1-v1.png?v=1781251902&width=800",
    "source": "https://www.forgeline.com/products/ga3"
  },
  {
    "model": "GA3-6",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/GA3-6-PNG-1024x1024-large-53-1-v1.png?v=1781269819&width=800",
    "source": "https://www.forgeline.com/products/ga3-6"
  },
  {
    "model": "GE3R",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/untitled-large-4696-v1.webp?v=1773959139&width=800",
    "source": "https://www.forgeline.com/products/ge3r"
  },
  {
    "model": "GF3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/GF3graph-large-105-1-v1.png?v=1781264337&width=800",
    "source": "https://www.forgeline.com/products/gf3"
  },
  {
    "model": "GF3 Open Lug",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/GF3-opnlug-1024x1024-large-112-1-v1.png?v=1781253349&width=800",
    "source": "https://www.forgeline.com/products/gf3-open-lug"
  },
  {
    "model": "GW3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Y-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/GW3_Silver-PNG-large-41-1-v1.png?v=1781264348&width=800",
    "source": "https://www.forgeline.com/products/gw3"
  },
  {
    "model": "GX3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Mesh",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/GX3CenterLOCK-large-38--v.webp?v=1773958115&width=800",
    "source": "https://www.forgeline.com/products/gx3"
  },
  {
    "model": "GX3 Open Lug",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Mesh",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/GX3R-Open-Lug-Pearl-Gray-large-113-7-v1.png?v=1781253364",
    "source": "https://www.forgeline.com/products/gx3-open-lug"
  },
  {
    "model": "GZ3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/gz3transmoke-large-3522-v1.png?v=1773958134&width=800",
    "source": "https://www.forgeline.com/products/gz3"
  },
  {
    "model": "SO3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/SO3MatteBl-PNG-large-26-3-v1.png?v=1781219976",
    "source": "https://www.forgeline.com/products/so3"
  },
  {
    "model": "TS3R",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/ts3rhypersilvertransbgsquare1080pxcopy-large-3545-v1.webp?v=1781269510&width=800",
    "source": "https://www.forgeline.com/products/ts3r"
  },
  {
    "model": "WC3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/7089230201_59d6d07355_o-PNG-large-24-3-v1.png?v=1781219969&width=800",
    "source": "https://www.forgeline.com/products/wc3"
  },
  {
    "model": "ZX3",
    "brand": "Forgeline",
    "series": "Performance",
    "construction": "3-Piece",
    "design": "Y-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/ZX3TIT-PNG-large-18-2-v1.png?v=1781219957&width=800",
    "source": "https://www.forgeline.com/products/zx3"
  },
  {
    "model": "HS01C",
    "brand": "Forgeline",
    "series": "Hyper",
    "construction": "Carbon+Forged",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/021.251204hs01persphypersilver1024-large-5687-v1.webp?v=1773959496&width=800",
    "source": "https://www.forgeline.com/products/hs01c"
  },
  {
    "model": "HS02C",
    "brand": "Forgeline",
    "series": "Hyper",
    "construction": "Carbon+Forged",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/hs02c-large-5693-v1.webp?v=1773959515&width=800",
    "source": "https://www.forgeline.com/products/hs02c"
  },
  {
    "model": "HS03C",
    "brand": "Forgeline",
    "series": "Hyper",
    "construction": "Carbon+Forged",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/hs03c-large-5694-v1.webp?v=1773959542",
    "source": "https://www.forgeline.com/products/hs03c"
  },
  {
    "model": "AR1",
    "brand": "Forgeline",
    "series": "Monoblock",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/AR1-PrlGry-1024x1024-large-77-1-v1.png?v=1781266841&width=800",
    "source": "https://www.forgeline.com/products/ar1"
  },
  {
    "model": "CF1",
    "brand": "Forgeline",
    "series": "Monoblock",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/CF1-TRANS-SMOKE-WEB-PNG-large-66-1-v1.png?v=1781269594&width=800",
    "source": "https://www.forgeline.com/products/cf1"
  },
  {
    "model": "VX1",
    "brand": "Forgeline",
    "series": "Monoblock",
    "construction": "Monoblock",
    "design": "Y-Spoke",
    "profile": "To be confirmed",
    "application": "Road / high-performance",
    "image": "https://www.forgeline.com/cdn/shop/files/VX1BrushedFace-PNG-large-88-4-v1.png?v=1781219910&width=800",
    "source": "https://www.forgeline.com/products/vx1"
  }
];
const filters={design:document.querySelector('#filter-design'),style:document.querySelector('#filter-style'),profile:document.querySelector('#filter-profile'),purpose:document.querySelector('#filter-purpose')};
const pageSize=document.querySelector('#page-size'),grid=document.querySelector('#product-grid');let page=1;
const icons={design:'grid',style:'configurate',fitment:'tire',purpose:'steering-wheel',size:'adjust',profile:'tire'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(k,l,v)=>'<div class="subcategory-card__fact"><p-icon name="'+icons[k]+'" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">'+l+'</span><span class="subcategory-card__fact-value">'+esc(v)+'</span></div></div>';
function card(p){const image=p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.brand+' '+p.model)+' forged wheel" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="sport-image-pending" hidden>OFFICIAL IMAGE UNAVAILABLE</div>':'<div class="sport-image-pending">OFFICIAL MODEL IMAGE<br>BEING VERIFIED</div>';return '<article class="subcategory-card mono-card sport-card"><div class="subcategory-card__media">'+image+'</div><div class="subcategory-card__body"><p-heading tag="h3" size="md">'+esc(p.model)+'</p-heading><div class="subcategory-card__facts">'+field('design','DESIGN',p.design)+field('style','SERIES',p.series)+field('fitment','CONSTRUCTION',p.construction)+field('purpose','BRAND',p.brand) +field('size','APPLICATION',p.application)+field('profile','WHEEL PROFILE',p.profile)+'</div><div class="subcategory-card__actions"><p-button class="subcategory-card__explore" icon="arrow-up-right"><a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">View manufacturer</a></p-button><p-button-pure class="subcategory-card__configure" icon="configurate"><a href="/configure/?category=sport&brand='+encodeURIComponent(p.brand)+'&product='+encodeURIComponent(p.model)+'&image='+encodeURIComponent(p.image||'')+'">Configure</a></p-button-pure></div></div></article>'}
function render(){const items=products.filter(p=>(!filters.design.value||p.design===filters.design.value)&&(!filters.style.value||p.series===filters.style.value)&&(!filters.profile.value||p.profile===filters.profile.value)&&(!filters.purpose.value||p.brand===filters.purpose.value));const size=Number(pageSize.value),pages=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,pages);grid.innerHTML=items.slice((page-1)*size,page*size).map(card).join('')||'<div class="mono-empty">No models match the selected filters.</div>';document.querySelector('#result-count').textContent=String(items.length).padStart(2,'0')+' PRODUCTS';document.querySelector('#page-status').textContent='PAGE '+String(page).padStart(2,'0')+' / '+String(pages).padStart(2,'0');document.querySelector('#prev-page').disabled=page===1;document.querySelector('#next-page').disabled=page===pages;const nums=document.querySelector('#page-numbers');nums.innerHTML='';for(let n=1;n<=pages;n++){const b=document.createElement('button');b.type='button';b.textContent=String(n).padStart(2,'0');if(n===page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=n;render()});nums.append(b)}}
Object.values(filters).forEach(el=>el.addEventListener('change',()=>{page=1;render()}));document.querySelector('#clear-filters').addEventListener('click',()=>{Object.values(filters).forEach(el=>el.value='');page=1;render()});pageSize.addEventListener('change',()=>{page=1;render()});document.querySelector('#prev-page').addEventListener('click',()=>{page=Math.max(1,page-1);render()});document.querySelector('#next-page').addEventListener('click',()=>{page++;render()});render();
