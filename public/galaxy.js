(() => {
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const galaxyCanvas = document.getElementById("galaxyCanvas");
  const planetCanvas = document.getElementById("planetCanvas");

  if (!galaxyCanvas || !planetCanvas || !galaxyCanvas.getContext || !planetCanvas.getContext) {
    document.body.classList.add("no-canvas");
    return;
  }

  const gCtx = galaxyCanvas.getContext("2d");
  const pCtx = planetCanvas.getContext("2d");
  if (!gCtx || !pCtx) {
    document.body.classList.add("no-canvas");
    return;
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  }, { passive: true });

  // 1. Subtle Milky Way twinkling starfield
  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];

  const starColors = [
    "rgba(255, 255, 255,",
    "rgba(219, 234, 254,",
    "rgba(199, 210, 254,",
    "rgba(191, 219, 254,"
  ];

  function initStarfield() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    galaxyCanvas.width = Math.floor(width * dpr);
    galaxyCanvas.height = Math.floor(height * dpr);
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = width < 768;
    const starCount = isMobile ? 80 : 150;

    stars = Array.from({ length: starCount }, () => ({
      x: (Math.random() - 0.5) * width * 1.4,
      y: (Math.random() - 0.5) * height * 1.4,
      z: Math.random() * 900 + 120,
      size: Math.random() * 1.35 + 0.45,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.22 + 0.08,
      color: starColors[Math.floor(Math.random() * starColors.length)]
    }));
  }

  function drawStarfield(time) {
    gCtx.clearRect(0, 0, width, height);
    const cx = width * 0.5 + pointer.x * 18;
    const cy = height * 0.5 + pointer.y * 14;
    const scrollOffset = (window.scrollY || 0) * 0.12;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!reducedMotion) {
        s.z -= s.speed;
        if (s.z < 80) {
          s.z = 1000;
          s.x = (Math.random() - 0.5) * width * 1.4;
          s.y = (Math.random() - 0.5) * height * 1.4;
        }
      }
      const scale = 320 / s.z;
      const sx = cx + s.x * scale;
      const sy = cy + (s.y - scrollOffset) * scale;
      if (sx < -10 || sx > width + 10 || sy < -10 || sy > height + 10) continue;

      const twinkle = reducedMotion ? 0.72 : 0.45 + 0.45 * Math.sin(time * 0.0018 + s.twinkle);
      const alpha = Math.min(0.9, (1 - s.z / 1050) * twinkle);
      gCtx.fillStyle = `${s.color}${alpha.toFixed(2)})`;
      gCtx.beginPath();
      gCtx.arc(sx, sy, Math.max(0.4, s.size * scale), 0, Math.PI * 2);
      gCtx.fill();
    }
  }

  // 2. Hero 3D Rotating Planet (Midnight-blue, Indigo, Soft Lavender)
  let pSize = 420;
  const ringParticles = Array.from({ length: 110 }, (_, i) => ({
    angle: (i / 110) * Math.PI * 2,
    radius: 1.38 + (i % 5) * 0.055,
    size: (i % 3) * 0.6 + 0.8,
    speed: 0.00038 + (i % 4) * 0.00006,
    color: i % 2 === 0 ? "147, 197, 253" : "167, 139, 250"
  }));

  function initPlanet() {
    const rect = planetCanvas.getBoundingClientRect();
    pSize = Math.max(240, Math.min(rect.width || 420, rect.height || 420));
    planetCanvas.width = Math.floor(pSize * dpr);
    planetCanvas.height = Math.floor(pSize * dpr);
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRingBackAndFront(cx, cy, radius, tilt, rotation, front) {
    for (let i = 0; i < ringParticles.length; i++) {
      const rp = ringParticles[i];
      const a = rp.angle + rotation * (rp.speed * 1800);
      const rx = Math.cos(a) * radius * rp.radius;
      const ry = Math.sin(a) * radius * rp.radius * 0.32;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== front) continue;

      const x = cx + rx * Math.cos(tilt) - ry * Math.sin(tilt);
      const y = cy + rx * Math.sin(tilt) + ry * Math.cos(tilt);
      const alpha = isFront ? 0.65 : 0.22;
      pCtx.fillStyle = `rgba(${rp.color}, ${alpha})`;
      pCtx.beginPath();
      pCtx.arc(x, y, rp.size, 0, Math.PI * 2);
      pCtx.fill();
    }
  }

  function drawPlanet(time) {
    pCtx.clearRect(0, 0, pSize, pSize);
    const cx = pSize * 0.5 + pointer.x * 8;
    const cy = pSize * 0.5 + pointer.y * 8;
    const r = pSize * 0.27;
    const rot = reducedMotion ? 0.6 : time * 0.00028;
    const tilt = -0.32 + pointer.y * 0.07;

    drawRingBackAndFront(cx, cy, r, tilt, rot, false);

    // Subtle atmospheric glow
    const atm = pCtx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.34);
    atm.addColorStop(0, "rgba(96, 165, 250, 0.2)");
    atm.addColorStop(0.55, "rgba(79, 70, 229, 0.12)");
    atm.addColorStop(1, "rgba(3, 4, 11, 0)");
    pCtx.fillStyle = atm;
    pCtx.beginPath();
    pCtx.arc(cx, cy, r * 1.34, 0, Math.PI * 2);
    pCtx.fill();

    // Planet sphere
    pCtx.save();
    pCtx.beginPath();
    pCtx.arc(cx, cy, r, 0, Math.PI * 2);
    pCtx.clip();

    const sphereGrad = pCtx.createRadialGradient(
      cx - r * 0.38, cy - r * 0.38, r * 0.12,
      cx + r * 0.15, cy + r * 0.15, r * 1.15
    );
    sphereGrad.addColorStop(0, "#93c5fd");
    sphereGrad.addColorStop(0.32, "#2563eb");
    sphereGrad.addColorStop(0.7, "#1e1b4b");
    sphereGrad.addColorStop(1, "#03040b");
    pCtx.fillStyle = sphereGrad;
    pCtx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Subtle atmospheric bands
    for (let b = -3; b <= 3; b++) {
      const bandY = cy + b * r * 0.24;
      const offset = Math.sin(rot * 1.5 + b * 1.1) * r * 0.42;
      pCtx.strokeStyle = b % 2 === 0 ? "rgba(147, 197, 253, 0.13)" : "rgba(167, 139, 250, 0.1)";
      pCtx.lineWidth = r * 0.08;
      pCtx.lineCap = "round";
      pCtx.beginPath();
      pCtx.moveTo(cx - r * 0.95 + offset, bandY);
      pCtx.quadraticCurveTo(cx + offset * 0.3, bandY + r * 0.08, cx + r * 0.95 + offset, bandY - r * 0.04);
      pCtx.stroke();
    }

    // 3D shadow terminator
    const shadow = pCtx.createRadialGradient(
      cx - r * 0.42, cy - r * 0.4, r * 0.25,
      cx, cy, r * 1.05
    );
    shadow.addColorStop(0, "rgba(255, 255, 255, 0.06)");
    shadow.addColorStop(0.55, "rgba(3, 4, 11, 0)");
    shadow.addColorStop(1, "rgba(2, 3, 10, 0.82)");
    pCtx.fillStyle = shadow;
    pCtx.fillRect(cx - r, cy - r, r * 2, r * 2);
    pCtx.restore();

    pCtx.strokeStyle = "rgba(147, 197, 253, 0.28)";
    pCtx.lineWidth = 1.2;
    pCtx.beginPath();
    pCtx.arc(cx, cy, r, 0, Math.PI * 2);
    pCtx.stroke();

    drawRingBackAndFront(cx, cy, r, tilt, rot, true);
  }

  function renderFrame(time) {
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    drawStarfield(time);
    drawPlanet(time);
    if (!reducedMotion) {
      requestAnimationFrame(renderFrame);
    }
  }

  initStarfield();
  initPlanet();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      initStarfield();
      initPlanet();
      if (reducedMotion) renderFrame(0);
    }, 150);
  });

  if (reducedMotion) {
    renderFrame(0);
  } else {
    requestAnimationFrame(renderFrame);
  }
})();
