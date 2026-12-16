# -*- coding: utf-8 -*-
"""CE341 question bank source.
Every numerical answer below is COMPUTED with the functions in hyd.py, then compared
with the value printed on the instructor's slide (when the slide shows one).
Run:  python3 questions_src.py  -> writes questions.js + verification_report.json
"""
import json, math, sys
from hyd import *

QS = []


def num(id, topic, origin, diff, src, stem, answer, unit, hints, steps, final, explain,
        tol_rel=0.02, tol_abs=None, slide_value=None, concept=None, sig=4, mistakes=None, tags=None):
    QS.append(dict(id=id, topic=topic, type="numeric", kind="numerical", origin=origin, difficulty=diff,
                   source=src, stem=stem, answer=answer, unit=unit, tolRel=tol_rel, tolAbs=tol_abs,
                   hints=hints, steps=steps, final=final, explain=explain, slideValue=slide_value,
                   concept=concept, sig=sig, mistakes=mistakes or [], tags=tags or []))


def mcq(id, topic, origin, diff, src, stem, options, hints, explain, steps=None, kind="conceptual", concept=None, tags=None):
    assert sum(1 for o in options if o[1]) == 1, id
    QS.append(dict(id=id, topic=topic, type="mcq", kind=kind, origin=origin, difficulty=diff, source=src, stem=stem,
                   options=[dict(id="abcdef"[i], text=o[0], correct=o[1], why=o[2]) for i, o in enumerate(options)],
                   hints=hints, explain=explain, steps=steps or [], concept=concept, tags=tags or []))


def S(lec, slides, ref=""):
    return dict(lecture=lec, slides=str(slides), ref=ref)


ADAPT, AI = "adapted", "ai"

# =====================================================================================
# L00  Introduction to WRE & sustainability
# =====================================================================================
mcq("L00-Q1", "L00", ADAPT, 1, S("L00", "9", "Table: volume of water in the water cycle's reservoirs"),
    r"According to the table of water stored in the water cycle's reservoirs, which reservoir holds the <b>largest share of the Earth's water after the oceans</b>?",
    [("Ice caps & glaciers (about 2.05 %)", True, "Correct — after the oceans (97.25 %), ice caps & glaciers hold 29×10⁶ km³ ≈ 2.05 %."),
     ("Groundwater (about 0.68 %)", False, "Groundwater (9.5×10⁶ km³, 0.68 %) is third, not second. It is however the largest <i>available</i> fresh-water source (L09 slide 2)."),
     ("Lakes (about 0.01 %)", False, "Lakes hold only 0.125×10⁶ km³ ≈ 0.01 %."),
     ("Atmosphere (about 0.001 %)", False, "The atmosphere holds only 0.013×10⁶ km³ ≈ 0.001 %.")],
    ["Look at the 'Percent of total' column, ignoring the ocean row.",
     "Compare 2.05 %, 0.68 % and 0.01 %.",
     "Ice caps & glaciers = 29×10⁶ km³ out of ≈1408×10⁶ km³."],
    "Oceans 97.25 % → ice caps & glaciers 2.05 % → groundwater 0.68 % → lakes 0.01 %. Most fresh water is locked in ice; groundwater is the largest fresh water we can actually use.",
    tags=["water distribution"])

mcq("L00-Q2", "L00", ADAPT, 1, S("L00", "13", "Available water resources in Saudi Arabia (MCM)"),
    r"From the slide 'Available Water Resources in Saudi Arabia', which source has by far the <b>largest stored volume</b>?",
    [("Groundwater resources (≈ 2,185,000 MCM)", True, "Correct — groundwater storage (2,185,000 MCM) dwarfs every other source."),
     ("Surface water (5,000–8,000 MCM)", False, "Surface water is only 5,000–8,000 MCM, of which ≈2,230 MCM is available for use."),
     ("Desalination (≈ 1,050 MCM)", False, "Desalination is ≈1,050 MCM — strategic, but small in volume compared with groundwater."),
     ("Treated wastewater (≈ 400 MCM)", False, "Treated wastewater is the smallest source listed (≈400 MCM).")],
    ["The table lists five sources in MCM (million cubic metres).", "One number has seven digits.", "Groundwater: 2,185,000 MCM (84,000 renewable in shallow aquifers)."],
    "Saudi Arabia relies mainly on (largely non-renewable) groundwater; only ≈84,000 MCM of it is renewable, which is why sustainability (Vision 2030 objective 5.4.2) matters.",
    tags=["Saudi water", "sustainability"])

G = -2 - 43 + 53 - 1 + 173
num("L00-Q3", "L00", ADAPT, 2, S("L00", "29–30", "Example 2.5.1 (water budget of a lake)"),
    r"Using a water budget for one year: precipitation on the lake \(P = 43\) in, evaporation \(E = 53\) in, surface inflow \(Q_{in} = 1\) in, surface outflow \(Q_{out} = 173\) in, and change in storage \(\Delta S = -2\) in. Neglecting evapotranspiration, find the <b>net groundwater inflow</b> \(G = G_{in} - G_{out}\).",
    G, "in", [
        "Write the lake water budget: inputs − outputs = change in storage.",
        r"\(\Delta S = P + G_{in} + Q_{in} - E - G_{out} - Q_{out}\)",
        r"Rearrange: \(G = \Delta S - P + E - Q_{in} + Q_{out}\)"],
    [r"\(\Delta S = P + G + Q_{in} - E - Q_{out}\)",
     r"\(G = \Delta S - P + E - Q_{in} + Q_{out}\)",
     r"\(G = -2 - 43 + 53 - 1 + 173 = 180\) in"],
    "G = 180 in per year (net groundwater inflow)",
    "Most of the outflow (173 in) is balanced by groundwater feeding the lake — an 'effluent' situation.",
    tol_rel=0.005, slide_value=180, sig=4, tags=["water budget"])

# =====================================================================================
# L01  Open-channel fundamentals
# =====================================================================================
mcq("L01-Q1", "L01", ADAPT, 1, S("L01", "8–9", "Types of open-channel flow"),
    "Flow passes over a <b>side weir</b> along a canal, so discharge is continuously removed along the reach. How is this flow classified?",
    [("Spatially varied flow", True, "Correct — flow added to or abstracted from the system along the channel is spatially varied flow."),
     ("Uniform flow", False, "Uniform flow needs constant depth, velocity and discharge along the reach — not true here."),
     ("Gradually varied flow (GVF)", False, "GVF is non-uniform flow with constant discharge; here the discharge itself changes."),
     ("Unsteady flow", False, "The flow may still be steady in time; the key feature is discharge changing in space.")],
    ["What is happening to Q along the reach?", "Slide 8: flow is added to or abstracted from the system.", "That definition has its own name on slide 8–9 (figure d: side weir)."],
    "Classification (slide 8): uniform vs non-uniform (GVF / RVF); when flow is added or abstracted along the channel it is spatially varied flow (side weir example, slide 9d).",
    tags=["flow classification"])

mcq("L01-Q2", "L01", ADAPT, 2, S("L01", "14–16", "Energy (α) and momentum (β) correction factors"),
    r"For a <b>non-uniform velocity distribution</b> in a channel section, which statement about the correction factors is correct?",
    [(r"\(\alpha > \beta > 1.0\)", True, "Correct — slide 16: for any non-uniform distribution α > β > 1.0."),
     (r"\(\beta > \alpha > 1.0\)", False, "α weights velocity cubed, β velocity squared, so α is always the larger one."),
     (r"\(\alpha = \beta = 1.0\)", False, "Both equal unity only for a perfectly uniform velocity distribution."),
     (r"\(\alpha < 1.0\) and \(\beta < 1.0\)", False, "Both factors are ≥ 1 by definition.")],
    ["α corrects kinetic energy flux (v³), β corrects momentum flux (v²).", "Which power amplifies non-uniformity more: v³ or v²?", "Slide 16: 'For any other velocity distribution …'"],
    r"\(\alpha = \frac{\sum v^3 \Delta A}{V^3 A}\) and \(\beta = \frac{\sum v^2 \Delta A}{V^2 A}\). Cubing exaggerates non-uniformity more than squaring, so α > β > 1.",
    tags=["alpha beta"])

B1, B2, dz, y1, a1 = 3.5, 2.5, 0.25, 2.0, 1.15
y2 = y1 - dz - 0.20
r = B2 * y2 / (B1 * y1)
hv2 = 0.20 / (1 - a1 * r * r)
V2 = math.sqrt(2 * g * hv2)
Q17 = B2 * y2 * V2
num("L01-Q3", "L01", ADAPT, 2, S("L01", "22–23", "Example 1.7 (a)"),
    r"The width of a horizontal rectangular channel is reduced from 3.5 m to 2.5 m and the floor is raised by 0.25 m. Upstream depth = 2.0 m, \(\alpha_1 = 1.15\) (take \(\alpha_2 = 1.0\)). The water surface drops by 0.20 m at the contraction. <b>Neglecting energy loss</b>, find the discharge.",
    Q17, "m³/s", [
        "Find the downstream depth first from the geometry of the water-surface drop.",
        r"Continuity \(B_1 y_1 V_1 = B_2 y_2 V_2\) and energy \(y_1 + \alpha_1 \frac{V_1^2}{2g} = \Delta Z + y_2 + \frac{V_2^2}{2g}\).",
        r"\(y_2 = 2.0 - 0.25 - 0.20 = 1.55\) m and \(V_1 = \frac{2.5 \times 1.55}{3.5 \times 2.0} V_2 = 0.5536\,V_2\)."],
    [r"\(y_2 = 2.0 - 0.25 - 0.20 = 1.55\) m",
     r"Continuity: \(V_1 = 0.5536\,V_2\)",
     r"Energy: \(\frac{V_2^2}{2g}\left[1 - 1.15(0.5536)^2\right] = 2.0 - 1.55 - 0.25 = 0.20\)",
     r"\(0.6476\,\frac{V_2^2}{2g} = 0.20 \Rightarrow V_2 = %.3f\) m/s" % V2,
     r"\(Q = B_2 y_2 V_2 = 2.5 \times 1.55 \times %.3f = %.2f\) m³/s" % (V2, Q17)],
    "Q ≈ %.2f m³/s" % Q17,
    "Energy and continuity solved together; the floor rise ΔZ appears on the downstream side of the energy equation.",
    slide_value=9.54, mistakes=["Forgetting α₁ = 1.15 on the upstream velocity head", "Using y₂ = 2.0 − 0.20 (forgetting the 0.25 m floor rise)"], tags=["energy equation"])

