# Writing quizzes for Gradis (rules)

## Trick and difficulty
Every quiz is tricky. Difficulty is the amount of trick:
- **Easy**: one light, fair trap (a near-miss option, a symbol that is easy to swap).
- **Medium**: traps plus boundary cases (zero, equal values, "from 3 to 7 inclusive").
- **Difficult**: several traps per question, several steps of reasoning, and error-finding in code.
Tricks are about the idea, never about wording. One defensible answer per question, and the explanation names the trap.

## Options
- Options in a multiple-choice question are within about 20% of each other in length. The right answer is not systematically the longest or the shortest.
- Wrong options are real mistakes people make. Same grammar and style for all options.

## Code
- Use the code panel for any listing: fenced code in text, `code`, `bugline`, `bugfix`.
- Error questions: one clear fix per faulty line. Use realistic bugs: counter not increased, sum starting at 1, product starting at 0, `<` for `<=`, missing base case, wrong loop end, swapped `DIV`/`MOD`.
- Compute every trace and number in code. Never by hand.

## Summary pages (v1.10.0)

A summary is a page between quizzes, shown **only in Study mode** (Practice and Exam skip it). It prepares the questions that follow.
- File `subjects/<Subject>/sumNN.json`, listed in the manifest `quizzes` array just before the first quiz it prepares: `{"kind":"summary","title","intro","builds","at","blocks":[{"kind","title","body" or "items"}]}`.
- Block kinds: `remember`, `formula`, `dont` (Don't forget), `hint`, `format` (The format of), `example`. Maths with `$...$`, code with backticks or fences.
- One summary covers a whole group of quizzes (all the trig formulae once, before the first sin question). Never repeat: a later page is written only if it adds something new, and `builds` names the earlier page it builds on. A single very hard quiz may get its own page.
- `at` (default 1): the question number the page appears before (inside that quiz).
- Not graded, not counted as a question. Study mode has a Previous button; Practice and Exam can go back to review a checked question read-only.

## Maths questions (v1.9.0)

Write maths between dollar signs (`$x^2$`, `$$\frac{a}{b}$$`); it is drawn with KaTeX.

- `math` — typed answer on a maths keypad, marked by **equivalence** (`(x-1)(x+1)` = `x^2-1`). Fields: `answer` (text, e.g. `"x^2-1"`), optional `accepted` (more forms), `form` (`"expanded"` or `"factorised"`: the form is checked too), `set: true` (answer is a list of numbers such as `"2, -3"`, order free, partial marks), `keys` (keypad keys to show). Typed syntax: `^` power, `/` fraction, `sqrt(`, `cbrt(`, `ln(`, `log(` (base 10), `log_2(x)`, `sin(`, `pi`, `e`, `abs`/`|x|`, `y=` prefixes are ignored, equations compare up to a constant factor.
- `stepline` — a worked solution (`steps`: TeX strings, optional `labels`); tap the faulty step(s) (`bugs`: step numbers).
- `stepfix` — tap the faulty step (`bug`), then choose the replacement step (`options` TeX, `correct`). Marks: 1 for the step, the rest for the fix.
- Every tricky maths question still gets a "Watch out:" sentence (sign errors, lost ±, domain limits, chain rule...).

## Notes in Practice mode

Give every quiz and every summary file the same `"chapter"` text (for example `"chapter": "Tenses"`). In Study mode the summary pages appear between questions as before. In Practice mode a **NOTES** button appears on each question and opens every summary of that chapter seen so far (so the forms are always at hand, even in quizzes that have no summary of their own). Exam mode never shows notes. Quizzes without a `chapter` only show the summaries placed just before them.

## Subject options in `subjects-manifest.json`

Besides `description`, `color`, `dark`, `icon` and `quizzes`, a subject can have:

- `"sample": true` — shows a SAMPLE tag and lists the subject under SAMPLES at the bottom of the Subjects tab (use it for demo content such as *Quiz Types*).
- `"hidden": true` — leaves the subject out of the Subjects tab entirely (its files stay in the manifest).
- `"chapters": { "Chapter 1": "Introduction to algorithms", "Chapter 2": "Flowcharts" }` — optional names for chapters. The key is the chapter text of the quizzes (their `"chapter"` field, or the title before "Quiz N"). The name shows under the chapter heading and on the Continue card. Chapters you leave out keep their plain title.

## Master book (optional, one per subject)

A master book is a reference book for a subject: one markdown file, opened from a blue **MASTER BOOK** button at the bottom of the subject's quiz list. A subject with no book shows no button.

To add one, write the file and name it on the subject in `subjects-manifest.json`:

```json
"FUNDAMENTALS OF ALGORITHMS": {
  "book": "subjects/FUNDAMENTALS OF ALGORITHMS/master-book.md",
  "quizzes": [ ... ]
}
```

What the reader understands:

| Markdown | Shown as |
|---|---|
| `# Title`, then one line | the title and subtitle in the book's header |
| `## 1. Section` | a tappable section row (the number is optional); sections open and close |
| `### Sub-heading` | a sub-heading inside the section |
| paragraphs, `- ` bullets, `1. ` lists | text and lists |
| `\| a \| b \|` tables with a `\|---\|---\|` line | scrollable tables |
| a fenced block tagged `pascal` | a code panel with colours and line numbers (`text` is labelled Pseudocode) |
| `**bold**`, `` `inline code` `` | bold and code, also inside tables and lists |
| a paragraph starting `**Trap:` or `**Traps:` | a yellow warning box |

The book has a search box that filters its sections. The file is saved for offline use when the app installs, so a book you add or change needs a new `VERSION` in `sw.js`, like any other file.

## ER and UML diagram questions
See the "Diagram questions" section of SPEC.md. Authoring rules: keep options of a slot similar in length; put the trap in the question text (direction of an arrow, which end the diamond sits on, which side a cardinality label counts); end each explanation with "Watch out:". Samples: Quiz Types / "ER diagrams" and "UML diagrams".


## Write-the-query questions: `sql` (v1.41.0)
The learner types SQL; the app runs it on the question's tables (SQLite in the browser, vendor/sqljs) and compares the result with the model query's result. Works offline.

```json
{"type":"sql","marks":3,"question":"List the names of students who scored more than 60, highest first.",
 "tables":[{"name":"Student","cols":["id","name","score"],"rows":[[1,"Ann",72],[2,"Ben",50]],"pk":[0]}],
 "answer":"SELECT name FROM Student WHERE score > 60 ORDER BY score DESC",
 "ordered":true,
 "explanation":"... Watch out: ..."}
```
- `tables`: one or more (name, cols, rows; `pk`/`fk` show badges). Names and columns are simple words. Numbers stay numbers, text stays text.
- `answer`: the model query. `ordered:true` only when the question asks for an order; otherwise rows may come back in any order. Column names and aliases do not matter, values and column order do.
- `verify`: for INSERT / UPDATE / DELETE questions. Any statements are allowed, then this SELECT is run on the learner's database and on the model's, and those results are compared.
- Without `verify`, only one SELECT (or WITH ... SELECT) is accepted. WITH RECURSIVE is blocked.
- `words`: extra keyword chips (for example "LIKE", "HAVING"). `starter`: text the box starts with.
- Check every question by running the model query and at least one tempting wrong query; make sure they differ.

## Code languages and highlighting (v1.42.0)
`language` on any code question (`code`, `bugline`, `bugfix`, `table` with `code`) picks the colour pack and the label: JavaScript (also JS, TypeScript), Python, SQL, Java / C / C++ / C# (one pack), anything else (Algorithm, Pseudocode) uses the pseudocode pack. Block comments and multi-line strings colour correctly across lines; `{{1}}` gaps still work. Sample: "Reading code in other languages".

## Growth-curve questions: `growth` (v1.42.0)
A graph of cost against input size n for Big-O questions. Three ways to ask (exactly one):
```json
{"type":"growth","marks":4,"question":"Name each curve.",
 "chart":{"xmax":12,"ymax":120,"xlabel":"n","ylabel":"steps",
   "curves":[{"id":"A","f":"n2"},{"id":"B","f":"n","k":8},{"id":"C","f":"log","k":20},{"id":"D","f":"1","k":40}]},
 "slots":[{"id":"A","options":["O(1)","O(log n)","O(n)","O(n log n)","O(n²)"],"answer":"O(n²)"}],
 "explanation":"... Watch out: ..."}
```
- Curve value is `k * f(n) + c`. `f`: `1`, `log`, `sqrt`, `n`, `nlogn`, `n2`, `n3`, `2n`, `fact`. A curve that leaves the top is cut off. Give a curve `name` to show text in the legend (do this when the question talks about "5n" and "0.1n²").
- `slots`: name each curve from a dropdown. `find:["B"]`: tap the right curves (graph or legend). `point:{"answer":50,"tol":4}`: tap the graph at the right n; ‹ › nudge by 1.
- Work out crossings with arithmetic (5n = 0.1n² gives n = 50) and assert them in the generator. Good tricks: a steep line is still O(n); a curve lower at small n can still be the worse one; 2ⁿ starts below n²; constants and small terms are dropped.

## Trace questions from real code (v1.43.0)
A trace question is a `table` question with a `code` panel (`language:"JavaScript"`) and typed `slots` for the traced cells. Never type the values by hand: generate them by running the code. Put `// @row i, total` after the line to record (it becomes one row per time that line runs), run the program in Node, and write the recorded values into the table. A dash means the variable does not exist yet. Also use the same run to produce "what does this print" answers. Sample: "Trace tables from code" (generator: loops, overshoot, Collatz, `a++` against `++a`, nested loops with `continue`, one bubble-sort pass, `+` joining text, tap-the-first-row, conditional output).

## Write-the-code questions: `exec` (v1.44.0)
The learner writes a JavaScript function; the app runs it on test inputs and marks the share of tests that pass.
```json
{"type":"exec","marks":3,"question":"Write `biggest(xs)` ...","fn":"biggest",
 "starter":"function biggest(xs) {\n  \n}","show":2,
 "tests":[{"args":[[3,9,4]],"expect":9},{"args":[[-5,-2,-8]],"expect":-2},{"args":[3],"out":["*","**","***"]}],
 "solution":"function biggest(xs) { ... }","explanation":"... Watch out: ..."}
```
- `tests`: `args` is the list of arguments; `expect` is the returned value (deep equal, numbers within 1e-9, JSON null for null); or `out` is the list of lines printed with console.log. `show` tests are shown as examples; the rest stay hidden until Check (put the trick cases there).
- `limit` (ms, default 2000) stops endless loops. The code runs in a Web Worker with network switched off.
- Generator rule: run `solution` against every test, and run at least one tempting wrong solution to be sure it fails (for example `x % 2 === 1` for odd, which fails on negatives; a sort without a compare function). Sample: "Write the function".
- The editor colours as you type, keeps indentation on Enter, and has symbol and keyword chips for phones.

## Worked examples that play before the question
Use `q.flow` (see "Watch it run" below). The older `q.demo` was removed in v1.48.0; its sample questions are now "Watch it run" demos.

## Watch it run (`q.flow`, v1.46.0)
A fluid "worked example" shown above a question. It plays by itself and pauses only at predictions. The learner can also use the step buttons (restart, back, play/pause, forward, speed).
- Code runs line by line: a bar slides to the line, and the values show on the line.
- The trace table fills value by value.
- In a diagram a teal liquid recolours the line along its direction. Shapes fill teal top-down. The shape we are at is yellow. The next shape turns yellow as the liquid arrives.
- When the learner answers a prediction, the next shape fills teal and the previous yellow shape fills teal.
```
q.flow = { title, code:{lang,text}, table:{cols:[...]}, diagram, diagramType,
  walk:["Start",{n:"Read age",from:"Start",say:"...",ask:{q,options,answer}}],  // shortcut for diagrams
  predict:true,                                                                   // ask from the third step on
  beats:[{line:3, tag:"n = 2", cells:[[row,col]], cur:"id", done:["id"], flow:{from,to}, edges:[], say:"...", ask:{q,options,answer}}] }
```
`beats` gives full control; `walk` builds beats from a path. Each beat says what changes. The player builds cumulative snapshots, so back and forward are exact.
Reduced motion: everything jumps instantly. See "Quiz Types / Watch it run" for examples.

Tap questions on diagrams (order and find modes, v1.46.1): a tapped shape fills teal top-down and stays teal (coral before). Nothing to author. Off with reduce-motion.
Order in a diagram step (v1.46.2): one thing at a time. The shape we leave fills teal completely, then the liquid runs down the arrow, then the next shape turns yellow.
How a shape fills (v1.46.3): the liquid enters where the arrow touches the shape, splits in two along the outline, fills the inside as it falls, and the two streams meet where the next arrow leaves; then the liquid follows that arrow.
Fill direction (v1.46.4): the soft fill front travels the way the arrow was pointing when it arrived (left to right, right to left, bottom to top, diagonal...). A shape with no incoming arrow fills top-down. Arrows have solid heads that turn teal when the liquid arrives.

## Watch your own code run (`trace` on exec questions, v1.47.0)
Add `trace` to an `exec` question and a WATCH IT RUN button appears under Run Tests. The learner's own code runs once (with the arguments you choose), and the app plays it line by line: the bar slides to each line, the values show on the line, the trace table fills value by value, and printed text appears in the caption. It is the same player as `q.flow`.
```
trace: true                                   the app picks the variables that change (up to 5)
trace: { cols:["i","best"], args:[[3,9,4]], cap:150 }
```
- `cols`: variable names for the table columns. The learner must use those names (say so in the question). If a name is missing from their code the player says so at the end. Leave `cols` out to let the app pick: variables that take two or more different values, or that are created while it runs; constant arguments are left out.
- `args`: the arguments of the watched call (default: the first test). Use a small input so the run is short.
- `cap`: most steps recorded (default 150, max 400). An endless loop stops at the cap and the player says so.
- Off in exams. Not marked: marking still comes from the tests.
- Limits: JavaScript only. Loop tests and `if` tests are shown as true/false in the caption. One-line `if (x) y = 1;` bodies are wrapped so they still show. Concise arrow functions have no lines to show.
- Sample: Quiz Types / "Write the function" (the Watch button is on most of its questions).

## Study mode and lesson pages (v1.49)
Modes are **Study** (default: answer, Check, feedback, no marks) and **Exam** (unchanged). In Study a first miss shows "Not quite" and the hint and allows one retry; a second miss, or "Show the answer", reveals the answer. The end screen lists the questions not right first time and offers REDO THE MISSED ONES. Study is not a result: it only logs the day (streak, "studied" tick).

A **teaching page** is an item in `questions` with `"type":"teach"`; it appears before the next real question and only in Study (Exam skips it):
```json
{"type":"teach","title":"Adding angles","intro":"optional","parts":[
 {"kind":"formula","title":"rule","body":"$$...$$"},
 {"kind":"steps","items":[{"say":"first"},{"say":"second"}]},
 {"kind":"flow","flow":{ /* same as q.flow */ }}]}
```
Part kinds: remember, formula, dont, hint, format, example, text (no heading), `steps` (numbered steps that appear one after another by themselves; a tap skips the one that is typing), `flow` (animated example, at most one). Sample: Quiz Types > Trigonometry lesson.

### Replay (v1.50)
In Study, after Check, a graph "tap in order" question (`q.order`) plays an automatic animation of the learner's own taps: right taps go teal, the first wrong one turns red, then the correct path follows. Nothing to author. Table fill questions without a code panel replay too: your cells show, wrong ones turn red, then the right values replace them. Sample: Quiz Types > Sorting lesson.

## Exam mode (v1.56)
In Exam the student chooses **At the end** (answers and marks after the last question, going back allowed) or **As I go** (Check after each question, right or wrong with the explanation and the replay, no going back, no hints, timer paused while feedback is shown, live combo).
- Questions and the options of single/multiple-choice questions are **shuffled every attempt** (seeded, so a resumed attempt keeps its order). No need to write separate exam copies.
- Options are left alone automatically when an option or the explanation refers to other options ("all of the above", "both A and B", "option C").
- Per-question flags: `"keep":true` never moves the question or its options. `"studyOnly":true` leaves it out of exams. `"examOnly":true` leaves it out of Study. A quiz with `"examOnly":true` (or where every question is exam-only) greys out Study on its landing screen.
- Question ids: give long-lived questions an explicit `"id"`; without one the id is its position (`q1`, `q2`, ...).

### Array cells in a flow table (v1.57)
A beat can carry `"arr":{"r":row,"c":col,"items":[5,2,4,1],"hi":[1,2],"swap":true,"done":[3]}` (or a list of them). The table cell at `[r][c]` then shows the numbers as small boxes (no commas): `hi` lifts the two positions being compared (blue), with `"swap":true` the two boxes slide past each other (`items` is the array after the swap), `done` turns finished positions teal. Each beat's `arr` replaces that cell's state. Use `cells` and `ov` beside it for the other columns (for example a swap counter). Sample: Quiz Types > Sorting lesson.

## Structured questions with typed parts (v1.58)
One question with a shared stem and several lettered parts, as in OL/AL/HND papers. Every part has its own `type`. (The older written-answer `structured` question, whose parts have no `type` but a `markScheme`, is unchanged.)
```json
{"type":"structured","id":"alg-q12",
 "question":"A shop sells pens at $p$ each. The table shows one day's sales.",
 "table":{"cols":["item","qty"],"rows":[["pens","12"],["books","5"]]},
 "parts":[
  {"label":"a","type":"numeric","marks":2,"question":"Find the number of pens sold.","answer":12,"explanation":"Read the pens row. Watch out: books are not pens."},
  {"label":"b","type":"single","marks":1,"question":"Which is the better estimate?","options":["..."],"correct":0,"explanation":"... Watch out: ..."}
 ]}
```
- The stem may carry the usual shared material: `table`, `code`, `diagram`, `image`, shown above the parts.
- Each part is a normal question (any type except structured, teach, summary) with its own `marks`, `hint` and `explanation` (ending in "Watch out:"). Total marks = the sum of the parts.
- Part ids are `<id>.a`, `<id>.b`, and so on, so saved results stay stable.
- **Study:** the parts open one at a time. Each is checked on its own, with hint, one retry, Show the answer and replay as for any question. The end screen counts each part on its own.
- **Exam:** each part is its own screen with the stem and shared material above it, marked like any question (At the end, or Check after each part in As I go). In an exam the parts of one question stay together and in order, while the questions around them are shuffled. Option shuffling applies inside each part. `"keep":true` on the question stops shuffling.
- Each part is saved as its own answer.

## Calculator (v1.58)
- On by default for every quiz. `"calculator":false` on a quiz (or a question) hides it, for papers that forbid one.
- A calculator chip in the question header opens a bottom sheet. Keys: digits, + − × ÷, brackets, x², √, xʸ, sin cos tan and their inverses, log, ln, π, e, ANS, DEG/RAD switch, memory (M+, M−, MR, MC), a delete key and a history of the last 10 results.
- It uses its own expression parser (no `eval`), shows the whole expression, and gives an error message for a bad one (for example division by zero).
- It never fills in an answer for the student and is never part of marking.

## Plotter (v1.59)

### 1. `graph`: a figure any question can carry
Like `image` or `code`, a question can have a `graph`. It is drawn above the question and the student can touch it: tapping or dragging along a curve shows a readout of `(x, y)`.
```json
"graph":{"x":[-4,6],"y":[-5,10],"grid":true,
 "curves":[{"fn":"x^2-2x-3","label":"y = x² − 2x − 3"},{"fn":"a*x+1","style":"dash","color":"coral"}],
 "points":[{"x":1,"y":-4,"label":"A"}],
 "params":[{"id":"a","min":-3,"max":3,"step":0.5,"value":1}],
 "areas":[{"fn":"x^2","from":0,"to":2}]}
```
- `fn` is written with `x` and any parameter ids, and the usual functions: `sin cos tan asin acos atan ln log sqrt abs`, `^`, `pi`, `e`. Angles are in radians (write `pi`, for example `sin(x*pi/180)` for degrees).
- `params` become sliders under the graph (the curves redraw live). Other options: `"interactive":false` makes it a plain picture. Vertical asymptotes and gaps (for example `1/x`) are left unjoined.
- Any question type works with a `graph`: a numeric "read the value off the graph", a single choice "which statement is true?", and so on.

### 2. Graphs as answer options
In a `single` or `multiple` question an option can be a small graph: `{"graph":{...}}` (same shape as above, drawn small and not interactive). Used for "which graph shows y = ...?".

### 3. `"type":"plot"`: the student draws or sets something
```json
{"type":"plot","mode":"place","marks":2,"question":"Plot the points A(2, 3) and B(-1, 1).",
 "graph":{"x":[-5,5],"y":[-5,5],"grid":true},
 "targets":[{"x":2,"y":3,"label":"A"},{"x":-1,"y":1,"label":"B"}],"tol":0.3}
```
- `mode:"place"`: tap the graph to drop a point, drag to move it, tap it to remove. The marker is named in order or per target `label`. Marking: each target needs a placed point within `tol` (graph units, default 0.25), in any order unless `"ordered":true`. Part marks per target.
- `mode:"fit"`: the graph has `params` sliders and the student sets them. Either `"answer":{"a":2,"b":-1}` with `"tol"` per parameter, or `"through":[{"x":1,"y":3},{"x":2,"y":5}]` (the curve must pass within `tol` of every point).
- After Check the correct targets appear as teal rings, and the student's points are marked right or wrong.

### 4. Math input
The `math` type already exists (typed expression checked by value, forms `expanded`, `factorised`, `rationalised`, `single`, and set mode). It is documented in its own section and is unchanged.

### What this does not do yet
Plotter beats on lesson pages (animated sliders and trace in a flow demo), a `connect` line through placed points, degree mode, inequalities, matrices, 3D graphs and implicit curves (such as circles written as `x^2+y^2=r^2`) come later. A circle can be drawn now with `fn` pairs (`"param":{"x":"3*cos(t)","y":"3*sin(t)","t":[0,6.2832]}`).

## Statistics: charts, chart-fill, trees, Venn (v1.60)
All numbers (mean, quartiles, densities, r, line of best fit, products along a tree path) are computed by the app. Never type a derived figure into a chart.

### 1. `chart`: a figure any question can carry
```json
"chart":{"kind":"bar","title":"Pets owned","x":["Dog","Cat"],"y":[12,9],"yLabel":"Pupils","xLabel":"Pet","ymax":14}
```
`kind` is one of:
- `bar`: `x` labels and `y` values, or `series:[{name,y}]` for grouped bars. `ymax` optional.
- `hist`: `bins` (class boundaries) with `freq`, or raw `data` that the app counts. Unequal widths draw as frequency density (`"density":true|false` to force).
- `pie`: `x` labels, `y` values. Slices show their angle and percentage when touched.
- `line`: `x` labels (or numbers with `"numeric":true`), `y` or `series`. `yr:[min,max]` to start above zero. A cumulative frequency graph is a numeric line.
- `scatter`: `points:[{x,y}]` or `xs` and `ys`; `xr`/`yr` ranges; `"fit":true` draws the least-squares line and shows y = ax + b and r (`"fitText":false` hides the text, for questions that ask for r).
- `box`: `data` (five numbers computed), or `five:[min,q1,med,q3,max]`, or `groups:[{name,data}]` to compare several. Quartiles are the medians of the lower and upper halves (the median belongs to neither half).
- `freq`: a frequency table from `bins`+`freq`, `classes`+`freq`, or raw `data`; a cumulative column unless `"cum":false`.
- `stem`: stem-and-leaf from `data`; `unit` (default 1) is the leaf unit.
Touching a bar, slice, point or box shows its value. `"interactive":false` turns that off. A chart with `"stats":true` on the QUESTION adds a STATS chip (mean, median, mode, quartiles, IQR, range, standard deviation both ways) built from the chart data; `"stats":[...numbers]` uses its own list.
Charts can also be answer options: `{"chart":{...}}` in `options`, drawn small.

### 2. `"type":"chartfill"`: the student builds the chart
`chart` is the SOLUTION (the student never sees `y`/`freq`/`data` drawn). Marks by value within `tol`.
- `"mode":"bar"`: drag each column to its height. `snap` (default by scale) and `ymax`.
- `"mode":"hist"`: drag each bar to its frequency density (or frequency when the widths are equal). Use `"snap":0.1` and `"ymax"`.
- `"mode":"pie"`: type each angle in degrees. Default `tol` 1.
- `"mode":"box"`: five sliders (min, Q1, median, Q3, max) on `chart.xr`; `snap`, default `tol` 0.5; `"showData":true` prints the data above.
- `targets` overrides the computed answer. After Check wrong columns are red, right ones teal and dashed teal marks show the correct heights.

### 3. `"type":"tree"`: probability trees
```json
{"type":"tree","marks":4,"question":"...",
 "tree":{"branches":[{"label":"R","p":"3/5","branches":[{"label":"R","p":"2/4"},{"label":"B","p":"2/4"}]},{"label":"B","p":"2/5","branches":[...]}]},
 "blanks":["0.0","1.0"],"paths":["0.1","1.0"],"ask":"P(one of each)","answer":"3/5","tol":0.0005,"products":true}
```
- A branch is named by its path of indexes: `"0"` is the first branch, `"1.0"` is the first branch under the second one. `p` is a fraction or decimal.
- `blanks`: branches whose probability is hidden and typed by the student (fractions, decimals and percentages are all accepted; `tol` for rounding).
- `paths`: leaf paths the student must tap ("every outcome that counts"); right minus wrong taps.
- `answer` (with `ask` as its label): a number typed at the end.
- Any mix of the three; the marks are shared equally between the parts present. `products:true` shows "RB = 3/10" on each leaf (always after Check).

### 4. `"type":"venn"`: Venn diagrams
- `sets`: 2 or 3 names; `universe` labels the box. Regions: with sets a, b, c the keys are `a`, `b`, `c` (only), `ab`, `ac`, `bc`, `abc` and `o` (outside).
- Count mode (default): `counts` for every region, `given` for those shown; the student types the rest. `"outside":false` omits the outside region.
- Tap mode: `"mode":"tap"` and `shade:["a","b"]`: tap regions to shade them.

### 5. Lessons
A lesson `flow` may carry a `chart` or a `tree` (no code or table needed). Beat fields: `show` (number of bars, slices or points visible; `"all"`), `hl` (indexes highlighted); for trees `tree:{"show":["0","1"],"hl":["0.0"]}` (branch paths, cumulative; `"all"`). Parts fade in and the highlighted ones turn teal. `"products":false` hides leaf products.

### 6. Normal-curve shading
Use a plotter `graph` with `areas` (section "Plotter"): curve `exp(-x^2/2)/sqrt(2*pi)` and an area `{"fn":"...","from":-4,"to":1}` shades P(Z < 1); `"interactive":false` hides the touch readout.

## Digital logic (v1.61)

Files: `js/qlogic.js` (Boolean + circuits), `js/qkmap.js` (K-maps + timing).

**Boolean expressions** accept `+` (OR), `·` / `*` / juxtaposition (AND), `'` / `!` / `~` postfix or prefix (NOT), `^` (XOR) and the words AND / OR / NOT. Answers are marked by truth-table equivalence, so any equivalent form is accepted.

**Circuit** (`circuit` question, or `circuit` on any question as a figure; `circuitOpts` gives circuit option cards for single choice):
`{"inputs":["A","B"],"gates":[{"id":"g1","type":"AND","in":["A","B"]}],"outputs":[{"name":"Q","from":"g1"}]}`
Gates: AND OR NOT NAND NOR XOR XNOR BUF. Blocks: HA FA MUX2 MUX4 DEC24 SEG7. Layout is automatic.
Modes (`mode`): `eval` (set inputs given, read outputs), `truth` (fill truth table), `build` (place gates from `bank` into slots; `exact:true` needs same gate types), `expr` (write the expression; `maxLits` for minimal form), `fault` (tap the faulty gate).

**kmap** (`minterms`, `dontcares`, `vars` 2-5; 5 vars shows two planes). Modes: `fill`, `group` (draw groups; wrap-around allowed; minimal cover is computed), `expr`.

**timing** figure/question: `timing` holds clock, inputs, element (DFF TFF JKFF SRFF COUNTER SHIFT or gates). Convention: output changes at the start of a slot using the inputs of the previous slot; slot 0 shows the initial state and is locked. `hide:["Q"]` hides a wave for read-the-value questions. Mode `draw` lets the student draw waves.

**Lessons**: beats take `set` (inputs), `chl` (highlight gates), `tshow` (reveal timing wave), `kg` (show K-map groups).

Not implemented: `"style":"iec"` rectangular gate symbols.

## Accounting (v1.62)

File: `js/qacct.js`. Amounts are plain numbers (add `"cur":"FCFA"` to show a currency in column headings). Account names are matched ignoring case, "account"/"a/c" and common aliases (Debtors = Trade receivables, Creditors = Trade payables, Sales = Revenue, Stock = Inventory ...); add your own with `"alias":{"Mbah Ltd":["Mbah"]}`. `accounts` on a journal question is the tap bank.

**journal**: `{"type":"journal","entries":[{"date":"6 Mar","dr":[["Cash",9000],["Neba",3000]],"cr":[["Sales",12000]],"narr":"optional"}],"accounts":[...bank...]}`. Each entry must balance (checked). Marking per line: right account + amount = 1, right account only = half.

**taccount**: `accounts` (names, or `{name,open:["dr",500],dr:[[label,amt]],cr:[...]}`) and `transactions:[{text,dr,cr,amt,date?}]`. `mode:"post"` (default): learner taps a transaction, then the Dr or Cr side of an account; each goes in two places. `mode:"balance"`: T-accounts are shown, learner types the balance and picks Dr/Cr; `ask:[names]` limits which accounts.

**tb**: `balances:[["Cash",4200,"dr"],...]` (must balance). `mode:"sort"` (default): tap the Dr or Cr column per account; `totals:true` adds total inputs. `mode:"find"` with `omit:"Drawings"`: learner gives the missing amount and side.

**statement**: `title`, `sub`, `rows:[{label,v}|{label,sum:[idx],minus:[idx]}|{h:true,label}]`. `blank:true` makes the amount a typed input. Rows with `sum`/`minus` are computed from earlier rows (a mistyped total is impossible); `sub2:true` indents, `total:true` adds a rule, `neg:true` shows brackets and accepts either sign.

**ledger figure** on any question: `"ledger":{"kind":"journal"|"t"|"tb"|"statement",...same keys, "bal":true}` (read only).

**Lessons**: a flow may carry `"ledger":{..."reveal":true}`; beats use `"lshow":n` (number of entries / transactions / rows visible, `"all"`); the newest item glows teal.

## Networking (v1.63)

File: `js/qnet.js`. All address maths (network, broadcast, host range, masks, IPv6 forms, longest-prefix match) is computed by code. Study mode shows a CONVERTER (decimal, binary, hex) on bits and IPv4 questions; Exam hides it (`"converter":false` hides it everywhere).

**bits**: `bits` 8, 16 or 32. `mode` `toDecimal` (`value:"10110101"`, learner types the number; for 32 bits a dotted address), `toBinary` (`n:202`, or a dotted address for 32 bits; learner taps bits), `mask` (`prefix:27`, learner taps a 32-bit mask), `hex` (`value`, learner types hex), `maskToPrefix` (`mask:"255.255.240.0"`). `total:false` hides the running decimal.

**subnet**: `mode:"calc"` (`ip`, `prefix`, `ask` from network, broadcast, first, last, hosts, mask, wildcard, prefix); `mode:"split"` (`ip`, `prefix` of the big network, `subnets`, `which`: details of the k-th equal subnet, rounding the subnet count up to a power of two); IPv6 `v6short` (full form given, learner shortens; valid but not shortest gets half marks), `v6expand`, `v6net` (`ip`, `prefix`). Masks accept dotted or /N.

**packet**: `mode:"path"` with `topo` (`nodes:[{id,label,kind,x,y}]` with kind pc, server, router, switch, cloud, phone, ap, fw and x,y from 0 to 100; `links:[[a,b]]`), `from`, `to`, `route:[ids]` (each step must be a link). `mode:"nexthop"` with `router`, `dest`, `routes:[["10.0.0.0/8","R2"],...]`: the learner taps the row; the longest matching prefix is the answer (two equal-length matches are rejected).

**Figures on any question**: `addr:{ip,prefix}` (bits with the network/host boundary), `topo` (optionally `path` to highlight a route), `rt:{router,rows}` routing table, `encap:{layers:[{name,pdu?|hdr?,trailer?}]}` (the first layer holds the data).

**Lessons**: a flow may carry `bits:{bits}` (beat `bset:"10101000"`, changed bits glow), `addr` (beat `pfx:26`), `topo` with `path` (beat `pkt:n`, packet walks the path), `rt` (beat `rrow:i`), `encap` (beat `eshow:n`).

## Analog circuits (v1.64)

File: `js/qacirc.js`. DC only (AC and transistors come later). The circuit is a series/parallel tree, drawn automatically as a loop and solved by code (nodal Thevenin reduction, ideal meters, diode on/off iteration), so readings are never hand-typed.

**Circuit spec** (`ec` on a question, a flow, or an option card `{ "ec": ... }`):
`{"src":{"v":12,"r":0},"net":[R1, ["parallel", R2, [R3, R4]], A1]}`. `net` is a series chain; an array starting with `"parallel"` is a parallel group whose branches are parts or series arrays. Every part has a unique `id`.
Parts: `resistor{r}`, `bulb{r, rate:[V,W]?}` (brightness is power over rated power; default rating is the supply voltage), `varres{r}`, `switch{closed}`, `ammeter` (series), `voltmeter` (must be a parallel branch), `capacitor{c}`, `inductor{l, r?}`, `diode{dir:"fwd"|"rev", vf?}`, `led{vf? default 2}`, `gap`, `slot`. Faults: `"fault":"open"|"short"` on a resistor or bulb. At steady DC a capacitor is open, an inductor is a wire. `"interactive":true` lets the learner tap switches; `"live":true` shows meter readings.

**acirc modes**
- `measure`: `ask:[{what:"I|V|P|R|Q|U", of|across:id, unit:"mA", label}]` (R is total resistance; Q charge on a capacitor; U stored energy). Typed answers accept prefixes (20 m, 4.7k, 5 mA); `tol` default 1%.
- `place`: `slot` parts in the circuit, `bank:["ammeter","voltmeter","switch","wire"]`, `expect:{slotId:type}`.
- `fault`: set `fault` on a part, give `answer:"B1"`, `live:true` shows the meter symptoms; the learner taps the part.
- `effect`: `watch:id`, `change:{"S1":{"closed":true}}` or `{"R2":{"r":50}}`; the answer (brighter/dimmer/no change/goes out) is computed.
- `curve`: `curve:{kind:"rc-charge|rc-discharge|rl-rise|rl-decay", r, c|l, v}`; `ask:"tau"|"value"` (with `t`) typed; `ask:"fit"` with `param`, `range`, `scale`, `unit`, `target` (seconds), `step`, `init`: the learner drags a slider until the time constant matches (tol 5%).

**Lessons**: a flow may carry `ec` (beats `esw:{S1:true}` set switches, `eset:{R2:{r:50}}` change parts, `ehl:["A1"]` highlight) or `ecc` (a curve; beat `ect:t` moves the marker).


## Physics simulations (v1.65)

Question `type:"sim"` shows an animated, scrubbable scene. Every answer is computed from the parameters, so you only write the setup. Typed answers accept SI prefixes and units (`25 cm`, `250 ms`). Default `g` is 9.8 (override with `g`). No air resistance.

```json
{"type":"sim","mode":"read","question":"...","sim":{"kind":"projectile","params":{"v":20,"angle":30,"h":0},"marks":true,"graphs":["vt"],"live":true},
 "ask":[{"what":"range","label":"Range","unit":"m"}],"tol":0.02}
```

**Kinds and params**: `projectile` (v, angle, h, g), `motion` (`params:{u}` plus `segments:[{t,a}]`, `graphs:["vt","st","at"]`, `ticks`), `slope` (m, angle, mu, F, g; `arrows` default on), `pendulum` (L, g, amp), `spring` (k, m, amp), `wave` (f, lambda, A), `refract` (n1, n2, angle), `reflect` (angle), `lens` (f, d, h; negative f = diverging).

**Quantities for `ask`/`target`**: projectile range, time, maxheight, impact, vx, vy, apextime; motion disp, vfinal, avg, time, acc, vat, sat, vmax; slope weight, normal, parallel, friction, accel, resultant; pendulum/spring period, freq, maxspeed, maxforce; wave speed, period, wavelength, freq, amplitude; refract refraction, critical, reflection, speedratio; reflect reflection, between, surface; lens image, mag, himage, power, focal, object. Use `unit` to set the answer unit (e.g. `"cm"`, `"ms"`, `""`).

**Modes**: `read` (typed answers), `fit` (`controls:[{p,min,max,step}]` sliders, `target:{what,value,unit}`, `tol`), `predict` (`change:{param:value}`; the learner picks increases, decreases or stays the same).

**Option cards**: a single-choice option can be `{"sim":{kind:"motion",params:{u:0},segments:[...],graphs:["vt"]}}` to show a small graph.

**Lessons**: a flow takes `sim:{...}` and beats may set `sset:{param:value}` (changes the scene), `st` (jump to a time) and `splay:true` (play).

Study keeps Hint, retry, show answer and replay; Exam marks at the end. Authoring mistakes are reported by the checker (`psCheck`).


## Law: case highlight and classify (v1.66)

**`case`**: the learner highlights parts of a passage. Mark each correct part in the text as `[[id|words]]`. Everything outside the marks is a decoy (highlighting it costs marks). Score = (correct words − wrong words) / expected words, never below 0.

```json
{"type":"case","question":"Label the parts of the case.","cite":"Donoghue v Stevenson (1932)",
 "text":"... [[fact|She became ill]] ... [[held|The House of Lords held that it does.]] ...",
 "cats":[{"id":"fact","label":"Facts"},{"id":"held","label":"Held"}],"marks":3}
```

- `cats` (max 5, optional): labels shown as chips; the learner picks a label, then highlights. With no `cats`, the ids in the text are used, and with one id there is no picker. Every id in the text must appear in `cats`.
- Selecting: tap a word, then another word to mark everything between (or tap the same word twice for one word); or drag across the words. Tapping a marked word clears that phrase. Paragraphs are separated by a blank line.
- After Check: correct words are underlined teal, wrong words are struck out in coral, and missed words get a dashed outline.
- Write case summaries in your own words. Use `cite` for the case name or statute.

**`classify`**: cards sorted into 2 to 5 groups.

```json
{"type":"classify","question":"Sort each point.","groups":["Civil","Criminal"],
 "items":[{"t":"The state prosecutes a burglar","g":1},{"t":"Smith v Jones","g":0}],"marks":3}
```

- `g` is the group number or the group name. Use `"g":null` (or `-1`) for a card that fits no group; a "None of these" group is then added automatically (or set `"none":true` to always show it).
- Tap a card, then tap its group. Tap a placed card to take it back. Marks = share of cards placed correctly.
- Scenario cards work the same: put a short scenario in `t` and the rules as groups.

**Lessons**: a flow can carry `case:{text,cats,cite}`. Beats use `chl:["fact","issue"]` to highlight those parts (`"all"` for every part, `[]` for none); a beat without `chl` keeps the previous highlights.

Planned for later: a scenario type where the learner answers a judge or opponent and the conversation branches.


## Sample subjects by engine (v1.67)

The samples are grouped by area in six sample subjects: Global, Maths, Physics, Computer science, Accounting and Law. Each quiz shows one feature of one engine with one short question per feature (Global has one quiz per question type with one question, for example "Tap A"). The older "Quiz Types" subject is kept for now. The groups are generated from the existing questions with the shortest example of each feature; to add a feature, add its question to the right quiz file (`subjects/<Subject>/quizNN.json`).

Also in v1.67: UML diagrams crop to their content and draw larger, with bigger tap targets for the dashed spots.

Update (v1.67.1): the groups are chapters inside the one "Quiz Types" subject (field `chapter`: Global, Maths, Physics, Computer science, Accounting, Law) instead of separate subjects. The old per-type sample quizzes were moved out of the project.

## v1.67.2 lesson reveal
Lesson pages type in section by section even when the phone has reduced motion on. While typing, the main button reads SKIP and finishes everything; a tap on the screen finishes only the current section.

v1.67.3: a lesson section now counts as played only once it finished, so a second redraw at start no longer shows everything instantly.

v1.67.4: lesson reveal looked for .body in the sliding-out copy of the previous screen (touch/phone slide), so nothing was hidden. It now uses the new screen.

## v1.68.0 Maths exam rules (Study unchanged)
- plot fit: in Exam the curve is hidden while you work (calculate the value, set the slider). On check it draws the curve from your value; the correct one is dashed teal (from `answer`, or found by scanning the single parameter for `through` questions).
- chartfill pie: in Exam the pie stays empty while you type; it is drawn and coloured on check.
- venn `mode:"tap"`: Study = tap regions and the expression appears (A∩B', (A∪B)∩(A∩B)' ...). Exam = type the expression with the buttons or keyboard; any equal expression scores, the diagram shades on check. Symbols: A B C, ∩ (& n), ∪ (+ | u), ' (!), \ (minus), U (everything), brackets; mixing ∩ and ∪ needs brackets. Authors change nothing: `shade` keys stay as before.

- v1.68.1: Maths questions (math, plot, stats, structured, physics, subjects named ANALYSIS/MATH/STATISTIC/PHYSIC, or `calcbtn:true`) show a calculator button beside the main button; `calcbtn:false` or `calculator:false` hides it.

- v1.68.3: wrong or partly right Venn and pie answers show a swipe pager: header YOUR ANSWER (only what the learner shaded or typed), slides by itself to CORRECT ANSWER after 2 s, swipe or tap the header to switch.

- v1.68.4: the answer pager swipes over the figure itself (touch-action pan-x pan-y inside it) and the note and card have a gap.

## v1.69.0 physics sims: v and F buttons (js/qsim.js)
- Sim questions (and any question with `q.sim`) get two buttons under the scene, in Study and after a question is marked in Exam (instant marking, or review): **v** shows how the quantities vary (projectile: vₓ, v_y, a with component arrows on the ball and three live graphs; slope: a, v, s; pendulum: θ, v, a_t; spring: x, v, a; motion/wave/refract/reflect/lens: live readouts, the lens also the equation with numbers) and **F** shows the acting forces (projectile W; pendulum W and T; spring F = −kx, W, N; slope W, N, friction, applied, resultant). Off by default; the choice is remembered for the run.
- Exam before the question is marked: plain figure at its start frame, no play, no buttons, no helper sliders (the sliders of `fit` questions stay, they are the question). With global marking nothing animates until review.
- Lens scenes get default sliders for object distance and focal length (Study), so learners watch the image move. Slope arrows are no longer always on in questions; they appear with F (`arrows:true` forces them on). Lessons are unchanged.

- v1.69.1: calmer sim styling: one mode at a time (v or F, tap again to switch off) using the normal white/yellow app buttons; fewer arrows (projectile vₓ and v_y only), one blue curve per quantity with a yellow marker, no explanation text under the graphs.

- v1.69.2: spacing fixes around the sim buttons and between stacked sim cards.

- v1.69.3: sim readout boxes and the lens equation are centred.

- v1.69.4: global rule, a card that follows another card (or a number box) always has a 16px gap.

## Circuit lab: tappable parts and build mode (v1.70.0)

**Tappable parts** (on any `ec` figure, e.g. a `single` question with a circuit): `"interactive":true` lets the learner tap switches; `"adjust":true` (or a list of ids, e.g. `["R2","R3"]`) lets them tap a resistor, bulb, variable resistor, capacitor or inductor and change its value with − / + (E-series steps) or by typing (`4.7k`). Tapping the cell changes the supply voltage. Meters never have values to change. Nothing is tappable unless the flag is set. `"live":true` shows meter readings, but only in Study, or after marking in Exam, so an exam figure never gives the answer away.

**Build mode** `{"type":"acirc","mode":"build"}`: the learner assembles the circuit. Fields: `ec:{src:{v},net:[]}` (net may hold a starting circuit), `bank:[{t:"resistor",r:4},{t:"ammeter"},{t:"voltmeter"},{t:"switch"},...]` (optional `label`, `max`), `adjust:true` is not needed (values come from the bank), `goals:[...]`, and `solution:[...]` (a net that meets every goal; the loader checks it and rejects the question otherwise).
Rules enforced while building: **ammeters go in series only, voltmeters go in parallel only** (a toast explains), a voltmeter must be put across a selected component. The learner picks IN SERIES or IN PARALLEL, selects a part (or the whole parallel group), then taps a bank part to add it. Meters read live in Study and after marking in Exam.
Goals (score = fraction met): `{k:"count",t:"resistor",n:2}`, `{k:"topology",of:"resistor",how:"parallel"|"series"}`, `{k:"current",of:"resistor",vals:[3,2],tol?}` (currents through those parts, any order), `{k:"I",v}` supply current, `{k:"R",v}` total resistance, `{k:"meter",t:"ammeter",in:"resistor",n?}` / `{k:"meter",t:"voltmeter",across:"resistor",n?}`.

## Laptop layout (v1.70.1)
Wide screens no longer show a scaled phone mock-up. `fit()` in js/main.js now gives laptops a full-height centred column (680 px, 780 px from 1100 px wide) at scale 1, on a light dotted backdrop. Phones are unchanged. A true multi-column desktop layout is not built yet.

## v1.70.2
Build mode now draws the supply loop with a dashed "?" box while the circuit is still empty (it used to show only a text note).

## Laptop layout (v1.71.0, replaces the v1.70.1 stopgap)
Wide windows (the same threshold as before, about 600 px and up) get `#st.wide` and `window.WIDE=true` (js/main.js `fit()`); phones are unchanged.
- **Sidebar** (js/wide.js `sbarSync`): logo, Home/Subjects/Results, streak and combo tiles. Shown on every screen except the quiz (`#st.hasbar`); the bottom tab bar is hidden then.
- **Two-pane quiz** (js/quiz.js `SCR.q`): `.qpg > .qpl + .qpr`. Left = question side: meta chips, stem, question text, hint, given figures (circuit, sim, chart, graph, logic/accounting/network figures, flow demo). Right = answer side: the answer UI (`typeUI`: options, keypad, trays, drawing area), replay, feedback. The left pane is sticky so the question stays in view while the right scrolls. On phones `.qpg/.qpl/.qpr` are `display:contents`, so nothing changes.
- **Preview + full view** for big work areas (`WK_BIG` in js/wide.js: draw, plot, timing, kmap, chartfill): the answer UI is shown scaled down, read-only, with OPEN FULL VIEW in the corner. The full view is a full-screen overlay hosting the same live answer UI (state `R.ui.fv`), with DONE and a floating ? QUESTION button that opens the question text (`R.ui.fvq`). To give another type this treatment, add its name to `WK_BIG`.
- **Keys:** arrow keys scroll the page (or the full view). Nothing else is bound yet.

## v1.71.1
Fix: the two-pane quiz classes reused `.qg` (the chapter group in the quiz list), which broke chapter collapsing on laptops. They are now `.qpg/.qpl/.qpr`.

## v1.71.2
Laptop quiz list (grouped subjects): topics stay in a left column and only the open topic's quizzes show on the right; one topic open at a time, no gap under a collapsed topic. Phones keep the accordion.

## v1.71.3
Laptop quiz list: the chevron button and the open/close animation are back. Each topic has its own animated quiz panel on the right (`.mdl-p`); opening one closes the other first.

## v1.72.0 Labs (laptop/PC only)
- `js/labs.js`: `LABS` registry. Each lab has `ctl(st)` (select/toggle controls), `build(st)` (returns one normal question) and `info(st)`. Open a lab with `labOpen(id)`; it runs as a throw-away Study run (`R.lab`), never saved or counted.
- `q.labview:true` = view-only lab (no answer UI, no CHECK).
- Venn: `rel:"disjoint"|"subset"` on 2-set questions (geometry in `VNR` in qstat.js).
- Sidebar LABS entry shows only in wide mode. Sample-bank labs pull from the Quiz Types subject.
- Add a lab: push an object to `LABS`.

## v1.73.0 Venn builder (Labs)
- `js/labvenn.js` replaces the preset Venn lab with a free-form builder: tools Add circle / Move / Link / Unlink / Shade / Delete, max 3 circles (A, B, C).
- Linked circles form one group and overlap; unlinked circles stay apart. Linking a circle to any member links the whole group.
- Shading regions shows the shortest set expression (regions that do not exist in the drawing are ignored); typing an expression (∩ ∪ ′ ∖, and/or/not, brackets) creates and links the circles it needs and shades the diagram.
- Labs registry entries with `custom:` open their own screen instead of a quiz run. `curQ()` is now null-safe.

## v1.74.0 Graph builder, pairwise Venn links
- `js/labplot.js`: Graph builder lab. Type up to 5 functions of x (implicit multiplication like 2x, mx+c, ax²+bx+c works), sliders appear for a, b, c, d, k, m. Tools: Trace, Points (snapped), Pan; zoom buttons and wheel; key points (axis crossings and where curves meet).
- Venn builder: links are now pairwise (`vb.l`), only the two circles you tap are linked; Unlink also takes two taps. Typed expressions still link all circles they use. Keypad row centred.

## v1.74.1 Venn subset tool
- Venn builder: Subset tool (⊂). Tap the circle that goes inside, then the circle that holds it. The inner circle shrinks (`o.r`, 42% of the outer) and stays inside when you drag; relations are in `vb.s` ("inner>outer"). Unlink on that pair undoes it. Circles now have their own radius `o.r`.

## v1.75.0 Graph builder: differentials and integrals
- Each function row has chips: f′ (dashed derivative curve, tangent line and slope when tracing), f″ (dotted), ∫f (running area from 0, dash-dot), area (shaded between curve and axis from a to b, draggable a/b handles plus number boxes; value and unsigned area listed under the graph, "undefined" when the curve breaks inside the interval).
- Writing keypad (x ^ √ π e sin cos tan ln abs ( ) / + − ×) inserts at the caret of the last focused function box.
- All numeric (central differences, Simpson). Differential equations and curve sketching are the next steps.

## v1.76.0 Graph builder: differential equations
- Differential equation section (switch ON): 1st order `y′ = f(x, y)` with slope field, or 2nd order `y″ = f(x, y, y′)` with optional y′ curve. Solutions start where you tap with the Start point tool (up to 6), solved numerically (RK4) both ways; Trace also reads each solution. Ready examples (y′ = x − y, y′ = y, y″ = −y, damped...). Keypad has y and y′; `y'` or `y′` both work; sliders a b c d k m work inside the equation.
- Layout: the graph and readout stay pinned at the top while the tools panel scrolls.

## v1.77.0 Graph builder: curve sketching
- CURVE SKETCHING section: Sketch ON analyses one function (choose f1..f5): intercepts, vertical/horizontal/oblique asymptotes, undefined intervals, turning points (max/min/stationary inflection), inflection points, increasing/decreasing intervals, even/odd symmetry, period. Asymptotes, turning points, inflections are drawn on the graph; the list sits under it.
- "π axis" switch: x-axis ticks and answers in multiples of π (exact forms like π/2 shown next to decimals). Turning on Sketch for a trig function sets the view to −2π..2π and π axis.
- "Step by step": reveals intercepts, asymptotes, turning points, inflections, then the curve, one step at a time (◂ ▸).
- Numeric analysis over the visible view (asymptote limits tested at ±10⁴..10⁶). Very narrow features can be missed. Period is searched up to 25.

## v1.78.0 Two-pane labs
- Graph builder and Venn builder: the page no longer scrolls. Left: the drawing, sized to fit the screen height, with the readout under it. Right: a separately scrolling panel of collapsible sections (chevron, animated, several can be open).
- Graph builder sections: Results (key points, sketch analysis, area values; opens by itself when Sketch or an area is on), Functions (rows, chips, keypad, sliders), Curve sketching, Differential equation, Tools, Examples. Venn: Tools, Type an expression.
- `gpFit()` sizes the drawing; reuse `.lab2 / .gpl / .gpfit / .gpp / .gpsc / .gsec` for the next labs. Below 900px wide it stacks.
- Venn: typed expressions now centre the diagram; set labels stay inside the canvas.

## v1.79.0 — Labs style
Graph and Venn builders restyled: graph-paper card with hard shadow, function tags, floating zoom, tools dock under the graph, chip readout, section icon tiles, outlined function rows, compact keypad, filled sliders, numbered result groups with markers, switch rows, step dots, Venn tool tiles. New classes are prefixed `lb-` and scoped under `.lab2b`.

## v1.80.0 — Circuit builder lab
Labs > Circuit builder (js/labcirc.js): free-form circuits on a 20px grid. Parts: cell, resistor, bulb, switch, ammeter, voltmeter, capacitor, inductor, diode, LED. Wire tool joins grid dots; parts drag with their wires. Live DC nodal solution (ideal cell, diodes/LEDs with fixed forward drop, capacitor open, inductor short). Warnings: short circuit, resistor over 0.25 W, LED over 30 mA, bulb overvoltage. Also fixes the graph-paper background of lab cards.

## v1.81.0 — AC in the Circuit builder
New part "AC source" (peak volts + frequency 1 Hz to 5 kHz). When one is present the lab switches from the DC solution to a time-domain simulation (trapezoid companion models, 200 steps per cycle, 6 cycles, last cycle analysed), so capacitors and inductors have real reactance and diodes rectify. Readings are RMS (power is the average); arrows follow the instantaneous current; a WAVES section draws the selected part's voltage and current over one cycle. Examples: AC and resistor, capacitor, inductor, Rectifier.

## v1.82.0 — More Circuit builder parts
New parts: Zener diode (breakdown voltage editable), ideal Transformer (turns ratio N:1, works with an AC source only, passes nothing on DC), NPN transistor (3 terminals base/collector/emitter, beta editable, cut-off / active / saturated). Parts can now have more than two terminals (CB.T[t].tm lists the local terminals, ey the half height). The solver was merged into one routine (DC or time-domain). Examples: Transformer, Zener regulator, Transistor switch.

## v1.83.0 — Galvanometer and potentiometer
Galvanometer (editable coil resistance, centre-zero needle, full scale 1 mA, reads the average current so it stays near zero on AC; label says "balanced" at null). Potentiometer (three terminals: ends A and B, wiper; editable total resistance; drag the red wiper handle on the grid, use the Wiper slider, or press the left/right arrow keys, Shift for 10%). Use all three terminals as a potential divider, or tie the wiper to one end for a rheostat. Examples: Wheatstone bridge (balance at 50%), Potential divider. Part tiles no longer overflow the panel.

## v1.84.0 — Mechanics builder lab
Labs > Mechanics builder (js/labsim.js): free-form 2D physics. Tools: Ball, Launch (drag from a ball to set velocity), Ramp (drag a line), Spring, String (tap two balls or points; empty points become pins), Pin, Delete. World: gravity (Moon/Earth/Jupiter or slider), air drag, bounce, ground friction, side walls. Play, step, reset, 1x/0.5x/0.2x. Overlays: velocity, acceleration, path trail. Graph of height, distance, speed, KE, PE or total energy against time for the selected ball. Balls are point masses with a radius (no spin). Fixed 2 ms sub-steps with semi-implicit Euler. Checked against: projectile range, bounce heights, spring period, pendulum period, elastic collision. The old preset Simulations lab is kept as "Waves and optics (presets)" until waves and optics get their own builder.

## v1.85.0 — Optics builder lab
Labs > Optics builder (js/laboptic.js), 10 px = 1 cm. Sources: Ray, Beam (width, count), Point source (spread), Object arrow (on the principal axis). Optics: thin Lens (f in cm, negative = diverging), Plane mirror, Curved mirror (f, negative = convex), Glass block and Prism (refractive index, Snell's law with total internal reflection), Screen. Lenses and curved mirrors are ideal thin elements (no aberration). "White light" sources trace red, green and blue with a small dispersion so a prism splits the colours. The Image section finds the image of the Object from the rays (median of their intersections, backward for virtual images) and shows real or virtual, upright or inverted, magnification, u, v and a 1/u + 1/v check. Checked: focus at f, image at 2f (m = -1), magnifier (virtual, m = 2.5), diverging lens (m = 0.33), concave mirror focus, Snell's law (19.47 degrees for 30 degrees in glass 1.5). The old preset Simulations lab is renamed "Waves (presets)".

## v1.86.0 — Wave builder lab
Labs > Wave builder (js/labwave.js) replaces the preset Simulations lab (waves). Two modes. Ripple tank: Point sources and Plane waves (strength, phase, direction), Barriers (angle, length, number of slits, slit width, spacing), frequency and wavelength sliders (v = f x lambda shown), Ripples or time-averaged Brightness view, and a Probe that shows the wave at a point plus the brightness along a vertical line (counts bright bands and their spacing). The field is a steady-state phasor sum: direct waves where nothing blocks the way, and Huygens secondary wavelets (obliquity factor, 1/sqrt(r)) from the openings of each barrier, barriers handled in order from the source. Normalised so a wide gap gives about the incident amplitude. Limits: one frequency for the whole tank, no reflections, shadow edges of finite barriers are not diffracted. Checked: double slit fringe spacing 11.6 cm against 11.25 cm from lambda x L / d. Wave graph: up to 4 travelling waves (amplitude, wavelength, frequency, direction, phase), their sum, dashed envelope for two equal waves, notes for standing waves (nodes every lambda/2) and beats. Examples in both modes.

## v1.87.0 — Sample-bank labs become builders
The five preset sample-bank labs are replaced by free-form builders sharing one frame, `js/labkit.js` (`lkFrame`, `lkMount`, `lkRefresh`, `lkSl`; graph-paper SVG or an HTML "paper" pane on the left, dock and chip readout under it, accordion on the right). Nothing is saved.
- **Diagram builder** (`labdiag.js`): flowchart, ER, UML class and network diagrams (each keeps its own drawing). Place, link, drag, edit text, link types and cardinalities; CHECK marks flowchart/ER/UML/network rules and turns faulty shapes coral. Examples include a deliberately broken flowchart.
- **Logic builder** (`lablogic.js`): switches A–D, AND/OR/NOT/NAND/NOR/XOR/XNOR, lamps X–Z, wires by drag or click. Live evaluation, truth table (tap a row to set the switches), raw and Quine–McCluskey expressions, Karnaugh map with groups, timing diagram, and typed expression → circuit (`A.B + !C`, `XOR`, `⊕`, `'`).
- **Probability tree builder** (`labtree.js`): exact fractions, sibling-sum checks, branches/Yes-No/repeat stage, bag generator with or without replacement, events A and B with P(A∩B), P(A|B), independence; weather and medical-test examples.
- **Accounting builder** (`labacct.js`): journal (simple and compound entries) → T-accounts, trial balance, income statement and balance sheet, with custom accounts and a "why" panel; examples balance (Assets = Liabilities + Capital + profit − drawings).
- **Networking builder** (`labnet.js`, identifiers use the `nx` prefix because `qnet.js` owns `nw*`): Bits (switches, bases, signed readings, shifts, AND/OR/XOR/NOT, addition with carries and overflow, division working), Subnets (mask, network, broadcast, hosts, equal split, membership test, hosts-needed helper) and Network (PCs, switches, routers; IP/mask/gateway/default routes; SEND A PACKET gives a step-by-step journey with ARP, TTL and the exact failure reason).
- **Optics**: loading an example now selects its main item and opens its settings, lists what it placed, and World has a "White light (all sources)" switch.
Charts is the one preset lab left.

## v1.88.0 — Chart builder; Optics part buttons
- **Chart builder** (`js/labchart.js`, prefix `cht`, replaces the preset Charts lab): bar, line, pie (value, % and angle), histogram (automatic or typed class boundaries; unequal classes switch to frequency density), scatter (tap to add points, line of best fit through the mean point, r, prediction with interpolation/extrapolation warning), box plot (1.5 × IQR fences and outliers), stem and leaf, cumulative frequency (median and quartile read-offs). STATISTICS shows n, sum, mean, median, mode, range, quartiles ((n+1) position method), IQR, σ and s, plus grouped estimates for histograms. Eight examples. Nothing saved.
- **Optics**: the dock now has Convex lens, Concave lens, Plane mirror, Concave mirror and Convex mirror (the sign of the focal length is set for you; the SELECTED panel names the type). All labs are now free-form builders.

## v1.89.0 — SQL lab (js/labsql.js, prefix `qy`, screen `labqy`)
- Separate from the Code lab. Uses sql.js (SQLENG) via sqlLoad(). Ready-made school database (classes, students, marks) or Start blank; examples reset the database first.
- SELECT queries are split into clauses and replayed in engine order (FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT). Join stages draw animated lines between matching rows; WHERE shows each row's values substituted with true/false; group stages show cards with workings; ORDER BY animates rows moving.
- Subqueries, windows, UNION and WITH show only the result. INSERT/UPDATE/DELETE/CREATE show before/after (green new, yellow old → new, red deleted).
- Schema view: tables as boxes, click a red foreign-key line to write the JOIN.
- Free-form: NEW TABLE and INSERT ROW forms, keyword/table/column chips that insert into the editor, Ctrl+Enter runs.

## v1.90.0 — Code lab, JavaScript (js/labcode.js, prefix `cd`, screen `labcd`)
- Edit real JavaScript, RUN (final state) or WATCH (plays every line). Reuses acorn + trInstrument/trRecord from qtrace.js (new optional `CL` flag lets function bodies see outer variables; quizzes unchanged).
- Per-line note under the running line: maths with values filled in (`total = 12 * 3 = 36`), conditions with true/false, swaps, prints.
- A list of numbers is drawn as bars: yellow = compared, coral = changed; counters for comparisons, swaps, writes.
- Click any line: summary sentence plus every token explained (dictionary), brackets coloured in matching pairs with the partner's line. Students' own functions are named but not explained.
- Code that uses `document` runs in a sandboxed iframe (mini page: `#btn`, `#out`); lines light up live on each click. Python and C come later.

## v1.91.0 — Labs landing and lab buttons
- Labs landing (SCR.labs in js/labs.js): hero banner, labs grouped by LABG (Maths and statistics, Physics and electronics, Computing, Business; anything unlisted goes under "More"), equal-height cards with coloured icon tiles and an OPEN chip. New labs: add the id to LABG.
- Yellow `.lb-add` buttons inside labs (RUN, WATCH, CREATE TABLE…) restyled: gradient, thicker border, chunky press; WATCH is teal.

## v1.91.0 — Labs landing and action buttons (styling only)
- Landing: taller hero with floating icon tiles and a lab count, category headings with a tagline and coloured count, cards with a coloured top strip, icon that tilts on hover, arrow that slides, staggered pop-in (off with reduced motion), NEW badge (LABNEW in js/labs.js).
- Yellow action buttons (`.lb-add`): glossy gradient, shine sweep on hover, press-down. RUN in the Code and SQL labs carry a round play badge; WATCH is the teal twin (`.cd-go.cdtl`).

## v1.91.1
- RUN/WATCH icons: small inline SVG (play triangle, eye) in navy, no round badge; buttons 38px high.
