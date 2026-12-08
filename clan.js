/* =====================================================================
   clan.js — CLAN (tối đa 2 thành viên) + CLAN WAR
   Module độc lập, giao tiếp với game.js qua window.GameBridge (giống racing.js / league.js).

   Firebase Realtime Database:
     clans/{clanId}                 { name, tag, avatar, code, leader, createdAt, members:{uid:{name,joinedAt}}, warId?, queueKey?, rankCycle?, casualDay?, casualCount? }
     clanCodes/{CODE}               clanId            (tra cứu Mã mời)
     userClan/{uid}                 clanId            (mỗi người chỉ ở 1 Clan)
     clanLeaderboard/{clanId}     { name,tag,avatar,points,wins,bestTotal,npc? }
     userWarRewards/{uid}/{warId}   { warId,mode,outcome,crystal,token,eloDelta,myScore,oppScore,oppName,finishedAt,claimed? }
     clanWarQueue/casual|rank_{cycle}/{clanId}  { clanId,name,tag,avatar,cycle,queuedAt,status:'waiting'|'matched',warId?,matchedAt?,opponentId?,npc? }
     clanWars/{warId}               { cycle,startedAt,endsAt,status,pool[3],sides{A,B},players{uid:{...}},bots{..}?,result?,claimed{uid:true} }

   Lịch: chu kỳ 48h tính từ 2026-12-07T00:00:00+07:00, 24h đầu mở tìm trận, 24h sau nghỉ.
   Trận: 6 giờ kể từ lúc ghép cặp. Chờ quá 3 giờ (hoặc sắp hết 24h mở) → ghép Clan NPC.
   ===================================================================== */
