# GRADIS Pedagogical Specification (GPS v1.0)

| Field | Value |
| --- | --- |
| **Document ID** | `GPS-1.0` |
| **System Scope** | GRADIS Interactive Lesson Engine (`js/brilliant.js`), Exam/Drill Engine (`js/quiz.js`), Interactive Labs, and Curriculum JSON (`subjects/*/*.json`) |
| **Target Engine Baseline** | GRADIS `v2.6.28+` (Offline-First PWA / Grastella Ecosystem) |
| **Target Audience** | True beginners (zero prior programming/STEM intuition) progressing to exam mastery (GCE A-Level / University Engineering) and independent software construction |
| **Enforcement Level** | Mandatory for all lesson authoring, quiz authoring, and engine rendering behavior |

---

## 1. Foundational Pedagogical Laws

Every lesson, question, and interactive canvas in GRADIS must obey six non-negotiable instructional laws grounded in Cognitive Load Theory (Sweller), PRIMM (Sentance), Semantic Waves (Maton / Raspberry Pi Foundation), Schulte's Block Model, and 4C/ID (van Merriënboer):

1. **No Cold Drops (Advance Organizer Law):** A learner must never encounter a new block, symbol, or algorithmic pattern in a puzzle before a dedicated **Concept Briefing** explains *what* it is, *what problem* it solves, and *how* it connects to previously learned tools.
2. **One New Element Per Screen (Cognitive Load Law):** Never introduce two new concepts, or simultaneously introduce new syntax *and* an unfamiliar problem domain, on the same beat. Use a familiar visual world to teach a new concept; use a familiar concept to tackle a new domain.
3. **Read Before You Write (PRIMM Law):** Beginners must **Predict**, **Run**, and **Investigate** working code before being asked to **Modify** it, and must modify scaffolded code before **Making** a solution from scratch.
4. **Unpack Down, Repack Up (Semantic Wave Law):** Every lesson must start in plain English, unpack into a concrete visual model (e.g., Street Grid, Soft U-Cups, Memory Boxes), and explicitly **repack upward** into real pseudocode/code blocks—explicitly naming where the metaphor ends.
5. **Zero Visual-Guessing Passes (Construct Validity Law):** A learner must not be able to pass a screen purely by clicking the only available UI blocks or following visual cues without understanding the prompt. Prompts must stand on their own, and inputs/banks must require deliberate choice.
6. **Exhaustive Visual Feedback (No Silent Failures Law):** When an exercise tests multiple scenarios (e.g., normal case + empty/edge case), the engine must **visibly execute and animate every scenario in sequence**—whether earlier scenarios pass or fail—so the learner directly witnesses *where* and *why* their logic generalizes or breaks.

---

## 2. Canonical 6-Stage Lesson Architecture

Each concept in a chapter is delivered as a single focused **5–8 minute lesson** composed of **6 mandatory stages** (6–9 beats total). Lessons must not bundle multiple major concepts into one file (e.g., *Variables*, *Updating Variables*, and *Swapping Variables* are distinct concepts, not one mega-lesson).

### Stage-by-Stage Blueprint

| Stage | Beat `kind` | Pedagogical Role | Learner Action | Text & Load Cap |
| --- | --- | --- | --- | --- |
| **1. Concept Briefing** | `intro` | Frame the goal, expose the limitation of prior tools, and preview the new block/syntax | Reads framing card and taps `CONTINUE` | Max 3 short bullets; max **1** new term introduced |
| **2. Guided Demonstration** | `explore` / `stepper` / `cmem` | Build the **notional machine** via a subgoal-labeled worked example | Steps through or plays a tiny 2–5 line working example | Max 2 sentences of prompt; subgoals labeled in plain English |
| **3. Predict & Trace** | `check` (pre-run) + `explore` | Force active mental simulation before execution | Commits to a prediction on a specific input, then sees the live trace | 1 Context sentence + 1 Task sentence |
| **4. Faded Scaffold** | `construct` (pre-filled/faded) / `code` / `bugfix` | Bridge reading to writing while keeping syntax load near zero | Fixes 1 bug, fills 1–2 missing slots, or reorders scrambled blocks (Parsons) | Starter pre-loaded with 50–70% of solution |
| **5. Independent Build + Stress Test** | `construct` / `pseudo` / `exec` | Test genuine algorithmic construction across varied inputs | Builds solution from a bank containing **distractor blocks**; watches **all cases** animate | Explicit start state, goal state, and all test cases named in prompt |
| **6. Verification & Transfer** | `check` (QLC / EiPE / Far Transfer) | Prove conceptual understanding without visual crutches | Answers 1 question about *why* their solution worked or transfers it to a non-map domain | Zero map/visual crutches; misconception-mapped options |

