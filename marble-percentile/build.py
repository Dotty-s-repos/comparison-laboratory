from pathlib import Path
s=Path('template.html').read_text()
for k,f in [('MODEL','model.js'),('UI','ui.js')]:s=s.replace('/*'+k+'*/',Path(f).read_text())
Path('desk.html').write_text(s)
