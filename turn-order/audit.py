"""Audit ordered pair coverage, colors and intervening fixture count.
Alternative schedule is a hypothetical comparison, not tournament advice."""
import csv, json, itertools
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parent
def audit(games):
    teams=sorted({x for row in games for x in row})
    actual=Counter(games)
    expected={(a,b) for a,b in itertools.permutations(teams,2)}
    if any(a==b for a,b in games) or set(actual)!=expected or any(n!=1 for n in actual.values()):
        raise ValueError("Expected one of every ordered non-self pair")
    result={}
    for e in teams:
        pos=[i+1 for i,g in enumerate(games) if e in g]
        gaps=[b-a-1 for a,b in zip(pos,pos[1:])]
        result[e]={'white':sum(a==e for a,b in games),'black':sum(b==e for a,b in games),
            'max_between':max(gaps),'back_to_back':gaps.count(0),
            'before_first':pos[0]-1,'after_last':len(games)-pos[-1],
            'longest_gap_pairs':[[a,b] for a,b in zip(pos,pos[1:]) if b-a-1==max(gaps)]}
    return {'games':len(games),'ordered_pairs':len(actual),'teams':result,
        'worst_between':max(v['max_between'] for v in result.values()),
        'back_to_back_total':sum(v['back_to_back'] for v in result.values())}
def circle(teams):
    # Rotating circle with a bye. Pair orientations reverse in second leg.
    ring=[*teams,None]
    rounds=[]
    for t in range(len(teams)):
        row=[]
        for i in range(len(ring)//2):
            a,b=ring[i],ring[-1-i]
            if a is not None and b is not None: row.append((a,b) if (t+i)%2==0 else (b,a))
        rounds.append(row)
        ring=[ring[0],ring[-1],*ring[1:-1]]
    return [*rounds,*[[(b,a) for a,b in row] for row in rounds]]
def arrange(rounds,teams,cap):
    """Exact DP over permutations of each fixed round.
    State is last match indices. No gap cap before first/after last.
    Among feasible states minimize immediate consecutive appearances."""
    states={tuple([-1]*len(teams)):(0,[])}
    counts=[]
    for rnd,row in enumerate(rounds):
        next_states={}
        for last,(cost,order) in states.items():
            for perm in itertools.permutations(row):
                updated=list(last);new_cost=cost;valid=True
                for slot,pair in enumerate(perm):
                    idx=rnd*3+slot
                    for team in pair:
                        t=teams.index(team)
                        if updated[t]>=0:
                            gap=idx-updated[t]-1
                            if gap>cap:valid=False;break
                            new_cost+=gap==0
                        updated[t]=idx
                    if not valid:break
                if not valid:continue
                key=tuple(updated)
                if key not in next_states or new_cost<next_states[key][0]:
                    next_states[key]=(new_cost,order+list(perm))
        states=next_states;counts.append(len(states))
        if not states:return None,counts
    return min(states.values(),key=lambda x:x[0]),counts
def main():
    data=list(csv.DictReader((ROOT/'pairings.csv').open()))
    assert [int(r['game']) for r in data]==list(range(1,43))
    games=[(r['white'],r['black']) for r in data]
    actual=audit(games)
    rounds=circle(sorted(actual['teams']))
    alternative=[g for row in rounds for g in row]
    # Every round contains exactly three disjoint pairings and one bye.
    assert all(len(set(itertools.chain.from_iterable(row)))==6 and len(row)==3 for row in rounds)
    alt=audit(alternative)
    # Independent tally: each pair appears exactly twice, one per color.
    assert all(v==2 for v in Counter(tuple(sorted(pair)) for pair in alternative).values())
    # Check all 7! relabelings preserve sequence-gap metrics, no engine preference.
    names=sorted(actual['teams'])
    base=(alt['worst_between'],alt['back_to_back_total'])
    for perm in itertools.permutations(names):
        rename=dict(zip(names,perm))
        renamed=[(rename[a],rename[b]) for a,b in alternative]
        report=audit(renamed)
        assert (report['worst_between'],report['back_to_back_total'])==base
    sweep={}
    for cap in range(7):
        candidate,counts=arrange(rounds,names,cap)
        sweep[str(cap)]={'feasible':candidate is not None,'state_counts':counts}
        if candidate is not None:
            immediate,ordered=candidate
            optimized=audit(ordered)
            assert optimized['worst_between']==cap and optimized['back_to_back_total']==immediate
            break
    out={'observed':actual,'hypothetical_circle':alt,'hypothetical_rounds':rounds,
      'optimized_within_fixed_rounds':optimized,'optimized_games':ordered,'fixed_round_gap_search':sweep,
      'note':'Intervening game counts, not elapsed real time or evidence of competitive unfairness; no live outcomes.'}
    target=ROOT/'report.json';target.write_text(json.dumps(out,indent=2)+'\n')
    print(json.dumps({k:{a:v[a] for a in ('games','worst_between','back_to_back_total')} for k,v in out.items() if isinstance(v,dict) and 'games' in v},indent=2))
    print('5040 relabelings verified')
if __name__=='__main__':main()
