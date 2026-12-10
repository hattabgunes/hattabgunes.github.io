/**
 * 100% Prosedurel 3D Hologram Suret Ureticisi (Sadece Insan ve Gunes Modu)
 *  - 22.000 adet ince 3D atomik hologram parcacigi
 *  - 1.800 adet sekiller arasi morph olabilen 3D kafes/kontur/tac-alev cizgisi
 */

export const HOLO_POINT_COUNT = 22000;
export const HOLO_LINE_COUNT = 1800; // 3600 vertex

function createRng(seed = 20261210) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function gauss(x, s) {
  return Math.exp(-(x * x) / (s * s));
}

function makeFormBuffers() {
  return {
    positions: new Float32Array(HOLO_POINT_COUNT * 3),
    colors: new Float32Array(HOLO_POINT_COUNT * 3),
    // x: phase, y: drift, z: sizeScale, w: featMask (0..1: goz/agiz/gunes patlamasi)
    seeds: new Float32Array(HOLO_POINT_COUNT * 4),
    linePositions: new Float32Array(HOLO_LINE_COUNT * 6),
    lineWeights: new Float32Array(HOLO_LINE_COUNT * 2),
    pIdx: 0,
    lIdx: 0,
  };
}

function pushPoint(buf, rng, x, y, z, r, g, b, drift = 0.14, size = 1.0, feat = 0.0) {
  if (buf.pIdx >= HOLO_POINT_COUNT) return;
  const i = buf.pIdx++;
  const i3 = i * 3;
  const i4 = i * 4;
  buf.positions[i3] = x;
  buf.positions[i3 + 1] = y;
  buf.positions[i3 + 2] = z;
  buf.colors[i3] = r;
  buf.colors[i3 + 1] = g;
  buf.colors[i3 + 2] = b;
  buf.seeds[i4] = rng() * Math.PI * 2;
  buf.seeds[i4 + 1] = drift;
  buf.seeds[i4 + 2] = size;
  buf.seeds[i4 + 3] = feat;
}

function pushLine(buf, ax, ay, az, bx, by, bz, w = 0.7) {
  if (buf.lIdx >= HOLO_LINE_COUNT) return;
  const i = buf.lIdx++;
  const o = i * 6;
  buf.linePositions[o] = ax;
  buf.linePositions[o + 1] = ay;
  buf.linePositions[o + 2] = az;
  buf.linePositions[o + 3] = bx;
  buf.linePositions[o + 4] = by;
  buf.linePositions[o + 5] = bz;
  buf.lineWeights[i * 2] = w;
  buf.lineWeights[i * 2 + 1] = w;
}

function fillRemainingHalo(buf, rng, haloColor = [0.25, 0.88, 1.0], centerRefRatio = 0.88) {
  const refLimit = Math.max(1, Math.floor(buf.pIdx * centerRefRatio));
  while (buf.pIdx < HOLO_POINT_COUNT) {
    if (rng() < 0.56) {
      const a = rng() * Math.PI * 2;
      const rad = 0.82 + Math.pow(rng(), 0.72) * 0.88;
      const x = Math.cos(a) * rad * 1.15;
      const y = Math.sin(a) * rad * 0.96 + 0.08;
      const z = (rng() - 0.5) * 0.90;
      pushPoint(
        buf,
        rng,
        x,
        y,
        z,
        haloColor[0],
        haloColor[1],
        haloColor[2],
        0.85 + rng() * 0.35,
        0.55 + rng() * 0.85,
        0.72
      );
    } else {
      const ri = Math.floor(rng() * refLimit) * 3;
      const bx = buf.positions[ri] || 0;
      const by = buf.positions[ri + 1] || 0;
      const bz = buf.positions[ri + 2] || 0;
      const d = 0.03 + Math.pow(rng(), 1.8) * 0.22;
      const th = rng() * Math.PI * 2;
      const ph = Math.acos(2 * rng() - 1);
      pushPoint(
        buf,
        rng,
        bx + Math.sin(ph) * Math.cos(th) * d,
        by + Math.cos(ph) * d,
        bz + Math.sin(ph) * Math.sin(th) * d * 0.7,
        haloColor[0] * 0.85,
        haloColor[1] * 0.88,
        haloColor[2],
        0.48 + rng() * 0.50,
        0.45 + rng() * 0.65,
        0.25
      );
    }
  }

  let extraLines = 0;
  while (buf.lIdx < HOLO_LINE_COUNT) {
    if (extraLines < 36) {
      extraLines++;
      const a = rng() * Math.PI * 2;
      const r = 0.92 + rng() * 0.34;
      const len = 0.08 + rng() * 0.14;
      const da = (rng() < 0.5 ? 1 : -1) * (0.10 + rng() * 0.14);
      const z = (rng() - 0.5) * 0.4;
      pushLine(
        buf,
        Math.cos(a) * r * 1.08,
        Math.sin(a) * r * 0.96 + 0.10,
        z,
        Math.cos(a + da) * (r + len) * 1.08,
        Math.sin(a + da) * (r + len) * 0.96 + 0.10,
        z + (rng() - 0.5) * 0.08,
        0.26
      );
    } else {
      pushLine(buf, 0, 0, 0, 0, 0, 0, 0.0);
    }
  }
}

