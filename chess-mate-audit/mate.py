"""Independent bounded mate enumerator for no-castling chess positions.
Does not import or reuse website engine, and is not a general playing engine.
Positions are visual transcriptions, not a successful clipboard export.
"""
from functools import lru_cache
from pathlib import Path
import json

def sq(f,r):return r*8+f if 0<=f<8 and 0<=r<8 else -1
def coord(i):return chr(97+i%8)+str(1+i//8)
def uci(m):return coord(m[0])+coord(m[1])+(m[2].lower() if m[2] else '')
D=((-1,-1),(-1,1),(1,-1),(1,1),(-1,0),(1,0),(0,-1),(0,1))
N=((-2,-1),(-2,1),(-1,-2),(-1,2),(1,-2),(1,2),(2,-1),(2,1))
def color(c):return c.isupper()
def parse(fen):
 rows,who,rights,ep,*_=fen.split()
 assert rights=='-', 'castling not represented'
 board=['.']*64;pieces=set('PNBRQKpnbrqk')
 for r,row in enumerate(reversed(rows.split('/'))):
  assert r<8
  f=0
  for c in row:
   if c.isdigit():f+=int(c)
   else:
    assert c in pieces and f<8
    board[sq(f,r)]=c;f+=1
  assert f==8
 assert len(rows.split('/'))==8 and board.count('K')==board.count('k')==1
 return tuple(board),who=='w',(-1 if ep=='-' else sq(ord(ep[0])-97,int(ep[1])-1))
def attack(B,target,by):
 f,r=target%8,target//8
 p='P' if by else 'p';n='N' if by else 'n';k='K' if by else 'k'
 for df in (-1,1):
  a=sq(f+df,r-(1 if by else -1))
  if a>=0 and B[a]==p:return True
 for df,dr in N:
  a=sq(f+df,r+dr)
  if a>=0 and B[a]==n:return True
 for i,(df,dr) in enumerate(D):
  x,y=f+df,r+dr
  for dist in range(1,8):
   a=sq(x,y)
   if a<0:break
   c=B[a]
   if c!='.':
    if color(c)==by and (c==k and dist==1 or c.upper()=='Q' or c.upper()==('B' if i<4 else 'R')):return True
    break
   x+=df;y+=dr
 return False
def incheck(B,side):return attack(B,B.index('K' if side else 'k'),not side)
def pseudo(B,side,ep):
 for a,c in enumerate(B):
  if c=='.' or color(c)!=side:continue
  f,r=a%8,a//8;k=c.upper()
  def available(b):return b>=0 and (B[b]=='.' or color(B[b])!=side and B[b].upper()!='K')
  def add(b):
   if k=='P' and b//8 in (0,7):
    for p in 'QRBN':yield(a,b,p if side else p.lower())
   else:yield(a,b,'')
  if k=='P':
   dr=1 if side else -1
   b=sq(f,r+dr)
   if b>=0 and B[b]=='.':
    yield from add(b)
    b2=sq(f,r+2*dr)
    if r==(1 if side else 6) and B[b2]=='.':yield(a,b2,'')
   for df in (-1,1):
    b=sq(f+df,r+dr)
    if b>=0 and (available(b) and B[b]!='.' or b==ep and B[b]=='.' and B[b-8*dr]==('p' if side else 'P')):yield from add(b)
  elif k in 'KN':
   for df,dr in D if k=='K' else N:
    b=sq(f+df,r+dr)
    if available(b):yield(a,b,'')
  else:
   for df,dr in D[:4] if k=='B' else D[4:] if k=='R' else D:
    x,y=f+df,r+dr
    while (b:=sq(x,y))>=0:
     if not available(b):break
     yield(a,b,'')
     if B[b]!='.':break
     x+=df;y+=dr
def step(B,side,ep,m):
 a,b,pr=m;c=B[a];C=list(B);C[a]='.';C[b]=pr or c
 if c.upper()=='P' and b==ep and B[b]=='.' and a%8!=b%8:C[b-(8 if side else -8)]='.'
 return tuple(C),not side,(a+b)//2 if c.upper()=='P' and abs(a-b)==16 else -1
@lru_cache(maxsize=200000)
def legal(B,side,ep):
 out=[]
 for m in pseudo(B,side,ep):
  state=step(B,side,ep,m)
  if not incheck(state[0],side):out.append(m)
 return tuple(out)
@lru_cache(maxsize=200000)
def forced(B,side,ep,remaining):
 """White can force actual checkmate in <= remaining plies, against every defense."""
 moves=legal(B,side,ep)
 if not moves:return not side and incheck(B,side)
 if remaining==0:return False
 choices=(forced(*step(B,side,ep,m),remaining-1) for m in moves)
 return any(choices) if side else all(choices)
def winners(state,white_moves):
 B,side,ep=state;assert side
 return sorted(uci(m) for m in legal(*state) if forced(*step(*state,m),2*white_moves-2))
def exact(state,lim):
 for i in range(1,lim+1):
  ws=winners(state,i)
  if ws:return i,ws
 return None,[]
def perft(state,d):return sum(perft(step(*state,m),d-1) for m in legal(*state)) if d else 1
def validate():
 standard=parse('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1')
 assert [perft(standard,d) for d in (1,2,3)]==[20,400,8902]
 # Known terminal, stalemate, promotions, en passant and exposed king cases.
 mate=parse('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1')
 stale=parse('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')
 assert not legal(*mate) and incheck(mate[0],False) and forced(*mate,0)
 assert not legal(*stale) and not incheck(stale[0],False) and not forced(*stale,0)
 promo=parse('7k/P7/8/8/8/8/8/7K w - - 0 1')
 assert {uci(m) for m in legal(*promo) if uci(m).startswith('a7a8')}=={'a7a8q','a7a8r','a7a8b','a7a8n'}
 ep=parse('7k/8/8/3pP3/8/8/8/7K w - d6 0 1')
 em=next(m for m in legal(*ep) if uci(m)=='e5d6'); assert step(*ep,em)[0][sq(3,4)]=='.'
 exposed=parse('4r2k/8/8/3pP3/8/8/8/4K3 w - d6 0 1')
 assert 'e5d6' not in {uci(m) for m in legal(*exposed)}
 return {'initial_perft':[20,400,8902],'terminal_mate':True,'stalemate_not_mate':True,'four_promotions':True,'en_passant_capture':True,'en_passant_pin':True}
if __name__=='__main__':
 d=Path(__file__).resolve().parent
 tests=validate();report=[]
 for case in json.loads((d/'positions.json').read_text()):
  state=parse(case['fen']);B,side,ep=state
  assert not incheck(B,False),'illegal initial board: '+case['name']
  dist,ws=exact(state,case['display_mate'])
  shown=case['hint']; moves={uci(m):m for m in legal(*state)}
  assert shown in moves
  first=step(*state,moves[shown]);defenses=[]
  for m in legal(*first):
   reply=step(*first,m);x,ms=exact(reply,max(case['display_mate']-1,1))
   defenses.append({'reply':uci(m),'white_mate_distance_after_reply':x,'shortest_followups':ms})
  end=state
  for u in case['played']:
   matching=[m for m in legal(*end) if uci(m)==u];assert len(matching)==1,(case['name'],u)
   end=step(*end,matching[0])
  assert not legal(*end) and not end[1] and incheck(end[0],False),case['name']
  row={**case,'exact_distance_within_bound':dist,'shortest_first_moves':ws,'hint_guarantees_within_bound':shown in winners(state,case['display_mate']),'black_defense_count':len(defenses),'defenses':sorted(defenses,key=lambda x:x['reply']),'browser_line_is_legal_mate':True}
  report.append(row); print(case['name'],dist,ws,'hint guaranteed',row['hint_guarantees_within_bound'],'defenses',len(defenses),flush=True)
  legal.cache_clear();forced.cache_clear()
 (d/'report.json').write_text(json.dumps({'validation':tests,'cases':report},indent=2)+'\n')
