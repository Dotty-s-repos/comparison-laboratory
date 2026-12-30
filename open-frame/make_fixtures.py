from pathlib import Path
import json, math
d=Path(__file__).resolve().parent
r=json.loads((d/"report.json").read_text())
# Independent local formula for every frame in the all-strike ceiling witness.
# With an open frame at f, its value is s, two previous frames lose known bonuses,
# the rest score 30. No flat-roll scan like the viewer.
rows=[]
for f in range(1,11):
 for s in range(10):
  for a in range(s+1):
   b=s-a;points=[];cum=[];total=0
   for i in range(1,11):
    p=s if i==f else 10+s if i==f-1 else 20+a if i==f-2 else 30
    total+=p;points.append(p);cum.append(total)
   rows.append({"f":f,"s":s,"a":a,"b":b,"points":points,"cumulative":cum,"ceiling":total,
     "positions":[270+s,250+2*s]+[240+2*s+a]*8})
chart=[{"score":i,"count":n,"formatted":f"{int(n):,}","x":48+i*580/300,"y":216-206*math.log10(int(n))/18} for i,n in enumerate(r["countsByScore"])]
(d/"fixtures.json").write_text(json.dumps({"cases":rows,"chart":chart},separators=(",",":"))+"\n")
