#!/usr/bin/env python3
"""Finite square-lattice census, with padded and toroidal boundaries."""
import json,itertools
from pathlib import Path
import numpy as np

RULES={"B3/S3":({3},{3}),"B3/S23":({3},{2,3}),"B2/S3":({2},{3})}
SHIFTS=[(dy,dx) for dy,dx in itertools.product((-1,0,1),repeat=2) if dy or dx]
def cells_of(n):return {(i//4,i%4) for i in range(16) if n>>i&1}
def ascii_cells(c,n=4):return ["".join("#" if (y,x) in c else "." for x in range(n)) for y in range(n)]
def sparse_step(c,b,s,torus=False):
    counts={}
    for y,x in c:
        for dy,dx in SHIFTS:
            pos=(y+dy,x+dx)
            if torus:pos=tuple(v%4 for v in pos)
            counts[pos]=counts.get(pos,0)+1
    return {p for p,n in counts.items() if n in (s if p in c else b)}
def encode(c):
    return sum(1<<(4*y+x) for y,x in c)
def census():
    states=np.arange(65536,dtype=np.uint32)
    boards=((states[:,None]>>np.arange(16,dtype=np.uint32))&1).reshape(-1,4,4).astype(bool)
    before=boards.sum((1,2))
    result={}
    for torus in (False,True):
        a=boards if torus else np.pad(boards,((0,0),(1,1),(1,1)))
        neighbors=sum(np.roll(a,(dy,dx),(1,2)).astype(np.uint8) for dy,dx in SHIFTS)
        # Padded outer edge is empty on input, so wrapping cannot cause extra neighbors.
        for rule,(birth,survive) in RULES.items():
            nxt=(~a&np.isin(neighbors,list(birth)))|(a&np.isin(neighbors,list(survive)))
            after=nxt.sum((1,2));delta=after-before
            # Independent sparse definition checks every state, not just counts.
            for i in range(65536):
                c=sparse_step(cells_of(i),birth,survive,torus)
                if torus: expected={(int(y),int(x)) for y,x in np.argwhere(nxt[i])}
                else: expected={(int(y)-1,int(x)-1) for y,x in np.argwhere(nxt[i])}
                assert c==expected,(rule,torus,i)
            inc=np.flatnonzero(delta>0)
            minimum=int(before[inc].min()) if len(inc) else None
            ids=inc[before[inc]==minimum] if len(inc) else []
            witness=int(ids[0]) if len(ids) else None
            peak=int(delta.max()); peakid=int(np.flatnonzero(delta==peak)[0])
            d={"increase":int((delta>0).sum()),"unchanged":int((delta==0).sum()),
               "decrease":int((delta<0).sum()),"min_growing_population":minimum,
               "min_growing_states":len(ids),"witness":witness,
               "witness_before":ascii_cells(cells_of(witness)) if witness is not None else None,
               "witness_after":[[int(y),int(x)] for y,x in sorted(sparse_step(cells_of(witness),birth,survive,torus))] if witness is not None else None,
               "max_delta":peak,"max_witness":peakid,
               "delta_histogram":{str(int(k)):int(v) for k,v in zip(*np.unique(delta,return_counts=True))}}
            if torus:
                # Count one-step nontrivial translation states, not all travelers.
                next_codes=(nxt.reshape(-1,16).astype(np.uint32)*(1<<np.arange(16,dtype=np.uint32))).sum(1)
                shifted=np.zeros(len(states),dtype=bool)
                for dy,dx in itertools.product(range(4),repeat=2):
                    if dy==0 and dx==0:continue
                    code=(np.roll(boards,(dy,dx),(1,2)).reshape(-1,16).astype(np.uint32)*(1<<np.arange(16,dtype=np.uint32))).sum(1)
                    shifted|=(code==next_codes)&(next_codes!=states)
                d["nontrivial_one_step_translate_states"]=int(shifted.sum())
                if shifted.any():
                    i=int(np.flatnonzero(shifted)[0]);d["translate_witness"]=i
                    d["translate_before"]=ascii_cells(cells_of(i))
                    d["translate_after"]=ascii_cells(cells_of(int(next_codes[i])))
            result[f"{'torus' if torus else 'unbounded_seed'}:{rule}"]=d
            print(rule,"torus" if torus else "unbounded",d["increase"],d["unchanged"],d["decrease"],"min seed",minimum,"max growth",peak,flush=True)
    # Standard five-cell glider on ordinary infinite square lattice.
    g={(0,1),(1,2),(2,0),(2,1),(2,2)}
    states=[g]
    for _ in range(4):states.append(sparse_step(states[-1],*RULES["B3/S23"]))
    assert all(len(c)==5 for c in states)
    assert states[-1]=={(y+1,x+1) for y,x in g}
    return {"scope":"All 65536 labeled 4×4 input configurations, each of three square-lattice rules, both periodic 4×4 and infinite plane with empty cells outside the 4×4 input. Every next cell compared with an independent sparse implementation. No result about Ammann–Beenker or other aperiodic tilings. One-step translation census only on finite torus.",
            "cases":result,"glider":{"states":[sorted(c) for c in states],"population":[len(c) for c in states],"translation":[1,1]}}
if __name__=="__main__":
    r=census()
    Path(__file__).with_name("report.json").write_text(json.dumps(r,indent=2)+"\n")
