"""처음 보는 학생을 위한 NextSlide 설명서(HTML 한 파일)를 만든다.

  python3 docs/explainer/build_explainer.py

- 그림은 base64로 파일 안에 넣는다. 결과 파일 하나만 받으면 오프라인에서도 열린다.
- 그래프는 인라인 SVG이고, 색은 CSS 변수를 따라 밝은 화면과 어두운 화면 모두에서 읽힌다.
- 수치는 eval/results/diffusion/ 과 docs/diffusion-experiments.md 의 값을 그대로 옮겼다.
- 글 규칙: 가운뎃점, 줄표, 문장 속 화살표를 쓰지 않는다.
"""
from __future__ import annotations

import base64
import io
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "docs" / "presentation" / "assets"
OUT = ROOT / "docs" / "explainer" / "NextSlide_explained.html"


def img(name: str, max_w: int = 1100, q: int = 82, crop_h: int | None = None) -> str:
    im = Image.open(ASSETS / name).convert("RGB")
    if crop_h:
        im = im.crop((0, 0, im.width, crop_h))
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def fig(name: str, alt: str, cap: str, max_w: int = 1100, cls: str = "", crop_h: int | None = None) -> str:
    c = f' class="{cls}"' if cls else ""
    return (f'<figure{c}><img src="{img(name, max_w, crop_h=crop_h)}" alt="{alt}" loading="lazy" decoding="async">'
            f'<figcaption>{cap}</figcaption></figure>')


# ---------------------------------------------------------------- 그래프

def chart_q1() -> str:
    rows = [("SD 1.5, 25단계", 11.1, "11.1초"), ("SD-Turbo, 2단계", 0.66, "0.66초")]
    x0, wmax, vmax = 150, 440, 12.0
    out = ['<svg viewBox="0 0 640 150" role="img" aria-label="그림 한 장을 만드는 시간. SD 1.5는 11.1초, SD-Turbo는 0.66초.">']
    for t in (0, 3, 6, 9, 12):
        x = x0 + wmax * t / vmax
        out.append(f'<line x1="{x:.1f}" y1="12" x2="{x:.1f}" y2="112" class="grid"/>')
        out.append(f'<text x="{x:.1f}" y="130" text-anchor="middle" class="tick">{t}초</text>')
    for i, (lab, v, vt) in enumerate(rows):
        y = 22 + i * 48
        w = max(wmax * v / vmax, 3)
        out.append(f'<text x="0" y="{y + 18}" class="lab">{lab}</text>')
        out.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="28" rx="4" class="bar"><title>{lab}: {vt}</title></rect>')
        out.append(f'<text x="{x0 + w + 8:.1f}" y="{y + 19}" class="val">{vt}</text>')
    out.append('</svg>')
    return "".join(out)


def line_chart(pts, lo_hi, ymin, ymax, yticks, fmt, cls, label, tickfmt=None, below=()) -> str:
    tickfmt = tickfmt or fmt
    L, R, T, B = 44, 326, 26, 176
    xs = lambda g: L + (R - L) * (g - 0) / 13
    ys = lambda v: B - (B - T) * (v - ymin) / (ymax - ymin)
    out = [f'<svg viewBox="0 0 340 226" role="img" aria-label="{label}">']
    for t in yticks:
        out.append(f'<line x1="{L}" y1="{ys(t):.1f}" x2="{R}" y2="{ys(t):.1f}" class="grid"/>')
        out.append(f'<text x="{L - 8}" y="{ys(t) + 4:.1f}" text-anchor="end" class="tick">{tickfmt(t)}</text>')
    for g, _ in pts:
        out.append(f'<text x="{xs(g):.1f}" y="{B + 20}" text-anchor="middle" class="tick">{g:g}</text>')
    out.append(f'<text x="{(L + R) / 2:.0f}" y="{B + 42}" text-anchor="middle" class="axis">가이던스</text>')
    if lo_hi:
        for (g, _), (lo, hi) in zip(pts, lo_hi):
            out.append(f'<line x1="{xs(g):.1f}" y1="{ys(lo):.1f}" x2="{xs(g):.1f}" y2="{ys(hi):.1f}" class="ci"/>')
    path = " ".join(f'{"M" if i == 0 else "L"}{xs(g):.1f},{ys(v):.1f}' for i, (g, v) in enumerate(pts))
    out.append(f'<path d="{path}" class="line {cls}"/>')
    for i, (g, v) in enumerate(pts):
        tip = f"가이던스 {g:g}: {fmt(v)}" + (f" (95% 구간 {lo_hi[i][0]}~{lo_hi[i][1]})" if lo_hi else "")
        out.append(f'<circle cx="{xs(g):.1f}" cy="{ys(v):.1f}" r="4.5" class="dot {cls}"><title>{tip}</title></circle>')
        ly = ys(lo_hi[i][1]) - 8 if lo_hi else (ys(v) + 20 if i in below else ys(v) - 10)
        out.append(f'<text x="{xs(g):.1f}" y="{ly:.1f}" text-anchor="middle" class="val sm">{fmt(v)}</text>')
    out.append('</svg>')
    return "".join(out)


def chart_q2() -> str:
    g = [1, 3, 5, 7.5, 12]
    # 시드 6개 (2026-11-29 재실험), eval/results/diffusion/x2_cfg/summary.md
    clip = [23.0, 25.8, 26.3, 26.0, 26.2]
    ci = [(22.0, 24.0), (24.3, 27.1), (24.6, 27.9), (24.2, 27.7), (24.2, 27.9)]
    div = [0.244, 0.223, 0.194, 0.172, 0.157]
    dci = [(0.222, 0.267), (0.190, 0.253), (0.161, 0.226), (0.143, 0.200), (0.133, 0.180)]
    a = line_chart(list(zip(g, clip)), ci, 18, 30, [18, 21, 24, 27, 30], lambda v: f"{v:.1f}",
                   "c1", "가이던스별 CLIP 점수. 1에서 23.0, 3에서 25.8, 5에서 26.3, 7.5에서 26.0, 12에서 26.2.", tickfmt=lambda v: f"{v:.0f}")
    b = line_chart(list(zip(g, div)), dci, 0.10, 0.30, [0.10, 0.15, 0.20, 0.25, 0.30], lambda v: f"{v:.3f}",
                   "c2", "가이던스별 다양성. 1에서 0.244, 3에서 0.223, 5에서 0.194, 7.5에서 0.172, 12에서 0.157.",
                   tickfmt=lambda v: f"{v:.2f}")
    return (f'<div class="charts2"><div><p class="ctitle">그림이 문장과 맞는 정도 (CLIP 점수)</p>{a}'
            f'<p class="cnote">세로 선은 95% 구간이에요.</p></div>'
            f'<div><p class="ctitle">같은 문장으로 그린 그림끼리 서로 다른 정도 (다양성)</p>{b}'
            f'<p class="cnote">세로 선은 95% 구간이에요. 장면마다 시드 6개(15쌍)의 평균이에요.</p></div></div>')


