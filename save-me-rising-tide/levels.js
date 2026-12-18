/* =========================================================
   50 Progressive Levels Across 5 Themed Chapters
   ========================================================= */

const CHAPTERS = [
  { id: 1, title: 'Bölüm 1: Taş Zindan', range: [1, 10], theme: 'dungeon' },
  { id: 2, title: 'Bölüm 2: Buz Mağarası', range: [11, 20], theme: 'ice' },
  { id: 3, title: 'Bölüm 3: Lav Mahzeni', range: [21, 30], theme: 'lava' },
  { id: 4, title: 'Bölüm 4: Batık Kale', range: [31, 40], theme: 'dungeon' },
  { id: 5, title: 'Bölüm 5: Kraliyet Zirvesi', range: [41, 50], theme: 'lava' }
];

const ICE_PATTERNS = [
  [],
  [[1,1],[1,4],[4,1],[4,4]],
  [[2,2],[2,3],[3,2],[3,3]],
  [[1,1],[1,4],[2,2],[2,3],[3,2],[3,3],[4,1],[4,4]],
  [[0,2],[0,3],[2,0],[3,0],[2,5],[3,5],[5,2],[5,3]],
  [[1,1],[1,2],[1,3],[1,4],[4,1],[4,2],[4,3],[4,4]]
];

const LOCK_PATTERNS = [
  [],
  [[2,2],[2,3]],
  [[1,2],[1,3],[4,2],[4,3]],
  [[1,2],[1,3],[2,1],[2,4],[4,2],[4,3]],
  [[2,1],[2,4],[3,1],[3,4],[1,2],[4,3]]
];

const PIN_CYCLE = ['pin_level_4', 'pin_level_6', 'pin_level_8', 'pin_level_10'];

const LEVEL_NAMES = [
  'İlk Tahliye', 'Pompa Gücü', 'Derin Zindan', 'İlk Demir Kapı', 'Buzlu Mağara',
  'Tuzak Kanal', 'Kilitli Zindan', 'Lav ve Su', 'Buz ve Kilit', 'Zindan Muhafızı',
  'Donmuş Giriş', 'Buzul Dalgası', 'Kristal Vana', 'Buzlu Pim', 'Sıfırın Altı',
  'Soğuk Geçit', 'Buz Kilitleri', 'Kuzey Lavı', 'Fırtına Odası', 'Buzul Boss',
  'Sıcak Dehliz', 'Kızgın Taşlar', 'Magma Akışı', 'Lav Kanalı', 'Kül Yağmuru',
  'Ateş Kapanı', 'Yanardağ Kilidi', 'Obsidyen Köprü', 'Kızıl Yükseliş', 'Lav Efendisi',
  'Batık Avlu', 'Yosunlu Taşlar', 'Derin Basınç', 'Sualtı Vanası', 'Karanlık Kule',
  'Gizli Gider', 'Paslı Zincirler', 'Sıcak Akıntı', 'Tufan Öncesi', 'Batık Kral',
  'Altın Merdiven', 'Kraliyet Kristali', 'Zirve Dalgası', 'Çift Kapan', 'Buzlu Taç',
  'Son Tahliye', 'Zincirli Salon', 'Büyük Lav Testi', 'Son Direniş', 'Büyük Kurtarma'
];

function build50Levels() {
  const list = [];

  for (let id = 1; id <= 50; id++) {
    const chapter = CHAPTERS.find((c) => id >= c.range[0] && id <= c.range[1]) || CHAPTERS[0];
    const posInChapter = ((id - 1) % 10) + 1; // 1..10
    const tier = Math.floor((id - 1) / 10); // 0..4

    const isBoss = posInChapter === 10;
    const isPin = !isBoss && (posInChapter === 4 || posInChapter === 6 || posInChapter === 8);
    const type = isBoss ? 'boss' : isPin ? 'pin' : 'match3';

    // Smooth difficulty curve from Level 1 to 50
    const colors = id <= 2 ? 4 : (id === 5 || id === 11 ? 4 : 5);
    const waterStart = Math.min(28, 12 + Math.floor(id * 0.28));
    const waterSpeed = Number(Math.min(4.1, 1.55 + id * 0.048).toFixed(2));
    const targetDrain = Math.round(100 + id * 3.4);
    const drainPerGem = Number((3.15 + tier * 0.12).toFixed(2));
    const waterDropPerGem = Number((1.42 + tier * 0.08).toFixed(2));

    let iceCells = [];
    let lockCells = [];
    if (type === 'match3' || type === 'boss') {
      if (id >= 5 && (chapter.theme === 'ice' || posInChapter === 5 || posInChapter === 9 || isBoss)) {
        iceCells = ICE_PATTERNS[1 + ((id + tier) % (ICE_PATTERNS.length - 1))];
      }
      if (id >= 7 && (posInChapter === 7 || posInChapter === 9 || isBoss || (tier >= 2 && posInChapter === 3))) {
        lockCells = LOCK_PATTERNS[1 + ((id + tier) % (LOCK_PATTERNS.length - 1))];
      }
      // Avoid overlapping ice + lock on exact same cell
      if (iceCells.length && lockCells.length) {
        const iceSet = new Set(iceCells.map(([r, c]) => `${r},${c}`));
        lockCells = lockCells.filter(([r, c]) => !iceSet.has(`${r},${c}`));
      }
    }

    let pinPuzzleId = null;
    if (type === 'pin') {
      if (id === 4) pinPuzzleId = 'pin_level_4';
      else if (id === 6) pinPuzzleId = 'pin_level_6';
      else if (id === 8) pinPuzzleId = 'pin_level_8';
      else pinPuzzleId = PIN_CYCLE[(id + tier) % PIN_CYCLE.length];
    } else if (type === 'boss') {
      pinPuzzleId = 'pin_level_10';
    }

    let subtitle = 'Aynı renk taşları eşleştir, suyu boşalt!';
    if (id === 2) subtitle = '4 taşı eşleştirip Pompa Taşı oluştur!';
    else if (type === 'pin') subtitle = 'Doğru sırayla demirleri çekip kurtar!';
    else if (type === 'boss') subtitle = 'Aşama 1: Suyu boşalt • Aşama 2: Demirleri çek!';
    else if (iceCells.length && lockCells.length) subtitle = 'Buzları kır ve kilitli taşları aç!';
    else if (iceCells.length) subtitle = 'Buzlu taşları 2 kez eşleştirip kır!';
    else if (lockCells.length) subtitle = 'Kilitli taşlar oynamaz — yanında eşleştir!';

    list.push({
      id,
      chapterId: chapter.id,
      name: LEVEL_NAMES[id - 1] || `Seviye ${id}`,
      type,
      theme: chapter.theme,
      subtitle,
      colors,
      targetDrain: isBoss ? Math.round(targetDrain * 0.72) : targetDrain,
      waterStart,
      waterSpeed,
      drainPerGem,
      waterDropPerGem,
      iceCells,
      lockCells,
      pinPuzzleId
    });
  }

  return list;
}

const LEVELS = build50Levels();
