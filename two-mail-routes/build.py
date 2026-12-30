from pathlib import Path
p=Path(__file__).parent
s=(p/'template.html').read_text()
for token,filename in [('/*MODEL*/','model.js'),('/*UI*/','ui.js')]:
    assert s.count(token)==1
    s=s.replace(token,(p/filename).read_text())
(p/'desk.html').write_text(s)
