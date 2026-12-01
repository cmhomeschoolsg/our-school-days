import json,sys
P=set('为长相乘好少数重将传间度见行中曾还发解难恶处降朝和王父遗说骑夫冠着便应当几要观正载藏乐率屏露禁差奇卷参落省识舍胜'+'更宿系散种调空朝倒钻吐')
for k in sys.argv[1:]:
  for it in json.load(open('items_'+k+'.json')):
    out=[]
    for para in it['orig']:
      txt=''.join(c for c,_ in para)
      for i,(c,p) in enumerate(para):
        if c in P: out.append(txt[max(0,i-2):i+3]+':'+p)
    print('##',it['title'],' | '.join(out))
