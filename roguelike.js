/* roguelike.js — Chế độ Thẻ Bài. Nạp SAU game.js. Chỉ dùng Math.random() (không đụng window.gameRand). */
(() => {
  'use strict';
  const GB = window.GameBridge;
  if (!GB || !GB.rg) return console.error('roguelike.js: thiếu GameBridge.rg (chưa chèn hook vào game.js)');
  const X = GB.rg;                       // cầu nối biến nội bộ
  const H = () => window.PetHost;        // dùng lại helper knock / hố nước (không phụ thuộc Pet)
  const MARKS = [3000, 6000, 10000, 14000, 18000, 22000, 26000, 30000, 34000];
  let wanted = false, S = null, lastRogue = false;
  try { wanted = localStorage.getItem('duyRgMode') === '1'; } catch (_) {}

  const fresh = () => ({
    t: 0, picks: 0, rerolls: 2, choosing: false, owned: {}, cd: 1, dur: 1, cdFlat: 0, durAdd: 0, jumps: 0, jumpLockUntil: 0,
    rage: 0, rageNow: false, next15: false, next15Now: false, timers: {}, inv: 0, x2Run: 0, coinX2: false, lastCoins: 0,
    revives: 0, skillOn: false, integral: 0, slowUntil: 0, slowNext: 0, waves: [], delayed: [], swapUntil: 0
  });

  /* ---------- Tiện ích: Coin & Giáp ---------- */
  function pay(n) {   // coinBalance đã gồm runCoins: trừ ví tổng, phần "coin trong trận" không âm
    GB.coinBalance = Math.max(0, GB.coinBalance - n);
    X.runCoins = Math.max(0, X.runCoins - n);
    S.lastCoins = X.runCoins;
    GB.saveEconomy();
  }
  function gain(n) { GB.coinBalance += n; X.runCoins += n; S.lastCoins = X.runCoins; GB.saveEconomy(); }
  function syncCoinX2() {   // #15: nhân đôi mọi Coin kiếm thêm kể từ lần đồng bộ trước
    const d = X.runCoins - S.lastCoins;
    if (S.coinX2 && d > 0 && !X.hasNativeCoinX2) { X.runCoins += d; GB.coinBalance += d; }
    S.lastCoins = X.runCoins;
  }
  const shield = (v) => { GB.spareHits = Math.max(0, v); GB.updateShield(false); };
  const bonusArmor = () => { if (GB.spareHits < X.maxSpare + 1) shield(GB.spareHits + 1); };   // vượt trần tối đa 1
  const fullArmorPlus = () => { X.maxSpare += 1; shield(X.maxSpare); };
  const say = (m) => GB.showToast(m);

  /* ---------- Danh sách thẻ: [id, nhóm, tên, mô tả, hàm áp dụng, độc nhất] ---------- */
  const mults = (cd, dur) => () => { S.cd *= cd; S.dur *= dur; };
  const every = (key, sec) => () => { S.timers[key] = { every: sec, left: sec }; };
  const CARDS = [
    // ===== A — THƯỜNG =====
    [8, 'A', 'Ông Duy lộn tiền', '+300 Coin', () => gain(300)],
    [9, 'A', '+1 Lượt nhảy', '+1 nhảy trên không', () => { S.jumps += 1; }],
    [10, 'A', 'Việt ơi support me!', '+1 Giáp. Không phải Việt: -367 Coin', () => { bonusArmor(); if (GB.selectedCharacter !== 'viet') pay(367); }],
    [24, 'A', 'Đã mua Bảo hiểm!', '+1 Giáp (được vượt trần 1)', bonusArmor],
    [25, 'A', 'Số 7', 'Hồi chiêu -7%, duy trì +7%', mults(0.93, 1.07), 1],
    // ===== B — HIẾM =====
    [6, 'B', 'Mượn chổi của Tân', 'Mỗi 14s ném 2 chổi', every('broom', 14), 1],
    [7, 'B', 'Rage +36%!!', '2 chiêu tới hồi nhanh 36%, sau đó duy trì +3,6s', () => { S.rage = 2; if (!X.timed) X.charge(0.36); }, 1],
    [12, 'B', 'Kích hoạt skill instant', 'Dùng chiêu ngay, lần hồi kế -15%', () => { S.next15 = true; X.castNow(); }],
    [14, 'B', 'Vua Lý Thuyết', 'Mỗi 15s bắn 3 luồng chữ', every('words', 15), 1],
    [27, 'B', 'Sinh viên bách khoa!', 'Mỗi 12s bật ∫f(x)dx 4s', every('integral', 12), 1],
    [28, 'B', 'Cò và chim ưng', 'Hồi chiêu -10%, duy trì +10%', mults(0.90, 1.10), 1],
    [30, 'B', '+2 Lần nhảy', '+2 nhảy trên không', () => { S.jumps += 2; }],
    // ===== C — HUYỀN THOẠI =====
    [11, 'C', 'Cho mỗi đứa một nhát', 'Mỗi 18s tung Haki Bá Vương', every('haki', 18), 1],
    [13, 'C', 'Hành quân!', 'Gọi tiểu đội ngay & mỗi 30s, +1 Giáp', () => { EFFECTS.march(); S.timers.march = { every: 30, left: 30 }; }, 1],
    [16, 'C', '×2 Speed khi bật chiêu', 'Trần 1200 px/s, hết chiêu bất tử 0,6s', () => {}, 1],
    [18, 'C', 'Jackpot!', '+35 Crystal', () => { GB.crystals += 35; GB.saveMeta(); }, 1],
    [20, 'C', 'Làm chậm thời gian!', 'Chậm 0,6× trong 36s, hồi 60s', () => { S.slowUntil = S.t + 36; S.slowNext = S.t + 96; }, 1],
    [21, 'C', 'Chan pa gật đầu!', 'Cứu nguy 1 lần (tốn Coin)', () => {}, 1],
    [22, 'C', '???', 'Một ấn ký bí ẩn...', () => {}, 1],
    [26, 'C', 'Khỏi nhoerrr', 'Hóa Dương Tào 67s', () => { X.swap('duongtao'); S.swapUntil = S.t + 67; }, 1],
    // ===== D — BÓP / ĐÁNH ĐỔI (tối đa 1 lá / lượt phát) =====
    [1, 'D', 'Chan Pa lắc đầu', 'Không có gì cả', () => center('Chan Pa lắc đầu...')],
    [2, 'D', '×1 Tốc độ chạy!', 'Tốc độ ×1,0', () => {}],
    [3, 'D', 'Cho Tân 500 Coin', '-500 Coin', () => pay(500)],
    [4, 'D', 'Ông Duy siết nợ', '-1 Giáp (hết Giáp: -1.000 Coin)', () => { if (GB.spareHits > 0) shield(GB.spareHits - 1); else pay(1000); }],
    [5, 'D', 'Trọng Sét giật điện te te', 'Hồi +4s (hoặc duy trì -3s)', () => {
      if (X.timed) S.cdFlat += 4;
      else if (X.tienBase) S.jumpLockUntil = S.t + 15;
      else S.durAdd -= 3;
    }],
    [15, 'D', '×2 Kiếm Coin', 'Coin ×2, hồi +25% (hoặc duy trì -20%)', () => { S.coinX2 = true; if (X.timed) S.cd *= 1.25; else S.dur *= 0.8; }, 1],
    [17, 'D', '×2 Speed (Rủi ro)', 'Mất hết Giáp, ×2 tốc độ khi bật chiêu', () => shield(0), 1],
    [19, 'D', 'Giảm 50% thời gian hồi', 'Hồi -50%, duy trì -50%', mults(0.5, 0.5), 1],
    [23, 'D', 'Tung đồng xu', '50%: đầy Giáp +1 trần · 50%: mất hết', () => {
      if (Math.random() < 0.5) { fullArmorPlus(); center('Ngửa! Đầy Giáp +1'); } else { shield(0); center('Sấp! Mất hết Giáp'); }
    }],
    [29, 'D', 'Chúc bạn may mắn lần sau!', 'Mất Giáp; ×2 tốc độ và điểm 25s', () => { shield(0); S.x2Run = S.t + 25; }]
  ].map(([id, g, name, desc, apply, unique]) => ({ id, g, name, desc, apply, unique }));
  const GROUP = { A: ['Thường', 50], B: ['Hiếm', 30], C: ['Huyền Thoại', 10], D: ['Đánh đổi', 20] };

  /* ---------- Phát bài ---------- */
  function draw3(mark) {
    const pool = CARDS.filter((c) => !(c.unique && S.owned[c.id])
      && !(c.id === 18 && mark < 6000) && !(c.id === 17 && S.owned[16]));
    const take = (list) => {
      const w = (c) => (c.id === 22 ? 1 : GROUP[c.g][1]);
      let r = Math.random() * list.reduce((a, c) => a + w(c), 0);
      const card = list.find((c) => (r -= w(c)) < 0) || list[list.length - 1];
      list.splice(list.indexOf(card), 1);
      return card;
    };
    const good = pool.filter((c) => c.g !== 'D'), bad = pool.filter((c) => c.g === 'D');
    const out = [];
    if (bad.length && Math.random() < 0.35) out.push(take(bad));   // tối đa 1 lá Bóp
    while (out.length < 3 && good.length) out.push(take(good));
    return out.sort(() => Math.random() - 0.5);
  }

  /* ---------- CSS tiêm tự động (tiền tố rg-) ---------- */
  const style = document.createElement('style');
  style.textContent = `
#lobbyScreen .bottom-bar>#rgModeWrap{grid-column:1/-1;justify-self:center;display:flex;align-items:center;gap:8px;margin-bottom:4px}
#lobbyScreen .rg-mode-btn{min-height:36px;padding:6px 16px;border-radius:999px;border:2px solid var(--lime);background:rgba(10,32,21,.78);color:var(--ink);font:700 13px var(--font-ui);letter-spacing:.06em;white-space:nowrap;cursor:pointer;transition:transform .12s,background .15s,box-shadow .15s}
#lobbyScreen .rg-mode-btn.rg-on{background:linear-gradient(180deg,#ffe58a,var(--gold));color:#3a2800;border-color:#fff7c2;box-shadow:0 4px 0 var(--gold-d),0 0 18px rgba(255,211,77,.5)}
#lobbyScreen .rg-mode-btn:active{transform:scale(.95)}
.rg-overlay{position:fixed;inset:0;z-index:99999;display:none;overflow:auto;padding:calc(var(--safe-t) + 12px) calc(var(--safe-r,0px) + 10px) calc(var(--safe-b) + 12px) calc(var(--safe-l,0px) + 10px);background:rgba(4,12,8,.72);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);color:var(--ink);font-family:var(--font-ui);text-align:center}
.rg-overlay.rg-open{display:flex}
.rg-box{margin:auto;width:min(96vw,960px);max-width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}
.rg-title{margin:0;font:700 clamp(17px,4.6vw,28px) var(--font-title);text-transform:uppercase;letter-spacing:.05em;color:var(--gold);text-shadow:0 3px 0 #3a2800}
.rg-sub{margin:-8px 0 0;font-size:11px;color:var(--muted)}
.rg-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,2vw,16px);width:100%;perspective:1000px}
.rg-card{display:block;min-width:0;padding:0;height:clamp(280px,62vh,440px);transition:transform .18s ease;perspective:1000px;animation:pop-in .3s cubic-bezier(.2,1.2,.4,1) var(--pop) backwards}
.rg-card-inner{display:block;position:relative;width:100%;height:100%;transform-style:preserve-3d;animation:rgFlip .45s cubic-bezier(.22,1.15,.36,1) var(--flip) both}
.rg-card-back,.rg-card-front{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.45)}
.rg-card-back{transform:rotateY(0deg);display:grid;place-items:center;border:2px solid var(--gold);background:radial-gradient(rgba(255,211,77,.22) 1.5px,transparent 2px) 0 0/14px 14px,linear-gradient(135deg,#17402a,#08170f)}
.rg-card-back span{display:grid;place-items:center;width:62px;height:62px;transform:rotate(45deg);border:2px solid var(--gold);background:#0d2218;box-shadow:0 0 16px rgba(255,211,77,.45)}
.rg-card-back b{transform:rotate(-45deg);font-size:28px;text-shadow:0 0 10px var(--gold)}
.rg-card-front{transform:rotateY(180deg);display:flex;flex-direction:column;align-items:center;gap:clamp(5px,1.2vh,10px);padding:14px 10px;border:3px solid var(--rg-c);background:var(--rg-bg)}
.rg-tier{position:relative;z-index:1;align-self:flex-start;padding:2px 7px;border-radius:999px;background:var(--rg-c);color:#0c2414;font-size:9px;font-weight:700;text-transform:uppercase;white-space:nowrap}
.rg-card-back::before{content:'';position:absolute;inset:8px;border:3px double rgba(255,211,77,.5);border-radius:9px;pointer-events:none}
.rg-frame{position:absolute;inset:6px;border:1px solid var(--rg-c);border-radius:8px;opacity:.55;pointer-events:none}
.rg-corner{position:absolute;width:14px;height:14px;border:0 solid var(--rg-c);pointer-events:none}
.rg-tl{top:3px;left:3px;border-width:3px 0 0 3px;border-top-left-radius:9px}
.rg-tr{top:3px;right:3px;border-width:3px 3px 0 0;border-top-right-radius:9px}
.rg-bl{bottom:3px;left:3px;border-width:0 0 3px 3px;border-bottom-left-radius:9px}
.rg-br{bottom:3px;right:3px;border-width:0 3px 3px 0;border-bottom-right-radius:9px}
.rg-orb{display:grid;place-items:center;flex:none;width:clamp(58px,min(20vw,15vh),112px);height:clamp(58px,min(20vw,15vh),112px);margin-top:auto;border-radius:50%;border:2px solid var(--rg-c);background:radial-gradient(circle,color-mix(in srgb,var(--rg-c) 55%,transparent) 0%,color-mix(in srgb,var(--rg-c) 14%,transparent) 55%,transparent 72%);box-shadow:0 0 18px color-mix(in srgb,var(--rg-c) 55%,transparent),inset 0 0 14px color-mix(in srgb,var(--rg-c) 35%,transparent)}
.rg-ico{font-size:clamp(30px,min(11vw,8vh),62px);line-height:1}
.rg-div{flex:none;width:90%;height:2px;margin:2px 0;background:linear-gradient(90deg,transparent,var(--rg-c),transparent);box-shadow:0 0 8px color-mix(in srgb,var(--rg-c) 60%,transparent)}
.rg-name{font:700 clamp(12px,3.3vw,23px)/1.25 var(--font-title);text-transform:uppercase;color:#fff}
.rg-desc{align-self:stretch;margin-bottom:auto;padding:8px 7px;background:rgba(0,0,0,.34);border:1px solid rgba(255,255,255,.1);border-radius:10px;font-size:clamp(10px,2.7vw,15px);line-height:1.4}
.rg-a{--rg-c:var(--lime);--rg-bg:linear-gradient(180deg,#1f4d32 0%,#12301d 100%)}
.rg-b{--rg-c:var(--tier-rare);--rg-bg:linear-gradient(180deg,#18323d 0%,#101820 100%)}
.rg-c{--rg-c:var(--gold);--rg-bg:linear-gradient(180deg,#59421b 0%,#241b10 100%)}
.rg-d{--rg-c:#94a3b8;--rg-bg:linear-gradient(180deg,#2d333b 0%,#14171b 100%)}
.rg-d .rg-card-front::before{content:'';position:absolute;top:0;right:0;width:52px;height:52px;background:repeating-linear-gradient(45deg,rgba(148,163,184,.32) 0 5px,transparent 5px 11px);clip-path:polygon(0 0,100% 0,100% 100%);pointer-events:none}
.rg-c .rg-card-front::after{content:'';position:absolute;z-index:2;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.15) 45%,rgba(255,243,176,.55) 50%,rgba(255,211,77,.2) 55%,transparent 65%) no-repeat;background-size:260% 100%;background-position:130% 0;animation:rgShimmer 2.8s ease-in-out var(--shine) infinite}
.rg-secret .rg-card-front{--rg-c:var(--tier-epic);border-color:transparent;background:linear-gradient(180deg,#32194f,#12081f) padding-box,linear-gradient(90deg,#ff5f6d,#ffb347,#f4e04d,#5ee7a8,#5ec8ff,#c58bff,#ff5f6d) border-box;background-size:100% 100%,300% 100%;animation:rgRainbow 4s linear infinite}
.rg-secret .rg-card-front::after{animation-duration:1.8s}
.rg-reroll{padding:11px 24px;border-radius:12px;background:linear-gradient(180deg,#ffe58a,var(--gold));box-shadow:0 4px 0 var(--gold-d);color:#3a2800;font:700 14px var(--font-ui);letter-spacing:.06em}
.rg-reroll:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 var(--gold-d)}
.rg-reroll:disabled{opacity:.45}
.rg-banner{position:fixed;left:50%;top:38%;z-index:100000;width:max-content;max-width:90vw;padding:10px 22px;border:2px solid var(--gold);border-radius:14px;background:rgba(8,23,15,.86);box-shadow:0 0 24px rgba(255,211,77,.6);color:#fff7c2;font:700 clamp(18px,5vw,28px) var(--font-title);text-transform:uppercase;text-align:center;text-shadow:0 0 12px var(--gold);pointer-events:none;animation:rgBanner 1.6s ease both}
.rg-badge{display:flex;align-items:center;padding:0 10px;min-height:36px;white-space:nowrap;background:rgba(8,23,15,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:2px solid rgba(255,211,77,.5);border-radius:12px;color:var(--gold);font:700 13px var(--font-ui)}
@keyframes rgFlip{from{transform:rotateY(0deg)}to{transform:rotateY(180deg)}}
@keyframes rgShimmer{0%{background-position:130% 0}55%,100%{background-position:-30% 0}}
@keyframes rgRainbow{to{background-position:0 0,300% 0}}
@keyframes rgBanner{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}25%,70%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-70%) scale(1.05)}}
@media (hover:hover){.rg-card:hover{transform:translateY(-8px) scale(1.025)}}
@media (prefers-reduced-motion:reduce){.rg-banner{animation:none!important;transform:translate(-50%,-50%)}}
@media (max-height:520px){
.rg-overlay{padding-top:calc(var(--safe-t) + 6px);padding-bottom:calc(var(--safe-b) + 8px)}
.rg-box{gap:6px}.rg-title{font-size:17px}.rg-sub{display:none}
.rg-card{height:min(245px,calc(100vh - 96px - var(--safe-t) - var(--safe-b)))}
.rg-card-front{gap:3px;padding:10px 9px}.rg-orb{width:48px;height:48px}.rg-ico{font-size:26px}.rg-name{font-size:13px}.rg-div{margin:0}.rg-desc{font-size:10px;padding:4px 6px}
.rg-reroll{padding:7px 18px;font-size:12px}
#lobbyScreen .bottom-bar>#rgModeWrap{gap:6px;margin-bottom:2px}
#lobbyScreen .rg-mode-btn{min-height:28px;padding:3px 12px;font-size:11px}}
`;
  document.head.appendChild(style);

  /* ---------- UI ---------- */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const ICONS = { 8: '💰', 9: '🦘', 10: '🆘', 24: '🛡️', 25: '7️⃣', 6: '🧹', 7: '😤', 12: '⚡', 14: '📚', 27: '🎓', 28: '🦅', 30: '🪽', 11: '👑', 13: '🎖️', 16: '🚀', 18: '💎', 20: '⏳', 21: '🙆', 22: '❓', 26: '🍃', 1: '🙅', 2: '🐢', 3: '💸', 4: '🧾', 5: '🌩️', 15: '🤑', 17: '☠️', 19: '✂️', 23: '🪙', 29: '🍀' };
  const overlay = el('div', 'rg-overlay');
  overlay.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.body.appendChild(overlay);
  let banner = null, badge = null;
  function center(msg) {
    banner?.remove();
    banner = el('div', 'rg-banner', msg);
    document.body.appendChild(banner);
    const b = banner; setTimeout(() => b.remove(), 1600);
  }
  function showBadge() {   // huy hiệu 🃏 n/10 trên HUD
    if (!badge) {
      badge = el('div', 'rg-badge');
      (document.querySelector('#gameScreen .hud-left') || document.querySelector('#gameScreen .hud') || document.getElementById('gameScreen'))?.appendChild(badge);
    }
    badge.textContent = `🃏 ${S.picks}/10`;
  }
  function makeCard(c, i) {
    const flip = 0.08 + i * 0.1;
    const card = el('button', `rg-card rg-${c.g.toLowerCase()}${c.id === 22 ? ' rg-c rg-secret' : ''}`);
    card.type = 'button';
    card.setAttribute('aria-label', `${GROUP[c.g][0]}: ${c.name}. ${c.desc}`);
    card.style.cssText = `--pop:${i * 0.08}s;--flip:${flip}s;--shine:${flip + 0.45}s`;
    const inner = el('span', 'rg-card-inner'), back = el('span', 'rg-card-back'), front = el('span', 'rg-card-front');
    const gem = el('span'); gem.appendChild(el('b', '', '🃏')); back.appendChild(gem);
    const orb = el('span', 'rg-orb'); orb.appendChild(el('span', 'rg-ico', ICONS[c.id]));
    front.append(el('span', 'rg-frame'), ...['tl', 'tr', 'bl', 'br'].map((k) => el('span', `rg-corner rg-${k}`)),
      el('span', 'rg-tier', GROUP[c.g][0]), orb, el('b', 'rg-name', c.name), el('span', 'rg-div'), el('span', 'rg-desc', c.desc));
    inner.append(back, front); card.appendChild(inner);
    return card;
  }
  function openPicker(mark, reroll) {
    if (!S || GB.state !== 'running' || (S.choosing && !reroll)) return;
    S.choosing = true; X.setPaused(true); showBadge();
    const openedAt = performance.now(), ready = (ms) => performance.now() - openedAt >= ms;
    const box = el('div', 'rg-box'), row = el('div', 'rg-row');
    draw3(mark).forEach((c, i) => {
      const card = makeCard(c, i);
      card.onclick = () => ready(530 + i * 100) && choose(c);   // khóa đến khi chính lá đó lật xong (≥ 450ms)
      row.appendChild(card);
    });
    const rr = el('button', 'rg-reroll', `🎲 ĐỔI BÀI (CÒN ${S.rerolls}/2)`);
    rr.type = 'button';
    rr.disabled = S.rerolls <= 0;
    rr.onclick = () => { if (ready(450) && S.rerolls > 0) { S.rerolls--; openPicker(mark, true); } };
    box.append(el('h3', 'rg-title', `Chọn 1 trong 3 thẻ (Lượt ${S.picks + 1}/10)`), el('p', 'rg-sub', 'Chọn xong bạn được bất tử 0.8s'), row, rr);
    overlay.textContent = '';
    overlay.appendChild(box);
    overlay.classList.add('rg-open');
  }
  function closePicker() { overlay.classList.remove('rg-open'); if (S) S.choosing = false; }
  function choose(card) {
    if (!S || !S.choosing) return;
    closePicker();
    S.picks++;
    S.owned[card.id] = (S.owned[card.id] || 0) + 1;
    showBadge();
    X.setPaused(false);
    card.apply();
    S.inv = Math.max(S.inv, S.t + 0.8);
    say(`🃏 ${card.name}`);
    GB.updateHud();
  }

  /* ---------- Hiệu ứng định kỳ ---------- */
  const EFFECTS = {
    broom() { X.throwBroom(); S.delayed.push({ at: S.t + 0.25, fn: X.throwBroom }); },
    words() { [0.2, 0.75, 1.35].forEach((k) => S.waves.push({ x0: GB.player.x + GB.player.width * 0.8, y0: GB.groundY - GB.player.height * k, travel: 0 })); },
    integral() { S.integral = S.t + 4; center('∫ f(x)dx'); },
    haki() { X.haki(); },
    march() { X.march(); }
  };
  const knockWhere = (test) => GB.obstacles.slice().forEach((o) => {
    if (o.type !== 'trampoline' && o.type !== 'scaffold' && o.x < GB.width && test(o)) H().knock(o);
  });

  /* ---------- Vòng đời (game.js gọi) ---------- */
  function cleanup() {
    if (!S) return;
    if (S.choosing) X.setPaused(false);
    closePicker();
    badge?.remove(); badge = null;
    if (S.swapUntil) X.swapBack();
    S = null;
  }
  const api = window.Roguelike = {
    get active() { return !!S; },
    get choosing() { return !!S && S.choosing; },
    beforeRun(mode) {
      cleanup();
      lastRogue = false;
      if (!wanted || mode !== 'score' || GB.racingMode || GB.clanWarMode || window.gameRand !== Math.random) return;
      S = fresh();   // Pet và Vật phẩm hỗ trợ hoạt động như chế độ Cổ điển
    },
    onRunStart() { if (S) openPicker(0); },
    onMapMark(mark) { if (S && S.picks < 10 && MARKS.includes(mark)) openPicker(mark); },
    abort: cleanup,

    update(dt) {
      if (!S || GB.state !== 'running') return;
      S.t += dt;
      syncCoinX2();
      // Theo dõi chiêu: bắt đầu → tiêu lượt buff; kết thúc → chỉnh hồi chiêu
      const on = X.skillOn();
      if (on && !S.skillOn) {
        S.rageNow = S.rage > 0; if (S.rageNow) S.rage--;
        S.next15Now = S.next15; S.next15 = false;
      } else if (!on && S.skillOn) {
        X.scaleCooldowns(S.cd * (S.rageNow ? 0.64 : 1) * (S.next15Now ? 0.85 : 1), S.cdFlat);
        if (S.rageNow && S.rage === 0) S.durAdd += 3.6;
        if (S.owned[16] || S.owned[17]) S.inv = Math.max(S.inv, S.t + 0.6);
        S.rageNow = S.next15Now = false;
      }
      S.skillOn = on;

      for (const [key, t] of Object.entries(S.timers)) if ((t.left -= dt) <= 0) { t.left += t.every; EFFECTS[key](); }
      S.delayed = S.delayed.filter((d) => (S.t < d.at ? true : (d.fn(), false)));
      X.marchStep(dt);

      if (S.t < S.integral) X.integralStep();   // #27: ∫f(x)dx của Phát
      S.waves.forEach((w) => {   // #14
        w.travel += 420 * dt;
        if (w.travel >= 360) return;
        const wx = w.x0 + w.travel, wy = w.y0 - Math.sin(Math.min(1, w.travel / 360) * Math.PI) * 20;
        knockWhere((o) => o.x < wx + 80 && o.x + o.w > wx - 20 && o.y < wy + 16 && o.y + o.h > wy - 16);
      });
      S.waves = S.waves.filter((w) => w.travel < 360);
      if (S.owned[20] && S.t >= S.slowNext) { S.slowUntil = S.t + 36; S.slowNext = S.t + 96; }
      if (S.swapUntil && S.t >= S.swapUntil) { S.swapUntil = 0; X.swapBack(); S.inv = S.t + 0.8; }
    },
    draw(ctx) {
      if (!S) return;
      if (S.t < S.integral) X.integralDraw();
      X.marchDraw();
      ctx.save();
      const tier = GB.score >= 5000 ? 2 : GB.score >= 3000 ? 1 : 0;
      const scale = tier === 2 ? 1.5 : tier === 1 ? 1.25 : 1;
      S.waves.forEach((w) => {   // #14: VFX giống Triều
        const t = Math.min(1, w.travel / 360), z = (0.45 + t * 1.05) * scale;
        ctx.save();
        ctx.globalAlpha = 1 - t * 0.55;
        ctx.translate(w.x0 + w.travel, w.y0 - Math.sin(t * Math.PI) * 20);
        ctx.scale(z, z);
        ctx.font = '900 23px sans-serif'; ctx.textAlign = 'left';
        const glowC = tier === 2 ? '#ff5a16' : tier === 1 ? '#ff9d00' : '#168cff';
        const glowB = tier === 2 ? 20 : 12;
        ctx.strokeStyle = tier === 2 ? '#ffe34d' : tier === 1 ? '#ff7b00' : '#1676d2';
        ctx.lineWidth = 5; ctx.shadowColor = glowC; ctx.shadowBlur = glowB; ctx.strokeText('VUA LÝ THUYẾT', 0, 0); ctx.shadowBlur = 0;
        ctx.fillStyle = tier === 2 ? '#ff4b16' : tier === 1 ? '#ffe52e' : '#ffffff';
        ctx.fillText('VUA LÝ THUYẾT', 0, 0);
        ctx.restore();
      });
      ctx.restore();
    },

    /* ---------- Chỉ số game.js đọc ---------- */
    extraJumps: () => (S ? S.jumps - (S.t < S.jumpLockUntil ? 1 : 0) : 0),
    duration: (v) => (S && v > 0 ? Math.max(1, Math.round((v * S.dur + S.durAdd) * 10) / 10) : v),
    invulnerable: () => !!S && S.t < S.inv,
    slowing: () => !!S && S.t < S.slowUntil,
    scoreMul: () => (S ? S.t < S.x2Run ? 2 : 1 : 1),
    speedBoost(v) {
      if (!S) return v;
      const skill = (S.owned[16] || S.owned[17]) && X.skillOn();
      if (!skill && S.t >= S.x2Run) return v;
      const base = X.baseSpeed || v;
      return Math.max(v, Math.min(skill ? 1200 : 1150, base * 2));   // ×2 trên tốc độ gốc, không nhân chồng
    },

    /* ---------- #22 rồi #21: chặn cái chết khi đã hết Giáp ---------- */
    tryRevive(pit) {
      if (!S) return false;
      if (S.owned[22] && !S.used22) {
        S.used22 = true;
        if (S.swapUntil) X.swapBack();
        fullArmorPlus();
        X.swap('phatgoku'); X.awakenGoku(30);
        S.swapUntil = S.t + 30;
        center('BẢN NĂNG VÔ CỰC!');
      } else if (S.owned[21] && !S.used21) {
        S.used21 = true;
        pay(X.charKey === 'ongduy' ? 500 : 1000);
        center('Chan pa gật đầu!');
      } else return false;
      const p = GB.player;
      H().pits().forEach((w) => { if (w.x < p.x + 350 && w.x + w.w > p.x - 40) H().fillPit(w); });
      knockWhere((o) => o.x < p.x + 350);
      if (pit) { pit.absorbed = true; p.velocityY = -p.jumpPower * 0.95; p.onGround = false; }
      H().afterRevive();
      S.inv = S.t + 1.5;
      S.revives++;
      return true;
    },

    countRevive() { if (S) S.revives++; },   // Pet hồi sinh (game.js gọi)

    /* ---------- Kết thúc trận & BXH riêng ---------- */
    finishRun(score) {
      if (!S) return;
      syncCoinX2(); GB.saveEconomy();
      X.onRgStats?.(score, S.revives);
      cleanup();
      lastRogue = true;
      if (score > rgBest()) try { localStorage.setItem('duyRgBest', String(score)); } catch (_) {}
      submit(score);
    },
    decorateGameOver(node) { if (lastRogue) node.textContent = `KỶ LỤC THẺ BÀI: ${GB.formatScore(rgBest())}`; }
  };

  const rgBest = () => { try { return Number(localStorage.getItem('duyRgBest')) || 0; } catch (_) { return 0; } };
  function submit(score) {
    if (!GB.lbDb || score <= 0) return;
    const data = { name: GB.lbPlayerName(), score, character: GB.charName(GB.selectedCharacter), avatar: GB.currentAvatar(), updatedAt: firebase.database.ServerValue.TIMESTAMP };
    GB.lbDb.ref(`leaderboard_roguelike/${GB.lbUid}`)
      .transaction((cur) => (cur && Number(cur.score) >= score ? undefined : data))
      .catch((e) => console.warn('Không đẩy được điểm Thẻ Bài:', e));
  }

  /* ---------- Nút chế độ ở sảnh: hàng riêng phía trên nút CHƠI ---------- */
  const bottom = document.querySelector('#lobbyScreen .bottom-bar');
  if (bottom) {
    const wrap = el('div');
    wrap.id = 'rgModeWrap';
    const btns = [['🏃 CỔ ĐIỂN', false], ['🃏 THẺ BÀI', true]].map(([text, value]) => {
      const b = el('button', 'rg-mode-btn');
      b.type = 'button'; b.textContent = text;
      b.onclick = (e) => { e.stopPropagation(); wanted = value; try { localStorage.setItem('duyRgMode', wanted ? '1' : '0'); } catch (_) {} label(); };
      wrap.appendChild(b); return [b, value];
    });
    const label = () => btns.forEach(([b, value]) => { b.classList.toggle('rg-on', wanted === value); b.setAttribute('aria-pressed', String(wanted === value)); });
    label(); bottom.prepend(wrap);
  }

  /* ---------- 2 tab trong #leaderboardModal (dùng .tabs / .tab có sẵn) ---------- */
  const list = document.getElementById('lbList');
  if (list) {
    const bar = el('div', 'tabs'), rgList = el('div', list.className || 'lb-list');
    const tabs = ['Cổ Điển', 'Thẻ Bài'].map((name, i) => {
      const b = el('button', 'tab', name);
      b.type = 'button'; b.onclick = () => show(i); bar.appendChild(b); return b;
    });
    const note = (msg) => { rgList.textContent = ''; rgList.appendChild(el('p', 'lb-empty', msg)); };
    function load() {
      note('Đang tải...');
      if (!GB.lbDb) return note('Chưa kết nối được Firebase.');
      GB.lbDb.ref('leaderboard_roguelike').orderByChild('score').limitToLast(15).once('value').then((snap) => {
        const rows = []; snap.forEach((c) => { rows.push({ id: c.key, ...c.val() }); });
        if (!rows.length) return note('Chưa có ai. Hãy lập kỷ lục đầu tiên!');
        rgList.textContent = '';
        rows.reverse().forEach((r, i) => {
          const item = el('div', `lb-row${i < 3 ? ` is-top${i + 1}` : ''}${r.id === GB.lbUid ? ' is-me' : ''}`);
          const av = el('span', 'lb-avatar'), img = el('img'), info = el('div', 'lb-info');
          img.alt = ''; img.src = GB.avatarSrcOf(GB.isAvatarValid(r.avatar) ? r.avatar : 'duy'); av.appendChild(img);
          info.append(el('strong', '', String(r.name).slice(0, 16)), el('small', '', String(r.character || 'Duy')));
          item.append(el('span', 'lb-rank px', String(i + 1)), av, info, el('span', 'lb-score px', Number(r.score).toLocaleString('vi-VN')));
          rgList.appendChild(item);
        });
      }).catch(() => note('Không tải được (kiểm tra Firebase Rules).'));
    }
    function show(i) {
      tabs.forEach((b, k) => b.classList.toggle('is-selected', k === i));
      list.style.display = i ? 'none' : ''; rgList.style.display = i ? '' : 'none';
      if (i) load();
    }
    list.before(bar); list.after(rgList); show(0);
    document.getElementById('lbNameSave')?.addEventListener('click', () => setTimeout(() => {
      const ref = GB.lbDb?.ref(`leaderboard_roguelike/${GB.lbUid}`);
      ref?.once('value').then((snap) => { if (snap.exists()) ref.update({ name: GB.lbPlayerName() }); });
    }, 0));
  }
})();
