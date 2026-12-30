'use strict';
// Treat the public Space's dictionaryData.js as a data file, never as a script.
globalThis.CVNSS = (()=>{
  const urls=[
    'https://huggingface.co/spaces/CVNSS/tudienHanViet/resolve/47f603438200a7633cb8237c821f8ddee1d60f24/dictionaryData.js',
    'https://cvnss-tudienhanviet.hf.space/dictionaryData.js'
  ];
  function parse(s){
    if(s.length>16000000)throw Error('Tệp quá lớn');
    const match=s.match(/(?:^|\s)(?:(?:const|var|let)\s+)?(?:window\.)?(?:localDictionary|dictionaryData)\s*=\s*\[/);
    let body=match?s.slice(match.index+match[0].length-1):s.trim();
    if(!body.startsWith('['))throw Error('Sai định dạng');
    body=body.slice(0,body.lastIndexOf(']')+1);
    let data;
    try{data=JSON.parse(body)}catch{
      // Accept single quoted literals, unquoted field names and trailing commas.
      const tok=/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_$][\w$]*(?=\s*:)|,\s*(?=[}\]])/g;
      data=JSON.parse(body.replace(tok,t=>t[0]==='"'?t:t[0]==="'"?'"'+t.slice(1,-1).replace(/\\'/g,"'").replace(/"/g,'\\"')+'"':t[0]===','?'':JSON.stringify(t)));
    }
    const result=new Map();
    for(const item of data){
      if(typeof item?.hanviet!=='string')continue;
      const raw=item.hanviet.trim(), c=raw.match(/[\p{Script=Han}]+/u)?.[0];
      if(!c||GoNom.split(c).length>8)continue;
      const readings=raw.replace(c,' ').toLowerCase().normalize('NFC').split(/[,;/·()\[\]]/).map(x=>x.trim()).filter(x=>x.length<64&&/^[\p{Script=Latin} ]+$/u.test(x)&&x.split(/\s+/).length===GoNom.split(c).length);
      const m=typeof item.nghia==='string'?item.nghia.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,1800):'';
      const old=result.get(c)||[c,[],''];
      old[1]=[...new Set([...old[1],...readings])].slice(0,12);
      if(m)old[2]=[old[2],m].filter(Boolean).join(' / ').slice(0,2500);
      if(m||readings.length)result.set(c,old);
    }
    if(!result.size)throw Error('Chưa nhận ra mục từ');
    return [...result.values()];
  }
  async function fetchRows(){
    for(const url of urls){
      try{
        const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
        if(res.ok)return parse(await res.text());
      }catch{}
    }
    throw Error('Không đọc được nguồn. Hãy tải dictionaryData.js ở mục Files của CVNSS rồi nhập tệp.');
  }
  function cache(rows){
    return new Promise((resolve,reject)=>{
      const db=indexedDB.open('goNom-dictionary',1);
      db.onupgradeneeded=()=>db.result.createObjectStore('source');
      db.onerror=()=>reject(db.error);
      db.onsuccess=()=>{
        const cx=db.result,tx=cx.transaction('source',rows?'readwrite':'readonly'),store=tx.objectStore('source');
        const query=rows?store.put(rows,'cvnss'):store.get('cvnss');
        tx.oncomplete=()=>{cx.close();resolve(query.result)};
        tx.onabort=()=>{cx.close();reject(tx.error)};
      };
    });
  }
  return {parse,cache,fetchRows};
})();
