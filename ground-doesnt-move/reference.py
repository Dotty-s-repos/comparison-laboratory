"""Independent integer geometry check: test 48×32 subdivisions per view."""
import json
from pathlib import Path
from fractions import Fraction
g=(4,4,5,5,4,3,3,4,4,5,5,4)
boxes={'overview':(0,0,12,8),'west':(0,2,6,4),'middle':(3,2,6,4),'east':(6,2,6,4)}
out=[]
for v,(left,top,w,h) in boxes.items():
 for i in range(48):
  for j in range(32):
   # exact cell centers, no binary boundary ambiguities.
   u,vv=Fraction(2*i+1,96),Fraction(2*j+1,64)
   x=int(left+w*u); y=top+h*vv
   zone='sky' if y<g[x] else 'ground' if y<g[x]+1 else 'under soil'
   out.append([v,i,j,x,zone])
Path(__file__).with_name('reference.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(len(out),'independent coordinate results')
