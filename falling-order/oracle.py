"""Independent sparse-coordinate oracle; canonical digest of every output."""
import hashlib,itertools,json
def step(cells,n,mode):
    grains={(k//n,k%n) for k,v in enumerate(cells) if v==1}
    walls={(k//n,k%n) for k,v in enumerate(cells) if v==2}
    moves=0
    def target(r,c,occupied):
        if r==n-1:return None
        return next(((r+1,k) for k in (c,c-1,c+1) if 0<=k<n and (r+1,k) not in occupied),None)
    if mode=='snapshot':
        occupied=grains|walls
        proposals={}
        for point in sorted(grains):
            dest=target(*point,occupied)
            if dest is not None:proposals.setdefault(dest,point)
        grains=(grains-set(proposals.values()))|set(proposals)
        moves=len(proposals)
    else:
        rows=range(n) if mode=='top' else reversed(range(n))
        for r in rows:
            for c in range(n):
                if (r,c) not in grains:continue
                dest=target(r,c,grains|walls)
                if dest is not None:
                    grains.remove((r,c));grains.add(dest);moves+=1
    return ''.join('1' if (r,c) in grains else '2' if (r,c) in walls else '0' for r in range(n) for c in range(n)),moves
def main():
    digest=hashlib.sha256()
    results={}
    for n,base in [(3,3),(4,2)]:
        counts={'boards':0,'all_same':0,'top_bottom_differ':0,'bottom_snapshot_differ':0,'top_snapshot_differ':0}
        for cells in itertools.product(range(base),repeat=n*n):
            ans=[step(cells,n,m) for m in ('top','bottom','snapshot')]
            for b,m in ans:digest.update(f'{b}:{m}\n'.encode())
            a,b,c=[x[0] for x in ans]
            counts['boards']+=1
            counts['all_same']+=a==b==c
            counts['top_bottom_differ']+=a!=b
            counts['bottom_snapshot_differ']+=b!=c
            counts['top_snapshot_differ']+=a!=c
        results[f'{n}x{n}']=counts
    print(json.dumps({'sha256':digest.hexdigest(),'counts':results},indent=2))
if __name__=='__main__':main()
