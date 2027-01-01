/* ==========================================================================
   Gradis Act 1 — Native Gradis UI Beats for Snake, Flappy Bird, Lost Memories,
                  Logic Chips -> Sandbox Blocks & Look-Alike Trap Duels
   ========================================================================== */
(function (global) {
  "use strict";

  const K_ACT1 = "gradis_act1_state_v2";

  /* ---- Flat Geometric SVG Icons (Zero Emojis) ---- */
  const SVG = {
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6"/></svg>',
    chip: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5"/></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>',
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 10 18 20 6"/></svg>',
    cross: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    key: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="13" width="6" height="6" rx="1"/><rect x="9" y="7" width="6" height="6" rx="1"/><rect x="15" y="13" width="6" height="6" rx="1"/><rect x="9" y="13" width="6" height="6" rx="1"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="13,2 4,14 11,14 10,22 20,10 13,10"/></svg>',
    compass: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"/></svg>'
  };

  const _esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const _md = s => typeof global.md === "function" ? global.md(String(s == null ? "" : s)) : _esc(s);

  /* ---- Logic Chips -> Usable Sandbox Pseudocode Blocks ---- */
  const LOGIC_CHIPS = [
    {
      id: "sequence",
      name: "Sequence Chip",
      lessonId: "a1c01l01",
      memoryId: "mem_init",
      tone: "teal",
      summary: "Strict top-to-bottom execution order.",
      blocks: [
        { id: "init_snake", game: "snake", label: "init_snake()", code: "CALL init_snake()", desc: "Spawns the snake head, orange apple block, and sets score ← 0." },
        { id: "move_snake", game: "snake", label: "move_snake()", code: "CALL move_snake()", desc: "Steps the snake head forward 1 cell in the active direction." }
      ]
    },
    {
      id: "variable",
      name: "Variable & Direction Chip",
      lessonId: "a1c02l01",
      memoryId: "mem_direction",
      tone: "blu",
      summary: "Stores live state and reads key direction.",
      blocks: [
        {
          id: "direction",
          game: "snake",
          label: "direction()",
          highlight: true,
          code: "dir ← direction()",
          desc: "Special input block: enables pressing Arrow / WASD keys so the snake moves in that direction."
        },
        { id: "set_vy", game: "flappy", label: "vy ← vy + gravity", code: "vy ← vy + 0.30", desc: "Increases downward fall speed on the flat bird every frame." }
      ]
    },
    {
      id: "trace",
      name: "Score Accumulator Chip",
      lessonId: "a1c02l04",
      memoryId: "mem_score",
      tone: "blu",
      summary: "Tracks live state and running score totals.",
      blocks: [
        { id: "add_score", game: "both", label: "score ← score + 1", code: "score ← score + 1", desc: "Increments the live game score counter by 1." }
      ]
    },
    {
      id: "if_else",
      name: "Decision Chip (IF / ELSE)",
      lessonId: "a1c03l01",
      memoryId: "mem_apple_tail",
      tone: "y",
      summary: "Two mutually exclusive branches per tick.",
      blocks: [
        { id: "if_apple", game: "snake", label: "IF touching_apple() THEN grow_snake() ELSE drop_tail()", code: "IF touching_apple() THEN\n  CALL grow_snake()\n  score ← score + 1\nELSE\n  CALL drop_tail()\nEND IF", desc: "Keeps tail to grow on apple; drops tail on normal step." },
        { id: "if_flap", game: "flappy", label: "IF key_pressed() THEN flap()", code: "IF key_pressed() THEN\n  CALL flap()\nEND IF", desc: "Applies an instant upward impulse to the flat bird on Tap / Space." }
      ]
    },
    {
      id: "boolean_logic",
      name: "Boolean Guard Chip (OR)",
      lessonId: "a1c03l02",
      memoryId: "mem_collisions",
      tone: "cor",
      summary: "Combines multiple hazards with OR / AND.",
      blocks: [
        { id: "if_snake_crash", game: "snake", label: "IF touching_wall() OR touching_body() THEN end_game()", code: "IF touching_wall() OR touching_body() THEN\n  CALL end_game()\nEND IF", desc: "Stops the run if Snake hits any wall OR its own body." },
        { id: "if_flappy_crash", game: "flappy", label: "IF touching_pipe() OR touching_ground() THEN end_game()", code: "IF touching_pipe() OR touching_ground() THEN\n  CALL end_game()\nEND IF", desc: "Ends Flappy Bird on contact with any pipe, floor, or ceiling." }
      ]
    },
    {
      id: "while_loop",
      name: "Condition Loop Chip (WHILE)",
      lessonId: "a1c03l03",
      memoryId: "mem_game_loop",
      tone: "blu",
      summary: "Keeps a game ticking until stop condition.",
      blocks: [
        { id: "while_active", game: "both", label: "WHILE game_active DO ... END WHILE", code: "WHILE game_active DO\n  CALL move_snake()\nEND WHILE", desc: "Runs the game loop continuously in real time." },
        { id: "apply_gravity", game: "flappy", label: "apply_gravity()", code: "CALL apply_gravity()", desc: "Continuously accelerates the flat yellow bird downward." }
      ]
    },
    {
      id: "for_loop",
      name: "Counted & Assembly Chip (FOR)",
      lessonId: "a1c03l04",
      memoryId: "mem_body_render",
      tone: "teal",
      summary: "Loops over known counts & unlocks Flappy scoring.",
      blocks: [
        { id: "draw_snake", game: "snake", label: "FOR i ← 0 TO LEN(body) - 1 DO draw_block(body[i])", code: "FOR i ← 0 TO LEN(body) - 1 DO\n  CALL draw_block(body[i])\nEND FOR", desc: "Draws every block segment of the growing snake body." },
        { id: "passed_pipe", game: "flappy", label: "IF passed_pipe() THEN score ← score + 1", code: "IF passed_pipe() THEN\n  score ← score + 1\nEND IF", desc: "Awards 1 point each time the flat bird clears a pipe gap." }
      ]
    }
  ];

  /* ---- Lost Memories of the Snake Algorithm ---- */
  const SNAKE_MEMORIES = [
    { id: "mem_init",        title: "1. World Setup",     chipId: "sequence",      lessonId: "a1c01l01", code: "CALL init_snake()   // head, apple, score ← 0", brokenObs: "No apple spawns until World Setup (`init_snake()`) is restored." },
    { id: "mem_game_loop",   title: "2. Main Game Loop",  chipId: "while_loop",    lessonId: "a1c03l03", code: "WHILE game_active DO", brokenObs: "Loop locked — Snake only advances when you click Step 1 Tick." },
    { id: "mem_direction",   title: "3. Direction Input", chipId: "variable",      lessonId: "a1c02l01", code: "  dir ← direction()   // arrow / WASD keys move the snake", brokenObs: "Snake sits completely still and ignores keys until `direction()` is wired." },
    { id: "mem_collisions",  title: "4. Collision Guard", chipId: "boolean_logic", lessonId: "a1c03l02", code: "  IF touching_wall() OR touching_body() THEN CALL end_game()", brokenObs: "Snake passes straight through walls and its own body." },
    { id: "mem_apple_tail",  title: "5. Apple & Tail",    chipId: "if_else",       lessonId: "a1c03l01", code: "  IF touching_apple() THEN CALL grow_snake() ELSE CALL drop_tail()", brokenObs: "Snake glides over apples without eating them or growing." },
    { id: "mem_score",       title: "6. Score Counter",   chipId: "trace",         lessonId: "a1c02l04", code: "  IF touching_apple() THEN score ← score + 1", brokenObs: "Score stays frozen at 0 even when apples are touched." },
    { id: "mem_body_render", title: "7. Body Renderer",   chipId: "for_loop",      lessonId: "a1c03l04", code: "  FOR i ← 0 TO LEN(body) - 1 DO CALL draw_block(body[i])", brokenObs: "Only the head block draws — body segments stay invisible." }
  ];

  /* ---- Bonus Chapter: Look-Alike Trap Duels ---- */
  const DUELS = [
    {
      id: "while_vs_for_game",
      scenario: "Keep Snake running until the player crashes into a wall or tail.",
      options: [
        { id: "while", label: "WHILE game_active DO", ok: true },
        { id: "for", label: "FOR tick ← 1 TO 100 DO", ok: false }
      ],
      whyWrong: "A FOR loop forces a fixed count ahead of time — the game either stops while you are still alive or keeps ticking after a crash.",
      whyRight: "You never know ahead of time how long a player will survive. WHILE runs cleanly until game_active becomes FALSE."
    },
    {
      id: "for_vs_while_body",
      scenario: "Draw every segment of a snake whose length is already known: LEN(body).",
      options: [
        { id: "for", label: "FOR i ← 0 TO LEN(body) - 1 DO", ok: true },
        { id: "while", label: "WHILE TRUE DO", ok: false }
      ],
      whyWrong: "With a known segment count, a manual WHILE loop adds boilerplate and risks an infinite loop if i is not updated.",
      whyRight: "Counted FOR loops are built specifically for iterating over a known number of items."
    },
    {
      id: "or_vs_and_walls",
      scenario: "Trigger Game Over if Snake crosses Left, Right, Top, or Bottom wall.",
      options: [
        { id: "or", label: "x < 0 OR x ≥ 12 OR y < 0 OR y ≥ 12", ok: true },
        { id: "and", label: "x < 0 AND x ≥ 12 AND y < 0 AND y ≥ 12", ok: false }
      ],
      whyWrong: "Snake can never cross the left wall AND the right wall simultaneously — AND is always FALSE, making the snake immortal.",
      whyRight: "OR triggers the instant ANY single border is crossed."
    },
    {
      id: "ifelse_vs_two_ifs",
      scenario: "Either eat the apple (keep tail) OR take a normal step (drop tail) on one tick.",
      options: [
        { id: "ifelse", label: "IF touching_apple() THEN grow_snake() ELSE drop_tail()", ok: true },
        { id: "twoifs", label: "Two separate IF blocks back-to-back", ok: false }
      ],
      whyWrong: "If the first IF moves the apple to a new cell, a second separate IF checking NOT touching_apple() fires on the same tick and drops the tail you just grew!",
      whyRight: "IF / ELSE guarantees mutually exclusive branches — only one runs per tick."
    },
    {
      id: "order_move_check",
      scenario: "Order two steps in a Snake tick so the head never renders ghosted outside a wall.",
      options: [
        { id: "move_first", label: "1. move_snake()  →  2. check collision", ok: true },
        { id: "check_first", label: "1. check collision  →  2. move_snake()", ok: false }
      ],
      whyWrong: "Checking before moving tests the old safe cell, then steps into the wall — creating a 1-tick ghost bug.",
      whyRight: "Step to the new position first, then guard it immediately before drawing."
    }
  ];

  /* ---- Persistent State ---- */
  function defaultState() {
    return {
      hook: { done: false, score: 0, deaths: 0, durationSec: 0 },
      chips: {},
      memories: {},
      newlyUnlocked: null,
      snakeBlocks: ["move_snake"],
      flappyBlocks: [],
      flappyPassed: { gravity: false, flap: false, collision: false, score: false },
      duels: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(K_ACT1);
      return raw ? Object.assign(defaultState(), JSON.parse(raw)) : defaultState();
    } catch (_) { return defaultState(); }
  }

  function saveState(st) {
    try { localStorage.setItem(K_ACT1, JSON.stringify(st)); } catch (_) {}
  }

  let ST = loadState();
  let _activeEngine = null;
  let _repaintCb = null;

  function stopEngines() {
    if (_activeEngine && typeof _activeEngine.destroy === "function") {
      _activeEngine.destroy();
    }
    _activeEngine = null;
  }

  function syncFromCompletedLessons() {
    if (typeof global.isLessonDone !== "function") return;
    let changed = false;
    LOGIC_CHIPS.forEach(chip => {
      const done = global.isLessonDone(chip.lessonId) || global.isLessonDone("Algorithms/" + chip.lessonId);
      if (done && !ST.chips[chip.id]) {
        ST.chips[chip.id] = true;
        if (chip.memoryId) ST.memories[chip.memoryId] = true;
        chip.blocks.forEach(b => {
          if ((b.game === "snake" || b.game === "both") && !ST.snakeBlocks.includes(b.id)) {
            ST.snakeBlocks.push(b.id);
          }
        });
        changed = true;
      }
    });
    if (changed) saveState(ST);
  }

  function hasChip(id) { return !!ST.chips[id]; }
  function hasMemory(id) { return !!ST.memories[id]; }

  function chipForLesson(lessonId) {
    const clean = String(lessonId || "").replace(/^.*\//, "").replace(/\.json$/i, "");
    return LOGIC_CHIPS.find(c => c.lessonId === clean) || null;
  }

  function awardChip(chipId, silent) {
    const chip = LOGIC_CHIPS.find(c => c.id === chipId);
    if (!chip) return null;
    const wasNew = !ST.chips[chipId];
    ST.chips[chipId] = true;
    if (chip.memoryId) {
      ST.memories[chip.memoryId] = true;
      ST.newlyUnlocked = chip.memoryId;
    }
    chip.blocks.forEach(b => {
      if ((b.game === "snake" || b.game === "both") && !ST.snakeBlocks.includes(b.id)) {
        ST.snakeBlocks.push(b.id);
      }
    });
    saveState(ST);
    if (wasNew && !silent && typeof global.toast === "function") {
      global.toast("LOGIC CHIP EARNED · " + chip.name.toUpperCase());
    }
    return chip;
  }

  function awardForLesson(lessonId, silent) {
    const clean = String(lessonId || "").replace(/^.*\//, "").replace(/\.json$/i, "");
    const matches = LOGIC_CHIPS.filter(c => c.lessonId === clean);
    matches.forEach(c => awardChip(c.id, silent));
    return matches;
  }

  function availableBlocks(game, extraChipId, unlockAll) {
    syncFromCompletedLessons();
    const out = [];
    LOGIC_CHIPS.forEach(chip => {
      const ok = unlockAll || ST.chips[chip.id] || chip.id === extraChipId;
      if (!ok) return;
      chip.blocks.forEach(b => {
        if (b.game === game || b.game === "both") {
          out.push(Object.assign({}, b, { chipId: chip.id, chipName: chip.name, tone: chip.tone }));
        }
      });
    });
    return out;
  }

  function _syncContinueBtn() {
    if (typeof global.S === "undefined" || !global.S.run) return;
    const q = typeof global.curQ === "function" ? global.curQ() : null;
    const btn = document.getElementById("main");
    if (btn && q && typeof global.Brilliant !== "undefined") {
      btn.classList.toggle("off", global.Brilliant.locked(q, global.S.run));
    }
  }

  /* ========================================================================
     FLAT HD CANVAS ENGINE 1: SNAKE (Matches Gradis UI + Fake-3D Blocks)
     ======================================================================== */
  function mountSnake(canvas, opts) {
    stopEngines();
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const W = opts.size || 276;
    const H = opts.size || 276;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const GRID = 12;
    const PAD = 8;
    const CELL = (W - PAD * 2) / GRID;
    const isHook = opts.mode === "hook";

    function flag(id) {
      if (isHook) return true;
      const list = ST.snakeBlocks || [];
      if (id === "mem_init") return list.includes("init_snake");
      if (id === "mem_direction") return list.includes("direction");
      if (id === "mem_apple_tail") return list.includes("if_apple");
      if (id === "mem_collisions") return list.includes("if_snake_crash");
      if (id === "mem_score") return list.includes("add_score") || list.includes("if_apple");
      if (id === "mem_body_render") return list.includes("draw_snake");
      if (id === "mem_game_loop") return list.includes("while_active");
      return false;
    }

    let snake = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let apple = { x: 9, y: 6 };
    let score = 0;
    let deaths = 0;
    let alive = true;
    let startTs = performance.now();
    let revealed = false;

    function spawnApple() {
      for (let t = 0; t < 60; t++) {
        const ax = Math.floor(Math.random() * GRID);
        const ay = Math.floor(Math.random() * GRID);
        if (!snake.some(s => s.x === ax && s.y === ay)) { apple = { x: ax, y: ay }; return; }
      }
    }

    function resetRun() {
      snake = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      alive = true;
      spawnApple();
      draw();
    }

    /* Flat Fake-3D Extruded Block (Crisp 2-tone block matching Gradis palette) */
    function drawFake3DBlock(x, y, size, topCol, sideCol, depth) {
      ctx.fillStyle = sideCol;
      ctx.fillRect(x, y + depth, size, size);
      ctx.strokeStyle = "#1c2a5e";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 0.5, y + depth + 0.5, size - 1, size - 1);

      ctx.fillStyle = topCol;
      ctx.fillRect(x, y, size, size);
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    }

    function draw() {
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = dark ? "#2e3c68" : "#1c2a5e";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = dark ? "#1a2340" : "#f4f7ff";
      ctx.fillRect(PAD, PAD, W - PAD * 2, H - PAD * 2);

      ctx.strokeStyle = dark ? "#28355c" : "#dce5fb";
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        const p = PAD + i * CELL;
        ctx.beginPath(); ctx.moveTo(p, PAD); ctx.lineTo(p, H - PAD); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(PAD, p); ctx.lineTo(W - PAD, p); ctx.stroke();
      }

      /* Smaller fake-3D orange apple block */
      if (flag("mem_init")) {
        const aSize = CELL * 0.56;
        const off = (CELL - aSize) / 2;
        drawFake3DBlock(PAD + apple.x * CELL + off, PAD + apple.y * CELL + off - 2, aSize, "#ff7a59", "#c4492b", 3.5);
      }

      /* Fake-3D green snake blocks */
      const renderCount = flag("mem_body_render") ? snake.length : 1;
      for (let i = renderCount - 1; i >= 0; i--) {
        const seg = snake[i];
        if (seg.x < 0 || seg.y < 0 || seg.x >= GRID || seg.y >= GRID) continue;
        const bSize = CELL * 0.82;
        const off = (CELL - bSize) / 2;
        const isHead = i === 0;
        drawFake3DBlock(
          PAD + seg.x * CELL + off,
          PAD + seg.y * CELL + off - 2.5,
          bSize,
          isHead ? "#2fb5a3" : "#4cd4c0",
          isHead ? "#1d8174" : "#229687",
          4.5
        );
      }

      if (typeof opts.onHud === "function") {
        const elapsed = Math.floor((performance.now() - startTs) / 1000);
        opts.onHud({
          score: flag("mem_score") ? score : 0,
          deaths, elapsed, x: snake[0].x, y: snake[0].y,
          moving: flag("mem_direction"), loopOn: flag("mem_game_loop")
        });
      }
    }

    function step() {
      if (!alive || revealed) return;

      if (isHook) {
        const elapsed = (performance.now() - startTs) / 1000;
        if (elapsed >= (opts.maxSec || 300)) {
          revealed = true;
          if (typeof opts.onHookReveal === "function") opts.onHookReveal({ score, deaths, durationSec: Math.round(elapsed) });
          return;
        }
      }

      /* Core Rule: No direction() -> Snake does NOT move at all */
      if (!flag("mem_direction")) { draw(); return; }

      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
      const hitSelf = snake.some((s, idx) => idx > 0 && s.x === head.x && s.y === head.y);

      if (flag("mem_collisions") && (hitWall || hitSelf)) {
        deaths++;
        const elapsed = (performance.now() - startTs) / 1000;
        if (isHook && elapsed >= (opts.minSec || 180)) {
          revealed = true;
          if (typeof opts.onHookReveal === "function") opts.onHookReveal({ score, deaths, durationSec: Math.round(elapsed) });
          return;
        }
        resetRun();
        return;
      }

      if (hitWall) {
        head.x = (head.x + GRID) % GRID;
        head.y = (head.y + GRID) % GRID;
      }

      snake.unshift(head);
      const onApple = flag("mem_init") && head.x === apple.x && head.y === apple.y;
      if (onApple && flag("mem_apple_tail")) {
        if (flag("mem_score")) score++;
        spawnApple();
      } else {
        snake.pop();
      }
      draw();
    }

    function setDir(dx, dy) {
      if (!flag("mem_direction")) return;
      if (dx === -dir.x && dy === -dir.y) return;
      nextDir = { x: dx, y: dy };
      if (!flag("mem_game_loop")) step();
    }

    function onKey(e) {
      const k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); setDir(0, -1); }
      else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); setDir(0, 1); }
      else if (k === "ArrowLeft" || k === "a" || k === "A") { e.preventDefault(); setDir(-1, 0); }
      else if (k === "ArrowRight" || k === "d" || k === "D") { e.preventDefault(); setDir(1, 0); }
    }

    window.addEventListener("keydown", onKey);
    const timer = flag("mem_game_loop") ? setInterval(step, 185) : null;
    const secTimer = isHook ? setInterval(() => {
      const elapsed = Math.floor((performance.now() - startTs) / 1000);
      const skipBtn = document.getElementById("a1-hook-skip");
      if (skipBtn && elapsed >= (opts.skipAfterSec || 12)) skipBtn.classList.remove("is-hide");
      if (typeof opts.onHud === "function") opts.onHud({ score, deaths, elapsed, x: snake[0].x, y: snake[0].y, moving: true, loopOn: true });
    }, 1000) : null;
    draw();

    const api = {
      step, setDir, reset: resetRun,
      getStats: () => ({ score, deaths, durationSec: Math.floor((performance.now() - startTs) / 1000) }),
      destroy() {
        if (timer) clearInterval(timer);
        if (secTimer) clearInterval(secTimer);
        window.removeEventListener("keydown", onKey);
      }
    };
    _activeEngine = api;
    return api;
  }

  /* ========================================================================
     FLAT HD CANVAS ENGINE 2: FLAPPY BIRD (Flat 2D Yellow Block Bird)
     ======================================================================== */
  function mountFlappy(canvas, opts) {
    stopEngines();
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const W = opts.width || 312;
    const H = opts.height || 220;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const blocks = ST.flappyBlocks || [];
    const hasGravity = blocks.includes("apply_gravity") || blocks.includes("set_vy");
    const hasFlap = blocks.includes("if_flap");
    const hasCollision = blocks.includes("if_flappy_crash");
    const hasScore = blocks.includes("passed_pipe");

    let bird = { x: 70, y: H * 0.42, vy: 0, size: 22 };
    let pipes = [{ x: W + 24, gapY: 66, gapH: 76, passed: false }];
    let score = 0;
    let alive = true;
    let raf = 0;
    const groundH = 24;

    function reset() {
      bird = { x: 70, y: H * 0.42, vy: 0, size: 22 };
      pipes = [{ x: W + 24, gapY: 66, gapH: 76, passed: false }];
      score = 0;
      alive = true;
    }

    function syncPills() {
      ["gravity", "flap", "collision", "score"].forEach(k => {
        const el = document.querySelector(`[data-fp-chk="${k}"]`);
        if (el) el.classList.toggle("ok", !!ST.flappyPassed[k]);
      });
      _syncContinueBtn();
    }

    function flap() {
      if (!alive) { reset(); return; }
      if (!hasFlap) return;
      bird.vy = -5.2;
      if (!ST.flappyPassed.flap) { ST.flappyPassed.flap = true; saveState(ST); syncPills(); }
    }

    function onKey(e) {
      if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); flap(); }
    }
    canvas.addEventListener("pointerdown", flap);
    window.addEventListener("keydown", onKey);

    function frame() {
      const dark = document.documentElement.dataset.theme === "dark";
      if (alive) {
        if (hasGravity) {
          bird.vy += 0.26;
          bird.y += bird.vy;
          if (bird.vy > 1.3 && !ST.flappyPassed.gravity) { ST.flappyPassed.gravity = true; saveState(ST); syncPills(); }
        }
        pipes.forEach(p => { p.x -= 2.0; });
        if (pipes[pipes.length - 1].x < W - 146) {
          pipes.push({ x: W + 24, gapY: 36 + Math.random() * 68, gapH: 76, passed: false });
        }
        if (pipes[0].x < -48) pipes.shift();

        pipes.forEach(p => {
          const inX = bird.x + bird.size > p.x && bird.x < p.x + 34;
          const hitPipe = inX && (bird.y < p.gapY || bird.y + bird.size > p.gapY + p.gapH);
          const hitGround = bird.y + bird.size >= H - groundH || bird.y <= 0;
          if (hasCollision && (hitPipe || hitGround)) {
            alive = false;
            if (!ST.flappyPassed.collision) { ST.flappyPassed.collision = true; saveState(ST); syncPills(); }
          }
          if (hasScore && !p.passed && p.x + 34 < bird.x) {
            p.passed = true; score++;
            if (!ST.flappyPassed.score) { ST.flappyPassed.score = true; saveState(ST); syncPills(); }
          }
        });
      }

      ctx.fillStyle = dark ? "#1a2340" : "#eef3ff";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = dark ? "#28355c" : "#d6dff5";
      ctx.fillRect(0, H - groundH, W, groundH);
      ctx.strokeStyle = dark ? "#4a5c8f" : "#1c2a5e";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, H - groundH); ctx.lineTo(W, H - groundH); ctx.stroke();

      /* Flat Teal/Green Pipes matching Gradis */
      pipes.forEach(p => {
        ctx.fillStyle = "#2fb5a3";
        ctx.strokeStyle = "#1c2a5e";
        ctx.lineWidth = 1.8;
        ctx.fillRect(p.x, 0, 34, p.gapY);
        ctx.strokeRect(p.x, 0, 34, p.gapY);
        const botY = p.gapY + p.gapH;
        ctx.fillRect(p.x, botY, 34, H - groundH - botY);
        ctx.strokeRect(p.x, botY, 34, H - groundH - botY);
      });

      /* Flat 2D Yellow Block Bird (Gradis --y) */
      ctx.fillStyle = "#ffcb3d";
      ctx.strokeStyle = "#1c2a5e";
      ctx.lineWidth = 1.8;
      ctx.fillRect(bird.x, bird.y, bird.size, bird.size);
      ctx.strokeRect(bird.x, bird.y, bird.size, bird.size);

      if (typeof opts.onHud === "function") opts.onHud({ score, alive });
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    const api = {
      flap, reset,
      destroy() {
        cancelAnimationFrame(raf);
        canvas.removeEventListener("pointerdown", flap);
        window.removeEventListener("keydown", onKey);
      }
    };
    _activeEngine = api;
    return api;
  }

  /* ========================================================================
     NATIVE GRADIS BEAT RENDERERS (Inside js/brilliant.js Lessons)
     ======================================================================== */
  function isBeatLocked(p, pi, br) {
    if (!p || !p.required) return false;
    if (p.kind === "act1_hook") return !ST.hook.done;
    if (p.kind === "act1_snake" && p.requiredBlock) {
      return !(ST.snakeBlocks || []).includes(p.requiredBlock);
    }
    if (p.kind === "act1_duels") {
      return !DUELS.every(d => ST.duels && ST.duels[d.id] && ST.duels[d.id].ok);
    }
    if (p.kind === "act1_flappy") {
      const fp = ST.flappyPassed || {};
      return !(fp.gravity && fp.flap && fp.collision && fp.score);
    }
    return false;
  }

  function renderHookBeat(p, pi) {
    if (ST.hook.done) {
      return `<div class="card br-beat a1-beat" data-br-beat="${pi}">
        <div class="br-bhd">
          <span class="br-btag t">PAUSE TWO SECONDS</span>
          <b>Now Let's Rebuild Your Game From Scratch</b>
        </div>
        <div class="a1-reveal-box">
          <p>You scored <b>${ST.hook.score}</b> in <b>${Math.max(1, ST.hook.deaths)}</b> run(s). We aren't going to memorize definitions up front — we will restore Snake's <b>7 lost memories</b> one by one, earn <b>Logic Chips</b>, and finish Act 1 by building <b>Flappy Bird</b> yourself.</p>
          <button type="button" class="btn w a1-sm-btn" data-a="act1:replay-hook:${pi}">PLAY HOOK AGAIN</button>
        </div>
      </div>`;
    }
    requestAnimationFrame(() => {
      const cv = document.getElementById("a1-hook-cv-" + pi);
      if (!cv) return;
      mountSnake(cv, {
        mode: "hook",
        minSec: p.minSec || 180,
        maxSec: p.maxSec || 300,
        skipAfterSec: p.skipAfterSec || 12,
        onHud(h) {
          const el = document.getElementById("a1-hook-hud-" + pi);
          if (el) el.textContent = `Score ${h.score} · Runs ${h.deaths} · ${h.elapsed}s`;
        },
        onHookReveal(stats) {
          ST.hook = Object.assign({ done: true }, stats);
          saveState(ST);
          if (_repaintCb) _repaintCb(pi);
          _syncContinueBtn();
        }
      });
    });

    return `<div class="card br-beat a1-beat" data-br-beat="${pi}">
      <div class="br-bhd">
        <span class="br-btag y">PLAY FIRST</span>
        <b>${_md(p.title || "Get the Highest Score You Can")}</b>
      </div>
      ${p.goal ? `<div class="br-btxt">${_md(p.goal)}</div>` : ""}
      <div class="dlv2-map-card a1-stage-card">
        <div class="dlv2-mbar">
          <span class="dlv2-district">SNAKE HOOK</span>
          <span class="a1-hud-pill" id="a1-hook-hud-${pi}">Score 0 · Runs 0 · 0s</span>
        </div>
        <div class="a1-stage-inner">
          <canvas id="a1-hook-cv-${pi}" class="a1-canvas"></canvas>
          <div class="a1-dpad">
            <button type="button" class="a1-dp" data-a="act1:dir:0:-1" aria-label="Up">▲</button>
            <div class="a1-dpad-mid">
              <button type="button" class="a1-dp" data-a="act1:dir:-1:0" aria-label="Left">◀</button>
              <button type="button" class="a1-dp" data-a="act1:dir:0:1" aria-label="Down">▼</button>
              <button type="button" class="a1-dp" data-a="act1:dir:1:0" aria-label="Right">▶</button>
            </div>
          </div>
          <button type="button" class="a1-link-btn is-hide" id="a1-hook-skip" data-a="act1:skip-hook:${pi}">Ready? Reveal my broken Snake →</button>
        </div>
      </div>
    </div>`;
  }

  function renderMemoriesBeat(p, pi) {
    syncFromCompletedLessons();
    const restoredCount = SNAKE_MEMORIES.filter(m => hasMemory(m.id)).length;
    const rows = SNAKE_MEMORIES.map(m => {
      const unlocked = hasMemory(m.id);
      const isFresh = ST.newlyUnlocked === m.id;
      const isHi = p.highlightMemory === m.id;
      const isDir = m.id === "mem_direction";
      return `<div class="a1-mem-row ${unlocked ? "is-open" : "is-lost"}${isFresh ? " is-fresh" : ""}${isHi ? " is-hi" : ""}">
        <span class="a1-mem-ic">${unlocked ? SVG.unlock : SVG.lock}</span>
        <div class="a1-mem-body">
          <div class="a1-mem-title">
            <span>${m.title}</span>
            ${isDir ? `<span class="chip b">${SVG.key} direction()</span>` : ""}
          </div>
          <code class="a1-mem-code">${unlocked ? _esc(m.code) : "████████████████████████"}</code>
          ${isDir ? `<div class="a1-mem-note">${unlocked
            ? "Active: direction() listens for Arrow / WASD keys so Snake moves in that direction."
            : "Locked: Without direction(), Snake cannot read keys and sits completely still."}</div>` : ""}
        </div>
        <span class="chip ${unlocked ? "t" : ""}">${unlocked ? "RESTORED" : "LOCKED"}</span>
      </div>`;
    }).join("");

    const bugs = SNAKE_MEMORIES.filter(m => !hasMemory(m.id)).slice(0, 4).map(m =>
      `<div class="a1-obs-item">${SVG.eye}<span><b>Observation:</b> ${_md(m.brokenObs)}</span></div>`
    ).join("");

    return `<div class="card br-beat a1-beat" data-br-beat="${pi}">
      <div class="br-bhd">
        <span class="br-btag">LOST SNAKE MEMORIES</span>
        <b>${_md(p.title || "Snake Algorithm Blueprint")} (${restoredCount}/${SNAKE_MEMORIES.length})</b>
      </div>
      ${p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : ""}
      <div class="a1-mem-list">${rows}</div>
      ${bugs
        ? `<div class="a1-obs-box">${bugs}</div>`
        : `<div class="a1-obs-box is-ok">${SVG.check} All 7 Snake Memories restored!</div>`}
    </div>`;
  }

  function renderSnakeBeat(p, pi) {
    const blocks = availableBlocks("snake", p.previewChip, !!p.unlockAllPreview);
    const active = ST.snakeBlocks || [];
    const goalMet = !p.requiredBlock || active.includes(p.requiredBlock);

    requestAnimationFrame(() => {
      const cv = document.getElementById("a1-snake-cv-" + pi);
      if (!cv) return;
      mountSnake(cv, {
        mode: "live",
        onHud(h) {
          const el = document.getElementById("a1-snake-hud-" + pi);
          if (el) {
            el.textContent = h.moving
              ? `Score ${h.score} · (${h.x},${h.y}) · direction() ON`
              : `Score ${h.score} · STILL (no direction())`;
          }
        }
      });
    });

    const paletteHtml = blocks.map(b => {
      const on = active.includes(b.id);
      const isReq = p.requiredBlock === b.id;
      return `<button type="button" class="a1-blk-pill${on ? " is-on" : ""}${isReq && !on ? " is-req" : ""}" data-a="act1:blk:snake:${b.id}:${pi}">
        <div class="a1-blk-top">
          <code>${_esc(b.label)}</code>
          <span class="chip ${on ? "t" : (isReq ? "y" : "")}">${on ? "WIRED" : (isReq ? "TAP TO WIRE" : "ADD")}</span>
        </div>
        <small>${_esc(b.desc)}</small>
      </button>`;
    }).join("");

    const codeSrc = blocks.filter(b => active.includes(b.id)).map(b => b.code).join("\n") || "// Tap a Logic Chip block to wire it into Snake";
    const codeHtml = typeof global.pseudoHighlight === "function" ? global.pseudoHighlight(codeSrc) : _esc(codeSrc);

    return `<div class="card br-beat a1-beat" data-br-beat="${pi}">
      <div class="br-bhd">
        <span class="br-btag t">LIVE BROKEN SNAKE</span>
        <b>${_md(p.title || "Snake Logic Sandbox")}</b>
      </div>
      ${p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : ""}
      <div class="dlv2-grid a1-grid">
        <div class="dlv2-col-map">
          <div class="dlv2-map-card">
            <div class="dlv2-mbar">
              <span class="dlv2-district">SNAKE GRID</span>
              <span class="a1-hud-pill" id="a1-snake-hud-${pi}">Score 0</span>
            </div>
            <div class="a1-stage-inner">
              <canvas id="a1-snake-cv-${pi}" class="a1-canvas"></canvas>
              <div class="a1-dpad">
                <button type="button" class="a1-dp" data-a="act1:dir:0:-1" aria-label="Up">▲</button>
                <div class="a1-dpad-mid">
                  <button type="button" class="a1-dp" data-a="act1:dir:-1:0" aria-label="Left">◀</button>
                  <button type="button" class="a1-dp" data-a="act1:dir:0:1" aria-label="Down">▼</button>
                  <button type="button" class="a1-dp" data-a="act1:dir:1:0" aria-label="Right">▶</button>
                </div>
              </div>
              <div class="a1-btn-row">
                <button type="button" class="btn blk-run-btn" data-a="act1:step-snake">STEP TICK</button>
                <button type="button" class="btn w blk-run-btn" data-a="act1:reset-snake">RESET</button>
              </div>
            </div>
          </div>
          ${goalMet && p.successNote ? `<div class="dlv2-msg ok">${SVG.check} <span>${_md(p.successNote)}</span></div>` : ""}
        </div>
        <div class="dlv2-col-blk">
          <div class="blk-panel">
            <div class="blk-pbar">
              <span class="blk-sec-lbl">LOGIC CHIP BLOCKS</span>
              <span class="chip b">${active.length} WIRED</span>
            </div>
            <div class="a1-blk-wrap">
              <div class="a1-blk-palette">${paletteHtml}</div>
              <div class="a1-code-hd">LIVE PSEUDOCODE</div>
              <pre class="a1-code-box">${codeHtml}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderDuelsBeat(p, pi) {
    const passed = DUELS.filter(d => ST.duels && ST.duels[d.id] && ST.duels[d.id].ok).length;
    const cards = DUELS.map((d, idx) => {
      const ans = ST.duels && ST.duels[d.id];
      const optsHtml = d.options.map(o => {
        const picked = ans && ans.pick === o.id;
        const cls = picked ? (o.ok ? " ok" : " bad") : "";
        return `<button type="button" class="opt a1-duel-opt${cls}" data-a="act1:duel:${d.id}:${o.id}:${pi}">
          <span class="k">${o.id === d.options[0].id ? "A" : "B"}</span>
          <code>${_esc(o.label)}</code>
        </button>`;
      }).join("");
      const fb = ans
        ? `<div class="dlv2-msg ${ans.ok ? "ok" : "bad"}">${ans.ok ? SVG.check : SVG.cross}<span>${_esc(ans.ok ? d.whyRight : d.whyWrong)}</span></div>`
        : "";
      return `<div class="a1-duel-item">
        <div class="a1-duel-q"><b>Duel ${idx + 1}.</b> ${_esc(d.scenario)}</div>
        ${optsHtml}
        ${fb}
      </div>`;
    }).join("");

    return `<div class="card br-beat a1-beat" data-br-beat="${pi}">
      <div class="br-bhd">
        <span class="br-btag y">BONUS · DISCERNMENT DUELS</span>
        <b>${_md(p.title || "Why This Chip — Not Its Look-Alike?")} (${passed}/${DUELS.length})</b>
      </div>
      ${p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : ""}
      <div class="a1-duel-list">${cards}</div>
    </div>`;
  }

  function renderFlappyBeat(p, pi) {
    const blocks = availableBlocks("flappy", null, true);
    const active = ST.flappyBlocks || [];
    const fp = ST.flappyPassed || {};

    requestAnimationFrame(() => {
      const cv = document.getElementById("a1-flappy-cv-" + pi);
      if (!cv) return;
      mountFlappy(cv, {
        onHud(h) {
          const el = document.getElementById("a1-flappy-hud-" + pi);
          if (el) el.textContent = h.alive ? `Score ${h.score} · Tap or Space` : `Game Over (${h.score}) · Tap to retry`;
        }
      });
    });

    const paletteHtml = blocks.map(b => {
      const on = active.includes(b.id);
      return `<button type="button" class="a1-blk-pill${on ? " is-on" : ""}" data-a="act1:blk:flappy:${b.id}:${pi}">
        <div class="a1-blk-top">
          <code>${_esc(b.label)}</code>
          <span class="chip ${on ? "t" : ""}">${on ? "WIRED" : "ADD"}</span>
        </div>
        <small>${_esc(b.desc)}</small>
      </button>`;
    }).join("");

    const codeSrc = blocks.filter(b => active.includes(b.id)).map(b => b.code).join("\n") || "// Wire Gravity, Flap, Collision, and Score blocks from your Logic Chips";
    const codeHtml = typeof global.pseudoHighlight === "function" ? global.pseudoHighlight(codeSrc) : _esc(codeSrc);

    return `<div class="card br-beat a1-beat" data-br-beat="${pi}">
      <div class="br-bhd">
        <span class="br-btag y">ACT 1 BOSS · TRANSFER SANDBOX</span>
        <b>${_md(p.title || "Build Flappy Bird With Your Logic Chips")}</b>
      </div>
      ${p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : ""}
      <div class="dlv2-grid a1-grid">
        <div class="dlv2-col-map">
          <div class="dlv2-map-card">
            <div class="dlv2-mbar">
              <span class="dlv2-district">FLAPPY SANDBOX</span>
              <span class="a1-hud-pill" id="a1-flappy-hud-${pi}">Score 0 · Tap or Space</span>
            </div>
            <div class="a1-stage-inner">
              <canvas id="a1-flappy-cv-${pi}" class="a1-canvas"></canvas>
              <div class="a1-checks">
                <span class="a1-chk${fp.gravity ? " ok" : ""}" data-fp-chk="gravity">Gravity</span>
                <span class="a1-chk${fp.flap ? " ok" : ""}" data-fp-chk="flap">Flap Impulse</span>
                <span class="a1-chk${fp.collision ? " ok" : ""}" data-fp-chk="collision">Pipe Collision</span>
                <span class="a1-chk${fp.score ? " ok" : ""}" data-fp-chk="score">Pipe Score</span>
              </div>
              <div class="a1-btn-row">
                <button type="button" class="btn blk-run-btn" data-a="act1:flap">FLAP</button>
                <button type="button" class="btn w blk-run-btn" data-a="act1:reset-flappy">RESET</button>
              </div>
            </div>
          </div>
        </div>
        <div class="dlv2-col-blk">
          <div class="blk-panel">
            <div class="blk-pbar">
              <span class="blk-sec-lbl">YOUR ACT 1 LOGIC CHIPS</span>
              <span class="chip b">${active.length} WIRED</span>
            </div>
            <div class="a1-blk-wrap">
              <div class="a1-blk-palette">${paletteHtml}</div>
              <div class="a1-code-hd">LIVE FLAPPY PSEUDOCODE</div>
              <pre class="a1-code-box">${codeHtml}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderBeat(p, pi, br, repaintCb) {
    _repaintCb = repaintCb || _repaintCb;
    if (p.kind === "act1_hook") return renderHookBeat(p, pi);
    if (p.kind === "act1_memories") return renderMemoriesBeat(p, pi);
    if (p.kind === "act1_snake") return renderSnakeBeat(p, pi);
    if (p.kind === "act1_duels") return renderDuelsBeat(p, pi);
    if (p.kind === "act1_flappy") return renderFlappyBeat(p, pi);
    return "";
  }

  function recapRewardCardHtml(lessonId) {
    const chip = chipForLesson(lessonId);
    if (!chip) return "";
    const mem = SNAKE_MEMORIES.find(m => m.id === chip.memoryId);
    const blkList = chip.blocks.map(b =>
      `<div class="a1-rw-blk"><code>${_esc(b.label)}</code><span>${_esc(b.desc)}</span></div>`
    ).join("");
    return `<div class="a1-rw-card is-fresh">
      <div class="a1-rw-hd">
        <span class="a1-rw-ic">${SVG.spark}</span>
        <div>
          <span class="lbl">LOGIC CHIP &amp; MEMORY RESTORED</span>
          <b>${_esc(chip.name)}${mem ? " → " + _esc(mem.title) : ""}</b>
        </div>
      </div>
      <div class="a1-rw-blks">${blkList}</div>
    </div>`;
  }

  function handleAction(v) {
    if (v.startsWith("skip-hook:")) {
      const pi = +v.slice(10);
      const stats = (_activeEngine && _activeEngine.getStats) ? _activeEngine.getStats() : { score: 0, deaths: 0, durationSec: 0 };
      stopEngines();
      ST.hook = Object.assign({ done: true }, stats);
      saveState(ST);
      if (_repaintCb) _repaintCb(pi);
      _syncContinueBtn();
      return true;
    }
    if (v.startsWith("replay-hook:")) {
      const pi = +v.slice(12);
      ST.hook.done = false;
      saveState(ST);
      if (_repaintCb) _repaintCb(pi);
      _syncContinueBtn();
      return true;
    }
    if (v.startsWith("dir:")) {
      const [dx, dy] = v.slice(4).split(":").map(Number);
      if (_activeEngine && _activeEngine.setDir) _activeEngine.setDir(dx, dy);
      return true;
    }
    if (v === "step-snake") { if (_activeEngine && _activeEngine.step) _activeEngine.step(); return true; }
    if (v === "reset-snake" || v === "reset-flappy") { if (_activeEngine && _activeEngine.reset) _activeEngine.reset(); return true; }
    if (v === "flap") { if (_activeEngine && _activeEngine.flap) _activeEngine.flap(); return true; }
    if (v.startsWith("blk:")) {
      const [, game, blkId, piStr] = v.split(":");
      const key = game === "snake" ? "snakeBlocks" : "flappyBlocks";
      const arr = Array.isArray(ST[key]) ? ST[key] : (ST[key] = []);
      const i = arr.indexOf(blkId);
      if (i >= 0) arr.splice(i, 1); else arr.push(blkId);
      saveState(ST);
      if (_repaintCb && piStr != null) _repaintCb(+piStr);
      _syncContinueBtn();
      return true;
    }
    if (v.startsWith("duel:")) {
      const [, duelId, optId, piStr] = v.split(":");
      const duel = DUELS.find(d => d.id === duelId);
      if (!duel) return true;
      const opt = duel.options.find(o => o.id === optId);
      ST.duels = ST.duels || {};
      ST.duels[duelId] = { pick: optId, ok: !!(opt && opt.ok) };
      saveState(ST);
      if (typeof global.Sfx !== "undefined" && typeof global.Sfx.answer === "function") {
        global.Sfx.answer(null, { got: (opt && opt.ok) ? 1 : 0, max: 1 });
      }
      if (_repaintCb && piStr != null) _repaintCb(+piStr);
      _syncContinueBtn();
      return true;
    }
    return false;
  }

  global.GradisAct1 = {
    LOGIC_CHIPS,
    SNAKE_MEMORIES,
    DUELS,
    getState: () => ST,
    awardChip,
    awardForLesson,
    chipForLesson,
    recapRewardCardHtml,
    isBeatLocked,
    renderBeat,
    handleAction,
    stopEngines,
    mountSnake,
    mountFlappy
  };
})(window);
