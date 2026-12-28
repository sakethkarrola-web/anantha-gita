// makes www/ (inside the phone apps) and web/ (a website people can add to their home screen) from app/
import fs from 'fs';import {buildSync} from 'esbuild';
const A=fs.existsSync('app')?'app':'../app',F='node_modules/@fontsource';
const face=(dir,name,ws)=>ws.flatMap(w=>[['telugu','U+0951-0952,U+0964-0965,U+0C00-0C7F,U+1CDA,U+1CF2,U+200C-200D,U+25CC'],['latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212']].map(([s,u])=>`@font-face{font-family:"${name}";font-weight:${w};font-display:swap;src:url(fonts/${dir}-${s}-${w}.woff2) format("woff2");unicode-range:${u}}`)).join('');
const css=face('anek-telugu','Anek Telugu',[400,500,600,700])+face('baloo-tammudu-2','Baloo Tammudu 2',[600,700]);
const skip=new Set(['film3d.js','krishna.js','film.jpg']);
for(const out of['www','web']){fs.rmSync(out,{recursive:true,force:true});fs.cpSync(A,out,{recursive:true,filter:p=>!skip.has(p.split('/').pop())});fs.mkdirSync(out+'/fonts');
 for(const[d,ws]of[['anek-telugu',[400,500,600,700]],['baloo-tammudu-2',[600,700]]])for(const s of['telugu','latin'])for(const w of ws)fs.copyFileSync(`${F}/${d}/files/${d}-${s}-${w}-normal.woff2`,`${out}/fonts/${d}-${s}-${w}.woff2`);
 let p=fs.readFileSync(out+'/index.html','utf8');const n=p.length;p=p.replace(/<link href="https:\/\/fonts\.googleapis[^>]*>/,`<style>${css}</style>`).replace(/<link[^>]*preconnect[^>]*>/g,'').replace('initial-scale=1"','initial-scale=1,viewport-fit=cover"');
 if(p.includes('googleapis')||p.length==n)throw Error('fonts not replaced');
 if(out=='www'){buildSync({entryPoints:['src/native.js'],bundle:true,minify:true,format:'iife',outfile:'www/native.js'});p=p.replace('<script src="portrait.js">','<script src="native.js"></script>\n<script src="portrait.js">')}
 else{for(const s of[192,512])fs.copyFileSync(`assets/icon-${s}.png`,`web/icon-${s}.png`);fs.copyFileSync('assets/privacy.html','web/privacy.html');
  fs.writeFileSync('web/manifest.json',JSON.stringify({name:'Anantha Gita',short_name:'Anantha Gita',description:'The Bhagavad Gita in easy Telugu and English',lang:'te',start_url:'./',scope:'./',display:'standalone',background_color:'#0c2f39',theme_color:'#123f49',categories:['education','books','lifestyle'],icons:[192,512].flatMap(s=>['any','maskable'].map(purpose=>({src:`icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png',purpose})))},null,1));
  const files=[];const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>e.isDirectory()?walk(d+'/'+e.name):files.push((d+'/'+e.name).slice(4)));walk('web');
  const core=files.filter(f=>!/^voice\/.*mp3$|mp4$/.test(f)&&f!='index.html');
  // pages and pictures are kept on the phone at once; voices are kept after they are first heard. Sound files are answered in parts, because iPhone asks for parts.
  fs.writeFileSync('web/sw.js',`const V='gita-${Date.now()}',CORE=${JSON.stringify(['./',...core])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;e.respondWith((async()=>{const c=await caches.open(V);let h=await c.match(r.url,{ignoreSearch:true});if(!h){h=await fetch(r.url);if(h.ok)await c.put(r.url,h.clone())}
 const g=/bytes=(\\d+)-(\\d*)/.exec(r.headers.get('range')||'');if(!g)return h;const b=await h.arrayBuffer(),s=+g[1],n=g[2]?Math.min(+g[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(s,n+1),{status:206,headers:{'Content-Type':h.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+s+'-'+n+'/'+b.byteLength,'Content-Length':n-s+1,'Accept-Ranges':'bytes'}})})())});`);
  p=p.replace('<link rel="icon"','<link rel="manifest" href="manifest.json"><meta name="theme-color" content="#123f49"><meta name="apple-mobile-web-app-title" content="Anantha Gita"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="icon"').replace('</body>',"<script>navigator.serviceWorker?.register('sw.js').catch(()=>{})</script></body>")}
 fs.writeFileSync(out+'/index.html',p)}
console.log('built www and web');
