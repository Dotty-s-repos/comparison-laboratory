"""Independent multinomial count oracle for all unordered 6-slot layouts."""
from itertools import combinations_with_replacement
from math import factorial, prod
from pathlib import Path
import hashlib
count_vectors=[]
# Generate counts by assigning five objects to six categories through stars-and-bars.
for bars in combinations_with_replacement(range(6),5):
    n=tuple(bars.count(i) for i in range(6))
    count_vectors.append((n,factorial(5)//prod(factorial(x) for x in n)))
assert len(count_vectors)==252
assert sum(c for _,c in count_vectors)==7776
hsh=hashlib.sha256()
for slots in combinations_with_replacement(range(10),6):
    counts=[0]*46
    for n,c in count_vectors:
        counts[sum(a*b for a,b in zip(n,slots))]+=c
    hsh.update((','.join(map(str,slots))+':'+','.join(map(str,counts))+'\n').encode())
print(hsh.hexdigest(), '5,005 layouts / 230,230 bins / 1,261,260 multinomial terms')
Path('oracle.sha256').write_text(hsh.hexdigest()+'\n')
