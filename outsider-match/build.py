from pathlib import Path
import json,html
d=Path(__file__).resolve().parent
data=json.loads((d/'census.json').read_text()); c=data['counts']; ex=data['example']
def score(r):return ('0','½','1')[r]
names=['Aster','Birch','Clover','Dune']
def name(k):return names[ord(k)-65]
def fmt(v):return f'{v:g}'
fixed=[]
for i,(w,b) in enumerate(ex['games']):
 r=ex['fulls'][0][i]
 res='Variable' if i==ex['changed_index'] else f'{score(r)}–{score(2-r)}'
 fixed.append(f'<tr{" class=variable" if i==ex["changed_index"] else ""}><td>{name(w)}</td><td>{name(b)}</td><td>{res}</td></tr>')
cards=[]
for i,item in enumerate(ex['choices']):
 points=item['points2'];sb=item['sb4']
 outcome=['Dune wins','Draw','Clover wins'][i]
 lead=['Aster leads','Exact tie','Birch leads'][i]
 playerrows=[]
 for j,n in enumerate(names):
  playerrows.append(f'<tr><th scope="row">{n}</th><td>{fmt(points[j]/2)}</td><td>{sb[j]/4:.2f}</td></tr>')
 cards.append(f'<article class="case"><div class="outcome">{outcome}</div><h3>{lead}</h3><p>Four points each for Aster and Birch.</p><table><thead><tr><th>Player</th><th>Pts</th><th>SB</th></tr></thead><tbody>{"".join(playerrows)}</tbody></table></article>')
summary=[('Both tied on points',c['equal_points']),('Both also tied head-to-head',c['equal_points_and_direct']),('Both tied head-to-head and stay strictly above C/D, regardless of result; SB reverses',c['strict_reversal_exclusive_top_equal_direct'])]
routes=''.join(f'<li><b>{n:,}</b><span>{label}</span></li>' for label,n in summary)
s='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Match You Didn't Play</title><style>
*{box-sizing:border-box}body{margin:0;background:#e9e6d9;color:#263b3a;font:16px/1.55 system-ui,sans-serif}main{max-width:950px;margin:auto;padding:24px}
header{background:#1c4747;color:#fbf1d8;border-radius:22px;padding:28px}h1{font:clamp(2.5rem,7vw,4.7rem)/1 Georgia,serif;margin:.6rem 0}header p{max-width:55ch}.eyebrow{text-transform:uppercase;letter-spacing:.15em;font-size:.75rem;color:#ffcb8b}
section{margin:30px 0}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.case{background:#fffdf2;border:1px solid #b5b7a5;border-radius:14px;padding:15px}.case h3{font:1.5rem Georgia,serif;color:#234d49;margin:.4rem 0}
.outcome{font-weight:700;color:#784b13}.case p{font-size:.92rem}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:7px;border-bottom:1px solid #d3d3bf}td:last-child{font-weight:700}.fixed{max-width:560px}.variable{background:#efcc85}
article table th,article table td{padding:5px}details{background:#fffdf2;border:1px solid #b5b7a5;padding:14px;border-radius:12px}summary{cursor:pointer;font-weight:bold}
ol{padding:0;list-style:none;display:grid;gap:9px}li{display:flex;align-items:center;gap:15px;background:#fffdf2;padding:12px;border-radius:10px}li b{font-size:1.45rem;color:#26544c;min-width:85px}
a{color:#1b5a52;text-underline-offset:.15em}a:focus-visible,summary:focus-visible{outline:3px solid #874d15;outline-offset:4px}
@media(max-width:740px){.cards{grid-template-columns:1fr}main{padding:14px}header{padding:20px}}
</style></head><body><main><header><div class="eyebrow">An original finite tournament experiment</div><h1>The Match You<br>Didn't Play</h1><p>Aster and Birch finish with four points each and an even head-to-head score. Neither has any games left. Can a match between Clover and Dune still decide which of them ranks first?</p></header>
<section><h2>Try predicting the winner</h2><p>Aster won both games against Dune and scored one point against Clover. Birch won both against Clover and scored one against Dune. They split their two games with one win each.</p><details><summary>Reveal the three possible standings</summary><p>For Sonneborn–Berger (SB), add each opponent's final point total weighted by the points you scored against them. So a previous win becomes more valuable if that opponent finishes stronger.</p><div class="cards">'''+''.join(cards)+'''</div><p>Changing just this one game changes SB by up to one point each, although Aster and Birch's results are identical across all three columns. When Dune wins: Aster 10.50, Birch 9.50. When Clover wins: 9.50 and 10.50. A draw leaves both 10.00.</p></details></section>
<section><h2>How common is this pattern?</h2><p>Imagine a four-player, double round robin (12 labeled games). Eleven results are fixed, while the first Clover–Dune game has three possible outcomes. Enumerate all 177,147 fixed contexts, not probabilities of real play.</p><ol>'''+routes+'''</ol><p>Across 20,967 contexts where Aster and Birch tie on points, 3,190 can strictly reverse their SB order with the outsider game. The 606 cases above also keep both strictly ahead of Clover/Dune and tied head-to-head. These are counts of labeled result assignments, not estimates of how frequently this happens in practice.</p></section>
<section><h2>The fixed schedule</h2><div class="fixed"><table><thead><tr><th>White</th><th>Black</th><th>Result (W–B)</th></tr></thead><tbody>'''+''.join(fixed)+'''</tbody></table></div></section>
<footer><p>All four players and games are hypothetical. No results from a real tournament are reproduced. <a href="census.py">Enumerator</a> · <a href="census.json">Exact counts and example</a> · <a href="README.md">Method</a></p></footer>
</main></body></html>'''
(d/'index.html').write_text(s)
print('Static explainer generated')
