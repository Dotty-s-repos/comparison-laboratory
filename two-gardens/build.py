from pathlib import Path
s=Path('template.html').read_text().replace('@@MODEL@@',Path('model.js').read_text()).replace('@@UI@@',Path('ui.js').read_text())
assert '@@' not in s
Path('desk.html').write_text(s)
