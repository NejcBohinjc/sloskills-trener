// Test štoparice (čisti del v app.js): merjenje, samodejna ustavitev, izpit, rekordi, združevanje naprav. Zagon: node test/ura.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),D={},ctx={window:{},console,store:{get:(k,d)=>k in D?JSON.parse(D[k]):d,set:(k,v)=>{D[k]=JSON.stringify(v)}}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx);
const app=read('app.js'),i=app.indexOf('/* ---------- normalizacija Cisco'),j=app.indexOf('/* ---------- trener',i);
vm.runInContext(app.slice(i,j)+'\nthis.API={uraNova,uraKorak,uraVse,uraF,casSteje,casShrani,casIzid,mergeData};',ctx);
const A=ctx.API,fails=[];let checks=0;const eq=(n,a,b)=>{checks++;if(JSON.stringify(a)!==JSON.stringify(b))fails.push(`${n}: dobil ${JSON.stringify(a)}, pričakoval ${JSON.stringify(b)}`)};
const T0=1e12,teci=(u,od,s)=>{for(let k=1;k<=s*2;k++)A.uraKorak(u,od+k*500);return od+s*1000},zac=(u,k,z)=>{A.uraKorak(u,z);u.del=k;u.tece=true;u.prej=u.akt=z};
{const u=A.uraNova(120000);zac(u,0,T0);let z=teci(u,T0,30);eq('30 s',u.D[0],30000);z=teci(u,z,300);eq('brez dejanja se ustavi po 2 min',u.D[0],120000);
 A.uraKorak(u,z);u.akt=z;z=teci(u,z,10);eq('po dejanju teče naprej',u.D[0],130000);u.tece=false;z=teci(u,z,50);eq('ustavljena',u.D[0],130000);
 zac(u,1,z);teci(u,z,5);eq('drugi del',[u.D[0],u.D[1]],[130000,5000]);eq('skupaj',A.uraVse(u),135000)}
{const u=A.uraNova(Infinity);zac(u,'R1',T0);const z=teci(u,T0,600);eq('izpit teče tudi brez dejanja',u.D.R1,600000);A.uraKorak(u,z+8*3600e3);eq('spanje računalnika ne šteje',u.D.R1,600000);A.uraKorak(u,z+8*3600e3+60000);eq('zavihek v ozadju (na minuto) šteje',u.D.R1,660000)}
eq('nadaljevanje shranjenega',A.uraVse(A.uraNova(1,{a:5,b:7})),12);
eq('zapis',[0,9.9,75,3725].map(A.uraF),['0:00','0:09','1:15','1:02:05']);
const g={c:'g',z:''},o={c:'o',z:'napačnih poskusov: 2'},p={c:'o',z:'napačnih poskusov: 1, s pomočjo'},r={c:'r',z:'prikazana rešitev'},s={c:'s',z:'preskočeno'};
eq('šteje',[[g,g],[g,o],[g,p],[g,r],[g,s],[],null].map(A.casSteje),[true,true,false,false,false,false,false]);
eq('prvi čas',A.casShrani('k:x',40,[g]),{x:40,p:0,rek:false});eq('počasneje',A.casIzid(A.casShrani('k:x',50,[g])),'0:50 · rekord 0:40');eq('s pomočjo ni rekord',A.casShrani('k:x',10,[p]).rek,false);
eq('rekord',A.casIzid(A.casShrani('k:x',30,[o])),'0:30 · nov rekord (prej 0:40)');eq('shranjeno',JSON.parse(D.casi),{'k:x':30});
eq('združi napravi',JSON.parse(A.mergeData({'ssk-casi':'{"a":10,"b":5}'},{'ssk-casi':'{"a":8,"c":3}'})['ssk-casi']),{a:8,c:3,b:5});
if(fails.length){console.log(`✗ štoparica: ${fails.length} od ${checks}:\n`+fails.join('\n'));process.exit(1)}console.log(`✓ štoparica: ${checks} preverb`);
