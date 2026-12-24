/* =========================================================
   event.js — Sự kiện cộng đồng toàn cầu 3 ngày (V22)
   Cả server cùng chạy tới 67.000 điểm → mở khóa phần thưởng theo mốc.
   Module độc lập: chỉ giao tiếp với game.js qua window.GameBridge
   và được game.js gọi ngược lại bằng window.LimitedEvent.onRunEnd(score).
   Nhúng SAU game.js trong index.html.

   MUỐN SỬA SỰ KIỆN? Chỉ cần sửa khối CONFIG ngay bên dưới.

   V24.1: thêm "Sự kiện 20/11 — Chào mừng Ngày Nhà Giáo Việt Nam" chạy SONG SONG với sự kiện cộng đồng
   (khối EDU bên dưới, dữ liệu lưu localStorage key riêng 'duyMapChayDiEvent2011_...').
   Popup Sự kiện có 2 tab: 🎓 Sự kiện 20/11 (mặc định) và 🌍 Cộng đồng 67K (giữ nguyên toàn bộ logic cũ).

   V25: thêm tab thứ 3 "🔨 Đấu Giá S+" — đấu giá 4 suất Skin S+ "Tân Nika" toàn server (khối AUCTION bên dưới,
   Firebase 'auctions/tan_nika_s_plus_v1', trao thưởng qua GameBridge.unlockTanNika()).

   V26: REWORK sự kiện cộng đồng thành BATTLE PASS "Chiến Dịch Bóng Ma Katana" — 7 ngày, mục tiêu 2.000.000m (thanh kéo dài tới
   3.000.000m "Vượt Ngưỡng"), 8 mốc thưởng, 2 nhánh song song FREE & CAO CẤP (mở khóa bằng 500 Crystal, nhận bù quà các mốc đã đạt).
   Mốc 2.000.000m nhánh Cao Cấp trao Skin S+ giới hạn "Tô Duy Buddha" qua GameBridge.unlockToDuyBuddha().

   V27: sự kiện cộng đồng mới "Cộng Đồng 10M" — mục tiêu 10.000.000m, tổng thưởng 3.000 Crystal, bỏ thanh Vượt Ngưỡng.
   Đơn giản như sự kiện 67K: chỉ 1 cột thưởng cho mọi người (KHÔNG chia Free / Cao Cấp, KHÔNG có Pass, KHÔNG trao skin).

   V30: thêm tab "🎁 Quà Ông Duy" (tab đầu tiên, mở mặc định) — cả server góp Coin tới 1.000.000 (khối GIFT_DUY).

   V31: thêm tab "🎄 Đấu Giá Noel" — đấu giá 4 suất nhân vật giới hạn "Tô Duy Tanjiro" bằng 💎 Crystal (khối NOEL_AUCTION,
   Firebase 'auctions/to_duy_tanjiro_noel_v1', trao thưởng qua GameBridge.unlockToDuyTanjiro()).
   ========================================================= */