Q3 = {  # 시드 6개 (2026-11-29), eval/results/diffusion/x4_context_n42/summary.md
      'L01': 2.59, 'L02': -0.65, 'L05': 2.91, 'L06': 10.91, 'L07': -0.93, 'L08': -2.96, 'L11': 1.23, 'L12': 2.07,
      'L13': 5.87, 'L15': -1.19, 'L16': 3.71, 'L17': -3.43, 'L18': -0.96, 'L19': 2.91, 'L21': -1.6, 'L23': 2.97,
      'L24': 4.03, 'L26': 9.72, 'L28': 5.02, 'L29': 3.55, 'L30': -0.64, 'S01': -0.42, 'S02': 0.35, 'S03': 2.22,
      'S04': 0.42, 'S07': 1.51, 'S09': 11.68, 'S12': -1.44}


def chart_q3() -> str:
    items = sorted(Q3.items(), key=lambda kv: -kv[1])
    L, R, T, B = 40, 672, 24, 262
    ymin, ymax = -6, 12
    ys = lambda v: B - (B - T) * (v - ymin) / (ymax - ymin)
    step = (R - L) / len(items)
    bw = step - 5
    out = ['<svg viewBox="0 0 680 300" role="img" aria-label="시나리오 28개의 점수 차이(B에서 A를 뺀 값). 18개는 0보다 크고 10개는 0보다 작다. 평균 +2.12.">']
    for t in (-6, -3, 0, 3, 6, 9, 12):
        out.append(f'<line x1="{L}" y1="{ys(t):.1f}" x2="{R}" y2="{ys(t):.1f}" class="{"zero" if t == 0 else "grid"}"/>')
        out.append(f'<text x="{L - 8}" y="{ys(t) + 4:.1f}" text-anchor="end" class="tick">{t:+d}</text>' if t else
                   f'<text x="{L - 8}" y="{ys(t) + 4:.1f}" text-anchor="end" class="tick">0</text>')
    for i, (k, v) in enumerate(items):
        x = L + i * step + 2.5
        y0, y1 = (ys(v), ys(0)) if v >= 0 else (ys(0), ys(v))
        h = max(y1 - y0, 1.5)
        cls = "bar" if v > 0 else "bar neg"
        out.append(f'<rect x="{x:.1f}" y="{y0:.1f}" width="{bw:.1f}" height="{h:.1f}" rx="2" class="{cls}"><title>{k}: {v:+.2f}</title></rect>')
    my = ys(2.12)
    out.append(f'<line x1="{L}" y1="{my:.1f}" x2="{R}" y2="{my:.1f}" class="mean"/>')
    out.append(f'<text x="{R}" y="{my - 6:.1f}" text-anchor="end" class="val sm">평균 +2.12</text>')
    out.append(f'<text x="{L + 3 * step + 6:.1f}" y="{ys(10.4):.1f}" class="val sm">왼쪽 두 막대: 과거 시험장(S09), 잉크 비유(L06)</text>')
    out.append(f'<text x="{(L + R) / 2:.0f}" y="292" text-anchor="middle" class="axis">시나리오 28개, 차이가 큰 순서로 정렬</text>')
    out.append('</svg>')
    return "".join(out)


