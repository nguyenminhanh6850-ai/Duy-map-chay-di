/* Nối Từ Độc Quyền (Việt - Anh). Nạp SAU game.js. */
(function () {
  'use strict';
  const GB = window.GameBridge;
  if (!GB) return;

  const ROOT = 'wordchain_rooms';
  const TURN_SEC = 30;
  const TICKET = 5000, RESCUE = 5000, BRIBE = 7500, MAX_WRONG = 3, CRYSTAL_LIMIT = 5;
  const K_DAY = 'wc_crystal_day', K_TICKET = 'wc_ticket', K_PAID = 'wc_rewarded';

  const EXCLUSIVE_WORDS = ('duy-mập trọng-sét trọng-noble trọng-riding mu-rát tô-duy duy-quân-đội duy-rambo triều-prime tân-nika phát ông-hai bùi-bằng ryomen-nguyện nguyện messi-văn-phòng việt tiến quang dương-tào sò-nui bia-333 erica-field dark-forest night-city khỏi-nhoerrr chân-lý').split(' ');

  const norm = (w) => String(w).normalize('NFC').trim().toLowerCase();
  const normalizeChar = (ch) => String(ch || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('đ', 'd');
  const letters = (w) => w.match(/\p{L}/gu) || [];
  const firstChar = (w) => normalizeChar(letters(w)[0]);
  const lastChar = (w) => normalizeChar(letters(w).pop()); // bỏ qua số: bia-333 -> a

  const DICT = new Set(EXCLUSIVE_WORDS.map(norm).filter(Boolean));

  async function loadAndCleanDict(url, lang) {
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const text = await res.text();

      text.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed) return;

        if (lang === 'vi') {
          if (/^[A-ZĐÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴ]/.test(trimmed)) return;
          const w = norm(trimmed).replace(/\s+/g, '-');
          const parts = w.split('-');
          if (parts.length <= 2 && /^[\p{L}]+(-[\p{L}]+)*$/u.test(w)) {
            DICT.add(w);
          }
        } else {
          const w = norm(trimmed);
          if (w.length >= 3 && w.length <= 12 && /^[a-z]+$/.test(w) && /[aeiouy]/.test(w)) {
            DICT.add(w);
          }
        }
      });
    } catch (e) {
      console.warn('[wordchain] Không tải được từ điển:', url, e);
    }
  }

  Promise.all([
    loadAndCleanDict('./words-vi.txt', 'vi'),
    loadAndCleanDict('./words-en.txt', 'en')
  ]);

  // Chuỗi gõ bừa: không nguyên âm, lặp 3 ký tự, 5 phụ âm liền hoặc một tiếng quá dài
  const isJunk = (w) => w.split('-').some((part) => {
    const t = normalizeChar(part).replace(/đ/g, 'd').replace(/[0-9]/g, '');
    return t && (!/[aeiouy]/.test(t) || /(.)\1\1/.test(t) || /[^aeiouy]{5,}/.test(t) || t.length > 15);
  });
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const fmt = (n) => Number(n).toLocaleString('vi-VN');
  const uid = () => GB.lbUid;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* bỏ qua */ } };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const crystalUsed = () => { const s = load(K_DAY, {}); return s.d === today() ? s.n : 0; };

  let code = '', ref = null, room = null, offset = 0, busy = false;
  let seenTurn = '', seenNote = '', armed = '', pending = null;
  const now = () => Date.now() + offset;
  const players = (r) => Object.entries(r.players || {}).sort((a, b) => a[1].joinedAt - b[1].joinedAt);

  function say(msg) { const el = $('wcMsg'); if (el) el.textContent = msg; GB.showToast(msg); }
  function money(delta) { GB.coinBalance += delta; GB.saveEconomy(); GB.updateLobby(); }
  function pay(cost) {
    if (GB.coinBalance < cost) { say(`Chưa đủ Coin: cần ${fmt(cost)} Coin.`); return false; }
    money(-cost); return true;
  }
  function refundTicket() {
    if (!load(K_TICKET, null)) return;
    store(K_TICKET, null); money(TICKET); GB.showToast(`Đã hoàn vé ${fmt(TICKET)} Coin vì ván chưa bắt đầu.`);
  }
  // Mọi thay đổi phòng đều đi qua transaction; fn trả undefined = hủy.
  async function tx(target, fn) {
    try {
      const res = await target.transaction((r) => (r === null ? r : fn(r)), undefined, false);
      return res.committed && res.snapshot.exists();
    } catch (e) { console.warn('[wordchain]', e); say('Lỗi kết nối Firebase.'); return false; }
  }

  /* ---------- Logic lượt (chạy bên trong transaction) ---------- */
  function setTurn(r, id) {
    r.turn = id; r.turnNo = (r.turnNo || 0) + 1; r.wrong = 0;
    r.sec = TURN_SEC;
    r.deadline = now() + r.sec * 1000;
  }
  function nextAlive(r, from) {
    const o = r.order, i = o.indexOf(from);
    for (let k = 1; k <= o.length; k++) { const id = o[(i + k) % o.length]; if (r.players[id]?.alive) return id; }
    return null;
  }
  const note = (r, text, bribe) => { r.note = { id: `${now()}-${Math.random()}`, text, bribe: !!bribe }; };
  function eliminate(r, id, why) {
    const p = r.players[id];
    if (!p || !p.alive) return;
    const alive = r.order.filter((x) => r.players[x]?.alive);
    p.alive = false; p.rank = alive.length;
    note(r, `💥 ${p.name} bị loại (${why}).`);
    const left = alive.filter((x) => x !== id);
    if (left.length <= 1) {
      if (left[0]) r.players[left[0]].rank = 1;
      r.status = 'ended'; r.turn = null;
    } else if (r.turn === id) setTurn(r, nextAlive(r, id));
  }
  function accept(r, word) {
    r.used = (r.used || []).concat({ w: word, by: r.players[r.turn].name });
    r.letter = lastChar(word);
    setTurn(r, nextAlive(r, r.turn));
  }
  const isUsed = (r, w) => (r.used || []).some((u) => u.w === w);
  // Chỉ hợp lệ khi vẫn đúng lượt, đúng ván và còn giờ
  const myTurn = (r, turnNo) => r.status === 'playing' && r.turn === uid() && r.turnNo === turnNo && now() < r.deadline;

  /* ---------- Hành động ---------- */
  async function submit(raw) {
    const r = room, word = norm(raw);
    if (!r || !word || !myTurn(r, r.turnNo)) return;
    const turnNo = r.turnNo;
    let err = '';
    if (/\s/.test(word)) err = 'Sai định dạng: từ ghép phải nối bằng "-", không dùng dấu cách.';
    else if (!/^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$/u.test(word) || !letters(word).length) err = 'Sai định dạng: chỉ dùng chữ, số và "-".';
    else if (firstChar(word) !== r.letter) err = `Từ phải bắt đầu bằng chữ "${r.letter.toUpperCase()}".`;
    else if (isUsed(r, word)) err = 'Từ này đã dùng trong ván.';
    else if (!DICT.has(word) && isJunk(word)) err = 'Từ gõ bừa, không được chấp nhận.';
    if (err) {
      pending = null; $('wcBribe').hidden = true;
      say(`${err} (sai ${(r.wrong || 0) + 1}/${MAX_WRONG})`);
      GB.playTone(180, 0.15, 'sawtooth', 0.03);
      const input = $('wcInput'); input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
      await tx(ref, (x) => {
        if (!myTurn(x, turnNo)) return;
        x.wrong = (x.wrong || 0) + 1;
        if (x.wrong >= MAX_WRONG) eliminate(x, uid(), 'sai quá 3 lần');
        return x;
      });
      return;
    }
    if (!DICT.has(word)) {
      pending = { word, turnNo };
      $('wcBribe').hidden = false;
      say(`"${word}" không có trong từ điển. Gõ từ khác hoặc mua chuộc.`);
      return;
    }
    const ok = await tx(ref, (x) => { if (!myTurn(x, turnNo) || isUsed(x, word)) return; accept(x, word); return x; });
    if (ok) { $('wcInput').value = ''; GB.playUiSound('select'); }
  }

  async function spend(cost, apply) {
    if (busy || !pay(cost)) return;
    busy = true;
    const ok = await tx(ref, apply);
    if (!ok) { money(cost); say('Không kịp lượt, đã hoàn Coin.'); }
    busy = false;
  }
  function bribe() {
    if (!pending || !room || !myTurn(room, pending.turnNo)) return;
    const { word, turnNo } = pending;
    spend(BRIBE, (x) => {
      if (!myTurn(x, turnNo) || isUsed(x, word)) return;
      note(x, `💼 ${x.players[uid()].name} đã đút lót trọng tài 7.500 Coin để hợp thức hóa từ ${word.toUpperCase()}!`, true);
      accept(x, word); return x;
    });
  }
  function rescue() {
    if (!room || !myTurn(room, room.turnNo) || room.players[uid()].saved) return;
    const turnNo = room.turnNo;
    spend(RESCUE, (x) => {
      if (!myTurn(x, turnNo) || x.players[uid()].saved) return;
      const free = [...DICT].filter((w) => !isUsed(x, w));
      const fit = free.filter((w) => firstChar(w) === x.letter);
      const list = fit.length ? fit : free; // hết từ hợp chữ thì đổi chữ mới
      const w = list[Math.floor(Math.random() * list.length)];
      x.players[uid()].saved = true;
      note(x, `🆘 ${x.players[uid()].name} dùng Cứu Nguy: ${w}`);
      accept(x, w); return x;
    });
  }

  const newPlayer = () => ({
    name: GB.lbPlayerName(), char: GB.selectedCharacter || 'duy',
    joinedAt: now(), ready: false, online: true
  });

  async function create() {
    for (let i = 0; i < 8; i++) {
      const c = String(1000 + Math.floor(Math.random() * 9000));
      const target = GB.lbDb.ref(`${ROOT}/${c}`);
      const res = await target.transaction((r) => {
        if (r && now() - (r.createdAt || 0) < 3600000) return;
        return { host: uid(), status: 'waiting', createdAt: now(), gameId: `${c}-${now()}`, players: { [uid()]: newPlayer() } };
      }, undefined, false);
      if (res.committed) return attach(c);
    }
    say('Không tạo được phòng, hãy thử lại.');
  }
  async function join(c) {
    if (!/^\d{4}$/.test(c)) { say('Mã phòng gồm 4 chữ số.'); return false; }
    const ok = await tx(GB.lbDb.ref(`${ROOT}/${c}`), (r) => {
      r.players = r.players || {};
      if (r.status !== 'waiting' || (!r.players[uid()] && Object.keys(r.players).length >= 4)) return;
      r.players[uid()] = r.players[uid()] || newPlayer();
      return r;
    });
    if (ok) attach(c); else say('Phòng không tồn tại, đã đầy hoặc đang chơi.');
    return ok;
  }
  async function quick() {
    const snap = await GB.lbDb.ref(ROOT).orderByChild('status').equalTo('waiting').limitToLast(20).once('value');
    for (const [c, r] of Object.entries(snap.val() || {})) {
      const n = Object.keys(r.players || {}).length;
      if (n > 0 && n < 4 && now() - r.createdAt < 900000 && await join(c)) return;
    }
    await create();
  }

  function attach(c) {
    code = c; ref = GB.lbDb.ref(`${ROOT}/${c}`);
    seenTurn = seenNote = armed = '';
    ref.on('value', onRoom, () => say('Firebase từ chối đọc phòng (kiểm tra Rules).'));
  }
  function detach() {
    if (ref) { ref.off('value', onRoom); ref.child(`players/${uid()}`).onDisconnect().cancel(); }
    ref = room = pending = null; code = '';
    view();
  }
  async function leave() {
    if (!ref) { $('wcRoot').hidden = true; return; }
    if (room?.status === 'playing' && room.players[uid()]?.alive && !window.confirm('Rời trận sẽ bị xử thua và mất vé. Rời?')) return;
    const target = ref;
    let started = false;
    target.off('value', onRoom);
    await target.child(`players/${uid()}`).onDisconnect().cancel();
    await tx(target, (r) => {
      started = r.status !== 'waiting';
      if (r.status === 'playing') { eliminate(r, uid(), 'rời trận'); r.players[uid()].online = false; }
      else delete r.players?.[uid()];
      const rest = players(r).filter(([id, p]) => id !== uid() && p.online);
      if (!rest.length) return null;
      if (r.host === uid()) r.host = rest[0][0];
      return r;
    });
    if (started) store(K_TICKET, null); else refundTicket();
    detach();
  }

  async function ready() {
    if (busy || room?.players[uid()]?.ready || !pay(TICKET)) return;
    busy = true;
    store(K_TICKET, { code, gid: room.gameId });
    const ok = await tx(ref, (r) => {
      if (r.status !== 'waiting' || !r.players?.[uid()]) return;
      r.players[uid()].ready = true; return r;
    });
    if (!ok) refundTicket();
    busy = false;
  }
  const start = () => tx(ref, (r) => {
    const list = players(r);
    if (r.status !== 'waiting' || list.length < 2 || !list.every(([, p]) => p.ready)) return;
    r.order = list.map(([id]) => id);
    list.forEach(([, p]) => { p.alive = true; p.saved = false; p.rank = 0; });
    r.status = 'playing'; r.used = null; r.turnNo = 0;
    r.letter = 'abcdhmnst'[Math.floor(Math.random() * 9)];
    setTurn(r, r.order[Math.floor(Math.random() * r.order.length)]);
    return r;
  });
  const again = () => tx(ref, (r) => {
    if (r.status !== 'ended') return;
    for (const [id, p] of players(r)) {
      if (!p.online) delete r.players[id];
      else Object.assign(p, { ready: false, rank: 0, alive: false });
    }
    Object.assign(r, { status: 'waiting', gameId: `${code}-${now()}`, createdAt: now(), used: null, order: null, note: null, turn: null });
    return r;
  });

  function reward(r) {
    const rank = r.players[uid()]?.rank;
    if (!rank || load(K_PAID, '') === r.gameId) return;
    store(K_PAID, r.gameId);
    const used = crystalUsed();
    let crystal = 0, coin = 0;
    if (used < CRYSTAL_LIMIT) crystal = [0, 15, 5, 5, 0][rank];
    else coin = [0, 10000, 7500, 0, 0][rank];
    if (crystal) store(K_DAY, { d: today(), n: used + 1 });
    if (crystal || coin) { GB.addReward(crystal, coin); GB.playUiSound('claim'); }
    say(`Bạn đạt Top ${rank}${crystal ? `: +${crystal} Crystal` : coin ? `: +${fmt(coin)} Coin` : ', không có thưởng'}.`);
  }

  function onRoom(snap) {
    const r = snap.val();
    const me = r?.players?.[uid()];
    if (!r || !r.status || !me) { refundTicket(); detach(); say('Bạn đã rời phòng hoặc phòng đã đóng.'); return; }
    room = r;
    const mine = ref.child(`players/${uid()}`);
    // Chờ: mất mạng thì xóa khỏi phòng. Đang chơi: chỉ đánh dấu offline.
    const mode = r.status === 'waiting' ? 'wait' : 'play';
    if (armed !== mode || me.online === false) {
      armed = mode;
      mine.onDisconnect().cancel();
      if (mode === 'wait') mine.onDisconnect().remove();
      else mine.child('online').onDisconnect().set(false);
      if (me.online === false) mine.child('online').set(true);
    }
    if (r.status !== 'waiting' && me.ready) store(K_TICKET, null);
    if (r.note && r.note.id !== seenNote) {
      seenNote = r.note.id; say(r.note.text);
      if (r.note.bribe) [660, 880, 1320].forEach((f, i) => setTimeout(() => GB.playTone(f, 0.12, 'square', 0.03), i * 90));
    }
    // Chủ phòng thoát: người online vào sớm nhất nhận quyền
    const heir = players(r).find(([, p]) => p.online !== false);
    if (!r.players[r.host]?.online && heir?.[0] === uid()) tx(ref, (x) => {
      if (x.players?.[x.host]?.online) return;
      x.host = uid(); return x;
    });
    reward(r);
    view();
  }

  // Chống treo: người đến lượt đẩy ngay, chủ phòng sau 1s, người khác sau 3s.
  function tick() {
    const r = room;
    if (!r || r.status !== 'playing') return;
    const left = r.deadline - now();
    $('wcRing').style.setProperty('--p', `${Math.max(0, Math.min(100, left / (r.sec * 1000) * 100))}%`);
    $('wcRing').classList.toggle('low', left < 8000);
    $('wcSec').textContent = `${Math.max(0, Math.ceil(left / 1000))}s`;
    const wait = r.turn === uid() ? 0 : r.host === uid() ? 1000 : 3000;
    if (left <= -wait && !busy) {
      busy = true;
      const turnNo = r.turnNo;
      tx(ref, (x) => {
        if (x.status !== 'playing' || x.turnNo !== turnNo || now() < x.deadline) return;
        if (!x.players[x.host]?.online) x.host = x.order.find((id) => x.players[id]?.online) || x.host;
        eliminate(x, x.turn, 'hết giờ'); return x;
      }).finally(() => { busy = false; });
    }
  }

  /* ---------- Giao diện ---------- */
  function view() {
    const r = room;
    $('wcHome').hidden = !!r;
    $('wcRoom').hidden = !r;
    $('wcQuota').textContent = `${Math.max(0, CRYSTAL_LIMIT - crystalUsed())}/5 lượt Crystal hôm nay`;
    $('wcCoin').textContent = `🪙 ${fmt(GB.coinBalance)}`;
    if (!r) return;
    const me = r.players[uid()], list = players(r), playing = r.status === 'playing';
    const mine = playing && r.turn === uid();
    $('wcCode').textContent = `Phòng ${code}`;
    $('wcPlayers').innerHTML = list.map(([id, p]) => {
      const src = GB.characters[p.char]?.src;
      const state = r.status === 'waiting' ? (p.ready ? 'Sẵn sàng' : 'Đang chờ') : p.rank ? `Top ${p.rank}` : p.online ? 'Còn sống' : 'Mất mạng';
      return `<li class="${r.turn === id ? 'turn' : ''}${p.rank > 1 ? ' out' : ''}">${src ? `<img src="${esc(src)}" alt="">` : ''}<b>${esc(p.name)}${id === r.host ? ' 👑' : ''}</b><small>${state}</small></li>`;
    }).join('') + (r.status === 'waiting' ? '<li class="empty">Chờ người</li>'.repeat(4 - list.length) : '');
    const last = (r.used || []).slice(-1)[0];
    $('wcLast').innerHTML = last ? `Từ trước: <b>${esc(last.w.slice(0, -1))}<mark>${esc(last.w.slice(-1))}</mark></b>` : '';
    $('wcRing').style.setProperty('--p', playing ? $('wcRing').style.getPropertyValue('--p') : '100%');
    if (!playing) $('wcRing').classList.remove('low');
    $('wcSec').hidden = !playing;
    $('wcStage').hidden = r.status === 'waiting';
    $('wcLetter').textContent = r.status === 'ended' ? '🏆' : (r.letter || '').toUpperCase();
    $('wcWho').textContent = playing ? (mine ? 'Đến lượt bạn!' : `Lượt của ${r.players[r.turn]?.name}`) : r.status === 'ended' ? `${list.find(([, p]) => p.rank === 1)?.[1].name || ''} thắng!` : '';
    $('wcForm').hidden = !mine;
    $('wcRescue').disabled = !!me.saved;
    $('wcRescue').textContent = me.saved ? '🆘 Đã dùng Cứu Nguy' : '🆘 Cứu Nguy (5.000)';
    $('wcReady').hidden = r.status !== 'waiting';
    $('wcReady').disabled = !!me.ready;
    $('wcReady').textContent = me.ready ? 'Đã sẵn sàng' : 'Sẵn sàng (5.000 Coin)';
    $('wcStart').hidden = r.status !== 'waiting' || r.host !== uid();
    $('wcStart').disabled = list.length < 2 || !list.every(([, p]) => p.ready);
    $('wcAgain').hidden = r.status !== 'ended';
    $('wcHistory').innerHTML = (r.used || []).slice().reverse().map((u) => `<li><b>${esc(u.w)}</b> <small>${esc(u.by)}</small></li>`).join('');
    const key = `${r.gameId}:${r.turnNo}`;
    if (key !== seenTurn) {
      seenTurn = key; pending = null;
      const tile = $('wcLetter'); tile.classList.remove('flip'); void tile.offsetWidth; tile.classList.add('flip'); $('wcBribe').hidden = true; $('wcInput').value = '';
      if (mine) { GB.playTone(740, 0.1, 'triangle', 0.035); setTimeout(() => $('wcInput').focus(), 30); }
    }
  }

  const style = document.createElement('style');
  style.textContent = `
  #wcRoot{position:fixed;inset:0 0 auto;height:var(--app-h,100%);z-index:900;overflow:auto;color:var(--ink,#f4f9ea);font:15px/1.4 var(--font-ui,system-ui,sans-serif);background:radial-gradient(circle at 50% 0,#2d794b 0,transparent 55%),repeating-linear-gradient(45deg,#ffffff05 0 2px,transparent 2px 22px),#08170f;touch-action:pan-y}
  #wcRoot [hidden]{display:none!important}
  .wc-box{max-width:520px;margin:auto;padding:max(10px,env(safe-area-inset-top)) 14px 28px;text-align:center}
  .wc-box header{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .wc-chip{background:#0006;border:1px solid #d8f58b55;border-radius:99px;padding:6px 11px;font-size:12px;font-weight:700}
  .wc-box button,.wc-card button{font:700 15px var(--font-ui,sans-serif);border:0;border-radius:14px;padding:12px 16px;background:linear-gradient(#d8f58b,#a8dc4f);color:#08170f;box-shadow:0 4px 0 #4c7a22;cursor:pointer}
  .wc-box button:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #4c7a22}
  .wc-box button:disabled{opacity:.4;cursor:default}
  .wc-box .alt{background:#1a4229;color:#f4f9ea;box-shadow:0 4px 0 #05100a}
  .wc-box .gold{background:linear-gradient(#ffe58a,#ffd34d);box-shadow:0 4px 0 #b8860b}
  .wc-box input{min-width:0;flex:1;font:700 18px var(--font-ui,sans-serif);padding:12px;border-radius:14px;border:2px solid #a8dc4f;background:#f4f9ea;color:#08170f;text-align:center;-webkit-user-select:text;user-select:text}
  .wc-row{display:flex;gap:8px;margin:10px 0}.wc-row>button{flex:1}.wc-row input+button{flex:0 0 auto}
  .wc-tiles{display:flex;justify-content:center;gap:7px;margin:14px 0}
  .wc-tiles i{width:46px;height:52px;display:grid;place-items:center;font:700 28px var(--font-title,sans-serif);background:#ffd34d;color:#17462a;border-radius:10px;box-shadow:0 6px 0 #b8860b;transform:rotate(-6deg)}
  .wc-tiles i:nth-child(even){transform:rotate(6deg);background:#d8f58b;box-shadow:0 6px 0 #4c7a22}
  .wc-box h2{font:700 30px var(--font-title,sans-serif);margin:4px 0}
  .wc-info{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
  .wc-info div{background:#0005;border-radius:14px;padding:10px 4px;font-size:12px}.wc-info b{display:block;font-size:18px;color:#ffd34d}
  #wcMsg{min-height:42px;margin:8px 0;color:#ffd34d;font-weight:600}
  .wc-box ul{list-style:none;padding:0;margin:0}
  #wcPlayers{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
  #wcPlayers li{min-width:0;background:#0f2819;border:2px solid #ffffff14;border-radius:14px;padding:8px 3px;display:flex;flex-direction:column;align-items:center;font-size:12px;overflow-wrap:anywhere}
  #wcPlayers li.turn{border-color:#ffd34d;background:#2a4a22;box-shadow:0 0 18px #ffd34d66}
  #wcPlayers li.out{opacity:.4;filter:grayscale(1)}#wcPlayers li.empty{border-style:dashed;opacity:.5;justify-content:center;min-height:92px}
  #wcPlayers img{width:46px;height:46px;object-fit:contain;border-radius:50%;background:#ffffff14}
  #wcRing{--p:100%;--c:#a8dc4f;width:166px;height:166px;margin:16px auto 8px;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(var(--c) var(--p),#ffffff17 0)}
  #wcRing::before{content:'';position:absolute;inset:10px;border-radius:50%;background:#0d2218}
  #wcRing.low{--c:#ff6b5e;animation:wcPulse .8s infinite}
  #wcLetter{position:relative;width:98px;height:106px;display:grid;place-items:center;font:700 70px var(--font-title,sans-serif);background:#ffd34d;color:#17462a;border-radius:18px;box-shadow:0 7px 0 #b8860b}
  #wcLetter.flip{animation:wcFlip .4s}
  #wcSec{position:absolute;bottom:-4px;background:#08170f;border-radius:99px;padding:2px 12px;font-weight:700}
  #wcWho{font:700 22px var(--font-title,sans-serif)}
  .wc-box mark{background:none;color:#ffd34d}
  .shake{animation:wcShake .3s}
  #wcHistory{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-height:170px;overflow:auto;margin-top:14px;padding:3px}
  #wcHistory li{background:#1a4229;border-radius:12px;padding:5px 11px;font-weight:700}#wcHistory li:first-child{outline:2px solid #ffd34d}
  #wcHistory small{display:block;font-weight:400;font-size:10px;color:#9db8a2}
  .wc-card{padding:14px;border-radius:16px;background:linear-gradient(135deg,#2d794b,#0f2819);border:2px solid #ffd34d;color:#f4f9ea;text-align:center;display:grid;gap:8px;justify-items:center}
  @keyframes wcFlip{from{transform:rotateX(90deg) scale(.7)}}
  @keyframes wcPulse{50%{transform:scale(1.05)}}
  @keyframes wcShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
  @media(prefers-reduced-motion:reduce){#wcRoot *{animation:none!important}}`;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'wcRoot'; root.hidden = true;
  root.innerHTML = `<div class="wc-box">
    <header><button class="alt" data-a="leave">✕ Thoát</button><span class="wc-chip" id="wcCoin"></span><span class="wc-chip" id="wcQuota"></span></header>
    <p id="wcMsg" aria-live="polite"></p>
    <section id="wcHome">
      <div class="wc-tiles"><i>N</i><i>Ố</i><i>I</i><i>T</i><i>Ừ</i></div>
      <h2>Nối Từ Độc Quyền</h2><div>Việt - Anh, 2–4 người. Từ ghép viết liền bằng "-", ví dụ cà-phê.</div>
      <div class="wc-row"><button class="gold" data-a="quick">⚡ Ghép nhanh</button><button data-a="create">➕ Tạo phòng</button></div>
      <form id="wcJoin" class="wc-row"><input id="wcJoinCode" inputmode="numeric" maxlength="4" placeholder="Mã phòng 4 số"><button class="alt">Vào</button></form>
      <div class="wc-info"><div><b>5.000</b>Coin vé mỗi ván</div><div><b>30s</b>mỗi lượt</div><div><b>15 💎</b>cho Top 1</div></div>
    </section>
    <section id="wcRoom" hidden>
      <h2 id="wcCode"></h2>
      <ul id="wcPlayers"></ul>
      <div id="wcStage"><div id="wcRing"><div id="wcLetter"></div><span id="wcSec"></span></div><div id="wcWho"></div><div id="wcLast"></div></div>
      <form id="wcForm" autocomplete="off">
        <div class="wc-row"><input id="wcInput" maxlength="40" autocapitalize="off" spellcheck="false" placeholder="Nhập từ của bạn"><button>Nối ➤</button></div>
        <div class="wc-row"><button type="button" class="alt" id="wcRescue" data-a="rescue"></button><button type="button" class="gold" id="wcBribe" data-a="bribe" hidden>💼 Mua Chuộc Trọng Tài (7.500 Coin)</button></div>
      </form>
      <div class="wc-row"><button class="gold" id="wcReady" data-a="ready"></button><button id="wcStart" data-a="start">▶ Bắt đầu</button><button id="wcAgain" data-a="again">🔁 Ván mới</button></div>
      <ul id="wcHistory"></ul>
    </section></div>`;
  document.body.appendChild(root);

  const actions = { leave, quick, create, ready, start, again, rescue, bribe };
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a) Promise.resolve(actions[a]()).catch((err) => { console.warn(err); say('Lỗi kết nối Firebase.'); });
  });
  $('wcForm').addEventListener('submit', (e) => { e.preventDefault(); submit($('wcInput').value); });
  $('wcJoin').addEventListener('submit', (e) => { e.preventDefault(); join($('wcJoinCode').value.trim()); });
  // Chặn phím tắt của game (Space/W/R sẽ bắt đầu chạy) khi đang mở Nối Từ.
  window.addEventListener('keydown', (e) => { if (!root.hidden) e.stopPropagation(); }, true);
  setInterval(tick, 200);

  GB.registerMiniGame({
    id: 'wordchain',
    render: () => `<div class="wc-card"><b>🔤 Nối Từ Độc Quyền (Việt - Anh)</b><br><small>${Math.max(0, CRYSTAL_LIMIT - crystalUsed())}/5 lượt Crystal hôm nay</small><br><button type="button" data-wc-open>Vào chơi</button></div>`,
    onClick(e) {
      if (!e.target.closest('[data-wc-open]')) return;
      if (!GB.lbDb) { GB.showToast('Chưa kết nối được Firebase.'); return; }
      GB.closeModal();
      root.hidden = false;
      view();
    }
  });

  if (GB.lbDb) {
    GB.lbDb.ref('.info/serverTimeOffset').on('value', (s) => { offset = s.val() || 0; });
    // Hoàn vé nếu lần trước thoát khi ván chưa bắt đầu
    const t = load(K_TICKET, null);
    if (t) GB.lbDb.ref(`${ROOT}/${t.code}`).once('value').then((s) => {
      const r = s.val();
      if (r && r.gameId === t.gid && r.status !== 'waiting' && r.players?.[uid()]) store(K_TICKET, null);
      else {
        if (r?.status === 'waiting') s.ref.child(`players/${uid()}`).remove();
        refundTicket();
      }
    }).catch(() => {});
  }
})();
