/* Gián Điệp Là Who? — online 3–4 người. Nạp SAU game.js. Chỉ dùng Math.random(). */
(function () {
  'use strict';
  const GB = window.GameBridge;
  if (!GB) return;

  const ROOT = 'spy_rooms';
  const TICKET = 5000, BRIBE = 7500, CLUE_SEC = 25, VOTE_SEC = 20, OFFLINE_SEC = 20, CLUE_MAX = 45;
  const WIN_CRYSTAL = 5, WIN_COIN = 10000;
  const SILENT = '(Im lặng)', MUTED = 'Khỏi nhoerrr 😏 (Bị khóa mõm)';
  const K_TICKET = 'spy_ticket', K_PAID = 'spy_rewarded', K_GAME = 'spy_game';

  const PAIRS = [
    ['Bia 333', 'Lon Sting'], ['Duy Quân đội', 'Duy Rambo'], ['Tô Duy', 'Tô Duy Buddha'], ['Tân', 'Tân Nika'],
    ['Trọng Sét', 'Trọng Riding'], ['Triều', 'Triều Prime'], ['Nguyện', 'Ryomen Nguyện'], ['Bùi Bằng', 'Dương Tào'],
    ['Xe điện VF 3', 'Xe buýt đêm'], ['Cầu khỉ', 'Bạt nhún'], ['Night City', 'Dark Forest'], ['Erica Field', 'Làng Quê'],
    ['Phát', 'Phát Goku'], ['Tiến', 'Super Tiến'], ['Mu Rát', 'Trọng Noble'], ['Điếu cày', 'Cây chổi'],
    ['Ông Duy', 'Ông Hai'], ['Sò Nui', 'Bùa May Mắn'], ['Nón Bảo Hiểm', 'Khiên Phấn Trắng'], ['Đám Mây Đen', 'Đại bàng núi'],
    ['Giàn giáo', 'Tường công trường'], ['Bãi Biển', 'Hoàng Hôn'], ['Trường Học', 'Bảng Đen'], ['Gacha', 'Vé Số'],
    ['Boss Xe Tăng', 'Máy cày'], ['Quang', 'Việt'], ['Katana', 'Thiên Luân Kiếm'], ['Kamehameha', 'Laser mắt đỏ']
  ];

  /* ---------- Tiện ích ---------- */
  const uid = () => GB.lbUid;
  const fmt = (n) => Number(n).toLocaleString('vi-VN');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* bỏ qua */ } };
  const plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  const words = (s) => String(s).normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  // Chặn cả cụm từ khóa (kể cả gõ không dấu / viết liền) và từng tiếng từ 3 ký tự của nó
  function leaks(clue, key) {
    const c = ` ${plain(clue)} `, k = plain(key);
    if (c.includes(` ${k} `) || c.includes(` ${k.replace(/ /g, '')} `)) return true;
    const mine = words(clue);
    return words(key).some((w) => w.length >= 3 && mine.includes(w));
  }

  let code = '', ref = null, room = null, offset = 0;
  let busy = false, ticking = false, picking = false, hideWord = false, quitArmed = 0, seenNote = '', seenStep = '';
  const now = () => Date.now() + offset;
  const bySeat = (r) => Object.entries(r.players || {}).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
  const alive = (r) => (r.order || []).filter((id) => r.players?.[id]?.alive);

  function say(msg) { const el = $('spMsg'); if (el) el.textContent = msg; GB.showToast(msg); }
  function money(delta) { GB.coinBalance += delta; GB.saveEconomy(); GB.updateLobby(); }
  function pay(cost) {
    if (GB.coinBalance < cost) { say(`Chưa đủ Coin: cần ${fmt(cost)} Coin.`); return false; }
    money(-cost); return true;
  }
  // Vé chỉ được hoàn nếu ván của vé đó chưa bắt đầu với mình
  function settleTicket(r) {
    const t = load(K_TICKET, null);
    if (!t) return;
    store(K_TICKET, null);
    if (r && r.gameId === t.gid && r.order?.includes(uid())) return;
    money(TICKET);
    GB.showToast(`Đã hoàn vé ${fmt(TICKET)} Coin vì ván chưa bắt đầu.`);
  }
  async function tx(target, fn) {
    try { return await target.transaction((r) => (r === null ? r : fn(r)), undefined, false); }
    catch (e) { console.warn('[spy]', e); say('Lỗi kết nối Firebase.'); return null; }
  }

  /* ---------- Luật chơi (chỉ chạy bên trong transaction) ---------- */
  const note = (r, text) => { r.note = { id: `${now()}-${Math.random()}`, text }; };
  function setPhase(r, phase, turn) {
    r.phase = phase; r.turn = turn || null; r.step = (r.step || 0) + 1;
    r.deadline = now() + (phase === 'clue' ? CLUE_SEC : VOTE_SEC) * 1000;
  }
  function nextClue(r, from) {
    for (let i = from ? r.order.indexOf(from) + 1 : 0; i < r.order.length; i++) {
      if (r.players[r.order[i]]?.alive) return setPhase(r, 'clue', r.order[i]);
    }
    r.votes = null;
    setPhase(r, 'vote');
  }
  function checkWin(r) {
    const a = alive(r);
    if (a.includes(r.spy) && a.length > 2) return false;
    r.winner = a.includes(r.spy) ? 'spy' : 'civ';
    r.status = 'ended'; r.phase = r.turn = null;
    return true;
  }
  function putClue(r, id, text) {
    const p = r.players[id];
    r.clues = r.clues || {};
    r.clues[`r${r.round}_${id}`] = { round: r.round, id, name: p.name, text: p.muted === r.round ? MUTED : text, n: r.step };
  }
  const allVoted = (r) => {
    const voters = alive(r).filter((id) => r.players[id].online !== false);
    return voters.length > 0 && voters.every((id) => r.votes?.[id]);
  };
  function resolveVote(r) {
    const live = alive(r), count = {};
    for (const [voter, target] of Object.entries(r.votes || {})) {
      if (live.includes(voter) && live.includes(target)) count[target] = (count[target] || 0) + 1;
    }
    const top = Math.max(0, ...Object.values(count));
    const picked = Object.keys(count).filter((id) => count[id] === top);
    if (picked.length === 1) {
      const p = r.players[picked[0]];
      p.alive = false;
      note(r, `🗳️ ${p.name} bị loại với ${top} phiếu.`);
    } else note(r, '🤝 Hòa phiếu, không ai bị loại.');
    r.votes = null;
    if (checkWin(r)) return;
    r.round += 1;
    nextClue(r);
  }
  // Xử thua người rời trận hoặc mất mạng quá lâu
  function forfeit(r, id, why) {
    const p = r.players?.[id];
    if (!p) return;
    const wasAlive = p.alive;
    p.alive = false; p.quit = true; p.online = false;
    note(r, `🚪 ${p.name} ${why}, bị xử thua.`);
    if (!wasAlive || checkWin(r)) return;
    if (r.phase === 'clue' && r.turn === id) nextClue(r, id);
    else if (r.phase === 'vote') {
      for (const [v, t] of Object.entries(r.votes || {})) if (v === id || t === id) delete r.votes[v];
      if (allVoted(r)) resolveVote(r);
    }
  }

  /* ---------- Phòng ---------- */
  const newPlayer = () => ({ name: GB.lbPlayerName(), char: GB.selectedCharacter || 'duy', joinedAt: now(), ready: false, online: true });

  async function create() {
    for (let i = 0; i < 8; i++) {
      const c = String(1000 + Math.floor(Math.random() * 9000));
      const res = await GB.lbDb.ref(`${ROOT}/${c}`).transaction((r) => {
        if (r && now() - (r.createdAt || 0) < 3600000) return;
        return { host: uid(), status: 'waiting', createdAt: now(), gameId: `${c}-${now()}`, players: { [uid()]: newPlayer() } };
      }, undefined, false);
      if (res.committed) return attach(c);
    }
    say('Không tạo được phòng, hãy thử lại.');
  }
  async function join(c, silent) {
    if (ref) return true;
    if (!/^\d{4}$/.test(c)) { say('Mã phòng gồm 4 chữ số.'); return false; }
    const res = await tx(GB.lbDb.ref(`${ROOT}/${c}`), (r) => {
      if (!r.status) return;
      r.players = r.players || {};
      const me = r.players[uid()];
      if (me) { if (me.quit) return; me.online = true; return r; } // vào lại
      if (r.status !== 'waiting' || Object.keys(r.players).length >= 4) return;
      r.players[uid()] = newPlayer();
      return r;
    });
    const ok = !!(res?.committed && res.snapshot.val()?.players?.[uid()]);
    if (ok) attach(c); else if (!silent) say('Phòng không tồn tại, đã đầy hoặc đang chơi.');
    return ok;
  }
  async function quick() {
    const snap = await GB.lbDb.ref(ROOT).orderByChild('status').equalTo('waiting').limitToLast(20).once('value');
    for (const [c, r] of Object.entries(snap.val() || {})) {
      const n = Object.values(r.players || {}).filter((p) => p.online).length;
      if (n > 0 && n < 4 && now() - r.createdAt < 900000 && await join(c, true)) return;
    }
    await create();
  }
  let armed = '';
  function attach(c) {
    code = c; ref = GB.lbDb.ref(`${ROOT}/${c}`);
    armed = seenNote = seenStep = ''; picking = false; hideWord = false;
    $('spMsg').textContent = '';
    ref.on('value', onRoom, () => say('Firebase từ chối đọc phòng (kiểm tra Rules).'));
  }
  function detach() {
    if (ref) { ref.off('value', onRoom); ref.child(`players/${uid()}`).onDisconnect().cancel(); }
    ref = room = null; code = '';
    view();
  }
  async function leave() {
    if (!ref) { root.hidden = true; return; }
    if (room?.status === 'playing' && Date.now() - quitArmed > 3000) {
      quitArmed = Date.now();
      say('Rời bây giờ là xử thua, mất vé. Bấm Thoát lần nữa để rời.');
      return;
    }
    const target = ref;
    let after = null;
    target.off('value', onRoom);
    await target.child(`players/${uid()}`).onDisconnect().cancel();
    const res = await tx(target, (r) => {
      if (r.status === 'playing') forfeit(r, uid(), 'đã rời trận');
      else if (r.players) delete r.players[uid()];
      after = JSON.parse(JSON.stringify(r));
      const heir = bySeat(r).find(([id, p]) => id !== uid() && p.online);
      if (!heir) return null;
      if (r.host === uid()) r.host = heir[0];
      return r;
    });
    if (!res) { armed = ''; target.on('value', onRoom); return; }
    settleTicket(after);
    store(K_GAME, null);
    detach();
  }

  async function ready() {
    if (busy || !room || room.players[uid()]?.ready || !pay(TICKET)) return;
    busy = true;
    store(K_TICKET, { code, gid: room.gameId });
    const res = await tx(ref, (r) => {
      if (r.status !== 'waiting' || !r.players?.[uid()]) return;
      r.players[uid()].ready = true; return r;
    });
    if (!res?.committed) settleTicket(null);
    busy = false;
  }
  const canStart = (r) => {
    const list = bySeat(r);
    return r.status === 'waiting' && list.length >= 3 && list.length <= 4 && list.every(([, p]) => p.ready && p.online);
  };
  const start = () => tx(ref, (r) => {
    if (r.host !== uid() || !canStart(r)) return;
    const order = bySeat(r).map(([id]) => id);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const pair = [...PAIRS[Math.floor(Math.random() * PAIRS.length)]];
    if (Math.random() < 0.5) pair.reverse();
    order.forEach((id) => Object.assign(r.players[id], { alive: true, quit: false, peek: false, bribed: false, muted: 0 }));
    Object.assign(r, { status: 'playing', order, spy: order[Math.floor(Math.random() * order.length)], civWord: pair[0], spyWord: pair[1], round: 1, clues: null, votes: null, winner: null, createdAt: now() });
    note(r, '🕵️ Ván bắt đầu. Có một Gián Điệp trong phòng!');
    nextClue(r);
    return r;
  });
  const again = () => tx(ref, (r) => {
    if (r.status !== 'ended') return;
    for (const [id, p] of bySeat(r)) {
      if (!p.online) delete r.players[id];
      else Object.assign(p, { ready: false, alive: false, quit: false, peek: false, bribed: false, muted: 0 });
    }
    Object.assign(r, { status: 'waiting', gameId: `${code}-${now()}`, createdAt: now(), order: null, spy: null, civWord: null, spyWord: null, clues: null, votes: null, winner: null, note: null, phase: null, turn: null });
    return r;
  });

  /* ---------- Hành động trong ván ---------- */
  const myWord = (r) => (r.spy === uid() ? r.spyWord : r.civWord);
  async function submit() {
    const r = room, input = $('spInput'), text = input.value.replace(/\s+/g, ' ').trim().slice(0, CLUE_MAX);
    if (!r || !text || r.turn !== uid()) return;
    if (leaks(text, myWord(r))) { say('Không được nhắc từ khóa của chính mình!'); GB.playTone(180, 0.15, 'sawtooth', 0.25); return; }
    const step = r.step;
    const res = await tx(ref, (x) => {
      if (x.status !== 'playing' || x.step !== step || x.turn !== uid() || now() >= x.deadline) return;
      putClue(x, uid(), text); nextClue(x, uid()); return x;
    });
    if (res?.committed) { input.value = ''; GB.playUiSound('select'); }
  }
  async function vote(target) {
    const step = room?.step;
    await tx(ref, (x) => {
      if (x.status !== 'playing' || x.phase !== 'vote' || x.step !== step) return;
      if (target === uid() || !x.players[uid()]?.alive || !x.players[target]?.alive || x.votes?.[uid()]) return;
      x.votes = x.votes || {};
      x.votes[uid()] = target;
      if (allVoted(x)) resolveVote(x);
      return x;
    });
  }
  async function spend(apply) {
    if (busy || !pay(BRIBE)) return;
    busy = true;
    const res = await tx(ref, (x) => {
      const me = x.players?.[uid()];
      if (x.status !== 'playing' || !me?.alive || me.bribed || !apply(x, me)) return;
      me.bribed = true; return x;
    });
    if (!res?.committed) { money(BRIBE); say('Mua chuộc không thành, đã hoàn Coin.'); }
    picking = false; busy = false;
    view();
  }
  function bribe() {
    if (!room || room.players[uid()]?.bribed) return;
    if (room.spy === uid()) return spend((x, me) => (me.peek = true));
    picking = !picking;
    view();
  }
  const muzzle = (target) => spend((x) => {
    const p = x.players[target];
    if (target === uid() || !p?.alive || p.muted === x.round) return false;
    p.muted = x.round;
    const clue = x.clues?.[`r${x.round}_${target}`];
    if (clue) clue.text = MUTED;
    note(x, `🤐 Ông Duy vừa nhận phong bì và khóa mõm ${p.name}!`);
    return true;
  });

  function reward(r) {
    const me = r.players[uid()];
    if (r.status !== 'ended' || me.quit || !r.order?.includes(uid())) return;
    const paid = load(K_PAID, []);
    if (paid.includes(r.gameId)) return;
    store(K_PAID, paid.concat(r.gameId).slice(-30));
    store(K_GAME, null);
    if ((r.spy === uid()) === (r.winner === 'spy')) {
      GB.addReward(WIN_CRYSTAL, WIN_COIN); GB.playUiSound('claim');
      say(`Phe bạn thắng: +${fmt(WIN_COIN)} Coin và +${WIN_CRYSTAL} Crystal!`);
    } else say('Phe bạn thua, hẹn ván sau!');
  }

  function onRoom(snap) {
    const r = snap.val();
    const me = r?.players?.[uid()];
    if (!r || !r.status || !me || me.quit) { settleTicket(r); store(K_GAME, null); detach(); say('Bạn đã rời phòng hoặc phòng đã đóng.'); return; }
    room = r;
    // Đang chờ: rớt mạng thì xóa khỏi phòng. Đã vào ván: chỉ đánh dấu offline.
    const mine = ref.child(`players/${uid()}`);
    const mode = r.status === 'waiting' ? 'wait' : 'play';
    if (armed !== mode || me.online === false) {
      armed = mode;
      mine.onDisconnect().cancel();
      if (mode === 'wait') mine.onDisconnect().remove();
      else mine.onDisconnect().update({ online: false, offAt: { '.sv': 'timestamp' } });
      if (me.online === false) mine.child('online').set(true);
    }
    if (r.status !== 'waiting' && r.order?.includes(uid())) {
      store(K_TICKET, null);
      if (r.status === 'playing') store(K_GAME, { code, gid: r.gameId });
    }
    if (r.note && r.note.id !== seenNote) { seenNote = r.note.id; say(r.note.text); }
    const heir = bySeat(r).find(([, p]) => p.online !== false);
    if (r.players[r.host]?.online !== true && heir?.[0] === uid()) tx(ref, (x) => {
      if (x.players?.[x.host]?.online) return;
      x.host = uid(); return x;
    });
    reward(r);
    view();
  }

  // Hết giờ: người đến lượt đẩy ngay, chủ phòng sau 1s, người khác sau 3s (phòng treo).
  function tick() {
    const r = room;
    if (!r || r.status !== 'playing') return;
    const left = r.deadline - now(), total = (r.phase === 'clue' ? CLUE_SEC : VOTE_SEC) * 1000;
    $('spBar').style.width = `${Math.max(0, Math.min(100, left / total * 100))}%`;
    $('spSec').textContent = `${Math.max(0, Math.ceil(left / 1000))}s`;
    if (ticking) return;
    const wait = r.turn === uid() ? 0 : r.host === uid() ? 1000 : 3000;
    const gone = (r.order || []).find((id) => { const p = r.players[id]; return p && !p.quit && p.online === false && now() - (p.offAt || now()) > OFFLINE_SEC * 1000; });
    if (left > -wait && !gone) return;
    ticking = true;
    const step = r.step;
    tx(ref, (x) => {
      if (x.status !== 'playing') return;
      if (gone) {
        const p = x.players?.[gone];
        if (!p || p.quit || p.online !== false) return;
        forfeit(x, gone, 'mất mạng quá lâu'); return x;
      }
      if (x.step !== step || now() < x.deadline) return;
      if (x.phase === 'clue') { const id = x.turn; putClue(x, id, SILENT); nextClue(x, id); }
      else resolveVote(x);
      return x;
    }).finally(() => { ticking = false; });
  }

  /* ---------- Giao diện ---------- */
  const style = document.createElement('style');
  style.textContent = `
  #spyRoot{position:fixed;inset:0 0 auto;height:var(--app-h,100%);z-index:900;overflow:auto;box-sizing:border-box;color:#f3e6c4;font:15px/1.4 var(--font-ui,system-ui,sans-serif);background:radial-gradient(ellipse at 50% -10%,#5a4a2a 0,transparent 55%),#161a2b;touch-action:pan-y;-webkit-overflow-scrolling:touch}
  #spyRoot *{box-sizing:border-box}#spyRoot [hidden]{display:none!important}
  .sp-box{max-width:520px;margin:auto;padding:max(10px,env(safe-area-inset-top)) 14px calc(24px + env(safe-area-inset-bottom));text-align:center}
  .sp-box header{display:flex;justify-content:space-between;gap:8px;align-items:center}
  .sp-box button,.sp-card button{font:700 15px var(--font-ui,system-ui,sans-serif);border:0;border-radius:12px;padding:12px 14px;background:#ffc23d;color:#221a08;box-shadow:0 4px 0 #9a6b0c;cursor:pointer}
  .sp-box button:active:not(:disabled){transform:scale(.95)}.sp-box button:disabled{opacity:.4}
  .sp-box button:focus-visible{outline:3px solid #fff}
  .sp-box .alt{background:#2b3250;color:#f3e6c4;box-shadow:0 4px 0 #0b0d17}
  .sp-box .red{background:#e4483c;color:#fff;box-shadow:0 4px 0 #8c231b}
  .sp-row{display:flex;gap:8px;margin:10px 0;flex-wrap:wrap}.sp-row>button{flex:1}
  .sp-box input{flex:1;min-width:0;font:600 16px var(--font-ui,system-ui,sans-serif);padding:12px;border-radius:12px;border:2px solid #ffc23d;background:#f3e6c4;color:#221a08;-webkit-user-select:text;user-select:text}
  .sp-box h2{font:700 28px var(--font-title,system-ui,sans-serif);margin:8px 0}
  #spMsg{min-height:22px;margin:8px 0;color:#ffc23d;font-weight:600}
  .sp-box .spSecret{display:block;width:100%;margin:6px 0 10px;background:#f3e6c4;color:#221a08;border:2px dashed #9a6b0c;box-shadow:0 8px 20px #0008;transform:rotate(-1deg);font-weight:500}
  .spSecret b{display:block;font:700 30px var(--font-title,system-ui,sans-serif)}
  .spSecret i{display:inline-block;font-style:normal;font-weight:800;color:#b3261e;border:2px solid #b3261e;border-radius:6px;padding:0 8px;transform:rotate(-4deg)}
  .spTime{height:8px;background:#ffffff1c;border-radius:9px;overflow:hidden}.spTime div{height:100%;background:#e4483c}
  #spPlayers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0}
  .sp-box .spP{padding:7px 3px;display:flex;flex-direction:column;align-items:center;font-size:12px;background:#222842;color:#f3e6c4;box-shadow:none;border:2px solid #ffffff18;overflow-wrap:anywhere}
  .sp-box .spP:disabled{opacity:1}.sp-box .spP.turn{border-color:#ffc23d;background:#3a3420}
  .sp-box .spP.can{border-color:#e4483c;background:#3b2230}.sp-box .spP.out{opacity:.4;filter:grayscale(1)}
  .spP img{width:44px;height:44px;object-fit:contain}
  #spClues{list-style:none;margin:10px 0;padding:0;max-height:220px;overflow:auto;text-align:left}
  #spClues li{background:#222842;border-radius:10px;padding:7px 10px;margin-bottom:5px;overflow-wrap:anywhere}
  #spClues li.round{background:none;text-align:center;color:#aab0cc;font-size:12px;padding:2px}
  .sp-card{display:grid;gap:8px;justify-items:center;text-align:center;padding:14px;border-radius:16px;background:#161a2b;color:#f3e6c4;border:2px solid #ffc23d}`;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'spyRoot'; root.hidden = true;
  root.innerHTML = `<div class="sp-box">
    <header><button type="button" class="alt" data-a="leave">✕ Thoát</button><span id="spCoin"></span></header>
    <p id="spMsg" aria-live="polite"></p>
    <section id="spHome">
      <h2>🕵️ Gián Điệp Là Who?</h2>
      <p>3–4 người. Mỗi người nhận một từ khóa, riêng Gián Điệp nhận từ hơi khác. Gợi ý khéo, rồi vote đúng kẻ lạ.</p>
      <p>Vé ${fmt(TICKET)} Coin. Phe thắng nhận ${fmt(WIN_COIN)} Coin và ${WIN_CRYSTAL} 💎.</p>
      <div class="sp-row"><button type="button" data-a="quick">⚡ Ghép nhanh</button><button type="button" class="alt" data-a="create">➕ Tạo phòng</button></div>
      <form id="spJoin" class="sp-row" autocomplete="off"><input id="spJoinCode" inputmode="numeric" maxlength="4" placeholder="Mã phòng 4 số"><button>Vào phòng</button></form>
    </section>
    <section id="spRoom" hidden>
      <h2 id="spCode"></h2>
      <button type="button" id="spSecret" class="spSecret" data-a="hide"></button>
      <div id="spPhaseBox"><b id="spPhase"></b> <span id="spSec"></span><div class="spTime"><div id="spBar"></div></div></div>
      <div id="spPlayers"></div>
      <ul id="spClues"></ul>
      <form id="spForm" class="sp-row" autocomplete="off"><input id="spInput" maxlength="${CLUE_MAX}" placeholder="Gợi ý ngắn, đừng lộ từ khóa"><button>Gửi</button></form>
      <div class="sp-row"><button type="button" class="red" id="spBribe" data-a="bribe"></button></div>
      <div class="sp-row" id="spTargets"></div>
      <div class="sp-row"><button type="button" id="spReady" data-a="ready"></button><button type="button" id="spStart" data-a="start">▶ Bắt đầu</button><button type="button" id="spAgain" data-a="again">🔁 Ván mới</button></div>
    </section></div>`;
  document.body.appendChild(root);
  function $(id) { return root.querySelector(`#${id}`); }

  function view() {
    const r = room;
    $('spHome').hidden = !!r;
    $('spRoom').hidden = !r;
    $('spCoin').textContent = `🪙 ${fmt(GB.coinBalance)}`;
    if (!r) return;
    const me = r.players[uid()], list = bySeat(r), playing = r.status === 'playing', ended = r.status === 'ended';
    const isSpy = r.spy === uid(), voting = playing && r.phase === 'vote', myTurn = playing && r.turn === uid();
    const stepKey = `${r.gameId}:${r.step}`;
    if (stepKey !== seenStep) {
      seenStep = stepKey; $('spInput').value = '';
      if (myTurn) { GB.playTone(740, 0.12, 'triangle', 0.3); setTimeout(() => $('spInput').focus(), 30); }
    }
    $('spCode').textContent = `Phòng ${code}`;

    const secret = $('spSecret');
    secret.hidden = r.status === 'waiting' || !r.order?.includes(uid());
    if (ended) {
      secret.innerHTML = `<b>${r.winner === 'spy' ? 'Gián Điệp thắng!' : 'Dân Thường thắng!'}</b>Gián Điệp: ${esc(r.players[r.spy]?.name || 'đã rời')}<br>Dân: ${esc(r.civWord)} · Gián Điệp: ${esc(r.spyWord)}`;
    } else if (!secret.hidden) {
      secret.innerHTML = hideWord ? '<b>🔒 Đã che</b>Chạm để xem lại' :
        `<i>${isSpy ? 'GIÁN ĐIỆP' : 'DÂN THƯỜNG'}</i><b>${esc(myWord(r))}</b>${isSpy && me.peek ? `Chữ đầu của Dân: <strong>${esc([...r.civWord][0].toUpperCase())}</strong><br>` : ''}<small>Chạm để che</small>`;
    }

    $('spPhaseBox').hidden = !playing;
    $('spPhase').textContent = voting ? (me.alive ? (r.votes?.[uid()] ? 'Đã vote, chờ mọi người' : 'Chạm vào người bạn nghi') : 'Cả phòng đang vote')
      : myTurn ? `Vòng ${r.round}: đến lượt bạn` : `Vòng ${r.round}: lượt của ${r.players[r.turn]?.name || '...'}`;

    $('spPlayers').innerHTML = list.map(([id, p]) => {
      const src = GB.characters[p.char]?.src;
      const can = voting && me.alive && p.alive && id !== uid() && !r.votes?.[uid()];
      const out = !!r.order && !p.alive && (playing || p.quit);
      const state = r.status === 'waiting' ? (p.ready ? 'Sẵn sàng' : 'Đang chờ')
        : p.quit ? 'Đã rời' : p.online === false ? 'Mất mạng' : out ? 'Bị loại'
          : voting && r.votes?.[id] ? 'Đã vote' : id === r.spy && ended ? 'Gián Điệp' : 'Còn sống';
      return `<button type="button" class="spP ${r.turn === id ? 'turn' : ''} ${can ? 'can' : ''} ${out ? 'out' : ''}" data-a="vote" data-id="${esc(id)}" ${can ? '' : 'disabled'}>${src ? `<img src="${esc(src)}" alt="">` : ''}<b>${esc(p.name)}${id === r.host ? ' 👑' : ''}</b><small>${state}</small></button>`;
    }).join('');

    let round = 0;
    const clues = $('spClues');
    clues.innerHTML = Object.values(r.clues || {}).sort((a, b) => a.n - b.n).map((c) => {
      const head = c.round !== round ? `<li class="round">Vòng ${c.round}</li>` : '';
      round = c.round;
      return `${head}<li><b>${esc(c.name)}:</b> ${esc(c.text)}</li>`;
    }).join('');
    clues.scrollTop = clues.scrollHeight;

    $('spForm').hidden = !myTurn;
    const b = $('spBribe');
    b.hidden = !playing || !me.alive || !!me.bribed;
    b.textContent = isSpy ? `💼 Xem trộm chữ đầu (${fmt(BRIBE)} Coin)` : picking ? 'Hủy mua chuộc' : `💼 Thuê Ông Duy khóa mõm (${fmt(BRIBE)} Coin)`;
    $('spTargets').innerHTML = picking && !b.hidden && !isSpy
      ? alive(r).filter((id) => id !== uid() && r.players[id].muted !== r.round).map((id) => `<button type="button" class="alt" data-a="muzzle" data-id="${esc(id)}">🤐 ${esc(r.players[id].name)}</button>`).join('')
      : '';

    $('spReady').hidden = r.status !== 'waiting';
    $('spReady').disabled = !!me.ready;
    $('spReady').textContent = me.ready ? 'Đã sẵn sàng' : `Sẵn sàng (${fmt(TICKET)} Coin)`;
    $('spStart').hidden = r.status !== 'waiting' || r.host !== uid();
    $('spStart').disabled = !canStart(r);
    $('spAgain').hidden = !ended;
  }

  // Chặn bấm đúp làm tạo / vào hai phòng
  const once = async (fn) => { if (busy || ref) return; busy = true; try { await fn(); } finally { busy = false; } };
  const actions = {
    leave, quick: () => once(quick), create: () => once(create), ready, start, again, bribe,
    hide: () => { if (room?.status === 'playing') { hideWord = !hideWord; view(); } },
    vote: (el) => vote(el.dataset.id),
    muzzle: (el) => muzzle(el.dataset.id)
  };
  const fail = (err) => { console.warn('[spy]', err); busy = false; say('Lỗi kết nối Firebase.'); };
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (el && !el.disabled) Promise.resolve(actions[el.dataset.a](el)).catch(fail);
  });
  $('spForm').addEventListener('submit', (e) => { e.preventDefault(); submit().catch(fail); });
  $('spJoin').addEventListener('submit', (e) => { e.preventDefault(); once(() => join($('spJoinCode').value.trim())).catch(fail); });
  // Không cho phím và thao tác chạm lọt xuống game chạy nền
  ['keydown', 'keyup', 'keypress'].forEach((t) => window.addEventListener(t, (e) => { if (!root.hidden) e.stopPropagation(); }, true));
  ['pointerdown', 'mousedown', 'touchstart'].forEach((t) => root.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  setInterval(tick, 200);

  GB.registerMiniGame({
    id: 'who-is-spy',
    render: () => `<div class="sp-card"><b>🕵️ Gián Điệp Là Who?</b><small>Online 3–4 người · Vé ${fmt(TICKET)} Coin</small><button type="button" data-spy-open>Vào chơi</button></div>`,
    onClick(e) {
      if (!e.target.closest('[data-spy-open]')) return;
      if (!GB.lbDb) { GB.showToast('Chưa kết nối được Firebase.'); return; }
      GB.closeModal();
      root.hidden = false;
      view();
      const g = load(K_GAME, null); // vào lại ván đang dở sau khi tải lại trang
      if (g && !ref) join(g.code, true).then((ok) => { if (!ok) store(K_GAME, null); }).catch(fail);
    }
  });

  if (GB.lbDb) {
    GB.lbDb.ref('.info/serverTimeOffset').on('value', (s) => { offset = s.val() || 0; });
    // Hoàn vé nếu lần trước thoát / rớt mạng khi ván chưa bắt đầu
    const t = load(K_TICKET, null);
    if (t) GB.lbDb.ref(`${ROOT}/${t.code}`).once('value').then((s) => {
      const r = s.val();
      if (ref) return;
      if (r?.status === 'waiting' && r.players?.[uid()]) s.ref.child(`players/${uid()}`).remove();
      settleTicket(r);
    }).catch(() => {});
  }
})();
