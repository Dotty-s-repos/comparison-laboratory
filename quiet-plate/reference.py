"""Independent direct field on a 15×15 interior grid, compared against JS.
Uses precomputed sine vectors and outer products; analytic energy from orthogonality."""
import math,json
from pathlib import Path
vectors={m:[math.sin(math.pi*m*i/16) for i in range(1,16)] for m in range(1,7)}
fixtures=[]
for m,xv in vectors.items():
 for n,yv in vectors.items():
  f=[xv[x]*yv[y] for y in range(15) for x in range(15)]
  g=[yv[x]*xv[y] for y in range(15) for x in range(15)]
  for deg in range(-90,91,5):
   a,b=math.cos(math.radians(deg)),math.sin(math.radians(deg))
   vals=[a*u+b*v for u,v in zip(f,g)]
   e=sum(t*t for t in vals)/64
   expect=(a+b)**2 if m==n else 1.0
   assert abs(e-expect)<1e-12
   fixtures.append([m,n,deg,e,sum(abs(t)<1e-10 for t in vals)])
Path('reference.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
print(len(fixtures),'direct energy/node-count fixtures')