### Beat Authoring Limits
* **Reading level:** Plain, concrete English (8th-grade readability). Use active verbs (*stores, checks, overwrites, repeats*) rather than passive jargon (*instantiates, performs iterative evaluation*).
* **Sentence budget:** Maximum **2–3 sentences** per beat prompt, strictly split into **Context** (what exists right now) and **Task** (what the learner must do or answer).
* **Terminology rule ("Need Before Name"):** Let the learner *experience* the need for a concept (e.g., losing a drink when pouring directly between two cups) *before* naming it (`temp` variable).

---

## 3. Question Taxonomy, Sequencing & Anti-Guessing Rules

### 3.1 Schulte's Block Model Coverage Matrix

Every chapter's combined Lesson Track + Exam Quiz Track must sample across **all three cognitive dimensions**—not just syntax recall or single-line tracing.

| Scale | **Text Surface** (Structure & Syntax) | **Program Execution** (Runtime Tracing) | **Function / Purpose** (Goal & Why) |
| --- | --- | --- | --- |
| **Atom** *(1 line)* | Identify valid syntax or operator meaning (`single`, `fill`) | State variable value immediately after 1 line (`numeric`, `cmem`) | Explain *why* a boundary uses `>` instead of `>=` (`check`) |
| **Block** *(1 loop / branch)* | Identify which lines belong inside a loop/branch (`bugline`, `code`) | Count iterations or trace path through a loop (`check`, `stepper`) | State the single subgoal accomplished by a loop block (`single` EiPE) |
| **Relational** *(2+ interacting blocks)* | Identify which variable links two blocks (`matching`, `code`) | Predict effect of swapping two lines or nesting loops (`check`, `bugfix`) | Explain how two variables/blocks cooperate (e.g., `temp` + overwrite) |
| **Macro** *(whole algorithm)* | Map inputs, outputs, and flowchart structure (`flowchart`, `ordering`) | Trace whole algorithm on normal + edge cases (`pseudo`, `exec`, `construct`) | Describe in plain English what problem the algorithm solves (EiPE) |

**Minimum Chapter Distribution Mandate:** At least **30%** of checks in every chapter must test **Function / Purpose** (column 3), and at least **25%** must operate at the **Relational** or **Macro** scale (rows 3–4).

---

### 3.2 Mandatory Question Progression ("What to Ask Next")

Within a lesson or quiz sequence, questions must climb this 6-step ladder. Never jump from Step 1 straight to Step 6.

1. **Trace / Predict (Atom $\rightarrow$ Block Execution):** *"Starting with `bag = 2`, which tile does the courier stop on?"*
2. **Contrast / Break-It (Relational Execution):** Show two candidate snippets (or one buggy order) and ask *which* fails on an edge case and *why*.
3. **Explain in Plain English — EiPE (Block $\rightarrow$ Macro Function):** Present a short, clean visual-block snippet with neutral names and ask *"What overall job does this algorithm perform?"*
4. **Scaffolded Construction (Parsons / Gap-Fill):** Reorder scrambled blocks (including 1–2 distractors) or complete 1 missing condition/line.
5. **Modify / Debug (Targeted Transfer):** Given a working algorithm, alter one constraint (e.g., *"Skip house 2"* or *"Stop when battery hits 10%"*).
6. **Build + QLC (Independent Mastery):** Build from a clean bank with distractors, pass all animated test cases, then immediately answer a **Question About the Learner's Own Code (QLC)**.

---

### 3.3 The 6 Anti-Guessing Question Rules

1. **The "Hide the Visual" Test:** Cover the map, cups, or block tray and read only the prompt text. If the learner cannot tell **(a)** the exact starting state, **(b)** the exact goal state, and **(c)** every constraint or edge case, the prompt fails QA and must be rewritten.
2. **Explicit Context / Task Separation:** Every prompt must visibly separate setup from instruction:
   * *Bad:* `"Deliver all packages using a loop!"`
   * *Good:* `"Your courier will run on **two streets**: Street 1 has **3 packages** and Street 2 has **0 packages**. Build **one** algorithm using a **while** block so it delivers every package on Street 1 and stops safely at the Depot on Street 2 without dropping a lost package."`
