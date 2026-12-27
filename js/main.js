(() => {
  // === EDIT BAGIAN ATAS (KONSEP BEBAS), JUDUL, & KERTAS UCAPAN DI SINI ===
  const BAGIAN_ATAS = {
    label: "Ciee udah 21",
    judul: "Dua Puluh Satu",
    aksen: "Tahun Bertumbuh & Bersinar",
    isi: "Dari tiap langkah kecil menuju 21 tahun.\nScroll ke bawah—langit."
  };

  const TITLE_TEXT = "HBD LAE 21";
  const KERTAS_UCAPAN = {
    untuk: "Untuk Lae,",
    isi: "Selamat ultah ke-21 ya!\nSemoga selalu sehat,\ndan selalu di beri umur panjang amiinn.",
    dari: "— dari Rifan"
  };
  // =======================================================================

  const topBadgeEl = document.getElementById("top-badge");
  const topHeadingEl = document.getElementById("top-heading");
  const topTextEl = document.getElementById("top-text");
  const skyDuskEl = document.getElementById("sky-dusk");
  const skyNightEl = document.getElementById("sky-night");
  const nightStageEl = document.getElementById("night-stage");

  const titleEl = document.getElementById("title");
  const replayBtn = document.getElementById("replay-btn");
  const attachEl = document.getElementById("bouquet-attach");
  const polaroidImg = document.getElementById("polaroid-img");
  const polaroidPlaceholder = document.getElementById("polaroid-placeholder");
  const polaroidEyelet = document.getElementById("polaroid-eyelet");
  const noteEyelet = document.getElementById("note-eyelet");
  const noteToEl = document.getElementById("note-to");
  const noteBodyEl = document.getElementById("note-body");
  const noteFromEl = document.getElementById("note-from");
  const canvas = document.getElementById("edelweis-canvas");
  const ctx = canvas.getContext("2d");

  topBadgeEl.textContent = BAGIAN_ATAS.label;
  topHeadingEl.innerHTML = `${BAGIAN_ATAS.judul}<span class="typo-hero__accent">${BAGIAN_ATAS.aksen}</span>`;
  topTextEl.textContent = BAGIAN_ATAS.isi;

  const boardPhotos = Array.from(document.querySelectorAll(".board-photo"));

  noteToEl.textContent = KERTAS_UCAPAN.untuk;
  noteBodyEl.textContent = KERTAS_UCAPAN.isi;
  noteFromEl.textContent = KERTAS_UCAPAN.dari;

  function syncPolaroidImage() {
    if (polaroidImg.complete && polaroidImg.naturalWidth > 0) {
      polaroidImg.classList.remove("is-missing");
      polaroidPlaceholder.classList.remove("is-visible");
    } else {
      polaroidImg.classList.add("is-missing");
      polaroidPlaceholder.classList.add("is-visible");
    }
  }
  polaroidImg.addEventListener("load", syncPolaroidImage);
  polaroidImg.addEventListener("error", syncPolaroidImage);
  syncPolaroidImage();

  let titleTimers = [];
  function playTitle() {
    titleTimers.forEach((id) => window.clearTimeout(id));
    titleTimers = [];
    titleEl.textContent = "";
    TITLE_TEXT.split("").forEach((ch, idx) => {
      const id = window.setTimeout(() => {
        titleEl.textContent += ch;
      }, 240 + idx * 220);
      titleTimers.push(id);
    });
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(x) {
    const t = clamp(x, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(x) {
    const t = clamp(x, 0, 1);
    const c1 = 1.35;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function createEdelweisSprites() {
    const variants = [];
    const palettes = [
      {
        petalOuter: "#efe5cf",
        petalMid: "#fcf8ee",
        petalTip: "#fffdf8",
        fuzz: "rgba(255, 250, 238, 0.56)",
        discEdge: "#8a6838",
        discCore: "#4a3319",
        pollen: "#d9a955"
      },
      {
        petalOuter: "#e4d5b8",
        petalMid: "#f6eedc",
        petalTip: "#fffaf0",
        fuzz: "rgba(248, 240, 222, 0.54)",
        discEdge: "#7c5b2e",
        discCore: "#3f2a14",
        pollen: "#cfa04d"
      },
      {
        petalOuter: "#f4ecdc",
        petalMid: "#fffbf2",
        petalTip: "#ffffff",
        fuzz: "rgba(255, 253, 246, 0.6)",
        discEdge: "#967441",
        discCore: "#563d20",
        pollen: "#e4b968"
      }
    ];

    palettes.forEach((pal, pIdx) => {
      const size = 128;
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const g = off.getContext("2d");
      const cx = size / 2;
      const cy = size / 2;
      const rand = mulberry32(4100 + pIdx * 97);

      const halo = g.createRadialGradient(cx, cy, 8, cx, cy, 52);
      halo.addColorStop(0, "rgba(255, 250, 238, 0.45)");
      halo.addColorStop(0.55, pal.fuzz);
      halo.addColorStop(1, "rgba(255, 250, 238, 0)");
      g.fillStyle = halo;
      g.beginPath();
      g.arc(cx, cy, 52, 0, Math.PI * 2);
      g.fill();

      const rings = [
        { count: 16, inner: 10, outer: 40, width: 10.5 },
        { count: 14, inner: 9, outer: 31, width: 9.2 }
      ];

      rings.forEach((ring, rIdx) => {
        for (let i = 0; i < ring.count; i++) {
          const angle =
            (i / ring.count) * Math.PI * 2 +
            rIdx * 0.22 +
            (rand() - 0.5) * 0.14;
          const len = ring.outer * (0.86 + rand() * 0.22);
          const w = ring.width * (0.84 + rand() * 0.26);

          g.save();
          g.translate(cx, cy);
          g.rotate(angle);

          const grad = g.createLinearGradient(ring.inner - 2, 0, len, 0);
          grad.addColorStop(0, "#d8c7a8");
          grad.addColorStop(0.35, pal.petalOuter);
          grad.addColorStop(0.76, pal.petalMid);
          grad.addColorStop(1, pal.petalTip);

          g.fillStyle = grad;
          g.beginPath();
          g.moveTo(ring.inner - 2, 0);
          g.bezierCurveTo(
            ring.inner + len * 0.28,
            -w * 0.72,
            len * 0.76,
            -w * 0.65,
            len,
            0
          );
          g.bezierCurveTo(
            len * 0.76,
            w * 0.65,
            ring.inner + len * 0.28,
            w * 0.72,
            ring.inner - 2,
            0
          );
          g.closePath();
          g.fill();

          g.strokeStyle = "rgba(255, 253, 247, 0.55)";
          g.lineWidth = 1.1;
          g.stroke();
          g.restore();
        }
      });

      const discR = 14.5;
      const discGrad = g.createRadialGradient(cx - 2, cy - 2, 1.5, cx, cy, discR);
      discGrad.addColorStop(0, pal.discCore);
      discGrad.addColorStop(0.66, pal.discEdge);
      discGrad.addColorStop(1, "#cbb38a");
      g.fillStyle = discGrad;
      g.beginPath();
      g.arc(cx, cy, discR, 0, Math.PI * 2);
      g.fill();

      for (let k = 0; k < 28; k++) {
        const rad = Math.sqrt(rand()) * (discR - 2.2);
        const ang = rand() * Math.PI * 2;
        const fx = cx + Math.cos(ang) * rad;
        const fy = cy + Math.sin(ang) * rad;
        g.fillStyle =
          k % 3 === 0 ? pal.pollen : k % 2 === 0 ? "#684923" : "#2f1e0d";
        g.beginPath();
        g.arc(fx, fy, 1.1 + rand() * 1.1, 0, Math.PI * 2);
        g.fill();
      }

      g.strokeStyle = "rgba(255, 248, 232, 0.78)";
      g.lineWidth = 1.6;
      g.setLineDash([2.2, 2.6]);
      g.beginPath();
      g.arc(cx, cy, discR + 0.8, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);

      variants.push(off);
    });

    return variants;
  }

  const sprites = createEdelweisSprites();

  let width = 0;
  let height = 0;
  let stars = [];
  let fireflies = [];
  let stems = [];
  let florets = [];
  let scrollProgress = 0;
  let smoothNight = 0;
  let smoothGrowth = 0;
  let replayOverride = null;
  let lastTitleCount = 0;

  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };

  function updateScrollTarget() {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
    if (replayOverride !== null && scrollProgress < 0.92) {
      replayOverride = null;
    }
  }

  function syncTitleByProgress(growthProgress) {
    const p = clamp((growthProgress - 0.18) / 0.72, 0, 1);
    const count = Math.round(p * TITLE_TEXT.length);
    if (count !== lastTitleCount) {
      lastTitleCount = count;
      titleEl.textContent = TITLE_TEXT.slice(0, count);
    }
  }

  function buildScene() {
    const rand = mulberry32(20261215);
    const countStars = Math.min(160, Math.floor((width * height) / 6200));
    stars = Array.from({ length: countStars }, () => ({
      x: rand() * width,
      y: rand() * height * 0.74,
      r: 0.45 + rand() * 1.4,
      alpha: 0.25 + rand() * 0.65,
      speed: 0.5 + rand() * 1.5,
      phase: rand() * Math.PI * 2,
      warm: rand() > 0.62
    }));

    fireflies = Array.from({ length: 24 }, () => ({
      x: rand() * width,
      y: height * (0.24 + rand() * 0.62),
      r: 1.0 + rand() * 1.9,
      driftX: 10 + rand() * 20,
      driftY: 12 + rand() * 26,
      speed: 0.28 + rand() * 0.55,
      phase: rand() * Math.PI * 2
    }));

    stems = [];
    const stemCount = 24;
    for (let i = 0; i < stemCount; i++) {
      const norm = (i / (stemCount - 1)) * 2 - 1;
      stems.push({
        baseOffset: norm * 0.5 + (rand() - 0.5) * 0.14,
        waistOffset: norm * 0.28 + (rand() - 0.5) * 0.06,
        topX: norm * 0.88 + (rand() - 0.5) * 0.16,
        topY: -0.22 - Math.cos(norm * Math.PI * 0.5) * 0.62 + (rand() - 0.5) * 0.12,
        thickness: 2.8 + rand() * 2.2,
        shade: 0.74 + rand() * 0.34,
        delay: Math.abs(norm) * 0.22 + rand() * 0.18
      });
    }

    florets = [];
    const totalFlorets = 128;
    for (let i = 0; i < totalFlorets; i++) {
      const f = (i + 0.5) / totalFlorets;
      const theta = i * 2.399963229728653;
      const radial = Math.pow(f, 0.56);
      const lump =
        1 +
        0.13 * Math.sin(theta * 3 + 0.5) +
        0.09 * Math.cos(theta * 5 - f * 2.2);

      const nx = Math.cos(theta) * radial * 1.12 * lump;
      const ny = Math.sin(theta) * radial * 0.82 * lump - 0.1;
      const depth = clamp(0.55 + ny * 0.45 + (1 - radial) * 0.35 + (rand() - 0.5) * 0.15, 0, 1);

      florets.push({
        nx,
        ny,
        depth,
        size: 0.66 + rand() * 0.46 + depth * 0.14,
        rot: (rand() - 0.5) * Math.PI * 2,
        rotSpeed: (rand() - 0.5) * 0.28,
        swayAmp: 2.0 + rand() * 3.2,
        swayFreq: 0.75 + rand() * 0.7,
        phase: rand() * Math.PI * 2,
        variant: i % sprites.length,
        delay: 0.55 + radial * 0.75 + rand() * 0.34,
        brightness: 0.74 + depth * 0.3
      });
    }

    florets.sort((a, b) => a.depth - b.depth);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = nightStageEl.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width || window.innerWidth));
    height = Math.max(1, Math.round(rect.height || window.innerHeight));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
    updateScrollTarget();
  }

  function drawMountainBackdrop(t, nightFade) {
    ctx.save();
    ctx.globalAlpha = nightFade;
    ctx.beginPath();
    ctx.moveTo(0, height);
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width;
      const n = i / steps;
      const ridge =
        height * 0.67 -
        Math.sin(n * Math.PI) * height * 0.055 -
        Math.sin(n * Math.PI * 4.2 + 0.6) * height * 0.018 -
        Math.cos(n * Math.PI * 9.0) * height * 0.006;
      ctx.lineTo(x, ridge);
    }
    ctx.lineTo(width, height);
    ctx.closePath();

    const mtnGrad = ctx.createLinearGradient(0, height * 0.58, 0, height);
    mtnGrad.addColorStop(0, "rgba(22, 30, 52, 0.72)");
    mtnGrad.addColorStop(0.52, "rgba(10, 14, 24, 0.55)");
    mtnGrad.addColorStop(0.82, "rgba(6, 9, 16, 0.16)");
    mtnGrad.addColorStop(1, "rgba(6, 9, 16, 0)");
    ctx.fillStyle = mtnGrad;
    ctx.fill();

    const mistShift = Math.sin(t * 0.22) * width * 0.04;
    const mistRadius = Math.max(width, height) * 0.48;
    const mistGrad = ctx.createRadialGradient(
      width * 0.5 + mistShift,
      height * 0.68,
      mistRadius * 0.04,
      width * 0.5 + mistShift,
      height * 0.68,
      mistRadius
    );
    mistGrad.addColorStop(0, "rgba(244, 236, 218, 0.085)");
    mistGrad.addColorStop(0.42, "rgba(202, 214, 236, 0.035)");
    mistGrad.addColorStop(0.78, "rgba(202, 214, 236, 0.008)");
    mistGrad.addColorStop(1, "rgba(202, 214, 236, 0)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function drawBouquetWrapBack(tieX, waistY, domeCenterY, unit, p) {
    if (p <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(p, 0, 1);
    const wrapGrad = ctx.createLinearGradient(tieX - unit, domeCenterY - unit * 0.55, tieX + unit, waistY + unit * 0.4);
    wrapGrad.addColorStop(0, "rgba(218, 198, 166, 0.28)");
    wrapGrad.addColorStop(0.5, "rgba(244, 232, 208, 0.22)");
    wrapGrad.addColorStop(1, "rgba(176, 152, 118, 0.26)");
    ctx.fillStyle = wrapGrad;
    ctx.beginPath();
    ctx.moveTo(tieX, waistY + unit * 0.24);
    ctx.lineTo(tieX - unit * 0.96, domeCenterY - unit * 0.34);
    ctx.lineTo(tieX - unit * 0.36, domeCenterY - unit * 0.66);
    ctx.lineTo(tieX, domeCenterY - unit * 0.54);
    ctx.lineTo(tieX + unit * 0.36, domeCenterY - unit * 0.66);
    ctx.lineTo(tieX + unit * 0.96, domeCenterY - unit * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 246, 224, 0.24)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawRibbonBack(tieX, waistY, halfW, p) {
    if (p <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.strokeStyle = "#b8a688";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tieX - halfW - 2, waistY - 2);
    ctx.quadraticCurveTo(tieX, waistY - 10, tieX + halfW + 2, waistY - 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawRibbonFront(tieX, waistY, halfW, p, t) {
    if (p <= 0.01) return;
    const bandW = halfW + 3;
    const bandH = 12;
    const sway = Math.sin(t * 1.45) * 3.5;

    ctx.save();
    ctx.globalAlpha = clamp(p, 0, 1);

    ctx.fillStyle = "rgba(28, 20, 10, 0.42)";
    ctx.beginPath();
    ctx.moveTo(tieX - bandW, waistY + 3);
    ctx.quadraticCurveTo(tieX, waistY + 12, tieX + bandW, waistY + 3);
    ctx.lineTo(tieX + bandW, waistY + 3 + bandH);
    ctx.quadraticCurveTo(tieX, waistY + 12 + bandH, tieX - bandW, waistY + 3 + bandH);
    ctx.closePath();
    ctx.fill();

    const bandGrad = ctx.createLinearGradient(tieX - bandW, waistY, tieX + bandW, waistY);
    bandGrad.addColorStop(0, "#d5c6ac");
    bandGrad.addColorStop(0.28, "#f7f0e2");
    bandGrad.addColorStop(0.52, "#fffdf8");
    bandGrad.addColorStop(0.76, "#f2e8d5");
    bandGrad.addColorStop(1, "#cbb99b");

    ctx.fillStyle = bandGrad;
    ctx.beginPath();
    ctx.moveTo(tieX - bandW, waistY - 2);
    ctx.quadraticCurveTo(tieX, waistY + 6, tieX + bandW, waistY - 2);
    ctx.lineTo(tieX + bandW, waistY - 2 + bandH);
    ctx.quadraticCurveTo(tieX, waistY + 6 + bandH, tieX - bandW, waistY - 2 + bandH);
    ctx.closePath();
    ctx.fill();

    const knotY = waistY + 8;
    const bowScale = easeOutBack(clamp((p - 0.25) / 0.75, 0, 1));
    if (bowScale > 0.02) {
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(tieX, knotY);
        ctx.scale(dir * bowScale, bowScale);

        const loopGrad = ctx.createLinearGradient(0, -12, 28, 10);
        loopGrad.addColorStop(0, "#d8c7ab");
        loopGrad.addColorStop(0.45, "#fffdf8");
        loopGrad.addColorStop(1, "#dfd0b6");
        ctx.fillStyle = loopGrad;
        ctx.beginPath();
        ctx.moveTo(2, -2);
        ctx.bezierCurveTo(15, -18, 32, -10, 29, 3);
        ctx.bezierCurveTo(26, 13, 12, 11, 2, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      const knotGrad = ctx.createRadialGradient(tieX - 2, knotY - 2, 1, tieX, knotY, 8);
      knotGrad.addColorStop(0, "#ffffff");
      knotGrad.addColorStop(0.65, "#f3e9d6");
      knotGrad.addColorStop(1, "#c9b698");
      ctx.fillStyle = knotGrad;
      ctx.beginPath();
      ctx.roundRect(tieX - 6 * bowScale, knotY - 5 * bowScale, 12 * bowScale, 10 * bowScale, 4);
      ctx.fill();

      ctx.strokeStyle = "#f7efe0";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tieX - 2, knotY + 4);
      ctx.quadraticCurveTo(tieX - 14 + sway * 0.4, knotY + 26, tieX - 22 + sway, knotY + 46 * bowScale);
      ctx.moveTo(tieX + 2, knotY + 4);
      ctx.quadraticCurveTo(tieX + 15 + sway * 0.4, knotY + 28, tieX + 24 + sway, knotY + 50 * bowScale);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Konversi koordinat eyelet viewport ke koordinat lokal canvas night-stage
  function drawHangingStrings(tieX, waistY, alpha) {
    if (alpha <= 0.02) return;
    const canvasRect = canvas.getBoundingClientRect();
    const originX = tieX;
    const originY = waistY + 10;

    const eyelets = [polaroidEyelet, noteEyelet];
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.lineCap = "round";

    eyelets.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const tx = rect.left - canvasRect.left + rect.width * 0.5;
      const ty = rect.top - canvasRect.top + rect.height * 0.5;
      const curveOffset = idx === 0 ? -12 : 10;
      const cpx = (originX + tx) * 0.5 + curveOffset;
      const cpy = (originY + ty) * 0.5 + 8;

      ctx.strokeStyle = "rgba(18, 12, 6, 0.5)";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.quadraticCurveTo(cpx, cpy + 1, tx, ty);
      ctx.stroke();

      ctx.strokeStyle = "#e8cfa0";
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.quadraticCurveTo(cpx, cpy, tx, ty);
      ctx.stroke();
    });

    ctx.restore();
  }

  function render(now) {
    const t = now * 0.001;
    smoothNight += (scrollProgress - smoothNight) * 0.08;

    const duskOpacity = smoothstep(0.06, 0.52, smoothNight);
    const nightOpacity = smoothstep(0.32, 0.88, smoothNight);
    skyDuskEl.style.opacity = duskOpacity.toFixed(3);
    skyNightEl.style.opacity = nightOpacity.toFixed(3);
    document.documentElement.style.setProperty("--night-progress", smoothNight.toFixed(3));

    boardPhotos.forEach((card) => {
      card.style.setProperty("--reveal", "1");
    });

    // Begitu masuk area bunga (night-stage) langsung mekar penuh 100% & tetap penuh sampai closing-stage
    const nightRect = nightStageEl.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const inNight = nightRect.top < vh * 0.85;
    const targetGrowth = inNight ? 1 : smoothstep(0.25, 0.55, scrollProgress);
    if (replayOverride !== null) {
      const replayElapsed = (now - replayOverride) * 0.001;
      smoothGrowth = clamp(replayElapsed / 2.2, 0, 1);
      if (smoothGrowth >= 1) {
        replayOverride = null;
      }
    } else {
      smoothGrowth += (targetGrowth - smoothGrowth) * 0.22;
      if (Math.abs(targetGrowth - smoothGrowth) < 0.0005) {
        smoothGrowth = targetGrowth;
      }
    }

    // Skala waktu virtual 0..2.65 detik mengikuti progres scroll (maju & mundur)
    const elapsed = smoothGrowth * 2.65;
    titleEl.textContent = TITLE_TEXT;

    const attachProgress = 1;
    document.documentElement.style.setProperty("--attach-progress", attachProgress.toFixed(3));

    pointer.smoothX += (pointer.x - pointer.smoothX) * 0.05;
    pointer.smoothY += (pointer.y - pointer.smoothY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    const starFade = smoothstep(0.38, 0.92, smoothNight);
    if (starFade > 0.01) {
      for (const s of stars) {
        const tw = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(255, 234, 192, ${s.alpha * tw * starFade})`
          : `rgba(218, 234, 255, ${s.alpha * tw * starFade})`;
        ctx.fill();
      }
    }

    drawMountainBackdrop(t, nightOpacity);

    const isPortrait = height >= width;
    const unit = isPortrait
      ? Math.min(width * 0.34, height * 0.21, 168)
      : Math.min(width * 0.30, height * 0.26, 195);

    const swayGlobal =
      Math.sin(t * 0.85) * unit * 0.038 +
      Math.sin(t * 1.48 + 1.2) * unit * 0.014 +
      pointer.smoothX * unit * 0.05;

    const anchorX = width * 0.5;
    const anchorY = isPortrait ? height - unit * 0.62 : height - unit * 0.45;
    const waistY = isPortrait ? height - unit * 1.66 : height - unit * 1.24;
    const domeCenterX = anchorX + swayGlobal;
    const domeCenterY = isPortrait
      ? height - unit * 2.68 + Math.sin(t * 1.1) * 3
      : height - unit * 2.18 + Math.sin(t * 1.1) * 3.5 + pointer.smoothY * unit * 0.025;

    const glowProgress = easeOutCubic((elapsed - 0.5) / 1.4);
    if (glowProgress > 0) {
      const halo = ctx.createRadialGradient(
        domeCenterX,
        domeCenterY,
        unit * 0.1,
        domeCenterX,
        domeCenterY,
        unit * 1.32
      );
      halo.addColorStop(0, `rgba(255, 243, 214, ${0.22 * glowProgress})`);
      halo.addColorStop(0.55, `rgba(224, 184, 110, ${0.09 * glowProgress})`);
      halo.addColorStop(1, "rgba(224, 184, 110, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(domeCenterX, domeCenterY, unit * 1.32, 0, Math.PI * 2);
      ctx.fill();
    }

    const tieProgress = easeOutCubic((elapsed - 0.45) / 0.9);
    const tieX = anchorX + swayGlobal * 0.41;
    const tieHalfW = unit * 0.115;

    drawBouquetWrapBack(tieX, waistY, domeCenterY, unit, tieProgress);
    drawRibbonBack(tieX, waistY, tieHalfW, tieProgress);

    ctx.save();
    ctx.lineCap = "round";
    for (const st of stems) {
      const p = easeOutCubic((elapsed - st.delay) / 0.95);
      if (p <= 0) continue;
      const x0 = anchorX + st.baseOffset * unit * 0.34;
      const y0 = anchorY;
      const x1 = tieX + st.waistOffset * unit * 0.26;
      const y1 = waistY;
      const x2 = domeCenterX + st.topX * unit * 0.62;
      const y2 = domeCenterY - st.topY * unit * 0.32;

      const cx = x0 + (x2 - x0) * p;
      const cy = y0 + (y2 - y0) * p;
      const cpx = x0 + (x1 - x0) * p;
      const cpy = y0 + (y1 - y0) * p;

      const r = Math.round(188 * st.shade);
      const g = Math.round(166 * st.shade);
      const b = Math.round(118 * st.shade);
      ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.lineWidth = st.thickness;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cpx, cpy, cx, cy);
      ctx.stroke();
    }
    ctx.restore();

    // Potong batang rata di bagian bawah buket
    ctx.save();
    ctx.strokeStyle = "rgba(218, 198, 156, 0.85)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(anchorX - unit * 0.24, anchorY);
    ctx.lineTo(anchorX + unit * 0.24, anchorY);
    ctx.stroke();
    ctx.restore();

    drawRibbonFront(tieX, waistY, tieHalfW, tieProgress, t);

    if (glowProgress > 0) {
      ctx.save();
      const coreGrad = ctx.createRadialGradient(
        domeCenterX,
        domeCenterY + unit * 0.04,
        unit * 0.06,
        domeCenterX,
        domeCenterY + unit * 0.04,
        unit * 0.78
      );
      coreGrad.addColorStop(0, `rgba(62, 48, 28, ${0.86 * glowProgress})`);
      coreGrad.addColorStop(0.72, `rgba(92, 74, 46, ${0.52 * glowProgress})`);
      coreGrad.addColorStop(1, "rgba(92, 74, 46, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.ellipse(
        domeCenterX,
        domeCenterY + unit * 0.04,
        unit * 0.84 * glowProgress,
        unit * 0.62 * glowProgress,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    const spriteBase = unit * 0.255;
    for (const fl of florets) {
      const bloom = easeOutBack((elapsed - fl.delay) / 0.85);
      if (bloom <= 0.01) continue;

      const localSwayX =
        Math.sin(t * fl.swayFreq + fl.phase) * fl.swayAmp +
        swayGlobal * (0.14 * fl.depth);
      const localSwayY =
        Math.cos(t * (fl.swayFreq * 0.85) + fl.phase) * (fl.swayAmp * 0.62);

      const fx = domeCenterX + fl.nx * unit * 0.72 + localSwayX;
      const fy = domeCenterY + fl.ny * unit * 0.64 + localSwayY;
      const drawSize = spriteBase * fl.size * bloom;
      const rot = fl.rot + Math.sin(t * 0.7 + fl.phase) * 0.08 + fl.rotSpeed * 0.12;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      ctx.globalAlpha = clamp(bloom * fl.brightness, 0, 1);
      ctx.drawImage(
        sprites[fl.variant],
        -drawSize * 0.5,
        -drawSize * 0.5,
        drawSize,
        drawSize
      );
      ctx.restore();
    }

    if (starFade > 0.01) {
      for (const f of fireflies) {
        const x = f.x + Math.sin(t * f.speed + f.phase) * f.driftX;
        const y = f.y + Math.cos(t * (f.speed * 0.8) + f.phase) * f.driftY;
        const a = (0.22 + 0.58 * (0.5 + 0.5 * Math.sin(t * 2.1 + f.phase))) * starFade;

        const g = ctx.createRadialGradient(x, y, 0.2, x, y, f.r * 3.8);
        g.addColorStop(0, `rgba(255, 245, 214, ${a})`);
        g.addColorStop(0.5, `rgba(232, 192, 114, ${a * 0.42})`);
        g.addColorStop(1, "rgba(232, 192, 114, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, f.r * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (attachEl) {
      const pSwayX = (Math.sin(t * 1.05) * 3.0 + pointer.smoothX * 4.5).toFixed(2);
      const pSwayY = (Math.cos(t * 1.35) * 2.0).toFixed(2);
      const pRot = (Math.sin(t * 0.9) * 1.4).toFixed(2);
      attachEl.style.setProperty("--sway-x", `${pSwayX}px`);
      attachEl.style.setProperty("--sway-y", `${pSwayY}px`);
      attachEl.style.setProperty("--sway-rot", `${pRot}deg`);

      drawHangingStrings(tieX, waistY, attachProgress);
    }

    requestAnimationFrame(render);
  }

  function replay() {
    smoothGrowth = 0;
    lastTitleCount = 0;
    titleEl.textContent = "";
    replayOverride = performance.now();
  }

  window.addEventListener("scroll", updateScrollTarget, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.x = (event.clientX / Math.max(width, 1)) * 2 - 1;
    pointer.y = (event.clientY / Math.max(height, 1)) * 2 - 1;
  });

  window.addEventListener("resize", resize);
  if (replayBtn) replayBtn.addEventListener("click", replay);

  const audioEl = document.getElementById("ultah-audio");
  let userMuted = false;

  function ensureAudioPlaying() {
    if (!audioEl || userMuted) return;
    audioEl.loop = true;
    const p = audioEl.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  }

  ensureAudioPlaying();
  ["pointerdown", "touchstart", "keydown", "scroll"].forEach((ev) => {
    window.addEventListener(ev, ensureAudioPlaying, { once: true, passive: true });
  });
  syncPolaroidImage();
  resize();
  requestAnimationFrame(render);
})();
