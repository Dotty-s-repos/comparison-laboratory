"""Exact combinatorics of bowling scorecards; counts pinfall sequences, not probabilities."""
from collections import Counter, defaultdict
from pathlib import Path
import json, hashlib
D=Path(__file__).resolve().parent
NORMAL=[(10,)]+[(a,b) for a in range(10) for b in range(11-a)]
LAST=[(a,b) for a in range(10) for b in range(10-a)]
LAST += [(a,10-a,c) for a in range(10) for c in range(11)]
LAST += [(10,10,c) for c in range(11)]
LAST += [(10,b,c) for b in range(10) for c in range(11-b)]
assert len(NORMAL)==66 and len(LAST)==241 and len(set(LAST))==241
def kind(rolls):
 if rolls[0]==10:return "strike"
 if sum(rolls[:2])==10:return "spare"
 return "open"
def consume(pending,rolls,add=True):
 score=0
 for roll in rolls:
  score += (1+len(pending))*roll
  pending=tuple(n-1 for n in pending if n>1)
 if add:
  k=kind(rolls)
  if k=="strike":pending=(*pending,2)
  if k=="spare":pending=(*pending,1)
 return score,pending
def forward():
 states={(0,()):1}
 for f in range(10):
  nxt=defaultdict(int)
  for (score,pending),count in states.items():
   for rolls in LAST if f==9 else NORMAL:
    delta,p=consume(pending,rolls,f<9)
    nxt[score+delta,p]+=count
  states=nxt
 assert all(not p for _,p in states)
 return Counter({score:count for (score,p),count in states.items()})
def backward():
 # Independent suffix scoring: existing suffix scores are never amended;
 # prepend one frame and compute its own score directly from the next balls.
 states=defaultdict(int)
 for rolls in LAST:states[rolls[0],rolls[1],sum(rolls)]+=1
 for _ in range(9):
  nxt=defaultdict(int)
  for (x,y,score),count in states.items():
   nxt[10,x,score+10+x+y]+=count
   for a in range(10):
    for b in range(11-a):
     nxt[a,b,score+a+b+(x if a+b==10 else 0)]+=count
  states=nxt
 result=Counter()
 for (_,_,score),count in states.items():result[score]+=count
 return result
def direct(frames):
 flat=[r for f in frames for r in f]
 idx=0;cum=0;out=[]
 for i,rolls in enumerate(frames):
  k=kind(rolls)
  if i==9: points=sum(rolls)
  elif k=="strike":points=10+sum(flat[idx+1:idx+3])
  elif k=="spare":points=10+flat[idx+2]
  else:points=sum(rolls)
  cum+=points;out.append(cum);idx+=len(rolls)
 return out
# All remaining frames unrestricted. Keep a maximum per residual obligation.
def constrained_max(pos,a,b):
 states={():0}
 for f in range(10):
  opts=[(a,b)] if f==pos else (LAST if f==9 else NORMAL)
  nxt={}
  for p,score in states.items():
   for rolls in opts:
    delta,q=consume(p,rolls,f<9)
    nxt[q]=max(nxt.get(q,-1),score+delta)
  states=nxt
 return states[()]
def formula(pos,a,b):
 s=a+b
 return (270+s if pos==0 else 250+2*s if pos==1 else 240+2*s+a)
def witness(pos,a,b):
 frames=[(10,)]*9+[(10,10,10)]
 frames[pos]=(a,b)
 return frames
f=forward();b=backward()
assert f==b and sum(f.values())==66**9*241
assert f[0]==1 and f[300]==1
assert min(f)==0 and max(f)==300 and all(f[s]>0 for s in range(301))
rows=[]
for pos in range(10):
 r=[]
 for total in range(10):
  candidates=[]
  for a in range(total+1):
   b=total-a
   ceiling=constrained_max(pos,a,b)
   assert ceiling==formula(pos,a,b)==direct(witness(pos,a,b))[-1],(pos,a,b,ceiling)
   candidates.append(ceiling)
  r.append({"pins":total,"max":max(candidates),"bestFirstBall":total if pos>=2 else None,"allSplits":candidates})
 rows.append(r)
assert direct(witness(0,2,2))==[4,34,64,94,124,154,184,214,244,274]
assert direct([(10,)]*9+[(10,10,10)])==list(range(30,301,30))
total=sum(f.values())
weighted=sum(s*n for s,n in f.items())
median=next(s for s in range(301) if sum(f[z] for z in range(s+1))*2>=total)
report={"model":"Count of distinct legal pinfall sequences, not physical shot probabilities",
 "normalFrameOptions":len(NORMAL),"lastFrameOptions":len(LAST),
 "totalScorecards":str(total),"countsByScore":[str(f[s]) for s in range(301)],
 "uniformSequenceMean":{"numerator":str(weighted),"denominator":str(total),"decimal":weighted/total},
 "uniformSequenceMedian":median,"mode":max(f,key=f.get),
 "openFrameCeilings":rows,
 "verifiedConstrainedSplits":10*55,
 "example274":direct(witness(0,2,2)), "perfect":direct([(10,)]*9+[(10,10,10)])}
(D/"report.json").write_text(json.dumps(report,indent=2)+"\n")
print("Distinct sequences",total,"all 301 scores attained; independent forward/backward counts exact")
print("mode",report["mode"],"median",median,"mean",weighted/total)
print("300..291:",[(s,f[s]) for s in range(300,290,-1)])
print("One open 4, by position:",[r[4]["max"] for r in rows])
print("550 constrained maxima equal formula and attainable witness")
