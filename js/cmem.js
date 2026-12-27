/* ==========================================================================
   v2.6.7 - C Pointers & Memory Visualizer Engine + `cmem` Question Type
   Safe offline C-subset interpreter & step tracer:
     - Stack frames (main + helper functions like swap(int *a, int *b))
     - Realistic hex addresses (Stack 0x1000+, Heap 0x5000+)
     - Arrays, &x, *p, **pp, pointer arithmetic (p+1, p++, p[i], *(p+i))
     - malloc(n * sizeof(int)) / free(p) with Heap blocks, Dangling Pointer,
       NULL Dereference, Double Free & Memory Leak detection
     - Live SVG curved Bezier pointer arrows from pointer cells to targets
     - UNDER THE HOOD / GUIDED modes + Play/Pause/Scrubber/Speed controls
   ========================================================================== */
(function (global) {
  "use strict";

  const C_KW = new Set([
    "int", "char", "float", "double", "void", "long", "short", "unsigned", "const",
    "if", "else", "while", "for", "return", "break", "continue", "sizeof", "NULL"
  ]);

  const C_BI = new Set(["printf", "malloc", "calloc", "free"]);

  const _esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const _hex = a => a === 0 ? "NULL" : "0x" + (a >>> 0).toString(16).toUpperCase().padStart(4, "0");
  const _appS = () => (typeof S !== "undefined" ? S : null);
  const _appCurQ = () => (typeof curQ === "function" ? curQ() : null);

  /* ---------- 1. C Syntax Highlighter (Gradis .tk-* classes) ---------- */
  const C_HL_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#\s*\w+[^\n]*)|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|(==|!=|<=|>=|&&|\|\||\+\+|--|->|[+\-*\/%=<>!&|])|([()\[\]{},;:])|(\s+|.)/g;

  function cHighlight(code) {
    const src = String(code == null ? "" : code);
    let out = "";
    C_HL_RE.lastIndex = 0;
    let m;
    while ((m = C_HL_RE.exec(src)) !== null) {
      if (m[1]) out += `<span class="tk-c">${_esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-s">${_esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-t">${_esc(m[3])}</span>`;
      else if (m[4]) out += `<span class="tk-n">${_esc(m[4])}</span>`;
      else if (m[5]) {
        const w = m[5];
        if (C_BI.has(w)) out += `<span class="tk-f">${_esc(w)}</span>`;
        else if (w === "NULL") out += `<span class="tk-n">${_esc(w)}</span>`;
        else if (C_KW.has(w)) out += `<span class="tk-k">${_esc(w)}</span>`;
        else out += _esc(w);
      } else if (m[6] || m[7]) out += `<span class="tk-o">${_esc(m[6] || m[7])}</span>`;
      else out += _esc(m[8]);
    }
    return out;
  }

  /* ---------- 2. C Subset Lexer ---------- */
  function cLex(src) {
    const lines = String(src || "").replace(/\r\n?/g, "\n").split("\n");
    const toks = [];
    let inBlock = false;
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li], ln = li + 1;
      let i = 0, n = line.length;
      while (i < n) {
        if (inBlock) {
          const end = line.indexOf("*/", i);
          if (end < 0) break;
          inBlock = false; i = end + 2; continue;
        }
        const ch = line[i];
        if (ch === " " || ch === "\t") { i++; continue; }
        if (ch === "#") break; /* skip #include / #define */
        if (ch === "/" && line[i + 1] === "/") break;
        if (ch === "/" && line[i + 1] === "*") { inBlock = true; i += 2; continue; }

        if (ch === '"') {
          let j = i + 1, val = "";
          while (j < n && line[j] !== '"') {
            if (line[j] === "\\" && j + 1 < n) {
              const nx = line[j + 1];
              val += nx === "n" ? "\n" : nx === "t" ? "\t" : nx;
              j += 2;
            } else val += line[j++];
          }
          if (j >= n) throw new Error(`Line ${ln}: Unclosed string literal.`);
          toks.push({ t: "STR", v: val, l: ln });
          i = j + 1; continue;
        }
        if (ch === "'") {
          let j = i + 1, chVal = "";
          if (line[j] === "\\" && j + 1 < n) {
            chVal = line[j + 1] === "n" ? "\n" : line[j + 1] === "0" ? "\0" : line[j + 1];
            j += 2;
          } else chVal = line[j++] || "";
          if (line[j] !== "'") throw new Error(`Line ${ln}: Unclosed char literal.`);
          toks.push({ t: "NUM", v: chVal.charCodeAt(0), isChar: true, l: ln });
          i = j + 1; continue;
        }
        if (/[0-9]/.test(ch)) {
          let j = i;
          if (ch === "0" && (line[i + 1] === "x" || line[i + 1] === "X")) {
            j += 2;
            while (j < n && /[0-9a-fA-F]/.test(line[j])) j++;
            toks.push({ t: "NUM", v: parseInt(line.slice(i, j), 16), l: ln });
          } else {
            while (j < n && /[0-9]/.test(line[j])) j++;
            if (line[j] === "." && /[0-9]/.test(line[j + 1] || "")) {
              j++; while (j < n && /[0-9]/.test(line[j])) j++;
            }
            toks.push({ t: "NUM", v: parseFloat(line.slice(i, j)), l: ln });
          }
          i = j; continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          let j = i;
          while (j < n && /[A-Za-z0-9_]/.test(line[j])) j++;
          const w = line.slice(i, j);
          if (w === "NULL") toks.push({ t: "NULL", v: 0, l: ln });
          else if (C_KW.has(w)) toks.push({ t: "KW", v: w, l: ln });
          else toks.push({ t: "ID", v: w, l: ln });
          i = j; continue;
        }
        const two = line.slice(i, i + 2);
        if (["==", "!=", "<=", ">=", "&&", "||", "++", "--", "+=", "-=", "*=", "/="].includes(two)) {
          toks.push({ t: "OP", v: two, l: ln }); i += 2; continue;
        }
        if ("+-*/%=<>!&|".includes(ch)) {
          toks.push({ t: "OP", v: ch, l: ln }); i++; continue;
        }
        if ("()[]{},;:".includes(ch)) {
          toks.push({ t: "PUNC", v: ch, l: ln }); i++; continue;
        }
        throw new Error(`Line ${ln}: Unexpected character "${ch}".`);
      }
    }
    toks.push({ t: "EOF", v: "", l: lines.length || 1 });
    return toks;
  }

  /* ---------- 3. C Subset Parser ---------- */
  const TYPE_KWS = new Set(["int", "char", "float", "double", "void", "long", "short", "unsigned", "const"]);

  function cParse(src) {
    const toks = cLex(src);
    let pos = 0;
    const peek = (o) => toks[Math.min(toks.length - 1, pos + (o || 0))];
    const next = () => toks[pos++];
    const isKW = (w, o) => { const tk = peek(o); return tk.t === "KW" && tk.v === w; };
    const isPunc = (p, o) => { const tk = peek(o); return tk.t === "PUNC" && tk.v === p; };
    const isOp = (op, o) => { const tk = peek(o); return tk.t === "OP" && tk.v === op; };
    const isTypeStart = (o) => { const tk = peek(o); return tk.t === "KW" && TYPE_KWS.has(tk.v); };

    function expectPunc(p) {
      const tk = peek();
      if (tk.t === "PUNC" && tk.v === p) return next();
      throw new Error(`Line ${tk.l}: Expected "${p}".`);
    }

    function parseBaseType() {
      let base = "int";
      while (isTypeStart()) {
        const w = next().v;
        if (w !== "const" && w !== "unsigned") base = w;
      }
      return base;
    }

    function parseStars() {
      let ptr = 0;
      while (isOp("*")) { next(); ptr++; }
      return ptr;
    }

    function parseProgram() {
      const funcs = [];
      const topStmts = [];
      while (peek().t !== "EOF") {
        if (isTypeStart()) {
          const saved = pos;
          const base = parseBaseType();
          const ptr = parseStars();
          if (peek().t === "ID" && isPunc("(", 1)) {
            const name = next().v;
            const ln = peek().l;
            next(); /* ( */
            const params = [];
            if (!isPunc(")")) {
              for (;;) {
                if (isKW("void") && isPunc(")", 1)) { next(); break; }
                const pb = parseBaseType();
                const pp = parseStars();
                const pn = peek().t === "ID" ? next().v : ("arg" + params.length);
                let arrParam = false;
                if (isPunc("[")) { next(); if (!isPunc("]")) parseExpr(); expectPunc("]"); arrParam = true; }
                params.push({ base: pb, ptr: pp + (arrParam ? 1 : 0), name: pn });
                if (isPunc(",")) next(); else break;
              }
            }
            expectPunc(")");
            const body = parseBlock();
            funcs.push({ type: "Func", retBase: base, retPtr: ptr, name, params, body, l: ln });
            continue;
          }
          pos = saved;
        }
        topStmts.push(parseStmt());
      }
      return { funcs, topStmts };
    }

    function parseBlock() {
      expectPunc("{");
      const stmts = [];
      while (!isPunc("}") && peek().t !== "EOF") stmts.push(parseStmt());
      expectPunc("}");
      return stmts;
    }

    function parseDecl(expectSemi) {
      const ln = peek().l;
      const base = parseBaseType();
      const decls = [];
      for (;;) {
        const ptr = parseStars();
        const idTk = peek();
        if (idTk.t !== "ID") throw new Error(`Line ${idTk.l}: Expected variable name.`);
        const name = next().v;
        let arrLen = null;
        if (isPunc("[")) {
          next();
          if (!isPunc("]")) arrLen = parseExpr();
          else arrLen = { type: "AutoLen" };
          expectPunc("]");
        }
        let init = null;
        if (isOp("=")) {
          next();
          if (isPunc("{")) {
            next();
            const items = [];
            if (!isPunc("}")) {
              items.push(parseExpr());
              while (isPunc(",")) { next(); if (isPunc("}")) break; items.push(parseExpr()); }
            }
            expectPunc("}");
            init = { type: "InitList", items, l: ln };
          } else {
            init = parseExpr();
          }
        }
        decls.push({ base, ptr, name, arrLen, init, l: idTk.l });
        if (isPunc(",")) next(); else break;
      }
      if (expectSemi !== false) expectPunc(";");
      return { type: "Decl", decls, l: ln };
    }

    function parseStmt() {
      const tk = peek();
      if (isPunc("{")) return { type: "Block", body: parseBlock(), l: tk.l };
      if (isTypeStart()) return parseDecl(true);
      if (isKW("if")) {
        next(); expectPunc("("); const cond = parseExpr(); expectPunc(")");
        const thenB = parseStmt();
        let elseB = null;
        if (isKW("else")) { next(); elseB = parseStmt(); }
        return { type: "If", cond, thenB, elseB, l: tk.l };
      }
      if (isKW("while")) {
        next(); expectPunc("("); const cond = parseExpr(); expectPunc(")");
        return { type: "While", cond, body: parseStmt(), l: tk.l };
      }
      if (isKW("for")) {
        next(); expectPunc("(");
        let init = null;
        if (!isPunc(";")) init = isTypeStart() ? parseDecl(false) : { type: "ExprStmt", expr: parseExpr(), l: peek().l };
        expectPunc(";");
        let cond = null;
        if (!isPunc(";")) cond = parseExpr();
        expectPunc(";");
        let step = null;
        if (!isPunc(")")) step = parseExpr();
        expectPunc(")");
        return { type: "For", init, cond, step, body: parseStmt(), l: tk.l };
      }
      if (isKW("return")) {
        next();
        let val = null;
        if (!isPunc(";")) val = parseExpr();
        expectPunc(";");
        return { type: "Return", val, l: tk.l };
      }
      if (isKW("break")) { next(); expectPunc(";"); return { type: "Break", l: tk.l }; }
      if (isKW("continue")) { next(); expectPunc(";"); return { type: "Continue", l: tk.l }; }
      if (isPunc(";")) { next(); return { type: "Empty", l: tk.l }; }
      const expr = parseExpr();
      expectPunc(";");
      return { type: "ExprStmt", expr, l: tk.l };
    }

    function parseExpr() { return parseAssign(); }
    function parseAssign() {
      const left = parseOr();
      const tk = peek();
      if (tk.t === "OP" && ["=", "+=", "-=", "*=", "/="].includes(tk.v)) {
        next();
        return { type: "Assign", op: tk.v, left, right: parseAssign(), l: tk.l };
      }
      return left;
    }
    function parseOr() {
      let l = parseAnd();
      while (isOp("||")) { const t = next(); l = { type: "Bin", op: "||", l: t.l, left: l, right: parseAnd() }; }
      return l;
    }
    function parseAnd() {
      let l = parseEq();
      while (isOp("&&")) { const t = next(); l = { type: "Bin", op: "&&", l: t.l, left: l, right: parseEq() }; }
      return l;
    }
    function parseEq() {
      let l = parseRel();
      while (isOp("==") || isOp("!=")) { const t = next(); l = { type: "Bin", op: t.v, l: t.l, left: l, right: parseRel() }; }
      return l;
    }
    function parseRel() {
      let l = parseAdd();
      while (isOp("<") || isOp("<=") || isOp(">") || isOp(">=")) { const t = next(); l = { type: "Bin", op: t.v, l: t.l, left: l, right: parseAdd() }; }
      return l;
    }
    function parseAdd() {
      let l = parseMul();
      while (isOp("+") || isOp("-")) { const t = next(); l = { type: "Bin", op: t.v, l: t.l, left: l, right: parseMul() }; }
      return l;
    }
    function parseMul() {
      let l = parseUnary();
      while (isOp("*") || isOp("/") || isOp("%")) { const t = next(); l = { type: "Bin", op: t.v, l: t.l, left: l, right: parseUnary() }; }
      return l;
    }
    function parseUnary() {
      const tk = peek();
      /* Cast like (int*)malloc(...) */
      if (isPunc("(") && isTypeStart(1)) {
        const saved = pos;
        next();
        const base = parseBaseType();
        const ptr = parseStars();
        if (isPunc(")")) { next(); return { type: "Cast", base, ptr, arg: parseUnary(), l: tk.l }; }
        pos = saved;
      }
      if (isKW("sizeof")) {
        next();
        if (isPunc("(")) {
          next();
          let sz = 4;
          if (isTypeStart()) {
            const base = parseBaseType();
            const ptr = parseStars();
            sz = ptr > 0 ? 4 : (base === "char" ? 1 : base === "double" ? 8 : 4);
          } else { parseExpr(); sz = 4; }
          expectPunc(")");
          return { type: "Lit", val: sz, l: tk.l };
        }
        parseUnary();
        return { type: "Lit", val: 4, l: tk.l };
      }
      if (tk.t === "OP" && ["&", "*", "-", "+", "!", "++", "--"].includes(tk.v)) {
        next();
        return { type: "Unary", op: tk.v, arg: parseUnary(), l: tk.l };
      }
      return parsePostfix();
    }
    function parsePostfix() {
      let node = parsePrimary();
      for (;;) {
        if (isPunc("(")) {
          const t = next(), args = [];
          if (!isPunc(")")) {
            args.push(parseExpr());
            while (isPunc(",")) { next(); args.push(parseExpr()); }
          }
          expectPunc(")");
          node = { type: "Call", callee: node, args, l: t.l };
        } else if (isPunc("[")) {
          const t = next();
          const idx = parseExpr();
          expectPunc("]");
          node = { type: "Index", obj: node, idx, l: t.l };
        } else if (isOp("++") || isOp("--")) {
          const t = next();
          node = { type: "Post", op: t.v, arg: node, l: t.l };
        } else break;
      }
      return node;
    }
    function parsePrimary() {
      const tk = peek();
      if (tk.t === "NUM") { next(); return { type: "Lit", val: tk.v, isChar: !!tk.isChar, l: tk.l }; }
      if (tk.t === "STR") { next(); return { type: "Str", val: tk.v, l: tk.l }; }
      if (tk.t === "NULL") { next(); return { type: "Lit", val: 0, isNull: true, l: tk.l }; }
      if (tk.t === "ID") { next(); return { type: "Var", name: tk.v, l: tk.l }; }
      if (isPunc("(")) { next(); const e = parseExpr(); expectPunc(")"); return e; }
      throw new Error(`Line ${tk.l}: Unexpected token "${tk.v}".`);
    }

    return parseProgram();
  }

  /* ---------- 4. C Memory Machine & Step Tracer ---------- */
  function _typeStr(base, ptr) {
    return base + (ptr > 0 ? " " + "*".repeat(ptr) : "");
  }

  function cRun(code, opts) {
    opts = opts || {};
    const maxSteps = opts.maxSteps || 400;
    let prog;
    try { prog = cParse(code); }
    catch (e) { return { ok: false, err: String(e.message || e), steps: [], out: [], leaks: 0 }; }

    const funcs = {};
    prog.funcs.forEach(f => { funcs[f.name] = f; });

    let nextStackAddr = 0x1000;
    let nextHeapAddr = 0x5000;
    const mem = {}; /* addr -> { addr, region, frame, name, base, ptr, val, freed, arrBase, arrIdx, arrLen } */
    const frames = []; /* [{ fn, vars: { name -> { addr, base, ptr, isArr, arrLen } } }] */
    const heapBlocks = []; /* [{ id, baseAddr, count, baseType, freed, allocLine, freeLine }] */
    const steps = [];
    const out = [];
    const warnings = [];

    const curFrame = () => frames[frames.length - 1];

    function allocStackCell(frame, name, base, ptr, val, arrInfo) {
      const addr = nextStackAddr;
      nextStackAddr += 4;
      mem[addr] = {
        addr,
        region: "stack",
        frame: frame.fn,
        name,
        base,
        ptr,
        val: val == null ? 0 : val,
        freed: false,
        arrBase: arrInfo ? arrInfo.baseAddr : null,
        arrIdx: arrInfo ? arrInfo.idx : null,
        arrLen: arrInfo ? arrInfo.len : null
      };
      return addr;
    }

    function allocHeapBlock(count, baseType, line) {
      const n = Math.max(1, Math.min(16, count | 0));
      const baseAddr = nextHeapAddr;
      const id = "H" + (heapBlocks.length + 1);
      for (let i = 0; i < n; i++) {
        const addr = nextHeapAddr;
        nextHeapAddr += 4;
        mem[addr] = {
          addr,
          region: "heap",
          frame: id,
          name: `${id}[${i}]`,
          base: baseType || "int",
          ptr: 0,
          val: 0,
          freed: false,
          arrBase: baseAddr,
          arrIdx: i,
          arrLen: n
        };
      }
      nextHeapAddr += 4; /* guard gap between heap blocks */
      heapBlocks.push({ id, baseAddr, count: n, baseType: baseType || "int", freed: false, allocLine: line, freeLine: null });
      return baseAddr;
    }

    function lookupVar(name, line) {
      for (let i = frames.length - 1; i >= 0; i--) {
        if (Object.prototype.hasOwnProperty.call(frames[i].vars, name)) return frames[i].vars[name];
      }
      throw new Error(`Line ${line}: Undeclared variable "${name}".`);
    }

    function checkValidAddr(addr, line, action) {
      if (addr === 0) throw new Error(`Line ${line}: NULL pointer dereference! Cannot ${action} address 0x0000.`);
      const cell = mem[addr];
      if (!cell) throw new Error(`Line ${line}: Invalid memory access at ${_hex(addr)}.`);
      if (cell.freed) throw new Error(`Line ${line}: Dangling pointer! Address ${_hex(addr)} was already freed.`);
      return cell;
    }

    function snapshot(line, note, story, extra) {
      if (steps.length >= maxSteps) throw { __trunc: true };
      const stackSnap = frames.map(fr => {
        const cells = [];
        Object.keys(fr.vars).forEach(vn => {
          const meta = fr.vars[vn];
          if (meta.isArr) {
            for (let i = 0; i < meta.arrLen; i++) {
              const c = mem[meta.addr + i * 4];
              if (c) cells.push(Object.assign({}, c));
            }
          } else {
            const c = mem[meta.addr];
            if (c) cells.push(Object.assign({}, c));
          }
        });
        return { fn: fr.fn, cells };
      });

      const heapSnap = heapBlocks.map(hb => {
        const cells = [];
        for (let i = 0; i < hb.count; i++) {
          const c = mem[hb.baseAddr + i * 4];
          if (c) cells.push(Object.assign({}, c));
        }
        return Object.assign({}, hb, { cells });
      });

      /* Compute live pointer arrows */
      const arrows = [];
      const activeAddrs = new Set();
      stackSnap.forEach(fr => fr.cells.forEach(c => activeAddrs.add(c.addr)));
      heapSnap.forEach(hb => hb.cells.forEach(c => activeAddrs.add(c.addr)));

      const scanPtrs = (cells) => {
        cells.forEach(c => {
          if (c.ptr > 0 && c.val && c.val !== 0 && activeAddrs.has(c.val)) {
            const tgt = mem[c.val];
            arrows.push({
              from: c.addr,
              to: c.val,
              label: c.name,
              dangling: !!(tgt && tgt.freed),
              depth: c.ptr
            });
          }
        });
      };
      stackSnap.forEach(fr => scanPtrs(fr.cells));
      heapSnap.forEach(hb => scanPtrs(hb.cells));

      steps.push({
        l: line,
        note: note || "",
        story: story || note || "",
        stack: stackSnap,
        heap: heapSnap,
        arrows,
        chg: (extra && extra.chg) || [],
        deref: (extra && extra.deref) || [],
        warn: (extra && extra.warn) || "",
        out: out.slice()
      });
    }

    function evalLValue(e) {
      if (e.type === "Var") {
        const meta = lookupVar(e.name, e.l);
        if (meta.isArr) throw new Error(`Line ${e.l}: Cannot assign directly to array name "${e.name}".`);
        return { addr: meta.addr, cell: mem[meta.addr], label: e.name, isDeref: false };
      }
      if (e.type === "Unary" && e.op === "*") {
        const r = evalExpr(e.arg);
        const addr = r.val;
        const cell = checkValidAddr(addr, e.l, "dereference");
        return { addr, cell, label: `*${_exprStr(e.arg)}`, isDeref: true, ptrAddr: r.fromAddr || null };
      }
      if (e.type === "Index") {
        const baseR = evalExpr(e.obj);
        const idxR = evalExpr(e.idx);
        const addr = baseR.val + Math.trunc(idxR.val) * 4;
        const cell = checkValidAddr(addr, e.l, "index into");
        return { addr, cell, label: `${_exprStr(e.obj)}[${Math.trunc(idxR.val)}]`, isDeref: true };
      }
      throw new Error(`Line ${e.l}: Invalid left-hand side of assignment.`);
    }

    function _exprStr(e) {
      if (!e) return "";
      switch (e.type) {
        case "Lit": return e.isNull ? "NULL" : String(e.val);
        case "Str": return JSON.stringify(e.val);
        case "Var": return e.name;
        case "Unary": return e.op + _exprStr(e.arg);
        case "Post": return _exprStr(e.arg) + e.op;
        case "Bin": return `${_exprStr(e.left)} ${e.op} ${_exprStr(e.right)}`;
        case "Index": return `${_exprStr(e.obj)}[${_exprStr(e.idx)}]`;
        case "Call": return `${_exprStr(e.callee)}(${e.args.map(_exprStr).join(", ")})`;
        case "Cast": return `(${_typeStr(e.base, e.ptr)})${_exprStr(e.arg)}`;
        default: return "";
      }
    }

    function evalExpr(e) {
      switch (e.type) {
        case "Lit": return { val: e.val, ptr: e.isNull ? 1 : 0, base: e.isChar ? "char" : "int" };
        case "Str": return { val: e.val, ptr: 0, base: "str" };
        case "Var": {
          const meta = lookupVar(e.name, e.l);
          if (meta.isArr) return { val: meta.addr, ptr: 1, base: meta.base, fromAddr: meta.addr };
          const c = mem[meta.addr];
          return { val: c.val, ptr: c.ptr, base: c.base, fromAddr: meta.addr };
        }
        case "Cast": {
          const r = evalExpr(e.arg);
          return { val: r.val, ptr: e.ptr, base: e.base };
        }
        case "Unary": {
          if (e.op === "&") {
            if (e.arg.type === "Var") {
              const meta = lookupVar(e.arg.name, e.l);
              return { val: meta.addr, ptr: meta.ptr + 1, base: meta.base };
            }
            if (e.arg.type === "Index") {
              const lv = evalLValue(e.arg);
              return { val: lv.addr, ptr: lv.cell.ptr + 1, base: lv.cell.base };
            }
            throw new Error(`Line ${e.l}: Cannot take address of ${_exprStr(e.arg)}.`);
          }
          if (e.op === "*") {
            const r = evalExpr(e.arg);
            const cell = checkValidAddr(r.val, e.l, "read");
            return { val: cell.val, ptr: cell.ptr, base: cell.base, derefAddr: cell.addr };
          }
          if (e.op === "++" || e.op === "--") {
            const lv = evalLValue(e.arg);
            const delta = (e.op === "++" ? 1 : -1) * (lv.cell.ptr > 0 ? 4 : 1);
            lv.cell.val += delta;
            return { val: lv.cell.val, ptr: lv.cell.ptr, base: lv.cell.base };
          }
          const r = evalExpr(e.arg);
          if (e.op === "-") return { val: -r.val, ptr: 0, base: r.base };
          if (e.op === "!") return { val: r.val ? 0 : 1, ptr: 0, base: "int" };
          return r;
        }
        case "Post": {
          const lv = evalLValue(e.arg);
          const oldVal = lv.cell.val;
          const delta = (e.op === "++" ? 1 : -1) * (lv.cell.ptr > 0 ? 4 : 1);
          lv.cell.val += delta;
          return { val: oldVal, ptr: lv.cell.ptr, base: lv.cell.base };
        }
        case "Index": {
          const lv = evalLValue(e);
          return { val: lv.cell.val, ptr: lv.cell.ptr, base: lv.cell.base, derefAddr: lv.addr };
        }
        case "Bin": {
          if (e.op === "&&") return { val: (evalExpr(e.left).val && evalExpr(e.right).val) ? 1 : 0, ptr: 0, base: "int" };
          if (e.op === "||") return { val: (evalExpr(e.left).val || evalExpr(e.right).val) ? 1 : 0, ptr: 0, base: "int" };
          const a = evalExpr(e.left), b = evalExpr(e.right);
          /* C Pointer Arithmetic: ptr + k scales by sizeof(int) = 4 */
          if (e.op === "+" && a.ptr > 0 && b.ptr === 0) return { val: a.val + Math.trunc(b.val) * 4, ptr: a.ptr, base: a.base };
          if (e.op === "+" && b.ptr > 0 && a.ptr === 0) return { val: b.val + Math.trunc(a.val) * 4, ptr: b.ptr, base: b.base };
          if (e.op === "-" && a.ptr > 0 && b.ptr === 0) return { val: a.val - Math.trunc(b.val) * 4, ptr: a.ptr, base: a.base };
          if (e.op === "-" && a.ptr > 0 && b.ptr > 0) return { val: Math.trunc((a.val - b.val) / 4), ptr: 0, base: "int" };
          switch (e.op) {
            case "+": return { val: a.val + b.val, ptr: 0, base: "int" };
            case "-": return { val: a.val - b.val, ptr: 0, base: "int" };
            case "*": return { val: a.val * b.val, ptr: 0, base: "int" };
            case "/":
              if (b.val === 0) throw new Error(`Line ${e.l}: Division by zero.`);
              return { val: Math.trunc(a.val / b.val), ptr: 0, base: "int" };
            case "%":
              if (b.val === 0) throw new Error(`Line ${e.l}: Modulo by zero.`);
              return { val: a.val % b.val, ptr: 0, base: "int" };
            case "==": return { val: a.val === b.val ? 1 : 0, ptr: 0, base: "int" };
            case "!=": return { val: a.val !== b.val ? 1 : 0, ptr: 0, base: "int" };
            case "<": return { val: a.val < b.val ? 1 : 0, ptr: 0, base: "int" };
            case "<=": return { val: a.val <= b.val ? 1 : 0, ptr: 0, base: "int" };
            case ">": return { val: a.val > b.val ? 1 : 0, ptr: 0, base: "int" };
            case ">=": return { val: a.val >= b.val ? 1 : 0, ptr: 0, base: "int" };
          }
          return { val: 0, ptr: 0, base: "int" };
        }
        case "Assign": {
          const lv = evalLValue(e.left);
          const rhs = evalExpr(e.right);
          let newVal = rhs.val;
          if (e.op === "+=") newVal = lv.cell.val + (lv.cell.ptr > 0 ? Math.trunc(rhs.val) * 4 : rhs.val);
          else if (e.op === "-=") newVal = lv.cell.val - (lv.cell.ptr > 0 ? Math.trunc(rhs.val) * 4 : rhs.val);
          else if (e.op === "*=") newVal = lv.cell.val * rhs.val;
          else if (e.op === "/=") newVal = Math.trunc(lv.cell.val / rhs.val);
          lv.cell.val = newVal;
          const vDisp = lv.cell.ptr > 0 ? _hex(newVal) : String(newVal);
          const note = `${lv.label} = ${vDisp}  (at ${_hex(lv.addr)})`;
          const story = lv.isDeref
            ? `Followed pointer to ${_hex(lv.addr)} (${lv.cell.name}) and updated its value to ${vDisp}.`
            : lv.cell.ptr > 0
              ? (newVal === 0 ? `Set pointer ${lv.label} to NULL (points nowhere).` : `Pointed ${lv.label} to address ${_hex(newVal)}.`)
              : `Updated ${lv.label} to ${vDisp}.`;
          snapshot(e.l, note, story, { chg: [lv.addr], deref: lv.isDeref ? [lv.addr] : [] });
          return { val: newVal, ptr: lv.cell.ptr, base: lv.cell.base };
        }
        case "Call": {
          const fnName = e.callee.type === "Var" ? e.callee.name : "";
          if (fnName === "malloc" || fnName === "calloc") {
            const bytes = fnName === "calloc"
              ? (evalExpr(e.args[0]).val * (e.args[1] ? evalExpr(e.args[1]).val : 4))
              : (e.args[0] ? evalExpr(e.args[0]).val : 4);
            const count = Math.max(1, Math.round(bytes / 4));
            const baseAddr = allocHeapBlock(count, "int", e.l);
            return { val: baseAddr, ptr: 1, base: "int", alloced: baseAddr };
          }
          if (fnName === "free") {
            const ptrVal = e.args[0] ? evalExpr(e.args[0]).val : 0;
            if (ptrVal === 0) return { val: 0, ptr: 0, base: "void" };
            const hb = heapBlocks.find(b => b.baseAddr === ptrVal);
            if (!hb) throw new Error(`Line ${e.l}: free(${_hex(ptrVal)}) — not a heap block start address.`);
            if (hb.freed) throw new Error(`Line ${e.l}: Double free detected on heap block ${hb.id} (${_hex(ptrVal)})!`);
            hb.freed = true;
            hb.freeLine = e.l;
            const freedAddrs = [];
            for (let i = 0; i < hb.count; i++) {
              const a = hb.baseAddr + i * 4;
              if (mem[a]) mem[a].freed = true;
              freedAddrs.push(a);
            }
            snapshot(e.l, `free(${_hex(ptrVal)}) → released ${hb.id}`, `Freed heap block ${hb.id} (${hb.count} ints). Any pointer still holding ${_hex(ptrVal)} is now DANGLING!`, { chg: freedAddrs, warn: "Heap block freed — watch for dangling pointers!" });
            return { val: 0, ptr: 0, base: "void" };
          }
          if (fnName === "printf") {
            const fmt = e.args[0] ? String(evalExpr(e.args[0]).val) : "";
            let ai = 1;
            const formatted = fmt.replace(/%[dspcfx]/g, spec => {
              const arg = e.args[ai++] ? evalExpr(e.args[ai - 1]) : { val: 0, ptr: 0 };
              if (spec === "%p" || spec === "%x") return _hex(arg.val);
              if (spec === "%c") return String.fromCharCode(arg.val);
              return String(arg.val);
            });
            out.push(formatted.replace(/\n$/, ""));
            snapshot(e.l, `printf → "${formatted.replace(/\n$/, "")}"`, `Printed "${formatted.replace(/\n$/, "")}" to the console.`);
            return { val: formatted.length, ptr: 0, base: "int" };
          }
          if (funcs[fnName]) {
            const argVals = e.args.map(evalExpr);
            return execFunc(funcs[fnName], argVals, e.l);
          }
          throw new Error(`Line ${e.l}: Unknown function "${fnName}".`);
        }
      }
      return { val: 0, ptr: 0, base: "int" };
    }

    function execStmt(s) {
      if (!s || s.type === "Empty") return;
      if (s.type === "Block") { for (let i = 0; i < s.body.length; i++) execStmt(s.body[i]); return; }
      if (s.type === "Decl") {
        const fr = curFrame();
        for (let i = 0; i < s.decls.length; i++) {
          const d = s.decls[i];
          if (d.arrLen != null) {
            const items = d.init && d.init.type === "InitList" ? d.init.items.map(x => evalExpr(x).val) : [];
            const len = d.arrLen.type === "AutoLen" ? Math.max(1, items.length) : Math.max(1, Math.min(12, evalExpr(d.arrLen).val | 0));
            const baseAddr = nextStackAddr;
            const chg = [];
            for (let k = 0; k < len; k++) {
              const a = allocStackCell(fr, `${d.name}[${k}]`, d.base, d.ptr, k < items.length ? items[k] : 0, { baseAddr, idx: k, len });
              chg.push(a);
            }
            fr.vars[d.name] = { addr: baseAddr, base: d.base, ptr: d.ptr, isArr: true, arrLen: len };
            snapshot(d.l, `${d.base} ${d.name}[${len}] at ${_hex(baseAddr)}`, `Allocated array ${d.name}[${len}] on the Stack starting at ${_hex(baseAddr)}.`, { chg });
          } else {
            const initRes = d.init ? evalExpr(d.init) : { val: 0, ptr: d.ptr };
            const addr = allocStackCell(fr, d.name, d.base, d.ptr, initRes.val, null);
            fr.vars[d.name] = { addr, base: d.base, ptr: d.ptr, isArr: false, arrLen: 0 };
            const vDisp = d.ptr > 0 ? _hex(initRes.val) : String(initRes.val);
            const story = d.ptr > 0
              ? (initRes.val === 0 ? `Created pointer ${d.name} = NULL on the Stack.` : `Created pointer ${d.name} at ${_hex(addr)} pointing to ${_hex(initRes.val)}.`)
              : `Created ${d.base} ${d.name} = ${vDisp} at Stack address ${_hex(addr)}.`;
            snapshot(d.l, `${_typeStr(d.base, d.ptr)} ${d.name} = ${vDisp}  (${_hex(addr)})`, story, { chg: [addr] });
          }
        }
        return;
      }
      if (s.type === "ExprStmt") {
        const prevSteps = steps.length;
        evalExpr(s.expr);
        if (steps.length === prevSteps && (s.expr.type === "Post" || s.expr.type === "Unary")) {
          snapshot(s.l, _exprStr(s.expr), `Executed ${_exprStr(s.expr)}.`);
        }
        return;
      }
      if (s.type === "If") {
        const c = evalExpr(s.cond);
        if (c.val) execStmt(s.thenB);
        else if (s.elseB) execStmt(s.elseB);
        return;
      }
      if (s.type === "While") {
        while (evalExpr(s.cond).val) {
          try { execStmt(s.body); }
          catch (sig) { if (sig && sig.__brk) break; if (sig && sig.__cnt) continue; throw sig; }
        }
        return;
      }
      if (s.type === "For") {
        if (s.init) execStmt(s.init);
        while (!s.cond || evalExpr(s.cond).val) {
          try { execStmt(s.body); }
          catch (sig) { if (sig && sig.__brk) break; if (sig && sig.__cnt) {} else throw sig; }
          if (s.step) evalExpr(s.step);
        }
        return;
      }
      if (s.type === "Return") {
        const val = s.val ? evalExpr(s.val) : { val: 0, ptr: 0, base: "int" };
        throw { __ret: true, val };
      }
      if (s.type === "Break") throw { __brk: true };
      if (s.type === "Continue") throw { __cnt: true };
    }

    function execFunc(fnDef, argVals, callLine) {
      if (frames.length > 24) throw new Error(`Line ${callLine}: Stack overflow (too many nested calls).`);
      const fr = { fn: fnDef.name, vars: {} };
      frames.push(fr);
      const chg = [];
      fnDef.params.forEach((p, i) => {
        const v = argVals[i] ? argVals[i].val : 0;
        const addr = allocStackCell(fr, p.name, p.base, p.ptr, v, null);
        fr.vars[p.name] = { addr, base: p.base, ptr: p.ptr, isArr: false, arrLen: 0 };
        chg.push(addr);
      });
      if (fnDef.name !== "main") {
        snapshot(fnDef.l, `Call ${fnDef.name}(...) — new stack frame`, `Pushed a new stack frame for ${fnDef.name}() with its own local parameters.`, { chg });
      }
      let ret = { val: 0, ptr: 0, base: fnDef.retBase };
      try {
        for (let i = 0; i < fnDef.body.length; i++) execStmt(fnDef.body[i]);
      } catch (sig) {
        if (sig && sig.__ret) ret = sig.val;
        else { frames.pop(); throw sig; }
      }
      frames.pop();
      if (fnDef.name !== "main") {
        snapshot(callLine, `Return from ${fnDef.name}() — frame popped`, `Popped ${fnDef.name}() off the Stack. Notice how pointer writes to main()'s memory persisted!`);
      }
      return ret;
    }

    let runtimeErr = "";
    try {
      if (funcs.main) {
        execFunc(funcs.main, [], funcs.main.l);
      } else {
        const fr = { fn: "main", vars: {} };
        frames.push(fr);
        for (let i = 0; i < prog.topStmts.length; i++) execStmt(prog.topStmts[i]);
      }
    } catch (e) {
      if (!(e && e.__trunc)) runtimeErr = String((e && e.message) || e);
    }

    const leaks = heapBlocks.filter(hb => !hb.freed).length;
    if (!runtimeErr && leaks > 0 && steps.length) {
      const last = steps[steps.length - 1];
      last.warn = `Memory leak: ${leaks} heap block${leaks > 1 ? "s were" : " was"} never passed to free()!`;
    }

    return { ok: !runtimeErr, err: runtimeErr, steps, out, leaks, warnings };
  }

  /* ---------- 5. Visual Stack + Heap + SVG Pointer Arrows Stage ---------- */
  function _cellValDisp(c) {
    if (c.freed) return "FREED";
    if (c.ptr > 0) return _hex(c.val);
    if (c.base === "char" && c.val >= 32 && c.val <= 126) return `'${String.fromCharCode(c.val)}'`;
    return String(c.val);
  }

  const _CMSVG = {
    play:  `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2L12.8 8l-8.3 4.8V3.2z"/></svg>`,
    pause: `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.8" y="3" width="3" height="10" rx="1"/><rect x="9.2" y="3" width="3" height="10" rx="1"/></svg>`,
    prev:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`,
    next:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`,
    reset: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2L3 6.5"/><path d="M3 3.2v3.3h3.3"/></svg>`,
    code:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`,
    mem:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="3.2" width="11.6" height="9.6" rx="2"/><path d="M6 3.2v9.6M10 3.2v9.6"/></svg>`,
    warn:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2L14.2 13H1.8L8 2.2z"/><path d="M8 6.4v3.2M8 11.4h.01"/></svg>`
  };

  function codePanelHtml(code, curLine, opts) {
    opts = opts || {};
    const lines = String(code || "").split("\n");
    const badge = curLine
      ? `<span class="lcp-badge is-live">Line ${curLine}</span>`
      : `<span class="lcp-meta">${lines.length} lines</span>`;
    const bodyHtml = typeof lkCodeBlocksHtml === "function"
      ? lkCodeBlocksHtml(code, { lang: "c", curLine, hl: cHighlight })
      : `<div class="cd-code ps-code lcp-body csc">${lines.map((ln, idx) => `<div class="cd-ln${idx + 1 === curLine ? " on" : ""}"><i>${idx + 1}</i><code>${cHighlight(ln) || " "}</code></div>`).join("")}</div>`;
    return `<div class="blk-panel lcp-panel cm-lcp">` +
      `<div class="blk-pbar lcp-bar">` +
        `<span class="lcp-lbl">${_CMSVG.code}<span>${_esc(opts.title || "C Code")}</span></span>` +
        `<div class="lcp-r">${badge}${opts.rightHtml || ""}</div>` +
      `</div>` +
      bodyHtml +
      `${opts.footerHtml || ""}` +
    `</div>`;
  }

  function stageHtml(step, opts) {
    opts = opts || {};
    if (!step) return `<div class="lb-hint">Press Run or Watch to inspect Stack, Heap, and Pointer Arrows.</div>`;
    const isGuided = opts.mode === "guided";
    const chgSet = new Set(step.chg || []);
    const derSet = new Set(step.deref || []);

    const renderCell = (c) => {
      const isChg = chgSet.has(c.addr);
      const isDer = derSet.has(c.addr);
      const isPtr = c.ptr > 0;
      const isNull = isPtr && c.val === 0;
      let cls = "cm-cell";
      if (c.freed) cls += " is-freed";
      else if (isDer) cls += " is-deref cm-pop";
      else if (isChg) cls += " is-chg cm-pop";
      if (isPtr) cls += " is-ptr";
      if (isNull) cls += " is-null";

      const tag = c.freed
        ? `<span class="cm-ctag bad">FREED</span>`
        : isDer
          ? `<span class="cm-ctag ok">*DEREF</span>`
          : isChg
            ? `<span class="cm-ctag live">WRITE</span>`
            : "";

      return `<div class="${cls}" data-addr="${_hex(c.addr)}">` +
        `<div class="cm-ctop"><span class="cm-addr">${_hex(c.addr)}</span><span class="cm-type">${_esc(_typeStr(c.base, c.ptr))}</span></div>` +
        `<div class="cm-cval">${_esc(_cellValDisp(c))}</div>` +
        `<div class="cm-cfoot"><span class="cm-cname">${_esc(c.name)}</span>${tag}</div>` +
      `</div>`;
    };

    const stackHtml = step.stack.length
      ? step.stack.map(fr =>
          `<div class="cm-frame"><div class="cm-fhd"><span>STACK FRAME</span><b>${_esc(fr.fn)}()</b></div>` +
            `<div class="cm-cells">${fr.cells.length ? fr.cells.map(renderCell).join("") : `<span class="cm-empty">No locals yet</span>`}</div>` +
          `</div>`
        ).join("")
      : `<div class="cm-empty">Stack is empty</div>`;

    const heapHtml = step.heap.length
      ? `<div class="cm-region cm-heap"><div class="cm-rhd">HEAP (malloc / free)</div>` +
          step.heap.map(hb =>
            `<div class="cm-hblk${hb.freed ? " is-freed" : ""}"><div class="cm-fhd"><span>BLOCK ${_esc(hb.id)}</span><b>${hb.freed ? "FREED" : _hex(hb.baseAddr)}</b></div>` +
              `<div class="cm-cells">${hb.cells.map(renderCell).join("")}</div>` +
            `</div>`
          ).join("") +
        `</div>`
      : "";

    const arrowCount = Array.isArray(step.arrows) ? step.arrows.length : 0;
    const hasDeref = derSet.size > 0;
    const statusPill = step.warn
      ? `<span class="cm-spill bad">${_CMSVG.warn}<span>Dangling</span></span>`
      : hasDeref
        ? `<span class="cm-spill ok"><i class="cm-sdot"></i><span>Dereference</span></span>`
        : arrowCount > 0
          ? `<span class="cm-spill ptr"><i class="cm-sdot"></i><span>${arrowCount} Pointer${arrowCount === 1 ? "" : "s"}</span></span>`
          : `<span class="lcp-meta">RAM View</span>`;

    const msgText = isGuided ? step.story : step.note;
    const msgCls = step.warn ? " bad" : hasDeref ? " ok" : "";
    const msgBar = msgText
      ? `<div class="cm-msgbar${msgCls}">${_esc(msgText)}</div>`
      : "";

    const warnHtml = step.warn ? `<div class="cm-warn">${_CMSVG.warn}<span>${_esc(step.warn)}</span></div>` : "";

    return `<div class="cm-stage" data-cm-stage="1">` +
      `<div class="lcp-panel cm-mem-panel">` +
        `<div class="lcp-bar">` +
          `<span class="lcp-lbl">${_CMSVG.mem}<span>Memory Map</span></span>` +
          `<div class="lcp-r">${statusPill}</div>` +
        `</div>` +
        `<div class="cm-board" data-cm-board="1">` +
          `<svg class="cm-svg" aria-hidden="true"></svg>` +
          `<div class="cm-region cm-stack"><div class="cm-rhd">STACK MEMORY</div>${stackHtml}</div>` +
          heapHtml +
        `</div>` +
        warnHtml +
        msgBar +
      `</div>` +
    `</div>`;
  }

  let _cmSvgSeq = 1;

  function drawArrows(rootEl, step) {
    if (!rootEl || !step || !Array.isArray(step.arrows)) return;
    requestAnimationFrame(() => {
      const board = rootEl.querySelector("[data-cm-board]") || rootEl;
      const svg = board.querySelector(".cm-svg");
      if (!svg) return;
      const bRect = board.getBoundingClientRect();
      if (!bRect.width || !bRect.height) return;
      svg.setAttribute("viewBox", `0 0 ${bRect.width} ${bRect.height}`);
      svg.setAttribute("width", String(bRect.width));
      svg.setAttribute("height", String(bRect.height));

      const uid = "cma" + (_cmSvgSeq++);
      const isDark = document.documentElement.dataset.theme === "dark";
      const haloCol = isDark ? "rgba(26,35,64,0.9)" : "rgba(255,255,255,0.94)";
      const derSet = new Set(step.deref || []);
      const chgSet = new Set(step.chg || []);
      const reduced = (typeof calm === "function" && calm()) ||
        (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);

      const defs = `<defs>` +
        `<filter id="${uid}-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
        `<marker id="${uid}-ok" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M1,1.2 L8,4.5 L1,7.8 Q2.5,4.5 1,1.2 Z" fill="#3b82f6"/></marker>` +
        `<marker id="${uid}-der" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M1,1.2 L8,4.5 L1,7.8 Q2.5,4.5 1,1.2 Z" fill="#10b981"/></marker>` +
        `<marker id="${uid}-bad" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M1,1.2 L8,4.5 L1,7.8 Q2.5,4.5 1,1.2 Z" fill="#ef4444"/></marker>` +
      `</defs>`;

      const paths = [];
      step.arrows.forEach((ar, idx) => {
        const fromEl = board.querySelector(`.cm-cell[data-addr="${_hex(ar.from)}"]`);
        const toEl = board.querySelector(`.cm-cell[data-addr="${_hex(ar.to)}"]`);
        if (!fromEl || !toEl) return;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const cx1 = r1.left + r1.width / 2 - bRect.left;
        const cy1 = r1.top + r1.height / 2 - bRect.top;
        const cx2 = r2.left + r2.width / 2 - bRect.left;
        const cy2 = r2.top + r2.height / 2 - bRect.top;
        const dy = cy2 - cy1;
        const dx = cx2 - cx1;

        let x1, y1, x2, y2, d;
        const laneOff = (idx % 3) * 12;

        if (Math.abs(dy) < 38) {
          x1 = cx1;
          y1 = r1.top - bRect.top;
          x2 = cx2;
          y2 = r2.top - bRect.top - 3;
          const lift = Math.min(y1, y2) - (22 + laneOff);
          d = `M ${x1} ${y1} C ${x1} ${lift}, ${x2} ${lift}, ${x2} ${y2}`;
        } else if (dy < 0) {
          x1 = cx1 + (idx % 2 === 0 ? -4 : 4);
          y1 = r1.top - bRect.top;
          x2 = cx2 + (idx % 2 === 0 ? -4 : 4);
          y2 = r2.bottom - bRect.top + 4;
          const midY = (y1 + y2) / 2;
          d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
        } else if (Math.abs(dx) > 130 && Math.abs(dy) < 95) {
          x1 = dx > 0 ? (r1.right - bRect.left) : (r1.left - bRect.left);
          y1 = cy1;
          x2 = dx > 0 ? (r2.left - bRect.left - 4) : (r2.right - bRect.left + 4);
          y2 = cy2;
          const bend = Math.min(52, Math.abs(x2 - x1) * 0.44);
          d = `M ${x1} ${y1} C ${x1 + (dx > 0 ? bend : -bend)} ${y1}, ${x2 + (dx > 0 ? -bend : bend)} ${y2}, ${x2} ${y2}`;
        } else {
          x1 = cx1;
          y1 = r1.bottom - bRect.top;
          x2 = cx2;
          y2 = r2.top - bRect.top - 4;
          const midY = (y1 + y2) / 2;
          d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
        }

        const isDeref = !ar.dangling && derSet.has(ar.to);
        const isFresh = !ar.dangling && (chgSet.has(ar.from) || isDeref);
        const col = ar.dangling ? "#ef4444" : (isDeref ? "#10b981" : "#3b82f6");
        const aura = ar.dangling ? "rgba(239,68,68,0.22)" : (isDeref ? "rgba(16,185,129,0.28)" : "rgba(59,130,246,0.2)");
        const mark = ar.dangling ? `url(#${uid}-bad)` : (isDeref ? `url(#${uid}-der)` : `url(#${uid}-ok)`);
        const dash = ar.dangling ? ' stroke-dasharray="6 4"' : "";
        const drawCls = (!ar.dangling && !reduced) ? ' class="cm-arc-draw"' : "";
        const pathLen = (!ar.dangling && !reduced) ? ' pathLength="100"' : "";

        /* Soft glowing under-stroke + crisp white halo + main animated arc */
        paths.push(`<path d="${d}" fill="none" stroke="${aura}" stroke-width="${isDeref ? 8.5 : 7}" stroke-linecap="round"/>`);
        paths.push(`<path d="${d}" fill="none" stroke="${haloCol}" stroke-width="5.2" stroke-linecap="round"/>`);
        paths.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${isDeref ? 3.1 : 2.6}" stroke-linecap="round"${dash}${pathLen}${drawCls} marker-end="${mark}"/>`);

        /* Origin anchor dot with glowing ring */
        paths.push(`<circle cx="${x1}" cy="${y1}" r="6.5" fill="${aura}"/>`);
        paths.push(`<circle cx="${x1}" cy="${y1}" r="3.8" fill="${col}" stroke="${haloCol}" stroke-width="1.6"/>`);

        /* Brilliant traveling light orb along active / dereferenced pointer arcs */
        if (!reduced && !ar.dangling) {
          const dur = isDeref ? "1.15s" : "1.8s";
          const rOrb = isDeref ? 4.4 : 3.4;
          paths.push(
            `<circle r="${rOrb + 2.4}" fill="${aura}">` +
              `<animateMotion dur="${dur}" repeatCount="indefinite" path="${d}"/>` +
            `</circle>` +
            `<circle r="${rOrb}" fill="${isDeref ? "#34d399" : "#60a5fa"}" stroke="#ffffff" stroke-width="1.3" filter="url(#${uid}-glow)">` +
              `<animateMotion dur="${dur}" repeatCount="indefinite" path="${d}"/>` +
            `</circle>`
          );
        }
        /* Impact ripple ring on target when dereferenced */
        if (isDeref && !reduced) {
          paths.push(`<circle cx="${x2}" cy="${y2}" r="6" fill="none" stroke="#10b981" stroke-width="2" class="cm-impact-ring"/>`);
        }
      });
      svg.innerHTML = defs + paths.join("");
    });
  }

  /* ---------- 6. Quiz Question Type `cmem` UI, Stepper & Grading ---------- */
  const CM_SPEEDS = [{ label: "½×", ms: 1300 }, { label: "1×", ms: 820 }, { label: "2×", ms: 380 }];
  let _cmTimer = null;
  function _cmStop() { if (_cmTimer) { clearInterval(_cmTimer); _cmTimer = null; } }

  function cmemInit(q) {
    if (Array.isArray(q.prompts) && q.prompts.length) {
      return { vals: q.prompts.map(() => "") };
    }
    return { pick: null };
  }

  function _cmEnsure(q, R) {
    const key = q.id || q.question || "cm";
    if (!R.ui.cm || R.ui.cm.key !== key) {
      _cmStop();
      const run = cRun(q.code || "");
      R.ui.cm = {
        key,
        run,
        mode: q.mode === "guided" ? "guided" : "hood",
        step: run.steps.length ? (q.startStep != null ? Math.min(run.steps.length - 1, q.startStep) : 0) : 0,
        sp: 1,
        playing: false
      };
    }
    return R.ui.cm;
  }

  function _cmCtrlHtml(st, steps, prefix) {
    const total = steps.length;
    const playLbl = st.playing
      ? `${_CMSVG.pause}<span>Pause</span>`
      : (total && st.step >= total - 1 ? `${_CMSVG.reset}<span>Replay</span>` : `${_CMSVG.play}<span>Play</span>`);
    const scrub = total > 1
      ? `<div class="ab-scrub-row" style="padding:0 12px 6px"><input type="range" class="ab-scrub" min="0" max="${total - 1}" value="${st.step}" data-cm-scrub="1" aria-label="C execution step scrubber"></div>`
      : "";
    return `${scrub}<div class="blk-acts cm-acts">` +
      `<button type="button" class="btn blk-run-btn" data-a="${prefix}:play">${playLbl}</button>` +
      `<button type="button" class="blk-sol-btn icon-only" data-a="${prefix}:prev" aria-label="Previous step"${st.step <= 0 ? " disabled" : ""}>${_CMSVG.prev}</button>` +
      `<span class="cm-step-cnt">${total ? (st.step + 1) + " / " + total : "0 / 0"}</span>` +
      `<button type="button" class="blk-sol-btn icon-only" data-a="${prefix}:next" aria-label="Next step"${st.step >= total - 1 ? " disabled" : ""}>${_CMSVG.next}</button>` +
      `<button type="button" class="blk-sol-btn" data-a="${prefix}:spd" aria-label="Playback speed">${CM_SPEEDS[st.sp].label}</button>` +
      `<button type="button" class="blk-sol-btn icon-only" data-a="${prefix}:rst" aria-label="Restart" title="Restart">${_CMSVG.reset}</button>` +
    `</div>`;
  }

  function cmemUI(q, a, ch, R) {
    const st = _cmEnsure(q, R);
    const steps = st.run.steps || [];
    const cur = steps[st.step] || null;
    const isGuided = st.mode === "guided";

    const stepperHtml = `<div class="card br-construct-card stw-box" id="cm-box">` +
      `<div class="stw-hd">` +
        `<div class="stw-title"><span class="stw-badge">C MEMORY</span>${q.title ? `<b>${_esc(q.title)}</b>` : ""}</div>` +
        `<div class="ab-tog" role="group" aria-label="View detail level">` +
          `<button type="button" class="ab-btn${!isGuided ? " on" : ""}" data-a="cm:mode:hood">Under the Hood</button>` +
          `<button type="button" class="ab-btn${isGuided ? " on" : ""}" data-a="cm:mode:guided">Guided</button>` +
        `</div>` +
      `</div>` +
      `<div class="dlv2-grid cm-split">` +
        `<div class="dlv2-col-map" id="cm-stage-host">${stageHtml(cur, { mode: st.mode })}</div>` +
        `<div class="dlv2-col-blk" id="cm-code-host">${codePanelHtml(q.code, cur ? cur.l : 0, { footerHtml: _cmCtrlHtml(st, steps, "cm") })}</div>` +
      `</div>` +
    `</div>`;

    let askHtml = "";
    if (Array.isArray(q.prompts) && q.prompts.length) {
      askHtml = `<div class="cm-prompts">${q.prompts.map((pr, i) => {
        const val = (a && a.vals && a.vals[i]) || "";
        const ok = ch && String(val).trim().toLowerCase() === String(pr.expected).trim().toLowerCase();
        const cls = ch ? (ok ? " ok" : " bad") : "";
        return `<label class="cm-prow"><span>${_esc(pr.label)}</span>` +
          `<input type="text" class="inp mono cm-pin${cls}" data-cm-pidx="${i}" value="${_esc(val)}" placeholder="Value…" ${ch ? "readonly" : ""}>` +
          (ch && !ok ? `<small class="cm-pfix">Answer: ${_esc(pr.expected)}</small>` : "") +
        `</label>`;
      }).join("")}</div>`;
    } else if (Array.isArray(q.options)) {
      askHtml = q.options.map((opt, i) => {
        const sel = a && a.pick === i;
        let c = sel ? " sel" : "";
        if (ch) c = i === q.correct ? " ok" : (sel ? " bad" : "");
        return `<button type="button" class="opt${c}${ch ? " lock" : ""}" data-a="cm:pick:${i}"><span class="k">${"ABCD"[i] || (i + 1)}</span><span>${_esc(opt)}</span></button>`;
      }).join("");
    }

    setTimeout(() => {
      const host = document.getElementById("cm-stage-host");
      if (host && cur) drawArrows(host, cur);
    }, 0);

    return stepperHtml + askHtml;
  }

  function _cmRepaint(q, R) {
    const box = document.getElementById("cm-box");
    const st = R && R.ui && R.ui.cm;
    if (!box || !st) return;
    const steps = st.run.steps || [];
    const cur = steps[st.step] || null;
    const host = document.getElementById("cm-stage-host");
    if (host) {
      host.innerHTML = stageHtml(cur, { mode: st.mode });
      if (cur) drawArrows(host, cur);
    }
    const codeHost = document.getElementById("cm-code-host");
    if (codeHost) {
      codeHost.innerHTML = codePanelHtml(q.code, cur ? cur.l : 0, { footerHtml: _cmCtrlHtml(st, steps, "cm") });
      const csc = codeHost.querySelector(".csc");
      const sel = csc && csc.querySelector(".cd-ln.on");
      if (csc && sel) csc.scrollTop = Math.max(0, sel.offsetTop - Math.max(0, (csc.clientHeight - sel.offsetHeight) / 2));
    }
    box.querySelectorAll(".ab-btn").forEach(b => {
      const isG = b.dataset.a === "cm:mode:guided";
      b.classList.toggle("on", isG ? st.mode === "guided" : st.mode !== "guided");
    });
  }

  function cmemAction(v) {
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q || q.type !== "cmem") return false;
    const st = _cmEnsure(q, R);
    const steps = st.run.steps || [];

    if (v.startsWith("pick:")) {
      if (R.checked) return true;
      R.ans[R.i].pick = +v.slice(5);
      if (typeof save === "function") save();
      if (typeof renderQ === "function") renderQ();
      return true;
    }
    if (v === "rst") { _cmStop(); st.playing = false; st.step = 0; _cmRepaint(q, R); return true; }
    if (v === "prev") { _cmStop(); st.playing = false; st.step = Math.max(0, st.step - 1); _cmRepaint(q, R); return true; }
    if (v === "next") { _cmStop(); st.playing = false; st.step = Math.min(steps.length - 1, st.step + 1); _cmRepaint(q, R); return true; }
    if (v === "spd") { st.sp = (st.sp + 1) % CM_SPEEDS.length; if (st.playing) { _cmStop(); cmemAction("play"); } else _cmRepaint(q, R); return true; }
    if (v.startsWith("mode:")) { st.mode = v.slice(5) === "guided" ? "guided" : "hood"; _cmRepaint(q, R); return true; }
    if (v === "play") {
      if (st.playing) { _cmStop(); st.playing = false; _cmRepaint(q, R); return true; }
      if (st.step >= steps.length - 1) st.step = 0;
      st.playing = true;
      _cmRepaint(q, R);
      _cmTimer = setInterval(() => {
        const curS = _appS();
        if (!curS || curS.scr !== "q" || curS.run !== R || !document.getElementById("cm-box")) { _cmStop(); st.playing = false; return; }
        if (st.step >= steps.length - 1) { _cmStop(); st.playing = false; _cmRepaint(q, R); return; }
        st.step++;
        _cmRepaint(q, R);
      }, CM_SPEEDS[st.sp].ms);
      return true;
    }
    return false;
  }

  document.addEventListener("input", e => {
    const el = e.target;
    if (!el || !el.dataset) return;
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q || q.type !== "cmem") return;
    if (el.dataset.cmScrub && R.ui.cm) {
      _cmStop(); R.ui.cm.playing = false; R.ui.cm.step = +el.value; _cmRepaint(q, R);
    } else if (el.dataset.cmPidx != null) {
      const a = R.ans[R.i];
      if (a && a.vals) a.vals[+el.dataset.cmPidx] = el.value;
    }
  });

  /* ---------- Non-Destructive Integration Hooks ---------- */
  function _installHooks() {
    if (typeof global.qcheck === "function" && !global.qcheck._cmHook) {
      const orig = global.qcheck;
      const wrapped = function (q) {
        if (q && q.type === "cmem") {
          if (!q.code) return "cmem question needs C code";
          return null;
        }
        return orig.apply(this, arguments);
      };
      wrapped._cmHook = true;
      global.qcheck = wrapped;
    }
    if (typeof global.answered === "function" && !global.answered._cmHook) {
      const orig = global.answered;
      const wrapped = function (q, a) {
        if (q && q.type === "cmem") {
          if (Array.isArray(q.prompts) && q.prompts.length) return !!(a && a.vals && a.vals.every(x => String(x || "").trim() !== ""));
          return !!(a && a.pick != null);
        }
        return orig.apply(this, arguments);
      };
      wrapped._cmHook = true;
      global.answered = wrapped;
    }
    if (typeof global.mark === "function" && !global.mark._cmHook) {
      const orig = global.mark;
      const wrapped = function (q, a) {
        if (q && q.type === "cmem") {
          const max = Number(q.marks) || 1;
          if (Array.isArray(q.prompts) && q.prompts.length) {
            const ok = q.prompts.filter((pr, i) => String((a && a.vals && a.vals[i]) || "").trim().toLowerCase() === String(pr.expected).trim().toLowerCase()).length;
            const got = ok === q.prompts.length ? max : (q.scoring === "partial" ? Math.round((ok / q.prompts.length) * max * 10) / 10 : 0);
            return { got, max };
          }
          return { got: a && a.pick === q.correct ? max : 0, max };
        }
        return orig.apply(this, arguments);
      };
      wrapped._cmHook = true;
      global.mark = wrapped;
    }
    if (typeof global.showA === "function" && !global.showA._cmHook) {
      const orig = global.showA;
      const wrapped = function (q, a) {
        if (q && q.type === "cmem") {
          if (Array.isArray(q.prompts) && q.prompts.length) {
            return q.prompts.map((p, i) => `${p.label}: ${(a && a.vals && a.vals[i]) || "—"}`).join("; ");
          }
          return a && a.pick != null && q.options ? q.options[a.pick] : "—";
        }
        return orig.apply(this, arguments);
      };
      wrapped._cmHook = true;
      global.showA = wrapped;
    }
    if (typeof global.showC === "function" && !global.showC._cmHook) {
      const orig = global.showC;
      const wrapped = function (q) {
        if (q && q.type === "cmem") {
          if (Array.isArray(q.prompts) && q.prompts.length) {
            return q.prompts.map(p => `${p.label}: ${p.expected}`).join("; ");
          }
          return q.options ? q.options[q.correct] : "";
        }
        return orig.apply(this, arguments);
      };
      wrapped._cmHook = true;
      global.showC = wrapped;
    }
  }

  _installHooks();
  document.addEventListener("DOMContentLoaded", _installHooks);
  window.addEventListener("load", _installHooks);

  global.CMem = { highlight: cHighlight, run: cRun, stageHtml, codePanelHtml, drawArrows, hex: _hex };
  global.cmemInit = cmemInit;
  global.cmemUI = cmemUI;
  global.cmemAction = cmemAction;
  global.cmemStop = _cmStop;
})(window);
