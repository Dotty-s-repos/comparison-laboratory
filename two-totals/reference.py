import json,subprocess
from pathlib import Path
p=Path(__file__).resolve().parent
actual=json.loads(subprocess.check_output(['node','-e',"const m=require('./model.js'); console.log(JSON.stringify(Array.from({length:13},(_,a)=>Array.from({length:13},(_,b)=>m.inspect(a,b))).flat()))"],cwd=p))
checks=0;matches=[]
for row in actual:
 a,b=row['a'],row['b']
 loose=len([*range(a),*range(b)])
 trays=sum(1 for _ in range(a) for _ in range(b))
 relation='same' if loose==trays else 'add' if loose>trays else 'multiply'
 assert (row['sum'],row['product'],row['comparison'])==(loose,trays,relation);checks+=3
 if relation=='same':matches.append((a,b))
assert matches==[(0,0),(2,2)]
print(json.dumps({'independent_checks':checks,'matches':matches}))