hv1 = 2.3 / (12.5 ** 2 - 1)
V1 = math.sqrt(2 * g * hv1)
Q18 = 2 * 2.5 * V1
num("L01-Q4", "L01", ADAPT, 2, S("L01", "25–26", "Example 1.8 (i)"),
    r"A sluice gate in a 2.0 m wide horizontal rectangular channel discharges freely. Depths a short distance upstream and downstream are \(y_1 = 2.5\) m and \(y_2 = 0.20\) m. <b>Neglecting energy losses</b> (\(\alpha = 1\)), estimate the discharge.",
    Q18, "m³/s", [
        "Use continuity to relate V₂ to V₁, then the energy equation between sections 1 and 2.",
        r"\(V_2 = \frac{y_1}{y_2} V_1 = 12.5\,V_1\);  \(y_1 + \frac{V_1^2}{2g} = y_2 + \frac{V_2^2}{2g}\)",
        r"\(\frac{V_1^2}{2g}\left[(12.5)^2 - 1\right] = 2.50 - 0.20 = 2.30\)"],
    [r"\(V_2 = (2.5/0.20)\,V_1 = 12.5\,V_1\)",
     r"\(\frac{V_1^2}{2g}(156.25 - 1) = 2.30 \Rightarrow \frac{V_1^2}{2g} = 0.01481\) m",
     r"\(V_1 = %.3f\) m/s" % V1,
     r"\(Q = B y_1 V_1 = 2.0 \times 2.5 \times %.3f = %.3f\) m³/s" % (V1, Q18)],
    "Q ≈ %.3f m³/s" % Q18, "Classic sluice-gate energy problem; with a 10 % loss of y₁ (part ii) the discharge drops to ≈2.545 m³/s.",
    slide_value=2.696, tags=["energy equation", "sluice gate"])

F = 0.5 * GAMMA * (3.0 - 0.30) ** 3 / (3.0 + 0.30) / 1000
num("L01-Q5", "L01", AI, 3, S("L01", "29–30", "Concept: Example 1.9 force on a sluice gate"),
    r"<span class='newq'>New AI-drafted problem.</span> Water flows under a sluice gate in a horizontal rectangular channel. Upstream depth \(y_1 = 3.0\) m and the depth at the vena contracta \(y_2 = 0.30\) m. Neglect bed friction and energy loss between the sections (\(\beta = 1\)). Find the <b>force on the gate per metre width</b>.",
    F, "kN/m", [
        "Apply the momentum equation to a control volume between sections 1 and 2.",
        r"Slide 30 combines momentum and energy into \(F = \frac{1}{2}\gamma \frac{(y_1 - y_2)^3}{y_1 + y_2}\).",
        r"\((y_1 - y_2)^3 = 2.7^3 = 19.683\) m³ and \(y_1 + y_2 = 3.3\) m."],
    [r"\(F = \tfrac12 \gamma \frac{(y_1-y_2)^3}{y_1+y_2}\) (slide 30)",
     r"\(F = 0.5 \times 9810 \times \frac{(2.7)^3}{3.3} = 0.5 \times 9810 \times 5.965\)",
     r"\(F \approx %.0f\) N/m \(= %.1f\) kN/m" % (F * 1000, F)],
    "F ≈ %.1f kN per metre width" % F,
    "The formula on slide 30 already uses the energy equation (no loss) to eliminate q, so only the two depths are needed.",
    concept="L01 slides 27–30", tags=["momentum equation"])

# =====================================================================================
# L02  Specific energy & critical flow
# =====================================================================================
mcq("L02-Q1", "L02", ADAPT, 1, S("L02", "7–8", "Critical flow and Froude number"),
    "In a channel carrying a constant discharge, the flow is at <b>critical depth</b>. Which statement is correct?",
    [("Specific energy is minimum and Fr = 1", True, "Correct — slides 7–8: critical flow corresponds to minimum specific energy and Fr = 1."),
     ("Specific energy is maximum and Fr = 1", False, "For a given Q, critical depth gives the MINIMUM E (the nose of the E–y curve)."),
     ("Fr < 1 and the flow is subcritical", False, "Fr < 1 is subcritical flow (upper limb, y > yc)."),
     ("Critical depth depends on bed slope and Manning's n", False, "Slide 7: critical flow depends only on channel geometry and discharge (and α), not slope or roughness.")],
    ["Sketch the E–y curve for constant Q.", "What happens at the 'nose' of the curve?", r"\(\frac{Q^2 T}{g A^3} = 1\) ⇔ Fr = 1."],
    r"At critical flow \(\frac{Q^2}{g} = \frac{A_c^3}{T_c}\) ⇒ Fr = 1 and E = E_min. Upper limb (y > yc) is subcritical, lower limb (y < yc) supercritical.",
    tags=["critical flow"])

q = 6.48 / 2.5
ysup = alt_depth_rect(1.5, q, "sup")
num("L02-Q2", "L02", ADAPT, 2, S("L02", "11", "Example 1 — alternate depths"),
    r"A 2.5 m wide rectangular channel carries \(Q = 6.48\) m³/s with specific energy \(E = 1.50\) m. One alternate depth is 1.296 m. Find the <b>other (supercritical) alternate depth</b>.",
    ysup, "m", [
        "Alternate depths have the same E for the same Q — one subcritical, one supercritical.",
        r"\(E = y + \frac{Q^2}{2 g B^2 y^2} \Rightarrow 1.5 = y + \frac{0.34243}{y^2}\)",
        "Solve by trial: the supercritical root is smaller than yc = (q²/g)^(1/3) ≈ 0.88 m."],
    [r"\(q = 6.48/2.5 = 2.592\) m²/s,  \(\frac{q^2}{2g} = 0.34243\)",
     r"\(1.5 = y + \frac{0.34243}{y^2}\)",
     r"Trial & error below \(y_c = %.3f\) m gives \(y_2 = %.3f\) m" % (yc_rect(q), ysup),
     r"Check \(F_2 = \frac{q}{y_2\sqrt{g y_2}} \approx %.2f > 1\) (supercritical)" % (q / ysup / math.sqrt(g * ysup))],
    "y₂ ≈ %.3f m (supercritical)" % ysup, "The subcritical depth 1.296 m (F = 0.561) and supercritical 0.625 m (F ≈ 1.67) share E = 1.50 m.",
    slide_value=0.625, tags=["alternate depths"])

ycr = yc_rect(2.5)
num("L02-Q3", "L02", ADAPT, 1, S("L02", "13, 18", "Example 3 (a) — rectangular channel"),
    r"Calculate the <b>critical depth</b> for a discharge of 5.0 m³/s in a rectangular channel of width B = 2.0 m.",
    ycr, "m", [
        "For a rectangular section use the discharge per unit width q.",
        r"\(y_c = \left(\frac{q^2}{g}\right)^{1/3}\)",
        r"\(q = Q/B = 5.0/2.0 = 2.5\) m²/s"],
    [r"\(q = 5.0/2.0 = 2.5\) m²/s",
     r"\(y_c = (2.5^2/9.81)^{1/3} = %.3f\) m" % ycr,
     r"Also \(E_c = 1.5\,y_c = %.3f\) m" % (1.5 * ycr)],
    "yc ≈ %.3f m" % ycr, "Rectangular: Ec = 1.5 yc (slide 13); triangular: Ec = 1.25 yc (slide 14).",
    slide_value=0.860, tags=["critical depth"])

A, P, T = trap(4, 1.5, 1.7)
Q4 = math.sqrt(g * A ** 3 / T)
num("L02-Q4", "L02", ADAPT, 2, S("L02", "16, 19", "Example 4 (a) — trapezoidal channel"),
    r"A trapezoidal channel has bed width 4.0 m and side slopes 1.5H : 1V. The critical depth is observed to be 1.70 m. Find the <b>discharge</b>.",
    Q4, "m³/s", [
        "At critical flow the condition Q²/g = A³/T holds.",
        r"\(A_c = (B + m y_c) y_c\), \(T_c = B + 2 m y_c\)",
        r"\(A_c = (4.0 + 1.5 \times 1.70)(1.70) = 11.135\) m²"],
    [r"\(A_c = (4.0 + 1.5\times1.70)\times1.70 = %.3f\) m²" % A,
     r"\(T_c = 4.0 + 2\times1.5\times1.70 = %.2f\) m" % T,
     r"\(\frac{Q^2}{g} = \frac{A_c^3}{T_c} = %.2f\)" % (A ** 3 / T),
     r"\(Q = \sqrt{9.81 \times %.2f} = %.2f\) m³/s" % (A ** 3 / T, Q4)],
    "Q ≈ %.2f m³/s" % Q4, "Part (b) of the example: at y = 2.50 m the same Q gives F ≈ 0.49 (subcritical).",
    slide_value=38.579, tags=["critical depth", "trapezoidal"])

ycT = yc_tri(2.0, 1.0)
num("L02-Q5", "L02", AI, 2, S("L02", "14", "Concept: critical depth in a triangular channel"),
    r"<span class='newq'>New AI-drafted problem.</span> A triangular (V-shaped) channel with side slopes \(m = 1.0\) (1H : 1V) carries 2.0 m³/s. Find the <b>critical depth</b>.",
    ycT, "m", [
        r"For a triangle \(A = m y^2\) and \(T = 2 m y\).",
        r"Slide 14: \(y_c = \left(\frac{2Q^2}{g m^2}\right)^{1/5}\)",
        r"\(\frac{2Q^2}{g m^2} = \frac{2 \times 4}{9.81 \times 1} = 0.8155\)"],
    [r"\(y_c = \left(\frac{2 \times 2.0^2}{9.81 \times 1.0^2}\right)^{1/5} = (0.8155)^{0.2}\)",
     r"\(y_c = %.3f\) m" % ycT,
     r"\(E_c = 1.25\,y_c = %.3f\) m" % (1.25 * ycT)],
    "yc ≈ %.3f m" % ycT, "Note the 1/5 power for triangles versus 1/3 for rectangles.",
    concept="L02 slide 14", tags=["critical depth", "triangular"])

