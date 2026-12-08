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

  const EN = `apple ant animal arm art air angel area ask autumn
    ball banana bear bird book boat box bread bus baby back bag bed bell blue
    cat car cake cap cow cup city cloud coin corn cook clock chair camera
    dog door duck day desk doll dream drum dance dark dinner
    egg eagle ear earth east eight elephant engine eye end energy
    fish fan farm fire flag flower fly food foot fox frog fun
    game gate gift girl goat gold grass green guitar glass garden ghost
    hat hand head heart hen hill home horse house hot hero honey hair
    ice idea ink iron island insect image
    jam jar jeep job juice jump jungle jacket
    key king kite kitten knee knife knight
    lamp leaf leg lemon lion lip love lunch light lake
    map man milk monkey moon mouse mouth music magic
    nail name neck nest net night nose note number north
    ocean oil old one onion orange owl open ox
    pan pen pig pink pizza plane plant park paper pear
    queen quick quiet quiz
    rabbit rain rat red rice ring river road robot rock room rose
    sea seed ship shoe shop sky snake snow song star sun sugar salt
    table tail tea teacher tiger toy train tree turtle taxi tooth
    umbrella uncle under uniform unit up
    van vase village violin voice vest
    wall water wave way week wind window wolf wood word world
    yard year yellow yes yoga young
    zebra zero zone zoo ice-cream hot-dog`;

  const VI = `ăn áo anh ếch ong ô
    bàn bò bơi bút cá cam cây chó chim cơm cửa
    dao dê dưa đá đèn đất đường gà gạo ghế gió gối
    hoa hổ hồ heo hát khỉ khế kem kiến lá lợn lúa lửa
    mèo mẹ mưa mây mắt mũi nhà nai nón núi nước nghe ngủ
    rắn rau rồng ruộng sách sao sen sông sữa
    tai táo tay thỏ thuyền tôm trăng trâu voi vịt vở vườn xe xanh xoài yêu yến
    cà-phê xúc-xích bóng-đá bánh-mì bánh-chưng bàn-ghế bầu-trời biển-cả
    cá-heo cầu-thủ chăm-chỉ con-người cơm-tấm
    dưa-hấu du-lịch đại-học đá-banh đồng-hồ điện-thoại
    gia-đình giáo-viên hạnh-phúc học-sinh học-tập hoa-hồng hy-vọng
    kẹo-ngọt khoa-học không-khí lập-trình lớp-học
    máy-bay máy-tính mặt-trời mùa-xuân mì-tôm
    nhà-cửa nhân-vật ngôi-sao nghỉ-ngơi nước-mắm
    ô-tô ông-bà phở-bò phim-ảnh quả-táo quê-hương
    rau-muống sách-vở sân-trường sinh-viên
    tình-bạn thời-gian thành-phố trà-sữa trò-chơi tủ-lạnh
    ước-mơ văn-hóa vui-vẻ xe-đạp xe-máy xin-chào yêu-thương ăn-uống
    anh-em âm-nhạc ánh-sáng em-bé im-lặng ít-ỏi
    giày-dép hộp-bút khăn-giấy năm-mới người-yêu nhà-hàng công-viên chiến-thắng`;

  const norm = (w) => String(w).normalize('NFC').trim().toLowerCase();
  const normalizeChar = (ch) => String(ch || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('đ', 'd');
  const letters = (w) => w.match(/\p{L}/gu) || [];
  const firstChar = (w) => normalizeChar(letters(w)[0]);
  const lastChar = (w) => normalizeChar(letters(w).pop()); // bỏ qua số: bia-333 -> a
  const DICT = new Set((EN + ' ' + VI).split(/\s+/).concat(EXCLUSIVE_WORDS).map(norm).filter(Boolean));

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
    $('wcBar').style.width = `${Math.max(0, Math.min(100, left / (r.sec * 1000) * 100))}%`;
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
    if (!r) return;
    const me = r.players[uid()], list = players(r), playing = r.status === 'playing';
    const mine = playing && r.turn === uid();
    $('wcCode').textContent = `Phòng ${code}`;
    $('wcPlayers').innerHTML = list.map(([id, p]) => {
      const src = GB.characters[p.char]?.src;
      const state = r.status === 'waiting' ? (p.ready ? 'Sẵn sàng' : 'Đang chờ') : p.rank ? `Top ${p.rank}` : p.online ? 'Còn sống' : 'Mất mạng';
      return `<li class="${r.turn === id ? 'turn' : ''}${p.rank > 1 ? ' out' : ''}">${src ? `<img src="${esc(src)}" alt="">` : ''}<b>${esc(p.name)}${id === r.host ? ' 👑' : ''}</b><small>${state}</small></li>`;
    }).join('');
    $('wcStage').hidden = r.status === 'waiting';
    $('wcLetter').textContent = r.status === 'ended' ? '🏆' : (r.letter || '').toUpperCase();
    $('wcWho').textContent = playing ? (mine ? 'Đến lượt bạn!' : `Lượt của ${r.players[r.turn]?.name}`) : r.status === 'ended' ? `${list.find(([, p]) => p.rank === 1)?.[1].name || ''} thắng!` : '';
    $('wcTime').hidden = !playing;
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
      seenTurn = key; pending = null; $('wcBribe').hidden = true; $('wcInput').value = '';
      if (mine) { GB.playTone(740, 0.1, 'triangle', 0.035); setTimeout(() => $('wcInput').focus(), 30); }
    }
  }

  const style = document.createElement('style');
  style.textContent = `
  #wcRoot{position:fixed;inset:0 0 auto;height:var(--app-h,100%);z-index:900;overflow:auto;background:var(--bg-1,#0d2218);color:#fff;font:16px/1.4 var(--font-ui,system-ui,sans-serif);touch-action:pan-y}
  #wcRoot [hidden]{display:none!important}
  .wc-box{max-width:520px;margin:auto;padding:max(12px,env(safe-area-inset-top)) 14px 24px;text-align:center}
  .wc-box header{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .wc-box button,.wc-card button{font:700 15px var(--font-ui,system-ui,sans-serif);border:0;border-radius:10px;padding:11px 14px;margin:4px;background:var(--lime-2,#a8dc4f);color:var(--bg-0,#08170f);cursor:pointer}
  .wc-box button:disabled{opacity:.45;cursor:default}
  .wc-box input{font-size:18px;padding:11px;border-radius:10px;border:2px solid var(--lime-2,#a8dc4f);width:100%;box-sizing:border-box;background:#fff;color:#111;text-align:center;-webkit-user-select:text;user-select:text}
  .wc-box ul{list-style:none;padding:0;margin:10px 0}
  #wcPlayers{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px}
  #wcPlayers li{background:var(--panel-1,#1a4229);border:2px solid transparent;border-radius:12px;padding:6px;display:flex;flex-direction:column;align-items:center;overflow-wrap:anywhere}
  #wcPlayers li.turn{border-color:var(--gold,#ffd34d)}#wcPlayers li.out{opacity:.4}#wcPlayers img{height:44px}
  #wcLetter{width:112px;height:112px;margin:8px auto;display:grid;place-items:center;font-size:72px;font-weight:900;background:var(--gold,#ffd34d);color:var(--bg-1,#0d2218);border-radius:18px;box-shadow:0 8px 0 var(--gold-d,#b8860b)}
  #wcTime{height:10px;background:var(--panel-1,#1a4229);border-radius:5px;margin-top:18px}#wcBar{height:100%;background:var(--danger,#ff6b5e);border-radius:5px}
  #wcMsg{min-height:44px;color:var(--gold,#ffd34d)}
  #wcHistory{max-height:180px;overflow:auto}
  #wcCode,#wcWho{font-family:var(--font-title,sans-serif);font-size:20px}
  .wc-card{padding:12px;border-radius:12px;background:var(--bg-1,#0d2218);color:#fff;margin:8px 0;text-align:center}`;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'wcRoot'; root.hidden = true;
  root.innerHTML = `<div class="wc-box">
    <header><button data-a="leave">Thoát</button><b id="wcCode">Nối Từ Độc Quyền</b><small id="wcQuota"></small></header>
    <p id="wcMsg" aria-live="polite"></p>
    <section id="wcHome">
      <p>2–4 người, vé 5.000 Coin mỗi ván. Từ ghép viết bằng dấu "-", ví dụ cà-phê.</p>
      <button data-a="quick">Ghép nhanh</button><button data-a="create">Tạo phòng</button>
      <form id="wcJoin"><input id="wcJoinCode" inputmode="numeric" maxlength="4" placeholder="Mã phòng 4 số"><button>Vào phòng</button></form>
    </section>
    <section id="wcRoom" hidden>
      <ul id="wcPlayers"></ul>
      <div id="wcStage"><div id="wcLetter"></div><div id="wcWho"></div><div id="wcTime"><div id="wcBar"></div></div><small id="wcSec"></small></div>
      <form id="wcForm" autocomplete="off">
        <input id="wcInput" maxlength="40" autocapitalize="off" spellcheck="false" placeholder="Nhập từ rồi nhấn Enter">
        <button>Nối từ</button><button type="button" id="wcRescue" data-a="rescue"></button>
        <button type="button" id="wcBribe" data-a="bribe" hidden>💼 Mua Chuộc Trọng Tài (7.500 Coin)</button>
      </form>
      <button id="wcReady" data-a="ready"></button><button id="wcStart" data-a="start">Bắt đầu</button><button id="wcAgain" data-a="again">Ván mới</button>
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
