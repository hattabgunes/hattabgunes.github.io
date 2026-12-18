/* =========================================================
   Match-3 Water Drain Engine — Custom SVG Gems + Particle FX
   ========================================================= */

const Match3Engine = (() => {
  const SIZE = 6;

  let board = [];
  let config = null;
  let callbacks = null;
  let boardEl = null;
  let fxEl = null;
  let selected = null;
  let busy = false;
  let active = false;
  let hammerMode = false;
  let heroPower = {};
  let hintTimer = null;
  let pointerStart = null;

  function randomColor() {
    return Math.floor(Math.random() * config.colors);
  }

  function createCell() {
    return {
      color: randomColor(),
      special: null, // 'pump' | 'super'
      ice: false,
      lock: false,
      fresh: false
    };
  }

  function init(containerEl, levelConfig, cbs, power = {}) {
    stop();
    boardEl = containerEl;
    fxEl = document.getElementById('board-fx');
    config = levelConfig;
    callbacks = cbs;
    heroPower = power || {};
    selected = null;
    busy = false;
    active = true;
    hammerMode = false;
    if (boardEl) boardEl.classList.remove('hammer-mode');

    buildInitialBoard();
    render();
    scheduleHint();
  }

  function stop() {
    active = false;
    busy = false;
    hammerMode = false;
    selected = null;
    clearTimeout(hintTimer);
    if (boardEl) boardEl.classList.remove('hammer-mode');
    if (fxEl) fxEl.innerHTML = '';
  }

  function setHammerMode(enabled) {
    hammerMode = Boolean(enabled) && active;
    selected = null;
    clearHints();
    if (boardEl) boardEl.classList.toggle('hammer-mode', hammerMode);
    render();
  }

  function buildInitialBoard() {
    board = [];
    for (let r = 0; r < SIZE; r++) {
      board[r] = [];
      for (let c = 0; c < SIZE; c++) {
        let cell = createCell();
        while (
          (c >= 2 && board[r][c - 1].color === cell.color && board[r][c - 2].color === cell.color) ||
          (r >= 2 && board[r - 1][c].color === cell.color && board[r - 2][c].color === cell.color)
        ) {
          cell.color = randomColor();
        }
        board[r][c] = cell;
      }
    }

    (config.iceCells || []).forEach(([r, c]) => {
      if (board[r] && board[r][c]) board[r][c].ice = true;
    });
    (config.lockCells || []).forEach(([r, c]) => {
      if (board[r] && board[r][c]) board[r][c].lock = true;
    });

    spawnStartingSpecials();

    if (!findValidMove()) shuffleColors();
  }

  function spawnStartingSpecials() {
    const pumps = heroPower.startPumpGems || 0;
    const supers = heroPower.startSuperGems || 0;
    if (!pumps && !supers) return;

    const candidates = [];
    for (let r = 1; r < SIZE - 1; r++) {
      for (let c = 1; c < SIZE - 1; c++) {
        const cell = board[r][c];
        if (cell && !cell.ice && !cell.lock && !cell.special) {
          candidates.push(cell);
        }
      }
    }

    for (let i = 0; i < supers && candidates.length; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      candidates.splice(idx, 1)[0].special = 'super';
    }
    for (let i = 0; i < pumps && candidates.length; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      candidates.splice(idx, 1)[0].special = 'pump';
    }
  }

  function render() {
    if (!boardEl) return;
    boardEl.innerHTML = '';

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const cell = board[r][c];
        const el = document.createElement('div');
        el.className = 'gem-cell';
        el.dataset.r = r;
        el.dataset.c = c;

        if (selected && selected.r === r && selected.c === c) el.classList.add('selected');
        if (cell.fresh) {
          el.classList.add('drop-in');
          cell.fresh = false;
        }

        let html = GemArt.renderGem(cell.color, cell.special);
        if (cell.ice) html += GemArt.renderIceOverlay();
        if (cell.lock) html += GemArt.renderLockOverlay();
        el.innerHTML = html;

        el.addEventListener('pointerdown', (e) => onPointerDown(e, r, c));
        el.addEventListener('pointerup', (e) => onPointerUp(e, r, c));
        boardEl.appendChild(el);
      }
    }
  }

  function getCellEl(r, c) {
    return boardEl ? boardEl.querySelector(`.gem-cell[data-r="${r}"][data-c="${c}"]`) : null;
  }

  function spawnShardsAt(r, c, colorIndex, isShockwave = false) {
    if (!fxEl) return;
    const xPct = ((c + 0.5) / SIZE) * 100;
    const yPct = ((r + 0.5) / SIZE) * 100;
    const col = GemArt.SHARD_COLORS[colorIndex] || '#fde047';

    for (let i = 0; i < 6; i++) {
      const s = document.createElement('div');
      s.className = 'shard-particle';
      s.style.left = `${xPct}%`;
      s.style.top = `${yPct}%`;
      s.style.background = col;
      const ang = (Math.PI * 2 * i) / 6 + (Math.random() * 0.5);
      const dist = 24 + Math.random() * 28;
      s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      fxEl.appendChild(s);
      setTimeout(() => s.remove(), 500);
    }

    if (isShockwave) {
      const ring = document.createElement('div');
      ring.className = 'shockwave-ring';
      ring.style.left = `${xPct}%`;
      ring.style.top = `${yPct}%`;
      fxEl.appendChild(ring);
      setTimeout(() => ring.remove(), 480);
    }
  }

  function clearHints() {
    if (!boardEl) return;
    boardEl.querySelectorAll('.gem-cell.hint').forEach((el) => el.classList.remove('hint'));
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    if (!active) return;
    hintTimer = setTimeout(() => {
      if (!active || busy) return;
      const move = findValidMove();
      if (move) {
        const a = getCellEl(move.r1, move.c1);
        const b = getCellEl(move.r2, move.c2);
        if (a) a.classList.add('hint');
        if (b) b.classList.add('hint');
      }
    }, heroPower.hintMs || 3800);
  }

  function onPointerDown(e, r, c) {
    if (!active || busy) return;
    clearHints();
    pointerStart = { r, c, x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e, r, c) {
    if (!active || busy || !pointerStart) return;
    if (hammerMode) {
      pointerStart = null;
      smashWithHammer(r, c);
      return;
    }
    const dx = e.clientX - pointerStart.x;
    const dy = e.clientY - pointerStart.y;
    const startR = pointerStart.r;
    const startC = pointerStart.c;
    pointerStart = null;

    if (Math.hypot(dx, dy) > 22) {
      let tr = startR;
      let tc = startC;
      if (Math.abs(dx) > Math.abs(dy)) tc += dx > 0 ? 1 : -1;
      else tr += dy > 0 ? 1 : -1;
      if (tr >= 0 && tr < SIZE && tc >= 0 && tc < SIZE) {
        selected = null;
        trySwap(startR, startC, tr, tc);
        return;
      }
    }

    if (!selected) {
      if (board[r][c].lock) { shakeCell(r, c); SoundFX.invalid(); return; }
      selected = { r, c };
      SoundFX.click();
      render();
    } else if (selected.r === r && selected.c === c) {
      selected = null;
      render();
    } else if (Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) {
      const s = selected;
      selected = null;
      trySwap(s.r, s.c, r, c);
    } else {
      if (board[r][c].lock) { shakeCell(r, c); SoundFX.invalid(); return; }
      selected = { r, c };
      SoundFX.click();
      render();
    }
  }

  function shakeCell(r, c) {
    const el = getCellEl(r, c);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  async function trySwap(r1, c1, r2, c2) {
    if (busy || !active) return;
    if (board[r1][c1].lock || board[r2][c2].lock) {
      shakeCell(r1, c1);
      shakeCell(r2, c2);
      SoundFX.invalid();
      return;
    }

    busy = true;
    clearTimeout(hintTimer);
    SoundFX.swap();

    const temp = board[r1][c1];
    board[r1][c1] = board[r2][c2];
    board[r2][c2] = temp;
    render();

    const a = board[r1][c1];
    const b = board[r2][c2];
    if (a.special === 'super' || b.special === 'super') {
      const targetColor = a.special === 'super' ? b.color : a.color;
      await triggerSuperDrain(r1, c1, r2, c2, targetColor);
      await resolveBoard(2);
      finishTurn();
      return;
    }

    const groups = findMatchGroups();
    if (groups.length === 0) {
      await wait(155);
      const rev = board[r1][c1];
      board[r1][c1] = board[r2][c2];
      board[r2][c2] = rev;
      SoundFX.invalid();
      render();
      shakeCell(r1, c1);
      shakeCell(r2, c2);
      busy = false;
      scheduleHint();
      return;
    }

    await resolveBoard(1, { r: r2, c: c2 });
    finishTurn();
  }

  function finishTurn() {
    if (!active) return;
    if (!findValidMove()) {
      shuffleColors();
      render();
    }
    busy = false;
    scheduleHint();
  }

  async function triggerSuperDrain(r1, c1, r2, c2, targetColor) {
    SoundFX.pumpBlast();
    const toClear = new Set([`${r1},${c1}`, `${r2},${c2}`]);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c].color === targetColor) toClear.add(`${r},${c}`);
      }
    }
    spawnShardsAt(r2, c2, targetColor, true);
    await popCells(toClear, [], 2, true);
  }

  function findMatchGroups() {
    const groups = [];
    for (let r = 0; r < SIZE; r++) {
      let c = 0;
      while (c < SIZE) {
        const color = board[r][c].color;
        let end = c + 1;
        while (end < SIZE && board[r][end].color === color) end++;
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          groups.push({ cells, len: end - c, color });
        }
        c = end;
      }
    }
    for (let c = 0; c < SIZE; c++) {
      let r = 0;
      while (r < SIZE) {
        const color = board[r][c].color;
        let end = r + 1;
        while (end < SIZE && board[end][c].color === color) end++;
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          groups.push({ cells, len: end - r, color });
        }
        r = end;
      }
    }
    return groups;
  }

  async function resolveBoard(combo, pivot = null) {
    while (active) {
      const groups = findMatchGroups();
      if (groups.length === 0) break;

      const toClear = new Set();
      const specialsToSpawn = [];
      let hadPump = false;

      groups.forEach((g) => {
        g.cells.forEach((pos) => toClear.add(`${pos.r},${pos.c}`));
        if (g.len >= 5) {
          const spot = pickPivot(g.cells, pivot);
          specialsToSpawn.push({ r: spot.r, c: spot.c, color: g.color, special: 'super' });
        } else if (g.len === 4) {
          const spot = pickPivot(g.cells, pivot);
          specialsToSpawn.push({ r: spot.r, c: spot.c, color: g.color, special: 'pump' });
        }
      });

      const expanded = new Set(toClear);
      toClear.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        if (board[r][c].special === 'pump') {
          hadPump = true;
          spawnShardsAt(r, c, board[r][c].color, true);
          for (let k = 0; k < SIZE; k++) {
            expanded.add(`${r},${k}`);
            expanded.add(`${k},${c}`);
          }
        }
      });

      if (hadPump) SoundFX.pumpBlast();
      else SoundFX.match(combo);

      await popCells(expanded, specialsToSpawn, combo, hadPump);
      if (!active) break;

      applyGravityAndRefill();
      render();
      await wait(195);
      combo++;
      pivot = null;
    }
  }

  function pickPivot(cells, pivot) {
    if (pivot) {
      const hit = cells.find((p) => p.r === pivot.r && p.c === pivot.c);
      if (hit) return hit;
    }
    return cells[Math.floor(cells.length / 2)];
  }

  async function popCells(cellKeys, specialsToSpawn, combo, isBig) {
    cellKeys.forEach((key) => {
      const [r, c] = key.split(',').map(Number);
      const el = getCellEl(r, c);
      if (el) el.classList.add('popping');
      if (board[r][c]) spawnShardsAt(r, c, board[r][c].color, false);
    });

    await wait(175);
    if (!active) return;

    const spawnMap = new Map();
    specialsToSpawn.forEach((s) => spawnMap.set(`${s.r},${s.c}`, s));

    let clearedCount = 0;
    cellKeys.forEach((key) => {
      const [r, c] = key.split(',').map(Number);
      const cell = board[r][c];
      if (!cell) return;

      if (cell.lock) {
        cell.lock = false;
        if (!heroPower.instantLockBreak) { clearedCount++; return; }
      }
      if (cell.ice) {
        cell.ice = false;
        if (!heroPower.instantIceBreak) { clearedCount++; return; }
      }

      clearedCount++;
      if (spawnMap.has(key)) {
        const s = spawnMap.get(key);
        board[r][c] = { color: s.color, special: s.special, ice: false, lock: false, fresh: false };
      } else {
        board[r][c] = null;
      }
    });

    if (callbacks && callbacks.onMatch) {
      callbacks.onMatch({ clearedCount, combo, isBig });
    }
  }

  function applyGravityAndRefill() {
    for (let c = 0; c < SIZE; c++) {
      let writeRow = SIZE - 1;
      for (let r = SIZE - 1; r >= 0; r--) {
        if (board[r][c] !== null) {
          board[writeRow][c] = board[r][c];
          if (writeRow !== r) {
            board[writeRow][c].fresh = true;
            board[r][c] = null;
          }
          writeRow--;
        }
      }
      for (let r = writeRow; r >= 0; r--) {
        const nc = createCell();
        nc.fresh = true;
        board[r][c] = nc;
      }
    }
  }

  function findValidMove() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c].lock) continue;
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= SIZE || nc >= SIZE || board[nr][nc].lock) continue;
          if (board[r][c].special === 'super' || board[nr][nc].special === 'super') {
            return { r1: r, c1: c, r2: nr, c2: nc };
          }
          const tmp = board[r][c];
          board[r][c] = board[nr][nc];
          board[nr][nc] = tmp;
          const ok = findMatchGroups().length > 0;
          board[nr][nc] = board[r][c];
          board[r][c] = tmp;
          if (ok) return { r1: r, c1: c, r2: nr, c2: nc };
        }
      }
    }
    return null;
  }

  function shuffleColors() {
    for (let attempt = 0; attempt < 25; attempt++) {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) board[r][c].color = randomColor();
      }
      if (findMatchGroups().length === 0 && findValidMove()) return;
    }
  }

  async function smashWithHammer(r, c) {
    if (!active || busy || !board[r] || !board[r][c]) return;
    hammerMode = false;
    if (boardEl) boardEl.classList.remove('hammer-mode');
    selected = null;
    busy = true;
    clearTimeout(hintTimer);

    if (callbacks && callbacks.onHammerUsed) callbacks.onHammerUsed();
    SoundFX.hammerSmash();

    const cellColor = board[r][c].color;
    spawnShardsAt(r, c, cellColor, true);
    const el = getCellEl(r, c);
    if (el) el.classList.add('popping');

    await wait(170);
    if (!active) return;

    board[r][c] = null;
    if (callbacks && callbacks.onMatch) {
      callbacks.onMatch({ clearedCount: 3, combo: 1, isBig: true, source: 'hammer' });
    }

    applyGravityAndRefill();
    render();
    await wait(190);
    await resolveBoard(2);
    finishTurn();
  }

  function shuffleBoard() {
    if (!active || busy) return false;
    hammerMode = false;
    if (boardEl) boardEl.classList.remove('hammer-mode');
    selected = null;
    clearHints();
    shuffleColors();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c]) board[r][c].fresh = true;
      }
    }
    render();
    SoundFX.shuffleChime();
    scheduleHint();
    return true;
  }

  function wait(ms) { return new Promise((res) => setTimeout(res, ms)); }

  return { init, stop, setHammerMode, shuffleBoard };
})();