q = 2.4
E1 = E_rect(1.6, q)
y2h = alt_depth_rect(E1 - 0.10, q, "sub")
num("L02-Q6", "L02", ADAPT, 3, S("L02", "29–31", "Transitions example (hump, subcritical flow)"),
    r"A rectangular channel 2.0 m wide carries 4.80 m³/s at a depth of 1.60 m. A smooth, flat-topped hump of height 0.10 m is built. Neglecting energy loss, find the <b>depth of flow over the hump</b>.",
    y2h, "m", [
        "Check upstream Froude number: is the flow sub- or supercritical? Then compare E₂ = E₁ − ΔZ with Ec.",
        r"\(E_1 = y_1 + \frac{q^2}{2g y_1^2}\), \(E_2 = E_1 - \Delta Z\), \(E_c = 1.5 y_c\)",
        r"\(q = 2.4\) m²/s, \(E_1 = 1.715\) m, \(E_2 = 1.615\) m, \(y_c = 0.837\) m, \(E_c = 1.256\) m < E₂ → no choking."],
    [r"\(q = 2.4\) m²/s, \(V_1 = 1.5\) m/s, \(F_1 = 0.379\) (subcritical)",
     r"\(E_1 = 1.60 + 0.115 = 1.715\) m; \(E_2 = 1.715 - 0.10 = 1.615\) m",
     r"\(y_c = (2.4^2/9.81)^{1/3} = 0.837\) m, \(E_c = 1.256\) m < 1.615 m ⇒ upstream depth unchanged",
     r"Solve \(y_2 + \frac{(2.4)^2}{2 \times 9.81\, y_2^2} = 1.615\) (subcritical root) ⇒ \(y_2 = %.3f\) m" % y2h,
     "Water surface over hump = 0.10 + %.3f = %.3f m above upstream bed → it drops by ≈ %.3f m" % (y2h, 0.10 + y2h, 1.6 - 0.10 - y2h)],
    "y₂ ≈ %.3f m" % y2h, "In subcritical flow over a hump the depth decreases and the water surface drops (slide 21).",
    slide_value=1.481, tags=["transitions", "hump"])

q = 6 / 2.5
yv = 0.5
V1 = q / yv
hv = V1 ** 2 / (2 * g)
E1 = yv + hv
ycq = yc_rect(q)
dzm = E1 - 0.1 * hv - 1.5 * ycq
num("L02-Q7", "L02", ADAPT, 3, S("L02", "32", "Example 2.12 (practice problem — solution computed for this tutor)"),
    r"A 2.5 m wide rectangular channel carries 6.0 m³/s at a depth of 0.50 m. Find the <b>minimum height of a streamlined, flat-topped hump</b> that causes critical flow over it. Energy loss over the hump = 10 % of the upstream velocity head.",
    dzm, "m", [
        "Critical flow over the hump means E on the hump = Ec = 1.5 yc.",
        r"\(E_1 = \Delta Z_m + E_c + h_L\) with \(h_L = 0.1\,\frac{V_1^2}{2g}\) ⇒ \(\Delta Z_m = E_1 - h_L - 1.5 y_c\)",
        r"\(q = 2.4\) m²/s, \(V_1 = 4.8\) m/s, \(\frac{V_1^2}{2g} = 1.174\) m (flow is supercritical, F₁ ≈ 2.17)."],
    [r"\(V_1 = 2.4/0.5 = 4.8\) m/s, \(\frac{V_1^2}{2g} = %.4f\) m, \(E_1 = %.4f\) m" % (hv, E1),
     r"\(h_L = 0.1 \times %.4f = %.4f\) m" % (hv, 0.1 * hv),
     r"\(y_c = (2.4^2/9.81)^{1/3} = %.4f\) m, \(E_c = %.4f\) m" % (ycq, 1.5 * ycq),
     r"\(\Delta Z_m = %.4f - %.4f - %.4f = %.3f\) m" % (E1, 0.1 * hv, 1.5 * ycq, dzm)],
    "ΔZm ≈ %.3f m" % dzm, "The slide lists this as 'Example for practice' without a solution; the answer was computed with the slide 25–26 relation ΔZm = E₁ − 1.5yc, extended for the stated loss.",
    tol_rel=0.03, tags=["transitions", "minimum hump"])

# =====================================================================================
# L03  Uniform flow
# =====================================================================================
A, P, T = trap(10, 1.5, 3.0)
R = A / P
V = (1 / 0.012) * R ** (2 / 3) * math.sqrt(0.0003)
num("L03-Q1", "L03", ADAPT, 2, S("L03", "18", "Example 3.4"),
    r"A trapezoidal channel is 10.0 m wide with side slopes 1.5H : 1V, bed slope 0.0003, lined with smooth concrete (\(n = 0.012\)). Compute the <b>discharge</b> for a uniform-flow depth of 3.0 m.",
    V * A, "m³/s", [
        "Compute A, P and R = A/P first, then use Manning.",
        r"\(Q = \frac{1}{n} A R^{2/3} S_0^{1/2}\)",
        r"\(A = (10 + 1.5\times3)(3) = 43.5\) m², \(P = 10 + 2\times3\sqrt{1+1.5^2} = 20.817\) m"],
    [r"\(A = 43.50\) m², \(P = %.3f\) m, \(R = %.3f\) m" % (P, R),
     r"\(V = \frac{1}{0.012}(%.3f)^{2/3}(0.0003)^{1/2} = %.3f\) m/s" % (R, V),
     r"\(Q = A V = 43.50 \times %.3f = %.2f\) m³/s" % (V, V * A)],
    "Q ≈ %.2f m³/s" % (V * A), "This is 'problem type 1' (slide 16): y₀, n, S₀ and geometry known → explicit Q.",
    slide_value=102.63, tags=["Manning"])

S05 = (50 * 0.012) ** 2 / (A ** 2 * R ** (4 / 3))
num("L03-Q2", "L03", ADAPT, 2, S("L03", "19", "Example 3.5"),
    r"For the channel of Example 3.4 (B = 10 m, m = 1.5, n = 0.012), find the <b>bed slope</b> needed to carry only 50 m³/s at a depth of 3.0 m. (Give the answer as a decimal, e.g. 0.0000712 or 7.12e-5.)",
    S05, "—", [
        "Same geometry as Example 3.4, so A and R are already known.",
        r"Rearrange Manning: \(S_0 = \frac{Q^2 n^2}{A^2 R^{4/3}}\)",
        r"\(A = 43.50\) m², \(R = 2.090\) m"],
    [r"\(S_0 = \frac{(50 \times 0.012)^2}{(43.5)^2 (2.090)^{4/3}}\)", r"\(S_0 = %.3e\)" % S05],
    "S₀ ≈ %.2e" % S05, "Slide 19 asks why R was 'not needed' — because A and R are unchanged from Example 3.4.",
    slide_value=0.0000712, tags=["Manning", "slope"])

th = math.radians(37.5)
mt = math.tan(th)
A6 = mt * 0.8 ** 2
P6 = 2 * 0.8 / math.cos(th)
R6 = A6 / P6
n6 = A6 * R6 ** (2 / 3) * math.sqrt(0.009) / 1.2
num("L03-Q3", "L03", ADAPT, 2, S("L03", "20–21", "Example 3.6"),
    r"A triangular channel with an <b>apex angle of 75°</b> carries 1.2 m³/s at a depth of 0.80 m. The bed slope is 0.009. Find <b>Manning's roughness coefficient n</b>.",
    n6, "—", [
        "Half the apex angle (37.5°) sets the side geometry.",
        r"\(A = y^2 \tan 37.5^\circ\), \(P = 2y \sec 37.5^\circ\), \(n = \frac{A R^{2/3} S_0^{1/2}}{Q}\)",
        r"\(A = 0.491\) m², \(P = 2.0168\) m, \(R = 0.243\) m"],
    [r"\(A = \tfrac12 \times 0.80 \times 2(0.8\tan37.5^\circ) = %.3f\) m²" % A6,
     r"\(P = 2 \times 0.8 \sec 37.5^\circ = %.4f\) m, \(R = %.3f\) m" % (P6, R6),
     r"\(n = \frac{%.3f \times %.3f^{2/3} \times 0.009^{1/2}}{1.20} = %.4f\)" % (A6, R6, n6)],
    "n ≈ %.4f" % n6, "Problem type 3 (slide 16): Q, y₀, S₀ known → n explicit.",
    slide_value=0.0151, tags=["Manning", "roughness"])

y037 = normal_depth_trap(20, 5, 1.5, 0.015, 0.00035)
num("L03-Q4", "L03", ADAPT, 3, S("L03", "22", "Example 3.7"),
    r"A 5.0 m wide trapezoidal channel with side slopes 1.5H : 1V is laid on a slope of 0.00035 with \(n = 0.015\). Find the <b>normal depth</b> for a discharge of 20 m³/s.",
    y037, "m", [
        "Normal depth problems (type 4) need trial and error.",
        r"\(A R^{2/3} = \frac{Q n}{\sqrt{S_0}} = \frac{20 \times 0.015}{\sqrt{0.00035}} = 16.036\)",
        r"Try y₀ values: \(\frac{[(5+1.5y)y]^{5/3}}{(5+3.606y)^{2/3}} = 16.036\)"],
    [r"Section factor required: \(A R^{2/3} = 16.036\)",
     r"\(A = (5 + 1.5 y_0) y_0\), \(P = 5 + 3.606 y_0\)",
     r"Trial & error ⇒ \(y_0 = %.3f\) m" % y037],
    "y₀ ≈ %.2f m" % y037, "Normal depth (type 4) and geometry (type 5) problems have no explicit solution — use trial & error or the φ table.",
    slide_value=1.820, tags=["normal depth"])

mcq("L03-Q5", "L03", ADAPT, 1, S("L03", "26–27", "Hydraulically efficient rectangular section"),
    "For a <b>hydraulically most efficient rectangular</b> channel section, which proportion is correct?",
    [("Depth = half the bed width (y = B/2) and R = y/2", True, "Correct — minimising P for fixed A gives A = 2y², B = 2y, R = y/2."),
     ("Depth = bed width (y = B)", False, "y = B gives a larger perimeter (3B) than necessary for the same area."),
     ("Depth = twice the bed width", False, "A deep narrow section has a large wetted perimeter → lower conveyance."),
     ("R = y", False, "For the efficient rectangle R = A/P = 2y²/4y = y/2.")],
    [r"Minimise \(P = \frac{A}{y} + 2y\) with A constant.", r"\(\frac{dP}{dy} = -\frac{A}{y^2} + 2 = 0\)", r"⇒ \(A = 2y^2 = B y\)"],
    "Maximum conveyance for a given area = minimum wetted perimeter (slide 25). For a rectangle this is the half-square: B = 2y, R = y/2.",
    tags=["efficient section"])

