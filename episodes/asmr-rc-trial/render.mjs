import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import http from 'http';
import { readFile } from 'fs/promises';
import path from 'path';
const root = process.cwd();
const types = { '.html':'text/html', '.js':'text/javascript' };
const server = http.createServer(async (req,res)=>{
  try{ const p=path.join(root, req.url==='/'?'index.html':req.url);
    const data=await readFile(p);
    res.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'}); res.end(data);
  }catch{ res.writeHead(404); res.end(); }
});
await new Promise(r=>server.listen(0,r));
const port=server.address().port;
mkdirSync('frames',{recursive:true});
const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:720,height:1280}});
page.on('pageerror',e=>console.error('PAGEERROR',e.message));
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForFunction(()=>typeof window.renderFrame==='function');
const FPS=30, TOTAL=900;
const only=process.env.STILLS? [15,135,240,375,525,675,825] : null;
const frames=only||Array.from({length:TOTAL},(_,i)=>i);
for(const f of frames){
  await page.evaluate(t=>window.renderFrame(t), f/FPS);
  await page.screenshot({path:`frames/f${String(f).padStart(4,'0')}.png`});
  if(f%150===0) console.log('frame',f);
}
await browser.close(); server.close();
console.log('done',frames.length);
