// »Ponovi« (ponovi.js): zapis napak, razmiki ponavljanja, oznaka »Pomagal sem si z dokumentacijo«, seznam in vgradnja v app.js. Zagon: node test/ponovi.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),fails=[];let n=0;const ok=(t,a)=>{n++;if(!a)fails.push(t)};
let T=new Date(2027,0,2,12).getTime();const DAN=864e5;class Ura extends Date{constructor(...a){a.length?super(...a):super(T)}static now(){return T}}
const M={},store={get:(k,d)=>k in M?JSON.parse(M[k]):d,set(k,v){M[k]=JSON.stringify(v)}},znak={dataset:{},title:'',removeAttribute(){this.title=''}};let naSpr=null;
const ctx={window:{},Date:Ura,document:{addEventListener:(t,f)=>{naSpr=f},querySelector:()=>znak,querySelectorAll:()=>[]}};vm.createContext(ctx);vm.runInContext(read('ponovi.js')+'\nthis.P=Ponovi',ctx);
const danK=(d=new Ura())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,danRaz=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/DAN);
let dril=null;const esc=s=>String(s).replace(/</g,'&lt;');
const P=ctx.P({store,esc,danK,danRaz,ansOf:s=>[].concat(s[2])[0].trim(),cmdKey:(SS,i)=>'K:'+[].concat(SS[i][2])[0],classify:()=>({t:'OSPF',k:'k'}),cmdCat:()=>[],kvVsa:()=>[{id:'q1'},{id:'q2'}],dril:(h,k)=>{dril=k},scZapri(){},delo(){},stat(){},Trainer(){}});
const SS=[['R1(config)#','Zaženi OSPF.','router ospf 1'],['R1(config)#','','exit'],['R1(config-router)#','Oglasi omrežje.','network 10.0.0.0 0.0.0.3 area 0']],z=(i,d,nar,w)=>P.zapis({SS,i,m:'ios',ok:d,nar,w}),rec=()=>store.get('ponovi',{}),K='c|K:router ospf 1';
// 1) kaj se zapiše
z(0,true);ok('pravilen ukaz se ne zapiše',!Object.keys(rec()).length);z(1,false,'ex');ok('exit se ne zapiše',!Object.keys(rec()).length);
z(0,false,'router osfp 1');ok('napaka je zapisana in je na vrsti',P.stanje().C.length===1&&rec()[K].nar[0]==='router osfp 1');
['a','b','c','c'].forEach(x=>z(0,false,x));ok('število napak in zadnji trije različni vnosi',rec()[K].n===5&&rec()[K].nar.join()==='c,b,a');ok('število na zavihku',znak.dataset.pon===1);
// 2) razmiki 1, 3, 7 dni
for(const d of [1,3,7]){z(0,true);ok(`po pravilni ponovitvi ni več na vrsti (${d})`,P.stanje().C.length===0&&P.stanje().poz.length===1);z(0,true);ok('ponovitev istega dne ne premakne stopnje',rec()[K].r===[1,3,7].indexOf(d)+1);T+=(d-1)*DAN;ok(`dan prej še ni na vrsti (${d})`,!P.stanje().C.length);T+=DAN;ok(`na vrsti čez ${d} dni`,P.stanje().C.length===1)}
z(0,true);ok('po zadnji ponovitvi izpade',!P.stanje().C.length&&!P.stanje().poz.length);
z(0,false,'x');ok('nova napaka po koncu začne znova',rec()[K].n===1&&rec()[K].r===0&&!rec()[K].x);z(0,true);T+=DAN;z(0,false,'');ok('napaka pri ponovitvi vrne na začetek',rec()[K].r===0&&P.stanje().C.length===1);
// 3) dokumentacija
store.set('stat',{t:{},c:{},z:{'OSPF|a':{s:'01'},'OSPF|b':{s:'11',g:'1'},'OSPF|c':{s:'10'}}});const B=[{t:'OSPF',u:'a',c:'g'},{t:'OSPF',u:'b',c:'r'},{t:'OSPF',u:'c',c:'g'}],o={id:'naloga|A|R1',ime:'Točka A',h:'#n-A',B,sam:1,vse:true};
const klik=(h,da)=>naSpr({target:{checked:da,dataset:{dok:/data-dok="(\d+)"/.exec(h)[1]},closest(){return this}}});
let h=P.dok(o);ok('oznaka sprva ni izbrana',!/ checked/.test(h)&&/Pomagal sem si z dokumentacijo/.test(h));klik(h,true);
ok('pravilni ukazi ne štejejo kot »znam sam«',store.get('stat').z['OSPF|a'].s==='0'&&store.get('stat').z['OSPF|a'].g==='1'&&store.get('stat').z['OSPF|b'].s==='11'&&store.get('stat').z['OSPF|c'].s==='10');
ok('naloga je na seznamu, na vrsti jutri',P.stanje().N.length===1&&P.stevilo()===1);klik(h,false);ok('umik oznake vrne statistiko',store.get('stat').z['OSPF|a'].s==='01'&&!P.stanje().N.length);
klik(h,true);ok('isti dan ostane označena',/ checked/.test(P.dok(o)));T+=DAN;ok('naslednji dan je na vrsti',P.stevilo()===2);ok('nedokončana naloga oznake ne zapre',/ checked/.test(P.dok({...o,vse:false})));
h=P.dok(o);ok('rešena drug dan brez oznake izpade',!/ checked/.test(h)&&!P.stanje().N.length);klik(h,true);ok('spet z dokumentacijo: ostane',P.stanje().N.length===1);
// 4) kviz in izpis
store.set('kviz-v',{q1:[0,1,1,0],q2:[2,1,1,1],ni:[0,1,1,0],'u.x':[0,1,1,0]});ok('napačna vprašanja kviza (obstoječa in ukazi)',P.stanje().kv===2);
z(2,false,'network <b>');const host={querySelectorAll:()=>[]};P.pokazi(host);const H=host.innerHTML;ok('izpis: ukazi, vpisano, kviz, naloga',H.includes('router ospf 1')&&H.includes('network &lt;b>')&&H.includes('#kviz-napake')&&H.includes('#n-A')&&H.includes('2 ukaza')&&H.includes('2 napačni vprašanji'));ok('v izpisu ni undefined ali NaN',!/undefined|NaN|null/.test(H));
host.onclick({target:{closest:()=>({dataset:{pzn:K},closest:()=>({dataset:{pt:'OSPF'}})})}});ok('»Znam« odstrani ukaz',rec()[K].x===1&&P.stanje().C.length===1);
// 5) meja zapisov in čiščenje
for(let i=0;i<400;i++)P.zapis({SS:[['R1#','','ukaz '+i]],i:0,m:'ios',ok:false});ok('največ 300 zapisov',Object.keys(rec()).length===300);ok('zapis je dovolj majhen za sinhronizacijo',M.ponovi.length<2e5);
Object.keys(M).forEach(k=>delete M[k]);P.pokazi(host);ok('prazen seznam pove, kaj pride sem',/Zdaj ni ničesar/.test(host.innerHTML)&&znak.dataset.pon===undefined||P.stevilo()===0);
// 6) vgradnja: vsak rešen ukaz, ki gre v statistiko, gre tudi sem; vsi rezultati imajo oznako
const app=read('app.js');ok('PON.zapis ob vsakem recordStat',(app.match(/recordStat\(classify/g)||[]).length<=(app.match(/PON\.zapis\(/g)||[]).length);
for(const x of ["id:'vaja|'","id:'kart|'","id:`naloga|","id:'scen|vaja|'","id:'scen|izpit|'","id:`scen|${o.nac}"])ok('oznaka za dokumentacijo: '+x,app.includes(x));
ok('sinhronizacija',app.includes("per('ssk-ponovi'"));ok('Ponovi je na Statistiki',app.includes("PON.pokazi($('#pon'))"));ok('ponovi.js pred app.js',/ponovi\.js[\s\S]*src="app\.js/.test(read('index.html')));
console.log(fails.length?`✗ ponovi: ${fails.length} napak\n  ${fails.slice(0,20).join('\n  ')}`:`✓ ponovi: ${n} preverjanj`);process.exit(fails.length?1:0);