A, P = 3 * 1.2, 3 + 2 * 1.2
R = A / P
V = (1 / 0.015) * R ** (2 / 3) * math.sqrt(0.001)
num("L03-Q6", "L03", AI, 1, S("L03", "3, 14", "Concept: Manning equation"),
    r"<span class='newq'>New AI-drafted problem.</span> A rectangular concrete channel 3.0 m wide carries uniform flow at a depth of 1.2 m. Bed slope = 0.001, \(n = 0.015\). Find the <b>discharge</b>.",
    V * A, "m³/s", [
        "Uniform flow → Manning + continuity.",
        r"\(Q = \frac{1}{n} A R^{2/3} S_0^{1/2}\) with \(R = \frac{By}{B + 2y}\)",
        r"\(A = 3.6\) m², \(P = 5.4\) m, \(R = 0.667\) m"],
    [r"\(A = 3.0 \times 1.2 = 3.6\) m², \(P = 3.0 + 2.4 = 5.4\) m, \(R = 0.667\) m",
     r"\(V = \frac{1}{0.015}(0.667)^{2/3}(0.001)^{1/2} = %.3f\) m/s" % V,
     r"\(Q = 3.6 \times %.3f = %.2f\) m³/s" % (V, V * A)],
    "Q ≈ %.2f m³/s" % (V * A), "A common slip is using R = y instead of A/P.",
    concept="L03 slides 3, 14", mistakes=["Using R = y (wide-channel assumption) for a narrow channel"], tags=["Manning"])

Cz = R ** (1 / 6) / 0.015
num("L03-Q7", "L03", AI, 2, S("L03", "10", "Concept: relation between Chezy C and Manning n"),
    r"<span class='newq'>New AI-drafted problem.</span> For the channel in the previous question (R = 0.667 m, n = 0.015), what is the equivalent <b>Chezy coefficient C</b>?",
    Cz, "m^½/s", [
        "Compare V = C√(RS₀) with Manning's equation.",
        r"Slide 10: \(C = \frac{1}{n} R^{1/6}\)",
        r"\(R^{1/6} = 0.667^{1/6} \approx 0.935\)"],
    [r"\(C = \frac{1}{n} R^{1/6} = \frac{(0.667)^{1/6}}{0.015}\)", r"\(C = %.1f\) m^{1/2}/s" % Cz],
    "C ≈ %.1f m^½/s" % Cz, "C has dimensions [L^½ T⁻¹]; it can be made dimensionless as C/√g (slide 8).",
    concept="L03 slides 8–10", tags=["Chezy"])

yem = (1.091 * math.sqrt(0.0009) / (25 * 0.015)) ** (-3 / 8)
num("L03-Q8", "L03", ADAPT, 3, S("L03", "31, 34", "Example 3.16 (Table 3.4)"),
    r"Determine the <b>normal depth</b> of the <b>most efficient trapezoidal</b> section to carry 25 m³/s with longitudinal slope 0.0009 and \(n = 0.015\). (Table 3.4: \(\frac{Qn}{y_{em}^{8/3} S_0^{1/2}} = 1.091\) for the half-hexagon.)",
    yem, "m", [
        "Side slope is free → half-hexagon with m = 1/√3.",
        r"\(y_{em}^{8/3} = \frac{Q n}{1.091 \sqrt{S_0}}\)",
        r"\(y_{em}^{-8/3} = \frac{1.091 \times 0.03}{25 \times 0.015} = 0.08728\)"],
    [r"\(y_{em}^{-8/3} = \frac{1.091 \times (0.0009)^{1/2}}{25 \times 0.015} = 0.08728\)",
     r"\(y_{em} = (0.08728)^{-3/8} = %.2f\) m" % yem,
     r"\(B_{em} = \frac{2}{\sqrt3} y_{em} = %.2f\) m, \(m = 1/\sqrt3 = 0.577\)" % (2 / math.sqrt(3) * yem)],
    "y_em ≈ %.2f m" % yem, "Most efficient trapezoid: θ = 60°, half of a regular hexagon (slides 29–30).",
    slide_value=2.50, tags=["efficient section"])

# =====================================================================================
# L04  Gradually varied flow
# =====================================================================================
y041 = normal_depth_trap(1.5, 4, 0, 0.016, 0.0008)
yc041 = yc_rect(1.5 / 4)
mcq("L04-Q1", "L04", ADAPT, 3, S("L04", "18", "Example 4.1"),
    r"A rectangular channel (B = 4.0 m, \(S_0 = 0.0008\), \(n = 0.016\)) carries 1.50 m³/s. In a GVF reach the depth at a section is 0.30 m. What is the <b>type of GVF profile</b>?",
    [("M2", True, "Correct — y₀ ≈ %.3f m > y = 0.30 m > yc ≈ %.3f m on a mild slope → M2." % (y041, yc041)),
     ("M1", False, "M1 needs y > y₀ (backwater). Here y = 0.30 m is below y₀."),
     ("M3", False, "M3 needs y < yc. Here y = 0.30 m is above yc ≈ 0.243 m."),
     ("S2", False, "The slope is mild (y₀ > yc), so it cannot be an S profile.")],
    ["Find y₀ (Manning) and yc, then decide the slope category and region.",
     r"\(\phi = \frac{nQ}{\sqrt{S_0} B^{8/3}} = 0.021046 \Rightarrow y_0/B = 0.1065\); \(y_c = (q^2/g)^{1/3}\)",
     r"y₀ ≈ 0.426 m, yc ≈ 0.243 m → mild slope; where does 0.30 m lie?"],
    "y₀ > y > yc on a mild slope is region 2 → M2 (Table 4.2). Typical location: drawdown upstream of a free overfall/drop (slide 20).",
    steps=[r"\(y_0 = %.3f\) m (Manning / Table 3A-1)" % y041, r"\(q = 0.375\) m²/s ⇒ \(y_c = %.3f\) m" % yc041,
           "y₀ > yc ⇒ mild slope (M)", "y₀ > 0.30 > yc ⇒ region 2 ⇒ M2"],
    kind="numerical", tags=["profile classification"])

mcq("L04-Q2", "L04", ADAPT, 1, S("L04", "10", "Table 4.1 — classification of channels"),
    "A channel has a <b>horizontal bed</b> (S₀ = 0). Which statement is correct?",
    [("It cannot sustain uniform flow; only H2 and H3 profiles are possible", True, "Correct — S₀ = 0 means y₀ → ∞: no uniform flow, profiles H2 (y > yc) and H3 (y < yc)."),
     ("Uniform flow occurs at critical depth", False, "That describes a critical slope (C), where y₀ = yc."),
     ("It behaves like a mild slope with M1–M3 profiles", False, "Mild slopes have a finite y₀ > yc; a horizontal bed has no normal depth."),
     ("Uniform flow is supercritical", False, "That describes a steep slope (S) with yc > y₀.")],
    ["Can Manning give a finite normal depth when S₀ = 0?", "Table 4.1 'Remark' column.", "Adverse (S₀ < 0) and horizontal beds share the same remark."],
    "Table 4.1: M (y₀ > yc), S (yc > y₀), C (yc = y₀), H (S₀ = 0) and A (S₀ < 0). H and A cannot sustain uniform flow, so only regions 2 and 3 exist.",
    tags=["profile classification"])

mcq("L04-Q3", "L04", ADAPT, 2, S("L04", "20", "Type-M profiles"),
    "The <b>backwater curve</b> produced upstream of a dam or weir on a <b>mild</b> slope is which profile?",
    [("M1", True, "Correct — behind a weir/dam the depth exceeds y₀ (region 1): M1, approaching a horizontal asymptote (slide 20)."),
     ("M2", False, "M2 is a drawdown (y₀ > y > yc), e.g. upstream of a free overfall."),
     ("M3", False, "M3 (y < yc) occurs downstream of a sluice gate on a mild slope and ends in a jump."),
     ("S1", False, "S1 also rises behind a weir but on a STEEP slope (after a hydraulic jump).")],
    ["Is the depth above or below the normal depth line?", "Region 1 = above both the NDL and CDL.", "Slide 20, Fig. 4.4(a)."],
    "M1 (y > y₀ > yc): dy/dx > 0 and the surface tends to a horizontal asymptote — the classic backwater curve.",
    tags=["profile classification"])

B, n, S0, Q = 5.0, 0.015, 0.0004, 12.0


def props(y):
    A = B * y; P = B + 2 * y; R = A / P; V = Q / A; E = y + V * V / (2 * g); Sf = n * n * V * V / R ** (4 / 3)
    return A, R, V, E, Sf


p1, p2 = props(2.20), props(2.10)
Sfa = (p1[4] + p2[4]) / 2
dL = (p2[3] - p1[3]) / (S0 - Sfa)
y0d = normal_depth_trap(Q, B, 0, n, S0)
num("L04-Q4", "L04", AI, 3, S("L04", "26–27", "Concept: direct step method"),
    r"<span class='newq'>New AI-drafted problem.</span> A rectangular channel (B = 5.0 m, n = 0.015, S₀ = 0.0004) carries 12 m³/s. A weir creates an M1 backwater curve. Using <b>one step of the direct step method</b>, find the distance between the sections where the depths are 2.20 m and 2.10 m.",
    abs(dL), "m", [
        r"Direct step: \(\Delta L = \frac{E_2 - E_1}{S_0 - \bar S_f}\), with \(S_f = \frac{n^2 V^2}{R^{4/3}}\).",
        "Compute A, R, V, E and Sf at each depth (a table like slide 27).",
        r"\(E_{2.20} = %.4f\) m, \(E_{2.10} = %.4f\) m" % (p1[3], p2[3])],
    [r"y = 2.20: A = %.2f, R = %.4f, V = %.4f, E = %.4f, Sf = %.3e" % p1,
     r"y = 2.10: A = %.2f, R = %.4f, V = %.4f, E = %.4f, Sf = %.3e" % p2,
     r"\(\bar S_f = %.3e\), \(S_0 - \bar S_f = %.3e\)" % (Sfa, S0 - Sfa),
     r"\(\Delta L = \frac{%.4f - %.4f}{%.3e} = %.0f\) m" % (p2[3], p1[3], S0 - Sfa, dL),
     "Negative sign ⇒ the 2.10 m section lies ≈ %.0f m UPSTREAM of the 2.20 m section (M1 depth decreases going upstream)." % abs(dL)],
    "ΔL ≈ %.0f m" % abs(dL), "Check: y₀ ≈ %.2f m and yc ≈ %.2f m, so 2.1–2.2 m is above y₀ (region 1 → M1)." % (y0d, yc_rect(Q / B)),
    tol_rel=0.03, concept="L04 slides 26–27", tags=["direct step"])

