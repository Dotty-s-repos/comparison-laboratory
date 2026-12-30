"""Independent tick-time oracle and reproducible fixture generator."""
import json, random, subprocess
from pathlib import Path
ROOT=Path(__file__).parent
EVENTS=[(0,6,0),(731,6,1),(1697,4,-1),(2331,8,0),(3579,7,-1),(4123,5,1),(5033,3,0)]

def direct(n,events,frame_ends=None):
    x=y=vx=vy=0
    states=[dict(tick=0,x=0,y=0,vx=0,vy=0)]
    for i in range(n):
        at=20*i if frame_ends is None else frame_ends[i]
        speed, rudder=next((v,r) for t,v,r in reversed(events) if t<=at)
        if vx<speed:vx+=1
        elif vx>speed:vx-=1
        target=3*rudder
        if vy<target:vy+=1
        elif vy>target:vy-=1
        x+=vx;y+=vy
        states.append(dict(tick=i+1,x=x,y=y,vx=vx,vy=vy))
    return states

def oracle(ds,mode,events):
    wall=0;count=0;times=[];prefix=[(0,0,0)]
    for d in ds:
        wall+=d
        n=(d+10)//20 if mode=='rounded' else wall//20-count
        times.extend([wall]*n);count+=n
        prefix.append((wall,count,0 if mode=='rounded' else wall%20))
    tr=direct(count,events,times if mode=='snapshot' else None)
    samples=[dict(time=w,carry=c,updates=k-(prefix[i-1][1] if i else 0),**tr[k]) for i,(w,k,c) in enumerate(prefix)]
    return dict(trace=tr,samples=samples,final=tr[-1],wall=wall,sim=count*20,mode=mode)

def main():
    rng=random.Random(1224);cases=[]
    def add(ds,events=EVENTS):
        cases.append(dict(ds=ds,events=[dict(at=t,throttle=v,rudder=r) for t,v,r in events]))
    for d in range(1,81):
        for total in (19,20,21,199,200,201,1001):
            n,r=divmod(total,d);add([d]*n+([r] if r else []))
    # Random partitions include dropped frames and non-tick-aligned input changes.
    for _ in range(500):
        total=rng.randrange(1,6001);ds=[];left=total
        while left:
            d=min(left,rng.randint(1,500));ds.append(d);left-=d
        ev=[(0, rng.randrange(9),rng.randrange(-1,2))]
        for t in sorted(rng.sample(range(1,total),min(7,total-1))):
            ev.append((t,rng.randrange(9),rng.randrange(-1,2)))
        add(ds,ev)
    add([]); add([19,1,1,19,45,5]); add([6000])
    script="""const m=require('./model.js');let a=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify({cases:a.map(c=>['fixed','rounded','snapshot'].map(mode=>m.run(c.ds,mode,c.events))),presets:Object.keys(m.CADENCES).map(name=>({name,ds:m.frames(name),results:['fixed','rounded','snapshot'].map(mode=>m.run(m.frames(name),mode))}))}));"""
    result=json.loads(subprocess.check_output(['node','-e',script],input=json.dumps(cases).encode(),cwd=ROOT))
    checks=0
    for c,actuals in zip(cases,result['cases'],strict=True):
        ev=[(e['at'],e['throttle'],e['rudder']) for e in c['events']]
        for a in actuals:
            expected=oracle(c['ds'],a['mode'],ev)
            assert a==expected
            checks+=len(a['trace'])+len(a['samples'])
            if a['mode']=='fixed': assert a['trace']==direct(sum(c['ds'])//20,ev)
    for p in result['presets']:
        print(p['name'],len(p['ds']),[(a['mode'],a['final']['tick'],a['final']['x'],a['final']['y']) for a in p['results']])
        for a in p['results']:assert a==oracle(p['ds'],a['mode'],EVENTS)
    fixed=[p['results'][0]['trace'] for p in result['presets']]
    assert all(t==direct(300,EVENTS) for t in fixed)
    stalled=next(p for p in result['presets'] if p['name'].startswith('Stall'))
    assert max(stalled['ds'])==480 and sum(stalled['ds'])==6000
    print(f"{len(cases)} independent partitions, {len(cases)*3} complete comparisons, {checks} tick/frame snapshots; all five fixed routes identical.")
if __name__=='__main__':main()
