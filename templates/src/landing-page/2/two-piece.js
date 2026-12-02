import './style.css';
import './monoblock.css';
import './two-piece.css';
import './forged-navigation.js';

const navDrilldown=document.getElementById('nav-drilldown');
const navButton=document.getElementById('nav-button');
if(navDrilldown&&navButton){navButton.addEventListener('click',()=>{navDrilldown.open=true;});navDrilldown.addEventListener('dismiss',e=>{e.target.open=false;});navDrilldown.addEventListener('update',e=>{e.target.activeIdentifier=e.detail.activeIdentifier;});}

const products=[]; /* Populate only with individually verified official 2-piece models. */
/*
{model:'AL300',brand:'Forgeline',series:'AL',design:'5-Spoke',profile:'Concave',image:'https://www.forgeline.com/cdn/shop/files/AL300-Trans-Smoke-large-114-2-v1.png?v=1781219588&width=900',source:'https://www.forgeline.com/products/al300',verified:true},
{model:'AL301',brand:'Forgeline',series:'AL',design:'Y-Spoke',profile:'To be confirmed',image:'https://www.forgeline.com/cdn/shop/files/AL301-Trans-Red-PB-1024x1024-large-117-1-v1.png?v=1781264249&width=900',source:'https://www.forgeline.com/products/al301',verified:true},
{model:'AL303',brand:'Forgeline',series:'AL',design:'Multi-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:false},
{model:'AL304',brand:'Forgeline',series:'AL',design:'Split-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:false},
{model:'AL305',brand:'Forgeline',series:'AL',design:'Multi-Spoke',profile:'To be confirmed',image:'https://www.forgeline.com/cdn/shop/files/AL305-large-118-3-v1.png?v=1781262856&width=900',source:'https://www.forgeline.com/collections/2-piece-wheels',verified:true},
{model:'AL306',brand:'Forgeline',series:'AL',design:'Y-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:false},
{model:'AL307',brand:'Forgeline',series:'AL',design:'Multi-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:false},
{model:'AL308',brand:'Forgeline',series:'AL',design:'Split-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:false},
{model:'AL309',brand:'Forgeline',series:'AL',design:'Y-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:false},
{model:'AL310',brand:'Forgeline',series:'AL',design:'Multi-Spoke',profile:'To be confirmed',image:'https://www.forgeline.com/cdn/shop/files/al310carbongray-large-3642-v1.webp?v=1781270178&width=900',source:'https://www.forgeline.com/collections/2-piece-wheels',verified:true},
{model:'GF3',brand:'Forgeline',series:'Performance',design:'5-Spoke',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:true},
{model:'GX3',brand:'Forgeline',series:'Performance',design:'Mesh',profile:'Stepped Lip',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:true},
{model:'GZ3',brand:'Forgeline',series:'Performance',design:'Multi-Spoke',profile:'Stepped Lip',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:true},
{model:'WC3',brand:'Forgeline',series:'Performance',design:'Other',profile:'To be confirmed',image:null,source:'https://www.forgeline.com/collections/2-piece-wheels',verified:true},
{model:'SP3S',brand:'Forgeline',series:'Premier',design:'Split-Spoke',profile:'Stepped Lip',image:'https://www.forgeline.com/cdn/shop/files/SP3S-PNG-large-21-1-v1.png?v=1781269532&width=900',source:'https://www.forgeline.com/products/sp3s',verified:true},
{model:'CR3',brand:'Forgeline',series:'Heritage',design:'5-Spoke',profile:'To be confirmed',image:'https://www.forgeline.com/cdn/shop/files/CR3SG-PNG-large-76-1-v1.png?v=1781264283&width=900',source:'https://www.forgeline.com/products/cr3',verified:true},
{model:'MLT3',brand:'Forgeline',series:'Heritage',design:'Multi-Spoke',profile:'Stepped Lip',image:'https://www.forgeline.com/cdn/shop/files/mlt3h5-large-3625-v1.webp?v=1773958214&width=900',source:'https://www.forgeline.com/products/mlt3',verified:true},
{model:'LS3',brand:'Forgeline',series:'Heritage',design:'Mesh',profile:'To be confirmed',image:'https://www.forgeline.com/cdn/shop/files/LS3LARGETINTCLEAR-large-74--v.webp?v=1773958195&width=900',source:'https://www.forgeline.com/products/ls3',verified:true},
{model:'TA3C',brand:'Forgeline',series:'Heritage',design:'Mesh',profile:'Concave',image:'https://www.forgeline.com/cdn/shop/files/ta3csl-large-3624-v1.webp?v=1773958444&width=900',source:'https://www.forgeline.com/products/ta3c',verified:true},
{model:'CH3P',brand:'Forgeline',series:'Premier',design:'To be confirmed',profile:'To be confirmed',image:'https://www.forgeline.com/cdn/shop/files/CH3P-brush-1024x1024-large-86-1-v1_6c59156c-de24-426c-9b6e-09739b1fd1b9.png?v=1781248243&width=900',source:'https://www.forgeline.com/products/ch3p',verified:true}
*/

