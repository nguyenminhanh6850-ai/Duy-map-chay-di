(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas');
  let ctx = canvas.getContext('2d'); // let: drawTowerMapBg đổi tạm sang canvas của Tháp Toán Học
  const stage = $('gameStage');
  const app = $('app');
  const lobbyScreen = $('lobbyScreen');
  const gameScreen = $('gameScreen');
  const playButton = $('playButton');
  const openCharactersBtn = $('openCharacters');
  const openHelpBtn = $('openHelp');
  const characterModal = $('characterModal');
  const helpModal = $('helpModal');
  const cardRow = $('cardRow');
  const achvList = $('achvList');
  const lobbyCoin = $('lobbyCoin');
  const lobbyBest = $('lobbyBest');
  const modalCoin = $('modalCoin');
  const heroSprite = $('heroSprite');
  const heroName = $('heroName');
  const heroLevel = $('heroLevel');
  const heroSkill = $('heroSkill');
  const scoreValue = $('scoreValue');
  const runCoinValue = $('runCoinValue');
  const shieldIcon = $('shieldIcon');
  const skillBar = $('skillBar');
  const skillFill = $('skillFill');
  const skillLabel = $('skillLabel');
  const toast = $('toast');
  const gameOver = $('gameOver');
  const overPanel = gameOver.querySelector('.over-panel');
  const overKicker = $('overKicker');
  const overTitle = $('overTitle');
  const overScore = $('overScore');
  const overCoin = $('overCoin');
  const overBest = $('overBest');
  const retryButton = $('retryButton');
  const backLobbyButton = $('backLobbyButton');
  const soundButton = $('soundButton');
  const soundIcon = $('soundIcon');
  const soundText = $('soundText');
  const lobbyCrystal = $('lobbyCrystal');
  const questDot = $('questDot');
  const miniKeysLabel = $('miniKeysLabel');
  const miniIcon = $('miniIcon');
  const equipStrip = $('equipStrip');
  const hudItems = $('hudItems');
  const questModal = $('questModal');
  const challengeList = $('challengeList');
  const challengeTimerEl = $('challengeTimer');
  const challengeDot = $('challengeDot');
  const challengeLock = $('challengeLock');
  const gachaModal = $('gachaModal');
  const miniModal = $('miniModal');
  const questList = $('questList');
  const questBonus = $('questBonus');
  const gachaBox = $('gachaBox');
  const gachaResults = $('gachaResults');
  const bagList = $('bagList');
  const miniBody = $('miniBody');
  const bagPane = $('bagPane');
  const shopModal = $('shopModal');
  const shopBody = $('shopBody');
  const shopBubble = $('shopBubble');

  // Khung logic của canvas được giữ gần như cố định (vật lý/chướng ngại vật dùng pixel),
  // rồi phóng to bằng CSS để lấp đầy màn hình mà không đổi độ khó.
  const LOGICAL_MIN_H = 300;
  const LOGICAL_MAX_H = 380;
  const LOGICAL_TARGET_W = 660;
  const MIN_ASPECT = 1.5;
  const MAX_ASPECT = 2.6;

  let toastTimer = 0;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  const fmt = (n) => Math.floor(n).toLocaleString('vi-VN');

  const characters = {
    duy: { name: 'Duy', src: 'assets/nhan-vat.png' },
    trong: { name: 'Trọng \"Sét\"', src: 'assets/trong-set.png' },
    murat: { name: 'Mu Rát', src: 'assets/mu-rat.png', unlock: 3333 },
    toduy: { name: 'Tô Duy', src: 'assets/to-duy.png' },
    duyquandoi: { name: 'Duy Quân đội', src: 'assets/duy-quan-doi.png' },
    trieu: { name: 'Triều', src: 'assets/trieu.png' },
    tan: { name: 'Tân', src: 'assets/tan.png' },
    phat: { name: 'Phát', src: 'assets/phat.png' },
    onghai: { name: 'Ông Hai', src: 'assets/ong-hai.png' },
    buibang: { name: 'Bùi Bằng', src: 'assets/bui-bang.png' },   // [BÙI BẰNG]
    ryomen: { name: 'Ryomen Nguyện', src: 'assets/ryomen-nguyen.png' },   // [RYOMEN]
    messi: { name: 'Messi Văn phòng', src: 'assets/messi-van-phong.png' },   // [MESSI]
    viet: { name: 'Việt', src: 'assets/viet.png' },   // [VIỆT]
    nguyen: { name: 'Nguyện', src: 'assets/nguyen.png' },   // [NGUYỆN] bản gốc, tách biệt hoàn toàn với ryomen
    supertien: { name: 'Super Tiến', src: 'assets/super-tien.png' },   // [SUPER TIẾN] V28.5
    trongjet: { name: 'Trọng Jet Jet', src: 'assets/trong-jet-jet.png' },
    tien: { name: 'Tiến', src: 'assets/tien.png' },
    quang: { name: 'Quang', src: 'assets/quang.png' },
    duongtao: { name: 'Dương Tào', src: 'assets/duong-tao.png' },
    trongriding: { name: 'Trọng Riding', src: 'assets/trong-riding.png' },
    phatgoku: { name: 'Phát Goku', src: 'assets/phat-goku-1.png' }
  };
  let selectedCharacter = 'duy';
  // [PROFILE] Avatar
  const AVATAR_KEY = 'duyMapChayDiAvatar';
  const AVATAR_SKINS = {
    duyquandoiSkin: { name: 'Duy Rambo', src: 'assets/duy-rambo.png', unlocked: () => !!owned.duyquandoiSkin },
    muratSkin:      { name: 'Mu Rát · Thiên Luân', src: 'assets/mu-rat-kiem-thanh.png', unlocked: () => tkUnlocked() },
    tanSkin:        { name: 'Tân Nika', src: 'assets/tan-nika.png', unlocked: () => !!owned.tanSkin },
    toduySkin:      { name: 'Tô Duy Buddha', src: 'assets/to-duy-buddha.png', unlocked: () => !!owned.toduySkin },
    trieuSkin:      { name: 'Triều Prime', src: 'assets/trieu-prime.png', unlocked: () => !!owned.trieuSkin },
    trongSkin:      { name: 'Trọng Noble', src: 'assets/trong-noble.png', unlocked: () => !!owned.trongSkin }
  };
  const isAvatarValid = (k) => !!(characters[k] || AVATAR_SKINS[k]);
  const isAvatarUnlocked = (k) => characters[k] ? isCharUnlocked(k) : (AVATAR_SKINS[k] ? AVATAR_SKINS[k].unlocked() : false);
  const avatarSrcOf = (k) => (AVATAR_SKINS[k] ? AVATAR_SKINS[k].src : (characters[k] || characters.duy).src);
  const avatarNameOf = (k) => (AVATAR_SKINS[k] ? AVATAR_SKINS[k].name : charName(k));
  let selectedAvatar = 'duy';
  try { const a = localStorage.getItem(AVATAR_KEY); if (a && isAvatarValid(a)) selectedAvatar = a; } catch (_) { /* storage may be disabled */ }
  function currentAvatar() { return (isAvatarValid(selectedAvatar) && isAvatarUnlocked(selectedAvatar)) ? selectedAvatar : 'duy'; }
  let sprite = new Image();
  function isMuRatUnlocked() { return best >= 3333 || score >= 3333; }
  function isCharUnlocked(key) {
    if (key === 'murat') return isMuRatUnlocked();
    if (key === 'toduy') return !!owned.toduy;
    if (key === 'duyquandoi') return !!owned.duyquandoi;
    if (key === 'trieu') return !!owned.trieu;
    if (key === 'tan') return !!owned.tan;
    if (key === 'phat') return !!owned.phat;
    if (key === 'onghai') return !!owned.onghai;
    if (key === 'tien') return !!owned.tien;
    if (key === 'quang') return !!owned.quang;
    if (key === 'duongtao') return !!owned.duongtao;
    if (key === 'buibang') return !!owned.buibang;   // [BÙI BẰNG] mở khóa từ Gacha
    if (key === 'ryomen') return !!owned.ryomen;   // [RYOMEN] mở khóa từ Gacha
    if (key === 'nguyen') return !!owned.nguyen;   // [NGUYỆN] mở khóa từ Gacha
    if (key === 'messi') return !!owned.messi;   // [MESSI] mở khóa từ Gacha
    if (key === 'viet') return !!owned.viet;   // [VIỆT] mở khóa từ Gacha
    if (key === 'trongjet') return !!owned.trongjet;
    if (key === 'supertien') return !!owned.supertien;   // [SUPER TIẾN] mở khóa từ Gacha
    if (key === 'trongriding') return !!owned.trongriding;
    if (key === 'phatgoku') return !!owned.phatgoku;
    return true;
  }
  let muRatShown = false;
  function refreshCharacterLocks() {
    const unlocked = isMuRatUnlocked();
    if (unlocked === muRatShown) return;
    muRatShown = unlocked;
    renderCharacterCards();
    if (unlocked && state === 'running') showToast('MU RÁT ĐÃ MỞ KHÓA! Vào sảnh để chọn nhân vật mới.');
  }
  function loadCharacter(key) {
    if (!isCharUnlocked(key)) return;
    if (tpCopy && state !== 'running') tpEnd();   // V26.7
    selectedCharacter = key;
    try { localStorage.setItem('duyMapChayDiChar', key); } catch (_) { /* storage may be disabled */ }
    const info = characters[key] || characters.duy;
    const nextSprite = new Image();
    nextSprite.onload = () => { sprite = nextSprite; fitCanvas(); render(); };
    nextSprite.onerror = () => console.error('Không tải được ảnh nhân vật:', info.src);
    nextSprite.src = info.src;
    updateLobby();
    renderCharacterCards();
    if (state !== 'running') render();
  }
  sprite.onload = () => fitCanvas();
  sprite.onerror = () => console.error('Không tải được ảnh nhân vật Duy: assets/nhan-vat.png');
  sprite.src = characters.duy.src;
  const canSprite = new Image();
  canSprite.onload = () => render();
  canSprite.onerror = () => console.error('Không tải được ảnh lon bia: assets/bia-333.png');
  canSprite.src = 'assets/bia-333.png';
  const busSprite = new Image();
  busSprite.onload = () => render();
  busSprite.onerror = () => console.error('Không tải được ảnh xe buýt: assets/xe-buyt.png');
  busSprite.src = 'assets/xe-buyt.png';

  let best = 0;
  try {
    const storedBest = Number(localStorage.getItem('duyMapChayDiBest') || 0);
    best = Number.isFinite(storedBest) && storedBest > 0 ? storedBest : 0;
  } catch (_) { /* local-file browsing may restrict storage */ }
  const upgradeConfig = {
    phatgoku: {
      name: 'Phát Goku',
      levels: [
        { level: 2, cost: 600, title: 'Tụ Khí Thần Tốc', desc: 'Hồi Ki 45 → 60/giây; mọi chiêu Kamehameha tốn ít hơn 15% Ki.' },
        { level: 3, cost: 1500, title: 'Cảnh Giới Thần Linh', desc: 'Bùng Nổ Ki +2,5 giây, Bản Năng Vô Cực 12 → 15 giây; lên Super Saiyan Blue chỉ cần 10 vật cản.' },
        { level: 4, cost: 2500, title: 'Chống chịu +1', desc: 'Thêm +1 Giáp bảo hộ đầu trận.' }
      ]
    },
    duy: {
      name: 'Duy',
      levels: [
        { level: 2, cost: 300, title: 'Hồi chiêu nhanh hơn', desc: 'Giảm hồi chiêu Hành quân từ 36 xuống 30 giây.' },
        { level: 3, cost: 750, title: 'Hành quân bền bỉ', desc: 'Tăng thời gian Hành quân từ 12 lên 15 giây.' },
        { level: 4, cost: 1200, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    trong: {
      name: 'Trọng “Sét”',
      levels: [
        { level: 2, cost: 300, title: 'Sét hồi nhanh', desc: 'Giảm hồi chiêu từ 40 xuống 35 giây.' },
        { level: 3, cost: 750, title: 'Sét kéo dài', desc: 'Tăng thời gian kỹ năng từ 15 lên 18 giây.' },
        { level: 4, cost: 1200, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    trongriding: {
      name: 'Trọng Riding',
      levels: [
        { level: 2, cost: 400, title: 'Sét Gầm & Chiến Mã nhanh hơn', desc: 'Hồi chiêu Sét Gầm giảm từ 29 xuống 25 giây; thời gian Gọi Chiến Mã (khi mất ngựa) giảm từ 24 xuống 20 giây. Gọi lại Chiến Mã: 50% hồi +1 Giáp.' },
        { level: 3, cost: 1000, title: 'Sét bền bỉ · Xung chấn mở rộng', desc: 'Duy trì Sét Gầm tăng từ 11 lên 14 giây; tầm xung chấn tiếp đất tăng từ 250px lên 340px.' },
        { level: 4, cost: 1600, title: 'Giáp bảo hộ +1', desc: 'Thêm +1 Giáp bảo hộ đầu trận.' }
      ]
    },
    murat: {
      name: 'Mu Rát',
      levels: [
        { level: 2, cost: 400, title: 'Lướt nhanh hơn', desc: 'Giảm hồi chiêu Lướt lướt từ 36 xuống 30 giây.' },
        { level: 3, cost: 1000, title: 'Lướt kéo dài', desc: 'Tăng thời gian Lướt lướt từ 15 lên 18 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    toduy: {
      name: 'Tô Duy',
      levels: [
        { level: 2, cost: 300, title: 'Ninja hồi nhanh', desc: 'Giảm thời gian chờ kích hoạt Ninja từ 25 xuống 22 giây.' },
        { level: 3, cost: 750, title: 'Ninja bền bỉ', desc: 'Tăng thời gian duy trì Ninja từ 8 lên 13 giây.' },
        { level: 4, cost: 1200, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    duyquandoi: {
      name: 'Duy Quân đội',
      levels: [
        { level: 2, cost: 400, title: 'Chi viện nhanh', desc: 'Giảm hồi chiêu Chi viện từ 38 xuống 33 giây.' },
        { level: 3, cost: 1000, title: 'Chi viện bền bỉ', desc: 'Tăng thời gian Chi viện từ 16 lên 19 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    trieu: {
      name: 'Triều',
      levels: [
        { level: 2, cost: 400, title: 'Vua lý thuyết hồi nhanh', desc: 'Giảm hồi chiêu gốc từ 36 xuống 31 giây.' },
        { level: 3, cost: 1000, title: 'Vua lý thuyết bền bỉ', desc: 'Tăng thời gian duy trì gốc từ 14 lên 17 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    tan: {
      name: 'Tân',
      levels: [
        { level: 2, cost: 400, title: 'Ném chổi hồi nhanh', desc: 'Giảm hồi chiêu Ném chổi từ 27 xuống 24 giây.' },
        { level: 3, cost: 1000, title: 'Ném chổi bền bỉ', desc: 'Tăng thời gian duy trì Ném chổi từ 13 lên 15 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    phat: {
      name: 'Phát',
      levels: [
        { level: 2, cost: 400, title: 'Tích nộ nhanh', desc: 'Giảm yêu cầu Nộ để kích hoạt từ 100 xuống 85.' },
        { level: 3, cost: 1000, title: 'Quyền năng bền bỉ', desc: 'Tăng thời gian duy trì kỹ năng từ 10 lên 13 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    onghai: {
      name: 'Ông Hai',
      levels: [
        { level: 2, cost: 400, title: 'Thông nòng điếu', desc: 'Giảm hồi chiêu gốc từ 30 xuống 27 giây. Một Điếu nữa!? hồi +1 Giáp.' },
        { level: 3, cost: 1000, title: 'Thuốc lào tiên phẩm', desc: 'Tăng thời gian bay gốc từ 15 lên 17 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    tien: {
      name: 'Tiến',
      levels: [
        { level: 2, cost: 400, title: 'Bật nhảy mạnh · Sét hồi nhanh', desc: 'Cả 2 dạng: +12% lực bật nhảy kép. Bản Skin: thêm giảm hồi chiêu Anh em “Sét” từ 50 xuống 46 giây.' },
        { level: 3, cost: 1000, title: 'Lướt nhẹ · Sét bền bỉ', desc: 'Cả 2 dạng: giảm 15% tốc độ rơi sau khi nhảy kép (dễ căn bệ). Bản Skin: thêm tăng thời gian duy trì Anh em “Sét” từ 21 lên 23 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt (cả 2 dạng).' }
      ]
    },
    quang: {
      name: 'Quang',
      levels: [
        { level: 2, cost: 1500, title: 'Động cơ tăng áp', desc: 'Giảm hồi chiêu GOD RIDER từ 15 xuống 12.5 giây.' },
        { level: 3, cost: 3500, title: 'Bình xăng lớn', desc: 'Tăng thời gian lái mô tô từ 4,5 lên 6 giây.' },
        { level: 4, cost: 6000, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    buibang: {   // [BÙI BẰNG]
      name: 'Bùi Bằng',
      levels: [
        { level: 2, cost: 400, title: 'Bình điện lớn', desc: 'Tăng dung lượng bình điện từ 80 lên 100 điện (đề máy 10 điện, lái 3,0 điện/giây).' },
        { level: 3, cost: 1000, title: 'Sạc nhanh · Giảm phạt', desc: 'Sạc thường nhanh hơn (từ 1,6 lên 2,2 điện/giây, sau 0,5s) và giảm thời gian phạt quá tải từ 60s xuống 45s.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    trongjet: {
      name: 'Trọng Jet Jet',
      levels: [
        { level: 2, cost: 400, title: 'Pô giữ hơi', desc: 'Hồi chiêu 16s → 13s; Áp Suất Pô tụt chậm hơn 25% (28%/s → 21%/s).' },
        { level: 3, cost: 1000, title: 'Nổ pô tầm xa', desc: 'Duy trì tối đa 8s → 10s; tầm nổ pô 300px → 420px.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    messi: {   // [MESSI]
      name: 'Messi Văn phòng',
      levels: [
        { level: 2, cost: 400, title: 'Xuống xe an toàn', desc: 'Tăng thời gian bất tử sau khi xuống xe buýt từ 0,5 lên 1,2 giây.' },
        { level: 3, cost: 1000, title: 'Tài xế đường dài', desc: 'Tăng thời gian lái xe buýt từ 5,0 lên 6,5 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    supertien: {   // [SUPER TIẾN] V28.5
      name: 'Super Tiến',
      levels: [
        { level: 2, cost: 400, title: 'Nạp Năng Lượng Mặt Trời', desc: 'Giảm hồi chiêu thụ động Siêu Nhân Laser từ 30,5 xuống 27 giây.' },
        { level: 3, cost: 1000, title: 'Laser Kéo Dài', desc: 'Tăng thời gian duy trì Siêu Nhân Laser từ 13 lên 15,5 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    viet: {   // [VIỆT]
      name: 'Việt',
      levels: [
        { level: 2, cost: 400, title: 'Dòng Chảy Gấp', desc: 'Giảm hồi chiêu Ngưng Đọng Thời Gian từ 29 xuống 25 giây.' },
        { level: 3, cost: 1000, title: 'Ngưng Đọng Kéo Dài', desc: 'Tăng thời gian duy trì bất tử từ 10 lên 12 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    ryomen: {   // [RYOMEN]
      name: 'Ryomen Nguyện',
      levels: [
        { level: 2, cost: 400, title: 'Kết Ấn Tốc Biến', desc: 'Giảm hồi chiêu Phục Ma Ngự Trù Tử từ 36 xuống 34 giây.' },
        { level: 3, cost: 1000, title: 'Vua Nguyền Hồn', desc: 'Tăng thời gian duy trì Lãnh Địa từ 12,5 lên 15,5 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    nguyen: {   // [NGUYỆN]
      name: 'Nguyện',
      levels: [
        { level: 2, cost: 400, title: 'Tính nhẩm siêu tốc', desc: 'Giảm 1 vạch yêu cầu cho cả 3 mốc xả (Mốc 1: 2–4 vạch · Mốc 2: 4,5–5,5 vạch · Mốc 3: 6–8 vạch). Thước đo tối đa còn 8 vạch.' },
        { level: 3, cost: 1000, title: 'Chân lý tuyệt đối', desc: 'Tăng thời gian duy trì Mốc 1 (4,5s → 5,5s), Mốc 2 (10s → 13s), Mốc 3 (5,5s → 7,0s) và điểm thưởng mỗi lần nảy qua vật cản (+6 → +9 điểm).' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    },
    duongtao: {
      name: 'Dương Tào',
      levels: [
        { level: 2, cost: 400, title: 'Đấm gọn · Bốc nhanh', desc: 'Giảm hồi chiêu Bốc đầu nón 3/4 từ 34 xuống 32 giây; giảm hồi chiêu Đấm từ 8,5 xuống 7,8 giây.' },
        { level: 3, cost: 1000, title: 'Giữ ga · Đấm lẹ', desc: 'Tăng thời gian duy trì Bốc đầu từ 17 lên 20 giây; giảm hồi chiêu Đấm từ 7,8 xuống 7,0 giây.' },
        { level: 4, cost: 1600, title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
      ]
    }
  };
  const upgradeShowcaseInfo = {
    phatgoku: { image: 'assets/phat-goku-1.png', skill: 'BỂ KI · 5 TRẠNG THÁI', baseCooldown: 3, upgradedCooldown: 3, baseDuration: 8, upgradedDuration: 10.5, description: 'Tiến hóa qua 5 dạng, mỗi lần tiến hóa hồi +1 Giáp (tối đa giáp đầu trận). Gốc: Thái Dương Quyền · SSJ2: dịch chuyển + Sét Mặt Đất · SSJ3: Kim Long lao · Blue: God Bind + God Kamehameha · Bản Năng: tự đấm sóng không khí.' },
    duy: { image: 'assets/nhan-vat.png', skill: 'HÀNH QUÂN', baseCooldown: 36, upgradedCooldown: 30, baseDuration: 12, upgradedDuration: 15, description: 'Miễn nhiễm chướng ngại vật trong thời gian kỹ năng.' },
    trong: { image: 'assets/trong-set.png', skill: 'SẤM SÉT', baseCooldown: 40, upgradedCooldown: 35, baseDuration: 15, upgradedDuration: 18, description: 'Gọi sét phá hủy chướng ngại vật và miễn nhiễm va chạm trong thời gian kỹ năng.',
      skinSkill: 'KHỞI NGHĨA PTT', skinDescription: 'Bệ Cờ PTT mỗi 1.500m (Lv2: 1.300m), mỗi lần chạm mốc kế tiếp +50m (tối đa 8 lần). Cứ 3 lần Khởi Nghĩa hồi +1 Giáp. Khởi Nghĩa 15s (Lv3: 18s), cuối chiêu có đòn Tam Long Hợp Kích. Sau chiêu: 8s Hộ Vệ đỡ đòn 1 lần và kỹ năng chủ động HÓA VAI 4,5s.' },
    murat: { image: 'assets/mu-rat.png', skill: 'LƯỚT LƯỚT', baseCooldown: 36, upgradedCooldown: 30, baseDuration: 15, upgradedDuration: 18, description: 'Hóa thành bóng ma và lướt xuyên qua chướng ngại vật.' },
    toduy: { image: 'assets/to-duy.png', skill: 'NINJA', baseCooldown: 25, upgradedCooldown: 22, baseDuration: 8, upgradedDuration: 13, description: 'Thụ động: tự kích hoạt, katana chém đứt đôi mọi chướng ngại phía trước. Bản gốc: ở 0,4 giây cuối chiêu Ninja, tung nhát trảm rộng quét sạch mọi vật cản (trừ bạt nhún) và lấp đầy hố nước phía trước.' },
    duyquandoi: { image: 'assets/duy-quan-doi.png', skill: 'CHI VIỆN', baseCooldown: 38, upgradedCooldown: 33, baseDuration: 16, upgradedDuration: 19, description: 'Miễn nhiễm va chạm, gọi 2 Duy Hành quân hộ tống; hết chiêu, +1 đồng đội ở lại hộ vệ vĩnh viễn (tối đa 2 người). Mỗi đồng đội hộ vệ đang có sẵn sẽ làm tăng +5 giây hồi chiêu cho chu kỳ kế tiếp.' },
    trieu: { image: 'assets/trieu.png', skill: 'VUA LÝ THUYẾT', baseCooldown: 36, upgradedCooldown: 31, baseDuration: 14, upgradedDuration: 17, description: 'Nội tại tăng sức mạnh theo điểm; luồng chữ hất văng chướng ngại vật. Các mốc 15.000m / 22.500m / 30.000m: hồi +1 giáp (không vượt giáp tối đa) và cường hóa 1 chu kỳ kế tiếp (hồi chiêu -35%, duy trì +15%, không cộng dồn; Triều Prime chỉ nhận hồi +1 giáp, không nhận cường hóa). Skin Triều Prime · VUA THỰC HÀNH: hồi 21s (Lv2: 19s), sau 30.000m mỗi 5.000m hồi +1 Giáp (không vượt trần); quay trúng chiêu của 1 trong 16 nhân vật, bất tử hạ cánh 0,8s sau mọi chiêu, không quay trùng chiêu 2 lần liên tiếp, nhóm Duy / Trọng / Mu Rát / Duy Quân đội / Tô Duy chạy 1,2× khi được copy.' },
    tan: { image: 'assets/tan.png', skill: 'NÉM CHỔI', baseCooldown: 27, upgradedCooldown: 24, baseDuration: 13, upgradedDuration: 15, description: 'Thụ động: tự kích hoạt, miễn nhiễm va chạm. Mỗi lần kích hoạt quay ngẫu nhiên: 50% Ném Chổi (liên tục ném chổi xoay hất văng chướng ngại, 0,4s cuối tung Chổi Khổng Lồ) · 20% Gear 2 · Jet Chổi (tăng tốc 1,3×, lướt qua hố nước, hất văng vật cản chạm vào) · 20% Gear 3 · Nắm Đấm Haki Khổng Lồ (mỗi cú chạm đất tung sóng xung chấn quét sạch 320px phía trước) · 10% Gear 4 · Boundman (nảy cao su liên tục, càn quét mặt đất, bắn hạ vật cản trên cao). Skin Tân Nika (S+ Limited): trong lúc hồi chiêu, mỗi giây có 7% Tỏa Haki Bá Vương (hất văng mọi vật cản trong màn hình, trừ bạt nhún và bệ đang đứng) và 1% Thức Tỉnh Tức Thì (kích hoạt Hóa Thân Nika ngay).' },
    phat: { image: 'assets/phat.png', skill: 'TÍCH NỘ QUYỀN', baseCooldown: 0, upgradedCooldown: 0, baseDuration: 10, upgradedDuration: 13, description: 'Chủ động: vượt chướng ngại (+7 nộ) và chạy mỗi 250m (+7 Nộ). Đủ Nộ thì bấm nút / phím E · S: 10 giây miễn nhiễm va chạm + quay ngẫu nhiên 1 trong 3 hiệu ứng.' },
    onghai: { image: 'assets/ong-hai.png', skill: 'LÀO THỦ TU TIÊN', baseCooldown: 30, upgradedCooldown: 27, baseDuration: 15, upgradedDuration: 17, description: 'Thụ động: tự kích hoạt, cưỡi điếu cày bay trên cao, miễn nhiễm va chạm, nhả vòng khói hất văng vật cản tầm trung/cao. Cuối chiêu quay ngẫu nhiên: 60% êm ái / 30% say thuốc / 10% Một Điếu nữa!? (hồi chiêu ngay, bay thêm 1 chu kỳ, +1 Giáp nếu chưa đầy). Chủ động: GỌI DUY (nút / phím E-S) — Duy có 1 mạng + 1 giáp riêng, không kỹ năng; trong lúc đó Lào Thủ Tu Tiên tạm khóa. Khi đang ở dạng Duy, bấm lại nút / phím E-S (VỀ ÔNG HAI) để đổi về Ông Hai ngay, mở khóa hồi chiêu (40s cho 3 lần gọi đầu, 50s từ lần thứ 4) và được bất tử 0,6s.' },
    tien: { image: 'assets/tien.png', skill: 'NHẢY KÉP', baseCooldown: 0, upgradedCooldown: 0, baseDuration: 0, upgradedDuration: 0,
      skinSkill: 'ANH EM “SÉT”', skinBaseCooldown: 50, skinUpgradedCooldown: 46, skinBaseDuration: 21, skinUpgradedDuration: 23,
      description: 'Chủ động: bấm nhảy thêm 2 lần trên không (bản gốc: tối đa 3 lần nhảy), hồi lại khi chạm đất / nóc xe / giàn giáo. Skin Tiến Trọng Duy: giữ nguyên Nhảy kép 1 lần trên không (+1 NHẢY), có thêm Anh em “Sét” đi cùng, miễn nhiễm va chạm và phóng sét phá chướng ngại.' },
    quang: { image: 'assets/quang.png', skill: 'GOD RIDER', baseCooldown: 15, upgradedCooldown: 12, baseDuration: 4.5, upgradedDuration: 6, description: 'Chủ động: cưỡi siêu mô tô phân khối lớn tăng tốc ngẫu nhiên 1,45× – 2,0× trong 4,5 giây (Lv3: 6 giây), miễn nhiễm va chạm, cán văng vật cản và lướt qua hố nước (20% hồi +1 giáp khi kích hoạt). Xuống xe bất tử 0,8 giây.' },
    buibang: { image: 'assets/bui-bang.png', skill: 'VF 3 · LÁI XE ĐIỆN', baseCooldown: 60, upgradedCooldown: 45, baseDuration: 80, upgradedDuration: 100, description: 'Chủ động: bấm nút 🚗 / phím E · S để lái VF 3 — miễn nhiễm va chạm, chạy 1,15×, cán văng vật cản và lướt qua hố nước. Bình điện 80 (Lv2: 100): đề máy tốn 10 điện, lái mất 3,0 điện/giây. Xuống xe chờ 0,5s rồi sạc 1,6 điện/giây (Lv3: 2,2). Pin dưới 15 sẽ có cảnh báo. Hết điện thì QUÁ TẢI bị phạt 60s (Lv3: 45s).' },
    trongjet: { image: 'assets/trong-jet-jet.png', skill: 'XE ĐẠP PÔ ĐỘ · NẸT PÔ', baseCooldown: 16, upgradedCooldown: 13, baseDuration: 8, upgradedDuration: 10, description: 'Chủ động (🚲 / E · S): lên xe 8s (Lv3: 10s), tốc độ 1,25×, miễn va chạm. Bấm tiếp để nẹt pô (+26%), giữ 70–100% để chạy 2×; vượt 100% nổ pô quét 300px (Lv3: 420px). Mỗi 3 lần Nổ Pô hoặc 7.500m hồi +1 Giáp (không vượt trần đầu trận).' },
    messi: { image: 'assets/messi-van-phong.png', skill: 'TÀI XẾ XE BUÝT', baseCooldown: 0, upgradedCooldown: 0, baseDuration: 5, upgradedDuration: 6.5, description: 'Nội tại: tăng 17,5% tỷ lệ xuất hiện xe buýt thường trên mọi bản đồ (tạm tắt ở chuyến xe nối tiếp). Chạm xe buýt thường để lên lái 5,0s (Lv3: 6,5s): miễn nhiễm va chạm, hất văng vật cản, lấp hố nước, tốc độ 1,0×. Được đổi xe nối chuyến tối đa 1 lần. Xuống xe bất tử 0,5s (Lv2: 1,2s).' },   // [MESSI]
    supertien: { image: 'assets/super-tien.png', skill: 'SIÊU NHÂN LASER · BAY LƯỢN', baseCooldown: 30.5, upgradedCooldown: 27, baseDuration: 13, upgradedDuration: 15.5, description: 'Thụ động SIÊU NHÂN LASER: tự kích hoạt (hồi 30,5s · Lv2 27s), bay ngang 13s (Lv3 15,5s), miễn nhiễm va chạm 100%, tự lấp hố nước bên dưới và liên tục bắn 2 tia laser đỏ từ mắt thiêu rụi / hất văng mọi vật cản trong 380px. Chủ động BAY LƯỢN TỰ DO (nút / phím E-S): bay trên không 7,5s — giữ chạm màn hình (hoặc Space / ↑ / W) để bay lên, thả tay thì hạ độ cao từ từ; hồi cố định 15s (không giảm bởi nâng cấp, ⌛ hay Pet), KHÔNG miễn nhiễm va chạm; hết giờ được bất tử 0,6s để đáp đất. Cứ mỗi 3 lần Bay Lượn hồi +1 Giáp (không vượt giáp tối đa).' },   // [SUPER TIẾN]
    viet: { image: 'assets/viet.png', skill: 'NGƯNG ĐỌNG THỜI GIAN', baseCooldown: 29, upgradedCooldown: 25, baseDuration: 10, upgradedDuration: 12, description: 'Thụ động: tự kích hoạt, miễn nhiễm va chạm 10 giây (Lv3: 12 giây); hết chiêu lập tức Làm Chậm Thời Gian 10 giây (vật cản, hố nước và tốc độ rơi chỉ còn 0,6×, điểm số không bị chậm). Nội tại Quay Ngược Thời Gian (1 lần/ván): khi va chạm hoặc rơi nước mà đã hết Giáp bảo hộ, Việt đảo ngược cái chết — hất bay vật cản trên màn hình, lấp hố nước phía trước và bất tử 1,5 giây.' },   // [VIỆT]
    nguyen: { image: 'assets/nguyen.png', skill: 'CHÂN LÝ 3² = 6', baseCooldown: 0, upgradedCooldown: 0, baseDuration: 10, upgradedDuration: 13, description: 'Chủ động: tích Thước Đo Chân Lý (vượt vật cản +0,5 vạch, chạy luồn dưới vật cản tầm cao +1,0). Bấm nút / phím E · S để xả: Mốc 1 (1+1=3) Khiên Phấn Trắng 4,5s hất văng 2 vật cản · Mốc 2 (3²=6) Bục Phấn Đàn Hồi 10s, nảy qua vật cản lấy điểm combo · Mốc 3 (∞=0) xóa sạch vật cản, bất tử hạ cánh 5,5s (Lv3 7,0s), 40% cơ hội hồi +1 Giáp (đầy Giáp thì +200 điểm), xả xong tích vạch lại ngay — không bị khóa hồi phục. Nội tại: mỗi 6.000m hồi +1 Giáp. Phải tự bấm trước khi va chạm!' },   // [NGUYỆN]
    ryomen: { image: 'assets/ryomen-nguyen.png', skill: 'PHỤC MA NGỰ TRÙ TỬ', baseCooldown: 36, upgradedCooldown: 34, baseDuration: 12.5, upgradedDuration: 15.5, description: 'Nội tại: nuốt Ngón Tay Nguyền Hồn mỗi 450m (tối đa 5). Ngón 1: -1s hồi chiêu; Ngón 2 & 3: mỗi ngón +1s duy trì; Ngón 4: tăng +1 giáp tối đa & hồi giáp; Ngón 5: 25% tự động hồi chiêu ngay khi hết Lãnh Địa và hồi +1 Giáp (không vượt giáp tối đa). Khi bật chiêu: đứng trên nóc đền Phục Ma Ngự Trù Tử (không thể nhảy), giăng lưới Bát cắt 3×3 nghiền nát vật cản, giây cuối tung Trảm Thế Giới! Hết Lãnh Địa bất tử 0,45s.' },   // [RYOMEN]
    duongtao: { image: 'assets/duong-tao.png', skill: 'BỐC ĐẦU NÓN 3/4', baseCooldown: 34, upgradedCooldown: 32, baseDuration: 17, upgradedDuration: 20, description: 'Skill 1 (chủ động): đấm văng 1 vật cản gần nhất phía trước (nút 👊 / phím E · S). Skill 2 (thụ động): bốc đầu xe nón 3/4, miễn nhiễm va chạm, chạy 1,5×, lấp hố nước và bắn câu thoại hất văng vật cản. Mỗi lần Bốc đầu có 36% hồi +1 Giáp (không vượt giáp tối đa). Hết Bốc đầu được bất tử hạ cánh 0,8 giây.' },
    trongriding: { image: 'assets/trong-riding.png', skill: 'CHIẾN MÃ SẤM SÉT', baseCooldown: 29, upgradedCooldown: 25, baseDuration: 11, upgradedDuration: 14, description: 'Gọi lại Chiến Mã có 50% hồi +1 Giáp. Cưỡi ngựa: bật Sét Gầm phá chướng ngại và hào quang miễn nhiễm. Va chạm khi cưỡi thì bỏ ngựa chạy lấy người (không mất giáp), bị trừ 20% tiến độ thanh kỹ năng.' }
  };
  let coinBalance = 0;
  let upgrades = { phatgoku: 1, duy: 1, trong: 1, murat: 1, toduy: 1, duyquandoi: 1, trieu: 1, tan: 1, phat: 1, onghai: 1, tien: 1, quang: 1, duongtao: 1, buibang: 1, ryomen: 1, nguyen: 1, messi: 1, viet: 1, supertien: 1, trongriding: 1, trongjet: 1 };
  // =====================================================================
  // [CLAN] Huy Hiệu War (🎖) + chế độ thi đấu Clan War (clan.js điều khiển qua GameBridge)
  // =====================================================================
  const CLAN_TOKEN_KEY = 'duyMapChayDiClanTokens';
  let clanTokens = 0;
  try { clanTokens = Math.max(0, Math.floor(Number(localStorage.getItem(CLAN_TOKEN_KEY)) || 0)); } catch (_) { /* storage may be disabled */ }
  function addClanTokens(n) {
    clanTokens = Math.max(0, clanTokens + Math.floor(Number(n) || 0));
    try { localStorage.setItem(CLAN_TOKEN_KEY, String(clanTokens)); } catch (_) { /* storage may be disabled */ }
    window.Clan?.onTokens?.();
  }
  let clanWarMode = false;     // đang trong ván Clan War
  let clanWarPrev = null;      // bản gốc { char, upgrades, skin } để khôi phục sau ván
  let clanWarSaveUp = null;    // saveEconomy()/saveMeta() luôn ghi bản gốc, không bao giờ ghi Lv4 ép buộc
  let clanWarPet = null;       // PetSystem tạm gỡ khỏi window trong ván War (mọi chỗ gọi đều là window.PetSystem?.…)
  function clanWarEnter(key) {
    if (!characters[key]) return Promise.resolve(false);
    if (!clanWarMode) {
      clanWarPrev = { char: selectedCharacter, upgrades: { ...upgrades }, skin: { ...equippedSkin } };
      clanWarSaveUp = clanWarPrev.upgrades;
      clanWarPet = window.PetSystem; window.PetSystem = undefined;   // cấm Pet
      clanWarMode = true;
    }
    Object.keys(upgrades).forEach((k) => { upgrades[k] = clanWarPrev.upgrades[k]; });
    Object.keys(equippedSkin).forEach((k) => { equippedSkin[k] = false; });   // tắt mọi Skin S+
    upgrades[key] = 4;                                                         // ép Lv4 (đủ chỉ số + 1 Giáp)
    selectedCharacter = key;                                                   // không qua loadCharacter(): bỏ kiểm tra mở khóa + không ghi localStorage
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { sprite = img; fitCanvas(); resolve(true); };
      img.onerror = () => resolve(false);
      img.src = characters[key].src;
    });
  }
  function clanWarExit() {
    if (!clanWarMode) return;
    const prev = clanWarPrev;
    clanWarMode = false; clanWarPrev = null; clanWarSaveUp = null;
    Object.keys(upgrades).forEach((k) => { upgrades[k] = prev.upgrades[k]; });
    Object.keys(equippedSkin).forEach((k) => { equippedSkin[k] = prev.skin[k]; });
    window.PetSystem = clanWarPet; clanWarPet = null;
    selectedCharacter = prev.char;
    loadCharacter(prev.char);   // nạp lại sprite + cập nhật sảnh
    saveEconomy();
  }
  let upgradeCharacter = 'duy';
  let lastCoinScore = 0;
  let bonusMilestone = 0;
  let spareHits = 0;
  // V23 — Phát · Tích Nộ Quyền (khai báo sớm để các hàm dùng chung gọi được mọi lúc)
  const PHAT_RAGE_PER_OBSTACLE = 7; // vượt chướng ngại / né đạn Boss
  const PHAT_RAGE_PER_250M = 7;     // mỗi 250m
  let phatRage = 0;
  let phatNextMark = 250;
  let phatEffect = null;             // 'integral' | 'sugar' | 'prob' trong lúc bật chiêu
  let phatFx = [];                   // chữ nổi: +10 C₆H₁₂O₆, +35 Coin...
  let runMaxSpare = 0;               // giáp tối đa đầu trận (hiệu ứng P = 0.2 không hồi vượt mức này)
  // [NGUYỆN] Thước Đo Chân Lý — khai báo sớm (skillDuration / HUD / thẻ nhân vật đọc các biến này)
  let nguyenMeter = 0;               // vạch hiện có (0 … 9 / 8)
  let nguyenMode = 0;                // 0 = không bật · 1 = 1+1=3 · 2 = 3²=6 · 3 = ∞=0
  let nguyenModeLen = 0;             // thời lượng đã chốt của lần xả đang chạy (để HUD tính %)
  let nguyenDurMode = 2;             // tạm đặt 1 / 2 khi gọi skillDuration('nguyen') để lấy thời lượng từng mốc
  let nguyenLockUntil = 0;           // khóa tích vạch (hồi phục sau chiêu 3s / tràn số 1,5s)
  let nguyenLockKind = '';           // 'cd' | 'overflow'
  let nguyenNextMark = 6000;         // nội tại Phép Chứng Minh Phản Chứng: mỗi 6.000m
  let nguyenCombo = 0;               // số lần nảy liên tiếp chưa chạm đất (hệ số ×1 → ×3)
  let nguyenFx = [], nguyenBoards = [], nguyenChalk = [];   // VFX phấn trắng (chỉ Math.random / vfxRandom)
  let nguyenBanner = null, nguyenSlash = null, nguyenWave = null, nguyenNextChalkAt = 0, nguyenLastLine = -1;
  let ryomenFingers = 0;             // [RYOMEN] số Ngón Tay Nguyền Hồn đã nuốt (0..5) — khai báo sớm vì skillInterval/skillDuration đọc biến này
  // [VIỆT] Ngưng Đọng Thời Gian · Làm Chậm · Quay Ngược Thời Gian (khai báo sớm để update / HUD / skillInterval dùng chung)
  let vietSlowUntil = 0, vietSlowLen = 10;   // Làm Chậm Thời Gian: kết thúc lúc elapsedRun = vietSlowUntil
  let vietWasActive = false;                 // đã bước vào pha bất tử (để nhận biết lúc hết chiêu)
  let vietRewindUsed = false;                // Quay Ngược Thời Gian: 1 lần / ván
  let vietGraceUntil = 0;                    // 1,5s bất tử sau khi quay ngược
  let vietRewindFx = null;                   // VFX mặt đồng hồ REWIND giữa màn hình
  const VIET_SLOW_MUL = 0.6;                 // vật cản / hố nước / tốc độ rơi khi Làm Chậm
  const PET_SLOW_MUL = 0.65;                 // V28.3: Pet Huyền Thoại Đồng Hồ — vật cản / hố nước / tốc độ rơi 0,65× (pet.js bật qua PetSystem.slowing())
  const vietSlowOwn = () => state === 'running' && elapsedRun < vietSlowUntil;   // V28.3: Làm Chậm của chính Việt (HUD / VFX Việt chỉ đọc cái này)
  const vietSlowNow = () => state === 'running' && (elapsedRun < vietSlowUntil || !!window.PetSystem?.slowing?.());   // V28.3: Việt HOẶC Pet Đồng Hồ
  const vietSlowK = () => (vietSlowOwn() ? VIET_SLOW_MUL : (vietSlowNow() ? PET_SLOW_MUL : 1));   // V28.3: Việt 0,6× · Pet Đồng Hồ 0,65× · còn lại 1× (cả hai cùng bật → lấy 0,6× của Việt)
  const vietGraceNow = () => state === 'running' && elapsedRun < vietGraceUntil;
  // ===== [PHÁT LÔI] Phát Lôi Thần (SS+ Limited) — chỉ Math.random / vfxRandom, không dùng window.gameRand =====
  const PL_FORMS = [
    { name: 'DẠNG GỐC', cap: 1000, cost: 350, move: 'KAMEHAMEHA', reach: 350, dmg: 10, c: '#38c8ff', burst: 'KAIOKEN', dur: 8, spd: 1.2 },
    { name: 'SUPER SAIYAN 2', cap: 2000, cost: 550, move: 'DỊCH CHUYỂN KAMEHAMEHA', reach: 480, dmg: 15, c: '#ffd84a', burst: 'BÙNG NỔ SẤM SÉT', dur: 10, spd: 1 },
    { name: 'SUPER SAIYAN 3', cap: 3000, cost: 900, move: 'LONG QUYỀN · KIM LONG LAO', reach: 9999, dmg: 22, c: '#ffae19', burst: 'ÁP LỰC SIÊU CẤP', dur: 12, spd: 1.25 },
    { name: 'SUPER SAIYAN BLUE', cap: 5000, cost: 1300, move: 'GOD KAMEHAMEHA', reach: 9999, dmg: 28, c: '#00d4ff', burst: 'KAIOKEN ×20', dur: 15, spd: 1.35 },
    { name: 'BẢN NĂNG VÔ CỰC', cap: 5000, cost: 0, move: 'KAMEHAMEHA VÔ CỰC', reach: 9999, dmg: 35, c: '#e8f4ff', burst: '', dur: 12, spd: 1 }
  ];
  const plSprites = PL_FORMS.map((_, i) => { const im = new Image(); im.src = i === 0 ? 'assets/phat-goku-1.png' : `assets/phat-goku-${i + 1}.png`; return im; });
  
  let PL = {};
  function plReset() {
    PL = { form: 0, silver: false, awake: 0, used: false, ki: 0, spent: 0, streak: 0, armed: true, burst: 0, readyAt: 0, grace: 0, air: -9, pillar: 0, prevSpare: null, onSurf: true, spd: 1, shot: null, freeShot: false, banner: null, ring: 0, solar: null, bolts: [], boltAt: 0, dash: null, binds: [], bindAt: 0, punches: [], airAt: 0, texts: [] };
  }
  plReset();
  const plSel = () => selectedCharacter === 'phatgoku' && !tpRun;
  const plLv = () => upgrades.phatgoku || 1;
  const plAwake = () => plSel() && state === 'running' && elapsedRun < PL.awake;
  const plBursting = () => plSel() && state === 'running' && elapsedRun < PL.burst;
  const plGraceNow = () => plSel() && state === 'running' && elapsedRun < PL.grace;
  const plCap = () => (PL.silver ? 5000 : PL_FORMS[PL.form].cap);
  const plLook = () => (PL.silver ? 4 : PL.form);
  const plAttack = () => (plAwake() ? 4 : PL.form);
  const plCost = () => (plAwake() ? 0 : Math.round(PL_FORMS[PL.form].cost * (plLv() >= 2 ? 0.85 : 1) * (hourglassRun ? 0.85 : 1)));
  function plTime(base) {
    let v = base + (plLv() >= 3 ? 2.5 : 0);
    if (durationRun) v *= 1.15;
    if (bossMode) v *= window.GameBridge.boss.cfg.skillMult;
    return v;
  }
  function plAwakeTime() {
    let v = plLv() >= 3 ? 15 : 12;
    if (durationRun) v *= 1.15;
    if (bossMode) v *= window.GameBridge.boss.cfg.skillMult;
    return v;
  }
  function plGain(n) { if (plSel() && state === 'running') PL.ki = Math.min(plCap(), PL.ki + n); }
  function plOnPass(o) {
    if (!plSel()) return;
    PL.streak++;
    if (o.y + o.h <= player.y + 8 && player.onGround && elapsedRun - PL.air > 0.8) plGain(120);
    else if (elapsedRun - PL.air <= 0.8) plGain(80);
  }
  function plOnPit() { if (plSel() && elapsedRun - PL.air <= 0.8) plGain(80); }
  function plFx(text) {
    PL.banner = { text, t: 1.6 };
    PL.ring = 0.7;
    tanFlash = Math.max(tanFlash, 0.6);
    screenShake = Math.max(screenShake, 0.25);
    playTone(660, 0.2, 'sawtooth', 0.04);
  }
  function plTransform(form) {
    PL.form = form;
    PL.ki = plCap();
    PL.armed = false;   // đầy Ki do biến hình không tự bùng nổ; phải tiêu rồi nạp đầy lại
    if (form >= 1) plHeal('+1 GIÁP TIẾN HÓA!');   // mỗi lần tiến hóa thành công hồi +1 Giáp (không vượt runMaxSpare)
    plFx(PL_FORMS[form].name);
  }
  function plKnock(o) {
    o.ignored = true;
    knockedObstacles.push({ ...o, vx: vfxRandom(300, 700), vy: vfxRandom(-700, -350), spin: vfxRandom(-11, 11), angle: 0, life: 1.1, knocked: true });
    unlinkCoconutDecor(o);
    obstacles = obstacles.filter(x => x !== o);
  }
  // Xóa vật cản phía trước trong tầm reach; all = gồm cả lưỡi chém Dark Forest và xe buýt đêm
  function plClear(reach, all) {
    obstacles.slice().forEach(o => {
      if (o.type === 'scaffold' || o.type === 'trampoline' || o === groundPlatform) return;
      if (!all && (o.type === 'slashWave' || o.nightBus)) return;
      if (o.x + o.w < player.x || o.x > Math.min(width, player.x + player.width + reach)) return;
      plKnock(o);
    });
  }
  function plFill(reach) {
    waterPits.forEach(p => { if (p.x < player.x + player.width + reach && p.x + p.w > player.x - 20) p.filled = true; });
  }
  // ===== [PHÁT GOKU · CHIÊU ĐẶC TRƯNG MỚI] — chỉ Math.random / vfxRandom (KHÔNG window.gameRand), Fake Glow (KHÔNG shadowBlur / filter) =====
  const plHash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // nhiễu ổn định theo seed, không dùng RNG
  function plText(text, color) { PL.texts.push({ text, color, t: 1.6, max: 1.6 }); if (PL.texts.length > 4) PL.texts.shift(); }
  // Hồi +1 Giáp (không vượt trần giáp đầu trận runMaxSpare) + chữ nổi
  function plHeal(text) {
    if (spareHits >= runMaxSpare) return false;
    spareHits++; updateShield(false);
    plText(text, '#7dff9a');
    burst(player.x + player.width * 0.5, player.y + player.height * 0.45, 12, false, '#7dff9a');
    return true;
  }
  const plSkip = (o) => o.type === 'scaffold' || o.type === 'trampoline' || o === groundPlatform;
  // Vật cản / đạn tầm thấp: đáy nằm ở nửa dưới thân nhân vật
  const plIsLow = (o) => !o.ignored && !plSkip(o) && o.type !== 'slashWave' && !o.nightBus && o.y + o.h >= groundY - player.height * 0.55 && o.h <= player.height * 0.85;
  const plBindable = (o) => !o.ignored && !plSkip(o) && o.type !== 'recessNpc' && !isEricaMarch(o) && !(o.plBind > 0);
  function plClearLow(reach) {
    obstacles.slice().forEach(o => {
      if (!plIsLow(o)) return;
      if (o.x + o.w < player.x || o.x > Math.min(width, player.x + player.width + reach)) return;
      burst(o.x + o.w / 2, o.y + o.h / 2, 6, false, '#ffe14d');
      plKnock(o);
    });
  }
  // A. Thái Dương Quyền (Solar Flare) — khi Bùng Nổ Ki (KAIOKEN) ở Dạng Gốc
  function plSolar() {
    PL.solar = { t: 0, life: 0.9 };
    tanFlash = Math.max(tanFlash, 0.75);
    screenShake = Math.max(screenShake, 0.16);
    playTone(980, 0.3, 'sine', 0.05);
    plClearLow(280);   // xóa sạch đạn / vật cản tầm thấp trong 280px
    if (!bossMode) obstacles.forEach(o => {   // choáng + đẩy lùi 40px toàn bộ vật cản đang hiển thị (Boss: bỏ qua để giữ cân bằng)
      if (plSkip(o) || o.ignored || o.type === 'recessNpc' || isEricaMarch(o)) return;
      if (o.x + o.w < player.x || o.x > width) return;
      o.x += 40; o.plStun = 1.4;
    });
    plText('THÁI DƯƠNG QUYỀN!', '#fff3b0');
  }
  // B. Sét Mặt Đất (SSJ2 Bùng Nổ Sấm Sét)
  function plGroundBolt() {
    PL.bolts.push({ x0: player.x + player.width * 0.9, t: 0, life: 0.42, reach: 340, hits: [] });
    playTone(520, 0.16, 'sawtooth', 0.04);
    screenShake = Math.max(screenShake, 0.08);
  }
  // C. Đòn Lao Hóa Rồng (SSJ3): lao 260px rồi lướt về trong 0,65s
  function plDx() {
    const d = PL.dash;
    if (!d) return 0;
    const q = d.t / d.dur;
    if (q < 0.46) { const u = q / 0.46; return 260 * (1 - (1 - u) * (1 - u)); }   // lao vút (ease-out)
    const u = Math.min(1, (q - 0.46) / 0.54);
    return 260 * (1 - u * u * (3 - 2 * u));                                        // lướt về vị trí cũ (smoothstep)
  }
  function plStartDash() {
    PL.dash = { t: 0, dur: 0.65 };
    PL.grace = Math.max(PL.grace, elapsedRun + 0.65 + 0.15);   // miễn nhiễm va chạm / hố nước suốt đòn lao (+0,15s hạ cánh)
    screenShake = Math.max(screenShake, 0.25);
    playTone(110, 0.45, 'sawtooth', 0.06);
    playTone(420, 0.25, 'triangle', 0.04);
  }
  // E. Đấm Sóng Không Khí (Bản Năng Vô Cực) — tự động mỗi 0,65s, không tốn Ki
  function plAirPunch() {
    PL.punches.push({ t: 0, life: 0.62, n: 3 + (Math.random() < 0.5 ? 1 : 0), seed: Math.random() * 1000 });
    playTone(260, 0.1, 'triangle', 0.035);
    screenShake = Math.max(screenShake, 0.05);
    plClear(360, true);                                   // hất văng vật cản trong 360px phía trước
    if (bossMode) window.GameBridge.boss.damage?.(8);     // 8 sát thương khi đánh Boss
  }
  // Cập nhật VFX / cơ chế phụ mỗi khung hình (gọi từ plStep)
  function plUpdateFx(dt) {
    if (PL.solar && (PL.solar.t += dt) >= PL.solar.life) PL.solar = null;
    PL.texts.forEach(x => { x.t -= dt; });
    PL.texts = PL.texts.filter(x => x.t > 0);

    // Sét Mặt Đất
    PL.bolts.forEach(b => {
      b.t += dt;
      const front = b.x0 + b.reach * Math.min(1, b.t / 0.16);
      obstacles.slice().forEach(o => {
        if (!plIsLow(o) || o.x + o.w < b.x0 - 4 || o.x > front) return;
        b.hits.push({ x: o.x + o.w / 2, t: 0 });
        burst(o.x + o.w / 2, o.y + o.h / 2, 10, false, '#ffe14d');
        plKnock(o);   // giật nổ, hất văng
      });
      b.hits.forEach(hh => { hh.t += dt; });
    });
    PL.bolts = PL.bolts.filter(b => b.t < b.life);
    if (plBursting() && PL.form === 1 && elapsedRun >= PL.boltAt) { PL.boltAt = elapsedRun + 0.45; plGroundBolt(); }

    // Đòn Lao Hóa Rồng
    if (PL.dash) {
      PL.dash.t += dt;
      const dx = plDx();
      plClear(dx + 40, true);   // hất văng mọi vật cản trên đường lao
      plFill(dx + 70);          // lấp hố nước trên đường lao
      if (Math.random() < 0.6) burst(player.x + player.width * 0.5 + dx, player.y + player.height * 0.55, 2, false, '#ffc928');
      if (PL.dash.t >= PL.dash.dur) PL.dash = null;
    }

    // God Bind (SSJ Blue · KAIOKEN ×20): khóa tối đa 2 vật cản gần nhất trong 360px
    if (!bossMode) {
      PL.binds = PL.binds.filter(b => { b.t += dt; return b.t < b.dur && !b.o.ignored && obstacles.includes(b.o); });
      if (plBursting() && PL.form === 3 && PL.binds.length === 0 && elapsedRun >= PL.bindAt) {
        const edge = player.x + player.width;
        const picks = obstacles.filter(o => plBindable(o) && o.x + o.w * 0.5 > edge && o.x < edge + 360).sort((a, b) => a.x - b.x).slice(0, 2);
        if (picks.length) {
          picks.forEach(o => { o.plBind = 0.8; PL.binds.push({ o, t: 0, dur: 0.8 }); });
          PL.bindAt = elapsedRun + 1.4;
          playTone(300, 0.25, 'triangle', 0.04);
          plText('GOD BIND!', '#00d4ff');
        }
      }
    } else PL.binds = [];

    // Đấm Sóng Không Khí
    PL.punches.forEach(p => { p.t += dt; });
    PL.punches = PL.punches.filter(p => p.t < p.life);
    if (plAwake() && elapsedRun >= PL.airAt) { PL.airAt = elapsedRun + 0.65; plAirPunch(); }
  }
  function plFire(i) {
    const f = PL_FORMS[i];
    PL.shot = { i, t: 0, fired: i === 2, ox: player.x, oy: player.y };   // ox/oy: vị trí cũ (dư ảnh dịch chuyển SSJ2)
    if (i === 2) plStartDash(); else playTone(180 + i * 40, 0.3, 'sawtooth', 0.05);
    if (bossMode) window.GameBridge.boss.damage?.(f.dmg);
  }
  function plCast() {
    if (!plSel() || state !== 'running' || elapsedRun < PL.readyAt) return;
    const cost = plCost();
    if (PL.ki < cost) return;
    if (!plAwake()) { PL.ki -= cost; PL.spent += cost; }
    PL.readyAt = elapsedRun + (plAwake() ? 4 : 3);
    plFire(plAttack());
  }
  function plSetSkill(until) { skillActiveUntil = until; skillTriggered = true; }
  function plTryAwaken(pit) {
    if (!plSel() || PL.form !== 3 || PL.used || spareHits > 0 || racingMode || bossMode || state !== 'running') return false;
    PL.used = true; PL.silver = true;
    PL.awake = elapsedRun + plAwakeTime();
    PL.burst = 0; PL.ki = 5000; PL.readyAt = elapsedRun;
    plSetSkill(PL.awake);
    if (pit) pit.absorbed = true;
    plClear(200, true); plFill(350);
    plFx('BẢN NĂNG VÔ CỰC');
    PL.pillar = 0.6;
    PL.airAt = elapsedRun + 0.3;   // Đấm Sóng Không Khí đầu tiên sau 0,3s
    plHeal('+1 GIÁP TIẾN HÓA!');   // Bản Năng Vô Cực: hồi +1 Giáp (không vượt runMaxSpare)
    return true;
  }
  function plStep(dt) {
    if (PL.spd !== 1) PL.spd = 1;
    if (!plSel() || state !== 'running') return;
    if (PL.banner && (PL.banner.t -= dt) <= 0) PL.banner = null;
    PL.ring = Math.max(0, PL.ring - dt);
    PL.pillar = Math.max(0, PL.pillar - dt);
    plUpdateFx(dt);
    const broke = PL.prevSpare !== null && spareHits < PL.prevSpare;
    if (broke) PL.streak = 0;
    if (PL.form === 0 && ((score >= 3500 && PL.spent >= 1000) || broke)) plTransform(1);
    else if (PL.form === 1 && score >= 8000 && PL.spent >= 3500) plTransform(2);
    else if (PL.form === 2 && score >= 14000 && PL.streak >= (plLv() >= 3 ? 10 : 15)) plTransform(3);
    PL.prevSpare = spareHits;

    if (elapsedRun < PL.awake) PL.ki = plCap();
    else plGain((plLv() >= 2 ? 60 : 45) * (PL.silver ? 1.5 : 1) * dt);
    if (PL.ki < plCap()) PL.armed = true;
    else if (PL.armed && !plBursting() && !plAwake()) {
      const f = PL_FORMS[PL.form];
      PL.armed = false; PL.freeShot = false;
      PL.burst = elapsedRun + plTime(f.dur);
      plSetSkill(PL.burst);
      plFx(f.burst);
      if (PL.form === 0) plSolar();   // Thái Dương Quyền khi Kaioken
    }
    // vừa hết Bùng Nổ / Thức Tỉnh: 0,6s hạ cánh an toàn
    const end = Math.max(PL.burst, PL.awake);
    if (end > 0 && elapsedRun >= end && elapsedRun - dt < end) PL.grace = Math.max(PL.grace, end + 0.6);

    const onSurf = !!(player.onGround || groundPlatform);
    if (!onSurf) PL.air = elapsedRun;
    if (PL.form === 2 && !PL.silver && onSurf !== PL.onSurf) {
      plClear(160, false); PL.ring = 0.4;
      if (onSurf) {
        screenShake = Math.max(screenShake, 0.14);
        burst(player.x + player.width * 0.5, groundY - 2, 16, true, '#ffae19');
      }
    }
    if (plAwake()) plFill(260);
    PL.onSurf = onSurf;

    if (plBursting()) {
      if (PL.form === 1) plClear(150, false);   // phần còn lại do Sét Mặt Đất (340px) xử lý
      if (PL.form === 3 && !PL.freeShot && PL.burst - elapsedRun <= 2) { PL.freeShot = true; plFire(3); }
      PL.spd = PL_FORMS[PL.form].spd;
    }
    if (plBursting() || plAwake()) obstacles.slice().forEach(o => { if (o.type !== 'scaffold' && o !== groundPlatform && checkCollision(o)) plKnock(o); });

    const s = PL.shot;
    if (s && s.i === 2) {   // Đòn Lao Hóa Rồng: xử lý trong plUpdateFx
      s.t += dt;
      if (s.t >= 0.75) PL.shot = null;
    } else if (s) {
      s.t += dt;
      if (s.t >= 0.22) {
        if (!s.fired) screenShake = Math.max(screenShake, 0.14);
        s.fired = true;
        const all = s.i >= 3;
        plClear(PL_FORMS[s.i].reach, all);
        if (s.i >= 1) plFill(Math.min(PL_FORMS[s.i].reach, width));
      }
      if (s.t >= 0.85) PL.shot = null;
    }
  }
  // ---------- VFX (Fake Glow, không shadowBlur / filter) ----------
  const plImg = () => { const im = plSprites[plLook()]; return im.complete && im.naturalWidth > 0 ? im : sprite; };
  function plDrawBody() {
    const im = plImg();
    if (!(im.complete && im.naturalWidth > 0)) return;
    const h = player.height, w = h * im.naturalWidth / im.naturalHeight;
    const dx = plDx();   // Đòn Lao Hóa Rồng: dịch thân về phía trước
    const x = player.x + player.width / 2 - w / 2 + dx;
    const lift = PL.shot && PL.shot.i === 1 ? -h * 0.7 : 0;   // Thiểm Lôi Pháo: dịch chuyển lên không
    ctx.save();
    if (plAwake()) {
      for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.28 / k; ctx.drawImage(im, x - k * 18, player.y + Math.sin(worldTime * 12 + k) * 4, w, h); }
      ctx.globalAlpha = 1;
    }
    if (PL.dash) {   // dư ảnh vàng + nghiêng người lao tới
      for (let k = 4; k >= 1; k--) { ctx.globalAlpha = 0.34 / k; ctx.drawImage(im, x - k * 34, player.y, w, h); }
      ctx.globalAlpha = 1;
      ctx.translate(x + w / 2, player.y + h / 2); ctx.rotate(0.14); ctx.translate(-(x + w / 2), -(player.y + h / 2));
    }
    ctx.drawImage(im, x, player.y + lift, w, h);
    ctx.restore();
  }
  // ----- Kim Long (SSJ3): thân rồng uốn lượn cuộn quanh Phát Goku; z>0 = vòng nằm phía trước nhân vật -----
  function plDragonPts() {
    const d = PL.dash;
    if (!d) return null;
    const h = player.height, dx = plDx();
    const pcx = player.x + player.width / 2 + dx, cy = player.y + h * 0.5;
    const headX = pcx + h * 0.92, headY = cy - h * 0.06 + Math.sin(worldTime * 18) * 5;
    const N = 34, L = h * 3.1, ph = worldTime * 13 + d.t * 6;
    const pts = [];
    for (let k = 0; k <= N; k++) {
      const p = k / N, a = p * Math.PI * 3.4 - ph;
      const amp = h * (0.18 + 0.5 * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5)) * (1 - p * 0.35);
      pts.push({ x: headX - p * L + Math.sin(a * 0.5) * 6, y: headY + Math.sin(a) * amp, z: Math.cos(a), w: h * 0.17 * (1 - p * 0.6) + 3 });
    }
    return { pts, headX, headY, cy };
  }
  function plDrawDragon(front) {
    const D = plDragonPts();
    if (!D) return;
    const d = PL.dash, h = player.height, pts = D.pts;
    const fade = clamp(Math.min(d.t / 0.08, (d.dur + 0.04 - d.t) / 0.15, 1), 0, 1);
    ctx.save();
    ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let k = pts.length - 2; k >= 0; k--) {
      const a = pts[k], b = pts[k + 1], z = (a.z + b.z) / 2;
      if ((z >= 0) !== front) continue;
      const w = (a.w + b.w) / 2 * (0.85 + 0.15 * z);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = '#a84f00'; ctx.lineWidth = w; gStroke('#ff9d00', 10);   // vỏ cam đậm + vầng
      ctx.strokeStyle = '#ffb21f'; ctx.lineWidth = w * 0.7; ctx.stroke();       // thân vàng cam
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = w * 0.28; ctx.stroke();      // lõi trắng
      if (k % 2 === 0) {   // vảy rồng phát sáng
        const sx = b.x - a.x, sy = b.y - a.y, len = Math.hypot(sx, sy) || 1, nx = -sy / len, ny = sx / len, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        ctx.beginPath();
        ctx.moveTo(mx + nx * w * 0.45, my + ny * w * 0.45);
        ctx.lineTo(mx - sx / len * w * 0.22, my - sy / len * w * 0.22);
        ctx.lineTo(mx - nx * w * 0.45, my - ny * w * 0.45);
        ctx.strokeStyle = '#fff7c8'; ctx.lineWidth = 1.6;
        if (k % 4 === 0) gStroke('#ffd84a', 6); else ctx.stroke();
      }
    }
    if (front) {
      const hd = pts[0], nx2 = pts[3];
      const ang = Math.atan2(hd.y - nx2.y, hd.x - nx2.x);
      // 2 sợi râu rồng dài bay ngược ra sau
      const w1 = Math.sin(worldTime * 9) * 10;
      ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(D.headX + 26, D.headY + 2); ctx.bezierCurveTo(D.headX - 10, D.headY + 42 + w1, D.headX - 90, D.headY + 18 - w1, D.headX - 190, D.headY + 52 + w1 * 1.4); gStroke('#ffd84a', 6);
      ctx.beginPath(); ctx.moveTo(D.headX + 22, D.headY - 4); ctx.bezierCurveTo(D.headX - 14, D.headY - 38 - w1, D.headX - 84, D.headY - 16 + w1, D.headX - 170, D.headY - 46 - w1 * 1.3); gStroke('#ffd84a', 6);
      tdDrawDragonHead(D.headX, D.headY, ang, worldTime, true);
      // vệt sóng xung kích hình nón xé gió phía trước mũi rồng
      const nx0 = D.headX + 58, cy = D.cy;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createLinearGradient(nx0 + 120, 0, nx0 - 10, 0);
      cg.addColorStop(0, 'rgba(255,255,255,0.55)'); cg.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = cg; ctx.globalAlpha = fade * 0.8;
      ctx.beginPath(); ctx.moveTo(nx0 + 120, cy); ctx.lineTo(nx0 - 10, cy - h * 0.8); ctx.lineTo(nx0 - 10, cy + h * 0.8); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.lineWidth = 3;
      for (let j = 0; j < 3; j++) {
        const q = (d.t * 3.4 + j / 3) % 1, ax = nx0 + 20 + q * 130, arm = 28 + q * 70;
        ctx.globalAlpha = fade * (1 - q) * 0.85; ctx.strokeStyle = '#fff5c8';
        ctx.beginPath(); ctx.moveTo(ax - arm * 0.9, cy - arm); ctx.lineTo(ax, cy); ctx.lineTo(ax - arm * 0.9, cy + arm); gStroke('#ffd84a', 10);
      }
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#ffffff';
      for (let k = 0; k < 6; k++) {   // vệt gió xé
        const yy = cy + (plHash(k * 5.1) - 0.5) * h * 1.5, x0 = nx0 + 40 - ((d.t * 700 + k * 90) % 260);
        ctx.globalAlpha = fade * 0.55;
        ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + 60 + plHash(k * 2.3) * 40, yy); ctx.stroke();
      }
    }
    ctx.restore();
  }
  // Sao 4 cánh nhọn trắng-vàng (lóe sáng chữ thập)
  function plDrawStar(x, y, R, a) {
    if (R <= 1 || a <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(a, 0, 1);
    [[0, 1, 0.1], [Math.PI / 2, 1, 0.1], [Math.PI / 4, 0.55, 0.075], [-Math.PI / 4, 0.55, 0.075]].forEach(([rot, k, wk]) => {
      const len = R * k, wd = R * wk;
      ctx.save(); ctx.rotate(rot);
      const g = ctx.createLinearGradient(0, -len, 0, len);
      g.addColorStop(0, 'rgba(255,216,74,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(255,216,74,0)');
      ctx.fillStyle = g; ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(wd, 0); ctx.lineTo(0, len); ctx.lineTo(-wd, 0); ctx.closePath();
      gFill('#ffd84a', 10);
      ctx.restore();
    });
    const g2 = ctx.createRadialGradient(0, 0, 1, 0, 0, R * 0.32);
    g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, 'rgba(255,216,74,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, R * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Cầu năng lượng 2 lớp: vầng màu ngoài + lõi trắng
  function plOrb(x, y, r, col) {
    [[r, col, 'rgba(0,0,0,0)', 0.75], [r * 0.55, '#ffffff', col, 1]].forEach(([rad, inner, outer, al]) => {
      const g = ctx.createRadialGradient(x, y, 1, x, y, rad);
      g.addColorStop(0, inner); g.addColorStop(1, outer);
      const old = ctx.globalAlpha; ctx.globalAlpha = old * al;
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = old;
    });
  }
  // Thân tia: vẽ trong hệ tọa độ xoay quanh tay (trục +x = hướng bắn). SSJ Blue = God Kamehameha 3 lớp đỏ / xanh / trắng
  function plDrawBeam(s, col, hx, hy, len, th, fade, ang) {
    const blue = s.i === 3;
    const band = (t, edge, mid) => {
      const g = ctx.createLinearGradient(0, -t, 0, t);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.25, edge); g.addColorStop(0.5, mid); g.addColorStop(0.75, edge); g.addColorStop(1, 'rgba(0,0,0,0)');
      return g;
    };
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.globalAlpha = fade;
    if (blue) {
      ctx.fillStyle = band(th, 'rgba(255,59,59,0.9)', '#ff8a7a'); ctx.fillRect(0, -th, len, th * 2);             // viền ngoài đỏ Kaioken
      ctx.fillStyle = band(th * 0.68, '#1a7bff', '#6fe3ff'); ctx.fillRect(0, -th * 0.68, len, th * 1.36);          // thân xanh Blue
      ctx.fillStyle = '#ffffff'; gFillRect('#00d4ff', 16, 0, -th * 0.17, len, th * 0.34);                          // lõi trắng tinh khiết
      for (let k = 0; k < 2; k++) {   // 2 sợi xoắn ốc năng lượng chạy dọc thân tia
        ctx.beginPath();
        for (let x = 0; x <= len; x += 8) { const y = Math.sin(x * 0.06 - s.t * 34 + k * Math.PI) * th * 0.95; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.strokeStyle = k ? '#8feaff' : '#ff9a9a'; ctx.lineWidth = 3; gStroke(k ? '#00d4ff' : '#ff3b3b', 10);
      }
    } else {
      ctx.fillStyle = band(th, col, '#ffffff'); ctx.fillRect(0, -th, len, th * 2);
      ctx.fillStyle = '#ffffff'; gFillRect(col, 16, 0, -th * 0.22, len, th * 0.44);
    }
    const rings = 3 + (s.i >= 2 ? 1 : 0);
    for (let k = 0; k < rings; k++) {   // vòng năng lượng chạy dọc thân tia
      const p = (s.t * 2.2 + k / rings) % 1, rc = blue ? (k % 2 ? '#00d4ff' : '#ff5a5a') : col;
      ctx.strokeStyle = rc; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p * len, 0, 7, th * 1.2, 0, 0, Math.PI * 2); gStroke(rc, 10);
    }
    for (let k = 0; k < 9; k++) {   // tia lửa bắn ngược
      const p = (s.t * 4 + k * 0.111) % 1, an = Math.PI + (k - 4) * 0.22, rc = blue ? (k % 2 ? '#00d4ff' : '#ff5a5a') : col;
      ctx.strokeStyle = rc; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(an) * p * 46, Math.sin(an) * p * 46);
      ctx.lineTo(Math.cos(an) * (p * 46 + 10), Math.sin(an) * (p * 46 + 10));
      ctx.globalAlpha = fade * (1 - p); gStroke(rc, 8);
    }
    ctx.globalAlpha = fade;
    plOrb(0, 0, th * 1.4, col);
    if (s.i === 1) {   // tia chéo xuống: chớp nổ nơi chạm mặt đất
      const g = ctx.createRadialGradient(len, 0, 2, len, 0, th * 2.4);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.4, 'rgba(255,216,74,0.6)'); g.addColorStop(1, 'rgba(255,216,74,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(len, 0, th * 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // Lớp nằm SAU nhân vật: dư ảnh dịch chuyển (SSJ2), nửa sau thân Kim Long (SSJ3), hạt lửa đỏ-xanh sau lưng (Blue)
  function plDrawBackFx() {
    const h = player.height, s = PL.shot;
    if (s && s.i === 1) {
      const im = plImg();
      if (im.complete && im.naturalWidth > 0) {
        const w = h * im.naturalWidth / im.naturalHeight, gx = s.ox + player.width / 2, gy = s.oy + h / 2;
        const fade = clamp(1 - s.t / 0.85, 0, 1);
        ctx.save();
        ctx.globalAlpha = 0.34 * fade;
        ctx.drawImage(im, gx - w / 2, s.oy, w, h);   // bóng mờ ở vị trí cũ
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, h * 0.75);
        g.addColorStop(0, 'rgba(255,225,77,0.55)'); g.addColorStop(1, 'rgba(255,200,40,0)');
        ctx.globalAlpha = fade; ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(gx, gy, h * 0.42, h * 0.62, 0, 0, Math.PI * 2); ctx.fill();   // nhuộm vàng dư ảnh
        ctx.restore();
        if (s.t < 0.4) {   // 6 tia sét rút vào tâm dư ảnh
          const q = s.t / 0.4;
          for (let k = 0; k < 6; k++) {
            const an = (k / 6) * Math.PI * 2 + vfxRandom(-0.3, 0.3), d = 36 + (1 - q) * 90;
            drawBoltPath(makeZigzag(gx + Math.cos(an) * d, gy + Math.sin(an) * d * 1.3, gx, gy, 4, 6), 1 - q * 0.5, 1.8, ['#ffe14d', '#ffd84a', '#ffffff']);
          }
        }
      }
    }
    plDrawDragon(false);
    if (s && s.i === 3 && s.t > 0.12) {
      const bx = player.x + player.width * 0.22, by = player.y + h * 0.5, fs = clamp((0.85 - s.t) / 0.25, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 18; k++) {
        const p = (s.t * 3.2 + k * 0.0556) % 1;
        const yy = by + (plHash(k * 7.3) - 0.5) * h * 0.8 + p * (plHash(k * 3.1) - 0.5) * 30;
        const xx = bx - p * (70 + plHash(k * 1.7) * 90);
        ctx.globalAlpha = (1 - p) * 0.9 * fs;
        ctx.fillStyle = k % 2 ? '#ff4d4d' : '#43d9ff';
        ctx.beginPath(); ctx.arc(xx, yy, 2 + (1 - p) * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }
  function plDrawBack() {
    if (!plSel() || state !== 'running') return;
    const look = plLook(), c = PL_FORMS[look].c;
    const cx = player.x + player.width / 2 + plDx(), cy = player.y + player.height / 2, h = player.height;
    const hot = plBursting() || plAwake();
    plDrawBackFx();
    ctx.save();
    if (look > 0 || hot) {
      const col = hot && PL.form === 0 && !PL.silver ? '#ff4d4d' : c;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, h * 0.85);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = hot ? 0.55 : 0.3;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, cy, h * 0.6, h * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = col;
      for (let k = 0; k < (look >= 3 ? 14 : 7); k++) {   // hạt khí bốc lên
        const p = (worldTime * 1.6 + k * 0.137) % 1;
        ctx.fillRect(cx + Math.sin(k * 2.4 + worldTime * 3) * h * 0.45 * (1 - p * 0.5), player.y + h - p * h * 1.35, 3, 6 * (1 - p) + 2);
      }
    }
    if (PL.pillar > 0) {
      const p = 1 - PL.pillar / 0.6, pw = h * (0.9 - p * 0.35), foot = player.y + h;
      const g = ctx.createLinearGradient(cx - pw / 2, 0, cx + pw / 2, 0);
      g.addColorStop(0, 'rgba(190,200,255,0)'); g.addColorStop(0.3, '#c9d2ff'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.7, '#c9d2ff'); g.addColorStop(1, 'rgba(190,200,255,0)');
      ctx.globalAlpha = Math.min(1, PL.pillar / 0.2);
      ctx.fillStyle = g; ctx.fillRect(cx - pw / 2, 0, pw, foot);
      ctx.lineWidth = 4;
      [0, 0.3].forEach((delay) => {
        const q = clamp((p - delay) / (1 - delay), 0, 1);
        if (q <= 0) return;
        ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#e8ecff';
        ctx.beginPath(); ctx.ellipse(cx, foot, 24 + q * 200, 6 + q * 32, 0, 0, Math.PI * 2);
        gStroke('#b9a6ff', 14);
      });
      ctx.globalAlpha = 1;
    }
    if (look === 4) {
      for (let k = 0; k < 16; k++) {
        const p = (worldTime * 1.3 + k * 0.0625) % 1;
        const x = cx + Math.sin(k * 1.9) * h * 0.45 + Math.sin(worldTime * 5 + k) * 6;
        ctx.globalAlpha = (1 - p) * 0.7;
        ctx.fillStyle = k % 2 ? '#ffffff' : '#c39bff';
        ctx.beginPath(); ctx.ellipse(x, player.y + h - p * h * 1.4, 2.5 + p * 2, 7 + p * 6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (look === 3 && hot) {   // viền lửa đỏ
      ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, h * 0.55, h * 0.78 + Math.sin(worldTime * 22) * 4, 0, 0, Math.PI * 2);
      gStroke('#ff5a5a', 14);
    }
    if (PL.ring > 0) {
      const p = 1 - PL.ring / 0.7;
      ctx.globalAlpha = 1 - p; ctx.strokeStyle = c; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(cx, player.y + h, 30 + p * 150, 8 + p * 26, 0, 0, Math.PI * 2);
      gStroke(c, 12);
    }
    ctx.restore();
  }
  // A. Thái Dương Quyền: 12 tia nắng rẽ quạt toàn màn hình + 2 vòng sóng ánh sáng (chớp trắng tanFlash đặt ở plSolar)
  function plDrawSolar() {
    const S = PL.solar;
    if (!S) return;
    const q = clamp(S.t / S.life, 0, 1);
    const cx = player.x + player.width / 2, cy = player.y + player.height / 2;
    const R = Math.hypot(width, height);
    const len = R * Math.min(1, q * 3.2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(20, len));
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.35, 'rgba(255,236,150,0.55)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.fillStyle = g;
    ctx.globalAlpha = Math.pow(1 - q, 0.8);
    const half = 0.09 * (1 - q * 0.4);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + q * 0.35;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - half) * len, cy + Math.sin(a - half) * len);
      ctx.lineTo(cx + Math.cos(a + half) * len, cy + Math.sin(a + half) * len);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const core = ctx.createRadialGradient(cx, cy, 1, cx, cy, player.height * (0.5 + q * 0.6));
    core.addColorStop(0, 'rgba(255,255,255,' + (0.9 * (1 - q)) + ')'); core.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, player.height * (0.5 + q * 0.6), 0, Math.PI * 2); ctx.fill();
    for (let j = 0; j < 2; j++) {   // 2 vòng sóng ánh sáng lan rộng
      const qq = clamp((q - j * 0.18) / 0.82, 0, 1);
      if (qq <= 0 || qq >= 1) continue;
      ctx.globalAlpha = 1 - qq;
      ctx.strokeStyle = '#fff5c8'; ctx.lineWidth = 7 * (1 - qq) + 2;
      ctx.beginPath(); ctx.arc(cx, cy, qq * R * 0.85, 0, Math.PI * 2); gStroke('#ffd84a', 16);
    }
    ctx.restore();
  }
  // B. Sét Mặt Đất: luồng sét zic-zac chạy dọc mặt đường (groundY - 6), dài 340px
  function plDrawBolts() {
    PL.bolts.forEach(b => {
      const q = clamp(b.t / b.life, 0, 1), gy = groundY - 6, a = 1 - q * q;
      const front = b.x0 + b.reach * Math.min(1, b.t / 0.16);
      drawBoltPath(makeZigzag(b.x0, gy, front, gy, 16, 13), a, 3.2, ['#ffe14d', '#ffd84a', '#ffffff']);
      drawBoltPath(makeZigzag(b.x0, gy - 4, front, gy - 4, 12, 9), a * 0.7, 1.6, ['#7dff9a', '#fff8c4', '#ffffff']);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(front, gy, 1, front, gy, 26);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,225,77,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(front, gy, 26, 0, Math.PI * 2); ctx.fill();   // đầu tia
      ctx.restore();
      b.hits.forEach(hh => {   // vòng nổ tại vật cản bị hất văng
        const p = hh.t / 0.3;
        if (p >= 1) return;
        ctx.save();
        ctx.globalAlpha = 1 - p; ctx.strokeStyle = '#fff1a0'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(hh.x, gy - 10, 10 + p * 44, 6 + p * 22, 0, 0, Math.PI * 2); gStroke('#ffd84a', 10);
        ctx.restore();
      });
    });
  }
  // D. God Bind: 2 vòng năng lượng (trong xanh ngọc #00d4ff, ngoài đỏ #ff3b3b) siết lại + 4 sợi dây nối từ tay tới vật cản
  function plDrawBinds() {
    if (!PL.binds.length) return;
    const hx = player.x + player.width * 0.9, hy = player.y + player.height * 0.45;
    PL.binds.forEach(b => {
      const o = b.o, q = clamp(b.t / b.dur, 0, 1);
      const ox = o.x + o.w / 2, oy = o.y + o.h / 2, R = Math.max(o.w, o.h) * 0.6 + 14;
      ctx.save();
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const col = k % 2 ? '#ff3b3b' : '#00d4ff', off = Math.sin(worldTime * 11 + k * 1.7) * 18 + (k - 1.5) * 9;
        ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.9 * (1 - q * 0.3);
        ctx.beginPath(); ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo((hx + ox) / 2, (hy + oy) / 2 + off, ox + Math.cos(k * 1.57) * R * 0.4, oy + Math.sin(k * 1.57) * R * 0.4);
        gStroke(col, 8);
      }
      [['#ff3b3b', 1.65 - 0.6 * q, 1], ['#00d4ff', 1.15 - 0.4 * q, -1]].forEach(([col, k, dir]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.globalAlpha = 0.95;
        ctx.setLineDash([12, 7]); ctx.lineDashOffset = -worldTime * 70 * dir;
        ctx.beginPath(); ctx.ellipse(ox, oy, R * k, R * k * 0.9, worldTime * dir * 0.8, 0, Math.PI * 2); gStroke(col, 12);
      });
      ctx.setLineDash([]);
      ctx.restore();
    });
  }
  function plDrawFist(x, y, sc, a) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.globalAlpha = a * 0.6;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#e8f4ff'); g.addColorStop(1, 'rgba(185,166,255,0.15)');
    ctx.fillStyle = g; ctx.strokeStyle = '#b9a6ff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2); gFillStroke('#b9a6ff', 12);
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(13, -9 + k * 6, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }   // 4 khớp ngón
    ctx.beginPath(); ctx.ellipse(-2, 12, 8, 5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();                                   // ngón cái
    ctx.restore();
  }
  // E. Đấm Sóng Không Khí: 3–4 nắm đấm bạc-tím liên tiếp + vòng sóng áp lực elip thẳng đứng + vệt gió + hạt bạc
  function plDrawPunches() {
    PL.punches.forEach(p => {
      const h = player.height, sx = player.x + player.width * 0.62, sy = player.y + h * 0.36;
      for (let j = 0; j < p.n; j++) {
        const tj = p.t - j * 0.07;
        if (tj < 0) continue;
        const fy = sy + (j % 2 ? 8 : -6);
        if (tj < 0.28) {   // nắm đấm + dư ảnh
          const fx = sx + 20 + clamp(tj / 0.22, 0, 1) * 180, fa = 1 - (tj / 0.28) * (tj / 0.28);
          for (let m = 3; m >= 1; m--) plDrawFist(fx - m * 22, fy, 0.9, fa * 0.5 / m);
          plDrawFist(fx, fy, 1, fa);
        }
        const q = clamp(tj / 0.45, 0, 1);
        if (q >= 1) continue;
        const wx = sx + 40 + q * 330, rx = 10 + 22 * q, ry = h * (0.28 + 0.55 * q);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.fillStyle = 'rgba(232,244,255,' + (0.1 * (1 - q)) + ')';
        ctx.strokeStyle = 'rgba(236,244,255,' + ((1 - q) * 0.75) + ')'; ctx.lineWidth = 3.5 - 2 * q;
        ctx.beginPath(); ctx.ellipse(wx, fy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); gStroke('#b9a6ff', 10);   // vòng sóng áp lực
        ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffffff';
        for (let m = 0; m < 5; m++) {   // vệt gió sắc lẹm
          const yy = fy + (plHash(p.seed + j * 13 + m) - 0.5) * h, ln = 50 + plHash(p.seed + j * 7 + m * 3) * 70;
          ctx.globalAlpha = (1 - q) * 0.6;
          ctx.beginPath(); ctx.moveTo(wx - ln, yy); ctx.lineTo(wx + 8, yy); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (let m = 0; m < 8; m++) {   // hạt ánh sáng bạc tỏa ra
          const hx0 = plHash(p.seed + j * 5 + m * 1.7), hy0 = plHash(p.seed + j * 3 + m * 2.9);
          const px = wx - hx0 * 120 * (0.4 + q), py = fy + (hy0 - 0.5) * h * (0.6 + q * 0.9);
          ctx.globalAlpha = (1 - q) * 0.9; ctx.fillStyle = m % 2 ? '#ffffff' : '#c9b8ff';
          ctx.fillRect(px, py, 2.4, 2.4);
        }
        ctx.restore();
      }
    });
  }
  function plDrawFront() {
    if (!plSel() || state !== 'running') return;
    const look = plLook(), c = PL_FORMS[look].c;
    const h = player.height, cx = player.x + player.width / 2 + plDx();
    plDrawSolar();
    plDrawBolts();
    plDrawBinds();
    plDrawPunches();
    plDrawDragon(true);
    if (look === 1 || look === 2) {
      const cy = player.y + h / 2, rx = player.width * 0.52, ry = h * 0.54;
      const n = 3 + (Math.random() < 0.5 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        const a0 = (k / n) * Math.PI * 2 + vfxRandom(0, 1.2), a1 = a0 + vfxRandom(0.45, 0.8);
        drawBoltPath(makeZigzag(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry, 4, 5), 0.9, 1.8, ['#ffe14d', '#7dff9a', '#ffffff']);
      }
    }
    const s = PL.shot;
    ctx.save();
    if (s && s.i !== 2) {   // SSJ3 (i = 2) dùng Đòn Lao Hóa Rồng thay cho tia đứng yên
      const col = PL_FORMS[s.i].c, lifted = s.i === 1;
      const hx = player.x + player.width * 0.9;
      const hy = player.y + h * 0.5 - (lifted ? h * 0.7 : 0);
      if (!s.fired) {
        const q = clamp(s.t / 0.22, 0, 1);
        plOrb(hx, hy, 10 + q * 26, col);
        for (let k = 0; k < 4; k++) {   // tia sét hút vào tâm tay
          const an = k * Math.PI / 2 + vfxRandom(-0.5, 0.5), d = 62 - q * 24;
          drawBoltPath(makeZigzag(hx + Math.cos(an) * d, hy + Math.sin(an) * d, hx, hy, 4, 6), 0.9, 1.6, [col, '#ffffff', '#ffffff']);
        }
        if (lifted) plDrawStar(player.x + player.width / 2, hy, h * (0.35 + 0.95 * Math.sin(q * Math.PI * 0.5)), 0.95);   // lóe sáng chữ thập trên không
      } else {
        const u = clamp((s.t - 0.22) / 0.63, 0, 1);
        let ang = 0, len = Math.max(0, Math.min(width - hx, PL_FORMS[s.i].reach)) * Math.min(1, u * 4);
        if (lifted) {   // Kamehameha chéo xuống mặt đất
          const tx = hx + Math.min(PL_FORMS[1].reach, width - hx), ty = groundY - 6;
          ang = Math.atan2(ty - hy, tx - hx);
          len = Math.hypot(tx - hx, ty - hy) * Math.min(1, u * 4);
          plDrawStar(player.x + player.width / 2, hy, h * 0.5 * (1 - u), 0.8 * (1 - u));
        }
        const th = (18 + s.i * 7) * (s.i === 3 ? 1.45 : 1) * (1 + Math.sin(s.t * 34) * 0.16);   // God Kamehameha dày thêm 45%
        const fade = clamp((0.85 - s.t) / 0.2, 0, 1);
        plDrawBeam(s, col, hx, hy, len, th, fade, ang);
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    PL.texts.forEach((tx, i) => {   // chữ nổi (+1 GIÁP TIẾN HÓA!, GOD BIND!, THÁI DƯƠNG QUYỀN!)
      const p = 1 - tx.t / tx.max, x = clamp(cx, 90, width - 90), y = player.y - 18 - p * 38 - i * 24;
      ctx.globalAlpha = clamp(tx.t / 0.4, 0, 1);
      ctx.font = `900 ${Math.round(Math.min(22, width * 0.05))}px sans-serif`;
      ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(15,25,40,.9)'; ctx.fillStyle = tx.color;
      ctx.strokeText(tx.text, x, y); gFillText(tx.color, 10, tx.text, x, y);
    });
    if (PL.banner) {
      ctx.globalAlpha = clamp(PL.banner.t / 0.4, 0, 1);
      ctx.textAlign = 'center';
      ctx.font = `italic 900 ${Math.round(Math.min(30, width * 0.065))}px serif`;
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.fillStyle = '#ffffff';
      ctx.strokeText(PL.banner.text, width / 2, height * 0.26);
      gFillText(c, 14, PL.banner.text, width / 2, height * 0.26);
    }
    ctx.restore();
  }
  function plHud() {
    const f = PL_FORMS[plLook()];
    if (plAwake()) return { pct: (PL.awake - elapsedRun) / plAwakeTime() * 100, on: true, label: `BẢN NĂNG VÔ CỰC · KI VÔ CỰC · ${(PL.awake - elapsedRun).toFixed(1)}s` };
    const tail = plBursting() ? ` · ${PL_FORMS[PL.form].burst} ${(PL.burst - elapsedRun).toFixed(1)}s` : '';
    return { pct: PL.ki / plCap() * 100, on: plBursting(), label: `${f.name} · KI ${fmt(PL.ki)}/${fmt(plCap())}${tail}` };
  }
  function plBtn() {
    const i = plAttack(), wait = Math.ceil(PL.readyAt - elapsedRun), cost = plCost();
    return { icon: '🌩️', text: wait > 0 ? `${PL_FORMS[i].move} · ${wait}s` : `${PL_FORMS[i].move} · ${cost}`, dim: wait > 0 || PL.ki < cost };
  }

  let runCoins = 0;
  let overAt = 0;
  let overTimer = 0;
  // --- V15: Crystal, vật phẩm, nhiệm vụ, Key, hiệu ứng katana ---
  let crystals = 0;
  let owned = { phatgoku: false, trongjet: false, toduy: false, duyquandoi: false, trieu: false, tan: false, phat: false, onghai: false, tien: false, quang: false, duongtao: false, buibang: false, ryomen: false, nguyen: false, messi: false, viet: false, supertien: false, trongriding: false, tienSkin: false, tanSkin: false, toduySkin: false, trieuSkin: false, trongSkin: false, duyquandoiSkin: false };   // trongSkin: Skin S+ Collab Trọng Noble
  let equippedSkin = { tien: false, tan: false, toduy: false, trieu: false, trong: false, duyquandoi: false }; // V20: đang mặc skin "Tiến Trọng Duy" hay không (lưu localStorage)
  const TIEN_PRICE = 10000;             // Shop Đặc Biệt: mua nhân vật Tiến vĩnh viễn (Coin)
  const QUANG_PRICE = 100000;           // Shop Đặc Biệt: mua nhân vật Quang vĩnh viễn (Coin)
  const TIEN_SKIN_CRYSTAL = 20;         // Shop Cao Cấp: skin Tiến Trọng Duy bằng Crystal...
  const TIEN_SKIN_COIN = 7500;          // ...hoặc bằng Coin
  // Black Friday · Trọng Riding (limited 6 ngày, mốc cố định theo giờ Việt Nam)
  const BF_START_MS = Date.parse('2026-11-22T00:00:00+07:00');
  const BF_END_MS = BF_START_MS + 6 * 24 * 60 * 60 * 1000;
  const BF_PRICE_ORIGINAL = 200;
  const BF_PRICE_SALE = 150;
  const bfEnded = (now = Date.now()) => now >= BF_END_MS;
  function bfTimeLeftText(now = Date.now()) {
    const ms = Math.max(0, BF_END_MS - now);
    const d = Math.floor(ms / 86400000);
    const h = Math.floor((ms % 86400000) / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${d} ngày ${h} giờ ${m} phút`;
  }
  const tienSkinOn = (key = selectedCharacter) => key === 'tien' && (!tpCopy || tpCopy === 'tien') && (tpCopy === 'tien' || (!!owned.tienSkin && !!equippedSkin.tien));
  // V25 — Skin S+ giới hạn "Tân Nika" (đấu giá trong popup Sự kiện, event.js): gắn trực tiếp vào nhân vật Tân.
  // V26.7: khi Triều Prime đang copy kỹ năng, các skin của nhân vật được copy luôn bị tắt (chỉ chạy chiêu gốc)
  let tpRun = false;        // ván này đang chơi Triều Prime (kỹ năng chủ động VUA THỰC HÀNH)
  let tpCopy = null;        // key nhân vật đang được copy (null = không copy)
  const tanNikaOn = (key = selectedCharacter) => key === 'tan' && !tpCopy && !!owned.tanSkin && !!equippedSkin.tan;
  // V26.7 — Skin S+ giới hạn "Triều Prime" (sự kiện Phòng Thí Nghiệm Thực Hành, event.js): gắn vào nhân vật Triều.
  const trieuPrimeOn = (key = selectedCharacter) => key === 'trieu' && !!owned.trieuSkin && !!equippedSkin.trieu;
  const TRIEU_PRIME_SRC = 'assets/trieu-prime.png';
  const trieuPrimeSprite = new Image();
  trieuPrimeSprite.src = TRIEU_PRIME_SRC;
  // =====================================================================
  // V28 — SKIN S+ COLLAB "TRỌNG NOBLE" (Quý Tộc · × PTT Play) gắn vào nhân vật Trọng "Sét" (key 'trong')
  //  • Bỏ hoàn toàn sấm sét. Cứ mỗi 1.500m (Lv2: 1.300m; trận Boss: mỗi 26s tự rơi) sinh 1 "Bệ Cắm Cờ PTT" trên mặt đường.
  //  • Chạm Bệ Cờ → KHỞI NGHĨA PTT 15s (Lv3: 18s; 🔋 +15%; Boss -50%): Trọng Riding dẫn đầu +55px húc văng vật cản & lấp hố nước,
  //    Trọng Noble giữa cầm cờ PTT, Trọng "Sét" bọc hậu -48px; miễn nhiễm 100% (qua IMMUNE_SKILL_CHARS) + 0,6s hạ cánh an toàn.
  //  • V28.1: mốc Bệ Cờ cộng dồn +100m mỗi lần chạm (tối đa 12 lần, không tính Boss) · 1,2s cuối Khởi Nghĩa: đòn kết trận "Tam Long Hợp Kích" (sóng kiếm khí 450px).
  //  • V28.1: hết Khởi Nghĩa → 8s HỘ VỆ (2 bản sao bám theo, đỡ đòn 1 lần rồi rút) · nút HÓA VAI (E/S) → 4,5s hóa Trọng Riding / Trọng "Sét" (50/50) + 0,6s hạ cánh.
  //  • Mọi hiệu ứng dùng Math.random / vfxRandom, KHÔNG dùng window.gameRand → không lệch seed Solo 1v1.
  // =====================================================================
  const duyRamboOn = (key = selectedCharacter) => key === 'duyquandoi' && !tpCopy && !!owned.duyquandoiSkin && !!equippedSkin.duyquandoi;
  const rbLv = () => upgrades.duyquandoi || 1;
  const rbBase = () => (rbLv() >= 3 ? 120 : rbLv() >= 2 ? 90 : 60);
  const rbSwap = () => (rbLv() >= 2 ? 1.3 : 2);
  const rbCap = () => (durationRun ? Math.round(rbBase() * 115 / 100) : rbBase());   // 69 / 104 / 138
  const RB_NEXT = {
    2: { title: 'Băng Đạn Mở Rộng', desc: 'Băng đạn 60 → 90 viên, chờ lên đạn/hạ súng 2,0s → 1,3s (bấm 1 lần, hết chờ tự xả đạn).' },
    3: { title: 'Hỏa Lực Tốc Độ', desc: 'Băng đạn 90 → 120 viên, tốc độ đạn +25%.' }
  };
  const trongNobleOn = (key = selectedCharacter) => key === 'trong' && !tpCopy && !!owned.trongSkin && !!equippedSkin.trong;
  const TRONG_NOBLE_SRC = 'assets/trong-noble.png';
  const tnSprite = new Image();
  tnSprite.onload = () => { if (state !== 'running') render(); };
  tnSprite.onerror = () => console.error('Không tải được ảnh Trọng Noble: ' + TRONG_NOBLE_SRC);
  tnSprite.src = TRONG_NOBLE_SRC;
  const TRONG_NOBLE_NEXT = {
    2: { title: 'Cột Mốc Gần Hơn', desc: 'Giảm mốc sinh Bệ Cắm Cờ PTT từ 1.500m xuống 1.300m (mỗi lần chạm Bệ Cờ, mốc kế tiếp +50m, tối đa 8 lần; cứ 3 lần Khởi Nghĩa hồi +1 Giáp).' },
    3: { title: 'Ngọn Cờ Bền Bỉ', desc: 'Tăng Khởi Nghĩa PTT từ 15 lên 18 giây — cuối chiêu có đòn Tam Long Hợp Kích, sau chiêu có 8 giây Hộ Vệ và kỹ năng chủ động Hóa Vai 4,5s.' },
    4: { title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
  };
  const TN_MILESTONE = 1500, TN_MILESTONE_LV2 = 1300;   // mốc mét sinh Bệ Cờ
  const TN_BOSS_DROP = 26;                              // trận Boss: Bệ Cờ tự rơi định kỳ (giây)
  const TN_RIDER_DX = 55, TN_REAR_DX = -48;             // Trọng Riding dẫn đầu +55px · Trọng "Sét" bọc hậu -48px
  const TN_GRACE = 0.6;                                 // bất tử hạ cánh sau Khởi Nghĩa (giây)
  const TN_POLE_X = 0.195;                              // đỉnh cán tre nằm ở 19,5% chiều ngang ảnh (đỉnh ảnh)
  const TN_STACK_STEP = 50, TN_STACK_MAX = 8;           // mỗi lần chạm Bệ Cờ: mốc kế tiếp +50m, tối đa 8 lần (+400m)
  let tnCastCount = 0;
  const TN_GUARD = 8, TN_GUARD_WARN = 2;                // cửa sổ Hộ Vệ sau Khởi Nghĩa (giây) · 2s cuối nhấp nháy cảnh báo
  const TN_FORM = 4.5, TN_FORM_GRACE = 0.6, TN_ABSORB_GRACE = 0.8;   // Hóa Vai 4,5s · bất tử hạ cánh 0,6s · bất tử sau đỡ đòn 0,8s
  const TN_FINALE = 1.2, TN_FINALE_RANGE = 450;         // đòn kết trận Tam Long Hợp Kích: 1,2s cuối · sóng kiếm khí 450px
  const tnBase = (key = 'trong') => ((upgrades[key] || 1) >= 2 ? TN_MILESTONE_LV2 : TN_MILESTONE);
  const tnMilestone = (key = 'trong') => tnBase(key) + TN_STACK_STEP * tnStack;   // mốc hiện tại = mốc gốc + 100m × số lần đã chạm
  let tnStartScore = 0, tnPending = false, tnBossTimer = TN_BOSS_DROP;
  let tnPedestals = [], tnWasActive = false, tnGraceUntil = 0, tnFx = [];
  let tnStack = 0;                                       // số lần chạm Bệ Cờ thành công (cộng dồn mốc mét)
  let tnGuard = false, tnGuardUntil = 0;                 // cửa sổ Hộ Vệ 8s
  let tnForm = null, tnFormUntil = 0, tnFormLen = 0, tnFormTimer = 0, tnFormPrevGround = true;   // Hóa Vai: 'rider' | 'set'
  let tnFinaleFired = false, tnWave = null, tnBanner = null, tnSummon = null, tnCarpetPhase = 0;
  const tnFormNow = () => trongNobleOn() && state === 'running' && tnForm !== null && elapsedRun < tnFormUntil;
  const tnGuardNow = () => trongNobleOn() && state === 'running' && tnGuard && elapsedRun < tnGuardUntil && !(skillTriggered && elapsedRun < skillActiveUntil);
  const tnGraceNow = () => trongNobleOn() && state === 'running' && (elapsedRun < tnGraceUntil || tnFormNow());   // bất tử: hạ cánh / sau đỡ đòn / đang Hóa Vai
  const tnFormSeconds = () => {   // 4,5s · 🔋 +15% · Boss -50%
    let v = TN_FORM;
    if (durationRun) v = Math.round(v * 1.15 * 10) / 10;
    if (bossMode) v = Math.round(v * window.GameBridge.boss.cfg.skillMult * 10) / 10;
    return v;
  };
  const tnActiveNow = () => trongNobleOn() && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil;
  const TAN_NIKA_SRC = 'assets/tan-nika.png';
  // Mô tả nâng cấp thật của Tân Nika (hiện trên thẻ nhân vật khi đang mặc skin)
  const TAN_NIKA_NEXT = {
    2: { title: 'Thức Tỉnh Nhanh Hơn', desc: 'Giảm hồi chiêu Hóa Thân Nika từ 46 xuống 42 giây (37s sau Thức Tỉnh).' },
    3: { title: 'Nhịp Trống Bền Bỉ', desc: 'Tăng thời gian Hóa Thân Nika từ 24 lên 27 giây; thưởng ép bẹp tăng từ 15 lên 20 Coin/vật.' },
    4: { title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
  };
  const TAN_NIKA_MUSIC = 'assets/drums-of-liberation-remix.mp3';
  const TAN_NIKA_CHORUS_AT = 170.0;   // 2:50 — đoạn điệp khúc cao trào
  const TAN_NIKA_FINALE = 1.5;        // 1,5 giây cuối: Cây Chổi Khổng Lồ
  const TAN_NIKA_COIN = 15;           // Coin mỗi vật cản bị ép bẹp (Lv3: 20)
  const TAN_NIKA_COIN_LV3 = 20;
  let tanAwakened = false;            // Nội tại ẩn "Thức Tỉnh Nhịp Trống" đã kích hoạt trong ván này
  let tanWasNika = false;             // khung hình trước đang ở dạng Nika?
  let tanBroomLaunched = false;
  let tanBigBroom = null;             // Cây Chổi Khổng Lồ cuối chiêu
  let tanSquashed = [];               // vật cản bị ép bẹp (chỉ để vẽ)
  let tanFx = [];                     // chữ +Coin, sóng xung chấn
  let tanHakiTimer = 0;               // V26.9: bộ đếm tích lũy 1,0s cho 2 nội tại Haki Bá Vương / Thức Tỉnh Tức Thì
  let tanFlash = 0;                   // chớp trắng toàn màn hình
  let tanGraceUntil = 0;              // bất tử ngắn sau khi hết chiêu để đáp đất an toàn
  // [TÂN GEAR] trạng thái dạng Gear của Tân bản gốc
  let tanBaseForm = 'broom';          // 'broom' | 'g2' | 'g3' | 'g4'
  let tanBaseSpeedApplied = false;    // Gear 2: cờ hoàn trả tốc độ 1,3×
  let tanG3PrevGround = true;         // Gear 3: phát hiện khoảnh khắc tiếp đất
  let tanG4ShotTimer = 0;             // Gear 4: nhịp 0,5s phóng đấm Haki
  let tanBaseFx = [];                 // hạt / sóng / cú đấm VFX Gear
  let tanBaseTrail = [];              // Gear 2: độ cao các khung trước (dư ảnh)
  let tanWaves = [];                  // sóng "Đường Cao Su" gợn trên mặt đường
  let tanFists = [];                  // cú đấm cao su khổng lồ từ trên trời
  let tanFistTimer = 0;               // đếm 2,6s giữa các cú đấm
  let tanBigJump = false;             // đang trong cú nhảy cao su vọt cao
  const TAN_FIST_INTERVAL = 2.6;
  const tanNikaSprite = new Image();
  tanNikaSprite.onerror = () => console.error('Không tải được ảnh Tân Nika: ' + TAN_NIKA_SRC);
  tanNikaSprite.src = TAN_NIKA_SRC;
  // =====================================================================
  // V26 — SKIN S+ GIỚI HẠN "TÔ DUY BUDDHA" (trao thưởng từ sự kiện Chiến Dịch Bóng Ma Katana, event.js)
  //  • Skill 1 chủ động: VẠN PHẬT TRẢM KHÔNG (nút ⚔️ / phím E, S)   • Skill 2 theo chu kỳ: CÂN ĐẨU VÂN · CHÂN LONG HỘ THỂ
  //  • Nội tại: LUÂN HỒI NGỘ ĐẠO (quay bằng Math.random — KHÔNG dùng window.gameRand nên không lệch seed Solo 1v1)
  //  • Tuyệt đối không có cơ chế cộng Coin trong bộ kỹ năng này.
  // =====================================================================
  const toduyBuddhaOn = (key = selectedCharacter) => key === 'toduy' && !tpCopy && !!owned.toduySkin && !!equippedSkin.toduy;
  const TODUY_BUDDHA_SRC = 'assets/to-duy-buddha.png';
  const tdSprite = new Image();
  tdSprite.onload = () => { if (state !== 'running') render(); };
  tdSprite.onerror = () => console.error('Không tải được ảnh Tô Duy Buddha: ' + TODUY_BUDDHA_SRC);
  tdSprite.src = TODUY_BUDDHA_SRC;
  const TODUY_BUDDHA_NEXT = {
    2: { title: 'Trảm Không Tốc Biến', desc: 'Giảm hồi Vạn Phật Trảm Không từ 10 xuống 8,0 giây; hồi Cân Đẩu Vân từ 40 xuống 35 giây.' },
    3: { title: 'Mây Vàng Bền Bỉ', desc: 'Tăng thời gian duy trì Cân Đẩu Vân · Chân Long Hộ Thể từ 18 lên 21 giây.' },
    4: { title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
  };
  const TD_SLASH_RANGE = 360;        // Ấn Ký Phật Quang lao tới trước 360px
  const TD_SLASH_SPEED = 980;        // px/s
  const TD_LAYER_GAP = 25;           // Tầng Mây Thấp: cách mặt đất 25px
  const TD_DRAGON_INTERVAL = 2.2;    // Kim Long lao tới mỗi 2,2 giây
  const TD_DRAGON_DASH = 420;        // quãng lao của Kim Long
  const TD_DRAGON_LEN = 240;         // chiều dài thân rồng
  const TD_RIFT_LIFE = 1.2;          // Vết Rách Không Gian tồn tại 1,2 giây
  const TD_GRACE = 0.8;              // đáp đất an toàn sau khi hết chiêu
  const TD_FONT = "'Noto Serif CJK SC','Noto Sans CJK SC','Songti SC','SimSun','Microsoft YaHei',serif";
  let tdSlashReadyAt = 0;            // mốc (elapsedRun) Skill 1 sẵn sàng
  let tdSeals = [];                  // Ấn Ký Phật Quang đang bay
  let tdLayer = 0;                   // 0 = Tầng Mây Thấp · 1 = Tầng Mây Cao
  let tdWasCloud = false;
  let tdGraceUntil = 0;
  let tdFx = [];                     // bụi sao, tàn lửa, sóng xung kích
  let tdRifts = [];                  // Vết Rách Không Gian
  let tdDragon = null;               // Kim Long
  let tdNextBonus = 0;               // Chân Kinh: +3–5s duy trì cho lần bật chiêu kế tiếp
  let tdSlashCount = 0;              // V28.6: đếm số lần Vạn Phật Trảm Không
  let tdNextMult = 1;                // Đại Giác Ngộ: ×2 duy trì cho lần bật chiêu kế tiếp
  let tdDurLocked = 0;               // thời lượng duy trì đã chốt lúc bật chiêu (HUD không nhảy số)
  let tdCloudA = 0;                  // độ hiện của Cân Đẩu Vân (0..1)
  let tdStarTimer = 0;
  const tdSlashCd = (key = 'toduy') => {
    let v = (upgrades[key] || 1) >= 2 ? 8.0 : 10;   // V28.5: Lv2 8,5s → 8,0s
    if (state === 'running' && hourglassRun && key === selectedCharacter) v = Math.round(v * 0.85 * 10) / 10;
    return v;
  };
  const tdCloudNow = () => toduyBuddhaOn() && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil;
  const tdGraceNow = () => toduyBuddhaOn() && state === 'running' && elapsedRun < tdGraceUntil;
  // Nhân vật có kỹ năng theo chu kỳ (hồi chiêu + duy trì)? Tiến gốc chỉ có Nhảy kép chủ động nên không có.
  const tkSprite = new Image(); tkSprite.src = 'assets/mu-rat-kiem-thanh.png';
  const TK_KEY = 'duyMapChayDiMuratSkin';
  let tkEquip = false; try { tkEquip = localStorage.getItem(TK_KEY) === '1'; } catch (e) {}
  const TK_NEXT = {
    2: { title: 'Luân Hồi Tốc Biến', desc: 'Giảm yêu cầu tích Ấn Ký từ 5 xuống 4 vật cản/Ấn Ký và giảm tổng Ấn Ký cần thiết từ 5 xuống 4.' },
    3: { title: 'Thánh Quang Vĩnh Cửu', desc: 'Tăng thời gian duy trì Thiên Luân Phán Quyết từ 12 lên 14 giây; tốc độ lướt khi bật chiêu tăng từ 1,15× lên 1,25×.' },
    4: { title: 'Chống chịu +1', desc: 'Chịu được thêm một lần va chạm trong mỗi lượt.' }
  };
  const tkUnlocked = () => best > 50000 && isMuRatUnlocked();
  const muratSkinOn = (key = selectedCharacter) => key === 'murat' && !tpCopy && tkEquip && tkUnlocked();
  const hasTimedSkill = (key = selectedCharacter) => !muratSkinOn(key) && key !== 'phat' && key !== 'phatgoku' && key !== 'nguyen' && key !== 'messi' && !trongNobleOn(key) && !duyRamboOn(key) && (key !== 'tien' || tienSkinOn('tien')); // Phát: tích Nộ chủ động, không theo hồi chiêu
  const charName = (key) => (muratSkinOn(key) ? 'Mu Rát · Thiên Luân' : duyRamboOn(key) ? 'Duy Rambo' : trongNobleOn(key) ? 'Trọng Noble' : tienSkinOn(key) ? 'Tiến Trọng Duy' : trieuPrimeOn(key) ? 'Triều Prime' : tanNikaOn(key) ? 'Tân Nika' : toduyBuddhaOn(key) ? 'Tô Duy Buddha' : upgradeConfig[key].name);
  const charSkillName = (key) => (muratSkinOn(key) ? 'THIÊN LUÂN PHÁN QUYẾT' : duyRamboOn(key) ? 'HỎA LỰC RAMBO' : trongNobleOn(key) ? 'KHỞI NGHĨA PTT' : tienSkinOn(key) ? upgradeShowcaseInfo.tien.skinSkill : trieuPrimeOn(key) ? 'VUA THỰC HÀNH' : tanNikaOn(key) ? 'THỨC TỈNH NIKA' : toduyBuddhaOn(key) ? 'VẠN PHẬT TRẢM KHÔNG' : upgradeShowcaseInfo[key].skill);
  let inventory = { shield: 0, magnet: 0, hourglass: 0, duration: 0 };
  let equipped = { shield: false, magnet: false, hourglass: false, duration: false };
  let miniKeys = 0;
  let bossUnlocked = false; // V19: đã mở khóa vĩnh viễn chế độ Đánh Boss (lưu localStorage)
  let bossMode = false;     // true khi đang trong trận Đánh Boss (không tính điểm mét)
  let questData = null;
  let challengeData = null; // V20.1: Thử thách 3 ngày (lưu localStorage 'duyMapChayDiChallenge')
  let runItems = { shield: false, magnet: false, hourglass: false, duration: false };
  let hourglassRun = false;
  let durationRun = false;
  let runSkillCount = 0;
  let runBusHits = 0;
  let sliceFX = [];
  let slashFX = [];
  const NINJA_REACH = 150; // tầm chém phía trước nhân vật (px)
  try {
    coinBalance = Math.max(0, Number(localStorage.getItem('duyMapChayDiCoins') || 0));
    const savedUpgrades = JSON.parse(localStorage.getItem('duyMapChayDiUpgrades') || '{}');
    for (const key of Object.keys(upgrades)) upgrades[key] = Math.max(1, Math.min(4, Number(savedUpgrades[key] ?? (key === 'phatgoku' ? savedUpgrades.phatloi : undefined)) || 1));
  } catch (_) { /* local storage may be unavailable */ }

  function saveEconomy() {
    try {
      localStorage.setItem('duyMapChayDiCoins', String(coinBalance));
      localStorage.setItem('duyMapChayDiUpgrades', JSON.stringify(clanWarSaveUp || upgrades));   // [CLAN]
    } catch (_) { /* local storage may be unavailable */ }
  }
  function skillInterval(key = selectedCharacter) {
    const lv = upgrades[key] || 1;
    if (key === 'murat' && muratSkinOn()) return (lv >= 3 ? 14 : 12) * (durationRun ? 1.15 : 1) * (bossMode ? 0.5 : 1);
    let value;
    if (key === 'tien') value = tienSkinOn('tien') ? (lv >= 2 ? 46 : 50) : 0; // Tiến gốc: Nhảy kép không hồi chiêu
    else if (key === 'toduy') value = toduyBuddhaOn('toduy') ? (lv >= 2 ? 35 : 40) : (lv >= 2 ? 22 : 25); // V26 Buddha: Cân Đẩu Vân hồi 40s / Lv2 36s
    else if (key === 'trongjet') value = lv >= 2 ? 13 : 16;
    else if (key === 'duyquandoi') value = lv >= 2 ? 33 : 38;
    else if (key === 'trieu' && trieuPrimeOn('trieu')) value = lv >= 2 ? 19 : 21;   // V28.8 Triều Prime: VUA THỰC HÀNH hồi 21s / Lv2 19s (chủ động) — cân bằng
    else if (key === 'trieu') {
      value = (lv >= 2 ? 31 : 36) - (score >= 4000 ? 3 : score >= 2000 ? 1 : 0);
      if (key === 'trieu' && state === 'running' && trieuCycleBuff) value *= 0.65;   // cường hóa 1 chu kỳ: -35% hồi chiêu
    }
    else if (key === 'tan') {
      if (tanNikaOn('tan')) {
        value = lv >= 2 ? 42 : 46; // V25 Skin Tân Nika: hồi 46s / Lv2+ 42s
        if (state === 'running' && tanAwakened) value -= 5; // Nội tại ẩn "Thức Tỉnh Nhịp Trống": -5s vĩnh viễn trong ván
      } else value = lv >= 2 ? 24 : 27; // V22: Ném chổi — hồi chiêu 27s, Lv2 còn 24s
    }
    else if (key === 'phat') value = 0; // V23: Phát không có hồi chiêu theo thời gian (tích Nộ)
    else if (key === 'nguyen') value = 0; // [NGUYỆN] chủ động theo Thước Đo, không hồi chiêu theo thời gian
    else if (key === 'onghai') value = lv >= 2 ? 27 : 30;
    else if (key === 'quang') value = lv >= 2 ? 12.5 : 15;
    else if (key === 'duongtao') value = lv >= 2 ? 32 : 34; // Skill 2: Bốc đầu nón 3/4
    else if (key === 'buibang') value = lv >= 3 ? 45 : 60;   // [BÙI BẰNG] thời gian phạt quá tải
    else if (key === 'ryomen') {   // [RYOMEN] hồi 36s / Lv2 34s · Ngón 1: -1s vĩnh viễn trong ván
      value = lv >= 2 ? 34 : 36;
      if (state === 'running' && key === selectedCharacter && ryomenFingers >= 1) value -= 1;
      if (state === 'running' && darkForestMode && !tpCopy) value = Math.round(value * 0.95 * 10) / 10;   // [DARKFOREST] Ryomen ở Dark Forest: -5% hồi chiêu
    }
    else if (key === 'trong') value = lv >= 2 ? 35 : 40;
    else if (key === 'viet') value = lv >= 2 ? 25 : 29;   // [VIỆT] Ngưng Đọng Thời Gian hồi 29s / Lv2 25s
    else if (key === 'supertien') value = lv >= 2 ? 27 : 30.5;   // [SUPER TIẾN] Siêu Nhân Laser (thụ động) hồi 30,5s / Lv2 27s
    else if (key === 'trongriding') value = lv >= 2 ? 25 : 29; // Sét Gầm (khi đang cưỡi ngựa); Gọi Chiến Mã dùng riderCallTime()
    else value = lv >= 2 ? 30 : 36;
    if (key === 'duyquandoi' && ericaMode && !tpCopy) value = Math.round(value * 0.97 * 10) / 10; // [ERICA] đặc quyền: hồi chiêu -3%
    // Vật phẩm giảm hồi chiêu: giảm 15% thời gian hồi trong các màn có hiệu lực (chỉ khi đang chạy).
    if (state === 'running' && hourglassRun && key === selectedCharacter) value = Math.round(value * 0.85 * 10) / 10;
    if (key === 'quang' && state === 'running' && quangPassiveBoost) value = Math.round(value * 0.85 * 10) / 10;
    if (state === 'running' && key === selectedCharacter && window.PetSystem && !trongNobleOn(key)) value = window.PetSystem.cooldown(value, key);   // [PET] giảm hồi chiêu (khóa với Trọng Noble)
    return value;
  }
  // V26.7: Triều Prime — thời gian duy trì ngẫu nhiên 10,0–20,0s (Lv3: 13,0–20,0s), làm tròn 1 chữ số; 🔋 +15%, Boss -50%
  const tpRange = () => ((upgrades.trieu || 1) >= 3 ? [13, 20] : [10, 20]);
  function tpRollDuration() {
    const [lo, hi] = tpRange();
    let v = Math.round((lo + Math.random() * (hi - lo)) * 10) / 10;   // Math.random: không đụng window.gameRand()
    if (state === 'running' && durationRun) v = Math.round(v * 1.15 * 10) / 10;
    if (state === 'running' && bossMode) v = Math.round(v * window.GameBridge.boss.cfg.skillMult * 10) / 10;
    return v;
  }
  let tpDur = 0;   // thời lượng đã chốt của lần VUA THỰC HÀNH đang chạy
  function skillDuration(key = selectedCharacter) {
    if (tpCopy && state === 'running' && key === selectedCharacter) return tpDur;   // V26.7: mọi chiêu được copy dùng đúng thời lượng đã quay
    const lv = upgrades[key] || 1;
    let value;
    if (key === 'tien') value = tienSkinOn('tien') ? (lv >= 3 ? 23 : 21) : 0;
    else if (key === 'toduy') {
      if (toduyBuddhaOn('toduy')) {   // V26 Buddha: Cân Đẩu Vân duy trì 18s / Lv3 21s (+ nội tại Luân Hồi Ngộ Đạo)
        if (state === 'running' && tdDurLocked > 0) return tdDurLocked;   // đã chốt lúc bật chiêu
        value = lv >= 3 ? 21 : 18;
        if (state === 'running') value = (value + tdNextBonus) * tdNextMult;
        value = Math.round(value * 10) / 10;
      } else value = lv >= 3 ? 13 : 8;
    }
    else if (key === 'duyquandoi') value = lv >= 3 ? 19 : 16;
    else if (key === 'trieu' && trieuPrimeOn('trieu')) { const r = tpRange(); value = (r[0] + r[1]) / 2; }   // V26.7: chỉ để hiển thị (thực tế quay ngẫu nhiên)
    else if (key === 'trieu') {
      value = (lv >= 3 ? 17 : 14) + (score >= 5000 ? 2 : score >= 3000 ? 1 : 0);
      if (key === 'trieu' && state === 'running' && trieuCycleBuff) value *= 1.15;   // cường hóa 1 chu kỳ: +15% duy trì
    }
    else if (key === 'tan') value = tanNikaOn('tan') ? (lv >= 3 ? 27 : 24) : (lv >= 3 ? 15 : 13); // V22: Ném chổi 13s/15s · V25 Tân Nika 24s/27s
    else if (key === 'phat') value = lv >= 3 ? 13 : 10; // V23: Tích Nộ Quyền — duy trì 10s, Lv3 lên 13s
    else if (key === 'nguyen') value = nguyenBaseDur(lv, nguyenDurMode);   // [NGUYỆN] Mốc 1: 4,5s / Lv3 5,5s · Mốc 2: 10s / Lv3 13s · Mốc 3: 5,5s / Lv3 7,0s (🔋 +15%, Boss -50% áp dụng bên dưới)
    else if (key === 'onghai') value = lv >= 3 ? 17 : 15;
    else if (key === 'quang') value = lv >= 3 ? 6 : 4.5;
    else if (key === 'duongtao') value = lv >= 3 ? 20 : 17; // Skill 2: Bốc đầu nón 3/4
    else if (key === 'buibang') value = lv >= 2 ? 100 : 80;  // [BÙI BẰNG] dung lượng bình điện
    else if (key === 'messi') value = lv >= 3 ? 6.5 : 5;   // [MESSI] thời gian lái xe buýt 5,0s / Lv3 6,5s
    else if (key === 'ryomen') {   // [RYOMEN] duy trì 12,5s / Lv3 15,5s · Ngón 2 & 3: mỗi ngón +1s
      value = lv >= 3 ? 15.5 : 12.5;
      if (state === 'running' && key === selectedCharacter) value += Math.max(0, Math.min(ryomenFingers, 3) - 1);
    }
    else if (key === 'viet') value = lv >= 3 ? 12 : 10;   // [VIỆT] bất tử 10s / Lv3 12s
    else if (key === 'trongjet') value = lv >= 3 ? 10 : 8;
    else if (key === 'supertien') value = lv >= 3 ? 15.5 : 13;   // [SUPER TIẾN] Siêu Nhân Laser duy trì 13s / Lv3 15,5s
    else if (key === 'trong' && trongNobleOn('trong')) value = lv >= 3 ? 18 : 15;   // V28.2 cân bằng: Khởi Nghĩa PTT 15s / Lv3 18s (ngang Trọng "Sét" gốc)
    else if (key === 'trongriding') value = lv >= 3 ? 14 : 11; // Sét Gầm: pha 2 (hào quang miễn nhiễm)
    else if (key === 'murat' && muratSkinOn('murat')) value = lv >= 3 ? 14 : 12;   // Thiên Luân: 12s / Lv3 14s
    else {
      const base = key === 'duy' ? 12 : 15;
      value = lv >= 3 ? (key === 'duy' ? 15 : 18) : base;
    }
    if (key === 'duyquandoi' && ericaMode && !tpCopy) value = Math.round(value * 1.03 * 10) / 10; // [ERICA] đặc quyền: duy trì +3%
    // Vật phẩm 🔋: +15% thời gian duy trì kỹ năng trong màn chơi có hiệu lực (làm tròn 1 chữ số thập phân).
    if (state === 'running' && durationRun && key === selectedCharacter) value = Math.round(value * 1.15 * 10) / 10;
    // V19: trong trận Đánh Boss, thời gian duy trì của tất cả nhân vật giảm 50%.
    if (state === 'running' && bossMode) value = Math.round(value * window.GameBridge.boss.cfg.skillMult * 10) / 10;
    if (state === 'running' && key === selectedCharacter && window.PetSystem) value = window.PetSystem.duration(value, key);   // [PET] tăng thời gian duy trì
    return value;
  }

  // ---------- Lưu trữ localStorage cho dữ liệu mới ----------
  const achv = { claimed: [], totalMeters: 0, totalGacha: 0, totalBusHits: 0, rainbowCount: 0, bossWins: 0, visitedMaps: [], totalRuns: 0, totalSkillsUsed: 0, charUsage: {}, ryomenKings: 0 }; // [PROFILE] · [RYOMEN] ryomenKings = số ván nuốt đủ 5 Ngón
  const LS = {
    crystals: 'duyMapChayDiCrystals',
    owned: 'duyMapChayDiOwned',
    items: 'duyMapChayDiItems',
    achv: 'duyMapChayDiAchv',
    seenVersion: 'duyMapChayDiSeenVersion',
    keys: 'duyMapChayDiKeys',
    quests: 'duyMapChayDiQuests',
    challenge: 'duyMapChayDiChallenge',
    shop: 'duyMapChayDiShop',
    boss: 'duyMapChayDiBossUnlocked',
    skin: 'duyMapChayDiSkin'
  };
  function lsRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (_) { return fallback; }
  }
  function lsWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* storage may be unavailable */ }
  }
  const toCount = (v, max = Infinity) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
  function loadMeta() {
    crystals = toCount(lsRead(LS.crystals, 0));
    const ownedSaved = lsRead(LS.owned, {}) || {};
    owned.toduy = !!ownedSaved.toduy;
    owned.duyquandoi = !!ownedSaved.duyquandoi;
    owned.trieu = !!ownedSaved.trieu;
    owned.tan = !!ownedSaved.tan;
    owned.phat = !!ownedSaved.phat;
    owned.onghai = !!ownedSaved.onghai;
    owned.buibang = !!ownedSaved.buibang;   // [BÙI BẰNG] Gacha
    owned.ryomen = !!ownedSaved.ryomen;   // [RYOMEN] Gacha
    owned.nguyen = !!ownedSaved.nguyen;   // [NGUYỆN] Gacha
    owned.messi = !!ownedSaved.messi;   // [MESSI] Gacha
    owned.viet = !!ownedSaved.viet;   // [VIỆT] Gacha
    owned.trongjet = !!ownedSaved.trongjet;
    owned.supertien = !!ownedSaved.supertien;   // [SUPER TIẾN] Gacha
    owned.tien = !!ownedSaved.tien;
    owned.quang = !!ownedSaved.quang;
    owned.duongtao = !!ownedSaved.duongtao;
    owned.trongriding = !!ownedSaved.trongriding;
    owned.phatgoku = !!(ownedSaved.phatgoku ?? ownedSaved.phatloi);
    owned.tienSkin = !!ownedSaved.tienSkin && owned.tien;
    owned.tanSkin = !!ownedSaved.tanSkin && owned.tan;   // V25: Skin S+ Tân Nika
    owned.toduySkin = !!ownedSaved.toduySkin && owned.toduy;   // V26: Skin S+ Tô Duy Buddha
    owned.trieuSkin = !!ownedSaved.trieuSkin && owned.trieu;   // V26.7: Skin S+ Triều Prime
    owned.trongSkin = !!ownedSaved.trongSkin;   // V28: Skin S+ Collab Trọng Noble (Trọng "Sét" luôn có sẵn)
    const skinSaved = lsRead(LS.skin, {}) || {};
    owned.duyquandoiSkin = !!ownedSaved.duyquandoiSkin && owned.duyquandoi;
    equippedSkin.duyquandoi = !!skinSaved.duyquandoi && owned.duyquandoiSkin;
    equippedSkin.tien = !!skinSaved.tien && owned.tienSkin;
    equippedSkin.tan = !!skinSaved.tan && owned.tanSkin;
    equippedSkin.toduy = !!skinSaved.toduy && owned.toduySkin;
    equippedSkin.trieu = !!skinSaved.trieu && owned.trieuSkin;
    equippedSkin.trong = !!skinSaved.trong && owned.trongSkin;
    const items = lsRead(LS.items, {}) || {};
    inventory.shield = toCount(items.shield);
    inventory.magnet = toCount(items.magnet);
    inventory.hourglass = toCount(items.hourglass);
    inventory.duration = toCount(items.duration);
    // V17: vật phẩm giảm hồi chiêu chỉ còn 1 màn. Lượt còn dở của bản cũ được đổi thành 1 vật phẩm.
    if (toCount(items.hourglassCharges) > 0) inventory.hourglass++;
    const eq = items.equipped || {};
    equipped.shield = !!eq.shield;
    equipped.magnet = !!eq.magnet;
    equipped.hourglass = !!eq.hourglass;
    equipped.duration = !!eq.duration;
    miniKeys = toCount(lsRead(LS.keys, 0), 3);
    bossUnlocked = lsRead(LS.boss, false) === true;
    const av = lsRead(LS.achv, {}) || {};
    achv.claimed = Array.isArray(av.claimed) ? av.claimed.filter(id => typeof id === 'string') : [];
    achv.totalMeters = toCount(av.totalMeters);
    achv.totalGacha = toCount(av.totalGacha);
    achv.totalBusHits = toCount(av.totalBusHits);
    achv.rainbowCount = toCount(av.rainbowCount);
    achv.bossWins = toCount(av.bossWins);
    achv.visitedMaps = Array.isArray(av.visitedMaps) ? av.visitedMaps.filter(k => typeof k === 'string') : [];
    // [PROFILE]
    achv.totalRuns = toCount(av.totalRuns);
    achv.totalSkillsUsed = toCount(av.totalSkillsUsed);
    achv.ryomenKings = toCount(av.ryomenKings);   // [RYOMEN]
    achv.charUsage = {};
    if (av.charUsage && typeof av.charUsage === 'object') {
      Object.keys(av.charUsage).forEach((k) => { if (characters[k]) achv.charUsage[k] = toCount(av.charUsage[k]); });
    }
  }
  function saveAchv() { lsWrite(LS.achv, achv); }
  // [PROFILE] Ghi nhận 1 ván kết thúc (thường + Boss)
  function commitProfileRun() {
    achv.totalRuns += 1;
    achv.totalSkillsUsed += runSkillCount;
    achv.charUsage[selectedCharacter] = (achv.charUsage[selectedCharacter] || 0) + 1;
    saveAchv();
  }
  function markMapVisited(key) {
    if (!key || achv.visitedMaps.includes(key)) return;
    achv.visitedMaps.push(key);
    saveAchv();
  }
  function saveMeta() {
    lsWrite(LS.crystals, crystals);
    lsWrite(LS.owned, owned);
    lsWrite(LS.skin, clanWarPrev ? clanWarPrev.skin : equippedSkin);   // [CLAN]
    lsWrite(LS.items, { ...inventory, equipped });
    lsWrite(LS.keys, miniKeys);
    lsWrite(LS.boss, bossUnlocked);
  }
  loadMeta();
  {
    // V25: huy hiệu "SKIN S+ LIMITED" (gradient cầu vồng chuyển động) + nút mặc skin Tân Nika
    const nikaStyle = document.createElement('style');
    nikaStyle.textContent = `
      .char-card .card-art:has(.skin-badge-nika){position:relative}
      .skin-badge-nika{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);z-index:3;white-space:nowrap;padding:3px 9px;border-radius:999px;font:900 9px/1.3 system-ui,sans-serif;letter-spacing:.04em;color:#1b1030;border:1px solid rgba(255,255,255,.85);background:linear-gradient(90deg,#ff5f6d,#ffc371,#f9f871,#6bffb8,#5ec8ff,#c58bff,#ff5f6d);background-size:300% 100%;animation:nikaRainbow 3s linear infinite;box-shadow:0 0 10px rgba(255,255,255,.65)}
      @keyframes nikaRainbow{to{background-position:300% 0}}
      .card-btn.skin.nika{background:linear-gradient(90deg,#ff5f6d,#ffb347,#f4e04d,#5ee7a8,#5ec8ff,#c58bff,#ff5f6d);background-size:300% 100%;animation:nikaRainbow 4s linear infinite;color:#1b1030;font-weight:900}
      .card-btn.skin.nika.is-on{filter:saturate(.8) brightness(.95)}
    `;
    document.head.appendChild(nikaStyle);
  }

  // ---------- Sảnh: thông tin nhân vật đang chọn ----------
  function updateLobby() {
    if (tpCopy && state !== 'running') tpEnd();   // V26.7
    lobbyCoin.textContent = fmt(coinBalance);
    lobbyBest.textContent = formatScore(best);
    refreshCurrencies();
    updateMiniButton();
    updateEquipStrip();
    updateQuestDot();
    updateChallengeButton();
    const info = upgradeShowcaseInfo[selectedCharacter];
    heroName.textContent = charName(selectedCharacter);
    heroLevel.textContent = `LV ${upgrades[selectedCharacter]}`;
    heroSkill.textContent = `✦ ${charSkillName(selectedCharacter)}`;
    const trioOn = tienSkinOn('tien') && selectedCharacter === 'tien';
    const heroImg = muratSkinOn(selectedCharacter) ? 'assets/mu-rat-kiem-thanh.png' : duyRamboOn(selectedCharacter) ? 'assets/duy-rambo.png' : trongNobleOn(selectedCharacter) ? TRONG_NOBLE_SRC : trieuPrimeOn(selectedCharacter) ? TRIEU_PRIME_SRC : (selectedCharacter === 'tan' && tanNikaOn('tan')) ? TAN_NIKA_SRC : (toduyBuddhaOn(selectedCharacter) ? TODUY_BUDDHA_SRC : info.image);
    const heroMarkup = trioOn
      ? '<img src="assets/trong-set.png" alt=""><img src="assets/tien.png" alt=""><img src="assets/nhan-vat.png" alt="">'
      : `<img src="${heroImg}" alt="">`;
    const heroState = `${trioOn ? 'trio' : 'single'}-${heroImg}`;
    if (heroSprite.dataset.visual !== heroState) {
      heroSprite.innerHTML = heroMarkup;
      heroSprite.dataset.visual = heroState;
      heroSprite.classList.toggle('is-trio', trioOn);
      heroSprite.setAttribute('aria-label', charName(selectedCharacter));
      heroSprite.classList.remove('is-swap');
      void heroSprite.offsetWidth;
      heroSprite.classList.add('is-swap');
    }
  }

  // ---------- Popup: 3 thẻ nhân vật (chọn + nâng cấp) ----------
  function renderCharacterCards() {
    modalCoin.textContent = fmt(coinBalance);
    const keepScroll = cardRow.scrollLeft;
    const unlockedMuRat = isMuRatUnlocked();
    cardRow.innerHTML = Object.keys(characters).map((key) => {
      const cfg = upgradeConfig[key];
      const info = upgradeShowcaseInfo[key];
      const lv = upgrades[key];
      const locked = !isCharUnlocked(key);
      const selected = selectedCharacter === key;
      if (locked) {
        const isMuRat = key === 'murat';
        const pct = Math.min(100, Math.round(best / 3333 * 100));
        const lockText = key === 'phatgoku' ? 'Chưa mở khóa ở lúc này' : isMuRat
          ? `Đạt <b>3.333 điểm</b> trong một ván để mở khóa.<br>Kỷ lục của bạn: ${fmt(best)}`
          : (key === 'tien'
            ? `Mua vĩnh viễn tại <b>Shop → Đặc Biệt</b>.<br>Giá 🪙 ${fmt(TIEN_PRICE)} (chỉ mua 1 lần).`
            : key === 'duongtao'
              ? 'Độc quyền phần thưởng <b>Top 1–3 Giải Đấu Tuần</b> (League).'
            : key === 'trongriding'
              ? 'Mua tại <b>Shop → Đặc Biệt</b> trong đợt <b>Black Friday</b> (💎 150).'
            : key === 'quang'
              ? `Mua vĩnh viễn tại <b>Shop → Đặc Biệt</b>.<br>Giá 🪙 ${fmt(QUANG_PRICE)} (chỉ mua 1 lần).`
              : `Mở khóa vĩnh viễn từ <b>Gacha</b>.<br>~1,67% ra ${cfg.name} mỗi hộp.`);
        return `<article class="char-card is-locked" data-key="${key}">
          <div class="card-art"><img src="${info.image}" alt="Nhân vật chưa mở khóa"><span class="lock-mark" aria-hidden="true">🔒</span><span class="card-tag">KHÓA</span></div>
          <h3 class="card-name">${cfg.name}</h3>
          <p class="card-skill">✦ ${info.skill}</p>
          <p class="card-lock-text">${lockText}</p>
          ${isMuRat ? `<div class="lock-progress" aria-label="Tiến độ mở khóa"><i style="width:${pct}%"></i></div>` : ''}
          <div class="card-actions"><button class="card-btn select" type="button" disabled>🔒 CHƯA MỞ KHÓA</button></div>
        </article>`;
      }
      const next = cfg.levels[lv - 1]; // thông tin cấp tiếp theo (lv + 1)
      const skinOn = tienSkinOn(key);
      const nikaOn = tanNikaOn(key);
      const tdOn = toduyBuddhaOn(key);
      const tpOn = trieuPrimeOn(key);   // V26.7
      const tnOn = trongNobleOn(key);   // V28 Trọng Noble
      const tkOn = muratSkinOn(key);
      const timed = hasTimedSkill(key);
      const isPhat = key === 'phat';
      const isBB = key === 'buibang';
      const isMessi = key === 'messi';   // [MESSI]
      const isNguyen = key === 'nguyen';   // [NGUYỆN]
      const cdText = key === 'phatgoku' ? '3s' : tkOn ? `${tkPer()} ẤN KÝ` : duyRamboOn(key) ? `${rbSwap()}s RÚT` : tnOn ? `${tnBase(key)}m +50` : isMessi ? 'NỘI TẠI' : isNguyen ? `${nguyenMax()} VẠCH` : isBB ? `CHỦ ĐỘNG · PHẠT ${skillInterval(key)}s` : isPhat ? `${phatNeed()} NỘ` : key === 'supertien' ? `${skillInterval(key)}s · ${ST_FLY_CD}s` : (key === 'duongtao' ? `${skillInterval(key)}s · ${dtFmtCd(dtPunchCd(key))}s` : (tdOn ? `${skillInterval(key)}s · ${tdSlashCd(key)}s` : (timed ? `${skillInterval(key)}s` : '—')));
      const durText = key === 'phatgoku' ? 'BỂ KI' : tkOn ? `${skillDuration(key)}s` : duyRamboOn(key) ? `${rbBase()} VIÊN` : tnOn ? `${skillDuration(key)}s` : tpOn ? `${tpRange()[0]}–${tpRange()[1]}s` : isMessi ? `${skillDuration(key)}s` : isBB ? `${bbMaxPin()} ĐIỆN` : (isPhat || isNguyen) ? `${skillDuration(key)}s` : key === 'supertien' ? `${skillDuration(key)}s · ${ST_FLY_BASE}s` : (timed ? `${skillDuration(key)}s${key === 'tien' ? ' · +1 NHẢY' : ''}` : (key === 'tien' ? '+2 NHẢY' : '+1 NHẢY'));
      const pips = [1, 2, 3, 4].map(n => `<i class="pip ${n <= lv ? 'on' : ''}"></i>`).join('') + '<i class="pip soon" title="Level 5 · Coming Soon"></i>';
      let upgradeBtn;
      if (!next) {
        upgradeBtn = `<button class="card-btn upgrade maxed" type="button" disabled>✓ ĐÃ TỐI ĐA</button>`;
      } else {
        const affordable = coinBalance >= next.cost;
        upgradeBtn = `<button class="card-btn upgrade" type="button" data-upgrade="${key}" ${affordable ? '' : 'disabled'} title="${affordable ? '' : 'Chưa đủ Coin'}">NÂNG CẤP LV${lv + 1} <span class="cost">🪙 ${fmt(next.cost)}</span></button>`;
      }
      return `<article class="char-card ${selected ? 'is-selected' : ''}" data-key="${key}">
        <div class="card-art">${key === 'murat' && tkUnlocked() ? '<span class="skin-badge-nika">SKIN S+ LIMITED</span>' : ''}${skinOn ? '<div class="trio-art" style="display:flex;align-items:flex-end;justify-content:center;width:100%;height:100%;padding:6px 4px;box-sizing:border-box"><img src="assets/trong-set.png" alt="Trọng Sét" style="height:82%;width:auto;max-width:34%;object-fit:contain"><img src="assets/tien.png" alt="Tiến" style="height:88%;width:auto;max-width:34%;object-fit:contain"><img src="assets/nhan-vat.png" alt="Duy" style="height:82%;width:auto;max-width:34%;object-fit:contain"></div>' : `<img src="${muratSkinOn(key) ? 'assets/mu-rat-kiem-thanh.png' : duyRamboOn(key) ? 'assets/duy-rambo.png' : tnOn ? TRONG_NOBLE_SRC : tpOn ? TRIEU_PRIME_SRC : nikaOn ? TAN_NIKA_SRC : tdOn ? TODUY_BUDDHA_SRC : info.image}" alt="${charName(key)}">`}<span class="card-lv px">LV ${lv}</span>${key === 'duyquandoi' && owned.duyquandoiSkin ? '<span class="skin-badge-nika">SKIN S+ LIMITED</span>' : ''}${key === 'tan' && owned.tanSkin ? '<span class="skin-badge-nika">SKIN S+ LIMITED</span>' : ''}${key === 'toduy' && owned.toduySkin ? '<span class="skin-badge-nika">SKIN S+ LIMITED</span>' : ''}${key === 'trieu' && owned.trieuSkin ? '<span class="skin-badge-nika">SKIN S+ LIMITED</span>' : ''}${key === 'trong' && owned.trongSkin ? '<span class="skin-badge-nika">SKIN S+ COLLAB</span>' : ''}</div>
        <h3 class="card-name">${charName(key)}</h3>
        <p class="card-skill">✦ ${charSkillName(key)}</p>
        ${tnOn ? `<p class="card-next">${upgradeShowcaseInfo.trong.skinDescription}</p>` : ''}
        <div class="card-stats">
          <div class="card-stat"><span>${isPhat ? 'NỘ CẦN' : isNguyen ? 'THƯỚC ĐO' : tnOn ? 'MỐC BỆ CỜ' : 'HỒI CHIÊU'}</span><b>${cdText}</b></div>
          <div class="card-stat"><span>KỸ NĂNG</span><b>${durText}</b></div>
          <div class="card-stat"><span>GIÁP</span><b>+${lv >= 4 ? 1 : 0}</b></div>
        </div>
        <div class="pips" aria-label="Cấp ${lv} trên 4">${pips}</div>
        <p class="card-next">${next ? (() => { const nn = (muratSkinOn(key) && TK_NEXT[lv + 1]) || (duyRamboOn(key) && RB_NEXT[lv + 1]) || (tnOn && TRONG_NOBLE_NEXT[lv + 1]) || (nikaOn && TAN_NIKA_NEXT[lv + 1]) || (tdOn && TODUY_BUDDHA_NEXT[lv + 1]) || next; return `<b>LV${lv + 1}: ${nn.title}</b><br>${nn.desc}`; })() : '<b>Đã đạt cấp cao nhất</b><br>Level 5 · Coming Soon'}</p>
        <div class="card-actions">
          <button class="card-btn select ${selected ? 'is-on' : ''}" type="button" data-select="${key}" ${selected ? 'disabled' : ''}>${selected ? '✓ ĐANG CHỌN' : 'CHỌN'}</button>
          ${upgradeBtn}
          ${key === 'duyquandoi' && owned.duyquandoiSkin ? `<button class="card-btn skin nika" type="button" data-skin="duyquandoi">${duyRamboOn(key) ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN DUY RAMBO'}</button>` : ''}
          ${key === 'murat' ? `<button class="card-btn skin nika ${tkEquip && tkUnlocked() ? 'is-on' : ''}" type="button" data-skin="murat">${!tkUnlocked() ? '🔒 SKIN S+ · KỶ LỤC TRÊN 50.000m' : tkEquip ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN THIÊN LUÂN KIẾM THÁNH'}</button>` : ''}
          ${key === 'tien' && owned.tienSkin ? `<button class="card-btn skin ${skinOn ? 'is-on' : ''}" type="button" data-skin="tien">${skinOn ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN TIẾN TRỌNG DUY'}</button>` : ''}
          ${key === 'tan' && owned.tanSkin ? `<button class="card-btn skin nika ${nikaOn ? 'is-on' : ''}" type="button" data-skin="tan">${nikaOn ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN TÂN NIKA'}</button>` : ''}
          ${key === 'toduy' && owned.toduySkin ? `<button class="card-btn skin nika ${tdOn ? 'is-on' : ''}" type="button" data-skin="toduy">${tdOn ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN TÔ DUY BUDDHA'}</button>` : ''}
          ${key === 'trieu' && owned.trieuSkin ? `<button class="card-btn skin nika ${tpOn ? 'is-on' : ''}" type="button" data-skin="trieu">${tpOn ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN TRIỀU PRIME'}</button>` : ''}
          ${key === 'trong' && owned.trongSkin ? `<button class="card-btn skin nika ${tnOn ? 'is-on' : ''}" type="button" data-skin="trong">${tnOn ? '✓ ĐANG MẶC · THÁO SKIN' : '🎽 MẶC SKIN TRỌNG NOBLE'}</button>` : ''}
        </div>
      </article>`;
    }).join('');
    cardRow.scrollLeft = keepScroll;
  }
  cardRow.addEventListener('click', (event) => {
    const selectBtn = event.target.closest('[data-select]');
    const upgradeBtn = event.target.closest('[data-upgrade]');
    const skinBtn = event.target.closest('[data-skin]');
    if (skinBtn && !skinBtn.disabled) {
      // Mặc / Tháo skin Tiến Trọng Duy (chỉ đổi được ngoài trận chạy)
      const skinKey = skinBtn.dataset.skin;
      if (skinKey === 'murat') {
        if (state !== 'running' && tkUnlocked()) { tkEquip = !tkEquip; try { localStorage.setItem(TK_KEY, tkEquip ? '1' : '0'); } catch (e) {} updateLobby(); renderCharacterCards(); playUiSound('select'); showToast(tkEquip ? 'Đã mặc Thiên Luân Kiếm Thánh: tích đủ Ấn Ký rồi bấm ⚔️ (E/S); gặp nạn sẽ tự cứu (duy trì 60%).' : 'Đã tháo skin.'); }
        return;
      }
      if (state === 'running' || !((skinKey === 'duyquandoi' && owned.duyquandoiSkin) || (skinKey === 'tien' && owned.tienSkin) || (skinKey === 'tan' && owned.tanSkin) || (skinKey === 'toduy' && owned.toduySkin) || (skinKey === 'trieu' && owned.trieuSkin) || (skinKey === 'trong' && owned.trongSkin))) return;
      equippedSkin[skinKey] = !equippedSkin[skinKey];
      saveMeta();
      updateLobby();
      renderCharacterCards();
      playUiSound('select');
      if (skinKey === 'duyquandoi') showToast(equippedSkin.duyquandoi ? 'ĐÃ MẶC DUY RAMBO. Lv2: băng 90, rút/hạ súng 1,3s · Lv3: băng 120, đạn nhanh +25% · Lv4: +1 Giáp.' : 'ĐÃ THÁO SKIN: dùng lại Chi Viện.');
      else if (skinKey === 'trong') showToast(equippedSkin.trong ? 'ĐÃ MẶC SKIN TRỌNG NOBLE: chạm Bệ Cờ PTT (mỗi 1.500m, +50m mỗi lần chạm) để KHỞI NGHĨA — hết chiêu có 8s Hộ Vệ và nút HÓA VAI!' : 'ĐÃ THÁO SKIN: Trọng dùng lại Sấm Sét.');
      else if (skinKey === 'tan') showToast(equippedSkin.tan ? 'ĐÃ MẶC SKIN TÂN NIKA: hồi chiêu dài hơn nhưng duy trì lâu, hóa thân ép bẹp mọi vật cản!' : 'ĐÃ THÁO SKIN: Tân dùng lại Ném chổi.');
      else if (skinKey === 'trieu') showToast(equippedSkin.trieu ? 'ĐÃ MẶC SKIN TRIỀU PRIME: VUA THỰC HÀNH — bấm nút / phím E · S để quay trúng kỹ năng của 1 trong 15 nhân vật!' : 'ĐÃ THÁO SKIN: Triều dùng lại Vua Lý Thuyết.');
      else if (skinKey === 'toduy') showToast(equippedSkin.toduy ? 'ĐÃ MẶC SKIN TÔ DUY BUDDHA: Vạn Phật Trảm Không (E / S) + Cân Đẩu Vân · Chân Long Hộ Thể!' : 'ĐÃ THÁO SKIN: Tô Duy dùng lại Ninja.');
      else showToast(equippedSkin.tien ? 'ĐÃ MẶC SKIN TIẾN TRỌNG DUY: Anh em “Sét” đi cùng, vẫn giữ Nhảy kép.' : 'ĐÃ THÁO SKIN: Tiến dùng lại Nhảy kép.');
    } else if (selectBtn && !selectBtn.disabled) {
      if (state !== 'running') loadCharacter(selectBtn.dataset.select);
    } else if (upgradeBtn && !upgradeBtn.disabled) {
      const key = upgradeBtn.dataset.upgrade;
      const lv = upgrades[key];
      const item = upgradeConfig[key].levels[lv - 1];
      if (!item || coinBalance < item.cost) return;
      coinBalance -= item.cost;
      upgrades[key] = lv + 1;
      saveEconomy();
      updateLobby();
      renderCharacterCards();
      playTone(660, 0.1, 'triangle', 0.035);
    }
  });

  // ---------- Popup: Hướng dẫn / Thành tựu ----------
  function achievementList() {
    const roster = Object.keys(upgrades);
    const maxLv = Math.max(...roster.map(k => upgrades[k]));
    const atLv4 = roster.filter(k => upgrades[k] >= 4).length;
    const ownedGachaCount = ['trongjet', 'toduy', 'duyquandoi', 'trieu', 'tan', 'phat', 'onghai', 'buibang', 'ryomen', 'nguyen', 'messi', 'viet', 'supertien'].filter(k => owned[k]).length;   // [SUPER TIẾN] 13 nhân vật Gacha
    const allMaps = ['desert', 'city', 'night', 'beach', 'sunset', 'village', 'school', 'darkforest', 'erica'];   // [SCHOOL] · [DARKFOREST] · [ERICA]
const visitedCount = allMaps.filter(m => achv.visitedMaps.includes(m)).length;
    return [
      { id: 'a1', icon: '🏃', title: 'Khởi động', desc: 'Đạt 500 điểm trong một ván', cur: best, goal: 500, reward: 5 },
      { id: 'a2', icon: '🏜️', title: 'Nghìn dặm', desc: 'Đạt 1.000 điểm trong một ván', cur: best, goal: 1000, reward: 10 },
      { id: 'a3', icon: '🏙️', title: 'Vào thành phố', desc: 'Chạm tới map City ở 3.000 điểm', cur: best, goal: 3000, reward: 15 },
      { id: 'a4', icon: '👻', title: 'Triệu hồi Mu Rát', desc: 'Đạt 3.333 điểm để mở khóa Mu Rát', cur: best, goal: 3333, reward: 15 },
      { id: 'a5', icon: '🔥', title: 'Bá chủ đường phố', desc: 'Đạt 6.000 điểm trong một ván', cur: best, goal: 6000, reward: 25 },
      { id: 'a6', icon: '⚡', title: 'Lên đời', desc: 'Nâng một nhân vật lên Lv2', cur: maxLv, goal: 2, reward: 10 },
      { id: 'a7', icon: '🛡️', title: 'Cứng cáp', desc: 'Nâng một nhân vật lên Lv4 để có Giáp', cur: maxLv, goal: 4, reward: 15 },
      { id: 'a8', icon: '👑', title: 'Đội hình tối thượng', desc: 'Nâng đủ 5 nhân vật bất kỳ lên Lv4', cur: Math.min(atLv4, 5), goal: 5, reward: 30 },
      { id: 'a9', icon: '🎁', title: 'Thợ săn kho báu', desc: 'Mở tổng cộng 5 hộp Gacha', cur: achv.totalGacha, goal: 5, reward: 15 },
      { id: 'a10', icon: '🛣️', title: 'Người chạy bền bỉ', desc: 'Chạy tích lũy tổng 20.000m qua mọi ván', cur: achv.totalMeters, goal: 20000, reward: 20 },
      { id: 'a11', icon: '🚌', title: 'Tài xế hung thần', desc: 'Tông trúng xe buýt tổng cộng 15 lần', cur: achv.totalBusHits, goal: 15, reward: 10 },
      { id: 'a12', icon: '🥷', title: 'Bóng ma Katana', desc: 'Sở hữu nhân vật Tô Duy từ Gacha', cur: owned.toduy ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a13', icon: '🪖', title: 'Tiểu đội trưởng', desc: 'Sở hữu nhân vật Duy Quân đội từ Gacha', cur: owned.duyquandoi ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a14', icon: '🎓', title: 'Vua lý thuyết', desc: 'Sở hữu nhân vật Triều từ Gacha', cur: owned.trieu ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a15', icon: '🧹', title: 'Chiến thần dọn dẹp', desc: 'Sở hữu nhân vật Tân từ Gacha', cur: owned.tan ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a16', icon: '⚛️', title: 'Nhà toán học điên', desc: 'Sở hữu nhân vật Phát từ Gacha', cur: owned.phat ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a17', icon: '🚬', title: 'Lào thủ tu tiên', desc: 'Sở hữu nhân vật Ông Hai từ Gacha', cur: owned.onghai ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a18', icon: '🎰', title: 'Trùm Gacha', desc: 'Sở hữu đủ 13 nhân vật trong Gacha', cur: ownedGachaCount, goal: 13, reward: 75 },
      { id: 'a46', icon: '🚲', title: 'Boy Phố Pô Độ', desc: 'Sở hữu nhân vật Trọng Jet Jet từ Gacha', cur: owned.trongjet ? 1 : 0, goal: 1, reward: 25 },
      { id: 'a19', icon: '🏍️', title: 'Rich man', desc: 'Sở hữu nhân vật huyền thoại Quang', cur: owned.quang ? 1 : 0, goal: 1, reward: 75 },
      { id: 'a20', icon: '😏', title: 'Thách đấu League', desc: 'Sở hữu nhân vật Dương Tào', cur: owned.duongtao ? 1 : 0, goal: 1, reward: 75 },
      { id: 'a21', icon: '👕', title: 'Tiến và Tiền', desc: 'Sở hữu nhân vật Tiến cùng Skin Tiến Trọng Duy', cur: (owned.tien ? 1 : 0) + (owned.tienSkin ? 1 : 0), goal: 2, reward: 15 },
      { id: 'a22', icon: '🗺️', title: 'Adventure', desc: 'Khám phá hết tất cả 9 bản đồ hiện tại', cur: visitedCount, goal: 9, reward: 50 },
      { id: 'a23', icon: '🌈', title: 'Đó là sò nui?', desc: 'Nhặt được Sò Nui 7 Màu trên đường chạy', cur: achv.rainbowCount, goal: 1, reward: 15 },
      { id: 'a24', icon: '🎖️', title: 'Thợ săn tank', desc: 'Đánh thắng Boss Xe Tăng lần đầu tiên', cur: achv.bossWins, goal: 1, reward: 35 },
      { id: 'a25', icon: '🌋', title: 'Vua sinh tồn', desc: 'Đạt kỷ lục vượt qua 12.000m', cur: best, goal: 12000, reward: 35 },
      { id: 'a26', icon: '🏆', title: 'MVP', desc: 'Đạt kỷ lục cá nhân 20.000m', cur: best, goal: 20000, reward: 50 },
      { id: 'a27', icon: '🚗', title: 'Mở khóa Bùi Bằng', desc: 'Sở hữu nhân vật Bùi Bằng từ Gacha', cur: owned.buibang ? 1 : 0, goal: 1, reward: 25 },   // [BÙI BẰNG]
      { id: 'a28', icon: '👹', title: 'Vua Nguyền Hồn', desc: 'Sở hữu nhân vật Ryomen Nguyện từ Gacha', cur: owned.ryomen ? 1 : 0, goal: 1, reward: 25 },   // [RYOMEN]
      { id: 'a29', icon: '☝️', title: 'Thức Tỉnh Năm Ngón', desc: 'Dùng Ryomen Nguyện nuốt đủ 5 Ngón Tay Nguyền Hồn trong một ván', cur: achv.ryomenKings, goal: 1, reward: 30 },   // [RYOMEN]
      { id: 'a30', icon: '🌟', title: 'Đại Sư Tầm Tướng', desc: 'Sở hữu đủ 15 nhân vật trong bộ sưu tập', cur: Math.min(Object.keys(characters).filter(k => isCharUnlocked(k)).length, 15), goal: 15, reward: 130 },
      { id: 'a31', icon: '💠', title: 'Dấu Ấn Huyền Thoại', desc: 'Sở hữu ít nhất một trang phục bậc S+ Limited', cur: (owned.duyquandoiSkin || owned.tanSkin || owned.toduySkin || owned.trieuSkin || owned.trongSkin) ? 1 : 0, goal: 1, reward: 75 },
      { id: 'a32', icon: '🚀', title: 'Kẻ Phá Giới Hạn', desc: 'Đạt kỷ lục 30.000m trong một lần chạy', cur: best, goal: 30000, reward: 100 },
      { id: 'a33', icon: '🌌', title: 'Độc Cô Vô Địch', desc: 'Chinh phục cột mốc không tưởng 50.000m', cur: best, goal: 50000, reward: 300 },
      { id: 'a34', icon: '🚌', title: 'Bác tài mẫn cán', desc: 'Sở hữu nhân vật Messi Văn phòng từ Gacha', cur: owned.messi ? 1 : 0, goal: 1, reward: 25 },   // [MESSI]
      { id: 'a35', icon: '⏳', title: 'Kẻ Thao Túng Thời Gian', desc: 'Sở hữu nhân vật Việt từ Gacha', cur: owned.viet ? 1 : 0, goal: 1, reward: 25 },   // [VIỆT]
      { id: 'a36', icon: '🏖️', title: 'Sóng vỗ bờ cát', desc: 'Đặt chân tới map Bãi Biển', cur: achv.visitedMaps.includes('beach') ? 1 : 0, goal: 1, reward: 15 },
      { id: 'a37', icon: '🌃', title: 'Phố đêm rực sáng', desc: 'Đặt chân tới map Night City', cur: achv.visitedMaps.includes('night') ? 1 : 0, goal: 1, reward: 15 },
      { id: 'a38', icon: '🌅', title: 'Chiều tà trên biển', desc: 'Đặt chân tới map Bãi Biển Hoàng Hôn', cur: achv.visitedMaps.includes('sunset') ? 1 : 0, goal: 1, reward: 15 },
      { id: 'a39', icon: '🌾', title: 'Về miền Tây sông nước', desc: 'Đặt chân tới map Làng Quê', cur: achv.visitedMaps.includes('village') ? 1 : 0, goal: 1, reward: 15 },
      { id: 'a40', icon: '🏫', title: 'Trở lại mái trường', desc: 'Đặt chân tới map Trường Học', cur: achv.visitedMaps.includes('school') ? 1 : 0, goal: 1, reward: 15 },
      { id: 'a41', icon: '🌲', title: 'Bước vào rừng cấm', desc: 'Đặt chân tới map Dark Forest', cur: achv.visitedMaps.includes('darkforest') ? 1 : 0, goal: 1, reward: 15 },
      { id: 'a42', icon: '🌸', title: 'Thảo nguyên thạch nam', desc: 'Đặt chân tới map Erica Field', cur: achv.visitedMaps.includes('erica') ? 1 : 0, goal: 1, reward: 20 },
      { id: 'a43', icon: '📐', title: 'Triết Gia Toán Học', desc: 'Sở hữu nhân vật Nguyện từ Gacha', cur: owned.nguyen ? 1 : 0, goal: 1, reward: 25 },   // [NGUYỆN]
      { id: 'a44', icon: '🦸', title: 'Người Đàn Ông Thép', desc: 'Sở hữu nhân vật Super Tiến từ Gacha', cur: owned.supertien ? 1 : 0, goal: 1, reward: 25 },   // [SUPER TIẾN]
      { id: 'a45', icon: '👑', title: 'Bộ Sưu Tập Tối Thượng', desc: 'Sở hữu đủ 5 trang phục giới hạn bậc S+', cur: ['duyquandoiSkin', 'tanSkin', 'toduySkin', 'trieuSkin', 'trongSkin'].filter(k => owned[k]).length, goal: 5, reward: 500 }   // [V28.5]
    ];
  }
  function renderAchievements() {
    achvList.innerHTML = achievementList().map((a) => {
      const done = a.cur >= a.goal;
      const claimed = achv.claimed.includes(a.id);
      const pct = Math.min(100, Math.round(a.cur / a.goal * 100));
      let stateHtml;
      if (claimed) stateHtml = '<span class="achv-state is-claimed">✓ ĐÃ NHẬN</span>';
      else if (done) stateHtml = `<button class="card-btn upgrade achv-claim" type="button" data-achv-claim="${a.id}">NHẬN 💎 ${a.reward}</button>`;
      else stateHtml = `<span class="achv-state">${fmt(Math.min(a.cur, a.goal))}/${fmt(a.goal)}<br>💎 ${a.reward}</span>`;
      return `<div class="achv ${done ? 'done' : ''} ${claimed ? 'claimed' : ''}">
        <span class="achv-ico" aria-hidden="true">${a.icon}</span>
        <div><strong>${a.title}</strong><p>${a.desc}</p><div class="achv-bar"><i style="width:${pct}%"></i></div></div>
        ${stateHtml}
      </div>`;
    }).join('');
  }
  achvList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-achv-claim]');
    if (!btn || btn.disabled) return;
    const a = achievementList().find(x => x.id === btn.dataset.achvClaim);
    if (!a || a.cur < a.goal || achv.claimed.includes(a.id)) return;
    achv.claimed.push(a.id);
    crystals += a.reward;
    saveAchv();
    saveMeta();
    playUiSound('claim');
    refreshCurrencies();
    updateLobby();
    renderAchievements();
    showToast(`ĐÃ NHẬN 💎 ${a.reward} — ${a.title}`);
  });

  // ---------- Quản lý popup & màn hình ----------
  let activeModal = null;
  let modalOpener = null;
  function openModal(el, opener) {
    closeModal();
    activeModal = el;
    modalOpener = opener || null;
    el.hidden = false;
    const closeBtn = el.querySelector('.close-btn');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    activeModal = null;
    modalOpener = null;
    // Bỏ focus để phím Space ở sảnh luôn là "CHƠI NGAY" thay vì mở lại popup
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  document.querySelectorAll('.modal').forEach((modal) => modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closeModal();
  }));
    function showScreen(name) {
    const isPlaying = name === 'game';
    lobbyScreen.classList.toggle('is-active', name === 'lobby');
    gameScreen.classList.toggle('is-active', isPlaying);

    // Tìm và ẩn mọi nút có chữ "Sao lưu" khi vào trận, hiện lại khi về sảnh
    document.querySelectorAll('button, a, div[role="button"]').forEach((el) => {
      if (el.textContent && el.textContent.trim().includes('Sao lưu')) {
        el.style.display = isPlaying ? 'none' : '';
      }
    });
    }
  
  function openCharacterModal() { renderCharacterCards(); openModal(characterModal, openCharactersBtn); }
  function openHelpModal() {
    openModal(helpModal, openHelpBtn);
  }
  // ---------- News: bảng tin cập nhật ----------
  const NEWS_POSTS = [
    {
      version: 'V28.8', title: 'Trọng Jet Jet Nẹt Pô & Cân Bằng 4 Nhân Vật', date: '13/12/2026',
      items: [
        '🚲 <b>Nhân vật Gacha mới · Trọng Jet Jet</b>: cưỡi xe đạp pô độ lon Larue, bấm <b>🚲 / E · S</b> để lên xe (miễn va chạm, 1,25×). Hồi <b>16s</b> (Lv2: 13s), duy trì <b>8s</b> (Lv3: 10s).',
        '🔥 <b>Nẹt Pô</b>: bấm thêm +26% áp suất, giữ <b>70–100%</b> để chạy <b>2×</b>. Vượt 100% sẽ <b>NỔ PÔ</b> quét 300px (Lv3: 420px), đánh Boss 12 sát thương. Mỗi 3 lần Nổ Pô hoặc 7.500m hồi +1 Giáp.',
        '🎰 Gacha nhân vật chia đều cho <b>13 người</b> (tổng 20%). <b>Trùm Gacha</b> yêu cầu 13; thành tựu mới <b>Boy Phố Pô Độ</b> (💎 25).',
        '👑 <b>Triều Prime</b>: hồi <b>21s</b> (Lv2: 19s); sau 30.000m, mỗi 5.000m hồi +1 Giáp.',
        '🐎 <b>Trọng Riding</b>: gọi lại Chiến Mã có <b>50%</b> hồi +1 Giáp.',
        '🚩 <b>Trọng Noble</b>: mốc Bệ Cờ chỉ +50m, tối đa 8 lần; mỗi 3 lần Khởi Nghĩa hồi +1 Giáp.',
        '🚬 <b>Ông Hai</b>: nổ hũ “Một Điếu nữa!?” hồi thêm +1 Giáp.',
        '🛡️ Giáp hồi mới không vượt trần giáp đầu trận.'
      ]
    },
    {
      version: 'V28.7', title: 'Thiên Luân Hộ Thể & Tân Gear Đại Tu', date: '13/12/2026',
      items: [
        '⚔️ <b>Mu Rát · Thiên Luân</b>: chủ động bấm <b>⚔️ / E · S</b> khi đủ Ấn Ký, gặp nạn lúc đầy Ấn Ký sẽ <b>tự cứu nguy</b> (chiêu duy trì còn <b>60%</b>). Duy trì <b>12s</b> (Lv3: 14s, lướt 1,25×); bỏ thưởng Coin.',
        '💨 <b>Tân · Gear 2</b>: Jet Gatling đấm cao su liên hoàn phóng ra thụt về.',
        '👊 <b>Tân · Gear 3 &amp; 4</b>: Elephant Gun giáng đất; Boundman mới với Kong Gun &amp; Kong Organ.',
        '🧹 <b>Tân bản gốc</b>: tỉ lệ <b>50%</b> Ném Chổi · <b>20%</b> Gear 2 · <b>20%</b> Gear 3 · <b>10%</b> Gear 4.',
        '😏 <b>Dương Tào</b>: Bốc đầu hồi <b>34s</b> (Lv2: 32s), hạ cánh bất tử <b>0,8s</b>.',
        '🐎 <b>Trọng Riding</b> Lv3: bỏ +25 Coin, xung chấn xa <b>340px</b>.',
        '🏙️ <b>City</b>: đoạn đầu dễ thở hơn, giãn vật cản và giàn giáo.'
      ]
    },
    {
      version: 'V28.6', title: 'Cân Bằng Sinh Tồn · Ryomen Nguyện, Dương Tào, Super Tiến & Tô Duy Buddha', date: '10/12/2026',
      items: [
        '👹 <b>Ryomen Nguyện</b> (đủ 5/5 Ngón Tay): khi hết Lãnh Địa, tỷ lệ hồi chiêu ngay tăng <b>20% → 25%</b> (vẫn cộng may mắn từ Pet Lon Sting). Kích hoạt thành công còn hồi <b>+1 Giáp bảo hộ</b>.',
        '😏 <b>Dương Tào</b>: mỗi lần <b>Bốc đầu nón 3/4</b> có <b>36%</b> cơ hội hồi <b>+1 Giáp bảo hộ</b>.',
        '🦸 <b>Super Tiến</b>: cứ mỗi <b>3 lần Bay Lượn Tự Do</b> hồi <b>+1 Giáp bảo hộ</b>.',
        '☸️ <b>Tô Duy Buddha</b>: nổ hũ 10% <b>Đại Giác Ngộ</b> tăng thời lượng duy trì lần tới <b>×1,5 → ×2,0</b>; cứ mỗi <b>10 lần Vạn Phật Trảm Không</b> hồi <b>+1 Giáp bảo hộ</b>.',
        '🛡️ Các lượt hồi Giáp mới không vượt giáp tối đa đầu trận và không kích hoạt khi Triều Prime đang copy chiêu.',
        '🏙️ <b>City &amp; Night City</b>: nâng cấp đồ họa phố thị ban ngày và sửa hướng xe buýt lao ngược chiều ở Night City.',
        '🏖️ <b>Bãi Biển</b>: khôi phục mũi tên biển hiệu giữa và chỉnh trượt sớm hơn.',
        '🪽 <b>Phải nhảy</b>: thêm Cò (Làng Quê), Vết chém (Dark Forest), Lon bia (Night City) bay <b>tầm giữa</b>.',
        '🏫 <b>Trường Học</b>: vật cản dày hơn.'
      ]
    },
    {
      version: 'V28.5', title: 'Super Tiến · Gacha thứ 12 · Cân Bằng Duy Rambo, Ông Hai, Nguyện, Tô Duy Buddha', date: '09/12/2026',
      items: [
        '🦸 <b>Nhân vật Gacha thứ 12: Super Tiến</b> — nhóm nhân vật Gacha vẫn <b>20%</b>, chia đều cho <b>12</b> nhân vật (~<b>1,67%</b> mỗi người, trùng hoàn <b>💎 25</b>). Nâng cấp: Lv2 <b>400 Coin</b> hồi thụ động 30,5s → 27s · Lv3 <b>1.000 Coin</b> duy trì 13s → 15,5s · Lv4 <b>1.600 Coin</b> Chống chịu +1. Có áo choàng đỏ viền vàng bay phấp phới (bay mạnh và dài hơn khi dùng chiêu).',
        '🕊️ <b>BAY LƯỢN TỰ DO</b> (chủ động, nút hoặc phím <b>E / S</b>) — bay <b>7,5 giây</b>: giữ chạm màn hình (hoặc Space / ↑ / W) để bay lên, thả tay thì hạ độ cao từ từ. Hồi chiêu cố định <b>15 giây</b> (không giảm bởi nâng cấp, ⌛ hay Pet), chỉ chịu 🔋 +15% và Boss -50%. <b>Không miễn nhiễm va chạm</b>; hết giờ được bất tử <b>0,6s</b> để đáp đất.',
        '🔴 <b>SIÊU NHÂN LASER</b> (thụ động, hồi <b>30,5s</b> · duy trì <b>13s</b>) — bay ngang, miễn nhiễm va chạm 100%, tự lấp hố nước, bắn <b>2 tia laser đỏ</b> từ mắt thiêu rụi mọi vật cản trong <b>380px</b>. Triều Prime có thể copy chiêu này (không kèm chiêu chủ động).',
        '🔫 <b>Duy Rambo</b>: bấm <b>1 lần</b> là vào chuẩn bị, hết thời gian chờ tự động xả đạn. <b>Còi Hành Quân</b> hồi <b>60s → 40s</b> (⌛ 34s, Boss 75s).',
        '🚬 <b>Ông Hai</b>: hồi chiêu <b>Gọi Duy</b> giảm <b>60s → 40s</b> (3 lần đầu) và <b>75s → 50s</b> (từ lần thứ 4). Chiêu thụ động giữ nguyên.',
        '📐 <b>Nguyện</b>: bỏ hoàn toàn phạt <b>Tràn Sai Số</b> — thước đo chỉ giữ ở mức tối đa, không tụt vạch, không bị khóa.',
        '☸️ <b>Tô Duy Buddha Lv2</b>: Vạn Phật Trảm Không <b>8,5s → 8,0s</b>, Cân Đẩu Vân <b>36s → 35s</b>.',
        '🏆 <b>2 thành tựu mới</b>: <b>Người Đàn Ông Thép</b> (sở hữu Super Tiến, 💎 25) và <b>Bộ Sưu Tập Tối Thượng</b> (đủ 5 trang phục S+, 💎 500). Trùm Gacha nay cần đủ <b>12</b> nhân vật.'
      ]
    },
    {
      version: 'V28.4', title: 'Skin S+ Limited · Duy Rambo · Còi Hành Quân & Cân Bằng Hỏa Lực', date: '08/12/2026',
      items: [
        '🎖️ <b>Skin S+ giới hạn: Duy Rambo</b> — gắn vào nhân vật <b>Duy Quân đội</b>, mở bán giới hạn <b>3 ngày</b> trong <b>Shop → Cao Cấp</b> với giá <b>🪙 333.000 Coin</b>.',
        '🔫 <b>HỎA LỰC RAMBO</b> (bấm nút hoặc phím <b>E / S</b>) — rút 2 khẩu AK-47 xả đạn liên thanh (<b>60 / 90 / 120 viên</b> theo Lv1–3, nhịp <b>0,20s/loạt</b>, vùng đạn rộng <b>±12px</b>), cứ mỗi <b>5 vật cản</b> hạ gục được cộng <b>+6 viên</b>. Cạn băng sẽ tự phóng <b>lựu đạn M79</b> quét sạch vật cản trên màn hình, lấp hố nước phía trước (gây <b>10 sát thương</b> lên Boss) rồi nạp băng mới sau <b>25s</b> (⌛: <b>21,3s</b>).',
        '📯 <b>CÒI HÀNH QUÂN</b> — mỗi <b>60 giây</b> (⌛: <b>51s</b>, trận Boss: <b>75s</b>), Duy Rambo thổi còi treo cờ Erica triệu hồi tiểu đội <b>Duy Quân đội</b> giương cờ diễu hành quét bay vật cản, lấp hố nước (gây <b>15 sát thương</b> lên Boss), <b>hồi đầy 100% băng đạn</b> (xóa ngay thời gian phạt nạp đạn 25s) và <b>hồi +1 Giáp bảo hộ</b> (không vượt trần giáp đầu trận).',
        '🛡️ <b>Nội tại</b>: <b>Mỗi 7.000m</b> hồi +1 Giáp (được vượt trần giáp đầu trận tối đa 1 lần). Âm thanh <b>Còi lệnh + Trống hành quân</b> đồng bộ cho cả Duy Rambo và sự kiện Hành Quân ở map <b>Erica Field</b>.'
      ]
    },
    {
      version: 'V28.3', title: 'Pet Đồng Hồ · Pet Lon Sting · Cân Bằng Gacha Pet & Nguyện Mốc 3', date: '06/12/2026',
      items: [
        '⏳ <b>Pet Huyền Thoại thứ 2: Đồng Hồ</b> — khi quay trúng Huyền Thoại (<b>0,5%</b>), Pet nay chia đều <b>50/50</b> giữa <b>Bia 333 Bảy Màu</b> và <b>Đồng Hồ</b>. Đồng Hồ <b>khóa ở Racing &amp; Solo 1v1</b>. Lv1: mỗi <b>20s</b> làm chậm thời gian <b>7 giây</b> (vật cản, hố nước &amp; tốc độ rơi còn <b>0,65×</b>) · Lv2: thời gian hồi rút còn <b>15 giây</b> · Lv3: thời gian duy trì tăng lên <b>10 giây</b> · Lv4: mở khóa <b>Quay Ngược Thời Gian</b> (1 lần/ván): đẩy lùi vật cản sang phải, lấp hố <b>300px</b> &amp; bất tử <b>1,2s</b>. Nếu cùng lúc với Làm Chậm của Việt thì lấy mức <b>0,6×</b> của Việt.',
        '⚡ <b>Pet Rare mới: Lon Sting</b> (lon đỏ dâu · tia sét vàng). Mọi cấp đều <b>giảm 5% hồi chiêu</b> cho tướng thường, kèm tăng <b>tỷ lệ nổ hũ nội tại cả trận</b>: Lv1 <b>+6%</b> · Lv2 <b>+8%</b> · Lv3 <b>+10%</b> · Lv4 <b>+12%</b>. Tân Nika và Messi có nội tại riêng, không nhận giảm hồi chiêu.',
        '🌟 <b>Lon Sting × Nhân vật</b>: <b>Tân Nika</b> — Tỏa Haki Bá Vương <b>7% → 10%</b>/s, Thức Tỉnh Tức Thì <b>1% → 2%</b>/s · <b>Messi Văn phòng</b> — xe buýt thường <b>17,5% → 20%</b> · <b>Phát</b> — Đột biến xác suất <b>20% + luck</b> (trừ vào nhánh Tích phân) · <b>Quang</b> — hồi +1 Giáp khi God Rider <b>20% + luck</b> · <b>Ông Hai</b> — “Một Điếu nữa!?” <b>10% + luck</b> (trừ vào Êm ái) · <b>Ryomen Nguyện</b> — tự hồi Lãnh Địa tức thì (5/5 Ngón) <b>20% + luck</b> · <b>Nguyện</b> — Mốc 3 <b>25% + luck</b>.',
        '♾️ <b>Buff Nguyện — Mốc 3 · ∞ = 0</b>: bỏ cơ chế “mỗi 3 vật cản bị xóa hồi +1 Giáp”. Thay bằng: mỗi lần kích hoạt Mốc 3 có <b>25%</b> cơ hội hồi <b>+1 Giáp</b> (đầy giáp thì đổi thành <b>+50 điểm</b> ở chế độ thường). Lon Sting cộng thêm vào tỷ lệ này.',
        '🥚 <b>Cân bằng Gacha Pet</b>: Pet <b>Epic</b> mở khóa bằng <b>120 mảnh</b> (trước đây 100). <b>Bảo hiểm 15 lượt</b> nay là: <b>70%</b> gói mảnh Rare (<b>10–14</b>) · <b>29%</b> gói mảnh Epic (<b>12–16</b>) · <b>1%</b> Huyền Thoại.'
      ]
    },
    {
      version: 'V28.2', title: 'Ra Mắt Nguyện · Chân Lý 3² = 6 · Thước Đo Chân Lý', date: '06/12/2026',
      items: [
        '📐 <b>Nhân vật Gacha thứ 11: Nguyện</b> (bản gốc, hoàn toàn tách biệt với Ryomen Nguyện) với kỹ năng chủ động <b>CHÂN LÝ 3² = 6</b> — bấm nút 📐 hoặc phím <b>E / S</b>. Tỷ lệ Gacha: nhóm nhân vật vẫn giữ <b>20%</b> tổng, nay chia đều cho <b>11 nhân vật</b> (~<b>1,82%</b> mỗi người; trùng nhân vật hoàn <b>💎 25</b>).',
        '📏 <b>Thước Đo Chân Lý</b>: tích tối đa <b>9 vạch</b> (Lv2+: <b>8 vạch</b>). Vượt vật cản / hố nước <b>+0,5 vạch</b>; chạy luồn dưới vật cản tầm cao mà không nhảy <b>+1,0 vạch</b>. Vật cản bị nảy qua hoặc hất văng lúc đang bật chiêu <b>không</b> cộng vạch. Nguyện <b>phải tự tay bấm nút trước khi va chạm</b> — không có tự động cứu nguy như Phát.',
        '➕ <b>Mốc 1 · 1 + 1 = 3</b> (xả ở <b>3 – 5 vạch</b>, Lv2+: 2 – 4): <b>Khiên Phấn Trắng</b> <b>4,5s</b> (Lv3: 5,5s) miễn nhiễm va chạm, lướt qua hố nước, hất văng tối đa <b>2 vật cản</b> gần nhất và <b>+6 điểm</b>.',
        '📐 <b>Mốc 2 · 3² = 6 — Chân Lý</b> (xả ở <b>5,5 – 6,5 vạch</b>, Lv2+: 4,5 – 5,5): <b>10s</b> (Lv3: 13s) miễn nhiễm, liên tục lót <b>Bảng Đen</b> cho hố nước / sông trong tầm <b>250px</b>. Chạm vật cản không phá hủy mà biến thành <b>Bục Phấn Đàn Hồi</b>: nảy vút lên và hồi lượt nhảy. Mỗi lần nảy <b>+6 điểm</b> (Lv3: <b>+9</b>), nảy liên tiếp chưa chạm đất nhân hệ số <b>×1 → ×2 → ×3</b>.',
        '♾️ <b>Mốc 3 · ∞ = 0 — Vô Cực</b> (xả ở <b>7 – 9 vạch</b>, Lv2+: 6 – 8): xóa sạch mọi vật cản đang hiện trên màn hình, lấp đầy hố nước phía trước, <b>3,5s</b> bất tử hạ cánh. <b>Quy đổi Hư Không</b>: mỗi <b>3 vật cản</b> bị xóa hồi <b>+1 Giáp</b> (đầy giáp thì đổi thành <b>+50 điểm</b>).',
        '⚠️ <b>Tràn Sai Số</b>: giữ chiêu quá lâu khiến thước đo vượt <b>9</b> (Lv2+: <b>8</b>) vạch sẽ <b>TRÀN</b> — tụt về <b>3 vạch</b> (Lv2+: 2), rung màn hình và khóa tích vạch <b>1,5s</b>. Sau khi hết hiệu ứng của bất kỳ mốc nào, thước đo bị khóa hồi phục <b>3s</b> (⌛ giảm 15% còn 2,55s). Ở trận Boss, thời gian duy trì Mốc 1 và 2 giảm <b>50%</b> và khóa cộng điểm.',
        '🧠 <b>Nội tại · Phép Chứng Minh Phản Chứng</b>: mỗi <b>6.000m</b> chạy được, nếu đã mất Giáp thì hồi <b>+1 Giáp</b> (không vượt giáp tối đa đầu trận). <b>Nâng cấp</b>: Lv2 <b>🪙 400</b> “Tính nhẩm siêu tốc” (-1 vạch mọi mốc) · Lv3 <b>🪙 1.000</b> “Chân lý tuyệt đối” (tăng thời gian duy trì & điểm nảy) · Lv4 <b>🪙 1.600</b> “Chống chịu +1”.',
        '🏆 <b>Thành tựu</b>: <b>Trùm Gacha</b> nay yêu cầu đủ <b>11 nhân vật</b>; thêm thành tựu mới <b>Triết Gia Toán Học</b> (sở hữu Nguyện từ Gacha, thưởng <b>💎 25</b>).',
        '🎨 <b>VFX Bảng Đen Phấn Trắng</b>: banner thư pháp “3² = 6 · CHÂN LÝ LÀ DO TA ĐỊNH NGHĨA”, 2 vòng thước đo góc & công thức xoay ngược chiều quanh Nguyện, khối Bảng Đen viền gỗ + lò xo phấn bật lên dưới chân mỗi lần nảy, mặt Bảng Đen kẻ ô ly bắc ngang hố nước, và đường gạch chéo phấn trắng khổng lồ ở Mốc 3. Mỗi lần xả chiêu còn có một <b>câu thoại triết lý ngẫu nhiên</b> trên thông báo.'
      ]
    },
    {
      version: 'V28.1', title: 'Pet Thể Lực · Nhận Đồng Loại · Cân Bằng Erica Field & Dark Forest', date: '06/12/2026',
      items: [
        '🐾 <b>Thể Lực Pet</b>: mỗi Pet có tối đa <b>3/3 Thể lực</b>. Mỗi ván chạy tiêu <b>1 Thể lực</b> của Pet đang trang bị; hết Thể lực (0/3) Pet sẽ <b>mệt</b> và không có hiệu ứng trong ván đó. Thể lực tự hồi <b>1 điểm mỗi 20 phút</b>, hoặc hồi đầy khi sang ngày mới. Có nút <b>Hồi đầy Thể lực ngay</b> trên thẻ Pet: <b>Common 5 💎 · Rare 10 💎 · Epic 20 💎 · Huyền Thoại 35 💎</b>.',
        '🕊️ <b>Nội tại “Nhận Đồng Loại”</b>: <b>Cò Trắng</b> khi va chạm <b>Cò</b> ở Làng Quê, hoặc <b>Chim Ưng</b> khi va chạm <b>Chim ưng núi</b> ở Erica Field, có <b>50%</b> được nhận đồng loại — vật cản không gây sát thương mà bay vút lên trời kèm chữ <b>ĐỒNG LOẠI!</b>. 50% còn lại va chạm bình thường.',
        '📈 <b>Buff Pet Rare</b>: <b>Cò Trắng</b> giảm hồi chiêu <b>3% / 5% / 7,5% / 10%</b> theo Lv1–4. <b>Chim Ưng</b> tăng thời gian duy trì kỹ năng <b>3% / 5% / 7,5% / 10%</b> theo Lv1–4.',
        '⛑️ <b>Nón Bảo Hiểm Lv4</b>: đổi thành <b>mỗi 10.000 mét</b> có <b>25%</b> hồi <b>+1 Giáp</b> (không vượt trần giáp đầu trận). Giáp +1 đầu trận của Nón giờ cũng nâng cả trần hồi giáp. Pet <b>không</b> giảm hồi chiêu cho Trọng khi đang mặc skin <b>Trọng Noble</b>.',
        '🌸 <b>Erica Field</b>: sự kiện <b>Hành Quân</b> xuất hiện nhiều hơn (<b>24% → 35%</b>) và không còn điều kiện chờ đứng trên mặt đất / khoảng trống 400px. Để tránh bẫy chết, khi Hành Quân bắt đầu, các vật cản tĩnh trong <b>260px</b> phía trước người chơi sẽ được dọn đi.',
        '🌲 <b>Dark Forest</b>: <b>lưỡi chém</b> giờ bay <b>xuyên sương mù</b> — sương phủ lên lưỡi chém, chỉ dấu <b>!</b> cảnh báo ở mép phải vẫn nổi trên sương. Mini-boss <b>Ryomen Nguyện</b> chém dồn dập hơn (khoảng cách giữa các lưỡi <b>0,88s → 0,76s</b>, tốc độ lưỡi chém <b>1,35× → 1,5×</b>). <b>Hố gai</b> rộng hơn (<b>85–133px → 105–155px</b>).'
      ]
    },
    {
      version: 'V28.0', title: 'Skin S+ Collab · Trọng Noble × PTT Play', date: '05/12/2026',
      items: [
        '🚩 <b>Skin S+ Collab · Trọng Noble</b> (hợp tác cùng <b>PTT Play</b>) cho <b>Trọng “Sét”</b>: bỏ hoàn toàn Sấm Sét, cứ mỗi <b>1.500m</b> (Lv2: <b>1.300m</b>) xuất hiện <b>Bệ Cắm Cờ PTT</b> trên mặt đường — chạm vào để <b>KHỞI NGHĨA PTT</b> <b>15 giây</b> (Lv3: <b>18 giây</b>, 🔋 +15%, trận Boss -50%). Mỗi lần chạm Bệ Cờ thành công (không tính trận Boss), mốc mét kế tiếp <b>tăng thêm +100m</b>, cộng dồn tối đa <b>12 lần</b> (+1.200m) và reset khi bắt đầu ván mới.',
        '👑 <b>Trận Đồ Tam Trọng</b>: <b>Trọng Riding</b> dẫn đầu (+55px) húc văng vật cản và lấp hố nước, <b>Trọng “Sét”</b> bọc hậu (-48px), Trọng Noble cầm cờ PTT ở giữa — cả đội miễn nhiễm va chạm. Hiệu ứng mới: 2 cột sáng triệu hồi + banner thư pháp <b>“KHỞI NGHĨA PTT”</b>, thảm đỏ hoàng gia dưới chân đội hình, dây sét liên kết Sét → cờ → mũi ngựa và cung xung kích xé gió phía trước.',
        '🐉 <b>Tam Long Hợp Kích</b>: ở <b>1,2 giây cuối</b> Khởi Nghĩa, cả ba dồn sáng vào lá cờ rồi tung <b>sóng kiếm khí hình cung</b> đỏ viền vàng lao <b>450px</b> phía trước, chém bay mọi vật cản và lấp hố nước để mở đường cho pha Hộ Vệ.',
        '🛡️ <b>Hộ Vệ 8 giây</b>: hết Khởi Nghĩa, Trọng Riding và Trọng “Sét” tiếp tục bám theo (không còn miễn nhiễm), nhấp nháy cảnh báo ở <b>2 giây cuối</b> rồi rút lui. Nếu Trọng Noble va chạm hoặc rơi hố nước, <b>1 bản sao đỡ đòn thay (đúng 1 lần)</b> kèm <b>0,8s</b> bất tử, sau đó cả hai rút lui.',
        '⚔️ <b>Kỹ năng chủ động · HÓA VAI</b> (nút trên màn hình hoặc phím <b>E / S</b>, chỉ có trong 8 giây Hộ Vệ): ngẫu nhiên 50/50 hóa thành <b>Trọng Riding</b> (tự phóng Sét Gầm + xung chấn tiếp đất) hoặc <b>Trọng “Sét”</b> (sấm sét liên tục trong tầm <b>360px</b>) trong <b>4,5 giây</b> (🔋 +15%, Boss -50%), miễn nhiễm va chạm và lấp hố nước. Hết giờ quay lại Trọng Noble với <b>0,6s</b> bất tử hạ cánh. Chạm Bệ Cờ mới khi đang Hộ Vệ / Hóa Vai sẽ kích hoạt lại Khởi Nghĩa ngay.'
      ]
    },
    {
      version: 'V27.3', title: 'Erica Field · Cân Bằng Map · Dark Forest & Bãi Biển', date: '03/12/2026',
      items: [
        '🌸 <b>Map Erica Field</b>: cao nguyên hoa Erica tím hồng xuất hiện trong thời gian có hạn. Sự kiện <b>Hành Quân</b> nay dùng đúng hình ảnh <b>Duy Quân đội</b> cho cả đoàn hành quân ở hậu cảnh lẫn tiền cảnh. Chữ <b>Easter Egg</b> trên đồi hoa cũng được sửa: hoa không còn mọc đè lên chữ, vẫn giữ đủ hoa ở đỉnh và chân đồi.',
        '🏍️ <b>VFX mới · Dương Tào</b>: xe bốc đầu được thay bằng <b>Yamaha Jupiter FI RC (Đen - Vàng)</b> — mâm đúc 5 chấu, phanh đĩa trước, phuộc sau bình dầu vàng, mỏ cày và ốp đầu đèn vàng, tem chữ V, mũ bảo hiểm đỏ treo cổ xe, ống xả ốp bạc. Dương Tào đội mũ 3/4 đen viền vàng, dàn áo có viền sáng mảnh để nổi rõ trên map tối.'
      ]
    },
    {
      version: 'V27.2', title: 'Cân Bằng · Tô Duy Trảm Cuối · Triều Prime × Anh Em Sét · Messi · Trọng Riding', date: '02/12/2026',
      items: [
        '🗡️ <b>Tô Duy (bản gốc) · Trảm Cuối</b>: ở <b>0,4 giây cuối</b> chiêu <i>Ninja</i>, Tô Duy tung một <b>đường chém rộng</b> quét ngang màn hình — chẻ đôi <b>mọi vật cản phía trước</b> (trừ bạt nhún và bệ đang đứng), <b>lấp đầy hố nước</b> trong tầm nhìn, kèm sóng chém lớn và rung màn hình nhẹ. Mỗi lần kích hoạt chỉ chém 1 lần; Skin Tô Duy Buddha và Triều Prime khi copy chiêu không bị ảnh hưởng.',
        '🎲 <b>Triều Prime · VUA THỰC HÀNH</b>: vòng quay có thêm <b>Anh em “Sét”</b> (Tiến), nâng lên <b>14 nhân vật</b>. Khi quay trúng, đủ bộ ba Duy &amp; Trọng “Sét” hộ tống, miễn nhiễm va chạm và phóng sét phá vật cản (kể cả khi chưa sở hữu Skin Tiến Trọng Duy); <b>không</b> được cộng thêm lượt Nhảy kép.',
        '🚌 <b>Messi Văn phòng</b>: xe buýt thường xuất hiện nhiều hơn, từ <b>15%</b> lên <b>17,5%</b>.',
        '🐎 <b>Trọng Riding</b>: bỏ <b>+8% lực nhảy</b> khi cưỡi ngựa; lúc <b>mất ngựa</b> (va chạm khi đang cưỡi) thanh kỹ năng chỉ bị trừ <b>20%</b> tiến độ, nhẹ hơn mức 35% trước đây.'
      ]
    },
    {
      version: 'V27.1', title: 'Việt · Ngưng Đọng Thời Gian · Mangekyo Triều Prime · Ryomen Dồn Dập', date: '02/12/2026',
      items: [
        '⏳ <b>Nhân vật Gacha mới · Việt</b>: kỹ năng thụ động <b>NGƯNG ĐỌNG THỜI GIAN</b> (hồi <b>29s</b>) — <b>10 giây</b> miễn nhiễm va chạm, hết chiêu lập tức <b>Làm Chậm Thời Gian 10 giây</b> (vật cản, hố nước và tốc độ rơi chỉ còn <b>0,6×</b>, điểm số &amp; nhịp chạy không bị chậm). Nội tại <b>Quay Ngược Thời Gian</b> (1 lần/ván): hết Giáp mà vẫn va chạm / rơi nước → đảo ngược cái chết, hất bay vật cản, lấp hố nước phía trước và bất tử <b>1,5s</b>. Nâng cấp: Lv2 (🪙 400) hồi <b>25s</b> · Lv3 (🪙 1.000) bất tử <b>12s</b> · Lv4 (🪙 1.600) <b>+1 Giáp</b>. Nhóm nhân vật Gacha nay có <b>10 nhân vật</b> (<b>2,0%</b> mỗi người); thành tựu <b>Trùm Gacha</b> yêu cầu đủ 10 nhân vật và thêm thành tựu <b>Kẻ Thao Túng Thời Gian</b> (💎 25). Triều Prime có thể quay trúng chiêu <b>THỜI GIAN</b> (bất tử + làm chậm, không kèm hồi sinh).',
        '👁️ <b>VFX Mangekyo Sharingan · Triều Prime</b>: khi <i>VUA THỰC HÀNH</i> tung xúc xắc, một vòng <b>Mangekyo</b> lớn xoay ngược chiều xuất hiện sau đầu Triều; khi banner <i>THỰC HÀNH</i> bung ra, <b>một cặp đôi mắt Mangekyo</b> lóe sáng đối xứng hai bên rồi mờ dần theo nhịp sóng xung kích.',
        '👹 <b>Dark Forest · Ryomen Nguyện dồn dập hơn</b>: sự kiện mini-boss nay có <b>5–6 nhát chém</b>, nhịp chém <b>0,88s</b> (vẫn đủ cho 1 cú nhảy hoàn chỉnh), cảnh báo ngắn hơn (<b>0,52s</b>), lưỡi chém nhanh hơn (<b>1,35×</b>). Chuỗi bẫy <i>thấp → cao → thấp</i> được khử tự động và luôn kết thúc bằng 1 nhát thấp.',
        '⚖️ <b>Cân bằng tốc độ đường dài</b>: Cấp 1 (trần tốc độ <b>720</b>) dời từ 20.000m sang <b>30.000m</b>; Cấp 2 Cực Hạn (trần <b>775</b>) dời từ 30.000m sang <b>50.000m</b>.',
        '☀️ <b>Buff Skin S+ Tân Nika</b>: nội tại <b>Thức Tỉnh Tức Thì</b> trong lúc hồi chiêu tăng từ <b>0,5% lên 1%</b> mỗi giây.'
      ]
    },
    {
      version: 'V27.0', title: 'Nhiệm Vụ Hằng Ngày 2.0 · Cân Bằng Duy Quân Đội', date: '01/12/2026',
      items: [
        '📜 <b>Nhiệm Vụ Hằng Ngày 2.0</b>: làm mới toàn bộ hệ thống — mỗi ngày bốc ngẫu nhiên <b>3 trong 5 nhóm</b>: chạy đạt <b>7.000–9.000m</b> trong 1 màn, tích lũy <b>12.000–18.000m</b>, kích hoạt kỹ năng <b>6–7 lần</b>, kiếm <b>1.000–3.000 Coin</b> trong một lượt chạy, và nhiệm vụ <b>chỉ định nhân vật ngẫu nhiên đã mở khóa</b> đạt <b>8.000m</b>. Phần thưởng Coin tăng tương ứng, <b>thưởng lớn khi nhận đủ 3 nhiệm vụ tăng từ 10 lên 50 💎 Crystal</b>.',
        '🪖 <b>Cân bằng · Duy Quân đội</b>: mỗi lần hết <i>Chi viện</i> chỉ còn <b>+1 đồng đội hộ vệ</b> vĩnh viễn (tối đa <b>2 người</b>, trước đây +2). Mỗi hộ vệ đang có sẵn sẽ cộng <b>+5 giây hồi chiêu</b> cho chu kỳ kế tiếp (0 hộ vệ = +0s, 1 = +5s, 2 = +10s).'
      ]
    },
    {
      version: 'V26.9', title: 'Cân bằng Tướng', date: '01/12/2026',
      items: [
        '⚖️ <b>Cân bằng · Tiến</b>: bản gốc nay được nhảy tối đa <b>3 lần</b> (1 dưới đất + <b>2 lần nhảy trên không</b>), thẻ nhân vật hiển thị <b>+2 NHẢY</b>. Skin <i>Tiến Trọng Duy</i> giữ nguyên nhảy kép <b>2 lần</b> (1 dưới đất + 1 trên không, <b>+1 NHẢY</b>).',
        '🪖 <b>Cân bằng · Duy Quân đội</b>: <b>bỏ hoàn toàn</b> cơ chế quay số 85/15, giới hạn <b>15 giây</b> và hiệu ứng nhấp nháy cảnh báo. Khi hết <i>Chi viện</i>, 2 đồng đội hộ vệ ở lại <b>vĩnh viễn</b> cho đến khi đỡ hết tối đa <b>2 lần va chạm</b>.',
        '🚬 <b>Ông Hai · Đổi dạng qua lại Duy ↔ Ông Hai</b>: khi đang ở dạng Duy, nút bấm không còn bị khóa — đổi thành <b>“VỀ ÔNG HAI”</b> (🚬). Bấm nút hoặc phím <b>E / S</b> để chuyển ngay về Ông Hai, mở khóa thanh hồi chiêu và áp hồi chiêu <i>Gọi Duy</i> (<b>60s</b> cho 3 lần đầu, <b>75s</b> từ lần thứ 4, vật phẩm ⌛ giảm 15%), kèm <b>0,6s bất tử</b> để không bị va chạm oan lúc đổi dạng.',
        '☀️ <b>Tân Nika · 2 nội tại mới</b> (chạy mỗi <b>1 giây</b> khi đang hồi chiêu): <b>7% Tỏa Haki Bá Vương</b> — hất văng toàn bộ vật cản trong màn hình (trừ bạt nhún và bệ đang đứng) kèm sóng xung kích và tia sét Haki đỏ-đen · <b>0,5% Thức Tỉnh Tức Thì</b> — kích hoạt ngay <i>Hóa Thân Nika</i> và tính lại mốc hồi chiêu kế tiếp.',
        '🎲 <b>Triều Prime · VUA THỰC HÀNH</b>: <b>bất tử hạ cánh 0,8s</b> sau <b>mọi chiêu</b> được copy (trước đây chỉ Ông Hai) · <b>không bao giờ quay trùng</b> cùng một nhân vật 2 lần kích hoạt liên tiếp · khi copy <b>Duy, Trọng, Mu Rát, Duy Quân đội, Tô Duy</b> tốc độ chạy tăng <b>1,2×</b> trong suốt thời gian duy trì.'
      ]
    },
    {
      version: 'V26.8', title: 'Map 8 · Dark Forest · Ryomen Nguyện lấp ló · Chỉnh Triều Prime', date: '01/12/2026',
      items: [
        '🌲 <b>Map thứ 8 · Dark Forest (Rừng Đen)</b>: rừng cổ thụ tối rì với <b>rễ gai</b> và <b>gốc cây gãy</b> (nhảy qua), <b>cành cổ thụ tầm đầu</b> (chạy luồn bên dưới), cùng lớp <b>sương mù</b> dày dần về nửa phải màn hình che mờ vật cản từ xa. Tia chém đỏ vẫn hiện rõ xuyên sương.',
        '🏚️ <b>Ngôi Đền Hoang Hắc Ám</b>: ở hậu cảnh có ngôi đền mái ngói cong sứt mẻ, phủ rêu xanh sẫm, cột đá nứt vỡ, hai đèn lồng đá treo hai bên mái cháy lửa ma trơi xanh lục lập lòe — nằm cạnh gốc cây cổ thụ, nơi Nguyện thò nửa người và đôi mắt đỏ lấp ló qua khe nứt.',
        '👹 <b>Sự kiện Ryomen Nguyện (50/50)</b>: sau khi lấp ló, Nguyện sẽ <b>50% chỉ hù dọa</b> (vung chém vô hại) hoặc <b>50% mở Lãnh Địa</b> với các lưỡi chém 2 tầng có vệt cảnh báo — tầng cao chạy luồn, tầng thấp nhảy. Sự kiện không làm chậm tốc độ chạy.',
        '🎁 <b>Ưu ái Ryomen Nguyện</b>: khi chơi Ryomen Nguyện ở Dark Forest, hồi chiêu <b>Phục Ma Ngự Trù Tử</b> giảm thêm <b>5%</b>.',
        '🚬 <b>Ông Hai</b>: vòng khói nay hất văng được cả <b>cành cổ thụ tầm đầu</b> ở Dark Forest.',
        '🗺️ <b>Thành tựu Adventure</b> nay yêu cầu khám phá đủ <b>8 bản đồ</b> (thưởng 💎 50).',
        '⚖️ <b>Cân bằng · Triều Prime</b>: hồi chiêu <b>VUA THỰC HÀNH</b> được chỉnh từ <b>18s → 23s</b> (Lv2: <b>16s → 21s</b>).'
      ]
    },
    {
      version: 'V26.7', title: 'Triều Prime S+ · Phòng Thí Nghiệm Thực Hành · Sửa địa hình & Cân bằng', date: '30/11/2026',
      items: [
        '🧪 <b>Sự kiện mới · Phòng Thí Nghiệm Thực Hành</b> (4 ngày, mở khi kỷ lục ≥ <b>1.000m</b>): làm nhiệm vụ mở theo ngày để nhận <b>🧪 Mẫu Thử</b> (tổng quỹ <b>150 🧪</b>) rồi đổi quà. <b>120 🧪</b> = <b>Skin S+ Limited “Triều Prime”</b> · 20 🧪 = 💎 100 Crystal (1 lần) · 10 🧪 = 🔑 1 Key Mini-game (tối đa 2 lần) · 5 🧪 = 🪙 2.000 Coin (không giới hạn). Day 4 không có nhiệm vụ mới — dành để cày bù Day 1–3.',
        '🥷 <b>Skin S+ Limited · Triều Prime — kỹ năng chủ động “VUA THỰC HÀNH”</b>: bấm nút 🎲 (hoặc phím <b>E / S</b>) để <b>quay trúng chiêu chính của 1 trong 12 nhân vật</b> (Duy, Trọng, Mu Rát, Tô Duy, Duy Quân Đội, Triều, Tân, Phát, Ông Hai, Bùi Bằng, Ryomen Nguyện, Messi) và dùng nguyên hiệu ứng của chiêu đó, miễn nhiễm va chạm, không kèm nội tại phụ. Hồi chiêu <b>18s</b> (Lv2: <b>16s</b>) · duy trì ngẫu nhiên <b>10,0–20,0s</b> (Lv3: <b>13,0–20,0s</b>). Vật phẩm ⌛ giảm thêm 15% hồi chiêu, 🔋 tăng 15% duy trì; trận Boss duy trì giảm 50%.',
        '🎲 <b>VFX Tung Xúc Xắc</b>: xúc xắc vàng kim – xanh neon tung vọt lên đầu Triều Prime rồi nổ sóng xung kích, tia sét vàng–xanh bắn ngang màn hình và banner <b>“THỰC HÀNH: tên chiêu”</b> kèm thời gian duy trì.',
        '🛠️ <b>Sửa lỗi địa hình</b>: lon bia đầu trận không còn quá cao (lon thấp dễ nhảy qua, lon cao chạy luồn không chạm đầu) · Map City không sinh lon bia ngay sau tường dàn giáo đôi · Map Làng Quê có thêm quãng an toàn sau xe máy cày (nhảy lên xe xong không dính vật cản ngay) · Rơi nước được giáp / đồng đội đỡ rồi nảy lên sẽ có <b>1,1 giây ân hạn</b> và tự lấp hố nước kế tiếp trong 340px, không rơi trúng hố thứ hai.',
        '⚖️ <b>Cân bằng</b>: <b>Messi Văn phòng</b> — tỷ lệ xuất hiện xe buýt thường giảm từ <b>20% → 15%</b> · <b>Tân Nika</b> — mỗi lần bật Hóa Thân Nika đều hồi <b>+1 giáp</b> (vẫn không vượt giáp tối đa đầu trận) · <b>Triều Prime</b> — các mốc 15.000m / 22.500m / 30.000m vẫn hồi <b>+1 giáp</b> nhưng <b>không còn cường hóa chu kỳ</b> · <b>Map City</b> — xe buýt không còn sinh lon bia lơ lửng trên nóc.'
      ]
    },
    {
      version: 'V26.6', title: 'Messi Văn phòng Gacha · Cân bằng City & Trường Học', date: '29/11/2026',
      items: [
        '🚌 <b>Nhân vật Gacha mới · Messi Văn phòng</b> — nội tại <b>TÀI XẾ XE BUÝT</b>: tăng <b>20%</b> tỷ lệ xuất hiện xe buýt thường trên mọi bản đồ. Chạm xe buýt thường để lên lái <b>5,0s</b> (Lv3: <b>6,5s</b>): miễn nhiễm va chạm, hất văng vật cản, lấp hố nước, tốc độ <b>1,0×</b>. Được <b>nối chuyến 1 lần</b> khi chạm thêm một xe buýt. Xuống xe bất tử <b>0,5s</b> (Lv2: <b>1,2s</b>).',
        '⚽ Trận Boss: Messi gọi xe buýt định kỳ — hết giờ lái, xe buýt lao thẳng húc Boss gây <b>15 sát thương</b>.',
        '🎰 <b>Gacha</b>: nhóm nhân vật nay có <b>9 nhân vật</b> (khoảng <b>2,22%</b> mỗi người). Trùng hoàn 💎 25. Thành tựu <b>Trùm Gacha</b> yêu cầu đủ 9 nhân vật; thêm thành tựu <b>Bác tài mẫn cán</b> (💎 25).',
        '⚖️ Cân bằng lại Map <b>City</b> &amp; <b>Trường Học</b>.'
      ]
    },
    {
      version: 'V26.5', title: 'Buff Triều & Ông Hai · Siêu Mô Tô Quang · Thử Thách 20k/30k', date: '29/11/2026',
      items: [
        '<b>Triều · Vua Lý Thuyết</b>: mở thêm 3 mốc cảnh giới <b>15.000m</b>, <b>22.500m</b> và <b>30.000m</b> — chạm mỗi mốc hồi <b>+1 giáp</b> (nếu chưa đầy) và cường hóa <b>1 chu kỳ tiếp theo</b>: giảm <b>35%</b> hồi chiêu, tăng <b>15%</b> thời gian duy trì (không cộng dồn).',
        '<b>Ông Hai · Kỹ năng chủ động “Gọi Duy”</b>: bấm nút 👦 (hoặc phím <b>E / S</b>) để chuyển sang điều khiển <b>Duy</b> với <b>1 mạng + 1 giáp riêng</b> (không có kỹ năng). Trong lúc ở dạng Duy, hồi chiêu của Ông Hai tạm khóa; khi Duy hết mạng sẽ trở về Ông Hai và mở khóa hồi chiêu (<b>60s</b> cho 3 lần đầu, <b>75s</b> từ lần thứ 4).',
        '<b>Quang · GOD RIDER</b>: tăng thời gian lái siêu mô tô từ <b>3,5s → 4,5s</b> (Lv3: <b>5s → 6s</b>) và tăng tỷ lệ hồi <b>+1 giáp</b> khi kích hoạt lên <b>20%</b>. Nâng cấp ngoại hình sang <b>Siêu Mô Tô Phân Khối Lớn</b> (lốc máy titan, ống xả kép phun lửa, đĩa phanh đỏ nhiệt và tự chuyển lửa xanh Siêu Thanh từ <b>1,75×</b> trở lên).',
        '<b>Giờ Ra Chơi</b>: thêm <b>Quang</b> vào danh sách bạn học (NPC) xuất hiện trong sự kiện ở map Trường Học.',
        '<b>Độ khó Đường Dài (20.000m &amp; 30.000m)</b>: mở trần tốc độ lên <b>720</b> (sau 20.000m) và <b>775</b> (sau 30.000m), tăng mật độ vật cản, biển hiệu trượt sát hơn, gió mạnh hơn và nhiều cầu mục hơn ở chặng sâu (giữ nguyên sức mạnh kỹ năng nhân vật).',
        '<b>Sửa lỗi</b>: khắc phục lỗi nhân vật bị đứng lơ lửng trên không sau khi nhảy lên đầu tốp bạn học trong sự kiện <i>Giờ Ra Chơi</i> ở map Trường Học.'
      ]
    },
    {
      version: 'V26.4', title: 'Làng Quê Cầu Khỉ · Tích Nộ Quyền · Dương Tào · Thành Tựu Mới', date: '28/11/2026',
      items: [
        '<b>Dương Tào · Bốc đầu nón 3/4</b>: tốc độ chạy tăng từ <b>1,12×</b> lên <b>1,5×</b>. Hồi chiêu, thời gian duy trì và Skill 1 Đấm giữ nguyên.',
        '<b>Map Làng Quê · Cầu Khỉ</b>: khoảng <b>45%</b> sông lớn có bắc cầu khỉ — <b>50% cầu chắc</b> (tre vàng, đủ tay vịn, chạy qua an toàn) và <b>50% cầu mục</b> (tre sẫm, thiếu tay vịn, nứt chữ V). Chạy tới giữa cầu mục, cầu <b>gãy gập xuống nước</b> và bạn rơi sông (Giáp bảo hộ vẫn đỡ được).',
        '<b>Vật cản mới miền Tây</b>: <b>Đống rơm vàng</b> (sào tre cắm đỉnh, phải nhảy qua) và <b>Cò trắng bay ngang</b> (chạy luồn bên dưới, nhảy lên sẽ đụng; vòng khói Ông Hai hất văng được). Đường bớt trống hơn, combo sông trước máy cày tăng lên <b>45%</b>.',
        '<b>Phát · Tích Nộ Quyền</b>: <b>∫ f(x)dx</b> nay quét sạch mọi vật cản trong <b>400px</b> phía trước, kể cả vật cản trên không (trừ bạt nhún). VFX mới cho cả 3 hiệu ứng: đồ thị tích phân &amp; vòng tròn lượng giác, vòng benzen <b>C₆H₁₂O₆</b>, quỹ đạo nguyên tử <b>P(A)</b> cùng tia sét tím khi hóa Coin.',
        '<b>4 thành tựu mới</b>: Đại Sư Tầm Tướng (đủ 15 nhân vật) · Dấu Ấn Huyền Thoại (trang phục S+ Limited) · Kẻ Phá Giới Hạn (30.000m) · Độc Cô Vô Địch (50.000m).'
      ]
    },
    {
      version: 'V26.3', title: 'Nâng Cấp Tân Nika · Ryomen Nguyện · Triều', date: '28/11/2026',
      items: [
        '<b>Tân Nika · Thức Tỉnh Nika</b>: lần Thức Tỉnh đầu tiên hồi thêm <b>+1 giáp</b> (một lần duy nhất, không vượt giáp tối đa). Sau khi Thức Tỉnh, <b>lực nhảy thường +8%</b> (không áp dụng cho Nhảy Cao Su khi đang hóa thân).',
        '<b>Ryomen Nguyện · Phục Ma Ngự Trù Tử</b>: khi bật chiêu, Nguyện <b>đứng trên nóc ngôi đền</b> (khóa nhảy, bám nguyên tác). Lãnh Địa vừa tắt được <b>bất tử 0,45 giây</b> (cả va chạm lẫn rơi hố nước). <b>Ngón 4</b>: tăng <b>+1 giáp tối đa</b> và hồi <b>+1 giáp</b>.',
        '<b>VFX Ryomen</b>: banner <b>“BÀNH TRƯỚNG LÃNH ĐỊA”</b> kèm sóng xung kích đỏ đen; ngôi đền mái cong, đầu lâu sừng, lư hương lửa đỏ và khói đen dưới chân; lưới Bát <b>cắt 3×3</b> với 4 đường chém sáng và vật cản vỡ đúng <b>9 mảnh</b> viền đỏ rực.',
        '<b>Triều · Vua Lý Thuyết</b>: <b>Nội tại V</b> (hồi +1 giáp bảo hộ) được đưa lên sớm hơn, từ mốc 10.000m xuống còn <b>7.500m</b>.'
      ]
    },
    {
      version: 'V26.2', title: 'Cân Bằng Ông Hai · Duy Quân Đội · Trọng Riding', date: '27/11/2026',
      items: [
        '<b>Ông Hai · Lào Thủ Tu Tiên</b>: bỏ hiệu ứng <i>Tắt điếu</i>, thay bằng <b>“Một Điếu nữa!?”</b> — hồi chiêu <b>ngay lập tức</b> để bay thêm <b>1 chu kỳ</b> (mỗi chu kỳ gốc chỉ lặp tối đa 1 lần).',
        'Tỷ lệ mới cuối chiêu: <b>60% Êm ái</b> (-15% hồi chiêu) · <b>30% Say thuốc</b> (+5–12s bay) · <b>10% Một Điếu nữa!?</b>.',
        '<b>Duy Quân đội · Chi viện</b>: khi kết thúc Chi viện, quay số cho 2 đàn em hộ vệ — <b>15%</b> ở lại <b>vĩnh viễn</b> cho đến lần Chi viện tiếp theo (không giới hạn 15s, không nhấp nháy bỏ đi); <b>85%</b> vẫn ở lại tối đa <b>15 giây</b> như cũ nhưng <b>giảm ngay 10%</b> thời gian hồi chiêu kế tiếp.',
        '<b>Trọng Riding</b>: khi <b>mất ngựa</b> (va chạm lúc đang cưỡi, bỏ ngựa chạy lấy người) cũng bị <b>giảm 35% tiến độ</b> thanh kỹ năng.'
      ]
    },
    {
      version: 'V26.1', title: 'Ra Mắt Ryomen Nguyện · Phục Ma Ngự Trù Tử & Tăng Tỷ Lệ Gacha', date: '27/11/2026',
      items: [
        'Nhân vật Gacha thứ tám: <b>Ryomen Nguyện 👹</b> với kỹ năng tự kích hoạt <b>PHỤC MA NGỰ TRÙ TỬ</b> — hồi <b>36s</b> (Lv2: 34s), duy trì <b>12,5s</b> (Lv3: 15,5s), <b>miễn nhiễm va chạm 100%</b>.',
        'Nội tại <b>Ngón Tay Nguyền Hồn</b>: cứ mỗi <b>450m</b> xuất hiện 1 ngón trên đường (tối đa 5/ván). Mỗi ngón mở rộng Lãnh Địa +22px. Ngón 1: -1s hồi chiêu · Ngón 2 &amp; 3: mỗi ngón +1s duy trì · Ngón 4: hồi +1 giáp · Ngón 5: <b>20%</b> tự hồi chiêu ngay khi hết Lãnh Địa.',
        'Khi bật chiêu: hố nước / sông trong Lãnh Địa đóng băng, vật cản bị làm chậm 70% và giăng lưới <b>Bát</b> rồi vỡ vụn; ở <b>1 giây cuối</b> tung <b>Trảm Thế Giới</b> phá nát mọi vật cản trong tầm nhìn.',
        '🎰 <b>Gacha</b>: tỷ lệ nhóm nhân vật tăng <b>15% → 20%</b> (chia đều 8 nhân vật, <b>2,5%</b> mỗi người), vật phẩm hỗ trợ giảm <b>80% → 75%</b>, Key Mini-game vẫn <b>5%</b>. Trùng hoàn 💎 25.',
        'Thành tựu: <b>Trùm Gacha</b> nay yêu cầu đủ 8 nhân vật; thêm <b>Vua Nguyền Hồn</b> (sở hữu Ryomen Nguyện, 💎 25) và <b>Thức Tỉnh Năm Ngón</b> (nuốt đủ 5 ngón trong một ván, 💎 30).'
      ]
    },
    {
      version: 'V26', title: 'Battle Pass Katana · Đợt Cân Bằng Nhân Vật · Sửa Map Trường Học', date: '26/11/2026',
      items: [
        '<b>🎉 Sự kiện mới: Battle Pass “Chiến Dịch Bóng Ma Katana”</b> — cả server cùng chạy trong <b>7 ngày</b> tới mục tiêu <b>2.000.000m</b> (thanh tiến độ kéo dài tới <b>3.000.000m</b> “Vượt Ngưỡng”) với <b>8 mốc thưởng</b>. Cần kỷ lục từ <b>1.000 điểm</b> để tham gia.',
        'Hai nhánh song song <b>FREE</b> và <b>CAO CẤP</b>. Mở khóa nhánh Cao Cấp với giá <b>💎 500 Crystal</b> và nhận bù toàn bộ quà các mốc đã đạt. Mốc 2.000.000m nhánh Cao Cấp tặng Skin S+ giới hạn <b>Tô Duy Buddha</b>.',
        '<b>⚖️ Đợt cân bằng nhân vật</b> — chỉnh 4 nhân vật Quang, Bùi Bằng, Dương Tào và Triều (chi tiết bên dưới).',
        '<b>Quang · GOD RIDER</b>: tốc độ không còn cố định 1,45× mà <b>ngẫu nhiên 1,45× – 2,0×</b> mỗi lần kích hoạt (hiện trên thông báo). Thêm <b>10%</b> cơ hội hồi <b>+1 giáp</b> khi bật chiêu, không vượt quá số giáp tối đa đầu trận.',
        '<b>Bùi Bằng · VF 3</b>: phí đề máy tăng <b>4 → 10 điện</b>; thời gian bất tử sau khi xuống xe giảm một nửa, <b>0,75s → 0,375s</b>.',
        '<b>Dương Tào</b>: nội tại mới cho Đấm — <b>5 lần đấm trúng</b> giảm hồi chiêu <b>1s</b>, <b>10 lần</b> giảm tổng <b>2s</b> (trong ván, hồi chiêu tối thiểu 2s). Ngoài ra, khi <b>kết thúc Bốc đầu nón 3/4</b>, Đấm được <b>hồi lập tức</b>.',
        '<b>Triều · Vua Lý Thuyết</b>: thêm <b>Nội tại V</b> ở mốc <b>10.000m</b> — hồi <b>+1 giáp bảo hộ</b> (không vượt giáp tối đa đầu trận).',
        '<b>Sửa Map Trường Học</b>: giảm tỷ lệ combo Bạt nhún + Nhà vệ sinh (35% → 20%), tăng khoảng cách giữa các vật cản để Cameo và bàn ghế không còn đứng sát nhau bít đường. Sau vật cản cần nhảy sẽ không còn sinh cặp sách bay cao làm đập đầu khi vừa nhảy qua.'
      ]
    },
    {
      version: 'V25.1', title: 'Map Trường Học · Bạt Nhún · Flappy Ông Hai & Đấu Giá', date: '25/11/2026',
      items: [
        'Bản đồ thứ 7: <b>Trường Học 🏫</b> — dãy phòng học 2 tầng, cột cờ Tổ quốc và sân gạch đỏ / xi măng có vạch kẻ sân thể dục. Xuất hiện ở các mốc <b>3.000m</b>, <b>6.000m</b> và chia đều cùng 5 map còn lại từ <b>10.000m</b> trở đi.',
        'Combo <b>Bạt nhún 🤸 + Nhà vệ sinh học sinh</b>: nhà vệ sinh cao 155px, nhảy thường không qua nổi — hãy <b>đạp bạt nhún</b> để bay vút lên (hồi lại lượt nhảy kép của Tiến) rồi đáp lên nóc chạy tiếp an toàn.',
        'Cameo <b>Bùi Bằng</b> & <b>Dương Tào</b> đứng chặn đường kèm bong bóng thoại, cùng <b>bàn ghế học sinh</b> và <b>cặp sách bay</b> xen kẽ nhịp nhảy / chạy luồn.',
        'Thành tựu <b>Adventure</b> nay yêu cầu khám phá đủ <b>7 bản đồ</b>.',
        'Nhắc nhẹ: đừng quên ghé chơi <b>Flappy Ông Hai 🐦</b> và tham gia <b>Đấu giá 🔨</b> trong popup <b>Sự Kiện</b> để không bỏ lỡ phần thưởng nhé!'
      ]
    },
    {
      version: 'V24.3', title: 'Ra Mắt Bùi Bằng · Xe Điện VF 3 & Nút Tạm Dừng', date: '23/11/2026',
      items: [
        'Nhân vật Gacha thứ bảy: <b>Bùi Bằng 🚗</b> với kỹ năng chủ động <b>VF 3 · LÁI XE ĐIỆN</b> — miễn nhiễm va chạm, chạy nhanh hơn và cán văng vật cản.',
        'Bình điện <b>80</b> (Lv2: <b>100</b>): đề máy tốn <b>4 điện</b>, lái mất <b>3,0 điện/giây</b>. Pin dưới <b>15</b> điện sẽ có cảnh báo. Hết điện sẽ <b>QUÁ TẢI</b> và bị phạt <b>60 giây</b> (Lv3: 45 giây).',
        'Tỷ lệ Gacha nhóm nhân vật được chia đều cho <b>7 nhân vật</b> (~<b>2,14%</b> mỗi người). Thành tựu <b>Trùm Gacha</b> nay yêu cầu đủ 7 nhân vật, thêm thành tựu <b>Mở khóa Bùi Bằng</b>.',
        'Thêm nút <b>⏸ Tạm dừng</b> (phím <b>P</b> hoặc <b>Esc</b>) khi chơi đơn và đánh Boss. Nút tự ẩn ở Solo 1v1 và Racing để không lệch đồng bộ.'
      ]
    },
    {
      version: 'V24.2', title: 'Cân Bằng Nhân Vật · Điều Chỉnh Kỹ Năng', date: '21/11/2026',
      items: [
        'Skin <b>Tiến Trọng Duy</b>: Anh em “Sét” hồi chiêu <b>50 giây</b> (Lv2: 46 giây), thời gian duy trì <b>21 giây</b> (Lv3: 23 giây).',
        '<b>Tô Duy</b>: kỹ năng NINJA được tăng thời gian duy trì ở Lv3 từ 12 lên <b>13 giây</b>.',
        '<b>Quang</b>: GOD RIDER được tăng thời gian lái mô tô ở Lv3 từ 4,5 lên <b>5 giây</b>.'
      ]
    },
    {
      version: 'V24.2', title: 'Black Friday · Trọng Riding · Cân bằng Duy Quân đội', date: '22/11/2026',
      items: [
        'Ra mắt nhân vật giới hạn <b>Trọng Riding</b> 🐎 (biến thể của Trọng “Sét”): <i>Chiến Mã Sấm Sét</i> với mạng kép, bỏ ngựa chạy lấy người khi va chạm và gọi lại Chiến Mã sau khi thanh đầy.',
        'Mở bán <b>BLACK FRIDAY · LIMITED</b> trong 6 ngày tại <b>Shop → Đặc Biệt</b>: giá sale <b>💎 150</b> (gốc 💎 200).',
        'Cân bằng <b>Duy Quân đội</b>: đồng đội hộ vệ sau Chi viện chỉ ở lại tối đa <b>15 giây</b>, nhấp nháy 3 giây cuối để cảnh báo.'
      ]
    },
    {
      version: 'V24.1', title: 'Chào Mừng 20/11 · Tiến Trọng Duy Nhảy Kép · Bot Ghép Trận', date: '19/11/2026',
      items: [
        'Ra mắt <b>Sự kiện 4 ngày chào mừng Ngày Nhà Giáo Việt Nam 20/11</b> 🎓: hoàn thành nhiệm vụ Day 1–3 (Day 4 cày bù) để thu thập điểm <b>💯</b> và đổi tới <b>💎 300 Crystal</b>, Key Mini-game cùng nhiều Coin.',
        'Sự kiện cộng đồng <b>67.000 điểm</b> trước đó vẫn được giữ lại ở tab riêng trong mục Sự Kiện để người chơi nhận bù các mốc thưởng đã đạt sau khi kết thúc.',
        'Nâng cấp Skin <b>Tiến Trọng Duy</b>: giữ nguyên kỹ năng chủ động <b>Nhảy kép</b> (kèm hiệu ứng Lv2, Lv3) song song với chiêu <i>Anh em “Sét”</i>.',
        'Thêm hệ thống <b>Bot NPC tự động ghép trận sau 15 giây</b> chờ ở cả hai chế độ <b>Racing</b> và <b>Solo 1v1</b>, giúp vào trận ngay cả khi vắng người.'
      ]
    },
    {
      version: 'V24', title: 'Ông Hai · Lào Thủ Tu Tiên', date: '19/11/2026',
      items: [
        'Nhân vật Gacha thứ sáu <b>Ông Hai</b> 🚬 với kỹ năng tự kích hoạt <i>LÀO THỦ TU TIÊN</i>: hồi 30s, bay trên điếu cày 15s, <b>miễn nhiễm 100%</b> và nhả vòng khói hất văng vật cản tầm trung/cao.',
        'Cuối chiêu quay ngẫu nhiên: <b>60% Êm ái</b> (hồi chiêu -15%) · <b>30% Say thuốc tu tiên</b> (+5–12s bay, khói vàng) · <b>10% Tắt điếu</b> (hạ cánh thường).',
        'Nâng cấp: Lv2 400 Coin hồi 30→27s; Lv3 1.000 Coin bay 15→17s; Lv4 1.600 Coin +1 giáp đầu trận.',
        'Tỷ lệ Gacha nhóm nhân vật 15% chia đều cho 6 nhân vật: <b>2,5% mỗi người</b>.'
      ]
    },
    {
      version: 'V23', title: 'Phát · Hoàng Hôn · Biển Hiệu Mới', date: '18/11/2026',
      items: [
        'Nhân vật Gacha thứ năm <b>Phát</b> ⚡ với kỹ năng chủ động <i>TÍCH NỘ QUYỀN</i>: thanh kỹ năng không chạy theo thời gian mà nạp Nộ khi <b>vượt chướng ngại vật (+10)</b>, né đạn / tên lửa Boss (+10) và mỗi <b>250m (+10)</b> (hiện chữ C₆H₁₂O₆).',
        'Đủ Nộ thì bấm nút kích hoạt trên màn hình (hoặc phím <b>E / S</b>); nếu lỡ va chạm lúc đang đầy Nộ, kỹ năng tự bật để cứu nguy. Đang bật chiêu thì không tích thêm Nộ.',
        'Kỹ năng kéo dài 13 giây, <b>miễn nhiễm va chạm 100%</b> và quay ngẫu nhiên: <b>50% ∫ f(x)dx</b> (lấp hố nước, xóa vật cản tầm thấp) · <b>30% C₁₂H₂₂O₁₁</b> (×2 Coin, không ×2 điểm) · <b>20% P = 0.2</b> (vật cản → +35 Coin/vật, hồi +1 giáp tối đa bằng giáp đầu trận).',
        'Nâng cấp Phát: Lv2 400 Coin giảm Nộ cần từ 100 xuống 85; Lv3 1.000 Coin duy trì 13→16 giây; Lv4 1.600 Coin thêm 1 giáp đầu trận.',
        'Tỷ lệ Gacha nhóm nhân vật 15% chia đều cho 5 nhân vật: <b>3% Tô Duy · Duy Quân đội · Triều · Tân · Phát</b>.',
        '<b>Lộ trình map</b> 3.000m → 6.000m → 10.000m được bốc thăm sẵn từ đầu ván. Thêm <b>Bãi Biển Hoàng Hôn</b> 🌅: trời cam tím, mặt trời hạ thấp, nhịp độ nhanh hơn một chút.',
        'Cân bằng Bãi Biển: vật cản ra dày hơn một chút, hố nước rộng hơn. Biển hiệu có 3 loại: <b>treo cao</b> (chạy dưới), <b>cắm sát đất</b> (nhảy qua) và <b>treo tầm giữa</b> — khi bạn lại gần sẽ trượt lên cao hoặc sập xuống đất theo mũi tên cảnh báo!'
      ]
    },
    {
      version: 'V22', title: 'Bãi Biển · Tân · Sự Kiện Toàn Cầu', date: '17/11/2026',
      items: [
        'Ra mắt <b>Map Bãi Biển</b> 🏖️: đạt 3.000 điểm, game chọn ngẫu nhiên 50/50 giữa <b>Map City</b> và <b>Map Bãi Biển</b>.',
        'Bãi Biển có <b>hố nước</b> cắt ngang mặt đường (nhỏ và lớn, viền bọt sóng): phải nhảy qua, rơi xuống nước sẽ mất giáp bảo hộ (nảy lên) hoặc thua. Kỹ năng miễn nhiễm vẫn đi qua an toàn.',
        'Thêm <b>dù che nắng</b> (nhảy qua) và <b>biển hiệu lớn treo cao</b>: chạy bên dưới thì an toàn, nhưng nhảy lên sẽ đụng bảng!',
        'Nhân vật Gacha thứ tư <b>Tân</b> 🧹 với kỹ năng tự kích hoạt <i>NÉM CHỔI</i>: miễn nhiễm va chạm và liên tục ném chổi xoay hất văng mọi chướng ngại, kể cả tên lửa Boss.',
        'Tân: hồi chiêu 27 giây · duy trì 13 giây. Lv2 400 Coin hồi chiêu 27→24 giây; Lv3 1.000 Coin duy trì 13→15 giây; Lv4 1.600 Coin thêm 1 giáp.',
        'Tỷ lệ Gacha nhóm nhân vật 15% chia đều cho 4 nhân vật: <b>3,75% Tô Duy · Duy Quân đội · Triều · Tân</b> (trùng hoàn 💎 10).',
        '<b>🎉 Sự kiện cộng đồng toàn cầu 3 ngày</b>: cả server cùng chạy đến <b>67.000 điểm</b>, nhận Crystal / Key theo 6 mốc. Cần kỷ lục từ 1.000 điểm để tham gia.',
        'Giftcode mới <b>tannoprime</b>: 💎 35 + 🪙 600. Giftcode giờ còn đọc được từ Firebase nên có thể thêm mã nóng bất cứ lúc nào.',
        'Gọn gàng hơn: sảnh chỉ còn 8 nút. <b>Nhiệm vụ</b> gộp Hằng ngày · Thử thách · Thành tựu; <b>Shop</b> gộp thêm Túi đồ; <b>News</b> gộp thêm Giftcode.',
        'Giao diện nâng cấp của Triều và Tân đổi sang tông đỏ giống Tô Duy &amp; Duy Quân đội.'
      ]
    },
    {
      version: 'V21', title: 'Triều — Vua Lý Thuyết', date: '16/11/2026',
      items: [
        'Giảm giá mở khóa nhân vật <b>Tiến</b> tại Shop → Đặc Biệt từ 🪙 15.000 còn <b>🪙 10.000 Coin</b>.',
        'Ra mắt nhân vật Gacha thứ ba <b>Triều</b> 👑 với kỹ năng tự kích hoạt <i>VUA LÝ THUYẾT</i>; sở hữu vĩnh viễn sau khi quay trúng, trùng nhân vật hoàn <b>💎 10 Crystal</b>.',
        'Tỷ lệ nhóm nhân vật Gacha 15% được chia đều: <b>5% Tô Duy · 5% Duy Quân đội · 5% Triều</b>. Tỷ lệ Key Mini-game vẫn là 5%.',
        'Nâng cấp Triều: Lv2 400 Coin giảm hồi chiêu 36→31 giây; Lv3 1.000 Coin tăng duy trì 14→17 giây; Lv4 1.600 Coin thêm 1 giáp.',
        'Nội tại theo điểm: 2.000 điểm hồi chiêu -1 giây; 3.000 điểm duy trì +1 giây; 4.000 điểm hồi chiêu -2 giây; 5.000 điểm duy trì +1 giây.',
        'Chữ <b>VUA LÝ THUYẾT</b> tiến hóa màu sắc/kích cỡ theo điểm và hất văng chướng ngại vật, kể cả tên lửa Boss, trong thời gian kỹ năng.'
      ]
    },
    {
      version: 'V20.1', title: 'Thử Thách 3 Ngày', date: '15/11/2026',
      items: [
        'Ra mắt tính năng <b>Thử Thách 🎯</b> ngay tại sảnh: mở khóa khi đạt kỷ lục <b>1.000 điểm</b>.',
        'Mỗi đợt có <b>2 thử thách ngẫu nhiên</b> (không trùng loại), tự làm mới sau <b>mỗi 3 ngày</b> — popup hiển thị đếm ngược.',
        'Hoàn thành để nhận <b>💎 Crystal</b> (15–30 💎): đạt điểm với Duy / Trọng “Sét”, săn Coin, chạy đường dài, ra trận với đủ 4 vật phẩm…',
        'Thử thách <b>Độc cô cầu bại</b> chỉ xuất hiện khi đã mở khóa Boss: hạ Xe Tăng không dùng vật phẩm hỗ trợ và không mất tim nào.',
        'Chấm đỏ trên nút Thử Thách báo khi có phần thưởng chưa nhận.'
      ]
    },
    {
      version: 'V20', title: 'Bảng Xếp Hạng Thế Giới', date: '15/11/2026',
      items: [
        'Ra mắt <b>Bảng xếp hạng thế giới</b> 🏆 tích hợp Firebase, kèm dàn NPC thử thách.',
        'Tối ưu hiển thị đội hình 3 người cho Skin <b>Tiến Trọng Duy</b>: cả ba luôn chạy cùng nhau từ đầu trận.',
        'Ra mắt nhân vật thứ 6 <b>Tiến</b>, bán vĩnh viễn tại <b>Shop → Đặc Biệt</b> (🪙 15.000) với kỹ năng chủ động <i>Nhảy kép</i>: bấm nhảy thêm 1 lần trên không, hồi lại khi chạm đất, nóc xe hoặc giàn giáo.',
        'Skin <b>Tiến Trọng Duy</b> bán tại <b>Shop → Cao Cấp</b> (💎 20 hoặc 🪙 7.500, cần có Tiến): kỹ năng <i>Anh em “Sét”</i> triệu hồi Duy &amp; Trọng “Sét” chạy cùng, miễn nhiễm va chạm và phóng sét phá chướng ngại.',
        'Mặc / Tháo skin ngay tại thẻ Tiến trong <b>Nhân vật &amp; Nâng cấp</b>; Tiến nâng cấp Lv2–Lv4 với tổng 🪙 3.000.',
        '<b>Boss Xe Tăng khó hơn</b>: đạn pháo &amp; tên lửa nhanh hơn, ra chiêu dồn dập, bắn loạt 2–3 tên lửa so le độ cao.',
        'Phase 2 xuất hiện <b>giàn giáo</b> kèm đòn quét sát đất buộc nhảy lên cao; thưởng hòm bom 💣 ở cuối giàn giáo.',
        'Thành tựu <b>Đội hình tối thượng</b> cố định: nâng đủ 5 nhân vật bất kỳ lên Lv4.'
      ]
    },
    {
      version: 'V19', title: 'Đại Chiến Xe Tăng', date: '13/11/2026',
      items: [
        'Mini-game thay “Sắp ra mắt” bằng chế độ <b>Đánh Boss Xe Tăng</b>: thu thập 3/3 Key để mở khóa vĩnh viễn.',
        'Từ các lượt sau, mỗi lần khiêu chiến tốn <b>🔑 1 Key</b> hoặc <b>💎 15 Crystal</b>.',
        'Lụm hòm 🚀💣 trên đường để phản công, né đạn theo laser đỏ. Boss dưới 50% máu sẽ <b>nổi giận</b>.',
        'Hạ gục Boss nhận <b>💎 45</b> + thưởng thêm; thua vẫn có thưởng an ủi theo % máu Boss đã rút.',
        'Gacha: đang giữ đủ 3 Key mà ra thêm Key sẽ được đền bù <b>💎 15</b>.',
        'Giao diện <b>Duy Quân đội</b> đổi sang tông đỏ giống Tô Duy (cùng là nhân vật Gacha).'
      ]
    },
    {
      version: 'V18', title: 'Tiểu Đội Chi Viện', date: '12/11/2026',
      items: [
        'Ra mắt nhân vật mới <b>Duy Quân đội</b> trong Gacha với kỹ năng <i>Chi Viện</i>: gọi 2 Duy Hành quân bao kê.',
        'Thêm vật phẩm mới <b>🔋 Tăng 15% thời gian duy trì kỹ năng</b> trong Shop &amp; Gacha.',
        'Vật phẩm <b>×2 Coin</b> giảm giá còn <b>600 Coin</b> trong Shop.',
        'Mở rộng hệ thống <b>Thành tựu</b> với 11 mốc thử thách và phần thưởng <b>Crystal 💎</b>.',
        'Tối ưu hiển thị toàn màn hình trên điện thoại và ra mắt bảng tin <b>News</b>.'
      ]
    }
  ];
  const NEWS_LATEST = NEWS_POSTS[0].version;
  const newsModal = $('newsModal');
  const newsList = $('newsList');
  const openNewsBtn = $('openNews');
  const newsDot = $('newsDot');
  function updateNewsDot() { if (newsDot) newsDot.hidden = lsRead(LS.seenVersion, '') === NEWS_LATEST; }
  function renderNews() {
    newsList.innerHTML = NEWS_POSTS.map((p, i) => `<article class="news-post ${i === 0 ? 'is-latest' : ''}">
        <header><span class="news-ver px">${p.version}</span><div><strong>${p.title}</strong><small>${p.date}${i === 0 ? ' · MỚI NHẤT' : ''}</small></div></header>
        <ul>${p.items.map(t => `<li>${t}</li>`).join('')}</ul>
      </article>`).join('');
  }
  // V22: popup News có 2 tab — Bảng tin / Giftcode (giao diện Giftcode do league.js dựng vào #giftPane)
  function selectNewsTab(name) {
    document.querySelectorAll('#newsModal [data-ntab]').forEach(t => t.classList.toggle('is-selected', t.dataset.ntab === name));
    $('newsPane').hidden = name !== 'news';
    $('giftPane').hidden = name !== 'gift';
  }
  function openNewsModal(tab = 'news') {
    renderNews();
    openModal(newsModal, openNewsBtn);
    selectNewsTab(tab);
    lsWrite(LS.seenVersion, NEWS_LATEST);
    updateNewsDot();
  }
  document.querySelectorAll('#newsModal [data-ntab]').forEach(t => t.addEventListener('click', () => selectNewsTab(t.dataset.ntab)));
  openNewsBtn.addEventListener('click', () => openNewsModal());

  // ================= BẢNG XẾP HẠNG THẾ GIỚI (Firebase Realtime Database) =================
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBcLojXrplp7nhTsG4w_Jt_e4t7_yVVnBA',
    authDomain: 'duy-map-chay-di.firebaseapp.com',
    databaseURL: 'https://duy-map-chay-di-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'duy-map-chay-di',
    storageBucket: 'duy-map-chay-di.firebasestorage.app',
    messagingSenderId: '122497729882',
    appId: '1:122497729882:web:e5494121869a59682e9f63'
  };
  const LB_KEY_UID = 'duyMapChayDiUid';
  const LB_KEY_NAME = 'duyMapChayDiName';
  const LB_TOP = 15;
  const LB_NPCS = [
    { id: 'npc_ong_duy_chan_pa', name: 'Ông Duy Chan Pa', score: 333, character: 'Duy' },
    { id: 'npc_viet_quat', name: 'Việt quất', score: 3636, character: 'Mu Rát' },
    { id: 'npc_t_burh_tv', name: 'T Burh TV', score: 200, character: 'Trọng “Sét”' }
  ];
  const LB_MEDALS = ['🥇', '🥈', '🥉'];

  let lbDb = null;
  try {
    if (typeof firebase !== 'undefined') {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      lbDb = firebase.database();
    }
  } catch (err) { console.warn('Không khởi tạo được Firebase:', err); }

  const lbStoreGet = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const lbStoreSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* storage may be disabled */ } };
  const lbNow = () => firebase.database.ServerValue.TIMESTAMP;

  function lbMakeUid() {
    try {
      const a = new Uint8Array(10);
      crypto.getRandomValues(a);
      return Array.from(a, (b) => b.toString(36).padStart(2, '0')).join('');
    } catch (_) {
      return Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    }
  }
  let lbUid = lbStoreGet(LB_KEY_UID);
  if (!lbUid) { lbUid = lbMakeUid(); lbStoreSet(LB_KEY_UID, lbUid); }

  function lbPlayerName() {
    const saved = (lbStoreGet(LB_KEY_NAME) || '').trim().slice(0, 16);
    return saved || `Runner #${lbUid.slice(-4)}`;
  }

  // Đẩy điểm: chỉ ghi khi cao hơn điểm đang có trên server (không bao giờ làm tụt kỷ lục)
  function lbSubmitScore(rawScore) {
    if (!lbDb) return;
    const value = Math.floor(Number(rawScore));
    if (!Number.isFinite(value) || value <= 0) return;
    const payload = { name: lbPlayerName(), score: value, character: charName(selectedCharacter), avatar: currentAvatar(), updatedAt: lbNow() }; // [PROFILE]
    lbDb.ref('leaderboard/' + lbUid)
      .transaction((cur) => (cur && Number(cur.score) >= value ? undefined : payload))
      .catch((err) => console.warn('Không đẩy được điểm:', err));
  }

  // Đổi tên: lưu local + cập nhật Firebase, giữ nguyên score cũ
  function lbSaveName(rawName) {
    const name = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    if (!name) return null;
    lbStoreSet(LB_KEY_NAME, name);
    if (lbDb) {
      const ref = lbDb.ref('leaderboard/' + lbUid);
      ref.once('value').then((snap) => {
        if (snap.exists()) return ref.update({ name, avatar: currentAvatar(), updatedAt: lbNow() }); // [PROFILE]
        if (best > 0) return ref.set({ name, score: Math.floor(best), character: charName(selectedCharacter), avatar: currentAvatar(), updatedAt: lbNow() }); // [PROFILE]
        return null; // chưa có điểm: tên sẽ được gửi cùng kỷ lục đầu tiên
      }).catch((err) => console.warn('Không cập nhật được tên:', err));
    }
    return name;
  }

  // Nạp NPC mặc định (chỉ ghi nếu node chưa tồn tại)
  function lbSeedNpcs() {
    if (!lbDb) return;
    LB_NPCS.forEach((n) => {
      lbDb.ref('leaderboard/' + n.id)
        .transaction((cur) => (cur === null ? { name: n.name, score: n.score, character: n.character, updatedAt: lbNow() } : undefined))
        .catch((err) => console.warn('Không nạp được NPC:', err));
    });
  }
  lbSeedNpcs();

  // ----- Giao diện popup -----
  const lbModal = $('leaderboardModal');
  const lbList = $('lbList');
  const lbNameInput = $('lbNameInput');
  const lbNameSave = $('lbNameSave');
  const lbStatus = $('lbStatus');
  let lbListening = false;

  function lbSetStatus(text) { lbStatus.textContent = text || ''; lbStatus.style.display = text ? 'block' : 'none'; }
  function lbEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // [PROFILE] Helper chọn avatar cho 1 dòng BXH (NPC/bản cũ chưa có avatar → suy từ tên nhân vật)
  function lbAvatarKey(row) {
    if (row.avatar && isAvatarValid(row.avatar)) return row.avatar;
    return Object.keys(characters).find((k) => characters[k].name === row.character || upgradeConfig[k]?.name === row.character) || 'duy';
  }

  function lbRender(rows) {
    lbList.textContent = '';
    if (!rows.length) { lbList.appendChild(lbEl('p', 'lb-empty', 'Chưa có ai trên bảng xếp hạng. Hãy lập kỷ lục đầu tiên!')); return; }
    rows.forEach((row, i) => {
      const item = lbEl('div', 'lb-row' + (i < 3 ? ` is-top${i + 1}` : '') + (row.id === lbUid ? ' is-me' : ''));
      item.appendChild(i < 3 ? lbEl('span', 'lb-rank', LB_MEDALS[i]) : lbEl('span', 'lb-rank px', String(i + 1)));
      // [PROFILE]
      const avBox = lbEl('span', 'lb-avatar');
      const avImg = document.createElement('img');
      avImg.alt = ''; avImg.src = avatarSrcOf(lbAvatarKey(row));
      avBox.appendChild(avImg);
      item.appendChild(avBox);
      const info = lbEl('div', 'lb-info');
      const nameEl = lbEl('strong', '', row.name);
      if (row.id.indexOf('npc_') === 0) nameEl.appendChild(lbEl('span', 'lb-npc', 'NPC'));
      info.appendChild(nameEl);
      info.appendChild(lbEl('small', '', row.character));
      item.appendChild(info);
      item.appendChild(lbEl('span', 'lb-score px', row.score.toLocaleString('vi-VN')));
      lbList.appendChild(item);
    });
  }

  function lbListen() {
    if (lbListening) return;
    if (!lbDb) { lbSetStatus('Chưa kết nối được Firebase. Kiểm tra mạng rồi mở lại.'); return; }
    lbListening = true;
    lbSetStatus('Đang tải bảng xếp hạng...');
    lbDb.ref('leaderboard').orderByChild('score').limitToLast(LB_TOP).on('value', (snap) => {
      const rows = [];
      snap.forEach((child) => {
        const v = child.val() || {};
        rows.push({
          id: String(child.key),
          name: String(v.name || 'Runner').slice(0, 16),
          score: Math.floor(Number(v.score)) || 0,
          character: String(v.character || 'Duy'),
          avatar: isAvatarValid(v.avatar) ? v.avatar : ''   // [PROFILE]
        });
      });
      rows.reverse(); // giảm dần
      lbSetStatus('');
      lbRender(rows);
    }, (err) => {
      lbListening = false;
      console.warn('Lỗi đọc bảng xếp hạng:', err);
      lbSetStatus('Không tải được bảng xếp hạng. Kiểm tra mạng hoặc Rules của Firebase.');
    });
  }

  function openLeaderboardModal() {
    lbNameInput.value = lbPlayerName();
    lbSetStatus('');
    openModal(lbModal, $('openLeaderboard'));
    lbListen();
  }
  function handleSaveName() {
    const name = lbSaveName(lbNameInput.value);
    if (!name) { lbSetStatus('Tên không được để trống.'); return; }
    lbNameInput.value = name;
    lbSetStatus(`Đã lưu tên: ${name}`);
    renderProfileChip(); // [PROFILE]
  }
  $('openLeaderboard').addEventListener('click', openLeaderboardModal);
  lbNameSave.addEventListener('click', handleSaveName);
  lbNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); handleSaveName(); } });

  // =====================================================================
  // [PROFILE] Hồ sơ người chơi & chọn Avatar
  // =====================================================================
  const PROFILE_TITLES = [
    { min: 20000, name: 'Huyền Thoại MVP' },
    { min: 10000, name: 'Vua Sinh Tồn' },
    { min: 5000, name: 'Chiến Thần Tốc Độ' },
    { min: 1000, name: 'Người Chạy Phố Thị' },
    { min: 0, name: 'Tân Binh Tập Chạy' }
  ];
  const profileTitle = () => PROFILE_TITLES.find((t) => best >= t.min).name;
  const pfEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function profileFavorite() {
    let key = null, max = 0;
    Object.keys(achv.charUsage).forEach((k) => {
      if (characters[k] && achv.charUsage[k] > max) { max = achv.charUsage[k]; key = k; }
    });
    return key ? { key, runs: max } : null;
  }

  function renderProfileChip() {
    const img = $('profileChipImg'), nm = $('profileChipName');
    if (!img || !nm) return;
    img.src = avatarSrcOf(currentAvatar());
    nm.textContent = lbPlayerName();
  }

  function renderProfile() {
    const av = currentAvatar();
    $('profileAvatarImg').src = avatarSrcOf(av);
    $('profileTitle').textContent = profileTitle();

    $('profileAvatarGrid').innerHTML = Object.keys(characters).concat(Object.keys(AVATAR_SKINS)).map((key) => {
      const src = avatarSrcOf(key);
      if (!isAvatarUnlocked(key)) {
        return `<div class="pf-av is-locked" aria-label="Chưa mở khóa"><img src="${src}" alt=""><span class="pf-lock" aria-hidden="true">🔒</span></div>`;
      }
      const badge = AVATAR_SKINS[key] ? '<span class="pf-splus" aria-hidden="true" style="position:absolute;right:2px;bottom:2px;padding:1px 4px;border-radius:6px;background:#ffd84a;color:#3a2200;font-size:10px;font-weight:900;line-height:1.2;pointer-events:none">S+</span>' : '';
      return `<button class="pf-av${key === av ? ' is-on' : ''}" type="button" data-avatar="${key}" aria-label="${pfEsc(avatarNameOf(key))}"${badge ? ' style="position:relative"' : ''}><img src="${src}" alt="">${badge}</button>`;
    }).join('');

    const fav = profileFavorite();
    $('profileFav').innerHTML = fav
      ? `<img src="${characters[fav.key].src}" alt=""><div><small>NHÂN VẬT TỦ</small><strong>${pfEsc(charName(fav.key))}</strong><span class="px">${fmt(fav.runs)} ván</span></div>`
      : `<div><small>NHÂN VẬT TỦ</small><strong>Chưa có dữ liệu</strong><span>Chơi vài ván để mở thẻ này</span></div>`;

    const stats = [
      ['🏆', 'KỶ LỤC CAO NHẤT', `${fmt(best)}m`],
      ['🛣️', 'TỔNG QUÃNG ĐƯỜNG', `${fmt(achv.totalMeters)}m`],
      ['🎮', 'SỐ VÁN ĐÃ CHƠI', fmt(achv.totalRuns)],
      ['🎖️', 'BOSS XE TĂNG ĐÃ HẠ', fmt(achv.bossWins)],
      ['✨', 'SỐ LẦN DÙNG KỸ NĂNG', fmt(achv.totalSkillsUsed)],
      ['🌈', 'SÒ NUI 7 MÀU ĐÃ ĂN', fmt(achv.rainbowCount)]
    ];
    $('profileStats').innerHTML = stats.map(([ico, label, val]) =>
      `<div class="pf-stat"><span class="pf-stat-ico" aria-hidden="true">${ico}</span><small>${label}</small><strong class="px">${val}</strong></div>`
    ).join('');
  }

  function openProfileModal() {
    $('profileNameInput').value = lbPlayerName();
    $('profileStatus').textContent = '';
    $('profileAvatarPicker').hidden = true;
    renderProfile();
    openModal($('profileModal'), $('openProfile'));
  }
  function profileSaveName() {
    const name = lbSaveName($('profileNameInput').value);
    if (!name) { $('profileStatus').textContent = 'Tên không được để trống.'; return; }
    $('profileNameInput').value = name;
    $('profileStatus').textContent = `Đã lưu tên: ${name}`;
    renderProfileChip();
  }

  $('openProfile').addEventListener('click', openProfileModal);
  $('profileAvatarBtn').addEventListener('click', () => { const p = $('profileAvatarPicker'); p.hidden = !p.hidden; });
  $('profileAvatarGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-avatar]');
    if (!b || !isAvatarUnlocked(b.dataset.avatar)) return;
    selectedAvatar = b.dataset.avatar;
    try { localStorage.setItem(AVATAR_KEY, selectedAvatar); } catch (_) { /* storage may be disabled */ }
    lbSaveName(lbPlayerName());          // đẩy avatar mới lên Firebase
    renderProfile();
    renderProfileChip();
    $('profileAvatarPicker').hidden = true;
  });
  $('profileNameSave').addEventListener('click', profileSaveName);
  $('profileNameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); profileSaveName(); } });

  function toLobby(openUpgrades = false) {
    clearTimeout(overTimer);
    saveEconomy();   // [PERF] lưu Coin khi về sảnh
    if (clanWarMode) window.Clan?.onAbort?.(Math.floor(score));   // [CLAN] Pause → Về sảnh giữa ván War
    pauseUiSig = '';
    if (typeof paused !== 'undefined' && paused) { paused = false; lastTime = 0; document.getElementById('pauseOverlay')?.classList.remove('show'); }
    state = 'ready';
    bossMode = false;
    gameScreen.classList.remove('boss-mode');
    gameOver.hidden = true;
    showScreen('lobby');
    setMusicTrack('default');   // V25: rời trận → trả nhạc nền thường
    updateLobby();
    renderCharacterCards();
    if (openUpgrades) openCharacterModal();
  }
  playButton.addEventListener('click', () => startGame());
  openCharactersBtn.addEventListener('click', openCharacterModal);
  openHelpBtn.addEventListener('click', openHelpModal);
    function retryRun() {
    if (bossMode) { toLobby(false); openMiniModal(); }
    else startGame();
    }
  retryButton.addEventListener('click', () => retryRun());
  backLobbyButton.addEventListener('click', () => toLobby(!bossMode));

  function awardCoinsForScore() {
    const whole = Math.floor(score);
    const distanceCoins = Math.floor(whole / 20) - Math.floor(lastCoinScore / 20);
    const reachedMilestone = Math.floor(whole / 1000);
    const bonusCoins = Math.max(0, reachedMilestone - bonusMilestone) * 100;
    if (distanceCoins > 0 || bonusCoins > 0) {
      const coinMult = (runItems.magnet || phatSugarOn()) ? 2 : 1; // V23: ×2 Coin vật phẩm hoặc hiệu ứng C₁₂H₂₂O₁₁ của Phát (không cộng dồn)
      const gained = (Math.max(0, distanceCoins) + bonusCoins) * coinMult;
      coinBalance += gained;
      runCoins += gained;
      lastCoinScore = whole;
      bonusMilestone = reachedMilestone;
      // [PERF] không saveEconomy() ở đây (chạy mỗi 20m gây khựng) — chỉ lưu ở endGame/setPaused/toLobby/visibilitychange
      if (bonusCoins > 0) showToast(`MỐC ${fmt(reachedMilestone * 1000)} ĐIỂM! +${bonusCoins * coinMult} COIN THƯỞNG`);
    } else if (whole > lastCoinScore) lastCoinScore = whole;
  }

  // =====================================================================
  // V15 — Crystal · Nhiệm vụ hằng ngày · Gacha · Túi vật phẩm · Mini-game
  // =====================================================================
  const ITEMS = {
    shield: { icon: '🛡️', name: '+1 chống chịu', desc: 'Chịu thêm 1 va chạm trong 1 màn.', price: 2500 },
    magnet: { icon: '🪙', name: '×2 Coin', desc: 'Nhân đôi Coin nhận được trong 1 màn.', price: 600 },
    hourglass: { icon: '⌛', name: 'Giảm thời gian hồi chiêu 15%', desc: 'Giảm 15% thời gian hồi chiêu trong 1 màn.', price: 3000 },
    duration: { icon: '🔋', name: 'Tăng 15% thời gian duy trì kỹ năng', desc: 'Kỹ năng kéo dài thêm 15% trong 1 màn.', price: 3600 }
  };
  // Biểu tượng vật phẩm dạng HTML: ×2 Coin hiện đồng xu kèm huy hiệu ×2 (không còn là nam châm).
  function itemIconHTML(key) {
    const it = ITEMS[key];
    return it.badge ? `<span class="item-ico-stack">${it.icon}<b class="item-ico-badge">${it.badge}</b></span>` : it.icon;
  }
  const itemIconText = (key) => ITEMS[key].icon + (ITEMS[key].badge || '');
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

  function refreshCurrencies() {
    const coinText = fmt(coinBalance);
    const crystalText = fmt(crystals);
    [lobbyCoin, modalCoin, $('questCoin'), $('challengeCoin'), $('gachaCoin'), $('shopCoin')].forEach(el => { if (el) el.textContent = coinText; });
    [lobbyCrystal, $('questCrystal'), $('challengeCrystal'), $('gachaCrystal'), $('shopCrystal')].forEach(el => { if (el) el.textContent = crystalText; });
  }
  function updateMiniButton() {
    miniKeysLabel.textContent = `${miniKeys}/3`;
    miniIcon.textContent = (bossUnlocked || miniKeys >= 3) ? '🔓' : '🔒';
  }
  const itemAvailable = (key) => inventory[key] > 0;
  function updateEquipStrip() {
    const active = Object.keys(ITEMS).filter(k => equipped[k] && itemAvailable(k));
    equipStrip.hidden = active.length === 0;
    equipStrip.textContent = active.map(k => itemIconText(k)).join(' ') + ' ĐÃ TRANG BỊ';
  }

  // ---------- Vật phẩm: tiêu thụ khi bấm Chơi ----------
  function consumeEquippedItems(forBoss = false) {
    if (racingMode || clanWarMode) { // RACING + [CLAN]: cấm vật phẩm hỗ trợ, không trừ túi đồ, giữ nguyên trạng thái trang bị
      runItems = { shield: false, magnet: false, hourglass: false, duration: false };
      hourglassRun = false;
      durationRun = false;
      return;
    }
    runItems = { shield: false, magnet: false, hourglass: false, duration: false };
    for (const key of ['shield', 'magnet', 'hourglass', 'duration']) {
      if (forBoss && key === 'magnet') continue; // ×2 Coin không áp dụng ở trận Boss: giữ nguyên vật phẩm, không tiêu hao
      if (equipped[key] && inventory[key] > 0) {
        inventory[key]--;
        runItems[key] = true;
      }
      equipped[key] = false; // mỗi lần chơi phải chọn lại trước khi bấm Chơi
    }
    hourglassRun = runItems.hourglass;
    durationRun = runItems.duration;
    saveMeta();
  }
  function runItemsToast() {
    const used = Object.keys(ITEMS).filter(k => runItems[k]).map(k => `${itemIconText(k)} ${ITEMS[k].name}`);
    return used.length ? `Đang dùng: ${used.join(' · ')}` : '';
  }
  function renderHudItems() {
    const parts = [];
    if (runItems.magnet) parts.push('<span class="hud-item" title="×2 Coin">🪙<small>×2</small></span>');
    if (runItems.hourglass) parts.push('<span class="hud-item" title="Giảm thời gian hồi chiêu 15%">⌛<small>-15%</small></span>');
    if (runItems.duration) parts.push('<span class="hud-item" title="Tăng 15% thời gian duy trì kỹ năng">🔋<small>+15%</small></span>');
    hudItems.innerHTML = parts.join('');
  }

  // ---------- Nhiệm vụ hằng ngày ----------
  const QUEST_POOL = {
    dist: [{ target: 7000, reward: 1200 }, { target: 8000, reward: 1500 }, { target: 9000, reward: 1800 }],
    total: [{ target: 12000, reward: 1200 }, { target: 15000, reward: 1500 }, { target: 18000, reward: 1800 }],
    skill: [{ target: 6, reward: 1200 }, { target: 7, reward: 1500 }],
    coin: [{ target: 1000, reward: 1000 }, { target: 1500, reward: 1400 }, { target: 3000, reward: 2200 }],
    char: [{ target: 8000, reward: 1800 }]
  };
  const QUEST_ICON = { dist: '🏃', total: '🛣️', skill: '✨', coin: '🪙', char: '🎭' };
  const QUEST_CHAR_KEYS = ['trongjet', 'duy', 'trong', 'murat', 'toduy', 'duyquandoi', 'trieu', 'tan', 'phat', 'onghai', 'buibang', 'ryomen', 'nguyen', 'messi', 'viet', 'supertien'];
  const QUEST_BONUS_CRYSTAL = 20;
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function questText(q) {
    if (q.type === 'dist') return `Chạy đạt ${fmt(q.target)}m trong 1 màn`;
    if (q.type === 'total') return `Chạy tích lũy tổng ${fmt(q.target)}m qua nhiều màn`;
    if (q.type === 'coin') return `Kiếm được ${fmt(q.target)} Coin trong một lượt chạy`;
    if (q.type === 'char') return `Dùng ${charName(q.charKey)} đạt ${fmt(q.target)}m trong 1 màn`;
    return `Kích hoạt kỹ năng ${q.target} lần trong một lượt chạy`;
  }
  function generateQuests(day) {
    const types = Object.keys(QUEST_POOL);
    for (let i = types.length - 1; i > 0; i--) { // xáo trộn Fisher–Yates
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    const quests = types.slice(0, 3).map((type, i) => {
      const variant = pickOne(QUEST_POOL[type]);
      const q = { id: `${day}-${i}`, type, target: variant.target, reward: variant.reward, progress: 0, claimed: false };
      if (type === 'char') {
        const pool = QUEST_CHAR_KEYS.filter(k => characters[k] && isCharUnlocked(k));
        q.charKey = pickOne(pool.length ? pool : ["duy"]);
      }
      return q;
    });
    return { day, quests, bonusClaimed: false };
  }
  function saveQuests() { lsWrite(LS.quests, questData); }
  // Trả về true nếu vừa sang ngày mới (đã tạo nhiệm vụ mới).
  function ensureQuests() {
    const day = todayKey();
    const saved = questData || lsRead(LS.quests, null);
    const valid = saved && saved.day === day && Array.isArray(saved.quests) && saved.quests.length === 3 &&
      saved.quests.every(q => q && QUEST_POOL[q.type] && Number.isFinite(q.target) && Number.isFinite(q.reward) && Number.isFinite(q.progress) &&
        QUEST_POOL[q.type].some(v => v.target === q.target && v.reward === q.reward) &&
        (q.type !== 'char' || (QUEST_CHAR_KEYS.includes(q.charKey) && characters[q.charKey] && isCharUnlocked(q.charKey)))) &&
      new Set(saved.quests.map(q => q.type)).size === saved.quests.length;
    if (valid) { questData = saved; return false; }
    questData = generateQuests(day);
    saveQuests();
    return true;
  }
  function commitQuestsRun(finalScore) {
    ensureQuests();
    const meters = Math.floor(finalScore);
    questData.quests.forEach(q => {
      if (q.type === 'dist') q.progress = Math.max(q.progress, meters);
      else if (q.type === 'total') q.progress += meters;
      else if (q.type === 'skill') q.progress = Math.max(q.progress, runSkillCount);
      else if (q.type === 'coin') q.progress = Math.max(q.progress, runCoins);
      else if (q.type === 'char') { if (selectedCharacter === q.charKey) q.progress = Math.max(q.progress, meters); }
    });
    saveQuests();
  }
  function questsAllClaimed() { return questData.quests.every(q => q.claimed); }
  // V22: chấm đỏ của nút NHIỆM VỤ gộp cả Hằng ngày + Thử thách; mỗi tab có chấm riêng.
  const questTabDot = $('questTabDot');
  function updateQuestDot() {
    if (!questData) return;
    const claimable = questData.quests.some(q => !q.claimed && q.progress >= q.target);
    const bonus = questsAllClaimed() && !questData.bonusClaimed;
    const dailyDot = claimable || bonus;
    const challengeDotOn = challengeUnlocked() && challengeHasClaimable();
    questDot.hidden = !(dailyDot || challengeDotOn);
    if (questTabDot) questTabDot.hidden = !dailyDot;
  }
  function renderQuests() {
    ensureQuests();
    refreshCurrencies();
    questList.innerHTML = questData.quests.map((q, i) => {
      const done = q.progress >= q.target;
      const shown = Math.min(q.progress, q.target);
      const pct = Math.round(shown / q.target * 100);
      const unit = q.type === 'dist' || q.type === 'total' || q.type === 'char' ? 'm' : q.type === 'coin' ? ' Coin' : '';
      let action;
      if (q.claimed) action = '<button class="card-btn select is-on" type="button" disabled>✓ ĐÃ NHẬN</button>';
      else if (done) action = `<button class="card-btn upgrade" type="button" data-claim="${i}">NHẬN 🪙 ${fmt(q.reward)}</button>`;
      else action = `<button class="card-btn upgrade" type="button" disabled>🪙 ${fmt(q.reward)}</button>`;
      return `<div class="quest ${done ? 'done' : ''} ${q.claimed ? 'claimed' : ''}">
        <span class="quest-ico" aria-hidden="true">${QUEST_ICON[q.type]}</span>
        <div class="quest-main"><strong>${questText(q)}</strong><div class="achv-bar"><i style="width:${pct}%"></i></div><small>${fmt(shown)}/${fmt(q.target)}${unit}</small></div>
        ${action}
      </div>`;
    }).join('');
    if (questData.bonusClaimed) {
      questBonus.disabled = true;
      questBonus.textContent = `✓ ĐÃ NHẬN THƯỞNG LỚN · ${QUEST_BONUS_CRYSTAL} 💎`;
    } else if (questsAllClaimed()) {
      questBonus.disabled = false;
      questBonus.textContent = `NHẬN THƯỞNG LỚN · ${QUEST_BONUS_CRYSTAL} 💎`;
    } else {
      questBonus.disabled = true;
      questBonus.textContent = `🔒 THƯỞNG LỚN · ${QUEST_BONUS_CRYSTAL} 💎 (NHẬN ĐỦ 3 NHIỆM VỤ)`;
    }
  }
  questList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-claim]');
    if (!btn || btn.disabled) return;
    ensureQuests();
    const q = questData.quests[Number(btn.dataset.claim)];
    if (!q || q.claimed || q.progress < q.target) return;
    q.claimed = true;
    coinBalance += q.reward;
    saveEconomy();
    saveQuests();
    updateLobby();
    renderQuests();
    playTone(740, 0.1, 'triangle', 0.035);
  });
  questBonus.addEventListener('click', () => {
    ensureQuests();
    if (questData.bonusClaimed || !questsAllClaimed()) return;
    questData.bonusClaimed = true;
    crystals += QUEST_BONUS_CRYSTAL;
    saveMeta();
    saveQuests();
    updateLobby();
    renderQuests();
    playTone(900, 0.14, 'triangle', 0.04);
  });

  // ---------- V20.1: Thử thách (CHALLENGE) — 2 nhiệm vụ / 3 ngày, thưởng Crystal ----------
  const CHALLENGE_UNLOCK = 1000;
  const CHALLENGE_PERIOD = 3 * 24 * 60 * 60 * 1000; // 3 ngày (ms), mốc theo timestamp hệ thống
  const CHALLENGE_POOL = {
    duy:   { icon: '🏃', title: 'Thử thách Duy', desc: 'Dùng Duy đạt 3.600 điểm trong một màn chạy thường', target: 3600, reward: 15, unit: 'm' },
    trong: { icon: '⚡', title: 'Thử thách Trọng “Sét”', desc: 'Dùng Trọng “Sét” đạt 4.000 điểm trong một màn chạy thường', target: 4000, reward: 15, unit: 'm' },
    coin:  { icon: '🪙', title: 'Thợ săn tiền vàng', desc: 'Kiếm được 2.000 Coin trong một màn chạy thường', target: 2000, reward: 25, unit: '' },
    peak:  { icon: '🏔️', title: 'Chinh phục đỉnh cao', desc: 'Đạt 5.000 điểm trong một màn chạy thường', target: 5000, reward: 20, unit: 'm' },
    total: { icon: '🛣️', title: 'Đường dài bền bỉ', desc: 'Chạy tích lũy tổng cộng 10.000 điểm qua nhiều màn chạy thường', target: 10000, reward: 20, unit: 'm' },
    gear:  { icon: '🎒', title: 'Trang bị tận răng', desc: 'Dùng cùng lúc cả 4 vật phẩm hỗ trợ trong một màn chạy thường', target: 1, reward: 15, unit: '' },
    solo:  { icon: '🛡️', title: 'Độc cô cầu bại', desc: 'Đánh bại Boss Xe Tăng mà không dùng vật phẩm hỗ trợ nào và không mất tim nào', target: 1, reward: 30, unit: '', needBoss: true }
  };
  const challengeCycle = (now = Date.now()) => Math.floor(now / CHALLENGE_PERIOD);
  const challengeUnlocked = () => best >= CHALLENGE_UNLOCK;
  function generateChallenge(cycle) {
    const types = Object.keys(CHALLENGE_POOL).filter(t => !CHALLENGE_POOL[t].needBoss || bossUnlocked);
    for (let i = types.length - 1; i > 0; i--) { // xáo trộn Fisher–Yates
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    return { cycle, quests: types.slice(0, 2).map(type => ({ type, progress: 0, claimed: false })) };
  }
  function saveChallenge() { lsWrite(LS.challenge, challengeData); }
  // Trả về true nếu vừa tạo đợt thử thách mới (sang chu kỳ 3 ngày mới / dữ liệu chưa có hoặc hỏng).
  function ensureChallenge() {
    const cycle = challengeCycle();
    const saved = challengeData || lsRead(LS.challenge, null);
    const valid = saved && saved.cycle === cycle && Array.isArray(saved.quests) && saved.quests.length === 2 &&
      saved.quests.every(q => q && CHALLENGE_POOL[q.type] && Number.isFinite(q.progress)) &&
      saved.quests[0].type !== saved.quests[1].type;
    if (valid) { challengeData = saved; return false; }
    challengeData = generateChallenge(cycle);
    saveChallenge();
    return true;
  }
  function challengeTarget(q) { return CHALLENGE_POOL[q.type].target; }
  // Gọi khi kết thúc một màn chạy thường (kể cả khi chưa mở khóa Thử thách thì không tính tiến độ).
  function commitChallengeRun(finalScore) {
    if (!challengeUnlocked()) return;
    ensureChallenge();
    const meters = Math.floor(finalScore);
    challengeData.quests.forEach(q => {
      if (q.claimed) return;
      const cap = challengeTarget(q);
      if (q.type === 'duy') { if (selectedCharacter === 'duy') q.progress = Math.min(cap, Math.max(q.progress, meters)); }
      else if (q.type === 'trong') { if (selectedCharacter === 'trong') q.progress = Math.min(cap, Math.max(q.progress, meters)); }
      else if (q.type === 'coin') q.progress = Math.min(cap, Math.max(q.progress, runCoins));
      else if (q.type === 'peak') q.progress = Math.min(cap, Math.max(q.progress, meters));
      else if (q.type === 'total') q.progress = Math.min(cap, q.progress + meters);
      else if (q.type === 'gear') { if (runItems.shield && runItems.magnet && runItems.hourglass && runItems.duration) q.progress = 1; }
    });
    saveChallenge();
    updateChallengeButton();
  }
  // Gọi khi kết thúc trận Boss.
  function commitChallengeBoss(win, perfect) {
    if (!challengeUnlocked()) return;
    ensureChallenge();
    if (bossMode && win && perfect) {
      challengeData.quests.forEach(q => { if (q.type === 'solo' && !q.claimed) q.progress = 1; });
      saveChallenge();
    }
    updateChallengeButton();
  }
  function challengeHasClaimable() {
    return !!challengeData && challengeData.quests.some(q => !q.claimed && q.progress >= challengeTarget(q));
  }
  function updateChallengeButton() {
    const unlocked = challengeUnlocked();
    if (challengeLock) challengeLock.hidden = unlocked;
    if (challengeDot) challengeDot.hidden = !(unlocked && challengeHasClaimable());
    const tabBtn = $('qTabChallenge');
    if (tabBtn) tabBtn.classList.toggle('is-locked', !unlocked);
    updateQuestDot();
  }
  function challengeTimeLeftText() {
    const ms = Math.max(0, (challengeCycle() + 1) * CHALLENGE_PERIOD - Date.now());
    const totalMin = Math.ceil(ms / 60000);
    const d = Math.floor(totalMin / 1440), h = Math.floor((totalMin % 1440) / 60), m = totalMin % 60;
    return `${d} ngày ${h} giờ ${String(m).padStart(2, '0')} phút`;
  }
  function renderChallengeTimer() {
    if (challengeTimerEl) challengeTimerEl.innerHTML = `⏳ Làm mới sau: <b>${challengeTimeLeftText()}</b>`;
  }
  function renderChallenge() {
    ensureChallenge();
    refreshCurrencies();
    renderChallengeTimer();
    challengeList.innerHTML = challengeData.quests.map((q, i) => {
      const def = CHALLENGE_POOL[q.type];
      const done = q.progress >= def.target;
      const shown = Math.min(q.progress, def.target);
      const pct = Math.round(shown / def.target * 100);
      let action;
      if (q.claimed) action = '<button class="card-btn select is-on" type="button" disabled>✓ ĐÃ NHẬN</button>';
      else if (done) action = `<button class="card-btn upgrade" type="button" data-claim="${i}">NHẬN 💎 ${def.reward}</button>`;
      else action = `<button class="card-btn upgrade" type="button" disabled>💎 ${def.reward}</button>`;
      return `<div class="quest ${done ? 'done' : ''} ${q.claimed ? 'claimed' : ''}">
        <span class="quest-ico" aria-hidden="true">${def.icon}</span>
        <div class="quest-main"><strong>${def.title}</strong><small class="challenge-desc">${def.desc}</small><div class="achv-bar"><i style="width:${pct}%"></i></div><small>${fmt(shown)}/${fmt(def.target)}${def.unit}</small></div>
        ${action}
      </div>`;
    }).join('');
  }
  challengeList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-claim]');
    if (!btn || btn.disabled) return;
    ensureChallenge();
    const q = challengeData.quests[Number(btn.dataset.claim)];
    if (!q || q.claimed || q.progress < challengeTarget(q)) return;
    q.claimed = true;
    crystals += CHALLENGE_POOL[q.type].reward;
    saveMeta();
    saveChallenge();
    updateLobby();
    renderChallenge();
    playTone(900, 0.14, 'triangle', 0.04);
  });
  setInterval(() => { if (activeModal === questModal && questTab === 'challenge') renderChallengeTimer(); }, 30000);

  // ---------- Gacha ----------
  const GACHA_PRICE = { 1: 15, 5: 65 };
  let gachaBusy = false;
  let lastBoxes = [];
  function rollBox() {
    const coin = 300 + Math.floor(Math.random() * 601); // 300–900
    coinBalance += coin;
    const roll = Math.random();
    let text;
    let rare = false;
    if (roll < 0.75) {   // [RYOMEN] vật phẩm hỗ trợ 75%
      const key = pickOne(Object.keys(ITEMS));
      inventory[key]++;
      text = `${itemIconText(key)} ${ITEMS[key].name} +1`;
    } else if (roll < 0.95) {
      // [RYOMEN] nhóm nhân vật 20% (0.75 → 0.95) chia đều cho 13 nhân vật (~1,54% mỗi người) — [VIỆT] thêm Việt · [NGUYỆN] thêm Nguyện · [SUPER TIẾN] thêm Super Tiến
      rare = true;
      const pool = [
        ['toduy', '🥷', 'Tô Duy'], ['duyquandoi', '🪖', 'Duy Quân đội'], ['trieu', '👑', 'Triều'],
        ['trongjet', '🚲', 'Trọng Jet Jet'], ['tan', '🧹', 'Tân'], ['phat', '⚡', 'Phát'], ['onghai', '🚬', 'Ông Hai'], ['buibang', '🚗', 'Bùi Bằng'], ['ryomen', '👹', 'Ryomen Nguyện'], ['nguyen', '📐', 'Nguyện'], ['messi', '🚌', 'Messi Văn phòng'], ['viet', '⏳', 'Việt'], ['supertien', '🦸', 'Super Tiến']
      ];
      const [ck, icon, nm] = pool[Math.min(pool.length - 1, Math.floor((roll - 0.75) / 0.20 * pool.length))];
      if (owned[ck]) { crystals += 25; text = `${icon} ${nm} (đã sở hữu) → hoàn 💎 25`; }
      else { owned[ck] = true; text = `${icon} NHÂN VẬT MỚI: ${nm}! Đã mở khóa vĩnh viễn`; }
    } else {
      rare = true;
      if (miniKeys < 3) { miniKeys++; text = `🔑 Key Mini-game (${miniKeys}/3)`; }
      else { crystals += 50; text = '🔑 Key Mini-game (đã đủ 3/3) → đền bù 💎 50'; }
    }
    return { coin, text, rare };
  }
  function openBoxes(count) {
    const price = GACHA_PRICE[count];
    if (gachaBusy || !price || crystals < price) return;
    gachaBusy = true;
    crystals -= price;
    lastBoxes = Array.from({ length: count }, rollBox); // phần thưởng được ghi ngay, hiệu ứng chỉ để hiển thị
    achv.totalGacha += count;
    window.LimitedEvent?.onGacha?.(count); // V24.1: nhiệm vụ sự kiện 20/11
    saveAchv();
    saveMeta();
    saveEconomy();
    updateLobby();
    renderCharacterCards();
    renderGacha(true);
    gachaBox.classList.remove('is-burst');
    gachaBox.classList.add('is-shaking');
    playTone(260, 0.5, 'sawtooth', 0.02);
    setTimeout(() => {
      gachaBox.classList.remove('is-shaking');
      gachaBox.classList.add('is-burst');
      gachaBusy = false;
      renderGacha(false);
      playTone(880, 0.18, 'triangle', 0.04);
    }, 950);
  }
  function renderGacha(opening = false) {
    refreshCurrencies();
    $('openX1').disabled = opening || gachaBusy || crystals < GACHA_PRICE[1];
    $('openX5').disabled = opening || gachaBusy || crystals < GACHA_PRICE[5];
    if (opening) { gachaResults.innerHTML = ''; return; }
    if (!lastBoxes.length) { gachaResults.innerHTML = ''; return; }
    const totalCoin = lastBoxes.reduce((sum, b) => sum + b.coin, 0);
    gachaResults.innerHTML = lastBoxes.map((b, i) => `<div class="gacha-row ${b.rare ? 'is-rare' : ''}" style="animation-delay:${i * 0.12}s">
        <span class="coin-text">🪙 +${fmt(b.coin)}</span><span>${b.text}</span></div>`).join('') +
      (lastBoxes.length > 1 ? `<div class="gacha-total">TỔNG: 🪙 +${fmt(totalCoin)}</div>` : '');
  }
  $('openX1').addEventListener('click', () => openBoxes(1));
  $('openX5').addEventListener('click', () => openBoxes(5));

  // ---------- Túi vật phẩm ----------
  function renderBag() {
    bagList.innerHTML = Object.keys(ITEMS).map((key) => {
      const info = ITEMS[key];
      const avail = itemAvailable(key);
      const on = equipped[key] && avail;
      const btn = on
        ? `<button class="card-btn select is-on" type="button" data-equip="${key}">✓ ĐÃ TRANG BỊ</button>`
        : `<button class="card-btn select" type="button" data-equip="${key}" ${avail ? '' : 'disabled'}>${avail ? 'TRANG BỊ' : 'CHƯA CÓ'}</button>`;
      return `<div class="bag-item ${on ? 'is-equipped' : ''}">
        <span class="bag-ico" aria-hidden="true">${itemIconHTML(key)}</span>
        <div><strong>${info.name}</strong><p>${info.desc}<br>Sở hữu: <b class="bag-count">${inventory[key]}</b></p></div>
        ${btn}
      </div>`;
    }).join('');
  }
  bagList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-equip]');
    if (!btn || btn.disabled) return;
    const key = btn.dataset.equip;
    if (!itemAvailable(key)) return;
    equipped[key] = !equipped[key];
    saveMeta();
    renderBag();
    updateEquipStrip();
  });

  // ---------- Shop ----------
  const SHOP_LIMIT = 3; // số lần mua mỗi vật phẩm mỗi ngày
  let shopData = null;
  let shopTab = 'common';
  function ensureShop() {
    const day = todayKey();
    const saved = shopData || lsRead(LS.shop, null);
    if (saved && saved.day === day && saved.bought && typeof saved.bought === 'object') { shopData = saved; return; }
    shopData = { day, bought: { shield: 0, magnet: 0, hourglass: 0, duration: 0 } };
    lsWrite(LS.shop, shopData);
  }
  const shopBought = (key) => toCount(shopData.bought[key], SHOP_LIMIT);
  const SHOP_LINES = {
    greet: ['Mua gì thì mua, đừng làm mất thời gian của ông Duy!', 'Vào đây! Hàng ông Duy toàn loại xịn.', 'Có tiền thì cứ mua, hết hàng là mai quay lại.'],
    buy: ['Hàng đẹp đấy, chạy cho nhanh nhé!', 'Cảm ơn quý khách. Chan pa gật đầu.', 'Giao dịch xong. Đi chơi đi!'],
    poor: ['Thiếu Coin rồi, đi chạy thêm đi!', 'Ví mỏng quá… chạy kiếm thêm Coin nhé', 'Đéo đủ coin!'],
    soldout: ['Hôm nay hết hàng món này, mai quay lại nhé!'],
    soon: ['Hàng này chưa về. Đợi ông Duy nhập đã!']
  };
  let shopBubbleTimer = 0;
  function shopSay(kind) {
    if (!shopBubble) return;
    shopBubble.textContent = pickOne(SHOP_LINES[kind] || SHOP_LINES.greet);
    shopBubble.classList.remove('is-pop');
    void shopBubble.offsetWidth;
    shopBubble.classList.add('is-pop');
    const img = $('shopkeeperImg');
    if (img && kind !== 'greet') {
      img.classList.remove('is-react');
      void img.offsetWidth;
      img.classList.add('is-react');
    }
    clearTimeout(shopBubbleTimer);
    shopBubbleTimer = setTimeout(() => { if (activeModal === shopModal) shopBubble.classList.remove('is-pop'); }, 4200);
  }
  function bfItemHTML() {
    const ended = bfEnded();
    const has = !!owned.trongriding;
    const poor = crystals < BF_PRICE_SALE;
    let btn;
    if (has) btn = '<button class="card-btn upgrade shop-buy" type="button" disabled>✓ ĐÃ SỞ HỮU</button>';
    else if (ended) btn = '<button class="card-btn upgrade shop-buy" type="button" disabled>ĐÃ KẾT THÚC SỰ KIỆN</button>';
    else btn = `<button class="card-btn upgrade shop-buy ${poor ? 'is-poor' : ''}" type="button" data-buy-bf="trongriding"><s class="bf-old">💎 ${BF_PRICE_ORIGINAL}</s> <span class="cost">💎 ${BF_PRICE_SALE}</span></button>`;
    const timer = ended ? 'Sự kiện đã kết thúc' : `Còn lại: <b id="bfCountdown">${bfTimeLeftText()}</b>`;
    return `<div class="shop-item shop-char bf-item ${has || ended ? 'is-soldout' : ''}">
        <span class="shop-thumb-wrap"><img class="shop-thumb" src="assets/trong-riding.png" alt="Trọng Riding"></span>
        <div class="shop-item-main"><span class="bf-badge">BLACK FRIDAY · LIMITED</span>
          <strong>Trọng Riding <em class="shop-tag">LIMITED</em></strong>
          <p><b>CHIẾN MÃ SẤM SÉT</b>: cưỡi ngựa bật Sét Gầm phá chướng ngại và miễn nhiễm va chạm. Va chạm khi cưỡi thì bỏ ngựa chạy lấy người (không mất giáp), bị trừ 20% tiến độ thanh kỹ năng.</p>
          <small class="bf-timer">${timer}</small></div>
        ${btn}
      </div>`;
  }
  function buyTrongRiding() {
    if (owned.trongriding) { shopSay('soldout'); renderShop(); return; }
    if (bfEnded()) { showToast('Sự kiện Black Friday đã kết thúc.'); renderShop(); return; }
    if (crystals < BF_PRICE_SALE) { shopSay('poor'); showToast(`Chưa đủ Crystal: cần 💎 ${BF_PRICE_SALE} để mở khóa Trọng Riding.`); return; }
    crystals -= BF_PRICE_SALE;
    owned.trongriding = true;
    saveMeta(); updateLobby(); renderCharacterCards(); renderShop(); shopSay('buy');
    playUiSound('claim');
    showToast('TRỌNG RIDING ĐÃ ĐƯỢC MỞ KHÓA! Chiến Mã Sấm Sét đã có trong danh sách nhân vật.');
  }
  // Cập nhật đồng hồ đếm ngược Black Friday mỗi giây khi Shop đang mở
  setInterval(() => {
    const el = document.getElementById('bfCountdown');
    if (el) el.textContent = bfTimeLeftText();
  }, 1000);
  function renderShop() {
    ensureShop();
    refreshCurrencies();
    document.querySelectorAll('.stab').forEach(t => t.classList.toggle('is-selected', t.dataset.stab === shopTab));
    // V22: Túi đồ là tab thứ 4 của Shop (giữ nguyên thanh vật phẩm đang trang bị ở sảnh)
    const bagTab = shopTab === 'bag';
    shopBody.hidden = bagTab;
    bagPane.hidden = !bagTab;
    if (bagTab) { renderBag(); return; }
    // [VÉ SỐ] tab "Vé Số" do lottery.js vẽ
    if (shopTab === 'lottery') {
      if (window.Lottery) window.Lottery.renderTab(shopBody);
      else shopBody.innerHTML = '<p class="modal-note">Vé Số chưa sẵn sàng (thiếu lottery.js).</p>';
      return;
    }
    if (shopTab === 'special') {
      // Nhân vật Tiến và Quang được bán vĩnh viễn tại Shop → Đặc Biệt.
      const hasTien = !!owned.tien, hasQuang = !!owned.quang;
      const tienLabel = hasTien ? '✓ ĐÃ SỞ HỮU' : `MUA <span class="cost">🪙 ${fmt(TIEN_PRICE)}</span>`;
      const quangLabel = hasQuang ? '✓ ĐÃ SỞ HỮU' : `MUA <span class="cost">🪙 ${fmt(QUANG_PRICE)}</span>`;
      shopBody.innerHTML = `<div class="shop-list">
        ${bfItemHTML()}
        <div class="shop-item shop-char ${hasTien ? 'is-soldout' : ''}">
          <span class="shop-thumb-wrap"><img class="shop-thumb" src="assets/tien.png" alt="Tiến"></span>
          <div class="shop-item-main"><strong>Tiến <em class="shop-tag">NHÂN VẬT</em></strong>
            <p>Kỹ năng <b>NHẢY KÉP</b>: bấm nhảy thêm <b>2 lần</b> trên không (tối đa 3 lần nhảy); Skin Tiến Trọng Duy giữ nhảy kép 1 lần trên không. Lượt nhảy tự hồi khi chạm đất, nóc xe buýt hoặc giàn giáo.</p>
            <small>Mua một lần · mở khóa vĩnh viễn</small></div>
          <button class="card-btn upgrade shop-buy ${coinBalance < TIEN_PRICE && !hasTien ? 'is-poor' : ''}" type="button" data-buy-char="tien" ${hasTien ? 'disabled' : ''}>${tienLabel}</button>
        </div>
        <div class="shop-item shop-char ${hasQuang ? 'is-soldout' : ''}">
          <span class="shop-thumb-wrap"><img class="shop-thumb" src="assets/quang.png" alt="Quang"></span>
          <div class="shop-item-main"><strong>Quang <em class="shop-tag">NHÂN VẬT HUYỀN THOẠI</em></strong>
            <p><b>GOD RIDER</b>: cưỡi siêu mô tô tăng tốc ngẫu nhiên 1,45× – 2,0× trong 4,5 giây (Lv3: 6 giây), miễn nhiễm va chạm, cán văng chướng ngại và lướt qua hố nước; 20% hồi +1 giáp khi kích hoạt. Xuống xe bất tử 0,8 giây.</p>
            <small>Mua một lần · mở khóa vĩnh viễn · nâng cấp riêng đến Lv4</small></div>
          <button class="card-btn upgrade shop-buy ${coinBalance < QUANG_PRICE && !hasQuang ? 'is-poor' : ''}" type="button" data-buy-char="quang" ${hasQuang ? 'disabled' : ''}>${quangLabel}</button>
        </div>
      </div>`;
      return;
    }
    if (shopTab === 'premium') {
      queueMicrotask(rbShopCard);
      // V20 — Tab Cao Cấp: skin Tiến Trọng Duy (cần có Tiến), trả bằng Crystal HOẶC Coin
      const hasChar = !!owned.tien;
      const hasSkin = !!owned.tienSkin;
      const crystalPoor = crystals < TIEN_SKIN_CRYSTAL;
      const coinPoor = coinBalance < TIEN_SKIN_COIN;
      let action;
      let note;
      if (hasSkin) {
        action = '<button class="card-btn upgrade shop-buy" type="button" disabled>✓ ĐÃ SỞ HỮU</button>';
        note = 'Mặc / Tháo skin tại thẻ <b>Tiến</b> trong popup <b>Nhân vật &amp; Nâng cấp</b>.';
      } else if (!hasChar) {
        action = '<button class="card-btn upgrade shop-buy" type="button" disabled>🔒 CHƯA MỞ</button>';
        note = '<span class="shop-need">🔒 Cần sở hữu nhân vật Tiến trước</span>';
      } else {
        action = `<div class="shop-pay">
          <button class="card-btn upgrade shop-buy ${crystalPoor ? 'is-poor' : ''}" type="button" data-buy-skin="crystal"><span class="cost">💎 ${TIEN_SKIN_CRYSTAL}</span></button>
          <button class="card-btn upgrade shop-buy ${coinPoor ? 'is-poor' : ''}" type="button" data-buy-skin="coin"><span class="cost">🪙 ${fmt(TIEN_SKIN_COIN)}</span></button>
        </div>`;
        note = 'Thanh toán bằng <b>💎 Crystal</b> hoặc <b>🪙 Coin</b>.';
      }
      shopBody.innerHTML = `<div class="shop-list"><div class="shop-item shop-char ${hasSkin ? 'is-soldout' : ''} ${!hasChar ? 'is-locked' : ''}">
        <span class="shop-thumb-wrap"><img class="shop-thumb" src="assets/tien.png" alt="Skin Tiến Trọng Duy">${!hasChar ? '<i class="shop-lock" aria-hidden="true">🔒</i>' : ''}</span>
        <div class="shop-item-main"><strong>Tiến Trọng Duy <em class="shop-tag">SKIN</em></strong>
          <p>Giữ <b>Nhảy kép</b> và thêm <b>ANH EM “SÉT”</b> (hồi 50s · kéo dài 21s; Lv2: hồi 46s · Lv3: kéo dài 23s): Duy &amp; Trọng “Sét” chạy cùng, miễn nhiễm va chạm và phóng tia sét phá chướng ngại trong tầm 360px.</p>
          <small>${note}</small></div>
        ${action}
      </div></div>`;
      return;
    }
    shopBody.innerHTML = '<div class="shop-list">' + Object.keys(ITEMS).map((key) => {
      const info = ITEMS[key];
      const bought = shopBought(key);
      const left = SHOP_LIMIT - bought;
      const soldOut = left <= 0;
      const poor = coinBalance < info.price;
      const label = soldOut ? 'HẾT LƯỢT HÔM NAY' : `MUA <span class="cost">🪙 ${fmt(info.price)}</span>`;
      return `<div class="shop-item ${soldOut ? 'is-soldout' : ''}">
        <span class="bag-ico" aria-hidden="true">${itemIconHTML(key)}</span>
        <div class="shop-item-main"><strong>${info.name}</strong><p>${info.desc}</p>
          <small>Đã mua hôm nay: <b class="bag-count">${bought}/${SHOP_LIMIT}</b> · Đang có: <b class="bag-count">${inventory[key]}</b></small></div>
        <button class="card-btn upgrade shop-buy ${poor && !soldOut ? 'is-poor' : ''}" type="button" data-buy="${key}" ${soldOut ? 'disabled' : ''}>${label}</button>
      </div>`;
    }).join('') + '</div>';
  }
  function buyQuang() {
    if (owned.quang) { shopSay('soldout'); renderShop(); return; }
    if (coinBalance < QUANG_PRICE) { shopSay('poor'); showToast(`Chưa đủ Coin: cần ${fmt(QUANG_PRICE)} Coin để mở khóa Quang.`); return; }
    coinBalance -= QUANG_PRICE;
    owned.quang = true;
    saveEconomy(); saveMeta(); updateLobby(); renderCharacterCards(); renderShop(); shopSay('buy');
    playUiSound('claim');
    showToast('GOD RIDER ĐÃ ĐƯỢC MỞ KHÓA! Quang hiện đã có trong danh sách nhân vật.');
  }
  function buyTien() {
    if (owned.tien) { shopSay('soldout'); renderShop(); return; }
    if (coinBalance < TIEN_PRICE) { shopSay('poor'); showToast(`Chưa đủ Coin: cần ${fmt(TIEN_PRICE)} Coin.`); return; }
    coinBalance -= TIEN_PRICE;
    owned.tien = true;
    saveEconomy();
    saveMeta();
    updateLobby();
    renderCharacterCards();
    renderShop();
    shopSay('buy');
    playUiSound('claim');
    showToast('ĐÃ MỞ KHÓA NHÂN VẬT TIẾN! Vào Nhân vật & Nâng cấp để chọn.');
  }
  function buyTienSkin(method) {
    if (!owned.tien || owned.tienSkin) return;
    if (method === 'crystal') {
      if (crystals < TIEN_SKIN_CRYSTAL) { shopSay('poor'); showToast(`Chưa đủ Crystal: cần ${TIEN_SKIN_CRYSTAL} Crystal.`); return; }
      crystals -= TIEN_SKIN_CRYSTAL;
    } else if (method === 'coin') {
      if (coinBalance < TIEN_SKIN_COIN) { shopSay('poor'); showToast(`Chưa đủ Coin: cần ${fmt(TIEN_SKIN_COIN)} Coin.`); return; }
      coinBalance -= TIEN_SKIN_COIN;
    } else return;
    owned.tienSkin = true;
    equippedSkin.tien = false; // mua xong chưa tự mặc: bật tại thẻ Tiến
    saveEconomy();
    saveMeta();
    updateLobby();
    renderCharacterCards();
    renderShop();
    shopSay('buy');
    playUiSound('claim');
    showToast('ĐÃ MUA SKIN TIẾN TRỌNG DUY! Vào Nhân vật & Nâng cấp → thẻ Tiến để Mặc.');
  }
  shopBody.addEventListener('click', (event) => {
    const charBtn = event.target.closest('[data-buy-char]');
    const skinBtn = event.target.closest('[data-buy-skin]');
    const bfBtn = event.target.closest('[data-buy-bf]');
    if (event.target.closest('[data-buy-rambo]')) { buyRambo(); return; }
    if (bfBtn && !bfBtn.disabled) { buyTrongRiding(); return; }
    if (charBtn && !charBtn.disabled) { if (charBtn.dataset.buyChar === 'quang') buyQuang(); else buyTien(); return; }
    if (skinBtn && !skinBtn.disabled) { buyTienSkin(skinBtn.dataset.buySkin); return; }
    const btn = event.target.closest('[data-buy]');
    if (!btn || btn.disabled) return;
    ensureShop();
    const key = btn.dataset.buy;
    const info = ITEMS[key];
    if (!info) return;
    if (shopBought(key) >= SHOP_LIMIT) { shopSay('soldout'); renderShop(); return; }
    if (coinBalance < info.price) { shopSay('poor'); showToast(`Chưa đủ Coin: cần ${fmt(info.price)} Coin.`); return; }
    coinBalance -= info.price;
    inventory[key]++;
    window.LimitedEvent?.onShopBuy?.(key); // V24.1: nhiệm vụ sự kiện 20/11
    shopData.bought[key] = shopBought(key) + 1;
    lsWrite(LS.shop, shopData);
    saveEconomy();
    saveMeta();
    updateLobby();
    renderShop();
    shopSay('buy');
    playTone(780, 0.12, 'triangle', 0.035);
  });
  document.querySelectorAll('.stab').forEach((tab) => tab.addEventListener('click', () => {
    shopTab = tab.dataset.stab;
    renderShop();
    shopSay('greet');
  }));

  // ---------- Mini-game: registry (boss.js đăng ký mục "boss") ----------
  const miniGames = [];
  function renderMini() {
    miniBody.innerHTML = miniGames.map((g) => g.render()).join('');
  }
  miniBody.addEventListener('click', (event) => {
    for (const g of miniGames) if (g.onClick) g.onClick(event);
  });

  // ---------- Mở popup ----------
  // V22: popup NHIỆM VỤ có 3 tab — Hằng ngày · Thử thách · Thành tựu
  let questTab = 'daily';
  function selectQuestTab(name) {
    if (name === 'challenge' && !challengeUnlocked()) {
      showToast(`🔒 Thử Thách mở khóa khi đạt kỷ lục ${fmt(CHALLENGE_UNLOCK)} điểm (hiện tại: ${fmt(best)}).`);
      return;
    }
    questTab = name;
    document.querySelectorAll('#questModal [data-qtab]').forEach(t => t.classList.toggle('is-selected', t.dataset.qtab === name));
    $('qPaneDaily').hidden = name !== 'daily';
    $('qPaneChallenge').hidden = name !== 'challenge';
    $('qPaneAchv').hidden = name !== 'achv';
    if (name === 'daily') renderQuests();
    else if (name === 'challenge') renderChallenge();
    else renderAchievements();
  }
  document.querySelectorAll('#questModal [data-qtab]').forEach(t => t.addEventListener('click', () => selectQuestTab(t.dataset.qtab)));
  function openQuestModal(tab = 'daily') { openModal(questModal, $('openQuests')); selectQuestTab(tab); }
  function openGachaModal() { renderGacha(false); openModal(gachaModal, $('openGacha')); }
  // V22: Túi đồ nằm trong Shop (tab thứ 4)
  function openShopModal(tab) {
    if (tab) shopTab = tab;
    renderShop();
    openModal(shopModal, $('openShop'));
    shopSay('greet');
  }
  function openMiniModal() { renderMini(); openModal(miniModal, $('openMini')); }
  $('openQuests').addEventListener('click', () => openQuestModal());
  $('openGacha').addEventListener('click', () => openGachaModal());
  $('openShop').addEventListener('click', () => openShopModal());
  $('openMini').addEventListener('click', openMiniModal);
  equipStrip.addEventListener('click', () => openShopModal('bag'));

  let achievedRecord = false;
  let score = 0;
  let state = 'ready'; // ready | running | over
  let width = 0;
  let height = 0;
  let dpr = 1;
  let groundY = 0;
  let lastTime = 0;
  let worldTime = 0;
  let worldDistance = 0; // Integrated travel distance keeps every scrolling layer synced to speed.
  let speed = 330;
  let spawnTimer = 1.05;
  let obstacles = [];
  let clouds = [];
  let particles = [];
  // ---------- Âm thanh: Web Audio API + nhạc nền MP3 ----------
  // 3 chế độ của nút loa: bật tất cả -> tắt nhạc -> tắt toàn bộ.
  let audioMode = 'all'; // all | music-off | mute
  try {
    const savedAudioMode = localStorage.getItem('duyMapChayDiAudioMode');
    if (['all', 'music-off', 'mute'].includes(savedAudioMode)) audioMode = savedAudioMode;
  } catch (_) { /* storage may be disabled */ }
  let musicOn = audioMode !== 'mute' && audioMode !== 'music-off';
  let sfxOn = audioMode !== 'mute';
  let audioContext = null;
  let musicAudio = null;
  const MUSIC_TRACKS = { default: 'assets/Thangbanhuyenthoaibeat.mp3', nika: TAN_NIKA_MUSIC };
  let musicTrack = 'default';   // 'nika' = nhạc độc quyền của skin Tân Nika
  let sfxGain = null;
  const MUSIC_VOLUME = 0.5;
  // Âm lượng SFX: nâng lên 0.25 - 0.45 để nghe rõ trên loa điện thoại.
  const sfxLevel = (v) => Math.min(0.45, Math.max(0.25, v * 10));
  let musicPausedByVisibility = false;
  let screenShake = 0;
  let routeStyle = 0;
  let overheadChance = 0.23;
  let elapsedRun = 0;
  let skillActiveUntil = 0;
  let toduyFinaleSlash = false;   // V27.2: Tô Duy gốc — đã tung nhát trảm rộng cuối chiêu Ninja ở lần kích hoạt này chưa
  let skillTriggered = false;
  let nextSkillAt = 36;
  let lightningStrikes = [];
  let knockedObstacles = [];
  let trieuMilestones = new Set();
  let hardNotified = 0;   // mốc cảnh báo độ khó 30.000m / 50.000m đã báo trong ván
  const hardTier = () => (!bossMode && !racingMode && score >= 50000 ? 2 : (!bossMode && !racingMode && score >= 30000 ? 1 : 0));
  let trieuCycleBuff = false;   // Triều: cường hóa 1 chu kỳ kế tiếp (mốc 15.000/22.500/30.000m)
  let onghaiDuyForm = false, onghaiDuyArmor = 0, onghaiDuyCalls = 0, onghaiDuyCdLeft = 0, onghaiDuyGraceUntil = 0;   // Ông Hai: Gọi Duy
  let lightningStrikeTimer = 0;
  let nextScaffoldX = 0;
  let cityMode = false;
  let cityElapsed = 0;
  // V22: Map Bãi Biển + kỹ năng Ném chổi của Tân
  let beachMode = false;
  // V23: lộ trình map 3.000m → 6.000m → 10.000m, bốc thăm sẵn từ đầu ván bằng window.gameRand()
  // (mỗi phần tử: 'city' | 'beach' | 'sunset'). Solo 1v1 dùng chung seed nên hai người luôn cùng lộ trình.
  // ===== [GĐ1] LỘ TRÌNH MAP MỞ RỘNG =====
  const MAP_MARKS = [3000, 6000, 10000];
  const ROUTE_LOOP_STEP = 4000;     // sau 10.000m: cứ +4.000m đổi map (14.000m, 18.000m...)
  const ROUTE_EXTRA_STAGES = 250;   // số mốc lặp bốc thăm sẵn (đủ lộ trình đổi map liên tục qua mốc 1.000.000m)
  const mapMarkAt = (stage) => stage < MAP_MARKS.length
    ? MAP_MARKS[stage]
    : MAP_MARKS[MAP_MARKS.length - 1] + (stage - MAP_MARKS.length + 1) * ROUTE_LOOP_STEP;
  let mapRoute = ['city', 'city', 'city'];
  // [DESERT-V2] 0: Sa Mạc cũ, 1: Sa Mạc nâng cấp (bốc thăm 50/50 đầu trận bằng window.gameRand để Solo 1v1 không lệch seed)
  let desertVariant = 0;
  let desertEgg = '';      // '' | '❄️' | 'Tuyết' (chỉ hiện ở Sa Mạc nâng cấp)
  let desertSnow = [];     // 22 hạt tuyết (chỉ khi desertEgg === 'Tuyết'), thuần thị giác
  let desertSnowT = 0;     // mốc thời gian cập nhật tuyết gần nhất (ms)
  let routeStage = 0;      // số mốc map đã qua
  let beachSunset = false; // Bãi Biển Hoàng Hôn
  let cityNight = false;   // [GĐ1] Night City (luôn đi kèm cityMode = true)
  let nightPad = 0;        // [GĐ1] nghỉ thêm sau khi sinh xe buýt đêm
  let villageMode = false; // [GĐ2] Map Làng Quê Miền Tây
  let darkForestMode = false;   // [DARKFOREST] Map 8: Dark Forest
  let ericaMode = false, ericaEgg = '', ericaEggX = -9999, ericaPetals = [];   // [ERICA] Map 9: Erica Field
  let ericaPad = 0;            // thời gian nghỉ sinh vật cản tĩnh sau sự kiện Hành Quân
  let ericaBgMarch = null;     // đoàn hành quân mini ở hậu cảnh trên sườn đồi hoa
  const ericaTankImg = new Image();
  ericaTankImg.onerror = () => console.error('Không tải được ảnh xe tăng:', 'assets/boss-tank.png');
  ericaTankImg.src = 'assets/boss-tank.png'; // (kiểm tra trong boss.js: nếu file ảnh xe tăng Boss tên khác thì sửa lại cho khớp)
  let dfEvent = null, dfQuiet = 0, dfSpawnCount = 0, dfNextEventAt = 8, dfSlashFx = [];   // [DARKFOREST] sự kiện Ryomen Nguyện
  let schoolMode = false;  // [SCHOOL] Map Trường Học (bạt nhún + nhà vệ sinh học sinh)
  let recessPad = 0;       // [SCHOOL] nghỉ thêm (s) cho spawnTimer sau sự kiện "Giờ Ra Chơi"
  let schoolRings = [];    // [SCHOOL] vòng sóng không khí khi giẫm bạt nhún
  let villageDecor = [];   // [GĐ2] cây dừa trang trí (thân + tán không va chạm) chạy theo nền
  let windDir = 0, windTimer = 0, windCool = 8, windStreaks = [];   // [GĐ3-B2] trạng thái gió làng quê
  let rainbowItems = [], rainbowUntil = 0;   // [L4] Sò Nui 7 Màu: item trên map + thời điểm hết bất tử cầu vồng
  // RACING: cờ chế độ Đua Tốc Độ (racing.js điều khiển). Bật: cấm vật phẩm hỗ trợ, chết → quay về 0m thay vì Game Over.
  let racingMode = false;
  let waterPits = [];
  let brooms = [];
  // V24 — Ông Hai · Lào thủ tu tiên
  let smokeRings = [];
  let onghaiRolled = true;
  let onghaiRepeat = false;   // V26.2: chu kỳ hiện tại là chu kỳ lặp do "Một Điếu nữa!?" (mỗi chu kỳ gốc chỉ lặp tối đa 1 lần)
  let onghaiGold = false;
  let onghaiFlying = false;
  let onghaiLanding = false;
  let onghaiRingTimer = 0;
  let onghaiPuffTimer = 0;
  // ----- [SUPER TIẾN] V28.5: BAY LƯỢN TỰ DO (chủ động) + SIÊU NHÂN LASER (thụ động) -----
  const ST_FLY_BASE = 7.5, ST_FLY_CD = 15, ST_CEIL = 24, ST_GRACE = 0.6;   // bay 7,5s · hồi cố định 15s · trần y ≥ 24 · bất tử hạ cánh 0,6s
  const ST_LASER_RANGE = 380, ST_RISE_V = 430, ST_FALL_V = 150, ST_PASSIVE_H = 1.35;
  const stSprite = new Image(); stSprite.src = 'assets/super-tien.png';
  let stFlying = false, stFlyUntil = 0, stFlyLen = ST_FLY_BASE, stFlyReadyAt = 0, stGraceUntil = 0, stLandHold = false, stLandCap = 0;
  let stHoldKey = false; const stHoldPtrs = new Set();
  let stFlyCount = 0;   // V28.6: đếm số lần Bay Lượn (mỗi 3 lần hồi 1 Giáp)
  let stPassiveWas = false, stCapePhase = 0, stAng = 0, stFlyK = 0, stLastToggle = 0;
  // [RYOMEN] trạng thái Ryomen Nguyện (ryomenFingers khai báo sớm ở gần runMaxSpare)
  let ryomenNextMark = 450;      // Ngón Tay xuất hiện mỗi 450m
  let ryomenFingerItems = [];
  let ryomenShards = [];
  let ryomenWorldSlash = null;
  let ryomenWorldFired = false;
  let ryomenWasActive = false;
  let ryomenGraceUntil = 0;   // V26.3: bất tử phút chót 0,45s sau khi Lãnh Địa tắt
  let ryomenBanner = null;    // V26.3: banner "BÀNH TRƯỚNG LÃNH ĐỊA" lúc kích hoạt chiêu
  let broomTimer = 0;
  let platforms = [];
  let groundPlatform = null;
  let lightningFlash = 0;
  let lightningCooldown = 0;
  let quangPassiveBoost = false;
  let quangBikePhase = 0;
  let quangStartedAt = 0;
  let quangWasActive = false;
  let dtGraceUntil = 0;   // Dương Tào: bất tử 0,8s hạ cánh sau Bốc đầu
  const dtGraceNow = () => selectedCharacter === 'duongtao' && state === 'running' && elapsedRun < dtGraceUntil;
  let quangGraceUntil = 0;   // bất tử 0,8s hạ cánh sau GOD RIDER
  const quangGraceNow = () => selectedCharacter === 'quang' && state === 'running' && elapsedRun < quangGraceUntil;
  // [BÙI BẰNG] VF 3 — pin 0..100
  let bbPin = 100;
  let bbDriving = false;
  let bbOverloadUntil = 0;      // elapsedRun khi sạc xong (0 = không quá tải)
  let bbOverloadLen = 12;
  let bbSpeedApplied = false;
  let bbChargeDelayUntil = 0;   // trễ sạc sau khi chủ động xuống xe
  let bbLowWarned = false;      // đã cảnh báo pin yếu trong lượt lái này chưa
  let bbSafeUntil = 0;          // bất tử ngắn sau khi chủ động xuống xe
  const bbMaxPin = () => (upgrades.buibang || 1) >= 2 ? 100 : 80;
  const bbPenalty = () => (upgrades.buibang || 1) >= 3 ? 45 : 60;
  const bbSafeNow = () => selectedCharacter === 'buibang' && state === 'running' && elapsedRun < bbSafeUntil;
  // [MESSI] Tài xế xe buýt — nội tại lái xe buýt thường
  let waterGraceUntil = 0;      // V26.7: sau khi giáp/đồng đội đỡ đòn rơi nước, bỏ qua hố nước kế tiếp tới mốc elapsedRun này
  let messiDriving = false;     // đang lái xe buýt
  let messiDriveUntil = 0;      // elapsedRun khi hết giờ lái
  let messiDriveLen = 5;        // độ dài chuyến hiện tại (cho HUD)
  let messiChainUsed = false;   // đã nối chuyến 1× chưa
  let messiSafeUntil = 0;       // bất tử sau khi xuống xe
  let messiSafeLen = 0.5;       // độ dài bất tử gần nhất (cho HUD)
  let messiBossNextAt = 25;     // mốc gọi xe buýt trong bossMode
  let messiRam = null;          // xe buýt lao húc Boss (hiệu ứng + sát thương)
  const messiSafeDur = () => (upgrades.messi || 1) >= 2 ? 1.2 : 0.5;
  const messiDuration = () => bossMode ? 5.0 : skillDuration('messi');   // Boss giữ 5,0s để kịp húc Boss · +15% khi bật vật phẩm 🔋
  const messiSafeNow = () => selectedCharacter === 'messi' && state === 'running' && elapsedRun < messiSafeUntil;
  const messiActiveNow = () => selectedCharacter === 'messi' && state === 'running' && messiDriving;
  const BB_SPEED = 1.15;
  let quangSpeedApplied = false;
  let quangSpeedMult = 1.45;   // hệ số tốc độ GOD RIDER của lần kích hoạt hiện tại (1,45–2,0; Math.random → không lệch seed Solo 1v1)
  // Dương Tào — Skill 1 Đấm (chủ động, cận chiến 1 mục tiêu) + Skill 2 Bốc đầu nón 3/4 (thụ động theo chu kỳ)
  let dtPunchCount = 0;        // số lần đấm trúng vật cản trong ván (nội tại giảm hồi chiêu Đấm)
  let dtWasWheelie = false;    // Skill 2 (bốc đầu) đang bật ở khung hình trước
  let dtPunchReadyAt = 0;      // mốc elapsedRun mà Skill 1 sẵn sàng trở lại
  let dtSpeedApplied = false;  // đã nhân 1,5× tốc độ ở khung hình trước chưa (hoàn trả đầu update)
  let dtWords = [];            // luồng chữ Skill 2 đang bay
  let dtWord = '';             // câu thoại Skill 2 của lần kích hoạt hiện tại
  let dtLastWord = -1;         // chỉ số câu thoại Skill 2 liền trước (không lặp)
  let dtLastPunchLine = -1;    // chỉ số câu thoại Skill 1 liền trước (không lặp)
  let dtWordTimer = 0;
  let dtPunchFx = [];          // vệt đấm
  let muRatCloneX = -9999;
  let squadY = [0, 0]; // độ cao (có trễ) của 2 bản sao Duy trong kỹ năng Chi viện: [phía trước, phía sau]
  let squadGuards = 0; // V23.1: số đồng đội hộ vệ còn lại sau Chi viện (tối đa 2)
  let squadConverted = false; // bảo đảm chỉ chuyển Chi viện thành hộ vệ một lần mỗi lần bật chiêu
  // ---------- Trọng Riding · Chiến Mã Sấm Sét (mạng kép) ----------
  let riderMounted = true;     // true: Trạng thái 1 (cưỡi ngựa) · false: Trạng thái 2 (đi bộ)
  let riderProgress = 0;       // tiến độ 0..1 của thanh kỹ năng (hồi Sét Gầm khi cưỡi / Gọi Chiến Mã khi đi bộ)
  let riderInvulnUntil = 0;    // mốc elapsedRun hết 1 giây bất tử sau khi bỏ ngựa
  let riderPrevGround = true;  // trạng thái tiếp đất của khung hình trước (phát hiện cú chạm đất)
  let riderVfx = [];           // tia sét zic-zac, sóng xung chấn và tia lửa điện của Chiến Mã
  let riderAutoBoltTimer = 0;  // nhịp tự động phóng sét mỗi 0.45 giây trong pha 2
  const RIDER_JUMP_BOOST = 1;        // V27.2: cưỡi ngựa không còn +8% lực nhảy
  const TAN_NIKA_JUMP_BOOST = 1.08;  // V26.3: Tân Nika sau Thức Tỉnh — lực nhảy thường +8% (không áp dụng Nhảy Cao Su)
  const RIDER_RESCUE_JUMP = 1.05;    // cú nhảy giải cứu khi bỏ ngựa
  const RIDER_INVULN_TIME = 1.0;     // giây bất tử để tiếp đất an toàn
  const RIDER_STRIKE_RANGE = 360;    // tầm Sét Gầm pha 1 (px)
  const RIDER_SHOCK_RANGE = 250;     // tầm xung chấn khi ngựa tiếp đất (px)
  const riderShockRange = () => (isRider() && (upgrades.trongriding || 1) >= 3 ? 340 : RIDER_SHOCK_RANGE);   // Lv3: xung chấn xa 340px
  const RIDER_BOSS_DAMAGE = 15;      // Sét Gầm pha 1 trận Boss
  const riderHorseImg = new Image();
  riderHorseImg.onerror = () => console.error('Không tải được ảnh Trọng Riding: assets/trong-riding.png');
  riderHorseImg.src = 'assets/trong-riding.png';
  const isRider = () => selectedCharacter === 'trongriding';
  const riderSkillActiveNow = () => isRider() && skillTriggered && elapsedRun < skillActiveUntil;
  const riderInvulnActive = () => isRider() && elapsedRun < riderInvulnUntil;
  // Ảnh đang hiển thị: ngựa khi cưỡi, Trọng đi bộ (trong-set.png) khi mất ngựa
  const activePlayerImage = () => (muratSkinOn() ? tkSprite : isRider() ? (riderMounted ? riderHorseImg : trongSprite) : (tpRun && trieuPrimeSprite.complete && trieuPrimeSprite.naturalWidth > 0 ? trieuPrimeSprite : (selectedCharacter === 'onghai' && onghaiDuyForm ? squadSprite : sprite)));
  function riderCallTime() {
    const lv = upgrades.trongriding || 1;
    let value = lv >= 2 ? 20 : 24;
    if (state === 'running' && hourglassRun) value = Math.round(value * 0.85 * 10) / 10;
    return value;
  }
  function riderLightningStrike(o) {
    o.destroyedByLightning = true;
    lightningFlash = 0.28;
    lightningStrikes.push({ x: o.x + o.w / 2, y: o.y + o.h * 0.45, life: 0.62, maxLife: 0.62 });
    burst(o.x + o.w / 2, o.y + o.h / 2, 14);
    if (lightningCooldown <= 0) { lightningCooldown = 0.18; playTone(vfxRandom(520, 900), 0.07, 'square', 0.025); }
  }
  // ---------- VFX Sét Gầm (Canvas; chỉ lưu hiệu ứng trong riderVfx) ----------
  function makeZigzag(x1, y1, x2, y2, segs, jit) {
    const pts = [[x1, y1]];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push([x1 + (x2 - x1) * t + vfxRandom(-jit * 0.3, jit * 0.3), y1 + (y2 - y1) * t + vfxRandom(-jit, jit)]);
    }
    pts.push([x2, y2]);
    return pts;
  }
  function drawBoltPath(pts, alpha, width, colors) {
    const cHalo = colors ? colors[0] : '#ffe14d', cMid = colors ? colors[1] : '#ffd84a', cCore = colors ? colors[2] : '#fff8c4';
    ctx.save();
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    // FAKE GLOW: 2 lớp vầng (dày/mờ) + lớp giữa vàng + lõi sáng
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = cHalo;
    ctx.globalAlpha = alpha * 0.10; ctx.lineWidth = width + 12; ctx.stroke();
    ctx.globalAlpha = alpha * 0.26; ctx.lineWidth = width + 6; ctx.stroke();
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    ctx.strokeStyle = cMid; ctx.globalAlpha = alpha * 0.55; ctx.lineWidth = width + 3; ctx.stroke();
    ctx.strokeStyle = cCore; ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.stroke();
    ctx.restore();
  }
  // Ba tia sét zic-zac vàng bắn thẳng từ ngựa về phía trước 360px.
  function spawnRiderBolts() {
    const x1 = player.x + player.width * 0.85;
    for (let i = 0; i < 3; i++) {
      const y1 = player.y + player.height * (0.22 + i * 0.22);
      riderVfx.push({ kind: 'bolt', pts: makeZigzag(x1, y1, x1 + RIDER_STRIKE_RANGE, y1 + vfxRandom(-40, 40), 14, 14), life: 0.34, max: 0.34, width: 3.5 });
    }
  }
  // Sóng điện vàng cam khi ngựa tiếp đất, kèm tia lửa ở hai móng.
  function spawnRiderWave() {
    riderVfx.push({ kind: 'wave', x0: player.x + player.width * 0.5, life: 0.42, max: 0.42 });
    [0.28, 0.72].forEach(k => {
      const hx = player.x + player.width * k;
      riderVfx.push({ kind: 'bolt', pts: makeZigzag(hx, groundY - 2, hx + vfxRandom(-26, 26), groundY - vfxRandom(18, 34), 4, 5), life: 0.3, max: 0.3, width: 2 });
    });
  }
  function drawRiderVfx() {
    if (!riderVfx.length) return;
    ctx.save();
    riderVfx.forEach(f => {
      const t = clamp(f.life / f.max, 0, 1);
      ctx.save();
      if (f.kind === 'bolt') {
        drawBoltPath(f.pts, t, f.width || 3.5);
      } else if (f.kind === 'wave') {
        const progress = 1 - t;
        const front = f.x0 + riderShockRange() * (1 - Math.pow(1 - progress, 3));
        ctx.globalAlpha = t;
        ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(f.x0, groundY - 2); ctx.lineTo(front, groundY - 2); gStroke('#ffd34d', 16);
        ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 3 + 3 * t;
        ctx.beginPath(); ctx.moveTo(front - 22, groundY - 2);
        ctx.quadraticCurveTo(front + 4, groundY - 46, front + 14, groundY - 2); gStroke('#ffd34d', 16);
      }
      ctx.restore();
    });
    ctx.restore();
  }
  // Pha 2: tự đánh vật cản gần nhất trong 320px; ở Boss chuyển yêu cầu qua bridge.
  function riderAutoStrike() {
    const reach = player.x + 320;
    const ahead = player.x + player.width * 0.5;
    if (bossMode) {
      // boss.js có thể xử lý chọn/đánh tên lửa; game.js không đọc trực tiếp boss/missile.
      const handled = window.GameBridge?.boss?.onRiderAutoStrike?.({ ahead, reach, playerX: player.x, playerWidth: player.width });
      if (handled) {
        riderVfx.push({ kind: 'bolt', pts: makeZigzag(ahead + 24, Math.max(0, player.y - 120), ahead + 24, player.y + player.height * 0.35, 6, 8), life: 0.22, max: 0.22, width: 3 });
        return;
      }
    } else {
      let target = null;
      obstacles.forEach(o => {
        if (o === groundPlatform || o.destroyedByLightning || o.x <= ahead || o.x >= reach) return;
        if (!target || o.x < target.x) target = o;
      });
      if (target) { riderLightningStrike(target); return; }
    }
    // Phía trước trống: giáng một tia sét xuống mặt đường và tóe lửa vàng.
    const tx = player.x + vfxRandom(120, 300);
    const topY = Math.max(0, groundY - vfxRandom(200, 240));
    riderVfx.push({ kind: 'bolt', pts: makeZigzag(tx + vfxRandom(-20, 20), topY, tx, groundY, 8, 12), life: 0.25, max: 0.25, width: 3 });
    for (let i = 0; i < 2; i++) {
      const sx = tx + vfxRandom(-30, 30);
      riderVfx.push({ kind: 'bolt', pts: makeZigzag(sx, groundY - 2, sx + vfxRandom(-22, 22), groundY - vfxRandom(12, 26), 4, 4), life: 0.2, max: 0.2, width: 2 });
    }
    burst(tx, groundY - 4, 10, false, '#ffe14d');
    playTone(vfxRandom(120, 300), 0.12, 'sawtooth', 0.03);
  }
  function riderCastLightning() {
    // Pha 1 (tức thì): sét diện rộng phá chướng ngại & lấp hố nước trong 360px phía trước
    riderProgress = 0;
    riderAutoBoltTimer = 0;
    skillTriggered = true;
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    const duration = skillDuration();
    skillActiveUntil = elapsedRun + duration;
    lightningCooldown = 0;
    const reach = player.x + RIDER_STRIKE_RANGE;
    obstacles.forEach(o => {
      if (o === groundPlatform || o.destroyedByLightning || o.x <= player.x - 4 || o.x >= reach) return;
      riderLightningStrike(o);
    });
    waterPits.forEach(pit => {
      if (!pit.absorbed && !pit.filled && pit.x < reach && pit.x + pit.w > player.x - 4) pit.filled = true;
    });
    if (bossMode) window.GameBridge?.boss?.onRiderStrike?.(RIDER_BOSS_DAMAGE);
    lightningFlash = 0.4;
    spawnRiderBolts();
    burst(player.x + player.width * 0.5, player.y + player.height * 0.4, 30, false, '#ffe66b');
    screenShake = Math.max(screenShake, 0.18);
    showToast(`SÉT GẦM kích hoạt! Phá chướng ngại phía trước, ngựa miễn nhiễm va chạm và xung chấn sét trong ${duration} giây!`);
    playTone(180, 0.24, 'sawtooth', 0.05);
  }
  function riderShockwave() {
    // Pha 2: mỗi lần ngựa tiếp đất sau khi nhảy, xung chấn đánh tan vật cản trong 250px.
    spawnRiderWave();
    const reach = player.x + riderShockRange();
    let count = 0;
    if (bossMode) {
      // boss.js tự chọn tên lửa trong tầm; không truy cập trực tiếp boss/zapMissile ở game.js.
      window.GameBridge?.boss?.onRiderShockwave?.({ ahead: player.x + player.width * 0.5, reach, range: riderShockRange() });
    } else {
      obstacles.forEach(o => {
        if (o === groundPlatform || o.destroyedByLightning || o.x <= player.x + player.width * 0.5 || o.x >= reach) return;
        riderLightningStrike(o);
        count++;
      });
    }
    burst(player.x + player.width * 0.5, groundY, 12, true, '#ffe66b');
    playTone(420, 0.1, 'triangle', 0.03);
  }
  // ===== V28.8 TRỌNG JET JET — chỉ dùng Math.random / vfxRandom =====
  let tjOn = false, tjPsi = 50, tjReadyAt = 0, tjGraceUntil = 0, tjSpeedMul = 1, tjBooms = 0, tjMark = 7500, trieuArmorMark = 35000;
  let tjFx = [], tjPuff = 0, tjPedal = 0, tjLastPress = 0;
  const tjGraceNow = () => state === 'running' && elapsedRun < tjGraceUntil;
  const tjRange = () => ((upgrades.trongjet || 1) >= 3 ? 420 : 300);
  function grantArmor(text) {
    if (tpCopy || spareHits >= runMaxSpare) return false;
    spareHits++; updateShield(false); phatPopup(text, '#8ff0a4');
    return true;
  }
  function tjResetRun() { tjOn = false; tjPsi = 50; tjReadyAt = 0; tjGraceUntil = 0; tjSpeedMul = 1; tjBooms = 0; tjMark = 7500; trieuArmorMark = 35000; tjFx = []; tjPuff = 0; tjPedal = 0; }
  function tjStart(dur) {
    tjOn = true; tjPsi = 50; skillTriggered = true; skillActiveUntil = elapsedRun + dur;
    if (!tpCopy) { runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount); }
    messiGround();
    burst(player.x + player.width / 2, groundY - 6, 16, false, '#35a7ff');
    playTone(240, 0.18, 'square', 0.05);
  }
  function tjExit(boom) {
    const cd = skillInterval('trongjet');
    tjOn = false; skillTriggered = false; skillActiveUntil = elapsedRun;
    tjReadyAt = elapsedRun + cd;
    tjGraceUntil = elapsedRun + (boom ? 0.7 : 0.6);
    if (!boom) return;
    const range = tjRange(), cx = player.x + player.width / 2, cy = player.y + player.height * 0.7;
    const edge = player.x + player.width + range;
    obstacles.forEach(o => { if (o !== groundPlatform && o.x < edge && o.x + o.w > player.x - 20) quangKnockObstacle(o, true); });
    waterPits.forEach(pit => { if (pit.x < edge && pit.x + pit.w > player.x - 30) pit.filled = true; });
    if (bossMode) window.GameBridge?.boss?.onRiderStrike?.(12);
    tanFlash = Math.max(tanFlash, 0.45); screenShake = Math.max(screenShake, 0.3);
    tjFx.push({ type: 'ring', x: cx, y: cy, r: range, t: 0, life: 0.55 }, { type: 'ring', x: cx, y: cy, r: range * 0.7, t: -0.1, life: 0.55 });
    const bx = cx - player.width * 0.4, by = player.y + player.height - player.height * 0.2;
    tjFx.push({ type: 'boom', x: bx, y: by, t: 0, life: 0.45 });
    for (let i = 0; i < 18; i++) tjFx.push({ type: 'can', x: bx, y: by, rot: vfxRandom(0, 6.28), vr: vfxRandom(-14, 14), c: i % 2 ? '#ffd83d' : '#0d8a4f', vx: vfxRandom(-260, 420), vy: vfxRandom(-520, -120), t: 0, life: 1 });
    phatPopup('NỔ PÔ! BÙM!', '#ff5a16');
    playTone(70, 0.45, 'sawtooth', 0.09);
    if (++tjBooms % 3 === 0) grantArmor('+1 GIÁP PÔ ĐỘ!');
  }
  function tjPress() {
    if (state !== 'running' || selectedCharacter !== 'trongjet') return;
    if (performance.now() - tjLastPress < 60) return;
    tjLastPress = performance.now();
    if (!tjOn) { if (elapsedRun >= tjReadyAt) tjStart(skillDuration('trongjet')); return; }
    if (tpCopy) return;
    tjPsi += 26; tjPedal += 0.8;
    playTone(vfxRandom(130, 190), 0.07, 'square', 0.06);
    if (tjPsi > 100) tjExit(true);
  }
  function tjUpdate(dt) {
    tjFx.forEach(f => { f.t += dt; if (f.type !== 'ring' && f.type !== 'boom') { f.x += f.vx * dt; f.y += f.vy * dt; if (f.type === 'can') { f.vy += 1100 * dt; f.rot += f.vr * dt; } } });
    tjFx = tjFx.filter(f => f.t < f.life);
    if (selectedCharacter !== 'trongjet') return;
    if (!tpCopy && score >= tjMark) { grantArmor('+1 GIÁP ĐƯỜNG DÀI!'); while (tjMark <= score) tjMark += 7500; }
    if (!tjOn) return;
    skillTriggered = true;
    tjPedal += dt * 9;
    if (!tpCopy) {
      tjPsi = Math.max(0, tjPsi - dt * ((upgrades.trongjet || 1) >= 2 ? 21 : 28));
      if (elapsedRun >= skillActiveUntil) { tjExit(false); return; }
    }
    tjPuff -= dt;
    if (tjPuff <= 0) {
      const hot = tpCopy || tjPsi >= 70, x = player.x - 8, y = groundY - 16;
      tjPuff = hot ? 0.16 : 0.07;
      tjFx.push(hot ? { type: 'wave', x, y, vx: -150, vy: 0, t: 0, life: 0.4 }
        : { type: 'dot', x, y, vx: vfxRandom(-200, -80), vy: vfxRandom(-50, 20), t: 0, life: 0.35, c: Math.random() < 0.4 ? '#ffb020' : '#e8eef5' });
    }
  }
  function drawJetBike() {
    const h = player.height, w = player.width, by = player.y + h, cx = player.x + w / 2;
    const hot = tjOn && (tpCopy || tjPsi >= 70), R = h * 0.23, rx = cx - w * 0.92, fx = cx + w * 1.02, ay = by - R;
    const TAU = Math.PI * 2;
    const path = (pts, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
    const disc = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const oval = (x, y, a, b, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fill(); };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    const seat = [cx - w * 0.32, by - R * 2.45];
    const bb = [cx - w * 0.04, ay + 1];
    const headTop = [cx + w * 0.52, by - R * 2.55];
    const headLow = [cx + w * 0.60, by - R * 1.95];
    const hipX = seat[0] + 4, hipY = seat[1] - 2;
    const upperH = h * 0.58;

    // Bóng mềm trên mặt đường + neon gầm + dư ảnh nửa thân trên khi đạt 2x
    const air = clamp(1 - (groundY - by) / 160, 0.25, 1);
    [rx, fx].forEach(x => { oval(x, groundY + 2, R * 1.2, 4.5, `rgba(0,0,0,${0.12 * air})`); oval(x, groundY + 2, R * 0.7, 2.5, `rgba(0,0,0,${0.2 * air})`); });
    if (hot) {
      const g = ctx.createLinearGradient(0, ay, 0, by + 6);
      g.addColorStop(0, 'rgba(57,255,210,0)'); g.addColorStop(0.7, 'rgba(57,255,210,.45)'); g.addColorStop(1, 'rgba(255,216,61,.65)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(rx, ay); ctx.lineTo(fx, ay); ctx.lineTo(fx + R, by + 5); ctx.lineTo(rx - R, by + 5); ctx.closePath(); ctx.fill();
      if (sprite.complete && sprite.naturalWidth) {
        for (let i = 3; i > 0; i--) {
          ctx.save();
          ctx.globalAlpha = 0.28 - i * 0.07;
          ctx.translate(hipX - i * 22, hipY);
          ctx.rotate(0.14);
          ctx.drawImage(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight * 0.58, -w * 0.48, -upperH, w * 0.96, upperH);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      ctx.translate(vfxRandom(-1.5, 1.5), vfxRandom(-1.2, 1.2));
    }

    // Hai bánh xe mâm sáng + 8 nan đan chéo
    const spin = worldDistance / R, rim = hot ? '#38e8ff' : '#35a7ff';
    [rx, fx].forEach(x => {
      ctx.strokeStyle = '#0c0e13'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(x, ay, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, ay, R - 3.5, 0, TAU);
      if (hot) gStroke(rim, 8); else ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = spin + i * TAU / 8, o = i % 2 ? 0.9 : -0.9;
        path([[x + Math.cos(a) * 3.5, ay + Math.sin(a) * 3.5], [x + Math.cos(a + o) * (R - 4), ay + Math.sin(a + o) * (R - 4)]], '#d5dde8', 0.9);
      }
      disc(x, ay, 3.5, '#8d99a8'); disc(x, ay, 1.4, '#fff');
    });

    const pdl = (k) => [bb[0] + Math.cos(tjPedal + k) * R * 0.62, bb[1] + Math.sin(tjPedal + k) * R * 0.62];
    const pedal = (p) => { path([bb, p], '#aab4c2', 3); path([[p[0] - 5, p[1]], [p[0] + 5, p[1]]], '#15171c', 4); };
    pedal(pdl(Math.PI));

    // Khung ống đôi + cổ phốt + ghi-đông + yên đua
    const tubes = [[[rx, ay], seat, bb, [rx, ay]], [seat, headTop, headLow, bb]];
    tubes.forEach(t => path(t, '#082a63', 6.5)); tubes.forEach(t => path(t, '#1668d8', 4.2)); tubes.forEach(t => path(t.map(p => [p[0], p[1] - 1.2]), '#cfeeff', 1.1));
    path([[seat[0] + 6, seat[1] + 6], [headLow[0] - 4, headLow[1] - 2]], '#1668d8', 2.5);
    path([headLow, [fx, ay]], '#0a3478', 5); path([headLow, [fx, ay]], '#eef7ff', 2.2);
    path([headTop, headLow], '#e6f4ff', 3.2);
    const bar = [headTop[0] + 6, headTop[1] - 14];
    path([headTop, bar], '#cfd8e3', 3); path([[bar[0] - 4, bar[1]], [bar[0] + 15, bar[1] - 1]], '#aab4c2', 2.6); path([[bar[0] + 9, bar[1] - 1], [bar[0] + 16, bar[1] - 1]], '#111318', 5);
    ctx.fillStyle = '#121318'; ctx.strokeStyle = '#ffd83d'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(seat[0] - 12, seat[1] - 6); ctx.lineTo(seat[0] + 12, seat[1] - 3); ctx.lineTo(seat[0] - 5, seat[1]); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Đĩa xích răng cưa + xích + pê-đan chính
    const cr = R * 0.42;
    path([[rx, ay - 3], [bb[0], bb[1] - cr]], '#3b404a', 1.4); path([[rx, ay + 3], [bb[0], bb[1] + cr]], '#3b404a', 1.4);
    ctx.fillStyle = '#c3ccd8'; ctx.beginPath();
    for (let i = 0; i < 28; i++) { const a = tjPedal + i * TAU / 28, r = i % 2 ? cr : cr + 2.2; ctx.lineTo(bb[0] + Math.cos(a) * r, bb[1] + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); disc(bb[0], bb[1], cr * 0.6, '#2b303a'); disc(bb[0], bb[1], 2, '#ffd83d');
    const foot = pdl(0);
    pedal(foot);

    // Pô lon bia Larue ở bánh sau + lửa phản lực khi đạt 2x
    const lx = rx - R * 0.55 + (hot ? vfxRandom(-2, 2) : 0), ly = ay - R * 0.45 + (hot ? vfxRandom(-2, 2) : 0), LW = R * 1.5, LH = R * 0.78, x0 = lx - LW / 2;
    if (hot) {
      const len = R * vfxRandom(2.2, 3.4);
      [['#ff5a16', 1, 0.55], ['#fff3a0', 0.6, 0.27]].forEach(([c, lk, wk]) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, ly - LH * wk); ctx.quadraticCurveTo(x0 - len * lk * 0.5, ly - LH * wk * 1.3, x0 - len * lk, ly + vfxRandom(-3, 3)); ctx.quadraticCurveTo(x0 - len * lk * 0.5, ly + LH * wk * 1.3, x0, ly + LH * wk); ctx.fill();
      });
    }
    const body = ctx.createLinearGradient(0, ly - LH / 2, 0, ly + LH / 2);
    body.addColorStop(0, '#064a2a'); body.addColorStop(0.3, hot ? '#ff9a4a' : '#35c97d'); body.addColorStop(0.55, hot ? '#ff5a16' : '#0d8a4f'); body.addColorStop(1, '#04331d');
    ctx.fillStyle = body; ctx.beginPath(); ctx.rect(x0, ly - LH / 2, LW, LH);
    if (hot) gFill('#ff5a16', 14); else ctx.fill();
    ctx.fillStyle = '#ffd83d'; ctx.fillRect(x0 + LW * 0.3, ly - LH / 2, LW * 0.36, LH);
    ctx.fillStyle = '#0b5c35'; ctx.font = `900 ${Math.max(5, LH * 0.42)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LARUE', x0 + LW * 0.48, ly);
    [x0, x0 + LW].forEach(x => { oval(x, ly, 2.6, LH / 2, '#c9d2dc'); oval(x, ly, 1.2, LH * 0.3, '#69727e'); });
    [0.2, 0.78].forEach(k => path([[x0 + LW * k, ly - LH / 2 - 1], [x0 + LW * k, ly + LH / 2 + 1]], '#111318', 2.4));
    path([[x0 + LW * 0.78, ly], [rx, ay]], '#111318', 2);

    // Chân đạp pê-đan (từ hông -> đầu gối -> bàn đạp)
    const kneeX = (hipX + foot[0]) * 0.5 + 10, kneeY = (hipY + foot[1]) * 0.5 - 4;
    ctx.strokeStyle = '#181c24'; ctx.lineWidth = w * 0.24;
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.lineTo(foot[0], foot[1]); ctx.stroke();
    ctx.fillStyle = '#0e1015'; ctx.beginPath(); ctx.ellipse(foot[0] + 2, foot[1], w * 0.22, w * 0.1, 0, 0, TAU); ctx.fill();

    // Cắt 58% phần thân trên của Trọng Jet Jet đặt lên yên xe
    if (sprite.complete && sprite.naturalWidth) {
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(0.14);
      ctx.drawImage(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight * 0.58, -w * 0.48, -upperH, w * 0.96, upperH);
      ctx.restore();
    }

    if (hot) {
      [['#ffffff', 7, 3], ['#ffd83d', 14, 2]].forEach(([c, d, lw]) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.globalAlpha = vfxRandom(0.55, 0.95); ctx.beginPath(); ctx.arc(fx, ay - R * 0.5, R + d, -1.15, 0.85); ctx.stroke(); });
    }
    ctx.restore();
  }
  function drawJetFx() {
    const TAU = Math.PI * 2;
    tjFx.forEach(f => {
      if (f.t < 0) return;
      const k = f.t / f.life;
      ctx.save(); ctx.globalAlpha = clamp(1 - k, 0, 1);
      if (f.type === 'ring') { ctx.strokeStyle = '#ffd83d'; ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, TAU); gStroke('#ff5a16', 12); }
      else if (f.type === 'boom') {
        const r = 12 + 46 * Math.sqrt(k);
        [['#ff5a16', 1], ['#ffd83d', 0.68], ['#fffbe6', 0.36]].forEach(([c, m]) => {
          ctx.fillStyle = c; ctx.beginPath();
          for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = r * m * (i % 2 ? 0.72 : 1) * vfxRandom(0.9, 1.1); ctx.lineTo(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q); }
          ctx.closePath(); ctx.fill();
        });
      } else if (f.type === 'wave') {
        [['#ffd83d', 1], ['#ff5a16', 1.45]].forEach(([c, m]) => { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, (10 + k * 32) * m, Math.PI * 0.65, Math.PI * 1.35); ctx.stroke(); });
        ctx.translate(f.x - 30, f.y - 24 - k * 18); ctx.rotate(-0.18);
        ctx.font = 'italic 900 15px sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.strokeText('PÀNH!', 0, 0);
        ctx.fillStyle = '#ffe95c'; gFillText('#ff5a16', 8, 'PÀNH!', 0, 0);
      } else if (f.type === 'can') {
        ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.fillStyle = f.c;
        ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(5, -4); ctx.lineTo(2, 4); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fill();
      } else { ctx.fillStyle = f.c; ctx.fillRect(f.x, f.y, 4, 4); }
      ctx.restore();
    });
  }

  function riderSummonHorse() {
    // Gọi Chiến Mã: một tia sét giáng xuống vị trí Trọng, phá vật cản sát bên rồi hồi lại Trạng thái 1
    riderMounted = true;
    riderProgress = 0;
    lightningFlash = 0.4;
    lightningStrikes.push({ x: player.x + player.width * 0.5, y: player.y + player.height * 0.5, life: 0.62, maxLife: 0.62 });
    obstacles.forEach(o => {
      if (o === groundPlatform || o.destroyedByLightning) return;
      if (o.x + o.w > player.x - 30 && o.x < player.x + 140) riderLightningStrike(o);
    });
    burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 28, false, '#ffe66b');
    screenShake = Math.max(screenShake, 0.16);
    const horseArmor = Math.random() < 0.5 && grantArmor('+1 GIÁP CHIẾN MÃ!');
    showToast('CHIẾN MÃ QUAY LẠI! Sấm sét giáng xuống, Trọng cưỡi ngựa trở lại.' + (horseArmor ? ' +1 GIÁP CHIẾN MÃ!' : ''));
    playTone(120, 0.3, 'sawtooth', 0.06);
  }
  function riderKnockObstacle(o) {
    if (!o || o.knockedByRider || o === groundPlatform) return;
    o.knockedByRider = true;
    knockedObstacles.push({ ...o, vx: vfxRandom(260, 480), vy: vfxRandom(-700, -460), spin: vfxRandom(-11, 11), angle: 0, life: 1.4, knocked: true });
    burst(o.x + o.w / 2, o.y + o.h / 2, 16, false, '#ffd34d');
    screenShake = Math.max(screenShake, 0.12);
    playTone(200, 0.16, 'sawtooth', 0.045);
  }
  // Bỏ ngựa chạy lấy người: nhảy vọt lên, 1 giây bất tử, trừ 20% tiến độ thanh kỹ năng
  function riderBailOut() {
    riderMounted = false;
    riderProgress = Math.max(0, riderProgress - 0.20);
    skillActiveUntil = 0;
    skillTriggered = false;
    riderAutoBoltTimer = 0;
    riderInvulnUntil = elapsedRun + RIDER_INVULN_TIME;
    player.velocityY = -player.jumpPower * RIDER_RESCUE_JUMP;
    player.onGround = false;
    groundPlatform = null;
    player.floaty = false;
    burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 22, false, '#ffd34d');
    screenShake = Math.max(screenShake, 0.14);
    showToast('BỎ NGỰA CHẠY LẤY NGƯỜI! Không mất giáp, bị trừ 20% tiến độ thanh kỹ năng.');
    playTone(300, 0.18, 'triangle', 0.045);
  }
  function updateRider(dt) {
    if (riderVfx.length) {
      riderVfx.forEach(f => { f.life -= dt; });
      riderVfx = riderVfx.filter(f => f.life > 0);
    }
    if (!isRider()) return;
    const landed = player.onGround && !riderPrevGround;
    riderPrevGround = player.onGround;
    if (riderSkillActiveNow()) {
      if (landed && riderMounted) riderShockwave();
      if (riderMounted) {
        riderAutoBoltTimer -= dt;
        if (riderAutoBoltTimer <= 0) {
          riderAutoBoltTimer = 0.45;
          riderAutoStrike();
        }
      }
      return;
    }
    if (riderMounted) {
      riderProgress = Math.min(1, riderProgress + dt / Math.max(1, skillInterval()));
      if (riderProgress >= 1) riderCastLightning();
    } else {
      riderProgress = Math.min(1, riderProgress + dt / riderCallTime());
      if (riderProgress >= 1) riderSummonHorse();
    }
  }
  const squadSprite = new Image();
  squadSprite.onerror = () => console.error('Không tải được ảnh Duy hộ tống: assets/nhan-vat.png');
  squadSprite.src = 'assets/nhan-vat.png';
  const duyQuanDoiSprite = new Image();   // ảnh Duy Quân đội cho sự kiện Hành Quân (Erica Field)
  duyQuanDoiSprite.onerror = () => console.error('Không tải được ảnh Duy Quân đội: assets/duy-quan-doi.png');
  duyQuanDoiSprite.src = 'assets/duy-quan-doi.png';
  // [SPRITE] Sò Nui vật cản (Night City) và Sò Nui 7 Màu (item)
  const soNuiSprite = new Image();
  soNuiSprite.onerror = () => console.error('Không tải được ảnh: assets/so-nui.png');
  soNuiSprite.src = 'assets/so-nui.png';
  const soNuiRainbowSprite = new Image();
  soNuiRainbowSprite.onerror = () => console.error('Không tải được ảnh: assets/so-nui-7mau.png');
  soNuiRainbowSprite.src = 'assets/so-nui-7mau.png';
  let cityBuildings = [];


  const player = {
    x: 72,
    y: 0,
    width: 54,
    height: 86,
    velocityY: 0,
    gravity: 1900,
    jumpPower: 690,
    onGround: true,
    runPhase: 0,
    airJumpsLeft: 0, // V20: số lượt nhảy kép còn lại trên không (Tiến, V24.1: cả Skin)
    floaty: false    // V20 Lv3: đang lướt nhẹ sau khi nhảy kép (rơi chậm hơn 15%) — V24.1: áp dụng cả Skin
  };
  const TIEN_AIR_JUMPS = 1;          // Skin Tiến Trọng Duy: nhảy kép (1 dưới đất + 1 trên không)
  const TIEN_BASE_AIR_JUMPS = 2;     // V26.9: Tiến bản gốc: 1 dưới đất + 2 trên không (tối đa 3 lần nhảy)
  // Số lượt nhảy trên không: Tiến có Nhảy kép ở cả bản gốc lẫn Skin Tiến Trọng Duy (V24.1).
  const airJumpsMax = () => (selectedCharacter === 'tien' && !tpCopy ? (tienSkinOn('tien') ? TIEN_AIR_JUMPS : TIEN_BASE_AIR_JUMPS) : 0); // V24.1: cả bản gốc lẫn Skin Tiến Trọng Duy đều có Nhảy kép
  const trongSprite = new Image(); // V20: Trọng "Sét" trong đội hình Anh em "Sét"
  trongSprite.onerror = () => console.error('Không tải được ảnh Trọng "Sét": assets/trong-set.png');
  trongSprite.src = 'assets/trong-set.png';

  // Bộ sinh số ngẫu nhiên cho bản đồ: mặc định = Math.random; Solo 1v1 tạm thay bằng Mulberry32(seed).
  window.gameRand = Math.random;
  const random = (min, max) => min + window.gameRand() * (max - min);

  // ===== [GĐ1] BỐC THĂM LỘ TRÌNH (đúng 1 lần gameRand / mốc → Solo 1v1 không lệch seed) =====
  const ALL_MAPS = ['city', 'beach', 'night', 'sunset', 'village', 'school', 'darkforest', 'erica'];   // [ERICA]
  //   // [DARKFOREST]   // [SCHOOL] thêm school
  const ROUTE_WEIGHTS = {
    0: { city: 30, beach: 30, village: 25, night: 7.5, sunset: 7.5, school: 25, darkforest: 28, erica: 28 },   // [ERICA]
    //   // [SCHOOL] 3.000m
    1: { night: 30, sunset: 30, village: 20, city: 10, beach: 10, school: 20, darkforest: 28, erica: 28 }      // [SCHOOL] 6.000m
  };                                                                     // 10.000m trở đi: đều nhau (6 map)
  // Bốc thăm không hoàn lại theo chu kỳ 8 map: bag chứa đủ ALL_MAPS, rút tới khi rỗng thì nạp lại.
  // Mỗi mốc gọi window.gameRand() đúng 1 lần (kể cả khi bag chỉ còn 1 map) → Solo 1v1 không lệch seed.
  function drawRouteStage(stage, prev, bag) {
    if (!bag.length) bag.push(...ALL_MAPS);               // bag rỗng → nạp lại đủ 8 map
    const w = ROUTE_WEIGHTS[stage] || null;
    // Đầu chu kỳ mới: tránh trùng map liền trước (nếu bag còn lựa chọn khác)
    let pool = bag.length === ALL_MAPS.length ? bag.filter(k => k !== prev) : bag.slice();
    if (!pool.length) pool = bag.slice();
    const weightOf = k => (w ? (w[k] || 0) : 1) || 0.0001;
    const total = pool.reduce((sum, k) => sum + weightOf(k), 0);
    let r = window.gameRand() * total;
    let pick = pool[pool.length - 1];
    for (const k of pool) { r -= weightOf(k); if (r < 0) { pick = k; break; } }
    bag.splice(bag.indexOf(pick), 1);
    return pick;
  }
  // Số ngẫu nhiên cho hiệu ứng thị giác (mây, hạt, rung màn hình...) — KHÔNG dùng gameRand để không lệch seed.
  const vfxRandom = (min, max) => min + Math.random() * (max - min);

  // =====================================================================
  // FAKE GLOW — thay ctx.shadowBlur / ctx.filter (rất nặng trên GPU di động)
  // Vầng sáng = 1 lớp nét rộng + alpha thấp vẽ DƯỚI nét lõi gốc. Mọi helper tự save/restore nên
  // không rò lineWidth / globalAlpha / strokeStyle / compositeOperation sang đối tượng khác.
  // Chỉ dùng Math.random/vfxRandom ở nơi cũ — không đụng window.gameRand.
  // =====================================================================
  function fgHalo(color, size, strokeFn, k = 1) {
    if (!color || !(size > 0)) return;           // màu rỗng / size 0 → không glow
    if (gfxQuality === 'low') return;            // [GFX] low: không vầng sáng
    const sz = gfxQuality === 'medium' ? size * 0.5 : size;   // [GFX] medium: nửa size
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    const a = ctx.globalAlpha, w = ctx.lineWidth;
    ctx.globalAlpha = a * 0.22; ctx.lineWidth = w + sz * 0.75 * k; strokeFn();   // [PERF] 1 lớp halo duy nhất
    ctx.restore();
  }
  function gStroke(c, s) { fgHalo(c, s, () => ctx.stroke()); ctx.stroke(); }                 // path hiện tại: 2 lớp vầng + nét lõi
  function gFill(c, s) { fgHalo(c, s, () => ctx.stroke()); ctx.fill(); }                     // hình đặc: vầng quanh viền + fill
  function gFillStroke(c, s) { fgHalo(c, s, () => ctx.stroke()); ctx.fill(); ctx.stroke(); }
  function gFillText(c, s, t, x, y) { fgHalo(c, s, () => ctx.strokeText(t, x, y), 0.7); ctx.fillText(t, x, y); }
  function gStrokeText(c, s, t, x, y) { fgHalo(c, s, () => ctx.strokeText(t, x, y), 0.7); ctx.strokeText(t, x, y); }
  function gFillRect(c, s, x, y, w, h) { fgHalo(c, s, () => ctx.strokeRect(x, y, w, h)); ctx.fillRect(x, y, w, h); }
  function gStrokeRect(c, s, x, y, w, h) { fgHalo(c, s, () => ctx.strokeRect(x, y, w, h)); ctx.strokeRect(x, y, w, h); }

  // Mu Rát (bóng ma): thay ctx.filter bằng bản phủ cyan dựng sẵn 1 lần + vẽ 'lighter'
  let muRatTintCanvas = null, muRatTintSrc = null;
  function drawMuRatTint(img, x, y, w, h) {
    if (!(img && img.complete && img.naturalWidth > 0)) return;
    if (muRatTintSrc !== img) {   // chỉ tạo 1 lần (không tốn mỗi khung hình)
      const sc = Math.min(1, 512 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * sc)); c.height = Math.max(1, Math.round(img.naturalHeight * sc));
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgb(70, 225, 255)';
      g.fillRect(0, 0, c.width, c.height);
      muRatTintCanvas = c; muRatTintSrc = img;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const a = ctx.globalAlpha, cx = x + w / 2, cy = y + h / 2;
    [[1.16, 0.30], [1.07, 0.50]].forEach(([sc, k]) => {   // vầng sáng: 2 bản phóng to, alpha thấp
      ctx.globalAlpha = Math.min(1, a * k);
      ctx.drawImage(muRatTintCanvas, cx - w * sc / 2, cy - h * sc / 2, w * sc, h * sc);
    });
    ctx.globalAlpha = Math.min(1, a * 0.85);               // lớp phủ màu sáng lên đúng hình nhân vật
    ctx.drawImage(muRatTintCanvas, x, y, w, h);
    ctx.restore();
  }
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // ===== [GFX] Cài đặt đồ họa 3 mức =====
  const GFX_KEY = 'duyMapChayDiGfx';
  const GFX_LEVELS = ['low', 'medium', 'high'];
  let gfxQuality = 'high';
  try { const g = localStorage.getItem(GFX_KEY); if (GFX_LEVELS.includes(g)) gfxQuality = g; } catch (_) { /* storage may be disabled */ }
  const gfxDprCap = () => (gfxQuality === 'low' ? 1 : gfxQuality === 'medium' ? 1.25 : 1.5);
  function setGfxQuality(level) {
    if (!GFX_LEVELS.includes(level)) return;
    gfxQuality = level;
    try { localStorage.setItem(GFX_KEY, level); } catch (_) { /* storage may be disabled */ }
    bgGradCache.clear();
    fitCanvas();
    render();
  }

  // [PERF] Cache gradient nền: chỉ dựng lại khi fitCanvas() đổi kích thước (khóa theo từng map/biến thể).
  const bgGradCache = new Map();
  let pauseUiSig = '';   // [PERF] chỉ đồng bộ UI tạm dừng khi trạng thái trận đổi
  function bgGrad(key, build) {
    let g = bgGradCache.get(key);
    if (!g) { g = build(); bgGradCache.set(key, g); }
    return g;
  }
  function bgLinear(key, x0, y0, x1, y1, stops) {
    return bgGrad(key, () => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; });
  }
  function bgRadial(key, x0, y0, r0, x1, y1, r1, stops) {
    return bgGrad(key, () => { const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; });
  }

  function fitCanvas() {
    // clientWidth/Height không bị ảnh hưởng bởi hiệu ứng scale khi chuyển màn hình
    const box = { width: stage.clientWidth, height: stage.clientHeight };
    if (box.width < 2 || box.height < 2) return; // màn hình chơi đang ẩn
    const aspect = clamp(box.width / box.height, MIN_ASPECT, MAX_ASPECT);
    let cssW = box.width;
    let cssH = cssW / aspect;
    if (cssH > box.height) { cssH = box.height; cssW = cssH * aspect; }
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    height = clamp(LOGICAL_TARGET_W / aspect, LOGICAL_MIN_H, LOGICAL_MAX_H);
    width = Math.round(height * aspect);
    dpr = Math.min(window.devicePixelRatio || 1, gfxDprCap());   // [GFX] low 1 / medium 1.25 / high 1.5
    bgGradCache.clear();                                  // [PERF] kích thước đổi → dựng lại gradient nền
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const k = (cssW * dpr) / width;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    groundY = height - Math.max(32, height * 0.14);

    player.height = clamp(height * 0.31, 68, 100);
    const ratio = sprite.naturalWidth && sprite.naturalHeight
      ? sprite.naturalWidth / sprite.naturalHeight
      : 0.63;
    player.width = player.height * ratio;
    player.x = clamp(width * 0.105, 28, 95);
    if (player.onGround || state !== 'running') player.y = groundY - player.height;
    makeClouds();
  }

  function makeClouds() {
    clouds = [];
    const count = Math.max(4, Math.ceil(width / 145));
    for (let i = 0; i < count; i++) {
      clouds.push({ x: (i / count) * width + vfxRandom(-30, 30), y: vfxRandom(24, height * 0.37), scale: vfxRandom(0.65, 1.25), speed: vfxRandom(7, 18) });
    }
  }

  function formatScore(value) { return String(Math.floor(value)).padStart(5, '0'); }

  let hudCache = { score: '', coins: '' };
  function updateHud() {
    const sc = formatScore(score);
    if (sc !== hudCache.score) { hudCache.score = sc; scoreValue.textContent = sc; }
    const rc = `+${fmt(runCoins)}`;
    if (rc !== hudCache.coins) { hudCache.coins = rc; runCoinValue.textContent = rc; }
  }
  function updateShield(hit = false) {
    const duyShield = selectedCharacter === 'onghai' && onghaiDuyForm && state === 'running';
    const has = duyShield || upgrades[selectedCharacter] >= 4 || runItems.shield || spareHits > 0;
    shieldIcon.hidden = !has;
    shieldIcon.classList.toggle('is-used', has && (duyShield ? onghaiDuyArmor <= 0 : spareHits <= 0));
    if (hit) {
      shieldIcon.classList.remove('is-hit');
      void shieldIcon.offsetWidth;
      shieldIcon.classList.add('is-hit');
    }
  }
  // Duy Quân đội: đồng đội hộ vệ đỡ đòn trước Giáp Lv4.
  function consumeSquadGuard() {
    if (selectedCharacter !== 'duyquandoi' || squadGuards <= 0) return false;
    squadGuards = Math.max(0, squadGuards - 1);
    burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 18, false, '#9be4ff');
    showToast(`ĐỒNG ĐỘI HỘ VỆ! Đã đỡ đòn thay, còn ${squadGuards}/2 đồng đội.`);
    playTone(310, 0.16, 'triangle', 0.045);
    return true;
  }
  function showGameOver() {
    if (bossMode && window.GameBridge.boss.hasResult()) { window.GameBridge.boss.showResult(); return; }
    overStats.hidden = false;
    overBest.hidden = false;
    bossResultEl.hidden = true;
    retryText.textContent = 'CHƠI LẠI';
    backLobbyButton.textContent = 'VỀ SẢNH / NÂNG CẤP';
    overPanel.classList.toggle('is-record', achievedRecord);
    overKicker.textContent = achievedRecord ? 'KỶ LỤC MỚI' : 'KẾT THÚC LƯỢT CHẠY';
    overTitle.textContent = achievedRecord ? 'Kỷ lục mới!' : 'Ôi, vấp mất rồi!';
    overScore.textContent = formatScore(score);
    overCoin.textContent = `+${fmt(runCoins)}`;
    overBest.textContent = `KỶ LỤC: ${formatScore(best)}`;
    gameOver.hidden = false;
  }

  function tryFullscreen() {
    // Chỉ thử trên thiết bị cảm ứng; bọc an toàn để iOS Safari (không hỗ trợ) không báo lỗi.
    try {
      if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
      const el = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) return;
      const result = req.call(el);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) { /* không hỗ trợ fullscreen */ }
  }

  function startGame(mode = 'score') {
    tpEnd();   // V26.7: đảm bảo trả selectedCharacter về Triều nếu ván trước bị cắt ngang khi đang copy chiêu
    tryFullscreen();
    unlockAudioFromGesture();
    closeModal();
    clearTimeout(overTimer);
    gameOver.hidden = true;
    showScreen('game');
    fitCanvas();
    bossMode = mode === 'boss';
    gameScreen.classList.toggle('boss-mode', bossMode);
    state = 'running';
    score = 0;
    runCoins = 0;
    consumeEquippedItems(bossMode);
    runSkillCount = 0;
    runBusHits = 0;
    sliceFX = [];
    slashFX = [];
    toduyFinaleSlash = false;
    knockedObstacles = [];
    tanBaseReset();   // [TÂN GEAR]
    tkReset();
    trieuMilestones = new Set();
    trieuCycleBuff = false;
    hardNotified = 0;
    onghaiDuyForm = false; onghaiDuyArmor = 0; onghaiDuyCalls = 0; onghaiDuyCdLeft = 0; onghaiDuyGraceUntil = 0;
    lastCoinScore = 0;
    bonusMilestone = 0;
    spareHits = (upgrades[selectedCharacter] >= 4 ? 1 : 0) + (runItems.shield ? 1 : 0);
    runMaxSpare = spareHits; // giáp tối đa đầu trận
    rbReset();
    window.PetSystem?.onRunStart?.();   // [PET] nạp Pet đang trang bị (+1 Giáp Nón Bảo Hiểm, cooldown/duration...)
    phatRage = 0;
    phatNextMark = 250;
    quangPassiveBoost = false;
    quangBikePhase = 0;
    quangStartedAt = 0;
    quangWasActive = false;
    quangGraceUntil = 0;
    quangSpeedApplied = false; quangSpeedMult = 1.45;
    bbPin = bbMaxPin(); bbDriving = false; bbOverloadUntil = 0; bbSpeedApplied = false; bbSafeUntil = 0; bbChargeDelayUntil = 0; bbLowWarned = false;   // [BÙI BẰNG]
    waterGraceUntil = 0;   // V26.7
    messiDriving = false; messiDriveUntil = 0; messiDriveLen = 5; messiChainUsed = false; messiSafeUntil = 0; messiSafeLen = 0.5; messiBossNextAt = 25; messiRam = null;   // [MESSI]
    dtPunchCount = 0; dtWasWheelie = false; dtGraceUntil = 0;
    dtPunchReadyAt = 0; dtSpeedApplied = false; dtWords = []; dtWord = ''; dtLastWord = -1; dtLastPunchLine = -1; dtWordTimer = 0; dtPunchFx = [];
    phatEffect = null;
    phatFx = [];
    nguyenResetRun();   // [NGUYỆN]
    stReset();   // [SUPER TIẾN]
    plReset();
    achievedRecord = false;
    speed = bossMode ? window.GameBridge.boss.cfg.scroll : Math.min(width * 0.63, 380);
    routeStyle = Math.floor(window.gameRand() * 4);
    overheadChance = [0.18, 0.24, 0.30, 0.34][routeStyle];
    // [GĐ1] bốc thăm toàn bộ lộ trình (3 mốc đầu + các mốc lặp sau 10.000m)
    {
      mapRoute = [];
      let prev = 'desert';
      const bag = [...ALL_MAPS];   // túi 8 map: rút không hoàn lại theo từng chu kỳ
      for (let s = 0; s < MAP_MARKS.length + ROUTE_EXTRA_STAGES; s++) {
        prev = drawRouteStage(s, prev, bag);
        mapRoute.push(prev);
      }
      routeStage = 0;
      beachSunset = false;
    }
    // [DESERT-V2] đúng 2 lần window.gameRand() cố định (kể cả bossMode / racingMode) → không bao giờ lệch seed Solo 1v1
    {
      const dRoll = window.gameRand();     // < 0.5: Sa Mạc cũ · >= 0.5: Sa Mạc nâng cấp
      const eggRoll = window.gameRand();   // < 0.70: không có · < 0.97: ❄️ (27%) · còn lại: Tuyết (3%)
      desertVariant = dRoll < 0.5 ? 0 : 1;
      desertEgg = eggRoll < 0.70 ? '' : eggRoll < 0.97 ? '❄️' : 'Tuyết';
      desertSnow = [];
      if (desertVariant === 1 && desertEgg === 'Tuyết') {   // hạt tuyết chỉ dùng vfxRandom (không đụng seed)
        for (let i = 0; i < 22; i++) desertSnow.push({
          x: vfxRandom(0, width), y: vfxRandom(0, groundY), vy: vfxRandom(18, 38), vx: vfxRandom(5, 14),
          size: vfxRandom(1.4, 3), phase: vfxRandom(0, Math.PI * 2)
        });
      }
      desertSnowT = 0;
    }
    spawnTimer = random(0.8, 1.25);
    obstacles = [];
    particles = [];
    screenShake = 0;
    player.velocityY = 0;
    player.onGround = true;
    player.y = groundY - player.height;
    groundPlatform = null;
    worldTime = 0;
    worldDistance = 0;
    elapsedRun = 0;
    skillActiveUntil = 0;
    skillTriggered = false;
    squadGuards = 0;
    squadConverted = false;
    squadY = [player.y, player.y];
    riderMounted = true; riderProgress = 0; riderInvulnUntil = 0; riderPrevGround = true;
    riderVfx = []; riderAutoBoltTimer = 0;
    tanAwakened = false; tanWasNika = false; tanBroomLaunched = false; tanBigBroom = null; tanSquashed = []; tanFx = []; tanFlash = 0; tanGraceUntil = 0; tanWaves = []; tanFists = []; tanFistTimer = 0; tanBigJump = false; tanHakiTimer = 0;   // V25 Tân Nika
    tdResetRun();   // V26 Tô Duy Buddha
    resetRyomenRun();   // [RYOMEN]
    tjResetRun();
    tnResetRun();   // V28 Trọng Noble
    vietSlowUntil = 0; vietSlowLen = 10; vietWasActive = false; vietRewindUsed = false; vietGraceUntil = 0; vietRewindFx = null;   // [VIỆT]
    nextSkillAt = hasTimedSkill() ? skillInterval() : Infinity; // Tiến gốc: Nhảy kép không có chu kỳ
    tpRun = trieuPrimeOn(selectedCharacter); tpCopy = null; tpGraceUntil = 0; tpLastKey = null; tpSpeedApplied = false; tpDice = null; tpReadyAt = tpRun ? nextSkillAt : 0;   // V26.7 Triều Prime: lần đầu hồi 23s rồi chủ động
    player.airJumpsLeft = airJumpsMax();
    player.floaty = false;
    muRatCloneX = -9999;
    lightningStrikes = [];
    cityMode = false;
    cityNight = false; nightPad = 0;   // [GĐ1]
    rainbowUntil = 0; rainbowItems = [];   // [L4]
    schoolMode = false; schoolRings = []; recessPad = 0;   // [SCHOOL]
    darkForestMode = false; dfReset(); ericaMode = false;   // [DARKFOREST]
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];   // [GĐ3-B2]   // [GĐ2]
    beachMode = false;
    waterPits = [];
    brooms = [];
    broomTimer = 0;
    smokeRings = []; onghaiRolled = true; onghaiRepeat = false; onghaiGold = false; onghaiFlying = false; onghaiLanding = false; onghaiRingTimer = 0; onghaiPuffTimer = 0;
    cityElapsed = 0;
    platforms = [];
    lightningFlash = 0;
    lightningCooldown = 0;
    cityBuildings = [];
    updateShield(false);
    renderHudItems();
    window.GameBridge.boss.onRunStart();
    { const nikaRun = selectedCharacter === 'tan' && tanNikaOn('tan'); setMusicTrack(nikaRun ? 'nika' : 'default', nikaRun); }   // V25: nhạc độc quyền Tân Nika từ đầu trận
    if (!bossMode) {
      showToast(runItemsToast() || (trongNobleOn() ? 'TRỌNG NOBLE: cứ mỗi ' + fmt(tnMilestone()) + 'm sẽ có Bệ Cờ PTT (mỗi lần chạm +50m) — chạm vào để KHỞI NGHĨA!' : selectedCharacter === 'phat' ? 'PHÁT: vượt chướng ngại & chạy 250m để tích Nộ — đủ Nộ thì bấm nút ⚡ hoặc phím E / S!' : selectedCharacter === 'nguyen' ? 'NGUYỆN: vượt vật cản tích vạch Thước Đo — đủ mốc thì TỰ TAY bấm nút 📐 hoặc phím E / S để xả chiêu (không tự cứu nguy)!' : selectedCharacter === 'supertien' ? 'SUPER TIẾN: bấm nút 🦸 hoặc phím E / S để BAY LƯỢN (giữ chạm màn hình để bay lên). Siêu Nhân Laser tự kích hoạt theo chu kỳ!' : selectedCharacter === 'quang' ? 'QUANG: GOD RIDER là kỹ năng chủ động — bấm nút mô tô hoặc E / S khi sẵn sàng!' : selectedCharacter === 'messi' ? 'MESSI: chạm xe buýt thường để lên lái — miễn nhiễm va chạm, hất văng vật cản. Chạm thêm 1 xe buýt nữa để nối chuyến!' : selectedCharacter === 'buibang' ? 'BÙI BẰNG: bấm nút 🚗 hoặc phím E / S để lái VF 3 — miễn nhiễm va chạm, pin tụt dần, hết pin sẽ QUÁ TẢI!' : selectedCharacter === 'duongtao' ? 'DƯƠNG TÀO: bấm nút 👊 hoặc phím E / S để đấm văng 1 vật cản gần nhất. Bốc đầu nón 3/4 sẽ tự kích hoạt theo chu kỳ!' : selectedCharacter === 'trongriding' ? 'TRỌNG RIDING: đang cưỡi ngựa, Sét Gầm tự kích hoạt khi thanh đầy. Va chạm khi cưỡi thì bỏ ngựa chạy lấy người!' : (desertVariant === 1 ? 'Tập trung nhé - về càng sau càng khó!' : 'Tập trung nhé — City hoặc Bãi Biển mở ở 3.000 điểm. Mỗi nhân vật có tuyệt chiêu riêng.')));
    }
    updateHud();
  }

  function endGame() {
    if (state !== 'running') return;
    saveEconomy();   // [PERF] lưu Coin 1 lần khi kết thúc trận
    tpEnd();   // V26.7
    if (clanWarMode) { window.Clan?.onRunEnd?.(Math.floor(score)); return; }   // [CLAN] ván War: không tính kỷ lục / nhiệm vụ / BXH
    if (racingMode && window.Racing?.onFall(Math.floor(score))) return; // RACING: chết → quay về 0m, không Game Over
    if (bossMode) { window.GameBridge.boss.finish(false); return; } // hết tim: tính thưởng an ủi theo % máu Boss đã rút
    state = 'over';
    screenShake = 0.22;
    achievedRecord = Math.floor(score) > best;
    if (achievedRecord) {
      best = Math.floor(score);
      try { localStorage.setItem('duyMapChayDiBest', String(best)); } catch (_) { /* storage may be disabled */ }
      lbSubmitScore(best);
    }
    window.League?.onRunEnd(score);
    // V22: sự kiện cộng đồng (event.js) — không tính trận Solo 1v1. V24.1: tham số thứ 2 (tùy chọn) phục vụ Sự kiện 20/11
    window.LimitedEvent?.onRunEnd(score, { character: selectedCharacter, tienOriginal: selectedCharacter === 'tien' && !tienSkinOn('tien'), skillCount: runSkillCount });
    burst(player.x + player.width * 0.6, player.y + player.height * 0.75, 12);
    commitQuestsRun(score);
    commitChallengeRun(score);
    commitProfileRun(); // [PROFILE]
    achv.totalMeters += Math.floor(score);
    achv.totalBusHits += runBusHits;
    saveAchv();
    overAt = performance.now();
    updateHud();
    updateLobby();
    renderCharacterCards();
    playTone(110, 0.16, 'sawtooth', 0.04);
    overTimer = setTimeout(() => { if (state === 'over') showGameOver(); }, 550);
  }

  function jump(isRepeat = false) {
    if (state !== 'running') return;
    if (ryomenActiveNow()) return;   // V26.3: đang đứng trên nóc đền Phục Ma Ngự Trù Tử → khóa nhảy
    if (stFlyNow() || stPassiveNow()) return;   // [SUPER TIẾN] đang bay: độ cao do giữ chạm / phím điều khiển
    if (tdCloudNow()) {   // V26 Cân Đẩu Vân: Nhảy / chạm màn hình = đổi Tầng Mây Thấp ⇄ Cao
      if (!isRepeat) {
        tdLayer = tdLayer ? 0 : 1;
        tdFx.push({ type: 'ring', x: player.x + player.width * 0.5, y: player.y + player.height, life: 0.4, max: 0.4, rmax: 70 });
        burst(player.x + player.width * 0.5, player.y + player.height, 8, false, '#ffe27a');
        playTone(tdLayer ? 620 : 440, 0.09, 'triangle', 0.035);
      }
      return;
    }
    if (selectedCharacter === 'quang' && quangActiveNow()) return;
    if (selectedCharacter === 'buibang' && bbDriving) return;   // [BÙI BẰNG] đang lái xe không nhảy
    if (selectedCharacter === 'trongjet' && tjOn) return;
    if (selectedCharacter === 'messi' && messiDriving) return;   // [MESSI] đang lái xe buýt không nhảy (bám mặt đường)
    if (selectedCharacter === 'onghai' && onghaiActiveNow()) return;
    // Tân Nika: Nhảy Cao Su — bấm nhảy khi đang hóa thân (kể cả lúc đang nảy thấp) để bật vọt lên cực cao
    if (tanNikaActiveNow() && (player.onGround || groundY - player.y - player.height < 45)) {
      player.velocityY = -820;
      player.onGround = false;
      groundPlatform = null;
      player.floaty = false;
      tanBigJump = true;
      tanFx.push({ type: 'ring', x: player.x + player.width / 2, y: groundY - 6, life: 0.5, max: 0.5, rmax: 120 });
      burst(player.x + player.width * 0.5, groundY - 2, 10, false, '#ffffff');
      playTone(360, 0.14, 'triangle', 0.04);
      return;
    }
    if (player.onGround || groundPlatform) {
      const tanJumpBoost = (selectedCharacter === 'tan' && tanNikaOn('tan') && tanAwakened) ? TAN_NIKA_JUMP_BOOST : 1;   // V26.3
      const ericaSnowBoost = (ericaMode && ericaEgg === 'TUYẾT') ? 1.05 : 1;   // [ERICA] Easter Egg TUYẾT: +5% lực nhảy
      player.velocityY = -player.jumpPower * (isRider() && riderMounted ? RIDER_JUMP_BOOST : 1) * tanJumpBoost * ericaSnowBoost;
      player.onGround = false;
      groundPlatform = null;
      player.floaty = false;
      burst(player.x + player.width * 0.35, player.y + player.height, 5, true);
      playTone(470, 0.07, 'square', 0.025);
    } else if (!isRepeat && player.airJumpsLeft > 0 && airJumpsMax() > 0) {
      // NHẢY KÉP (Tiến, cả bản gốc lẫn Skin): thêm 1 lần nhảy trên không, kể cả khi vừa chạy hụt khỏi mép bệ đỡ.
      player.airJumpsLeft--;
      const lv = upgrades.tien || 1;
      player.velocityY = -player.jumpPower * (lv >= 2 ? 1.12 : 1); // Lv2: +12% lực bật nhảy kép
      player.floaty = lv >= 3;                                      // Lv3: rơi chậm hơn 15% sau khi nhảy kép
      burst(player.x + player.width * 0.5, player.y + player.height, 9, false, '#8fe3ff');
      playTone(700, 0.09, 'square', 0.03);
    }
  }

  // Nhạc nền phát trực tiếp bằng HTMLAudioElement (không qua Web Audio API).
  function ensureMusic() {
    if (!musicAudio) {
      musicAudio = new Audio(MUSIC_TRACKS[musicTrack] || MUSIC_TRACKS.default);
      musicAudio.loop = true;
      musicAudio.preload = 'auto';
      musicAudio.volume = MUSIC_VOLUME;
      // Thiếu file nhạc Nika → quay về nhạc nền thường để không mất tiếng.
      musicAudio.addEventListener('error', () => {
        if (musicTrack !== 'nika') return;
        musicTrack = 'default';
        musicAudio.src = MUSIC_TRACKS.default;
        if (musicOn) startBackgroundMusic();
      });
    }
    return musicAudio;
  }
  // Đổi bài nhạc nền (mặc định ↔ Tân Nika). restart = true: phát lại từ đầu bài.
  function setMusicTrack(name, restart = false) {
    if (!MUSIC_TRACKS[name]) name = 'default';
    if (musicTrack === name && (musicAudio || name === 'default') && !restart) return;
    if (!musicAudio && name === 'default') { musicTrack = name; return; }
    const wasPlaying = !!musicAudio && !musicAudio.paused;
    musicTrack = name;
    const a = ensureMusic();
    if (!a.src.endsWith(MUSIC_TRACKS[name])) a.src = MUSIC_TRACKS[name];
    a.loop = true;
    a.volume = MUSIC_VOLUME;
    try { a.currentTime = 0; } catch (_) { /* chưa tải metadata */ }
    if (musicOn && !document.hidden && (wasPlaying || name === 'nika')) startBackgroundMusic();
  }
  // Kỹ năng Nika kích hoạt → tua nhạc sang điệp khúc 2:50.
  function tanNikaSeekChorus() {
    if (musicTrack !== 'nika' || !musicAudio) return;
    const seek = () => { try { musicAudio.currentTime = TAN_NIKA_CHORUS_AT; } catch (_) { /* bỏ qua */ } };
    if (musicAudio.readyState >= 1) seek();
    else musicAudio.addEventListener('loadedmetadata', seek, { once: true });
  }

  // Web Audio API chỉ dùng cho hiệu ứng (SFX).
  function ensureAudio() {
    ensureMusic();
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audioContext = new AudioCtx();
      sfxGain = audioContext.createGain();
      sfxGain.gain.value = sfxOn ? 0.9 : 0;
      sfxGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  }

  function startBackgroundMusic() {
    if (!musicOn || document.hidden) return;
    ensureAudio();
    if (!musicAudio) return;
    musicAudio.volume = MUSIC_VOLUME;
    const attempt = musicAudio.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        // Autoplay bị chặn thì lần chạm/phím tiếp theo sẽ thử phát lại.
      });
    }
  }

  function unlockAudioFromGesture() {
    if (!musicOn && !sfxOn) return;
    ensureAudio();
    if (musicOn && musicAudio && musicAudio.paused) {
      musicPausedByVisibility = false;
      startBackgroundMusic();
    }
  }

  function updateSoundButton() {
    const icon = audioMode === 'all' ? '🔊' : (audioMode === 'music-off' ? '🔉' : '🔇');
    const label = audioMode === 'all' ? 'BẬT' : (audioMode === 'music-off' ? 'NHẠC OFF' : 'TẮT HẾT');
    soundIcon.textContent = icon;
    soundText.textContent = label;
    soundButton.setAttribute('aria-pressed', String(audioMode !== 'mute'));
    soundButton.setAttribute('aria-label', `Chế độ âm thanh: ${label}. Chạm để đổi chế độ`);
    soundButton.title = `Chạm để đổi chế độ âm thanh (hiện tại: ${label})`;
  }

  function setAudioMode(mode) {
    audioMode = mode;
    musicOn = mode === 'all';
    sfxOn = mode !== 'mute';
    try { localStorage.setItem('duyMapChayDiAudioMode', mode); } catch (_) { /* storage may be disabled */ }
    if (audioContext && sfxGain) sfxGain.gain.value = sfxOn ? 0.9 : 0;
    if (musicAudio) {
      if (musicOn) musicAudio.volume = MUSIC_VOLUME;
      else musicAudio.pause();
    }
    if (musicOn) startBackgroundMusic();
    updateSoundButton();
  }

  function playTone(frequency, duration, type = 'sine', volume = 0.03) {
    if (!sfxOn) return;
    const audio = ensureAudio();
    if (!audio || !sfxGain) return;
    try {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, audio.currentTime);
      gain.gain.setValueAtTime(sfxLevel(volume), audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start();
      osc.stop(audio.currentTime + duration);
    } catch (_) { /* audio is optional */ }
  }

  function playUiSound(kind = 'tap') {
    if (!sfxOn) return;
    const audio = ensureAudio();
    if (!audio || !sfxGain) return;
    const now = audio.currentTime;
    const notes = {
      tap: [[520, 0.045, 'sine', 0.018]],
      select: [[520, 0.055, 'triangle', 0.026], [760, 0.075, 'triangle', 0.022]],
      upgrade: [[440, 0.07, 'triangle', 0.025], [660, 0.08, 'triangle', 0.03], [880, 0.11, 'sine', 0.026]],
      gacha: [[240, 0.10, 'sawtooth', 0.022], [360, 0.12, 'triangle', 0.025], [540, 0.15, 'sine', 0.03]],
      open: [[420, 0.055, 'sine', 0.018], [620, 0.07, 'triangle', 0.02]],
      close: [[480, 0.065, 'sine', 0.018], [330, 0.07, 'sine', 0.016]],
      claim: [[660, 0.08, 'triangle', 0.025], [990, 0.12, 'sine', 0.03]]
    };
    (notes[kind] || notes.tap).forEach(([freq, duration, type, volume], index) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const startAt = now + index * 0.065;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startAt);
      gain.gain.setValueAtTime(sfxLevel(volume), startAt);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(startAt);
      osc.stop(startAt + duration);
    });
  }

  // Mọi nút giao diện đều có phản hồi; các thao tác đặc biệt có âm riêng.
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button, [role="tab"]');
    if (!button || button.disabled || button === soundButton) return;
    if (button.matches('[data-select], [data-equip]')) playUiSound('select');
    else if (button.matches('[data-upgrade]')) playUiSound('upgrade');
    else if (button.id === 'openX1' || button.id === 'openX5') playUiSound('gacha');
    else if (button.matches('[data-achv-claim]')) return; // âm 'claim' được phát trong handler nhận thưởng
    else if (button.matches('[data-claim], #questBonus')) playUiSound('claim');
    else if (button.matches('.close-btn, [data-close]')) playUiSound('close');
    else if (button.matches('.rail-btn, .tab, .stab, .btn, .card-btn, .equip-strip')) playUiSound('open');
    else playUiSound('tap');
  });

  // Bắt tương tác đầu tiên để mở khóa AudioContext và phát nhạc theo Autoplay Policy.
  // Nếu musicOn = true mà nhạc đang paused thì phát ngay ở lần chạm/phím đầu tiên, ở bất kỳ đâu.
  // Một số trình duyệt di động chỉ coi touchend/pointerup/click là "user activation",
  // nên đăng ký thêm các sự kiện này để play() chắc chắn được chấp nhận.
  const firstGestureHandler = (event) => {
    // Không bật nhạc thoáng qua nếu cú chạm đầu tiên chính là nút loa.
    if (event.target && event.target.closest && event.target.closest('#soundButton')) return;
    unlockAudioFromGesture();
  };
  ['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click', 'keydown'].forEach((type) => {
    document.addEventListener(type, firstGestureHandler, { capture: true, passive: true });
  });

  function burst(x, y, count, dust = false, color = null) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y,
        vx: vfxRandom(dust ? -100 : -145, dust ? 45 : 145),
        vy: vfxRandom(dust ? -60 : -155, dust ? -12 : 45),
        life: vfxRandom(0.22, 0.48),
        maxLife: 0.48,
        size: vfxRandom(2, dust ? 4 : 5),
        dust,
        color
      });
    }
    const pCap = gfxQuality === 'low' ? 20 : gfxQuality === 'medium' ? 45 : 80;   // [GFX]
    if (particles.length > pCap) particles.splice(0, particles.length - pCap);
  }

  // ===== [GĐ1] VẬT CẢN NIGHT CITY =====
  const NIGHT_BUS_MULT = 1.65, NIGHT_CAN_MULT = 1.48, NIGHT_BUS_WAIT = 0.30;
  function addNightObstacle() {
    // Bốc đủ số lần gameRand TRƯỚC khi return để Solo 1v1 không lệch seed
    const roll = window.gameRand(), r1 = window.gameRand(), r2 = window.gameRand(), r3 = window.gameRand();
    if (obstacles.some(o => o.nightBus && o.wait > 0)) return;   // xe buýt đang chờ ở rìa phải

    if (roll < 0.30) {                                           // xe buýt lao nhanh
      if (obstacles.some(o => o.x > width * 0.35)) return;       // tránh chồng lên vật cản mới sinh
      const h = clamp(height * (0.34 + 0.08 * r1), 72, 118);
      const ratio = busSprite.naturalWidth && busSprite.naturalHeight ? busSprite.naturalWidth / busSprite.naturalHeight : 1.42;
      const w = h * ratio;
      obstacles.push({ x: width - w - 6, y: groundY - h, w, h, type: 'bus', passed: false, nightBus: true, wait: hardTier() === 2 ? 0.21 : hardTier() === 1 ? 0.25 : NIGHT_BUS_WAIT });
      nightPad = 0.8;
      return;
    }
    if (roll < 0.55) {                                           // lon bia bay nhanh: tầm đầu (chạy luồn) / tầm giữa (phải nhảy)
      const h = 45 + 17 * r1, w = h * (0.68 + 0.16 * r2);
      const mid = r2 >= 0.5;
      const y = mid ? Math.min(groundY - player.height * 0.68, groundY - h - 2) : groundY - player.height - h - 2;   // màn nhỏ: lon không lún xuống đất
      // Lon bay 1,48× dễ đuổi kịp vật cản trước → giãn theo thời gian chạm (≥ 0,8s, dài hơn 1 cú nhảy ~0,73s)
      const v = Math.max(speed, 200), canV = v * NIGHT_CAN_MULT;
      let spawnX = width + 28;
      obstacles.forEach(o => {
        if (o.x + o.w <= player.x || (!mid && !(o.type === 'can' && o.lane === 'mid'))) return;
        const mult = o.nightBus ? NIGHT_BUS_MULT : o.nightCan ? NIGHT_CAN_MULT : 1;
        const arrive = (o.wait || 0) + (o.x - player.x) / (v * mult);
        spawnX = Math.max(spawnX, player.x + (arrive + 0.8) * canV);
      });
      obstacles.push({ x: spawnX, y, w, h, type: 'can', lane: mid ? 'mid' : 'high',
        passed: false, beachNeed: mid ? 'jump' : 'stay', nightCan: true, fixedY: false, bobOffset: r3 * 6.28, bobSpeed: 6, bobAmp: 14 });
      return;
    }
    // [BAG] Sò Nui: bịch snack đứng sát đất; 35% lượt sinh tạo cặp đôi.
    const h = 48 + 10 * r1;
    const singleW = h * (soNuiSprite.naturalWidth && soNuiSprite.naturalHeight ? soNuiSprite.naturalWidth / soNuiSprite.naturalHeight : 0.72);
    const isDouble = r3 < (hardTier() === 2 ? 0.55 : hardTier() === 1 ? 0.45 : 0.35);
    const w = isDouble ? singleW * 2 + 4 : singleW;
    obstacles.push({ x: width + 28, y: groundY - h, w, h, singleW, isDouble, type: 'sonui', passed: false, seed: Math.floor(r2 * 97) });
    if (isDouble) nightPad = 0.25;
  }

  // ===== [GĐ2] VẬT CẢN LÀNG QUÊ: sông lớn · cây dừa (có/không chùm) =====
  // ===== [GĐ3] VẬT CẢN LÀNG QUÊ: sông lớn · cây dừa · xe máy cày (+ combo sông sau máy cày) =====
  function addVillageObstacle() {
    // Bốc đủ số lần gameRand TRƯỚC khi xử lý để Solo 1v1 không lệch seed (luôn đúng 5 lần gọi)
    let roll = window.gameRand();
    const r1 = window.gameRand(), r2 = window.gameRand(), r3 = window.gameRand(), r4 = window.gameRand();
    // Phân bố lượt sinh: sông <0.30 · dừa có chùm 0.30–0.50 · máy cày 0.50–0.74 · đống rơm 0.74–0.84 · cò trắng 0.84–0.92 · dừa trang trí rỗng ≥0.92 (~8%)
    // [GĐ3-B2] Gió ngược: không sinh Sông lớn (lượt sông được đổi sang cây dừa có chùm)
    if (windDir === -1 && roll < 0.30) roll = 0.30;
    // V28.6: lượt cò trắng chia đôi theo r1 — cò tầm giữa (bắt buộc nhảy) / cò tầm đầu (chạy luồn)
    const midStorkRoll = r1 >= 0.5;
    // [GĐ3-B1] Combo: xe máy cày + sông lớn ngay phía trước (45%), không áp dụng khi gió ngược
    const comboPlanned = roll >= 0.50 && roll < 0.74 && windDir !== -1 && r3 < 0.45;
    // [ANTI-KẸT] Máy cày (chậm 0.55×) còn ở gần/ngay trước mặt người chơi: không sinh chùm dừa & cò trắng (tầng đầu) → đổi thành đống rơm
    if (((roll >= 0.30 && roll < 0.50) || (roll >= 0.84 && roll < 0.92)) &&
        obstacles.some(o => o.type === 'tractor' && o.x + o.w > player.x - 40)) roll = 0.78;   // → đống rơm (có va chạm)
    let spawnX = width + 28;
    const hazards = [...obstacles, ...waterPits];
    if (hazards.length) {
      const prev = hazards.reduce((a, b) => (a.x + a.w > b.x + b.w ? a : b));
      let minGap = comboPlanned ? 360 : 170 + speed * 0.12;   // combo cần thêm chỗ cho sông nằm trước máy cày
      const prevIsPit = waterPits.includes(prev);   // [FIX] sông lớn không có prev.type
      // [FIX] không chùm dừa / cò trắng (tầng đầu) chồng lên đầu máy cày → đổi thành đống rơm
      if (prev.type === 'tractor' && ((roll >= 0.30 && roll < 0.50) || (roll >= 0.84 && roll < 0.92))) roll = 0.78;
      const storkRoll = roll >= 0.84 && roll < 0.92;
      const highRoll = (roll >= 0.30 && roll < 0.50) || (storkRoll && !midStorkRoll);   // lượt này là vật cản tầng đầu (chạy luồn bên dưới)
      const jumpRoll = roll < 0.30 || (roll >= 0.74 && roll < 0.84) || (storkRoll && midStorkRoll);   // sông lớn / đống rơm / cò tầm giữa
      const prevMidStork = prev.type === 'stork' && prev.lane === 'mid';
      if (prev.type === 'tractor') minGap += Math.round(speed * 0.52);
      if ((prevIsPit || prev.type === 'haystack' || prev.type === 'tractor' || prevMidStork) && highRoll) minGap += 180;   // nhảy xong, tiếp đất xong mới chui dưới tán dừa / cò trắng
      if ((prevIsPit || prev.type === 'haystack' || prevMidStork) && jumpRoll) minGap = Math.max(minGap, speed * 0.48 + 155);   // [ANTI-KẸT] sông/rơm liên tiếp: đủ quãng bay & tiếp đất cho cú nhảy thứ 2
      if ((prev.type === 'coconutTree' || (prev.type === 'stork' && !prevMidStork)) && jumpRoll) minGap += 90;   // vừa luồn tầng đầu xong: thêm nhịp trước khi nhảy
      if (prevMidStork && comboPlanned) minGap = Math.max(minGap, speed * 0.48 + 380);   // sông của combo nằm trước máy cày: vẫn đủ chỗ tiếp đất
      spawnX = Math.max(spawnX, prev.x + prev.w + minGap);
    }

    // Cầu Khỉ: ~45% sông lớn có cầu; trong đó 50% cầu chắc / 50% cầu mục (suy ra từ r1..r4 → không thêm lần gọi gameRand)
    const makePit = (x, w, allowBridge = true) => {   // [ANTI-KẸT] allowBridge=false: sông trước xe máy cày không có cầu khỉ
      const pit = { x, w, passed: false, absorbed: false, beachNeed: 'jump' };
      pit.hasBridge = allowBridge && r2 < 0.45;
      pit.bridgeSafe = ((r1 * 7919 + r4 * 104729) % 1) < (hardTier() === 2 ? 0.3 : hardTier() === 1 ? 0.4 : 0.5);   // 30k/50k: nhiều cầu mục hơn (60% / 70%)
      pit.bridgeBroken = false;
      pit.breakAnim = 0;
      return pit;
    };

    // [GĐ3-A1] Sông lớn: 135–165px (trước: 155–185px)
    if (roll < 0.30) {
      waterPits.push(makePit(spawnX, 135 + 30 * r1));
      return;
    }

    // [GĐ3-A2] Cây dừa CÓ chùm: thân là decor, tán là obstacle; decorRef liên kết hai phần
    if (roll < 0.50) {
      const w = 74 + 18 * r1, h = 46;
      const y = groundY - player.height - 14 - h;             // tán cao hơn đầu 14px: chạy dưới an toàn, nhảy là đụng
      const decor = { x: spawnX + w / 2, top: y + h * 0.35, lean: 0, crown: false, s: w / 84, phase: r2 * 6.28 };
      villageDecor.push(decor);
      obstacles.push({ x: spawnX, y, w, h, type: 'coconutTree', hasFruit: true, passed: false, beachNeed: 'stay', decorRef: decor });
      return;
    }

    // [GĐ3-B1] Xe máy cày
    if (roll < 0.74) {
      const w = 104 + 14 * r1, h = 70 + 8 * r2;
      const tractor = { x: spawnX, y: groundY - h, w, h, type: 'tractor', passed: false, beachNeed: 'jump' };
      obstacles.push(tractor);
      if (comboPlanned) {
        // Sông nằm phía trước máy cày (bên trái đầu xe), cách 40–60px, rộng 145–165px
        const gap = 40 + 20 * r4, rw = 145 + 20 * r1;
        waterPits.push(makePit(tractor.x - gap - rw, rw, false));
      }
      return;
    }

    // Đống rơm vàng: vật cản tầm thấp, phải nhảy qua
    if (roll < 0.84) {
      const w = 66 + 18 * r1, h = 50 + 12 * r2;
      obstacles.push({ x: spawnX, y: groundY - h, w, h, type: 'haystack', passed: false, beachNeed: 'jump', seed: r3 });
      return;
    }

    // Cò trắng bay ngang: tầm đầu (chạy luồn) hoặc tầm giữa ngang ngực (V28.6: bắt buộc nhảy qua)
    if (roll < 0.92) {
      const w = 66, h = 34;
      const lane = midStorkRoll ? 'mid' : 'high';
      const y = midStorkRoll ? groundY - player.height * 0.72 : groundY - player.height - 14 - h;
      obstacles.push({ x: spawnX, y, w, h, type: 'stork', lane, passed: false, beachNeed: midStorkRoll ? 'jump' : 'stay', phase: r2 * 6.28 });
      return;
    }

    // Cây dừa KHÔNG chùm: chỉ là cảnh trang trí, không có hitbox (~8%)
    villageDecor.push({ x: spawnX + 20 + 30 * r1, top: groundY - 150 - 40 * r2, lean: (r1 - 0.5) * 30, crown: true, s: 0.9 + 0.3 * r1, phase: r2 * 6.28 });
  }

  function updateVillageDecor(dt) {
    villageDecor.forEach(d => { d.x -= speed * dt; });
    villageDecor = villageDecor.filter(d => d.x > -160 && !d.dead);   // [GĐ3-A2] bỏ thân đã bị phá tán
  }

  // =====================================================================
  // [SCHOOL] MAP TRƯỜNG HỌC: Bạt nhún + Nhà vệ sinh học sinh · Cameo Bùi Bằng & Dương Tào · Bàn ghế · Cặp sách bay
  // =====================================================================
  const SCHOOL_CAMEOS = {
    buibang: { src: 'assets/bui-bang.png', lines: ['Đang chờ sạc VF 3!', 'Hết điện rồi!'] },
    duongtao: { src: 'assets/duong-tao.png', lines: ['Khỏi nhoerrr 😏', 'Có nón 3/4 không?'] }
  };
  const schoolCameoSprites = {};
  Object.keys(SCHOOL_CAMEOS).forEach(k => {
    const im = new Image();
    im.onerror = () => console.error('Không tải được ảnh cameo:', SCHOOL_CAMEOS[k].src);
    im.src = SCHOOL_CAMEOS[k].src;
    schoolCameoSprites[k] = im;
  });
  const SCHOOL_BAG_COLORS = [['#e0453a', '#a82a22'], ['#2f80ed', '#1d57ad'], ['#f2a413', '#b57606'], ['#3fb16a', '#27804a']];

  function enterSchool(first = true) {
    schoolMode = true; schoolRings = []; recessPad = 0;
    darkForestMode = false; dfReset(); ericaMode = false;   // [DARKFOREST]
    cityMode = false; cityNight = false;
    beachMode = false; beachSunset = false;
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];
    waterPits = [];
    if (first) { cityElapsed = 0; speed = 265; }   // mốc 3.000m mở bằng nhịp 0.8x; các mốc sau giữ tốc độ đang chạy
    obstacles = [];
    platforms = [];
    groundPlatform = null;
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
    lightningStrikes = [];
    lightningStrikeTimer = 0;
    showToast('MAP TRƯỜNG HỌC! Đạp bạt nhún để bay qua Nhà vệ sinh, coi chừng Bùi Bằng & Dương Tào chặn đường!');
    playTone(587, 0.12, 'triangle', 0.035);
  }

  // =====================================================================
  // [DARKFOREST] MAP 8 — DARK FOREST (Rừng Đen)
  // Vật cản: thornRoot / brokenStump (nhảy) · darkCanopy (chạy luồn) · slashWave (3 tầng, bay 1.35×, có vệt cảnh báo).
  // Sự kiện: Ryomen Nguyện (dfEvent) — peek → hù dọa (vô hại) HOẶC mini-boss ~6s (3–4 lưỡi chém, KHÔNG làm chậm tốc độ).
  // QUY ƯỚC ĐỒNG BỘ SOLO 1V1: mọi quyết định ngẫu nhiên dùng window.gameRand() với SỐ LẦN GỌI CỐ ĐỊNH theo từng lượt sinh
  // (5 lần/lượt sinh vật cản; +6 lần khi bắt đầu sự kiện). Hiệu ứng thị giác dùng vfxRandom()/nightHash().
  // =====================================================================
  const DF_SLASH_MULT = 1.72;    // lưỡi chém bay ngang 1.72 × tốc độ cuộn
  const DF_WARN_TIME = 0.42;      // vệt cảnh báo trước khi lưỡi chém lao ra (giây)
  const DF_EVENT_PEEK = 1.6;      // Nguyện lấp ló sau gốc cây/đền
  const DF_BOSS_TIME = 6.0;       // mini-boss ~6 giây (kể từ lúc bật Lãnh Địa)
  const DF_BOSS_FIRST = 0.78, DF_BOSS_STEP = 0.74;   // lưỡi đầu / khoảng cách giữa các lưỡi (0,74s > 1 cú nhảy 0,726s)
  const dfRyomenImg = new Image();
  dfRyomenImg.onerror = () => console.error('Không tải được ảnh Ryomen Nguyện: assets/ryomen-nguyen.png');
  dfRyomenImg.src = 'assets/ryomen-nguyen.png';

  function dfReset() {
    dfEvent = null; dfQuiet = 0; dfSpawnCount = 0; dfNextEventAt = 8; dfSlashFx = [];
  }

  function enterDarkForest(first = true) {
    darkForestMode = true; dfReset(); ericaMode = false;
    schoolMode = false; schoolRings = []; recessPad = 0;
    cityMode = false; cityNight = false;
    beachMode = false; beachSunset = false;
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];
    waterPits = [];
    if (first) { cityElapsed = 0; speed = 265; }   // mốc 3.000m mở bằng nhịp 0.8x; các mốc sau giữ tốc độ đang chạy
    obstacles = [];
    platforms = [];
    groundPlatform = null;
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
    lightningStrikes = [];
    lightningStrikeTimer = 0;
    showToast(first
      ? 'MAP DARK FOREST! Nhảy qua rễ gai & gốc gãy, chạy luồn cành cổ thụ. Lưỡi chém: tầng thấp và giữa phải nhảy, tầng cao chạy luồn!'
      : 'CHUYỂN MAP: DARK FOREST! Rễ gai, gốc gãy, cành cổ thụ và lưỡi chém trong sương.');
    playTone(196, 0.14, 'triangle', 0.035);
  }

  // ---------- Sinh lưỡi chém ----------
  function dfSpawnWave(lane, wait = DF_WARN_TIME) {
    const low = lane === 'low', mid = lane === 'mid';
    const w = low ? 78 : 92, h = low ? 30 : 34;
    // low: ngang đùi → nhảy · mid: ngang ngực → bắt buộc nhảy · high: cách đầu 16px → chạy luồn
    const y = low ? groundY - 52 : mid ? groundY - player.height * 0.72 : groundY - player.height - 16 - h;
    obstacles.push({ x: width + 28, y, w, h, type: 'slashWave', lane, passed: false, beachNeed: low || mid ? 'jump' : 'stay', wait });
  }
  // Thời điểm vật cản chạm người chơi (giây) — để lưỡi chém 1.35× không trùng nhịp với vật cản khác.
  function dfArrival(o) {
    const cx = o.x + o.w * 0.5 - player.x;
    return o.type === 'slashWave' ? Math.max(0, o.wait || 0) + cx / (speed * DF_SLASH_MULT) : cx / speed;
  }
  function dfWaveClear(wait) {
    const tw = wait + (width + 28 + 40 - player.x) / (speed * DF_SLASH_MULT);
    return obstacles.every(o => o.x + o.w < player.x || Math.abs(dfArrival(o) - tw) >= 0.95);
  }

  // ---------- Bắt đầu sự kiện Ryomen Nguyện (bốc sẵn kết quả bằng gameRand: đúng 6 lần gọi) ----------
  function dfStartEvent() {
    const evRoll = window.gameRand();                 // 50/50 hù dọa / mini-boss
    const evCnt = window.gameRand();                  // 5 hay 6 nhát chém
    const evR = [window.gameRand(), window.gameRand(), window.gameRand(), window.gameRand()];   // vẫn đúng 6 lần gọi gameRand như cũ (Solo 1v1)
    // 4 giá trị bốc được → 6 tầng chém: 2 tầng còn lại suy ra bằng phép băm từ chính các giá trị đó (KHÔNG gọi thêm gameRand)
    const evVals = [evR[0], evR[1], evR[2], evR[3], (evR[0] * 7.31 + evR[2] * 3.17 + 0.37) % 1, (evR[1] * 5.73 + evR[3] * 9.11 + 0.61) % 1];
    const evN = evCnt < 0.5 ? 5 : 6;
    const evLanes = evVals.slice(0, evN).map(v => (v < 0.5 ? 'low' : 'high'));
    dfEvent = { phase: 'peek', t: 0, roll: evRoll, n: evN, lanes: evLanes, fired: 0,
      x: width * 0.72, rx: width * 0.72, alpha: 0, domain: 0, scare: false, swing: 0 };
  }

  function addDarkForestObstacle() {
    // Mini-boss / quãng nghỉ sau sự kiện: tạm ngưng vật cản thường (không bốc gameRand → không lệch seed giữa 2 người chơi)
    if (dfQuiet > 0 || (dfEvent && (dfEvent.phase === 'boss' || dfEvent.phase === 'fade'))) return;
    const roll = window.gameRand();
    const r1 = window.gameRand(), r2 = window.gameRand(), r3 = window.gameRand(), r4 = window.gameRand();
    dfSpawnCount++;
    if (!dfEvent && dfSpawnCount >= dfNextEventAt) {
      dfNextEventAt = dfSpawnCount + 11 + Math.floor(r2 * 7);
      dfStartEvent();
    }
    const isWave = roll >= 0.84;   // slashWave ~16%
    const waveActive = obstacles.some(o => o.type === 'slashWave' && o.x + o.w > player.x - 10);
    if (waveActive && !isWave) return;                // đang có lưỡi chém bay: chưa sinh vật cản khác

    if (isWave) {
      const lane = r1 < 0.34 ? 'low' : r1 < 0.67 ? 'mid' : 'high';   // V28.6: 3 tầng
      if (!dfWaveClear(DF_WARN_TIME)) return;         // trùng nhịp vật cản khác → bỏ lượt này
      dfSpawnWave(lane, DF_WARN_TIME);
      return;
    }

    // Phân bố (giữ nguyên số lần gọi gameRand): thornPit ~20% · thornRoot/brokenStump ~26% · darkCanopy ~16% · ambushThorn ~12% · fallingLog ~10% · slashWave ~16%
    const kind = roll < 0.20 ? 'thornPit' : roll < 0.33 ? 'thornRoot' : roll < 0.46 ? 'brokenStump' : roll < 0.62 ? 'darkCanopy' : roll < 0.74 ? 'ambushThorn' : 'fallingLog';
    const need = (kind === 'darkCanopy' || kind === 'fallingLog') ? 'stay' : 'jump';   // sau vật cản nhảy (ambushThorn/thornPit/thornRoot...) +180px trước darkCanopy / fallingLog
    let spawnX = width + 28;
    let prev = null;
    for (const o of [...obstacles, ...waterPits]) if (o.type !== 'slashWave' && (!prev || o.x + o.w > prev.x + prev.w)) prev = o;
    if (prev) {
      let minGap = kind === 'thornPit' ? 245 + speed * 0.14 : 170 + speed * 0.12;
      if (need === 'stay' && prev.beachNeed === 'jump') minGap += 180;        // nhảy xong phải kịp tiếp đất rồi mới chui dưới cành
      else if (need === 'jump' && prev.beachNeed === 'stay') minGap += 90;
      spawnX = Math.max(spawnX, prev.x + prev.w + minGap);
    }
    if (kind === 'thornPit') {
      const w = 135 + 30 * r1;
      waterPits.push({ x: spawnX, w, passed: false, absorbed: false, beachNeed: 'jump', isThornPit: true });
    } else if (kind === 'thornRoot') {
      const w = 56 + 18 * r1, h = 40 + 14 * r2;
      obstacles.push({ x: spawnX, y: groundY - h, w, h, type: 'thornRoot', passed: false, beachNeed: 'jump', seed: r3, isIllusion: r4 < 0.10 });
    } else if (kind === 'brokenStump') {
      const w = 48 + 14 * r1, h = 50 + 12 * r2;
      obstacles.push({ x: spawnX, y: groundY - h, w, h, type: 'brokenStump', passed: false, beachNeed: 'jump', seed: r3, lean: r4, isIllusion: r4 < 0.10 });
    } else if (kind === 'ambushThorn') {
      // Bụi gai trồi từ dưới lên: ngủ (stage 0, h=10, chưa sát thương) → trồi nhanh lên h=48 khi người chơi tới gần
      obstacles.push({ x: spawnX, y: groundY - 10, w: 58, h: 10, type: 'ambushThorn', stage: 0, targetH: 48, passed: false, beachNeed: 'jump', seed: r3 });
    } else if (kind === 'fallingLog') {
      // Gốc cây cổ thụ rơi từ trên xuống, dừng ở tầng đầu: chạy luồn qua, nhảy lên là đụng đầu
      obstacles.push({ x: spawnX, y: -55, w: 96, h: 52, type: 'fallingLog', stage: 0, vy: 0, landed: false, passed: false, beachNeed: 'stay', seed: r3 });
    } else {
      const w = 124 + 46 * r1, h = 40 + 10 * r2;
      const y = groundY - player.height - 14 - h;     // cách đầu 14px: chạy dưới an toàn, nhảy là đụng
      obstacles.push({ x: spawnX, y, w, h, type: 'darkCanopy', lane: 'high', passed: false, beachNeed: 'stay', seed: r3 });
    }
  }

  // ---------- Cập nhật sự kiện Ryomen Nguyện ----------
  function updateDarkForest(dt) {
    if (dfQuiet > 0) dfQuiet = Math.max(0, dfQuiet - dt);
    dfSlashFx.forEach(f => { f.life -= dt; if (f.vx) f.x -= f.vx * dt; });
    dfSlashFx = dfSlashFx.filter(f => f.life > 0);
    const ev = dfEvent;
    if (!ev) return;
    ev.t += dt;
    ev.swing = Math.max(0, ev.swing - dt * 3);
    ev.x -= speed * 0.12 * dt;                        // gốc cây / đền ở hậu cảnh trôi chậm theo nền xa
    const rh = Math.min(groundY * 0.55, player.height * 1.5);
    if (ev.phase === 'peek') {
      ev.alpha = Math.min(1, ev.t / 0.8);
      ev.rx = ev.x - rh * 0.28;
      if (ev.t >= DF_EVENT_PEEK) {
        ev.t = 0;
        ev.scare = selectedCharacter === 'ryomen' || ev.roll < 0.25;   // đang cầm Ryomen → luôn hù dọa (tránh 2 đền đè nhau) · còn lại 75% mở Lãnh Địa
        ev.phase = ev.scare ? 'scare' : 'boss';
        if (!ev.scare) { showToast('⚠️ LÃNH ĐỊA NGUYỆN HOANG DÃ! Lưỡi chém tầng cao: chạy luồn · tầng thấp: nhảy!'); playTone(140, 0.3, 'sawtooth', 0.04); screenShake = Math.max(screenShake, 0.12); }
      }
    } else if (ev.phase === 'scare') {
      ev.rx = ev.x - rh * 0.28;
      if (!ev.swung && ev.t >= 0.45) {                // vung tay: đường chém hiệu ứng lướt qua, vô hại
        ev.swung = true; ev.swing = 1;
        dfSlashFx.push({ kind: 'scare', x: ev.rx, y: groundY - player.height * (0.55 + vfxRandom(0, 0.5)), life: 0.9, max: 0.9, vx: 1500 });
        burst(ev.rx, groundY - rh * 0.6, 8, false, '#ff2442');
        playTone(vfxRandom(300, 420), 0.18, 'sawtooth', 0.03);
      }
      if (ev.t >= 1.1) ev.alpha = Math.max(0, 1 - (ev.t - 1.1) / 0.5);
      if (ev.t >= 1.6) dfEvent = null;
    } else if (ev.phase === 'boss') {
      ev.domain = Math.min(1, ev.t / 0.6);
      ev.rx += (width * 0.80 - ev.rx) * Math.min(1, dt * 2.2);
      while (ev.fired < ev.n && ev.t >= DF_BOSS_FIRST + ev.fired * DF_BOSS_STEP) {
        const lane = ev.lanes[ev.fired];
        ev.fired++;
        dfSpawnWave(lane, DF_WARN_TIME);              // cảnh báo 0,42s rồi mới lao ra (xem drawSlashWave)
        ev.swing = 1;
        dfSlashFx.push({ kind: 'swing', x: ev.rx - rh * 0.2, y: lane === 'low' ? groundY - 37 : groundY - player.height - 33, life: 0.35, max: 0.35 });
        burst(ev.rx - rh * 0.2, groundY - rh * 0.55, 6, false, '#ff2442');
        playTone(vfxRandom(260, 360), 0.14, 'sawtooth', 0.03);
      }
      if (ev.t >= DF_BOSS_TIME) { ev.phase = 'fade'; ev.t = 0; }
    } else if (ev.phase === 'fade') {                 // tan biến vào sương
      ev.domain = Math.max(0, 1 - ev.t / 0.7); ev.alpha = ev.domain;
      if (ev.t >= 0.7) { dfEvent = null; dfQuiet = 1.0; }
    }
  }

  // ---------- Vẽ: nền Dark Forest ----------
  function dfTreeLayer(factor, period, trunkW, hMin, hMax, color, seedOff, crown) {
    const off = (state === 'running' ? worldDistance : worldTime * 30) * factor;
    const base = Math.floor(off / period), sc = off - base * period;
    ctx.fillStyle = color;
    for (let i = -1; i < Math.ceil(width / period) + 2; i++) {
      const id = base + i;
      const x = i * period - sc + nightHash(id * 3 + seedOff) * period * 0.5;
      const th = hMin + nightHash(id * 7 + seedOff) * (hMax - hMin);
      const tw = trunkW * (0.8 + nightHash(id * 11 + seedOff) * 0.5);
      ctx.fillRect(x, groundY - th, tw, th + 2);
      if (crown) {   // tán lá + cành xiên
        const cr = tw * (1.6 + nightHash(id * 13 + seedOff));
        ctx.beginPath(); ctx.arc(x + tw / 2, groundY - th, cr, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + tw / 2 - cr * 0.8, groundY - th + cr * 0.4, cr * 0.7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + tw / 2 + cr * 0.85, groundY - th + cr * 0.5, cr * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.moveTo(x + tw * 0.5, groundY - th * 0.6);
      ctx.lineTo(x + tw * 0.5 + (nightHash(id * 17 + seedOff) - 0.5) * tw * 6, groundY - th * 0.85);
      ctx.lineWidth = Math.max(2, tw * 0.35); ctx.strokeStyle = color; ctx.stroke();
    }
  }

  function dfDrawRyomenFigure(ev, alphaMul) {
    const h = Math.min(groundY * 0.55, player.height * 1.5);
    const ratio = dfRyomenImg.naturalWidth && dfRyomenImg.naturalHeight ? dfRyomenImg.naturalWidth / dfRyomenImg.naturalHeight : 0.62;
    const w = h * ratio;
    const cx = ev.rx, by = groundY - 2;
    ctx.save();
    ctx.globalAlpha = clamp(ev.alpha * alphaMul, 0, 1);
    // hào quang đỏ đen sau lưng
    const g = ctx.createRadialGradient(cx, by - h * 0.55, 4, cx, by - h * 0.55, h * 0.85);
    g.addColorStop(0, 'rgba(255,36,66,0.40)'); g.addColorStop(0.55, 'rgba(70,0,16,0.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - h, by - h * 1.5, h * 2, h * 1.6);
    if (dfRyomenImg.complete && dfRyomenImg.naturalWidth) {
      ctx.translate(cx, by);
      ctx.rotate(-ev.swing * 0.08);
      ctx.drawImage(dfRyomenImg, -w / 2, -h, w, h);
    } else {   // dự phòng khi chưa tải được ảnh: bóng người đen + mắt đỏ
      ctx.fillStyle = '#0a0206'; roundedRect(cx - h * 0.18, by - h * 0.9, h * 0.36, h * 0.9, 10); ctx.fill();
      ctx.fillStyle = '#ff2442'; ctx.fillRect(cx - h * 0.09, by - h * 0.72, h * 0.06, h * 0.03); ctx.fillRect(cx + h * 0.03, by - h * 0.72, h * 0.06, h * 0.03);
    }
    ctx.restore();
  }
  function dfDrawPeekProp(ev) {   // Ngôi Đền Hoang Hắc Ám (~120×160) cạnh gốc cây cổ thụ — nơi Nguyện lấp ló
    const rh = Math.min(groundY * 0.55, player.height * 1.5);
    const peek = ev.phase === 'peek';
    const sc = Math.min(1, groundY * 0.8 / 160);
    const th = Math.min(groundY * 0.72, 190);
    const tL = ev.x - rh * 0.28 - 12, tw = 62, tR = tL + tw;   // thân cây: mép trái lệch 12px so với tâm Nguyện → Nguyện thò nửa người ra ngoài
    const tx = tR + 6;                                          // chân trái ngôi đền
    const GREEN = '#4ee6b8', MOSS = '#1e4231';
    const flick = (k) => clamp(0.6 + 0.2 * Math.sin(worldTime * 9 + k * 2.1) + 0.15 * Math.sin(worldTime * 23 + k * 5.3), 0.25, 1);
    ctx.save();
    ctx.globalAlpha = 0.97;

    // ===== NGÔI ĐỀN (toạ độ cục bộ: gốc trái-dưới, y âm là hướng lên) =====
    ctx.save();
    ctx.translate(tx, groundY); ctx.scale(sc, sc);
    // bệ đá
    ctx.fillStyle = '#161c19'; ctx.fillRect(-4, -9, 128, 9);
    ctx.fillStyle = '#1d2622'; ctx.fillRect(2, -14, 116, 5);
    // vách trong tối + ánh ma trơi hắt ra từ cửa đền
    ctx.fillStyle = '#070b0a'; ctx.fillRect(26, -92, 68, 78);
    const dg = ctx.createRadialGradient(60, -40, 4, 60, -40, 36);
    dg.addColorStop(0, `rgba(78,230,184,${(0.16 * flick(2)).toFixed(3)})`); dg.addColorStop(1, 'rgba(78,230,184,0)');
    ctx.fillStyle = dg; ctx.fillRect(24, -92, 72, 78);
    // cột đá nứt vỡ (cột phải gãy ngọn)
    ctx.fillStyle = '#27302c';
    ctx.fillRect(14, -88, 14, 74);
    ctx.beginPath(); ctx.moveTo(92, -14); ctx.lineTo(106, -14); ctx.lineTo(106, -70); ctx.lineTo(101, -77);
    ctx.lineTo(98, -68); ctx.lineTo(92, -81); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#050808'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(19, -84); ctx.lineTo(23, -70); ctx.lineTo(18, -58); ctx.lineTo(24, -42); ctx.lineTo(20, -28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(99, -62); ctx.lineTo(96, -48); ctx.lineTo(101, -36); ctx.lineTo(97, -22); ctx.stroke();
    ctx.fillStyle = MOSS;
    ctx.beginPath(); ctx.ellipse(21, -14, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(99, -14, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#27302c'; ctx.fillRect(108, -4, 8, 4); ctx.fillRect(117, -2, 6, 2);   // đá vụn
    // xà ngang
    ctx.fillStyle = '#101714'; ctx.fillRect(6, -94, 108, 8);

    // mái ngói cong tầng dưới (sứt mẻ: khuyết mép dưới + gãy đầu mái phải)
    const roof1 = () => {
      ctx.beginPath(); ctx.moveTo(-14, -96); ctx.quadraticCurveTo(14, -84, 30, -86);
      ctx.lineTo(50, -86); ctx.lineTo(54, -92); ctx.lineTo(60, -87); ctx.lineTo(64, -93); ctx.lineTo(68, -86);
      ctx.lineTo(90, -86); ctx.quadraticCurveTo(106, -84, 130, -93); ctx.lineTo(123, -97);
      ctx.quadraticCurveTo(108, -104, 60, -124); ctx.quadraticCurveTo(12, -104, -14, -96); ctx.closePath();
    };
    ctx.fillStyle = '#18221e'; roof1(); ctx.fill();
    ctx.save(); roof1(); ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;   // rãnh ngói
    for (let i = 0; i < 8; i++) { const x = -6 + i * 18; ctx.beginPath(); ctx.moveTo(60 + (x - 60) * 0.35, -122); ctx.lineTo(x, -86); ctx.stroke(); }
    ctx.fillStyle = MOSS;   // mảng rêu xanh sẫm
    [[20, -98, 16, 4], [58, -116, 22, 5], [96, -99, 14, 4], [118, -95, 8, 3], [40, -106, 10, 3]].forEach(m => { ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], m[3], -0.12, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillRect(24, -92, 2, 6); ctx.fillRect(98, -92, 2, 5);
    ctx.restore();
    ctx.strokeStyle = '#080d0b'; ctx.lineWidth = 2; roof1(); ctx.stroke();

    // tầng trên
    ctx.fillStyle = '#0b100e'; ctx.fillRect(38, -138, 44, 16);
    ctx.fillStyle = `rgba(78,230,184,${(0.25 * flick(4)).toFixed(3)})`; ctx.fillRect(54, -134, 12, 8);
    const roof2 = () => {
      ctx.beginPath(); ctx.moveTo(22, -139); ctx.quadraticCurveTo(40, -132, 46, -135); ctx.lineTo(74, -135);
      ctx.quadraticCurveTo(80, -132, 98, -139); ctx.quadraticCurveTo(84, -144, 60, -156); ctx.quadraticCurveTo(36, -144, 22, -139); ctx.closePath();
    };
    ctx.fillStyle = '#18221e'; roof2(); ctx.fill();
    ctx.save(); roof2(); ctx.clip();
    ctx.fillStyle = MOSS; ctx.beginPath(); ctx.ellipse(46, -143, 14, 4, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(76, -140, 9, 3, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#080d0b'; ctx.lineWidth = 2; roof2(); ctx.stroke();
    ctx.fillStyle = '#27302c'; ctx.fillRect(58.5, -160, 3, 5);   // chóp mái

    // 2 đèn lồng đá cũ treo hai bên mái, lửa ma trơi xanh lục lập lòe
    for (let k = 0; k < 2; k++) {
      const cx = k ? 114 : 6, sway = Math.sin(worldTime * 1.5 + k * 1.7) * 1.6, f = flick(k);
      ctx.strokeStyle = '#3a4540'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx, -90); ctx.lineTo(cx + sway, -70); ctx.stroke();
      ctx.save(); ctx.translate(cx + sway, -70);
      const lg = ctx.createRadialGradient(0, 7, 2, 0, 7, 38);   // vầng sáng giả, không dùng shadowBlur
      lg.addColorStop(0, `rgba(78,230,184,${(0.34 * f).toFixed(3)})`); lg.addColorStop(1, 'rgba(78,230,184,0)');
      ctx.fillStyle = lg; ctx.fillRect(-40, -33, 80, 80);
      ctx.fillStyle = '#2a332f'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(0, -7); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = MOSS; ctx.beginPath(); ctx.ellipse(-2, -2, 4, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1f2723'; ctx.fillRect(-5, 0, 10, 13);
      ctx.globalAlpha = 0.97 * (0.55 + 0.45 * f); ctx.fillStyle = GREEN; ctx.fillRect(-3, 2, 6, 9); ctx.globalAlpha = 0.97;
      ctx.fillStyle = '#2a332f'; ctx.fillRect(-7, 13, 14, 3);
      const wy = 8 - ((worldTime * 14 + k * 9) % 34);   // tàn lửa ma trơi bay lên
      ctx.globalAlpha = 0.5 * f; ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(Math.sin(worldTime * 2 + k) * 4, wy, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // ===== GỐC CÂY CỔ THỤ (có khe nứt hở ở pha peek để Nguyện nhìn ra) =====
    const slitX = tL + 12, slitTop = groundY - rh * 0.96, slitBot = groundY - rh * 0.5, slitMid = (slitTop + slitBot) / 2;
    ctx.save();
    if (peek) {   // khoét khe hở (evenodd) trên thân cây → thấy Nguyện vẽ phía sau
      ctx.beginPath(); ctx.rect(-200, -200, width + 400, height + 400);
      ctx.moveTo(slitX, slitTop); ctx.quadraticCurveTo(slitX + 14, slitMid, slitX, slitBot);
      ctx.quadraticCurveTo(slitX - 14, slitMid, slitX, slitTop); ctx.closePath();
      ctx.clip('evenodd');
    }
    ctx.fillStyle = '#0b1310';
    ctx.beginPath();
    ctx.moveTo(tL - 22, groundY); ctx.quadraticCurveTo(tL - 2, groundY - 18, tL + 2, groundY - th * 0.45);
    ctx.lineTo(tL + 4, groundY - th * 0.9); ctx.lineTo(tL + 16, groundY - th); ctx.lineTo(tR - 12, groundY - th * 0.94);
    ctx.lineTo(tR - 4, groundY - th * 0.5); ctx.quadraticCurveTo(tR + 4, groundY - 20, tR + 20, groundY);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#050a08'; ctx.lineWidth = 1.5;   // vân vỏ cây
    for (let i = 1; i < 5; i++) { const bx = tL + i * (tw / 5); ctx.beginPath(); ctx.moveTo(bx, groundY - 4); ctx.lineTo(bx + (i % 2 ? 3 : -3), groundY - th * 0.8); ctx.stroke(); }
    ctx.fillStyle = MOSS; ctx.beginPath(); ctx.ellipse(tL + tw * 0.72, groundY - th * 0.3, 10, 18, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0b1310'; ctx.lineCap = 'round';   // cành khô vươn qua mái đền
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(tR - 14, groundY - th * 0.9); ctx.bezierCurveTo(tR + 10, groundY - th * 1.02, tR + 50, groundY - 150 * sc - 6, tR + 92, groundY - 138 * sc); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tR + 40, groundY - 150 * sc - 4); ctx.lineTo(tR + 58, groundY - 168 * sc); ctx.stroke();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(tL + 6, groundY - th * 0.85); ctx.quadraticCurveTo(tL - 24, groundY - th * 0.95, tL - 40, groundY - th * 0.8); ctx.stroke();
    ctx.restore();

    // đôi mắt đỏ lấp ló trong khe nứt (chỉ pha peek)
    if (peek) {
      const ey = groundY - rh * 0.72, a = clamp(ev.alpha, 0, 1) * (0.75 + 0.25 * Math.sin(worldTime * 5));
      const eg = ctx.createRadialGradient(slitX, ey, 1, slitX, ey, 22);
      eg.addColorStop(0, `rgba(255,36,66,${(0.35 * a).toFixed(3)})`); eg.addColorStop(1, 'rgba(255,36,66,0)');
      ctx.fillStyle = eg; ctx.fillRect(slitX - 24, ey - 24, 48, 48);
      ctx.fillStyle = `rgba(255,36,66,${a.toFixed(3)})`;
      ctx.fillRect(slitX - 5, ey, 3.5, 2.5); ctx.fillRect(slitX + 1.5, ey, 3.5, 2.5);
    }
    ctx.restore();
  }

  function drawDarkForestBackground() {
    const sky = bgLinear('dfSky', 0, 0, 0, groundY, [[0, '#04080f'], [0.55, '#0d2628'], [1, '#1b4439']]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
    // trăng mờ sau sương
    const mr = Math.min(24, height * 0.08), mx = width * 0.2, my = height * 0.14;
    const mg = bgRadial('dfMoon', mx, my, 2, mx, my, mr * 3, [[0, 'rgba(210,240,225,0.35)'], [1, 'rgba(210,240,225,0)']]);
    ctx.fillStyle = mg; ctx.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
    ctx.fillStyle = 'rgba(222,246,234,0.88)'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    // 3 lớp cây cổ thụ parallax (xa → gần)
    dfTreeLayer(0.10, 190, 20, groundY * 0.55, groundY * 0.85, '#0a1a1c', 11, true);
    dfTreeLayer(0.20, 250, 28, groundY * 0.60, groundY * 0.95, '#0a1412', 29, true);
    // sương bay
    const mistN = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 2 : 4;   // [GFX]
    for (let i = 0; i < mistN; i++) {
      const fx = ((i * 331 - worldTime * (14 + i * 6)) % (width + 360) + (width + 360)) % (width + 360) - 180;
      const fy = groundY - 28 - i * 24;
      const fg = bgRadial('dfFog', 0, 0, 4, 0, 0, 170, [[0, 'rgba(150,200,190,0.16)'], [1, 'rgba(150,200,190,0)']]);   // [PERF] cache + tịnh tiến
      ctx.save(); ctx.translate(fx, fy);
      ctx.fillStyle = fg; ctx.fillRect(-180, -60, 360, 120);
      ctx.restore();
    }
    dfTreeLayer(0.38, 330, 38, groundY * 0.70, groundY * 1.05, '#060d0b', 53, false);
    // đom đóm / bào tử phát sáng (thuần thị giác, không dùng RNG)
    const flyN = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 7 : 14;   // [GFX]
    for (let i = 0; i < flyN; i++) {
      const fx = ((nightHash(i * 3 + 1) * width * 1.3 - worldTime * (10 + nightHash(i) * 14)) % (width * 1.3) + width * 1.3) % (width * 1.3) - width * 0.15;
      const fy = groundY * (0.35 + nightHash(i * 5 + 2) * 0.6) + Math.sin(worldTime * 1.3 + i) * 8;
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(worldTime * 2.2 + i * 1.7);
      ctx.fillStyle = i % 4 === 0 ? '#b06bff' : '#9dffb8';
      ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // mặt đất rêu tối + rễ chằng chịt
    const gh = height - groundY, doff = state === 'running' ? worldDistance % 120 : (worldTime * 8) % 120;
    ctx.fillStyle = '#14261d'; ctx.fillRect(0, groundY, width, gh);
    ctx.fillStyle = '#1d3a2b'; ctx.fillRect(0, groundY, width, Math.min(8, gh * 0.2));
    ctx.strokeStyle = 'rgba(8,16,12,0.7)'; ctx.lineWidth = 3;
    for (let x = -doff; x < width + 120; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, groundY + 4); ctx.quadraticCurveTo(x + 22, groundY + gh * 0.35, x + 48, groundY + gh * 0.28); ctx.stroke();
    }
    // sự kiện Ryomen Nguyện (hậu cảnh)
    const ev = dfEvent;
    if (ev) {
      if (ev.phase === 'peek') { dfDrawRyomenFigure(ev, 0.9); dfDrawPeekProp(ev); }   // sau gốc cây: thân cây che nửa người
      else {
        dfDrawPeekProp(ev);
        if (ev.domain > 0) dfDrawDomain(ev);
        dfDrawRyomenFigure(ev, 1);
      }
    }
  }
  function drawDarkForestFog() {   // sương mù nửa phải màn hình: đặc dần về rìa phải + cuộn sương trôi ngang (không filter/shadowBlur)
    const x0 = width * 0.5, w = width - x0;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0 - 40, 0, w + 40, height); ctx.clip();
    const clearWave = gfxQuality === 'low' ? 0 : Math.max(0, Math.sin(worldTime * (Math.PI * 2 / 14)));   // [GFX] low: gradient tĩnh   // chu kỳ 14s: đom đóm xua sương
    const fogK = 1 - 0.5 * clearWave;                                          // sương mỏng bớt ~50%
    const g = ctx.createLinearGradient(x0, 0, width, 0);
    g.addColorStop(0, 'rgba(145, 175, 170, 0)');
    g.addColorStop(0.55, `rgba(145, 175, 170, ${0.22 * fogK})`);
    g.addColorStop(1, `rgba(145, 175, 170, ${0.58 * fogK})`);
    ctx.fillStyle = g; ctx.fillRect(x0, 0, w, height);
    const span = w + 520;
    const rollN = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 2 : 3;   // [GFX]
    for (let i = 0; i < rollN; i++) {   // cuộn sương trôi ngang theo worldTime
      const rx = 150 + i * 40, ry = 38 + i * 10;
      const cx = x0 + (((i * 0.37 * span - worldTime * (18 + i * 9)) % span) + span) % span - 180;
      const cy = groundY - 30 - i * 34 + Math.sin(worldTime * 0.7 + i * 2) * 5;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      const fg = ctx.createRadialGradient(0, 0, 6, 0, 0, rx);
      fg.addColorStop(0, `rgba(165, 195, 190, ${0.34 * fogK})`); fg.addColorStop(1, 'rgba(165, 195, 190, 0)');
      ctx.fillStyle = fg; ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }
    if (clearWave > 0.02) {   // đốm đom đóm sáng bay ngang vùng sương (không shadowBlur)
      ctx.fillStyle = '#d8ff8a';
      const fogFlyN = gfxQuality === 'medium' ? 5 : 9;   // [GFX] low đã tắt qua clearWave = 0
      for (let i = 0; i < fogFlyN; i++) {
        const fx = x0 + (((i * 0.113 * span - worldTime * (30 + (i % 3) * 12)) % span) + span) % span - 120;
        const fy = groundY * (0.3 + nightHash(i * 7 + 11) * 0.6) + Math.sin(worldTime * 1.8 + i * 1.9) * 12;
        const tw = 0.6 + 0.4 * Math.sin(worldTime * 5 + i * 2.3);
        ctx.globalAlpha = clearWave * tw * 0.9;
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = clearWave * tw * 0.25;
        ctx.beginPath(); ctx.arc(fx, fy, 5.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function dfDrawDomain(ev) {   // Lãnh Địa đỏ đen (chỉ thị giác: KHÔNG đổi tốc độ chạy)
    const d = ev.domain, cx = ev.rx, cy = groundY - 40;
    ctx.save();
    ctx.globalAlpha = d;
    ctx.fillStyle = 'rgba(30,0,8,0.38)'; ctx.fillRect(0, 0, width, groundY);
    const vg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(width, groundY) * 0.95);
    vg.addColorStop(0, 'rgba(255,36,66,0.28)'); vg.addColorStop(0.45, 'rgba(90,0,20,0.28)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, width, height);
    for (let k = 0; k < 3; k++) {   // vòng Lãnh Địa nhấp nháy
      const rr = (groundY * 0.5 + k * 34) * (0.9 + 0.1 * Math.sin(worldTime * 3 + k));
      ctx.globalAlpha = d * (0.5 - k * 0.12);
      ctx.strokeStyle = k % 2 ? '#1a0008' : '#ff2442'; ctx.lineWidth = 3 - k * 0.6;
      ctx.beginPath(); ctx.ellipse(cx, cy, rr * 1.35, rr * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Vẽ: lưỡi chém (trăng khuyết lao sang trái) ----------
  function dfCrescent(cx, cy, w, h, core, glow) {
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(cx + w / 2, cy - h / 2);
      ctx.quadraticCurveTo(cx - w * 0.55, cy, cx + w / 2, cy + h / 2);
      ctx.quadraticCurveTo(cx - w * 0.05, cy, cx + w / 2, cy - h / 2);
      ctx.closePath();
    };
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = glow; ctx.globalAlpha = 0.18; ctx.lineWidth = 12; path(); ctx.stroke();   // vầng sáng giả (không dùng shadowBlur)
    ctx.globalAlpha = 0.35; ctx.lineWidth = 6; path(); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = core; path(); ctx.fill();
    ctx.restore();
  }
  function drawSlashWarnMark(o) {   // dấu chấm than cảnh báo sát mép phải — vẽ SAU lớp sương
    if (o.knocked || !(o.wait > 0)) return;
    const pulse = 0.55 + 0.45 * Math.sin(worldTime * 26), cy = o.y + o.h / 2;
    ctx.save();
    ctx.globalAlpha = 0.7 + 0.3 * pulse;
    ctx.fillStyle = '#ff2442'; ctx.beginPath(); ctx.arc(width - 24, cy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', width - 24, cy + 1);
    ctx.restore();
  }
  function drawSlashWave(o) {
    if (o.knocked) { dfCrescent(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h, '#ffe9ee', '#ff2442'); return; }
    if (o.wait > 0) {   // vệt cảnh báo: dải đỏ nhấp nháy ở mép phải đúng tầng sắp chém + dấu "!"
      const pulse = 0.55 + 0.45 * Math.sin(worldTime * 26);
      const x0 = width - 230, cy = o.y + o.h / 2;
      ctx.save();
      const g = ctx.createLinearGradient(x0, 0, width, 0);
      g.addColorStop(0, 'rgba(255,36,66,0)'); g.addColorStop(1, `rgba(255,36,66,${(0.55 * pulse).toFixed(3)})`);
      ctx.fillStyle = g; ctx.fillRect(x0, cy - o.h * 0.22, 230, o.h * 0.44);
      ctx.strokeStyle = `rgba(255,255,255,${(0.7 * pulse).toFixed(3)})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0 + 40, cy); ctx.lineTo(width, cy); ctx.stroke();
      ctx.restore();   // dấu "!" được vẽ riêng đè lên sương: drawSlashWarnMark()
      return;
    }
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    ctx.save();   // vệt đuôi
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = 0.34 - i * 0.07;
      ctx.fillStyle = '#ff2442';
      ctx.fillRect(cx + o.w * 0.3 + i * 16, cy - 2 + (i % 2 ? -4 : 4), 38, 2.5);
    }
    ctx.restore();
    dfCrescent(cx, cy, o.w, o.h, o.lane === 'low' ? '#f1d9ff' : '#ffe9ee', o.lane === 'low' ? '#a43bff' : '#ff2442');
  }
  function drawDarkForestFx() {   // lớp trước vật cản: đường chém hù dọa (vô hại) + vung chém của Nguyện
    dfSlashFx.forEach(f => {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.save(); ctx.globalAlpha = a;
      if (f.kind === 'scare') dfCrescent(f.x, f.y, 150, 46, '#ffe9ee', '#ff2442');
      else dfCrescent(f.x, f.y, 70 + (1 - a) * 40, 22, '#ffffff', '#ff2442');
      ctx.restore();
    });
  }

  // ---------- Vẽ: vật cản tĩnh ----------
  function drawThornRoot(o) {
    const base = o.y + o.h, seed = (o.seed || 0) * 100;
    ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, base - 2, o.w * 0.55, 6, 0, 0, Math.PI * 2); ctx.fill();   // gốc rễ nằm trên đất
    for (let i = 0; i < 3; i++) {
      const bx = o.x + o.w * (0.2 + 0.3 * i);
      const th = o.h * (0.62 + 0.38 * nightHash(seed + i));
      const lean = (nightHash(seed * 0.5 + i * 7) - 0.5) * o.w * 0.55;
      ctx.strokeStyle = i % 2 ? '#2a1b12' : '#3b2719'; ctx.lineWidth = 9 - i * 1.3;
      ctx.beginPath(); ctx.moveTo(bx, base);
      ctx.bezierCurveTo(bx - lean, base - th * 0.35, bx + lean * 1.2, base - th * 0.65, bx + lean * 0.3, base - th); ctx.stroke();
      ctx.fillStyle = '#7a2230';   // gai nhọn dọc thân
      for (let k = 1; k <= 3; k++) {
        const t = k / 4, px = bx + lean * 0.3 * t * 1.6 * (k % 2 ? 1 : -0.4), py = base - th * t;
        const dir = k % 2 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px + dir * 11, py - 10); ctx.lineTo(px, py + 3); ctx.closePath(); ctx.fill();
      }
      ctx.beginPath(); ctx.moveTo(bx + lean * 0.3 - 4, base - th + 2); ctx.lineTo(bx + lean * 0.3, base - th - 12); ctx.lineTo(bx + lean * 0.3 + 4, base - th + 2); ctx.closePath(); ctx.fill();   // gai đầu ngọn
    }
    ctx.restore();
  }
  function drawBrokenStump(o) {
    const { x, y, w, h } = o, base = y + h;
    ctx.save();
    ctx.fillStyle = '#1a120c';   // chân rễ bè ra
    ctx.beginPath(); ctx.ellipse(x + w / 2, base - 2, w * 0.68, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b2a1c';   // thân gãy nhọn
    ctx.beginPath();
    ctx.moveTo(x, base); ctx.lineTo(x + w * 0.08, y + h * 0.42); ctx.lineTo(x + w * 0.2, y + h * 0.08);
    ctx.lineTo(x + w * 0.36, y + h * 0.28); ctx.lineTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.64, y + h * 0.3);
    ctx.lineTo(x + w * 0.82, y + h * 0.1); ctx.lineTo(x + w * 0.94, y + h * 0.42); ctx.lineTo(x + w, base);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + w * 0.62, y + h * 0.3, w * 0.32, h * 0.7);   // mảng tối bên phải
    ctx.strokeStyle = '#1c130d'; ctx.lineWidth = 1.6;   // vân vỏ cây
    for (let i = 1; i <= 3; i++) { const vx = x + w * (0.18 + i * 0.2); ctx.beginPath(); ctx.moveTo(vx, base - 3); ctx.lineTo(vx + (i % 2 ? 3 : -3), y + h * 0.4); ctx.stroke(); }
    ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.ellipse(x + w * 0.22, base - 6, w * 0.22, 5, 0, 0, Math.PI * 2); ctx.fill();   // rêu
    ctx.fillStyle = '#b06bff'; ctx.globalAlpha = 0.55 + 0.3 * Math.sin(worldTime * 2 + (o.seed || 0) * 9);   // nấm phát sáng
    ctx.beginPath(); ctx.arc(x + w * 0.78, base - 10, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawDarkCanopy(o) {
    const { x, y, w, h } = o, seed = (o.seed || 0) * 100;
    ctx.save();
    ctx.fillStyle = '#1a120c'; ctx.fillRect(x + w - 24, -6, 30, y + h * 0.7 + 6);   // thân cổ thụ vươn lên khỏi màn hình (thuần thị giác)
    ctx.fillStyle = '#2c2016';                                                       // cành khổng lồ vươn ngang
    ctx.beginPath();
    ctx.moveTo(x + w + 6, y); ctx.quadraticCurveTo(x + w * 0.5, y - h * 0.12, x, y + h * 0.32);
    ctx.lineTo(x + 6, y + h * 0.58); ctx.quadraticCurveTo(x + w * 0.5, y + h * 1.04, x + w + 6, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,40,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + w * 0.9, y + h * 0.22); ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.18, x + w * 0.08, y + h * 0.42); ctx.stroke();
    ctx.fillStyle = '#163326';   // cụm lá tối phía trên
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + w * (0.2 + 0.2 * i), y + h * 0.05 + (i % 2) * 5, 10 + nightHash(seed + i) * 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#1f4a33'; ctx.lineWidth = 2;   // dây leo rủ ngắn (không vượt quá đáy hitbox nhiều)
    for (let i = 0; i < 5; i++) {
      const vx = x + w * (0.15 + i * 0.17), vl = 8 + nightHash(seed + i * 3) * 10;
      ctx.beginPath(); ctx.moveTo(vx, y + h * 0.78); ctx.quadraticCurveTo(vx + Math.sin(worldTime * 1.6 + i) * 3, y + h + vl * 0.5, vx, y + h + vl); ctx.stroke();
    }
    ctx.fillStyle = '#b06bff'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(worldTime * 2.4 + seed);
    ctx.beginPath(); ctx.arc(x + w * 0.55, y + h * 0.7, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---------- [DARKFOREST] Bẫy bất ngờ: Bụi gai trồi từ dưới lên · Gốc cây rơi từ trên xuống (không bốc thêm gameRand) ----------
  function updateDfTrap(o, dt) {
    if (state !== 'running') return;
    const dist = o.x - (player.x + player.width);
    if (o.type === 'ambushThorn') {
      if (o.stage === 0 && dist < Math.max(200, speed * 0.48)) {
        o.stage = 1;
        playTone(95, 0.18, 'sawtooth', 0.04);
        burst(o.x + o.w / 2, groundY - 4, 10, true, '#4a3224');
        burst(o.x + o.w / 2, groundY - 6, 4, false, '#b06bff');
      }
      if (o.stage === 1 && o.h < o.targetH) {
        o.h = Math.min(o.targetH, o.h + (o.targetH - 10) / 0.14 * dt);   // trồi lên 48px trong 0,14s
        o.y = groundY - o.h;
      }
      return;
    }
    // fallingLog
    if (o.stage === 0 && dist < Math.max(210, speed * 0.50)) { o.stage = 1; o.vy = 820; }
    if (o.stage === 1 && !o.landed) {
      const targetY = groundY - player.height - 15 - o.h;   // chừa khoảng trống phía dưới để chạy luồn
      o.y = Math.min(targetY, o.y + o.vy * dt);
      if (o.y >= targetY) {
        o.landed = true; o.vy = 0;
        screenShake = Math.max(screenShake, 0.07);
        playTone(70, 0.2, 'sawtooth', 0.045);
        burst(o.x + o.w / 2, o.y + o.h, 6, false, '#6b4a2c');
      }
    }
  }
  function drawAmbushThorn(o) {
    const { x, w } = o, base = o.y + o.h, seed = (o.seed || 0) * 100;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.ellipse(x + w / 2, base - 1, w * 0.62, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (o.stage === 0) {   // mô đất nứt rễ tím sẫm
      ctx.fillStyle = '#2a1736';
      ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + w * 0.5, o.y - 5, x + w, base); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6a2a8a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x + w * 0.2, base - 1); ctx.lineTo(x + w * 0.34, o.y + 3); ctx.lineTo(x + w * 0.46, base - 3); ctx.lineTo(x + w * 0.6, o.y + 2); ctx.lineTo(x + w * 0.78, base - 1); ctx.stroke();
      ctx.fillStyle = '#b06bff'; ctx.globalAlpha = 0.45 + 0.3 * Math.sin(worldTime * 3 + seed);
      ctx.beginPath(); ctx.arc(x + w * 0.5, o.y + 4, 2, 0, Math.PI * 2); ctx.fill();
    } else {   // bụi gai nhọn tím đỏ, dày và sắc hơn thornRoot
      ctx.fillStyle = 'rgba(255, 60, 120, 0.16)';
      ctx.beginPath(); ctx.ellipse(x + w / 2, base - o.h * 0.4, w * 0.62, o.h * 0.6, 0, 0, Math.PI * 2); ctx.fill();   // vầng sáng giả
      for (let i = 0; i < 5; i++) {
        const bx = x + w * (0.1 + 0.2 * i), th = o.h * (0.72 + 0.28 * nightHash(seed + i));
        const lean = (nightHash(seed * 0.5 + i * 7) - 0.5) * w * 0.5;
        ctx.fillStyle = i % 2 ? '#7a1a4a' : '#a12258';
        ctx.beginPath(); ctx.moveTo(bx - 8, base); ctx.quadraticCurveTo(bx - 3 + lean * 0.4, base - th * 0.6, bx + lean, base - th);
        ctx.quadraticCurveTo(bx + 3 + lean * 0.4, base - th * 0.55, bx + 8, base); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff5c8a';
        ctx.beginPath(); ctx.moveTo(bx + lean - 3, base - th + 9); ctx.lineTo(bx + lean, base - th - 3); ctx.lineTo(bx + lean + 3, base - th + 9); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawFallingLog(o) {
    const { x, y, w, h } = o, seed = (o.seed || 0) * 100;
    ctx.save(); ctx.lineCap = 'round';
    if (o.stage === 0) {   // còn ở trên cao: chỉ lấp ló đầu gốc cây + dây leo ở mép trên màn hình
      ctx.strokeStyle = '#1f4a33'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + w * 0.3, -4); ctx.quadraticCurveTo(x + w * 0.3 + Math.sin(worldTime * 2) * 3, 8, x + w * 0.3, 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w * 0.72, -4); ctx.quadraticCurveTo(x + w * 0.72 + Math.sin(worldTime * 2 + 1) * 3, 8, x + w * 0.72, 14); ctx.stroke();
      ctx.fillStyle = '#2c2016'; ctx.fillRect(x + w * 0.12, -24, w * 0.76, 34);
      ctx.fillStyle = '#5a4028'; ctx.beginPath(); ctx.ellipse(x + w * 0.5, 10, w * 0.38, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b06bff'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(worldTime * 2.4 + seed);
      ctx.beginPath(); ctx.arc(x + w * 0.22, 6, 2.6, 0, Math.PI * 2); ctx.fill();
    } else {   // đã rơi: thân gốc cây ngang phủ rêu + nấm tím + dây leo treo từ mép trên giữ ở tầm đầu
      ctx.strokeStyle = '#1f4a33'; ctx.lineWidth = 3.2;
      [0.22, 0.78].forEach((f, i) => {
        const vx = x + w * f;
        ctx.beginPath(); ctx.moveTo(vx, -4); ctx.quadraticCurveTo(vx + Math.sin(worldTime * 1.8 + i * 2) * 3, y * 0.5, vx, y + 8); ctx.stroke();
      });
      ctx.fillStyle = '#3b2a1c'; roundedRect(x, y, w, h, 14); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fillRect(x + w * 0.1, y + h * 0.62, w * 0.8, h * 0.3);
      ctx.strokeStyle = '#1c130d'; ctx.lineWidth = 1.5;
      for (let i = 1; i <= 3; i++) { const ly = y + h * (0.2 + i * 0.2); ctx.beginPath(); ctx.moveTo(x + w * 0.16, ly); ctx.lineTo(x + w * 0.9, ly + (i % 2 ? 2 : -2)); ctx.stroke(); }
      ctx.fillStyle = '#6b4a2c'; ctx.beginPath(); ctx.ellipse(x + 11, y + h / 2, 10, h * 0.42, 0, 0, Math.PI * 2); ctx.fill();   // mặt cắt thân cây
      ctx.strokeStyle = '#4a321e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x + 11, y + h / 2, 6, h * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + 5, w * 0.3, 6, 0, 0, Math.PI * 2); ctx.fill();   // rêu xanh
      ctx.fillStyle = '#b06bff'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(worldTime * 2.4 + seed);
      ctx.beginPath(); ctx.arc(x + w * 0.7, y + h * 0.3, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.42, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawDfTrapWarnMark(o) {   // dấu "!" cảnh báo — vẽ SAU lớp sương (giống slashWave)
    if (o.stage !== 0 || o.knocked || o.x > width || o.x - (player.x + player.width) > speed * 0.65) return;
    const pulse = 0.55 + 0.45 * Math.sin(worldTime * 26);
    const isLog = o.type === 'fallingLog';
    const mx = o.x + o.w / 2, my = isLog ? 44 : o.y - 30;
    ctx.save();
    ctx.globalAlpha = 0.7 + 0.3 * pulse;
    ctx.fillStyle = isLog ? '#ffc21f' : '#ff2442'; ctx.strokeStyle = isLog ? '#ff2442' : '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isLog ? '#c8102e' : '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', mx, my + 1);
    ctx.restore();
  }

  // ===== [SCHOOL] SỰ KIỆN "GIỜ RA CHƠI": 1–3 bạn học chạy lao tới (phải→trái) hoặc vượt từ sau lưng (trái→phải) =====
  const RECESS_NPCS = [
    { id: 'tan', name: 'Tân', src: 'assets/tan.png' },
    { id: 'phat', name: 'Phát', src: 'assets/phat.png' },
    { id: 'trieu', name: 'Triều', src: 'assets/trieu.png' },
    { id: 'toduy', name: 'Tô Duy', src: 'assets/to-duy.png' },
    { id: 'trong', name: 'Trọng "Sét"', src: 'assets/trong-set.png' },
    { id: 'duy', name: 'Duy', src: 'assets/nhan-vat.png' },
    { id: 'tien', name: 'Tiến', src: 'assets/tien.png' },
    { id: 'onghai', name: 'Ông Hai', src: 'assets/ong-hai.png' },
    { id: 'quang', name: 'Quang', src: 'assets/quang.png' },
    { id: 'viet', name: 'Việt', src: 'assets/viet.png' },
    { id: 'nguyen', name: 'Nguyện', src: 'assets/nguyen.png' }
  ];
  const RECESS_RATE = 0.28, RECESS_RTL_WAIT = 0.35, RECESS_LTR_WAIT = 0.65, RECESS_RTL_MULT = 1.45, RECESS_PAD = 0.75;
  const recessSprites = {};
  RECESS_NPCS.forEach(d => {
    const im = new Image();
    im.onerror = () => console.error('Không tải được ảnh NPC Giờ Ra Chơi:', d.src);
    im.src = d.src;
    recessSprites[d.id] = im;
  });

  function updateRecessNpc(o, dt) {
    if (o.wait > 0) { o.wait -= dt; o.runPhase += dt * 4.4; return; }   // đứng chờ cảnh báo, cố định trên màn hình
    if (o.dir < 0) { o.x -= speed * RECESS_RTL_MULT * dt; o.runPhase += dt * speed * RECESS_RTL_MULT * 0.055; }   // lao ngược chiều 1.45x
    else { o.x += o.ltrV * dt; o.runPhase += dt * o.ltrV * 0.055; }                                                // vượt từ sau lưng (px/s trên màn hình)
  }

  // Thử kích hoạt Giờ Ra Chơi. Mọi giá trị random đã được bốc từ gameRand ở addSchoolObstacle → hàm này KHÔNG random.
  // dir: -1 = phải→trái · +1 = trái→phải. Trả về true nếu đã sinh sự kiện.
  function trySpawnRecess(rCnt, rDir, rSpd, rStep, rPick) {
    if (obstacles.some(o => o.type === 'recessNpc')) return false;                         // không bao giờ 2 tốp cùng lúc
    if (obstacles.some(o => o.type === 'trampoline' || o.type === 'schoolToilet')) return false;   // đang có combo Bạt nhún + Nhà vệ sinh
    const count = Math.min(3, 1 + Math.floor(rCnt * 3));
    const dir = rDir < 0.5 ? -1 : 1;
    const step = 38 + 10 * rStep;
    const ltrV = 260 + 60 * rSpd;
    const pool = RECESS_NPCS.slice(), picks = [];
    for (let i = 0; i < count; i++) picks.push(pool.splice(Math.min(pool.length - 1, Math.floor(rPick[i] * pool.length)), 1)[0]);   // không trùng nhau
    const npcs = picks.map((d, i) => {
      const img = recessSprites[d.id];
      const ratio = img && img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0.63;
      const h = player.height, w = h * ratio;
      const x = dir < 0 ? width - w - 6 - i * step : 6 - i * step;   // phải→trái: gọn ở rìa phải · trái→phải: đầu tốp ở x=6, các bạn sau xếp phía sau
      return { x, y: groundY - h, w, h, type: 'recessNpc', who: d.id, name: d.name, dir, recessDir: dir, ltrV, lead: i === 0,
        passed: false, wait: 0, runPhase: i * 1.7, beachNeed: 'jump' };
    });

    // Cân bằng: không để người chơi vừa nhảy tránh NPC lại đáp trúng vật cản tĩnh phía trước.
    const sp = Math.max(speed, 200), px0 = player.x + player.width * 0.75, px1 = player.x + player.width * 0.25;
    const baseWait = dir < 0 ? RECESS_RTL_WAIT : RECESS_LTR_WAIT;
    const span = (count - 1) * step + npcs[0].w * 0.6;
    const leadX = dir < 0 ? npcs[count - 1].x : npcs[0].x + npcs[0].w * 0.7;
    const closeV = dir < 0 ? sp * RECESS_RTL_MULT : ltrV;
    const tFirst = (wt) => wt + Math.max(0, (dir < 0 ? leadX - px0 : px0 - leadX) / closeV);
    const statics = obstacles.filter(o => o.x + o.w > player.x - 10);
    let wait = baseWait, ok = false;
    for (let tries = 0; tries < 6; tries++) {
      const t0 = tFirst(wait) - 0.45, t1 = tFirst(wait) + (span + player.width * 0.5) / closeV + 0.8;   // cửa sổ người chơi đang trên không + hạ cánh
      const hit = statics.find(o => (o.x - px0) / sp < t1 && (o.x + o.w - px1) / sp > t0);
      if (!hit) { ok = true; break; }
      if (dir < 0) return false;                         // xe lao ngược chiều giữ nguyên 0.35s → bỏ sự kiện
      wait += (hit.x + hit.w - px1) / sp - t0 + 0.05;    // trái→phải: kéo dài thời gian cảnh báo cho vật cản trôi qua
      if (wait > 3.4) return false;
    }
    if (!ok) return false;
    npcs.forEach(n => { n.wait = wait; });
    obstacles.push(...npcs);
    recessPad = RECESS_PAD + (wait - baseWait);          // tạm ngưng sinh vật cản tĩnh ≥ 0,75s
    showToast(dir < 0 ? '🔔 GIỜ RA CHƠI! Các bạn lao tới từ bên phải — nhảy qua!' : '🔔 GIỜ RA CHƠI! Có bạn chạy vượt từ phía sau — chuẩn bị nhảy!');
    playTone(988, 0.10, 'sine', 0.04);
    setTimeout(() => playTone(1319, 0.16, 'sine', 0.04), 110);
    return true;
  }

  function drawRecessNpc(o) {
    const { x, y, w, h } = o, img = recessSprites[o.who];
    const waiting = o.wait > 0;
    const bob = o.knocked ? 0 : (waiting ? Math.abs(Math.sin(o.runPhase)) * 1 : Math.abs(Math.sin(o.runPhase)) * 2);   // nhún chân chạy như người chơi
    ctx.save();
    ctx.fillStyle = 'rgba(48, 82, 45, .16)';                                   // bóng đổ dưới đất
    ctx.beginPath(); ctx.ellipse(x + w * 0.48, y + h + 2, w * 0.39, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (img && img.complete && img.naturalWidth > 0) {
      if (o.dir < 0) { ctx.translate(x + w / 2, 0); ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, y + bob, w, h); }   // chạy sang trái → lật ảnh
      else ctx.drawImage(img, x, y + bob, w, h);
    } else {
      ctx.fillStyle = '#c0392b'; roundedRect(x, y, w, h, 8); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.name || '?', x + w / 2, y + h / 2);
    }
    ctx.restore();
    if (waiting && o.lead && !o.knocked) {                                      // cảnh báo: dải đỏ rìa màn hình + dấu "!" nhấp nháy
      const onLeft = o.dir > 0, blinkOn = Math.floor(worldTime * (onLeft ? 12 : 10)) % 2 === 0;
      if (blinkOn) {
        ctx.save();
        const gx = onLeft ? 0 : width, g = ctx.createLinearGradient(gx, 0, onLeft ? 90 : width - 90, 0);
        g.addColorStop(0, 'rgba(229,57,53,.32)'); g.addColorStop(1, 'rgba(229,57,53,0)');
        ctx.fillStyle = g; ctx.fillRect(onLeft ? 0 : width - 90, 0, 90, groundY);
        const cx = Math.max(22, x + w / 2), cy = y - 24, r = onLeft ? 16 : 14;
        ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = `bold ${onLeft ? 22 : 20}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', cx, cy + 1);
        ctx.restore();
      }
    }
  }

  // Bốc đủ số lần gameRand TRƯỚC khi xử lý để Solo 1v1 không lệch seed
  function addSchoolObstacle() {
    const roll = window.gameRand();
    const r1 = window.gameRand(), r2 = window.gameRand(), r3 = window.gameRand(), r4 = window.gameRand();
    const rEv = window.gameRand(), rCnt = window.gameRand(), rDir = window.gameRand(), rSpd = window.gameRand(), rStep = window.gameRand();
    const rPick = [window.gameRand(), window.gameRand(), window.gameRand()];
    const comboPlanned = roll < 0.20;
    let spawnX = width + 28;
    let afterToilet = false;
    let afterJump = false;

    if (obstacles.length) {
      const prev = obstacles.reduce((a, b) => (a.x + a.w > b.x + b.w ? a : b));
      const jumpReach = speed * 0.62;
      let minGap = 155 + speed * 0.14;

      if (prev.type === 'schoolToilet') {
        minGap = Math.max(250, speed * 0.48 + 100);
        afterToilet = true;
      }
      if (prev.beachNeed === 'jump') {
        afterJump = true;
        minGap = Math.max(minGap, jumpReach + 80);
      }
      if (prev.beachNeed === 'stay') {
        minGap = Math.max(minGap, speed * 0.34 + 95);
      }
      if (comboPlanned) {
        minGap = Math.max(minGap + 65, prev.beachNeed === 'jump' ? jumpReach + 125 : 220 + speed * 0.18);
      }
      spawnX = Math.max(spawnX, prev.x + prev.w + minGap);
    }

    if (!comboPlanned && rEv < RECESS_RATE && trySpawnRecess(rCnt, rDir, rSpd, rStep, rPick)) return;

    if (comboPlanned) {
      const tramp = { x: spawnX, y: groundY - 22, w: 74, h: 22, type: 'trampoline', passed: true, bounceAnim: 0, bounceCool: 0 };
      const gapToToilet = Math.round(Math.max(96, speed * 0.30 - 38));
      const toilet = { x: tramp.x + tramp.w + gapToToilet, y: groundY - 155, w: 105, h: 155, type: 'schoolToilet', passed: false };
      obstacles.push(tramp, toilet);
      recessPad = Math.max(recessPad, 0.38 + Math.max(0, (speed - 450) / 950));
      return;
    }

    if (roll < 0.50) {
      const who = r1 < 0.5 ? 'buibang' : 'duongtao';
      const lines = SCHOOL_CAMEOS[who].lines;
      const cimg = schoolCameoSprites[who];
      const cratio = cimg && cimg.naturalWidth && cimg.naturalHeight ? cimg.naturalWidth / cimg.naturalHeight : 0.63;
      const ch = player.height, cw = ch * cratio;
      obstacles.push({ x: spawnX, y: groundY - ch, w: cw, h: ch, type: 'cameo', who, line: lines[r2 < 0.5 ? 0 : 1], passed: false, beachNeed: 'jump' });
      return;
    }

    if (r1 < 0.5) {
      obstacles.push({ x: spawnX, y: groundY - 58, w: 72, h: 58, type: 'desk', passed: false, beachNeed: 'jump' });
    } else {
      const h = 40 + 12 * r2, w = h * 0.85;
      const lane = (afterToilet || afterJump || r3 < 0.5) ? 'low' : 'high';
      const y = lane === 'low'
        ? groundY - h - (36 + 12 * r4)
        : groundY - player.height - h - (18 + 20 * r4);
      obstacles.push({
        x: spawnX, y, w, h, type: 'schoolBag', lane, passed: false,
        beachNeed: lane === 'low' ? 'jump' : 'stay',
        bobOffset: r4 * 6.28, bobSpeed: 1.2 + r2,
        colorIdx: Math.floor(r2 * SCHOOL_BAG_COLORS.length) % SCHOOL_BAG_COLORS.length
      });
    }
  }

  // [MESSI] bốc đúng 1 lần gameRand; < 0.20 → sinh 1 xe buýt thường (không nightBus, tốc độ 1.0×)
  function messiTrySpawnBus() {
    if (window.gameRand() >= (window.PetSystem?.hasSting?.() ? 0.20 : 0.175)) return false;   // V28.3: Lon Sting +2,5% xe buýt (17,5% → 20%) — vẫn tiêu thụ đúng 1 lần gameRand như cũ (không lệch seed Solo)
    const spawnX = width + 28;
    const h = clamp(height * vfxRandom(0.34, 0.42), 72, 118);   // vfxRandom: không tiêu thụ seed gameRand
    const ratio = busSprite.naturalWidth && busSprite.naturalHeight ? busSprite.naturalWidth / busSprite.naturalHeight : 1.42;
    const w = h * ratio;
    const margin = 110;
    const blocked =
      waterPits.some(p => spawnX < p.x + p.w + margin && spawnX + w > p.x - margin) ||
      platforms.some(p => spawnX < p.x + p.w + Math.max(64, p.noGround ? 110 : 0) && spawnX + w > p.x - Math.max(64, p.noGround ? 110 : 0)) ||
      obstacles.some(o => (o.type === 'recessNpc' || o.type === 'scaffold' || o.type === 'trampoline' || o.type === 'schoolToilet' || o.type === 'bus' || o.x + o.w > spawnX - margin) && spawnX < o.x + o.w + margin && spawnX + w > o.x - margin);
    if (blocked) return false;   // không an toàn → để luồng sinh vật cản thường xử lý
    obstacles.push({ x: spawnX, y: groundY - h, w, h, type: 'bus', passed: false });
    return true;
  }
  // [BÙA MAY MẮN] Hóa giải bẫy map & xóa vật cản cứng Lv4 (chỉ dùng Math.random(), không lệch seed Solo 1v1)
  function applyCharmWard(o, isPit) {
    if (!o || o.charmChecked) return;
    const charm = window.PetSystem?.charmWard?.();
    if (!charm) return;
    o.charmChecked = true;

    // Lv4: xóa thẳng Tường sau giàn giáo đôi & Nhà vệ sinh học sinh (+25 Coin ở chế độ thường)
    if (!isPit && charm.clearHard && (o.type === 'schoolToilet' || (o.type === 'wall' && o.cityWall === true))) {
      const i = obstacles.indexOf(o);
      if (i >= 0) obstacles.splice(i, 1);
      if (!bossMode) {
        coinBalance += 25;
        runCoins += 25;
        saveEconomy();
        phatPopup('+25 🪙', '#ffe27a', o.x + o.w / 2, o.y);
      }
      burst(o.x + o.w / 2, o.y + o.h / 2, 12, false, '#ffd34d');
      return;
    }

    if (!(charm.ward > 0 && Math.random() < charm.ward)) return;
    let ok = false;
    if (!isPit && o.type === 'beachSign' && (o.variant === 'mystery' || o.variant === 'mid')) {
      o.variant = 'hang';
      o.y = o.highY;
      o.beachNeed = 'stay';
      o.label = 'MAY MẮN!';
      ok = true;
    } else if (!isPit && o.type === 'mountainEagle' && o.isDiver === true) {
      o.isDiver = false;
      o.beachNeed = 'stay';
      ok = true;
    } else if (!isPit && o.type === 'bus' && o.nightBus === true) {
      o.nightBus = false;
      o.wait = 0;
      ok = true;
    } else if (isPit && o.hasBridge && !o.bridgeSafe) {
      o.bridgeSafe = true;
      ok = true;
    }
    if (ok) {
      phatPopup('🍀 MAY MẮN!', '#7dff9b', o.x + o.w / 2, (isPit ? groundY : o.y) - 10);
      burst(o.x + o.w / 2, isPit ? groundY - 4 : o.y + o.h / 2, 10, false, '#ffd34d');
    }
  }
  function addObstacle() {
    // [L4] Sò Nui 7 Màu: 1% mỗi lần sinh vật cản (không Boss/Racing). Dùng gameRand để đồng bộ Solo 1v1.
    const rainbowRoll = window.gameRand(), rainbowDur = window.gameRand();
    if (!bossMode && !racingMode && rainbowRoll < (window.PetSystem?.rainbowRate?.() || 0.01)) {   // [BÙA MAY MẮN] 1% mặc định · Bùa: 2,5% / 3,2% / 4,0% / 5,0%
      const sx = width + 28, sw = 28;   // [BAG] bịch đứng 28x38
      // Cách xa vật cản khác ít nhất 100px
      const clear = ![...obstacles, ...waterPits, ...rainbowItems].some(o => o.x < sx + sw + 100 && o.x + o.w > sx - 100);
      if (clear) {
        rainbowItems.push({ x: sx, y: groundY - 46 - 19, w: sw, h: 38, dur: 5 + rainbowDur * 15, phase: vfxRandom(0, 6.28) });
        return;
      }
    }
    // [MESSI] Nội tại: +17,5% xe buýt thường (City ngày giữ nguyên 28% sẵn có; tắt ở chuyến nối tiếp; không đụng seed của nhân vật khác)
    if (selectedCharacter === 'messi' && !bossMode && !racingMode && !(cityMode && !cityNight) && !messiChainUsed && messiTrySpawnBus()) return;
    if (beachMode) { addBeachObstacle(); return; }
    if (cityNight) { addNightObstacle(); return; }   // [GĐ1]
    if (villageMode) { addVillageObstacle(); return; }   // [GĐ2]
    if (ericaMode) { addEricaObstacle(); return; }   // [ERICA]
    if (darkForestMode) { addDarkForestObstacle(); return; }   // [DARKFOREST]
    if (schoolMode) { addSchoolObstacle(); return; }     // [SCHOOL]
    const cityDay = cityMode && !cityNight;
    const jumpDist = speed * 0.62;   // quãng bay 1 cú nhảy, co giãn theo tốc độ
    // City ngày: vật cản mới phải cách vật cản / giàn giáo cuối cùng đủ để tiếp đất và nhảy tiếp.
    let minSafeX = width + 28;
    if (cityDay) {
      const lastHazard = [...obstacles.filter(o => !o.ignored), ...platforms]
        .reduce((a, b) => (!a || b.x + b.w > a.x + a.w) ? b : a, null);
      if (lastHazard) {
        const gap = speed < 420   // mới vào City: nới khoảng cách
          ? Math.max(lastHazard.type === 'bus' || lastHazard.type === 'wall' ? 210 : 155, jumpDist * 0.55)
          : Math.max(125, jumpDist * 0.36);
        minSafeX = Math.max(minSafeX, lastHazard.x + lastHazard.w + gap);
      }
    }
    const spawnX = minSafeX;
    const nearScaffold = (x, w, margin = 68) => platforms.some(p => {
      const m = p.noGround ? Math.max(margin, 110) : margin;   // giàn giáo đơn có thùng: chừa thêm khoảng trống dưới đất
      const before = cityDay ? Math.max(m, jumpDist * 0.38) : m;   // đường lấy đà trước giàn giáo
      const after = cityDay ? Math.max(m, jumpDist * 0.45) : m;    // khoảng tiếp đất sau giàn giáo
      return x < p.x + p.w + after && x + w > p.x - before;
    }) || obstacles.some(o => {
      if (o.type === 'wall') {   // chặn cả trước lẫn sau tường giàn giáo đôi (kể cả lon bia treo cao)
        return cityDay
          ? x < o.x + o.w + jumpDist * 0.62 && x + w > o.x - jumpDist * 0.45
          : x < o.x + o.w + 220 && x + w > o.x - margin;
      }
      return cityDay && o.type === 'bus' && x < o.x + o.w + Math.max(margin, jumpDist * 0.45) && x + w > o.x;   // tiếp đất sau xe buýt
    });

    // City: increase bus frequency, but keep each bus separate from scaffold routes.
    if (cityMode && window.gameRand() < 0.28) {
      const h = clamp(height * random(0.34, 0.42), 72, 118);
      const ratio = busSprite.naturalWidth && busSprite.naturalHeight
        ? busSprite.naturalWidth / busSprite.naturalHeight : 1.42;
      const w = h * ratio;
      const earlyCity = cityDay && speed < 420;
      const busX = earlyCity ? Math.max(spawnX, width + 90) : spawnX;
      if (!nearScaffold(busX, w, earlyCity ? 90 : 64)) {
        obstacles.push({ x: busX, y: groundY - h, w, h, type: 'bus', passed: false });
      }
      return;
    }

    const roll = window.gameRand();
    // Floating cans now also appear in City as independent obstacles.
    const canChance = cityMode ? 0.40 : overheadChance;
    if (roll < canChance) {
      const h = random(45, 62);
      const w = h * random(0.68, 0.84);
      const lane = window.gameRand() < (cityMode ? 0.65 : 0.5) ? 'low' : 'high';
      // V26.7: đầu trận (tốc độ < 440, ngoài City) lon 'low' hạ thấp để đủ lực nhảy qua, lon 'high' nâng cao để luồn dưới không chạm đầu
      const earlyCan = !cityMode && speed < 440;
      const y = lane === 'low'
        ? groundY - player.height - h * (earlyCan ? random(0.08, 0.18) : cityMode ? random(0.14, 0.26) : random(0.18, 0.35))
        : groundY - player.height - h - (earlyCan ? random(26, 42) : cityMode ? random(16, 30) : random(8, 30));
      // Bốc dao động TRƯỚC khi xét chặn: số lần gameRand không phụ thuộc tốc độ từng máy (Solo 1v1).
      const bobOffset = random(0, 6.28), bobSpeed = random(1.1, 2.2);
      if (!cityMode || !nearScaffold(spawnX, w, 66)) {
        obstacles.push({ x: spawnX, y, w, h, type: 'can', lane, passed: false, bobOffset, bobSpeed });
      }
      return;
    }

    // City wall obstacles are created only by the occasional scaffold-combo route.
    const rollGround = window.gameRand();
    let type = cityMode ? 'crate' : 'cactus';
    if (!cityMode) {
      if (rollGround < 0.22) type = 'double';
      else if (rollGround < 0.43) type = 'crate';
      else if (rollGround < 0.61) type = 'tall';
    }
    const scale = random(0.9, 1.15);
    const w = type === 'double' ? 44 : type === 'crate' ? (cityMode ? 38 : 34) : type === 'tall' ? 30 : 23;
    const h = type === 'crate' ? (cityMode ? 40 : 35) : type === 'double' ? 48 : type === 'tall' ? random(66, 80) : 42;
    const finalW = w * scale;
    if (cityMode && nearScaffold(spawnX, finalW)) return;
    obstacles.push({ x: spawnX, y: groundY - h * scale, w: finalW, h: h * scale, type, passed: false, scale });
  }

  // V17: giàn giáo ở map City giảm mạnh ~80% (khoảng cách giữa hai cụm giàn giáo dài gấp ~8 lần).
  const CITY_SCAFFOLD_GAP_MULT = 4;
  // V17: bia, thùng, xe buýt xuất hiện nhiều hơn ~40% (khoảng chờ giữa hai vật cản ngắn lại).
  const CITY_OBSTACLE_RATE = 1.3;
  function cityGroundGap() {
    // Faster scrolling needs a longer ground segment so the player can fall off a deck,
    // touch down, and still have room to jump onto the next one.
    return (random(235, 295) + Math.max(0, speed - 231) * 0.24) * CITY_SCAFFOLD_GAP_MULT;
  }

  // =====================================================================
  // [ERICA] MAP 9 — ERICA FIELD (Cánh đồng hoa thạch nam trên núi Alpine)
  // Vật cản: ericaBush (Bụi Erica có gai - nhảy) · alpineFence (Hàng rào gỗ - nhảy) · mountainEagle (Chim ưng núi - luồn)
  // Easter Egg trên sườn đồi hoa: ~60% bình thường · ~25% "ERICA FIELD" · ~12% "TTCT" · ~3% "TUYẾT"
  // =====================================================================

  function enterErica(first = true) {
    ericaMode = true;
    ericaPad = 0; ericaBgMarch = null;   // [ERICA] reset sự kiện Hành Quân
    darkForestMode = false; dfReset();
    schoolMode = false; schoolRings = []; recessPad = 0;
    cityMode = false; cityNight = false;
    beachMode = false; beachSunset = false;
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];
    waterPits = [];
    if (first) { cityElapsed = 0; speed = 265; }
    obstacles = [];
    platforms = [];
    groundPlatform = null;
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
    lightningStrikes = [];
    lightningStrikeTimer = 0;

    // Bốc thăm Easter Egg bằng window.gameRand() (đúng 1 lần gọi để đồng bộ Solo 1v1)
    const eggRoll = window.gameRand();
    if (eggRoll < 0.60) ericaEgg = '';
    else if (eggRoll < 0.85) ericaEgg = 'ERICA FIELD';
    else if (eggRoll < 0.97) ericaEgg = 'TTCT';
    else ericaEgg = 'TUYẾT';

    ericaEggX = width * 1.35; // V27.3: xuất phát xa hơn bên phải
    ericaPetals = [];
    const petalCount = ericaEgg === 'TUYẾT' ? 28 : 18;
    for (let i = 0; i < petalCount; i++) {
      ericaPetals.push({
        x: vfxRandom(0, width),
        y: vfxRandom(20, groundY - 10),
        vx: vfxRandom(-45, -18),
        vy: vfxRandom(8, 24),
        size: vfxRandom(2.2, 4.5),
        phase: vfxRandom(0, 6.28),
        snow: ericaEgg === 'TUYẾT' && i % 2 === 0
      });
    }

    showToast(first
      ? 'MAP ERICA FIELD! Cánh đồng hoa thạch nam trên núi — nhảy qua bụi gai & hàng rào gỗ, luồn dưới chim ưng núi!'
      : 'CHUYỂN MAP: ERICA FIELD! Cánh đồng hoa tím hồng trên sườn núi.');
    playTone(523, 0.12, 'triangle', 0.035);
    setTimeout(() => playTone(659, 0.14, 'triangle', 0.035), 90);
  }
  function playEricaMarchDrums() {
    // 3 nhịp trống dậm đặc trưng cuối câu hát bài Erika: "thình - thình - thình"
    [0, 170, 340].forEach((delay) => {
      setTimeout(() => {
        playTone(95, 0.13, 'triangle', 0.065);
        playTone(58, 0.16, 'sine', 0.075);
      }, delay);
    });
  }

  function playMarchWhistleAndDrums() {
    // Còi chỉ huy 2 nhịp, nối tiếp 3 nhịp trống dậm
    playTone(2850, 0.11, 'square', 0.022); playTone(2920, 0.11, 'sine', 0.03);
    setTimeout(() => { playTone(2900, 0.26, 'square', 0.022); playTone(3050, 0.26, 'sine', 0.03); }, 150);
    [440, 610, 780].forEach((delay) => {
      setTimeout(() => { playTone(95, 0.13, 'triangle', 0.065); playTone(58, 0.16, 'sine', 0.075); }, delay);
    });
  }

  function drawMarchFlag(px, handY) {
    const poleTop = handY - 48;
    const fw = 34, fh = 21;
    ctx.save();

    // Cán cờ gỗ tối màu & chóp nhọn vàng đồng
    ctx.strokeStyle = '#4a2e16';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, handY + 14);
    ctx.lineTo(px, poleTop);
    ctx.stroke();

    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(px - 3, poleTop);
    ctx.lineTo(px, poleTop - 7);
    ctx.lineTo(px + 3, poleTop);
    ctx.closePath();
    ctx.fill();

    // Lá cờ đỏ thẫm nguyên khối, mép lượn theo gió (không còn sọc đen-trắng).
    ctx.beginPath();
    ctx.moveTo(px + 1, poleTop);
    for (let i = 0; i <= fw; i += 2) {
      const wave = Math.sin(worldTime * 7.5 + i * 0.26) * 2.5 * (i / fw);
      ctx.lineTo(px + 1 + i, poleTop + wave);
    }
    for (let i = fw; i >= 0; i -= 2) {
      const wave = Math.sin(worldTime * 7.5 + i * 0.26) * 2.5 * (i / fw);
      ctx.lineTo(px + 1 + i, poleTop + fh + wave);
    }
    ctx.closePath();
    ctx.fillStyle = '#9f1728';
    ctx.fill();

    // Vòng tròn trắng kem ở giữa lá cờ
    const cx = px + 1 + fw * 0.48;
    const cy = poleTop + fh * 0.5 + Math.sin(worldTime * 7.5 + fw * 0.13) * 1.2;
    const r = 6.8;
    ctx.fillStyle = '#fff9db';
    ctx.strokeStyle = '#f1e7c7';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Biểu tượng bên trong vòng tròn: Bông hoa Erica tím hồng 5 cánh
    ctx.fillStyle = '#d63384';
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 2.7, cy + Math.sin(a) * 2.7, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fcc419';
    ctx.beginPath();
    ctx.arc(cx, cy, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // [ERICA] Sự kiện Hành Quân: nhận diện vật thể đoàn quân (đi Trái → Phải trên màn hình)
  const isEricaMarch = (o) => o.type === 'ericaMarchSoldier' || o.type === 'ericaMarchTank';

  // [ERICA] Chuyển động Hành Quân — KHÔNG random (mọi giá trị đã bốc từ gameRand ở addEricaObstacle)
  function updateEricaMarch(o, dt) {
    if (o.type === 'ericaMarchSoldier') {
      if (o.wait > 0) { o.wait -= dt; return; }          // đứng chờ cảnh báo ở rìa trái
      o.x += 235 * dt;
      o.stepPhase += dt * 11;
      return;
    }
    // ericaMarchTank: chạy thẳng một mạch từ trái sang phải (không dừng giữa đường) cho tới khi ra khỏi mép phải
    if (o.wait > 0) { o.wait -= dt; return; }
    o.x += 340 * dt;
    if (!o.knocked && vfxRandom(0, 1) < dt * 10) burst(o.x + 10, o.y + 8, 1, true, '#8f8f8f');   // khói ống xả nhẹ (hiệu ứng → vfxRandom)
  }

  // [ERICA] Chim ưng bổ nhào: 0 = bay tầng cao (chờ) · 1 = lao chéo xuống · 2 = lướt sát đất (nhảy qua) — KHÔNG random
  function updateEagleDive(o, dt) {
    if (state !== 'running') return;
    if (o.diveState === 0 && o.x - (player.x + player.width) < Math.max(240, speed * 0.55)) {
      o.diveState = 1;
      playTone(880, 0.12, 'sawtooth', 0.03);   // tiếng rít gió
    }
    if (o.diveState === 1) {
      const targetY = groundY - o.h - 4;
      o.y += 580 * dt;
      if (o.y >= targetY) { o.y = targetY; o.diveState = 2; }
    }
  }

  function addEricaObstacle() {
    // [HÀNH QUÂN] Bốc cố định 4 lần window.gameRand() ngay đầu hàm (luôn bốc, kể cả khi không kích hoạt) để đồng bộ Solo 1v1
    const rEv = window.gameRand(), rType = window.gameRand(), rCnt = window.gameRand(), rBg = window.gameRand();
    // Bốc đủ 4 lần window.gameRand() TRƯỚC khi xử lý để đồng bộ Solo 1v1
    const roll = window.gameRand();
    const r1 = window.gameRand(), r2 = window.gameRand(), r3 = window.gameRand();

    // Đoàn hành quân mini ở hậu cảnh (thuần thị giác)
    if (rBg < 0.28 && !ericaBgMarch) ericaBgMarch = { x: -130, speed: 34 };

    // Sự kiện Hành Quân (~35%) — không kích hoạt khi trên đường đã có đoàn hành quân
    if (rEv < 0.35 && !obstacles.some(o => o.type === 'ericaMarchSoldier' || o.type === 'ericaMarchTank')) {
      // [CHỐNG BẪY CHẾT] Xóa vật cản tĩnh (không phải đoàn hành quân) trong vùng 260px phía trước người chơi
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        if (!isEricaMarch(o) && o.x + o.w > player.x - 10 && o.x < player.x + 260) obstacles.splice(i, 1);
      }
      if (rType < 0.58) {
        // Biến thể A: Tiểu đội Duy Quân đội vác cờ hành quân (Trái → Phải)
        const count = rCnt < 0.5 ? 2 : 3;
        for (let i = 0; i < count; i++) {
          obstacles.push({
            x: 12 - i * 44, y: groundY - player.height, w: player.width, h: player.height,
            type: 'ericaMarchSoldier', passed: false, wait: 1.15, hasFlag: i === 0,
            stepPhase: i * 1.5, beachNeed: 'jump'
          });
        }
        playMarchWhistleAndDrums();
        ericaPad = 1.8;
        showToast('🥁 HÀNH QUÂN! Tiểu đội Duy Quân đội vác cờ tiến lên từ phía sau — chuẩn bị nhảy!');
      } else {
        // Biến thể B: Xe tăng Boss hành quân chạy thẳng một mạch (không dừng giữa đường).
        obstacles.push({
          x: -150, y: groundY - 68, w: 138, h: 68, type: 'ericaMarchTank', passed: false,
          wait: 1.25, beachNeed: 'jump'
        });
        playMarchWhistleAndDrums();
        ericaPad = 1.8;
        showToast('🥁 XE TĂNG HÀNH QUÂN! Xe tăng lao tới từ phía sau — chuẩn bị nhảy!');
      }
      return;
    }

    // Phân bố: ~38% Bụi Erica có gai (nhảy) · ~34% Hàng rào trang trại gỗ (nhảy) · ~28% Chim ưng núi (chạy luồn)
    const kind = roll < 0.38 ? 'ericaBush' : roll < 0.72 ? 'alpineFence' : 'mountainEagle';
    const isDiver = kind === 'mountainEagle' && r3 < 0.45;   // dùng r3 đã bốc sẵn: ~45% chim bổ nhào (nhảy), 55% bay thẳng tầng cao (luồn)
    const need = kind === 'mountainEagle' && !isDiver ? 'stay' : 'jump';

    let spawnX = width + 28;
    if (obstacles.length) {
      const prev = obstacles.reduce((a, b) => (a.x + a.w > b.x + b.w ? a : b));
      let minGap = 195 + speed * 0.22;
      if (isDiver && prev.beachNeed === 'jump') minGap = Math.max(minGap, speed * 0.55 + 190);   // chim bổ nhào sau vật cản nhảy: chừa quãng tiếp đất như chim bay thẳng
      // Nhảy qua bụi gai/hàng rào xong phải đủ quãng tiếp đất rồi mới chui dưới chim ưng
      if (need === 'stay' && prev.beachNeed === 'jump') minGap = Math.max(minGap, speed * 0.55 + 190);
      // Vừa luồn dưới chim ưng xong mới tới bụi gai/hàng rào
      else if (need === 'jump' && prev.beachNeed === 'stay') minGap = Math.max(minGap, 235 + speed * 0.2);
      // Hai vật cản nhảy liên tiếp: đảm bảo đủ đà nhảy cú thứ 2
      else if (need === 'jump' && prev.beachNeed === 'jump') minGap = Math.max(minGap, speed * 0.45 + 150);
      spawnX = Math.max(spawnX, prev.x + prev.w + minGap);
    }

    if (kind === 'ericaBush') {
      const w = 64 + 22 * r1, h = 46 + 12 * r2;
      obstacles.push({
        x: spawnX, y: groundY - h, w, h,
        type: 'ericaBush', passed: false, beachNeed: 'jump', seed: r3
      });
    } else if (kind === 'alpineFence') {
      const w = 78 + 24 * r1, h = 50 + 10 * r2;
      obstacles.push({
        x: spawnX, y: groundY - h, w, h,
        type: 'alpineFence', passed: false, beachNeed: 'jump', seed: r3
      });
    } else {
      const w = 76, h = 36;
      const y = groundY - player.height - 15 - h; // cao hơn đầu 15px: chạy luồn an toàn, nhảy lên là đụng
      obstacles.push({
        x: spawnX, y, w, h,
        type: 'mountainEagle', lane: 'high', passed: false, beachNeed: isDiver ? 'jump' : 'stay', phase: r2 * 6.28,
        isDiver, diveState: 0
      });
    }
  }
  // Vẽ một cụm hoa Erica carnea (cành vươn lên + chùm hoa chuông tím hồng rủ nhẹ)
  function drawEricaCluster(cx, cy, scale, seed) {
    if (gfxQuality === 'low') return;   // [GFX] low: bỏ cụm hoa
    const h = 15 * scale;
    // Thân cành xanh rêu sẫm
    ctx.strokeStyle = '#2d4f2e';
    ctx.lineWidth = Math.max(1.2, 1.8 * scale);
    ctx.lineCap = 'round';
    for (let b = -1; b <= 1; b++) {
      const lean = b * 4.5 * scale + (nightHash(seed + b * 7) - 0.5) * 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + lean * 0.5, cy - h * 0.5, cx + lean, cy - h * (0.85 + 0.15 * nightHash(seed + b)));
      ctx.stroke();

      // Chuỗi hoa chuông nhỏ dọc ngọn cành
      const tipX = cx + lean, tipY = cy - h * 0.85;
      for (let f = 0; f < 4; f++) {
        const t = f / 4;
        const fx = cx + lean * (0.45 + t * 0.55) + (f % 2 ? 1.8 : -1.8) * scale;
        const fy = cy - h * (0.38 + t * 0.52);
        ctx.fillStyle = f === 3 ? '#ff9ecd' : (nightHash(seed + f * 11) < 0.5 ? '#df4e8f' : '#b83270');
        ctx.beginPath();
        ctx.ellipse(fx, fy, 2.3 * scale, 1.5 * scale, (f % 2 ? 0.35 : -0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      // Đỉnh nụ sáng
      ctx.fillStyle = '#ffc4e1';
      ctx.beginPath();
      ctx.arc(tipX, tipY - 1.2 * scale, 1.4 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Vẽ chữ khuyết trên thảm hoa (Easter Egg: ERICA FIELD / TTCT / TUYẾT)
  function drawEricaHillText(hillTopY, hillH) {
    if (!ericaEgg) return;
    const textY = hillTopY + hillH * 0.52;
    const fs = clamp(hillH * 0.42, 18, 34);
    ctx.save();
    ctx.font = `900 ${Math.round(fs)}px "Trebuchet MS", "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    // Chữ khắc nổi 3D: bóng tối sát mép trên tạo cảm giác thảm hoa che bóng xuống đất.
    ctx.strokeStyle = '#3d2817';
    ctx.lineWidth = fs * 0.38;
    ctx.lineJoin = 'round';
    ctx.strokeText(ericaEgg, ericaEggX, textY - 2.5);

    // Nền đất nâu vàng ấm, có độ dày rõ ràng.
    ctx.fillStyle = '#a87f5b';
    ctx.fillText(ericaEgg, ericaEggX, textY);

    // Viền nụ hoa/cỏ sáng mờ ôm sát mép chữ.
    ctx.strokeStyle = 'rgba(255, 224, 240, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.strokeText(ericaEgg, ericaEggX, textY);
    ctx.restore();
  }

  function drawEricaBackground() {
    const scroll = state === 'running' ? worldDistance : worldTime * 25;

    // 1. Bầu trời vùng cao nguyên châu Âu (xanh trong -> vàng nhạt chân trời)
    const sky = bgLinear('ericaSky', 0, 0, 0, groundY, [[0, '#5aa9e6'], [0.58, '#b8e0f6'], [1, '#f4ebd9']]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Mặt trời vùng núi & mây trôi
    const sx = width * 0.8, sy = height * 0.16, sr = Math.min(26, height * 0.09);
    const halo = bgRadial('ericaHalo', sx, sy, sr * 0.3, sx, sy, sr * 2.8, [[0, 'rgba(255, 246, 200, 0.75)'], [1, 'rgba(255, 246, 200, 0)']]);
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(sx, sy, sr * 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    clouds.forEach(c => drawCloud(c.x, c.y, c.scale * 0.9));

    // 2. Dãy núi đá Alps phủ tuyết (lớp xa)
    const mPeriod = 320, mScroll = (scroll * 0.08) % mPeriod;
    ctx.fillStyle = '#738ca6';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let i = -1; i < Math.ceil(width / mPeriod) + 2; i++) {
      const bx = i * mPeriod - mScroll;
      const peakH = height * (0.44 + (i % 2 ? 0.08 : 0));
      ctx.lineTo(bx, groundY - height * 0.22);
      ctx.lineTo(bx + mPeriod * 0.48, groundY - peakH);
      ctx.lineTo(bx + mPeriod, groundY - height * 0.24);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // Chỏm tuyết trắng trên đỉnh núi xa
    ctx.fillStyle = '#f4f8fc';
    for (let i = -1; i < Math.ceil(width / mPeriod) + 2; i++) {
      const bx = i * mPeriod - mScroll;
      const peakX = bx + mPeriod * 0.48;
      const peakY = groundY - height * (0.44 + (i % 2 ? 0.08 : 0));
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX - 44, peakY + 34);
      ctx.lineTo(peakX - 18, peakY + 26);
      ctx.lineTo(peakX, peakY + 38);
      ctx.lineTo(peakX + 20, peakY + 25);
      ctx.lineTo(peakX + 46, peakY + 35);
      ctx.closePath();
      ctx.fill();
    }

    // Dãy núi rừng thông lớp trung
    const fPeriod = 240, fScroll = (scroll * 0.16) % fPeriod;
    ctx.fillStyle = '#4e6e68';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width + 30; x += 30) {
      const wy = groundY - height * 0.24 - Math.sin((x + fScroll) * 0.015) * 14 - Math.cos((x + fScroll) * 0.032) * 7;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // 3. Sườn đồi hoa Erica carnea (tím hồng rực rỡ)
    const hillTop = groundY - Math.max(58, height * 0.21);
    const hillGrad = bgLinear('ericaHill', 0, hillTop, 0, groundY, [[0, '#6a994e'], [0.35, '#8a4f7d'], [1, '#587d42']]);
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, hillTop + 6);
    for (let x = 0; x <= width + 24; x += 24) {
      const hy = hillTop + Math.sin((x + scroll * 0.45) * 0.018) * 6;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(width, groundY);
    ctx.lineTo(0, groundY);
    ctx.closePath();
    ctx.fill();

    // Vẽ chữ Easter Egg khuyết hoa trên sườn đồi (nếu có)
    drawEricaHillText(hillTop, groundY - hillTop);

    // Phủ các cụm hoa Erica carnea trôi theo sườn đồi (tránh đè lên vùng chữ Easter Egg)
    const cellW = 36;
    const hillScroll = scroll * 0.45;
    const firstCol = Math.floor(hillScroll / cellW) - 1;
    const lastCol = firstCol + Math.ceil(width / cellW) + 3;
    // Đo chiều rộng chữ thật (cùng font với drawEricaHillText) + khung dọc của chữ
    const eggH = groundY - hillTop;
    const eggFs = clamp(eggH * 0.42, 18, 34);
    const eggTextY = hillTop + eggH * 0.52;
    let eggHalfW = 0;
    if (ericaEgg) {
      ctx.save();
      ctx.font = `900 ${Math.round(eggFs)}px "Trebuchet MS", "Arial Black", sans-serif`;
      eggHalfW = ctx.measureText(ericaEgg).width * 0.5 + 14;
      ctx.restore();
    }

    for (let col = firstCol; col <= lastCol; col++) {
      const cxBase = col * cellW - hillScroll;
      for (let row = 0; row < (gfxQuality === 'medium' ? 1 : 3); row++) {
        const seed = col * 31 + row * 17;
        const cx = cxBase + (nightHash(seed) - 0.5) * 18;
        const cy = hillTop + 14 + row * ((groundY - hillTop - 18) / 2.6) + (nightHash(seed + 3) - 0.5) * 6;
        // Chỉ bỏ cụm hoa nằm trong khung chữ; hoa ở đỉnh và chân đồi vẫn được vẽ
        if (ericaEgg && Math.abs(cx - ericaEggX) < eggHalfW && cy > eggTextY - eggFs * 0.55 && cy < eggTextY + eggFs * 0.55 + 26) continue;
        drawEricaCluster(cx, cy, 0.72 + nightHash(seed + 5) * 0.35, seed);
      }
    }

    // Đoàn hành quân mini ở hậu cảnh trên sườn đồi hoa (thu nhỏ 0.36×, mờ nhẹ)
    if (ericaBgMarch) {
      const baseY = hillTop + (groundY - hillTop) * 0.62;
      const sw = player.width, sh = player.height, gap = 70;
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.translate(ericaBgMarch.x, baseY);
      ctx.scale(0.36, 0.36);
      // Xe tăng mini dẫn đầu ở bên phải; tiểu đội ba lính theo sau bên trái.
      ctx.save();
      ctx.translate(42, -68);
      drawEricaTankBody(138, 68);
      ctx.restore();
      for (let i = 2; i >= 0; i--) {
        const sx = -100 - i * gap;
        const bob = Math.abs(Math.sin(worldTime * 7 + i * 1.5)) * 3;
        if (duyQuanDoiSprite.complete && duyQuanDoiSprite.naturalWidth > 0) {
          const rw = sh * (duyQuanDoiSprite.naturalWidth / duyQuanDoiSprite.naturalHeight);
          ctx.drawImage(duyQuanDoiSprite, sx + sw / 2 - rw / 2, -sh - bob, rw, sh);
        }
        else { ctx.fillStyle = '#4b5d3a'; ctx.fillRect(sx, -sh - bob, sw, sh); }
        if (i === 0) drawMarchFlag(sx + sw * 0.72, -sh - bob + sh * 0.45);
      }
      ctx.restore();
    }

    // 4. Mặt đường mòn vùng núi (đất sỏi nâu ấm + cỏ & hoa tím ven đường)
    const gh = height - groundY;
    ctx.fillStyle = '#8c6d53';
    ctx.fillRect(0, groundY, width, gh);
    ctx.fillStyle = '#4e7a3c';
    ctx.fillRect(0, groundY, width, 4);

    // Đá sỏi & cánh hoa rụng trên mặt đường
    const roadOff = scroll % 90;
    for (let x = -roadOff; x < width + 90; x += 45) {
      ctx.fillStyle = 'rgba(60, 42, 28, 0.32)';
      ctx.beginPath();
      ctx.ellipse(x + 12, groundY + 14, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e0639f';
      ctx.beginPath();
      ctx.arc(x + 28, groundY + 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Cánh hoa Erica / Bông tuyết bay trong gió núi
    const petalCap = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 6 : ericaPetals.length;   // [GFX]
    ericaPetals.slice(0, petalCap).forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.snow ? 0.85 : 0.75;
      ctx.fillStyle = p.snow ? '#ffffff' : '#ff8ec7';
      ctx.translate(p.x, p.y + Math.sin(worldTime * 3 + p.phase) * 4);
      ctx.rotate(worldTime * 2 + p.phase);
      if (p.snow) {
        ctx.beginPath(); ctx.arc(0, 0, p.size * 0.8, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  }
  function drawEricaBush(o) {
    const { x, y, w, h } = o;
    const cx = x + w / 2, base = y + h;
    ctx.save();

    // Bóng đổ dưới chân bụi
    ctx.fillStyle = 'rgba(35, 25, 18, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, base + 1, w * 0.54, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gai nhọn gỗ sẫm chĩa ra hai bên và đỉnh bụi
    const spikes = [
      [x + w * 0.14, y + h * 0.55, -13, -7],
      [x + w * 0.25, y + h * 0.22, -9, -13],
      [cx,           y + h * 0.08,   0, -16],
      [x + w * 0.75, y + h * 0.22,   9, -13],
      [x + w * 0.86, y + h * 0.55,  13, -7]
    ];
    spikes.forEach(([sx, sy, dx, dy]) => {
      ctx.fillStyle = '#4a1d24';
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 3.5, sy + 2);
      ctx.lineTo(sx + dx, sy + dy);
      ctx.lineTo(sx + 3.5, sy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Tán lá xanh rêu đậm làm nền bụi
    ctx.fillStyle = '#264728';
    ctx.beginPath();
    ctx.arc(x + w * 0.28, base - h * 0.34, w * 0.28, 0, Math.PI * 2);
    ctx.arc(x + w * 0.72, base - h * 0.34, w * 0.28, 0, Math.PI * 2);
    ctx.arc(cx, base - h * 0.52, w * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Các cụm hoa Erica carnea tím hồng nở dày đặc trên mặt bụi
    const clusters = [
      [0.24, 0.68, 0.9], [0.42, 0.42, 1.05], [0.60, 0.45, 1.0],
      [0.76, 0.68, 0.9], [0.34, 0.82, 0.85], [0.52, 0.78, 0.95], [0.68, 0.82, 0.85]
    ];
    clusters.forEach(([fx, fy, sc], i) => {
      drawEricaCluster(x + w * fx, y + h * fy, sc, (o.seed || 0) * 100 + i * 13);
    });

    ctx.restore();
  }
  function drawAlpineFence(o) {
    const { x, y, w, h } = o;
    const base = y + h;
    ctx.save();

    // Bóng đổ dưới đất
    ctx.fillStyle = 'rgba(35, 25, 18, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, base + 1, w * 0.56, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const postW = 11;
    const posts = [x + 8, x + w - 8 - postW];

    // 2 thanh ngang gỗ mộc (hơi vát cạnh tự nhiên)
    [0.26, 0.62].forEach((ry, idx) => {
      const ryPos = y + h * ry;
      const railH = 8.5;
      ctx.fillStyle = idx === 0 ? '#a87948' : '#96683a';
      roundedRect(x, ryPos, w, railH, 2.5);
      ctx.fill();
      ctx.strokeStyle = '#5c3b1e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Vân thớ gỗ
      ctx.strokeStyle = 'rgba(70, 42, 18, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 6, ryPos + 3);
      ctx.lineTo(x + w - 6, ryPos + 3);
      ctx.stroke();
    });

    // 2 cọc đứng dày chắc
    posts.forEach((px, i) => {
      const topY = y + (i === 0 ? 0 : 3);
      ctx.fillStyle = '#7d532d';
      roundedRect(px, topY, postW, base - topY, 3);
      ctx.fill();
      ctx.strokeStyle = '#4a2e16';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Mũ cọc cắt vát + đinh sắt chốt thanh ngang
      ctx.fillStyle = '#b88958';
      ctx.beginPath();
      ctx.ellipse(px + postW / 2, topY + 2, postW * 0.45, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#363b40';
      ctx.beginPath();
      ctx.arc(px + postW / 2, y + h * 0.26 + 4.2, 1.8, 0, Math.PI * 2);
      ctx.arc(px + postW / 2, y + h * 0.62 + 4.2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Khóm hoa Erica mọc tự nhiên dưới chân cọc trái
    drawEricaCluster(x + 12, base, 0.78, (o.seed || 0) * 50 + 5);
    ctx.restore();
  }
  function drawMountainEagle(o) {
    const { x, y, w, h } = o;
    const t = worldTime * 8.5 + (o.phase || 0);
    const flap = Math.sin(t);
    const bob = Math.sin(worldTime * 3.8 + (o.phase || 0)) * 2.5;

    ctx.save();
    ctx.translate(0, bob);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = x + w * 0.54, cy = y + h * 0.55;

    if (o.isDiver) {
      if (o.diveState === 0 && o.x - (player.x + player.width) < speed * 0.7 && o.x < width) {   // sắp bổ nhào: dấu "!" đỏ nhấp nháy trên đầu
        const pulse = 0.55 + 0.45 * Math.sin(worldTime * 26);
        ctx.save();
        ctx.globalAlpha = 0.7 + 0.3 * pulse;
        ctx.fillStyle = '#ff2442'; ctx.beginPath(); ctx.arc(x + w * 0.2, y - 18, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', x + w * 0.2, y - 17);
        ctx.restore();
      } else if (o.diveState === 1) {   // đang lao: vệt gió phía sau + chúi đầu xuống
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(x + w * 0.8 + i * 9, y - 6 - i * 9); ctx.lineTo(x + w * 1.1 + i * 9, y - 22 - i * 9); ctx.stroke();
        }
        ctx.restore();
        ctx.translate(cx, cy); ctx.rotate(-0.55); ctx.translate(-cx, -cy);
      }
    }

    // Cánh sau (tối hơn một chút để tạo chiều sâu)
    ctx.save();
    ctx.translate(cx - 2, cy - 3);
    ctx.rotate(-0.25 - flap * 0.65);
    ctx.fillStyle = '#4a321e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w * 0.16, -h * 0.72, w * 0.46, -h * 0.35);
    ctx.quadraticCurveTo(w * 0.25, -h * 0.1, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Đuôi xòe nâu sẫm viền kem
    ctx.fillStyle = '#5c3d24';
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.18, cy - 2);
    ctx.lineTo(x + w + 6, cy - 7);
    ctx.lineTo(x + w + 8, cy + 5);
    ctx.lineTo(cx + w * 0.18, cy + 4);
    ctx.closePath();
    ctx.fill();

    // Thân chim ưng săn chắc
    ctx.fillStyle = '#6b472a';
    ctx.strokeStyle = '#382212';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.27, h * 0.21, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bộ vuốt vàng quặp dưới bụng
    ctx.strokeStyle = '#e5a922';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy + 5);
    ctx.lineTo(cx + 8, cy + 12);
    ctx.lineTo(cx + 4, cy + 14);
    ctx.stroke();

    // Đầu chim ưng (hướng sang trái) + mỏ khoằm vàng sắc + mắt vàng
    const hx = x + w * 0.18, hy = cy - 4;
    ctx.fillStyle = '#8c5e38';
    ctx.beginPath();
    ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
    ctx.fill();

    // Mỏ khoằm vàng
    ctx.fillStyle = '#f2b718';
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy - 2);
    ctx.quadraticCurveTo(x - 4, hy - 2, x - 6, hy + 4);
    ctx.quadraticCurveTo(hx - 4, hy + 2, hx - 4, hy + 3);
    ctx.closePath();
    ctx.fill();

    // Mắt sắc bén
    ctx.fillStyle = '#ffdf4d';
    ctx.beginPath();
    ctx.arc(hx - 2, hy - 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(hx - 2.3, hy - 1, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Cánh trước sải rộng với các đầu lông vũ xòe ra
    ctx.save();
    ctx.translate(cx - 4, cy - 2);
    ctx.rotate(0.15 + flap * 0.75);
    ctx.fillStyle = '#754e2e';
    ctx.strokeStyle = '#382212';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w * 0.12, -h * 0.65, w * 0.48, -h * 0.25);
    ctx.lineTo(w * 0.42, -h * 0.12);
    ctx.lineTo(w * 0.46, -h * 0.04);
    ctx.lineTo(w * 0.36, h * 0.04);
    ctx.quadraticCurveTo(w * 0.15, h * 0.05, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vệt lông vàng kim đặc trưng của Đại bàng / Chim ưng núi
    ctx.strokeStyle = '#d49b4b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, -3);
    ctx.quadraticCurveTo(w * 0.2, -h * 0.25, w * 0.36, -h * 0.15);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // [ERICA] Cập nhật Easter Egg trôi theo sườn đồi + cánh hoa / bông tuyết bay trong gió núi
  function updateErica(dt) {
    if (ericaBgMarch) {   // [ERICA] đoàn hành quân hậu cảnh
      ericaBgMarch.x += ericaBgMarch.speed * dt;
      if (ericaBgMarch.x > width + 180) ericaBgMarch = null;
    }
    ericaEggX -= speed * 0.45 * dt;   // cùng nhịp cuộn với sườn đồi (scroll * 0.45)
    if (ericaEggX < -220) ericaEggX = width + 950;   // chữ Easter Egg lặp lại khi chạy xa
    if (player.onGround && state === 'running' && vfxRandom(0, 1) < dt * 6) {   // cánh hoa văng sau gót chân (thuần thị giác)
      const n = vfxRandom(0, 1) < 0.5 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        particles.push({
          x: player.x + player.width * 0.2, y: groundY - 2,
          vx: vfxRandom(-120, -40), vy: vfxRandom(-110, -45),
          life: vfxRandom(0.35, 0.6), maxLife: 0.6, size: vfxRandom(2.5, 4.5),
          dust: false, color: '#ff8ec7'
        });
      }
    }
    ericaPetals.forEach(p => {
      p.x += p.vx * dt - speed * 0.05 * dt;
      p.y += p.vy * dt;
      if (p.x < -10) { p.x = width + 10; p.y = vfxRandom(20, groundY - 10); }
      if (p.y > groundY - 4) { p.y = vfxRandom(10, 60); p.x = vfxRandom(0, width + 10); }
    });
  }

  function currentMapKey() { return ericaMode ? 'erica' : darkForestMode ? 'darkforest' : schoolMode ? 'school' : cityMode ? (cityNight ? 'night' : 'city') : (villageMode ? 'village' : (beachMode ? (beachSunset ? 'sunset' : 'beach') : 'desert')); }   // [GĐ2]
  // V23: chuyển map theo lộ trình. Cùng map thì giữ nguyên, không reset.
  function switchMap(target, first) {
    if (target === currentMapKey()) return;
    if (target === 'city') enterCity(first, false);
    else if (target === 'night') enterCity(first, true);   // [GĐ1]
    else if (target === 'village') enterVillage(first);   // [GĐ2]
    else if (target === 'school') enterSchool(first);     // [SCHOOL]
    else if (target === 'darkforest') enterDarkForest(first);   // [DARKFOREST]
    else if (target === 'erica') enterErica(first);   // [ERICA]
    else enterBeach(target === 'sunset', first);
  }

  // ---------- RACING: về Sa Mạc, đổi map theo lộ trình, hồi sinh tại vạch xuất phát ----------
  function enterDesert() {
    cityNight = false;   // [GĐ1]
    ericaPad = 0; ericaBgMarch = null;   // [ERICA] reset sự kiện Hành Quân
    obstacles = obstacles.filter(o => o.type !== 'recessNpc');   // [SCHOOL] dọn NPC Giờ Ra Chơi
    schoolMode = false; schoolRings = []; recessPad = 0;   // [SCHOOL]
    darkForestMode = false; dfReset(); ericaMode = false;   // [DARKFOREST]
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];   // [GĐ3-B2]   // [GĐ2]
    cityMode = false;
    beachMode = false;
    beachSunset = false;
    waterPits = [];
    platforms = [];
    groundPlatform = null;
    lightningStrikes = [];
    lightningStrikeTimer = 0;
    cityBuildings = [];
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
  }
  function racingSetMap(key) {
    if (!racingMode || state !== 'running' || key === currentMapKey()) return false;
    const fromDesert = currentMapKey() === 'desert';
    if (key === 'desert') enterDesert(); else switchMap(key, fromDesert);
    return true;
  }
  function racingRespawn() {
    rainbowUntil = 0; rainbowItems = [];   // [L4]
    if (tanBaseSpeedApplied) speed /= 1.3;   // [TÂN GEAR]
    tanBaseReset();   // [TÂN GEAR]
    waterGraceUntil = 0;   // V26.7
    if (!racingMode || state !== 'running') return;
    desertVariant = 0; desertEgg = ''; desertSnow = [];   // [DESERT-V2] hồi sinh Racing về Sa Mạc bản cũ
    score = 0;
    if (trongNobleOn()) tnStartScore = 0;   // V28.2: Racing về 0m → bắt đầu lại chu kỳ đếm mét Bệ Cờ
    enterDesert();
    speed = Math.min(width * 0.63, 380);
    cityElapsed = 0;
    // Xóa chướng ngại trong 450px phía trước mặt + vật cản đặc trưng map khác (xe buýt, tường, biển hiệu...)
    const DESERT_TYPES = ['cactus', 'double', 'crate', 'tall', 'can'];
    const from = player.x - 20, to = player.x + player.width + 450;
    obstacles.forEach(o => {
      if ((o.x + o.w > from && o.x < to) || !DESERT_TYPES.includes(o.type)) { o.ignored = true; o.racingCleared = true; }
    });
    obstacles = obstacles.filter(o => !o.racingCleared);
    spareHits = upgrades[selectedCharacter] >= 4 ? 1 : 0; // khôi phục giáp mặc định của nhân vật
    runMaxSpare = spareHits;
    squadGuards = 0;
    nguyenResetRun();   // [NGUYỆN] làm mới Thước Đo / khóa / VFX khi hồi sinh Racing
    if (selectedCharacter === 'nguyen') { skillTriggered = false; skillActiveUntil = elapsedRun; }
    dtPunchCount = 0; dtWasWheelie = false; dtGraceUntil = 0;
    dtPunchReadyAt = elapsedRun; dtSpeedApplied = false; tpSpeedApplied = false; dtWords = []; dtWordTimer = 0; dtPunchFx = [];
    if (selectedCharacter === 'duongtao') { skillActiveUntil = elapsedRun; skillTriggered = false; nextSkillAt = elapsedRun + skillInterval(); }
    updateShield(false);
    burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 22);
    screenShake = 0.18;
    playTone(160, 0.2, 'sawtooth', 0.04);
    updateHud();
  }
  function spendCrystals(amount = 0) {
    const n = Math.max(0, Math.floor(amount));
    if (crystals < n) return false;
    crystals -= n;
    saveEconomy();
    saveMeta();
    updateLobby();
    return true;
  }

  function enterCity(first = true, night = false) {
    if (cityMode && cityNight === night) return;           // [GĐ1] cho phép City ngày ⇄ Night
    cityMode = true;
    cityNight = night;
    schoolMode = false; schoolRings = []; recessPad = 0;   // [SCHOOL]
    darkForestMode = false; dfReset(); ericaMode = false;   // [DARKFOREST]
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];   // [GĐ3-B2]   // [GĐ2]                                     // [GĐ1]
    beachMode = false;
    beachSunset = false;
    waterPits = [];
    // Chỉ mốc 3.000m mở bằng nhịp 0.8x; các mốc sau KHÔNG reset tốc độ đang chạy.
    if (first) {
      cityElapsed = 0;
      speed = 265; // 265 / 330 = 0.8x
    }
    obstacles = [];
    platforms = [];
    groundPlatform = null;
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
    nightPad = 0;                                          // [GĐ1]
    cityBuildings = [];
    if (!night) {                                          // [GĐ1] Night City: không giàn giáo
      const firstX = width + 255;
      const firstW = random(155, 190);
      platforms.push({ x: firstX, y: groundY - random(76, 94), w: firstW, h: 12, type: 'scaffold', passed: false });
      nextScaffoldX = firstX + firstW + cityGroundGap();
    }
    lightningStrikes = [];
    lightningStrikeTimer = 0;
    showToast(night
      ? 'NIGHT CITY! Sò Nui dưới đường, xe buýt lao nhanh, lon bia bay tầm đầu — đừng nhảy!'
      : (first ? 'MAP CITY! Xe buýt, thùng, bia dày đặc; thỉnh thoảng có dàn giáo làm bệ nhảy.' : 'CHUYỂN MAP: CITY! Xe buýt, thùng, bia dày đặc.'));
    playTone(740, 0.12, 'triangle', 0.035);
  }

  // =====================================================================
  // V22 — MAP BÃI BIỂN: hố nước · dù che nắng · biển hiệu treo cao
  // =====================================================================
  function enterBeach(sunset = false, first = true) {
    cityNight = false;   // [GĐ1]
    schoolMode = false; schoolRings = []; recessPad = 0;   // [SCHOOL]
    darkForestMode = false; dfReset(); ericaMode = false;   // [DARKFOREST]
    villageMode = false; villageDecor = []; windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];   // [GĐ3-B2]   // [GĐ2]
    cityMode = false;
    beachMode = true;
    beachSunset = !!sunset;
    if (first) {
      cityElapsed = 0;
      speed = 265; // cùng nhịp mở đầu 0.8x như City rồi tăng dần
    }
    obstacles = [];
    platforms = [];
    waterPits = [];
    groundPlatform = null;
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
    lightningStrikes = [];
    lightningStrikeTimer = 0;
    showToast(beachSunset
      ? 'BÃI BIỂN HOÀNG HÔN! Nhịp độ nhanh hơn: hố nước, dù, biển hiệu treo cao / cắm đất / treo giữa trượt theo mũi tên.'
      : (first ? 'MAP BÃI BIỂN! Nhảy qua hố nước & dù, chạy luồn biển hiệu treo cao, nhảy qua biển hiệu cắm đất — xem mũi tên ở biển hiệu giữa!' : 'CHUYỂN MAP: BÃI BIỂN! Hố nước, dù che nắng và biển hiệu đủ kiểu.'));
    playTone(660, 0.12, 'triangle', 0.035);
  }

  // ===== [GĐ2] VÀO MAP LÀNG QUÊ =====
  function enterVillage(first = true) {
    windDir = 0; windTimer = 0; windCool = 8; windStreaks = [];   // [GĐ3-B2]
    cityMode = false; cityNight = false;
    beachMode = false; beachSunset = false;
    villageMode = true;
    schoolMode = false; schoolRings = []; recessPad = 0;   // [SCHOOL]
    darkForestMode = false; dfReset(); ericaMode = false;   // [DARKFOREST]
    waterPits = [];
    villageDecor = [];
    // Mốc 3.000m mở bằng nhịp 0.8x; các mốc sau giữ nguyên tốc độ đang chạy
    if (first) { cityElapsed = 0; speed = 265; }
    obstacles = [];
    platforms = [];
    groundPlatform = null;
    player.onGround = true;
    player.velocityY = 0;
    player.y = groundY - player.height;
    spawnTimer = 0.8;
    lightningStrikes = [];
    lightningStrikeTimer = 0;
    showToast(first
      ? 'MAP LÀNG QUÊ! Sông lớn rộng — canh mép mà nhảy. Cây dừa có chùm: tán treo cao, chạy dưới là an toàn.'
      : 'CHUYỂN MAP: LÀNG QUÊ! Sông lớn & cây dừa có chùm.');
    playTone(520, 0.12, 'triangle', 0.035);
  }

  const BEACH_SIGN_TEXTS = ['BÃI BIỂN', 'KEM MÁT LẠNH', 'NƯỚC DỪA', 'CẤM NHẢY!', 'CẨN THẬN ĐẦU'];
  const BEACH_UMBRELLA_COLORS = [['#ff5252', '#ffffff'], ['#2f9bff', '#ffffff'], ['#ffb02e', '#ffffff']];

  // Mỗi vật cản bãi biển thuộc 1 trong 2 loại hành động: 'jump' (phải nhảy) hoặc 'stay' (chạy bên dưới, không được nhảy).
  // Khoảng cách giữa 2 vật cản luôn đủ để người chơi tiếp đất / hạ đầu trước khi gặp vật tiếp theo.
  // V23: biển hiệu có 3 biến thể — 'hang' (treo cao, chạy dưới) · 'ground' (cắm sát đất, nhảy qua) · 'mid' (treo tầm giữa:
  // lại gần < 290px thì trượt lên cao hoặc sập xuống đất theo mũi tên). Kết quả của biển 'mid' được bốc sẵn bằng window.gameRand()
  // lúc sinh ra (không bốc lúc trượt) để Solo 1v1 không lệch seed.
  const BEACH_GROUND_SIGN_TEXTS = ['CHÚ Ý!', 'NHẢY NÀO!', 'KẸT CÁT', 'CẨN THẬN'];
  const MID_SIGN_TRIGGER = 290;
  const midSignTrigger = () => (hardTier() === 2 ? 260 : hardTier() === 1 ? 280 : MID_SIGN_TRIGGER);
  const midSignSpeedMul = () => (hardTier() === 2 ? 1.35 : hardTier() === 1 ? 1.2 : 1);
  function addBeachObstacle() {
    const roll = window.gameRand();
    const kind = roll < 0.28 ? 'pit' : roll < 0.46 ? 'umbrella' : roll < 0.82 ? 'sign' : 'can';
    let w = 0, h = 0, lane = 'low', need = 'jump', variant = 'hang', midUp = false, mysteryHigh = false;
    if (kind === 'pit') {
      const large = window.gameRand() < 0.45;
      w = large ? random(122, 152) : random(70, 92); // V23: hố nhỏ ~70–92px, hố lớn ~122–152px (trước 60–80 / 105–135)
    } else if (kind === 'umbrella') {
      h = random(54, 66);
      w = h * random(0.86, 1.0);
    } else if (kind === 'sign') {
      const sv = window.gameRand();
      const midChance = beachSunset ? 0.80 : 0.65;
      // ~22% Biển ?; phần còn lại giữ nguyên tỉ lệ hang / ground / mid
      const u = (sv - 0.22) / 0.78;
      variant = sv < 0.22 ? 'mystery' : u < (1 - midChance) / 2 ? 'hang' : u < 1 - midChance ? 'ground' : 'mid';
      if (variant === 'mystery') {
        mysteryHigh = ((sv * 97.13) % 1) < 0.5;   // không gọi thêm gameRand · true: trượt lên cao (chạy dưới) · false: sập xuống đất (nhảy qua)
        w = random(104, 130); h = random(40, 48);  // [MYSTERY] cùng khổ biển tầm giữa → không lộ hướng qua kích thước
        need = mysteryHigh ? 'stay' : 'jump';
      }
      else if (variant === 'hang') { w = random(96, 130); h = random(42, 52); need = 'stay'; }
      else if (variant === 'ground') { w = random(70, 92); h = random(44, 54); need = 'jump'; }
      else {
        w = random(104, 130); h = random(40, 48);
        midUp = window.gameRand() < 0.5;      // true: trượt lên cao (chạy dưới) · false: sập xuống đất (nhảy qua)
        need = midUp ? 'stay' : 'jump';
      }
    } else {
      h = random(45, 62);
      w = h * random(0.68, 0.84);
      lane = window.gameRand() < 0.5 ? 'low' : 'high';
      need = lane === 'low' ? 'jump' : 'stay';
    }

    let spawnX = width + 28;
    const hazards = [...obstacles, ...waterPits];
    if (hazards.length) {
      const prev = hazards.reduce((a, b) => (a.x + a.w > b.x + b.w ? a : b));
      const reach = speed * 0.78; // quãng đường bay được trong một cú nhảy
      let minGap = 160;
      if (need === 'stay' && prev.beachNeed === 'jump') minGap = reach * 0.55 + 70;       // vừa nhảy xong phải kịp tiếp đất trước khi tới biển hiệu
      else if (need === 'jump' && prev.beachNeed === 'jump') minGap = 150 + speed * 0.12;  // tiếp đất rồi nhảy tiếp
      else if (need === 'jump' && prev.beachNeed === 'stay' && (prev.variant === 'mid' || prev.variant === 'mystery')) minGap = 190; // biển giữa vừa trượt xong, chừa chỗ nhìn mũi tên kế tiếp
      spawnX = Math.max(spawnX, prev.x + prev.w + minGap);
    }

    if (kind === 'pit') {
      waterPits.push({ x: spawnX, w, passed: false, absorbed: false, beachNeed: 'jump' });
    } else if (kind === 'umbrella') {
      obstacles.push({ x: spawnX, y: groundY - h, w, h, type: 'umbrella', passed: false, beachNeed: 'jump', colors: BEACH_UMBRELLA_COLORS[Math.floor(vfxRandom(0, BEACH_UMBRELLA_COLORS.length))] });
    } else if (kind === 'sign') {
      const highY = groundY - player.height - 14 - h; // khoảng trống phía dưới bảng cao hơn đầu nhân vật ~14px → chạy bên dưới an toàn, nhảy lên là đụng
      const base = { x: spawnX, w, h, type: 'beachSign', passed: false, beachNeed: need, variant };
      if (variant === 'mystery') {
        const texts = mysteryHigh ? BEACH_SIGN_TEXTS : BEACH_GROUND_SIGN_TEXTS;
        const midY = groundY - player.height * 0.78 - h * 0.55;   // [MYSTERY] bắt đầu ở tầm giữa, chỉ lật mặt khi tới gần
        obstacles.push({ ...base, y: midY, mysteryHigh, highY, lowY: groundY - h, slide: 0, reveal: 0, revealing: false, label: texts[Math.floor(vfxRandom(0, texts.length))] });
      } else if (variant === 'hang') {
        obstacles.push({ ...base, y: highY, label: BEACH_SIGN_TEXTS[Math.floor(vfxRandom(0, BEACH_SIGN_TEXTS.length))] });
      } else if (variant === 'ground') {
        obstacles.push({ ...base, y: groundY - h, label: BEACH_GROUND_SIGN_TEXTS[Math.floor(vfxRandom(0, BEACH_GROUND_SIGN_TEXTS.length))] });
      } else {
        const midY = groundY - player.height * 0.78 - h * 0.55; // chắn cả lúc đứng chạy lẫn nhảy thấp → buộc đọc mũi tên
        obstacles.push({ ...base, y: midY, midUp, highY, lowY: groundY - h, slide: 0 });
      }
    } else {
      const y = lane === 'low'
        ? groundY - player.height - h * random(0.18, 0.35)
        : groundY - player.height - h - random(8, 30);
      obstacles.push({ x: spawnX, y, w, h, type: 'can', lane, passed: false, beachNeed: need, bobOffset: random(0, 6.28), bobSpeed: random(1.1, 2.2) });
    }
  }

  // Biển hiệu treo tầm giữa: khi nhân vật lại gần < midSignTrigger() thì trượt lên cao hoặc sập xuống đất theo mũi tên cảnh báo.
  function updateMidSign(o, dt) {
    let up;
    if (o.variant === 'mystery') {   // [MYSTERY] Biển ?: đứng tầm giữa, tới gần thì lật mặt + trượt lên / sập xuống cùng lúc
      up = !!o.mysteryHigh;
      const trig = Math.min(width * 0.42, Math.max(155, speed * 0.36));   // [TÂN GEAR] biển ? trôi qua giữa màn hình rồi mới lật (~0,36s trước va chạm)
      if (!o.revealing && o.x - (player.x + player.width) < trig) {
        o.revealing = true;
        o.slide = 1;
        burst(o.x + o.w / 2, o.y + o.h / 2, 14, false, '#ffe27a');
        playTone(880, 0.12, 'triangle', 0.035);
        if (!up) playTone(180, 0.12, 'sawtooth', 0.03);
      }
      if (o.revealing) o.reveal = Math.min(1, o.reveal + dt / 0.12);
    } else if (o.variant === 'mid') {
      up = !!o.midUp;
      if (!o.slide && o.x - (player.x + player.width) < midSignTrigger()) {
        o.slide = 1; // đang trượt
        if (!up) { playTone(180, 0.12, 'sawtooth', 0.03); }
      }
    } else return;
    if (o.slide === 1) {
      const target = up ? o.highY : o.lowY;
      const step = (up ? 380 : 720) * midSignSpeedMul() * dt; // trượt lên êm, sập xuống nhanh
      if (Math.abs(target - o.y) <= step) {
        o.y = target;
        o.slide = 2; // đã vào vị trí
        if (!up) {
          screenShake = Math.max(screenShake, 0.08);
          burst(o.x + o.w / 2, groundY - 2, 8, true);
        }
      } else o.y += Math.sign(target - o.y) * step;
    }
  }

  // Hố nước: cuộn theo nền; nhân vật chạm mặt đường lúc tâm bàn chân nằm trong lòng hố → rơi xuống nước.
  function updateWaterPits(dt, skillActive) {
    waterPits.forEach(pit => {
      pit.x -= speed * vietSlowK() * dt;   // [VIỆT] Làm Chậm 0,6×
      if (pit.bridgeBroken && pit.breakAnim < 1) pit.breakAnim = Math.min(1, pit.breakAnim + dt * 2.2);   // Cầu Khỉ mục gãy gập chúc xuống nước
      if (!pit.passed && pit.x + pit.w < player.x) {
        pit.passed = true;
        if (!pit.filled) { phatAddRage(PHAT_RAGE_PER_OBSTACLE); nguyenGain(0.5); plOnPit(); } // V23: vượt qua hố nước cũng cộng Nộ · [NGUYỆN] +0,5 vạch
        if (!bossMode) { score += 4; awardCoinsForScore(); }
      }
    });
    waterPits = waterPits.filter(pit => pit.x + pit.w > -30);
    if (state !== 'running' || groundPlatform || player.y + player.height < groundY - 0.5) return; // đang ở trên không / trên bệ
    const feet = player.x + player.width * 0.5;
    for (const pit of waterPits) {
      if (pit.absorbed || pit.filled) continue; // hố đã bị ∫ f(x)dx lấp đầy thì đi qua như đường thường
      if (pit.hasBridge && !pit.bridgeBroken) {
        if (pit.bridgeSafe) continue;           // Cầu Khỉ chắc: chạy qua an toàn
        if (feet > pit.x + pit.w * 0.34 && feet < pit.x + pit.w - 6) {   // Cầu Khỉ mục: tâm chân tới giữa cầu → gãy
          pit.bridgeBroken = true;
          pit.breakAnim = 0;
          screenShake = Math.max(screenShake, 0.12);
          burst(pit.x + pit.w * 0.5, groundY - 2, 10, false, '#d9b86a');
          playTone(180, 0.14, 'sawtooth', 0.04);
          fallInWater(pit, skillActive);        // vẫn áp dụng Giáp / bỏ ngựa / kỹ năng miễn nhiễm như bình thường
          break;
        }
        continue;
      }
      if (feet > pit.x + 6 && feet < pit.x + pit.w - 6) { fallInWater(pit, skillActive); break; }
    }
  }
  function fallInWater(pit, skillActive) {
    if (muratSkinOn() && state === 'running' && elapsedRun < tk.grace) return;
    if (elapsedRun < waterGraceUntil) return;   // V26.7: đang trong thời gian ân hạn sau khi nảy lên khỏi mặt nước
    if (rainbowActive()) return;   // [L4] bất tử cầu vồng: lướt qua sông/hố an toàn
    if (skillActive && IMMUNE_SKILL_CHARS.includes(selectedCharacter)) return; // kỹ năng miễn nhiễm: đi qua an toàn
    if (tpGraceNow()) return;   // V26.7: Triều Prime vừa hạ cánh sau chiêu copy
    if (tnGraceNow()) return;   // V28: Trọng Noble vừa hết Khởi Nghĩa, hạ cánh an toàn 0,6s
    if (stGraceNow()) return;   // [SUPER TIẾN] hết bay: bất tử hạ cánh 0,6s
    if (dtGraceNow()) return;   // Dương Tào: bất tử hạ cánh 0,8s
    if (tjGraceNow()) return;
    if (quangGraceNow()) return;   // Quang: bất tử hạ cánh 0,8s sau GOD RIDER
    if (bbSafeNow()) return;   // [BÙI BẰNG] bất tử 0,8s sau khi xuống xe
    if (messiSafeNow() || messiActiveNow()) return;   // [MESSI] bất tử sau khi xuống xe / đang lái
    if (tanGraceNow()) return; // V25: Tân Nika vừa hết chiêu, đáp đất an toàn
    if (tdGraceNow()) return;  // V26: Tô Duy Buddha vừa hết Cân Đẩu Vân, đáp đất an toàn 0,8s
    if (ryomenGraceNow()) return;   // V26.3: Ryomen bất tử 0,45s sau Lãnh Địa, không rơi nước
    if (plGraceNow()) return;
    if (vietGraceNow()) return;   // [VIỆT] 1,5s bất tử sau Quay Ngược Thời Gian
    if (window.PetSystem?.invulnerable?.()) return;   // [PET] bất tử sau hồi sinh Bảy Màu
    if (isRider() && riderInvulnActive()) return;                 // Trọng Riding: vừa bỏ ngựa, 1 giây bất tử
    if (isRider() && riderMounted && !bossMode) { pit.absorbed = true; riderBailOut(); return; } // cưỡi ngựa: nhảy vọt khỏi hố
    if (tnGuardTakeHit(pit, true)) return;   // V28.1: Hộ Vệ đỡ đòn khẩn cấp (nảy khỏi hố nước)
    if (tkAutoSave()) { pit.absorbed = true; player.velocityY = -player.jumpPower * 0.85; player.onGround = false; groundPlatform = null; return; }
    if (phatAutoSave()) { pit.absorbed = true; return; } // Phát đang đầy Nộ: tự kích hoạt cứu nguy
    if (onghaiDuyTakeHit(pit)) return;   // Ông Hai: Duy đỡ đòn / bất tử ngắn
    burst(player.x + player.width * 0.5, groundY - 2, 16, false, '#9be4ff');
    const guardedBySquad = consumeSquadGuard();
    if (guardedBySquad || spareHits > 0) {
      if (!guardedBySquad) spareHits--;
      pit.absorbed = true; // hố này không còn gây hại lần nữa
      if (!guardedBySquad) updateShield(true);
      player.velocityY = -player.jumpPower * 0.95; // nảy lên khỏi mặt nước
      player.onGround = false;
      groundPlatform = null;
      // V26.7: ân hạn 1,1s + tự lấp các hố nước nằm trong 340px phía trước để không rơi trúng hố kế tiếp
      waterGraceUntil = elapsedRun + 1.1;
      waterPits.forEach(p => { if (p !== pit && p.x < player.x + 340 && p.x + p.w > player.x - 10) p.filled = true; });
      if (!guardedBySquad) showToast(`RƠI XUỐNG NƯỚC! Giáp bảo hộ vỡ, còn ${spareHits} lượt chịu đòn.`);
      playTone(250, 0.16, 'triangle', 0.045);
    } else if (plTryAwaken(pit)) {
    } else if (vietTryRewind(pit)) {
      // [VIỆT] Quay Ngược Thời Gian: không chết vì rơi nước (1 lần/ván)
    } else if (window.PetSystem?.tryRevive?.(pit)) {
      // [PET] Bia 333 Bảy Màu: hồi sinh 1 lần/ván (sau nội tại của Việt)
    } else {
      endGame();
    }
  }

  // ----- Vẽ Map Bãi Biển -----
  function drawPalm(x, baseY, h, lean) {
    const topX = x + lean, topY = baseY - h;
    ctx.strokeStyle = beachSunset ? '#3b2336' : '#8a5a2b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.quadraticCurveTo(x + lean * 0.2, baseY - h * 0.55, topX, topY); ctx.stroke();
    ctx.fillStyle = beachSunset ? '#2c4a43' : '#2f9e44';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.62;
      ctx.save(); ctx.translate(topX, topY); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(13, 0, 15, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = beachSunset ? '#3b2336' : '#6b3f1d';
    ctx.beginPath(); ctx.arc(topX, topY + 2, 2.6, 0, Math.PI * 2); ctx.fill();
  }

  function drawBeachBackground() {
    const scroll = state === 'running' ? worldDistance : worldTime * 30;
    const horizon = groundY - Math.max(52, height * 0.17);
    const seaBottom = groundY - 12;

    // Bầu trời nắng xanh sáng
    const sky = bgLinear(beachSunset ? 'beachSkyS' : 'beachSky', 0, 0, 0, horizon, beachSunset
      ? [[0, '#2f2a6b'], [0.45, '#b84f8e'], [0.78, '#ff8a5c'], [1, '#ffd08a']]   // Hoàng hôn: tím chàm → hồng → cam → vàng nhạt
      : [[0, '#46b4f4'], [1, '#bdeafc']]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Mặt trời
    const sr = Math.min(30, height * 0.10) * (beachSunset ? 1.35 : 1);
    const sx = width * (beachSunset ? 0.7 : 0.82);
    const sy = beachSunset ? horizon - sr * 0.35 : height * 0.19; // hoàng hôn: mặt trời hạ thấp sát mặt biển
    const halo = bgRadial(beachSunset ? 'beachHaloS' : 'beachHalo', sx, sy, sr * 0.4, sx, sy, sr * 2.6, [
      [0, beachSunset ? 'rgba(255, 170, 90, .75)' : 'rgba(255, 244, 170, .65)'],
      [1, beachSunset ? 'rgba(255, 120, 90, 0)' : 'rgba(255, 244, 170, 0)']]);
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(sx, sy, sr * 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = beachSunset ? '#ffb347' : '#ffd84a';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();

    // Mây trôi
    if (beachSunset) ctx.globalAlpha = 0.5;
    clouds.forEach(c => drawCloud(c.x, c.y, c.scale * 0.9));
    ctx.globalAlpha = 1;

    // Biển xa + sóng xanh
    const sea = bgLinear(beachSunset ? 'beachSeaS' : 'beachSea', 0, horizon, 0, seaBottom, beachSunset
      ? [[0, '#ff9560'], [0.45, '#b9508f'], [1, '#5b3f9e']]
      : [[0, '#1f9ce0'], [1, '#6fd3f3']]);
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, width, seaBottom - horizon + 1);
    ctx.strokeStyle = beachSunset ? 'rgba(255, 214, 190, .5)' : 'rgba(255, 255, 255, .55)';
    ctx.lineWidth = 1.5;
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      const wy = horizon + 7 + r * ((seaBottom - horizon - 12) / rows);
      ctx.beginPath();
      for (let x = 0; x <= width + 8; x += 8) {
        const yy = wy + Math.sin((x + scroll * (0.12 + r * 0.05)) * 0.06 + worldTime * (1.1 + r * 0.4) + r) * 2.2;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    if (beachSunset) {
      // Vệt nắng lấp lánh dưới mặt trời
      ctx.fillStyle = 'rgba(255, 226, 160, .55)';
      for (let i = 0; i < 6; i++) {
        const gy = horizon + 4 + i * ((seaBottom - horizon - 8) / 6);
        const gw = sr * 1.7 * (1 - i * 0.1);
        ctx.fillRect(sx - gw / 2 + Math.sin(worldTime * 2 + i * 1.3) * 4, gy, gw, 2);
      }
    }

    // Bờ cát ướt + bọt sóng vỗ bờ
    ctx.fillStyle = beachSunset ? '#d9a577' : '#ead28a';
    ctx.fillRect(0, seaBottom, width, groundY - seaBottom);
    ctx.fillStyle = beachSunset ? 'rgba(255, 230, 215, .85)' : 'rgba(255, 255, 255, .9)';
    ctx.beginPath(); ctx.moveTo(0, seaBottom + 5);
    for (let x = 0; x <= width + 8; x += 8) ctx.lineTo(x, seaBottom + 1 + Math.sin(x * 0.07 + worldTime * 2.2) * 2.4 + 2);
    ctx.lineTo(width, seaBottom - 3); ctx.lineTo(0, seaBottom - 3); ctx.closePath(); ctx.fill();

    // Hàng dừa (parallax, vị trí theo toạ độ thế giới nên không bị nhảy hình)
    const palmSpan = 250;
    const palmScroll = scroll * 0.3;
    const firstPalm = Math.floor(palmScroll / palmSpan) - 1;
    for (let k = firstPalm; k < firstPalm + Math.ceil(width / palmSpan) + 3; k++) {
      const v = ((k % 3) + 3) % 3;
      drawPalm(k * palmSpan - palmScroll + 40 + v * 28, groundY - 5, 40 + v * 8, 7 - v * 4);
    }

    // Mặt đường = bãi cát vàng
    ctx.fillStyle = beachSunset ? '#e8b27d' : '#f5dc8c';
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = beachSunset ? '#b8794a' : '#d8b45a';
    ctx.fillRect(0, groundY, width, 3);
    ctx.strokeStyle = beachSunset ? 'rgba(140, 90, 60, .35)' : 'rgba(190, 150, 70, .35)';
    ctx.lineWidth = 1.5;
    const off = scroll % 64;
    for (let x = -off; x < width + 40; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, groundY + 13); ctx.lineTo(x + 18, groundY + 13); ctx.stroke();
    }
    ctx.fillStyle = beachSunset ? 'rgba(140, 90, 60, .45)' : 'rgba(190, 150, 70, .45)';
    for (let x = 22; x < width; x += 97) {
      const gx = (x - (scroll * 0.5) % (width + 30) + width + 30) % (width + 30);
      ctx.fillRect(gx, groundY + 22 + (x % 2) * 4, 3, 2);
    }
  }

  function drawDarkThornPit(pit) {
    const { x, w } = pit, y = groundY, h = height - groundY;
    if (pit.filled) {
      ctx.fillStyle = '#241b2d';
      ctx.fillRect(x - 1, y, w + 2, h);
      ctx.fillStyle = '#4a3658';
      ctx.fillRect(x - 1, y, w + 2, 5);
      ctx.fillStyle = 'rgba(181, 115, 220, 0.22)';
      for (let i = 0; i < 5; i++) ctx.fillRect(x + i * w / 5, y + 5, w / 5 - 1, 3);
      return;
    }
    const abyss = ctx.createLinearGradient(0, y, 0, y + h);
    abyss.addColorStop(0, '#100b18');
    abyss.addColorStop(1, '#020106');
    ctx.fillStyle = abyss;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#302039';
    ctx.fillRect(x, y, w, 4);
    const count = Math.max(5, Math.floor(w / 13));
    for (let i = 0; i < count; i++) {
      const px = x + (i + 0.5) * w / count;
      const th = 9 + (i % 3) * 4;
      ctx.fillStyle = i % 2 ? '#8e245f' : '#c13b83';
      ctx.beginPath();
      ctx.moveTo(px - 5, y + 2);
      ctx.lineTo(px, y - th);
      ctx.lineTo(px + 5, y + 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = 0.22 + Math.sin(worldTime * 2.8 + x * 0.03) * 0.06;
    const mist = ctx.createLinearGradient(0, y - 15, 0, y + 5);
    mist.addColorStop(0, 'rgba(171, 91, 205, 0)');
    mist.addColorStop(1, 'rgba(171, 91, 205, 0.65)');
    ctx.fillStyle = mist;
    ctx.fillRect(x, y - 15, w, 20);
    ctx.restore();
  }

  function drawWaterPits() {
    waterPits.forEach(pit => {
      const { x, w } = pit;
      if (x > width + 10 || x + w < -10) return;
      if (pit.filled && pit.nguyenBoard) { drawNguyenPitBoard(pit); return; }   // [NGUYỆN] Bảng Đen kẻ ô ly bắc ngang hố
      if (pit.isThornPit) { drawDarkThornPit(pit); return; }
      if (villageMode) { drawVillageRiver(pit); return; }   // [GĐ2] sông lớn
      const y = groundY, h = height - groundY;
      if (pit.filled) {
        // V23: hố đã được ∫ f(x)dx lấp đầy — nền cát + các cột Riemann xanh ngọc
        ctx.fillStyle = beachSunset ? '#e8b27d' : '#f5dc8c';
        ctx.fillRect(x - 1, y, w + 2, h);
        const cols = Math.max(3, Math.floor(w / 12));
        const bw = w / cols;
        ctx.fillStyle = 'rgba(25, 211, 197, .38)';
        for (let i = 0; i < cols; i++) {
          const bh = 8 + 7 * Math.abs(Math.sin(i * 0.9 + worldTime * 3));
          ctx.fillRect(x + i * bw + 1, y, bw - 2, bh);
        }
        ctx.fillStyle = beachSunset ? '#b8794a' : '#d8b45a';
        ctx.fillRect(x - 1, y, w + 2, 3);
        return;
      }
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, beachSunset ? '#ff9d70' : '#4cc7f5');
      g.addColorStop(1, beachSunset ? '#6e3fa3' : '#1b7fc4');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      // gợn sóng trong hố
      ctx.strokeStyle = 'rgba(255, 255, 255, .55)';
      ctx.lineWidth = 2;
      for (let row = 0; row < 2; row++) {
        const wy = y + 10 + row * 13;
        ctx.beginPath();
        for (let px = x + 5; px <= x + w - 5; px += 6) {
          const yy = wy + Math.sin(px * 0.18 + worldTime * 4 + row * 1.7) * 2;
          if (px === x + 5) ctx.moveTo(px, yy); else ctx.lineTo(px, yy);
        }
        ctx.stroke();
      }
      // mặt nước + viền bọt sóng trắng hai bên
      ctx.fillStyle = 'rgba(255, 255, 255, .4)';
      ctx.fillRect(x, y, w, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, .92)';
      ctx.fillRect(x - 2, y, 5, h);
      ctx.fillRect(x + w - 3, y, 5, h);
      for (const ex of [x, x + w]) {
        const dir = ex === x ? 1 : -1;
        for (let i = 0; i < 5; i++) {
          const by = y + 4 + i * ((h - 8) / 4);
          const bx = ex + dir * (3 + Math.sin(worldTime * 5 + i * 2 + ex * 0.05) * 1.6);
          ctx.beginPath(); ctx.arc(bx, by, 3.4 - (i % 2) * 0.9, 0, Math.PI * 2); ctx.fill();
        }
      }
    });
  }

  function drawUmbrella(o) {
    const cx = o.x + o.w / 2;
    const baseY = o.y + o.h;
    const colors = o.colors || BEACH_UMBRELLA_COLORS[0];
    ctx.fillStyle = 'rgba(120, 90, 30, .25)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 2, o.w * 0.42, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, o.y + o.h * 0.45); ctx.lineTo(cx, baseY); ctx.stroke();
    const bot = o.y + o.h * 0.5, ry = o.h * 0.46, rx = o.w / 2, n = 6;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? colors[1] : colors[0];
      ctx.beginPath(); ctx.moveTo(cx, bot);
      ctx.ellipse(cx, bot, rx, ry, 0, Math.PI + i * Math.PI / n, Math.PI + (i + 1) * Math.PI / n);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, bot, rx, ry, 0, Math.PI, Math.PI * 2); ctx.lineTo(cx - rx, bot); ctx.stroke();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath(); ctx.arc(cx, o.y + o.h * 0.04, 2.4, 0, Math.PI * 2); ctx.fill();
  }

  function drawSignArrow(cx, cy, size, up, color) {
    const d = up ? -1 : 1; // hướng mũi tên
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy + d * size);
    ctx.lineTo(cx + size * 0.85, cy - d * size * 0.1);
    ctx.lineTo(cx + size * 0.3, cy - d * size * 0.1);
    ctx.lineTo(cx + size * 0.3, cy - d * size);
    ctx.lineTo(cx - size * 0.3, cy - d * size);
    ctx.lineTo(cx - size * 0.3, cy - d * size * 0.1);
    ctx.lineTo(cx - size * 0.85, cy - d * size * 0.1);
    ctx.closePath();
    ctx.fill();
  }

  // Biển hiệu cắm sát đất: bảng gỗ trên cọc, phải nhảy qua.
  function drawGroundSign(o) {
    const bh = o.h * 0.64;
    const cx = o.x + o.w / 2;
    ctx.fillStyle = 'rgba(120, 90, 30, .25)';
    ctx.beginPath(); ctx.ellipse(cx, groundY + 2, o.w * 0.42, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(cx - 3, o.y + bh - 2, 6, o.h - bh + 2);
    ctx.fillStyle = '#fff5cf';
    roundedRect(o.x, o.y, o.w, bh, 7); ctx.fill();
    ctx.strokeStyle = '#e0793a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff8a4c';
    roundedRect(o.x + 4, o.y + 4, o.w - 8, 5, 2.5); ctx.fill();
    ctx.save();
    ctx.fillStyle = '#c2410c';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fs = 15;
    ctx.font = `900 ${fs}px sans-serif`;
    while (fs > 8 && ctx.measureText(o.label || 'CHÚ Ý!').width > o.w - 12) { fs--; ctx.font = `900 ${fs}px sans-serif`; }
    ctx.fillText(o.label || 'CHÚ Ý!', cx, o.y + bh * 0.66);
    ctx.restore();
  }

  // Biển hiệu treo tầm giữa: mũi tên ▲ (trượt lên → chạy dưới) hoặc ▼ (sập xuống → nhảy qua).
  function drawMidSign(o) {
    const pulse = 0.72 + 0.28 * Math.sin(worldTime * 10);
    if (!o.knocked) {
      ctx.strokeStyle = 'rgba(60, 40, 25, .55)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + 16, -10); ctx.lineTo(o.x + 16, o.y);
      ctx.moveTo(o.x + o.w - 16, -10); ctx.lineTo(o.x + o.w - 16, o.y);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe27a';
    roundedRect(o.x, o.y, o.w, o.h, 7); ctx.fill();
    ctx.strokeStyle = '#d62828'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#d62828';
    roundedRect(o.x + 4, o.y + 4, o.w - 8, 5, 2.5); ctx.fill();
    const arrowColor = o.midUp ? '#1b9e3e' : '#d62828';
    ctx.save();
    ctx.globalAlpha = pulse;
    drawSignArrow(o.x + 19, o.y + o.h * 0.62, o.h * 0.27, !!o.midUp, arrowColor);
    drawSignArrow(o.x + o.w - 19, o.y + o.h * 0.62, o.h * 0.27, !!o.midUp, arrowColor);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = '#7a1d1d';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 10px sans-serif';
    ctx.fillText('CẢNH BÁO', o.x + o.w / 2, o.y + o.h * 0.64);
    ctx.restore();
  }

  function drawMysterySign(o) {
    const k = o.knocked ? 1 : o.reveal;
    ctx.save();
    if (k < 1) {   // khung nét đứt phát sáng + dấu ? nhấp nháy đúng cao độ
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = 'rgba(40, 30, 70, .28)';
      roundedRect(o.x, o.y, o.w, o.h, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 226, 122, .3)'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]); ctx.lineDashOffset = -worldTime * 24; ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = (1 - k) * (0.6 + 0.4 * Math.sin(worldTime * 9));
      ctx.font = `900 ${Math.round(o.h * 0.72)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a00'; ctx.strokeText('?', o.x + o.w / 2, o.y + o.h / 2 + 1);
      ctx.fillStyle = '#ffd60a'; ctx.fillText('?', o.x + o.w / 2, o.y + o.h / 2 + 1);
    }
    if (k > 0) {   // [MYSTERY] bảng CẢNH BÁO mờ dần hiện ra, lộ ▲ / ▼ trong lúc đang trượt
      ctx.globalAlpha = k;
      drawMidSign({ ...o, midUp: !!o.mysteryHigh });
    }
    ctx.restore();
  }

  function drawBeachSign(o) {
    if (o.variant === 'mystery') { drawMysterySign(o); return; }
    if (o.variant === 'ground') { drawGroundSign(o); return; }
    if (o.variant === 'mid') { drawMidSign(o); return; }
    if (!o.knocked) {
      // Cột trụ chỉ vẽ mờ làm nền — KHÔNG tính va chạm.
      ctx.save();
      ctx.globalAlpha *= 0.3;
      ctx.fillStyle = '#6b4a2b';
      const postTop = o.y - 8;
      ctx.fillRect(o.x + 5, postTop, 5, groundY - postTop);
      ctx.fillRect(o.x + o.w - 10, postTop, 5, groundY - postTop);
      ctx.fillRect(o.x + 5, postTop, o.w - 10, 4);
      ctx.restore();
    }
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x + 14, o.y - 4); ctx.lineTo(o.x + 14, o.y + 2);
    ctx.moveTo(o.x + o.w - 14, o.y - 4); ctx.lineTo(o.x + o.w - 14, o.y + 2);
    ctx.stroke();
    ctx.fillStyle = '#fff5cf';
    roundedRect(o.x, o.y, o.w, o.h, 7); ctx.fill();
    ctx.strokeStyle = '#e0793a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff8a4c';
    roundedRect(o.x + 4, o.y + 4, o.w - 8, 6, 3); ctx.fill();
    ctx.save();
    ctx.fillStyle = '#c2410c';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fs = 17;
    ctx.font = `900 ${fs}px sans-serif`;
    while (fs > 9 && ctx.measureText(o.label || 'BÃI BIỂN').width > o.w - 14) { fs--; ctx.font = `900 ${fs}px sans-serif`; }
    ctx.fillText(o.label || 'BÃI BIỂN', o.x + o.w / 2, o.y + o.h * 0.64);
    ctx.restore();
  }

  const overStats = $('overStats');
  const bossResultEl = $('bossResult');
  const retryText = $('retryText');

  // =====================================================================
  // V22 — TÂN · NÉM CHỔI: chổi cán đỏ đầu vàng xoay tròn bay ~360px phía trước, hất văng chướng ngại
  // =====================================================================
  const IMMUNE_SKILL_CHARS = ['phatgoku', 'trongjet', 'duy', 'murat', 'duyquandoi', 'toduy', 'tien', 'trieu', 'tan', 'phat', 'onghai', 'quang', 'duongtao', 'buibang', 'ryomen', 'nguyen', 'messi', 'viet', 'supertien', 'trongriding', 'trong']; // kỹ năng miễn nhiễm va chạm ([NGUYỆN] Mốc 1/2/3)
  const BROOM_RANGE = 360;     // tầm bay của mỗi cây chổi (px)
  const BROOM_SPEED = 780;     // tốc độ bay (px/s)
  const BROOM_INTERVAL = 0.36; // nhịp ném (giây)
    let megaBroomThrown = false;
  function throwBroom(mega = false) {
    brooms.push({
      x0: player.x + player.width * 0.8,
      y: mega ? groundY - player.height * 0.65 : player.y + player.height * 0.5,
      travel: 0,
      angle: 0,
      mega
    });
    if (mega) {
      screenShake = Math.max(screenShake, 0.14);
      playTone(280, 0.22, 'sawtooth', 0.045);
    }
  }
  function updateBrooms(dt) {
    brooms.forEach(b => {
      b.travel += (b.mega ? 1050 : BROOM_SPEED) * dt;
      b.angle += (b.mega ? 12 : 17) * dt;
    });
    brooms = brooms.filter(b => b.travel < (b.mega ? width + 120 : BROOM_RANGE));
  }
  function broomHits(x, w) {
    return brooms.some(b => {
      const bx = b.x0 + b.travel;
      const hitRadius = b.mega ? 85 : 36;
      return x < bx + hitRadius && x + w > bx - hitRadius;
    });
  }
  // ===== [TÂN GEAR] Tân bản gốc: quay 50% Ném Chổi / 20% Gear 2 / 20% Gear 3 / 10% Gear 4 =====
  // Chỉ dùng Math.random() / vfxRandom() — KHÔNG đụng seed gameRand của Solo 1v1. Vầng sáng: Fake Glow + gradient.
  const TAN_BASE_LABELS = { broom: 'NÉM CHỔI', g2: 'GEAR 2 · JET', g3: 'GEAR 3 · KHỔNG LỒ', g4: 'GEAR 4 · BOUNDMAN' };
  const TAN_G4_TARGETS = ['can', 'stork', 'mountainEagle', 'schoolBag', 'slashWave', 'darkCanopy', 'coconutTree'];
  let tanBroomA = -0.9;      // góc vung Chổi Khổng Lồ (Gear 3)
  let tanG4BounceFx = 0;     // nhịp co giãn khi nảy (Gear 4)
  const tanBaseGearNow = () => state === 'running' && selectedCharacter === 'tan' && !tanNikaOn('tan') && skillTriggered && elapsedRun < skillActiveUntil && tanBaseForm !== 'broom';
  let tanG2PunchTimer = 0, tanKongFinal = false, tanG4Squash = 0, tanG3Lift = 0, tanG4Combo = 0;
  function tanG2Punch() {   // Jet Gatling: 1 cú Jet Pistol phóng từ vai rồi thụt về
    const ox = player.width * 0.65, oy = player.height * vfxRandom(0.28, 0.58);
    const sx = player.x + ox, sy = player.y + oy;
    const tx = sx + vfxRandom(260, 340), ty = groundY - player.height * vfxRandom(0.15, 1.15);
    tanBaseFx.push({ type: 'jetArm', ox, oy, tx, ty, life: 0.16, max: 0.16 });
    obstacles.forEach(o => {
      const x = o.x + o.w / 2;
      if (o.knockedByTan || o.x > tx || o.x + o.w < sx) return;
      const y = sy + (ty - sy) * clamp((x - sx) / (tx - sx), 0, 1);
      if (y > o.y - 22 && y < o.y + o.h + 22) tanBaseKnock(o, '#ff4d6d');
    });
  }
  function tanKingKongGun() {   // Gear 4: 1,5s cuối — quét sạch vật cản bên phải và lấp hết hố nước
    const x0 = player.x + player.width * 0.8;
    const gy = player.onGround && groundPlatform ? groundPlatform.y : groundY;
    obstacles.forEach(o => { if (o.x + o.w > x0) tanBaseKnock(o, '#ff2d2d'); });
    tanBaseFillPits(0, width);
    tanBaseFx.push({ type: 'kong', x: player.x + player.width * 0.9, y: player.y + player.height * 0.4, tx: width * 0.8, ty: gy - 8, life: 0.75, max: 0.75 });
    screenShake = Math.max(screenShake, 0.25);
    playTone(70, 0.45, 'sawtooth', 0.08);
  }
  function tanBaseReset() {
    tanBaseForm = 'broom'; tanBaseSpeedApplied = false; tanG3PrevGround = true; tanG4ShotTimer = 0;
    tanBaseFx = []; tanBaseTrail = []; tanBroomA = -0.9; tanG4BounceFx = 0;
    tanG2PunchTimer = 0; tanKongFinal = false;
  }
  function tanBaseKnock(o, color) {
    if (!o || o.knockedByTan || o.type === 'trampoline' || o === groundPlatform) return false;
    o.knockedByTan = true;   // bị lọc khỏi mảng obstacles cùng khung hình
    knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -480), spin: vfxRandom(-11, 11), angle: 0, life: 1.6, knocked: true });
    unlinkCoconutDecor(o);
    burst(o.x + o.w / 2, o.y + o.h / 2, 8, false, color);
    if (lightningCooldown <= 0) { lightningCooldown = 0.1; playTone(vfxRandom(160, 240), 0.07, 'square', 0.03); }
    return true;
  }
  function tanBaseFillPits(x0, x1) {
    waterPits.forEach(pit => {
      if (!pit.filled && pit.x < x1 && pit.x + pit.w > x0) { pit.filled = true; burst(pit.x + pit.w * 0.5, groundY - 4, 10, false, '#70e8ff'); }
    });
  }
  // Vật cản chạm trực tiếp vào Tân (bỏ qua bạt nhún, bệ đang đứng và bệ Tân đang đáp xuống từ trên)
  function tanBaseKnockTouched(color) {
    obstacles.forEach(o => {
      if (o.knockedByTan || o === groundPlatform || o.type === 'trampoline') return;
      if (player.y + player.height <= o.y + 14) return;
      if (checkCollision(o)) tanBaseKnock(o, color);
    });
  }
  function tanG3Shockwave() {
    const px = player.x + player.width * 0.5, gx = px + 150;
    const x0 = player.x - 20, x1 = player.x + player.width + 360;
    obstacles.forEach(o => { if (o.x < x1 && o.x + o.w > x0) tanBaseKnock(o, '#ffb347'); });
    tanBaseFillPits(x0, x1);
    screenShake = Math.max(screenShake, 0.14);
    const gy = player.onGround && groundPlatform ? groundPlatform.y : groundY;
    tanBaseFx.push({ type: 'quake', x: gx, y: gy - 3, life: 0.73, max: 0.73, delay: 0.18 });
    tanBaseFx.push({ type: 'quake', x: gx, y: gy - 3, life: 0.90, max: 0.90, delay: 0.32 });
    tanBaseFx.push({ type: 'quake', x: gx, y: gy - 3, life: 1.04, max: 1.04, delay: 0.46 });
    tanBaseFx.push({ type: 'pillar', x: px + player.width * 0.35, y: gy, life: 0.55, max: 0.55 });
    tanBaseFx.push({ type: 'slam', life: 0.42, max: 0.42 });
    tanBaseFx.push({ type: 'crack', x: gx, y: gy, life: 0.9, max: 0.9 });  // vết nứt
    const rockN = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 6 : 12;   // [GFX]
    for (let i = 0; i < rockN; i++) tanBaseFx.push({ type: 'rock', x: gx + vfxRandom(-50, 50), y: gy - 4, vx: vfxRandom(-80, 320), vy: vfxRandom(-560, -260), r: vfxRandom(2.5, 6.5), rot: vfxRandom(0, 6), life: vfxRandom(0.55, 0.9), max: 0.9 });
    for (let i = 0; i < 10; i++) tanBaseFx.push({ type: 'dust', x: px + vfxRandom(-30, 200), y: gy - vfxRandom(2, 12), vx: vfxRandom(-40, 120), vy: vfxRandom(-60, -15), r: vfxRandom(8, 16), life: vfxRandom(0.45, 0.75), max: 0.75 });
    playTone(95, 0.28, 'sawtooth', 0.06);
    playTone(55, 0.34, 'square', 0.04);
  }
  function tanG4Punch() {   // Kong Gun luân phiên tay; cú thứ 4 là Kong Organ
    const organ = ++tanG4Combo % 4 === 0;
    const count = organ ? (gfxQuality === 'low' ? 4 : gfxQuality === 'medium' ? 5 : 6) : 1;
    const oy = player.height * 0.34;
    let best = null;
    obstacles.forEach(o => {
      const d = o.x - (player.x + player.width);
      if (!o.knockedByTan && TAN_G4_TARGETS.includes(o.type) && o.x + o.w > player.x && d < 380 && (!best || o.x < best.x)) best = o;
    });
    for (let i = 0; i < count; i++) {
      const left = organ ? i % 2 === 0 : tanG4Combo % 2 === 0;
      const ox = player.width * (left ? 0.15 : 0.85);
      let tx = player.x + ox + (organ ? vfxRandom(300, 380) : 380);
      let ty = player.y + oy + (organ ? vfxRandom(-60, 45) : 0);
      if (best && i === 0) { tx = best.x + best.w / 2; ty = best.y + best.h / 2; }
      tanBaseFx.push({ type: 'arm', ox, oy, tx, ty, s: organ ? 1.15 : 1.6, life: 0.38, max: 0.38 });
    }
    screenShake = Math.max(screenShake, 0.06);
    playTone(organ ? 110 : 150, 0.1, 'square', 0.03);
  }
  function tanG4Hit(f) {   // nắm đấm chạm đích: hất văng + lấp hố
    const sx = player.x + f.ox, sy = player.y + f.oy;
    f.hit = true;
    obstacles.forEach(o => {
      if (o.knockedByTan || o.x > f.tx + 30 || o.x + o.w < sx) return;
      const y = sy + (f.ty - sy) * clamp((o.x + o.w / 2 - sx) / Math.max(1, f.tx - sx), 0, 1);
      if (y > o.y - 40 && y < o.y + o.h + 40) tanBaseKnock(o, '#ff2d2d');
    });
    tanBaseFillPits(sx, f.tx + 40);
    tanBaseFx.push({ type: 'boom', x: f.tx, y: f.ty, life: 0.3, max: 0.3, delay: 0 });
  }
  function tanBaseActivate(duration) {
    tanKongFinal = false; tanG2PunchTimer = 0; tanG4Squash = 0; tanG3Lift = 0; tanG4Combo = 0; tanBaseFx = []; tanBaseTrail = []; tanG4ShotTimer = 0.15; tanG3PrevGround = player.onGround; tanBroomA = -1.6;
    if (tpCopy === 'tan') { tanBaseForm = 'broom'; return; }   // Triều Prime copy: khóa cứng Ném Chổi
    const r = Math.random();
    tanBaseForm = r < 0.50 ? 'broom' : r < 0.70 ? 'g2' : r < 0.90 ? 'g3' : 'g4';
    const cx = player.x + player.width / 2, cy = player.y + player.height * 0.5;
    if (tanBaseForm === 'g2') {
      phatPopup('💨 GEAR 2 · JET CHỔI!', '#ff6f85');
      showToast('💨 GEAR 2: Bốc hơi nước, tăng tốc 1,3×, miễn nhiễm va chạm & lướt qua hố nước!');
      burst(cx, cy, 26, false, '#ffb3c0');
      playTone(640, 0.18, 'sawtooth', 0.04); playTone(980, 0.14, 'triangle', 0.03);
    } else if (tanBaseForm === 'g3') {
      phatPopup('🧹 GEAR 3 · NẮM ĐẤM HAKI!', '#ffb347');
      showToast('🧹 GEAR 3: Mỗi cú chạm đất tạo sóng xung chấn quét sạch 320px phía trước!');
      tanG3Shockwave();   // 1 đợt xung chấn ngay khi bật chiêu
    } else if (tanBaseForm === 'g4') {
      phatPopup('👊 GEAR 4 · BOUNDMAN!', '#ff2d2d');
      showToast('👊 GEAR 4: Bọc Haki nảy cao su, miễn nhiễm 100%, càn quét mặt đất & bắn hạ vật cản trên cao!');
      burst(cx, cy, 30, false, '#ff2d2d');
      screenShake = Math.max(screenShake, 0.12);
      playTone(110, 0.3, 'sawtooth', 0.06); playTone(220, 0.2, 'square', 0.035);
    }
  }
  function tanBaseStep(dt, skillActive) {
    // hạt VFX luôn cập nhật để mờ dần tự nhiên
    for (const f of tanBaseFx) {
      f.life -= dt;
      if (f.type === 'rock') { f.x += (f.vx - speed * 0.35) * dt; f.y += f.vy * dt; f.vy += 1300 * dt; f.rot += dt * 9; }
      else if (f.type === 'dust' || f.type === 'steam') { f.x += (f.vx - speed * 0.35) * dt; f.y += f.vy * dt; f.r += dt * 18; }
      else if (f.type === 'quake' || f.type === 'pillar' || f.type === 'boom') f.x -= speed * 0.35 * dt;
    }
    tanBaseFx = tanBaseFx.filter(f => f.life > 0);
    if (tanBaseFx.length > 220) tanBaseFx.splice(0, tanBaseFx.length - 220);
    tanG4BounceFx = Math.max(0, tanG4BounceFx - dt * 5); tanG4Squash = Math.max(0, tanG4Squash - dt);
    if (state !== 'running' || selectedCharacter !== 'tan' || tanNikaOn('tan') || !skillActive || tanBaseForm === 'broom') {
      tanG3PrevGround = player.onGround; tanBaseTrail.length = 0; return;
    }
    const form = tanBaseForm;
    // dư ảnh (lưu độ cao những khung hình trước)
    tanBaseTrail.unshift(player.y);
    const trailMax = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 1 : 13;   // [GFX]
    if (tanBaseTrail.length > trailMax) tanBaseTrail.length = trailMax;
    if (form === 'g2' || form === 'g4') {
      tanBaseFillPits(player.x - 30, player.x + player.width + 130);
      tanBaseKnockTouched(form === 'g2' ? '#ff8fa3' : '#ff2d2d');
    }
    if (form === 'g2') {
      tanG2PunchTimer -= dt;
      if (tanG2PunchTimer <= 0) { tanG2PunchTimer = Math.max(0, tanG2PunchTimer + 0.045); tanG2Punch(); }
      const n = Math.random() < 0.5 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const head = Math.random() < 0.5;
        tanBaseFx.push({ type: 'steam', x: player.x + player.width * vfxRandom(0.2, 0.65), y: player.y + player.height * (head ? vfxRandom(0, 0.1) : vfxRandom(0.28, 0.42)), vx: vfxRandom(-170, -70), vy: vfxRandom(-110, -30), r: vfxRandom(4, 9), life: vfxRandom(0.35, 0.6), max: 0.6 });
      }
    } else if (form === 'g3') {
      if (player.onGround && !tanG3PrevGround) tanG3Shockwave();
      tanG3Lift += ((player.onGround ? 0 : 1) - tanG3Lift) * Math.min(1, dt * 14);
    } else if (form === 'g4') {
      if (player.onGround) {   // nảy cao su liên tục
        player.velocityY = -330; player.onGround = false; groundPlatform = null;
        tanG4BounceFx = 1; tanG4Squash = 0.08;
        tanBaseFx.push({ type: 'geppo', k: 1.5, x: player.x + player.width * 0.5, y: player.y + player.height + 3, life: 0.45, max: 0.45 });
        tanBaseFx.push({ type: 'geppo', x: player.x + player.width * 0.5, y: player.y + player.height, life: 0.35, max: 0.35 });
        playTone(vfxRandom(240, 300), 0.06, 'sine', 0.025);
      }
      const remain = skillActiveUntil - elapsedRun;
      if (!tanKongFinal && remain <= 1.5) { tanKongFinal = true; tanKingKongGun(); }   // King Kong Gun
      tanG4ShotTimer -= dt;
      if (tanG4ShotTimer <= 0) { tanG4ShotTimer = Math.max(0, tanG4ShotTimer + 0.4); tanG4Punch(); }
      tanBaseFx.filter(f => f.type === 'arm' && !f.hit && 1 - f.life / f.max >= 0.45).forEach(tanG4Hit);
      if (Math.random() < dt * 10) {
        const cx = player.width * 0.5, cy = player.height * 0.5, a = vfxRandom(0, Math.PI * 2), r0 = vfxRandom(20, 34), r1 = r0 + vfxRandom(16, 28);
        tanBaseFx.push({ type: 'bolt', x1: cx + Math.cos(a) * r0, y1: cy + Math.sin(a) * r0 * 1.3, x2: cx + Math.cos(a + 0.3) * r1, y2: cy + Math.sin(a + 0.3) * r1 * 1.3, life: 0.12, max: 0.12 });
      }
    }
    tanG3PrevGround = player.onGround;
  }
  // ----- VFX Canvas Gear 2/3/4 — layer 'back' (sau nhân vật) / 'front' (trước nhân vật) -----
  const tanTintCache = new Map();
  function tanTinted(img, color) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    const key = img.src + '|' + color;
    let c = tanTintCache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    const sc = Math.min(1, 240 / img.naturalHeight);
    c.width = Math.max(1, Math.round(img.naturalWidth * sc)); c.height = Math.max(1, Math.round(img.naturalHeight * sc));
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    tanTintCache.set(key, c);
    return c;
  }
  // ----- [GFX-TÂN] Chi tiết cao cho 3 Gear (chỉ thị giác, không đụng va chạm / gameRand) -----
  const TAN_G4_SCALE = 1.22;
  const tanG4Now = () => tanBaseGearNow() && tanBaseForm === 'g4';
  // Nắm đấm tàn ảnh bản nhẹ (không gradient) để vẽ được thật nhiều
  function drawTanGhostFist(x, y, s, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ff3b5c'; ctx.strokeStyle = '#ffe3e8'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x, y, 12 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let k = -1; k <= 1; k++) {   // đốt ngón tay
      ctx.beginPath(); ctx.arc(x + 9 * s, y + k * 5.4 * s, 3.4 * s, -1.4, 1.4); ctx.stroke();
    }
  }
  function drawTanJetArm(f, t) {
    const sx = player.x + f.ox, sy = player.y + f.oy;
    const ext = t < 0.45 ? t / 0.45 : Math.max(0, 1 - (t - 0.45) / 0.55);
    const x = sx + (f.tx - sx) * ext, y = sy + (f.ty - sy) * ext;
    const a = Math.atan2(f.ty - sy, f.tx - sx);
    ctx.lineCap = 'round'; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y);
    ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 7; gStroke('#ff3b5c', 13);
    ctx.strokeStyle = '#ffc2cd'; ctx.lineWidth = 2; ctx.stroke();
    if (t < 0.45) {   // vệt tàn ảnh + chớp hơi nước ở vai
      [0.14, 0.28].forEach((d, i) => drawTanGhostFist(x - Math.cos(a) * d * 130, y - Math.sin(a) * d * 130, 0.75 - i * 0.15, 0.4 - i * 0.18));
      ctx.globalAlpha = 0.7 * (1 - t / 0.45); ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(sx, sy, 5 + t * 18, 0, Math.PI * 2); ctx.fill();
    }
    drawTanGhostFist(x, y, 0.95, 1);
    const k = t < 0.45 ? 0 : (t - 0.45) / 0.55;   // vòng phá bức tường âm thanh ở điểm đích
    if (t > 0.3) {
      const rx = t < 0.45 ? f.tx : f.tx + k * 8;
      ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.ellipse(rx, f.ty, 5 + k * 9, 12 + k * 20, a, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 - k * 2; gStroke('#ffffff', 8);
    }
    ctx.globalAlpha = 1;
  }
  // Cánh tay cao su Haki đen bóng giữa 2 điểm
  function drawTanHakiArm(x0, y0, x1, y1, w) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    ctx.save();
    ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    g.addColorStop(0, '#050003'); g.addColorStop(0.28, '#4a1220'); g.addColorStop(0.5, '#160208'); g.addColorStop(1, '#050003');
    ctx.fillStyle = g;
    gFillRect('#ff1a1a', 16, 0, -w / 2, len, w);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';   // vệt bóng
    ctx.fillRect(0, -w * 0.3, len, Math.max(1.5, w * 0.07));
    ctx.strokeStyle = 'rgba(255,45,45,0.7)'; ctx.lineWidth = 1.6;
    const veins = gfxQuality === 'low' ? 1 : 3;
    for (let i = 0; i < veins; i++) {
      const yy = -w * 0.15 + i * w * 0.22;
      ctx.beginPath(); ctx.moveTo(0, yy);
      for (let x = 24; x < len; x += 24) ctx.lineTo(x, yy + Math.sin(worldTime * 9 + i + x * 0.05) * 3);
      ctx.lineTo(len, yy); ctx.stroke();
    }
    ctx.restore();
  }
  function drawTanCrack(f, t) {
    ctx.globalAlpha = clamp((1 - t) * 2.2, 0, 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const n = gfxQuality === 'low' ? 4 : gfxQuality === 'medium' ? 6 : 9;
    const grow = clamp((t - 0.2) * 6, 0, 1);   // nứt lan ra khi nắm đấm chạm đất
    if (!grow) return;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.2, L = (46 + nightHash(i + 3) * 52) * grow;
      ctx.moveTo(f.x, f.y + 3);
      for (let s = 1; s <= 3; s++) {
        const d = L * s / 3, j = (nightHash(i * 7 + s) - 0.5) * 12;
        ctx.lineTo(f.x + Math.cos(a) * d + j, f.y + 3 + Math.max(-2, Math.sin(a) * d * 0.3 + j * 0.3));
      }
    }
    ctx.strokeStyle = '#120003'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#ff8a1f'; ctx.lineWidth = 1.4; gStroke('#ff5a1f', 8);
  }
  function drawTanKingKong(f, t) {
    const reach = clamp(t / 0.35, 0, 1), k = 1 - Math.pow(1 - reach, 3);
    const fade = clamp((1 - t) / 0.25, 0, 1);
    const sx = player.x + player.width * 0.7, sy = player.y + player.height * 0.28;
    const fx = sx + (f.tx - sx) * k, fy = sy + (f.ty - 56 - sy) * k;
    const sc = 1.4 + 2.8 * k;   // phóng tới đúng 4.2
    const ang = Math.atan2(f.ty - 56 - sy, f.tx - sx);
    const wx = fx - Math.cos(ang) * 24 * sc, wy = fy - Math.sin(ang) * 24 * sc;   // cổ tay
    ctx.globalAlpha = fade;
    drawTanHakiArm(sx, sy, wx, wy, 20 + 52 * k);
    drawHakiFist(fx, fy, sc, ang);
    // sét Haki Bá Vương đỏ–đen bọc cánh tay và nắm đấm
    const bolts = gfxQuality === 'low' ? 2 : gfxQuality === 'medium' ? 5 : 10;
    for (let i = 0; i < bolts; i++) {
      const u = vfxRandom(0.1, 1), bx = sx + (fx - sx) * u, by = sy + (fy - sy) * u;
      const r = 30 + u * 80;
      tanBolt(bx + vfxRandom(-20, 20), by + vfxRandom(-20, 20), bx + vfxRandom(-r, r), by + vfxRandom(-r, r), true);
    }
    if (reach < 1) return;
    // sóng xung kích toàn màn hình
    const w = clamp((t - 0.35) / 0.65, 0, 1), maxR = Math.hypot(width, height);
    ctx.globalAlpha = Math.max(0, 0.28 - w);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height);
    const rings = gfxQuality === 'low' ? 1 : 3;
    for (let i = 0; i < rings; i++) {
      const r = 40 + clamp(w - i * 0.08, 0, 1) * maxR;
      ctx.globalAlpha = (1 - w) * (1 - i * 0.2);
      ctx.beginPath(); ctx.arc(f.tx, f.ty - 56, r, 0, Math.PI * 2);
      ctx.strokeStyle = ['#14000a', '#ff2d2d', '#ffffff'][i]; ctx.lineWidth = (14 - i * 4) * (1 - w) + 2; gStroke('#ff1a1a', 16);
    }
  }
  // Khăn mây Hagoromo: một dải liền uốn lượn qua vai (Boundman)
  function drawTanHagoromo(cx, y, w, h) {
    const t = worldTime * 5, wv = (p) => Math.sin(t + p) * h * 0.05;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.95, y + h * 0.75 + wv(0));
    ctx.bezierCurveTo(cx - w * 0.45, y + h * 0.85 + wv(1), cx - w * 0.75, y + h * 0.2 + wv(2), cx - w * 0.3, y + h * 0.22);
    ctx.bezierCurveTo(cx - w * 0.15, y - h * 0.22 + wv(3), cx + w * 0.15, y - h * 0.22 + wv(3), cx + w * 0.3, y + h * 0.22);
    ctx.bezierCurveTo(cx + w * 0.75, y + h * 0.2 + wv(4), cx + w * 0.4, y + h * 0.75 + wv(5), cx + w * 0.72, y + h * 0.66 + wv(6));
    ctx.strokeStyle = 'rgba(160,215,255,0.55)'; ctx.lineWidth = h * 0.13; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.075; gStroke('#cfeaff', h * 0.16);
    ctx.restore();
  }
  // Họa tiết Haki ngọn lửa đỏ–đen quanh hai vai và ngực (tọa độ theo khung ảnh đã phóng to)
  function drawTanG4Haki(x, y, w, h) {
    const tongues = gfxQuality === 'low' ? 2 : gfxQuality === 'medium' ? 3 : 4;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [-1, 1].forEach(side => {
      for (let i = 0; i < tongues; i++) {   // lưỡi lửa bốc từ vai
        const bx = x + w * (0.5 + side * (0.18 + i * 0.09)), by = y + h * (0.46 + i * 0.015);
        const sway = Math.sin(worldTime * 9 + i * 1.9 + side) * 4;
        const len = h * (0.2 - i * 0.022), bw = h * 0.045;
        const tx = bx + side * len * 0.45 + sway, ty = by - len;
        ctx.beginPath();
        ctx.moveTo(bx - bw, by);
        ctx.bezierCurveTo(bx - bw * 1.6, by - len * 0.55, tx + sway, ty + len * 0.35, tx, ty);
        ctx.bezierCurveTo(tx - sway, ty + len * 0.5, bx + bw * 1.8, by - len * 0.35, bx + bw, by);
        ctx.quadraticCurveTo(bx, by + bw, bx - bw, by);
        ctx.fillStyle = 'rgba(20,0,8,0.85)'; ctx.fill();
        ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 1.6; gStroke('#ff1a1a', 8);
      }
      // hoa văn uốn lượn từ vai vào ngực
      const wave = Math.sin(worldTime * 6 + side) * h * 0.012;
      ctx.beginPath();
      ctx.moveTo(x + w * (0.5 + side * 0.3), y + h * 0.45);
      ctx.bezierCurveTo(x + w * (0.5 + side * 0.24), y + h * 0.58 + wave, x + w * (0.5 + side * 0.12), y + h * 0.44 - wave, x + w * (0.5 + side * 0.04), y + h * 0.55);
      ctx.quadraticCurveTo(x + w * (0.5 + side * 0.1), y + h * 0.62, x + w * (0.5 + side * 0.15), y + h * 0.56 + wave);
      ctx.strokeStyle = '#14000a'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 1.4; ctx.stroke();
    });
    ctx.restore();
  }
  function drawTanGearExtras(layer) {
    if (!tanBaseFx.length) return;
    ctx.save();
    for (const f of tanBaseFx) {
      const t = f.max ? 1 - f.life / f.max : 0;
      if (f.type === 'jetArm' && layer === 'front') {
        drawTanJetArm(f, t);
      } else if (f.type === 'sonic' && layer === 'back') {
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = '#ffd0da'; ctx.lineWidth = 3 * (1 - t) + 1;
        ctx.beginPath(); ctx.arc(f.x, f.y, 20 + t * 150, -1.2, 1.2); ctx.stroke();
      } else if (f.type === 'crack' && layer === 'back') {
        drawTanCrack(f, t);
      } else if (f.type === 'geppo' && layer === 'back') {
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 3 * (1 - t) + 1;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, (14 + t * 46) * (f.k || 1), (5 + t * 9) * (f.k || 1), 0, 0, Math.PI * 2); ctx.stroke();
      } else if (f.type === 'kong' && layer === 'front') {
        drawTanKingKong(f, t);
      }
    }
    ctx.restore();
  }
  function drawTanBaseGearVfx(layer) {
    const fxOnly = !tanBaseGearNow();
    drawTanGearExtras(layer);   // [GFX-TÂN] Gear 2/3/4 bổ sung
    if (fxOnly && !tanBaseFx.length) return;
    const form = tanBaseForm;
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.5;
    ctx.save();
    if (layer === 'back') {
      if (!fxOnly && form === 'g2') {
        // dư ảnh hồng cam kéo dài sau lưng theo vận tốc
        const ghost = tanTinted(activePlayerImage(), '#ff2e63');
        if (ghost) {
          const w = player.height * (ghost.width / ghost.height);
          const gap = 12 + speed * 0.035;
          [0.6, 0.45, 0.32, 0.2].forEach((a, i) => {
            const y = tanBaseTrail[Math.min(tanBaseTrail.length - 1, (i + 1) * 3)] ?? player.y;
            ctx.globalAlpha = a;
            ctx.drawImage(ghost, cx - w / 2 - gap * (i + 1), y, w, player.height);
          });
          ctx.globalAlpha = 1;
        }
        const rg = ctx.createRadialGradient(cx, cy, player.height * 0.1, cx, cy, player.height * 0.85);
        rg.addColorStop(0, 'rgba(255, 77, 109, 0.25)'); rg.addColorStop(0.6, 'rgba(255, 77, 109, 0.14)'); rg.addColorStop(1, 'rgba(255, 77, 109, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.ellipse(cx, cy, player.width * 1.05 + Math.sin(worldTime * 18) * 3, player.height * 0.78, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(255, 140, 160, ${0.45 + Math.sin(worldTime * 16) * 0.15})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(cx, cy, player.width * 0.66, player.height * 0.6, 0, 0, Math.PI * 2); gStroke('#ff4d6d', 12);
      }
      if (!fxOnly && form === 'g3') {
        const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, player.height * 0.8);
        rg.addColorStop(0, 'rgba(255, 179, 71, 0.2)'); rg.addColorStop(1, 'rgba(255, 120, 40, 0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(cx, cy, player.width, player.height * 0.75, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (!fxOnly && form === 'g4') {
        const pulse = 1 + Math.sin(worldTime * 12) * 0.04 + tanG4BounceFx * 0.06;
        const rx = player.width * 0.78 * TAN_G4_SCALE * pulse, ry = player.height * 0.66 * TAN_G4_SCALE * pulse;
        const rg = ctx.createRadialGradient(cx, cy, player.height * 0.15, cx, cy, ry * 1.1);
        rg.addColorStop(0, 'rgba(20, 0, 8, 0)'); rg.addColorStop(0.7, 'rgba(20, 0, 8, 0.28)'); rg.addColorStop(1, 'rgba(120, 0, 10, 0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#14000a'; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 2.2; gStroke('#ff1a1a', 14);
      }
      // sóng xung chấn elip lan dọc mặt đường (Gear 3)
      tanBaseFx.forEach(f => {
        if (f.type !== 'quake') return;
        const t = (f.max - f.life - f.delay) / (f.max - f.delay);
        if (t < 0 || t > 1) return;
        const rx = 30 + t * 320, ry = 8 + t * 18, a = 1 - t;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.ellipse(f.x + rx * 0.45, f.y, rx, ry, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = '#ff4a1c'; ctx.lineWidth = 5 * a + 1.5; gStroke('#ff5a1f', 14);
        ctx.beginPath(); ctx.ellipse(f.x + rx * 0.45, f.y, rx * 0.86, ry * 0.8, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5 * a + 1; gStroke('#ffb347', 10);
        ctx.globalAlpha = 1;
      });
    } else {
      // ---- lớp trước nhân vật ----
      if (!fxOnly && form === 'g2') {
        const nx = player.x + player.width * 0.95, ny = cy;
        for (let i = 0; i < 3; i++) {   // vòng cung xé gió trắng-hồng trước mũi
          const ph = (worldTime * 5 + i / 3) % 1;
          const r = player.height * (0.38 + ph * 0.32);
          ctx.globalAlpha = (1 - ph) * 0.8;
          ctx.beginPath(); ctx.ellipse(nx - r * 0.35, ny, r * 0.42, r, 0, -1.15, 1.15);
          ctx.strokeStyle = i % 2 ? '#ffd1da' : '#ffffff'; ctx.lineWidth = 2.6 - ph * 1.5; gStroke('#ff8fa3', 8);
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) {   // vệt gió
          const yy = player.y + player.height * (0.15 + i * 0.22), len = 30 + ((worldTime * 700 + i * 53) % 60);
          const xx = player.x - 10 - ((worldTime * 900 + i * 97) % 90);
          ctx.globalAlpha = 0.45; ctx.strokeStyle = '#ffe3e8'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - len, yy); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (!fxOnly && form === 'g2') {   // 2 quạt mờ: tay vung quá nhanh
        const fx = player.x + player.width * 0.65;
        [0.34, 0.52].forEach((k, i) => {
          const fy = player.y + player.height * k, j = Math.sin(worldTime * 60 + i * 2) * 0.12;
          const r = player.width * (0.95 - i * 0.12);
          ctx.fillStyle = i ? 'rgba(255,255,255,0.3)' : 'rgba(255,59,92,0.34)';
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.arc(fx, fy, r, -0.55 + j, 0.45 + j); ctx.closePath(); ctx.fill();
          for (let n = 0; n < 3; n++) drawTanGhostFist(fx + r * 0.85, fy + (n - 1) * r * 0.3 + j * 40, 0.55, 0.45);
          ctx.globalAlpha = 1;
        });
      }
      if (!fxOnly && form === 'g3') {
        const hx = player.x + player.width * 0.65, hy = player.y + player.height * 0.36, S = 2.5;
        const rest = { x: hx + 22 + 24 * S, y: hy, a: 0 };
        const high = { x: player.x + player.width * 0.5, y: player.y - 26 * S, a: -Math.PI / 2 };
        const mix = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, a: p.a + (q.a - p.a) * k });
        let pose = mix(rest, high, tanG3Lift);
        const slam = tanBaseFx.find(f => f.type === 'slam');
        if (slam) {
          const el = slam.max - slam.life, a = 1.1;
          const gy = player.onGround && groundPlatform ? groundPlatform.y : groundY;
          const hit = { x: player.x + player.width * 0.5 + 150 - Math.cos(a) * 30 * S, y: gy - Math.sin(a) * 30 * S, a };
          pose = el < 0.18 ? mix(high, hit, (el / 0.18) ** 2) : mix(hit, rest, clamp((el - 0.18) / (slam.max - 0.18), 0, 1));
        }
        drawTanHakiArm(hx, hy, pose.x - Math.cos(pose.a) * 24 * S, pose.y - Math.sin(pose.a) * 24 * S, 28);
        drawHakiFist(pose.x, pose.y, S, pose.a);
      }
      tanBaseFx.forEach(f => {
        const a = clamp(f.life / f.max, 0, 1);
        if (f.type === 'steam') {
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          g.addColorStop(0, `rgba(255,255,255,${0.75 * a})`); g.addColorStop(0.6, `rgba(255,190,205,${0.45 * a})`); g.addColorStop(1, 'rgba(255,170,190,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        } else if (f.type === 'dust') {
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          g.addColorStop(0, `rgba(235,222,200,${0.6 * a})`); g.addColorStop(1, 'rgba(200,180,150,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        } else if (f.type === 'rock') {
          ctx.save(); ctx.globalAlpha = a; ctx.translate(f.x, f.y); ctx.rotate(f.rot);
          ctx.fillStyle = '#7a5a3a'; ctx.strokeStyle = '#3c2a1a'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(-f.r, -f.r * 0.4); ctx.lineTo(-f.r * 0.2, -f.r); ctx.lineTo(f.r, -f.r * 0.3); ctx.lineTo(f.r * 0.6, f.r * 0.8); ctx.lineTo(-f.r * 0.7, f.r * 0.6); ctx.closePath();
          ctx.fill(); ctx.stroke(); ctx.restore();
        } else if (f.type === 'pillar') {
          const t = 1 - a, h = 40 + t * 150, w = 22 + t * 46;
          const g = ctx.createLinearGradient(0, f.y, 0, f.y - h);
          g.addColorStop(0, `rgba(255,255,255,${0.8 * a})`); g.addColorStop(0.5, `rgba(240,228,210,${0.45 * a})`); g.addColorStop(1, 'rgba(240,228,210,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(f.x - w * 0.35, f.y); ctx.quadraticCurveTo(f.x - w * 0.7, f.y - h * 0.6, f.x - w * 0.5, f.y - h);
          ctx.lineTo(f.x + w * 0.5, f.y - h); ctx.quadraticCurveTo(f.x + w * 0.7, f.y - h * 0.6, f.x + w * 0.35, f.y); ctx.closePath(); ctx.fill();
        } else if (f.type === 'ring') {
          const t = 1 - a;
          ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(f.x, f.y, 14 + t * 42, 4 + t * 8, 0, 0, Math.PI * 2);
          ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 2; gStroke('#ff1a1a', 8); ctx.globalAlpha = 1;
        } else if (f.type === 'bolt') {
          ctx.globalAlpha = a;
          tanBolt(player.x + f.x1, player.y + f.y1, player.x + f.x2, player.y + f.y2, true);
          ctx.globalAlpha = 1;
        } else if (f.type === 'arm') {
          // 3 pha: nén vào vai → phóng thẳng → co rút
          const t = 1 - f.life / f.max;
          const sx = player.x + f.ox, sy = player.y + f.oy;
          const ext = t < 0.25 ? -0.08 * (t / 0.25) : t < 0.65 ? Math.min(1, (t - 0.25) / 0.2) : 1 - (t - 0.65) / 0.35;
          const ex = sx + (f.tx - sx) * ext, ey = sy + (f.ty - sy) * ext;
          if (t < 0.25) {
            ctx.beginPath(); ctx.arc(sx, sy, 30 - t * 80, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; gStroke('#ffffff', 7);
          }
          drawTanHakiArm(sx, sy, ex, ey, 16);
          if (t >= 0.25 && t < 0.65 && gfxQuality !== 'low') {
            for (let i = 0; i < 2; i++) {
              const u = vfxRandom(0.2, 1), bx = sx + (ex - sx) * u, by = sy + (ey - sy) * u;
              tanBolt(bx, by, bx + vfxRandom(-26, 26), by + vfxRandom(-26, 26), true);
            }
          }
          drawHakiFist(ex, ey, f.s, Math.atan2(f.ty - sy, f.tx - sx));
        } else if (f.type === 'boom') {
          const t = (f.max - f.life - f.delay) / (f.max - f.delay);
          if (t < 0) return;
          const r = 10 + t * 58;
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
          g.addColorStop(0, `rgba(255,255,255,${0.85 * (1 - t)})`); g.addColorStop(0.4, `rgba(255,60,60,${0.5 * (1 - t)})`); g.addColorStop(1, 'rgba(40,0,10,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1 - t;
          ctx.beginPath(); ctx.arc(f.x, f.y, r * 0.9, 0, Math.PI * 2);
          ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 3; gStroke('#ff1a1a', 12);
          ctx.globalAlpha = 1;
        }
      });
    }
    ctx.restore();
  }
  function drawBroom(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(-8, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#8f1d1d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(14, 0); ctx.stroke();
    ctx.strokeStyle = '#e53935'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(14, 0); ctx.stroke();
    ctx.fillStyle = '#ff7a2f';
    ctx.beginPath(); ctx.moveTo(12, -3); ctx.lineTo(21, -12); ctx.lineTo(21, 12); ctx.lineTo(12, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f1d23f';
    ctx.beginPath(); ctx.moveTo(21, -12); ctx.lineTo(42, -16); ctx.lineTo(42, 16); ctx.lineTo(21, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160, 125, 20, .75)'; ctx.lineWidth = 1.2;
    for (let i = -12; i <= 12; i += 6) { ctx.beginPath(); ctx.moveTo(22, i * 0.9); ctx.lineTo(42, i * 1.2); ctx.stroke(); }
    ctx.restore();
  }
  function drawBrooms() {
    brooms.forEach(b => {
      const maxDist = b.mega ? width + 120 : BROOM_RANGE;
      const t = b.travel / maxDist;
      ctx.save();
      ctx.globalAlpha = b.mega ? 1 : clamp(1 - Math.max(0, t - 0.75) / 0.25, 0, 1);
      ctx.translate(b.x0 + b.travel, b.y - (b.mega ? 0 : Math.sin(t * Math.PI) * 10));
      if (b.mega) {
        ctx.scale(2.5, 2.5);
        // FAKE GLOW: 2 vầng tròn vàng mờ phía sau chổi khổng lồ (thay shadowBlur)
        ctx.fillStyle = 'rgba(255, 211, 77, 0.10)'; ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 211, 77, 0.18)'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      }
      drawBroom(0, 0, b.angle);
      ctx.restore();
    });
  }
  

  // =====================================================================
  // V23 — PHÁT · TÍCH NỘ QUYỀN CHỦ ĐỘNG
  // Nạp Nộ: +10 mỗi chướng ngại vượt qua (hoặc đạn / tên lửa Boss né được), +10 mỗi 250m. Đủ Nộ → bấm nút / E / S,
  // hoặc tự kích hoạt cứu nguy khi sắp va chạm. Trong lúc bật chiêu: miễn nhiễm 100% + 1 trong 3 hiệu ứng, không tích thêm Nộ.
  // =====================================================================
  // =====================================================================
  // V24 — ÔNG HAI · LÀO THỦ TU TIÊN (bay trên điếu cày, nhả vòng khói)
  // =====================================================================
  const ONGHAI_RING_RANGE = 380;
  const ONGHAI_RING_SPEED = 760;
  const ONGHAI_RING_INTERVAL = 0.45;
  const ONGHAI_LAND_CLEAR = 180;
  const onghaiActiveNow = () => selectedCharacter === 'onghai' && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil;

  // ----- Ông Hai: "Gọi Duy" (dạng Duy: 1 mạng + 1 giáp riêng, không kỹ năng) -----
  const onghaiDuyReady = () => selectedCharacter === 'onghai' && state === 'running' && !onghaiDuyForm && !onghaiActiveNow() && !onghaiLanding && onghaiDuyCdLeft <= 0;
  // V26.9: đang ở dạng Duy → bấm nút / phím E · S để quay về Ông Hai (áp hồi chiêu Gọi Duy + bất tử 0,6s)
  let ohLastToggle = 0;   // chống dội: chặn bấm liên tiếp < 300ms (Gọi Duy / Về Ông Hai)
  function onghaiBackToHai() {
    if (selectedCharacter !== 'onghai' || state !== 'running' || !onghaiDuyForm) return false;
    if (performance.now() - ohLastToggle < 300) return false;
    ohLastToggle = performance.now();
    onghaiDuyForm = false; onghaiDuyArmor = 0;
    onghaiDuyCdLeft = (onghaiDuyCalls <= 3 ? 40 : 50) * (hourglassRun ? 0.85 : 1);   // V28.5: Gọi Duy 60s→40s (3 lần đầu), 75s→50s (từ lần 4)
    onghaiDuyGraceUntil = elapsedRun + 0.6;
    updateShield(false);
    burst(player.x + player.width / 2, player.y + player.height / 2, 24, false, '#ffb52e');
    phatPopup('VỀ ÔNG HAI!', '#ffb52e');
    showToast('VỀ ÔNG HAI! Hồi chiêu được mở khóa, bất tử 0,6 giây.');
    playTone(300, 0.18, 'triangle', 0.05);
    return true;
  }
  function activateOnghaiDuy() {
    if (onghaiDuyForm) return onghaiBackToHai();
    if (!onghaiDuyReady()) return false;
    if (performance.now() - ohLastToggle < 300) return false;
    ohLastToggle = performance.now();
    onghaiDuyForm = true; onghaiDuyArmor = 1; onghaiDuyCalls++;
    onghaiFlying = false; onghaiLanding = false;
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    updateShield(false);
    burst(player.x + player.width / 2, player.y + player.height / 2, 26, false, '#9be4ff');
    phatPopup('GỌI DUY!', '#9be4ff');
    showToast('GỌI DUY! Duy xuất hiện với 1 mạng + 1 giáp riêng (không có kỹ năng).');
    playTone(420, 0.2, 'triangle', 0.05);
    return true;
  }
  // Trả về true nếu đòn đánh đã được xử lý (bỏ qua / Duy đỡ). pit != null: rơi hố nước.
  function onghaiDuyTakeHit(pit) {
    if (selectedCharacter !== 'onghai') return false;
    if (elapsedRun < onghaiDuyGraceUntil) return true;   // bất tử ngắn: bỏ qua sát thương
    if (!onghaiDuyForm) return false;
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.5;
    if (onghaiDuyArmor > 0) {
      onghaiDuyArmor = 0;
      onghaiDuyGraceUntil = elapsedRun + 1.0;
      updateShield(true);
      burst(cx, cy, 22, false, '#9be4ff');
      showToast('GIÁP DUY VỠ! Duy còn 1 mạng.');
      playTone(250, 0.16, 'triangle', 0.045);
    } else {
      onghaiDuyForm = false;
      onghaiDuyGraceUntil = elapsedRun + 1.1;
      onghaiDuyCdLeft = (onghaiDuyCalls <= 3 ? 40 : 50) * (hourglassRun ? 0.85 : 1);   // V28.5: Gọi Duy 60s→40s (3 lần đầu), 75s→50s (từ lần 4)
      updateShield(true);
      burst(cx, cy, 26, false, '#ffb52e');
      showToast('DUY HẾT MẠNG! Trở về Ông Hai, hồi chiêu được mở khóa.');
      playTone(200, 0.2, 'triangle', 0.05);
    }
    if (pit) {
      pit.absorbed = true;
      player.velocityY = -player.jumpPower * (onghaiDuyForm ? 0.95 : 0.85);   // nảy lên khỏi hố
      player.onGround = false;
      groundPlatform = null;
    }
    return true;
  }

  // =====================================================================
  // V28.5 — SUPER TIẾN · chỉ dùng Math.random / vfxRandom (không đụng window.gameRand → Solo 1v1 không lệch seed)
  // Fake Glow gStroke/gFill, không dùng ctx.shadowBlur
  // =====================================================================
  const stSelected = () => selectedCharacter === 'supertien';
  const stPassiveNow = () => stSelected() && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil;
  const stFlyNow = () => stSelected() && !tpCopy && state === 'running' && stFlying;
  const stGraceNow = () => stSelected() && state === 'running' && elapsedRun < stGraceUntil;
  const stCtl = () => stFlyNow() || stPassiveNow();   // đang tự điều khiển độ cao (bỏ qua trọng lực thường)
  const stHolding = () => stHoldKey || stHoldPtrs.size > 0;
  function stFlyDuration() {   // 7,5s — chỉ chịu 🔋 +15% và Boss -50% (không chịu Pet / nâng cấp)
    let v = ST_FLY_BASE;
    if (state === 'running' && durationRun) v = Math.round(v * 1.15 * 10) / 10;
    if (state === 'running' && bossMode) v = Math.round(v * window.GameBridge.boss.cfg.skillMult * 10) / 10;
    return v;
  }
  function stResetPassive() { stPassiveWas = false; stAng = 0; stFlyK = 0; }
  function stReset() {
    stFlying = false; stFlyUntil = 0; stFlyLen = ST_FLY_BASE; stFlyReadyAt = 0; stGraceUntil = 0; stLandHold = false; stLandCap = 0;
    stHoldKey = false; stHoldPtrs.clear(); stLastToggle = 0; stCapePhase = 0;
    stFlyCount = 0;
    stResetPassive();
  }
  function stActivateFly() {
    if (!stSelected() || tpRun || state !== 'running') return false;
    if (stFlying || stPassiveNow() || elapsedRun < stFlyReadyAt) return false;
    if (performance.now() - stLastToggle < 250) return false;   // chống dội nút
    stLastToggle = performance.now();
    stFlying = true; stFlyLen = stFlyDuration(); stFlyUntil = elapsedRun + stFlyLen;
    stFlyReadyAt = Infinity;   // hồi chiêu cố định 15s chỉ bắt đầu tính khi hết giờ bay
    stLandHold = false;
    player.airJumpsLeft = 0; player.floaty = false;
    if (player.onGround || groundPlatform) { player.onGround = false; groundPlatform = null; player.velocityY = -260; }
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    burst(player.x + player.width * 0.4, player.y + player.height * 0.9, 16, false, '#ff4d4d');
    burst(player.x + player.width * 0.4, player.y + player.height * 0.9, 8, false, '#ffd84a');
    stFlyCount++;   // V28.6
    const healed = !tpCopy && stFlyCount % 3 === 0 && spareHits < runMaxSpare;
    if (healed) { spareHits++; updateShield(false); }
    phatPopup(healed ? 'BAY LƯỢN! +1 GIÁP' : 'BAY LƯỢN!', healed ? '#7dffb0' : '#ffd84a');
    showToast(`🦸 BAY LƯỢN TỰ DO ${stFlyLen}s — giữ chạm màn hình (hoặc Space / ↑ / W) để bay lên, thả tay để hạ từ từ. Chưa miễn nhiễm va chạm!${healed ? ' +1 Giáp bảo hộ.' : ''}`);
    playTone(380, 0.18, 'triangle', 0.05); playTone(760, 0.14, 'sine', 0.03);
    return true;
  }
  function stEndFly() {
    stFlying = false;
    stFlyReadyAt = elapsedRun + ST_FLY_CD;
    stGraceUntil = elapsedRun + ST_GRACE; stLandHold = true; stLandCap = elapsedRun + 1.4;
    burst(player.x + player.width * 0.5, player.y + player.height, 12, false, '#ffd84a');
    phatPopup('HẠ CÁNH!', '#ffffff');
    showToast('HẾT GIỜ BAY: bất tử 0,6 giây để đáp đất an toàn!');
    playTone(300, 0.16, 'triangle', 0.04);
  }
  // Kích hoạt từ activateSkill() (cả khi Triều Prime copy): chuyển sang bay ngang + laser
  function stStartPassive(duration) {
    if (stFlying) { stFlying = false; stFlyReadyAt = elapsedRun + ST_FLY_CD; }   // chiêu thụ động chiếm quyền bay; chiêu chủ động bắt đầu đếm hồi chiêu bình thường
    stGraceUntil = 0; stLandHold = false;
    stPassiveWas = true;
    player.onGround = false; groundPlatform = null; player.velocityY = -200;
    tanFlash = Math.max(tanFlash, 0.18);
    screenShake = Math.max(screenShake, 0.1);
    waterPits.forEach(p => { if (!p.filled && p.x < player.x + player.width + 140 && p.x + p.w > player.x - 30) p.filled = true; });
    showToast(`🦸 SIÊU NHÂN LASER: bay ngang ${duration} giây, miễn nhiễm va chạm — 2 tia laser từ mắt thiêu rụi mọi vật cản trong ${ST_LASER_RANGE}px!`);
    burst(player.x + player.width * 0.6, player.y + player.height * 0.35, 22, false, '#ff3b2a');
    burst(player.x + player.width * 0.6, player.y + player.height * 0.35, 10, false, '#ffd84a');
    playTone(140, 0.3, 'sawtooth', 0.05); playTone(880, 0.2, 'triangle', 0.035);
  }
  function stGeom(ang) {   // hình học sprite (xoay quanh tâm), trả về hàm đổi toạ độ cục bộ (u,v ∈ 0..1) → thế giới
    const ratio = stSprite.naturalWidth && stSprite.naturalHeight ? stSprite.naturalWidth / stSprite.naturalHeight : 0.714;
    const h = player.height, hw = h * ratio;
    const bob = player.onGround && state === 'running' && !stCtl() ? Math.abs(Math.sin(player.runPhase)) * 2 : 0;
    const cx = player.x + player.width / 2, cy = player.y + bob + h / 2;
    const c = Math.cos(ang), sn = Math.sin(ang);
    const pt = (u, v) => { const dx = (u - 0.5) * hw, dy = (v - 0.5) * h; return { x: cx + dx * c - dy * sn, y: cy + dx * sn + dy * c }; };
    return { hw, h, cx, cy, pt };
  }
  function stEye() {   // vị trí mắt (điểm phát laser)
    if (tpRun || !(stSprite.complete && stSprite.naturalWidth > 0)) return { x: player.x + player.width * 0.78, y: player.y + player.height * 0.2 };
    return stGeom(stAng).pt(0.74, 0.175);
  }
  function stStep(dt, skillActive) {
    if (!stSelected() || state !== 'running') return;
    stCapePhase += dt * (skillActive || stFlying ? 12 : 6.5);
    stFlyK += ((skillActive || stFlying ? 1 : 0) - stFlyK) * Math.min(1, dt * 6);
    // tư thế: bay ngang khi Laser · chúi nhẹ khi bay lượn · thẳng khi chạy
    let target = 0;
    if (skillActive) target = 1.15;
    else if (stFlying) target = 0.5 + clamp(player.velocityY / 900, -0.25, 0.25);
    else if (!player.onGround && stGraceNow()) target = 0.25;
    stAng += (target - stAng) * Math.min(1, dt * 9);
    if (skillActive) {   // ===== SIÊU NHÂN LASER =====
      stPassiveWas = true;
      const targetY = groundY - player.height * ST_PASSIVE_H + Math.sin(worldTime * 3.2) * 5;
      player.y += (targetY - player.y) * Math.min(1, dt * 7);
      player.velocityY = 0; player.onGround = false; groundPlatform = null;
      const eye = stEye(), front = eye.x + ST_LASER_RANGE;
      waterPits.forEach(p => {
        if (!p.filled && p.x < player.x + player.width + 120 && p.x + p.w > player.x - 30) {
          p.filled = true; burst(player.x + player.width * 0.6, groundY - 4, 8, false, '#70e8ff');
        }
      });
      let killed = 0;
      obstacles.forEach(o => {
        if (o.ignored || o.type === 'trampoline' || o.x >= front || o.x + o.w <= player.x - 10) return;
        o.ignored = true; o.knockedBySuperTien = true; killed++;
        knockedObstacles.push({ ...o, vx: vfxRandom(240, 480), vy: vfxRandom(-700, -430), spin: vfxRandom(-12, 12), angle: 0, life: 1.4, knocked: true });
        unlinkCoconutDecor(o);
        burst(o.x + o.w / 2, o.y + o.h / 2, 5, false, '#ff4a2a');
      });
      if (killed) {
        obstacles = obstacles.filter(o => !o.knockedBySuperTien);
        screenShake = Math.max(screenShake, 0.05);
        if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(520, 760), 0.06, 'sawtooth', 0.025); }
      }
      if (Math.random() < dt * 30) particles.push({ x: player.x + player.width * 0.2, y: player.y + player.height * vfxRandom(0.3, 0.7), vx: -vfxRandom(120, 220), vy: vfxRandom(-14, 14), g: 0, life: vfxRandom(0.25, 0.45), maxLife: 0.45, size: vfxRandom(2, 4), dust: true, color: 'rgba(255,214,200,.75)' });
    } else if (stPassiveWas) {   // hết chiêu thụ động → chỉ bất tử hạ cánh (chiêu chủ động giữ nguyên thời gian hồi)
      stPassiveWas = false;
      stGraceUntil = elapsedRun + ST_GRACE; stLandHold = true; stLandCap = elapsedRun + 1.4;
      if (!tpCopy) { phatPopup('HẠ CÁNH AN TOÀN!', '#ffd84a'); showToast('🦸 HẾT SIÊU NHÂN LASER: bất tử 0,6 giây để đáp đất an toàn!'); }
      burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 14, false, '#ff5a3c');
      playTone(420, 0.2, 'triangle', 0.04);
    } else if (stFlyNow()) {   // ===== BAY LƯỢN TỰ DO =====
      if (elapsedRun >= stFlyUntil) stEndFly();
      else {
        const hold = stHolding();
        if (hold && (player.onGround || groundPlatform)) { player.onGround = false; groundPlatform = null; player.velocityY = Math.min(player.velocityY, -220); }
        if (!player.onGround) {
          const tv = hold ? -ST_RISE_V : ST_FALL_V;
          player.velocityY += (tv - player.velocityY) * Math.min(1, dt * (hold ? 7 : 4));
          player.y += player.velocityY * dt;
          if (player.y < ST_CEIL) { player.y = ST_CEIL; if (player.velocityY < 0) player.velocityY = 0; }
          if (player.y >= groundY - player.height) {
            player.y = groundY - player.height; player.velocityY = 0; player.onGround = true; groundPlatform = null;
            burst(player.x + player.width * 0.42, groundY - 1, 3, true);
          }
        }
        if (Math.random() < dt * 22) particles.push({ x: player.x + player.width * 0.15, y: player.y + player.height * vfxRandom(0.25, 0.8), vx: -vfxRandom(90, 170), vy: vfxRandom(-10, 10), g: 0, life: vfxRandom(0.25, 0.4), maxLife: 0.4, size: vfxRandom(2, 3.5), dust: true, color: 'rgba(255,255,255,.7)' });
      }
    }
    // Hạ cánh: nhả chậm (không rơi tự do) và kéo dài bất tử đến khi chạm đất (tối đa 1,4s sau khi hết bay)
    if (stLandHold && !skillActive && !stFlying) {
      if (player.velocityY > 520) player.velocityY = 520;
      if (player.onGround) stLandHold = false;
      else if (elapsedRun >= stGraceUntil && elapsedRun < stLandCap) stGraceUntil = elapsedRun + 0.1;
      else if (elapsedRun >= stLandCap) stLandHold = false;
    }
  }
  function stBtnInfo() {
    if (stPassiveNow()) return { text: 'ĐANG LASER', icon: '🦸', dim: true };
    if (stFlyNow()) return { text: `BAY · ${Math.max(0, stFlyUntil - elapsedRun).toFixed(1)}s`, icon: '🦸', dim: false };
    const cd = stFlyReadyAt - elapsedRun;
    if (cd > 0 && Number.isFinite(cd)) return { text: `BAY LƯỢN · ${Math.ceil(cd)}s`, icon: '🦸', dim: true };
    if (!Number.isFinite(cd)) return { text: 'BAY LƯỢN', icon: '🦸', dim: true };
    return { text: 'BAY LƯỢN', icon: '🦸', dim: false };
  }
  // ----- VFX: áo choàng đỏ viền vàng (Bezier + sóng sin) gắn vai Super Tiến -----
  function stDrawCape(ax, ay) {
    const k = stFlyK, L = 34 + k * 36, w0 = 8, w1 = 19 + k * 9, amp = 3 + k * 7, N = 9;
    const top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const wob = Math.sin(stCapePhase - t * 5.4) * amp * t;
      const droop = (7 - k * 6) * t * t;
      const x = ax - L * t, y = ay + wob + droop;
      const wd = w0 + (w1 - w0) * t;
      top.push({ x, y }); bot.push({ x: x + 2 + t * 3, y: y + wd });
    }
    const g = ctx.createLinearGradient(ax, 0, ax - L, 0);
    g.addColorStop(0, '#a30018'); g.addColorStop(0.55, '#e8142a'); g.addColorStop(1, '#ff4a3c');
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    for (let i = 1; i <= N; i++) ctx.quadraticCurveTo(top[i - 1].x, top[i - 1].y, (top[i - 1].x + top[i].x) / 2, (top[i - 1].y + top[i].y) / 2);
    ctx.lineTo(top[N].x, top[N].y);
    ctx.lineTo(bot[N].x, bot[N].y);
    for (let i = N - 1; i >= 0; i--) ctx.quadraticCurveTo(bot[i + 1].x, bot[i + 1].y, (bot[i + 1].x + bot[i].x) / 2, (bot[i + 1].y + bot[i].y) / 2);
    ctx.closePath();
    ctx.fillStyle = g; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.2;
    gFillStroke('#ffcf3a', 5);   // viền vàng + vầng sáng nhẹ (Fake Glow)
    ctx.beginPath();   // nếp gấp giữa áo
    ctx.moveTo(ax - 2, ay + w0 * 0.55);
    for (let i = 1; i <= N; i++) { const t = i / N; ctx.lineTo((top[i].x + bot[i].x) / 2, (top[i].y + bot[i].y) / 2); }
    ctx.strokeStyle = 'rgba(110,0,16,.55)'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, ay + 1, 3.3, 0, Math.PI * 2);   // khóa cài vai
    ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#fff2a8'; ctx.lineWidth = 1; gFillStroke('#ffd84a', 6);
    ctx.restore();
  }
  function stDrawBody() {   // cape (phía sau) + sprite (xoay theo tư thế)
    const gm = stGeom(stAng);
    const a = gm.pt(0.44, 0.27);
    stDrawCape(a.x, a.y);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(gm.cx, gm.cy); ctx.rotate(stAng);
    ctx.drawImage(stSprite, -gm.hw / 2, -gm.h / 2, gm.hw, gm.h);
    ctx.restore();
  }
  function stDrawLasers() {   // 2 tia laser đỏ phát sáng từ mắt (Fake Glow)
    const e = stEye();
    const reach = Math.max(40, Math.min(ST_LASER_RANGE, width - e.x));
    const pulse = 0.5 + 0.5 * Math.sin(worldTime * 42);
    ctx.save();
    ctx.lineCap = 'round';
    [-3.4, 3.4].forEach((dy, i) => {
      const y = e.y + dy, wob = Math.sin(worldTime * 30 + i * 2) * 1.2;
      const g = ctx.createLinearGradient(e.x, 0, e.x + reach, 0);
      g.addColorStop(0, '#fff1ea'); g.addColorStop(0.1, '#ff3b2a'); g.addColorStop(1, 'rgba(255,50,50,.35)');
      ctx.strokeStyle = g; ctx.lineWidth = 3.2 + pulse * 1.6;
      ctx.beginPath(); ctx.moveTo(e.x, y); ctx.lineTo(e.x + reach, y + wob); gStroke('#ff2a2a', 12);
      ctx.strokeStyle = 'rgba(255,238,230,.95)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(e.x, y); ctx.lineTo(e.x + reach * 0.96, y + wob); ctx.stroke();
      ctx.fillStyle = '#ff3b2a'; ctx.strokeStyle = '#ff7a5a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(e.x, y, 3 + pulse, 0, Math.PI * 2); gFill('#ff5a3c', 8);
    });
    ctx.restore();
  }

  function onghaiPipe() {
    const len = player.width * 2.1;
    const cx = player.x + player.width * 0.5;
    const cy = player.y + player.height * 0.97;
    const ang = -0.1 + Math.sin(worldTime * 3) * 0.025;
    const thick = Math.max(9, player.height * 0.09);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const at = (lx, ly) => ({ x: cx + lx * cos - ly * sin, y: cy + lx * sin + ly * cos });
    return { len, cx, cy, ang, thick, mouth: at(len * 0.4, -thick * 1.9), tail: at(-len * 0.5, 0) };
  }
  const onghaiCanKnock = (o) => o.type === 'can' || (o.type === 'beachSign' && o.variant !== 'ground' && !(o.variant === 'mystery' && !o.mysteryHigh)) || o.type === 'coconutTree' || o.type === 'schoolBag' || o.type === 'stork' || o.type === 'darkCanopy' || o.type === 'mountainEagle';   // [GĐ2] thêm tán dừa · [SCHOOL] cặp sách bay · [DARKFOREST] cành cổ thụ

  function updateSmokeRings(dt) {
    smokeRings.forEach(r => { r.travel += ONGHAI_RING_SPEED * dt; });
    smokeRings = smokeRings.filter(r => r.travel < ONGHAI_RING_RANGE);
  }
  function smokeRingHits(x, w) {
    return smokeRings.some(r => { const rx = r.x0 + r.travel; return x < rx + 26 && x + w > rx - 26; });
  }

  function onghaiClearAhead() {
    const front = player.x + player.width + ONGHAI_LAND_CLEAR;
    obstacles.forEach(o => {
      if (!o.wipedByOngHai && o.x < front && o.x + o.w > player.x - 10) {
        o.wipedByOngHai = true;
        burst(o.x + o.w / 2, o.y + o.h / 2, 8, false, '#e9e4d2');
      }
    });
    waterPits.forEach(p => { if (p.x < front && p.x + p.w > player.x - 10) p.filled = true; });
  }

  function onghaiEndRoll() {
    onghaiRolled = true;
    // V26.2: 60% Êm ái · 30% Say thuốc · 10% Một Điếu nữa!? (tối đa 1 lần lặp / chu kỳ gốc;
    // đang ở chu kỳ lặp thì chỉ quay trong 60/30 để không lặp lần thứ hai)
    // V28.3: Lon Sting cộng luck vào "Một Điếu nữa!?" (10% + luck), trừ vào nhánh Êm ái (60% - luck)
    const luck = window.PetSystem?.stingLuck?.() || 0;
    const roll = onghaiRepeat ? Math.random() * 0.90 : Math.random();
    if (roll < 0.60 - luck) {
      nextSkillAt = skillActiveUntil + Math.round(skillInterval() * 0.85 * 10) / 10;
      phatPopup('ÊM ÁI · HỒI CHIÊU -15%', '#8ff0a4');
      playTone(660, 0.14, 'triangle', 0.035);
    } else if (roll < 0.90 - luck || onghaiRepeat) {   // V28.3: chu kỳ lặp không bao giờ rơi vào nhánh "Một Điếu nữa!?"
      let extra = 5 + Math.random() * 7;
      if (bossMode) extra *= window.GameBridge.boss.cfg.skillMult;
      extra = Math.round(extra * 10) / 10;
      skillActiveUntil += extra;
      nextSkillAt = skillActiveUntil + skillInterval();
      onghaiGold = true;
      phatPopup(`TU TIÊN · +${extra}s BAY!`, '#ffd34d');
      burst(player.x + player.width * 0.5, player.y + player.height * 0.6, 22, false, '#ffd34d');
      playTone(880, 0.2, 'triangle', 0.04);
    } else {
      // MỘT ĐIẾU NỮA!? — hồi chiêu ngay lập tức, bay thêm 1 chu kỳ (không còn hạ cánh)
      onghaiRepeat = true;
      onghaiRolled = false; onghaiGold = false; onghaiRingTimer = 0; onghaiPuffTimer = 0;
      const dur = skillDuration();
      skillActiveUntil = elapsedRun + dur;
      nextSkillAt = skillActiveUntil + skillInterval();
      phatPopup('MỘT ĐIẾU NỮA!? · BAY TIẾP', '#ffb347');
      if (grantArmor('+1 GIÁP!')) showToast('MỘT ĐIẾU NỮA!? +1 GIÁP!');
      showToast(`🚬 MỘT ĐIẾU NỮA!? Lào Thủ Tu Tiên hồi chiêu ngay, bay thêm ${dur} giây!`);
      burst(player.x + player.width * 0.5, player.y + player.height * 0.6, 26, false, '#ffb347');
      playTone(740, 0.12, 'triangle', 0.04);
      playTone(990, 0.18, 'triangle', 0.035);
    }
  }

  function onghaiStep(dt, skillActive) {
    if (selectedCharacter !== 'onghai' || state !== 'running') return;
    if (skillActive) {
      onghaiFlying = true;
      const target = groundY - player.height * 1.4 + Math.sin(worldTime * 3) * 6;
      player.y += (target - player.y) * Math.min(1, dt * 8);
      player.velocityY = 0; player.onGround = false; groundPlatform = null;
      onghaiPuffTimer -= dt;
      if (onghaiPuffTimer <= 0) {
        onghaiPuffTimer = 0.05;
        const t = onghaiPipe().tail;
        particles.push({ x: t.x, y: t.y, vx: -vfxRandom(70, 150), vy: vfxRandom(-35, 5), g: -18, life: vfxRandom(0.5, 0.85), maxLife: 0.85, size: vfxRandom(3, 6.5), dust: true, color: Math.random() < 0.5 ? 'rgba(245,245,245,.85)' : 'rgba(165,165,165,.8)' });
      }
      onghaiRingTimer -= dt;
      if (onghaiRingTimer <= 0) {
        onghaiRingTimer = ONGHAI_RING_INTERVAL;
        const m = onghaiPipe().mouth;
        smokeRings.push({ x0: m.x, y: m.y, travel: 0, gold: onghaiGold });
        playTone(vfxRandom(300, 380), 0.07, 'sine', 0.02);
      }
    } else if (onghaiFlying) {
      onghaiFlying = false; onghaiGold = false; onghaiLanding = true;
      burst(player.x + player.width * 0.5, player.y + player.height, 14, false, '#e8c46a');
    }
    if (onghaiLanding) {
      onghaiClearAhead();
      if (player.onGround) {
        onghaiLanding = false;
        screenShake = Math.max(screenShake, 0.1);
        burst(player.x + player.width * 0.5, groundY - 2, 16, true);
        playTone(150, 0.2, 'sawtooth', 0.04);
      }
    }
  }

  function drawOngHaiPipe() {
    const p = onghaiPipe();
    const L = p.len, T = p.thick;
    ctx.save();
    ctx.translate(p.cx, p.cy); ctx.rotate(p.ang);
    ctx.fillStyle = '#5e3b1c';
    ctx.beginPath();
    ctx.moveTo(-L * 0.34, T * 0.4); ctx.lineTo(-L * 0.04, T * 0.4); ctx.lineTo(-L * 0.08, T * 1.5); ctx.lineTo(-L * 0.30, T * 1.5);
    ctx.closePath(); gFill(onghaiGold ? '#ffd34d' : null, 16);   // glow chỉ khi onghaiGold
    const g = ctx.createLinearGradient(0, -T / 2, 0, T / 2);
    g.addColorStop(0, '#e8c46a'); g.addColorStop(0.5, '#c9953a'); g.addColorStop(1, '#8a5a1c');
    ctx.fillStyle = g;
    roundedRect(-L / 2, -T / 2, L, T, T / 2); gFill(onghaiGold ? '#ffd34d' : null, 16);
    ctx.strokeStyle = '#7a4c14'; ctx.lineWidth = 2;
    [-0.28, -0.05, 0.2].forEach(n => { ctx.beginPath(); ctx.moveTo(L * n, -T / 2); ctx.lineTo(L * n, T / 2); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(255,240,180,.55)';
    ctx.beginPath(); ctx.moveTo(-L / 2 + T / 2, -T * 0.2); ctx.lineTo(L / 2 - T / 2, -T * 0.2); ctx.stroke();
    const bx = L * 0.4;
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(bx - T * 0.45, -T * 0.4); ctx.lineTo(bx - T * 0.7, -T * 1.7); ctx.lineTo(bx + T * 0.7, -T * 1.7); ctx.lineTo(bx + T * 0.45, -T * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a0d';
    ctx.beginPath(); ctx.ellipse(bx, -T * 1.7, T * 0.7, T * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,120,40,${0.6 + Math.sin(worldTime * 18) * 0.3})`;
    ctx.beginPath(); ctx.arc(bx, -T * 1.72, T * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a240f';
    ctx.beginPath(); ctx.ellipse(-L / 2 + T * 0.15, 0, T * 0.28, T * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawSmokeRings() {
    smokeRings.forEach(r => {
      const t = r.travel / ONGHAI_RING_RANGE;
      const rad = 9 + t * 20;
      ctx.save();
      ctx.globalAlpha = clamp(1 - t * t, 0, 1) * 0.9;
      ctx.lineWidth = 5 - t * 2.5;
      ctx.strokeStyle = r.gold ? '#ffd34d' : 'rgba(240,240,240,.95)';
      ctx.beginPath(); ctx.arc(r.x0 + r.travel, r.y, rad, 0, Math.PI * 2); gStroke(r.gold ? '#ffb300' : null, 12);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = r.gold ? 'rgba(255,245,200,.9)' : 'rgba(150,150,150,.7)';
      ctx.beginPath(); ctx.arc(r.x0 + r.travel, r.y, Math.max(2, rad - 4), 0, Math.PI * 2); gStroke(r.gold ? '#ffb300' : null, 12);
      ctx.restore();
    });
  }

  function phatNeed() { return (upgrades.phat || 1) >= 2 ? 85 : 100; }
  function phatSelected() { return selectedCharacter === 'phat'; }
  function phatActiveNow() { return phatSelected() && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil; }
  function phatSugarOn() { return phatActiveNow() && phatEffect === 'sugar' && !bossMode; }
  function phatReady() { return phatSelected() && state === 'running' && !phatActiveNow() && phatRage >= phatNeed(); }
  const PHAT_EFFECT_NAME = { integral: '∫ f(x)dx', sugar: 'C₁₂H₂₂O₁₁', prob: 'P(A|B) = P(A∩B)/P(B)' };

  function phatPopup(text, color, x = player.x + player.width * 0.5, y = player.y - 4) {
    phatFx.push({ x: x + vfxRandom(-12, 12), y, text, color, life: 0.95, max: 0.95 });
    if (phatFx.length > 24) phatFx.shift();
  }
  function phatAddRage(amount) {
    if (!phatSelected() || state !== 'running' || phatActiveNow()) return; // đang bật chiêu: không tích thêm Nộ
    const need = phatNeed();
    if (phatRage >= need) return;
    phatRage = Math.min(need, phatRage + amount);
    phatPopup(`+${amount} C₆H₁₂O₆`, '#8ff5ff');
    if (phatRage >= need) {
      showToast('ĐỦ NỘ! Bấm nút ⚡ (hoặc phím E / S) để kích hoạt Tích Nộ Quyền.');
      playTone(880, 0.16, 'triangle', 0.04);
    }
  }
  function phatActivate(auto = false) {
    if (!phatReady()) return false;
    skillTriggered = true;
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount); // V24.1: nhiệm vụ sự kiện 20/11
    const duration = Math.round(skillDuration() * (auto ? 0.5 : 1) * 10) / 10;
    skillActiveUntil = elapsedRun + duration;
    phatRage = 0;
    const luck = window.PetSystem?.stingLuck?.() || 0;   // V28.3: Lon Sting cộng thêm vào P(A): 20% → 20% + luck (trừ vào nhánh integral)
    const r = Math.random(); // quay xác suất P(A) — dùng Math.random (không dùng gameRand để không lệch seed Solo)
    phatEffect = r < 0.5 - luck ? 'integral' : (r < 0.8 - luck ? 'sugar' : 'prob');
    const cx = player.x + player.width / 2, cy = player.y + player.height / 2;
    const prefix = auto ? 'TỰ KÍCH HOẠT CỨU NGUY! ' : 'TÍCH NỘ QUYỀN! ';
    if (phatEffect === 'integral') {
      waterPits.forEach(pit => { if (pit.x < width + 40) pit.filled = true; });
      burst(cx, cy, 24, false, '#19d3c5');
      showToast(`${prefix}Tích phân diện tích ∫ f(x)dx: lấp hố nước, xóa vật cản tầm thấp trong ${duration} giây!`);
    } else if (phatEffect === 'sugar') {
      burst(cx, cy, 24, false, '#ffb02e');
      showToast(`${prefix}Hưng phấn đường huyết C₁₂H₂₂O₁₁: ×2 Coin & hất văng mọi vật cản trong ${duration} giây!`);
    } else {
      let healed = false;
      if (!tpCopy && spareHits < runMaxSpare) { spareHits++; healed = true; updateShield(false); }   // V26.7: Triều Prime copy → không hồi giáp
      burst(cx, cy, 24, false, '#c58bff');
      showToast(`${prefix}Đột biến xác suất P(A|B) = P(A∩B)/P(B) = ${Math.round((0.2 + luck) * 100) / 100}: vật cản → +35 Coin/vật${healed ? ' · hồi +1 giáp' : ''} trong ${duration} giây!`);
    }
    phatPopup(PHAT_EFFECT_NAME[phatEffect], '#ffffff', cx, player.y - 22);
    playTone(auto ? 330 : 520, 0.22, 'sawtooth', 0.045);
    return true;
  }
  // Sắp va chạm mà đang đầy Nộ → tự kích hoạt để cứu nguy (trả về true nếu đã cứu được).
  function phatAutoSave() {
    return phatReady() && phatActivate(true);
  }
  function phatIsLowObstacle(o) {
    return o.y + o.h >= groundY - 24 || (o.type === 'can' && o.lane === 'low');
  }
  // Hiệu ứng của chiêu lên từng chướng ngại vật phía trước (∫: xóa vật cản tầm thấp · P = 0.2: đổi thành Coin).
  function phatAffect(o) {
    if (o.wipedByPhat || o.convertedByPhat || groundPlatform === o) return;
    if (!(o.x < player.x + player.width + 400 && o.x + o.w > player.x - 6)) return;
    const ox = o.x + o.w / 2, oy = o.y + o.h / 2;
    if (phatEffect === 'integral') {
      if (o.type === 'trampoline') return;   // quét sạch mọi tầng (cả trên không), trừ bạt nhún; bệ đang đứng đã loại ở đầu hàm
      o.wipedByPhat = true;
      phatPopup('∫ dx', '#19d3c5', ox, oy - 6);
      burst(ox, oy, 10, false, '#19d3c5');
      if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(500, 760), 0.06, 'sine', 0.025); }
    } else if (phatEffect === 'prob') {
      o.convertedByPhat = true;
      const coin = bossMode ? 0 : 35 * (runItems.magnet ? 2 : 1); // Boss: thưởng cố định, không cộng thêm Coin
      if (coin) { coinBalance += coin; runCoins += coin; saveEconomy(); }
      phatPopup(coin ? `+${coin} 🪙` : 'P(A|B) = 0.2', '#ffe27a', ox, oy - 6);
      // tia sét tím zic-zac nối từ Phát tới vật cản (hiệu ứng thuần thị giác: vfxRandom)
      phatFx.push({ type: 'beam', pts: makeZigzag(player.x + player.width * 0.7, player.y + player.height * 0.4, ox, oy, 7, 16), life: 0.32, max: 0.32 });
      if (phatFx.length > 24) phatFx.shift();
      burst(ox, oy, 10, false, '#c58bff');
      if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(700, 980), 0.06, 'triangle', 0.03); }
    }
  }

  // =====================================================================
  // [NGUYỆN] CHÂN LÝ 3² = 6 — THƯỚC ĐO CHÂN LÝ (3 mốc xả: 1+1=3 · 3²=6 · ∞=0)
  // Chủ động: tự tay bấm #phatBtn / phím E · S TRƯỚC khi va chạm (KHÔNG tự cứu nguy như Phát).
  // QUY TẮC: mọi ngẫu nhiên của nhân vật/VFX chỉ dùng Math.random / vfxRandom — TUYỆT ĐỐI không gọi
  // window.gameRand (tránh lệch seed Solo 1v1). Vầng sáng dùng Fake Glow gStroke / gFill / gFillText,
  // không dùng ctx.shadowBlur / ctx.filter.
  // =====================================================================
  const NGUYEN_LINES = [
    '3 nhân 2 bằng 6, vậy 3 mũ 2 cũng bằng 6!',
    'Vật cản không tồn tại nếu ta không công nhận nó.',
    'Sai số chỉ là góc nhìn của kẻ chưa giác ngộ.',
    'Toán học là tương đối, chạy thoát mới là tuyệt đối!',
    'Định luật vạn vật hấp dẫn chỉ áp dụng cho người biết sợ.',
    '1 cộng 1 bằng 3, vì chân lý nằm trong tay kẻ viết đề!'
  ];
  const NGUYEN_FORMULAS = ['3² = 6', '1 + 1 = 3', '∞ = 0', '√9 = 2'];
  const NGUYEN_MODE_NAME = { 1: '1+1=3 · KHIÊN PHẤN', 2: '3²=6 · CHÂN LÝ', 3: '∞=0 · HƯ KHÔNG' };
  const NGUYEN_FONT = '"Segoe Script","Bradley Hand","Comic Sans MS",cursive';

  const nguyenSelected = () => selectedCharacter === 'nguyen';
  const nguyenLv = () => upgrades.nguyen || 1;
  function nguyenMax() { return nguyenLv() >= 2 ? 8 : 9; }                                   // Lv1: 9 vạch · Lv2+: 8 vạch
  function nguyenThresholds() { return nguyenLv() >= 2 ? [2, 4.5, 6] : [3, 5.5, 7]; }        // ngưỡng vào Mốc 1 / 2 / 3
  function nguyenBaseDur(lv, mode) { return mode === 1 ? (lv >= 3 ? 5.5 : 4.5) : mode === 3 ? (lv >= 3 ? 7.0 : 5.5) : (lv >= 3 ? 13 : 10); }   // Mốc 1: 4,5s / Lv3 5,5s · Mốc 2: 10s / Lv3 13s · Mốc 3: 5,5s / Lv3 7,0s
  function nguyenTierOf(m) {
    const t = nguyenThresholds();
    return m >= t[2] ? 3 : (m >= t[1] ? 2 : (m >= t[0] ? 1 : 0));
  }
  const nguyenActiveNow = () => nguyenSelected() && state === 'running' && nguyenMode > 0 && skillTriggered && elapsedRun < skillActiveUntil;
  function nguyenResetRun() {
    nguyenMeter = 0; nguyenMode = 0; nguyenModeLen = 0; nguyenDurMode = 2;
    nguyenLockUntil = 0; nguyenLockKind = ''; nguyenNextMark = 6000; nguyenCombo = 0;
    nguyenFx = []; nguyenBoards = []; nguyenChalk = [];
    nguyenBanner = null; nguyenSlash = null; nguyenWave = null; nguyenNextChalkAt = 0; nguyenLastLine = -1;
  }
  function nguyenPickLine() {   // chọn ngẫu nhiên bằng vfxRandom, không lặp lại câu liền trước
    let i;
    do { i = Math.floor(vfxRandom(0, NGUYEN_LINES.length)); } while (i === nguyenLastLine && NGUYEN_LINES.length > 1);
    nguyenLastLine = i;
    return NGUYEN_LINES[i];
  }

  // ----- Tích vạch -----
  function nguyenGain(amount) {
    if (!nguyenSelected() || state !== 'running' || tpCopy) return;
    if (nguyenActiveNow() || elapsedRun < nguyenLockUntil) return;   // đang bật chiêu / đang bị khóa: không tích
    const prevTier = nguyenTierOf(nguyenMeter);
    const before = nguyenMeter;
    nguyenMeter = Math.min(nguyenMax(), nguyenMeter + amount);   // V28.5: bỏ phạt Tràn Sai Số — chỉ giữ trần tối đa, không tụt vạch, không khóa
    const gained = nguyenMeter - before;
    if (gained > 1e-6) phatPopup(`+${gained.toFixed(1)} VẠCH`, gained >= 1 ? '#ffe27a' : '#e8f4ff');
    const tier = nguyenTierOf(nguyenMeter);
    if (tier > prevTier) {   // vừa chạm mốc mới
      phatPopup(tier === 3 ? '♾️ MỐC 3 · ∞=0' : tier === 2 ? '📐 MỐC 2 · 3²=6' : '➕ MỐC 1 · 1+1=3', '#ffffff', player.x + player.width * 0.5, player.y - 14);
      playTone(520 + tier * 140, 0.14, 'triangle', 0.04);
    }
  }
  function nguyenOnPass(o) {
    if (!nguyenSelected() || o.bouncedByNguyen || o.knockedByNguyen) return;   // vật cản nảy qua / bị hất văng không cộng vạch
    const under = (o.lane === 'high' || o.beachNeed === 'stay') && (player.onGround || !!groundPlatform);   // luồn dưới vật cản tầm cao, không nhảy
    nguyenGain(under ? 1.0 : 0.5);
  }
  // Nội tại PHÉP CHỨNG MINH PHẢN CHỨNG: mỗi 6.000m hồi +1 Giáp (không vượt giáp tối đa đầu trận)
  function nguyenScoreStep() {
    if (!nguyenSelected() || state !== 'running' || bossMode || tpCopy) return;   // Triều Prime copy: không hồi giáp
    while (score >= nguyenNextMark) {
      nguyenNextMark += 6000;
      if (spareHits < runMaxSpare) {
        spareHits++; updateShield(false);
        phatPopup('+1 GIÁP PHẢN CHỨNG!', '#7dffb0');
        showToast('📐 PHÉP CHỨNG MINH PHẢN CHỨNG: +1 Giáp bảo hộ!');
        playTone(660, 0.16, 'triangle', 0.04);
      }
    }
  }

  // ----- Xả chiêu -----
  function nguyenKnockAhead(maxCount) {   // Mốc 1: hất văng tối đa 2 vật cản gần nhất phía trước
    const list = obstacles.filter(o => !o.knockedByNguyen && !o.ignored && !o.isIllusion && o.type !== 'trampoline' && o.type !== 'scaffold' &&
      groundPlatform !== o && o.x + o.w > player.x + player.width * 0.3 && o.x < width + 40).sort((a, b) => a.x - b.x).slice(0, maxCount);
    list.forEach(o => {
      o.knockedByNguyen = true;
      knockedObstacles.push({ ...o, vx: vfxRandom(200, 380), vy: vfxRandom(-640, -400), spin: vfxRandom(-9, 9), angle: 0, life: 1.7, knocked: true });
      burst(o.x + o.w / 2, o.y + o.h / 2, 6, true, '#ffffff');
    });
    return list.length;
  }
  function nguyenFillPits(reach, boardOn = true) {   // lót Bảng Đen cho hố nước / sông
    waterPits.forEach(pit => {
      if (pit.absorbed || pit.filled || pit.passed) return;
      if (pit.x < reach && pit.x + pit.w > player.x - 30) {
        pit.filled = true; if (boardOn) pit.nguyenBoard = true;
        burst(pit.x + pit.w * 0.5, groundY - 4, 6, true, '#ffffff');
      }
    });
  }
  function nguyenSpawnChalk() {   // dải chữ phấn trắng bay lơ lửng về phía trước
    nguyenChalk.push({ x: player.x + player.width + 14, y: player.y - 34 - vfxRandom(0, 34), text: nguyenPickLine(), formula: NGUYEN_FORMULAS[Math.floor(vfxRandom(0, NGUYEN_FORMULAS.length))], life: 2.4, max: 2.4 });
    if (nguyenChalk.length > 4) nguyenChalk.shift();
  }
  function nguyenActivate() {
    if (!nguyenSelected() || state !== 'running' || tpCopy) return false;
    if (nguyenActiveNow()) return false;
    const tier = nguyenTierOf(nguyenMeter);
    if (!tier) {
      phatPopup((elapsedRun < nguyenLockUntil && nguyenLockKind === 'cd') ? 'ĐANG GIẢI PHƯƠNG TRÌNH...' : `CHƯA ĐỦ VẠCH · ${nguyenMeter.toFixed(1)}/${nguyenMax()}`, '#cfe8ff');
      return false;
    }
    skillTriggered = true;
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    nguyenDurMode = tier; const dur = skillDuration('nguyen'); nguyenDurMode = 2;   // Mốc 1/2/3 đều qua skillDuration: đã gồm 🔋 +15% và Boss -50% (Mốc 3: 5,5s / Lv3 7,0s)
    nguyenMode = tier; nguyenModeLen = dur; skillActiveUntil = elapsedRun + dur;
    nguyenMeter = 0; nguyenCombo = 0; nguyenLockUntil = 0; nguyenLockKind = '';
    const cx = player.x + player.width / 2, cy = player.y + player.height / 2;
    const line = nguyenPickLine();
    if (tier === 1) {
      const n = nguyenKnockAhead(2);
      if (!bossMode) { score += 6; awardCoinsForScore(); phatPopup('+6 ĐIỂM', '#ffe27a'); }
      burst(cx, cy, 18, false, '#ffffff');
      playTone(440, 0.18, 'triangle', 0.045); playTone(660, 0.14, 'sine', 0.03);
      showToast(`➕ PHÉP CỘNG 1 + 1 = 3 — Khiên Phấn Trắng ${dur.toFixed(1)}s${n ? `, hất văng ${n} vật cản` : ''}! “${line}”`);
    } else if (tier === 2) {
      nguyenBanner = { life: 1.7, max: 1.7 };
      nguyenNextChalkAt = elapsedRun + 0.35;
      nguyenFillPits(player.x + 250);
      screenShake = Math.max(screenShake, 0.1);
      burst(cx, cy, 22, false, '#ffffff');
      playTone(392, 0.2, 'triangle', 0.05); playTone(784, 0.18, 'sine', 0.035);
      showToast(`📐 CHÂN LÝ 3² = 6 — Bục Phấn Đàn Hồi ${dur.toFixed(1)}s! “${line}”`);
    } else {
      let n = 0;
      obstacles.forEach(o => {
        if (o.knockedByNguyen || o.type === 'trampoline' || groundPlatform === o) return;
        if (o.x + o.w < 0 || o.x > width) return;
        o.knockedByNguyen = true;
        if (o.isIllusion) return;   // bóng ma: biến mất nhưng không tính vào số vật cản bị xóa
        n++;
        if (n <= 8) burst(o.x + o.w / 2, o.y + o.h / 2, 4, true, '#ffffff');
      });
      nguyenFillPits(width + 40);
      let healed = 0, bonus = 0;
      const luck = window.PetSystem?.stingLuck?.() || 0;   // V28.3: Lon Sting cộng thêm vào 40%
      if (Math.random() < 0.40 + luck) {   // V28.4: Quy đổi Hư Không — mỗi lần kích hoạt Mốc 3 có 40% (+luck) cơ hội +1 Giáp (đầy giáp → +200 điểm ở chế độ thường); bỏ cơ chế "3 vật cản = +1 Giáp"
        if (spareHits < runMaxSpare) { spareHits++; healed++; }
        else if (!bossMode) bonus += 200;
      }
      if (healed) updateShield(false);
      if (bonus) { score += bonus; awardCoinsForScore(); }
      nguyenSlash = { life: 1.0, max: 1.0 };
      nguyenWave = { x: cx, y: cy, life: 0.8, max: 0.8 };
      screenShake = Math.max(screenShake, 0.22);
      tanFlash = Math.max(tanFlash, 0.14);
      phatPopup(`∞ = 0 · XÓA ${n} VẬT CẢN`, '#ffffff', cx, player.y - 24);
      if (healed) phatPopup(`+${healed} GIÁP`, '#7dffb0');
      if (bonus) phatPopup(`+${bonus} ĐIỂM`, '#ffe27a');
      playTone(130, 0.34, 'sawtooth', 0.06); playTone(980, 0.22, 'triangle', 0.04);
      showToast(`♾️ VÔ CỰC ∞ = 0 — xóa sạch ${n} vật cản${healed ? `, hồi +${healed} Giáp` : ''}${bonus ? `, +${bonus} điểm` : ''}! “${line}”`);
    }
    return true;
  }

  // Mốc 2: chạm vật cản là nảy lên (Bục Phấn Đàn Hồi), vật cản KHÔNG bị phá hủy
  function nguyenBounce(o) {
    o.bouncedByNguyen = true; o.ignored = true;
    player.velocityY = -player.jumpPower * 0.78;
    player.onGround = false; groundPlatform = null;
    player.airJumpsLeft = airJumpsMax();
    nguyenCombo++;
    const mult = Math.min(3, nguyenCombo);
    const base = nguyenLv() >= 3 ? 9 : 6;
    if (!bossMode) {
      const pts = base * mult;
      score += pts; awardCoinsForScore();
      phatPopup(`+${pts} ĐIỂM${mult > 1 ? ` (×${mult})` : ''}`, mult >= 3 ? '#ffd84a' : mult === 2 ? '#9dffd8' : '#ffffff', player.x + player.width * 0.5, player.y - 6);
    } else phatPopup('BẬT NẢY!', '#ffffff');
    const fx = player.x + player.width * 0.5, fy = player.y + player.height;
    nguyenBoards.push({ x: fx, y: fy, life: 0.75, max: 0.75 });
    if (nguyenBoards.length > 4) nguyenBoards.shift();
    ['3²', '=', '6'].forEach((t, i) => nguyenFx.push({ text: t, x: fx - 26 + i * 26, y: fy - 18 - vfxRandom(0, 14), life: 0.9, max: 0.9 }));
    if (nguyenFx.length > 15) nguyenFx.splice(0, nguyenFx.length - 15);
    burst(fx, fy, 8, true, '#ffffff');
    if (elapsedRun + 0.5 > nguyenNextChalkAt) { nguyenSpawnChalk(); nguyenNextChalkAt = elapsedRun + 2.2; }   // mỗi lần nảy cũng bắn 1 dải chữ
    playTone(vfxRandom(420, 560), 0.1, 'triangle', 0.04); playTone(vfxRandom(760, 940), 0.08, 'sine', 0.025);
  }
  function nguyenBounceStep() {
    if (!(nguyenActiveNow() && nguyenMode === 2)) return;
    for (const o of obstacles) {
      if (o.bouncedByNguyen || o.knockedByNguyen || o.isIllusion || o.type === 'trampoline' || o.type === 'scaffold' || groundPlatform === o) continue;
      if (checkCollision(o)) { nguyenBounce(o); break; }   // tối đa 1 lần nảy mỗi khung hình
    }
  }

  // ----- Cập nhật mỗi khung hình (đang chạy) -----
  function updateNguyen(dt, skillActive) {
    if (!nguyenSelected() || state !== 'running') return;
    if (player.onGround || groundPlatform) nguyenCombo = 0;   // chạm đất → reset hệ số combo
    if (nguyenMode > 0 && !skillActive && tpCopy) { nguyenMode = 0; nguyenCombo = 0; return; }   // Triều Prime copy: không khóa hồi phục
    if (nguyenMode > 0 && !skillActive) {   // hết hiệu ứng → Mốc 1/2 khóa hồi phục 3s (⌛ giảm 15% còn 2,55s) · Mốc 3 KHÔNG khóa, tích vạch lại ngay
      const wasMode3 = nguyenMode === 3;
      nguyenMode = 0; nguyenCombo = 0;
      if (wasMode3) return;
      nguyenLockUntil = elapsedRun + (hourglassRun ? 2.55 : 3.0); nguyenLockKind = 'cd';
      phatPopup('ĐANG GIẢI PHƯƠNG TRÌNH...', '#cfe8ff');
      return;
    }
    if (nguyenMode === 2 && skillActive) {
      nguyenFillPits(player.x + 250);   // liên tục lót Bảng Đen cho mọi hố / sông trong tầm 250px
      if (elapsedRun >= nguyenNextChalkAt) { nguyenSpawnChalk(); nguyenNextChalkAt = elapsedRun + 2.2; }
    } else if (nguyenMode === 3 && skillActive) nguyenFillPits(width + 40);
  }
  // Chạy mọi trạng thái: phấn trắng, bảng đen, banner, đường gạch chéo, sóng xung kích
  function nguyenTickFx(dt) {
    const sc = state === 'running' ? speed : 0;
    nguyenFx.forEach(f => { f.life -= dt; f.y -= 34 * dt; f.x -= sc * 0.3 * dt; });
    nguyenFx = nguyenFx.filter(f => f.life > 0);
    nguyenBoards.forEach(b => { b.life -= dt; b.x -= sc * dt; });
    nguyenBoards = nguyenBoards.filter(b => b.life > 0);
    nguyenChalk.forEach(c => { c.life -= dt; c.x += 48 * dt; c.y -= 5 * dt; });
    nguyenChalk = nguyenChalk.filter(c => c.life > 0);
    if (nguyenBanner) { nguyenBanner.life -= dt; if (nguyenBanner.life <= 0) nguyenBanner = null; }
    if (nguyenSlash) { nguyenSlash.life -= dt; if (nguyenSlash.life <= 0) nguyenSlash = null; }
    if (nguyenWave) { nguyenWave.life -= dt; if (nguyenWave.life <= 0) nguyenWave = null; }
  }
  // Trạng thái nút #phatBtn
  function nguyenBtnInfo() {
    const mx = nguyenMax();
    if (nguyenActiveNow()) return { text: `${nguyenMode === 1 ? '1+1=3' : nguyenMode === 2 ? '3²=6' : '∞=0'} · ${Math.ceil(Math.max(0, skillActiveUntil - elapsedRun))}s`, icon: nguyenMode === 1 ? '➕' : nguyenMode === 2 ? '📐' : '♾️', dim: true, glow: false };
    const tier = nguyenTierOf(nguyenMeter);
    const locked = elapsedRun < nguyenLockUntil && nguyenLockKind === 'cd';
    if (locked || !tier) return { text: `THƯỚC ĐO · ${nguyenMeter % 1 ? nguyenMeter.toFixed(1) : nguyenMeter}/${mx}`, icon: '📏', dim: true, glow: false };
    if (tier === 1) return { text: '1+1=3 · KHIÊN', icon: '➕', dim: false, glow: false };
    if (tier === 2) return { text: '3²=6 · CHÂN LÝ!', icon: '📐', dim: false, glow: true };
    return { text: '∞=0 · HƯ KHÔNG', icon: '♾️', dim: false, glow: false };
  }

  // ----- VFX Bảng Đen Phấn Trắng (Fake Glow) -----
  function nguyenChalkText(txt, x, y, size, alpha, color = '#ffffff') {
    ctx.font = `900 ${size}px ${NGUYEN_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(12, 28, 22, .85)'; ctx.strokeText(txt, x, y);
    ctx.fillStyle = color; gFillText('#bfe9ff', 8, txt, x, y);
  }
  function drawNguyenPitBoard(pit) {   // hố nước được lấp: mặt Bảng Đen kẻ ô ly phấn trắng bắc ngang qua hố
    const { x, w } = pit, y = groundY, h = height - groundY;
    ctx.save();
    ctx.fillStyle = '#14261f'; ctx.fillRect(x - 1, y, w + 2, h);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 3, y, w + 6, 6);   // viền gỗ
    ctx.strokeStyle = 'rgba(255, 255, 255, .5)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = x + 10; gx < x + w - 2; gx += 14) { ctx.moveTo(gx, y + 7); ctx.lineTo(gx, y + h); }
    for (let gy = y + 14; gy < y + h; gy += 14) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
    ctx.stroke();
    ctx.globalAlpha = 0.85; ctx.font = '900 14px ' + NGUYEN_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.fillText('3² = 6', x + w / 2, y + Math.min(30, h * 0.45));
    ctx.restore();
  }
  function drawNguyenBoard(b) {   // Bảng Đen viền gỗ + lò xo phấn trắng bật lên dưới chân
    const t = clamp(b.life / b.max, 0, 1), a = clamp(t * 1.6, 0, 1);
    const pop = Math.sin(clamp(1 - t, 0, 1) * Math.PI);
    const w = 84, h = 16, bx = b.x - w / 2, by = b.y - 4 - pop * 8;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.beginPath();
    const sy1 = b.y + 16;
    for (let i = 0; i <= 6; i++) {
      const yy = by + h + (sy1 - by - h) * i / 6, xx = b.x + (i % 2 ? 10 : -10);
      if (i) ctx.lineTo(xx, yy); else ctx.moveTo(b.x, yy);
    }
    gStroke('#bfe9ff', 6);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(bx - 3, by - 3, w + 6, h + 6);
    ctx.fillStyle = '#14261f'; ctx.fillRect(bx, by, w, h);
    nguyenChalkText('3² = 6', b.x, by + h / 2 + 1, 11, a);
    ctx.restore();
  }
  function drawNguyenShield(cx, cy) {   // Mốc 1: Khiên Phấn Trắng
    const R = player.height * 0.62, pulse = 0.5 + 0.5 * Math.sin(worldTime * 9), left = skillActiveUntil - elapsedRun;
    ctx.save();
    ctx.globalAlpha = left < 0.9 && Math.floor(worldTime * 12) % 2 === 0 ? 0.4 : 0.9;   // nhấp nháy cảnh báo sắp hết
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 + pulse;
    ctx.setLineDash([7, 5]); ctx.lineDashOffset = -worldTime * 26;
    ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.82, R, 0, 0, Math.PI * 2); gStroke('#bfe9ff', 12);
    ctx.setLineDash([]);
    ctx.lineWidth = 2; ctx.globalAlpha *= 0.7;
    ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.64, R * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
    nguyenChalkText('1 + 1 = 3', cx, player.y - 12, 14, 0.95);
    ctx.restore();
  }
  function drawNguyenTruth(cx, cy) {   // Mốc 2: 2 vòng thước đo góc & công thức xoay ngược chiều
    const R = player.height * 0.78, R2 = R * 1.26, a1 = worldTime * 0.9, a2 = -worldTime * 0.7;
    ctx.save();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    for (let i = 0; i < 24; i++) {   // vạch chia thước đo góc (mỗi 15°, dài hơn mỗi 45°)
      const ang = a1 + i * Math.PI / 12, len = i % 3 === 0 ? 11 : 5;
      ctx.moveTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
      ctx.lineTo(cx + Math.cos(ang) * (R - len), cy + Math.sin(ang) * (R - len));
    }
    gStroke('#bfe9ff', 12);
    ctx.lineWidth = 2; ctx.globalAlpha = 0.75;
    ctx.setLineDash([9, 7]); ctx.lineDashOffset = worldTime * 22;
    ctx.beginPath(); ctx.arc(cx, cy, R2, 0, Math.PI * 2); gStroke('#7de8ff', 8);
    ctx.setLineDash([]);
    NGUYEN_FORMULAS.forEach((t, i) => {   // công thức xoay ngược chiều vòng thước
      const ang = a2 + i * Math.PI / 2;
      nguyenChalkText(t, cx + Math.cos(ang) * R2, cy + Math.sin(ang) * R2, 13, 0.95);
    });
    ctx.restore();
  }
  function drawNguyenBanner() {   // banner thư pháp phấn trắng trên dải bảng đen mờ
    const b = nguyenBanner, t = 1 - b.life / b.max;
    const a = t < 0.15 ? t / 0.15 : (b.life < 0.4 ? b.life / 0.4 : 1);
    const bandH = clamp(height * 0.14, 46, 70), by = height * 0.26 - bandH / 2;
    ctx.save();
    ctx.globalAlpha = a * 0.72; ctx.fillStyle = '#0d1f19'; ctx.fillRect(0, by, width, bandH);
    ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, by - 3, width, 3); ctx.fillRect(0, by + bandH, width, 3);
    nguyenChalkText('3² = 6 · CHÂN LÝ LÀ DO TA ĐỊNH NGHĨA', width / 2, by + bandH / 2, clamp(width / 24, 13, 26), a);
    ctx.restore();
  }
  function drawNguyenFx() {
    const running = state === 'running';
    nguyenBoards.forEach(drawNguyenBoard);
    if (running && nguyenActiveNow()) {
      const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.5;
      if (nguyenMode === 1) drawNguyenShield(cx, cy);
      else if (nguyenMode === 2) drawNguyenTruth(cx, cy);
    }
    if (nguyenBanner) drawNguyenBanner();
    if (nguyenFx.length || nguyenChalk.length) {
      ctx.save();
      nguyenFx.forEach(f => nguyenChalkText(f.text, f.x, f.y, 18, clamp(f.life / f.max * 1.4, 0, 1)));
      (gfxQuality === 'low' ? [] : nguyenChalk).forEach(c => {   // [GFX] low: bỏ chữ phấn bay
        const a = clamp(Math.min(c.life, c.max - c.life + 0.2) / 0.5, 0, 1);
        ctx.font = `900 13px ${NGUYEN_FONT}`;
        const tw = ctx.measureText(c.text).width, cw = tw + 24;
        const x = clamp(c.x + cw / 2, cw / 2 + 6, width - cw / 2 - 6);
        ctx.globalAlpha = a * 0.7; ctx.fillStyle = '#0d1f19'; ctx.fillRect(x - cw / 2, c.y - 12, cw, 38);
        ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - cw / 2, c.y - 12, cw, 2); ctx.fillRect(x - cw / 2, c.y + 24, cw, 2);
        nguyenChalkText(c.text, x, c.y + 2, 13, a);
        nguyenChalkText(c.formula, x, c.y + 17, 12, a, '#ffe27a');
      });
      ctx.restore();
    }
    if (nguyenWave) {   // sóng xung kích trắng-xanh xóa sạch vật cản
      const p = 1 - nguyenWave.life / nguyenWave.max, r = p * width * 0.95;
      ctx.save();
      ctx.globalAlpha = clamp(1 - p, 0, 1) * 0.9; ctx.lineWidth = 7 * (1 - p) + 2; ctx.strokeStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(nguyenWave.x, nguyenWave.y, r, 0, Math.PI * 2); gStroke('#7de8ff', 16);
      ctx.restore();
    }
    if (nguyenSlash) {   // đường chéo phấn trắng khổng lồ gạch bỏ toàn màn hình
      const p = 1 - nguyenSlash.life / nguyenSlash.max, draw = clamp(p / 0.28, 0, 1), a = clamp(nguyenSlash.life / 0.45, 0, 1);
      const x0 = width * 0.03, y0 = height * 0.06, x1 = x0 + (width * 0.94) * draw, y1 = y0 + (height * 0.88) * draw;
      ctx.save();
      ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = clamp(width / 60, 8, 16);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); gStroke('#7de8ff', 22);
      ctx.lineWidth = 3; ctx.strokeStyle = '#e8f6ff';
      ctx.beginPath(); ctx.moveTo(x0 + 10, y0 - 6); ctx.lineTo(x1 + 10, y1 - 6); ctx.stroke();
      nguyenChalkText('∞ = 0', width * 0.5, height * 0.36, clamp(width / 9, 40, 84), a);
      ctx.restore();
    }
  }


  function quangActiveNow() { return selectedCharacter === 'quang' && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil; }
  function quangDuration() { return skillDuration('quang'); }
  function quangCooldown() { return skillInterval('quang'); }
  function quangKnockObstacle(o, shockwave = false) {
    if (!o || o.knockedByQuang || o.type === 'scaffold') return;
    o.knockedByQuang = true;
    o.ignored = true;   // [FIX-LAG] không cho vòng lặp update() xử lý lại vật cản này
    knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -470), spin: vfxRandom(-13, 13), angle: 0, life: 1.45, knocked: true });
    burst(o.x + o.w / 2, o.y + o.h / 2, shockwave ? 10 : 7, false, vfxRandom(0, 1) < 0.5 ? '#ff6a21' : '#ffd34d');   // [FIX-LAG] giảm hạt (7–10)
    screenShake = Math.max(screenShake, shockwave ? 0.13 : 0.055);
    // [FIX-LAG] chống nổ âm thanh dồn dập trong 1 frame
    if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(150, 260), 0.07, 'sawtooth', 0.03); }
  }
  function quangShockwave() {
    const left = player.x - 20, right = player.x + player.width + 180;
    obstacles.forEach(o => { if (o.x + o.w >= left && o.x <= right) quangKnockObstacle(o, true); });
    obstacles = obstacles.filter(o => !o.knockedByQuang);
    waterPits.forEach(pit => { if (pit.x + pit.w >= left && pit.x <= right) pit.filled = true; });
    burst(player.x + player.width + 70, groundY - 8, 30, false, '#ffb52e');
    screenShake = Math.max(screenShake, 0.16);
    playTone(120, 0.24, 'sawtooth', 0.055);
  }
  function activateQuangSkill() {
    if (state !== 'running' || selectedCharacter !== 'quang' || quangActiveNow() || elapsedRun < nextSkillAt) return false;
    skillTriggered = true;
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount); // V24.1: nhiệm vụ sự kiện 20/11
    const duration = quangDuration();
    skillActiveUntil = elapsedRun + duration;
    nextSkillAt = skillActiveUntil + quangCooldown();
    quangWasActive = true;
    quangStartedAt = elapsedRun;
    quangSpeedMult = Math.round((1.45 + Math.random() * 0.55) * 100) / 100;   // 1,45× – 2,0× (Math.random, không dùng gameRand)
    let quangHealed = false;
    const luck = window.PetSystem?.stingLuck?.() || 0;   // V28.3: Lon Sting cộng thêm tỷ lệ hồi giáp
    if (Math.random() < 0.20 + luck && spareHits < runMaxSpare) { spareHits++; updateShield(false); quangHealed = true; }   // 20% (+luck Lon Sting): hồi +1 giáp (không vượt giáp tối đa đầu trận)
    if (!player.onGround || player.y + player.height < groundY - 2) {
      const airborneY = player.y + player.height * 0.55;
      burst(player.x + player.width * 0.5, airborneY, 12, false, '#ff9a36');
      player.y = groundY - player.height;
      player.velocityY = 0; player.onGround = true; groundPlatform = null;
      burst(player.x + player.width * 0.5, groundY - 3, 18, true, '#7beaff');
    }
    playTone(74, 0.42, 'sawtooth', 0.085);
    playTone(148, 0.3, 'triangle', 0.045);
    burst(player.x + player.width * 0.55, groundY - 8, 28, false, '#ff6b22');
    showToast(`🔥 GOD RIDER! Mô tô tăng tốc ${quangSpeedMult.toFixed(2).replace('.', ',')}× trong ${duration.toFixed(1)} giây — miễn nhiễm và cán văng mọi vật cản!`);
    if (quangHealed) phatPopup('+1 GIÁP!', '#7dffb0');
    return true;
  }


  // =====================================================================
  // V26.7 — TRIỀU PRIME · VUA THỰC HÀNH (kỹ năng chủ động, copy chiêu chính của 1 trong 15 nhân vật)
  // Mọi phép random ở đây dùng Math.random() / vfxRandom() — tuyệt đối không đụng window.gameRand() (không lệch seed Solo 1v1).
  // Cơ chế: tạm thời đổi selectedCharacter sang nhân vật được copy trong thời gian duy trì để tái dùng nguyên logic + visual của chiêu đó;
  // hết giờ tpEnd() dọn trạng thái của chiêu rồi trả về Triều (không kèm nội tại phụ / hậu kỳ của chiêu gốc).
  // =====================================================================
  const TP_POOL = ['trongjet', 'duy', 'trong', 'murat', 'toduy', 'duyquandoi', 'trieu', 'tan', 'phat', 'onghai', 'buibang', 'ryomen', 'nguyen', 'messi', 'viet', 'supertien'];   // [NGUYỆN] · [SUPER TIẾN] 15 nhân vật (đã loại Anh em Sét)
  const TP_NAMES = { trongjet: 'NẸT PÔ', duy: 'HÀNH QUÂN', trong: 'SẤM SÉT', murat: 'LƯỚT LƯỚT', toduy: 'NINJA KATANA', duyquandoi: 'CHI VIỆN', trieu: 'VUA LÝ THUYẾT', tan: 'NÉM CHỔI', phat: 'TÍCH NỘ QUYỀN', onghai: 'LÀO THỦ TU TIÊN', buibang: 'LÁI VF 3', ryomen: 'PHỤC MA NGỰ TRÙ TỬ', nguyen: 'CHÂN LÝ 3² = 6', messi: 'LÁI XE BUÝT', viet: 'THỜI GIAN', supertien: 'SIÊU NHÂN LASER' };
  let tpReadyAt = 0;       // elapsedRun khi VUA THỰC HÀNH hồi xong
  let tpGraceUntil = 0;    // bất tử ngắn khi hạ cánh (V26.9: sau MỌI chiêu copy)
  let tpLastKey = null;    // V26.9: chiêu vừa quay trúng lần trước — không bao giờ trùng 2 lần liên tiếp
  let tpSpeedApplied = false;   // V26.9: đã nhân 1,2× tốc độ ở khung trước chưa (hoàn trả đầu update)
  const TP_FAST_KEYS = ['duy', 'trong', 'murat', 'duyquandoi', 'toduy'];   // nhóm chiêu cơ bản được tăng tốc 1,2×
  let tpDice = null;       // VFX tung xúc xắc + banner tên chiêu
  const tpGraceNow = () => state === 'running' && elapsedRun < tpGraceUntil;
  const TP_DICE_TOTAL = 1.35, TP_DICE_TOSS = 0.55;

  function tpEnd() {
    if (!tpCopy) return;
    const k = tpCopy;
    tpCopy = null; selectedCharacter = 'trieu';
    if (k === 'buibang') bbDriving = false;
    else if (k === 'trongjet') tjOn = false;
    else if (k === 'messi') { messiDriving = false; messiChainUsed = false; messiRam = null; }
    else if (k === 'onghai') { onghaiFlying = false; onghaiLanding = false; onghaiGold = false; onghaiRolled = true; }
    else if (k === 'phat') { phatRage = 0; }
    else if (k === 'duyquandoi') { squadGuards = 0; squadConverted = true; }
    else if (k === 'murat') muRatCloneX = -9999;
    else if (k === 'ryomen') { ryomenWasActive = false; ryomenWorldFired = false; }
    else if (k === 'nguyen') nguyenResetRun();   // [NGUYỆN] Triều Prime copy: dọn Mốc 2 + VFX
    else if (k === 'supertien') stResetPassive();   // [SUPER TIẾN] Triều Prime copy: dọn laser + tư thế bay
    else if (k === 'viet') { vietWasActive = false; if (state === 'running' && elapsedRun >= skillActiveUntil) vietStartSlow(); }   // [VIỆT] Triều Prime: bất tử + Làm Chậm 10s (không kèm nội tại hồi sinh)
    if (state === 'running') tpGraceUntil = elapsedRun + 0.8;   // V26.9: bất tử hạ cánh 0,8s cho tất cả các chiêu
    skillTriggered = false; skillActiveUntil = state === 'running' ? elapsedRun : 0;
  }

  function tpActivate() {
    if (!tpRun || state !== 'running' || tpCopy || elapsedRun < tpReadyAt) return false;
    const dur = tpRollDuration();            // chốt thời lượng (đã gồm 🔋 +15% và Boss -50%)
    const cd = skillInterval('trieu');       // tính trước khi đổi nhân vật (để vật phẩm ⌛ -15% còn hiệu lực)
    const tpChoices = TP_POOL.filter(k => k !== tpLastKey);   // V26.9: chống trùng liên tiếp
    const key = tpChoices[Math.floor(Math.random() * tpChoices.length)];
    tpLastKey = key;
    tpDur = dur; tpCopy = key; selectedCharacter = key;
    skillTriggered = false;
    if (key === 'phat') {
      phatRage = phatNeed(); phatActivate(false);          // quay ngay 1 trong 3 hiệu ứng (đã tự tính lượt dùng kỹ năng)
    } else if (key === 'buibang') {
      bbDriving = true; bbLowWarned = true;                // lái VF 3 ngay: không tính bình điện, không phạt quá tải
      skillTriggered = true; skillActiveUntil = elapsedRun + dur;
      runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
      messiGround();
      burst(player.x + player.width * 0.6, groundY - 6, 20, false, '#19d3c5');
      playTone(180, 0.3, 'triangle', 0.06); playTone(360, 0.2, 'sine', 0.04);
      showToast(`🚗 THỰC HÀNH: Lái VF 3 trong ${dur} giây — miễn nhiễm va chạm, cán văng vật cản!`);
    } else if (key === 'trongjet') {
      tjStart(dur);
      runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    } else if (key === 'nguyen') {   // [NGUYỆN] Triều Prime copy: thẳng Mốc 2 (3² = 6), không tích vạch / không khóa hồi phục
      nguyenMode = 2; nguyenModeLen = dur; skillTriggered = true; skillActiveUntil = elapsedRun + dur;
      nguyenCombo = 0; nguyenBanner = { life: 1.7, max: 1.7 }; nguyenNextChalkAt = elapsedRun + 0.35;
      nguyenFillPits(player.x + 250);
      runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
      screenShake = Math.max(screenShake, 0.1);
      burst(player.x + player.width / 2, player.y + player.height / 2, 22, false, '#ffffff');
      playTone(392, 0.2, 'triangle', 0.05); playTone(784, 0.18, 'sine', 0.035);
      showToast(`📐 THỰC HÀNH: Chân Lý 3² = 6 trong ${dur} giây — chạm vật cản để bật nảy!`);
    } else if (key === 'messi') {
      messiDriving = true; messiChainUsed = true;          // lên xe buýt ngay, không nối chuyến
      messiDriveLen = dur; messiDriveUntil = elapsedRun + dur;
      skillTriggered = true; skillActiveUntil = messiDriveUntil;
      runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
      messiGround();
      burst(player.x + player.width * 0.7, groundY - 6, 18, true);
      playTone(220, 0.14, 'square', 0.05);
      showToast(`🚌 THỰC HÀNH: Messi lái xe buýt ${dur} giây — miễn nhiễm va chạm, hất văng vật cản!`);
    } else {
      activateSkill();                                     // duy · trong · murat · toduy · duyquandoi · trieu · tan · onghai · ryomen · supertien (Siêu Nhân Laser, không kèm chiêu chủ động)
      if (key === 'duyquandoi') { squadConverted = true; squadGuards = 0; }   // hết giờ rút lui ngay, không để lại hộ vệ
      else if (key === 'onghai') { onghaiRolled = true; onghaiRepeat = false; }   // hết giờ hạ cánh ngay, không quay số cuối chiêu
    }
    skillTriggered = true;
    tpReadyAt = skillActiveUntil + cd;                     // hồi chiêu tính sau khi hết thời gian duy trì
    nextSkillAt = Infinity;                                // chặn chu kỳ tự kích hoạt
    tpDice = { t: 0, key, name: TP_NAMES[key], dur, face: 1 + Math.floor(Math.random() * 6) };
    screenShake = Math.max(screenShake, 0.1);
    playTone(520, 0.12, 'square', 0.03);
    return true;
  }
  function tpStep(dt) {
    if (tpDice) { tpDice.t += dt; if (tpDice.t >= TP_DICE_TOTAL) tpDice = null; }
  }
  function tpPress() { return tpActivate(); }

  // ----- VFX: tung xúc xắc (0 → 0.55s) rồi chốt số, nổ sóng xung kích & bung banner (0.55 → 1.35s). Fake Glow gStroke/gFillText, không shadowBlur -----
  function tpDrawDie(cx, cy, size, rot, face, glowK) {
    const h = size / 2, d = size * 0.28;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // thân khối 3D: mặt sau + 4 cạnh nối + mặt trước
    ctx.strokeStyle = 'rgba(255,211,77,.55)'; ctx.lineWidth = 2;
    [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d, y - d); ctx.stroke(); });
    ctx.fillStyle = '#0d2a3f';
    ctx.fillRect(-h + d, -h - d, size, size);
    ctx.strokeStyle = '#3df0ff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.rect(-h + d, -h - d, size, size); gStroke('#3df0ff', 10 * glowK);
    ctx.fillStyle = '#ffd34d';                       // mặt trên (vát)
    ctx.beginPath(); ctx.moveTo(-h, -h); ctx.lineTo(h, -h); ctx.lineTo(h + d, -h - d); ctx.lineTo(-h + d, -h - d); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(-h, -h, h, h);   // mặt trước vàng kim → xanh neon
    g.addColorStop(0, '#fff2a8'); g.addColorStop(0.55, '#ffcf3a'); g.addColorStop(1, '#3df0ff');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.rect(-h, -h, size, size); ctx.fill();
    ctx.strokeStyle = '#fff6c9'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.rect(-h, -h, size, size); gStroke('#ffd34d', 14 * glowK);
    // chấm xúc xắc
    const P = size * 0.24, pips = {
      1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
      4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
      6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
    }[face] || [[0, 0]];
    ctx.fillStyle = '#0b1b2b';
    pips.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px * P, py * P, size * 0.085, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function drawTrieuDiceFx(layer = 'front') {
    if (!tpDice) return;
    const t = tpDice.t;
    if (layer === 'back') {   // [MANGEKYO] Pha 1: 1 vòng Mangekyo lớn xoay NGƯỢC chiều xúc xắc, phía sau đầu Triều Prime
      if (t >= TP_DICE_TOSS) return;
      const k0 = t / TP_DICE_TOSS;
      drawMangekyoEye(player.x + player.width * 0.5, player.y + player.height * 0.17, clamp(player.height * 0.62, 44, 72), -(k0 * Math.PI * 11) * 0.45, Math.min(1, t / 0.1) * (1 - k0 * 0.3));
      return;
    }
    const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    const cx = player.x + player.width * 0.5;
    const baseY = player.y - 8;
    const topY = Math.max(height * 0.1, baseY - Math.min(150, height * 0.3));
    const SYMS = ['∫', 'π', 'Σ', '√', '∞', 'Δ', 'θ', '≈'];
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (t < TP_DICE_TOSS) {
      // ---- Pha 1: tung vọt lên đầu Triều Prime, xoay tốc độ cao ----
      const k = t / TP_DICE_TOSS;
      const lift = 1 - Math.pow(1 - k, 2.2);                        // vọt nhanh rồi chậm dần
      const dy = baseY + (topY - baseY) * lift;
      const size = clamp(player.width * 0.55, 30, 46) * (0.8 + 0.3 * lift);
      const spin = k * Math.PI * 11;                                  // spin tốc độ cao
      const frame = Math.floor(t * 28);
      // hạt tia sáng văng quanh
      ctx.lineCap = 'round';
      for (let n = 0; n < 14; n++) {
        const a = hash(n + frame * 3.1) * Math.PI * 2, r0 = size * (0.8 + hash(n + 9) * 0.5), r1 = r0 + 10 + hash(n + frame) * 26;
        ctx.strokeStyle = n % 2 ? '#ffd34d' : '#3df0ff'; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.9 * (1 - k * 0.4);
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, dy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, dy + Math.sin(a) * r1); gStroke(n % 2 ? '#ffb300' : '#19b8ff', 8);
      }
      ctx.globalAlpha = 1;
      // ký hiệu ngẫu nhiên lóe liên tục quanh xúc xắc
      ctx.font = `900 ${Math.round(size * 0.55)}px "Noto Serif", "Times New Roman", serif`;
      for (let n = 0; n < 4; n++) {
        const a = spin * 0.35 + n * Math.PI / 2, rr = size * 1.25;
        ctx.globalAlpha = 0.55 + 0.45 * hash(n * 7 + frame);
        ctx.fillStyle = n % 2 ? '#fff2a8' : '#aaf6ff';
        gFillText(n % 2 ? '#ffb300' : '#19b8ff', 8, SYMS[Math.floor(hash(n + frame * 1.7) * SYMS.length)], cx + Math.cos(a) * rr, dy + Math.sin(a) * rr * 0.7);
      }
      ctx.globalAlpha = 1;
      tpDrawDie(cx, dy, size, spin, 1 + Math.floor(hash(frame * 1.3) * 6), 1);
    } else {
      // ---- Pha 2: chốt số, nổ sóng xung kích, tia sét/mực vàng–xanh & banner ----
      const u = clamp((t - TP_DICE_TOSS) / (TP_DICE_TOTAL - TP_DICE_TOSS), 0, 1);
      const size = clamp(player.width * 0.55, 30, 46) * 1.1;
      // xúc xắc dừng khựng (rung nhẹ) rồi nổ tung
      if (u < 0.18) {
        const sh = (1 - u / 0.18) * 3;
        tpDrawDie(cx + (hash(Math.floor(t * 60)) - 0.5) * sh * 2, topY + (hash(Math.floor(t * 60) + 5) - 0.5) * sh, size * (1 + u * 0.5), 0.12, tpDice.face, 1.3);
      }
      // sóng xung kích tròn lan tỏa
      const maxR = Math.min(width * 0.6, 360);
      [0, 0.1].forEach((delay, i) => {
        const k = clamp((u - delay) / 0.55, 0, 1);
        if (k <= 0 || k >= 1) return;
        const e = 1 - Math.pow(1 - k, 3), r = maxR * e;
        ctx.globalAlpha = (1 - k) * 0.95;
        ctx.lineWidth = (i === 0 ? 10 : 5) * (1 - k * 0.6);
        ctx.strokeStyle = i === 0 ? '#ffd34d' : '#3df0ff';
        ctx.beginPath(); ctx.arc(cx, topY, r, 0, Math.PI * 2); gStroke(i === 0 ? '#ffb300' : '#19b8ff', 16);
      });
      // dòng chữ thư pháp + tia sét/mực vàng–xanh bắn ngang màn hình
      const pt = Math.min(1, u / 0.3);
      const scale = 1 + 0.35 * (1 - pt) * (1 - pt) + 0.05 * Math.sin(pt * Math.PI);   // phóng to nảy nhẹ
      const alpha = clamp(Math.min(u / 0.1, (1 - u) / 0.25), 0, 1);
      const text = `THỰC HÀNH: ${tpDice.name}`;
      const sub = `DUY TRÌ ${tpDice.dur.toFixed(1)}s`;
      let fs = clamp(width * 0.07, 26, 60);
      const fam = '"Noto Serif", "Yu Mincho", "Times New Roman", serif';
      ctx.font = `900 italic ${fs}px ${fam}`;
      const tw0 = ctx.measureText(text).width;
      if (tw0 > width * 0.9) { fs *= (width * 0.9) / tw0; ctx.font = `900 italic ${fs}px ${fam}`; }
      const halfW = ctx.measureText(text).width / 2;
      {   // [MANGEKYO] Pha 2: đôi mắt Mangekyo Sharingan bự ở chính giữa màn hình, đối xứng gương
        ctx.globalAlpha = 1;
        const eyeCenterY = height * 0.44; // Chính giữa màn hình
        const eR = clamp(Math.min(width, height) * 0.145, 36, 62) * (0.75 + 0.25 * Math.min(1, u / 0.16)); // Bự hơn ~1.6x
        const eGap = eR * 1.42; // Khoảng cách giữa 2 mắt để không đè lên nhau
        const eA = alpha * (0.76 + 0.24 * Math.sin(u * Math.PI * 7)) * (0.35 + 0.65 * (1 - u));

        // Mắt trái (giữa màn hình lệch trái)
        ctx.save();
        ctx.translate(width / 2 - eGap, eyeCenterY);
        drawMangekyoEye(0, 0, eR, t * 7, eA);
        ctx.restore();

        // Mắt phải (đối xứng gương)
        ctx.save();
        ctx.translate(width / 2 + eGap, eyeCenterY);
        ctx.scale(-1, 1);
        drawMangekyoEye(0, 0, eR, t * 7, eA);
        ctx.restore();
      }
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(width / 2, height * 0.24);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let n = 0; n < 11; n++) {
        const dir = n % 2 === 0 ? 1 : -1;
        const yy = (hash(n + 1) - 0.5) * fs * 1.7;
        const len = (width * 0.18 + hash(n + 20) * width * 0.34) * Math.min(1, u / 0.35 + 0.15);   // bắn ngang tới mép màn hình
        const x0 = dir * halfW * (0.1 + hash(n + 40) * 0.5);
        ctx.strokeStyle = n % 3 === 0 ? '#ffd34d' : n % 3 === 1 ? '#3df0ff' : '#fff6c9';
        ctx.lineWidth = n % 3 === 2 ? 2 : 4.2;
        ctx.beginPath(); ctx.moveTo(x0, yy);
        for (let sIdx = 1; sIdx <= 7; sIdx++) {
          ctx.lineTo(x0 + dir * len * (sIdx / 7), yy + (hash(n * 13 + sIdx + Math.floor(worldTime * 20)) - 0.5) * fs * 0.5);
        }
        gStroke(n % 3 === 1 ? '#19b8ff' : '#ffb300', 10);
      }
      ctx.scale(scale, scale);
      ctx.font = `900 italic ${fs}px ${fam}`;
      ctx.strokeStyle = '#05000a'; ctx.lineWidth = fs * 0.2;             // viền đen dày
      ctx.strokeText(text, 0, 0);
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = fs * 0.09;            // viền phát sáng vàng kim
      gStrokeText('#ffb300', 22, text, 0, 0);
      const tg = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);    // chữ trắng → vàng → xanh neon
      tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.5, '#fff2a8'); tg.addColorStop(1, '#7ff3ff');
      ctx.fillStyle = tg;
      ctx.fillText(text, 0, 0);
      const fs2 = fs * 0.46;
      ctx.font = `900 ${fs2}px ${fam}`;
      ctx.strokeStyle = '#05000a'; ctx.lineWidth = fs2 * 0.3;
      ctx.strokeText(sub, 0, fs * 0.78);
      ctx.fillStyle = '#7ff3ff';
      gFillText('#19b8ff', 10, sub, 0, fs * 0.78);
      ctx.restore();
    }
    ctx.restore();
  }

  // =====================================================================
  // [VIỆT] NGƯNG ĐỌNG THỜI GIAN · LÀM CHẬM THỜI GIAN · QUAY NGƯỢC THỜI GIAN (nội tại 1 lần/ván)
  // Mọi phép random của kỹ năng / VFX dùng Math.random() / vfxRandom() — KHÔNG đụng window.gameRand() (không lệch seed Solo 1v1).
  // =====================================================================
  function vietStartSlow() {
    vietSlowLen = (bossMode ? 10 * window.GameBridge.boss.cfg.skillMult : 10);
    vietSlowUntil = elapsedRun + vietSlowLen;   // Làm Chậm: chỉ obstacles / waterPits / tốc độ rơi (speed & score giữ nguyên)
    showToast(`⏳ LÀM CHẬM THỜI GIAN: vật cản & hố nước chỉ còn 0,6× trong ${Math.round(vietSlowLen * 10) / 10} giây!`);
    burst(player.x + player.width / 2, player.y + player.height * 0.5, 18, false, '#00d2ff');
    playTone(262, 0.3, 'sine', 0.04);
  }

  // Nội tại Quay Ngược Thời Gian — gọi ngay trước khi endGame() ở cả va chạm lẫn rơi nước. Trả true nếu đã chặn được cái chết.
  function vietTryRewind(pit) {
    if (selectedCharacter !== 'viet' || tpRun || tpCopy || vietRewindUsed || bossMode || racingMode || state !== 'running') return false;
    if (spareHits > 0) return false;   // chỉ khi đã hết toàn bộ Giáp bảo hộ
    vietRewindUsed = true;
    // 1) Vật cản trên màn hình bị đẩy lùi: bay ngược sang PHẢI (vx > 0) rồi tan biến
    obstacles.forEach(o => {
      if (o.x > width + 60 || o.x + o.w < -40) return;
      knockedObstacles.push({ ...o, vx: vfxRandom(760, 1150), vy: vfxRandom(-360, -150), spin: vfxRandom(-7, 7), angle: 0, life: 1.1, knocked: true });
      o.ignored = true; o.knockedByViet = true;
    });
    obstacles = obstacles.filter(o => !o.knockedByViet);
    if (groundPlatform && !obstacles.includes(groundPlatform) && !platforms.includes(groundPlatform)) groundPlatform = null;
    // 2) Lấp đầy hố nước trong 350px phía trước
    waterPits.forEach(p => { if (p.x < player.x + 350 && p.x + p.w > player.x - 20) p.filled = true; });
    if (pit) pit.absorbed = true;
    // 3) Nảy nhẹ lên không trung + 1,5s bất tử để hạ cánh an toàn
    player.velocityY = -player.jumpPower * 0.8;
    player.onGround = false;
    groundPlatform = null;
    vietGraceUntil = elapsedRun + 1.5;
    // 4) VFX: chớp sáng + mặt đồng hồ REWIND
    tanFlash = 0.8;
    screenShake = Math.max(screenShake, 0.16);
    vietRewindFx = { t: 0, dur: 1.5 };
    burst(player.x + player.width / 2, player.y + player.height * 0.5, 30, false, '#00f5a0');
    burst(player.x + player.width / 2, player.y + player.height * 0.5, 16, false, '#ffd34d');
    showToast('⏪ QUAY NGƯỢC THỜI GIAN! Việt đã đảo ngược cái chết!');
    playTone(740, 0.12, 'triangle', 0.05);
    playTone(494, 0.16, 'triangle', 0.045);
    playTone(330, 0.26, 'sawtooth', 0.035);
    return true;
  }

  // Mặt đồng hồ La Mã phát sáng (xanh ngọc #00f5a0 → vàng đồng #ffd34d). rot: góc xoay mặt số · minA / hourA: góc kim (rad, 0 = 12 giờ, dương = cùng chiều kim đồng hồ)
  function vietDrawRomanClock(cx, cy, R, rot, alpha, minA, hourA) {
    const TAU = Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const grad = ctx.createLinearGradient(-R, -R, R, R);
    grad.addColorStop(0, '#00f5a0'); grad.addColorStop(1, '#ffd34d');
    ctx.strokeStyle = grad; ctx.lineWidth = Math.max(2, R * 0.07);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); gStroke('#00f5a0', 12);
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = Math.max(1, R * 0.022);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.stroke();
    // mặt số xoay: vạch + số La Mã
    ctx.save();
    ctx.rotate(rot);
    const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.font = `700 ${Math.max(8, Math.round(R * 0.19))}px "Noto Serif", "Times New Roman", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9a0'; ctx.strokeStyle = '#00f5a0'; ctx.lineWidth = Math.max(1, R * 0.02);
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 12);
      ctx.beginPath(); ctx.moveTo(0, -R * 0.9); ctx.lineTo(0, -R * (i % 3 === 0 ? 0.82 : 0.86)); ctx.stroke();
      ctx.translate(0, -R * 0.64);
      ctx.fillText(ROM[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
    // kim giờ + kim phút + trục
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = Math.max(2, R * 0.065);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hourA) * R * 0.42, -Math.cos(hourA) * R * 0.42); gStroke('#ffb300', 6);
    ctx.strokeStyle = '#00f5a0'; ctx.lineWidth = Math.max(1.5, R * 0.04);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(minA) * R * 0.68, -Math.cos(minA) * R * 0.68); gStroke('#00f5a0', 8);
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath(); ctx.arc(0, 0, Math.max(2, R * 0.06), 0, TAU); ctx.fill();
    ctx.restore();
  }

  // layer: 'sky' (sương xanh lam khi Làm Chậm) · 'back' (đồng hồ La Mã sau lưng Việt) · 'front' (đồng hồ REWIND giữa màn hình)
  function drawVietFx(layer) {
    if (state !== 'running') return;
    if (layer === 'sky') {
      if (!vietSlowNow()) return;
      const left = vietSlowUntil - elapsedRun;
      ctx.save();
      ctx.globalAlpha = clamp(Math.min(left / 0.5, (vietSlowLen - left) / 0.3), 0, 1);
      ctx.fillStyle = 'rgba(0, 210, 255, 0.12)';
      ctx.fillRect(0, 0, width, groundY);
      ctx.restore();
    } else if (layer === 'back') {
      const immune = selectedCharacter === 'viet' && skillTriggered && elapsedRun < skillActiveUntil;
      if (!immune && !vietSlowNow()) return;
      let a = immune ? 0.6 : 0.42;
      if (!immune) a *= clamp((vietSlowUntil - elapsedRun) / 0.4, 0, 1);
      vietDrawRomanClock(player.x + player.width * 0.4, player.y + player.height * 0.5, player.height * 0.8, worldTime * 0.45, a, worldTime * 1.6, worldTime * 0.13);
    } else if (layer === 'front') {
      const fx = vietRewindFx;
      if (!fx) return;
      const k = clamp(fx.t / fx.dur, 0, 1);
      const a = clamp(Math.min(fx.t / 0.1, (1 - k) / 0.28), 0, 1);
      const cx = width / 2, cy = height * 0.42, R = Math.min(width * 0.3, height * 0.36);
      ctx.save();
      ctx.fillStyle = `rgba(0, 24, 32, ${(0.32 * a).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
      // sóng xung kích thu ngược vào tâm
      for (let i = 0; i < 2; i++) {
        const kk = clamp(1 - ((fx.t * 1.3 + i * 0.5) % 1), 0, 1);
        ctx.globalAlpha = a * kk * 0.8;
        ctx.strokeStyle = i ? '#ffd34d' : '#00f5a0'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, R * (1 + kk * 0.9), 0, Math.PI * 2); gStroke(i ? '#ffb300' : '#00f5a0', 10);
      }
      ctx.globalAlpha = 1;
      // kim quay NGƯỢC chiều kim đồng hồ cực nhanh
      vietDrawRomanClock(cx, cy, R, -fx.t * 5, 0.95 * a, -fx.t * 28, -fx.t * 2.4);
      const fs = clamp(width * 0.07, 24, 54);
      ctx.globalAlpha = a;
      ctx.font = `900 italic ${fs}px "Noto Serif", "Times New Roman", serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#031014'; ctx.lineWidth = fs * 0.22;
      ctx.strokeText('⏪ REWIND', cx, cy + R + fs * 0.9);
      ctx.fillStyle = '#eafff6';
      gFillText('#00f5a0', 14, '⏪ REWIND', cx, cy + R + fs * 0.9);
      ctx.restore();
    }
  }

  // =====================================================================
  // THE WORLD (STAND) — VẼ VECTOR ANIME + FAKE GLOW + CHỮ "ゴゴゴゴ"
  // =====================================================================
  function drawTheWorldAnime(active) {
    if (!active) return;

    const h = player.height * 1.16;
    const cx = player.x + player.width * 0.14;
    const bottomY = player.y + player.height * 0.92 + Math.sin(worldTime * 4.5) * 4;
    const cy = bottomY - h * 0.5;
    const pulse = 0.85 + 0.15 * Math.sin(worldTime * 10);

    const GOLD_BRIGHT = '#fff066';
    const GOLD_MAIN   = '#f5c211';
    const GOLD_DARK   = '#b87d00';
    const SILVER      = '#e2e8f0';
    const SILVER_DARK = '#7d8a99';
    const GLOW_HALO   = '#ffb300';

    ctx.save();

    // -----------------------------------------------------------------
    // LỚP 1: HÀO QUANG STAND VÀNG RỰC + SÓNG NGƯNG ĐỌNG THỜI GIAN
    // -----------------------------------------------------------------
    const auraR = h * 0.82;
    const aura = ctx.createRadialGradient(cx, cy, auraR * 0.1, cx, cy, auraR);
    aura.addColorStop(0, `rgba(255, 232, 85, ${(0.55 * pulse).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(255, 175, 0, ${(0.25 * pulse).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(255, 175, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 238, 120, 0.7)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR * (0.68 + 0.05 * Math.sin(worldTime * 8)), 0, Math.PI * 2);
    gStroke(GLOW_HALO, 14);

    // -----------------------------------------------------------------
    // LỚP 2: DỰNG HÌNH THE WORLD (tọa độ gốc tại tâm bàn chân stand)
    // -----------------------------------------------------------------
    ctx.translate(cx, bottomY);
    ctx.rotate(0.08);
    const s = h / 120;
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // --- A. 2 BÌNH DƯỠNG KHÍ SAU LƯNG ---
    ctx.fillStyle = SILVER_DARK;
    ctx.strokeStyle = '#1e242b';
    ctx.lineWidth = 1.6;
    roundedRect(-25, -92, 10, 34, 4); gFillStroke(GLOW_HALO, 8);
    roundedRect(-19, -94, 10, 34, 4); gFillStroke(GLOW_HALO, 8);
    ctx.strokeStyle = GOLD_MAIN;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -92);
    ctx.quadraticCurveTo(-12, -102, -4, -96);
    gStroke(GLOW_HALO, 6);

    // --- B. CÁNH TAY SAU (TAY TRÁI CO GẬP NGANG HÔNG, NẮM ĐẤM THỦ) ---
    // Bắp tay sau & cẳng tay gập góc
    ctx.strokeStyle = GOLD_DARK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-14, -84);
    ctx.quadraticCurveTo(-28, -74, -27, -64); // Khuỷu tay lùi sau
    ctx.quadraticCurveTo(-21, -60, -13, -63); // Cẳng tay đưa về ngang hông
    gStroke(GLOW_HALO, 8);

    // Băng cổ tay bạc tay sau
    ctx.strokeStyle = SILVER;
    ctx.lineWidth = 8.2;
    ctx.beginPath();
    ctx.moveTo(-19, -62);
    ctx.lineTo(-14, -63);
    ctx.stroke();

    // Nắm đấm tay trái siết chặt ngang hông
    ctx.fillStyle = GOLD_MAIN;
    ctx.strokeStyle = '#3a2400';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-11, -64, 5, 0, Math.PI * 2);
    gFillStroke(GLOW_HALO, 8);
    // Đường chia đốt ngón tay trên nắm đấm
    ctx.beginPath();
    ctx.moveTo(-13, -64); ctx.lineTo(-8, -64);
    ctx.stroke();

    // --- C. CHÂN & ĐÙI CƠ BẮP CONG + ĐẦU GỐI CHỮ D ---
    // Chân trái (lùi sau, bắp đùi cong)
    ctx.fillStyle = GOLD_DARK;
    ctx.beginPath();
    ctx.moveTo(-6, -50);
    ctx.quadraticCurveTo(-20, -42, -23, -26);
    ctx.quadraticCurveTo(-21, -15, -14, -6);
    ctx.lineTo(-6, -24);
    ctx.quadraticCurveTo(-9, -37, -6, -50);
    ctx.closePath();
    gFill(GLOW_HALO, 8);

    // Chân phải (đưa trước, đùi trước & bắp chân phồng cơ bắp)
    const legGrad = ctx.createLinearGradient(-5, -50, 22, 0);
    legGrad.addColorStop(0, GOLD_BRIGHT);
    legGrad.addColorStop(1, GOLD_MAIN);
    ctx.fillStyle = legGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -52);
    ctx.quadraticCurveTo(13, -47, 18, -32);  // Cơ đùi trước phồng ra
    ctx.quadraticCurveTo(19, -18, 14, -4);   // Bắp chân trước
    ctx.lineTo(4, -4);
    ctx.quadraticCurveTo(8, -18, 6, -28);    // Kheo chân
    ctx.quadraticCurveTo(-2, -36, -8, -44);  // Đùi trong
    ctx.closePath();
    gFill(GLOW_HALO, 10);

    // Giáp đầu gối hình chữ D
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.strokeStyle = '#3a2400';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(17, -30, 5.5, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    gFillStroke(GLOW_HALO, 8);

    // --- D. THÂN TRÊN CƠ NGỰC & LƯNG XÔ CONG ---
    const torsoGrad = ctx.createLinearGradient(-16, -92, 18, -50);
    torsoGrad.addColorStop(0, GOLD_BRIGHT);
    torsoGrad.addColorStop(0.6, GOLD_MAIN);
    torsoGrad.addColorStop(1, GOLD_DARK);
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(-16, -90);
    ctx.quadraticCurveTo(1, -94, 18, -90);   // Cầu vai & ngực trên
    ctx.quadraticCurveTo(21, -72, 11, -52);   // Cơ ngực phải phồng rồi thắt vào eo
    ctx.quadraticCurveTo(0, -50, -11, -52);   // Bụng dưới
    ctx.quadraticCurveTo(-19, -71, -16, -90); // Cơ xô lưng trái cong
    ctx.closePath();
    gFill(GLOW_HALO, 12);

    // Dây đai ngực xếp múi bạc (2 dải chữ V)
    ctx.strokeStyle = SILVER;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-11, -90); ctx.lineTo(-2, -55);
    ctx.moveTo(12, -90);  ctx.lineTo(2, -55);
    gStroke(GLOW_HALO, 6);

    ctx.strokeStyle = SILVER_DARK;
    ctx.lineWidth = 1.2;
    for (let y = -85; y <= -60; y += 6) {
      ctx.beginPath();
      ctx.moveTo(-12, y); ctx.lineTo(-4, y);
      ctx.moveTo(4, y);   ctx.lineTo(12, y);
      ctx.stroke();
    }

    // Đai hông bạc + KHÓA THẮT LƯNG TRÁI TIM MÀU SILVER NỔI BẬT
    ctx.fillStyle = SILVER_DARK;
    ctx.fillRect(-12, -55, 24, 5);

    ctx.fillStyle = SILVER;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(-7, -55, -9, -60, -3.5, -60);
    ctx.quadraticCurveTo(0, -60, 0, -56.5);
    ctx.quadraticCurveTo(0, -60, 3.5, -60);
    ctx.bezierCurveTo(9, -60, 7, -55, 0, -48);
    ctx.closePath();
    gFillStroke('#ffffff', 8);

    // Đĩa đồng hồ trên hông
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.strokeStyle = '#3a2400';
    ctx.beginPath();
    ctx.arc(11, -52, 6, 0, Math.PI * 2);
    gFillStroke(GLOW_HALO, 8);

    // --- E. ĐẦU & MŨ CHÓP VÁT ---
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = '#3a2400';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, -104);
    ctx.lineTo(-14, -122);
    ctx.lineTo(14, -124);
    ctx.lineTo(11, -104);
    ctx.lineTo(7, -93);
    ctx.lineTo(-4, -93);
    ctx.closePath();
    gFillStroke(GLOW_HALO, 12);

    // Khe mặt & Đôi mắt phát sáng
    ctx.fillStyle = '#291a00';
    ctx.beginPath();
    ctx.moveTo(-3, -106); ctx.lineTo(9, -106); ctx.lineTo(6, -98); ctx.lineTo(-2, -98);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -104, 3, 1.8);
    ctx.fillRect(5, -104, 3, 1.8);

    // --- F. CÁNH TAY TRƯỚC ĐƯA RA THỦ ---
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.beginPath();
    ctx.arc(16, -86, 7.5, 0, Math.PI * 2);
    gFillStroke(GLOW_HALO, 10);

    ctx.strokeStyle = GOLD_MAIN;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(16, -85);
    ctx.quadraticCurveTo(25, -77, 32, -74);
    ctx.lineTo(44, -80);
    gStroke(GLOW_HALO, 10);

    ctx.strokeStyle = SILVER;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(35, -75);
    ctx.lineTo(42, -79);
    ctx.stroke();

    ctx.fillStyle = GOLD_BRIGHT;
    ctx.beginPath();
    ctx.arc(46, -81, 4.5, 0, Math.PI * 2);
    gFill(GLOW_HALO, 10);

    ctx.restore();

    // -----------------------------------------------------------------
    // LỚP 3: CHỮ TIẾNG NHẬT "ゴゴゴゴ" (MENACING) TRÔI LƠ LỬNG
    // -----------------------------------------------------------------
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const menacingSpecs = [
      { ox: -36, oy: -h * 0.25, sz: 18, phase: 0.0, rot: -0.22 },
      { ox: -24, oy: -h * 0.72, sz: 22, phase: 1.7, rot: -0.15 },
      { ox:  46, oy: -h * 0.85, sz: 19, phase: 3.1, rot:  0.18 },
      { ox:  54, oy: -h * 0.35, sz: 16, phase: 4.5, rot:  0.25 }
    ];
    menacingSpecs.forEach((m, idx) => {
      const cycle = (worldTime * 0.75 + m.phase) % 1; // Chu kỳ trôi lên 0 -> 1
      const alpha = Math.sin(cycle * Math.PI);        // Mờ dần khi xuất hiện và tan biến
      const jitterX = Math.sin(worldTime * 38 + idx * 2) * 1.4;
      const jitterY = Math.cos(worldTime * 34 + idx * 3) * 1.4;
      const gx = cx + m.ox + jitterX;
      const gy = bottomY + m.oy - cycle * 24 + jitterY;

      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.92, 0, 1);
      ctx.translate(gx, gy);
      ctx.rotate(m.rot);
      ctx.font = `900 ${m.sz}px "Yu Gothic", "Meiryo", sans-serif`;
      ctx.strokeStyle = '#1e002b';
      ctx.lineWidth = 4;
      ctx.strokeText('ゴ', 0, 0);
      ctx.fillStyle = '#f5d0fe';
      gFillText('#d946ef', 12, 'ゴ', 0, 0); // Viền phát sáng tím neon JoJo
      ctx.restore();
    });
    ctx.restore();

    // -----------------------------------------------------------------
    // LỚP 4: TIA LỬA ĐIỆN VÀNG LÁCH TÁCH QUANH THE WORLD
    // -----------------------------------------------------------------
    ctx.save();
    for (let i = 0; i < 3; i++) {
      if (vfxRandom(0, 1) < 0.45) continue;
      const bx = cx + vfxRandom(-24, 34);
      const by = cy + vfxRandom(-h * 0.4, h * 0.35);
      drawBoltPath(
        makeZigzag(bx, by, bx + vfxRandom(-20, 20), by + vfxRandom(-20, 20), 4, 5),
        vfxRandom(0.6, 1),
        1.7,
        ['#ffb300', '#ffe14d', '#ffffff']
      );
    }
    ctx.restore();
  }

  // [MANGEKYO] Mangekyo Sharingan kiểu Kakashi / Obito: nền đỏ huyết nguyệt #d9162a, tâm đỏ viền đen dày,
  // 3 lưỡi liềm đen cong cuốn theo chiều xoay (chong chóng 3 cánh), bao ngoài bởi vòng tròn đen. Fake Glow gStroke / gFill, không shadowBlur.
  function drawMangekyoEye(cx, cy, radius, rot = 0, alpha = 1) {
    const TAU = Math.PI * 2, R = Math.max(4, radius), pr = R * 0.2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // 1) nền tròn đỏ huyết nguyệt + vầng sáng đỏ
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
    ctx.fillStyle = '#d9162a'; ctx.strokeStyle = '#ff2a3d'; ctx.lineWidth = Math.max(1.5, R * 0.05);
    gFill('#ff2a3d', R * 0.55);
    const rg = ctx.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.05, 0, 0, R);   // chiều sâu nhãn cầu
    rg.addColorStop(0, 'rgba(255, 140, 140, 0.35)'); rg.addColorStop(1, 'rgba(70, 0, 10, 0.4)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, R * 0.97, 0, TAU); ctx.fill();
    // 2) 3 lưỡi liềm đen cong, cuốn theo chiều xoay
    ctx.save();
    ctx.rotate(rot);
    ctx.fillStyle = '#080103';
    const P = (ang, rad) => [Math.cos(ang) * rad, Math.sin(ang) * rad];
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.rotate(k * TAU / 3);
      const s0 = P(-0.42, pr * 1.0), c1 = P(0.05, R * 1.04), tip = P(1.2, R * 0.9), c2 = P(0.62, R * 0.5), e0 = P(0.5, pr * 1.0);
      ctx.beginPath();
      ctx.moveTo(s0[0], s0[1]);
      ctx.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]);   // mép ngoài phồng ra
      ctx.quadraticCurveTo(c2[0], c2[1], e0[0], e0[1]);     // mép trong lõm vào → lưỡi liềm nhọn đầu
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // 3) tâm tròn đỏ viền đen dày
    ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU);
    ctx.fillStyle = '#d9162a'; ctx.strokeStyle = '#080103'; ctx.lineWidth = Math.max(2, R * 0.1);
    ctx.fill(); ctx.stroke();
    // 4) vòng tròn đen bao ngoài
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
    ctx.strokeStyle = '#080103'; ctx.lineWidth = Math.max(2, R * 0.11);
    ctx.stroke();
    ctx.restore();
  }

  // =====================================================================
  // [BÙI BẰNG] VF 3 — lái xe điện, pin 100
  // =====================================================================
  const bbActiveNow = () => selectedCharacter === 'buibang' && state === 'running' && bbDriving;
  const bbOverloaded = () => bbOverloadUntil > 0 && elapsedRun < bbOverloadUntil;
  function bbExit(forced) {
    if (!bbDriving) return;
    bbDriving = false;
    skillTriggered = false; skillActiveUntil = elapsedRun;
    burst(player.x + player.width * 0.9, groundY - 8, 16, false, forced ? '#ff5a3c' : '#19d3c5');
    playTone(forced ? 90 : 260, 0.22, forced ? 'sawtooth' : 'triangle', 0.05);
    if (forced) {
      bbPin = 0;
      bbOverloadLen = bbPenalty();
      bbOverloadUntil = elapsedRun + bbOverloadLen;
      showToast(`🔌 QUÁ TẢI! Hết điện — bị phạt ${bbOverloadLen}s mới lái lại được.`);
    } else {
      bbSafeUntil = elapsedRun + 0.375;       // bất tử ngắn lúc tiếp đất
      bbChargeDelayUntil = elapsedRun + 0.5; // độ trễ 0,5s trước khi sạc lại
    }
  }

          let bbLastToggle = 0;
  function bbToggle() {
    if (state !== 'running' || selectedCharacter !== 'buibang') return false;
    if (performance.now() - bbLastToggle < 250) return false;
    bbLastToggle = performance.now();
    
    if (bbDriving) { bbExit(false); return true; }
    if (bbOverloaded()) { phatPopup('Quá tải! Đang bị phạt...', '#ff9a36'); return false; }
    if (bbPin < 10) { phatPopup('Cần ít nhất 10 điện để đề máy!', '#ff9a36'); return false; }
    bbPin = Math.max(0, bbPin - 10);   // phí đề máy
    bbLowWarned = false;
    bbDriving = true;
    skillTriggered = true; skillActiveUntil = elapsedRun + 9999;
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    if (!player.onGround || player.y + player.height < groundY - 2) {
      player.y = groundY - player.height; player.velocityY = 0; player.onGround = true; groundPlatform = null;
    }
    burst(player.x + player.width * 0.6, groundY - 6, 20, false, '#19d3c5');
    playTone(180, 0.3, 'triangle', 0.06); playTone(360, 0.2, 'sine', 0.04);
    showToast('🚗 VF 3! Lái xe điện — miễn nhiễm va chạm, cán văng vật cản. Đề máy tốn 10 điện, lái mất 3,0 điện/giây!');
    return true;
  }
  function bbStep(dt) {
    if (selectedCharacter !== 'buibang' || state !== 'running') return;
    if (bbDriving && tpCopy) { skillTriggered = true; return; }   // V26.7 Triều Prime: không tính bình điện, không phạt quá tải, hết giờ do tpEnd()
    if (bbDriving) {
      skillTriggered = true; skillActiveUntil = elapsedRun + 9999;
      bbPin -= dt * 3.0;                 // lái: -3,0 điện / giây
      if (bbPin <= 15 && !bbLowWarned) {
        bbLowWarned = true;
        phatPopup('⚠️ PIN YẾU! Tắt xe kẻo quá tải!', '#ff9a36');
        playTone(620, 0.08, 'sine', 0.03);
      }
      if (bbPin <= 0) bbExit(true);
    } else if (bbOverloaded()) {
      bbPin = 0;                         // đang bị phạt
    } else {
      if (bbOverloadUntil > 0) { bbOverloadUntil = 0; bbPin = bbMaxPin(); showToast('🔋 Hết phạt! Bình điện đã đầy.'); }
      if (elapsedRun >= bbChargeDelayUntil) bbPin = Math.min(bbMaxPin(), bbPin + dt * ((upgrades.buibang || 1) >= 3 ? 2.2 : 1.6));   // sạc thường: 1,6 điện/s (Lv3: 2,2) sau 0,5s
    }
  }

  // =====================================================================
  // [MESSI] TÀI XẾ XE BUÝT — nội tại: chạm xe buýt thường để lên lái
  // =====================================================================
  function messiGround() {
    player.y = groundY - player.height; player.velocityY = 0; player.onGround = true; groundPlatform = null;
  }
  function messiBoard(bus, chain) {
    bus.messiTaken = true;                       // xóa xe buýt vừa chạm khỏi obstacles
    bus.ignored = true;                          // [FIX-LAG] loại khỏi mọi vòng quét va chạm ngay lập tức
    const dur = messiDuration();
    messiDriveLen = dur;
    messiDriveUntil = elapsedRun + dur;
    skillTriggered = true; skillActiveUntil = messiDriveUntil;
    messiGround();
    if (!chain) {
      messiDriving = true;
      messiChainUsed = false;
      runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
      showToast(`🚌 MESSI LÊN LÁI! ${dur.toFixed(1)}s miễn nhiễm va chạm, hất văng vật cản. Chạm thêm 1 xe buýt để nối chuyến!`);
    } else {
      messiChainUsed = true;                     // tạm tắt nội tại +20% sinh xe buýt
      const left = player.x - 20, right = player.x + player.width + 150;   // xung chấn nhẹ trong 150px
      obstacles.forEach(o => { if (o !== bus && o.x + o.w >= left && o.x <= right) quangKnockObstacle(o, true); });
      obstacles = obstacles.filter(o => !o.knockedByQuang && !o.messiTaken);   // [FIX-LAG] lọc ngay, tránh quét trùng trong update()
      waterPits.forEach(pit => { if (pit.x + pit.w >= left && pit.x <= right) pit.filled = true; });
      screenShake = Math.max(screenShake, 0.12);
      showToast('🚌 NỐI CHUYẾN! Đổi xe — làm mới thời gian lái (chỉ 1 lần).');
    }
    burst(player.x + player.width * 0.7, groundY - 6, chain ? 22 : 18, true);
    burst(player.x + player.width * 0.2, groundY - 18, 8, true, '#9a9a9a');   // khói
    playTone(220, 0.14, 'square', 0.05);                                     // còi xe (1 lần, bỏ setTimeout)
  }
  function messiEndDrive() {
    messiDriving = false;
    messiChainUsed = false;
    skillTriggered = false; skillActiveUntil = elapsedRun;
    messiSafeLen = messiSafeDur();
    messiSafeUntil = elapsedRun + messiSafeLen;  // bất tử khi xuống xe
    player.velocityY = -300; player.onGround = false; groundPlatform = null;   // nảy nhẹ
    burst(player.x + player.width * 0.8, groundY - 8, 16, false, '#c9c9c9');
    playTone(260, 0.2, 'triangle', 0.05);
    if (bossMode) {   // xe buýt lao thẳng tới húc Boss
      const m = messiBusMetrics();
      messiRam = { x: player.x - m.w * 0.1, vx: 1150, t: 0 };
      messiBossNextAt = elapsedRun + 25;
    } else {
      showToast(`🚌 Xuống xe an toàn — bất tử ${messiSafeLen.toFixed(1)}s.`);
    }
  }
  function messiStep(dt) {
    if (selectedCharacter !== 'messi' || state !== 'running') return;
    if (messiDriving) {
      skillTriggered = true; skillActiveUntil = messiDriveUntil;
      messiGround();                             // bám mặt đường, tốc độ giữ nguyên 1.0×
      if (vfxRandom(0, 1) < dt * 18) burst(player.x - 4, groundY - 12, 1, true, '#8f8f8f');   // khói pô
      if (elapsedRun >= messiDriveUntil) messiEndDrive();
    }
    if (messiRam) {
      const m = messiBusMetrics();
      messiRam.x += messiRam.vx * dt; messiRam.t += dt;
      const hitX = width * 0.74;
      if (messiRam.x + m.w * 0.5 >= hitX || messiRam.t > 1.8) {
        window.GameBridge?.boss?.onRiderStrike?.(15);   // 15 sát thương lên Boss
        burst(hitX, groundY - 40, 36, false, '#ff9a2e');
        burst(hitX, groundY - 60, 18, false, '#ffd34d');
        screenShake = Math.max(screenShake, 0.32);
        lightningFlash = Math.max(lightningFlash, 0.25);
        playTone(110, 0.35, 'sawtooth', 0.07);
        setTimeout(() => playTone(70, 0.3, 'square', 0.05), 90);
        showToast('💥 XE BUÝT HÚC BOSS! -15 máu Boss.');
        messiRam = null;
      }
    }
    // Chế độ Boss: gọi xe buýt thường chạy từ phải sang trái để Messi chạm vào lên lái
    if (bossMode && !messiDriving && !messiRam && elapsedRun >= messiBossNextAt && !obstacles.some(o => o.messiBoss)) {
      const bh = clamp(height * 0.38, 72, 118);
      const bratio = busSprite.naturalWidth && busSprite.naturalHeight ? busSprite.naturalWidth / busSprite.naturalHeight : 1.42;
      obstacles.push({ x: width + 28, y: groundY - bh, w: bh * bratio, h: bh, type: 'bus', passed: false, messiBoss: true });
      messiBossNextAt = elapsedRun + 6;          // nếu bỏ lỡ thì thử lại sau 6s; húc Boss xong sẽ đặt lại +25s
    }
  }
  function messiBusMetrics() {
    const h = player.height * 1.15;
    const ratio = busSprite.naturalWidth && busSprite.naturalHeight ? busSprite.naturalWidth / busSprite.naturalHeight : 1.42;
    return { h, w: h * ratio };
  }
  // Cửa kính buồng lái phía trước (busSprite gốc đã hướng PHẢI: đầu xe ở bên phải ảnh; tỉ lệ so với w/h của xe) — chỉnh tại đây nếu lệch kính
  const MESSI_BUS_WINDOW = { x: 0.68, y: 0.17, w: 0.23, h: 0.36 };
  function drawMessiBusAt(cx, bottomY, withDriver) {
    if (!(busSprite.complete && busSprite.naturalWidth > 0)) return;
    const { w, h } = messiBusMetrics();
    const bob = Math.sin(worldTime * 32) * 1.2;
    // vệt khói pô phía sau đuôi xe (đuôi ở bên TRÁI màn hình)
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const ph = (worldTime * 2.2 + i * 0.25) % 1;
      ctx.fillStyle = `rgba(120,120,120,${0.38 * (1 - ph)})`;
      ctx.beginPath(); ctx.arc(cx - w / 2 - 6 - ph * 34, bottomY - 10 - ph * 12, 4 + ph * 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.imageSmoothingEnabled = true;   // [FIX-LAG] bỏ imageSmoothingQuality = 'high'
    ctx.translate(cx, bottomY - h + bob);
    ctx.drawImage(busSprite, -w / 2, 0, w, h);
    if (withDriver && sprite.complete && sprite.naturalWidth > 0) {
      const wx = -w / 2 + w * MESSI_BUS_WINDOW.x, wy = h * MESSI_BUS_WINDOW.y, ww = w * MESSI_BUS_WINDOW.w, wh = h * MESSI_BUS_WINDOW.h;
      const sw = sprite.naturalWidth, sh = sprite.naturalHeight * 0.50;       // chỉ lấy 50% phần trên của ảnh nhân vật
      const k = Math.min(ww / sw, wh / sh);
      const dw = sw * k, dh = sh * k;
      const mx = wx + ww / 2;                    // căn giữa theo chiều ngang kính lái
      ctx.save();
      ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      ctx.drawImage(sprite, 0, 0, sw, sh, mx - dw / 2, wy + wh - dh + Math.sin(worldTime * 18) * 0.8, dw, dh);   // chúi người cầm lái
      ctx.restore();
    }
    ctx.restore();
  }
  function drawMessiBus() {
    drawMessiBusAt(player.x + player.width / 2, player.y + player.height, true);
  }
  function drawMessiRam() {
    if (!messiRam) return;
    const { w } = messiBusMetrics();
    drawMessiBusAt(messiRam.x + w / 2, groundY, true);
  }

  // =====================================================================
  // DƯƠNG TÀO — Skill 1: Đấm (chủ động) · Skill 2: Bốc đầu xe nón 3/4 (thụ động theo chu kỳ)
  // =====================================================================
  const DT_PUNCH_REACH = 230;    // tầm đấm phía trước (px, hệ tọa độ logic 660px)
  const DT_PUNCH_LINES = ['Khỏi', 'Khỏi nhoerrr😏', 'Khỏi luôn nhoerrr😏', '😏'];
  const DT_WHEELIE_LINES = ['Có mua được nón 3/4 😏 không', 'Có bia con lạc đà không 😏', 'Xăng giảm 😏', '😏😏😏', 'Có đốt được mỡ 34 phút k😏'];
  const DT_WORD_SPEED = 420;     // tốc độ bay của chữ (px/s)
  const DT_WORD_RANGE = 400;     // tầm bay của chữ (px)
  const DT_WORD_INTERVAL = 0.68; // nhịp bắn chữ (giây)
  const DT_WHEELIE_ANGLE = 27 * Math.PI / 180;
  const duongtaoSkill2Now = () => selectedCharacter === 'duongtao' && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil;
  const dtFmtCd = (v) => String(v).replace('.', ',');
  // Hồi chiêu Skill 1 (Đấm): 8,5s → Lv2 7,8s → Lv3 7,0s; vật phẩm ⌛ giảm 15%.
  function dtPunchCd(key = 'duongtao') {
    const lv = upgrades[key] || 1;
    let v = lv >= 3 ? 7.0 : (lv >= 2 ? 7.8 : 8.5);
    if (state === 'running' && key === 'duongtao' && key === selectedCharacter) v -= (dtPunchCount >= 10 ? 2 : (dtPunchCount >= 5 ? 1 : 0));   // nội tại: 5 lần đấm -1s · 10 lần đấm -2s
    if (state === 'running' && hourglassRun && key === selectedCharacter) v = Math.round(v * 0.85 * 10) / 10;
    return Math.max(2, v);
  }
  // Chọn ngẫu nhiên 1 câu thoại, không lặp lại câu liền trước (chỉ là hiệu ứng thị giác → vfxRandom).
  function dtPickLine(list, last) {
    let i = Math.min(list.length - 1, Math.floor(vfxRandom(0, list.length)));
    if (list.length > 1 && i === last) i = (i + 1 + Math.min(list.length - 2, Math.floor(vfxRandom(0, list.length - 1)))) % list.length;
    return i;
  }
  function duongtaoKnock(o, strong) {
    if (!o || o.knockedByDuongTao || o.type === 'scaffold') return;
    o.knockedByDuongTao = true;
    knockedObstacles.push({ ...o, vx: vfxRandom(strong ? 300 : 180, strong ? 560 : 360), vy: vfxRandom(strong ? -780 : -620, strong ? -480 : -390), spin: vfxRandom(-13, 13), angle: 0, life: 1.5, knocked: true });
    burst(o.x + o.w / 2, o.y + o.h / 2, strong ? 14 : 8, false, strong ? '#ffd34d' : '#ffe9a0');
    if (strong) screenShake = Math.max(screenShake, 0.09);
    if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(strong ? 160 : 420, strong ? 240 : 620), 0.07, strong ? 'sawtooth' : 'triangle', 0.03); }
  }
  // Vật cản gần nhất phía trước trong tầm ngắn (bỏ qua giàn giáo / bệ đang đứng; hố nước không phải vật cản).
  function duongtaoPunchTarget() {
    const left = player.x + player.width * 0.25;
    const right = player.x + player.width + DT_PUNCH_REACH;
    let best = null;
    obstacles.forEach(o => {
      if (!o || o.type === 'scaffold' || o.ignored || o.knockedByDuongTao || o.racingCleared || groundPlatform === o) return;
      if (o.x + o.w <= left || o.x >= right) return;
      if (!best || o.x < best.x) best = o;
    });
    return best;
  }
  function activateDuongTaoPunch() {
    if (state !== 'running' || selectedCharacter !== 'duongtao') return false;
    if (duongtaoSkill2Now()) { phatPopup('Đang bốc đầu!', '#ffd34d'); return false; }   // khóa Skill 1 khi Skill 2 bật
    if (elapsedRun < dtPunchReadyAt) { phatPopup(`Hồi ${Math.ceil(dtPunchReadyAt - elapsedRun)}s`, '#cfd8dc'); return false; }
    const target = duongtaoPunchTarget();
    if (!target) { phatPopup('Chưa có vật cản trong tầm', '#cfd8dc'); return false; }   // không mất hồi chiêu
    dtPunchCount++;
    if (dtPunchCount === 5) showToast('👊 NỘI TẠI I: ĐẤM NHANH (-1s hồi chiêu)');
    else if (dtPunchCount === 10) showToast('👊 NỘI TẠI II: ĐẤM CỰC NHANH (-2s hồi chiêu)');
    dtPunchReadyAt = elapsedRun + dtPunchCd();
    const hx = target.x + target.w / 2, hy = target.y + target.h / 2;
    duongtaoKnock(target, true);
    unlinkCoconutDecor(target);                                   // trúng tán dừa ở Làng Quê thì xóa luôn thân
    obstacles = obstacles.filter(o => o !== target);
    dtLastPunchLine = dtPickLine(DT_PUNCH_LINES, dtLastPunchLine);
    const line = DT_PUNCH_LINES[dtLastPunchLine];
    phatPopup(line.includes('😏') ? line : `😏 ${line}`, '#ffe27a', hx, target.y - 4);
    dtPunchFx.push({ x0: player.x + player.width * 0.95, x1: hx, y: player.y + player.height * 0.42, life: 0.22, max: 0.22 });
    burst(hx, hy, 12, false, '#fff3b0');
    return true;
  }
  function spawnDuongTaoWord() {
    ctx.save(); ctx.font = '900 17px sans-serif';
    const w = ctx.measureText(dtWord).width * 1.1;
    ctx.restore();
    dtWords.push({ x0: player.x + player.width * 0.9, y: player.y + player.height * 0.22, travel: 0, text: dtWord, w });
    if (dtWords.length > 6) dtWords.shift();
  }
  function updateDuongTao(dt, skillActive) {
    dtWords.forEach(k => { k.travel += DT_WORD_SPEED * dt; });
    dtWords = dtWords.filter(k => k.travel < DT_WORD_RANGE);
    dtPunchFx.forEach(f => { f.life -= dt; });
    dtPunchFx = dtPunchFx.filter(f => f.life > 0);
    if (selectedCharacter !== 'duongtao') return;
    if (skillActive) dtWasWheelie = true;
    else if (dtWasWheelie) {   // vừa hết bốc đầu → Đấm sẵn sàng ngay
      dtWasWheelie = false;
      dtGraceUntil = elapsedRun + 0.8;
      dtPunchReadyAt = elapsedRun;
      phatPopup('👊 ĐẤM SẴN SÀNG!', '#ffd34d');
    }
    if (skillActive) {
      dtWordTimer -= dt;
      if (dtWordTimer <= 0) { dtWordTimer = DT_WORD_INTERVAL; spawnDuongTaoWord(); }
    } else { dtWordTimer = 0; dtWords = []; }
  }
  // Vùng trúng của luồng chữ: thân người chơi → mũi xe, cộng thêm các cụm chữ đang bay.
  function duongtaoHits(x, w) {
    const bodyL = player.x + player.width * 0.25, front = player.x + player.width * 0.9;
    if (x < front && x + w > bodyL) return true;
    return dtWords.some(k => { const wx = k.x0 + k.travel; return x < wx + k.w && x + w > wx; });
  }
  function drawDuongTaoWords() {
    if (!dtWords.length) return;
    ctx.save();
    ctx.font = '900 17px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    dtWords.forEach(k => {
      const p = k.travel / DT_WORD_RANGE;
      const sc = 0.7 + 0.5 * Math.min(1, p * 2);
      ctx.save();
      ctx.globalAlpha = clamp(1 - p * p, 0, 1);
      ctx.translate(k.x0 + k.travel, k.y - Math.sin(p * Math.PI) * 14);
      ctx.scale(sc, sc);
      ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.strokeText(k.text, 0, 0);
      ctx.fillStyle = '#ffd83a'; ctx.fillText(k.text, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  }
  function drawDuongTaoFx() {
    if (!dtPunchFx.length) return;
    ctx.save(); ctx.lineCap = 'round';
    dtPunchFx.forEach(f => {
      const p = 1 - f.life / f.max;
      const xe = f.x0 + (f.x1 - f.x0) * Math.min(1, p * 3);
      ctx.globalAlpha = clamp(1 - p, 0, 1);
      ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(f.x0, f.y); ctx.lineTo(xe, f.y); gStroke('#ffd34d', 12);
      ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(f.x0, f.y + i * 5); ctx.lineTo(xe - 14, f.y + i * 5); gStroke('#ffd34d', 12); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xe, f.y, 5 + p * 9, 0, Math.PI * 2); ctx.globalAlpha *= 0.55; gFill('#ffd34d', 12);
    });
    ctx.restore();
  }
  // Dương Tào đội mũ bảo hiểm 3/4 (đen nhám viền vàng, kính chắn gió) ngồi xe máy, bốc đầu cố định ~27° suốt thời gian chiêu.
  function drawDuongTaoWheelie() {
    const h = player.height, dw = player.width, dh = player.height;
    const R = h * 0.175, L = h * 0.98;
    const by = player.y + player.height;                       // mặt đường / chân bám theo nhân vật (nhảy vẫn khớp)
    const px0 = player.x + dw * 0.5 - L * 0.5, py0 = by - R;   // tâm bánh sau (điểm xoay)
    const spin = worldTime * 15;

    const COL_BLACK = '#14161b';
    const COL_DARK  = '#22262e';
    const COL_YELLOW = '#f5b81c';
    const COL_YELLOW_HI = '#ffd859';
    const COL_SILVER = '#cfd6de';

    ctx.save();
    ctx.translate(px0, py0);

    // 1. Vệt gió & khói pô (hiệu ứng thị giác → vfxRandom)
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const yy = -R * (0.4 + i * 0.9);
      ctx.beginPath();
      ctx.moveTo(-R - 14 - vfxRandom(0, 18), yy);
      ctx.lineTo(-R * 0.4, yy);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(210, 210, 210, 0.55)';
    ctx.beginPath();
    ctx.arc(-R - 8 - vfxRandom(0, 8), -R * 0.1 - vfxRandom(0, 4), vfxRandom(2.5, 4.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Xoay góc bốc đầu 27 độ
    ctx.rotate(-DT_WHEELIE_ANGLE);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 2. Bánh xe mâm đúc 5 chấu đen + phanh đĩa trước
    const drawJupiterWheel = (wx, hasDisc) => {
      ctx.save();
      ctx.translate(wx, 0);
      ctx.rotate(spin);

      // Lốp cao su
      ctx.fillStyle = '#111317';
      ctx.strokeStyle = '#2d323c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vành mâm trong
      ctx.strokeStyle = '#3a404c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, R - 3, 0, Math.PI * 2);
      ctx.stroke();

      // Đĩa phanh trước lớn
      if (hasDisc) {
        ctx.fillStyle = '#b8c2cc';
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.54, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2c313a';
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5 chấu mâm thể thao đen
      ctx.strokeStyle = '#1c1f26';
      ctx.lineWidth = 2.6;
      for (let a = 0; a < 5; a++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.moveTo(0, 1.5);
        ctx.lineTo(0, R - 3);
        ctx.stroke();
      }

      // Trục bánh
      ctx.fillStyle = COL_SILVER;
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawJupiterWheel(0, false); // Bánh sau
    drawJupiterWheel(L, true);  // Bánh trước có phanh đĩa

    // 3. Gắp sau + Phuộc sau bình dầu vàng RC + Phuộc trước
    ctx.strokeStyle = COL_DARK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(L * 0.34, -R * 0.32);
    ctx.stroke();

    // Phuộc sau lò xo đen + bình dầu rời màu vàng đặc trưng bản RC
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(L * 0.06, -R * 0.12);
    ctx.lineTo(L * 0.22, -R * 1.05);
    ctx.stroke();
    ctx.fillStyle = COL_YELLOW;
    roundedRect(L * 0.15, -R * 0.96, 4.2, 8.5, 2);
    ctx.fill();

    // Phuộc trước + dè chắn bùn trước màu đen
    ctx.strokeStyle = '#363c46';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(L * 0.72, -R * 1.85);
    ctx.lineTo(L, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(L, 0, R + 3.2, Math.PI * 1.12, Math.PI * 1.65);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = COL_BLACK;
    ctx.stroke();

    // 4. Lốc máy xám bạc + cổ pô + ống xả thể thao ốp bạc
    ctx.fillStyle = '#8b939e';
    roundedRect(L * 0.32, -R * 0.56, L * 0.24, R * 0.48, 4);
    ctx.fill();
    ctx.fillStyle = '#5c636e';
    ctx.beginPath();
    ctx.arc(L * 0.40, -R * 0.32, R * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Ống xả: hạ thấp đoạn cuối để không bị dựng đứng khi bốc đầu 27°
    ctx.strokeStyle = '#2a2e35';
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(L * 0.38, -R * 0.12);
    ctx.lineTo(L * 0.16, -R * 0.14);
    ctx.lineTo(-R * 0.45, -R * 0.34);
    ctx.stroke();

    // Miếng ốp pô bạc đặc trưng của Jupiter FI
    ctx.strokeStyle = COL_SILVER;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(L * 0.14, -R * 0.18);
    ctx.lineTo(-R * 0.36, -R * 0.34);
    ctx.stroke();

    // 5. Dàn áo Jupiter FI RC (đen bóng phối yếm & mỏ cày vàng)
    ctx.fillStyle = COL_YELLOW;
    ctx.beginPath();
    ctx.moveTo(L * 0.34, -R * 0.18);
    ctx.lineTo(L * 0.64, -R * 0.16);
    ctx.lineTo(L * 0.76, -R * 0.72);
    ctx.lineTo(L * 0.56, -R * 0.85);
    ctx.lineTo(L * 0.44, -R * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c48b0c';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Thân chính dàn áo đen vuốt nhọn từ đuôi tới yếm trước + viền sáng mảnh để nổi trên map tối
    ctx.fillStyle = COL_BLACK;
    ctx.beginPath();
    ctx.moveTo(-R * 0.48, -R * 1.38);
    ctx.lineTo(L * 0.24, -R * 1.12);
    ctx.lineTo(L * 0.54, -R * 0.78);
    ctx.lineTo(L * 0.74, -R * 1.72);
    ctx.lineTo(L * 0.84, -R * 0.85);
    ctx.lineTo(L * 0.62, -R * 0.52);
    ctx.lineTo(L * 0.22, -R * 0.78);
    ctx.lineTo(-R * 0.25, -R * 1.12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tem hông & tem đuôi vàng chuẩn bản RC
    ctx.fillStyle = COL_YELLOW;
    ctx.beginPath();
    ctx.moveTo(-R * 0.35, -R * 1.32);
    ctx.lineTo(L * 0.16, -R * 1.08);
    ctx.lineTo(L * 0.08, -R * 0.98);
    ctx.lineTo(-R * 0.22, -R * 1.18);
    ctx.closePath();
    ctx.fill();

    // Tem chữ V vàng trên cánh yếm trước
    ctx.strokeStyle = COL_YELLOW_HI;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(L * 0.60, -R * 1.38);
    ctx.lineTo(L * 0.73, -R * 1.02);
    ctx.lineTo(L * 0.62, -R * 0.76);
    ctx.stroke();

    // 6. Yên xe đen 2 tầng + viền sáng mảnh
    ctx.fillStyle = '#1d2026';
    ctx.beginPath();
    ctx.moveTo(-R * 0.32, -R * 1.38);
    ctx.quadraticCurveTo(L * 0.05, -R * 1.48, L * 0.28, -R * 1.36);
    ctx.quadraticCurveTo(L * 0.42, -R * 1.18, L * 0.52, -R * 1.18);
    ctx.lineTo(L * 0.48, -R * 1.02);
    ctx.lineTo(-R * 0.25, -R * 1.24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Càng gác chân sau nhôm bạc
    ctx.strokeStyle = COL_SILVER;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(L * 0.25, -R * 0.76);
    ctx.lineTo(L * 0.14, -R * 0.44);
    ctx.stroke();

    // 7. Mũ bảo hiểm đỏ treo cổ xe + cụm đầu đèn vàng + gương chiếu hậu
    ctx.fillStyle = '#c92a2a';
    ctx.beginPath();
    ctx.arc(L * 0.60, -R * 1.56, R * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#851818';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = COL_BLACK;
    roundedRect(L * 0.60, -R * 2.16, L * 0.22, R * 0.44, 4);
    ctx.fill();
    ctx.fillStyle = COL_YELLOW;
    ctx.beginPath();
    ctx.moveTo(L * 0.64, -R * 2.15);
    ctx.lineTo(L * 0.80, -R * 2.08);
    ctx.lineTo(L * 0.78, -R * 1.86);
    ctx.lineTo(L * 0.62, -R * 1.92);
    ctx.closePath();
    ctx.fill();

    // Đèn pha phát sáng
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(L * 0.82, -R * 1.92, 3, 4.2, -0.2, 0, Math.PI * 2);
    gFill('#ffd43b', 10);

    // Gương chiếu hậu
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(L * 0.66, -R * 2.14);
    ctx.lineTo(L * 0.56, -R * 2.46);
    ctx.stroke();
    ctx.fillStyle = COL_SILVER;
    roundedRect(L * 0.47, -R * 2.54, 9, 5.5, 2.5);
    ctx.fill();

    // 8. Chân người lái đặt trên gác chân
    const hipX = L * 0.44, hipY = -R * 1.32;
    ctx.strokeStyle = '#15151b';
    ctx.lineWidth = dw * 0.34;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(L * 0.66, -R * 0.96);
    ctx.lineTo(L * 0.48, -R * 0.22);
    ctx.stroke();
    ctx.fillStyle = '#0c0c10';
    ctx.beginPath();
    ctx.ellipse(L * 0.51, -R * 0.16, dw * 0.28, dw * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();

    // 9. Thân trên Dương Tào (cắt từ ảnh nhân vật: đầu → thắt lưng) & mũ bảo hiểm 3/4 đen viền vàng
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(0.18);
    const ox = -dw * 0.45, oy = -dh * 0.58;
    if (sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight * 0.58, ox, oy, dw, dh * 0.58);
    } else {
      ctx.fillStyle = '#6f86a8';
      roundedRect(ox, oy, dw, dh * 0.58, 6);
      ctx.fill();
    }

    const hx = ox + dw * 0.40, hy = oy + dh * 0.085, rx = dw * 0.30, ry = dh * 0.105;
    ctx.beginPath();
    ctx.moveTo(hx + rx * 0.62, hy - ry * 0.25);
    ctx.bezierCurveTo(hx + rx * 0.5, hy - ry * 1.15, hx - rx * 0.9, hy - ry * 1.25, hx - rx * 1.05, hy + ry * 0.2);
    ctx.lineTo(hx - rx * 0.8, hy + ry * 1.05);
    ctx.quadraticCurveTo(hx - rx * 0.2, hy + ry * 1.2, hx + rx * 0.05, hy + ry * 0.75);
    ctx.lineTo(hx + rx * 0.15, hy + ry * 0.1);
    ctx.closePath();
    ctx.fillStyle = '#18181c';
    ctx.fill();
    ctx.strokeStyle = '#f2c200';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Kính chắn gió mũ 3/4
    ctx.beginPath();
    ctx.moveTo(hx + rx * 0.62, hy - ry * 0.35);
    ctx.quadraticCurveTo(hx + rx * 1.55, hy + ry * 0.1, hx + rx * 1.0, hy + ry * 0.95);
    ctx.lineTo(hx + rx * 0.5, hy + ry * 0.55);
    ctx.closePath();
    ctx.fillStyle = 'rgba(120, 205, 255, 0.30)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // =====================================================================
  // V25 — TÂN NIKA (skin S+ giới hạn): tích tụ khói/mây → Hóa Thân (miễn nhiễm, nảy cao su, ép bẹp vật cản)
  //        → 1,5s cuối Cây Chổi Khổng Lồ quét bay vật cản → vụ nổ xung chấn, đáp đất an toàn.
  // =====================================================================
  const tanGraceNow = () => selectedCharacter === 'tan' && elapsedRun < tanGraceUntil;
  const tanNikaActiveNow = () => state === 'running' && selectedCharacter === 'tan' && tanNikaOn('tan') && skillTriggered && elapsedRun < skillActiveUntil;
  function tanAddWave(x, amp, life) { tanWaves.push({ x, age: 0, life, amp, phase: vfxRandom(0, 6.28) }); }
  // Tiến độ hồi chiêu 0..1; sau khi Thức Tỉnh luôn giữ tối thiểu 40% (khói chân không tắt).
  function tanNikaProgress() {
    const start = skillTriggered ? skillActiveUntil : 0;
    const span = Math.max(0.001, nextSkillAt - start);
    let p = clamp((elapsedRun - start) / span, 0, 1);
    if (tanAwakened) p = Math.max(p, 0.4);
    return p;
  }
  function tanSquash(o) {
    const snapshot = { ...o };
    o.squashedByNika = true;
    o.knockedByTan = true; // bị lọc khỏi mảng obstacles ngay khung hình này (và xóa thân dừa nếu có)
    tanSquashed.push({ o: snapshot, life: 0.85, max: 0.85 });
    let gain = 0;
    if (!bossMode) {
      const mult = (runItems.magnet || phatSugarOn()) ? 2 : 1; // ×2 Coin nếu dùng vật phẩm
      gain = (upgrades.tan >= 3 ? TAN_NIKA_COIN_LV3 : TAN_NIKA_COIN) * mult;
      coinBalance += gain;
      runCoins += gain;
      saveEconomy();
    }
    if (gain > 0) tanFx.push({ type: 'text', x: o.x + o.w / 2, y: groundY - 26, text: `+${gain}`, life: 0.9, max: 0.9 });
    burst(o.x + o.w / 2, groundY - 4, 7, true, '#ffffff');
    screenShake = Math.max(screenShake, 0.04);
    if (lightningCooldown <= 0) { lightningCooldown = 0.1; playTone(vfxRandom(120, 190), 0.07, 'square', 0.03); }
  }
  function tanNikaFinish() {
    tanHakiTimer = 0;   // V26.9: hết hóa thân → reset bộ đếm Haki về 0
    tanBigBroom = null;
    tanBroomLaunched = false;
    screenShake = Math.max(screenShake, 0.35);
    tanFlash = 1;
    tanGraceUntil = elapsedRun + 0.8; // đáp đất an toàn
    const x0 = player.x - 60, x1 = player.x + player.width + 320;
    obstacles.forEach(o => {
      if (o.knockedByTan || o.x + o.w < x0 || o.x > x1) return;
      knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -480), spin: vfxRandom(-11, 11), angle: 0, life: 1.7, knocked: true });
      o.knockedByTan = true;
    });
    waterPits.forEach(pit => { if (!pit.filled && pit.x < x1 && pit.x + pit.w > x0) pit.filled = true; });
    tanFx.push({ type: 'ring', x: player.x + player.width / 2, y: groundY - 6, life: 0.7, max: 0.7 });
    burst(player.x + player.width / 2, groundY - 6, 38, false, '#ffffff');
    playTone(90, 0.4, 'sawtooth', 0.07);
    playTone(60, 0.5, 'square', 0.05);
  }
  // ----- V26.9 Tân Nika (Skin S+): 2 nội tại theo mỗi giây, chỉ chạy lúc đang hồi chiêu. Dùng Math.random() — KHÔNG đụng window.gameRand() -----
  function tanHakiKing() {
    const targets = obstacles.filter(o => o && !o.knockedByTan && !o.squashedByNika && o.type !== 'trampoline' && o !== groundPlatform && o.x < width && o.x + o.w > 0);
    if (!targets.length) return false;
    targets.forEach(o => {
      o.knockedByTan = true;
      knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -480), spin: vfxRandom(-11, 11), angle: 0, life: 1.7, knocked: true });
      unlinkCoconutDecor(o);
      tanFx.push({ type: 'bolt', x: player.x + player.width * 0.5, y: player.y + player.height * 0.4, tx: o.x + o.w * 0.5, ty: o.y + o.h * 0.5, life: 0.4, max: 0.4 });
    });
    const cx = player.x + player.width / 2;
    tanFx.push({ type: 'ring', x: cx, y: player.y + player.height * 0.5, life: 0.7, max: 0.7, rmax: width * 0.7, red: true });
    tanFx.push({ type: 'ring', x: cx, y: groundY - 6, life: 0.55, max: 0.55, rmax: width * 0.5, red: true });
    screenShake = Math.max(screenShake, 0.22);
    tanFlash = Math.max(tanFlash, 0.25);
    burst(cx, player.y + player.height * 0.5, 30, false, '#ff2d2d');
    phatPopup('HAKI BÁ VƯƠNG!', '#ff3030');
    playTone(70, 0.35, 'sawtooth', 0.07);
    playTone(140, 0.25, 'square', 0.04);
    return true;
  }
  function updateTanHaki(dt) {
    if (state !== 'running' || selectedCharacter !== 'tan' || !tanNikaOn('tan') || tanNikaActiveNow()) return;
    tanHakiTimer += dt;
    const sting = !!window.PetSystem?.hasSting?.();                  // V28.3: Lon Sting → Haki 7% → 10% · Thức Tỉnh 1% → 2%
    while (tanHakiTimer >= 1) {
      tanHakiTimer -= 1;
      if (Math.random() < (sting ? 0.10 : 0.07)) tanHakiKing();      // 7%/s (V28.3 Lon Sting: 10%): Tỏa Haki Bá Vương
      if (Math.random() < (sting ? 0.02 : 0.01)) {                   // 1%/s (V28.3 Lon Sting: 2%): Thức Tỉnh Tức Thì (V27.1: buff từ 0,5%)
        activateSkill();
        nextSkillAt = skillActiveUntil + skillInterval();
        showToast('☀️ HAKI BÁ VƯƠNG THỨC TỈNH TỨC THÌ!');
        break;
      }
      if (tanNikaActiveNow()) break;
    }
  }
  function updateTanNika(dt, skillActive) {
    tanSquashed.forEach(sq => { sq.life -= dt; sq.o.x -= speed * dt; });
    tanSquashed = tanSquashed.filter(sq => sq.life > 0);
    tanFx.forEach(f => { f.life -= dt; f.x -= speed * dt * 0.3; if (f.type === 'text') f.y -= 38 * dt; });
    tanFx = tanFx.filter(f => f.life > 0);
    // sóng đường cao su: trôi về phía sau theo tốc độ chạy, tắt dần
    tanWaves.forEach(w => { w.age += dt; w.x -= speed * dt; });
    tanWaves = tanWaves.filter(w => w.age < w.life);
    // cú đấm cao su khổng lồ: giáng xuống → ép bẹp → thu về
    tanFists.forEach(f => {
      f.t += dt;
      if (f.target && !f.hit) f.x = f.target.x + f.target.w / 2; else f.x -= speed * dt;
      if (!f.hit && f.t >= 0.28) {
        f.hit = true;
        if (f.target && !f.target.knockedByTan) tanSquash(f.target);
        tanAddWave(f.x, 9, 1.2);
        screenShake = Math.max(screenShake, 0.12);
        playTone(110, 0.2, 'sawtooth', 0.05);
      }
    });
    tanFists = tanFists.filter(f => f.t < 0.85);
    const active = skillActive && selectedCharacter === 'tan' && tanNikaOn('tan');
    if (tanWasNika && !active) { tanNikaFinish(); tanBigJump = false; tanFistTimer = 0; }
    tanWasNika = active;
    if (!active) return;
    // Đa dạng đòn đánh: mỗi 2,6s, có vật cản cách 200–380px phía trước → cánh tay cao su Haki giáng xuống
    tanFistTimer = Math.min(TAN_FIST_INTERVAL, tanFistTimer + dt);
    if (tanFistTimer >= TAN_FIST_INTERVAL) {
      const front = player.x + player.width;
      let tgt = null;
      obstacles.forEach(o => {
        const d = o.x - front;
        if (o.knockedByTan || o.squashedByNika || d < 200 || d > 380) return;
        if (!tgt || o.x < tgt.x) tgt = o;
      });
      if (tgt) {
        tanFists.push({ target: tgt, x: tgt.x + tgt.w / 2, t: 0, hit: false });
        tanFistTimer = 0;
        playTone(200, 0.18, 'sawtooth', 0.04);
      }
    }
    // 1,5 giây cuối: triệu hồi Cây Chổi Khổng Lồ quét ngang
    const left = skillActiveUntil - elapsedRun;
    if (left <= TAN_NIKA_FINALE && !tanBroomLaunched) {
      tanBroomLaunched = true;
      tanBigBroom = { x: player.x - 40, angle: 0 };
      screenShake = Math.max(screenShake, 0.18);
      playTone(240, 0.3, 'sawtooth', 0.05);
      showToast('👊 NẮM ĐẤM KHỔNG LỒ! Đấm bay mọi vật cản!');
    }
    if (tanBigBroom) {
      tanBigBroom.x += (width + 260) * dt / 1.05;
      tanBigBroom.angle += dt * 9;
      if (tanBigBroom.x > width + 220) tanBigBroom = null;
    }
    // Đường cao su: nảy tưng tưng nhẹ mỗi lần chạm đất
    if (player.onGround) {
      const cx = player.x + player.width / 2;
      if (tanBigJump) {
        // Hạ cánh từ cú nhảy cao: sóng cao su lớn + ép bẹp vật cản trong bán kính 110px
        tanBigJump = false;
        tanAddWave(cx, 16, 1.8);
        tanFx.push({ type: 'ring', x: cx, y: groundY - 6, life: 0.55, max: 0.55, rmax: 220 });
        obstacles.forEach(o => {
          if (o.knockedByTan || o.squashedByNika) return;
          if (o.x < cx + 110 && o.x + o.w > cx - 110) tanSquash(o);
        });
        burst(cx, groundY - 2, 16, false, '#ffffff');
        screenShake = Math.max(screenShake, 0.2);
        playTone(100, 0.25, 'square', 0.05);
      } else if (!groundPlatform) {
        tanAddWave(cx, 7, 1.4);   // chạm đường: điểm chấn động nhỏ
      }
      player.velocityY = -340;
      player.onGround = false;
      groundPlatform = null;
      burst(player.x + player.width * 0.45, groundY - 1, 3, true);
    }
    // Tự lấp đầy mọi hố nước / sông (Bãi Biển & Làng Quê)
    waterPits.forEach(pit => {
      if (!pit.filled && pit.x < player.x + player.width + 120 && pit.x + pit.w > player.x - 30) {
        pit.filled = true;
        burst(player.x + player.width * 0.6, groundY - 4, 12, false, '#ffffff');
      }
    });
  }
  // Dải mây trắng uốn lượn (Bezier) quanh một tâm
  function tanCloudRibbon(cx, cy, rx, ry, phase, w, alpha) {
    const pt = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    const s0 = pt(phase, 1), c1 = pt(phase + 0.8, 1.35), c2 = pt(phase + 1.6, 0.7), e = pt(phase + 2.5, 1.1);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]);
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * alpha})`; ctx.lineWidth = w; gStroke('#ffffff', 12);
    ctx.strokeStyle = `rgba(205,218,238,${0.8 * alpha})`; ctx.lineWidth = w * 0.4; ctx.stroke();
    ctx.restore();
  }
  function tanBolt(x1, y1, x2, y2, red) {
    const pts = makeZigzag(x1, y1, x2, y2, 5, red ? 7 : 5);
    ctx.save();
    ctx.beginPath();
    pts.forEach((pt, i) => (i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])));
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (red) {
      ctx.strokeStyle = '#14000a'; ctx.lineWidth = 4.4; ctx.stroke();
      ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 2; gStroke('#ff1a1a', 10);
    } else {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; gStroke('#ffffff', 8);
    }
    ctx.restore();
  }
  // Giai đoạn tích tụ khi đang hồi chiêu: ≥35% khói chân · ≥70% mây quanh vai + tia sét trắng
  function drawTanNikaBuildup(skillActive) {
    if (state !== 'running' || skillActive || selectedCharacter !== 'tan' || !tanNikaOn('tan')) return;
    const p = tanNikaProgress();
    if (p < 0.35) return;
    const fx = player.x + player.width * 0.48, fy = groundY - 3;
    ctx.save();
    const n = p >= 0.7 ? 8 : 5;
    for (let i = 0; i < n; i++) {
      const cyc = ((worldTime * 0.9 + i / n) % 1);
      const x = fx + Math.sin(worldTime * 1.8 + i * 1.7) * player.width * 0.42;
      const y = fy - cyc * 24;
      const r = 6 + cyc * 7 + p * 4;
      ctx.globalAlpha = (1 - cyc) * 0.7;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); gFill('#ffffff', 8);
    }
    ctx.restore();
    if (p >= 0.7) {
      const a = clamp((p - 0.7) / 0.3, 0.45, 1);
      const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.26;
      tanCloudRibbon(cx, cy, player.width * 0.72, player.height * 0.2, worldTime * 1.3, 7, a);
      tanCloudRibbon(cx, cy + 4, player.width * 0.6, player.height * 0.16, worldTime * -1.1 + 2.2, 5, a);
      if (vfxRandom(0, 1) < 0.35) {
        const bx = cx + vfxRandom(-player.width * 0.5, player.width * 0.5), by = cy + vfxRandom(-8, 8);
        tanBolt(bx, by, bx + vfxRandom(-14, 14), by + vfxRandom(10, 24), false);
      }
    }
  }
  // Thân Tân Nika: cao su co giãn, mây trắng cuộn xoáy + sét đỏ-đen lách tách
  function drawTanNikaBody() {
    const img = tanNikaSprite;
    const h = player.height * 1.12;
    const w = h * (img.naturalWidth / img.naturalHeight);
    const cx = player.x + player.width * 0.5;
    const footY = player.y + player.height;
    const cy = player.y + player.height * 0.4;
    // mây phía sau
    for (let i = 0; i < 3; i++) tanCloudRibbon(cx, cy, player.width * (0.85 + i * 0.1), player.height * (0.42 + i * 0.04), worldTime * (3 + i * 0.6) + i * 2.1, 8 - i, 0.85);
    const air = !player.onGround;
    const k = air ? clamp(Math.abs(player.velocityY) / 700, 0, 1) * 0.1 : 0;
    ctx.save();
    ctx.imageSmoothingEnabled = true;   // [PERF] bỏ imageSmoothingQuality = 'high'
    ctx.translate(cx, footY);
    ctx.scale(1 - k * 0.7, 1 + k);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
    // mây phía trước + sét đỏ-đen
    tanCloudRibbon(cx, cy - 6, player.width * 0.75, player.height * 0.3, worldTime * -4.2, 6, 0.9);
    for (let i = 0; i < 3; i++) {
      if (vfxRandom(0, 1) < 0.45) continue;
      const bx = cx + vfxRandom(-w * 0.4, w * 0.4), by = player.y + vfxRandom(0.1, 0.9) * player.height;
      tanBolt(bx, by, bx + vfxRandom(-26, 26), by + vfxRandom(-22, 22), true);
    }
  }
  // Đường Cao Su: sóng trắng/vàng nhạt gợn ngay trên mặt đường, lan ra hai bên và tắt dần
  function drawTanWaves() {
    if (!tanWaves.length) return;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    tanWaves.forEach(w => {
      const t = w.age / w.life, fade = Math.pow(1 - t, 1.6);
      const spread = 30 + w.age * 300;
      const x0 = w.x - spread, x1 = w.x + spread, seg = 12;
      ctx.beginPath();
      ctx.moveTo(x0, groundY - 1);
      for (let i = 0; i < seg; i++) {
        const a = x0 + (x1 - x0) * (i / seg), b = x0 + (x1 - x0) * ((i + 1) / seg), m = (a + b) / 2;
        const env = 1 - Math.abs(((m - w.x) / spread));            // mạnh nhất ở tâm
        const y = Math.sin((m - w.x) * 0.08 - w.age * 14 + w.phase) * w.amp * fade * Math.max(0, env);
        ctx.quadraticCurveTo(m, groundY - 1 - y * 2, b, groundY - 1);
      }
      ctx.strokeStyle = `rgba(255,252,225,${0.85 * fade})`; ctx.lineWidth = 3; gStroke('#fff6b0', 10);
      ctx.strokeStyle = `rgba(255,236,150,${0.6 * fade})`; ctx.lineWidth = 1.4; ctx.stroke();
    });
    ctx.restore();
  }
  // Nắm đấm Haki đen-đỏ (góc 0 = hướng sang phải; đơn vị gốc ~ 60x48 px, nhân với scale)
  function drawHakiFist(x, y, scale, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const rr = (px, py, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(px + r, py);
      ctx.lineTo(px + w - r, py); ctx.quadraticCurveTo(px + w, py, px + w, py + r);
      ctx.lineTo(px + w, py + h - r); ctx.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
      ctx.lineTo(px + r, py + h); ctx.quadraticCurveTo(px, py + h, px, py + h - r);
      ctx.lineTo(px, py + r); ctx.quadraticCurveTo(px, py, px + r, py);
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(0, -24, 0, 24);
    g.addColorStop(0, '#0b0006'); g.addColorStop(0.5, '#3a0510'); g.addColorStop(1, '#0b0006');
    const lw = 2.2 / Math.max(0.6, scale * 0.6);
    // khối cổ tay + mu bàn tay bo góc
    ctx.fillStyle = g; ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = lw;
    rr(-30, -17, 30, 34, 8); gFillStroke('#ff2d2d', 14);      // cổ tay
    rr(-6, -22, 36, 44, 11); gFillStroke('#ff2d2d', 14);      // mu bàn tay
    // 4 đốt ngón tay cuộn tròn ở mặt trước
    for (let i = 0; i < 4; i++) {
      const fy = -17 + i * 11.3;
      ctx.beginPath(); ctx.ellipse(24, fy, 9, 6.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = g; gFillStroke('#ff2d2d', 14);
      ctx.strokeStyle = 'rgba(255,90,90,.55)'; ctx.lineWidth = lw * 0.6;
      ctx.beginPath(); ctx.arc(24, fy, 3.4, -0.9, 1.6); ctx.stroke();   // nếp đốt ngón
       ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = lw;
    }
    // ngón cái gập ngang khóa chặt bên trên
    ctx.fillStyle = g;
    rr(2, -26, 30, 10, 5); gFillStroke('#ff2d2d', 10);
    ctx.strokeStyle = 'rgba(255,90,90,.5)'; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.moveTo(16, -25); ctx.lineTo(16, -17); ctx.stroke();
    // tia Haki đỏ lách tách trên mu bàn tay
    ctx.strokeStyle = '#ff4040'; ctx.lineWidth = lw * 0.8; ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      const ph = worldTime * 14 + k * 2.1;
      const bx = -2 + k * 9, by = -16 + k * 14;
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.lineTo(bx + 6 + Math.sin(ph) * 3, by + 7 * Math.cos(ph * 1.3));
      ctx.lineTo(bx + 2 + Math.cos(ph) * 4, by + 14);
      ctx.lineTo(bx + 11 + Math.sin(ph * 1.7) * 3, by + 20 * (0.6 + 0.4 * Math.sin(ph)));
      gStroke('#ff1a1a', 8);
    }
    ctx.restore();
  }
  // Cánh tay cao su khổng lồ bọc Haki đen-đỏ giáng từ đỉnh màn hình, kết thúc bằng Nắm Đấm Haki
  function drawTanFists() {
    tanFists.forEach(f => {
      const down = clamp(f.t / 0.28, 0, 1), up = clamp((f.t - 0.5) / 0.35, 0, 1);
      const p = f.hit ? 1 - up : down * down;
      const fistY = -40 + (groundY - 8 + 40) * p;
      const aw = 34;
      ctx.save();
      ctx.translate(f.x, 0);
      const g = ctx.createLinearGradient(-aw, 0, aw, 0);
      g.addColorStop(0, '#0b0006'); g.addColorStop(0.5, '#3a0510'); g.addColorStop(1, '#0b0006');
      ctx.fillStyle = g;
      gFillRect('#ff1a1a', 16, -aw / 2, 0, aw, Math.max(0, fistY - 30));
      for (let i = 0; i < 3; i++) {   // vệt Haki đỏ chạy dọc cánh tay
        const x = -aw * 0.3 + i * aw * 0.3;
        ctx.strokeStyle = `rgba(255,45,45,${0.55 - i * 0.12})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(worldTime * 9 + i) * 3, Math.max(0, fistY - 30)); ctx.stroke();
      }
      ctx.restore();
      drawHakiFist(f.x, fistY, 1.35, Math.PI / 2);
    });
  }
  // Bầu trời & ánh trăng Nika: màn đêm tím than phủ lên nền trời + vầng trăng bạc
  function drawTanNikaSky() {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 40, 0.5)';
    ctx.fillRect(0, 0, width, groundY);
    const mx = width * 0.78, my = height * 0.22, mr = Math.min(46, height * 0.15);
    const glow = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3);
    glow.addColorStop(0, 'rgba(235,242,255,0.55)'); glow.addColorStop(1, 'rgba(235,242,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(mx, my, mr * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f7ff'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); gFill('#e8f0ff', 28);
    ctx.fillStyle = 'rgba(190,200,225,0.35)';
    ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.15, mr * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + mr * 0.25, my + mr * 0.3, mr * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawTanSquashed() {
    tanSquashed.forEach(sq => {
      const o = sq.o, t = 1 - sq.life / sq.max, k = clamp(t / 0.14, 0, 1);
      ctx.save();
      ctx.globalAlpha = clamp(sq.life / 0.3, 0, 1);
      ctx.translate(o.x + o.w / 2, groundY);
      ctx.scale(1 + 0.45 * k, 1 - 0.86 * k); // → scale(1.45, 0.14)
      ctx.translate(-o.w / 2, -o.h);
      drawObstacle({ ...o, x: 0, y: 0, knocked: true });
      ctx.restore();
    });
  }
  function drawTanBigBroom() {
    const b = tanBigBroom;
    if (!b) return;
    const y = groundY - player.height * 0.5;
    const sx = player.x + player.width * 0.5;
    ctx.save();
    // đuôi mây trắng phía sau nắm đấm
    for (let i = 0; i < 7; i++) {
      ctx.globalAlpha = 0.85 - i * 0.1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(b.x - 80 - i * 34, y + Math.sin(b.angle + i) * 16, 22 - i * 1.8, 0, Math.PI * 2); gFill('#ffffff', 12);
    }
    ctx.globalAlpha = 1;
    // cánh tay cao su Haki kéo dài từ người Tân tới đầu đòn
    const armLen = Math.max(0, b.x - 60 - sx), armH = 46;
    if (armLen > 0) {
      const ag = ctx.createLinearGradient(0, y - armH / 2, 0, y + armH / 2);
      ag.addColorStop(0, '#0b0006'); ag.addColorStop(0.5, '#3a0510'); ag.addColorStop(1, '#0b0006');
      ctx.fillStyle = ag;
      gFillRect('#ff1a1a', 16, sx, y - armH / 2, armLen, armH);
      ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx, y - armH / 2); ctx.lineTo(sx + armLen, y - armH / 2);
      ctx.moveTo(sx, y + armH / 2); ctx.lineTo(sx + armLen, y + armH / 2); ctx.stroke();
      for (let i = 0; i < 3; i++) {   // vệt Haki đỏ chạy dọc cánh tay
        const yy = y - armH * 0.3 + i * armH * 0.3;
        ctx.strokeStyle = `rgba(255,45,45,${0.55 - i * 0.12})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(sx, yy);
        for (let x = 0; x <= armLen; x += 24) ctx.lineTo(sx + x, yy + Math.sin(worldTime * 9 + i + x * 0.05) * 3);
        ctx.stroke();
      }
    }
    ctx.restore();
    // nắm đấm khổng lồ phóng ngang về phía trước
    drawHakiFist(b.x, y, 2.8, 0);
    // lửa đỏ bọc đầu nắm đấm + mây trắng cuộn
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const fxp = b.x + 60 + vfxRandom(0, 95), fyp = y + vfxRandom(-62, 62);
      ctx.globalAlpha = vfxRandom(0.5, 0.9);
      ctx.fillStyle = i % 3 === 0 ? '#ffd34d' : '#ff3b1f';
      ctx.beginPath(); ctx.ellipse(fxp, fyp, vfxRandom(4, 8), vfxRandom(8, 15), 0, 0, Math.PI * 2); gFill('#ff3b1f', 12);
    }
    tanCloudRibbon(b.x + 110, y, 70, 70, b.angle * 1.4, 9, 0.9);
    ctx.restore();
  }
  function drawTanNikaFront() {
    drawTanBigBroom();
    drawTanFists();
    tanFx.forEach(f => {
      const t = 1 - f.life / f.max;
      ctx.save();
      if (f.type === 'bolt') {
        ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
        tanBolt(f.x, f.y, f.tx, f.ty, true);   // V26.9: tia sét Haki đỏ-đen
      } else if (f.type === 'ring') {
        const r = t * (f.rmax || width * 0.55);
        ctx.globalAlpha = 1 - t;
        const rc = f.red ? '#ff2d2d' : '#ffffff';
        ctx.strokeStyle = rc; ctx.lineWidth = 2 + 6 * (1 - t);
        ctx.beginPath(); ctx.ellipse(f.x, f.y, r, f.red ? r * 0.6 : r * 0.28, 0, 0, Math.PI * 2); gStroke(rc, 14);
      } else {
        ctx.globalAlpha = clamp(f.life / 0.4, 0, 1);
        ctx.font = '900 17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#7a4300';
        ctx.strokeText('🪙 ' + f.text, f.x, f.y);
        ctx.fillStyle = '#ffe34d'; gFillText('#ffffff', 14, '🪙 ' + f.text, f.x, f.y);
      }
      ctx.restore();
    });
  }

  // =====================================================================
  // [RYOMEN] RYOMEN NGUYỆN: Phục Ma Ngự Trù Tử · 5 Ngón Tay · Bát · Trảm Thế Giới
  // (biến trạng thái ryomen* được khai báo sớm cạnh khối Ông Hai; ryomenFingers khai báo cạnh runMaxSpare)
  // Dùng Math.random (qua vfxRandom) — KHÔNG đụng window.gameRand để không lệch seed Solo 1v1.
  // =====================================================================
  function ryomenActiveNow() { return selectedCharacter === 'ryomen' && state === 'running' && skillTriggered && elapsedRun < skillActiveUntil; }
  const ryomenGraceNow = () => selectedCharacter === 'ryomen' && state === 'running' && elapsedRun < ryomenGraceUntil;
  function ryomenRadius() { return 210 + ryomenFingers * 22; } // 210px -> tối đa 320px

  function resetRyomenRun() {
    ryomenFingers = 0;
    ryomenNextMark = 450;
    ryomenFingerItems = [];
    ryomenShards = [];
    ryomenWorldSlash = null;
    ryomenWorldFired = false;
    ryomenWasActive = false;
    ryomenGraceUntil = 0;
    ryomenBanner = null;
  }

  // Lưới Bát nghiền nát vật cản thành 9 mảnh vuông nhỏ (3x3)
  function ryomenShatter(o) {
    if (o.shatteredByRyomen) return;
    o.shatteredByRyomen = true;
    o.ignored = true;
    if (typeof unlinkCoconutDecor === 'function') unlinkCoconutDecor(o);
    const cols = 3, rows = 3;
    const sw = o.w / cols, sh = o.h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ryomenShards.push({
          x: o.x + c * sw + sw / 2,
          y: o.y + r * sh + sh / 2,
          w: sw * 0.8, h: sh * 0.8,
          vx: vfxRandom(-140, 260),
          vy: vfxRandom(-440, -120),
          ang: vfxRandom(0, 6.28),
          spin: vfxRandom(-11, 11),
          color: (r + c) % 2 === 0 ? '#1f070c' : '#c92a3e',
          edge: '#ff3b52',   // V26.3: viền chém đỏ rực
          life: vfxRandom(0.45, 0.75), max: 0.75
        });
        // [PERF] bỏ burst() nhỏ trên từng mảnh vỡ — chỉ giữ burst() ở tâm vật cản bên dưới
      }
    }
    burst(o.x + o.w / 2, o.y + o.h / 2, 8, false, '#ff3b52');
    if (lightningCooldown <= 0) {
      lightningCooldown = 0.14;
      playTone(vfxRandom(620, 920), 0.05, 'sawtooth', 0.022);
    }
  }

  function updateRyomen(dt, skillActive) {
    ryomenShards.forEach(s => { s.x += (s.vx - speed * 0.3) * dt; s.y += s.vy * dt; s.vy += 880 * dt; s.ang += s.spin * dt; s.life -= dt; });
    ryomenShards = ryomenShards.filter(s => s.life > 0 && s.y < height + 60);
    if (ryomenWorldSlash) {
      ryomenWorldSlash.life -= dt;
      if (ryomenWorldSlash.life <= 0) ryomenWorldSlash = null;
    }
    if (ryomenBanner) {
      ryomenBanner.life -= dt;
      if (ryomenBanner.life <= 0) ryomenBanner = null;
    }

    if (selectedCharacter !== 'ryomen' || state !== 'running') return;

    // V26.3: Lãnh Địa vừa tắt → bất tử phút chót 0,45s (đáp xuống từ nóc đền an toàn)
    if (ryomenWasActive && !skillActive) ryomenGraceUntil = elapsedRun + 0.45;

    // Mốc Ngón 5: 25% (V28.6, +luck Lon Sting) tự động hồi lại Lãnh Địa ngay lập tức (có thể nổ liên tiếp) + hồi 1 Giáp
    const luck = window.PetSystem?.stingLuck?.() || 0;
    if (ryomenWasActive && !skillActive && ryomenFingers >= 5 && Math.random() < 0.25 + luck) {
      nextSkillAt = elapsedRun;
      const healed = !tpCopy && spareHits < runMaxSpare;   // V28.6: không vượt trần giáp đầu trận
      if (healed) { spareHits++; updateShield(false); }
      phatPopup(healed ? '⚡ HỒI ẤN TỨC THÌ! +1 GIÁP' : '⚡ HỒI ẤN TỨC THÌ!', '#ff3b5c');
      showToast(`👹 THỨC TỈNH 5 NGÓN: Phục Ma Ngự Trù Tử hồi lại ngay lập tức!${healed ? ' +1 Giáp bảo hộ.' : ''}`);
      playTone(880, 0.18, 'triangle', 0.045);
    }
    ryomenWasActive = skillActive;

    // Sinh Ngón Tay Nguyền Hồn mỗi 450m (tối đa 5 ngón)
    if (!bossMode && !tpCopy && ryomenFingers < 5 && score >= ryomenNextMark) {
      ryomenNextMark += 450;
      ryomenFingerItems.push({ x: width + 30, y: groundY - 42, w: 28, h: 36, phase: vfxRandom(0, 6.28) });
    }

    // Di chuyển & hấp thụ Ngón Tay
    ryomenFingerItems.forEach(f => { f.x -= speed * dt; });
    ryomenFingerItems = ryomenFingerItems.filter(f => {
      if (f.x + f.w < -20) return false;
      const hit = player.x < f.x + f.w + 10 && player.x + player.width > f.x - 10 && player.y < f.y + f.h + 10 && player.y + player.height > f.y - 10;
      if (hit && ryomenFingers < 5) {
        ryomenFingers++;
        burst(f.x + 14, f.y + 18, 16, false, '#b829ff');
        playTone(540 + ryomenFingers * 80, 0.14, 'triangle', 0.04);

        if (ryomenFingers === 1) {
          // -1s hồi chiêu vĩnh viễn trong ván (skillInterval đã trừ 1s cho các chu kỳ sau) + trừ ngay vào lần hồi hiện tại
          nextSkillAt = Math.max(elapsedRun + 0.5, nextSkillAt - 1);
          phatPopup('NGÓN 1/5 · -1s HỒI CHIÊU', '#d66bff');
          showToast('👹 NGÓN 1/5: Giảm vĩnh viễn 1 giây hồi chiêu Phục Ma Ngự Trù Tử!');
        } else if (ryomenFingers === 2 || ryomenFingers === 3) {
          // +1s duy trì (skillDuration đã cộng cho các lần bật sau); đang bật chiêu thì kéo dài ngay và dời mốc hồi chiêu theo
          if (skillActive) { skillActiveUntil += 1; nextSkillAt += 1; }
          phatPopup(`NGÓN ${ryomenFingers}/5 · +1s DUY TRÌ`, '#ff758f');
          showToast(`👹 NGÓN ${ryomenFingers}/5: Tăng thêm +1 giây duy trì Lãnh Địa!`);
        } else if (ryomenFingers === 4) {
          // V26.3: tăng +1 giáp tối đa VÀ hồi +1 giáp (có thể vượt giáp tối đa đầu trận vì trần đã tăng)
          runMaxSpare += 1;
          spareHits += 1;
          updateShield(false);
          phatPopup('NGÓN 4/5 · +1 GIÁP!', '#7dffb0');
          showToast('👹 NGÓN 4/5: Tăng +1 Giáp tối đa và hồi phục +1 Giáp bảo hộ!');
        } else if (ryomenFingers === 5) {
          achv.ryomenKings += 1; saveAchv();   // thành tựu "Thức Tỉnh Năm Ngón"
          phatPopup('NGÓN 5/5 · VUA NGUYỀN HỒN!', '#ff3b5c');
          showToast('👹 ĐỦ 5/5 NGÓN TAY: Mở khóa 25% tự động hồi Lãnh Địa ngay khi kết thúc và hồi +1 Giáp!');
        }
        return false;
      }
      return true;
    });

    if (!skillActive) { ryomenWorldFired = false; return; }

    // V26.3: đứng ổn định trên nóc ngôi đền Phục Ma Ngự Trù Tử (khóa nhảy)
    {
      const templeTarget = groundY - player.height - 52 + Math.sin(worldTime * 3) * 2.5;
      player.y += (templeTarget - player.y) * Math.min(1, dt * 10);
      player.velocityY = 0;
      player.onGround = false;
      groundPlatform = null;
    }

    // Đóng băng hố nước / sông thành mặt kính đỏ trong Lãnh Địa
    const frontLimit = player.x + player.width / 2 + ryomenRadius();
    waterPits.forEach(pit => {
      if (!pit.filled && pit.x < frontLimit && pit.x + pit.w > player.x - 30) pit.filled = true;
    });

    // Làm chậm 70% & giăng lưới Bát nghiền nát vật cản
    obstacles.forEach(o => {
      if (o.shatteredByRyomen || o.type === 'trampoline' || groundPlatform === o) return;
      if (o.x < frontLimit && o.x + o.w > player.x - 20) {
        o.ryomenWebTime = (o.ryomenWebTime || 0) + dt;
        o.x += speed * 0.7 * dt;
        if (o.ryomenWebTime >= 0.3) ryomenShatter(o);
      }
    });

    // 1.0s cuối: TRẢM THẾ GIỚI — xé toạc không gian
    if (skillActiveUntil - elapsedRun <= 1.0 && !ryomenWorldFired) {
      ryomenWorldFired = true;
      ryomenWorldSlash = { life: 0.75, max: 0.75 };
      screenShake = Math.max(screenShake, 0.25);
      tanFlash = Math.max(tanFlash, 0.4);
      obstacles.forEach(o => { if (o.type !== 'trampoline' && groundPlatform !== o) ryomenShatter(o); });
      playTone(95, 0.45, 'sawtooth', 0.07);
      showToast('⚔️ TRẢM THẾ GIỚI! Xé toạc không gian!');
    }
    obstacles = obstacles.filter(o => !o.shatteredByRyomen);
  }

  // 1. Vẽ nền Lãnh Địa + Bóng mờ Ngôi Đền Phục Ma Ngự Trù Tử
  function drawRyomenDomain() {
    if (!ryomenActiveNow()) return;
    const cx = player.x + player.width * 0.5;
    const cy = player.y + player.height * 0.5;
    const rad = ryomenRadius();

    ctx.save();

    ctx.fillStyle = 'rgba(45, 4, 12, 0.35)';
    ctx.fillRect(0, 0, width, groundY);

    // V26.3: Ngôi Đền Phục Ma Ngự Trù Tử — bệ đứng ngay dưới chân Nguyện
    {
      const baseY = groundY;
      const topY = player.y + player.height + 4;               // đỉnh mái chạm sát chân Nguyện
      const th = Math.max(44, baseY - topY);                    // chiều cao đền
      const tw = Math.max(150, th * 3.1);                       // chiều rộng tầng mái dưới
      const RED = '#ff2442';
      ctx.save();
      // khói đen cuộn dưới chân đền, kéo lê về phía sau khi lướt tới
      for (let i = 0; i < 9; i++) {
        const ph = (worldTime * 0.9 + i / 9) % 1;
        const sx = cx - tw * 0.2 - ph * tw * 0.75 + Math.sin(worldTime * 2 + i) * 4;
        const sy = baseY - 4 - ph * th * 0.35 - Math.abs(Math.sin(i * 2.3)) * 6;
        const sr = 9 + ph * 15;
        ctx.globalAlpha = (1 - ph) * 0.55;
        ctx.fillStyle = i % 3 === 0 ? '#3a0713' : '#0a0206';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // mái cong kiểu Nhật: đen tuyền, viền đỏ phát sáng
      const roof = (rcx, ry, rw, rh) => {
        ctx.beginPath();
        ctx.moveTo(rcx - rw / 2 - 7, ry + rh * 0.08);
        ctx.quadraticCurveTo(rcx - rw * 0.30, ry + rh * 0.78, rcx - rw * 0.12, ry);
        ctx.lineTo(rcx + rw * 0.12, ry);
        ctx.quadraticCurveTo(rcx + rw * 0.30, ry + rh * 0.78, rcx + rw / 2 + 7, ry + rh * 0.08);
        ctx.lineTo(rcx + rw / 2 - 4, ry + rh);
        ctx.lineTo(rcx - rw / 2 + 4, ry + rh);
        ctx.closePath();
        ctx.fillStyle = '#050106';
        ctx.fill();
        ctx.strokeStyle = RED;
        ctx.lineWidth = 2;
        gStroke(RED, 10);
      };

      // bệ đền + cột trụ
      ctx.fillStyle = '#0c0307';
      ctx.strokeStyle = 'rgba(255, 36, 66, 0.85)';
      ctx.lineWidth = 1.5;
      const bodyTop = topY + th * 0.52, bodyH = baseY - bodyTop;
      const bodyW = tw * 0.62;
      ctx.fillRect(cx - bodyW / 2, bodyTop, bodyW, bodyH);
      ctx.strokeRect(cx - bodyW / 2, bodyTop, bodyW, bodyH);
      ctx.fillStyle = '#05000a';
      ctx.fillRect(cx - bodyW / 2 - 8, baseY - 6, bodyW + 16, 6);   // bậc bệ
      ctx.strokeRect(cx - bodyW / 2 - 8, baseY - 6, bodyW + 16, 6);
      [-0.5, -0.17, 0.17, 0.5].forEach(k => {
        const px = cx + k * bodyW;
        ctx.fillStyle = '#1a050b';
        ctx.fillRect(px - 3.5, bodyTop, 7, bodyH - 5);
        ctx.fillStyle = RED;
        ctx.fillRect(px - 3.5, bodyTop, 7, 2);
        ctx.fillRect(px - 3.5, baseY - 9, 7, 2);
      });

      // đầu lâu sừng trang trí mặt tiền
      const kx = cx, ky = bodyTop + bodyH * 0.45, ks = Math.min(11, bodyH * 0.3);
      ctx.fillStyle = '#e9dfe0';
      ctx.beginPath(); ctx.arc(kx, ky, ks, 0, Math.PI * 2); gFill(RED, 8);
      gFillRect(RED, 8, kx - ks * 0.55, ky + ks * 0.5, ks * 1.1, ks * 0.7);
      ctx.fillStyle = RED;
      ctx.beginPath(); ctx.arc(kx - ks * 0.38, ky - 1, ks * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(kx + ks * 0.38, ky - 1, ks * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e9dfe0'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();   // hai sừng cong
      ctx.moveTo(kx - ks * 0.7, ky - ks * 0.6); ctx.quadraticCurveTo(kx - ks * 1.8, ky - ks * 1.0, kx - ks * 1.5, ky - ks * 2.0);
      ctx.moveTo(kx + ks * 0.7, ky - ks * 0.6); ctx.quadraticCurveTo(kx + ks * 1.8, ky - ks * 1.0, kx + ks * 1.5, ky - ks * 2.0);
      ctx.stroke();

      // hai tầng mái
      roof(cx, topY + th * 0.34, tw, th * 0.22);       // tầng dưới (rộng)
      roof(cx, topY, tw * 0.66, th * 0.2);             // tầng trên (sát chân Nguyện)

      // lư hương / lửa đỏ rực hai bên chân đền
      [-1, 1].forEach(side => {
        const lx = cx + side * (tw * 0.5 + 6);
        const ly = baseY - 3;
        ctx.fillStyle = '#12040a';
        ctx.strokeStyle = RED; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(lx - 8, ly - 12); ctx.lineTo(lx + 8, ly - 12); ctx.lineTo(lx + 5, ly); ctx.lineTo(lx - 5, ly);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        const fl = 11 + 5 * Math.sin(worldTime * 11 + side * 2);
        ctx.fillStyle = '#ff2442';
        ctx.beginPath();
        ctx.moveTo(lx - 6, ly - 12);
        ctx.quadraticCurveTo(lx - 7, ly - 12 - fl * 0.6, lx, ly - 12 - fl);
        ctx.quadraticCurveTo(lx + 7, ly - 12 - fl * 0.6, lx + 6, ly - 12);
        ctx.closePath(); gFill(RED, 14);
        ctx.fillStyle = '#ffb3be';
        ctx.beginPath();
        ctx.moveTo(lx - 3, ly - 12);
        ctx.quadraticCurveTo(lx - 3, ly - 12 - fl * 0.4, lx, ly - 12 - fl * 0.65);
        ctx.quadraticCurveTo(lx + 3, ly - 12 - fl * 0.4, lx + 3, ly - 12);
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    }

    // Vòng tròn phạm vi Phục Ma Ngự Trù Tử
    const g = ctx.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad);
    g.addColorStop(0, 'rgba(220, 20, 45, 0.04)');
    g.addColorStop(1, 'rgba(220, 20, 45, 0.24)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    // Viền vòng tròn xoay chậm
    ctx.strokeStyle = 'rgba(255, 55, 75, 0.8)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -worldTime * 35;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(60, 5, 15, 0.42)';
    ctx.fillRect(Math.max(0, cx - rad), groundY, rad * 2, height - groundY);
    ctx.restore();
  }

  // 2. Vẽ Ngón Tay Nguyền Hồn, lưới Bát, mảnh vụn & vết Trảm Thế Giới
  function drawRyomenFx() {
    ryomenFingerItems.forEach(f => {
      const bob = Math.sin(worldTime * 4.5 + f.phase) * 4;
      ctx.save();
      ctx.translate(f.x + 14, f.y + 18 + bob);
      ctx.fillStyle = '#592747';
      roundedRect(-5, -13, 10, 26, 4);
      gFill('#a824e0', 10);
      ctx.fillStyle = '#14040d';
      ctx.beginPath();
      ctx.moveTo(-4, -13); ctx.lineTo(0, -20); ctx.lineTo(4, -13);
      ctx.closePath();
      gFill('#a824e0', 10);
      ctx.strokeStyle = '#ff475e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -2); ctx.lineTo(4, -2);
      ctx.moveTo(-4, 5); ctx.lineTo(4, 5);
      gStroke('#a824e0', 10);
      ctx.restore();
    });

    obstacles.forEach(o => {
      if (!o.ryomenWebTime) return;
      // V26.3: lưới Bát 3×3 — 4 đường chém (2 dọc + 2 ngang) chia vật cản thành 9 ô nhấp nháy theo tiến độ cắt
      const prog = clamp(o.ryomenWebTime / 0.3, 0, 1);
      const cw = o.w / 3, ch = o.h / 3;
      const flick = 0.55 + 0.45 * Math.sin(worldTime * 42 + o.x * 0.05);
      ctx.save();
      // 4 đường chém, mỗi đường lộ dần theo tiến độ (lần lượt từng nhát)
      const cuts = [
        { x1: o.x + cw,     y1: o.y - 4,     x2: o.x + cw,     y2: o.y + o.h + 4 },
        { x1: o.x + cw * 2, y1: o.y - 4,     x2: o.x + cw * 2, y2: o.y + o.h + 4 },
        { x1: o.x - 4,      y1: o.y + ch,    x2: o.x + o.w + 4, y2: o.y + ch },
        { x1: o.x - 4,      y1: o.y + ch * 2, x2: o.x + o.w + 4, y2: o.y + ch * 2 }
      ];
      cuts.forEach((k, i) => {
        const t = clamp(prog * 4 - i * 0.85, 0, 1);
        if (t <= 0) return;
        const ex = k.x1 + (k.x2 - k.x1) * t, ey = k.y1 + (k.y2 - k.y1) * t;
        ctx.globalAlpha = flick;
        ctx.strokeStyle = '#ff2a42';            // quầng đỏ
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(k.x1, k.y1); ctx.lineTo(ex, ey); gStroke('#ff2a42', 10);
        ctx.strokeStyle = '#ffeef0';            // lõi sáng trắng
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(k.x1, k.y1); ctx.lineTo(ex, ey); ctx.stroke();
      });
      // tia lửa đỏ tóe tại 4 giao điểm
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#ff5a6e';
      [[1, 1], [2, 1], [1, 2], [2, 2]].forEach(([gx, gy], n) => {
        if (prog < 0.25 + n * 0.1) return;
        const px = o.x + cw * gx, py = o.y + ch * gy;
        for (let k = 0; k < 4; k++) {
          const ang = worldTime * 9 + n * 1.3 + k * (Math.PI / 2) + Math.sin(worldTime * 25 + k) * 0.4;
          const l0 = 2 + 2 * prog, l1 = 6 + 9 * prog * (0.6 + 0.4 * Math.sin(worldTime * 35 + k + n));
          ctx.beginPath();
          ctx.moveTo(px + Math.cos(ang) * l0, py + Math.sin(ang) * l0);
          ctx.lineTo(px + Math.cos(ang) * l1, py + Math.sin(ang) * l1);
          ctx.stroke();
        }
      });
      ctx.restore();
    });

    ryomenShards.forEach(s => {
      ctx.save();
      ctx.globalAlpha = clamp(s.life / 0.3, 0, 1);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
      ctx.restore();
    });

    if (ryomenWorldSlash) {
      const p = ryomenWorldSlash.life / ryomenWorldSlash.max;
      ctx.save();
      ctx.globalAlpha = clamp(p * 1.3, 0, 1);
      ctx.strokeStyle = '#120005';
      ctx.lineWidth = 14 * p;
      ctx.beginPath();
      ctx.moveTo(width * 0.2, groundY);
      ctx.lineTo(width * 0.82, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * p;
      ctx.beginPath();
      ctx.moveTo(width * 0.2, groundY);
      ctx.lineTo(width * 0.82, 0);
      gStroke('#ff2a42', 14);
      ctx.restore();
    }

    // V26.3: BÀNH TRƯỚNG LÃNH ĐỊA — sóng xung kích đỏ đen + dòng chữ thư pháp
    if (ryomenBanner) {
      const t = clamp(1 - ryomenBanner.life / ryomenBanner.max, 0, 1);   // 0 → 1
      const bx = player.x + player.width * 0.5, by = player.y + player.height * 0.5;
      const maxR = ryomenRadius();
      const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
      ctx.save();
      // sóng xung kích đỏ đen lan từ tâm Nguyện ra tới bán kính Lãnh Địa
      [0, 0.16].forEach((delay, i) => {
        const k = clamp((t - delay) / 0.55, 0, 1);
        if (k <= 0 || k >= 1) return;
        const e = 1 - Math.pow(1 - k, 3);
        const r = maxR * e;
        ctx.globalAlpha = (1 - k) * 0.9;
        ctx.lineWidth = (i === 0 ? 11 : 6) * (1 - k * 0.6);
        ctx.strokeStyle = i === 0 ? '#14020a' : '#ff2442';
        ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); gStroke('#ff2442', i === 0 ? 0 : 16);
        if (i === 0) {
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = '#ff5a70';
          ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); gStroke('#ff2442', 12);
        }
      });

      // dòng chữ thư pháp lớn
      const pt = Math.min(1, t / 0.28);
      const scale = 1 + 0.35 * (1 - pt) * (1 - pt) + 0.05 * Math.sin(pt * Math.PI);   // 1.35× → 1.0× nảy nhẹ
      const alpha = clamp(Math.min(t / 0.08, (1 - t) / 0.25), 0, 1);
      const ty = height * 0.24;
      const text = 'BÀNH TRƯỚNG LÃNH ĐỊA';
      let fs = clamp(width * 0.075, 28, 64);
      ctx.font = `900 italic ${fs}px "Noto Serif", "Yu Mincho", "Times New Roman", serif`;
      const tw = ctx.measureText(text).width;
      if (tw > width * 0.86) { fs *= (width * 0.86) / tw; ctx.font = `900 italic ${fs}px "Noto Serif", "Yu Mincho", "Times New Roman", serif`; }
      const halfW = ctx.measureText(text).width / 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = alpha;
      ctx.translate(width / 2, ty);

      // tia mực / sét đỏ bắn ngang phía sau chữ
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let n = 0; n < 9; n++) {
        const dir = n % 2 === 0 ? 1 : -1;
        const yy = (hash(n + 1) - 0.5) * fs * 1.5;
        const len = (halfW * 0.55 + hash(n + 20) * halfW * 0.75) * Math.min(1, t / 0.35 + 0.15);
        const x0 = dir * halfW * (0.25 + hash(n + 40) * 0.35);
        ctx.strokeStyle = n % 3 === 0 ? '#14020a' : '#ff2442';
        ctx.lineWidth = n % 3 === 0 ? 5 : 2.2;
        ctx.beginPath();
        ctx.moveTo(x0, yy);
        const segs = 6;
        for (let sIdx = 1; sIdx <= segs; sIdx++) {
          const jx = x0 + dir * len * (sIdx / segs);
          const jy = yy + (hash(n * 13 + sIdx + Math.floor(worldTime * 20)) - 0.5) * fs * 0.45;
          ctx.lineTo(jx, jy);
        }
        gStroke('#ff2442', n % 3 === 0 ? 0 : 10);
      }

      ctx.scale(scale, scale);
      ctx.strokeStyle = '#05000a';          // viền đen dày
      ctx.lineWidth = fs * 0.2;
      ctx.strokeText(text, 0, 0);
      ctx.strokeStyle = '#ff2442';          // viền phát sáng đỏ huyết nguyệt
      ctx.lineWidth = fs * 0.09;
      gStrokeText('#ff2442', 20, text, 0, 0);
      const tg = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);   // chữ trắng, lõi hồng nhạt
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.55, '#ffffff');
      tg.addColorStop(1, '#ffc6d0');
      ctx.fillStyle = tg;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
  }

  function activateSkill() {
    skillTriggered = true;
    toduyFinaleSlash = false;   // V27.2: mỗi lần kích hoạt chiêu được tung 1 nhát trảm cuối
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount); // V24.1: nhiệm vụ sự kiện 20/11
    const duration = skillDuration();
    skillActiveUntil = elapsedRun + duration;
    lightningCooldown = 0;
    if (selectedCharacter === 'duy') {
      showToast(`HÀNH QUÂN kích hoạt: Duy xuyên chướng ngại vật trong ${duration} giây!`);
      burst(player.x + player.width / 2, player.y + player.height / 2, 24);
      playTone(300, 0.18, 'sawtooth', 0.035);
    } else if (selectedCharacter === 'trong') {
      showToast(`SÉT kích hoạt: sấm sét phá chướng ngại vật trong ${duration} giây!`);
      lightningFlash = 0.4;
      playTone(180, 0.24, 'sawtooth', 0.05);
    } else if (selectedCharacter === 'duyquandoi') {
      squadY = [player.y, player.y];
      squadConverted = false;
      showToast(`CHI VIỆN kích hoạt: tiểu đội Duy hộ tống, miễn nhiễm va chạm trong ${duration} giây!`);
      burst(player.x + player.width / 2, player.y + player.height / 2, 26);
      playTone(260, 0.2, 'sawtooth', 0.035);
    } else if (selectedCharacter === 'tien') {
      showToast(`ANH EM “SÉT” kích hoạt: Duy & Trọng “Sét” chạy cùng, miễn nhiễm va chạm và phóng sét trong ${duration} giây!`);
      lightningFlash = 0.4;
      burst(player.x + player.width / 2, player.y + player.height / 2, 28);
      playTone(200, 0.24, 'sawtooth', 0.05);
    } else if (selectedCharacter === 'trieu') {
      showToast(`VUA LÝ THUYẾT kích hoạt! Luồng chữ hất văng chướng ngại trong ${duration} giây!`);
      burst(player.x + player.width / 2, player.y + player.height * 0.35, 30);
      playTone(740, 0.2, 'triangle', 0.045);
      trieuCycleBuff = false;   // kết thúc buff chu kỳ sau khi chiêu được kích hoạt
    
    } else if (selectedCharacter === 'tan' && tanNikaOn('tan')) {
      // V25 — HÓA THÂN NIKA
      tanBroomLaunched = false; tanBigBroom = null; tanFists = []; tanFistTimer = 0; tanBigJump = false;
      tanFlash = 1;
      screenShake = Math.max(screenShake, 0.12);
      // V26.7: mỗi lần bật Hóa Thân Nika đều hồi +1 giáp (vẫn giữ giới hạn trần đầu trận)
      let tanShieldHealed = false;
      if (spareHits < runMaxSpare) {
        spareHits++; updateShield(false); tanShieldHealed = true;
        phatPopup('+1 GIÁP!', '#7dffb0');
      }
      if (!tanAwakened) {
        tanAwakened = true; // Nội tại ẩn: từ chu kỳ sau hồi chiêu giảm vĩnh viễn 5 giây (skillInterval tự trừ)
        showToast(tanShieldHealed
          ? '☀️ THỨC TỈNH NIKA: Hồi chiêu giảm vĩnh viễn 5 giây & hồi phục +1 Giáp bảo hộ!'
          : '☀️ THỨC TỈNH NIKA: Hồi chiêu giảm vĩnh viễn 5 giây!');
      } else {
        showToast(`HÓA THÂN NIKA: miễn nhiễm va chạm, ép bẹp mọi vật cản trong ${duration} giây!${tanShieldHealed ? ' +1 Giáp bảo hộ!' : ''}`);
      }
      tanNikaSeekChorus();
      burst(player.x + player.width / 2, player.y + player.height * 0.45, 34, false, '#ffffff');
      playTone(180, 0.3, 'sawtooth', 0.06);
      playTone(520, 0.22, 'triangle', 0.04);
    } else if (selectedCharacter === 'tan') {
      broomTimer = 0;
            megaBroomThrown = false;
      tanBaseActivate(duration);   // [TÂN GEAR] quay 70/10/10/10 (Math.random) · Triều Prime copy luôn Ném Chổi
      if (tanBaseForm === 'broom') {
        showToast(`NÉM CHỔI kích hoạt: Tân miễn nhiễm va chạm và liên tục ném chổi hất văng chướng ngại trong ${duration} giây!`);
        burst(player.x + player.width / 2, player.y + player.height * 0.5, 24, false, '#ffcf4d');
        playTone(520, 0.18, 'triangle', 0.04);
      }
    } else if (selectedCharacter === 'onghai') {
      onghaiRolled = false; onghaiRepeat = false; onghaiGold = false; onghaiRingTimer = 0; onghaiPuffTimer = 0;
      showToast(`LÀO THỦ TU TIÊN: Ông Hai cưỡi điếu cày bay ${duration} giây, miễn nhiễm va chạm và nhả vòng khói hất văng vật cản!`);
      burst(player.x + player.width / 2, player.y + player.height * 0.9, 24, false, '#e8c46a');
      playTone(330, 0.22, 'triangle', 0.04);
    } else if (selectedCharacter === 'ryomen') {   // [RYOMEN] Phục Ma Ngự Trù Tử
      ryomenWorldFired = false;
      ryomenBanner = { life: 1.15, max: 1.15 };   // V26.3: banner BÀNH TRƯỚNG LÃNH ĐỊA
      screenShake = Math.max(screenShake, 0.22);
      tanFlash = Math.max(tanFlash, 0.12);
      showToast(`👹 PHỤC MA NGỰ TRÙ TỬ: Lãnh Địa triển khai, miễn nhiễm va chạm trong ${duration} giây!`);
      burst(player.x + player.width / 2, player.y + player.height * 0.5, 22, false, '#ff3b52');
      playTone(140, 0.3, 'sawtooth', 0.05);
      playTone(420, 0.2, 'triangle', 0.035);
    } else if (selectedCharacter === 'viet') {   // [VIỆT] NGƯNG ĐỌNG THỜI GIAN
      vietWasActive = true;
      tanFlash = Math.max(tanFlash, 0.2);
      screenShake = Math.max(screenShake, 0.08);
      showToast(`⏳ NGƯNG ĐỌNG THỜI GIAN: Việt miễn nhiễm va chạm ${duration} giây, sau đó Làm Chậm Thời Gian!`);
      burst(player.x + player.width / 2, player.y + player.height * 0.45, 26, false, '#00f5a0');
      burst(player.x + player.width / 2, player.y + player.height * 0.45, 14, false, '#ffd34d');
      playTone(392, 0.28, 'sine', 0.05);
      playTone(784, 0.2, 'triangle', 0.035);
    } else if (selectedCharacter === 'supertien') {   // [SUPER TIẾN] SIÊU NHÂN LASER
      stStartPassive(duration);
    } else if (selectedCharacter === 'duongtao') {
      dtWords = []; dtWordTimer = 0;
      dtLastWord = dtPickLine(DT_WHEELIE_LINES, dtLastWord);
      dtWord = DT_WHEELIE_LINES[dtLastWord];
      const healed = !tpCopy && Math.random() < 0.36 && spareHits < runMaxSpare;   // V28.6: 36% hồi 1 Giáp
      if (healed) { spareHits++; updateShield(false); phatPopup('+1 GIÁP!', '#7dffb0'); }
      showToast(`😏 BỐC ĐẦU NÓN 3/4! Dương Tào miễn nhiễm va chạm, chạy 1,5× và hất văng vật cản trong ${duration} giây!${healed ? ' +1 Giáp bảo hộ.' : ''}`);
      burst(player.x + player.width / 2, player.y + player.height * 0.8, 26, false, '#ffd34d');
      playTone(110, 0.3, 'sawtooth', 0.07);
      playTone(220, 0.22, 'triangle', 0.04);
    } else if (selectedCharacter === 'toduy' && toduyBuddhaOn()) {
      // V26 — CÂN ĐẨU VÂN · CHÂN LONG HỘ THỂ: chốt thời lượng (đã gồm Chân Kinh / Đại Giác Ngộ) rồi xóa thưởng đã dùng
      tdDurLocked = duration; tdNextBonus = 0; tdNextMult = 1;
      tdLayer = 0;
      showToast(`CÂN ĐẨU VÂN · CHÂN LONG HỘ THỂ: Tô Duy cưỡi mây vàng, miễn nhiễm va chạm ${duration} giây! Bấm Nhảy để đổi tầng mây.`);
      burst(player.x + player.width / 2, player.y + player.height * 0.8, 28, false, '#ffd84a');
      tanFlash = Math.max(tanFlash, 0.3);
      screenShake = Math.max(screenShake, 0.1);
      tdFx.push({ type: 'ring', x: player.x + player.width / 2, y: player.y + player.height, life: 0.6, max: 0.6, rmax: 120 });
      playTone(330, 0.3, 'triangle', 0.05);
      playTone(660, 0.25, 'sine', 0.035);
    } else if (selectedCharacter === 'toduy') {
      showToast(`NINJA kích hoạt: katana chém đứt chướng ngại vật phía trước trong ${duration} giây!`);
      burst(player.x + player.width / 2, player.y + player.height / 2, 18);
      playTone(880, 0.12, 'sawtooth', 0.03);
    } else {
      muRatCloneX = player.x + player.width * 0.55;
      showToast(`LƯỚT LƯỚT: Mu Rát hóa hồn ma, bản sao lướt xuyên chướng ngại vật trong ${duration} giây!`);
      burst(player.x + player.width / 2, player.y + player.height / 2, 28);
      playTone(620, 0.2, 'triangle', 0.04);
    }
  }

  // Kiểm tra bệ đỡ dưới chân (xe buýt / giàn giáo). Ngay khi chân vượt mép bệ,
  // trạng thái tiếp đất bị huỷ để trọng lực áp dụng và nhân vật rơi xuống.
  function validateSupport() {
    if (groundPlatform) {
      const platformStillExists = (obstacles.includes(groundPlatform) && !groundPlatform.ignored) || platforms.includes(groundPlatform);
      const footLeft = player.x + player.width * 0.28;
      const footRight = player.x + player.width * 0.72;
      const overlaps = platformStillExists &&
        footRight > groundPlatform.x + 1 &&
        footLeft < groundPlatform.x + groundPlatform.w - 1;
      const feetAligned = Math.abs((player.y + player.height) - groundPlatform.y) <= 6;
      if (overlaps && feetAligned && player.velocityY >= 0) {
        player.y = groundPlatform.y - player.height;
        player.velocityY = 0;
        player.onGround = true;
      } else {
        // Chân đã vượt mép bệ (hoặc bệ biến mất / chân không còn sát mặt bệ): huỷ tiếp đất ngay
        // để trọng lực áp dụng trong cùng khung hình, không để nhân vật lơ lửng.
        groundPlatform = null;
        player.onGround = false;
      }
    }
    // Lưới an toàn: "đứng trên đất" nhưng chân cao hơn mặt đường mà không có bệ đỡ -> rơi.
    if (player.onGround && !groundPlatform && player.y + player.height < groundY - 1) {
      player.onGround = false;
    }
  }

  function update(dt) {
    worldTime += dt;
    tkUpdate(dt);
    const previousQuangBoost = quangSpeedApplied;
    if (quangSpeedApplied) { speed /= quangSpeedMult; quangSpeedApplied = false; }
    const previousBbBoost = bbSpeedApplied;
    if (bbSpeedApplied) { speed /= BB_SPEED; bbSpeedApplied = false; }   // [BÙI BẰNG]
    if (tjSpeedMul !== 1) { speed /= tjSpeedMul; tjSpeedMul = 1; }
    const previousTpBoost = tpSpeedApplied;
    if (tpSpeedApplied) { speed /= 1.2; tpSpeedApplied = false; }   // V26.9 Triều Prime: hoàn trả tốc độ 1,2×, không cộng dồn
    const previousDtBoost = dtSpeedApplied;
    if (dtSpeedApplied) { speed /= 1.5; dtSpeedApplied = false; }   // Dương Tào: hoàn trả tốc độ, không cộng dồn
    const previousTanBaseBoost = tanBaseSpeedApplied;
    if (tanBaseSpeedApplied) { speed /= 1.3; tanBaseSpeedApplied = false; }   // [TÂN GEAR] Gear 2: hoàn trả tốc độ 1,3×, không cộng dồn
    const previousPlSpd = PL.spd;
    if (PL.spd !== 1) { speed /= PL.spd; PL.spd = 1; }
    if (state === 'running') worldDistance += previousPlSpd * speed * (previousQuangBoost ? quangSpeedMult : 1) * (previousBbBoost ? BB_SPEED : 1) * (previousDtBoost ? 1.5 : 1) * (previousTpBoost ? 1.2 : 1) * (previousTanBaseBoost ? 1.3 : 1) * dt;
    clouds.forEach(cloud => {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -90) { cloud.x = width + vfxRandom(10, 120); cloud.y = vfxRandom(22, height * 0.36); }
    });

    if (state === 'running') {
      elapsedRun += dt;
      if (tpCopy && elapsedRun >= skillActiveUntil) tpEnd();   // V26.7: hết thời gian duy trì VUA THỰC HÀNH → dọn chiêu copy, trả về Triều
      // First activation follows the base interval; every later cooldown starts after the active window ends.
      if (isRider()) updateRider(dt);
      bbStep(dt);   // [BÙI BẰNG]
      messiStep(dt);   // [MESSI]
      window.PetSystem?.update?.(dt);   // [PET]
      rbUpdate(dt);
      if (selectedCharacter === 'onghai') {   // Gọi Duy: đóng băng hồi chiêu khi đang ở dạng Duy
        if (onghaiDuyForm) nextSkillAt += dt;
        else if (onghaiDuyCdLeft > 0) onghaiDuyCdLeft = Math.max(0, onghaiDuyCdLeft - dt);
      }
      if (!tpRun && selectedCharacter !== 'trongjet' && hasTimedSkill() && selectedCharacter !== 'quang' && selectedCharacter !== 'buibang' && !isRider() && !(selectedCharacter === 'onghai' && onghaiDuyForm) && elapsedRun >= nextSkillAt) {
        activateSkill();
        // Cooldown is a full, independent interval AFTER the skill expires.
        // This prevents upgraded duration (Lv.3) from eating into the cooldown.
        nextSkillAt = skillActiveUntil + skillInterval();
      }
      if (selectedCharacter === 'onghai' && skillTriggered && !onghaiRolled && elapsedRun >= skillActiveUntil) onghaiEndRoll();
      const skillActive = elapsedRun < skillActiveUntil && skillTriggered;
      // V27.2 Tô Duy gốc: 0,4s cuối chiêu Ninja → tung nhát trảm rộng quét sạch vật cản phía trước (không đụng seed gameRand)
      if (selectedCharacter === 'toduy' && !toduyBuddhaOn() && !tpCopy && skillActive && skillActiveUntil - elapsedRun <= 0.4 && !toduyFinaleSlash) {
        toduyFinaleSlash = true;
        obstacles.forEach(o => {
          if (o.x + o.w > player.x - 10 && !o.destroyedByNinja && o.type !== 'trampoline' && groundPlatform !== o) {
            ninjaSlice(o);
            unlinkCoconutDecor(o);
          }
        });
        waterPits.forEach(pit => { if (!pit.filled && pit.x < width + 40 && pit.x + pit.w > player.x - 10) pit.filled = true; });
        slashFX.push({ x: width * 0.5, y: player.y + player.height * 0.5, w: width * 0.9, h: Math.max(140, player.height * 1.6), life: 0.45, max: 0.45 });
        screenShake = Math.max(screenShake, 0.14);
        playTone(1100, 0.14, 'sawtooth', 0.04); playTone(620, 0.22, 'triangle', 0.03);
        showToast('🥷 NHÁT TRẢM CUỐI: quét sạch vật cản phía trước!');
      }
      if (selectedCharacter === 'viet' && !tpCopy) {   // [VIỆT] hết bất tử → lập tức Làm Chậm Thời Gian
        if (skillActive) vietWasActive = true;
        else if (vietWasActive) { vietWasActive = false; vietStartSlow(); }
      }
      if (selectedCharacter === 'quang' && quangWasActive && !skillActive && skillActiveUntil > 0) {
        quangWasActive = false;
        quangShockwave();
        quangGraceUntil = elapsedRun + 0.8;
      }
      if (selectedCharacter === 'duyquandoi') {
        if (skillTriggered && !skillActive && skillActiveUntil > 0 && !squadConverted) {
          // V27.0 (nerf): hết Chi viện → chỉ +1 đồng đội hộ vệ vĩnh viễn (tối đa 2). Mỗi đồng đội ĐANG CÓ SẴN trước đợt này phạt +5s hồi chiêu kế tiếp.
          squadGuards = Math.min(2, squadGuards + 1);
          const extraCd = squadGuards * 5;   // V28.3: tính SAU khi cộng đồng đội: 1 đồng đội = +5s, đủ 2 = +10s — khóa cứng cho chu kỳ này
          nextSkillAt += extraCd;
          squadConverted = true;
          showToast(`CHI VIỆN KẾT THÚC! Đồng đội hộ vệ: ${squadGuards}/2${extraCd > 0 ? ` · hồi chiêu kế tiếp +${extraCd}s` : ''}.`);
          phatPopup(`HỘ VỆ ${squadGuards}/2${extraCd > 0 ? ` · +${extraCd}s HỒI CHIÊU` : ''}`, '#ffd34d');
          playTone(520, 0.16, 'triangle', 0.04);
        }
        if (skillActive || squadGuards > 0) {
          // Hai bản sao tiếp tục bám theo player.y, kể cả sau khi Chi viện kết thúc.
          squadY[0] += (player.y - squadY[0]) * Math.min(1, dt * 20);
          squadY[1] += (player.y - squadY[1]) * Math.min(1, dt * 12);
        }
      }
      if (selectedCharacter === 'murat' && skillActive) {
        muRatCloneX += speed * dt * 1.75;
        if (muRatCloneX > width + player.width + 30) muRatCloneX = -player.width;
      }
            if (selectedCharacter === 'tan' && skillActive && !tanNikaOn('tan') && tanBaseForm === 'broom') {   // [TÂN GEAR] chỉ dạng Ném Chổi
        const timeLeft = skillActiveUntil - elapsedRun;
        if (timeLeft <= 0.4 && !megaBroomThrown) {
          megaBroomThrown = true;
          throwBroom(true);
        } else if (timeLeft > 0.4) {
          broomTimer -= dt;
          if (broomTimer <= 0) { throwBroom(false); broomTimer = BROOM_INTERVAL; }
        }
            }
      
      updateBrooms(dt);
      tpStep(dt);   // V26.7 VFX xúc xắc
      updateTanNika(dt, skillActive);
      updateTanHaki(dt);   // V26.9
      updateDuongTao(dt, skillActive);
      updateSmokeRings(dt);
      knockedObstacles.forEach(o => { o.x += (o.vx - speed * 0.35) * dt; o.y += o.vy * dt; o.vy += 780 * dt; o.angle += o.spin * dt; o.life -= dt; });
      knockedObstacles = knockedObstacles.filter(o => o.life > 0 && o.y < height + 120);
      lightningStrikes.forEach(strike => { strike.life -= dt; strike.x -= speed * dt * 0.35; });
      lightningStrikes = lightningStrikes.filter(strike => strike.life > 0);
      lightningCooldown = Math.max(0, lightningCooldown - dt);
      lightningStrikeTimer = Math.max(0, lightningStrikeTimer - dt);

      if (state === 'running') markMapVisited(currentMapKey());
      if (darkForestMode) updateDarkForest(dt);   // [DARKFOREST]
      if (ericaMode) updateErica(dt);   // [ERICA]
      if (!bossMode && !racingMode && routeStage < mapRoute.length && score >= mapMarkAt(routeStage)) {
        const target = mapRoute[routeStage];
        routeStage++;
        switchMap(target, routeStage === 1);
      }
      if (bossMode) {
        speed = window.GameBridge.boss.cfg.scroll; // tốc độ cuộn cố định trong trận Boss
      } else if (cityMode || beachMode || villageMode || schoolMode || darkForestMode || ericaMode) {   // [GĐ2] · [SCHOOL]
        cityElapsed += dt;
        // City starts more slowly, then gradually ramps up to the normal late-game pace.
        // Bãi Biển Hoàng Hôn: nhịp độ nhanh hơn một chút (+4%, trần 655).
        const hTier = hardTier();
        const cityTarget = hTier === 2 ? Math.min(775, (231 + cityElapsed * 13.5) * (beachSunset ? 1.04 : 1))
          : hTier === 1 ? Math.min(720, (231 + cityElapsed * 13.5) * (beachSunset ? 1.04 : 1))
          : (beachSunset ? Math.min(655, (231 + cityElapsed * 13.5) * 1.04) : Math.min(625, 231 + cityElapsed * 13.5));
        speed += (Math.min(cityTarget * (villageMode ? windMul() : 1), hTier === 2 ? 775 : hTier === 1 ? 720 : 690) - speed) * Math.min(1, dt * 1.5);   // [GĐ3-B2] gió
      } else {
        const hTier = hardTier();
        if (hTier === 2) speed = Math.min(775, speed + dt * 9.5);
        else if (hTier === 1) speed = Math.min(720, speed + dt * 7.5);
        else speed = Math.min(690, speed + dt * 5.5);
      }
      plStep(dt);
      if (PL.spd !== 1) speed *= PL.spd;
      const quangNow = quangActiveNow();
      if (quangNow) {
        speed *= quangSpeedMult;
        quangSpeedApplied = true;
        quangBikePhase += dt * 34;
      } else { quangBikePhase *= Math.max(0, 1 - dt * 5); }
      if (selectedCharacter === 'buibang' && bbDriving) { speed *= BB_SPEED; bbSpeedApplied = true; }   // [BÙI BẰNG]
      if (selectedCharacter === 'trongjet' && tjOn) { tjSpeedMul = (tpCopy || tjPsi >= 70) ? 2 : 1.25; speed *= tjSpeedMul; }
      if (selectedCharacter === 'duongtao' && skillActive) { speed *= 1.5; dtSpeedApplied = true; }   // Bốc đầu: tăng tốc 1,5×
      if (tpCopy && TP_FAST_KEYS.includes(tpCopy) && skillActive) { speed *= 1.2; tpSpeedApplied = true; }   // V26.9: nhóm chiêu cơ bản chạy 1,2×
      if (selectedCharacter === 'tan' && !tanNikaOn('tan') && skillActive && tanBaseForm === 'g2') { speed *= 1.3; tanBaseSpeedApplied = true; }   // [TÂN GEAR] Gear 2 · Jet Chổi 1,3×

      if (!bossMode) {
        score += dt * (speed / 9.4);
        if (selectedCharacter === 'quang' && !quangPassiveBoost && score >= 1000) {
          quangPassiveBoost = true;
          if (quangWasActive) nextSkillAt = skillActiveUntil + quangCooldown();
          else nextSkillAt = Math.max(elapsedRun, nextSkillAt - quangCooldown() * (0.15 / 0.85));
          showToast('⚡ NỘI TẠI QUANG: TĂNG TỐC! Hồi chiêu GOD RIDER giảm vĩnh viễn 15% trong ván này.');
          playTone(980, 0.18, 'triangle', 0.05);
        }
        while (score >= phatNextMark) { phatNextMark += 250; phatAddRage(PHAT_RAGE_PER_250M); } // Phát: +10 Nộ mỗi 250m
        nguyenScoreStep();   // [NGUYỆN] nội tại Phép Chứng Minh Phản Chứng: mỗi 6.000m hồi +1 Giáp
        if (selectedCharacter === 'trieu') {
          [[2000, 'NỘI TẠI I: HỒI CHIÊU -1 GIÂY'], [3000, 'NỘI TẠI II: DUY TRÌ +1 GIÂY'], [4000, 'NỘI TẠI III: HỒI CHIÊU -2 GIÂY'], [5000, 'NỘI TẠI IV: DUY TRÌ +1 GIÂY'], [7500, 'NỘI TẠI V (7.500m): HỒI PHỤC GIÁP BẢO HỘ!'], [15000, 'NỘI TẠI VI (15.000m): HỒI GIÁP & CƯỜNG HÓA CHU KỲ TIẾP THEO!'], [22500, 'NỘI TẠI VII (22.500m): HỒI GIÁP & CƯỜNG HÓA CHU KỲ TIẾP THEO!'], [30000, 'NỘI TẠI VIII (30.000m): HỒI GIÁP & CƯỜNG HÓA CHU KỲ TIẾP THEO!']].forEach(([mark, msg]) => {
            if (score >= mark && !trieuMilestones.has(mark)) {
              trieuMilestones.add(mark); showToast(tpRun && mark >= 15000 ? msg.replace('HỒI GIÁP & CƯỜNG HÓA CHU KỲ TIẾP THEO!', 'HỒI GIÁP BẢO HỘ!') : msg);
              if (mark === 7500) {   // Nội tại V: hồi +1 giáp (không vượt giáp tối đa đầu trận)
                if (spareHits < runMaxSpare) { spareHits++; updateShield(false); }
                phatPopup('+1 GIÁP!', '#7dffb0');
              }
              if (mark >= 15000) {   // Mốc 15.000 / 22.500 / 30.000m: hồi giáp + cường hóa đúng 1 chu kỳ kế tiếp (không cộng dồn)
                if (spareHits < runMaxSpare) { spareHits++; updateShield(false); }
                if (!tpRun) {   // V26.7: Triều Prime bị KHÓA cường hóa chu kỳ (chỉ nhận hồi +1 giáp)
                  trieuCycleBuff = true;
                  if (!skillTriggered || elapsedRun >= skillActiveUntil) nextSkillAt = elapsedRun + Math.max(0, nextSkillAt - elapsedRun) * 0.65;   // -35% hồi chiêu còn lại
                  phatPopup('+1 GIÁP · CƯỜNG HÓA!', '#ffd84a');
                } else phatPopup('+1 GIÁP!', '#7dffb0');
              }
            }
          });
        }
        if (hardTier() >= 1 && hardNotified < 1) { hardNotified = 1; showToast('⚠️ CẢNH BÁO 30.000m: TỐC ĐỘ TĂNG CAO!'); screenShake = Math.max(screenShake, 0.14); }
        if (hardTier() >= 2 && hardNotified < 2) { hardNotified = 2; showToast('🔥 CHẾ ĐỘ ĐỊA NGỤC 50.000m: TỐC ĐỘ CỰC HẠN!'); screenShake = Math.max(screenShake, 0.2); }
        awardCoinsForScore();
        if (score >= 3333) refreshCharacterLocks();
        spawnTimer -= dt * vietSlowK();   // [VIỆT] Làm Chậm: giữ nguyên mật độ vật cản theo quãng đường
      } else spawnTimer = 99;
      if (spawnTimer <= 0) {
        addObstacle();
        if (window.PetSystem?.charmWard?.()) {   // [BÙA MAY MẮN] hóa giải bẫy cho vật cản & hố nước vừa sinh (mỗi vật thể chỉ quay 1 lần nhờ o.charmChecked)
          obstacles.slice().forEach(o => applyCharmWard(o, false));
          waterPits.forEach(p => applyCharmWard(p, true));
        }
        const difficulty = clamp((speed - 300) / 500, 0, 0.48);
        spawnTimer = random(cityMode ? 0.92 : 1.05, cityMode ? 1.42 : 1.62) - difficulty * (cityMode ? 0.45 : 1);
        if (cityMode) spawnTimer = Math.max(0.95, spawnTimer / CITY_OBSTACLE_RATE);
        // V23: cân bằng Bãi Biển — nhịp ra vật cản dày hơn một chút (trước: 1.05 / 1.0–1.5); Hoàng Hôn dày thêm ~7%.
        if (beachMode) spawnTimer = Math.max(0.92, random(0.88, 1.32) - difficulty * 0.4) * (beachSunset ? 0.93 : 1);
        let hardPad = 0;   // phần nghỉ cố định (sau xe buýt đêm / Giờ Ra Chơi) không bị co lại ở mốc khó
        if (cityNight) { spawnTimer += nightPad; hardPad = nightPad; nightPad = 0; }   // [GĐ1]
        if (villageMode) spawnTimer = Math.max(0.95, random(1.0, 1.4) - difficulty * 0.4);   // [GĐ2] nhịp vật cản làng quê
        if (darkForestMode) spawnTimer = Math.max(0.95, random(1.0, 1.45) - difficulty * 0.4);   // [DARKFOREST]
        if (ericaMode) { spawnTimer = Math.max(0.95, random(1.0, 1.45) - difficulty * 0.4); spawnTimer += ericaPad; hardPad = ericaPad; ericaPad = 0; }   // [ERICA] + nghỉ sau sự kiện Hành Quân
        if (schoolMode) { spawnTimer = Math.max(0.82, random(0.84, 1.24) - difficulty * 0.38); spawnTimer += recessPad; hardPad = recessPad; recessPad = 0; }   // [SCHOOL] nhịp vật cản trường học · + nghỉ sau Giờ Ra Chơi
        {
          const hTier = hardTier();   // độ khó 30k/50k: nhịp dày hơn nhưng luôn > thời gian 1 cú nhảy (~0,73s)
          if (hTier === 2) spawnTimer = Math.max(0.76, (spawnTimer - hardPad) * 0.82) + hardPad;
          else if (hTier === 1) spawnTimer = Math.max(0.84, (spawnTimer - hardPad) * 0.90) + hardPad;
        }
      }

      // Scroll platforms before checking whether the player is still supported.
      platforms.forEach(platform => { platform.x -= speed * vietSlowK() * dt; });   // [VIỆT] giàn giáo chậm cùng vật cản (thùng gỗ đặt trên giàn giáo không bị trượt khỏi bệ)
      platforms = platforms.filter(platform => platform.x + platform.w > -20);
      if (cityMode && !cityNight) {   // [GĐ1] Night City không có giàn giáo
        // Spawn a new scaffold only after the previous one is almost behind the player.
        // The long ground gap between decks makes the route alternate naturally.
        nextScaffoldX -= speed * vietSlowK() * dt;
        if (nextScaffoldX < width + 145 && platforms.length < 4) {
          const jumpDist = speed * 0.62;
          const lastEnd = obstacles.reduce((m, o) => o.ignored ? m : Math.max(m, o.x + o.w), -Infinity);
          const deckX = Math.max(width + 115, nextScaffoldX, lastEnd + Math.max(125, jumpDist * 0.42));
          const scaffoldRoll = window.gameRand();
          const soloScaffold = speed < 340 || scaffoldRoll < 0.45;
          if (soloScaffold) {
            

            // Frequent standalone scaffold: a clear, readable jump-and-land opportunity.
            const deckW = random(240, 280);
            const deckY = groundY - random(82, 108);
            const soloDeck = { x: deckX, y: deckY, w: deckW, h: 14, type: 'scaffold', passed: false, solo: true };
            platforms.push(soloDeck);
            // 50%: thùng gỗ trên giàn giáo đơn (~45% chiều dài từ mép trái). Có chỗ chạy lấy đà ở 2 phía → luôn né được.
            if (window.gameRand() < 0.5) {
              const crateW = 32, crateH = 34;
              soloDeck.noGround = true;   // addObstacle() không sinh vật cản dưới đất đè vào khoảng X của giàn giáo này
              obstacles.push({ x: deckX + deckW * 0.45, y: deckY - crateH, w: crateW, h: crateH, type: 'crate', passed: false, onScaffold: true });
            }
            nextScaffoldX = deckX + deckW + cityGroundGap() * 0.92;
          } else {
            // Less frequent and less punishing scaffold + wall combination.
            const deckY = groundY - random(104, 118);
            const firstW = random(132, 150);
            const gap = random(8, 14);
            const secondW = random(132, 150);
            const secondX = deckX + firstW + gap;
            platforms.push({ x: deckX, y: deckY, w: firstW, h: 14, type: 'scaffold', passed: false });
            platforms.push({ x: secondX, y: deckY, w: secondW, h: 14, type: 'scaffold', passed: false });

            random(-3, 3);   // giữ nguyên nhịp gameRand cũ (2 sàn giờ cùng độ cao)
            const upperW = random(105, 122);
            const upperY = deckY - random(48, 60);
            const upperOnLeft = window.gameRand() < 0.5;
            const upperX = upperOnLeft
              ? deckX + random(0, Math.max(0, firstW - upperW) * 0.25)
              : secondX + Math.max(0, secondW - upperW) - random(0, Math.max(0, secondW - upperW) * 0.25);
            platforms.push({ x: upperX, y: upperY, w: upperW, h: 14, type: 'scaffold', passed: false, upperVariant: upperOnLeft ? 'left' : 'right' });

            // Shorter wall and a more generous landing gap than the previous build.
            random(34, 52);   // giữ nguyên nhịp gameRand cũ
            const wallX = secondX + secondW + Math.max(40, jumpDist * 0.18);
            const wallW = random(50, 62);
            const wallH = Math.min(92, groundY - upperY - player.height * 0.38, random(82, 92));
            obstacles.push({ x: wallX, y: groundY - wallH, w: wallW, h: wallH, type: 'wall', passed: false, cityWall: true, scaffoldVariant: upperOnLeft ? 'upper-left' : 'upper-right' });
            applyCharmWard(obstacles[obstacles.length - 1], false);   // [BÙA MAY MẮN] Lv4: xóa tường giàn giáo đôi
            nextScaffoldX = wallX + wallW + cityGroundGap() * 1.05;
          }
        }
      }

      validateSupport();

      player.runPhase += dt * speed * 0.055;
      const previousBottom = player.y + player.height;
      if (!player.onGround && !stCtl()) {   // [SUPER TIẾN] đang tự điều khiển độ cao thì bỏ qua trọng lực thường
        player.velocityY += player.gravity * dt * (player.velocityY > 0 ? vietSlowK() : 1);   // [VIỆT] Làm Chậm: tốc độ rơi 0,6×
        // Lv3 Tiến gốc: sau khi nhảy kép, tốc độ rơi giảm 15% (lướt nhẹ, dễ căn bệ)
        player.y += player.velocityY * dt * (player.floaty && player.velocityY > 0 ? 0.85 : 1);
        if (player.y >= groundY - player.height) {
          player.y = groundY - player.height;
          player.velocityY = 0;
          player.onGround = true;
          groundPlatform = null;
          burst(player.x + player.width * 0.42, groundY - 1, 3, true);
        }
      }

      onghaiStep(dt, skillActive);
      stStep(dt, skillActive);   // [SUPER TIẾN]
      updateToDuyBuddha(dt, skillActive);   // V26 Tô Duy Buddha
      updateRyomen(dt, skillActive);   // [RYOMEN]
      updateNguyen(dt, skillActive);   // [NGUYỆN]
      if (tpRun && !tpCopy && score >= trieuArmorMark) {
        grantArmor('+1 GIÁP!');
        while (trieuArmorMark <= score) trieuArmorMark += 5000;
      }
      tjUpdate(dt);
      updateTrongNoble(dt, skillActive);   // V28 Trọng Noble
      tanBaseStep(dt, skillActive);   // [TÂN GEAR] Gear 2/3/4 (lấp hố trước khi xét rơi nước)
      if (beachMode || villageMode || darkForestMode) {   // [GĐ2] + [DARKFOREST] hố gai dùng chung xử lý lấp hố
        if (villageMode) { updateVillageDecor(dt); updateWind(dt); }   // [GĐ3-B2]   // [GĐ2] cuộn cây dừa trang trí
        // Phát · ∫ f(x)dx: mọi hố nước đã hiện trên màn hình đều được lấp đầy
        if (skillActive && selectedCharacter === 'phat' && phatEffect === 'integral') waterPits.forEach(pit => { if (pit.x < width + 40) pit.filled = true; });
        if (skillActive && (selectedCharacter === 'trongjet' || selectedCharacter === 'quang' || selectedCharacter === 'buibang' || selectedCharacter === 'messi')) {   // [BÙI BẰNG] · [MESSI]
          waterPits.forEach(pit => {
            if (!pit.filled && pit.x < player.x + player.width + 90 && pit.x + pit.w > player.x - 30) {
              pit.filled = true;
              burst(player.x + player.width * 0.6, groundY - 4, 12, false, '#70e8ff');
            }
          });
        }
        if (skillActive && selectedCharacter === 'duongtao') {   // Bốc đầu: lướt qua hố nước / sông lớn (tự lấp đầy)
          waterPits.forEach(pit => {
            if (!pit.filled && pit.x < player.x + player.width + 120 && pit.x + pit.w > player.x - 30) {
              pit.filled = true;
              burst(player.x + player.width * 0.6, groundY - 4, 12, false, '#70e8ff');
            }
          });
        }
        updateWaterPits(dt, skillActive);
      }

      obstacles.forEach(obstacle => {
        // [GĐ1] Night City: xe buýt chờ rồi lao 1.45x · lon bia 1.35x
        if (obstacle.type === 'recessNpc') updateRecessNpc(obstacle, dt);   // [SCHOOL] Giờ Ra Chơi
        else if (isEricaMarch(obstacle)) updateEricaMarch(obstacle, dt);   // [ERICA] Hành Quân (Trái → Phải)
        else if (obstacle.plBind > 0) obstacle.plBind -= dt;   // [PHÁT GOKU] God Bind: đứng yên 0,8s
        else if (obstacle.plStun > 0) { obstacle.plStun -= dt; obstacle.x -= speed * 0.35 * vietSlowK() * dt; }   // [PHÁT GOKU] Thái Dương Quyền: choáng, trôi chậm
        else if (obstacle.nightBus && obstacle.wait > 0) obstacle.wait -= dt;
        else if (obstacle.type === 'slashWave' && obstacle.wait > 0) obstacle.wait -= dt;   // [DARKFOREST] đứng chờ cảnh báo
        else if (obstacle.rbStun > 0) {
          obstacle.rbStun -= dt;
          obstacle.x -= speed * 0.35 * vietSlowK() * dt;
        }
        else obstacle.x -= speed * (obstacle.type === 'tractor' ? 0.55 : obstacle.nightBus ? NIGHT_BUS_MULT : obstacle.nightCan ? NIGHT_CAN_MULT : obstacle.type === 'slashWave' ? DF_SLASH_MULT : obstacle.type === 'mountainEagle' ? (obstacle.isDiver && obstacle.diveState === 2 ? 1.0 : 1.2) : 1) * vietSlowK() * dt;   // [GĐ3-B1] máy cày 0.55x · [VIỆT] Làm Chậm 0,6×
        if (obstacle.isIllusion && !obstacle.illusionVanished && !obstacle.passed &&
            obstacle.x - (player.x + player.width) < 155) {   // [DARKFOREST] bóng ma trong sương: tan thành khói tím, không sát thương
          obstacle.illusionVanished = true;
          obstacle.passed = true;
          burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 14, false, '#b06bff');
          playTone(520, 0.08, 'sine', 0.02);
        }
        if (obstacle.type === 'ambushThorn' || obstacle.type === 'fallingLog') updateDfTrap(obstacle, dt);   // [DARKFOREST] bẫy bất ngờ
        if (obstacle.type === 'mountainEagle' && obstacle.isDiver) updateEagleDive(obstacle, dt);   // [ERICA] chim ưng bổ nhào
        if (obstacle.type === 'beachSign' && (obstacle.variant === 'mid' || obstacle.variant === 'mystery')) updateMidSign(obstacle, dt);
        if (obstacle.type === 'can' && !obstacle.fixedY) {   // [GĐ1] lon Night bay độ cao cố định
          obstacle.y += Math.sin(worldTime * obstacle.bobSpeed + obstacle.bobOffset) * (obstacle.bobAmp || 7) * dt;
        }
        if (!obstacle.passed && ((obstacle.x + obstacle.w < player.x && !isEricaMarch(obstacle)) ||
            (obstacle.type === 'recessNpc' && obstacle.recessDir > 0 && obstacle.x > player.x + player.width) ||
            (isEricaMarch(obstacle) && obstacle.wait <= 0 && obstacle.x > player.x + player.width))) {
          obstacle.passed = true;
          if (!obstacle.ignored) { phatAddRage(PHAT_RAGE_PER_OBSTACLE); nguyenOnPass(obstacle); plOnPass(obstacle); } // Phát: vượt chướng ngại vật +10 Nộ · [NGUYỆN] +0,5 / +1,0 vạch
          if (!bossMode) {
            score += 4;
            if (selectedCharacter === 'quang' && !quangPassiveBoost && score >= 1000) {
              quangPassiveBoost = true;
              if (quangWasActive) nextSkillAt = skillActiveUntil + quangCooldown();
              else nextSkillAt = Math.max(elapsedRun, nextSkillAt - quangCooldown() * (0.15 / 0.85));
              showToast('⚡ NỘI TẠI QUANG: TĂNG TỐC! Hồi chiêu GOD RIDER giảm vĩnh viễn 15% trong ván này.');
            }
            awardCoinsForScore();
          }
        }

        // Triều: luồng chữ VUA LÝ THUYẾT hất văng chướng ngại phía trước.
        if (selectedCharacter === 'trieu' && skillActive && !obstacle.knockedByTrieu &&
            obstacle.x < player.x + player.width + 390 && obstacle.x + obstacle.w > player.x + player.width * 0.25) {
          obstacle.knockedByTrieu = true;
          knockedObstacles.push({ ...obstacle, vx: vfxRandom(180, 360), vy: vfxRandom(-620, -390), spin: vfxRandom(-9, 9), angle: 0, life: 1.7 });
        }

        // Dương Tào · Bốc đầu: luồng câu thoại hất văng chướng ngại phía trước.
        if (selectedCharacter === 'duongtao' && skillActive && !obstacle.knockedByDuongTao && obstacle.type !== 'scaffold' &&
            groundPlatform !== obstacle && duongtaoHits(obstacle.x, obstacle.w)) {
          duongtaoKnock(obstacle, false);
        }

        // Tân Nika: Chổi Khổng Lồ cuối chiêu quét bay vật cản; mọi vật cản chạm vào Tân bị ép bẹp dí sát đất.
        if (selectedCharacter === 'tan' && skillActive && tanNikaOn('tan') && !obstacle.knockedByTan) {
          if (tanBigBroom && obstacle.x < tanBigBroom.x + 150 && obstacle.x + obstacle.w > player.x - 20) {
            obstacle.knockedByTan = true;
            knockedObstacles.push({ ...obstacle, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -480), spin: vfxRandom(-11, 11), angle: 0, life: 1.7, knocked: true });
            burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 8, false, '#ffffff');
          } else if (groundPlatform !== obstacle && checkCollision(obstacle)) {
            tanSquash(obstacle);
          }
        }
        // Tân: chổi xoay đang bay hất văng mọi chướng ngại nó quét qua (tái sử dụng hiệu ứng knockedObstacles của Triều).
        if (brooms.length && !obstacle.knockedByTan && broomHits(obstacle.x, obstacle.w)) {
          obstacle.knockedByTan = true;
          knockedObstacles.push({ ...obstacle, vx: vfxRandom(180, 360), vy: vfxRandom(-620, -390), spin: vfxRandom(-9, 9), angle: 0, life: 1.7, knocked: true });
          burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 8, false, '#ffcf4d');
          if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(420, 620), 0.06, 'triangle', 0.025); }
        }
        // Ông Hai: vòng khói hất văng vật cản tầm trung/cao (không phá vật sát đất)
        if (smokeRings.length && !obstacle.knockedByOngHai && onghaiCanKnock(obstacle) && smokeRingHits(obstacle.x, obstacle.w)) {
          obstacle.knockedByOngHai = true;
          knockedObstacles.push({ ...obstacle, vx: vfxRandom(180, 360), vy: vfxRandom(-620, -390), spin: vfxRandom(-9, 9), angle: 0, life: 1.7, knocked: true });
          burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 8, false, '#e9e4d2');
        }
        // Mu Rát: bóng ma lướt lên phía trước làm tan biến chướng ngại vật chạm phải
        if (selectedCharacter === 'murat' && !muratSkinOn() && skillActive && !obstacle.ghostCleared &&
            muRatCloneX + player.width * 0.8 > obstacle.x && muRatCloneX + player.width * 0.2 < obstacle.x + obstacle.w) {
          obstacle.ghostCleared = true;
          burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 12, false, '#72eaff');
          playTone(vfxRandom(650, 950), 0.06, 'sine', 0.02);
                                 }
        
        // Ninja: katana chém đứt đôi mọi chướng ngại trong tầm chém (cả trên không khi nhân vật nhảy).
        if (selectedCharacter === 'toduy' && skillActive && !toduyBuddhaOn() && !obstacle.destroyedByNinja && groundPlatform !== obstacle) {
          const bandTop = player.y - 64;
          const bandBottom = player.y + player.height + 28;
          if (obstacle.x < player.x + player.width + NINJA_REACH &&
              obstacle.x + obstacle.w > player.x + player.width * 0.2 &&
              obstacle.y + obstacle.h > bandTop && obstacle.y < bandBottom) {
            ninjaSlice(obstacle);
          }
        }

        // Sét clears obstacles in front of Trọng while the skill is active.
        if (((selectedCharacter === 'trong' && !trongNobleOn()) || selectedCharacter === 'tien') && skillActive && !obstacle.destroyedByLightning &&
            obstacle.x > player.x - 4 && obstacle.x < player.x + 360) {
          obstacle.destroyedByLightning = true;
          // Every destroyed obstacle gets a visible cloud-and-bolt effect; no per-obstacle timer race.
          lightningFlash = 0.28;
          const strikeY = obstacle.y + obstacle.h * 0.45;
          const strikeDrop = Math.max(26, obstacle.y + obstacle.h - strikeY);   // từ bụng mây xuống mặt vật cản
          lightningStrikes.push({
            x: obstacle.x + obstacle.w / 2,
            y: strikeY,
            life: 0.62,
            maxLife: 0.62,
            isTrio: selectedCharacter === 'tien',
            drop: strikeDrop,
            pts: makeZigzag(0, -22, 0, strikeDrop, 8, 15)   // toạ độ tương đối, tạo 1 lần → tia sét không giật mỗi khung hình
          });
          burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 14);
          if (lightningCooldown <= 0) {
            lightningCooldown = 0.18;
            playTone(vfxRandom(520, 900), 0.07, 'square', 0.025);
          }
        }
        // GOD RIDER: đầu xe quét vật cản trên mọi độ cao, hất văng thay vì chỉ xuyên qua.
        if (skillActive && (selectedCharacter === 'trongjet' || selectedCharacter === 'quang' || selectedCharacter === 'buibang' || (selectedCharacter === 'messi' && !(obstacle.type === 'bus' && !obstacle.nightBus && !messiChainUsed))) && !obstacle.knockedByQuang &&
            obstacle.x < player.x + player.width + 38 && obstacle.x + obstacle.w > player.x + player.width * 0.15) {
          quangKnockObstacle(obstacle);
        }
        // Phát: hiệu ứng của chiêu lên chướng ngại vật phía trước
        if (skillActive && selectedCharacter === 'phat') phatAffect(obstacle);
      });
      obstacles.forEach(unlinkCoconutDecor);   // [GĐ3-A2] phá tán → xóa thân
      obstacles = obstacles.filter(obstacle => !obstacle.illusionVanished && !obstacle.wipedByPhat && !obstacle.convertedByPhat && (isEricaMarch(obstacle) ? obstacle.x < width + 160 : obstacle.recessDir > 0 ? obstacle.x < width + 80 : obstacle.x + obstacle.w > -30) && !obstacle.destroyedByLightning && !obstacle.destroyedByNinja && !obstacle.knockedByTrieu && !obstacle.knockedByTan && !obstacle.knockedByQuang && !obstacle.knockedByDuongTao && !obstacle.knockedByOngHai && !obstacle.wipedByOngHai && !obstacle.ghostCleared && !obstacle.knockedByRainbow && !obstacle.knockedByRider && !obstacle.knockedByPhatSugar && !obstacle.knockedByNguyen);
      validateSupport(); // bus đã dịch chuyển xong: kiểm tra lại bệ đỡ ngay trong cùng khung hình

      // [SCHOOL] Bạt nhún: không gây sát thương — chân chạm vùng bạt là bật vút lên, hồi lượt nhảy kép
      if (schoolMode) {
        for (const t of obstacles) {
          if (t.type !== 'trampoline') continue;
          t.bounceAnim = Math.max(0, t.bounceAnim - dt * 3.2);
          t.bounceCool = Math.max(0, t.bounceCool - dt);
          if (t.bounceCool > 0 || t.ignored || onghaiFlying || tjOn || (selectedCharacter === 'buibang' && bbDriving)) continue;
          if (player.x + player.width * 0.7 > t.x && player.x + player.width * 0.3 < t.x + t.w && player.y + player.height >= t.y) {
            player.velocityY = -960;
            player.onGround = false;
            groundPlatform = null;
            player.airJumpsLeft = airJumpsMax();
            t.bounceAnim = 1; t.bounceCool = 0.35;
            schoolRings.push({ x: player.x + player.width * 0.5, y: t.y + 2, life: 0.45, maxLife: 0.45 });
            burst(player.x + player.width * 0.5, t.y, 8, true);
            playTone(320, 0.08, 'sine', 0.04);
            setTimeout(() => playTone(640, 0.14, 'triangle', 0.04), 80);
            break;
          }
        }
      }

      // Swept one-way landing on bus roofs and scaffold decks; side/front contact remains dangerous.
      const landingSurfaces = [
        ...obstacles.filter(o => o.type === 'bus' || o.type === 'tractor' || o.type === 'schoolToilet' || (o.type === 'recessNpc' && o.wait <= 0 && !o.ignored) || (o.type === 'ericaMarchTank' && o.wait <= 0 && !o.ignored) || (o.type === 'ericaMarchSoldier' && o.wait <= 0 && !o.ignored)),
        ...platforms
      ];   // [GĐ3-B1] · [SCHOOL] · mỗi NPC Giờ Ra Chơi đang chạy là một mặt đỡ riêng
      if (!player.onGround && player.velocityY > 0) {
        for (const surface of landingSurfaces) {
          const footLeft = player.x + player.width * 0.28;
          const footRight = player.x + player.width * 0.72;
          const horizontallyOverlapping = footRight > surface.x + 1 &&
            footLeft < surface.x + surface.w - 1;
          const bottom = player.y + player.height;
          const landingTolerance = Math.max(30, player.velocityY * dt + 12);
          if (horizontallyOverlapping && previousBottom <= surface.y + 12 &&
              bottom >= surface.y - 2 && bottom <= surface.y + landingTolerance) {
            player.y = surface.y - player.height;
            player.velocityY = 0;
            player.onGround = true;
            groundPlatform = surface;
            burst(player.x + player.width * 0.45, surface.y, 4, true);
            break;
          }
        }
      }

      // Nhảy kép tự hồi ngay khi chân chạm đất, nóc xe buýt hoặc giàn giáo.
      if (player.onGround || groundPlatform) { player.airJumpsLeft = airJumpsMax(); player.floaty = false; }
            if (isRider()) {
        const onSurf = !!(player.onGround || groundPlatform);
        if (onSurf && !riderPrevGround && riderMounted && riderSkillActiveNow()) riderShockwave();
        riderPrevGround = onSurf;
            }
      // Nhiệm vụ: đếm mỗi lần tông vào một chiếc xe buýt (đáp lên nóc xe không tính).
      obstacles.forEach(obstacle => {
        if (obstacle.type !== 'bus' || obstacle.hitCounted || groundPlatform === obstacle || onghaiFlying) return;
        const landingOnTop = player.velocityY >= 0 &&
          player.x + player.width * 0.72 > obstacle.x &&
          player.x + player.width * 0.28 < obstacle.x + obstacle.w &&
          player.y + player.height <= obstacle.y + 16;
        if (!landingOnTop && checkCollision(obstacle)) { obstacle.hitCounted = true; runBusHits++; }
      });

      nguyenBounceStep();   // [NGUYỆN] Mốc 2: Bục Phấn Đàn Hồi — chạm vật cản là nảy lên (không phá hủy)

      // Phát · C₁₂H₂₂O₁₁: va chạm trực tiếp là hất văng vật cản
      if (phatActiveNow() && phatEffect === 'sugar') {
        obstacles.forEach(obstacle => {
          if (obstacle.knockedByPhatSugar || obstacle.type === 'scaffold' || groundPlatform === obstacle) return;
          if (checkCollision(obstacle)) phatSugarKnock(obstacle);
        });
      }

      // [MESSI] Chạm xe buýt thường (đâm ngang hoặc đáp lên nóc): lên lái / nối chuyến 1×. nightBus vẫn va chạm bình thường.
      if (selectedCharacter === 'messi' && !messiRam) {
        for (const o of obstacles) {
          if (o.type !== 'bus' || o.nightBus || o.ignored || o.knockedByQuang || o.messiTaken) continue;
          if (!(checkCollision(o) || groundPlatform === o)) continue;
          if (!messiDriving) { messiBoard(o, false); break; }
          if (!messiChainUsed) { messiBoard(o, true); break; }
          // chuyến 2: xe buýt thứ 3 bị hất văng như vật cản thường (xử lý ở khối quét phía trên), không làm mới thời gian
        }
        if (obstacles.some(o => o.messiTaken)) obstacles = obstacles.filter(o => !o.messiTaken);
      }

      // Hành quân ignores collision while its 10-second window is active.
      if (!(skillActive && IMMUNE_SKILL_CHARS.includes(selectedCharacter)) && !tjGraceNow() && !dtGraceNow() && !bbSafeNow() && !messiSafeNow() && !messiActiveNow() && !tanGraceNow() && !tdGraceNow() && !ryomenGraceNow() && !vietGraceNow() && !plGraceNow() && !tpGraceNow() && !tnGraceNow() && !stGraceNow() && !quangGraceNow() && !(muratSkinOn() && state === 'running' && elapsedRun < tk.grace) && !window.PetSystem?.invulnerable?.()) {   // [SUPER TIẾN] hạ cánh 0,6s · V28 Trọng Noble hạ cánh · [BÙI BẰNG] · [MESSI] · V25 Tân Nika hạ cánh an toàn · V26.3 Ryomen bất tử phút chót
        obstacles.forEach(obstacle => {
          if (muratSkinOn() && tkActive()) return;   // vừa tự cứu nguy trong khung này
          if (phatActiveNow()) return; // Phát vừa tự kích hoạt trong khung hình này → miễn nhiễm ngay
          if ((obstacle.type === 'bus' || obstacle.type === 'tractor' || obstacle.type === 'schoolToilet' || obstacle.type === 'ericaMarchTank') && player.onGround && groundPlatform === obstacle) return;   // [GĐ3-B1] · [SCHOOL]
          if (checkCollision(obstacle)) {
            if ((obstacle.type === 'stork' || obstacle.type === 'mountainEagle') && window.PetSystem?.tryKinship?.(obstacle)) return;   // [PET] Nhận Đồng Loại 50%: Cò Trắng↔stork · Chim Ưng↔mountainEagle
            if (obstacle.type === 'recessNpc' || obstacle.type === 'ericaMarchSoldier') {   // giẫm đầu bật qua
              if (!player.onGround || player.y + player.height <= obstacle.y + obstacle.h * 0.55) {
                player.y = obstacle.y - player.height;
                player.velocityY = Math.min(player.velocityY, -180);
                player.onGround = false;
                groundPlatform = null;
                player.airJumpsLeft = airJumpsMax();
                obstacle.passed = true;
                if (!obstacle.ignored) { phatAddRage(PHAT_RAGE_PER_OBSTACLE); nguyenOnPass(obstacle); plOnPass(obstacle); }
                if (!bossMode) {
                  score += 4;
                  awardCoinsForScore();
                }
                burst(player.x + player.width * 0.5, obstacle.y, 5, true);
                return;
              }
            }
            // Falling onto a bus is a landing, not a crash.
            if ((obstacle.type === 'bus' || obstacle.type === 'tractor' || obstacle.type === 'schoolToilet' || obstacle.type === 'ericaMarchTank') && player.velocityY >= 0 &&
                player.x + player.width * 0.72 > obstacle.x &&
                player.x + player.width * 0.28 < obstacle.x + obstacle.w &&
                player.y + player.height <= obstacle.y + 16) return;
            if (rainbowActive()) { knockRainbow(obstacle); return; }   // [L4] bất tử cầu vồng: hất văng
            if (tnGuardTakeHit(obstacle, false)) return;   // V28.1: Hộ Vệ đỡ đòn khẩn cấp (1 lần)
            if (tkAutoSave()) { obstacle.ignored = true; return; }
            if (phatAutoSave()) { obstacle.ignored = true; return; } // Phát đầy Nộ: tự kích hoạt cứu nguy
            if (isRider() && riderInvulnActive()) return;             // Trọng Riding: vừa bỏ ngựa, 1 giây bất tử
            if (isRider() && riderMounted && !bossMode) {             // đang cưỡi: bỏ ngựa, không mất giáp / khiên
              obstacle.ignored = true;
              riderKnockObstacle(obstacle);
              riderBailOut();
              return;
            }
            if (onghaiDuyTakeHit(null)) { obstacle.ignored = true; return; }   // Ông Hai: Duy đỡ đòn / bất tử ngắn
            if (bossMode) {
              // Trận Boss: trúng thùng/rào mất 1 giáp/tim + bất tử tạm 1,2 giây (không chết ngay)
              if (window.GameBridge.boss.invuln() <= 0) { obstacle.ignored = true; window.GameBridge.boss.hurtPlayer(); }
              return;
            }
            if (consumeSquadGuard()) {
              obstacle.ignored = true;
            } else if (spareHits > 0) {
              spareHits--;
              updateShield(true);
              obstacle.ignored = true;
              burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 20);
              showToast(`GIÁP BẢO HỘ! Đã đỡ va chạm, còn ${spareHits} lượt chịu đòn.`);
              playTone(250, 0.16, 'triangle', 0.045);
            } else if (plTryAwaken(null)) {
            } else if (vietTryRewind(null)) {
              // [VIỆT] Quay Ngược Thời Gian: cái chết bị đảo ngược (1 lần/ván)
            } else if (window.PetSystem?.tryRevive?.(null)) {
              // [PET] Bia 333 Bảy Màu: hồi sinh 1 lần/ván (sau nội tại của Việt)
            } else {
              endGame();
            }
          }
        });
      }
      if (!bossMode) updateRainbowItems(dt);   // [L4] di chuyển + nhặt Sò Nui 7 Màu
      window.GameBridge.boss?.update(dt, skillActive || tnFormNow());
      lightningFlash = Math.max(0, lightningFlash - dt);
    }

    nguyenTickFx(dt);   // [NGUYỆN] phấn trắng / bảng đen / banner (chạy mọi trạng thái)
    phatFx.forEach(f => { f.life -= dt; if (f.type !== 'beam') f.y -= 36 * dt; });   // tia sét (beam) đứng yên, không trôi y
    phatFx = phatFx.filter(f => f.life > 0);
    sliceFX.forEach(f => { f.life -= dt; f.o.x -= (state === 'running' ? speed : 0) * dt * 0.9; });
    sliceFX = sliceFX.filter(f => f.life > 0);
    slashFX.forEach(f => { f.life -= dt; f.x -= (state === 'running' ? speed : 0) * dt * 0.9; });
    slashFX = slashFX.filter(f => f.life > 0);
    updateToDuyFx(dt);   // V26
    schoolRings.forEach(r => { r.life -= dt; r.x -= (state === 'running' ? speed : 0) * dt; });   // [SCHOOL]
    schoolRings = schoolRings.filter(r => r.life > 0);
    particles.forEach(p => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g === undefined ? 340 : p.g) * dt;
    });
    particles = particles.filter(p => p.life > 0);
    screenShake = Math.max(0, screenShake - dt);
    tanFlash = Math.max(0, tanFlash - dt * 2.4);
    if (vietRewindFx) { vietRewindFx.t += dt; if (vietRewindFx.t >= vietRewindFx.dur) vietRewindFx = null; }   // [VIỆT]
    if (bossMode) window.GameBridge.boss.fx(dt);
    updateHud();
    window.Multiplayer?.onUpdate(dt);
    window.Racing?.onUpdate(dt);
  }

  function checkCollision(obstacle) {
        if (obstacle.ignored) return false;
    const isMuRat = selectedCharacter === 'murat';
    const ridingHorse = isRider() && riderMounted;
    const pw = isMuRat ? player.height * 0.30 : ridingHorse ? player.width * 0.62 : Math.max(player.width * 0.52, player.height * 0.30);
    const px = isMuRat ? player.x + player.width * 0.42 : ridingHorse ? player.x + player.width / 2 - pw / 2 : player.x + player.width * 0.25 - (pw - player.width * 0.52) / 2;
    const py = player.y + player.height * 0.12;
    const ph = player.height * 0.84;
    
    if (obstacle.type === 'trampoline') return false;   // [SCHOOL] bạt nhún không gây sát thương
    if (obstacle.type === 'ericaMarchSoldier') {        // [ERICA] hitbox thân nhân vật (bỏ qua khi đang chờ cảnh báo)
      if (obstacle.wait > 0) return false;
      const bw = Math.max(obstacle.w * 0.52, obstacle.h * 0.30) * 0.85;
      const ox = obstacle.x + obstacle.w * 0.5 - bw / 2;
      const oy = obstacle.y + obstacle.h * 0.12 + obstacle.h * 0.84 * 0.075;
      const oh = obstacle.h * 0.84 * 0.85;
      return px < ox + bw && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'ericaMarchTank') {           // [ERICA] hitbox thân xe (bỏ qua khi đang chờ cảnh báo)
      if (obstacle.wait > 0) return false;
      const ox = obstacle.x + obstacle.w * 0.05, oy = obstacle.y + 4, ow = obstacle.w * 0.9, oh = obstacle.h - 4;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'ericaBush') {   // [ERICA] thân bụi (bỏ mũi gai nhô ra)
      const ox = obstacle.x + obstacle.w * 0.1, oy = obstacle.y + obstacle.h * 0.16, ow = obstacle.w * 0.8, oh = obstacle.h * 0.84;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'alpineFence') {   // [ERICA] hàng rào gỗ
      const ox = obstacle.x + obstacle.w * 0.04, oy = obstacle.y + 2, ow = obstacle.w * 0.92, oh = obstacle.h - 2;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'mountainEagle') {   // [ERICA] thân + cánh chim ưng (bỏ mỏ & vuốt)
      const ox = obstacle.x + obstacle.w * 0.1, oy = obstacle.y + obstacle.h * 0.2, ow = obstacle.w * 0.8, oh = obstacle.h * 0.7;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'slashWave') {   // [DARKFOREST] đang cảnh báo: chưa gây sát thương
      if (obstacle.wait > 0) return false;
      const ox = obstacle.x + obstacle.w * 0.18, oy = obstacle.y + obstacle.h * 0.14, ow = obstacle.w * 0.64, oh = obstacle.h * 0.72;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'thornRoot') {   // [DARKFOREST]
      const ox = obstacle.x + obstacle.w * 0.12, oy = obstacle.y + obstacle.h * 0.2, ow = obstacle.w * 0.76, oh = obstacle.h * 0.8;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'brokenStump') {   // [DARKFOREST]
      const ox = obstacle.x + obstacle.w * 0.1, oy = obstacle.y + obstacle.h * 0.14, ow = obstacle.w * 0.8, oh = obstacle.h * 0.86;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'ambushThorn') {   // [DARKFOREST] chỉ gây sát thương khi đã trồi lên đủ cao
      if (obstacle.h < 24) return false;
      const ox = obstacle.x + obstacle.w * 0.12, oy = obstacle.y + obstacle.h * 0.1, ow = obstacle.w * 0.76, oh = obstacle.h * 0.9;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'fallingLog') {   // [DARKFOREST] chỉ thân gốc cây ngang (bỏ qua dây leo; chưa rơi = ở ngoài màn hình)
      if (obstacle.stage === 0) return false;
      const ox = obstacle.x + obstacle.w * 0.04, oy = obstacle.y + obstacle.h * 0.08, ow = obstacle.w * 0.92, oh = obstacle.h * 0.86;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'darkCanopy') {   // [DARKFOREST] chỉ phần cành ngang (thân phía trên là cảnh)
      const ox = obstacle.x + obstacle.w * 0.04, oy = obstacle.y + obstacle.h * 0.12, ow = obstacle.w * 0.92, oh = obstacle.h * 0.78;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'cameo' || obstacle.type === 'recessNpc') {   // [SCHOOL] hitbox thân nhân vật (như player, thu gọn ~15%; không tính bong bóng thoại)
      if (obstacle.type === 'recessNpc' && obstacle.wait > 0) return false;   // đang đứng chờ cảnh báo: chưa gây sát thương
      const bw = Math.max(obstacle.w * 0.52, obstacle.h * 0.30) * 0.85;
      const ox = obstacle.x + obstacle.w * 0.5 - bw / 2;
      const oy = obstacle.y + obstacle.h * 0.12 + obstacle.h * 0.84 * 0.075;
      const oh = obstacle.h * 0.84 * 0.85;
      return px < ox + bw && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'schoolToilet') {             // [SCHOOL] hộp chữ nhật quanh thân nhà vệ sinh
      const ox = obstacle.x + 3, oy = obstacle.y + 4, ow = obstacle.w - 6, oh = obstacle.h - 4;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'wall') {
      const ox = obstacle.x + 2, oy = obstacle.y + 2;
      const ow = obstacle.w - 4, oh = obstacle.h - 2;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'bus' || obstacle.type === 'tractor') {   // [GĐ3-B1]
      // Deliberately rectangular hitbox around the visible bus body.
      const ox = obstacle.x + obstacle.w * 0.06;
      const oy = obstacle.y + obstacle.h * 0.12;
      const ow = obstacle.w * 0.88;
      const oh = obstacle.h * 0.86;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'beachSign') {
      // Biển hiệu treo cao: chỉ tính phần bảng (cột trụ chỉ là nền, không va chạm).
      const ox = obstacle.x + 2, oy = obstacle.y + 1, ow = obstacle.w - 4, oh = obstacle.h - 2;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'haystack') {   // vòm rơm: hộp thu gọn quanh thân (bỏ sào tre)
      const ox = obstacle.x + obstacle.w * 0.1, oy = obstacle.y + obstacle.h * 0.2, ow = obstacle.w * 0.8, oh = obstacle.h * 0.8;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'stork') {   // thân + cánh cò (bỏ mỏ & chân)
      const ox = obstacle.x + obstacle.w * 0.1, oy = obstacle.y + obstacle.h * 0.2, ow = obstacle.w * 0.8, oh = obstacle.h * 0.7;
      return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
    }
    if (obstacle.type === 'coconutTree') {   // [GĐ2] chỉ tán + chùm dừa treo cao mới va chạm
      return px < obstacle.x + obstacle.w && px + pw > obstacle.x && py < obstacle.y + obstacle.h && py + ph > obstacle.y;
    }
    if (obstacle.type === 'umbrella') {
      // Tán dù (nửa trên) + cột dù (hẹp, nửa dưới).
      const cx = obstacle.x + obstacle.w * 0.05, cy = obstacle.y + obstacle.h * 0.05, cw = obstacle.w * 0.9, ch = obstacle.h * 0.45;
      const sx = obstacle.x + obstacle.w * 0.43, sy = obstacle.y + obstacle.h * 0.5, sw = obstacle.w * 0.14, sh = obstacle.h * 0.5;
      return (px < cx + cw && px + pw > cx && py < cy + ch && py + ph > cy) ||
             (px < sx + sw && px + pw > sx && py < sy + sh && py + ph > sy);
    }
    const isCan = obstacle.type === 'can';
    const ox = obstacle.x + obstacle.w * (isCan ? 0.16 : 0.12);
    const oy = obstacle.y + obstacle.h * (isCan ? 0.10 : 0.08);
    const ow = obstacle.w * (isCan ? 0.68 : 0.76);
    const oh = obstacle.h * (isCan ? 0.80 : 0.90);
    return px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy;
  }

  function drawBackground() {
    if (ericaMode) { drawEricaBackground(); return; }   // [ERICA]
    if (darkForestMode) { drawDarkForestBackground(); return; }   // [DARKFOREST]
    if (schoolMode) { drawSchoolBackground(); return; }     // [SCHOOL]
    if (villageMode) { drawVillageBackground(); return; }   // [GĐ2]
    if (cityMode) {
      if (cityNight) drawNightCityBackground(); else drawCityBackground();   // [GĐ1]
      return;
    }
    if (beachMode) {
      drawBeachBackground();
      return;
    }
    if (desertVariant === 1) { drawDesertV2Background(); return; }   // [DESERT-V2] Sa Mạc nâng cấp (bản cũ giữ nguyên bên dưới)
    const sky = bgLinear('bgSky', 0, 0, 0, height, [[0, '#edf5d9'], [1, '#f8f8e9']]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Soft sun and drifting clouds.
    ctx.fillStyle = 'rgba(203, 230, 145, .48)';
    ctx.beginPath();
    ctx.arc(width * 0.82, height * 0.20, Math.min(37, height * 0.13), 0, Math.PI * 2);
    ctx.fill();
    clouds.forEach(c => drawCloud(c.x, c.y, c.scale));

    // Distant rounded hills.
    ctx.fillStyle = '#dce9bf';
    ctx.beginPath();
    ctx.moveTo(0, groundY - 21);
    for (let x = 0; x <= width + 30; x += 30) {
      const y = groundY - 23 - Math.sin(x * 0.011 + worldTime * 0.2) * 10 - Math.sin(x * 0.023) * 4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, groundY + 2); ctx.lineTo(0, groundY + 2); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#d1e2af';
    ctx.beginPath();
    ctx.moveTo(0, groundY - 7);
    for (let x = 0; x <= width + 25; x += 25) {
      ctx.lineTo(x, groundY - 11 - Math.sin(x * 0.015 + 1.2) * 6);
    }
    ctx.lineTo(width, groundY + 3); ctx.lineTo(0, groundY + 3); ctx.closePath(); ctx.fill();

    // Ground strip.
    ctx.fillStyle = '#e5edcf';
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.strokeStyle = '#789c63';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, groundY + 0.5); ctx.lineTo(width, groundY + 0.5); ctx.stroke();

    ctx.strokeStyle = 'rgba(89, 132, 72, .22)';
    ctx.lineWidth = 1.5;
    const offset = state === 'running' ? (worldDistance * 1.0) % 64 : worldTime * 8 % 64;
    for (let x = -offset; x < width + 40; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, groundY + 13); ctx.lineTo(x + 20, groundY + 13); ctx.stroke();
    }
    for (let x = 22; x < width; x += 97) {
      const gx = (x - (state === 'running' ? worldDistance * 0.5 : worldTime * 14) % (width + 30) + width + 30) % (width + 30);
      ctx.fillStyle = 'rgba(100, 148, 75, .38)';
      ctx.fillRect(gx, groundY + 22 + (x % 2) * 4, 3, 2);
    }
  }

  // =====================================================================
  // [DESERT-V2] SA MẠC NÂNG CẤP — chỉ vẽ (không gọi window.gameRand); mọi biến thiên dùng nightHash(n) cố định theo ô.
  // =====================================================================
  function drawDesertV2Background() {
    const dist = state === 'running' ? worldDistance : worldTime * 100;
    const layer = (factor, period, draw) => {
      const scroll = dist * factor;
      const first = Math.floor(scroll / period) - 1;
      for (let n = first; n * period - scroll < width + period; n++) draw(n * period - scroll, n);
    };

    // --- Bầu trời nắng ấm ---
    ctx.fillStyle = bgLinear('desert2Sky', 0, 0, 0, groundY, [[0, '#8fd3e8'], [0.55, '#f9e7b8'], [1, '#fbd29d']]);
    ctx.fillRect(0, 0, width, height);

    // --- Mặt trời + quầng tỏa sáng ---
    const sx = width * 0.80, sy = height * 0.19, sr = Math.min(27, height * 0.09);
    ctx.fillStyle = bgRadial('desert2SunHalo', sx, sy, sr * 0.5, sx, sy, sr * 4.2,
      [[0, 'rgba(255, 238, 150, 0.85)'], [0.45, 'rgba(255, 226, 130, 0.30)'], [1, 'rgba(255, 226, 130, 0)']]);
    ctx.fillRect(sx - sr * 4.2, sy - sr * 4.2, sr * 8.4, sr * 8.4);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff1a0'; ctx.beginPath(); ctx.arc(sx - sr * 0.12, sy - sr * 0.12, sr * 0.68, 0, Math.PI * 2); ctx.fill();

    // --- Mây mỏng trôi ---
    {
      const span = width + 320;
      for (let n = 0; n < 5; n++) {
        const cx = (((n * 237 + 60 + worldTime * (5 + n * 1.3) - dist * 0.03) % span) + span) % span - 160;
        const cy = height * (0.10 + nightHash(n + 7) * 0.20);
        const cw = 60 + nightHash(n + 13) * 54;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.beginPath(); ctx.ellipse(cx, cy, cw, 5.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.beginPath(); ctx.ellipse(cx + cw * 0.35, cy - 4, cw * 0.55, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // --- Núi đá mesa xa (parallax 0.08) ---
    {
      const base = groundY - 8;
      ctx.save();
      ctx.globalAlpha = 0.92;
      layer(0.08, 360, (x, n) => {
        const mw = 120 + nightHash(n + 3) * 80;
        const mh = Math.min(groundY * 0.34, 36 + nightHash(n + 17) * 34);
        const mx = x + nightHash(n + 29) * 70;
        const ins = Math.min(mw * 0.16, 16);
        ctx.fillStyle = '#d9a473';                                   // thân mesa
        ctx.beginPath(); ctx.moveTo(mx, base); ctx.lineTo(mx + ins, base - mh); ctx.lineTo(mx + mw - ins, base - mh); ctx.lineTo(mx + mw, base); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c48b5a';                                   // mảng đổ bóng phía khuất nắng
        ctx.beginPath(); ctx.moveTo(mx + mw * 0.62, base - mh); ctx.lineTo(mx + mw - ins, base - mh); ctx.lineTo(mx + mw, base); ctx.lineTo(mx + mw * 0.56, base); ctx.closePath(); ctx.fill();
        ctx.fillRect(mx + mw * 0.1, base - mh * 0.45, mw * 0.5, 3);   // tầng đá ngang
        // mesa nhỏ (butte) đi kèm
        const bw = mw * 0.34, bh = mh * 0.62, bx = mx + mw + 14;
        ctx.fillStyle = '#d9a473'; ctx.fillRect(bx, base - bh, bw, bh);
        ctx.fillStyle = '#c48b5a'; ctx.fillRect(bx + bw * 0.6, base - bh, bw * 0.4, bh);
      });
      ctx.restore();
    }

    // --- Cồn cát trập trùng: 2 lớp, mỗi cồn chia mặt sáng / mặt khuất nắng ---
    const dune = (factor, period, ampMin, ampVar, lit, shade, seedOff) => {
      layer(factor, period, (x, n) => {
        const h = Math.min(groundY * 0.3, ampMin + nightHash(n + seedOff) * ampVar);
        const cx = x + period * (0.30 + nightHash(n + seedOff + 5) * 0.16), cy = groundY - h;
        const x1 = x + period;
        ctx.fillStyle = lit;                                       // mặt đón nắng (cả khối cồn)
        ctx.beginPath(); ctx.moveTo(x - 2, groundY);
        ctx.bezierCurveTo(x + period * 0.14, groundY, x + period * 0.18, cy + 2, cx, cy);
        ctx.bezierCurveTo(cx + period * 0.16, cy + 1, x + period * 0.80, groundY - h * 0.12, x1 + 2, groundY);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = shade;                                     // mặt khuất nắng bên phải đường sống
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.bezierCurveTo(cx + period * 0.16, cy + 1, x + period * 0.80, groundY - h * 0.12, x1 + 2, groundY);
        ctx.lineTo(cx - period * 0.07, groundY);
        ctx.quadraticCurveTo(cx + period * 0.02, cy + h * 0.5, cx, cy);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 246, 214, 0.55)'; ctx.lineWidth = 1.4;   // vệt nắng trên đường sống
        ctx.beginPath(); ctx.moveTo(x + period * 0.2, cy + h * 0.38); ctx.quadraticCurveTo(cx - period * 0.1, cy + 2, cx, cy); ctx.stroke();
      });
    };
    dune(0.18, 300, 26, 22, '#edd08e', '#d4a554', 41);
    dune(0.34, 220, 15, 15, '#e3bc6b', '#c59142', 83);

    // --- Chi tiết hậu cảnh (0.55): sọ bò, đá tảng, bụi cỏ khô, xương rồng nhỏ — vẽ mờ để không nhầm với vật cản ---
    ctx.save();
    ctx.globalAlpha = 0.5;
    layer(0.55, 190, (x, n) => {
      const kind = Math.floor(nightHash(n + 59) * 5);
      const bx = x + nightHash(n + 71) * 90, by = groundY - 1;
      if (kind === 0) {                                            // sọ bò khô
        ctx.fillStyle = '#efe6cf'; ctx.beginPath(); ctx.ellipse(bx, by - 6, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e2d6b6'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx - 6, by - 9); ctx.quadraticCurveTo(bx - 15, by - 11, bx - 14, by - 18); ctx.moveTo(bx + 6, by - 9); ctx.quadraticCurveTo(bx + 15, by - 11, bx + 14, by - 18); ctx.stroke();
        ctx.fillStyle = '#7a5a35'; ctx.fillRect(bx - 4, by - 8, 2.6, 3); ctx.fillRect(bx + 1.6, by - 8, 2.6, 3);
        ctx.fillStyle = '#d8cba8'; ctx.fillRect(bx - 3, by - 2.5, 6, 3.5);
      } else if (kind === 1 || kind === 2) {                       // đá tảng nhỏ
        const rw = 14 + nightHash(n + 83) * 10, rh = 8 + nightHash(n + 97) * 6;
        ctx.fillStyle = '#b98a5a'; ctx.beginPath(); ctx.moveTo(bx - rw / 2, by); ctx.lineTo(bx - rw * 0.32, by - rh); ctx.lineTo(bx + rw * 0.28, by - rh * 0.92); ctx.lineTo(bx + rw / 2, by); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#9c7338'; ctx.beginPath(); ctx.moveTo(bx + rw * 0.1, by); ctx.lineTo(bx + rw * 0.28, by - rh * 0.92); ctx.lineTo(bx + rw / 2, by); ctx.closePath(); ctx.fill();
      } else if (kind === 3) {                                     // bụi cỏ khô
        ctx.strokeStyle = '#9c7338'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let k = -2; k <= 2; k++) { ctx.moveTo(bx + k * 2.2, by); ctx.quadraticCurveTo(bx + k * 3.6, by - 8, bx + k * 5.2, by - 12 + Math.abs(k) * 2); }
        ctx.stroke();
      } else {                                                     // xương rồng nhỏ, màu nhạt hơn xương rồng vật cản
        ctx.fillStyle = '#8fa56c';
        roundedRect(bx - 2.6, by - 20, 5.2, 20, 2.6); ctx.fill();
        roundedRect(bx - 8, by - 14, 4, 7, 2); ctx.fill(); ctx.fillRect(bx - 8, by - 9, 6, 2.6);
        roundedRect(bx + 4, by - 16, 4, 7, 2); ctx.fill(); ctx.fillRect(bx + 2, by - 11, 6, 2.6);
      }
    });
    ctx.restore();

    // --- Mặt đường cát ---
    ctx.fillStyle = '#e6be73'; ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = '#d3a65a'; ctx.fillRect(0, groundY, width, 3);
    ctx.fillStyle = '#9c7338'; ctx.fillRect(0, groundY - 1, width, 2);   // viền mép đường
    const roadH = height - groundY;
    layer(1.0, 46, (x, n) => {
      const r = nightHash(n + 101);
      // cỏ khô & sỏi dọc mép groundY
      if (r < 0.55) {
        ctx.strokeStyle = '#9c7338'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        const gx = x + nightHash(n + 107) * 36;
        ctx.beginPath(); ctx.moveTo(gx, groundY); ctx.lineTo(gx - 2, groundY - 5 - nightHash(n + 113) * 3); ctx.moveTo(gx + 2, groundY); ctx.lineTo(gx + 4, groundY - 4 - nightHash(n + 127) * 3); ctx.stroke();
      }
      if (nightHash(n + 131) < 0.6) {
        ctx.fillStyle = nightHash(n + 137) < 0.5 ? '#9c7338' : '#b58d4e';
        ctx.beginPath(); ctx.ellipse(x + nightHash(n + 139) * 40, groundY + 4, 2.6, 1.7, 0, 0, Math.PI * 2); ctx.fill();
      }
      // vệt gợn sóng cát
      if (roadH > 14) {
        const ry = groundY + 10 + (n & 1 ? 0 : 1) * Math.min(12, roadH * 0.3) + nightHash(n + 149) * 4;
        if (ry < height - 3) {
          ctx.strokeStyle = 'rgba(156, 115, 56, 0.38)'; ctx.lineWidth = 1.5;
          const rw = 18 + nightHash(n + 151) * 16;
          ctx.beginPath(); ctx.moveTo(x, ry); ctx.quadraticCurveTo(x + rw * 0.5, ry - 3, x + rw, ry); ctx.stroke();
        }
      }
      // sỏi đá cuộn dưới mặt đường
      if (roadH > 24 && nightHash(n + 157) < 0.5) {
        const py = groundY + 18 + nightHash(n + 163) * Math.max(4, roadH - 26);
        if (py < height - 2) {
          ctx.fillStyle = nightHash(n + 167) < 0.5 ? '#b58d4e' : '#c9a05c';
          ctx.beginPath(); ctx.ellipse(x + nightHash(n + 173) * 40, py, 2.8, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    });

    // --- Easter Egg + tuyết rơi: chỉ ở Sa Mạc nâng cấp (map khác đã return ở drawBackground → tự ẩn) ---
    if (desertEgg !== '' && !cityMode && !beachMode && !villageMode && !schoolMode && !darkForestMode && !ericaMode) {
      if (desertEgg === 'Tuyết' && desertSnow.length) {
        const nowMs = performance.now();
        const dt = desertSnowT ? Math.min(0.05, (nowMs - desertSnowT) / 1000) : 0;
        desertSnowT = nowMs;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        desertSnow.forEach(f => {
          f.phase += dt * 1.6;
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(f.phase) * 9) * dt;
          if (f.y > groundY + 6) { f.y = -vfxRandom(2, 24); f.x = vfxRandom(0, width); }
          if (f.x > width + 4) f.x = -4; else if (f.x < -4) f.x = width + 4;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      ctx.save();
      ctx.font = 'italic 600 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(115, 82, 38, 0.45)'; ctx.fillText(desertEgg, width / 2, groundY + 22);
      ctx.restore();
    }
  }

  function drawCityBackground() {
    const dist = state === 'running' ? worldDistance : worldTime * 100;
    // Duyệt các ô lặp của một lớp parallax; n là số thứ tự cố định nên nhà không đổi dạng khi cuộn.
    const layer = (factor, period, draw) => {
      const scroll = dist * factor;
      const first = Math.floor(scroll / period) - 1;
      for (let n = first; n * period - scroll < width + period; n++) draw(n * period - scroll, n);
    };

    // --- Bầu trời, nắng, mây ---
    ctx.fillStyle = bgLinear('citySky', 0, 0, 0, groundY, [[0, '#6fbdea'], [0.55, '#b5e0f5'], [1, '#eef8f4']]);
    ctx.fillRect(0, 0, width, height);
    const sx = width * 0.82, sy = height * 0.17, sr = Math.min(26, height * 0.085);
    ctx.fillStyle = bgRadial('cityHalo', sx, sy, sr * 0.4, sx, sy, sr * 3.2, [[0, 'rgba(255, 244, 190, 0.85)'], [1, 'rgba(255, 244, 190, 0)']]);
    ctx.fillRect(sx - sr * 3.2, sy - sr * 3.2, sr * 6.4, sr * 6.4);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    clouds.forEach(c => drawCloud(c.x, c.y, c.scale * .8));

    // --- Cao ốc xa (0.10) ---
    ctx.fillStyle = '#8eb7c7';
    ctx.globalAlpha = 0.65;
    layer(0.10, 64, (x, n) => {
      const r = nightHash(n);
      const bw = 38 + nightHash(n + 31) * 22;
      const bh = height * (0.30 + r * 0.24);
      const by = groundY - bh, mid = x + bw / 2;
      ctx.fillRect(x, by, bw, bh);
      if (r < 0.34) {          // chóp nhọn
        ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(mid, by - 18); ctx.lineTo(x + bw, by); ctx.fill();
        ctx.fillRect(mid - 0.75, by - 30, 1.5, 14);
      } else if (r < 0.67) {   // mái giật cấp + ăng-ten
        ctx.fillRect(x + bw * 0.2, by - 9, bw * 0.6, 9);
        ctx.fillRect(mid - 1, by - 27, 2, 18);
        ctx.fillRect(mid - 4, by - 21, 8, 1.5);
      } else {
        ctx.fillRect(x + 5, by - 4, bw - 10, 4);
      }
    });
    ctx.globalAlpha = 1;

    // --- Phố trung cảnh (0.22) ---
    const walls = ['#e8c9a8', '#a9c7cf', '#d9a193', '#c3cfa8', '#b9b6d3'];
    const trims = ['#b99573', '#6f98a5', '#a96e63', '#8d9d72', '#85809f'];
    const awnings = ['#e4574f', '#2f8f9d', '#f0a32f', '#4f9a5c'];
    const shops = ['CÀ PHÊ', 'PHỞ BÒ', 'TẠP HÓA', 'BÁNH MÌ', 'SÁCH', 'TRÀ SỮA', 'HOA TƯƠI', 'TIỆM TÓC', 'CƠM TẤM', 'NHÀ THUỐC', 'GAME NET', 'CHÈ THÁI'];
    layer(0.22, 132, (x, n) => {
      const k = Math.floor(nightHash(n + 7) * walls.length);
      const bw = 108 + nightHash(n + 13) * 18;
      const bh = height * (0.30 + nightHash(n + 3) * 0.22);
      const by = groundY - bh;
      ctx.fillStyle = walls[k]; ctx.fillRect(x, by, bw, bh);
      ctx.fillStyle = 'rgba(40, 60, 80, 0.12)'; ctx.fillRect(x + bw - 9, by, 9, bh);   // mặt bên đổ bóng
      ctx.fillStyle = trims[k]; ctx.fillRect(x - 3, by - 5, bw + 6, 7);                // gờ mái

      const style = Math.abs(n) % 4;   // 0: mái hiên + biển vẫy · 1: nhà ống ban công · 2: kính hiện đại · 3: mái ngói
      const shop = shops[(Math.abs(n) * 5 + k) % shops.length];
      if (style === 3) {               // mái ngói đỏ xéo
        ctx.fillStyle = '#b8473a';
        ctx.beginPath(); ctx.moveTo(x - 7, by + 2); ctx.lineTo(x + bw * 0.36, by - 28); ctx.lineTo(x + bw + 7, by + 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8f3329'; ctx.lineWidth = 3; ctx.stroke();
      } else if (nightHash(n + 19) < 0.5) {   // bồn nước
        ctx.fillStyle = '#6d7f88'; ctx.fillRect(x + 18, by - 11, 3, 6); ctx.fillRect(x + 36, by - 11, 3, 6);
        ctx.fillStyle = '#c4d3d9'; roundedRect(x + 14, by - 27, 29, 17, 5); ctx.fill();
        ctx.fillStyle = '#93a8b1'; ctx.fillRect(x + 14, by - 20, 29, 2);
      } else {                         // cục nóng điều hòa
        for (let j = 0; j < 2; j++) {
          const ax = x + bw - 54 + j * 23;
          ctx.fillStyle = '#d7dee0'; ctx.fillRect(ax, by - 16, 19, 11);
          ctx.fillStyle = '#748990'; ctx.beginPath(); ctx.arc(ax + 7, by - 10.5, 4, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Cửa sổ kính + vệt phản chiếu chéo (gom 1 path mỗi tòa)
      const shopY = groundY - 40;
      const step = (bw - 20) / 4;
      ctx.fillStyle = 'rgba(220, 248, 255, 0.85)';
      ctx.beginPath();
      for (let wy = by + 11; wy + 14 < shopY - 12; wy += 22) {
        for (let c = 0; c < 4; c++) ctx.rect(x + 10 + c * step + 2, wy, step - 7, 14);
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(80, 150, 190, 0.45)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let wy = by + 11; wy + 14 < shopY - 12; wy += 22) {
        for (let c = 0; c < 4; c++) {
          const wx = x + 10 + c * step + 2;
          ctx.moveTo(wx + 2, wy + 11); ctx.lineTo(wx + step - 10, wy + 2);
        }
      }
      ctx.stroke();

      if (style === 1) {   // ban công + chậu cây mỗi tầng
        for (let wy = by + 11; wy + 14 < shopY - 12; wy += 22) {
          ctx.fillStyle = trims[k]; ctx.fillRect(x + 5, wy + 15, bw - 10, 3);
          for (let rx = x + 8; rx < x + bw - 6; rx += 7) ctx.fillRect(rx, wy + 8, 1.5, 7);
          ctx.fillRect(x + 5, wy + 7, bw - 10, 1.5);
          for (const px of [x + 12, x + bw - 20]) {
            ctx.fillStyle = '#b5653c'; ctx.fillRect(px, wy + 10, 8, 5);
            ctx.fillStyle = '#3f9155'; ctx.beginPath(); ctx.arc(px + 4, wy + 8, 5, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Tầng trệt: biển hiệu, cửa kính, mái hiên sọc
      ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (style !== 0) {   // biển ngang (kiểu kính: to, nền đậm)
        const big = style === 2;
        ctx.fillStyle = big ? '#23414f' : trims[k]; ctx.fillRect(x + (big ? 1 : 6), shopY - (big ? 13 : 10), bw - (big ? 2 : 12), big ? 18 : 12);
        ctx.fillStyle = '#ffffff'; ctx.fillText(shop, x + bw / 2, shopY - 4);
      }
      ctx.fillStyle = '#4f7683'; ctx.fillRect(x + 10, shopY + 8, bw - 20, 32);
      ctx.fillStyle = 'rgba(220, 248, 255, 0.55)';
      ctx.fillRect(x + 14, shopY + 12, bw * 0.38, 28); ctx.fillRect(x + bw * 0.58, shopY + 12, bw * 0.28, 28);
      if (style === 2) {   // mặt kính lớn, khung kim loại, không mái hiên
        ctx.fillStyle = 'rgba(170, 225, 245, .6)'; ctx.fillRect(x + 10, shopY + 7, bw - 20, 33);
        ctx.fillStyle = '#e6eef0'; for (let m = 0; m <= 4; m++) ctx.fillRect(x + 10 + m * (bw - 22) / 4, shopY + 7, 2, 33);
        return;
      }
      const sw = (bw - 8) / 8;
      for (let a = 0; a < 8; a++) {
        ctx.fillStyle = a % 2 ? '#fff8ea' : awnings[(k + Math.abs(n)) % awnings.length];
        ctx.fillRect(x + 4 + a * sw, shopY + 2, sw + 0.5, 9);
        ctx.beginPath(); ctx.arc(x + 4 + a * sw + sw / 2, shopY + 11, sw / 2, 0, Math.PI); ctx.fill();
      }
      if (style === 0) {   // biển vẫy dọc
        const top = by + 8, len = Math.max(34, Math.min(76, shopY - 6 - top));
        ctx.fillStyle = '#c0392b'; roundedRect(x - 5, top, 14, len, 3); ctx.fill();
        ctx.save(); ctx.translate(x + 2, top + len / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#fff6c8'; ctx.fillText(shop, 0, 0, len - 5); ctx.restore();
      }
    });

    // Lớp sương nhẹ để phố lùi ra sau, vật cản và nhân vật nổi bật hơn
    ctx.fillStyle = 'rgba(232, 246, 248, 0.30)';   // [CITY-CONTRAST] 0.18 → 0.30
    ctx.fillRect(0, 0, width, groundY);

    // --- Cột điện + dây võng (0.55) ---
    const poleTop = groundY - Math.min(150, groundY * 0.55);
    layer(0.55, 190, (x) => {
      const px = x + 88;
      ctx.fillStyle = '#6b6259'; ctx.fillRect(px - 2.5, poleTop, 5, groundY - poleTop);
      ctx.fillRect(px - 11, poleTop + 5, 22, 3); ctx.fillRect(px - 8, poleTop + 14, 16, 2.5);
      ctx.strokeStyle = 'rgba(35, 40, 45, .55)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (const [dx, dy, sag] of [[-10, 5, 15], [10, 5, 21], [0, 15, 26]]) {
        ctx.moveTo(px + dx, poleTop + dy); ctx.quadraticCurveTo(px + dx + 95, poleTop + dy + sag, px + dx + 190, poleTop + dy);
      }
      ctx.stroke();
    });

    // --- Cây xanh & đèn đường (0.55) ---
    layer(0.55, 190, (x) => {
      const tx = x + 40;
      ctx.fillStyle = '#7d5a43'; ctx.fillRect(tx - 3, groundY - 30, 6, 30);
      ctx.fillStyle = '#4f9a5c';
      ctx.beginPath(); ctx.arc(tx, groundY - 43, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6dbb6a';
      ctx.beginPath(); ctx.arc(tx - 5, groundY - 49, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9aa5a8'; ctx.fillRect(tx - 9, groundY - 5, 18, 5);   // bồn cây

      const lx = x + 135;
      ctx.fillStyle = '#4c626b';
      ctx.fillRect(lx - 1.5, groundY - 82, 3, 82);
      ctx.fillRect(lx - 1.5, groundY - 82, 17, 2.5);
      ctx.fillStyle = '#fff2b3'; roundedRect(lx + 10, groundY - 80, 10, 5, 2.5); ctx.fill();
    });

    // --- Vỉa hè & mặt đường nhựa (1.0) ---
    ctx.fillStyle = '#434e54'; ctx.fillRect(0, groundY, width, height - groundY);   // [CITY-CONTRAST] #59666d → #434e54
    ctx.fillStyle = '#cfd8d6'; ctx.fillRect(0, groundY, width, 6);
    ctx.fillStyle = '#6f7f84'; ctx.fillRect(0, groundY + 6, width, 3);
    const offset = (state === 'running' ? worldDistance : worldTime * 8) % 80;
    ctx.fillStyle = '#aebbb9';
    for (let x = -offset; x < width + 80; x += 40) ctx.fillRect(x, groundY, 1.5, 6);
    ctx.fillStyle = '#f8f1c6';
    for (let x = -offset; x < width + 50; x += 80) ctx.fillRect(x, groundY + 19, 38, 3);
  }

  // ===== [GĐ1] NIGHT CITY: nền =====
  const nightHash = (n) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
  function drawNightCityBackground() {
    const sky = bgLinear('nightSky', 0, 0, 0, groundY, [[0, '#050816'], [0.6, '#10183a'], [1, '#2a2b5c']]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);

    // Sao nhấp nháy
    ctx.fillStyle = '#fffbe8';
    const starN = gfxQuality === 'low' ? 0 : gfxQuality === 'medium' ? 19 : 38;   // [GFX]
    for (let i = 0; i < starN; i++) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(worldTime * (1 + nightHash(i + 7) * 2) + i));
      ctx.globalAlpha = 0.25 + 0.6 * tw;
      const s = i % 5 === 0 ? 2 : 1.4;
      ctx.fillRect(nightHash(i + 1) * width, nightHash(i + 101) * groundY * 0.55, s, s);
    }
    ctx.globalAlpha = 1;

    // Trăng + quầng sáng
    const mx = width * 0.82, my = height * 0.17, mr = Math.min(26, height * 0.09);
    const halo = bgRadial('nightHalo', mx, my, mr * 0.6, mx, my, mr * 3, [[0, 'rgba(210,225,255,.35)'], [1, 'rgba(210,225,255,0)']]);
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8efff'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

    // 2 lớp tòa nhà: xa (tối) + gần (bật đèn cửa sổ vàng)
    const layers = [
      { period: 170, par: 0.10, col: '#0d1230', win: false, hMin: 0.26, hRange: 0.16, wBase: 80 },
      { period: 210, par: 0.22, col: '#1a2048', win: true,  hMin: 0.30, hRange: 0.22, wBase: 105 }
    ];
    layers.forEach((L, li) => {
      const off = state === 'running' ? worldDistance * L.par : worldTime * 25 * (L.par / 0.22);
      const base = Math.floor(off / L.period), sc = off - base * L.period;
      for (let i = -1; i < Math.ceil(width / L.period) + 2; i++) {
        const id = base + i + li * 1000;
        const x = i * L.period - sc;
        const bw = L.wBase + nightHash(id) * 40;
        const bh = height * (L.hMin + nightHash(id + 0.5) * L.hRange);
        const by = groundY - bh;
        ctx.fillStyle = L.col; roundedRect(x, by, bw, bh, 4); ctx.fill();
        if (!L.win || gfxQuality === 'low') continue;   // [GFX] low: tắt cửa sổ
        for (let wy = by + 14, row = 0; wy < groundY - 18; wy += 22, row++) {
          for (let wx = x + 12, col = 0; wx < x + bw - 10; wx += 20, col++) {
            const h = nightHash(id * 31 + col * 7 + row * 13);
            ctx.fillStyle = h < 0.5 ? '#ffd35a' : (h < 0.62 ? '#ffe9a6' : '#1d2550');
            ctx.fillRect(wx, wy, 9, 11);
          }
        }
      }
    });

    // Mặt đường tối + vạch kẻ mờ
    ctx.fillStyle = '#141829'; ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = '#3b4468'; ctx.fillRect(0, groundY, width, 3);
    ctx.fillStyle = '#8a8560';
    const goff = state === 'running' ? worldDistance : worldTime * 8;
    const dOff = goff % 80;
    for (let x = -dOff; x < width + 50; x += 80) ctx.fillRect(x, groundY + 18, 38, 3);

    // Cột đèn đường + quầng sáng
    const lampGap = 260, lb = Math.floor(goff / lampGap), ls = goff - lb * lampGap;
    for (let i = -1; i < Math.ceil(width / lampGap) + 2; i++) {
      const lx = i * lampGap - ls + 40;
      ctx.fillStyle = '#2b3150'; ctx.fillRect(lx, groundY - 64, 3, 64); ctx.fillRect(lx, groundY - 64, 14, 3);
      const g = bgRadial('nightLamp', 0, 0, 2, 0, 0, 62, [[0, 'rgba(255,214,110,.55)'], [1, 'rgba(255,214,110,0)']]);   // [PERF] cache, tịnh tiến thay vì dựng lại
      ctx.save(); ctx.translate(lx + 13, groundY - 60);
      ctx.fillStyle = g; ctx.fillRect(-63, -62, 126, 126);
      ctx.restore();
    }
  }

  // ===== [GĐ2] MAP LÀNG QUÊ: nền, sông lớn, cây dừa =====
  function drawPalmTrunk(x, baseY, topY, lean, lw = 6) {
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.quadraticCurveTo(x + lean * 0.4, (baseY + topY) / 2, x + lean, topY); ctx.stroke();
    ctx.strokeStyle = 'rgba(60, 35, 15, .45)'; ctx.lineWidth = 1.5;   // vân thân
    for (let t = 0.2; t < 1; t += 0.2) {
      const py = baseY + (topY - baseY) * t, px = x + lean * t * t;
      ctx.beginPath(); ctx.moveTo(px - 3, py); ctx.lineTo(px + 3, py); ctx.stroke();
    }
  }
  function drawPalmFronds(cx, cy, s, sway) {
    for (let i = 0; i < 6; i++) {                        // 6 tàu lá quạt đều quanh ngọn
      const a = -Math.PI * 0.95 + i * (Math.PI * 1.9 / 5) + sway;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.fillStyle = i % 2 ? '#2f8f3d' : '#3fa84e';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22 * s, -10 * s, 46 * s, 8 * s);
      ctx.quadraticCurveTo(22 * s, -2 * s, 0, 4 * s); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  function drawFarPalm(x, baseY) {
    const top = baseY - 62;
    drawPalmTrunk(x, baseY, top, 8, 3);
    drawPalmFronds(x + 8, top, 0.55, 0);
  }
  function drawThatchHouse(x, baseY, w) {               // nhà lá: vách gỗ + mái lá
    const h = w * 0.55;
    ctx.fillStyle = '#8c6a45'; ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = '#c9a25b';
    ctx.beginPath(); ctx.moveTo(x - 8, baseY - h); ctx.lineTo(x + w / 2, baseY - h - w * 0.45); ctx.lineTo(x + w + 8, baseY - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3420'; ctx.fillRect(x + w * 0.4, baseY - h * 0.5, w * 0.2, h * 0.5);
  }
  function drawMonkeyBridge(x, y) {                     // cầu khỉ bắc qua rạch nhỏ (trang trí)
    ctx.fillStyle = '#6cc3d9'; ctx.fillRect(x - 46, y - 8, 92, 6);
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 40, y - 2); ctx.quadraticCurveTo(x, y - 30, x + 40, y - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 40, y - 12); ctx.quadraticCurveTo(x, y - 40, x + 40, y - 12); ctx.stroke();
  }
  function drawVillageBackground() {
    const sky = bgLinear('villageSky', 0, 0, 0, groundY, [[0, '#9fdcf2'], [0.7, '#e6f7fb'], [1, '#f3f8e4']]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(255, 239, 160, .75)';
    ctx.beginPath(); ctx.arc(width * 0.8, height * 0.16, Math.min(28, height * 0.09), 0, Math.PI * 2); ctx.fill();
    clouds.forEach(c => drawCloud(c.x, c.y, c.scale * 0.9));

    // Cánh đồng lúa lớp xa: xanh xen vàng
    const fieldTop = groundY - 58;
    ctx.fillStyle = '#9bc85a'; ctx.fillRect(0, fieldTop, width, groundY - fieldTop);
    for (let y = fieldTop + 4, i = 0; y < groundY; y += 9, i++) {
      ctx.fillStyle = i % 2 ? '#e4c35a' : '#7fb446';
      ctx.fillRect(0, y, width, 5);
    }

    // Lớp parallax: nhà lá, dừa xa, cầu khỉ
    const period = 230, off = state === 'running' ? worldDistance * 0.25 : worldTime * 12;
    const base = Math.floor(off / period), sc = off - base * period;
    for (let i = -1; i < Math.ceil(width / period) + 2; i++) {
      const x = i * period - sc, id = base + i;
      if (nightHash(id * 3 + 1) < 0.6) drawThatchHouse(x + 30, groundY, 40 + nightHash(id + 5) * 14);
      drawFarPalm(x + 140 + nightHash(id + 9) * 30, groundY);
      if (nightHash(id * 7 + 2) < 0.35) drawMonkeyBridge(x + 190, groundY - 4);
    }

    // Đường đất làng quê
    ctx.fillStyle = '#c8a46b'; ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = '#8a6a45'; ctx.fillRect(0, groundY, width, 3);
    ctx.fillStyle = 'rgba(120, 85, 45, .35)';
    const doff = state === 'running' ? worldDistance % 80 : (worldTime * 8) % 80;
    for (let x = -doff; x < width + 50; x += 80) ctx.fillRect(x, groundY + 18, 30, 2);
  }

  // Sông lớn: vẽ nước + bờ đất + gờ gỗ hai mép; khi đã ∫ f(x)dx lấp thì thành đường đất
  function drawVillageRiver(pit) {
    const { x, w } = pit, y = groundY, h = height - groundY;
    if (pit.filled) {
      ctx.fillStyle = '#c8a46b'; ctx.fillRect(x - 1, y, w + 2, h);
      const cols = Math.max(4, Math.floor(w / 14)), bw = w / cols;
      ctx.fillStyle = 'rgba(25, 211, 197, .38)';
      for (let i = 0; i < cols; i++) {
        const bh = 8 + 7 * Math.abs(Math.sin(i * 0.9 + worldTime * 3));
        ctx.fillRect(x + i * bw + 1, y, bw - 2, bh);
      }
      ctx.fillStyle = '#8a6a45'; ctx.fillRect(x - 1, y, w + 2, 3);
      return;
    }
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#6fcbe0'); g.addColorStop(1, '#2a7fa0');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, .5)'; ctx.lineWidth = 2;   // sóng nước
    for (let row = 0; row < 3; row++) {
      const wy = y + 8 + row * 14;
      ctx.beginPath();
      for (let px = x + 6; px <= x + w - 6; px += 6) {
        const yy = wy + Math.sin(px * 0.16 + worldTime * 3.5 + row * 1.3) * 2;
        if (px === x + 6) ctx.moveTo(px, yy); else ctx.lineTo(px, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 8, y, 8, 8); ctx.fillRect(x + w, y, 8, 8);   // bờ đất
    ctx.fillStyle = '#6fae3e'; ctx.fillRect(x - 8, y - 2, 8, 3); ctx.fillRect(x + w, y - 2, 8, 3);   // cỏ mép bờ
    ctx.fillStyle = '#6b4226';                                                                    // gờ gỗ cọc
    ctx.fillRect(x - 6, y - 10, 4, 12); ctx.fillRect(x + w + 2, y - 10, 4, 12);
    if (pit.hasBridge) drawVillageBridge(pit);
  }

  // Cầu Khỉ bắc ngang sông. Chắc: tre vàng tươi + tay vịn đầy đủ. Mục: tre sẫm, thiếu một đoạn tay vịn, nứt chữ V giữa cầu.
  // Khi gãy (bridgeBroken): 2 nhịp cầu gập quanh hai đầu bờ, chúc xuống nước theo breakAnim 0→1.
  function drawVillageBridgePart(pit, a, b, flip) {
    const w = pit.w, safe = pit.bridgeSafe;
    const deck = safe ? '#e8c34a' : '#6a5532', deckHi = safe ? '#f6dc7a' : '#7d673e', node = safe ? '#b88f22' : '#3d2f19', rail = safe ? '#d2a92e' : '#5a4628';
    const X = (r) => (flip ? w - r : r);
    const seg = (r0, r1, yy, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(r0), yy); ctx.lineTo(X(r1), yy); ctx.stroke(); };
    const missA = w * 0.58, missB = w * 0.84;   // đoạn tay vịn bị thiếu của cầu mục
    // chân cầu chữ A cắm xuống nước
    const posts = [0, 0.25, 0.5, 0.75, 1].map(k => k * w).filter(r => r >= a - 0.5 && r <= b + 0.5);
    ctx.lineCap = 'round';
    posts.forEach(r => {
      ctx.strokeStyle = rail; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(X(r), 0); ctx.lineTo(X(r - 7), 16); ctx.moveTo(X(r), 0); ctx.lineTo(X(r + 7), 16); ctx.stroke();
      if (safe || r < missA - 4 || r > missB + 4) { ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(X(r), -3); ctx.lineTo(X(r), -26); ctx.stroke(); }
    });
    // tay vịn (cầu mục thiếu một đoạn)
    const rails = (yy, lw) => {
      if (safe) { seg(a, b, yy, lw, rail); return; }
      if (a < missA) seg(a, Math.min(b, missA), yy, lw, rail);
      if (b > missB) seg(Math.max(a, missB), b, yy, lw, rail);
    };
    rails(-26, 2.4); rails(-15, 1.4);
    // sàn tre
    ctx.lineCap = 'butt';
    ctx.strokeStyle = deck; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X(a), -2); ctx.lineTo(X(b), -2); ctx.stroke();
    ctx.strokeStyle = deckHi; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(a), -4); ctx.lineTo(X(b), -4); ctx.stroke();
    ctx.strokeStyle = node; ctx.lineWidth = 1.2;
    for (let r = Math.ceil(a / 13) * 13; r <= b; r += 13) { ctx.beginPath(); ctx.moveTo(X(r), -5); ctx.lineTo(X(r), 1); ctx.stroke(); }   // đốt tre
  }
  function drawVillageBridge(pit) {
    const { x, w } = pit, y = groundY, safe = pit.bridgeSafe;
    ctx.save();
    if (pit.bridgeBroken) {
      const t = pit.breakAnim, ang = 1.05 * (1 - Math.pow(1 - t, 3));
      ctx.save(); ctx.translate(x - 8, y); ctx.rotate(ang); ctx.translate(8, 0);
      drawVillageBridgePart(pit, -8, w * 0.5, false);
      ctx.restore();
      ctx.save(); ctx.translate(x + w + 8, y); ctx.scale(-1, 1); ctx.rotate(ang); ctx.translate(8, 0);
      drawVillageBridgePart(pit, -8, w * 0.5, false);
      ctx.restore();
      // mảnh tre văng nhẹ + bọt nước chỗ gãy
      if (t < 1) {
        ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - t)) + ')';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + w * 0.5 + (i - 1.5) * 9, y + 16 + 36 * t - 10 * Math.sin(t * 3.1 + i), 3 - t * 1.5, 0, Math.PI * 2); ctx.fill(); }
      }
    } else {
      ctx.save(); ctx.translate(x, y);
      drawVillageBridgePart(pit, -8, w + 8, false);
      if (!safe) {   // vết nứt chữ V ở giữa cầu
        const cx = w * 0.5;
        ctx.fillStyle = '#241a0b';
        ctx.beginPath(); ctx.moveTo(cx - 8, -5); ctx.lineTo(cx, 2); ctx.lineTo(cx + 8, -5); ctx.lineTo(cx + 3, -5); ctx.lineTo(cx, -1); ctx.lineTo(cx - 3, -5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#241a0b'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cx - 12, -2); ctx.lineTo(cx - 6, -1); ctx.moveTo(cx + 12, -2); ctx.lineTo(cx + 6, 0); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawVillageDecor() {
    villageDecor.forEach(d => {
      if (d.x < -160 || d.x > width + 160) return;
      ctx.fillStyle = 'rgba(40, 78, 42, .12)';
      ctx.beginPath(); ctx.ellipse(d.x, groundY + 2, 22 * d.s, 3, 0, 0, Math.PI * 2); ctx.fill();
      drawPalmTrunk(d.x, groundY + 2, d.top, d.lean, 6);
      if (d.crown) drawPalmFronds(d.x + d.lean, d.top, d.s, Math.sin(worldTime * 1.6 + d.phase) * 0.08);
    });
  }

  // Cây dừa có chùm: tán là vật cản (va chạm theo checkCollision), chùm dừa vàng/xanh treo dưới tán
  function drawCoconutCanopy(o) {
    const cx = o.x + o.w / 2, cy = o.y + o.h * 0.35, s = o.w / 84;
    drawPalmFronds(cx, cy, s, Math.sin(worldTime * 1.6) * 0.06);
    [[-0.26, 0.45], [0, 0.78], [0.24, 0.5]].forEach(([fx, fy], i) => {
      ctx.fillStyle = i % 2 ? '#8fc04a' : '#e8c53a';          // dừa xanh / dừa vàng
      ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(o.x + o.w * (0.5 + fx), o.y + o.h * fy + 6, 6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }

  // ===== [GĐ3-A2] Tán dừa bị phá → xóa luôn thân trong villageDecor =====
  function unlinkCoconutDecor(o) {
    if (o.type !== 'coconutTree' || !o.decorRef) return;
    if (o.knockedByTrieu || o.knockedByTan || o.knockedByOngHai || o.knockedByQuang || o.knockedByDuongTao ||
        o.destroyedByNinja || o.destroyedByLightning || o.ghostCleared || o.convertedByPhat || o.shatteredByRyomen || o.knockedByNguyen || o.knockedBySuperTien) {
      o.decorRef.dead = true;
    }
  }

  // ===== [GĐ3-B1] Xe máy cày nông thôn: đầu hướng trái, bánh sau to có gai ở phải =====
  function drawTractor(o) {
    const { x, y, w, h } = o;
    const rBig = h * 0.34, rSmall = h * 0.2;
    const bigX = x + w * 0.76, bigY = y + h - rBig;
    const smX = x + w * 0.18, smY = y + h - rSmall;
    ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(bigX, bigY, rBig, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a8f96';
    for (let i = 0; i < 8; i++) {
      const a = worldTime * 6 + i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(bigX + Math.cos(a) * rBig * 0.7, bigY + Math.sin(a) * rBig * 0.7);
      ctx.lineTo(bigX + Math.cos(a) * (rBig + 3), bigY + Math.sin(a) * (rBig + 3));
      ctx.lineTo(bigX + Math.cos(a + 0.15) * rBig * 0.7, bigY + Math.sin(a + 0.15) * rBig * 0.7);
      ctx.fill();
    }
    ctx.fillStyle = '#c9ced4'; ctx.beginPath(); ctx.arc(bigX, bigY, rBig * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(smX, smY, rSmall, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9ced4'; ctx.beginPath(); ctx.arc(smX, smY, rSmall * 0.4, 0, Math.PI * 2); ctx.fill();
    roundedRect(x + w * 0.14, y + h * 0.5, w * 0.8, h * 0.26, 4); ctx.fillStyle = '#d64b3a'; ctx.fill();
    roundedRect(x + w * 0.12, y + h * 0.28, w * 0.3, h * 0.3, 4); ctx.fillStyle = '#c0392b'; ctx.fill();
    roundedRect(x + w * 0.4, y, w * 0.4, h * 0.56, 5); ctx.fillStyle = '#2f6fb5'; ctx.fill();
    ctx.fillStyle = '#bfe8ff'; ctx.fillRect(x + w * 0.46, y + h * 0.1, w * 0.28, h * 0.2);
    ctx.fillStyle = '#4a4f55'; ctx.fillRect(x + w * 0.2, y + h * 0.02, w * 0.05, h * 0.4);
    for (let i = 0; i < 3; i++) {
      const t = (worldTime * 0.8 + i / 3) % 1;
      ctx.globalAlpha = (1 - t) * 0.45;
      ctx.fillStyle = '#e9e9e9';
      ctx.beginPath(); ctx.arc(x + w * 0.225 + t * 8, y + h * 0.02 - t * 36, 4 + t * 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ===== Đống rơm vàng: khối vòm, rơm sọc, dây buộc, sào tre cắm đỉnh =====
  function drawHaystack(o) {
    const { x, y, w, h } = o, cx = x + w / 2, base = y + h;
    ctx.save();
    ctx.fillStyle = 'rgba(40, 78, 42, .14)';
    ctx.beginPath(); ctx.ellipse(cx, base + 1, w * 0.58, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a2b'; ctx.lineWidth = 3; ctx.lineCap = 'round';   // sào tre
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.1); ctx.lineTo(cx + 1.5, y - 22); ctx.stroke();
    ctx.strokeStyle = '#d8b24a'; ctx.lineWidth = 2;                           // chùm rơm trên đầu sào
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx + 1.5, y - 20); ctx.lineTo(cx + 1.5 + i * 5, y - 28); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x, base);
    ctx.bezierCurveTo(x - 2, y + h * 0.42, x + w * 0.2, y, cx, y);
    ctx.bezierCurveTo(x + w * 0.8, y, x + w + 2, y + h * 0.42, x + w, base);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, base);
    g.addColorStop(0, '#f2d36a'); g.addColorStop(1, '#d9aa3a');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#a97a1f'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); ctx.clip();                                                   // sọc rơm trong vòm
    ctx.strokeStyle = 'rgba(160, 112, 24, .55)'; ctx.lineWidth = 1.3;
    for (let i = 0; i < 9; i++) {
      const sx = x + w * (0.06 + i * 0.11);
      ctx.beginPath(); ctx.moveTo(sx, base); ctx.lineTo(sx + (i % 2 ? 6 : -6) + (cx - sx) * 0.25, y + h * (0.16 + 0.07 * (i % 3))); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 240, 170, .6)'; ctx.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) { const sx = x + w * (0.12 + i * 0.15); ctx.beginPath(); ctx.moveTo(sx, y + h * 0.5); ctx.lineTo(sx + 7, y + h * 0.38); ctx.stroke(); }
    ctx.strokeStyle = '#8c5a22'; ctx.lineWidth = 3;                           // dây buộc
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.62); ctx.quadraticCurveTo(cx, y + h * 0.74, x + w, y + h * 0.62); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // ===== Cò trắng bay ngang: đầu + mỏ hướng trái, cánh vỗ nhịp nhàng, chân duỗi ra sau =====
  function drawStork(o) {
    const { x, y, w, h } = o, t = worldTime * 9 + (o.phase || 0);
    const flap = Math.sin(t), bob = Math.sin(worldTime * 4 + (o.phase || 0)) * 2;
    ctx.save();
    ctx.translate(0, bob);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bx = x + w * 0.6, by = y + h * 0.56;
    ctx.strokeStyle = '#e5864a'; ctx.lineWidth = 1.8;                         // chân duỗi ra sau
    ctx.beginPath(); ctx.moveTo(bx + w * 0.2, by + 2); ctx.lineTo(x + w + 14, by + 6); ctx.moveTo(bx + w * 0.17, by + 4); ctx.lineTo(x + w + 11, by + 11); ctx.stroke();
    const wing = (alpha, dx) => {                                             // cánh: chiếc cánh xa mờ hơn, lệch pha
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.translate(bx - w * 0.02 + dx, by - 4); ctx.rotate(-0.35 - flap * 0.85);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w * 0.1, -h * 0.62, w * 0.5, -h * 0.34); ctx.quadraticCurveTo(w * 0.28, -h * 0.12, 0, 0); ctx.closePath();
      ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#b9c3cc'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#2b3138';                                              // lông đuôi cánh đen
      ctx.beginPath(); ctx.moveTo(w * 0.34, -h * 0.3); ctx.lineTo(w * 0.5, -h * 0.34); ctx.lineTo(w * 0.38, -h * 0.2); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    wing(0.75, 5);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b9c3cc'; ctx.lineWidth = 1.2;   // thân
    ctx.beginPath(); ctx.ellipse(bx, by, w * 0.27, h * 0.2, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.2;                          // cổ dài cong
    ctx.beginPath(); ctx.moveTo(bx - w * 0.22, by - 2); ctx.quadraticCurveTo(x + w * 0.26, y + h * 0.7, x + w * 0.12, y + h * 0.4); ctx.stroke();
    ctx.strokeStyle = '#b9c3cc'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx - w * 0.22, by - 5); ctx.quadraticCurveTo(x + w * 0.26, y + h * 0.62, x + w * 0.12, y + h * 0.34); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b9c3cc'; ctx.lineWidth = 1;   // đầu + mỏ cam + mắt
    ctx.beginPath(); ctx.arc(x + w * 0.11, y + h * 0.38, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f08a24';
    ctx.beginPath(); ctx.moveTo(x + w * 0.11 - 3, y + h * 0.35); ctx.lineTo(x - 11, y + h * 0.42); ctx.lineTo(x + w * 0.11 - 3, y + h * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + w * 0.09, y + h * 0.36, 0.9, 0, Math.PI * 2); ctx.fill();
    wing(1, 0);
    ctx.restore();
  }

  // ===== [GĐ3-B2] Làn gió xuôi (+18%) / ngược (-18%). gameRand cho quyết định, vfxRandom cho hiệu ứng =====
  const windPower = () => (hardTier() === 2 ? 0.25 : hardTier() === 1 ? 0.22 : 0.18);
  const windMul = () => (windDir === 1 ? 1 + windPower() : windDir === -1 ? 1 - windPower() : 1);
  function updateWind(dt) {
    if (windDir === 0) {
      windCool -= dt;
      if (windCool <= 0) {
        const wantBack = window.gameRand() < 0.5;
        // An toàn: không bật gió ngược khi trên màn hình còn Sông lớn (khi đó đổi sang gió xuôi)
        if (wantBack && waterPits.length === 0) { windDir = -1; showToast(`💨 GIÓ NGƯỢC! Tốc độ giảm -${Math.round(windPower() * 100)}%`); }
        else { windDir = 1; showToast(`🍃 GIÓ XUÔI! Tốc độ tăng +${Math.round(windPower() * 100)}%`); }
        windTimer = 3.5 + window.gameRand();                      // 3.5–4.5s
      }
    } else {
      windTimer -= dt;
      if (windTimer <= 0) { windDir = 0; windCool = (hardTier() === 2 ? 5 + 3 * window.gameRand() : hardTier() === 1 ? 6 + 3 * window.gameRand() : 8 + 4 * window.gameRand()); }   // nghỉ 8–12s (30k: 6–9s · 50k: 5–8s)
    }
    if (windDir !== 0 && vfxRandom(0, 1) < 0.35) {
      windStreaks.push({
        x: windDir === 1 ? width + 20 : -40,
        y: vfxRandom(30, groundY - 30),
        len: vfxRandom(60, 140),
        vx: windDir === 1 ? -760 : 760,                           // xuôi: phải→trái · ngược: trái→phải
        life: 2
      });
    }
    windStreaks.forEach(st => { st.x += st.vx * dt; st.life -= dt; });
    windStreaks = windStreaks.filter(st => st.life > 0 && st.x > -200 && st.x < width + 200);
  }
  function drawWindStreaks() {
    if (!windStreaks.length) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2;
    windStreaks.forEach(st => {
      const tail = st.vx < 0 ? st.len : -st.len;
      ctx.strokeStyle = st.vx < 0 ? 'rgba(230, 250, 255, .75)' : 'rgba(255, 248, 224, .7)';
      ctx.globalAlpha = Math.max(0, Math.min(1, st.life));
      ctx.beginPath(); ctx.moveTo(st.x, st.y);
      ctx.quadraticCurveTo(st.x + tail * 0.5, st.y - 6, st.x + tail, st.y); ctx.stroke();
    });
    ctx.restore();
  }

  // ===== [L4] SÒ NUI 7 MÀU: nhặt → bất tử cầu vồng =====
  function rainbowActive() { return state === 'running' && elapsedRun < rainbowUntil; }

  function updateRainbowItems(dt) {
    rainbowItems.forEach(it => { it.x -= speed * dt; });
    rainbowItems = rainbowItems.filter(it => it.x + it.w > -30);
    const px = player.x, py = player.y;
    rainbowItems = rainbowItems.filter(it => {
      const hit = px < it.x + it.w && px + player.width > it.x && py < it.y + it.h && py + player.height > it.y;
      if (hit) collectRainbow(it);
      return !hit;
    });
  }

  function collectRainbow(it) {
    achv.rainbowCount += 1;
    saveAchv();
    const until = elapsedRun + it.dur;
    if (until > rainbowUntil) rainbowUntil = until;             // chỉ cập nhật khi thời gian mới lớn hơn
    const left = Math.round(rainbowUntil - elapsedRun);
    showToast(`🌈 SÒ NUI 7 MÀU! Bất tử cầu vồng trong ${left}s!`);
    playTone(880, 0.14, 'triangle', 0.05);
    playTone(1320, 0.18, 'sine', 0.04);
    for (let i = 0; i < 3; i++) {                                 // hiệu ứng gọn nhẹ: 3 lần, mỗi lần 3 hạt
      burst(player.x + player.width * 0.5, player.y + player.height * 0.5, 3, false, `hsl(${i * 120},100%,65%)`);
    }
  }

  // Phát · hiệu ứng 2 (C₁₂H₂₂O₁₁): húc trúng vật cản là hất văng xoay tròn lên trời (như Sò Nui 7 Màu)
  function phatSugarKnock(o) {
    if (o.knockedByPhatSugar) return;
    o.knockedByPhatSugar = true;
    o.ignored = true;
    knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -470), spin: vfxRandom(-13, 13), angle: 0, life: 1.45, knocked: true });
    unlinkCoconutDecor(o);                                         // trúng tán dừa thì xóa luôn thân
    for (let i = 0; i < 3; i++) burst(o.x + o.w / 2, o.y + o.h / 2, 3, false, '#ffb02e');
    screenShake = Math.max(screenShake, 0.08);
  }

  function knockRainbow(o) {
    if (o.knockedByRainbow) return;
    o.knockedByRainbow = true;
    o.ignored = true;
    knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -470), spin: vfxRandom(-13, 13), angle: 0, life: 1.45, knocked: true });
    unlinkCoconutDecor(o);                                         // trúng tán dừa thì xóa luôn thân
    for (let i = 0; i < 3; i++) {                                  // hiệu ứng gọn nhẹ: 3 lần, mỗi lần 3 hạt
      burst(o.x + o.w / 2, o.y + o.h / 2, 3, false, `hsl(${i * 120},100%,65%)`);
    }
    screenShake = Math.max(screenShake, 0.08);
  }

  function drawRainbowSoNui(it) {
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
    const pulse = 1 + 0.12 * Math.sin(worldTime * 6 + it.phase);
    // Hào quang trắng-ấm phía sau
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
    glow.addColorStop(0, 'rgba(255,255,255,.55)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
    // [BAG] Ưu tiên ảnh cầu vồng dựng sẵn (soNuiRainbowSprite); chưa tải xong mới dùng fallback — KHÔNG dùng ctx.filter
    const drawFit = (img) => {
      const ratio = img.naturalWidth / img.naturalHeight;
      let dh = it.h * pulse, dw = dh * ratio;
      if (dw > it.w * pulse) { dw = it.w * pulse; dh = dw / ratio; }
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      return Math.max(dw, dh);
    };
    if (soNuiRainbowSprite.complete && soNuiRainbowSprite.naturalWidth > 0) {
      drawFit(soNuiRainbowSprite);
    } else if (soNuiSprite.complete && soNuiSprite.naturalWidth > 0) {
      const big = drawFit(soNuiSprite);   // fallback 1: ảnh gốc + quầng cầu vồng xoay màu ('lighter', tự save/restore)
      const hue = (worldTime * 120) % 360;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, big * 0.6);
      rg.addColorStop(0, `hsla(${hue},100%,60%,.5)`); rg.addColorStop(1, `hsla(${(hue + 60) % 360},100%,60%,0)`);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, big * 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = `hsl(${(worldTime * 120) % 360},100%,62%)`;   // dự phòng khi chưa tải ảnh nào
      roundedRect(cx - it.w / 2, cy - it.h / 2, it.w, it.h, 6); ctx.fill();
    }
    // Lấp lánh quanh item
    for (let i = 0; i < 4; i++) {
      const a = worldTime * 2 + i * 1.57 + it.phase;
      ctx.fillStyle = `hsla(${(worldTime * 120 + i * 90) % 360},100%,80%,0.9)`;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 22, cy + Math.sin(a) * 18, 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawRainbowAura() {
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {                                  // 3 vòng hào quang đổi màu theo thời gian
      ctx.strokeStyle = `hsla(${(i * 120 + worldTime * 200) % 360},100%,65%,.55)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 52 + i * 5 + Math.sin(worldTime * 8 + i) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {                                  // hạt bụi cầu vồng bay ngược về sau
      const t = (worldTime * 1.6 + i * 0.2) % 1;
      ctx.fillStyle = `hsla(${(i * 72 + worldTime * 200) % 360},100%,70%,${1 - t})`;
      ctx.beginPath(); ctx.arc(player.x - t * 40 + 10, cy + (i - 2) * 12, 3 * (1 - t) + 1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCloud(x, y, scale) {
    ctx.fillStyle = 'rgba(255, 255, 250, .75)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6 * scale, 22 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 10 * scale, y + 3 * scale, 10 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 5 * scale, y, 13 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCactus(x, y, w, h) {
    ctx.save(); ctx.translate(x, y); ctx.scale(w / 28, h / 48);
    ctx.fillStyle = '#398957';
    roundedRect(7, 7, 13, 41, 5); ctx.fill();
    roundedRect(0, 21, 9, 6, 3); ctx.fill();
    roundedRect(0, 15, 5, 12, 2); ctx.fill();
    roundedRect(18, 16, 10, 6, 3); ctx.fill();
    roundedRect(23, 8, 5, 14, 2); ctx.fill();
    ctx.fillStyle = '#80bd73';
    ctx.fillRect(10, 11, 2, 30); ctx.fillRect(3, 18, 1.5, 5); ctx.fillRect(25, 10, 1.5, 7);
    ctx.restore();
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // ===== [GĐ1] NIGHT CITY: vật cản & hiệu ứng =====
  function drawSoNuiShell(cx, cy, rx, ry, t) {
    ctx.fillStyle = ['#f2b441', '#e9a233', '#f7c35a'][t];
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b9731f'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = '#c98424';                                   // đường xoắn của vỏ sò
    ctx.beginPath(); ctx.arc(cx + rx * 0.15, cy, ry * 0.55, Math.PI * 0.2, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,225,130,.75)';                       // điểm sáng giòn
    ctx.beginPath(); ctx.ellipse(cx - rx * 0.3, cy - ry * 0.4, rx * 0.28, ry * 0.18, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  function drawSoNui(o) {
    if (!o.knocked) {                                              // bóng đổ nhẹ dưới chân bịch
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h + 2, o.w * 0.6, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    const singleW = o.isDouble ? (o.singleW || (o.w - 4) / 2) : o.w;
    const bagCount = o.isDouble ? 2 : 1;
    for (let i = 0; i < bagCount; i++) {
      const bagX = o.x + i * (singleW + 4);
      if (soNuiSprite.complete && soNuiSprite.naturalWidth > 0) {
        ctx.drawImage(soNuiSprite, bagX, o.y, singleW, o.h);
      } else {
        roundedRect(bagX, o.y, singleW, o.h, 6);                  // dự phòng khi chưa tải ảnh
        ctx.fillStyle = '#7cc04a'; ctx.fill();
        ctx.fillStyle = '#f5c542'; ctx.fillRect(bagX, o.y + o.h * 0.35, singleW, o.h * 0.3);
      }
    }
  }
  function drawNightBusFx(o) {
    const waiting = o.wait > 0;
    const fy = o.y + o.h * 0.68, len = waiting ? 90 : 250;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, width, groundY + 4); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(o.x, 0, o.x - len, 0);      // chùm đèn pha vàng rọi phía trước (bên trái)
    g.addColorStop(0, waiting ? 'rgba(255,225,120,.28)' : 'rgba(255,230,120,.6)');
    g.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(o.x, fy - 4); ctx.lineTo(o.x - len, fy - o.h * 0.45);
    ctx.lineTo(o.x - len, fy + o.h * 0.45); ctx.lineTo(o.x, fy + 4); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (waiting && Math.floor(worldTime * 10) % 2 === 0) {         // dấu "!" đỏ nhấp nháy
      const cx = o.x + o.w / 2, cy = o.y - 24;
      ctx.save();
      ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', cx, cy + 1);
      ctx.restore();
    }
  }
  function drawNightCanTrail(o) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const x0 = o.x + o.w * 0.8, len = 120;
    [0.25, 0.5, 0.75].forEach((p, i) => {
      const y = o.y + o.h * p, l = len * (i === 1 ? 1 : 0.65);
      const g = ctx.createLinearGradient(x0, 0, x0 + l, 0);
      g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = g; ctx.fillRect(x0, y - 2, l, 4);
    });
    ctx.restore();
  }

  // [CITY] Dải sơn cảnh báo sọc chéo vàng-đen (dùng chung cho giàn giáo / tường công trình)
  function drawHazardBand(x, y, w, h, step = 10) {
    if (w <= 0 || h <= 0) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#f5c518'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1d1d1f';
    ctx.beginPath();
    for (let sx = x - h; sx < x + w + h; sx += step * 2) {
      ctx.moveTo(sx, y + h); ctx.lineTo(sx + h, y); ctx.lineTo(sx + h + step, y); ctx.lineTo(sx + step, y + h); ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }
  function drawRivet(x, y, r = 1.6) {
    if (gfxQuality === 'low') return;   // [GFX] bỏ đinh tán
    ctx.fillStyle = '#4b555c'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - r * 0.5, y - r * 0.6, r * 0.6, r * 0.6);
  }

  // [CITY] Thùng hàng công nghiệp: khung gỗ dày + bóng đổ nội khối, nan ngang, giằng chéo X, ốp góc kim loại + đinh tán
  function drawCrate(obstacle) {
    const { x, y, w, h } = obstacle;
    const t = Math.max(4, Math.min(w, h) * 0.13);
    const hc = cityMode && !cityNight;   // [CITY-CONTRAST] bảng màu tương phản cao riêng cho City ban ngày
    ctx.save();
    ctx.fillStyle = hc ? 'rgba(15, 20, 25, 0.42)' : 'rgba(30, 20, 10, .22)';   // bóng sát đất
    ctx.fillRect(x + 3, y + h - 1, w - 2, 3);
    ctx.fillStyle = hc ? '#733e16' : '#9a5f2e'; roundedRect(x, y, w, h, 3); ctx.fill();            // khung ngoài
    const ix = x + t, iy = y + t, iw = w - t * 2, ih = h - t * 2;
    ctx.fillStyle = hc ? '#e5a358' : '#c98a4b'; ctx.fillRect(ix, iy, iw, ih);                     // ruột thùng
    ctx.strokeStyle = hc ? '#9c5d27' : '#8a5428'; ctx.lineWidth = 1.2;                            // nan gỗ ngang
    const slats = Math.max(2, Math.round(ih / 9));
    for (let k = 1; k < slats; k++) { const sy = iy + ih * k / slats; ctx.beginPath(); ctx.moveTo(ix, sy); ctx.lineTo(ix + iw, sy); ctx.stroke(); }
    ctx.fillStyle = 'rgba(60, 30, 10, .35)';                                     // bóng đổ nội khối
    ctx.fillRect(ix, iy, iw, 3); ctx.fillRect(ix, iy, 3, ih);
    ctx.lineCap = 'round';                                                       // giằng chéo X
    ctx.strokeStyle = hc ? '#633512' : '#7c4a22'; ctx.lineWidth = Math.max(3, t * 0.8);
    ctx.beginPath(); ctx.moveTo(ix + 2, iy + 2); ctx.lineTo(ix + iw - 2, iy + ih - 2); ctx.moveTo(ix + iw - 2, iy + 2); ctx.lineTo(ix + 2, iy + ih - 2); ctx.stroke();
    ctx.strokeStyle = hc ? '#ffd08a' : '#e2a866'; ctx.lineWidth = Math.max(1.4, t * 0.32);
    ctx.beginPath(); ctx.moveTo(ix + 2, iy + 2); ctx.lineTo(ix + iw - 2, iy + ih - 2); ctx.moveTo(ix + iw - 2, iy + 2); ctx.lineTo(ix + 2, iy + ih - 2); ctx.stroke();
    if (!hc) {
      ctx.fillStyle = 'rgba(255, 220, 160, .45)';                                  // vân sáng mép trên khung
      ctx.fillRect(x + 2, y + 1.5, w - 4, 1.6);
    }
    ctx.strokeStyle = hc ? '#2d1807' : '#5e3818'; ctx.lineWidth = hc ? 2 : 1.6; roundedRect(x, y, w, h, 3); ctx.stroke();   // viền ngoài đậm
    if (hc) {
      ctx.fillStyle = 'rgba(255, 238, 190, 0.7)';                                  // viền sáng cạnh trên (vẽ sau viền tối)
      ctx.fillRect(x + 3, y + 1.4, w - 6, 1.8);
    }
    const c = Math.max(7, t * 1.7);                                              // ốp góc kim loại chữ L
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([cx, cy, dx, dy]) => {
      ctx.fillStyle = hc ? '#5c666e' : '#7f8a91';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * c, cy); ctx.lineTo(cx + dx * c, cy + dy * t * 0.7); ctx.lineTo(cx + dx * t * 0.7, cy + dy * t * 0.7); ctx.lineTo(cx + dx * t * 0.7, cy + dy * c); ctx.lineTo(cx, cy + dy * c); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hc ? '#262b30' : '#4f585e'; ctx.lineWidth = 1; ctx.stroke();
      drawRivet(cx + dx * t * 0.45, cy + dy * t * 0.45, 1.5);
    });
    ctx.restore();
  }

  // =====================================================================
  // [SCHOOL] VẼ MAP TRƯỜNG HỌC
  // =====================================================================
  function drawSchoolFlag(px, baseY, poleH) {
    const top = baseY - poleH, fw = 38, fh = 25;
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(px - 1.5, top - 4, 3, poleH + 4);
    ctx.fillStyle = '#d6b23a'; ctx.beginPath(); ctx.arc(px, top - 5, 3, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < fw; i += 2) {
      const wave = Math.sin(worldTime * 4.2 + i * 0.22) * 2.4 * (i / fw);
      ctx.fillStyle = '#da251d'; ctx.fillRect(px + 1.5 + i, top + wave, 2.2, fh);
    }
    // sao vàng năm cánh
    const cx = px + 1.5 + fw / 2, cy = top + fh / 2 + Math.sin(worldTime * 4.2 + fw * 0.11) * 1.2, R = 7.5, r = 3;
    ctx.fillStyle = '#ffde00'; ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r : R;
      const sx = cx + Math.cos(ang) * rad, sy = cy + Math.sin(ang) * rad;
      if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath(); ctx.fill();
  }

  // Dãy phòng học 2 tầng: tường vàng kem, mái ngói đỏ, cửa sổ xanh
  function drawSchoolBuilding(x, baseY, w, h) {
    const top = baseY - h, floorH = h / 2;
    ctx.fillStyle = '#f5e6b3'; ctx.fillRect(x, top, w, h);
    ctx.fillStyle = '#dcc680'; ctx.fillRect(x, top + floorH - 2, w, 4);          // sàn tầng 2
    ctx.fillStyle = '#cdb46d'; ctx.fillRect(x, baseY - 5, w, 5);                  // chân tường
    const cols = Math.max(2, Math.floor((w - 24) / 38)), gap = (w - 24) / cols;
    for (let f = 0; f < 2; f++) {
      const wy = top + f * floorH + floorH * 0.2;
      for (let i = 0; i < cols; i++) {
        const wx = x + 12 + i * gap + (gap - 22) / 2;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(wx - 2, wy - 2, 26, floorH * 0.55 + 4);
        ctx.fillStyle = '#4da8e6'; ctx.fillRect(wx, wy, 22, floorH * 0.55);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(wx + 2, wy + 2, 7, floorH * 0.55 - 4);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(wx + 10, wy, 2, floorH * 0.55);
      }
    }
    ctx.fillStyle = '#b9923a'; ctx.fillRect(x, top + floorH + floorH * 0.82, w, 3);   // lan can hành lang tầng 2
    ctx.fillStyle = '#8a5a35'; ctx.fillRect(x + w / 2 - 9, baseY - floorH * 0.62, 18, floorH * 0.62);   // cửa chính
    ctx.fillStyle = '#e8d089'; ctx.fillRect(x + w / 2 - 1, baseY - floorH * 0.62, 2, floorH * 0.62);
    // mái ngói đỏ
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(x - 8, top + 1); ctx.lineTo(x + 14, top - 17); ctx.lineTo(x + w - 14, top - 17); ctx.lineTo(x + w + 8, top + 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#962b20'; ctx.lineWidth = 1.2;
    for (let ty = top - 12; ty < top; ty += 6) { ctx.beginPath(); ctx.moveTo(x - 4 + (top - ty) * 0.2, ty); ctx.lineTo(x + w + 4 - (top - ty) * 0.2, ty); ctx.stroke(); }
    ctx.fillStyle = '#962b20'; ctx.fillRect(x + 14, top - 19, w - 28, 3);
  }

  function schoolSign(text, cx, y, w, color) {
    ctx.fillStyle = color; roundedRect(cx - w / 2, y, w, 14, 3); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 7.5, w - 6);
  }

  function schoolPhuong(x, base) {   // cây phượng vĩ
    ctx.fillStyle = '#7d5a43'; ctx.fillRect(x - 4, base - 52, 8, 52);
    [['#4f8f45', 0, -66, 26], ['#d9382c', -17, -72, 17], ['#e8503a', 14, -76, 19], ['#d9382c', 1, -88, 15]].forEach(([c, dx, dy, r]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx, base + dy, r, 0, Math.PI * 2); ctx.fill();
    });
  }

  function drawSchoolSegment(type, x, base, bh, flagH) {
    if (type === 0 || type === 4) {          // dãy phòng học 2 tầng
      drawSchoolBuilding(x + 20, base, 270, bh);
      if (type === 0) {
        schoolSign('TRƯỜNG THPT', x + 155, base - bh / 2 - 7, 104, '#c62828');
        drawSchoolFlag(x + 350, base, flagH);
      } else {                               // cửa kính mở + ban công hoa
        for (let i = 0; i < 6; i++) {
          const dx = x + 36 + i * 42;
          ctx.fillStyle = '#bfe6fb'; ctx.fillRect(dx, base - bh * 0.4, 22, bh * 0.4 - 4);
          ctx.fillStyle = '#2f7fb8'; ctx.fillRect(dx - 5, base - bh * 0.4, 5, bh * 0.4 - 4); ctx.fillRect(dx + 22, base - bh * 0.4, 5, bh * 0.4 - 4);
        }
        ctx.fillStyle = '#8a6a2a'; ctx.fillRect(x + 20, base - bh * 0.58, 270, 3);
        for (let fx = x + 28; fx < x + 286; fx += 13) {
          ctx.fillStyle = '#3f9155'; ctx.beginPath(); ctx.arc(fx, base - bh * 0.58, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = (fx - x) % 26 < 13 ? '#e84a8a' : '#ffb300'; ctx.fillRect(fx - 2, base - bh * 0.58 - 5, 4, 4);
        }
        schoolPhuong(x + 355, base);
      }
    } else if (type === 1) {                 // khu nhà vệ sinh lớn NAM / NỮ
      const h = bh * 0.82, top = base - h;
      [['NAM', x + 40, '#3f7fd0'], ['NỮ', x + 190, '#e0709a']].forEach(([label, bx, col]) => {
        ctx.fillStyle = '#f0e2b0'; ctx.fillRect(bx, top, 130, h);
        ctx.fillStyle = '#2f6fb5'; ctx.fillRect(bx - 6, top - 12, 142, 14);
        ctx.fillStyle = '#1f4f87'; for (let t = bx - 3; t < bx + 134; t += 9) ctx.fillRect(t, top - 11, 2, 12);
        ctx.fillStyle = '#6f7f88';           // cửa thông gió
        for (const vx of [bx + 12, bx + 92]) for (let j = 0; j < 4; j++) ctx.fillRect(vx, top + 12 + j * 4, 26, 2);
        ctx.fillStyle = col; ctx.fillRect(bx + 50, base - h * 0.62, 30, h * 0.62);
        schoolSign(label, bx + 65, top + 8, 42, col);
      });
      schoolSign('NHÀ VỆ SINH', x + 180, top - 28, 100, '#c62828');
      ctx.fillStyle = '#d7dee0'; ctx.fillRect(x + 326, base - 28, 52, 7); ctx.fillRect(x + 330, base - 21, 4, 21); ctx.fillRect(x + 370, base - 21, 4, 21);   // bồn rửa tay
      ctx.fillStyle = '#8fa3ad'; for (const tx of [x + 338, x + 362]) { ctx.fillRect(tx, base - 40, 3, 12); ctx.fillRect(tx, base - 40, 9, 3); }
    } else if (type === 2) {                 // căn tin
      const h = bh * 0.8, top = base - h;
      ctx.fillStyle = '#ffe9c2'; ctx.fillRect(x + 30, top, 220, h);
      ctx.fillStyle = '#7a5230'; ctx.fillRect(x + 46, top + 30, 188, h - 30);
      ['#e4574f', '#3f9a5c', '#f0a32f', '#2f80ed'].forEach((c, j) => { for (let n = 0; n < 4; n++) { ctx.fillStyle = c; ctx.fillRect(x + 58 + n * 44 + j * 7, top + 40, 5, 12); } });   // chai nước
      ctx.fillStyle = '#c9954f'; ctx.fillRect(x + 42, base - 30, 196, 30);
      for (let a = 0; a < 12; a++) { ctx.fillStyle = a % 2 ? '#fff8ea' : '#f28c28'; ctx.fillRect(x + 22 + a * 19.7, top + 14, 20, 13); ctx.beginPath(); ctx.arc(x + 32 + a * 19.7, top + 27, 9.8, 0, Math.PI); ctx.fill(); }
      schoolSign('CĂN TIN', x + 140, top - 5, 90, '#d9480f');
      for (const tx of [x + 290, x + 365]) {   // bàn ghế căn tin (không còn hình nộm ngồi ăn)
        for (const [sx, d] of [[tx - 22, -1], [tx + 22, 1]]) {   // ghế có tựa lưng quay ra ngoài
          ctx.fillStyle = '#5a6672'; ctx.fillRect(sx - 7, base - 15, 14, 3); ctx.fillRect(sx - 6, base - 12, 2, 12); ctx.fillRect(sx + 4, base - 12, 2, 12);
          ctx.fillRect(sx + d * 6 - 1, base - 27, 2, 12);
          ctx.fillStyle = '#e0573b'; ctx.fillRect(sx + d * 6 - 2, base - 28, 4, 6);
        }
        ctx.fillStyle = '#a9763a'; ctx.fillRect(tx - 17, base - 22, 34, 4);
        ctx.fillStyle = '#7d5530'; ctx.fillRect(tx - 17, base - 18, 34, 1.5); ctx.fillRect(tx - 14, base - 18, 3, 18); ctx.fillRect(tx + 11, base - 18, 3, 18);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(tx - 9, base - 26, 7, 4); ctx.fillRect(tx + 3, base - 26, 7, 4);
      }
    } else {                                 // sân trống: phượng vĩ + ghế đá + cột cờ
      [50, 150, 330].forEach(dx => schoolPhuong(x + dx, base));
      for (const gx of [x + 80, x + 360]) {
        ctx.fillStyle = '#aeb4b8'; ctx.fillRect(gx, base - 18, 40, 5); ctx.fillRect(gx, base - 29, 40, 5);
        ctx.fillStyle = '#868d92'; ctx.fillRect(gx + 4, base - 29, 4, 29); ctx.fillRect(gx + 32, base - 29, 4, 29);
      }
      drawSchoolFlag(x + 240, base, flagH);
    }
  }

  // NPC hậu cảnh (thuần trang trí, không hitbox, không dùng gameRand)
  // 13 NPC nối đuôi trên 1 vòng tuần hoàn dài, cùng một chiều → lần lượt đi qua sân rồi mới lặp lại, không trùng mặt / đè nhau.
  // buibang, duongtao lấy sprite từ schoolCameoSprites (KHÔNG thêm vào RECESS_NPCS của Giờ Ra Chơi).
  const SCHOOL_WALKERS = ['tan', 'phat', 'trieu', 'toduy', 'trong', 'duy', 'tien', 'onghai', 'quang', 'viet', 'nguyen', 'buibang', 'duongtao'];
  const SCHOOL_WALKER_GAP = 340, SCHOOL_WALKER_SPEED = 26;
  function drawSchoolWalkers(off) {
    if (gfxQuality === 'low') return;   // [GFX] low: bỏ NPC đi bộ
    const n = SCHOOL_WALKERS.length, gap = SCHOOL_WALKER_GAP, totalSpan = n * gap, h = player.height * 0.62;
    const move = SCHOOL_WALKER_SPEED * worldTime + off;   // cả hàng đi sang trái, cộng thêm cuộn parallax
    ctx.save();
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < n; i++) {
      const raw = i * gap - move;
      const x = ((raw % totalSpan) + totalSpan) % totalSpan - 90;
      if (x < -90 || x > width + 90) continue;
      const id = SCHOOL_WALKERS[i];
      const img = recessSprites[id] || schoolCameoSprites[id];
      if (!img || !img.complete || !img.naturalWidth) continue;
      const w = h * img.naturalWidth / img.naturalHeight, bob = Math.abs(Math.sin(worldTime * 6 + i * 1.7)) * 2;
      ctx.save();
      ctx.translate(x, groundY - h - 2 - bob);
      ctx.scale(-1, 1);   // đi sang trái → lật ảnh
      ctx.drawImage(img, -w / 2, 0, w, h);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSchoolBackground() {
    const sky = bgLinear('schoolSky', 0, 0, 0, groundY, [[0, '#6ec3ff'], [0.7, '#c9ebff'], [1, '#eef9ff']]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(255, 240, 170, .8)';
    ctx.beginPath(); ctx.arc(width * 0.82, height * 0.15, Math.min(26, height * 0.085), 0, Math.PI * 2); ctx.fill();
    clouds.forEach(c => drawCloud(c.x, c.y, c.scale * 0.95));

    // Lớp parallax: 5 kiểu công trình xoay vòng
    const period = 440, off = state === 'running' ? worldDistance * 0.25 : worldTime * 12;
    const base = Math.floor(off / period), sc = off - base * period;
    const bh = Math.min(118, groundY * 0.4), flagH = Math.min(150, groundY * 0.52);
    for (let i = -1; i < Math.ceil(width / period) + 2; i++) {
      const x = i * period - sc, type = Math.abs(base + i) % 5;
      drawSchoolSegment(type, x, groundY - 2, bh, flagH);
    }
    drawSchoolWalkers(off);

    // Sân trường: gạch đỏ (nửa trên) + xi măng (nửa dưới) có vạch kẻ sân thể dục
    const gh = height - groundY, doff = state === 'running' ? worldDistance % 90 : (worldTime * 8) % 90;
    ctx.fillStyle = '#b84a35'; ctx.fillRect(0, groundY, width, gh * 0.5);
    ctx.fillStyle = 'rgba(90, 28, 18, .35)';
    for (let x = -doff; x < width + 90; x += 45) ctx.fillRect(x, groundY, 2, gh * 0.5);
    for (let y = groundY + 14; y < groundY + gh * 0.5; y += 14) ctx.fillRect(0, y, width, 2);
    ctx.fillStyle = '#c9c6bd'; ctx.fillRect(0, groundY + gh * 0.5, width, gh * 0.5 + 2);
    ctx.fillStyle = 'rgba(0,0,0,.08)';
    for (let x = -doff; x < width + 90; x += 90) ctx.fillRect(x, groundY + gh * 0.5, 2, gh * 0.5 + 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, groundY + gh * 0.5 + 6, width, 3);                            // vạch kẻ liền
    for (let x = -doff; x < width + 90; x += 90) ctx.fillRect(x, groundY + gh * 0.5 + 22, 46, 3);   // vạch kẻ đứt
    ctx.fillStyle = '#7b2f22'; ctx.fillRect(0, groundY, width, 3);
  }

  function drawSchoolRings() {
    schoolRings.forEach(r => {
      const t = 1 - r.life / r.maxLife;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * (1 - t)})`; ctx.lineWidth = 3 * (1 - t) + 1;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, 14 + 52 * t, 4 + 11 * t, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(120, 200, 255, ${0.6 * (1 - t)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + 34 * t, 3 + 7 * t, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  }

  // Bạt nhún: khung chân sắt đỏ + lò xo zig-zag + mặt bạt xanh (lún xuống khi vừa giẫm)
  function drawTrampoline(o) {
    const { x, y, w, h } = o, dip = (o.bounceAnim || 0) * 7, top = y + dip, bottom = y + h;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#d63a3a'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 9, top + 6); ctx.lineTo(x + 4, bottom);
    ctx.moveTo(x + w - 9, top + 6); ctx.lineTo(x + w - 4, bottom);
    ctx.moveTo(x + 6, bottom - 3); ctx.lineTo(x + w - 6, bottom - 3);
    ctx.stroke();
    ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1.7;
    const springs = 4;
    for (let k = 0; k < springs; k++) {
      const sx = x + 14 + k * (w - 28) / (springs - 1), y0 = top + 6, y1 = bottom - 4, segs = 5;
      ctx.beginPath(); ctx.moveTo(sx, y0);
      for (let s = 1; s <= segs; s++) ctx.lineTo(sx + (s % 2 ? 3 : -3), y0 + (y1 - y0) * s / segs);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e86f0'; roundedRect(x, top, w, 7, 3.5); ctx.fill();
    ctx.strokeStyle = '#1b5fb8'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x + 8, top + 1.5, w - 16, 1.8);
    ctx.restore();
  }

  // Nhà vệ sinh học sinh: tường gạch vàng nhạt, mái ngói xanh, biển đỏ chữ trắng, 2 cửa NAM / NỮ
  function drawSchoolToilet(o) {
    const { x, y, w, h } = o, bottom = y + h;
    ctx.save();
    ctx.fillStyle = '#f0d890'; ctx.fillRect(x, y + 12, w, h - 12);
    ctx.strokeStyle = 'rgba(160, 120, 50, .35)'; ctx.lineWidth = 1;
    for (let by = y + 22, row = 0; by < bottom; by += 11, row++) {
      ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + w, by); ctx.stroke();
      for (let bx = x + (row % 2 ? 8 : 16); bx < x + w; bx += 16) { ctx.beginPath(); ctx.moveTo(bx, by - 11); ctx.lineTo(bx, by); ctx.stroke(); }
    }
    ctx.strokeStyle = '#b8964a'; ctx.lineWidth = 2; ctx.strokeRect(x, y + 12, w, h - 12);
    // mái ngói xanh
    ctx.fillStyle = '#2f6fb5'; roundedRect(x - 5, y, w + 10, 16, 3); ctx.fill();
    ctx.strokeStyle = '#1f4f87'; ctx.lineWidth = 1.2;
    for (let tx = x - 2; tx < x + w + 4; tx += 8) { ctx.beginPath(); ctx.moveTo(tx, y + 2); ctx.lineTo(tx, y + 14); ctx.stroke(); }
    // biển đỏ chữ trắng
    const sw = w - 14, sy = y + 22;
    ctx.fillStyle = '#d32f2f'; roundedRect(x + 7, sy, sw, 20, 4); ctx.fill();
    ctx.strokeStyle = '#8f1d1d'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fs = 12; ctx.font = `900 ${fs}px sans-serif`;
    while (fs > 7 && ctx.measureText('NHÀ VỆ SINH').width > sw - 8) { fs--; ctx.font = `900 ${fs}px sans-serif`; }
    ctx.fillText('NHÀ VỆ SINH', x + w / 2, sy + 10.5);
    // 2 cửa buồng
    const dw = 36, dh = 78, dy = bottom - dh;
    [['NAM', x + 10, '#3f7fd0', '#2b5fa3'], ['NỮ', x + w - 10 - dw, '#e0709a', '#b24f77']].forEach(([label, dx, col, dark]) => {
      ctx.fillStyle = col; ctx.fillRect(dx, dy, dw, dh);
      ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.strokeRect(dx, dy, dw, dh);
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(dx + 4, dy + 22, dw - 8, 3); ctx.fillRect(dx + 4, dy + 30, dw - 8, 3);
      ctx.fillStyle = '#ffe9a3'; ctx.beginPath(); ctx.arc(dx + dw - 7, dy + dh * 0.55, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 10px sans-serif'; ctx.fillText(label, dx + dw / 2, dy + 11);
    });
    ctx.restore();
  }

  // Cameo Bùi Bằng / Dương Tào: sprite + bong bóng thoại nhỏ trên đầu
  function drawSchoolCameo(o) {
    const { x, y, w, h } = o, img = schoolCameoSprites[o.who];
    ctx.save();
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#33402b';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 2, w * 0.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x, y, w, h);   // w đã tính theo tỉ lệ ảnh gốc khi sinh
    } else {
      ctx.fillStyle = o.who === 'buibang' ? '#2f6fb5' : '#c0392b'; roundedRect(x, y, w, h, 8); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.who === 'buibang' ? 'BB' : 'DT', x + w / 2, y + h / 2);
    }
    if (!o.knocked && o.line) {
      let fs = 11; ctx.font = `700 ${fs}px sans-serif`;
      while (fs > 8 && ctx.measureText(o.line).width > 128) { fs--; ctx.font = `700 ${fs}px sans-serif`; }
      const tw = ctx.measureText(o.line).width, bw = tw + 14, bhh = fs + 10;
      const bx = x + w / 2 - bw / 2, by = y - bhh - 9;
      ctx.fillStyle = '#ffffff'; roundedRect(bx, by, bw, bhh, 7); ctx.fill();
      ctx.strokeStyle = '#2b3440'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath();
      ctx.moveTo(x + w / 2 - 5, by + bhh - 0.5); ctx.lineTo(x + w / 2, by + bhh + 7); ctx.lineTo(x + w / 2 + 5, by + bhh - 0.5); ctx.fill();
      ctx.strokeStyle = '#2b3440'; ctx.beginPath();
      ctx.moveTo(x + w / 2 - 5, by + bhh); ctx.lineTo(x + w / 2, by + bhh + 7); ctx.lineTo(x + w / 2 + 5, by + bhh); ctx.stroke();
      ctx.fillStyle = '#1d2530'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.line, x + w / 2, by + bhh / 2 + 0.5);
    }
    ctx.restore();
  }

  // Bàn ghế học sinh: bàn gỗ có ngăn bàn + ghế tựa (mọi chi tiết tỉ lệ theo o.w / o.h; thiết kế gốc 54x44)
  function drawSchoolDesk(o) {
    const { x, y, w, h } = o, dw = w * 0.7, kx = w / 54, ky = h / 44;
    ctx.save();
    ctx.fillStyle = '#c9954f'; ctx.fillRect(x, y + 10 * ky, dw, 6 * ky);                    // mặt bàn
    ctx.fillStyle = '#8a5f2c'; ctx.fillRect(x, y + 15 * ky, dw, 2 * ky);
    ctx.fillStyle = '#a9763a'; ctx.fillRect(x + 3 * kx, y + 17 * ky, dw - 6 * kx, 13 * ky);   // ngăn bàn
    ctx.fillStyle = '#4a3218'; ctx.fillRect(x + 6 * kx, y + 21 * ky, dw - 12 * kx, 6 * ky);
    ctx.fillStyle = '#e3d6b5'; ctx.fillRect(x + 8 * kx, y + 22 * ky, 10 * kx, 4 * ky);       // vở trong ngăn
    ctx.fillStyle = '#7a5530';                                                                // chân bàn
    ctx.fillRect(x + 3 * kx, y + 30 * ky, 3 * kx, h - 30 * ky); ctx.fillRect(x + dw - 6 * kx, y + 30 * ky, 3 * kx, h - 30 * ky);
    const cx = x + w * 0.76, cw = w * 0.24;                                                   // ghế tựa
    ctx.fillStyle = '#2f6fb5'; ctx.fillRect(cx + cw - 5 * kx, y + 2 * ky, 5 * kx, 28 * ky);   // lưng ghế
    ctx.fillRect(cx, y + 28 * ky, cw, 5 * ky);                                                // mặt ghế
    ctx.fillStyle = '#5a6672'; ctx.fillRect(cx + kx, y + 33 * ky, 2.5 * kx, h - 33 * ky); ctx.fillRect(cx + cw - 4 * kx, y + 33 * ky, 2.5 * kx, h - 33 * ky);
    ctx.restore();
  }

  // Cặp sách bay: balo có cánh vỗ, lắc nhẹ khi bay
  function drawSchoolBag(o) {
    const { x, y, w, h } = o, [col, dark] = SCHOOL_BAG_COLORS[o.colorIdx || 0];
    const t = worldTime * (o.bobSpeed || 1.5) + (o.bobOffset || 0);
    const bob = Math.sin(t * 2) * 3, tilt = Math.sin(t) * 0.12, flap = Math.sin(worldTime * 16 + (o.bobOffset || 0));
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2 + bob); ctx.rotate(tilt); ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = 'rgba(255,255,255,.92)';                                      // cánh vỗ
    ctx.beginPath(); ctx.ellipse(-4, h * 0.38, 9, 5 + 3 * flap, -0.5 - 0.3 * flap, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w + 4, h * 0.38, 9, 5 + 3 * flap, 0.5 + 0.3 * flap, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2.5;                                  // quai xách
    ctx.beginPath(); ctx.arc(w / 2, 4, w * 0.2, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = col; roundedRect(0, 3, w, h - 3, 7); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = dark; roundedRect(0, 3, w, h * 0.3, 7); ctx.fill();           // nắp balo
    ctx.fillStyle = 'rgba(255,255,255,.22)'; roundedRect(w * 0.16, h * 0.5, w * 0.68, h * 0.34, 4); ctx.fill();   // túi trước
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(w * 0.16, h * 0.5); ctx.lineTo(w * 0.84, h * 0.5); ctx.stroke();
    ctx.restore();
  }

  // [ERICA] Cảnh báo Hành Quân: dải đỏ rìa trái + dấu "!" nhấp nháy
  function drawEricaMarchWarn(o) {
    if (!(o.wait > 0) || o.knocked) return;
    if (Math.floor(worldTime * 12) % 2 !== 0) return;
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 90, 0);
    g.addColorStop(0, 'rgba(229,57,53,.32)'); g.addColorStop(1, 'rgba(229,57,53,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 90, groundY);
    const cx = 28, cy = Math.max(26, o.y - 24), r = 16;
    ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, cy + 1);
    ctx.restore();
  }

  function drawEricaMarchSoldier(o) {
    const { x, y, w, h } = o;
    const bob = o.knocked ? 0 : Math.abs(Math.sin(o.stepPhase)) * 3;   // nhún bước hành quân
    ctx.save();
    ctx.fillStyle = 'rgba(48, 82, 45, .16)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.48, y + h + 2, w * 0.39, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (duyQuanDoiSprite.complete && duyQuanDoiSprite.naturalWidth > 0) {
      const rw = h * (duyQuanDoiSprite.naturalWidth / duyQuanDoiSprite.naturalHeight);
      ctx.drawImage(duyQuanDoiSprite, x + w / 2 - rw / 2, y - bob, rw, h);
    } else {
      ctx.fillStyle = '#4b5d3a'; roundedRect(x, y - bob, w, h, 8); ctx.fill();
    }
    ctx.restore();
    if (o.hasFlag) drawMarchFlag(x + w * 0.72, y - bob + h * 0.45);
    if (o.hasFlag) drawEricaMarchWarn(o);
  }

  // Thân xe tăng hướng sang phải (dùng chung cho xe tăng thật & xe tăng hậu cảnh): gốc toạ độ = (tâm ngang, đỉnh xe)
  function drawEricaTankBody(w, h) {
    if (ericaTankImg.complete && ericaTankImg.naturalWidth > 0) {
      ctx.save();
      ctx.scale(-1, 1);                                   // ảnh gốc hướng trái → lật để đầu xe & nòng pháo hướng phải
      ctx.drawImage(ericaTankImg, -w / 2, 0, w, h);
      ctx.restore();
      return;
    }
    // Dự phòng khi chưa tải được ảnh: xe tăng vẽ tay, nòng pháo hướng phải
    ctx.fillStyle = '#4f5d3b'; roundedRect(-w / 2, h * 0.38, w, h * 0.5, 8); ctx.fill();
    ctx.fillStyle = '#3b4630'; roundedRect(-w * 0.28, h * 0.1, w * 0.52, h * 0.34, 7); ctx.fill();
    ctx.fillStyle = '#2f3827'; ctx.fillRect(w * 0.2, h * 0.2, w * 0.4, 6);
    ctx.fillStyle = '#222'; roundedRect(-w / 2 - 2, h * 0.78, w + 4, h * 0.22, h * 0.11); ctx.fill();
  }

  function drawEricaMarchTank(o) {
    const { x, y, w, h } = o;
    ctx.save();
    ctx.fillStyle = 'rgba(30, 40, 25, .2)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h + 2, w * 0.46, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(x + w / 2, y);
    drawEricaTankBody(w, h);
    ctx.restore();
    if (o.wait <= 0 && !o.knocked) {                       // khói ống xả liên tục khi đang chạy (xe hướng phải → ống xả ở phía sau-trái)
      ctx.save();
      for (let k = 0; k < 3; k++) {
        const t = (worldTime * 0.9 + k / 3) % 1;
        ctx.globalAlpha = 0.38 * (1 - t);
        ctx.fillStyle = '#9a9a9a';
        ctx.beginPath(); ctx.arc(x + 10 - t * 14, y + 8 - t * 26, 3 + t * 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    drawEricaMarchWarn(o);
  }

  function drawObstacle(o) {
    if (o.type === 'ericaMarchSoldier') { drawEricaMarchSoldier(o); return; }   // [ERICA] Hành Quân
    if (o.type === 'ericaMarchTank') { drawEricaMarchTank(o); return; }         // [ERICA] Hành Quân
    if (o.type === 'ericaBush') { drawEricaBush(o); return; }          // [ERICA]
    if (o.type === 'alpineFence') { drawAlpineFence(o); return; }      // [ERICA]
    if (o.type === 'mountainEagle') { drawMountainEagle(o); return; }  // [ERICA]
    if (o.type === 'slashWave') { drawSlashWave(o); return; }          // [DARKFOREST]
    if (o.type === 'thornRoot') { drawThornRoot(o); return; }          // [DARKFOREST]
    if (o.type === 'brokenStump') { drawBrokenStump(o); return; }      // [DARKFOREST]
    if (o.type === 'darkCanopy') { drawDarkCanopy(o); return; }        // [DARKFOREST]
    if (o.type === 'ambushThorn') { drawAmbushThorn(o); return; }      // [DARKFOREST]
    if (o.type === 'fallingLog') { drawFallingLog(o); return; }        // [DARKFOREST]
    if (o.type === 'trampoline') { drawTrampoline(o); return; }        // [SCHOOL]
    if (o.type === 'schoolToilet') { drawSchoolToilet(o); return; }    // [SCHOOL]
    if (o.type === 'cameo') { drawSchoolCameo(o); return; }            // [SCHOOL]
    if (o.type === 'recessNpc') { drawRecessNpc(o); return; }          // [SCHOOL] Giờ Ra Chơi
    if (o.type === 'desk') { drawSchoolDesk(o); return; }              // [SCHOOL]
    if (o.type === 'schoolBag') { drawSchoolBag(o); return; }          // [SCHOOL]
    if (o.type === 'sonui') { drawSoNui(o); return; }   // [GĐ1]
    if (o.type === 'coconutTree') { drawCoconutCanopy(o); return; }
    if (o.type === 'tractor') { drawTractor(o); return; }   // [GĐ3-B1]   // [GĐ2]
    if (o.type === 'haystack') { drawHaystack(o); return; }   // Đống rơm vàng
    if (o.type === 'stork') { drawStork(o); return; }         // Cò trắng bay ngang
    if (o.type === 'umbrella') { drawUmbrella(o); return; }
    if (o.type === 'beachSign') { drawBeachSign(o); return; }
    if (o.type === 'wall') { drawCityWall(o); return; }   // [CITY] tường rào công trình
    if (o.type === 'bus') {
      if (o.nightBus && !o.knocked) drawNightBusFx(o);   // [GĐ1] đèn pha + dấu "!"
      if (busSprite.complete && busSprite.naturalWidth > 0) {
        if (o.nightBus) {   // Night City: lật ngang để đầu xe + đèn pha hướng sang trái
          ctx.save();
          ctx.translate(o.x + o.w, o.y);
          ctx.scale(-1, 1);
          ctx.drawImage(busSprite, 0, 0, o.w, o.h);
          ctx.restore();
        } else {
          ctx.drawImage(busSprite, o.x, o.y, o.w, o.h);
        }
      } else {
        ctx.fillStyle = '#1686bd'; ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = '#cdeefa'; ctx.fillRect(o.x + o.w * .12, o.y + o.h * .12, o.w * .72, o.h * .30);
      }
      return;
    }
    if (o.type === 'can') {
      if (o.nightCan && !o.knocked) drawNightCanTrail(o);   // [GĐ1] vệt sáng đuôi
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#33402b';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w * 0.5, o.y + o.h + 3, o.w * 0.4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (cityMode && !cityNight && !o.knocked) {   // [CITY-CONTRAST] quầng nền tối mềm + viền sáng để lon không chìm vào biển hiệu/cửa sổ
        ctx.save();
        ctx.translate(o.x + o.w * 0.5, o.y + o.h * 0.5);
        ctx.scale(o.w * 0.95, o.h * 0.8);
        ctx.fillStyle = bgRadial('cityCanHalo', 0, 0, 0, 0, 0, 1, [[0, 'rgba(20, 32, 42, 0.34)'], [0.65, 'rgba(20, 32, 42, 0.2)'], [1, 'rgba(20, 32, 42, 0)']]);
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 250, 210, 0.85)'; ctx.lineWidth = 2;
        roundedRect(o.x - 2, o.y - 2, o.w + 4, o.h + 4, 9); ctx.stroke();
        ctx.restore();
      }
      if (canSprite.complete && canSprite.naturalWidth > 0) {
        ctx.drawImage(canSprite, o.x, o.y, o.w, o.h);
      } else {
        ctx.fillStyle = '#c8a72d'; roundedRect(o.x, o.y, o.w, o.h, 8); ctx.fill();
      }
      return;
    }
    if (o.type === 'barrier') {
      // Rào chắn sọc vàng-đen (Phase 2 của Boss)
      ctx.fillStyle = '#6b6f73';
      ctx.fillRect(o.x + 3, o.y + o.h * 0.35, 5, o.h * 0.65);
      ctx.fillRect(o.x + o.w - 8, o.y + o.h * 0.35, 5, o.h * 0.65);
      ctx.save();
      ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h * 0.5); ctx.clip();
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(o.x, o.y, o.w, o.h * 0.5);
      ctx.fillStyle = '#2b2b2b';
      for (let sx = o.x - o.h * 0.5; sx < o.x + o.w; sx += 14) {
        ctx.beginPath(); ctx.moveTo(sx, o.y + o.h * 0.5); ctx.lineTo(sx + 7, o.y + o.h * 0.5); ctx.lineTo(sx + 7 + o.h * 0.5, o.y); ctx.lineTo(sx + o.h * 0.5, o.y); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2; ctx.strokeRect(o.x, o.y, o.w, o.h * 0.5);
      return;
    }
    if (o.type === 'tall') { drawCactus(o.x, o.y, o.w, o.h); return; }
    if (o.type === 'crate') { drawCrate(o); return; }
    if (o.type === 'double') {
      drawCactus(o.x, o.y + o.h * 0.06, o.w * 0.55, o.h * 0.94);
      drawCactus(o.x + o.w * 0.47, o.y, o.w * 0.53, o.h);
    } else {
      drawCactus(o.x, o.y, o.w, o.h);
    }
    ctx.fillStyle = 'rgba(40, 78, 42, .08)';
    ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, groundY + 2, o.w * .7, 3, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ----- V23 Phát: hào quang theo hiệu ứng + đồ thị ∫ f(x)dx + chữ nổi -----
  function drawPhatAura() {
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.5;
    const pulse = 0.5 + 0.5 * Math.sin(worldTime * 12);
    const col = phatEffect === 'sugar' ? [255, 176, 46] : (phatEffect === 'integral' ? [25, 211, 197] : [176, 120, 255]);
    ctx.save();
    const r = player.height * (phatEffect === 'sugar' ? 0.95 : 0.78);
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    g.addColorStop(0, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${0.42 + pulse * 0.18})`);
    g.addColorStop(1, `rgba(${col[0]}, ${col[1]}, ${col[2]}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${0.55 + pulse * 0.25})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, player.width * 0.62, player.height * 0.58, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20, 20, 40, .85)';
    const label = phatEffect === 'sugar' ? 'C₁₂H₂₂O₁₁ · ×2 COIN' : PHAT_EFFECT_NAME[phatEffect];
    ctx.strokeText(label, cx, player.y - 8);
    ctx.fillStyle = `rgb(${col[0]}, ${col[1]}, ${col[2]})`;
    ctx.fillText(label, cx, player.y - 8);
    ctx.restore();
  }
  // ----- Phát · VFX 3 hiệu ứng (Fake Glow: gStroke/gFill/gFillText, không shadowBlur/filter) -----
  function phatOrbitText(txt, cx, cy, rx, ry, ang, col, size) {
    if (gfxQuality === 'low') return;   // [GFX] low: bỏ ký tự bay
    ctx.font = `900 ${size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 3;
    const x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry;
    ctx.strokeStyle = 'rgba(10, 20, 30, .8)'; ctx.strokeText(txt, x, y);
    ctx.fillStyle = '#ffffff'; gFillText(col, 8, txt, x, y);
  }
  function drawPhatIntegralVfx(cx, cy) {
    const C = '#19d3c5';
    const x0 = player.x + player.width * 0.55, x1 = Math.min(width + 10, x0 + 400);
    const hSky = Math.min(groundY - 30, 230);   // đồ thị vươn lên tầng không trung
    const fy = (x) => groundY - hSky * 0.55 - hSky * 0.28 * Math.sin((x - worldDistance * 0.9) * 0.022) - hSky * 0.12 * Math.sin(x * 0.011 + worldTime * 2.4);
    ctx.save();
    // miền tích phân: cột Riemann từ mặt đường lên tới đường cong
    ctx.beginPath(); ctx.moveTo(x0, groundY);
    for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, fy(x));
    ctx.lineTo(x1, groundY); ctx.closePath();
    const gr = ctx.createLinearGradient(0, groundY - hSky, 0, groundY);
    gr.addColorStop(0, 'rgba(25, 211, 197, .30)'); gr.addColorStop(1, 'rgba(25, 211, 197, .05)');
    ctx.fillStyle = gr; ctx.fill();
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 14) { ctx.moveTo(x, groundY); ctx.lineTo(x, fy(x)); }
    ctx.strokeStyle = 'rgba(25, 211, 197, .38)'; ctx.lineWidth = 1; ctx.stroke();
    // đường cong f(x)
    ctx.strokeStyle = C; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 6) { if (x === x0) ctx.moveTo(x, fy(x)); else ctx.lineTo(x, fy(x)); }
    gStroke(C, 12);
    // tia quét dọc chạy ngang miền tích phân
    const sx = x0 + ((worldTime * 1.3) % 1) * (x1 - x0);
    ctx.strokeStyle = '#d9fffb'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, groundY); gStroke(C, 16);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, fy(sx), 4.5, 0, Math.PI * 2); gFill(C, 12);
    ctx.font = '900 14px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8fffb'; gFillText(C, 8, '∫ f(x)dx', x0 + 12, fy(x0 + 12) - 16);
    // vòng tròn lượng giác + trục tọa độ quanh Phát
    const R = player.height * 0.72;
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(190, 255, 250, .9)';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); gStroke(C, 10);
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(190, 255, 250, .75)';
    ctx.beginPath(); ctx.moveTo(cx - R * 1.3, cy); ctx.lineTo(cx + R * 1.3, cy); ctx.moveTo(cx, cy - R * 1.3); ctx.lineTo(cx, cy + R * 1.3); gStroke(C, 6);
    const th = worldTime * 2.2, px = cx + Math.cos(th) * R, py = cy - Math.sin(th) * R;   // bán kính quay + hình chiếu sin/cos
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); gStroke(C, 8);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255, 255, 255, .55)';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, cy); ctx.moveTo(px, py); ctx.lineTo(cx, py); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); gFill(C, 8);
    ['∫', 'dx', '∑', '∞'].forEach((t, i) => phatOrbitText(t, cx, cy, R * 1.22, R * 1.22, worldTime * 1.6 + i * Math.PI / 2, C, 15));
    ctx.restore();
  }
  function drawPhatSugarVfx(cx, cy) {
    const C = '#ffb02e', R = player.height * 0.62;
    const hex = (r, rot, alpha, lw, dbl) => {
      ctx.globalAlpha = alpha; ctx.lineWidth = lw; ctx.strokeStyle = '#ffe3a1';
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) { const a = rot + i * Math.PI / 3, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      gStroke(C, 12);
      if (dbl) {   // liên kết đôi xen kẽ của vòng benzen
        ctx.lineWidth = 1.4; ctx.beginPath();
        for (let i = 0; i < 6; i += 2) {
          const a1 = rot + i * Math.PI / 3, a2 = a1 + Math.PI / 3, k = 0.78;
          ctx.moveTo(cx + Math.cos(a1 + 0.12) * r * k, cy + Math.sin(a1 + 0.12) * r * k);
          ctx.lineTo(cx + Math.cos(a2 - 0.12) * r * k, cy + Math.sin(a2 - 0.12) * r * k);
        }
        gStroke(C, 6);
      }
      ctx.fillStyle = '#fff3cf';   // nguyên tử ở đỉnh
      for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.2, 0, Math.PI * 2); gFill(C, 8); }
    };
    ctx.save();
    hex(R, worldTime * 0.9, 1, 2.2, true);
    hex(R * 1.32, -worldTime * 0.6, 0.5, 1.4, false);
    ctx.globalAlpha = 1;
    // tinh thể lấp lánh
    for (let i = 0; i < 5; i++) {
      const a = worldTime * 1.2 + i * 1.256, rr = R * (1.55 + 0.1 * Math.sin(worldTime * 3 + i)), sz = 3 + 1.5 * Math.sin(worldTime * 5 + i * 2);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.moveTo(x, y - sz * 1.6); ctx.lineTo(x + sz, y); ctx.lineTo(x, y + sz * 1.6); ctx.lineTo(x - sz, y); ctx.closePath(); gFill(C, 8);
    }
    ['C₆', 'H₁₂', 'O₆', '×2'].forEach((t, i) => phatOrbitText(t, cx, cy, R * 1.6, R * 1.6, -worldTime * 0.8 + i * Math.PI / 2, C, 15));
    ctx.restore();
  }
  function drawPhatProbVfx(cx, cy) {
    const C = '#c58bff', R = player.height * 0.8;
    ctx.save();
    const orbit = (tilt, spin, k) => {
      ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(232, 208, 255, .9)';
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.25, R * 0.45, tilt + spin, 0, Math.PI * 2); gStroke(C, 12);
      const ang = worldTime * (3.2 + k) + k * 2;   // electron chạy trên quỹ đạo
      const ex = Math.cos(ang) * R * 1.25, ey = Math.sin(ang) * R * 0.45, ca = Math.cos(tilt + spin), sa = Math.sin(tilt + spin);
      const wx = cx + ex * ca - ey * sa, wy = cy + ex * sa + ey * ca;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2); gFill(C, 12);
      return [wx, wy];
    };
    const e1 = orbit(Math.PI / 3, worldTime * 0.5, 0), e2 = orbit(-Math.PI / 3, -worldTime * 0.5, 1.3);
    ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3;
    [['P(A)', e1, -14], ['Ω', e2, -14], ['0.2', e1, 14], ['∩', e2, 14]].forEach(([t, e, dy]) => {
      ctx.strokeStyle = 'rgba(25, 10, 50, .85)'; ctx.strokeText(t, e[0], e[1] + dy);
      ctx.fillStyle = '#f1e2ff'; gFillText(C, 8, t, e[0], e[1] + dy);
    });
    ctx.restore();
  }
  function drawPhatSkillVfx() {
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.5;
    if (phatEffect === 'integral') drawPhatIntegralVfx(cx, cy);
    else if (phatEffect === 'sugar') drawPhatSugarVfx(cx, cy);
    else if (phatEffect === 'prob') drawPhatProbVfx(cx, cy);
  }
  function drawPhatFx() {
    drawDuongTaoFx();
    if (state === 'running' && phatActiveNow()) drawPhatSkillVfx();
    if (state === 'running' && phatActiveNow() && phatEffect === 'prob') {
      // Công thức xác suất có điều kiện lơ lửng phía trước nhân vật
      const fx = player.x + player.width + 18;
      const fy = player.y - 34 + Math.sin(worldTime * 3) * 5;
      const pulse = 0.5 + 0.5 * Math.sin(worldTime * 6);
      ctx.save();
      ctx.font = '900 17px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 5;
      const txt = 'P(A|B) = P(A∩B) / P(B) = 0.2';
      ctx.strokeStyle = 'rgba(30, 10, 60, .85)'; ctx.strokeText(txt, fx, fy);
      ctx.fillStyle = '#d9c2ff'; gFillText('#b078ff', 10 + pulse * 10, txt, fx, fy);
      ctx.restore();
    }
    // Tia sét tím nối Phát → vật cản vừa hóa Coin
    phatFx.forEach(f => {
      if (f.type !== 'beam') return;
      drawBoltPath(f.pts, clamp(f.life / f.max, 0, 1), 2.6, ['#b078ff', '#c58bff', '#f3e6ff']);
    });
    if (phatFx.length) {
      ctx.save();
      ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 4;
      phatFx.forEach(f => {
        if (f.type === 'beam') return;
        ctx.globalAlpha = clamp(f.life / f.max * 1.4, 0, 1);
        ctx.strokeStyle = 'rgba(15, 25, 40, .85)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      });
      ctx.restore();
    }
  }

  function drawQuangBike() {
    const t = quangBikePhase;
    const x = player.x - player.width * 0.30;
    const y = groundY - 40 + Math.sin(t * 0.45) * 1.2;
    const w = player.width * 2.18;
    const wheelR = 14.5;
    const frontX = x + w * 0.83, rearX = x + w * 0.17;
    const wheelY = groundY - wheelR;
    const wheelie = clamp(1 - (elapsedRun - quangStartedAt) / 0.58, 0, 1) * 9;
    const hyper = quangSpeedMult >= 1.75; // >= 1.75x: chế độ Siêu Thanh lửa xanh-tím
    const accentMain = hyper ? '#38e8ff' : '#ff5e1a';
    const accentGlow = hyper ? '#0099ff' : '#ff3300';
    const flameCore  = hyper ? '#e8fcff' : '#fff5b8';

    ctx.save();

    // 1. Dư ảnh tốc độ & tia xé gió khí động học
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = accentMain;
    ctx.lineWidth = 2;
    for (let i = 0; i < (hyper ? 6 : 4); i++) {
      const sy = y + 4 + i * 6.5 + Math.sin(t * 0.8 + i) * 2;
      const sx = x + w * (0.15 + i * 0.14);
      ctx.beginPath();
      ctx.moveTo(sx - 30 - vfxRandom(0, 20), sy);
      ctx.lineTo(sx + 8, sy);
      gStroke(accentGlow, 8);
    }
    ctx.globalAlpha = 1;

    // 2. Đèn neon gầm xe (Underglow) hắt xuống mặt đường
    const ug = ctx.createRadialGradient(x + w * 0.5, groundY, 4, x + w * 0.5, groundY, w * 0.48);
    ug.addColorStop(0, hyper ? 'rgba(56, 232, 255, .48)' : 'rgba(255, 94, 26, .45)');
    ug.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ug;
    ctx.fillRect(x - 6, groundY - 7, w + 14, 11);

    // 3. Ống xả kép titan (Twin Exhaust) phun lửa hậu đốt & tàn lửa
    ctx.save();
    ctx.translate(rearX - 5, wheelY - 10);
    // Lon pô kép vát chéo
    ctx.fillStyle = '#3c4654';
    ctx.strokeStyle = '#9aa8b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(14, -5); ctx.lineTo(-4, -9); ctx.lineTo(-6, -2); ctx.lineTo(12, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Ngọn lửa phản lực từ ống xả
    const fLen = (hyper ? 34 : 24) + vfxRandom(0, 14);
    ctx.fillStyle = accentMain;
    ctx.beginPath();
    ctx.moveTo(-5, -8); ctx.lineTo(-5 - fLen, -5 + vfxRandom(-4, 4)); ctx.lineTo(-5, -1);
    ctx.closePath();
    gFill(accentGlow, 18);

    ctx.fillStyle = flameCore;
    ctx.beginPath();
    ctx.moveTo(-5, -6.5); ctx.lineTo(-5 - fLen * 0.58, -5); ctx.lineTo(-5, -2.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. Hai bánh xe phân khối lớn bản rộng + đĩa phanh rực đỏ nhiệt
    [rearX, frontX].forEach((wx, i) => {
      const wy = i === 1 ? wheelY - wheelie : wheelY;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(-t * (i ? 1.22 : 1.05));

      // Lốp dày + vành mâm carbon
      ctx.fillStyle = '#10141c';
      ctx.strokeStyle = '#2d3748';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, wheelR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Viền chỉ mâm phát sáng
      ctx.strokeStyle = accentMain;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, wheelR - 3.2, 0, Math.PI * 2); gStroke(accentGlow, 8);

      // Đĩa phanh thép rực đỏ nhiệt bên trong
      ctx.strokeStyle = '#ff3b1f';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, wheelR * 0.52, 0, Math.PI * 2); gStroke('#ff2a00', 8);

      // 6 chấu mâm thể thao chữ Y
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      for (let a = 0; a < 6; a++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, wheelR - 3.5); ctx.stroke();
      }
      ctx.fillStyle = '#f6ad55';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 5. Phuộc trước Upside-Down vàng kim & Gắp sau thể thao
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(rearX, wheelY); ctx.lineTo(x + w * 0.42, y + 18); ctx.stroke();

    ctx.strokeStyle = '#ecc94b'; // Phuộc USD vàng
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.68, y + 4 - wheelie * 0.4); ctx.lineTo(frontX, wheelY - wheelie); ctx.stroke();

    // 6. Khối động cơ phân khối lớn & cổ pô titan uốn cong
    ctx.fillStyle = '#2d3748';
    roundedRect(x + w * 0.36, y + 11, w * 0.26, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#a0aec0';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const lx = x + w * (0.39 + k * 0.05);
      ctx.beginPath(); ctx.moveTo(lx, y + 13); ctx.lineTo(lx, y + 24); ctx.stroke();
    }
    // Cổ pô uốn dưới lốc máy
    ctx.strokeStyle = '#ed8936';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.58, y + 19);
    ctx.quadraticCurveTo(x + w * 0.62, y + 28, x + w * 0.44, y + 28);
    ctx.lineTo(rearX + 10, wheelY - 6);
    ctx.stroke();

    // 7. Thân vỏ Superbike (Đuôi vuốt nhọn + Bình xăng cơ bắp + Đầu xe sắc lẹm)
    const bodyGrad = ctx.createLinearGradient(x, y, x + w, y + 24);
    bodyGrad.addColorStop(0, '#141923');
    bodyGrad.addColorStop(0.45, hyper ? '#1a365d' : '#9b1c1c');
    bodyGrad.addColorStop(1, hyper ? '#00b5d8' : '#e53e3e');

    ctx.lineJoin = 'round';
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.06, y + 2);               // Đuôi xe vuốt cao
    ctx.lineTo(x + w * 0.30, y + 11);              // Yên người lái hạ thấp
    ctx.quadraticCurveTo(x + w * 0.46, y - 3, x + w * 0.63, y + 4 - wheelie * 0.25); // Bình xăng gồ cao
    ctx.lineTo(x + w * 0.96, y + 8 - wheelie * 0.6); // Mũi quây đầu xe nhọn
    ctx.lineTo(x + w * 0.85, y + 21 - wheelie * 0.5);
    ctx.lineTo(x + w * 0.56, y + 23);
    ctx.lineTo(x + w * 0.34, y + 16);
    ctx.closePath();
    ctx.fill();

    // Đường tem neon sắc cạnh dọc thân & cánh gió khí động học (Winglet)
    ctx.strokeStyle = accentMain;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y + 5);
    ctx.lineTo(x + w * 0.32, y + 13);
    ctx.lineTo(x + w * 0.62, y + 8 - wheelie * 0.25);
    ctx.lineTo(x + w * 0.92, y + 11 - wheelie * 0.6);
    gStroke(accentGlow, 10);

    // Kính chắn gió thể thao & Đèn pha LED mắt xếch + Chùm sáng phía trước
    ctx.fillStyle = 'rgba(144, 205, 244, .45)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.66, y + 2 - wheelie * 0.3);
    ctx.lineTo(x + w * 0.82, y - 5 - wheelie * 0.5);
    ctx.lineTo(x + w * 0.86, y + 5 - wheelie * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = flameCore;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.94, y + 11 - wheelie * 0.6, 5, 2.4, -0.25, 0, Math.PI * 2);
    gFill(accentGlow, 14);

    // Chùm đèn pha chiếu đường
    const beam = ctx.createLinearGradient(x + w * 0.96, 0, x + w * 0.96 + 95, 0);
    beam.addColorStop(0, hyper ? 'rgba(180, 245, 255, .42)' : 'rgba(255, 235, 170, .42)');
    beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.96, y + 9 - wheelie * 0.6);
    ctx.lineTo(x + w * 0.96 + 95, y - 8 - wheelie * 0.6);
    ctx.lineTo(x + w * 0.96 + 95, y + 24 - wheelie * 0.6);
    ctx.lineTo(x + w * 0.96, y + 14 - wheelie * 0.6);
    ctx.closePath();
    ctx.fill();

    // 8. Vòng cung xé gió trước mũi xe khi bứt tốc
    ctx.strokeStyle = flameCore;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.6 + 0.25 * Math.sin(t * 1.4);
    ctx.beginPath();
    ctx.arc(frontX - 4, wheelY - 7 - wheelie, 27, -0.7, 0.6);
    gStroke(accentGlow, 10);

    ctx.restore();
  }

  // [BÙI BẰNG] xe VF 3 (canvas từ text.txt)
  function drawEvCar() {
    const carH = player.height * 0.78;
    const carW = carH * 1.65;
    const x = player.x - player.width * 0.25;
    const bounce = (state === 'running' && player.onGround) ? Math.sin(worldTime * 26) * 1.2 : 0;
    const y = player.y + player.height - carH + bounce;
  
    const wheelR = carH * 0.21;
    const rearWheelX = x + carW * 0.22;
    const frontWheelX = x + carW * 0.78;
    const wheelY = player.y + player.height - wheelR;
    const spin = state === 'running' ? worldTime * 18 : 0;
  
    ctx.save();
  
    // 1. Vệt gió điện xanh ngọc phía sau đuôi xe
    if (state === 'running') {
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = '#19d3c5';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const sy = y + carH * (0.28 + i * 0.22);
        const len = 14 + ((worldTime * 90 + i * 13) % 18);
        ctx.beginPath(); ctx.moveTo(x - 4 - len, sy); ctx.lineTo(x - 2, sy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  
    // 2. Thân xe VF 3 trắng khối hộp
    ctx.fillStyle = '#f7f9fc';
    ctx.strokeStyle = '#cfd6e0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + carW * 0.05, y + carH * 0.82);
    ctx.lineTo(x + carW * 0.04, y + carH * 0.44);
    ctx.lineTo(x + carW * 0.11, y + carH * 0.08);
    ctx.quadraticCurveTo(x + carW * 0.12, y, x + carW * 0.18, y);
    ctx.lineTo(x + carW * 0.62, y);
    ctx.quadraticCurveTo(x + carW * 0.67, y, x + carW * 0.69, y + carH * 0.06);
    ctx.lineTo(x + carW * 0.78, y + carH * 0.42);
    ctx.lineTo(x + carW * 0.94, y + carH * 0.46);
    ctx.quadraticCurveTo(x + carW * 0.98, y + carH * 0.48, x + carW * 0.98, y + carH * 0.56);
    ctx.lineTo(x + carW * 0.97, y + carH * 0.82);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  
    // 3. Ô kính khoang sau vát chéo đặc trưng VF 3
    ctx.fillStyle = '#1b222c';
    ctx.beginPath();
    ctx.moveTo(x + carW * 0.14, y + carH * 0.11);
    ctx.lineTo(x + carW * 0.36, y + carH * 0.11);
    ctx.lineTo(x + carW * 0.36, y + carH * 0.41);
    ctx.lineTo(x + carW * 0.21, y + carH * 0.41);
    ctx.closePath(); ctx.fill();
  
    // 4. Khung cửa lái & nửa thân trên Bùi Bằng ngồi trong
    ctx.fillStyle = '#263140';
    ctx.beginPath();
    ctx.moveTo(x + carW * 0.40, y + carH * 0.11);
    ctx.lineTo(x + carW * 0.64, y + carH * 0.11);
    ctx.lineTo(x + carW * 0.73, y + carH * 0.41);
    ctx.lineTo(x + carW * 0.40, y + carH * 0.41);
    ctx.closePath(); ctx.fill();
  
    if (sprite.complete && sprite.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + carW * 0.40, y + carH * 0.11);
      ctx.lineTo(x + carW * 0.64, y + carH * 0.11);
      ctx.lineTo(x + carW * 0.73, y + carH * 0.41);
      ctx.lineTo(x + carW * 0.40, y + carH * 0.41);
      ctx.closePath(); ctx.clip();
      // [BÙI BẰNG] cắt nửa thân trên (0 → 46% chiều cao), giữ đúng tỉ lệ để không méo
      const srcH = sprite.naturalHeight * 0.46;
      const srcW = Math.min(sprite.naturalWidth, srcH * 1.05);
      const srcX = (sprite.naturalWidth - srcW) / 2;
      const winW = carW * 0.33, winH = carH * 0.30;
      const dh = winH * 1.28, dw = dh * (srcW / srcH);
      ctx.drawImage(sprite, srcX, 0, srcW, srcH, x + carW * 0.40 + winW / 2 - dw / 2, y + carH * 0.11 + winH - dh + carH * 0.02, dw, dh);
      ctx.restore();
    }
  
    // 5. Tay nắm cửa & gương chiếu hậu vuông màu đen
    ctx.fillStyle = '#141820';
    roundedRect(x + carW * 0.41, y + carH * 0.47, carW * 0.06, carH * 0.045, 2); ctx.fill();
    roundedRect(x + carW * 0.68, y + carH * 0.34, carW * 0.075, carH * 0.11, 3); ctx.fill();
  
    // 6. Đèn LED trước & đèn hậu đỏ
    ctx.fillStyle = '#ffffff';
    roundedRect(x + carW * 0.91, y + carH * 0.50, carW * 0.065, carH * 0.08, 2); gFill('#8cecff', 12);
    ctx.fillStyle = '#e53935';
    roundedRect(x + carW * 0.04, y + carH * 0.48, carW * 0.035, carH * 0.14, 1.5); ctx.fill();
  
    // 7. Cản nhựa đen nhám & 2 bánh xe 5 chấu
    ctx.fillStyle = '#1c2026';
    ctx.fillRect(x + carW * 0.04, y + carH * 0.76, carW * 0.93, carH * 0.09);
  
    [rearWheelX, frontWheelX].forEach((wx) => {
      ctx.fillStyle = '#1c2026';
      ctx.beginPath(); ctx.arc(wx, wheelY, wheelR * 1.26, Math.PI, 0); ctx.fill();
      ctx.save(); ctx.translate(wx, wheelY); ctx.rotate(spin);
      ctx.fillStyle = '#12151a'; ctx.beginPath(); ctx.arc(0, 0, wheelR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d8dee8'; ctx.beginPath(); ctx.arc(0, 0, wheelR * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#262d38'; ctx.lineWidth = 2.2;
      for (let i = 0; i < 5; i++) { ctx.rotate((Math.PI * 2) / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, wheelR * 0.58); ctx.stroke(); }
      ctx.fillStyle = '#12151a'; ctx.beginPath(); ctx.arc(0, 0, wheelR * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  
    // 8. Tia sét xanh báo hiệu xe điện
    ctx.fillStyle = '#19d3c5';
    ctx.beginPath();
    ctx.moveTo(x + carW * 0.54, y + carH * 0.53); ctx.lineTo(x + carW * 0.50, y + carH * 0.62);
    ctx.lineTo(x + carW * 0.54, y + carH * 0.62); ctx.lineTo(x + carW * 0.52, y + carH * 0.70);
    ctx.lineTo(x + carW * 0.58, y + carH * 0.60); ctx.lineTo(x + carW * 0.54, y + carH * 0.60);
    ctx.closePath(); ctx.fill();
  
    ctx.restore();
  }

  // ===== [SKIN S+] Mu Rát · Thiên Luân Kiếm Thánh =====
  let tk = {};
  const tkReset = () => { tk = { pass: 0, marks: 0, markAt: -9, grace: 0, was: false, next: 0, slashes: [], casts: 0, until: 0, total: 0, finale: false, seen: new WeakSet() }; };
  tkReset();
  const tkActive = () => elapsedRun < tk.until;
  const tkPer = () => (upgrades.murat >= 2 ? 4 : 5);
  function tkCast(auto = false) {
    if (!muratSkinOn() || state !== 'running' || tkActive() || tk.marks < tkPer()) return;
    tk.total = Math.round(skillDuration('murat') * (auto ? 0.6 : 1) * 10) / 10;   // tự cứu nguy: còn 60% thời gian
    tk.until = elapsedRun + tk.total; tk.marks = tk.pass = 0; tk.finale = false;
    skillActiveUntil = tk.until; skillTriggered = true; runSkillCount++;
    if (++tk.casts % 3 === 0 && spareHits < runMaxSpare) { spareHits++; updateShield(false); phatPopup('+1 GIÁP THÁNH QUANG!', '#7dffb0'); }
    tanFlash = Math.max(tanFlash, 0.25);
    showToast('⚔️ THIÊN LUÂN PHÁN QUYẾT!');
    burst(player.x + player.width / 2, player.y + player.height / 2, 30, false, '#ffd84a');
    playTone(520, 0.25, 'triangle', 0.04);
  }
  function tkSlice(o) {
    ninjaSlice(o);
    unlinkCoconutDecor(o);
  }
  function tkAutoSave() {
    if (!muratSkinOn() || state !== 'running' || tkActive() || tk.marks < tkPer()) return false;
    tkCast(true); showToast('⚔️ THIÊN LUÂN HỘ THỂ! Tự động kích hoạt cứu nguy!'); return true;
  }
  function tkUpdate(dt) {
    if (!muratSkinOn()) return;
    const on = tkActive();
    nextSkillAt = Infinity;
    if (tk.was && !on) tk.grace = elapsedRun + 0.6;
    tk.was = on;
    if (elapsedRun < tk.grace) waterPits.forEach((q) => { if (q.x < player.x + 320) q.filled = true; });
    if (on && elapsedRun >= tk.next) {
      tk.next = elapsedRun + 0.2;
      tk.slashes.push({ t: elapsedRun, x: player.x + player.width, y: player.y + player.height * (0.2 + Math.random() * 0.7), a: (Math.random() - 0.5) * 1.22 });
    }
    tk.slashes = tk.slashes.filter((q) => elapsedRun - q.t < 0.55);
    for (const q of tk.slashes) {
      const d = Math.min(1, (elapsedRun - q.t) / 0.2) * 380, x = q.x + Math.cos(q.a) * d, y = q.y + Math.sin(q.a) * d;
      for (const o of obstacles) if (!o.destroyedByNinja && x > o.x && x < o.x + o.w + 30 && y > o.y - 25 && y < o.y + o.h + 25) tkSlice(o);
    }
    for (const o of [...obstacles, ...waterPits]) {
      if (!tk.seen.has(o) && o.x + o.w < player.x) {
        tk.seen.add(o);
        if (!on && !o.destroyedByNinja && tk.marks < tkPer() && ++tk.pass >= tkPer()) { tk.pass = 0; tk.marks++; tk.markAt = worldTime; }
      }
    }
    if (on) {
      for (const o of [...obstacles, ...waterPits]) o.x -= speed * dt * (upgrades.murat >= 3 ? 0.25 : 0.15);   // lướt 1,15× · Lv3 1,25×
      waterPits.forEach((p) => { if (p.x < player.x + 380) p.filled = true; });
      const end = tk.until - elapsedRun <= 0.6 && !tk.finale;
      if (end) {
        tk.finale = true; screenShake = 0.45; tanFlash = Math.max(tanFlash, 0.35); playTone(110, 0.5, 'sawtooth', 0.06);
        waterPits.forEach((p) => { p.filled = true; });
        if (bossMode) window.GameBridge?.boss?.onRiderStrike?.(15);
      }
      for (const o of obstacles) {
        if (!o.destroyedByNinja && o.x + o.w > player.x && o.x < (end ? width : player.x + player.width + 70)) tkSlice(o);
      }
    }
  }
  const TK_G = '#ffd84a', TK_C = '#38e8ff', TK_D = '#0b192c';
  const tkPath = (pts) => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath(); };
  const tkRing = (x, y, r, sy, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, r, r * sy, 0, 0, 7); gStroke(c, w * 3); };
  function tkSword(x, y, ang, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    // lưỡi 2 lớp: xanh ngọc -> trắng
    const g = ctx.createLinearGradient(0, 0, 0, -52); g.addColorStop(0, '#00a8cc'); g.addColorStop(0.5, TK_C); g.addColorStop(1, '#ffffff');
    tkPath([[-6, 0], [-4, -38], [0, -54], [4, -38], [6, 0]]); ctx.fillStyle = g; gFill(TK_C, 7);
    ctx.strokeStyle = TK_D; ctx.lineWidth = 0.8; ctx.stroke();
    tkPath([[-2, 0], [-1.2, -40], [0, -46], [1.2, -40], [2, 0]]); ctx.fillStyle = '#ffb300'; ctx.fill();
    ctx.strokeStyle = TK_D; ctx.beginPath();   // cổ văn
    for (let i = 7; i < 38; i += 7) { ctx.moveTo(-1.5, -i); ctx.lineTo(1.5, -i - 2.5); ctx.lineTo(-1.5, -i - 5); }
    ctx.stroke();
    // chắn kiếm cánh rồng
    [-1, 1].forEach((d) => {
      tkPath([[0, -3], [d * 9, -2], [d * 19, -12], [d * 15, -3], [d * 20, -2], [d * 11, 4], [0, 5]]);
      ctx.fillStyle = TK_G; gFill('#ffb300', 4); ctx.stroke();
    });
    ctx.fillStyle = TK_C; ctx.beginPath(); ctx.arc(0, 1, 3.5, 0, 7); gFill(TK_C, 6);
    ctx.fillStyle = TK_D; ctx.fillRect(-2.5, 5, 5, 12);
    ctx.strokeStyle = TK_G; ctx.beginPath(); for (let i = 7; i < 17; i += 3) { ctx.moveTo(-2.5, i); ctx.lineTo(2.5, i + 2); } ctx.stroke();
    tkPath([[0, 16], [4, 21], [0, 26], [-4, 21]]); ctx.fillStyle = TK_C; gFill(TK_C, 6);
    ctx.fillStyle = TK_G;   // đốm lửa quanh mũi
    for (let i = 0; i < 3; i++) { const q = (worldTime * 1.3 + i / 3) % 1; ctx.fillRect(Math.sin(i * 2 + worldTime * 5) * 9, -52 + q * 20, 2 * (1 - q) + 0.5, 2 * (1 - q) + 0.5); }
    ctx.restore();
  }
  function tkWheel(cx, cy, R, t, lit) {
    [[R, TK_G, 1], [R * 0.68, TK_C, -1.5]].forEach(([r, c, d]) => {
      tkRing(cx, cy, r, 1, c, 2.5);
      for (let i = 0; i < 8; i++) {
        const a = t * d + i * Math.PI / 4, P = (rr, da) => [cx + Math.cos(a + da) * rr, cy + Math.sin(a + da) * rr];
        tkPath([P(r, -0.1), P(r * 1.3, 0), P(r, 0.1)]); ctx.fillStyle = c; gFill(c, 3);
      }
    });
    for (let i = 0; i < lit; i++) { const a = t * 0.6 + i * 6.283 / tkPer(); tkSword(cx + Math.cos(a) * R, cy + Math.sin(a) * R, a + 1.57, R / 80); }
  }
  function tkDrawBack() {
    if (!muratSkinOn() || state !== 'running') return;
    const on = tkActive(), full = tk.marks >= tkPer(), t = worldTime * (on || full ? 2.4 : 0.8);
    const w = player.width, h = player.height, cx = player.x + w * 0.3, cy = player.y + h * 0.35, R = h * 0.42;
    ctx.save();
    if (on && tkSprite.naturalWidth) {   // dư ảnh tốc độ
      const sw = h * tkSprite.naturalWidth / tkSprite.naturalHeight, img = tanTinted(tkSprite, TK_C) || tkSprite;
      for (let i = 3; i > 0; i--) { ctx.globalAlpha = 0.32 - i * 0.08; ctx.drawImage(img, player.x + w / 2 - sw / 2 - i * 22, player.y + i * 2, sw, h); }
      ctx.globalAlpha = 1;
    }
    const left = tk.until - elapsedRun;
    if (on && left <= 1.6) {   // Thiên Luân phóng to giữa trời
      const q = Math.min(1, (1.6 - left) / 0.5);
      tkWheel(cx + (width * 0.55 - cx) * q, cy + (height * 0.28 - cy) * q, R + q * h * 0.9, t * 2, tkPer());
    } else tkWheel(cx, cy, R, t, on ? tkPer() : tk.marks);
    if (full && !on) { const q = (worldTime * 1.5) % 1; ctx.globalAlpha = 1 - q; tkRing(cx, cy, R * (1 + q), 1, TK_C, 2); }
    const m = worldTime - tk.markAt;
    if (m >= 0 && m < 0.4) { ctx.globalAlpha = 1 - m / 0.4; tkRing(cx, cy, R * (1 + m * 3), 1, '#ffffff', 3); }
    ctx.globalAlpha = 1;
    if (on) {   // bát quái trận đồ 3D
      const x = player.x + w / 2, y = groundY, r = w * 1.5;
      tkRing(x, y, r, 0.25, TK_C, 3); tkRing(x, y, r * 0.75, 0.25, TK_G, 2); tkRing(x, y, r * 0.35, 0.25, '#ffffff', 1.5);
      ctx.translate(x, y); ctx.scale(1, 0.25);
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate(-worldTime * 1.6 + i * Math.PI / 4); ctx.fillStyle = TK_G;
        for (let j = 0; j < 3; j++) { const bw = r * 0.22; if ((i >> j) & 1) ctx.fillRect(-bw / 2, -r * 0.45 - j * 8, bw, 5); else { ctx.fillRect(-bw / 2, -r * 0.45 - j * 8, bw * 0.4, 5); ctx.fillRect(bw * 0.1, -r * 0.45 - j * 8, bw * 0.4, 5); } }
        ctx.fillRect(-2, -r, 4, r * 0.12); ctx.restore();
      }
      for (let i = 0; i < 14; i++) {   // lửa xanh ngọc rìa trận
        const a = i * 0.449 + worldTime, fx = Math.cos(a) * r, fy = Math.sin(a) * r, fh = 30 + 25 * Math.sin(worldTime * 11 + i * 3);
        tkPath([[fx - 7, fy], [fx + 3, fy - fh * 2], [fx + 7, fy]]); ctx.fillStyle = 'rgba(56,232,255,0.55)'; ctx.fill();
      }
    }
    ctx.restore();
  }
  function tkDrawFront() {
    if (!muratSkinOn() || state !== 'running') return;
    if (elapsedRun < tk.grace) { const q = 1 - (tk.grace - elapsedRun) / 0.6; ctx.save(); ctx.globalAlpha = 1 - q; tkRing(player.x + player.width / 2, groundY, 30 + q * 290, 0.22, TK_C, 5); tkRing(player.x + player.width / 2, groundY, 20 + q * 200, 0.22, TK_G, 3); ctx.restore(); }
    if (!tkActive()) return;
    const px = player.x + player.width, py = player.y + player.height / 2, left = tk.until - elapsedRun, age = tk.total - left;
    ctx.save();
    for (const q of tk.slashes) {
      const k = elapsedRun - q.t, m = Math.min(1, k / 0.2), fade = k < 0.35 ? 1 : Math.max(0, (0.55 - k) / 0.2);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.globalAlpha = fade;
      const x = m * 380;
      [[TK_C, 48, -12], [TK_G, 40, 0], ['#ffffff', 32, 6]].forEach(([c, r, off]) => {
        ctx.beginPath(); ctx.moveTo(x + off - r, -r); ctx.quadraticCurveTo(x + off + r, 0, x + off - r, r); ctx.quadraticCurveTo(x + off, 0, x + off - r, -r); ctx.fillStyle = c; gFill(c, 6);
      });
      if (k < 0.2) { ctx.globalAlpha = 0.75; tkPath([[x - 64, -14], [x - 40, -18], [x - 34, 8], [x - 80, 22]]); ctx.fillStyle = TK_D; gFill(TK_C, 7); ctx.beginPath(); ctx.arc(x - 48, -24, 7, 0, 7); ctx.fill(); tkSword(x - 36, -4, 1.9, 0.8); }
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? TK_G : TK_C; ctx.fillRect(x - 20 - i * 34, Math.sin(i * 4 + q.t * 9) * 26 * (1 + k * 2), 4, 4); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (age < 0.7) {   // bùng nổ Thánh Quang
      const q = age / 0.7; ctx.globalAlpha = 1 - q;
      [-70, 90].forEach((dx) => [[46, 'rgba(56,232,255,0.3)'], [24, 'rgba(255,216,74,0.55)'], [6, '#ffffff']].forEach(([w, c]) => { ctx.fillStyle = c; gFillRect(c, 6, px + dx - w / 2, 0, w, groundY); }));
      ctx.font = '900 22px serif'; ctx.textAlign = 'center';
      ['卍', '空', '斬', '聖', '卍', '空', '斬', '聖'].forEach((ch, i) => { const a = i * 0.785 + age * 7, rr = 60 + i * 6; ctx.fillStyle = i % 2 ? TK_G : '#ffffff'; gFillText(TK_C, 7, ch, px - 30 + Math.cos(a) * rr, py + 40 - q * 260 + Math.sin(a) * 22 - i * 8); });
      tkRing(px, py, 40 + q * 360, 0.45, TK_G, 6); tkRing(px, py, 20 + q * 260, 0.7, TK_C, 4);
      for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? TK_C : '#ffffff'; ctx.fillRect(((i * 137 + q * 1400) % (width + 200)) - 200, (i * 71) % height, 140, 2); }
    }
    if (age < 1.4) {   // banner thư pháp nghiêng
      ctx.globalAlpha = Math.min(1, (1.4 - age) * 3);
      ctx.translate(width / 2, 92); ctx.rotate(-0.06); const k = 1 + Math.max(0, 0.2 - age) * 3; ctx.scale(k, k);
      const bw = Math.min(width * 0.9, 340); tkPath([[-bw / 2, -24], [bw / 2 + 14, -28], [bw / 2 - 8, 14], [-bw / 2 - 16, 18]]); ctx.fillStyle = 'rgba(11,25,44,0.8)'; ctx.fill();
      ctx.font = 'italic 900 ' + Math.round(bw / 15) + 'px serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffb300'; gStrokeText(TK_C, 10, 'THIÊN LUÂN PHÁN QUYẾT', 0, 2);
      ctx.fillStyle = '#ffffff'; ctx.fillText('THIÊN LUÂN PHÁN QUYẾT', 0, 2);
    }
    ctx.restore(); ctx.save();
    if (left <= 1.2) {   // VẠN LUÂN TRẢM THIÊN
      const x = Math.min(width - 60, px + 170), fall = Math.max(0, Math.min(1, (0.78 - left) / 0.18));
      for (let i = 0; i < 6; i++) {
        const m = Math.max(0, Math.min(1, (1.2 - i * 0.05 - left) / 0.22));
        if (!m) continue;
        const ex = x + [-130, -85, -45, 45, 85, 130][i], sx = width * 0.55, sy = height * 0.28;
        tkSword(sx + (ex - sx) * m, sy + (groundY - 55 - sy) * m, Math.atan2(sx - ex, groundY - sy), 1.5);
        if (m === 1) tkRing(ex, groundY, 22, 0.25, i % 2 ? TK_C : TK_G, 2);
      }
      if (tk.finale) {
        const q = 1 - left / 0.6; ctx.globalAlpha = Math.max(0, 1 - q);
        [[120, 'rgba(56,232,255,0.3)'], [64, 'rgba(255,216,74,0.6)'], [22, '#ffffff']].forEach(([bw, c]) => { ctx.fillStyle = c; ctx.fillRect(x - bw / 2, 0, bw, groundY); });
        tkRing(x, groundY, q * width, 0.22, TK_G, 8); tkRing(x, groundY, q * width * 0.7, 0.22, TK_C, 5);
        ctx.globalAlpha = 1 - q * 0.5;
        for (let i = 0; i < 6; i++) {   // vết nứt không gian
          const d = i % 2 ? 1 : -1, len = 60 + i * 28; ctx.strokeStyle = i % 3 ? TK_G : TK_C; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x + d * len * 0.35, groundY + 4 + i * 3); ctx.lineTo(x + d * len * 0.6, groundY - 3 + i * 2); ctx.lineTo(x + d * len, groundY + 8 + i * 3); gStroke(ctx.strokeStyle, 7);
        }
        ctx.globalAlpha = 1;
      }
      const k = groundY / 80;
      if (fall) tkSword(x, -20 + (groundY - 54 * k + 20) * fall * fall, Math.PI, k);
    }
    ctx.restore();
  }
  function drawPlayer() { plDrawBack(); tkDrawBack(); drawPlayerBase(); tkDrawFront(); plDrawFront(); }

  function drawPlayerBase() {
    const skillActive = state === 'running' && elapsedRun < skillActiveUntil && skillTriggered;
    if (skillActive && selectedCharacter === 'duy') {
      ctx.save();
      ctx.strokeStyle = `rgba(74, 160, 92, ${0.45 + Math.sin(worldTime * 14) * 0.2})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(player.x + player.width / 2, player.y + player.height / 2, player.width * .62, player.height * .58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (skillActive && selectedCharacter === 'tan' && !tanNikaOn('tan') && tanBaseForm === 'broom') {   // [TÂN GEAR] Gear 2/3/4 có hào quang riêng
      // NÉM CHỔI: vòng hào quang vàng cam quanh Tân (miễn nhiễm va chạm).
      ctx.save();
      ctx.strokeStyle = `rgba(255, 176, 46, ${0.5 + Math.sin(worldTime * 14) * 0.2})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(player.x + player.width * 0.42, player.y + player.height / 2, player.width * .6, player.height * .58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (skillActive && isRider() && riderMounted) {
      // Chiến Mã Sấm Sét: hào quang điện vàng quanh ngựa (miễn nhiễm va chạm 100%)
      ctx.save();
      const pulse = Math.sin(worldTime * 16) * 0.2;
      ctx.strokeStyle = `rgba(255, 219, 77, ${0.6 + pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(player.x + player.width / 2, player.y + player.height * 0.5, player.width * 1.2, player.height * 0.62, 0, 0, Math.PI * 2);
      gStroke('#ffe66b', 16);   // fake glow
      ctx.restore();
    }
    if (skillActive && isRider() && riderMounted) {
      // Sét Gầm: tia lửa điện lách tách dọc lưng và chân ngựa.
      ctx.save();
      ctx.strokeStyle = '#ffe14d';   // drawBoltPath tự có vầng fake glow
      for (let i = 0; i < 5; i++) {
        if (vfxRandom(0, 1) < 0.4) continue;
        const onBack = i < 3;
        const bx = player.x + player.width * (onBack ? vfxRandom(0.2, 0.8) : vfxRandom(0.15, 0.85));
        const by = onBack ? player.y + player.height * vfxRandom(0.3, 0.42) : player.y + player.height * vfxRandom(0.72, 0.95);
        drawBoltPath(makeZigzag(bx, by, bx + vfxRandom(-12, 12), by + vfxRandom(-14, 14), 4, 4), vfxRandom(0.6, 1), 1.6);
      }
      ctx.restore();
    }
    if (skillActive && selectedCharacter === 'phat') drawPhatAura();
    if (selectedCharacter === 'duyquandoi' && (skillActive || squadGuards > 0)) {
      // CHI VIỆN: khi bật chiêu hiện đủ hai đồng đội; sau chiêu chỉ còn số hộ vệ chưa dùng.
      const cs = squadSprite;
      const cw = cs.naturalWidth && cs.naturalHeight ? player.height * (cs.naturalWidth / cs.naturalHeight) : player.width;
      const frontX = player.x + 48;
      const backX = player.x - 42;
      const showFront = skillActive || squadGuards >= 2;
      const showBack = skillActive || squadGuards >= 1;

      // Hào quang miễn nhiễm chỉ tồn tại trong thời gian Chi viện đang hoạt động.
      if (skillActive) {
        const left = Math.min(backX, player.x);
        const right = Math.max(showFront ? frontX + cw : player.x + player.width, player.x + player.width);
        const cy = (Math.min(squadY[0], squadY[1], player.y) + Math.max(squadY[0], squadY[1], player.y) + player.height) / 2;
        ctx.save();
        const pulse = Math.sin(worldTime * 14) * 0.2;
        ctx.fillStyle = `rgba(74, 160, 92, ${0.10 + pulse * 0.2})`;
        ctx.strokeStyle = `rgba(74, 160, 92, ${0.5 + pulse})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse((left + right) / 2, cy, (right - left) / 2 + 10, player.height * 0.62, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      if (cs.complete && cs.naturalWidth > 0) {
        const companions = [];
        if (showBack) companions.push([backX, squadY[1], 1.6]);
        if (showFront) companions.push([frontX, squadY[0], 0]);
        companions.forEach(([x, y, phaseShift]) => {
          const grounded = Math.abs(y - player.y) < 1.5 && player.onGround;
          const bob = grounded ? Math.abs(Math.sin(player.runPhase + phaseShift)) * 2 : 0;
          const feetGap = clamp((groundY - (y + player.height)) / 120, 0, 1);
          ctx.fillStyle = `rgba(48, 82, 45, ${0.15 - feetGap * 0.08})`;
          ctx.beginPath(); ctx.ellipse(x + cw * 0.48, groundY + 2, cw * (0.39 - feetGap * 0.12), 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(cs, x, y + bob, cw, player.height);
          ctx.globalAlpha = 1;
        });
      }
    }
    let tienSquadFront = null;
    const tienTrioOn = selectedCharacter === 'tien' && tienSkinOn('tien');
    if (tienTrioOn) {
      // V20.1: ba anh em luôn chạy cùng nhau; skill chỉ bật hào quang miễn nhiễm.
      const ds = squadSprite;
      const ts = trongSprite;
      const dw = ds.naturalWidth && ds.naturalHeight ? player.height * (ds.naturalWidth / ds.naturalHeight) : player.width;
      const tw = ts.naturalWidth && ts.naturalHeight ? player.height * (ts.naturalWidth / ts.naturalHeight) : player.width;
      const frontX = player.x + 36;
      const backX = player.x - 46;
      const left = Math.min(backX, player.x);
      const right = Math.max(frontX + dw, player.x + player.width);
      if (skillActive) {
        // Vòng hào quang kép xanh điện + vàng bao quanh cả 3 nhân vật (Fake Glow)
        const pulse = Math.sin(worldTime * 14) * 0.2;
        const hcx = (left + right) / 2, hcy = player.y + player.height / 2;
        const hrx = (right - left) / 2 + 14, hry = player.height * 0.68;
        ctx.save();
        ctx.fillStyle = `rgba(56, 232, 255, ${0.08 + pulse * 0.15})`;
        ctx.strokeStyle = `rgba(56, 232, 255, ${0.55 + pulse})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(hcx, hcy, hrx, hry, 0, 0, Math.PI * 2);
        gFillStroke('#0088ff', 12);
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.strokeStyle = `rgba(255, 214, 64, ${0.5 - pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(hcx, hcy, hrx - 9, hry - 9, 0, 0, Math.PI * 2);
        gStroke('#ffb300', 8);
        ctx.restore();
      }
      const feetGap = clamp((groundY - (player.y + player.height)) / 120, 0, 1);
      [[backX, tw, 1.6], [frontX, dw, 0]].forEach(([x, w, shift]) => {
        ctx.fillStyle = `rgba(48, 82, 45, ${0.15 - feetGap * 0.08})`;
        ctx.beginPath(); ctx.ellipse(x + w * 0.48, groundY + 2, w * (0.39 - feetGap * 0.12), 4, 0, 0, Math.PI * 2); ctx.fill();
      });
      const bobFor = (shift) => (player.onGround ? Math.abs(Math.sin(player.runPhase + shift)) * 2 : 0);
      if (ts.complete && ts.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(ts, backX, player.y + bobFor(1.6), tw, player.height);
      }
      // Tia lửa điện vàng lách tách dưới mặt đường quanh chân đội hình
      {
        const sparkA = (skillActive ? 1 : 0.6) * (1 - feetGap);
        if (sparkA > 0.05) {
          for (let i = 0; i < 6; i++) {
            if (Math.random() > 0.55) continue;
            const sx = left + vfxRandom(-6, (right - left) + 6);
            drawBoltPath(makeZigzag(sx, groundY + 2, sx + vfxRandom(-16, 16), groundY - vfxRandom(6, 18), 3, 4), sparkA, 1.6, ['#ffb300', '#ffe14d', '#fff8c4']);
          }
        }
      }
      tienSquadFront = { sprite: ds, x: frontX, w: dw, bob: bobFor(0), backX, tw, skillOn: skillActive };
    }
    if (skillActive && selectedCharacter === 'murat' && !muratSkinOn()) {
      // Mu Rát becomes a translucent ghost while a bright duplicate repeatedly dashes ahead.
      ctx.save();
      ctx.globalAlpha = 0.78;
      if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.drawImage(sprite, muRatCloneX, player.y, player.width, player.height);
        drawMuRatTint(sprite, muRatCloneX, player.y, player.width, player.height);   // thay filter + shadow: phủ cyan 'lighter'
      }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.38 + Math.sin(worldTime * 12) * 0.08;   // đóng ở cuối khối vẽ nhân vật
    }
    if (skillActive && selectedCharacter === 'toduy' && !toduyBuddhaOn()) {
      // Katana vung quanh nhân vật trong lúc Ninja đang bật.
      ctx.save();
      ctx.strokeStyle = `rgba(190, 120, 255, ${0.35 + Math.sin(worldTime * 12) * 0.15})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(player.x + player.width / 2, player.y + player.height / 2, player.width * .75, player.height * .56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.translate(player.x + player.width * 0.85, player.y + player.height * 0.45);
      ctx.rotate(-0.7 + Math.sin(worldTime * 10) * 0.55);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(235,245,255,.96)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(50, 0); gStroke('#9fd8ff', 10);   // lưỡi katana: fake glow
      ctx.restore();
    }
    if (skillActive && selectedCharacter === 'trieu') {
      const tier = score >= 5000 ? 2 : score >= 3000 ? 1 : 0;
      const scale = tier === 2 ? 1.5 : tier === 1 ? 1.25 : 1;
      const travel = (worldTime % 0.9) / 0.9;
      const tx = player.x + player.width * 0.8 + travel * 330;
      const ty = player.y + player.height * 0.27 - Math.sin(travel * Math.PI) * 20;
      ctx.save();
      ctx.globalAlpha = 1 - travel * 0.55;
      ctx.translate(tx, ty);
      ctx.scale((0.45 + travel * 1.05) * scale, (0.45 + travel * 1.05) * scale);
      ctx.font = '900 23px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      const glowC = tier === 2 ? '#ff5a16' : tier === 1 ? '#ff9d00' : '#168cff';
      const glowB = tier === 2 ? 20 : 12;
      ctx.strokeStyle = tier === 2 ? '#ffe34d' : tier === 1 ? '#ff7b00' : '#1676d2';
      ctx.lineWidth = 5; gStrokeText(glowC, glowB, 'VUA LÝ THUYẾT', 0, 0);
      ctx.fillStyle = tier === 2 ? '#ff4b16' : tier === 1 ? '#ffe52e' : '#ffffff';
      ctx.fillText('VUA LÝ THUYẾT', 0, 0);
      ctx.restore();
    }
    if (skillActive && selectedCharacter === 'duongtao') drawDuongTaoWords();
    if (skillActive && selectedCharacter === 'onghai') drawOngHaiPipe();
    if (toduyBuddhaOn() && state === 'running') { drawToDuyAura(skillActive); drawToDuyCloud(false); }   // V26: Vòng Luân Hồi Phật Quang + Cân Đẩu Vân
    drawMessiRam();   // [MESSI] xe buýt lao húc Boss
    if (tnActiveNow()) drawTnBack();   // V28: hào quang + Trọng "Sét" bọc hậu
    else if (tnGuardNow()) drawTnGuardBack();   // V28.1: vòng ma pháp + Trọng "Sét" hộ vệ
    const shadowW = player.width * (player.onGround ? 0.78 : 0.55);
    ctx.fillStyle = `rgba(48, 82, 45, ${player.onGround ? .16 : .08})`;
    ctx.beginPath(); ctx.ellipse(player.x + player.width * .48, groundY + 2, shadowW / 2, 4, 0, 0, Math.PI * 2); ctx.fill();

    if (skillActive && selectedCharacter === 'viet') drawTheWorldAnime(true);

    if (skillActive && selectedCharacter === 'duongtao') {
      drawDuongTaoWheelie();
    } else if (selectedCharacter === 'trongjet' && tjOn) {
      drawJetBike();
    } else if (skillActive && selectedCharacter === 'buibang') {   // [BÙI BẰNG]
      drawEvCar();
    } else if (selectedCharacter === 'messi' && messiDriving) {   // [MESSI]
      drawMessiBus();
    } else if (skillActive && selectedCharacter === 'quang') {
      if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;   // [PERF] bỏ imageSmoothingQuality = 'high'
        ctx.save();   // Quang nghiêng người núp gió, hòa vào thân Light Cycle
        ctx.translate(player.x + player.width * 0.5, player.y + player.height);
        ctx.rotate(0.20);
        ctx.drawImage(sprite, -player.width * 0.5, -player.height - 6, player.width, player.height);
        ctx.restore();
      }
      drawQuangBike();
    }
    else if (skillActive && selectedCharacter === 'tan' && tanNikaOn('tan') && tanNikaSprite.complete && tanNikaSprite.naturalWidth > 0) {
      drawTanNikaBody();   // V25: Hóa Thân Nika
    }
    else if (state === 'running' && !skillActive && selectedCharacter === 'tan' && tanNikaOn('tan') && tanAwakened && tanNikaSprite.complete && tanNikaSprite.naturalWidth > 0) {
      // Sau Thức Tỉnh, lúc hồi chiêu: giữ hình Nika nhưng tỉ lệ chuẩn 1.0× (khớp hitbox), không hào quang sét
      ctx.imageSmoothingEnabled = true;
      const bob = player.onGround ? Math.abs(Math.sin(player.runPhase)) * 2 : 0;
      const w = player.height * (tanNikaSprite.naturalWidth / tanNikaSprite.naturalHeight);   // giữ đúng tỉ lệ ảnh gốc, không bóp ngang
      ctx.drawImage(tanNikaSprite, player.x + player.width / 2 - w / 2, player.y + bob, w, player.height);
    }
    else if (toduyBuddhaOn() && tdSprite.complete && tdSprite.naturalWidth > 0) {
      drawToDuyBuddhaBody();   // V26: Tô Duy Buddha
    }
    else if (tnFormNow()) {
      drawTnFormBody();   // V28.1: Hóa Vai — Trọng Noble tạm ẩn
    }
    else if (duyRamboOn() && rbSprite.complete && rbSprite.naturalWidth > 0) rbDrawBody();
    else if (trongNobleOn() && tnSprite.complete && tnSprite.naturalWidth > 0) {
      drawTrongNobleBody();   // V28: Trọng Noble
    }
    else if (plSel() && state === 'running') plDrawBody();
    else if (stSelected() && !tpRun && stSprite.complete && stSprite.naturalWidth > 0) {
      stDrawBody();   // [SUPER TIẾN] áo choàng đỏ + tư thế bay
    }
    else if (activePlayerImage().complete && activePlayerImage().naturalWidth > 0) {
      // The provided transparent cutout is drawn proportionally, never stretched.
      ctx.imageSmoothingEnabled = true;
      const bob = player.onGround && state === 'running' ? Math.abs(Math.sin(player.runPhase)) * 2 : 0;
      const img = activePlayerImage();
      if ((isRider() && riderMounted) || (selectedCharacter === 'onghai' && onghaiDuyForm) || img === trieuPrimeSprite || img === tkSprite || selectedCharacter === 'duyquandoi') {
        // Ảnh cưỡi ngựa hơi rộng: giữ tỉ lệ gốc và căn giữa theo hitbox
        const hw = player.height * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, player.x + player.width / 2 - hw / 2, player.y + bob, hw, player.height);
      } else if (tanG4Now()) {   // [TÂN GEAR 4] Boundman: phình nguyên ảnh, neo tại chân (hitbox giữ nguyên)
        const press = tanG4Squash > 0;
        const w = player.width * (press ? 1.56 : 1.42), h = player.height * (press ? 0.84 : 1.15);
        const cx = player.x + player.width / 2, feet = player.y + player.height + bob;
        const x = cx - w / 2, y = feet - h, sy = y + h * 0.5, nod = Math.sin(worldTime * 11) * 4;
        const arm = (side, fx, fy) => {
          drawTanHakiArm(cx + side * w * 0.3, sy, fx - 30, fy, 22);
          drawHakiFist(fx, fy, 1.35, 0);
        };
        drawTanHagoromo(cx, y + h * 0.2, w, h * 0.7);
        arm(-1, x - 8, sy + 8 - nod);      // tay trái lùi sau
        ctx.drawImage(img, x, y, w, h);
        drawTanG4Haki(x, y, w, h);
        arm(1, x + w + 26, sy + 12 + nod);  // tay phải đưa trước
      } else {
        const g2 = tanBaseGearNow() && tanBaseForm === 'g2';
        if (g2) {   // khom thấp, neo tại chân
          const ax = player.x + player.width / 2, ay = player.y + player.height + bob;
          ctx.save(); ctx.translate(ax, ay); ctx.scale(1.08, 0.90); ctx.translate(-ax, -ay);
        }
        ctx.drawImage(img, player.x, player.y + bob, player.width, player.height);
        if (g2) {   // [TÂN GEAR 2] da ửng hồng bốc hơi
          const tint = tanTinted(img, '#ff3b5c');
          if (tint) {
            ctx.save();
            ctx.globalAlpha *= 0.48;   // nhân với alpha hiện tại để vẫn nhấp nháy khi bất tử (Boss)
            ctx.globalCompositeOperation = 'source-atop';
            ctx.drawImage(tint, player.x, player.y + bob, player.width, player.height);
            ctx.restore();
          }
          ctx.restore();   // đóng phép co giãn khom người
        }
        if (skillActive && selectedCharacter === 'murat' && !muratSkinOn()) drawMuRatTint(img, player.x, player.y + bob, player.width, player.height);   // thay ctx.filter
      }
    } else {
      // Graceful fallback while the image is loading.
      ctx.fillStyle = '#2d794b'; roundedRect(player.x, player.y, player.width, player.height, 10); ctx.fill();
    }
    if (skillActive && selectedCharacter === 'murat' && !muratSkinOn()) ctx.restore();
    if (stSelected() && state === 'running' && skillActive) stDrawLasers();   // [SUPER TIẾN] 2 tia laser từ mắt
    if (tnActiveNow()) drawTnFront();   // V28: Trọng Riding dẫn đầu + cờ PTT
    else if (tnGuardNow()) drawTnGuardFront();   // V28.1: Trọng Riding hộ vệ
    drawTanNikaBuildup(skillActive);   // V25: khói / mây tích tụ khi đang hồi chiêu
    if (toduyBuddhaOn() && state === 'running') drawToDuyCloud(true);   // V26: cụm mây phía trước chân
    if (tienSquadFront && tienSquadFront.sprite.complete && tienSquadFront.sprite.naturalWidth > 0) {
      // Duy chạy phía trước Tiến (vẽ sau để đứng trước mặt)
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tienSquadFront.sprite, tienSquadFront.x, player.y + tienSquadFront.bob, tienSquadFront.w, player.height);
      // Dây sét năng lượng xanh ngọc liên kết Trọng (sau) → Tiến (giữa) → Duy (trước)
      const ly = player.y + player.height * 0.55;
      const tX = tienSquadFront.backX + tienSquadFront.tw * 0.5;
      const mX = player.x + player.width * 0.5;
      const dX = tienSquadFront.x + tienSquadFront.w * 0.5;
      const linkA = tienSquadFront.skillOn ? 1 : 0.6;
      drawBoltPath(makeZigzag(tX, ly, mX, ly, 6, 9).concat(makeZigzag(mX, ly, dX, ly, 6, 9).slice(1)), linkA, 2.4, ['#0088ff', '#38e8ff', '#ffffff']);
    }
  }

  // =====================================================================
  // V28 — TRỌNG NOBLE: logic Bệ Cắm Cờ PTT + KHỞI NGHĨA PTT + VFX canvas
  // =====================================================================
  function tnResetRun() {
    tnCastCount = 0;
    tnStack = 0;   // V28.1: reset bộ đếm cộng dồn mốc mét khi bắt đầu ván mới
    tnStartScore = 0; tnPending = false; tnBossTimer = TN_BOSS_DROP;
    tnPedestals = []; tnWasActive = false; tnGraceUntil = 0; tnFx = [];
    tnGuard = false; tnGuardUntil = 0; tnForm = null; tnFormUntil = 0; tnFormLen = 0; tnFormTimer = 0;
    tnFinaleFired = false; tnWave = null; tnBanner = null; tnSummon = null; tnCarpetPhase = 0;
  }
  function tnRiderGeom() {
    const img = riderHorseImg;
    const w = img.complete && img.naturalWidth > 0 ? player.height * (img.naturalWidth / img.naturalHeight) : player.width * 1.6;
    return { x: player.x + TN_RIDER_DX, w };
  }
  function tnNobleGeom() {
    const ratio = tnSprite.naturalWidth && tnSprite.naturalHeight ? tnSprite.naturalWidth / tnSprite.naturalHeight : 0.5255;
    const hw = player.height * ratio;
    const bob = player.onGround && state === 'running' ? Math.abs(Math.sin(player.runPhase)) * 2 : 0;
    const x0 = player.x + player.width / 2 - hw / 2, y0 = player.y + bob;
    return { x0, y0, hw, tipX: x0 + hw * TN_POLE_X, tipY: y0 };   // đỉnh cán tre = mép trên của ảnh
  }
  function tnSpawnClear(x, w) {
    return !obstacles.some(o => !o.ignored && o.x < x + w + 50 && o.x + o.w > x - 50) &&
           !waterPits.some(p => p.x < x + w + 40 && p.x + p.w > x - 40);
  }
  function tnKnock(o) {   // Trọng Riding húc văng vật cản (nhẹ hạt/âm để không lag)
    if (!o || o.knockedByRider || o === groundPlatform) return;
    o.knockedByRider = true; o.ignored = true;
    knockedObstacles.push({ ...o, vx: vfxRandom(280, 520), vy: vfxRandom(-720, -460), spin: vfxRandom(-12, 12), angle: 0, life: 1.3, knocked: true });
    burst(o.x + o.w / 2, o.y + o.h / 2, 6, false, '#ffd34d');
    screenShake = Math.max(screenShake, 0.06);
    if (lightningCooldown <= 0) { lightningCooldown = 0.12; playTone(vfxRandom(180, 280), 0.07, 'sawtooth', 0.03); }
  }
  function tnActivate(p) {
    tnGuard = false; tnForm = null; tnGraceUntil = 0; tnFinaleFired = false;   // V28.1: chạm Bệ Cờ mới → kết thúc trạng thái phụ, kích hoạt lại Khởi Nghĩa
    if (!bossMode && tnStack < TN_STACK_MAX) tnStack++;   // V28.1: mốc kế tiếp +100m (tối đa 12 lần, không tính Boss) — tnMilestone() tự cộng theo tnStack
    skillTriggered = true;
    skillActiveUntil = elapsedRun + skillDuration('trong');   // 15s · Lv3 18s · 🔋 +15% · Boss -50%
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    tnFx.push({ type: 'ring', x: p.x + p.w / 2, y: groundY - 10, life: 0.6, max: 0.6, rmax: 150 });
    tnFx.push({ type: 'ring', x: player.x + player.width / 2, y: groundY - 6, life: 0.9, max: 0.9, rmax: 280, color: '#ff3b4a' });
    tnBanner = { life: 1.5, max: 1.5 };
    tnSummon = { life: 0.95, max: 0.95 };
    burst(p.x + p.w / 2, p.y + p.h * 0.4, 22, false, '#ffd34d');
    screenShake = Math.max(screenShake, 0.16);
    lightningFlash = Math.max(lightningFlash, 0.2);
    phatPopup('KHỞI NGHĨA PTT!', '#ffd34d');
    if (++tnCastCount % 3 === 0) grantArmor('+1 GIÁP KHỞI NGHĨA!');
    showToast(`🚩 KHỞI NGHĨA PTT: Trọng Riding dẫn đầu, Trọng “Sét” bọc hậu — miễn nhiễm va chạm trong ${skillDuration('trong')} giây!${!bossMode && tnStack < TN_STACK_MAX ? ` Mốc Bệ Cờ kế tiếp: ${fmt(tnMilestone())}m.` : ''}`);
    playTone(220, 0.22, 'sawtooth', 0.05);
    playTone(660, 0.18, 'triangle', 0.04);
  }
  function tnMakeX(cx, cy) {   // tia sét chữ X đỏ–vàng–xanh (đường zic-zac dựng 1 lần)
    const s = 72;
    return { type: 'x', x: cx, y: cy, life: 0.5, max: 0.5, bolts: [
      { pts: makeZigzag(cx - s, cy - s, cx + s, cy + s, 8, 12), w: 3.2, colors: ['#ff3b4a', '#ffb300', '#fff3b0'] },
      { pts: makeZigzag(cx + s, cy - s, cx - s, cy + s, 8, 12), w: 3.2, colors: ['#49cfff', '#7fe3ff', '#ffffff'] },
      { pts: makeZigzag(cx - s * 0.6, cy + s * 0.6, cx + s * 0.6, cy - s * 0.6, 6, 8), w: 2, colors: ['#ffd34d', '#ffe9a8', '#ffffff'] }
    ] };
  }
  function tnEnterGuard() {   // hết Khởi Nghĩa → 8s Hộ Vệ
    tnGuard = true; tnGuardUntil = elapsedRun + TN_GUARD;
    burst(player.x + player.width * 0.5, player.y + player.height * 0.6, 12, false, '#ffd34d');
    tnFx.push({ type: 'ring', x: player.x + player.width / 2, y: groundY - 6, life: 0.5, max: 0.5, rmax: 110 });
    phatPopup('HỘ VỆ PTT · 8 GIÂY', '#ffe9a8');
    showToast('🛡️ HỘ VỆ PTT: 2 bản sao bám theo 8 giây, đỡ đòn 1 lần — bấm HÓA VAI (nút / phím E · S) để biến hình!');
  }
  function tnClonesLeave(text) {
    tnStartScore = score;   // V28.3: hết Hộ Vệ (hết 8s / bản sao đỡ đòn xong) → bắt đầu đếm mét Bệ Cờ mới
    const x = player.x + player.width * 0.5, y = player.y + player.height * 0.5;
    burst(x - 40, y, 8, false, '#49cfff'); burst(x + 60, y, 8, false, '#ffd34d');
    phatPopup(text, '#ffe9a8');
  }
  // Đỡ đòn khẩn cấp: đúng 1 lần, sau đó cả 2 bản sao rút lui. target = vật cản hoặc hố nước.
  function tnGuardTakeHit(target, isPit) {
    if (!tnGuardNow()) return false;
    tnGuard = false;
    tnGraceUntil = elapsedRun + TN_ABSORB_GRACE;   // 0,8s bất tử hạ cánh
    if (isPit) {
      target.absorbed = true;
      player.velocityY = -player.jumpPower * 0.95;   // nảy lên khỏi hố nước
      player.onGround = false; groundPlatform = null;
      waterGraceUntil = elapsedRun + 1.1;
      waterPits.forEach(p => { if (p !== target && p.x < player.x + 340 && p.x + p.w > player.x - 10) p.filled = true; });
      burst(player.x + player.width * 0.5, groundY - 2, 16, false, '#9be4ff');
    } else {
      target.ignored = true;
      tnKnock(target);   // hất văng vật cản
    }
    tnFx.push({ type: 'ring', x: player.x + player.width / 2, y: groundY - 6, life: 0.55, max: 0.55, rmax: 130 });
    screenShake = Math.max(screenShake, 0.12);
    phatPopup('BẢN SAO ĐỠ ĐÒN!', '#ffd34d');
    showToast('🛡️ BẢN SAO ĐỠ ĐÒN THAY! Hộ Vệ rút lui, bạn bất tử 0,8 giây.');
    playTone(260, 0.16, 'triangle', 0.045);
    tnClonesLeave('HỘ VỆ RÚT LUI');
    return true;
  }
  // Kỹ năng chủ động HÓA VAI (nút #phatBtn / phím E · S) — chỉ trong cửa sổ Hộ Vệ
  function tnHoaVai() {
    if (!tnGuardNow()) return false;
    tnForm = Math.random() < 0.5 ? 'rider' : 'set';   // 50/50, không dùng gameRand
    tnFormLen = tnFormSeconds(); tnFormUntil = elapsedRun + tnFormLen;
    tnGuard = false;   // kết thúc Hộ Vệ: bản sao còn lại rút lui, mỗi chu kỳ chỉ Hóa Vai 1 lần
    tnFormTimer = 0; tnFormPrevGround = player.onGround;
    const cx = player.x + player.width / 2, cy = player.y + player.height * 0.5;
    tnFx.push(tnMakeX(cx, cy));
    tnFx.push({ type: 'flash', x: cx, y: cy, life: 0.28, max: 0.28 });
    lightningFlash = Math.max(lightningFlash, 0.15);
    burst(cx, cy, 20, false, '#ffd34d'); burst(cx, cy, 10, false, '#49cfff');
    screenShake = Math.max(screenShake, 0.14);
    const isR = tnForm === 'rider';
    phatPopup(isR ? 'HÓA VAI: TRỌNG RIDING!' : 'HÓA VAI: TRỌNG “SÉT”!', isR ? '#ffd34d' : '#49cfff');
    showToast(isR ? `🐎 HÓA VAI TRỌNG RIDING ${tnFormLen}s: miễn nhiễm, tự phóng Sét Gầm + xung chấn tiếp đất!` : `⚡ HÓA VAI TRỌNG “SÉT” ${tnFormLen}s: miễn nhiễm, sấm sét liên tục phá vật cản trong 360px!`);
    playTone(180, 0.2, 'sawtooth', 0.05); playTone(880, 0.14, 'square', 0.03);
    if (isR) {   // Sét Gầm pha 1: phá vật cản & lấp hố nước trong 360px phía trước
      const reach = player.x + RIDER_STRIKE_RANGE;
      obstacles.forEach(o => { if (o === groundPlatform || o.destroyedByLightning || o.x <= player.x - 4 || o.x >= reach) return; riderLightningStrike(o); });
      waterPits.forEach(pit => { if (!pit.absorbed && !pit.filled && pit.x < reach && pit.x + pit.w > player.x - 4) pit.filled = true; });
      if (bossMode) window.GameBridge?.boss?.onRiderStrike?.(RIDER_BOSS_DAMAGE);
      spawnRiderBolts();
    }
    return true;
  }
  function tnEndForm() {   // hết Hóa Vai → quay lại Trọng Noble + 0,6s bất tử hạ cánh
    tnForm = null; tnGraceUntil = elapsedRun + TN_FORM_GRACE;
    tnStartScore = score;   // V28.3: hết Hóa Vai → bắt đầu đếm mét Bệ Cờ mới
    const cx = player.x + player.width / 2, cy = player.y + player.height * 0.5;
    tnFx.push({ type: 'flash', x: cx, y: cy, life: 0.22, max: 0.22 });
    tnFx.push({ type: 'ring', x: cx, y: groundY - 6, life: 0.45, max: 0.45, rmax: 100 });
    burst(cx, cy, 12, false, '#ffd34d');
    phatPopup('HẠ CÁNH AN TOÀN', '#ffe9a8');
  }
  function tnRiderShock() {   // xung chấn tiếp đất của Trọng Riding (không thưởng Coin)
    spawnRiderWave();
    const reach = player.x + RIDER_SHOCK_RANGE;
    if (bossMode) window.GameBridge?.boss?.onRiderShockwave?.({ ahead: player.x + player.width * 0.5, reach, range: RIDER_SHOCK_RANGE });
    else obstacles.forEach(o => { if (o === groundPlatform || o.destroyedByLightning || o.x <= player.x + player.width * 0.5 || o.x >= reach) return; riderLightningStrike(o); });
    burst(player.x + player.width * 0.5, groundY, 12, true, '#ffe66b');
    playTone(420, 0.1, 'triangle', 0.03);
  }
  function tnFillPits(from, to) {
    waterPits.forEach(pit => {
      if (!pit.filled && pit.x < to && pit.x + pit.w > from) {
        pit.filled = true;
        if (pit.x < width) burst(pit.x + pit.w / 2, groundY - 4, 6, false, '#70e8ff');
      }
    });
  }
  function tnTickForm(dt) {
    const landed = player.onGround && !tnFormPrevGround;
    tnFormPrevGround = player.onGround;
    // vật cản chạm thân → đánh tan ngay (miễn nhiễm)
    obstacles.forEach(o => {
      if (o === groundPlatform || o.destroyedByLightning || o.knockedByRider) return;
      if (o.x < player.x + player.width + 20 && o.x + o.w > player.x - 10) riderLightningStrike(o);
    });
    tnFormTimer -= dt;
    if (tnForm === 'rider') {
      if (landed) tnRiderShock();   // xung chấn tiếp đất phá vật cản trong 250px
      if (tnFormTimer <= 0) { tnFormTimer = 0.45; riderAutoStrike(); }   // tự phóng Sét Gầm
      tnFillPits(player.x - 40, player.x + player.width + 130);
    } else {
      if (tnFormTimer <= 0) {   // sấm sét liên tục trong tầm 360px
        tnFormTimer = 0.3;
        if (bossMode) riderAutoStrike();
        else {
          const reach = player.x + RIDER_STRIKE_RANGE;
          obstacles.forEach(o => { if (o === groundPlatform || o.destroyedByLightning || o.x <= player.x - 4 || o.x >= reach) return; riderLightningStrike(o); });
          const tx = player.x + vfxRandom(80, RIDER_STRIKE_RANGE);
          riderVfx.push({ kind: 'bolt', pts: makeZigzag(tx + vfxRandom(-20, 20), 0, tx, groundY, 10, 14), life: 0.22, max: 0.22, width: 3 });
        }
      }
      tnFillPits(player.x - 40, player.x + RIDER_STRIKE_RANGE);
    }
  }
  function tnFireFinale(front) {   // Tam Long Hợp Kích: lưỡi sóng kiếm khí hình cung lao 450px
    tnFinaleFired = true;
    tnWave = { x0: front, x: front, t: 0, dur: 0.5, y: groundY - 110 };
    lightningFlash = Math.max(lightningFlash, 0.3);
    screenShake = Math.max(screenShake, 0.22);
    phatPopup('TAM LONG HỢP KÍCH!', '#ff3b4a');
    playTone(150, 0.3, 'sawtooth', 0.06); playTone(520, 0.2, 'triangle', 0.04);
    if (bossMode) window.GameBridge?.boss?.onRiderShockwave?.({ ahead: front, reach: front + TN_FINALE_RANGE, range: TN_FINALE_RANGE });
  }
  function tnStepWave(dt) {
    if (!tnWave) return;
    const w = tnWave; w.t += dt;
    const k = Math.min(1, w.t / w.dur);
    w.x = w.x0 + TN_FINALE_RANGE * (1 - (1 - k) * (1 - k));
    obstacles.forEach(o => {
      if (o.knockedByRider || o === groundPlatform) return;
      if (o.x < w.x + 30 && o.x + o.w > w.x0 - 10) tnKnock(o);
    });
    tnFillPits(w.x0 - 20, w.x + 30);
    if (w.t >= w.dur + 0.18) tnWave = null;
  }
  function updateTrongNoble(dt, skillActive) {
    tnFx.forEach(f => { f.life -= dt; });
    tnFx = tnFx.filter(f => f.life > 0);
    if (tnBanner) { tnBanner.life -= dt; if (tnBanner.life <= 0) tnBanner = null; }
    if (tnSummon) { tnSummon.life -= dt; if (tnSummon.life <= 0) tnSummon = null; }
    if (riderVfx.length && !isRider()) { riderVfx.forEach(f => { f.life -= dt; }); riderVfx = riderVfx.filter(f => f.life > 0); }   // riderVfx chỉ tự tàn khi chơi Trọng Riding
    if (!trongNobleOn() || state !== 'running') {
      tnPedestals = []; tnWasActive = false; tnGuard = false; tnForm = null; tnWave = null; tnBanner = null; tnSummon = null;
      return;
    }

    // Hết Khởi Nghĩa → cửa sổ Hộ Vệ 8 giây
    if (tnWasActive && !skillActive) { tnEnterGuard(); }   // V28.3: hết Khởi Nghĩa → vào Hộ Vệ; mốc đếm mét Bệ Cờ chỉ chốt khi hết hẳn Hộ Vệ / Hóa Vai
    tnWasActive = skillActive;

    // Mốc sinh Bệ Cờ: mỗi 1.500m (Lv2 1.300m) + 100m × số lần đã chạm · trận Boss: tự rơi mỗi 26s (đồng hồ chỉ chạy khi không Khởi Nghĩa)
    if (!skillActive) {
      if (bossMode) {
        tnBossTimer -= dt;
        if (tnBossTimer <= 0) { tnBossTimer += TN_BOSS_DROP; if (!tnPending && !tnPedestals.length) tnPending = true; }
      } else if (!tpCopy && !tnGuardNow() && !tnFormNow() && !tnGuard && tnForm === null) {   // V28.3: đang Hộ Vệ / Hóa Vai → quãng đường KHÔNG tính vào mốc Bệ Cờ (tnGuard/tnForm: chặn cả khung hình hết giờ trước khi được dọn)
        if (score < tnStartScore) tnStartScore = score;   // Racing: về 0m → đồng bộ lại mốc bắt đầu
        if (score - tnStartScore >= tnMilestone()) {   // V28.2: chỉ tính quãng đường chạy SAU KHI hết Khởi Nghĩa PTT
          tnStartScore = score;
          if (!tnPending && !tnPedestals.length) tnPending = true;
        }
      }
    }
    if (tnPending && !skillActive) {
      if (bossMode) {
        tnPedestals.push({ x: player.x + 170, y: -60, w: 40, h: 46, vy: 0, falling: true, phase: vfxRandom(0, 6.28) });
        tnPending = false;
        showToast('🚩 BỆ CỜ PTT rơi từ trên trời — chạm vào để KHỞI NGHĨA!');
      } else if (tnSpawnClear(width + 30, 40)) {
        tnPedestals.push({ x: width + 30, y: groundY - 46, w: 40, h: 46, vy: 0, falling: false, phase: vfxRandom(0, 6.28) });
        tnPending = false;
        showToast('🚩 BỆ CỜ PTT xuất hiện phía trước — chạm vào để KHỞI NGHĨA!');
      }
    }

    // Di chuyển & chạm Bệ Cờ (chạm khi đang Hộ Vệ / Hóa Vai → kích hoạt lại Khởi Nghĩa)
    tnPedestals.forEach(p => {
      p.x -= speed * dt;
      if (p.falling) {
        p.vy += 1500 * dt; p.y += p.vy * dt;
        const gy = groundY - p.h;
        if (p.y >= gy) { p.y = gy; p.vy = 0; p.falling = false; burst(p.x + p.w / 2, groundY - 2, 8, true, '#ffd34d'); playTone(140, 0.08, 'triangle', 0.03); }
      }
    });
    tnPedestals = tnPedestals.filter(p => {
      if (p.x + p.w < -30) return false;
      const hit = player.x < p.x + p.w + 12 && player.x + player.width > p.x - 12 && player.y < p.y + p.h + 14 && player.y + player.height > p.y - 90;
      if (hit && !skillActive) { tnActivate(p); skillActive = true; return false; }
      return true;
    });

    tnStepWave(dt);

    if (skillActive) {
      // KHỞI NGHĨA: Trọng Riding húc văng mọi vật cản phía trước & lấp đầy hố nước / sông
      tnCarpetPhase = (tnCarpetPhase + speed * dt) % 22;
      const rg = tnRiderGeom(), front = rg.x + rg.w;
      obstacles.forEach(o => {
        if (o.knockedByRider || o === groundPlatform) return;
        if (o.x < front + 26 && o.x + o.w > player.x - 8) tnKnock(o);
      });
      tnFillPits(player.x - 40, Infinity);
      // 1,2s cuối: dồn sáng vào cờ, sóng kiếm khí phóng ra ở 0,75s cuối
      if (!tnFinaleFired && skillActiveUntil - elapsedRun <= TN_FINALE - 0.45) tnFireFinale(front);
      return;
    }

    if (tnFormNow()) { tnTickForm(dt); return; }
    if (tnForm !== null) tnEndForm();   // Hóa Vai hết giờ
    if (tnGuard && elapsedRun >= tnGuardUntil) { tnGuard = false; tnClonesLeave('HỘ VỆ RÚT LUI'); }   // hết 8s: hai bản sao biến mất
  }

  // ---------- VFX Trọng Noble ----------
  function drawTrongNobleItems() {
    if (!tnPedestals.length) return;
    tnPedestals.forEach(p => {
      const pulse = 0.5 + 0.5 * Math.sin(worldTime * 5 + p.phase);
      const cx = p.x + p.w / 2, by = p.y + p.h;
      ctx.save();
      ctx.fillStyle = `rgba(255, 211, 77, ${0.16 + pulse * 0.12})`;   // quầng sáng vàng dưới chân bệ
      ctx.beginPath(); ctx.ellipse(cx, by + 1, p.w * 0.95, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffd34d';
      ctx.fillStyle = '#7a1620'; roundedRect(p.x, by - 16, p.w, 16, 3); ctx.fill(); ctx.stroke();            // bậc dưới
      ctx.fillStyle = '#a3212d'; roundedRect(p.x + 5, by - 28, p.w - 10, 13, 3); ctx.fill(); ctx.stroke();     // bậc trên
      ctx.fillStyle = '#2a0a0e'; ctx.fillRect(cx - 3, by - 38, 6, 11);                                          // ống cắm cờ
      ctx.strokeStyle = '#cfa88c'; ctx.lineWidth = 2; ctx.lineCap = 'round';                                    // cán tre ngắn
      ctx.beginPath(); ctx.moveTo(cx, by - 36); ctx.lineTo(cx, by - 62 + Math.sin(worldTime * 4 + p.phase) * 2); ctx.stroke();
      const fy = by - 62 + Math.sin(worldTime * 4 + p.phase) * 2;                                               // cờ mini phấp phới
      ctx.fillStyle = '#d7263d'; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, fy); ctx.lineTo(cx + 26, fy + 3 + Math.sin(worldTime * 9) * 2); ctx.lineTo(cx + 24, fy + 15 + Math.sin(worldTime * 9 + 1) * 2); ctx.lineTo(cx, fy + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd34d'; ctx.font = '900 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('PTT', cx + 12, fy + 8);
      ctx.restore();
    });
  }
  // Toạ độ chung của đội hình 3 người (Sét bọc hậu · Noble giữa cầm cờ · Riding tiên phong)
  function tnTeamGeom() {
    const rg = tnRiderGeom(), g = tnNobleGeom();
    const ts = trongSprite;
    const tw = ts.naturalWidth && ts.naturalHeight ? player.height * (ts.naturalWidth / ts.naturalHeight) : player.width;
    const backX = player.x + TN_REAR_DX;
    const fw = player.height * 0.66, fh = fw * 0.6, topY = g.tipY - player.height * 0.62;
    return {
      rg, g, tw, backX, left: backX, right: rg.x + rg.w,
      setX: backX + tw * 0.62, setY: player.y + player.height * 0.42,
      flagX: g.tipX + 1 + fw * 0.5, flagY: topY + fh * 0.5,
      noseX: rg.x + rg.w * 0.97, noseY: player.y + player.height * 0.42
    };
  }
  function tnDrawSet(alpha) {   // Trọng "Sét" bọc hậu
    const ts = trongSprite;
    if (!(ts.complete && ts.naturalWidth > 0)) return;
    const tw = player.height * (ts.naturalWidth / ts.naturalHeight), backX = player.x + TN_REAR_DX;
    const feetGap = clamp((groundY - (player.y + player.height)) / 120, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgba(48, 82, 45, ${0.15 - feetGap * 0.08})`;
    ctx.beginPath(); ctx.ellipse(backX + tw * 0.48, groundY + 2, tw * (0.39 - feetGap * 0.12), 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(ts, backX, player.y + (player.onGround ? Math.abs(Math.sin(player.runPhase + 1.6)) * 2 : 0), tw, player.height);
    ctx.restore();
  }
  function tnDrawRider(alpha) {   // Trọng Riding dẫn đầu (+55px)
    const rg = tnRiderGeom(), img = riderHorseImg;
    if (!(img.complete && img.naturalWidth > 0)) return;
    const feetGap = clamp((groundY - (player.y + player.height)) / 120, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgba(48, 82, 45, ${0.15 - feetGap * 0.08})`;
    ctx.beginPath(); ctx.ellipse(rg.x + rg.w * 0.48, groundY + 2, rg.w * (0.39 - feetGap * 0.12), 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, rg.x, player.y + (player.onGround ? Math.abs(Math.sin(player.runPhase)) * 2 : 0), rg.w, player.height);
    ctx.restore();
  }
  // Thảm Đỏ Hoàng Gia: đỏ thẫm viền chỉ vàng, chạy dọc mặt đường dưới chân cả đội hình
  function tnDrawCarpet(T) {
    const l = T.left + 6, r = T.right + 4, y0 = groundY - 1, y1 = groundY + 11;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#6e0f1b'; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(l + 8, y0); ctx.lineTo(r - 4, y0); ctx.lineTo(r + 10, y1); ctx.lineTo(l - 6, y1); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 211, 77, .75)'; ctx.lineWidth = 1;   // chỉ vàng chạy giữa thảm
    ctx.beginPath(); ctx.moveTo(l - 2, groundY + 5); ctx.lineTo(r + 4, groundY + 5); ctx.stroke();
    ctx.fillStyle = '#ffd34d';   // hoa văn thoi vàng trôi ngược theo mặt đường
    for (let x = r - tnCarpetPhase; x > l + 4; x -= 22) {
      ctx.beginPath(); ctx.moveTo(x, groundY + 2.5); ctx.lineTo(x + 3, groundY + 5); ctx.lineTo(x, groundY + 7.5); ctx.lineTo(x - 3, groundY + 5); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';   // tua rua đuôi thảm
    for (let k = 0; k < 4; k++) {
      const yy = y0 + 1.5 + k * 3, xe = l + 8 - k * 3.5;
      ctx.beginPath(); ctx.moveTo(xe, yy); ctx.lineTo(xe - 7, yy + 1 + Math.sin(worldTime * 8 + k) * 1.2); ctx.stroke();
    }
    ctx.restore();
  }
  function drawTnBack() {
    const T = tnTeamGeom();
    tnDrawCarpet(T);   // thảm đỏ dưới chân
    ctx.save();
    const pulse = Math.sin(worldTime * 14) * 0.2;
    ctx.fillStyle = `rgba(255, 196, 64, ${0.10 + pulse * 0.2})`;
    ctx.strokeStyle = `rgba(226, 48, 56, ${0.55 + pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse((T.left + T.right) / 2, player.y + player.height / 2, (T.right - T.left) / 2 + 14, player.height * 0.68, 0, 0, Math.PI * 2);
    ctx.fill(); gStroke('#ffd34d', 12);   // hào quang miễn nhiễm (đỏ viền vàng)
    ctx.restore();
    tnDrawSet(1);   // Trọng "Sét" bọc hậu
  }
  // ----- Cửa sổ Hộ Vệ 8s -----
  function tnGuardAlpha() {   // 2s cuối: nhấp nháy cảnh báo rút lui
    const left = tnGuardUntil - elapsedRun;
    return left <= TN_GUARD_WARN && Math.floor(worldTime * 10) % 2 === 0 ? 0.3 : 1;
  }
  function drawTnGuardBack() {
    const left = Math.max(0, tnGuardUntil - elapsedRun), frac = left / TN_GUARD;
    const warn = left <= TN_GUARD_WARN, flick = warn && Math.floor(worldTime * 10) % 2 === 0;
    const c = flick ? '#ff3b4a' : '#ffd34d';
    const cx = player.x + player.width * 0.5, cy = groundY + 3;
    const rx = 34 + 74 * frac, ry = rx * 0.24;   // vòng ma pháp thu nhỏ dần theo 8s
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = warn ? 0.28 : 0.1; ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = warn ? 0.9 : 0.5; ctx.strokeStyle = c; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); gStroke(c, 10);
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {   // ký tự ma pháp xoay quanh vòng
      const a = worldTime * 1.3 + i * Math.PI / 4;
      const x1 = cx + Math.cos(a) * rx * 0.86, y1 = cy + Math.sin(a) * ry * 0.86;
      const x2 = cx + Math.cos(a) * rx * 0.7, y2 = cy + Math.sin(a) * ry * 0.7;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx - rx * 0.5, cy); ctx.lineTo(cx + rx * 0.5, cy); ctx.moveTo(cx, cy - ry * 0.5); ctx.lineTo(cx, cy + ry * 0.5); ctx.stroke();
    ctx.restore();
    tnDrawSet(tnGuardAlpha());
  }
  function drawTnGuardFront() { tnDrawRider(tnGuardAlpha()); }
  // ----- Hóa Vai: Trọng Noble ẩn, hiện Trọng Riding / Trọng "Sét" -----
  function drawTnFormBody() {
    const isR = tnForm === 'rider';
    const img = isR ? riderHorseImg : trongSprite;
    const left = Math.max(0, tnFormUntil - elapsedRun);
    const col = isR ? '#ffd34d' : '#49cfff';
    const hw = img.naturalWidth > 0 ? player.height * (img.naturalWidth / img.naturalHeight) : player.width;
    ctx.save();
    ctx.globalAlpha = 0.14 + Math.sin(worldTime * 14) * 0.05; ctx.fillStyle = col;   // hào quang miễn nhiễm
    ctx.beginPath(); ctx.ellipse(player.x + player.width * 0.5, player.y + player.height * 0.5, hw * 0.55, player.height * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.7; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(player.x + player.width * 0.5, player.y + player.height * 0.5, hw * 0.55, player.height * 0.62, 0, 0, Math.PI * 2); gStroke(col, 12);
    if (img.complete && img.naturalWidth > 0) {
      const bob = player.onGround ? Math.abs(Math.sin(player.runPhase + (isR ? 0 : 1.6))) * 2 : 0;
      ctx.globalAlpha = left <= 0.8 && Math.floor(worldTime * 12) % 2 === 0 ? 0.45 : 1;   // sắp hết giờ → nhấp nháy
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, player.x + player.width * 0.5 - hw / 2, player.y + bob, hw, player.height);
    }
    ctx.restore();
  }
  function drawTrongNobleBody() {
    const g = tnNobleGeom();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tnSprite, g.x0, g.y0, g.hw, player.height);
  }
  function drawTnFlag(tipX, tipY) {   // cán tre nối tiếp đỉnh cán của sprite + cờ đỏ viền vàng chữ PTT (vẽ bằng canvas, không gradient)
    const poleLen = player.height * 0.62, topY = tipY - poleLen;
    const fw = player.height * 0.66, fh = fw * 0.6, t = worldTime * 7, N = 10;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#cfa88c'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tipX, tipY + 2); ctx.lineTo(tipX, topY - 3); ctx.stroke();
    ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) { const y = tipY - poleLen * k / 4; ctx.beginPath(); ctx.moveTo(tipX - 2, y); ctx.lineTo(tipX + 2, y); ctx.stroke(); }
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(tipX, topY - 4, 2.6, 0, Math.PI * 2); ctx.fill();   // đầu cán
    // lá cờ bay phấp phới (sóng tăng dần về phía đuôi cờ)
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const k = i / N; ctx.lineTo(tipX + 1 + fw * k, topY + Math.sin(t - i * 0.75) * 4.5 * k); }
    for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(tipX + 1 + fw * k, topY + fh + Math.sin(t - i * 0.75) * 4.5 * k); }
    ctx.closePath();
    ctx.fillStyle = '#d7263d'; ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.4; ctx.stroke();
    const mk = 0.5, my = topY + fh / 2 + Math.sin(t - N * mk * 0.75) * 4.5 * mk;
    ctx.font = `900 ${Math.max(10, Math.round(fh * 0.5))}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = '#7a1620'; ctx.strokeText('PTT', tipX + 1 + fw * mk, my);
    ctx.fillStyle = '#ffd34d'; ctx.fillText('PTT', tipX + 1 + fw * mk, my);
    ctx.restore();
  }
  function drawTnFront() {
    tnDrawRider(1);   // Trọng Riding dẫn đầu (+55px)
    const T = tnTeamGeom(), g = T.g;
    const left = Math.max(0, skillActiveUntil - elapsedRun);
    const pulse = 0.75 + 0.25 * Math.sin(worldTime * 18);
    // Cung Xung Kích Tiên Phong: các vòng cung đỏ–vàng lan ra trước mũi ngựa
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (worldTime * 2.6 + i / 3) % 1, R = 34 + ph * 58;
      const c = i % 2 === 0 ? '#ff3b4a' : '#ffd34d';
      ctx.globalAlpha = (1 - ph) * 0.95; ctx.strokeStyle = c; ctx.lineWidth = 3.2 - ph * 1.6;
      ctx.beginPath(); ctx.arc(T.noseX - 44, T.noseY + 4, R, -0.95, 0.95); gStroke(c, 14);
    }
    ctx.restore();
    // Sợi dây liên kết năng lượng: Trọng "Sét" → ngọn cờ PTT → mũi ngựa Trọng Riding
    drawBoltPath(makeZigzag(T.setX, T.setY, T.flagX, T.flagY, 9, 11), pulse, 2.6, ['#49cfff', '#7fe3ff', '#ffffff']);
    drawBoltPath(makeZigzag(T.flagX, T.flagY, T.noseX, T.noseY, 9, 11), pulse, 2.6, ['#ffb300', '#ffd34d', '#fff8c4']);
    ctx.save();
    ctx.fillStyle = '#fff3b0'; ctx.lineWidth = 1.5;
    [[T.setX, T.setY, '#49cfff'], [T.flagX, T.flagY, '#ffd34d'], [T.noseX, T.noseY, '#ff3b4a']].forEach(([x, y, c]) => {
      ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(x, y, 4 + Math.sin(worldTime * 14) * 1.2, 0, Math.PI * 2); gFill(c, 12);
    });
    ctx.restore();
    // Tam Long Hợp Kích — 1,2s cuối: cả 3 dồn sáng vào lá cờ
    if (!tnFinaleFired && left <= TN_FINALE) {
      const k = clamp((TN_FINALE - left) / 0.45, 0, 1);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.5 * k; ctx.fillStyle = '#fff3b0'; ctx.strokeStyle = '#ff3b4a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(T.flagX, T.flagY, 8 + 26 * k, 0, Math.PI * 2); gFill('#ffd34d', 18);
      ctx.globalAlpha = 0.9; ctx.lineWidth = 2;
      [[T.setX, T.setY, '#49cfff'], [T.noseX, T.noseY, '#ffd34d']].forEach(([x, y, c]) => {   // tia sáng hút về cờ
        const ox = x + (T.flagX - x) * k, oy = y + (T.flagY - y) * k;
        ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ox, oy); gStroke(c, 10);
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }
    drawTnFlag(g.tipX, g.tipY);   // cờ PTT trên đỉnh cán tre của Trọng Noble
  }
  function drawTrongNobleFx() {
    if (!(tnFx.length || tnWave || tnBanner || tnSummon)) return;
    ctx.save();
    tnFx.forEach(f => {
      const k = 1 - f.life / f.max, a = clamp(f.life / f.max, 0, 1);
      ctx.save();
      if (f.type === 'ring') {
        ctx.globalAlpha = a * 0.8; ctx.strokeStyle = f.color || '#ffd34d'; ctx.lineWidth = 4 * (1 - k) + 1;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rmax * k, f.rmax * k * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (f.type === 'flash') {   // chớp sáng nhẹ khi hoán đổi hình dạng
        ctx.globalAlpha = a * 0.55; ctx.fillStyle = '#fff3c4';
        ctx.beginPath(); ctx.arc(f.x, f.y, 24 + 60 * k, 0, Math.PI * 2); ctx.fill();
      } else if (f.type === 'x') {   // tia sét chữ X đỏ–vàng–xanh
        f.bolts.forEach(b => drawBoltPath(b.pts, a, b.w, b.colors));
      }
      ctx.restore();
    });
    // Hiệu Lệnh Khởi Nghĩa: 2 cột sáng triệu hồi + vòng xoáy dưới chân (vàng kim: Riding · xanh điện: Sét)
    if (tnSummon) {
      const t = clamp(1 - tnSummon.life / tnSummon.max, 0, 1);
      const rg = tnRiderGeom();
      const a = t < 0.55 ? 1 : clamp((1 - t) / 0.45, 0, 1);
      const hgt = groundY * Math.min(1, t / 0.2);
      [[rg.x + rg.w * 0.5, '#ffd34d'], [player.x + TN_REAR_DX + player.width * 0.5, '#49cfff']].forEach(([x, c]) => {
        ctx.save();
        ctx.fillStyle = c;
        ctx.globalAlpha = a * 0.16; ctx.fillRect(x - 20, 0, 40, hgt);
        ctx.globalAlpha = a * 0.34; ctx.fillRect(x - 11, 0, 22, hgt);
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, 0, 6, hgt);
        ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 160;
        ctx.beginPath(); ctx.ellipse(x, groundY + 2, 46 * (0.6 + 0.4 * t), 13, 0, 0, Math.PI * 2); gStroke(c, 10);
        ctx.lineDashOffset = t * 160;
        ctx.beginPath(); ctx.ellipse(x, groundY + 2, 28 * (0.6 + 0.4 * t), 8, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });
    }
    // Tam Long Hợp Kích: lưỡi sóng kiếm khí hình cung đỏ viền vàng
    if (tnWave) {
      const w = tnWave;
      const fade = w.t > w.dur ? clamp(1 - (w.t - w.dur) / 0.18, 0, 1) : 1;
      for (let i = 2; i >= 0; i--) {
        const x = w.x - i * 26, h = 104 - i * 10, len = 96 - i * 14;
        ctx.save();
        ctx.globalAlpha = fade * (1 - i * 0.25);
        ctx.fillStyle = i === 0 ? '#e0182c' : '#b3081a'; ctx.strokeStyle = i === 0 ? '#ffd34d' : '#ff9d2e'; ctx.lineWidth = i === 0 ? 3 : 2;
        ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(x, w.y - h); ctx.quadraticCurveTo(x + len, w.y, x, w.y + h); ctx.quadraticCurveTo(x + len * 0.42, w.y, x, w.y - h); ctx.closePath();
        gFillStroke('#ffd34d', i === 0 ? 18 : 8);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = fade * 0.8; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let n = 0; n < 5; n++) {   // vệt gió phía sau
        const yy = w.y + (n - 2) * 34, len = 60 + n % 3 * 24;
        ctx.beginPath(); ctx.moveTo(w.x - 70, yy); ctx.lineTo(w.x - 70 - len, yy); ctx.stroke();
      }
      ctx.restore();
    }
    // Banner thư pháp "KHỞI NGHĨA PTT" (đỏ huyết viền vàng kim) + sóng xung kích
    if (tnBanner) {
      const t = clamp(1 - tnBanner.life / tnBanner.max, 0, 1);
      const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
      const ty = height * 0.24;
      [0, 0.14].forEach((delay, i) => {
        const k = clamp((t - delay) / 0.5, 0, 1);
        if (k <= 0 || k >= 1) return;
        const e = 1 - Math.pow(1 - k, 3), c = i === 0 ? '#ffd34d' : '#ff3b4a';
        ctx.save();
        ctx.globalAlpha = (1 - k) * 0.85; ctx.lineWidth = (i === 0 ? 8 : 4) * (1 - k * 0.6); ctx.strokeStyle = c;
        ctx.beginPath(); ctx.ellipse(width / 2, ty, width * 0.55 * e, height * 0.16 * e + 6, 0, 0, Math.PI * 2); gStroke(c, 14);
        ctx.restore();
      });
      const pt = Math.min(1, t / 0.26);
      const scale = 1 + 0.4 * (1 - pt) * (1 - pt) + 0.05 * Math.sin(pt * Math.PI);
      const alpha = clamp(Math.min(t / 0.08, (1 - t) / 0.25), 0, 1);
      const text = 'KHỞI NGHĨA PTT', fam = '"Noto Serif", "Yu Mincho", "Times New Roman", serif';
      let fs = clamp(width * 0.085, 30, 72);
      ctx.save();
      ctx.font = `900 italic ${fs}px ${fam}`;
      const tw0 = ctx.measureText(text).width;
      if (tw0 > width * 0.88) { fs *= (width * 0.88) / tw0; ctx.font = `900 italic ${fs}px ${fam}`; }
      const halfW = ctx.measureText(text).width / 2;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = alpha;
      ctx.translate(width / 2, ty); ctx.scale(scale, scale);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let n = 0; n < 8; n++) {   // vệt mực đỏ–vàng bắn ngang sau chữ
        const dir = n % 2 === 0 ? 1 : -1, yy = (hash(n + 1) - 0.5) * fs * 1.3;
        const len = (halfW * 0.5 + hash(n + 20) * halfW * 0.7) * Math.min(1, t / 0.35 + 0.15);
        const x0 = dir * halfW * (0.25 + hash(n + 40) * 0.35);
        ctx.strokeStyle = n % 3 === 0 ? '#7a0a14' : '#ffd34d'; ctx.lineWidth = n % 3 === 0 ? 5 : 2;
        ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + dir * len, yy + (hash(n + 60) - 0.5) * 10); ctx.stroke();
      }
      ctx.lineWidth = Math.max(5, fs * 0.14); ctx.strokeStyle = '#ffd34d';
      gStrokeText('#ff3b4a', 16, text, 0, 0);   // viền vàng kim + vầng đỏ
      ctx.fillStyle = '#c1121f'; ctx.fillText(text, 0, 0);   // chữ đỏ huyết
      ctx.lineWidth = 1.4; ctx.strokeStyle = '#5a0710'; ctx.strokeText(text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  // =====================================================================
  // V26 — TÔ DUY BUDDHA: logic kỹ năng + VFX canvas
  // Mọi số ngẫu nhiên dùng Math.random / vfxRandom (không đụng window.gameRand → không lệch seed Solo 1v1).
  // =====================================================================
  function tdResetRun() {
    tdSlashReadyAt = 0; tdSeals = []; tdLayer = 0; tdWasCloud = false; tdGraceUntil = 0;
    tdFx = []; tdRifts = []; tdDragon = null; tdNextBonus = 0; tdNextMult = 1; tdDurLocked = 0; tdCloudA = 0; tdStarTimer = 0;
    tdSlashCount = 0;
  }
  const tdSliceable = (o) => !o.destroyedByNinja && o.type !== 'trampoline' && groundPlatform !== o;
  function tdCircleHits(cx, cy, r, o) {
    const nx = Math.max(o.x, Math.min(cx, o.x + o.w)), ny = Math.max(o.y, Math.min(cy, o.y + o.h));
    return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) <= r * r;
  }
  // boss.js (nếu có) có thể đăng ký GameBridge.boss.sliceMissiles({x0,x1,y0,y1}) để chém tên lửa Boss; không có thì bỏ qua.
  function tdBossSlice(x0, x1, y0, y1) {
    try { window.GameBridge?.boss?.sliceMissiles?.({ x0, x1, y0, y1 }); } catch (_) { /* boss.js chưa hỗ trợ */ }
  }
  function tdSliceObstacle(o) {
    if (!tdSliceable(o)) return;
    ninjaSlice(o);   // chém đứt lìa làm đôi theo đường chéo (sliceFX + slashFX có sẵn)
    tdFx.push({ type: 'ring', x: o.x + o.w / 2, y: o.y + o.h / 2, life: 0.45, max: 0.45, rmax: Math.max(64, o.w * 0.95) });
    tanFlash = Math.max(tanFlash, 0.2);   // chớp sáng
  }

  // ---------- Skill 1 — VẠN PHẬT TRẢM KHÔNG ----------
  function tdCastSlash() {
    if (state !== 'running' || !toduyBuddhaOn()) return false;
    if (elapsedRun < tdSlashReadyAt) return false;
    tdSlashReadyAt = elapsedRun + tdSlashCd();
    runSkillCount++; window.LimitedEvent?.onSkillUse?.(runSkillCount);
    const x0 = player.x + player.width * 0.8, y = player.y + player.height * 0.45;
    tdSeals.push({ x0, y, travel: 0, prev: 0 });
    tdFx.push({ type: 'ring', x: x0, y, life: 0.35, max: 0.35, rmax: 70 });
    burst(x0, y, 14, false, '#ffd84a');
    playTone(740, 0.14, 'triangle', 0.045);
    playTone(1180, 0.1, 'sine', 0.03);
    phatPopup('VẠN PHẬT TRẢM KHÔNG', '#ffe27a');
    tdSlashCount++;   // V28.6: mỗi 10 lần hồi 1 Giáp
    if (!tpCopy && tdSlashCount % 10 === 0 && spareHits < runMaxSpare) {
      spareHits++; updateShield(false);
      phatPopup('+1 GIÁP!', '#7dffb0', player.x + player.width * 0.5, player.y - 26);
      showToast('☸️ VẠN PHẬT TRẢM KHÔNG lần thứ ' + tdSlashCount + ': +1 Giáp bảo hộ!');
    }
    return true;
  }
  function tdUpdateSeals(dt) {
    tdSeals.forEach(s => {
      s.prev = s.travel;
      s.travel += TD_SLASH_SPEED * dt;
      for (let k = 0; k < 2; k++) {
        tdFx.push({ type: 'ember', x: s.x0 + s.travel - 10, y: s.y + vfxRandom(-14, 14), vx: -vfxRandom(70, 230), vy: vfxRandom(-45, 45), g: 60,
          life: vfxRandom(0.35, 0.75), max: 0.75, size: vfxRandom(2, 4.6), color: Math.random() < 0.5 ? '#ff9d1a' : '#ffd84a' });
      }
    });
    tdSeals = tdSeals.filter(s => s.travel < TD_SLASH_RANGE);
  }

  // ---------- Skill 2 — CÂN ĐẨU VÂN · CHÂN LONG HỘ THỂ ----------
  function tdOrbit(t, cx, cy) {
    return { x: cx + Math.cos(t * 1.55) * 118 + 24, y: Math.max(46, cy - 34 + Math.sin(t * 2.4) * 62) };
  }
  function tdSpawnDragon() {
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.4;
    const o = tdOrbit(0, cx, cy);
    tdDragon = { t: 0, mode: 'escort', timer: 1.2, mt: 0, hx: o.x, hy: o.y, sx: 0, sy: 0, ex: 0, ey: 0, trail: [], body: [], alpha: 0, leaving: false, rift: null, roar: 0 };
    for (let i = 0; i < 40; i++) tdDragon.trail.push({ x: o.x - i * 6, y: o.y + Math.sin(i * 0.4) * 6 });
    tdFx.push({ type: 'ring', x: o.x, y: o.y, life: 0.6, max: 0.6, rmax: 110 });
    playTone(130, 0.4, 'sawtooth', 0.05);
  }
  function tdStartDash(d) {
    d.mode = 'dash'; d.mt = 0; d.roar = 0.6;
    d.sx = d.hx; d.sy = d.hy;
    d.ex = Math.min(width + 40, d.hx + TD_DRAGON_DASH);
    d.ey = clamp(groundY - player.height * (0.45 + Math.random() * 0.25), 60, groundY - 24);
    // Vết Rách Không Gian dọc đường lao (lơ lửng 1,2 giây sau khi rồng lao xong)
    const n = 16, dx = d.ex - d.sx, dy = d.ey - d.sy, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const j = (i === 0 || i === n) ? 0 : vfxRandom(-9, 9);
      pts.push({ x: d.sx + dx * i / n + nx * j, y: d.sy + dy * i / n + ny * j });
    }
    const branches = [];
    for (let b = 0; b < 4; b++) {
      const idx = 2 + Math.floor(Math.random() * (n - 3)), ang = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * vfxRandom(0.7, 1.3), bl = vfxRandom(22, 52);
      branches.push({ i: idx, x: Math.cos(ang) * bl, y: Math.sin(ang) * bl, mx: Math.cos(ang + 0.5) * bl * 0.55, my: Math.sin(ang + 0.5) * bl * 0.55 });
    }
    d.rift = { pts, branches, nx, ny, dx: 0, reveal: 0, life: TD_RIFT_LIFE, max: TD_RIFT_LIFE };
    tdRifts.push(d.rift);
    tdFx.push({ type: 'ring', x: d.hx, y: d.hy, life: 0.5, max: 0.5, rmax: 130 });
    screenShake = Math.max(screenShake, 0.18);
    tanFlash = Math.max(tanFlash, 0.22);
    playTone(95, 0.45, 'sawtooth', 0.07);   // gầm vang
    playTone(190, 0.3, 'square', 0.035);
    phatPopup('KIM LONG GẦM!', '#ff9d1a', d.hx, d.hy - 30);
  }
  function tdUpdateDragon(dt, cloud) {
    if (cloud && !tdDragon) tdSpawnDragon();
    const d = tdDragon;
    if (!d) return;
    if (!cloud && !d.leaving) { d.leaving = true; tdFx.push({ type: 'ring', x: d.hx, y: d.hy, life: 0.5, max: 0.5, rmax: 90 }); }
    d.t += dt;
    d.roar = Math.max(0, d.roar - dt);
    d.alpha = d.leaving ? Math.max(0, d.alpha - dt * 3) : Math.min(1, d.alpha + dt * 4);
    if (d.leaving && d.alpha <= 0) { tdDragon = null; return; }
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.4;
    const orb = tdOrbit(d.t, cx, cy);
    if (d.mode === 'escort') {
      d.hx = orb.x; d.hy = orb.y;
      d.timer -= dt;
      if (d.timer <= 0 && !d.leaving) tdStartDash(d);
    } else if (d.mode === 'dash') {
      d.mt += dt / 0.42;
      const p = Math.min(1, d.mt), e = 1 - Math.pow(1 - p, 3);
      d.hx = d.sx + (d.ex - d.sx) * e;
      d.hy = d.sy + (d.ey - d.sy) * e + Math.sin(p * Math.PI * 3) * 9;
      if (d.rift) d.rift.reveal = p;
      if (p >= 1) { d.mode = 'back'; d.mt = 0; }
    } else {
      d.mt += dt / 0.5;
      const p = Math.min(1, d.mt), e = p * p * (3 - 2 * p);
      d.hx = d.ex + (orb.x - d.ex) * e;
      d.hy = d.ey + (orb.y - d.ey) * e;
      if (p >= 1) { d.mode = 'escort'; d.timer = TD_DRAGON_INTERVAL - 0.92; }
    }
    // lịch sử đường bay → thân rồng uốn theo
    const last = d.trail[0];
    if (!last || Math.hypot(d.hx - last.x, d.hy - last.y) >= 3) d.trail.unshift({ x: d.hx, y: d.hy });
    let acc = 0;
    for (let i = 1; i < d.trail.length; i++) {
      acc += Math.hypot(d.trail[i].x - d.trail[i - 1].x, d.trail[i].y - d.trail[i - 1].y);
      if (acc > TD_DRAGON_LEN + 40) { d.trail.length = i + 1; break; }
    }
    d.body = tdComputeBody(d);
  }
  function tdComputeBody(d) {
    const N = 26, SP = TD_DRAGON_LEN / (N - 1);
    const pts = [{ x: d.hx, y: d.hy }];
    let prev = { x: d.hx, y: d.hy }, remain = SP;
    for (const q of d.trail) {
      let dx = q.x - prev.x, dy = q.y - prev.y, seg = Math.hypot(dx, dy);
      while (seg >= remain && pts.length < N) {
        const k = remain / seg;
        prev = { x: prev.x + dx * k, y: prev.y + dy * k };
        pts.push(prev);
        dx = q.x - prev.x; dy = q.y - prev.y; seg = Math.hypot(dx, dy); remain = SP;
      }
      remain -= seg; prev = q;
      if (pts.length >= N) break;
    }
    while (pts.length < N) { const l = pts[pts.length - 1]; pts.push({ x: l.x - SP, y: l.y }); }
    const orig = pts.map(p => ({ x: p.x, y: p.y }));
    for (let i = 0; i < N; i++) {
      const a = orig[Math.max(0, i - 1)], b = orig[Math.min(N - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;   // hướng đầu → đuôi
      let nx = -ty, ny = tx; if (ny > 0) { nx = -nx; ny = -ny; }                                  // pháp tuyến hướng lên (sống lưng)
      const amp = 9 * Math.min(1, i / 5) * (1 - 0.35 * i / N);
      const off = Math.sin(i * 0.5 - d.t * 8) * amp;                                              // sóng sin
      pts[i] = { x: orig[i].x + nx * off, y: orig[i].y + ny * off, nx, ny, tx, ty, w: 3 + 13 * Math.pow(1 - i / (N - 1), 0.75) };
    }
    return pts;
  }
  function tdUpdateRifts(dt) {
    tdRifts.forEach(r => {
      if (r.reveal >= 1) r.life -= dt;
      r.dx -= speed * 0.2 * dt;
    });
    tdRifts = tdRifts.filter(r => r.life > 0);
  }

  // Kết thúc Skill 2: đáp đất an toàn + Nội tại LUÂN HỒI NGỘ ĐẠO
  function tdEndCloud() {
    tdGraceUntil = elapsedRun + TD_GRACE;
    tdDurLocked = 0;
    burst(player.x + player.width * 0.5, player.y + player.height, 18, false, '#ffd84a');
    const r = Math.random();   // KHÔNG dùng window.gameRand()
    if (r < 0.70) {
      const cut = Math.round((4 + Math.random() * 2) * 10) / 10;
      nextSkillAt = Math.max(elapsedRun + 2, nextSkillAt - cut);
      phatPopup(`TĨNH TÂM · -${cut}s HỒI CHIÊU`, '#8ff5ff');
      showToast(`☸️ LUÂN HỒI NGỘ ĐẠO — Tĩnh Tâm: giảm ${cut}s hồi chiêu của lần tới!`);
    } else if (r < 0.90) {
      const add = Math.round((3 + Math.random() * 2) * 10) / 10;
      tdNextBonus += add;
      phatPopup(`CHÂN KINH · +${add}s DUY TRÌ`, '#ffe27a');
      showToast(`☸️ LUÂN HỒI NGỘ ĐẠO — Chân Kinh: +${add}s duy trì cho lần bật chiêu kế tiếp!`);
    } else {
      tdNextMult = 2.0;
      phatPopup('ĐẠI GIÁC NGỘ · ×2.0 DUY TRÌ', '#ff9dfc');
      showToast('☸️ LUÂN HỒI NGỘ ĐẠO — ĐẠI GIÁC NGỘ: thời lượng duy trì lần tới ×2!');
    }
    playTone(523, 0.18, 'triangle', 0.04);
    playTone(784, 0.22, 'sine', 0.03);
  }

  // Bước cập nhật chính (gọi trong update(), ngay sau onghaiStep)
  function updateToDuyBuddha(dt, skillActive) {
    if (!toduyBuddhaOn() || state !== 'running') { if (tdDragon && !toduyBuddhaOn()) tdDragon = null; return; }
    const cloud = !!skillActive;
    if (cloud && !tdWasCloud) tdLayer = 0;
    if (!cloud && tdWasCloud) tdEndCloud();
    tdWasCloud = cloud;
    tdCloudA += ((cloud ? 1 : 0) - tdCloudA) * Math.min(1, dt * (cloud ? 10 : 6));
    if (tdCloudA < 0.01) tdCloudA = 0;

    if (cloud) {
      // bay 2 tầng: Thấp (cách đất 25px) ⇄ Cao (groundY - height*1.65), lướt mượt
      const lowY = groundY - player.height - TD_LAYER_GAP;
      const highY = groundY - player.height * 1.65;
      const target = (tdLayer ? highY : lowY) + Math.sin(worldTime * 3.2) * 3;
      player.y += (target - player.y) * Math.min(1, dt * 9);
      player.velocityY = 0; player.onGround = false; groundPlatform = null;
      tdStarTimer -= dt;
      while (tdStarTimer <= 0) {
        tdStarTimer += 0.022;
        tdFx.push({ type: 'star', x: player.x + player.width * 0.5 - vfxRandom(0, 50), y: player.y + player.height + vfxRandom(-4, 12),
          vx: -(speed * 0.55 + vfxRandom(70, 230)), vy: vfxRandom(-28, 28), g: 12, life: vfxRandom(0.55, 1.1), max: 1.1, size: vfxRandom(1.6, 4.2), color: Math.random() < 0.35 ? '#ffffff' : '#ffe27a' });
      }
    }
    if (tdGraceNow()) {   // 0,8s đáp đất an toàn: xóa vật cản + lấp hố ngay dưới chân
      obstacles.forEach(o => {
        if (!o.ghostCleared && o.x < player.x + player.width + 30 && o.x + o.w > player.x - 14 && o.y + o.h > player.y - 8) {
          o.ghostCleared = true;
          burst(o.x + o.w / 2, o.y + o.h / 2, 8, false, '#ffd84a');
        }
      });
      waterPits.forEach(pit => { if (!pit.filled && pit.x < player.x + player.width + 40 && pit.x + pit.w > player.x - 20) pit.filled = true; });
    }

    tdUpdateSeals(dt);
    tdUpdateDragon(dt, cloud);
    tdUpdateRifts(dt);

    // ---- Va chạm chém: Ấn Ký, Kim Long, Vết Rách Không Gian ----
    const list = obstacles.filter(tdSliceable);
    if (list.length) {
      tdSeals.forEach(s => {
        const xf = s.x0 + s.travel + 30, xb = s.x0 + s.prev - 24;
        list.forEach(o => { if (o.x < xf && o.x + o.w > xb) tdSliceObstacle(o); });
      });
      const d = tdDragon;
      if (d && d.alpha > 0.3 && d.body.length) {
        d.body.forEach((p, i) => {
          if (i > 0 && i % 2) return;
          const r = i === 0 ? 38 : 16;
          list.forEach(o => { if (tdCircleHits(p.x, p.y, r, o)) tdSliceObstacle(o); });
        });
      }
      tdRifts.forEach(rf => {
        if (rf.reveal <= 0) return;
        const nv = Math.max(2, Math.floor(rf.reveal * (rf.pts.length - 1)) + 1);
        for (let i = 0; i < nv - 1; i++) {
          for (let k = 0; k < 3; k++) {
            const px = rf.pts[i].x + (rf.pts[i + 1].x - rf.pts[i].x) * k / 3 + rf.dx;
            const py = rf.pts[i].y + (rf.pts[i + 1].y - rf.pts[i].y) * k / 3;
            list.forEach(o => { if (tdCircleHits(px, py, 30, o)) tdSliceObstacle(o); });
          }
        }
      });
    }
    // Tên lửa Boss (nếu boss.js hỗ trợ)
    tdSeals.forEach(s => tdBossSlice(s.x0 + s.prev - 24, s.x0 + s.travel + 30, 0, groundY));
    if (tdDragon && tdDragon.alpha > 0.3) {
      const d = tdDragon;
      tdBossSlice(d.hx - 60, d.hx + 60, d.hy - 60, d.hy + 60);
    }
    tdRifts.forEach(rf => {
      if (rf.reveal <= 0) return;
      const xs = rf.pts.map(p => p.x + rf.dx), ys = rf.pts.map(p => p.y);
      tdBossSlice(Math.min(...xs) - 30, Math.max(...xs) + 30, Math.min(...ys) - 40, Math.max(...ys) + 40);
    });
  }
  function updateToDuyFx(dt) {
    if (!tdFx.length) return;
    const sc = state === 'running' ? speed : 0;
    tdFx.forEach(f => {
      f.life -= dt;
      if (f.type === 'ring') f.x -= sc * dt * 0.9;
      else { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; }
    });
    tdFx = tdFx.filter(f => f.life > 0);
    if (tdFx.length > 240) tdFx.splice(0, tdFx.length - 240);
  }

  // =====================================================================
  //  VFX — VẼ CANVAS
  // =====================================================================
  // Vòng Luân Hồi Phật Quang sau lưng Tô Duy: 2 vòng đồng tâm vàng kim xoay ngược chiều + tia hào quang + ký tự cổ bay lơ lửng
  function drawToDuyAura(active) {
    const a = active ? 1 : 0.28, t = worldTime;
    const cx = player.x + player.width * 0.5, cy = player.y + player.height * 0.46;
    const R = Math.max(54, player.height * 0.82) * (active ? 1 : 0.8);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.35);
    g.addColorStop(0, 'rgba(255,236,150,.42)'); g.addColorStop(0.6, 'rgba(255,200,60,.16)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.35, 0, Math.PI * 2); ctx.fill();
    // tia hào quang
    ctx.save();
    ctx.rotate(t * 0.4);
    ctx.lineCap = 'round';
    for (let i = 0; i < 20; i++) {
      const ang = i * Math.PI * 2 / 20, long = i % 2 === 0;
      const r0 = R * 0.84, r1 = R * (long ? 1.3 : 1.12) + Math.sin(t * 5 + i) * 4;
      const lg = ctx.createLinearGradient(Math.cos(ang) * r0, Math.sin(ang) * r0, Math.cos(ang) * r1, Math.sin(ang) * r1);
      lg.addColorStop(0, 'rgba(255,240,170,.85)'); lg.addColorStop(1, 'rgba(255,200,60,0)');
      ctx.strokeStyle = lg; ctx.lineWidth = long ? 3 : 1.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0); ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1); ctx.stroke();
    }
    ctx.restore();
    // 2 vòng đồng tâm xoay ngược chiều
    ctx.strokeStyle = '#ffd84a';
    ctx.save(); ctx.rotate(t * 0.9); ctx.lineWidth = 3; ctx.setLineDash([16, 6, 3, 6]);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); gStroke('#ffd84a', 16); ctx.restore();
    ctx.save(); ctx.rotate(-t * 1.3); ctx.lineWidth = 2.2; ctx.setLineDash([5, 8]);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2); gStroke('#ffd84a', 16); ctx.restore();
    ctx.setLineDash([]);
    if (active) {
      // vòng tâm: 8 điểm sáng + ký tự cổ bay lơ lửng
      ctx.save(); ctx.rotate(-t * 0.6);
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4;
        ctx.fillStyle = '#fff6c4';
        ctx.beginPath(); ctx.arc(Math.cos(ang) * R * 0.78, Math.sin(ang) * R * 0.78, 3, 0, Math.PI * 2); gFill('#ffd84a', 16);
      }
      ctx.restore();
      const glyphs = ['卍', '空', '破', '卍', '空', '破'];
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      (gfxQuality === 'low' ? [] : glyphs).forEach((ch, i) => {   // [GFX]
        const ang = t * 0.7 + i * Math.PI / 3, rr = R * 1.02 + Math.sin(t * 2 + i) * 9;
        ctx.globalAlpha = a * (0.65 + 0.35 * Math.sin(t * 3 + i * 1.7));
        ctx.font = `900 ${14 + (i % 3) * 3}px ${TD_FONT}`;
        ctx.fillStyle = '#fff2b0';
        gFillText('#ffb300', 12, ch, Math.cos(ang) * rr, Math.sin(ang) * rr * 0.92 + Math.sin(t * 2.5 + i) * 5);
      });
    }
    ctx.restore();
  }

  // Cân Đẩu Vân: nhiều cụm elip chồng lớp, viền ánh kim
  const TD_PUFFS = [[-0.42, 0.05, 0.2, 0.15], [-0.22, -0.03, 0.24, 0.19], [0, -0.07, 0.28, 0.23], [0.24, -0.01, 0.24, 0.19], [0.44, 0.06, 0.2, 0.15], [0.08, 0.09, 0.34, 0.14], [-0.2, 0.1, 0.3, 0.13]];
  function drawToDuyCloud(front) {
    if (tdCloudA <= 0.02) return;
    const W = Math.max(player.width * 2.4, 96) * (0.6 + 0.4 * tdCloudA), t = worldTime;
    const cx = player.x + player.width * 0.5, cy = player.y + player.height + 3;
    ctx.save();
    ctx.globalAlpha = clamp(tdCloudA, 0, 1);
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    if (!front) {
      // đuôi mây trôi ngược về sau
      for (let i = 1; i <= 4; i++) {
        ctx.globalAlpha = tdCloudA * (0.5 - i * 0.1);
        ctx.fillStyle = '#ffe9a6';
        ctx.beginPath(); ctx.ellipse(-W * 0.5 - i * 15, 4 + Math.sin(t * 4 + i) * 3, W * (0.14 - i * 0.02), W * (0.07 - i * 0.01), 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = clamp(tdCloudA, 0, 1);
    }
    const puffs = front ? [TD_PUFFS[1], TD_PUFFS[5], TD_PUFFS[3]] : TD_PUFFS;
    puffs.forEach((p, i) => {
      const px = p[0] * W, py = p[1] * W + 6 + Math.sin(t * 3 + i * 1.3) * 2 + (front ? 4 : 0), rx = p[2] * W, ry = p[3] * W;
      const g = ctx.createRadialGradient(px - rx * 0.2, py - ry * 0.4, 1, px, py, rx);
      if (front) { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#fff0b8'); } else { g.addColorStop(0, '#fffbe8'); g.addColorStop(0.65, '#ffe9a6'); g.addColorStop(1, '#f6c445'); }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); gFill('#ffd84a', front ? 6 : 12);
      ctx.strokeStyle = 'rgba(255,196,40,.9)'; ctx.lineWidth = 1.5;   // viền ánh kim
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    });
    ctx.restore();
  }

  // Vẽ Kim Long Phương Đông bằng Path/Bezier
  function tdFlame(x, y, tx, ty, w, color, bend = 0) {
    const dx = tx - x, dy = ty - y, len = Math.hypot(dx, dy) || 1, px = -dy / len * w / 2, py = dx / len * w / 2, bx = -dy / len * bend, by = dx / len * bend;
    ctx.beginPath();
    ctx.moveTo(x + px, y + py);
    ctx.quadraticCurveTo(x + px * 0.9 + dx * 0.55 + bx, y + py * 0.9 + dy * 0.55 + by, tx, ty);
    ctx.quadraticCurveTo(x - px * 0.9 + dx * 0.5 + bx, y - py * 0.9 + dy * 0.5 + by, x - px, y - py);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  }
  function tdDrawDragonHead(x, y, ang, t, dashing) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    ctx.scale(1.08, 1.08);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const wob = Math.sin(t * 6) * 8, open = 0.34 + 0.16 * Math.sin(t * 5) + (dashing ? 0.22 : 0);
    // 2 sợi râu rồng dài uốn lượn bay về sau
    ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(38, 0); ctx.bezierCurveTo(54, 12 + wob * 0.4, 18, 30 + wob, -48, 16 + wob * 1.4); gStroke('#ffd84a', 6);
    ctx.beginPath(); ctx.moveTo(35, 2); ctx.bezierCurveTo(48, 22 - wob * 0.4, 8, 44 - wob, -64, 34 - wob * 1.2); gStroke('#ffd84a', 6);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-48, 16 + wob * 1.4, 2.2, 0, Math.PI * 2); ctx.arc(-64, 34 - wob * 1.2, 2.2, 0, Math.PI * 2); gFill('#ffd84a', 6);
    // cặp sừng hươu phân nhánh vàng kim (sừng sau mờ hơn)
    const horn = (alpha, colA, colB, lw) => {
      ctx.globalAlpha *= alpha;
      ctx.strokeStyle = colA; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-4, -15); ctx.bezierCurveTo(-12, -28, -26, -34, -44, -31); gStroke('#ffd84a', 6);
      ctx.lineWidth = lw * 0.75;
      ctx.beginPath(); ctx.moveTo(-14, -27); ctx.quadraticCurveTo(-18, -34, -14, -42); gStroke('#ffd84a', 6);
      ctx.beginPath(); ctx.moveTo(-28, -32); ctx.quadraticCurveTo(-31, -39, -35, -46); gStroke('#ffd84a', 6);
      ctx.beginPath(); ctx.moveTo(-44, -31); ctx.quadraticCurveTo(-50, -34, -53, -25); gStroke('#ffd84a', 6);
      ctx.strokeStyle = colB; ctx.lineWidth = lw * 0.35;
      ctx.beginPath(); ctx.moveTo(-5, -16); ctx.bezierCurveTo(-12, -28, -26, -33, -43, -31); gStroke('#ffd84a', 6);
      ctx.globalAlpha /= alpha;
    };
    ctx.save(); ctx.translate(-3, 5); ctx.scale(0.86, 0.86); horn(0.8, '#c88a00', '#ffd84a', 4); ctx.restore();
    horn(1, '#ffcf2e', '#fff6c0', 4.4);
    // bờm lửa ở gáy
    [[-26, -10, -42, -24, 11, '#ff7b00'], [-20, -14, -36, -30, 12, '#ffb300'], [-13, -17, -26, -34, 10, '#ff5a00'], [-6, -18, -14, -35, 8, '#ffd84a']].forEach(f => {
      tdFlame(f[0], f[1], f[2] + Math.sin(t * 12 + f[0]) * 3, f[3] + Math.cos(t * 11 + f[0]) * 2, f[4], f[5], 4);
    });
    // vây má
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-36, 10); ctx.lineTo(-30, 0); ctx.lineTo(-38, -6); ctx.lineTo(-20, -4); ctx.closePath(); ctx.fill();
    // hàm dưới (mở rộng ngoạm xé không gian) + khoang miệng
    const hx = -8, hy = 5, c = Math.cos(open), s = Math.sin(open);
    const jt = { x: hx + 54 * c - 3 * s, y: hy + 54 * s + 3 * c };
    ctx.fillStyle = '#4d0505';
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(44, 3); ctx.lineTo(jt.x, jt.y); ctx.closePath(); ctx.fill();
    const mg = ctx.createRadialGradient(24, 11, 1, 24, 11, 22);
    mg.addColorStop(0, 'rgba(255,170,40,.95)'); mg.addColorStop(1, 'rgba(255,90,0,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(44, 3); ctx.lineTo(jt.x, jt.y); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(open); ctx.translate(-hx, -hy);
    const jg = ctx.createLinearGradient(-8, 0, 48, 0); jg.addColorStop(0, '#ff7b00'); jg.addColorStop(1, '#ffb52e');
    ctx.fillStyle = jg; ctx.strokeStyle = 'rgba(110,20,0,.8)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-8, 5); ctx.bezierCurveTo(8, 13, 28, 14, 46, 8); ctx.quadraticCurveTo(49, 5, 43, 3); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff7dd';
    [14, 22, 30, 38].forEach(px => { ctx.beginPath(); ctx.moveTo(px - 2, 6.5); ctx.lineTo(px + 2, 6.5); ctx.lineTo(px, 0.5); ctx.closePath(); ctx.fill(); });
    tdFlame(8, 10, -8, 22 + Math.sin(t * 9) * 2, 7, '#ffdf70', 2);   // chùm râu cằm
    ctx.restore();
    // sọ + mõm
    const sg = ctx.createLinearGradient(-26, 0, 52, 0);
    sg.addColorStop(0, '#ffe866'); sg.addColorStop(0.55, '#ffa31a'); sg.addColorStop(1, '#e03a10');
    ctx.fillStyle = sg; ctx.strokeStyle = 'rgba(110,20,0,.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.bezierCurveTo(-12, -24, 10, -22, 28, -13);
    ctx.quadraticCurveTo(42, -11, 52, -5);
    ctx.quadraticCurveTo(54, -1, 46, 1);
    ctx.lineTo(30, 2);
    ctx.quadraticCurveTo(10, 5, -10, 6);
    ctx.lineTo(-26, 10);
    ctx.closePath(); gFillStroke('#ffb300', 10);
    ctx.fillStyle = '#fff7dd';
    [14, 22, 30, 38].forEach(px => { ctx.beginPath(); ctx.moveTo(px - 2.2, 2.2); ctx.lineTo(px + 2.2, 2.2); ctx.lineTo(px, 8.2); ctx.closePath(); ctx.fill(); });
    // lông mày + lỗ mũi
    ctx.strokeStyle = '#a31500'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(3, -14); ctx.quadraticCurveTo(14, -18, 25, -11); ctx.stroke();
    ctx.fillStyle = '#7a1500'; ctx.beginPath(); ctx.arc(46, -4, 1.7, 0, Math.PI * 2); ctx.fill();
    if (dashing) tdFlame(50, -4, 66, -9 + Math.sin(t * 20) * 3, 7, 'rgba(255,200,60,.9)', 2);
    // đôi mắt rực sáng đỏ/trắng + vệt sáng kéo dài
    const trailLen = dashing ? 92 : 38;
    const eg = ctx.createLinearGradient(14, 0, 14 - trailLen, 0);
    eg.addColorStop(0, 'rgba(255,80,60,.95)'); eg.addColorStop(1, 'rgba(255,80,60,0)');
    ctx.strokeStyle = eg; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(14, -9); ctx.lineTo(14 - trailLen, -14); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(14 - trailLen * 0.7, -11); ctx.stroke();
    ctx.save();
    ctx.translate(14, -9); ctx.rotate(-0.38);
    ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.ellipse(0, 0, 6.4, 3.2, 0, 0, Math.PI * 2); gFill('#ff2a2a', 16);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(1, 0, 3.4, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a0000'; ctx.beginPath(); ctx.ellipse(1.6, 0, 0.9, 2.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function drawToDuyDragon() {
    const d = tdDragon;
    if (!d || !d.body || d.body.length < 4) return;
    const body = d.body, n = body.length, t = worldTime;
    ctx.save();
    ctx.globalAlpha = clamp(d.alpha, 0, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // bờm lửa bay ngược dọc sống lưng
    for (let i = 2; i < n - 1; i += 2) {
      const p = body[i], sz = (1 - i / n) * 16 + 7 + Math.sin(t * 14 + i) * 3;
      const bx = p.x + p.nx * p.w, by = p.y + p.ny * p.w;
      tdFlame(bx, by, bx + p.nx * sz * 0.55 + p.tx * sz * 1.5, by + p.ny * sz * 0.55 + p.ty * sz * 1.5, 7, i % 4 === 0 ? '#ffb300' : '#ff5a00', 3);
    }
    // chân vuốt (2 đôi, phía bụng)
    [7, 16].forEach(i => {
      const p = body[i];
      [-5, 5].forEach(off => {
        const sx = p.x + p.tx * off, sy = p.y + p.ty * off;
        const ex = sx - p.nx * (p.w + 13) + p.tx * 5, ey = sy - p.ny * (p.w + 13) + p.ty * 5;
        ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + ex) / 2 + p.tx * 6, (sy + ey) / 2 + p.ty * 6, ex, ey); ctx.stroke();
        ctx.strokeStyle = '#fff2b0'; ctx.lineWidth = 1.6;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - p.nx * 5 + p.tx * k * 4, ey - p.ny * 5 + p.ty * k * 4); ctx.stroke(); }
      });
    });
    // thân: gradient vàng rực → cam lửa → đỏ thẫm
    const L = body.map(p => ({ x: p.x + p.nx * p.w, y: p.y + p.ny * p.w })), R = body.map(p => ({ x: p.x - p.nx * p.w, y: p.y - p.ny * p.w }));
    ctx.beginPath();
    ctx.moveTo(L[0].x, L[0].y);
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(L[i].x, L[i].y, (L[i].x + L[i + 1].x) / 2, (L[i].y + L[i + 1].y) / 2);
    ctx.lineTo(L[n - 1].x, L[n - 1].y);
    ctx.lineTo(R[n - 1].x, R[n - 1].y);
    for (let i = n - 2; i > 0; i--) ctx.quadraticCurveTo(R[i].x, R[i].y, (R[i].x + R[i - 1].x) / 2, (R[i].y + R[i - 1].y) / 2);
    ctx.lineTo(R[0].x, R[0].y);
    ctx.closePath();
    const bg = ctx.createLinearGradient(body[0].x, body[0].y, body[n - 1].x, body[n - 1].y);
    bg.addColorStop(0, '#ffe866'); bg.addColorStop(0.5, '#ff7b00'); bg.addColorStop(1, '#d92626');
    ctx.fillStyle = bg; gFill('#ffb300', 14);
    ctx.strokeStyle = 'rgba(120,20,0,.65)'; ctx.lineWidth = 1.6; ctx.stroke();
    // bụng sáng (vảy bụng)
    ctx.strokeStyle = 'rgba(255,248,200,.55)'; ctx.lineWidth = 2.4; ctx.setLineDash([3, 4]);
    ctx.beginPath(); body.forEach((p, i) => { const x = p.x - p.nx * p.w * 0.5, y = p.y - p.ny * p.w * 0.5; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
    ctx.setLineDash([]);
    // vảy rồng lấp lánh
    for (let i = 1; i < n - 1; i++) {
      const p = body[i], a = Math.atan2(p.ty, p.tx);
      ctx.strokeStyle = 'rgba(255,236,140,.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x - p.tx * p.w * 0.5, p.y - p.ty * p.w * 0.5, p.w * 0.95, a - 0.9, a + 0.9); ctx.stroke();
      if (Math.sin(t * 9 + i * 1.7) > 0.7) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.x + p.nx * p.w * 0.35, p.y + p.ny * p.w * 0.35, 1.8, 0, Math.PI * 2); gFill('#fff3a0', 8);
      }
    }
    // chùm lửa đuôi
    const tl = body[n - 1];
    [[-8, '#d92626'], [0, '#ff7b00'], [8, '#ffb300']].forEach(([o, col], k) => tdFlame(tl.x, tl.y, tl.x + tl.tx * (20 + k * 4) + tl.nx * o * 0.8, tl.y + tl.ty * (20 + k * 4) + tl.ny * o * 0.8, 6, col, 3));
    // đầu rồng uy nghi
    const h0 = body[0], h2 = body[2];
    tdDrawDragonHead(h0.x, h0.y, Math.atan2(h0.y - h2.y, h0.x - h2.x), t, d.mode === 'dash' || d.roar > 0);
    ctx.restore();
  }

  // Vết Rách Không Gian: lõi trắng, viền tím sẫm + đỏ huyết nguyệt, tia sét vàng lách tách
  function drawToDuyRift() {
    if (!tdRifts.length) return;
    tdRifts.forEach(r => {
      if (r.reveal <= 0) return;
      const nv = Math.max(2, Math.floor(r.reveal * (r.pts.length - 1)) + 1);
      const fade = clamp(r.life / 0.35, 0, 1);
      const P = r.pts.slice(0, nv).map(p => ({ x: p.x + r.dx, y: p.y }));
      const last = r.pts.length - 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const line = () => { ctx.beginPath(); P.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); };
      // vầng tím sẫm ngoài cùng
      ctx.strokeStyle = 'rgba(70,12,120,.45)'; ctx.lineWidth = 20; line(); gStroke('#8a2be2', 14);
      // lỗ hổng hình thấu kính (phần không gian bị xé)
      const wAt = (i) => Math.sin(Math.PI * i / last) * 13 * (0.75 + 0.25 * Math.sin(worldTime * 12 + i));
      const A = [], B = [];
      P.forEach((p, i) => { const w = wAt(i); A.push({ x: p.x + r.nx * w, y: p.y + r.ny * w }); B.push({ x: p.x - r.nx * w, y: p.y - r.ny * w }); });
      ctx.beginPath(); A.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i].x, B[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(16,0,30,.9)'; ctx.fill();
      // viền đỏ huyết nguyệt
      ctx.strokeStyle = '#d4163c'; ctx.lineWidth = 2.6;
      ctx.beginPath(); A.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); gStroke('#ff2850', 14);
      ctx.beginPath(); B.forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); gStroke('#ff2850', 14);
      // vết nứt phụ
      ctx.strokeStyle = '#7a1fd1'; ctx.lineWidth = 1.8;
      r.branches.forEach(b => {
        if (b.i >= nv) return;
        const o = P[b.i];
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.quadraticCurveTo(o.x + b.mx, o.y + b.my, o.x + b.x, o.y + b.y); gStroke('#ff2850', 14);
      });
      // lõi trắng tinh khiết
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; line(); gStroke('#ffffff', 10);
      ctx.lineWidth = 1.2; ctx.strokeStyle = '#ffffff'; line(); gStroke('#ffffff', 10);
      // tia sét vàng lách tách dọc vết rách
      ctx.strokeStyle = '#ffe34d'; ctx.lineWidth = 1.7;
      for (let k = 0; k < 4; k++) {
        if (Math.random() < 0.35) continue;
        const o = P[Math.floor(Math.random() * P.length)];
        let x = o.x, y = o.y;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 4; s++) { x += vfxRandom(-14, 14); y += vfxRandom(-16, 16); ctx.lineTo(x, y); }
        gStroke('#ffd84a', 8);
      }
      ctx.restore();
    });
  }

  // Ấn Ký Phật Quang: vòng Kim Cang xoay tốc độ cao + hoa sen 8 cánh + 卍
  function drawToDuySeals() {
    tdSeals.forEach(s => {
      const x = s.x0 + s.travel, y = s.y, t = worldTime, life = 1 - s.travel / TD_SLASH_RANGE;
      ctx.save();
      ctx.globalAlpha = clamp(life * 4, 0, 1);
      ctx.translate(x, y);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
      g.addColorStop(0, 'rgba(255,245,190,.85)'); g.addColorStop(0.5, 'rgba(255,190,50,.35)'); g.addColorStop(1, 'rgba(255,140,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
      // vòng Kim Cang xoay tốc độ cao
      ctx.strokeStyle = '#ffd84a';
      ctx.save(); ctx.rotate(t * 18); ctx.lineWidth = 3; ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); gStroke('#ffb300', 16); ctx.restore();
      ctx.save(); ctx.rotate(-t * 24); ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); gStroke('#ffb300', 16); ctx.restore();
      ctx.setLineDash([]);
      // hoa sen 8 cánh
      ctx.save(); ctx.rotate(t * 5);
      for (let k = 0; k < 8; k++) {
        ctx.save(); ctx.rotate(k * Math.PI / 4);
        ctx.fillStyle = 'rgba(255,240,170,.92)'; ctx.strokeStyle = '#ff9d00'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, -13, 4.4, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      ctx.fillStyle = '#fff6c4'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); gFill('#ffb300', 16);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 18px ${TD_FONT}`;
      ctx.lineWidth = 3; ctx.strokeStyle = '#ff7b00'; ctx.strokeText('卍', 0, 1);
      ctx.fillStyle = '#ffffff'; gFillText('#ffb300', 16, '卍', 0, 1);
      ctx.restore();
    });
  }
  // Bụi sao vàng, tàn lửa, sóng xung kích
  function drawToDuyFx() {
    if (!tdFx.length) return;
    ctx.save();
    tdFx.forEach(f => {
      const p = clamp(f.life / f.max, 0, 1);
      if (f.type === 'ring') {
        const e = 1 - p, r = f.rmax * (1 - Math.pow(1 - e, 2));
        ctx.globalAlpha = p;
        ctx.strokeStyle = 'rgba(255,230,140,1)'; ctx.lineWidth = 4 * p + 1;
        ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); gStroke('#ffd84a', 12);
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(f.x, f.y, r * 0.82, 0, Math.PI * 2); gStroke('#ffd84a', 12);
      } else if (f.type === 'star') {
        ctx.globalAlpha = p; ctx.fillStyle = f.color;
        const s = f.size * (0.5 + p * 0.7);
        ctx.beginPath(); ctx.moveTo(f.x, f.y - s * 1.6); ctx.lineTo(f.x + s * 0.45, f.y - s * 0.45); ctx.lineTo(f.x + s * 1.6, f.y); ctx.lineTo(f.x + s * 0.45, f.y + s * 0.45);
        ctx.lineTo(f.x, f.y + s * 1.6); ctx.lineTo(f.x - s * 0.45, f.y + s * 0.45); ctx.lineTo(f.x - s * 1.6, f.y); ctx.lineTo(f.x - s * 0.45, f.y - s * 0.45); ctx.closePath(); gFill('#ffd84a', 6);
      } else {
        ctx.globalAlpha = p * 0.9; ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.size * (0.4 + p * 0.6), 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.restore();
  }
  function drawToDuyFront() {
    if (state === 'running' && toduyBuddhaOn()) { drawToDuyDragon(); drawToDuySeals(); }
    drawToDuyFx();
  }
  // Thân Tô Duy Buddha (dáng đứng quay lưng, giữ tỉ lệ ảnh gốc, tựa vào chân)
  function drawToDuyBuddhaBody() {
    const ratio = tdSprite.naturalWidth / tdSprite.naturalHeight;
    const h = player.height * 1.04, w = h * ratio;
    const cloud = tdCloudA > 0.5;
    const bob = cloud ? Math.sin(worldTime * 3.2) * 1.5 : (player.onGround && state === 'running' ? Math.abs(Math.sin(player.runPhase)) * 2 : 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;   // [PERF] bỏ imageSmoothingQuality = 'high'
    ctx.translate(player.x + player.width / 2, player.y + player.height + bob);
    ctx.rotate(cloud ? Math.sin(worldTime * 2.2) * 0.025 : 0);
    if (cloud) {   // FAKE GLOW (thay shadowBlur): quầng vàng mờ phía sau sprite
      const gg = ctx.createRadialGradient(0, -h * 0.5, h * 0.12, 0, -h * 0.5, h * 0.78);
      gg.addColorStop(0, 'rgba(255, 216, 74, 0.26)'); gg.addColorStop(1, 'rgba(255, 216, 74, 0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -h * 0.5, h * 0.78, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(tdSprite, -w / 2, -h, w, h);
    ctx.restore();
  }

  // Chém đứt đôi: lưu ảnh chụp vật cản, vẽ hai nửa tách ra theo đường chém chéo.
  function ninjaSlice(obstacle) {
    obstacle.destroyedByNinja = true;
    const snapshot = { ...obstacle };
    sliceFX.push({ o: snapshot, side: -1, life: 0.7, max: 0.7 });
    sliceFX.push({ o: { ...obstacle }, side: 1, life: 0.7, max: 0.7 });
    slashFX.push({ x: obstacle.x + obstacle.w / 2, y: obstacle.y + obstacle.h / 2, w: obstacle.w, h: obstacle.h, life: 0.3, max: 0.3 });
    burst(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, 10);
    screenShake = Math.max(screenShake, 0.05);
    if (lightningCooldown <= 0) {
      lightningCooldown = 0.12;
      playTone(vfxRandom(900, 1300), 0.06, 'sawtooth', 0.025);
    }
  }
  function drawSliceHalves() {
    sliceFX.forEach(f => {
      const o = f.o;
      const p = 1 - f.life / f.max;
      const cx = o.x + o.w / 2;
      const cy = o.y + o.h / 2;
      const top = f.side < 0;
      ctx.save();
      ctx.globalAlpha = clamp(1 - p * p, 0, 1);
      ctx.translate(cx + (top ? 26 : -16) * p, cy + (top ? -38 : 26) * p + 120 * p * p * (top ? 0.3 : 0.6));
      ctx.rotate((top ? 0.5 : -0.4) * p);
      ctx.translate(-cx, -cy);
      const pad = 14;
      const ax = o.x - pad, ay = cy + o.h * 0.45;
      const bx = o.x + o.w + pad, by = cy - o.h * 0.45;
      ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      if (top) { ctx.lineTo(bx, o.y - 40); ctx.lineTo(ax, o.y - 40); }
      else { ctx.lineTo(bx, o.y + o.h + 40); ctx.lineTo(ax, o.y + o.h + 40); }
      ctx.closePath();
      ctx.clip();
      drawObstacle(o);
      ctx.restore();
    });
  }
  function drawSlashes() {
    slashFX.forEach(f => {
      const p = 1 - f.life / f.max;
      const reach = Math.max(f.w, 34) * 0.95 + 18;
      const sweep = clamp(p * 2.2, 0, 1);
      const x0 = f.x - reach, y0 = f.y + f.h * 0.6;
      const x1 = f.x - reach + reach * 2 * sweep, y1 = f.y + f.h * 0.6 - f.h * 1.2 * sweep;
      ctx.save();
      ctx.globalAlpha = clamp(1 - Math.max(0, p - 0.35) / 0.65, 0, 1);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(150, 215, 255, .55)'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(f.x + 4, f.y + 2, x1, y1); gStroke('#8fd8ff', 16);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(f.x + 4, f.y + 2, x1, y1); gStroke('#8fd8ff', 16);
      ctx.restore();
    });
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color || (p.dust ? '#91ad72' : '#75a84e');
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1;
  }

  // [CITY] Tường rào công trình: mảng bê tông có khe nối, chân sọc cảnh báo, gờ thép đỉnh, đinh tán, vết nứt, biển báo mini
  function drawCityWall(o) {
    const { x, y, w, h } = o;
    const capH = Math.min(8, h * 0.12), bandH = Math.min(12, h * 0.17);
    const bodyY = y + capH, bodyH = h - capH - bandH;
    ctx.save();
    ctx.fillStyle = '#9ba3a8'; ctx.fillRect(x, bodyY, w, bodyH);
    const rowH = 15, blockW = 30;                                     // khối bê tông xếp so le
    ctx.beginPath(); ctx.rect(x, bodyY, w, bodyH); ctx.clip();
    for (let r = 0, by = bodyY; by < bodyY + bodyH; r++, by += rowH) {
      const shift = r % 2 ? blockW / 2 : 0;
      for (let c = 0, bx = x - shift; bx < x + w; c++, bx += blockW) {
        const tone = ((r * 3 + c * 7) % 4);
        ctx.fillStyle = tone === 0 ? '#a6adb2' : tone === 1 ? '#959da2' : tone === 2 ? '#a0a8ad' : '#8f979c';
        ctx.fillRect(bx + 1, by + 1, blockW - 2, rowH - 2);
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(bx + 1, by + 1, blockW - 2, 1.5);
      }
      ctx.fillStyle = '#6f777c'; ctx.fillRect(x, by, w, 1.2);           // khe nối ngang
    }
    ctx.strokeStyle = 'rgba(55, 60, 64, .7)'; ctx.lineWidth = 1;       // vết nứt nhẹ (cố định theo kích thước, không random)
    const crx = x + w * 0.68, cry = bodyY + bodyH * 0.18;
    ctx.beginPath(); ctx.moveTo(crx, cry); ctx.lineTo(crx - 4, cry + bodyH * 0.16); ctx.lineTo(crx + 2, cry + bodyH * 0.3); ctx.lineTo(crx - 3, cry + bodyH * 0.46);
    ctx.moveTo(crx - 4, cry + bodyH * 0.16); ctx.lineTo(crx - 9, cry + bodyH * 0.22); ctx.stroke();
    ctx.restore();
    if (w >= 34 && bodyH >= 40) {                                      // biển báo công trình mini
      const sw = Math.min(26, w - 12), sh = sw * 0.78, sx = x + w / 2 - sw / 2, sy = bodyY + bodyH * 0.32;
      ctx.fillStyle = '#ffd400'; roundedRect(sx, sy, sw, sh, 3); ctx.fill();
      ctx.strokeStyle = '#1d1d1f'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#1d1d1f';
      ctx.beginPath(); ctx.moveTo(sx + sw / 2, sy + 3); ctx.lineTo(sx + sw - 4, sy + sh - 3); ctx.lineTo(sx + 4, sy + sh - 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd400'; ctx.font = `900 ${Math.round(sh * 0.5)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', sx + sw / 2, sy + sh * 0.62);
      drawRivet(sx + 3, sy + 3, 1.2); drawRivet(sx + sw - 3, sy + 3, 1.2);
    }
    drawHazardBand(x, y + h - bandH, w, bandH, 7);                      // chân tường sọc cảnh báo
    ctx.fillStyle = '#4f585e'; ctx.fillRect(x, y + h - bandH - 1.5, w, 1.5);
    ctx.fillStyle = '#5d6870'; roundedRect(x - 2, y, w + 4, capH, 2); ctx.fill();   // gờ thép đỉnh tường
    ctx.fillStyle = '#9aa7af'; ctx.fillRect(x - 1, y + 1, w + 2, 1.6);
    ctx.fillStyle = '#3e474d'; ctx.fillRect(x - 2, y + capH - 1.5, w + 4, 1.5);
    for (let rx = x + 6; rx < x + w - 3; rx += 14) drawRivet(rx, y + capH * 0.55, 1.3);
    ctx.strokeStyle = '#59636a'; ctx.lineWidth = 1.5; ctx.strokeRect(x, bodyY, w, h - capH);
  }

  // [CITY] Giàn giáo: mặt sàn ván gỗ ghép + nẹp thép + sọc cảnh báo; khung ống thép có khớp nối, giằng X, bản mã chân đế.
  // Giàn đơn (p.solo) / tầng dưới: ống xanh công nghiệp · Giàn tầng trên (p.upperVariant): ống xám titan.
  function drawPlatforms() {
    platforms.forEach(p => {
      const upper = !!p.upperVariant;
      const tube = upper ? '#647480' : '#1f6396', tubeHi = upper ? '#d6e0e6' : '#8fd0ff', tubeDk = upper ? '#263036' : '#0f283b';   // [CITY-CONTRAST] bảng màu ống thép đậm hơn
      const deckBottom = p.y + p.h;
      const postBottom = Math.max(0, Math.min(height - deckBottom, groundY - deckBottom));
      const footY = deckBottom + postBottom;
      const legs = [p.x + 6, p.x + p.w - 6];
      if (p.w > 150) legs.splice(1, 0, p.x + p.w / 2);
      ctx.save();
      // --- Khung ống thép ---
      if (postBottom > 4) {
        const levels = Math.max(1, Math.round(postBottom / (upper ? 46 : 40)));
        const ys = []; for (let k = 0; k <= levels; k++) ys.push(deckBottom + postBottom * k / levels);
        ys[ys.length - 1] = footY - 6;
        ctx.lineCap = 'round';
        for (let b = 0; b < legs.length - 1; b++) {        // giằng chéo X + đinh tán giao điểm
          const ax = legs[b], bx = legs[b + 1];
          for (let k = 0; k < ys.length - 1; k++) {
            const y0 = ys[k] + 2, y1 = ys[k + 1] - 2;
            if (y1 - y0 < 8) continue;
            ctx.strokeStyle = tubeDk; ctx.lineWidth = 4.2;   // lớp viền tối dày bên dưới
            ctx.beginPath(); ctx.moveTo(ax + 2, y0); ctx.lineTo(bx - 2, y1); ctx.moveTo(bx - 2, y0); ctx.lineTo(ax + 2, y1); ctx.stroke();
            ctx.strokeStyle = tubeHi; ctx.lineWidth = 1.6;   // lõi sáng bên trên
            ctx.beginPath(); ctx.moveTo(ax + 2, y0); ctx.lineTo(bx - 2, y1); ctx.moveTo(bx - 2, y0); ctx.lineTo(ax + 2, y1); ctx.stroke();
            drawRivet((ax + bx) / 2, (y0 + y1) / 2, 2);
          }
        }
        for (let k = 1; k < ys.length - 1; k++) {           // thanh ngang (ledger)
          ctx.strokeStyle = tubeDk; ctx.lineWidth = 5.4;   // lớp viền tối dày bên dưới
          ctx.beginPath(); ctx.moveTo(legs[0], ys[k]); ctx.lineTo(legs[legs.length - 1], ys[k]); ctx.stroke();
          ctx.strokeStyle = tubeHi; ctx.lineWidth = 2.2;   // lõi sáng bên trên
          ctx.beginPath(); ctx.moveTo(legs[0], ys[k]); ctx.lineTo(legs[legs.length - 1], ys[k]); ctx.stroke();
        }
        legs.forEach(lx => {                                 // ống đứng tròn: thân + viền tối + vệt sáng
          ctx.fillStyle = tubeDk; ctx.fillRect(lx - 3.6, deckBottom, 7.2, footY - 4 - deckBottom);
          ctx.fillStyle = tube; ctx.fillRect(lx - 2.6, deckBottom, 5.2, footY - 4 - deckBottom);
          ctx.fillStyle = tubeHi; ctx.fillRect(lx - 1.8, deckBottom, 1.6, footY - 4 - deckBottom);
          for (let k = 1; k < ys.length - 1; k++) {          // khớp nối (coupler/clamp)
            ctx.fillStyle = '#3d454a'; ctx.fillRect(lx - 4, ys[k] - 3, 8, 6);
            ctx.fillStyle = '#8d979d'; ctx.fillRect(lx - 3, ys[k] - 2, 6, 1.4);
          }
          ctx.fillStyle = '#3d454a'; ctx.fillRect(lx - 4, deckBottom, 8, 4);      // khớp đỉnh dưới sàn
          ctx.fillStyle = '#6b757b'; ctx.fillRect(lx - 1, footY - 6, 2, 3);       // ty kích chân
          ctx.fillStyle = '#4a5358'; ctx.fillRect(lx - 7, footY - 3, 14, 3);      // bản mã chân đế sát mặt đường
          ctx.fillStyle = '#9aa4aa'; ctx.fillRect(lx - 7, footY - 3, 14, 1);
        });
      }
      // --- Mặt sàn ván gỗ ghép ---
      const capW = 5, bandH = 4.5, plankH = p.h - bandH;   // [CITY-CONTRAST] dải cảnh báo cao 4.5px
      ctx.fillStyle = '#c8955a'; ctx.fillRect(p.x, p.y, p.w, plankH);
      const pw = upper ? 20 : 24;
      for (let k = 0, px = p.x + capW; px < p.x + p.w - capW; k++, px += pw) {
        const ww = Math.min(pw, p.x + p.w - capW - px);
        ctx.fillStyle = k % 3 === 0 ? '#d4a467' : k % 3 === 1 ? '#c08a4f' : '#cc9b5e';
        ctx.fillRect(px, p.y, ww, plankH);
        ctx.fillStyle = 'rgba(110, 66, 28, .35)';            // vân gỗ
        ctx.fillRect(px + 3, p.y + plankH * 0.35, ww * 0.55, 1);
        ctx.fillRect(px + ww * 0.3, p.y + plankH * 0.7, ww * 0.6, 1);
        ctx.fillStyle = '#7d5128'; ctx.fillRect(px, p.y, 1.2, plankH);   // khe ván
      }
      ctx.fillStyle = 'rgba(255, 236, 200, .6)'; ctx.fillRect(p.x, p.y, p.w, 1.5);
      drawHazardBand(p.x, p.y + plankH, p.w, bandH, 5);    // dải sơn cảnh báo ở mép sàn
      for (const ex of [p.x, p.x + p.w - capW]) {          // nẹp viền thép hai đầu
        ctx.fillStyle = '#5b666d'; ctx.fillRect(ex, p.y - 1, capW, p.h + 1);
        ctx.fillStyle = '#a9b4ba'; ctx.fillRect(ex + 1, p.y, 1.2, p.h - 1);
        drawRivet(ex + capW / 2, p.y + p.h * 0.35, 1.1);
      }
      ctx.strokeStyle = '#1f262b'; ctx.lineWidth = 1.6;    // [CITY-CONTRAST] viền ngoài mặt sàn
      ctx.strokeRect(p.x + 0.8, p.y + 0.8, p.w - 1.6, p.h - 1.6);
      ctx.restore();
    });
  }

  function drawLightning() {
    if (!(selectedCharacter === 'trong' || selectedCharacter === 'tien' || isRider()) || state !== 'running') return;
    ctx.save();
    // The cloud and bolt stay at each struck obstacle for a short, visible flash.
    lightningStrikes.forEach(strike => {
      const alpha = clamp(strike.life / strike.maxLife, 0, 1);
      const cx = strike.x, cy = strike.y;
      const trio = !!strike.isTrio;
      const drop = strike.drop || 30;
      const pts = strike.pts || (strike.pts = makeZigzag(0, -22, 0, drop, 8, 15));   // dự phòng cho sét tạo ở nơi khác
      const flick = 0.85 + Math.sin(worldTime * 40 + cx * 0.05) * 0.15;
      const cloudDark = trio ? '#1a233a' : '#2c3545';
      const cloudMid = trio ? '#26335a' : '#3d4a5e';
      const glowRGB = trio ? '56, 232, 255' : '255, 225, 77';
      // --- Mây bão nhiều tầng khối ---
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cloudDark;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 28, 30, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 17, cy - 33, 14, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 14, cy - 36, 17, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 2, cy - 42, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cloudMid;   // tầng khối sáng hơn phía trên
      ctx.beginPath();
      ctx.ellipse(cx - 9, cy - 40, 11, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, cy - 42, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // --- Bụng mây phát sáng nội tại ---
      ctx.fillStyle = `rgba(${glowRGB}, ${0.32 * flick})`;
      ctx.beginPath(); ctx.ellipse(cx, cy - 26, 22, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(${glowRGB}, ${0.5 * flick})`;
      ctx.beginPath(); ctx.ellipse(cx + 1, cy - 25, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      // --- Tia sét zic-zac sắc nét (Fake Glow) ---
      const bolt = pts.map(p => [cx + p[0], cy + p[1]]);
      drawBoltPath(bolt, alpha, trio ? 3.4 : 3, trio ? ['#0088ff', '#38e8ff', '#ffffff'] : ['#ffb300', '#ffe14d', '#fff8c4']);
      // --- Vòng xung chấn điện hình elip tại điểm chạm (chỉ Anh em Sét) ---
      if (trio) {
        const prog = 1 - alpha;
        const gx = cx, gy = cy + drop;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 3 * alpha + 1;
        ctx.beginPath(); ctx.ellipse(gx, gy, 12 + prog * 52, 3.5 + prog * 14, 0, 0, Math.PI * 2);
        gStroke('#0088ff', 10);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(gx, gy, 6 + prog * 30, 2 + prog * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    // A small electric aura around Trọng while the skill is active.
    const active = elapsedRun < skillActiveUntil && skillTriggered;
    if (active && selectedCharacter === 'trong' && !trongNobleOn()) {
      ctx.globalAlpha = .85;
      ctx.strokeStyle = '#6edbff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(player.x + player.width * .52, player.y + player.height * .48,
        player.width * .66, player.height * .62, 0, 0, Math.PI * 2);
      gStroke('#49cfff', 12);
    }
    ctx.restore();
  }

  const skillNames = { phatgoku: 'BỂ KI', trongjet: 'NẸT PÔ', duy: 'HÀNH QUÂN', trong: 'SẤM SÉT', murat: 'LƯỚT LƯỚT', toduy: 'NINJA', duyquandoi: 'CHI VIỆN', trieu: 'VUA LÝ THUYẾT', tan: 'NÉM CHỔI', phat: 'TÍCH NỘ', onghai: 'LÀO THỦ TU TIÊN', quang: 'GOD RIDER', buibang: 'VF 3', ryomen: 'PHỤC MA', nguyen: 'CHÂN LÝ 3² = 6', supertien: 'SIÊU NHÂN LASER', messi: 'TÀI XẾ XE BUÝT', viet: 'NGƯNG ĐỌNG THỜI GIAN', duongtao: 'BỐC ĐẦU', trongriding: 'SÉT GẦM' };
  let skillCache = { label: '', pct: -1, active: null, city: null, phatBtn: null, buttonText: '', buttonIcon: '', btnDim: null };
  const phatBtn = $('phatBtn');
  // Nút kích hoạt Tích Nộ Quyền: chặn nổi bọt để bấm không bị tính là cú nhảy.
  ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach((type) => {
    phatBtn.addEventListener(type, (event) => {
      event.stopPropagation();
      if (type === 'pointerdown') {
        event.preventDefault();
        if (plSel()) plCast(); else if (muratSkinOn()) tkCast(); else if (duyRamboOn()) rbPress(); else if (tpRun) tpPress(); else if (selectedCharacter === 'trongjet') tjPress(); else if (selectedCharacter === 'onghai') activateOnghaiDuy(); else if (selectedCharacter === 'buibang') bbToggle(); else if (selectedCharacter === 'quang') activateQuangSkill(); else if (selectedCharacter === 'duongtao') activateDuongTaoPunch(); else if (toduyBuddhaOn()) tdCastSlash(); else if (trongNobleOn()) tnHoaVai(); else if (selectedCharacter === 'nguyen') nguyenActivate(); else if (selectedCharacter === 'supertien') stActivateFly(); else phatActivate(false);
      }
    }, { passive: false });
  });
  // ===== SKIN S+ LIMITED "DUY RAMBO" — chỉ dùng Math.random / vfxRandom =====
  const RB_PRICE = 333000, RB_START = Date.parse('2026-12-08T00:00:00+07:00'), RB_END = RB_START + 3 * 864e5;
  const rbSprite = new Image(); rbSprite.src = 'assets/duy-rambo.png';
  let R = {};
  function rbReset() { R = { ph: 'idle', t: 0, ammo: null, max: 0, shot: 0, empty: false, kills: 0, mark: 7000, over: false, shots: [], fx: [], nade: null, kick: 0, ring: 0, march: null, squad: null, whistle: 0 }; }
  rbReset();
  const rbReload = () => (hourglassRun ? 21.3 : 25);
  const rbMarchCd = () => (bossMode ? 75 : hourglassRun ? 34 : 40);   // V28.5: 60s → 40s (⌛ 34s, Boss 75s)
  const rbInit = () => { if (R.ammo === null) R.ammo = R.max = rbCap(); if (R.march === null) R.march = rbMarchCd(); };
  const rbText = (text, color) => R.fx.push({ k: 'text', text, color, life: 1, max: 1 });
  function rbGo(ph, t = 0) { R.ph = ph; R.t = t; if (ph === 'prep') rbText('CẠCH - CẠCH!', '#ffb13b'); if (ph === 'holster') rbText('CẤT SÚNG', '#ffb13b'); if (t) playTone(180, 0.08, 'square', 0.03); }
  function rbPress() {
    if (state !== 'running' || !duyRamboOn()) return;
    rbInit();
    if (R.ph === 'idle') rbGo('prep', rbSwap());
    else if (R.ph === 'ready') { R.ph = 'firing'; R.shot = 0; }
    else if (R.ph === 'firing') rbGo('holster', rbSwap());
  }
  const rbSolid = (o) => !o.ignored && !o.isIllusion && o.type !== 'trampoline' && o.type !== 'scaffold' && groundPlatform !== o;
  function rbDestroy(o) {
    o.ignored = true;
    if (groundPlatform === o) { groundPlatform = null; player.onGround = false; }
    knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -470), spin: vfxRandom(-13, 13), angle: 0, life: 1.45, knocked: true });
    unlinkCoconutDecor(o);
    obstacles = obstacles.filter((x) => x !== o);
    burst(o.x + o.w / 2, o.y + o.h / 2, 8, true, '#ff5a16');
  }
  function rbHit(o) {
    if (!o.rbMax) o.rbHp = o.rbMax = ['bus', 'wall', 'tractor', 'schoolToilet'].includes(o.type) ? 3 : 2;
    o.rbHp--; o.rbStun = 0.15; o.rbFlash = 0.06;
    if (o.rbHp > 0) return;
    rbDestroy(o);
    if (++R.kills % 5 === 0 && !R.empty) R.ammo = Math.min(R.max, R.ammo + 6);
  }
  function rbBoom(x) {
    obstacles.filter((o) => (rbSolid(o) || (groundPlatform === o && o.type !== 'scaffold' && o.type !== 'trampoline')) && o.x < width && o.x + o.w > 0).forEach(rbDestroy);
    waterPits.forEach((p) => { if (p.x < width + 200 && p.x + p.w > player.x - 30) p.filled = true; });
    if (bossMode) window.GameBridge?.boss?.onRiderStrike?.(10);
    ['#ffffff', '#ffd84a', '#ff3b1f'].forEach((color, i) => R.fx.push({ k: 'wave', color, delay: i * 0.09, x, y: R.nade.y, life: 0.5 + i * 0.09, max: 0.5 + i * 0.09 }));
    R.fx.push({ k: 'fire', x, y: R.nade.y, life: 0.55, max: 0.55 });
    R.fx.push({ k: 'banner', life: 1.1, max: 1.1 });
    tanFlash = Math.max(tanFlash, 0.25); screenShake = Math.max(screenShake, 0.2); playTone(70, 0.4, 'sawtooth', 0.07);
    R.nade = null;
  }
  function rbTriggerMarch() {
    playMarchWhistleAndDrums();
    R.fx.push({ k: 'banner', msg: 'CÒI HÀNH QUÂN · CHI VIỆN!', life: 1.1, max: 1.1 });
    R.whistle = 1.1;
    R.squad = { x: -player.width, t: 0, hitBoss: false };
    R.ammo = R.max = rbCap(); R.empty = false;
    if (R.ph === 'reload') { R.ph = 'idle'; R.t = 0; }
    if (spareHits < runMaxSpare) { spareHits++; updateShield(true); R.ring = 1.2; rbText('+1 GIÁP BẢO HỘ!', '#ffd84a'); }
  }
  function rbUpdateSquad(dt) {
    const q = R.squad;
    if (!q) return;
    q.x += Math.max(760, speed * 1.45) * dt; q.t += dt;
    const tail = q.x - 2 * (player.width + 8), front = q.x + player.width;
    obstacles.filter((o) => (rbSolid(o) || (groundPlatform === o && o.type !== 'scaffold' && o.type !== 'trampoline'))
      && o.x < Math.min(width, front) && o.x + o.w > tail && o.y < groundY && o.y + o.h > groundY - player.height).forEach(rbDestroy);
    waterPits.forEach((p) => { if (p.x < front && p.x + p.w > tail) p.filled = true; });
    if (bossMode && !q.hitBoss && front >= width * 0.8) { q.hitBoss = true; window.GameBridge?.boss?.onRiderStrike?.(15); }
    if (tail > width) R.squad = null;
  }
  function rbDrawMarch() {
    const q = R.squad, h = player.height, w = player.width;
    ctx.save();
    if (q) {
      for (let i = 2; i >= 0; i--) {
        const x = q.x - i * (w + 8), y = groundY - h - Math.abs(Math.sin(q.t * 14 + i * 1.5)) * 3;
        if (duyQuanDoiSprite.complete && duyQuanDoiSprite.naturalWidth > 0) {
          const sw = h * duyQuanDoiSprite.naturalWidth / duyQuanDoiSprite.naturalHeight;
          ctx.drawImage(duyQuanDoiSprite, x + w / 2 - sw / 2, y, sw, h);
        } else { ctx.fillStyle = '#4b5d3a'; ctx.fillRect(x, y, w, h); }
        if (i === 0) drawMarchFlag(x + w * 0.72, y + h * 0.45);
      }
    }
    if (R.whistle > 0) {
      const x = player.x + player.width * 0.72, y = player.y + h * 0.24;
      const dot = (cx, cy, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); };
      // còi đồng
      ctx.fillStyle = '#c9902f'; ctx.fillRect(x, y - 4, 15, 6); dot(x + 14, y + 1, 6, '#c9902f'); dot(x + 14, y + 1, 2, '#5a3b0c');
      // dây treo + cờ Erica mini
      ctx.strokeStyle = '#5a3b0c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 9, y + 2); ctx.lineTo(x + 9, y + 9); ctx.stroke();
      ctx.fillStyle = '#9f1728'; ctx.fillRect(x + 2, y + 9, 15, 11);
      dot(x + 9.5, y + 14.5, 4, '#fff9db'); dot(x + 9.5, y + 14.5, 2, '#d63384');
      // sóng âm
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const k = ((1.1 - R.whistle) * 2.5 + i / 3) % 1;
        ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x + 20, y, 5 + k * 22, -0.8, 0.8); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function rbVolley() {
    const y = player.y + player.height * 0.5;
    [[0.18, 0], [0.85, 18]].forEach(([k, dy]) => {
      if (R.ammo <= 0) return;
      R.ammo--;
      const x = player.x + player.width * k;
      R.shots.push({ x, y: y + dy });
      R.fx.push({ k: 'muzzle', rot: Math.random() * Math.PI * 2, x, y: y + dy, life: 0.07, max: 0.07 });
      R.fx.push({ k: 'shell', x, y: y + dy, vx: -vfxRandom(80, 170), vy: -vfxRandom(150, 280), life: 0.6, max: 0.6 });
    });
    R.kick = 0.08; playTone(130, 0.05, 'square', 0.03);
    if (R.ammo <= 0) { R.empty = true; R.nade = { x: player.x + player.width, y }; rbGo('holster', rbSwap()); }
  }
  function rbUpdate(dt) {
    if (!duyRamboOn()) return;
    rbInit();
    R.kick = Math.max(0, R.kick - dt); R.ring = Math.max(0, R.ring - dt);
    R.whistle = Math.max(0, R.whistle - dt);
    R.march -= dt;
    if (R.march <= 0) { R.march = rbMarchCd(); rbTriggerMarch(); }
    rbUpdateSquad(dt);
    if (R.t > 0) {
      R.t -= dt;
      if (R.t <= 0) {
        if (R.ph === 'prep') { R.ph = 'firing'; R.shot = 0; }   // V28.5: hết chờ → xả đạn luôn, không cần bấm lần 2
        else if (R.ph === 'holster') { if (R.ammo > 0) R.ph = 'idle'; else rbGo('reload', rbReload()); }
        else if (R.ph === 'reload') { R.ammo = R.max = rbCap(); R.empty = false; R.ph = 'idle'; }
      }
    }
    if (R.ph === 'firing') { R.shot -= dt; if (R.shot <= 0) { R.shot += 0.20; rbVolley(); } }
    const v = 900 * (rbLv() >= 3 ? 1.25 : 1);
    R.shots = R.shots.filter((b) => {
      const from = b.x; b.x += v * dt;
      const o = obstacles.filter((o) => rbSolid(o) && o.x < Math.min(width, b.x) && o.x + o.w > from && b.y + 12 >= o.y && b.y - 12 <= o.y + o.h).sort((a, c) => a.x - c.x)[0];
      if (o) { rbHit(o); return false; }
      if (bossMode && b.x >= width * 0.8) { window.GameBridge?.boss?.onRiderStrike?.(0.4); return false; }
      return b.x < width;
    });
    obstacles.forEach((o) => { if (o.rbFlash > 0) o.rbFlash -= dt; });
    if (R.nade) {
      R.nade.x += 620 * dt;
      R.fx.push({ k: 'smoke', x: R.nade.x - 8, y: R.nade.y + vfxRandom(-3, 3), life: 0.5, max: 0.5 });
      if (R.nade.x >= width * 0.7) rbBoom(R.nade.x);
    }
    if ((R.ph === 'ready' || R.ph === 'firing') && Math.random() < dt * 18) R.fx.push({ k: 'ember', x: player.x + player.width * Math.random(), y: player.y + player.height * vfxRandom(0.3, 1), vx: -vfxRandom(90, 190), vy: -vfxRandom(15, 70), life: 0.55, max: 0.55 });
    R.fx.forEach((f) => { f.life -= dt; if (f.k === 'ember') { f.x += f.vx * dt; f.y += f.vy * dt; } if (f.k === 'shell') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 900 * dt; } });
    R.fx = R.fx.filter((f) => f.life > 0);
    if (!bossMode && score >= R.mark) {
      R.mark += 7000;
      const lost = spareHits < runMaxSpare;
      if (lost || (!R.over && spareHits < runMaxSpare + 1)) {
        if (!lost) R.over = true;
        spareHits++; updateShield(true); R.ring = 1.2; rbText('+1 GIÁP CHIẾN BINH!', '#ffd84a');
      }
    }
  }
  function rbDrawBody() {
    const up = ['prep', 'ready', 'firing'].includes(R.ph);
    const h = player.height, w = h * rbSprite.naturalWidth / rbSprite.naturalHeight;
    const bob = player.onGround && state === 'running' ? Math.abs(Math.sin(player.runPhase)) * 2 : 0;
    ctx.save();
    ctx.translate(player.x + player.width / 2 - (R.kick > 0 ? 2 : 0), player.y + h + bob);
    if (up) ctx.rotate(-4 * Math.PI / 180);
    const rage = state === 'running' && (R.ph === 'ready' || R.ph === 'firing');
    if (rage) {   // hào quang nhiệt: 2 elip alpha thấp
      const a = 0.16 + Math.sin(worldTime * 12) * 0.05;
      [[0, -h * 0.5, w * 0.75, h * 0.58], [0, -2, w * 0.8, 9]].forEach(([x, y, rx, ry]) => {
        ctx.fillStyle = `rgba(255,59,31,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255,150,30,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.7, ry * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.drawImage(rbSprite, -w / 2, -h, w, h);
    if (rage) {   // băng đỏ: nút buộc + 2 dải lụa sóng sin
      const hx = w * 0.14, hy = -h * 0.92;
      ctx.lineCap = 'round';
      [['#ff5a36', 5], ['#e0182c', 3]].forEach(([color, lw]) => {
        ctx.strokeStyle = color; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(hx + w * 0.12, hy); ctx.lineTo(hx - w * 0.12, hy); ctx.stroke();
        [0, 1].forEach((n) => {
          ctx.beginPath(); ctx.moveTo(hx - w * 0.1, hy);
          for (let i = 1; i <= 8; i++) ctx.lineTo(hx - w * 0.1 - i * 5, hy + i * (n ? 2 : 0.6) + Math.sin(worldTime * 14 - i * 0.8 + n * 2) * i * 0.6);
          ctx.stroke();
        });
      });
    }
    ctx.restore();
  }
  function rbDraw() {
    if (!duyRamboOn() || state !== 'running') return;
    const cx = player.x + player.width / 2, cy = player.y + player.height / 2;
    const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
    const poly = (x, y, n, r1, r2, rot) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n, r = i % 2 ? r2 : r1; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); };
    ctx.save();
    if (R.ph === 'prep' || R.ph === 'holster') {
      ctx.strokeStyle = '#ff5a16'; ctx.lineWidth = 2; dot(cx, cy, 52); gStroke('#ff5a16', 5);
      for (let i = 0; i < 4; i++) { const a = worldTime * 4 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42); ctx.lineTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64); ctx.stroke(); }
    }
    R.shots.forEach((b) => {
      const g = ctx.createLinearGradient(b.x - 48, b.y, b.x, b.y);
      g.addColorStop(0, 'rgba(255,90,22,0)'); g.addColorStop(0.3, '#ff5a16'); g.addColorStop(1, '#ffd84a');
      ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x - 48, b.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = '#ffffff'; dot(b.x, b.y, 2.5); gFill('#ffd84a', 4);
    });
    R.fx.forEach((f) => {
      const k = f.life / f.max;
      ctx.globalAlpha = k;
      if (f.k === 'muzzle') { ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#ff5a16'; ctx.lineWidth = 2; poly(f.x, f.y, 8, 14, 4, f.rot); ctx.fill(); ctx.stroke(); }
      else if (f.k === 'shell') { ctx.fillStyle = '#c98a3a'; ctx.fillRect(f.x, f.y, 5, 3); }
      else if (f.k === 'smoke') { ctx.fillStyle = '#ffffff'; dot(f.x, f.y, 8 + (1 - k) * 15); ctx.fill(); dot(f.x - 6, f.y - 4, 5 + (1 - k) * 10); ctx.fill(); }
      else if (f.k === 'ember') { ctx.fillStyle = k > 0.5 ? '#ffd84a' : '#ff5a16'; ctx.fillRect(f.x, f.y, 3, 3); }
      else if (f.k === 'wave') {
        const t = f.max - f.life - f.delay;
        if (t >= 0) { ctx.globalAlpha = 1 - t / 0.5; ctx.strokeStyle = f.color; ctx.lineWidth = 12 * (1 - t / 0.5) + 2; dot(f.x, f.y, t / 0.5 * width); gStroke(f.color, 8); }
      }
      else if (f.k === 'fire') {
        [['#ff3b1f', 90], ['#ff8a1f', 66], ['#ffd84a', 42], ['#ffffff', 20]].forEach(([color, r], i) => {
          ctx.fillStyle = color; dot(f.x + Math.sin(i * 2.1) * 8, f.y - (1 - k) * i * 14, r * (0.4 + (1 - k) * 0.8)); ctx.fill();
        });
      }
      else if (f.k === 'banner') {
        const t = f.max - f.life, msg = f.msg || 'HỎA LỰC RAMBO · QUÉT SẠCH!';
        const pop = t < 0.18 ? 0.4 + t / 0.18 * 0.8 : t < 0.3 ? 1.2 - (t - 0.18) / 0.12 * 0.2 : 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life / 0.35);
        ctx.translate(width / 2, height * 0.24);
        ctx.font = 'italic bold 30px "Dancing Script", "Brush Script MT", cursive';
        const fit = Math.min(1, width * 0.9 / ctx.measureText(msg).width) * pop;
        ctx.scale(fit, fit);
        ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#ffa51f'; ctx.lineWidth = 8; gStrokeText('#ffd84a', 8, msg, 0, 0);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 5; ctx.strokeText(msg, 0, 0);
        ctx.fillStyle = '#fff3b0'; gFillText('#ffd84a', 3, msg, 0, 0);
        ctx.restore();
      }
      else { ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = f.color; ctx.fillText(f.text, cx, player.y - 14 - (1 - k) * 24); }
    });
    ctx.globalAlpha = 1;
    rbDrawMarch();
    if (R.nade) { ctx.fillStyle = '#3f5a2a'; ctx.fillRect(R.nade.x - 12, R.nade.y - 6, 12, 12); ctx.fillStyle = '#ff3b1f'; dot(R.nade.x, R.nade.y, 7); gFill('#ff3b1f', 8); }
    if (R.ring > 0) { ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 3; poly(cx, cy, 6, 62, 62, worldTime); gStroke('#3fe0a0', 8); }
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    obstacles.forEach((o) => {
      if (!o.rbMax) return;
      if (o.rbFlash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(o.x, o.y, o.w, o.h); }
      const x = o.x + o.w / 2 - 19, y = o.y - 11;
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y, 38, 5);
      ctx.fillStyle = o.rbHp / o.rbMax > 0.5 ? '#ffd84a' : '#ff3b1f'; ctx.fillRect(x, y, 38 * o.rbHp / o.rbMax, 5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, 39, 6);
    });
    ctx.restore();
  }
  function rbHud() {
    const run = state === 'running';
    if (run) rbInit();
    const max = R.max || rbCap(), ammo = R.ammo === null ? max : R.ammo;
    skillLabel.textContent = R.ph === 'reload' ? `AK-47 · NẠP BĂNG ${Math.ceil(R.t)}s · CÒI ${Math.ceil(R.march ?? rbMarchCd())}s` : `AK-47 · ${ammo}/${max} · CÒI ${Math.ceil(R.march ?? rbMarchCd())}s`;
    skillFill.style.width = `${R.ph === 'reload' ? (1 - R.t / rbReload()) * 100 : ammo / max * 100}%`;
    skillFill.style.background = R.ph === 'reload' ? '#e53935' : R.ph === 'firing' ? '#ff7a00' : '';
    skillCache.label = ''; skillCache.pct = -1; skillCache.buttonText = ''; skillCache.buttonIcon = ''; skillCache.btnDim = null;
    phatBtn.hidden = !run; skillCache.phatBtn = run;
    const [ico, txt] = { idle: ['🔫', 'CHUẨN BỊ BẮN'], prep: ['⏳', `LÊN ĐẠN · ${Math.ceil(R.t)}s`], ready: ['🔥', 'XẢ ĐẠN'], firing: ['🛑', 'HẠ SÚNG'], holster: ['⏳', 'ĐANG HẠ SÚNG...'], reload: ['🔄', `NẠP ĐẠN · ${Math.ceil(R.t)}s`] }[R.ph];
    phatBtn.querySelector('.phat-btn-ico').textContent = ico;
    phatBtn.querySelector('.phat-btn-txt').textContent = txt;
    phatBtn.style.opacity = ['prep', 'holster', 'reload'].includes(R.ph) ? '0.55' : '';
  }
  function rbShopCard() {
    const list = shopBody.querySelector('.shop-list'), has = !!owned.duyquandoiSkin, left = RB_END - Date.now();
    if (!list || (!has && (left <= 0 || Date.now() < RB_START))) return;
    const btn = has ? '<button class="card-btn upgrade shop-buy" disabled>✓ ĐÃ SỞ HỮU</button>'
      : !owned.duyquandoi ? '<button class="card-btn upgrade shop-buy" disabled>🔒 CẦN DUY QUÂN ĐỘI</button>'
      : `<button class="card-btn upgrade shop-buy ${coinBalance < RB_PRICE ? 'is-poor' : ''}" type="button" data-buy-rambo><span class="cost">🪙 ${fmt(RB_PRICE)}</span></button>`;
    list.insertAdjacentHTML('afterbegin', `<div class="shop-item shop-char"><span class="shop-thumb-wrap"><img class="shop-thumb" src="assets/duy-rambo.png" alt="Duy Rambo"></span><div><b>Skin S+ Limited · Duy Rambo</b><p>HỎA LỰC RAMBO: 2 khẩu AK-47 và M79. CÒI HÀNH QUÂN mỗi 40s: gọi tiểu đội chi viện, nạp đầy đạn, +1 Giáp.${has ? '' : ` Còn ${Math.ceil(left / 36e5)} giờ.`}</p></div>${btn}</div>`);
  }
  function buyRambo() {
    if (!owned.duyquandoi || owned.duyquandoiSkin || Date.now() < RB_START || Date.now() >= RB_END) { renderShop(); return; }
    if (coinBalance < RB_PRICE) { shopSay('poor'); showToast(`Chưa đủ Coin: cần ${fmt(RB_PRICE)} Coin.`); return; }
    coinBalance -= RB_PRICE; owned.duyquandoiSkin = true;
    saveEconomy(); saveMeta(); updateLobby(); renderCharacterCards(); renderShop(); shopSay('buy'); playUiSound('claim');
    showToast('ĐÃ MUA SKIN DUY RAMBO! Mặc tại thẻ Duy Quân đội.');
  }

  function updateSkillHud() {
    skillBar.classList.toggle('is-goku', selectedCharacter === 'phatgoku' && !tpCopy);
    if (muratSkinOn() && state === 'running') {
      const on = tkActive(), n = tkPer(), ready = tk.marks >= n;
      for (const k in skillCache) delete skillCache[k];
      skillBar.hidden = false; phatBtn.hidden = false;
      phatBtn.querySelector('.phat-btn-ico').textContent = '⚔️';
      phatBtn.querySelector('.phat-btn-txt').textContent = on ? 'PHÁN QUYẾT · ' + Math.ceil(tk.until - elapsedRun) + 's' : ready ? 'THIÊN LUÂN' : 'ẤN KÝ ' + tk.marks + '/' + n;
      phatBtn.style.opacity = ready && !on ? '' : '0.55'; phatBtn.style.boxShadow = '';
      skillFill.style.width = (on ? (tk.until - elapsedRun) / tk.total * 100 : Math.min(100, (tk.marks * n + tk.pass) / (n * n) * 100)) + '%';
      skillLabel.textContent = on ? 'PHÁN QUYẾT · ' + Math.ceil(tk.until - elapsedRun) + 's' : 'ẤN KÝ ' + tk.marks + '/' + n;
      return;
    }
    const name = trongNobleOn() ? 'KHỞI NGHĨA PTT' : selectedCharacter === 'tien' ? charSkillName('tien') : (toduyBuddhaOn() ? 'CÂN ĐẨU VÂN' : (selectedCharacter === 'tan' && tanNikaOn('tan') ? 'THỨC TỈNH NIKA' : (selectedCharacter === 'tan' && !tanNikaOn('tan') ? (tanBaseGearNow() ? TAN_BASE_LABELS[tanBaseForm] : TAN_BASE_LABELS.broom) : (skillNames[selectedCharacter] || 'KỸ NĂNG'))));
    let label = name;
    let pct = 0;
    let active = false;
    if (tpRun && state === 'running') {   // V26.7 Triều Prime: VUA THỰC HÀNH (chủ động)
      if (tpCopy) {
        const remaining = Math.max(0, skillActiveUntil - elapsedRun);
        active = true; pct = remaining / Math.max(0.1, tpDur) * 100;
        label = `THỰC HÀNH: ${TP_NAMES[tpCopy]} · ${remaining.toFixed(1)}s`;
      } else {
        const rc = Math.max(0, tpReadyAt - elapsedRun);
        pct = (1 - rc / Math.max(1, skillInterval('trieu'))) * 100;
        label = rc <= 0 ? 'VUA THỰC HÀNH · SẴN SÀNG' : `VUA THỰC HÀNH · HỒI ${Math.ceil(rc)}s`;
      }
    } else if (trongNobleOn() && state === 'running') {   // V28 Trọng Noble: Bệ Cờ PTT → Khởi Nghĩa
      if (tnActiveNow()) {
        const remaining = Math.max(0, skillActiveUntil - elapsedRun);
        active = true; pct = remaining / Math.max(0.1, skillDuration('trong')) * 100;
        label = `KHỞI NGHĨA PTT · ${remaining.toFixed(1)}s`;
      } else if (tnFormNow()) {   // V28.1: đang Hóa Vai
        const remaining = Math.max(0, tnFormUntil - elapsedRun);
        active = true; pct = remaining / Math.max(0.1, tnFormLen) * 100;
        label = `HÓA VAI: ${tnForm === 'rider' ? 'TRỌNG RIDING' : 'TRỌNG “SÉT”'} · ${remaining.toFixed(1)}s`;
      } else if (tnGuardNow()) {   // V28.1: cửa sổ Hộ Vệ 8s
        const remaining = Math.max(0, tnGuardUntil - elapsedRun);
        active = true; pct = remaining / TN_GUARD * 100;
        label = `HỘ VỆ PTT · ${remaining.toFixed(1)}s`;
      } else if (tnPedestals.length || tnPending) {
        pct = 100; label = 'BỆ CỜ PTT · CHẠM VÀO!';
      } else if (bossMode) {
        pct = (1 - Math.max(0, tnBossTimer) / TN_BOSS_DROP) * 100;
        label = `BỆ CỜ PTT · RƠI SAU ${Math.ceil(Math.max(0, tnBossTimer))}s`;
      } else {
        const m = tnMilestone();
        const walked = Math.max(0, score - tnStartScore);
        const left = Math.max(0, m - walked);
        pct = (walked / m) * 100;
        label = `BỆ CỜ PTT · CÒN ${fmt(Math.ceil(left))}m`;
      }
    } else if (selectedCharacter === 'messi') {   // [MESSI] HUD tài xế xe buýt
      if (state === 'running' && messiDriving) {
        const remaining = Math.max(0, messiDriveUntil - elapsedRun);
        active = true; pct = remaining / Math.max(0.1, messiDriveLen) * 100;
        label = `ĐANG LÁI XE BUÝT · ${remaining.toFixed(1)}s`;
      } else if (state === 'running' && messiSafeNow()) {
        const remaining = Math.max(0, messiSafeUntil - elapsedRun);
        active = true; pct = remaining / Math.max(0.1, messiSafeLen) * 100;
        label = `XUỐNG XE AN TOÀN · ${remaining.toFixed(1)}s`;
      } else {
        pct = 0;
        label = 'TÀI XẾ XE BUÝT · SẴN SÀNG';
      }
    } else if (selectedCharacter === 'trongjet') {
      if (state === 'running' && tjOn) {
        const left = Math.max(0, skillActiveUntil - elapsedRun);
        active = true; pct = clamp(tjPsi, 0, 100);
        label = `NẸT PÔ · ${left.toFixed(1)}s · ÁP SUẤT ${Math.round(tjPsi)}%${tjPsi >= 70 ? ' 🔥' : ''}`;
      } else {
        const wait = state === 'running' ? Math.max(0, tjReadyAt - elapsedRun) : 0;
        pct = wait > 0 ? clamp((1 - wait / skillInterval('trongjet')) * 100, 0, 100) : 100;
        label = wait > 0 ? `XE ĐẠP PÔ ĐỘ · ${Math.ceil(wait)}s` : 'XE ĐẠP PÔ ĐỘ · SẴN SÀNG';
      }
    } else if (selectedCharacter === 'buibang') {   // [BÙI BẰNG] HUD pin VF 3
      const maxPin = bbMaxPin();
      const pinTxt = `PIN: ${Math.ceil(clamp(bbPin, 0, maxPin))}/${maxPin}`;
      pct = state === 'running' ? (bbOverloaded() ? (1 - (bbOverloadUntil - elapsedRun) / Math.max(0.1, bbOverloadLen)) * 100 : bbPin / maxPin * 100) : 100;
      if (state !== 'running') label = `${pinTxt} · SẴN SÀNG`;
      else if (bbDriving && bbPin <= 15) { active = true; label = `${pinTxt} · ⚠️ PIN YẾU · XUỐNG XE`; }
      else if (bbDriving) { active = true; label = `${pinTxt} · ĐANG LÁI`; }
      else if (bbOverloaded()) label = `${pinTxt} · QUÁ TẢI · ${Math.ceil(Math.max(0, bbOverloadUntil - elapsedRun))}s`;
      else label = `${pinTxt} · SẴN SÀNG`;
    } else if (selectedCharacter === 'onghai' && state === 'running' && onghaiDuyForm) {
      label = 'LÀO THỦ TU TIÊN · TẠM KHÓA';
      pct = clamp((1 - Math.max(0, nextSkillAt - elapsedRun) / Math.max(1, skillInterval())) * 100, 0, 100);
    } else if (selectedCharacter === 'quang') {
      if (quangActiveNow()) {
        const remaining = Math.max(0, skillActiveUntil - elapsedRun);
        active = true; pct = remaining / skillDuration() * 100;
        label = `GOD RIDER · ${remaining.toFixed(1)}s`;
      } else if (state === 'running') {
        const rc = Math.max(0, nextSkillAt - elapsedRun);
        pct = (1 - rc / Math.max(1, skillInterval())) * 100;
        label = rc <= 0 ? 'GOD RIDER · SẴN SÀNG' : `GOD RIDER · HỒI ${Math.ceil(rc)}s`;
      } else label = `GOD RIDER · ${skillInterval()}s`;
    } else if (selectedCharacter === 'nguyen') {   // [NGUYỆN] Thước Đo Chân Lý
      const mx = nguyenMax();
      if (state === 'running' && nguyenActiveNow()) {
        const remaining = Math.max(0, skillActiveUntil - elapsedRun);
        active = true; pct = remaining / Math.max(0.1, nguyenModeLen) * 100;
        label = `${NGUYEN_MODE_NAME[nguyenMode]} · ${remaining.toFixed(1)}s`;
      } else if (state === 'running') {
        pct = nguyenMeter / mx * 100;
        label = (elapsedRun < nguyenLockUntil && nguyenLockKind === 'cd') ? 'ĐANG GIẢI PHƯƠNG TRÌNH...'
          : `THƯỚC ĐO: ${nguyenMeter.toFixed(1)} / ${mx}`;
      } else label = `THƯỚC ĐO: 0.0 / ${mx}`;
    } else if (selectedCharacter === 'phat') {
      // Phát: thanh Nộ (nạp theo hành động, không chạy theo thời gian); khi bật chiêu thì đếm ngược thời gian duy trì.
      const need = phatNeed();
      if (state === 'running' && phatActiveNow()) {
        const remaining = Math.max(0, skillActiveUntil - elapsedRun);
        active = true;
        pct = remaining / skillDuration() * 100;
        label = `${PHAT_EFFECT_NAME[phatEffect] || name} · ${remaining.toFixed(1)}s`;
      } else if (state === 'running') {
        pct = phatRage / need * 100;
        label = phatRage >= need ? `${name} · ĐỦ NỘ!` : `${name} · ${Math.floor(phatRage)}/${need}`;
      } else label = `${name} · ${need} NỘ`;
    } else if (selectedCharacter === 'tien' && !tienSkinOn()) {
      // Nhảy kép: không hồi chiêu — đầy 100% khi còn lượt nhảy trên không, 0% sau khi đã dùng đến lúc tiếp đất.
      const ready = state !== 'running' || player.airJumpsLeft > 0;
      label = `${name} · ${ready ? (state === 'running' ? `CÒN ${player.airJumpsLeft} LƯỢT` : 'SẴN SÀNG') : 'ĐÃ DÙNG'}`;
      pct = state !== 'running' ? 100 : Math.max(0, Math.min(100, player.airJumpsLeft / Math.max(1, airJumpsMax()) * 100));
    } else if (isRider() && state === 'running') {
      // Trọng Riding: Sét Gầm khi cưỡi ngựa, Gọi Chiến Mã khi đi bộ (thanh giữ nguyên % khi mất ngựa)
      if (riderSkillActiveNow()) {
        const remaining = Math.max(0, skillActiveUntil - elapsedRun);
        active = true;
        pct = remaining / skillDuration() * 100;
        label = `SÉT GẦM · ${remaining.toFixed(1)}s`;
      } else {
        pct = riderProgress * 100;
        const total = riderMounted ? Math.max(1, skillInterval()) : riderCallTime();
        const left = Math.max(0, (1 - riderProgress) * total);
        label = riderMounted ? `SÉT GẦM · HỒI ${Math.ceil(left)}s` : `GỌI CHIẾN MÃ · HỒI ${Math.ceil(left)}s`;
      }
    } else if (selectedCharacter === 'viet' && state === 'running' && vietSlowOwn() && !(skillTriggered && elapsedRun < skillActiveUntil)) {   // [VIỆT] V28.3: chỉ khi là Làm Chậm của Việt (không phải của Pet)
      const remaining = Math.max(0, vietSlowUntil - elapsedRun);
      active = true; pct = remaining / Math.max(0.1, vietSlowLen) * 100;
      label = `LÀM CHẬM THỜI GIAN · ${remaining.toFixed(1)}s`;
    } else if (stFlyNow() && !(skillTriggered && elapsedRun < skillActiveUntil)) {   // [SUPER TIẾN] đang BAY LƯỢN TỰ DO
      const remaining = Math.max(0, stFlyUntil - elapsedRun);
      active = true; pct = remaining / Math.max(0.1, stFlyLen) * 100;
      label = `BAY LƯỢN TỰ DO · ${remaining.toFixed(1)}s`;
    } else if (state === 'running') {
      const remaining = Math.max(0, skillActiveUntil - elapsedRun);
      if (skillTriggered && remaining > 0) {
        active = true;
        pct = remaining / skillDuration() * 100;
        label = `${name} · ${remaining.toFixed(1)}s`;
      } else {
        const total = Math.max(1, skillInterval());
        const rc = Math.max(0, nextSkillAt - elapsedRun);
        pct = (1 - rc / total) * 100;
        label = `${name} · HỒI ${Math.ceil(rc)}s`;
      }
    }
    if (plSel() && state === 'running') ({ pct, label, on: active } = plHud());
    pct = Math.round(clamp(pct, 0, 100));
    if (label !== skillCache.label) { skillCache.label = label; skillLabel.textContent = label; }
    if (pct !== skillCache.pct) { skillCache.pct = pct; skillFill.style.width = `${pct}%`; skillBar.setAttribute('aria-valuenow', String(pct)); }
    if (active !== skillCache.active) { skillCache.active = active; skillBar.classList.toggle('is-active', active); }
    const dtSel = selectedCharacter === 'duongtao';
    const dtCd = dtSel && state === 'running' ? Math.max(0, dtPunchReadyAt - elapsedRun) : 0;
    const dtLocked = dtSel && duongtaoSkill2Now();
    const tdSel = toduyBuddhaOn();
    const tdCd = tdSel && state === 'running' ? Math.max(0, tdSlashReadyAt - elapsedRun) : 0;
    const bbSel = selectedCharacter === 'buibang';
    const ohSel = selectedCharacter === 'onghai';
    const ohFly = ohSel && state === 'running' && (onghaiActiveNow() || onghaiLanding);
    const ohCd = ohSel && state === 'running' && !onghaiDuyForm ? Math.max(0, onghaiDuyCdLeft) : 0;
    const bbOver = bbSel && state === 'running' && bbOverloaded();
    const tpSel = tpRun && state === 'running';   // V26.7
    const tpCd = tpSel && !tpCopy ? Math.max(0, tpReadyAt - elapsedRun) : 0;
    const tnSel = state === 'running' && tnGuardNow();   // V28.1: nút HÓA VAI chỉ hiện trong cửa sổ Hộ Vệ 8s
    const nguSel = selectedCharacter === 'nguyen' && state === 'running' && !tpRun;   // [NGUYỆN]
    const nguBtn = nguSel ? nguyenBtnInfo() : null;
    const stSel = stSelected() && !tpRun && state === 'running';   // [SUPER TIẾN] nút BAY LƯỢN
    const stBtn = stSel ? stBtnInfo() : null;
    const plB = plSel() && state === 'running' ? plBtn() : null;
    const showPhatBtn = !!plB || (selectedCharacter === 'trongjet' && !tpRun && state === 'running' && (tjOn || elapsedRun >= tjReadyAt)) || stSel || nguSel || tpSel || tnSel || (bbSel && state === 'running') || phatReady() || (selectedCharacter === 'quang' && state === 'running' && !quangActiveNow() && elapsedRun >= nextSkillAt) || (dtSel && state === 'running') || (tdSel && state === 'running') || (ohSel && state === 'running');
    if (showPhatBtn !== skillCache.phatBtn) { skillCache.phatBtn = showPhatBtn; phatBtn.hidden = !showPhatBtn; }
    if (selectedCharacter === 'messi' && !tpRun) { skillCache.phatBtn = false; phatBtn.hidden = true; }   // [MESSI] không có kỹ năng chủ động
    const buttonText = plB ? plB.text : (selectedCharacter === 'trongjet' && !tpRun) ? (tjOn ? `NẸT PÔ (${Math.round(tjPsi)}%)` : 'LÊN XE') : stSel ? stBtn.text : nguSel ? nguBtn.text : tnSel ? 'HÓA VAI' : tpSel ? (tpCopy ? 'ĐANG THỰC HÀNH' : tpCd > 0 ? `THỰC HÀNH · ${Math.ceil(tpCd)}s` : 'THỰC HÀNH') : ohSel ? (onghaiDuyForm ? 'VỀ ÔNG HAI' : ohFly ? 'ĐANG BAY' : ohCd > 0 ? `GỌI DUY · ${Math.ceil(ohCd)}s` : 'GỌI DUY') : bbSel ? (bbDriving ? (bbPin <= 15 ? 'PIN YẾU · XUỐNG XE' : 'XUỐNG XE') : (bbOver ? `SẠC ${Math.ceil(Math.max(0, bbOverloadUntil - elapsedRun))}s` : 'LÁI XE')) : tdSel ? (tdCd > 0 ? `TRẢM KHÔNG · ${Math.ceil(tdCd)}s` : 'TRẢM KHÔNG') : dtSel ? (dtLocked ? 'ĐANG BỐC ĐẦU' : (dtCd > 0 ? `ĐẤM · ${Math.ceil(dtCd)}s` : 'ĐẤM 😏')) : (selectedCharacter === 'quang' ? 'GOD RIDER' : 'KÍCH HOẠT NỘ');
    const buttonIcon = plB ? plB.icon : (selectedCharacter === 'trongjet' && !tpRun) ? (tjOn ? '🔥' : '🚲') : stSel ? stBtn.icon : nguSel ? nguBtn.icon : tnSel ? '⚔️' : tpSel ? '🎲' : ohSel ? (onghaiDuyForm ? '🚬' : ohFly ? '🚬' : '👦') : bbSel ? (bbDriving ? (bbPin <= 15 ? '⚠️' : '🛑') : (bbOver ? '🔌' : '🚗')) : tdSel ? '⚔️' : dtSel ? '👊' : (selectedCharacter === 'quang' ? '🏍️' : '⚡');
    const btnDim = plB ? plB.dim : (selectedCharacter === 'trongjet' && !tpRun) ? (false) : stSel ? stBtn.dim : nguSel ? nguBtn.dim : tnSel ? false : tpSel ? (!!tpCopy || tpCd > 0) : ohSel ? (ohFly || (!onghaiDuyForm && ohCd > 0)) : bbSel ? (!bbDriving && (bbOver || bbPin <= 0)) : tdSel ? tdCd > 0 : (dtSel && (dtLocked || dtCd > 0));
    if (btnDim !== skillCache.btnDim) { skillCache.btnDim = btnDim; phatBtn.style.opacity = btnDim ? '0.55' : ''; }
    const nguGlow = nguSel && nguBtn.glow;   // [NGUYỆN] Mốc 2: viền vàng/xanh phát sáng (CSS, không dùng shadow canvas)
    if (nguGlow !== !!skillCache.nguGlow) { skillCache.nguGlow = nguGlow; phatBtn.style.boxShadow = nguGlow ? '0 0 0 3px #ffd84a, 0 0 14px 4px rgba(125,255,212,.75)' : ''; }
    if (skillCache.buttonText !== buttonText) { skillCache.buttonText = buttonText; phatBtn.querySelector('.phat-btn-txt').textContent = buttonText; }
    if (skillCache.buttonIcon !== buttonIcon) { skillCache.buttonIcon = buttonIcon; phatBtn.querySelector('.phat-btn-ico').textContent = buttonIcon; }
    if (duyRamboOn()) rbHud(); else if (skillFill.style.background) skillFill.style.background = '';
    // [GĐ1-sửa] tách 'night' khỏi 'city'; [GĐ2] thêm 'village'
    const mapKey = ericaMode ? 'erica' : darkForestMode ? 'darkforest' : schoolMode ? 'school' : cityMode ? (cityNight ? 'night' : 'city') : (villageMode ? 'village' : (beachMode ? 'beach' : 'desert'));   // [SCHOOL]
    if (mapKey !== skillCache.city) {
      skillCache.city = mapKey;
      skillBar.classList.toggle('is-city', mapKey === 'city');
      skillBar.classList.toggle('is-night', mapKey === 'night');
      skillBar.classList.toggle('is-beach', mapKey === 'beach');
      skillBar.classList.toggle('is-village', mapKey === 'village');
      skillBar.classList.toggle('is-school', mapKey === 'school');   // [SCHOOL]
      skillBar.classList.toggle('is-darkforest', mapKey === 'darkforest');   // [DARKFOREST]
      skillBar.classList.toggle('is-erica', mapKey === 'erica');   // [ERICA]
    }
  }

  function drawKnockedObstacles() {
    knockedObstacles.forEach(o => {
      ctx.save(); ctx.globalAlpha = clamp(o.life / 0.45, 0, 1);
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2); ctx.rotate(o.angle);
      ctx.translate(-o.w / 2, -o.h / 2);
      drawObstacle({ ...o, x: 0, y: 0, knocked: true });
      ctx.restore();
    });
  }
  function render() {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    if (screenShake > 0) ctx.translate(vfxRandom(-3, 3) * screenShake * 5, vfxRandom(-2, 2) * screenShake * 5);
    drawBackground();
    drawVietFx('sky');   // [VIỆT] sương xanh lam khi Làm Chậm Thời Gian
    drawRyomenDomain();   // [RYOMEN] nền Lãnh Địa
    if (tanNikaActiveNow()) drawTanNikaSky();   // V25: màn đêm + ánh trăng Nika
    platforms.forEach(p => { /* platforms are drawn as part of the city layer below */ });
    drawPlatforms();
    if (villageMode) drawVillageDecor();   // [GĐ2] cây dừa trang trí (sau nền, trước vật cản)
    if (beachMode || villageMode || darkForestMode) drawWaterPits();
    rainbowItems.forEach(drawRainbowSoNui);   // [L4]
    obstacles.forEach(o => drawObstacle(o));   // [DARKFOREST] mọi vật cản (kể cả lưỡi chém) vẽ DƯỚI sương
    if (darkForestMode) {
      drawDarkForestFog();   // sương che mờ rễ gai / gốc cây / cành cổ thụ / lưỡi chém
      obstacles.forEach(o => { if (o.type === 'slashWave') drawSlashWarnMark(o); else if (o.type === 'ambushThorn' || o.type === 'fallingLog') drawDfTrapWarnMark(o); });   // chỉ dấu "!" cảnh báo đè lên sương
    }
    drawKnockedObstacles();
    drawTrongNobleItems();   // V28: Bệ Cắm Cờ PTT
    if (darkForestMode) drawDarkForestFx();   // [DARKFOREST] vẽ trên cùng lớp sương
    if (schoolRings.length) drawSchoolRings();   // [SCHOOL] vòng sóng bạt nhún
    drawTanWaves();
    drawTanSquashed();
    if (bossMode) window.GameBridge.boss.drawBack();
    drawSliceHalves();
    drawToDuyRift();   // V26: Vết Rách Không Gian
    drawVietFx('back');   // [VIỆT] mặt đồng hồ La Mã sau lưng Việt
    drawTrieuDiceFx('back');   // [MANGEKYO] vòng Mangekyo lớn sau đầu Triều Prime (pha 1)
    const blink = (bossMode && state === 'running' && window.GameBridge.boss.invuln() > 0 && Math.floor(window.GameBridge.boss.invuln() * 12) % 2 === 0)
      || ((quangGraceNow() || dtGraceNow()) && Math.floor(elapsedRun * 14) % 2 === 0);
    if (blink) ctx.globalAlpha = 0.35;
    drawTanBaseGearVfx('back');   // [TÂN GEAR] hào quang, dư ảnh, sóng xung chấn
    const rainbowOn = rainbowActive();   // [L4] nhân vật đổi màu cầu vồng
    drawPlayer();
    drawTanBaseGearVfx('front');   // [TÂN GEAR] chổi khổng lồ, hơi nước, cú đấm Snakeman
    if (rainbowOn) drawRainbowAura();
    rbDraw();
    if (blink) ctx.globalAlpha = 1;
    window.PetSystem?.draw?.(ctx);   // [PET]
    drawSlashes();
    drawRyomenFx();   // [RYOMEN] Ngón Tay, lưới Bát, mảnh vụn, Trảm Thế Giới
    drawTrongNobleFx();   // V28: sóng xung chấn Khởi Nghĩa
    drawJetFx();
    drawTrieuDiceFx();   // V26.7: tung xúc xắc + banner THỰC HÀNH
    drawVietFx('front');   // [VIỆT] mặt đồng hồ REWIND giữa màn hình
    drawToDuyFront();   // V26: Kim Long + Ấn Ký Phật Quang + bụi sao
    drawBrooms();
    drawTanNikaFront();
    drawSmokeRings();
    drawPhatFx();
    drawNguyenFx();   // [NGUYỆN] VFX Bảng Đen Phấn Trắng
    drawLightning();
    drawRiderVfx();
    if (bossMode) window.GameBridge.boss.drawFront();
    if (villageMode) drawWindStreaks();   // [GĐ3-B2]
    drawParticles();
    window.Multiplayer?.onRender(ctx);
    ctx.restore();
    if (tanFlash > 0) {   // V25: chớp trắng toàn màn hình (biến hình / vụ nổ xung chấn)
      ctx.save();
      ctx.globalAlpha = clamp(tanFlash, 0, 1) * 0.85;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    updateSkillHud();
  }

  // ---------- [V24.3] Tạm dừng (chỉ chơi đơn / Boss) ----------
  let paused = false;
  const pauseStyle = document.createElement('style');
  pauseStyle.textContent = `
    #pauseBtn{position:absolute;top:calc(env(safe-area-inset-top,0px) + 62px);right:10px;z-index:40;width:38px;height:38px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(15,20,35,.55);color:#fff;font-size:17px;line-height:1;cursor:pointer;display:none;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}
    #pauseBtn.show{display:flex}
    #pauseOverlay{position:absolute;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(5,8,18,.62)}
    #pauseOverlay.show{display:flex}
    #pauseOverlay .pause-card{min-width:230px;padding:20px 22px;border-radius:18px;background:linear-gradient(180deg,#1d2744,#10162b);border:2px solid rgba(255,255,255,.25);box-shadow:0 12px 40px rgba(0,0,0,.5);text-align:center;color:#fff;font-family:inherit}
    #pauseOverlay h3{margin:0 0 14px;font-size:20px;letter-spacing:.06em}
    #pauseOverlay button{display:block;width:100%;margin:8px 0 0;padding:12px 14px;border:0;border-radius:12px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;color:#fff;background:#2e7bff}
    #pauseOverlay button.home{background:#4a5373}`;
  document.head.appendChild(pauseStyle);
  const pauseBtn = document.createElement('button');
  pauseBtn.id = 'pauseBtn'; pauseBtn.type = 'button'; pauseBtn.title = 'Tạm dừng (P)'; pauseBtn.textContent = '⏸';
  const pauseOverlay = document.createElement('div');
  pauseOverlay.id = 'pauseOverlay';
  pauseOverlay.innerHTML = '<div class="pause-card"><h3>⏸ TẠM DỪNG</h3><button type="button" id="pauseResume">▶ TIẾP TỤC</button><button type="button" id="pauseHome" class="home">🏠 VỀ SẢNH</button></div>';
  gameScreen.appendChild(pauseBtn);
  gameScreen.appendChild(pauseOverlay);
  // Solo 1v1 thay window.gameRand bằng bộ sinh theo seed; Racing bật racingMode → khóa Pause để không lệch đồng bộ mạng
  const canPause = () => state === 'running' && !racingMode && window.gameRand === Math.random;
  function setPaused(on) {
    if (on && (paused || !canPause())) return;
    if (!on && !paused) return;
    paused = on;
    if (paused) saveEconomy();   // [PERF] lưu Coin khi tạm dừng
    pauseOverlay.classList.toggle('show', paused);
    pauseUiSig = '';
    if (!paused) lastTime = 0;   // tránh dt nhảy vọt khi tiếp tục
  }
  function syncPauseUi() {
    if (paused && !canPause()) setPaused(false);
    pauseBtn.classList.toggle('show', canPause() && gameScreen.classList.contains('is-active'));
    if (!canPause() && pauseOverlay.classList.contains('show')) pauseOverlay.classList.remove('show');
  }
  pauseBtn.addEventListener('click', (e) => { e.stopPropagation(); setPaused(true); pauseBtn.blur(); });
  pauseBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  pauseOverlay.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.getElementById('pauseResume').addEventListener('click', () => setPaused(false));
  document.getElementById('pauseHome').addEventListener('click', () => { setPaused(false); toLobby(false); });

  function frame(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.035);
    lastTime = timestamp;
    try {
      if (gameScreen.classList.contains('is-active')) {
        if (!paused) update(dt);
        render();
        const pSig = `${state}|${paused ? 1 : 0}|${canPause() ? 1 : 0}`;
        if (pSig !== pauseUiSig) { pauseUiSig = pSig; syncPauseUi(); }   // [PERF] không gọi 60 lần/giây
      }
    } catch (error) {
      // Keep the animation loop alive if a non-essential HUD element fails.
      console.error('Lỗi cập nhật khung hình game:', error);
    } finally {
      requestAnimationFrame(frame);
    }
  }

  stage.addEventListener('pointerdown', (event) => {
    if (state !== 'running' || paused) return;
    event.preventDefault();
    jump();
  }, { passive: false });

  // [SUPER TIẾN] theo dõi "giữ chạm màn hình / giữ Space · ↑ · W" để bay lên khi BAY LƯỢN TỰ DO
  stage.addEventListener('pointerdown', (e) => { stHoldPtrs.add(e.pointerId); });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, (e) => { stHoldPtrs.delete(e.pointerId); }));
  document.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') stHoldKey = true; });
  document.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') stHoldKey = false; });
  window.addEventListener('blur', () => { stHoldKey = false; stHoldPtrs.clear(); });
  document.addEventListener('keydown', (event) => {
    if (paused) {   // [V24.3] đang tạm dừng: chỉ nhận P / Esc để tiếp tục
      if (event.code === 'KeyP' || event.code === 'Escape') { event.preventDefault(); setPaused(false); }
      return;
    }
    if (event.code === 'Escape') {
      if (activeModal) { event.preventDefault(); closeModal(); }
      else if (canPause()) { event.preventDefault(); setPaused(true); }
      return;
    }
    if (activeModal) return;
    if (event.code === 'KeyP' && canPause()) { event.preventDefault(); setPaused(true); return; }
    if (state === 'running') {
      if (['Space', 'ArrowUp', 'KeyW'].includes(event.code)) { event.preventDefault(); jump(event.repeat); }
      else if (['KeyE', 'KeyS'].includes(event.code) && plSel()) { event.preventDefault(); if (!event.repeat) plCast(); }
      else if (['KeyE', 'KeyS'].includes(event.code) && muratSkinOn()) { if (!event.repeat) tkCast(); }
      else if (['KeyE', 'KeyS'].includes(event.code) && duyRamboOn()) { if (!event.repeat) rbPress(); }
      else if (['KeyE', 'KeyS'].includes(event.code) && selectedCharacter === 'trongjet' && !tpRun) { if (!event.repeat) tjPress(); }
      else if (['KeyE', 'KeyS'].includes(event.code) && (tpRun || selectedCharacter === 'phat' || selectedCharacter === 'nguyen' || selectedCharacter === 'quang' || selectedCharacter === 'duongtao' || selectedCharacter === 'buibang' || selectedCharacter === 'onghai' || selectedCharacter === 'supertien' || toduyBuddhaOn() || trongNobleOn())) { event.preventDefault(); if (!event.repeat) { if (tpRun) tpPress(); else if (selectedCharacter === 'trongjet') tjPress(); else if (selectedCharacter === 'onghai') activateOnghaiDuy(); else if (selectedCharacter === 'buibang') bbToggle(); else if (selectedCharacter === 'quang') activateQuangSkill(); else if (selectedCharacter === 'duongtao') activateDuongTaoPunch(); else if (toduyBuddhaOn()) tdCastSlash(); else if (trongNobleOn()) tnHoaVai(); else if (selectedCharacter === 'nguyen') nguyenActivate(); else if (selectedCharacter === 'supertien') stActivateFly(); else phatActivate(false); } }
      return;
    }
    if (event.target && event.target.tagName === 'BUTTON') return; // nút đang focus tự xử lý Space/Enter
    if (['Space', 'Enter', 'ArrowUp', 'KeyW', 'KeyR'].includes(event.code)) {
      event.preventDefault();
      if (lobbyScreen.classList.contains('is-active')) startGame();
      else if (state === 'over' && performance.now() - overAt > 700) retryRun();
    }
  });

  soundButton.addEventListener('click', () => {
    const nextMode = audioMode === 'all' ? 'music-off' : (audioMode === 'music-off' ? 'mute' : 'all');
    setAudioMode(nextMode);
    if (sfxOn) playTone(620, 0.08, 'sine', 0.025);
  });

  // Thanh địa chỉ trình duyệt di động trượt lên/xuống: cập nhật chiều cao thật và vẽ lại canvas ngay.
  function syncViewport() {
    const vv = window.visualViewport;
    const h = vv ? vv.height : window.innerHeight;
    if (h > 0) document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
    fitCanvas();
  }
  window.addEventListener('resize', syncViewport);
  window.addEventListener('orientationchange', () => setTimeout(syncViewport, 250));
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewport);
    window.visualViewport.addEventListener('scroll', syncViewport);
  }
  syncViewport();
  if ('ResizeObserver' in window) new ResizeObserver(fitCanvas).observe(stage);

  // Khởi tạo
  muRatShown = isMuRatUnlocked();
  try {
    const savedChar = localStorage.getItem('duyMapChayDiChar');
    if (savedChar && characters[savedChar] && isCharUnlocked(savedChar) && savedChar !== 'duy') loadCharacter(savedChar);
    renderProfileChip(); // [PROFILE]
  } catch (_) { /* storage may be disabled */ }
  ensureQuests();
  ensureChallenge();
  updateNewsDot();
  updateLobby();
  renderCharacterCards();
  updateHud();
  updateSoundButton();
  setInterval(() => {
    if (ensureQuests()) { updateQuestDot(); if (activeModal === questModal && questTab === 'daily') renderQuests(); }
    if (ensureChallenge()) { updateChallengeButton(); if (activeModal === questModal && questTab === 'challenge') renderChallenge(); }
  }, 30000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveEconomy();   // [PERF] thoát ngang app/tab vẫn không mất Coin
      if (musicAudio && !musicAudio.paused) {
        musicAudio.pause();
        musicPausedByVisibility = true;
      }
      if (audioContext && audioContext.state === 'running') audioContext.suspend().catch(() => {});
      return;
    }
    if (ensureQuests()) { updateQuestDot(); if (activeModal === questModal && questTab === 'daily') renderQuests(); }
    if (ensureChallenge()) { updateChallengeButton(); if (activeModal === questModal && questTab === 'challenge') renderChallenge(); }
    // Không tự phát khi quay lại tab: chờ cú chạm/phím tiếp theo của người chơi.
  });
  requestAnimationFrame(frame);

  // ---------- Cầu nối cho các module độc lập (league.js, multiplayer.js) ----------
  function addReward(crystalAmount = 0, coinAmount = 0) {
    crystals += Math.max(0, Math.floor(crystalAmount));
    coinBalance += Math.max(0, Math.floor(coinAmount));
    saveEconomy();
    saveMeta();
    updateLobby();
  }
  // V22: Key Mini-game từ sự kiện — đã đủ 3/3 Key thì mỗi Key dư quy đổi thành 💎 15.
  function addKey(amount = 1) {
    let added = 0;
    let converted = 0;
    for (let i = 0; i < Math.max(0, Math.floor(amount)); i++) {
      if (miniKeys < 3) { miniKeys++; added++; }
      else { crystals += 15; converted++; }
    }
    saveMeta();
    updateLobby();
    return { added, converted, crystalGained: converted * 15 };
  }
  // ---------- [PET] Cầu nối biến nội bộ cho pet.js (pet.js tự đọc window.PetHost) ----------
  window.PetHost = {
    maxShield: () => runMaxSpare,
    bumpStartShield: (n) => { spareHits += n; runMaxSpare += n; updateShield(false); },             // Nón Bảo Hiểm: +1 Giáp đầu trận (nâng cả trần)
    healShield: (n) => { if (spareHits >= runMaxSpare) return false; spareHits = Math.min(runMaxSpare, spareHits + n); updateShield(false); return true; },
    bbInfo: () => ({ overloaded: bbOverloaded(), driving: bbDriving }),
    bbAdd: (n) => { if (selectedCharacter !== 'buibang' || bbOverloaded()) return false; bbPin = Math.min(bbMaxPin(), bbPin + n); return true; },
    bbClearOverload: () => { if (bbOverloaded()) bbOverloadUntil = elapsedRun; },                  // bbStep() tự báo "Hết phạt" và nạp đầy pin
    phatFill: () => {
      if (!phatSelected() || state !== 'running' || phatActiveNow() || phatRage >= phatNeed()) return;
      phatRage = phatNeed();
      phatPopup('ĐẦY NỘ!', '#8ff5ff');
      showToast('ĐỦ NỘ! Bấm nút ⚡ (hoặc phím E / S) để kích hoạt Tích Nộ Quyền.');
      playTone(880, 0.16, 'triangle', 0.04);
    },
    cutCooldown: (sec) => { if (isFinite(nextSkillAt) && nextSkillAt > elapsedRun) nextSkillAt = Math.max(elapsedRun + 0.5, nextSkillAt - sec); },
    knock: (o) => {
      if (!o || o.petStruck) return;
      o.petStruck = true; o.ignored = true;
      knockedObstacles.push({ ...o, vx: vfxRandom(260, 520), vy: vfxRandom(-760, -470), spin: vfxRandom(-13, 13), angle: 0, life: 1.45, knocked: true });
      unlinkCoconutDecor(o);
      obstacles = obstacles.filter((x) => x !== o);
      if (groundPlatform === o) groundPlatform = null;
    },
    pits: () => waterPits,
    fillPit: (p) => { p.filled = true; },
    groundPlatform: () => groundPlatform,
    afterRevive: () => { groundPlatform = null; tanFlash = Math.max(tanFlash, 0.6); },
    addCoins: (n) => { coinBalance += n; runCoins += n; saveEconomy(); }
  };
  window.PetSystem?.bind?.(window.PetHost);   // [PET] pet.js nạp trước game.js → gắn host ngay
  // [GFX] Nối nút chọn đồ họa trong popup (cần thêm nút data-gfx vào index.html)
  function gfxSyncButtons() {
    document.querySelectorAll('[data-gfx]').forEach((b) => b.classList.toggle('active', b.dataset.gfx === gfxQuality));
  }
  document.querySelectorAll('[data-gfx]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    setGfxQuality(b.dataset.gfx);
    gfxSyncButtons();
  }));
  gfxSyncButtons();
  // [TOWER] Vẽ 1 khung nền map TĨNH lên canvas khác, xong khôi phục nguyên trạng. Không dùng window.gameRand().
  function drawTowerMapBg(targetCtx, w, h, mapKey) {
    if (!targetCtx || !(w > 0 && h > 0)) return;
    const draw = {
      desert: drawDesertV2Background, city: drawCityBackground, beach: drawBeachBackground, sunset: drawBeachBackground,
      night: drawNightCityBackground, village: drawVillageBackground, school: drawSchoolBackground,
      darkforest: drawDarkForestBackground, erica: drawEricaBackground
    }[mapKey];
    if (!draw) return;
    const saved = { ctx, width, height, groundY, state, worldTime, worldDistance, clouds, beachSunset, dfEvent, ericaBgMarch, ericaPetals, ericaEgg, desertEgg };
    const pw = player.width, ph = player.height, grads = new Map(bgGradCache);
    const k = Math.max(1, h / 420); // màn hình cao thì phóng đều, cảnh không bị bé
    targetCtx.save();
    try {
      targetCtx.scale(k, k);
      ctx = targetCtx; width = w / k; height = h / k;
      groundY = height - Math.max(32, height * 0.14);
      state = 'ready'; worldTime = 6; worldDistance = 0;
      beachSunset = mapKey === 'sunset';
      dfEvent = null; ericaBgMarch = null; ericaPetals = []; ericaEgg = ''; desertEgg = '';
      clouds = [0.12, 0.45, 0.68, 0.93].map((x, i) => ({ x: x * width, y: height * (0.12 + (i % 2) * 0.1), scale: 0.8 + (i % 3) * 0.2, speed: 0 }));
      player.height = Math.min(100, Math.max(68, height * 0.2));
      player.width = player.height * (pw / ph || 0.63);
      bgGradCache.clear(); // gradient cache theo kích thước, không dùng chung với canvas chính
      draw();
    } finally {
      targetCtx.restore();
      ({ ctx, width, height, groundY, state, worldTime, worldDistance, clouds, beachSunset, dfEvent, ericaBgMarch, ericaPetals, ericaEgg, desertEgg } = saved);
      player.width = pw; player.height = ph;
      bgGradCache.clear();
      grads.forEach((v, key) => bgGradCache.set(key, v));
    }
  }

  window.GameBridge = {
    drawTowerMapBg,
    // Firebase + danh tính
    get lbDb() { return lbDb; },
    get lbUid() { return lbUid; },
    lbPlayerName,
    // V24.1: danh sách NPC dùng làm Bot ghép trận (Racing / Solo 1v1)
    get lbNpcs() { return LB_NPCS.map((n) => ({ id: n.id, name: n.name, char: n.character === 'Mu Rát' ? 'murat' : (String(n.character).indexOf('Trọng') === 0 ? 'trong' : 'duy') })); },
    get tienOriginal() { return selectedCharacter === 'tien' && !tienSkinOn('tien'); },
    // Nhân vật & trạng thái chạy
    get selectedCharacter() { return selectedCharacter; },
    charName,
    characters,
    get best() { return best; },
    get score() { return score; },
    get state() { return state; },
    set state(v) { state = v; },
    get skillActive() { return (state === 'running' && elapsedRun < skillActiveUntil && skillTriggered) || tnFormNow(); },   // V28.1: Hóa Vai cũng miễn nhiễm
    player,
    get groundY() { return groundY; },
    get width() { return width; },
    get height() { return height; },
    get worldTime() { return worldTime; },
    get speed() { return speed; },
    get ctx() { return ctx; },
    // Kinh tế
    get crystals() { return crystals; },
    set crystals(v) { crystals = v; },
    get coinBalance() { return coinBalance; },
    set coinBalance(v) { coinBalance = v; },
    get miniKeys() { return miniKeys; },
    set miniKeys(v) { miniKeys = v; },
    get bossUnlocked() { return bossUnlocked; },
    set bossUnlocked(v) { bossUnlocked = !!v; },
    addReward,
    addKey,
    hasCharacter: (key) => !!owned[key],
    unlockCharacter: (key) => { if (!Object.prototype.hasOwnProperty.call(owned, key)) return false; owned[key] = true; saveMeta(); updateLobby(); renderCharacterCards(); return true; },
    // V25: trao Skin S+ "Tân Nika" khi thắng đấu giá (event.js gọi). Mở luôn nhân vật Tân nếu chưa có.
    unlockTanNika: () => { owned.tanSkin = true; owned.tan = true; saveMeta(); updateLobby(); renderCharacterCards(); return true; },
    get hasTanNika() { return !!owned.tanSkin; },
    // V26: trao Skin S+ "Tô Duy Buddha" từ Chiến Dịch Bóng Ma Katana (event.js gọi). Mở luôn nhân vật Tô Duy nếu chưa quay trúng Gacha.
    unlockToDuyBuddha: () => { owned.toduy = true; owned.toduySkin = true; saveMeta(); updateLobby(); renderCharacterCards(); return true; },
    get hasToDuyBuddha() { return !!owned.toduySkin; },
    // V26.7: trao Skin S+ "Triều Prime" từ sự kiện Phòng Thí Nghiệm Thực Hành (event.js gọi). Mở luôn nhân vật Triều nếu chưa có.
    unlockTrieuPrime: () => { owned.trieu = true; owned.trieuSkin = true; saveMeta(); updateLobby(); renderCharacterCards(); return true; },
    get hasTrieuPrime() { return !!owned.trieuSkin; },
    get unlockPhatGoku() { return !!owned.phatgoku; },
    set unlockPhatGoku(v) { owned.phatgoku = !!v; saveMeta(); updateLobby(); renderCharacterCards(); },
    // Tương thích ngược với tích hợp cũ.
    get unlockPhatLoi() { return !!owned.phatgoku; },
    set unlockPhatLoi(v) { owned.phatgoku = !!v; saveMeta(); updateLobby(); renderCharacterCards(); },
    unlockTrongNoble: () => { owned.trongSkin = true; saveMeta(); updateLobby(); renderCharacterCards(); return true; },   // V28: Skin S+ Collab Trọng Noble (sự kiện × PTT Play)
    get hasTrongNoble() { return !!owned.trongSkin; },
    spendCrystals,
    saveEconomy,
    saveMeta,
    get achv() { return achv; },
    saveAchv,
    commitProfileRun,
    // Trận hiện tại (dùng chung với Boss)
    get bossMode() { return bossMode; },
    get runItems() { return runItems; },
    get equipped() { return equipped; },
    get inventory() { return inventory; },
    runItemsToast,
    commitChallengeBoss: (win, perfect) => commitChallengeBoss(win, perfect),
    // Mảng & trạng thái vật thể (getter để luôn lấy mảng hiện tại)
    get obstacles() { return obstacles; },
    get platforms() { return platforms; },
    get particles() { return particles; },
    get knockedObstacles() { return knockedObstacles; },
    get lightningStrikes() { return lightningStrikes; },
    get brooms() { return brooms; },
    get smokeRings() { return smokeRings; },
    get slashFX() { return slashFX; },
    get screenShake() { return screenShake; },
    set screenShake(v) { screenShake = v; },
    get lightningFlash() { return lightningFlash; },
    set lightningFlash(v) { lightningFlash = v; },
    get lightningCooldown() { return lightningCooldown; },
    set lightningCooldown(v) { lightningCooldown = v; },
    get spareHits() { return spareHits; },
    set spareHits(v) { spareHits = v; },
    get overAt() { return overAt; },
    set overAt(v) { overAt = v; },
    get overTimer() { return overTimer; },
    set overTimer(v) { overTimer = v; },
    get IMMUNE_SKILL_CHARS() { return IMMUNE_SKILL_CHARS; },
    get NINJA_REACH() { return NINJA_REACH; },
    get PHAT_RAGE_PER_OBSTACLE() { return PHAT_RAGE_PER_OBSTACLE; },
    // Helper dùng chung
    random: (min, max) => random(min, max),
    roundedRect: (x, y, w, h, r) => roundedRect(x, y, w, h, r),
    burst: (x, y, count, dust, color) => burst(x, y, count, dust, color),
    consumeSquadGuard: () => consumeSquadGuard(),
    phatAddRage: (amount) => phatAddRage(amount),
    phatAutoSave: () => phatAutoSave(),
    duongtaoHits: (x, w) => duongtaoHits(x, w),
    broomHits: (x, w) => broomHits(x, w),
    smokeRingHits: (x, w) => smokeRingHits(x, w),
    updateShield,
    updateHud,
    render: () => render(),
    showGameOver: () => showGameOver(),
    // Điều khiển game & UI
    updateLobby,
    startGame: (mode) => startGame(mode),
    endGame: () => endGame(),
    toLobby: (openUpgrades) => toLobby(openUpgrades),
    renderCharacterCards,
    openModal,
    closeModal,
    showToast,
    formatScore,
    playTone,
    playUiSound,
    // Popup Mini-game: module đăng ký { id, render(): html, onClick(event) }
    registerMiniGame(game) {
      if (game && game.id && !miniGames.some((g) => g.id === game.id)) miniGames.push(game);
    },
    renderMini: () => renderMini(),
    // RACING (racing.js)
    get racingMode() { return racingMode; },
    setRacingMode: (on) => { racingMode = !!on; },
    racingRespawn: () => racingRespawn(),
    racingSetMap: (key) => racingSetMap(key),
    get currentMap() { return currentMapKey(); },
    // CLAN WAR (clan.js)
    get clanTokens() { return clanTokens; },
    addClanTokens: (n) => addClanTokens(n),
    get clanWarMode() { return clanWarMode; },
    clanWarEnter: (key) => clanWarEnter(key),
    clanWarExit: () => clanWarExit()
    // Boss (boss.js) gắn vào GameBridge.boss khi nạp
  };

  // =====================================================================
  // [NOEL] Hiệu ứng Giáng Sinh — tự bật/tắt theo hạn 31/12/2026 23:59:59 (GMT+7)
  //  • Chỉ dùng Math.random() cho hiệu ứng; KHÔNG dùng window.gameRand() → không lệch seed Solo 1v1 / Racing.
  //  • Không đụng hitbox, điểm số, localStorage. CSS tương ứng nằm dưới selector body.theme-noel.
  // =====================================================================
  (() => {
    const NOEL_END = Date.parse('2026-12-31T23:59:59+07:00');
    const CLS = 'theme-noel';
    let active = false, expiryTimer = 0, lobbyRaf = 0;
    let snowCanvas = null, snowCtx = null, flakes = [], lastTs = 0, cw = 0, ch = 0;
    const observers = [];

    const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => !!(reduceMotion && reduceMotion.matches);
    const noelActive = () => Date.now() <= NOEL_END;
    const gfx = () => { const q = gfxQuality; return (q === 'low' || q === 'high') ? q : 'medium'; };
    const LOBBY_N = { low: 16, medium: 38, high: 70 };
    const lobbyEl = () => document.getElementById('lobbyScreen');
    const gameEl = () => document.getElementById('gameScreen');

    /* ---------- Mũ Noel trên .hero ---------- */
    const HAT_SVG =
      '<svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M12 68C14 30 40 8 70 12C78 24 84 44 90 68Z" fill="#d11f33"/>' +
      '<path d="M70 12C78 24 84 44 90 68L74 68C72 44 66 26 58 14Z" fill="#a8132a"/>' +
      '<rect x="4" y="58" width="92" height="22" rx="11" fill="#fff"/>' +
      '<circle cx="72" cy="11" r="9" fill="#fff"/></svg>';
    /* ---------- 2 cây thông Noel trên đồi tuyết ở sảnh ---------- */
    const TREE_SVG =
      '<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="53" y="136" width="14" height="20" rx="2" fill="#5a3a22"/>' +
      '<polygon points="6,140 114,140 60,86" fill="#176048"/>' +
      '<polygon points="18,102 102,102 60,52" fill="#1d7556"/>' +
      '<polygon points="31,68 89,68 60,18" fill="#238a66"/>' +
      '<path d="M60 18 L74 43 q-4.67 5 -9.33 0 q-4.67 5 -9.33 0 q-4.67 5 -9.33 0 Z" fill="#fff"/>' +
      '<path d="M60 52 L80 76 q-6.67 6 -13.33 0 q-6.67 6 -13.33 0 q-6.67 6 -13.33 0 Z" fill="#fff"/>' +
      '<path d="M60 86 L86 112 q-8.67 6 -17.33 0 q-8.67 6 -17.33 0 q-8.67 6 -17.33 0 Z" fill="#fff"/>' +
      '<circle cx="54" cy="56" r="3.4" fill="#e53b4a"/><circle cx="68" cy="60" r="3.2" fill="#ffe36e"/>' +
      '<circle cx="60" cy="48" r="3" fill="#4db8ff"/>' +
      '<circle cx="42" cy="92" r="3.6" fill="#ffe36e"/><circle cx="62" cy="86" r="3.4" fill="#e53b4a"/>' +
      '<circle cx="80" cy="94" r="3.6" fill="#4db8ff"/>' +
      '<circle cx="28" cy="128" r="3.8" fill="#e53b4a"/><circle cx="48" cy="120" r="3.6" fill="#4db8ff"/>' +
      '<circle cx="72" cy="126" r="3.8" fill="#ffe36e"/><circle cx="92" cy="132" r="3.8" fill="#e53b4a"/>' +
      '<circle cx="60" cy="134" r="3.4" fill="#ffe36e"/>' +
      '<polygon points="60,2 63.5,10 72,10.5 65.5,16 67.5,24.5 60,20 52.5,24.5 54.5,16 48,10.5 56.5,10" fill="#ffe36e" stroke="#e0a800" stroke-width="1" stroke-linejoin="round"/>' +
      '</svg>';
    function ensureTrees() {
      if (!active) return;
      const host = document.querySelector('#lobbyScreen .lobby-bg');
      if (!host || host.querySelector('.noel-tree')) return;
      ['left', 'right'].forEach((side) => {
        const t = document.createElement('span');
        t.className = 'noel-tree ' + side;
        t.setAttribute('aria-hidden', 'true');
        t.innerHTML = TREE_SVG;
        host.appendChild(t);
      });
    }

    // Căn mũ theo nhân vật / skin đang chọn: x = dịch ngang (translateX), top, w = chiều rộng, rot = độ nghiêng
    const HAT_CFG = {
      standard:  { x: '-50%', top: '-7%', w: '15%', rot: '-8deg' },    // mặc định (dáng đứng thẳng)
      riding:    { x: '-36%', top: '-2%', w: '13%', rot: '-10deg' },   // trongriding (cưỡi ngựa, rộng ngang)
      duongtao:  { x: '-52%', top: '-8%', w: '16%', rot: '-5deg' },    // đội nón 3/4
      tall:      { x: '-49%', top: '-8%', w: '14%', rot: '-8deg' },    // onghai / toduy / toduySkin (dáng cao)
      murat:     { x: '-46%', top: '-6%', w: '14%', rot: '-12deg' },
      compact:   { x: '-48%', top: '-8%', w: '15%', rot: '-8deg' }     // Skin S+ khác + phatgoku
    };
    function hatCfg() {
      try {
        const k = selectedCharacter;
        if (k === 'trongriding') return HAT_CFG.riding;
        if (k === 'duongtao') return HAT_CFG.duongtao;
        if (k === 'murat') return HAT_CFG.murat;
        if (k === 'onghai' || k === 'toduy' || toduyBuddhaOn(k)) return HAT_CFG.tall;
        if (k === 'phatgoku' || tanNikaOn(k) || trieuPrimeOn(k) || trongNobleOn(k) || duyRamboOn(k)) return HAT_CFG.compact;
      } catch (_) { /* biến chưa sẵn sàng → dùng mặc định */ }
      return HAT_CFG.standard;
    }
    function ensureHat() {
      if (!active) return;
      const hero = document.querySelector('#lobbyScreen .hero');
      if (!hero) return;
      let hat = hero.querySelector('.noel-hat');
      if (!hat) {
        hat = document.createElement('span');
        hat.className = 'noel-hat';
        hat.setAttribute('aria-hidden', 'true');
        hat.innerHTML = HAT_SVG;
        hero.appendChild(hat);
      }
      const c = hatCfg();
      hat.style.setProperty('--hat-x', c.x);
      hat.style.setProperty('--hat-top', c.top);
      hat.style.setProperty('--hat-w', c.w);
      hat.style.setProperty('--hat-rot', c.rot);
    }

    /* ---------- Tuyết ở sảnh ---------- */
    function mkFlake(spawnTop) {
      const r = 1 + Math.random() * 2.6;
      return {
        x: Math.random() * cw,
        y: spawnTop ? -r - Math.random() * ch * 0.1 : Math.random() * ch,
        r, vy: 18 + r * 9 + Math.random() * 14,
        ph: Math.random() * 6.283, sw: 8 + Math.random() * 16,
        a: 0.55 + Math.random() * 0.4
      };
    }
    function ensureSnowCanvas() {
      if (snowCanvas) return;
      const host = document.querySelector('#lobbyScreen .lobby-bg') || lobbyEl();
      if (!host) return;
      snowCanvas = document.createElement('canvas');
      snowCanvas.className = 'noel-snow-canvas';
      snowCanvas.setAttribute('aria-hidden', 'true');
      host.appendChild(snowCanvas);
      snowCtx = snowCanvas.getContext('2d');
    }
    function resizeSnow() {
      const w = snowCanvas.clientWidth, h = snowCanvas.clientHeight;
      if (!w || !h) return false;
      if (w === cw && h === ch) return true;
      const d = gfx() === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      cw = w; ch = h;
      snowCanvas.width = Math.round(w * d);
      snowCanvas.height = Math.round(h * d);
      snowCtx.setTransform(d, 0, 0, d, 0, 0);
      flakes.length = 0;
      return true;
    }
    function canRunLobby() {
      const g = gameEl(), l = lobbyEl();
      if (document.hidden || reduced()) return false;
      if (g && g.classList.contains('is-active')) return false;   // vào trận → dừng tuyết sảnh
      return !l || l.classList.contains('is-active');
    }
    function lobbyLoop(ts) {
      lobbyRaf = 0;
      if (!active || !snowCanvas || !canRunLobby()) return;
      if (resizeSnow()) {
        const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
        lastTs = ts;
        const want = LOBBY_N[gfx()];
        while (flakes.length < want) flakes.push(mkFlake(false));
        if (flakes.length > want) flakes.length = want;
        const t = ts / 1000;
        snowCtx.clearRect(0, 0, cw, ch);
        snowCtx.fillStyle = '#fff';
        for (let i = 0; i < flakes.length; i++) {
          let f = flakes[i];
          f.y += f.vy * dt;
          f.x += Math.sin(f.ph + t * 0.9) * f.sw * dt;
          if (f.y > ch + f.r) { flakes[i] = f = mkFlake(true); }
          if (f.x < -5) f.x = cw + 5; else if (f.x > cw + 5) f.x = -5;
          snowCtx.globalAlpha = f.a;
          snowCtx.beginPath();
          snowCtx.arc(f.x, f.y, f.r, 0, 6.283);
          snowCtx.fill();
        }
        snowCtx.globalAlpha = 1;
      }
      lobbyRaf = requestAnimationFrame(lobbyLoop);
    }
    function syncLobbySnow() {
      if (!active) return;
      const run = canRunLobby();
      if (snowCanvas) snowCanvas.style.display = run ? '' : 'none';
      if (run) { if (!lobbyRaf) { lastTs = 0; lobbyRaf = requestAnimationFrame(lobbyLoop); } }
      else if (lobbyRaf) { cancelAnimationFrame(lobbyRaf); lobbyRaf = 0; }
    }

    /* ---------- Bật / tắt theo thời gian ---------- */
    function startNoel() {
      active = true;
      document.body.classList.add(CLS);
      ensureSnowCanvas();
      ensureTrees();
      ensureHat();
      const hero = document.querySelector('#lobbyScreen .hero');
      if (hero && window.MutationObserver) {                   // game render lại .hero → gắn lại mũ
        const mo = new MutationObserver(ensureHat);
        mo.observe(hero, { childList: true });
        observers.push(mo);
      }
      const sprite = document.querySelector('#lobbyScreen .hero-sprite');
      if (sprite && window.MutationObserver) {                 // đổi nhân vật / skin → căn lại mũ
        const so = new MutationObserver(ensureHat);
        so.observe(sprite, { childList: true, attributes: true, attributeFilter: ['data-visual'] });
        observers.push(so);
      }
      ['gameScreen', 'lobbyScreen'].forEach((id) => {          // ẩn/hiện tuyết sảnh theo màn hình
        const el = document.getElementById(id);
        if (el && window.MutationObserver) {
          const o = new MutationObserver(syncLobbySnow);
          o.observe(el, { attributes: true, attributeFilter: ['class'] });
          observers.push(o);
        }
      });
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('resize', syncLobbySnow);
      syncLobbySnow();
      scheduleExpiry();
    }
    function onVisibility() { if (active && !noelActive()) stopNoel(); else syncLobbySnow(); }
    function scheduleExpiry() {
      clearTimeout(expiryTimer);
      const ms = NOEL_END - Date.now() + 1000;
      if (ms <= 0) { stopNoel(); return; }
      // setTimeout tối đa ~24.8 ngày → chặn trần rồi kiểm tra lại
      expiryTimer = setTimeout(() => { if (noelActive()) scheduleExpiry(); else stopNoel(); }, Math.min(ms, 2147483647));
    }
    function stopNoel() {
      active = false;
      clearTimeout(expiryTimer);
      if (lobbyRaf) { cancelAnimationFrame(lobbyRaf); lobbyRaf = 0; }
      observers.forEach((o) => o.disconnect());
      observers.length = 0;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', syncLobbySnow);
      document.body.classList.remove(CLS);                     // CSS tự về giao diện xanh rừng
      if (snowCanvas && snowCanvas.parentNode) snowCanvas.parentNode.removeChild(snowCanvas);
      snowCanvas = snowCtx = null; flakes.length = 0;
      const hat = document.querySelector('.noel-hat');
      if (hat && hat.parentNode) hat.parentNode.removeChild(hat);
      document.querySelectorAll('.noel-tree').forEach((t) => t.parentNode && t.parentNode.removeChild(t));
    }

    window.NoelFX = { isActive: () => active };   // chỉ sảnh & popup; trong trận giữ nguyên 100% bản gốc
    if (noelActive()) startNoel();
  })();

})();
