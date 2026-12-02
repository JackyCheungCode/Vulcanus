import './style.css';
import './monoblock.css';
import './motorsport.css';
import './forged-navigation.js';
const navDrilldown=document.getElementById('nav-drilldown'),navButton=document.getElementById('nav-button');
if(navDrilldown&&navButton){navButton.addEventListener('click',()=>{navDrilldown.open=true});navDrilldown.addEventListener('dismiss',e=>{e.target.open=false});navDrilldown.addEventListener('update',e=>{e.target.activeIdentifier=e.detail.activeIdentifier})}
const products=[
  {
    "model": "GA3R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/6946100984_21851444cf_o-PNG-large-31-1-v1.png?v=1781269759&width=800",
    "source": "https://www.forgeline.com/products/ga3r"
  },
  {
    "model": "GA3R Cup",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/GA3R-Cup-Pylon-Orange-large-30-1-v1.png?v=1781244687&width=800",
    "source": "https://www.forgeline.com/products/ga3r-cup"
  },
  {
    "model": "GA3R Open Lug",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Split-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/ga3ropenhamiltonblackpearl-large-3523-v1_949252c1-62a8-4314-b212-5fedd7e800be.png?v=1781244940&width=800",
    "source": "https://www.forgeline.com/products/ga3r-open-lug"
  },
  {
    "model": "GA3R-6",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "6-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/7092173553_307f6db3e5_o-PNG-large-39-1-v1.png?v=1781245018&width=800",
    "source": "https://www.forgeline.com/products/ga3r-6"
  },
  {
    "model": "GE1R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "8-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/ge1rsatinpolygold-large-1345-v1.png?v=1781243940&width=800",
    "source": "https://www.forgeline.com/products/ge1r"
  },
  {
    "model": "GE1R 5-Lug",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "8-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/ge1r5lughamptongold-large-2493-v1.png?v=1781243949&width=800",
    "source": "https://www.forgeline.com/products/ge1r-5-lug"
  },
  {
    "model": "GE3R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/untitled-large-4696-v1.webp?v=1773959139&width=800",
    "source": "https://www.forgeline.com/products/ge3r"
  },
  {
    "model": "GS1-6",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/GS1R-6-Graphite-1024x1024-large-129-1-v1.png?v=1781240901&width=800",
    "source": "https://www.forgeline.com/products/gs1-6"
  },
  {
    "model": "GS1R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/GS1r-Slvr-large-68-1-v1.png?v=1781238360&width=800",
    "source": "https://www.forgeline.com/products/gs1r"
  },
  {
    "model": "GS1R-6",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/gs1r6skinnymediumimage365x365-large-2591-v1_13b8f59e-c20e-453b-8725-f27b71d2b91f.png?v=1781240277&width=800",
    "source": "https://www.forgeline.com/products/gs1r-6"
  },
  {
    "model": "GS1R-CL",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/copy_GS1R-997-Cup-Car-Rear-medium_image-365x365.png?v=1774310226&width=800",
    "source": "https://www.forgeline.com/products/gs1r-cl"
  },
  {
    "model": "GTD1",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/GTD1-Graphite-Web-PNG-large-70-1-v1.png?v=1781240918&width=800",
    "source": "https://www.forgeline.com/products/gtd1.html"
  },
  {
    "model": "GTD1 5-Lug Open",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/GTD5TIntGold-large-98--v.webp?v=1781269687&width=800",
    "source": "https://www.forgeline.com/products/gtd1-5-lug-open"
  },
  {
    "model": "GTD1-Viper",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/GTD1-6-Hampton-Gold-large-90-1-v1_481b0d17-0d96-4dcb-8a86-719b2b453ae7.png?v=1781266919&width=800",
    "source": "https://www.forgeline.com/products/gtd1-viper"
  },
  {
    "model": "GW3R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/6946108250_7d8458f499_o-PNG-large-43-2-v1.png?v=1781245026&width=800",
    "source": "https://www.forgeline.com/products/gw3r"
  },
  {
    "model": "GZ3R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/6946113150_e4f02e35f0_o-PNG-large-46-1-v1.png?v=1781245039&width=800",
    "source": "https://www.forgeline.com/products/gz3r"
  },
  {
    "model": "NW105",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/221205fgln25monoblockpersppearlgray1024noshad-large-2457-v2.png?v=1773958240&width=800",
    "source": "https://www.forgeline.com/products/nw105"
  },
  {
    "model": "SS1R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/ss1rsilverrender-large-1328-v1.png?v=1778790579&width=800",
    "source": "https://www.forgeline.com/products/ss1r"
  },
  {
    "model": "SS1R 5-Lug",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "Monoblock",
    "design": "5-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/SS1RTRNS-large-290--v_cd512113-9ae5-42b3-96cf-24a7e7d87954.webp?v=1778878214&width=800",
    "source": "https://www.forgeline.com/products/ss1r-5-lug"
  },
  {
    "model": "TA3R",
    "brand": "Forgeline",
    "series": "Motorsport",
    "construction": "3-Piece",
    "design": "Multi-Spoke",
    "profile": "To be confirmed",
    "application": "Competition / track",
    "image": "https://www.forgeline.com/cdn/shop/files/ta3rhypersilver-large-2296-v1.png?v=1781219868&width=800",
    "source": "https://www.forgeline.com/products/ta3r"
  }
];
const filters={design:document.querySelector('#filter-design'),style:document.querySelector('#filter-style'),profile:document.querySelector('#filter-profile'),purpose:document.querySelector('#filter-purpose')};
const pageSize=document.querySelector('#page-size'),grid=document.querySelector('#product-grid');let page=1;
const icons={design:'grid',style:'configurate',fitment:'tire',purpose:'steering-wheel',size:'adjust',profile:'tire'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(k,l,v)=>'<div class="subcategory-card__fact"><p-icon name="'+icons[k]+'" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">'+l+'</span><span class="subcategory-card__fact-value">'+esc(v)+'</span></div></div>';
function card(p){const image=p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.brand+' '+p.model)+' forged wheel" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="motorsport-image-pending" hidden>OFFICIAL IMAGE UNAVAILABLE</div>':'<div class="motorsport-image-pending">OFFICIAL MODEL IMAGE<br>BEING VERIFIED</div>';return '<article class="subcategory-card mono-card motorsport-card"><div class="subcategory-card__media">'+image+'</div><div class="subcategory-card__body"><p-heading tag="h3" size="md">'+esc(p.model)+'</p-heading><div class="subcategory-card__facts">'+field('design','DESIGN',p.design)+field('style','SERIES',p.series)+field('fitment','CONSTRUCTION',p.construction)+field('purpose','BRAND',p.brand) +field('size','APPLICATION',p.application)+field('profile','WHEEL PROFILE',p.profile)+'</div><div class="subcategory-card__actions"><p-button class="subcategory-card__explore" icon="arrow-up-right"><a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">View manufacturer</a></p-button><p-button-pure class="subcategory-card__configure" icon="configurate"><a href="/configure/?category=motorsport&brand='+encodeURIComponent(p.brand)+'&product='+encodeURIComponent(p.model)+'&image='+encodeURIComponent(p.image||'')+'">Configure</a></p-button-pure></div></div></article>'}
function render(){const items=products.filter(p=>(!filters.design.value||p.design===filters.design.value)&&(!filters.style.value||p.series===filters.style.value)&&(!filters.profile.value||p.profile===filters.profile.value)&&(!filters.purpose.value||p.brand===filters.purpose.value));const size=Number(pageSize.value),pages=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,pages);grid.innerHTML=items.slice((page-1)*size,page*size).map(card).join('')||'<div class="mono-empty">No models match the selected filters.</div>';document.querySelector('#result-count').textContent=String(items.length).padStart(2,'0')+' PRODUCTS';document.querySelector('#page-status').textContent='PAGE '+String(page).padStart(2,'0')+' / '+String(pages).padStart(2,'0');document.querySelector('#prev-page').disabled=page===1;document.querySelector('#next-page').disabled=page===pages;const nums=document.querySelector('#page-numbers');nums.innerHTML='';for(let n=1;n<=pages;n++){const b=document.createElement('button');b.type='button';b.textContent=String(n).padStart(2,'0');if(n===page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=n;render()});nums.append(b)}}
Object.values(filters).forEach(el=>el.addEventListener('change',()=>{page=1;render()}));document.querySelector('#clear-filters').addEventListener('click',()=>{Object.values(filters).forEach(el=>el.value='');page=1;render()});pageSize.addEventListener('change',()=>{page=1;render()});document.querySelector('#prev-page').addEventListener('click',()=>{page=Math.max(1,page-1);render()});document.querySelector('#next-page').addEventListener('click',()=>{page++;render()});render();
