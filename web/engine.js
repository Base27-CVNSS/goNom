/* goNom. Look up readings, never infer origin from Unicode ranges. */
'use strict';
globalThis.GoNom = (() => {
  const {aliases,rows}=NOM_WORDS, {notes,han,hv,kai,catalog,en}=NOM_META;
  const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' ').replace(/[\p{Script=Latin}\p{Mark}]+/gu,m=>m.normalize('NFC'));
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const split=s=>s.match(/.[\u{e0100}-\u{e01ef}\u{16ff0}\u{16ff1}\ufe00-\ufe0f]*/gu)||[];
  const byChar=new Map(), index=[], online=new Map(), reverse=new Map();
  const known=(o,c)=>Object.hasOwn(o,c)?o[c]:null;
  function add(r,c,b){
    let bucket=byChar.get(c);
    if(!bucket)byChar.set(c,bucket=[]);
    const v={r,c,b,pos:index.length,f:fold(r),id:c+'|'+r};
    bucket.push(v);index.push(v);return v;
  }
  for (const [r,c,b] of rows)add(r,c,b);
  for(const [code,glyphs] of Object.entries(NOM_CODES)){
    for(const c of split(glyphs)){
      if(!reverse.has(c))reverse.set(c,[]);
      reverse.get(c).push(code);
    }
  }
  const examples=Object.keys(notes).map(id=>byChar.get(id.split('|')[0]).find(x=>x.id===id));
  const tags=['Chú giải','Nomkey','Nomkey · Unihan','Nomkey · Rime Việt','goNom · Rime','Thu Trâm','Kai Hanzi'];
  function source(x){
    const n=notes[x.id];
    let s=tags.filter((_,i)=>i&&x.b&(1<<i));
    if(n)s.unshift(n[4]);
    if(x.b&512)s.unshift('Đối chiếu văn bản');
    if(x.b&128)s.unshift('CVNSS');
    if(!s.length)s.push(x.b&256?'Nomkey · mã gõ':'Tra mặt chữ');
    return s.join(' / ');
  }
  function record(c){return byChar.get(c)?.[0]||{r:'',c,b:0,id:c+'|'};}
  function explain(x){
    const {c,r}=x, note=notes[x.id], meta=catalog[c], part=NOM_PARTS[c], cv=online.get(c);
    const pieces=split(c);
    if(pieces.length>1){
      const parts=pieces.map((g,i)=>byChar.get(g)?.find(o=>o.r===r.split(' ')[i])||{r:r.split(' ')[i]||'',c:g,id:g+'|',b:0});
      const info=parts.map(explain),joined=info.map(y=>y.hv||'…').join(' · ');
      return {parts,kind:'Cụm từ',hv:info.some(y=>y.hv)?joined:'',meaning:cv?.meaning||info.map((y,i)=>y.meaning?pieces[i]+' '+y.meaning.slice(0,60):'').filter(Boolean).join(' / '),
        why:'Tách theo từng tiếng. Chọn một chữ bên dưới để đối chiếu cấu tạo. Âm và nghĩa từng chữ có thể khác nghĩa của cả cụm.',
        origin:source(x),ms:cv?'CVNSS':'Từng chữ',hs:'Từng chữ'};
    }
    const hs=[...(han[c]?.[0]?.split(', ')||[]),...(hv[c]||[]),...(kai[c]?.[0]?.split(/, */)||[]),...(cv?.readings||[])];
    const h=[...new Set(hs.filter(Boolean))].join(', ');
    let kind=note?.[0];
    if(!kind){
      if(r&&hs.includes(r))kind='Âm Hán Việt';
      else kind=({han:'Tự dạng Hán',nom:'Tự dạng Nôm',both:'Dùng chung'})[meta?.[0]]||'Chưa phân loại';
    }
    const meanings=[[note?.[2]||han[c]?.[1],'Chú giải'],[cv?.meaning,'CVNSS'],[kai[c]?.[1],'Kai Hanzi'],[NOM_CV[c]?.join(' / '),'CVDICT'],[en[c],'Unihan · Anh']];
    const [meaning,ms]=meanings.find(a=>a[0])||['',''];
    const why=note?.[3]|| (kind==='Âm Hán Việt'?'Có ghi nhận âm Hán Việt này. Trong văn Nôm, cần xét nghĩa và câu văn trước khi xác định phép mượn.':'Chưa có chú giải riêng cho cách đọc này. Nhãn tự dạng chỉ mô tả mặt chữ trong danh mục Nôm Na Việt.');
    let structure='';
    if(part){
      const [ids,,k,meaningPart,soundPart]=part;
      if(ids!=='？')structure=ids.replaceAll('？','?');
      if(k==='pictophonetic'&&soundPart&&meaningPart)structure+=' · Hình thanh (Hán), '+meaningPart+' gợi nghĩa, '+soundPart+' gợi âm';
      if(k==='ideographic')structure+=' · Gợi ý bằng hình (Hán)';
      if(k==='pictographic')structure+=' · Tượng hình (Hán)';
    }
    return {kind,hv:h,meaning,ms,why,origin:source(x),structure,meta,part,
      hs:[han[c]&&'Chú giải',hv[c]&&'Thu Trâm',kai[c]&&'Kai Hanzi',cv?.readings.length&&'CVNSS'].filter(Boolean).join(' / '),
      codes:reverse.get(c)||[],more:byChar.get(c)||[],cv};
  }
  function resolve(raw,mode){
    return norm(raw).split(' ').map(t=>{
      let al=known(aliases,t);
      if(!al||mode==='direct'||(mode==='vni'&&!/\d/.test(t))||(mode==='telex'&&/\d/.test(t)))return t;
      return al[0];
    }).join(' ');
  }
  function search(raw,mode='auto',broad=true){
    let key=norm(raw);
    if(!key)return {q:'',items:examples};
    if(/^u\+[0-9a-f]{4,6}$/.test(key)){
      const n=parseInt(key.slice(2),16);
      if(n<=0x10ffff)key=String.fromCodePoint(n);
    }
    const glyph=/\p{Script=Han}/u.test(key);
    if(!glyph&&['c','s','w'].includes(mode)){
      let matches=split(known(NOM_CODES,mode+key)||'');
      return {q:key.toUpperCase(),items:[...new Set(matches)].map(c=>({...record(c),b:record(c).b|256}))};
    }
    const q=glyph?key:resolve(key,mode), f=fold(q),plain=f===q;
    const bins=Array.from({length:10},()=>[]);
    for(const x of index){
      const r=x.r;
      let rank=-1;
      if(glyph){
        if(x.c===key)rank=0;
        else if(broad&&x.c.includes(key))rank=x.c.startsWith(key)?4:5;
      }else if(r===q)rank=0;
      else if((plain||broad)&&x.f===f)rank=3;
      else if(broad){
        if(r.startsWith(q+' '))rank=1;
        else if(r.includes(' '+q+' ')||r.endsWith(' '+q))rank=2;
        else if(x.f.startsWith(f+' '))rank=4;
        else if(x.f.endsWith(' '+f)||x.f.includes(' '+f+' '))rank=5;
        else if(r.startsWith(q))rank=6;
        else if(x.f.startsWith(f))rank=7;
        else if(x.f.includes(' '+f))rank=8;
      }
      if(rank>=0)bins[rank].push(x);
    }
    if(glyph&&!bins[0].length&&split(key).length===1)bins[0].push(record(key));
    if(!glyph&&broad&&q.length>1&&bins[0].length){
      const seen=new Set(bins.flat().map(x=>x.id));
      for(const x of bins[0])for(const other of byChar.get(x.c)||[]){
        if(!seen.has(other.id)){bins[9].push(other);seen.add(other.id)}
      }
    }
    return {q,items:bins.flat()};
  }
  function mergeCV(entries){
    for(const [c,readings,meaning] of entries){
      online.set(c,{readings,meaning});
      for(const r of readings){
        const old=byChar.get(c)?.find(x=>x.r===r);
        if(old)old.b|=128;
        else add(r,c,128);
      }
    }
  }
  return {norm,fold,split,explain,search,record,examples,mergeCV,online,byChar,index};
})();
