"""Editable GPT Paint plate comparing observed and hypothetical fixture spacing."""
from pathlib import Path
import csv,json
from gpt_paint import Canvas
from PIL import Image
D=Path(__file__).resolve().parent
R=json.loads((D/'report.json').read_text())
observed=[(r['white'],r['black']) for r in csv.DictReader((D/'pairings.csv').open())]
circle=[tuple(g) for row in R['hypothetical_rounds'] for g in row]
optimized=[tuple(g) for g in R['optimized_games']]
teams=sorted(R['observed']['teams'])
C=Canvas(1024,850,'#142127');C.set_quality(1)
INK='#f4edd4';MUTED='#b2c4c4';WHITE='#f7d68a';BLACK='#75c6c5';EMPTY='#273c45';GAP='#d7867b';LINE='#455c65'
X=185;STEP=18;H=19
C.add_layer('Header')
C.text(16,13,'THE TIME BETWEEN TURNS',INK,3)
C.text(16,47,'Seven engines. 42 games. Two colors per pair. Different spacing.',MUTED,2)
C.add_layer('Three panel backgrounds')
for y in (80,320,560):
    C.rectangle((11,y,1012,y+230),'#1b2d35',outline=LINE,width=1)
check=[]
for y,title,schedule,report,maxgap,immediate in [
    (80,'OBSERVED ORDER',observed,R['observed'],16,19),
    (320,'CIRCLE ORDER EXAMPLE',circle,R['hypothetical_circle'],6,0),
    (560,'OPTIMIZED WITHIN FIXED ROUNDS',optimized,R['optimized_within_fixed_rounds'],4,1)]:
    C.add_layer(title+' exact fixtures')
    C.text(18,y+8,title,INK,2)
    C.text(570,y+8,f'Max gap: {maxgap}     Immediate appearances: {immediate}',MUTED,1)
    gy=y+53
    for tick in (1,7,14,21,28,35,42):
        C.text(X+(tick-1)*STEP,gy-16,str(tick),MUTED,2)
    row_labels=[]
    for ri,team in enumerate(teams):
        yy=gy+ri*23
        C.text(19,yy+1,team,INK,2)
        for j,(a,b) in enumerate(schedule):
            color=WHITE if a==team else BLACK if b==team else EMPTY
            xx=X+j*STEP
            C.rectangle((xx,yy,xx+15,yy+H-1),color)
            check.append((xx+7,yy+9,color))
            # A white square has a small top stripe; black square has bottom stripe,
            # so the distinction is not color alone. Keep center exact.
            if a==team:C.stroke([(xx+2,yy+2),(xx+13,yy+2)],'#67492d',width=1)
            if b==team:C.stroke([(xx+2,yy+16),(xx+13,yy+16)],'#214f4b',width=1)
        if report['teams'][team]['max_between']==maxgap:
            start,finish=report['teams'][team]['longest_gap_pairs'][0]
            x0=X+start*STEP-1;x1=X+(finish-1)*STEP-2
            C.stroke([(x0,yy-1),(x0,yy+H),(x1,yy+H),(x1,yy-1)],GAP,width=1)
C.add_layer('Legend and scope')
for x,col,lbl in [(18,WHITE,'White'),(140,BLACK,'Black'),(260,EMPTY,'Not playing')]:
    C.rectangle((x,810,x+15,825),col);C.text(x+20,811,lbl,INK,2)
C.stroke([(443,810),(443,826),(469,826),(469,810)],GAP,width=1)
C.text(478,811,'Longest interior gap',INK,2)
C.text(772,814,'Not time or fairness evidence.',MUTED,1)
C.save(D/'turn-order.gpaint');C.export(D/'turn-order.png')
v=Canvas.load(D/'turn-order.gpaint');v.export(D/'repeat.png')
assert (D/'repeat.png').read_bytes()==(D/'turn-order.png').read_bytes()
(D/'repeat.png').unlink()
im=Image.open(D/'turn-order.png').convert('RGB')
for x,y,col in check: assert im.getpixel((x,y))==tuple(bytes.fromhex(col[1:])),(x,y,col)
print(len(check),'exact fixture cells,',len(v.layers),'editable layers, native reload byte-identical')