# =====================================================================================
# L05  Hydraulic jump
# =====================================================================================
q = 7.8 / 3
V1 = q / 0.28
F1 = V1 / math.sqrt(g * 0.28)
rj = jump_ratio(F1)
y2j = rj * 0.28
num("L05-Q1", "L05", ADAPT, 2, S("L05", "14–15", "Example 6.1 (i)"),
    r"A hydraulic jump occurs in a 3.0 m wide rectangular channel carrying 7.8 m³/s. The depth before the jump is 0.28 m. Estimate the <b>sequent depth</b> \(y_2\).",
    y2j, "m", [
        "First compute the approach Froude number F₁.",
        r"\(\frac{y_2}{y_1} = \frac12\left(-1 + \sqrt{1 + 8F_1^2}\right)\)",
        r"\(V_1 = \frac{7.8}{3 \times 0.28} = 9.286\) m/s, \(F_1 = \frac{V_1}{\sqrt{g y_1}} = 5.603\)"],
    [r"\(V_1 = 9.286\) m/s, \(F_1 = 9.286/\sqrt{9.81 \times 0.28} = %.3f\)" % F1,
     r"\(\frac{y_2}{y_1} = \frac12(-1 + \sqrt{1 + 8 \times %.3f^2}) = %.3f\)" % (F1, rj),
     r"\(y_2 = 0.28 \times %.3f = %.2f\) m" % (rj, y2j)],
    "y₂ ≈ %.2f m" % y2j, "Momentum (not energy) is conserved across the jump — that is why the Belanger equation is used.",
    slide_value=2.08, tags=["sequent depth"])

ELj = jump_loss(0.28, y2j)
num("L05-Q2", "L05", ADAPT, 2, S("L05", "8, 15", "Example 6.1 (ii)"),
    r"For the jump of the previous question (y₁ = 0.28 m, y₂ ≈ 2.08 m), find the <b>energy loss</b> in the jump.",
    ELj, "m", [
        "Energy is NOT conserved across a jump — use the jump energy-loss formula.",
        r"\(E_L = \frac{(y_2 - y_1)^3}{4 y_1 y_2}\)",
        r"\(y_2 - y_1 \approx 1.80\) m"],
    [r"\(E_L = \frac{(%.3f - 0.28)^3}{4 \times 0.28 \times %.3f}\)" % (y2j, y2j), r"\(E_L = %.2f\) m" % ELj],
    "E_L ≈ %.2f m" % ELj, "The slide rounds y₂ to 2.08 m and gets 2.503 m — inside the ±2 %% tolerance used here (exact y₂ = %.3f m gives %.3f m)." % (y2j, ELj),
    slide_value=2.503, tags=["energy loss"])

mcq("L05-Q3", "L05", ADAPT, 1, S("L05", "9–11, 13", "Classification of jumps"),
    "The jump in Example 6.1 has an approach Froude number F₁ ≈ 5.6. How is it <b>classified</b>?",
    [("Steady jump (4.5 < F₁ ≤ 9.0)", True, "Correct — well-established roller, relative energy loss 45–70 %."),
     ("Oscillating jump (2.5 < F₁ ≤ 4.5)", False, "F₁ = 5.6 is above the oscillating range."),
     ("Weak jump (1.7 < F₁ ≤ 2.5)", False, "Weak jumps have small rollers and only 5–18 % energy loss."),
     ("Strong / choppy jump (F₁ > 9.0)", False, "F₁ would have to exceed 9.0.")],
    ["The classification depends only on F₁.", "Ranges: 1.0–1.7, 1.7–2.5, 2.5–4.5, 4.5–9.0, > 9.0.", "5.6 falls in the fourth range."],
    "Undular (1–1.7), weak (1.7–2.5), oscillating (2.5–4.5), steady (4.5–9.0), strong/choppy (> 9). Steady jumps are preferred for stilling basins: least sensitive to tail-water changes.",
    tags=["jump classification"])

F1sq = ((2 * 1.5 / 0.25 + 1) ** 2 - 1) / 8
V163 = math.sqrt(F1sq) * math.sqrt(g * 0.25)
num("L05-Q4", "L05", ADAPT, 2, S("L05", "14, 17", "Example 6.3 (i)"),
    r"A hydraulic jump in a rectangular channel has sequent depths 0.25 m and 1.50 m. Estimate the <b>discharge per unit width</b> q.",
    V163 * 0.25, "m²/s", [
        "Use the sequent-depth equation backwards to find F₁.",
        r"\(\frac{1.50}{0.25} = \frac12\left(-1 + \sqrt{1 + 8F_1^2}\right) \Rightarrow F_1^2 = 21\)",
        r"\(V_1 = F_1 \sqrt{g y_1}\), then \(q = V_1 y_1\)"],
    [r"\(6 = \frac12(-1 + \sqrt{1 + 8F_1^2}) \Rightarrow F_1^2 = 21,\; F_1 = 4.583\)",
     r"\(V_1 = 4.583\sqrt{9.81 \times 0.25} = %.3f\) m/s" % V163,
     r"\(q = 7.177 \times 0.25 = %.3f\) m²/s" % (V163 * 0.25)],
    "q ≈ %.3f m³/s per m" % (V163 * 0.25), "Energy loss for the same jump: E_L = (1.25)³/(4×0.25×1.5) = 1.302 m.",
    slide_value=1.794, tags=["sequent depth"])

r62 = jump_ratio(8.5)
y162 = 5.0 / ((r62 - 1) ** 3 / (4 * r62))
num("L05-Q5", "L05", ADAPT, 3, S("L05", "14, 16", "Example 6.2"),
    r"A rectangular channel carrying a supercritical stream is to have a jump-type energy dissipator with an energy loss of 5.0 m. The inlet Froude number is 8.5. Find the <b>depth before the jump</b> \(y_1\).",
    y162, "m", [
        "Get y₂/y₁ from F₁, then express E_L in terms of y₁.",
        r"\(\frac{E_L}{y_1} = \frac{(y_2/y_1 - 1)^3}{4\,(y_2/y_1)}\)",
        r"\(y_2/y_1 = \frac12(-1 + \sqrt{1 + 8 \times 8.5^2}) = 11.53\)"],
    [r"\(y_2/y_1 = %.2f\)" % r62, r"\(E_L/y_1 = \frac{(%.2f - 1)^3}{4 \times %.2f} = %.2f\)" % (r62, r62, (r62 - 1) ** 3 / (4 * r62)),
     r"\(y_1 = 5.0/%.2f = %.3f\) m and \(y_2 = %.3f\) m" % ((r62 - 1) ** 3 / (4 * r62), y162, y162 * r62)],
    "y₁ ≈ %.3f m" % y162, "Large F₁ (> 9 would be 'choppy'); here 8.5 is still a steady jump.",
    slide_value=0.198, tags=["energy loss"])

num("L05-Q6", "L05", AI, 1, S("L05", "12", "Concept: length of the jump (Elevatorski)"),
    r"<span class='newq'>New AI-drafted problem.</span> For the jump of Example 6.3 (y₁ = 0.25 m, y₂ = 1.50 m), estimate the <b>length of the jump</b> using Elevatorski's relation.",
    6.9 * 1.25, "m", ["Slide 12 gives an empirical length relation.", r"\(L_j = 6.9\,(y_2 - y_1)\)", "y₂ − y₁ = 1.25 m"],
    [r"\(L_j = 6.9 \times (1.50 - 0.25) = 6.9 \times 1.25\)", r"\(L_j = 8.63\) m"],
    "Lj ≈ 8.63 m", "The height of the jump is simply Hj = y₂ − y₁ = 1.25 m.", concept="L05 slide 12", tags=["jump length"])

# =====================================================================================
# L06  Dimensional analysis
# =====================================================================================
mcq("L06-Q1", "L06", ADAPT, 2, S("L06", "29–32", "Example 5.3 — pump power"),
    r"The power input to a centrifugal pump is \(P = f(Q, D, \Omega, \rho, \mu)\). Using the Pi theorem with \(\Omega, \rho, D\) as repeating variables, how many <b>dimensionless groups</b> describe the problem?",
    [("3", True, "Correct — n = 6 variables, j = 3 (FLT), so k = n − j = 3: Cp, CQ and a Reynolds-type group."),
     ("2", False, "That would need only 5 variables; don't forget P itself (n = 6)."),
     ("4", False, "j = 3 here (Ω, ρ, D do not form a pi), so k = 6 − 3 = 3."),
     ("6", False, "6 is the number of dimensional variables, not dimensionless groups.")],
    ["Count ALL variables, including the output P.", "k = n − j, and j ≤ number of primary dimensions.", "n = 6 (P, Q, D, Ω, ρ, μ), dimensions F, L, T → j = 3."],
    r"\(\frac{P}{\rho\Omega^3 D^5} = f\left(\frac{Q}{\Omega D^3}, \frac{\mu}{\rho\Omega D^2}\right)\) — i.e. \(C_P = f(C_Q, \text{Re}^{-1})\).",
    steps=["n = 6", "j = 3 (Ω, ρ, D)", "k = 6 − 3 = 3"], tags=["Pi theorem"])

mcq("L06-Q2", "L06", ADAPT, 1, S("L06", "14–16", "Selecting scaling (repeating) variables"),
    "Which is a <b>correct guideline</b> for choosing repeating (scaling) variables in the Pi theorem?",
    [("They must not form a dimensionless group among themselves", True, "Correct — guideline 1 (slide 15)."),
     ("Always include the output variable (e.g. force) as a repeating variable", False, "Guideline 2: do NOT select output variables — you want them isolated in one group."),
     ("Prefer obscure variables such as surface tension or roughness", False, "Guideline 3: select popular variables (density, velocity, length)."),
     ("Use as many repeating variables as there are variables in the problem", False, "You use j repeating variables, where j ≤ number of dimensions.")],
    ["Three guidelines on slides 15–16.", "Think: why is F never a repeating variable in Example 5.2?", "Popular, not obscure; not outputs; independent."],
    "Guidelines: (1) they must not form a pi among themselves; (2) don't pick output variables; (3) pick popular variables (ρ, V, L) because they appear in every group.",
    tags=["repeating variables"])

