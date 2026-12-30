"""Build identical browser, unpacked MV3 and Windows assets."""
import json,hashlib,zipfile,shutil
from pathlib import Path
from os import chdir
root=Path(__file__).resolve().parents[1]
chdir(root)
def files(path):return sorted(f.as_posix() for f in Path(path).rglob('*') if f.is_file())
assets=['index.html']+files('web')
docs=['LICENSE','SOURCES.md']+files('credits')+[f for f in files('ref/nomkey') if 'LICENSE' in f]
version=hashlib.sha256(b''.join(Path(f).read_bytes() for f in assets)).hexdigest()[:15]
Path('sw.js').write_text("""'use strict';
const prefix='goNom:'+self.registration.scope+':';
const cacheName=prefix+'%s';
const paths=%s;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(paths.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const localPath=url.pathname.slice(new URL(self.registration.scope).pathname.length);
 const file=localPath||'index.html';
 if(paths.includes(file))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(new URL(file,self.registration.scope).href))||fetch(e.request)));
});
"""%(version,json.dumps(assets)),encoding='utf8')
for kind in ['Offline','Extension']:
 folder=Path('build')/kind
 if folder.exists():shutil.rmtree(folder)
 folder.mkdir(parents=True)
 for p in assets+docs:
    dest=folder/p;dest.parent.mkdir(exist_ok=True,parents=True);shutil.copyfile(p,dest)
 if kind=='Extension':shutil.copyfile('extension/manifest.json',folder/'manifest.json')
 out=Path('downloads');out.mkdir(exist_ok=True)
 with zipfile.ZipFile(out/('goNom-'+kind+'.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in files(folder):
        name=Path(f).relative_to(folder).as_posix()
        spec=zipfile.ZipInfo(name,(2026,12,30,0,0,0));spec.compress_type=zipfile.ZIP_DEFLATED
        z.writestr(spec,Path(f).read_bytes())
 print(kind,version)
