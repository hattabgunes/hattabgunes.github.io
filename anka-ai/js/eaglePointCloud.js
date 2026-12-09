/**
 * "Anka Kartal" formu icin 10.500 parcacikli 3D Kanatlari Acik Kartal silueti.
 * Insan ve Aslan suretleriyle ayni nokta sayisini kullanarak GPU uzerinde morph gecisi saglar.
 */

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function generateEagleParticles(totalCount = 10500) {
  const positions = new Float32Array(totalCount * 3);
  // x: faz, y: kopma/akis egilimi, z: nokta boyutu carpani, w: parlak gümüş-mavi tüy vurgusu (0..1)
  const seeds = new Float32Array(totalCount * 4);

  let idx = 0;

  function addPoint(x, y, z, drift = 0.16, sizeScale = 1.0, accent = 0.3) {
    if (idx >= totalCount) return;
    const i3 = idx * 3;
    const i4 = idx * 4;

    positions[i3] = x;
    positions[i3 + 1] = y + 0.12;
    positions[i3 + 2] = z;

    seeds[i4] = Math.random() * Math.PI * 2;
    seeds[i4 + 1] = drift;
    seeds[i4 + 2] = sizeScale;
    seeds[i4 + 3] = accent;
    idx++;
  }

  function sphereSize(base = 1.0) {
    const r = Math.random();
    if (r < 0.13) return base * randRange(1.32, 1.80);
    if (r < 0.56) return base * randRange(0.86, 1.24);
    return base * randRange(0.42, 0.78);
  }

  function addLimbSegment(ax, ay, az, bx, by, bz, rStart, rEnd, count, opts = {}) {
    const { drift = 0.14, sizeBase = 0.9, accent = 0.4, zFlatten = 0.8 } = opts;
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const cx = ax + (bx - ax) * t;
      const cy = ay + (by - ay) * t;
      const cz = az + (bz - az) * t;

      const rMax = rStart + (rEnd - rStart) * t;
      const radial = (Math.random() < 0.74 ? randRange(0.7, 1.0) : randRange(0.25, 0.7)) * rMax;
      const ang = Math.random() * Math.PI * 2;

      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      addPoint(
        cx + nx * Math.cos(ang) * radial,
        cy + ny * Math.cos(ang) * radial,
        cz + Math.sin(ang) * radial * zFlatten,
        drift,
        sphereSize(sizeBase),
        accent
      );
    }
  }

  // 1. KARTAL GOVDESI VE GOGSU (~1550 nokta)
  for (let i = 0; i < 1550; i++) {
    const t = Math.random(); // 0: ust gogus, 1: alt kuyruk koku
    const y = 0.34 - t * 0.84; // +0.34 -> -0.50
    const profile = Math.sin(t * Math.PI * 0.85 + 0.25);
    const rx = (0.14 + profile * 0.14) * (Math.random() < 0.74 ? randRange(0.75, 1.0) : randRange(0.3, 0.75));
    const rz = (0.13 + profile * 0.12) * (Math.random() < 0.74 ? randRange(0.75, 1.0) : randRange(0.3, 0.75));
    const ang = Math.random() * Math.PI * 2;

    addPoint(
      Math.cos(ang) * rx,
      y,
      Math.sin(ang) * rz + 0.04,
      0.12 + t * 0.1,
      sphereSize(0.95),
      0.35 + (1 - t) * 0.35
    );
  }

  // 2. BOYUN, BAS VE KANCALI KARTAL GAGASI (~950 nokta)
  // Boyun & Bas (beyaz/parlak gümüş bas estetiği!)
  addLimbSegment(0.0, 0.28, 0.04, 0.03, 0.56, 0.08, 0.15, 0.115, 420, {
    drift: 0.10, sizeBase: 0.92, accent: 0.92,
  });
  for (let i = 0; i < 290; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.acos(2 * Math.random() - 1);
    const fill = Math.random() < 0.75 ? randRange(0.75, 1.0) : randRange(0.4, 0.75);
    addPoint(
      0.04 + Math.sin(v) * Math.cos(u) * 0.135 * fill,
      0.62 + Math.cos(v) * 0.12 * fill,
      0.10 + Math.sin(v) * Math.sin(u) * 0.125 * fill,
      0.08,
      sphereSize(0.90),
      0.96
    );
  }
  // Keskin kancali kartal gagasi (saga-one dogru uzanip ucu asagi kivrilir)
  for (let i = 0; i < 180; i++) {
    const t = Math.random(); // 0: gaga koku, 1: sivri kanca ucu
    const bx = 0.14 + t * 0.19;
    const by = 0.63 - Math.pow(t, 2.2) * 0.11;
    const r = 0.052 * (1.0 - t * 0.85);
    const ang = Math.random() * Math.PI * 2;
    addPoint(bx, by + Math.sin(ang) * r, 0.10 + Math.cos(ang) * r, 0.06, sphereSize(0.78), 1.0);
  }
  // Keskin kartal gozu
  for (let i = 0; i < 60; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    addPoint(0.11 + (Math.random() - 0.5) * 0.025, 0.65 + (Math.random() - 0.5) * 0.02, 0.10 + side * 0.085, 0.04, 1.35, 1.0);
  }

  // 3. DEV KANATLAR & YELPAZE UCUS TUYLERI (~5700 nokta -> her kanat ~2850 nokta)
  const perWing = 2850;
  for (const side of [-1, 1]) {
    // Ana kanat kemigi / ust kavisli kanat kolu
    for (let i = 0; i < Math.floor(perWing * 0.58); i++) {
      const s = Math.random(); // 0: omuz (0.16), 1: kanat dis ucu (1.62)
      const x = side * (0.14 + s * 1.48);
      // Kanat yukari dogru kavislenir, uca dogru hafif yumusar
      const upperY = 0.24 + Math.sin(s * Math.PI * 0.72) * 0.68 + s * 0.16;
      const chordHeight = (0.58 - Math.pow(s, 1.4) * 0.34); // kanat derinligi
      const v = Math.pow(Math.random(), 1.15); // ust kenar daha yogun

      const y = upperY - v * chordHeight;
      // Kanat geriye (z < 0) hafif kavisli, uclar yukari/geriye
      const z = 0.02 - Math.sin(s * Math.PI * 0.6) * 0.18 + (Math.random() - 0.5) * (0.14 - s * 0.06);

      addPoint(x, y, z, 0.12 + s * 0.22 + v * 0.14, sphereSize(0.95 - s * 0.18), 0.35 + s * 0.55);
    }

    // Kanat ucundaki 8 adet ayrik yelpaze ucus tuyu (primary feathers)
    const numPrimaries = 8;
    const perFeather = Math.floor((perWing * 0.42) / numPrimaries);
    for (let f = 0; f < numPrimaries; f++) {
      const k = f / (numPrimaries - 1); // 0: en ust uc tuy, 1: alt arka tuy
      const baseX = side * (1.42 - k * 0.42);
      const baseY = 0.76 - k * 0.52;
      const tipX = side * (1.88 - k * 0.44);
      const tipY = 0.92 - k * 0.76;

      addLimbSegment(
        baseX, baseY, -0.10,
        tipX, tipY, -0.16 + k * 0.06,
        0.042, 0.012, perFeather,
        { drift: 0.18 + k * 0.1, sizeBase: 0.74, accent: 0.78 + (1 - k) * 0.2, zFlatten: 0.45 }
      );
    }
  }

  // 4. YELPAZE KARTAL KUYRUGU (~1150 nokta - 7 acik kuyruk tuyu)
  const tailFeathers = 7;
  const perTail = Math.floor(1150 / tailFeathers);
  for (let f = 0; f < tailFeathers; f++) {
    const k = (f / (tailFeathers - 1)) * 2 - 1; // -1 .. +1
    const baseX = k * 0.09;
    const baseY = -0.44;
    const tipX = k * 0.46;
    const tipY = -1.04 + Math.abs(k) * 0.12;
    addLimbSegment(baseX, baseY, -0.02, tipX, tipY, -0.08, 0.048, 0.022, perTail, {
      drift: 0.16, sizeBase: 0.82, accent: 0.88, zFlatten: 0.45,
    });
  }

  // 5. KAVRAYICI KARTAL PENCELERI (~450 nokta)
  for (const side of [-1, 1]) {
    addLimbSegment(side * 0.10, -0.26, 0.10, side * 0.19, -0.46, 0.22, 0.045, 0.025, 110, {
      drift: 0.1, sizeBase: 0.8, accent: 0.95,
    });
    // 3 keskin pence tirnagi
    for (const dx of [-0.05, 0.0, 0.05]) {
      addLimbSegment(
        side * 0.19, -0.46, 0.22,
        side * 0.21 + dx, -0.58, 0.28,
        0.018, 0.006, 38,
        { drift: 0.08, sizeBase: 0.65, accent: 1.0 }
      );
    }
  }

  // 6. KANAT VE KUYRUK CEVRESINDE SUZULEN ATOMIK RÜZGAR TOZLARI (Kalan noktalar)
  while (idx < totalCount) {
    const refIdx = Math.floor(Math.random() * Math.max(1, idx * 0.92)) * 3;
    const bx = positions[refIdx] || 0;
    const by = (positions[refIdx + 1] || 0.12) - 0.12;
    const bz = positions[refIdx + 2] || 0;
    const dist = Math.pow(Math.random(), 1.9) * 0.72 + 0.04;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);

    addPoint(
      bx + Math.sin(ph) * Math.cos(th) * dist,
      by + Math.cos(ph) * dist,
      bz + Math.sin(ph) * Math.sin(th) * dist * 0.55,
      randRange(0.75, 1.35),
      randRange(0.24, 0.56),
      randRange(0.6, 1.0)
    );
  }

  return {
    count: totalCount,
    positions,
    seeds,
  };
}
