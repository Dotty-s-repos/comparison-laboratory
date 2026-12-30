import itertools,hashlib,json
def results():
    checks=reverse=tied=0
    h=hashlib.sha256()
    def score(rates,first):
        batches=[rates[0]]*first+[rates[1]]*(10-first)
        return sum(batches)
    for a0,b0,a1,b1 in itertools.product(range(11),repeat=4):
      if a0<=b0 or a1<=b1:continue
      a=(a0,a1);b=(b0,b1);counts=[0,0,0];cl=None;near=[]
      for x,y in itertools.product(range(1,10),repeat=2):
        A,B=score(a,x),score(b,y);z=(A>B)-(A<B);counts[z+1]+=1;checks+=1
        if z==-1:
          reverse+=1
          diff=abs(x-y)
          if cl is None or diff<cl:cl=diff;near=[]
          if diff==cl:near.append([x,y])
        elif z==0:tied+=1
        h.update((json.dumps([a0,b0,a1,b1,x,y,A,B,z],separators=(',',':'))+'\n').encode())
      h.update((json.dumps([counts,cl,near],separators=(',',':'))+'\n').encode())
    return {'checks':checks,'reverse':reverse,'ties':tied,'hash':h.hexdigest()}
if __name__=='__main__':print(json.dumps(results()))
