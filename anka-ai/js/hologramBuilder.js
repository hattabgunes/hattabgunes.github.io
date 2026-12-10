import {
  HOLO_POINT_COUNT,
  HOLO_LINE_COUNT,
  buildHumanForm,
  buildSunForm,
  generateScatterBundle,
} from './proceduralHoloForms.js';

export function createAnkaHologram(THREE, options = {}) {
  const pixelRatio = options.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2);

  const holoGroup = new THREE.Group();

  const uniforms = {
    uTime: { value: 0 },
    uAssemble: { value: 0 },
    uSun: { value: 0 },
    uBurst: { value: 0 },
    uPulse: { value: 0 },
    uVoice: { value: 0 },
    uTransGlow: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };

  const human = buildHumanForm();
  const sun = buildSunForm();
  const scatterPositions = generateScatterBundle(HOLO_POINT_COUNT);

  // ==============================================================
  //  KATMAN 1: 3D HOLOGRAFİK FRESNEL & GÜNEŞ PLAZMA ÇEKİRDEĞİ
  // ==============================================================
  const shellGeo = new THREE.SphereGeometry(1.0, 56, 44);
  const shellVert = /* glsl */ `
    uniform float uTime;
    uniform float uAssemble;
    uniform float uSun;
    uniform float uBurst;
    uniform float uVoice;

    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    varying vec3 vSphereDir;
    varying float vSunMix;

    float g2(float x, float s) { return exp(-(x * x) / (s * s)); }

    void main() {
      vec3 n = normalize(position);
      vSphereDir = n;
      float sunMix = clamp(uSun, 0.0, 1.0);
      float humanMix = 1.0 - sunMix;
      vSunMix = sunMix;

      float front = max(0.0, n.z);

      // 1) Insan ic cekirdegi (yontulmus kafa + cene + burun)
      float jawH = n.y < 0.06 ? clamp((-n.y + 0.06) / 1.06, 0.0, 1.0) : 0.0;
      vec3 hPos = vec3(
        n.x * 0.42 * (1.0 - pow(jawH, 1.22) * 0.48),
        0.34 + n.y * 0.56,
        n.z * 0.51 * (1.0 - pow(jawH, 1.32) * 0.26)
      );
      hPos.z += front * (g2(n.x, 0.15) * g2(n.y, 0.20) * 0.13);

      // 2) Gunes plazma fotosfer cekirdegi (turbulansli kure)
      float cellWave = sin(n.x * 8.0 + uTime * 2.1) * cos(n.y * 7.0 - uTime * 1.7) * 0.015;
      float sunR = 0.71 + cellWave + uVoice * 0.025;
      vec3 sPos = vec3(n.x * sunR, 0.10 + n.y * sunR, n.z * sunR);

      vec3 p = hPos * humanMix + sPos * sunMix;

      float breathe = sin(uTime * 1.65) * 0.012;
      p.y += breathe;
      p.xz *= 1.0 + breathe * 0.35 + uVoice * 0.022;

      float burstWave = pow(sin(clamp(uBurst, 0.0, 1.0) * 3.14159265), 1.8);
      float scale = mix(0.25, 0.96, smoothstep(0.45, 0.95, uAssemble)) * (1.0 - burstWave * 0.35);
      p.xz *= scale;
      p.y = (p.y - 0.10) * scale + 0.10;

      vLocalPos = p;
      vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  const shellFrag = /* glsl */ `
    uniform float uTime;
    uniform float uAssemble;
    uniform float uBurst;
    uniform float uVoice;

    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    varying vec3 vSphereDir;
    varying float vSunMix;

    void main() {
      float burstFade = 1.0 - smoothstep(0.08, 0.52, pow(sin(clamp(uBurst, 0.0, 1.0) * 3.14159265), 1.8));
      float corePresence = smoothstep(0.46, 0.92, uAssemble) * burstFade;
      if (corePresence < 0.04) discard;

      float ndv = abs(dot(normalize(vNormal), normalize(vViewDir)));
      float fresnel = pow(1.0 - ndv, 2.25);

      // INSAN GORUNUMU: Koyu kobalt hacim + neon cyan fresnel + yuz tarama dalgasi
      float scanY = sin(uTime * 1.35) * 0.72;
      float waveBand = exp(-pow(vLocalPos.y - scanY, 2.0) * 18.0);
      float microLine = 0.88 + 0.12 * sin(vLocalPos.y * 85.0 - uTime * 3.0);

      vec3 humanCol = mix(vec3(0.012, 0.09, 0.24), vec3(0.16, 0.88, 1.0), fresnel * 0.88) * microLine;
      humanCol += vec3(0.30, 0.95, 1.0) * (waveBand * 0.36 + uVoice * fresnel * 0.42);
      float humanAlpha = clamp((0.36 + fresnel * 0.44 + waveBand * 0.14) * corePresence, 0.0, 0.86);

      // GUNES GORUNUMU: Kaynayan altin-amber plazma granulasyonu + beyaz-sari cekirdek
      vec3 d = normalize(vSphereDir);
      float gran1 = sin(d.x * 11.0 + uTime * 1.6) * cos(d.y * 10.0 - uTime * 1.3) * sin(d.z * 9.0 + uTime * 1.1);
      float gran2 = sin(d.x * 21.0 - uTime * 2.4 + d.z * 16.0) * 0.5;
      float solarCell = clamp(0.52 + gran1 * 0.38 + gran2 * 0.24, 0.0, 1.0);

      vec3 crimsonPlasma = vec3(0.82, 0.18, 0.02);
      vec3 moltenGold = vec3(1.0, 0.56, 0.06);
      vec3 hotWhiteGold = vec3(1.0, 0.92, 0.52);

      vec3 sunCol = mix(crimsonPlasma, moltenGold, solarCell);
      sunCol = mix(sunCol, hotWhiteGold, pow(solarCell, 2.2) * 0.72 + fresnel * 0.45 + uVoice * 0.35);
      float sunAlpha = clamp((0.62 + fresnel * 0.34 + uVoice * 0.12) * corePresence, 0.0, 0.94);

      vec3 finalCol = mix(humanCol, sunCol, vSunMix);
      float finalAlpha = mix(humanAlpha, sunAlpha, vSunMix);
      gl_FragColor = vec4(finalCol, finalAlpha);
    }
  `;

  const shellMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: shellVert,
    fragmentShader: shellFrag,
    transparent: true,
    depthWrite: true,
    blending: THREE.NormalBlending,
  });
  const shellMesh = new THREE.Mesh(shellGeo, shellMat);
  shellMesh.renderOrder = 0;
  holoGroup.add(shellMesh);

  // ==============================================================
  //  KATMAN 2: MORPH OLABİLEN 3D KAFES & GÜNEŞ ALEV KEMERİ ÇİZGİLERİ
  // ==============================================================
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(human.linePositions, 3));
  lineGeo.setAttribute('aSunLine', new THREE.BufferAttribute(sun.linePositions, 3));

  const lwCount = HOLO_LINE_COUNT * 2;
  const lineSeed = new Float32Array(lwCount * 2);
  for (let i = 0; i < lwCount; i++) {
    lineSeed[i * 2] = human.lineWeights[i];
    lineSeed[i * 2 + 1] = sun.lineWeights[i];
  }
  lineGeo.setAttribute('aLineW', new THREE.BufferAttribute(lineSeed, 2));

  const lineVert = /* glsl */ `
    attribute vec3 aSunLine;
    attribute vec2 aLineW;

    uniform float uTime;
    uniform float uAssemble;
    uniform float uSun;
    uniform float uBurst;
    uniform float uVoice;

    varying float vLineAlpha;
    varying float vWave;
    varying float vWeight;
    varying float vSunMix;

    void main() {
      float sunMix = clamp(uSun, 0.0, 1.0);
      float humanMix = 1.0 - sunMix;
      vSunMix = sunMix;

      float w = aLineW.x * humanMix + aLineW.y * sunMix;
      vWeight = w;

      // Gunes kemerleri ve isinlari yavasca eksen etrafinda doner
      float sRot = uTime * 0.20 * sunMix;
      float cs = cos(sRot);
      float sn = sin(sRot);
      vec3 sunRot = vec3(
        aSunLine.x * cs - aSunLine.z * sn,
        aSunLine.y,
        aSunLine.x * sn + aSunLine.z * cs
      );

      vec3 p = position * humanMix + sunRot * sunMix;
      float breathe = sin(uTime * 1.65) * 0.012;
      p.y += breathe;
      p.xz *= 1.0 + breathe * 0.35 + sunMix * uVoice * 0.06;

      float tMix = smoothstep(0.0, 1.0, uAssemble);
      float burstWave = pow(sin(clamp(uBurst, 0.0, 1.0) * 3.14159265), 1.8);

      vec3 collapsed = vec3(p.x * 0.25, (p.y - 0.10) * 0.25 + 0.10, p.z * 0.25);
      p = mix(collapsed, p, smoothstep(0.30, 0.90, tMix));
      p = mix(p, collapsed, burstWave * 0.65);

      float hBand = exp(-pow(p.y - sin(uTime * 1.35) * 0.78, 2.0) * 20.0);
      float radDist = length(p.xy - vec2(0.0, 0.10));
      float sRing = fract(uTime * 0.42) * 1.48;
      float sWave = exp(-pow(radDist - sRing, 2.0) * 30.0) * (1.0 - sRing * 0.42);
      vWave = clamp(hBand * humanMix + sWave * sunMix, 0.0, 1.0);

      float activeFade = smoothstep(0.42, 0.92, tMix) * (1.0 - burstWave * 0.78);
      vLineAlpha = clamp(w * activeFade * (0.48 + vWave * 0.48 + uVoice * 0.28), 0.0, 0.95);
      if (w < 0.02) vLineAlpha = 0.0;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const lineFrag = /* glsl */ `
    varying float vLineAlpha;
    varying float vWave;
    varying float vWeight;
    varying float vSunMix;

    void main() {
      if (vLineAlpha < 0.02) discard;
      vec3 humanBlue = mix(vec3(0.08, 0.62, 0.98), vec3(0.48, 0.98, 1.0), clamp(vWave * 0.85 + vWeight * 0.35, 0.0, 1.0));
      vec3 sunGold = mix(vec3(0.98, 0.48, 0.06), vec3(1.0, 0.92, 0.48), clamp(vWave * 0.85 + vWeight * 0.45, 0.0, 1.0));
      vec3 col = mix(humanBlue, sunGold, vSunMix);
      gl_FragColor = vec4(col, vLineAlpha);
    }
  `;

  const lineMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: lineVert,
    fragmentShader: lineFrag,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const morphLines = new THREE.LineSegments(lineGeo, lineMat);
  morphLines.renderOrder = 1;
  holoGroup.add(morphLines);

  // ==============================================================
  //  KATMAN 3: 22.000 ATOMİK PARÇACIK & 7 YAPRAKLI UYKU GİRDABI
  // ==============================================================
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(human.positions, 3));
  pGeo.setAttribute('aColor', new THREE.BufferAttribute(human.colors, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(human.seeds, 4));
  pGeo.setAttribute('aScatter', new THREE.BufferAttribute(scatterPositions, 3));
  pGeo.setAttribute('aSun', new THREE.BufferAttribute(sun.positions, 3));
  pGeo.setAttribute('aSunColor', new THREE.BufferAttribute(sun.colors, 3));
  pGeo.setAttribute('aSunSeed', new THREE.BufferAttribute(sun.seeds, 4));

  const pVert = /* glsl */ `
    attribute vec3 aScatter;
    attribute vec3 aColor;
    attribute vec4 aSeed;
    attribute vec3 aSun;
    attribute vec3 aSunColor;
    attribute vec4 aSunSeed;

    uniform float uTime;
    uniform float uAssemble;
    uniform float uSun;
    uniform float uBurst;
    uniform float uPulse;
    uniform float uVoice;
    uniform float uPixelRatio;

    varying vec3 vCol;
    varying float vAlpha;
    varying float vEnergy;
    varying float vFeature;
    varying float vSunMix;

    vec3 atomicFlow(vec3 p, float t, float phase) {
      float wx = sin(p.y * 2.5 + t * 1.45 + phase) * cos(p.z * 2.0 - t * 0.9);
      float wy = cos(p.x * 2.2 - t * 1.2 + phase * 0.7) * 0.65 + 0.35;
      float wz = sin(p.x * 2.3 + p.y * 1.8 + t * 1.3 + phase);
      return vec3(wx, wy, wz);
    }

    void main() {
      float sunMix = clamp(uSun, 0.0, 1.0);
      float humanMix = 1.0 - sunMix;
      vSunMix = sunMix;

      float phase = aSeed.x * humanMix + aSunSeed.x * sunMix;
      float drift = aSeed.y * humanMix + aSunSeed.y * sunMix;
      float sizeScale = aSeed.z * humanMix + aSunSeed.z * sunMix;
      float feat = aSeed.w * humanMix + aSunSeed.w * sunMix;
      vFeature = feat;

      vec3 formColor = aColor * humanMix + aSunColor * sunMix;

      // 1) Uyku modu: 7 yaprakli enerji girdabi
      vec2 sp = aScatter.xy - vec2(0.0, 0.10);
      float spAngle = atan(sp.y, sp.x);
      float spRad = length(sp);
      float rotSpeed = uTime * 0.46 + spRad * 0.36;
      float ripple = sin(spAngle * 7.0 - uTime * 1.8 + phase * 0.5) * 0.075;
      float cs = cos(rotSpeed);
      float sn = sin(rotSpeed);
      vec2 rotXY = vec2(sp.x * cs - sp.y * sn, sp.x * sn + sp.y * cs) * (1.0 + ripple);
      vec3 rotatedScatter = vec3(
        rotXY.x,
        rotXY.y + 0.10,
        aScatter.z + sin(uTime * 1.3 + spAngle * 4.0 + phase) * 0.08
      );

      // 2) Aktif 3D hedef konum (Gunes ekseninde yavas plazma donusu)
      float sRot = uTime * 0.20 * sunMix;
      float scs = cos(sRot);
      float ssn = sin(sRot);
      vec3 sunRotated = vec3(
        aSun.x * scs - aSun.z * ssn,
        aSun.y,
        aSun.x * ssn + aSun.z * scs
      );

      vec3 target = position * humanMix + sunRotated * sunMix;
      float breathe = sin(uTime * 1.65) * 0.012;
      target.y += breathe;
      target.xz *= 1.0 + breathe * 0.35;

      // Gunes modunda korona & alev patlamasi nefes alisi
      float radialDistSun = length(target - vec3(0.0, 0.10, 0.0));
      float solarFlarePush = sunMix * smoothstep(0.68, 1.35, radialDistSun) * (0.04 * sin(uTime * 2.4 + phase) + uVoice * 0.12);
      target += normalize(target - vec3(0.0, 0.10, 0.0) + vec3(0.0001)) * solarFlarePush;

      float isHalo = smoothstep(0.70, 0.92, drift);
      vec3 flowVec = atomicFlow(target, uTime, phase);
      float detachCycle = pow(sin(uTime * 0.9 + phase) * 0.5 + 0.5, 2.4) * drift;
      float floatAmp = mix(0.006 + detachCycle * 0.042, 0.068 + detachCycle * 0.19, isHalo);
      vec3 activePos = target + flowVec * floatAmp;

      float voiceJitter = uVoice * (0.012 + feat * 0.036 + isHalo * 0.05);
      activePos += normalize(target + vec3(0.001)) * sin(uTime * 16.0 + phase) * voiceJitter;

      // 3) Gecis: Girdap <-> Merkez Patlamasi <-> Suret
      float tMix = smoothstep(0.0, 1.0, uAssemble);
      float pinch = pow(sin(tMix * 3.14159265), 2.2);
      float burstIntensity = pow(sin(clamp(uBurst, 0.0, 1.0) * 3.14159265), 2.0);
      float totalTrans = max(pinch, burstIntensity);

      float spinAngle = totalTrans * 2.4;
      float bcs = cos(spinAngle);
      float bsn = sin(spinAngle);
      vec3 centerPinch = vec3(0.0, 0.10, 0.18) + vec3(
        (rotatedScatter.x * bcs - rotatedScatter.z * bsn) * 0.28,
        (rotatedScatter.y - 0.10) * 0.28,
        (rotatedScatter.x * bsn + rotatedScatter.z * bcs) * 0.28
      );

      vec3 finalPos = mix(rotatedScatter, activePos, tMix);
      finalPos = mix(finalPos, centerPinch, totalTrans * 0.62);

      float distFromCenter = length(finalPos - vec3(0.0, 0.10, 0.0));
      float shockWave = exp(-pow(distFromCenter - (1.0 - uPulse) * 2.4, 2.0) * 5.0) * uPulse;
      finalPos += normalize(finalPos + vec3(0.0001)) * shockWave * 0.20;

      // Plazma enerji dalgasi (Insanda dikey cyan, Guneste radyal altin sok halkasi)
      float hBand = exp(-pow(target.y - sin(uTime * 1.35) * 0.78, 2.0) * 18.0);
      float sRing = fract(uTime * 0.42) * 1.48;
      float sWave = exp(-pow(length(target.xy - vec2(0.0, 0.10)) - sRing, 2.0) * 30.0) * (1.0 - sRing * 0.42);
      float plasmaWave = clamp(hBand * humanMix + sWave * sunMix, 0.0, 1.0);

      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float baseSize = mix(7.2, 4.7, tMix) * sizeScale;
      baseSize += (uVoice * 2.5 + shockWave * 5.8 + totalTrans * 3.8 + feat * 2.0 + plasmaWave * 2.2) * sizeScale;
      gl_PointSize = clamp(baseSize * uPixelRatio / max(0.8, -mvPosition.z), 1.4, 24.0);

      vec3 sleepTint = mix(vec3(0.06, 0.46, 0.98), vec3(0.32, 0.94, 1.0), fract(phase * 1.7));
      vec3 waveHotCol = mix(vec3(0.68, 0.98, 1.0), vec3(1.0, 0.94, 0.58), sunMix);
      vCol = mix(sleepTint, formColor, smoothstep(0.30, 0.92, tMix));
      vCol = mix(vCol, waveHotCol, clamp(totalTrans * 0.55 + plasmaWave * 0.45, 0.0, 0.85));

      float sparkle = 0.76 + 0.24 * sin(uTime * 2.6 + phase);
      float baseAlpha = mix(0.82, 0.88, tMix);
      vAlpha = clamp(baseAlpha * sparkle * (0.90 + plasmaWave * 0.15) * (1.0 - min(0.30, detachCycle * 0.15)), 0.0, 0.98);
      vEnergy = clamp(tMix * 0.45 + uVoice * 0.65 + shockWave * 1.0 + totalTrans * 0.9 + feat * 0.55 + plasmaWave * 0.65, 0.0, 1.8);
    }
  `;

  const pFrag = /* glsl */ `
    varying vec3 vCol;
    varying float vAlpha;
    varying float vEnergy;
    varying float vFeature;
    varying float vSunMix;

    void main() {
      vec2 uv = (gl_PointCoord - vec2(0.5)) * 2.0;
      float r = length(uv);
      if (r > 1.0) discard;

      float core = exp(-r * r * 4.5);
      float soft = smoothstep(1.0, 0.30, r);
      vec3 hotGlow = mix(vec3(0.54, 0.98, 1.0), vec3(1.0, 0.90, 0.45), vSunMix);
      vec3 col = vCol * (0.92 + 0.58 * core) + hotGlow * core * (0.34 + vEnergy * 0.26 + vFeature * 0.25);

      gl_FragColor = vec4(col, soft * vAlpha);
    }
  `;

  const pMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: pVert,
    fragmentShader: pFrag,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const particleSystem = new THREE.Points(pGeo, pMat);
  particleSystem.renderOrder = 2;
  holoGroup.add(particleSystem);

  // ==============================================================
  //  KATMAN 4: MERKEZ ENERJİ / SÜPERNOVA ÇEKİRDEK PARLAMASI
  // ==============================================================
  const flashGeo = new THREE.PlaneGeometry(2.3, 2.3);
  flashGeo.translate(0, 0.10, 0.35);
  const flashMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTransGlow;
      uniform float uSun;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float glow = exp(-r * r * 12.0) * uTransGlow;
        if (glow < 0.01) discard;
        vec3 cyanCore = mix(vec3(0.18, 0.88, 1.0), vec3(0.92, 1.0, 1.0), glow);
        vec3 sunCore = mix(vec3(1.0, 0.58, 0.08), vec3(1.0, 0.96, 0.72), glow);
        vec3 col = mix(cyanCore, sunCore, clamp(uSun, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(glow * 1.15, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const flashMesh = new THREE.Mesh(flashGeo, flashMat);
  flashMesh.renderOrder = 3;
  holoGroup.add(flashMesh);

  // ==============================================================
  //  KATMAN 5: KUYRUKLU KIVILCIMLAR / GÜNEŞ KORLARI
  // ==============================================================
  const cometCount = 74;
  const cometPos = new Float32Array(cometCount * 3);
  const cometSeed = new Float32Array(cometCount * 3);
  for (let i = 0; i < cometCount; i++) {
    const a = (i / cometCount) * Math.PI * 2 + Math.random() * 0.4;
    const r = 0.78 + Math.random() * 0.88;
    cometPos[i * 3] = Math.cos(a) * r * 1.18;
    cometPos[i * 3 + 1] = Math.sin(a) * r * 1.02 + 0.10;
    cometPos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;

    cometSeed[i * 3] = Math.random() * Math.PI * 2;
    cometSeed[i * 3 + 1] = 0.65 + Math.random() * 0.90;
    cometSeed[i * 3 + 2] = a;
  }
  const cometGeo = new THREE.BufferGeometry();
  cometGeo.setAttribute('position', new THREE.BufferAttribute(cometPos, 3));
  cometGeo.setAttribute('aCSeed', new THREE.BufferAttribute(cometSeed, 3));

  const cometMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aCSeed;
      uniform float uTime;
      uniform float uVoice;
      uniform float uTransGlow;
      uniform float uSun;
      uniform float uPixelRatio;
      varying float vAngle;
      varying float vAlpha;
      varying float vTrans;
      varying float vSun;

      void main() {
        float phase = aCSeed.x;
        float sc = aCSeed.y;
        vAngle = aCSeed.z + sin(uTime * 0.6 + phase) * 0.35;
        vTrans = uTransGlow;
        vSun = clamp(uSun, 0.0, 1.0);

        vec3 p = position;
        p.x += sin(uTime * 0.45 + phase) * 0.16;
        p.y += cos(uTime * 0.52 + phase * 1.2) * 0.16;
        p.z += sin(uTime * 0.65 + phase * 0.8) * 0.14;
        p *= 1.0 + uTransGlow * 0.32;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp((15.0 * sc + uVoice * 5.0 + uTransGlow * 8.0) * uPixelRatio / max(0.8, -mvPosition.z), 4.5, 30.0);
        vAlpha = clamp(0.45 + 0.35 * sin(uTime * 1.7 + phase) + uTransGlow * 0.35, 0.0, 0.98);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAngle;
      varying float vAlpha;
      varying float vTrans;
      varying float vSun;
      void main() {
        vec2 uv = (gl_PointCoord - vec2(0.5)) * 2.0;
        float ca = cos(vAngle);
        float sa = sin(vAngle);
        vec2 ruv = vec2(uv.x * ca - uv.y * sa, uv.x * sa + uv.y * ca);
        float stretch = ruv.x > 0.0 ? mix(2.2, 1.2, vTrans) * ruv.x : ruv.x * 1.0;
        float d = length(vec2(stretch, ruv.y * mix(2.2, 3.0, vTrans)));
        if (d > 1.0) discard;
        float glow = exp(-d * d * 4.2);
        vec3 cyanSpark = mix(vec3(0.22, 0.88, 1.0), vec3(0.90, 0.99, 1.0), glow);
        vec3 sunEmber = mix(vec3(1.0, 0.48, 0.06), vec3(1.0, 0.95, 0.62), glow);
        vec3 col = mix(cyanSpark, sunEmber, vSun);
        gl_FragColor = vec4(col, smoothstep(1.0, 0.15, d) * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const cometPoints = new THREE.Points(cometGeo, cometMat);
  cometPoints.renderOrder = 4;
  holoGroup.add(cometPoints);

  function update(elapsed, state) {
    const pinch = Math.pow(Math.sin(Math.min(1, Math.max(0, state.assemble)) * Math.PI), 2.2);
    const burst = Math.pow(Math.sin(Math.min(1, Math.max(0, state.burst)) * Math.PI), 2.0);
    const transGlow = Math.max(pinch, burst);

    uniforms.uTime.value = elapsed;
    uniforms.uAssemble.value = state.assemble;
    uniforms.uSun.value = state.sun ?? 0;
    uniforms.uBurst.value = state.burst;
    uniforms.uPulse.value = state.pulse;
    uniforms.uVoice.value = state.voice;
    uniforms.uTransGlow.value = transGlow;
  }

  return { holoGroup, uniforms, update };
}
