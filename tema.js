// Svetla/temna tema. Naloži se v glavi, da izbrana tema velja že pred prvim izrisom. Brez izbire stran sledi sistemu.
{
const KEY='sloskills-tema',root=document.documentElement; // ne ssk-*: nastavitev naprave, se ne izvozi in ne sinhronizira
const sys=window.matchMedia('(prefers-color-scheme: dark)');
const saved=()=>{try{const v=localStorage.getItem(KEY);return v==='dark'||v==='light'?v:null}catch(e){return null}};
const current=()=>root.dataset.theme||(sys.matches?'dark':'light');
const apply=t=>{if(t)root.dataset.theme=t;else delete root.dataset.theme;label()};
const label=()=>{const b=document.getElementById('tema');if(!b)return;
  const t=current(),s=t==='dark'?'Svetli način':'Temni način';b.dataset.t=t;b.title=s;b.setAttribute('aria-label',s)};
apply(saved());
// brez prehodov med preklopom: Chrome sicer obdrži staro ozadje elementov s transition (light-dark), besedilo pa se obrne
const flip=fn=>{root.classList.add('preklop');fn();document.querySelectorAll('.tabs *').forEach(e=>getComputedStyle(e).backgroundColor);root.classList.remove('preklop')};
sys.addEventListener('change',()=>flip(label));
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)flip(()=>apply(saved()))});
document.addEventListener('DOMContentLoaded',()=>{label();
  document.getElementById('tema').onclick=()=>{const t=current()==='dark'?'light':'dark';try{localStorage.setItem(KEY,t)}catch(e){}
    flip(()=>apply(t))}});
}
