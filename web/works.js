/* IDs are stable and correspond to the editorial index. Locations use the numbering
   of each edition, or a one-based count of rows in the linked source. */
'use strict';
globalThis.GoNomWorks=(()=>{
 const wiki=n=>'https://vi.wikisource.org/w/index.php?oldid='+n;
 const foundation='https://www.nomfoundation.org/nom-tools/Tu-Dien-Chu-Nom-Dan_Giai';
 const jade='https://nghiencuuquocte.org/2024/08/23/220-nam-quoc-hieu-viet-nam-va-doi-dieu-thao-luan/';
 const works=[];
 function add(title,by,unit,url,edition='',group=title){
   works.push({title,by,unit,url,edition,group});
 }
 for(const [version,no] of [['Liễu Văn Đường 1871',95518],['Kinh Tự Đức 1870',95519],['Kiều Oánh Mậu 1902',95522],['Duy Minh Thị 1872',95521]])
   add('Truyện Kiều','Nguyễn Du','câu',wiki(no),version);
 add('Chinh phụ ngâm','Đặng Trần Côn · bản diễn Nôm','câu',wiki(206698),'Bản Wikisource ghi Đoàn Thị Điểm');
 add('Bình Ngô đại cáo','Nguyễn Trãi','dòng',wiki(205842),'Từ dòng mở đầu Đại thiên hành hóa');
 add('Hịch tướng sĩ','Trần Quốc Tuấn','dòng',wiki(192240),'Dụ chư tỳ tướng hịch văn');
 add('Cáo tật thị chúng','Mãn Giác','câu',wiki(203812));
 add('Nam quốc sơn hà','Khuyết danh','câu',wiki(206534));
 add('Chiếu dời đô','Lý Công Uẩn','đoạn',wiki(115831),'Thiên đô chiếu');
 add('Bánh trôi nước','Hồ Xuân Hương','câu',wiki(76694),'Thơ Hồ Xuân Hương, NXB Văn học, 1995');
 add('Các Thánh truyện','J. Maiorica chủ biên · 1646','ví dụ','https://nomfoundation.org/Conf2006/NQHong_GiaithuyetNom.pdf','Nguyễn Quang Hồng dẫn mục 末');
 for(const name of ['Hà Trung yên vũ','Ải Lĩnh xuân vân'])
   add(name,'Nguyễn Phúc Chu · thơ đề trên đồ sứ','câu',jade,'Cách hiểu 越南 trong câu còn được thảo luận','Thơ Nguyễn Phúc Chu');
 for(const [i,name] of ['Ngọc âm','Ức Trai','Hồng Đức','Thiên Nam','Phan Trần','Huấn tục','Thạch Sanh'].entries()){
   const url=i<4?foundation+'/Tu-Dien-Chu-Nom-Dan_Giai?nom=%F0%A1%97%B6&radicalNum=37&strokeCt=4&uiLang=en':foundation+'?nom=%F0%A0%8A%9B&radicalNum=9&strokeCt=8&uiLang=en';
   add(name,'Tự điển chữ Nôm dẫn giải','tờ',url,'Nguyễn Quang Hồng · theo tên viết tắt trong tự điển','Tự điển chữ Nôm dẫn giải');
 }
 const {where,exact,sounds}=NOM_EVIDENCE;
 const base='https://github.com/Base27-CVNSS/goNom/blob/58c3999a1060c8041c508960f826617261cdb535/';
 const files=[
   ['Chú giải goNôm','data/notes.tsv'],['Nomkey','ref/nomkey/priority.tsv'],['Nomkey','ref/nomkey/words.tsv'],
   ['Nomkey','ref/nomkey/phrases.tsv'],['goNom · Rime','raw-data/combined-list.csv'],['Thu Trâm','data/hanviet.tsv'],['Kai Hanzi','data/kai.json']
 ];
 const refs=(o,k)=>Object.hasOwn(o,k)?o[k]:[];
 function source(x){
   const code=where[x.pos],file=files[code&7],line=code>>3;
   if(code!==undefined&&file){
     const [title,path]=file;
     return {title,place:line?'dòng '+line:'mục '+x.c,url:base+path+(line?'?plain=1#L'+line:''),by:path};
   }
   if(x.b&128)return {title:'CVNSS',place:'mục '+x.c,url:'https://huggingface.co/spaces/CVNSS/tudienHanViet',by:'Từ điển đã nạp'};
   if(x.b&256)return {title:'Nomkey',place:'mã gõ',url:base+'ref/nomkey/codes.tsv',by:'codes.tsv'};
   return null;
 }
 const matches=x=>refs(exact,x.id);
 const soundsLike=x=>refs(sounds,x.r);
 function location([id,...places]){
   const w=works[id];
   return {...w,place:w.unit+' '+places.join(', '),id};
 }
 function get(x,work=''){
   const hits=matches(x).map(location);
   if(work)hits.sort((a,b)=>Number(b.group===work)-Number(a.group===work));
   const readings=soundsLike(x).filter(([id])=>!hits.some(h=>h.id===id)).map(location);
   return {hits,readings,dict:source(x)};
 }
 const groups=[...new Set(works.filter((_,i)=>i!==10).map(x=>x.group))];
 function inWork(x,work){return matches(x).some(([i])=>works[i].group===work)}
 return {get,works,groups,inWork,matches,soundsLike};
})();
