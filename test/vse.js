// Požene vse teste v neodvisnih delih, po dva hkrati (npm test). Izid je enak kot pri zaporednem zagonu, le hitrejši.
const {spawn}=require('child_process'),os=require('os'),path=require('path');
const deli=(f,n)=>Array.from({length:n},(_,i)=>[f,`${i}/${n}`]),vrsta=[...deli('odgovori.test.js',4),...deli('vodeno.test.js',10),...deli('mreza.test.js',4),...deli('splet.test.js',10),...deli('dopol.test.js',3),...deli('pregled.test.js',2),...deli('branje.test.js',3),...deli('reset.test.js',1),...deli('potek.test.js',1),...deli('oblike.test.js',1),...deli('naslovi.test.js',1),...deli('ura.test.js',1),...deli('ucinek.test.js',1),...deli('ucinek-sistem.test.js',1),...deli('navodila.test.js',2),...deli('prilepi.test.js',2),...deli('ping.test.js',1),...deli('drugpot.test.js',1),...deli('odseki.test.js',1),...deli('vrstni-red.test.js',2)],hkrati=Math.max(1,+process.env.HKRATI||2); // uporabnik med testi dela na istem računalniku: privzeto 2 procesa z najnižjo prioriteto (hitreje: HKRATI=6 npm test)
let tece=0,slabo=0;const zacetek=Date.now();
const naprej=()=>{if(!vrsta.length&&!tece){console.log(slabo?`\n✗ neuspešnih delov: ${slabo}`:`\n✓ vsi deli uspešni (${((Date.now()-zacetek)/1000).toFixed(1)} s)`);process.exit(slabo?1:0)}
  while(vrsta.length&&tece<hkrati){const [f,d]=vrsta.shift();let o='';tece++;const p=spawn(process.execPath,[path.join(__dirname,f),d]);try{os.setPriority(p.pid,19)}catch{}p.stdout.on('data',x=>o+=x);p.stderr.on('data',x=>o+=x);
    p.on('close',c=>{tece--;if(c)slabo++;console.log(`— ${f} ${d}${c?' ✗':''}\n${o.trim()}`);naprej()})}};
naprej();
