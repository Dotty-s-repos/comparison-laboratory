"""Original finite experiment: tied competitors A/B, a result in C-D changes SB."""
import itertools,json
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parent
names='ABCD'
# First six games, A plays B etc as white. Second six reverse colors.
first=list(itertools.combinations(range(4),2))
games=first+[(b,a) for a,b in first]
changed=games.index((2,3))
others=[g for i,g in enumerate(games) if i!=changed]
def points(results, schedule=games):
    """Each result is White's points in half-points. Return points x2 and SB x4."""
    p=[0]*4; matrix=[[0]*4 for _ in range(4)]
    for (w,b),r in zip(schedule,results):
        matrix[w][b]+=r;matrix[b][w]+=2-r;p[w]+=r;p[b]+=2-r
    return p,[sum(a*b for a,b in zip(row,p)) for row in matrix]
def sign(v):return (v>0)-(v<0)
def independent(full):
    """Compare with an independently game-wise weighted tally."""
    p=[sum(r if i==w else 2-r if i==b else 0 for (w,b),r in zip(games,full)) for i in range(4)]
    sb=[sum(r*p[b] if i==w else (2-r)*p[w] if i==b else 0 for (w,b),r in zip(games,full)) for i in range(4)]
    return p,sb
def run():
    count=Counter();patterns=Counter();examples={}
    for base in itertools.product(range(3),repeat=11):
        # Only one game outside A,B changes. No effect on their points.
        p0,s0=points(base,others)
        if p0[0]!=p0[1]:continue
        count['equal_points']+=1
        # A/B mutual games both unchanged and equal aggregate
        direct=sum(r if w==0 else 2-r for (w,b),r in zip(others,base) if {w,b}=={0,1})
        equal_direct=direct==2
        choices=[]; fulls=[]
        for r in range(3):
            full=list(base);full.insert(changed,r);fulls.append(full)
            p,s=points(full)
            assert p[0]==p[1]==p0[0] and sum(p)==24
            assert (p,s)==independent(full)
            choices.append({'cd_white_half_points':r,'points2':p,'sb4':s,'sign':sign(s[0]-s[1])})
        delta=tuple(v['sign'] for v in choices)
        strict=-1 in delta and 1 in delta
        top=all(v['points2'][0]==max(v['points2']) for v in choices)
        patterns[''.join({-1:'B',0:'=',1:'A'}[d] for d in delta)]+=1
        if strict:count['strict_reversal']+=1
        if len(set(delta))>1:count['any_change']+=1
        if equal_direct:
            count['equal_points_and_direct']+=1
            if strict:count['strict_reversal_equal_direct']+=1
        if top:count['tied_top_all_outcomes']+=1
        if top and strict:count['strict_reversal_tied_top']+=1
        if top and strict and equal_direct:
            count['strict_reversal_tied_top_equal_direct']+=1
            # Prefer a simple scenario with decisive games (fewer draws), no ties for
            # top with C or D under any result; otherwise select lexicographically.
            exclusive=all(v['points2'][0]>max(v['points2'][2:]) for v in choices)
            if exclusive:count['strict_reversal_exclusive_top_equal_direct']+=1
            quality=(not exclusive,base.count(1),base)
            if 'top' not in examples or quality<examples['top'][0]:
                examples['top']=(quality,{'fixed':list(base),'games':[[names[w],names[b]] for w,b in games],'changed_index':changed,'choices':choices,'fulls':fulls,'exclusive_top':exclusive})
    assert count['strict_reversal']==sum(v for k,v in patterns.items() if 'A' in k and 'B' in k)
    assert sum(patterns.values())==count['equal_points']
    assert all(patterns[k]==patterns[k[::-1].translate(str.maketrans('AB','BA'))] for k in patterns)
    data={'fixed_contexts':3**11,'full_outcomes':3**12,'counts':dict(count),'patterns':dict(sorted(patterns.items())),'example':examples['top'][1]}
    return data
if __name__=='__main__':
    data=run()
    (root/'census.json').write_text(json.dumps(data,indent=2)+'\n')
    print(json.dumps(data,indent=2))
