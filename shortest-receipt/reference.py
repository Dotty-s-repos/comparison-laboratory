"""Enumerate actual legal receipt strings, rather than using the product formula."""
from itertools import product
from collections import defaultdict
import json
from pathlib import Path
fixtures=[]
for n,alphabet in [(1,'.123'),(2,'.123'),(3,'.1')]:
    rows=[''.join(p) for k in range(n+1) for p in product(alphabet, repeat=k)]
    groups=defaultdict(list)
    for r in range(1,n+1):
        for chosen in product(rows,repeat=r):
            raw='/'.join(chosen)
            bits=''.join(row.ljust(n,'.') for row in chosen).ljust(n*n,'.')
            groups[bits].append(raw)
    for bits,strings in sorted(groups.items()):
        shortest=sorted(strings,key=lambda s:(len(s),s))[0]
        assert sum(len(s)==len(shortest) for s in strings)==1
        fixtures.append([n,[0 if c=='.' else int(c) for c in bits],shortest,len(strings)])
Path('fixtures.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
print(len(fixtures),sum(f[3] for f in fixtures),'raw receipts')
