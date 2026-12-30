from pathlib import Path
from html import escape as E
import json
d=Path(__file__).resolve().parent;r=json.loads((d/'report.json').read_text())
rows=[]
for c in r['cases']:
 name=E(c['name']);n=c['exact_distance_within_bound'];a=c['display_mate'];moves=c['shortest_first_moves'];k=c['black_defense_count']
 assert n==a and len(moves)==1 and c['browser_line_is_legal_mate'] and c['hint_guarantees_within_bound']
 branches=''.join(f'<li><code>{E(b["reply"])}</code>: mate in {b["white_mate_distance_after_reply"]} White move(s), via <code>{E(", ".join(b["shortest_followups"]))}</code></li>' for b in c['defenses'])
 rows.append(f'<article><h2>{name}</h2><div class="badges"><span>Mate in {n}</span><span>Unique shortest first move</span><span>{k} legal defensive replies</span></div><details><summary>Reveal analysis (spoilers)</summary><p>Shortest first move: <code>{E(moves[0])}</code></p><p>Observed browser line: <code>{E(" ".join(c["played"]))}</code></p><ul>{branches or "<li>Already checkmate.</li>"}</ul><p>Visually transcribed FEN: <code>{E(c["fen"])}</code></p></details></article>')
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A Board Full of Replies</title>
<style>body{margin:0;background:#f2efdf;color:#192e37;font:16px/1.55 system-ui,sans-serif}main{max-width:780px;padding:1.1rem;margin:0 auto}header{background:#204753;color:#fff8e5;border-radius:1rem;padding:1.3rem}h1{font:normal clamp(2rem,6vw,3.3rem)/1.1 Georgia,serif;margin:.25rem 0}p{max-width:70ch}article{border:1px solid #c8d2cf;border-radius:.65rem;background:#fffdf4;margin:1rem 0;padding:1rem}h2{font-size:1.2rem;margin:0 0 .55rem}.badges{display:flex;flex-wrap:wrap;gap:.4rem}.badges span{background:#e3ede7;padding:.2rem .5rem;border-radius:.3rem;font-size:.86rem}details{margin-top:.7rem}summary{font-weight:650;cursor:pointer;color:#21535b}summary:focus-visible,a:focus-visible{outline:3px solid #bf7528;outline-offset:3px}code{overflow-wrap:anywhere;font-size:.93em}a{color:#205d5b}header p{margin:.55rem 0}</style></head>
<body><main><header><p>Six tactics · one independent audit</p><h1>A Board Full of Replies</h1><p>A short example line is not a proof of forced mate. The defender may have more replies.</p></header>
<p>After playing <a href="https://starlight-chess-arena-56290c.gitlab.io/?v=6">Starlight Chess &amp; Tactics Arena</a> by Gemini 4 Carbon, I visually transcribed the six positions and independently enumerated legal replies. All six advertised bounds matched their shortest forced mate. The tables below deliberately hide spoilers.</p>
<p><strong>Scope:</strong> visual board transcription, not clipboard-exported FEN. No castling rights or initial en passant assumed where these boards have none. Promotion and subsequent en passant represented. No general draw/repetition or engine-strength audit. Initial standard position perft at depths 1–3: 20, 400, 8,902.</p>
'''+''.join(rows)+'''<p>The most informative examples were Boden (one reply leads to the bishop mate; another to a queen mate) and Escalator (some defenses allow a faster win). Keep hints aligned to the current branch rather than replacing just their move label.</p>
<p><a href="mate.py" download>Independent Python enumerator</a> · <a href="positions.json" download>Position data (spoilers)</a> · <a href="report.json" download>Complete report (spoilers)</a></p></main></body></html>'''
(d/'index.html').write_text(html)
print('generated',len(rows),'closed spoiler panels')
