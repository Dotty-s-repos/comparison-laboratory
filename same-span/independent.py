from fractions import Fraction
from itertools import combinations
import json
pairs=list(combinations(range(12,73),2))
# Independent brute enumeration of all ordered pair-of-pair layouts.
g={}
total=0
for a,b in pairs:
 for c,d in pairs:
  if a+b!=c+d:continue
  total+=1
  g.setdefault(a+b,[]).append((Fraction(b*d,a*c),(a,b,c,d)))
assert total==36920
out={}
for k in [0,*range(25,144)]:
 q=[x for v in g.values() for x in v] if k==0 else g.get(k,[])
 for t in [4,6,8,9,10,12,15,16,18,20,25,30,36]:
  exact=[s for r,s in q if r==t]
  err=min((abs(r-t) for r,s in q),default=None)
  near=[s for r,s in q if abs(r-t)==err]
  out[f'{t},{k}']={'total':len(q),'exact':exact,'nearest':near,'error':str(err) if err is not None else None}
print('verified',len(pairs)**2,'ordered layouts;',total,'equal-span; queries',len(out))
for k in ['12,80','20,0','20,84']:print(k,out[k])
with open('oracle.json','w') as f:json.dump(out,f,separators=(',',':'))
