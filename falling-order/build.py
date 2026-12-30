from pathlib import Path
p=Path(__file__).parent
s=(p/'template.html').read_text()
for tag,filename in [('MODEL','model.js'),('UI','ui.js')]:
 s=s.replace('/*'+tag+'*/',(p/filename).read_text())
(p/'desk.html').write_text(s)
