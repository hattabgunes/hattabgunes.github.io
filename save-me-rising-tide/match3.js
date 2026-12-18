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
  let dragState = null;

  function randomColor() {
    return Math.floor(Math.random() * config.colors);
  }

  function createCell() {
    return {
      color: randomColor(),
      special: null, // 'pump' | 'super'
      ice: false,
      lock: false,
      fresh: false,
      dropRows: 0,
      shuffled: false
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
    dragState = null;
    clearTimeout(hintTimer);
    if (boardEl) boardEl.classList.remove('hammer-mode');
    if (fxEl) fxEl.innerHTML = '';
  }

  function resume() {
    if (!boardEl || !board.length) return;
    active = true;
    busy = false;
    hammerMode = false;
    selected = null;
    dragState = null;
    boardEl.classList.remove('hammer-mode');
    render();
    scheduleHint();
  }

  function setHammerMode(enabled) {
    hammerMode = Boolean(enabled) && active;
    selected = null;
    dragState = null;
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

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        board[r][c].dropRows = r + 1;
      }
    }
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
        if (cell.dropRows > 0) {
          el.classList.add('falling');
          el.style.setProperty('--drop-rows', String(cell.dropRows));
          el.style.setProperty('--drop-ms', `${Math.min(340, 175 + cell.dropRows * 42)}ms`);
          el.style.setProperty('--drop-delay', `${c * 18}ms`);
          cell.dropRows = 0;
          cell.fresh = false;
        } else if (cell.shuffled) {
          el.classList.add('shuffled');
          el.style.setProperty('--drop-delay', `${((r + c) * 18)}ms`);
          cell.shuffled = false;
          cell.fresh = false;
        } else if (cell.fresh) {
          el.classList.add('drop-in');
          cell.fresh = false;
        }
        el.style.setProperty('--gem-delay', `${((r * 5 + c * 3) % 10) * 0.4}s`);

        let html = GemArt.renderGem(cell.color, cell.special);
        if (cell.ice) html += GemArt.renderIceOverlay();
        if (cell.lock) html += GemArt.renderLockOverlay();
        el.innerHTML = html;

        el.addEventListener('pointerdown', (e) => onPointerDown(e, r, c));
        el.addEventListener('pointermove', onPointerMove);
        el.addEventListener('pointerup', onPointerUp);
        el.addEventListener('pointercancel', onPointerUp);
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

  function resetDragInline(el) {
    if (!el) return;
    el.classList.remove('dragging');
    el.style.transform = '';
    el.style.transition = '';
  }

  function onPointerDown(e, r, c) {
    if (!active || busy) return;
    clearHints();
    if (hammerMode) {
      smashWithHammer(r, c);
      return;
    }
    if (board[r][c].lock) {
      shakeCell(r, c);
      SoundFX.invalid();
      return;
    }

    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch (_) {}

    const rect = el.getBoundingClientRect();
    const stepX = (rect.width || 48) + 5;
    const stepY = (rect.height || 48) + 5;
    el.classList.add('dragging');
    el.style.transition = 'none';

    dragState = {
      pointerId: e.pointerId,
      r,
      c,
      startX: e.clientX,
      startY: e.clientY,
      stepX,
      stepY,
      el,
      targetEl: null,
      targetR: -1,
      targetC: -1,
      triggered: false
    };
  }

  function onPointerMove(e) {
    if (!dragState || dragState.pointerId !== e.pointerId || dragState.triggered || !active || busy) return;

    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    if (Math.hypot(dx, dy) < 6) return;

    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const primaryDelta = horizontal ? dx : dy;
    const dir = primaryDelta >= 0 ? 1 : -1;
    const tr = dragState.r + (horizontal ? 0 : dir);
    const tc = dragState.c + (horizontal ? dir : 0);
    const step = horizontal ? dragState.stepX : dragState.stepY;
    const inBounds = tr >= 0 && tr < SIZE && tc >= 0 && tc < SIZE;
    const canSwap = inBounds && board[tr][tc] && !board[tr][tc].lock;

    if (!canSwap) {
      if (dragState.targetEl) {
        resetDragInline(dragState.targetEl);
        dragState.targetEl = null;
        dragState.targetR = -1;
        dragState.targetC = -1;
      }
      const tug = Math.sign(primaryDelta) * Math.min(8, Math.abs(primaryDelta) * 0.25);
      const tx = horizontal ? tug : 0;
      const ty = horizontal ? 0 : tug;
      dragState.el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.04)`;
      return;
    }

    const nextTarget = getCellEl(tr, tc);
    if (dragState.targetEl && dragState.targetEl !== nextTarget) {
      resetDragInline(dragState.targetEl);
    }
    dragState.targetEl = nextTarget;
    dragState.targetR = tr;
    dragState.targetC = tc;

    const maxDrag = step * 0.65;
    const clamped = Math.max(-maxDrag, Math.min(maxDrag, primaryDelta));
    const ox = horizontal ? clamped : 0;
    const oy = horizontal ? 0 : clamped;

    dragState.el.style.transform = `translate3d(${ox}px, ${oy}px, 0) scale(1.09)`;
    if (dragState.targetEl) {
      dragState.targetEl.style.transition = 'none';
      dragState.targetEl.style.transform = `translate3d(${-ox * 0.45}px, ${-oy * 0.45}px, 0)`;
    }

    const commitThreshold = Math.max(24, step * 0.46);
    if (Math.abs(primaryDelta) >= commitThreshold) {
      const sr = dragState.r;
      const sc = dragState.c;
      const el = dragState.el;
      const pid = dragState.pointerId;
      dragState.triggered = true;
      selected = null;
      try { el.releasePointerCapture(pid); } catch (_) {}
      trySwap(sr, sc, tr, tc);
    }
  }

  function onPointerUp(e) {
    if (!dragState || dragState.pointerId !== e.pointerId) return;
    const d = dragState;
    dragState = null;
    try { d.el.releasePointerCapture(d.pointerId); } catch (_) {}

    if (d.triggered) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const dist = Math.hypot(dx, dy);

    if (e.type !== 'pointercancel' && dist >= 16) {
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const tr = d.r + (horizontal ? 0 : (dy > 0 ? 1 : -1));
      const tc = d.c + (horizontal ? (dx > 0 ? 1 : -1) : 0);
      if (tr >= 0 && tr < SIZE && tc >= 0 && tc < SIZE && !board[tr][tc].lock) {
        selected = null;
        trySwap(d.r, d.c, tr, tc);
        return;
      }
      resetDragInline(d.el);
      resetDragInline(d.targetEl);
      if (tr >= 0 && tr < SIZE && tc >= 0 && tc < SIZE && board[tr][tc].lock) {
        shakeCell(tr, tc);
        SoundFX.invalid();
      }
      return;
    }

    resetDragInline(d.el);
    resetDragInline(d.targetEl);

    if (e.type === 'pointercancel' || dist >= 6) return;

    const r = d.r;
    const c = d.c;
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

  async function animatePairSlide(r1, c1, r2, c2, durationMs = 165) {
    const el1 = getCellEl(r1, c1);
    const el2 = getCellEl(r2, c2);
    if (!el1 || !el2) return;

    const dx = el2.offsetLeft - el1.offsetLeft;
    const dy = el2.offsetTop - el1.offsetTop;

    el1.classList.remove('dragging', 'selected', 'hint');
    el2.classList.remove('dragging', 'selected', 'hint');
    el1.classList.add('swap-anim');
    el2.classList.add('swap-anim');
    void el1.offsetWidth;

    const ease = `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    el1.style.transition = ease;
    el2.style.transition = ease;
    el1.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.06)`;
    el2.style.transform = `translate3d(${-dx}px, ${-dy}px, 0)`;

    await wait(durationMs);
  }

  async function animatePairRevert(r1, c1, r2, c2, durationMs = 175) {
    const el1 = getCellEl(r1, c1);
    const el2 = getCellEl(r2, c2);
    if (!el1 || !el2) return;

    const ease = `transform ${durationMs}ms cubic-bezier(0.34, 1.4, 0.64, 1)`;
    el1.style.transition = ease;
    el2.style.transition = ease;
    el1.style.transform = 'translate3d(0, 0, 0)';
    el2.style.transform = 'translate3d(0, 0, 0)';

    await wait(durationMs);
  }

  async function trySwap(r1, c1, r2, c2) {
    if (busy || !active) return;
    if (board[r1][c1].lock || board[r2][c2].lock) {
      resetDragInline(getCellEl(r1, c1));
      resetDragInline(getCellEl(r2, c2));
      shakeCell(r1, c1);
      shakeCell(r2, c2);
      SoundFX.invalid();
      return;
    }

    busy = true;
    clearTimeout(hintTimer);
    SoundFX.swap();

    await animatePairSlide(r1, c1, r2, c2, 165);
    if (!active) return;

    const temp = board[r1][c1];
    board[r1][c1] = board[r2][c2];
    board[r2][c2] = temp;

    const a = board[r1][c1];
    const b = board[r2][c2];
    if (a.special === 'super' || b.special === 'super') {
      render();
      const targetColor = a.special === 'super' ? b.color : a.color;
      await triggerSuperDrain(r1, c1, r2, c2, targetColor);
      await resolveBoard(2);
      finishTurn();
      return;
    }

    const groups = findMatchGroups();
    if (groups.length === 0) {
      const rev = board[r1][c1];
      board[r1][c1] = board[r2][c2];
      board[r2][c2] = rev;
      SoundFX.invalid();
      await animatePairRevert(r1, c1, r2, c2, 175);
      if (!active) return;
      render();
      shakeCell(r1, c1);
      shakeCell(r2, c2);
      busy = false;
      scheduleHint();
      return;
    }

    render();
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
      await wait(240);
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
            board[writeRow][c].dropRows = writeRow - r;
            board[writeRow][c].fresh = true;
            board[r][c] = null;
          }
          writeRow--;
        }
      }
      for (let r = writeRow; r >= 0; r--) {
        const nc = createCell();
        nc.dropRows = writeRow + 2;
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
    await wait(240);
    await resolveBoard(2);
    finishTurn();
  }

  function shuffleBoard() {
    if (!active || busy) return false;
    hammerMode = false;
    dragState = null;
    if (boardEl) boardEl.classList.remove('hammer-mode');
    selected = null;
    clearHints();
    shuffleColors();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c]) {
          board[r][c].dropRows = 0;
          board[r][c].shuffled = true;
        }
      }
    }
    render();
    SoundFX.shuffleChime();
    scheduleHint();
    return true;
  }

  function wait(ms) { return new Promise((res) => setTimeout(res, ms)); }

  return { init, stop, resume, setHammerMode, shuffleBoard };
})();
