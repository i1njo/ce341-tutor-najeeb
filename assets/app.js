/* CE341 AI Personal Tutor — core app (store, router, home, library, practice)
   Runs fully offline from file:// and as a hosted page. No external AI/API needed. */
(function () {
  "use strict";
  const LIB = window.CE341_LIBRARY, QS = window.CE341_QUESTIONS, FC = window.CE341_FLASHCARDS || [];
  const T = (window.T = window.T || {});
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  T.$ = $; T.esc = esc;

  /* ------------------------------------------------------------------ icons */
  const P = {
    check: '<path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    bulb: '<path d="M10 2.5a5.5 5.5 0 0 0-3.2 10c.5.4.8 1 .8 1.6v.4h4.8v-.4c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 10 2.5zM8 17h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    book: '<path d="M3 4.5C5 3.6 7.5 3.6 10 5c2.5-1.4 5-1.4 7-.5V16c-2-.9-4.5-.9-7 .5-2.5-1.4-5-1.4-7-.5zM10 5v11.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    play: '<path d="M6 4l10 6-10 6z" fill="currentColor"/>',
    speak: '<path d="M3 8v4h3l4 3V5L6 8zM13 7.5a3.5 3.5 0 0 1 0 5M15 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    ext: '<path d="M11 3h6v6M17 3l-8 8M14 11v5H4V6h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    redo: '<path d="M15 4v4h-4M15 8a6 6 0 1 0 1 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    target: '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="3" fill="currentColor"/>',
    clock: '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 6v4l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    shield: '<path d="M10 2.5l6 2.5v4.5c0 4-2.6 6.7-6 8-3.4-1.3-6-4-6-8V5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 10l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    alert: '<path d="M10 3l8 14H2zM10 8v4M10 14.5v.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    arrow: '<path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    flag: '<path d="M5 17V3m0 1h9l-2 3 2 3H5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const ico = (n, cls = "ico") => `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true">${P[n]}</svg>`;
  T.ico = ico;

  /* ------------------------------------------------------------------ topics */
  const TOPICS = LIB.lectures.map((l) => ({ id: l.id, num: l.num, code: l.id, short: l.short, title: l.title, file: l.file, slides: l.slides, def: l.status, lec: l }));
  TOPICS.push({ id: "SUP", num: 11, code: "SUP", short: "Supplementary", title: "Supplementary topics: pipes, storm water, computer applications", def: "upcoming", lec: null });
  const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
  const QBY = {}; QS.forEach((q) => (QBY[q.topic] = QBY[q.topic] || []).push(q));
  const QID = Object.fromEntries(QS.map((q) => [q.id, q]));
  T.TOPICS = TOPICS; T.TOPIC = TOPIC; T.QBY = QBY; T.QID = QID;

  /* ------------------------------------------------------------------ store */
  const KEY = "ce341-ai-tutor-najeeb-v1";
  const DEF_SETTINGS = { name: "", theme: "auto", palette: "blue", hints: true, depth: "full", quizMin: 1.5, confidence: true, voice: true, rate: 1 };
  let storageOK = true;
  function blank() { return { v: 1, created: Date.now(), attempts: [], clinic: {}, verified: {}, flagged: {}, status: {}, fcKnown: {}, settings: Object.assign({}, DEF_SETTINGS), session: null, lastSaved: null }; }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      const d = JSON.parse(raw);
      const b = blank();
      return Object.assign(b, d, { settings: Object.assign({}, DEF_SETTINGS, d.settings || {}) });
    } catch (e) { storageOK = false; return blank(); }
  }
  const S = load();
  function save() {
    S.lastSaved = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOK = true; } catch (e) { storageOK = false; }
  }
  try { localStorage.setItem(KEY + "-probe", "1"); localStorage.removeItem(KEY + "-probe"); } catch (e) { storageOK = false; }
  T.S = S; T.save = save; T.blank = blank; T.KEY = KEY;
  T.storageOK = () => storageOK;

  const statusOf = (id) => S.status[id] || TOPIC[id].def;
  T.statusOf = statusOf;
  // Lectures marked covered/current; if none are marked yet (new student), use every lecture so practice never starts empty.
  const coveredTopics = () => { const c = TOPICS.filter((t) => t.id !== "SUP" && statusOf(t.id) !== "upcoming").map((t) => t.id); return c.length ? c : TOPICS.filter((t) => t.id !== "SUP").map((t) => t.id); };
  T.coveredTopics = coveredTopics;
  const STATUS_LABEL = { covered: "Covered in class", current: "Current lecture", upcoming: "Upcoming" };
  T.STATUS_LABEL = STATUS_LABEL;

  /* ------------------------------------------------------------------ number helpers */
  const SUPD = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  function fmt(x, sig = 4) {
    if (x == null || !isFinite(x)) return "—";
    if (x === 0) return "0";
    const a = Math.abs(x);
    if (a < 1e-3 || a >= 1e6) {
      const [m, e] = x.toExponential(sig - 1).split("e");
      return `${parseFloat(m)}×10${String(parseInt(e, 10)).replace(/./g, (c) => SUPD[c] || c)}`;
    }
    let s = Number(x.toPrecision(sig)).toString();
    if (a >= 1000) s = Number(x.toFixed(a >= 1e4 ? 0 : 1)).toLocaleString("en-US");
    return s;
  }
  T.fmt = fmt;
  function parseNum(raw) {
    if (raw == null) return NaN;
    let s = String(raw).trim().replace(/^=/, "").replace(/\s+/g, "").replace(/[−–]/g, "-");
    if (!s) return NaN;
    // 7.35x10^-5, 7.35×10-5, 7.35*10^(-5)
    s = s.replace(/(\d)[x×*]10\^?\(?([+-]?\d+)\)?$/i, "$1e$2");
    if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
    else if (/^[+-]?\d*,\d+$/.test(s)) s = s.replace(",", ".");
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }
  T.parseNum = parseNum;
  function checkNum(q, x) {
    const a = q.answer, tol = Math.max((q.tolRel || 0) * Math.abs(a), q.tolAbs || 0);
    const diff = Math.abs(x - a);
    const res = { ok: diff <= tol * (1 + 1e-9) + 1e-15, val: x, tol, note: "" };
    if (!res.ok) {
      if (Math.abs(x + a) <= tol) res.note = "Your magnitude is right but the sign is wrong.";
      else {
        for (const k of [1, 2, 3, 4, 6]) {
          for (const sgn of [1, -1]) {
            const f = Math.pow(10, sgn * k);
            if (Math.abs(x - a * f) <= tol * f * 1.0001) res.note = `Your answer is off by a factor of 10${sgn < 0 ? "⁻" : ""}${String(k).replace(/./g, (c) => SUPD[c])} — check unit conversions (cm ↔ m, ha ↔ m², km² ↔ m², s ↔ h).`;
          }
        }
        if (!res.note && diff <= 3 * tol) res.note = "Very close — re-check rounding of intermediate values (keep 4 significant figures).";
      }
    }
    return res;
  }
  T.checkNum = checkNum;

  /* ------------------------------------------------------------------ attempts & stats */
  function recordAttempt(q, ok, extra) {
    const a = Object.assign({ q: q.id, t: q.topic, ok: !!ok, ts: Date.now() }, extra || {});
    S.attempts.push(a);
    const c = S.clinic[q.id];
    let clinicMsg = "";
    if (!ok) { S.clinic[q.id] = { streak: 0, since: c ? c.since : Date.now(), misses: (c ? c.misses : 0) + 1 }; }
    else if (c) {
      c.streak += 1;
      if (c.streak >= 2) { delete S.clinic[q.id]; clinicMsg = `Fixed! ${q.id} left the Mistake Clinic (2 correct in a row).`; }
      else clinicMsg = `${q.id}: 1 of 2 correct answers needed to leave the Mistake Clinic.`;
    }
    save();
    return clinicMsg;
  }
  T.recordAttempt = recordAttempt;
  function confClass(a) {
    if (a.conf === "sure" && a.ok) return "know";
    if (a.conf === "unsure" && a.ok) return "lucky";
    if (a.conf === "sure" && !a.ok) return "mis";
    if (!a.ok) return "gap";
    return "know";
  }
  T.confClass = confClass;
  function topicStats() {
    const st = {};
    TOPICS.forEach((t) => (st[t.id] = { n: 0, ok: 0, mis: 0, lucky: 0, recent: [], wrongQ: new Set(), seen: new Set(), lastTs: 0 }));
    S.attempts.forEach((a) => {
      const s = st[a.t]; if (!s) return;
      s.n++; if (a.ok) s.ok++; s.seen.add(a.q);
      const c = confClass(a); if (c === "mis") s.mis++; if (c === "lucky") s.lucky++;
      s.recent.push(a); if (s.recent.length > 6) s.recent.shift();
      s.lastTs = Math.max(s.lastTs, a.ts);
    });
    // latest result per question → still-wrong questions
    const latest = {};
    S.attempts.forEach((a) => (latest[a.q] = a));
    Object.values(latest).forEach((a) => { if (!a.ok && st[a.t]) st[a.t].wrongQ.add(a.q); });
    Object.values(st).forEach((s) => { s.acc = s.n ? s.ok / s.n : null; s.smooth = (s.ok + 1) / (s.n + 2); s.recentWrong = s.recent.filter((a) => !a.ok).length; });
    return st;
  }
  T.topicStats = topicStats;
  function strongWeak(st) {
    const cand = TOPICS.filter((t) => st[t.id].n >= 2);
    if (cand.length < 1) return { strong: null, weak: null };
    if (cand.length === 1) return st[cand[0].id].acc >= 0.5 ? { strong: cand[0], weak: null } : { strong: null, weak: cand[0] };
    const sorted = cand.slice().sort((a, b) => st[b.id].smooth - st[a.id].smooth || st[b.id].n - st[a.id].n);
    return { strong: sorted[0], weak: cand.length > 1 ? sorted[sorted.length - 1] : null };
  }
  T.strongWeak = strongWeak;
  function slidesFor(qids) {
    const m = {};
    qids.forEach((id) => { const q = QID[id]; if (!q) return; (m[q.source.lecture] = m[q.source.lecture] || new Set()).add(q.source.slides); });
    return Object.entries(m).map(([l, s]) => `${l} slides ${[...s].join(", ")}`).join("; ");
  }
  function recommend() {
    const st = topicStats();
    let best = null;
    TOPICS.forEach((t) => {
      if (!QBY[t.id]) return;
      const s = st[t.id], status = statusOf(t.id);
      const statusW = status === "upcoming" ? 0.55 : status === "current" ? 1.05 : 1;
      let score, reasons = [];
      if (!s.n) {
        score = (t.id === "SUP" ? 0.18 : 0.42 - 0.004 * t.num) * (status === "current" ? 0.9 : statusW);
        reasons.push(status === "upcoming" ? "Not practised yet — a head start before the lecture." : "You haven't practised this lecture yet.");
      } else {
        score = (1 - s.smooth) + 0.22 * s.mis + 0.1 * s.recentWrong + (s.wrongQ.size ? 0.08 : 0);
        score *= statusW;
        reasons.push(`${s.ok} of ${s.n} answers correct (${Math.round(100 * s.acc)} %).`);
        if (s.mis) reasons.push(`${s.mis} confident-but-wrong answer${s.mis > 1 ? "s" : ""} — a likely misconception.`);
        if (s.recentWrong) reasons.push(`${s.recentWrong} error${s.recentWrong > 1 ? "s" : ""} in your last ${s.recent.length} attempts here.`);
        if (s.wrongQ.size) reasons.push(`Review ${slidesFor([...s.wrongQ])}.`);
        if (s.seen.size < QBY[t.id].length) reasons.push(`${QBY[t.id].length - s.seen.size} question${QBY[t.id].length - s.seen.size > 1 ? "s" : ""} here you haven't tried yet.`);
      }
      if (!best || score > best.score) best = { topic: t, score, reasons, stats: s };
    });
    return best;
  }
  T.recommend = recommend;

  /* ------------------------------------------------------------------ ui helpers */
  function renderMath(el) {
    if (window.renderMathInElement) {
      try { window.renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false }); } catch (e) { /* math stays as text */ }
    }
  }
  T.renderMath = renderMath;
  function toast(msg) {
    const old = $(".toast"); if (old) old.remove();
    const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = msg;
    document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
  }
  T.toast = toast;
  function confirmBox(title, body, okLabel, onOk) {
    const bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = `<div class="card raised modal" role="dialog" aria-modal="true" aria-labelledby="mdl-t"><h3 id="mdl-t">${esc(title)}</h3><p class="muted">${body}</p><div class="actions"><button class="btn danger" id="mdl-ok">${esc(okLabel)}</button><button class="btn" id="mdl-cancel">Cancel</button></div></div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    $("#mdl-cancel", bg).onclick = close; bg.onclick = (e) => { if (e.target === bg) close(); };
    $("#mdl-ok", bg).onclick = () => { close(); onOk(); };
    $("#mdl-cancel", bg).focus();
  }
  T.confirmBox = confirmBox;
  const pdfHref = (lec, page) => `library/${lec.file}#page=${parseInt(page, 10) || 1}`;
  T.pdfHref = pdfHref;
  function srcLink(src, label) {
    const L = TOPIC[src.lecture] && TOPIC[src.lecture].lec;
    if (!L) { // supplementary
      const sup = LIB.supplementary.find((x) => x.id === src.lecture);
      const it = sup && sup.items[0];
      return it ? `<a class="btn sm" href="${esc(it.url)}" target="_blank" rel="noopener">${ico("ext")} ${label || "Open source"}</a>` : "";
    }
    const first = String(src.slides).match(/\d+/);
    return `<a class="btn sm" href="${pdfHref(L, first ? first[0] : 1)}" target="_blank" rel="noopener">${ico("book")} ${label || `Open ${src.lecture} slide ${first ? first[0] : 1}`}</a>`;
  }
  T.srcLink = srcLink;
  const srcText = (src) => (TOPIC[src.lecture] ? `${src.lecture} · slides ${src.slides}` : `${src.lecture} · ${src.slides}`) + (src.ref ? ` · ${src.ref}` : "");
  T.srcText = srcText;
  const topicName = (id) => (TOPIC[id] ? `${id === "SUP" ? "" : id + " "}${TOPIC[id].short}` : id);
  T.topicName = topicName;

  /* ------------------------------------------------------------------ speech */
  function speakable(html) {
    let t = String(html).replace(/<[^>]+>/g, " ");
    t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, " $1 over $2 ").replace(/\\sqrt\{([^{}]*)\}/g, " square root of $1 ")
      .replace(/\\(left|right|,|;|quad)/g, " ").replace(/\^\{?([^{}\s]+)\}?/g, " to the power $1 ").replace(/_\{?([^{}\s]+)\}?/g, " $1 ")
      .replace(/\\(alpha|beta|gamma|Delta|theta|phi|pi|varepsilon|sigma|Omega|mu|rho|tau)/g, " $1 ").replace(/\\[a-zA-Z]+/g, " ").replace(/[{}\\()\[\]]/g, " ")
      .replace(/m³\/s/g, " cubic metres per second ").replace(/m²/g, " square metres ").replace(/≈/g, " approximately ").replace(/×/g, " times ").replace(/−/g, " minus ");
    return t.replace(/\s+/g, " ").trim();
  }
  function speak(html) {
    if (!("speechSynthesis" in window)) { toast("Read-aloud isn't supported in this browser — the text version works as normal."); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(speakable(html)); u.lang = "en-US"; u.rate = S.settings.rate || 1;
      window.speechSynthesis.speak(u);
    } catch (e) { toast("Read-aloud is unavailable here."); }
  }
  T.speak = speak;
  T.voiceOK = () => S.settings.voice && "speechSynthesis" in window;

  /* ------------------------------------------------------------------ router */
  const VIEWS = {};
  T.VIEWS = VIEWS;
  let ticker = null;
  T.setTicker = (fn, ms) => { if (ticker) clearInterval(ticker); ticker = fn ? setInterval(fn, ms) : null; };
  const ROUTES = ["home", "library", "practice", "progress", "bank", "tools", "prefs"];
  function route() {
    const h = (location.hash || "#home").slice(1);
    return ROUTES.includes(h) ? h : "home";
  }
  function render() {
    const r = route();
    T.setTicker(null);
    if ("speechSynthesis" in window) try { window.speechSynthesis.cancel(); } catch (e) {}
    document.querySelectorAll(".nav a").forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + r ? "page" : "false"));
    const n = Object.keys(S.clinic).length, b = $("#clinic-badge");
    if (b) { b.textContent = n; b.hidden = !n; }
    const main = $("#main");
    main.innerHTML = (storageOK ? "" : `<div class="banner">${ico("alert")} Progress can't be saved in this browser window (private mode or blocked storage). Everything works, but your results will be lost when you close it.</div>`) + VIEWS[r]();
    renderMath(main);
    if (VIEWS[r].after) VIEWS[r].after(main);
    applyTheme();
  }
  T.render = render;
  T.go = (r) => { if (location.hash === "#" + r) render(); else location.hash = r; window.scrollTo(0, 0); };
  function applyTheme() {
    if (S.settings.palette === "coconut") document.documentElement.setAttribute("data-palette", "coconut");
    else document.documentElement.removeAttribute("data-palette");
    const t = S.settings.theme;
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
  }
  T.applyTheme = applyTheme;

  /* ================================================================== HOME */
  const channelSVG = `<svg class="hero-channel" viewBox="0 0 240 130" aria-hidden="true">
    <path d="M10 30 L62 104 L178 104 L230 30" fill="none" stroke="var(--ink-3)" stroke-width="2"/>
    <path d="M38 70 L62 104 L178 104 L202 70 Z" fill="var(--accent-soft)" stroke="none"/>
    <path d="M38 70 Q60 66 80 70 T120 70 T160 70 T202 70" fill="none" stroke="var(--accent)" stroke-width="2"/>
    <path d="M113 58 l7 10 l7 -10 z" fill="none" stroke="var(--accent)" stroke-width="1.6"/>
    <path d="M114 74 h12 M116 78 h8" stroke="var(--accent)" stroke-width="1.4"/>
    <path d="M190 70 v34" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="3 3"/><text x="194" y="92">y</text>
    <path d="M62 116 h116" stroke="var(--ink-3)" stroke-width="1"/><text x="116" y="127">B</text>
    <path d="M216 50 h10 v-14" fill="none" stroke="var(--ink-3)" stroke-width="1"/><text x="228" y="46">1</text><text x="219" y="62">m</text>
  </svg>`;
  VIEWS.home = function () {
    const st = topicStats(), rec = recommend(), total = S.attempts.length, ok = S.attempts.filter((a) => a.ok).length;
    const uniq = new Set(S.attempts.map((a) => a.q)).size, nClinic = Object.keys(S.clinic).length;
    const name = esc(S.settings.name || "student");
    const greet = total ? `Welcome back, ${name}.` : `Hi ${name} — let's start studying CE341.`;
    const recCard = rec ? `<div class="card raised rec">
        <span class="eyebrow">${ico("target")} Recommended next</span>
        <h2>${esc(rec.topic.id === "SUP" ? "" : rec.topic.id + " · ")}${esc(rec.topic.short)}</h2>
        <ul>${rec.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        ${rec.topic.lec ? `<p class="small muted">${esc(rec.topic.lec.blurb)}</p><div class="row"><span class="chip ${statusOf(rec.topic.id)}">${STATUS_LABEL[statusOf(rec.topic.id)]}</span><span class="chip">${rec.topic.slides} slides</span><span class="chip">${(QBY[rec.topic.id] || []).length} questions</span>${rec.topic.lec.syl.map((k) => `<span class="chip">Syllabus §${k} · ${esc(LIB.syllabusTopics[k].weeks)}</span>`).join("")}</div>` : ""}
        <div class="actions" style="margin-top:auto"><button class="btn primary" data-act="quick" data-topic="${rec.topic.id}" data-mode="guided">${ico("play")} Practise this topic</button>
        ${rec.topic.lec ? `<a class="btn" href="${pdfHref(rec.topic.lec, 1)}" target="_blank" rel="noopener">${ico("book")} Open slides</a>` : `<a class="btn" href="#library">${ico("book")} Open sources</a>`}</div>
      </div>` : "";
    const styles = `<div class="styles">
      <button class="card style-card" data-act="quick" data-mode="guided" data-topic="${rec ? rec.topic.id : "L01"}">
        <span class="eyebrow">Study style 1 · our method</span><h3>Guided practice</h3>
        <div class="steps"><span class="t">TRY</span><span class="h">HINT</span><span class="f">FIX</span></div>
        <p class="muted small">Say how sure you are, use a 3-step hint ladder if stuck, see the worked solution with units and slide references. Wrong answers come back later in the session.</p></button>
      <button class="card style-card" data-act="quick" data-mode="quiz" data-topic="covered">
        <span class="eyebrow">Study style 2</span><h3>Quiz mode</h3>
        <div class="steps"><span>${S.settings.quizMin} min / question</span><span>no hints</span></div>
        <p class="muted small">Exam conditions: timed, no hints, feedback and full solutions at the end. Mixes all lectures marked as covered.</p></button>
      <button class="card style-card" data-act="quick" data-mode="clinic" ${nClinic ? "" : "disabled"}>
        <span class="eyebrow">Study style 3</span><h3>Mistake clinic ${nClinic ? `<span class="chip ai">${nClinic} waiting</span>` : ""}</h3>
        <div class="steps"><span class="f">2 correct in a row to clear</span></div>
        <p class="muted small">${nClinic ? "Re-try the questions you got wrong until you answer each one correctly twice in a row." : "Empty for now. Questions you get wrong will be collected here automatically."}</p></button>
    </div>`;
    const map = TOPICS.map((t) => {
      const s = st[t.id], status = statusOf(t.id), pct = s.n ? Math.round(100 * s.acc) : 0;
      const cls = !s.n ? "" : pct >= 75 ? "hi" : pct >= 50 ? "mid" : "lo";
      return `<a class="card tm" href="#library" data-act="openlec" data-lec="${t.id}">
        <div class="tm-top"><span class="code">${t.id === "SUP" ? "External sources" : `${t.id} · ${t.slides} slides`}</span>${t.id === "SUP" ? '<span class="chip sup">Extra</span>' : `<span class="chip ${status}">${status === "covered" ? "Covered" : status === "current" ? "Current" : "Upcoming"}</span>`}</div>
        <b>${esc(t.id === "SUP" ? "Pipes · Storm water · Software" : t.short)}</b>
        <div class="level ${cls}"><i style="width:${s.n ? Math.max(4, pct) : 0}%"></i></div>
        <div class="meta"><span>${s.n ? `${pct} % · ${s.n} tries` : "not practised"}</span><span>${(QBY[t.id] || []).length} questions</span></div></a>`;
    }).join("");
    return `<section class="hero">
        <div class="card raised hero-main">
          <span class="eyebrow">CE341 Water Resources Engineering · Taibah University · Fall 2026/27</span>
          <h1>${greet}</h1>
          <p class="lede">Your personal tutor for all 11 lectures: a source-linked course library, ${QS.length} verified practice questions with step-by-step solutions, and a dashboard that tells you what to study next.</p>
          <div class="hero-stats"><div><b>${uniq}/${QS.length}</b><span>questions tried</span></div><div><b>${total ? Math.round((100 * ok) / total) + "%" : "—"}</b><span>accuracy</span></div><div><b>${nClinic}</b><span>in mistake clinic</span></div></div>
          ${channelSVG}
        </div>
        ${recCard}
      </section>
      <div class="section-head"><h2>Choose a study style</h2><p class="muted small">All three work offline. Progress is saved on this device after every answer.</p></div>
      ${styles}
      <div class="section-head"><h2>Course map</h2><a class="btn ghost" href="#library">${ico("book")} Open the full library ${ico("arrow")}</a></div>
      <div class="topic-map">${map}</div>`;
  };

  /* ================================================================== LIBRARY */
  let libQuery = "", openLec = null;
  T.openLec = (id) => { openLec = id; };
  function libMatch(L, q) {
    if (!q) return true;
    const hay = (L.id + " " + L.title + " " + L.blurb + " " + L.sections.map((s) => s.title).join(" ") + " " + (L.notes || []).map((n) => n.note).join(" ")).toLowerCase();
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
  }
  VIEWS.library = function () {
    const st = topicStats();
    const syl = LIB.syllabusTopics;
    const covRows = Object.entries(syl).map(([k, v]) => {
      const lecs = LIB.lectures.filter((l) => l.syl.includes(+k)).map((l) => `<span class="chip ${statusOf(l.id)}">${l.id}</span>`).join(" ");
      const sup = LIB.supplementary.filter((s) => s.syl === +k).map((s) => `<span class="chip sup">${s.id}</span>`).join(" ");
      return `<tr><td class="mono">${k}</td><td>${esc(v.title)}</td><td class="small muted">${esc(v.weeks)}</td><td class="small muted">${esc(v.chapter)}</td><td>${lecs || ""} ${sup || (lecs ? "" : '<span class="muted small">—</span>')}</td></tr>`;
    }).join("");
    const lecs = LIB.lectures.filter((L) => libMatch(L, libQuery)).map((L) => {
      const s = st[L.id], status = statusOf(L.id), nq = (QBY[L.id] || []).length;
      const sylChips = L.syl.map((k) => `<span class="chip" title="${esc(syl[k].title)}">Syllabus §${k} · ${esc(syl[k].weeks)}</span>`).join(" ");
      const secs = L.sections.map((sc) => {
        const first = sc.slides.match(/\d+/)[0];
        return `<li><span class="sl">${esc(sc.slides)}</span><span>${esc(sc.title)}</span><a class="btn ghost sm" href="${pdfHref(L, first)}" target="_blank" rel="noopener" aria-label="Open ${L.id} slide ${first}">slide ${first} ${ico("ext")}</a></li>`;
      }).join("");
      const notes = (L.notes || []).map((n) => `<div><b>${esc(n.slides)}</b>${esc(n.note)}</div>`).join("");
      return `<details class="card lec" id="lec-${L.id}" ${openLec === L.id ? "open" : ""}>
        <summary><span class="lec-num">${String(L.num).padStart(2, "0")}</span>
          <span class="lec-title"><b>${esc(L.title)}</b><span>${L.slides} slides · ${nq} practice questions${s.n ? ` · your accuracy ${Math.round(100 * s.acc)} %` : ""}</span></span>
          <span class="lec-side"><button class="chip ${status}" data-act="cyclestatus" data-lec="${L.id}" title="Click to change status">${STATUS_LABEL[status]}</button></span></summary>
        <div class="lec-body">
          <div class="stack">
            <p>${esc(L.blurb)}</p>
            <div class="row">${sylChips}</div>
            <div><span class="eyebrow">Topic index — click to open the slide</span><ul class="sec-list">${secs}</ul></div>
          </div>
          <div class="stack">
            <div class="actions"><a class="btn primary" href="${pdfHref(L, 1)}" target="_blank" rel="noopener">${ico("book")} Open lecture PDF</a>
              ${nq ? `<button class="btn" data-act="quick" data-topic="${L.id}" data-mode="guided">${ico("play")} Practise (${nq})</button>` : ""}</div>
            <div><span class="eyebrow">Slide-by-slide notes (incl. image-only slides)</span><div class="notes">${notes}</div></div>
            <p class="small muted">File: <span class="mono">library/${esc(L.file)}</span><br>Instructor's original: ${esc(L.original)}</p>
          </div>
        </div></details>`;
    }).join("") || `<div class="card empty">No lecture matches “${esc(libQuery)}”. Try another word, or use <a href="#tools" data-act="gotool" data-tab="ask">Ask the course</a>.</div>`;
    const Y = LIB.syllabus;
    const supl = LIB.supplementary.map((sp) => `<div class="card src-card"><div class="row"><span class="chip sup">${sp.id}</span><span class="chip">Syllabus §${sp.syl}</span></div><h3>${esc(sp.title)}</h3>
        ${sp.items.map((it) => `<div class="stack" style="gap:4px"><b>${esc(it.title)}</b><span class="org">${esc(it.org)}</span><span class="covers">${esc(it.covers)}</span><a class="btn sm" style="align-self:flex-start" href="${esc(it.url)}" target="_blank" rel="noopener">${ico("ext")} Open source</a></div>`).join('<hr class="divider">')}
      </div>`).join("");
    return `<div class="page-head"><span class="eyebrow">Requirement 1 · Course library</span><h1>Course library</h1>
        <p>Every file supplied by Dr. Sultan Salamah, organised by lecture and topic. Each entry shows its source (lecture, slide number, syllabus week and textbook chapter) and opens the slide directly. Duplicate files were removed and the more complete version kept.</p></div>
      <div class="lib-tools"><input type="search" id="lib-q" placeholder="Search lectures, e.g. “Thiessen”, “hump”, “Darcy”" value="${esc(libQuery)}" aria-label="Search the library">
        <span class="small muted">${LIB.lectures.length} lectures · ${LIB.lectures.reduce((a, l) => a + l.slides, 0)} slides · syllabus · ${LIB.supplementary.length} supplementary topics</span></div>
      <div class="stack">${lecs}</div>
      <div class="section-head" style="margin-top:30px"><h2>Course syllabus</h2></div>
      <div class="card stack"><div class="row" style="justify-content:space-between"><div><b>${esc(Y.title)}</b><p class="small muted">Dr. Sultan Salamah · Main textbook: D. A. Chin, <i>Water-Resources Engineering</i> · Assessment 30/30/40</p></div>
        <a class="btn primary" href="library/${Y.file}" target="_blank" rel="noopener">${ico("book")} Open syllabus PDF</a></div>
        <div class="scroll-x"><table class="cov"><thead><tr><th>§</th><th>Syllabus topic</th><th>Weeks</th><th>Textbook</th><th>Where to study it</th></tr></thead><tbody>${covRows}</tbody></table></div>
        <p class="small muted">Lecture order in this tutor follows the instructor's lecture numbering (the order taught), with the syllabus week and chapter shown on every lecture.</p></div>
      <div class="section-head" style="margin-top:30px"><div><h2>Supplementary sources (external)</h2><p class="muted small">Syllabus topics with no slides supplied yet. Free material from government agencies and universities, clearly separated from the instructor's files.</p></div></div>
      <div class="grid g2">${supl}</div>`;
  };
  VIEWS.library.after = function (main) {
    const inp = $("#lib-q", main);
    if (inp) {
      inp.addEventListener("input", () => { libQuery = inp.value; const pos = inp.selectionStart; render(); const i2 = $("#lib-q"); i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) {} });
    }
    if (openLec) { const el = $("#lec-" + openLec, main); if (el) setTimeout(() => el.scrollIntoView({ block: "start", behavior: "smooth" }), 30); openLec = null; }
  };

  /* ================================================================== PRACTICE */
  const MODES = {
    guided: { name: "Guided practice", tag: "Try → Hint → Fix", desc: "Confidence check, 3-step hint ladder, instant worked feedback; wrong answers return later in the session." },
    quiz: { name: "Quiz mode", tag: "Timed · no hints", desc: "Exam conditions with a countdown. Feedback and solutions appear at the end." },
    clinic: { name: "Mistake clinic", tag: "Fix your errors", desc: "Only questions you got wrong. Each leaves after two correct answers in a row." },
  };
  T.MODES = MODES;
  let setup = { mode: "guided", topics: null, diff: "all", kind: "all", count: 8 };
  T.setupFor = (topic, mode) => {
    setup.mode = mode || "guided";
    if (topic === "covered") setup.topics = coveredTopics();
    else if (topic) setup.topics = [topic];
  };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function buildQueue() {
    let pool;
    if (setup.mode === "clinic") pool = Object.keys(S.clinic).map((id) => QID[id]).filter(Boolean);
    else {
      pool = QS.filter((q) => setup.topics.includes(q.topic));
      if (setup.diff !== "all") pool = pool.filter((q) => String(q.difficulty) === setup.diff);
      if (setup.kind !== "all") pool = pool.filter((q) => q.kind === setup.kind);
    }
    const latest = {}; S.attempts.forEach((a) => (latest[a.q] = a));
    const unseen = shuffle(pool.filter((q) => !latest[q.id])), wrong = shuffle(pool.filter((q) => latest[q.id] && !latest[q.id].ok)), right = shuffle(pool.filter((q) => latest[q.id] && latest[q.id].ok));
    let ordered = setup.mode === "clinic" ? shuffle(pool) : wrong.concat(unseen, right);
    // interleave topics a little for mixed sessions, keep difficulty rising
    ordered = ordered.slice(0, setup.mode === "clinic" ? 999 : setup.count).sort((a, b) => a.difficulty - b.difficulty);
    return ordered.map((q) => q.id);
  }
  function startSession() {
    const queue = buildQueue();
    if (!queue.length) { toast(setup.mode === "clinic" ? "The Mistake Clinic is empty — nothing to fix right now." : "No questions match these filters. Widen the topic or difficulty."); return; }
    S.session = { mode: setup.mode, topics: setup.topics, started: Date.now(), idx: 0, items: queue.map((id) => ({ q: id, phase: "answer", hints: 0, conf: null, sel: null, input: "" })), endsAt: setup.mode === "quiz" ? Date.now() + queue.length * S.settings.quizMin * 60000 : null, done: false };
    save(); render(); window.scrollTo(0, 0);
  }
  T.startSession = startSession;

  function setupView() {
    if (!setup.topics) { const r = recommend(); setup.topics = [r ? r.topic.id : "L01"]; }
    const nClinic = Object.keys(S.clinic).length;
    const modeBtns = Object.entries(MODES).map(([k, m]) => `<button class="mode-opt" data-act="setmode" data-mode="${k}" aria-pressed="${setup.mode === k}" ${k === "clinic" && !nClinic ? "disabled" : ""}>
        <span class="dot"></span><span><b>${m.name} <span class="chip ${k === "guided" ? "adapted" : k === "clinic" ? "ai" : ""}">${m.tag}</span></b><span>${m.desc}${k === "clinic" ? ` (${nClinic} waiting)` : ""}</span></span></button>`).join("");
    const st = topicStats();
    const tChips = TOPICS.map((t) => `<button class="chip toggle-chip" data-act="toggletopic" data-topic="${t.id}" aria-pressed="${setup.topics.includes(t.id)}">${esc(topicName(t.id))} <span class="muted">(${(QBY[t.id] || []).length})</span></button>`).join("");
    const pool = setup.mode === "clinic" ? nClinic : QS.filter((q) => setup.topics.includes(q.topic) && (setup.diff === "all" || String(q.difficulty) === setup.diff) && (setup.kind === "all" || q.kind === setup.kind)).length;
    const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-act="setopt" data-key="${key}" data-val="${v}" aria-pressed="${String(setup[key]) === String(v)}">${l}</button>`).join("")}</div>`;
    return `<div class="page-head"><span class="eyebrow">Requirements 3 & 4 · Study interaction & tutoring styles</span><h1>Practice</h1>
        <p>Pick a study style and topics. Questions you haven't answered — and ones you got wrong — come first.</p></div>
      <div class="setup">
        <div class="stack">
          <div class="card stack"><h3>1 · Study style</h3><div class="mode-pick">${modeBtns}</div></div>
          <div class="card stack" ${setup.mode === "clinic" ? "hidden" : ""}><div class="row" style="justify-content:space-between"><h3>2 · Topics</h3>
            <div class="row"><button class="btn sm" data-act="topicset" data-set="covered">Covered so far</button><button class="btn sm" data-act="topicset" data-set="all">All</button><button class="btn sm" data-act="topicset" data-set="none">None</button></div></div>
            <div class="chips-wrap">${tChips}</div></div>
        </div>
        <div class="card raised stack">
          <h3>3 · Options</h3>
          <div class="field" ${setup.mode === "clinic" ? "hidden" : ""}><span class="lbl">Difficulty</span>${seg("diff", [["all", "All"], ["1", "Easy"], ["2", "Medium"], ["3", "Hard"]])}</div>
          <div class="field" ${setup.mode === "clinic" ? "hidden" : ""}><span class="lbl">Question type</span>${seg("kind", [["all", "Both"], ["conceptual", "Conceptual"], ["numerical", "Numerical"]])}</div>
          <div class="field" ${setup.mode === "clinic" ? "hidden" : ""}><span class="lbl">Number of questions</span>${seg("count", [[5, "5"], [8, "8"], [12, "12"], [60, "All"]])}</div>
          <p class="small muted">${pool} question${pool === 1 ? "" : "s"} available${setup.mode === "quiz" ? ` · time limit ${S.settings.quizMin} min per question` : ""}.</p>
          <button class="btn primary" data-act="start" ${pool ? "" : "disabled"}>${ico("play")} Start ${MODES[setup.mode].name.toLowerCase()}</button>
          <p class="small muted">Keyboard: <span class="kbd">1</span>–<span class="kbd">4</span> choose · <span class="kbd">S</span>/<span class="kbd">U</span> sure/unsure · <span class="kbd">H</span> hint · <span class="kbd">Enter</span> submit / next</p>
        </div>
      </div>`;
  }

  function curItem() { const s = S.session; return s && s.items[s.idx]; }
  function qMeta(q, mode) {
    return `<div class="qmeta"><span class="chip">${esc(topicName(q.topic))}</span>
      <span class="chip ${q.origin === "ai" ? "ai" : "adapted"}">${q.origin === "ai" ? "AI-drafted · new" : "Adapted from course material"}</span>
      <span class="chip">${q.kind === "numerical" ? "Numerical" : "Conceptual"}</span>
      <span class="chip">${["", "Easy", "Medium", "Hard"][q.difficulty]}</span>
      ${mode !== "quiz" ? `<span class="chip verified" title="${esc(verifText(q))}">${ico("shield")} verified</span>` : ""}</div>`;
  }
  function verifText(q) {
    const v = q.verification || {};
    if (q.type === "numeric") return v.slide != null ? `Answer recomputed in Python: ${fmt(v.computed)}; value on the slide: ${fmt(v.slide)} (difference ${v.deviationPct} %).` : `Answer computed in Python (${fmt(v.computed)}); the slide shows no printed value for this problem.`;
    return "Correct option checked against the slide statements.";
  }
  T.verifText = verifText;

  function questionView() {
    const s = S.session, it = curItem(), q = QID[it.q], quiz = s.mode === "quiz";
    const answered = it.phase !== "answer";
    let body = "";
    if (q.type === "mcq") {
      body = `<div class="opts" role="group" aria-label="Answer options">${q.options.map((o, i) => {
        let cls = "";
        if (answered && !quiz) { if (o.correct) cls = "right"; else if (it.sel === o.id) cls = "wrong"; }
        const why = answered && !quiz && (o.correct || it.sel === o.id) ? `<div class="why">${o.why}</div>` : "";
        return `<button class="opt ${cls}" data-act="sel" data-opt="${o.id}" aria-pressed="${it.sel === o.id}" ${answered ? "disabled" : ""}><span class="k">${i + 1}</span><span>${o.text}${why}</span></button>`;
      }).join("")}</div>`;
    } else {
      body = `<div class="numin"><label class="sr" for="ans">Your answer</label><input id="ans" type="text" inputmode="decimal" autocomplete="off" placeholder="your answer" value="${esc(it.input)}" ${answered ? "disabled" : ""}>
        <span class="unit">${esc(q.unit === "—" ? "(dimensionless)" : q.unit)}</span><span class="small muted">Tolerance ±${q.tolAbs ? fmt(q.tolAbs) : Math.round(q.tolRel * 1000) / 10 + " %"}</span></div>`;
    }
    const askConf = S.settings.confidence;
    const conf = !answered && askConf ? `<div class="conf"><span class="lbl">How sure are you?</span>
        <button class="sure" data-act="conf" data-v="sure" aria-pressed="${it.conf === "sure"}">${ico("check")} I'm sure</button>
        <button class="unsure" data-act="conf" data-v="unsure" aria-pressed="${it.conf === "unsure"}">Not sure</button></div>` : "";
    const hintsAllowed = !quiz && S.settings.hints;
    const hints = hintsAllowed && it.hints ? `<div class="hints">${q.hints.slice(0, it.hints).map((h, i) => `<div class="hintbox"><span class="lvl">Hint ${i + 1}</span><span>${h}</span></div>`).join("")}</div>` : "";
    let actions = "";
    if (!answered) {
      const canSubmit = (q.type === "mcq" ? !!it.sel : it.input.trim() !== "") && (!askConf || it.conf);
      actions = `<div class="actions"><button class="btn primary" data-act="submit" ${canSubmit ? "" : "disabled"}>${ico("check")} Submit answer</button>
        ${hintsAllowed ? (it.hints < 3 ? `<button class="btn hint" data-act="hint">${ico("bulb")} ${it.hints ? "Next hint" : "Hint"} (${it.hints + 1} of 3)</button>` : `<button class="btn hint" data-act="reveal">${ico("bulb")} Show worked solution</button>`) : ""}
        ${T.voiceOK() ? `<button class="btn ghost" data-act="speakq">${ico("speak")} Read aloud</button>` : ""}
        ${!canSubmit ? `<span class="small muted">${q.type === "mcq" ? (it.sel ? "" : "Choose an option") : it.input.trim() ? "" : "Type a number"}${askConf && !it.conf ? (((q.type === "mcq" && !it.sel) || (q.type !== "mcq" && !it.input.trim())) ? " and say how sure you are" : "Say how sure you are") : ""}.</span>` : ""}</div>`;
    }
    const fb = answered && !quiz ? feedbackHTML(q, it) : answered && quiz ? `<div class="fb"><div class="verdict">${ico("check")} Answer saved</div><p class="small muted">Feedback and solutions appear at the end of the quiz.</p><div class="actions"><button class="btn primary" data-act="next">Next question ${ico("arrow")}</button></div></div>` : "";
    return `<div class="qwrap">
      <div class="card raised qcard" id="qcard">
        ${qMeta(q, s.mode)}
        <div class="qstem" id="qstem">${q.stem}</div>
        ${body}${conf}${hints}${actions}
        <div aria-live="polite">${fb}</div>
      </div>
      ${sidePanel()}
    </div>`;
  }
  function feedbackHTML(q, it) {
    const r = it.result || {};
    const mis = !r.ok && it.conf === "sure", lucky = r.ok && it.conf === "unsure";
    const cls = r.gaveUp ? "bad" : r.ok ? "ok" : mis ? "mis" : "bad";
    let verdict = r.gaveUp ? `${ico("bulb")} Worked solution` : r.ok ? `${ico("check")} Correct${lucky ? " — but you weren't sure, so it's worth a second look" : ""}` : mis ? `${ico("alert")} Misconception alert: you were sure, but this is not right` : `${ico("x")} Not quite`;
    let compare = "";
    if (q.type === "numeric" && !r.gaveUp) compare = `<div class="compare"><div>Your answer <b>${fmt(r.val)}</b></div><div>Correct <b>${fmt(q.answer)} ${esc(q.unit === "—" ? "" : q.unit)}</b></div><div>Accepted ±<b>${fmt(r.tol, 2)}</b></div></div>${r.note ? `<p><b>${esc(r.note)}</b></p>` : ""}`;
    if (q.type === "mcq" && !r.ok && !r.gaveUp) { const sel = q.options.find((o) => o.id === it.sel); compare = sel ? `<p><b>Why your choice is wrong:</b> ${sel.why}</p>` : ""; }
    const full = S.settings.depth === "full" || !r.ok;
    const steps = q.type === "numeric" || (q.steps && q.steps.length) ? `<div><span class="eyebrow">Key steps</span><ol class="steps-list">${(q.steps || []).map((s) => `<li>${s}</li>`).join("")}</ol></div>` : "";
    const final = q.type === "numeric" ? `<div><span class="final">${esc(q.final)}</span></div>` : "";
    const mistakes = q.mistakes && q.mistakes.length && !r.ok ? `<p class="small"><b>Common slips:</b> ${q.mistakes.map(esc).join("; ")}.</p>` : "";
    const note = r.clinicMsg ? `<p class="small"><b>${esc(r.clinicMsg)}</b></p>` : !r.ok ? `<p class="small muted">${ico("flag")} Added to your Mistake Clinic — it will come back${S.session && S.session.mode === "guided" ? " later in this session and" : ""} until you get it right twice in a row.</p>` : "";
    return `<div class="fb ${cls}"><div class="verdict">${verdict}</div>${compare}
        ${full ? steps + final : final}
        <p>${q.explain}</p>${mistakes}
        <div class="row">${srcLink(q.source)}<span class="small muted">${esc(srcText(q.source))}</span></div>
        <div class="verif">${ico("shield")}<span>${esc(verifText(q))}</span></div>
        ${note}
        <div class="actions"><button class="btn primary" data-act="next" id="btn-next">${S.session.idx + 1 < S.session.items.length ? "Next question" : "Finish session"} ${ico("arrow")}</button>
          <button class="btn" data-act="retry">${ico("redo")} Try this question again</button>
          ${T.voiceOK() ? `<button class="btn ghost" data-act="speakfb">${ico("speak")} Read explanation</button>` : ""}</div>
      </div>`;
  }
  function sidePanel() {
    const s = S.session, m = MODES[s.mode];
    const dots = s.items.map((it, i) => {
      let c = i === s.idx ? "cur" : "";
      if (it.phase === "feedback" && it.result) c = s.mode === "quiz" ? "done" : it.result.ok ? "ok" : it.conf === "sure" ? "mis" : "bad";
      return `<i class="${c}" title="Question ${i + 1}"></i>`;
    }).join("");
    const answered = s.items.filter((x) => x.result).length, correct = s.items.filter((x) => x.result && x.result.ok).length;
    return `<aside class="side-panel">
      <div class="card stack"><span class="eyebrow">${esc(m.name)}</span>
        ${s.mode === "quiz" ? `<div class="row" style="justify-content:space-between"><span class="small muted">${ico("clock")} Time left</span><span class="timer" id="timer">--:--</span></div>` : ""}
        <div><b class="mono">${s.idx + 1}</b> <span class="muted">of ${s.items.length}</span></div>
        <div class="prog-dots">${dots}</div>
        ${s.mode !== "quiz" ? `<p class="small muted">${correct} correct of ${answered} answered</p>` : `<p class="small muted">${answered} answered</p>`}
        <div class="actions"><button class="btn sm" data-act="finish">End session</button></div>
      </div>
      ${s.mode === "guided" ? `<div class="card stack small"><b>How Try → Hint → Fix works</b><span class="muted"><b>Try:</b> answer and say how sure you are. <b>Hint:</b> 3 levels — idea, equation, first step. <b>Fix:</b> wrong answers return after 3 questions and go to the Mistake Clinic.</span></div>` : ""}
    </aside>`;
  }
  function summaryView() {
    const s = S.session, items = s.items.filter((x) => x.result);
    const ok = items.filter((x) => x.result.ok).length, mis = items.filter((x) => !x.result.ok && x.conf === "sure").length;
    const mins = Math.max(1, Math.round((Date.now() - s.started) / 60000));
    const per = {};
    items.forEach((x) => { const t = QID[x.q].topic; per[t] = per[t] || { n: 0, ok: 0 }; per[t].n++; if (x.result.ok) per[t].ok++; });
    const rows = items.map((x, i) => {
      const q = QID[x.q];
      return `<details class="card qrow"><summary><span class="qid">${q.id}</span><span class="qs">${q.stem.replace(/<[^>]+>/g, "")}</span>
          <span class="chip ${x.result.ok ? "covered" : x.conf === "sure" ? "ai" : ""}" style="${x.result.ok ? "" : x.conf === "sure" ? "" : "color:var(--bad)"}">${x.result.ok ? "Correct" : x.result.gaveUp ? "Solution viewed" : x.conf === "sure" ? "Misconception" : "Wrong"}</span></summary>
        <div class="qbody">${feedbackStatic(q, x)}</div></details>`;
    }).join("");
    const rec = recommend();
    return `<div class="page-head"><span class="eyebrow">${esc(MODES[s.mode].name)} · finished</span><h1>${ok} / ${items.length} correct</h1>
        <p>${mins} min · ${mis ? `${mis} misconception${mis > 1 ? "s" : ""} flagged (you were sure but wrong) · ` : ""}${Object.keys(S.clinic).length} question(s) now in your Mistake Clinic.</p></div>
      <div class="grid g4" style="margin-bottom:18px">
        ${Object.entries(per).map(([t, v]) => `<div class="card tile"><span>${esc(topicName(t))}</span><b>${v.ok}/${v.n}</b><div class="level ${v.ok / v.n >= .75 ? "hi" : v.ok / v.n >= .5 ? "mid" : "lo"}"><i style="width:${Math.max(4, (100 * v.ok) / v.n)}%"></i></div></div>`).join("")}
      </div>
      ${rec ? `<div class="card raised rec" style="margin-bottom:18px"><span class="eyebrow">${ico("target")} Recommended next</span><h2>${esc(topicName(rec.topic.id))}</h2><ul>${rec.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        <div class="actions"><button class="btn primary" data-act="quick" data-topic="${rec.topic.id}" data-mode="guided">${ico("play")} Practise it</button>${Object.keys(S.clinic).length ? `<button class="btn" data-act="quick" data-mode="clinic">Open Mistake Clinic</button>` : ""}<a class="btn" href="#progress">See dashboard</a><button class="btn" data-act="newsession">New session</button></div></div>` : ""}
      <div class="section-head"><h2>Review your answers</h2></div><div class="stack">${rows || '<div class="card empty">No answers were submitted in this session.</div>'}</div>`;
  }
  function feedbackStatic(q, x) {
    const r = x.result;
    const yours = q.type === "mcq" ? (q.options.find((o) => o.id === x.sel) || {}).text || "—" : r.gaveUp ? "—" : fmt(r.val);
    const corr = q.type === "mcq" ? q.options.find((o) => o.correct).text : `${fmt(q.answer)} ${q.unit === "—" ? "" : esc(q.unit)}`;
    return `<div class="compare"><div>Your answer: <b>${yours}</b></div><div>Correct: <b>${corr}</b></div><div>Confidence: <b>${x.conf || "—"}</b></div></div>
      ${q.steps && q.steps.length ? `<ol class="steps-list">${q.steps.map((s) => `<li>${s}</li>`).join("")}</ol>` : ""}<p>${q.explain}</p>
      <div class="row">${srcLink(q.source)}<span class="small muted">${esc(srcText(q.source))}</span></div>`;
  }
  T.feedbackStatic = feedbackStatic;

  VIEWS.practice = function () {
    const s = S.session;
    if (!s) return setupView();
    if (s.done) return summaryView();
    return questionView();
  };
  VIEWS.practice.after = function (main) {
    const s = S.session;
    if (s && !s.done && s.mode === "quiz") {
      const tick = () => {
        const el = $("#timer"); const left = Math.max(0, s.endsAt - Date.now());
        if (el) { const m = Math.floor(left / 60000), sec = Math.floor((left % 60000) / 1000); el.textContent = `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`; el.classList.toggle("low", left < 60000); }
        if (left <= 0) { T.setTicker(null); s.done = true; save(); toast("Time's up — here are your results."); render(); }
      };
      tick(); T.setTicker(tick, 1000);
    }
    const inp = $("#ans", main);
    if (inp) {
      inp.addEventListener("input", () => {
        curItem().input = inp.value;
        const it = curItem(), ok = inp.value.trim() !== "" && (!S.settings.confidence || it.conf);
        const b = $('[data-act="submit"]', main); if (b) b.disabled = !ok;
      });
      if (!("ontouchstart" in window)) inp.focus();
    }
    const nx = $("#btn-next", main); if (nx && !inp) nx.focus({ preventScroll: true });
  };

  function submit() {
    const s = S.session, it = curItem(), q = QID[it.q];
    if (it.phase !== "answer") return;
    let ok, res;
    if (q.type === "mcq") { if (!it.sel) return; ok = !!q.options.find((o) => o.id === it.sel && o.correct); res = { ok }; }
    else {
      const x = parseNum(it.input);
      if (!isFinite(x)) { toast("Enter a number, e.g. 2.08, 0.000071 or 7.12e-5."); return; }
      res = checkNum(q, x); ok = res.ok;
    }
    if (S.settings.confidence && !it.conf) { toast("Choose “I'm sure” or “Not sure” first."); return; }
    res.clinicMsg = recordAttempt(q, ok, { conf: it.conf, hints: it.hints, mode: s.mode, ans: it.sel || it.input });
    it.result = res; it.phase = "feedback";
    // FIX step: in guided mode a wrong question returns 3 questions later (max once)
    if (!ok && s.mode === "guided" && !it.requeued) {
      const pos = Math.min(s.idx + 4, s.items.length);
      s.items.splice(pos, 0, { q: q.id, phase: "answer", hints: 0, conf: null, sel: null, input: "", requeued: true });
    }
    save();
    if (s.mode === "quiz") next(); else render();
  }
  function reveal() {
    const s = S.session, it = curItem(), q = QID[it.q];
    const msg = recordAttempt(q, false, { conf: it.conf, hints: 3, mode: s.mode, gaveUp: true });
    it.result = { ok: false, gaveUp: true, clinicMsg: msg }; it.phase = "feedback";
    if (s.mode === "guided" && !it.requeued) s.items.splice(Math.min(s.idx + 4, s.items.length), 0, { q: q.id, phase: "answer", hints: 0, conf: null, sel: null, input: "", requeued: true });
    save(); render();
  }
  function next() {
    const s = S.session;
    if (s.idx + 1 >= s.items.length) { s.done = true; save(); render(); window.scrollTo(0, 0); return; }
    s.idx++; save(); render(); window.scrollTo(0, 0);
  }
  function retry() {
    const it = curItem();
    Object.assign(it, { phase: "answer", hints: 0, conf: null, sel: null, input: "", result: null });
    save(); render();
  }

  /* ------------------------------------------------------------------ events */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const act = b.dataset.act;
    const s = S.session;
    switch (act) {
      case "quick":
        e.preventDefault();
        if (S.session && !S.session.done && S.session.items.some((x) => x.result)) {
          confirmBox("Leave the current session?", "Your answers so far are already saved in your progress.", "Start new session", () => { S.session = null; T.setupFor(b.dataset.topic, b.dataset.mode); startSession(); location.hash = "practice"; });
          return;
        }
        S.session = null; T.setupFor(b.dataset.topic, b.dataset.mode); startSession(); if (location.hash !== "#practice") location.hash = "practice"; else render();
        return;
      case "openlec": e.preventDefault(); openLec = b.dataset.lec; T.go("library"); return;
      case "cyclestatus": {
        e.preventDefault(); e.stopPropagation();
        const order = ["covered", "current", "upcoming"], cur = statusOf(b.dataset.lec);
        S.status[b.dataset.lec] = order[(order.indexOf(cur) + 1) % 3]; save(); openLec = null; render();
        toast(`${b.dataset.lec} marked as “${STATUS_LABEL[S.status[b.dataset.lec]]}”.`); return;
      }
      case "setmode": setup.mode = b.dataset.mode; render(); return;
      case "toggletopic": { const t = b.dataset.topic, i = setup.topics.indexOf(t); if (i >= 0) setup.topics.splice(i, 1); else setup.topics.push(t); render(); return; }
      case "topicset": setup.topics = b.dataset.set === "all" ? TOPICS.map((t) => t.id) : b.dataset.set === "none" ? [] : coveredTopics(); render(); return;
      case "setopt": setup[b.dataset.key] = b.dataset.key === "count" ? +b.dataset.val : b.dataset.val; render(); return;
      case "start": startSession(); return;
      case "sel": if (curItem().phase === "answer") { curItem().sel = b.dataset.opt; save(); render(); } return;
      case "conf": curItem().conf = b.dataset.v; save(); { const inp = $("#ans"); if (inp) curItem().input = inp.value; } render(); return;
      case "hint": { const it = curItem(); const inp = $("#ans"); if (inp) it.input = inp.value; it.hints = Math.min(3, it.hints + 1); save(); render(); return; }
      case "reveal": reveal(); return;
      case "submit": { const inp = $("#ans"); if (inp) curItem().input = inp.value; submit(); return; }
      case "next": next(); return;
      case "retry": retry(); return;
      case "finish": confirmBox("End this session?", "Answers you submitted are saved. Unanswered questions are skipped.", "End session", () => { S.session.done = true; save(); render(); }); return;
      case "newsession": S.session = null; save(); render(); return;
      case "speakq": speak(QID[curItem().q].stem + (QID[curItem().q].options ? ". Options: " + QID[curItem().q].options.map((o, i) => `${i + 1}: ${o.text}`).join(". ") : "")); return;
      case "speakfb": { const q = QID[curItem().q]; speak((curItem().result.ok ? "Correct. " : "Not quite. ") + (q.final ? q.final + ". " : "") + q.explain); return; }
      case "gotool": e.preventDefault(); T.toolTab = b.dataset.tab; T.go("tools"); return;
    }
    if (T.onAction) T.onAction(act, b, e);
  });
  document.addEventListener("keydown", (e) => {
    if (route() !== "practice" || !S.session || S.session.done) return;
    if (e.target.closest && e.target.closest("textarea, select")) return;
    const it = curItem(); if (!it) return;
    const q = QID[it.q], inInput = e.target.id === "ans";
    if (e.key === "Enter") {
      if (it.phase === "answer") { const inp = $("#ans"); if (inp) it.input = inp.value; const b = $('[data-act="submit"]'); if (b && !b.disabled) { e.preventDefault(); submit(); } }
      else if (!inInput) { e.preventDefault(); next(); }
      return;
    }
    if (inInput || e.ctrlKey || e.metaKey || e.altKey) return;
    if (it.phase === "answer") {
      if (q.type === "mcq" && /^[1-6]$/.test(e.key) && q.options[+e.key - 1]) { it.sel = q.options[+e.key - 1].id; save(); render(); }
      else if (e.key.toLowerCase() === "s" && S.settings.confidence) { it.conf = "sure"; render(); }
      else if (e.key.toLowerCase() === "u" && S.settings.confidence) { it.conf = "unsure"; render(); }
      else if (e.key.toLowerCase() === "h" && S.session.mode !== "quiz" && S.settings.hints) { if (it.hints < 3) { it.hints++; save(); render(); } }
    } else if (e.key.toLowerCase() === "n") next();
  });
  window.addEventListener("hashchange", render);
  if (window.matchMedia) try { window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {}); } catch (e) {}

  T.boot = function () { applyTheme(); render(); };
})();
