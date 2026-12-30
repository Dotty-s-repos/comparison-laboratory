"""Independent numerical integration of the area, with high-order Simpson quadrature."""
from pathlib import Path
import json,math
out=[]
def simpson(fn,a,b,n=1024):
 d=(b-a)/n
 return d/3*math.fsum(fn(a+i*d)*(1 if i==0 or i==n else 4 if i%2 else 2) for i in range(n+1))
for half in (2,5,10):
 for lat in range(-70,71):
  lo=math.radians(lat-half);hi=math.radians(lat+half);p=math.radians(lat)
  # Calculate width by dividing the equatorial spherical strip integral by the displaced strip.
  equator=simpson(math.cos,math.radians(-half),math.radians(half))*math.radians(12)
  sphere=simpson(math.cos,lo,hi)
  width=equator/sphere
  for m,dy in [('mercator',lambda y:1/math.cos(y)),('plate',lambda y:1),('equal',math.cos)]:
   height=simpson(dy,lo,hi);area=width*height
   out.append([lat,half,m,width,equator,height,area,area/equator,dy(p)/math.cos(p)])
Path('oracle.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(len(out),'independent integrated cases')