(function () {
  'use strict';

  const GB = window.GameBridge;
  if (!GB) { console.warn('event.js: không thấy window.GameBridge (game.js chưa nạp?)'); return; }

  // =========================================================
  //  CONFIG — sửa ở đây
  // =========================================================
  const ALL4 = (n) => ({ magnet: n, shield: n, hourglass: n, duration: n });   // n cái của mỗi loại trong 4 vật phẩm
  const CONFIG = {
    // Nhánh dữ liệu trên Firebase Realtime Database (đường dẫn MỚI → bộ đếm toàn server bắt đầu lại từ 0)
    EVENT_PATH: 'events/community_10m_crystal_v1',

    // Thời điểm bắt đầu sự kiện:
    //  • null  → tự bắt đầu khi có người đầu tiên mở game (giờ server được ghi vào events/.../startAt;
    //            muốn dời/lên lịch/chạy lại thì sửa hoặc xóa giá trị startAt trên Firebase Console)
    //  • hoặc đặt cứng, ví dụ: '2026-11-27T00:00:00+07:00'  (chuỗi ISO) hay 1790000000000 (ms)
    START_AT: null,

    DURATION_MS: 10 * 24 * 60 * 60 * 1000,  // đúng 10 ngày (tính theo giờ server Firebase — serverNow())
    GOAL: 10000000,                        // mục tiêu CHÍNH THỨC toàn server (m)
    MAX_GOAL: 10000000,                    // = GOAL (đã bỏ cơ chế thanh Vượt Ngưỡng)
    MIN_BEST: 1000,                        // kỷ lục cá nhân tối thiểu để đóng góp & mở khóa sự kiện
    TOP_N: 10,                             // số người hiển thị ở Bảng vinh danh

    // 8 mốc thưởng. target: tổng mét toàn server · personal: mét cá nhân tối thiểu phải tự góp
    // reward: { crystal, coin, key, items: { magnet(×2 Coin) | shield | hourglass | duration: n } }
    MILESTONES: [
      { target: 10000,    personal: 0,     reward: { coin: 3000 } },
      { target: 50000,    personal: 0,     reward: { crystal: 50 } },
      { target: 100000,   personal: 0,     reward: { coin: 5000 } },
      { target: 1000000,  personal: 3000,  reward: { crystal: 150 } },
      { target: 2000000,  personal: 5000,  reward: { crystal: 200 } },
      { target: 3000000,  personal: 10000, reward: { crystal: 100 } },
      { target: 5000000,  personal: 20000, reward: { crystal: 500 } },
      { target: 10000000, personal: 30000, reward: { crystal: 2000 } }   // tổng: 50+150+200+100+500+2000 = 3.000 Crystal
    ]
  };
  const PERSONAL_MAX = Math.max.apply(null, CONFIG.MILESTONES.map((m) => m.personal));

  const KEY_CLAIMED = 'duyMapChayDiEventClaimed_' + CONFIG.EVENT_PATH.replace(/[^a-z0-9]/gi, '_');
  const KEY_PENDING = 'duyMapChayDiEventPending_' + CONFIG.EVENT_PATH.replace(/[^a-z0-9]/gi, '_');

  // =========================================================
  //  AUCTION — Đấu giá Skin S+ "Tân Nika" (V25). MUỐN SỬA? Chỉ cần sửa khối này.
  // =========================================================
  const AUCTION = {
    PATH: 'auctions/tan_nika_s_plus_v1',   // nhánh Firebase: startAt · endAt · bids/{uid}
    // null → tự khởi tạo startAt trên Firebase khi có người đầu tiên mở game (giờ server); hoặc đặt cứng ISO / ms.
    START_AT: null,
    DURATION_MS: (2 * 24 * 60 + 23) * 60 * 1000,   // đúng 2 ngày 23 phút = 174.180.000 ms (giờ server Firebase)
    SLOTS: 4,                                      // Top 4 người đặt giá cao nhất
    START_PRICE: 10000,                            // giá khởi điểm (Coin)
    MIN_STEP: 1000,                                // bước giá tối thiểu so với người hạng 4
    SNIPE_MS: 2 * 60 * 1000,                       // chống snipe: lọt Top 4 khi còn < 2 phút...
    SNIPE_EXTEND_MS: 2 * 60 * 1000                 // ...thì cộng thêm 2 phút vào endAt
  };
  const AUC_KEY_SUFFIX = AUCTION.PATH.replace(/[^a-z0-9]/gi, '_');
  const KEY_AUCTION_LOCKED = 'duyMapChayDiAuctionLocked_' + AUC_KEY_SUFFIX;    // Coin người chơi đã nạp vào phiên đấu giá (mặc định 0)
  const KEY_AUCTION_CLAIMED = 'duyMapChayDiAuctionClaimed_' + AUC_KEY_SUFFIX;  // đã nhận skin
  const KEY_AUCTION_NOTICE = 'duyMapChayDiAuctionNotice_' + AUC_KEY_SUFFIX;    // chấm đỏ: vừa bị đẩy khỏi Top 4 & được hoàn Coin

  // =========================================================
  //  🎄 NOEL_AUCTION — Đấu giá nhân vật giới hạn "Tô Duy Tanjiro" bằng 💎 Crystal (V31). MUỐN SỬA? Chỉ cần sửa khối này.
  // =========================================================
  const NOEL_AUCTION = {
    MIN_STEP: 10,                                  // bước giá tối thiểu (Crystal) — muốn bước 5 thì đổi ở đây
    PATH: 'auctions/to_duy_tanjiro_noel_v1',       // nhánh Firebase: startAt · endAt · bids/{uid}
    START_AT: null,                                // null → người đầu tiên mở game ghi giờ server; hoặc đặt cứng ISO / ms
    DURATION_MS: (4 * 24 + 23) * 60 * 60 * 1000,   // đúng 4 ngày 23 giờ (giờ server Firebase)
    SLOTS: 4,                                      // Top 4 người đặt giá cao nhất
    START_PRICE: 100,                              // giá khởi điểm (Crystal)
    SNIPE_MS: 2 * 60 * 1000,                       // chống snipe: lọt Top 4 khi còn < 2 phút...
    SNIPE_EXTEND_MS: 2 * 60 * 1000                 // ...thì cộng thêm 2 phút vào endAt
  };
  const NOEL_KEY_SUFFIX = NOEL_AUCTION.PATH.replace(/[^a-z0-9]/gi, '_');
  const KEY_NOEL_LOCKED = 'duyMapChayDiAuctionLocked_' + NOEL_KEY_SUFFIX;    // Crystal đang khóa trong phiên đấu giá
  const KEY_NOEL_CLAIMED = 'duyMapChayDiAuctionClaimed_' + NOEL_KEY_SUFFIX;  // đã nhận nhân vật
  const KEY_NOEL_NOTICE = 'duyMapChayDiAuctionNotice_' + NOEL_KEY_SUFFIX;    // chấm đỏ: vừa rớt Top 4 & được hoàn Crystal

  // ---------- Tiện ích ----------
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Math.floor(Number(n) || 0).toLocaleString('vi-VN');
  const pad = (n) => String(n).padStart(2, '0');
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function lsGet(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* storage may be disabled */ }
  }
  const isUnlocked = () => GB.best >= CONFIG.MIN_BEST;
  const db = GB.lbDb;
  const base = db ? db.ref(CONFIG.EVENT_PATH) : null;

  // ---------- Giờ server & thời gian sự kiện ----------
  let serverOffset = 0;
  let offsetReady = false;
  let offsetWaiters = [];
  const serverNow = () => Date.now() + serverOffset;
  if (db) {
    db.ref('.info/serverTimeOffset').on('value', (snap) => {
      serverOffset = Number(snap.val()) || 0;
      offsetReady = true;
      offsetWaiters.splice(0).forEach((fn) => fn());
      refreshAll();
    });
  }

  let startAt = null; // ms (giờ server) hoặc null nếu chưa biết
  if (CONFIG.START_AT != null) {
    const parsed = typeof CONFIG.START_AT === 'number' ? CONFIG.START_AT : Date.parse(CONFIG.START_AT);
    if (Number.isFinite(parsed)) startAt = parsed;
  }
  const endAt = () => (startAt == null ? null : startAt + CONFIG.DURATION_MS);

  // 'loading' | 'pending' | 'active' | 'ended'
  function eventStatus() {
    if (startAt == null || !offsetReady) return 'loading';
    const now = serverNow();
    if (now < startAt) return 'pending';
    if (now >= endAt()) return 'ended';
    return 'active';
  }

  // Chờ tối đa 2 giây để có giờ server + thời điểm bắt đầu trước khi ghi điểm
  function whenReady() {
    if ((offsetReady && startAt != null) || !db) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, 2500);
      offsetWaiters.push(() => { if (startAt != null) { clearTimeout(timer); resolve(); } });
      readyWaiters.push(() => { clearTimeout(timer); resolve(); });
    });
  }
  const readyWaiters = [];

  // ---------- Dữ liệu trực tiếp từ Firebase ----------
  let total = 0;     // tổng điểm toàn cầu
  let mine = 0;      // điểm cá nhân đã góp
  let startSeeded = false;

  if (base) {
    base.child('totalScore').on('value', (snap) => { total = Math.max(0, Math.floor(Number(snap.val()) || 0)); refreshAll(); },
      (err) => console.warn('Không đọc được tổng điểm sự kiện:', err));
    base.child('contributors/' + GB.lbUid + '/score').on('value', (snap) => { mine = Math.max(0, Math.floor(Number(snap.val()) || 0)); refreshAll(); },
      (err) => console.warn('Không đọc được điểm đóng góp:', err));
    if (CONFIG.START_AT == null) {
      base.child('startAt').on('value', (snap) => {
        const v = Number(snap.val());
        if (Number.isFinite(v) && v > 0) {
          startAt = v;
          readyWaiters.splice(0).forEach((fn) => fn());
          flushPending();
          refreshAll();
        } else if (!startSeeded) {
          // Chưa có thời điểm bắt đầu: người đầu tiên mở game sẽ ghi giờ server (chỉ ghi được 1 lần nhờ Rules)
          startSeeded = true;
          base.child('startAt').transaction((cur) => (cur === null ? firebase.database.ServerValue.TIMESTAMP : undefined))
            .catch((err) => console.warn('Không khởi tạo được thời điểm bắt đầu sự kiện:', err));
        }
      }, (err) => console.warn('Không đọc được thời điểm bắt đầu sự kiện:', err));
    }
  }

  // ---------- Ghi điểm khi kết thúc lượt chạy thường ----------
  function pendingList() { const l = lsGet(KEY_PENDING, []); return Array.isArray(l) ? l.filter((n) => Number.isFinite(n) && n > 0) : []; }
  function savePending(list) { lsSet(KEY_PENDING, list.slice(-20)); }

  function submitScore(value) {
    return whenReady().then(() => {
      if (eventStatus() !== 'active') return 'skipped';           // hết hạn / chưa bắt đầu: ngừng cộng điểm
      const name = GB.lbPlayerName();
      return base.child('totalScore').transaction((cur) => (Number(cur) || 0) + value)
        .then(() => {
          return base.child('contributors/' + GB.lbUid).transaction((cur) => ({
            name, score: ((cur && Number(cur.score)) || 0) + value, updatedAt: firebase.database.ServerValue.TIMESTAMP
          }));
        })
        .then(() => 'ok');
    });
  }

  function communityRunEnd(score) {
    if (!base || !isUnlocked()) return;                                                                    // cần kỷ lục ≥ 1.000
    if (window.Multiplayer && window.Multiplayer.isInMatch && window.Multiplayer.isInMatch()) return;     // trận Solo 1v1 không tính
    const value = Math.floor(Number(score));
    if (!Number.isFinite(value) || value <= 0) return;
    submitScore(value).catch((err) => {
      console.warn('Không đẩy được điểm sự kiện, sẽ thử lại sau:', err);
      savePending(pendingList().concat(value));
    });
    refreshAll();
  }

  let flushing = false;
  function flushPending() {
    if (flushing || !base || !isUnlocked()) return;
    const list = pendingList();
    if (!list.length) return;
    flushing = true;
    savePending([]);
    list.reduce((chain, value) => chain.then(() => submitScore(value).catch(() => savePending(pendingList().concat(value)))), Promise.resolve())
      .then(() => { flushing = false; });
  }

  // ---------- Thưởng (1 cột thưởng duy nhất) ----------
  const ITEM_LABEL = { magnet: '🪙 [×2 Coin]', shield: '🛡️ [Khiên +1 chống chịu]', hourglass: '⌛ [Giảm 15% hồi chiêu]', duration: '🔋 [Tăng 15% duy trì]' };
  const claimedList = () => { const l = lsGet(KEY_CLAIMED, []); return Array.isArray(l) ? l : []; };
  const claimId = (ms, tier) => (tier === 'premium' ? 'p' : 'f') + ms.target;
  const isClaimed = (ms, tier) => claimedList().indexOf(claimId(ms, tier)) !== -1;
  const globalReached = (ms) => total >= ms.target;
  const personalOk = (ms) => !ms.personal || mine >= ms.personal;
  const canClaim = (ms, tier) => isUnlocked() && !isClaimed(ms, tier) && globalReached(ms) && personalOk(ms);   // tier giữ lại cho tương thích, luôn là 'free' (1 cột thưởng)
  const anyClaimable = () => CONFIG.MILESTONES.some((ms) => canClaim(ms, 'free'));

  // Danh sách dòng chữ mô tả phần thưởng
  function rewardLines(r) {
    const out = [];
    if (r.skin === 'toduy_buddha') out.push('🥷 SKIN S+ GIỚI HẠN: Tô Duy Buddha');
    if (r.crystal) out.push(`💎 ${fmt(r.crystal)} Crystal`);
    if (r.coin) out.push(`🪙 ${fmt(r.coin)} Coin`);
    if (r.items) Object.keys(r.items).forEach((k) => out.push(`${r.items[k]}x ${ITEM_LABEL[k] || k}`));
    if (r.key) out.push(`🔑 ${r.key}x Key Mini-game`);
    return out;
  }
  // Trao thưởng thật qua GameBridge; trả về chuỗi tóm tắt
  function grantReward(r) {
    const parts = [];
    if (r.crystal || r.coin) {
      GB.addReward(r.crystal || 0, r.coin || 0);
      if (r.crystal) parts.push(`💎 ${fmt(r.crystal)} Crystal`);
      if (r.coin) parts.push(`🪙 ${fmt(r.coin)} Coin`);
    }
    if (r.items) {
      const inv = GB.inventory;
      Object.keys(r.items).forEach((k) => { if (inv && k in inv) inv[k] = (Number(inv[k]) || 0) + r.items[k]; });
      GB.saveMeta && GB.saveMeta();
      GB.updateLobby && GB.updateLobby();
      parts.push(Object.keys(r.items).map((k) => `${r.items[k]}x ${ITEM_LABEL[k] || k}`).join(' + '));
    }
    if (r.key) {
      const res = GB.addKey(r.key);
      parts.push(res.converted > 0 ? `🔑 ${res.added} Key + 💎 ${res.crystalGained} (Key dư quy đổi)` : `🔑 ${res.added} Key Mini-game`);
    }
    if (r.skin === 'toduy_buddha') {
      GB.unlockToDuyBuddha();
      parts.push('🥷 Skin S+ Tô Duy Buddha');
    }
    return parts.join(' · ');
  }

  // quiet = true: không bật toast riêng (dùng khi nhận bù hàng loạt lúc mua Pass). Trả về chuỗi tóm tắt hoặc null nếu không nhận được.
  function claim(ms, tier, quiet) {
    if (!canClaim(ms, tier)) return null;
    const reward = ms.reward;
    if (reward.skin && typeof GB.unlockToDuyBuddha !== 'function') {
      if (!quiet) GB.showToast('Phiên bản game chưa hỗ trợ nhận skin. Hãy cập nhật game.js.');
      return null;
    }
    const list = claimedList();
    list.push(claimId(ms, tier));
    lsSet(KEY_CLAIMED, list);
    const msg = grantReward(reward);
    if (!quiet) {
      GB.playUiSound && GB.playUiSound('claim');
      GB.showToast(reward.skin
        ? '🎉 CHÚC MỪNG! Bạn đã sở hữu Skin S+ “Tô Duy Buddha”! Vào Nhân vật → Tô Duy để mặc skin.'
        : `🎉 Cộng Đồng 10M — mốc ${fmt(ms.target)}m: ${msg}`);
      refreshAll();
    }
    return msg;
  }

  // =========================================================
  //  SỰ KIỆN 20/11 — CHÀO MỪNG NGÀY NHÀ GIÁO VIỆT NAM (V24.1)
  //  Sự kiện cá nhân 4 ngày: làm nhiệm vụ → nhận 💯 → đổi quà ở Cửa hàng quy đổi.
  //  Dữ liệu lưu cục bộ (localStorage key riêng) nên KHÔNG đụng dữ liệu sự kiện cộng đồng cũ.
  //  MUỐN SỬA? Chỉ cần sửa khối EDU ngay bên dưới.
  // =========================================================
  const EDU = {
    KEY: 'duyMapChayDiEvent2011_state_v1',
    // Thời điểm bắt đầu: chuỗi ISO / ms. Đặt null → tự bắt đầu khi thiết bị này mở game lần đầu sau bản cập nhật.
    START_AT: '2026-11-20T00:00:00+07:00',
    DAYS: 4,
    DAY_MS: 24 * 60 * 60 * 1000,
    MIN_BEST: 1000,                          // kỷ lục tối thiểu để mở khóa sự kiện
    ALLOW_AFTER_END: true,                   // hết 4 ngày: vẫn nhận bù nhiệm vụ đã xong & đổi 💯 còn dư (tiến độ đóng băng)
    ITEM_KEYS: ['shield', 'magnet', 'hourglass', 'duration'],
    // type: run (kỷ lục 1 màn) · total (tích lũy) · shop · murat · skill · race · solo · tien · gacha
    DAY_LIST: [
      { day: 1, title: 'Khởi Động', tasks: [
        { id: 'd1_run5k',    type: 'run',   target: 5000,  reward: 10, text: 'Chạy đạt 5.000m trong một màn chơi thường' },
        { id: 'd1_total30k', type: 'total', target: 30000, reward: 20, text: 'Chạy tích lũy tổng 30.000m qua nhiều màn' },
        { id: 'd1_shop4',    type: 'shop',  target: 4,     reward: 5,  text: 'Mua đủ cả 4 loại vật phẩm hỗ trợ (🛡️ 🧲 ⏳ 🔋, mỗi loại ≥ 1 cái) tại Shop Ông Duy Chan Pa' }
      ] },
      { day: 2, title: 'Bứt Tốc', tasks: [
        { id: 'd2_murat10k', type: 'murat', target: 10000, reward: 25, text: 'Dùng Mu Rát đạt 10.000m trong một màn' },
        { id: 'd2_skill7',   type: 'skill', target: 7,     reward: 10, text: 'Kích hoạt kỹ năng 7 lần trong một trận đấu' },
        { id: 'd2_race',     type: 'race',  target: 1,     reward: 35, text: 'Tham gia và hoàn thành 1 trận Racing (không cần về nhất)' }
      ] },
      { day: 3, title: 'Tri Ân', tasks: [
        { id: 'd3_solo3',    type: 'solo',  target: 3,     reward: 10, text: 'Thắng 3 trận Solo 1v1' },
        { id: 'd3_tien7890', type: 'tien',  target: 7890,  reward: 15, text: 'Dùng Tiến (bản gốc, không mặc skin) đạt 7.890 điểm trong một màn' },
        { id: 'd3_gacha5',   type: 'gacha', target: 5,     reward: 10, text: 'Mở hộp Gacha 5 lần' }
      ] },
      { day: 4, title: 'Tổng Kết & Cày Bù', tasks: [],
        note: 'Hôm nay không có nhiệm vụ mới. Đây là ngày cày bù: hãy hoàn thành nốt các nhiệm vụ Day 1–3 còn thiếu (tiến độ vẫn được tính) rồi đổi quà ở Cửa hàng quy đổi bên dưới!' }
    ],
    SHOP: [
      { id: 'cr150', label: '💎 150 Crystal',   cost: 60, max: 1, give: { crystal: 150 } },
      { id: 'cr100', label: '💎 100 Crystal',   cost: 45, max: 1, give: { crystal: 100 } },
      { id: 'cr50',  label: '💎 50 Crystal',    cost: 25, max: 1, give: { crystal: 50 } },
      { id: 'key1',  label: '🔑 1 Key Mini-game', cost: 15, max: 2, give: { key: 1 } },
      { id: 'coin1k', label: '🪙 1.000 Coin',   cost: 5,  max: 0, give: { coin: 1000 } }   // max 0 = không giới hạn
    ]
  };
  const EDU_TASKS = [].concat(...EDU.DAY_LIST.map((d) => d.tasks.map((t) => Object.assign({ day: d.day }, t))));
  const EDU_FUND = EDU_TASKS.reduce((sum, t) => sum + t.reward, 0);   // tổng quỹ = 140 💯

  function eduLoad() {
    const raw = lsGet(EDU.KEY, null) || {};
    const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    return {
      progress: obj(raw.progress), claimed: obj(raw.claimed), bought: obj(raw.bought), items: obj(raw.items),
      points: Math.max(0, Math.floor(Number(raw.points)) || 0),
      startSeen: Number(raw.startSeen) || 0
    };
  }
  let edu = eduLoad();
  const eduSave = () => lsSet(EDU.KEY, edu);

  function eduStart() {
    if (EDU.START_AT != null) {
      const v = typeof EDU.START_AT === 'number' ? EDU.START_AT : Date.parse(EDU.START_AT);
      if (Number.isFinite(v)) return v;
    }
    if (!edu.startSeen) { edu.startSeen = serverNow(); eduSave(); }
    return edu.startSeen;
  }
  const eduEnd = () => eduStart() + EDU.DAYS * EDU.DAY_MS;
  // 'pending' | 'active' | 'ended'
  function eduStatus() {
    const now = serverNow();
    if (now < eduStart()) return 'pending';
    if (now >= eduEnd()) return 'ended';
    return 'active';
  }
  const eduDay = () => Math.min(EDU.DAYS, Math.max(1, Math.floor((serverNow() - eduStart()) / EDU.DAY_MS) + 1));
  const eduUnlocked = () => GB.best >= EDU.MIN_BEST;
  const eduProg = (t) => Math.max(0, Number(edu.progress[t.id]) || 0);
  // Tiến độ chỉ tính khi sự kiện đang diễn ra, đã mở khóa và đã tới ngày của nhiệm vụ (ngày cũ vẫn tiếp tục được tính)
  const eduCountable = (t) => eduStatus() === 'active' && eduUnlocked() && t.day <= eduDay();
  const eduClaimable = (t) => !edu.claimed[t.id] && eduProg(t) >= t.target && eduUnlocked() && (EDU.ALLOW_AFTER_END || eduStatus() !== 'ended') && t.day <= eduDay();
  const eduHasClaimable = () => EDU_TASKS.some(eduClaimable);
  const inOtherMode = () => !!((window.Multiplayer && window.Multiplayer.isInMatch && window.Multiplayer.isInMatch()) ||
    (window.Racing && window.Racing.isInMatch && window.Racing.isInMatch()));

  function eduAdvance(type, value, mode) {
    let changed = false;
    EDU_TASKS.forEach((t) => {
      if (t.type !== type || edu.claimed[t.id] || !eduCountable(t)) return;
      const cur = eduProg(t);
      const next = mode === 'add' ? cur + value : Math.max(cur, value);
      if (next !== cur) { edu.progress[t.id] = next; changed = true; }
    });
    if (changed) { eduSave(); refreshAll(); }
  }

  // ----- Hook từ game.js / racing.js / multiplayer.js (đều gọi an toàn qua window.LimitedEvent?.on...?.()) -----
  function eduRunEnd(score, info) {
    if (inOtherMode()) return;                                   // Solo 1v1 & Racing không phải "màn chơi thường"
    const meters = Math.floor(Number(score));
    if (!Number.isFinite(meters) || meters <= 0) return;
    const ctx = info || {};
    const character = ctx.character || GB.selectedCharacter;
    const tienOriginal = ctx.tienOriginal !== undefined ? !!ctx.tienOriginal : !!GB.tienOriginal;
    eduAdvance('run', meters, 'max');
    eduAdvance('total', meters, 'add');
    if (character === 'murat') eduAdvance('murat', meters, 'max');
    if (tienOriginal) eduAdvance('tien', meters, 'max');
    if (Number(ctx.skillCount) > 0) eduAdvance('skill', Number(ctx.skillCount), 'max');
  }
  function onSkillUse(count) { const n = Math.floor(Number(count)); if (n > 0) { eduAdvance('skill', n, 'max'); labAdvance('skill', n, 'max'); } }
  function onShopBuy(key) {
    if (EDU.ITEM_KEYS.indexOf(key) === -1) return;
    const probe = EDU_TASKS.find((t) => t.type === 'shop');
    if (!probe || edu.claimed[probe.id] || !eduCountable(probe)) return;
    if (!edu.items[key]) edu.items[key] = 1;
    eduAdvance('shop', Object.keys(edu.items).length, 'max');
  }
  function onGacha(count) { const n = Math.floor(Number(count)); if (n > 0) { eduAdvance('gacha', n, 'add'); labAdvance('gacha', n, 'add'); } }
  function onRaceComplete() { eduAdvance('race', 1, 'max'); labAdvance('race', 1, 'add'); }
  function onSoloWin() { eduAdvance('solo', 1, 'add'); }

  // ----- Nhận 💯 & đổi quà -----
  function eduClaim(t) {
    if (!t || !eduClaimable(t)) return;
    edu.claimed[t.id] = true;
    edu.points += t.reward;
    eduSave();
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast(`🎓 Sự kiện 20/11 — Day ${t.day}: +${t.reward} 💯`);
    refreshAll();
  }
  function eduBuy(item) {
    if (!item || !eduUnlocked()) return;
    if (!EDU.ALLOW_AFTER_END && eduStatus() === 'ended') return;
    const n = Number(edu.bought[item.id]) || 0;
    if (item.max > 0 && n >= item.max) return;
    if (edu.points < item.cost) { GB.showToast(`Chưa đủ 💯: cần ${item.cost} 💯.`); return; }
    edu.points -= item.cost;
    edu.bought[item.id] = n + 1;
    eduSave();                                                   // ghi trước rồi mới phát quà → không thể nhận 2 lần khi tải lại trang
    let msg;
    if (item.give.key) {
      const r = GB.addKey(item.give.key);
      msg = r.converted > 0 ? `🔑 Đã đủ 3/3 Key → quy đổi thành 💎 ${r.crystalGained}` : `🔑 Nhận ${r.added} Key Mini-game`;
    } else if (item.give.crystal) {
      GB.addReward(item.give.crystal, 0);
      msg = `💎 Nhận ${fmt(item.give.crystal)} Crystal`;
    } else {
      GB.addReward(0, item.give.coin);
      msg = `🪙 Nhận ${fmt(item.give.coin)} Coin`;
    }
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast(`🛒 Đổi quà thành công: ${msg}`);
    refreshAll();
  }


  // =========================================================
  //  🧪 PHÒNG THÍ NGHIỆM THỰC HÀNH (V26.7)
  //  Sự kiện cá nhân 4 ngày: làm nhiệm vụ mở theo ngày → nhận 🧪 Mẫu Thử → đổi quà ở Cửa hàng quy đổi.
  //  Đổi 120 🧪 nhận Skin S+ Limited "Triều Prime" (GameBridge.unlockTrieuPrime()).
  //  Dữ liệu lưu localStorage key riêng — KHÔNG đụng dữ liệu các sự kiện khác. MUỐN SỬA? Chỉ cần sửa khối LAB bên dưới.
  // =========================================================
  const LAB = {
    KEY: 'duyMapChayDiEventLab_state_v1',
    START_AT: '2026-11-30T00:00:00+07:00',   // null → tự bắt đầu khi thiết bị mở game lần đầu sau bản cập nhật
    DAYS: 4,
    DAY_MS: 24 * 60 * 60 * 1000,
    MIN_BEST: 1000,                          // kỷ lục tối thiểu để mở khóa sự kiện
    ALLOW_AFTER_END: true,                   // hết 4 ngày: vẫn nhận bù nhiệm vụ đã xong & đổi 🧪 còn dư
    // type: run (kỷ lục 1 màn) · total (tích lũy) · trieu (dùng Triều đạt N m) · skill · race · boss · gacha
    DAY_LIST: [
      { day: 1, title: 'Lý Thuyết Cơ Bản', tasks: [
        { id: 'l1_run6k',    type: 'run',   target: 6000,  reward: 15, text: 'Chạy đạt 6.000m trong một màn chơi thường' },
        { id: 'l1_total35k', type: 'total', target: 35000, reward: 20, text: 'Chạy tích lũy tổng 35.000m qua nhiều màn' },
        { id: 'l1_boss1',    type: 'boss',  target: 1,     reward: 10, text: 'Đánh bại Boss Xe Tăng 1 lần' }
      ] },
      { day: 2, title: 'Thử Nghiệm Thực Chiến', tasks: [
        { id: 'l2_trieu8k',  type: 'trieu', target: 8000,  reward: 20, text: 'Dùng Triều đạt 8.000m trong một màn' },
        { id: 'l2_skill8',   type: 'skill', target: 8,     reward: 15, text: 'Kích hoạt kỹ năng 8 lần trong một trận đấu' },
        { id: 'l2_race2',    type: 'race',  target: 2,     reward: 15, text: 'Hoàn thành 2 trận Racing' }
      ] },
      { day: 3, title: 'Đỉnh Cao Thực Hành', tasks: [
        { id: 'l3_run14k',   type: 'run',   target: 14000, reward: 20, text: 'Chạy đạt 14.000m trong một màn chơi thường' },
        { id: 'l3_boss3',    type: 'boss',  target: 3,     reward: 20, text: 'Đánh bại Boss Xe Tăng 3 lần' },
        { id: 'l3_gacha5',   type: 'gacha', target: 5,     reward: 15, text: 'Mở hộp Gacha 5 lần' }
      ] },
      { day: 4, title: 'Tổng Kết & Cày Bù', tasks: [],
        note: 'Hôm nay không có nhiệm vụ mới. Mở toàn bộ để cày bù nhiệm vụ Day 1–3 còn thiếu (tiến độ vẫn được tính) rồi đổi quà ở Cửa hàng quy đổi bên dưới!' }
    ],
    SHOP: [
      { id: 'trieu_prime', label: '🥷 Skin S+ Limited: Triều Prime', cost: 120, max: 1, give: { skin: 'trieu_prime' } },
      { id: 'cr100',       label: '💎 100 Crystal',                  cost: 20,  max: 1, give: { crystal: 100 } },
      { id: 'key1',        label: '🔑 1 Key Mini-game',              cost: 10,  max: 2, give: { key: 1 } },
      { id: 'coin2k',      label: '🪙 2.000 Coin',                   cost: 5,   max: 0, give: { coin: 2000 } }   // max 0 = không giới hạn
    ]
  };
  const LAB_TASKS = [].concat(...LAB.DAY_LIST.map((d) => d.tasks.map((t) => Object.assign({ day: d.day }, t))));
  const LAB_FUND = LAB_TASKS.reduce((sum, t) => sum + t.reward, 0);   // tổng quỹ = 150 🧪

  function labLoad() {
    const raw = lsGet(LAB.KEY, null) || {};
    const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    return {
      progress: obj(raw.progress), claimed: obj(raw.claimed), bought: obj(raw.bought),
      points: Math.max(0, Math.floor(Number(raw.points)) || 0),
      startSeen: Number(raw.startSeen) || 0
    };
  }
  let lab = labLoad();
  const labSave = () => lsSet(LAB.KEY, lab);
  function labStart() {
    if (LAB.START_AT != null) {
      const v = typeof LAB.START_AT === 'number' ? LAB.START_AT : Date.parse(LAB.START_AT);
      if (Number.isFinite(v)) return v;
    }
    if (!lab.startSeen) { lab.startSeen = serverNow(); labSave(); }
    return lab.startSeen;
  }
  const labEnd = () => labStart() + LAB.DAYS * LAB.DAY_MS;
  function labStatus() {   // 'pending' | 'active' | 'ended'
    const now = serverNow();
    if (now < labStart()) return 'pending';
    if (now >= labEnd()) return 'ended';
    return 'active';
  }
  const labDay = () => Math.min(LAB.DAYS, Math.max(1, Math.floor((serverNow() - labStart()) / LAB.DAY_MS) + 1));
  const labUnlocked = () => GB.best >= LAB.MIN_BEST;
  const labProg = (t) => Math.max(0, Number(lab.progress[t.id]) || 0);
  const labCountable = (t) => labStatus() === 'active' && labUnlocked() && t.day <= labDay();
  const labClaimable = (t) => !lab.claimed[t.id] && labProg(t) >= t.target && labUnlocked() && (LAB.ALLOW_AFTER_END || labStatus() !== 'ended') && t.day <= labDay();
  const labHasClaimable = () => LAB_TASKS.some(labClaimable);

  function labAdvance(type, value, mode) {
    let changed = false;
    LAB_TASKS.forEach((t) => {
      if (t.type !== type || lab.claimed[t.id] || !labCountable(t)) return;
      const cur = labProg(t);
      const next = mode === 'add' ? cur + value : Math.max(cur, value);
      if (next !== cur) { lab.progress[t.id] = next; changed = true; }
    });
    if (changed) { labSave(); refreshAll(); }
  }
  function labRunEnd(score, info) {
    if (inOtherMode()) return;                                   // Solo 1v1 & Racing không phải "màn chơi thường"
    const meters = Math.floor(Number(score));
    if (!Number.isFinite(meters) || meters <= 0) return;
    const ctx = info || {};
    const character = ctx.character || GB.selectedCharacter;
    labAdvance('run', meters, 'max');
    labAdvance('total', meters, 'add');
    if (character === 'trieu') labAdvance('trieu', meters, 'max');
    if (Number(ctx.skillCount) > 0) labAdvance('skill', Number(ctx.skillCount), 'max');
  }
  function onBossWin() { labAdvance('boss', 1, 'add'); }          // boss.js gọi: window.LimitedEvent?.onBossWin?.()

  function labClaim(t) {
    if (!t || !labClaimable(t)) return;
    lab.claimed[t.id] = true;
    lab.points += t.reward;
    labSave();
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast(`🧪 Phòng Thí Nghiệm — Day ${t.day}: +${t.reward} 🧪`);
    refreshAll();
  }
  function labBuy(item) {
    if (!item || !labUnlocked()) return;
    if (!LAB.ALLOW_AFTER_END && labStatus() === 'ended') return;
    const n = Number(lab.bought[item.id]) || 0;
    if (item.max > 0 && n >= item.max) return;
    if (lab.points < item.cost) { GB.showToast(`Chưa đủ 🧪: cần ${item.cost} 🧪.`); return; }
    lab.points -= item.cost;
    lab.bought[item.id] = n + 1;
    labSave();                                                   // ghi trước rồi mới phát quà → không thể nhận 2 lần khi tải lại trang
    let msg;
    if (item.give.skin) {
      GB.unlockTrieuPrime();
      msg = '🥷 Nhận Skin S+ Limited “Triều Prime”! Vào thẻ Triều để Mặc skin.';
    } else if (item.give.key) {
      const r = GB.addKey(item.give.key);
      msg = r.converted > 0 ? `🔑 Đã đủ 3/3 Key → quy đổi thành 💎 ${r.crystalGained}` : `🔑 Nhận ${r.added} Key Mini-game`;
    } else if (item.give.crystal) {
      GB.addReward(item.give.crystal, 0);
      msg = `💎 Nhận ${fmt(item.give.crystal)} Crystal`;
    } else {
      GB.addReward(0, item.give.coin);
      msg = `🪙 Nhận ${fmt(item.give.coin)} Coin`;
    }
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast(`🛒 Đổi quà thành công: ${msg}`);
    refreshAll();
  }

  // =========================================================
  //  ĐẤU GIÁ — LOGIC (Firebase realtime + Coin an toàn)
  // =========================================================
  const abase = db ? db.ref(AUCTION.PATH) : null;
  let aucStartAt = null;       // ms (giờ server)
  let aucEndAt = null;         // ms (giờ server) — có thể bị cộng thêm bởi chống snipe
  let aucStartSeeded = false;
  let aucEndSeeded = false;
  let aucBids = [];            // đã sắp xếp: amount giảm dần, bằng nhau thì updatedAt nhỏ hơn xếp trên
  let aucBusy = false;         // đang ghi giá → tạm hoãn tự hoàn Coin (tránh hoàn nhầm khi dữ liệu chưa kịp về)
  let aucInputTouched = false;
  if (AUCTION.START_AT != null) {
    const parsed = typeof AUCTION.START_AT === 'number' ? AUCTION.START_AT : Date.parse(AUCTION.START_AT);
    if (Number.isFinite(parsed)) aucStartAt = parsed;
  }
  const aucEnd = () => (aucEndAt != null ? aucEndAt : (aucStartAt != null ? aucStartAt + AUCTION.DURATION_MS : null));
  // 'loading' | 'pending' | 'active' | 'ended'
  function aucStatus() {
    if (aucStartAt == null || aucEnd() == null || !offsetReady) return 'loading';
    const now = serverNow();
    if (now < aucStartAt) return 'pending';
    if (now >= aucEnd()) return 'ended';
    return 'active';
  }
  const aucLocked = () => Math.max(0, Math.floor(Number(lsGet(KEY_AUCTION_LOCKED, 0))) || 0);
  const setAucLocked = (v) => lsSet(KEY_AUCTION_LOCKED, Math.max(0, Math.floor(Number(v)) || 0));
  const aucClaimed = () => !!lsGet(KEY_AUCTION_CLAIMED, false) && !!GB.hasTanNika;
  const aucTop = () => aucBids.slice(0, AUCTION.SLOTS);
  const aucRank = (id) => aucBids.findIndex((b) => b.id === (id || GB.lbUid));   // -1 nếu chưa có giá
  const aucInTop = (id) => { const r = aucRank(id); return r >= 0 && r < AUCTION.SLOTS; };
  const aucWinPending = () => aucStatus() === 'ended' && aucInTop() && !aucClaimed();
  const aucAttention = () => aucWinPending() || !!lsGet(KEY_AUCTION_NOTICE, false);
  const aucModalOpen = () => !!(modal && !modal.hidden && activeTab === 'auc');

  function aucSort(rows) {
    const t = (v) => (Number.isFinite(v) ? v : Number.MAX_SAFE_INTEGER);
    return rows.sort((a, b) => (b.amount - a.amount) || (t(a.updatedAt) - t(b.updatedAt)) || (a.id < b.id ? -1 : 1));
  }
  // Giá tối thiểu để vào / giữ chỗ trong Top 4
  function aucMin() {
    const top = aucTop();
    let need = top.length >= AUCTION.SLOTS ? top[AUCTION.SLOTS - 1].amount + AUCTION.MIN_STEP : AUCTION.START_PRICE;
    need = Math.max(need, AUCTION.START_PRICE);
    const r = aucRank();
    if (r >= 0 && r < AUCTION.SLOTS) need = Math.max(need, aucBids[r].amount + AUCTION.MIN_STEP);   // nâng giá phải cao hơn giá hiện tại của chính mình
    return need;
  }

  function aucSeedEnd() {
    if (aucEndSeeded || aucStartAt == null || !abase) return;
    aucEndSeeded = true;
    // Chỉ ghi khi chưa có endAt (transaction → không ghi đè khi nhiều máy cùng mở)
    abase.child('endAt').transaction((cur) => (cur === null ? aucStartAt + AUCTION.DURATION_MS : undefined))
      .catch((err) => console.warn('Không khởi tạo được thời điểm kết thúc đấu giá:', err));
  }

  // Tự hoàn 100% Coin khi rớt khỏi Top 4 (không hoàn trùng: ghi lockedCoin = 0 TRƯỚC khi cộng Coin)
  function aucAutoRefund() {
    if (aucBusy || !abase) return;
    const locked = aucLocked();
    if (locked <= 0 || aucClaimed()) return;
    if (aucInTop()) return;
    setAucLocked(0);
    GB.addReward(0, locked);
    abase.child('bids/' + GB.lbUid).remove().catch((err) => console.warn('Không xóa được giá đặt cũ:', err));
    if (!aucModalOpen()) lsSet(KEY_AUCTION_NOTICE, true);
    GB.showToast('⚠️ Bạn đã bị đẩy khỏi Top 4 Đấu Giá! Hệ thống đã hoàn trả 100% Coin.');
    GB.playUiSound && GB.playUiSound('claim');
  }

  if (abase) {
    if (AUCTION.START_AT == null) {
      abase.child('startAt').on('value', (snap) => {
        const v = Number(snap.val());
        if (Number.isFinite(v) && v > 0) {
          aucStartAt = v;
          aucSeedEnd();
          refreshAll();
        } else if (!aucStartSeeded) {
          // Chưa có thời điểm bắt đầu: người đầu tiên mở game ghi giờ server (1 lần duy nhất nhờ transaction)
          aucStartSeeded = true;
          abase.child('startAt').transaction((cur) => (cur === null ? firebase.database.ServerValue.TIMESTAMP : undefined))
            .catch((err) => console.warn('Không khởi tạo được thời điểm bắt đầu đấu giá:', err));
        }
      }, (err) => console.warn('Không đọc được thời điểm bắt đầu đấu giá:', err));
    } else {
      aucSeedEnd();
    }
    abase.child('endAt').on('value', (snap) => {
      const v = Number(snap.val());
      if (Number.isFinite(v) && v > 0) aucEndAt = v;
      refreshAll();
    }, (err) => console.warn('Không đọc được thời điểm kết thúc đấu giá:', err));
    abase.child('bids').on('value', (snap) => {
      const rows = [];
      snap.forEach((child) => {
        const v = child.val() || {};
        const amount = Math.floor(Number(v.amount)) || 0;
        if (amount > 0) rows.push({ id: String(child.key), name: String(v.name || 'Runner').slice(0, 16), amount, updatedAt: Number(v.updatedAt) });
      });
      aucBids = aucSort(rows);
      aucAutoRefund();
      refreshAll();
    }, (err) => console.warn('Không đọc được danh sách đặt giá:', err));
  }

  function aucPlaceBid(raw) {
    if (!abase) { GB.showToast('Chưa kết nối được Firebase. Kiểm tra mạng rồi thử lại.'); return; }
    if (aucBusy) return;
    if (aucStatus() !== 'active') { GB.showToast('Phiên đấu giá không còn nhận giá.'); return; }
    const newBid = Math.floor(Number(raw));
    if (!Number.isFinite(newBid) || newBid <= 0) { GB.showToast('Hãy nhập số Coin hợp lệ.'); return; }
    const minReq = aucMin();
    if (newBid < minReq) { GB.showToast(`Giá tối thiểu hiện tại: 🪙 ${fmt(minReq)} Coin.`); return; }
    const prevLocked = aucLocked();
    const delta = newBid - prevLocked;                 // chỉ trừ phần chênh lệch so với số Coin đã nạp
    if (delta <= 0) { GB.showToast('Giá mới phải cao hơn số Coin bạn đã đặt.'); return; }
    if (GB.coinBalance < delta) { GB.showToast(`Không đủ Coin: cần thêm 🪙 ${fmt(delta)} (bạn có ${fmt(GB.coinBalance)}).`); return; }
    const uid = GB.lbUid;
    const enters = aucBids.filter((b) => b.id !== uid && b.amount >= newBid).length < AUCTION.SLOTS;   // người đặt trước cùng giá xếp trên
    aucBusy = true;
    GB.coinBalance = GB.coinBalance - delta;
    setAucLocked(newBid);
    GB.saveEconomy && GB.saveEconomy();
    GB.updateLobby && GB.updateLobby();
    refreshAll();
    abase.child('bids/' + uid).transaction((cur) => {
      if (cur && Number(cur.amount) >= newBid) return undefined;   // đã có giá bằng/cao hơn: hủy
      return { name: GB.lbPlayerName(), amount: newBid, updatedAt: firebase.database.ServerValue.TIMESTAMP };
    }).then((res) => {
      if (!res || !res.committed) throw new Error('bid-not-committed');
      // Ghi nhận ngay giá của mình vào danh sách cục bộ (sự kiện realtime có thể về chậm hơn kết quả giao dịch),
      // tránh việc tự hoàn Coin nhầm; sự kiện thật từ Firebase sẽ ghi đè lại ngay sau đó.
      aucBids = aucSort(aucBids.filter((b) => b.id !== uid).concat({ id: uid, name: GB.lbPlayerName().slice(0, 16), amount: newBid, updatedAt: serverNow() }));
      aucBusy = false;
      aucInputTouched = false;
      GB.playUiSound && GB.playUiSound('claim');
      GB.showToast(`🔨 Đặt giá thành công: 🪙 ${fmt(newBid)} Coin.`);
      // Chống snipe phút chót: lọt Top 4 khi còn < 2 phút → cộng thêm 2 phút vào endAt trên Firebase
      if (enters && aucEnd() != null && aucEnd() - serverNow() < AUCTION.SNIPE_MS) {
        abase.child('endAt').transaction((cur) => {
          const e = Number(cur);
          if (!Number.isFinite(e) || e - serverNow() >= AUCTION.SNIPE_MS) return undefined;
          return e + AUCTION.SNIPE_EXTEND_MS;
        }).then((r) => { if (r && r.committed) GB.showToast('⏱️ Chống snipe: cộng thêm 2 phút cho phiên đấu giá!'); })
          .catch((err) => console.warn('Không gia hạn được phiên đấu giá:', err));
      }
      aucAutoRefund();
      refreshAll();
    }).catch((err) => {
      // Giao dịch Firebase thất bại → hoàn lại đúng phần Coin vừa trừ
      console.warn('Đặt giá thất bại:', err);
      aucBusy = false;
      GB.coinBalance = GB.coinBalance + delta;
      setAucLocked(prevLocked);
      GB.saveEconomy && GB.saveEconomy();
      GB.updateLobby && GB.updateLobby();
      GB.showToast('Đặt giá thất bại — đã hoàn lại Coin vừa trừ. Kiểm tra mạng rồi thử lại.');
      refreshAll();
    });
  }

  function aucClaim() {
    if (aucStatus() !== 'ended' || !aucInTop() || aucClaimed()) return;
    if (typeof GB.unlockTanNika !== 'function') { GB.showToast('Phiên bản game chưa hỗ trợ nhận skin. Hãy cập nhật game.js.'); return; }
    GB.unlockTanNika();
    lsSet(KEY_AUCTION_CLAIMED, true);
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast('🎉 CHÚC MỪNG! Bạn đã sở hữu Skin S+ “Tân Nika”! Vào Nhân vật → Tân để mặc skin.');
    refreshAll();
  }

  // =========================================================
  //  🎄 ĐẤU GIÁ NOEL — LOGIC (Firebase realtime + Crystal an toàn)
  // =========================================================
  const nbase = db ? db.ref(NOEL_AUCTION.PATH) : null;
  let noelStartAt = null;      // ms (giờ server)
  let noelEndAt = null;        // ms (giờ server) — có thể được chống snipe cộng thêm
  let noelStartSeeded = false;
  let noelEndSeeded = false;
  let noelBids = [];           // đã sắp xếp như đấu giá Tân Nika (aucSort)
  let noelBidsLoaded = false;  // chưa tải xong danh sách giá thì chưa cho đặt
  let noelBusy = false;        // đang ghi giá → tạm hoãn tự hoàn Crystal
  let noelInputTouched = false;
  if (NOEL_AUCTION.START_AT != null) {
    const parsed = typeof NOEL_AUCTION.START_AT === 'number' ? NOEL_AUCTION.START_AT : Date.parse(NOEL_AUCTION.START_AT);
    if (Number.isFinite(parsed)) noelStartAt = parsed;
  }
  const noelEnd = () => (noelEndAt != null ? noelEndAt : (noelStartAt != null ? noelStartAt + NOEL_AUCTION.DURATION_MS : null));
  // 'loading' | 'pending' | 'active' | 'ended'
  function noelStatus() {
    if (noelStartAt == null || !offsetReady) return 'loading';
    const now = serverNow();
    if (now < noelStartAt) return 'pending';
    if (now >= noelEnd()) return 'ended';
    return 'active';
  }
  const noelLocked = () => Math.max(0, Math.floor(Number(lsGet(KEY_NOEL_LOCKED, 0))) || 0);
  const setNoelLocked = (v) => lsSet(KEY_NOEL_LOCKED, Math.max(0, Math.floor(Number(v)) || 0));
  const noelClaimed = () => !!lsGet(KEY_NOEL_CLAIMED, false) && !!GB.hasToDuyTanjiro;
  const noelRank = () => noelBids.findIndex((b) => b.id === GB.lbUid);   // -1 nếu chưa có giá
  const noelInTop = () => { const r = noelRank(); return r >= 0 && r < NOEL_AUCTION.SLOTS; };
  const noelWinPending = () => noelStatus() === 'ended' && noelInTop() && !noelClaimed();
  const noelAttention = () => noelWinPending() || !!lsGet(KEY_NOEL_NOTICE, false);
  const noelModalOpen = () => !!(modal && !modal.hidden && activeTab === 'noel');

  // Giá tối thiểu để vào / giữ chỗ trong Top 4
  function noelMin() {
    let need = noelBids.length >= NOEL_AUCTION.SLOTS ? noelBids[NOEL_AUCTION.SLOTS - 1].amount + NOEL_AUCTION.MIN_STEP : NOEL_AUCTION.START_PRICE;
    need = Math.max(need, NOEL_AUCTION.START_PRICE);
    if (noelInTop()) need = Math.max(need, noelBids[noelRank()].amount + NOEL_AUCTION.MIN_STEP);
    return need;
  }

  function noelSeedEnd() {
    if (noelEndSeeded || noelStartAt == null || !nbase) return;
    noelEndSeeded = true;
    nbase.child('endAt').transaction((cur) => (cur === null ? noelStartAt + NOEL_AUCTION.DURATION_MS : undefined), undefined, false)
      .catch((err) => console.warn('Đấu giá Noel: không khởi tạo được thời điểm kết thúc:', err));
  }

  // Rớt khỏi Top 4 → hoàn 100% Crystal (ghi locked = 0 TRƯỚC khi cộng để không hoàn trùng)
  function noelAutoRefund() {
    if (noelBusy || !nbase) return;
    const locked = noelLocked();
    if (locked <= 0 || noelClaimed() || noelInTop()) return;
    setNoelLocked(0);
    GB.addReward(locked, 0);
    nbase.child('bids/' + GB.lbUid).remove().catch((err) => console.warn('Đấu giá Noel: không xóa được giá cũ:', err));
    if (!noelModalOpen()) lsSet(KEY_NOEL_NOTICE, true);
    GB.showToast(`🎄 Bạn đã rớt khỏi Top ${NOEL_AUCTION.SLOTS} Đấu Giá Noel! Đã hoàn trả 💎 ${fmt(locked)} Crystal.`);
    GB.playUiSound && GB.playUiSound('claim');
  }

  function startNoelListeners() {      // gọi ở phần Khởi tạo, sau khi giao diện đã dựng xong
    if (!nbase) return;
    if (NOEL_AUCTION.START_AT == null) {
      nbase.child('startAt').on('value', (snap) => {
        const v = Number(snap.val());
        if (Number.isFinite(v) && v > 0) {
          noelStartAt = v;
          noelSeedEnd();
          refreshAll();
        } else if (!noelStartSeeded) {
          noelStartSeeded = true;
          // applyLocally = false: chỉ nhận giờ thật từ server, không dùng giờ ước lượng của máy
          nbase.child('startAt').transaction((cur) => (cur === null ? firebase.database.ServerValue.TIMESTAMP : undefined), undefined, false)
            .catch((err) => console.warn('Đấu giá Noel: không khởi tạo được thời điểm bắt đầu:', err));
        }
      }, (err) => console.warn('Đấu giá Noel: không đọc được thời điểm bắt đầu:', err));
    } else {
      noelSeedEnd();
    }
    nbase.child('endAt').on('value', (snap) => {
      const v = Number(snap.val());
      if (Number.isFinite(v) && v > 0) noelEndAt = v;
      refreshAll();
    }, (err) => console.warn('Đấu giá Noel: không đọc được thời điểm kết thúc:', err));
    nbase.child('bids').on('value', (snap) => {
      const rows = [];
      snap.forEach((child) => {
        const v = child.val() || {};
        const amount = Math.floor(Number(v.amount)) || 0;
        if (amount > 0) rows.push({ id: String(child.key), name: String(v.name || 'Runner').slice(0, 16), amount, updatedAt: Number(v.updatedAt) });
      });
      noelBids = aucSort(rows);
      noelBidsLoaded = true;
      noelAutoRefund();
      refreshAll();
    }, (err) => console.warn('Đấu giá Noel: không đọc được danh sách đặt giá:', err));
  }

  function noelPlaceBid(raw) {
    if (!nbase || !noelBidsLoaded) { GB.showToast('Chưa kết nối được máy chủ đấu giá. Thử lại sau giây lát.'); return; }
    if (noelBusy) return;
    if (noelStatus() !== 'active') { GB.showToast('Phiên đấu giá không còn nhận giá.'); return; }
    const newBid = Math.floor(Number(raw));
    if (!Number.isFinite(newBid) || newBid <= 0) { GB.showToast('Hãy nhập số Crystal hợp lệ.'); return; }
    const minReq = noelMin();
    if (newBid < minReq) { GB.showToast(`Giá tối thiểu hiện tại: 💎 ${fmt(minReq)} Crystal.`); return; }
    const prevLocked = noelLocked();
    const delta = newBid - prevLocked;                 // chỉ trừ phần chênh lệch
    if (delta <= 0) { GB.showToast('Giá mới phải cao hơn số Crystal bạn đã đặt.'); return; }
    if (!GB.spendCrystals(delta)) { GB.showToast(`Không đủ Crystal: cần thêm 💎 ${fmt(delta)} (bạn có ${fmt(GB.crystals)}).`); return; }
    const uid = GB.lbUid;
    const name = String(GB.lbPlayerName()).slice(0, 16);
    const enters = noelBids.filter((b) => b.id !== uid && b.amount >= newBid).length < NOEL_AUCTION.SLOTS;
    noelBusy = true;
    setNoelLocked(newBid);
    refreshAll();
    nbase.child('bids/' + uid).transaction((cur) => {
      if (cur && Number(cur.amount) >= newBid) return undefined;
      return { name, amount: newBid, updatedAt: firebase.database.ServerValue.TIMESTAMP };
    }, undefined, false).then((res) => {
      if (!res || !res.committed) throw new Error('bid-not-committed');
    }).then(() => {
      noelBids = aucSort(noelBids.filter((b) => b.id !== uid).concat({ id: uid, name, amount: newBid, updatedAt: serverNow() }));
      // Nếu snapshot thật đã về (có updatedAt của server) thì lần cập nhật sau sẽ ghi đè lại
      noelBusy = false;
      noelInputTouched = false;
      GB.playUiSound && GB.playUiSound('claim');
      GB.showToast(`🎄 Đặt giá thành công: 💎 ${fmt(newBid)} Crystal.`);
      if (enters && noelEnd() - serverNow() < NOEL_AUCTION.SNIPE_MS) {
        nbase.child('endAt').transaction((cur) => {
          const e = Number(cur);
          if (!Number.isFinite(e) || e - serverNow() >= NOEL_AUCTION.SNIPE_MS) return undefined;
          return e + NOEL_AUCTION.SNIPE_EXTEND_MS;
        }).then((r) => { if (r && r.committed) GB.showToast('⏱️ Chống snipe: cộng thêm 2 phút cho phiên đấu giá Noel!'); })
          .catch((err) => console.warn('Đấu giá Noel: không gia hạn được:', err));
      }
      noelAutoRefund();
      refreshAll();
    }, (err) => {
      // Ghi giá thất bại → hoàn đúng phần Crystal vừa trừ
      console.warn('Đấu giá Noel: đặt giá thất bại:', err);
      noelBusy = false;
      setNoelLocked(prevLocked);
      GB.addReward(delta, 0);
      GB.showToast('Đặt giá thất bại — đã hoàn lại Crystal vừa trừ. Thử lại nhé.');
      noelAutoRefund();
      refreshAll();
    });
  }

  function noelClaim() {
    if (noelStatus() !== 'ended' || !noelInTop() || noelClaimed()) return;
    if (typeof GB.unlockToDuyTanjiro !== 'function') { GB.showToast('Phiên bản game chưa hỗ trợ nhận nhân vật. Hãy cập nhật game.js.'); return; }
    GB.unlockToDuyTanjiro();
    lsSet(KEY_NOEL_CLAIMED, true);
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast('🎉 CHÚC MỪNG! Bạn đã sở hữu “Tô Duy Tanjiro”! Vào mục Nhân vật để chọn.');
    refreshAll();
  }

  // =========================================================
  //  🎁 QUÀ ÔNG DUY (V28.9) — cả server góp Coin mừng Giáng Sinh. MUỐN SỬA? Chỉ cần sửa khối GIFT_DUY.
  // =========================================================
  const GIFT_DUY = {
    PATH: 'events/tang_qua_ong_duy_1m_v1',      // totalCoin · donors/{uid}: { name, coin, updatedAt }
    END_AT: '2026-12-25T23:59:59+07:00',        // tính theo serverNow(); hết giờ khóa góp, vẫn nhận bù quà
    MIN_BEST: 1000,
    GOAL: 2000000,
    TOP_N: 10,
    AMOUNTS: [1000, 5000, 10000, 50000],
    MILESTONES: [
      { target: 100000,  personal: 1000,  reward: { crystal: 125 } },
      { target: 300000,  personal: 3000,  reward: { key: 3, crystal: 100 } },
      { target: 500000,  personal: 5000,  reward: { items: ALL4(5) } },
      { target: 2000000, personal: 50000, reward: { doku: true } }
    ],
    LINES: {
      open: [
        'Giáng sinh tới nơi rồi! Cả server góp đủ 2.000.000 Coin thì Ông Duy thả Triều Deku ra cho chơi!',
        'Tiền nong không quan trọng, quan trọng là tấm lòng... và 2 triệu Coin nhé các cháu!',
        'Chan pa đang đợi quà Noel đây, ai góp nhiều vinh danh trên bảng vàng!'
      ],
      donate: [
        'Khá lắm! Ông Duy đã nhận được tấm lòng này. Tiếp tục phát huy nhé!',
        'Ting ting! Quỹ quà Giáng sinh lại dày thêm một khúc rồi!'
      ],
      poor: ['Ví mỏng thế này thì tặng quà kiểu gì? Ra đường chạy kiếm thêm Coin đi!'],
      claim: ['Chúc mừng! Cả server đã phá mốc mới, mau nhận thưởng đi kẻo nguội!']
    }
  };
  const GIFT_KEY_SUFFIX = GIFT_DUY.PATH.replace(/[^a-z0-9]/gi, '_');
  const KEY_GIFT_CLAIMED = 'duyMapChayDiGiftClaimed_' + GIFT_KEY_SUFFIX;
  const KEY_GIFT_PENDING = 'duyMapChayDiGiftPending_' + GIFT_KEY_SUFFIX;   // Coin đã ghi cho người góp, chờ cộng vào totalCoin

  const gbase = db ? db.ref(GIFT_DUY.PATH) : null;
  let giftTotal = 0;
  let giftMine = 0;
  let giftBusy = false;
  let giftFlushing = false;
  let giftOnline = false;
  let giftTopRef = null;
  let giftTopRows = [];
  let giftTopError = '';
  let giftLine = GIFT_DUY.LINES.open[0];

  const giftSay = (type) => {
    const lines = GIFT_DUY.LINES[type];
    giftLine = lines[Math.floor(Math.random() * lines.length)];
  };
  const giftEndMs = Date.parse(GIFT_DUY.END_AT) + 1000;          // tính trọn giây 23:59:59
  // 'loading' | 'active' | 'ended'
  function giftStatus() {
    if (!offsetReady) return Date.now() >= giftEndMs ? 'ended' : 'loading';
    return serverNow() >= giftEndMs ? 'ended' : 'active';
  }
  const giftUnlocked = () => GB.best >= GIFT_DUY.MIN_BEST;
  const giftClaimedList = () => { const l = lsGet(KEY_GIFT_CLAIMED, []); return Array.isArray(l) ? l : []; };
  const giftClaimed = (ms) => giftClaimedList().indexOf(ms.target) !== -1;
  const giftClaimable = (ms) => giftUnlocked() && !giftClaimed(ms) && giftTotal >= ms.target && giftMine >= ms.personal;
  const giftHasClaimable = () => GIFT_DUY.MILESTONES.some(giftClaimable);
  const giftPending = () => Math.max(0, Math.floor(Number(lsGet(KEY_GIFT_PENDING, 0))) || 0);

  // Cộng phần Coin đang chờ vào quỹ server; chỉ xóa hàng chờ khi Firebase đã xác nhận
  function giftFlushTotal() {
    const amount = giftPending();
    if (giftFlushing || !gbase || !amount) return;
    giftFlushing = true;
    gbase.child('totalCoin').transaction((cur) => (Number(cur) || 0) + amount, undefined, false)
      .then((res) => {
        if (res && res.committed) lsSet(KEY_GIFT_PENDING, Math.max(0, giftPending() - amount));
        giftFlushing = false;
      })
      .catch((err) => {
        giftFlushing = false;
        console.warn('Quà Ông Duy: chưa cộng được vào quỹ chung, sẽ thử lại:', err);
      });
  }

  function giftRefund(amount) {
    GB.coinBalance = GB.coinBalance + amount;
    GB.saveEconomy && GB.saveEconomy();
    GB.updateLobby && GB.updateLobby();
  }

  function giftDonate(amount) {
    if (giftBusy || GIFT_DUY.AMOUNTS.indexOf(amount) === -1) return;
    if (!giftUnlocked()) { GB.showToast(`Cần kỷ lục ${fmt(GIFT_DUY.MIN_BEST)} để tham gia.`); return; }
    if (!gbase || !giftOnline || !offsetReady) { GB.showToast('Chưa kết nối được máy chủ. Coin của bạn chưa bị trừ.'); return; }
    if (giftStatus() !== 'active') { GB.showToast('Sự kiện đã hết giờ góp Coin.'); refreshAll(); return; }
    if (!(GB.coinBalance >= amount)) { giftSay('poor'); renderModal(); return; }

    giftBusy = true;
    GB.coinBalance = GB.coinBalance - amount;
    GB.saveEconomy && GB.saveEconomy();
    GB.updateLobby && GB.updateLobby();
    refreshAll();

    const name = String(GB.lbPlayerName()).slice(0, 16);
    // Ghi phần cá nhân trước: thất bại ở bước này thì chưa có gì trên server → hoàn Coin an toàn.
    // Thành công rồi mới đưa vào hàng chờ cộng quỹ chung (không hoàn Coin nữa, chỉ thử lại).
    gbase.child('donors/' + GB.lbUid).transaction((cur) => ({
      name,
      coin: ((cur && Number(cur.coin)) || 0) + amount,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    }), undefined, false).then((res) => {
      if (!res || !res.committed) throw new Error('donate-not-committed');
      lsSet(KEY_GIFT_PENDING, giftPending() + amount);
      giftBusy = false;
      giftSay('donate');
      GB.playUiSound && GB.playUiSound('claim');
      GB.showToast(`🎁 Đã tặng Ông Duy 🪙 ${fmt(amount)}.`);
      giftFlushTotal();
      refreshAll();
    }).catch((err) => {
      console.warn('Quà Ông Duy: góp Coin thất bại:', err);
      giftBusy = false;
      giftRefund(amount);
      GB.showToast('Góp thất bại, đã hoàn lại Coin. Kiểm tra mạng rồi thử lại.');
      refreshAll();
    });
  }

  function giftRewardLines(r) {
    return r.doku ? ['⚡ Nhân vật giới hạn: Triều Deku (vĩnh viễn)'] : rewardLines(r);
  }
  function giftClaim(ms) {
    if (!ms || !giftClaimable(ms)) return;
    if (ms.reward.doku && typeof GB.unlockTrieuDoku !== 'function') {
      GB.showToast('Phiên bản game chưa hỗ trợ Triều Deku. Hãy cập nhật game.js.');
      return;
    }
    const list = giftClaimedList();
    list.push(ms.target);
    lsSet(KEY_GIFT_CLAIMED, list);                                // ghi trước rồi mới phát quà → không nhận 2 lần
    let msg;
    if (ms.reward.doku) { GB.unlockTrieuDoku(); msg = '⚡ Triều Doku đã được mở khóa!'; }
    else msg = grantReward(ms.reward);
    giftSay('claim');
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast(`🎁 Quà Ông Duy — mốc ${fmt(ms.target)}: ${msg}`);
    refreshAll();
  }

  function startGiftListeners() {      // gọi ở phần Khởi tạo, sau khi giao diện đã dựng xong
    if (!gbase) return;
    db.ref('.info/connected').on('value', (snap) => {
      giftOnline = snap.val() === true;
      if (giftOnline) giftFlushTotal();
    });
    gbase.child('totalCoin').on('value', (snap) => { giftTotal = Math.max(0, Math.floor(Number(snap.val()) || 0)); refreshAll(); },
      (err) => console.warn('Quà Ông Duy: không đọc được quỹ chung:', err));
    gbase.child('donors/' + GB.lbUid + '/coin').on('value', (snap) => { giftMine = Math.max(0, Math.floor(Number(snap.val()) || 0)); refreshAll(); },
      (err) => console.warn('Quà Ông Duy: không đọc được Coin đã góp:', err));
  }

  // =========================================================
  //  GIAO DIỆN POPUP
  // =========================================================
  let modal = null;
  let timerEl, lockEl, totalNumEl, totalBarEl, mineNumEl, mineBarEl, listEl, topEl, statusEl;
  let comPane, eduPane, tabEduBtn, tabComBtn, tabEduDot, tabComDot, eduTimerEl, eduBodyEl;
  let labPane, tabLabBtn, tabLabDot, labTimerEl, labBodyEl;   // V26.7: 🧪 Phòng Thí Nghiệm Thực Hành
  let pttPane, tabPttBtn, tabPttDot, pttTimerEl, pttBodyEl;   // V29: ⚔️ × PTT Play (tab mặc định)
  let aucPane, tabAucBtn, tabAucDot, aucTimerEl, aucInfoEl, aucTopEl, aucBidBox, aucInputEl, aucBidBtn, aucMsgEl, aucClaimBtn;
  let totalFillEl, mineFillEl;
  let giftPane, tabGiftBtn, tabGiftDot, giftTimerEl, giftImgEl, giftBubbleEl, giftBodyEl;   // V30: 🎁 Quà Ông Duy
  let giftShownStatus = '';
  let noelPane, tabNoelBtn, tabNoelDot, noelTimerEl, noelInfoEl, noelTopEl, noelBidBox, noelInputEl, noelBidBtn, noelMsgEl, noelClaimBtn;   // V31: 🎄 Đấu Giá Noel
  let activeTab = 'gift';
  let countdownTimer = 0;
  let topRef = null;
  let topRows = [];

  function buildUi() {
    modal = el('div', 'modal');
    modal.id = 'eventModal';
    modal.hidden = true;

    const backdrop = el('div', 'modal-backdrop');
    backdrop.setAttribute('data-close', '');
    modal.appendChild(backdrop);

    const panel = el('div', 'panel modal-panel modal-event');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'eventTitle');

    const head = el('header', 'modal-head');
    const titleWrap = el('div');
    titleWrap.appendChild(el('p', 'kicker', 'SỰ KIỆN GIỚI HẠN'));
    const h2 = el('h2', '', '🎉 Sự kiện');
    h2.id = 'eventTitle';
    titleWrap.appendChild(h2);
    head.appendChild(titleWrap);
    const closeBtn = el('button', 'close-btn', '✕');
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-close', '');
    closeBtn.setAttribute('aria-label', 'Đóng');
    head.appendChild(closeBtn);
    panel.appendChild(head);

    // V24.1: 2 tab chuyển đổi — mặc định mở 🎓 Sự kiện 20/11
    if (!document.getElementById('eventTabsStyle')) {
      const st = el('style');
      st.id = 'eventTabsStyle';
      st.textContent = `
      .ev-tabs{display:flex;gap:8px;padding:2px 2px 8px}
      .ev-tab{flex:1 1 0;position:relative;border:2px solid rgba(255,255,255,.14);background:rgba(0,0,0,.28);color:var(--muted,#b9c6aa);border-radius:12px;padding:9px 6px;font:700 12px var(--font-ui,"Chakra Petch",system-ui,sans-serif);cursor:pointer}
      .ev-tab.is-on{background:rgba(216,245,139,.14);border-color:var(--lime,#d8f58b);color:#fff}
      .ev-tab-dot{position:absolute;top:-5px;right:-5px;width:11px;height:11px;border-radius:50%;background:var(--danger,#ff5a4f);border:2px solid #0b1a12}
      .ev-tab-dot[hidden]{display:none}
      .ev20-day{margin-top:2px}
      .ev20-day.is-locked{opacity:.62}
      .ev20-sub{margin:2px 0 6px;font-size:11px;font-weight:700;color:var(--muted,#b9c6aa)}
      .ev20-note{margin:4px 0 0;padding:10px 12px;border-radius:12px;background:rgba(255,216,74,.09);border:2px dashed rgba(255,216,74,.4);font-size:12px;font-weight:700;line-height:1.45;color:var(--gold,#ffd84a)}
      .ev20-bar{height:7px;border-radius:5px;background:rgba(0,0,0,.35);overflow:hidden;margin-top:5px}
      .ev20-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4cc7f5,#ffd84a)}
      .ev20-pts b{font-size:18px}
      .ev-tab{font-size:11px;padding:9px 3px;line-height:1.2}
      .au-prize{display:flex;gap:12px;align-items:center}
      .au-art{flex:0 0 84px;height:112px;border-radius:12px;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.28),rgba(0,0,0,.35));display:flex;align-items:flex-end;justify-content:center;overflow:hidden;border:2px solid rgba(255,255,255,.25)}
      .au-art img{height:100%;width:auto;object-fit:contain}
      .au-prize-info{display:flex;flex-direction:column;gap:4px;min-width:0}
      .au-prize-info strong{font-size:16px}
      .au-prize-info small{font-size:11px;line-height:1.4;color:var(--muted,#b9c6aa)}
      .au-badge{align-self:flex-start;padding:3px 9px;border-radius:999px;font:900 10px/1.3 system-ui,sans-serif;letter-spacing:.04em;color:#1b1030;border:1px solid rgba(255,255,255,.85);background:linear-gradient(90deg,#ff5f6d,#ffc371,#f9f871,#6bffb8,#5ec8ff,#c58bff,#ff5f6d);background-size:300% 100%;animation:auRainbow 3s linear infinite;box-shadow:0 0 10px rgba(255,255,255,.55)}
      @keyframes auRainbow{to{background-position:300% 0}}
      .au-info{margin:0;font-size:12px;font-weight:700;line-height:1.55}
      .au-info b{color:var(--gold,#ffd84a)}
      .au-row{display:flex;gap:8px;align-items:center;margin-top:8px}
      .au-input{flex:1 1 auto;min-width:0;padding:10px 12px;border-radius:10px;border:2px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;font:800 16px var(--font-ui,system-ui,sans-serif)}
      .au-chips{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
      .au-chip{padding:6px 10px;border-radius:999px;border:2px solid rgba(255,255,255,.18);background:rgba(0,0,0,.3);color:#fff;font:800 11px var(--font-ui,system-ui,sans-serif);cursor:pointer}
      .au-empty{opacity:.55}
      .au-claim{width:100%;margin-top:6px;padding:12px;font-size:14px}
      .au-claim:not(:disabled){animation:auPulse 1.2s ease-in-out infinite}
      @keyframes auPulse{50%{box-shadow:0 0 18px rgba(255,216,74,.9)}}
      `;
      document.head.appendChild(st);
    }
    if (!document.getElementById('eventPassStyle')) {
      const sp = el('style');
      sp.id = 'eventPassStyle';
      sp.textContent = `
      .bp-box{margin:6px 0;padding:10px 12px 12px;border-radius:14px;background:rgba(0,0,0,.28);border:2px solid rgba(255,255,255,.12)}
      .bp-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font:800 12px var(--font-ui,system-ui,sans-serif)}
      .bp-head b{font-size:14px;text-align:right}
      .bp-bar{position:relative;height:16px;margin:26px 2px 8px;border-radius:9px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.14)}
      .bp-bar.is-me{margin-top:12px}
      .bp-fill{position:absolute;top:0;bottom:0;left:0;width:0;border-radius:9px 0 0 9px;background:linear-gradient(90deg,#4cc7f5,#d8f58b);transition:width .4s}
      .bp-fill.over{left:66.6667%;border-radius:0 9px 9px 0;background:linear-gradient(90deg,#ffe27a,#ffb300,#fff2b0);box-shadow:0 0 12px rgba(255,216,74,.95)}
      .bp-fill.me{background:linear-gradient(90deg,#ffb347,#ff7b00)}
      .bp-tick{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:rgba(255,255,255,.5)}
      .bp-goal{position:absolute;top:-8px;bottom:-8px;left:100%;width:4px;margin-left:-2px;border-radius:2px;background:#fff6c4;box-shadow:0 0 10px 3px #ffd84a,0 0 22px 6px rgba(255,216,74,.7);animation:bpGlow 1.4s ease-in-out infinite}
      @keyframes bpGlow{50%{box-shadow:0 0 16px 5px #ffe27a,0 0 30px 10px rgba(255,216,74,.9)}}
      .bp-lab{position:absolute;top:-22px;transform:translateX(-50%);font:900 10px/1 system-ui,sans-serif;color:#ffe27a;white-space:nowrap;text-shadow:0 0 6px #ffb300}
      .bp-pass{display:flex;gap:10px;align-items:center;margin:6px 0;padding:10px 12px;border-radius:14px;border:2px solid rgba(255,216,74,.55);background:linear-gradient(90deg,rgba(255,216,74,.16),rgba(120,70,0,.18))}
      .bp-pass.is-on{border-color:rgba(255,216,74,.9);box-shadow:0 0 14px rgba(255,216,74,.45)}
      .bp-pass-info{flex:1 1 auto;min-width:0;font:700 11px/1.45 var(--font-ui,system-ui,sans-serif)}
      .bp-pass-info strong{display:block;font-size:13px;color:#ffe27a}
      .bp-pass .card-btn{flex:0 0 auto;width:auto;padding:9px 12px}
      .bp-row{margin:8px 0;padding:8px;border-radius:14px;background:rgba(0,0,0,.24);border:2px solid rgba(255,255,255,.1)}
      .bp-row.is-over{border-color:rgba(255,216,74,.6);background:linear-gradient(180deg,rgba(255,216,74,.14),rgba(0,0,0,.24))}
      .bp-row.is-ready{border-color:var(--lime,#d8f58b)}
      .bp-rh{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap}
      .bp-rh strong{font-size:14px}
      .bp-tag{padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.1);font:800 10px/1.4 system-ui,sans-serif}
      .bp-tag.gold{background:linear-gradient(90deg,#ffe27a,#ffb300);color:#3a2300}
      .bp-cols{display:grid;grid-template-columns:1fr 1fr;gap:6px}
      .bp-col{position:relative;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:10px;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);min-width:0}
      .bp-col.prem{border-color:rgba(255,216,74,.55);background:linear-gradient(180deg,rgba(255,216,74,.15),rgba(120,70,0,.12))}
      .bp-col.prem.is-locked{filter:saturate(.55) brightness(.9)}
      .bp-lbl{font:900 9px/1 system-ui,sans-serif;letter-spacing:.06em;color:var(--muted,#b9c6aa)}
      .bp-col.prem .bp-lbl{color:#ffd84a}
      .bp-lock{position:absolute;top:5px;right:7px;font-size:14px}
      .bp-rw{flex:1 1 auto;display:flex;flex-direction:column;gap:2px;font:700 11px/1.4 var(--font-ui,system-ui,sans-serif)}
      .bp-col .card-btn{width:100%;padding:8px 4px;font-size:11px}
      .bp-note{margin:6px 0 0;font:700 10px/1.4 system-ui,sans-serif;color:var(--muted,#b9c6aa)}
      .bp-vip{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;font:900 9px/1.5 system-ui,sans-serif;color:#3a2300;background:linear-gradient(90deg,#ffe27a,#ffb300);box-shadow:0 0 8px rgba(255,216,74,.7);vertical-align:middle}
      `;
      document.head.appendChild(sp);
    }
    if (!document.getElementById('eventGiftStyle')) {
      const sg = el('style');
      sg.id = 'eventGiftStyle';
      sg.textContent = `
      .ev-tabs{flex-wrap:wrap}
      .ev-tabs .ev-tab{flex:1 1 30%}
      .gf-hero{display:flex;gap:10px;align-items:flex-end;margin:4px 0 8px;padding:10px 10px 0;border-radius:16px;border:2px solid rgba(255,216,74,.55);background:linear-gradient(160deg,#7d1620,#3b0d16 55%,#0f3a27)}
      .gf-hero img{flex:0 0 auto;width:104px;height:140px;object-fit:contain;object-position:bottom}
      .gf-talk{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:8px;padding-bottom:12px}
      .gf-badge{align-self:flex-start;padding:4px 9px;border-radius:999px;background:#ffd84a;color:#3b0d16;font:900 10px/1.4 system-ui,sans-serif}
      .gf-bubble{position:relative;margin:0;padding:10px 12px;border-radius:14px;background:#fffaf0;color:#2a1410;font:700 12px/1.5 var(--font-ui,system-ui,sans-serif)}
      .gf-bubble::before{content:"";position:absolute;left:-8px;bottom:12px;border:8px solid transparent;border-right-color:#fffaf0;border-left:0}
      .gf-bar{position:relative;height:18px;margin:14px 2px 24px;border-radius:9px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.18)}
      .gf-fill{position:absolute;top:0;bottom:0;left:0;border-radius:9px;background:repeating-linear-gradient(135deg,#e53945 0 10px,#fff1e6 10px 16px)}
      .gf-mark{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-2px;background:#ffd84a}
      .gf-mark span{position:absolute;top:28px;left:50%;transform:translateX(-50%);font:900 10px/1 system-ui,sans-serif;color:#ffe27a;white-space:nowrap}
      .gf-mark:last-child span{left:auto;right:0;transform:none}
      .gf-give{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
      .gf-give .card-btn{width:100%;padding:11px 4px}
      `;
      document.head.appendChild(sg);
    }
    const tabs = el('div', 'ev-tabs');
    tabs.setAttribute('role', 'tablist');
    tabGiftBtn = el('button', 'ev-tab is-on', '🎁 Quà Ông Duy');
    tabGiftBtn.type = 'button';
    tabGiftBtn.setAttribute('role', 'tab');
    tabGiftDot = el('i', 'ev-tab-dot');
    tabGiftDot.id = 'tabGiftDot';
    tabGiftDot.hidden = true;
    tabGiftBtn.appendChild(tabGiftDot);
    tabGiftBtn.addEventListener('click', () => setTab('gift'));
    tabs.appendChild(tabGiftBtn);
    tabNoelBtn = el('button', 'ev-tab', '🎄 Đấu Giá Noel');
    tabNoelBtn.type = 'button';
    tabNoelBtn.setAttribute('role', 'tab');
    tabNoelDot = el('i', 'ev-tab-dot');
    tabNoelDot.hidden = true;
    tabNoelBtn.appendChild(tabNoelDot);
    tabNoelBtn.addEventListener('click', () => setTab('noel'));
    tabs.appendChild(tabNoelBtn);
    tabEduBtn = el('button', 'ev-tab', '🎓 Sự kiện 20/11');
    tabEduBtn.type = 'button';
    tabEduBtn.setAttribute('role', 'tab');
    tabEduDot = el('i', 'ev-tab-dot');
    tabEduDot.hidden = true;
    tabEduBtn.appendChild(tabEduDot);
    tabComBtn = el('button', 'ev-tab', '🌍 Cộng Đồng 10M');
    tabComBtn.type = 'button';
    tabComBtn.setAttribute('role', 'tab');
    tabComDot = el('i', 'ev-tab-dot');
    tabComDot.hidden = true;
    tabComBtn.appendChild(tabComDot);
    tabAucBtn = el('button', 'ev-tab', '🔨 Đấu Giá S+');
    tabAucBtn.type = 'button';
    tabAucBtn.setAttribute('role', 'tab');
    tabAucDot = el('i', 'ev-tab-dot');
    tabAucDot.hidden = true;
    tabAucBtn.appendChild(tabAucDot);
    tabLabBtn = el('button', 'ev-tab', '🧪 Thí Nghiệm');
    tabLabBtn.type = 'button';
    tabLabBtn.setAttribute('role', 'tab');
    tabLabDot = el('i', 'ev-tab-dot');
    tabLabDot.hidden = true;
    tabLabBtn.appendChild(tabLabDot);
    tabPttBtn = el('button', 'ev-tab', '⚔️ × PTT Play');
    tabPttBtn.type = 'button';
    tabPttBtn.setAttribute('role', 'tab');
    tabPttDot = el('i', 'ev-tab-dot');
    tabPttDot.hidden = true;
    tabPttBtn.appendChild(tabPttDot);
    tabPttBtn.addEventListener('click', () => setTab('ptt'));
    tabs.appendChild(tabPttBtn);
    tabs.appendChild(tabLabBtn);
    tabs.appendChild(tabEduBtn);
    tabs.appendChild(tabComBtn);
    tabs.appendChild(tabAucBtn);
    tabLabBtn.addEventListener('click', () => setTab('lab'));
    tabEduBtn.addEventListener('click', () => setTab('edu'));
    tabComBtn.addEventListener('click', () => setTab('com'));
    tabAucBtn.addEventListener('click', () => setTab('auc'));
    panel.appendChild(tabs);
    buildGiftPane(panel);
    buildNoelPane(panel);

    // Tab 1 — Sự kiện 20/11
    eduPane = el('div', 'q-pane');
    eduPane.style.display = 'none';
    eduPane.style.flexDirection = 'column';
    eduPane.style.overflow = 'auto';
    eduPane.style.minHeight = '0';
    eduTimerEl = el('p', 'ev-timer');
    eduPane.appendChild(eduTimerEl);
    eduBodyEl = el('div');
    eduPane.appendChild(eduBodyEl);
    eduPane.addEventListener('click', (event) => {
      const claimBtn = event.target.closest('[data-edu-claim]');
      if (claimBtn && !claimBtn.disabled) { eduClaim(EDU_TASKS.find((t) => t.id === claimBtn.dataset.eduClaim)); return; }
      const buyBtn = event.target.closest('[data-edu-buy]');
      if (buyBtn && !buyBtn.disabled) eduBuy(EDU.SHOP.find((i) => i.id === buyBtn.dataset.eduBuy));
    });
    panel.appendChild(eduPane);

    // Tab ⚔️ × PTT Play (V29) — Skin S+ Collab Trọng Noble
    pttPane = el('div', 'q-pane');
    pttPane.style.display = 'none';
    pttPane.style.flexDirection = 'column';
    pttPane.style.overflow = 'auto';
    pttPane.style.minHeight = '0';
    pttTimerEl = el('p', 'ev-timer');
    pttPane.appendChild(pttTimerEl);
    pttBodyEl = el('div');
    pttPane.appendChild(pttBodyEl);
    pttPane.addEventListener('click', (event) => {
      const b = event.target.closest('[data-ptt-claim]');
      if (b && !b.disabled) pttClaim();
    });
    panel.appendChild(pttPane);

    // Tab 0 — 🧪 Phòng Thí Nghiệm Thực Hành (V26.7)
    labPane = el('div', 'q-pane');
    labPane.style.display = 'none';
    labPane.style.flexDirection = 'column';
    labPane.style.overflow = 'auto';
    labPane.style.minHeight = '0';
    labTimerEl = el('p', 'ev-timer');
    labPane.appendChild(labTimerEl);
    labBodyEl = el('div');
    labPane.appendChild(labBodyEl);
    labPane.addEventListener('click', (event) => {
      const claimBtn = event.target.closest('[data-lab-claim]');
      if (claimBtn && !claimBtn.disabled) { labClaim(LAB_TASKS.find((t) => t.id === claimBtn.dataset.labClaim)); return; }
      const buyBtn = event.target.closest('[data-lab-buy]');
      if (buyBtn && !buyBtn.disabled) labBuy(LAB.SHOP.find((i) => i.id === buyBtn.dataset.labBuy));
    });
    panel.appendChild(labPane);

    // Tab 2 — Cộng Đồng 10M (Battle Pass 7 ngày, V27)
    const body = el('div', 'q-pane');
    comPane = body;
    body.style.display = 'none';
    body.style.flexDirection = 'column';
    body.style.overflow = 'auto';
    body.style.minHeight = '0';

    timerEl = el('p', 'ev-timer');
    body.appendChild(timerEl);
    lockEl = el('div', 'lg-lock ev-lock');
    body.appendChild(lockEl);

    // Tiến độ toàn server: 0 → 10.000.000m (xanh) · vạch đích rực sáng ở cuối thanh
    const gBox = el('div', 'bp-box');
    const gHead = el('div', 'bp-head');
    gHead.appendChild(el('span', '', '🎯 TỔNG MÉT TOÀN SERVER'));
    totalNumEl = el('b', 'px');
    gHead.appendChild(totalNumEl);
    gBox.appendChild(gHead);
    totalBarEl = el('div', 'bp-bar');
    totalFillEl = el('i', 'bp-fill');
    totalBarEl.appendChild(totalFillEl);
    CONFIG.MILESTONES.forEach((ms) => {
      if (ms.target >= CONFIG.GOAL || ms.target / CONFIG.MAX_GOAL < 0.02) return;   // bỏ vạch quá sát gốc / trùng vạch đích
      const tick = el('span', 'bp-tick');
      tick.style.left = (ms.target / CONFIG.MAX_GOAL) * 100 + '%';
      totalBarEl.appendChild(tick);
    });
    totalBarEl.appendChild(el('span', 'bp-goal'));
    const goalLab = el('span', 'bp-lab', '🎯 MỤC TIÊU: 10.000.000m (3.000 💎)');
    goalLab.style.left = '100%';
    goalLab.style.transform = 'translateX(-100%)';   // căn phải để nhãn không tràn khỏi khung
    totalBarEl.appendChild(goalLab);
    gBox.appendChild(totalBarEl);
    body.appendChild(gBox);

    // Đóng góp cá nhân
    const pBox = el('div', 'bp-box');
    const pHead = el('div', 'bp-head');
    pHead.appendChild(el('span', '', '🙋 ĐÓNG GÓP CỦA BẠN'));
    mineNumEl = el('b', 'px');
    pHead.appendChild(mineNumEl);
    pBox.appendChild(pHead);
    mineBarEl = el('div', 'bp-bar is-me');
    mineFillEl = el('i', 'bp-fill me');
    mineBarEl.appendChild(mineFillEl);
    CONFIG.MILESTONES.forEach((ms) => {
      if (!ms.personal || ms.personal >= PERSONAL_MAX) return;
      const tick = el('span', 'bp-tick');
      tick.style.left = (ms.personal / PERSONAL_MAX) * 100 + '%';
      mineBarEl.appendChild(tick);
    });
    pBox.appendChild(mineBarEl);
    body.appendChild(pBox);

    // 8 mốc thưởng, mỗi mốc 1 cột thưởng
    body.appendChild(el('p', 'modal-note', `8 mốc thưởng theo tổng mét toàn server (mục tiêu 10.000.000m, tổng thưởng lên đến 3.000 Crystal). Một số mốc yêu cầu bạn tự chạy góp một lượng mét tối thiểu. Điều kiện tham gia: kỷ lục cá nhân ≥ ${fmt(CONFIG.MIN_BEST)}m. Hết 7 ngày vẫn nhận bù thưởng các mốc đã đạt.`));
    listEl = el('div', 'ev-list');
    body.appendChild(listEl);

    // Bảng vinh danh
    body.appendChild(el('p', 'kicker', '🏅 BẢNG VINH DANH TOP ĐÓNG GÓP'));
    topEl = el('div', 'lb-list ev-top');
    body.appendChild(topEl);

    statusEl = el('p', 'ev-status');
    body.appendChild(statusEl);

    panel.appendChild(body);
    buildAuctionPane(panel);
    modal.appendChild(panel);
    document.body.appendChild(modal);
    modal.addEventListener('click', (event) => { if (event.target.closest('[data-close]')) GB.closeModal(); });

    comPane.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-claim]');
      if (!btn || btn.disabled) return;
      const parts = String(btn.dataset.claim).split(':');   // 'free:50000'
      const ms = CONFIG.MILESTONES.find((m) => String(m.target) === parts[1]);
      if (ms) claim(ms, 'free');
    });

    const openBtn = $('openEvent');
    if (openBtn) openBtn.addEventListener('click', openEvent);

    // Đóng popup thì ngắt lắng nghe Top + dừng đồng hồ
    new MutationObserver(() => { if (modal.hidden) stopLive(); }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  }

  function openEvent() {
    GB.openModal(modal, $('openEvent'));
    clearInterval(countdownTimer);
    setTab('gift');                                                  // V30: luôn mở tab 🎁 Quà Ông Duy trước
    countdownTimer = setInterval(() => { if (activeTab === 'gift') { renderGiftTimer(); return; } if (activeTab === 'noel') { renderNoelTimer(); return; } if (activeTab === 'ptt') { renderPttTimer(); return; } if (activeTab === 'lab') renderLabTimer(); else if (activeTab === 'edu') renderEduTimer(); else if (activeTab === 'auc') renderAucTimer(); else renderTimer(); }, 1000);
  }

  const TAB_NAMES = ['gift', 'noel', 'ptt', 'lab', 'edu', 'com', 'auc'];
  function tabEls(name) {
    return { gift: [tabGiftBtn, giftPane], noel: [tabNoelBtn, noelPane], ptt: [tabPttBtn, pttPane], lab: [tabLabBtn, labPane], edu: [tabEduBtn, eduPane], com: [tabComBtn, comPane], auc: [tabAucBtn, aucPane] }[name];
  }
  // Hiển thị tab: ẩn khi sự kiện đã kết thúc và không còn thưởng nào chưa nhận (tab Quà Ông Duy & PTT luôn hiện)
  function showTab(name) {
    activeTab = TAB_NAMES.includes(name) && !tabHidden(name) ? name : 'gift';
    TAB_NAMES.forEach((n) => {
      const [btn, pane] = tabEls(n);
      pane.style.display = n === activeTab ? 'flex' : 'none';
      btn.classList.toggle('is-on', n === activeTab);
      btn.setAttribute('aria-selected', String(n === activeTab));
    });
    if (activeTab === 'auc') { lsSet(KEY_AUCTION_NOTICE, false); aucInputTouched = false; }   // đã xem thông báo hoàn Coin
    if (activeTab === 'noel') { lsSet(KEY_NOEL_NOTICE, false); noelInputTouched = false; }   // đã xem thông báo hoàn Crystal
    if (activeTab !== 'com' && topRef) { topRef.off(); topRef = null; }
    if (activeTab !== 'gift') stopGiftTop();
  }
  function setTab(name) {
    showTab(name);
    if (activeTab === 'com') startTopListen();                       // chỉ nghe Bảng vinh danh khi đang xem tab cộng đồng
    if (activeTab === 'gift') { giftSay('open'); startGiftTop(); }
    renderModal();
  }
  function stopLive() {
    clearInterval(countdownTimer);
    if (topRef) { topRef.off(); topRef = null; }
    stopGiftTop();
  }

  function startTopListen() {
    if (!base) { statusEl.textContent = 'Chưa kết nối được Firebase. Kiểm tra mạng rồi mở lại.'; return; }
    if (topRef) topRef.off();
    statusEl.textContent = 'Đang tải bảng vinh danh...';
    topRef = base.child('contributors').orderByChild('score').limitToLast(CONFIG.TOP_N);
    topRef.on('value', (snap) => {
      const rows = [];
      snap.forEach((child) => {
        const v = child.val() || {};
        rows.push({ id: String(child.key), name: String(v.name || 'Runner').slice(0, 16), score: Math.floor(Number(v.score)) || 0 });
      });
      rows.reverse();
      topRows = rows;
      statusEl.textContent = '';
      renderTop();
    }, (err) => {
      console.warn('Lỗi đọc bảng vinh danh sự kiện:', err);
      statusEl.textContent = 'Không tải được bảng vinh danh. Kiểm tra mạng hoặc Rules của Firebase.';
    });
  }

  function renderTimer() {
    if (!timerEl) return;
    const st = eventStatus();
    timerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'loading') { timerEl.textContent = '⏳ Đang đồng bộ giờ sự kiện...'; return; }
    if (st === 'pending') {
      const r = Math.max(0, startAt - serverNow());
      timerEl.textContent = `⏳ Sự kiện bắt đầu sau: ${Math.floor(r / 86400000)} ngày ${pad(Math.floor((r % 86400000) / 3600000))}:${pad(Math.floor((r % 3600000) / 60000))}:${pad(Math.floor((r % 60000) / 1000))}`;
      return;
    }
    if (st === 'ended') { timerEl.textContent = '🏁 Sự kiện đã kết thúc — vẫn nhận bù thưởng các mốc đã đạt!'; return; }
    const r = Math.max(0, endAt() - serverNow());
    timerEl.textContent = `⏳ Kết thúc sau: ${Math.floor(r / 86400000)} ngày ${pad(Math.floor((r % 86400000) / 3600000))}:${pad(Math.floor((r % 3600000) / 60000))}:${pad(Math.floor((r % 60000) / 1000))}`;
    // Hết giờ khi popup đang mở: cập nhật lại giao diện một lần
    if (r === 0) refreshAll();
  }

  function renderLock() {
    lockEl.textContent = '';
    if (isUnlocked()) { lockEl.hidden = true; return; }
    lockEl.hidden = false;
    const have = Math.floor(GB.best);
    lockEl.appendChild(el('strong', '', '🔒 Sự kiện chưa mở khóa'));
    lockEl.appendChild(el('span', '', `Cần kỷ lục ${fmt(CONFIG.MIN_BEST)} m để đóng góp mét chạy và nhận thưởng. Hiện tại: ${fmt(have)} — còn thiếu ${fmt(Math.max(0, CONFIG.MIN_BEST - have))}.`));
    const bar = el('div', 'lg-bar');
    const fill = el('i');
    fill.style.width = Math.min(100, Math.round((have / CONFIG.MIN_BEST) * 100)) + '%';
    bar.appendChild(fill);
    lockEl.appendChild(bar);
  }

  function renderBars() {
    totalNumEl.textContent = `${fmt(total)}m / ${fmt(CONFIG.GOAL)}m`;
    totalFillEl.style.width = (Math.min(total, CONFIG.GOAL) / CONFIG.MAX_GOAL) * 100 + '%';
    mineNumEl.textContent = `${fmt(mine)}m / ${fmt(PERSONAL_MAX)}m`;
    mineFillEl.style.width = Math.min(100, (mine / PERSONAL_MAX) * 100) + '%';
  }

  function renderMilestones() {
    listEl.textContent = '';
    CONFIG.MILESTONES.forEach((ms, i) => {
      const reached = globalReached(ms);
      const anyReady = canClaim(ms, 'free');
      const row = el('div', 'bp-row' + (ms.over ? ' is-over' : '') + (anyReady ? ' is-ready' : ''));

      const head = el('div', 'bp-rh');
      head.appendChild(el('strong', '', `${i + 1}. ${fmt(ms.target)}m`));
      const tags = el('span');
      if (ms.over) { const g = el('span', 'bp-tag gold', '✨ VƯỢT NGƯỠNG'); tags.appendChild(g); tags.appendChild(document.createTextNode(' ')); }
      tags.appendChild(el('span', 'bp-tag', ms.personal ? `🙋 Cá nhân ≥ ${fmt(ms.personal)}m` : '🙋 Cá nhân: 0m'));
      head.appendChild(tags);
      row.appendChild(head);

      const cols = el('div', 'bp-cols');
      cols.style.gridTemplateColumns = '1fr';   // chỉ 1 cột thưởng
      ['free'].forEach((tier) => {
        const col = el('div', 'bp-col');
        col.appendChild(el('span', 'bp-lbl', 'PHẦN THƯỞNG'));
        const rw = el('div', 'bp-rw');
        rewardLines(ms.reward).forEach((line) => rw.appendChild(el('span', '', line)));
        col.appendChild(rw);

        let btn;
        if (isClaimed(ms, tier)) { btn = el('button', 'card-btn select is-on', '✓ ĐÃ NHẬN'); btn.disabled = true; }
        else if (canClaim(ms, tier)) { btn = el('button', 'card-btn upgrade', 'NHẬN'); btn.setAttribute('data-claim', `${tier}:${ms.target}`); }
        else {
          let why = '🔒 CHƯA ĐẠT';
          if (reached && !personalOk(ms)) why = `🙋 CẦN ${fmt(ms.personal)}m`;
          else if (reached && !isUnlocked()) why = `🔒 KỶ LỤC ${fmt(CONFIG.MIN_BEST)}m`;
          btn = el('button', 'card-btn upgrade', why);
          btn.disabled = true;
        }
        btn.type = 'button';
        col.appendChild(btn);
        cols.appendChild(col);
      });
      row.appendChild(cols);

      let note;
      if (!reached) note = `Còn thiếu ${fmt(ms.target - total)}m toàn server`;
      else if (!personalOk(ms)) note = `Đã đạt mốc — bạn cần tự góp ≥ ${fmt(ms.personal)}m (hiện có ${fmt(mine)}m)`;
      else note = 'Đã đạt mốc';
      row.appendChild(el('p', 'bp-note', note));
      listEl.appendChild(row);
    });
  }

  function renderTop() {
    if (!topEl) return;
    topEl.textContent = '';
    if (!topRows.length) { topEl.appendChild(el('p', 'lb-empty', 'Chưa có ai đóng góp. Hãy là người đầu tiên!')); return; }
    const medals = ['🥇', '🥈', '🥉'];
    topRows.forEach((row, i) => {
      const item = el('div', 'lb-row' + (i < 3 ? ` is-top${i + 1}` : '') + (row.id === GB.lbUid ? ' is-me' : ''));
      item.appendChild(i < 3 ? el('span', 'lb-rank', medals[i]) : el('span', 'lb-rank px', String(i + 1)));
      const info = el('div', 'lb-info');
      const nameEl = el('strong', '', row.name);
      info.appendChild(nameEl);
      info.appendChild(el('small', '', 'Mét đóng góp'));
      item.appendChild(info);
      item.appendChild(el('span', 'lb-score px', fmt(row.score) + 'm'));
      topEl.appendChild(item);
    });
  }

  const cdText = (r) => `${Math.floor(r / 86400000)} ngày ${pad(Math.floor((r % 86400000) / 3600000))}:${pad(Math.floor((r % 3600000) / 60000))}:${pad(Math.floor((r % 60000) / 1000))}`;

  function renderEduTimer() {
    if (!eduTimerEl) return;
    const st = eduStatus();
    eduTimerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'pending') { eduTimerEl.textContent = `⏳ Sự kiện 20/11 bắt đầu sau: ${cdText(Math.max(0, eduStart() - serverNow()))}`; return; }
    if (st === 'ended') { eduTimerEl.textContent = EDU.ALLOW_AFTER_END ? '🏁 Sự kiện 20/11 đã kết thúc — vẫn nhận bù nhiệm vụ đã xong và đổi quà bằng 💯 còn dư!' : '🏁 Sự kiện 20/11 đã kết thúc.'; return; }
    const r = Math.max(0, eduEnd() - serverNow());
    eduTimerEl.textContent = `⏳ Day ${eduDay()}/${EDU.DAYS} · Kết thúc sau: ${cdText(r)}`;
    if (r === 0) refreshAll();
  }

  function eduDateLabel(day) {
    const d = new Date(eduStart() + (day - 1) * EDU.DAY_MS);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  }

  function renderEdu() {
    renderEduTimer();
    const root = eduBodyEl;
    root.textContent = '';
    const st = eduStatus();
    const cur = eduDay();

    // Khóa theo kỷ lục
    if (!eduUnlocked()) {
      const lock = el('div', 'lg-lock ev-lock');
      const have = Math.floor(GB.best);
      lock.appendChild(el('strong', '', '🔒 Sự kiện chưa mở khóa'));
      lock.appendChild(el('span', '', `Cần kỷ lục ${fmt(EDU.MIN_BEST)} điểm để làm nhiệm vụ và nhận 💯. Hiện tại: ${fmt(have)} — còn thiếu ${fmt(Math.max(0, EDU.MIN_BEST - have))}.`));
      const bar = el('div', 'lg-bar');
      const fill = el('i');
      fill.style.width = Math.min(100, Math.round((have / EDU.MIN_BEST) * 100)) + '%';
      bar.appendChild(fill);
      lock.appendChild(bar);
      root.appendChild(lock);
    }

    // Số dư 💯
    const earned = EDU_TASKS.reduce((sum, t) => sum + (edu.claimed[t.id] ? t.reward : 0), 0);
    const pBox = el('div', 'ev-box ev20-pts');
    const pHead = el('div', 'ev-box-head');
    pHead.appendChild(el('span', '', '💯 ĐIỂM SỰ KIỆN CỦA BẠN'));
    pHead.appendChild(el('b', 'px', fmt(edu.points)));
    pBox.appendChild(pHead);
    pBox.appendChild(el('p', 'ev20-sub', `Đã nhận ${fmt(earned)} / ${fmt(EDU_FUND)} 💯 từ nhiệm vụ · Nhiệm vụ các ngày trước vẫn được tính tiến độ khi sang ngày mới.`));
    root.appendChild(pBox);

    // Nhiệm vụ theo ngày
    EDU.DAY_LIST.forEach((d) => {
      const dayLocked = st === 'pending' || d.day > cur;
      const dayFund = d.tasks.reduce((sum, t) => sum + t.reward, 0);
      const box = el('div', 'ev-box ev20-day' + (dayLocked ? ' is-locked' : ''));
      const head = el('div', 'ev-box-head');
      head.appendChild(el('span', '', `DAY ${d.day} · ${d.title.toUpperCase()}`));
      head.appendChild(el('b', 'px', `${dayFund} 💯`));
      box.appendChild(head);
      box.appendChild(el('p', 'ev20-sub', dayLocked ? `🔒 Mở vào ngày ${eduDateLabel(d.day)}` : (d.day === cur && st === 'active' ? `Đang diễn ra · ngày ${eduDateLabel(d.day)}` : `Đã mở · ngày ${eduDateLabel(d.day)}`)));
      if (d.note) box.appendChild(el('p', 'ev20-note', '🔁 ' + d.note));
      d.tasks.forEach((tk, i) => {
        const t = EDU_TASKS.find((x) => x.id === tk.id);
        const claimed = !!edu.claimed[t.id];
        const ready = eduClaimable(t);
        const prog = eduProg(t);
        const row = el('div', 'ev-ms' + (ready ? ' is-ready' : '') + (claimed ? ' is-claimed' : ''));
        row.appendChild(el('span', 'ev-ms-no px', String(i + 1)));
        const info = el('div');
        info.appendChild(el('strong', '', `${t.text} → +${t.reward} 💯`));
        let note;
        if (claimed) note = 'Đã nhận';
        else if (dayLocked) note = 'Chưa mở — chưa tính tiến độ';
        else if (prog >= t.target) note = 'Hoàn thành — nhận thưởng ngay!';
        else note = `Tiến độ: ${fmt(Math.min(prog, t.target))} / ${fmt(t.target)}`;
        info.appendChild(el('small', '', note));
        const bar = el('div', 'ev20-bar');
        const fill = el('i');
        fill.style.width = (claimed ? 100 : Math.min(100, (prog / t.target) * 100)) + '%';
        bar.appendChild(fill);
        info.appendChild(bar);
        row.appendChild(info);
        let btn;
        if (claimed) { btn = el('button', 'card-btn select is-on', '✓ ĐÃ NHẬN'); btn.disabled = true; }
        else if (ready) { btn = el('button', 'card-btn upgrade', `NHẬN +${t.reward}💯`); btn.setAttribute('data-edu-claim', t.id); }
        else { btn = el('button', 'card-btn upgrade', dayLocked ? '🔒 CHƯA MỞ' : '🔒 CHƯA ĐỦ'); btn.disabled = true; }
        btn.type = 'button';
        row.appendChild(btn);
        box.appendChild(row);
      });
      root.appendChild(box);
    });

    // Cửa hàng quy đổi
    const sBox = el('div', 'ev-box');
    const sHead = el('div', 'ev-box-head');
    sHead.appendChild(el('span', '', '🛒 CỬA HÀNG QUY ĐỔI'));
    sHead.appendChild(el('b', 'px', `${fmt(edu.points)} 💯`));
    sBox.appendChild(sHead);
    EDU.SHOP.forEach((item, i) => {
      const n = Number(edu.bought[item.id]) || 0;
      const soldOut = item.max > 0 && n >= item.max;
      const poor = edu.points < item.cost;
      const closed = !eduUnlocked() || (!EDU.ALLOW_AFTER_END && st === 'ended');
      const row = el('div', 'ev-ms' + (soldOut ? ' is-claimed' : (!poor && !closed ? ' is-ready' : '')));
      row.appendChild(el('span', 'ev-ms-no px', String(i + 1)));
      const info = el('div');
      info.appendChild(el('strong', '', `${item.label} — ${item.cost} 💯`));
      info.appendChild(el('small', '', item.max > 0 ? `Đã đổi ${n}/${item.max}` : `Không giới hạn · đã đổi ${n} lần`));
      row.appendChild(info);
      let btn;
      if (soldOut) { btn = el('button', 'card-btn select is-on', '✓ ĐÃ ĐỔI'); btn.disabled = true; }
      else if (closed) { btn = el('button', 'card-btn upgrade', '🔒 CHƯA MỞ'); btn.disabled = true; }
      else if (poor) { btn = el('button', 'card-btn upgrade', `THIẾU ${item.cost - edu.points}💯`); btn.disabled = true; }
      else { btn = el('button', 'card-btn upgrade', `ĐỔI ${item.cost}💯`); btn.setAttribute('data-edu-buy', item.id); }
      btn.type = 'button';
      row.appendChild(btn);
      sBox.appendChild(row);
    });
    root.appendChild(sBox);
  }

  function renderLabTimer() {
    if (!labTimerEl) return;
    const st = labStatus();
    labTimerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'pending') { labTimerEl.textContent = `⏳ Phòng Thí Nghiệm bắt đầu sau: ${cdText(Math.max(0, labStart() - serverNow()))}`; return; }
    if (st === 'ended') { labTimerEl.textContent = LAB.ALLOW_AFTER_END ? '🏁 Phòng Thí Nghiệm đã đóng cửa — vẫn nhận bù nhiệm vụ đã xong và đổi quà bằng 🧪 còn dư!' : '🏁 Phòng Thí Nghiệm đã đóng cửa.'; return; }
    const r = Math.max(0, labEnd() - serverNow());
    labTimerEl.textContent = `⏳ Day ${labDay()}/${LAB.DAYS} · Kết thúc sau: ${cdText(r)}`;
    if (r === 0) refreshAll();
  }
  function labDateLabel(day) {
    const d = new Date(labStart() + (day - 1) * LAB.DAY_MS);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  }
  function renderLab() {
    renderLabTimer();
    const root = labBodyEl;
    root.textContent = '';
    const st = labStatus();
    const cur = labDay();

    const banner = el('div', 'ev-box');
    banner.appendChild(el('strong', '', '🧪 PHÒNG THÍ NGHIỆM THỰC HÀNH'));
    banner.appendChild(el('p', 'ev20-sub', `Hoàn thành nhiệm vụ 4 ngày → gom đủ 120 🧪 để đổi Skin S+ Limited “Triều Prime” (kỹ năng chủ động VUA THỰC HÀNH: copy chiêu của 1 trong 12 nhân vật). Tổng quỹ ${fmt(LAB_FUND)} 🧪.`));
    root.appendChild(banner);

    if (!labUnlocked()) {
      const lock = el('div', 'lg-lock ev-lock');
      const have = Math.floor(GB.best);
      lock.appendChild(el('strong', '', '🔒 Sự kiện chưa mở khóa'));
      lock.appendChild(el('span', '', `Cần kỷ lục ${fmt(LAB.MIN_BEST)} điểm để làm nhiệm vụ và nhận 🧪. Hiện tại: ${fmt(have)} — còn thiếu ${fmt(Math.max(0, LAB.MIN_BEST - have))}.`));
      const bar = el('div', 'lg-bar');
      const fill = el('i');
      fill.style.width = Math.min(100, Math.round((have / LAB.MIN_BEST) * 100)) + '%';
      bar.appendChild(fill);
      lock.appendChild(bar);
      root.appendChild(lock);
    }

    const earned = LAB_TASKS.reduce((sum, t) => sum + (lab.claimed[t.id] ? t.reward : 0), 0);
    const pBox = el('div', 'ev-box ev20-pts');
    const pHead = el('div', 'ev-box-head');
    pHead.appendChild(el('span', '', '🧪 MẪU THỬ CỦA BẠN'));
    pHead.appendChild(el('b', 'px', fmt(lab.points)));
    pBox.appendChild(pHead);
    pBox.appendChild(el('p', 'ev20-sub', `Đã nhận ${fmt(earned)} / ${fmt(LAB_FUND)} 🧪 từ nhiệm vụ · Nhiệm vụ các ngày trước vẫn được tính tiến độ khi sang ngày mới.`));
    root.appendChild(pBox);

    LAB.DAY_LIST.forEach((d) => {
      const dayLocked = st === 'pending' || d.day > cur;
      const dayFund = d.tasks.reduce((sum, t) => sum + t.reward, 0);
      const box = el('div', 'ev-box ev20-day' + (dayLocked ? ' is-locked' : ''));
      const head = el('div', 'ev-box-head');
      head.appendChild(el('span', '', `DAY ${d.day} · ${d.title.toUpperCase()}`));
      head.appendChild(el('b', 'px', `${dayFund} 🧪`));
      box.appendChild(head);
      box.appendChild(el('p', 'ev20-sub', dayLocked ? `🔒 Mở vào ngày ${labDateLabel(d.day)}` : (d.day === cur && st === 'active' ? `Đang diễn ra · ngày ${labDateLabel(d.day)}` : `Đã mở · ngày ${labDateLabel(d.day)}`)));
      if (d.note) box.appendChild(el('p', 'ev20-note', '🔁 ' + d.note));
      d.tasks.forEach((tk, i) => {
        const t = LAB_TASKS.find((x) => x.id === tk.id);
        const claimed = !!lab.claimed[t.id];
        const ready = labClaimable(t);
        const prog = labProg(t);
        const row = el('div', 'ev-ms' + (ready ? ' is-ready' : '') + (claimed ? ' is-claimed' : ''));
        row.appendChild(el('span', 'ev-ms-no px', String(i + 1)));
        const info = el('div');
        info.appendChild(el('strong', '', `${t.text} → +${t.reward} 🧪`));
        let note;
        if (claimed) note = 'Đã nhận';
        else if (dayLocked) note = 'Chưa mở — chưa tính tiến độ';
        else if (prog >= t.target) note = 'Hoàn thành — nhận thưởng ngay!';
        else note = `Tiến độ: ${fmt(Math.min(prog, t.target))} / ${fmt(t.target)}`;
        info.appendChild(el('small', '', note));
        const bar = el('div', 'ev20-bar');
        const fill = el('i');
        fill.style.width = (claimed ? 100 : Math.min(100, (prog / t.target) * 100)) + '%';
        bar.appendChild(fill);
        info.appendChild(bar);
        row.appendChild(info);
        let btn;
        if (claimed) { btn = el('button', 'card-btn select is-on', '✓ ĐÃ NHẬN'); btn.disabled = true; }
        else if (ready) { btn = el('button', 'card-btn upgrade', `NHẬN +${t.reward}🧪`); btn.setAttribute('data-lab-claim', t.id); }
        else { btn = el('button', 'card-btn upgrade', dayLocked ? '🔒 CHƯA MỞ' : '🔒 CHƯA ĐỦ'); btn.disabled = true; }
        btn.type = 'button';
        row.appendChild(btn);
        box.appendChild(row);
      });
      root.appendChild(box);
    });

    const sBox = el('div', 'ev-box');
    const sHead = el('div', 'ev-box-head');
    sHead.appendChild(el('span', '', '🛒 CỬA HÀNG QUY ĐỔI'));
    sHead.appendChild(el('b', 'px', `${fmt(lab.points)} 🧪`));
    sBox.appendChild(sHead);
    LAB.SHOP.forEach((item, i) => {
      const n = Number(lab.bought[item.id]) || 0;
      const soldOut = item.max > 0 && n >= item.max;
      const poor = lab.points < item.cost;
      const closed = !labUnlocked() || (!LAB.ALLOW_AFTER_END && st === 'ended');
      const row = el('div', 'ev-ms' + (soldOut ? ' is-claimed' : (!poor && !closed ? ' is-ready' : '')));
      row.appendChild(el('span', 'ev-ms-no px', String(i + 1)));
      const info = el('div');
      info.appendChild(el('strong', '', `${item.label} — ${item.cost} 🧪`));
      info.appendChild(el('small', '', item.max > 0 ? `Đã đổi ${n}/${item.max}` : `Không giới hạn · đã đổi ${n} lần`));
      row.appendChild(info);
      let btn;
      if (soldOut) { btn = el('button', 'card-btn select is-on', '✓ ĐÃ ĐỔI'); btn.disabled = true; }
      else if (closed) { btn = el('button', 'card-btn upgrade', '🔒 CHƯA MỞ'); btn.disabled = true; }
      else if (poor) { btn = el('button', 'card-btn upgrade', `THIẾU ${item.cost - lab.points}🧪`); btn.disabled = true; }
      else { btn = el('button', 'card-btn upgrade', `ĐỔI ${item.cost}🧪`); btn.setAttribute('data-lab-buy', item.id); }
      btn.type = 'button';
      row.appendChild(btn);
      sBox.appendChild(row);
    });
    root.appendChild(sBox);
  }

  // ---------- Tab 3 — 🔨 Đấu Giá S+ ----------
  function buildAuctionPane(panel) {
    aucPane = el('div', 'q-pane');
    aucPane.style.display = 'none';
    aucPane.style.flexDirection = 'column';
    aucPane.style.overflow = 'auto';
    aucPane.style.minHeight = '0';
    aucTimerEl = el('p', 'ev-timer');
    aucPane.appendChild(aucTimerEl);

    const prize = el('div', 'ev-box au-prize');
    const art = el('div', 'au-art');
    const img = el('img');
    img.src = 'assets/tan-nika.png';
    img.alt = 'Skin Tân Nika';
    art.appendChild(img);
    prize.appendChild(art);
    const pInfo = el('div', 'au-prize-info');
    pInfo.appendChild(el('span', 'au-badge', 'SKIN S+ LIMITED'));
    pInfo.appendChild(el('strong', '', 'Tân Nika'));
    pInfo.appendChild(el('small', '', 'Chỉ 4 suất toàn server. Gắn trực tiếp vào nhân vật Tân: hồi chiêu 46s/42s, duy trì 24s/27s, Hóa Thân Nika miễn nhiễm va chạm, ép bẹp vật cản đổi Coin, nội tại ẩn “Thức Tỉnh Nhịp Trống” và nhạc nền độc quyền.'));
    prize.appendChild(pInfo);
    aucPane.appendChild(prize);

    aucPane.appendChild(el('p', 'modal-note', `Top ${AUCTION.SLOTS} người đặt giá cao nhất khi hết giờ nhận Skin. Giá khởi điểm 🪙 ${fmt(AUCTION.START_PRICE)}, mỗi lần nâng tối thiểu +${fmt(AUCTION.MIN_STEP)} so với người hạng ${AUCTION.SLOTS}. Coin bị trừ ngay khi đặt giá và hoàn 100% nếu bạn bị đẩy khỏi Top ${AUCTION.SLOTS}. Lọt Top ${AUCTION.SLOTS} khi còn dưới 2 phút sẽ cộng thêm 2 phút.`));

    const infoBox = el('div', 'ev-box');
    aucInfoEl = el('p', 'au-info');
    infoBox.appendChild(aucInfoEl);
    aucPane.appendChild(infoBox);

    aucPane.appendChild(el('p', 'kicker', `🏆 TOP ${AUCTION.SLOTS} ĐẤU GIÁ`));
    aucTopEl = el('div', 'lb-list ev-top');
    aucPane.appendChild(aucTopEl);

    aucBidBox = el('div', 'ev-box');
    const row = el('div', 'au-row');
    aucInputEl = el('input', 'au-input');
    aucInputEl.type = 'number';
    aucInputEl.inputMode = 'numeric';
    aucInputEl.step = String(AUCTION.MIN_STEP);
    aucInputEl.setAttribute('aria-label', 'Số Coin đặt giá');
    aucInputEl.addEventListener('input', () => { aucInputTouched = true; });
    aucInputEl.addEventListener('keydown', (event) => { if (event.key === 'Enter') aucPlaceBid(aucInputEl.value); });
    row.appendChild(aucInputEl);
    aucBidBtn = el('button', 'card-btn upgrade', '🔨 ĐẶT GIÁ');
    aucBidBtn.type = 'button';
    aucBidBtn.addEventListener('click', () => aucPlaceBid(aucInputEl.value));
    row.appendChild(aucBidBtn);
    aucBidBox.appendChild(row);
    const chips = el('div', 'au-chips');
    [['MIN', 0], ['+1.000', 1000], ['+5.000', 5000], ['+10.000', 10000]].forEach(([label, add]) => {
      const chip = el('button', 'au-chip', label);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        const cur = Math.floor(Number(aucInputEl.value)) || 0;
        aucInputEl.value = String(add === 0 ? aucMin() : Math.max(cur, aucMin()) + add);
        aucInputTouched = true;
      });
      chips.appendChild(chip);
    });
    aucBidBox.appendChild(chips);
    aucPane.appendChild(aucBidBox);

    aucMsgEl = el('p', 'modal-note');
    aucPane.appendChild(aucMsgEl);
    aucClaimBtn = el('button', 'card-btn upgrade au-claim', '🎉 NHẬN SKIN TÂN NIKA S+');
    aucClaimBtn.type = 'button';
    aucClaimBtn.hidden = true;
    aucClaimBtn.addEventListener('click', aucClaim);
    aucPane.appendChild(aucClaimBtn);
    panel.appendChild(aucPane);
  }

  function renderAucTimer() {
    if (!aucTimerEl) return;
    const st = aucStatus();
    aucTimerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'loading') { aucTimerEl.textContent = '⏳ Đang đồng bộ giờ đấu giá...'; return; }
    if (st === 'pending') { aucTimerEl.textContent = `⏳ Đấu giá bắt đầu sau: ${cdText(Math.max(0, aucStartAt - serverNow()))}`; return; }
    if (st === 'ended') { aucTimerEl.textContent = '🏁 Phiên đấu giá đã kết thúc.'; return; }
    const r = Math.max(0, aucEnd() - serverNow());
    aucTimerEl.textContent = `⏳ Đấu giá kết thúc sau: ${cdText(r)}`;
    if (r === 0) refreshAll();
  }

  function renderAuction() {
    if (!aucPane) return;
    renderAucTimer();
    const st = aucStatus();
    const rank = aucRank();
    const inTop = rank >= 0 && rank < AUCTION.SLOTS;
    const min = aucMin();
    const locked = aucLocked();
    const top = aucTop();

    // Thông tin giá
    aucInfoEl.textContent = '';
    const addLine = (label, value) => {
      const line = el('div');
      line.appendChild(document.createTextNode(label + ' '));
      line.appendChild(el('b', '', value));
      aucInfoEl.appendChild(line);
    };
    addLine('Giá tối thiểu để vào Top ' + AUCTION.SLOTS + ':', `🪙 ${fmt(min)}`);
    addLine('Giá bạn đang đặt:', locked > 0 ? `🪙 ${fmt(locked)}${inTop ? ` · hạng #${rank + 1}` : ''}` : 'chưa đặt');
    addLine('Số dư Coin:', `🪙 ${fmt(GB.coinBalance)}`);

    // Top 4
    aucTopEl.textContent = '';
    const medals = ['🥇', '🥈', '🥉'];
    for (let i = 0; i < AUCTION.SLOTS; i++) {
      const b = top[i];
      const item = el('div', 'lb-row' + (i < 3 ? ` is-top${i + 1}` : '') + (b && b.id === GB.lbUid ? ' is-me' : '') + (b ? '' : ' au-empty'));
      item.appendChild(i < 3 ? el('span', 'lb-rank', medals[i]) : el('span', 'lb-rank px', String(i + 1)));
      const info = el('div', 'lb-info');
      info.appendChild(el('strong', '', b ? b.name : 'Còn trống'));
      info.appendChild(el('small', '', b ? 'Giá đặt' : `Từ 🪙 ${fmt(AUCTION.START_PRICE)}`));
      item.appendChild(info);
      item.appendChild(el('span', 'lb-score px', b ? `🪙 ${fmt(b.amount)}` : '—'));
      aucTopEl.appendChild(item);
    }

    // Ô đặt giá
    const canBid = st === 'active';
    aucBidBox.hidden = !canBid;
    aucBidBtn.textContent = inTop ? '🔨 NÂNG GIÁ' : '🔨 ĐẶT GIÁ';
    aucBidBtn.disabled = aucBusy;
    aucInputEl.min = String(min);
    if (!aucInputTouched || !aucInputEl.value) aucInputEl.value = String(min);

    // Thông báo + nhận thưởng
    let msg = '';
    if (!abase) msg = 'Chưa kết nối được Firebase. Kiểm tra mạng rồi mở lại.';
    else if (st === 'loading') msg = 'Đang đồng bộ dữ liệu đấu giá...';
    else if (st === 'pending') msg = 'Phiên đấu giá chưa bắt đầu.';
    else if (st === 'active') msg = inTop ? `Bạn đang nằm trong Top ${AUCTION.SLOTS}. Hãy nâng giá để giữ chỗ nếu bị vượt!` : 'Đặt giá để giành 1 trong 4 suất Skin S+ Tân Nika.';
    else if (inTop) msg = aucClaimed() ? '✅ Bạn đã nhận Skin Tân Nika.' : `🎉 Bạn thuộc Top ${AUCTION.SLOTS}! Nhận Skin ngay bên dưới.`;
    else msg = `Phiên đấu giá đã kết thúc. Bạn không nằm trong Top ${AUCTION.SLOTS}.`;
    aucMsgEl.textContent = msg;
    const showClaim = st === 'ended' && inTop;
    aucClaimBtn.hidden = !showClaim;
    if (showClaim) {
      const done = aucClaimed();
      aucClaimBtn.disabled = done;
      aucClaimBtn.textContent = done ? '✓ ĐÃ NHẬN SKIN TÂN NIKA' : '🎉 NHẬN SKIN TÂN NIKA S+';
    }
  }

  // ---------- V29: ⚔️ × PTT Play — 3 thử thách mở khóa Skin S+ Collab "Trọng Noble" ----------
  const PTT = {
    KEY: 'duyMapChayDiEventPTT_v1',
    MIN_BEST: 1000,   // kỷ lục cá nhân tối thiểu để tham gia
    START_AT: '2026-12-04T07:00:00+07:00',   // mở lúc 07:00 ngày 04/12/2026 (giờ VN)
    END_AT: '2026-12-07T07:00:00+07:00',     // đóng lúc 07:00 ngày 07/12/2026 (giờ VN)
    ALLOW_AFTER_END: true,                   // hết giờ: không tính thêm tiến độ, nhưng thử thách đã hoàn thành trong thời gian sự kiện vẫn nhận được skin (đặt false để khóa hẳn)
    CHALLENGES: [
      { id: 'any30k', title: 'Đạt 30.000m trong 1 màn bằng nhân vật bất kỳ', target: 30000, test: () => true },
      { id: 'trong18k', title: 'Dùng Trọng “Sét” đạt 18.000m trong 1 màn', target: 18000, test: (c) => c === 'trong' },
      { id: 'riding33k', title: 'Dùng Trọng Riding đạt 33.333m trong 1 màn', target: 33333, test: (c) => c === 'trongriding' }
    ]
  };
  const pttState = () => { const s = lsGet(PTT.KEY, null); return s && typeof s === 'object' && s.best && typeof s.best === 'object' ? s : { best: {} }; };
  const pttTime = (v) => (typeof v === 'number' ? v : Date.parse(v));
  const pttStart = () => pttTime(PTT.START_AT), pttEnd = () => pttTime(PTT.END_AT);
  function pttStatus() {   // 'pending' | 'active' | 'ended'
    const now = serverNow();
    if (now < pttStart()) return 'pending';
    if (now >= pttEnd()) return 'ended';
    return 'active';
  }
  const pttUnlocked = () => GB.best >= PTT.MIN_BEST;
  const pttDone = () => { const st = pttState(); return PTT.CHALLENGES.some((c) => (Number(st.best[c.id]) || 0) >= c.target); };
  const pttClaimable = () => pttUnlocked() && pttDone() && !GB.hasTrongNoble && pttStatus() !== 'pending' && (PTT.ALLOW_AFTER_END || pttStatus() !== 'ended');
  function pttRunEnd(score, info) {
    if (inOtherMode()) return;                                   // Solo 1v1 & Racing không tính
    if (pttStatus() !== 'active') return;                        // chỉ tính tiến độ trong thời gian sự kiện (07:00 04/12 → 07:00 07/12/2026)
    const meters = Math.floor(Number(score));
    if (!Number.isFinite(meters) || meters <= 0) return;
    const character = (info && info.character) || GB.selectedCharacter;
    const st = pttState();
    let changed = false;
    PTT.CHALLENGES.forEach((c) => {
      if (!c.test(character)) return;
      if (meters > (Number(st.best[c.id]) || 0)) { st.best[c.id] = meters; changed = true; }
    });
    if (changed) { lsSet(PTT.KEY, st); refreshAll(); }
  }
  function pttClaim() {
    if (!pttClaimable()) return;
    GB.unlockTrongNoble();
    GB.playUiSound && GB.playUiSound('claim');
    GB.showToast('⚔️ × PTT Play: Đã nhận Skin S+ Collab “Trọng Noble”! Mặc tại thẻ Trọng “Sét”.');
    refreshAll();
  }
  function renderPttTimer() {
    if (!pttTimerEl) return;
    const st = pttStatus();
    pttTimerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'pending') { pttTimerEl.textContent = `⏳ × PTT Play bắt đầu sau: ${cdText(Math.max(0, pttStart() - serverNow()))}`; return; }
    if (st === 'ended') { pttTimerEl.textContent = PTT.ALLOW_AFTER_END ? '🏁 Sự kiện × PTT Play đã kết thúc — thử thách đã hoàn thành vẫn nhận được Skin!' : '🏁 Sự kiện × PTT Play đã kết thúc.'; return; }
    const r = Math.max(0, pttEnd() - serverNow());
    pttTimerEl.textContent = `⏳ Kết thúc (07:00 07/12) sau: ${cdText(r)}`;
    if (r === 0) refreshAll();
  }
  function renderPtt() {
    renderPttTimer();
    const root = pttBodyEl;
    root.textContent = '';
    const st = pttState();
    const banner = el('div', 'ev-box');
    banner.appendChild(el('strong', '', '⚔️ × PTT PLAY — NGỌN CỜ KHỞI NGHĨA'));
    banner.appendChild(el('p', 'ev20-sub', 'Hoàn thành 1 trong 3 thử thách để nhận ngay Skin S+ Collab “Trọng Noble”. Trọng Noble chạm Bệ Cắm Cờ PTT để KHỞI NGHĨA: Trọng Riding dẫn đầu húc văng chướng ngại, Trọng “Sét” bọc hậu.'));
    root.appendChild(banner);
    if (!pttUnlocked()) {
      const have = Math.floor(GB.best);
      const lock = el('div', 'lg-lock ev-lock');
      lock.appendChild(el('strong', '', '🔒 Sự kiện chưa mở khóa'));
      lock.appendChild(el('span', '', `Cần kỷ lục ${fmt(PTT.MIN_BEST)} điểm. Hiện tại: ${fmt(have)}.`));
      const bar = el('div', 'lg-bar');
      const fill = el('i');
      fill.style.width = Math.min(100, Math.round((have / PTT.MIN_BEST) * 100)) + '%';
      bar.appendChild(fill);
      lock.appendChild(bar);
      root.appendChild(lock);
    }
    PTT.CHALLENGES.forEach((c) => {
      const best = Math.floor(Number(st.best[c.id]) || 0);
      const done = best >= c.target;
      const box = el('div', 'ev-box');
      box.appendChild(el('strong', '', `${done ? '✅' : '⬜'} ${c.title}`));
      box.appendChild(el('p', 'ev20-sub', `Kỷ lục thử thách: ${fmt(best)}m / ${fmt(c.target)}m`));
      const bar = el('div', 'lg-bar');
      const fill = el('i');
      fill.style.width = Math.min(100, Math.round((best / c.target) * 100)) + '%';
      bar.appendChild(fill);
      box.appendChild(bar);
      root.appendChild(box);
    });
    const pts = el('div', 'ev-box ev20-pts');
    if (GB.hasTrongNoble) {
      pts.appendChild(el('p', 'ev20-sub', '✅ Bạn đã sở hữu Skin S+ Collab “Trọng Noble”. Mặc tại thẻ Trọng “Sét” ở popup Nhân vật.'));
    } else if (pttClaimable()) {
      const btn = el('button', 'card-btn upgrade', '🎉 NHẬN SKIN TRỌNG NOBLE');
      btn.type = 'button';
      btn.setAttribute('data-ptt-claim', '');
      pts.appendChild(btn);
    } else {
      pts.appendChild(el('p', 'ev20-sub', 'Hoàn thành 1 trong 3 thử thách để mở nút nhận thưởng.'));
    }
    root.appendChild(pts);
  }

  // ---------- V30: 🎁 Quà Ông Duy — giao diện ----------
  const shopkeeperSrc = () => document.getElementById('shopkeeperImg')?.getAttribute('src') || 'assets/nhan-vat.png';

  function buildGiftPane(panel) {
    giftPane = el('div', 'q-pane');
    giftPane.style.display = 'none';
    giftPane.style.flexDirection = 'column';
    giftPane.style.overflow = 'auto';
    giftPane.style.minHeight = '0';

    const hero = el('div', 'gf-hero');
    giftImgEl = el('img');
    giftImgEl.src = shopkeeperSrc();
    giftImgEl.alt = 'Ông Duy Chan Pa';
    hero.appendChild(giftImgEl);
    const talk = el('div', 'gf-talk');
    talk.appendChild(el('span', 'gf-badge', 'SỰ KIỆN GIÁNG SINH · ĐẾN 25/12'));
    giftBubbleEl = el('p', 'gf-bubble', giftLine);
    giftBubbleEl.setAttribute('aria-live', 'polite');
    talk.appendChild(giftBubbleEl);
    hero.appendChild(talk);
    giftPane.appendChild(hero);

    giftTimerEl = el('p', 'ev-timer');
    giftPane.appendChild(giftTimerEl);
    giftBodyEl = el('div');
    giftPane.appendChild(giftBodyEl);
    giftPane.addEventListener('click', (event) => {
      const give = event.target.closest('[data-gift-give]');
      if (give && !give.disabled) { giftDonate(Number(give.dataset.giftGive)); return; }
      const take = event.target.closest('[data-gift-claim]');
      if (take && !take.disabled) giftClaim(GIFT_DUY.MILESTONES.find((m) => String(m.target) === take.dataset.giftClaim));
    });
    panel.appendChild(giftPane);
  }

  function startGiftTop() {
    stopGiftTop();
    if (!gbase) return;
    giftTopError = '';
    giftTopRef = gbase.child('donors').orderByChild('coin').limitToLast(GIFT_DUY.TOP_N);
    giftTopRef.on('value', (snap) => {
      const rows = [];
      snap.forEach((child) => {
        const v = child.val() || {};
        const coin = Math.floor(Number(v.coin)) || 0;
        if (coin > 0) rows.push({ id: String(child.key), name: String(v.name || 'Runner').slice(0, 16), coin });
      });
      giftTopRows = rows.reverse();
      giftTopError = '';
      renderModal();
    }, (err) => {
      console.warn('Quà Ông Duy: lỗi đọc Top:', err);
      giftTopError = 'Không tải được bảng vinh danh. Kiểm tra mạng hoặc Rules của Firebase.';
      renderModal();
    });
  }
  function stopGiftTop() {
    if (giftTopRef) { giftTopRef.off(); giftTopRef = null; }
  }

  function renderGiftTimer() {
    if (!giftTimerEl) return;
    const st = giftStatus();
    giftTimerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'loading') giftTimerEl.textContent = '⏳ Đang đồng bộ giờ sự kiện...';
    else if (st === 'ended') giftTimerEl.textContent = '🏁 Đã hết giờ góp Coin — vẫn nhận bù quà các mốc đã đạt!';
    else giftTimerEl.textContent = `⏳ Kết thúc (23:59 25/12) sau: ${cdText(Math.max(0, giftEndMs - serverNow()))}`;
    // Trạng thái đổi khi popup đang mở: vẽ lại để khóa / mở nút góp
    if (giftShownStatus && giftShownStatus !== st) { giftShownStatus = st; refreshAll(); }
  }

  function renderGift() {
    giftShownStatus = giftStatus();
    renderGiftTimer();
    const src = shopkeeperSrc();
    if (giftImgEl.getAttribute('src') !== src) giftImgEl.src = src;
    giftBubbleEl.textContent = giftLine;

    const root = giftBodyEl;
    root.textContent = '';
    const unlocked = giftUnlocked();

    if (!unlocked) {
      const have = Math.floor(GB.best);
      const lock = el('div', 'lg-lock ev-lock');
      lock.appendChild(el('strong', '', '🔒 Sự kiện chưa mở khóa'));
      lock.appendChild(el('span', '', `Cần kỷ lục ${fmt(GIFT_DUY.MIN_BEST)} để góp Coin và nhận quà. Hiện tại: ${fmt(have)}.`));
      root.appendChild(lock);
    }

    // Quỹ toàn server
    const fund = el('div', 'bp-box');
    const fHead = el('div', 'bp-head');
    fHead.appendChild(el('span', '', '🎄 Quỹ quà toàn server'));
    fHead.appendChild(el('b', 'px', `${fmt(giftTotal)} / ${fmt(GIFT_DUY.GOAL)} 🪙`));
    fund.appendChild(fHead);
    const bar = el('div', 'gf-bar');
    const fill = el('i', 'gf-fill');
    fill.style.width = Math.min(100, (giftTotal / GIFT_DUY.GOAL) * 100) + '%';
    bar.appendChild(fill);
    GIFT_DUY.MILESTONES.forEach((ms) => {
      const mark = el('i', 'gf-mark');
      mark.style.left = (ms.target / GIFT_DUY.GOAL) * 100 + '%';
      mark.appendChild(el('span', '', ms.target >= 2000000 ? '1M' : `${ms.target / 2000}K`));
      bar.appendChild(mark);
    });
    fund.appendChild(bar);
    fund.appendChild(el('p', 'ev20-sub', `Bạn đã góp: ${fmt(giftMine)} 🪙 · Số dư: ${fmt(GB.coinBalance)} 🪙`));

    const give = el('div', 'gf-give');
    const canGive = unlocked && !giftBusy && giftShownStatus === 'active';
    GIFT_DUY.AMOUNTS.forEach((amount) => {
      const btn = el('button', 'card-btn upgrade', `🎁 TẶNG ${fmt(amount)} 🪙`);
      btn.type = 'button';
      btn.disabled = !canGive;
      btn.setAttribute('data-gift-give', String(amount));
      give.appendChild(btn);
    });
    fund.appendChild(give);
    root.appendChild(fund);

    // Mốc thưởng
    GIFT_DUY.MILESTONES.forEach((ms) => {
      const claimed = giftClaimed(ms);
      const ready = giftClaimable(ms);
      const row = el('div', 'bp-row' + (ready ? ' is-ready' : ''));
      const head = el('div', 'bp-rh');
      head.appendChild(el('strong', '', `Mốc ${fmt(ms.target)} 🪙`));
      head.appendChild(el('span', 'bp-tag', `🙋 Bạn góp ≥ ${fmt(ms.personal)}`));
      row.appendChild(head);
      const col = el('div', 'bp-col');
      const rw = el('div', 'bp-rw');
      giftRewardLines(ms.reward).forEach((line) => rw.appendChild(el('span', '', line)));
      col.appendChild(rw);
      let label = 'NHẬN';
      if (claimed) label = '✓ ĐÃ NHẬN';
      else if (!ready) {
        if (giftTotal < ms.target) label = `🔒 QUỸ CÒN THIẾU ${fmt(ms.target - giftTotal)}`;
        else if (giftMine < ms.personal) label = `🙋 BẠN CẦN GÓP THÊM ${fmt(ms.personal - giftMine)}`;
        else label = `🔒 CẦN KỶ LỤC ${fmt(GIFT_DUY.MIN_BEST)}`;
      }
      const btn = el('button', claimed ? 'card-btn select is-on' : 'card-btn upgrade', label);
      btn.type = 'button';
      btn.disabled = !ready;
      btn.setAttribute('data-gift-claim', String(ms.target));
      col.appendChild(btn);
      row.appendChild(col);
      root.appendChild(row);
    });

    // Top 10
    root.appendChild(el('p', 'kicker', '🏅 Top 10 Đại Gia Tặng Quà Ông Duy'));
    const top = el('div', 'lb-list ev-top');
    if (!gbase || giftTopError) top.appendChild(el('p', 'lb-empty', giftTopError || 'Chưa kết nối được Firebase.'));
    else if (!giftTopRows.length) top.appendChild(el('p', 'lb-empty', 'Chưa có ai tặng quà. Hãy là người đầu tiên!'));
    else {
      const medals = ['🥇', '🥈', '🥉'];
      giftTopRows.forEach((row, i) => {
        const item = el('div', 'lb-row' + (i < 3 ? ` is-top${i + 1}` : '') + (row.id === GB.lbUid ? ' is-me' : ''));
        item.appendChild(i < 3 ? el('span', 'lb-rank', medals[i]) : el('span', 'lb-rank px', String(i + 1)));
        const info = el('div', 'lb-info');
        info.appendChild(el('strong', '', row.name));
        info.appendChild(el('small', '', 'Coin đã tặng'));
        item.appendChild(info);
        item.appendChild(el('span', 'lb-score px', `🪙 ${fmt(row.coin)}`));
        top.appendChild(item);
      });
    }
    root.appendChild(top);
  }

  // ---------- 🎄 Đấu Giá Noel — giao diện ----------
  function buildNoelPane(panel) {
    noelPane = el('div', 'q-pane');
    noelPane.style.display = 'none';
    noelPane.style.flexDirection = 'column';
    noelPane.style.overflow = 'auto';
    noelPane.style.minHeight = '0';
    noelTimerEl = el('p', 'ev-timer');
    noelPane.appendChild(noelTimerEl);

    const prize = el('div', 'ev-box au-prize');
    const art = el('div', 'au-art');
    const img = el('img');
    img.src = 'assets/to-duy-tanjiro.png';
    img.alt = 'Tô Duy Tanjiro';
    art.appendChild(img);
    prize.appendChild(art);
    const pInfo = el('div', 'au-prize-info');
    pInfo.appendChild(el('span', 'au-badge', 'NHÂN VẬT LIMITED'));
    pInfo.appendChild(el('strong', '', 'Tô Duy Tanjiro'));
    pInfo.appendChild(el('small', '', 'Kỹ năng Hỏa Thần Thần Lạc (tự bật theo chu kỳ hoặc khi đầy Nhịp Kiếm), luân phiên Thủy Xa / Thủy Long (phím E / S), nội tại Hộp Gỗ Nezuko.'));
    prize.appendChild(pInfo);
    noelPane.appendChild(prize);

    noelPane.appendChild(el('p', 'modal-note', `Top ${NOEL_AUCTION.SLOTS} người đặt giá cao nhất khi hết giờ nhận nhân vật (bằng giá thì người đặt trước xếp trên). Giá khởi điểm 💎 ${fmt(NOEL_AUCTION.START_PRICE)}, bước giá tối thiểu +${fmt(NOEL_AUCTION.MIN_STEP)}. Crystal bị trừ khi đặt giá và hoàn 100% nếu bạn rớt Top ${NOEL_AUCTION.SLOTS}. Lọt Top ${NOEL_AUCTION.SLOTS} khi còn dưới 2 phút sẽ cộng thêm 2 phút.`));

    const infoBox = el('div', 'ev-box');
    noelInfoEl = el('p', 'au-info');
    infoBox.appendChild(noelInfoEl);
    noelPane.appendChild(infoBox);

    noelPane.appendChild(el('p', 'kicker', `🏆 TOP ${NOEL_AUCTION.SLOTS} ĐẤU GIÁ NOEL`));
    noelTopEl = el('div', 'lb-list ev-top');
    noelPane.appendChild(noelTopEl);

    noelBidBox = el('div', 'ev-box');
    const row = el('div', 'au-row');
    noelInputEl = el('input', 'au-input');
    noelInputEl.type = 'number';
    noelInputEl.inputMode = 'numeric';
    noelInputEl.step = '1';
    noelInputEl.setAttribute('aria-label', 'Số Crystal đặt giá');
    noelInputEl.addEventListener('input', () => { noelInputTouched = true; });
    noelInputEl.addEventListener('keydown', (event) => { if (event.key === 'Enter') noelPlaceBid(noelInputEl.value); });
    row.appendChild(noelInputEl);
    noelBidBtn = el('button', 'card-btn upgrade', '🎄 ĐẶT GIÁ');
    noelBidBtn.type = 'button';
    noelBidBtn.addEventListener('click', () => noelPlaceBid(noelInputEl.value));
    row.appendChild(noelBidBtn);
    noelBidBox.appendChild(row);
    const chips = el('div', 'au-chips');
    [['MIN', 0], ['+10', 10], ['+50', 50], ['+100', 100]].forEach(([label, add]) => {
      const chip = el('button', 'au-chip', label);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        const cur = Math.floor(Number(noelInputEl.value)) || 0;
        noelInputEl.value = String(add === 0 ? noelMin() : Math.max(cur, noelMin()) + add);
        noelInputTouched = true;
      });
      chips.appendChild(chip);
    });
    noelBidBox.appendChild(chips);
    noelPane.appendChild(noelBidBox);

    noelMsgEl = el('p', 'modal-note');
    noelPane.appendChild(noelMsgEl);
    noelClaimBtn = el('button', 'card-btn upgrade au-claim', '🎉 NHẬN TÔ DUY TANJIRO');
    noelClaimBtn.type = 'button';
    noelClaimBtn.hidden = true;
    noelClaimBtn.addEventListener('click', noelClaim);
    noelPane.appendChild(noelClaimBtn);
    panel.appendChild(noelPane);
  }

  function renderNoelTimer() {
    if (!noelTimerEl) return;
    const st = noelStatus();
    noelTimerEl.classList.toggle('is-ended', st === 'ended');
    if (st === 'loading') { noelTimerEl.textContent = '⏳ Đang đồng bộ giờ đấu giá...'; return; }
    if (st === 'pending') { noelTimerEl.textContent = `⏳ Đấu Giá Noel bắt đầu sau: ${cdText(Math.max(0, noelStartAt - serverNow()))}`; return; }
    if (st === 'ended') {
      noelTimerEl.textContent = '🏁 Phiên đấu giá Noel đã kết thúc.';
      if (noelBidBox && !noelBidBox.hidden) refreshAll();   // hết giờ khi đang mở popup: ẩn ô đặt giá, hiện nút nhận
      return;
    }
    noelTimerEl.textContent = `⏳ Đấu giá kết thúc sau: ${cdText(Math.max(0, noelEnd() - serverNow()))}`;
  }

  function renderNoel() {
    if (!noelPane) return;
    const st = noelStatus();
    noelBidBox.hidden = st !== 'active';
    renderNoelTimer();
    const rank = noelRank();
    const inTop = noelInTop();
    const min = noelMin();
    const locked = noelLocked();

    noelInfoEl.textContent = '';
    const addLine = (label, value) => {
      const line = el('div');
      line.appendChild(document.createTextNode(label + ' '));
      line.appendChild(el('b', '', value));
      noelInfoEl.appendChild(line);
    };
    addLine('Giá tối thiểu để vào Top ' + NOEL_AUCTION.SLOTS + ':', `💎 ${fmt(min)}`);
    addLine('Giá bạn đang đặt:', locked > 0 ? `💎 ${fmt(locked)}${inTop ? ` · hạng #${rank + 1}` : ''}` : 'chưa đặt');
    addLine('Số dư Crystal:', `💎 ${fmt(GB.crystals)}`);

    noelTopEl.textContent = '';
    const medals = ['🥇', '🥈', '🥉'];
    for (let i = 0; i < NOEL_AUCTION.SLOTS; i++) {
      const b = noelBids[i];
      const item = el('div', 'lb-row' + (i < 3 ? ` is-top${i + 1}` : '') + (b && b.id === GB.lbUid ? ' is-me' : '') + (b ? '' : ' au-empty'));
      item.appendChild(i < 3 ? el('span', 'lb-rank', medals[i]) : el('span', 'lb-rank px', String(i + 1)));
      const info = el('div', 'lb-info');
      info.appendChild(el('strong', '', b ? b.name : 'Còn trống'));
      info.appendChild(el('small', '', b ? 'Giá đặt' : `Từ 💎 ${fmt(NOEL_AUCTION.START_PRICE)}`));
      item.appendChild(info);
      item.appendChild(el('span', 'lb-score px', b ? `💎 ${fmt(b.amount)}` : '—'));
      noelTopEl.appendChild(item);
    }

    noelBidBtn.textContent = inTop ? '🎄 NÂNG GIÁ' : '🎄 ĐẶT GIÁ';
    noelBidBtn.disabled = noelBusy || !noelBidsLoaded;
    noelInputEl.min = String(min);
    if (!noelInputTouched || !noelInputEl.value) noelInputEl.value = String(min);

    let msg = '';
    if (!nbase) msg = 'Chưa kết nối được Firebase. Kiểm tra mạng rồi mở lại.';
    else if (st === 'loading' || !noelBidsLoaded) msg = 'Đang đồng bộ dữ liệu đấu giá...';
    else if (st === 'pending') msg = 'Phiên đấu giá chưa bắt đầu.';
    else if (st === 'active') msg = inTop ? `Bạn đang nằm trong Top ${NOEL_AUCTION.SLOTS}. Hãy nâng giá nếu bị vượt!` : `Đặt giá để giành 1 trong ${NOEL_AUCTION.SLOTS} suất Tô Duy Tanjiro.`;
    else if (inTop) msg = noelClaimed() ? '✅ Bạn đã nhận Tô Duy Tanjiro.' : `🎉 Bạn thuộc Top ${NOEL_AUCTION.SLOTS}! Nhận nhân vật ngay bên dưới.`;
    else msg = `Phiên đấu giá đã kết thúc. Bạn không nằm trong Top ${NOEL_AUCTION.SLOTS}.`;
    noelMsgEl.textContent = msg;

    const showClaim = st === 'ended' && inTop;
    noelClaimBtn.hidden = !showClaim;
    if (showClaim) {
      const done = noelClaimed();
      noelClaimBtn.disabled = done;
      noelClaimBtn.textContent = done ? '✓ ĐÃ NHẬN TÔ DUY TANJIRO' : '🎉 NHẬN TÔ DUY TANJIRO';
    }
  }

  // Trạng thái & điều kiện hiển thị từng tab
  const TAB_STATUS = { gift: () => giftStatus(), noel: () => noelStatus(), ptt: () => pttStatus(), lab: () => labStatus(), edu: () => eduStatus(), com: () => eventStatus(), auc: () => aucStatus() };
  const TAB_CLAIM = { gift: () => giftHasClaimable(), noel: () => noelAttention(), ptt: () => pttClaimable(), lab: () => labHasClaimable(), edu: () => eduHasClaimable(), com: () => anyClaimable(), auc: () => aucAttention() };
  function tabHidden(name) { return name !== 'gift' && name !== 'ptt' && TAB_STATUS[name]() === 'ended' && !TAB_CLAIM[name](); }
  function applyTabVisibility() {
    TAB_NAMES.forEach((n) => { tabEls(n)[0].hidden = tabHidden(n); });
    if (tabHidden(activeTab)) showTab('gift');
  }
  function visibleClaimable() { return TAB_NAMES.some((n) => !tabHidden(n) && TAB_CLAIM[n]()); }

  function renderTabDots() {
    if (tabGiftDot) tabGiftDot.hidden = !giftHasClaimable();
    if (tabNoelDot) tabNoelDot.hidden = !noelAttention();
    if (tabPttDot) tabPttDot.hidden = !pttClaimable();
    if (tabLabDot) tabLabDot.hidden = !labHasClaimable();
    if (tabEduDot) tabEduDot.hidden = !eduHasClaimable();
    if (tabComDot) tabComDot.hidden = !anyClaimable();
    if (tabAucDot) tabAucDot.hidden = !aucAttention();
  }

  function renderModal() {
    if (!modal || modal.hidden) return;
    applyTabVisibility();
    renderTabDots();
    if (activeTab === 'gift') { renderGift(); return; }
    if (activeTab === 'noel') { renderNoel(); return; }
    if (activeTab === 'ptt') { renderPtt(); return; }
    if (activeTab === 'lab') { renderLab(); return; }
    if (activeTab === 'edu') { renderEdu(); return; }
    if (activeTab === 'auc') { renderAuction(); return; }
    renderTimer();
    renderLock();
    renderBars();
    renderMilestones();
    renderTop();
  }

  // ---------- Nút ngoài sảnh: ổ khóa + chấm đỏ báo nhận thưởng ----------
  function renderButton() {
    const dot = $('eventDot');
    const lock = $('eventLock');
    const btn = $('openEvent');
    const unlocked = isUnlocked();   // cả 2 sự kiện cùng mở khóa ở kỷ lục 1.000m (EDU.MIN_BEST = CONFIG.MIN_BEST)
    if (lock) lock.hidden = unlocked;
    if (btn) btn.classList.toggle('is-locked', !unlocked);
    if (dot) dot.hidden = !visibleClaimable();   // V29: chỉ tính các tab đang hiển thị   // V24.1: sáng khi có thưởng chưa nhận ở BẤT KỲ tab nào
  }

  function refreshAll() { renderButton(); renderModal(); }

  // ---------- Khởi tạo ----------
  buildUi();
  renderButton();
  startGiftListeners();
  startNoelListeners();
  setInterval(() => { renderButton(); if (!document.hidden) { flushPending(); if (giftOnline) giftFlushTotal(); } }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { refreshAll(); flushPending(); } });

  // V24.1: onRunEnd(score[, info]) giữ nguyên chữ ký cũ — gọi cho cả 2 sự kiện. Các hook on* khác được game.js /
  // racing.js / multiplayer.js gọi an toàn bằng window.LimitedEvent?.onXxx?.(...)
  function onRunEnd(score, info) {
    try { eduRunEnd(score, info); } catch (err) { console.warn('Sự kiện 20/11: lỗi cập nhật tiến độ:', err); }
    try { labRunEnd(score, info); } catch (err) { console.warn('Phòng Thí Nghiệm: lỗi cập nhật tiến độ:', err); }
    try { pttRunEnd(score, info); } catch (err) { console.warn('PTT Play: lỗi cập nhật tiến độ:', err); }
    communityRunEnd(score);
  }
  window.LimitedEvent = {
    onRunEnd, onSkillUse, onShopBuy, onGacha, onRaceComplete, onSoloWin, onBossWin,
    status: eventStatus, status2011: eduStatus, config: CONFIG, config2011: EDU,
    statusLab: labStatus, configLab: LAB,
    statusAuction: aucStatus, configAuction: AUCTION,
    statusGift: giftStatus, configGift: GIFT_DUY,
    statusNoelAuction: noelStatus, configNoelAuction: NOEL_AUCTION
  };
})();
