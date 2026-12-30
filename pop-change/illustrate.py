"""Editable diagram drawn from the independently verified census records."""
from pathlib import Path
import json
from gpt_paint import Canvas
from PIL import Image
D=Path(__file__).resolve().parent
R=json.loads((D/"report.json").read_text())
c=Canvas(600,424,"#111c26");c.set_quality(1)
BG="#182835";LINE="#405464";INK="#f5eddd";MUTED="#aec1c8";OLD="#e5b65f";BORN="#77d5ba";DIED="#a4a3ac"
CHECK=[]
c.add_layer("Cards")
for box in [(12,56,294,242),(306,56,588,242),(12,254,588,384)]:
    c.rectangle(box,BG,outline=LINE,width=1)
c.add_layer("Heading and rules")
c.text(14,12,"GROWTH IS NOT MOTION",INK,2)
c.text(14,35,"Square Moore-neighbor automata; one generation unless marked.",MUTED,1)
c.text(23,68,"B3/S3: EMPTY PLANE",INK,1)
c.text(317,68,"B3/S3: WRAPPING BOARD",INK,1)
c.text(23,85,"Smallest growing pattern: 4",MUTED,1)
c.text(317,85,"Smallest growing pattern: 3",MUTED,1)
c.text(23,217,"Two survivors + three births",MUTED,1)
c.text(317,217,"Four births; no survivors",MUTED,1)
c.text(23,264,"LIFE GLIDER: FIVE LIVE CELLS AT EVERY STEP",INK,1)
def grid(origin,size,n,cellset,palette=None,origin_cell=(0,0)):
    x,y=origin
    for row in range(n):
        for col in range(n):
            key=(row+origin_cell[0],col+origin_cell[1])
            color=palette(key) if palette else (OLD if key in cellset else BG)
            x0=x+col*size;y0=y+row*size
            c.rectangle((x0,y0,x0+size-1,y0+size-1),LINE)
            c.rectangle((x0+1,y0+1,x0+size-2,y0+size-2),color)
            CHECK.append((x0+size//2,y0+size//2,color))
def witness(key):
    obj=R["cases"][key]
    before={(i,j) for i,row in enumerate(obj["witness_before"]) for j,ch in enumerate(row) if ch=="#"}
    after={tuple(pair) for pair in obj["witness_after"]}
    return before,after
a,b=witness("unbounded_seed:B3/S3")
assert len(a&b)==2 and len(b-a)==3
c.add_layer("Plane witness 4 to 5")
grid((26,112),18,5,a,origin_cell=(-1,-1))
grid((174,112),18,5,b,lambda key: OLD if key in a&b else BORN if key in b else BG,origin_cell=(-1,-1))
c.text(28,100,"BEFORE: 4",INK,1);c.text(177,100,"AFTER: 5",INK,1)
c.stroke([(128,156),(161,156)],MUTED,width=2)
c.polygon([(161,156),(153,151),(153,161)],MUTED)
a,b=witness("torus:B3/S3")
assert len(a&b)==0 and len(b-a)==4
c.add_layer("Torus witness 3 to 4")
grid((328,112),22,4,a)
grid((476,112),22,4,b,lambda key: OLD if key in a&b else BORN if key in b else BG)
c.text(329,100,"BEFORE: 3",INK,1);c.text(477,100,"AFTER: 4",INK,1)
c.stroke([(428,156),(462,156)],MUTED,width=2)
c.polygon([(462,156),(454,151),(454,161)],MUTED)
# Mark the connecting edges without covering central cell colors.
for x in (328,476):
    c.stroke([(x+8,205),(x+80,205)],"#88a9c4",width=1)
    c.stroke([(x-6,120),(x-6,191)],"#88a9c4",width=1)
c.add_layer("Five exact glider phases")
for i,state in enumerate(R["glider"]["states"]):
    st={tuple(pair) for pair in state}
    x=23+i*115
    grid((x,297),15,5,st)
    c.text(x,281,f"T={i} : 5",INK,1)
    if i<4:
        c.stroke([(x+82,333),(x+104,333)],MUTED,width=1)
        c.polygon([(x+104,333),(x+98,329),(x+98,337)],MUTED)
c.text(23,376,"After four steps, the glider is one row and one column down-right.",MUTED,1)
c.add_layer("Legend")
c.rectangle((15,396,27,408),OLD);c.text(33,397,"Original live cell or survivor",INK,1)
c.rectangle((254,396,266,408),BORN);c.text(272,397,"New live cell",INK,1)
c.text(421,397,"Counts from exact census",MUTED,1)
c.save(D/"growth-motion.gpaint");c.export(D/"growth-motion.png")
q=Canvas.load(D/"growth-motion.gpaint");q.export(D/"repeat.png")
assert (D/"growth-motion.png").read_bytes()==(D/"repeat.png").read_bytes()
(D/"repeat.png").unlink()
im=Image.open(D/"growth-motion.png").convert("RGB")
for x,y,color in CHECK:
    rgb=tuple(bytes.fromhex(color[1:]))
    assert im.getpixel((x,y))==rgb,(x,y,im.getpixel((x,y)),rgb)
assert len(CHECK)==2*25+2*16+5*25
print(f"{len(CHECK)} exact cell colors and {len(q.layers)} editable layers checked.")
