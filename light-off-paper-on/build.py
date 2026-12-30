from pathlib import Path
D=Path(__file__).parent
(D/'desk.html').write_text((D/'template.html').read_text().replace('/*MODEL*/',(D/'model.js').read_text()).replace('/*UI*/',(D/'ui.js').read_text()))