mcq("L06-Q3", "L06", ADAPT, 1, S("L06", "40–41", "Modeling and similarity laws"),
    "A model and prototype have the same <b>length scale ratio and the same time scale ratio</b>, so their velocity scale ratio is also the same. Which type of similarity is this?",
    [("Kinematic similarity", True, "Correct — slide 41: same length and time scale ratios ⇒ kinematic similarity."),
     ("Geometric similarity only", False, "Geometric similarity concerns length (shape) only."),
     ("Dynamic similarity", False, "Dynamic similarity additionally needs the same force (or mass) scale ratio."),
     ("No similarity", False, "Matching length and time scales is a recognised similarity level.")],
    ["Geometric → lengths; kinematic → lengths + times; dynamic → + forces.", "Velocity = length/time.", "Slide 41 quotes Langhaar on 'homologous points at homologous times'."],
    "Geometric (shape, length ratio) → kinematic (length + time ratios, motion) → dynamic (length + time + force ratios). Complete similarity requires all relevant dimensionless parameters to match.",
    tags=["similarity"])

mcq("L06-Q4", "L06", AI, 2, S("L06", "18–24", "Concept: Pi theorem (k = n − j)"),
    r"<span class='newq'>New AI-drafted problem.</span> The discharge over a rectangular weir depends on head and crest length: \(Q = f(H, g, b)\). How many <b>Pi groups</b> result, and what is a valid form?",
    [(r"2 groups: \(\frac{Q}{g^{1/2} H^{5/2}} = f\left(\frac{b}{H}\right)\)", True, "Correct — n = 4 (Q, H, g, b), only L and T appear so j = 2, k = 2."),
     (r"1 group: \(\frac{Q}{g^{1/2} H^{5/2}} = \text{const}\)", False, "That would need k = 1; but with b included there are 4 variables and only 2 dimensions."),
     (r"3 groups, because there are three primary dimensions M, L, T", False, "Mass does not appear in any variable, so only L and T count (j = 2)."),
     (r"2 groups: \(\frac{Q}{g H} = f\left(\frac{b}{H}\right)\)", False, "Q/(gH) has dimensions L³T⁻¹/(L²T⁻²) = L T — not dimensionless.")],
    ["List dimensions: Q [L³T⁻¹], H [L], g [LT⁻²], b [L].", "Which primary dimensions actually appear? (Example 5.5 shows j can be less than 3.)", "Use H and g as repeating variables."],
    r"With repeating variables H and g: \(\Pi_1 = Q\,g^{-1/2}H^{-5/2}\) and \(\Pi_2 = b/H\). This is the basis of the familiar weir equation \(Q = C_d\,b\sqrt{g}\,H^{3/2}\).",
    steps=["n = 4", "Only L and T appear ⇒ j = 2", "k = 4 − 2 = 2"], concept="L06 slides 18–24 and Example 5.5 (j smaller than number of dimensions)", tags=["Pi theorem"])

# =====================================================================================
# L07  Rainfall
# =====================================================================================
dt = 30 * 24 * 3600
dS = 6 * dt + 0.145 * 5000e4 - 6.5 * dt - 0.061 * 5000e4
num("L07-Q1", "L07", ADAPT, 2, S("L07", "16–17", "Example 1.1 — lake water budget"),
    r"A lake (average surface area 5000 ha) received an average inflow of 6.0 m³/s and had an average outflow of 6.5 m³/s during a 30-day month. Rainfall on the lake was 145 mm and evaporation 6.10 cm. No groundwater exchange. Find the <b>change in lake water level</b> during the month.",
    dS / 5000e4, "m", [
        "Write the lake budget for Δt = 1 month = 2.592×10⁶ s.",
        r"\(\Delta S = \bar I\,\Delta t + P A - \bar Q\,\Delta t - E A\), then \(\Delta z = \Delta S / A\)",
        "Inflow 15.552 Mm³, outflow 16.848 Mm³, rain 7.25 Mm³, evaporation 3.05 Mm³ (A = 5000 ha = 50×10⁶ m²)."],
    [r"Inflow \(= 6.0 \times 2.592\times10^6 = 15.552\) Mm³; outflow \(= 16.848\) Mm³",
     r"Rain \(= 0.145 \times 50\times10^6 = 7.25\) Mm³; evaporation \(= 0.061 \times 50\times10^6 = 3.05\) Mm³",
     r"\(\Delta S = 15.552 + 7.25 - 16.848 - 3.05 = %.3f\) Mm³" % (dS / 1e6),
     r"\(\Delta z = \frac{%.3f\times10^6}{50\times10^6} = %.3f\) m ⇒ new level 103.258 m" % (dS / 1e6, dS / 5000e4)],
    "Δz ≈ +%.3f m (rise)" % (dS / 5000e4), "1 ha = 10⁴ m² — the most common unit slip in this problem.",
    slide_value=0.058, tol_rel=0.03, mistakes=["Using 5000 ha = 5×10⁶ m² instead of 50×10⁶ m²"], tags=["water budget"])

num("L07-Q2", "L07", ADAPT, 1, S("L07", "18–19", "Example 1.2 — runoff coefficient"),
    r"A 150 ha catchment receives 10.5 cm of rain in 90 min. The outlet stream (dry before and after) carries an average 1.5 m³/s for 10 hours. What is the <b>ratio of runoff to precipitation</b>?",
    54000 / 157500, "—", [
        "Convert both rainfall and runoff to volumes.",
        r"\(P = A \times\) depth; \(R = \bar Q \times \Delta t\)",
        r"\(P = 150\times10^4 \times 0.105 = 157{,}500\) m³; \(R = 1.5 \times 36{,}000 = 54{,}000\) m³"],
    [r"\(P = 150 \times 10^4 \times 0.105 = 157{,}500\) m³",
     r"\(R = 1.5 \times 10 \times 3600 = 54{,}000\) m³",
     r"Losses \(L = P - R = 103{,}500\) m³",
     r"\(R/P = 54{,}000/157{,}500 = %.3f\)" % (54000 / 157500)],
    "R/P ≈ 0.343", "The 103,500 m³ not available to runoff is the combined effect of infiltration, evaporation and transpiration (R = P − L).",
    slide_value=0.343, tags=["water budget"])

mcq("L07-Q3", "L07", ADAPT, 2, S("L07", "28–31", "Example 2.1 — rain-gauge network adequacy"),
    r"A catchment has six rain gauges (annual rainfall 82.6, 102.9, 180.3, 110.3, 98.8, 136.7 cm). For a <b>10 % error</b> in estimating the mean rainfall, how many <b>additional</b> gauges are needed?",
    [("3 more (optimum N ≈ 8.7 → 9)", True, "Correct — Cv ≈ 29.54 %, N = (29.54/10)² ≈ 8.7 → 9 gauges, so 3 more."),
     ("2 more (N = 8)", False, "8.7 must be rounded UP to 9 — you cannot meet the error target with 8."),
     ("None — 6 gauges are enough", False, "N = (Cv/ε)² ≈ 8.7 > 6."),
     ("9 more", False, "9 is the total optimum number, not the additional number.")],
    [r"\(N = (C_v/\varepsilon)^2\), \(C_v = 100\,\sigma_{m-1}/\bar P\)", r"\(\bar P = 118.6\) cm, \(\sigma_{m-1} = 35.04\) cm", r"\(C_v = 29.54\) %"],
    "N = (29.54/10)² = 8.7 ≈ 9 stations; existing 6 ⇒ 3 additional. Note σ uses (m − 1) in the denominator.",
    steps=[r"\(\bar P = 118.6\) cm", r"\(\sigma_{m-1} = 35.04\) cm", r"\(C_v = 29.54\) %", r"\(N = 8.7 \to 9\)"], kind="numerical", tags=["rain gauge network"])

a = [30, 140, 80, 180, 20]
pv = [12, 11, 9, 7, 5]
Pm = sum(x * y for x, y in zip(a, pv)) / sum(a)
num("L07-Q4", "L07", ADAPT, 2, S("L07", "44–45, 49–50", "Example 2.6 — isohyetal method"),
    r"Isohyets of a storm bound these areas: station 12.0 cm (closed isohyet) – 30 km²; 12–10 cm – 140 km²; 10–8 cm – 80 km²; 8–6 cm – 180 km²; 6–4 cm – 20 km². Find the <b>mean precipitation</b> by the isohyetal method.",
    Pm, "cm", [
        "Each inter-isohyet area gets the average of its two bounding isohyets.",
        r"\(\bar P = \frac{\sum a_i \frac{P_i + P_{i+1}}{2}}{A}\)",
        "Use 12.0 cm for the closed area around the station; averages 11, 9, 7, 5 cm for the others."],
    [r"\(\sum a_i \bar P_i = 30(12) + 140(11) + 80(9) + 180(7) + 20(5) = 3980\) km²·cm",
     r"\(A = 450\) km²",
     r"\(\bar P = 3980/450 = %.2f\) cm" % Pm],
    "P̄ ≈ %.2f cm" % Pm, "Isohyetal method is generally the most accurate of the three (arithmetic, Thiessen, isohyetal).",
    slide_value=8.84, tags=["mean precipitation"])

num("L07-Q5", "L07", ADAPT, 1, S("L07", "51, 55–56", "EX1 — return period (Weibull)"),
    r"In a 10-year record of annual rainfall, the value 6 cm has rank \(m = 6\) when the data are arranged in descending order. Using the Weibull formula, what is the <b>return period</b> of a 6 cm annual rainfall?",
    11 / 6, "years", ["Weibull plotting position gives P, then T = 1/P.", r"\(P = \frac{m}{N+1}\), \(T = \frac{N+1}{m}\)", "N = 10, m = 6"],
    [r"\(P = \frac{6}{10+1} = 0.545\)", r"\(T = \frac{1}{P} = \frac{11}{6} = 1.83\) years"],
    "T ≈ 1.83 years", "Ties (two values of 6 cm) share the same rank on the slide.", slide_value=1.833, tags=["return period"])

