import json,sys
P=set(sys.argv[2])
for it in json.load(open('items_'+sys.argv[1]+'.json')):
    out=[]
    for para in it['bai']:
      txt=''.join(c for c,_ in para)
      for i,(c,p) in enumerate(para):
        if c in P: out.append(txt[max(0,i-2):i+3]+':'+p)
    print('##',it['title'],' | '.join(out))
