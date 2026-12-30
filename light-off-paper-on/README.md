# Light Off, Paper On

A silent, offline educational desk with two independently adjustable ideal RGB lanterns. The Balmer spectrum viewer prompted the distinction between zero emitted light and a visible dark background; this is an original mathematical example, not a copy of that viewer and not a spectral colorimetry model.

For each lantern, red/green/blue are integer 0–100% and master power 0–200%. Multiply them to get a linear-light integer amount in units of 1/10000. Three separately chosen additive background floors (black, moonlit, warm paper) are applied to the display only. Display clamps each linear channel into [0,1] and encodes it with the standard piecewise sRGB transfer function (nearest integer code). The normalized preview divides **emitted** linear values by their maximum and then encodes them with sRGB; RGB proportions divide by sum. Both are undefined at zero emission. The status compares exact emitted ratios using integer cross-products instead of rounded swatches. The weighted light amount uses 0.2126R+0.7152G+0.0722B before clipping; it is a model quantity, not measured brightness or physical radiance.

Three presets demonstrate distinct situations:

- Both off: display black and #614527 (ambient warm paper), both normalized colors undefined.
- Same ratio, different power: 80:40:20 at 100% and 25% power yields screen #E7AA7C vs #7C593F but the same normalized #FFBC89, weighted light .4706 vs .11765.
- Clipped look-alikes: emission 1.5/1.125/0 and 1.2/1.2/0 both render #FFFF00; normalized colors #FFE100 and #FFFF00, differing emitted ratios.

For all 1,331 triples in 0%,10%,…,100% at black background, 100% power yields 1,331 distinct display colors; 200% power yields 216. The exact state census uses 27,951 combinations of those triples, seven powers and three floors; 4,011 zero-emission cases and 7,302 cases with at least one clipped channel. A 40-digit Python Decimal transfer-function oracle and rational proportion comparison produce an exact state digest matching the JS model. The verification also checks 21,201 individual transfer samples and the actual bundled script in a DOM mock.

Open `desk.html` offline. No external assets, music, services or device access. Desktop Chrome and touch testing pending.

Reproduce:
```
python build.py
python verify.py
node test.js
```