const filters={design:document.querySelector('#filter-design'),style:document.querySelector('#filter-style'),profile:document.querySelector('#filter-profile'),purpose:document.querySelector('#filter-purpose')};
const pageSize=document.querySelector('#page-size'),grid=document.querySelector('#product-grid');
let page=1;
const icon={design:'grid',style:'configurate',fitment:'tire',purpose:'steering-wheel',size:'adjust'};
const field=(key,label,value)=>'<div class="subcategory-card__fact"><p-icon name="'+icon[key]+'" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">'+label+'</span><span class="subcategory-card__fact-value">'+value+'</span></div></div>';
function card(p){
 const image=p.image?'<img src="'+p.image+'" alt="'+p.brand+' '+p.model+' two-piece forged wheel" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="two-piece-image-pending" hidden>OFFICIAL IMAGE<br>UNAVAILABLE</div>':'<div class="two-piece-image-pending">OFFICIAL IMAGE<br>TO BE ADDED</div>';
 const design=p.design==='To be confirmed'?'Attribute pending':p.design;
 const profile=p.profile==='To be confirmed'?'Attribute pending':p.profile;
 return '<article class="subcategory-card mono-card two-piece-card"><div class="subcategory-card__media">'+image+'</div><div class="subcategory-card__body"><p-heading tag="h3" size="md">'+p.model+'</p-heading><div class="subcategory-card__facts">'+field('design','DESIGN',design)+field('style','SERIES',p.series)+field('fitment','FITMENT','Custom fitment / all vehicles')+field('purpose','BRAND',p.brand)+field('size','SIZE','Fully custom specification')+'<div class="subcategory-card__fact"><p-icon name="configurate" size="sm" color="contrast-medium" aria-hidden="true"></p-icon><div class="subcategory-card__fact-copy"><span class="subcategory-card__fact-label">FINISH</span><span class="subcategory-card__fact-value mono-finish"><i class="mono-swatch" style="background:#171717"></i><i class="mono-swatch" style="background:#9d9d9d"></i><i class="mono-swatch" style="background:#b08a56"></i><i class="mono-swatch" style="background:#d8d8d8"></i><em>Custom</em></span></div></div></div><div class="subcategory-card__actions"><p-button class="subcategory-card__explore" icon="arrow-up-right"><a href="'+p.source+'" target="_blank" rel="noopener">View manufacturer</a></p-button><p-button-pure class="subcategory-card__configure" icon="configurate"><a href="/configure/?category=two-piece&brand='+encodeURIComponent(p.brand)+'&product='+encodeURIComponent(p.model)+'&image='+encodeURIComponent(p.image)+'">Configure</a></p-button-pure><span class="two-piece-status">'+(p.verified?'Manufacturer reference':'Catalogue listing')+'</span></div></div></article>';
}
function render(){
 const items=products.filter(p=>(!filters.design.value||p.design===filters.design.value)&&(!filters.style.value||p.series===filters.style.value)&&(!filters.profile.value||p.profile===filters.profile.value)&&(!filters.purpose.value||p.brand===filters.purpose.value));
 const size=Number(pageSize.value),pages=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,pages);
 grid.innerHTML=items.slice((page-1)*size,page*size).map(card).join('')||'<div class="mono-empty">Official two-piece model references are being verified. No products are published until model identity, construction type and manufacturer source are confirmed.</div>';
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
