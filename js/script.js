    (function initBackground() {
      const canvas = document.getElementById("bg-canvas");
      const ctx = canvas.getContext("2d");
      let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

      function resize() {
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + "px";
        canvas.style.height = H + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener("resize", resize);

      const bubbles = Array.from({ length: 34 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 3 + Math.random() * 10,
        speed: 0.25 + Math.random() * 0.65,
        drift: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + Math.random() * 0.25
      }));

      const fishes = Array.from({ length: 5 }, () => {
        const dir = Math.random() > 0.5 ? 1 : -1;
        return {
          x: Math.random() * W,
          y: H * (0.15 + Math.random() * 0.7),
          size: 18 + Math.random() * 16,
          speed: (0.25 + Math.random() * 0.4) * dir,
          dir,
          bobPhase: Math.random() * Math.PI * 2,
          bobAmp: 4 + Math.random() * 6,
          alpha: 0.10 + Math.random() * 0.12
        };
      });

      function drawFish(f) {
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        if (f.dir < 0) ctx.scale(-1, 1);
        const s = f.size / 30;
        ctx.scale(s, s);
        ctx.fillStyle = "#0b355f";
        ctx.beginPath();
        ctx.moveTo(-30, 0);
        ctx.quadraticCurveTo(-6, -16, 18, -4);
        ctx.lineTo(34, -14);
        ctx.lineTo(30, 0);
        ctx.lineTo(34, 14);
        ctx.lineTo(18, 4);
        ctx.quadraticCurveTo(-6, 16, -30, 0);
        ctx.fill();
        ctx.restore();
      }

      function drawBubble(b) {
        ctx.save();
        ctx.globalAlpha = b.alpha;
        const g = ctx.createRadialGradient(
          b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.15,
          b.x, b.y, b.r
        );
        g.addColorStop(0, "rgba(217,248,255,0.9)");
        g.addColorStop(0.4, "rgba(92,224,245,0.25)");
        g.addColorStop(1, "rgba(92,224,245,0.02)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(160,235,255,0.5)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      let t = 0;
      function animateBg() {
        requestAnimationFrame(animateBg);
        t += 0.016;
        ctx.clearRect(0, 0, W, H);

        fishes.forEach((f) => {
          f.x += f.speed;
          const yOff = Math.sin(t * 1.1 + f.bobPhase) * f.bobAmp;
          if (f.dir > 0 && f.x > W + 80) f.x = -80;
          if (f.dir < 0 && f.x < -80) f.x = W + 80;
          ctx.save();
          ctx.translate(0, yOff);
          drawFish(f);
          ctx.restore();
        });

        bubbles.forEach((b) => {
          b.y -= b.speed;
          b.x += Math.sin(t * 0.8 + b.phase) * b.drift;
          if (b.y < -20) {
            b.y = H + 20;
            b.x = Math.random() * W;
          }
          drawBubble(b);
        });
      }
      animateBg();
    })();

    (function initOceanLife() {
      const canvas = document.getElementById("ocean-life");
      const ctx = canvas.getContext("2d");
      const width = 1280;
      const height = 540;
      const colors = ["#68dff0", "#36b5e0", "#428ed7", "#8ad9eb", "#5bc8da"];
      const fish = Array.from({ length: 12 }, (_, i) => ({
        progress: (i * 0.137 + Math.floor(i / 5) * 0.035) % 1,
        y: [76, 125, 180, 236, 285][(i * 3) % 5] + ((i * 29) % 29) - 14,
        scale: i === 3 || i === 14 ? 0.68 : 0.28 + ((i * 17) % 30) / 100,
        color: i % colors.length,
        opacity: i % 4 === 0 ? 0.72 : 0.96,
        direction: i % 6 === 0 || i % 7 === 0 ? -1 : 1,
        phase: i * 1.91
      }));
      const bubbles = Array.from({ length: 24 }, (_, i) => ({
        x: (i * 191 + 57) % width,
        y: (i * 89 + 23) % height,
        radius: 1.7 + (i % 5) * 0.85,
        speed: 9 + (i % 7) * 2.8,
        phase: i * 1.37
      }));

      function resize() {
        const bounds = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(bounds.width * dpr);
        canvas.height = Math.round(bounds.height * dpr);
        ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      }

      function drawFish(item, time) {
        const progress = (item.progress + time / 8000) % 1;
        const x = (item.direction > 0 ? -110 : width + 110) +
          progress * (width + 220) * item.direction +
          Math.sin(time * 0.0015 + item.phase) * 16;
        const y = item.y + Math.sin(time * 0.002 + item.phase) * 13 +
          Math.sin(time * 0.0009 + item.phase * 1.3) * 5;
        const tailSwing = Math.sin(time * 0.008 + item.phase) * 0.25;

        ctx.save();
        ctx.globalAlpha = item.opacity;
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time * 0.0017 + item.phase) * 0.15);
        ctx.scale(item.scale * item.direction, item.scale);

        ctx.save();
        ctx.translate(-39, 0);
        ctx.rotate(tailSwing);
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.quadraticCurveTo(-20, -25, -49, -19);
        ctx.quadraticCurveTo(-42, 0, -50, 20);
        ctx.quadraticCurveTo(-19, 25, 2, 0);
        ctx.closePath();
        ctx.fillStyle = colors[(item.color + 1) % colors.length];
        ctx.strokeStyle = "#0a456a";
        ctx.lineWidth = 3.5;
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.moveTo(-44, 0);
        ctx.bezierCurveTo(-39, -25, -7, -34, 22, -24);
        ctx.quadraticCurveTo(47, -16, 53, -2);
        ctx.quadraticCurveTo(57, 10, 37, 22);
        ctx.bezierCurveTo(10, 38, -34, 26, -44, 0);
        ctx.closePath();
        const body = ctx.createLinearGradient(0, -32, 0, 32);
        body.addColorStop(0, "#a4f0f3");
        body.addColorStop(0.35, colors[item.color]);
        body.addColorStop(1, "#167eae");
        ctx.fillStyle = body;
        ctx.strokeStyle = "#0a456a";
        ctx.lineWidth = 3.5;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-8, -27);
        ctx.quadraticCurveTo(4, -46, 19, -25);
        ctx.quadraticCurveTo(4, -30, -8, -27);
        ctx.fillStyle = colors[(item.color + 1) % colors.length];
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-3, 8);
        ctx.quadraticCurveTo(9, -1, 23, 12);
        ctx.quadraticCurveTo(10, 20, -3, 8);
        ctx.fillStyle = "rgba(190,248,250,0.55)";
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(31, -8, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = "#f3fdff";
        ctx.fill();
        ctx.strokeStyle = "#0a456a";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(33, -8, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = "#08263d";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(48, 4, 4.5, 0.25, 1.2);
        ctx.strokeStyle = "#0a456a";
        ctx.lineWidth = 1.7;
        ctx.stroke();
        ctx.restore();
      }

      function drawSeaweedBlade(x, base, height, bend, color, thickness, sway) {
        function drawBladeStroke(stroke, lineWidth) {
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.bezierCurveTo(
            x + bend * 0.35 - thickness * 0.4 + sway * 0.15, base - height * 0.35,
            x - bend * 0.25 + sway * 0.55, base - height * 0.72,
            x + bend + sway, base - height
          );
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }

        ctx.lineCap = "round";
        drawBladeStroke("#123d58", thickness + 5);
        drawBladeStroke(color, thickness);
        drawBladeStroke("rgba(206,248,219,0.42)", Math.max(2, thickness * 0.12));
      }

      function drawSeaFlower(x, y) {
        ctx.save();
        ctx.fillStyle = "#e7b5c5";
        ctx.strokeStyle = "#5d7e78";
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.arc(x + Math.cos(angle) * 15, y + Math.sin(angle) * 15, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#f4d89a";
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      function drawStarfish(x, y, radius) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const angle = -Math.PI / 2 + (Math.PI * i) / 5;
          const pointRadius = i % 2 === 0 ? radius : radius * 0.46;
          const pointX = x + Math.cos(angle) * pointRadius;
          const pointY = y + Math.sin(angle) * pointRadius;
          if (i === 0) ctx.moveTo(pointX, pointY);
          else ctx.lineTo(pointX, pointY);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(241,183,149,0.82)";
        ctx.strokeStyle = "rgba(105,92,81,0.75)";
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();
      }

      function drawSand() {
        const top = height - 150;
        ctx.beginPath();
        ctx.moveTo(0, top + 10);
        ctx.bezierCurveTo(width * 0.14, top - 15, width * 0.24, top + 17, width * 0.37, top + 4);
        ctx.bezierCurveTo(width * 0.5, top - 13, width * 0.61, top + 16, width * 0.74, top + 2);
        ctx.bezierCurveTo(width * 0.86, top - 12, width * 0.94, top + 13, width, top + 1);
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();

        const sand = ctx.createLinearGradient(0, top, 0, height);
        sand.addColorStop(0, "rgba(133,155,153,0.22)");
        sand.addColorStop(1, "rgba(107,128,131,0.48)");
        ctx.fillStyle = sand;
        ctx.fill();

        for (let i = 0; i < 18; i++) {
          const x = 70 + (i * 67) % (width - 140);
          const y = top + 12 + (i * 11) % 25;
          ctx.beginPath();
          ctx.ellipse(x, y, 1.4 + (i % 3) * 0.5, 1, 0, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 ? "rgba(201,190,163,0.32)" : "rgba(180,212,204,0.3)";
          ctx.fill();
        }
      }

      const seaweedBlades = [
        [45, 235, -38, "#36877f", 30],
        [112, 270, -44, "#56b4a1", 38],
        [190, 255, 42, "#328f87", 38],
        [270, 220, 68, "#49a99a", 32],
        [1010, 220, -68, "#49a99a", 32],
        [1090, 255, -42, "#328f87", 38],
        [1168, 270, 44, "#56b4a1", 38],
        [1235, 235, 38, "#36877f", 30]
      ];

      function seaweedSway(time, index) {
        return Math.sin(time * 0.00065 + index * 0.72) * 22;
      }

      function drawCoral(time) {
        const ground = height - 85;
        for (let i = 0; i < seaweedBlades.length; i++) {
          const [x, bladeHeight, bend, color, thickness] = seaweedBlades[i];
          drawSeaweedBlade(
            x,
            ground,
            bladeHeight * 0.9,
            bend * 0.95,
            color,
            thickness * 0.9,
            seaweedSway(time, i) * 0.9
          );
        }

        drawSeaFlower(112 - 44 * 0.95 + seaweedSway(time, 1) * 0.9, ground - 270 * 0.9);
        drawSeaFlower(1168 + 44 * 0.95 + seaweedSway(time, 6) * 0.9, ground - 270 * 0.9);
        drawStarfish(315, ground - 18, 18);
        drawStarfish(850, ground - 22, 15);

        const crabX = 1010;
        const crabY = ground - 28;
        ctx.strokeStyle = "#8c4c57";
        ctx.lineWidth = 4;
        for (let i = 0; i < 4; i++) {
          const side = i < 2 ? -1 : 1;
          const leg = i % 2;
          ctx.beginPath();
          ctx.moveTo(crabX + side * 12, crabY + 4);
          ctx.lineTo(crabX + side * (20 + leg * 7), crabY + 12 + leg * 4);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(crabX, crabY, 20, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#f28a78";
        ctx.fill();
        ctx.strokeStyle = "#9a5363";
        ctx.lineWidth = 3;
        ctx.stroke();
        [-1, 1].forEach((side) => {
          ctx.beginPath();
          ctx.moveTo(crabX + side * 11, crabY - 7);
          ctx.lineTo(crabX + side * 15, crabY - 15);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(crabX + side * 15, crabY - 16, 4, 0, Math.PI * 2);
          ctx.fillStyle = "#ffe2c9";
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(crabX + side * 15, crabY - 16, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = "#12354c";
          ctx.fill();
        });

        for (let i = 0; i < 13; i++) {
          ctx.beginPath();
          ctx.arc(220 + i * 71, ground - 3 - (i % 3) * 3, 1.2 + (i % 2), 0, Math.PI * 2);
          ctx.fillStyle = i % 2 ? "rgba(130,223,230,0.38)" : "rgba(248,191,213,0.38)";
          ctx.fill();
        }
      }

      function draw(time) {
        ctx.clearRect(0, 0, width, height);

        bubbles.forEach((bubble) => {
          const y = (bubble.y - time * bubble.speed / 1000 + height + 20) % (height + 20) - 10;
          const x = bubble.x + Math.sin(time * 0.0007 + bubble.phase) * 7;
          ctx.beginPath();
          ctx.arc(x, y, bubble.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(92,224,245,0.055)";
          ctx.fill();
          ctx.strokeStyle = "rgba(150,230,250,0.24)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        });

        fish.slice().sort((a, b) => a.scale - b.scale).forEach((item) => drawFish(item, time));
        drawSand();
        drawCoral(time);
      }

      resize();
      window.addEventListener("resize", resize);
      const start = performance.now();
      function animate(now) {
        draw(now - start);
        requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);
    })();

    /* ============================================================
       1. LOGO + ASET TERPISAH
       ============================================================ */
    const logoCanvas = document.getElementById("logo-canvas");
    const lctx = logoCanvas.getContext("2d");
    const logoW = 1500, logoH = 760;

    function resizeLogoCanvas() {
      const wrap = document.getElementById("logo-wrap");
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      logoCanvas.width = rect.width * dpr;
      logoCanvas.height = rect.height * dpr;
      lctx.setTransform(
        (rect.width * dpr) / logoW, 0,
        0, (rect.height * dpr) / logoH,
        0, 0
      );
    }
    window.addEventListener("resize", resizeLogoCanvas);
    resizeLogoCanvas();

    function starShape(ctx, cx, cy, outer, inner, points, rot) {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (Math.PI / points) * i - Math.PI / 2 + rot;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    function drawWaveLeft(ctx, t) {
      ctx.save();
      ctx.translate(Math.sin(t * 1.6) * 6, 0);
      const g = ctx.createLinearGradient(120, 500, 420, 700);
      g.addColorStop(0, "#7ee8fa");
      g.addColorStop(0.5, "#25c5e8");
      g.addColorStop(1, "#0c6aa8");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 9;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(120, 690);
      ctx.bezierCurveTo(160, 590, 280, 630, 320, 680);
      ctx.bezierCurveTo(360, 730, 490, 700, 540, 640);
      ctx.bezierCurveTo(460, 730, 340, 770, 220, 740);
      ctx.bezierCurveTo(170, 728, 140, 715, 120, 690);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawWaveRight(ctx, t) {
      ctx.save();
      ctx.translate(Math.cos(t * 1.6) * 6, 0);
      const g = ctx.createLinearGradient(1380, 500, 1080, 700);
      g.addColorStop(0, "#7ee8fa");
      g.addColorStop(0.5, "#25c5e8");
      g.addColorStop(1, "#0c6aa8");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 9;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(1380, 690);
      ctx.bezierCurveTo(1340, 590, 1220, 630, 1180, 680);
      ctx.bezierCurveTo(1140, 730, 1010, 700, 960, 640);
      ctx.bezierCurveTo(1040, 730, 1160, 770, 1280, 740);
      ctx.bezierCurveTo(1330, 728, 1360, 715, 1380, 690);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawStarfish(ctx, cx, cy, r, rot, t) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot + Math.sin(t * 1.2 + cx) * 0.08);
      const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      g.addColorStop(0, "#ffe7d6");
      g.addColorStop(0.5, "#ffb38f");
      g.addColorStop(1, "#ff7d55");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 7;
      ctx.lineJoin = "round";
      starShape(ctx, 0, 0, r, r * 0.48, 5, -Math.PI / 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0a3157";
      ctx.beginPath();
      ctx.arc(-r * 0.18, -r * 0.05, r * 0.07, 0, Math.PI * 2);
      ctx.arc(r * 0.18, -r * 0.05, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawJellyBig(ctx, cx, cy, t, phase = 0, flip = false) {
      const bob = Math.sin(t * 1.8 + phase) * 12;
      const sway = Math.sin(t * 1.2 + phase) * 10;
      const tilt = Math.sin(t * 1.4 + phase) * 0.06;

      ctx.save();
      ctx.translate(cx + sway, cy + bob);
      ctx.rotate(tilt);
      if (flip) ctx.scale(-1, 1);

      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      for (let i = -2; i <= 2; i++) {
        const ox = i * 24;
        const wave = Math.sin(t * 2.2 + i + phase) * 14;
        ctx.beginPath();
        ctx.moveTo(ox, 64);
        ctx.bezierCurveTo(ox + wave, 108, ox - wave, 146, ox + wave * 0.6, 184);
        ctx.stroke();
      }
      ctx.strokeStyle = "#29b7e0";
      ctx.lineWidth = 7;
      for (let i = -2; i <= 2; i++) {
        const ox = i * 24;
        const wave = Math.sin(t * 2.2 + i + phase) * 14;
        ctx.beginPath();
        ctx.moveTo(ox, 64);
        ctx.bezierCurveTo(ox + wave, 108, ox - wave, 146, ox + wave * 0.6, 184);
        ctx.stroke();
      }

      const g = ctx.createLinearGradient(0, -70, 0, 70);
      g.addColorStop(0, "#c8f8ff");
      g.addColorStop(0.5, "#5ad8f0");
      g.addColorStop(1, "#1287c9");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-92, 54);
      ctx.bezierCurveTo(-100, -62, -54, -98, 0, -98);
      ctx.bezierCurveTo(54, -98, 100, -62, 92, 54);
      ctx.quadraticCurveTo(54, 72, 36, 54);
      ctx.quadraticCurveTo(18, 72, 0, 54);
      ctx.quadraticCurveTo(-18, 72, -36, 54);
      ctx.quadraticCurveTo(-54, 72, -92, 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.ellipse(-36, -44, 24, 14, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0a3157";
      ctx.beginPath();
      ctx.arc(-24, -14, 9, 0, Math.PI * 2);
      ctx.arc(24, -14, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff9d7a";
      ctx.beginPath();
      ctx.arc(-42, 0, 8, 0, Math.PI * 2);
      ctx.arc(42, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawJellySmall(ctx, cx, cy, t, phase = 0) {
      const bob = Math.sin(t * 2.4 + phase) * 8;
      const sway = Math.cos(t * 1.6 + phase) * 8;

      ctx.save();
      ctx.translate(cx + sway, cy + bob);

      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (let i = -1; i <= 1; i++) {
        const ox = i * 12;
        const wave = Math.sin(t * 3 + i + phase) * 7;
        ctx.beginPath();
        ctx.moveTo(ox, 24);
        ctx.quadraticCurveTo(ox + wave, 44, ox - wave, 60);
        ctx.stroke();
      }

      const g = ctx.createLinearGradient(0, -26, 0, 30);
      g.addColorStop(0, "#ffd1dc");
      g.addColorStop(1, "#ff7e9d");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-28, 22);
      ctx.bezierCurveTo(-32, -18, -16, -34, 0, -34);
      ctx.bezierCurveTo(16, -34, 32, -18, 28, 22);
      ctx.quadraticCurveTo(16, 30, 9, 22);
      ctx.quadraticCurveTo(0, 30, -9, 22);
      ctx.quadraticCurveTo(-16, 30, -28, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0a3157";
      ctx.beginPath();
      ctx.arc(-8, -7, 3.5, 0, Math.PI * 2);
      ctx.arc(8, -7, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawSparkle(ctx, x, y, r, color, rot, t) {
      const pulse = 0.7 + Math.sin(t * 3 + x) * 0.3;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      starShape(ctx, 0, 0, r * pulse, r * 0.4 * pulse, 4, 0);
      ctx.fill();
      ctx.restore();
    }

    function drawHeart(ctx, x, y, s, color, t) {
      const pulse = 1 + Math.sin(t * 3 + x * 0.1) * 0.08;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s * pulse, s * pulse);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 4 / s;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-14, -2, -18, 12, 0, 24);
      ctx.bezierCurveTo(18, 12, 14, -2, 0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawLogoText(ctx, t) {
      const cx = 750;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";

      const bob1 = Math.sin(t * 1.4) * 5;
      const bob2 = Math.cos(t * 1.4) * 5;

      const text1 = "EKSPLORASI";
      ctx.font = "900 160px 'Baloo 2', sans-serif";
      ctx.fillStyle = "#0a3157";
      ctx.fillText(text1, cx, 320 + bob1 + 12);
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 26;
      ctx.strokeText(text1, cx, 320 + bob1);
      const g1 = ctx.createLinearGradient(0, 230, 0, 410);
      g1.addColorStop(0, "#a9f2ff");
      g1.addColorStop(0.35, "#40c9ec");
      g1.addColorStop(0.75, "#1287c9");
      g1.addColorStop(1, "#0a5b94");
      ctx.fillStyle = g1;
      ctx.fillText(text1, cx, 320 + bob1);

      const text2 = "TIPE KEPRIBADIAN";
      ctx.font = "900 102px 'Baloo 2', sans-serif";
      ctx.fillStyle = "#0a3157";
      ctx.fillText(text2, cx, 480 + bob2 + 8);
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 19;
      ctx.strokeText(text2, cx, 480 + bob2);
      const g2 = ctx.createLinearGradient(0, 430, 0, 540);
      g2.addColorStop(0, "#9af0ff");
      g2.addColorStop(0.45, "#29b7e0");
      g2.addColorStop(1, "#0b6aa6");
      ctx.fillStyle = g2;
      ctx.fillText(text2, cx, 480 + bob2);

      ctx.restore();
    }

    function drawJapanese(ctx, t) {
      const bob = Math.sin(t * 1.7 + 0.5) * 4;
      ctx.save();
      ctx.translate(750, 175 + bob);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 50px 'Baloo 2', 'Fredoka', sans-serif";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#0a3157";
      ctx.lineWidth = 11;
      ctx.strokeText("エクスプロラシ", 0, 0);
      ctx.fillStyle = "#7ee8fa";
      ctx.fillText("エクスプロラシ", 0, 0);
      ctx.restore();
    }

    const logoBubbles = [
      { x: 420, y: 230, r: 14, ph: 0.2 },
      { x: 1040, y: 215, r: 18, ph: 1.1 },
      { x: 1130, y: 245, r: 10, ph: 2.0 },
      { x: 1280, y: 285, r: 22, ph: 0.7 },
      { x: 800, y: 230, r: 9, ph: 1.6 }
    ];

    function drawLogoBubbles(ctx, t) {
      logoBubbles.forEach((b) => {
        const bob = Math.sin(t * 2 + b.ph) * 5;
        ctx.save();
        ctx.translate(b.x, b.y + bob);
        const g = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.15, 0, 0, b.r);
        g.addColorStop(0, "rgba(255,255,255,0.9)");
        g.addColorStop(0.45, "rgba(126,232,250,0.45)");
        g.addColorStop(1, "rgba(18,135,201,0.15)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0a3157";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      });
    }

    let logoTime = 0;
    function renderLogo() {
      requestAnimationFrame(renderLogo);
      logoTime += 0.016;
      lctx.clearRect(0, 0, logoW, logoH);

      drawWaveLeft(lctx, logoTime);
      drawWaveRight(lctx, logoTime);
      drawJapanese(lctx, logoTime);
      drawLogoText(lctx, logoTime);

      drawStarfish(lctx, 470, 265, 40, -0.35, logoTime);
      drawStarfish(lctx, 1100, 270, 38, 0.3, logoTime);
      drawStarfish(lctx, 900, 555, 26, 0.6, logoTime);

      drawJellyBig(lctx, 200, 430, logoTime, 0.3, false);
      drawJellyBig(lctx, 1300, 440, logoTime, 1.7, true);

      drawJellySmall(lctx, 310, 520, logoTime, 0.8);
      drawJellySmall(lctx, 1190, 530, logoTime, 2.2);

      drawSparkle(lctx, 420, 410, 12, "#ffe27a", 0.2, logoTime);
      drawSparkle(lctx, 1080, 400, 12, "#ffe27a", 0.4, logoTime);
      drawSparkle(lctx, 520, 520, 9, "#ffffff", 0.1, logoTime);
      drawSparkle(lctx, 980, 520, 9, "#ffffff", 0.3, logoTime);

      drawHeart(lctx, 555, 485, 0.9, "#ff8fa8", logoTime);
      drawHeart(lctx, 1100, 505, 0.75, "#ff8fa8", logoTime);

      drawLogoBubbles(lctx, logoTime);
    }
    renderLogo();

    /* ============================================================
       2. DATA MBTI
       ============================================================ */
    const PAGES = [
      {
        tag: "Analysts • NT",
        title: "Arsitek Strategi",
        description: "Fokus pada pola jangka panjang, struktur sistem yang rapi, dan eksekusi berbasis logika.",
        footer: "Halaman 01 • Preview Karakter",
        accent: "#9b8cf0",
        emblem: "NT",
        group: "ANALYSTS",
        motto: "Logika • Sistem • Strategi"
      },
      {
        tag: "Diplomats • NF",
        title: "Visioner Empatik",
        description: "Peka terhadap makna di balik interaksi manusia dan mencari arah yang selaras dengan nilai diri.",
        footer: "Halaman 02 • Preview Karakter",
        accent: "#ff7eb6",
        emblem: "NF",
        group: "DIPLOMATS",
        motto: "Empati • Makna • Nilai"
      },
      {
        tag: "Sentinels • SJ",
        title: "Penjaga Struktur",
        description: "Mengutamakan kejelasan aturan, konsistensi langkah, dan hasil kerja yang bisa diandalkan.",
        footer: "Halaman 03 • Preview Karakter",
        accent: "#5ce0f5",
        emblem: "SJ",
        group: "SENTINELS",
        motto: "Aturan • Konsistensi • Andalan"
      },
      {
        tag: "Explorers • SP",
        title: "Eksekutor Taktis",
        description: "Cepat membaca situasi nyata di lapangan dan luwes menyesuaikan solusi saat kondisi berubah.",
        footer: "Halaman 04 • Preview Karakter",
        accent: "#f2c57c",
        emblem: "SP",
        group: "EXPLORERS",
        motto: "Aksi • Adaptif • Nyata"
      }
    ];

    /* ============================================================
       3. THREE.JS â€” KARTU DENGAN TATA LETAK RAPI
       ============================================================ */
    const wrap = document.getElementById("scene-wrap");
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const CAMERA_BASE_Z = 12.6;
    camera.position.set(0, 0, CAMERA_BASE_Z);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (error) {
      console.error("WebGL tidak tersedia; memakai tampilan kartu alternatif.", error);
    }

    if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const contextRestoreExtension = renderer.getContext().getExtension("WEBGL_lose_context");
    let contextRestoreTimer;
    renderer.domElement.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      window.clearTimeout(contextRestoreTimer);
      contextRestoreTimer = window.setTimeout(() => {
        if (renderer.getContext().isContextLost() && contextRestoreExtension) {
          contextRestoreExtension.restoreContext();
        }
      }, 500);
    });
    renderer.domElement.addEventListener("webglcontextrestored", () => {
      window.clearTimeout(contextRestoreTimer);
    });
    wrap.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xc8f0ff, 0.95));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(3, 5, 8);
    scene.add(dirLight);
    const backLight = new THREE.PointLight(0x5ce0f5, 0.9, 30);
    backLight.position.set(-6, -3, 4);
    scene.add(backLight);

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function splitLines(ctx, text, maxW) {
      const words = text.split(" ");
      const lines = [];
      let line = "";
      for (let i = 0; i < words.length; i++) {
        const test = line + words[i] + " ";
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line.trim());
          line = words[i] + " ";
        } else {
          line = test;
        }
      }
      if (line.trim()) lines.push(line.trim());
      return lines;
    }

    function hexToRgba(hex, alpha) {
      const h = hex.replace("#", "");
      const r = parseInt(h.substring(0, 2), 16);
      const g = parseInt(h.substring(2, 4), 16);
      const b = parseInt(h.substring(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function drawHibiscus(ctx, cx, cy, r, color1, color2) {
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / 5) * i);
        const g = ctx.createLinearGradient(0, 0, 0, -r);
        g.addColorStop(0, color2);
        g.addColorStop(1, color1);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.36, r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = "#ffe27a";
      ctx.fill();
      ctx.strokeStyle = "#c96a3a";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    function drawWaveCard(ctx, x, y, w, h, colorTop, colorBottom) {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, colorTop);
      g.addColorStop(1, colorBottom);
      ctx.save();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.bezierCurveTo(x + w * 0.2, y + h * 0.2, x + w * 0.45, y + h * 0.9, x + w * 0.7, y + h * 0.4);
      ctx.bezierCurveTo(x + w * 0.82, y + h * 0.15, x + w * 0.95, y + h * 0.2, x + w, y);
      ctx.bezierCurveTo(x + w * 0.92, y + h * 0.55, x + w * 0.7, y + h * 1.1, x + w * 0.45, y + h * 1.05);
      ctx.bezierCurveTo(x + w * 0.22, y + h * 1.0, x + w * 0.05, y + h * 1.05, x, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawFishCard(ctx, x, y, s, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.quadraticCurveTo(-6, -16, 18, -4);
      ctx.lineTo(34, -14);
      ctx.lineTo(30, 0);
      ctx.lineTo(34, 14);
      ctx.lineTo(18, 4);
      ctx.quadraticCurveTo(-6, 16, -30, 0);
      ctx.fill();
      ctx.restore();
    }

    /* ---------- TEKSTUR DEPAN: tata letak diberi jarak lega ---------- */
    function makeFrontTexture(item) {
      const W = 1100, H = 1400;
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const ctx = c.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#0c355d");
      grad.addColorStop(1, "#071f3a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const rg = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H * 0.42, 520);
      rg.addColorStop(0, "rgba(92,224,245,0.22)");
      rg.addColorStop(1, "rgba(92,224,245,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.42, 520, 0, Math.PI * 2);
      ctx.fill();

      /* Ombak & bunga diletakkan di paling bawah agar tidak menabrak teks */
      drawWaveCard(ctx, -50, H - 250, W + 100, 230, "#2aa8d8", "#0c467c");
      drawHibiscus(ctx, 145, H - 130, 76, "#ff8fb8", "#ff5c9a");

      for (let i = 0; i < 16; i++) {
        const bx = 70 + (i * 73) % (W - 140);
        const by = 110 + (i * 167) % (H - 470);
        const br = 8 + (i % 4) * 5;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(92,224,245,0.18)";
        ctx.fill();
        ctx.strokeStyle = "rgba(92,224,245,0.45)";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.lineWidth = 18;
      ctx.strokeStyle = item.accent;
      roundRect(ctx, 9, 9, W - 18, H - 18, 70);
      ctx.stroke();

      /* Tag: y 100â€“184 */
      ctx.font = "700 46px 'Baloo 2', sans-serif";
      const tagW = ctx.measureText(item.tag).width + 72;
      ctx.fillStyle = "rgba(92,224,245,0.16)";
      roundRect(ctx, 86, 100, tagW, 78, 39);
      ctx.fill();
      ctx.strokeStyle = "rgba(92,224,245,0.55)";
      ctx.lineWidth = 5;
      roundRect(ctx, 86, 100, tagW, 78, 39);
      ctx.stroke();
      ctx.fillStyle = item.accent;
      ctx.textBaseline = "middle";
      ctx.fillText(item.tag, 122, 140);

      /* Judul: mulai y 250, lineHeight 116 */
      ctx.font = "800 96px 'Baloo 2', sans-serif";
      ctx.textBaseline = "top";
      ctx.lineJoin = "round";
      const titleLines = splitLines(ctx, item.title, W - 172);
      let ty = 250;
      titleLines.forEach((line) => {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillText(line, 86, ty + 10);
        ctx.strokeStyle = "#08315e";
        ctx.lineWidth = 26;
        ctx.strokeText(line, 86, ty);
        const g = ctx.createLinearGradient(86, ty, 86, ty + 94);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.3, "#d9f8ff");
        g.addColorStop(0.65, "#5ce0f5");
        g.addColorStop(1, "#1d7fc4");
        ctx.fillStyle = g;
        ctx.fillText(line, 86, ty);
        ty += 116;
      });

      /* Deskripsi: mulai y 540 (aman di bawah judul maks 2 baris) */
      ctx.font = "500 46px 'Fredoka', sans-serif";
      ctx.fillStyle = "#b8d6ee";
      ctx.textBaseline = "top";
      const descLines = splitLines(ctx, item.description, W - 172);
      let dy = Math.max(540, ty + 40);
      descLines.forEach((line) => {
        ctx.fillText(line, 86, dy);
        dy += 66;
      });

      /* Garis putus-putus: y H-240, di atas footer & ombak */
      ctx.strokeStyle = "rgba(120,210,255,0.35)";
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 14]);
      ctx.beginPath();
      ctx.moveTo(86, H - 240);
      ctx.lineTo(W - 86, H - 240);
      ctx.stroke();
      ctx.setLineDash([]);

      /* Footer: y H-200 */
      ctx.font = "500 38px 'Fredoka', sans-serif";
      ctx.fillStyle = "#a8c8e6";
      ctx.fillText(item.footer, 86, H - 200);

      /* Hint kanan bawah: tidak menabrak bunga karena bunga di kiri */
      ctx.font = "600 30px 'Fredoka', sans-serif";
      ctx.fillStyle = "rgba(180,220,250,0.75)";
      ctx.textAlign = "right";
      ctx.fillText("Klik untuk lihat emblem ⇢", W - 86, H - 104);
      ctx.textAlign = "left";

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }

    /* ---------- TEKSTUR BELAKANG ---------- */
    function makeBackTexture(item) {
      const W = 1100, H = 1400;
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const ctx = c.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#071f3a");
      grad.addColorStop(1, "#0c355d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const cx = W / 2, cy = 500, R = 300;

      const glow = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 1.6);
      glow.addColorStop(0, hexToRgba(item.accent, 0.4));
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8, 49, 94, 0.72)";
      ctx.fill();
      ctx.lineWidth = 20;
      ctx.strokeStyle = item.accent;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, R - 44, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(217,248,255,0.4)";
      ctx.stroke();

      drawFishCard(ctx, cx - 150, cy + 150, 1.1, "rgba(6,30,60,0.55)");
      drawFishCard(ctx, cx + 160, cy - 120, 0.9, "rgba(6,30,60,0.45)");

      ctx.font = "800 260px 'Baloo 2', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillText(item.emblem, cx + 8, cy + 18);
      ctx.strokeStyle = "#062a54";
      ctx.lineWidth = 30;
      ctx.lineJoin = "round";
      ctx.strokeText(item.emblem, cx, cy);
      const eg = ctx.createLinearGradient(cx, cy - 120, cx, cy + 120);
      eg.addColorStop(0, "#ffffff");
      eg.addColorStop(0.45, "#d9f8ff");
      eg.addColorStop(0.8, item.accent);
      eg.addColorStop(1, "#1d7fc4");
      ctx.fillStyle = eg;
      ctx.fillText(item.emblem, cx, cy);

      ctx.font = "800 88px 'Baloo 2', sans-serif";
      ctx.textBaseline = "top";
      ctx.fillStyle = item.accent;
      ctx.fillText(item.group, cx, 900);

      ctx.font = "500 42px 'Fredoka', sans-serif";
      ctx.fillStyle = "#b8d6ee";
      ctx.fillText(item.motto, cx, 1020);

      drawWaveCard(ctx, -40, H - 200, W + 80, 180, "#2aa8d8", "#0b3a6b");
      drawHibiscus(ctx, W - 145, H - 140, 68, "#ff8fb8", "#ff5c9a");

      ctx.font = "600 30px 'Fredoka', sans-serif";
      ctx.fillStyle = "rgba(180,220,250,0.8)";
      ctx.fillText("Klik untuk kembali ⇠", cx, H - 100);

      ctx.textAlign = "left";

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    }

    /* Kartu diperbesar proporsional agar lebih mudah dibaca di berbagai layar */
    const CARD_W = 7.2;
    const CARD_H = 8.7;
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, 1, 1);

    const cards = PAGES.map((item, i) => {
      const group = new THREE.Group();
      group.userData.index = i;

      const frontMat = new THREE.MeshStandardMaterial({
        map: makeFrontTexture(item),
        transparent: true,
        roughness: 0.55,
        metalness: 0.05
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: makeBackTexture(item),
        transparent: true,
        roughness: 0.55,
        metalness: 0.05
      });

      const front = new THREE.Mesh(geo, frontMat);
      front.position.z = 0.02;

      const back = new THREE.Mesh(geo, backMat);
      back.rotation.y = Math.PI;
      back.position.z = -0.02;

      group.add(front);
      group.add(back);
      group.userData.front = front;
      group.userData.back = back;

      cardGroup.add(group);
      return group;
    });

    let activeIndex = 0;
    let dragActive = false;
    let dragStartX = 0;
    let dragDx = 0;
    let dragPointerId = null;

    const pointer = new THREE.Vector2(-999, -999);
    let hasPointerPosition = false;
    let hoveredIndex = -1;

    const state = cards.map(() => ({
      x: 0, z: 0,
      ry: 0, rx: 0, rz: 0,
      s: 1, opacity: 1,
      flip: 0,
      flipVel: 0,
      flipTarget: 0
    }));

    function computeTargets() {
      cards.forEach((card, i) => {
        const offset = i - activeIndex;
        const abs = Math.abs(offset);

        const x = offset * 7.4;
        const z = -abs * 3.4;
        const ry = THREE.MathUtils.degToRad(
          THREE.MathUtils.clamp(-offset * 32, -46, 46)
        );
        const phoneScale = wrap.clientWidth <= 480 ? 0.95 : 1;
        const s = offset === 0 ? phoneScale : Math.max(0.78, 1 - abs * 0.1);
        const op = abs > 2 ? 0 : Math.max(0.25, 1 - abs * 0.3);

        state[i].x = x;
        state[i].z = z;
        state[i].ry = ry;
        state[i].rx = 0;
        state[i].rz = 0;
        state[i].s = s;
        state[i].opacity = op;

        if (offset !== 0) state[i].flipTarget = 0;
      });
    }

    const dom = renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    dom.addEventListener("pointerdown", (e) => {
      dragActive = true;
      dragPointerId = e.pointerId;
      dragStartX = e.clientX;
      dragDx = 0;
      dom.classList.add("is-dragging");
      dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      hasPointerPosition = true;

      if (!dragActive || e.pointerId !== dragPointerId) return;
      dragDx = e.clientX - dragStartX;

      const active = cards[activeIndex];
      const st = state[activeIndex];

      if (st.flip > 0.2) return;

      const pull = THREE.MathUtils.clamp(dragDx * 0.012, -2.4, 2.4);
      active.position.x = pull;
      active.rotation.y = THREE.MathUtils.degToRad(-pull * 7);
    });

    function endDrag(e) {
      if (!dragActive || e.pointerId !== dragPointerId) return;
      dragActive = false;
      dragPointerId = null;
      dom.classList.remove("is-dragging");

      const threshold = 70;
      const st = state[activeIndex];

      if (st.flip > 0.2) {
        dragDx = 0;
        return;
      }

      if (dragDx <= -threshold && activeIndex < PAGES.length - 1) {
        activeIndex += 1;
        computeTargets();
      } else if (dragDx >= threshold && activeIndex > 0) {
        activeIndex -= 1;
        computeTargets();
      } else {
        computeTargets();
      }

      dragDx = 0;
      updateIndicator();
    }

    dom.addEventListener("pointerup", endDrag);
    dom.addEventListener("pointercancel", endDrag);
    dom.addEventListener("pointerleave", () => {
      pointer.set(-999, -999);
      hasPointerPosition = false;
    });

    dom.addEventListener("click", (e) => {
      if (Math.abs(dragDx) > 5) return;

      const rect = dom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(
        cards.flatMap(c => [c.userData.front, c.userData.back])
      );

      if (hits.length) {
        let obj = hits[0].object;
        while (obj.parent && obj.parent !== cardGroup) obj = obj.parent;
        const idx = obj.userData.index;

        if (idx === activeIndex) {
          const st = state[idx];
          st.flipTarget = st.flipTarget === 0 ? Math.PI : 0;
        } else {
          state[activeIndex].flipTarget = 0;
          activeIndex = idx;
          computeTargets();
          updateIndicator();
        }
      }
    });

    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const indicator = document.getElementById("pageIndicator");

    function updateIndicator() {
      indicator.textContent = `${activeIndex + 1} / ${PAGES.length}`;
      prevBtn.disabled = activeIndex === 0;
      nextBtn.disabled = activeIndex === PAGES.length - 1;
    }

    function goNext() {
      if (activeIndex < PAGES.length - 1) {
        state[activeIndex].flipTarget = 0;
        activeIndex += 1;
        computeTargets();
        updateIndicator();
      }
    }
    function goPrev() {
      if (activeIndex > 0) {
        state[activeIndex].flipTarget = 0;
        activeIndex -= 1;
        computeTargets();
        updateIndicator();
      }
    }

    prevBtn.addEventListener("click", goPrev);
    nextBtn.addEventListener("click", goNext);
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
      if ((e.key === " " || e.key === "Enter") && !e.target.closest("button, a")) {
        const st = state[activeIndex];
        st.flipTarget = st.flipTarget === 0 ? Math.PI : 0;
      }
    });

    function resize() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const minimumFrameWidth = CARD_W + 0.6;
      const requiredCameraDistance = minimumFrameWidth /
        (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
      camera.position.z = Math.max(CAMERA_BASE_Z, requiredCameraDistance);
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", () => {
      resize();
      computeTargets();
    });

    function animate(time) {
      requestAnimationFrame(animate);

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cards.flatMap(c => [c.userData.front, c.userData.back])
      );
      hoveredIndex = -1;
      if (hits.length) {
        let obj = hits[0].object;
        while (obj.parent && obj.parent !== cardGroup) obj = obj.parent;
        hoveredIndex = obj.userData.index;
      }

      cards.forEach((card, i) => {
        const t = state[i];
        const ease = 0.12;

        const k = 0.16;
        const damp = 0.75;
        const force = (t.flipTarget - t.flip) * k;
        t.flipVel = (t.flipVel + force) * damp;
        t.flip += t.flipVel;

        const flipNorm = t.flip / Math.PI;
        const mid = Math.sin(flipNorm * Math.PI);
        const tiltZ = mid * 0.14;
        const tiltX = mid * 0.06;

        let parallaxRy = 0;
        let parallaxRx = 0;
        if (i === activeIndex && !dragActive && hasPointerPosition) {
          parallaxRy = pointer.x * 0.16;
          parallaxRx = -pointer.y * 0.10;
        }

        if (i !== activeIndex && hoveredIndex === i) {
          t.s = Math.max(t.s, 0.86);
        } else if (i !== activeIndex) {
          const offset = i - activeIndex;
          const abs = Math.abs(offset);
          t.s = Math.max(0.78, 1 - abs * 0.1);
        }

        const breathe = (i === activeIndex) ? Math.sin(time * 0.0022) * 0.015 : 0;

        const isDraggedActive = dragActive && i === activeIndex && t.flip < 0.2;

        if (!isDraggedActive) {
          card.position.x += (t.x - card.position.x) * ease;
        }
        card.position.z += (t.z - card.position.z) * ease;

        const targetRy = t.ry + parallaxRy + t.flip;
        card.rotation.y += (targetRy - card.rotation.y) * ease;

        const targetRx = t.rx + tiltX + parallaxRx;
        const targetRz = t.rz + tiltZ;
        card.rotation.x += (targetRx - card.rotation.x) * ease;
        card.rotation.z += (targetRz - card.rotation.z) * ease;

        const curScale = card.scale.x + ((t.s + breathe) - card.scale.x) * ease;
        card.scale.set(curScale, curScale, curScale);

        const curOp = card.userData.front.material.opacity +
          (t.opacity - card.userData.front.material.opacity) * ease;
        card.userData.front.material.opacity = curOp;
        card.userData.back.material.opacity = curOp;

        card.renderOrder = 100 - Math.abs(i - activeIndex);
      });

      renderer.render(scene, camera);
    }

    resize();
    computeTargets();
    updateIndicator();

    cards.forEach((card, i) => {
      card.position.x = state[i].x;
      card.position.z = state[i].z;
      card.rotation.y = state[i].ry;
      card.scale.setScalar(state[i].s);
      card.userData.front.material.opacity = state[i].opacity;
      card.userData.back.material.opacity = state[i].opacity;
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        cards.forEach((card, i) => {
          const item = PAGES[i];
          card.userData.front.material.map.dispose();
          card.userData.back.material.map.dispose();
          card.userData.front.material.map = makeFrontTexture(item);
          card.userData.back.material.map = makeBackTexture(item);
          card.userData.front.material.needsUpdate = true;
          card.userData.back.material.needsUpdate = true;
        });
      });
    }

    document.body.classList.add("webgl-ready");
    requestAnimationFrame(animate);
    }

    const soundBtn = document.getElementById("soundBtn");
    const backgroundMusic = document.getElementById("backgroundMusic");
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    let oceanAudio = null;
    let soundEnabled = false;

    async function startMusic() {
      try {
        await backgroundMusic.play();
        soundEnabled = true;
        soundBtn.setAttribute("aria-pressed", "true");
        soundBtn.setAttribute("aria-label", "Matikan musik");
        return true;
      } catch (error) {
        if (error.name === "NotAllowedError") {
          soundBtn.setAttribute("aria-pressed", "false");
          soundBtn.setAttribute("aria-label", "Putar musik");
          return false;
        }
        console.error("Tidak dapat memutar musik:", error);
        soundBtn.setAttribute("aria-pressed", "false");
        soundBtn.setAttribute("aria-label", "Musik tidak tersedia; coba lagi");
        return false;
      }
    }

    backgroundMusic.volume = 0.42;
    startMusic();

    function createOceanAudio() {
      const context = new AudioContextConstructor();
      const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = Math.random() * 2 - 1;
      }

      const noise = context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const lowPass = context.createBiquadFilter();
      lowPass.type = "lowpass";
      lowPass.frequency.value = 650;
      lowPass.Q.value = 0.5;

      const highPass = context.createBiquadFilter();
      highPass.type = "highpass";
      highPass.frequency.value = 65;
      highPass.Q.value = 0.5;

      const swell = context.createGain();
      swell.gain.value = 0.48;

      const master = context.createGain();
      master.gain.value = 0;

      const swellOscillator = context.createOscillator();
      swellOscillator.frequency.value = 0.075;
      const swellDepth = context.createGain();
      swellDepth.gain.value = 0.38;

      noise.connect(lowPass);
      lowPass.connect(highPass);
      highPass.connect(swell);
      swell.connect(master);
      master.connect(context.destination);
      swellOscillator.connect(swellDepth);
      swellDepth.connect(swell.gain);
      noise.start();
      swellOscillator.start();

      return { context, master };
    }

    soundBtn.addEventListener("click", async () => {
      if (!soundEnabled) {
        const musicPlayback = startMusic();
        let oceanStarted = false;
        try {
          if (AudioContextConstructor && !oceanAudio) oceanAudio = createOceanAudio();
          if (oceanAudio) {
            await oceanAudio.context.resume();
            oceanStarted = oceanAudio.context.state === "running";
          }
        } catch (error) {
          console.error("Tidak dapat mengaktifkan suara laut:", error);
        }

        const musicStarted = await musicPlayback;
        soundEnabled = oceanStarted || musicStarted;
        if (oceanStarted && oceanAudio) {
          oceanAudio.master.gain.cancelScheduledValues(oceanAudio.context.currentTime);
          oceanAudio.master.gain.setTargetAtTime(0.16, oceanAudio.context.currentTime, 0.8);
        }
        if (!soundEnabled) {
          soundBtn.setAttribute("aria-pressed", "false");
          soundBtn.setAttribute("aria-label", "Suara tidak tersedia; coba lagi");
          return;
        }
      } else {
        soundEnabled = false;
        backgroundMusic.pause();
        if (oceanAudio) {
          oceanAudio.master.gain.cancelScheduledValues(oceanAudio.context.currentTime);
          oceanAudio.master.gain.setTargetAtTime(0, oceanAudio.context.currentTime, 0.35);
          window.setTimeout(() => {
            if (!soundEnabled && oceanAudio.context.state === "running") {
              oceanAudio.context.suspend().catch((error) => {
                console.error("Tidak dapat menghentikan suara laut:", error);
              });
            }
          }, 1200);
        }
      }

      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      soundBtn.setAttribute("aria-label", soundEnabled ? "Matikan musik" : "Putar musik");
    });