// ======================================================
//  1. 3D DINAMIK INSAN SURETI (Yuz Kafesi, Belirgin Hatlar, Gozler, Boyun & Omuz)
// ======================================================
function evalHumanVertex(u, v) {
  const cosV = Math.sqrt(Math.max(0.0, 1.0 - v * v));
  const front = Math.max(0.0, Math.cos(u));

  let rx = 0.45;
  let rz = 0.55;
  if (v < 0.06) {
    const jaw = clamp((-v + 0.06) / 1.06, 0, 1);
    rx *= 1.0 - Math.pow(jaw, 1.22) * 0.48;
    rz *= 1.0 - Math.pow(jaw, 1.32) * 0.26;
  } else if (v > 0.45) {
    const crown = clamp((v - 0.45) / 0.55, 0, 1);
    rx *= 1.0 - crown * 0.08;
  }

  let x = Math.sin(u) * cosV * rx;
  let y = 0.36 + v * 0.58;
  let z = Math.cos(u) * cosV * rz;

  if (front > 0.04) {
    const brow = gauss(v - 0.25, 0.10) * gauss(Math.abs(u) - 0.38, 0.36) * 0.058;
    const cheek = gauss(v + 0.04, 0.13) * gauss(Math.abs(u) - 0.46, 0.26) * 0.052;
    const eyeSock =
      (gauss(u - 0.35, 0.17) + gauss(u + 0.35, 0.17)) * gauss(v - 0.12, 0.095) * (-0.058);
    const noseBridge = gauss(u, 0.15) * gauss(v - 0.01, 0.20) * 0.145;
    const noseTip = gauss(u, 0.11) * gauss(v + 0.15, 0.075) * 0.085;
    const lips = gauss(u, 0.28) * gauss(v + 0.40, 0.075) * 0.056;
    const mouthCleft = gauss(u, 0.22) * gauss(v + 0.41, 0.022) * (-0.028);
    const chin = gauss(u, 0.25) * gauss(v + 0.72, 0.13) * 0.068;

    z += (brow + cheek + eyeSock + noseBridge + noseTip + lips + mouthCleft + chin) * front;
  }

  return [x, y, z];
}

