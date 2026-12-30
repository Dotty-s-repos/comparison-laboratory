"""Independent Decimal transfer-function oracle and integer-state census."""
from decimal import Decimal as D,localcontext,ROUND_HALF_UP
from functools import lru_cache
from fractions import Fraction
from itertools import product
from pathlib import Path
import json,hashlib
P=Path(__file__).parent
floors={'black':(0,0,0),'moon':(200,400,800),'paper':(1200,600,200)}
@lru_cache(None)
def encode(n,d):
 with localcontext() as c:
  c.prec=40;x=max(D(0),min(D(1),D(n)/D(d)))
  g=x*D('12.92') if x<=D('.0031308') else D('1.055')*x**(D(5)/D(12))-D('.055')
  return int((g*255).to_integral_value(rounding=ROUND_HALF_UP))
def line(x,p,b):
 em=tuple(v*p for v in x);scr=tuple(a+v for a,v in zip(em,floors[b]));s=sum(em);m=max(em)
 rgb=tuple(encode(v,10000) for v in scr);norm=tuple(encode(v,m) for v in em) if m else None
 # Exact ratio numerator and denominator after simplification.
 ratio=[str(Fraction(v,s)) for v in em] if s else None
 return [list(x),p,b,list(em),list(scr),list(rgb),list(norm) if norm else None,ratio,[v>10000 for v in scr],sum(a*v for a,v in zip(em,(2126,7152,722)))]
def main():
 keys=hashlib.sha256();counts={};n=0;zero=0;over=0
 for x in product(range(0,101,10),repeat=3):
  for p in (0,1,25,50,100,150,200):
   for b in floors:
    row=line(x,p,b);keys.update((json.dumps(row,separators=(',',':'))+'\n').encode());n+=1;zero+=sum(row[3])==0;over+=any(row[8])
    if b=='black' and p in (100,200):counts.setdefault(p,set()).add(tuple(row[5]))
 enc=[encode(i,10000) for i in range(0,21201)]
 assert len(counts[100])==1331 and len(counts[200])==216
 d=dict(n=n,zero=zero,clipped=over,hash=keys.hexdigest(),encode=enc,colorsAt100=len(counts[100]),colorsAt200=len(counts[200]))
 (P/'oracle.json').write_text(json.dumps(d,separators=(',',':'))+'\n')
 print({k:v for k,v in d.items() if k!='encode'})
if __name__=='__main__':main()
