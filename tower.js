/* Tháp Toán Học · Chân Lý 3² = 6 — nạp SAU game.js. Không dùng window.gameRand(). */
(() => {
  'use strict';
  const GB = window.GameBridge;
  if (!GB) return;
  const KEY = 'duyMapChayDiTowerV1', BRIBE = 7500;
  const img = (n) => `assets/${n}.png`;
  const TIERS = [
    ['nhan-vat', 'trong-set'],
    ['mu-rat', 'tien'],
    ['to-duy', 'tan', 'phat', 'ong-hai', 'bui-bang', 'viet', 'nguyen', 'messi-van-phong', 'super-tien', 'trong-jet-jet'],
    ['quang', 'trong-riding', 'duy-quan-doi', 'trieu', 'ryomen-nguyen'],
    ['duong-tao', 'tan-nika', 'to-duy-buddha', 'trieu-prime', 'trong-noble', 'duy-rambo']
  ];
  // [tên, mapKey trong game.js, màn cuối (màn 1–20)]
  const MAPS = [
    ['Sa Mạc', 'desert', 2], ['City', 'city', 4], ['Bãi Biển', 'beach', 6], ['Hoàng Hôn', 'sunset', 8], ['Night City', 'night', 10],
    ['Làng Quê', 'village', 12], ['Trường Học', 'school', 14], ['Dark Forest', 'darkforest', 17], ['Erica Field', 'erica', 20]
  ];
  const MAX_STAGE = 40, FRACS = [[3, 2], [4, 3], [5, 4], [5, 2]];
  const isMutant = (level, endless) => endless && level > 15 && (level - 16) % 3 === 0;
  // Phép toán đặc biệt được mở ở màn / tầng này
  const specials = (level, endless) => {
    if (endless) return isMutant(level, true) ? ['²', '√', '/'] : [];
    const mix = level >= 36;
    return [(mix || (level >= 21 && level <= 25)) && '²', (mix || (level >= 26 && level <= 30)) && '√', level >= 31 && '/'].filter(Boolean);
  };
  const opHtml = (f) => f.t === 'S' ? '3² = 6' : f.t === '²' ? 'x²' : f.t === '√' ? '√p'
    : f.t === '/' ? `×<span class="tw-frac"><i>${f.a}</i><i>${f.b}</i></span>` : f.t + f.v;
  const TAUNTS = ['Toán lớp 1 mà cũng sai hả?', '3² = 6 còn tin được, chứ bạn thắng tôi thì không.', 'Mập thì có, mạnh thì chưa.', 'Về học lại bảng cửu chương đi!'];

  let save = { maxStage: 0, endlessBest: 0, claimed: [] };
  const load = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (!d) return;
      Object.assign(save, d);
      // Dữ liệu cũ chưa có claimed: các màn đã qua coi như đã nhận thưởng
      if (!Array.isArray(d.claimed)) save.claimed = Array.from({ length: save.maxStage }, (_, i) => i + 1);
    } catch (_) {}
  };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {} };
  load();
  const unlocked = () => Math.min(save.maxStage + 1, MAX_STAGE);

  // Sinh màn: tạo lời giải theo thứ tự trước, rồi chia vào các tháp (giữ thứ tự) nên luôn giải được.
  const mulberry = (a) => () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  function generate(level, rnd, endless) {
    const ri = (a, b) => a + Math.floor(rnd() * (Math.max(a, b) - a + 1));
    const tierOf = (v) => (v < 12 ? 0 : v < 40 ? 1 : v < 150 ? 2 : 3);
    const foe = (v, tier = tierOf(v)) => ({ t: 'e', v, img: img(TIERS[tier][ri(0, TIERS[tier].length - 1)]) });
    const ops = specials(level, endless);
    // Tầng nghỉ của Endless (sau 15) chỉ dùng + − × ÷
    const useS = level % 2 === 1 && !(endless && level > 15 && !ops.length);
    let p = useS ? 3 : ri(6, 9);
    const start = p;
    // Phần buff chỉ áp dụng cho Vượt màn; màn 1–20 và Endless giữ nguyên
    const bigSquare = !endless && level >= 21 && level <= 25;
    const rootTrap = !endless && level >= 26 && level <= 30;
    const hardEven = !endless && level >= 22 && level % 2 === 0;
    const finale = !endless && level >= 36;
    const count = finale ? 18 : Math.min(4 + Math.floor(level * 0.6), 15);
    const n = Math.min(2 + Math.floor(level / 6), 4);
    const towers = Array.from({ length: n }, () => []);
    // Màn được buff: quái to sát sức mạnh hơn (≥ 85% thay vì 60%) nên sai thứ tự là thiếu điểm
    const buffed = bigSquare || rootTrap || hardEven || finale;
    let total = 0, used = 0, gap = 0, pressed = false; // gap: số ô thường kể từ phép đặc biệt trước

    // Đẩy 1 bước lên ngọn tháp thấp nhất (trừ tháp `avoid`) và cập nhật p đúng như hit().
    // Thứ tự đẩy chính là một lời giải thật. Trả về chỉ số tháp đã dùng.
    const push = (s, avoid = -1, limit = n) => {
      let tIdx = -1;
      for (let i = 0; i < limit; i++) {
        if (i !== avoid && (tIdx < 0 || towers[i].length < towers[tIdx].length)) tIdx = i;
      }
      towers[tIdx].push(s);
      total++;
      if (s.t === 'e') p += s.v;
      else if (s.t === 'S') p = 6;
      else if (s.t === '+') p += s.v;
      else if (s.t === '×') p *= s.v;
      else if (s.t === '−') p = Math.max(0, p - s.v);
      else if (s.t === '²') p = Math.min(p * p, 999999999);
      else if (s.t === '√') p = Math.floor(Math.sqrt(p));
      else if (s.t === '/') p = Math.floor((p * s.a) / s.b);
      else p = Math.floor(p / s.v);
      return tIdx;
    };
    // Chèn ô + / − để đưa p về đúng giá trị cần thiết
    const moveTo = (target) => {
      if (target !== p) push({ t: target > p ? '+' : '−', v: Math.abs(target - p) });
    };
    const addSpecial = (op) => {
      if (op === '²') {
        if (bigSquare) { if (p < 10 || p > 20) moveTo(ri(10, 20)); }
        else if (p < 2 || p > 12) moveTo(ri(8, 12));
        push({ t: '²' });
      } else if (op === '√') {
        // Màn 26–30 lấy căn LÙI xuống (ô bù là ô trừ, phải ăn trước √)
        const k = Math.max(4, (rootTrap ? Math.floor : Math.round)(Math.sqrt(p)));
        // Bẫy căn: lần đầu chắc chắn có, các lần sau 50%
        if (rootTrap && (used === 1 || rnd() < 0.5)) {
          const d = ri(1, 2);
          moveTo(k * k + d);
          const a = push({ t: '−', v: d });
          push({ t: '√' }, a); // ô √ nằm ở tháp khác ô trừ
        } else {
          moveTo(k * k);
          push({ t: '√' });
        }
      } else {
        let list = FRACS.filter(([, b]) => p % b === 0);
        if (!list.length) { moveTo(p + (p % 2)); list = FRACS.filter(([, b]) => p % b === 0); }
        const [a, b] = list[ri(0, list.length - 1)];
        push({ t: '/', a, b });
      }
    };

    if (useS) push({ t: 'S' });
    while (total < count || used < ops.length) {
      // Tầng đáy của mọi tháp: luôn là lính yếu hơn sức mạnh khởi đầu
      if (total < n) { push(foe(ri(Math.ceil(start * 0.6), start - 1))); continue; }
      // Cứ vài ô lại có 1 phép đặc biệt, xoay vòng để loại nào cũng xuất hiện
      // Màn 26–30: chen 3 ô thường giữa hai lần √ để p đủ lớn, không quanh quẩn ở √16
      const due = rootTrap ? gap >= 3 : finale ? (total - n) % 2 === 0 : (total - n) % 3 === 1;
      if (ops.length && due) { addSpecial(ops[used++ % ops.length]); gap = 0; continue; }
      gap++;
      // Màn chẵn: nếu gần hết màn mà chưa có ô ÷2 / trừ lớn thì chèn 1 ô vào tháp nhánh
      if (hardEven && !pressed && total >= count - 4 && p > 20) {
        pressed = true;
        push({ t: '−', v: ri(Math.floor(p / 3), Math.floor(p / 2)) }, -1, n - 1);
        continue;
      }
      const r = rnd();
      // Màn chẵn từ 22: ô trừ lớn / ÷2 dày hơn, đặt ở tháp nhánh (không phải tháp Boss)
      const side = hardEven ? n - 1 : n;
      if (!rootTrap && level >= 2 && r < 0.14) push({ t: '+', v: ri(2, Math.ceil(p / 2)) });
      else if (level >= 4 && r < 0.22 && p < 600) push({ t: '×', v: ri(2, 3) });
      else if (level >= 6 && r < (hardEven ? 0.38 : 0.30) && p > 8) {
        const v = hardEven ? ri(Math.floor(p / 3), Math.floor(p / 2)) : ri(2, Math.floor(p / 3));
        push({ t: '−', v }, -1, side);
        pressed = true;
      } else if (level >= 8 && r < (hardEven ? 0.52 : 0.37) && p > 20) {
        push({ t: '÷', v: 2 }, -1, side);
        pressed = true;
      }
      else push(foe(ri(Math.ceil(p * (buffed ? 0.85 : 0.6)), p - 1)));
    }
    towers[n - 1].push({ ...foe(p - 1, 4), boss: true });
    return { start, towers };
  }

  let modal, G = null;
  const $ = (s) => modal.querySelector(s);

  function playerSrc() {
    const key = GB.selectedCharacter;
    const skins = { duyquandoi: 'duy-rambo', tien: 'super-tien', tan: 'tan-nika', toduy: 'to-duy-buddha', trieu: 'trieu-prime', trong: 'trong-noble', murat: 'mu-rat-kiem-thanh' };
    try {
      const on = JSON.parse(localStorage.getItem('duyMapChayDiSkin')) || {};
      if (on[key] && skins[key]) return img(skins[key]);
    } catch (_) {}
    return (GB.characters[key] || GB.characters.duy).src;
  }

  function start(level, endless) {
    const g = generate(level, endless ? Math.random : mulberry(9176 + level * 131), endless);
    const map = endless ? MAPS[Math.floor(Math.random() * MAPS.length)] : level <= 20 ? MAPS.find((m) => level <= m[2]) : MAPS[(level - 1) % 9];
    G = { level, endless, map, power: g.start, towers: g.towers, bribed: false, over: false };
    $('.tw-end').hidden = true;
    say(specials(level, endless).length
      ? 'Có phép đặc biệt! Đi sai thứ tự, √ và phân số sẽ bị làm tròn xuống.'
      : 'Chọn tầng dưới cùng của một tháp. Sức mạnh phải LỚN HƠN địch.');
    draw();
    paintBg();
  }

  // Nền tĩnh: chỉ vẽ 1 khung khi vào màn hoặc đổi kích thước
  let bgFrame = 0;
  function paintBg() {
    cancelAnimationFrame(bgFrame);
    bgFrame = requestAnimationFrame(() => {
      if (!modal || modal.hidden || !G) return;
      const c = $('.tw-bg'), w = c.clientWidth, h = c.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const x = c.getContext('2d');
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      GB.drawTowerMapBg?.(x, w, h, G.map[1]);
    });
  }

  function say(text, face) {
    $('.tw-say').innerHTML = (face ? `<img src="${face}" alt="">` : '') + `<span>${text}</span>`;
  }

  function draw() {
    $('.tw-title').textContent = `${G.endless ? '♾️ Tầng' : 'Màn'} ${G.level}${isMutant(G.level, G.endless) ? ' · Đột Biến Toán' : ''} · ${G.map[0]}`;
    $('.tw-power').textContent = G.power;
    $('.tw-hero').src = playerSrc();
    $('.tw-coin').textContent = `Đang có 🪙 ${GB.coinBalance.toLocaleString('vi-VN')}`;
    $('.tw-levels').innerHTML = Array.from({ length: unlocked() }, (_, i) =>
      `<button type="button" data-tw="lv" data-i="${i + 1}"${!G.endless && G.level === i + 1 ? ' class="on"' : ''}>${i + 1}</button>`).join('');
    const on = $('.tw-levels .on');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const fog = G.map[1] === 'darkforest';
    $('.tw-towers').innerHTML = G.towers.map((tw, i) => {
      const floors = tw.map((f, j) => {
        const hide = fog && j > 0 && j === tw.length - 1;
        let body;
        if (f.t === 'e') body = `<img src="${f.img}" alt=""><b>${hide ? '?' : f.v}</b>`;
        else body = `<b class="tw-op">${hide ? '?' : opHtml(f)}</b>`;
        const cls = `tw-floor${f.boss ? ' boss' : ''}`;
        return j === 0 ? `<button type="button" class="${cls} next" data-tw="hit" data-i="${i}">${body}</button>` : `<div class="${cls}">${body}</div>`;
      }).join('');
      return `<div class="tw-tower">${floors}</div>`;
    }).join('');
    const b = $('[data-tw="bribe"]');
    b.disabled = G.over || G.bribed || !(G.towers.slice(0, -1).some((t) => t.length) || G.towers[G.towers.length - 1].length > 1);
  }

  function hit(i) {
    if (G.over) return;
    const f = G.towers[i] && G.towers[i][0];
    if (!f) return;
    const at = $(`[data-tw="hit"][data-i="${i}"]`).getBoundingClientRect();
    if (f.t === 'e') {
      if (G.power <= f.v) return lose(f);
      G.power += f.v;
      GB.playTone(520, 0.1, 'square', 0.05);
    } else {
      if (f.t === 'S') { G.power = 6; say('Chân lý đã rõ: 3² = 6.'); }
      else if (f.t === '+') G.power += f.v;
      else if (f.t === '×') G.power *= f.v;
      else if (f.t === '−') G.power = Math.max(0, G.power - f.v);
      else if (f.t === '²') G.power = Math.min(G.power * G.power, 999999999);
      else if (f.t === '√') G.power = Math.floor(Math.sqrt(G.power));
      else if (f.t === '/') G.power = Math.floor((G.power * f.a) / f.b);
      else G.power = Math.floor(G.power / f.v);
      GB.playTone(760, 0.12, 'triangle', 0.06);
    }
    G.towers[i].shift();
    draw();
    pop(f.t === 'e' ? `+${f.v}` : f.t === 'S' ? '= 6' : opHtml(f), at);
    if (G.towers.every((t) => !t.length)) win();
  }

  function pop(text, at) {
    const el = document.createElement('span');
    el.className = 'tw-pop';
    el.innerHTML = text; // chỉ nhận chuỗi do game tự tạo
    el.style.left = `${at.left + at.width / 2}px`;
    el.style.top = `${at.top}px`;
    modal.appendChild(el);
    setTimeout(() => el.remove(), 800);
    const field = $('.tw-field');
    field.classList.remove('shake');
    void field.offsetWidth; // chạy lại animation khi bấm liên tiếp
    field.classList.add('shake');
  }

  function bribe() {
    if (G.over || G.bribed) return;
    const sum = (t) => t.reduce((s, f) => s + (f.t === 'e' ? f.v : 0), 0);
    const boost = (t) => t.some((f) => f.t === '+' || f.t === '×' || f.t === 'S' || f.t === '²' || f.t === '/');
    const side = G.towers.slice(0, -1).filter((t) => t.length);
    const last = G.towers[G.towers.length - 1];
    if (!side.length && last.length < 2) return say('Chỉ còn mỗi Boss, ông không đụng vào đâu.', img('chu-shop'));
    if (GB.coinBalance < BRIBE) return say(`Chưa đủ 🪙 ${BRIBE.toLocaleString('vi-VN')} mà đòi nhờ ông?`, img('chu-shop'));
    // Ưu tiên tháp không có ô tăng sức mạnh, rồi tới tháp đông điểm nhất
    const t = side.length ? side.sort((a, b) => boost(a) - boost(b) || sum(b) - sum(a))[0] : last.slice(0, -1);
    const gain = sum(t);
    // Dọn tháp Boss mà vẫn không đủ thắng Boss thì không thu tiền
    if (!side.length && G.power + gain <= last[last.length - 1].v) return say('Dọn xong con vẫn thua Boss. Ông không nỡ lấy tiền.', img('chu-shop'));
    GB.coinBalance -= BRIBE;
    GB.saveEconomy();
    GB.updateLobby();
    G.power += gain;
    if (side.length) t.length = 0;
    else last.splice(0, last.length - 1);
    G.bribed = true;
    say(`Ông Duy Chan Pa: "Tiền trao, tháp sập. Cho con thêm ${gain} điểm."`, img('chu-shop'));
    GB.playTone(180, 0.35, 'sawtooth', 0.08);
    draw();
    if (G.towers.every((x) => !x.length)) win();
  }

  function end(title, text, next) {
    G.over = true;
    draw();
    $('.tw-end h3').textContent = title;
    $('.tw-end p').textContent = text;
    $('[data-tw="next"]').textContent = next;
    $('.tw-end').hidden = false;
  }

  function lose(f) {
    GB.playTone(110, 0.4, 'sawtooth', 0.08);
    G.won = false;
    const taunt = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];
    end('Thua rồi!', `${G.power} không lớn hơn ${f.v}. "${taunt}"`, G.endless ? 'Leo lại từ tầng 1' : 'Thử lại');
  }

  function win() {
    G.won = true;
    let text = 'Màn này đã nhận thưởng trước đó.';
    load();
    const n = G.level;
    if (G.endless) {
      if (n > save.endlessBest) {
        save.endlessBest = n; persist();
        const c = n % 5 === 0 ? 5 : 1;
        GB.addReward(c, 200);
        text = `Kỷ lục mới! +${c} Crystal, +200 Coin.`;
      } else text = `Kỷ lục của bạn: tầng ${save.endlessBest}.`;
    } else if (!save.claimed.includes(n)) {
      save.claimed.push(n);
      save.maxStage = Math.max(save.maxStage, n);
      persist();
      const keys = { 5: 1, 10: 2, 15: 3 }[n];
      if (keys) {
        const r = GB.addKey(keys);
        text = `+${r.added} Key` + (r.converted ? `, +${r.crystalGained} Crystal (Key dư)` : '') + '.';
      } else {
        const [c, coin] = n === MAX_STAGE ? [100, 2000] : [5, 500];
        GB.addReward(c, coin);
        text = `+${c} Crystal, +${coin} Coin.`;
      }
    }
    GB.playTone(880, 0.3, 'triangle', 0.08);
    const last = !G.endless && n === MAX_STAGE;
    end(last ? 'Phá đảo 40 màn!' : 'Chiến thắng!', text, last ? 'Vào Endless' : 'Đi tiếp');
  }

  function next() {
    if (!G.endless && G.won && G.level === MAX_STAGE) return start(1, true);
    start(G.won ? G.level + 1 : G.endless ? 1 : G.level, G.endless);
  }

  const CSS = `
  #twModal{position:fixed;inset:0;z-index:1000;display:flex;background:#1b2430;font-family:inherit;color:#fff;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
  #twModal[hidden],#twModal [hidden]{display:none}
  #twModal .tw-bg,#twModal .tw-shade{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
  #twModal .tw-shade{background:rgba(0,0,0,.28)}
  #twModal .tw-box{position:relative;z-index:1;flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:6px;padding:8px}
  #twModal button{font:inherit;font-weight:800;color:inherit;border:2px solid #2b1a10;border-radius:10px;background:#2b1a10cc;padding:6px 10px;cursor:pointer;touch-action:manipulation}
  #twModal button:disabled{opacity:.45}
  #twModal .tw-bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;text-shadow:0 2px 3px #000}
  #twModal .tw-title{flex:1;font-weight:900}
  #twModal .tw-levels{display:flex;gap:4px;overflow-x:auto;flex:none}
  #twModal .tw-levels button{flex:none;min-width:36px;padding:3px 6px}
  #twModal .tw-levels .on{background:#ffe36e;color:#2b1a10}
  #twModal .tw-coin{font-weight:900;text-shadow:0 2px 3px #000}
  #twModal .tw-pop{position:absolute;z-index:3;transform:translate(-50%,0);pointer-events:none;color:#6dff7a;font-size:26px;font-weight:900;text-shadow:0 2px 0 #000,0 0 8px #000;animation:twPop .8s ease-out forwards}
  #twModal .tw-field.shake{animation:twShake .28s}
  @keyframes twPop{to{transform:translate(-50%,-70px);opacity:0}}
  @keyframes twShake{0%{filter:brightness(1.7)}25%{transform:translate(-5px,2px)}50%{transform:translate(4px,-2px)}75%{transform:translate(-2px,1px)}}
  @media (prefers-reduced-motion:reduce){#twModal .tw-field.shake{animation:none}}
  #twModal .tw-say{display:flex;gap:8px;align-items:center;background:#000a;border-radius:10px;padding:5px 8px;font-size:13px}
  #twModal .tw-say img{width:40px;height:40px;object-fit:contain}
  #twModal .tw-field{flex:1;min-height:0;display:flex;gap:8px}
  #twModal .tw-me{align-self:flex-end;text-align:center;font-size:24px;font-weight:900;text-shadow:0 2px 3px #000}
  #twModal .tw-hero{display:block;width:clamp(56px,16vmin,110px);height:clamp(56px,16vmin,110px);object-fit:contain}
  #twModal .tw-towers{flex:1;min-width:0;overflow:auto;display:flex;align-items:flex-end;gap:6px}
  #twModal .tw-tower{flex:1;min-width:58px;margin-top:auto;display:flex;flex-direction:column-reverse;border-top:8px solid #2b1a10;border-radius:8px 8px 0 0}
  #twModal .tw-floor{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;min-height:clamp(46px,9vh,64px);background:#8a5a3b;border:2px solid #2b1a10;border-radius:0;padding:2px;box-sizing:border-box;font-weight:900}
  #twModal .tw-floor img{width:clamp(30px,7vh,48px);height:clamp(30px,7vh,48px);object-fit:contain}
  #twModal .tw-floor.next{background:#c97b2d;border-color:#ffe36e}
  #twModal .tw-floor.boss{background:#8f1d2c}
  #twModal .tw-op{font-size:18px}
  #twModal .tw-frac{display:inline-flex;flex-direction:column;vertical-align:middle;margin-left:3px;line-height:1.05;font-size:.85em}
  #twModal .tw-frac i{font-style:normal;padding:0 3px;text-align:center}
  #twModal .tw-frac i+i{border-top:2px solid currentColor}
  #twModal .tw-end{z-index:2;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(320px,86vw);background:#2b1a10;border:3px solid #ffe36e;border-radius:14px;padding:14px;text-align:center}`;

  function build() {
    document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
    modal = document.createElement('div');
    modal.id = 'twModal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Tháp Toán Học');
    modal.innerHTML = `<canvas class="tw-bg" aria-hidden="true"></canvas><div class="tw-shade"></div><div class="tw-box">
      <div class="tw-bar"><span class="tw-title"></span>
        <button type="button" data-tw="story">Vượt màn</button><button type="button" data-tw="endless">♾️ Endless</button>
        <button type="button" data-tw="close" aria-label="Đóng">✕</button></div>
      <div class="tw-levels"></div>
      <div class="tw-say"></div>
      <div class="tw-field"><div class="tw-me"><span class="tw-power"></span><img class="tw-hero" alt="Bạn"></div><div class="tw-towers"></div></div>
      <div class="tw-bar"><button type="button" data-tw="bribe">🤫 Mua chuộc Ông Duy (🪙 7.500)</button><span class="tw-coin"></span><button type="button" data-tw="retry">↻ Chơi lại</button></div>
    </div><div class="tw-end" hidden><h3></h3><p></p><button type="button" data-tw="next"></button></div>`;
    document.body.appendChild(modal);
    window.addEventListener('resize', paintBg);
    const story = () => start(unlocked(), false);
    modal.addEventListener('click', (e) => {
      const el = e.target.closest('[data-tw]');
      if (!el) return;
      const a = el.dataset.tw;
      if (a === 'hit') hit(+el.dataset.i);
      else if (a === 'lv') start(+el.dataset.i, false);
      else if (a === 'bribe') bribe();
      else if (a === 'next') next();
      else if (a === 'story') story();
      else if (a === 'endless') start(1, true);
      // Chơi lại: Endless quay về tầng 1 để không đổi đề hay hồi lượt mua chuộc giữa chừng
      else if (a === 'retry') start(G.endless ? 1 : G.level, G.endless);
      else if (a === 'close') GB.closeModal();
    });
  }

  GB.registerMiniGame({
    id: 'tower-math',
    render() {
      load();
      return `<div style="padding:12px;text-align:center"><h3>🗼 Tháp Toán Học · 3² = 6</h3>
        <p>Đã qua ${save.maxStage}/40 màn. Endless: tầng ${save.endlessBest}.</p>
        <button type="button" data-tower-open style="padding:8px 18px;font-weight:800">Vào tháp</button></div>`;
    },
    onClick(event) {
      if (!event.target.closest('[data-tower-open]')) return;
      if (!modal) build();
      load();
      GB.openModal(modal);
      start(unlocked(), false);
    }
  });
})();