3. **Mandatory Distractor Blocks:** A `construct` or `code` block bank must **never** contain only the exact blocks needed to solve the problem. Include **1–3 plausible distractors** (e.g., wrong loop type, extra turn direction, off-by-one repeat count) so every placement reflects a deliberate decision.
4. **Misconception-Driven MCQ Options:** Every wrong answer in a `check` or `single` question must represent a real novice misconception—never random filler.
   * *Example (`FOR row ← 1 TO 3` nested with `FOR col ← 1 TO 4`):*
     * `12` — Correct ($3 \times 4$).
     * `7` — Additive misconception ($3 + 4$, treating nested loops like sequential loops).
     * `4` — Inner-only misconception (ignoring the outer multiplier).
     * `3` — Outer-only misconception (counting outer passes instead of inner actions).
5. **Per-Option Diagnostic Feedback (No Generic "Try Again"):** Feedback must follow the 3-part diagnostic model:
   * **What happened** (why the chosen option is wrong/right),
   * **The underlying rule** (the mental model correction), and
   * **What to check next** (a concrete next move without giving away the answer).
6. **Domain Decoupling in Final Checks:** At least one check at the end of every lesson must use a **different real-world context** than the lesson's visual toy (e.g., taught `WHILE` on the Street Grid $\rightarrow$ verify `WHILE` on an ATM PIN retry loop or a water tank fill loop).

---

## 4. Multi-Scenario Execution & Visual Feedback Contract

This section specifies mandatory runtime behavior in `js/brilliant.js` for all multi-case interactive exercises (`construct`, `explore`, `pseudo`, `exec`).

### 4.1 Sequential All-Case Execution Protocol

When an exercise defines `cases.length > 1` (e.g., *Case 1: 3 Packages*, *Case 2: 0 Packages*):

1. **Always Run Every Case:** Clicking **Run** must **always** execute and visibly animate **every case in order** (`Case 1` $\rightarrow$ `Case 2` $\rightarrow \dots \rightarrow$ `Case N`), **regardless of whether Case 1 passes or fails**.
   * *Rationale:* If Case 1 fails and Case 2 is skipped, the learner never sees whether their logic worked on the other boundary. If Case 1 passes and Case 2 fails silently in text, the learner misses the visual causal moment where the bug occurred.
2. **Per-Case Live Visual Transition:**
   * The map header highlights the currently animating case tab with a live pulse badge (`RUNNING`).
   * Upon finishing Case $k$, the engine marks that case tab `✓` (green) or `✗` (red), displays a **900 ms** visual hold on the final frame (showing the exact delivered pins, crash cone, or red `Package lost!` burst), and then automatically advances to Case $k+1$.
3. **Final Case-by-Case Scorecard:** After the final case finishes animating, the feedback area displays a structured scorecard summarizing **every** case:
   * `Case 1 (3 Houses): ✓ All 3 delivered`
   * `Case 2 (0 Houses): ✗ Package lost at (0,0) — DELIVER ran before checking if remaining > 0`
   * Clicking any case tab after a run immediately replays or inspects that specific case's final state without erasing the scorecard.
4. **Strict Pass Gate:** The beat unlocks (`done = true`) **only** when **100% of cases pass** *and* any required structural rule (e.g., `struct: "while"`) is satisfied. If all cases pass functionally but violate the structural rule, the animation still completes cleanly and the feedback explicitly praises the working route while guiding the learner to refactor with the target structure.

### 4.2 Causal Error Diagnostics

Runtime failure messages must never state only *what* failed ("Wrong order"). Every failure message must state:
1. **Exact location & trigger:** Which line/block fired and on which tile/variable.
2. **Exact computer behavior:** Why the machine obeyed literally (reinforcing the notional machine).
3. **Actionable fix direction:** What structural change prevents it.

---

## 5. JSON Schema Contract (`v2.6.28` Engine Extensions)

All new and rewritten lesson files (`subjects/<Subject>/cXXlYY.json`) must conform to the following beat schemas.

### 5.1 Stage 1 — Concept Briefing Beat (`kind: "intro"`)

```json
{
  "kind": "intro",
  "badge": "NEW CONCEPT",
  "title": "Repeating Without Knowing the Count",
  "goal": "Use a **while** loop to repeat actions until a condition stops being true.",
  "why": "A **repeat 3** block breaks the moment a street has 5 houses — or 0 houses. You need a loop that checks the street before every move.",
  "previewCode": "WHILE remaining > 0 DO\n  MOVE forward\n  DELIVER\nEND WHILE",
  "previewLang": "pseudo",
  "keyIdea": "A **while** loop checks its condition **before** each pass. If the condition starts FALSE, the body runs **0 times**."
}
```

