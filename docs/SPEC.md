# Gradis v2 – Quiz-first study app: specification

Status: version 1.0 is built. This document describes the quiz format and how the app behaves. See `README.md` for running, hosting and adding quizzes.

## 1. Scope

**Kept:** Practice (subjects → quizzes → landing → quiz → result → review), Results history, timers, Study Mode, grades and feedback messages, simple inline maths (`$2.5\ \text{m/s}^2$`, powers and `\times`).
**Dropped:** Notes tab and all notes, Firebase / Live rooms, sound effects and music, all old quizzes and subjects (replaced by the sample subject `Quiz Types`).
**New:** a quiz engine with 12 question types plus a reserved 13th (structured), per-question marks, partial credit, a confidence layer, and installable offline use.

## 2. Quiz file

```
title, description, difficulty, level, topic
timerType: "wholeQuiz" | "perQuestion"     totalTime: seconds
confidence: true | false                    (turns on the confidence layer for every question)
instructions: [text]
questions: [ ... ]
```

Total marks are computed from the questions, so `totalMarks` is no longer typed by hand.

## 3. Question types

Every question has `id`, `type`, `marks`, `question` (text, Markdown and `$maths$`), `explanation`, and optionally `image`, `imageAlt`, `hint`.

| Type | Student does | Extra fields | Marking |
|---|---|---|---|
| `single` | Picks one option (text or image) | `options`, `correct` (index) | Full marks or 0 |
| `multiple` | Ticks several options | `options`, `correct` (indexes), `scoring` | `all`: all-or-nothing. `partial`: +1 per right pick, −1 per wrong pick, floor 0, scaled to marks |
| `truefalse` | Taps True or False | `correct` (boolean) | Full or 0 |
| `fill` | Types into gaps marked `{{1}}`, `{{2}}` | `blanks: [{answers: [...]}]` | Marks split evenly across blanks |
| `short` | Types a word or phrase | `accepted` (list) | Full or 0 |
| `numeric` | Types a number and optionally a unit | `correct`, `tolerance {mode: percent/absolute, value}`, `unit`, `acceptedUnits` | Number within tolerance. Right number, wrong or missing unit: half marks when a `unit` is set |
| `matching` | Pairs left items with right items | `left`, `right`, `pairs [[l,r]]` (the right-hand items are always shown in a mixed order) | Marks split per correct pair |
| `ordering` | Drags items into order | `items`, `correctOrder`, `scoring` | `exact`: full only if perfect. `adjacent`: marks for each correct neighbouring pair |
| `labelling` | Drags labels onto a diagram | `image`, `labels`, `targets [{x, y, answer}]` (x, y are percentages of the image) | Marks split per target. Extra decoy labels are allowed |
| `grid` | Fills blank cells in a table | `columns`, `rows` of cells: `{given}` or `{answer: [...], choices?}` | Marks split per blank cell. `choices` turns a cell into a dropdown |
| `assertion` | Picks A–E | `assertion`, `reason`, `correct` | Full or 0 |
| `structured` | Answers parts (a), (b), (c) | `parts [{label, marks, question, markScheme}]`, `aiMarking: "later"` | For now: student self-marks against the mark scheme. Later: AI marking |
| `code` | Taps blocks into the gaps of a code listing | `code` (gaps `{{1}}`, `{{2}}`…), `blocks` (answers plus decoys), `answers` (one block per gap, in order), optional `language` | Marks split per gap. A block can be used once; list it twice if it is needed twice. Indentation comes from the `code` text |
| `flowchart` | Places shapes and/or types text in a flowchart drawn from data | `nodes`, `edges`, optional `height`, `shapes` | Marks split across every asked item (each shape and each text box) |
| `bugline` | Taps the line(s) of a code listing that hold an error | `code`, `bugs` (line numbers, 1-based), optional `language` | One mark per bug. +1 per right line, −1 per wrong line, never below 0. One bug: a new tap replaces the old one. Several bugs: taps toggle, and the screen says how many there are |
| `bugfix` | Taps the faulty line, then chooses (or types) the corrected line | `code`, `bug` (line number), then `options` + `correct` (index) or `accepted` (typed fixes), optional `language` | Default 2 marks: 1 for the line, the rest for the fix. The chosen fix is previewed in the listing |

**Confidence** is a layer over any question, not a separate type. It is on when the quiz says `confidence: true`.

**Assertion–reason options (fixed for all questions):**
- A – both true, and the reason explains the assertion
- B – both true, but the reason does not explain it
- C – assertion true, reason false
- D – assertion false, reason true
- E – both false

**Normalising answers:** typed answers ignore capitals and extra spaces and accept every listed alternative. Numeric answers accept a decimal comma and ignore spaces inside the number.

## 4. Confidence scoring

