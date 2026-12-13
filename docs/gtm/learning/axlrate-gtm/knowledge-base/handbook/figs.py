# Diagrams for the Axlrate handbook. Black and white, PROXe violet only as a highlight. No logos.
A = "#c4b5fd"   # accent fill
AL = "#ede9fe"  # light accent fill
G = "#f2f2f2"   # light grey fill


def _txt(x, y, text, size=13, bold=False, anchor="middle", fill="#000"):
    size = round(size * 1.12, 1)
    lines = text.split("\n")
    lh = size * 1.25
    y0 = y - (len(lines) - 1) * lh / 2
    w = ' font-weight="bold"' if bold else ""
    out = []
    for i, ln in enumerate(lines):
        ln = ln.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        out.append(f'<text x="{x}" y="{y0 + i * lh + size * 0.35:.1f}" font-size="{size}" text-anchor="{anchor}" fill="{fill}"{w}>{ln}</text>')
    return "".join(out)


def box(x, y, w, h, text, fill="#fff", bold=False, size=13, rx=6, stroke="#000", sw=1.4, dash=False, tcolor="#000"):
    d = ' stroke-dasharray="5 4"' if dash else ""
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'
            + _txt(x + w / 2, y + h / 2, text, size, bold, "middle", tcolor))


def arrow(x1, y1, x2, y2, sw=1.6, color="#000"):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}" marker-end="url(#ah)"/>'


def label(x, y, text, size=12, bold=False, anchor="middle", fill="#000"):
    return _txt(x, y, text, size, bold, anchor, fill)


def svg(w, h, body):
    defs = ('<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            '<path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker></defs>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" font-family="Arial, Helvetica, sans-serif">{defs}{body}</svg>'


def chain(items, w=900, bw=None, h=70, y=20, gap=26, fills=None, size=12):
    n = len(items)
    bw = bw or (w - gap * (n - 1)) / n
    out = []
    for i, t in enumerate(items):
        x = i * (bw + gap)
        f = (fills or {}).get(i, "#fff")
        out.append(box(x, y, bw, h, t, fill=f, size=size))
        if i < n - 1:
            out.append(arrow(x + bw + 2, y + h / 2, x + bw + gap - 2, y + h / 2))
    return "".join(out)


FIGS = {}

# 0. The map of everything
def _map():
    b = []
    b.append(label(450, 16, "ONE SALE, START TO FINISH", 12, True))
    row1 = ["FIND\nIMP, ICoP, IPP\n7S: scout, screen", "PREPARE\nsketch, what is at stake\none outcome per call", "CONVERSE\nBOQ to CRQ\noutcome, not benefit", "MOVE THE LISTENING\nconditioned to\nconsequence-driven"]
    row2 = ["QUANTIFY\nloss as per TEMQ\npain in rupees", "POSITION\nVPP: painkiller", "COMMIT\nTEMQ actions\nmoney moves to us", "PROVE\nday-2 trial\nresult as a delta"]
    bw, gap, h = 200, 33.3, 78
    for i, t in enumerate(row1):
        x = i * (bw + gap)
        b.append(box(x, 34, bw, h, t, fill=AL if i == 2 else "#fff", size=12))
        if i < 3: b.append(arrow(x + bw + 2, 73, x + bw + gap - 2, 73))
    b.append(f'<path d="M{3*(bw+gap)+bw/2},{34+h} L{3*(bw+gap)+bw/2},{140} L{bw/2},{140} L{bw/2},{150}" fill="none" stroke="#000" stroke-width="1.6" marker-end="url(#ah)"/>')
    for i, t in enumerate(row2):
        x = i * (bw + gap)
        b.append(box(x, 154, bw, h, t, fill=A if i == 0 else "#fff", size=12))
        if i < 3: b.append(arrow(x + bw + 2, 193, x + bw + gap - 2, 193))
    b.append(box(0, 258, 900, 40, "SEIZE: the buyer buys. It is their job, not ours. Everything above makes it easy.", fill="#000", size=13, bold=True, tcolor="#fff"))
    b.append(box(0, 312, 290, 46, "CAUSAL LAW\nstay in contact with reality", fill=G, size=11))
    b.append(box(305, 312, 290, 46, "TRIFECTA\na routine for every activity", fill=G, size=11))
    b.append(box(610, 312, 290, 46, "CVP\nclarity, visibility, predictability", fill=G, size=11))
    b.append(label(450, 374, "the foundation under every step", 11))
    return svg(900, 384, b and "".join(b))
FIGS["map"] = _map()

# Causal law: seven running together
def _causal():
    import math
    items = ["Sustained contact\nwith reality", "Cognition", "Structure", "Clarity", "Alignment", "Integration", "Outcomes"]
    cx, cy, r = 450, 215, 175
    b = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#000" stroke-width="1.2" stroke-dasharray="4 5"/>']
    b.append(f'<circle cx="{cx}" cy="{cy}" r="58" fill="{AL}" stroke="#000" stroke-width="1.4"/>')
    b.append(label(cx, cy, "All seven\nrun together,\nnot in steps", 12, True))
    for i, t in enumerate(items):
        a = -math.pi / 2 + i * 2 * math.pi / 7
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        b.append(box(x - 66, y - 24, 132, 48, f"{i+1}. {t}", fill=A if i == 0 else "#fff", size=11))
    return svg(900, 430, "".join(b))
FIGS["causal"] = _causal()

# Trifecta grid
def _trifecta():
    b = []
    heads = ["Buyer stage", "Funnel", "Lead stage", "For each: activities, tools,\nprocess, ability 1 to 5"]
    rows = [["Awareness", "TOFU", "Lead generation"], ["Consideration", "MOFU", "Lead management"], ["Purchase", "BOFU", "Lead closing"]]
    xs = [0, 180, 330, 520]; ws = [170, 140, 180, 380]
    for j, hd in enumerate(heads):
        b.append(box(xs[j], 0, ws[j], 46, hd, fill="#000", size=12, bold=True, tcolor="#fff"))
    for i, r in enumerate(rows):
        y = 58 + i * 58
        for j, c in enumerate(r):
            b.append(box(xs[j], y, ws[j], 48, c, fill=AL if j == 0 else "#fff", size=12))
        b.append(box(520, y, 380, 48, "perceived ability  vs  what is actually done", fill=G, size=11, dash=True))
    b.append(label(450, 246, "Every activity needs a routine, or it does not get done.", 12, True))
    return svg(900, 256, "".join(b))
FIGS["trifecta"] = _trifecta()

# TEMQ: four + words vs actions
def _temq():
    b = []
    q = [("TIME", "am I saving time?"), ("EFFORT", "am I saving effort?"), ("MONEY", "am I making or\nsaving money?"), ("QUALITY", "am I delivering\nbetter quality?")]
    for i, (t, s) in enumerate(q):
        x = (i % 2) * 215; y = (i // 2) * 105
        b.append(box(x, y, 205, 95, "", fill=AL if t == "MONEY" else "#fff"))
        b.append(label(x + 102, y + 30, t, 16, True)); b.append(label(x + 102, y + 64, s, 12))
    b.append(label(215, 228, "What every buyer cares about", 12, True))
    # words vs actions
    b.append(box(480, 0, 200, 60, "WORDS\nwhat they say", size=12))
    b.append(box(700, 0, 200, 60, "ACTIONS\nwhat they do", fill=A, size=12, bold=True))
    b.append(label(690, 84, "Score each 1 to 5. Actions count; words mostly don't.", 11))
    b.append(label(690, 102, "The gap between the two is the read.", 11, True))
    b.append(box(480, 124, 420, 86, "Commitment rises in Time and Effort first,\nthen Money. Money counts only when money\nmoves towards us.", fill=G, size=12))
    return svg(900, 240, "".join(b))
FIGS["temq"] = _temq()

# Money actions ladder
def _money():
    b = []
    steps = ["1  Default: price talk, budget talk, \"send it\"", "2  Loops in their finance team", "3  Asks for GST, vendor registration, payment terms", "4  Asks for invoice, bank details; gives a pay date", "5  Pays"]
    for i, s in enumerate(steps):
        y = 220 - i * 50; x = i * 36
        b.append(box(x, y, 430, 42, s, fill=A if i == 4 else (AL if i else G), size=12, bold=(i == 4)))
    b.append(box(630, 20, 270, 242, "NOT money actions\n\n- agreeing to the price\n- their ad spend elsewhere\n  (capability, not commitment)\n- asking for a proposal\n  (that is Time and Effort)", size=12, dash=True))
    return svg(900, 270, "".join(b))
FIGS["money"] = _money()

# VPP staircase
def _vpp():
    b = []
    st = [("VALUE PROVIDER", "\"nice, send details\"\nno urgency"), ("PROBLEM SOLVER", "\"interesting, later\"\nsome urgency"), ("PAINKILLER", "\"I need this now\"\nbuying is easy")]
    for i, (t, s) in enumerate(st):
        x = i * 300; y = 170 - i * 70
        b.append(box(x, y, 280, 60, t, fill=A if i == 2 else ("#fff" if i == 0 else AL), size=14, bold=True))
        b.append(label(x + 140, y + 84, s, 11))
    b.append(arrow(20, 270, 880, 270, sw=2))
    b.append(label(450, 290, "URGENCY rises. Only their own loss, said out loud in their numbers, moves them up.", 12, True))
    return svg(900, 300, "".join(b))
FIGS["vpp"] = _vpp()

# Configuration loop
def _config():
    b = []
    b.append(box(0, 40, 190, 70, "1. Set ONE outcome\nbefore the call\n(start: close the deal)", fill=AL, size=12))
    b.append(box(235, 40, 190, 70, "2. Check reality\nin the first minutes", size=12))
    b.append(box(470, 40, 190, 70, "3. Read TEMQ live:\nquestions? engaged?\nmore time?", size=12))
    b.append(box(705, 0, 195, 60, "Rising: reset UP\n(invoice, visit, payment)", fill=A, size=12))
    b.append(box(705, 90, 195, 60, "Low: reset DOWN to one\nsmaller outcome, say it\nin one line", size=11))
    for x in (190, 425): b.append(arrow(x + 2, 75, x + 43, 75))
    b.append(arrow(662, 65, 703, 35)); b.append(arrow(662, 85, 703, 115))
    b.append(f'<path d="M800,152 L800,190 L95,190 L95,114" fill="none" stroke="#000" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#ah)"/>')
    b.append(label(450, 206, "Move with the buyer. No chasing, no pushing. A VPP move must raise TEMQ; if it falls, stop giving it time.", 11))
    return svg(900, 216, "".join(b))
FIGS["config"] = _config()

# Pain formula
def _pain():
    b = []
    b.append(box(0, 10, 220, 64, "PROBLEM they have\nor OUTCOME they lack", size=13, bold=True))
    b.append(label(250, 42, "x", 26, True))
    b.append(box(280, 10, 220, 64, "TEMQ impact\ntime, effort, money, quality", size=13, bold=True))
    b.append(label(530, 42, "=", 26, True))
    b.append(box(560, 10, 340, 64, "PAIN in rupees, in THEIR numbers,\nworked out WITH them", fill=A, size=13, bold=True))
    b.append(label(450, 104, "PROXe worked example (session 12)", 12, True))
    ex = ["30%\nconversion today", "50 leads a month\nafter hours", "touched late:\n10%, not 30%", "10 customers lost\nx Rs 10,000", "Rs 1 lakh a month\ndown the drain"]
    b.append(chain(ex, w=900, h=62, y=118, fills={4: A}, size=12))
    b.append(label(450, 206, "Say it back. Ask how it feels. Leave them unsettled. No loss, no demo.", 12, True))
    return svg(900, 216, "".join(b))
FIGS["pain"] = _pain()

# Trial day 2
def _trial():
    b = [f'<line x1="20" y1="70" x2="880" y2="70" stroke="#000" stroke-width="2"/>']
    pts = [(40, "Day 0", "trial starts\nfrom THEIR loss"), (260, "Day 2", "usage check:\nlogins, team on it?"), (560, "Day 7", "too late to\nfind out"), (840, "Day 15", "ghosted")]
    for x, d, s in pts:
        f = A if d == "Day 2" else "#fff"
        b.append(f'<circle cx="{x}" cy="70" r="11" fill="{f}" stroke="#000" stroke-width="1.6"/>')
        b.append(label(x, 40, d, 13, True)); b.append(label(x, 110, s, 11))
    b.append(box(140, 150, 620, 56, "Unused on day 2? Call and name their own loss: \"You said you were losing X.\nNobody has logged in. Keep it on, or switch it off and give it to someone else?\"", fill=AL, size=12))
    return svg(900, 214, "".join(b))
FIGS["trial"] = _trial()

# Result as delta
def _delta():
    b = []
    vals = [("Year 1", 85), ("Year 2", 65), ("Year 3", 85), ("With us", 100)]
    for i, (t, v) in enumerate(vals):
        x = 60 + i * 120; h = v * 1.6
        b.append(f'<rect x="{x}" y="{190-h}" width="70" height="{h}" fill="{A if i==3 else G}" stroke="#000" stroke-width="1.2"/>')
        b.append(label(x + 35, 182 - h, f"{v}%", 12, True)); b.append(label(x + 35, 206, t, 11))
    b.append(box(560, 40, 340, 120, "A result is always a DELTA on their loss.\n\"Your teachers got about 85% for three\nyears. We came in and closed the 15%.\"\n\nNo baseline, no result.", fill=AL, size=12))
    return svg(900, 220, "".join(b))
FIGS["delta"] = _delta()

# ICP layers
def _icp():
    b = []
    layers = [("IMP: ideal MARKET profile", "market, industry, sector. Is this market buying? Growing or dying?", 900),
              ("ICoP: ideal COMPANY profile", "size, revenue, sales set-up, locations, lead volume", 760),
              ("IPP: ideal PERSONA + ideal PROSPECT", "designation, KPIs, motivators; who in that company", 620),
              ("ICP: ideal CUSTOMER", "the one everybody talks about", 480)]
    for i, (t, s, w) in enumerate(layers):
        x = (900 - w) / 2; y = i * 62
        b.append(box(x, y, w, 54, f"{t}\n{s}", fill=[G, "#fff", AL, A][i], size=12, bold=False))
    b.append(box(0, 262, 900, 44, "The trap: a perfect ICP inside a market that is not buying (real estate in COVID; dev tools sold to a dying software-services market).", size=11, dash=True))
    return svg(900, 312, "".join(b))
FIGS["icp"] = _icp()

# Outcome vs benefit test
def _ob():
    b = []
    b.append(box(300, 0, 300, 60, "If the buyer does NOT get this,\ndoes it really hurt them?", fill="#000", size=13, bold=True, tcolor="#fff"))
    b.append(arrow(380, 62, 200, 110)); b.append(arrow(520, 62, 700, 110))
    b.append(label(270, 84, "NO", 13, True)); b.append(label(630, 84, "YES", 13, True))
    b.append(box(40, 112, 330, 110, "BENEFIT\nnice to have, makes things better,\ncan stay optional.\nLeads to: value provider, endless cycle", size=12))
    b.append(box(530, 112, 330, 110, "OUTCOME\na direct hit on time, effort, money\nor quality. A source of urgency.\nLeads to: painkiller, time-bound decision", fill=A, size=12))
    b.append(label(450, 246, "Some items are both. What matters is which side it leans to, for THIS buyer.", 12, True))
    return svg(900, 256, "".join(b))
FIGS["ob"] = _ob()

# BOQ to CRQ
def _boq():
    b = []
    b.append(box(0, 30, 170, 64, "Outcome the buyer\nis committed to", fill=AL, size=12))
    b.append(box(210, 30, 170, 64, "BOQ\nhow do they work today?", size=12, bold=True))
    b.append(box(420, 22, 180, 80, "Can this answer reveal\na real consequence?", fill=G, size=12))
    b.append(box(650, 0, 250, 56, "YES: ask the CRQ,\nmake it visible in TEMQ, in Rs", fill=A, size=12, bold=True))
    b.append(box(650, 76, 250, 50, "NO: rework it or drop it.\nNo questions for their own sake.", size=11, dash=True))
    b.append(arrow(172, 62, 208, 62)); b.append(arrow(382, 62, 418, 62))
    b.append(arrow(602, 50, 648, 28)); b.append(arrow(602, 76, 648, 100))
    b.append(label(450, 150, "One CRQ in a call = one chance to create pain. A call needs several.", 12, True))
    return svg(900, 160, "".join(b))
FIGS["boq"] = _boq()

# Two pathways
def _paths():
    b = []
    b.append(label(220, 14, "BENEFIT-LED (about the seller)", 13, True))
    b.append(label(680, 14, "OUTCOME-LED (about the buyer)", 13, True))
    L = ["product and features", "benefits offered", "generic discovery questions", "real impact stays unclear", "value provider / problem solver", "cycle runs forever"]
    R = ["their desired outcome", "its TEMQ impact", "relevant BOQs", "CRQs", "painkiller", "strong, time-bound decision"]
    for i in range(6):
        y = 30 + i * 46
        b.append(box(60, y, 320, 36, L[i], fill=G if i == 5 else "#fff", size=12))
        b.append(box(520, y, 320, 36, R[i], fill=A if i == 5 else (AL if i >= 3 else "#fff"), size=12))
        if i < 5:
            b.append(arrow(220, y + 37, 220, y + 45, sw=1.2)); b.append(arrow(680, y + 37, 680, y + 45, sw=1.2))
    return svg(900, 310, "".join(b))
FIGS["paths"] = _paths()

# Listening transformation engine
def _engine():
    items = ["Conditioned\nlistening", "BOQ\nhow they\nwork today", "CRQ\nreveal the\nconsequence", "TEMQ\nmake it\nmeasurable", "They see\ntheir reality\ndifferently", "Consequence-\ndriven\nlistening", "Stronger\nconditions\nfor buying"]
    b = chain(items, w=900, h=84, y=10, gap=18, fills={0: G, 5: AL, 6: A}, size=11)
    b += label(450, 122, "Success of a question is not the answer it gets, but the listening it opens.", 12, True)
    return svg(900, 132, b)
FIGS["engine"] = _engine()

# Two modes table-like figure
def _modes():
    b = []
    rows = [("Comes from", "past beliefs, assumptions", "seeing what is at stake now"), ("They ask", "\"What does it do?\"", "\"Can this resolve my situation?\""),
            ("We are", "another vendor", "an outcome enabler"), ("Price", "compared on cost", "weighed against value"), ("Result", "more explaining, long cycles", "clarity, commitment, they move")]
    b.append(box(220, 0, 330, 40, "CONDITIONED (everyone starts here)", fill=G, size=12, bold=True))
    b.append(box(570, 0, 330, 40, "CONSEQUENCE-DRIVEN", fill=A, size=12, bold=True))
    for i, (k, l, r) in enumerate(rows):
        y = 50 + i * 44
        b.append(label(10, y + 18, k, 12, True, "start"))
        b.append(box(220, y, 330, 36, l, size=12)); b.append(box(570, y, 330, 36, r, fill=AL, size=12))
    return svg(900, 272, "".join(b))
FIGS["modes"] = _modes()

# Anatomy of what's at stake
def _stake():
    items = ["Organisation\nobjectives,\ninitiatives", "Their role\nwhat they are\nresponsible for", "Performance\nwhat they\nmust deliver", "Could LOSE: job, reputation\nCould GAIN: recognition,\nraise, advancement", "WHAT IS AT STAKE\nbase for BOQs\nand CRQs"]
    b = chain(items, w=900, h=90, y=10, gap=22, fills={3: AL, 4: A}, size=11)
    b += label(450, 128, "In a company: what could this person get fired for? Ask about the organisation, never about their job.", 12, True)
    return svg(900, 138, b)
FIGS["stake"] = _stake()

# Objection vs concern
def _objection():
    b = []
    b.append(box(330, 0, 240, 50, "\"Do people even pick up\nAI calls?\"", fill="#000", size=12, bold=True, tcolor="#fff"))
    b.append(arrow(400, 52, 230, 92)); b.append(arrow(500, 52, 670, 92))
    b.append(box(40, 94, 380, 110, "OBJECTION\na conclusion already made: \"AI calls don't work\"\nconditioned, fairly closed\n\nDo: no demo. Back to BOQs and CRQs, or park it.", size=12))
    b.append(box(480, 94, 380, 110, "CONCERN\na genuine question: \"Will it work for us?\"\nconsequence-driven, fairly open\n\nDo: answer with facts and play a real call.", fill=A, size=12))
    return svg(900, 214, "".join(b))
FIGS["objection"] = _objection()

# CVP
def _cvp():
    b = []
    st = [("CLARITY", "where exactly the\nmoney comes from"), ("VISIBILITY", "you can see it\nhappening"), ("PREDICTABILITY", "you can say by when,\nand how sure")]
    for i, (t, s) in enumerate(st):
        x = i * 200; y = 150 - i * 60
        b.append(box(x, y, 185, 56, t, fill=[AL, AL, A][i], size=14, bold=True))
        b.append(label(x + 92, y + 76, s, 11))
    # gauge
    b.append(box(640, 10, 260, 190, "", fill="#fff"))
    b.append(label(770, 32, "Z, 12 Dec: Rs 5 lakh MRR by 31 Jan", 11, True))
    b.append(f'<rect x="660" y="60" width="220" height="26" fill="{G}" stroke="#000"/><rect x="660" y="60" width="132" height="26" fill="{A}" stroke="#000"/>')
    b.append(label(726, 73, "60%", 12, True))
    b.append(label(770, 112, "Missing 40% = groundwork not done:\nsketching, strategizing, solutioning", 11))
    b.append(label(770, 160, "Prediction (you can see it)\nvs projection (data says it)", 11))
    return svg(900, 240, "".join(b))
FIGS["cvp"] = _cvp()

# 7S
def _7s():
    b = []
    S = [("Scouting", "right market", "clear", "#fff"), ("Screening", "ideal prospect", "clear", "#fff"), ("Sketching", "study industry,\nplan the pitch", "MISSING", AL),
         ("Strategizing", "final game plan", "MISSING", AL), ("Solutioning", "what makes\nthem buy (for us)", "MISSING", AL), ("Synergizing", "seen as partner,\nnot vendor", "in places", "#fff"), ("Seizing", "THEY buy\nand pay", "their job", A)]
    bw, gap = 116, 14
    for i, (t, s, st, f) in enumerate(S):
        x = i * (bw + gap)
        b.append(box(x, 20, bw, 50, f"{i+1}. {t}", fill=f, size=12, bold=True))
        b.append(label(x + bw / 2, 96, s, 11))
        b.append(label(x + bw / 2, 136, st, 11, True))
        if i < 6: b.append(arrow(x + bw + 1, 45, x + bw + gap - 1, 45, sw=1.2))
    b.append(label(450, 10, "", 1))
    b.append(label(450, 168, "Groundwork (1 to 3) is the ground floor. Skip it and the strategy sits on assumptions.", 12, True))
    b.append(label(450, 188, "Row 3 = Z's self-check on 12 Dec.", 11))
    return svg(900, 198, "".join(b))
FIGS["7s"] = _7s()

# PROXe ideal market (from 1:1)
def _proxeicp():
    b = []
    items = [("30+ leads a day", "any channel, ads or not"), ("Service business", "not e-commerce"), ("Lean: 10 to 50 people", "over 500 gets lost in the chain"), ("A champion inside", "user, influencer,\ndecision maker known")]
    for i, (t, s) in enumerate(items):
        x = i * 228
        b.append(box(x, 0, 216, 80, f"{t}\n{s}", fill=A if i == 0 else AL, size=12))
    b.append(box(0, 96, 900, 44, "What opens owners up: seeing their TEAM (calls, missed leads, who mishandled what) more than lead capture.", fill=G, size=12))
    return svg(900, 146, "".join(b))
FIGS["proxeicp"] = _proxeicp()

# Buyer listening architecture (9 steps)
def _arch():
    b = []
    S = ["Buyer research", "What is at stake", "Diagnose their listening", "BOQ and CRQ", "Impact visible in TEMQ", "Listening moves", "Value realised", "Outcome enabler", "Stronger buying conditions"]
    for i, t in enumerate(S):
        x = (i % 5) * 180; y = (i // 5) * 70
        b.append(box(x, y, 166, 50, f"{i+1}. {t}", fill=A if i == 8 else (AL if i in (1, 3) else "#fff"), size=12))
        if i % 5 != 4 and i < 8: b.append(arrow(x + 167, y + 25, x + 179, y + 25, sw=1.2))
    b.append(f'<path d="M803,52 L803,60 L83,60 L83,68" fill="none" stroke="#000" stroke-width="1.2" marker-end="url(#ah)"/>')
    return svg(900, 124, "".join(b))
FIGS["arch"] = _arch()
