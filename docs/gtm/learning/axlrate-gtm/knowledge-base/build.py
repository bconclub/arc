# Builds the Axlrate GTM knowledge base: python build.py <version>, then doc-pdf.mjs renders the PDF.
import re, sys, pathlib
v = sys.argv[1] if len(sys.argv) > 1 else "1"
here = pathlib.Path(__file__).parent; src = here.parent
def demote(md, n):
    return re.sub(r"^(#{1,3}) ", lambda m: "#" * min(len(m.group(1)) + n, 4) + " ", md, flags=re.M)
def body(f):  # drop the file's own title and header note; the part heading replaces them
    t = (src / f).read_text(encoding="utf-8").replace("\r", "")
    t = re.sub(r"\A# .*\n", "", t)
    return t.strip()
parts = [(here / "intro.md").read_text(encoding="utf-8").replace("v1", f"v{v}").strip()]
parts.append("## Part 1. The method and the models\n\n" + demote(body("method.md"), 1))
parts.append("## Part 2. The PROXe pain model (what agents run on)\n\n" + demote(body("pain-model.md"), 1))
for f in sorted(src.glob("session-*.md")):
    title = (src / f.name).read_text(encoding="utf-8").splitlines()[0].lstrip("# ")
    parts.append(f"## Part 3. {title}\n\n" + demote(body(f.name), 1))
out = here / f"axlrate-knowledge-base-v{v}.md"
out.write_text("\n\n---\n\n".join(parts) + "\n", encoding="utf-8", newline="\n")
print("wrote", out)
