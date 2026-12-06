/**
 * Goz, burun, agiz ve kulak detaylari olmadan sade ve akiskan
 * 3D insan yuzu/basi, boyun ve omuz silueti nokta bulutu ureticisi.
 */

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function generateAnkaParticles(totalCount = 10500) {
  const targetPositions = new Float32Array(totalCount * 3);
  const scatterPositions = new Float32Array(totalCount * 3);
  // x: faz, y: kopma/akis egilimi, z: nokta boyutu carpani, w: renk tonu
  const seeds = new Float32Array(totalCount * 4);

  let idx = 0;

  function addPoint(x, y, z, driftTendency = 0.25, sizeScale = 1.0, tone = Math.random()) {
    if (idx >= totalCount) return;
    const i3 = idx * 3;
    const i4 = idx * 4;

    targetPositions[i3] = x;
    targetPositions[i3 + 1] = y;
    targetPositions[i3 + 2] = z;

    // Uyku modu: atomlarina ayrilmis donen kozmik enerji bulutu
    const angle = Math.random() * Math.PI * 2;
    const elev = (Math.random() - 0.5) * Math.PI;
    const radius = 1.25 + Math.pow(Math.random(), 0.72) * 3.1;
    const swirl = angle + radius * 0.85;

    scatterPositions[i3] = Math.cos(swirl) * Math.cos(elev) * radius;
    scatterPositions[i3 + 1] = Math.sin(elev) * radius * 0.85 + (Math.random() - 0.5) * 0.5;
    scatterPositions[i3 + 2] = Math.sin(swirl) * Math.cos(elev) * radius;

    seeds[i4] = Math.random() * Math.PI * 2;
    seeds[i4 + 1] = driftTendency;
    seeds[i4 + 2] = sizeScale;
    seeds[i4 + 3] = tone;

    idx++;
  }

  function atomicSphereSize(base = 1.0) {
    const r = Math.random();
    if (r < 0.14) return base * randRange(1.5, 2.15);
    if (r < 0.55) return base * randRange(0.9, 1.35);
    return base * randRange(0.45, 0.85);
  }

  // 1. BAS VE PURUZSUZ YUZ SILUETI (Goz, burun, agiz, kulak olmadan ~48% nokta)
  const headCount = Math.floor(totalCount * 0.48);
  for (let i = 0; i < headCount; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);

    // Yuzeye yakin kabuk + hafif ic dolgu
    const fill = Math.random() < 0.72
      ? randRange(0.88, 1.0)
      : randRange(0.52, 0.88);

    let x = Math.sin(phi) * Math.cos(theta) * 0.62 * fill;
    let y = Math.cos(phi) * 0.82 * fill;
    let z = Math.sin(phi) * Math.sin(theta) * 0.70 * fill;

    // Cene daralmasi (yuz alt kismi zarifce incelir)
    if (y < 0.05) {
      const jawFactor = Math.min(1, (-y + 0.05) / 0.85);
      x *= 1.0 - jawFactor * 0.34;
      if (z > 0) {
        z *= 1.0 - jawFactor * 0.12;
      } else {
        z *= 1.0 - jawFactor * 0.24;
      }
    }

    const drift = z > 0 ? randRange(0.10, 0.26) : randRange(0.28, 0.55);
    const jitter = (Math.random() - 0.5) * 0.022;
    addPoint(x + jitter, y + 0.72 + jitter, z + jitter, drift, atomicSphereSize(0.95));
  }

  // 2. BOYUN (~12% nokta)
  const neckCount = Math.floor(totalCount * 0.12);
  for (let i = 0; i < neckCount; i++) {
    const t = Math.random(); // 0: ust, 1: alt
    const angle = Math.random() * Math.PI * 2;
    const fill = Math.random() < 0.75 ? randRange(0.85, 1.0) : randRange(0.45, 0.85);

    const radiusX = (0.24 + t * 0.10) * fill;
    const radiusZ = (0.24 + t * 0.07) * fill;
    const y = -0.04 - t * 0.52;
    const x = Math.cos(angle) * radiusX;
    const z = Math.sin(angle) * radiusZ - 0.05;

    addPoint(x, y, z, randRange(0.18, 0.34), atomicSphereSize(0.92));
  }

  // 3. OMUZLAR VE UST GOVDE SILUETI (~24% nokta)
  const shoulderCount = Math.floor(totalCount * 0.24);
  for (let i = 0; i < shoulderCount; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const span = Math.random(); // 0: merkez, 1: dis omuz
    const depthAngle = Math.random() * Math.PI * 2;
    const fill = Math.random() < 0.7 ? randRange(0.82, 1.0) : randRange(0.42, 0.82);

    const x = side * Math.pow(span, 0.82) * 1.44;
    const shoulderCurve = -0.52 - Math.pow(span, 1.55) * 0.38;
    const torsoDrop = Math.random() * 0.76;
    const y = shoulderCurve - torsoDrop * (1.0 - span * 0.32);

    const thickness = (0.34 - span * 0.14) * (1.0 - torsoDrop * 0.15) * fill;
    const z = Math.sin(depthAngle) * thickness - 0.05;

    // Asagi ve kenarlara dogru atomik dagilma artar
    const drift = 0.24 + torsoDrop * 0.6 + span * 0.25;
    addPoint(x, y, z, drift, atomicSphereSize(1.02 - torsoDrop * 0.28));
  }

  // 4. BAS VE OMUZ CEVRESINDE SUZULEN ATOM TOZLARI (Kalan ~16% nokta)
  while (idx < totalCount) {
    const refIdx = Math.floor(Math.random() * Math.max(1, idx * 0.9)) * 3;
    const bx = targetPositions[refIdx] || 0;
    const by = targetPositions[refIdx + 1] || 0;
    const bz = targetPositions[refIdx + 2] || 0;

    const dist = Math.pow(Math.random(), 1.65) * 0.95 + 0.06;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    const x = bx + Math.sin(phi) * Math.cos(theta) * dist;
    const y = by + Math.cos(phi) * dist * 0.9;
    const z = bz + Math.sin(phi) * Math.sin(theta) * dist * 0.7;

    addPoint(x, y, z, randRange(0.75, 1.35), randRange(0.28, 0.65));
  }

  return {
    count: totalCount,
    targetPositions,
    scatterPositions,
    seeds,
  };
}
