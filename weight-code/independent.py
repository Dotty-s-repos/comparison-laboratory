import json,itertools
from pathlib import Path
nets=json.loads((Path(__file__).parent/'networks.json').read_text())
checks=0
for c in nets:
 n=c['n']
 for bits in itertools.product([False,True],repeat=n):
  v=[]
  for g in c['nodes']:
   op=g['op']
   if op=='C': value=bool(g['v'])
   elif op=='I': value=bits[g['i']]
   elif op=='AND': value=v[g['a']] and v[g['b']]
   elif op=='OR': value=v[g['a']] or v[g['b']]
   elif op=='NOT': value=not v[g['a']]
   else: raise ValueError(op)
   v.append(value)
  assert [v[o['gate']] for o in c['outputs']]==[not x for x in bits];checks+=n
  for b in c['bits']:
   assert v[b['inverted']]==(not bool(sum(bits)&(1<<b['j'])));checks+=1
  for o in c['outputs']:
   for t in o['terms']:
    assert v[t['gate']]==(not bits[o['i']] and sum(bits)==t['w']);checks+=1
 used=set()
 def mark(i):
  if i in used:return
  used.add(i);g=c['nodes'][i]
  for p in ('a','b'):
   if p in g:mark(g[p])
 for o in c['outputs']:mark(o['gate'])
 assert used==set(c['used']);checks+=1
 for op in ('AND','OR','NOT'):
  assert sum(c['nodes'][i]['op']==op for i in used)==c['counts'][op];checks+=1
 assert c['counts']['NOT']==n.bit_length();checks+=1
print('Independent DAG checks:',checks)
