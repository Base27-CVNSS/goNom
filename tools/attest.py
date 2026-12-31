"""Optional editorial step. python tools/attest.py PATH/lines.tsv
Four UTF-8 columns: edition id, source line label, diplomatic text, romanization.
The input is a local alignment, never packaged or needed for the ordinary build.
"""
from pathlib import Path
from collections import defaultdict, Counter
import unicodedata as ud, json, re, sys
root=Path(__file__).resolve().parents[1]
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
words=json.loads((root/'web/words.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))['rows']
pairs={c+'|'+r for r,c,_ in words}
readings={r for r,c,_ in words}
extra=set('bể dâu|thúy kiều|thuý kiều|thúy vân|thuý vân|chữ tài|chữ mệnh|người ta|trời đất|trăm năm|hồng nhan|hồng quần|má hồng|tiếng trống|trường thành|bạc mệnh|đoạn trường|kim trọng|thiên thư|sơn hà|nam quốc|nam quốc sơn hà|đại việt|nhân nghĩa|thiên mệnh|dân chí|đại la|đại la thành|vạn thế|thiên địa|giang sơn|cố đô|bất hủ|tướng sĩ|mai cốt cách|tuyết tinh thần|tấm lòng|nước non|tài sắc|tiểu kiều|trời xanh|mặt trời|con mắt|linh hồn|thái bình|an dân'.split('|'))
exact=defaultdict(dict); sounds=defaultdict(dict)
def hit(bucket,key,book,loc):
    slots=bucket[key].setdefault(book,[])
    if loc not in slots and len(slots)<3:slots.append(loc)
def ideograph(c):return 0x3400<=ord(c)<=0x9fff or 0x20000<=ord(c)<=0x323af or 0xf900<=ord(c)<=0xfaff
def lookup_text(book,n,a,b):
    # Split into Unicode scalars, keeping unencoded placeholders in position.
    face=[x for x in a if not x.isspace() and ud.category(x)[0]!='P']
    b=ud.normalize('NFC',b).lower()
    tokens=list(re.finditer(r'[^\W\d_]+',b))
    syllables=[m.group() for m in tokens]
    ok=len(face)==len(tokens) and len(face)>0
    if ok:
        known=sum(c+'|'+r in pairs for c,r in zip(face,syllables))
        # Reject a dubious alignment even if both columns have the same length.
        ok=known>=max(2,len(face)*0.50)
    if ok:counts[book]+=1
    for i in range(len(tokens)):
        for j in range(i+1,min(i+max_len,len(tokens))+1):
            if j>i+1 and re.search(r'[^\s⁃–-]',b[tokens[j-2].end():tokens[j-1].start()]):break
            reading=' '.join(syllables[i:j])
            if reading not in permitted:continue
            hit(sounds,reading,book,n)
            if ok and all(ideograph(c) for c in face[i:j]):
                key=''.join(face[i:j])+'|'+reading
                if key in pairs or reading in extra:hit(exact,key,book,n)
counts=Counter()
permitted=readings|extra
max_len=max(len(r.split()) for r in readings|extra)
for row in Path(sys.argv[1]).read_text(encoding='utf8').splitlines():
    k,n,a,b=row.split('\t')
    lookup_text(int(k),n,a,b)
for key,loc in [('末|mắt','“con mắt”'),('末|mặt','“mặt trời”'),('末|mất','“kẻo mất”'),('昆末|con mắt','“con mắt”'),('末俼|mặt trời','“mặt trời”'),('灵魂|linh hồn','“linh hồn tôi”')]:hit(exact,key,11,loc)
for k,n in [(12,'7'),(13,'1')]:hit(exact,'越南|việt nam',k,n)
for k,loc in enumerate(['5b','68b','13a','82b']):hit(exact,'𡗶|trời',14+k,loc)
for k,loc in enumerate(['2b','12a','13b']):hit(exact,'𠊛|người',18+k,loc)
def pack(table):return {key:[[b,*ls] for b,ls in sorted(v.items())] for key,v in table.items()}
print('Aligned lines',counts)
print('Review',sorted(k for k in exact if k not in pairs))
print('Exact pairs',len(exact),'phrases',sum(' ' in k for k in exact),'romanizations',len(sounds))
(root/'data/attestations.json').write_text(dump(dict(exact=pack(exact),sounds=pack(sounds)))+'\n',encoding='utf8')
