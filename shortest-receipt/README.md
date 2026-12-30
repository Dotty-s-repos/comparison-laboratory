# The Shortest Receipt

An original offline pixel receipt laboratory, inspired by a visit to Babel Pixel Loom. It uses a different fixed-size, strict four-color grammar and does not reuse that project's source.

Open `desk.html` directly from a local folder. No servers, network requests, packages, audio, or clipboard privileges required. The editor has native buttons, a roving keyboard cursor, labeled ink and cell coordinates, and a raw-receipt inspector. Paint by click/touch or arrow navigation and Space/Enter. Switch between fixed 4×4 and 8×8 tiles; changing size starts a new blank editor but does not silently edit the raw input. Inspect a string, then explicitly adopt its picture or replace the string with the canonical spelling. Four count challenges use the 4×4 grammar.

## Grammar and counting

A receipt is one to n rows separated by '/' (an empty string is one empty row). Each row has 0–n symbols from `.123`. Missing suffix cells and missing bottom rows are blank. No whitespace, invalid letters, or extra rows/columns are ignored. The grid size is part of the identity; hexadecimal IDs alone do not identify size.

For each row y, let L_y be the last nonblank column index, starting at 1, or 0 for a blank row. Let R be the last nonblank row, or 1 for a blank picture. The unique shortest receipt consists of R rows, each of length L_y. Any legal alternative includes r >= R rows; each included row may be extended to any length from L_y through n, so the count is

```
sum(r = R..n) product(y = 1..r) (n+1-L_y)
```

All factors count distinct strings because the separators specify exactly which row was extended. The shortest itself is counted. The 4×4 completely blank tile has 5 + 25 + 125 + 625 = 780 spellings; the same canonical blank in an 8×8 grammar has a different count. A single ink in the bottom-right has 5^3 = 125 spellings because the first three rows can each be explicitly empty or have 1–4 dots. This counts bounded legal strings only, not arbitrary external aliases.

## Verification

`python reference.py && python build.py && node test.js`

The Python reference enumerates all legal strings in 1×1 and 2×2 four-color grammars and a 3×3 binary grammar, derives the unique shortest by length, and groups by decoded picture (not the formula). Node additionally enumerates every legal 3×3 four-color string and checks all 262,144 distinct pictures, unique minimum lengths and formula counts. The same executable script tests 2,000 seeded larger tile round trips, invalid strings and the actual inline browser code against a lightweight DOM mock. Numerical and mock verification only; exact desktop Chrome, actual touch, and screen-reader testing remain pending.

The standalone HTML is generated deterministically from template, model and UI source. The receipt inspector doesn't send data anywhere.
