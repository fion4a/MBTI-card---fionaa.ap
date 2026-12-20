/* // BARU: intro_3.js — Bunga organik lebih besar (26-30% unit, maks 190px), cincin tipis 1.5px, ikan Bezier 34px, latar vignette + 40 partikel kilau */
(function () {
  window.OceanIntro = true;
  const screen = document.getElementById("intro-screen");
  const canvas = document.getElementById("intro-canvas");
  const prompt = document.getElementById("intro-prompt");
  const page = document.getElementById("card-page");
  if (!screen || !canvas || !prompt || !page) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  prompt.textContent = "Putar otomatis & buka";
  prompt.setAttribute("aria-label", "Putar otomatis dan buka halaman kartu");
  prompt.style.fontFamily = "'Fredoka', sans-serif";
  prompt.style.fontWeight = "600";
  prompt.style.letterSpacing = "0.06em";
  prompt.style.color = "#03192e";
  prompt.style.background = "#ffd27a";
  prompt.style.borderColor = "#ffd27a";
  prompt.style.top = "auto";
  prompt.style.bottom = "clamp(18px, 4.5vh, 44px)";

  const REQUIRED_TURN = Math.PI * 4; // 720 derajat
  const MIN_ANGLE_STEP = (1.5 * Math.PI) / 180;
  const TICK_COUNT = 4; // // DIUBAH: Tick pada 0, 180, 360, 540, 720 derajat

  // // DIUBAH: Variasi kelopak agar tidak identik (panjang ±8%, lebar ±10%, sudut ±3 derajat)
  function makePetalSeeds(count, baseOffset) {
    return Array.from({ length: count }, (_, i) => {
      const s1 = Math.sin((i + 1 + baseOffset) * 12.9898);
      const s2 = Math.cos((i + 1 + baseOffset) * 78.233);
      const s3 = Math.sin((i + 1 + baseOffset) * 37.719);
      return {
        lenMul: 1 + s1 * 0.08,
        widMul: 1 + s2 * 0.1,
        angOffset: s3 * ((3 * Math.PI) / 180)
      };
    });
  }
  const outerPetalSeeds = makePetalSeeds(8, 0);
  const innerPetalSeeds = makePetalSeeds(8, 10);

  // // DIUBAH: 11 ikan dalam 3 lapisan (belakang 0.6, tengah 0.85, depan 1.0) dengan ukuran dasar 34 px
  const fishColors = ["#fff1f7", "#ff9bc2", "#7fe9f7"];
  const fishList = [
    ...Array.from({ length: 4 }, (_, i) => ({
      layer: "back",
      layerScale: 0.6,
      layerAlpha: 0.52,
      angle: (Math.PI * 2 * i) / 4 + 0.3,
      radiusMul: 1.02 + (i % 2) * 0.09,
      speed: (0.18 + i * 0.03) * (i % 2 === 0 ? 1 : -1),
      dir: i % 2 === 0 ? 1 : -1,
      wagFreq: 0.008 + i * 0.0015,
      wagPhase: i * 1.1,
      bobPhase: i * 1.7,
      speedPhase: i * 2.3,
      color: fishColors[i % 3],
      scatterX: 0, scatterY: 0, scatterVx: 0, scatterVy: 0
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      layer: "mid",
      layerScale: 0.85,
      layerAlpha: 0.78,
      angle: (Math.PI * 2 * i) / 4 + 0.75,
      radiusMul: 1.2 + (i % 2) * 0.1,
      speed: (0.24 + i * 0.035) * (i % 3 === 1 ? -1 : 1),
      dir: i % 3 === 1 ? -1 : 1,
      wagFreq: 0.01 + i * 0.0018,
      wagPhase: i * 1.5,
      bobPhase: i * 2.1,
      speedPhase: i * 1.4,
      color: fishColors[(i + 1) % 3],
      scatterX: 0, scatterY: 0, scatterVx: 0, scatterVy: 0
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      layer: "front",
      layerScale: 1.0,
      layerAlpha: 0.98,
      angle: (Math.PI * 2 * i) / 3 + 0.2,
      radiusMul: 1.36 + i * 0.08,
      speed: 0.3 + i * 0.04,
      dir: 1,
      wagFreq: 0.012 + i * 0.002,
      wagPhase: i * 2.1,
      bobPhase: i * 2.6,
      speedPhase: i * 1.9,
      color: fishColors[(i + 2) % 3],
      scatterX: 0, scatterY: 0, scatterVx: 0, scatterVy: 0
    }))
  ];

  const orbitingPetals = Array.from({ length: 6 }, (_, i) => ({
    angle: (Math.PI * 2 * i) / 6,
    speed: 0.14 + (i % 3) * 0.06,
    scale: 0.22 + (i % 2) * 0.06
  }));

  const ambientBubbles = Array.from({ length: 20 }, (_, i) => ({
    x: ((i * 193 + 61) % 997) / 997,
    y: ((i * 127 + 41) % 991) / 991,
    radius: 2 + (i % 6) * 1.0,
    speed: 25 + ((i * 17) % 36),
    wobblePhase: i * 1.37,
    wobbleAmp: 6 + (i % 4) * 3
  }));

  // // BARU: 40 partikel halus berkilau (1-2 px) melayang pelan
  const sparkles = Array.from({ length: 40 }, (_, i) => ({
    x: ((i * 251 + 37) % 997) / 997,
    y: ((i * 179 + 83) % 991) / 991,
    size: 1 + (i % 2),
    vx: (((i * 43) % 11) - 5) * 1.6,
    vy: -4 - (i % 5) * 2.2,
    phase: i * 0.9
  }));

  const diagonalRays = Array.from({ length: 4 }, (_, i) => ({
    xRatio: 0.14 + i * 0.24,
    widthRatio: 0.09 + (i % 2) * 0.04,
    speed: 0.00018 + i * 0.00004,
    phase: i * 1.4
  }));

  const burstBubbles = [];
  const fallingPetals = [];

  const bgCache = document.createElement("canvas");
  const bgCtx = bgCache.getContext("2d");

  let width = 0;
  let height = 0;
  let unit = 0;
  let dpr = 1;

  let rotation = 0;
  let progress = 0;
  let spinVelocity = 0;
  let pointerId = null;
  let previousAngle = 0;
  let lastInteraction = performance.now();
  let lastSpinSound = 0;
  let counterHintUntil = 0;

  let knobScaleUntil = 0;
  let flowerPulseStart = -1;
  let lastTickIndex = 0;

  let autoOpen = null;
  let openState = null;
  let finished = false;
  let frameId = 0;
  let introStart = performance.now();
  let lastFrame = introStart;

  function power2Out(t) { return 1 - Math.pow(1 - t, 2); }
  function power2InOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function power3Out(t) { return 1 - Math.pow(1 - t, 3); }
  function backOut(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  // // DIUBAH: Radius bunga 26-30% sisi terkecil layar (maks 190 px)
  function getLayout() {
    const topMargin = 24;
    const subSize = Math.round(Math.max(11, Math.min(14, width * 0.024)));
    const titleSize = Math.round(Math.max(28, Math.min(48, width * 0.058)));
    const titleBottom = topMargin + subSize + 10 + titleSize;
    const fr = Math.min(unit * 0.28, 190);
    const ringR = Math.min(fr * 1.48, (height - titleBottom - 84) * 0.45);
    const cy = Math.max(titleBottom + ringR + 18, height * 0.52);
    return { topMargin, subSize, titleSize, fr, ringR, cx: width * 0.5, cy };
  }

  // // DIUBAH: Latar gradasi #0e3a63 -> #03192e + vignette gelap tepi (alpha 0.55)
  function renderBgCache() {
    bgCache.width = Math.max(1, Math.round(width * dpr));
    bgCache.height = Math.max(1, Math.round(height * dpr));
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxR = Math.hypot(cx, cy);

    const grad = bgCtx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    grad.addColorStop(0, "#0e3a63");
    grad.addColorStop(1, "#03192e");
    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, width, height);

    const vignette = bgCtx.createRadialGradient(cx, cy, maxR * 0.35, cx, cy, maxR);
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(1, 10, 22, 0.55)");
    bgCtx.fillStyle = vignette;
    bgCtx.fillRect(0, 0, width, height);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    unit = Math.min(width, height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderBgCache();
  }

  function drawAtmosphere(now, beamAlpha, cx) {
    if (beamAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = beamAlpha;
      const sway = reducedMotion ? 0 : Math.sin(now * 0.00035) * 0.06;
      ctx.translate(cx, -height * 0.08);
      ctx.rotate(sway);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-width * 0.42, height * 1.15);
      ctx.lineTo(width * 0.42, height * 1.15);
      ctx.closePath();
      const beamGrad = ctx.createLinearGradient(0, 0, 0, height * 1.1);
      beamGrad.addColorStop(0, "rgba(255, 236, 220, 0.17)");
      beamGrad.addColorStop(0.7, "rgba(255, 236, 220, 0.05)");
      beamGrad.addColorStop(1, "rgba(255, 236, 220, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fill();
      ctx.restore();
    }

    const shift = reducedMotion ? 0 : (now * 0.006) % 26;
    ctx.save();
    ctx.fillStyle = "rgba(92, 224, 245, 0.05)";
    for (let x = -26 + shift; x < width; x += 26) {
      ctx.fillRect(x, 0, 7, height);
    }
    ctx.restore();

    if (!reducedMotion) {
      diagonalRays.forEach((ray) => {
        const offset = Math.sin(now * ray.speed + ray.phase) * width * 0.05;
        const rx = width * ray.xRatio + offset;
        const rw = width * ray.widthRatio;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + rw, 0);
        ctx.lineTo(rx + rw + height * 0.35, height);
        ctx.lineTo(rx + height * 0.35, height);
        ctx.closePath();
        const rg = ctx.createLinearGradient(rx, 0, rx + height * 0.35, height);
        rg.addColorStop(0, "rgba(92, 224, 245, 0.06)");
        rg.addColorStop(1, "rgba(92, 224, 245, 0)");
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.restore();
      });
    }
  }

  function tracePetalPath(len, wid) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.28, -wid * 0.85, -len * 0.82, 0, -len);
    ctx.bezierCurveTo(wid * 0.85, -len * 0.82, wid, -len * 0.28, 0, 0);
    ctx.closePath();
  }

  // // DIUBAH: Bunga dengan variasi kelopak, urat tipis, dan gradasi inti emas -> pink -> tepi putih lembut
  function drawPinkFlower(cx, cy, radius, rot, scale, alpha, glowBoost) {
    if (scale <= 0.01 || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);

    // Cahaya lembut #5ce0f5 alpha 0.12 di belakang bunga + halo pink #ec8aa0
    const aquaGlow = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 1.9);
    aquaGlow.addColorStop(0, "rgba(92, 224, 245, 0.12)");
    aquaGlow.addColorStop(1, "rgba(92, 224, 245, 0)");
    ctx.fillStyle = aquaGlow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
    ctx.fill();

    const haloR = radius * (1.45 + glowBoost * 0.35);
    const halo = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, haloR);
    halo.addColorStop(0, `rgba(236, 138, 160, ${0.3 + glowBoost * 0.26})`);
    halo.addColorStop(1, "rgba(236, 138, 160, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();

    orbitingPetals.forEach((op) => {
      ctx.save();
      ctx.globalAlpha = alpha * 0.72;
      const px = Math.cos(op.angle) * radius * 1.38 * scale;
      const py = Math.sin(op.angle) * radius * 1.38 * scale;
      ctx.translate(px, py);
      ctx.rotate(op.angle + Math.PI / 2);
      ctx.scale(op.scale * scale, op.scale * scale);
      tracePetalPath(radius * 0.55, radius * 0.2);
      ctx.fillStyle = "#ffe1e6";
      ctx.fill();
      ctx.restore();
    });

    ctx.scale(scale, scale);
    ctx.rotate(rot);

    // 8 kelopak luar tidak identik + urat tipis + tepi putih lembut
    for (let i = 0; i < 8; i++) {
      const seed = outerPetalSeeds[i];
      const pLen = radius * seed.lenMul;
      const pWid = radius * 0.34 * seed.widMul;
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8 + seed.angOffset);
      tracePetalPath(pLen, pWid);
      const outerGrad = ctx.createLinearGradient(0, 0, 0, -pLen);
      outerGrad.addColorStop(0, "#c9964e");
      outerGrad.addColorStop(0.22, "#ec8aa0");
      outerGrad.addColorStop(0.75, "#f7b9c3");
      outerGrad.addColorStop(1, "#fff5f7");
      ctx.fillStyle = outerGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.68)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Urat tipis dari pusat ke ujung
      ctx.beginPath();
      ctx.moveTo(0, -pLen * 0.14);
      ctx.quadraticCurveTo(pWid * 0.08, -pLen * 0.52, 0, -pLen * 0.88);
      ctx.strokeStyle = "rgba(176, 82, 108, 0.38)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    // 8 kelopak dalam tidak identik + urat tipis
    for (let i = 0; i < 8; i++) {
      const seed = innerPetalSeeds[i];
      const pLen = radius * 0.72 * seed.lenMul;
      const pWid = radius * 0.25 * seed.widMul;
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8 + Math.PI / 8 + seed.angOffset);
      tracePetalPath(pLen, pWid);
      const innerGrad = ctx.createLinearGradient(0, 0, 0, -pLen);
      innerGrad.addColorStop(0, "#f6dfb1");
      innerGrad.addColorStop(0.35, "#f7b9c3");
      innerGrad.addColorStop(0.85, "#ffe1e6");
      innerGrad.addColorStop(1, "#ffffff");
      ctx.fillStyle = innerGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -pLen * 0.16);
      ctx.quadraticCurveTo(-pWid * 0.08, -pLen * 0.52, 0, -pLen * 0.86);
      ctx.strokeStyle = "rgba(196, 105, 128, 0.32)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    // Inti emas
    const coreR = radius * 0.21;
    const coreGrad = ctx.createRadialGradient(-coreR * 0.2, -coreR * 0.2, 1, 0, 0, coreR);
    coreGrad.addColorStop(0, "#fbe3c8");
    coreGrad.addColorStop(0.55, "#f6dfb1");
    coreGrad.addColorStop(1, "#c9964e");
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.restore();
  }

  // // DIUBAH: Ikan ukuran dasar 34 px dengan kurva Bezier, sirip punggung & perut, ekor bergoyang sinusoidal
  function drawFish(x, y, baseSize, angle, color, wag, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);
    const s = baseSize / 34;
    ctx.scale(s, s);

    // Sirip punggung & perut kecil
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.quadraticCurveTo(-6, -15, -13, -12);
    ctx.quadraticCurveTo(-9, -6, -7, -5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-3, 6);
    ctx.quadraticCurveTo(-7, 13, -12, 11);
    ctx.quadraticCurveTo(-8, 6, -6, 5);
    ctx.closePath();
    ctx.fill();

    // Ekor bergoyang sinusoidal
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-22, -6 + wag * 4, -29, -11 + wag * 6);
    ctx.quadraticCurveTo(-25, wag * 2, -29, 11 + wag * 6);
    ctx.quadraticCurveTo(-22, 6 + wag * 4, -14, 0);
    ctx.closePath();
    ctx.fill();

    // Badan kurva Bezier
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.bezierCurveTo(15, -10, -4, -11, -15, 0);
    ctx.bezierCurveTo(-4, 11, 15, 10, 19, 0);
    ctx.closePath();
    ctx.fill();

    // Mata kecil
    ctx.beginPath();
    ctx.arc(11, -2, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = "#03192e";
    ctx.fill();
    ctx.restore();
  }

  function drawAmbientBubbles(now) {
    ambientBubbles.forEach((b) => {
      const x = b.x * width + (reducedMotion ? 0 : Math.sin(now * 0.0015 + b.wobblePhase) * b.wobbleAmp);
      const y = b.y * height;
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.beginPath();
      ctx.arc(x, y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(92, 224, 245, 0.14)";
      ctx.fill();
      ctx.strokeStyle = "rgba(242, 251, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x - b.radius * 0.3, y - b.radius * 0.3, Math.max(1, b.radius * 0.28), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.fill();
      ctx.restore();
    });
  }

  function drawSparkles(now) {
    if (reducedMotion) return;
    sparkles.forEach((sp) => {
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(now * 0.002 + sp.phase));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#f2fbff";
      ctx.beginPath();
      ctx.arc(sp.x * width, sp.y * height, sp.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function triggerOpenSequence(now) {
    if (openState || finished) return;
    openState = { start: now };

    if (window.OceanAudio) {
      window.OceanAudio.enableFromInteraction();
      window.OceanAudio.play("splash");
    }

    prompt.style.transition = "opacity 450ms ease, transform 450ms ease";
    prompt.classList.add("is-hidden");
    prompt.disabled = true;

    if (!reducedMotion) {
      const { cx, cy, fr } = getLayout();
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        fallingPetals.push({
          x: cx + Math.cos(a) * fr * 0.35,
          y: cy + Math.sin(a) * fr * 0.35,
          vx: (Math.random() - 0.5) * 42,
          vy: (0.35 + Math.random() * 0.55) * 140,
          scale: 0.55 + Math.random() * 0.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 2.4,
          alpha: 1
        });
      }
      for (let i = 0; i < 24; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 210;
        burstBubbles.push({
          x: cx, y: cy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 3 + Math.random() * 7,
          color: i % 2 === 0 ? "#ff9bc2" : "#7fe9f7",
          alpha: 0.9
        });
      }
      fishList.forEach((f) => {
        const rx = fr * f.radiusMul;
        const ry = rx * 0.72;
        f.scatterX = cx + Math.cos(f.angle) * rx;
        f.scatterY = cy + Math.sin(f.angle) * ry;
        const dirA = Math.atan2(f.scatterY - cy, f.scatterX - cx);
        const spd = 340 + Math.random() * 180;
        f.scatterVx = Math.cos(dirA) * spd;
        f.scatterVy = Math.sin(dirA) * spd;
      });
    }

    if (reducedMotion) {
      screen.style.transition = "opacity 300ms ease";
      screen.style.opacity = "0";
      window.setTimeout(completeIntro, 320);
    } else {
      window.setTimeout(() => {
        screen.style.transformOrigin = "50% 50%";
        screen.style.transition = "transform 750ms cubic-bezier(0.55, 0.055, 0.675, 0.19), opacity 450ms ease 550ms";
        screen.style.transform = "translateY(-24vh) scale(3)";
        screen.style.opacity = "0";
        window.setTimeout(completeIntro, 1020);
      }, 1000);
    }
  }

  function completeIntro() {
    if (finished) return;
    finished = true;
    screen.hidden = true;
    page.removeAttribute("aria-hidden");
    page.inert = false;
    document.body.classList.remove("intro-active");
    window.dispatchEvent(new Event("resize"));
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  function applyClockwiseProgress(delta, now) {
    if (openState || finished) return;
    if (delta > 0) {
      progress = Math.min(REQUIRED_TURN, progress + delta);
      rotation += delta * 0.25;
      spinVelocity = Math.min(4.5, spinVelocity + delta * 3);
      lastInteraction = now;
      knobScaleUntil = now + 150;

      const tickIndex = Math.floor((progress / REQUIRED_TURN) * TICK_COUNT);
      if (tickIndex > lastTickIndex) {
        lastTickIndex = tickIndex;
        flowerPulseStart = now;
      }

      if (window.OceanAudio && now - lastSpinSound > 240) {
        window.OceanAudio.enableFromInteraction();
        window.OceanAudio.play("spin");
        lastSpinSound = now;
      }

      if (progress >= REQUIRED_TURN) {
        triggerOpenSequence(now);
      }
    } else if (delta < -MIN_ANGLE_STEP) {
      counterHintUntil = now + 1200;
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bgCache, 0, 0, width, height);

    const elapsedIntro = (now - introStart) / 1000;
    const { topMargin, subSize, titleSize, fr, ringR, cx, cy } = getLayout();
    const ratio = clamp01(progress / REQUIRED_TURN);

    const beamAlpha = reducedMotion ? 1 : power2Out(clamp01(elapsedIntro / 1.4));
    drawAtmosphere(now, beamAlpha, cx);
    drawSparkles(now);
    drawAmbientBubbles(now);

    const subEnter = reducedMotion ? 1 : power3Out(clamp01((elapsedIntro - 0.2) / 0.6));
    const titleEnter = reducedMotion ? 1 : power3Out(clamp01((elapsedIntro - 0.32) / 0.65));
    const openFadeOut = openState ? clamp01(1 - (now - openState.start) / 450) : 1;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.globalAlpha = 0.85 * subEnter * openFadeOut;
    ctx.fillStyle = "#8fc7dc";
    ctx.font = `400 ${subSize}px 'Fredoka', sans-serif`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0.3em";
    ctx.fillText("SEBUAH PERTUNJUKAN UNTUK", cx, topMargin + (1 - subEnter) * 10);

    ctx.globalAlpha = titleEnter * openFadeOut;
    ctx.fillStyle = "#f2fbff";
    ctx.font = `800 ${titleSize}px 'Baloo 2', sans-serif`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0px";
    ctx.fillText("Eksplorasi Tipe Kepribadian", cx, topMargin + subSize + 8 + (1 - titleEnter) * 10);
    ctx.restore();

    // // DIUBAH: Cincin 1.5 px alpha 0.12, knob 9 px (radius 4.5 px), tick hanya di 0/180/360/540/720, tanpa panah lengkung
    const ringAlpha = (reducedMotion ? 1 : clamp01((elapsedIntro - 1.2) / 0.5)) * openFadeOut;
    const isSpinningGlow = knobScaleUntil > now;
    ctx.save();
    ctx.globalAlpha = ringAlpha;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = isSpinningGlow ? "rgba(92, 224, 245, 0.24)" : "rgba(92, 224, 245, 0.12)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Tick hanya di 0, 180, 360, 540, 720 derajat (atas & bawah cincin)
    [-Math.PI / 2, Math.PI / 2].forEach((ta, idx) => {
      const rIn = ringR - 6;
      const rOut = ringR + 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ta) * rIn, cy + Math.sin(ta) * rIn);
      ctx.lineTo(cx + Math.cos(ta) * rOut, cy + Math.sin(ta) * rOut);
      ctx.strokeStyle = idx === 0 || ratio >= 0.25 ? "rgba(255, 210, 122, 0.7)" : "rgba(143, 199, 220, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    if (ratio > 0.005) {
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.strokeStyle = "#ffd27a";
      ctx.lineWidth = isSpinningGlow ? 2.5 : 1.5;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    const knobAngle = -Math.PI / 2 + Math.PI * 2 * ratio;
    const knobX = cx + Math.cos(knobAngle) * ringR;
    const knobY = cy + Math.sin(knobAngle) * ringR;
    const knobScale = isSpinningGlow ? 1.15 : 1;

    ctx.save();
    ctx.translate(knobX, knobY);
    ctx.scale(knobScale, knobScale);
    ctx.shadowColor = "rgba(255, 210, 122, 0.8)";
    ctx.shadowBlur = isSpinningGlow ? 12 : 7;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2); // diameter 9 px
    ctx.fillStyle = "#ffd27a";
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // // DIUBAH: Ikan ukuran dasar 34 px + gerak naik-turun ~6 px
    const frontWiden = 1 + Math.min(0.14, spinVelocity * 0.032);
    fishList.forEach((f) => {
      if (openState && !reducedMotion) {
        const openAge = (now - openState.start) / 1000;
        const alpha = clamp01(1 - openAge / 0.85) * f.layerAlpha;
        const angle = Math.atan2(f.scatterVy, f.scatterVx);
        drawFish(f.scatterX, f.scatterY, 34 * f.layerScale, angle, f.color, 0, alpha);
      } else {
        const widen = f.layer === "front" ? frontWiden : 1;
        const rx = fr * f.radiusMul * widen;
        const ry = rx * 0.72;
        const bobY = reducedMotion ? 0 : Math.sin(now * 0.0022 + f.bobPhase) * 6;
        const x = cx + Math.cos(f.angle) * rx;
        const y = cy + Math.sin(f.angle) * ry + bobY;
        const tx = -Math.sin(f.angle) * rx * f.dir;
        const ty = Math.cos(f.angle) * ry * f.dir;
        const heading = Math.atan2(ty, tx);
        const wag = reducedMotion ? 0 : Math.sin(now * f.wagFreq + f.wagPhase);
        const enterA = reducedMotion ? 1 : clamp01((elapsedIntro - 0.6) / 0.8);
        drawFish(x, y, 34 * f.layerScale, heading, f.color, wag, enterA * f.layerAlpha * openFadeOut);
      }
    });

    const flowerEnterT = reducedMotion ? 1 : clamp01((elapsedIntro - 1.2) / 0.85);
    const flowerEnterScale = reducedMotion ? 1 : backOut(flowerEnterT);
    let tickPulse = 1;
    if (flowerPulseStart > 0 && now - flowerPulseStart < 200) {
      const pt = (now - flowerPulseStart) / 200;
      tickPulse = 1 + Math.sin(power2Out(pt) * Math.PI) * 0.04;
    }
    let flowerScale = flowerEnterScale * tickPulse;
    let flowerAlpha = flowerEnterT;
    if (openState) {
      const shrinkT = clamp01((now - openState.start) / 600);
      flowerScale *= 1 - shrinkT;
      flowerAlpha *= 1 - shrinkT;
    }
    drawPinkFlower(cx, cy, fr, rotation, flowerScale, flowerAlpha, Math.min(1, spinVelocity * 0.35));

    burstBubbles.forEach((b) => {
      if (b.alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.restore();
    });

    fallingPetals.forEach((p) => {
      if (p.alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(p.scale, p.scale);
      tracePetalPath(28, 11);
      ctx.fillStyle = "#f7b9c3";
      ctx.fill();
      ctx.restore();
    });

    const hintEnter = reducedMotion ? 1 : power2Out(clamp01((elapsedIntro - 1.4) / 0.45));
    let hintText = "Putar pusarannya melingkar";
    if (openState) hintText = "Pertunjukan dimulai";
    else if (ratio >= 0.99) hintText = "Pusarannya terbuka…";
    else if (counterHintUntil > now) hintText = "Putar searah jarum jam";
    else if (progress > 0.05) hintText = `Tergulung ${Math.round(ratio * 100)}%`;

    const maxHintY = height - 86;
    const idealHintY = cy + ringR + 24;
    const hintY = Math.min(idealHintY, maxHintY);
    const hintFont = idealHintY > maxHintY
      ? 13
      : Math.round(Math.max(13, Math.min(17, width * 0.032)));

    ctx.save();
    ctx.globalAlpha = hintEnter * openFadeOut;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f2fbff";
    ctx.font = `600 ${hintFont}px 'Fredoka', sans-serif`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0.06em";
    ctx.fillText(hintText, cx, hintY);
    ctx.restore();

    if (openState && !reducedMotion) {
      const flashAge = now - openState.start;
      if (flashAge >= 0 && flashAge <= 200) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - flashAge / 200) * 0.25})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }
  }

  function update(now) {
    if (document.hidden) {
      frameId = 0;
      return;
    }
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (autoOpen && !openState) {
      const t = clamp01((now - autoOpen.start) / autoOpen.duration);
      const eased = power2InOut(t);
      const nextProgress = autoOpen.fromProgress + (REQUIRED_TURN - autoOpen.fromProgress) * eased;
      const delta = nextProgress - progress;
      progress = nextProgress;
      rotation += delta * 0.35;
      spinVelocity = 3.5;
      if (t >= 1) {
        autoOpen = null;
        triggerOpenSequence(now);
      }
    } else if (!openState && pointerId === null && now - lastInteraction > 3000 && progress > 0) {
      progress = Math.max(0, progress - dt * 1.1);
      lastTickIndex = Math.floor((progress / REQUIRED_TURN) * TICK_COUNT);
    }

    spinVelocity *= Math.pow(0.92, dt * 60);
    if (spinVelocity < 0.005) spinVelocity = 0;

    if (!reducedMotion) {
      const frontBoost = 1 + spinVelocity * 1.5;
      fishList.forEach((f) => {
        if (openState) {
          f.scatterX += f.scatterVx * dt;
          f.scatterY += f.scatterVy * dt;
        } else {
          // Variasi kecepatan ±20% per ikan
          const speedVar = 1 + Math.sin(now * 0.0011 + f.speedPhase) * 0.2;
          const boost = f.layer === "front" ? frontBoost : 1 + spinVelocity * 0.45;
          f.angle += f.speed * speedVar * boost * dt;
        }
      });

      orbitingPetals.forEach((op) => {
        op.angle += op.speed * dt;
      });

      const bubbleBoost = 1 + Math.min(0.8, spinVelocity * 0.22);
      ambientBubbles.forEach((b) => {
        b.y -= ((b.speed * bubbleBoost) / Math.max(300, height)) * dt;
        if (b.y < -0.03) b.y = 1.03;
      });

      sparkles.forEach((sp) => {
        sp.x = (sp.x + (sp.vx / Math.max(300, width)) * dt + 1) % 1;
        sp.y = (sp.y + (sp.vy / Math.max(300, height)) * dt + 1) % 1;
      });

      for (let i = burstBubbles.length - 1; i >= 0; i--) {
        const b = burstBubbles[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.alpha -= dt * 0.9;
        if (b.alpha <= 0) burstBubbles.splice(i, 1);
      }

      for (let i = fallingPetals.length - 1; i >= 0; i--) {
        const p = fallingPetals[i];
        p.x += p.vx * dt + Math.sin(now * 0.003 + i) * 14 * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        if (p.y > height + 40) p.alpha = 0;
      }
    }

    draw(now);

    if (!finished) frameId = requestAnimationFrame(update);
    else frameId = 0;
  }

  function pointAngle(event) {
    const { cx, cy } = getLayout();
    return Math.atan2(event.clientY - cy, event.clientX - cx);
  }

  screen.addEventListener("pointerdown", (event) => {
    if (openState || autoOpen || finished || event.target.closest("#intro-prompt")) return;
    pointerId = event.pointerId;
    previousAngle = pointAngle(event);
    lastInteraction = performance.now();
    screen.classList.add("is-dragging");
    screen.setPointerCapture(event.pointerId);
    if (window.OceanAudio) window.OceanAudio.enableFromInteraction();
    event.preventDefault();
  });

  screen.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointerId || openState || autoOpen || finished) return;
    const angle = pointAngle(event);
    const delta = Math.atan2(Math.sin(angle - previousAngle), Math.cos(angle - previousAngle));
    previousAngle = angle;
    if (Math.abs(delta) < MIN_ANGLE_STEP) return;
    applyClockwiseProgress(delta, performance.now());
    event.preventDefault();
  });

  function endDrag(event) {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    screen.classList.remove("is-dragging");
    lastInteraction = performance.now();
  }
  screen.addEventListener("pointerup", endDrag);
  screen.addEventListener("pointercancel", endDrag);

  screen.addEventListener("wheel", (event) => {
    if (openState || autoOpen || finished) return;
    event.preventDefault();
    const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    const step = Math.min(0.45, Math.abs(raw) * 0.0028);
    if (step > MIN_ANGLE_STEP) applyClockwiseProgress(step, performance.now());
  }, { passive: false });

  window.addEventListener("keydown", (event) => {
    if (openState || autoOpen || finished) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      applyClockwiseProgress(0.32, performance.now());
    }
  });

  prompt.addEventListener("click", () => {
    if (openState || autoOpen || finished) return;
    const now = performance.now();
    if (window.OceanAudio) {
      window.OceanAudio.enableFromInteraction();
      window.OceanAudio.play("spin");
    }
    if (reducedMotion) {
      progress = REQUIRED_TURN;
      triggerOpenSequence(now);
      return;
    }
    const ratio = clamp01(progress / REQUIRED_TURN);
    autoOpen = {
      start: now,
      duration: (0.4 + (1 - ratio)) * 1000,
      fromProgress: progress
    };
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !frameId && !finished) {
      lastFrame = performance.now();
      frameId = requestAnimationFrame(update);
    }
  });
  window.addEventListener("resize", resize);

  resize();
  frameId = requestAnimationFrame(update);
})();
