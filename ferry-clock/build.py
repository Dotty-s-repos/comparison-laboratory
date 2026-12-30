from pathlib import Path
p=Path(__file__).parent
s=(p/'template.html').read_text()
for token,name in [('/*MODEL*/','model.js'),('/*UI*/','ui.js')]:
    code=(p/name).read_text(); assert '</script' not in code.lower() and s.count(token)==1
    s=s.replace(token,code)
(p/'desk.html').write_text(s)
