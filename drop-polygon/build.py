from pathlib import Path
p=Path(__file__).parent
(p/'index.html').write_text((p/'template.html').read_text().replace('/*MODEL*/',(p/'model.js').read_text()))
