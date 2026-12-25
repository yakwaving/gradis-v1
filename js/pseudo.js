/* ==========================================================================
   v2.6.4 - Language-Neutral Pseudocode Syntax Highlighter, Sandboxed AST
            Interpreter, Step Tracer, Test Runner & `pseudo` Question Type
   ========================================================================== */
(function (global) {
  "use strict";

  const PS_KW = new Set([
    "IF", "THEN", "ELSE", "ELIF", "ELSEIF", "ENDIF", "END",
    "WHILE", "DO", "ENDWHILE", "FOR", "EACH", "FOREACH", "TO", "DOWNTO", "STEP", "ENDFOR",
    "REPEAT", "UNTIL", "BREAK", "CONTINUE",
    "FUNCTION", "ENDFUNCTION", "PROCEDURE", "ENDPROCEDURE", "ALGORITHM", "ENDALGORITHM",
    "RETURN", "CALL", "SET", "SWAP", "PRINT", "OUTPUT", "DISPLAY", "INPUT", "READ",
    "AND", "OR", "NOT", "IN", "DIV", "MOD", "TRUE", "FALSE", "NULL", "NONE"
  ]);

  const PS_IO_KW = new Set([
    "PRINT", "OUTPUT", "DISPLAY", "INPUT", "READ", "RETURN", "CALL", "SWAP", "FUNCTION", "PROCEDURE", "ALGORITHM"
  ]);

  const PS_BI = new Set([
    "LENGTH", "LEN", "APPEND", "PUSH", "POP", "DEQUEUE", "SHIFT", "PEEK", "IS_EMPTY",
    "KEYS", "HAS_KEY", "SORTED", "COPY", "SLICE", "ARRAY", "MATRIX",
    "ABS", "FLOOR", "CEIL", "ROUND", "MIN", "MAX", "SQRT", "POW", "STR", "INT", "FLOAT",
    "CHAR_AT", "SUBSTR", "UPPER", "LOWER", "CONTAINS"
  ]);

  const PS_PTR_NAMES = new Set([
    "i", "j", "k", "l", "r", "lo", "hi", "low", "mid", "high", "left", "right",
    "start", "end", "minidx", "maxidx", "pivot", "pos", "idx", "p", "q", "top", "front", "rear"
  ]);

  const _esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  function _deepClone(v, depth) {
    depth = depth || 0;
    if (depth > 8 || v == null || typeof v !== "object") return v;
    if (Array.isArray(v)) return v.map(x => _deepClone(x, depth + 1));
    const o = {};
    for (const k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o[k] = _deepClone(v[k], depth + 1);
    return o;
  }

  function _fmtVal(v) {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000);
    if (Array.isArray(v)) return "[" + v.map(_fmtVal).join(", ") + "]";
    if (typeof v === "object") {
      const entries = Object.keys(v).map(k => JSON.stringify(k) + ": " + _fmtVal(v[k]));
      return "{" + entries.join(", ") + "}";
    }
    return String(v);
  }

  function _printVal(v) {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "string") return v;
    return _fmtVal(v);
  }

  function _eq(a, b) {
    if (a === b) return true;
    if (typeof a === "number" && typeof b === "number") {
      if (isNaN(a) && isNaN(b)) return true;
      return Math.abs(a - b) < 1e-9;
    }
    if (a == null || b == null || typeof a !== "object" || typeof b !== "object") return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (!_eq(a[i], b[i])) return false;
      return true;
    }
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (let i = 0; i < ka.length; i++) {
      const k = ka[i];
      if (!Object.prototype.hasOwnProperty.call(b, k) || !_eq(a[k], b[k])) return false;
    }
    return true;
  }

  /* ---------- 1. Syntax Highlighter (compatible with Gradis .tk-* classes) ---------- */
  const HL_RE = /(\/\/[^\n]*|#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(←|<-|≠|!=|<>|≤|<=|≥|>=|==|[+\-*\/%^=<>])|([()\[\]{},:.])|(\s+|.)/g;

  function pseudoHighlight(code) {
    const src = String(code == null ? "" : code);
    let out = "";
    HL_RE.lastIndex = 0;
    let m;
    while ((m = HL_RE.exec(src)) !== null) {
      if (m[1]) {
        out += `<span class="tk-c">${_esc(m[1])}</span>`;
      } else if (m[2]) {
        out += `<span class="tk-s">${_esc(m[2])}</span>`;
      } else if (m[3]) {
        out += `<span class="tk-n">${_esc(m[3])}</span>`;
      } else if (m[4]) {
        const up = m[4].toUpperCase();
        if (PS_IO_KW.has(up)) out += `<span class="tk-i">${_esc(m[4])}</span>`;
        else if (PS_KW.has(up)) out += `<span class="tk-k">${_esc(m[4])}</span>`;
        else if (PS_BI.has(up)) out += `<span class="tk-f">${_esc(m[4])}</span>`;
        else out += _esc(m[4]);
      } else if (m[5]) {
        out += `<span class="tk-o">${_esc(m[5])}</span>`;
      } else if (m[6]) {
        out += `<span class="tk-o">${_esc(m[6])}</span>`;
      } else {
        out += _esc(m[7]);
      }
    }
    return out;
  }

  function isPseudoLang(lang) {
    return /^pseudo(?:code)?|algo(?:rithm)?$/i.test(String(lang || "").trim());
  }

  /* ---------- 2. Recursive-Descent Lexer ---------- */
  function pseudoLex(src) {
    const lines = String(src || "").replace(/\r\n?/g, "\n").split("\n");
    const toks = [];
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li], ln = li + 1;
      let i = 0;
      const n = line.length;
      let hadTok = false;
      while (i < n) {
        const ch = line[i];
        if (ch === " " || ch === "\t") { i++; continue; }
        if (ch === "#" || (ch === "/" && line[i + 1] === "/")) break;

        if (ch === '"' || ch === "'") {
          const q = ch;
          let j = i + 1, val = "";
          while (j < n && line[j] !== q) {
            if (line[j] === "\\" && j + 1 < n) {
              const nx = line[j + 1];
              val += nx === "n" ? "\n" : nx === "t" ? "\t" : nx;
              j += 2;
            } else {
              val += line[j++];
            }
          }
          if (j >= n) throw new Error(`Line ${ln}: Unclosed text string.`);
          toks.push({ t: "STR", v: val, l: ln });
          i = j + 1;
          hadTok = true;
          continue;
        }

        if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(line[i + 1] || ""))) {
          let j = i;
          while (j < n && /[0-9]/.test(line[j])) j++;
          if (line[j] === "." && /[0-9]/.test(line[j + 1] || "")) {
            j++;
            while (j < n && /[0-9]/.test(line[j])) j++;
          }
          toks.push({ t: "NUM", v: parseFloat(line.slice(i, j)), l: ln });
          i = j;
          hadTok = true;
          continue;
        }

        if (/[A-Za-z_]/.test(ch)) {
          let j = i;
          while (j < n && /[A-Za-z0-9_]/.test(line[j])) j++;
          const raw = line.slice(i, j);
          const up = raw.toUpperCase();
          if (up === "TRUE" || up === "FALSE") {
            toks.push({ t: "BOOL", v: up === "TRUE", l: ln });
          } else if (up === "NULL" || up === "NONE") {
            toks.push({ t: "NULL", v: null, l: ln });
          } else if (PS_KW.has(up)) {
            toks.push({ t: "KW", v: up, raw, l: ln });
          } else {
            toks.push({ t: "ID", v: raw, l: ln });
          }
          i = j;
          hadTok = true;
          continue;
        }

        const two = line.slice(i, i + 2);
        if (two === "<-" || ch === "←") {
          toks.push({ t: "ASSIGN", v: "←", l: ln });
          i += (ch === "←" ? 1 : 2);
          hadTok = true;
          continue;
        }
        if (two === "!=" || two === "<>" || ch === "≠") {
          toks.push({ t: "OP", v: "≠", l: ln });
          i += (ch === "≠" ? 1 : 2);
          hadTok = true;
          continue;
        }
        if (two === "<=" || ch === "≤") {
          toks.push({ t: "OP", v: "≤", l: ln });
          i += (ch === "≤" ? 1 : 2);
          hadTok = true;
          continue;
        }
        if (two === ">=" || ch === "≥") {
          toks.push({ t: "OP", v: "≥", l: ln });
          i += (ch === "≥" ? 1 : 2);
          hadTok = true;
          continue;
        }
        if (two === "==") {
          toks.push({ t: "OP", v: "=", l: ln });
          i += 2;
          hadTok = true;
          continue;
        }
        if (ch === "×" || ch === "·") {
          toks.push({ t: "OP", v: "*", l: ln });
          i++;
          hadTok = true;
          continue;
        }
        if (ch === "÷") {
          toks.push({ t: "OP", v: "/", l: ln });
          i++;
          hadTok = true;
          continue;
        }
        if (ch === "−") {
          toks.push({ t: "OP", v: "-", l: ln });
          i++;
          hadTok = true;
          continue;
        }
        if ("+-*/%^=<>".includes(ch)) {
          toks.push({ t: "OP", v: ch, l: ln });
          i++;
          hadTok = true;
          continue;
        }
        if ("()[]{},:.".includes(ch)) {
          toks.push({ t: "PUNC", v: ch, l: ln });
          i++;
          hadTok = true;
          continue;
        }
        if (ch === ";") {
          toks.push({ t: "NL", v: ";", l: ln });
          i++;
          hadTok = false;
          continue;
        }
        throw new Error(`Line ${ln}: Unexpected character "${ch}".`);
      }
      if (hadTok) toks.push({ t: "NL", v: "\n", l: ln });
    }
    toks.push({ t: "EOF", v: "", l: lines.length || 1 });
    return toks;
  }

  /* ---------- 3. Recursive-Descent Parser ---------- */
  function pseudoParse(src) {
    const toks = pseudoLex(src);
    let pos = 0;
    const peek = (off) => toks[Math.min(toks.length - 1, pos + (off || 0))];
    const next = () => toks[pos++];
    const skipNL = () => { while (peek().t === "NL") next(); };
    const isKW = (w, off) => { const tk = peek(off); return tk.t === "KW" && tk.v === w; };
    const isPunc = (p, off) => { const tk = peek(off); return tk.t === "PUNC" && tk.v === p; };
    const isOp = (o, off) => { const tk = peek(off); return tk.t === "OP" && tk.v === o; };

    function expectPunc(p, msg) {
      const tk = peek();
      if (tk.t === "PUNC" && tk.v === p) return next();
      throw new Error(`Line ${tk.l}: ${msg || `Expected "${p}"`}.`);
    }

    function expectKW(w, msg) {
      const tk = peek();
      if (tk.t === "KW" && tk.v === w) return next();
      throw new Error(`Line ${tk.l}: ${msg || `Expected ${w}`}.`);
    }

    function matchEnd(kind, openLine) {
      const tk = peek();
      if (tk.t === "KW" && tk.v === "END" + kind) { next(); return true; }
      if (tk.t === "KW" && tk.v === "END") {
        const tk2 = peek(1);
        if (tk2.t === "KW" && (tk2.v === kind || (kind === "FUNCTION" && (tk2.v === "PROCEDURE" || tk2.v === "ALGORITHM")))) {
          next(); next(); return true;
        }
        if (tk2.t === "NL" || tk2.t === "EOF") { next(); return true; }
      }
      throw new Error(`Line ${tk.l}: Expected END ${kind} to close block opened on line ${openLine}.`);
    }

    function isBlockStop(stops) {
      const tk = peek();
      if (tk.t === "EOF") return true;
      if (tk.t !== "KW") return false;
      if (stops.includes(tk.v)) return true;
      if (tk.v === "END") return true;
      if (tk.v.startsWith("END") && stops.some(s => tk.v === "END" + s || s === "END")) return true;
      return false;
    }

    function parseBlock(stops) {
      const body = [];
      skipNL();
      while (!isBlockStop(stops)) {
        body.push(parseStmt());
        skipNL();
      }
      return body;
    }

    function parseTarget() {
      const tk = peek();
      if (tk.t !== "ID") throw new Error(`Line ${tk.l}: Expected a variable name.`);
      let node = { type: "Var", name: next().v, l: tk.l };
      while (isPunc("[")) {
        next();
        const idx = parseExpr();
        expectPunc("]", 'Expected "]" after index');
        node = { type: "Index", obj: node, idx, l: tk.l };
      }
      return node;
    }

    function parseStmt() {
      skipNL();
      const tk = peek();
      if (tk.t === "KW") {
        if (tk.v === "FUNCTION" || tk.v === "PROCEDURE" || tk.v === "ALGORITHM") return parseFuncDef();
        if (tk.v === "IF") return parseIf();
        if (tk.v === "WHILE") return parseWhile();
        if (tk.v === "REPEAT") return parseRepeat();
        if (tk.v === "FOR") return parseFor();
        if (tk.v === "SWAP") return parseSwap();
        if (tk.v === "SET") return parseSet();
        if (tk.v === "PRINT" || tk.v === "OUTPUT" || tk.v === "DISPLAY") return parsePrint();
        if (tk.v === "INPUT" || tk.v === "READ") return parseInput();
        if (tk.v === "RETURN") return parseReturn();
        if (tk.v === "BREAK") { next(); return { type: "Break", l: tk.l }; }
        if (tk.v === "CONTINUE") { next(); return { type: "Continue", l: tk.l }; }
        if (tk.v === "CALL") {
          next();
          const expr = parseExpr();
          return { type: "ExprStmt", expr, l: tk.l };
        }
      }

      /* Statement starting with ID: could be assignment (x ← expr / x = expr / A[i] ← expr) or call */
      const saved = pos;
      if (tk.t === "ID") {
        const target = parseTarget();
        if (peek().t === "ASSIGN" || isOp("=")) {
          next();
          const val = parseExpr();
          return { type: "Assign", target, val, l: tk.l };
        }
        pos = saved;
      }

      const expr = parseExpr();
      return { type: "ExprStmt", expr, l: tk.l };
    }

    function parseFuncDef() {
      const kw = next();
      const nm = peek();
      if (nm.t !== "ID") throw new Error(`Line ${nm.l}: Expected function name after ${kw.v}.`);
      const name = next().v;
      const params = [];
      if (isPunc("(")) {
        next();
        if (!isPunc(")")) {
          for (;;) {
            const p = peek();
            if (p.t !== "ID") throw new Error(`Line ${p.l}: Expected parameter name.`);
            params.push(next().v);
            if (isPunc(",")) next();
            else break;
          }
        }
        expectPunc(")", 'Expected ")" after parameters');
      }
      if (isPunc(":")) next();
      const body = parseBlock(["END"]);
      const closeKind = kw.v === "PROCEDURE" ? "PROCEDURE" : kw.v === "ALGORITHM" ? "ALGORITHM" : "FUNCTION";
      matchEnd(closeKind, kw.l);
      return { type: "FuncDef", name, params, body, l: kw.l };
    }

    function parseIf() {
      const kw = next();
      const branches = [];
      const cond = parseExpr();
      if (isKW("THEN")) next();
      else if (isPunc(":")) next();
      const body = parseBlock(["ELSE", "ELIF", "ELSEIF", "ENDIF", "END"]);
      branches.push({ cond, body, l: kw.l });

      while (isKW("ELIF") || isKW("ELSEIF") || (isKW("ELSE") && isKW("IF", 1))) {
        const bt = next();
        if (bt.v === "ELSE") next();
        const c2 = parseExpr();
        if (isKW("THEN")) next();
        else if (isPunc(":")) next();
        const b2 = parseBlock(["ELSE", "ELIF", "ELSEIF", "ENDIF", "END"]);
        branches.push({ cond: c2, body: b2, l: bt.l });
      }

      let elseBody = [];
      if (isKW("ELSE")) {
        next();
        if (isPunc(":")) next();
        elseBody = parseBlock(["ENDIF", "END"]);
      }
      matchEnd("IF", kw.l);
      return { type: "If", branches, elseBody, l: kw.l };
    }

    function parseWhile() {
      const kw = next();
      const cond = parseExpr();
      if (isKW("DO")) next();
      else if (isPunc(":")) next();
      const body = parseBlock(["ENDWHILE", "END"]);
      matchEnd("WHILE", kw.l);
      return { type: "While", cond, body, l: kw.l };
    }

    function parseRepeat() {
      const kw = next();
      const body = parseBlock(["UNTIL"]);
      expectKW("UNTIL", `Expected UNTIL to close REPEAT opened on line ${kw.l}`);
      const cond = parseExpr();
      return { type: "Repeat", body, cond, l: kw.l };
    }

    function parseFor() {
      const kw = next();
      if (isKW("EACH") || kw.v === "FOREACH") {
        if (isKW("EACH")) next();
        const v = peek();
        if (v.t !== "ID") throw new Error(`Line ${v.l}: Expected variable name after FOR EACH.`);
        const name = next().v;
        expectKW("IN", 'Expected IN in FOR EACH loop');
        const iter = parseExpr();
        if (isKW("DO")) next();
        else if (isPunc(":")) next();
        const body = parseBlock(["ENDFOR", "END"]);
        matchEnd("FOR", kw.l);
        return { type: "ForEach", name, iter, body, l: kw.l };
      }

      const v = peek();
      if (v.t !== "ID") throw new Error(`Line ${v.l}: Expected loop variable after FOR.`);
      const name = next().v;
      if (isKW("IN")) {
        next();
        const iter = parseExpr();
        if (isKW("DO")) next();
        else if (isPunc(":")) next();
        const body = parseBlock(["ENDFOR", "END"]);
        matchEnd("FOR", kw.l);
        return { type: "ForEach", name, iter, body, l: kw.l };
      }
      if (peek().t === "ASSIGN" || isOp("=")) next();
      else throw new Error(`Line ${peek().l}: Expected "←" or "=" after FOR ${name}.`);
      const start = parseExpr();
      let dir = 1;
      if (isKW("TO")) { next(); dir = 1; }
      else if (isKW("DOWNTO")) { next(); dir = -1; }
      else throw new Error(`Line ${peek().l}: Expected TO or DOWNTO in FOR loop.`);
      const end = parseExpr();
      let step = null;
      if (isKW("STEP")) { next(); step = parseExpr(); }
      if (isKW("DO")) next();
      else if (isPunc(":")) next();
      const body = parseBlock(["ENDFOR", "END"]);
      matchEnd("FOR", kw.l);
      return { type: "For", name, start, end, dir, step, body, l: kw.l };
    }

    function parseSwap() {
      const kw = next();
      const a = parseTarget();
      if (isPunc(",")) next();
      else if (isKW("AND")) next();
      else throw new Error(`Line ${peek().l}: Expected "," between the two items in SWAP.`);
      const b = parseTarget();
      return { type: "Swap", a, b, l: kw.l };
    }

    function parseSet() {
      const kw = next();
      const target = parseTarget();
      if (isKW("TO") || peek().t === "ASSIGN" || isOp("=")) next();
      else throw new Error(`Line ${peek().l}: Expected TO or "←" in SET statement.`);
      const val = parseExpr();
      return { type: "Assign", target, val, l: kw.l };
    }

    function parsePrint() {
      const kw = next();
      const args = [];
      if (peek().t !== "NL" && peek().t !== "EOF") {
        args.push(parseExpr());
        while (isPunc(",")) { next(); args.push(parseExpr()); }
      }
      return { type: "Print", args, l: kw.l };
    }

    function parseInput() {
      const kw = next();
      const targets = [parseTarget()];
      while (isPunc(",")) { next(); targets.push(parseTarget()); }
      return { type: "Input", targets, l: kw.l };
    }

    function parseReturn() {
      const kw = next();
      let val = null;
      if (peek().t !== "NL" && peek().t !== "EOF" && !isBlockStop(["END", "ELSE", "ELIF", "ELSEIF"])) {
        val = parseExpr();
      }
      return { type: "Return", val, l: kw.l };
    }

    /* Expressions */
    function parseExpr() { return parseOr(); }

    function parseOr() {
      let left = parseAnd();
      while (isKW("OR")) {
        const op = next();
        left = { type: "Bin", op: "OR", left, right: parseAnd(), l: op.l };
      }
      return left;
    }

    function parseAnd() {
      let left = parseNot();
      while (isKW("AND")) {
        const op = next();
        left = { type: "Bin", op: "AND", left, right: parseNot(), l: op.l };
      }
      return left;
    }

    function parseNot() {
      if (isKW("NOT")) {
        const op = next();
        return { type: "Unary", op: "NOT", arg: parseNot(), l: op.l };
      }
      return parseCmp();
    }

    function parseCmp() {
      let left = parseAdd();
      for (;;) {
        const tk = peek();
        if (tk.t === "OP" && ["=", "≠", "<", "≤", ">", "≥"].includes(tk.v)) {
          next();
          left = { type: "Bin", op: tk.v, left, right: parseAdd(), l: tk.l };
        } else if (isKW("IN")) {
          next();
          left = { type: "Bin", op: "IN", left, right: parseAdd(), l: tk.l };
        } else if (isKW("NOT") && isKW("IN", 1)) {
          next(); next();
          left = { type: "Bin", op: "NOT IN", left, right: parseAdd(), l: tk.l };
        } else {
          break;
        }
      }
      return left;
    }

    function parseAdd() {
      let left = parseMul();
      while (isOp("+") || isOp("-")) {
        const op = next();
        left = { type: "Bin", op: op.v, left, right: parseMul(), l: op.l };
      }
      return left;
    }

    function parseMul() {
      let left = parsePow();
      while (isOp("*") || isOp("/") || isOp("%") || isKW("DIV") || isKW("MOD")) {
        const op = next();
        const sym = op.v === "%" ? "MOD" : op.v;
        left = { type: "Bin", op: sym, left, right: parsePow(), l: op.l };
      }
      return left;
    }

    function parsePow() {
      let left = parseUnary();
      if (isOp("^")) {
        const op = next();
        left = { type: "Bin", op: "^", left, right: parsePow(), l: op.l };
      }
      return left;
    }

    function parseUnary() {
      if (isOp("-") || isOp("+")) {
        const op = next();
        return { type: "Unary", op: op.v, arg: parseUnary(), l: op.l };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let node = parsePrimary();
      for (;;) {
        if (isPunc("(")) {
          const tk = next();
          const args = [];
          if (!isPunc(")")) {
            args.push(parseExpr());
            while (isPunc(",")) { next(); args.push(parseExpr()); }
          }
          expectPunc(")", 'Expected ")" after arguments');
          node = { type: "Call", callee: node, args, l: tk.l };
        } else if (isPunc("[")) {
          const tk = next();
          const idx = parseExpr();
          expectPunc("]", 'Expected "]" after index');
          node = { type: "Index", obj: node, idx, l: tk.l };
        } else if (isPunc(".")) {
          const tk = next();
          const prop = peek();
          if (prop.t !== "ID" && prop.t !== "KW") throw new Error(`Line ${prop.l}: Expected property name after ".".`);
          next();
          node = { type: "Prop", obj: node, prop: prop.raw || prop.v, l: tk.l };
        } else {
          break;
        }
      }
      return node;
    }

    function parsePrimary() {
      const tk = peek();
      if (tk.t === "NUM" || tk.t === "STR" || tk.t === "BOOL" || tk.t === "NULL") {
        next();
        return { type: "Lit", val: tk.v, l: tk.l };
      }
      if (tk.t === "ID") {
        next();
        return { type: "Var", name: tk.v, l: tk.l };
      }
      if (isPunc("(")) {
        next();
        const e = parseExpr();
        expectPunc(")", 'Expected ")"');
        return e;
      }
      if (isPunc("[")) {
        const s = next();
        const items = [];
        if (!isPunc("]")) {
          items.push(parseExpr());
          while (isPunc(",")) { next(); if (isPunc("]")) break; items.push(parseExpr()); }
        }
        expectPunc("]", 'Expected "]"');
        return { type: "List", items, l: s.l };
      }
      if (isPunc("{")) {
        const s = next();
        const pairs = [];
        if (!isPunc("}")) {
          for (;;) {
            const k = parseExpr();
            expectPunc(":", 'Expected ":" in dictionary entry');
            const v = parseExpr();
            pairs.push([k, v]);
            if (isPunc(",")) { next(); if (isPunc("}")) break; }
            else break;
          }
        }
        expectPunc("}", 'Expected "}"');
        return { type: "Dict", pairs, l: s.l };
      }
      throw new Error(`Line ${tk.l}: Unexpected token "${tk.raw || tk.v || "end of line"}".`);
    }

    const body = [];
    skipNL();
    while (peek().t !== "EOF") {
      body.push(parseStmt());
      skipNL();
    }
    return { type: "Program", body };
  }

  /* ---------- 4. Sandboxed Step-Recording Interpreter ---------- */
  function _exprToStr(e) {
    if (!e) return "";
    switch (e.type) {
      case "Lit": return _fmtVal(e.val);
      case "Var": return e.name;
      case "List": return "[" + e.items.map(_exprToStr).join(", ") + "]";
      case "Dict": return "{" + e.pairs.map(([k, v]) => _exprToStr(k) + ": " + _exprToStr(v)).join(", ") + "}";
      case "Index": return _exprToStr(e.obj) + "[" + _exprToStr(e.idx) + "]";
      case "Prop": return _exprToStr(e.obj) + "." + e.prop;
      case "Unary": return e.op === "NOT" ? "NOT " + _exprToStr(e.arg) : e.op + _exprToStr(e.arg);
      case "Bin": return _exprToStr(e.left) + " " + e.op + " " + _exprToStr(e.right);
      case "Call": return _exprToStr(e.callee) + "(" + e.args.map(_exprToStr).join(", ") + ")";
      default: return "";
    }
  }

  function pseudoRun(code, opts) {
    opts = opts || {};
    const maxSteps = opts.maxSteps || 2500;
    const maxDepth = opts.maxDepth || 120;
    const inputQueue = Array.isArray(opts.inputs) ? opts.inputs.slice() : [];

    let ast;
    try {
      ast = pseudoParse(code);
    } catch (e) {
      return { ok: false, err: String(e.message || e), steps: [], out: [], ret: null, stats: { steps: 0, comparisons: 0, swaps: 0, writes: 0, maxDepth: 1 }, arrName: null };
    }

    const funcs = {};
    const globals = {};
    const frames = [{ fn: "main", line: 1, env: globals }];
    const steps = [];
    const out = [];
    const stats = { steps: 0, comparisons: 0, swaps: 0, writes: 0, maxDepth: 1 };
    let truncated = false;

    const curFrame = () => frames[frames.length - 1];

    function getVar(name, line) {
      const f = curFrame();
      if (Object.prototype.hasOwnProperty.call(f.env, name)) return f.env[name];
      if (Object.prototype.hasOwnProperty.call(globals, name)) return globals[name];
      if (funcs[name]) return { __fn: name };
      throw new Error(`Line ${line}: Variable "${name}" has not been given a value yet.`);
    }

    function setVar(name, val) {
      const f = curFrame();
      if (f.env === globals || Object.prototype.hasOwnProperty.call(f.env, name) || !Object.prototype.hasOwnProperty.call(globals, name)) {
        f.env[name] = val;
      } else {
        globals[name] = val;
      }
    }

    function resolveTargetRef(t) {
      if (t.type === "Var") {
        return {
          name: t.name,
          get: () => getVar(t.name, t.l),
          set: v => setVar(t.name, v),
          arrVar: null,
          arrIdx: null
        };
      }
      if (t.type === "Index") {
        const container = evalExpr(t.obj);
        const idx = evalExpr(t.idx);
        if (Array.isArray(container)) {
          if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0 || idx >= container.length) {
            throw new Error(`Line ${t.l}: List index ${_fmtVal(idx)} is out of bounds (length ${container.length}).`);
          }
          return {
            name: _exprToStr(t.obj) + "[" + idx + "]",
            get: () => container[idx],
            set: v => { container[idx] = v; stats.writes++; },
            arrVar: t.obj.type === "Var" ? t.obj.name : null,
            arrIdx: idx
          };
        }
        if (container && typeof container === "object") {
          const k = String(idx);
          return {
            name: _exprToStr(t.obj) + "[" + _fmtVal(idx) + "]",
            get: () => (Object.prototype.hasOwnProperty.call(container, k) ? container[k] : null),
            set: v => { container[k] = v; stats.writes++; },
            arrVar: null,
            arrIdx: null
          };
        }
        throw new Error(`Line ${t.l}: Cannot index into ${_fmtVal(container)}.`);
      }
      throw new Error(`Line ${t.l}: Invalid assignment target.`);
    }

    function pickArrayInfo(env) {
      const isPrim = x => x === null || typeof x === "number" || typeof x === "string" || typeof x === "boolean";
      const search = (obj) => {
        let best = null;
        for (const k in obj) {
          const v = obj[k];
          if (Array.isArray(v) && v.length >= 1 && v.length <= 28 && v.every(isPrim)) {
            if (!best || v.length > best.arr.length) best = { name: k, arr: v.slice() };
          }
        }
        return best;
      };
      return search(env) || search(globals);
    }

    function collectPtrs(env, arrLen) {
      if (!arrLen) return {};
      const outPtrs = {};
      for (const k in env) {
        const v = env[k];
        if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < arrLen && PS_PTR_NAMES.has(k.toLowerCase())) {
          outPtrs[k] = v;
        }
      }
      return outPtrs;
    }

    function recordStep(line, kind, note, extra) {
      if (steps.length >= maxSteps) {
        truncated = true;
        throw { __trunc: true };
      }
      stats.steps++;
      const env = curFrame().env;
      const arrInfo = pickArrayInfo(env);
      const snap = {
        l: line,
        kind,
        note: note || "",
        vars: _deepClone(env),
        stack: frames.map(fr => ({ fn: fr.fn, line: fr.line, vars: _deepClone(fr.env) })),
        out: out.slice(),
        arrName: arrInfo ? arrInfo.name : null,
        arr: arrInfo ? arrInfo.arr : null,
        ptrs: arrInfo ? collectPtrs(env, arrInfo.arr.length) : {},
        hi: (extra && extra.hi) || [],
        chg: (extra && extra.chg) || [],
        found: (extra && extra.found) || [],
        ok: extra && extra.ok !== undefined ? extra.ok : undefined,
        cmps: stats.comparisons,
        swaps: stats.swaps,
        writes: stats.writes
      };
      steps.push(snap);
    }

    function callBuiltin(name, args, line) {
      const up = name.toUpperCase();
      switch (up) {
        case "LENGTH": case "LEN": {
          const x = args[0];
          if (Array.isArray(x) || typeof x === "string") return x.length;
          if (x && typeof x === "object") return Object.keys(x).length;
          throw new Error(`Line ${line}: LENGTH() expects a list, text, or dictionary.`);
        }
        case "APPEND": case "PUSH": {
          if (!Array.isArray(args[0])) throw new Error(`Line ${line}: ${up}() expects a list as first argument.`);
          args[0].push(args[1]);
          stats.writes++;
          return args[0].length;
        }
        case "POP": {
          if (!Array.isArray(args[0]) || !args[0].length) throw new Error(`Line ${line}: POP() on empty or non-list.`);
          stats.writes++;
          return args[0].pop();
        }
        case "DEQUEUE": case "SHIFT": {
          if (!Array.isArray(args[0]) || !args[0].length) throw new Error(`Line ${line}: ${up}() on empty or non-list.`);
          stats.writes++;
          return args[0].shift();
        }
        case "PEEK": {
          if (!Array.isArray(args[0]) || !args[0].length) return null;
          return args[0][args[0].length - 1];
        }
        case "IS_EMPTY": {
          const x = args[0];
          if (Array.isArray(x) || typeof x === "string") return x.length === 0;
          if (x && typeof x === "object") return Object.keys(x).length === 0;
          return !x;
        }
        case "KEYS": return (args[0] && typeof args[0] === "object" && !Array.isArray(args[0])) ? Object.keys(args[0]) : [];
        case "HAS_KEY": return !!(args[0] && typeof args[0] === "object" && Object.prototype.hasOwnProperty.call(args[0], String(args[1])));
        case "COPY": return _deepClone(args[0]);
        case "SORTED": {
          if (!Array.isArray(args[0])) throw new Error(`Line ${line}: SORTED() expects a list.`);
          return args[0].slice().sort((a, b) => (typeof a === "number" && typeof b === "number") ? a - b : String(a).localeCompare(String(b)));
        }
        case "SLICE": {
          if (!Array.isArray(args[0]) && typeof args[0] !== "string") throw new Error(`Line ${line}: SLICE() expects a list or text.`);
          return args[0].slice(args[1], args[2]);
        }
        case "ARRAY": {
          const n = Math.max(0, Math.min(200, Number(args[0]) | 0));
          const fill = args.length > 1 ? args[1] : 0;
          return Array.from({ length: n }, () => _deepClone(fill));
        }
        case "MATRIX": {
          const r = Math.max(0, Math.min(40, Number(args[0]) | 0));
          const c = Math.max(0, Math.min(40, Number(args[1]) | 0));
          const fill = args.length > 2 ? args[2] : 0;
          return Array.from({ length: r }, () => Array.from({ length: c }, () => _deepClone(fill)));
        }
        case "ABS": return Math.abs(Number(args[0]));
        case "FLOOR": return Math.floor(Number(args[0]));
        case "CEIL": return Math.ceil(Number(args[0]));
        case "ROUND": return Math.round(Number(args[0]));
        case "SQRT": return Math.sqrt(Number(args[0]));
        case "POW": return Math.pow(Number(args[0]), Number(args[1]));
        case "MIN": {
          const flat = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
          return Math.min(...flat.map(Number));
        }
        case "MAX": {
          const flat = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
          return Math.max(...flat.map(Number));
        }
        case "STR": return _printVal(args[0]);
        case "INT": return parseInt(args[0], 10);
        case "FLOAT": return parseFloat(args[0]);
        case "CHAR_AT": return String(args[0] || "")[Number(args[1]) | 0] || "";
        case "SUBSTR": return String(args[0] || "").slice(Number(args[1]) | 0, args[2] != null ? Number(args[2]) | 0 : undefined);
        case "UPPER": return String(args[0] || "").toUpperCase();
        case "LOWER": return String(args[0] || "").toLowerCase();
        case "CONTAINS": {
          if (Array.isArray(args[0])) return args[0].some(x => _eq(x, args[1]));
          if (typeof args[0] === "string") return args[0].includes(String(args[1]));
          if (args[0] && typeof args[0] === "object") return Object.prototype.hasOwnProperty.call(args[0], String(args[1]));
          return false;
        }
        default: return undefined;
      }
    }

    function callUserFunc(fnDef, argVals, callLine) {
      if (frames.length >= maxDepth) {
        throw new Error(`Line ${callLine}: Recursion limit (${maxDepth} calls deep) exceeded — check your base case.`);
      }
      const localEnv = {};
      for (let i = 0; i < fnDef.params.length; i++) {
        localEnv[fnDef.params[i]] = i < argVals.length ? argVals[i] : null;
      }
      frames.push({ fn: fnDef.name, line: callLine, env: localEnv });
      if (frames.length > stats.maxDepth) stats.maxDepth = frames.length;
      const argSig = fnDef.params.map((p, i) => `${p}=${_fmtVal(localEnv[p])}`).join(", ");
      recordStep(fnDef.l, "call", `CALL ${fnDef.name}(${argSig})`);
      let retVal = null;
      try {
        execBlock(fnDef.body);
      } catch (sig) {
        if (sig && sig.__ret) {
          retVal = sig.val;
        } else {
          frames.pop();
          throw sig;
        }
      }
      frames.pop();
      return retVal;
    }

    let _lastCmpIndices = [];

    function evalExpr(e) {
      switch (e.type) {
        case "Lit": return e.val;
        case "Var": return getVar(e.name, e.l);
        case "List": return e.items.map(evalExpr);
        case "Dict": {
          const o = {};
          for (let i = 0; i < e.pairs.length; i++) {
            const k = evalExpr(e.pairs[i][0]);
            o[String(k)] = evalExpr(e.pairs[i][1]);
          }
          return o;
        }
        case "Index": {
          const obj = evalExpr(e.obj);
          const idx = evalExpr(e.idx);
          if (Array.isArray(obj)) {
            if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0 || idx >= obj.length) {
              throw new Error(`Line ${e.l}: List index ${_fmtVal(idx)} is out of bounds (length ${obj.length}).`);
            }
            _lastCmpIndices.push(idx);
            return obj[idx];
          }
          if (typeof obj === "string") {
            if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0 || idx >= obj.length) {
              throw new Error(`Line ${e.l}: Text index ${_fmtVal(idx)} is out of bounds.`);
            }
            return obj[idx];
          }
          if (obj && typeof obj === "object") {
            const k = String(idx);
            return Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : null;
          }
          throw new Error(`Line ${e.l}: Cannot index into ${_fmtVal(obj)}.`);
        }
        case "Prop": {
          const obj = evalExpr(e.obj);
          if (e.prop.toLowerCase() === "length" && (Array.isArray(obj) || typeof obj === "string")) return obj.length;
          if (obj && typeof obj === "object" && Object.prototype.hasOwnProperty.call(obj, e.prop)) return obj[e.prop];
          throw new Error(`Line ${e.l}: Unknown property ".${e.prop}".`);
        }
        case "Unary": {
          const v = evalExpr(e.arg);
          if (e.op === "NOT") return !v;
          if (e.op === "-") return -Number(v);
          return +Number(v);
        }
        case "Bin": {
          if (e.op === "AND") return Boolean(evalExpr(e.left)) && Boolean(evalExpr(e.right));
          if (e.op === "OR") return Boolean(evalExpr(e.left)) || Boolean(evalExpr(e.right));
          const a = evalExpr(e.left), b = evalExpr(e.right);
          switch (e.op) {
            case "+": return (typeof a === "string" || typeof b === "string") ? _printVal(a) + _printVal(b) : Number(a) + Number(b);
            case "-": return Number(a) - Number(b);
            case "*": return Number(a) * Number(b);
            case "/":
              if (Number(b) === 0) throw new Error(`Line ${e.l}: Division by zero.`);
              return Number(a) / Number(b);
            case "DIV":
              if (Number(b) === 0) throw new Error(`Line ${e.l}: Integer division (DIV) by zero.`);
              return Math.floor(Number(a) / Number(b));
            case "MOD":
              if (Number(b) === 0) throw new Error(`Line ${e.l}: Modulo (MOD) by zero.`);
              return ((Number(a) % Number(b)) + Math.abs(Number(b))) % Math.abs(Number(b));
            case "^": return Math.pow(Number(a), Number(b));
            case "=": stats.comparisons++; return _eq(a, b);
            case "≠": stats.comparisons++; return !_eq(a, b);
            case "<": stats.comparisons++; return a < b;
            case "≤": stats.comparisons++; return a <= b;
            case ">": stats.comparisons++; return a > b;
            case "≥": stats.comparisons++; return a >= b;
            case "IN":
              stats.comparisons++;
              if (Array.isArray(b)) return b.some(x => _eq(x, a));
              if (typeof b === "string") return b.includes(String(a));
              if (b && typeof b === "object") return Object.prototype.hasOwnProperty.call(b, String(a));
              return false;
            case "NOT IN":
              stats.comparisons++;
              if (Array.isArray(b)) return !b.some(x => _eq(x, a));
              if (typeof b === "string") return !b.includes(String(a));
              if (b && typeof b === "object") return !Object.prototype.hasOwnProperty.call(b, String(a));
              return true;
          }
          break;
        }
        case "Call": {
          const args = e.args.map(evalExpr);
          if (e.callee.type === "Var") {
            const nm = e.callee.name;
            if (funcs[nm]) return callUserFunc(funcs[nm], args, e.l);
            if (PS_BI.has(nm.toUpperCase())) return callBuiltin(nm, args, e.l);
            throw new Error(`Line ${e.l}: Unknown function "${nm}".`);
          }
          throw new Error(`Line ${e.l}: Cannot call ${_exprToStr(e.callee)}.`);
        }
      }
      return null;
    }

    function evalCond(expr, line, label) {
      _lastCmpIndices = [];
      const res = Boolean(evalExpr(expr));
      const hi = _lastCmpIndices.slice();
      const found = (res && expr && expr.type === "Bin" && expr.op === "=" && hi.length === 1) ? hi.slice() : [];
      recordStep(line, "cond", `${label ? label + " " : ""}${_exprToStr(expr)} → ${res ? "TRUE" : "FALSE"}`, { hi, found, ok: res });
      return res;
    }

    function execBlock(stmts) {
      for (let i = 0; i < stmts.length; i++) {
        execStmt(stmts[i]);
      }
    }

    function execStmt(s) {
      switch (s.type) {
        case "FuncDef":
          funcs[s.name] = s;
          return;
        case "Assign": {
          const ref = resolveTargetRef(s.target);
          const val = evalExpr(s.val);
          ref.set(val);
          const chg = ref.arrIdx != null ? [ref.arrIdx] : [];
          recordStep(s.l, "assign", `${ref.name} ← ${_fmtVal(val)}`, { chg });
          return;
        }
        case "Swap": {
          const ra = resolveTargetRef(s.a), rb = resolveTargetRef(s.b);
          const va = ra.get(), vb = rb.get();
          ra.set(vb); rb.set(va);
          stats.swaps++;
          const chg = [];
          if (ra.arrIdx != null) chg.push(ra.arrIdx);
          if (rb.arrIdx != null) chg.push(rb.arrIdx);
          recordStep(s.l, "swap", `SWAP ${ra.name} (${_fmtVal(va)}) ↔ ${rb.name} (${_fmtVal(vb)})`, { chg });
          return;
        }
        case "Print": {
          const vals = s.args.map(evalExpr);
          const lineTxt = vals.map(_printVal).join(" ");
          out.push(lineTxt);
          recordStep(s.l, "print", `PRINT ${lineTxt}`);
          return;
        }
        case "Input": {
          for (let i = 0; i < s.targets.length; i++) {
            const ref = resolveTargetRef(s.targets[i]);
            const raw = inputQueue.length ? inputQueue.shift() : 0;
            const val = typeof raw === "string" && /^-?\d+(?:\.\d+)?$/.test(raw.trim()) ? parseFloat(raw) : raw;
            ref.set(val);
            recordStep(s.l, "assign", `INPUT ${ref.name} ← ${_fmtVal(val)}`);
          }
          return;
        }
        case "If": {
          for (let i = 0; i < s.branches.length; i++) {
            const br = s.branches[i];
            if (evalCond(br.cond, br.l, i === 0 ? "IF" : "ELSE IF")) {
              execBlock(br.body);
              return;
            }
          }
          if (s.elseBody.length) execBlock(s.elseBody);
          return;
        }
        case "While": {
          while (evalCond(s.cond, s.l, "WHILE")) {
            try {
              execBlock(s.body);
            } catch (sig) {
              if (sig && sig.__brk) break;
              if (sig && sig.__cnt) continue;
              throw sig;
            }
          }
          return;
        }
        case "Repeat": {
          for (;;) {
            try {
              execBlock(s.body);
            } catch (sig) {
              if (sig && sig.__brk) break;
              if (sig && sig.__cnt) { /* fall through to UNTIL check */ }
              else throw sig;
            }
            if (evalCond(s.cond, s.l, "UNTIL")) break;
          }
          return;
        }
        case "For": {
          const start = Number(evalExpr(s.start));
          const end = Number(evalExpr(s.end));
          let step = s.step ? Number(evalExpr(s.step)) : s.dir;
          if (!isFinite(step) || step === 0) throw new Error(`Line ${s.l}: FOR loop STEP cannot be 0.`);
          if (s.dir === -1 && s.step && step > 0) step = -step;
          for (let v = start; step > 0 ? v <= end : v >= end; v += step) {
            setVar(s.name, v);
            recordStep(s.l, "loop", `FOR ${s.name} ← ${_fmtVal(v)} (to ${_fmtVal(end)})`);
            try {
              execBlock(s.body);
            } catch (sig) {
              if (sig && sig.__brk) break;
              if (sig && sig.__cnt) continue;
              throw sig;
            }
          }
          return;
        }
        case "ForEach": {
          const list = evalExpr(s.iter);
          if (!Array.isArray(list) && typeof list !== "string") {
            throw new Error(`Line ${s.l}: FOR EACH expects a list or text.`);
          }
          for (let i = 0; i < list.length; i++) {
            setVar(s.name, list[i]);
            recordStep(s.l, "loop", `FOR EACH ${s.name} ← ${_fmtVal(list[i])}`);
            try {
              execBlock(s.body);
            } catch (sig) {
              if (sig && sig.__brk) break;
              if (sig && sig.__cnt) continue;
              throw sig;
            }
          }
          return;
        }
        case "Return": {
          const val = s.val ? evalExpr(s.val) : null;
          const ai = pickArrayInfo(curFrame().env);
          const found = (ai && typeof val === "number" && Number.isInteger(val) && val >= 0 && val < ai.arr.length) ? [val] : [];
          recordStep(s.l, "return", `RETURN ${_fmtVal(val)}`, { found });
          throw { __ret: true, val };
        }
        case "Break":
          recordStep(s.l, "step", "BREAK");
          throw { __brk: true };
        case "Continue":
          recordStep(s.l, "step", "CONTINUE");
          throw { __cnt: true };
        case "ExprStmt": {
          const val = evalExpr(s.expr);
          if (s.expr.type === "Call" && s.expr.callee.type === "Var" && PS_BI.has(s.expr.callee.name.toUpperCase())) {
            recordStep(s.l, "step", `${_exprToStr(s.expr)} → ${_fmtVal(val)}`);
          }
          return;
        }
      }
    }

    let ret = null;
    try {
      /* Hoist all function definitions first so mutual/helper calls work in any order */
      for (let i = 0; i < ast.body.length; i++) {
        if (ast.body[i].type === "FuncDef") funcs[ast.body[i].name] = ast.body[i];
      }
      execBlock(ast.body);
      if (opts.call && opts.call.fn) {
        const fnDef = funcs[opts.call.fn];
        if (!fnDef) {
          throw new Error(`Define FUNCTION ${opts.call.fn}(...) in your pseudocode.`);
        }
        ret = callUserFunc(fnDef, _deepClone(opts.call.args || []), fnDef.l);
      }
    } catch (e) {
      if (e && e.__trunc) {
        /* graceful truncation */
      } else if (e && e.__ret) {
        ret = e.val;
      } else {
        return {
          ok: false,
          err: String((e && e.message) || e),
          steps,
          out,
          ret: null,
          stats,
          arrName: steps.length ? steps[steps.length - 1].arrName : null
        };
      }
    }

    return {
      ok: true,
      err: "",
      trunc: truncated,
      steps,
      out,
      ret,
      stats,
      funcs: Object.keys(funcs),
      arrName: (steps.find(x => x.arrName) || {}).arrName || null
    };
  }

  /* ---------- 5. Trace Table Builder & Test Runner ---------- */
  function pseudoTraceTable(runRes) {
    if (!runRes || !runRes.steps || !runRes.steps.length) return { cols: [], rows: [] };
    const colOrder = [];
    const seen = new Set();
    runRes.steps.forEach(s => {
      Object.keys(s.vars || {}).forEach(k => {
        if (!seen.has(k)) { seen.add(k); colOrder.push(k); }
      });
    });
    const cols = colOrder.slice(0, 7);
    const rows = runRes.steps.map((s, idx) => {
      const prev = idx > 0 ? runRes.steps[idx - 1].vars : {};
      const cells = cols.map(c => {
        const has = Object.prototype.hasOwnProperty.call(s.vars, c);
        const val = has ? _fmtVal(s.vars[c]) : "";
        const pVal = Object.prototype.hasOwnProperty.call(prev, c) ? _fmtVal(prev[c]) : "";
        return { v: val, chg: idx > 0 && val !== pVal && val !== "" };
      });
      return { idx, line: s.l, kind: s.kind, cells, out: s.kind === "print" ? s.out[s.out.length - 1] : "" };
    });
    return { cols, rows };
  }

  function pseudoTest(code, tests, fnName) {
    const list = Array.isArray(tests) ? tests : [];
    const results = [];
    let firstRun = null;

    for (let i = 0; i < list.length; i++) {
      const tc = list[i];
      const runOpts = {
        inputs: Array.isArray(tc.input) ? tc.input.slice() : [],
        call: fnName ? { fn: fnName, args: tc.args || [] } : null
      };
      const res = pseudoRun(code, runOpts);
      if (!firstRun) firstRun = res;

      let pass = false;
      let gotStr = "";
      let expStr = "";
      if (!res.ok) {
        gotStr = "Error: " + res.err;
        expStr = tc.expectedOutput != null ? tc.expectedOutput.join(" / ") : _fmtVal(tc.expected);
      } else if (tc.expectedOutput != null) {
        const expOut = Array.isArray(tc.expectedOutput) ? tc.expectedOutput.map(String) : [String(tc.expectedOutput)];
        pass = _eq(res.out.map(x => String(x).trim()), expOut.map(x => x.trim()));
        gotStr = res.out.length ? res.out.join(" | ") : "(no output)";
        expStr = expOut.join(" | ");
      } else {
        pass = _eq(res.ret, tc.expected);
        gotStr = _fmtVal(res.ret);
        expStr = _fmtVal(tc.expected);
      }
      const label = tc.label || (fnName ? `${fnName}(${(tc.args || []).map(_fmtVal).join(", ")})` : `Test ${i + 1}`);
      results.push({ label, pass, got: gotStr, expected: expStr, err: res.err || "", steps: res.steps.length });
    }

    const passed = results.filter(r => r.pass).length;
    return {
      ok: firstRun ? firstRun.ok : true,
      err: firstRun && !firstRun.ok ? firstRun.err : "",
      passed,
      total: results.length,
      allPass: results.length > 0 && passed === results.length,
      results,
      trace: firstRun
    };
  }

  /* ---------- 6. Plain-English Line Explainer ---------- */
  const PS_EXPLAIN = {
    IF: "Checks a yes/no condition. Runs the block inside only when the condition is TRUE.",
    THEN: "Starts the block of steps that run when the IF condition is TRUE.",
    ELSE: "Fallback branch: runs only when every IF / ELSE IF above it was FALSE.",
    ELIF: "Checks a second condition only if the previous IF was FALSE.",
    WHILE: "Repeats its body as long as the condition stays TRUE. Checks before each pass.",
    FOR: "Counted loop: steps a variable from a starting value to an ending value (inclusive).",
    TO: "Upper bound of a counted FOR loop (inclusive).",
    DOWNTO: "Counts downward from start to end (inclusive).",
    STEP: "Controls how much the FOR loop variable changes on each pass.",
    REPEAT: "Post-test loop: runs its body at least once, then stops when UNTIL becomes TRUE.",
    UNTIL: "Stopping condition at the end of a REPEAT loop.",
    FUNCTION: "Defines a reusable algorithm block that takes inputs and returns a result.",
    PROCEDURE: "Defines a reusable subroutine that performs steps.",
    RETURN: "Sends a value back to the caller and immediately exits the current function.",
    SWAP: "Exchanges the values stored in two variables or array positions in one atomic step.",
    PRINT: "Displays values to the program output.",
    OUTPUT: "Displays values to the program output.",
    INPUT: "Reads the next test input value into a variable.",
    DIV: "Integer (floor) division: divides and drops the fractional remainder (e.g. 7 DIV 2 = 3).",
    MOD: "Remainder after integer division (e.g. 7 MOD 2 = 1).",
    AND: "TRUE only when both sides are TRUE (short-circuits if left is FALSE).",
    OR: "TRUE when at least one side is TRUE (short-circuits if left is TRUE).",
    NOT: "Flips TRUE to FALSE and FALSE to TRUE.",
    "←": "Assignment arrow: stores the evaluated value on the right into the box on the left.",
    "<-": "Assignment arrow: stores the evaluated value on the right into the box on the left."
  };

  function pseudoExplainLine(code, lineNum) {
    const lines = String(code || "").split("\n");
    const raw = (lines[lineNum - 1] || "").trim();
    if (!raw || raw.startsWith("//") || raw.startsWith("#")) {
      return `<div class="lb-hint">${raw ? "A comment: notes for humans, skipped when the algorithm runs." : "Click any line of pseudocode to see what each piece does."}</div>`;
    }
    let summary = "";
    let m;
    if ((m = /^FUNCTION\s+(\w+)\s*\(([^)]*)\)/i.exec(raw))) {
      summary = `Defines function <b>${_esc(m[1])}</b>${m[2].trim() ? ` taking parameter(s) <code>${_esc(m[2])}</code>` : ""}. Nothing runs until it is called.`;
    } else if ((m = /^SWAP\s+(.+?)\s*,\s*(.+)$/i.exec(raw))) {
      summary = `Exchanges the values of <b>${_esc(m[1])}</b> and <b>${_esc(m[2])}</b> without needing a manual temporary variable.`;
    } else if ((m = /^FOR\s+(\w+)\s*(?:←|<-|=)\s*(.+?)\s+(TO|DOWNTO)\s+(.+?)(?:\s+DO)?$/i.exec(raw))) {
      summary = `Loops <b>${_esc(m[1])}</b> from <code>${_esc(m[2])}</code> ${m[3].toUpperCase() === "DOWNTO" ? "down to" : "up to"} <code>${_esc(m[4])}</code> (inclusive).`;
    } else if ((m = /^WHILE\s+(.+?)(?:\s+DO)?$/i.exec(raw))) {
      summary = `Repeats the loop body while <code>${_esc(m[1])}</code> stays <b>TRUE</b>.`;
    } else if ((m = /^IF\s+(.+?)(?:\s+THEN)?$/i.exec(raw))) {
      summary = `Evaluates <code>${_esc(m[1])}</code>. Runs the indented steps only if it is <b>TRUE</b>.`;
    } else if ((m = /^RETURN\b\s*(.*)$/i.exec(raw))) {
      summary = `Hands ${m[1] ? `<code>${_esc(m[1])}</code>` : "control"} back to the caller and pops this frame off the Call Stack.`;
    } else if ((m = /^([A-Za-z_][\w\[\]]*)\s*(?:←|<-)\s*(.+)$/.exec(raw))) {
      summary = `Evaluates <code>${_esc(m[2])}</code> and stores the result into <b>${_esc(m[1])}</b>.`;
    } else if ((m = /^(?:PRINT|OUTPUT|DISPLAY)\s+(.+)$/i.exec(raw))) {
      summary = `Evaluates <code>${_esc(m[1])}</code> and appends it to the output console.`;
    }

    const words = raw.match(/(←|<-|≠|≤|≥|\b[A-Za-z_]\w*\b)/g) || [];
    const seen = new Set();
    const rows = words.filter(w => {
      const u = w.toUpperCase();
      if (seen.has(u)) return false;
      seen.add(u);
      return !!(PS_EXPLAIN[u] || PS_EXPLAIN[w] || PS_BI.has(u));
    }).map(w => {
      const u = w.toUpperCase();
      const desc = PS_EXPLAIN[u] || PS_EXPLAIN[w] || `Built-in helper function ${u}().`;
      return `<div class="cd-xr"><span class="cd-xt">${_esc(w)}</span><span>${_esc(desc)}</span></div>`;
    }).join("");

    return `<div class="cd-xl"><b>Line ${lineNum}</b> <code class="cd-src">${pseudoHighlight(raw)}</code></div>` +
      (summary ? `<div class="qy-help cd-sum">${summary}</div>` : "") + rows;
  }


  /* ---------- 6b. Array Cards ("Memory Boxes") Renderer ---------- */
  function _ptrRoleClass(name) {
    const low = String(name || "").toLowerCase();
    if (low === "mid" || low === "pivot" || low === "pos" || low === "idx") return "p-mid";
    if (low === "low" || low === "lo" || low === "left" || low === "l" || low === "start" || low === "i" || low === "front") return "p-lo";
    if (low === "high" || low === "hi" || low === "right" || low === "r" || low === "end" || low === "j" || low === "rear") return "p-hi";
    return "p-aux";
  }

  function _activeWindow(ptrs, len) {
    if (!ptrs || !len) return null;
    const byLow = {};
    Object.keys(ptrs).forEach(k => { byLow[k.toLowerCase()] = ptrs[k]; });
    const pairs = [["low", "high"], ["lo", "hi"], ["left", "right"], ["l", "r"], ["start", "end"]];
    for (let i = 0; i < pairs.length; i++) {
      const a = byLow[pairs[i][0]], b = byLow[pairs[i][1]];
      if (typeof a === "number" && typeof b === "number" && a >= 0 && b < len) {
        return { lo: a, hi: b, aName: pairs[i][0], bName: pairs[i][1] };
      }
    }
    return null;
  }

  function _cardValText(v) {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "boolean") return v ? "T" : "F";
    if (typeof v === "string") return v.length > 8 ? v.slice(0, 7) + "…" : v;
    return String(v);
  }

  function arrayCardsHtml(opts) {
    if (!opts || !Array.isArray(opts.arr) || !opts.arr.length) return "";
    const arr = opts.arr;
    const name = opts.arrName || "A";
    const hi = Array.isArray(opts.hi) ? opts.hi : [];
    const chg = Array.isArray(opts.chg) ? opts.chg : [];
    const found = Array.isArray(opts.found) ? opts.found : [];
    const kind = opts.kind || "";
    const ptrs = opts.ptrs || {};
    const vars = opts.vars || {};
    const win = _activeWindow(ptrs, arr.length);

    let statePill = "";
    if (found.length) statePill = `<span class="ac-pill is-found">✓ MATCH</span>`;
    else if (kind === "swap") statePill = `<span class="ac-pill is-chg">⇄ SWAP</span>`;
    else if (chg.length) statePill = `<span class="ac-pill is-chg">✎ WRITE</span>`;
    else if (hi.length) statePill = `<span class="ac-pill is-cmp">⚖ COMPARE</span>`;

    const winPill = win
      ? `<span class="ac-win">window [${win.lo} … ${win.hi}]</span>`
      : "";

    const ptrKeys = new Set(Object.keys(ptrs));
    const slots = arr.map((val, idx) => {
      const isFound = found.includes(idx);
      const isChg = chg.includes(idx);
      const isCmp = hi.includes(idx);
      const isDim = !!(win && (idx < win.lo || idx > win.hi) && !isFound && !isChg && !isCmp);

      let cls = "ac-box";
      let glyph = "";
      if (isFound) { cls += " is-found"; glyph = "✓"; }
      else if (isChg) { cls += " is-chg" + (kind === "swap" ? " is-swap" : ""); glyph = kind === "swap" ? "⇄" : "✎"; }
      else if (isCmp) { cls += " is-cmp"; glyph = "⚖"; }
      else if (isDim) { cls += " is-dim"; }

      const myPtrs = Object.keys(ptrs).filter(p => ptrs[p] === idx);
      const ptrHtml = myPtrs.map(p => `<span class="ac-ptr ${_ptrRoleClass(p)}">${_esc(p)}</span>`).join("");

      return `<div class="ac-slot${isDim ? " is-dim" : ""}">` +
        `<div class="ac-ptrs">${ptrHtml}</div>` +
        `<div class="${cls}" title="${_esc(name)}[${idx}] = ${_esc(_fmtVal(val))}">` +
          `${glyph ? `<i class="ac-g" aria-hidden="true">${glyph}</i>` : ""}` +
          `<span class="ac-val">${_esc(_cardValText(val))}</span>` +
        `</div>` +
        `<span class="ac-idx">${idx}</span>` +
      `</div>`;
    }).join("");

    let scalarHtml = "";
    if (opts.showScalars !== false) {
      const scKeys = Object.keys(vars).filter(k =>
        k !== name && !ptrKeys.has(k) && !Array.isArray(vars[k]) && (vars[k] === null || typeof vars[k] !== "object")
      );
      if (scKeys.length) {
        scalarHtml = `<div class="ac-scalars">${scKeys.slice(0, 6).map(k =>
          `<span class="ac-schip"><b>${_esc(k)}</b> = ${_esc(_fmtVal(vars[k]))}</span>`
        ).join("")}</div>`;
      }
    }

    const noteHtml = opts.note
      ? `<div class="ac-note">${_esc(opts.note)}</div>`
      : "";

    return `<div class="ac-panel${opts.compact ? " is-compact" : ""}">` +
      `<div class="ac-hd">` +
        `<span class="ac-lbl">ARRAY <b>${_esc(name)}</b><em>${arr.length} items</em></span>` +
        `<div class="ac-hright">${winPill}${statePill}</div>` +
      `</div>` +
      `<div class="ac-strip" role="list" aria-label="Array ${_esc(name)} memory cards">${slots}</div>` +
      scalarHtml +
      noteHtml +
    `</div>`;
  }

  /* ---------- 7. Question Type `pseudo` UI, Runner & Grading ---------- */
  const PS_KEYS = ["←", "≠", "≤", "≥", "DIV", "MOD", "AND", "OR", "IF … THEN", "ELSE", "END IF", "WHILE … DO", "END WHILE", "FOR … TO", "END FOR", "SWAP", "RETURN", "PRINT"];

  function pseudoInsertKey(label) {
    const el = document.getElementById("pse");
    if (!el) return;
    const map = {
      "←": " ← ", "≠": " ≠ ", "≤": " ≤ ", "≥": " ≥ ", "DIV": " DIV ", "MOD": " MOD ",
      "AND": " AND ", "OR": " OR ",
      "IF … THEN": "IF  THEN\n  \nEND IF",
      "ELSE": "\nELSE\n  ",
      "END IF": "\nEND IF",
      "WHILE … DO": "WHILE  DO\n  \nEND WHILE",
      "END WHILE": "\nEND WHILE",
      "FOR … TO": "FOR i ← 0 TO n - 1 DO\n  \nEND FOR",
      "END FOR": "\nEND FOR",
      "SWAP": "SWAP a, b",
      "RETURN": "RETURN ",
      "PRINT": "PRINT "
    };
    const ins = map[label] != null ? map[label] : label;
    const s = el.selectionStart == null ? el.value.length : el.selectionStart;
    const e = el.selectionEnd == null ? s : el.selectionEnd;
    el.value = el.value.slice(0, s) + ins + el.value.slice(e);
    const caret = s + ins.length;
    el.focus();
    try { el.setSelectionRange(caret, caret); } catch (_) {}
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function _psEvalCache(q, code) {
    const key = (q.id || "") + "|" + (q.fn || "") + "|" + code;
    if (q._psCache && q._psCache.key === key) return q._psCache.res;
    const res = pseudoTest(code, q.tests || [], q.fn || null);
    q._psCache = { key, res };
    return res;
  }

  function pseudoUI(q, a, ch, R) {
    const code = typeof a === "string" ? a : (q.starter || "");
    const res = R.ui.psRes || (ch ? _psEvalCache(q, code) : null);
    const watching = !!(R.ui.psWatch && res && res.trace && res.trace.steps && res.trace.steps.length);
    const stepIdx = watching ? Math.max(0, Math.min(res.trace.steps.length - 1, R.ui.psStep || 0)) : 0;

    const exs = (q.tests || []).slice(0, 3).map(t =>
      `<div class="exx"><code>${_esc(t.label || (q.fn ? `${q.fn}(${(t.args || []).map(_fmtVal).join(", ")})` : "Input: " + (t.input || []).join(", ")))}</code> → <code>${_esc(t.expectedOutput != null ? t.expectedOutput.join(" / ") : _fmtVal(t.expected))}</code></div>`
    ).join("");

    const keypad = ch ? "" : `<div class="sqk">${PS_KEYS.map(k => `<button type="button" class="sqc" data-a="ps:key:${_esc(k)}">${_esc(k)}</button>`).join("")}</div>`;

    const resHtml = res
      ? `<div class="exr ${res.allPass ? "ok" : "bad"}">${res.err ? _esc(res.err) : `${res.passed} of ${res.total} test${res.total === 1 ? "" : "s"} passed`}</div>` +
        `<div class="exl">${res.results.map(r => `<div class="ext ${r.pass ? "ok" : "bad"}"><i>${r.pass ? "✓" : "✗"}</i><div><code>${_esc(r.label)}</code>${r.pass ? ` → <code>${_esc(r.got)}</code>` : `<small>Expected ${_esc(r.expected)}, got ${_esc(r.got)}</small>`}</div></div>`).join("")}</div>`
      : "";

    let traceHtml = "";
    if (watching) {
      const tr = res.trace;
      const st = tr.steps[stepIdx];
      const vKeys = Object.keys(st.vars || {});
      const vRow = vKeys.length
        ? vKeys.map(k => `<span class="ps-vchip"><b>${_esc(k)}</b> = ${_esc(_fmtVal(st.vars[k]))}</span>`).join("")
        : `<span class="ps-vmute">No variables yet</span>`;
      const bars = st.arr && st.arr.length
        ? arrayCardsHtml({
            arr: st.arr,
            arrName: st.arrName || "A",
            hi: st.hi,
            chg: st.chg,
            found: st.found,
            kind: st.kind,
            ptrs: st.ptrs,
            vars: st.vars,
            showScalars: false,
            compact: true
          })
        : "";
      traceHtml = `<div class="card ps-trace">` +
        `<div class="ps-thd"><span class="chip b">TRACE · STEP ${stepIdx + 1}/${tr.steps.length} · LINE ${st.l}</span>` +
          `<div class="ps-tbtns"><button type="button" class="ps-tb" data-a="ps:prev">◀</button><button type="button" class="ps-tb" data-a="ps:next">▶</button><button type="button" class="ps-tb" data-a="ps:watch">HIDE</button></div>` +
        `</div>` +
        `<div class="ps-tnote">${_esc(st.note)}</div>` +
        bars +
        `<div class="ps-vrow">${vRow}</div>` +
      `</div>`;
    }

    return `${exs ? `<div class="exs">${exs}</div>` : ""}` +
      `<div class="codebox exb"><div class="chd">PSEUDOCODE${q.fn ? " · FUNCTION " + _esc(q.fn) : ""}</div><div class="exz"><pre class="exh" id="psh" aria-hidden="true">${pseudoHighlight(code)}\n</pre><textarea class="exe" id="pse" spellcheck="false" autocomplete="off" autocapitalize="off" ${ch ? "readonly" : ""}>${_esc(code)}</textarea></div></div>` +
      keypad +
      `<div class="ps-act-row">` +
        `<button type="button" class="btn w sqr" data-a="ps:run">▶ RUN TESTS</button>` +
        `${res && res.trace && res.trace.steps && res.trace.steps.length ? `<button type="button" class="btn w ps-wbtn" data-a="ps:watch">${watching ? "HIDE TRACE" : "◉ WATCH TRACE"}</button>` : ""}` +
      `</div>` +
      traceHtml + resHtml;
  }

  function pseudoAction(v) {
    const R = global.S && global.S.run;
    if (!R || global.S.scr !== "q") return false;
    const q = typeof global.curQ === "function" ? global.curQ() : null;
    if (!q || q.type !== "pseudo") return false;

    if (v.startsWith("key:")) {
      pseudoInsertKey(v.slice(4));
      return true;
    }
    if (v === "run") {
      const code = typeof R.ans[R.i] === "string" ? R.ans[R.i] : "";
      R.ui.psRes = _psEvalCache(q, code);
      R.ui.psStep = 0;
      if (typeof global.save === "function") global.save();
      if (typeof global.renderQ === "function") global.renderQ();
      return true;
    }
    if (v === "watch") {
      const code = typeof R.ans[R.i] === "string" ? R.ans[R.i] : "";
      if (!R.ui.psRes) R.ui.psRes = _psEvalCache(q, code);
      R.ui.psWatch = !R.ui.psWatch;
      if (R.ui.psStep == null) R.ui.psStep = 0;
      if (typeof global.save === "function") global.save();
      if (typeof global.renderQ === "function") global.renderQ();
      return true;
    }
    if (v === "prev" || v === "next") {
      const tr = R.ui.psRes && R.ui.psRes.trace;
      if (!tr || !tr.steps.length) return true;
      const cur = R.ui.psStep || 0;
      R.ui.psStep = Math.max(0, Math.min(tr.steps.length - 1, cur + (v === "next" ? 1 : -1)));
      if (typeof global.save === "function") global.save();
      if (typeof global.renderQ === "function") global.renderQ();
      return true;
    }
    return false;
  }

  /* Keep syntax overlay synced live while typing in #pse */
  document.addEventListener("input", e => {
    const t = e.target;
    if (!t || t.id !== "pse") return;
    const h = document.getElementById("psh");
    if (h) h.innerHTML = pseudoHighlight(t.value) + "\n";
  });

  /* ---------- 8. Non-Destructive Integration Hooks into Gradis ---------- */
  function _installHooks() {
    if (typeof global.codePanel === "function" && !global.codePanel._psHook) {
      const origCP = global.codePanel;
      const wrappedCP = function (code, opts) {
        if (opts && isPseudoLang(opts.lang)) {
          const lines = String(code || "").split("\n");
          const rows = lines.map((ln, idx) =>
            `<div class="cl"><i class="ln">${idx + 1}</i><span class="cc">${pseudoHighlight(ln)}</span></div>`
          ).join("");
          return `<div class="codebox"><div class="chd">PSEUDOCODE</div><div class="csc"><div class="cp">${rows}</div></div></div>`;
        }
        return origCP.apply(this, arguments);
      };
      wrappedCP._psHook = true;
      global.codePanel = wrappedCP;
    }

    if (typeof global.qcheck === "function" && !global.qcheck._psHook) {
      const orig = global.qcheck;
      const wrapped = function (q) {
        if (q && q.type === "pseudo") {
          if (!Array.isArray(q.tests) || !q.tests.length) return "pseudo question needs at least one test";
          return null;
        }
        return orig.apply(this, arguments);
      };
      wrapped._psHook = true;
      global.qcheck = wrapped;
    }

    if (typeof global.answered === "function" && !global.answered._psHook) {
      const orig = global.answered;
      const wrapped = function (q, a) {
        if (q && q.type === "pseudo") return typeof a === "string" && a.trim().length > 0;
        return orig.apply(this, arguments);
      };
      wrapped._psHook = true;
      global.answered = wrapped;
    }

    if (typeof global.mark === "function" && !global.mark._psHook) {
      const orig = global.mark;
      const wrapped = function (q, a) {
        if (q && q.type === "pseudo") {
          const max = Number(q.marks) || 1;
          const res = _psEvalCache(q, typeof a === "string" ? a : "");
          if (!res.total) return { got: 0, max };
          const got = res.allPass ? max : (q.scoring === "partial" ? Math.round((res.passed / res.total) * max * 10) / 10 : 0);
          return { got, max };
        }
        return orig.apply(this, arguments);
      };
      wrapped._psHook = true;
      global.mark = wrapped;
    }

    if (typeof global.showA === "function" && !global.showA._psHook) {
      const orig = global.showA;
      const wrapped = function (q, a) {
        if (q && q.type === "pseudo") {
          const res = _psEvalCache(q, typeof a === "string" ? a : "");
          return res.err ? `Error: ${res.err}` : `${res.passed}/${res.total} tests passed`;
        }
        return orig.apply(this, arguments);
      };
      wrapped._psHook = true;
      global.showA = wrapped;
    }

    if (typeof global.showC === "function" && !global.showC._psHook) {
      const orig = global.showC;
      const wrapped = function (q) {
        if (q && q.type === "pseudo") {
          return q.solution ? "```pseudo\n" + q.solution + "\n```" : "Pass all test cases";
        }
        return orig.apply(this, arguments);
      };
      wrapped._psHook = true;
      global.showC = wrapped;
    }
  }

  _installHooks();
  document.addEventListener("DOMContentLoaded", _installHooks);
  window.addEventListener("load", _installHooks);

  global.Pseudo = {
    highlight: pseudoHighlight,
    lex: pseudoLex,
    parse: pseudoParse,
    run: pseudoRun,
    test: pseudoTest,
    traceTable: pseudoTraceTable,
    explainLine: pseudoExplainLine,
    fmtVal: _fmtVal,
    arrayCardsHtml,
    isPseudoLang
  };
  global.pseudoHighlight = pseudoHighlight;
  global.pseudoUI = pseudoUI;
  global.pseudoAction = pseudoAction;
})(window);
