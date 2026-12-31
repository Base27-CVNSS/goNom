'use strict';
(()=>{
const $=id=>document.getElementById(id),all=sel=>[...document.querySelectorAll(sel)],G=GoNom;
const paths={
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 keyboard:'M2 5h20v14H2zM5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 tree:'M9 3h6v5H9zM12 8v4M5 16v-4h14v4M2 16h6v5H2zM16 16h6v5h-6z',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 plus:'M12 5v14M5 12h14',copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 undo:'M8 5l-5 5 5 5M3 10h12a6 6 0 0 1 0 12h-3',
 open:'M14 3h7v7M21 3 10 14m0-10H3v17h17v-7',
 star:'M5 3h14v18l-7-5-7 5z',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 screen:'M2 4h20v13H2zM12 17v4m-5 0h10'
};
function icon(k){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [a,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.7,'aria-hidden':true}))svg.setAttribute(a,v);
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[k]);svg.append(path);return svg;
}
all('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
function el(tag,cls='',t=''){const node=document.createElement(tag);node.className=cls;node.textContent=t;return node}
function button(t,fn,cls='',ic='',label=''){
 const b=el('button',cls,t);b.onclick=fn;if(ic)b.prepend(icon(ic));
 if(label){b.title=label;b.setAttribute('aria-label',label)}return b;
}
let timer;
function tell(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2700)}
const isExt=location.protocol==='chrome-extension:', popup=isExt&&location.search==='?popup';
document.body.classList.toggle('popup',popup);
const prefs='goNom-prefs-2',editor=$('editor'),query=$('query'),mode=$('mode'),filter=$('filter'),broad=$('broad');
let size=10,page=0,cursor=0,items=[],saved=new Set(),route='',undo=[],lastQuery='';
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch{}}
function preferences(){return {version:2,size,mode:mode.value,broad:broad.checked,marks:[...saved]}}
function save(){write(prefs,JSON.stringify(preferences()))}
function apply(p,merge=false){
 if(p?.version!==2||![10,50,100].includes(p.size)||!Array.isArray(p.marks)||!Array.from(mode.options).some(o=>o.value===p.mode))throw Error('Sai định dạng');
 const clean=p.marks.filter(k=>typeof k==='string'&&k.length<=130&&/^\p{Script=Han}[\p{Script=Han}\p{Mark}]*\|[\p{Script=Latin} ]*$/u.test(k));
 saved=new Set([...(merge?saved:[]),...clean]);size=p.size;mode.value=p.mode;broad.checked=!!p.broad;
}
try{apply(JSON.parse(read(prefs)))}catch{}
function markRows(){return [...saved].map(id=>{const [c,r]=id.split('|');return G.byChar.get(c)?.find(x=>x.r===r)||{r,c,id,b:0}})}
function refreshMarks(){
 $('savedList').replaceChildren(...markRows().map(x=>button(x.c+' '+x.r,()=>jump(x),'chip')));
 if(!saved.size)$('savedList').textContent='Chưa lưu chữ nào.';
}
function jump(x){
 filter.value='';mode.value='auto';query.value=x.c;
 if(route!=='kho'&&location.hash!=='#go')location.hash='go';
 work.value='';
 render(x.id);window.scrollTo(0,0);
}
function samples(){
 let ex={c:['AB','L','ETLO'],w:['JE','KHK','IAKW'],s:['MK','VS','HJ'],vni:['tro72i','bang82','nuoc71','vie65t'],telex:['trowif','bawngf','nuowcs','vieetj']};
 $('samples').replaceChildren(...(ex[mode.value]||(route==='kho'?['trời','người ta','trời đất','nhân nghĩa','Việt Nam','末']:['trời','đất','trăng','nước','một','末','Việt Nam'])).map(t=>button(t,()=>{query.value=t;filter.value='';work.value='';render();query.select()})));
}
function toolbar(title){const d=el('div','toolbar');d.append(el('h2','',title),el('span','spacer'));return d}
const W=GoNomWorks,work=$('work');
for(const group of W.groups)work.append(new Option(group,group));
function workName(){return route==='kho'?work.value:''}
function provenance(x){return W.get(x,workName())}
function linkTo(src,t){
 const a=el('a','',t+' ↗');a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';
 a.onclick=e=>e.stopPropagation();
 a.title=[src.title,src.by,src.edition,src.place].filter(Boolean).join(' · ');
 return a;
}
function firstEvidence(x){
 const {hits,readings,dict}=provenance(x),head=hits[0]||readings[0]||dict;
 const txt=hits.length?'Khớp chữ và âm':readings.length?'Chỉ trùng âm':'Mục từ điển';
 return {head,txt,css:hits.length?'match':readings.length?'variant':'fallback',total:(hits.length||readings.length)};
}
function brief(x){
 const {head,txt,css,total}=firstEvidence(x),box=el('div','origin '+css);
 if(!head){box.textContent='Chưa tìm thấy dẫn chứng';return box}
 box.append(linkTo(head,head.title),el('small','',txt+' · '+head.place));
 if(head.id<4)box.append(el('small','edition',head.edition));
 if(total>1)box.append(el('small','more','+'+(total-1)+' nguồn khác'));
 return box;
}
function showWitness(x){
 const view=$('witness'),body=$('witnessBody');
 view.hidden=!x||route!=='kho';
 $('sourceLegend').hidden=view.hidden;
 if(view.hidden)return;
 const {hits,readings,dict}=provenance(x);
 $('witnessKey').textContent=x.c+(x.r?' · '+x.r:'');
 body.replaceChildren();
 const renderHits=(data,exact)=>{
   const block=el('div','evidenceList '+(exact?'match':'variant'));
   const intro=el('div','leadline');
   intro.append(el('b','',exact?'Khớp chữ và âm':'Chỉ trùng âm'),el('span','',data.length+' nguồn'));
   block.append(intro);
   if(!exact)block.append(el('p','caution','Có “'+x.r+'” trong bản Quốc ngữ. Chưa xác nhận bản này dùng '+x.c+'.'));
   const more=el('details','otherSources');
   const cap=exact?3:1;
   const first=[],rest=[],seen=new Set();
   for(const src of data){(seen.has(src.title)?rest:first).push(src);seen.add(src.title)}
   data=first.concat(rest);
   if(data.length>cap)more.append(el('summary','','Xem thêm '+(data.length-cap)+' nguồn'));
   data.forEach((src,i)=>{
     const entry=el('div','occurrence'),label=el('div');
     label.append(linkTo(src,src.title),el('small','',[src.by,src.edition].filter(Boolean).join(' · ')));
     entry.append(label,el('span','locator',src.place));
     (i<cap?block:more).append(entry);
   });
   if(data.length>cap)block.append(more);
   return block;
 };
 if(hits.length)body.append(renderHits(hits,true));
 else if(!readings.length)body.append(el('p','caution','Chưa tìm thấy dẫn chứng trong các tác phẩm đã đối chiếu. Có thể kiểm tra phần dữ liệu tra cứu dưới đây.'));
 if(readings.length){
   const variants=renderHits(readings,false);
   if(hits.length){
     const box=el('details','otherSources');box.append(el('summary','','Bản khác chỉ trùng âm ('+readings.length+')'),variants);body.append(box);
   }else body.append(variants);
 }
 if(dict){
   const lookup=el('div','dictionary');
   lookup.append(el('span','','Mục từ điển'),linkTo(dict,dict.title+' · '+dict.place),el('small','',dict.by));
   body.append(lookup);
 }else if(!hits.length&&!readings.length)body.append(el('p','caution','Chưa có mục từ tương ứng.'));
}
function showDetail(x){
 showWitness(x);
 const d=$('detail');d.replaceChildren();
 if(!x){d.append(el('h2','','Chi tiết chữ'),el('p','empty','Chọn một gợi ý để xem cách đọc và cấu tạo.'));return}
 const info=G.explain(x),top=toolbar('Chi tiết chữ');
 const star=button('',()=>{if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id);save();refreshMarks();filter.value==='saved'?render():showDetail(x)},'bare'+(saved.has(x.id)?' active':''),'star',saved.has(x.id)?'Bỏ lưu':'Lưu vào sổ tay');
 star.id='star';star.setAttribute('aria-pressed',saved.has(x.id));top.append(button('',()=>copy(x.c),'bare','copy','Sao chép chữ'),star);
 const prev=el('div','preview'),big=el('div','bigchar',x.c),side=el('div'),n=G.split(x.c).length;
 if(n>1)big.style.fontSize=(n===2?42:n<=4?35:27)+'px';
 side.append(el('h3','',x.r||'Chưa rõ âm'),el('span','tag',info.kind),el('div','meta',Array.from(x.c,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' ')));
 prev.append(big,side);d.append(top,prev);
 const dl=el('dl');
 function pair(title,value,source){
  const box=el('div'),dd=el('dd','',value||'—');
  if(source)dd.title=source;
  box.append(el('dt','',title),dd);dl.append(box);
 }
 pair('Âm Hán Việt',info.hv,info.hs);
 pair('Nghĩa Hán',info.meaning?.slice(0,210)+(info.meaning?.length>210?'…':''),info.ms);
 if(info.meta)pair('Bộ / số nét',[info.meta[1],info.meta[2]&&info.meta[2]+' nét'].filter(Boolean).join(' · '),'Nôm Na Việt');
 const row=el('div'),dd=el('dd');
 dd.append(brief(x));row.append(el('dt','','Xuất xứ'),dd);dl.append(row);
 const note=el('div','note');note.append(el('b','',info.parts?'Cấu trúc cụm từ':'Cách nhận diện'),el('span','',info.why));
 if(info.structure)note.append(el('p','',info.structure+' · Make Me a Hanzi'));
 d.append(dl,note);
 const other=el('div','actions');
 if(info.parts){for(const t of info.parts)other.append(button(t.c+' '+t.r,()=>jump(t),'chip'))}
 else if(info.more?.length>1){
   other.append(el('span','meta','Cùng chữ'));
   for(const y of info.more)if(y.r!==x.r)other.append(button(y.r,()=>jump(y),'chip'));
 }
 const full=el('details','detailsmore');
 full.append(el('summary','','Nguồn, nghĩa đầy đủ và mã gõ'),el('p','','Âm đọc · '+info.origin));
 if(info.hs)full.append(el('p','','Âm Hán Việt · '+info.hs));
 if(info.meaning)full.append(el('p','',info.ms+' · '+info.meaning));
 if(info.cv&&info.ms!=='CVNSS')full.append(el('p','','CVNSS · '+info.cv.meaning));
 if(info.codes?.length)full.append(el('p','',info.codes.map(v=>({c:'Thương Hiệt',w:'Ngũ Bút',s:'Song phím'}[v[0]]+' '+v.slice(1).toUpperCase())).join(' / ')));
 const link=el('a','','Tra ở Nôm Na Việt ↗'); link.href='https://nomnaviet.com/character/'+encodeURIComponent(G.split(x.c)[0]);link.target='_blank';link.rel='noopener';full.append(link);
 d.append(other,full);
}
function pager(id){
 const pages=Math.max(1,Math.ceil(items.length/size));
 const a=button('',()=>change(page-1),'','left','Trang trước'),b=button('',()=>change(page+1),'','right','Trang sau');
 a.disabled=page===0;b.disabled=page>=pages-1;
 $(id).replaceChildren(a,el('span','',(page+1)+' / '+pages),b);
}
function change(i){if(i>=0&&i*size<items.length){page=i;cursor=i*size;draw()}}
function select(i,scroll=false){
 if(i<0||i>=items.length)return;
 cursor=i;
 if(Math.floor(i/size)!==page){page=Math.floor(i/size);draw();return}
 all('.tile').forEach((node,k)=>{
 const yes=i===page*size+k;
 node.classList.toggle('selected',yes);node.setAttribute('aria-pressed',yes);
 if(yes&&scroll)node.scrollIntoView({block:'nearest'});
 });
 all('#results tr').forEach((node,k)=>node.classList.toggle('chosen',i===page*size+k));
 showDetail(items[i]);
}
function draw(){
 const grid=$('grid'),body=$('results');grid.replaceChildren();body.replaceChildren();grid.scrollTop=0;
 const begin=page*size,visible=items.slice(begin,begin+size);
 $('count').textContent=items.length.toLocaleString('vi');
 $('range').textContent=items.length?(begin+1)+'–'+(begin+visible.length)+' / '+items.length:'0 kết quả';
 $('insert').disabled=!visible.length;
 $('hint').textContent=lastQuery&&lastQuery!==G.norm(query.value)?'Đọc là “'+lastQuery+'” · Enter để chèn':'← → chọn chữ · Enter để chèn';
 if(!visible.length)grid.append(el('p','empty','Chưa có kết quả. Thử bỏ bộ lọc, đổi kiểu gõ hoặc mở rộng gợi ý.'));
 visible.forEach((x,k)=>{
  const i=begin+k,info=G.explain(x),b=button('',()=>select(i),'tile');
  b.ondblclick=()=>insert(x);b.title=(x.r||x.c)+' · '+info.kind;
  const glyph=el('span','glyph',x.c),n=G.split(x.c).length;
  if(route==='kho'&&W.matches(x).length){
   b.classList.add('hasSource');b.title+=' · Có dẫn chứng';b.append(el('span','diamond','◆'));
  }
  if(n>=3)glyph.style.fontSize=(n===3?22:n===4?19:15)+'px';
  if(k<9)b.append(el('small','',k+1));
  b.append(glyph,el('span','reading',x.r||'—'));grid.append(b);
  const tr=el('tr'),cell=el('td');
  tr.onclick=()=>{select(i);$(route==='kho'?'witness':'detail').scrollIntoView({block:'nearest'})};
  cell.append(button(x.c,null));tr.append(cell,el('td','',x.r||'—'),el('td','',info.hv||'—'),el('td','',info.kind));
  const origin=el('td');origin.append(brief(x));tr.append(origin);
  const meaning=el('td','',info.meaning?info.meaning.slice(0,115)+(info.meaning.length>115?'…':''):'—');
  if(info.ms)meaning.append(el('small','',info.ms));
  tr.append(meaning);
  [...tr.children].forEach((td,j)=>td.dataset.label=document.querySelectorAll('thead th')[j].textContent);
  body.append(tr);
 });
 for(const b of $('sizes').children){b.classList.toggle('on',Number(b.textContent)===size);b.setAttribute('aria-pressed',Number(b.textContent)===size)}
 pager('pager');pager('tablePager');
 if(items.length)select(cursor);else showDetail(null);
}
function render(prefer){
 const result=G.search(query.value,mode.value,broad.checked);lastQuery=result.q;items=result.items;
 if(route==='kho'&&!query.value.trim())items=G.index;
 switch(filter.value){
 case 'saved':items=markRows();break;
 case 'exact':items=items.filter(x=>W.matches(x).length);break;
 case 'sound':items=items.filter(x=>!W.matches(x).length&&W.soundsLike(x).length);break;
 case 'dict':items=items.filter(x=>!W.matches(x).length&&!W.soundsLike(x).length);break;
 case 'han':items=items.filter(x=>x.b&96||NOM_META.han[x.c]||NOM_META.hv[x.c]||G.online.get(x.c)?.readings.length);break;
 case 'nom':items=items.filter(x=>NOM_META.notes[x.id]&&NOM_META.notes[x.id][0]!=='Hán');break;
 case 'notes':items=items.filter(x=>NOM_META.notes[x.id]);break;
 case 'phrase':items=items.filter(x=>x.r.includes(' '));break;
 }
 if(workName())items=items.filter(x=>work.value==='*'?W.matches(x).length:W.inWork(x,work.value));
 if(route==='kho'&&result.q&&filter.value!=='saved'){
   // Only reorder within the identical query, keeping the keyboard's priorities intact.
   const prefix=items.findIndex(t=>t.r!==result.q&&t.c!==result.q);
   const n=prefix<0?items.length:prefix;
   if(n>1)items=items.slice(0,n).sort((x,y)=>W.matches(y).length-W.matches(x).length).concat(items.slice(n));
 }
 $('browse').textContent=workName()?'Xem toàn bộ mục khớp':'Duyệt toàn bộ kho';
 cursor=prefer?Math.max(0,items.findIndex(x=>x.id===prefer)):0;page=Math.floor(cursor/size);samples();draw();
}
function snapshot(){undo.push([editor.value,editor.selectionStart,editor.selectionEnd]);if(undo.length>45)undo.shift()}
function changed(){$('length').textContent=G.split(editor.value.replace(/\s/g,'')).length+' ký tự';$('undo').disabled=!undo.length; $('clear').disabled=$('copyText').disabled=$('saveText').disabled=!editor.value;if(popup)write('popupDraft',editor.value)}
function insert(x){
 if(!x)return;
 snapshot();editor.setRangeText(x.c,editor.selectionStart,editor.selectionEnd,'end');changed();
 if(route==='kho'){location.hash='go';tell('Đã chèn '+x.c)}
 query.focus({preventScroll:true});query.select();
}
if(popup)editor.value=read('popupDraft')||'';
editor.onbeforeinput=snapshot;editor.oninput=changed;
$('undo').onclick=()=>{const p=undo.pop();if(p){editor.value=p[0];editor.setSelectionRange(p[1],p[2]);changed()}};
$('clear').onclick=()=>{snapshot();editor.value='';changed();tell('Đã xóa · Có thể hoàn tác')};
$('insert').onclick=()=>insert(items[cursor]);
async function copy(t){
 try{await navigator.clipboard.writeText(t);tell('Đã sao chép')}
 catch{const a=el('textarea');a.value=t;document.body.append(a);a.select();tell(document.execCommand('copy')?'Đã sao chép':'Hãy chọn chữ rồi nhấn Ctrl+C');a.remove()}
}
function download(file,content){
 const a=el('a');a.download=file;a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('saveText').onclick=()=>download('goNom.txt',editor.value);
$('copyText').onclick=()=>copy(editor.value);
$('export').onclick=()=>download('goNom-so-tay.json',JSON.stringify(preferences(),null,2));
$('import').onchange=async e=>{
 try{let f=e.target.files[0];if(f.size>2000000)throw Error();apply(JSON.parse(await f.text()),true);save();refreshMarks();render();tell('Đã nhập sổ tay')}
 catch{tell('Tệp sổ tay không hợp lệ')}e.target.value='';
};
query.addEventListener('input',e=>{if(!e.isComposing){if(filter.value==='saved')filter.value='';render()}});
query.oncompositionend=()=>render();
query.onfocus=()=>query.select();
query.onkeydown=e=>{
 if(e.isComposing||e.keyCode===229)return;
 const cols=getComputedStyle($('grid')).gridTemplateColumns.split(' ').length;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
 if(e.key==='Enter')insert(items[cursor]);
 else if(e.altKey&&/^[1-9]$/.test(e.key)&&Number(e.key)<=size)insert(items[page*size+Number(e.key)-1]);
 else if(step&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey)select(cursor+step,true);
 else if(e.key==='PageDown'||e.key==='PageUp')change(page+(e.key==='PageDown'?1:-1));
 else return;e.preventDefault();
};
document.onkeydown=e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(e.target.tagName)&&!$('workspace').hidden){e.preventDefault();query.focus();query.select()}};
mode.onchange=broad.onchange=()=>{save();render();query.focus()};
filter.onchange=()=>{if(['dict','sound'].includes(filter.value))work.value='';render()};
work.onchange=()=>{filter.value='';render()};
$('browse').onclick=()=>{query.value='';filter.value='';render();query.focus({preventScroll:true})};
$('toWitness').onclick=()=>$('witness').scrollIntoView({block:'start'});
$('jumpTable').onclick=e=>{e.preventDefault();$('tablepanel').scrollIntoView({block:'start'})};
for(const b of $('sizes').children)b.onclick=()=>{size=Number(b.textContent);page=Math.floor(cursor/size);save();draw()};
const lessons=[
 ['Mượn âm và nghĩa','Giữ cả âm lẫn nghĩa Hán, hoặc dùng âm đã biến đổi.','才|tài','命|mệnh','肝|gan'],
 ['Giả tá theo âm','Chọn chữ có âm giống hoặc gần tiếng cần ghi, bỏ nghĩa gốc.','沒|một','些|ta','末|mắt'],
 ['Giả tá theo nghĩa','Giữ nghĩa để ghi một tiếng Việt có cách đọc khác.','爪|vuốt','凹|lõm','凸|lồi'],
 ['Hội ý','Hai hay nhiều thành phần cùng gợi nghĩa.','𡗶|trời','𡦂|chữ'],
 ['Hình thanh','Một phần gợi nghĩa, một phần gợi âm.','咹|ăn','坦|đất','𠊛|người','渃|nước'],
 ['Hội âm · thanh–thanh','Các thành phần cùng gợi âm, đôi khi phản ánh cách phát âm cổ.','𢁋|trăng'],
 ['Chỉ sự','Nét hoặc dấu hiệu của mặt chữ gợi điều cần chỉ. Ví dụ dưới đây theo sơ đồ tham khảo.','𠀫|khề'],
 ['Giảm nét','Lược bớt nét hoặc một bộ phận của chữ gốc.','𠬠|một']
];
function itemButton(id){
 const x=G.examples.find(y=>y.id===id),b=button(x.r,()=>jump(x),'soft');b.prepend(el('span','glyph',x.c));return b;
}
for(const [name,desc,...ex] of lessons){
 const box=el('section','panel'),list=el('div','actions');list.append(...ex.map(itemButton));box.append(el('h2','',name),el('p','',desc),list);$('lessons').append(box);
}
$('compare').append(...['末|mạt','末|mắt','末|mặt','末|mất','坦|thản','坦|đất'].map(itemButton));
const {rows:resources,cats,layers,checked}=NOM_RESOURCES;
const foldTerm=s=>G.fold(G.norm(s));
const catalogLabels={public:'GitHub công khai',related:'Kho liên quan',other:'Nguồn khác',unknown:'Cần xác minh'};
const bookmarks='goNom-resources-v1';
let shelf=new Set(),currentList=[],shelfPage=0;
try{shelf=new Set(JSON.parse(read(bookmarks)))}catch{}
for(const [i,[label]] of layers.entries())$('layer').append(new Option(label,String(i)));
function categoryOptions(){
 const layer=$('layer').value;
 const subset=layer===''?Object.keys(cats):layers[layer][1];
 $('category').replaceChildren(new Option('Cả '+subset.length+' chủ đề',''),...subset.map(c=>new Option(cats[c],c)));
}
categoryOptions();
const catalogIndex=resources.map(r=>{
 const level=layers.findIndex(l=>l[1].includes(r.c));
 return {...r,level,term:foldTerm([r.n,r.r,r.d,r.region||'',cats[r.c],layers[level][0],r.target||''].join(' '))};
});
const totals=key=>resources.filter(r=>r.status===key).length;
$('audit').textContent='500 mục · '+totals('public')+' mục dẫn thẳng tới kho GitHub công khai · '+totals('related')+' mục có kho liên quan · '+totals('other')+' nguồn khác · '+totals('unknown')+' mục cần xác minh. Kiểm tra ngày '+checked+'.';
function renderCatalog(){
 const layer=$('layer').value,category=$('category').value,state=$('quality').value,term=foldTerm($('findRepo').value);
 currentList=catalogIndex.filter(r=>
  (layer===''||r.level===Number(layer))&&(!category||category===r.c)&&
  (!state||(state==='saved'?shelf.has(r.n):state==='duplicate'?r.same:r.status===state))&&
  (!term||(/^#?\d+$/.test(term)?r.n===Number(term.replace('#','')):term.split(' ').every(w=>r.term.includes(w))))
 );
 const per=12,count=currentList.length,pages=Math.max(1,Math.ceil(count/per));
 shelfPage=Math.min(shelfPage,pages-1);
 const first=shelfPage*per,cards=$('catalogCards');
 $('catalogSummary').textContent=(count?(first+1)+'–'+Math.min(first+per,count)+' / '+count:'0')+' mục · '+shelf.size+' đã đánh dấu';
 $('catalogCsv').disabled=!count;
 cards.replaceChildren();
 if(!count)cards.append(el('p','empty','Chưa có mục phù hợp. Hãy đổi từ khóa hoặc đặt lại bộ lọc.'));
 for(const item of currentList.slice(first,first+per)){
   const card=el('article','entry'),title=el('div','toolbar'),foot=el('div','entryFoot');
   const saved=shelf.has(item.n);
   const bookmark=button('',()=>{
     if(saved)shelf.delete(item.n);else shelf.add(item.n);
     try{localStorage.setItem(bookmarks,JSON.stringify([...shelf]))}catch{tell('Chỉ lưu được trong phiên này')}
     renderCatalog();
   },'bare','star',(saved?'Bỏ đánh dấu ':'Đánh dấu ')+item.r);
   bookmark.setAttribute('aria-pressed',saved);
   title.append(el('small','','#'+item.n+' · L'+(item.level+1)+' · '+cats[item.c]),bookmark);
   card.append(title,el('h3','',item.r),el('p','',item.d));
   if(item.same)card.append(el('small','','Cùng địa chỉ gốc với #'+item.same));
   if(item.status==='related')card.append(el('small','','Kho liên quan · '+item.target));
   const url=item.url||'https://github.com/search?type=repositories&q='+encodeURIComponent(item.r.split('/').at(-1));
   const link=linkTo({url,title:item.r,by:catalogLabels[item.status]},item.url?'Mở nguồn':'Tìm lại');
   foot.append(el('span',item.status,catalogLabels[item.status]),link);
   card.append(foot);cards.append(card);
 }
 function move(inc){shelfPage+=inc;renderCatalog();$('catalogSummary').scrollIntoView({block:'start'})}
 const prev=button('',()=>move(-1),'','left','Trang nguồn trước'),next=button('',()=>move(1),'','right','Trang nguồn sau');
 prev.disabled=shelfPage===0;next.disabled=shelfPage+1>=pages;
 $('catalogPager').replaceChildren(prev,el('span','',(shelfPage+1)+' / '+pages),next);
}
function refreshCatalog(){shelfPage=0;renderCatalog()}
$('layer').onchange=()=>{categoryOptions();refreshCatalog()};
$('category').onchange=$('quality').onchange=$('findRepo').oninput=refreshCatalog;
$('catalogReset').onclick=()=>{$('findRepo').value=$('quality').value=$('layer').value='';categoryOptions();refreshCatalog()};
$('catalogCsv').onclick=()=>{
 const quote=value=>'"'+String(value??'').replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"';
 const data=[['STT','Nguồn','Tầng','Chủ đề','Mô tả tham khảo','Trạng thái','Kho đích','Địa chỉ tham khảo','Cùng địa chỉ với','Đánh dấu','Ngày kiểm tra'],
 ...currentList.map(r=>[r.n,r.r,layers[r.level][0],cats[r.c],r.d,catalogLabels[r.status],r.target||'',r.url||'',r.same||'',shelf.has(r.n)?'Có':'',checked])];
 download('goNom-ma-nguon.csv','\uFEFF'+data.map(row=>row.map(quote).join(',')).join('\r\n'));
};

const pages={nguon:['Mã nguồn dùng chung','Tìm tài nguyên Hán Nôm theo 7 tầng kiến trúc và 17 chủ đề.'],go:['Bộ gõ Hán Nôm','Nhập âm Quốc ngữ hoặc mặt chữ để tìm, xem cấu tạo và soạn văn bản.'],kho:['Kho Hán Nôm','Tra chữ, tìm âm đọc và lần theo dấu chữ trong từng tác phẩm.'],hoc:['Cấu tạo chữ','Phân biệt chữ Hán, chữ Hán mượn dùng và chữ Nôm tự tạo.'],tai:['Tải goNôm','Một bộ dữ liệu cho trình duyệt và Windows.']};
function navigate(){
 const next=location.hash.slice(1);
 route=Object.hasOwn(pages,next)?next:'go';
 [$('title').textContent,$('lead').textContent]=pages[route];
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+route));
 $('sources').hidden=route!=='nguon';
 if(route==='nguon')renderCatalog();
 $('workspace').hidden=!['go','kho'].includes(route);$('learn').hidden=route!=='hoc';$('downloads').hidden=route!=='tai';$('library').hidden=route!=='kho';
 document.querySelector('.editor').hidden=route==='kho';
 $('jumpLibrary').hidden=route!=='kho';
 $('scope').hidden=route!=='kho';
 document.body.dataset.view=route;
 if(route!=='kho')work.value='';
 $('insert').textContent=route==='go'?'Chèn chữ':'Chèn vào bản gõ';$('insert').prepend(icon('plus'));
 if(!$('workspace').hidden)render(items[cursor]?.id);
 window.scrollTo(0,0);
}
$('jumpLibrary').onclick=()=>$('library').scrollIntoView({block:'start'});
window.onhashchange=navigate;
$('openTab').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('index.html')+location.hash});
$('push').onclick=async()=>{
 const t=editor.value||items[cursor]?.c;
 if(!t)return tell('Chưa có chữ để chèn');
 try{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},args:[t],func:function(text){
   const a=document.activeElement;
   if(!a||a.disabled||a.readOnly)return false;
   if(a instanceof HTMLTextAreaElement||(a instanceof HTMLInputElement&&['search','text','url','tel'].includes(a.type))){
     const s=a.selectionStart,e=a.selectionEnd;
     if(a.maxLength>=0&&a.value.length-(e-s)+text.length>a.maxLength)return false;
     a.setRangeText(text,s,e,'end');
     a.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:text}));return true;
   }
   if(a.isContentEditable)return document.execCommand('insertText',false,text);
   return false;
 }});
 if(r.result){tell('Đã chèn vào trang');return}
 }catch{}
 tell('Hãy đặt con trỏ tại ô văn bản hoặc dùng Sao chép.');
};
const repo='https://github.com/Base27-CVNSS/goNom';
all('[data-download]').forEach(a=>a.href=repo+'/releases/latest/download/'+a.dataset.download);
$('winLink').href=repo+'/releases/latest/download/goNom-Windows-x64.zip';
async function loadDict(source){
 $('fetchDict').disabled=true;$('dictStatus').textContent='Đang đọc dữ liệu…';
 try{
  const rows=await source();
  G.mergeCV(rows);render();
  let cached=true;try{await CVNSS.cache(rows)}catch{cached=false}
  $('dictStatus').textContent=rows.length.toLocaleString('vi')+' mục CVNSS · '+(cached?'Đã lưu ngoại tuyến':'Chỉ có trong phiên này');
 }catch(err){$('dictStatus').textContent=err.message}
 finally{$('fetchDict').disabled=false}
}
$('fetchDict').onclick=()=>loadDict(CVNSS.fetchRows);
$('importDict').onchange=async e=>{
 const f=e.target.files[0];if(f&&f.size<=20000000)await loadDict(async()=>CVNSS.parse(await f.text()));else tell('Tệp vượt quá 20 MB');e.target.value='';
};
changed();refreshMarks();navigate();
CVNSS.cache().then(rows=>{if(rows&&!G.online.size){G.mergeCV(rows);render(items[cursor]?.id);$('dictStatus').textContent=rows.length.toLocaleString('vi')+' mục CVNSS · Đã lưu ngoại tuyến'}}).catch(()=>{});
$('status').textContent='Dữ liệu tại máy';
if(!isExt&&location.protocol!=='file:'&&'serviceWorker' in navigator){
 $('status').textContent='Đang lưu ngoại tuyến…';
 navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('status').textContent='Sẵn sàng ngoại tuyến'}).catch(()=>{$('status').textContent='Chưa lưu ngoại tuyến'});
}
})();
