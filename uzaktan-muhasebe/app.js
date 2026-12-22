(() => {
  const portalOverlay = document.getElementById('portalOverlay');
  const portalCanvas = document.getElementById('portalCanvas');
  const portalCard3d = document.getElementById('portalCard3d');
  const enterShowcaseBtn = document.getElementById('enterShowcaseBtn');
  const replayPortalBtn = document.getElementById('replayPortalBtn');
  const bgAmbientCanvas = document.getElementById('bgAmbientCanvas');

  /* =========================================================
     1. 3D UÇAN SAYILAR, İŞLEMLER & MUHASEBE TERİMLERİ MOTORU
     ========================================================= */
  const TOKENS = [
    { text: '18.500 ₺', color: '#10b981', size: 28 },
    { text: 'KDV %20', color: '#38bdf8', size: 24 },
    { text: '+ 4.900 ₺', color: '#6ee7b7', size: 25 },
    { text: 'BORDRO', color: '#f59e0b', size: 26 },
    { text: '× 1,15', color: '#a78bfa', size: 24 },
    { text: 'SGK', color: '#38bdf8', size: 28 },
    { text: 'MİZAN', color: '#fbbf24', size: 24 },
    { text: '− %14', color: '#f87171', size: 25 },
    { text: 'MUHTASAR', color: '#38bdf8', size: 22 },
    { text: '35.000 ₺', color: '#10b981', size: 30 },
    { text: 'BRÜT → NET', color: '#6ee7b7', size: 22 },
    { text: 'BORCU YOKTUR', color: '#fcd34d', size: 21 },
    { text: '÷ 12 AY', color: '#c4b5fd', size: 23 },
    { text: '2026', color: '#38bdf8', size: 32 },
    { text: '= 25.021 ₺', color: '#34d399', size: 26 },
    { text: 'E-DEFTER', color: '#7dd3fc', size: 22 },
    { text: 'LUCA / ZİRVE', color: '#fbbf24', size: 21 },
    { text: 'BİLANÇO', color: '#10b981', size: 24 },
    { text: '%0,759', color: '#a78bfa', size: 24 },
    { text: 'PostgreSQL', color: '#38bdf8', size: 22 }
  ];

  let warpSpeed = 1;
  let portalActive = true;

  function init3DFlyingNumbers(canvas, count, isBackground = false) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: count }, (_, i) => spawnParticle(i, true));

    function spawnParticle(index, randomDepth = false) {
      const token = TOKENS[index % TOKENS.length];
      return {
        x: (Math.random() - 0.5) * width * 1.9,
        y: (Math.random() - 0.5) * height * 1.9,
        z: randomDepth ? Math.random() * 1400 + 80 : 1450,
        rot: (Math.random() - 0.5) * 0.35,
        speed: (isBackground ? 1.8 : 4.2) + Math.random() * (isBackground ? 1.6 : 4.5),
        token
      };
    }

    function frame() {
      ctx.clearRect(0, 0, width, height);
      const focal = Math.min(width, height) * 0.82;
      const cx = width / 2;
      const cy = height / 2;
      const speedMult = isBackground ? 1 : warpSpeed;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.z -= p.speed * speedMult;

        if (p.z <= 25) {
          particles[i] = spawnParticle(i + Math.floor(Math.random() * 7), false);
          continue;
        }

        const scale = focal / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;

        if (sx < -200 || sx > width + 200 || sy < -150 || sy > height + 150) {
          continue;
        }

        const depthRatio = Math.max(0, Math.min(1, 1 - p.z / 1450));
        const alpha = (isBackground ? 0.38 : 0.92) * Math.sin(depthRatio * Math.PI);
        const fontSize = Math.max(10, Math.min(72, p.token.size * scale * 0.95));

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(p.rot * (1 - depthRatio * 0.6));
        ctx.globalAlpha = Math.max(0.05, alpha);
        ctx.font = `700 ${fontSize.toFixed(1)}px "Fira Code", "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (!isBackground && depthRatio > 0.45) {
          ctx.shadowColor = p.token.color;
          ctx.shadowBlur = 14 * depthRatio;
        }
        ctx.fillStyle = p.token.color;
        ctx.fillText(p.token.text, 0, 0);
        ctx.restore();
      }

      if (!isBackground && !portalActive) {
        return;
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  init3DFlyingNumbers(portalCanvas, window.innerWidth < 640 ? 44 : 78, false);
  init3DFlyingNumbers(bgAmbientCanvas, window.innerWidth < 640 ? 18 : 30, true);

  /* 3D Kart Fare / Dokunmatik Eğim Efekti */
  portalOverlay.addEventListener('mousemove', (e) => {
    if (!portalActive) return;
    const xRatio = (e.clientX / window.innerWidth - 0.5) * 14;
    const yRatio = (e.clientY / window.innerHeight - 0.5) * -14;
    portalCard3d.style.transform = `rotateY(${xRatio}deg) rotateX(${yRatio}deg)`;
  });

  portalOverlay.addEventListener('mouseleave', () => {
    portalCard3d.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });

  /* İçeri Gir Butonu: Hızlı 3D Warp Geçişi */
  enterShowcaseBtn.addEventListener('click', () => {
    warpSpeed = 14;
    enterShowcaseBtn.disabled = true;
    setTimeout(() => {
      portalOverlay.classList.add('hidden');
      document.body.classList.remove('portal-locked');
      portalActive = false;
      warpSpeed = 1;
      enterShowcaseBtn.disabled = false;
    }, 450);
  });

  /* 3D Girişi Tekrar İzle */
  replayPortalBtn.addEventListener('click', () => {
    portalActive = true;
    warpSpeed = 1;
    portalOverlay.classList.remove('hidden');
    document.body.classList.add('portal-locked');
    init3DFlyingNumbers(portalCanvas, window.innerWidth < 640 ? 44 : 78, false);
  });

  /* =========================================================
     2. CANLI İNTERAKTİF MİMARİ SİMÜLATÖRÜ
     ========================================================= */
  const simPayrollBtn = document.getElementById('simPayrollBtn');
  const simBorcuBtn = document.getElementById('simBorcuBtn');
  const simTerminalBody = document.getElementById('simTerminalBody');
  const nodes = [
    document.getElementById('nodeMobile'),
    document.getElementById('nodeBackend'),
    document.getElementById('nodeDb'),
    document.getElementById('nodeAgent')
  ];
  const connectors = [
    document.getElementById('conn1'),
    document.getElementById('conn2'),
    document.getElementById('conn3')
  ];

  let simTimers = [];

  function resetPipeline() {
    simTimers.forEach((t) => clearTimeout(t));
    simTimers = [];
    nodes.forEach((n, i) => {
      n.classList.remove('active');
      n.querySelector('.node-status').textContent = i === 2 ? 'Hazır (8 Tablo)' : 'Beklemede';
    });
    connectors.forEach((c) => c.classList.remove('flowing'));
  }

  function runSimulation(type) {
    resetPipeline();
    simTerminalBody.innerHTML = '';

    const steps =
      type === 'payroll'
        ? [
            {
              node: 0,
              conn: 0,
              status: 'Komut Gönderildi',
              log: '> [Mobil] "Aralık 2026 Bordrolarını Üret" isteği gönderildi.',
              cls: 'info'
            },
            {
              node: 1,
              conn: 1,
              status: 'PDF Üretiliyor',
              log: '> [Backend] Taslak Brüt->Net hesaplandı ve PDF oluşturuldu.',
              cls: ''
            },
            {
              node: 2,
              conn: 2,
              status: 'Kaydedildi',
              log: '> [PostgreSQL] payroll_runs & documents tablolarına işlendi.',
              cls: 'ok'
            },
            {
              node: 3,
              conn: null,
              status: 'Arşivlendi',
              log: '> [PC Ajanı] Muhasebe_Arsiv/Ornek_Firma/2026/12-Aralik/Bordrolar/bordro.pdf kaydedildi.',
              cls: 'ok'
            }
          ]
        : [
            {
              node: 0,
              conn: 0,
              status: 'Talep Açıldı',
              log: '> [Mobil] "Borcu Yoktur Belgesi" talebi başlatıldı.',
              cls: 'info'
            },
            {
              node: 1,
              conn: 1,
              status: 'Sınıflandırıldı',
              log: '> [Backend] Belge türü "Borcu_Yoktur" olarak etiketlendi.',
              cls: ''
            },
            {
              node: 2,
              conn: 2,
              status: 'Kayıt İşlendi',
              log: '> [PostgreSQL] client_requests durumu "tamamlandi" olarak güncellendi.',
              cls: 'ok'
            },
            {
              node: 3,
              conn: null,
              status: 'Klasörlendi',
              log: '> [PC Ajanı] Gelen_Evraklar -> Muhasebe_Arsiv/.../Borcu_Yoktur/belge.pdf taşındı.',
              cls: 'ok'
            }
          ];

    steps.forEach((step, idx) => {
      const timer = setTimeout(() => {
        nodes[step.node].classList.add('active');
        nodes[step.node].querySelector('.node-status').textContent = step.status;
        if (step.conn !== null) {
          connectors[step.conn].classList.add('flowing');
        }
        const line = document.createElement('div');
        line.className = `term-line ${step.cls}`;
        line.textContent = step.log;
        simTerminalBody.appendChild(line);
      }, idx * 650);
      simTimers.push(timer);
    });
  }

  simPayrollBtn.addEventListener('click', () => {
    simPayrollBtn.classList.add('active');
    simBorcuBtn.classList.remove('active');
    runSimulation('payroll');
  });

  simBorcuBtn.addEventListener('click', () => {
    simBorcuBtn.classList.add('active');
    simPayrollBtn.classList.remove('active');
    runSimulation('borcu');
  });

  /* =========================================================
     3. TASLAK BRÜT -> NET BORDRO HESAPLAYICI
     ========================================================= */
  const grossRange = document.getElementById('grossRange');
  const grossDisplay = document.getElementById('grossDisplay');
  const valSgk = document.getElementById('valSgk');
  const valUnemployment = document.getElementById('valUnemployment');
  const valIncomeTax = document.getElementById('valIncomeTax');
  const valStamp = document.getElementById('valStamp');
  const valNet = document.getElementById('valNet');

  const fmt = (n) =>
    n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';

  function updatePayrollCalc() {
    const gross = Number(grossRange.value);
    const sgk = gross * 0.14;
    const unemployment = gross * 0.01;
    const taxBase = gross - sgk - unemployment;
    const incomeTax = taxBase * 0.15;
    const stamp = gross * 0.00759;
    const net = gross - sgk - unemployment - incomeTax - stamp;

    grossDisplay.textContent = gross.toLocaleString('tr-TR') + ' ₺';
    valSgk.textContent = fmt(sgk);
    valUnemployment.textContent = fmt(unemployment);
    valIncomeTax.textContent = fmt(incomeTax);
    valStamp.textContent = fmt(stamp);
    valNet.textContent = fmt(net);
  }

  grossRange.addEventListener('input', updatePayrollCalc);
  updatePayrollCalc();

  /* =========================================================
     4. E-POSTA KOPYALAMA & TOAST
     ========================================================= */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const toastMsg = document.getElementById('toastMsg');

  function showToast(msg) {
    toastMsg.textContent = msg;
    toastMsg.classList.add('show');
    setTimeout(() => toastMsg.classList.remove('show'), 2600);
  }

  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`E-posta adresi kopyalandı: ${email}`);
    } catch {
      showToast(`E-posta: ${email}`);
    }
  });
})();
