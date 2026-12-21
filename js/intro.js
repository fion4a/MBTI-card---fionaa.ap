/* // DIUBAH: Intro kotak musik bertema laut dengan bunga pink, pusaran ikan, kelopak jatuh, dan kunci putar */
(function () {
  window.OceanIntro = true;
  const screen = document.getElementById("intro-screen");
  const canvas = document.getElementById("intro-canvas");
  const prompt = document.getElementById("intro-prompt");
  const page = document.getElementById("card-page");
  if (!screen || !canvas || !prompt || !page) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // // BARU: Setel teks dan gaya tombol cadangan #intro-prompt tanpa mengubah index.html
  prompt.textContent = "Putar otomatis & buka";
  prompt.setAttribute("aria-label", "Putar otomatis dan buka halaman kartu");
  prompt.style.fontFamily = "'Fredoka', sans-serif";
  prompt.style.fontWeight = "600";
  prompt.style.letterSpacing = "0.06em";
  prompt.style.color = "#03192e";
  prompt.style.background = "#ffd27a";
  prompt.style.borderColor = "#ffd27a";
  prompt.style.top = "auto";
  prompt.style.bottom = "clamp(24px, 6vh, 52px)";

  const REQUIRED_TURN = Math.PI * 4; // 720 derajat (2 putaran penuh)
  const MIN_ANGLE_STEP = (1.5 * Math.PI) / 180; // Abaikan getaran < 1.5 derajat/frame

  // // BARU: 11 ikan siluet dengan warna #fff1f7, #ff9bc2, #7fe9f7 dan orbit elips 0.72
  const fishList = Array.from({ length: 11 }, (_, i) => {
    const dir = i % 3 === 1 ? -1 : 1;
    return {
      angle: (Math.PI * 2 * i) / 11,
      radiusMul: 1.2 + (i % 5) * 0.1, // 1.2–1.6x radius bunga
      speed: (0.28 + (i % 4) * 0.08) * dir,
      size: 16 + (i % 3) * 4,
      color: ["#fff1f7", "#ff9bc2", "#7fe9f7"][i % 3],
      dir,
      wagPhase: i * 0.9,
      scatterX: 0,
      scatterY: 0,
      scatterVx: 0,
      scatterVy: 0
    };
  });

  // // BARU: Sinar air diagonal dan partikel gelembung + kelopak jatuh
  const diagonalRays = Array.from({ length: 4 }, (_, i) => ({
    xRatio: 0.15 + i * 0.24,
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

  let autoOpen = null; // { start, duration, fromProgress }
  let openState = null; // { start, phase: "open" | "zoom" | "fade" }
  let finished = false;
  let frameId = 0;
  let introStart = performance.now();
  let lastFrame = introStart;

  // // BARU: Fungsi easing sesuai spesifikasi
  function power2Out(t) { return 1 - Math.pow(1 - t, 2); }
  function power2InOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function power3Out(t) { return 1 - Math.pow(1 - t, 3); }
  function power3In(t) { return t * t * t; }
  function backOut(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function center() {
    return { x: width * 0.5, y: height * 0.5 };
  }

  function flowerRadius() {
    return Math.min(unit * 0.16, 118);
  }

  // // BARU: Cache latar gradasi radial #0e3a63 -> #03192e agar tidak digambar ulang tiap frame
  function renderBgCache() {
    bgCache.width = Math.max(1, Math.round(width * dpr));
    bgCache.height = Math.max(1, Math.round(height * dpr));
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = center();
    const grad = bgCtx.createRadialGradient(c.x, c.y, 0, c.x, c.y, Math.hypot(c.x, c.y));
    grad.addColorStop(0, "#0e3a63");
    grad.addColorStop(1, "#03192e");
    bgCtx.fillStyle = grad;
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

  // // BARU: Gambar sorot conic atas (#ffecdc, alpha 0.17), tirai air vertikal (#5ce0f5, alpha 0.08, 7px/19px), dan sinar diagonal
  function drawAtmosphere(now, beamAlpha) {
    const c = center();
    if (beamAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = beamAlpha;
      const sway = reducedMotion ? 0 : Math.sin(now * 0.00035) * 0.06;
      ctx.translate(c.x, -height * 0.08);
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

    // Tirai air vertikal: pola 7px garis #5ce0f5 alpha 0.08 lalu 19px transparan
    const shift = reducedMotion ? 0 : (now * 0.006) % 26;
    ctx.save();
    ctx.fillStyle = "rgba(92, 224, 245, 0.08)";
    for (let x = -26 + shift; x < width; x += 26) {
      ctx.fillRect(x, 0, 7, height);
    }
    ctx.restore();

    // Sinar air diagonal pelan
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

  // // BARU: Gambar kelopak path simetris memanjang (bukan emoji/gambar)
  function tracePetalPath(len, wid) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.28, -wid * 0.85, -len * 0.82, 0, -len);
    ctx.bezierCurveTo(wid * 0.85, -len * 0.82, wid, -len * 0.28, 0, 0);
    ctx.closePath();
  }

  // // BARU: Bunga pink dua lapis kelopak + inti emas + halo pink #ec8aa0
  function drawPinkFlower(cx, cy, radius, rot, scale, alpha, glowBoost) {
    if (scale <= 0.01 || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);

    // Halo pink lembut (#ec8aa0 alpha 0.3, menguat saat diputar)
    const haloR = radius * (1.45 + glowBoost * 0.3);
    const halo = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, haloR);
    halo.addColorStop(0, `rgba(236, 138, 160, ${0.3 + glowBoost * 0.22})`);
    halo.addColorStop(1, "rgba(236, 138, 160, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(scale, scale);
    ctx.rotate(rot);

    // 8 kelopak luar (#f7b9c3 -> #ec8aa0)
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8);
      tracePetalPath(radius, radius * 0.34);
      const outerGrad = ctx.createLinearGradient(0, 0, 0, -radius);
      outerGrad.addColorStop(0, "#ec8aa0");
      outerGrad.addColorStop(1, "#f7b9c3");
      ctx.fillStyle = outerGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 225, 230, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // 8 kelopak dalam (#ffe1e6 -> #f7b9c3)
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8 + Math.PI / 8);
      tracePetalPath(radius * 0.72, radius * 0.25);
      const innerGrad = ctx.createLinearGradient(0, 0, 0, -radius * 0.72);
      innerGrad.addColorStop(0, "#f7b9c3");
      innerGrad.addColorStop(1, "#ffe1e6");
      ctx.fillStyle = innerGrad;
      ctx.fill();
      ctx.restore();
    }

    // Inti emas (#fbe3c8, #f6dfb1, #c9964e)
    const coreR = radius * 0.22;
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

  function drawFish(x, y, size, angle, color, wag, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);
    const s = size / 28;
    ctx.scale(s, s);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-27, -10 + wag * 5);
    ctx.lineTo(-23, wag * 2);
    ctx.lineTo(-27, 10 + wag * 5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(9, -2, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = "#03192e";
    ctx.fill();
    ctx.restore();
  }

  // // BARU: Picu urutan animasi terbuka (ala kotak musik)
  function triggerOpenSequence(now) {
    if (openState || finished) return;
    openState = { start: now };

    if (window.OceanAudio) {
      window.OceanAudio.enableFromInteraction();
      window.OceanAudio.play("splash");
    }

    // Petunjuk dan tombol menghilang (0.45 detik)
    prompt.style.transition = "opacity 450ms ease, transform 450ms ease";
    prompt.classList.add("is-hidden");
    prompt.disabled = true;

    if (!reducedMotion) {
      const c = center();
      const fr = flowerRadius();
      // 12 kelopak pink terlepas & jatuh pelan ke bawah layar
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        fallingPetals.push({
          x: c.x + Math.cos(a) * fr * 0.35,
          y: c.y + Math.sin(a) * fr * 0.35,
          vx: (Math.random() - 0.5) * 42,
          vy: (0.35 + Math.random() * 0.55) * 140,
          scale: 0.55 + Math.random() * 0.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 2.4,
          alpha: 1
        });
      }
      // Gelembung pink-aqua memancar dari pusat
      for (let i = 0; i < 24; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 210;
        burstBubbles.push({
          x: c.x,
          y: c.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 3 + Math.random() * 7,
          color: i % 2 === 0 ? "#ff9bc2" : "#7fe9f7",
          alpha: 0.9
        });
      }
      // Ikan menyebar ke luar layar dengan kecepatan tinggi
      fishList.forEach((f) => {
        const rx = fr * f.radiusMul;
        const ry = rx * 0.72;
        f.scatterX = c.x + Math.cos(f.angle) * rx;
        f.scatterY = c.y + Math.sin(f.angle) * ry;
        const dirA = Math.atan2(f.scatterY - c.y, f.scatterX - c.x);
        const spd = 340 + Math.random() * 180;
        f.scatterVx = Math.cos(dirA) * spd;
        f.scatterVy = Math.sin(dirA) * spd;
      });
    }

    // Setelah 1 detik: layar diperbesar 3x dan bergeser ke atas (24vh) dengan power3.in, lalu fade 0.45 detik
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
    const c = center();
    const fr = flowerRadius();
    const ratio = clamp01(progress / REQUIRED_TURN);

    // // BARU: Animasi masuk sorot 1.4s (power2.out)
    const beamAlpha = reducedMotion ? 1 : power2Out(clamp01(elapsedIntro / 1.4));
    drawAtmosphere(now, beamAlpha);

    // // BARU: Judul masuk bertahap (stagger 0.12s, power3.out) mulai 0.2s
    const subEnter = reducedMotion ? 1 : power3Out(clamp01((elapsedIntro - 0.2) / 0.6));
    const titleEnter = reducedMotion ? 1 : power3Out(clamp01((elapsedIntro - 0.32) / 0.65));
    const openFadeOut = openState ? clamp01(1 - (now - openState.start) / 450) : 1;

    ctx.save();
    ctx.textAlign = "center";

    // Judul kecil "Sebuah pertunjukan untuk"
    ctx.globalAlpha = 0.85 * subEnter * openFadeOut;
    ctx.fillStyle = "#8fc7dc";
    ctx.font = `400 ${Math.round(Math.max(12, Math.min(15, unit * 0.024)))}px 'Fredoka', sans-serif`;
    const subY = Math.max(40, c.y - fr * 1.9 - 46) + (1 - subEnter) * 14;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0.3em";
    ctx.fillText("SEBUAH PERTUNJUKAN UNTUK", c.x, subY);

    // Judul utama: Baloo 2 800, #f2fbff, ukuran clamp(2rem, 6vw, 3.2rem)
    ctx.globalAlpha = titleEnter * openFadeOut;
    ctx.fillStyle = "#f2fbff";
    const mainSize = Math.round(Math.max(32, Math.min(51, width * 0.06)));
    ctx.font = `800 ${mainSize}px 'Baloo 2', sans-serif`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0px";
    ctx.fillText("Eksplorasi Tipe Kepribadian", c.x, subY + mainSize * 0.98 + (1 - titleEnter) * 14);
    ctx.restore();

    // Cincin emas progres (#ffd27a)
    const ringR = fr * 1.72;
    ctx.save();
    ctx.globalAlpha = (reducedMotion ? 1 : clamp01((elapsedIntro - 1.2) / 0.5)) * openFadeOut;
    ctx.beginPath();
    ctx.arc(c.x, c.y, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(92, 224, 245, 0.18)";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (ratio > 0.005) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.strokeStyle = "#ffd27a";
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();

    // Pusaran ikan mengelilingi bunga (orbit elips 0.72)
    const orbitWiden = 1 + Math.min(0.14, spinVelocity * 0.035);
    fishList.forEach((f) => {
      if (openState && !reducedMotion) {
        const openAge = (now - openState.start) / 1000;
        const alpha = clamp01(1 - openAge / 0.85);
        const angle = Math.atan2(f.scatterVy, f.scatterVx);
        drawFish(f.scatterX, f.scatterY, f.size, angle, f.color, 0, alpha);
      } else {
        const rx = fr * f.radiusMul * orbitWiden;
        const ry = rx * 0.72;
        const x = c.x + Math.cos(f.angle) * rx;
        const y = c.y + Math.sin(f.angle) * ry;
        const tx = -Math.sin(f.angle) * rx * f.dir;
        const ty = Math.cos(f.angle) * ry * f.dir;
        const heading = Math.atan2(ty, tx);
        const wag = reducedMotion ? 0 : Math.sin(now * 0.01 + f.wagPhase);
        const enterA = reducedMotion ? 1 : clamp01((elapsedIntro - 0.6) / 0.8);
        drawFish(x, y, f.size, heading, f.color, wag, enterA * openFadeOut);
      }
    });

    // Bunga pink di tengah: masuk dengan back.out setelah 1.2s; mengecil & memudar 0.6s saat terbuka
    const flowerEnterT = reducedMotion ? 1 : clamp01((elapsedIntro - 1.2) / 0.85);
    const flowerEnterScale = reducedMotion ? 1 : backOut(flowerEnterT);
    const pulse = reducedMotion ? 1 : 1 + Math.sin(now * 0.0024) * 0.025;
    let flowerScale = flowerEnterScale * pulse;
    let flowerAlpha = flowerEnterT;
    if (openState) {
      const shrinkT = clamp01((now - openState.start) / 600);
      flowerScale *= 1 - shrinkT;
      flowerAlpha *= 1 - shrinkT;
    }
    drawPinkFlower(c.x, c.y, fr, rotation, flowerScale, flowerAlpha, Math.min(1, spinVelocity * 0.35));

    // Gelembung pink-aqua saat terbuka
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

    // Kelopak pink jatuh saat terbuka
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

    // Petunjuk di bawah bunga (Fredoka 600, letter-spacing 0.06em)
    const hintEnter = reducedMotion ? 1 : power2Out(clamp01((elapsedIntro - 1.4) / 0.45));
    let hintText = "Putar pusarannya melingkar";
    if (openState) {
      hintText = "Pertunjukan dimulai";
    } else if (ratio >= 0.99) {
      hintText = "Pusarannya terbuka…";
    } else if (counterHintUntil > now) {
      hintText = "Putar searah jarum jam";
    } else if (progress > 0.05) {
      hintText = `Tergulung ${Math.round(ratio * 100)}%`;
    }

    ctx.save();
    ctx.globalAlpha = hintEnter * openFadeOut;
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2fbff";
    ctx.font = `600 ${Math.round(Math.max(14, Math.min(18, unit * 0.028)))}px 'Fredoka', sans-serif`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0.06em";
    ctx.fillText(hintText, c.x, c.y + ringR + 34);
    ctx.restore();
  }

  function update(now) {
    if (document.hidden) {
      frameId = 0;
      return;
    }
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    // Animasi buka otomatis (0.4 + (1 - progres) detik, power2.inOut)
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
      // Berhenti memutar > 3 detik -> progres turun pelan
      progress = Math.max(0, progress - dt * 1.1);
    }

    spinVelocity *= Math.pow(0.92, dt * 60);
    if (spinVelocity < 0.005) spinVelocity = 0;

    if (!reducedMotion) {
      const speedBoost = 1 + spinVelocity * 1.4;
      fishList.forEach((f) => {
        if (openState) {
          f.scatterX += f.scatterVx * dt;
          f.scatterY += f.scatterVy * dt;
        } else {
          f.angle += f.speed * speedBoost * dt;
        }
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

    if (!finished) {
      frameId = requestAnimationFrame(update);
    } else {
      frameId = 0;
    }
  }

  function pointAngle(event) {
    const c = center();
    return Math.atan2(event.clientY - c.y, event.clientX - c.x);
  }

  // // BARU: Drag melingkar di MANA SAJA di layar dengan pointer events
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

  // // BARU: Cadangan roda mouse (wheel) dan tombol panah kiri/kanan di desktop
  screen.addEventListener("wheel", (event) => {
    if (openState || autoOpen || finished) return;
    event.preventDefault();
    const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    const step = Math.min(0.45, Math.abs(raw) * 0.0028);
    if (step > MIN_ANGLE_STEP) {
      applyClockwiseProgress(step, performance.now());
    }
  }, { passive: false });

  window.addEventListener("keydown", (event) => {
    if (openState || autoOpen || finished) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      applyClockwiseProgress(0.32, performance.now());
    }
  });

  // // BARU: Tombol cadangan "Putar otomatis & buka"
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