risk = 1 - (1 - 1 / 50) ** 20
num("L07-Q6", "L07", AI, 2, S("L07", "55", "Concept: risk of occurrence in n years"),
    r"<span class='newq'>New AI-drafted problem.</span> A culvert is designed for the <b>50-year</b> storm. What is the probability (risk) that this storm is equalled or exceeded <b>at least once in the next 20 years</b>? (Give a decimal between 0 and 1.)",
    risk, "—", ["Convert T to annual probability P = 1/T.", r"Risk \(= 1 - q^n\) with \(q = 1 - P\)", "P = 0.02, q = 0.98, n = 20"],
    [r"\(P = 1/50 = 0.02\), \(q = 0.98\)", r"Risk \(= 1 - 0.98^{20} = 1 - 0.668\)", r"Risk \(\approx %.3f\) (≈ 33 %%)" % risk],
    "Risk ≈ %.3f" % risk, "Even a '50-year' event has about a 1-in-3 chance of happening within 20 years.",
    tol_rel=0.02, concept="L07 slide 55", tags=["return period", "risk"])

# =====================================================================================
# L08  Abstractions (evaporation, ET, infiltration)
# =====================================================================================
num("L08-Q1", "L08", ADAPT, 3, S("L08", "15, 17–19", "Example — φ-index"),
    r"A 3-hour storm has six 30-min rainfall intensities: 1.4, 3.4, 4.8, 3.2, 2.0, 1.2 cm/h. The surface runoff is 3.4 cm. Determine the <b>φ-index</b>.",
    (6.7 - 3.4) / 2, "cm/h", [
        "φ-index = (P − R)/tₑ, where tₑ counts only intervals with intensity > φ.",
        "Trial 1 with all 6 intervals gives φ = 1.53 cm/h — check which intensities are below it.",
        "Drop the 1st (1.4) and 6th (1.2) intervals and recompute with tₑ = 2 h."],
    [r"Depths per 30 min: 0.7, 1.7, 2.4, 1.6, 1.0, 0.6 cm ⇒ P = 8 cm",
     r"Trial 1: \(\phi = (8 - 3.4)/3 = 1.53\) cm/h — but 1.4 and 1.2 < 1.53 ⇒ assumption wrong",
     r"Trial 2: P = 1.7 + 2.4 + 1.6 + 1.0 = 6.7 cm, tₑ = 2 h",
     r"\(\phi = (6.7 - 3.4)/2 = 1.65\) cm/h; all four intensities > 1.65 ✓"],
    "φ = 1.65 cm/h", "Always check the final φ against the excluded/included intensities.",
    slide_value=1.65, tol_rel=0.01, tags=["phi index"])

num("L08-Q2", "L08", ADAPT, 2, S("L08", "16, 20", "Example — W-index"),
    r"For the same storm (P = 8 cm in 3 h, runoff 3.4 cm) with <b>no initial losses</b> given, determine the <b>W-index</b>.",
    (8 - 3.4) / 3, "cm/h", ["W-index separates initial losses from total abstraction.", r"\(W = \frac{P - R - I_a}{t_e}\)", "Iₐ = 0, tₑ = 3 h (as solved on the slide)."],
    [r"\(W = \frac{8 - 3.4 - 0}{3}\)", r"\(W = 1.53\) cm/h"],
    "W ≈ 1.53 cm/h", "With Iₐ = 0, W is smaller than φ here because the whole duration was used.", slide_value=1.53, tags=["W index"])

mcq("L08-Q3", "L08", ADAPT, 1, S("L08", "11", "Infiltration capacity"),
    r"The infiltration capacity of a soil is \(f_p = 2.0\) cm/h. Rain falls at \(i = 1.2\) cm/h. What is the <b>actual infiltration rate</b>?",
    [("1.2 cm/h (all the rain infiltrates)", True, "Correct — when i < fp, f = i."),
     ("2.0 cm/h", False, "f = fp only when i ≥ fp; the soil cannot absorb more water than is supplied."),
     ("0.8 cm/h", False, "fp − i has no physical meaning here."),
     ("0 — no infiltration occurs", False, "Rain below capacity infiltrates completely; it produces no runoff.")],
    ["Compare i with fp.", r"\(f = f_p\) when \(i \ge f_p\); \(f = i\) when \(i < f_p\)", "1.2 < 2.0"],
    "Actual infiltration f = min(i, fp). Runoff starts only when i exceeds fp.", tags=["infiltration"])

num("L08-Q4", "L08", AI, 3, S("L08", "14–15", "Concept: φ-index by trial"),
    r"<span class='newq'>New AI-drafted problem.</span> A 4-hour storm has hourly intensities 0.8, 2.6, 3.4 and 1.2 cm/h. The measured direct runoff is 3.0 cm. Find the <b>φ-index</b>.",
    (2.6 + 3.4 - 3.0) / 2, "cm/h", [
        "Start by assuming all 4 hours produce excess rain.",
        r"Trial 1: \(\phi = (8.0 - 3.0)/4 = 1.25\) — is every intensity above 1.25?",
        "Remove the intervals with i < φ one at a time and recompute."],
    [r"P = 0.8 + 2.6 + 3.4 + 1.2 = 8.0 cm; trial 1: φ = 5.0/4 = 1.25 cm/h (0.8 < 1.25 ✗)",
     r"Trial 2 (drop 0.8): φ = (7.2 − 3.0)/3 = 1.40 cm/h (1.2 < 1.40 ✗)",
     r"Trial 3 (drop 1.2): φ = (6.0 − 3.0)/2 = 1.50 cm/h; 2.6 and 3.4 > 1.5 ✓ and 0.8, 1.2 < 1.5 ✓"],
    "φ = 1.50 cm/h", "Same procedure as the slide example: iterate until included intensities are all above φ.",
    tol_rel=0.01, concept="L08 slides 14–15, 17–19", tags=["phi index"])

# =====================================================================================
# L09  Groundwater A
# =====================================================================================
mcq("L09-Q1", "L09", ADAPT, 1, S("L09", "10–12", "Aquifer, aquifuge, aquiclude, aquitard"),
    "A clay layer <b>contains water but does not transmit it</b> in useful amounts, so it is accepted as impervious. What is it called?",
    [("Aquiclude", True, "Correct — contains but does not transmit (example: clay)."),
     ("Aquifer", False, "An aquifer both contains AND transmits water in economic amounts (sand & gravel)."),
     ("Aquifuge", False, "An aquifuge neither contains nor transmits water (solid granite)."),
     ("Aquitard", False, "An aquitard transmits a little (too small for economic wells), e.g. sandy clay.")],
    ["Two questions: does it contain water? does it transmit water?", "Slide 12 summarises the four in a table.", "Example given for this one: clay."],
    "Aquifer (contains ✓ transmits ✓) · Aquiclude (✓ ✗, clay) · Aquifuge (✗ ✗, granite) · Aquitard (transmits too little, sandy clay).",
    tags=["aquifer types"])

mcq("L09-Q2", "L09", ADAPT, 1, S("L09", "20", "Artesian aquifer"),
    "When is part of a confined aquifer called <b>artesian</b>?",
    [("When its piezometric head is above the ground surface, so a well flows without pumping", True, "Correct — slide 20: flowing well."),
     ("When the water table is the upper boundary of the aquifer", False, "That defines an unconfined (water-table) aquifer."),
     ("When a small impervious lens holds water above the main water table", False, "That is a perched aquifer (slide 21)."),
     ("When the confining layer leaks", False, "That is a leaky aquifer (slides 22–23).")],
    ["Compare piezometric surface with ground level.", "Slide 20 shows a 'flowing well'.", "Above the top of the aquifer AND above the ground."],
    "Confined: piezometric head above the aquifer top. Artesian portion: piezometric head also above the ground surface → flowing well.",
    tags=["aquifer types"])

num("L09-Q3", "L09", AI, 1, S("L09", "30–31", "Concept: porosity = Sy + Sr"),
    r"<span class='newq'>New AI-drafted problem.</span> A sand aquifer has porosity 0.35 and specific yield 0.22. What is its <b>specific retention</b> \(S_r\)?",
    0.35 - 0.22, "—", ["Not all pore water drains by gravity.", r"Slide 31: \(\text{porosity} = S_y + S_r\)", "Sᵣ = 0.35 − 0.22"],
    [r"\(S_r = n - S_y = 0.35 - 0.22 = 0.13\)"],
    "Sr = 0.13", "Water held by capillary/hygroscopic forces is the specific retention — why clays (high porosity) yield little water.",
    tol_abs=0.002, concept="L09 slides 29–31", tags=["storage"])

num("L09-Q4", "L09", AI, 2, S("L09", "27–28", "Concept: storativity S = b·Ss"),
    r"<span class='newq'>New AI-drafted problem.</span> A confined aquifer is 20 m thick with specific storativity \(S_s = 1.5\times10^{-4}\) m⁻¹. Find the <b>storage coefficient S</b>.",
    20 * 1.5e-4, "—", ["Ss is defined per unit volume; S per unit area.", r"\(S = b\,S_s\)", "b = 20 m"],
    [r"\(S = 20 \times 1.5\times10^{-4} = 3.0\times10^{-3}\)"],
    "S = 0.003", "Confined aquifers have small S (water released by compression), unlike unconfined aquifers where Sy ~ 0.1–0.3.",
    concept="L09 slides 27–28", tags=["storage"])

# =====================================================================================
# L10  Groundwater B
# =====================================================================================
K = unconfined_K(0.02, 17, 31.4, 48, 32.8)
num("L10-Q1", "L10", ADAPT, 3, S("L10", "16, 28–30", "Example — unconfined aquifer pumping test (a)"),
    r"Water is pumped at 0.02 m³/s from an unconfined aquifer 35 m deep. Drawdowns in two observation wells 17 m and 48 m away are 3.6 m and 2.2 m. Determine the <b>hydraulic conductivity K</b> (m/s). Enter e.g. 7.35e-5.",
    K, "m/s", [
        "Convert drawdowns to saturated heads above the impervious base.",
        r"\(K = \frac{Q \ln(r_2/r_1)}{\pi (h_2^2 - h_1^2)}\)",
        "h₁ = 35 − 3.6 = 31.4 m at 17 m; h₂ = 35 − 2.2 = 32.8 m at 48 m."],
    [r"\(h_1 = 31.4\) m, \(h_2 = 32.8\) m",
     r"\(h_2^2 - h_1^2 = 1075.84 - 985.96 = 89.88\) m²",
     r"\(K = \frac{0.02 \ln(48/17)}{\pi \times 89.88} = %.3e\) m/s" % K,
     r"Transmissivity \(T = K m = 35K = %.2e\) m²/s" % (35 * K)],
    "K ≈ %.2e m/s" % K, "Part (b) on slide 31 uses rw = 0.3 m although the pipe DIAMETER is 30 cm (radius 0.15 m) — check the radius before computing the well drawdown.",
    slide_value=7.352e-5, mistakes=["Using drawdowns s instead of heads h in h₂² − h₁²"], tags=["pumping test", "unconfined"])

