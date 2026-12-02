import './style.css';
import './forged-navigation.js';
import './manufacturing-process.css';
import { manufacturingSteps, processFaq } from './manufacturing-process-data.js';

const track=document.querySelector('#mp-timeline');
const overview=document.querySelector('#mp-overview');
const progress=document.querySelector('#mp-progress-fill');
const progressBar=document.querySelector('.mp-progress');
const stepCount=document.querySelector('#mp-step-count');
let active=0;
const viewedAt=new Map();
const emit=(name,detail={})=>{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:name,...detail});};

function render(){
  track.innerHTML=manufacturingSteps.map((s,i)=>`<article class="mp-step-card" data-step="${i}" id="step-${s.id}" aria-label="Step ${s.no}: ${s.title}">
    <div class="mp-step-card__top"><span>${s.no}</span><span>PROCESS / 09</span></div>
    <div class="mp-step-card__media"><img src="${s.media.src}" alt="${s.media.alt}" loading="lazy" decoding="async" onerror="this.parentElement.classList.add('is-pending');this.remove()"><span class="mp-step-card__media-label">VULCANUS / ${s.no}</span></div>
    <div class="mp-step-card__body"><h3>${s.title}</h3><p>${s.desc}</p><span class="mp-tag">${s.paramTag}</span><span class="mp-tag mp-tag--qc">${s.qcTag}</span></div>
  </article>`).join('');
  overview.innerHTML=manufacturingSteps.map((s,i)=>`<a href="#step-${s.id}" data-overview-step="${i}" class="mp-overview__item"><span>${String(i+1).padStart(2,'0')}</span><b>${['◉','♨','▤','◌','♧','⌘','✧','◍','◎'][i]}</b><small>${s.title}</small></a>`).join('');
  processFaq.forEach((item,i)=>{});
  document.querySelector('#mp-faq').innerHTML=processFaq.map((f,i)=>`<details><summary><span>0${i+1}</span>${f[0]}<b aria-hidden="true">＋</b></summary><p>${f[1]}</p></details>`).join('');
}
function setActive(i){
  active=Math.max(0,Math.min(manufacturingSteps.length-1,i));
  const cards=[...track.children];
  cards.forEach((card,index)=>{card.classList.toggle('is-active',index===active);card.classList.toggle('is-dimmed',index!==active);});
  [...overview.children].forEach((el,index)=>{el.classList.toggle('is-active',index===active);if(index===active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
  progress.style.width=((active+1)/manufacturingSteps.length*100)+'%';
  progressBar.setAttribute('aria-valuenow',String(active+1));
  stepCount.textContent=manufacturingSteps[active].no+' / 09';
  if(!viewedAt.has(active)){viewedAt.set(active,performance.now());emit('manufacturing_step_view',{step:active+1,title:manufacturingSteps[active].title});}
}
function goTo(i){const card=track.children[i];if(!card)return;card.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest',inline:'start'});setActive(i);}
render();
setActive(0);
overview.addEventListener('click',e=>{const a=e.target.closest('[data-overview-step]');if(a){e.preventDefault();goTo(Number(a.dataset.overviewStep));}});
document.querySelector('#mp-prev').addEventListener('click',()=>goTo(active-1));
document.querySelector('#mp-next').addEventListener('click',()=>goTo(active+1));
track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();goTo(active+1);}if(e.key==='ArrowLeft'){e.preventDefault();goTo(active-1);}});
let scrollTimer;
track.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{const center=track.getBoundingClientRect().left+track.clientWidth/2;let nearest=0,dist=Infinity;[...track.children].forEach((c,i)=>{const r=c.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-center);if(d<dist){dist=d;nearest=i;}});if(nearest!==active){const previous=active;const elapsed=Math.round(performance.now()-(viewedAt.get(previous)||performance.now()));emit('manufacturing_step_dwell',{step:previous+1,duration_ms:elapsed});setActive(nearest);}},90);},{passive:true});
document.querySelector('#mp-inquiry-form').addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,status=document.querySelector('#mp-form-status'),button=form.querySelector('button[type=submit]');const data=Object.fromEntries(new FormData(form).entries());
 if(data.website){status.textContent='Thank you. Your enquiry has been received.';return;}
 if(!form.reportValidity())return;
 button.disabled=true;button.textContent='Sending…';status.textContent='';
 try{const response=await fetch('/api/inquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw new Error(result.error||'Unable to submit your enquiry.');form.reset();status.textContent='Thank you. Your enquiry has been received. Our team will respond within 24 hours on business days.';emit('manufacturing_inquiry_success',{source_page:data.source_page});}
 catch(error){status.textContent=error.message||'Submission failed. Please email contact@vulcanus.com.';emit('manufacturing_inquiry_failure',{source_page:data.source_page});}
 finally{button.disabled=false;button.innerHTML='Send Enquiry <span aria-hidden="true">↗</span>';}
});
document.querySelectorAll('[data-cta]').forEach(el=>el.addEventListener('click',()=>emit('manufacturing_cta_click',{position:el.dataset.cta})));
