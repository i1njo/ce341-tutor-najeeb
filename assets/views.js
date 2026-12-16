/* CE341 AI Personal Tutor — dashboard, question bank, tools (calculators, flashcards, ask-the-course), preferences */
(function () {
  "use strict";
  const T = window.T, LIB = window.CE341_LIBRARY, QS = window.CE341_QUESTIONS, FC = window.CE341_FLASHCARDS || [];
  const { $, esc, ico, fmt, S, save, VIEWS, TOPICS, TOPIC, QBY, QID } = T;

  /* ================================================================== DASHBOARD */
  function trendSVG(att) {
    const W = 520, H = 150, pad = { l: 34, r: 12, t: 12, b: 24 };
    const pts = [];
    let win = [];
    att.forEach((a, i) => { win.push(a.ok ? 1 : 0); if (win.length > 5) win.shift(); pts.push({ i, v: win.reduce((x, y) => x + y, 0) / win.length }); });
    const last = pts.slice(-30);
    const n = last.length;
    const x = (k) => pad.l + (n <= 1 ? (W - pad.l - pad.r) / 2 : (k * (W - pad.l - pad.r)) / (n - 1));
    const y = (v) => pad.t + (1 - v) * (H - pad.t - pad.b);
    const grid = [0, 0.5, 1].map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${pad.l - 6}" y="${y(v) + 3}" text-anchor="end">${v * 100}%</text>`).join("");
    const line = last.map((p, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
    const area = n > 1 ? `${line} L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z` : "";
    const lp = last[n - 1];
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Rolling accuracy over your last ${n} attempts">${grid}
      ${n > 1 ? `<path d="${area}" fill="var(--accent-soft)" opacity=".8"/><path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>` : ""}
      ${lp ? `<circle cx="${x(n - 1)}" cy="${y(lp.v)}" r="4.5" fill="var(--accent)"/>` : ""}
      <text x="${pad.l}" y="${H - 6}">${att.length > 30 ? "older" : "first attempt"}</text><text x="${W - pad.r}" y="${H - 6}" text-anchor="end">latest</text></svg>`;
  }
  VIEWS.progress = function () {
    const st = T.topicStats(), att = S.attempts;
    const n = att.length, ok = att.filter((a) => a.ok).length, uniq = new Set(att.map((a) => a.q)).size;
    const practised = TOPICS.filter((t) => st[t.id].n).length, nClinic = Object.keys(S.clinic).length;
    const head = `<div class="page-head"><span class="eyebrow">Requirements 6 & 7 · Learning dashboard & recommendations</span><h1>Your progress</h1>
      <p>Built only from your saved attempts on this device. Last saved: ${S.lastSaved ? new Date(S.lastSaved).toLocaleString() : "not yet"}.</p></div>`;
    if (!n) return head + `<div class="card empty"><svg viewBox="0 0 120 60" aria-hidden="true"><path d="M5 10 L30 50 L90 50 L115 10" fill="none" stroke="var(--ink-3)" stroke-width="2"/><path d="M22 38 Q40 34 60 38 T98 38" fill="none" stroke="var(--accent)" stroke-width="2"/></svg>
        <h2>No attempts yet</h2><p>Answer a few questions and this page fills in: accuracy by topic, strongest and weakest topics, misconceptions, and what to study next.</p>
        <button class="btn primary" data-act="quick" data-mode="guided" data-topic="${(T.recommend() || { topic: { id: "L01" } }).topic.id}">${ico("play")} Start guided practice</button></div>`;
    const { strong, weak } = T.strongWeak(st), rec = T.recommend();
    const cc = { know: 0, lucky: 0, mis: 0, gap: 0 }; att.forEach((a) => cc[T.confClass(a)]++);
    const bars = TOPICS.filter((t) => QBY[t.id]).map((t) => {
      const s = st[t.id], pct = s.n ? Math.round(100 * s.acc) : 0, cls = !s.n ? "" : pct >= 75 ? "hi" : pct >= 50 ? "mid" : "lo";
      return `<div class="tbar"><span class="nm" title="${esc(t.title)}"><span>${t.id === "SUP" ? "SUP" : t.id}</span>${esc(t.short)}</span>
        <div class="level ${cls}"><i style="width:${s.n ? Math.max(3, pct) : 0}%"></i></div><span class="val">${s.n ? `${pct}% · ${s.ok}/${s.n}` : "—"}</span></div>`;
    }).join("");
    const recent = att.slice(-8).reverse().map((a) => {
      const q = QID[a.q], c = T.confClass(a);
      const col = a.ok ? (c === "lucky" ? "var(--hint)" : "var(--ok)") : c === "mis" ? "var(--mis)" : "var(--bad)";
      return `<li><span class="dot-s" style="background:${col}"></span><span>${esc(a.q)} · ${esc(T.topicName(a.t))} <span class="muted small">${a.ok ? "correct" : a.gaveUp ? "solution viewed" : "wrong"}${a.conf ? ` · ${esc(a.conf)}` : ""} · ${esc(a.mode)}</span></span><span class="small muted mono">${new Date(a.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></li>`;
    }).join("");
    const swCard = (t, label, cls) => t ? `<div class="card tile"><span class="eyebrow">${label}</span><b style="font-family:var(--display);font-size:1.25rem">${esc(T.topicName(t.id))}</b>
        <span>${st[t.id].ok}/${st[t.id].n} correct (${Math.round(100 * st[t.id].acc)} %)</span><div class="level ${cls}"><i style="width:${Math.max(4, 100 * st[t.id].acc)}%"></i></div></div>` :
      `<div class="card tile"><span class="eyebrow">${label}</span><span>Not enough data yet — needs at least 2 attempts in ${label === "Strongest topic" ? "a topic scoring 50 % or more" : "a second topic"}.</span></div>`;
    return head + `<div class="tiles">
        <div class="card tile"><span>Attempts</span><b>${n}</b><span>${uniq} different questions of ${QS.length}</span></div>
        <div class="card tile"><span>Accuracy</span><b>${Math.round((100 * ok) / n)}%</b><span>${ok} correct · ${n - ok} wrong</span></div>
        <div class="card tile"><span>Topics practised</span><b>${practised}/${TOPICS.length}</b><span>lectures 0–10 + supplementary</span></div>
        <div class="card tile"><span>Mistake clinic</span><b>${nClinic}</b><span>${nClinic ? "waiting to be fixed" : "all clear"}</span></div>
      </div>
      <div class="grid g2" style="margin-bottom:18px">
        ${rec ? `<div class="card raised rec"><span class="eyebrow">${ico("target")} Next study topic (from your results)</span><h2>${esc(T.topicName(rec.topic.id))}</h2><ul>${rec.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
          <div class="actions"><button class="btn primary" data-act="quick" data-topic="${rec.topic.id}" data-mode="guided">${ico("play")} Practise now</button>${nClinic ? `<button class="btn" data-act="quick" data-mode="clinic">Mistake clinic (${nClinic})</button>` : ""}</div></div>` : ""}
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));align-items:start">${swCard(strong, "Strongest topic", "hi")}${swCard(weak, "Weakest topic", "lo")}</div>
      </div>
      <div class="grid g2" style="margin-bottom:18px">
        <div class="card stack"><div class="row" style="justify-content:space-between"><h3>Accuracy by topic</h3><span class="small muted">all attempts</span></div><div class="tbars">${bars}</div></div>
        <div class="stack">
          <div class="card stack"><h3>Confidence check</h3><p class="small muted">From the “I'm sure / Not sure” answers — the Try step of Try → Hint → Fix.</p>
            <div class="matrix"><div class="mx-k"><b>${cc.know}</b><span>Knew it (sure + correct)</span></div><div class="mx-l"><b>${cc.lucky}</b><span>Lucky (unsure + correct)</span></div>
            <div class="mx-m"><b>${cc.mis}</b><span>Misconception (sure + wrong)</span></div><div class="mx-g"><b>${cc.gap}</b><span>Known gap (unsure + wrong)</span></div></div></div>
          <div class="card stack"><h3>Accuracy trend</h3><p class="small muted">5-attempt rolling average, last ${Math.min(30, n)} attempts.</p>${trendSVG(att)}</div>
        </div>
      </div>
      <div class="grid g2">
        <div class="card stack"><h3>Recent activity</h3><ul class="recent">${recent}</ul></div>
        <div class="card stack"><h3>Your data</h3><p class="small muted">Progress is saved in this browser after every answer and restored when you reopen the tutor. Copy a backup to move it to another browser.</p>
          <div class="actions"><button class="btn" data-act="export">Back up progress</button><button class="btn" data-act="import">Restore from backup</button><button class="btn danger" data-act="reset">Reset progress</button></div>
          <div id="data-box"></div></div>
      </div>`;
  };

  /* ================================================================== QUESTION BANK */
  let bankF = { topic: "all", origin: "all", type: "all" };
  VIEWS.bank = function () {
    const ai = QS.filter((q) => q.origin === "ai"), topics = new Set(QS.map((q) => q.topic)), aiTopics = new Set(ai.map((q) => q.topic));
    const nVer = Object.keys(S.verified).length;
    let list = QS.filter((q) => (bankF.topic === "all" || q.topic === bankF.topic) && (bankF.origin === "all" || q.origin === bankF.origin) && (bankF.type === "all" || q.kind === bankF.type));
    const rows = list.map((q) => {
      const ans = q.type === "mcq" ? q.options.find((o) => o.correct).text : `${fmt(q.answer)} ${q.unit === "—" ? "" : esc(q.unit)}`;
      const v = q.verification || {};
      return `<details class="card qrow"><summary><span class="qid">${q.id}<br><span class="chip ${q.origin === "ai" ? "ai" : "adapted"}" style="margin-top:4px">${q.origin === "ai" ? "AI-drafted" : "Adapted"}</span></span>
          <span class="qs">${q.stem.replace(/<[^>]+>/g, "").replace(/\\\(|\\\)/g, "")}</span>
          <span class="row" style="gap:6px">${S.verified[q.id] ? `<span class="chip verified">${ico("check")} checked by you</span>` : ""}<span class="chip">${esc(q.source.lecture)} · ${esc(q.source.slides)}</span></span></summary>
        <div class="qbody"><div class="qstem">${q.stem}</div>
          <dl class="kv"><dt>Correct answer</dt><dd><b>${ans}</b>${q.type === "numeric" ? ` <span class="muted small">(tolerance ±${q.tolAbs ? fmt(q.tolAbs) : Math.round(q.tolRel * 1000) / 10 + " %"})</span>` : ""}</dd>
            <dt>Source</dt><dd>${esc(T.srcText(q.source))}${q.concept ? `<br><span class="small muted">Concept taught in: ${esc(q.concept)}</span>` : ""}</dd>
            <dt>Origin</dt><dd>${q.origin === "ai" ? "New question drafted with AI assistance, then solved and checked" : "Adapted from a worked example / statement in the course material"}</dd>
            <dt>Verification</dt><dd>${esc(T.verifText(q))}${v.status ? ` <span class="chip verified">${esc(v.status)}</span>` : ""}</dd>
            <dt>Type · level</dt><dd>${q.kind} · ${["", "easy", "medium", "hard"][q.difficulty]}</dd></dl>
          ${q.steps && q.steps.length ? `<div><span class="eyebrow">Solution steps</span><ol class="steps-list">${q.steps.map((s) => `<li>${s}</li>`).join("")}</ol></div>` : ""}
          <div class="actions">${T.srcLink(q.source)}<label class="row small" style="gap:6px;cursor:pointer"><input type="checkbox" data-verify="${q.id}" ${S.verified[q.id] ? "checked" : ""}> I checked this answer myself</label></div>
        </div></details>`;
    }).join("");
    const sel = (key, opts) => `<select data-bankf="${key}" aria-label="${key}">${opts.map(([v, l]) => `<option value="${v}" ${bankF[key] === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    return `<div class="page-head"><span class="eyebrow">Requirement 2 · Question bank</span><h1>Question bank</h1>
        <p>All ${QS.length} questions with their source, correct answer and how the answer was verified. Every numerical answer was recomputed independently in Python and compared with the value printed on the slide. Tick “I checked this answer myself” as you review each one.</p></div>
      <div class="req">
        <div><b>${QS.length}</b><span>questions<br><span class="ok">≥ 20 ✓</span></span></div>
        <div><b>${topics.size}</b><span>topics<br><span class="ok">≥ 5 ✓</span></span></div>
        <div><b>${ai.length}</b><span>AI-drafted<br><span class="ok">≥ 6 ✓</span></span></div>
        <div><b>${aiTopics.size}</b><span>topics with AI questions<br><span class="ok">≥ 3 ✓</span></span></div>
        <div><b>${QS.filter((q) => q.kind === "numerical").length}/${QS.filter((q) => q.kind === "conceptual").length}</b><span>numerical / conceptual</span></div>
        <div><b>${nVer}/${QS.length}</b><span>checked by you</span></div>
      </div>
      <div class="row" style="margin-bottom:14px">${sel("topic", [["all", "All topics"]].concat(TOPICS.filter((t) => QBY[t.id]).map((t) => [t.id, T.topicName(t.id)])))}
        ${sel("origin", [["all", "Adapted + AI-drafted"], ["adapted", "Adapted from material"], ["ai", "AI-drafted (new)"]])}
        ${sel("type", [["all", "Conceptual + numerical"], ["conceptual", "Conceptual"], ["numerical", "Numerical"]])}
        <span class="small muted">${list.length} shown</span></div>
      <div class="stack">${rows}</div>`;
  };
  VIEWS.bank.after = function (main) {
    main.querySelectorAll("[data-bankf]").forEach((s) => s.addEventListener("change", () => { bankF[s.dataset.bankf] = s.value; T.render(); }));
    main.querySelectorAll("[data-verify]").forEach((c) => c.addEventListener("change", () => { if (c.checked) S.verified[c.dataset.verify] = Date.now(); else delete S.verified[c.dataset.verify]; save(); T.toast(c.checked ? `${c.dataset.verify} marked as checked.` : `${c.dataset.verify} unmarked.`); }));
  };

  /* ================================================================== TOOLS */
  const g = 9.81;
  const bis = (f, lo, hi) => { let flo = f(lo); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2, fm = f(m); if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m; } return (lo + hi) / 2; };
  const trap = (B, m, y) => ({ A: (B + m * y) * y, P: B + 2 * y * Math.sqrt(1 + m * m), T: B + 2 * m * y });
  const CALCS = {
    manning: {
      name: "Uniform flow (Manning)", src: { lecture: "L03", slides: "14, 17–18" },
      inputs: [["B", "Bed width B (m)", 10], ["m", "Side slope m (H:1V)", 1.5], ["y", "Depth y (m)", 3], ["n", "Manning n", 0.012], ["S", "Bed slope S₀", 0.0003], ["Qt", "Target Q for normal depth (m³/s)", 50]],
      note: "Rectangle: m = 0. Triangle: B = 0. Prefilled with Example 3.4.",
      run: (v) => {
        const { A, P, T: Tw } = trap(v.B, v.m, v.y), R = A / P, V = (1 / v.n) * Math.pow(R, 2 / 3) * Math.sqrt(v.S), Q = V * A, Fr = V / Math.sqrt(g * A / Tw);
        const y0 = v.Qt > 0 ? bis((y) => { const t = trap(v.B, v.m, y); return (1 / v.n) * t.A * Math.pow(t.A / t.P, 2 / 3) * Math.sqrt(v.S) - v.Qt; }, 1e-4, 60) : NaN;
        return [["Area A", fmt(A) + " m²"], ["Wetted perimeter P", fmt(P) + " m"], ["Hydraulic radius R", fmt(R) + " m"], ["Velocity V", fmt(V) + " m/s"], ["Discharge Q", fmt(Q) + " m³/s", 1], ["Froude number", fmt(Fr, 3) + (Fr < 1 ? " (sub)" : " (super)")], ["Normal depth for target Q", fmt(y0) + " m", 1]];
      },
      eq: "\\(Q = \\frac{1}{n} A R^{2/3} S_0^{1/2},\\; R = A/P\\)",
    },
    critical: {
      name: "Critical depth & specific energy", src: { lecture: "L02", slides: "7, 13–16" },
      inputs: [["Q", "Discharge Q (m³/s)", 5], ["B", "Bed width B (m)", 2], ["m", "Side slope m", 0], ["y", "Actual depth y (m)", 1.5]],
      note: "Works for rectangle (m = 0), trapezoid and triangle (B = 0). Prefilled with Example 3(a).",
      run: (v) => {
        const yc = bis((y) => { const t = trap(v.B, v.m, y); return v.Q * v.Q / g - Math.pow(t.A, 3) / t.T; }, 1e-5, 60);
        const tc = trap(v.B, v.m, yc), Ec = yc + v.Q * v.Q / (2 * g * tc.A * tc.A);
        const t = trap(v.B, v.m, v.y), E = v.y + v.Q * v.Q / (2 * g * t.A * t.A), F = (v.Q / t.A) / Math.sqrt(g * t.A / t.T);
        return [["Critical depth yc", fmt(yc) + " m", 1], ["Min. specific energy Ec", fmt(Ec) + " m"], ["Ec / yc", fmt(Ec / yc, 3)], ["E at depth y", fmt(E) + " m"], ["Froude at y", fmt(F, 3)], ["Flow at y", F < 1 ? "subcritical" : F > 1 ? "supercritical" : "critical"]];
      },
      eq: "\\(\\frac{Q^2}{g} = \\frac{A_c^3}{T_c},\\; E = y + \\frac{Q^2}{2gA^2}\\)",
    },
    jump: {
      name: "Hydraulic jump (rectangular)", src: { lecture: "L05", slides: "7–13" },
      inputs: [["Q", "Discharge Q (m³/s)", 7.8], ["B", "Width B (m)", 3], ["y1", "Depth before jump y₁ (m)", 0.28]],
      note: "Prefilled with Example 6.1.",
      run: (v) => {
        const q = v.Q / v.B, V1 = q / v.y1, F1 = V1 / Math.sqrt(g * v.y1), r = 0.5 * (-1 + Math.sqrt(1 + 8 * F1 * F1)), y2 = r * v.y1;
        const EL = Math.pow(y2 - v.y1, 3) / (4 * v.y1 * y2), E1 = v.y1 + V1 * V1 / (2 * g);
        const type = F1 <= 1 ? "no jump (F₁ ≤ 1)" : F1 <= 1.7 ? "undular" : F1 <= 2.5 ? "weak" : F1 <= 4.5 ? "oscillating" : F1 <= 9 ? "steady" : "strong / choppy";
        return [["Froude F₁", fmt(F1, 4)], ["Sequent depth y₂", fmt(y2) + " m", 1], ["Energy loss E_L", fmt(EL) + " m", 1], ["E_L / E₁", fmt(100 * EL / E1, 3) + " %"], ["Jump length 6.9(y₂−y₁)", fmt(6.9 * (y2 - v.y1)) + " m"], ["Jump type", type]];
      },
      eq: "\\(\\frac{y_2}{y_1} = \\tfrac12(-1+\\sqrt{1+8F_1^2}),\\; E_L = \\frac{(y_2-y_1)^3}{4y_1y_2}\\)",
    },
    well: {
      name: "Steady flow to a well", src: { lecture: "L10", slides: "16, 22" },
      inputs: [["Q", "Pumping rate Q (m³/s)", 0.02], ["r1", "r₁ (m)", 17], ["h1", "h₁ (m)", 31.4], ["r2", "r₂ (m)", 48], ["h2", "h₂ (m)", 32.8], ["b", "Aquifer thickness b or m (m)", 35]],
      note: "Gives K for both aquifer types from two observation wells. Prefilled with the GW-B pumping-test example.",
      run: (v) => {
        const Ku = v.Q * Math.log(v.r2 / v.r1) / (Math.PI * (v.h2 * v.h2 - v.h1 * v.h1));
        const Kc = v.Q * Math.log(v.r2 / v.r1) / (2 * Math.PI * v.b * (v.h2 - v.h1));
        return [["K — unconfined", fmt(Ku) + " m/s", 1], ["T = bK (unconfined)", fmt(v.b * Ku) + " m²/s"], ["K — confined (Thiem)", fmt(Kc) + " m/s", 1], ["T = bK (confined)", fmt(v.b * Kc) + " m²/s"]];
      },
      eq: "\\(Q = \\frac{\\pi K (h_2^2-h_1^2)}{\\ln(r_2/r_1)}\\quad Q = \\frac{2\\pi K b (h_2-h_1)}{\\ln(r_2/r_1)}\\)",
    },
    freq: {
      name: "Return period & risk", src: { lecture: "L07", slides: "51, 55" },
      inputs: [["N", "Years of record N", 10], ["m", "Rank m (descending)", 6], ["n", "Design life n (years)", 10]],
      note: "Prefilled with EX1 (6 cm annual rainfall, rank 6 of 10).",
      run: (v) => {
        const P = v.m / (v.N + 1), T = 1 / P, risk = 1 - Math.pow(1 - P, v.n);
        return [["Exceedance probability P", fmt(P, 4)], ["Return period T", fmt(T) + " years", 1], [`Risk in ${v.n} years`, fmt(risk, 4), 1], ["Chance of no occurrence", fmt(1 - risk, 4)]];
      },
      eq: "\\(P = \\frac{m}{N+1},\\; T = \\frac1P,\\; \\text{risk} = 1-(1-P)^n\\)",
    },
  };
  const calcVals = {};
  function calcCard(key) {
    const c = CALCS[key];
    calcVals[key] = calcVals[key] || Object.fromEntries(c.inputs.map((i) => [i[0], i[2]]));
    const v = calcVals[key];
    let out;
    try { out = c.run(v); } catch (e) { out = [["Result", "check inputs"]]; }
    return `<div class="card stack"><div class="row" style="justify-content:space-between"><h3>${esc(c.name)}</h3>${T.srcLink(c.src, `Slides ${c.src.lecture} ${c.src.slides}`)}</div>
      <div class="calc"><div class="stack"><div class="inputs">${c.inputs.map(([k, l]) => `<div class="field"><label for="c-${key}-${k}">${l}</label><input id="c-${key}-${k}" type="number" step="any" data-calc="${key}" data-k="${k}" value="${v[k]}"></div>`).join("")}</div>
        <p class="small muted">${esc(c.note)}</p></div>
        <div class="stack"><div>${c.eq}</div><div class="out" id="out-${key}">${out.map(([l, val, hl]) => `<div class="${hl ? "hl" : ""}"><span>${esc(l)}</span><b>${esc(val)}</b></div>`).join("")}</div></div></div></div>`;
  }
  let fcIdx = 0, fcFlip = false, fcTopic = "all", fcOrder = null;
  function fcList() { return FC.filter((c) => fcTopic === "all" || c.topic === fcTopic); }
  function flashView() {
    const list = fcList(); if (!fcOrder || fcOrder.length !== list.length) fcOrder = list.map((_, i) => i);
    fcIdx = Math.min(fcIdx, list.length - 1);
    const c = list[fcOrder[fcIdx]] || list[0];
    const known = Object.keys(S.fcKnown).length;
    const opts = [["all", "All topics"]].concat(TOPICS.filter((t) => FC.some((f) => f.topic === t.id)).map((t) => [t.id, T.topicName(t.id)]));
    return `<div class="stack"><div class="row" style="justify-content:space-between"><div class="row"><select id="fc-topic" aria-label="Flashcard topic">${opts.map(([v, l]) => `<option value="${v}" ${fcTopic === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
        <span class="small muted">Card ${fcIdx + 1} of ${list.length} · ${known} marked “I knew it”</span></div><button class="btn sm" data-act="fcshuffle">Shuffle</button></div>
      <div class="fc-stage"><button class="fc ${fcFlip ? "flip" : ""}" data-act="fcflip" aria-label="Flip card">
        <div class="fc-face"><span class="eyebrow">${esc(T.topicName(c.topic))} · tap to flip</span><span class="big">${c.front}</span></div>
        <div class="fc-face back"><span class="ans">${c.back}</span><span class="small muted">${esc(c.src)}</span></div></button></div>
      <div class="actions" style="justify-content:center"><button class="btn" data-act="fcprev">Previous</button><button class="btn" data-act="fcknow" data-k="${esc(c.front)}">${ico("check")} I knew it</button><button class="btn primary" data-act="fcnext">Next card ${ico("arrow")}</button></div>
      <p class="small muted" style="text-align:center">Space flips the card · arrow keys move between cards.</p></div>`;
  }
  /* ---------- Ask the course (offline retrieval with citations) ---------- */
  const STOP = new Set("a an the of in on at to for and or is are was be by with what how why which when where does do from as that this it its into than then your you can i we".split(" "));
  const SYN = { jump: ["hydraulic", "sequent"], critical: ["froude", "yc"], manning: ["roughness", "uniform"], rain: ["rainfall", "precipitation"], rainfall: ["precipitation"], well: ["aquifer", "pumping", "drawdown"], groundwater: ["aquifer", "darcy"], infiltration: ["phi", "index"], gvf: ["gradually", "profile"], efficient: ["hydraulically", "section"], pi: ["buckingham", "dimensionless"], hump: ["transitions"], evaporation: ["evapotranspiration", "pan"] };
  function tok(s) { return String(s).toLowerCase().replace(/<[^>]+>/g, " ").replace(/\\[a-z]+/g, " ").split(/[^a-z0-9φ]+/).filter((w) => w.length > 1 && !STOP.has(w)); }
  let DOCS = null;
  function buildDocs() {
    DOCS = [];
    LIB.lectures.forEach((L) => {
      L.sections.forEach((s) => DOCS.push({ kind: "Topic index", lec: L, slides: s.slides, title: `${L.id} ${L.short}: ${s.title}`, text: s.title, w: 2.2, show: `Slides ${esc(s.slides)} of “${esc(L.title)}”` }));
      (L.notes || []).forEach((n) => DOCS.push({ kind: "Slide notes", lec: L, slides: n.slides, title: `${L.id} ${L.short} — slides ${n.slides}`, text: n.note, w: 3 }));
      L.slideText.forEach((t, i) => { if (t.split(" ").length > 12) DOCS.push({ kind: "Slide text", lec: L, slides: String(i + 1), title: `${L.id} ${L.short} — slide ${i + 1}`, text: t, w: 1 }); });
    });
    FC.forEach((c) => DOCS.push({ kind: "Key equation", lec: TOPIC[c.topic] && TOPIC[c.topic].lec, slides: c.src.replace(/^L\d+ slides? /, ""), title: c.front, text: c.front + " " + c.back.replace(/\\[a-z]+/g, " "), w: 2.5, show: c.back }));
    LIB.supplementary.forEach((sp) => sp.items.forEach((it) => DOCS.push({ kind: "Supplementary source", url: it.url, slides: "", title: `${sp.id}: ${it.title}`, text: sp.title + " " + it.title + " " + it.covers, w: 1.5 })));
    const df = {}; DOCS.forEach((d) => { d.toks = tok(d.title + " " + d.text); new Set(d.toks).forEach((w) => (df[w] = (df[w] || 0) + 1)); });
    DOCS.forEach((d) => (d.idf = df)); DOCS.N = DOCS.length; DOCS.df = df;
  }
  function ask(qs) {
    if (!DOCS) buildDocs();
    let qt = tok(qs); if (!qt.length) return { hits: [], qt };
    const ext = new Set(qt); qt.forEach((w) => (SYN[w] || []).forEach((s) => ext.add(s)));
    const hits = DOCS.map((d) => {
      let sc = 0, matched = 0;
      ext.forEach((w) => {
        const tf = d.toks.filter((x) => x === w || (w.length > 4 && x.startsWith(w.slice(0, -1)))).length;
        if (tf) { const idf = Math.log(1 + DOCS.N / (DOCS.df[w] || 1)); sc += (1 + Math.log(tf)) * idf * (qt.includes(w) ? 1 : 0.5); if (qt.includes(w)) matched++; }
      });
      return { d, sc: (sc * d.w * (0.4 + matched / qt.length)) / Math.sqrt(4 + d.toks.length / 12), matched };
    }).filter((h) => h.sc > 0).sort((a, b) => b.sc - a.sc);
    return { hits: hits.slice(0, 7), qt, coverage: hits.length ? hits[0].matched / qt.length : 0 };
  }
  let askQ = "";
  function askView() {
    const ex = ["When does a hydraulic jump become oscillating?", "Thiessen polygon method", "minimum height of hump for critical flow", "What is an aquiclude?", "hydraulically efficient trapezoidal section", "phi index"];
    let res = "";
    if (askQ.trim()) {
      const r = ask(askQ);
      const strong = r.hits.length && r.coverage >= 0.5 && r.hits[0].sc > 0.8;
      const hl = (s) => { let o = esc(s); r.qt.forEach((w) => { o = o.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*)`, "gi"), "<mark>$1</mark>"); }); return o; };
      res = (strong ? `<p class="small muted">Found in the CE341 materials — best matches first. Each result names the lecture and slide.</p>` :
        `<div class="banner">${T.ico("alert")} <b>Not enough evidence in the course materials</b> for “${esc(askQ)}”. ${r.hits.length ? "The closest partial matches are below — treat them with care." : "Try other keywords, or check the supplementary sources in the library."}</div>`) +
        `<div class="ask-res">${r.hits.map((h) => {
          const d = h.d, first = String(d.slides).match(/\d+/);
          const link = d.url ? `<a class="btn sm" href="${esc(d.url)}" target="_blank" rel="noopener">${ico("ext")} Open</a>` : d.lec ? `<a class="btn sm" href="${T.pdfHref(d.lec, first ? first[0] : 1)}" target="_blank" rel="noopener">${ico("book")} Slide ${first ? first[0] : 1}</a>` : "";
          return `<div class="card hit"><div class="stack" style="gap:4px"><span class="eyebrow">${esc(d.kind)}</span><b>${hl(d.title)}</b><span class="small">${d.show ? (d.kind === "Topic index" ? `<span class="muted">${d.show}</span>` : d.show) : hl(d.text.slice(0, 260))}${!d.show && d.text.length > 260 ? "…" : ""}</span></div>${link}</div>`;
        }).join("")}</div>`;
    }
    return `<div class="stack"><p class="muted">Ask in plain words. The tutor searches the slides, the topic index, slide notes and key equations — no internet or AI service needed — and always shows where the answer comes from. If the material doesn't cover it, it says so.</p>
      <form class="row" id="ask-form"><input type="search" id="ask-q" placeholder="e.g. what is the sequent depth ratio?" value="${esc(askQ)}" style="max-width:520px" aria-label="Question"><button class="btn primary" type="submit">Search the course</button></form>
      <div class="chips-wrap">${ex.map((e) => `<button class="chip toggle-chip" data-act="askex" data-q="${esc(e)}">${esc(e)}</button>`).join("")}</div>${res}</div>`;
  }
  VIEWS.tools = function () {
    const tab = T.toolTab || "calc";
    const tabs = [["calc", "Hydraulic calculators"], ["cards", "Flashcards"], ["ask", "Ask the course"]];
    let body = tab === "calc" ? `<div class="stack">${Object.keys(CALCS).map(calcCard).join("")}</div>` : tab === "cards" ? flashView() : askView();
    return `<div class="page-head"><span class="eyebrow">Optional features · extra engineering tools</span><h1>Study tools</h1>
        <p>Calculators that follow the lecture equations (prefilled with worked examples so you can check them), flashcards of key equations, and a source finder for the course material.</p></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="tooltab" data-tab="${k}">${l}</button>`).join("")}</div>${body}`;
  };
  VIEWS.tools.after = function (main) {
    main.querySelectorAll("[data-calc]").forEach((inp) => inp.addEventListener("input", () => {
      const k = inp.dataset.calc, v = parseFloat(inp.value);
      if (!isFinite(v)) return;
      calcVals[k][inp.dataset.k] = v;
      let out; try { out = CALCS[k].run(calcVals[k]); } catch (e) { out = [["Result", "check inputs"]]; }
      $("#out-" + k).innerHTML = out.map(([l, val, hl]) => `<div class="${hl ? "hl" : ""}"><span>${esc(l)}</span><b>${esc(val)}</b></div>`).join("");
    }));
    const f = $("#ask-form", main);
    if (f) f.addEventListener("submit", (e) => { e.preventDefault(); askQ = $("#ask-q").value; T.render(); });
    const ft = $("#fc-topic", main);
    if (ft) ft.addEventListener("change", () => { fcTopic = ft.value; fcIdx = 0; fcFlip = false; fcOrder = null; T.render(); });
  };
  document.addEventListener("keydown", (e) => {
    if ((location.hash || "") !== "#tools" || (T.toolTab || "calc") !== "cards") return;
    if (e.target.closest && e.target.closest("input, select, textarea")) return;
    if (e.key === " ") { e.preventDefault(); fcFlip = !fcFlip; T.render(); }
    if (e.key === "ArrowRight") { fcIdx = (fcIdx + 1) % fcList().length; fcFlip = false; T.render(); }
    if (e.key === "ArrowLeft") { fcIdx = (fcIdx - 1 + fcList().length) % fcList().length; fcFlip = false; T.render(); }
  });

  /* ================================================================== PREFERENCES */
  VIEWS.prefs = function () {
    const s = S.settings;
    const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-act="pref" data-key="${key}" data-val="${v}" aria-pressed="${String(s[key]) === String(v)}">${l}</button>`).join("")}</div>`;
    const lecStatus = TOPICS.filter((t) => t.id !== "SUP").map((t) => `<div class="row" style="justify-content:space-between;border-bottom:1px dashed var(--line);padding:6px 0"><span><span class="mono muted">${t.id}</span> ${esc(t.short)}</span>
        <div class="seg">${["covered", "current", "upcoming"].map((v) => `<button data-act="setstatus" data-lec="${t.id}" data-val="${v}" aria-pressed="${T.statusOf(t.id) === v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("")}</div></div>`).join("");
    return `<div class="page-head"><span class="eyebrow">Personalised learning</span><h1>Preferences</h1><p>Adjust how the tutor teaches you. Settings are saved with your progress.</p></div>
      <div class="grid g2">
        <div class="card stack"><h3>Learning style</h3>
          <div class="field"><label for="pref-name">Your name</label><input id="pref-name" type="text" value="${esc(s.name)}"></div>
          <div class="field"><span class="lbl">Hints in guided practice</span>${seg("hints", [[true, "On (3-step ladder)"], [false, "Off"]])}</div>
          <div class="field"><span class="lbl">Explanation depth after a correct answer</span>${seg("depth", [["full", "Full worked steps"], ["brief", "Final answer only"]])}<span class="small muted">Wrong answers always show the full steps.</span></div>
          <div class="field"><span class="lbl">Ask “How sure are you?” before each answer</span>${seg("confidence", [[true, "Yes (recommended)"], [false, "No"]])}</div>
          <div class="field"><span class="lbl">Quiz time per question</span>${seg("quizMin", [[1, "1 min"], [1.5, "1.5 min"], [2, "2 min"], [3, "3 min"]])}</div>
          <div class="field"><span class="lbl">Read-aloud buttons</span>${seg("voice", [[true, "Show"], [false, "Hide"]])}<span class="small muted">${"speechSynthesis" in window ? "Uses your browser's built-in voice — no internet service." : "This browser has no built-in speech; text works as normal."}</span></div>
          <div class="field"><span class="lbl">Colour theme</span>
            <div class="palettes">
              <button class="pal" data-act="pref" data-key="palette" data-val="blue" aria-pressed="${s.palette !== "coconut"}">
                <span class="sw"><i style="background:#f3f7f9"></i><i style="background:#dbeef5"></i><i style="background:#0d88a8"></i><i style="background:#0a6a86"></i><i style="background:#0f2633"></i></span>
                <b>Channel blue</b><span>Graph-paper blue, the original look</span></button>
              <button class="pal" data-act="pref" data-key="palette" data-val="coconut" aria-pressed="${s.palette === "coconut"}">
                <span class="sw"><i style="background:#fffcf7"></i><i style="background:#efe6d9"></i><i style="background:#d6a676"></i><i style="background:#74472a"></i><i style="background:#2d1c13"></i></span>
                <b>Coconut &amp; walnut</b><span>Coconut cream with walnut and espresso browns</span></button>
            </div></div>
          <div class="field"><span class="lbl">Light or dark</span>${seg("theme", [["auto", "Match system"], ["light", "Light"], ["dark", "Dark"]])}</div>
        </div>
        <div class="card stack"><h3>Where we are in the course</h3><p class="small muted">Used by “Covered so far” and by the recommendations (upcoming lectures are suggested less often).</p>${lecStatus}</div>
      </div>
      <div class="card stack" style="margin-top:16px"><h3>Your data</h3><p class="small muted">Saved automatically in this browser (key <span class="mono">${T.KEY}</span>). ${S.attempts.length} attempts stored.</p>
        <div class="actions"><button class="btn" data-act="export">Back up progress</button><button class="btn" data-act="import">Restore from backup</button><button class="btn danger" data-act="reset">Reset all progress</button></div><div id="data-box"></div></div>`;
  };
  VIEWS.prefs.after = function (main) {
    const n = $("#pref-name", main);
    if (n) n.addEventListener("change", () => { S.settings.name = n.value.trim() || "student"; save(); T.toast("Name saved."); });
  };

  /* ================================================================== actions */
  T.onAction = function (act, b) {
    switch (act) {
      case "tooltab": T.toolTab = b.dataset.tab; T.render(); return;
      case "askex": askQ = b.dataset.q; T.render(); return;
      case "fcflip": fcFlip = !fcFlip; b.classList.toggle("flip", fcFlip); return;
      case "fcnext": fcIdx = (fcIdx + 1) % fcList().length; fcFlip = false; T.render(); return;
      case "fcprev": fcIdx = (fcIdx - 1 + fcList().length) % fcList().length; fcFlip = false; T.render(); return;
      case "fcshuffle": { const l = fcList(); fcOrder = l.map((_, i) => i).sort(() => Math.random() - 0.5); fcIdx = 0; fcFlip = false; T.render(); return; }
      case "fcknow": S.fcKnown[b.dataset.k] = Date.now(); save(); fcIdx = (fcIdx + 1) % fcList().length; fcFlip = false; T.render(); return;
      case "pref": { const k = b.dataset.key; let v = b.dataset.val; if (v === "true") v = true; else if (v === "false") v = false; else if (k === "quizMin") v = parseFloat(v); S.settings[k] = v; save(); T.render(); if (k === "palette") T.toast(v === "coconut" ? "Coconut & walnut theme on." : "Channel blue theme on."); return; }
      case "setstatus": S.status[b.dataset.lec] = b.dataset.val; save(); T.render(); return;
      case "export": {
        const box = $("#data-box"); const json = JSON.stringify(S);
        box.innerHTML = `<div class="field"><label for="exp-t">Backup code — copy it and keep it somewhere safe</label><textarea id="exp-t" readonly>${esc(json)}</textarea></div><div class="actions"><button class="btn sm" id="exp-copy">Copy</button></div>`;
        $("#exp-copy").onclick = () => { const t = $("#exp-t"); (navigator.clipboard ? navigator.clipboard.writeText(json) : Promise.reject()).then(() => T.toast("Backup copied."), () => { t.focus(); t.select(); T.toast("Press Ctrl+C to copy."); }); };
        return;
      }
      case "import": {
        const box = $("#data-box");
        box.innerHTML = `<div class="field"><label for="imp-t">Paste a backup code</label><textarea id="imp-t"></textarea></div><div class="actions"><button class="btn sm primary" id="imp-go">Restore</button></div>`;
        $("#imp-go").onclick = () => {
          try { const d = JSON.parse($("#imp-t").value); if (!d || typeof d !== "object" || !Array.isArray(d.attempts)) throw 0;
            const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
            const b = T.blank(), clean = {};
            const okAttempt = (a) => a && typeof a === "object" && T.QID[a.q] && T.TOPIC[a.t] && typeof a.ok === "boolean" && isFinite(a.ts);
            clean.attempts = d.attempts.filter(okAttempt).map((a) => ({ ...a, q: String(a.q), t: String(a.t), mode: String(a.mode || ""), conf: a.conf === "sure" || a.conf === "unsure" ? a.conf : null }));
            ["clinic", "verified", "flagged", "fcKnown"].forEach((k) => { clean[k] = {}; Object.entries(obj(d[k])).forEach(([id, v]) => { if (T.QID[id] || k === "fcKnown") clean[k][id] = v; }); });
            clean.status = {}; Object.entries(obj(d.status)).forEach(([id, v]) => { if (T.TOPIC[id] && ["covered", "current", "upcoming"].includes(v)) clean.status[id] = v; });
            const st = obj(d.settings); clean.settings = Object.assign({}, b.settings);
            Object.keys(b.settings).forEach((k) => { if (typeof st[k] === typeof b.settings[k]) clean.settings[k] = st[k]; });
            clean.settings.name = String(clean.settings.name).slice(0, 40);
            Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, b, clean); save(); T.toast(`Restored ${S.attempts.length} attempts.`); T.render(); }
          catch (e) { T.toast("That doesn't look like a backup code from this tutor."); }
        };
        return;
      }
      case "reset":
        T.confirmBox("Reset all progress?", "This deletes every saved attempt, the Mistake Clinic and your settings on this device. It cannot be undone.", "Delete progress", () => {
          Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, T.blank()); save(); T.toast("Progress reset."); T.render();
        });
        return;
    }
  };
})();