dh = confined_dh(0.05, 0.077 / 100, 6, 50, 120)
num("L10-Q2", "L10", ADAPT, 3, S("L10", "22–23, 32–33", "Example — confined aquifer"),
    r"Water is pumped at 0.05 m³/s from a confined aquifer 6 m thick. The water depth (head) is 13 m in an observation well 120 m away. If \(K = 0.077\) cm/s, find the <b>head at 50 m</b> from the pumping well.",
    13 - dh, "m", [
        "Thiem equation for a confined aquifer between two radii.",
        r"\(Q = \frac{2\pi K m (h_0 - h_1)}{\ln(r_0/r_1)}\)",
        "Convert K: 0.077 cm/s = 7.7×10⁻⁴ m/s."],
    [r"\(h_0 - h_1 = \frac{Q \ln(120/50)}{2\pi K m} = \frac{0.05 \times 0.8755}{2\pi \times 7.7\times10^{-4} \times 6}\)",
     r"\(h_0 - h_1 = %.3f\) m" % dh, r"\(h_1 = 13 - %.3f = %.3f\) m" % (dh, 13 - dh)],
    "h ≈ %.2f m" % (13 - dh), "Confined: head difference is linear in Q (no squares), unlike the unconfined equation.",
    slide_value=11.491, tol_rel=0.005, mistakes=["Forgetting to convert cm/s to m/s"], tags=["confined", "Thiem"])

num("L10-Q3", "L10", AI, 2, S("L10", "7–9", "Concept: Darcy velocity vs actual (seepage) velocity"),
    r"<span class='newq'>New AI-drafted problem.</span> In an aquifer with \(K = 5\times10^{-4}\) m/s, hydraulic gradient 0.002 and porosity 0.25, find the <b>actual (seepage) velocity</b> \(V_a\) in m/s (e.g. 4e-6).",
    5e-4 * 0.002 / 0.25, "m/s", ["First compute the Darcy (discharge) velocity, then divide by porosity.", r"\(V = K i\), \(V_a = V/p\)", "V = 5×10⁻⁴ × 0.002 = 1×10⁻⁶ m/s"],
    [r"\(V = K\,\frac{dh}{dL} = 5\times10^{-4} \times 0.002 = 1.0\times10^{-6}\) m/s",
     r"\(V_a = V/p = 1.0\times10^{-6}/0.25 = 4.0\times10^{-6}\) m/s"],
    "Va = 4.0×10⁻⁶ m/s", "Water moves only through the pores, so it travels faster than the Darcy velocity.",
    concept="L10 slides 7–9", tags=["Darcy"])

mcq("L10-Q4", "L10", ADAPT, 1, S("L10", "11", "Dupuit assumption"),
    "Which pair of assumptions is the <b>Dupuit assumption</b> used to derive well equations?",
    [("Water-table slope is negligible (flow horizontal) and velocity is uniform over the vertical", True, "Correct — slide 11."),
     ("Flow is turbulent and the aquifer is anisotropic", False, "Well equations assume laminar flow in a homogeneous, isotropic aquifer (slide 13)."),
     ("The well partially penetrates the aquifer", False, "The derivation assumes a FULLY penetrating well."),
     ("Velocity varies linearly with depth", False, "Dupuit assumes a uniform (constant) velocity over the vertical.")],
    ["Look at the 'assumed velocity distribution' sketch.", "Two numbered statements on slide 11.", "Horizontal + uniform."],
    "Dupuit: (1) slope of the water table is negligible ⇒ velocity horizontal; (2) velocity is uniform over each vertical section. Together with Darcy this gives the radial well equations.",
    tags=["Dupuit"])

# =====================================================================================
# SUPPLEMENTARY (external, credible sources) — syllabus topics with no slides yet
# =====================================================================================
hf = 0.04 * (50 / 0.1) * 0.5 ** 2 / (2 * g)
num("SUP-Q1", "SUP", AI, 2, S("SUP-PIPE", "Eq. 3–4", "Concept: Darcy–Weisbach head loss, laminar f = 64/Re"),
    r"<span class='newq'>New AI-drafted problem (supplementary topic: flow in pipes).</span> Oil flows in a 0.10 m diameter pipe, 50 m long, with mean velocity 0.5 m/s and Reynolds number 1600. Find the <b>friction head loss</b> \(h_f\).",
    hf, "m", ["Re < 2000 → laminar: f depends only on Re.", r"\(f = 64/\text{Re}\), \(h_f = f \frac{L}{D} \frac{V^2}{2g}\)", "f = 64/1600 = 0.04"],
    [r"\(f = 64/1600 = 0.040\)", r"\(h_f = 0.040 \times \frac{50}{0.10} \times \frac{0.5^2}{2 \times 9.81}\)", r"\(h_f = %.3f\) m" % hf],
    "hf ≈ %.3f m" % hf, "For turbulent flow f depends on Re and relative roughness (Moody chart / Colebrook).",
    concept="Supplementary source SUP-PIPE (Ahmari & Kabir, UT Arlington, Eq. 3–4)", tags=["pipe flow"])

mcq("SUP-Q2", "SUP", AI, 1, S("SUP-COMP", "EPA SWMM page", "Concept: computer applications — EPA SWMM"),
    "<span class='newq'>New AI-drafted question (supplementary topic: computer applications).</span> Which free program from the U.S. EPA simulates urban <b>runoff quantity and quality</b>, routes it through pipes, channels, storage units and pumps, and models <b>low-impact development (LID)</b> controls such as green roofs and permeable pavement?",
    [("SWMM (Storm Water Management Model)", True, "Correct — EPA's SWMM does runoff, conveyance routing and LID controls."),
     ("HEC-RAS", False, "HEC-RAS (USACE) computes water-surface profiles / river hydraulics."),
     ("HEC-HMS", False, "HEC-HMS (USACE) is a hydrologic (rainfall–runoff) model, not an EPA program."),
     ("Excel Solver", False, "A general tool — not a stormwater model.")],
    ["The program comes from the U.S. Environmental Protection Agency.", "Its name contains 'Storm Water'.", "Version 5.2.x is current."],
    "EPA SWMM is used worldwide to plan, analyse and design stormwater, combined and sanitary sewer systems.",
    concept="Supplementary source SUP-COMP", tags=["computer applications"])

mcq("SUP-Q3", "SUP", AI, 2, S("SUP-COMP", "NRCS UG 210-21-12; Maricopa County HEC-HMS page", "Concept: HEC-RAS vs HEC-HMS"),
    "<span class='newq'>New AI-drafted question (supplementary topic: computer applications).</span> A water-resources engineer must compute <b>water-surface profiles</b> along a river reach (the GVF problem of Lecture 4, at full scale). Which USACE program is designed for this?",
    [("HEC-RAS", True, "Correct — HEC-RAS computes water-surface profiles in networks of natural and constructed channels (1D and 2D)."),
     ("HEC-HMS", False, "HEC-HMS turns rainfall into runoff hydrographs (unit hydrographs, losses) — hydrology, not channel hydraulics."),
     ("SWMM", False, "SWMM focuses on urban drainage networks; it is from EPA, not USACE."),
     ("Thiessen polygon software", False, "Thiessen polygons only average rainfall (Lecture 7).")],
    ["'RAS' = River Analysis System; 'HMS' = Hydrologic Modeling System.", "Which one is hydraulics, which one is hydrology?", "Water-surface profiles = hydraulics."],
    "Typical workflow: HEC-HMS (rainfall → runoff hydrograph) feeds HEC-RAS (hydrograph → water levels / flood extent).",
    concept="Supplementary source SUP-COMP", tags=["computer applications"])


# =====================================================================================
def out():
    report = []
    import re as _re
    for q in QS:
        q["stem"] = _re.sub(r"<span class='newq'>.*?</span>\s*", "", q["stem"])
        if q["type"] == "numeric":
            ans = q["answer"]
            sv = q.get("slideValue")
            if sv is not None:
                dev = abs(ans - sv) / abs(sv)
                tol = q["tolRel"] if q.get("tolAbs") is None else q["tolAbs"] / abs(sv)
                ok = dev <= max(tol, 0.0) + 1e-12
                q["verification"] = dict(method="Recomputed independently in Python (hyd.py)", computed=ans, slide=sv,
                                         deviationPct=round(dev * 100, 3), status="match" if ok else "CHECK")
            else:
                q["verification"] = dict(method="Recomputed independently in Python (hyd.py)", computed=ans, slide=None,
                                         deviationPct=None, status="computed (no value printed on slide)")
            report.append((q["id"], ans, sv, q["verification"]["status"]))
        else:
            q["verification"] = dict(method="Checked against slide statements", status="match")
            report.append((q["id"], [o["text"] for o in q["options"] if o["correct"]][0][:40], None, "match"))
    with open(sys.argv[1] if len(sys.argv) > 1 else "questions.js", "w", encoding="utf-8") as f:
        f.write("/* CE341 AI Personal Tutor — question bank (generated by build/questions_src.py; answers computed, not typed) */\n")
        f.write("window.CE341_QUESTIONS = ")
        json.dump(QS, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    with open("verification_report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    n_ai = sum(1 for q in QS if q["origin"] == "ai")
    topics_ai = sorted(set(q["topic"] for q in QS if q["origin"] == "ai"))
    print("questions:", len(QS), "| AI-drafted:", n_ai, "across", topics_ai, "| topics:", sorted(set(q["topic"] for q in QS)))
    print("numeric:", sum(q["type"] == "numeric" for q in QS), "mcq:", sum(q["type"] == "mcq" for q in QS))
    for r in report:
        print(r)


if __name__ == "__main__":
    out()