(() => {
  'use strict';

  // ---------------------------------------------------------------------
  // Cấu hình
  // ---------------------------------------------------------------------
  const HOUR = 3600 * 1000;
  const CFG = {
    T0: Date.parse('2026-12-07T00:00:00+07:00'),   // mốc chu kỳ 0 (mở War ngay hôm nay)
    CYCLE_MS: 48 * HOUR,                           // 2 ngày / đợt
    REG_MS: 24 * HOUR,                             // 24h đầu mở đăng ký / tìm trận
    NPC_WAIT_MS: 3 * HOUR,                         // chờ quá 3h → ghép Clan NPC
    NPC_BEFORE_END_MS: 10 * 60 * 1000,             // hoặc còn <= 10 phút là hết giờ mở tìm trận
    POOL_SIZE: 3,                                  // 3 nhân vật bốc ngẫu nhiên cho mỗi trận
    ACTIVE_STALE_MS: 45 * 60 * 1000,               // cờ "đang chạy" quá 45 phút coi như bị bỏ dở
    SYNC_MS: 6000,                                 // đẩy điểm đang chạy lên Firebase mỗi 6s (chống F5 mất điểm)
    POLL_MS: 15000,                                // tần suất thử ghép cặp khi đang chờ
    NAME_MAX: 16,
    CASUAL_NPC_MS: 25000,
    CASUAL_DAILY: 12,
    MODES: {
      casual: { label: 'ĐÁNH THƯỜNG', WAR_MS: HOUR / 2, LIVES: 2, NPC_SCORE: [5000, 15000], ELO_MULT: 1,
        REWARD: { win: { crystal: 25, token: 0 }, draw: { crystal: 10, token: 0 }, lose: { crystal: 5, token: 0 } } },
      rank: { label: 'ĐÁNH RANK', WAR_MS: 6 * HOUR, LIVES: 3, NPC_SCORE: [8000, 24000], ELO_MULT: 2,
        REWARD: { win: { crystal: 125, token: 100 }, draw: { crystal: 60, token: 40 }, lose: { crystal: 25, token: 20 } } }
    }
  };
  const warMode = (w) => CFG.MODES[w && w.mode] || CFG.MODES.rank;
  const rwText = (r) => '💎 ' + r.crystal + (r.token ? ' + 🎖 ' + r.token : '');
  const vnDay = (t) => new Date(t + 7 * HOUR).toISOString().slice(0, 10);
  const casualUsed = (c) => (c && c.casualDay === vnDay(now()) ? c.casualCount || 0 : 0);
  const npc = (id, tag, name, avatar, points, wins, bestTotal) => ({ id, tag, name, avatar, points, wins, bestTotal, npc: true });
  const NPC_CLANS = [
    npc('npc_clan_ne', 'NE', 'Hội Chạy Né', 'duy', 30, 1, 9500),
    npc('npc_clan_333', '333', 'Băng Bia 333', 'trong', 90, 3, 16500),
    npc('npc_clan_quat', 'QUAT', 'Liên Minh Quất', 'murat', 180, 6, 24000),
    npc('npc_clan_chan', 'CHAN', 'Biệt Đội Chan Pa', 'duyquandoi', 300, 10, 32000),
    npc('npc_clan_sonu', 'SONU', 'Hội Sò Nui', 'ryomen', 450, 15, 42000)
  ];
  function eloDelta(my, opp, out, mult) {
    const d = (my || 0) - (opp || 0);
    const band = d <= -150 ? 0 : d <= -50 ? 1 : d < 50 ? 2 : d < 150 ? 3 : 4;
    const v = out === 'win' ? [40, 35, 30, 24, 18][band]
      : out === 'draw' ? [15, 12, 10, 5, 0][band]
      : -(d >= 150 ? 25 : d >= 50 ? 18 : d > -50 ? 12 : d > -150 ? 8 : 5);
    return v * mult;
  }
  const TOKEN_ICON = '🎖';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const LS_RUN = 'duyMapChayDiClanWarRun';          // dấu vết ván War đang chạy (khôi phục sau F5)

  // ---------------------------------------------------------------------
  // Tiện ích
  // ---------------------------------------------------------------------
  const GB = () => window.GameBridge;
  const chars = () => (GB() && GB().characters) || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtNum = (n) => Math.floor(Number(n) || 0).toLocaleString('vi-VN');
  const arr = (v) => (Array.isArray(v) ? v.filter(Boolean) : (v && typeof v === 'object' ? Object.values(v) : []));
  const toast = (m) => { try { GB().showToast(m); } catch (_) { /* chưa sẵn sàng */ } };
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  function fmtClock(ms) {
    ms = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(ms / 86400), h = Math.floor((ms % 86400) / 3600), m = Math.floor((ms % 3600) / 60), s = ms % 60;
    const p = (n) => String(n).padStart(2, '0');
    return (d > 0 ? d + 'n ' : '') + p(h) + ':' + p(m) + ':' + p(s);
  }
  function fmtDate(ms) {
    try { return new Date(ms).toLocaleString('vi-VN', { hour12: false, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
    catch (_) { return new Date(ms).toISOString(); }
  }
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pickSeeded(list, n, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, Math.min(n, a.length));
  }
  const genCode = () => { let s = ''; for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]; return s; };

  // ---------------------------------------------------------------------
  // Thời gian máy chủ
  // ---------------------------------------------------------------------
  let serverOffset = 0;
  const now = () => Date.now() + serverOffset;

  // ---------------------------------------------------------------------
  // Chu kỳ War
  // ---------------------------------------------------------------------
  function cycleAt(idx) {
    const start = CFG.T0 + idx * CFG.CYCLE_MS;
    return { idx, start, regEnd: start + CFG.REG_MS, next: start + CFG.CYCLE_MS };
  }
  function cycleInfo(t) {
    if (t < CFG.T0) return Object.assign(cycleAt(-1), { open: false, opensAt: CFG.T0 });
    const c = cycleAt(Math.floor((t - CFG.T0) / CFG.CYCLE_MS));
    c.open = t < c.regEnd;
    c.opensAt = c.open ? c.start : c.next;
    return c;
  }
  const makeWarId = (cycle, a, b) => cycle + '_' + [a, b].sort().join('_');

  // ---------------------------------------------------------------------
  // Logic thuần (dễ kiểm thử): ghép hàng chờ / bắt đầu mạng / kết thúc trận / điểm
  // ---------------------------------------------------------------------
  /** Biến đổi nguyên node clanWarQueue/{cycle}. Trả { q, outcome } hoặc null (hủy). */
  function queueTransform(q, o) {
    // o: { myId, meInfo, cycleIdx, enqueue, t }
    const casual = o.mode === 'casual';
    const regEnd = casual ? 0 : cycleAt(o.cycleIdx).regEnd;
    let fresh = false;
    q = q ? clone(q) : {};
    let mine = q[o.myId];
    if (!mine || (casual && o.enqueue && mine.status === 'matched' && mine.warId === o.doneWarId)) {
      fresh = true;
      if (!o.enqueue) return null;
      mine = q[o.myId] = Object.assign({}, o.meInfo, { mode: o.mode, cycle: o.cycleIdx, queuedAt: o.t, status: 'waiting' });
    }
    if (casual && mine.status === 'waiting' && o.t - (mine.queuedAt || 0) > 40000) {
      if (o.enqueue) mine.queuedAt = o.t;
      else { delete q[o.myId]; return { q, outcome: { type: 'expired', entry: mine } }; }
    }
    if (mine.status === 'matched') return { q, outcome: { type: 'matched', entry: mine } };

    const opp = Object.values(q)
      .filter((e) => e && e.clanId !== o.myId && e.status === 'waiting' && (!casual || o.t - (e.queuedAt || 0) <= 40000))
      .sort((a, b) => (a.queuedAt || 0) - (b.queuedAt || 0))[0];
    if (opp) {
      const warId = makeWarId(casual ? 'c' + o.t : o.cycleIdx, o.myId, opp.clanId);
      Object.assign(mine, { status: 'matched', warId, matchedAt: o.t, opponentId: opp.clanId, npc: false });
      q[opp.clanId] = Object.assign({}, opp, { status: 'matched', warId, matchedAt: o.t, opponentId: o.myId, npc: false });
      return { q, outcome: { type: 'real', entry: mine, fresh } };
    }
    if (casual ? o.t - mine.queuedAt >= CFG.CASUAL_NPC_MS : (o.t - mine.queuedAt >= CFG.NPC_WAIT_MS || o.t >= regEnd - CFG.NPC_BEFORE_END_MS)) {
      Object.assign(mine, { status: 'matched', warId: (casual ? 'c' + o.t : o.cycleIdx) + '_' + o.myId + '_npc', matchedAt: o.t, opponentId: null, npc: true });
      return { q, outcome: { type: 'npc', entry: mine, fresh } };
    }
    return { q, outcome: { type: 'waiting', entry: mine, fresh } };
  }

  /** Trừ 1 mạng của người chơi. Trả bản ghi mới hoặc undefined nếu không được phép. */
  function startTransform(p, t, war) {
    if (!p) return undefined;
    if (!war || war.status !== 'running' || t >= war.endsAt) return undefined;
    if ((p.lives || 0) <= 0) return undefined;
    const stale = p.active && (t - (p.activeAt || 0)) > CFG.ACTIVE_STALE_MS;
    if (p.active && !stale) return undefined;
    const n = clone(p);
    n.lives = (p.lives || 0) - 1;
    n.runs = (p.runs || 0) + 1;
    n.active = true;
    n.activeAt = t;
    return n;
  }

  function botState(bot, t) {
    const rev = arr(bot.schedule).filter((s) => s.at <= t);
    return { revealed: rev.length, lives: arr(bot.schedule).length - rev.length, best: rev.reduce((m, s) => Math.max(m, Number(s.score) || 0), 0) };
  }
  function sideTotals(war, t) {
    const tt = Math.min(t, war.endsAt);
    const tot = { A: 0, B: 0 };
    Object.values(war.players || {}).forEach((p) => { if (p && tot[p.side] != null) tot[p.side] += Number(p.best) || 0; });
    Object.values(war.bots || {}).forEach((b) => { if (b && tot[b.side] != null) tot[b.side] += botState(b, tt).best; });
    return tot;
  }
  function warAllDone(war, t) {
    const humans = Object.values(war.players || {});
    if (!humans.length) return false;
    const humansDone = humans.every((p) => (p.lives || 0) <= 0 && !(p.active && (t - (p.activeAt || 0)) < CFG.ACTIVE_STALE_MS));
    const botsDone = Object.values(war.bots || {}).every((b) => arr(b.schedule).every((s) => s.at <= t));
    return humansDone && botsDone;
  }
  const decide = (tot) => (tot.A > tot.B ? 'A' : (tot.B > tot.A ? 'B' : 'draw'));
  function finalizeTransform(w, t) {
    if (!w || w.status !== 'running') return undefined;
    if (!(t >= w.endsAt || warAllDone(w, t))) return undefined;
    const n = clone(w);
    const tt = Math.min(t, w.endsAt);
    const tot = sideTotals(w, tt);
    n.status = 'finished';
    n.finishedAt = tt;
    const win = decide(tot), e = w.eloSnapshot || {}, m = warMode(w).ELO_MULT;
    const out = (side) => (win === 'draw' ? 'draw' : win === side ? 'win' : 'lose');
    n.result = { winner: win, A: tot.A, B: tot.B, eloDelta: { A: eloDelta(e.A, e.B, out('A'), m), B: eloDelta(e.B, e.A, out('B'), m) } };
    return n;
  }

  // ---------------------------------------------------------------------
  // Dựng phòng War (xác định theo warId → ai tạo cũng ra cùng nội dung)
  // ---------------------------------------------------------------------
  function makeBots(rng, startedAt, M) {
    let npcs = [];
    try { npcs = (GB().lbNpcs || []).slice(); } catch (_) { /* không có */ }
    const fallback = [{ id: 'npc_bot_a', name: 'Bot Chan Pa', char: 'duy' }, { id: 'npc_bot_b', name: 'Bot Sét', char: 'trong' }];
    while (npcs.length < 2) npcs.push(fallback[npcs.length]);
    const two = pickSeeded(npcs, 2, rng);
    const bots = {};
    two.forEach((n, b) => {
      const skill = 0.9 + rng() * 0.2;
      const schedule = [];
      for (let j = 0; j < M.LIVES; j++) {
        // rải đều 3 mạng của 2 bot trong 6 giờ (khoảng 12% → 92% thời lượng trận)
        const f = 0.12 + 0.80 * ((j * 2 + b) + 0.5) / (M.LIVES * 2) + (rng() - 0.5) * 0.05;
        const base = M.NPC_SCORE[0] + rng() * (M.NPC_SCORE[1] - M.NPC_SCORE[0]);
        schedule.push({ at: Math.round(startedAt + f * M.WAR_MS), score: Math.round(base * skill) });
      }
      bots['bot' + b] = { side: 'B', name: n.name, char: n.char || 'duy', schedule };
    });
    return bots;
  }
  function buildWarDoc(warId, cycle, matchedAt, clanA, clanB, mode, npcClan, pts) {
    const M = CFG.MODES[mode] || CFG.MODES.rank;
    // clanA / clanB: { id, name, tag, avatar, members } — clanB = null → Clan NPC
    const rng = mulberry32(hashStr(warId));
    const pool = pickSeeded(Object.keys(chars()), CFG.POOL_SIZE, rng);
    const doc = { cycle, startedAt: matchedAt, endsAt: matchedAt + M.WAR_MS, mode: mode || 'rank', status: 'running', pool, sides: {}, players: {} };
    const put = (side, c) => {
      doc.sides[side] = { clanId: c.id, name: c.name, tag: c.tag, avatar: c.avatar };
      Object.keys(c.members || {}).forEach((uid) => {
        doc.players[uid] = { side, name: c.members[uid].name || 'Runner', lives: M.LIVES, best: 0, runs: 0, active: false, activeAt: 0 };
      });
    };
    if (clanB) {
      const [a, b] = clanA.id < clanB.id ? [clanA, clanB] : [clanB, clanA];   // A = id nhỏ hơn → xác định
      put('A', a); put('B', b);
    } else {
      put('A', clanA);
      doc.bots = makeBots(rng, matchedAt, M);
      const n = npcClan || NPC_CLANS[hashStr(warId) % NPC_CLANS.length];
      doc.sides.B = { clanId: n.id, name: n.name, tag: n.tag, avatar: n.avatar, npc: true };
    }
    const p = pts || {};
    doc.eloSnapshot = { A: p[doc.sides.A.clanId] || 0, B: p[doc.sides.B.clanId] || 0 };
    return doc;
  }

  // ---------------------------------------------------------------------
  // Trạng thái
  // ---------------------------------------------------------------------
  const S = {
    db: null, uid: '', clanId: null, clan: null, warId: null, war: null, queue: null, queuePath: null,
    view: 'none', tab: 'create', form: { name: '', tag: '', avatar: 'duy', code: '' },
    showAv: false, confirm: null, confirmTimer: 0, pick: null, busy: false, starting: false,
    runActive: false, run: null, hudTimer: 0, syncTimer: 0, ensuring: null, warHtml: '',
    listeners: {}, lastMaint: 0, lastPoll: 0, btn: null
  };

  function listen(slot, ref, cb) {
    unlisten(slot);
    const h = ref.on('value', cb, (err) => console.warn('[clan] listener', slot, err));
    S.listeners[slot] = { ref, h };
  }
  function unlisten(slot) {
    const l = S.listeners[slot];
    if (l) { try { l.ref.off('value', l.h); } catch (_) { /* bỏ qua */ } delete S.listeners[slot]; }
  }
  const memberIds = () => Object.keys((S.clan && S.clan.members) || {});
  const isLeader = () => !!(S.clan && S.clan.leader === S.uid);
  const myPlayer = () => (S.war && S.war.players && S.war.players[S.uid]) || null;
  const warRunning = () => !!(S.war && S.war.status === 'running');
  

  // ---------------------------------------------------------------------
  // Lắng nghe dữ liệu
  // ---------------------------------------------------------------------
  function attachUser() {
    listen('user', S.db.ref('userClan/' + S.uid), (snap) => {
      const id = snap.val() || null;
      const first = !S.userLoaded;
      S.userLoaded = true;
      if (id === S.clanId) { if (first) lbmRender(); return; }
      S.clanId = id;
      lbmRender();
      unlisten('clan'); unlisten('war'); unlisten('queue');
      S.clan = null; S.war = null; S.warId = null; S.queue = null; S.queuePath = null;
      if (id) attachClan(id);
      else { S.showAv = false; S.confirm = null; renderBody(); updateDot(); }
    });
  }
  function attachClan(id) {
    listen('clan', S.db.ref('clans/' + id), (snap) => {
      const c = snap.val();
      if (!c) {   // Clan đã bị giải tán
        if (S.clanId === id) {
          S.db.ref('userClan/' + S.uid).transaction((v) => (v === id ? null : undefined)).catch(() => {});
          toast('Clan đã bị giải tán.');
        }
        return;
      }
      S.clan = c;
      if (typeof c.queueCycle === 'number') migrateQueue(id, c).catch((err) => console.warn('[clan] migrate', err));
      seedLb(id, { name: c.name, tag: c.tag, avatar: c.avatar, points: 0, wins: 0, bestTotal: 0 });
      const wid = c.warId || null;
      if (wid !== S.warId) { S.warId = wid; attachWar(); }
      syncQueueListener();
      checkPairing();
      renderBody();
      updateDot();
    });
  }
  function seedLb(id, data) {
    S.db.ref('clanLeaderboard/' + id).transaction((v) => (v === null ? data : undefined)).catch((e) => console.warn('[clan] lb', e));
  }
  function lbHtml() {
    const list = Object.keys(S.lb || {}).map((id) => Object.assign({ id }, S.lb[id]))
      .sort((a, b) => (b.points || 0) - (a.points || 0) || (b.wins || 0) - (a.wins || 0) || (b.bestTotal || 0) - (a.bestTotal || 0)).slice(0, 30);
    return '<div class="cl-box">' + (list.map((e, i) => '<div class="cl-row ' + (e.id === S.clanId ? 'me' : '') + '"><b>#' + (i + 1) + '</b><img src="' + esc(avatarImg(e.avatar)) + '" alt="" style="width:28px;height:28px;object-fit:contain">' +
      '<span class="nm">[' + esc(e.tag) + '] ' + esc(e.name) + '<br><small>' + (e.wins || 0) + ' thắng · kỷ lục ' + fmtNum(e.bestTotal) + 'm</small></span><b>' + fmtNum(e.points) + ' Đ</b></div>').join('') || '<p class="cl-note">Đang tải…</p>') + '</div>';
  }
  const tabs = (items, on) => '<div class="cl-tabs">' + items.map((x) => '<button type="button" class="card-btn ' + (on === x[0] ? 'upgrade' : 'select') + '" data-act="tab" data-t="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  async function migrateQueue(id, c) {
    if (S.migrating) return;
    S.migrating = true;
    try {
      const ref = S.db.ref('clanWarQueue/' + c.queueCycle + '/' + id);
      const old = (await ref.once('value')).val();
      if (old && old.status === 'matched') {
        if (c.warId !== old.warId) await ensureWarDoc(old);
        await S.db.ref('clans/' + id + '/rankCycle').set(c.queueCycle);
      } else if (old) await ref.remove();
      await S.db.ref('clans/' + id + '/queueCycle').remove();
    } finally { S.migrating = false; }
  }
  function attachWar() {
    if (!S.warId) { unlisten('war'); S.war = null; renderWarPanel(true); return; }
    listen('war', S.db.ref('clanWars/' + S.warId), (snap) => {
      S.war = snap.val();
      if (S.war && S.pick && S.war.pool && S.war.pool.indexOf(S.pick) < 0) S.pick = null;
      maybeFinalize();
      renderWarPanel();
      updateDot();
    });
  }
  function syncQueueListener() {
    if (!S.clan) return;
    const key = S.clan.queueKey || 'rank_' + cycleInfo(now()).idx;
    const path = 'clanWarQueue/' + key + '/' + S.clanId;
    if (path === S.queuePath) return;
    S.queuePath = path;
    S.queue = null;
    listen('queue', S.db.ref(path), (snap) => {
      S.queue = snap.val();
      checkPairing();
      renderWarPanel();
      updateDot();
    });
  }

  // ---------------------------------------------------------------------
  // Tạo phòng War khi ghép cặp xong (idempotent — cả 2 Clan đều có thể gọi)
  // ---------------------------------------------------------------------
  function checkPairing() {
    const q = S.queue;
    if (!q || q.status !== 'matched' || !S.clan || !q.warId) return;
    if (S.clan.warId === q.warId) return;
    if (S.ensuring === q.warId) return;
    S.ensuring = q.warId;
    ensureWarDoc(q)
      .catch((err) => console.warn('[clan] ensureWarDoc', err))
      .then(() => { S.ensuring = null; });
  }
  async function ensureWarDoc(q) {
    const warId = q.warId;
    const exist = await S.db.ref('clanWars/' + warId).once('value');
    if (!exist.exists()) {
      const mineSnap = await S.db.ref('clans/' + S.clanId).once('value');
      const mine = Object.assign({ id: S.clanId }, mineSnap.val());
      let opp = null;
      if (!q.npc && q.opponentId) {
        const oSnap = await S.db.ref('clans/' + q.opponentId).once('value');
        if (!oSnap.exists()) throw new Error('opponent clan missing');
        opp = Object.assign({ id: q.opponentId }, oSnap.val());
      }
      const npcClan = opp ? null : NPC_CLANS[Math.floor(Math.random() * NPC_CLANS.length)];
      const pts = {};
      for (const id of [S.clanId, opp ? opp.id : npcClan.id]) pts[id] = (await S.db.ref('clanLeaderboard/' + id + '/points').once('value')).val() || 0;
      const doc = buildWarDoc(warId, q.cycle, q.matchedAt, mine, opp, q.mode, npcClan, pts);
      await S.db.ref('clanWars/' + warId).transaction((cur) => (cur === null ? doc : undefined));
    }
    const upd = {};
    upd['clans/' + S.clanId + '/warId'] = warId;
    if (!q.npc && q.opponentId) upd['clans/' + q.opponentId + '/warId'] = warId;
    if (q.mode !== 'casual') [S.clanId, q.opponentId].forEach((id) => { if (id) upd['clans/' + id + '/rankCycle'] = q.cycle; });
    await S.db.ref().update(upd);
  }

  // ---------------------------------------------------------------------
  // Tìm trận / hủy / thử ghép
  // ---------------------------------------------------------------------
  const queuePathOf = (mode, cycle) => 'clanWarQueue/' + (mode === 'casual' ? 'casual' : 'rank_' + cycle);
  function queueTx(mode, cycleIdx, enqueue) {
    const myId = S.clanId;
    const meInfo = { clanId: myId, name: S.clan.name, tag: S.clan.tag, avatar: S.clan.avatar };
    const doneWarId = S.clan.warId || null;
    let result = null;
    return S.db.ref(queuePathOf(mode, cycleIdx)).transaction((q) => {
      result = queueTransform(q, { myId, meInfo, mode, cycleIdx, enqueue, doneWarId, t: now() });
      if (!result) return q === null ? null : undefined;
      return result.q;
    }).then((res) => ({ committed: res.committed, outcome: res.committed && result ? result.outcome : null }));
  }
  function bumpCasual(day, step) {
    return S.db.ref('clans/' + S.clanId).transaction((c) => {
      if (c === null) return null;
      const used = c.casualDay === day ? c.casualCount || 0 : 0;
      return Object.assign({}, c, { casualDay: day, casualCount: Math.max(0, used + step) });
    });
  }
  async function findMatch(mode) {
    if (S.busy || !S.clan) return;
    const casual = mode === 'casual', cur = cycleInfo(now());
    if (warRunning() || (S.clan.warId && !S.war)) return toast('Clan đang trong trận War.');
    try { await postRewards(S.warId, S.war); } catch (_) { return toast('Chưa lưu được thưởng trận trước, thử lại nhé.'); }
    if (casual && casualUsed(S.clan) >= CFG.CASUAL_DAILY) return toast('Hết lượt Đánh Thường hôm nay.');
    if (!casual && (!cur.open || memberIds().length < 2 || S.clan.rankCycle === cur.idx)) return toast('Chưa đủ điều kiện Đánh Rank.');
    S.busy = true;
    try {
      const r = await queueTx(mode, cur.idx, true);
      const o = r.outcome;
      if (o) {
        if (casual && o.fresh) await bumpCasual(vnDay(now()), 1);
        await S.db.ref('clans/' + S.clanId + '/queueKey').set(casual ? 'casual' : 'rank_' + cur.idx);
        if (o.type === 'waiting') { toast('Đang tìm đối thủ…'); if (casual) setTimeout(pollMatch, CFG.CASUAL_NPC_MS + 300); }
        else toast('ĐÃ GHÉP CẶP — vào War thôi!');
      }
    } catch (err) { console.warn('[clan] findMatch', err); toast('Không tìm trận được, thử lại nhé.'); }
    S.busy = false;
  }
  async function cancelQueue() {
    if (S.busy || !S.clan || !S.queue || S.queue.status !== 'waiting') return;
    S.busy = true;
    try {
      const mine = S.queue;
      let removed = false;
      const r = await S.db.ref(queuePathOf(mine.mode, mine.cycle)).transaction((q) => {
        removed = false;
        if (q === null) return null;
        if (!q[S.clanId] || q[S.clanId].status !== 'waiting') return undefined;
        const n = clone(q); delete n[S.clanId]; removed = true;
        return Object.keys(n).length ? n : null;
      });
      if (r.committed && removed) {
        if (mine.mode === 'casual') await bumpCasual(vnDay(mine.queuedAt), -1);
        await S.db.ref('clans/' + S.clanId + '/queueKey').remove();
        toast('Đã hủy tìm trận.');
      }
    } catch (err) { console.warn('[clan] cancelQueue', err); toast('Không hủy được, thử lại nhé.'); }
    S.busy = false;
  }
  async function pollMatch() {
    if (!S.clan || !S.queue || S.queue.status !== 'waiting' || S.busy) return;
    try {
      const o = (await queueTx(S.queue.mode, S.queue.cycle, false)).outcome;
      if (o && o.type === 'expired') {
        await bumpCasual(vnDay(o.entry.queuedAt), -1);
        await S.db.ref('clans/' + S.clanId + '/queueKey').remove();
        toast('Lượt tìm trận cũ đã hết hạn — đã hoàn lượt, hãy tìm lại.');
      }
    } catch (err) { console.warn('[clan] poll', err); }
  }

  // ---------------------------------------------------------------------
  // Kết thúc trận + nhận thưởng
  // ---------------------------------------------------------------------
  async function applyElo() {
    const w = S.war, warId = S.warId;
    if (!w || w.status !== 'finished' || w.eloApplied || !w.result || !w.result.eloDelta) return;
    const f = await S.db.ref('clanWars/' + warId + '/eloApplied').transaction((v) => (v ? undefined : true));
    if (!f.committed) return;
    await Promise.all(['A', 'B'].map((side) => S.db.ref('clanLeaderboard/' + w.sides[side].clanId).transaction((e) => (e === null ? null : Object.assign({}, e, {
      points: Math.max(0, (e.points || 0) + w.result.eloDelta[side]),
      wins: (e.wins || 0) + (w.result.winner === side ? 1 : 0),
      bestTotal: Math.max(e.bestTotal || 0, w.result[side] || 0)
    })))));
  }
  function maybeFinalize() {
    applyElo().catch((err) => console.warn('[clan] elo', err));
    postRewards(S.warId, S.war).catch((err) => console.warn('[clan] rewards', err));
    if (!S.war || S.war.status !== 'running' || !S.warId) return;
    const t = now();
    if (!finalizeTransform(S.war, t)) return;
    const warId = S.warId;
    S.db.ref('clanWars/' + warId).transaction((w) => {
      if (w === null) return null;
      return finalizeTransform(w, now());
    }).catch((err) => console.warn('[clan] finalize', err));
  }
  function outcomeFor(war) {
    const me = war.players && war.players[S.uid];
    if (!me || !war.result) return null;
    if (war.result.winner === 'draw') return 'draw';
    return war.result.winner === me.side ? 'win' : 'lose';
  }
  function rewardEntry(warId, war, uid) {
    const side = war.players[uid].side, opp = side === 'A' ? 'B' : 'A', res = war.result;
    const outcome = res.winner === 'draw' ? 'draw' : res.winner === side ? 'win' : 'lose';
    const rw = warMode(war).REWARD[outcome];
    return { warId, mode: war.mode || 'rank', outcome, crystal: rw.crystal, token: rw.token,
      eloDelta: (res.eloDelta && res.eloDelta[side]) || 0, myScore: res[side] || 0, oppScore: res[opp] || 0,
      oppName: (war.sides[opp] || {}).name || '', finishedAt: war.finishedAt || war.endsAt };
  }
  function postRewards(warId, war) {
    if (!war || war.status !== 'finished' || !war.result) return Promise.resolve();
    return Promise.all(Object.keys(war.players || {}).filter((u) => !(war.claimed && war.claimed[u])).map((u) =>
      S.db.ref('userWarRewards/' + u + '/' + warId).transaction((v) => (v === null ? rewardEntry(warId, war, u) : undefined))));
  }
  const pending = () => Object.values(S.rewards || {}).filter((r) => r && !r.claimed).sort((a, b) => b.finishedAt - a.finishedAt);
  function rewardsHtml() {
    const list = pending();
    if (!list.length) return '';
    const btn = (act, k, label) => '<button type="button" class="card-btn upgrade cl-small" data-act="' + act + '" data-k="' + esc(k) + '">' + label + '</button>';
    return '<div class="cl-box"><div class="cl-war-top"><span>🎁 THƯỞNG CHỜ NHẬN (' + list.length + ')</span>' + (list.length > 1 ? btn('claim-all', '', 'NHẬN TẤT CẢ') : '') + '</div>' +
      '<div style="max-height:180px;overflow:auto">' + list.map((r) => '<div class="cl-row"><span class="nm">' + (r.outcome === 'win' ? '🏆' : r.outcome === 'draw' ? '🤝' : '💔') + ' ' + esc(r.oppName) +
        '<br><small>' + (CFG.MODES[r.mode] || CFG.MODES.rank).label + ' · ' + fmtNum(r.myScore) + 'm–' + fmtNum(r.oppScore) + 'm · Elo ' + (r.eloDelta > 0 ? '+' : '') + r.eloDelta + '<br>' + rwText(r) + '</small></span>' +
        btn('claim', r.warId, 'NHẬN THƯỞNG') + '</div>').join('') + '</div></div>';
  }
  async function claimRewards(list) {
    if (S.busy || !list.length) return;
    S.busy = true;
    let crystal = 0, token = 0;
    try {
      for (const r of list) {
        const res = await S.db.ref('clanWars/' + r.warId + '/claimed/' + S.uid).transaction((c) => (c ? undefined : true));
        if (res.committed) {
          GB().addReward(r.crystal, 0);
          if (r.token && GB().addClanTokens) GB().addClanTokens(r.token);
          crystal += r.crystal; token += r.token;
        }
        await S.db.ref('userWarRewards/' + S.uid + '/' + r.warId + '/claimed').set(true);
      }
    } catch (err) { console.warn('[clan] claim', err); toast('Chưa nhận hết thưởng, thử lại nhé.'); }
    if (crystal || token) {
      try { GB().playUiSound && GB().playUiSound('claim'); } catch (_) { /* âm thanh tùy chọn */ }
      toast('ĐÃ NHẬN ' + rwText({ crystal, token }));
    }
    S.busy = false;
    renderBody(); updateDot();
  }

  // ---------------------------------------------------------------------
  // Xuất phát một mạng War
  // ---------------------------------------------------------------------
  async function startWarRun() {
    if (S.starting || S.runActive || !S.war) return;
    const war = S.war;
    if (war.status !== 'running') return toast('Trận War đã kết thúc.');
    if (now() >= war.endsAt) { maybeFinalize(); return toast('Trận War đã hết giờ.'); }
    const key = S.pick;
    if (!key || (war.pool || []).indexOf(key) < 0) return toast('Hãy chọn 1 trong 3 nhân vật của trận War.');
    const me = myPlayer();
    if (!me) return toast('Bạn không có tên trong danh sách thi đấu của trận này.');
    if ((me.lives || 0) <= 0) return toast('Bạn đã hết mạng.');

    S.starting = true;
    let started = null;
    try {
      // Trừ mạng NGAY bằng transaction → F5 / thoát giữa chừng cũng không hoàn mạng
      const r = await S.db.ref('clanWars/' + S.warId + '/players/' + S.uid).transaction((p) => {
        if (p === null) return null;
        return startTransform(p, now(), S.war);
      });
      const val = r.snapshot && r.snapshot.val();
      if (r.committed && val && val.active) started = val;
    } catch (err) { console.warn('[clan] start', err); }

    if (!started) {
      S.starting = false;
      return toast('Không thể xuất phát (hết mạng, đang chạy ở thiết bị khác hoặc hết giờ).');
    }
    try { localStorage.setItem(LS_RUN, JSON.stringify({ warId: S.warId, at: Date.now() })); } catch (_) { /* storage tắt */ }
    S.run = { warId: S.warId, life: started.runs, synced: 0 };
    S.runActive = true;

    const ok = await GB().clanWarEnter(key);   // ép Lv4 + tắt Skin S+ + khóa Pet / vật phẩm
    S.starting = false;
    if (!ok) { await finishRun(0); return toast('Không nạp được nhân vật War (đã trừ 1 mạng).'); }

    GB().closeModal();
    GB().startGame('score');
    showHud(true);
    clearInterval(S.hudTimer); clearInterval(S.syncTimer);
    S.hudTimer = setInterval(updateHud, 400);
    S.syncTimer = setInterval(syncProgress, CFG.SYNC_MS);
    updateHud();
  }

  function syncProgress() {
    if (!S.runActive || !GB() || GB().state !== 'running') return;
    const sc = Math.floor(GB().score);
    if (sc <= S.run.synced) return;
    S.run.synced = sc;
    pushBest(sc, false);
  }
  function pushBest(score, release) {
    if (!S.db || !S.run) return Promise.resolve();
    return S.db.ref('clanWars/' + S.run.warId).transaction((w) => {
      if (w === null) return null;
      if (!w || w.status !== 'running' || !w.players || !w.players[S.uid]) return undefined;
      const n = clone(w);
      const p = n.players[S.uid];
      p.best = Math.max(Number(p.best) || 0, score);
      if (release) { p.active = false; p.activeAt = 0; }
      return n;
    }).catch((err) => console.warn('[clan] pushBest', err));
  }
  async function finishRun(score) {
    if (!S.runActive) return;
    S.runActive = false;
    clearInterval(S.hudTimer); clearInterval(S.syncTimer);
    showHud(false);
    try { GB().clanWarExit(); } catch (err) { console.warn('[clan] exit', err); }   // khôi phục nhân vật / nâng cấp / Skin / Pet NGAY (trước mọi await)
    const warId = S.run && S.run.warId;
    const sc = Math.max(0, Math.floor(score || 0));
    try {
      // Nhả cờ "đang chạy" kể cả khi trận đã kết thúc (chỉ ghi điểm nếu trận còn chạy)
      await S.db.ref('clanWars/' + warId + '/players/' + S.uid).transaction((p) => {
        if (p === null) return null;
        const n = clone(p);
        n.active = false; n.activeAt = 0;
        return n;
      });
      if (sc > 0) await pushBest(sc, true);
    } catch (err) { console.warn('[clan] finishRun', err); }
    try { localStorage.removeItem(LS_RUN); } catch (_) { /* storage tắt */ }
    S.run = null;
    maybeFinalize();
  }
  /** game.js → endGame(): người chơi hết giáp / rơi hố trong ván War */
  function onRunEnd(score) {
    if (!S.runActive) { try { GB().clanWarExit(); } catch (_) { /* bỏ qua */ } return; }
    const sc = Math.floor(score);
    try { GB().state = 'over'; GB().screenShake = 0.22; GB().playTone(110, 0.16, 'sawtooth', 0.04); } catch (_) { /* hiệu ứng tùy chọn */ }
    setTimeout(async () => {
      await finishRun(sc);
      GB().toLobby(false);
      toast('Ván War: ' + fmtNum(sc) + 'm — điểm cao nhất của bạn được tính cho Clan.');
      open();
    }, 700);
  }
  /** game.js → toLobby() khi đang ở ván War (Pause → Về sảnh): chốt điểm hiện tại */
  function onAbort(score) {
    if (!S.runActive) return;
    finishRun(Math.floor(score));   // đồng bộ cờ; clanWarExit() chạy ngay trong finishRun
  }
  async function recoverRun() {
    let m = null;
    try { m = JSON.parse(localStorage.getItem(LS_RUN) || 'null'); } catch (_) { /* hỏng */ }
    if (!m || !m.warId) return;
    try {
      await S.db.ref('clanWars/' + m.warId + '/players/' + S.uid).transaction((p) => {
        if (p === null) return null;
        if (!p.active) return undefined;
        const n = clone(p); n.active = false; n.activeAt = 0;
        return n;
      });
    } catch (_) { /* bỏ qua */ }
    try { localStorage.removeItem(LS_RUN); } catch (_) { /* storage tắt */ }
  }

  // ---------------------------------------------------------------------
  // HUD trong trận
  // ---------------------------------------------------------------------
  function showHud(on) {
    let el = $('clanWarHud');
    if (!el && on) {
      el = document.createElement('div');
      el.id = 'clanWarHud';
      ($('gameScreen') || document.body).appendChild(el);
    }
    if (el) el.style.display = on ? 'block' : 'none';
  }
  function updateHud() {
    const el = $('clanWarHud');
    if (!el || !S.runActive || !S.run) return;
    const me = myPlayer();
    const bestSaved = me ? Number(me.best) || 0 : 0;
    const cur = Math.floor(GB().score || 0);
    const left = me ? me.lives : 0;
    el.innerHTML = '⚔️ CLAN WAR · MẠNG ' + S.run.life + '/' + warMode(S.war).LIVES + ' (CÒN ' + left + ')<br><small>ĐIỂM ' + fmtNum(cur) + 'm · BEST ' + fmtNum(Math.max(bestSaved, cur)) + 'm</small>';
  }

  // ---------------------------------------------------------------------
  // Clan: tạo / tham gia / rời / giải tán / avatar
  // ---------------------------------------------------------------------
  const cleanName = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, CFG.NAME_MAX);
  const cleanTag = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const myName = () => { try { return GB().lbPlayerName(); } catch (_) { return 'Runner'; } };

  async function createClan() {
    if (S.busy) return;
    const name = cleanName(S.form.name), tag = cleanTag(S.form.tag), avatar = S.form.avatar;
    if (name.length < 2) return toast('Tên Clan cần ít nhất 2 ký tự.');
    if (tag.length < 1) return toast('Tag Clan cần 1–4 ký tự (chữ hoặc số).');
    if (!chars()[avatar]) return toast('Hãy chọn Avatar Clan.');
    S.busy = true;
    try {
      const has = await S.db.ref('userClan/' + S.uid).once('value');
      if (has.exists()) throw new Error('Bạn đã ở trong 1 Clan.');
      const clanId = S.db.ref('clans').push().key;
      let code = null;
      for (let i = 0; i < 10 && !code; i++) {
        const c = genCode();
        const r = await S.db.ref('clanCodes/' + c).transaction((v) => (v ? undefined : clanId));
        if (r.committed && r.snapshot.val() === clanId) code = c;
      }
      if (!code) throw new Error('Không tạo được Mã mời, thử lại nhé.');
      const t = now();
      const obj = { name, tag, avatar, code, leader: S.uid, createdAt: t, members: {} };
      obj.members[S.uid] = { name: myName(), joinedAt: t };
      const upd = {};
      upd['clans/' + clanId] = obj;
      upd['userClan/' + S.uid] = clanId;
      upd['clanLeaderboard/' + clanId] = { name, tag, avatar, points: 0, wins: 0, bestTotal: 0 };
      await S.db.ref().update(upd);
      S.form = { name: '', tag: '', avatar: S.form.avatar, code: '' };
      S.tab = 'mine';
      toast('ĐÃ TẠO CLAN [' + tag + '] ' + name + ' — gửi Mã mời ' + code + ' cho đồng đội!');
    } catch (err) { toast(err && err.message ? err.message : 'Không tạo được Clan.'); console.warn('[clan] create', err); }
    S.busy = false;
  }

  async function joinClan() {
    if (S.busy) return;
    const code = String(S.form.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (code.length !== 6) return toast('Mã mời gồm 6 ký tự.');
    S.busy = true;
    try {
      const has = await S.db.ref('userClan/' + S.uid).once('value');
      if (has.exists()) throw new Error('Bạn đã ở trong 1 Clan.');
      const idSnap = await S.db.ref('clanCodes/' + code).once('value');
      const id = idSnap.val();
      if (!id) throw new Error('Mã mời không đúng.');
      const cSnap = await S.db.ref('clans/' + id).once('value');
      const c = cSnap.val();
      if (!c) throw new Error('Clan này không còn tồn tại.');
      if (Object.keys(c.members || {}).length >= 2) throw new Error('Clan đã đủ 2 thành viên.');
      if (c.warId) {
        const w = (await S.db.ref('clanWars/' + c.warId + '/status').once('value')).val();
        if (w === 'running') throw new Error('Clan đang trong trận War, chưa thể gia nhập.');
      }
      const t = now();
      const r = await S.db.ref('clans/' + id).transaction((cur) => {
        if (cur === null) return null;
        const m = cur.members || {};
        if (Object.keys(m).length >= 2 || m[S.uid]) return undefined;
        const n = clone(cur);
        n.members = n.members || {};
        n.members[S.uid] = { name: myName(), joinedAt: t };
        return n;
      });
      if (!r.committed || !r.snapshot.exists()) throw new Error('Clan đã đủ 2 thành viên.');
      await S.db.ref('userClan/' + S.uid).set(id);
      S.form.code = '';
      S.tab = 'mine';
      toast('ĐÃ GIA NHẬP CLAN [' + c.tag + '] ' + c.name + '!');
    } catch (err) { toast(err && err.message ? err.message : 'Không gia nhập được.'); console.warn('[clan] join', err); }
    S.busy = false;
  }

  function leaveBlocked() {
    if (warRunning()) return 'Đang trong trận War — chưa thể rời / giải tán Clan.';
    if (S.queue && S.queue.status === 'waiting') return 'Đang tìm trận — hãy hủy tìm trận trước.';
    return null;
  }
  async function leaveClan() {
    if (S.busy || !S.clan) return;
    const why = leaveBlocked(); if (why) return toast(why);
    S.busy = true;
    try {
      await postRewards(S.warId, S.war);
      const id = S.clanId;
      await S.db.ref('clans/' + id).transaction((cur) => {
        if (cur === null) return null;
        const n = clone(cur);
        if (n.members) delete n.members[S.uid];
        return n;
      });
      await S.db.ref('userClan/' + S.uid).remove();
      toast('Đã rời Clan.');
    } catch (err) { console.warn('[clan] leave', err); toast('Không rời được Clan.'); }
    S.busy = false;
  }
  async function disbandClan() {
    if (S.busy || !S.clan || !isLeader()) return;
    const why = leaveBlocked(); if (why) return toast(why);
    S.busy = true;
    try {
      await postRewards(S.warId, S.war);
      const upd = {};
      upd['clans/' + S.clanId] = null;
      upd['clanLeaderboard/' + S.clanId] = null;
      upd['clanCodes/' + S.clan.code] = null;
      memberIds().forEach((u) => { upd['userClan/' + u] = null; });
      await S.db.ref().update(upd);
      toast('Đã giải tán Clan.');
    } catch (err) { console.warn('[clan] disband', err); toast('Không giải tán được Clan.'); }
    S.busy = false;
  }
  async function setClanAvatar(k) {
    if (!isLeader() || !chars()[k]) return;
    try { await S.db.ref().update({ ['clans/' + S.clanId + '/avatar']: k, ['clanLeaderboard/' + S.clanId + '/avatar']: k }); S.showAv = false; toast('Đã đổi Avatar Clan.'); }
    catch (err) { console.warn('[clan] avatar', err); toast('Không đổi được Avatar.'); }
  }

  // ---------------------------------------------------------------------
  // Giao diện
  // ---------------------------------------------------------------------
  const CSS = `
#clanModal{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(4,6,18,.78)}
#clanModal[hidden]{display:none}
#clanModal .cl-panel{position:relative;width:min(560px,100%);max-height:92vh;max-height:92dvh;overflow:auto;border-radius:16px;padding:14px 12px 16px;color:#f3f6ff;background:linear-gradient(180deg,#1b2145,#10142c);border:2px solid #5f7bff;box-shadow:0 0 0 3px #0a0d20,0 12px 40px rgba(0,0,0,.6)}
#clanModal .close-btn{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:10px;border:2px solid #5f7bff;background:#0e1230;color:#fff;font-size:16px;cursor:pointer}
#clanModal h2{margin:0 40px 8px 2px;font-size:15px;letter-spacing:.04em}
#clanModal .cl-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
#clanModal .cl-chip{padding:4px 10px;border-radius:999px;background:#0e1230;border:1px solid #3f4f9c;font-size:12px;font-weight:800}
#clanModal .cl-box{margin:8px 0;padding:10px;border-radius:12px;background:rgba(10,13,32,.7);border:1px solid #34408a}
#clanModal .cl-head{display:flex;align-items:center;gap:10px}
#clanModal .cl-head img,#clanModal .cl-av img,#clanModal .cl-pick img{width:100%;height:100%;object-fit:contain;image-rendering:auto}
#clanModal .cl-badge{width:56px;height:56px;flex:none;border-radius:12px;background:#0e1230;border:2px solid #ffd23f;padding:3px}
#clanModal .cl-title{font-weight:900;font-size:16px;line-height:1.2}
#clanModal .cl-sub{font-size:12px;opacity:.8}
#clanModal .cl-code{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}
#clanModal .cl-code b{letter-spacing:.2em;font-size:18px;color:#ffd23f}
#clanModal .cl-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;background:#0e1230;margin:4px 0;font-size:13px}
#clanModal .cl-row.me{outline:1px solid #ffd23f}
#clanModal .cl-row.empty{opacity:.55;border:1px dashed #4b5aa8;background:transparent}
#clanModal .cl-row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#clanModal .cl-lives{letter-spacing:2px;color:#ff6b81;font-size:12px}
#clanModal .cl-tabs{display:flex;gap:6px;margin-bottom:8px}
#clanModal .cl-tabs button{flex:1}
#clanModal input.cl-in{width:100%;box-sizing:border-box;margin:4px 0 8px;padding:10px;border-radius:10px;border:2px solid #4b5aa8;background:#0b0e24;color:#fff;font-size:15px;font-weight:700}
#clanModal label.cl-lb{display:block;font-size:11px;font-weight:800;opacity:.8;letter-spacing:.06em}
#clanModal .cl-avs{display:grid;grid-template-columns:repeat(auto-fill,minmax(48px,1fr));gap:6px;margin:6px 0 10px;max-height:170px;overflow:auto;padding:2px}
#clanModal .cl-av{aspect-ratio:1;border-radius:10px;border:2px solid #34408a;background:#0e1230;padding:2px;cursor:pointer}
#clanModal .cl-av.on{border-color:#ffd23f;box-shadow:0 0 10px rgba(255,210,63,.7)}
#clanModal .cl-war-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:900;font-size:13px;margin-bottom:6px}
#clanModal .cl-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:start}
#clanModal .cl-side{min-width:0}
#clanModal .cl-side.mine .cl-sname{color:#ffd23f}
#clanModal .cl-sname{font-weight:900;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#clanModal .cl-total{font-size:20px;font-weight:900}
#clanModal .cl-vsmid{align-self:center;font-weight:900;opacity:.8}
#clanModal .cl-picks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
#clanModal .cl-pick{border-radius:12px;border:2px solid #34408a;background:#0e1230;padding:6px 4px;text-align:center;cursor:pointer;color:#fff;font-size:11px;font-weight:800}
#clanModal .cl-pick .im{width:100%;aspect-ratio:1}
#clanModal .cl-pick.on{border-color:#ffd23f;box-shadow:0 0 12px rgba(255,210,63,.7)}
#clanModal .cl-note{font-size:11px;line-height:1.4;opacity:.8;margin:6px 0}
#clanModal .cl-res{text-align:center;padding:8px}
#clanModal .cl-res .big{font-size:20px;font-weight:900}
#clanModal .cl-res.win .big{color:#6bffb8}#clanModal .cl-res.lose .big{color:#ff8f9f}#clanModal .cl-res.draw .big{color:#ffd23f}
#clanModal .card-btn{width:100%;margin-top:6px}
#clanModal .cl-small{width:auto!important;margin:0!important;padding:6px 10px!important;font-size:12px!important}
#clanWarHud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);z-index:30;pointer-events:none;display:none;padding:5px 12px;border-radius:12px;background:rgba(10,13,32,.78);border:1px solid #ffd23f;color:#fff;font:800 11px/1.3 system-ui,sans-serif;text-align:center;white-space:nowrap}
#openClan{position:relative}
#openClan .cl-dot{position:absolute;top:2px;right:2px;width:10px;height:10px;border-radius:50%;background:#ff3b4e;border:2px solid #fff;display:none}
#openClan.has-dot .cl-dot{display:block}
`;

  function mountModal() {
    if ($('clanModal')) return;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    const m = document.createElement('div');
    m.className = 'modal';
    m.id = 'clanModal';
    m.hidden = true;
    m.innerHTML = '<div class="cl-panel" role="dialog" aria-modal="true" aria-label="Clan">' +
      '<button class="close-btn" type="button" data-close aria-label="Đóng">✕</button>' +
      '<h2 class="px">⚔️ CLAN</h2>' +
      '<div id="clanChips" class="cl-chips"></div>' +
      '<div id="clanBody"></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', (e) => {
      if (e.target === m) { GB().closeModal(); return; }   // chạm nền tối để đóng
      if (e.target.closest('[data-close]')) { GB().closeModal(); return; }
      const b = e.target.closest('[data-act]');
      if (b) act(b.dataset.act, b);
    });
    m.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'clName') S.form.name = t.value.slice(0, CFG.NAME_MAX);
      else if (t.id === 'clTag') { const v = cleanTag(t.value); t.value = v; S.form.tag = v; }
      else if (t.id === 'clCode') { const v = String(t.value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); t.value = v; S.form.code = v; }
    });
  }
  function mountButton() {
    if ($('openClan')) { S.btn = $('openClan'); S.btn.addEventListener('click', open); return; }
    const ref = document.querySelector('#lobbyScreen .rail-btn') || document.querySelector('.rail-btn');
    const b = document.createElement('button');
    b.id = 'openClan'; b.type = 'button';
    b.innerHTML = '<span aria-hidden="true">⚔️</span> <span>CLAN</span><i class="cl-dot"></i>';
    if (ref && ref.parentElement) { b.className = ref.className.replace(/\bis-\w+\b/g, '').trim(); ref.parentElement.appendChild(b); }
    else {
      b.className = 'card-btn upgrade';
      b.style.cssText = 'position:absolute;top:10px;right:10px;z-index:5';
      ($('lobbyScreen') || document.body).appendChild(b);
    }
    b.addEventListener('click', open);
    S.btn = b;
  }
  function updateDot() {
    if (!S.btn) return;
    const on = !!(pending().length || (S.clan && warRunning() && myPlayer() && myPlayer().lives > 0 && !myPlayer().active));
    S.btn.classList.toggle('has-dot', on);
  }

  function open() {
    if (!S.db) return toast('Chưa kết nối được Firebase — thử lại sau nhé.');
    const m = $('clanModal');
    if (!m) return;
    S.confirm = null;
    GB().openModal(m, S.btn);   // phải mở trước: renderBody() chỉ vẽ khi popup đang hiện
    renderBody();
    pollMatch(); maybeFinalize();
  }
  const modalOpen = () => { const m = $('clanModal'); return !!m && !m.hidden; };

  function renderChips() {
    const el = $('clanChips');
    if (!el) return;
    const tk = (GB() && GB().clanTokens) || 0;
    el.innerHTML = '<span class="cl-chip">' + TOKEN_ICON + ' HUY HIỆU WAR: ' + fmtNum(tk) + '</span>' +
      '<span class="cl-chip">💎 ' + fmtNum((GB() && GB().crystals) || 0) + '</span>';
  }

  function avatarGrid(selected, act) {
    return '<div class="cl-avs">' + Object.keys(chars()).map((k) =>
      '<button type="button" class="cl-av ' + (k === selected ? 'on' : '') + '" data-act="' + act + '" data-k="' + esc(k) + '" title="' + esc(chars()[k].name) + '"><img src="' + esc(chars()[k].src) + '" alt=""></button>'
    ).join('') + '</div>';
  }
  function avatarImg(k) { return (chars()[k] && chars()[k].src) || ''; }

  function renderBody() {
    renderMain();
    const el = $('clanBody');
    if (el && modalOpen()) el.insertAdjacentHTML('afterbegin', rewardsHtml());
  }
  function renderMain() {
    const body = $('clanBody');
    if (!body || !modalOpen()) { S.view = S.clan ? 'clan' : 'none'; return; }
    renderChips();
    if (!S.clan) {
      S.view = 'noclan';
      const f = S.form;
      if (S.tab === 'mine') S.tab = 'create';
      if (S.tab === 'lb') { body.innerHTML = tabs([['create', 'TẠO CLAN'], ['join', 'THAM GIA'], ['lb', '🏆 XẾP HẠNG']], S.tab) + lbHtml(); return; }
      body.innerHTML =
        tabs([['create', 'TẠO CLAN'], ['join', 'THAM GIA'], ['lb', '🏆 XẾP HẠNG']], S.tab) +
        (S.tab === 'create'
          ? '<div class="cl-box"><label class="cl-lb">TÊN CLAN (2–16 ký tự)</label><input id="clName" class="cl-in" maxlength="16" autocomplete="off" value="' + esc(f.name) + '" placeholder="Ví dụ: Biệt Đội Chạy Né">' +
            '<label class="cl-lb">TAG (1–4 ký tự)</label><input id="clTag" class="cl-in" maxlength="4" autocomplete="off" value="' + esc(f.tag) + '" placeholder="DUY">' +
            '<label class="cl-lb">AVATAR CLAN — ' + esc((chars()[f.avatar] || {}).name || '') + '</label>' + avatarGrid(f.avatar, 'avatar') +
            '<button type="button" class="card-btn upgrade" data-act="create">TẠO CLAN</button>' +
            '<p class="cl-note">Mỗi Clan tối đa 2 thành viên. Sau khi tạo, gửi Mã mời 6 ký tự cho đồng đội.</p></div>'
          : '<div class="cl-box"><label class="cl-lb">MÃ MỜI (6 ký tự)</label><input id="clCode" class="cl-in" maxlength="6" autocomplete="off" value="' + esc(f.code) + '" placeholder="ABC123">' +
            '<button type="button" class="card-btn upgrade" data-act="join">GIA NHẬP CLAN</button></div>');
      return;
    }
    const myTabs = tabs([['mine', '⚔️ CLAN'], ['lb', '🏆 XẾP HẠNG']], S.tab === 'lb' ? 'lb' : 'mine');
    if (S.tab === 'lb') { S.view = 'lb'; body.innerHTML = myTabs + lbHtml(); return; }
    S.view = 'clan';
    const c = S.clan, ids = memberIds();
    const rows = ids.map((u) => {
      const mm = c.members[u];
      return '<div class="cl-row ' + (u === S.uid ? 'me' : '') + '"><span class="nm">' + (u === c.leader ? '👑 ' : '👤 ') + esc(mm.name) + (u === S.uid ? ' (bạn)' : '') + '</span></div>';
    }).join('') + (ids.length < 2 ? '<div class="cl-row empty"><span class="nm">⏳ Đang chờ thành viên thứ 2…</span></div>' : '');
    const confirmLabel = (kind, label) => (S.confirm === kind ? '⚠️ BẤM LẦN NỮA ĐỂ XÁC NHẬN' : label);
    body.innerHTML = myTabs +
      '<div class="cl-box"><div class="cl-head"><div class="cl-badge"><img src="' + esc(avatarImg(c.avatar)) + '" alt=""></div>' +
      '<div style="min-width:0"><div class="cl-title">[' + esc(c.tag) + '] ' + esc(c.name) + '</div><div class="cl-sub">' + ids.length + '/2 thành viên</div></div></div>' +
      '<div class="cl-code"><span class="cl-sub">MÃ MỜI</span><b>' + esc(c.code) + '</b><button type="button" class="card-btn select cl-small" data-act="copy">SAO CHÉP</button></div>' +
      rows +
      (isLeader() ? '<button type="button" class="card-btn select" data-act="toggle-av">' + (S.showAv ? 'ĐÓNG' : '🎭 ĐỔI AVATAR CLAN') + '</button>' + (S.showAv ? avatarGrid(c.avatar, 'clan-avatar') : '') : '') +
      '</div><div id="clanWar"></div>' +
      '<div class="cl-box">' +
      (isLeader()
        ? '<button type="button" class="card-btn select" data-act="disband">' + confirmLabel('disband', '🗑 GIẢI TÁN CLAN') + '</button>'
        : '<button type="button" class="card-btn select" data-act="leave">' + confirmLabel('leave', '🚪 RỜI CLAN') + '</button>') +
      '<p class="cl-note">Chỉ rời / giải tán được khi không đang tìm trận hoặc trong trận War.</p></div>';
    renderWarPanel(true);
  }

  function sideRows(war, side, t) {
    const rows = [];
    Object.keys(war.players || {}).forEach((u) => {
      const p = war.players[u];
      if (p.side !== side) return;
      rows.push('<div class="cl-row ' + (u === S.uid ? 'me' : '') + '"><span class="nm">' + esc(p.name) + (p.active ? ' 🏃' : '') + '</span>' +
        '<span class="cl-lives">' + '●'.repeat(Math.max(0, p.lives || 0)) + '○'.repeat(Math.max(0, warMode(war).LIVES - (p.lives || 0))) + '</span>' +
        '<b>' + fmtNum(p.best) + 'm</b></div>');
    });
    Object.keys(war.bots || {}).forEach((k) => {
      const b = war.bots[k];
      if (b.side !== side) return;
      const st = botState(b, Math.min(t, war.endsAt));
      rows.push('<div class="cl-row"><span class="nm">🤖 ' + esc(b.name) + '</span>' +
        '<span class="cl-lives">' + '●'.repeat(st.lives) + '○'.repeat(Math.max(0, warMode(war).LIVES - st.lives)) + '</span><b>' + fmtNum(st.best) + 'm</b></div>');
    });
    return rows.join('');
  }
  function scoreboard(war, t) {
    const tot = sideTotals(war, t);
    const mySide = (myPlayer() || {}).side;
    const block = (side) => {
      const s = war.sides[side] || {};
      return '<div class="cl-side ' + (side === mySide ? 'mine' : '') + '"><div class="cl-sname">[' + esc(s.tag) + '] ' + esc(s.name) + '</div>' +
        '<div class="cl-total">' + fmtNum(tot[side]) + 'm</div>' + sideRows(war, side, t) + '</div>';
    };
    const e = war.eloSnapshot || {}, my = mySide === 'B' ? 'B' : 'A', op = my === 'A' ? 'B' : 'A';
    const f = (o) => eloDelta(e[my], e[op], o, warMode(war).ELO_MULT);
    const note = war.status === 'running' ? '<p class="cl-note">' + warMode(war).label + ' · Elo dự báo: thắng +' + f('win') + ' · thua ' + f('lose') + '</p>' : '';
    return note + '<div class="cl-vs">' + block(mySide === 'B' ? 'B' : 'A') + '<div class="cl-vsmid">VS</div>' + block(mySide === 'B' ? 'A' : 'B') + '</div>';
  }
  const cd = (ts, mode) => '<span data-cd data-ts="' + Math.floor(ts) + '" data-mode="' + (mode || 'left') + '">--:--:--</span>';

  function warPanelHtml() {
    const t = now();
    const cur = cycleInfo(t);
    const war = S.war, q = S.queue, c = S.clan;
    const head = (txt) => '<div class="cl-war-top"><span>⚔️ CLAN WAR</span><span>' + txt + '</span></div>';

    if (war && war.status === 'running') {
      const me = myPlayer();
      const lives = me ? me.lives : 0;
      const pool = war.pool || [];
      if (!S.pick || pool.indexOf(S.pick) < 0) S.pick = pool[0] || null;
      const picks = pool.map((k) => {
        const ch = chars()[k] || { name: k, src: '' };
        return '<button type="button" class="cl-pick ' + (k === S.pick ? 'on' : '') + '" data-act="pick" data-k="' + esc(k) + '"><div class="im"><img src="' + esc(ch.src) + '" alt=""></div>' + esc(ch.name) + '</button>';
      }).join('');
      let btn;
      if (!me) btn = '<button type="button" class="card-btn select" disabled>BẠN KHÔNG CÓ TRONG ĐỘI HÌNH</button>';
      else if (t >= war.endsAt) btn = '<button type="button" class="card-btn select" disabled>ĐÃ HẾT GIỜ</button>';
      else if (lives <= 0) btn = '<button type="button" class="card-btn select" disabled>HẾT MẠNG</button>';
      else if (me.active && (t - (me.activeAt || 0)) < CFG.ACTIVE_STALE_MS) btn = '<button type="button" class="card-btn select" disabled>ĐANG CHẠY…</button>';
      else btn = '<button type="button" class="card-btn upgrade" data-act="run">⚔️ XUẤT PHÁT (CÒN ' + lives + ' MẠNG)</button>';
      return '<div class="cl-box">' + head('còn ' + cd(war.endsAt)) + scoreboard(war, t) +
        '<label class="cl-lb" style="margin-top:8px">CHỌN 1 TRONG 3 NHÂN VẬT CỦA TRẬN</label><div class="cl-picks">' + picks + '</div>' + btn +
        '<p class="cl-note">Nhân vật ép <b>Lv4</b> · tắt Skin S+ · <b>cấm vật phẩm & Pet</b>. Bấm xuất phát là <b>trừ 1 mạng ngay</b> (F5 không hoàn mạng). Điểm Clan = điểm cao nhất của mỗi thành viên cộng lại.</p></div>';
    }

    if (q && q.status === 'waiting') {
      const npcAt = q.mode === 'casual' ? q.queuedAt + CFG.CASUAL_NPC_MS : Math.min(q.queuedAt + CFG.NPC_WAIT_MS, cycleAt(q.cycle).regEnd - CFG.NPC_BEFORE_END_MS);
      return '<div class="cl-box">' + head('ĐANG TÌM TRẬN') +
        '<p class="cl-note">🔍 Đã chờ ' + cd(q.queuedAt, 'since') + '. Nếu chưa có đối thủ thật, sẽ tự ghép <b>Clan NPC</b> sau ' + cd(npcAt) + '.</p>' +
        '<button type="button" class="card-btn select" data-act="cancel">HỦY TÌM TRẬN</button></div>';
    }
    if (q && q.status === 'matched' && (!c || c.warId !== q.warId || !war)) {
      return '<div class="cl-box">' + head('ĐÃ GHÉP CẶP') + '<p class="cl-note">Đang tạo phòng War…</p></div>';
    }

    // Rảnh: 2 thẻ chế độ
    const card = (mode, info, ok, label) => '<div class="cl-box" style="flex:1 1 200px"><b>' + CFG.MODES[mode].label + '</b><p class="cl-note">' + info + '<br>Thắng ' + rwText(CFG.MODES[mode].REWARD.win) + ' · Elo ' + CFG.MODES[mode].ELO_MULT + '×</p>' +
      '<button type="button" class="card-btn ' + (ok ? 'upgrade" data-act="find" data-k="' + mode + '"' : 'select" disabled') + '>' + label + '</button></div>';
    const left = Math.max(0, CFG.CASUAL_DAILY - casualUsed(c));
    const done = c.rankCycle === cur.idx, full = memberIds().length >= 2;
    const rankInfo = '6 giờ · 3 mạng · ' + (done ? 'đợt kế sau ' + cd(cur.next) : cur.open ? 'đóng sau ' + cd(cur.regEnd) : 'mở lại sau ' + cd(cur.opensAt));
    const inner = '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      card('casual', '30 phút · 2 mạng · còn ' + left + '/' + CFG.CASUAL_DAILY + ' lượt hôm nay', left > 0, left ? 'TÌM TRẬN' : 'HẾT LƯỢT') +
      card('rank', rankInfo, !done && cur.open && full, done ? 'ĐÃ ĐÁNH' : !cur.open ? 'ĐANG NGHỈ' : full ? 'TÌM TRẬN' : 'CẦN 2/2') + '</div>';
    let last = '';
    if (war && war.status === 'finished') {
      const out = outcomeFor(war);
      last = '<p class="cl-note">Trận trước: ' + (out === 'win' ? '🏆 Thắng' : out === 'draw' ? '🤝 Hòa' : '💔 Thua') + ' ' + fmtNum(war.result && war.result.A) + 'm – ' + fmtNum(war.result && war.result.B) + 'm</p>';
    }
    return '<div class="cl-box">' + head('ĐỢT #' + Math.max(0, cur.idx + 1)) + inner + last + '</div>';
  }

  function updateCds() {
    const panel = $('clanWar');
    if (!panel) return;
    const t = now();
    panel.querySelectorAll('[data-cd]').forEach((el) => {
      const ts = Number(el.dataset.ts) || 0;
      el.textContent = fmtClock(el.dataset.mode === 'since' ? t - ts : ts - t);
    });
  }
  function renderWarPanel(force) {
    if (!modalOpen() || S.view !== 'clan') return;
    const panel = $('clanWar');
    if (!panel) return;
    const html = warPanelHtml();
    if (force || html !== S.warHtml) { panel.innerHTML = html; S.warHtml = html; }
    updateCds();
    renderChips();
  }

  // ---------------------------------------------------------------------
  // Thao tác UI
  // ---------------------------------------------------------------------
  function act(name, el) {
    const k = el && el.dataset ? el.dataset.k : null;
    switch (name) {
      case 'tab': S.tab = el.dataset.t; renderBody(); break;
      case 'avatar': S.form.avatar = k; renderBody(); break;
      case 'create': createClan(); break;
      case 'join': joinClan(); break;
      case 'copy': {
        const code = S.clan && S.clan.code;
        if (!code) break;
        const done = () => toast('Đã sao chép Mã mời: ' + code);
        try { navigator.clipboard.writeText(code).then(done, () => toast('Mã mời: ' + code)); } catch (_) { toast('Mã mời: ' + code); }
        break;
      }
      case 'toggle-av': S.showAv = !S.showAv; renderBody(); break;
      case 'clan-avatar': setClanAvatar(k); break;
      case 'leave': case 'disband':
        if (S.confirm === name) { clearTimeout(S.confirmTimer); S.confirm = null; (name === 'leave' ? leaveClan : disbandClan)(); }
        else { S.confirm = name; renderBody(); clearTimeout(S.confirmTimer); S.confirmTimer = setTimeout(() => { S.confirm = null; renderBody(); }, 4000); }
        break;
      case 'find': findMatch(k); break;
      case 'cancel': cancelQueue(); break;
      case 'pick': S.pick = k; renderWarPanel(true); break;
      case 'run': startWarRun(); break;
      case 'claim': claimRewards(pending().filter((r) => r.warId === k)); break;
      case 'claim-all': claimRewards(pending()); break;
      default: break;
    }
  }

  // ---------------------------------------------------------------------
  // Bảo trì nền (ghép cặp / kết thúc trận) + khởi động
  // ---------------------------------------------------------------------
  function tick() {
    if (S.clan && modalOpen() && S.view === 'clan') renderWarPanel();
    const t = Date.now();
    if (t - S.lastMaint < 5000) return;
    S.lastMaint = t;
    if (!S.clan) return;
    syncQueueListener();
    checkPairing();
    maybeFinalize();
    if (S.queue && S.queue.status === 'waiting' && t - S.lastPoll >= (S.queue.mode === 'casual' ? 5000 : CFG.POLL_MS)) { S.lastPoll = t; pollMatch(); }
    updateDot();
  }

  // ---------------------------------------------------------------------
  // Tab "⚔️ CLAN" trong popup Bảng xếp hạng (#leaderboardModal)
  // ---------------------------------------------------------------------
  const LBM = { modal: null, panel: null, btn: null, pane: null, on: false, prev: [] };
  const LBM_ACTIVE = ['is-selected', 'is-active', 'active', 'on'];

  function lbmEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Tìm thanh tab (do league.js dựng) qua nút "Tuần Giải" rồi gắn thêm nút CLAN
  function lbmMount() {
    const weekly = Array.from(LBM.panel.querySelectorAll('button, [role="tab"]'))
      .find((b) => b !== LBM.btn && /tuần\s*giải|giải\s*(đấu\s*)?tuần/i.test(b.textContent.normalize('NFC')));
    if (!weekly) return;
    const bar = weekly.parentElement;
    if (!LBM.btn) {
      LBM.btn = lbmEl('button', '', '⚔️ CLAN');
      LBM.btn.type = 'button';
      LBM.btn.id = 'lbTabClan';
      LBM.btn.setAttribute('role', 'tab');
      LBM.btn.addEventListener('click', (e) => { e.stopPropagation(); lbmEnter(); });
    }
    if (LBM.btn.parentElement === bar) return;
    LBM.btn.className = weekly.className;
    LBM.btn.classList.remove(...LBM_ACTIVE);
    bar.appendChild(LBM.btn);
    if (bar.classList.contains('tabs')) bar.classList.add('tabs-3');
  }

  // Ẩn mọi thứ ngoài tiêu đề, thanh tab và danh sách Clan (gồm cả khung LƯU TÊN)
  function lbmHideOthers() {
    for (let node = LBM.btn.parentElement; node && node !== LBM.panel; node = node.parentElement) {
      Array.from(node.parentElement.children).forEach((el) => {
        if (el !== node && el !== LBM.pane && !el.classList.contains('modal-head')) el.classList.add('lb-clan-hide');
      });
    }
  }

  function lbmEnter() {
    if (!LBM.on) {
      LBM.on = true;
      LBM.prev = [];
      Array.from(LBM.btn.parentElement.children).forEach((b) => {
        if (b === LBM.btn) return;
        const cls = LBM_ACTIVE.filter((c) => b.classList.contains(c));
        LBM.prev.push({ b, cls, aria: b.getAttribute('aria-selected') });
        b.classList.remove(...cls);
        if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', 'false');
      });
    }
    LBM.btn.classList.add('is-selected');
    LBM.btn.setAttribute('aria-selected', 'true');
    LBM.pane.hidden = false;
    lbmHideOthers();
    lbmRender();
  }

  // Trả lại đúng trạng thái trước đó; handler của tab được bấm sẽ chạy tiếp sau
  function lbmLeave() {
    if (!LBM.on) return;
    LBM.on = false;
    LBM.prev.forEach(({ b, cls, aria }) => {
      b.classList.add(...cls);
      if (aria !== null) b.setAttribute('aria-selected', aria);
    });
    LBM.btn.classList.remove('is-selected');
    LBM.btn.setAttribute('aria-selected', 'false');
    LBM.pane.hidden = true;
    LBM.panel.querySelectorAll('.lb-clan-hide').forEach((el) => el.classList.remove('lb-clan-hide'));
  }

  function lbmRender() {
    if (!LBM.on) return;
    const box = lbmEl('div', 'lb-list');
    const note = (t) => box.appendChild(lbmEl('p', 'lb-empty', t));
    const list = Object.keys(S.lb || {}).map((id) => Object.assign({ id }, S.lb[id]))
      .sort((a, b) => (b.points || 0) - (a.points || 0) || (b.wins || 0) - (a.wins || 0) || (b.bestTotal || 0) - (a.bestTotal || 0))
      .slice(0, 30);

    if (!S.db) note('Chưa kết nối được Firebase. Kiểm tra mạng rồi tải lại game.');
    else if (S.lbError) note('Không tải được BXH Clan. Kiểm tra mạng hoặc Rules của Firebase.');
    else if (!S.lb) note('Đang tải BXH Clan...');
    else if (!list.length) note('Chưa có Clan nào trên bảng xếp hạng.');

    list.forEach((c, i) => {
      const row = lbmEl('div', 'lb-row' + (i < 3 ? ' is-top' + (i + 1) : '') + (c.id === S.clanId ? ' is-me' : ''));
      row.appendChild(i < 3 ? lbmEl('span', 'lb-rank', ['🥇', '🥈', '🥉'][i]) : lbmEl('span', 'lb-rank px', String(i + 1)));
      const av = lbmEl('span', 'lb-avatar');
      const img = lbmEl('img');
      img.alt = '';
      img.src = avatarImg(c.avatar) || avatarImg('duy');
      av.appendChild(img);
      row.appendChild(av);
      const info = lbmEl('div', 'lb-info');
      const name = lbmEl('strong', 'lb-clan-name');
      name.appendChild(lbmEl('span', '', '[' + (c.tag || '') + '] ' + (c.name || 'Clan')));
      if (c.npc) name.appendChild(lbmEl('span', 'lb-npc', 'NPC'));
      info.appendChild(name);
      info.appendChild(lbmEl('small', '', (c.wins || 0) + ' thắng · kỷ lục ' + fmtNum(c.bestTotal) + 'm'));
      row.appendChild(info);
      row.appendChild(lbmEl('span', 'lb-score px', fmtNum(c.points) + ' Đ'));
      box.appendChild(row);
    });

    const top = LBM.pane.scrollTop;
    LBM.pane.textContent = '';
    LBM.pane.appendChild(box);
    if (S.db && S.userLoaded && !S.clanId) {
      const join = lbmEl('button', 'card-btn select lb-clan-join', '⚔️ Vào / Tạo Clan');
      join.type = 'button';
      join.addEventListener('click', () => window.Clan.open());
      LBM.pane.appendChild(join);
    }
    LBM.pane.scrollTop = top;
  }

  function lbmInit() {
    LBM.modal = $('leaderboardModal');
    LBM.panel = LBM.modal && LBM.modal.querySelector('.modal-panel');
    if (!LBM.panel) return;
    const style = lbmEl('style', '', '.lb-clan-hide,#lbClanPane[hidden]{display:none!important}.lb-clan-join{display:block;margin:12px auto 4px}' +
      '#lbClanPane{flex:1}#lbClanPane .lb-clan-name{display:flex;align-items:center}' +
      '.lb-clan-name>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}.lb-clan-name .lb-npc{flex-shrink:0}' +
      '#leaderboardModal .tabs-3 .tab{padding-left:2px;padding-right:2px;font-size:11px;letter-spacing:0;white-space:nowrap}' +
      '@media (max-width:359px){#leaderboardModal .tabs-3 .tab{white-space:normal}}');
    document.head.appendChild(style);
    LBM.pane = lbmEl('div', 'tab-body');
    LBM.pane.id = 'lbClanPane';
    LBM.pane.hidden = true;
    LBM.panel.appendChild(LBM.pane);
    // capture: thoát tab CLAN trước khi handler của Thế Giới / Tuần Giải chạy
    LBM.panel.addEventListener('click', (e) => {
      const b = e.target.closest('button, [role="tab"]');
      if (b && LBM.btn && b !== LBM.btn && b.parentElement === LBM.btn.parentElement) lbmLeave();
    }, true);
    // league.js có thể dựng/vẽ lại thanh tab bất cứ lúc nào
    new MutationObserver(() => {
      lbmMount();
      if (LBM.on) lbmHideOthers();
    }).observe(LBM.panel, { childList: true, subtree: true });
    new MutationObserver(() => { if (LBM.modal.hidden) lbmLeave(); })
      .observe(LBM.modal, { attributes: true, attributeFilter: ['hidden'] });
    lbmMount();
  }

  function boot() {
    lbmInit();
    mountModal();
    mountButton();
    const gb = GB();
    S.db = gb.lbDb || null;
    S.uid = gb.lbUid || '';
    if (!S.db || !S.uid) { console.warn('[clan] Firebase chưa sẵn sàng — Clan bị tắt.'); return; }
    NPC_CLANS.forEach((n) => { const { id, ...data } = n; seedLb(id, data); });
    S.db.ref('userWarRewards/' + S.uid).on('value', (snap) => { S.rewards = snap.val() || {}; renderBody(); updateDot(); });
    S.db.ref('clanLeaderboard').on('value', (s) => { S.lb = s.val() || {}; S.lbError = false; if (S.tab === 'lb') renderBody(); lbmRender(); },
      (err) => { console.warn('[clan] lb', err); S.lbError = true; lbmRender(); });
    S.db.ref('.info/serverTimeOffset').on('value', (s) => { serverOffset = Number(s.val()) || 0; });
    recoverRun().then(attachUser);
    setInterval(tick, 1000);
  }

  function waitBridge(tries) {
    if (window.GameBridge && document.body) { boot(); return; }
    if (tries > 80) return console.warn('[clan] không thấy window.GameBridge');
    setTimeout(() => waitBridge(tries + 1), 150);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => waitBridge(0));
  else waitBridge(0);

  // ---------------------------------------------------------------------
  // API cho game.js
  // ---------------------------------------------------------------------
  window.Clan = {
    open,
    getMyClanId: () => S.clanId,
    onRunEnd,          // endGame() trong ván War
    onAbort,           // toLobby() khi đang ở ván War
    onTokens: () => { renderChips(); },   // addClanTokens() gọi để cập nhật số Huy Hiệu
    _t: { cycleInfo, queueTransform, startTransform, finalizeTransform, buildWarDoc, sideTotals, botState, warAllDone, makeWarId, CFG }   // dùng cho kiểm thử
  };
})();
