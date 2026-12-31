"""Generate static, network-free indexes. No remote code is executed."""
from pathlib import Path
from collections import defaultdict
import csv, json, sys, re, unicodedata as ud, hashlib
root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'ref/gonome/gonome'))
from build_aliases import forms

def lines(p):
    return (root/p).read_text(encoding='utf-8-sig').splitlines()

def dump(o):
    return json.dumps(o,ensure_ascii=False,separators=(',',':'))

def emit(p,variable,rows):
    (root/'web'/p).write_text('globalThis.'+variable+'='+dump(rows)+';\n',encoding='utf-8')

def norm(v):
    return ud.normalize('NFC',v.strip().lower())

def source(o,k,v):
    if v and v not in o[k]:o[k].append(v)

def syllable(code):
    if code in spells:return spells[code]
    if code[-1:] not in 'zsrfxj':return None
    # Resolve rare Rime keys that are absent from the syllable list.
    base=code[:-1]
    for old,new in [('dd','đ'),('aw','ă'),('aa','â'),('ee','ê'),('oo','ô'),('ow','ơ'),('uw','ư')]:
        base=base.replace(old,new)
    if not re.fullmatch('[a-zăâêôơưđ]+',base):return None
    vowels=[i for i,c in enumerate(base) if c in 'aeiouyăâêôơư']
    if len(vowels)>1 and base.startswith(('qu','gi')):vowels=vowels[1:]
    if not vowels:return None
    main=[i for i in vowels if base[i] in 'ăâêôơư']
    idx=main[-1] if main else vowels[int(len(vowels)>1 and (len(vowels)==3 or vowels[-1]<len(base)-1))]
    mark=dict(zip('zsrfxj',['','\u0301','\u0309','\u0300','\u0303','\u0323']))[code[-1]]
    v=norm(base[:idx+1]+mark+base[idx+1:])
    return v if forms(v)[1]+('z' if not mark else '')==code else None

spells={}
for line in lines('lua/hannom-telex-syllables.tsv'):
    if line.startswith('#') or not line:continue
    key,reading,rank=line.split('\t')
    canonical=forms(reading)[1]
    if canonical:spells.setdefault(canonical+('' if canonical[-1] in 'sfrxj' else 'z'),norm(reading))

pairs={}
places={}
# Preserve original line numbers. A negative location distinguishes the HV field of a note.
def add(r,c,s,line=0):
    if not r or not c:return
    key=(norm(r),c)  # do not normalize CJK compatibility forms or selectors
    pairs[key]=pairs.get(key,0)|s
    if key not in places or (s!=1 and places[key][0]==1):places[key]=(s,line)

notes={}
han={}
han_line={}
for loc,line in enumerate(lines('data/notes.tsv'),1):
    if line.startswith('#') or not line:continue
    c,r,kind,hv,meaning,explain,src=line.split('|')
    notes[c+'|'+r]=[kind,hv,meaning,explain,src]
    if hv:han[c]=[hv,meaning];han_line[c]=loc
    add(r,c,1,loc)
for p,bit in [('priority',2),('words',4),('phrases',8)]:
    for loc,line in enumerate(lines('ref/nomkey/'+p+'.tsv'),1):
        r,chars=line.split('\t')
        for c in chars.split():add(r,c,bit,loc)
unresolved=[]
for loc,(char,key,rank) in enumerate(csv.reader(lines('raw-data/combined-list.csv')),1):
    char=char.strip().removesuffix('z') if char.strip().endswith('𡄰z') else char.strip()
    if char=='中國' and key=='trungz quoócz':key='trungz quoocs'
    if char=='省井' and key=='tinhr':
        unresolved.append([char,key]);continue
    seq=[syllable(w) for w in key.split()]
    if not seq or None in seq:
        unresolved.append([char,key]);continue
    add(' '.join(seq),char,16,loc)
kai=json.loads((root/'data/kai.json').read_text(encoding='utf8'))
catalog=json.loads((root/'data/catalog.json').read_text(encoding='utf8'))
hv=defaultdict(list)
for loc,line in enumerate(lines('data/hanviet.tsv'),1):
    c,rs=line.split('\t')
    for r in rs.split(','):
        if norm(r).isalpha():
            source(hv,c,norm(r));add(r,c,32,loc)
for c,(rs,m) in kai.items():
    for r in re.split('[,/]',rs):
        if norm(r).isalpha():add(r,c,64)
for c,(rs,m) in han.items():
    for r in rs.split(','):add(r,c,1,-han_line[c])
attested=json.loads((root/'data/attestations.json').read_text(encoding='utf8'))
for key,refs in attested['exact'].items():
    c,r=key.split('|')
    if (r,c) not in pairs:add(r,c,512)
    assert refs and len(c)==len(r.split()),key
# Pack the source file number in the low three bits. Keep a single aligned entry for each pair.
where=[abs(line)*8+bit.bit_length()-1 if bit!=512 else 7 for bit,line in places.values()]
assert list(places)==list(pairs)
emit('evidence.js','NOM_EVIDENCE',dict(where=where,**attested))
aliases=defaultdict(list)
for reading,c in pairs:
    for token in reading.split():
        vni,t=forms(token)
        if t:
            for s in sorted(vni|{t,t.replace('uwow','uow')}):
                if s!=token:source(aliases,s,token)
            if t[-1] in 'sfjrx':
                for i in range(1,len(t)-1):
                    if t[i-1] in 'aeiouwy':source(aliases,t[:i]+t[-1]+t[i:-1],token)
            else:source(aliases,t+'z',token)
codes=dict(line.split('\t') for line in lines('ref/nomkey/codes.tsv'))
en={}
for line in lines('data/kDefinition.txt'):
    cp,desc=line.split('\t')
    if '..' not in cp:en[chr(int(cp,16))]=desc
cv=defaultdict(list)
for line in lines('data/cv.txt'):
    trad,simp,rest=line.split(' ',2)
    for c in (trad,simp):
        source(cv,c,rest.split('] /',1)[1].rstrip('/').replace('/',' · '))
emit('cv.js','NOM_CV',cv)
emit('codes.js','NOM_CODES',codes)
emit('meta.js','NOM_META',dict(kai=kai,catalog=catalog,han=han,hv=hv,en=en,notes=notes))
emit('words.js','NOM_WORDS',dict(rows=[[r,c,b] for (r,c),b in pairs.items()],aliases=aliases))
stats={'pairs':len(pairs),'single':sum(' ' not in r for r,c in pairs),'phrases':sum(' ' in r for r,c in pairs),'chars':len({c for r,c in pairs if ' ' not in r}),'notes':len(notes),'hv':len(hv),'cv':len(cv),'skipped':len(unresolved)}
stats['attested']=len(attested['exact'])
stats['attestedPhrases']=sum(' ' in k for k in attested['exact'])
stats['readingOnly']=sum(r in attested['sounds'] and c+'|'+r not in attested['exact'] for r,c in pairs)
stats['dictionaryOnly']=len(pairs)-stats['attested']-stats['readingOnly']
print(stats,unresolved[:5])
(root/'data/report.json').write_text(dump(stats)+'\n',encoding='utf8')
(root/'data/unresolved.json').write_text(dump(unresolved)+'\n',encoding='utf8')
