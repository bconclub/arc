# Builds the Axlrate cohort handbook PDF: modules with diagrams, then every source as an annex.
# Usage: python build.py <version>   (writes ../axlrate-handbook-v<version>.html and .pdf)
# House format: white page, black text, PROXe violet only as a highlight, no logos.
import re, sys, html, pathlib, subprocess, datetime
from figs import FIGS

V = sys.argv[1] if len(sys.argv) > 1 else "3"
HERE = pathlib.Path(__file__).parent
KB = HERE.parent
SRC = KB.parent                       # docs/gtm/learning/axlrate-gtm
TEAM = SRC.parent / "team"
ACCENT = "#c4b5fd"


def rd(p):
    return pathlib.Path(p).read_text(encoding="utf-8").replace("\r", "")


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(^|[^*])\*([^*\s][^*]*)\*", r"\1<i>\2</i>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", s)
    return s


def render(md):
    lines = md.split("\n"); out = []; i = 0
    while i < len(lines):
        l = lines[i]
        if not l.strip(): i += 1; continue
        m = re.match(r"\{\{fig:(\w+)\}\}", l.strip())
        if m: out.append(f'<figure>{FIGS[m.group(1)]}</figure>'); i += 1; continue
        if l.startswith("```"):
            i += 1; buf = []
            while i < len(lines) and not lines[i].startswith("```"): buf.append(lines[i]); i += 1
            i += 1; out.append("<pre>" + html.escape("\n".join(buf)) + "</pre>"); continue
        if re.match(r"^---+\s*$", l): out.append("<hr>"); i += 1; continue
        h = re.match(r"^(#{1,4})\s+(.*)", l)
        if h:
            n = len(h.group(1)); t = h.group(2)
            anchor = ""
            if n == 1:
                anchor = ' id="s%d"' % len(TOC); TOC.append(t)
            out.append(f"<h{n}{anchor}>{inline(t)}</h{n}>"); i += 1; continue
        if l.startswith(">"):
            b = []
            while i < len(lines) and lines[i].startswith(">"): b.append(re.sub(r"^>\s?", "", lines[i])); i += 1
            out.append('<div class="note">' + "<br>".join(inline(x) for x in b) + "</div>"); continue
        if l.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"): rows.append(lines[i]); i += 1
            cells = lambda r: [c.strip() for c in r.strip().strip("|").split("|")]
            body = [r for k, r in enumerate(rows) if not (k == 1 and re.match(r"^\|?[\s:|-]+$", r))]
            out.append("<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in cells(body[0])) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in cells(r)) + "</tr>" for r in body[1:]) + "</tbody></table>")
            continue
        li = re.match(r"^(\s*)(-|\d+\.)\s+(.*)", l)
        if li:
            ordered = li.group(2)[0].isdigit(); items = []
            while i < len(lines):
                m2 = re.match(r"^(\s*)(-|\d+\.)\s+(.*)", lines[i])
                if m2: items.append([len(m2.group(1)) > 1, m2.group(3)]); i += 1; continue
                if re.match(r"^\s{2,}\S", lines[i]) and items: items[-1][1] += " " + lines[i].strip(); i += 1; continue
                break
            tag = "ol" if ordered else "ul"
            out.append(f"<{tag}>" + "".join(f'<li class="{"sub" if s else ""}">{inline(t)}</li>' for s, t in items) + f"</{tag}>")
            continue
        p = [lines[i].strip()]; i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||>|\s*(-|\d+\.)\s|---|```|\{\{)", lines[i]):
            p.append(lines[i].strip()); i += 1
        out.append(f"<p>{inline(' '.join(p))}</p>")
    return "\n".join(out)


def demote(md, n=1):
    return re.sub(r"^(#{1,3}) ", lambda m: "#" * min(len(m.group(1)) + n, 4) + " ", md, flags=re.M)


def body(p):  # a source file without its own title line
    t = rd(p)
    return re.sub(r"\A# .*\n", "", t).strip()


def title_of(p):
    return rd(p).split("\n", 1)[0].lstrip("# ").strip()


TOC = []
parts = [rd(HERE / "modules.md")]

# Annexes
sessions = sorted(SRC.glob("session-*.md"))
ann = ["# Annex A. Session notes, in full\n\nEvery cohort session as it was written up after the call. Sessions 00 to 07 come from Z's handwritten notes and the 22 Oct call (02 is missing), so they sit in the method summary first.\n\n## The method and sessions 00 to 07\n\n" + demote(body(SRC / "method.md"), 2)]
for s in sessions:
    ann.append(f"## {title_of(s)}\n\n" + demote(body(s), 1))
parts.append("\n\n".join(ann))
parts.append("# Annex B. The PROXe pain model (what the agents run on)\n\nLive copy for agents: ARC `arc_context.sales_pain_model`.\n\n" + demote(body(SRC / "pain-model.md"), 1))
parts.append("# Annex C. The PROXe demo frame\n\nFrom the Ashapura demo, 10 Dec 2026.\n\n" + demote(body(TEAM / "demo-frame.md"), 1))
parts.append("# Annex D. Coach 1:1, 12 Dec 2026: notes\n\n" + demote(body(SRC / "coach-1on1-2026-12-12.md"), 1))
parts.append("# Annex E. The three brands\n\n" + demote(body(HERE / "brands.md"), 1))
tx = rd(SRC / "transcripts" / "2026-12-12-coach-1on1.txt").split("\n", 1)[1]
parts.append("# Annex F. Coach 1:1 transcript, 12 Dec 2026\n\nMachine transcript (faster-whisper, English), 23 minutes. Speakers are not labelled: the coach asks, Z answers. "
             "Misheard words include \"proxy\" (PROXe), \"Go Avega\" (Goavega), \"wind chases\" (Windchasers), \"Pro and Pro\" (likely ProInfra).\n\n```\n" + tx.strip() + "\n```")
parts.append(rd(HERE / "annex-gh.md"))

md = "\n\n".join(parts)
content = render(md)

today = datetime.date.today().strftime("%d %b %Y").lstrip("0")
toc_html = "".join(f'<li><a href="#s{k}">{inline(t)}</a></li>' for k, t in enumerate(TOC))
cover = f"""<section class="cover">
<div class="kicker">Axlrate sales cohort 24 · internal</div>
<h1 class="ct">The Axlrate Handbook</h1>
<p class="sub">Everything from the first session (September 2026) to the coach 1:1 (12 December 2026), set out as modules,
with a picture for every idea, how it runs on PROXe, and every source note as an annex.</p>
<p class="ver">Version {V} · built {today} · v2 was the 9 Dec knowledge base</p>
<div class="note">Internal only: our team and cohort 24. Never name TEMQ, VPP, BOQ, CRQ, CVP or 7S to a prospect, and never post this outside.
Live copy for agents: ARC <code>arc_context</code> keys <code>sales_pain_model</code>, <code>gtm_learnings</code>, <code>gtm_handoff</code>, <code>gtm_brief</code>.</div>
</section>
<section class="toc"><h2>Contents</h2><ol>{toc_html}</ol></section>"""

css = f"""
@page{{size:A4;margin:16mm 17mm 16mm 17mm}}
*{{box-sizing:border-box}}
body{{font:10.3pt/1.5 Arial,Helvetica,sans-serif;color:#000;background:#fff;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
h1{{font-size:21pt;line-height:1.15;margin:0 0 8pt;break-before:page}}
h1::after{{content:"";display:block;width:34pt;height:4pt;background:{ACCENT};margin-top:6pt}}
h2{{font-size:13pt;margin:16pt 0 6pt;padding-bottom:3pt;border-bottom:1px solid #000;break-after:avoid}}
h3{{font-size:11pt;margin:12pt 0 4pt;break-after:avoid}}
h4{{font-size:10.3pt;margin:10pt 0 3pt;break-after:avoid}}
p{{margin:0 0 7pt}}
b{{background:linear-gradient(transparent 58%,{ACCENT}99 58%)}}
td b,th b,.note b{{background:none}}
ul,ol{{margin:0 0 8pt;padding-left:16pt}}li{{margin:0 0 3pt}}li.sub{{margin-left:14pt}}
table{{width:100%;border-collapse:collapse;margin:4pt 0 10pt;font-size:9.2pt}}
th,td{{border:1px solid #000;padding:4pt 6pt;text-align:left;vertical-align:top}}
th{{background:#000;color:#fff;font-weight:bold}}
tr,p,li,.note,figure{{break-inside:avoid}}
figure{{margin:8pt 0 12pt;padding:10pt;border:1px solid #000;border-radius:4pt}}
figure svg{{display:block}}
.note{{border-left:3pt solid {ACCENT};background:#f4f4f4;padding:6pt 9pt;margin:0 0 10pt;font-size:9.3pt}}
code{{font-family:Consolas,monospace;font-size:8.8pt;background:#f0f0f0;padding:0 2pt}}
pre{{font-family:Consolas,monospace;font-size:8pt;line-height:1.4;white-space:pre-wrap;margin:0}}
hr{{border:0;border-top:1px solid #000;margin:12pt 0}}
.cover{{height:250mm;display:flex;flex-direction:column;justify-content:center}}
.cover .kicker{{font-size:10pt;letter-spacing:.5pt;text-transform:uppercase;margin-bottom:10pt}}
.cover h1.ct{{font-size:40pt;break-before:auto;margin:0 0 14pt}}
.cover h1.ct::after{{width:60pt;height:6pt;margin-top:12pt}}
.cover .sub{{font-size:13pt;max-width:150mm}}
.cover .ver{{font-size:10pt;margin:10pt 0 18pt}}
.toc{{break-before:page}}
.toc ol{{columns:1;font-size:10.5pt;padding-left:18pt}}
.toc li{{margin:0 0 4pt}}
.toc a{{color:#000;text-decoration:none}}
"""

doc = f'<!doctype html><html><head><meta charset="utf-8"><title>The Axlrate Handbook v{V}</title><style>{css}</style></head><body>{cover}{content}</body></html>'
out_html = KB / f"axlrate-handbook-v{V}.html"
out_pdf = KB / f"axlrate-handbook-v{V}.pdf"
out_html.write_text(doc, encoding="utf-8")
(KB / f"axlrate-handbook-v{V}.md").write_text(md + "\n", encoding="utf-8", newline="\n")
chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe"
subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={out_pdf}",
                out_html.resolve().as_uri()], check=True, capture_output=True)
print("wrote", out_pdf, len(TOC), "sections")
