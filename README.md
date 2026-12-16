---
title: "CE341 AI Personal Tutor — README"
---

# CE341 AI Personal Tutor — README

**Course:** CE341 Water Resources Engineering · Taibah University, Dept. of Civil Engineering · Fall 2026/2027 · Instructor: Dr. Sultan Salamah
**Student:** NAJEEB SALEH ALJOHANI · ID 4200286 · Section M1 (individual project)

## 1. How to launch

1. Unzip `CE341_AI_Tutor_NajeebAljohani.zip` anywhere (keep the folder structure).
2. Double-click **`index.html`**. It opens in the browser and works **fully offline** — no installation, no internet, no account, no API key.
3. Recommended browser: **Google Chrome** (or Microsoft Edge). Read-aloud uses the browser's built-in voice.
4. Optional online copy: the same app is published as a private web link (shared on request).

Progress is saved automatically in the browser (local storage) after every answer and restored when the tutor is closed and reopened on the same device and browser.

## 2. Required software

Any up-to-date web browser (Chrome/Edge recommended). Nothing else. All libraries (KaTeX for equations) and fonts are bundled inside the folder.

## 3. Mandatory features (handout §5)

| # | Requirement | Where in the app |
|---|---|---|
| 1 | Course library | **Library**: all 11 lecture PDFs + syllabus, indexed by topic with slide ranges; every entry shows lecture, slide number, syllabus week and textbook chapter and opens the exact slide. Slide-by-slide notes cover image-only slides. Duplicate files removed (complete version kept). |
| 2 | Question bank | **58 verified questions** on 12 topics (lectures 0–10 + supplementary); 37 numerical / 21 multiple-choice; **15 AI-drafted** questions across 11 topics; each labelled with source, origin and correct answer. |
| 3 | Study interaction | **Practice**: choose topics, difficulty and type; submit answers; 3-level hints; worked solution; "Try this question again"; conceptual and numerical questions. |
| 4 | Two study styles | **Guided practice (Try → Hint → Fix)**, **Quiz mode** (timed, no hints, feedback at the end) and **Mistake clinic**. |
| 5 | Feedback & accuracy | Explains why the chosen option is right/wrong; numerical answers show key steps, units, the accepted tolerance (±2 % unless stated) and unit-slip warnings. Every answer shows how it was verified. |
| 6 | Learning dashboard | **Dashboard**: attempts, accuracy, accuracy by topic, strongest/weakest topic, confidence matrix, trend, recent activity. |
| 7 | Recommendations & saved progress | Next topic chosen from actual results (low score, recent errors, confident-but-wrong answers, untried questions) with the slides to review; progress restored after closing/reopening. |

**Distinctive teaching approach — Try → Hint → Fix.** *Try:* the student states “I'm sure / Not sure” before submitting, so the tutor separates real knowledge, lucky guesses and **misconceptions** (sure but wrong). *Hint:* a 3-step ladder — idea → equation → first step — before the full solution. *Fix:* wrong answers return three questions later and enter the **Mistake clinic** until answered correctly twice in a row.

## 4. Optional features (handout §7)

Five hydraulic calculators that follow the lecture equations (Manning / normal depth, critical depth & specific energy, hydraulic jump, wells, return period & risk — prefilled with worked examples); 40 flashcards of key equations; **Ask the course** — an offline source finder that answers from the slides and topic index with lecture/slide citations and says clearly when the material has no sufficient evidence; read-aloud; personalisation (hints on/off, explanation depth, quiz time, confidence prompt, two colour themes — *Channel blue* or *Coconut & walnut* — each with light/dark mode, lecture status); progress backup/restore.

## 5. Accuracy and verification

Every numerical answer was **computed by a Python script** (not typed by hand) and compared with the value printed on the instructor's slide; all 24 answers that have a value printed on the slide match it (largest difference 0.37 %). Answers to new (AI-drafted) and practice problems were computed with the same lecture equations. The student reviews every answer in the app and ticks “I checked this answer myself” (the Question bank page counts them). Supplementary topics with no slides (pipe flow, storm-water management, runoff hydrographs, computer applications) link only to free, credible sources (FHWA, USDA-NRCS, U.S. EPA, USACE, university open courseware) and are labelled *Supplementary*.

## 6. Folder structure

`index.html` (start here) · `assets/` (app code, styles, fonts) · `data/` (library index, question bank, flashcards) · `library/` (instructor's lecture PDFs and syllabus) · `vendor/katex/` (equation rendering) · `docs/` (README, question bank, AI-use statement) · `verification/` (the Python script that computes and checks every numerical answer, and its report).

## 7. Known limitations

- Progress is stored per browser and device (by design, as allowed by the handout); clearing browser data or using a private window erases it — use **Back up progress** to keep a copy.
- “Ask the course” is keyword retrieval over the course material, not a generative AI model; it cites sources but does not compose new explanations.
- Opening a PDF at a specific slide depends on the browser's PDF viewer (works in Chrome/Edge).
- Every lecture starts as *Upcoming*, as for a new student; each user can mark lectures as Covered or Current in Preferences. Until at least one is marked, “Covered so far” practises all lectures.
- Lecture 10, slide 31 uses r = 0.3 m for a well of 30 cm **diameter**; the tutor's question uses the verified part (a) and notes the discrepancy.
- Course PDFs are the instructor's material for class use only and are not published publicly.
