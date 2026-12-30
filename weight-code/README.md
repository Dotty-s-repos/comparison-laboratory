# The Weight Code
An original interactive derivation of the inversion-complexity construction, motivated by solving the Starlight Boolean Foundry final puzzle. Eight independent switches need only four NOT gates, with potentially many AND/OR gates. Open `desk.html` offline.

For n from 1 to 8, an actual shared AND/OR/NOT DAG is generated, using the inversion of binary weight bits (k=ceil(log2(n+1))). The desk exposes switch state, binary/inverted weight code, individual output's active count term, gate list and actual output-reachable gate counts. No lookup table is used to evaluate the inverted outputs. The page gives a constructive proof and a chain partition lower bound on NOTs only. This is not total-gate optimization.

| n | NOT | AND | OR |
|--:|--:|--:|--:|
|1|1|0|0|
|2|2|5|3|
|3|2|13|12|
|4|3|40|27|
|5|3|72|52|
|6|3|110|88|
|7|3|161|137|
|8|4|283|200|

Reproduce: `python build.py`, `node export.js > networks.json`, `node test.js`, `python independent.py`, `node test-ui.js`. JS tests all 510 assignments, bit and output term uniqueness (8,162 checks); independent Python directly evaluates the serialized gate-list with Boolean operations and recounts output-reachable gates (31,502 checks). DOM mock checks every input pattern and selectable output as well as chain steps. Browser-native key/touch tests pending. Original code, no network, music, storage or external assets.
