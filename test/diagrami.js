// Preverjanje diagramov scenarijev v brskalniku (potrebuje CSS strani): odpri aplikacijo in v konzoli
// zaženi  await import('./test/diagrami.js').then(m=>m.preveri(30))  – vrne seznam težav.
// Za vsako temo nariše topologije s semeni 1…n in izmeri oznake: prekrivanje oznak, oznaka čez ikono
// naprave, oznaka povezave seka črto, oznaka izven slike.
function rng(seed){let x=seed*2654435761%4294967296||1;return()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296}}
// daljica seka pravokotnik (zmanjšan za m)?
function segHit(x1,y1,x2,y2,b,m=1.5){const L=b.x+m,R=b.x+b.w-m,T=b.y+m,B=b.y+b.h-m;if(L>=R||T>=B)return false;
  let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;
  for(const[p,q]of[[-dx,x1-L],[dx,R-x1],[-dy,y1-T],[dy,B-y1]]){if(p===0){if(q<0)return false}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}
  return true}
const hit=(a,b,m=0)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>m&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>m;
const pp=(seed,t27)=>{const p=window.SCEN_P(rng(seed),true);p.t27=t27;return p};
// t27 = izseki topologije SloSkills 2027 (data-2027.js)
export function preveri(n=30,ids,t27=false){
  const host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0;width:900px;visibility:hidden';document.body.appendChild(host);
  const out=[];
  for(const sc of ids?ids.map(window.SCEN_ID):window.SCENS)for(let seed=1;seed<=n;seed++){
    const T=window.SCEN_GEN(sc,pp(seed,t27)).topo;
    host.innerHTML=window.scenSVG(T);const svg=host.querySelector('svg');svg.style.maxHeight='none';svg.style.width='900px';
    const sr=svg.getBoundingClientRect(),k=T.w/sr.width;
    const box=e=>{const r=e.getBoundingClientRect();return{x:(r.left-sr.left)*k,y:(r.top-sr.top)*k,w:r.width*k,h:r.height*k}};
    // g = naprava, ki ji vrstica pripada (vrstice iste naprave so po zasnovi tesno ena pod drugo)
    const texts=[...svg.querySelectorAll('text')].map(e=>({...box(e.matches('.ast')?e.previousElementSibling:e),t:e.textContent,c:e.getAttribute('class'),g:e.closest('.sdev')})).filter(b=>b.w>0);
    const icons=[...svg.querySelectorAll('.sdev')].map(g=>{const bs=[...g.children].filter(c=>c.tagName!=='text'&&!c.matches('.asp')).map(box);
      const x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y));return{x,y,w:Math.max(...bs.map(b=>b.x+b.w))-x,h:Math.max(...bs.map(b=>b.y+b.h))-y}});
    const lines=[...svg.querySelectorAll('line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2')}));
    // oznaka vmesnika mora biti bližje svoji povezavi kot kateri koli drugi (sicer se ne vidi, čigava je)
    const N=Object.fromEntries(T.nodes.map(n=>[n.id,n])),raz=(b,L)=>{const A=N[L.a],B=N[L.b];let m=1e9;for(let i=0;i<=80;i++){const x=A.x+(B.x-A.x)*i/80,y=A.y+(B.y-A.y)*i/80;m=Math.min(m,Math.hypot(Math.max(b.x-x,0,x-b.x-b.w),Math.max(b.y-y,0,y-b.y-b.h)))}return m};
    svg.querySelectorAll('text.el[data-l]').forEach(e=>{const b=box(e),q=+e.dataset.l,s=raz(b,T.links[q]);T.links.forEach((L,i)=>{if(i!==q&&raz(b,L)<=s)out.push(`${sc.id}${t27?'@2027':''} #${seed}: »${e.textContent}« je bližje povezavi ${L.a}–${L.b}`)})});
    const pre=`${sc.id}${t27?'@2027':''} #${seed}`;
    texts.forEach((a,i)=>{
      if(a.x<1||a.y<1||a.x+a.w>T.w-1||a.y+a.h>T.h-1)out.push(`${pre}: izven slike »${a.t}«`);
      texts.slice(i+1).forEach(b=>{if(hit(a,b,a.g&&a.g===b.g?4:1))out.push(`${pre}: »${a.t}« ↔ »${b.t}«`)});
      icons.forEach(ic=>{if(hit(a,ic,2))out.push(`${pre}: »${a.t}« čez ikono`)})
      // oznake povezav (vmesnik, omrežje) in značke AS ne smejo sekati nobene črte
      if(/^(el|ml|ast)$/.test(a.c))lines.forEach(l=>{if(segHit(l.x1,l.y1,l.x2,l.y2,a))out.push(`${pre}: »${a.t}« seka črto`)});
    });
  }
  host.remove();return out;
}
// spleti več tem (data-mix.js): vsi pari, naključni večji izbori in vse teme; del i od k, da dolga zanka ne zamrzne strani
export function spleti(n=2,i=0,k=1,t27=false){
  const S=window.SCENS.map(s=>s.id),L=[],r=rng(7);r();S.forEach((a,x)=>S.slice(x+1).forEach(b=>L.push(a+'+'+b)));
  for(let x=0;x<120;x++){const m=3+Math.floor(r()*(x<70?2:10)),I=S.slice();while(I.length>m)I.splice(Math.floor(r()*I.length),1);L.push(I.join('+'))}
  window.SCEN_PODR.forEach(p=>L.push(p[3].join('+')));L.push(S.join('+'));return preveri(n,L.filter((_,x)=>x%k===i),t27)}
// pokaži diagrame čez celo stran (za ogled): pokazi('gre',[1,2,3]); zapri s pokazi()
export function pokazi(id,seeds=[1],t27=false){
  let g=document.getElementById('gal');if(!id){g&&g.remove();return}
  if(!g){g=document.createElement('div');g.id='gal';g.style.cssText='position:fixed;inset:0;z-index:99;background:var(--bg);overflow:auto;display:grid;gap:6px;padding:6px';document.body.appendChild(g)}
  g.style.gridTemplateColumns=`repeat(${seeds.length},1fr)`;
  const sc=window.SCEN_ID(id);g.innerHTML=seeds.map(s=>`<div>${window.scenSVG(window.SCEN_GEN(sc,pp(s,t27)).topo)}</div>`).join('');
  g.querySelectorAll('svg').forEach(s=>{s.style.maxHeight='calc(100vh - 20px)';s.style.margin='0'});
}
