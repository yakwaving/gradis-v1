/* Shared Brilliant-style inline SVG icons for all labs (v2.6.14) */
const LSVG = {
  play:    `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2L12.8 8l-8.3 4.8V3.2z"/></svg>`,
  pause:   `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.8" y="3" width="3" height="10" rx="1"/><rect x="9.2" y="3" width="3" height="10" rx="1"/></svg>`,
  eye:     `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 8c1.7-3 4-4.5 6.2-4.5S12.5 5 14.2 8c-1.7 3-4 4.5-6.2 4.5S3.5 11 1.8 8z"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/></svg>`,
  edit:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.2 2.6a1.5 1.5 0 0 1 2.2 2.2L5.6 12.6l-3 .8.8-3 7.8-7.8z"/></svg>`,
  check:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>`,
  x:       `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`,
  prev:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`,
  next:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`,
  reset:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2L3 6.5"/><path d="M3 3.2v3.3h3.3"/></svg>`,
  bolt:    `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.2 1.8L3.6 9h4l-.8 5.2L12.4 7h-4l.8-5.2z"/></svg>`,
  back:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 3.5L6 8l4.5 4.5"/></svg>`,
  swap:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5h10M10.2 3L13 5.5 10.2 8"/><path d="M13 10.5H3M5.8 8L3 10.5 5.8 13"/></svg>`,
  shuffle: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3h2.5v2.5M2.5 12.5l10.5-9.5M11 13h2.5v-2.5M2.5 3.5l3.5 3.2M9.8 9.8l3.2 3.2"/></svg>`,
  table:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.8" width="12" height="10.4" rx="1.8"/><path d="M2 6.3h12M6.2 6.3v6.9"/></svg>`,
  schema:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.8" y="2.5" width="4.5" height="4.2" rx="1"/><rect x="9.7" y="9.3" width="4.5" height="4.2" rx="1"/><path d="M6.3 4.6h2.2a1.2 1.2 0 0 1 1.2 1.2v5.6"/></svg>`,
  code:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`
};



/* ==========================================================================
   v2.6.16 - Brilliant-Style Visual Code Block Renderer (lkCodeBlocksHtml)
   Renders Pseudocode, JavaScript, C, and SQL into numbered Brilliant-style
   block pills with vertical nesting rails, semantic SVG icons, condition
   chips, and active-step yellow glow — matching the Delivery Algorithm UI.
   ========================================================================== */
const _LBLK_SVG = {
  loop:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 6.5A4.7 4.7 0 0 0 4 4.8L2.5 6.3"/><path d="M2.5 3.3v3h3"/><path d="M3.5 9.5a4.7 4.7 0 0 0 8.5 1.7l1.5-1.5"/><path d="M13.5 12.7v-3h-3"/></svg>`,
  branch: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4" cy="4" r="1.5"/><circle cx="12" cy="4" r="1.5"/><circle cx="8" cy="12.2" r="1.5"/><path d="M4 5.5v1.6c0 1.3 1 2.2 2.3 2.5L8 10.7M12 5.5v1.6c0 1.3-1 2.2-2.3 2.5L8 10.7"/></svg>`,
  fn:     `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 3.2C4.2 3.2 3.8 4 3.8 5v1.6c0 .8-.5 1.4-1.3 1.4.8 0 1.3.6 1.3 1.4V11c0 1 .4 1.8 1.7 1.8"/><path d="M10.5 3.2c1.3 0 1.7.8 1.7 1.8v1.6c0 .8.5 1.4 1.3 1.4-.8 0-1.3.6-1.3 1.4V11c0 1-.4 1.8-1.7 1.8"/></svg>`,
  assign: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h9.5M8.8 4.4L12.6 8l-3.8 3.6"/></svg>`,
  ret:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.2v3.6a2 2 0 0 1-2 2H4"/><path d="M6.8 7L3.8 9.8l3 2.8"/></svg>`,
  out:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="2"/><path d="M4.8 6.4L7 8.1 4.8 9.8M8.2 9.8h2.8"/></svg>`,
  swap:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5h10M10.2 3L13 5.5 10.2 8"/><path d="M13 10.5H3M5.8 8L3 10.5 5.8 13"/></svg>`,
  ptr:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4" cy="8" r="2"/><path d="M6 8h7M10.2 5.2L13 8l-2.8 2.8"/></svg>`,
  deref:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5"/><circle cx="8" cy="8" r="1.8" fill="currentColor" stroke="none"/></svg>`,
  mem:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="3.5" width="11.6" height="9" rx="2"/><path d="M6 3.5v9M10 3.5v9"/></svg>`,
  call:   `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.6L12.4 8 5 12.4V3.6z"/></svg>`,
  sql:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><ellipse cx="8" cy="4.2" rx="5.2" ry="1.8"/><path d="M2.8 4.2v4c0 1 2.3 1.8 5.2 1.8s5.2-.8 5.2-1.8v-4"/><path d="M2.8 8.2v3.6c0 1 2.3 1.8 5.2 1.8s5.2-.8 5.2-1.8V8.2"/></svg>`
};

function _lkEsc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function _lkClassifyLine(raw, lang, hlFn) {
  const tr = String(raw || "").trim();
  const hl = txt => (typeof hlFn === "function" ? hlFn(txt) : _lkEsc(txt));

  if (!tr) return { kind: "blank" };
  if (/^(\/\/|#|\/\*|--)/.test(tr)) {
    return { kind: "comment", text: tr.replace(/^(\/\/|#|--)\s*/, "") };
  }

  let m;

  /* ---------- SQL ---------- */
  if (lang === "sql") {
    if ((m = /^(SELECT\s+DISTINCT|SELECT|FROM|LEFT\s+JOIN|RIGHT\s+JOIN|INNER\s+JOIN|CROSS\s+JOIN|JOIN|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|INSERT\s+INTO|VALUES|UPDATE|SET|DELETE\s+FROM|CREATE\s+TABLE|DROP\s+TABLE)\b\s*(.*)$/i.exec(tr))) {
      const kw = m[1].toUpperCase().replace(/\s+/g, " ");
      const rest = m[2].replace(/;\s*$/, "").trim();
      const tone = /^(WHERE|HAVING|DELETE)/.test(kw) ? "warn" : /^(SELECT|INSERT|UPDATE|CREATE)/.test(kw) ? "ctrl" : "act";
      return { kind: tone === "ctrl" ? "ctrl" : "act", sub: tone, ico: _LBLK_SVG.sql, kw, argHtml: rest ? `<span class="bblk-arg">${_lkEsc(rest)}</span>` : "" };
    }
    return { kind: "act", ico: _LBLK_SVG.sql, kw: "", argHtml: `<span class="bblk-arg">${_lkEsc(tr)}</span>` };
  }

  /* ---------- PSEUDOCODE ---------- */
  if (lang === "pseudo") {
    if ((m = /^END\s+(IF|WHILE|FOR|FUNCTION|PROCEDURE|ALGORITHM)\b/i.exec(tr)) || /^(ENDIF|ENDWHILE|ENDFOR|ENDFUNCTION|ENDPROCEDURE|ENDALGORITHM|END)\b/i.exec(tr)) {
      return { kind: "end", label: tr.toLowerCase() };
    }
    if ((m = /^(FUNCTION|PROCEDURE|ALGORITHM)\s+([A-Za-z_]\w*)\s*(\([^)]*\))?:?$/i.exec(tr))) {
      return { kind: "fn", ico: _LBLK_SVG.fn, kw: m[1].toLowerCase(), chip: `${m[2]}${m[3] || "()"}` };
    }
    if ((m = /^WHILE\s+(.+?)(?:\s+DO)?\s*:?$/i.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "while", chip: m[1].trim() };
    }
    if ((m = /^FOR\s+EACH\s+(.+?)(?:\s+DO)?\s*:?$/i.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "for each", chip: m[1].trim() };
    }
    if ((m = /^FOR\s+(.+?)(?:\s+DO)?\s*:?$/i.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "for", chip: m[1].trim() };
    }
    if (/^REPEAT\b/i.test(tr)) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "repeat", chip: "" };
    }
    if ((m = /^UNTIL\s+(.+)$/i.exec(tr))) {
      return { kind: "until", ico: _LBLK_SVG.loop, kw: "until", chip: m[1].trim() };
    }
    if ((m = /^(ELSE\s+IF|ELIF|ELSEIF)\s+(.+?)(?:\s+THEN)?\s*:?$/i.exec(tr))) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "else if", chip: m[2].trim() };
    }
    if ((m = /^IF\s+(.+?)(?:\s+THEN)?\s*:?$/i.exec(tr))) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "if", chip: m[1].trim() };
    }
    if (/^ELSE\s*:?$/i.test(tr)) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "else", chip: "" };
    }
    if ((m = /^SWAP\s+(.+)$/i.exec(tr))) {
      return { kind: "act", sub: "swap", ico: _LBLK_SVG.swap, kw: "swap", argHtml: `<span class="bblk-arg">${hl(m[1])}</span>` };
    }
    if ((m = /^RETURN\b\s*(.*)$/i.exec(tr))) {
      return { kind: "act", sub: "ret", ico: _LBLK_SVG.ret, kw: "return", argHtml: m[1] ? `<span class="bblk-arg">${hl(m[1])}</span>` : "" };
    }
    if ((m = /^(PRINT|OUTPUT|DISPLAY)\s+(.+)$/i.exec(tr))) {
      return { kind: "act", sub: "out", ico: _LBLK_SVG.out, kw: m[1].toLowerCase(), argHtml: `<span class="bblk-arg">${hl(m[2])}</span>` };
    }
    if ((m = /^([A-Za-z_][\w\[\]\s]*?)\s*(←|<-)\s*(.+)$/.exec(tr))) {
      return { kind: "act", ico: _LBLK_SVG.assign, kw: m[1].trim(), op: "←", argHtml: `<span class="bblk-arg">${hl(m[3].trim())}</span>` };
    }
    return { kind: "act", ico: _LBLK_SVG.call, kw: "", argHtml: `<span class="bblk-arg">${hl(tr)}</span>` };
  }

  /* ---------- JAVASCRIPT ---------- */
  if (lang === "js") {
    if (/^\}\s*else\s+if\s*\((.+)\)\s*\{?$/.test(tr)) {
      m = /^\}\s*else\s+if\s*\((.+)\)\s*\{?$/.exec(tr);
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "else if", chip: m[1].trim() };
    }
    if (/^\}\s*else\s*\{?$/.test(tr) || /^else\s*\{?$/.test(tr)) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "else", chip: "" };
    }
    if (/^\}\s*\)?;?$/.test(tr)) {
      return { kind: "end", label: tr };
    }
    if ((m = /^function\s+([A-Za-z_$][\w$]*)\s*(\([^)]*\))\s*\{?$/.exec(tr))) {
      return { kind: "fn", ico: _LBLK_SVG.fn, kw: "function", chip: `${m[1]}${m[2]}` };
    }
    if ((m = /^for\s*\((.+)\)\s*\{?$/.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "for", chip: m[1].trim() };
    }
    if ((m = /^while\s*\((.+)\)\s*\{?$/.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "while", chip: m[1].trim() };
    }
    if ((m = /^if\s*\((.+)\)\s*\{?$/.exec(tr))) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "if", chip: m[1].trim() };
    }
    if ((m = /^console\.log\((.*)\);?$/.exec(tr))) {
      return { kind: "act", sub: "out", ico: _LBLK_SVG.out, kw: "print", argHtml: `<span class="bblk-arg">${hl(m[1])}</span>` };
    }
    if ((m = /^return\b\s*(.*?);?$/.exec(tr))) {
      return { kind: "act", sub: "ret", ico: _LBLK_SVG.ret, kw: "return", argHtml: m[1] ? `<span class="bblk-arg">${hl(m[1])}</span>` : "" };
    }
    if ((m = /^(\[[^\]]+\])\s*=\s*(\[[^\]]+\]);?$/.exec(tr))) {
      return { kind: "act", sub: "swap", ico: _LBLK_SVG.swap, kw: "swap", argHtml: `<span class="bblk-arg">${hl(m[1])} ⇄ ${hl(m[2])}</span>` };
    }
    if ((m = /^(let|const|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(.+?);?$/.exec(tr))) {
      return { kind: "act", ico: _LBLK_SVG.assign, tag: m[1], kw: m[2], op: "=", argHtml: `<span class="bblk-arg">${hl(m[3])}</span>` };
    }
    if ((m = /^(let|const|var)\s+([A-Za-z_$][\w$]*);?$/.exec(tr))) {
      return { kind: "act", ico: _LBLK_SVG.assign, tag: m[1], kw: m[2], argHtml: "" };
    }
    if ((m = /^([A-Za-z_$][\w$.\[\]\s]*?)\s*([+\-*\/]?=)\s*(.+?);?$/.exec(tr)) && !/^[=]/.test(m[3])) {
      return { kind: "act", ico: _LBLK_SVG.assign, kw: m[1].trim(), op: m[2], argHtml: `<span class="bblk-arg">${hl(m[3])}</span>` };
    }
    if ((m = /^(\S+)\.addEventListener\(\s*["'](\w+)["']/.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.fn, kw: "on " + m[2], chip: m[1] };
    }
    return { kind: "act", ico: _LBLK_SVG.call, kw: "", argHtml: `<span class="bblk-arg">${hl(tr.replace(/;$/, ""))}</span>` };
  }

  /* ---------- C LANGUAGE ---------- */
  if (lang === "c") {
    if (/^\}\s*else\s+if\s*\((.+)\)\s*\{?$/.test(tr)) {
      m = /^\}\s*else\s+if\s*\((.+)\)\s*\{?$/.exec(tr);
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "else if", chip: m[1].trim() };
    }
    if (/^\}\s*else\s*\{?$/.test(tr) || /^else\s*\{?$/.test(tr)) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "else", chip: "" };
    }
    if (/^\};?$/.test(tr)) {
      return { kind: "end", label: "}" };
    }
    if ((m = /^(void|int|char|float|double|long)\s+(\*{0,2}[A-Za-z_]\w*)\s*(\([^)]*\))\s*\{?$/.exec(tr))) {
      return { kind: "fn", ico: _LBLK_SVG.fn, kw: m[1], chip: `${m[2]}${m[3]}` };
    }
    if ((m = /^for\s*\((.+)\)\s*\{?$/.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "for", chip: m[1].trim() };
    }
    if ((m = /^while\s*\((.+)\)\s*\{?$/.exec(tr))) {
      return { kind: "ctrl", ico: _LBLK_SVG.loop, kw: "while", chip: m[1].trim() };
    }
    if ((m = /^if\s*\((.+)\)\s*\{?$/.exec(tr))) {
      return { kind: "branch", ico: _LBLK_SVG.branch, kw: "if", chip: m[1].trim() };
    }
    if ((m = /^free\s*\((.+)\)\s*;?$/.exec(tr))) {
      return { kind: "act", sub: "warn", ico: _LBLK_SVG.mem, kw: "free", argHtml: `<span class="bblk-arg">${hl(m[1].trim())}</span>` };
    }
    if ((m = /^printf\s*\((.*)\)\s*;?$/.exec(tr))) {
      return { kind: "act", sub: "out", ico: _LBLK_SVG.out, kw: "printf", argHtml: `<span class="bblk-arg">${hl(m[1].trim())}</span>` };
    }
    if ((m = /^return\b\s*(.*?)\s*;?$/.exec(tr))) {
      return { kind: "act", sub: "ret", ico: _LBLK_SVG.ret, kw: "return", argHtml: m[1] ? `<span class="bblk-arg">${hl(m[1])}</span>` : "" };
    }
    /* Pointer declaration: int *p = &x; or int *p = (int*)malloc(...) */
    if ((m = /^(int|char|float|double|long|void)\s+(\*+)\s*([A-Za-z_]\w*)\s*=\s*(.+?)\s*;?$/.exec(tr))) {
      const isMalloc = /\b(?:malloc|calloc)\b/.test(m[4]);
      return { kind: "act", sub: isMalloc ? "mem" : "ptr", ico: isMalloc ? _LBLK_SVG.mem : _LBLK_SVG.ptr, tag: `${m[1]} ${m[2]}`, kw: m[3], op: "=", argHtml: `<span class="bblk-arg">${hl(m[4])}</span>` };
    }
    /* Dereference write: *ptr = 100; or *(p + 1) = 99; or **pp = 88; */
    if ((m = /^(\*+\s*(?:\([^)]+\)|[A-Za-z_]\w*))\s*([+\-*\/]?=)\s*(.+?)\s*;?$/.exec(tr))) {
      return { kind: "act", sub: "deref", ico: _LBLK_SVG.deref, kw: m[1].replace(/\s+/g, " "), op: m[2], argHtml: `<span class="bblk-arg">${hl(m[3])}</span>` };
    }
    /* Variable / array declaration: int score = 10; or int arr[4] = {...}; */
    if ((m = /^(int|char|float|double|long)\s+([A-Za-z_]\w*(?:\[[^\]]*\])?)\s*=\s*(.+?)\s*;?$/.exec(tr))) {
      return { kind: "act", ico: _LBLK_SVG.assign, tag: m[1], kw: m[2], op: "=", argHtml: `<span class="bblk-arg">${hl(m[3])}</span>` };
    }
    /* Regular assignment */
    if ((m = /^([A-Za-z_][\w\[\]\s]*?)\s*([+\-*\/]?=)\s*(.+?)\s*;?$/.exec(tr))) {
      return { kind: "act", ico: _LBLK_SVG.assign, kw: m[1].trim(), op: m[2], argHtml: `<span class="bblk-arg">${hl(m[3])}</span>` };
    }
    return { kind: "act", ico: _LBLK_SVG.call, kw: "", argHtml: `<span class="bblk-arg">${hl(tr.replace(/;$/, ""))}</span>` };
  }

  return { kind: "act", ico: _LBLK_SVG.assign, kw: "", argHtml: `<span class="bblk-arg">${hl(tr)}</span>` };
}

/* Render code string into Brilliant-style Visual Code Block lines with vertical nesting rails */
function lkCodeBlocksHtml(code, opts) {
  opts = opts || {};
  const lang = opts.lang || "pseudo";
  const curLine = Number(opts.curLine) || 0;
  const selLine = Number(opts.selLine) || 0;
  const clickAttr = opts.clickAttr || "";
  const hlFn = opts.hl || null;
  const noteFn = typeof opts.noteFn === "function" ? opts.noteFn : null;
  const lines = String(code || "").split("\n");

  const rows = [];
  let depth = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const n = i + 1;
    const info = _lkClassifyLine(raw, lang, hlFn);

    /* Compute nesting depth from leading spaces (2 spaces per level) with brace/keyword fallback */
    const leadMatch = /^([ \t]*)/.exec(raw);
    const spaces = leadMatch ? leadMatch[1].replace(/\t/g, "  ").length : 0;
    const indentDepth = Math.min(5, Math.floor(spaces / 2));

    let rowDepth = indentDepth;
    if (info.kind === "end" || info.kind === "until") {
      depth = Math.max(0, depth - 1);
      rowDepth = Math.min(indentDepth, depth);
    } else if (info.kind === "branch" && /^(else|else if)/.test(info.kw)) {
      rowDepth = indentDepth;
    } else if (indentDepth > 0) {
      rowDepth = indentDepth;
      depth = indentDepth;
    }

    const isCur = n === curLine;
    const isSel = n === selLine && !isCur;
    const attrStr = clickAttr ? ` ${clickAttr} data-l="${n}"` : "";

    let guidesHtml = "";
    for (let g = 0; g < rowDepth; g++) {
      guidesHtml += `<span class="bblk-guide" aria-hidden="true"></span>`;
    }

    if (info.kind === "blank") {
      rows.push(`<div class="cd-ln blk-line is-blank"><span class="blk-lno">${n}</span><span class="bblk-spacer"></span></div>`);
      continue;
    }

    if (info.kind === "comment") {
      rows.push(
        `<div class="cd-ln blk-line is-cmt${isCur ? " on" : ""}${isSel ? " sel" : ""}"${attrStr}>` +
          `<span class="blk-lno">${n}</span>${guidesHtml}` +
          `<span class="bblk-cmt">// ${_lkEsc(info.text)}</span>` +
        `</div>`
      );
      continue;
    }

    let pillHtml = "";
    if (info.kind === "end") {
      pillHtml = `<div class="blk-pill bblk-end${isCur ? " is-cur" : ""}${isSel ? " is-sel" : ""}">${_lkEsc(info.label)}</div>`;
    } else if (info.kind === "ctrl" || info.kind === "branch" || info.kind === "fn" || info.kind === "until") {
      const pCls = info.kind === "fn"
        ? "blk-pill ctrl is-fn"
        : info.kind === "branch"
          ? "blk-pill ctrl is-br"
          : info.kind === "until"
            ? "blk-pill ctrl is-until-ft"
            : "blk-pill ctrl";
      const chipHtml = info.chip ? `<span class="blk-cond">${hlFn ? hlFn(info.chip) : _lkEsc(info.chip)}</span>` : "";
      pillHtml = `<div class="${pCls}${isCur ? " is-cur" : ""}${isSel ? " is-sel" : ""}">` +
        `<span class="blk-ico ctrl">${info.ico}</span>` +
        `<span class="blk-ckw">${_lkEsc(info.kw)}</span>` +
        chipHtml +
      `</div>`;
      if (info.kind !== "until") depth = rowDepth + 1;
    } else {
      const subCls = info.sub ? " is-" + info.sub : "";
      const tagHtml = info.tag ? `<span class="bblk-tag">${_lkEsc(info.tag)}</span>` : "";
      const verbHtml = info.kw ? `<span class="blk-verb">${_lkEsc(info.kw)}</span>` : "";
      const opHtml = info.op ? `<span class="bblk-op">${_lkEsc(info.op)}</span>` : "";
      pillHtml = `<div class="blk-pill is-act${subCls}${isCur ? " is-cur" : ""}${isSel ? " is-sel" : ""}">` +
        `<span class="blk-ico is-act">${info.ico}</span>` +
        tagHtml + verbHtml + opHtml + (info.argHtml || "") +
      `</div>`;
    }

    rows.push(
      `<div class="cd-ln blk-line${isCur ? " on" : ""}${isSel ? " sel" : ""}"${attrStr}>` +
        `<span class="blk-lno">${n}</span>${guidesHtml}${pillHtml}` +
      `</div>`
    );

    if (isCur && noteFn) {
      const noteHtml = noteFn(n);
      if (noteHtml) {
        rows.push(`<div class="bblk-note-row" style="--d:${rowDepth}">${noteHtml}</div>`);
      }
    }
  }

  return `<div class="blk-canvas lcp-blocks csc">${rows.join("")}</div>`;
}