export function buildHumanForm() {
  const buf = makeFormBuffers();
  const rng = createRng(1001);

  // 1) Yuz & Kafatasi 3D Kafes Izgarasi
  const uSegs = 36;
  const vSegs = 28;
  const gridPts = [];
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = -0.94 + (iv / vSegs) * 1.88;
    const row = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = -Math.PI + (iu / uSegs) * Math.PI * 2;
      row.push(evalHumanVertex(u, v));
    }
    gridPts.push(row);
  }

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = -0.94 + (iv / vSegs) * 1.88;
    for (let iu = 0; iu < uSegs; iu++) {
      const a = gridPts[iv][iu];
      const b = gridPts[iv][iu + 1];
      const u = -Math.PI + (iu / uSegs) * Math.PI * 2;
      const frontFade = 0.22 + 0.78 * Math.max(0, Math.cos(u));

      if (iv % 2 === 0 && (Math.cos(u) > -0.35 || iv % 4 === 0)) {
        pushLine(buf, a[0], a[1], a[2], b[0], b[1], b[2], frontFade * 0.68);
      }
      if (iv < vSegs && iu % 2 === 0 && (Math.cos(u) > -0.25 || iu % 4 === 0)) {
        const c = gridPts[iv + 1][iu];
        pushLine(buf, a[0], a[1], a[2], c[0], c[1], c[2], frontFade * 0.68);
      }

      const subDots = Math.cos(u) > 0.1 ? 8 : 4;
      for (let k = 0; k < subDots; k++) {
        const t = (k + (rng() - 0.5) * 0.32) / subDots;
        const px = a[0] + (b[0] - a[0]) * t;
        const py = a[1] + (b[1] - a[1]) * t;
        const pz = a[2] + (b[2] - a[2]) * t;
        const isMouthWave = Math.abs(v + 0.40) < 0.14 && Math.cos(u) > 0.45 ? 0.90 : 0.0;
        const isNose = Math.abs(u) < 0.18 && v > -0.22 && v < 0.24 ? 0.45 : 0.0;
        const isBrightEdge = Math.cos(u) > 0.55 ? 0.85 : 0.45;
        pushPoint(
          buf,
          rng,
          px,
          py,
          pz,
          0.12 + isBrightEdge * 0.14 + isMouthWave * 0.18,
          0.74 + isBrightEdge * 0.22,
          1.0,
          0.08 + (1 - Math.max(0, Math.cos(u))) * 0.15,
          0.65 + rng() * 0.45,
          Math.max(isMouthWave, isNose)
        );
      }
    }
  }

  // Keskin burun sirti, cene hatti ve kas kontur cizgileri
  for (let k = 0; k < 10; k++) {
    const v1 = -0.20 + (k / 10) * 0.44;
    const v2 = -0.20 + ((k + 1) / 10) * 0.44;
    const p1 = evalHumanVertex(0, v1);
    const p2 = evalHumanVertex(0, v2);
    pushLine(buf, p1[0], p1[1], p1[2] + 0.006, p2[0], p2[1], p2[2] + 0.006, 0.95);
  }

  // 2) Yüz İnce Dolgu Parçacıkları
  for (let i = 0; i < 4200; i++) {
    const u = (rng() * 2 - 1) * Math.PI * 0.88;
    const v = rng() * 1.88 - 0.94;
    const [x, y, z] = evalHumanVertex(u, v);
    const front = Math.max(0, Math.cos(u));
    const isMouth = gauss(v + 0.40, 0.10) * gauss(u, 0.55);
    pushPoint(
      buf,
      rng,
      x + (rng() - 0.5) * 0.012,
      y + (rng() - 0.5) * 0.012,
      z + (rng() - 0.5) * 0.012,
      0.10 + isMouth * 0.35,
      0.68 + front * 0.25,
      1.0,
      0.10 + (1 - front) * 0.18,
      0.55 + rng() * 0.55,
      isMouth * 0.9
    );
  }

  // 3) Parlayan Badem Siber Gözler
  for (const side of [-1, 1]) {
    const ex = side * 0.165;
    const ey = 0.43;
    const ez = 0.485;
    const eyeSteps = 14;
    for (let k = 0; k < eyeSteps; k++) {
      const a1 = (k / eyeSteps) * Math.PI * 2;
      const a2 = ((k + 1) / eyeSteps) * Math.PI * 2;
      pushLine(
        buf,
        ex + Math.cos(a1) * 0.075,
        ey + Math.sin(a1) * 0.032,
        ez - Math.abs(Math.cos(a1)) * 0.018,
        ex + Math.cos(a2) * 0.075,
        ey + Math.sin(a2) * 0.032,
        ez - Math.abs(Math.cos(a2)) * 0.018,
        0.96
      );
    }
    for (let i = 0; i < 230; i++) {
      const ang = rng() * Math.PI * 2;
      const r = Math.pow(rng(), 0.7) * 0.044;
      pushPoint(
        buf,
        rng,
        ex + Math.cos(ang) * r,
        ey + Math.sin(ang) * r * 0.78,
        ez + 0.015 * Math.cos(r * 25),
        0.58,
        0.97,
        1.0,
        0.04,
        1.15 + rng() * 0.45,
        1.0
      );
    }
  }

  // 4) Boyun & Köprücük Kemiği / Omuzlar
  const nRows = 14;
  const nCols = 32;
  const bodyGrid = [];
  for (let ir = 0; ir <= nRows; ir++) {
    const t = ir / nRows;
    const row = [];
    for (let ic = 0; ic <= nCols; ic++) {
      const a = -Math.PI + (ic / nCols) * Math.PI * 2;
      let rx, rz, y;
      if (t < 0.36) {
        const nt = t / 0.36;
        rx = 0.22 + nt * 0.06;
        rz = 0.21 + nt * 0.04;
        y = -0.10 - nt * 0.38;
      } else {
        const st = (t - 0.36) / 0.64;
        rx = 0.28 + Math.pow(st, 0.72) * 0.96;
        rz = 0.25 + Math.sin(st * Math.PI * 0.7) * 0.14;
        y = -0.48 - Math.pow(st, 1.15) * 0.56;
      }
      row.push([Math.cos(a) * rx, y, Math.sin(a) * rz - 0.05]);
    }
    bodyGrid.push(row);
  }

  for (let ir = 0; ir <= nRows; ir++) {
    for (let ic = 0; ic < nCols; ic++) {
      const a = bodyGrid[ir][ic];
      const b = bodyGrid[ir][ic + 1];
      const ang = -Math.PI + (ic / nCols) * Math.PI * 2;
      const front = Math.max(0, Math.sin(ang));
      if (ir % 2 === 0 && (front > 0.05 || ir % 4 === 0)) {
        pushLine(buf, a[0], a[1], a[2], b[0], b[1], b[2], 0.35 + front * 0.45);
      }
      if (ir < nRows && ic % 2 === 0 && (front > 0.05 || ic % 4 === 0)) {
        const c = bodyGrid[ir + 1][ic];
        pushLine(buf, a[0], a[1], a[2], c[0], c[1], c[2], 0.35 + front * 0.45);
      }
      const dots = 7;
      for (let k = 0; k < dots; k++) {
        const u = (k + (rng() - 0.5) * 0.3) / dots;
        const px = a[0] + (b[0] - a[0]) * u;
        const py = a[1] + (b[1] - a[1]) * u;
        const pz = a[2] + (b[2] - a[2]) * u;
        const collarGlow = gauss(py + 0.52, 0.10) * front;
        pushPoint(
          buf,
          rng,
          px,
          py,
          pz,
          0.10 + collarGlow * 0.22,
          0.66 + collarGlow * 0.28,
          1.0,
          0.14 + (ir / nRows) * 0.22,
          0.62 + rng() * 0.45,
          collarGlow * 0.75
        );
      }
    }
  }

  for (let i = 0; i < 3600; i++) {
    const t = rng();
    const a = rng() * Math.PI * 2;
    const shoulder = clamp((t - 0.32) / 0.68, 0, 1);
    const rx = 0.23 + Math.pow(shoulder, 0.72) * 0.96;
    const rz = 0.22 + Math.sin(shoulder * Math.PI * 0.7) * 0.13;
    const y = -0.10 - t * 0.96;
    const shell = 0.86 + rng() * 0.16;
    pushPoint(
      buf,
      rng,
      Math.cos(a) * rx * shell,
      y,
      Math.sin(a) * rz * shell - 0.05,
      0.08,
      0.64,
      0.98,
      0.16 + t * 0.26,
      0.52 + rng() * 0.48,
      0.15
    );
  }

  fillRemainingHalo(buf, rng, [0.25, 0.88, 1.0], 0.88);
  return buf;
}

