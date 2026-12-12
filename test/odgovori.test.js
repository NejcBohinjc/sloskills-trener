// Testi brez knjižnic: node test/odgovori.test.js
// Za vsak korak vsake vaje preveri, da:
//  1) je vsak podan odgovor sprejet kot pravilen (state 'done' ob Enter),
//  2) noben začetek pravilnega odgovora med tipkanjem ni obarvan rdeče (state != 'bad').
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');

// podatki vaj (nastavijo window.TRACKS)
const ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-cisco.js','data-win.js','data-linux.js'])vm.runInContext(read(f),ctx,{filename:f});

// iz app.js vzamemo samo logiko ujemanja (brez DOM-a) in vaje naslovov
const app=read('app.js');
const cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
const logic=cut('/* ---------- normalizacija Cisco','/* ---------- trener');
const addr=cut('const ADDR=','\nfunction icon(');
vm.runInContext(logic+'\n'+addr+'\nthis.API={compile,evaluate,ADDR};',ctx,{filename:'app.js (izsek)'});
const {compile,evaluate,ADDR}=ctx.API;

const labs=[];
ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>labs.push({l,mode:l.mode||t.mode})));
labs.push({l:ADDR,mode:ADDR.mode});

let steps=0,checks=0;const fails=[];
for(const {l,mode:labMode} of labs){
  l.steps.forEach((step,si)=>{
    steps++;
    const mode=step[4]||labMode;
    const answers=Array.isArray(step[2])?step[2]:[step[2]];
    const C=compile(step,mode,step[0]);
    const where=`${l.id} #${si+1} [${mode}]`;
    for(const ans of answers){
      checks++;
      const r=evaluate(ans,C,true);
      if(r.state!=='done')fails.push(`${where} odgovor ni sprejet (${r.state}): ${ans}`);
      for(let n=1;n<=ans.length;n++){
        checks++;
        const pre=ans.slice(0,n),p=evaluate(pre,C,false);
        if(p.state==='bad'){fails.push(`${where} rdeče med tipkanjem pri »${pre}« (odgovor: ${ans})`);break}
      }
    }
  });
}

console.log(`${labs.length} vaj, ${steps} korakov, ${checks} preverjanj`);
if(fails.length){console.log(`\n${fails.length} napak:`);fails.forEach(f=>console.log('  ✗ '+f));process.exit(1)}
console.log('✓ vsi testi uspešni');
