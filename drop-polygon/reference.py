"""Independent straight-edge boundary integral for the exact mapped outline.
For p(t)=a+t(b-a), q=f(t)p and q cross q' = f^2 (p cross p').
Integrating each exact edge gives original cross(a,b) + R^2 * angle change.
The total angle is 0 outside or 2*pi around the excluded origin.
"""
import math, json
from pathlib import Path
RECTS={'side':[(75,-36),(145,-36),(145,36),(75,36)],'around':[(-70,-36),(70,-36),(70,36),(-70,36)]}
def exact_outline(rect,r):
    terms=[]
    for (x,y),(u,v) in zip(rect,rect[1:]+rect[:1]):
        cross=x*v-y*u
        angle=math.atan2(cross,x*u+y*v)
        terms.append((cross + r*r*angle)/2)
    return math.fsum(terms)
def perimeter(rect,n,r):
    # Separate independent component sampling based on edge fractions and radial angle.
    pts=[]
    for a,b in zip(rect,rect[1:]+rect[:1]):
        for j in range(n):
            t=j/n
            x=(1-t)*a[0]+t*b[0];y=(1-t)*a[1]+t*b[1]
            theta=math.atan2(y,x);dist=math.sqrt(x*x+y*y+r*r)
            pts.append((dist*math.cos(theta),dist*math.sin(theta)))
    return pts
def area(pts):
    # An algebraically equivalent trapezoidal line integral: -∮ y dx.
    return -math.fsum((b[0]-a[0])*(a[1]+b[1])/2 for a,b in zip(pts,pts[1:]+pts[:1]))
if __name__=='__main__':
    results=[]
    for shape,rect in RECTS.items():
        initial=(max(p[0] for p in rect)-min(p[0] for p in rect))*(max(p[1] for p in rect)-min(p[1] for p in rect))
        for r in range(36):
            hole=math.pi*r*r if shape=='around' else 0
            exact=exact_outline(rect,r)
            assert abs(exact-hole-initial)<1e-10
            for n in (1,2,4,8,16,32,64,128):
                outer=area(perimeter(rect,n,r));material=outer-hole
                results.append(dict(shape=shape,r=r,n=n,initial=initial,outline=outer,hole=hole,material=material,error=100*(material-initial)/initial,exact=exact))
    Path(__file__).with_name('fixtures.json').write_text(json.dumps(results,separators=(',',':'))+'\n')
    print(f'{len(results)} independently integrated boundary cases')
