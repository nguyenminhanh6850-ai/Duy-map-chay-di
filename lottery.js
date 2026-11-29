/* =====================================================================
 * lottery.js — "Vé Số Chiều Xổ" (tab trong Shop của Ông Duy)
 * Module độc lập: chỉ dùng window.GameBridge + Firebase (GameBridge.lbDb).
 * Chỉ đẻ ra 1 biến toàn cục: window.Lottery.
 * Không đụng tới window.gameRand (Math.random chỉ dùng cho xổ số/chọn nhanh).
 * ===================================================================== */
(function () {
  'use strict';
  const GB = window.GameBridge;
  if (!GB) { console.warn('[Lottery] Thiếu window.GameBridge — hãy nạp lottery.js SAU game.js'); return; }

  // ---------- Cấu hình ----------
  const PRICE = 5000;                 // Coin / vé
  const DAILY_LIMIT = 3;              // vé / ngày (giờ VN)
  const DRAW_MINUTE = 16 * 60 + 30;   // 16:30 giờ VN
  const VN_OFFSET = 7 * 3600 * 1000;  // UTC+7
  const KEEP_DAYS = 7;                // giữ vé chưa nhận tối đa 7 ngày
  const LS_KEY = 'duyMapChayDiLottery';
  const TIERS = [
    { key: 'special', name: 'Giải Đặc Biệt', crystal: 500, icon: '👑' },
    { key: 'first',   name: 'Giải Nhất',     crystal: 200, icon: '🥇' },
    { key: 'second',  name: 'Giải Nhì',      crystal: 80,  icon: '🥈' },
    { key: 'third',   name: 'Giải Ba',       crystal: 35,  icon: '🥉' },
    { key: 'consol',  name: 'Khuyến Khích',  crystal: 15,  icon: '🎁' }
  ];
  const LINES = {
    buy:     ['Mua vé số hả? Giàu rồi thì lo mà mua nhà đi!', 'Số này á? Ông Duy nhìn thấy mùi… nhọ rồi đó.', 'Cầm chắc vé, đừng có mơ giữa ban ngày.'],
    wait:    ['Chờ 16:30 đi con, sốt ruột là xổ không ra đâu.', 'Vé cầm trên tay mà cứ nhìn đồng hồ hoài, rảnh ghê.'],
    win:     ['Trúng thật hả? Cho ông Duy xin tí vía coi!', 'Số đỏ thế này, chắc chị Hằng ngó lộn người rồi.'],
    lose:    ['Trượt sạch! Số nhọ thì đừng đổ thừa ông Duy nha.', 'Không trúng cái nào luôn. Mai mua tiếp cho ông Duy có tiền uống trà.'],
    poor:    ['Không đủ 5.000 Coin mà đòi mua vé số? Đi chạy đi!'],
    limit:   ['Tham vừa thôi, 3 vé một ngày. Quá tam ba bận!'],
    dup:     ['Số này mua rồi, trí nhớ cá vàng hả?'],
    invalid: ['Nhập đủ 2 chữ số từ 00 đến 99 coi, trời!'],
    closed:  ['Đã chốt sổ rồi, bán muộn ông Duy mất uy tín. Mai quay lại!'],
    claim:   ['Nhận đi, nhận đi… nhớ chừa ông Duy tí lộc!'],
    offline: ['Mạng nhợt nhạt, ông Duy chưa coi được đồng hồ trời.']
  };

  // ---------- Tiện ích ----------
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmt = (n) => Math.floor(n).toLocaleString('vi-VN');
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const isNum = (s) => typeof s === 'string' && /^\d{2}$/.test(s);
  const $ = (id) => document.getElementById(id);
  const shopBodyEl = () => $('shopBody');
  const toast = (m) => { try { GB.showToast(m); } catch (_) { /* ignore */ } };

  // ---------- Lưu vé (localStorage) ----------
  let store = loadStore();
  function loadStore() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KEY));
      if (d && Array.isArray(d.tickets)) {
        d.tickets = d.tickets.filter((t) => t && /^\d{4}-\d{2}-\d{2}$/.test(t.day) && isNum(t.num))
          .map((t) => ({ day: t.day, num: t.num, claimed: !!t.claimed, prize: Number(t.prize) || 0 }));
        return d;
      }
    } catch (_) { /* ignore */ }
    return { tickets: [] };
  }
  function saveStore() { try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (_) { /* ignore */ } }
  function prune(today) {
    const cut = new Date(Date.parse(today + 'T00:00:00Z') - KEEP_DAYS * 86400000).toISOString().slice(0, 10);
    const before = store.tickets.length;
    // bỏ vé quá 7 ngày, và vé đã nhận thưởng của các ngày trước
    store.tickets = store.tickets.filter((t) => t.day >= cut && !(t.claimed && t.day < today));
    if (store.tickets.length !== before) saveStore();
  }

  // ---------- Giờ chuẩn từ Firebase (chống chỉnh đồng hồ máy) ----------
  // serverTimeOffset = lệch giữa đồng hồ máy và đồng hồ máy chủ Firebase (cùng nguồn với ServerValue.TIMESTAMP).
  let offset = 0, synced = false, clockRef = null;
  function initClock() {
    if (clockRef) return;
    const db = GB.lbDb;
    if (!db) return;
    clockRef = db.ref('.info/serverTimeOffset');
    clockRef.on('value', (s) => { offset = Number(s.val()) || 0; synced = true; tick(true); });
  }
  const nowMs = () => Date.now() + offset;
  function vnParts(ms) {
    const d = new Date(ms + VN_OFFSET);
    return { day: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), secOfDay: d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() };
  }
  // Ngày D đã xổ chưa? (ngày cũ: rồi; hôm nay: sau 16:30; tương lai: chưa)
  function isDrawn(day) {
    const vn = vnParts(nowMs());
    if (day < vn.day) return true;
    if (day > vn.day) return false;
    return vn.min >= DRAW_MINUTE;
  }
  function countdownText() {
    const left = Math.max(0, DRAW_MINUTE * 60 - vnParts(nowMs()).secOfDay);
    return `${pad2(Math.floor(left / 3600))}:${pad2(Math.floor((left % 3600) / 60))}:${pad2(left % 60)}`;
  }

  // ---------- Kết quả chung toàn server: lottery/YYYY-MM-DD ----------
  const results = {};   // day -> object | 'loading'
  const failedAt = {};  // day -> thời điểm lỗi gần nhất
  function validDraw(r) {
    if (!r || typeof r !== 'object') return false;
    const nums = TIERS.map((t) => r[t.key]);
    return nums.every(isNum) && new Set(nums).size === TIERS.length;
  }
  function makeDraw() {
    const pool = Array.from({ length: 100 }, (_, i) => pad2(i));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const out = { drawnAt: firebase.database.ServerValue.TIMESTAMP };
    TIERS.forEach((t, i) => { out[t.key] = pool[i]; });   // 5 số khác nhau
    return out;
  }
  function fetchResults(day) {
    const db = GB.lbDb;
    if (!db || !synced || !isDrawn(day) || results[day]) return;
    if (failedAt[day] && Date.now() - failedAt[day] < 8000) return;
    results[day] = 'loading';
    const ref = db.ref('lottery/' + day);
    ref.once('value').then((snap) => {
      if (snap.exists()) return snap.val();
      // Người đầu tiên kiểm tra sau 16:30: sinh kết quả bằng transaction (chỉ ghi nếu node còn trống)
      return new Promise((resolve) => {
        ref.transaction((cur) => (cur ? undefined : makeDraw()), (err, committed, snap2) => resolve(err ? null : (snap2 && snap2.val())), false);
      });
    }).then((val) => {
      if (validDraw(val)) { results[day] = val; delete failedAt[day]; announceAfterResults(day); }
      else { delete results[day]; failedAt[day] = Date.now(); }
      render();
    }).catch(() => { delete results[day]; failedAt[day] = Date.now(); render(); });
  }
  function syncResults() {
    if (!synced) return;
    const days = new Set(store.tickets.filter((t) => !t.claimed).map((t) => t.day));
    days.add(vnParts(nowMs()).day);
    days.forEach((d) => { if (isDrawn(d)) fetchResults(d); });
  }
  const tierOf = (r, num) => (validDraw(r) ? TIERS.find((t) => r[t.key] === num) : null);

  // ---------- Lời thoại Ông Duy (#shopBubble) ----------
  let bubbleTimer = 0;
  function say(kind) {
    const bubble = $('shopBubble');
    if (!bubble || !LINES[kind]) return;
    bubble.textContent = pick(LINES[kind]);
    bubble.classList.remove('is-pop'); void bubble.offsetWidth; bubble.classList.add('is-pop');
    const img = $('shopkeeperImg');
    if (img) { img.classList.remove('is-react'); void img.offsetWidth; img.classList.add('is-react'); }
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('is-pop'), 4200);
  }
  const announced = {};   // chỉ nói "trúng/trượt" 1 lần mỗi ngày mỗi phiên
  function announceAfterResults(day) {
    if (!isOpen() || announced[day]) return;
    const mine = store.tickets.filter((t) => t.day === day);
    if (!mine.length) return;
    announced[day] = true;
    say(mine.some((t) => tierOf(results[day], t.num)) ? 'win' : 'lose');
  }
  function announceOnOpen() {
    const today = vnParts(nowMs()).day;
    const mine = store.tickets.filter((t) => t.day === today);
    if (!synced) { say('offline'); return; }
    if (!isDrawn(today)) { if (mine.length) say('wait'); return; }
    // đã qua 16:30: nếu có vé trúng chưa nhận thì báo luôn
    const hasWin = store.tickets.some((t) => !t.claimed && tierOf(results[t.day], t.num));
    if (hasWin) say('win');
  }

  // ---------- Giao diện ----------
  let draft = '';
  let lastKey = '';
  function injectStyle() {
    if ($('ltStyle')) return;
    const st = document.createElement('style');
    st.id = 'ltStyle';
    st.textContent = `
      .modal-shop .tabs.tabs-5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
      .modal-shop .tabs.tabs-5 .stab{padding-left:4px;padding-right:4px;font-size:.78em;white-space:nowrap}
      .lt-root{display:flex;flex-direction:column;gap:10px}
      .lt-box{border:2px solid rgba(255,211,77,.45);background:rgba(255,255,255,.05);border-radius:10px;padding:10px}
      .lt-box h3{margin:0 0 6px;font-size:1em;color:#ffd34d}
      .lt-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      .lt-input{width:64px;text-align:center;font:inherit;font-size:1.3em;letter-spacing:.15em;padding:6px;border-radius:8px;border:2px solid rgba(255,211,77,.6);background:rgba(0,0,0,.35);color:inherit}
      .lt-input:focus{outline:none;box-shadow:0 0 0 3px rgba(255,211,77,.35)}
      .lt-count{font-variant-numeric:tabular-nums;color:#ffd34d}
      .lt-board{display:grid;gap:4px}
      .lt-prize{display:flex;justify-content:space-between;gap:8px;padding:4px 8px;border-radius:6px;background:rgba(0,0,0,.25)}
      .lt-prize b{color:#ffd34d;letter-spacing:.12em}
      .lt-tickets{display:grid;gap:6px}
      .lt-ticket{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.28);border:2px dashed rgba(255,255,255,.2)}
      .lt-ticket .lt-num{font-size:1.5em;font-weight:700;letter-spacing:.12em;min-width:2.2em;text-align:center}
      .lt-ticket .lt-info{flex:1;min-width:0;font-size:.85em;opacity:.9}
      .lt-ticket.is-win{border:2px solid #ffd34d;background:rgba(255,211,77,.16);box-shadow:0 0 12px rgba(255,211,77,.45);animation:ltGlow 1.4s ease-in-out infinite alternate}
      .lt-ticket.is-lose{opacity:.55}
      .lt-ticket.is-done{border-style:solid;border-color:rgba(120,220,140,.6)}
      @keyframes ltGlow{from{box-shadow:0 0 6px rgba(255,211,77,.3)}to{box-shadow:0 0 16px rgba(255,211,77,.7)}}
    `;
    document.head.appendChild(st);
  }
  function ticketRow(t, today) {
    const r = results[t.day];
    const dd = t.day.slice(8, 10) + '/' + t.day.slice(5, 7);
    const label = t.day === today ? '' : ` · ngày ${dd}`;
    if (!isDrawn(t.day)) {
      return `<div class="lt-ticket"><span class="lt-num">${t.num}</span><div class="lt-info">⏳ Chờ xổ lúc 16:30${label}</div></div>`;
    }
    if (!validDraw(r)) {
      return `<div class="lt-ticket"><span class="lt-num">${t.num}</span><div class="lt-info">🔎 Đang dò kết quả…${label}</div></div>`;
    }
    const tier = tierOf(r, t.num);
    if (!tier) return `<div class="lt-ticket is-lose"><span class="lt-num">${t.num}</span><div class="lt-info">❌ Trượt${label}</div></div>`;
    if (t.claimed) return `<div class="lt-ticket is-done"><span class="lt-num">${t.num}</span><div class="lt-info">✅ ${tier.name} · đã nhận ${tier.crystal} 💎${label}</div></div>`;
    return `<div class="lt-ticket is-win"><span class="lt-num">${t.num}</span>
      <div class="lt-info">${tier.icon} <b>${tier.name}</b> · +${tier.crystal} 💎${label}</div>
      <button class="card-btn upgrade shop-buy" type="button" data-lt-claim="${t.day}|${t.num}">NHẬN THƯỞNG</button></div>`;
  }
  function html() {
    const vn = vnParts(nowMs());
    const today = vn.day;
    const drawn = synced && isDrawn(today);
    const todays = store.tickets.filter((t) => t.day === today);
    const left = DAILY_LIMIT - todays.length;
    const poor = GB.coinBalance < PRICE;
    let top;
    if (!synced) {
      top = '<p class="modal-note">⏱ Đang đồng bộ giờ chuẩn từ máy chủ… (cần kết nối mạng để mua vé)</p>';
    } else if (drawn) {
      top = `<div class="lt-box"><h3>🎟️ Đã chốt vé hôm nay</h3><p class="modal-note">Vé hôm nay đã xổ lúc 16:30. Phiên bán vé mới mở lại sau 00:00 (giờ VN).</p></div>`;
    } else {
      top = `<div class="lt-box"><h3>🎟️ Vé Số Chiều Xổ</h3>
        <p class="modal-note">Mỗi vé <b>${fmt(PRICE)} 🪙</b> · tối đa ${DAILY_LIMIT} vé/ngày · số từ 00–99, không trùng số. Xổ lúc <b>16:30</b> (giờ VN) — còn <b class="lt-count" id="ltCountdown">${countdownText()}</b>.</p>
        <div class="lt-row">
          <input class="lt-input" id="ltInput" type="text" inputmode="numeric" maxlength="2" placeholder="--" autocomplete="off" value="${draft}" aria-label="Số dự thưởng">
          <button class="card-btn" type="button" data-lt-quick>🎲 Chọn nhanh</button>
          <button class="card-btn upgrade shop-buy ${poor || left <= 0 ? 'is-poor' : ''}" type="button" data-lt-buy ${left <= 0 ? 'disabled' : ''}>MUA VÉ · ${fmt(PRICE)} 🪙</button>
        </div>
        <p class="modal-note">Hôm nay đã mua: <b>${todays.length}/${DAILY_LIMIT}</b></p></div>`;
    }
    let board = '';
    if (drawn) {
      const r = results[today];
      board = `<div class="lt-box"><h3>🏆 Kết quả hôm nay</h3>` + (validDraw(r)
        ? `<div class="lt-board">${TIERS.map((t) => `<div class="lt-prize"><span>${t.icon} ${t.name} (${t.crystal} 💎)</span><b>${r[t.key]}</b></div>`).join('')}</div>`
        : '<p class="modal-note">🔎 Đang lấy kết quả từ máy chủ…</p>') + '</div>';
    }
    const list = store.tickets.slice().sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0)).slice(0, 12);
    const tickets = `<div class="lt-box"><h3>🧾 Vé của bạn</h3>` + (list.length
      ? `<div class="lt-tickets">${list.map((t) => ticketRow(t, today)).join('')}</div>`
      : '<p class="modal-note">Chưa có vé nào. Mua thử đi, biết đâu Đặc Biệt 500 💎!</p>') + '</div>';
    return `<div class="lt-root">${top}${board}${tickets}</div>`;
  }
  function isOpen() {
    const modal = $('shopModal');
    return !!(modal && !modal.hidden && shopBodyEl() && shopBodyEl().querySelector('.lt-root'));
  }
  function render() {
    const body = shopBodyEl();
    if (!body || !body.querySelector('.lt-root')) return;   // tab khác đang mở
    const focused = document.activeElement && document.activeElement.id === 'ltInput';
    body.innerHTML = html();
    if (focused) { const el = $('ltInput'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
    lastKey = stateKey();
  }
  const stateKey = () => vnParts(nowMs()).day + ':' + (synced ? (isDrawn(vnParts(nowMs()).day) ? 1 : 0) : 'x');

  // Hook từ renderShop() của game.js khi shopTab === 'lottery'
  function renderTab(body) {
    injectStyle();
    initClock();
    if (synced) prune(vnParts(nowMs()).day);
    body.innerHTML = html();
    lastKey = stateKey();
    syncResults();
    setTimeout(announceOnOpen, 60);   // chạy sau shopSay('greet') của game.js để đè lời chào
  }

  // ---------- Hành động ----------
  function quickPick() {
    const today = vnParts(nowMs()).day;
    const used = new Set(store.tickets.filter((t) => t.day === today).map((t) => t.num));
    const free = [];
    for (let i = 0; i < 100; i++) if (!used.has(pad2(i))) free.push(pad2(i));
    if (!free.length) { say('dup'); return; }
    draft = pick(free);
    const el = $('ltInput'); if (el) el.value = draft;
    GB.playUiSound('select');
  }
  function buy() {
    initClock();
    if (!GB.lbDb || !synced) { say('offline'); toast('Chưa kết nối máy chủ để lấy giờ chuẩn — thử lại sau.'); return; }
    const today = vnParts(nowMs()).day;
    if (isDrawn(today)) { say('closed'); render(); return; }   // chặn mua sau 16:30 để không "xem đáp án rồi mới mua"
    const el = $('ltInput');
    const num = (el ? el.value : draft).trim();
    if (!isNum(num)) { say('invalid'); return; }
    const todays = store.tickets.filter((t) => t.day === today);
    if (todays.length >= DAILY_LIMIT) { say('limit'); toast(`Hôm nay đã mua đủ ${DAILY_LIMIT} vé.`); return; }
    if (todays.some((t) => t.num === num)) { say('dup'); toast(`Bạn đã mua số ${num} hôm nay rồi.`); return; }
    if (GB.coinBalance < PRICE) { say('poor'); toast(`Chưa đủ Coin: cần ${fmt(PRICE)} Coin.`); return; }
    GB.coinBalance = GB.coinBalance - PRICE;
    store.tickets.push({ day: today, num, claimed: false, prize: 0 });
    saveStore();
    GB.saveEconomy();
    GB.updateLobby();
    draft = '';
    say('buy');
    GB.playUiSound('upgrade');
    toast(`🎟️ Đã mua vé số ${num}. Xổ lúc 16:30!`);
    render();
  }
  function claim(day, num) {
    const t = store.tickets.find((x) => x.day === day && x.num === num);
    const r = results[day];
    if (!t || t.claimed) return;
    const tier = tierOf(r, num);
    if (!tier) return;
    t.claimed = true; t.prize = tier.crystal;   // đánh dấu trước để không nhận trùng
    saveStore();
    GB.addReward(tier.crystal, 0);
    GB.playUiSound('claim');
    toast(`🎉 ${tier.name}! Nhận ${tier.crystal} 💎 cho vé ${num}.`);
    say('claim');
    render();
  }

  // ---------- Sự kiện (ủy quyền trên #shopBody, không đụng listener của game.js) ----------
  function bindEvents() {
    const body = shopBodyEl();
    if (!body || body.dataset.ltBound) return;
    body.dataset.ltBound = '1';
    body.addEventListener('click', (e) => {
      if (!body.querySelector('.lt-root')) return;
      const q = e.target.closest('[data-lt-quick]');
      const b = e.target.closest('[data-lt-buy]');
      const c = e.target.closest('[data-lt-claim]');
      if (q) quickPick();
      else if (b && !b.disabled) buy();
      else if (c) { const [d, n] = c.dataset.ltClaim.split('|'); claim(d, n); }
    });
    body.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'ltInput') {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2);
        draft = e.target.value;
      }
    });
    body.addEventListener('keydown', (e) => {
      if (e.target && e.target.id === 'ltInput' && e.key === 'Enter') { e.preventDefault(); buy(); }
    });
  }

  // ---------- Nhịp 1 giây: đếm ngược, qua 16:30 / qua 00:00 thì tự đổi trạng thái ----------
  function tick(force) {
    if (!clockRef) initClock();
    if (!synced) return;
    if (!isOpen() && !force) { syncResults(); return; }
    const cd = $('ltCountdown');
    if (cd) cd.textContent = countdownText();
    if (stateKey() !== lastKey) { syncResults(); render(); }
    else if (force) render();
    syncResults();
  }
  bindEvents();
  setInterval(() => tick(false), 1000);
  initClock();

  window.Lottery = { renderTab, PRICE, DAILY_LIMIT, TIERS };
})();
