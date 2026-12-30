from pathlib import Path
s=Path('template.html').read_text()
for marker,p in [('MODEL','model.js'),('UI','ui.js')]:
    content=Path(p).read_text()
    assert '</script' not in content.lower()
    s=s.replace('/* '+marker+' */',content)
Path('desk.html').write_text(s)
