"""Independent integer enumeration. All coordinates are doubled meter units."""
import json
from itertools import product
from pathlib import Path
P=Path(__file__).parent
records=[]
for linked,budget in product((False,True),range(7)):
    states=[(a,b) for a,b in product(range(7),repeat=2) if a+b<=budget and (not linked or a==b)]
    steady={(4*a+2*b,2*a+4*b) for a,b in states}
    pair={}
    for (a,b),(c,d) in product(states,repeat=2):
        key=(2*(a+c)+b+d,a+c+2*(b+d))
        pair.setdefault(key,0)
        pair[key]+=1
    assert steady<=pair.keys()
    records.append(dict(linked=linked,budget=budget,states=len(states),
                        steady=sorted(map(list,steady)),
                        pairs=[[x,y,n] for (x,y),n in sorted(pair.items())]))
(P/'oracle.json').write_text(json.dumps(records,separators=(',',':'))+'\n')
print('settings:',len(records),'steady:',len(records[-2]['steady']))
for rec in records:
    if rec['budget']==6:
        print(rec['linked'],rec['states'],len(rec['steady']),len(rec['pairs']),sum(p[2] for p in rec['pairs']))