Before checking an answer the student picks **Guess / Fairly sure / Certain**. Marks are never changed. A separate **calibration score** is shown on the result:

| | Guess | Fairly sure | Certain |
|---|---|---|---|
| Right | +0.5 | +1 | +2 |
| Wrong | 0 | −1 | −2 |

The result page also lists "Certain but wrong" questions first in review, because those are the misconceptions that matter most.

## 5. Diagram format (for labelling)

- Use an SVG (preferred, it stays sharp) or PNG, placed in `<quiz>images/`.
- `targets` use x and y as percentages (0–100) from the top-left corner, so they stay correct at any screen size.
- The image must carry no text for the labels being tested. The sample `circuit.svg` follows this rule.
- Keep targets at least 12% apart so fingers can hit them.

## 6. Modes

- **Exam:** timer, no hints, answers revealed only at the end.
- **Practice:** immediate feedback after each answer.
- **Study:** explanation shown first, nothing is graded.
- **Review:** every question shows the student's answer, the right answer and the explanation.

## 7. Installable web app

- A web app manifest (name, icons, colours, standalone display).
- A service worker that caches the app, the bundled font, and every quiz and diagram listed in `subjects-manifest.json`, so everything works offline after the first visit.
- Results and progress stored on the device (local storage), with an "export my results" option.
- A version number so updates show a "new version ready" message.
- Must be served over HTTPS to be installable.

## 8. File layout

```
index.html  manifest.webmanifest  sw.js  README.md
css/ (fonts.css, style.css)   fonts/ (DM Sans, OFL licence)   icons/
js/  util.js store.js marking.js screens.js quiz.js events.js main.js
subjects-manifest.json
subjects/<Subject>/quizNN.json  +  images/
docs/SPEC.md
```

## 9. Status

Built and tested in v1.0: all 12 question types, practice / exam / study modes, per-question marks and partial credit, the confidence layer and calibration score, saved results and "continue where you left off", home and results dashboards, installable offline use, and a self-marked structured question.

Not built yet: automatic marking of structured questions (planned AI step), importing results from a file, and sound.

## 10. Open items

