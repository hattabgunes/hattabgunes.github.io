/**
 * "Anka Ultra Aslan" formu icin 10.500 parcacikli 3D Saha Kalkmis Kukreyen Aslan silueti.
 * Ikonik arma/heykel durusu: arka bacaklar uzerinde dikelmis govde, one uzanmis pence kollar,
 * acik ceneli kukreyen aslan basi, dalgali yele ve S-kivrimli puskullu kuyruk.
 */

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function generateLionParticles(totalCount = 10500) {
  const positions = new Float32Array(totalCount * 3);
  // x: faz, y: kopma/akis egilimi, z: nokta boyutu carpani, w: altin-mavi vurgu (0..1)
  const seeds = new Float32Array(totalCount * 4);

  let idx = 0;

  function addPoint(x, y, z, drift = 0.18, sizeScale = 1.0, accent = 0.25) {
    if (idx >= totalCount) return;
    const i3 = idx * 3;
    const i4 = idx * 4;

    // Kamera merkezine (0, 0.14) kesilmeden sigmasi icin dengeli olcek ve kaydirma
    positions[i3] = x * 0.88 - 0.04;
    positions[i3 + 1] = y * 0.88 + 0.16;
    positions[i3 + 2] = z * 0.88;

    seeds[i4] = Math.random() * Math.PI * 2;
    seeds[i4 + 1] = drift;
    seeds[i4 + 2] = sizeScale;
    seeds[i4 + 3] = accent;
    idx++;
  }

  function sphereSize(base = 1.0) {
    const r = Math.random();
    if (r < 0.14) return base * randRange(1.35, 1.85);
    if (r < 0.56) return base * randRange(0.88, 1.28);
    return base * randRange(0.42, 0.78);
  }

  // Iki 3D nokta arasinda kasli silindir/kapsul hacmi (yuzeye yakin yogunlukla net siluet)
  function addLimbSegment(ax, ay, az, bx, by, bz, rStart, rEnd, count, opts = {}) {
    const {
      drift = 0.14,
      sizeBase = 0.92,
      accent = 0.35,
      zFlatten = 0.88,
    } = opts;

    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const cx = ax + (bx - ax) * t;
      const cy = ay + (by - ay) * t;
      const cz = az + (bz - az) * t;

      const rMax = rStart + (rEnd - rStart) * t;
      // %74 kabuga yakin -> dis siluet keskin okunur
      const radial = (Math.random() < 0.74 ? randRange(0.72, 1.0) : randRange(0.25, 0.72)) * rMax;
      const ang = Math.random() * Math.PI * 2;

      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const px = cx + nx * Math.cos(ang) * radial;
      const py = cy + ny * Math.cos(ang) * radial;
      const pz = cz + Math.sin(ang) * radial * zFlatten;

      addPoint(px, py, pz, drift, sphereSize(sizeBase), accent);
    }
  }

  // Bir pençe ve 4 açık tırnak parmağı üret
  function addPaw(px, py, pz, dirX, dirY, scale, count) {
    const padCount = Math.floor(count * 0.45);
    addLimbSegment(
      px, py, pz,
      px + dirX * 0.10 * scale, py + dirY * 0.10 * scale, pz,
      0.072 * scale, 0.068 * scale, padCount,
      { drift: 0.1, sizeBase: 0.8, accent: 0.75 }
    );

    const clawAngles = [0.52, 0.18, -0.16, -0.50];
    const perClaw = Math.floor((count - padCount) / clawAngles.length);
    const baseAngle = Math.atan2(dirY, dirX);

    for (const offsetAng of clawAngles) {
      const a = baseAngle + offsetAng;
      const len = 0.15 * scale;
      addLimbSegment(
        px + dirX * 0.07 * scale,
        py + dirY * 0.07 * scale,
        pz + (Math.random() - 0.5) * 0.03,
        px + Math.cos(a) * (0.07 + len),
        py + Math.sin(a) * (0.07 + len),
        pz,
        0.025 * scale,
        0.009 * scale,
        perClaw,
        { drift: 0.08, sizeBase: 0.62, accent: 0.92 }
      );
    }
  }

  // 1. SAHA KALKMIS ANA GOVDE (Kalcadan bel ve gogse dikelmis govde ~2200 nokta)
  addLimbSegment(-0.34, -0.52, 0.0, -0.10, -0.05, 0.0, 0.25, 0.21, 950, {
    drift: 0.16, sizeBase: 1.0, accent: 0.3,
  });
  addLimbSegment(-0.10, -0.05, 0.0, 0.18, 0.52, 0.0, 0.23, 0.30, 1250, {
    drift: 0.16, sizeBase: 1.05, accent: 0.45,
  });

  // 2. ARKA BACAKLAR (Yere basan ve destek veren guclu arka bacaklar ~1550 nokta)
  // Sag/on arka bacak (hafif one hamleli basan bacak)
  addLimbSegment(-0.28, -0.54, 0.09, -0.02, -0.86, 0.09, 0.17, 0.115, 420, {
    drift: 0.14, sizeBase: 0.92, accent: 0.35,
  });
  addLimbSegment(-0.02, -0.86, 0.09, -0.10, -1.16, 0.09, 0.10, 0.068, 280, {
    drift: 0.14, sizeBase: 0.85, accent: 0.45,
  });
  addPaw(-0.10, -1.16, 0.09, 1.0, -0.12, 0.95, 160);

  // Sol/arka bacak (geriye kuvvet veren destek bacagi)
  addLimbSegment(-0.40, -0.56, -0.10, -0.58, -0.90, -0.10, 0.165, 0.11, 360, {
    drift: 0.18, sizeBase: 0.88, accent: 0.3,
  });
  addLimbSegment(-0.58, -0.90, -0.10, -0.52, -1.18, -0.10, 0.095, 0.065, 220, {
    drift: 0.18, sizeBase: 0.82, accent: 0.4,
  });
  addPaw(-0.52, -1.18, -0.10, 0.95, -0.1, 0.9, 130);

  // 3. SAHA KALKMIS ONE UZANAN ON KOLLAR VE PENCELER (~1600 nokta)
  // Ust/on sag kol (yukari dogru saldiri/saha kalkis durusu)
  addLimbSegment(0.24, 0.46, 0.10, 0.56, 0.72, 0.10, 0.145, 0.10, 360, {
    drift: 0.13, sizeBase: 0.92, accent: 0.55,
  });
  addLimbSegment(0.56, 0.72, 0.10, 0.84, 0.66, 0.08, 0.10, 0.072, 260, {
    drift: 0.12, sizeBase: 0.84, accent: 0.7,
  });
  addPaw(0.84, 0.66, 0.08, 0.92, -0.35, 1.08, 230);

  // Alt/sol kol (orta yukseklikte one uzanmis ikinci pence)
  addLimbSegment(0.20, 0.32, -0.12, 0.52, 0.30, -0.12, 0.135, 0.092, 320, {
    drift: 0.15, sizeBase: 0.88, accent: 0.45,
  });
  addLimbSegment(0.52, 0.30, -0.12, 0.78, 0.18, -0.10, 0.09, 0.066, 220, {
    drift: 0.14, sizeBase: 0.80, accent: 0.6,
  });
  addPaw(0.78, 0.18, -0.10, 0.9, -0.42, 0.98, 210);

  // 4. PROFILDE KUKREYEN ASLAN BASI, ACIK CENE & KULAK (~1350 nokta)
  const headX = 0.24;
  const headY = 0.88;
  // Kafatasi
  for (let i = 0; i < 520; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.acos(2 * Math.random() - 1);
    const fill = Math.random() < 0.75 ? randRange(0.78, 1.0) : randRange(0.4, 0.78);
    const x = headX + Math.sin(v) * Math.cos(u) * 0.23 * fill;
    const y = headY + Math.cos(v) * 0.21 * fill;
    const z = Math.sin(v) * Math.sin(u) * 0.20 * fill;
    addPoint(x, y, z, 0.10, sphereSize(0.92), 0.55);
  }
  // Ust namlu & burun (saga one uzanan profil)
  addLimbSegment(headX + 0.12, headY + 0.02, 0.0, headX + 0.39, headY - 0.04, 0.0, 0.115, 0.075, 290, {
    drift: 0.08, sizeBase: 0.85, accent: 0.82,
  });
  // Acik kukreyen alt cene (asagi ve one acili)
  addLimbSegment(headX + 0.08, headY - 0.12, 0.0, headX + 0.33, headY - 0.25, 0.0, 0.082, 0.045, 210, {
    drift: 0.09, sizeBase: 0.8, accent: 0.88,
  });
  // Dik kulak
  addLimbSegment(headX - 0.07, headY + 0.16, 0.04, headX - 0.12, headY + 0.30, 0.05, 0.055, 0.018, 110, {
    drift: 0.10, sizeBase: 0.72, accent: 0.7,
  });
  // Parlayan aslan gozu (sag & sol)
  for (let i = 0; i < 80; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    addPoint(
      headX + 0.14 + (Math.random() - 0.5) * 0.04,
      headY + 0.07 + (Math.random() - 0.5) * 0.025,
      side * 0.11 + (Math.random() - 0.5) * 0.02,
      0.04,
      1.35,
      1.0
    );
  }

  // 5. GERIYE VE OMUZLARA DALGALANAN GUR ASLAN YELESI (~2100 nokta)
  // Bas cevresinden ense, sirt ve gogse dokulen sivri yele tutamlari
  const maneCount = 2100;
  for (let i = 0; i < maneCount; i++) {
    // Yele agirlikli olarak basin arkasindan (sol) sirtina ve altindan gogse akar
    const u = Math.random();
    const angle = randRange(Math.PI * 0.42, Math.PI * 1.95); // Ustten arkaya ve gogus altina
    const spike = Math.pow(Math.abs(Math.cos(angle * 7.5)), 0.8) * 0.16;
    const baseLen = 0.24 + Math.max(0, -Math.cos(angle)) * 0.28 + spike;
    const t = Math.pow(u, 0.7);
    const r = 0.17 + baseLen * t;

    const x = headX + Math.cos(angle) * r - t * 0.12;
    const y = headY - 0.08 + Math.sin(angle) * r * 1.08 - t * 0.18;
    const z = (Math.random() - 0.5) * (0.44 - t * 0.12);

    addPoint(x, y, z, 0.24 + t * 0.52, sphereSize(0.95 - t * 0.22), 0.48 + t * 0.52);
  }

  // 6. S-KIVRIMLI YUKSELEN PÜSKÜLLÜ ASLAN KUYRUĞU (~820 nokta)
  const tailShaftCount = 540;
  for (let i = 0; i < tailShaftCount; i++) {
    const t = Math.random(); // 0: kalca, 1: kuyruk ucu
    // Kalcadan (-0.42, -0.50) cikip geriye S cizerek (-0.95, +0.45) yukselir
    const x = -0.40 - t * 0.55 - Math.sin(t * Math.PI * 1.45) * 0.18;
    const y = -0.50 + Math.pow(t, 0.85) * 0.96 + Math.sin(t * Math.PI * 2.0) * 0.12;
    const z = (Math.random() - 0.5) * 0.08;

    const r = 0.042 - t * 0.015;
    const ang = Math.random() * Math.PI * 2;
    addPoint(
      x + Math.cos(ang) * r,
      y + Math.sin(ang) * r,
      z + Math.sin(ang) * r,
      0.16 + t * 0.22,
      sphereSize(0.75),
      0.5 + t * 0.35
    );
  }
  // Kuyruk ucundaki gür püskül (t ≈ 1: x=-0.92, y=+0.48 civari)
  addLimbSegment(-0.92, 0.45, 0.0, -0.78, 0.64, 0.0, 0.04, 0.125, 280, {
    drift: 0.26, sizeBase: 0.9, accent: 0.92,
  });

  // 7. SAHA KALKIS ENERJISI: ZEMIN HALESI & ETRAFTA UCUSAN ATOM KIVILCIMLARI (Kalan ~850 nokta)
  while (idx < totalCount) {
    if (Math.random() < 0.35) {
      // Pençelerin altinda hafif mavi enerji zemini
      const a = Math.random() * Math.PI * 2;
      const r = randRange(0.1, 0.85);
      addPoint(
        -0.28 + Math.cos(a) * r,
        -1.22 + (Math.random() - 0.5) * 0.05,
        Math.sin(a) * r * 0.45,
        0.55,
        randRange(0.32, 0.68),
        0.75
      );
    } else {
      // Mevcut govde noktalarindan etrafa sacilan ince atomik toz
      const refIdx = Math.floor(Math.random() * Math.max(1, idx * 0.92)) * 3;
      const bx = positions[refIdx] || 0;
      const by = positions[refIdx + 1] || 0;
      const bz = positions[refIdx + 2] || 0;
      const dist = Math.pow(Math.random(), 1.9) * 0.75 + 0.04;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      addPoint(
        bx + Math.sin(ph) * Math.cos(th) * dist,
        by + Math.cos(ph) * dist,
        bz + Math.sin(ph) * Math.sin(th) * dist * 0.6,
        randRange(0.7, 1.3),
        randRange(0.24, 0.55),
        randRange(0.5, 1.0)
      );
    }
  }

  return {
    count: totalCount,
    positions,
    seeds,
  };
}
