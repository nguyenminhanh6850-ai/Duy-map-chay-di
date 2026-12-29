/* =====================================================================
   pet.js — HỆ THỐNG PET cho "Duy Mập Chạy Đi"
   ---------------------------------------------------------------------
   • Độc lập: tự tiêm nút 🐾 PET vào thanh sảnh + popup 2 tab (Bộ Sưu Tập · Triệu Hồi); CSS nằm trong style.css (khối 'PET')
   • Lưu localStorage ('duyMapChayDiPets') → tự nằm trong mã Sao lưu của game
   • Xuất window.PetSystem (game.js chỉ cần gọi các hook ở cuối file này)
   • Ngẫu nhiên: chỉ dùng Math.random() — TUYỆT ĐỐI không đụng window.gameRand()
   • 10 Pet vẽ bằng Canvas 2D (không cần ảnh)

   V28.3 — THAY ĐỔI (tìm "V28.3" trong file để xem từng chỗ sửa):
     1) Cân bằng Gacha: Epic mở khóa 100 → 120 mảnh · Bảo hiểm 15 lượt: 70% gói Rare (10–14) / 29% gói Epic (12–16) / 1% Huyền Thoại
     2) Pet Huyền Thoại mới "Đồng Hồ" (dongho): làm chậm thời gian + Quay Ngược Thời Gian (Lv4) · Huyền Thoại quay trúng chia đều 50/50 với Bia 333 Bảy Màu
     3) Pet Rare mới "Lon Sting" (lonsting): giảm hồi chiêu tướng khác + tăng tỷ lệ nổ hũ nội tại cả trận
     4) Hook mới: PetSystem.slowing() · PetSystem.hasSting() · PetSystem.stingLuck()

   V28.4 — THAY ĐỔI (tìm "V28.4" trong file):
     1) Gacha: quay thường 50% Common / 32% Rare / 17,5% Epic / 0,5% Huyền Thoại · bể Huyền Thoại chia đều 33,3% cho 3 Pet
     2) Pet Huyền Thoại mới "Bùa May Mắn" (buamayman) + hook PetSystem.rainbowRate() · charmWard() · stingLuck() hỗ trợ Bùa
     3) Bia 333 Bảy Màu Lv4: hồi sinh hồi tối đa 2 Giáp (100%, theo trần giáp đầu trận)
     4) Đám Mây Đen: bỏ qua vật cản / hố nước đã vượt qua (trừ vật thể sự kiện từ sau lưng) · mây lao vọt lên trước đầu nhân vật 0,45s (run.cloudDash) rồi mới giáng sét
     5) Nón Bảo Hiểm Lv4: mỗi 8.000m hồi +1 Giáp (đầy giáp thì +150 điểm)
     6) Hook mới: PetSystem.rainbowRate() · PetSystem.charmWard()

   HOOK game.js sẽ gọi (Lượt 2 sẽ chèn):
     window.PetHost                          // game.js đăng ký sẵn, pet.js tự đọc (hoặc PetSystem.bind(host))
     PetSystem.onRunStart()                  // cuối startGame()
     PetSystem.update(dt)                    // mỗi frame khi state === 'running'
     PetSystem.draw(ctx)                     // sau khi vẽ nhân vật
     PetSystem.cooldown(value, key)          // cuối skillInterval()
     PetSystem.duration(value, key)          // cuối skillDuration()
     PetSystem.invulnerable()                // bất tử sau hồi sinh (va chạm + rơi nước)
     PetSystem.tryRevive(pit)                // ngay sau vietTryRewind(...) trước endGame() — V28.3: gồm cả Quay Ngược Thời Gian của Đồng Hồ (Lv4)
     PetSystem.slowing()                     // V28.3: true khi Đồng Hồ đang làm chậm → game nhân 0,65× cho vật cản + tốc độ rơi
     PetSystem.hasSting()                    // V28.3: true khi đang trang bị Lon Sting và đang chạy (Tân Nika: 2% Thức tỉnh · 10% Haki | Messi: +2,5% xe buýt)
     PetSystem.stingLuck()                   // V28.3: % cộng thêm tỷ lệ nổ hũ (0.06 / 0.08 / 0.10 / 0.12) khi đang trang bị Lon Sting và đang chạy, ngược lại 0
     PetSystem.onRunEnd()                    // (tuỳ chọn) endGame()
     PetSystem.tryKinship(obstacle)          // Cò Trắng ↔ stork · Chim Ưng ↔ mountainEagle (50/50 'Nhận Đồng Loại') — gọi ngay khi checkCollision() đúng

   HOST (mọi hàm đều TUỲ CHỌN — thiếu thì pet.js tự dò qua GameBridge):
     maxShield() · bumpStartShield(n) · healShield(n)->bool
     bbInfo()->{overloaded,driving} · bbAdd(n) · bbClearOverload()
     phatFill() · cutCooldown(sec) · knock(o) · pits() · fillPit(p)
     groundPlatform() · afterRevive() · addCoins(n)
   ===================================================================== */