### 5.2 Diagnostic Micro-Check Beat (`kind: "check"`)

```json
{
  "kind": "check",
  "blockModel": "block-execution",
  "role": "predict",
  "question": "A courier starts at the Depot with **0 packages** and runs the algorithm below.\n\n```pseudo\nWHILE bag > 0 DO\n  MOVE forward\n  DELIVER\nEND WHILE\n```\n\nHow many times does the courier move forward?",
  "options": [
    "0 times — the check fails before the first move",
    "1 time — it moves once, then stops",
    "Forever — it gets stuck in an infinite loop",
    "It crashes with a syntax error"
  ],
  "correct": 0,
  "optionFeedback": [
    "Exactly right. Because **while** tests `bag > 0` *before* entering the loop, `0 > 0` is FALSE immediately, so the body runs 0 times.",
    "Careful — you are thinking of a **post-test** loop (`repeat ... until`). A **while** loop checks `bag > 0` *before* moving, not after.",
    "An infinite loop only happens when the condition stays TRUE forever. Here `bag` starts at 0, so `bag > 0` is FALSE on the very first check.",
    "The syntax is completely valid; the computer simply evaluates `0 > 0` as FALSE and skips straight past `END WHILE`."
  ],
  "explanation": "A **while** loop is a **pre-test** loop: it guards the entrance, so when the starting condition is FALSE, the body executes 0 times."
}
```

### 5.3 Multi-Scenario Build Beat (`kind: "construct"`)

```json
{
  "kind": "construct",
  "title": "One Algorithm for Two Streets",
  "context": "Your courier will be tested on **two streets**: Street 1 has **3 glowing houses** in a straight line ahead, and Street 2 has **0 glowing houses**.",
  "task": "Build **one** algorithm using a **while** block so the courier delivers every package on Street 1 and stays safely at the Depot on Street 2.",
  "struct": "while",
  "runAllCases": true,
  "required": true,
  "cases": [
    { "label": "Street 1 (3 houses)", "gridSize": 4, "depot": [0, 0], "startDir": 0, "targets": [[1, 0], [2, 0], [3, 0]], "bag": 3 },
    { "label": "Street 2 (0 houses)", "gridSize": 4, "depot": [0, 0], "startDir": 0, "targets": [], "bag": 0 }
  ],
  "bank": [
    { "kind": "ctrl", "ctrl": "while", "cond": "bag_gt_0", "kw": "while", "label": "remaining > 0" },
    { "kind": "ctrl", "ctrl": "repeat", "times": 3, "kw": "repeat 3", "label": "" },
    { "kind": "act", "id": "move_f", "kw": "MOVE", "label": "forward" },
    { "kind": "act", "id": "drop", "kw": "DELIVER", "label": "package" },
    { "kind": "act", "id": "turn_r", "kw": "TURN", "label": "right" }
  ],
  "postQlc": {
    "question": "In the solution you just built, what prevented a **Package lost!** error on Street 2?",
    "options": [
      "The `while remaining > 0` check was FALSE at the Depot, so `DELIVER` never ran",
      "The courier drove to the end of Street 2 and skipped empty houses automatically",
      "The `DELIVER` block automatically disables itself when the street is empty"
    ],
    "correct": 0,
    "optionFeedback": [
      "Spot on. Your `while` condition guarded the loop body before any move or drop could run.",
      "Computers never skip steps automatically — check Street 2's trail: the courier never left the Depot.",
      "`DELIVER` always tries to drop a package when reached; only your `while` guard stopped it from running."
    ]
  }
}
```

---

## 6. Comprehension Verification & Mastery Gates

Completing a lesson screen proves **exposure**, not **understanding**. GRADIS enforces four distinct verification layers that feed directly into the Mastery Store (`js/store.js`) and Mustella's Understanding/Readiness meters:

| Gate | Timing | Mechanism | What It Proves |
| --- | --- | --- | --- |
| **Gate 1: Inline QLC** | Immediately after a `construct` / `pseudo` build | 1 targeted question about the learner's own solution (`postQlc`) | Learner did not pass by visual guessing or brute-force clicking |
| **Gate 2: Near Transfer** | Final beat of the lesson | Unscaffolded check or mini-build with a new twist and distractor blocks | Learner can reproduce the concept without step-by-step hints |
| **Gate 3: Far Transfer** | Chapter Exam Quiz (`cXXqYY.json`) | Same concept tested in a **new domain** (e.g., banking, sensors, grades, C memory) + EiPE + Debugging | Concept is decoupled from the lesson's visual toy metaphor |
| **Gate 4: Delayed Interleaved Recall** | 3–7 days later (Mistake Vault / Mixed Drill / Mustella Replan) | Interleaved mix of `IF`, `FOR`, `WHILE`, `REPEAT...UNTIL`, and `SWAP` without chapter labels | Learner can **select the right tool** from scratch under exam conditions |

