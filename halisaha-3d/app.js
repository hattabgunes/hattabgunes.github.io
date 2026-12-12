// =========================================================
//  HALISAHA 3D — INTERACTIVE ARENA + CHARACTER STUDIO DEMO
// =========================================================

(() => {
  // --- 1. LIVE INTERACTIVE 7v7 PITCH SIMULATION ---
  const canvas = document.getElementById('arenaCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('simScore');
  const clockEl = document.getElementById('simClock');
  const toastEl = document.getElementById('simToast');
  const goalBannerEl = document.getElementById('simGoalBanner');
  const goalSubEl = document.getElementById('simGoalSub');
  const staminaEl = document.getElementById('simStamina');
  const shotBarEl = document.getElementById('simShotBar');
  const modeBadgeEl = document.getElementById('simModeBadge');

  const W = canvas.width;
  const H = canvas.height;
  const PAD_X = 76;
  const PAD_Y = 44;
  const PW = W - PAD_X * 2;
  const PH = H - PAD_Y * 2;
  const GOAL_H = 128;

  let homeScore = 2;
  let awayScore = 1;
  let clockSec = 165;
  let radarView = false;
  let toastTimeout = null;
  let goalFreeze = 0;

  const dustParticles = [];
  const ballTrail = [];

  const ball = {
    x: W * 0.48,
    y: H * 0.5,
    vx: 0,
    vy: 0,
    owner: null
  };

  // 7v7 Formation (Home = Turkey Red, Away = England White)
  const HOME_FORM = [
    { x: 0.05, y: 0.50, role: 'GK', name: 'Ugurcan', num: 1 },
    { x: 0.22, y: 0.28, role: 'DEF', name: 'Ferdi', num: 2 },
    { x: 0.22, y: 0.72, role: 'DEF', name: 'Merih', num: 4 },
    { x: 0.42, y: 0.22, role: 'MID', name: 'Hakan', num: 6 },
    { x: 0.42, y: 0.78, role: 'MID', name: 'Arda', num: 8 },
    { x: 0.60, y: 0.34, role: 'FWD', name: 'Kenan', num: 11 },
    { x: 0.54, y: 0.54, role: 'FWD', name: 'Kaptan', num: 10, isUser: true }
  ];
  const AWAY_FORM = [
    { x: 0.95, y: 0.50, role: 'GK', name: 'Pickford', num: 1 },
    { x: 0.78, y: 0.28, role: 'DEF', name: 'Walker', num: 2 },
    { x: 0.78, y: 0.72, role: 'DEF', name: 'Stones', num: 5 },
    { x: 0.58, y: 0.22, role: 'MID', name: 'Rice', num: 4 },
    { x: 0.58, y: 0.78, role: 'MID', name: 'Bellingham', num: 10 },
    { x: 0.40, y: 0.34, role: 'FWD', name: 'Saka', num: 7 },
    { x: 0.44, y: 0.64, role: 'FWD', name: 'Kane', num: 9 }
  ];

  const players = [];
  function createTeam(form, teamId) {
    form.forEach((slot) => {
      const ax = PAD_X + slot.x * PW;
      const ay = PAD_Y + slot.y * PH;
      players.push({
        team: teamId,
        role: slot.role,
        name: slot.name,
        num: slot.num,
        isUser: !!slot.isUser,
        ax, ay,
        x: ax, y: ay,
        vx: 0, vy: 0,
        slideTimer: 0,
        skillTimer: 0,
        diveTimer: 0,
        diveDir: 0
      });
    });
  }
  createTeam(HOME_FORM, 0);
  createTeam(AWAY_FORM, 1);

  const userPlayer = players.find(p => p.isUser);
  ball.owner = userPlayer;

  function showToast(msg, color = '#facc15') {
    toastEl.textContent = msg;
    toastEl.style.color = color;
    toastEl.style.borderColor = color;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 1550);
  }

  function triggerGoal(scoringTeam, scorerText) {
    if (goalFreeze > 0) return;
    goalFreeze = 2.2;
    if (scoringTeam === 0) homeScore++;
    else awayScore++;
    scoreEl.innerHTML = `${homeScore} &nbsp;-&nbsp; ${awayScore}`;
    goalSubEl.textContent = `${scoringTeam === 0 ? 'Türkiye' : 'İngiltere'} (${scorerText})`;
    goalBannerEl.classList.add('show');
    setTimeout(() => {
      goalBannerEl.classList.remove('show');
      ball.owner = userPlayer;
      ball.vx = 0;
      ball.vy = 0;
      players.forEach(p => { p.x = p.ax; p.y = p.ay; p.slideTimer = 0; p.diveTimer = 0; });
    }, 1850);
  }

  function spawnDust(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      dustParticles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 2.2,
        vy: (Math.random() - 0.5) * 2.2,
        life: 1.0,
        color: Math.random() > 0.45 ? '#38b559' : '#d6c39c'
      });
    }
  }

  function getPassTarget() {
    const carrier = ball.owner && ball.owner.team === 0 ? ball.owner : userPlayer;
    let best = null;
    let bestScore = -9999;
    players.forEach(p => {
      if (p.team !== 0 || p === carrier || p.role === 'GK') return;
      const dx = p.x - carrier.x;
      const dy = p.y - carrier.y;
      const dist = Math.hypot(dx, dy);
      const score = dx * 0.65 - dist * 0.2 + (p.isUser ? 35 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    });
    return best;
  }

  // Interactive Action Buttons
  document.getElementById('btnSimPass').addEventListener('click', () => {
    const carrier = ball.owner || userPlayer;
    const target = getPassTarget();
    if (!target) return;
    ball.owner = null;
    ball.x = carrier.x;
    ball.y = carrier.y;
    const ang = Math.atan2(target.y - carrier.y, target.x - carrier.x);
    ball.vx = Math.cos(ang) * 10.5;
    ball.vy = Math.sin(ang) * 10.5;
    showToast(`HEDEF PAS → #${target.num} ${target.name}`, '#1ef0aa');
  });

  document.getElementById('btnSimShoot').addEventListener('click', () => {
    const shooter = ball.owner && ball.owner.team === 0 ? ball.owner : userPlayer;
    ball.owner = null;
    ball.x = shooter.x;
    ball.y = shooter.y;
    const goalX = PAD_X + PW + 18;
    const goalY = H * 0.5 + (Math.random() - 0.5) * (GOAL_H * 0.72);
    const ang = Math.atan2(goalY - shooter.y, goalX - shooter.x);
    ball.vx = Math.cos(ang) * 16.5;
    ball.vy = Math.sin(ang) * 16.5;
    shotBarEl.style.width = '92%';
    setTimeout(() => (shotBarEl.style.width = '0%'), 420);
    showToast('FALSOLU GÜÇLÜ ŞUT!', '#facc15');
    // Trigger away GK dive
    const awayGk = players.find(p => p.team === 1 && p.role === 'GK');
    if (awayGk) {
      awayGk.diveTimer = 0.6;
      awayGk.diveDir = Math.sign(goalY - awayGk.y) || 1;
    }
  });

  document.getElementById('btnSimTackle').addEventListener('click', () => {
    userPlayer.slideTimer = 0.55;
    spawnDust(userPlayer.x, userPlayer.y, 12);
    ball.owner = userPlayer;
    ball.vx = 0;
    ball.vy = 0;
    showToast('KAYARAK TOP KAPTI! #10 Kaptan', '#fb7185');
  });

  document.getElementById('btnSimSkill').addEventListener('click', () => {
    userPlayer.skillTimer = 0.65;
    staminaEl.style.width = '64%';
    setTimeout(() => (staminaEl.style.width = '88%'), 900);
    showToast('360° RULET ÇALIM!', '#38e8ff');
  });

  document.getElementById('btnSimCam').addEventListener('click', () => {
    radarView = !radarView;
    modeBadgeEl.textContent = radarView
      ? "CANLI SAHA RADARI (MINI-HARİTA GÖRÜNÜMÜ) · 14'LÜ ODA"
      : "ONLINE · 14'LÜ ODA (7v7 - HERKES 1 OYUNCU) · PRO 3. ŞAHIS";
    showToast(radarView ? 'KAMERA: TAKTİK RADAR' : 'KAMERA: PRO STADYUM', '#c084fc');
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (W / rect.width);
    const cy = (e.clientY - rect.top) * (H / rect.height);
    const ang = Math.atan2(cy - ball.y, cx - ball.x);
    ball.owner = null;
    ball.vx = Math.cos(ang) * 12.5;
    ball.vy = Math.sin(ang) * 12.5;
    showToast('TOP YÖNLENDİRİLDİ!', '#1ef0aa');
  });

  // Match clock tick
  setInterval(() => {
    if (goalFreeze <= 0) {
      clockSec = clockSec > 0 ? clockSec - 1 : 180;
      const m = String(Math.floor(clockSec / 60)).padStart(2, '0');
      const s = String(clockSec % 60).padStart(2, '0');
      clockEl.textContent = `${m}:${s}`;
    }
  }, 1000);

  let simTime = 0;
  function updateArena(dt) {
    simTime += dt;
    if (goalFreeze > 0) {
      goalFreeze = Math.max(0, goalFreeze - dt);
      return;
    }

    // Update players gently orbiting formations & chasing ball
    players.forEach((p, idx) => {
      if (p.slideTimer > 0) {
        p.slideTimer = Math.max(0, p.slideTimer - dt);
        p.x += 5.5;
        if (Math.random() < 0.55) spawnDust(p.x - 8, p.y, 2);
      } else if (p.diveTimer > 0) {
        p.diveTimer = Math.max(0, p.diveTimer - dt);
        p.y += p.diveDir * 3.8;
      } else {
        if (p.skillTimer > 0) p.skillTimer = Math.max(0, p.skillTimer - dt);
        const shiftX = (ball.x - W * 0.5) * (p.role === 'GK' ? 0.04 : 0.28);
        const shiftY = (ball.y - H * 0.5) * (p.role === 'GK' ? 0.25 : 0.22);
        const wobbleX = p.role === 'GK' ? 0 : Math.sin(simTime * 1.4 + idx * 1.3) * 26;
        const wobbleY = Math.cos(simTime * 1.7 + idx * 1.1) * (p.role === 'GK' ? 16 : 22);
        let tx = Math.max(PAD_X + 18, Math.min(PAD_X + PW - 18, p.ax + shiftX + wobbleX));
        let ty = Math.max(PAD_Y + 18, Math.min(PAD_Y + PH - 18, p.ay + shiftY + wobbleY));
        if (p.isUser && ball.owner === p) {
          tx = PAD_X + PW * 0.56 + Math.sin(simTime * 1.1) * 90;
          ty = H * 0.5 + Math.cos(simTime * 1.3) * 85;
        }
        p.x += (tx - p.x) * 0.045;
        p.y += (ty - p.y) * 0.045;
      }
    });

    // Update ball
    if (ball.owner) {
      ball.x += (ball.owner.x + (ball.owner.team === 0 ? 15 : -15) - ball.x) * 0.28;
      ball.y += (ball.owner.y - ball.y) * 0.28;
    } else {
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.vx *= 0.978;
      ball.vy *= 0.978;

      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > 7.5) {
        ballTrail.unshift({ x: ball.x, y: ball.y, a: 0.75 });
        if (ballTrail.length > 9) ballTrail.pop();
      }

      // Check goal right (+X)
      if (ball.x > PAD_X + PW + 4 && Math.abs(ball.y - H * 0.5) < GOAL_H * 0.5) {
        triggerGoal(0, '#10 Kaptan');
        return;
      }
      // Bounce walls
      if (ball.x < PAD_X + 8) { ball.x = PAD_X + 8; ball.vx = Math.abs(ball.vx) * 0.75; }
      if (ball.x > PAD_X + PW - 8 && Math.abs(ball.y - H * 0.5) >= GOAL_H * 0.5) {
        ball.x = PAD_X + PW - 8;
        ball.vx = -Math.abs(ball.vx) * 0.75;
        showToast('DİREKTEN DÖNDÜ!', '#fb923c');
      }
      if (ball.y < PAD_Y + 8) { ball.y = PAD_Y + 8; ball.vy = Math.abs(ball.vy) * 0.75; }
      if (ball.y > PAD_Y + PH - 8) { ball.y = PAD_Y + PH - 8; ball.vy = -Math.abs(ball.vy) * 0.75; }

      // Pickup by player
      if (spd < 11.5) {
        for (const p of players) {
          if (Math.hypot(p.x - ball.x, p.y - ball.y) < (p.role === 'GK' ? 24 : 18)) {
            if (p.role === 'GK' && spd > 6.5) {
              ball.vx = (p.team === 0 ? 1 : -1) * 9.5;
              ball.vy = (Math.random() - 0.5) * 6.0;
              showToast(`MÜTHİŞ KURTARIŞ! ${p.name}`, '#38e8ff');
            } else {
              ball.owner = p;
            }
            break;
          }
        }
      }
    }

    // Fade trail & dust
    for (let i = ballTrail.length - 1; i >= 0; i--) {
      ballTrail[i].a -= 0.06;
      if (ballTrail[i].a <= 0) ballTrail.splice(i, 1);
    }
    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const d = dustParticles[i];
      d.x += d.vx;
      d.y += d.vy;
      d.life -= 0.04;
      if (d.life <= 0) dustParticles.splice(i, 1);
    }
  }

  function drawArena() {
    ctx.clearRect(0, 0, W, H);

    // Outer turf
    ctx.fillStyle = radarView ? '#06111a' : '#0f3018';
    ctx.fillRect(0, 0, W, H);

    // Striped pitch
    const stripes = 12;
    const sw = PW / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = radarView
        ? (i % 2 === 0 ? '#0b2b1a' : '#092416')
        : (i % 2 === 0 ? '#1e6b30' : '#195c29');
      ctx.fillRect(PAD_X + i * sw, PAD_Y, sw + 0.5, PH);
    }

    // Pitch white lines
    ctx.strokeStyle = radarView ? 'rgba(30,240,170,0.55)' : 'rgba(248,250,252,0.82)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(PAD_X, PAD_Y, PW, PH);

    // Halfway line & center circle
    ctx.beginPath();
    ctx.moveTo(W * 0.5, PAD_Y);
    ctx.lineTo(W * 0.5, PAD_Y + PH);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, 62, 0, Math.PI * 2);
    ctx.stroke();

    // Penalty boxes
    ctx.strokeRect(PAD_X, H * 0.5 - 115, 132, 230);
    ctx.strokeRect(PAD_X + PW - 132, H * 0.5 - 115, 132, 230);

    // Goals
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(PAD_X - 24, H * 0.5 - GOAL_H * 0.5, 24, GOAL_H);
    ctx.fillRect(PAD_X + PW, H * 0.5 - GOAL_H * 0.5, 24, GOAL_H);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(PAD_X - 24, H * 0.5 - GOAL_H * 0.5, 24, GOAL_H);
    ctx.strokeRect(PAD_X + PW, H * 0.5 - GOAL_H * 0.5, 24, GOAL_H);

    // Pass target-lock beam (Signature feature!)
    const target = getPassTarget();
    if (ball.owner && ball.owner.team === 0 && target) {
      ctx.save();
      ctx.strokeStyle = 'rgba(30, 240, 170, 0.72)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(ball.owner.x, ball.owner.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.restore();

      // Target lock ring under targeted teammate
      const pulse = 20 + Math.sin(simTime * 7) * 3.5;
      ctx.strokeStyle = '#24ff7a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(target.x, target.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Slide dust particles
    dustParticles.forEach(d => {
      ctx.globalAlpha = d.life;
      ctx.fillStyle = d.color;
      ctx.fillRect(d.x - 3, d.y - 3, 6, 6);
    });
    ctx.globalAlpha = 1;

    // Players
    players.forEach(p => {
      if (p.isUser) {
        ctx.strokeStyle = '#38e8ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.skillTimer > 0 ? 22 : 17, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 8, p.slideTimer > 0 ? 18 : 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jersey body
      ctx.fillStyle = p.role === 'GK'
        ? (p.team === 0 ? '#1e8540' : '#eab308')
        : (p.team === 0 ? '#d6171f' : '#f1f5f9');
      ctx.beginPath();
      ctx.arc(p.x, p.y, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.team === 0 ? '#ffffff' : '#1e3a8a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Number
      ctx.fillStyle = p.team === 0 || p.role === 'GK' ? '#ffffff' : '#0f172a';
      ctx.font = 'bold 10px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y + 0.5);

      if (p.isUser || p === target) {
        ctx.fillStyle = p.isUser ? '#fde047' : '#86efac';
        ctx.font = 'bold 11px Inter';
        ctx.fillText(`#${p.num} ${p.name}`, p.x, p.y - 20);
      }
    });

    // Golden shot trail
    ballTrail.forEach((tr, i) => {
      ctx.fillStyle = `rgba(250, 204, 21, ${tr.a * 0.55})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, Math.max(2, 7 - i * 0.6), 0, Math.PI * 2);
      ctx.fill();
    });

    // Ball
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ball.x + 2, ball.y - 1, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  let lastTs = performance.now();
  function arenaLoop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    updateArena(dt);
    drawArena();
    requestAnimationFrame(arenaLoop);
  }
  requestAnimationFrame(arenaLoop);


  // --- 2. INTERACTIVE 3D CHARACTER STUDIO PREVIEW ---
  const stCanvas = document.getElementById('studioCanvas');
  const sctx = stCanvas.getContext('2d');

  const TEAMS = {
    turkiye: { name: 'Türkiye', jersey: '#d6171f', accent: '#ffffff', shorts: '#d6171f', gk: '#1e8540' },
    ingiltere: { name: 'İngiltere', jersey: '#f3f5f8', accent: '#14296b', shorts: '#14296b', gk: '#eab308' },
    brezilya: { name: 'Brezilya', jersey: '#facc15', accent: '#0d8c38', shorts: '#103dad', gk: '#262e38' },
    ispanya: { name: 'İspanya', jersey: '#c21424', accent: '#facc15', shorts: '#142e75', gk: '#2ea6c7' },
    galatasaray: { name: 'Galatasaray', jersey: '#d11a1f', accent: '#facc15', shorts: '#1f1f24', gk: '#1a8f57' },
    fenerbahce: { name: 'Fenerbahçe', jersey: '#facc15', accent: '#0f2461', shorts: '#0f2461', gk: '#38a3d1' },
    besiktas: { name: 'Beşiktaş', jersey: '#1e1e22', accent: '#f5f5f5', shorts: '#1e1e22', gk: '#db5c1a' },
    halisaha_mavi: { name: 'Halı Saha Mavi', jersey: '#1f73eb', accent: '#f2f9ff', shorts: '#142957', gk: '#eb7a14' }
  };

  const ROLE_NAMES = { FWD: 'Forvet (FWD)', MID: 'Orta Saha (MID)', DEF: 'Defans (DEF)', GK: 'Kaleci (GK)' };

  const avatar = {
    name: 'Kaptan',
    num: 10,
    team: 'turkiye',
    role: 'FWD',
    hairStyle: 0,
    bootColor: '#1ad9f2',
    stats: { pace: 6, shooting: 6, passing: 6, stamina: 6 }
  };

  const stOvr = document.getElementById('stOvr');
  const stCardTitle = document.getElementById('stCardTitle');
  const stTeamPill = document.getElementById('stTeamPill');
  const stRemaining = document.getElementById('stRemaining');

  function updateStudioUI() {
    const used = avatar.stats.pace + avatar.stats.shooting + avatar.stats.passing + avatar.stats.stamina;
    const rem = 24 - used;
    stOvr.textContent = String(62 + used);
    stCardTitle.textContent = `#${avatar.num} ${avatar.name} · ${ROLE_NAMES[avatar.role]}`;
    stTeamPill.textContent = TEAMS[avatar.team].name;
    stRemaining.textContent = `Kalan Puan: ${rem}`;
    stRemaining.style.color = rem > 0 ? '#1ef0aa' : '#facc15';

    document.querySelectorAll('.stat-row').forEach(row => {
      const k = row.dataset.stat;
      const v = avatar.stats[k];
      row.querySelector('.st-fill').style.width = `${v * 10}%`;
      row.querySelector('.st-val').textContent = `${v}/10`;
    });
  }

  document.getElementById('stName').addEventListener('input', (e) => {
    avatar.name = e.target.value.trim() || 'Kaptan';
    updateStudioUI();
  });
  document.getElementById('stNum').addEventListener('input', (e) => {
    avatar.num = Math.max(1, Math.min(99, parseInt(e.target.value || '10', 10)));
    updateStudioUI();
  });
  document.getElementById('stTeam').addEventListener('change', (e) => {
    avatar.team = e.target.value;
    updateStudioUI();
  });
  document.getElementById('stRole').addEventListener('change', (e) => {
    avatar.role = e.target.value;
    updateStudioUI();
  });

  document.querySelectorAll('#stHairGroup .opt-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#stHairGroup .opt-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      avatar.hairStyle = parseInt(btn.dataset.hair, 10);
    });
  });

  document.querySelectorAll('#stBootGroup .swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#stBootGroup .swatch-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      avatar.bootColor = btn.dataset.color;
    });
  });

  document.querySelectorAll('.stat-row').forEach(row => {
    const k = row.dataset.stat;
    row.querySelector('.minus').addEventListener('click', () => {
      if (avatar.stats[k] > 2) { avatar.stats[k]--; updateStudioUI(); }
    });
    row.querySelector('.plus').addEventListener('click', () => {
      const used = avatar.stats.pace + avatar.stats.shooting + avatar.stats.passing + avatar.stats.stamina;
      if (avatar.stats[k] < 10 && used < 24) { avatar.stats[k]++; updateStudioUI(); }
    });
  });

  updateStudioUI();

  // Animated stylized low-poly character canvas matching Player.gd
  let stAngle = 0;
  function drawStudio() {
    stAngle += 0.025;
    const sw = stCanvas.width;
    const sh = stCanvas.height;
    sctx.clearRect(0, 0, sw, sh);

    const cx = sw * 0.5;
    const baseY = sh - 54;
    const bob = Math.sin(stAngle * 2) * 3.5;
    const sway = Math.sin(stAngle) * 8;
    const t = TEAMS[avatar.team];
    const jersey = avatar.role === 'GK' ? t.gk : t.jersey;

    // Pedestal neon ring + turf disc
    sctx.fillStyle = 'rgba(30, 240, 170, 0.22)';
    sctx.beginPath();
    sctx.ellipse(cx, baseY + 12, 108, 28, 0, 0, Math.PI * 2);
    sctx.fill();
    sctx.strokeStyle = '#1ef0aa';
    sctx.lineWidth = 3;
    sctx.stroke();

    sctx.fillStyle = '#196630';
    sctx.beginPath();
    sctx.ellipse(cx, baseY + 8, 92, 22, 0, 0, Math.PI * 2);
    sctx.fill();

    // Floating name label
    sctx.fillStyle = '#fde047';
    sctx.font = '700 16px Inter';
    sctx.textAlign = 'center';
    sctx.fillText(`#${avatar.num} ${avatar.name}`, cx + sway * 0.2, 48 + bob);

    // Legs & boots
    const legSwing = Math.sin(stAngle * 2) * 4;
    // Left leg
    sctx.fillStyle = t.accent;
    sctx.fillRect(cx - 28 + sway * 0.3, baseY - 70 + bob + legSwing, 20, 52);
    sctx.fillStyle = avatar.bootColor;
    sctx.fillRect(cx - 30 + sway * 0.3, baseY - 22 + bob + legSwing, 26, 15);
    // Right leg
    sctx.fillStyle = t.accent;
    sctx.fillRect(cx + 8 + sway * 0.3, baseY - 70 + bob - legSwing, 20, 52);
    sctx.fillStyle = avatar.bootColor;
    sctx.fillRect(cx + 6 + sway * 0.3, baseY - 22 + bob - legSwing, 26, 15);

    // Shorts
    sctx.fillStyle = t.shorts;
    sctx.fillRect(cx - 34 + sway * 0.35, baseY - 104 + bob, 68, 36);

    // Arms
    sctx.fillStyle = jersey;
    sctx.fillRect(cx - 56 + sway * 0.4, baseY - 178 + bob - legSwing, 18, 42);
    sctx.fillRect(cx + 38 + sway * 0.4, baseY - 178 + bob + legSwing, 18, 42);
    sctx.fillStyle = '#eab894';
    sctx.fillRect(cx - 55 + sway * 0.4, baseY - 136 + bob - legSwing, 16, 30);
    sctx.fillRect(cx + 39 + sway * 0.4, baseY - 136 + bob + legSwing, 16, 30);

    // Torso (Jersey)
    sctx.fillStyle = jersey;
    sctx.fillRect(cx - 36 + sway * 0.4, baseY - 184 + bob, 72, 82);
    // Chest stripe
    sctx.fillStyle = t.accent;
    sctx.fillRect(cx - 37 + sway * 0.4, baseY - 166 + bob, 74, 16);
    // Jersey number on front
    sctx.fillStyle = jersey === '#f3f5f8' || jersey === '#facc15' ? '#0f172a' : '#ffffff';
    sctx.font = '800 26px Chakra Petch';
    sctx.fillText(String(avatar.num), cx + sway * 0.4, baseY - 122 + bob);

    // Head
    const hx = cx + sway * 0.45;
    const hy = baseY - 242 + bob;
    sctx.fillStyle = '#eab894';
    sctx.fillRect(hx - 26, hy, 52, 54);

    // Eyes
    sctx.fillStyle = '#111827';
    sctx.fillRect(hx - 14, hy + 22, 7, 7);
    sctx.fillRect(hx + 7, hy + 22, 7, 7);

    // Hair Styles (0..4 matching Player.gd)
    sctx.fillStyle = '#1f1612';
    if (avatar.hairStyle === 0) {
      sctx.fillRect(hx - 28, hy - 10, 56, 20);
    } else if (avatar.hairStyle === 1) {
      sctx.beginPath();
      sctx.arc(hx, hy - 4, 34, Math.PI, Math.PI * 2);
      sctx.arc(hx - 18, hy + 2, 16, 0, Math.PI * 2);
      sctx.arc(hx + 18, hy + 2, 16, 0, Math.PI * 2);
      sctx.fill();
    } else if (avatar.hairStyle === 2) {
      sctx.fillRect(hx - 8, hy - 26, 16, 30);
    } else if (avatar.hairStyle === 3) {
      sctx.fillRect(hx - 28, hy - 10, 56, 20);
      sctx.fillRect(hx - 30, hy + 6, 10, 38);
      sctx.fillRect(hx + 20, hy + 6, 10, 38);
    }

    requestAnimationFrame(drawStudio);
  }
  requestAnimationFrame(drawStudio);
})();
