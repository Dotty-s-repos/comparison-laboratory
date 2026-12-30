"""Independent explicit trees and chronological adjacent-pair orders."""
from itertools import product
from collections import Counter
import json, math
from pathlib import Path
def mix(a,b):
    weights=[0,0,0]
    for ink,amount in [a,b]: weights[ink]+=amount
    nonzero=[(i,w) for i,w in enumerate(weights) if w]
    if not nonzero:return (0,0)
    if len(nonzero)==1:return nonzero[0]
    (i,x),(j,y)=nonzero
    return (i,x-y) if x>y else (j,y-x) if y>x else (0,0)
def trees(q):
    if len(q)==1:yield q[0];return
    for split in range(1,len(q)):
        for a in trees(q[:split]):
            for b in trees(q[split:]):yield mix(a,b)
def orders(q):
    if len(q)==1:yield q[0];return
    for i in range(len(q)-1):yield from orders(q[:i]+(mix(q[i],q[i+1]),)+q[i+2:])
fixtures=[]
def check(q):
    t=Counter(trees(q));s=Counter(orders(q))
    assert sum(t.values())==math.comb(2*(len(q)-1),len(q)-1)//len(q)
    assert sum(s.values())==math.factorial(len(q)-1)
    fixtures.append([q,[[k,t[k],s[k]] for k in sorted(t)]])
for n in range(1,6):
    for q in product([(0,1),(1,1),(2,1),(0,2)],repeat=n):check(q)
# Source cards and an extra eight-pile fixture.
cards=[[(0,1),(1,1),(2,1)],[(0,3),(1,2),(2,2),(0,1)],[(2,3),(0,2),(1,3),(2,1),(0,2)],[(0,1),(1,3),(2,2),(0,2),(1,1),(2,1)],[(2,2),(1,1),(0,3),(2,1),(1,2),(0,1),(2,2)],[(0,1),(1,2),(2,3),(0,4),(1,1),(2,1),(0,2),(1,2)]]
for q in cards:check(tuple(q))
Path('fixtures.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
print(len(fixtures),'fixtures',sum(sum(x[1] for x in f[1]) for f in fixtures),'trees',sum(sum(x[2] for x in f[1]) for f in fixtures),'schedules')
for q,rows in fixtures[-6:]:print(q,rows)