/* Auto-convert all lab accordion icons into crisp Brilliant inline SVGs (v2.6.15) */
const _LSEC_SVG = {
  watch:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/></svg>`,
  stack:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5.2L8 2.5l5.5 2.7L8 8 2.5 5.2zM2.5 8.4L8 11.1l5.5-2.7M2.5 11.3L8 14l5.5-2.7"/></svg>`,
  grid:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="2.6" width="11.6" height="10.8" rx="1.8"/><path d="M2.2 6.2h11.6M2.2 9.8h11.6M6.2 2.6v10.8"/></svg>`,
  term:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.8" width="12" height="10.4" rx="2"/><path d="M4.8 6.4L7 8.2 4.8 10M8.2 10h3"/></svg>`,
  help:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M6.4 6.2a1.7 1.7 0 1 1 2.4 1.5c-.6.3-.8.6-.8 1.2M8 11.2h.01"/></svg>`,
  book:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 3.2h4.2a2 2 0 0 1 1 .3 2 2 0 0 1 1-.3h4.2v9.6H9a1.8 1.8 0 0 0-1 .3 1.8 1.8 0 0 0-1-.3H2.8V3.2zM8 3.5v9.4"/></svg>`,
  edit:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.2 2.6a1.5 1.5 0 0 1 2.2 2.2L5.6 12.6l-3 .8.8-3 7.8-7.8z"/></svg>`,
  check:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>`,
  link:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 9.5l3-3M5.2 10.8a2.5 2.5 0 0 1 0-3.5l1.3-1.3a2.5 2.5 0 0 1 3.5 0M10.8 5.2a2.5 2.5 0 0 1 0 3.5l-1.3 1.3a2.5 2.5 0 0 1-3.5 0"/></svg>`,
  wave:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M1.8 8c1.4-4 3-4 4.2 0s2.8 4 4 0 2.8-4 4.2 0"/></svg>`,
  calc:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.2 3.2H4.2l4.2 4.8-4.2 4.8h8"/></svg>`,
  plus:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>`,
  send:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.8 2.4L7.2 9M13.8 2.4L9.6 13.8 7.2 9 2.2 6.6l11.6-4.2z"/></svg>`,
  branch: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4" cy="4" r="1.6"/><circle cx="4" cy="12" r="1.6"/><circle cx="12" cy="8" r="1.6"/><path d="M5.5 4.7L10.5 7.3M5.5 11.3L10.5 8.7"/></svg>`,
  win:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 6h12"/></svg>`,
  proof:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3v10M3.5 8h9"/></svg>`,
  neq:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 6h10M3 10h10M11 3L5 13"/></svg>`,
  list:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M5.5 4.2h8M5.5 8h8M5.5 11.8h8"/><circle cx="2.8" cy="4.2" r=".8" fill="currentColor"/><circle cx="2.8" cy="8" r=".8" fill="currentColor"/><circle cx="2.8" cy="11.8" r=".8" fill="currentColor"/></svg>`,
  code:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`
};
function lkSecIcon(ic, key) {
  if (typeof ic === "string" && ic.indexOf("<svg") >= 0) return ic;
  const k = String(key || "").toLowerCase();
  const s = String(ic || "").trim();
  if (s === "◉" || s === "◍" || k === "wt") return _LSEC_SVG.watch;
  if (s === "☰" || k === "st" || k === "ac") return _LSEC_SVG.stack;
  if (s === "▦" || s === "⊞" || s === "⌗" || k === "tt" || k === "tb" || k === "data") return _LSEC_SVG.grid;
  if (s === "▤" || s === "▸" || k === "ou" || k === "out" || k === "km") return _LSEC_SVG.term;
  if (s === "?" || k === "xp" || k === "gd" || k === "ru") return _LSEC_SVG.help;
  if (s === "⌂" || k === "ex" || k === "xs") return _LSEC_SVG.book;
  if (s === "✎" || k === "wr" || k === "ne" || k === "sel" || k === "opt" || k === "bd") return _LSEC_SVG.edit;
  if (s === "✓" || k === "chk" || k === "ck") return _LSEC_SVG.check;
  if (s === "⛓" || k === "lt") return _LSEC_SVG.link;
  if (s === "∿" || k === "tm") return _LSEC_SVG.wave;
  if (s === "Σ" || s === "∑" || s === "⊕" || s === "÷" || s === "#") return _LSEC_SVG.calc;
  if (s === "＋" || s === "+" || k === "nt") return _LSEC_SVG.plus;
  if (s === "➤" || k === "send") return _LSEC_SVG.send;
  if (s === "⑂" || k === "spl") return _LSEC_SVG.branch;
  if (s === "▭" || k === "pg") return _LSEC_SVG.win;
  if (s === "⊢" || k === "pr") return _LSEC_SVG.proof;
  if (s === "≠" || k === "cx") return _LSEC_SVG.neq;
  if (s === "①" || k === "od") return _LSEC_SVG.list;
  if (s === "C" || s === "*") return _LSEC_SVG.code;
  return _LSEC_SVG.list;
}

/* v2.6.2 shared frame & zero-flicker in-place patcher for all 14 builder/physics labs.
   Updates only changed dock/readout/panel/paper nodes without tearing down .scr, .vbcv,
   live <svg>/<canvas> elements, or active pointer captures. */
const LK={open:{},fit:null,patching:false,noFit:false,_after:null};
function lkAfter(fn){
 if(LK.patching){LK._after=fn;return}
 setTimeout(fn,0);
}
function lkFit(W,H,tries){
 if(LK.noFit){const c=document.querySelector("#gpfit .vbcv");if(c&&c.style.width&&c.style.height)return}
 const L=document.getElementById("gpfit"),c=L&&L.querySelector(".vbcv");if(!c)return;
 const P=L.parentElement;let used=8;P.querySelectorAll(":scope>.lb-dock,:scope>.lb-read").forEach(e=>used+=e.offsetHeight+16);
 const aw=P.clientWidth,ah=P.clientHeight-used;
 if((aw<60||ah<60)&&(tries||0)<4){requestAnimationFrame(()=>lkFit(W,H,(tries||0)+1));return}
 const maxW=aw>0?aw:620,maxH=ah>140?ah:Math.round(maxW*H/W),w=Math.max(220,Math.min(maxW,maxH*W/H)),h=w*H/W;
 c.style.width=w+"px";c.style.height=h+"px";L.style.height=h+"px";
}
function lkMount(W,H){
 LK.fit=W?{W,H}:null;
 if(W)lkFit(W,H);
 if(!LK.rz){LK.rz=1;window.addEventListener("resize",()=>{if(LK.fit){const p=LK.noFit;LK.noFit=false;lkFit(LK.fit.W,LK.fit.H);LK.noFit=p}})}
}
/* o:{id,name,W,H,canvas(html inside .vbcv),paper(html, instead of canvas),docks:[html,...],read:id,secs:[[key,title,icon,colour,html],...],open:{key:bool}} */
function lkFrame(o){const op=LK.open[o.id]||(LK.open[o.id]=Object.assign({},o.open||{}));
 const sec=(k,t,ic,col,h)=>`<div class="gsec${op[k]?" open":""}" style="--c:${col}"><button class="gsh" data-lk="sec" data-l="${o.id}" data-s="${k}"><span class="lb-ic">${lkSecIcon(ic,k)}</span><span>${t}</span><i class="gsv"></i></button><div class="gsb"><div class="gsbi"><div class="lb-pad">${h}</div></div></div></div>`;
 const _cleanPaper=typeof o.paper==="string"&&(o.paper.indexOf("lcp-panel")>=0||o.paper.indexOf("cm-ltop")>=0||o.paper.indexOf("prf-mtog")>=0);const left=o.paper!=null?`<div class="lk-paper${_cleanPaper?" is-clean":""}" id="lkpaper">${o.paper}</div>`:`<div class="gpfit" id="gpfit"><div class="vbcv">${o.canvas}</div></div>`;
 return `<div class="scr"><div class="ph"><h2>${o.name}</h2></div><div class="body lab2b"><div class="lab2"><div class="gpl${o.paper!=null?" lk-pl":""}">${left}${(o.docks||[]).map((d,i)=>`<div class="lb-dock"${i?' style="margin-top:8px"':""}>${d}</div>`).join("")}<div class="lb-read" id="${o.read}"></div></div>
 <div class="gpp card"><div class="gpt"><button class="lb-back" data-lk="back">${LSVG.back}<span>All Labs</span></button><span class="lb-pt">${o.name}</span></div><div class="gpsc" id="gpsc">${o.secs.map(s=>sec(...s)).join("")}</div></div></div></div></div>`}
function _lkCanvasSig(el){
 if(!el)return"";
 if(el.id==="lkpaper")return"paper";
 if(el.id!=="gpfit")return"other";
 const cv=el.querySelector(".vbcv");
 if(!cv)return"gpfit";
 const kids=[...cv.querySelectorAll("canvas,svg")].map(x=>x.tagName+"#"+x.id).join(",");
 return"gpfit|"+cv.className+"|"+kids;
}
function _lkIsEmptySlot(pad){
 if(!pad||pad.children.length!==1)return false;
 const ch=pad.firstElementChild;
 return !!(ch&&ch.id&&!ch.innerHTML.trim());
}
function _lkDockHeight(gpl){
 let h=0;
 gpl.querySelectorAll(":scope>.lb-dock").forEach(d=>h+=d.offsetHeight);
 return h;
}
/* In-place lab refresh: preserves outer screen, canvas/SVG DOM, pointer captures, scroll positions and focus */
function lkRefresh(name){
 const y=$("gpsc"),sc=y?y.scrollTop:0,p=$("lkpaper"),ps=p?p.scrollTop:0;
 const f=document.activeElement,fid=f&&f.id,fv=f&&f.value,fs=f&&f.selectionStart,fe=f&&f.selectionEnd;
 const oldLab=document.querySelector("#app .lab2");
 let html="",after=null;
 LK.patching=true;LK._after=null;
 try{html=SCR[name]();after=LK._after;}finally{LK.patching=false;LK._after=null;}
 const tpl=document.createElement("template");tpl.innerHTML=html;
 const newLab=tpl.content.querySelector(".lab2");
 if(!oldLab||!newLab){
  $("app").innerHTML=html;
  if(typeof after==="function")after();
  bind&&bind();
  const b=$("gpsc");if(b)b.scrollTop=sc;
  const q=$("lkpaper");if(q)q.scrollTop=ps;
  sbarSync&&sbarSync();typeof v26SbarUpgrade==="function"&&v26SbarUpgrade();
 }else{
  oldLab.classList.add("lb-live");
  const oldGpl=oldLab.querySelector(":scope>.gpl"),newGpl=newLab.querySelector(":scope>.gpl");
  let needFit=false;
  if(oldGpl&&newGpl){
   if(oldGpl.className!==newGpl.className)oldGpl.className=newGpl.className;
   const oldH=_lkDockHeight(oldGpl);
   const oldFirst=oldGpl.firstElementChild,newFirst=newGpl.firstElementChild;
   const sOld=_lkCanvasSig(oldFirst),sNew=_lkCanvasSig(newFirst);
   if(sOld!==sNew){
    oldFirst.replaceWith(newFirst);needFit=true;
   }else if(sOld==="paper"){
    if(oldFirst.innerHTML!==newFirst.innerHTML)oldFirst.innerHTML=newFirst.innerHTML;
   }
   const oldDocks=[...oldGpl.querySelectorAll(":scope>.lb-dock")];
   const newDocks=[...newGpl.querySelectorAll(":scope>.lb-dock")];
   const readEl=oldGpl.querySelector(":scope>.lb-read");
   for(let i=0;i<Math.max(oldDocks.length,newDocks.length);i++){
    const od=oldDocks[i],nd=newDocks[i];
    if(od&&nd){
     if(od.style.cssText!==nd.style.cssText)od.style.cssText=nd.style.cssText;
     if(od.innerHTML!==nd.innerHTML)od.innerHTML=nd.innerHTML;
    }else if(nd){
     oldGpl.insertBefore(nd,readEl||null);needFit=true;
    }else if(od){
     od.remove();needFit=true;
    }
   }
   const newRead=newGpl.querySelector(":scope>.lb-read");
   if(readEl&&newRead&&readEl.id!==newRead.id)readEl.id=newRead.id;
   if(_lkDockHeight(oldGpl)!==oldH)needFit=true;
  }
  const oldGpsc=oldLab.querySelector("#gpsc"),newGpsc=newLab.querySelector("#gpsc");
  if(oldGpsc&&newGpsc){
   const oldSecs=[...oldGpsc.querySelectorAll(":scope>.gsec")];
   const newSecs=[...newGpsc.querySelectorAll(":scope>.gsec")];
   const secKey=s=>{const h=s.querySelector(":scope>.gsh");return h?(h.dataset.s||""):"?"};
   const sameSecs=oldSecs.length===newSecs.length&&oldSecs.every((s,i)=>secKey(s)===secKey(newSecs[i]));
   if(sameSecs){
    for(let i=0;i<oldSecs.length;i++){
     const os=oldSecs[i],ns=newSecs[i];
     os.classList.toggle("open",ns.classList.contains("open"));
     const ot=os.querySelector(":scope>.gsh>span:nth-child(2)"),nt=ns.querySelector(":scope>.gsh>span:nth-child(2)");
     if(ot&&nt&&ot.textContent!==nt.textContent)ot.textContent=nt.textContent;
     const op=os.querySelector(".lb-pad"),np=ns.querySelector(".lb-pad");
     if(op&&np){
      if(_lkIsEmptySlot(np)&&op.firstElementChild&&op.firstElementChild.id===np.firstElementChild.id)continue;
      if(op.innerHTML!==np.innerHTML)op.innerHTML=np.innerHTML;
     }
    }
   }else{
    oldGpsc.innerHTML=newGpsc.innerHTML;
   }
  }
  LK.noFit=!needFit;
  try{if(typeof after==="function")after();}finally{LK.noFit=false;}
  const b=$("gpsc");if(b)b.scrollTop=sc;
  const q=$("lkpaper");if(q)q.scrollTop=ps;
 }
 if(fid){const n=$(fid);if(n&&(n.tagName==="INPUT"||n.tagName==="TEXTAREA")){if(n.value!==fv&&document.activeElement!==n)n.value=fv;try{n.focus();if(fs!=null)n.setSelectionRange(fs,fe!=null?fe:fs)}catch(e){}}}
}
const lkSl=(att,f,t,min,max,step,val,u)=>`<div class="lb-sl"><label><span>${t}</span><output>${val}${u||""}</output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-${att}="${f}" style="--p:${(val-min)/(max-min)*100}%"></div>`;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lk]");if(!t)return;const a=t.dataset.lk;
 if(a==="back"){scr("labs");return}
 if(a==="sec"){const op=LK.open[t.dataset.l]||(LK.open[t.dataset.l]={});op[t.dataset.s]=!op[t.dataset.s];t.parentElement.classList.toggle("open",op[t.dataset.s])}});