### Mastery Status Definitions
* **Exposed:** Finished the lesson beats (does **not** count as mastered).
* **Understood (Short-Term):** Passed Lesson + Gate 1 QLC + Gate 2 Near Transfer.
* **Mastered (Exam-Ready):** Passed Gate 3 Far Transfer ($\ge 75\%$) **and** Gate 4 Delayed Interleaved Recall without stubborn misses.

---

## 7. Long-Term Project Progression (The 5-Level 4C/ID Ladder)

To eliminate the **"Toy-Exercise Cliff"**—where students solve dozens of bite-sized blocks yet freeze when building real software—every GRADIS programming curriculum follows a **5-Level Whole-Task Spiral**:

| Level | Curriculum Window | Whole-Task Deliverable | Support Provided (Fading Schedule) | Core Engineering Skill Built |
| --- | --- | --- | --- | --- |
| **Level 1: Micro-Mechanics** | Chapters 1–2 | Visual block worlds (Delivery Grid, Soft U-Cup Swap) | High: `intro` + worked demo + multi-case animation + QLC | Literal execution, control flow, state preservation |
| **Level 2: Combined Mini-Systems** | Chapters 3–4 | 15–30 line algorithms in Pseudocode Lab (e.g., Grade Analyzer, ATM PIN Guard, Search & Filter) | Medium: Subgoal outline given; learner implements 2–3 subgoals | Combining loops + branching + arrays + edge-case guards |
| **Level 3: Guided Decomposition** | Chapters 5–6 | Multi-function programs (3–5 functions: e.g., Student Record Lookup, Shopping Cart Calculator) | Low-Medium: Function signatures & data flow diagram given; learner builds & unit-tests each module | Top-down decomposition (**Input $\rightarrow$ Transform $\rightarrow$ Output**), parameter passing, tracing call stacks |
| **Level 4: Feature Extension & Debugging** | Chapters 7–8 | Real imperfect codebase (60–120 lines in Pseudocode / JS / C): fix 2 relational bugs + add 2 new features | Low: Failing test suite + requirements spec only | Reading unfamiliar code, maintaining invariants, pointer/memory safety |
| **Level 5: Independent Capstone** | End of Track | Complete real-world tool from a plain-English spec (e.g., Mini School DB in C, Timetable Validator, Inventory Tracker) | Minimal: Spec sheet + self-test rubric + architecture QLC review | Full problem decomposition, data-structure choice, edge-case test design |

### Spiral Integration Rule
Every chapter after Chapter 1 must contain at least **one Integrative Capstone Beat** that forces the learner to combine the **new concept** with **at least two concepts from prior chapters** (e.g., Chapter 2's variables + Chapter 1's `while` loop + `if` guard).

---

## 8. Pre-Publish Quality Assurance (QA) Gate

No lesson or quiz JSON may be merged into `subjects/` until it passes all 10 checks below:

| # | Audit Check | Pass Criterion |
| --- | --- | --- |
| 1 | **Concept Framing** | Lesson opens with a `kind: "intro"` beat stating Goal, Why, and Preview before any exercise. |
| 2 | **Hide-the-Visual Test** | Every prompt is 100% unambiguous when read as plain text without viewing the map or block bank. |
| 3 | **Context / Task Split** | Every prompt is $\le 3$ short sentences clearly stating start state, goal state, and constraints. |
| 4 | **PRIMM Order** | Learner predicts/traces a working example *before* building from scratch. |
| 5 | **Distractor Presence** | Every `construct` / `code` bank includes $\ge 1$ plausible distractor block. |
| 6 | **All-Case Animation** | Every multi-case exercise sets `runAllCases: true` and explicitly names all test scenarios in its prompt. |
| 7 | **Per-Option Feedback** | Every `check` beat provides custom `optionFeedback[]` naming the misconception for each wrong choice. |
| 8 | **QLC / EiPE Gate** | Lesson includes at least 1 post-build QLC or Plain-English purpose check without visual crutches. |
| 9 | **Semantic Repacking** | Visual metaphors (cups, maps) are explicitly mapped back to `lkCodeBlocksHtml` pseudocode before lesson end. |
| 10 | **Option Shuffling** | No MCQ relies on positional wording ("All of the above", "Both A and B") since options randomize per session. |