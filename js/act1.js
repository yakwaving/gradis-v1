/* ==========================================================================
   Gradis Act 1 — Snake & Flappy Bird, Lost Memory Cards, Logic Chips & Duels
   ========================================================================== */
(function (global) {
  "use strict";

  const K_ACT1 = "gradis_act1_state_v1";

  /* ---- Flat Geometric SVG Icons (Zero Emojis) ---- */
  const SVG = {
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6"/></svg>',
    chip: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5"/></svg>',
    play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>',
    eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 10 18 20 6"/></svg>',
    cross: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    key: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="13" width="6" height="6" rx="1"/><rect x="9" y="7" width="6" height="6" rx="1"/><rect x="15" y="13" width="6" height="6" rx="1"/><rect x="9" y="13" width="6" height="6" rx="1"/></svg>',
    compass: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="13,2 4,14 11,14 10,22 20,10 13,10"/></svg>'
  };

  /* ---- Logic Chips -> Usable Sandbox Pseudocode Blocks ---- */
  const LOGIC_CHIPS = [
    {
      id: "sequence",
      name: "Sequence Chip",
      lessonId: "c01l01",
      memoryId: "mem_init",
      color: "#22C55E",
      summary: "Runs instructions in strict top-to-bottom order.",
      blocks: [
        {
          id: "init_snake",
          game: "snake",
          label: "init_snake()",
          kind: "special",
          code: "CALL init_snake()",
          desc: "Places the snake head, spawns the first apple, and resets score to 0."
        },
        {
          id: "move_snake",
          game: "snake",
          label: "move_snake()",
          kind: "special",
          code: "CALL move_snake()",
          desc: "Steps the snake head forward one cell in the active direction."
        }
      ]
    },
    {
      id: "variable",
      name: "Variable & Direction Chip",
      lessonId: "c01l02",
      memoryId: "mem_direction",
      color: "#3B82F6",
      summary: "Stores changing state (direction, score, velocity).",
      blocks: [
        {
          id: "direction",
          game: "snake",
          label: "direction()",
          kind: "special",
          highlight: true,
          code: "dir ← direction()",
          desc: "Special input block: enables pressing Arrow / WASD keys so the snake moves in that direction."
        },
        {
          id: "set_vy",
          game: "flappy",
          label: "vy ← vy + gravity",
          kind: "var",
          code: "vy ← vy + 0.35",
          desc: "Stores and increases vertical fall speed every tick."
        }
      ]
    },
    {
      id: "trace",
      name: "Trace & Accumulator Chip",
      lessonId: "c01l03",
      memoryId: "mem_score",
      color: "#8B5CF6",
      summary: "Tracks live coordinates and increments running totals.",
      blocks: [
        {
          id: "add_score",
          game: "both",
          label: "score ← score + 1",
          kind: "var",
          code: "score ← score + 1",
          desc: "Updates the live score counter whenever a goal is reached."
        },
        {
          id: "watch_state",
          game: "both",
          label: "TRACE(x, y, score)",
          kind: "debug",
          code: "PRINT x, y, score",
          desc: "Displays live state values under the game grid as you play."
        }
      ]
    },
    {
      id: "if_else",
      name: "Decision Chip (IF / ELSE)",
      lessonId: "c01l04",
      memoryId: "mem_apple_tail",
      color: "#F59E0B",
      summary: "Chooses cleanly between two exclusive branches.",
      blocks: [
        {
          id: "if_apple",
          game: "snake",
          label: "IF touching_apple() THEN grow_snake() ELSE drop_tail()",
          kind: "ctrl",
          code: "IF touching_apple() THEN\n  CALL grow_snake()\n  score ← score + 1\nELSE\n  CALL drop_tail()\nEND IF",
          desc: "Keeps the tail to grow when eating an apple; drops the tail on normal movement."
        },
        {
          id: "if_flap",
          game: "flappy",
          label: "IF key_pressed() THEN flap()",
          kind: "ctrl",
          code: "IF key_pressed() THEN\n  CALL flap()\nEND IF",
          desc: "Applies an instant upward impulse to the flat yellow bird on Tap or Space."
        }
      ]
    },
    {
      id: "boolean_logic",
      name: "Boolean Guard Chip (AND / OR)",
      lessonId: "c02l01",
      memoryId: "mem_collisions",
      color: "#EF4444",
      summary: "Combines multiple hazard rules with OR / AND / NOT.",
      blocks: [
        {
          id: "if_snake_crash",
          game: "snake",
          label: "IF touching_wall() OR touching_body() THEN end_game()",
          kind: "ctrl",
          code: "IF touching_wall() OR touching_body() THEN\n  CALL end_game()\nEND IF",
          desc: "Stops the run when the snake head crosses any border OR hits its own body."
        },
        {
          id: "if_flappy_crash",
          game: "flappy",
          label: "IF touching_pipe() OR touching_ground() THEN end_game()",
          kind: "ctrl",
          code: "IF touching_pipe() OR touching_ground() THEN\n  CALL end_game()\nEND IF",
          desc: "Ends the Flappy run immediately when hitting any pipe, floor, or ceiling."
        }
      ]
    },
    {
      id: "for_loop",
      name: "Counted Loop Chip (FOR)",
      lessonId: "c02l02",
      memoryId: "mem_body_render",
      color: "#10B981",
      summary: "Repeats a known number of times across a list of segments.",
      blocks: [
        {
          id: "draw_snake",
          game: "snake",
          label: "FOR i ← 0 TO LEN(body) - 1 DO draw_block(body[i])",
          kind: "ctrl",
          code: "FOR i ← 0 TO LEN(body) - 1 DO\n  CALL draw_block(body[i])\nEND FOR",
          desc: "Loops over every segment in the snake body to render all blocks on the grid."
        }
      ]
    },
    {
      id: "while_loop",
      name: "Condition Loop Chip (WHILE)",
      lessonId: "c02l03",
      memoryId: "mem_game_loop",
      color: "#0EA5E9",
      summary: "Keeps a game ticking until an unpredictable stop event occurs.",
      blocks: [
        {
          id: "while_active",
          game: "both",
          label: "WHILE game_active DO ... END WHILE",
          kind: "ctrl",
          code: "WHILE game_active DO\n  CALL move_snake()\nEND WHILE",
          desc: "Runs the game loop continuously instead of waiting for manual single-step clicks."
        },
        {
          id: "apply_gravity",
          game: "flappy",
          label: "apply_gravity()",
          kind: "special",
          code: "CALL apply_gravity()",
          desc: "Continuously pulls the flat block bird downward each frame."
        }
      ]
    },
    {
      id: "nested_control",
      name: "Assembly Chip (Loops + IF)",
      lessonId: "c02l04",
      memoryId: "mem_all",
      color: "#111827",
      summary: "Nests decisions inside loops cleanly and unlocks the Flappy Bird Boss.",
      blocks: [
        {
          id: "passed_pipe",
          game: "flappy",
          label: "IF passed_pipe() THEN score ← score + 1",
          kind: "ctrl",
          code: "IF passed_pipe() THEN\n  score ← score + 1\nEND IF",
          desc: "Awards exactly 1 point each time the bird clears a pipe gap."
        }
      ]
    }
  ];

  /* ---- Lost Memories of the Snake Algorithm ---- */
  const SNAKE_MEMORIES = [
    {
      id: "mem_init",
      title: "1. World Setup",
      chipId: "sequence",
      lessonId: "c01l01",
      code: "CALL init_snake()   // head, apple, score ← 0",
      brokenObs: "No apple appears on the grid until World Setup is restored."
    },
    {
      id: "mem_game_loop",
      title: "2. Main Game Loop",
      chipId: "while_loop",
      lessonId: "c02l03",
      code: "WHILE game_active DO",
      brokenObs: "Continuous loop is locked — Snake only advances when you click Step 1 Tick."
    },
    {
      id: "mem_direction",
      title: "3. Direction Input",
      chipId: "variable",
      lessonId: "c01l02",
      code: "  dir ← direction()   // press a key to move the snake that way",
      brokenObs: "The snake sits completely still and ignores keys → Restore Direction Input (`direction()`)."
    },
    {
      id: "mem_collisions",
      title: "4. Collision Guard",
      chipId: "boolean_logic",
      lessonId: "c02l01",
      code: "  IF touching_wall() OR touching_body() THEN CALL end_game()",
      brokenObs: "The snake passes straight through walls and its own body without losing."
    },
    {
      id: "mem_apple_tail",
      title: "5. Apple & Tail Rule",
      chipId: "if_else",
      lessonId: "c01l04",
      code: "  IF touching_apple() THEN CALL grow_snake() ELSE CALL drop_tail()",
      brokenObs: "The snake glides over apples without eating them or growing."
    },
    {
      id: "mem_score",
      title: "6. Score Counter",
      chipId: "trace",
      lessonId: "c01l03",
      code: "  IF touching_apple() THEN score ← score + 1",
      brokenObs: "The score stays frozen at 0 even when the snake eats apples."
    },
    {
      id: "mem_body_render",
      title: "7. Body Renderer",
      chipId: "for_loop",
      lessonId: "c02l02",
      code: "  FOR i ← 0 TO LEN(body) - 1 DO CALL draw_block(body[i])",
      brokenObs: "Only the head block is rendered — trailing body segments stay invisible."
    }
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
      whyWrong: "A FOR loop forces a fixed tick count ahead of time — either the game cuts off early while the player is alive, or keeps ticking after death.",
      whyRight: "You never know in advance how many ticks a player will survive. WHILE keeps running as long as game_active stays TRUE."
    },
    {
      id: "for_vs_while_body",
      scenario: "Draw every segment of a snake whose body length is currently known (LEN(body)).",
      options: [
        { id: "for", label: "FOR i ← 0 TO LEN(body) - 1 DO", ok: true },
        { id: "while", label: "WHILE TRUE DO", ok: false }
      ],
      whyWrong: "When the exact segment count is already known, a manual WHILE loop adds boilerplate and risks an infinite loop if you forget i ← i + 1.",
      whyRight: "Counted FOR loops are tailor-made when you know the exact number of items to visit."
    },
    {
      id: "or_vs_and_walls",
      scenario: "End the game when the snake head crosses the left, right, top, OR bottom border.",
      options: [
        { id: "or", label: "x < 0 OR x ≥ 12 OR y < 0 OR y ≥ 12", ok: true },
        { id: "and", label: "x < 0 AND x ≥ 12 AND y < 0 AND y ≥ 12", ok: false }
      ],
      whyWrong: "The snake cannot be past the left wall AND past the right wall at the exact same moment — AND evaluates to FALSE forever, making the snake immortal.",
      whyRight: "OR triggers the moment ANY single boundary is crossed."
    },
    {
      id: "ifelse_vs_two_ifs",
      scenario: "Either eat the apple (keep tail) OR take a normal step (drop tail) on one tick.",
      options: [
        { id: "ifelse", label: "IF touching_apple() THEN grow_snake() ELSE drop_tail()", ok: true },
        { id: "twoifs", label: "Two separate IF blocks back-to-back", ok: false }
      ],
      whyWrong: "If the first IF spawns a new apple elsewhere, a second separate IF checking NOT touching_apple() can also fire on the exact same tick and erase your growth!",
      whyRight: "IF / ELSE guarantees mutually exclusive branches — exactly one path runs per tick."
    },
    {
      id: "order_move_check",
      scenario: "Order two blocks inside a Snake tick so the head never renders ghosted inside a wall.",
      options: [
        { id: "move_first", label: "1. move_snake()  →  2. check collision", ok: true },
        { id: "check_first", label: "1. check collision  →  2. move_snake()", ok: false }
      ],
      whyWrong: "Checking before moving tests the old safe position, then steps the head into the wall — causing a 1-tick ghost bug.",
      whyRight: "Compute the new head position first, then immediately guard it before rendering."
    }
  ];

  /* ---- Persistent State ---- */
  function defaultState() {
    return {
      hook: { completed: false, skipped: false, score: 0, deaths: 0, durationSec: 0 },
      chips: {},
      memories: {},
      newlyUnlocked: null,
      newlyUnlockedChip: null,
      snakeSandboxBlocks: ["init_snake", "move_snake"],
      flappySandboxBlocks: [],
      flappyPassed: { gravity: false, flap: false, collision: false, score: false },
      duels: {},
      tab: "memories"
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(K_ACT1);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(st) {
    try { localStorage.setItem(K_ACT1, JSON.stringify(st)); } catch (_) {}
  }

  let ST = loadState();
  let _activeEngine = null;

  function syncFromCompletedLessons() {
    if (typeof global.isLessonDone !== "function") return;
    let changed = false;
    LOGIC_CHIPS.forEach(chip => {
      const done = global.isLessonDone(chip.lessonId) || global.isLessonDone("Algorithms/" + chip.lessonId);
      if (done && !ST.chips[chip.id]) {
        ST.chips[chip.id] = true;
        if (chip.memoryId && chip.memoryId !== "mem_all") {
          ST.memories[chip.memoryId] = true;
        }
        changed = true;
      }
    });
    if (changed) saveState(ST);
  }

  function stopEngines() {
    if (_activeEngine && typeof _activeEngine.destroy === "function") {
      _activeEngine.destroy();
    }
    _activeEngine = null;
  }

  function hasChip(chipId) { return !!ST.chips[chipId]; }
  function hasMemory(memId) { return !!ST.memories[memId]; }

  function awardChip(chipId, silent) {
    const chip = LOGIC_CHIPS.find(c => c.id === chipId);
    if (!chip) return null;
    const wasNew = !ST.chips[chipId];
    ST.chips[chipId] = true;
    ST.newlyUnlockedChip = chipId;
    if (chip.memoryId && chip.memoryId !== "mem_all") {
      ST.memories[chip.memoryId] = true;
      ST.newlyUnlocked = chip.memoryId;
    }
    /* Auto-equip newly unlocked snake blocks so student feels instant repair */
    chip.blocks.forEach(b => {
      if ((b.game === "snake" || b.game === "both") && !ST.snakeSandboxBlocks.includes(b.id)) {
        ST.snakeSandboxBlocks.push(b.id);
      }
    });
    saveState(ST);
    if (wasNew && !silent && typeof global.toast === "function") {
      global.toast("LOGIC CHIP UNLOCKED · " + chip.name.toUpperCase());
    }
    return chip;
  }

  function chipForLesson(lessonId) {
    const clean = String(lessonId || "").replace(/^.*\//, "").replace(/\.json$/i, "");
    return LOGIC_CHIPS.find(c => c.lessonId === clean) || null;
  }

  function awardForLesson(lessonId, silent) {
    const clean = String(lessonId || "").replace(/^.*\//, "").replace(/\.json$/i, "");
    const matches = LOGIC_CHIPS.filter(c => c.lessonId === clean);
    matches.forEach(c => awardChip(c.id, silent));
    return matches;
  }

  function unlockedSandboxBlocks(game) {
    const out = [];
    LOGIC_CHIPS.forEach(chip => {
      if (!ST.chips[chip.id]) return;
      chip.blocks.forEach(b => {
        if (b.game === game || b.game === "both") {
          out.push(Object.assign({}, b, { chipId: chip.id, chipName: chip.name, chipColor: chip.color }));
        }
      });
    });
    return out;
  }

  function activePseudocode(game) {
    const avail = unlockedSandboxBlocks(game);
    const activeIds = game === "snake" ? (ST.snakeSandboxBlocks || []) : (ST.flappySandboxBlocks || []);
    const chosen = avail.filter(b => activeIds.includes(b.id));
    if (!chosen.length) {
      return game === "snake"
        ? "// No blocks wired yet — tap unlocked Logic Chip blocks below."
        : "// Wire Gravity, Flap, Collision, and Score blocks from your Logic Chips below.";
    }
    return chosen.map(b => b.code).join("\n");
  }

  /* ========================================================================
     FLAT HD CANVAS ENGINE 1: SNAKE (Fake-3D Extruded Blocks + Smaller Apple)
     ======================================================================== */
  function mountSnake(canvas, opts) {
    stopEngines();
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const W = opts.size || 312;
    const H = opts.size || 312;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const GRID = 12;
    const PAD = 10;
    const CELL = (W - PAD * 2) / GRID;
    const isHook = opts.mode === "hook";

    function flag(id) {
      if (isHook) return true;
      if (opts.sandbox) {
        const list = ST.snakeSandboxBlocks || [];
        if (id === "mem_init") return list.includes("init_snake");
        if (id === "mem_direction") return list.includes("direction");
        if (id === "mem_apple_tail") return list.includes("if_apple");
        if (id === "mem_collisions") return list.includes("if_snake_crash");
        if (id === "mem_score") return list.includes("add_score") || list.includes("if_apple");
        if (id === "mem_body_render") return list.includes("draw_snake");
        if (id === "mem_game_loop") return list.includes("while_active");
      }
      return hasMemory(id);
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
      for (let tries = 0; tries < 60; tries++) {
        const ax = Math.floor(Math.random() * GRID);
        const ay = Math.floor(Math.random() * GRID);
        if (!snake.some(s => s.x === ax && s.y === ay)) {
          apple = { x: ax, y: ay };
          return;
        }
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

    /* Flat Fake-3D Extruded Block (Crisp 2-tone block, zero clutter) */
    function drawFake3DBlock(x, y, size, topCol, sideCol, depth) {
      ctx.fillStyle = sideCol;
      ctx.fillRect(x, y + depth, size, size);
      ctx.strokeStyle = "#1F2937";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y + depth + 0.5, size - 1, size - 1);

      ctx.fillStyle = topCol;
      ctx.fillRect(x, y, size, size);
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#374151";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#EEF0F3";
      ctx.fillRect(PAD, PAD, W - PAD * 2, H - PAD * 2);

      ctx.strokeStyle = "#DFE3EA";
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        const p = PAD + i * CELL;
        ctx.beginPath(); ctx.moveTo(p, PAD); ctx.lineTo(p, H - PAD); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(PAD, p); ctx.lineTo(W - PAD, p); ctx.stroke();
      }

      /* Smaller fake-3D orange apple block (~58% cell size) */
      if (flag("mem_init")) {
        const aSize = CELL * 0.56;
        const off = (CELL - aSize) / 2;
        drawFake3DBlock(
          PAD + apple.x * CELL + off,
          PAD + apple.y * CELL + off - 2,
          aSize, "#FF7A30", "#C2410C", 4
        );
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
          isHead ? "#22C55E" : "#4ADE80",
          isHead ? "#15803D" : "#16A34A",
          5
        );
      }

      if (typeof opts.onHud === "function") {
        const elapsed = Math.floor((performance.now() - startTs) / 1000);
        opts.onHud({
          score: flag("mem_score") ? score : 0,
          deaths,
          elapsed,
          x: snake[0].x,
          y: snake[0].y,
          moving: flag("mem_direction"),
          loopOn: flag("mem_game_loop")
        });
      }
    }

    function step() {
      if (!alive || revealed) return;

      if (isHook) {
        const elapsed = (performance.now() - startTs) / 1000;
        if (elapsed >= 300) {
          revealed = true;
          if (typeof opts.onHookReveal === "function") opts.onHookReveal({ score, deaths, durationSec: Math.round(elapsed) });
          return;
        }
      }

      /* Core Act 1 rule: No Direction memory / direction() block -> Snake does NOT move at all */
      if (!flag("mem_direction")) {
        draw();
        return;
      }

      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
      const hitSelf = snake.some((s, idx) => idx > 0 && s.x === head.x && s.y === head.y);

      if (flag("mem_collisions") && (hitWall || hitSelf)) {
        deaths++;
        const elapsed = (performance.now() - startTs) / 1000;
        if (isHook && elapsed >= 180) {
          revealed = true;
          if (typeof opts.onHookReveal === "function") opts.onHookReveal({ score, deaths, durationSec: Math.round(elapsed) });
          return;
        }
        resetRun();
        return;
      }

      /* Without Collision Guard, wrap silently to make the missing wall-guard bug unmistakable */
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
    draw();

    const api = {
      step,
      setDir,
      reset: resetRun,
      destroy() {
        if (timer) clearInterval(timer);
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
    const W = opts.width || 336;
    const H = opts.height || 232;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const blocks = ST.flappySandboxBlocks || [];
    const hasGravity = blocks.includes("apply_gravity") || blocks.includes("set_vy");
    const hasFlap = blocks.includes("if_flap");
    const hasCollision = blocks.includes("if_flappy_crash");
    const hasScore = blocks.includes("passed_pipe");

    let bird = { x: 74, y: H * 0.42, vy: 0, size: 22 };
    let pipes = [{ x: W + 24, gapY: 74, gapH: 76, passed: false }];
    let score = 0;
    let alive = true;
    let raf = 0;
    const groundH = 26;

    function reset() {
      bird = { x: 74, y: H * 0.42, vy: 0, size: 22 };
      pipes = [{ x: W + 24, gapY: 74, gapH: 76, passed: false }];
      score = 0;
      alive = true;
    }

    function syncPills() {
      ["gravity", "flap", "collision", "score"].forEach(k => {
        const el = document.querySelector(`[data-fp-chk="${k}"]`);
        if (el) el.classList.toggle("ok", !!ST.flappyPassed[k]);
      });
    }

    function flap() {
      if (!alive) { reset(); return; }
      if (!hasFlap) return;
      bird.vy = -5.4;
      if (!ST.flappyPassed.flap) {
        ST.flappyPassed.flap = true;
        saveState(ST);
        syncPills();
      }
    }

    function onKey(e) {
      if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); flap(); }
    }
    canvas.addEventListener("pointerdown", flap);
    window.addEventListener("keydown", onKey);

    function frame() {
      if (alive) {
        if (hasGravity) {
          bird.vy += 0.27;
          bird.y += bird.vy;
          if (bird.vy > 1.3 && !ST.flappyPassed.gravity) {
            ST.flappyPassed.gravity = true;
            saveState(ST);
            syncPills();
          }
        }
        pipes.forEach(p => { p.x -= 2.05; });
        if (pipes[pipes.length - 1].x < W - 150) {
          pipes.push({ x: W + 24, gapY: 40 + Math.random() * 72, gapH: 76, passed: false });
        }
        if (pipes[0].x < -48) pipes.shift();

        pipes.forEach(p => {
          const inX = bird.x + bird.size > p.x && bird.x < p.x + 36;
          const hitPipe = inX && (bird.y < p.gapY || bird.y + bird.size > p.gapY + p.gapH);
          const hitGround = bird.y + bird.size >= H - groundH || bird.y <= 0;
          if (hasCollision && (hitPipe || hitGround)) {
            alive = false;
            if (!ST.flappyPassed.collision) {
              ST.flappyPassed.collision = true;
              saveState(ST);
              syncPills();
            }
          }
          if (hasScore && !p.passed && p.x + 36 < bird.x) {
            p.passed = true;
            score++;
            if (!ST.flappyPassed.score) {
              ST.flappyPassed.score = true;
              saveState(ST);
              syncPills();
            }
          }
        });
      }

      /* Flat HD Sky & Ground */
      ctx.fillStyle = "#F2F7FB";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#D1D5DB";
      ctx.fillRect(0, H - groundH, W, groundH);
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, H - groundH); ctx.lineTo(W, H - groundH); ctx.stroke();

      /* Flat Green Pipes */
      pipes.forEach(p => {
        ctx.fillStyle = "#22C55E";
        ctx.strokeStyle = "#1F2937";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, 0, 36, p.gapY);
        ctx.strokeRect(p.x, 0, 36, p.gapY);
        const botY = p.gapY + p.gapH;
        ctx.fillRect(p.x, botY, 36, H - groundH - botY);
        ctx.strokeRect(p.x, botY, 36, H - groundH - botY);
      });

      /* Flat 2D Yellow Block Bird (22x22) */
      ctx.fillStyle = "#FFC800";
      ctx.strokeStyle = "#1F2937";
      ctx.lineWidth = 2;
      ctx.fillRect(bird.x, bird.y, bird.size, bird.size);
      ctx.strokeRect(bird.x, bird.y, bird.size, bird.size);

      if (typeof opts.onHud === "function") {
        opts.onHud({ score, alive });
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    const api = {
      flap,
      reset,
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
     UI RENDERERS: LOST MEMORY CARD, LOGIC CHIPS, BONUS DUELS & SANDBOXES
     ======================================================================== */
  function renderLostMemoryCard() {
    const restoredCount = SNAKE_MEMORIES.filter(m => hasMemory(m.id)).length;
    const rows = SNAKE_MEMORIES.map(m => {
      const unlocked = hasMemory(m.id);
      const isFresh = ST.newlyUnlocked === m.id;
      const isDir = m.id === "mem_direction";
      return `<div class="a1-mem-row ${unlocked ? "is-open" : "is-lost"}${isFresh ? " is-fresh" : ""}">
        <span class="a1-mem-ic">${unlocked ? SVG.unlock : SVG.lock}</span>
        <div class="a1-mem-body">
          <div class="a1-mem-title">
            <span>${m.title}</span>
            ${isDir ? `<span class="a1-key-tag">${SVG.key} direction()</span>` : ""}
          </div>
          <code class="a1-mem-code">${unlocked ? m.code : "██████████████████████████████"}</code>
          ${isDir ? `<div class="a1-mem-note">${unlocked
            ? "Active: direction() lets you press Arrow / WASD keys so the snake moves in that direction."
            : "Locked: Without direction(), the snake cannot read key presses and will not move at all."}</div>` : ""}
        </div>
        <button type="button" class="a1-mem-btn" data-a="act1:toggle-mem:${m.id}">${unlocked ? "Restored" : "Locked"}</button>
      </div>`;
    }).join("");

    const bugs = SNAKE_MEMORIES.filter(m => !hasMemory(m.id)).map(m =>
      `<div class="a1-obs-item">${SVG.eye}<span><b>Observation:</b> ${m.brokenObs}</span></div>`
    ).join("");

    return `<div class="a1-card a1-lost-card">
      <div class="a1-card-hd">
        <div>
          <span class="a1-kicker">LOST SNAKE MEMORIES</span>
          <h3>Snake Algorithm Blueprint (${restoredCount}/${SNAKE_MEMORIES.length})</h3>
        </div>
        <button type="button" class="a1-pill-btn" data-a="act1:tab:snake">${SVG.play} Test Broken Snake</button>
      </div>
      <div class="a1-mem-list">${rows}</div>
      ${bugs
        ? `<div class="a1-obs-box">${bugs}</div>`
        : `<div class="a1-obs-box is-ok">${SVG.check} All 7 Snake Memories restored! Try the Bonus Duels or Flappy Bird Boss.</div>`}
    </div>`;
  }

  function renderLogicChipsTray(game) {
    const chipsHtml = LOGIC_CHIPS.map(c => {
      const owned = hasChip(c.id);
      const fresh = ST.newlyUnlockedChip === c.id;
      return `<button type="button" class="a1-chip ${owned ? "is-owned" : "is-locked"}${fresh ? " is-fresh" : ""}" style="--chip:${c.color}" data-a="act1:toggle-chip:${c.id}">
        <span class="a1-chip-ic">${owned ? SVG.chip : SVG.lock}</span>
        <span>
          <b>${c.name}</b>
          <small>${owned ? c.blocks.length + " sandbox block" + (c.blocks.length > 1 ? "s" : "") + " unlocked" : "Complete " + c.lessonId.toUpperCase() + " (tap to preview)"}</small>
        </span>
      </button>`;
    }).join("");

    const avail = unlockedSandboxBlocks(game);
    const activeIds = game === "snake" ? (ST.snakeSandboxBlocks || []) : (ST.flappySandboxBlocks || []);
    const paletteHtml = avail.length
      ? avail.map(b => {
          const on = activeIds.includes(b.id);
          return `<button type="button" class="a1-blk-pill ${on ? "is-on" : ""}${b.highlight ? " is-dir" : ""}" data-a="act1:blk:${game}:${b.id}">
            <div class="a1-blk-top">
              <code>${b.label}</code>
              <span class="a1-blk-state">${on ? "WIRED" : "ADD"}</span>
            </div>
            <small>${b.desc}</small>
          </button>`;
        }).join("")
      : `<div class="a1-empty">Complete Act 1 lessons (or tap any Logic Chip above to preview) to unlock usable pseudocode blocks here.</div>`;

    const codePreview = activePseudocode(game);
    const codeHtml = typeof global.pseudoHighlight === "function"
      ? global.pseudoHighlight(codePreview)
      : codePreview;

    return `<div class="a1-card">
      <div class="a1-card-hd">
        <div>
          <span class="a1-kicker">LOGIC CHIPS → SANDBOX BLOCKS</span>
          <h3>Each Logic Chip unlocks usable pseudocode blocks</h3>
        </div>
      </div>
      <div class="a1-chip-grid">${chipsHtml}</div>
      <div class="a1-kicker" style="margin-top:16px">USABLE ${game.toUpperCase()} PSEUDOCODE BLOCKS</div>
      <div class="a1-blk-palette">${paletteHtml}</div>
      <div class="a1-kicker" style="margin-top:14px">LIVE ASSEMBLED PSEUDOCODE</div>
      <pre class="a1-code-box">${codeHtml}</pre>
    </div>`;
  }

  function renderBonusDuels() {
    const passedCount = DUELS.filter(d => ST.duels && ST.duels[d.id] && ST.duels[d.id].ok).length;
    const cards = DUELS.map((d, idx) => {
      const ans = ST.duels && ST.duels[d.id];
      const optsHtml = d.options.map(o => {
        const picked = ans && ans.pick === o.id;
        const cls = picked ? (o.ok ? " is-ok" : " is-bad") : "";
        return `<button type="button" class="a1-duel-opt${cls}" data-a="act1:duel:${d.id}:${o.id}">
          <code>${o.label}</code>
        </button>`;
      }).join("");
      const fb = ans
        ? `<div class="a1-duel-fb ${ans.ok ? "ok" : "bad"}">${ans.ok ? SVG.check : SVG.cross}<span>${ans.ok ? d.whyRight : d.whyWrong}</span></div>`
        : "";
      return `<div class="a1-duel-item">
        <div class="a1-duel-q"><b>Duel ${idx + 1}.</b> ${d.scenario}</div>
        <div class="a1-duel-opts">${optsHtml}</div>
        ${fb}
      </div>`;
    }).join("");

    return `<div class="a1-card">
      <div class="a1-card-hd">
        <div>
          <span class="a1-kicker">BONUS CHAPTER · DISCERNMENT DUELS</span>
          <h3>Why this Logic Chip — and NOT its look-alike? (${passedCount}/${DUELS.length})</h3>
        </div>
      </div>
      <div class="a1-duel-list">${cards}</div>
    </div>
    <div class="a1-card">
      <div class="a1-card-hd">
        <div>
          <span class="a1-kicker">PORTABLE DECISION COMPASS</span>
          <h3>${SVG.compass} Which tool should I pick on a blank page?</h3>
        </div>
      </div>
      <div class="a1-compass-grid">
        <div class="a1-cmp-row"><b>Known repeat count?</b><span>Use <code>FOR</code> / <code>repeat N</code></span></div>
        <div class="a1-cmp-row"><b>Stop depends on live event?</b><span>Use <code>WHILE</code></span></div>
        <div class="a1-cmp-row"><b>Two exclusive outcomes?</b><span>Use <code>IF ... ELSE</code> (not two separate <code>IF</code>s)</span></div>
        <div class="a1-cmp-row"><b>Any 1 hazard triggers loss?</b><span>Combine with <code>OR</code> (not <code>AND</code>)</span></div>
        <div class="a1-cmp-row"><b>Need key input in Snake?</b><span>Wire <code>dir ← direction()</code> before <code>move_snake()</code></span></div>
      </div>
    </div>`;
  }

  function renderScreen() {
    syncFromCompletedLessons();
    const tab = ST.tab || "memories";
    const tabs = [
      ["hook", "1. Hook Snake"],
      ["memories", "2. Lost Memories"],
      ["snake", "3. Snake Sandbox"],
      ["bonus", "4. Bonus Duels"],
      ["flappy", "5. Flappy Boss"]
    ].map(([id, lbl]) =>
      `<button type="button" class="a1-tab ${tab === id ? "on" : ""}" data-a="act1:tab:${id}">${lbl}</button>`
    ).join("");

    let main = "";
    if (tab === "hook") {
      main = `<div class="a1-card a1-center">
        <span class="a1-kicker">3-MINUTE PLAY HOOK</span>
        <h3>Get the highest score you can.</h3>
        <canvas id="a1-snake-hook" class="a1-canvas"></canvas>
        <div class="a1-hud" id="a1-hook-hud">Score: 0 · Runs: 0 · 0s</div>
        <div class="a1-dpad">
          <button type="button" data-a="act1:dir:0:-1" aria-label="Up">▲</button>
          <div>
            <button type="button" data-a="act1:dir:-1:0" aria-label="Left">◀</button>
            <button type="button" data-a="act1:dir:0:1" aria-label="Down">▼</button>
            <button type="button" data-a="act1:dir:1:0" aria-label="Right">▶</button>
          </div>
        </div>
        <button type="button" class="a1-ghost-btn" data-a="act1:skip-hook">Skip to my broken Snake →</button>
      </div>`;
    } else if (tab === "memories") {
      main = renderLostMemoryCard() + renderLogicChipsTray("snake");
    } else if (tab === "snake") {
      main = `<div class="a1-card a1-center">
        <span class="a1-kicker">LIVE BROKEN SNAKE SANDBOX</span>
        <h3>Wire Logic Chip blocks to repair Snake</h3>
        <canvas id="a1-snake-live" class="a1-canvas"></canvas>
        <div class="a1-hud" id="a1-snake-hud">Score: 0</div>
        <div class="a1-dpad">
          <button type="button" data-a="act1:dir:0:-1" aria-label="Up">▲</button>
          <div>
            <button type="button" data-a="act1:dir:-1:0" aria-label="Left">◀</button>
            <button type="button" data-a="act1:dir:0:1" aria-label="Down">▼</button>
            <button type="button" data-a="act1:dir:1:0" aria-label="Right">▶</button>
          </div>
        </div>
        <div class="a1-btn-row">
          <button type="button" class="a1-pill-btn" data-a="act1:step-snake">Step 1 Tick</button>
          <button type="button" class="a1-pill-btn is-sec" data-a="act1:reset-snake">Reset Grid</button>
        </div>
      </div>` + renderLogicChipsTray("snake");
    } else if (tab === "bonus") {
      main = renderBonusDuels();
    } else if (tab === "flappy") {
      const fp = ST.flappyPassed || {};
      main = `<div class="a1-card a1-center">
        <span class="a1-kicker">ACT 1 TRANSFER BOSS · NO GUIDED CODE</span>
        <h3>Flappy Bird Open Sandbox</h3>
        <canvas id="a1-flappy" class="a1-canvas"></canvas>
        <div class="a1-hud" id="a1-flappy-hud">Tap canvas or press Space to flap</div>
        <div class="a1-checks">
          <span class="a1-chk ${fp.gravity ? "ok" : ""}" data-fp-chk="gravity">Gravity</span>
          <span class="a1-chk ${fp.flap ? "ok" : ""}" data-fp-chk="flap">Flap Impulse</span>
          <span class="a1-chk ${fp.collision ? "ok" : ""}" data-fp-chk="collision">Pipe Collision</span>
          <span class="a1-chk ${fp.score ? "ok" : ""}" data-fp-chk="score">Pipe Score</span>
        </div>
      </div>` + renderLogicChipsTray("flappy");
    }

    return `<div class="scr a1-scr">
      <div class="ph">
        <button class="iconb" data-a="act1:back" aria-label="Back">‹</button>
        <h2>Act 1 · Algorithms Through Play</h2>
      </div>
      <div class="body a1-body">
        <div class="a1-tabs">${tabs}</div>
        ${main}
      </div>
    </div>`;
  }

  function mountCurrentCanvas() {
    const hookCanvas = document.getElementById("a1-snake-hook");
    if (hookCanvas) {
      mountSnake(hookCanvas, {
        mode: "hook",
        onHud(h) {
          const el = document.getElementById("a1-hook-hud");
          if (el) el.textContent = `Score: ${h.score} · Runs: ${h.deaths} · ${h.elapsed}s`;
        },
        onHookReveal(stats) {
          ST.hook = Object.assign({ completed: true, skipped: false }, stats);
          ST.tab = "memories";
          saveState(ST);
          if (typeof global.modal === "function") {
            global.modal(`<h3>Pause two seconds.</h3><p>You scored <b>${stats.score}</b> in <b>${stats.deaths}</b> run(s). Now let's restore Snake's lost memories piece by piece—and collect Logic Chips to build Flappy Bird on your own.</p><button class="btn" data-a="act1:close-reveal">SEE MY LOST MEMORIES</button>`);
          } else {
            openHub("memories");
          }
        }
      });
      return;
    }

    const liveCanvas = document.getElementById("a1-snake-live");
    if (liveCanvas) {
      mountSnake(liveCanvas, {
        mode: "live",
        sandbox: true,
        onHud(h) {
          const el = document.getElementById("a1-snake-hud");
          if (el) {
            el.textContent = h.moving
              ? `Score: ${h.score} · Head (${h.x}, ${h.y}) · direction() ACTIVE`
              : `Score: ${h.score} · MOTIONLESS (Wire direction() block to move)`;
          }
        }
      });
      return;
    }

    const flappyCanvas = document.getElementById("a1-flappy");
    if (flappyCanvas) {
      mountFlappy(flappyCanvas, {
        onHud(h) {
          const el = document.getElementById("a1-flappy-hud");
          if (el) el.textContent = h.alive ? `Score: ${h.score} · Tap canvas or press Space` : `Game Over (Score ${h.score}) · Tap to retry`;
        }
      });
    }
  }

  function openHub(tab) {
    stopEngines();
    if (tab) ST.tab = tab;
    saveState(ST);
    if (typeof global.SCR === "object") global.SCR.act1 = renderScreen;
    if (typeof global.scr === "function") global.scr("act1");
    setTimeout(mountCurrentCanvas, 30);
  }

  function handleAction(v) {
    if (v === "open") { openHub(ST.hook.completed || ST.hook.skipped ? "memories" : "hook"); return true; }
    if (v === "back") { stopEngines(); if (typeof global.scr === "function") global.scr("list"); return true; }
    if (v === "close-reveal") { if (typeof global.closeModal === "function") global.closeModal(); openHub("memories"); return true; }
    if (v === "skip-hook") { ST.hook.skipped = true; saveState(ST); openHub("memories"); return true; }
    if (v === "step-snake") { if (_activeEngine && _activeEngine.step) _activeEngine.step(); return true; }
    if (v === "reset-snake") { if (_activeEngine && _activeEngine.reset) _activeEngine.reset(); return true; }
    if (v.startsWith("tab:")) { openHub(v.slice(4)); return true; }
    if (v.startsWith("dir:")) {
      const [dx, dy] = v.slice(4).split(":").map(Number);
      if (_activeEngine && _activeEngine.setDir) _activeEngine.setDir(dx, dy);
      return true;
    }
    if (v.startsWith("toggle-chip:")) {
      const id = v.slice(12);
      if (ST.chips[id]) {
        delete ST.chips[id];
        ST.newlyUnlockedChip = null;
      } else {
        awardChip(id, true);
      }
      saveState(ST);
      openHub(ST.tab);
      return true;
    }
    if (v.startsWith("toggle-mem:")) {
      const id = v.slice(11);
      ST.memories[id] = !ST.memories[id];
      ST.newlyUnlocked = ST.memories[id] ? id : null;
      saveState(ST);
      openHub(ST.tab);
      return true;
    }
    if (v.startsWith("blk:")) {
      const [, game, blkId] = v.split(":");
      const key = game === "snake" ? "snakeSandboxBlocks" : "flappySandboxBlocks";
      const arr = Array.isArray(ST[key]) ? ST[key] : (ST[key] = []);
      const i = arr.indexOf(blkId);
      if (i >= 0) arr.splice(i, 1); else arr.push(blkId);
      saveState(ST);
      openHub(ST.tab);
      return true;
    }
    if (v.startsWith("duel:")) {
      const [, duelId, optId] = v.split(":");
      const duel = DUELS.find(d => d.id === duelId);
      if (!duel) return true;
      const opt = duel.options.find(o => o.id === optId);
      ST.duels = ST.duels || {};
      ST.duels[duelId] = { pick: optId, ok: !!(opt && opt.ok) };
      saveState(ST);
      openHub("bonus");
      return true;
    }
    return false;
  }

  /* Reward Card shown inside Lesson Recap once Definition Gate is passed */
  function recapRewardCardHtml(lessonId) {
    const chip = chipForLesson(lessonId);
    if (!chip) return "";
    const mem = SNAKE_MEMORIES.find(m => m.id === chip.memoryId);
    const blkList = chip.blocks.map(b =>
      `<div class="a1-rw-blk"><code>${b.label}</code><span>${b.desc}</span></div>`
    ).join("");
    return `<div class="a1-rw-card is-fresh" style="--chip:${chip.color}">
      <div class="a1-rw-hd">
        <span class="a1-rw-ic">${SVG.spark}</span>
        <div>
          <span class="a1-kicker">LOGIC CHIP &amp; MEMORY UNLOCKED</span>
          <b>${chip.name}${mem ? " → " + mem.title : ""}</b>
        </div>
      </div>
      <div class="a1-rw-blks">${blkList}</div>
      <button type="button" class="a1-pill-btn" data-a="act1:tab:snake">${SVG.play} Try in Snake Sandbox</button>
    </div>`;
  }

  /* Banner card injected at top of Algorithms subject list */
  function subjectBannerHtml() {
    syncFromCompletedLessons();
    const owned = Object.keys(ST.chips).filter(k => ST.chips[k]).length;
    const restored = SNAKE_MEMORIES.filter(m => hasMemory(m.id)).length;
    return `<div class="card a1-banner" data-a="act1:open">
      <div class="a1-banner-l">
        <span class="a1-kicker">ACT 1 · INTERACTIVE GAME LAB</span>
        <b>Snake Lost Memories &amp; Flappy Bird Sandbox</b>
        <small>${restored}/${SNAKE_MEMORIES.length} Snake Memories · ${owned}/${LOGIC_CHIPS.length} Logic Chips unlocked</small>
      </div>
      <span class="chip y">PLAY ›</span>
    </div>`;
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
    openHub,
    handleAction,
    subjectBannerHtml,
    renderScreen,
    mountSnake,
    mountFlappy
  };
})(window);