// ======================================================
//  2. 3D CANLI GUNES HOLOGAMI (Plazma Kuresi, Alev Kemerleri, Tac Isinlari)
// ======================================================
export function buildSunForm() {
  const buf = makeFormBuffers();
  const rng = createRng(4004);
  const cy = 0.10;
  const R = 0.74;

  // 1) Gunes Fotosferi: Enlem/Boylam Plazma Izgarasi + Yuzey Parcaciklari
  const uSegs = 36;
  const vSegs = 24;
  const sphereGrid = [];
  for (let iv = 0; iv <= vSegs; iv++) {
    const phi = (iv / vSegs) * Math.PI;
    const row = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const th = (iu / uSegs) * Math.PI * 2;
      const turb =
        Math.sin(th * 6 + phi * 4) * 0.018 + Math.cos(phi * 8 - th * 3) * 0.014;
      const rad = R + turb;
      row.push([
        Math.sin(phi) * Math.cos(th) * rad,
        cy + Math.cos(phi) * rad,
        Math.sin(phi) * Math.sin(th) * rad,
      ]);
    }
    sphereGrid.push(row);
  }

  for (let iv = 0; iv <= vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = sphereGrid[iv][iu];
      const b = sphereGrid[iv][iu + 1];
      if (iv % 2 === 0) {
        pushLine(buf, a[0], a[1], a[2], b[0], b[1], b[2], 0.58);
      }
      if (iv < vSegs && iu % 3 === 0) {
        const c = sphereGrid[iv + 1][iu];
        pushLine(buf, a[0], a[1], a[2], c[0], c[1], c[2], 0.52);
      }

      const dots = 6;
      for (let k = 0; k < dots; k++) {
        const t = rng();
        const px = a[0] + (b[0] - a[0]) * t;
        const py = a[1] + (b[1] - a[1]) * t;
        const pz = a[2] + (b[2] - a[2]) * t;
        const cellHeat = 0.5 + 0.5 * Math.sin(px * 9.0 + py * 7.5 + pz * 8.0);
        // Beyaz-sari sicak odaklar <-> altin-turuncu plazma
        pushPoint(
          buf,
          rng,
          px,
          py,
          pz,
          1.0,
          0.46 + cellHeat * 0.44,
          0.08 + Math.pow(cellHeat, 2.0) * 0.48,
          0.10 + cellHeat * 0.08,
          0.68 + cellHeat * 0.42 + rng() * 0.3,
          0.40 + cellHeat * 0.55
        );
      }
    }
  }

  // Yogun fotosfer altin/kehribar plazma kabugu
  for (let i = 0; i < 6500; i++) {
    const u = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const fill = rng() < 0.78 ? 0.94 + rng() * 0.08 : 0.74 + rng() * 0.20;
    const r = R * fill;
    const px = Math.sin(phi) * Math.cos(u) * r;
    const py = cy + Math.cos(phi) * r;
    const pz = Math.sin(phi) * Math.sin(u) * r;
    const flareCell = 0.5 + 0.5 * Math.sin(px * 11.0 - py * 8.0 + pz * 9.0);
    pushPoint(
      buf,
      rng,
      px,
      py,
      pz,
      1.0,
      0.38 + flareCell * 0.52,
      0.04 + Math.pow(flareCell, 2.2) * 0.45,
      0.12,
      0.62 + rng() * 0.55,
      0.35 + flareCell * 0.65
    );
  }

  // 2) 16 Manyetik Gunes Alev Kemeri (Solar Prominences & Coronal Loops)
  const loopCount = 16;
  for (let l = 0; l < loopCount; l++) {
    const basePhi = 0.35 + ((l % 5) / 4) * (Math.PI - 0.70);
    const baseTheta = (l / loopCount) * Math.PI * 2 + (l % 2) * 0.25;
    const archSpan = 0.34 + (l % 3) * 0.14;
    const archHeight = 0.28 + (l % 4) * 0.11;
    const tilt = ((l % 2 === 0 ? 1 : -1) * 0.42);

    const segs = 14;
    let prev = null;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs; // 0 -> 1 kemer ayaklarina donus
      const th = baseTheta + (t - 0.5) * archSpan;
      const ph = basePhi + (t - 0.5) * archSpan * tilt;
      const archR = R + Math.sin(t * Math.PI) * archHeight;
      const px = Math.sin(ph) * Math.cos(th) * archR;
      const py = cy + Math.cos(ph) * archR;
      const pz = Math.sin(ph) * Math.sin(th) * archR;
      if (prev) {
        pushLine(buf, prev[0], prev[1], prev[2], px, py, pz, 0.92);
      }
      prev = [px, py, pz];
    }

    const ptsPerLoop = 260;
    for (let p = 0; p < ptsPerLoop; p++) {
      const t = rng();
      const th = baseTheta + (t - 0.5) * archSpan + (rng() - 0.5) * 0.05;
      const ph = basePhi + (t - 0.5) * archSpan * tilt + (rng() - 0.5) * 0.05;
      const archR = R + Math.sin(t * Math.PI) * archHeight + (rng() - 0.5) * 0.06;
      const apex = Math.sin(t * Math.PI);
      pushPoint(
        buf,
        rng,
        Math.sin(ph) * Math.cos(th) * archR,
        cy + Math.cos(ph) * archR,
        Math.sin(ph) * Math.sin(th) * archR,
        1.0,
        0.54 + apex * 0.38,
        0.10 + apex * 0.45,
        0.22 + apex * 0.26,
        0.72 + apex * 0.42 + rng() * 0.35,
        0.65 + apex * 0.35
      );
    }
  }

  // 3) Radyan Gunes Isinlari & Corona Halesi (Gunes imzasi)
  const rayTotal = 48;
  for (let rIdx = 0; rIdx < rayTotal; rIdx++) {
    const angle = (rIdx / rayTotal) * Math.PI * 2;
    const isMajor = rIdx % 3 === 0;
    const rStart = R + 0.06;
    const rEnd = isMajor ? 1.44 + (rIdx % 2) * 0.14 : 1.14 + (rIdx % 4) * 0.06;
    const zOff = Math.sin(rIdx * 1.9) * 0.26;
    pushLine(
      buf,
      Math.cos(angle) * rStart,
      cy + Math.sin(angle) * rStart,
      zOff * 0.4,
      Math.cos(angle) * rEnd,
      cy + Math.sin(angle) * rEnd,
      zOff,
      isMajor ? 0.90 : 0.58
    );

    const rayDots = isMajor ? 55 : 32;
    for (let d = 0; d < rayDots; d++) {
      const s = rng();
      const rad = rStart + (rEnd - rStart) * s;
      const spread = (rng() - 0.5) * 0.055 * (1 - s * 0.4);
      const px = Math.cos(angle) * rad - Math.sin(angle) * spread;
      const py = cy + Math.sin(angle) * rad + Math.cos(angle) * spread;
      const pz = zOff * s + (rng() - 0.5) * 0.08;
      pushPoint(
        buf,
        rng,
        px,
        py,
        pz,
        1.0,
        0.68 + (1 - s) * 0.24,
        0.14 + (1 - s) * 0.38,
        0.24 + s * 0.35,
        0.64 + (1 - s) * 0.45,
        0.55 + (1 - s) * 0.40
      );
    }
  }

  // 4) Dis Corona Halkasi & Sicak Plazma Tozlari
  for (let i = 0; i < 3200; i++) {
    const a = rng() * Math.PI * 2;
    const elev = (rng() - 0.5) * Math.PI;
    const rad = R + 0.08 + Math.pow(rng(), 1.35) * 0.68;
    const px = Math.cos(a) * Math.cos(elev) * rad;
    const py = cy + Math.sin(elev) * rad * 0.95;
    const pz = Math.sin(a) * Math.cos(elev) * rad * 0.72;
    const fade = clamp(1 - (rad - R) / 0.72, 0.1, 1.0);
    pushPoint(
      buf,
      rng,
      px,
      py,
      pz,
      1.0,
      0.52 + fade * 0.36,
      0.08 + fade * 0.28,
      0.28 + (1 - fade) * 0.45,
      0.55 + fade * 0.55,
      0.40 + fade * 0.50
    );
  }

  fillRemainingHalo(buf, rng, [1.0, 0.74, 0.22], 0.88);
  return buf;
}

export function generateScatterBundle(count = HOLO_POINT_COUNT) {
  const arr = new Float32Array(count * 3);
  const petals = 7;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const isOuterStreak = i >= count * 0.88;

    if (isOuterStreak) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.05 + Math.pow(Math.random(), 0.7) * 1.45;
      arr[i3] = Math.cos(a) * r;
      arr[i3 + 1] = Math.sin(a) * r * 0.92 + 0.10;
      arr[i3 + 2] = (Math.random() - 0.5) * 0.9;
    } else {
      const theta = Math.random() * Math.PI * 2;
      const lobe = Math.sin(petals * theta);
      const lobeCos = Math.cos(petals * theta);
      const band = Math.random() + Math.random() - 1.0;
      const curl = 0.28 * lobeCos * band;
      const a = theta + curl * 0.42;
      const r = 0.84 + 0.24 * lobe + band * (0.11 + 0.10 * Math.abs(lobeCos));
      const z = band * 0.19 + 0.14 * Math.sin(petals * theta + band * 1.8);

      arr[i3] = Math.cos(a) * r;
      arr[i3 + 1] = Math.sin(a) * r + 0.10;
      arr[i3 + 2] = z;
    }
  }
  return arr;
}
