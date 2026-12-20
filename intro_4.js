/* // BARU: intro_4.js — Konsep jendela bulat (porthole) kapal selam, teks minimal, bunga organik, 9 ikan 3 lapisan, dan caustic */
(function () {
  window.OceanIntro = true;
  const screen = document.getElementById("intro-screen");
  const canvas = document.getElementById("intro-canvas");
  const prompt = document.getElementById("intro-prompt");
  const page = document.getElementById("card-page");
  if (!screen || !canvas || !prompt || !page) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // // BARU: Tombol cadangan satu kata "Buka"
  prompt.textContent = "Buka";
  prompt.setAttribute("aria-label", "Buka eksplorasi tipe kepribadian");
  prompt.style.fontFamily = "'Fredoka', sans-serif";
  prompt.style.fontWeight = "600";
  prompt.style.letterSpacing = "0.06em";
  prompt.style.color = "#03192e";
  prompt.style.background = "#ffd27a";
  prompt.style.borderColor = "#ffd27a";
  prompt.style.top = "auto";
  prompt.style.bottom = "clamp(18px, 4.5vh, 42px)";

  const REQUIRED_TURN = Math.PI * 4; // 720 derajat
  const MIN_ANGLE_STEP = (1.5 * Math.PI) / 180;

  // // BARU: Seed tetap untuk kelopak organik (panjang ±10%, lebar ±12%, sudut ±4°)
  function makePetalSeeds(count, seedOffset) {
    return Array.from({ length: count }, (_, i) => {
      const s1 = Math.sin((i + 1 + seedOffset) * 19.31);
      const s2 = Math.cos((i + 1 + seedOffset) * 47.17);
      const s3 = Math.sin((i + 1 + seedOffset) * 83.41);
      return {
        lenMul: 1 + s1 * 0.1,
        widMul: 1 + s2 * 0.12,
        angOffset: s3 * ((4 * Math.PI) / 180)
      };
    });
  }
  const outerSeeds = makePetalSeeds(8, 1);
  const innerSeeds = makePetalSeeds(8, 17);

  // // BARU: 9 ikan dalam 3 lapisan (4 belakang, 3 tengah, 2 depan)
  const baseFishColors = ["#fff1f7", "#ff9bc2", "#7fe9f7"];
  const fishList = [
    ...Array.from({ length: 4 }, (_, i) => ({
      layer: "back", scale: 0.45, alpha: 0.4, blur: 1,
      angle: (Math.PI * 2 * i) / 4 + 0.4,
      radiusMul: 0.46 + (i % 2) * 0.1,
      speed: (0.19 + i * 0.03) * (i % 2 === 0 ? 1 : -1),
      dir: i % 2 === 0 ? 1 : -1,
      wagAmp: 4 + (i % 3),
      wagFreq: 0.008 + i * 0.0012,
      wagPhase: i * 1.1,
      bobPhase: i * 1.6,
      speedPhase: i * 2.1,
      color: baseFishColors[i % 3]
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      layer: "mid", scale: 0.7, alpha: 0.75, blur: 0,
      angle: (Math.PI * 2 * i) / 3 + 0.85,
      radiusMul: 0.62 + (i % 2) * 0.09,
      speed: (0.25 + i * 0.035) * (i === 1 ? -1 : 1),
      dir: i === 1 ? -1 : 1,
      wagAmp: 5 + (i % 2),
      wagFreq: 0.01 + i * 0.0015,
      wagPhase: i * 1.7,
      bobPhase: i * 2.2,
      speedPhase: i * 1.5,
      color: baseFishColors[(i + 1) % 3]
    })),
    ...Array.from({ length: 2 }, (_, i) => ({
      layer: "front", scale: 1.0, alpha: 0.95, blur: 0,
      angle: Math.PI * i + 0.3,
      radiusMul: 0.76 + i * 0.06,
      speed: 0.32 + i * 0.05,
      dir: 1,
      wagAmp: 6 + i,
      wagFreq: 0.012 + i * 0.002,
      wagPhase: i * 2.3,
      bobPhase: i * 2.7,
      speedPhase: i * 1.8,
      color: baseFishColors[(i + 2) % 3]
    }))
  ];

  // // BARU: 14 gelembung di dalam jendela bulat (ukuran 3–10 px)
  const portBubbles = Array.from({ length: 14 }, (_, i) => ({
    xRatio: -0.75 + ((i * 197) % 150) / 100,
    yRatio: -0.8 + ((i * 131) % 160) / 100,
    diameter: 3 + (i % 8),
    speed: 0.22 + (i % 5) * 0.06,
    phase: i * 1.25
  }));

  const burstBubbles = [];
  const fallingPetals = [];

  const outerBgCache = document.createElement("canvas");
  const outerBgCtx = outerBgCache.getContext("2d");

  let width = 0;
  let height = 0;
  let unit = 0;
  let dpr = 1;

  let rotation = 0;
  let progress = 0;
  let spinVelocity = 0;
  let pointerId = null;
  let previousAngle = 0;
  let lastSpinSound = 0;

  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  let lastQuarter = 0;
  let shakeUntil = 0;
  let autoOpen = null;
  let openState = null; // { start }
  let finished = false;
  let frameId = 0;
  let introStart = performance.now();
  let lastFrame = introStart;

  function power2Out(t) { return 1 - Math.pow(1 - t, 2); }
  function power2InOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function power3Out(t) { return 1 - Math.pow(1 - t, 3); }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function getLayout() {
    const titleSize = Math.round(Math.max(26, Math.min(44, width * 0.046)));
    const titleY = Math.max(20, height * 0.045);
    const flowerR = Math.min(unit * 0.3, 220);
    const portR = Math.min(flowerR * 1.12, (height - titleY - titleSize - 110) * 0.46);
    const cx = width * 0.5;
    const cy = Math.max(titleY + titleSize + portR + 24, height * 0.52);
    return { titleSize, titleY, flowerR, portR, cx, cy };
  }

  // // BARU: Cache latar luar yang lebih gelap dan kabur (blur 6px)
  function renderOuterBgCache() {
    outerBgCache.width = Math.max(1, Math.round(width * dpr));
    outerBgCache.height = Math.max(1, Math.round(height * dpr));
    outerBgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    outerBgCtx.save();
    if ("filter" in outerBgCtx) outerBgCtx.filter = "blur(6px)";
    const cx = width * 0.5;
    const cy = height * 0.5;
    const grad = outerBgCtx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy));
    grad.addColorStop(0, "#092a48");
    grad.addColorStop(1, "#020f1c");
    outerBgCtx.fillStyle = grad;
    outerBgCtx.fillRect(-12, -12, width + 24, height + 24);
    outerBgCtx.restore();
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    unit = Math.min(width, height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderOuterBgCache();
  }

  function tracePetalPath(len, wid) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.28, -wid * 0.85, -len * 0.82, 0, -len);
    ctx.bezierCurveTo(wid * 0.85, -len * 0.82, wid, -len * 0.28, 0, 0);
    ctx.closePath();
  }

  // // BARU: Bunga pink organik mengisi sebagian besar jendela (30% unit, maks 220 px)
  function drawOrganicFlower(cx, cy, radius, rot, scale, alpha) {
    if (scale <= 0.01 || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.rotate(rot);

    // 8 kelopak luar (#ec8aa0 -> #ffe1e6, stroke #fff3f6 alpha 0.4, urat gelap alpha 0.15)
    for (let i = 0; i < 8; i++) {
      const s = outerSeeds[i];
      const len = radius * s.lenMul;
      const wid = radius * 0.34 * s.widMul;
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8 + s.angOffset);
      tracePetalPath(len, wid);
      const grad = ctx.createLinearGradient(0, 0, 0, -len);
      grad.addColorStop(0, "#ec8aa0");
      grad.addColorStop(1, "#ffe1e6");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 243, 246, 0.4)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -len * 0.14);
      ctx.quadraticCurveTo(wid * 0.09, -len * 0.54, 0, -len * 0.9);
      ctx.strokeStyle = "rgba(110, 35, 58, 0.15)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    // 8 kelopak dalam
    for (let i = 0; i < 8; i++) {
      const s = innerSeeds[i];
      const len = radius * 0.72 * s.lenMul;
      const wid = radius * 0.25 * s.widMul;
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8 + Math.PI / 8 + s.angOffset);
      tracePetalPath(len, wid);
      const grad = ctx.createLinearGradient(0, 0, 0, -len);
      grad.addColorStop(0, "#ec8aa0");
      grad.addColorStop(1, "#ffe1e6");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 243, 246, 0.4)";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -len * 0.15);
      ctx.quadraticCurveTo(-wid * 0.08, -len * 0.52, 0, -len * 0.88);
      ctx.strokeStyle = "rgba(110, 35, 58, 0.15)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    // Inti emas #fbe3c8 -> #c9964e + titik terang kilau
    const coreR = radius * 0.2;
    const coreGrad = ctx.createRadialGradient(-coreR * 0.2, -coreR * 0.2, 1, 0, 0, coreR);
    coreGrad.addColorStop(0, "#fbe3c8");
    coreGrad.addColorStop(1, "#c9964e");
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-coreR * 0.26, -coreR * 0.26, coreR * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fill();
    ctx.restore();
  }

  // // BARU: Ikan kurva Bezier halus dengan sirip punggung, perut, dan ekor sinusoidal (4-7 px)
  function drawBezierFish(x, y, scale, angle, color, wagPx, alpha, blurPx) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (blurPx > 0 && "filter" in ctx) ctx.filter = `blur(${blurPx}px)`;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = color;
    // Sirip punggung & perut kecil
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.quadraticCurveTo(-6, -14, -12, -11);
    ctx.quadraticCurveTo(-8, -6, -6, -5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.quadraticCurveTo(-6, 12, -11, 10);
    ctx.quadraticCurveTo(-7, 5, -5, 4);
    ctx.closePath();
    ctx.fill();

    // Ekor bergoyang sinusoidal (amplitudo 4–7 px)
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.quadraticCurveTo(-21, -5 + wagPx * 0.6, -27, -10 + wagPx);
    ctx.quadraticCurveTo(-23, wagPx * 0.3, -27, 10 + wagPx);
    ctx.quadraticCurveTo(-21, 5 + wagPx * 0.6, -13, 0);
    ctx.closePath();
    ctx.fill();

    // Badan oval dengan lengkung punggung
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.bezierCurveTo(14, -10, -4, -10, -14, 0);
    ctx.bezierCurveTo(-4, 9, 14, 9, 18, 0);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(10, -2, 1.7, 0, Math.PI * 2);
    ctx.fillStyle = "#03192e";
    ctx.fill();
    ctx.restore();
  }

  // // BARU: Caustic lembut (kurva alpha 0.08) bergerak pelan di atas bunga
  function drawCaustics(cx, cy, portR, now) {
    if (reducedMotion) return;
    ctx.save();
    ctx.strokeStyle = "rgba(217, 248, 255, 0.08)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const shift = Math.sin(now * 0.0008 + i * 1.4) * portR * 0.25;
      const y = cy - portR * 0.55 + i * portR * 0.36;
      ctx.beginPath();
      ctx.moveTo(cx - portR, y);
      ctx.bezierCurveTo(cx - portR * 0.3, y - 24 + shift * 0.3, cx + portR * 0.3, y + 24 - shift * 0.3, cx + portR, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function triggerOpenSequence(now) {
    if (openState || finished) return;
    openState = { start: now };

    if (window.OceanAudio) {
      window.OceanAudio.enableFromInteraction();
      window.OceanAudio.play("splash");
    }

    prompt.style.transition = "opacity 450ms ease";
    prompt.classList.add("is-hidden");
    prompt.disabled = true;

    const { cx, cy, flowerR } = getLayout();
    if (!reducedMotion) {
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        fallingPetals.push({
          x: cx + Math.cos(a) * flowerR * 0.35,
          y: cy + Math.sin(a) * flowerR * 0.35,
          vx: (Math.random() - 0.5) * 48,
          vy: (0.4 + Math.random() * 0.5) * 145,
          scale: 0.55 + Math.random() * 0.45,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 2.2,
          alpha: 1
        });
      }
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 110 + Math.random() * 190;
        burstBubbles.push({
          x: cx, y: cy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 3 + Math.random() * 6,
          alpha: 0.9
        });
      }
    }

    const totalMs = reducedMotion ? 320 : 1150;
    window.setTimeout(() => {
      screen.style.transition = "opacity 450ms ease";
      screen.style.opacity = "0";
      window.setTimeout(completeIntro, 450);
    }, totalMs - 450);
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
      rotation += delta * 0.22;
      spinVelocity = Math.min(4.0, spinVelocity + delta * 2.8);

      // Getaran pelan 2 px selama 150 ms tiap kelipatan 25% progres
      const quarter = Math.floor((progress / REQUIRED_TURN) * 4);
      if (quarter > lastQuarter) {
        lastQuarter = quarter;
        shakeUntil = now + 150;
      }

      if (window.OceanAudio && now - lastSpinSound > 240) {
        window.OceanAudio.enableFromInteraction();
        window.OceanAudio.play("spin");
        lastSpinSound = now;
      }

      if (progress >= REQUIRED_TURN) {
        triggerOpenSequence(now);
      }
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(outerBgCache, 0, 0, width, height);

    const elapsedIntro = (now - introStart) / 1000;
    const { titleSize, titleY, flowerR, portR, cx, cy } = getLayout();
    const ratio = clamp01(progress / REQUIRED_TURN);

    // Animasi masuk bingkai jendela (scale 0.92 -> 1.0, power3.out, 900 ms)
    const enterPortT = reducedMotion ? 1 : power3Out(clamp01(elapsedIntro / 0.9));
    const portScale = 0.92 + 0.08 * enterPortT;

    // Getar pelan 2 px tiap 25% progres
    const shakeX = (!reducedMotion && shakeUntil > now) ? Math.sin(now * 0.09) * 2 : 0;
    const shakeY = (!reducedMotion && shakeUntil > now) ? Math.cos(now * 0.11) * 2 : 0;

    // Saat 100%, kaca bergeser ke atas dan menghilang (700 ms)
    const openT = openState ? clamp01((now - openState.start) / 700) : 0;
    const glassOffsetY = openState ? -openT * (portR * 2.2) : 0;
    const glassAlpha = openState ? 1 - openT : 1;

    // Judul tunggal: "Eksplorasi Tipe Kepribadian" (Baloo 2, 800)
    ctx.save();
    ctx.globalAlpha = enterPortT * glassAlpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#f2fbff";
    ctx.font = `800 ${titleSize}px 'Baloo 2', sans-serif`;
    ctx.fillText("Eksplorasi Tipe Kepribadian", cx, titleY);
    ctx.restore();

    const pCx = cx + shakeX;
    const pCy = cy + shakeY + glassOffsetY;
    const activePortR = portR * portScale;

    // Glow aqua jendela (#5ce0f5 alpha 0 -> 0.35 sesuai progres)
    if (ratio > 0.01 && glassAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = glassAlpha;
      const g = ctx.createRadialGradient(pCx, pCy, activePortR * 0.8, pCx, pCy, activePortR * 1.25);
      g.addColorStop(0, `rgba(92, 224, 245, ${ratio * 0.35})`);
      g.addColorStop(1, "rgba(92, 224, 245, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pCx, pCy, activePortR * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // // BARU: Isi jendela bulat (dibatasi dengan ctx.clip)
    ctx.save();
    ctx.globalAlpha = glassAlpha;
    ctx.beginPath();
    ctx.arc(pCx, pCy, activePortR, 0, Math.PI * 2);
    ctx.clip();

    const innerGrad = ctx.createRadialGradient(pCx, pCy, 10, pCx, pCy, activePortR);
    innerGrad.addColorStop(0, "#0e4970");
    innerGrad.addColorStop(1, "#03192e");
    ctx.fillStyle = innerGrad;
    ctx.fillRect(pCx - activePortR, pCy - activePortR, activePortR * 2, activePortR * 2);

    // Animasi masuk bunga & ikan setelah 400 ms (fade + scale, power2.out, 700 ms)
    const contentT = reducedMotion ? 1 : power2Out(clamp01((elapsedIntro - 0.4) / 0.7));
    const contentScale = 0.85 + 0.15 * contentT;
    const brightBoost = 1 + ratio * 0.25;

    // 9 ikan dalam 3 lapisan
    const frontWiden = 1 + Math.min(0.1, spinVelocity * 0.025);
    fishList.forEach((f) => {
      const widen = f.layer === "front" ? frontWiden : 1;
      const rx = activePortR * f.radiusMul * widen;
      const ry = rx * 0.72;
      const bobY = reducedMotion ? 0 : Math.sin(now * 0.002 + f.bobPhase) * 5;
      const fx = pCx + Math.cos(f.angle) * rx;
      const fy = pCy + Math.sin(f.angle) * ry + bobY;
      const tx = -Math.sin(f.angle) * rx * f.dir;
      const ty = Math.cos(f.angle) * ry * f.dir;
      const wagPx = reducedMotion ? 0 : Math.sin(now * f.wagFreq + f.wagPhase) * f.wagAmp;
      drawBezierFish(
        fx, fy, f.scale * contentScale, Math.atan2(ty, tx),
        f.color, wagPx, Math.min(1, f.alpha * brightBoost) * contentT, f.blur
      );
    });

    // Bunga pink organik (denyut 1.5% per 2 detik)
    const pulse = reducedMotion ? 1 : 1 + Math.sin((now / 2000) * Math.PI * 2) * 0.015;
    const openFlowerBoost = openState ? 1 + openT * 0.18 : 1;
    drawOrganicFlower(pCx, pCy, flowerR * portScale, rotation, contentScale * pulse * openFlowerBoost, contentT);

    // Caustic lembut di atas bunga
    drawCaustics(pCx, pCy, activePortR, now);

    // 14 gelembung naik di dalam jendela
    portBubbles.forEach((b) => {
      const bx = pCx + b.xRatio * activePortR + (reducedMotion ? 0 : Math.sin(now * 0.0015 + b.phase) * 6);
      const by = pCy + b.yRatio * activePortR;
      ctx.save();
      ctx.globalAlpha = 0.55 * contentT;
      ctx.beginPath();
      ctx.arc(bx, by, b.diameter * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(92, 224, 245, 0.15)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx - b.diameter * 0.16, by - b.diameter * 0.16, Math.max(0.8, b.diameter * 0.14), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.fill();
      ctx.restore();
    });

    // Pantulan kaca diagonal (highlight putih alpha 0.18) mengikuti tilt/gyro
    ctx.save();
    ctx.translate(pCx + tiltX * 26, pCy + tiltY * 26);
    ctx.rotate(-0.55);
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.fillRect(-activePortR * 1.4, -activePortR * 0.24, activePortR * 2.8, activePortR * 0.18);
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(-activePortR * 1.4, activePortR * 0.04, activePortR * 2.8, activePortR * 0.07);
    ctx.restore();

    ctx.restore(); // Akhiri clip jendela

    // // BARU: Bingkai logam gelap bergradasi (#5f7f8f ke #1d2e38) + kilau tipis di atas
    ctx.save();
    ctx.globalAlpha = glassAlpha;
    const frameGrad = ctx.createLinearGradient(pCx, pCy - activePortR, pCx, pCy + activePortR);
    frameGrad.addColorStop(0, "#5f7f8f");
    frameGrad.addColorStop(1, "#1d2e38");
    ctx.beginPath();
    ctx.arc(pCx, pCy, activePortR + 8, 0, Math.PI * 2);
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 16;
    ctx.stroke();

    // Kilau tipis bagian atas bingkai
    ctx.beginPath();
    ctx.arc(pCx, pCy, activePortR + 12, -Math.PI * 0.82, -Math.PI * 0.18);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Persentase kecil di dalam bingkai (Fredoka 600, 13 px) hanya saat progres > 5%
    if (ratio > 0.05 && !openState) {
      ctx.font = "600 13px 'Fredoka', sans-serif";
      ctx.fillStyle = "#ffd27a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(ratio * 100)}%`, pCx, pCy + activePortR - 18);
    }

    // Ikon panah melingkar kecil (tanpa tulisan) selama 3 detik pertama
    if (elapsedIntro < 3 && ratio <= 0.05 && !openState) {
      const iconAlpha = elapsedIntro > 2.2 ? clamp01((3 - elapsedIntro) / 0.8) : 1;
      ctx.save();
      ctx.globalAlpha = iconAlpha * 0.85;
      ctx.strokeStyle = "#ffd27a";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      const ar = activePortR + 24;
      ctx.beginPath();
      ctx.arc(pCx, pCy, ar, -Math.PI * 0.38, -Math.PI * 0.12);
      ctx.stroke();
      const ex = pCx + Math.cos(-Math.PI * 0.12) * ar;
      const ey = pCy + Math.sin(-Math.PI * 0.12) * ar;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 7, ey - 4);
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 2, ey - 8);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Gelembung & kelopak jatuh keluar saat terbuka
    burstBubbles.forEach((b) => {
      if (b.alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(92, 224, 245, 0.45)";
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
  }

  function update(now) {
    if (document.hidden) {
      frameId = 0;
      return;
    }
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    tiltX += (targetTiltX - tiltX) * Math.min(1, dt * 6);
    tiltY += (targetTiltY - tiltY) * Math.min(1, dt * 6);

    if (autoOpen && !openState) {
      const t = clamp01((now - autoOpen.start) / autoOpen.duration);
      const eased = power2InOut(t);
      const nextProgress = autoOpen.fromProgress + (REQUIRED_TURN - autoOpen.fromProgress) * eased;
      const delta = nextProgress - progress;
      progress = nextProgress;
      rotation += delta * 0.25;
      spinVelocity = 3.2;
      if (t >= 1) {
        autoOpen = null;
        triggerOpenSequence(now);
      }
    }

    spinVelocity *= Math.pow(0.92, dt * 60);
    if (spinVelocity < 0.005) spinVelocity = 0;

    if (!reducedMotion) {
      const frontBoost = 1 + spinVelocity * 1.4;
      fishList.forEach((f) => {
        const speedVar = 1 + Math.sin(now * 0.001 + f.speedPhase) * 0.2;
        const boost = f.layer === "front" ? frontBoost : 1 + spinVelocity * 0.4;
        f.angle += f.speed * speedVar * boost * dt;
      });

      portBubbles.forEach((b) => {
        b.yRatio -= b.speed * dt;
        if (b.yRatio < -1.05) b.yRatio = 1.05;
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
    screen.classList.add("is-dragging");
    screen.setPointerCapture(event.pointerId);
    if (window.OceanAudio) window.OceanAudio.enableFromInteraction();
    event.preventDefault();
  });

  screen.addEventListener("pointermove", (event) => {
    if (!reducedMotion && width > 0 && height > 0) {
      targetTiltX = ((event.clientX / width) - 0.5) * 2;
      targetTiltY = ((event.clientY / height) - 0.5) * 2;
    }
    if (event.pointerId !== pointerId || openState || autoOpen || finished) return;
    const angle = pointAngle(event);
    const delta = Math.atan2(Math.sin(angle - previousAngle), Math.cos(angle - previousAngle));
    previousAngle = angle;
    if (Math.abs(delta) < MIN_ANGLE_STEP) return;
    applyClockwiseProgress(delta, performance.now());
    event.preventDefault();
  });

  if (window.DeviceOrientationEvent && !reducedMotion) {
    window.addEventListener("deviceorientation", (event) => {
      if (event.gamma == null || event.beta == null) return;
      targetTiltX = Math.max(-1, Math.min(1, event.gamma / 25));
      targetTiltY = Math.max(-1, Math.min(1, (event.beta - 35) / 25));
    });
  }

  function endDrag(event) {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    screen.classList.remove("is-dragging");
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