- App name and icon (current icon is a placeholder in the app's own style).
- Whether labelling questions should include decoy labels (extra labels that match no target).
- Which AI service will mark structured questions, and whether answers may leave the device.


## 6. Flowchart format

```json
{ "type": "flowchart", "marks": 3, "question": "…",
  "nodes": [
    { "id": "s", "shape": "terminator", "text": "Start", "x": 50, "y": 8 },
    { "id": "d", "shape": "decision", "x": 50, "y": 44, "ask": ["text"], "accepted": ["n > 0", "n > 0?"] },
    { "id": "p", "shape": "process", "text": "Print positive", "x": 22, "y": 70, "ask": ["shape"] }
  ],
  "edges": [ { "from": "s", "to": "d" }, { "from": "d", "to": "p", "label": "Yes", "via": [[22, 44]] } ] }
```

- The drawing is 100 units wide. `x`, `y` are the centre of a node in those units. The height is worked out, or set with `height`.
- `shape`: `terminator` (start/end), `process`, `decision`, `io` (input/output). Default sizes can be changed with `w` and `h`.
- `ask` makes a node part of the question: `["text"]` shows the shape and a box to type in; `["shape"]` shows the text and an empty dashed slot; `["shape","text"]` asks for both. Nodes without `ask` are drawn as given.
- Typed text ignores capitals and spaces. List every accepted wording in `accepted`.
- Edges run from one node to another with a straight or stepped line. For a line that must go around other nodes (a loop back), add `via`, a list of `[x, y]` points to pass through. `label` adds "Yes"/"No" text.

## 7. Code blocks format

```json
{ "type": "code", "marks": 3, "language": "Python", "question": "…",
  "code": "total = 0\nfor i in range({{1}}, 6):\n    total = total + {{2}}\nprint({{3}})",
  "blocks": ["1", "i", "total", "6", "0", "5"], "answers": ["1", "i", "total"] }
```

A gap can hold a short piece of code (`i`) or a whole line (`print("Even")`). Put the gap on its own line with the indentation you want to test.

## 8. Code panel and the error types
All code in the app (code blocks, the two error types, and fenced code written in any question) sits in one panel: a header with the language, line numbers, colours for keywords, input/output words, types, function calls, numbers, strings and comments, indentation kept exactly, and sideways scrolling for long lines (no wrapping). Inline code in text or in options uses the same colours in a lighter style.

Write fenced code in any text field as three backticks, optional language name, a new line, the code, three backticks.

```json
{ "type": "bugline", "marks": 2, "language": "Algorithm",
  "question": "This should add the 5 elements of E. Two lines have an error.",
  "code": "Declare sum As Integer\nLet sum ← 1\n…", "bugs": [2, 5], "explanation": "…" }

{ "type": "bugfix", "marks": 2, "question": "…", "code": "Let i ← 1\nWhile i < 10 Do\n…",
  "bug": 2, "options": ["While i <= 10 Do", "…"], "correct": 0, "explanation": "…" }
```
A typed fix uses `"accepted": ["count ← count + 1", "count = count + 1"]` instead of `options` and `correct`. Typed answers ignore capitals and spaces.

## Diagram questions: `er` and `uml` (v1.37.0)
One engine (`js/qdiagram.js`) draws ER (Chen notation) and UML (class, use-case, sequence, state) diagrams from data. Canvas is 100 units wide; height is cropped to the content (`diagram.h` is required but only a fallback).

```
{ "type": "er" | "uml", "marks": 4, "question": "…",
  "diagram": { "h": 80, "nodes": [...], "edges": [...] },
  "slots": [ { "id": "s1", "options": ["…","…"], "answer": 0 } ],   // fill mode
  "find":  ["nodeOrEdgeId", ...],                                    // OR find mode: tap the wrong parts
  "explanation": "… Watch out: …" }
```
- Node: `{id, shape, x, y, text, w, h}` (x,y = centre). Shapes: `entity weak attr key multi derived rel idrel` (ER), `class actor usecase system state start end life` (UML). Class nodes also take `attrs`, `methods`, `stereo`, `abstract`; lifelines take `len`.
- Edge: `{from, to, label, m1, m2, kind, double, dashed, via, y, id, name}`. `m1`/`m2` are the labels at the from/to ends (cardinality, multiplicity). `kind`: plain, arrow, inheritance, realization, aggregation, composition, dependency, include, extend, msg, return. `y` makes a horizontal sequence message. `double` draws a double line (total participation).
- Fill mode: put `{slotId}` in any text (node text, class line, edge label, `m1`/`m2`), in an edge `kind` (options are relationship names) or in a node `shape` (options are symbol names such as "Key attribute", "Derived attribute"). Tapping a spot shows that slot's options below the diagram.
- Find mode: give tappable edges an `id`; nodes are tappable by their `id`. `name` is the text shown in the answer review. A wrong tap costs a point.

## Draw-from-scratch question: `draw` (v1.38.0)
The learner builds an ER, UML or flowchart diagram themselves (`js/qdraw.js`): pick a shape, tap a grid cell to place it, name it from a label bank, link shapes, then set each link's details. Marking compares structure (shapes, names, links, link details) with the solution; position does not matter. Each missing or wrong item loses its point, each extra shape or link costs a point.

```
{ "type": "draw", "marks": 6, "question": "…",
  "build": { "kind": "er" | "uml" | "flowchart", "rows": 4, "cols": 3,
    "palette": ["entity","rel","attr","key"],            // shapes offered
    "labels": ["Student","Course","Enrolls","Budget"],   // name bank, include distractors; every name different
    "edgeFields": [ {"key":"m1","name":"Label next to {from}","options":["1","N","M"]} ],   // key: m1, m2, label or kind
    "directed": true, "arrow": true,                     // directed: arrow direction is marked; arrow: draw arrowheads (flowcharts)
    "solution": { "nodes": [ {"shape":"entity","text":"Student","c":0,"r":1} ],
                  "edges": [ {"from":"Student","to":"Enrolls","m1":"N"} ] } },
  "explanation": "… Watch out: …" }
```
Palette shapes: entity weak attr key multi derived rel idrel class actor usecase state start end terminator process decision io. In an undirected build (`directed:false`) a link may be drawn either way; m1/m2 follow the ends. A field not given on a solution edge must stay empty (a stray value costs a point). Keep 3 columns for ER and flowcharts; `c`,`r` give the model answer's cell.

## Network, architecture, tree and graph diagrams (v1.39.0)
Same engine as `er`/`uml` (`js/qdiagram.js`), with two more question types, `net` (NETWORK DIAGRAM) and `graph` (TREE / GRAPH), and a third way to ask:
- `order`: `"order": ["A","B","C"]` (node ids). The learner taps nodes in the order they are visited (BFS/DFS, preorder/inorder/postorder, Dijkstra order); a numbered badge appears, and tapping a numbered node takes it and the ones after it back. Marked by position (`"scoring":"exact"` for all-or-nothing). State the tie-break rule in the question (e.g. "alphabetical order").
- New node shapes: `pc server router switch firewall cloud db` (device pictures, text goes under the picture), `layer` (wide box for tiers and layers), `vertex` (circle or ellipse for graph and tree nodes; give `w`,`h` for an ellipse). A node `shape` slot with options "Router", "Switch", "Server", "Firewall", "PC", "Database", "Cloud" lets the learner pick the device (an unfilled slot shows a dashed box with "?").
- Weighted or directed graphs: put the weight in the edge `label` and use `kind:"arrow"` for direction.
- `draw` questions accept these shapes in `palette` (`vertex`, `pc`, `router`, ...) and `kind` "network", "tree" or "graph". For a BST, use undirected links and no edgeFields; the structure alone is marked. For a weighted graph, use `edgeFields:[{key:"label",name:"Weight of the link",options:[...]}]`.

## Table questions: `table` (v1.40.0)
Data tables for trace tables, truth tables, database tables, query results and spreadsheets (`js/qtable.js`). One main table, optional read-only tables above it, optional code panel. Wide tables scroll sideways with the header row and first column kept in view.

```
{ "type": "table", "marks": 5, "question": "…",
  "code": "SELECT …", "language": "SQL",                 // optional code panel above the tables
  "before": [ {title, cols, rows} ],                      // optional read-only tables shown first
  "table": { "title": "Student", "cols": ["ID","Name"], "rows": [["101","Ann"],["{a1}","Ben"]],
             "pk": [0], "fk": [], "sheet": false },
  "slots": [ {"id":"a1","mode":"type","answer":"102"},                          // fill mode: cell exactly "{id}"
             {"id":"p1","mode":"pick","options":["True","False"],"answer":"True"} ],
  "find": ["r2c1"], "tap": "cell" | "row" | "col", "say": "…",                   // OR tap mode, not both
  "explanation": "… Watch out: …" }
```
- Typed answers ignore capitals, extra spaces and quotes, and `10` equals `10.0`; `answer` may be a list of accepted forms. Use `pick` for easy quizzes and `type` for hard ones, or mix them.
- Tap ids (0-based, data rows only): cell `r2c1`, row `r2`, column `c1`. `tap` must match the ids. A wrong tap costs a point.
- `sheet:true` adds column letters and row numbers; `cols` becomes row 1 and `rows` start at row 2. Cells starting with `=` show in code type.
- `pk` / `fk` show PK / FK badges on column headers.
- Real SQL execution is not included. If it is wanted later, bundle sql.js (SQLite in the browser, about 1 MB) and add a "write the query" type.


## SQL questions: `sql` (v1.41.0)
js/qsql.js. The engine (sql.js 1.16, MIT) lives in vendor/sqljs/ and is lazy-loaded when the first sql question is shown; the service worker caches it. Marking is synchronous once loaded: each judgment builds a fresh in-memory database from `q.tables`, runs the learner's text and the model `answer`, and compares by position (see docs/AUTHORING.md). Results are cached per question and text. Answer state is the query string; `R.ui.ran` holds the text of the last Run. Known limit: a very heavy query (huge cross join) can slow the page; WITH RECURSIVE is blocked.

## Highlighting packs and growth curves (v1.42.0)
js/qcode.js: `hlLines(text, lang)` tokenizes a whole listing with one regex per pack (pseudo, js, py, sql, c) and returns one html string per line, so block comments and triple-quoted strings span lines. `hl(t, lang)` is kept for inline code. js/qgrowth.js: type `growth` (SVG chart on a 100-wide viewBox, curves from named base functions). Actions: `grc` (tap curve), `gpt` (tap the graph; x is worked out from the click position), `grn` (nudge). Also fixed in this version: in Study mode the answer slots are now built from the run's own question list (summary pages included), so answers no longer shift by one after a summary page.

## Exec questions (v1.44.0)
js/qexec.js. Marking needs the run result, which is asynchronous (Worker), so results are cached by function name + code; `mainAct` runs the tests first when the current code has no cached result, then continues. Answer state is the code string; `R.ui.exr` is the text of the last Run. The editor is a transparent textarea over a highlighted `pre` (same font and wrapping); `beforeinput` handles auto-indent because Android keyboards do not send reliable keydown events. The worker disables fetch, XMLHttpRequest, WebSocket and importScripts as a best effort; code only ever runs on the learner's own device.

### q.flow (js/qflow.js)
Beat/snapshot timeline. Snapshots (line, tags, cells, cur, done, edges) are cumulative; transitions are diffs animated with requestAnimationFrame tweens and a run token. Liquid = polyline overlay animated by stroke-dashoffset; shape fill = cloned shape painted with a linear gradient along the incoming arrow direction (soft front), plus two outline streams from the entry point to the exit point. Diagrams are drawn read-only by diaUI (dmDia). Replaces the older q.demo player (removed in v1.48.0).

### trace (js/qtrace.js, vendor/acorn)
exec questions with `trace`: acorn parses the learner's code and a logging call (`__t(line, {name:()=>name})`, `__c(...)` around loop and if tests) is added after each simple statement without moving any line. The marked-up code runs in a Worker (network off, time limit, step cap) which records {line, variables, cond, printed}. trBuild turns that into a q.flow-style object (code, table, beats) shown through flowCard; flCur() returns the question's own q.flow or the recording stored in R.ui.xf (keyed by question).
