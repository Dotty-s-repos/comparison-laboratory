from pathlib import Path
import json, math
d=Path(__file__).resolve().parent
r=json.loads((d/"report.json").read_text())
t=(d/"viewer.template.html").read_text()
def opts(a,b,selected):return "".join(f'<option value="{n}"'+(' selected' if n==selected else '')+f'>{n}</option>' for n in range(a,b+1))
grid=[]
for k in range(0,19,3):
 y=216-206*k/18
 grid.append(f'<line class="grid" x1="48" x2="628" y1="{y:.3f}" y2="{y:.3f}"/><text x="42" y="{y+4:.3f}" text-anchor="end">10^{k}</text>')
for k in range(0,301,50):
 x=48+580*k/300
 grid.append(f'<text x="{x:.3f}" y="237" text-anchor="middle">{k}</text>')
plot=" ".join(f"{48+580*i/300:.4f},{216-206*math.log10(int(n))/18:.4f}" for i,n in enumerate(r["countsByScore"]))
subs={"__FRAME_OPTIONS__":opts(1,10,1),"__TOTAL_OPTIONS__":opts(0,9,4),"__FIRST_OPTIONS__":opts(0,4,2),"__GRID__":"".join(grid),"__PLOT__":plot,"__REPORT__":json.dumps(r,separators=(",",":")),"__APP__":(d/"viewer-ui.js").read_text()}
for k,v in subs.items():assert t.count(k)==1;t=t.replace(k,v)
(d/"inspect.html").write_text(t)
print("Offline page",len(t.encode()),"bytes")