(() => {
  'use strict';
  if (window.PetSystem) return;

  // ------------------------------------------------------------------
  // 0) Tiện ích
  // ------------------------------------------------------------------
  const LS_KEY = 'duyMapChayDiPets';
  const TAU = Math.PI * 2;
  const OUT = '#1c1a2b';
  const GB = () => window.GameBridge;
  const rnd = (a, b) => a + Math.random() * (b - a);          // Math.random: không đụng gameRand
  const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const fmt = (n) => Math.floor(n).toLocaleString('vi-VN');
  const num = (n) => String(n).replace('.', ',');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ------------------------------------------------------------------
  // 1) Dữ liệu cân bằng
  // ------------------------------------------------------------------
  const RARITY = {
    common: { label: 'COMMON', color: '#9fb3c8', unlock: 36, up: [12, 18, 24], per: 1, drop: [3, 5] },
    rare:   { label: 'RARE', color: '#4fa8ff', unlock: 67, up: [20, 30, 40], per: 2, drop: [5, 8], pack: [10, 14] },   // V28.3: pack = gói mảnh Bảo hiểm
    epic:   { label: 'EPIC', color: '#b57bff', unlock: 120, up: [20, 35, 45], per: 3, drop: [8, 12], pack: [12, 16] },   // V28.3: unlock 100 → 120
    legend: { label: 'HUYỀN THOẠI', color: '#ffc83d', unlock: 0, up: [30, 40, 50], per: 1, drop: [60, 60] }
  };
  // Thể lực Pet: tối đa 3, hồi 1 điểm / 20 phút (sang ngày mới → đầy), hồi đầy bằng 💎 theo độ hiếm
  const STAM_MAX = 3;
  const STAM_REGEN_MS = 20 * 60 * 1000;
  const STAM_COST = { common: 5, rare: 10, epic: 20, legend: 35 };
  const PITY_EVERY = 15;
  const HARD_PITY = 100;
  const COST_KEY = 1;
  const COST_X5 = 125;

  const PETS = [
    { id: 'bia333canh', name: 'Bia 333 Cánh', rar: 'common', note: '🔒 Khóa ở Boss & Racing',
      lv: ['+75 🪙 mỗi 20 giây', 'Chu kỳ rút còn 15 giây', 'Mỗi lần nhận +125 🪙', '25% nhận ×2 Coin'] },
    { id: 'sonui', name: 'Sò Nui', rar: 'common', note: '',
      lv: ['Giảm 1,5% hồi chiêu', 'Giảm 2% hồi chiêu', 'Giảm 2,5% hồi chiêu', 'Giảm 3,5% hồi chiêu'] },
    { id: 'binhdien', name: 'Bình Điện', rar: 'rare', note: 'Bùi Bằng: Điện · Phát: Nộ · Tướng khác: giảm hồi chiêu',
      lv: ['Mỗi 25s: +12 Điện / +15 Nộ / -1,5s hồi chiêu', 'Chu kỳ 22 giây', 'Chu kỳ 19 giây',
        'Chu kỳ 16s · +22 Điện / +25 Nộ / -3s · 25% xóa Quá Tải hoặc đầy Nộ'] },
    { id: 'cotrang', name: 'Cò Trắng', rar: 'rare',
      note: '🕊️ Nội tại: 50% nhận đồng loại — Cò (stork) ở Làng Quê bay đi, không gây sát thương',
      lv: ['Giảm 3% hồi chiêu', 'Giảm 5% hồi chiêu', 'Giảm 7,5% hồi chiêu', 'Giảm 10% hồi chiêu'] },
    { id: 'chimung', name: 'Chim Ưng', rar: 'rare',
      note: '🦅 Nội tại: 50% nhận đồng loại — Chim ưng núi (Erica Field) bay đi, không gây sát thương',
      lv: ['+3% thời gian duy trì kỹ năng', '+5% thời gian duy trì', '+7,5% thời gian duy trì', '+10% thời gian duy trì'] },
    // V28.3: Pet Rare mới — Lon Sting
    { id: 'lonsting', name: 'Lon Sting', rar: 'rare',
      note: '⚡ Tân Nika: 2% Thức tỉnh · 10% Haki | Messi: +2,5% xe buýt (20%) | Tướng khác: -5% hồi chiêu & +10% nổ hũ cả trận',
      lv: ['Giảm 5% hồi chiêu · +6% tỷ lệ nổ hũ nội tại cả trận', 'Giảm 5% hồi chiêu · +8% tỷ lệ nổ hũ nội tại cả trận',
        'Giảm 5% hồi chiêu · +10% tỷ lệ nổ hũ nội tại cả trận', 'Giảm 5% hồi chiêu · +12% tỷ lệ nổ hũ nội tại cả trận'] },
    { id: 'nonbaohiem', name: 'Nón Bảo Hiểm', rar: 'epic', note: 'Hiệu ứng cộng dồn theo cấp',
      lv: ['+1 Giáp đầu trận', '-7% hồi chiêu', '+8% thời gian duy trì', 'Mỗi 8.000m: hồi +1 Giáp (đầy giáp thì +150 điểm)'] },   // V28.4
    { id: 'daymayden', name: 'Đám Mây Đen', rar: 'epic', note: 'Bỏ qua giàn giáo · bạt nhún · xe buýt của Messi',
      lv: ['Giáng sét dọn 1 vật cản mỗi 12 giây', 'Chu kỳ giáng sét rút còn 10 giây', 'Chu kỳ 8,5 giây · Mỗi lần dọn 2 vật cản', 'Kèm lấp đầy 1 hố nước / sông gần nhất phía trước'] },
    { id: 'bia333baymau', name: 'Bia 333 Bảy Màu', rar: 'legend', note: '🔒 Khóa ở Racing & Solo 1v1 · Boss: đỡ đòn tử thần 1 lần',
      lv: ['Hồi sinh 1 lần/ván: dọn vật cản & lấp hố 450px + 1,5s bất tử', '2,0 giây bất tử', '2,5 giây bất tử', '100% hồi toàn bộ Giáp khi hồi sinh (tối đa 2)'] },   // V28.4
    // V28.3: Pet Huyền Thoại thứ 2 — Đồng Hồ
    { id: 'dongho', name: 'Đồng Hồ', rar: 'legend', note: '🔒 Khóa ở Racing & Solo 1v1 · Vật cản & tốc độ rơi còn 0,65× · Boss (Lv4): đỡ đòn tử thần 1 lần',
      lv: ['Mỗi 20s làm chậm thời gian trong 7 giây', 'Thời gian hồi rút còn 15 giây', 'Thời gian duy trì tăng lên 10 giây',
        'Mở khóa Quay Ngược Thời Gian (1 lần/ván): đẩy lùi vật cản, lấp hố 300px & bất tử 1,2s'] },
    // V28.4: Pet Huyền Thoại thứ 3 — Bùa May Mắn
    { id: 'buamayman', name: 'Bùa May Mắn', rar: 'legend', note: '🔒 Khóa ở Racing & Solo 1v1 · Hóa giải bẫy map & tăng mạnh vận may cả trận',
      lv: ['Tăng tỷ lệ Sò Nui 7 Màu lên 2,5% · +8% tỷ lệ nổ hũ nội tại cả trận',
        'Sò Nui 7 Màu 3,2% · +10% nổ hũ · 50% hóa giải Biển ? / Biển Mid & Chim ưng bổ nhào',
        'Sò Nui 7 Màu 4,0% · +12,5% nổ hũ · 75% hóa giải bẫy & vô hiệu hóa Night Bus, Cầu khỉ mục',
        'Sò Nui 7 Màu 5,0% · +15% nổ hũ · 100% hóa giải bẫy & xóa Tường giàn giáo đôi, Nhà vệ sinh (+25 Coin/bẫy)'] }
  ];
  const PET_BY_ID = {};
  PETS.forEach((p) => { PET_BY_ID[p.id] = p; });
  const BY_RARITY = (r) => PETS.filter((p) => p.rar === r);

  // Chỉ số theo cấp (lv 1..4)
  const FX = {
    bia333canh: (lv) => ({ every: lv >= 2 ? 15 : 20, coin: lv >= 3 ? 125 : 75, dbl: lv >= 4 ? 0.25 : 0 }),
    sonui: (lv) => ({ cd: [1.5, 2, 2.5, 3.5][lv - 1] }),
    binhdien: (lv) => ({ every: [25, 22, 19, 16][lv - 1], pin: lv >= 4 ? 22 : 12, rage: lv >= 4 ? 25 : 15, cut: lv >= 4 ? 3 : 1.5, clear: lv >= 4 ? 0.25 : 0 }),
    cotrang: (lv) => ({ cd: [3, 5, 7.5, 10][lv - 1] }),
    chimung: (lv) => ({ dur: [3, 5, 7.5, 10][lv - 1] }),
    nonbaohiem: (lv) => ({ shield: 1, cd: lv >= 2 ? 7 : 0, dur: lv >= 3 ? 8 : 0, heal: lv >= 4 ? { every: 8000, p: 1 } : null }),   // every = mét · V28.4: 5.000m/40% → 8.000m/100%
    daymayden: (lv) => ({ every: [12, 10, 8.5, 8.5][lv - 1], n: lv >= 3 ? 2 : 1, fillPit: lv >= 4 }),
    bia333baymau: (lv) => ({ grace: [1.5, 2, 2.5, 2.5][lv - 1], heal: lv >= 4 ? 2 : 0 }),   // V28.4: heal = số lần healShield(1) tối đa khi hồi sinh (100%)
    // V28.3: không đặt key 'cd' / 'dur' cho Đồng Hồ (onRunStart sẽ hiểu nhầm là % hồi chiêu / duy trì)
    dongho: (lv) => ({ every: lv >= 2 ? 15 : 20, hold: lv >= 3 ? 10 : 7, rewind: lv >= 4, grace: 1.2, range: 300 }),   // every = hồi (giây) · hold = duy trì làm chậm (giây)
    // V28.4: không đặt key 'cd' / 'dur' (onRunStart sẽ hiểu nhầm) · luck = cộng tỷ lệ nổ hũ · rainbow = tỷ lệ Sò Nui 7 Màu · ward = xác suất hóa giải bẫy
    buamayman: (lv) => ({ luck: [0.08, 0.10, 0.125, 0.15][lv - 1], rainbow: [0.025, 0.032, 0.04, 0.05][lv - 1], ward: [0, 0.5, 0.75, 1.0][lv - 1], clearHard: lv >= 4 }),
    lonsting: (lv) => ({ cd: 5, luck: [0.06, 0.08, 0.1, 0.12][lv - 1] })                                              // luck = cộng thêm tỷ lệ nổ hũ nội tại
  };

  // ------------------------------------------------------------------
  // 2) Lưu trữ
  // ------------------------------------------------------------------
  function defaultSave() {
    const pets = {};
    PETS.forEach((p) => { pets[p.id] = { lv: 0, shards: 0, sta: STAM_MAX, staT: 0, staDay: '' }; });
    return { v: 1, pets, equipped: null, pity: 0, hardPity: 0, pulls: 0 };
  }
  function loadSave() {
    const s = defaultSave();
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (raw && raw.pets) {
        PETS.forEach((p) => {
          const r = raw.pets[p.id];
          if (r) {
            const q = s.pets[p.id];
            q.lv = clamp(r.lv | 0, 0, 4); q.shards = Math.max(0, r.shards | 0);
            q.sta = r.sta == null ? STAM_MAX : clamp(r.sta | 0, 0, STAM_MAX);   // save cũ chưa có thể lực → đầy
            q.staT = Math.max(0, +r.staT || 0); q.staDay = typeof r.staDay === 'string' ? r.staDay : '';
          }
        });
        s.pity = clamp(raw.pity | 0, 0, PITY_EVERY - 1);
        s.hardPity = clamp(raw.hardPity | 0, 0, HARD_PITY - 1);
        s.pulls = Math.max(0, raw.pulls | 0);
        if (raw.equipped && PET_BY_ID[raw.equipped] && s.pets[raw.equipped].lv > 0) s.equipped = raw.equipped;
      }
    } catch (_) { /* localStorage có thể bị tắt */ }
    return s;
  }
  let save = loadSave();
  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(save)); } catch (_) { /* bỏ qua */ }
    refreshDot();
    syncLobbyPet();
  }
  const levelOf = (id) => (save.pets[id] ? save.pets[id].lv : 0);

  // ---- Thể lực
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  // Áp dụng hồi tự nhiên + reset sang ngày mới; trả về số thể lực hiện tại (0..3). Chỉ ghi vào bộ nhớ, persist() do nơi gọi quyết định.
  function staminaOf(id) {
    const st = save.pets[id]; if (!st) return 0;
    const now = Date.now(), day = todayKey();
    if (st.staDay !== day) { st.staDay = day; st.sta = STAM_MAX; st.staT = 0; return st.sta; }   // ngày mới → hồi đầy
    if (st.sta >= STAM_MAX) { st.sta = STAM_MAX; st.staT = 0; return st.sta; }
    if (!st.staT || st.staT > now) st.staT = now;   // đồng hồ lỗi / chưa có mốc → bắt đầu đếm từ bây giờ
    const gain = Math.floor((now - st.staT) / STAM_REGEN_MS);
    if (gain > 0) {
      st.sta = Math.min(STAM_MAX, st.sta + gain);
      st.staT = st.sta >= STAM_MAX ? 0 : st.staT + gain * STAM_REGEN_MS;
    }
    return st.sta;
  }
  function staminaWaitMs(id) {   // còn bao lâu nữa hồi +1 (0 nếu đã đầy)
    const st = save.pets[id]; if (!st || staminaOf(id) >= STAM_MAX) return 0;
    return Math.max(0, STAM_REGEN_MS - (Date.now() - st.staT));
  }
  const fmtWait = (ms) => { const sec = Math.ceil(ms / 1000); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  function useStamina(id) {   // trừ 1 thể lực; false nếu hết
    if (staminaOf(id) < 1) return false;
    const st = save.pets[id];
    if (st.sta >= STAM_MAX) st.staT = Date.now();   // bắt đầu đếm hồi từ lúc rời mức đầy
    st.sta -= 1;
    persist();
    return true;
  }
  function refillStamina(id) {
    const st = save.pets[id], g = GB();
    if (!st || st.lv < 1 || staminaOf(id) >= STAM_MAX) return { ok: false, why: 'full' };
    const cost = STAM_COST[PET_BY_ID[id].rar];
    if (!g || !g.spendCrystals(cost)) return { ok: false, why: 'crystal', cost };
    st.sta = STAM_MAX; st.staT = 0; st.staDay = todayKey();
    persist();
    return { ok: true, cost };
  }

  // ------------------------------------------------------------------
  // 3) Gacha
  // ------------------------------------------------------------------
  // Trả về { id, rar, kind: 'shards'|'unlock'|'crystal', shards, crystals, pity }
  function grant(id, amount) {
    const p = PET_BY_ID[id], st = save.pets[id], R = RARITY[p.rar];
    const res = { id, rar: p.rar, kind: 'shards', shards: 0, crystals: 0, pity: false };
    if (st.lv >= 4) { res.kind = 'crystal'; res.crystals = amount * R.per; }   // đã Max Lv4 → quy đổi 💎
    else { st.shards += amount; res.shards = amount; }
    return res;
  }
  function rollLegend() {
    const lgPool = BY_RARITY('legend');
    const id = lgPool[ri(0, lgPool.length - 1)].id, st = save.pets[id];   // V28.4: chia đều 33,3% giữa 3 Pet Huyền Thoại (Bia 333 Bảy Màu · Đồng Hồ · Bùa May Mắn)
    if (st.lv === 0) {   // trúng là mở ngay
      st.lv = 1;
      if (!save.equipped) save.equipped = id;
      return { id, rar: 'legend', kind: 'unlock', shards: 0, crystals: 0, pity: false };
    }
    return grant(id, 60);   // đã sở hữu: +60 mảnh (Lv4 → +60 💎)
  }
  function rollOnce() {
    save.pulls++;
    save.pity++;
    save.hardPity++;
    if (save.hardPity >= HARD_PITY) {   // Bảo hiểm cứng: lượt thứ 100 chắc chắn Pet Huyền Thoại
      save.hardPity = 0;
      if (save.pity >= PITY_EVERY) save.pity = 0;
      const lg = rollLegend();
      lg.pity = true;
      return lg;
    }
    let pity = false;
    if (save.pity >= PITY_EVERY) { save.pity = 0; pity = true; }
    let res;
    if (pity) {   // V28.3: Bảo hiểm — 70% gói Rare (10–14) · 29% gói Epic (12–16) · 1% Huyền Thoại
      const q = Math.random() * 100;
      if (q < 1) res = rollLegend();
      else if (q < 30) {
        const pool = BY_RARITY('epic');
        res = grant(pool[ri(0, pool.length - 1)].id, ri(RARITY.epic.pack[0], RARITY.epic.pack[1]));
      } else {
        const pool = BY_RARITY('rare');
        res = grant(pool[ri(0, pool.length - 1)].id, ri(RARITY.rare.pack[0], RARITY.rare.pack[1]));
      }
      res.pity = true;
      if (res.rar === 'legend') save.hardPity = 0;   // trúng Huyền Thoại sớm từ Bảo hiểm 15 lượt → reset đếm cứng
      return res;
    }
    const r = Math.random() * 100;
    if (r < 0.5) { save.hardPity = 0; return rollLegend(); }   //  0,5% Huyền Thoại → reset đếm cứng
    const rar = r < 18 ? 'epic' : (r < 50 ? 'rare' : 'common');   // V28.4: 17,5% Epic · 32% Rare · 50% Common
    const pool = BY_RARITY(rar);
    return grant(pool[ri(0, pool.length - 1)].id, ri(RARITY[rar].drop[0], RARITY[rar].drop[1]));
  }
  function pull(times) {
    const out = [];
    let crystals = 0;
    for (let i = 0; i < times; i++) { const r = rollOnce(); crystals += r.crystals; out.push(r); }
    persist();
    if (crystals > 0 && GB()) GB().addReward(crystals, 0);
    return out;
  }

  // ------------------------------------------------------------------
  // 4) Mở khóa / nâng cấp / trang bị
  // ------------------------------------------------------------------
  function nextCost(id) {
    const p = PET_BY_ID[id], st = save.pets[id], R = RARITY[p.rar];
    if (st.lv === 0) return p.rar === 'legend' ? null : R.unlock;
    if (st.lv >= 4) return null;
    return R.up[st.lv - 1];
  }
  function canAct(id) { const c = nextCost(id); return c != null && save.pets[id].shards >= c; }
  function act(id, kind) {
    const st = save.pets[id], c = nextCost(id);
    if (kind === 'equip') {
      if (st.lv < 1) return false;
      save.equipped = save.equipped === id ? null : id;
      persist();
      return true;
    }
    if (c == null || st.shards < c) return false;
    st.shards -= c;
    st.lv = st.lv === 0 ? 1 : st.lv + 1;
    if (!save.equipped) save.equipped = id;
    persist();
    return true;
  }

  // ------------------------------------------------------------------
  // 5) VẼ PET (Canvas 2D, hệ toạ độ -50..50, tâm = (0,0))
  // ------------------------------------------------------------------
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function fillStroke(c, fill, lw) { c.fillStyle = fill; c.fill(); c.strokeStyle = OUT; c.lineWidth = lw || 2.6; c.lineJoin = 'round'; c.stroke(); }
  const blinkAt = (t, off) => ((t + (off || 0)) % 3.3) < 0.12;
  function eye(c, x, y, r, look, blink) {
    c.beginPath(); c.ellipse(x, y, r, blink ? r * 0.18 : r * 1.12, 0, 0, TAU);
    c.fillStyle = '#fff'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.8; c.stroke();
    if (!blink) { c.fillStyle = OUT; c.beginPath(); c.arc(x + (look || 0) * r * 0.3, y + r * 0.12, r * 0.52, 0, TAU); c.fill(); }
  }
  function smile(c, x, y, w, open) {
    c.strokeStyle = OUT; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, w, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    if (open) { c.fillStyle = '#e8506a'; c.beginPath(); c.arc(x, y + w * 0.55, w * 0.45, 0, Math.PI); c.fill(); }
  }
  function sparkle(c, x, y, s, col, a) {
    c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = col; c.translate(x, y);
    c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0); c.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
    c.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0); c.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s); c.fill(); c.restore();
  }
  function bolt(c, x, y, s, fill) {
    c.beginPath();
    c.moveTo(x + 3 * s, y - 10 * s); c.lineTo(x - 7 * s, y + 3 * s); c.lineTo(x - 1 * s, y + 3 * s);
    c.lineTo(x - 5 * s, y + 14 * s); c.lineTo(x + 7 * s, y - 2 * s); c.lineTo(x + 1 * s, y - 2 * s); c.closePath();
    fillStroke(c, fill || '#ffd93b', 2);
  }

  function drawCan(c, t, rb) {
    c.translate(0, Math.sin(t * 3) * 1.6);
    if (rb) {   // hào quang + vầng sáng Huyền Thoại
      const g = c.createRadialGradient(0, -2, 6, 0, -2, 46);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,200,80,0)');
      c.fillStyle = g; c.globalAlpha = 0.55 + Math.sin(t * 4) * 0.2; c.beginPath(); c.arc(0, -2, 46, 0, TAU); c.fill(); c.globalAlpha = 1;
    }
    const f = Math.sin(t * 9);
    [-1, 1].forEach((s) => {   // cánh vỗ
      c.save(); c.translate(s * 15, -6); c.rotate(s * f * 0.3);
      for (let i = 2; i >= 0; i--) {
        c.beginPath(); c.ellipse(s * (12 + i * 6), -1 - i * 7, 17 - i * 2, 6.5, -s * (0.2 + i * 0.25), 0, TAU);
        fillStroke(c, rb ? 'hsl(' + ((i * 60 + (s > 0 ? 25 : 0) + t * 70) % 360) + ',92%,62%)' : (i % 2 ? '#e9eef5' : '#fff'), 2.2);
      }
      c.restore();
    });
    // thân lon
    rr(c, -17, -30, 34, 56, 8);
    const bg = c.createLinearGradient(-17, 0, 17, 0);
    bg.addColorStop(0, '#e9a817'); bg.addColorStop(0.45, '#ffd54a'); bg.addColorStop(1, '#d9910e');
    fillStroke(c, bg, 2.8);
    c.save(); rr(c, -17, -30, 34, 56, 8); c.clip();   // nhãn 333
    if (rb) {
      const cols = ['#ff3b3b', '#ff9a1f', '#ffe135', '#3ddc6e', '#33b5ff', '#5b6bff', '#c35bff'];
      cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(-17, -12 + i * (26 / 7), 34, 26 / 7 + 0.6); });
    } else { c.fillStyle = '#d62f2f'; c.fillRect(-17, -12, 34, 26); c.fillStyle = '#fff'; c.fillRect(-17, -12, 34, 2.5); c.fillRect(-17, 11.5, 34, 2.5); }
    c.restore();
    rr(c, -17, -30, 34, 56, 8); c.strokeStyle = OUT; c.lineWidth = 2.8; c.stroke();
    c.font = '900 17px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 3.2; c.strokeStyle = OUT; c.strokeText('333', 0, 1); c.fillStyle = '#fff'; c.fillText('333', 0, 1);
    c.beginPath(); c.ellipse(0, -30, 17, 5, 0, 0, TAU); fillStroke(c, '#d7dde6', 2.4);   // nắp
    c.beginPath(); c.ellipse(0, -30.5, 6, 2.2, 0, 0, TAU); fillStroke(c, '#aeb7c4', 1.6);
    eye(c, -6, -20, 3.4, 1, blinkAt(t, 0.3)); eye(c, 6, -20, 3.4, 1, blinkAt(t, 0.3));   // mặt
    smile(c, 0, -15, 3, false);
    if (rb) {
      c.strokeStyle = '#ffd24a'; c.lineWidth = 3.2; c.beginPath(); c.ellipse(0, -41 + Math.sin(t * 3) * 1, 13, 4, 0, 0, TAU); c.stroke();
      for (let i = 0; i < 4; i++) sparkle(c, Math.cos(t * 1.6 + i * 1.6) * 34, Math.sin(t * 2.1 + i * 1.6) * 28 - 4, 3.6 + (i % 2) * 1.4, i % 2 ? '#fff6b0' : '#c9f0ff', 0.55 + 0.45 * Math.sin(t * 5 + i));
    }
  }
  function drawSonui(c, t) {
    c.translate(0, Math.sin(t * 2.6) * 1.8);
    const open = (Math.sin(t * 2.2) + 1) * 0.5;
    c.save(); c.translate(0, 22);
    for (let k = -3; k <= 3; k++) {   // 7 múi sò
      c.save(); c.rotate(k * 0.34 - k * open * 0.06);
      c.beginPath(); c.ellipse(0, -22, 9.5, 25, 0, 0, TAU);
      const g = c.createLinearGradient(0, -48, 0, 0);
      g.addColorStop(0, k % 2 ? '#ffd0e4' : '#ffb3d1'); g.addColorStop(1, '#ff7fae');
      fillStroke(c, g, 2.4); c.restore();
    }
    c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, TAU); fillStroke(c, '#ffe9d6', 2.4);   // bản lề
    c.restore();
    eye(c, -8, 3, 4, 0.8, blinkAt(t, 1.1)); eye(c, 8, 3, 4, 0.8, blinkAt(t, 1.1));
    smile(c, 0, 8, 4, open > 0.7);
    c.fillStyle = 'rgba(255,90,140,.45)'; c.beginPath(); c.arc(-14, 9, 3.2, 0, TAU); c.arc(14, 9, 3.2, 0, TAU); c.fill();
    const py = -38 + Math.sin(t * 3) * 2;   // ngọc trai
    c.beginPath(); c.arc(0, py, 5, 0, TAU); fillStroke(c, '#fff', 2); c.fillStyle = 'rgba(180,220,255,.7)'; c.beginPath(); c.arc(-1.6, py - 1.6, 1.6, 0, TAU); c.fill();
    sparkle(c, 22, -30, 3.4, '#fff', 0.5 + 0.5 * Math.sin(t * 4));
  }
  function drawBinhDien(c, t) {
    c.translate(0, Math.sin(t * 3.2) * 1.5);
    c.fillStyle = OUT; rr(c, -17, 20, 11, 9, 3); c.fill(); rr(c, 6, 20, 11, 9, 3); c.fill();   // chân
    rr(c, -24, -18, 48, 40, 7);
    const g = c.createLinearGradient(0, -18, 0, 22); g.addColorStop(0, '#3a86d6'); g.addColorStop(1, '#1f4f95');
    fillStroke(c, g, 2.8);
    rr(c, -24, -26, 48, 12, 4); fillStroke(c, '#27427a', 2.6);   // nắp trên
    c.fillStyle = '#e34b4b'; rr(c, -17, -32, 9, 7, 2); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();   // cực +
    c.fillStyle = '#2a2a38'; rr(c, 8, -32, 9, 7, 2); c.fill(); c.stroke();                                              // cực −
    c.fillStyle = '#fff'; c.font = '900 8px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('+', -12.5, -28.5); c.fillText('−', 12.5, -28.5);
    c.beginPath(); c.moveTo(-20, -8); c.lineTo(20, -8); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.stroke();
    eye(c, -8, -9, 4, 0.6, blinkAt(t, 0.7)); eye(c, 8, -9, 4, 0.6, blinkAt(t, 0.7));
    bolt(c, 0, 9, 0.95, '#ffe34d');
    c.save(); c.strokeStyle = '#fff6a8'; c.lineWidth = 2; c.lineCap = 'round';   // tia điện nhấp nháy
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + i * 2.1, on = Math.sin(a * 2.4) > -0.2;
      if (!on) continue;
      const x = (i - 1) * 24 + Math.sin(a) * 3, y = -38 + (i % 2) * 6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 4); c.lineTo(x - 1, y - 6); c.lineTo(x + 3, y - 10); c.stroke();
    }
    c.restore();
  }
  function drawCoTrang(c, t) {
    c.translate(0, Math.sin(t * 3) * 2);
    c.strokeStyle = '#f2a33a'; c.lineWidth = 2.4; c.lineCap = 'round';   // chân buông
    c.beginPath(); c.moveTo(-6, 18); c.lineTo(-16 + Math.sin(t * 5) * 2, 34); c.moveTo(0, 19); c.lineTo(-9 + Math.sin(t * 5 + 1) * 2, 36); c.stroke();
    c.beginPath(); c.ellipse(-12, 12, 13, 5, 0.25, 0, TAU); fillStroke(c, '#f4f7fb', 2.2);   // đuôi
    c.lineCap = 'round';   // cổ chữ S
    const neck = () => { c.beginPath(); c.moveTo(10, 6); c.bezierCurveTo(26, 6, 6, -14, 22, -24); };
    neck(); c.strokeStyle = OUT; c.lineWidth = 10.5; c.stroke();
    neck(); c.strokeStyle = '#fff'; c.lineWidth = 6.5; c.stroke();
    c.beginPath(); c.ellipse(-2, 10, 21, 12.5, -0.12, 0, TAU); fillStroke(c, '#fff', 2.6);   // thân
    c.beginPath(); c.arc(24, -27, 7.5, 0, TAU); fillStroke(c, '#fff', 2.6);                   // đầu
    c.beginPath(); c.moveTo(30, -29); c.lineTo(49, -25); c.lineTo(30, -23); c.closePath(); fillStroke(c, '#ff9a2e', 2);   // mỏ
    c.fillStyle = OUT; c.beginPath(); c.arc(25, -29, 1.9, 0, TAU); c.fill();
    c.strokeStyle = '#e9eef5'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(18, -31); c.quadraticCurveTo(10, -34, 5, -28); c.stroke();   // chỏm lông
    c.save(); c.translate(0, 3); c.rotate(-0.45 + Math.sin(t * 7) * 0.6);   // cánh vỗ
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-20, -22, -42, -8); c.quadraticCurveTo(-24, -2, -4, 8); c.closePath();
    fillStroke(c, '#f4f7fb', 2.6);
    c.strokeStyle = '#cfd8e3'; c.lineWidth = 1.4;
    for (let i = 1; i <= 3; i++) { c.beginPath(); c.moveTo(-6 * i, 0 - i); c.lineTo(-9 - i * 9, -6 - i * 1.2); c.stroke(); }
    c.restore();
  }
  function drawChimUng(c, t) {
    c.translate(0, Math.sin(t * 2.8) * 2);
    c.save(); c.translate(-18, 8); c.rotate(0.2 + Math.sin(t * 4) * 0.05);   // đuôi xòe
    for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.2); c.beginPath(); c.ellipse(-12, 0, 13, 4.2, 0, 0, TAU); fillStroke(c, i % 2 ? '#7a4a24' : '#8c5a2c', 2); c.restore(); }
    c.restore();
    c.strokeStyle = '#ffc638'; c.lineWidth = 3; c.lineCap = 'round';   // chân vuốt
    c.beginPath(); c.moveTo(-4, 20); c.lineTo(-6, 31); c.moveTo(6, 20); c.lineTo(4, 31); c.stroke();
    c.beginPath(); c.ellipse(0, 8, 22, 15, -0.15, 0, TAU); fillStroke(c, '#7a4a24', 2.8);   // thân
    c.beginPath(); c.ellipse(4, 14, 11, 7, -0.15, 0, TAU); fillStroke(c, '#d9b48a', 2);       // bụng
    c.save(); c.translate(-2, 0); c.rotate(-0.55 + Math.sin(t * 6) * 0.65);                    // cánh lớn
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-18, -34, -46, -26); c.quadraticCurveTo(-36, -12, -30, -4); c.quadraticCurveTo(-18, 0, -6, 10); c.closePath();
    fillStroke(c, '#a8672f', 2.8);
    c.strokeStyle = '#5a3417'; c.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-12 - i * 8, -6 - i * 6); c.lineTo(-28 - i * 5, -20 - i * 1.4); c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(20, -12, 11, 0, TAU); fillStroke(c, '#fff', 2.8);                      // đầu trắng
    c.beginPath(); c.moveTo(28, -15); c.quadraticCurveTo(42, -14, 40, -2); c.quadraticCurveTo(34, -8, 27, -7); c.closePath(); fillStroke(c, '#ffc92e', 2.2);   // mỏ quặp
    c.fillStyle = '#ffe56a'; c.beginPath(); c.arc(22, -14, 3.4, 0, TAU); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = OUT; c.beginPath(); c.arc(23, -14, 1.7, 0, TAU); c.fill();
    c.strokeStyle = OUT; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(15, -22); c.lineTo(27, -17); c.stroke();   // chân mày dữ
  }
  function drawNon(c, t) {
    c.translate(0, Math.sin(t * 2.8) * 1.8);
    c.beginPath(); c.arc(0, 8, 31, Math.PI, 0); c.lineTo(31, 14); c.lineTo(-31, 14); c.closePath();   // mũ
    const g = c.createLinearGradient(0, -24, 0, 14); g.addColorStop(0, '#ffa23a'); g.addColorStop(1, '#f06a0d');
    fillStroke(c, g, 3);
    c.save(); c.beginPath(); c.arc(0, 8, 31, Math.PI, 0); c.lineTo(31, 14); c.lineTo(-31, 14); c.closePath(); c.clip();
    c.fillStyle = '#fff'; c.fillRect(-4, -26, 8, 30);   // sọc trắng
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, 8, 24, Math.PI * 1.12, Math.PI * 1.38); c.stroke();   // bóng
    rr(c, -29, 6, 58, 21, 9); fillStroke(c, '#1f2a44', 2.8);   // kính che mặt
    c.strokeStyle = 'rgba(160,210,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, 10); c.lineTo(-10, 10); c.stroke();
    eye(c, -9, 17, 4.3, 0.7, blinkAt(t, 0.5)); eye(c, 9, 17, 4.3, 0.7, blinkAt(t, 0.5));
    rr(c, -27, 25, 54, 10, 5); fillStroke(c, '#d9560b', 2.6);   // cằm
    c.fillStyle = '#fff'; c.fillRect(-9, 28, 18, 3);
    sparkle(c, 24, -22, 3.2, '#fff6b0', 0.5 + 0.5 * Math.sin(t * 4.5));
  }
  function drawMay(c, t) {
    c.translate(0, Math.sin(t * 2.4) * 2 - 6);
    const circ = [[-21, 6, 15], [-5, -7, 19], [15, -3, 16], [26, 8, 12], [-8, 11, 15], [10, 11, 14]];
    c.fillStyle = OUT; circ.forEach((k) => { c.beginPath(); c.arc(k[0], k[1], k[2] + 2.8, 0, TAU); c.fill(); });
    const g = c.createLinearGradient(0, -26, 0, 26); g.addColorStop(0, '#5d6380'); g.addColorStop(1, '#2e3144');
    c.fillStyle = g; circ.forEach((k) => { c.beginPath(); c.arc(k[0], k[1], k[2], 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-4, -14, 11, 4, -0.2, 0, TAU); c.fill();
    eye(c, -9, 3, 4.6, 0.6, blinkAt(t, 0.9)); eye(c, 9, 3, 4.6, 0.6, blinkAt(t, 0.9));
    c.strokeStyle = OUT; c.lineWidth = 3; c.lineCap = 'round';   // chân mày giận
    c.beginPath(); c.moveTo(-15, -4); c.lineTo(-4, 0); c.moveTo(15, -4); c.lineTo(4, 0); c.stroke();
    c.beginPath(); c.arc(0, 15, 4.2, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    const flash = Math.sin(t * 4) > 0.2;   // sét + mưa
    if (flash) { c.save(); c.translate(0, 32); bolt(c, 0, 0, 1.15, '#ffe34d'); c.restore(); }
    c.fillStyle = '#6fc3ff';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 1.3 + i * 0.37) % 1, x = -20 + i * 20 + (i % 2) * 4, y = 22 + ph * 22;
      c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(x, y - 5); c.quadraticCurveTo(x + 3.4, y, x, y + 3); c.quadraticCurveTo(x - 3.4, y, x, y - 5); c.fill();
    }
    c.globalAlpha = 1;
  }
  // V28.3: Đồng Hồ — đồng hồ báo thức chibi vàng, kim chạy NGƯỢC
  function drawDongHo(c, t) {
    c.translate(0, Math.sin(t * 3) * 1.6);
    const hg = c.createRadialGradient(0, -2, 6, 0, -2, 46);   // hào quang Huyền Thoại
    hg.addColorStop(0, 'rgba(200,245,255,.55)'); hg.addColorStop(1, 'rgba(120,200,255,0)');
    c.fillStyle = hg; c.globalAlpha = 0.55 + Math.sin(t * 4) * 0.2; c.beginPath(); c.arc(0, -2, 46, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.fillStyle = OUT; rr(c, -17, 27, 11, 9, 3); c.fill(); rr(c, 6, 27, 11, 9, 3); c.fill();   // chân
    const ring = Math.sin(t * 1.3) > 0.55 ? Math.sin(t * 40) * 0.1 : 0;   // chuông rung nhẹ định kỳ
    [-1, 1].forEach((s) => {   // 2 chuông báo thức
      c.save(); c.translate(s * 19, -23); c.rotate(s * 0.6 + ring * s);
      c.beginPath(); c.arc(0, -4, 10, Math.PI, 0); c.closePath(); fillStroke(c, '#ffc83d', 2.4);
      c.beginPath(); c.arc(0, -15, 2.6, 0, TAU); fillStroke(c, '#d9910e', 1.8);
      c.restore();
    });
    c.beginPath(); c.arc(0, 0, 30, 0, TAU);   // viền đồng hồ
    const bg = c.createLinearGradient(-28, -28, 28, 28); bg.addColorStop(0, '#ffe98a'); bg.addColorStop(0.5, '#ffc83d'); bg.addColorStop(1, '#d9910e');
    fillStroke(c, bg, 3);
    c.beginPath(); c.arc(0, 0, 23.5, 0, TAU); fillStroke(c, '#fffbe8', 2.2);   // mặt
    c.strokeStyle = OUT; c.lineWidth = 1.8; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {   // vạch giờ
      const a = i * TAU / 12, len = i % 3 === 0 ? 4.2 : 2.4;
      c.beginPath(); c.moveTo(Math.cos(a) * 20.5, Math.sin(a) * 20.5); c.lineTo(Math.cos(a) * (20.5 - len), Math.sin(a) * (20.5 - len)); c.stroke();
    }
    c.strokeStyle = 'rgba(28,26,43,.55)'; c.lineWidth = 2.6;   // kim quay ngược (vẽ trước mặt để không che mắt)
    const am = -t * 3 - Math.PI / 2, ah = -t * 0.5 - Math.PI / 2;
    c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(am) * 14, 2 + Math.sin(am) * 14); c.moveTo(0, 2); c.lineTo(Math.cos(ah) * 9, 2 + Math.sin(ah) * 9); c.stroke();
    c.fillStyle = OUT; c.beginPath(); c.arc(0, 2, 2.4, 0, TAU); c.fill();
    eye(c, -8, -8, 3.5, 1, blinkAt(t, 0.6)); eye(c, 8, -8, 3.5, 1, blinkAt(t, 0.6));   // mặt chibi
    smile(c, 0, 9, 4.2, false);
    c.fillStyle = 'rgba(255,90,140,.45)'; c.beginPath(); c.arc(-15, 5, 3, 0, TAU); c.arc(15, 5, 3, 0, TAU); c.fill();
    for (let i = 0; i < 4; i++) sparkle(c, Math.cos(-t * 1.6 + i * 1.6) * 38, Math.sin(-t * 2.1 + i * 1.6) * 30 - 4, 3.4 + (i % 2) * 1.4, i % 2 ? '#fff6b0' : '#c9f0ff', 0.55 + 0.45 * Math.sin(t * 5 + i));
  }
  // V28.3: Lon Sting — lon đỏ dâu + tia sét vàng
  function drawSting(c, t) {
    c.translate(0, Math.sin(t * 3.2) * 1.6);
    c.save(); c.strokeStyle = '#fff6a8'; c.lineWidth = 2; c.lineCap = 'round';   // tia điện nhấp nháy hai bên
    for (let i = 0; i < 4; i++) {
      const a = t * 3 + i * 1.7, on = Math.sin(a * 2.2) > -0.1;
      if (!on) continue;
      const sd = i % 2 ? 1 : -1, x = sd * (27 + (i >> 1) * 6) + Math.sin(a) * 2, y = -6 - (i >> 1) * 16;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 4); c.lineTo(x - 1, y - 6); c.lineTo(x + 3, y - 10); c.stroke();
    }
    c.restore();
    rr(c, -16, -30, 32, 56, 9);   // thân lon
    const bg = c.createLinearGradient(-16, 0, 16, 0);
    bg.addColorStop(0, '#b80f2c'); bg.addColorStop(0.45, '#ff4d6d'); bg.addColorStop(1, '#9c0c24');
    fillStroke(c, bg, 2.8);
    c.save(); rr(c, -16, -30, 32, 56, 9); c.clip();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-12, -28, 4, 52);   // bóng kim loại
    c.fillStyle = '#7a0a1c'; c.fillRect(-16, 14, 32, 5); c.fillRect(-16, -9, 32, 3);   // sọc đỏ sẫm
    c.restore();
    rr(c, -16, -30, 32, 56, 9); c.strokeStyle = OUT; c.lineWidth = 2.8; c.stroke();
    bolt(c, 0, 5, 1.15, '#ffe135');   // tia sét vàng
    c.beginPath(); c.ellipse(0, -30, 16, 5, 0, 0, TAU); fillStroke(c, '#d7dde6', 2.4);   // nắp
    c.beginPath(); c.ellipse(0, -30.5, 5.5, 2.1, 0, 0, TAU); fillStroke(c, '#aeb7c4', 1.6);
    eye(c, -6, -19, 3.4, 1, blinkAt(t, 0.8)); eye(c, 6, -19, 3.4, 1, blinkAt(t, 0.8));   // mặt
    smile(c, 0, -14, 3, true);
    c.save(); c.translate(20, -35 + Math.sin(t * 3) * 1);   // trái dâu nhỏ
    c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-8, 5, 0, 9); c.quadraticCurveTo(8, 5, 6, -4); c.quadraticCurveTo(0, -7, -6, -4); c.closePath(); fillStroke(c, '#ff2e57', 2);
    c.fillStyle = '#ffe9a8'; [[-2.5, 0], [2.5, 1], [0, 4]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], 0.9, 0, TAU); c.fill(); });
    c.beginPath(); c.moveTo(-5, -5); c.lineTo(0, -10); c.lineTo(5, -5); c.lineTo(0, -4); c.closePath(); fillStroke(c, '#3ddc6e', 1.8);
    c.restore();
    sparkle(c, -22, -30, 3, '#fff6b0', 0.5 + 0.5 * Math.sin(t * 4.2));
  }
  // V28.4: Bùa May Mắn — túi bùa gấm đỏ viền chỉ vàng (Omamori / Túi Thần Tài) chibi + đồng xu vàng + tua rua + cỏ 4 lá
  function clover(c, x, y, r, col, a) {
    c.save(); c.globalAlpha = a; c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 1;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach((d) => { c.beginPath(); c.arc(x + d[0] * r * 0.55, y + d[1] * r * 0.55, r * 0.55, 0, TAU); c.fill(); c.stroke(); });
    c.beginPath(); c.moveTo(x, y + r * 0.4); c.lineTo(x + r * 0.35, y + r * 1.5); c.stroke();
    c.restore();
  }
  function drawBuaMayMan(c, t) {
    c.translate(0, Math.sin(t * 3) * 1.8);
    const hg = c.createRadialGradient(0, 0, 8, 0, 0, 48);   // hào quang vàng-lục
    hg.addColorStop(0, 'rgba(255,230,120,.6)'); hg.addColorStop(0.6, 'rgba(120,255,160,.25)'); hg.addColorStop(1, 'rgba(120,255,160,0)');
    c.fillStyle = hg; c.globalAlpha = 0.6 + Math.sin(t * 4) * 0.2; c.beginPath(); c.arc(0, 0, 48, 0, TAU); c.fill(); c.globalAlpha = 1;
    const sw = Math.sin(t * 3.2) * 4;   // tua rua đung đưa
    c.strokeStyle = '#ffc83d'; c.lineWidth = 2; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 1.6, 30); c.quadraticCurveTo(i * 2.4 + sw * 0.6, 38, i * 3 + sw, 47); c.stroke(); }
    c.beginPath(); c.arc(sw * 0.15, 31, 3.6, 0, TAU); fillStroke(c, '#ffc83d', 1.8);
    rr(c, -9, -33, 18, 12, 4); fillStroke(c, '#a80f2a', 2.4);   // cổ túi
    rr(c, -21, -24, 42, 54, 13);   // thân túi gấm đỏ
    const bg = c.createLinearGradient(-21, -24, 21, 30);
    bg.addColorStop(0, '#ff4a5e'); bg.addColorStop(0.5, '#d4152f'); bg.addColorStop(1, '#8e0b22');
    fillStroke(c, bg, 2.8);
    c.save(); rr(c, -21, -24, 42, 54, 13); c.clip();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-17, -22, 4, 48);   // bóng gấm
    c.strokeStyle = 'rgba(255,200,61,.35)'; c.lineWidth = 1;   // hoa văn gấm chìm
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-13 + i * 9, 20, 4, Math.PI, 0); c.stroke(); }
    c.restore();
    c.save(); c.strokeStyle = '#ffd34d'; c.lineWidth = 1.8; c.setLineDash([4, 3]);   // viền chỉ vàng
    rr(c, -17.5, -20.5, 35, 47, 10); c.stroke(); c.restore();
    c.strokeStyle = '#ffc83d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-11, -22); c.quadraticCurveTo(0, -17, 11, -22); c.stroke();   // dây rút vàng
    c.beginPath(); c.arc(0, -19, 2.8, 0, TAU); fillStroke(c, '#ffe27a', 1.6);   // nút thắt
    c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineCap = 'round';   // mắt cười tít ^ ^
    c.beginPath(); c.arc(-8, -10, 3.8, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(8, -10, 3.8, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(0, -5, 3.6, Math.PI * 0.12, Math.PI * 0.88); c.stroke();   // miệng cười
    c.fillStyle = 'rgba(255,150,170,.55)'; c.beginPath(); c.arc(-15, -4, 2.8, 0, TAU); c.arc(15, -4, 2.8, 0, TAU); c.fill();
    c.save(); c.translate(0, 13); c.rotate(Math.sin(t * 2) * 0.06);   // đồng xu vàng may mắn
    c.beginPath(); c.arc(0, 0, 9.5, 0, TAU); fillStroke(c, '#ffd34d', 2.2);
    c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.strokeStyle = '#d9910e'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#7a4a05'; c.fillRect(-2.6, -2.6, 5.2, 5.2);   // lỗ vuông
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-3.5, -4, 2.6, 1.2, -0.5, 0, TAU); c.fill();
    c.restore();
    for (let i = 0; i < 4; i++) {   // cỏ 4 lá & đốm sáng bay quanh
      const an = t * 1.2 + i * 1.57, rx = 38 + (i % 2) * 5, ry = 30;
      clover(c, Math.cos(an) * rx, Math.sin(an) * ry - 2, 5 + (i % 2) * 1.6, i % 2 ? '#7dff9b' : '#3ddc6e', 0.75 + 0.25 * Math.sin(t * 4 + i));
    }
    for (let i = 0; i < 3; i++) sparkle(c, Math.cos(-t * 1.7 + i * 2.1) * 36, Math.sin(-t * 2 + i * 2.1) * 32, 3 + (i % 2) * 1.2, '#fff6b0', 0.5 + 0.5 * Math.sin(t * 5 + i));
  }
  const DRAW = {
    bia333canh: (c, t) => drawCan(c, t, false),
    sonui: drawSonui, binhdien: drawBinhDien, cotrang: drawCoTrang, chimung: drawChimUng,
    nonbaohiem: drawNon, daymayden: drawMay,
    bia333baymau: (c, t) => drawCan(c, t, true),
    dongho: drawDongHo, lonsting: drawSting,   // V28.3
    buamayman: drawBuaMayMan   // V28.4
  };
  function drawPet(ctx, id, cx, cy, size, t, flip) {
    const fn = DRAW[id];
    if (!fn) return;
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(flip ? -s : s, s);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    fn(ctx, t || 0);
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // 6) HIỆU ỨNG TRONG TRẬN
  // ------------------------------------------------------------------
  let host = window.PetHost || {};   // game.js đăng ký sẵn window.PetHost
  let run = null;
  const NO_STRIKE = { scaffold: 1, trampoline: 1 };   // giàn giáo · bạt nhún: Đám Mây Đen bỏ qua
  const CLOUD_BACK_OK = { ericaMarchSoldier: 1, ericaMarchTank: 1, recessNpc: 1 };   // V28.4: vật thể sự kiện chạy từ sau lưng tới — vẫn bị đánh bình thường
  const CLOUD_DASH = 0.15;   // V28.4: thời gian mây lao lên trước đầu nhân vật trước khi giáng sét (giây)

  function modeNow() {
    const g = GB() || {};
    return { boss: !!g.bossMode, racing: !!g.racingMode, solo: window.gameRand !== Math.random };
  }
  function tone(f, d, type, v) { try { GB().playTone(f, d, type || 'triangle', v || 0.04); } catch (_) { /* âm thanh tuỳ chọn */ } }
  function burst(x, y, n, col) { try { GB().burst(x, y, n, false, col); } catch (_) { /* tuỳ chọn */ } }
  function popup(text, color, x, y) {
    if (!run) return;
    run.fx.push({ type: 'text', x, y, text, color, life: 1.1, max: 1.1 });
    if (run.fx.length > 14) run.fx.shift();
  }
  function petXY() { return run && run.px != null ? { x: run.px, y: run.py } : { x: GB().player.x, y: GB().player.y }; }

  function healShield(n) {
    if (host.healShield) return !!host.healShield(n);
    const g = GB(); if (!g) return false;
    const cap = host.maxShield ? host.maxShield() : (run ? run.shieldCap : 0);
    if (g.spareHits >= cap) return false;
    g.spareHits = Math.min(cap, g.spareHits + n);
    g.updateShield(false);
    return true;
  }
  function addCoins(n) {
    if (host.addCoins) return host.addCoins(n);
    const g = GB(); if (g) g.addReward(0, n);
  }
  function knockObstacle(o) {
    if (host.knock) return host.knock(o);
    const g = GB();
    o.ignored = true; o.petStruck = true;
    g.knockedObstacles.push(Object.assign({}, o, { vx: rnd(260, 520), vy: rnd(-760, -470), spin: rnd(-12, 12), angle: 0, life: 1.4, knocked: true }));
    const i = g.obstacles.indexOf(o); if (i >= 0) g.obstacles.splice(i, 1);
  }
  const groundPlat = () => (host.groundPlatform ? host.groundPlatform() : null);

  // --- Bia 333 Cánh
  function tickCoin(dt) {
    const m = modeNow(); if (m.boss || m.racing) return;
    const f = FX.bia333canh(run.lv);
    run.tCoin += dt;
    if (run.tCoin < f.every) return;
    run.tCoin -= f.every;
    const dbl = f.dbl && Math.random() < f.dbl;
    const coin = f.coin * (dbl ? 2 : 1) * (GB() && GB().hasNativeCoinX2 ? 2 : 1);
    addCoins(coin);
    const p = petXY();
    popup('+' + coin + ' 🪙' + (dbl ? ' ×2!' : ''), dbl ? '#ff9ee8' : '#ffe27a', p.x, p.y - 14);
    burst(p.x, p.y, dbl ? 10 : 6, '#ffd34d');
    tone(dbl ? 988 : 784, 0.09, 'triangle', 0.035);
  }
  // --- Bình Điện
  function tickBattery(dt) {
    const f = FX.binhdien(run.lv);
    run.tBolt += dt;
    if (run.tBolt < f.every) return;
    run.tBolt -= f.every;
    const ch = GB().selectedCharacter, p = petXY();
    let label = '';
    if (ch === 'buibang') {
      const info = host.bbInfo ? host.bbInfo() : { overloaded: false };
      if (!info.overloaded) { if (host.bbAdd) host.bbAdd(f.pin); label = '+' + f.pin + ' ⚡ Điện'; }
      else if (f.clear && Math.random() < f.clear) { if (host.bbClearOverload) host.bbClearOverload(); label = 'XÓA QUÁ TẢI!'; }
    } else if (ch === 'phat') {
      if (f.clear && Math.random() < f.clear) { if (host.phatFill) host.phatFill(); else GB().phatAddRage(200); label = 'ĐẦY NỘ!'; }
      else { GB().phatAddRage(f.rage); }
    } else {
      if (host.cutCooldown) host.cutCooldown(f.cut);
      label = '-' + num(f.cut) + 's hồi chiêu';
    }
    if (label) popup(label, '#7de3ff', p.x, p.y - 14);
    burst(p.x, p.y, 8, '#7de3ff');
    tone(660, 0.08, 'square', 0.025);
  }
  // --- Đám Mây Đen
  // V28.4: chỉ nhắm mục tiêu có tâm nằm PHÍA TRƯỚC người chơi (đã vượt qua → bỏ qua), trừ vật thể sự kiện chạy từ sau lưng tới
  function pickTargets(n) {
    const g = GB(), pl = g.player, ch = g.selectedCharacter, plat = groundPlat();
    const list = g.obstacles.filter((o) => {
      if (!o || o.ignored || o.petStruck || NO_STRIKE[o.type] || (ch === 'messi' && o.type === 'bus') || o === plat || o.x >= g.width + 10) return false;
      if (o.type === 'cameo' || (o.type === 'slashWave' && o.wait > 0) || ((o.type === 'ambushThorn' || o.type === 'fallingLog') && o.stage === 0)) return false;   // chưa xuất hiện / NPC Trường Học
      if (CLOUD_BACK_OK[o.type]) return o.x + o.w > pl.x + pl.width * 0.5;   // sự kiện từ sau lưng: giữ điều kiện cũ
      return o.x + o.w * 0.5 > pl.x + pl.width * 0.8;
    });
    list.sort((a, b) => a.x - b.x);
    return list.slice(0, n);
  }
  function pickCloudPit(f) {
    if (!f.fillPit || !host.pits) return null;
    const g = GB(), pl = g.player;
    return (host.pits() || []).filter((p) => p && !p.filled && !p.absorbed && p.x + p.w * 0.5 > pl.x + pl.width * 0.8 && p.x < g.width + 20)
      .sort((a, b) => a.x - b.x)[0] || null;   // V28.4: bỏ qua hố nước đã vượt qua
  }
  // Giáng sét thật sự (chạy khi mây đã lao tới trước đầu nhân vật)
  function cloudStrike(f) {
    const g = GB(), pl = g.player, targets = pickTargets(f.n), pit = pickCloudPit(f);
    if (!targets.length && !pit) { run.tCloud = f.every - 0.5; return; }   // mục tiêu đã biến mất trong lúc mây bay → thử lại sau 0,5s
    run.tCloud = 0;
    targets.forEach((o) => {
      try { g.lightningStrikes.push({ x: o.x + o.w / 2, y: o.y + o.h * 0.45, life: 0.62, maxLife: 0.62 }); } catch (_) { /* tuỳ chọn */ }
      burst(o.x + o.w / 2, o.y + o.h / 2, 12, '#ffe66b');
      knockObstacle(o);
    });
    if (pit) {
      const px = pit.x + pit.w / 2, py = pit.y != null ? pit.y : pl.y + pl.height;
      try { g.lightningStrikes.push({ x: px, y: py, life: 0.62, maxLife: 0.62 }); } catch (_) { /* tuỳ chọn */ }
      if (host.fillPit) host.fillPit(pit); else pit.filled = true;
      burst(px, py, 14, '#7de3ff');
    }
    try { g.lightningFlash = Math.max(g.lightningFlash, 0.22); g.screenShake = Math.max(g.screenShake, 0.08); } catch (_) { /* tuỳ chọn */ }
    tone(rnd(140, 220), 0.18, 'sawtooth', 0.04);
    const p = petXY(); popup(pit ? '⚡ DỌN ĐƯỜNG!' : '⚡ SÉT!', '#ffe66b', p.x, p.y - 14);
  }
  const CLOUD_RANGE = 150;   // cự ly ra tay: tính từ mép phải người chơi tới mép trái mục tiêu (px)
  function tickCloud(dt) {
    const f = FX.daymayden(run.lv);
    if (run.cloudDash <= 0) {
      run.tCloud += dt;
      if (run.tCloud >= f.every) run.cloudReady = true;   // đã hồi xong → từ giờ xét mục tiêu mỗi frame
      if (!run.cloudReady) return;
    }
    // Đang bất tử / đang dùng kỹ năng → giữ chiêu (hủy cả cú lao đang dở), không xả sét lãng phí
    if (GB().skillActive || PetSystem.invulnerable()) { run.cloudDash = 0; run.cloudReady = true; run.tCloud = f.every; return; }
    if (run.cloudDash > 0) {   // V28.4: đang lao lên cao & tiến về phía trước đầu nhân vật (còn lại bao nhiêu giây)
      run.cloudDash -= dt;
      if (run.cloudDash <= 0) { run.cloudDash = 0; cloudStrike(f); }
      return;
    }
    const targets = pickTargets(f.n), pit = pickCloudPit(f);
    const total = targets.length + (pit ? 1 : 0);
    if (!total) { run.tCloud = f.every - 0.5; return; }   // chưa có mục tiêu
    const pl = GB().player;
    const gap = Math.min(...targets.concat(pit ? [pit] : []).map((o) => o.x - (pl.x + pl.width)));   // mục tiêu gần nhất
    // Lv3–4: chỉ có 1 mục tiêu và còn xa → chờ thêm mục tiêu thứ 2 (vào vùng nguy hiểm thì cứu nguy ngay)
    if (f.n >= 2 && total === 1 && gap > CLOUD_RANGE) { run.tCloud = f.every - 0.25; return; }
    if (gap > CLOUD_RANGE) { run.tCloud = f.every; return; }   // đủ mục tiêu nhưng chưa tới cự ly ra tay
    run.cloudReady = false;
    run.cloudDash = CLOUD_DASH;   // mây lao vọt lên trước, giáng sét khi tới nơi rồi mới lượn về
    tone(rnd(260, 340), 0.16, 'sine', 0.03);
  }
  // --- Nón Bảo Hiểm (Lv4): V28.4 — mỗi 8.000 mét 100% hồi +1 Giáp (đầy trần giáp đầu trận thì +150 điểm ở chế độ thường)
  function tickHelmet() {
    const f = FX.nonbaohiem(run.lv);
    if (!f.heal) return;
    const m = f.heal.every, sc = GB().score || 0;
    if (run.helmMark == null) run.helmMark = (Math.floor(sc / m) + 1) * m;
    if (sc + 1 < run.helmMark - m) run.helmMark = (Math.floor(sc / m) + 1) * m;   // Racing: về 0m → đồng bộ lại mốc
    if (sc < run.helmMark) return;
    run.helmMark += m;
    if (Math.random() < f.heal.p) {
      const p = petXY();
      if (healShield(1)) {
        popup('+1 GIÁP!', '#7dffb0', p.x, p.y - 14); burst(p.x, p.y, 10, '#7dffb0'); tone(520, 0.14, 'triangle', 0.04);
      } else if (!modeNow().boss) {
        const g = GB();
        if (g) {
          if (host.addScore) host.addScore(150);
          else if (typeof g.addScore === 'function') g.addScore(150);
          popup('+150 ĐIỂM!', '#ffe27a', p.x, p.y - 14);
          burst(p.x, p.y, 8, '#ffe27a'); tone(784, 0.12, 'triangle', 0.04);
        }
      }
    }
  }

  // --- V28.3 Đồng Hồ: làm chậm thời gian (game đọc PetSystem.slowing() → vật cản & tốc độ rơi ×0,65)
  function tickSlow(dt) {
    const m = modeNow();
    if (m.racing || m.solo) { run.slowT = 0; return; }   // khóa ở Racing & Solo 1v1
    const f = FX.dongho(run.lv);
    if (run.slowT > 0) { run.slowT = Math.max(0, run.slowT - dt); return; }   // đang làm chậm: chưa tính hồi
    run.tSlow += dt;                                                           // hết hiệu ứng mới bắt đầu đếm hồi
    if (run.tSlow < f.every) return;
    run.tSlow = 0; run.slowT = f.hold;
    const p = petXY(); popup('⏳ LÀM CHẬM!', '#9be7ff', p.x, p.y - 14);
    burst(p.x, p.y, 10, '#9be7ff');
    tone(440, 0.16, 'sine', 0.04); tone(330, 0.24, 'sine', 0.035);
  }
  // --- Bia 333 Bảy Màu: hồi sinh
  function reviveFx(x, y) {
    run.fx.push({ type: 'wave', x, y, t: 0, life: 0.6 });
    for (let i = 0; i < 3; i++) burst(x, y, 12, 'hsl(' + (i * 120 + 20) + ',100%,65%)');
    try { const g = GB(); g.screenShake = Math.max(g.screenShake, 0.2); g.lightningFlash = Math.max(g.lightningFlash, 0.3); } catch (_) { /* tuỳ chọn */ }
    tone(784, 0.12, 'triangle', 0.05); tone(1047, 0.2, 'triangle', 0.045); tone(523, 0.3, 'sine', 0.04);
  }
  // --- V28.3 Đồng Hồ: Quay Ngược Thời Gian (Lv4, 1 lần/ván) — tương tự tryRevive: đẩy lùi vật cản sang phải, lấp hố 300px, bất tử 1,2s
  function rewindFx(x, y) {
    run.fx.push({ type: 'wave', x, y, t: 0, life: 0.6, rad: 300, hue: 185 });
    for (let i = 0; i < 3; i++) burst(x, y, 12, 'hsl(' + (180 + i * 14) + ',100%,68%)');
    try { const g = GB(); g.screenShake = Math.max(g.screenShake, 0.2); g.lightningFlash = Math.max(g.lightningFlash, 0.25); } catch (_) { /* tuỳ chọn */ }
    tone(1047, 0.12, 'triangle', 0.05); tone(784, 0.14, 'triangle', 0.045); tone(523, 0.18, 'triangle', 0.04); tone(392, 0.28, 'sine', 0.04);   // âm đi xuống = tua ngược
  }
  function tryRewind(pit) {
    if (!run || run.pet !== 'dongho' || run.reviveUsed) return false;
    const f = FX.dongho(run.lv); if (!f.rewind) return false;
    const g = GB(); if (!g || g.state !== 'running') return false;
    const m = modeNow();
    if (m.racing || m.solo || m.boss) return false;   // khóa ở Racing & Solo 1v1 (Boss: giống Bia 333 Bảy Màu, không dùng đường hồi sinh này)
    run.reviveUsed = true;
    const pl = g.player, zs = pl.x - 20, front = pl.x + pl.width * 0.5 + f.range, plat = groundPlat();
    let shift = front - zs;   // đẩy CẢ dải vật cản phía trước sang phải một khoảng bằng nhau → giữ nguyên khoảng cách giữa các vật cản
    g.obstacles.forEach((o) => { if (o && o !== plat && o.x + o.w > zs && o.x < front) shift = Math.max(shift, front + 10 - o.x); });
    g.obstacles.forEach((o) => { if (o && o !== plat && o.x + o.w > zs) o.x += shift; });
    const pits = host.pits ? host.pits() : [];
    (pits || []).forEach((p) => { if (p.x < front && p.x + p.w > pl.x - 20) { if (host.fillPit) host.fillPit(p); else p.filled = true; } });
    if (pit) pit.absorbed = true;
    pl.velocityY = -pl.jumpPower * 0.8; pl.onGround = false;   // nảy nhẹ lên rồi hạ cánh an toàn
    if (host.afterRevive) host.afterRevive();
    run.grace = f.grace;   // bất tử 1,2s
    const cx = pl.x + pl.width * 0.5, cy = pl.y + pl.height * 0.5;
    rewindFx(cx, cy);
    popup('⏪ QUAY NGƯỢC THỜI GIAN!', '#9be7ff', cx, pl.y - 18);
    try { g.showToast('⏪ ĐỒNG HỒ: QUAY NGƯỢC THỜI GIAN! Đẩy lùi vật cản, lấp hố ' + f.range + 'px, bất tử ' + num(f.grace) + ' giây!'); } catch (_) { /* tuỳ chọn */ }
    return true;
  }
  function tryRevive(pit) {
    if (run && run.pet === 'dongho') return tryRewind(pit);   // V28.3: Đồng Hồ Lv4 nối vào tryRevive
    if (!run || run.pet !== 'bia333baymau' || run.reviveUsed) return false;
    const g = GB(); if (!g || g.state !== 'running') return false;
    const m = modeNow();
    if (m.racing || m.solo || m.boss) return false;   // khóa ở Racing & Solo 1v1; Boss dùng absorbBossHit()
    run.reviveUsed = true;
    const f = FX.bia333baymau(run.lv), pl = g.player, front = pl.x + pl.width * 0.5 + 450;
    g.obstacles.slice().forEach((o) => { if (o && o.x + o.w > pl.x - 20 && o.x < front) knockObstacle(o); });   // dọn vật cản 450px
    const pits = host.pits ? host.pits() : [];
    (pits || []).forEach((p) => { if (p.x < front && p.x + p.w > pl.x - 20) { if (host.fillPit) host.fillPit(p); else p.filled = true; } });
    if (pit) pit.absorbed = true;
    pl.velocityY = -pl.jumpPower * 0.8; pl.onGround = false;   // nảy nhẹ lên rồi hạ cánh an toàn
    if (host.afterRevive) host.afterRevive();
    run.grace = f.grace;
    let healed = 0;   // V28.4: Lv4 hồi tối đa 2 Giáp (100%) — healShield tự dừng ở trần giáp đầu trận
    for (let i = 0; i < f.heal; i++) { if (healShield(1)) healed++; else break; }
    const cx = pl.x + pl.width * 0.5, cy = pl.y + pl.height * 0.5;
    reviveFx(cx, cy);
    popup('HỒI SINH!' + (healed ? ' +' + healed + ' GIÁP' : ''), '#fff3a8', cx, pl.y - 18);
    try { g.showToast('🌈 BIA 333 BẢY MÀU: HỒI SINH! Dọn sạch 450px phía trước, bất tử ' + num(f.grace) + ' giây' + (healed ? ' · +' + healed + ' Giáp' : '') + '!'); } catch (_) { /* tuỳ chọn */ }
    return true;
  }
  // V28.4: Bùa May Mắn đang hoạt động (đang chạy, khóa ở Racing & Solo 1v1)
  function charmActive() {
    if (!run || run.pet !== 'buamayman' || (GB() || {}).state !== 'running') return false;
    const m = modeNow();
    return !m.racing && !m.solo;
  }
  // --- Nội tại "Nhận Đồng Loại": Cò Trắng ↔ stork (Làng Quê) · Chim Ưng ↔ mountainEagle (Erica Field)
  const KIN = { cotrang: { type: 'stork', text: '🕊️ ĐỒNG LOẠI!' }, chimung: { type: 'mountainEagle', text: '🦅 ĐỒNG LOẠI!' } };
  // game.js gọi ngay khi checkCollision(o) đúng. true = vật cản không gây sát thương (đã bay đi) → game bỏ qua va chạm.
  function tryKinship(o) {
    const k = run && KIN[run.pet];
    if (!k || !o || o.type !== k.type || o.kinRolled) return false;
    o.kinRolled = true; o.ignored = true;   // đánh dấu ngay lần chạm đầu: không quay lặp mỗi frame
    if (Math.random() >= 0.5) return false;   // 50% còn lại: va chạm bình thường
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    knockObstacle(o);   // bay vút lên trời
    popup(k.text, '#9be7ff', cx, cy - 18);
    burst(cx, cy, 12, '#ffffff');
    tone(880, 0.1, 'triangle', 0.04); tone(1175, 0.16, 'triangle', 0.035);
    return true;
  }
  // Boss: Bảy Màu đổi thành đỡ đòn tử thần 1 lần (trả true = đã đỡ, không mất tim)
  function absorbBossHit() {
    const isClockLv4 = !!run && run.pet === 'dongho' && run.lv >= 4;
    if (!run || (run.pet !== 'bia333baymau' && !isClockLv4)) return false;
    const g = GB(); if (!g || !g.bossMode || g.state !== 'running') return false;
    if (run.bossGrace > 0) return true;
    if (run.bossUsed) return false;
    run.bossUsed = true;
    run.bossGrace = isClockLv4 ? FX.dongho(run.lv).grace : FX.bia333baymau(run.lv).grace;
    const pl = g.player, cx = pl.x + pl.width * 0.5, cy = pl.y + pl.height * 0.5;
    if (isClockLv4) {
      run.fx.push({ type: 'wave', x: cx, y: cy, t: 0, life: 0.6, rad: 450, hue: 185 });
      for (let i = 0; i < 3; i++) burst(cx, cy, 12, 'hsl(' + (180 + i * 14) + ',100%,68%)');
      try { g.screenShake = Math.max(g.screenShake, 0.2); g.lightningFlash = Math.max(g.lightningFlash, 0.25); } catch (_) { /* tuỳ chọn */ }
      tone(1047, 0.12, 'triangle', 0.05); tone(784, 0.14, 'triangle', 0.045); tone(523, 0.18, 'triangle', 0.04);
      popup('⏪ ĐỠ ĐÒN TỬ THẦN!', '#9be7ff', cx, pl.y - 18);
      try { g.showToast('⏪ ĐỒNG HỒ: đỡ đòn tử thần 1 lần! Bất tử ' + num(run.bossGrace) + ' giây.'); } catch (_) { /* tuỳ chọn */ }
    } else {
      reviveFx(cx, cy);
      popup('ĐỠ ĐÒN TỬ THẦN!', '#fff3a8', cx, pl.y - 18);
      try { g.showToast('🌈 BIA 333 BẢY MÀU: đỡ đòn tử thần 1 lần!'); } catch (_) { /* tuỳ chọn */ }
    }
    return true;
  }
  function wrapBoss() {
    try {
      const b = GB().boss;
      if (!b || b.__petWrapped || typeof b.hurtPlayer !== 'function') return;
      const orig = b.hurtPlayer;
      b.hurtPlayer = function () { if (absorbBossHit()) return undefined; return orig.apply(this, arguments); };
      b.__petWrapped = true;
    } catch (_) { /* boss.js chưa nạp hoặc đối tượng bị khóa */ }
  }

  // ------------------------------------------------------------------
  // 7) PetSystem (API công khai)
  // ------------------------------------------------------------------
  // ---- Pet ở Sảnh chờ (~30fps, chỉ chạy khi sảnh đang hiện)
  var lobbyPetRaf = 0, lobbyPetCv = null, lobbyPetLast = 0;
  const screenOn = (id) => !!document.getElementById(id)?.classList.contains('is-active');
  const lobbyPetWanted = () => !!save.equipped && !document.hidden && screenOn('lobbyScreen') && !screenOn('gameScreen');
  function lobbyPetFrame(now) {
    if (!lobbyPetWanted()) { lobbyPetRaf = 0; return; }
    lobbyPetRaf = requestAnimationFrame(lobbyPetFrame);
    if (now - lobbyPetLast < 32) return;
    lobbyPetLast = now;
    const hero = document.querySelector('#lobbyScreen .hero');
    if (!hero) return;
    if (lobbyPetCv.parentNode !== hero) hero.appendChild(lobbyPetCv);
    const n = lobbyPetCv.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1), px = Math.round(n * dpr);
    if (!px) return;
    if (lobbyPetCv.width !== px) lobbyPetCv.width = lobbyPetCv.height = px;
    const c = lobbyPetCv.getContext('2d'), t = now / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, n, n);
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    PetSystem.drawIdle(c, n / 2, n / 2 + (calm ? 0 : Math.sin(t * 2.4) * n * 0.07), n * 0.78, calm ? 0 : t);
  }
  function syncLobbyPet() {
    const hero = document.querySelector('#lobbyScreen .hero');
    if (!hero) return;
    if (!lobbyPetCv) {
      lobbyPetCv = document.createElement('canvas');
      lobbyPetCv.className = 'lobby-pet-canvas';
      lobbyPetCv.setAttribute('role', 'button');
      lobbyPetCv.setAttribute('aria-label', 'Mở Pet');
      lobbyPetCv.style.cursor = 'pointer';
      lobbyPetCv.style.pointerEvents = 'auto';
      lobbyPetCv.addEventListener('click', (e) => { e.stopPropagation(); openModal(); });   // chạm Pet ở sảnh → popup Pet
      hero.appendChild(lobbyPetCv);
    }
    lobbyPetCv.hidden = !save.equipped;
    if (!lobbyPetRaf && lobbyPetWanted()) lobbyPetRaf = requestAnimationFrame(lobbyPetFrame);
  }

  const PetSystem = {
    drawIdle(c, cx, cy, size, t) { if (save.equipped) drawPet(c, save.equipped, cx, cy, size, t, false); },
    version: '1.0',
    bind(h) { host = h || {}; return PetSystem; },
    get host() { return host; },
    get equipped() { return save.equipped; },
    level: levelOf,
    data: () => JSON.parse(JSON.stringify(save)),

    onRunStart() {
      run = null;
      if (window.PetHost) host = window.PetHost;   // game.js có thể nạp sau pet.js
      const id = save.equipped, lv = id ? levelOf(id) : 0;
      if (!id || lv < 1) return;
      if (!useStamina(id)) {   // 0/3 Thể lực: Pet mệt → không kích hoạt hiệu ứng trong ván này
        const name = PET_BY_ID[id].name, wait = fmtWait(staminaWaitMs(id));
        setTimeout(() => { try { GB().showToast('😴 ' + name + ' đang mệt (0/' + STAM_MAX + ' Thể lực) — không có hiệu ứng ván này. Hồi +1 sau ' + wait + ' hoặc hồi đầy bằng 💎 trong mục Pet.'); } catch (_) { /* tuỳ chọn */ } }, 1800);
        return;
      }
      run = { pet: id, lv, t: 0, grace: 0, bossGrace: 0, px: null, py: null, fx: [], tCoin: 0, tBolt: 0, tCloud: 0, helmMark: null,
        reviveUsed: false, bossUsed: false, cdPct: 0, durPct: 0, shieldCap: 0, tSlow: 0, slowT: 0, cloudDash: 0, cloudReady: false };   // V28.3: tSlow (đếm hồi) · slowT (còn bao lâu làm chậm)
      const f = FX[id](lv);
      if (f.cd) run.cdPct = f.cd;
      if (f.dur) run.durPct = f.dur;
      if (id === 'nonbaohiem') {   // +1 Giáp đầu trận (nâng cả trần giáp đầu trận)
        const g = GB();
        if (host.bumpStartShield) host.bumpStartShield(f.shield);
        else { g.spareHits = g.spareHits + f.shield; g.updateShield(false); }
        run.shieldCap = host.maxShield ? host.maxShield() : g.spareHits;
      }
      if (id === 'bia333baymau') wrapBoss();
      const left = save.pets[id].sta;
      setTimeout(() => { try { GB().showToast('🐾 ' + PET_BY_ID[id].name + ' hỗ trợ ván này · Thể lực còn ' + left + '/' + STAM_MAX); } catch (_) { /* tuỳ chọn */ } }, 1800);
    },
    onRunEnd() { run = null; },

    update(dt) {
      const g = GB();
      if (!run || !g || g.state !== 'running') return;
      dt = Math.min(dt, 0.1);
      run.t += dt;
      if (run.grace > 0) run.grace = Math.max(0, run.grace - dt);
      if (run.bossGrace > 0) run.bossGrace = Math.max(0, run.bossGrace - dt);
      const pl = g.player, tx = pl.x - 34, ty = pl.y - 20 + Math.sin(run.t * 3) * 4;   // pet bay lượn phía sau nhân vật
      if (run.px == null) { run.px = tx; run.py = ty; }
      let gx = tx, gy = ty, kk = 9;
      if (run.cloudDash > 0) { gx = pl.x + pl.width * 1.15; gy = pl.y - 74; kk = 16; }   // V28.4: Đám Mây Đen lao lên cao, tiến về phía trước đầu nhân vật
      const k = 1 - Math.exp(-kk * dt);
      run.px += (gx - run.px) * k; run.py += (gy - run.py) * k;
      for (let i = run.fx.length - 1; i >= 0; i--) {
        const e = run.fx[i];
        if (e.type === 'text') { e.life -= dt; e.y -= 30 * dt; } else { e.t += dt; e.life -= dt; }
        if (e.life <= 0) run.fx.splice(i, 1);
      }
      switch (run.pet) {
        case 'bia333canh': tickCoin(dt); break;
        case 'binhdien': tickBattery(dt); break;
        case 'daymayden': tickCloud(dt); break;
        case 'nonbaohiem': tickHelmet(); break;
        case 'dongho': tickSlow(dt); break;   // V28.3
        default: break;
      }
    },

    draw(c) {
      const g = GB();
      if (!run || !g || g.state !== 'running' || run.px == null) return;
      const pl = g.player;
      if (run.grace > 0 || run.bossGrace > 0) {   // vầng cầu vồng bất tử quanh nhân vật
        const a = Math.min(1, Math.max(run.grace, run.bossGrace) * 2), cx = pl.x + pl.width * 0.5, cy = pl.y + pl.height * 0.5, r = Math.max(pl.width, pl.height) * 0.78;
        c.save(); c.globalAlpha = 0.85 * a; c.lineWidth = 3.5; c.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          c.strokeStyle = run.pet === 'dongho' ? 'hsl(' + (175 + i * 6) + ',95%,66%)' : 'hsl(' + (i * 51 + run.t * 120) % 360 + ',95%,62%)';   // V28.3: Đồng Hồ = vầng xanh băng
          c.beginPath(); c.arc(cx, cy, r, run.t * 3 + i * 0.9, run.t * 3 + i * 0.9 + 0.7); c.stroke();
        }
        c.restore();
      }
      if (run.pet === 'dongho' && run.slowT > 0) {   // V28.3: vòng đồng hồ quanh nhân vật khi đang làm chậm
        const a = Math.min(1, run.slowT * 2), cx = pl.x + pl.width * 0.5, cy = pl.y + pl.height * 0.5, r = Math.max(pl.width, pl.height) * 0.95;
        c.save(); c.globalAlpha = 0.55 * a; c.strokeStyle = '#7de3ff'; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
        c.lineWidth = 2;
        for (let i = 0; i < 12; i++) { const an = i * TAU / 12; c.beginPath(); c.moveTo(cx + Math.cos(an) * r * 0.88, cy + Math.sin(an) * r * 0.88); c.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); c.stroke(); }
        const ah = -run.t * 1.2 - Math.PI / 2;   // kim chạy chậm, ngược chiều
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ah) * r * 0.7, cy + Math.sin(ah) * r * 0.7); c.stroke();
        c.restore();
      }
      let size = Math.max(40, Math.min(54, pl.height * 0.7));
      if (run.cloudDash > 0) {   // V28.4: mây lao vọt — phóng to nhẹ + vầng điện vàng + vệt tốc độ
        const pr = Math.min(1, Math.max(0, 1 - run.cloudDash / CLOUD_DASH));
        size *= 1 + 0.2 * pr;
        c.save();
        const gg = c.createRadialGradient(run.px, run.py, 4, run.px, run.py, size * 0.75);
        gg.addColorStop(0, 'rgba(255,230,107,.55)'); gg.addColorStop(1, 'rgba(255,230,107,0)');
        c.fillStyle = gg; c.beginPath(); c.arc(run.px, run.py, size * 0.75, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,240,150,.7)'; c.lineWidth = 2; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const yy = run.py + (i - 1) * 10; c.beginPath(); c.moveTo(run.px - size * 0.5 - 8 - i * 6, yy + 10); c.lineTo(run.px - size * 0.5 - 26 - i * 6, yy + 24); c.stroke(); }
        c.restore();
      }
      drawPet(c, run.pet, run.px, run.py, size, run.t, false);
      run.fx.forEach((e) => {
        if (e.type === 'text') {
          c.save(); c.globalAlpha = Math.min(1, e.life / 0.35); c.font = '900 13px "Chakra Petch", Arial, sans-serif'; c.textAlign = 'center';
          c.lineWidth = 3.4; c.strokeStyle = 'rgba(20,16,36,.9)'; c.strokeText(e.text, e.x, e.y); c.fillStyle = e.color; c.fillText(e.text, e.x, e.y); c.restore();
        } else if (e.type === 'wave') {
          const p = e.t / e.life, r = (e.rad || 450) * p;   // V28.3: e.rad tuỳ chọn (sóng Quay Ngược Thời Gian = 300)
          c.save(); c.globalAlpha = (1 - p) * 0.9; c.lineWidth = 6 * (1 - p) + 1.5;
          for (let i = 0; i < 7; i++) {
            c.strokeStyle = e.hue != null ? 'hsl(' + (e.hue + i * 6) + ',95%,66%)' : 'hsl(' + (i * 51) + ',95%,62%)'; c.beginPath(); c.arc(e.x, e.y, Math.max(1, r - i * 3), -1.1, 1.1); c.stroke();
          }
          c.restore();
        }
      });
    },

    // Hook chỉ số — game gọi ở cuối skillInterval / skillDuration (đã kiểm tra state === 'running' && key === selectedCharacter)
    cooldown(v, key) {
      if (!run || !run.cdPct || !(v > 0) || key === 'buibang' || key === 'phat') return v;
      if (run.pet === 'lonsting' && (key === 'messi' || (key === 'tan' && !!(GB() && GB().tanNikaEquipped)))) return v;   // V28.3: Lon Sting chỉ giảm hồi chiêu cho "tướng khác" (Tân Nika · Messi có nội tại riêng)
      return Math.round(v * (1 - run.cdPct / 100) * 10) / 10;
    },
    duration(v, key) {
      if (!run || !run.durPct || !(v > 0) || key === 'buibang') return v;   // buibang: giá trị là dung lượng pin, không phải thời gian
      return Math.round(v * (1 + run.durPct / 100) * 10) / 10;
    },
    invulnerable() { return !!run && (run.grace > 0 || run.bossGrace > 0) && GB().state === 'running'; },
    tryRevive, absorbBossHit, tryKinship,
    // V28.3: hook mới
    slowing() { return !!run && run.pet === 'dongho' && run.slowT > 0 && (GB() || {}).state === 'running'; },   // Đồng Hồ đang làm chậm → game nhân 0,65×
    hasSting() { return !!run && run.pet === 'lonsting' && (GB() || {}).state === 'running'; },                // đang trang bị Lon Sting & đang chạy
    stingLuck() {   // V28.4: Lon Sting 0.06–0.12 · Bùa May Mắn 0.08 / 0.10 / 0.125 / 0.15 · còn lại 0
      if (PetSystem.hasSting()) return FX.lonsting(run.lv).luck;
      if (charmActive()) return FX.buamayman(run.lv).luck;
      return 0;
    },
    rainbowRate() { return charmActive() ? FX.buamayman(run.lv).rainbow : 0.01; },   // V28.4: tỷ lệ Sò Nui 7 Màu (mặc định 1%)
    charmWard() { return charmActive() ? { ward: FX.buamayman(run.lv).ward, clearHard: FX.buamayman(run.lv).clearHard } : null; },   // V28.4
    stamina: (id) => { const v = staminaOf(id); persist(); return v; },

    open() { openModal(); },
    close() { const g = GB(); if (g) g.closeModal(); },
    // Tiện cho debug: PetSystem.cheat('sonui', 200) → thêm mảnh
    cheat(id, shards) { if (save.pets[id]) { save.pets[id].shards += Math.max(0, shards | 0); persist(); renderAll(); } }
  };
  window.PetSystem = PetSystem;
  document.addEventListener('visibilitychange', syncLobbyPet);
  if (window.MutationObserver) {
    const mo = new MutationObserver(syncLobbyPet);
    ['lobbyScreen', 'gameScreen'].forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['class'] }); });
  }
  syncLobbyPet();

  // ------------------------------------------------------------------
  // 8) GIAO DIỆN: CSS + nút sảnh + popup
  // ------------------------------------------------------------------
  let modal = null, btn = null, dot = null, busy = false, animId = 0, lastFrame = 0, tab = 'collection', animT = 0;
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);

  function injectButton() {
    if (document.getElementById('openPet')) return;
    const rail = document.querySelector('.side-rail-left') || document.querySelector('.side-rail');
    btn = document.createElement('button');
    btn.className = 'rail-btn'; btn.id = 'openPet'; btn.type = 'button';
    btn.innerHTML = '<span class="rail-ico" aria-hidden="true">🐾</span><span class="rail-txt">PET</span><i class="rail-dot" id="petDot" hidden></i>';
    if (rail) rail.appendChild(btn);
    else { const bar = document.querySelector('.bottom-bar'); if (bar) bar.appendChild(btn); else document.body.appendChild(btn); }
    dot = btn.querySelector('#petDot');
    btn.addEventListener('click', () => openModal());
    refreshDot();
  }
  function refreshDot() {
    if (!dot) return;
    const any = PETS.some((p) => canAct(p.id)) || (!save.equipped && PETS.some((p) => levelOf(p.id) > 0));
    dot.hidden = !any;
  }

  function buildModal() {
    if (document.getElementById('petModal')) { modal = document.getElementById('petModal'); return; }
    modal = document.createElement('div');
    modal.className = 'modal'; modal.id = 'petModal'; modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-backdrop" data-close></div>
      <div class="panel modal-panel modal-pet" role="dialog" aria-modal="true" aria-labelledby="petTitle">
        <header class="modal-head">
          <div><p class="kicker">THÚ CƯNG</p><h2 id="petTitle">🐾 Pet</h2></div>
          <div class="modal-head-right">
            <div class="chip"><span class="chip-icon" aria-hidden="true">🔑</span><strong class="px" id="petKeys">0/3</strong></div>
            <div class="chip chip-crystal"><span class="chip-icon" aria-hidden="true">💎</span><strong class="px" id="petCrystal">0</strong></div>
            <button class="close-btn" type="button" data-close aria-label="Đóng">✕</button>
          </div>
        </header>
        <div class="tabs" role="tablist">
          <button class="tab is-selected" type="button" role="tab" data-ptab="collection">🐾 BỘ SƯU TẬP</button>
          <button class="tab" type="button" role="tab" data-ptab="summon">🥚 TRIỆU HỒI</button>
        </div>
        <p class="pet-msg" id="petMsg" aria-live="polite"></p>
        <div class="tab-body pet-pane" id="petPaneCollection"></div>
        <div class="tab-body pet-pane" id="petPaneSummon" hidden></div>
      </div>`;
    (document.getElementById('app') || document.body).appendChild(modal);
    modal.addEventListener('click', onModalClick);
  }

  const $ = (id) => document.getElementById(id);
  function setMsg(t) { const m = $('petMsg'); if (m) m.textContent = t || ''; }

  function openModal() {
    if (!modal) return;
    const g = GB();
    if (g && g.state === 'running') return;
    renderAll();
    if (g && g.openModal) g.openModal(modal, btn); else modal.hidden = false;
    startAnim();
  }

  function onModalClick(e) {
    const t = e.target;
    if (t.closest('[data-close]')) { const g = GB(); if (g && g.closeModal) g.closeModal(); else modal.hidden = true; stopAnim(); return; }
    const tb = t.closest('[data-ptab]');
    if (tb) { tab = tb.dataset.ptab; setMsg(''); renderAll(); return; }
    const a = t.closest('[data-act]');
    if (a && !a.disabled) {
      const id = a.dataset.id, kind = a.dataset.act;
      if (kind === 'refill') {
        const r = refillStamina(id), p = PET_BY_ID[id];
        if (r.ok) setMsg('⚡ ' + p.name + ' đã hồi đầy Thể lực (-' + r.cost + ' 💎)');
        else setMsg(r.why === 'crystal' ? 'Không đủ Crystal (cần 💎 ' + r.cost + ').' : 'Thể lực đã đầy.');
        renderAll();
        return;
      }
      const was = levelOf(id);
      if (act(id, kind)) {
        const p = PET_BY_ID[id];
        if (kind === 'equip') setMsg(save.equipped === id ? '✔ Đã trang bị ' + p.name : 'Đã cất ' + p.name);
        else setMsg(was === 0 ? '🎉 Đã mở khóa ' + p.name + '!' : '⬆ ' + p.name + ' lên Lv' + (was + 1) + '!');
        renderAll();
      }
      return;
    }
    if (t.closest('#petX1')) return doPull(1);
    if (t.closest('#petX5')) return doPull(5);
  }

  // ---- Tab Bộ Sưu Tập
  function cardHTML(p) {
    const st = save.pets[p.id], R = RARITY[p.rar], lv = st.lv, owned = lv > 0, eq = save.equipped === p.id;
    const need = nextCost(p.id), ready = need != null && st.shards >= need;
    let bar = '';
    if (need != null) bar = '<div class="pet-bar' + (ready ? ' is-ready' : '') + '"><i style="width:' + clamp(st.shards / need * 100, 0, 100) + '%"></i><span>' + st.shards + '/' + need + ' mảnh</span></div>';
    else if (lv >= 4) bar = '<div class="pet-bar is-ready"><i style="width:100%"></i><span>MAX Lv4 · mảnh dư → 💎</span></div>';
    else bar = '<div class="pet-bar"><i style="width:0"></i><span>Chỉ từ Gacha · mở ngay</span></div>';
    const rows = p.lv.map((txt, i) => '<li class="' + (lv >= i + 1 ? 'on' : '') + (lv === i + 1 ? ' cur' : '') + '"><b>Lv' + (i + 1) + '</b><span>' + txt + '</span></li>').join('');
    let main = '';
    if (!owned) main = p.rar === 'legend' ? '<button class="card-btn" disabled>CHƯA CÓ</button>' : '<button class="card-btn select" data-act="unlock" data-id="' + p.id + '"' + (ready ? '' : ' disabled') + '>MỞ KHÓA</button>';
    else {
      const up = lv < 4 ? '<button class="card-btn select" data-act="up" data-id="' + p.id + '"' + (ready ? '' : ' disabled') + '>NÂNG Lv' + (lv + 1) + '</button>' : '';
      main = up + '<button class="card-btn" data-act="equip" data-id="' + p.id + '">' + (eq ? '✔ ĐANG DÙNG' : 'TRANG BỊ') + '</button>';
    }
    let stam = '';
    if (owned) {
      const sv = staminaOf(p.id), full = sv >= STAM_MAX;
      const pips = [0, 1, 2].map((i) => '<span style="display:inline-block;width:14px;height:14px;margin:0 2px;border-radius:50%;border:2px solid #ffd34d;background:' + (i < sv ? '#ffd34d' : 'transparent') + '"></span>').join('');
      stam = '<div class="pet-stam" style="display:flex;align-items:center;justify-content:center;gap:6px;margin:6px 0;font-size:12px;font-weight:700">' +
        '<span>⚡ Thể lực</span>' + pips + '<b>' + sv + '/' + STAM_MAX + '</b>' +
        (full ? '' : '<small data-stam-id="' + p.id + '" style="opacity:.8">+1 sau ' + fmtWait(staminaWaitMs(p.id)) + '</small>') + '</div>';
      if (!full) main += '<button class="card-btn" data-act="refill" data-id="' + p.id + '">⚡ Hồi đầy Thể lực · ' + STAM_COST[p.rar] + ' 💎</button>';
    }
    const stars = '<div class="pet-stars">' + [1, 2, 3, 4].map((n) => (lv >= n ? '★' : '<i>★</i>')).join('') + '</div>';
    return '<article class="pet-card' + (owned ? '' : ' is-locked') + (eq ? ' is-eq' : '') + '" style="--pc:' + R.color + '">' +
      '<span class="pet-rar">' + R.label + '</span>' + (owned ? '' : '<span class="pet-lock">🔒</span>') +
      '<div class="pet-art"><canvas data-pet="' + p.id + '" aria-label="' + p.name + '"></canvas></div>' +
      '<div class="pet-name">' + p.name + '</div>' + stars + stam + bar +
      '<ul class="pet-lvls">' + rows + '</ul>' + (p.note ? '<div class="pet-note">' + p.note + '</div>' : '') +
      '<div class="pet-btns">' + main + '</div></article>';
  }
  function renderCollection() {
    const el = $('petPaneCollection'); if (!el) return;
    const keep = el.scrollTop;
    const order = ['legend', 'epic', 'rare', 'common'];
    const list = PETS.slice().sort((a, b) => order.indexOf(a.rar) - order.indexOf(b.rar));
    el.innerHTML = '<div class="pet-grid">' + list.map(cardHTML).join('') + '</div>';
    el.scrollTop = keep;
  }

  // ---- Tab Triệu Hồi
  function renderSummon(results) {
    const el = $('petPaneSummon'); if (!el) return;
    const g = GB() || {};
    const keys = g.miniKeys | 0, cry = g.crystals | 0;
    const pct = save.pity / PITY_EVERY * 100;
    const hpct = save.hardPity / HARD_PITY * 100;
    // V28.3: mô tả Bảo hiểm 70% Rare / 29% Epic / 1% Huyền Thoại; Huyền Thoại chia đều 50/50
    el.innerHTML = '<div class="pet-sum">' +
      '<div class="pet-egg-stage"><div class="pet-egg" id="petEgg" aria-hidden="true">🥚</div></div>' +
      '<div class="pet-pity"><span>🛡️ BẢO HIỂM</span><div class="pet-bar' + (save.pity >= PITY_EVERY - 1 ? ' is-ready' : '') + '"><i style="width:' + pct + '%"></i><span>' + save.pity + '/' + PITY_EVERY + '</span></div></div>' +
      '<div class="pet-pity"><span>🌈 HUYỀN THOẠI</span><div class="pet-bar' + (save.hardPity >= HARD_PITY - 1 ? ' is-ready' : '') + '"><i style="width:' + hpct + '%;background:#ffc83d"></i><span>' + save.hardPity + '/' + HARD_PITY + '</span></div></div>' +
      '<p class="pet-rates">Mỗi lượt: <b>50%</b> Common (3–5 mảnh) · <b>32%</b> Rare (5–8) · <b>17,5%</b> Epic (8–12) · <b>0,5%</b> Huyền Thoại (chia đều 33,3% cho 3 Pet: Bia 333 Bảy Màu · Đồng Hồ · Bùa May Mắn; mở ngay, đã có → +60 mảnh).<br>Cứ <b>' + PITY_EVERY + ' lượt</b> chắc chắn: <b>70%</b> gói mảnh Rare (10–14) / <b>29%</b> gói mảnh Epic (12–16) / <b>1%</b> Huyền Thoại. Tối đa <b>' + HARD_PITY + ' lượt</b> chắc chắn nhận 1 Pet Huyền Thoại. Pet đã Max Lv4: mảnh dư đổi 💎 (Common 1 · Rare 2 · Epic 3 · Huyền Thoại 60).</p>' +
      '<div class="pet-pull">' +
      '<button class="btn btn-play btn-small" id="petX1" type="button"' + (busy ? ' disabled' : '') + '><span>QUAY ×1</span><span class="gacha-price">🔑 ' + COST_KEY + ' <small>(có ' + keys + ')</small></span></button>' +
      '<button class="btn btn-play btn-small" id="petX5" type="button"' + (busy ? ' disabled' : '') + '><span>QUAY ×5</span><span class="gacha-price">💎 ' + COST_X5 + ' <small>(có ' + fmt(cry) + ')</small></span></button>' +
      '</div><div class="pet-results" id="petResults" aria-live="polite">' + (results ? results.map(resHTML).join('') : '') + '</div></div>';
  }
  function resHTML(r) {
    const p = PET_BY_ID[r.id], R = RARITY[r.rar];
    let line;
    if (r.kind === 'unlock') line = '<em>🎉 MỞ KHÓA NGAY!</em>';
    else if (r.kind === 'crystal') line = '<em>+' + fmt(r.crystals) + ' 💎</em><small>Đã Max Lv4 → quy đổi</small>';
    else line = '<em>+' + r.shards + ' mảnh</em><small>' + save.pets[r.id].shards + ' mảnh hiện có</small>';
    return '<div class="pet-res' + (r.rar === 'legend' ? ' is-legend' : '') + '" style="--pc:' + R.color + '"><canvas data-pet="' + r.id + '"></canvas><b>' + p.name + '</b><small>' + R.label + (r.pity ? ' · BẢO HIỂM' : '') + '</small>' + line + '</div>';
  }
  function doPull(n) {
    if (busy) return;
    const g = GB(); if (!g) return;
    if (n === 1) {
      if ((g.miniKeys | 0) < COST_KEY) { setMsg('Cần ít nhất 1 Key Mini-game để quay ×1.'); return; }
      g.miniKeys = (g.miniKeys | 0) - COST_KEY; g.saveMeta(); g.updateLobby();
    } else if (!g.spendCrystals(COST_X5)) { setMsg('Không đủ Crystal (cần 💎 ' + COST_X5 + ').'); return; }
    busy = true; setMsg('');
    const results = pull(n);   // quay & lưu ngay → đóng popup giữa chừng cũng không mất thưởng
    renderSummon();
    const egg = $('petEgg'); if (egg) egg.classList.add('is-shaking');
    setTimeout(() => {
      busy = false;
      renderAll(results);
      const best = results.find((r) => r.kind === 'unlock') || results.find((r) => r.rar === 'legend');
      if (best) setMsg('🌈 HUYỀN THOẠI! ' + PET_BY_ID[best.id].name);
      startAnim();
    }, 650);
  }

  function renderAll(results) {
    if (!modal) return;
    const g = GB() || {};
    const k = $('petKeys'), c = $('petCrystal');
    if (k) k.textContent = (g.miniKeys | 0) + '/3';
    if (c) c.textContent = fmt(g.crystals | 0);
    modal.querySelectorAll('[data-ptab]').forEach((b) => b.classList.toggle('is-selected', b.dataset.ptab === tab));
    $('petPaneCollection').hidden = tab !== 'collection';
    $('petPaneSummon').hidden = tab !== 'summon';
    if (tab === 'collection') renderCollection(); else renderSummon(results);
    refreshDot();
  }

  // ---- Animation canvas trong popup (~30fps, tự dừng khi đóng popup)
  function startAnim() { if (!animId) { lastFrame = 0; animId = requestAnimationFrame(animLoop); } }
  function stopAnim() { if (animId) cancelAnimationFrame(animId); animId = 0; }
  function animLoop(ts) {
    animId = 0;
    if (!modal || modal.hidden) return;
    animId = requestAnimationFrame(animLoop);
    if (ts - lastFrame < 33) return;
    lastFrame = ts; animT = ts / 1000;
    if (ts - (animLoop.lastStam || 0) > 1000) {   // đếm ngược thể lực mỗi giây; đủ điểm hồi → vẽ lại thẻ
      animLoop.lastStam = ts;
      let redraw = false;
      modal.querySelectorAll('[data-stam-id]').forEach((el) => {
        const id = el.dataset.stamId, before = save.pets[id].sta;
        const left = staminaWaitMs(id);
        if (staminaOf(id) !== before || !left) redraw = true; else el.textContent = '+1 sau ' + fmtWait(left);
      });
      if (redraw && tab === 'collection' && !busy) { persist(); renderCollection(); }
    }
    const d = dpr();
    modal.querySelectorAll('canvas[data-pet]').forEach((cv) => {
      const w = cv.clientWidth || 84, h = cv.clientHeight || 84;
      if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      const ctx = cv.getContext('2d');
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawPet(ctx, cv.dataset.pet, w / 2, h / 2 + 2, Math.min(w, h) * 0.92, animT, false);
    });
  }
  // Khi game tự đóng modal (openModal của game.js ẩn popup khác) → dừng vòng lặp
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => { if (modal && modal.hidden) stopAnim(); }) : null;

  // ------------------------------------------------------------------
  // 9) Khởi tạo
  // ------------------------------------------------------------------
  function init() {
    if (!document.body || document.getElementById('petModal')) return;
    injectButton();
    buildModal();
    if (mo && modal) mo.observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
