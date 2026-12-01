import json,sys,re
sys.path.insert(0,'.')
src=open('ex.py').read(); exec(src[src.index('def tpl'):src.index('K=[')])
D=json.load(open('b3/zh-src.json'))
import opencc; cc=opencc.OpenCC('t2s')
T={}
def S(page):
    if page not in T: T[page]=cc.convert(clean(D[page]['text']))
    return T[page]
def show(page, a, w=300):
    t=S(page); i=t.find(a)
    print('##',page,'|',a,'@',i,'|', t[i:i+w].replace('\n','⏎') if i>=0 else 'NOTFOUND')
for line in sys.stdin:
    if line.strip():
        p,a,*w=line.rstrip('\n').split('|'); show(p,a,int(w[0]) if w else 300)
