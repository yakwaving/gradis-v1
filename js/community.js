/* ==========================================================================
   v2.6.21 - Gradis Community Hub (js/community.js)
   - Updates (Admin announcements + emoji reactions + adaptive @mentions)
   - Group Chat (Respect prompt + Sign-in / Guest Name gate + live polling)
   - Bugs & Ideas (Community reports + upvotes + 4 colour-coded Admin flags:
     Not Seen, Seen · Not Started, Started, Implemented)
   - WhatsApp-style adaptive @mentions stored as @{memberId} so name changes
     update automatically in all past announcements & thank-you messages.
   ========================================================================== */
(function (global) {
  "use strict";

  const K_GUEST = "gradis.v1.guest";
  const K_CACHE = "gradis.v1.comm.cache";
  const K_RESPECT = "gradis.v1.comm.respect";

  const REACTIONS = ["👍", "❤️", "🔥", "🎉", "👏"];
  const STATUS_META = {
    not_seen:    { label: "Not Seen",    short: "NOT SEEN",    cls: "st-notseen", desc: "Not reviewed by an admin yet" },
    seen:        { label: "Seen · Queued", short: "SEEN",      cls: "st-seen",    desc: "Seen by admin, not started yet" },
    started:     { label: "In Progress", short: "STARTED",     cls: "st-started", desc: "Seen and actively being built" },
    implemented: { label: "Implemented", short: "IMPLEMENTED", cls: "st-done",    desc: "Shipped and live in Gradis" }
  };
  const STATUS_ORDER = ["not_seen", "seen", "started", "implemented"];

  const COMM = {
    subtab: "updates", /* "updates" | "chat" | "feedback" */
    fbKind: "all",     /* "all" | "bug" | "idea" */
    fbStatus: "all",   /* "all" | "not_seen" | "seen" | "started" | "implemented" */
    announcements: [],
    chat: [],
    feedback: [],
    members: {},
    loading: false,
    loaded: false,
    err: "",
    offline: false,
    pollTimer: null,
    drafts: { announce: "", chat: "", fbTitle: "", fbBody: "", fbKind: "bug" },
    /* Per-composer map of chosen mentions: { [key]: Map(memberId -> displayName) } */
    mentions: { announce: new Map(), chat: new Map(), fb: new Map(), note: new Map() },
    picker: null, /* { key, inputId, start, query, items, active } */
    pendingAction: null
  };

  /* ---------- Guest Identity & Active Actor ---------- */
  function _randId() {
    const a = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.from(a, b => b.toString(16).padStart(2, "0")).join("");
  }

  function loadGuest() {
    try {
      const raw = JSON.parse(localStorage.getItem(K_GUEST) || "null");
      if (raw && typeof raw === "object" && raw.id) {
        return { id: String(raw.id), name: String(raw.name || "").trim() };
      }
    } catch (_) {}
    return null;
  }

  function ensureGuestId() {
    let g = loadGuest();
    if (!g) {
      g = { id: _randId(), name: "" };
      try { localStorage.setItem(K_GUEST, JSON.stringify(g)); } catch (_) {}
    }
    return g;
  }

  function saveGuestName(name) {
    const g = ensureGuestId();
    g.name = String(name || "").trim().slice(0, 28);
    try { localStorage.setItem(K_GUEST, JSON.stringify(g)); } catch (_) {}
    return g;
  }

  function commActor() {
    const ses = typeof AC !== "undefined" ? AC.ses : null;
    if (ses && ses.token) {
      const mid = ses.memberId || (ses.id ? "u:" + ses.id : null);
      const name = ses.displayName || ses.username || ses.google || "Student";
      const isAdmin = !!(ses.isAdmin || ses.role === "admin");
      return { signedIn: true, ready: true, isAdmin, memberId: mid, name, username: ses.username || null, guestId: null };
    }
    const g = loadGuest();
    if (g && g.name) {
      return { signedIn: false, ready: true, isAdmin: false, memberId: "g:" + g.id, name: g.name, username: null, guestId: g.id };
    }
    return { signedIn: false, ready: false, isAdmin: false, memberId: g ? ("g:" + g.id) : null, name: "", username: null, guestId: g ? g.id : null };
  }

  function _cacheSave() {
    try {
      localStorage.setItem(K_CACHE, JSON.stringify({
        announcements: COMM.announcements.slice(0, 50),
        chat: COMM.chat.slice(-120),
        feedback: COMM.feedback.slice(0, 100),
        members: COMM.members,
        ts: Date.now()
      }));
    } catch (_) {}
  }

  function _cacheLoad() {
    try {
      const raw = JSON.parse(localStorage.getItem(K_CACHE) || "null");
      if (raw && typeof raw === "object") {
        if (Array.isArray(raw.announcements)) COMM.announcements = raw.announcements;
        if (Array.isArray(raw.chat)) COMM.chat = raw.chat;
        if (Array.isArray(raw.feedback)) COMM.feedback = raw.feedback;
        if (raw.members && typeof raw.members === "object") COMM.members = raw.members;
      }
    } catch (_) {}
  }

  /* ---------- Adaptive WhatsApp-Style @Mentions ---------- */
  function _memberInfo(memberId) {
    if (!memberId) return { id: "", name: "Member", role: "user", username: null };
    const m = COMM.members && COMM.members[memberId];
    if (m) return m;
    const act = commActor();
    if (act.memberId && act.memberId === memberId) {
      return { id: memberId, name: act.name || "You", role: act.isAdmin ? "admin" : (act.signedIn ? "user" : "guest"), username: act.username };
    }
    return { id: memberId, name: "Member", role: "user", username: null };
  }

  function commRenderBody(raw) {
    const act = commActor();
    const myId = act.memberId;
    const tokens = [];
    const safeWithSlots = String(raw == null ? "" : raw).replace(/@\{([ug]:[a-zA-Z0-9_-]+)\}/g, (_, mid) => {
      const m = _memberInfo(mid);
      const isMe = !!(myId && myId === mid);
      const pill = `<span class="cm-ment${isMe ? " is-me" : ""}${m.role === "admin" ? " is-adm" : ""}" data-mid="${esc(mid)}">@${esc(m.name)}</span>`;
      tokens.push(pill);
      return "\u0002" + (tokens.length - 1) + "\u0002";
    });
    let html = esc(safeWithSlots)
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/\n/g, "<br>");
    return html.replace(/\u0002(\d+)\u0002/g, (_, i) => tokens[+i] || "");
  }

  function _serializeMentions(text, key) {
    let out = String(text || "");
    const map = COMM.mentions[key];
    /* 1. Replace explicitly picked @DisplayName entries (longest first) */
    if (map && map.size) {
      const pairs = [...map.entries()].sort((a, b) => b[1].length - a[1].length);
      for (const [mid, name] of pairs) {
        const needle = "@" + name;
        if (needle.length > 1 && out.includes(needle)) {
          out = out.split(needle).join("@{" + mid + "}");
        }
      }
    }
    /* 2. Auto-upgrade typed @username (or exact single-word displayName) when uniquely matched */
    const allM = Object.values(COMM.members || {});
    if (allM.length) {
      out = out.replace(/(^|[\s(])@([a-zA-Z0-9_.]{2,28})\b/g, (full, pre, handle) => {
        const low = handle.toLowerCase();
        const byUser = allM.filter(m => m.username && m.username.toLowerCase() === low);
        if (byUser.length === 1) return pre + "@{" + byUser[0].id + "}";
        const byName = allM.filter(m => m.name && m.name.toLowerCase() === low);
        if (byName.length === 1) return pre + "@{" + byName[0].id + "}";
        return full;
      });
    }
    return out;
  }

  function _memberList(query) {
    const q = String(query || "").trim().toLowerCase();
    const list = Object.values(COMM.members || {});
    const filtered = list.filter(m => {
      if (!m || !m.name) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || (m.username && m.username.toLowerCase().includes(q));
    });
    filtered.sort((a, b) => {
      const aAdm = a.role === "admin" ? 0 : 1;
      const bAdm = b.role === "admin" ? 0 : 1;
      if (aAdm !== bAdm) return aAdm - bAdm;
      return String(a.name).localeCompare(String(b.name));
    });
    return filtered.slice(0, 7);
  }

  function _closePicker() {
    COMM.picker = null;
    document.querySelectorAll(".cm-mpick").forEach(el => { el.innerHTML = ""; el.hidden = true; });
  }

  function _renderPicker(el) {
    const pk = COMM.picker;
    const host = el && el.closest(".cm-comp-wrap") && el.closest(".cm-comp-wrap").querySelector(".cm-mpick");
    if (!pk || !host || !pk.items.length) {
      if (host) { host.innerHTML = ""; host.hidden = true; }
      return;
    }
    host.hidden = false;
    host.innerHTML = pk.items.map((m, idx) =>
      `<button type="button" class="cm-mopt${idx === pk.active ? " on" : ""}" data-a="comm:pick:${pk.key}:${esc(m.id)}">` +
        `<span class="cm-mav${m.role === "admin" ? " adm" : ""}">${esc((m.name || "?")[0].toUpperCase())}</span>` +
        `<span class="cm-mtxt"><b>${esc(m.name)}</b>${m.username ? `<small>@${esc(m.username)}</small>` : `<small>${m.role === "guest" ? "Guest" : "Member"}</small>`}</span>` +
        `${m.role === "admin" ? '<span class="chip y cm-adm-chip sm">ADMIN</span>' : ""}` +
      `</button>`
    ).join("");
  }

  function _checkMentionTrigger(inputEl) {
    if (!inputEl || !inputEl.dataset || !inputEl.dataset.cmMention) return;
    const key = inputEl.dataset.cmMention;
    const pos = inputEl.selectionStart != null ? inputEl.selectionStart : inputEl.value.length;
    const before = inputEl.value.slice(0, pos);
    const m = /(?:^|[\s(])@([^\s@\n]{0,24})$/.exec(before);
    if (!m) { _closePicker(); return; }
    const query = m[1] || "";
    const atStart = pos - query.length - 1;
    const items = _memberList(query);
    if (!items.length) { _closePicker(); return; }
    COMM.picker = { key, inputId: inputEl.id, start: atStart, end: pos, query, items, active: 0 };
    _renderPicker(inputEl);
  }

  function _applyMentionPick(key, memberId) {
    const pk = COMM.picker;
    const input = pk && document.getElementById(pk.inputId)
      ? document.getElementById(pk.inputId)
      : document.querySelector(`[data-cm-mention="${key}"]`);
    const m = _memberInfo(memberId);
    if (!input || !m) { _closePicker(); return; }
    const val = input.value;
    const start = pk ? pk.start : (input.selectionStart != null ? input.selectionStart : val.length);
    const end = pk ? pk.end : (input.selectionEnd != null ? input.selectionEnd : val.length);
    const ins = "@" + m.name + " ";
    input.value = val.slice(0, start) + ins + val.slice(end);
    if (COMM.mentions[key]) COMM.mentions[key].set(memberId, m.name);
    if (key === "chat") COMM.drafts.chat = input.value;
    if (key === "announce") COMM.drafts.announce = input.value;
    const newPos = start + ins.length;
    input.focus();
    try { input.setSelectionRange(newPos, newPos); } catch (_) {}
    _closePicker();
  }

  /* ---------- Network & Live Polling ---------- */
  async function commRefresh(silent) {
    if (COMM.loading) return;
    if (!navigator.onLine) {
      COMM.offline = true;
      if (!COMM.loaded) _cacheLoad();
      if (!silent && S.scr === "community") _repaintCommFeed();
      return;
    }
    COMM.loading = true;
    COMM.offline = false;
    try {
      const g = loadGuest();
      const qs = g && g.id ? ("?gid=" + encodeURIComponent(g.id)) : "";
      const r = await api("/api/community/feed" + qs);
      COMM.announcements = Array.isArray(r.announcements) ? r.announcements : [];
      COMM.chat = Array.isArray(r.chat) ? r.chat : [];
      COMM.feedback = Array.isArray(r.feedback) ? r.feedback : [];
      COMM.members = (r.members && typeof r.members === "object") ? r.members : {};
      if (r.me && typeof AC !== "undefined" && AC.ses) {
        AC.ses = Object.assign({}, AC.ses, {
          id: r.me.id || AC.ses.id,
          memberId: r.me.memberId || AC.ses.memberId,
          username: r.me.username || AC.ses.username,
          displayName: r.me.displayName || AC.ses.displayName,
          role: r.me.role || "user",
          isAdmin: !!r.me.isAdmin
        });
        if (typeof acPut === "function") acPut(K_SES, AC.ses);
      }
      COMM.err = "";
      COMM.loaded = true;
      _cacheSave();
    } catch (e) {
      if (!COMM.loaded) _cacheLoad();
      COMM.err = e && e.message ? e.message : "Could not load Community.";
    } finally {
      COMM.loading = false;
      if (S.scr === "community") _repaintCommFeed();
    }
  }

  function commStartPoll() {
    commStopPoll();
    commRefresh(false);
    COMM.pollTimer = setInterval(() => {
      if (typeof S === "undefined" || S.scr !== "community") { commStopPoll(); return; }
      if (document.hidden || !navigator.onLine) return;
      commRefresh(true);
    }, 8000);
  }

  function commStopPoll() {
    if (COMM.pollTimer) { clearInterval(COMM.pollTimer); COMM.pollTimer = null; }
  }

  /* ---------- Modals: Identity Gate, Respect Welcome, Feedback Form, Admin Note ---------- */
  function openIdentityGate(reason, onReady) {
    COMM.pendingAction = typeof onReady === "function" ? onReady : null;
    const g = loadGuest();
    const curName = g && g.name ? g.name : "";
    modal(
      `<div class="cm-mod">` +
        `<div class="bdr-head">` +
          `<span class="bd-tag">JOIN THE COMMUNITY</span>` +
          `<h3>${esc(reason || "Join Gradis Community")}</h3>` +
        `</div>` +
        `<p class="cm-msub">Sign in so your progress and display name stay synced across devices — and so @mentions always follow your name.</p>` +
        `<button type="button" class="btn" data-a="comm:signin">SIGN IN OR CREATE ACCOUNT</button>` +
        `<div class="cm-div"><span>OR CONTINUE WITHOUT AN ACCOUNT</span></div>` +
        `<form data-f="comm-guest" class="fm">` +
          `<label class="fl" for="cm-gname">ENTER A NAME FOR CHAT</label>` +
          `<input class="fld" id="cm-gname" type="text" maxlength="28" placeholder="e.g. Alex, Chantal, Kelvin" value="${esc(curName)}" autocomplete="nickname">` +
          `<div class="ferr" id="ferr" role="alert"></div>` +
          `<button class="btn w" type="submit" style="margin-bottom:8px">CONTINUE AS GUEST</button>` +
          `<button type="button" class="lnk c" data-a="keep">NOT NOW</button>` +
        `</form>` +
      `</div>`
    );
  }

  function openGuestNameModal() {
    const g = ensureGuestId();
    modal(
      `<div class="cm-mod">` +
        `<div class="bdr-head"><span class="bd-tag">GUEST DISPLAY NAME</span><h3>Update your name</h3></div>` +
        `<p class="cm-msub">Changing your name automatically updates every @mention of you across Community chat and announcements.</p>` +
        `<form data-f="comm-guest" class="fm">` +
          `<label class="fl" for="cm-gname">DISPLAY NAME</label>` +
          `<input class="fld" id="cm-gname" type="text" maxlength="28" value="${esc(g.name || "")}" placeholder="Your display name">` +
          `<div class="ferr" id="ferr" role="alert"></div>` +
          `<button class="btn" type="submit">SAVE NAME</button>` +
          `<button type="button" class="btn w" data-a="keep" style="margin-bottom:0">CANCEL</button>` +
        `</form>` +
      `</div>`
    );
  }

  function maybeShowRespectWelcome() {
    try {
      if (localStorage.getItem(K_RESPECT) === "1") return;
      localStorage.setItem(K_RESPECT, "1");
    } catch (_) { return; }
    modal(
      `<div class="cm-mod">` +
        `<div class="cm-resp-ic" aria-hidden="true">${icoComm}</div>` +
        `<h3>Welcome to Community Chat</h3>` +
        `<p class="cm-msub">Please respect each and everyone in this space. Be kind, stay constructive, and help fellow learners succeed.</p>` +
        `<button type="button" class="btn" data-a="keep" style="margin-bottom:0">I RESPECT EVERYONE · ENTER</button>` +
      `</div>`
    );
  }

  function openFeedbackModal(kind) {
    const act = commActor();
    if (!act.ready) {
      return openIdentityGate("Sign in or enter a name to submit", () => openFeedbackModal(kind));
    }
    const isBug = kind === "bug";
    COMM.mentions.fb.clear();
    modal(
      `<div class="cm-mod">` +
        `<div class="bdr-head">` +
          `<span class="bd-tag">${isBug ? "SIGNAL A BUG" : "PROPOSE AN IMPROVEMENT"}</span>` +
          `<h3>${isBug ? "Report a Bug" : "Suggest an Improvement"}</h3>` +
        `</div>` +
        `<form data-f="comm-fb" class="fm">` +
          `<input type="hidden" id="cm-fb-kind" value="${isBug ? "bug" : "idea"}">` +
          `<div class="cm-fb-seg" role="group">` +
            `<button type="button" class="${isBug ? "on bug" : ""}" data-a="comm:fbmk:bug">BUG REPORT</button>` +
            `<button type="button" class="${!isBug ? "on idea" : ""}" data-a="comm:fbmk:idea">IMPROVEMENT</button>` +
          `</div>` +
          `<label class="fl" for="cm-fb-title">SHORT TITLE</label>` +
          `<input class="fld" id="cm-fb-title" type="text" maxlength="100" placeholder="${isBug ? "e.g. Algorithms lesson 2 freezes on reset" : "e.g. Add Chapter 2 loops quiz in C"}">` +
          `<label class="fl" for="cm-fb-body">DETAILS (OPTIONAL · TYPE @ TO MENTION)</label>` +
          `<div class="cm-comp-wrap">` +
            `<div class="cm-mpick" hidden></div>` +
            `<textarea class="fld cm-ta" id="cm-fb-body" rows="3" maxlength="1200" data-cm-mention="fb" placeholder="${isBug ? "What happened and which screen were you on?" : "Describe how this would help students…"}"></textarea>` +
          `</div>` +
          `<div class="ferr" id="ferr" role="alert"></div>` +
          `<button class="btn" type="submit">SUBMIT TO BOARD</button>` +
          `<button type="button" class="btn w" data-a="keep" style="margin-bottom:0">CANCEL</button>` +
        `</form>` +
      `</div>`
    );
  }

  function openAdminNoteModal(itemId) {
    const item = COMM.feedback.find(f => f.id === itemId);
    if (!item) return;
    COMM.mentions.note.clear();
    modal(
      `<div class="cm-mod">` +
        `<div class="bdr-head"><span class="bd-tag">ADMIN RESPONSE</span><h3>${esc(item.title)}</h3></div>` +
        `<form data-f="comm-note" class="fm">` +
          `<input type="hidden" id="cm-note-id" value="${esc(item.id)}">` +
          `<input type="hidden" id="cm-note-st" value="${esc(item.status)}">` +
          `<label class="fl" for="cm-note-txt">PUBLIC ADMIN NOTE (TYPE @ TO MENTION)</label>` +
          `<div class="cm-comp-wrap">` +
            `<div class="cm-mpick" hidden></div>` +
            `<textarea class="fld cm-ta" id="cm-note-txt" rows="3" maxlength="400" data-cm-mention="note" placeholder="e.g. Fixed in v2.6.22 — thanks @name!">${esc(item.adminNote || "")}</textarea>` +
          `</div>` +
          `<div class="ferr" id="ferr" role="alert"></div>` +
          `<button class="btn" type="submit">SAVE NOTE</button>` +
          `<button type="button" class="btn w" data-a="keep" style="margin-bottom:0">CANCEL</button>` +
        `</form>` +
      `</div>`
    );
  }

  /* ---------- Renderers ---------- */
  function _relTime(ts) {
    const s = Math.max(0, Math.round((Date.now() - Number(ts || 0)) / 1000));
    if (s < 45) return "just now";
    if (s < 3600) return Math.round(s / 60) + "m";
    if (s < 86400) return Math.round(s / 3600) + "h";
    if (s < 86400 * 7) return Math.round(s / 86400) + "d";
    return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  function _updatesPaneHtml(act) {
    let composer = "";
    if (act.isAdmin) {
      composer =
        `<div class="card cm-post-card">` +
          `<div class="cm-pc-hd"><span class="chip y cm-adm-chip">ADMIN POST</span><small>Tip: type <b>@</b> to mention a user dynamically</small></div>` +
          `<div class="cm-comp-wrap">` +
            `<div class="cm-mpick" hidden></div>` +
            `<textarea class="fld cm-ta" id="cm-ann-in" rows="3" maxlength="2000" data-cm-mention="announce" placeholder="Share an update or thank a user with @…">${esc(COMM.drafts.announce || "")}</textarea>` +
          `</div>` +
          `<div class="cm-pc-acts">` +
            `<button type="button" class="cm-at-btn" data-a="comm:at:announce">@ Mention</button>` +
            `<button type="button" class="btn cm-sm-btn" data-a="comm:postann">POST UPDATE</button>` +
          `</div>` +
        `</div>`;
    }

    if (!COMM.announcements.length) {
      return composer +
        `<div class="card dk-empty">` +
          `<div class="dk-eic" aria-hidden="true">${icoComm}</div>` +
          `<b>No admin announcements yet</b>` +
          `<small>${act.isAdmin ? "Post your first community update above — members can react right away!" : "Official updates, new courses, and thank-you notes from admins will appear here."}</small>` +
        `</div>`;
    }

    const cards = COMM.announcements.map(m => {
      const au = _memberInfo(m.authorId);
      const rBtns = REACTIONS.map(em => {
        const cnt = (m.reactions && m.reactions[em]) || 0;
        const on = Array.isArray(m.myReactions) && m.myReactions.includes(em);
        return `<button type="button" class="cm-rx${on ? " on" : ""}${cnt ? " has" : ""}" data-a="comm:react:${esc(m.id)}:${encodeURIComponent(em)}" aria-pressed="${on}"><span>${em}</span>${cnt ? `<b>${cnt}</b>` : ""}</button>`;
      }).join("");
      const delBtn = act.isAdmin
        ? `<button type="button" class="cm-del" data-a="comm:delann:${esc(m.id)}" aria-label="Delete announcement">×</button>`
        : "";
      return `<div class="card cm-ann">` +
        `<div class="cm-ann-hd">` +
          `<span class="cm-av adm">${esc((au.name || "A")[0].toUpperCase())}</span>` +
          `<div class="cm-who"><b>${esc(au.name)} <span class="chip y cm-adm-chip sm">ADMIN</span></b><small>${_relTime(m.created)}</small></div>` +
          delBtn +
        `</div>` +
        `<div class="cm-ann-body">${commRenderBody(m.body)}</div>` +
        `<div class="cm-rx-row">${rBtns}</div>` +
      `</div>`;
    }).join("");

    return composer + cards;
  }

  function _chatPaneHtml(act) {
    const respectBanner =
      `<div class="cm-respect" role="note">` +
        `<span class="cm-resp-dot" aria-hidden="true"></span>` +
        `<span><b>Community rule:</b> Please respect each and everyone here. Be kind &amp; helpful.</span>` +
      `</div>`;

    const msgsHtml = COMM.chat.length
      ? COMM.chat.map(m => {
          const au = _memberInfo(m.authorId);
          const mine = !!(act.memberId && act.memberId === m.authorId);
          const canDel = act.isAdmin || mine;
          return `<div class="cm-msg${mine ? " mine" : ""}">` +
            (!mine ? `<span class="cm-av sm${au.role === "admin" ? " adm" : ""}">${esc((au.name || "?")[0].toUpperCase())}</span>` : "") +
            `<div class="cm-bub${au.role === "admin" ? " is-adm" : ""}">` +
              `<div class="cm-bmeta">` +
                `<b>${esc(au.name)}</b>` +
                `${au.role === "admin" ? '<span class="chip y cm-adm-chip xs">ADMIN</span>' : ""}` +
                `<small>${_relTime(m.created)}</small>` +
                `${canDel ? `<button type="button" class="cm-bdel" data-a="comm:delchat:${esc(m.id)}" aria-label="Delete message">×</button>` : ""}` +
              `</div>` +
              `<div class="cm-btxt">${commRenderBody(m.body)}</div>` +
            `</div>` +
          `</div>`;
        }).join("")
      : `<div class="cm-chat-empty"><b>Start the conversation</b><small>Ask a study question, share a tip, or say hello! Type <code>@</code> to mention someone.</small></div>`;

    const composerHtml = act.ready
      ? `<div class="cm-comp-wrap cm-chat-bar">` +
          `<div class="cm-mpick" hidden></div>` +
          `<div class="cm-chat-row">` +
            `<button type="button" class="cm-at-ic" data-a="comm:at:chat" aria-label="Mention someone">@</button>` +
            `<input type="text" class="cm-chat-in" id="cm-chat-in" maxlength="800" data-cm-mention="chat" placeholder="Message as ${esc(act.name)}… (type @ to mention)" value="${esc(COMM.drafts.chat || "")}" autocomplete="off">` +
            `<button type="button" class="cm-send-btn" data-a="comm:sendchat">SEND</button>` +
          `</div>` +
        `</div>`
      : `<div class="cm-gate-bar">` +
          `<div><b>Want to join the group chat?</b><small>Sign in or pick a quick guest name to start chatting.</small></div>` +
          `<button type="button" class="btn cm-sm-btn" data-a="comm:join">START CHATTING</button>` +
        `</div>`;

    return `<div class="cm-chat-shell">${respectBanner}<div class="cm-chat-list" id="cm-chat-list">${msgsHtml}</div>${composerHtml}</div>`;
  }

  function _feedbackPaneHtml(act) {
    const legendHtml =
      `<div class="cm-leg" aria-label="Admin status colour guide">` +
        STATUS_ORDER.map(st => `<button type="button" class="cm-lpill ${STATUS_META[st].cls}${COMM.fbStatus === st ? " on" : ""}" data-a="comm:fbst:${COMM.fbStatus === st ? "all" : st}"><i></i><span>${STATUS_META[st].label}</span></button>`).join("") +
      `</div>`;

    const actionsBar =
      `<div class="cm-fb-top">` +
        `<div class="cm-fb-flts">` +
          `<button type="button" class="lb-flt${COMM.fbKind === "all" ? " on" : ""}" data-a="comm:fbk:all">ALL</button>` +
          `<button type="button" class="lb-flt${COMM.fbKind === "bug" ? " on" : ""}" data-a="comm:fbk:bug">BUGS</button>` +
          `<button type="button" class="lb-flt${COMM.fbKind === "idea" ? " on" : ""}" data-a="comm:fbk:idea">IDEAS</button>` +
        `</div>` +
        `<div class="cm-fb-new">` +
          `<button type="button" class="cm-new-btn bug" data-a="comm:newfb:bug">+ Signal Bug</button>` +
          `<button type="button" class="cm-new-btn idea" data-a="comm:newfb:idea">+ Propose Idea</button>` +
        `</div>` +
      `</div>`;

    const items = COMM.feedback.filter(f => {
      if (COMM.fbKind !== "all" && f.kind !== COMM.fbKind) return false;
      if (COMM.fbStatus !== "all" && f.status !== COMM.fbStatus) return false;
      return true;
    });

    if (!items.length) {
      return actionsBar + legendHtml +
        `<div class="card dk-empty">` +
          `<div class="dk-eic" aria-hidden="true">${icoComm}</div>` +
          `<b>${COMM.feedback.length ? "No matching items" : "No bugs or ideas yet"}</b>` +
          `<small>${COMM.feedback.length ? "Try clearing the filter above." : "Spot a bug or have an idea for Gradis? Submit it above and track its colour-coded progress!"}</small>` +
        `</div>`;
    }

    const listHtml = items.map(f => {
      const au = _memberInfo(f.authorId);
      const sm = STATUS_META[f.status] || STATUS_META.not_seen;
      const mine = !!(act.memberId && act.memberId === f.authorId);
      const adminBar = act.isAdmin
        ? `<div class="cm-adm-bar">` +
            `<div class="cm-st-btns">${STATUS_ORDER.map(st =>
              `<button type="button" class="cm-stb ${STATUS_META[st].cls}${f.status === st ? " on" : ""}" data-a="comm:setst:${esc(f.id)}:${st}"><i></i>${STATUS_META[st].short}</button>`
            ).join("")}</div>` +
            `<div class="cm-adm-extras">` +
              `<button type="button" class="cm-xbtn" data-a="comm:note:${esc(f.id)}">${f.adminNote ? "Edit Note" : "+ Admin Note"}</button>` +
              `<button type="button" class="cm-xbtn thank" data-a="comm:thank:${esc(f.id)}">Thank @${esc(au.name)}</button>` +
            `</div>` +
          `</div>`
        : "";
      return `<div class="card cm-fb-card ${sm.cls}">` +
        `<div class="cm-fb-hd">` +
          `<div class="cm-fb-tags">` +
            `<span class="chip ${f.kind === "bug" ? "c" : "b"}">${f.kind === "bug" ? "BUG" : "IDEA"}</span>` +
            `<span class="cm-st-pill ${sm.cls}" title="${esc(sm.desc)}"><i></i>${sm.label}</span>` +
          `</div>` +
          `<div class="cm-fb-right">` +
            `<button type="button" class="cm-vote${f.myVote ? " on" : ""}" data-a="comm:vote:${esc(f.id)}" aria-pressed="${!!f.myVote}">▲ <b>${f.votes || 0}</b></button>` +
            `${(act.isAdmin || mine) ? `<button type="button" class="cm-del" data-a="comm:delfb:${esc(f.id)}" aria-label="Delete item">×</button>` : ""}` +
          `</div>` +
        `</div>` +
        `<b class="cm-fb-ttl">${esc(f.title)}</b>` +
        `${f.body ? `<div class="cm-fb-body">${commRenderBody(f.body)}</div>` : ""}` +
        `${f.adminNote ? `<div class="cm-fb-note"><b>Admin note:</b> ${commRenderBody(f.adminNote)}</div>` : ""}` +
        `<div class="cm-fb-meta"><span>By <b>${esc(au.name)}</b>${au.role === "admin" ? " · Admin" : ""}</span><span>${_relTime(f.created)}</span></div>` +
        adminBar +
      `</div>`;
    }).join("");

    return actionsBar + legendHtml + listHtml;
  }

  function _commInnerHtml() {
    const act = commActor();
    const banner = COMM.offline
      ? `<div class="cm-info-bar warn">You are offline — showing last synced posts (read-only).</div>`
      : COMM.err
        ? `<div class="cm-info-bar warn">${esc(COMM.err)} <button type="button" class="lnk" data-a="comm:reload" style="margin-left:8px">RETRY</button></div>`
        : "";
    if (COMM.subtab === "chat") return banner + _chatPaneHtml(act);
    if (COMM.subtab === "feedback") return banner + _feedbackPaneHtml(act);
    return banner + _updatesPaneHtml(act);
  }

  function _repaintCommFeed() {
    const host = document.getElementById("cm-pane");
    if (!host) return;
    /* Preserve active input focus & cursor when background polling ticks */
    const active = document.activeElement;
    const activeId = active && active.id;
    const isTypingInPane = active && host.contains(active) && (active.tagName === "INPUT" || active.tagName === "TEXTAREA");
    if (isTypingInPane && COMM.subtab === "chat") {
      /* Only update the chat messages list so typing is never interrupted */
      const listEl = document.getElementById("cm-chat-list");
      const tmp = document.createElement("div");
      tmp.innerHTML = _chatPaneHtml(commActor());
      const freshList = tmp.querySelector("#cm-chat-list");
      if (listEl && freshList) {
        const atBottom = listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight < 64;
        listEl.innerHTML = freshList.innerHTML;
        if (atBottom) listEl.scrollTop = listEl.scrollHeight;
      }
      return;
    }
    if (isTypingInPane && activeId === "cm-ann-in") return;

    host.innerHTML = _commInnerHtml();
    if (COMM.subtab === "chat") {
      const listEl = document.getElementById("cm-chat-list");
      if (listEl) listEl.scrollTop = listEl.scrollHeight;
    }
    /* Sync tab count badges */
    const c1 = document.getElementById("cm-cnt-ann");
    const c2 = document.getElementById("cm-cnt-chat");
    const c3 = document.getElementById("cm-cnt-fb");
    if (c1) c1.textContent = String(COMM.announcements.length);
    if (c2) c2.textContent = String(COMM.chat.length);
    if (c3) c3.textContent = String(COMM.feedback.length);
  }

  function commScreen() {
    if (!COMM.loaded) _cacheLoad();
    const act = commActor();
    const idPill = act.signedIn
      ? `<button type="button" class="off-hbtn cm-id-pill" data-a="chname" title="Change display name">${act.isAdmin ? '<i class="cm-dot-adm"></i>' : ""}<span>${esc(act.name)}</span></button>`
      : act.ready
        ? `<button type="button" class="off-hbtn cm-id-pill" data-a="comm:editguest" title="Change guest name"><span>${esc(act.name)}</span></button>`
        : `<button type="button" class="off-hbtn cm-id-pill" data-a="comm:join">SIGN IN</button>`;

    const subTabs =
      `<div class="cm-tabs" role="tablist" aria-label="Community sections">` +
        `<button type="button" role="tab" class="cm-tab${COMM.subtab === "updates" ? " on" : ""}" aria-selected="${COMM.subtab === "updates"}" data-a="comm:tab:updates"><span>Updates</span><em id="cm-cnt-ann">${COMM.announcements.length}</em></button>` +
        `<button type="button" role="tab" class="cm-tab${COMM.subtab === "chat" ? " on" : ""}" aria-selected="${COMM.subtab === "chat"}" data-a="comm:tab:chat"><span>Chat</span><em id="cm-cnt-chat">${COMM.chat.length}</em></button>` +
        `<button type="button" role="tab" class="cm-tab${COMM.subtab === "feedback" ? " on" : ""}" aria-selected="${COMM.subtab === "feedback"}" data-a="comm:tab:feedback"><span>Bugs &amp; Ideas</span><em id="cm-cnt-fb">${COMM.feedback.length}</em></button>` +
      `</div>`;

    setTimeout(() => {
      if (S.scr === "community") {
        commStartPoll();
        if (COMM.subtab === "chat") {
          const listEl = document.getElementById("cm-chat-list");
          if (listEl) listEl.scrollTop = listEl.scrollHeight;
        }
      }
    }, 0);

    return `<div class="scr">` +
      `${topBar("community", `<div class="sub-hdr-acts">${idPill}<button type="button" class="iconb" data-a="comm:reload" aria-label="Refresh community" title="Refresh"><svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button></div>`)}` +
      subTabs +
      `<div class="body cm-body${COMM.subtab === "chat" ? " is-chat" : ""}" id="cm-pane">${_commInnerHtml()}</div>` +
      `${navHtml()}` +
    `</div>`;
  }

  /* ---------- Actions ---------- */
  async function _sendChat() {
    const act = commActor();
    if (!act.ready) return openIdentityGate("Join Community Chat", () => _sendChat());
    const inp = document.getElementById("cm-chat-in");
    const raw = (inp ? inp.value : COMM.drafts.chat || "").trim();
    if (!raw) return;
    const body = _serializeMentions(raw, "chat");
    try {
      const payload = { body };
      if (!act.signedIn) { payload.guestId = act.guestId; payload.guestName = act.name; }
      await api("/api/community/chat", payload);
      COMM.drafts.chat = "";
      COMM.mentions.chat.clear();
      if (inp) inp.value = "";
      _closePicker();
      await commRefresh(false);
    } catch (e) {
      toast((e && e.message) || "COULD NOT SEND");
    }
  }

  async function _postAnnounce() {
    const act = commActor();
    if (!act.isAdmin) { toast("ADMIN ACCESS REQUIRED"); return; }
    const inp = document.getElementById("cm-ann-in");
    const raw = (inp ? inp.value : COMM.drafts.announce || "").trim();
    if (!raw) { toast("WRITE AN UPDATE FIRST"); return; }
    const body = _serializeMentions(raw, "announce");
    try {
      await api("/api/community/announce", { body });
      COMM.drafts.announce = "";
      COMM.mentions.announce.clear();
      if (inp) inp.value = "";
      _closePicker();
      toast("ANNOUNCEMENT POSTED");
      await commRefresh(false);
    } catch (e) {
      toast((e && e.message) || "COULD NOT POST");
    }
  }

  function commAction(k, v, el) {
    if (k !== "comm") return false;
    const parts = String(v || "").split(":");
    const cmd = parts[0];

    if (cmd === "tab") {
      COMM.subtab = parts[1] || "updates";
      _closePicker();
      if (S.scr === "community") {
        render();
        if (COMM.subtab === "chat") maybeShowRespectWelcome();
      }
      return true;
    }
    if (cmd === "reload") { commRefresh(false); return true; }
    if (cmd === "join") { openIdentityGate("Join Gradis Community"); return true; }
    if (cmd === "editguest") { openGuestNameModal(); return true; }
    if (cmd === "signin") {
      closeModal();
      if (typeof AC !== "undefined") { AC.back = "community"; AC.view = "signin"; AC.devs = null; }
      scr("acct");
      return true;
    }
    if (cmd === "pick") {
      const key = parts[1];
      const mid = parts.slice(2).join(":");
      _applyMentionPick(key, mid);
      return true;
    }
    if (cmd === "at") {
      const key = parts[1] || "chat";
      const inp = document.querySelector(`[data-cm-mention="${key}"]`);
      if (!inp) return true;
      const pos = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
      const prevCh = pos > 0 ? inp.value[pos - 1] : " ";
      const ins = (/\s/.test(prevCh) ? "@" : " @");
      inp.value = inp.value.slice(0, pos) + ins + inp.value.slice(pos);
      const np = pos + ins.length;
      inp.focus();
      try { inp.setSelectionRange(np, np); } catch (_) {}
      _checkMentionTrigger(inp);
      return true;
    }
    if (cmd === "sendchat") { _sendChat(); return true; }
    if (cmd === "postann") { _postAnnounce(); return true; }
    if (cmd === "delann") {
      const id = parts[1];
      api("/api/community/announce/delete", { id }).then(() => { toast("DELETED"); commRefresh(false); }).catch(e => toast(e.message));
      return true;
    }
    if (cmd === "delchat") {
      const id = parts[1];
      const act = commActor();
      const payload = { id };
      if (!act.signedIn && act.guestId) payload.guestId = act.guestId;
      api("/api/community/chat/delete", payload).then(() => { toast("MESSAGE DELETED"); commRefresh(false); }).catch(e => toast(e.message));
      return true;
    }
    if (cmd === "react") {
      const msgId = parts[1];
      const emoji = decodeURIComponent(parts.slice(2).join(":"));
      const act = commActor();
      const payload = { msgId, emoji };
      if (!act.signedIn) {
        const g = ensureGuestId();
        payload.guestId = g.id;
        if (g.name) payload.guestName = g.name;
      }
      api("/api/community/react", payload).then(() => commRefresh(true)).catch(e => toast(e.message));
      return true;
    }
    if (cmd === "fbk") { COMM.fbKind = parts[1] || "all"; _repaintCommFeed(); return true; }
    if (cmd === "fbst") { COMM.fbStatus = parts[1] || "all"; _repaintCommFeed(); return true; }
    if (cmd === "newfb") { openFeedbackModal(parts[1] || "bug"); return true; }
    if (cmd === "fbmk") {
      const isBug = parts[1] === "bug";
      const hid = document.getElementById("cm-fb-kind");
      if (hid) hid.value = isBug ? "bug" : "idea";
      document.querySelectorAll(".cm-fb-seg button").forEach((b, i) => {
        b.className = (i === 0 && isBug) ? "on bug" : (i === 1 && !isBug) ? "on idea" : "";
      });
      return true;
    }
    if (cmd === "vote") {
      const id = parts[1];
      const act = commActor();
      const payload = { id };
      if (!act.signedIn) {
        const g = ensureGuestId();
        payload.guestId = g.id;
        if (g.name) payload.guestName = g.name;
      }
      api("/api/community/feedback/vote", payload).then(() => commRefresh(true)).catch(e => toast(e.message));
      return true;
    }
    if (cmd === "setst") {
      const id = parts[1], status = parts[2];
      api("/api/community/feedback/status", { id, status }).then(() => {
        toast("STATUS: " + (STATUS_META[status] ? STATUS_META[status].label.toUpperCase() : status));
        commRefresh(true);
      }).catch(e => toast(e.message));
      return true;
    }
    if (cmd === "note") { openAdminNoteModal(parts[1]); return true; }
    if (cmd === "delfb") {
      const id = parts[1];
      const act = commActor();
      const payload = { id };
      if (!act.signedIn && act.guestId) payload.guestId = act.guestId;
      api("/api/community/feedback/delete", payload).then(() => { toast("REMOVED"); commRefresh(false); }).catch(e => toast(e.message));
      return true;
    }
    if (cmd === "thank") {
      const item = COMM.feedback.find(f => f.id === parts[1]);
      if (!item) return true;
      const au = _memberInfo(item.authorId);
      COMM.mentions.announce.set(item.authorId, au.name);
      COMM.drafts.announce = `Huge thanks to @${au.name} for "${item.title}" — your feedback helps make Gradis better for everyone! `;
      COMM.subtab = "updates";
      render();
      setTimeout(() => {
        const ta = document.getElementById("cm-ann-in");
        if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
      }, 60);
      return true;
    }
    return false;
  }

  /* ---------- Delegated Input, Keydown & Form Submit ---------- */
  document.addEventListener("input", e => {
    const t = e.target;
    if (!t || !t.dataset || !t.dataset.cmMention) return;
    const key = t.dataset.cmMention;
    if (key === "chat") COMM.drafts.chat = t.value;
    if (key === "announce") COMM.drafts.announce = t.value;
    _checkMentionTrigger(t);
  });

  document.addEventListener("keydown", e => {
    const t = e.target;
    if (!t || !t.dataset || !t.dataset.cmMention) return;
    if (COMM.picker && COMM.picker.items.length) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        COMM.picker.active = (COMM.picker.active + 1) % COMM.picker.items.length;
        _renderPicker(t);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        COMM.picker.active = (COMM.picker.active - 1 + COMM.picker.items.length) % COMM.picker.items.length;
        _renderPicker(t);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        const pick = COMM.picker.items[COMM.picker.active];
        if (pick) _applyMentionPick(COMM.picker.key, pick.id);
        return;
      }
      if (e.key === "Escape") { _closePicker(); return; }
    }
    if (e.key === "Enter" && t.id === "cm-chat-in" && !e.shiftKey) {
      e.preventDefault();
      _sendChat();
    }
  });

  document.addEventListener("submit", e => {
    const f = e.target.closest && e.target.closest("form[data-f]");
    if (!f) return;
    const kind = f.dataset.f;
    if (kind !== "comm-guest" && kind !== "comm-fb" && kind !== "comm-note") return;
    e.preventDefault();
    const btn = f.querySelector('button[type="submit"]');

    if (kind === "comm-guest") {
      const inp = f.querySelector("#cm-gname");
      const name = (inp ? inp.value : "").trim();
      if (name.length < 2 || name.length > 28) {
        if (typeof ferr === "function") ferr("Please enter a name (2 to 28 characters).");
        return;
      }
      const g = saveGuestName(name);
      const finish = () => {
        closeModal();
        toast("CHATTING AS " + g.name.toUpperCase());
        const cb = COMM.pendingAction;
        COMM.pendingAction = null;
        if (cb) cb();
        else if (S.scr === "community") {
          render();
          if (COMM.subtab === "chat") maybeShowRespectWelcome();
        }
      };
      if (navigator.onLine) {
        busy(btn, async () => {
          try { await api("/api/community/guest", { guestId: g.id, guestName: g.name }); } catch (_) {}
          finish();
          commRefresh(true);
        });
      } else {
        finish();
      }
      return;
    }

    if (kind === "comm-fb") {
      const fk = (f.querySelector("#cm-fb-kind") || {}).value || "idea";
      const title = ((f.querySelector("#cm-fb-title") || {}).value || "").trim();
      const rawBody = ((f.querySelector("#cm-fb-body") || {}).value || "").trim();
      if (title.length < 3) { if (typeof ferr === "function") ferr("Title must be at least 3 characters."); return; }
      const body = _serializeMentions(rawBody, "fb");
      const act = commActor();
      const payload = { kind: fk, title, body };
      if (!act.signedIn) { payload.guestId = act.guestId; payload.guestName = act.name; }
      busy(btn, async () => {
        await api("/api/community/feedback", payload);
        COMM.mentions.fb.clear();
        closeModal();
        toast(fk === "bug" ? "BUG REPORTED ✓" : "IDEA PROPOSED ✓");
        await commRefresh(false);
      });
      return;
    }

    if (kind === "comm-note") {
      const id = (f.querySelector("#cm-note-id") || {}).value || "";
      const status = (f.querySelector("#cm-note-st") || {}).value || "seen";
      const rawNote = ((f.querySelector("#cm-note-txt") || {}).value || "").trim();
      const adminNote = _serializeMentions(rawNote, "note");
      busy(btn, async () => {
        await api("/api/community/feedback/status", { id, status, adminNote });
        COMM.mentions.note.clear();
        closeModal();
        toast("ADMIN NOTE SAVED");
        await commRefresh(true);
      });
    }
  });

  global.COMM = COMM;
  global.commAction = commAction;
  global.commRefresh = commRefresh;
  global.commStopPoll = commStopPoll;
  global.SCR && (global.SCR.community = commScreen);
  global.commScreen = commScreen;
})(window);
