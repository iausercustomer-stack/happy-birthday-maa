(() => {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const celebrant = CFG.celebrant || { name: "Friend", fullName: "Friend", initials: "★", age: "" };
  const assets = CFG.assets || {};
  const themeVariables = {
    background: "--bg",
    accent: "--accent",
    accentDeep: "--accent-deep",
    accentSoft: "--accent-soft",
    ink: "--ink",
    muted: "--muted",
    sage: "--sage",
    gold: "--gold",
  };
  Object.entries(CFG.theme || {}).forEach(([key, value]) => {
    if (themeVariables[key]) document.documentElement.style.setProperty(themeVariables[key], value);
  });
  const STORAGE_KEY_HEARTS = `keepsake_hearts_${(celebrant.name || "guest").toLowerCase().replace(/\s+/g, "_")}`;
  const STORAGE_KEY_WISHES = `keepsake_wishes_${(celebrant.name || "guest").toLowerCase().replace(/\s+/g, "_")}`;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTemplate(str) {
    return String(str ?? "")
      .replace(/\{name\}/g, celebrant.name || "")
      .replace(/\{age\}/g, celebrant.age ?? "");
  }

  function getInitials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase();
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  // Tiny botanical SVG corner accent for the countdown frame
  const MINI_CORNER_BLOOM = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 52 C24 38 38 24 54 12" stroke="#8ab08f" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="26" cy="40" rx="8" ry="3.5" transform="rotate(-48 26 40)" fill="#cfe4d2"/>
      <ellipse cx="42" cy="24" rx="7" ry="3.2" transform="rotate(-24 42 24)" fill="#dbeede"/>
      <g transform="translate(38 22)">
        <circle cx="0" cy="-7" r="5.5" fill="#fbd4df"/>
        <circle cx="6.5" cy="-2" r="5.5" fill="#f7c1d1"/>
        <circle cx="4" cy="5.5" r="5.5" fill="#fbd4df"/>
        <circle cx="-4" cy="5.5" r="5.5" fill="#f6c1d1"/>
        <circle cx="-6.5" cy="-2" r="5.5" fill="#fde3ea"/>
        <circle cx="0" cy="0" r="3" fill="#f0d38c"/>
      </g>
      <circle cx="18" cy="46" r="3.5" fill="#d9caf2"/>
      <circle cx="48" cy="14" r="2.8" fill="#f7c6d5"/>
    </svg>
  `;

  // =========================================================================
  // CONTINUOUS DRIFTING PETALS, HEARTS & SPARKLES
  // =========================================================================
  function initFloralPetals() {
    const layer = $("#petal-layer");
    if (!layer) return;

    const colors = ["#f8c5d5", "#fce0ea", "#d9c8f4", "#fff0be", "#cfe6d3", "#cbe3f7"];
    const shapes = [
      // Soft petal
      (c) => `<svg viewBox="0 0 28 28"><path d="M14 2 C22 6 26 16 14 26 C2 16 6 6 14 2 Z" fill="${c}"/></svg>`,
      // Tiny watercolor heart
      (c) => `<svg viewBox="0 0 28 28"><path d="M14 24 C14 24 3 17 3 9.5 C3 6 6 3.5 9.2 3.5 C11.4 3.5 13 4.8 14 6.5 C15 4.8 16.6 3.5 18.8 3.5 C22 3.5 25 6 25 9.5 C25 17 14 24 14 24 Z" fill="${c}"/></svg>`,
      // 4-point sparkle
      () => `<svg viewBox="0 0 28 28"><path d="M14 2 L16.8 11.2 L26 14 L16.8 16.8 L14 26 L11.2 16.8 L2 14 L11.2 11.2 Z" fill="#f1d385"/></svg>`,
      // Curved blossom petal
      (c) => `<svg viewBox="0 0 28 28"><ellipse cx="14" cy="14" rx="6.5" ry="11.5" fill="${c}"/></svg>`,
    ];

    const count = window.innerWidth < 600 ? 20 : 30;
    layer.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "floating-petal";
      const size = 10 + Math.random() * 14;
      const color = colors[i % colors.length];
      el.innerHTML = shapes[i % shapes.length](color);
      el.style.left = `${Math.random() * 100}%`;
      el.style.setProperty("--p-size", `${size}px`);
      el.style.setProperty("--p-dur", `${9 + Math.random() * 11}s`);
      el.style.setProperty("--p-delay", `${-Math.random() * 18}s`);
      el.style.setProperty("--p-sway-dur", `${2.8 + Math.random() * 2.8}s`);
      el.style.setProperty("--p-drift", `${(Math.random() - 0.5) * 140}px`);
      el.style.setProperty("--p-rot", `${(Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 280)}deg`);
      el.style.setProperty("--p-opacity", `${(0.58 + Math.random() * 0.32).toFixed(2)}`);
      layer.appendChild(el);
    }
  }

  // =========================================================================
  // PETAL CONFETTI BURST
  // =========================================================================
  const fallbackCanvas = $("#confetti-fallback-canvas");
  let fallbackParticles = [];
  let fallbackRAF = null;

  function fireFallbackConfetti(count = 75, originY = 0.55) {
    if (!fallbackCanvas) return;
    const ctx = fallbackCanvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    fallbackCanvas.width = w * dpr;
    fallbackCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ["#ec8ca5", "#b28ed8", "#fde2ea", "#dfbc72", "#a8d2f4", "#a9cfb0"];
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * (0.2 + Math.random() * 0.6);
      const speed = 5 + Math.random() * 8;
      fallbackParticles.push({
        x: w * (0.22 + Math.random() * 0.56),
        y: h * originY,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.9,
        vy: -Math.sin(angle) * speed - 2.5,
        size: 5 + Math.random() * 6,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }

    if (fallbackRAF) return;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      fallbackParticles = fallbackParticles.filter((p) => p.life > 0.02 && p.y < h + 40);
      for (const p of fallbackParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.0085;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (fallbackParticles.length > 0) {
        fallbackRAF = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        fallbackRAF = null;
      }
    };
    fallbackRAF = requestAnimationFrame(tick);
  }

  function burstConfetti(intensity = "medium") {
    const colors = ["#ec8ca5", "#b28ed8", "#fde2ea", "#dfbc72", "#a8d2f4", "#a9cfb0"];
    if (typeof window.confetti === "function") {
      if (intensity === "grand") {
        window.confetti({ particleCount: 95, spread: 80, origin: { y: 0.56 }, colors });
        setTimeout(() => {
          window.confetti({ particleCount: 55, angle: 60, spread: 62, origin: { x: 0, y: 0.66 }, colors });
          window.confetti({ particleCount: 55, angle: 120, spread: 62, origin: { x: 1, y: 0.66 }, colors });
        }, 200);
      } else if (intensity === "soft") {
        window.confetti({ particleCount: 45, spread: 58, origin: { y: 0.62 }, colors, scalar: 0.9 });
      } else {
        window.confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 }, colors });
      }
    } else {
      fireFallbackConfetti(intensity === "grand" ? 110 : intensity === "soft" ? 45 : 70);
    }
  }

  // =========================================================================
  // AUDIO & PLAYLIST MANAGER (Synced across Nav Pill & Hero Mini Player)
  // =========================================================================
  const AudioManager = (() => {
    const cfg = CFG.music || {};
    const enabled = cfg.enabled !== false;
    const tracks =
      Array.isArray(cfg.playlist) && cfg.playlist.length
        ? cfg.playlist
        : [{ title: cfg.title || "Birthday Acoustic", url: cfg.url || "" }];

    let trackIdx = 0;
    let audioEl = null;
    let audioCtx = null;
    let chimeTimer = null;
    let isPlaying = false;
    let userWantsMusic = false;
    let isDucked = false;
    let usingFallback = false;

    const melodies = [
      [261.63, 329.63, 392.0, 493.88, 392.0, 329.63],
      [293.66, 369.99, 440.0, 523.25, 440.0, 369.99],
      [329.63, 392.0, 493.88, 587.33, 493.88, 392.0],
    ];
    let stepIdx = 0;

    function getCtx() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    function playChimeNote(freq, volume = 0.032, dur = 1.6) {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    function playWishChord() {
      [261.63, 329.63, 392.0, 523.25].forEach((f, idx) => {
        setTimeout(() => playChimeNote(f, 0.042, 2.0), idx * 95);
      });
    }

    function syncUI() {
      const track = tracks[trackIdx];
      const playingNow = isPlaying && !isDucked;
      const navBtn = $("#music-toggle");
      const navTxt = $("#nav-music-text");
      if (navBtn && navTxt) {
        navBtn.classList.toggle("is-playing", playingNow);
        navBtn.setAttribute("aria-pressed", String(playingNow));
        navTxt.textContent = isDucked
          ? "♪ Paused for birthday wish"
          : playingNow
          ? `♪ Now Playing: ${track.title}`
          : `♪ Play: ${track.title}`;
      }
      const plCard = $("#hero-playlist-widget");
      const plBtn = $("#pl-toggle-btn");
      if (plCard && plBtn) {
        plCard.classList.toggle("is-playing", playingNow);
        plBtn.innerHTML = playingNow
          ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`
          : `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
        plBtn.setAttribute("aria-label", playingNow ? "Pause playlist" : "Play playlist");
      }
    }

    function startFallbackLoop() {
      usingFallback = true;
      clearInterval(chimeTimer);
      const melody = melodies[trackIdx % melodies.length];
      playChimeNote(melody[stepIdx % melody.length], 0.024, 2.1);
      stepIdx++;
      chimeTimer = setInterval(() => {
        if (!isPlaying || isDucked) return;
        playChimeNote(melody[stepIdx % melody.length], 0.024, 2.1);
        stepIdx++;
      }, 1150);
    }

    function stopFallbackLoop() {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }

    function play() {
      if (!enabled) return;
      userWantsMusic = true;
      isPlaying = true;
      const track = tracks[trackIdx];
      syncUI();

      if (track.url) {
        if (audioEl) {
          audioEl.pause();
          audioEl.src = track.url;
        } else {
          audioEl = new Audio(track.url);
          audioEl.loop = tracks.length === 1;
          audioEl.volume = 0.42;
          if (tracks.length > 1) audioEl.addEventListener("ended", () => nextTrack());
          audioEl.addEventListener("error", () => {
            if (isPlaying && !isDucked) startFallbackLoop();
          });
        }
        stopFallbackLoop();
        if (!isDucked) {
          audioEl.play().catch(() => {
            if (isPlaying && !isDucked) startFallbackLoop();
          });
        }
      } else {
        if (audioEl) audioEl.pause();
        if (!isDucked) startFallbackLoop();
      }
    }

    function pause() {
      userWantsMusic = false;
      isPlaying = false;
      if (audioEl) audioEl.pause();
      stopFallbackLoop();
      syncUI();
    }

    function toggle() {
      if (isPlaying) pause();
      else play();
    }

    function nextTrack() {
      trackIdx = (trackIdx + 1) % tracks.length;
      stepIdx = 0;
      if (isPlaying) play();
      else syncUI();
    }

    function prevTrack() {
      trackIdx = (trackIdx - 1 + tracks.length) % tracks.length;
      stepIdx = 0;
      if (isPlaying) play();
      else syncUI();
    }

    function duck(active) {
      isDucked = active;
      syncUI();
      if (active) {
        if (audioEl) audioEl.pause();
        stopFallbackLoop();
      } else if (userWantsMusic && isPlaying) {
        if (audioEl) {
          audioEl.volume = 0.42;
          audioEl.play().catch(() => {
            if (isPlaying && !isDucked) startFallbackLoop();
          });
        } else if (usingFallback && !chimeTimer) {
          startFallbackLoop();
        }
      }
    }

    function initNavButton() {
      if (!enabled) return;
      const navBtn = $("#music-toggle");
      if (!navBtn) return;
      navBtn.classList.remove("hidden");
      navBtn.addEventListener("click", toggle);
      syncUI();
    }

    return {
      enabled,
      play,
      pause,
      toggle,
      nextTrack,
      prevTrack,
      duck,
      syncUI,
      initNavButton,
      playChimeNote,
      playWishChord,
    };
  })();

  // =========================================================================
  // META, NAV & SCROLL SPY
  // =========================================================================
  function initMetaAndNav() {
    if (CFG.meta?.title) document.title = CFG.meta.title;
    const desc = $('meta[name="description"]');
    if (desc && CFG.meta?.description) desc.setAttribute("content", CFG.meta.description);

    const brand = $("#nav-brand-text");
    if (brand) brand.textContent = celebrant.navBrand || `${celebrant.name}'s Day · ${celebrant.age}`;

    AudioManager.initNavButton();

    $("#nav-gift-btn")?.addEventListener("click", openGiftOverlay);

    // Highlight active section link on scroll
    const navLinks = $$(".nav-link[data-nav]");
    if (!("IntersectionObserver" in window) || !navLinks.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((l) => l.classList.toggle("is-active", l.dataset.nav === id));
          }
        });
      },
      { threshold: 0.35 }
    );
    ["hero", "memories", "reasons", "wish", "voices"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // =========================================================================
  // GIFT BOX / ENVELOPE SURPRISE OVERLAY MODAL
  // =========================================================================
  let openGiftOverlay = () => {};

  function initEntryOverlay() {
    const overlay = $("#entry-overlay");
    const envelopeBtn = $("#envelope-btn");
    const closeBtn = $("#entry-close-btn");
    const entry = CFG.entry || {};
    if (!overlay || !envelopeBtn) return;

    $("#entry-eyebrow").textContent = celebrant.monogramSub || "A Floral Keepsake";
    const entryPhoto = $("#entry-photo");
    if (entryPhoto && entry.image) {
      entryPhoto.src = entry.image;
      entryPhoto.alt = `A birthday photo for ${celebrant.name || "Maa"}`;
    }
    const entryQuote = $("#entry-photo-quote");
    if (entryQuote) entryQuote.textContent = entry.quote || "";
    $("#entry-prompt").textContent = formatTemplate(entry.prompt || `Tap to Open ${celebrant.name}'s Surprise`);
    $("#entry-subtext").textContent = entry.subtext || "";

    const particlesWrap = $("#entry-particles");
    if (particlesWrap) {
      for (let i = 0; i < 16; i++) {
        const dot = document.createElement("span");
        dot.className = "entry-sparkle";
        const size = 4 + Math.random() * 8;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.top = `${Math.random() * 100}%`;
        dot.style.setProperty("--dur", `${5.5 + Math.random() * 5}s`);
        dot.style.setProperty("--delay", `${-Math.random() * 4}s`);
        dot.style.setProperty("--dx", `${(Math.random() - 0.5) * 32}px`);
        particlesWrap.appendChild(dot);
      }
    }

    const closeOverlay = () => {
      overlay.classList.add("is-leaving");
      document.body.classList.remove("modal-locked");
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.setAttribute("aria-hidden", "true");
        envelopeBtn.classList.remove("is-opening");
      }, 600);
    };

    openGiftOverlay = () => {
      envelopeBtn.classList.remove("is-opening");
      overlay.classList.remove("hidden", "is-leaving");
      overlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-locked");
    };

    envelopeBtn.addEventListener("click", () => {
      if (envelopeBtn.classList.contains("is-opening")) return;
      envelopeBtn.classList.add("is-opening");
      if (AudioManager.enabled && CFG.music?.autoplayOnOpen === true) {
        AudioManager.play();
      }
      setTimeout(() => burstConfetti("grand"), 320);
      setTimeout(closeOverlay, 1150);
    });

    closeBtn?.addEventListener("click", closeOverlay);

    if (entry.openOnLoad) {
      openGiftOverlay();
    }
  }

  // =========================================================================
  // SCROLL REVEALS
  // =========================================================================
  function initScrollReveals() {
    const items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-inview"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
    );
    items.forEach((el) => observer.observe(el));
  }

  // =========================================================================
  // HERO CELEBRATION (Matching the Reference Watercolor Layout!)
  // =========================================================================
  let countdownInterval = null;
  let openMemoryModalFn = null;

  function renderHero() {
    const section = $("#hero");
    const hero = CFG.hero || {};
    if (!section) return;

    const memories = CFG.memories || [];
    const pinIdx = Math.min(Math.max(0, Number(hero.pinnedMemoryIndex) || 0), Math.max(0, memories.length - 1));
    const pinnedMem = memories[pinIdx];
    const coverImg = CFG.music?.enabled ? CFG.music?.coverImage || "" : "";
    const mascotBubbles = CFG.mascots || {};

    // Build twinkling warm fairy lights along top left & right curves
    const bulbsLeft = [
      [35, 118], [86, 108], [140, 92], [196, 74], [250, 52], [308, 30], [362, 14],
    ];
    const bulbsRight = [
      [1405, 118], [1354, 108], [1300, 92], [1244, 74], [1190, 52], [1132, 30], [1078, 14],
    ];
    const bulbSvg = [...bulbsLeft, ...bulbsRight]
      .map(
        ([cx, cy], i) => `
        <circle cx="${cx}" cy="${cy + 6}" r="11" fill="rgba(255, 224, 148, 0.34)" class="fairy-bulb" style="--tw-dur:${2.2 + (i % 4) * 0.4}s; --tw-delay:${-i * 0.3}s"/>
        <circle cx="${cx}" cy="${cy + 6}" r="4.2" fill="#fff7d1" class="fairy-bulb" style="--tw-dur:${2.2 + (i % 4) * 0.4}s; --tw-delay:${-i * 0.3}s"/>
      `
      )
      .join("");

    section.innerHTML = `
      <!-- Draped fairy string lights -->
      <svg class="fairy-lights" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMin slice" fill="none" aria-hidden="true">
        <path d="M-10 124 Q190 92 420 -8" stroke="rgba(182,148,128,0.45)" stroke-width="1.6"/>
        <path d="M1450 124 Q1250 92 1020 -8" stroke="rgba(182,148,128,0.45)" stroke-width="1.6"/>
        ${bulbSvg}
      </svg>

      <!-- Four Watercolor Floral Corners -->
      <div class="hero-corner hero-corner--tl" aria-hidden="true"><img src="${escapeHTML(assets.floralTopLeft || "./assets/floral-tl.jpg")}" alt="" /></div>
      <div class="hero-corner hero-corner--tr" aria-hidden="true"><img src="${escapeHTML(assets.floralTopRight || "./assets/floral-tr.jpg")}" alt="" /></div>
      <div class="hero-corner hero-corner--bl" aria-hidden="true"><img src="${escapeHTML(assets.floralBottomLeft || "./assets/floral-bl.jpg")}" alt="" /></div>
      <div class="hero-corner hero-corner--br" aria-hidden="true"><img src="${escapeHTML(assets.floralBottomLeft || "./assets/floral-bl.jpg")}" alt="" /></div>

      <!-- Subtle ambient floating hearts & golden sparkles -->
      <span class="hero-deco" style="top:20%;left:29%;font-size:1.25rem;color:#c3a2ea;--dur:5.8s;" aria-hidden="true">♥</span>
      <span class="hero-deco" style="top:20%;right:29%;font-size:1.3rem;color:#f5a1b6;--dur:6.4s;--delay:-1s;" aria-hidden="true">♥</span>
      <span class="hero-deco" style="top:46%;left:28%;font-size:1.2rem;color:#eed07c;--dur:5.2s;" aria-hidden="true">✦</span>
      <span class="hero-deco" style="top:43%;right:26%;font-size:1.3rem;color:#eed07c;--dur:6.1s;--delay:-2s;" aria-hidden="true">✦</span>

      <!-- CENTERPIECE -->
      <div class="hero-center">
        ${
          celebrant.age !== undefined && celebrant.age !== ""
            ? `
          <div class="age-badge-wrap">
            <span class="badge-blossom badge-blossom--l" aria-hidden="true">🌸</span>
            <div class="age-stamp">
              <span class="age-stamp-num">${escapeHTML(celebrant.age)}</span>
              <span class="age-stamp-text">${escapeHTML(celebrant.ageBadge || `Turning ${celebrant.age}`)}</span>
            </div>
            <span class="badge-blossom badge-blossom--r" aria-hidden="true">🌼</span>
          </div>`
            : ""
        }

        ${
          hero.eyebrow
            ? `<p class="hero-eyebrow"><span aria-hidden="true">🌿</span> ${escapeHTML(hero.eyebrow)} <span aria-hidden="true">🌿</span></p>`
            : ""
        }

        <h1 class="hero-title">
          <span class="hero-title-lead">${escapeHTML(hero.headlineLead || "Happy Birthday,")}</span>
          <span class="hero-title-name-row">
            <span class="hero-title-heart" aria-hidden="true">♥</span>
            <span class="hero-title-name">${escapeHTML(hero.headlineName || celebrant.name)}</span>
            <span class="hero-title-heart hero-title-heart--right" aria-hidden="true">♥</span>
          </span>
        </h1>

        ${hero.subtitle ? `<p class="hero-subtitle">${escapeHTML(hero.subtitle)}</p>` : ""}

        <div class="hero-quote-card" aria-live="polite">
          <span class="hero-quote-flower" aria-hidden="true">❀</span>
          <blockquote id="hero-quote" class="hero-quote"></blockquote>
          <div class="quote-controls" aria-label="Birthday quotes">
            <button id="quote-prev" class="quote-arrow" type="button" aria-label="Previous quote">‹</button>
            <span id="quote-count" class="quote-count"></span>
            <button id="quote-next" class="quote-arrow" type="button" aria-label="Next quote">›</button>
          </div>
        </div>

        <div id="countdown-card" class="countdown-card hidden" aria-live="polite"></div>

        <div class="hero-actions">
          <button id="hero-confetti-btn" class="btn btn-primary" type="button">
            <span aria-hidden="true">❀</span>
            <span>${escapeHTML(hero.celebrateButton || "Shower Petals")}</span>
          </button>
          <a href="#memories" class="btn btn-ghost">
            <span>${escapeHTML(hero.secondaryButton || "Open Memory Wall")}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <!-- FLOATING INTERACTIVE HERO WIDGETS -->
      <div class="hero-widgets">
        <!-- Left Top: Wish Jar Widget -->
        <div class="hero-widget widget-wish-jar">
          <p class="widget-wish-title">Wish Jar ✨</p>
          <img class="widget-jar-img" src="${escapeHTML(assets.wishJar || "./assets/wish-jar.jpg")}" alt="Glowing glass wish jar" />
          <a href="#reasons" class="widget-mini-btn" style="text-decoration:none;">Drop a Wish</a>
        </div>

        <!-- Right Top: Pinned Polaroid Preview -->
        ${
          pinnedMem
            ? `
          <button id="hero-pinned-polaroid" class="hero-widget widget-polaroid" type="button" aria-label="Open memory: ${escapeHTML(pinnedMem.caption)}">
            <svg class="paperclip-svg" viewBox="0 0 28 42" fill="none" aria-hidden="true">
              <path d="M9 32 V11 C9 6 13 3 17 3 C21 3 24 6 24 11 V30 C24 36 19 39 14 39 C9 39 5 35 5 30 V13" stroke="#9ea4ae" stroke-width="2.6" stroke-linecap="round"/>
            </svg>
            <div class="widget-polaroid-photo">
              ${
                pinnedMem.image
                  ? `<img src="${escapeHTML(pinnedMem.image)}" alt="${escapeHTML(pinnedMem.caption)}" />`
                  : `<div class="pinned-photo-placeholder" aria-hidden="true">❀</div>`
              }
            </div>
            <p class="widget-polaroid-cap">${escapeHTML(hero.pinnedCaption || pinnedMem.caption)}</p>
          </button>`
            : ""
        }

        <!-- Left Bottom: Gift Box Duo -->
        <div class="hero-widget widget-gift-left">
          <button class="widget-character" data-open-gift="true" type="button" aria-label="Open birthday gift box">
            <img class="widget-character-img" src="${escapeHTML(assets.giftDuo || "./assets/gift-duo-left.jpg")}" alt="Cute kitten and teddy bear with pink gift box" />
          </button>
          <button class="tap-open-pill mascot-bubble" data-open-gift="true" type="button">${escapeHTML(mascotBubbles.giftSpeech || "Make a wish!")}</button>
        </div>

        <!-- Right Middle: Flower-Crown Bear & Kitten -->
        <div class="hero-widget widget-bear-right">
          <button class="widget-character" data-open-gift="true" type="button" aria-label="Open birthday surprise">
            <img class="widget-character-img" src="${escapeHTML(assets.bearCat || "./assets/bear-cat-right.jpg")}" alt="Cute teddy bear wearing flower crown holding pink heart balloon next to kitten" />
          </button>
          <button class="tap-open-pill mascot-bubble" data-open-gift="true" type="button">${escapeHTML(mascotBubbles.bearSpeech || "Happy Birthday!")}</button>
        </div>

        <!-- Right Bottom: Floating Mini Playlist -->
        ${CFG.music?.enabled ? `<div id="hero-playlist-widget" class="hero-widget widget-playlist">
          <div class="playlist-cover">
            ${coverImg ? `<img src="${escapeHTML(coverImg)}" alt="" />` : `🎵`}
          </div>
          <div class="playlist-info">
            <p class="playlist-title">${escapeHTML(CFG.music?.playlistTitle || `${celebrant.name}'s Playlist`)}</p>
            <div class="playlist-controls-row">
              <button id="pl-prev-btn" class="pl-btn" type="button" aria-label="Previous track">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
              </button>
              <button id="pl-toggle-btn" class="pl-btn" type="button" aria-label="Play playlist">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </button>
              <button id="pl-next-btn" class="pl-btn" type="button" aria-label="Next track">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>
              </button>
              <div class="pl-wave" aria-hidden="true">
                <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
              </div>
            </div>
          </div>` : ""}
        </div>
      </div>
    `;

    // Wire Hero Buttons
    $("#hero-confetti-btn", section)?.addEventListener("click", () => {
      burstConfetti("grand");
      AudioManager.playWishChord();
    });

    $$("[data-open-gift]", section).forEach((btn) => {
      btn.addEventListener("click", () => openGiftOverlay());
    });

    $("#hero-pinned-polaroid", section)?.addEventListener("click", () => {
      if (openMemoryModalFn) openMemoryModalFn(pinIdx);
    });
    $("#hero-pinned-polaroid img", section)?.addEventListener("error", (event) => {
      event.currentTarget.style.visibility = "hidden";
    });

    const quotes = CFG.quotes || [];
    const quoteEl = $("#hero-quote", section);
    const quoteCount = $("#quote-count", section);
    let quoteIndex = 0;
    const showQuote = (index) => {
      if (!quotes.length || !quoteEl || !quoteCount) return;
      quoteIndex = (index + quotes.length) % quotes.length;
      quoteEl.textContent = `“${quotes[quoteIndex]}”`;
      quoteCount.textContent = `${quoteIndex + 1} / ${quotes.length}`;
    };
    if (quotes.length) {
      showQuote(0);
      $("#quote-prev", section)?.addEventListener("click", () => showQuote(quoteIndex - 1));
      $("#quote-next", section)?.addEventListener("click", () => showQuote(quoteIndex + 1));
      const quoteInterval = Number(hero.quoteIntervalMs) || 6500;
      if (quoteInterval > 0) setInterval(() => showQuote(quoteIndex + 1), quoteInterval);
    } else {
      $(".hero-quote-card", section)?.classList.add("hidden");
    }

    $("#pl-toggle-btn", section)?.addEventListener("click", AudioManager.toggle);
    $("#pl-prev-btn", section)?.addEventListener("click", AudioManager.prevTrack);
    $("#pl-next-btn", section)?.addEventListener("click", AudioManager.nextTrack);
    if (CFG.music?.enabled) AudioManager.syncUI();

    // Countdown card with floral corners
    const card = $("#countdown-card", section);
    if (!hero.birthdayDate || !card) return;
    let targetMs = Date.parse(hero.birthdayDate);
    const localDateTime = String(hero.birthdayDate).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (localDateTime && hero.birthdayTimeZone) {
      const [, year, month, day, hour, minute, second = "0"] = localDateTime;
      const wallClockAsUtc = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
      const offsetText = new Intl.DateTimeFormat("en-US", {
        timeZone: hero.birthdayTimeZone,
        timeZoneName: "longOffset",
      }).formatToParts(new Date(wallClockAsUtc)).find((part) => part.type === "timeZoneName")?.value;
      const offset = offsetText?.match(/^GMT([+-])(\d{2}):(\d{2})$/);
      if (offset) {
        const minutes = (Number(offset[2]) * 60 + Number(offset[3])) * (offset[1] === "+" ? 1 : -1);
        targetMs = wallClockAsUtc - minutes * 60000;
      }
    }
    if (Number.isNaN(targetMs)) return;

    card.classList.remove("hidden");
    let countdownCelebrated = false;

    const cornerDecor = `
      <span class="countdown-corner-bloom countdown-corner-bloom--tr" aria-hidden="true">${MINI_CORNER_BLOOM}</span>
      <span class="countdown-corner-bloom countdown-corner-bloom--bl" style="transform:rotate(180deg)" aria-hidden="true">${MINI_CORNER_BLOOM}</span>
    `;

    const updateCountdown = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        clearInterval(countdownInterval);
        card.innerHTML = `
          ${cornerDecor}
          <div class="celebrating-state">
            <div class="celebrating-badge">❀ ${escapeHTML(hero.celebratingTitle || "Celebrating Today!")} ❀</div>
            <p class="celebrating-sub">${escapeHTML(hero.celebratingSubtitle || "")}</p>
          </div>
        `;
        if (!countdownCelebrated) {
          countdownCelebrated = true;
          burstConfetti("grand");
          showToast("Happy Birthday, Maa! 🌸");
        }
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      card.innerHTML = `
        ${cornerDecor}
        <p class="countdown-label">${escapeHTML(hero.countdownLabel || "Counting Down to Your Day")}</p>
        <div class="countdown-grid">
          <div class="countdown-unit">
            <span class="countdown-value">${String(days).padStart(2, "0")}</span>
            <span class="countdown-name">Days</span>
          </div>
          <div class="countdown-unit">
            <span class="countdown-value">${String(hours).padStart(2, "0")}</span>
            <span class="countdown-name">Hours</span>
          </div>
          <div class="countdown-unit">
            <span class="countdown-value">${String(mins).padStart(2, "0")}</span>
            <span class="countdown-name">Mins</span>
          </div>
          <div class="countdown-unit">
            <span class="countdown-value">${String(secs).padStart(2, "0")}</span>
            <span class="countdown-name">Secs</span>
          </div>
        </div>
      `;
    };

    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
  }

  // =========================================================================
  // INTERACTIVE POLAROID MEMORY WALL (Swipe Stack + Flip Grid + Lightbox Modal)
  // =========================================================================
  function loadLikedIds() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY_HEARTS) || "[]"));
    } catch {
      return new Set();
    }
  }
  function saveLikedIds(set) {
    try {
      localStorage.setItem(STORAGE_KEY_HEARTS, JSON.stringify([...set]));
    } catch {}
  }

  function buildPhotoMarkup(mem) {
    const safeCap = escapeHTML(mem.caption || "Memory");
    const initial = escapeHTML((mem.caption || "M")[0].toUpperCase());
    if (!mem.image) {
      return `<div class="photo-fallback"><span class="photo-fallback-monogram">${initial}</span><span class="photo-fallback-caption">${safeCap}</span></div>`;
    }
    return `
      <img src="${escapeHTML(mem.image)}" alt="${safeCap}" loading="lazy" decoding="async" />
      <div class="photo-fallback hidden"><span class="photo-fallback-monogram">${initial}</span><span class="photo-fallback-caption">${safeCap}</span></div>
    `;
  }

  function bindImageFallbacks(root) {
    $$("img", root).forEach((img) => {
      img.addEventListener("error", () => {
        img.classList.add("hidden");
        const fallback = img.nextElementSibling;
        if (fallback && fallback.classList.contains("photo-fallback")) fallback.classList.remove("hidden");
      });
    });
  }

  function renderMemories() {
    const section = $("#memories");
    const memories = CFG.memories || [];
    if (!section || !memories.length) return;

    section.classList.remove("hidden");
    const h = CFG.memoriesHeading || {};
    const likedIds = loadLikedIds();

    let currentView = "stack";
    let stackIndex = 0;
    let modalIndex = 0;

    section.innerHTML = `
      <div class="section-header reveal">
        ${h.eyebrow ? `<p class="section-eyebrow">${escapeHTML(h.eyebrow)}</p>` : ""}
        <h2 id="memories-title" class="section-title">${h.title || "The Polaroid <em>Memory Wall</em>"}</h2>
        ${h.subtitle ? `<p class="section-subtitle">${escapeHTML(h.subtitle)}</p>` : ""}
      </div>

      <div class="memories-controls-wrap reveal">
        <div class="view-toggle" role="tablist" aria-label="Memory wall view mode">
          <button class="view-toggle-btn is-active" data-view="stack" role="tab" aria-selected="true" type="button">Swipe Stack</button>
          <button class="view-toggle-btn" data-view="grid" role="tab" aria-selected="false" type="button">Flip Wall</button>
        </div>
      </div>

      <div id="polaroid-stack-wrap" class="polaroid-stack-wrap reveal">
        <div id="polaroid-stack" class="polaroid-stack" aria-live="polite"></div>
        <div class="stack-nav">
          <button id="stack-prev" class="icon-circle-btn" type="button" aria-label="Previous photo">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <span id="stack-counter" class="stack-counter">1 / ${memories.length}</span>
          <button id="stack-next" class="icon-circle-btn" type="button" aria-label="Next photo">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      <div id="polaroid-grid" class="polaroid-grid hidden"></div>
    `;

    const stackWrap = $("#polaroid-stack-wrap", section);
    const stackEl = $("#polaroid-stack", section);
    const counterEl = $("#stack-counter", section);
    const gridEl = $("#polaroid-grid", section);

    const modal = $("#memory-modal");
    const updateModalHeart = () => {
      const mem = memories[modalIndex];
      const liked = likedIds.has(mem.id);
      const heartBtn = $("#modal-heart");
      heartBtn.classList.toggle("is-liked", liked);
      $("#modal-heart-icon").textContent = liked ? "♥" : "♡";
      $("#modal-heart-label").textContent = liked ? "Saved" : "Save Memory";
    };

    const populateModal = (index) => {
      modalIndex = (index + memories.length) % memories.length;
      const mem = memories[modalIndex];
      const imgWrap = $("#modal-image-wrap");
      imgWrap.innerHTML = buildPhotoMarkup(mem);
      bindImageFallbacks(imgWrap);
      $("#modal-tag").textContent = mem.tag || "Memory";
      $("#modal-date").textContent = mem.date || "";
      $("#modal-title").textContent = mem.caption || "";
      $("#modal-location").textContent = mem.location ? `📍 ${mem.location}` : "";
      $("#modal-story").textContent = mem.story || "";
      updateModalHeart();
    };

    const openModal = (index) => {
      populateModal(index);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
    };
    openMemoryModalFn = openModal;

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    };

    $("#modal-close").onclick = closeModal;
    $("[data-close-modal]", modal).onclick = closeModal;
    $("#modal-prev").onclick = () => populateModal(modalIndex - 1);
    $("#modal-next").onclick = () => populateModal(modalIndex + 1);
    $("#modal-heart").onclick = () => {
      const mem = memories[modalIndex];
      if (likedIds.has(mem.id)) likedIds.delete(mem.id);
      else {
        likedIds.add(mem.id);
        showToast("Saved to your favorites ♥");
      }
      saveLikedIds(likedIds);
      updateModalHeart();
    };

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") populateModal(modalIndex - 1);
      if (e.key === "ArrowRight") populateModal(modalIndex + 1);
    });

    function renderStack() {
      stackEl.innerHTML = "";
      counterEl.textContent = `${stackIndex + 1} / ${memories.length}`;
      const visibleCount = Math.min(4, memories.length);
      for (let offset = visibleCount - 1; offset >= 0; offset--) {
        const idx = (stackIndex + offset) % memories.length;
        const mem = memories[idx];
        const card = document.createElement("article");
        card.className = "stack-card";
        const rot = offset === 0 ? -0.6 : offset % 2 === 1 ? 3.2 : -3.4;
        const ty = offset * 10;
        const scale = 1 - offset * 0.048;
        card.style.transform = `translateY(${ty}px) scale(${scale}) rotate(${rot}deg)`;
        card.style.zIndex = String(visibleCount - offset);
        card.style.opacity = offset === 3 ? "0.65" : "1";

        card.innerHTML = `
          <div class="polaroid-photo-wrap">${buildPhotoMarkup(mem)}</div>
          <div class="polaroid-meta">
            <p class="polaroid-caption">${escapeHTML(mem.caption)}</p>
            <div class="polaroid-submeta">
              <span>${escapeHTML(mem.date || "")}</span>
              <span class="polaroid-tap-hint">${offset === 0 ? "Tap for story" : ""}</span>
            </div>
          </div>
        `;
        bindImageFallbacks(card);
        if (offset === 0) attachCardGestures(card, idx);
        stackEl.appendChild(card);
      }
    }

    function attachCardGestures(card, idx) {
      let startX = 0, startY = 0, dx = 0, dragging = false;
      card.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        dragging = true;
        dx = 0;
        startX = e.clientX;
        startY = e.clientY;
        card.classList.add("is-dragging");
        card.setPointerCapture?.(e.pointerId);
      });
      card.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        dx = e.clientX - startX;
        const dy = (e.clientY - startY) * 0.14;
        card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.055}deg)`;
      });
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove("is-dragging");
        if (Math.abs(dx) > 74) {
          const dir = dx > 0 ? 1 : -1;
          card.style.transform = `translate(${dir * 380}px, -10px) rotate(${dir * 18}deg)`;
          card.style.opacity = "0";
          setTimeout(() => {
            stackIndex = (stackIndex + (dir < 0 ? 1 : -1) + memories.length) % memories.length;
            renderStack();
          }, 220);
        } else if (Math.abs(dx) < 8) {
          card.style.transform = `translateY(0) scale(1) rotate(-0.6deg)`;
          openModal(idx);
        } else {
          card.style.transform = `translateY(0) scale(1) rotate(-0.6deg)`;
        }
      };
      card.addEventListener("pointerup", onUp);
      card.addEventListener("pointercancel", onUp);
    }

    function renderGrid() {
      const tilts = [-2.2, 1.8, -1.3, 2.3, -2, 1.4];
      gridEl.innerHTML = memories
        .map(
          (mem, idx) => `
          <div class="flip-tile">
            <div class="flip-card" style="--tilt:${tilts[idx % tilts.length]}deg; --tape-tilt:${idx % 2 === 0 ? -2.5 : 3}deg" role="button" tabindex="0" aria-label="Flip memory: ${escapeHTML(mem.caption)}">
              <div class="flip-face flip-front">
                <div class="polaroid-photo-wrap">${buildPhotoMarkup(mem)}</div>
                <div class="polaroid-meta">
                  <p class="polaroid-caption">${escapeHTML(mem.caption)}</p>
                  <div class="polaroid-submeta">
                    <span>${escapeHTML(mem.date || "")}</span>
                    <span class="polaroid-tap-hint">Tap to flip ↻</span>
                  </div>
                </div>
              </div>
              <div class="flip-face flip-back">
                <div>
                  <div class="flip-back-date">${escapeHTML(mem.date || mem.tag || "Memory")}</div>
                  <div class="flip-back-loc">${mem.location ? `📍 ${escapeHTML(mem.location)}` : ""}</div>
                </div>
                <p class="flip-back-story">${escapeHTML(mem.story || "")}</p>
                <div class="flip-back-actions">
                  <button class="text-link-btn" data-open-modal="${idx}" type="button">Expand Photo ↗</button>
                  <span class="polaroid-tap-hint">Tap to flip back</span>
                </div>
              </div>
            </div>
          </div>`
        )
        .join("");

      bindImageFallbacks(gridEl);
      $$(".flip-card", gridEl).forEach((card) => {
        card.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-open-modal]");
          if (btn) {
            e.stopPropagation();
            openModal(Number(btn.dataset.openModal));
            return;
          }
          card.classList.toggle("is-flipped");
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            card.classList.toggle("is-flipped");
          }
        });
      });
    }

    $("#stack-prev", section).addEventListener("click", () => {
      stackIndex = (stackIndex - 1 + memories.length) % memories.length;
      renderStack();
    });
    $("#stack-next", section).addEventListener("click", () => {
      stackIndex = (stackIndex + 1) % memories.length;
      renderStack();
    });

    $$(".view-toggle-btn", section).forEach((btn) => {
      btn.addEventListener("click", () => {
        currentView = btn.dataset.view;
        $$(".view-toggle-btn", section).forEach((b) => {
          const active = b.dataset.view === currentView;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        stackWrap.classList.toggle("hidden", currentView !== "stack");
        gridEl.classList.toggle("hidden", currentView !== "grid");
      });
    });

    renderStack();
    renderGrid();
  }

  // =========================================================================
  // VOICE NOTE WISHES ("VOICES OF LOVE")
  // =========================================================================
  function renderVoiceNotes() {
    const section = $("#voices");
    const notes = CFG.voiceNotes || [];
    if (!section || !notes.length) return;

    section.classList.remove("hidden");
    const h = CFG.voiceNotesHeading || {};

    section.innerHTML = `
      <div class="section-header reveal">
        ${h.eyebrow ? `<p class="section-eyebrow">${escapeHTML(h.eyebrow)}</p>` : ""}
        <h2 id="voices-title" class="section-title">${h.title || "Recorded <em>Birthday Wishes</em>"}</h2>
        ${h.subtitle ? `<p class="section-subtitle">${escapeHTML(h.subtitle)}</p>` : ""}
      </div>
      <div id="voices-grid" class="voices-grid${notes.length === 1 ? " voices-grid--single" : ""} reveal"></div>
    `;

    const grid = $("#voices-grid", section);
    const BAR_COUNT = 26;
    const makeWaveHeights = (seedStr) => {
      let seed = 0;
      for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) % 997;
      return Array.from({ length: BAR_COUNT }, (_, i) => {
        seed = (seed * 73 + i * 19 + 11) % 997;
        const arch = Math.sin((i / (BAR_COUNT - 1)) * Math.PI);
        return Math.round(28 + arch * 36 + (seed % 34));
      });
    };

    let activeState = null;
    const stopActive = () => {
      if (!activeState) return;
      activeState.pause();
      activeState = null;
      AudioManager.duck(false);
    };

    const PLAY_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
    const PAUSE_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;

    notes.forEach((vn, idx) => {
      const card = document.createElement("article");
      card.className = "voice-card";
      const heights = makeWaveHeights(vn.id || vn.sender || String(idx));
      const hasRealUrl = Boolean(vn.audioUrl && vn.audioUrl.trim());
      const durationFallback = Number(vn.durationSec) || 18;

      card.innerHTML = `
        <div class="voice-card-top">
          <div class="voice-avatar-wrap">
            ${
              vn.avatar
                ? `<img src="${escapeHTML(vn.avatar)}" alt="${escapeHTML(vn.sender)}" loading="lazy" /><span class="hidden">${escapeHTML(getInitials(vn.sender))}</span>`
                : `<span>${escapeHTML(getInitials(vn.sender))}</span>`
            }
          </div>
          <div class="voice-sender-info">
            <h3 class="voice-sender">${escapeHTML(vn.sender)}</h3>
            <p class="voice-relation">${escapeHTML(vn.relation || "")}</p>
          </div>
          ${!hasRealUrl ? `<span class="voice-badge">Preview</span>` : ""}
        </div>

        <div class="voice-player">
          <button class="voice-play-btn" type="button" aria-label="Play voice note from ${escapeHTML(vn.sender)}">${PLAY_SVG}</button>
          <div class="waveform" role="slider" aria-label="Voice note progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
            ${heights.map((hPct) => `<span class="waveform-bar" style="height:${hPct}%"></span>`).join("")}
          </div>
          <span class="voice-time">${formatTime(durationFallback)}</span>
        </div>

        <div class="voice-card-footer">
          <span class="voice-timestamp">${escapeHTML(vn.timestamp || "Voice wish")}</span>
          ${vn.transcript ? `<button class="voice-transcript-btn" type="button" aria-expanded="false">Read note</button>` : ""}
        </div>
        ${vn.transcript ? `<div class="voice-transcript hidden">${escapeHTML(vn.transcript)}</div>` : ""}
      `;

      const avImg = $(".voice-avatar-wrap img", card);
      if (avImg) {
        avImg.addEventListener("error", () => {
          avImg.classList.add("hidden");
          avImg.nextElementSibling?.classList.remove("hidden");
        });
      }

      const playBtn = $(".voice-play-btn", card);
      const waveEl = $(".waveform", card);
      const bars = $$(".waveform-bar", card);
      const timeEl = $(".voice-time", card);
      const transcriptBtn = $(".voice-transcript-btn", card);
      const transcriptEl = $(".voice-transcript", card);

      let audio = null, simTimer = null, chimeStepTimer = null;
      let isPlaying = false, progress = 0, duration = durationFallback, useSim = !hasRealUrl;

      const paintBars = () => {
        const filled = Math.floor(progress * bars.length);
        bars.forEach((bar, i) => {
          bar.classList.toggle("is-filled", i < filled);
          bar.classList.toggle("is-current", i === filled && isPlaying);
        });
        waveEl.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
        timeEl.textContent = formatTime(isPlaying || progress > 0 ? Math.max(0, duration * (1 - progress)) : duration);
      };

      const startSim = () => {
        const tickMs = 100;
        clearInterval(simTimer);
        clearInterval(chimeStepTimer);
        const softNotes = [392.0, 440.0, 523.25, 493.88, 392.0, 329.63];
        let step = idx;
        AudioManager.playChimeNote(softNotes[step % softNotes.length], 0.024, 1.3);
        chimeStepTimer = setInterval(() => {
          step++;
          AudioManager.playChimeNote(softNotes[step % softNotes.length], 0.02, 1.2);
        }, 1600);
        simTimer = setInterval(() => {
          progress += tickMs / (duration * 1000);
          if (progress >= 1) {
            progress = 0;
            controller.pause();
            paintBars();
            return;
          }
          paintBars();
        }, tickMs);
      };

      const controller = {
        play() {
          if (activeState && activeState !== controller) stopActive();
          isPlaying = true;
          activeState = controller;
          card.classList.add("is-playing");
          playBtn.innerHTML = PAUSE_SVG;
          AudioManager.duck(true);

          if (!useSim) {
            if (!audio) {
              audio = new Audio(vn.audioUrl);
              audio.addEventListener("loadedmetadata", () => {
                if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
                paintBars();
              });
              audio.addEventListener("timeupdate", () => {
                if (audio.duration) progress = audio.currentTime / audio.duration;
                paintBars();
              });
              audio.addEventListener("ended", () => {
                progress = 0;
                controller.pause();
                paintBars();
              });
              audio.addEventListener("error", () => {
                useSim = true;
                if (isPlaying) startSim();
              });
            }
            audio.currentTime = progress * duration;
            audio.play().catch(() => {
              useSim = true;
              if (isPlaying) startSim();
            });
          } else startSim();
        },
        pause() {
          isPlaying = false;
          card.classList.remove("is-playing");
          playBtn.innerHTML = PLAY_SVG;
          if (audio) audio.pause();
          clearInterval(simTimer);
          clearInterval(chimeStepTimer);
          if (activeState === controller) {
            activeState = null;
            AudioManager.duck(false);
          }
          paintBars();
        },
      };

      playBtn.addEventListener("click", () => (isPlaying ? controller.pause() : controller.play()));
      waveEl.addEventListener("click", (e) => {
        const rect = waveEl.getBoundingClientRect();
        progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (audio && audio.duration && !useSim) audio.currentTime = progress * audio.duration;
        paintBars();
      });

      if (transcriptBtn && transcriptEl) {
        transcriptBtn.addEventListener("click", () => {
          const isHidden = transcriptEl.classList.toggle("hidden");
          transcriptBtn.textContent = isHidden ? "Read note" : "Hide note";
          transcriptBtn.setAttribute("aria-expanded", String(!isHidden));
        });
      }

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // FULL WISH JAR (Uses Watercolor Jar + Pull Note + Drop Your Own Wish!)
  // =========================================================================
  function loadCustomWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_WISHES) || "[]");
      if (!Array.isArray(saved)) return [];
      const wishes = saved.filter((wish) =>
        !(
          wish?.category === "Your Wish" &&
          wish?.from === "Dropped into the jar ✨" &&
          String(wish.text || "").trim().toLowerCase() === "noillkm;l"
        )
      );
      if (wishes.length !== saved.length) saveCustomWishes(wishes);
      return wishes;
    } catch {
      return [];
    }
  }
  function saveCustomWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(list));
    } catch {}
  }

  function renderReasonJar() {
    const section = $("#reasons");
    const rawReasons = CFG.reasons || [];
    if (!section || !rawReasons.length) return;

    section.classList.remove("hidden");
    const h = CFG.reasonsHeading || {};
    const baseReasons = rawReasons.map((item) =>
      typeof item === "string" ? { text: item, category: "Wish", from: "" } : item
    );
    const reasons = [...baseReasons, ...loadCustomWishes()];

    let bag = [];
    let discovered = 0;

    const refillBag = () => {
      bag = reasons.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      discovered = 0;
    };
    refillBag();

    section.innerHTML = `
      <div class="section-header reveal">
        ${h.eyebrow ? `<p class="section-eyebrow">${escapeHTML(h.eyebrow)}</p>` : ""}
        <h2 id="reasons-title" class="section-title">${h.title || "The <em>Wish Jar</em>"}</h2>
        ${h.subtitle ? `<p class="section-subtitle">${escapeHTML(h.subtitle)}</p>` : ""}
      </div>

      <div class="jar-stage reveal">
        <div class="jar-side">
          <div class="jar-art">
            <button id="jar-btn" class="jar-button" type="button" aria-label="Tap the jar to pull out a random note">
              <img class="jar-main-img" src="${escapeHTML(assets.wishJar || "./assets/wish-jar.jpg")}" alt="Glowing watercolor wish jar" />
            </button>
            <button id="jar-rope-btn" class="jar-rope-button" type="button" aria-label="${escapeHTML(h.pullRopeLabel || "Pull the rope to reveal a wish")}">
              <span class="jar-rope-cord" aria-hidden="true"></span>
              <span class="jar-rope-handle" aria-hidden="true">↓</span>
            </button>
          </div>

          <div class="jar-actions">
            <span id="jar-progress" class="jar-progress">0 of ${reasons.length} notes discovered</span>
          </div>
        </div>

        <div class="jar-interactive-wrap">
          <div id="jar-note-output" class="jar-note-card-wrap" aria-live="polite">
            <div class="jar-empty-state">Tap the glowing jar to unfold your first wish…</div>
          </div>

          <form id="drop-wish-form" class="drop-wish-form">
            <input id="drop-wish-input" class="drop-wish-input" type="text" maxlength="160" placeholder="Write a birthday wish to drop in…" aria-label="Write a birthday wish" />
            <button class="drop-wish-submit" type="submit">${escapeHTML(h.dropLabel || "Drop a Wish")}</button>
          </form>
        </div>
      </div>
    `;

    const jarBtn = $("#jar-btn", section);
    const ropeBtn = $("#jar-rope-btn", section);
    const output = $("#jar-note-output", section);
    const progressEl = $("#jar-progress", section);
    const form = $("#drop-wish-form", section);
    const input = $("#drop-wish-input", section);

    const displayNote = (note, num) => {
      jarBtn.classList.remove("is-shaking");
      void jarBtn.offsetWidth;
      jarBtn.classList.add("is-shaking");
      ropeBtn.classList.remove("is-yanked");
      void ropeBtn.offsetWidth;
      ropeBtn.classList.add("is-yanked");
      AudioManager.playChimeNote(523.25 + (num % 4) * 55, 0.026, 0.9);
      output.innerHTML = `
        <article class="note-slip is-unfolding">
          <div class="note-slip-top">
            <span class="note-category">${escapeHTML(note.category || "Love Note")}</span>
            <span class="note-number">#${num} of ${reasons.length}</span>
          </div>
          <p class="note-text">“${escapeHTML(note.text)}”</p>
          ${note.from ? `<p class="note-from">— ${escapeHTML(note.from)}</p>` : ""}
          ${note.category === "Your Wish" ? `<button class="note-remove-btn" data-remove-wish type="button">Remove this wish</button>` : ""}
        </article>
      `;
      $("[data-remove-wish]", output)?.addEventListener("click", () => {
        const custom = loadCustomWishes();
        const savedIndex = custom.findIndex((wish) =>
          wish.category === note.category && wish.text === note.text && wish.from === note.from
        );
        if (savedIndex < 0) {
          showToast("This wish is no longer saved.");
          return;
        }
        custom.splice(savedIndex, 1);
        saveCustomWishes(custom);
        const reasonIndex = reasons.findIndex((wish) =>
          wish.category === note.category && wish.text === note.text && wish.from === note.from
        );
        if (reasonIndex >= 0) reasons.splice(reasonIndex, 1);
        refillBag();
        progressEl.textContent = `0 of ${reasons.length} notes discovered`;
        output.innerHTML = '<div class="jar-empty-state">Your wish was removed. Pull the flower rope for another note.</div>';
        showToast("Your wish was removed from the jar.");
      });
    };

    const pullNote = () => {
      if (bag.length === 0) {
        refillBag();
        showToast("Jar refilled with fresh notes!");
      }
      const idx = bag.pop();
      discovered++;
      displayNote(reasons[idx], idx + 1);
      progressEl.textContent =
        bag.length === 0
          ? `All ${reasons.length} notes discovered! Tap to refill`
          : `${discovered} of ${reasons.length} notes discovered`;
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      const newNote = { text, category: "Your Wish", from: "Dropped into the jar ✨" };
      reasons.push(newNote);
      const custom = loadCustomWishes();
      custom.push(newNote);
      saveCustomWishes(custom);
      input.value = "";
      displayNote(newNote, reasons.length);
      progressEl.textContent = `${discovered} of ${reasons.length} notes discovered`;
      burstConfetti("soft");
      showToast("Your wish floated into the jar! ✨");
    });

    jarBtn.addEventListener("click", pullNote);
    let ropeStartY = null;
    let ignoreRopeClick = false;
    ropeBtn.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      ropeStartY = event.clientY;
      ropeBtn.setPointerCapture(event.pointerId);
      ropeBtn.classList.add("is-pulling");
    });
    ropeBtn.addEventListener("pointermove", (event) => {
      if (ropeStartY === null) return;
      const pullDistance = Math.max(0, Math.min(42, event.clientY - ropeStartY));
      ropeBtn.style.setProperty("--rope-pull", `${pullDistance}px`);
    });
    const releaseRope = (event) => {
      if (ropeStartY === null) return;
      const wasPulled = event.clientY - ropeStartY >= 18;
      ropeStartY = null;
      ropeBtn.classList.remove("is-pulling");
      ropeBtn.style.removeProperty("--rope-pull");
      if (wasPulled) {
        ignoreRopeClick = true;
        pullNote();
        setTimeout(() => { ignoreRopeClick = false; }, 0);
      }
    };
    ropeBtn.addEventListener("pointerup", releaseRope);
    ropeBtn.addEventListener("pointercancel", () => {
      ropeStartY = null;
      ropeBtn.classList.remove("is-pulling");
      ropeBtn.style.removeProperty("--rope-pull");
    });
    ropeBtn.addEventListener("click", (event) => {
      if (ignoreRopeClick) {
        ignoreRopeClick = false;
        event.preventDefault();
        return;
      }
      pullNote();
    });
  }

  // =========================================================================
  // OPTIONAL PARTY DETAILS (Auto-hidden when empty!)
  // =========================================================================
  const PARTY_ICONS = {
    calendar: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    pin: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    sparkle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
  };

  function renderPartyDetails() {
    const section = $("#party");
    const details = CFG.partyDetails || [];
    if (!section || !details.length) return;

    section.classList.remove("hidden");
    const h = CFG.partyHeading || {};

    section.innerHTML = `
      <div class="section-header reveal">
        ${h.eyebrow ? `<p class="section-eyebrow">${escapeHTML(h.eyebrow)}</p>` : ""}
        <h2 id="party-title" class="section-title">${h.title || "The Birthday <em>Evening</em>"}</h2>
        ${h.subtitle ? `<p class="section-subtitle">${escapeHTML(h.subtitle)}</p>` : ""}
      </div>
      <div class="party-grid reveal">
        ${details
          .map(
            (item) => `
            <article class="party-card">
              <div class="party-icon" aria-hidden="true">${PARTY_ICONS[item.icon] || PARTY_ICONS.sparkle}</div>
              <span class="party-label">${escapeHTML(item.label || "")}</span>
              <h3 class="party-title">${escapeHTML(item.title || "")}</h3>
              <p class="party-detail">${escapeHTML(item.detail || "")}</p>
              ${
                item.copyText
                  ? `<button class="party-action" data-copy="${escapeHTML(item.copyText)}" type="button">${escapeHTML(item.actionLabel || "Copy")} ↗</button>`
                  : item.actionUrl
                  ? `<a class="party-action" href="${escapeHTML(item.actionUrl)}">${escapeHTML(item.actionLabel || "View details")} →</a>`
                  : ""
              }
            </article>`
          )
          .join("")}
      </div>
    `;

    $$("[data-copy]", section).forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          showToast("Address copied to clipboard!");
        } catch {
          showToast(btn.dataset.copy);
        }
      });
    });
  }

  // =========================================================================
  // INTERACTIVE WISH CANDLE & FLORAL CAKE
  // =========================================================================
  function renderCakeWish() {
    const section = $("#wish");
    const cake = CFG.cake;
    if (!section || !cake) return;

    section.classList.remove("hidden");
    const count = Math.max(1, Math.min(7, Number(cake.candleCount) || 5));

    const candlesMarkup = Array.from({ length: count }, (_, i) => {
      const stickHeight = i % 2 === 0 ? 44 : 36;
      return `
        <button class="candle-btn" type="button" data-candle="${i}" aria-label="Blow out candle ${i + 1}" style="--stick-h:${stickHeight}px">
          <span class="smoke-container" aria-hidden="true"></span>
          <span class="candle-flame-wrap" aria-hidden="true">
            <span class="candle-glow"></span>
            <span class="candle-flame"></span>
          </span>
          <span class="candle-wick" aria-hidden="true"></span>
          <span class="candle-stick" aria-hidden="true"></span>
        </button>
      `;
    }).join("");

    section.innerHTML = `
      <div class="section-header reveal">
        ${cake.eyebrow ? `<p class="section-eyebrow">${escapeHTML(cake.eyebrow)}</p>` : ""}
        <h2 id="wish-title" class="section-title">${cake.title || "Make a <em>Wish</em>"}</h2>
        ${cake.subtitle ? `<p class="section-subtitle">${escapeHTML(cake.subtitle)}</p>` : ""}
      </div>

      <div class="cake-stage reveal">
        <div id="cake-visual" class="cake-visual">
          <div id="candles-row" class="candles-row">${candlesMarkup}</div>
          <svg class="cake-cut-piece" viewBox="0 0 140 170" aria-hidden="true">
            <defs>
              <linearGradient id="slice-cream" x1="0" y1="0" x2="1" y2="1">
                <stop stop-color="#fffefa"/>
                <stop offset="1" stop-color="#f0dcd1"/>
              </linearGradient>
              <linearGradient id="slice-berry" x1="0" y1="0" x2="0" y2="1">
                <stop stop-color="#e98094"/>
                <stop offset="1" stop-color="#c95772"/>
              </linearGradient>
            </defs>
            <path d="M14 58 70 12l58 46-9 76c-27 18-68 20-96 0z" fill="url(#slice-cream)" stroke="#d7b8ab" stroke-width="2"/>
            <path d="m18 73 54 25 52-24-2 14-50 24-53-24z" fill="url(#slice-berry)"/>
            <path d="m20 99 52 24 48-23-2 13-46 22-50-22z" fill="#fffdf8"/>
            <path d="m14 58 56-46 58 46-57 28z" fill="#fffefa" stroke="#e8d4c9" stroke-width="2"/>
            <path d="M54 33c5-16 27-16 32 0 5 15-12 21-16 34-4-13-21-19-16-34z" fill="#d95069"/>
            <path d="M70 25c-8-7-14-4-17 1 7-2 10 2 11 8 4-6 10-7 16-4-1-6-5-8-10-5z" fill="#8faf7e"/>
          </svg>
          <span id="cake-knife" class="cake-knife" aria-hidden="true">
            <svg viewBox="0 0 100 120" width="74" height="90" fill="none">
              <defs>
                <linearGradient id="knife-steel" x1="0" y1="0" x2="1" y2="1">
                  <stop stop-color="#fff"/>
                  <stop offset=".5" stop-color="#dce4e8"/>
                  <stop offset="1" stop-color="#aab8bf"/>
                </linearGradient>
                <linearGradient id="knife-handle" x1="0" y1="0" x2="1" y2="1">
                  <stop stop-color="#cf8c83"/>
                  <stop offset=".5" stop-color="#e8b0a4"/>
                  <stop offset="1" stop-color="#b96f68"/>
                </linearGradient>
              </defs>
              <path d="M43 14Q43 6 50 4q7 2 7 10l3 50H40z" fill="url(#knife-steel)" stroke="#8999a1" stroke-width="2" stroke-linejoin="round"/>
              <path d="M39 63h22v8H39z" fill="#aab8bf" stroke="#8999a1" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M42 70h16v37q0 8-8 8t-8-8z" fill="url(#knife-handle)" stroke="#a7635e" stroke-width="2" stroke-linejoin="round"/>
              <path d="M49 11v46" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
              <path d="M47 81v22" stroke="#f7ddd5" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </span>
          <svg class="cake-svg" viewBox="0 0 440 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="cake-side" x1="70" y1="110" x2="370" y2="230" gradientUnits="userSpaceOnUse">
                <stop stop-color="#fffefa"/>
                <stop offset=".48" stop-color="#f8eee5"/>
                <stop offset="1" stop-color="#e8d4c8"/>
              </linearGradient>
              <linearGradient id="cake-top" x1="90" y1="84" x2="350" y2="146" gradientUnits="userSpaceOnUse">
                <stop stop-color="#fffefa"/>
                <stop offset=".55" stop-color="#fff8ed"/>
                <stop offset="1" stop-color="#f0dfd3"/>
              </linearGradient>
              <linearGradient id="cake-plate" x1="70" y1="235" x2="370" y2="270" gradientUnits="userSpaceOnUse">
                <stop stop-color="#fff"/>
                <stop offset=".55" stop-color="#fff8ef"/>
                <stop offset="1" stop-color="#dfd5d1"/>
              </linearGradient>
              <linearGradient id="cake-jam" x1="0" y1="0" x2="0" y2="1">
                <stop stop-color="#f6b1b1"/>
                <stop offset="1" stop-color="#d8687c"/>
              </linearGradient>
              <radialGradient id="cake-berry" cx="0" cy="0" r="1" gradientTransform="matrix(12 18 -15 10 0 -7)" gradientUnits="userSpaceOnUse">
                <stop stop-color="#ff9a91"/>
                <stop offset=".7" stop-color="#d94e65"/>
                <stop offset="1" stop-color="#a93350"/>
              </radialGradient>
              <filter id="cake-shadow" x="30" y="45" width="380" height="235" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse">
                <feGaussianBlur stdDeviation="8"/>
              </filter>
            </defs>
            <ellipse cx="220" cy="257" rx="151" ry="19" fill="#967b70" opacity=".16" filter="url(#cake-shadow)"/>
            <ellipse cx="220" cy="250" rx="158" ry="28" fill="url(#cake-plate)" stroke="#e7d8ce" stroke-width="3"/>
            <ellipse cx="220" cy="244" rx="142" ry="20" fill="#fff" stroke="#f4e9e3" stroke-width="2"/>
            <path d="M70 116c0-17 67-31 150-31s150 14 150 31v94c0 20-67 36-150 36S70 230 70 210z" fill="url(#cake-side)" stroke="#e4cfc3" stroke-width="2"/>
            <path d="M71 158c39 12 70 14 104 8 29-5 55-5 87 2 37 8 66 5 107-8v15c-39 14-73 16-111 8-32-7-55-7-86-1-34 7-65 4-101-8z" fill="url(#cake-jam)" opacity=".94"/>
            <path d="M71 199c38 12 67 14 102 8 32-6 57-6 89 1 40 9 70 5 115-9v13c0 20-67 36-150 36S70 232 70 212z" fill="#fff8ef"/>
            <path d="M70 115c12 11 21 12 31 4 10-8 18 12 29 7 11-6 17-14 28-4 12 11 20 11 31 2 10-8 18 12 29 6 11-6 18-13 29-3 12 10 20 10 31 0 11-9 18 12 30 5 10-6 17-14 28-3 10 10 18 11 28 2 10-9 20-12 27-5v21c-11 7-17 17-29 11-12-7-17 12-29 10-12-2-16-16-29-8-12 7-18 12-29 3-12-10-18 11-30 8-12-3-17-16-29-8-12 8-18 12-30 2-12-10-18 10-30 7-11-3-17-16-28-8-11 8-20 12-31 3-10-8-18 6-27 10z" fill="#fffefa" stroke="#edddd1" stroke-width="1.5"/>
            <ellipse cx="220" cy="115" rx="150" ry="38" fill="url(#cake-top)" stroke="#ead8cc" stroke-width="2"/>
            <ellipse cx="220" cy="108" rx="126" ry="25" fill="#fffefa" opacity=".52"/>
            <g fill="#fffefa" stroke="#f0ddd0" stroke-width="1">
              <circle cx="91" cy="132" r="8"/><circle cx="123" cy="140" r="8"/>
              <circle cx="157" cy="144" r="8"/><circle cx="192" cy="147" r="8"/>
              <circle cx="227" cy="148" r="8"/><circle cx="262" cy="146" r="8"/>
              <circle cx="297" cy="141" r="8"/><circle cx="330" cy="133" r="8"/>
            </g>
            <g fill="#8faa79">
              <path d="M117 93c-10-11-17-8-17-2 7-2 10 2 11 8 4-6 9-6 15-3-1-7-5-9-9-8z"/>
              <path d="M179 83c-10-11-17-8-17-2 7-2 10 2 11 8 4-6 9-6 15-3-1-7-5-9-9-8z"/>
              <path d="M240 82c-10-11-17-8-17-2 7-2 10 2 11 8 4-6 9-6 15-3-1-7-5-9-9-8z"/>
              <path d="M303 93c-10-11-17-8-17-2 7-2 10 2 11 8 4-6 9-6 15-3-1-7-5-9-9-8z"/>
            </g>
            <g fill="url(#cake-berry)" stroke="#b64058" stroke-width="1.2">
              <path d="M111 99c-13-14-25-3-18 9 4 7 14 16 16 17 2-4 12-13 14-20 3-12-7-17-12-6z"/>
              <path d="M173 89c-13-14-25-3-18 9 4 7 14 16 16 17 2-4 12-13 14-20 3-12-7-17-12-6z"/>
              <path d="M234 88c-13-14-25-3-18 9 4 7 14 16 16 17 2-4 12-13 14-20 3-12-7-17-12-6z"/>
              <path d="M297 99c-13-14-25-3-18 9 4 7 14 16 16 17 2-4 12-13 14-20 3-12-7-17-12-6z"/>
            </g>
            <g fill="#fffdf8" stroke="#ead6c9" stroke-width="1.2">
              <path d="M143 119c-7-10 2-19 10-15 4-11 19-9 20 2 10-2 14 12 5 17z"/>
              <path d="M255 118c-7-10 2-19 10-15 4-11 19-9 20 2 10-2 14 12 5 17z"/>
            </g>
            <path class="cake-cut-gap" d="m307 99 34 15-13 104-31-9z" fill="#fff8f4" opacity="0"/>
            <path d="M307 101 341 115 328 218" stroke="#d5aa9a" stroke-width="2" stroke-dasharray="4 4" opacity=".55"/>
          </svg>
        </div>

        <p id="wish-hint" class="wish-hint">${count} candles lit · tap any candle or press the button</p>

        <div class="wish-controls">
          <button id="blow-all-btn" class="btn btn-primary" type="button">
            <span>${escapeHTML(cake.buttonLabel || "Make a Wish & Blow")}</span>
            <span aria-hidden="true">🌬️</span>
          </button>
          <button id="mic-blow-btn" class="btn btn-ghost" type="button">
            ${escapeHTML(cake.microphoneLabel || "Blow with the microphone")}
          </button>
          <button id="cake-cut-btn" class="btn btn-ghost" type="button">
            ${escapeHTML(cake.cutButtonLabel || "Cut the Cake")}
          </button>
          <button id="relight-btn" class="btn btn-ghost hidden" type="button">
            ${escapeHTML(cake.relightLabel || "Relight Candles")}
          </button>
        </div>

        <article id="cake-cut-note" class="cake-cut-note hidden" aria-live="polite">
          <span aria-hidden="true">🌷</span>
          <p>${escapeHTML(cake.cutNote || "Happy Birthday, Maa! I love you so much.")}</p>
        </article>

        <article id="secret-letter" class="secret-letter" aria-live="polite">
          <span class="secret-badge">❀ ${escapeHTML(cake.wishLabel || "Secret Letter Unlocked")} ❀</span>
          <h3 class="secret-title">${escapeHTML(cake.secretTitle || "To You,")}</h3>
          <p class="secret-body">${escapeHTML(cake.secretMessage || "")}</p>
          ${cake.signedBy ? `<p class="secret-signature">${escapeHTML(cake.signedBy)}</p>` : ""}
        </article>
      </div>
    `;

    const candles = $$(".candle-btn", section);
    const hint = $("#wish-hint", section);
    const blowAllBtn = $("#blow-all-btn", section);
    const micBlowBtn = $("#mic-blow-btn", section);
    const cakeVisual = $("#cake-visual", section);
    const cutButton = $("#cake-cut-btn", section);
    const cakeCutNote = $("#cake-cut-note", section);
    const relightBtn = $("#relight-btn", section);
    const secretLetter = $("#secret-letter", section);
    let wishUnlocked = false;
    let cakeCut = false;
    let cutInProgress = false;

    const spawnSmoke = (candleEl) => {
      const container = $(".smoke-container", candleEl);
      if (!container) return;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          const puff = document.createElement("span");
          puff.className = "smoke-puff";
          puff.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 28}px`);
          puff.style.setProperty("--drift-x2", `${(Math.random() - 0.5) * 44}px`);
          container.appendChild(puff);
          setTimeout(() => puff.remove(), 1700);
        }, i * 110);
      }
    };

    const checkAllBlown = () => {
      const remaining = candles.filter((c) => !c.classList.contains("is-blown")).length;
      if (remaining > 0) {
        hint.textContent = remaining === 1 ? "Just 1 candle left…" : `${remaining} candles left to blow out`;
        return;
      }
      if (wishUnlocked) return;
      wishUnlocked = true;
      hint.textContent = "Wish made! Read your secret letter below ✨";
      blowAllBtn.classList.add("hidden");
      micBlowBtn.classList.add("hidden");
      relightBtn.classList.remove("hidden");
      secretLetter.classList.add("is-revealed");
      AudioManager.playWishChord();
      burstConfetti("grand");
      showToast(cake.blownToast || "Yay, Maa! The candles are out — let's celebrate! 🎉");
      setTimeout(() => secretLetter.scrollIntoView({ behavior: "smooth", block: "nearest" }), 320);
    };

    const blowCandle = (candleEl) => {
      if (candleEl.classList.contains("is-blown")) return;
      candleEl.classList.add("is-blown");
      spawnSmoke(candleEl);
      checkAllBlown();
    };

    candles.forEach((btn) => btn.addEventListener("click", () => blowCandle(btn)));
    blowAllBtn.addEventListener("click", () => {
      candles.filter((c) => !c.classList.contains("is-blown")).forEach((c, idx) => setTimeout(() => blowCandle(c), idx * 145));
    });

    micBlowBtn.addEventListener("click", async () => {
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
        hint.textContent = "Microphone blowing needs a secure connection and browser microphone support. You can still tap the button.";
        showToast("Microphone unavailable here — use “Blow the Candles” instead.");
        return;
      }

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        showToast("This browser cannot listen for a blow. Please use the button.");
        return;
      }

      micBlowBtn.disabled = true;
      micBlowBtn.textContent = "Listening… give a little blow";
      hint.textContent = "Allow microphone access, then blow gently toward your device.";
      let stream;
      let audioContext;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new AudioContextClass();
        await audioContext.resume();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        audioContext.createMediaStreamSource(stream).connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);
        const deadline = Date.now() + 7000;
        let listening = true;
        const finishListening = () => {
          if (!listening) return;
          listening = false;
          stream.getTracks().forEach((track) => track.stop());
          audioContext.close();
          micBlowBtn.disabled = false;
          micBlowBtn.textContent = cake.microphoneLabel || "Blow with the microphone";
        };
        const listenForBlow = () => {
          if (!listening) return;
          analyser.getByteTimeDomainData(samples);
          const volume = Math.sqrt(samples.reduce((sum, sample) => sum + ((sample - 128) / 128) ** 2, 0) / samples.length);
          if (volume > 0.075) {
            finishListening();
            hint.textContent = "I heard you, Maa! Your candles are going out…";
            candles.filter((c) => !c.classList.contains("is-blown")).forEach((c, idx) => setTimeout(() => blowCandle(c), idx * 145));
            return;
          }
          if (Date.now() >= deadline) {
            finishListening();
            hint.textContent = "No blow detected this time. Tap “Blow the Candles” whenever you like.";
            return;
          }
          requestAnimationFrame(listenForBlow);
        };
        requestAnimationFrame(listenForBlow);
      } catch (error) {
        if (stream) stream.getTracks().forEach((track) => track.stop());
        if (audioContext && audioContext.state !== "closed") audioContext.close();
        micBlowBtn.disabled = false;
        micBlowBtn.textContent = cake.microphoneLabel || "Blow with the microphone";
        hint.textContent = "Microphone access was not available. The candle button still works perfectly.";
        showToast(error.name === "NotAllowedError" ? "Microphone permission was declined. Use the candle button instead." : "Could not start the microphone. Please use the candle button.");
      }
    });

    const cutCake = () => {
      if (cakeCut) return;
      cakeCut = true;
      cutInProgress = false;
      cakeVisual.classList.remove("is-cutting");
      cakeVisual.classList.add("is-cut");
      cutButton.disabled = true;
      cutButton.textContent = "A slice for Maa! 💛";
      hint.textContent = "The very first slice is for Maa!";
      cakeCutNote.classList.remove("hidden");
      cakeCutNote.classList.add("is-visible");
      burstConfetti("grand");
      showToast(cake.cutToast || "A sweet little slice just for Maa! 🍰");
    };

    cutButton.addEventListener("click", () => {
      if (cakeCut || cutInProgress) return;
      cutInProgress = true;
      cakeVisual.classList.add("is-cutting");
      hint.textContent = cake.cuttingHint || "The knife is making a little slice for Maa…";
      setTimeout(cutCake, 620);
    });

    relightBtn.addEventListener("click", () => {
      wishUnlocked = false;
      candles.forEach((c) => c.classList.remove("is-blown"));
      secretLetter.classList.remove("is-revealed");
      blowAllBtn.classList.remove("hidden");
      micBlowBtn.classList.remove("hidden");
      relightBtn.classList.add("hidden");
      hint.textContent = `${count} candles lit · tap any candle or press the button`;
    });
  }

  // =========================================================================
  // FOOTER
  // =========================================================================
  function renderFooter() {
    const footer = $("#footer");
    if (!footer || !CFG.footer?.note) return;
    footer.classList.remove("hidden");
    footer.innerHTML = `<p>${escapeHTML(CFG.footer.note)}</p>${CFG.footer.year ? `<p>© ${escapeHTML(CFG.footer.year)}</p>` : ""}`;
  }

  // =========================================================================
  // BOOT
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    initFloralPetals();
    initEntryOverlay();
    renderHero();
    renderMemories();
    renderVoiceNotes();
    renderReasonJar();
    renderPartyDetails();
    renderCakeWish();
    renderFooter();
    initMetaAndNav();
    initScrollReveals();
  });
})();