def chart_detect() -> str:
    cells = ["ok"] * 56 + ["ask"] * 3 + ["bad"]
    tips = {"ok": "맞게 판단", "ask": "필요 없이 주제를 되물음", "bad": "부탁이 아닌데 슬라이드를 만듦"}
    c, s = 12, 30
    out = [f'<svg viewBox="0 0 {c * s} {5 * s}" role="img" aria-label="문장 60개 중 56개 정답, 3개는 필요 없이 되물음, 1개는 잘못 만듦.">']
    for i, k in enumerate(cells):
        x, y = (i % c) * s, (i // c) * s
        out.append(f'<rect x="{x + 2}" y="{y + 2}" width="{s - 6}" height="{s - 6}" rx="4" class="cell {k}"><title>{i + 1}번째 문장: {tips[k]}</title></rect>')
    out.append('</svg>')
    legend = ('<div class="legend"><span><i class="sw ok"></i>맞게 판단 56</span>'
              '<span><i class="sw ask"></i>필요 없이 주제를 되물음 3</span>'
              '<span><i class="sw bad"></i>부탁이 아닌데 슬라이드를 만듦 1</span></div>')
    return '<div class="waffle">' + "".join(out) + legend + '</div>'


# ---------------------------------------------------------------- 본문

CSS = """
:root{
  --bg:#ffffff; --surface:#f4f6f9; --surface2:#e8f0fa; --text:#1d2330; --text2:#5d6675; --muted:#a3aab5;
  --line:#dde2e9; --accent:#2d66ad; --accent-ink:#1f4e8c; --warn:#c4503c; --warn-soft:#efc3b9;
  color-scheme: light;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --bg:#13161b; --surface:#1b1f26; --surface2:#1b2738; --text:#e7e9ed; --text2:#a5adb9; --muted:#5f6775;
    --line:#2b313a; --accent:#79a6e0; --accent-ink:#a9c6ee; --warn:#e98470; --warn-soft:#6a3a31;
    color-scheme: dark;
  }
}
:root[data-theme="dark"]{
  --bg:#13161b; --surface:#1b1f26; --surface2:#1b2738; --text:#e7e9ed; --text2:#a5adb9; --muted:#5f6775;
  --line:#2b313a; --accent:#79a6e0; --accent-ink:#a9c6ee; --warn:#e98470; --warn-soft:#6a3a31;
  color-scheme: dark;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);
  font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif;
  font-size:17px;line-height:1.8;word-break:keep-all;overflow-wrap:break-word}
.wrap{max-width:780px;margin:0 auto;padding:64px 16px 96px}
header{margin-bottom:40px}
h1{font-size:40px;line-height:1.25;margin:0 0 14px;letter-spacing:-0.02em}
.lead{font-size:19px;color:var(--text);margin:0 0 10px}
.meta{font-size:14.5px;color:var(--text2);margin:0}
nav.toc{background:var(--surface);border-radius:12px;padding:18px 22px;margin:28px 0 8px}
nav.toc p{margin:0 0 6px;font-weight:700}
nav.toc ol{margin:0;padding-left:1.4em;columns:2;column-gap:28px;font-size:15.5px;line-height:1.9}
nav.toc a{color:var(--text);text-decoration:none}
nav.toc a:hover{color:var(--accent);text-decoration:underline}
h2{font-size:27px;line-height:1.35;margin:76px 0 18px;letter-spacing:-0.01em;scroll-margin-top:16px}
h2 .n{color:var(--accent);margin-right:10px}
h3{font-size:19.5px;margin:36px 0 8px}
p{margin:0 0 15px}
a{color:var(--accent)}
b,strong{font-weight:700}
.small{font-size:14.5px;color:var(--text2)}
figure{margin:26px 0}
figure img{width:100%;height:auto;display:block;border-radius:8px;border:1px solid var(--line);background:var(--surface)}
figcaption{font-size:14.5px;color:var(--text2);margin-top:9px;line-height:1.65}
figure.narrow{max-width:560px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.pair figure{margin:0}
.pairwrap{margin:26px 0}
.pairwrap > figcaption{margin-top:10px}
.quad{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.quad figure{margin:0}
.quad figcaption{text-align:center;margin-top:4px;font-size:14px}
.flow{display:grid;grid-template-columns:1fr 28px 1fr 28px 1fr;align-items:stretch;gap:6px;margin:24px 0 30px}
.step{background:var(--surface);border-radius:12px;padding:16px 16px 14px}
.step .k{font-weight:800;color:var(--accent);font-size:15px}
.step .t{font-weight:800;font-size:20px;margin:2px 0 4px}
.step .d{font-size:15px;color:var(--text2);line-height:1.6}
.flow .ar{display:flex;align-items:center;justify-content:center;color:var(--muted)}
.flow .ar svg{width:22px;height:22px}
table{border-collapse:collapse;width:100%}
.tablewrap{overflow-x:auto;margin:22px 0}
table.plain{font-size:15.5px}
table.plain th{text-align:left;font-weight:700;color:var(--text2);font-size:14px;padding:8px 10px;border-bottom:1px solid var(--line)}
table.plain td{padding:11px 10px;border-bottom:1px solid var(--line);vertical-align:top}
table.plain td.num{white-space:nowrap}
table.setup{margin:22px 0;font-size:16px}
table.setup th{width:8.2em;text-align:left;vertical-align:top;color:var(--accent);font-weight:700;padding:13px 14px 13px 0;border-top:1px solid var(--line)}
table.setup td{padding:13px 0;border-top:1px solid var(--line)}
table.setup tr:last-child th,table.setup tr:last-child td{border-bottom:1px solid var(--line)}
.scene{background:var(--surface);border-radius:12px;padding:6px 20px;margin:22px 0}
.scene .row{display:grid;grid-template-columns:7.5em 1fr;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}
.scene .row:last-child{border-bottom:0}
.scene .k{color:var(--text2);font-size:14.5px;padding-top:2px}
.scene .req{font-weight:700;color:var(--accent-ink)}
.chart{margin:26px 0}
.chart svg{width:100%;height:auto;display:block;overflow:visible}
.ctitle{font-weight:700;font-size:15.5px;margin:0 0 6px}
.cnote{font-size:13.5px;color:var(--text2);margin:4px 0 0}
.charts2{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:26px 0}
svg .grid{stroke:var(--line);stroke-width:1}
svg .zero{stroke:var(--text2);stroke-width:1}
svg .tick{fill:var(--text2);font-size:12px}
svg .axis{fill:var(--text2);font-size:12.5px}
svg .lab{fill:var(--text);font-size:14px;font-weight:600}
svg .val{fill:var(--text);font-size:14px;font-weight:700}
svg .val.sm{font-size:12px;font-weight:600}
svg .bar{fill:var(--accent)}
svg .bar.neg{fill:var(--muted)}
svg .bar:hover,svg .dot:hover{opacity:.75}
svg .line{fill:none;stroke-width:2}
svg .line.c1{stroke:var(--accent)} svg .dot.c1{fill:var(--accent);stroke:var(--bg);stroke-width:2}
svg .line.c2{stroke:var(--warn)} svg .dot.c2{fill:var(--warn);stroke:var(--bg);stroke-width:2}
svg .ci{stroke:var(--muted);stroke-width:1.5}
svg .mean{stroke:var(--text);stroke-width:1.2;stroke-dasharray:5 4}
svg .cell.ok{fill:var(--accent)} svg .cell.ask{fill:var(--warn-soft)} svg .cell.bad{fill:var(--warn)}
.waffle{max-width:420px;margin:24px 0}
.legend{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;color:var(--text2);margin-top:10px}
.legend .sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.sw.ok{background:var(--accent)} .sw.ask{background:var(--warn-soft)} .sw.bad{background:var(--warn)}
.bignums{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0}
.bignums div{background:var(--surface);border-radius:12px;padding:16px 20px}
.bignums .v{font-size:64px;font-weight:800;line-height:1.1}
.bignums .v.a{color:var(--text2)} .bignums .v.b{color:var(--accent)}
.bignums .l{font-size:15px;color:var(--text2)}
dl.terms{margin:18px 0}
dl.terms dt{font-weight:700;margin-top:16px}
dl.terms dd{margin:2px 0 0;color:var(--text)}
.formula{font-family:"Cambria Math","STIX Two Math","Times New Roman",serif}
footer{margin-top:80px;padding-top:20px;border-top:1px solid var(--line);font-size:14px;color:var(--text2)}
@media (max-width:640px){
  body{font-size:16.5px}
  .wrap{padding-top:40px}
  h1{font-size:31px}
  h2{font-size:23px;margin-top:60px}
  nav.toc ol{columns:1}
  .flow{grid-template-columns:1fr}
  .flow .ar svg{transform:rotate(90deg)}
  .pair,.charts2,.bignums{grid-template-columns:1fr}
  .quad{grid-template-columns:1fr 1fr}
  table.setup th,table.setup td{display:block;width:auto;border:0;padding:0}
  table.setup tr{display:block;border-top:1px solid var(--line);padding:11px 0}
  table.setup tr:last-child{border-bottom:1px solid var(--line)}
  table.setup tr:last-child th,table.setup tr:last-child td{border:0}
  .scene .row{grid-template-columns:1fr;gap:2px}
  .bignums .v{font-size:52px}
}
@media print{
  body{font-size:12pt}
  .wrap{max-width:none;padding:0}
  figure,.chart,.charts2,.scene,table,.bignums{break-inside:avoid}
  h2{break-after:avoid}
  nav.toc{display:none}
}
"""

ARROW = ('<div class="ar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6" fill="none" '
         'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>')


def setup(rows) -> str:
    return '<div class="tablewrap"><table class="setup">' + "".join(
        f"<tr><th>{h}</th><td>{d}</td></tr>" for h, d in rows) + "</table></div>"


def build() -> str:
    S = []
    a = S.append

    a(f"""<header>
<h1>NextSlide 쉽게 이해하기</h1>
<p class="lead">강의하면서 말로 부탁하면 다음 슬라이드를 만들어 주는 프로그램이에요. 이 글은 프로젝트를 처음 보는 사람을 위해 무엇을 만들었는지, 어떤 실험을 왜 했는지, 결과가 어땠는지를 차례로 설명해요.</p>
<p class="meta">DGIST 생성형 AI 수업 기말 프로젝트, 2026년 가을. 2026년 11월 29일 기준.</p>
<nav class="toc" aria-label="차례"><p>차례</p><ol>
<li><a href="#s1">한 문장으로 말하면</a></li>
<li><a href="#s2">왜 만들었나요</a></li>
<li><a href="#s3">어떻게 움직이나요</a></li>
<li><a href="#s4">앞에서 한 말을 같이 보기</a></li>
<li><a href="#s5">그림은 어떻게 그려질까요</a></li>
<li><a href="#s6">실험을 읽기 전에</a></li>
<li><a href="#s7">실험 1. 빠른 모델로 충분할까</a></li>
<li><a href="#s8">실험 2. 가이던스를 세게 하면</a></li>
<li><a href="#s9">실험 3. 강의 맥락이 도움이 될까</a></li>
<li><a href="#s10">부탁을 잘 알아듣는지</a></li>
<li><a href="#s11">아직 잘 안 되는 것</a></li>
<li><a href="#s12">정리</a></li>
<li><a href="#s13">용어 풀이</a></li>
</ol></nav>
</header>""")

    # 1
    a('<h2 id="s1"><span class="n">1</span>한 문장으로 말하면</h2>')
    a("<p>선생님이 수업 중에 “다음 슬라이드에서는 과적합을 시험 문제만 외운 학생에 비유해서 설명하겠습니다”라고 말하면, NextSlide가 그 슬라이드를 만들어 다음 장으로 준비해 둬요. 아래가 실제로 만들어진 장이에요.</p>")
    a(fig("scene_overfit.jpg", "시험 문제를 외운 학생과 과적합을 설명하는 슬라이드. 왼쪽에 문장 세 줄, 오른쪽에 고민하는 학생 그림.",
          "실제 API로 만든 슬라이드. 제목과 문장은 언어 모델이 쓰고 그림은 이미지 모델이 그렸어요. 말을 마친 뒤 완성까지 약 20초 걸렸어요."))

    # 2
    a('<h2 id="s2"><span class="n">2</span>왜 만들었나요</h2>')
    a("<p>수업을 하다 보면 준비하지 않은 설명이 그 자리에서 떠오를 때가 있어요. 학생들 표정이 어두우면 “과적합은 기출문제 답만 외운 학생 같은 거예요”처럼 비유를 꺼내는 식이죠. 그런데 그 비유를 보여 줄 슬라이드는 없어요. 지금 만들려면 수업을 멈추고 그림을 찾아야 하고요.</p>")
    a("<p>NextSlide는 이럴 때 쓰려고 만들었어요. 선생님은 하던 설명을 이어 가고, 슬라이드는 그 말을 듣고 뒤에서 만들어져요. 결과물은 PPT 파일이 아니라 웹 화면에서 넘기는 슬라이드 쇼예요. 지금은 한국어 강의만 알아들어요.</p>")

    # 3
    a('<h2 id="s3"><span class="n">3</span>어떻게 움직이나요</h2>')
    a("<p>크게 세 단계예요.</p>")
    a('<div class="flow">'
      '<div class="step"><div class="k">1</div><div class="t">듣기</div><div class="d">말소리를 글자로 받아 적어요</div></div>' + ARROW +
      '<div class="step"><div class="k">2</div><div class="t">판단</div><div class="d">슬라이드를 만들어 달라는 부탁인지 가려내요</div></div>' + ARROW +
      '<div class="step"><div class="k">3</div><div class="t">만들기</div><div class="d">슬라이드를 설계하고 필요하면 그림을 그려요</div></div>'
      '</div>')
    a("<h3>1. 듣기</h3><p>마이크로 들어온 말을 음성 인식 모델이 실시간으로 글자로 바꿔요. 이렇게 말을 글로 바꾸는 기술을 STT(Speech to Text)라고 불러요.</p>")
    a("<h3>2. 판단</h3><p>받아 적은 문장마다 슬라이드를 만들어 달라는 부탁인지 확인해요. 여기서는 AI 모델을 쓰지 않고 미리 정해 둔 규칙으로 판단해요. 말할 때마다 모델을 부르면 느리고 비용이 들고, 평범한 말에 엉뚱하게 반응할 수도 있어서예요. 아래는 실제 시험 문장이에요.</p>")
    a('<div class="tablewrap"><table class="plain"><thead><tr><th>들린 말</th><th>결과</th></tr></thead><tbody>'
      '<tr><td>“다음 장에는 결정 트리 예시를 보여주세요.”</td><td>슬라이드를 만들어요</td></tr>'
      '<tr><td>“다음 슬라이드는 만들지 마세요.”</td><td>무시해요. 하지 말라는 말이니까요</td></tr>'
      '<tr><td>“여러분이 ‘다음 슬라이드에서는 과적합을 설명하겠습니다’라고 말하면 시스템이 슬라이드를 만듭니다.”</td><td>무시해요. 다른 사람의 말을 옮긴 것이니까요</td></tr>'
      '<tr><td>“과적합은 학습 데이터에 지나치게 맞춰져서 새로운 데이터에는 잘 대응하지 못하는 현상입니다.”</td><td>아무 일도 없어요. 평범한 설명이에요</td></tr>'
      '</tbody></table></div>')
    a("<h3>3. 만들기</h3><p>부탁이 확인되면 언어 모델(LLM)이 슬라이드 설계도를 써요. 제목, 핵심 문장, 그리고 그림이 필요하면 그림 설명까지요. 그다음 이미지 모델이 그 설명대로 그림을 그려요. 그림은 노트북에서 돌아가는 확산 모델(SD-Turbo, Stable Diffusion 1.5)로 그릴 수도 있고, 인터넷의 이미지 API로 그릴 수도 있어요.</p>")
    a("<h3>발표자가 먼저 봐요</h3><p>새 장은 곧바로 학생들 화면에 뜨지 않아요. 발표자 화면에 먼저 나타나고, 발표자가 넘겨야 학생들에게 보여요. 잘못 만들어진 장을 걸러 낼 기회가 있는 거예요. 제목과 문장은 5초쯤이면 준비되니까, 그림을 기다리지 않고 먼저 넘길 수도 있어요.</p>")
    a(fig("preview_text_first.jpg", "발표자 화면의 다음 장 미리보기. 제목과 문장은 보이고 그림 자리에는 이미지 생성 중이라고 적혀 있다.",
          "발표자 화면의 다음 장 미리보기. 글이 먼저 오고, 그림은 아직 만드는 중이에요.", 800, "narrow", 566))
    a("<h3>그림이 필요할 때만 그려요</h3><p>모든 장에 그림이 필요하지는 않아요. 공식을 설명할 때는 수식이, 두 개념을 견줄 때는 비교표가 더 낫죠. 그래서 언어 모델이 그림, 수식, 텍스트, 좌우 비교, 표, 그래프 가운데 하나를 골라요. 글자와 수식은 이미지 모델에 맡기지 않고 화면에 직접 써요. 이미지 모델은 글자를 정확하게 쓰는 데 약하거든요.</p>")
    a('<figure class="pairwrap"><div class="pair">'
      f'<figure><img src="{img("real_v2_equation_gd.jpg", 900)}" alt="경사 하강법 갱신 규칙을 수식으로 보여 주는 슬라이드" loading="lazy" decoding="async"></figure>'
      f'<figure><img src="{img("real_v4_comparison.jpg", 900)}" alt="과적합과 과소적합을 좌우로 비교하는 슬라이드" loading="lazy" decoding="async"></figure>'
      '</div><figcaption>왼쪽은 “갱신 규칙을 수식으로”라고 부탁해서 나온 수식 장, 오른쪽은 “과적합과 과소적합을 비교해서”라고 부탁해서 나온 비교 장이에요. 둘 다 그림을 그리지 않아서 5초 안팎에 준비됐어요.</figcaption></figure>')

    # 4
    a('<h2 id="s4"><span class="n">4</span>가장 공들인 부분: 앞에서 한 말을 같이 보기</h2>')
    a("<p>사람은 말할 때 앞에서 한 이야기를 가리키는 일이 많아요. “그 비유로 보여 줄게요”, “이걸 그림으로” 같은 식이죠. 부탁 한 문장만 보면 무엇을 그려야 할지 알 수 없어요.</p>")
    a("<p>그래서 NextSlide는 부탁과 함께 <b>직전 90초 동안 한 말</b>과 <b>지금 띄워 놓은 장</b>을 언어 모델에 같이 넘겨요. 아래는 실험에 쓴 역사 수업 예시예요.</p>")
    a('<div class="scene">'
      '<div class="row"><div class="k">앞에서 한 말</div><div>“조선의 과거 시험은 관리를 뽑는 시험이었습니다.”<br>“오늘은 시험을 보러 한양으로 가는 선비의 하루를 따라가 보고 있어요.”<br>“선비는 며칠을 걸어서 한양에 도착했습니다.”</div></div>'
      '<div class="row"><div class="k">지금 띄운 장</div><div>과거 시험 보러 가는 길</div></div>'
      '<div class="row"><div class="k">부탁</div><div class="req">“다음 슬라이드에서는 시험장 풍경을 보여주세요.”</div></div>'
      '</div>')
    a('<figure class="pairwrap"><div class="pair">'
      f'<figure><img src="{img("s09_request_only.jpg", 900)}" alt="부탁만 줬을 때의 그림. 요즘 교실처럼 보이는 시험장." loading="lazy" decoding="async"><figcaption>부탁만 줬을 때</figcaption></figure>'
      f'<figure><img src="{img("s09_with_context.jpg", 900)}" alt="앞의 말까지 줬을 때의 그림. 조선 시대 과거 시험장." loading="lazy" decoding="async"><figcaption>앞의 말까지 줬을 때</figcaption></figure>'
      '</div><figcaption>부탁 문장, 모델, 시드(시작 잡음)는 똑같고 맥락만 달라요. 부탁만 주면 요즘 교실 같은 시험장이 나오고, 맥락을 주면 조선의 과거 시험장이 나왔어요. 프롬프트는 사람이 따로 쓰지 않았어요.</figcaption></figure>')
    a("<p>두 그림 한 쌍만 보고 효과가 있다고 말할 수는 없어요. 정말 그런지는 <a href=\"#s9\">실험 3</a>에서 시나리오 42개로 확인했어요.</p>")

    # 5
    a('<h2 id="s5"><span class="n">5</span>그림은 어떻게 그려질까요</h2>')
    a("<p>이 프로젝트의 그림은 확산 모델(diffusion model)이 그려요. 확산 모델은 처음에 아무 뜻 없는 잡음, 그러니까 텔레비전의 지지직 화면 같은 점들에서 시작해요. 그리고 여러 단계에 걸쳐 잡음을 조금씩 걷어 내면서 그림을 완성해요.</p>")
    a('<p>단계마다 모델은 “잡음을 다 걷어 내면 최종 그림은 이렇게 생겼을 거야”라는 추측을 내놓아요. 수업에서는 이 추측을 <span class="formula">x̂₀</span>(엑스 햇 제로)라고 불렀어요. NextSlide는 이 추측을 단계마다 꺼내서 그림 자리에 보여 줘요. 그래서 그림이 만들어지는 과정을 지켜볼 수 있어요.</p>')
    a('<figure><img src="' + img("denoise_strip.jpg", 1600) + '" alt="그림이 만들어지는 네 단계. 처음에는 흐릿한 색 덩어리였다가 점점 책 더미와 학생이 또렷해진다." loading="lazy" decoding="async">'
      '<div class="quad" aria-hidden="true"><figcaption>1단계</figcaption><figcaption>3단계</figcaption><figcaption>6단계</figcaption><figcaption>완성 (25단계)</figcaption></div>'
      '<figcaption>Stable Diffusion 1.5가 25단계로 과적합 비유 장면을 그리는 동안 꺼낸 추측들이에요. 처음엔 색 덩어리였다가 점점 책 더미와 학생이 또렷해져요. 노트북에서 약 11초 걸렸고, 네 장 모두 한 번의 실제 실행에서 나왔어요.</figcaption></figure>')
    a("<p>실험을 이해하려면 그림 결과를 바꾸는 손잡이 몇 개를 알아 두면 좋아요.</p>")
    a('<dl class="terms">'
      "<dt>그림 설명 문장 (프롬프트)</dt><dd>모델은 이 문장을 보면서 잡음을 어느 방향으로 걷어 낼지 정해요.</dd>"
      "<dt>단계 수</dt><dd>잡음을 걷어 내는 횟수예요. 단계마다 같은 큰 신경망을 한 번씩 돌리기 때문에 단계가 많을수록 오래 걸려요.</dd>"
      "<dt>가이던스</dt><dd>설명 문장을 얼마나 세게 따를지 정하는 값이에요. 정식 이름은 classifier-free guidance(CFG)예요. 수업에서는 값을 키우면 문장을 더 충실히 따르지만 그림끼리 비슷해질 수 있다고 배웠어요.</dd>"
      "<dt>SD-Turbo</dt><dd>원래 수십 단계가 필요한 일을 1~2단계로 끝내도록 따로 훈련한 빠른 모델이에요. 큰 모델의 실력을 빠른 모델에 옮겨 담는 이런 방법을 증류라고 해요.</dd>"
      "</dl>")

    # 6
    a('<h2 id="s6"><span class="n">6</span>실험을 읽기 전에 알아 둘 것</h2>')
    a("<h3>CLIP 점수</h3><p>그림이 문장과 얼마나 잘 맞는지 재는 점수예요. CLIP은 그림과 문장을 각각 숫자 목록으로 바꾸는 모델인데, 뜻이 비슷하면 두 숫자 목록도 비슷해져요. 두 목록이 얼마나 같은 방향을 가리키는지(코사인 유사도)에 100을 곱한 값이 CLIP 점수예요. 이 프로젝트의 그림들은 대략 15에서 35 사이였어요. 그래서 점수 자체보다 두 조건의 <b>차이</b>를 봐요.</p>")
    a("<p>CLIP 점수에는 분명한 한계가 있어요. 그림이 예쁜지, 깨졌는지, 가짜 글자가 섞였는지는 잡아내지 못해요. 그래서 실험 결과를 읽을 때 “문장과 잘 맞는다”까지만 말할 수 있어요. 공정하게 재려고 그림을 그린 모델과는 다른 CLIP 모델로 채점했어요.</p>")
    a("<h3>시드와 한 번에 하나만 바꾸기</h3><p>시드는 확산 모델이 시작하는 잡음을 정하는 번호예요. 시드가 같으면 시작 잡음도 같아요. 세 실험 모두 비교하려는 것 하나만 바꾸고 장면, 시드, 그림 크기는 똑같이 뒀어요. 그래야 바꾼 것 때문에 생긴 차이만 볼 수 있어요.</p>")
    a("<h3>장면 12개</h3><p>실험 1과 2는 강의에 나올 법한 비유 장면 12개를 썼어요. 예를 들면 “지난 시험지 답만 외운 학생이 처음 보는 문제 앞에서 당황하는 장면” 같은 문장이에요. 장면마다 시드 6개로 그려서 조건마다 그림이 72장씩 나와요.</p>")

    # 7
    a('<h2 id="s7"><span class="n">7</span>실험 1. 빠른 모델로 충분할까</h2>')
    a(setup([
        ("왜 했나요", "강의 중에 그림 한 장을 10초 넘게 기다리면 흐름이 끊겨요. 빠른 모델로 바꿔도 그림이 괜찮은지 확인하고 싶었어요."),
        ("비교한 것", "Stable Diffusion 1.5 (25단계, 가이던스 7.5)와 SD-Turbo (2단계)"),
        ("데이터", "강의 비유 장면 12개, 장면마다 시드 6개, 그림 크기 768×432"),
        ("잰 것", "그림 한 장을 만드는 시간(중앙값), 장면 문장과의 CLIP 점수"),
    ]))
    a('<div class="chart"><p class="ctitle">그림 한 장을 만드는 시간</p>' + chart_q1() + "</div>")
    a('<div class="tablewrap"><table class="plain"><thead><tr><th>모델</th><th>시간</th><th>CLIP 점수 (95% 구간)</th></tr></thead><tbody>'
      '<tr><td>Stable Diffusion 1.5, 25단계</td><td class="num">11.1초</td><td class="num">26.0 (24.2~27.7)</td></tr>'
      '<tr><td>SD-Turbo, 2단계</td><td class="num">0.66초</td><td class="num">28.2 (26.4~29.7)</td></tr>'
      '</tbody></table></div>')
    a("<p><b>결과</b>. SD-Turbo는 그림 한 장에 0.66초, SD 1.5는 11.1초가 걸렸어요. 17배쯤 빨라요. SD 1.5는 가이던스 때문에 25단계마다 예측을 두 가지(문장을 본 것과 보지 않은 것)씩 계산해서 큰 신경망을 50번 돌리는 셈이고, SD-Turbo는 2번이면 끝나거든요. CLIP 점수도 SD-Turbo가 28.2로 더 높았고, 같은 장면끼리 비교하면 12개 중 11개 장면에서 높았어요.</p>")
    a("<p>실제 시스템에서 여러 번 재 보니, 부탁이 확정된 뒤 그림까지 완성된 장이 나오는 데 SD-Turbo로는 3.6초(8번의 중앙값), 이미지 API로는 16.3초(4번의 중앙값)가 걸렸어요. SD-Turbo를 쓸 때는 그중 3초 가까이가 언어 모델이 슬라이드를 설계하는 시간이에요.</p>")
    a("<p><b>조심할 점</b>. 표의 95% 구간은 조금 겹치지만, 같은 장면끼리 짝지어 보면 차이가 분명했어요(p=0.002). 다만 SD-Turbo는 SD 1.5보다 큰 문장 이해 부품(텍스트 인코더)을 쓰는 다른 바탕 모델에서 나왔어요. 그래서 점수가 오른 것을 단계를 줄인 덕분이라고 말할 수는 없어요. SD-Turbo는 가짜 글자를 그리는 문제도 있어요(<a href=\"#s11\">11절</a>).</p>")

    # 8
    a('<h2 id="s8"><span class="n">8</span>실험 2. 가이던스를 세게 하면 어떻게 될까</h2>')
    a(setup([
        ("왜 했나요", "수업(17강)에서 가이던스를 키우면 문장은 잘 따르지만 그림의 다양성이 줄 수 있다고 배웠어요. 슬라이드 그림에서도 그런지, 어느 값이 적당한지 보고 싶었어요."),
        ("비교한 것", "가이던스 1, 3, 5, 7.5, 12. 나머지 조건은 모두 같아요"),
        ("모델", "Stable Diffusion 1.5, DDIM 샘플러 25단계"),
        ("데이터", "실험 1과 같은 장면 12개, 장면마다 시드 6개"),
        ("잰 것", "CLIP 점수, 그리고 다양성. 다양성은 같은 장면을 시드 여섯 개로 그린 그림들이 CLIP 기준으로 서로 얼마나 다른지예요(15쌍의 평균)"),
    ]))
    a('<figure><div class="quad">'
      + "".join(f'<figure><img src="{img(f, 700)}" alt="가이던스 {g}로 그린 등산객 그림" loading="lazy" decoding="async"><figcaption>가이던스 {g}</figcaption></figure>'
                for f, g in [("cfg_1.jpg", "1"), ("cfg_3.jpg", "3"), ("cfg_7_5.jpg", "7.5"), ("cfg_12.jpg", "12")]) +
      '</div><figcaption>같은 문장(“안개 낀 계곡을 걸어 내려가는 등산객”)과 같은 시드로 가이던스만 바꿔 그린 그림이에요. 1에서는 장면이 거의 만들어지지 않고, 값이 커질수록 장면이 또렷해지면서 색이 진하고 단순해져요.</figcaption></figure>')
    a(chart_q2())
    a("<p><b>결과</b>. 가이던스를 1에서 3으로 올리자 CLIP 점수가 23.0에서 25.8로 올랐고(12개 장면 모두), 그 뒤로는 거의 그대로였어요. 다양성은 0.244에서 0.157로 계속 줄었고, 12에서는 12개 장면 모두 1보다 낮았어요. 수업에서 배운 대로 문장을 잘 따르는 것과 그림이 다양한 것 사이에 주고받는 관계가 있었어요.</p>")
    a("<p><b>시스템에 어떻게 썼나요</b>. 과정을 보여 주는 SD 1.5 모드는 가이던스 7.5를 써요. 점수 곡선이 평평해진 구간이에요. 빠른 모델인 SD-Turbo는 가이던스 없이 돌아가는데, 가짜 글자를 줄여 보려고 약한 가이던스를 켜 봤더니 30~40% 느려졌는데 가짜 글자는 그대로였어요. 그래서 가이던스 없이 둬요.</p>")
    a("<p><b>조심할 점</b>. 3, 5, 7.5, 12 사이의 CLIP 점수 차이는 구별할 수 없어요. 처음에 시드를 2개만 썼을 때는 다양성이 3과 5 사이에서 거꾸로 오르는 것처럼 보였는데, 6개로 늘리자 그 현상은 사라졌어요. 표본을 늘려야 하는 이유를 보여 주는 예예요. 장면은 여전히 12개뿐이에요.</p>")

    # 9
    a('<h2 id="s9"><span class="n">9</span>실험 3. 강의 맥락을 주면 그림이 더 맞을까</h2>')
    a("<p><a href=\"#s4\">4절</a>의 “앞에서 한 말을 같이 보기”가 정말 그림을 의도에 가깝게 만드는지 확인하는 실험이에요. 이 프로젝트에서 가장 중요한 실험이에요.</p>")
    a(setup([
        ("데이터", "강의 시나리오 42개. 30개는 이 수업 강의자료(확산 모델, VAE 등)를 바탕으로, 12개는 역사, 생물, 머신러닝 기초 같은 다른 수업 장면으로 만들었어요. 개발을 도운 AI와 함께 썼어요."),
        ("시나리오 하나", "앞에서 한 말 세 문장, 지금 띄운 장, 부탁 한 문장, 그리고 정답 장면이 있어요. 정답 장면은 선생님이 원했을 그림을 영어 한 문장으로 적은 거예요."),
        ("공정하게 하려고", "정답 장면은 그림을 만들기 전에 적어서 git에 저장해 뒀어요. 결과를 보고 정답을 고칠 수 없게 하려는 거예요."),
        ("비교한 것", "A는 부탁만, B는 부탁에 앞의 말 세 문장과 지금 띄운 장을 더해요. 언어 모델(gpt-6-luna), 이미지 모델(SD-Turbo 2단계), 시드는 같아요."),
        ("잰 것", "그림과 정답 장면 문장의 CLIP 점수를 시나리오마다 B와 A로 짝지어 뺀 값(B − A). 그리고 언어 모델이 무엇을 그릴지 되물은 횟수"),
    ]))
    a("<p>예를 들어 확산 모델 강의에서 가져온 시나리오는 이래요.</p>")
    a('<div class="scene">'
      '<div class="row"><div class="k">앞에서 한 말</div><div>“확산 모델의 순방향 과정은 이미지에 잡음을 조금씩 더합니다.”<br>“잉크 한 방울을 물에 떨어뜨리면 점점 퍼져서 결국 균일해지는 것과 같다고 했습니다.”<br>“끝에 가면 원래 모양은 전혀 알아볼 수 없습니다.”</div></div>'
      '<div class="row"><div class="k">지금 띄운 장</div><div>순방향: 잡음 더하기</div></div>'
      '<div class="row"><div class="k">부탁</div><div class="req">“다음 슬라이드에서는 역방향 과정을 같은 비유로 보여주세요.”</div></div>'
      '<div class="row"><div class="k">정답 장면</div><div>물컵 속에 퍼졌던 잉크가 다시 한 방울로 모이는 장면</div></div>'
      '</div>')
    a("<p>A만 받은 언어 모델은 “같은 비유”가 무엇인지 알 수 없어요. B를 받은 언어 모델은 잉크 비유를 알고 있어요.</p>")
    a('<div class="chart"><p class="ctitle">시나리오별 점수 차이 (B − A, 0보다 위면 맥락을 준 쪽이 정답에 더 가까움)</p>' + chart_q3() + "</div>")
    a("<p><b>결과</b>. A와 B 모두 그림이 나온 시나리오 28개에서 B의 점수가 평균 2.12점 높았어요(그림은 시나리오마다 시드 6개로 그려 평균했어요). 28개 중 18개에서 B가 높았어요. 가장 큰 두 막대는 앞에서 본 과거 시험장과 잉크 비유예요. 이 둘이 평균을 끌어올려서, 보통의 차이(중앙값)는 1.8점쯤이에요. 차이가 1점보다 큰 시나리오 21개만 보면 16개에서 B가 높았어요.</p>")
    a("<p>이 차이가 우연인지 보려고 순열 검정이라는 방법을 썼어요. 맥락이 아무 효과도 없다고 가정하고, 시나리오마다 A와 B 이름표를 무작위로 바꿔 가며 평균 차이를 2만 번 다시 계산했어요. 그중 지금만큼 큰 차이가 나온 경우는 약 0.5%였어요(p=0.005). 우연만으로는 잘 나오지 않는 차이라는 뜻이에요. 언어 모델이 쓴 그림 설명 문장도 B에서 정답 장면에 더 가까웠어요(p=0.002).</p>")
    a('<div class="bignums"><div><div class="v a">7번</div><div class="l">맥락 없이(A) 무엇을 그릴지 되물은 횟수, 42개 중</div></div>'
      '<div><div class="v b">0번</div><div class="l">맥락을 줬을 때(B) 되물은 횟수</div></div></div>')
    a("<p>맥락이 없으면 “그 비유로 보여 주세요”만 듣고는 어떤 비유인지 알 수 없어요. 이럴 때 엉뚱한 그림을 그리는 대신 되묻는 것이 맞는 행동이에요. 맥락을 주자 되묻는 경우가 없어졌어요. 되물은 7개는 그림이 없어서 위 막대 그래프에서는 빠졌어요.</p>")
    a("<p><b>조심할 점</b>. 시나리오와 정답 장면을 만든 쪽과 실험한 쪽이 같아요. 점수도 CLIP 하나뿐이에요. 맥락은 짧고 깔끔한 세 문장이었는데, 실제 강의를 받아 적은 글에는 군말과 인식 오류가 섞여요. 사람이 보고 판단해도 같은 결론이 나오는지, 실제 강의에서도 같은지는 아직 확인하지 않았어요. 맥락을 줬더니 오히려 점수가 떨어진 시나리오도 10개 있어요.</p>")

    # 10
    a('<h2 id="s10"><span class="n">10</span>부탁을 잘 알아듣는지도 쟀어요</h2>')
    a("<p>2단계(판단)의 규칙이 잘 맞는지 문장 60개로 시험했어요. 분명한 부탁, 여러 조각으로 끊겨 들어온 부탁, 평범한 설명, 하지 말라는 말, 다른 사람의 말을 옮긴 문장, 애매한 문장, 중간에 끊긴 문장을 섞었어요.</p>")
    a(chart_detect())
    a("<p><b>결과</b>. 60개 중 56개를 맞혔어요(93.3%). 진짜 부탁을 놓친 적은 한 번도 없었어요. 부탁이 아닌데 슬라이드를 만든 경우가 1번, 필요 없이 주제를 되물은 경우가 3번이었어요.</p>")
    a("<p><b>조심할 점</b>. 시험 문장을 규칙을 만든 쪽에서 직접 썼고, 음성 인식을 거친 실제 문장이 아니에요. 실제 강의에서는 이보다 낮을 수 있어요.</p>")

    # 11
    a('<h2 id="s11"><span class="n">11</span>아직 잘 안 되는 것</h2>')
    a(fig("fake_text.jpg", "머리를 감싼 사람 뒤로 읽을 수 없는 글줄이 가득한 종이와 화면이 그려진 그림",
          "SD-Turbo가 그린 그림. 뒤쪽 종이에 읽을 수 없는 가짜 글줄이 가득해요.", 900, "narrow"))
    a("<p><b>가짜 글자</b>. SD-Turbo는 종이, 간판, 화면이 나오는 장면에 읽을 수 없는 가짜 글자를 그려요. 직접 세어 보니 34장 중 9장 정도였어요. 언어 모델에게 “종이는 빈 종이로 묘사하라”는 규칙을 줘 봤지만 줄지 않았어요. 슬라이드의 글자는 화면에 따로 쓰기 때문에, 그림 속 가짜 글자는 방해만 돼요.</p>")
    a("<p><b>평가 방법</b>. 그림 평가는 CLIP 점수 하나뿐이에요. 다음 단계는 어느 조건의 그림인지 모르는 사람들이 점수를 매기는 블라인드 평가예요.</p>")
    a("<p><b>측정 횟수</b>. 실제 API를 쓸 때의 속도는 단계마다 한 번씩만 쟀어요. 반복해서 재야 평균과 실패율을 말할 수 있어요.</p>")

    # 12
    a('<h2 id="s12"><span class="n">12</span>정리</h2>')
    a("<p>NextSlide는 말로 부탁하면 다음 슬라이드를 만들어 주는 발표 도구예요. 분명한 부탁에만 반응하고, 새 장은 발표자가 먼저 보고 넘겨요.</p>")
    a("<p>실험에서는 빠른 모델(SD-Turbo)로 그림 한 장을 1초 안에 그릴 수 있었고, 장 전체도 3.6초 정도에 준비됐어요(8번의 중앙값). 가이던스는 3을 넘기면 점수는 그대로이고 다양성만 줄었어요. 가장 중요한 결과는 앞에서 한 말을 같이 주면 그림이 선생님의 의도에 더 가까워졌다는 점이에요(42개 시나리오, p=0.005).</p>")
    a("<p>남은 숙제는 가짜 글자를 없애는 것, 그리고 사람의 눈으로 다시 평가하는 것이에요.</p>")

    # 13
    a('<h2 id="s13"><span class="n">13</span>용어 풀이</h2>')
    terms = [
        ("음성 인식 (STT)", "말소리를 글자로 바꾸는 기술이에요."),
        ("언어 모델 (LLM)", "글을 읽고 글을 쓰는 큰 AI 모델이에요. ChatGPT가 대표적이에요. 여기서는 슬라이드 설계도를 써요."),
        ("확산 모델", "잡음에서 시작해 잡음을 조금씩 걷어 내며 그림을 만드는 생성 모델이에요. Stable Diffusion이 대표적이에요."),
        ("프롬프트", "모델에게 주는 설명 문장이에요."),
        ('<span class="formula">x̂₀</span>', "확산 모델이 각 단계에서 내놓는 최종 그림에 대한 추측이에요."),
        ("단계 (스텝)", "확산 모델이 잡음을 걷어 내는 횟수예요. 많을수록 오래 걸려요."),
        ("가이던스 (CFG)", "프롬프트를 얼마나 세게 따를지 정하는 값이에요."),
        ("증류", "큰 모델이 여러 단계로 하던 일을 적은 단계로 하도록 다른 모델을 훈련하는 방법이에요. SD-Turbo가 이렇게 만들어졌어요."),
        ("시드", "확산 모델의 시작 잡음을 정하는 번호예요. 같으면 같은 잡음에서 시작해요."),
        ("CLIP 점수", "그림과 문장이 얼마나 잘 맞는지 나타내는 점수예요. 그림의 품질은 재지 못해요."),
        ("다양성", "같은 문장으로 그린 그림끼리 얼마나 다른지를 나타낸 값이에요."),
        ("95% 구간", "데이터가 조금 달랐다면 평균이 어디쯤 나올 수 있었는지를 보여 주는 범위예요. 두 조건의 구간이 많이 겹치면 차이가 있다고 말하기 어려워요."),
        ("p값", "효과가 전혀 없다고 가정했을 때 지금만큼 큰 차이가 우연히 나올 확률이에요. 작을수록 우연이 아닐 가능성이 커요. 흔히 0.05보다 작으면 의미 있는 차이로 봐요."),
        ("mock 모드", "실제 AI 대신 정해진 가짜 응답으로 화면만 돌려 보는 모드예요. API 키가 없어도 프로그램을 실행해 볼 수 있어요."),
    ]
    a('<dl class="terms">' + "".join(f"<dt>{t}</dt><dd>{d}</dd>" for t, d in terms) + "</dl>")

    a("<footer><p>더 자세한 내용은 소스 코드 저장소에 있어요. 실행 방법은 <code>README.md</code>, 실험 조건과 결과는 <code>docs/diffusion-experiments.md</code>, 실험 원자료는 <code>eval/results/diffusion/</code>에 있어요.</p>"
      "<p>이 문서의 수치는 모두 실제 실행 결과예요. 그림 평가는 CLIP 점수만 썼고 사람 평가는 하지 않았어요.</p></footer>")
    return "\n".join(S)


def main() -> None:
    body = build()
    html = ("<!doctype html>\n<html lang=\"ko\">\n<head>\n<meta charset=\"utf-8\">\n"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
            "<title>NextSlide 쉽게 이해하기</title>\n"
            "<meta name=\"description\" content=\"말로 부탁하면 다음 슬라이드를 만들어 주는 NextSlide 프로젝트를 처음 보는 학생을 위해 설명한 글\">\n"
            f"<style>{CSS}</style>\n</head>\n<body>\n<main class=\"wrap\">\n{body}\n</main>\n</body>\n</html>\n")
    for bad in ("·", "—", "→"):
        assert bad not in html, f"금지 문자 {bad!r}"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUT} {OUT.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
