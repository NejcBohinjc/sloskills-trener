// Preprost lokalni strežnik brez odvisnosti: node server.js  ->  http://127.0.0.1:8080
const http=require('http'),fs=require('fs'),path=require('path');
const HOST='127.0.0.1',PORT=process.env.PORT||8080,ROOT=__dirname;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(req.url.split('?')[0])}catch(e){res.writeHead(400);return res.end('400')}
  if(p==='/')p='/index.html';
  const f=path.normalize(path.join(ROOT,p));
  if(!f.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end('403')}
  fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end('404')}
    res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});res.end(d)});
}).listen(PORT,HOST,()=>console.log(`SloSkills trener: http://${HOST}:${PORT}`));
