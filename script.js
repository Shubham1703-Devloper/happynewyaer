/* ==========================================================================
   Happy New Year 2027 – Spin & Win Interactive Application
   Pure Frontend Vanilla JS (No backend, no database, no login)
   ========================================================================== */

(() => {
  'use strict';

  const TWO_PI = Math.PI * 2;
  const POINTER_ANGLE = -Math.PI / 2; // Top 12 o'clock pointer

  const STORAGE_KEYS = {
    spins: 'hny2027_spins_remaining',
    freeSpinUsed: 'hny2027_free_spin_used',
    lastPrize: 'hny2027_last_prize',
    senderDraft: 'hny2027_sender_name',
  };

  /* ------------------------------------------------------------------------
     Adsterra Smart Link Integration (Extra Spin Button)
     ------------------------------------------------------------------------ */
  const AD_CONFIG = {
    directLinkUrl: 'https://arwf.org/4/1936f8b28ff9c48ceeb1beb42e64d008',
  };

  /* ------------------------------------------------------------------------
     Wheel Definition:
     - Visually displays 6 wedges so the iPhone Dream Prize appears on the wheel
       for suspense (slows down as it passes), while ONLY 5 reward categories
       are selectable. Index 0 (iPhone) is strictly unwinnable.
     ------------------------------------------------------------------------ */
  const WHEEL_SLICES = [
    {
      visualIndex: 0,
      id: 'iphone-dream',
      label: 'iPhone 18',
      subLabel: 'Pro Max',
      fullTitle: 'iPhone 18 Pro Max (Dream Prize – Just for Fun)',
      color: '#1e293b',
      accentColor: '#94a3b8',
      textColor: '#ffd700',
      icon: '📱',
      selectable: false, // NEVER selectable or winnable
    },
    {
      visualIndex: 1,
      id: 'adidas-coupon',
      label: 'ADIDAS',
      subLabel: 'Coupon',
      fullTitle: 'Adidas – Exclusive Coupon Code!',
      description: 'Sneakerhead Deal! Unlock exclusive Adidas coupon codes & festive offers on shoes and sportswear. Tap Claim to visit Adidas!',
      color: '#b45309',
      accentColor: '#f59e0b',
      textColor: '#fffbeb',
      icon: '👟',
      selectable: true,
      isExtraSpin: false,
      claimUrl: 'https://www.adidas.com/',
      claimLabel: '👟 Claim Adidas Coupon',
    },
    {
      visualIndex: 2,
      id: 'zara-offer',
      label: '30-70% OFF',
      subLabel: 'ZARA',
      fullTitle: 'ZARA – 30% to 70% OFF!',
      description: 'Style Unlocked! Enjoy 30% to 70% OFF at ZARA on trending outfits & accessories.',
      color: '#b91c1c',
      accentColor: '#ef4444',
      textColor: '#fff1f2',
      icon: '🛍️',
      selectable: true,
      isExtraSpin: false,
      claimUrl: 'https://www.zara.com/',
      claimLabel: '🛍️ Claim ZARA 30–70% OFF',
    },
    {
      visualIndex: 3,
      id: 'titan-watch',
      label: '60% OFF',
      subLabel: 'Titan Watch',
      fullTitle: 'Titan Watch – 60% OFF + Promo Codes',
      description: '60% OFF on the official Titan Watch website, alongside active promo codes valid through December 31, 2026!',
      color: '#c2410c',
      accentColor: '#fb923c',
      textColor: '#fff7ed',
      icon: '⌚',
      selectable: true,
      isExtraSpin: false,
      claimUrl: 'https://www.titan.co.in/',
      claimLabel: '⌚ Claim Titan 60% OFF',
    },
    {
      visualIndex: 4,
      id: 'extra-spin',
      label: 'EXTRA SPIN',
      subLabel: 'Try Again',
      fullTitle: 'EXTRA SPIN – Try Your Luck Again',
      description: 'Lucky bounce! You earned +1 Extra Spin—click Try Again to spin the wheel right now!',
      color: '#047857',
      accentColor: '#10b981',
      textColor: '#ecfdf5',
      icon: '🔄',
      selectable: true,
      isExtraSpin: true,
    },
    {
      visualIndex: 5,
      id: 'free-gift',
      label: 'FREE GIFT',
      subLabel: 'Surprise!',
      fullTitle: 'Save2Convert Free PDF Editor – 100% Free to Use!',
      description: 'Special Surprise Unlocked! Edit, merge, split & convert PDFs 100% free on Save2Convert — zero data leak & no sign-up required!',
      color: '#6d28d9',
      accentColor: '#8b5cf6',
      textColor: '#f5f3ff',
      icon: '🎁',
      selectable: true,
      isExtraSpin: false,
      claimUrl: 'https://save2convert.com/',
      claimLabel: '🎁 Claim Free PDF Editor Now',
    },
  ];

  // Strictly only the 5 selectable reward categories exist in the winning pool.
  const SELECTABLE_REWARDS = WHEEL_SLICES.filter((slice) => slice.selectable === true);
  const SLICE_COUNT = WHEEL_SLICES.length;
  const SLICE_ANGLE = TWO_PI / SLICE_COUNT;

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const els = {
    celebrationCanvas: document.getElementById('celebrationCanvas'),
    personalizedHeroBanner: document.getElementById('personalizedHeroBanner'),
    defaultHeroBanner: document.getElementById('defaultHeroBanner'),
    senderNameHighlight: document.getElementById('senderNameHighlight'),
    senderQuickBadge: document.getElementById('senderQuickBadge'),

    cdDays: document.getElementById('cdDays'),
    cdHours: document.getElementById('cdHours'),
    cdMinutes: document.getElementById('cdMinutes'),
    cdSeconds: document.getElementById('cdSeconds'),
    countdownGrid: document.getElementById('countdownGrid'),
    countdownLabel: document.getElementById('countdownLabel'),
    countdownArrived: document.getElementById('countdownArrived'),

    wheelCanvas: document.getElementById('wheelCanvas'),
    spinNowBtn: document.getElementById('spinNowBtn'),
    centerSpinBtn: document.getElementById('centerSpinBtn'),
    spinCountDisplay: document.getElementById('spinCountDisplay'),
    lastPrizeDisplay: document.getElementById('lastPrizeDisplay'),
    noSpinAlert: document.getElementById('noSpinAlert'),

    watchAdBtn: document.getElementById('watchAdBtn'),

    heroCreateShare: document.getElementById('heroCreateShare'),
    createShareForm: document.getElementById('createShareForm'),
    userNameInput: document.getElementById('userNameInput'),
    generateWishBtn: document.getElementById('generateWishBtn'),
    nameError: document.getElementById('nameError'),
    generatedWishCard: document.getElementById('generatedWishCard'),
    generatedWishText: document.getElementById('generatedWishText'),
    shareUrlPreview: document.getElementById('shareUrlPreview'),
    whatsappShareBtn: document.getElementById('whatsappShareBtn'),
    instagramShareBtn: document.getElementById('instagramShareBtn'),

    prizeModal: document.getElementById('prizeModal'),
    closePrizeModalBtn: document.getElementById('closePrizeModalBtn'),
    prizeModalIcon: document.getElementById('prizeModalIcon'),
    prizeModalTitle: document.getElementById('prizeModalTitle'),
    prizeModalReward: document.getElementById('prizeModalReward'),
    prizeModalDesc: document.getElementById('prizeModalDesc'),
    claimSurpriseBtn: document.getElementById('claimSurpriseBtn'),
    tryAgainBtn: document.getElementById('tryAgainBtn'),
    goCreateShareBtn: document.getElementById('goCreateShareBtn'),

    adModal: document.getElementById('adModal'),
    adUnlockIcon: document.getElementById('adUnlockIcon'),
    adCountdownRing: document.getElementById('adCountdownRing'),
    adCountdownNumber: document.getElementById('adCountdownNumber'),
    adTopTimerText: document.getElementById('adTopTimerText'),
    adModalTitle: document.getElementById('adModalTitle'),
    adProgressBar: document.getElementById('adProgressBar'),
    adStatusText: document.getElementById('adStatusText'),
    claimAdSpinBtn: document.getElementById('claimAdSpinBtn'),
    closeAdModalBtn: document.getElementById('closeAdModalBtn'),

    toast: document.getElementById('toast'),
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function normalizeAngle(rad) {
    const mod = rad % TWO_PI;
    return mod < 0 ? mod + TWO_PI : mod;
  }

  function sanitizeName(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/\s+/g, ' ').trim().slice(0, 60);
  }

  function showToast(message) {
    clearTimeout(showToast._timer);
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    showToast._timer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 3000);
  }

  function getBaseShareUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin + window.location.pathname;
    }
    return window.location.href.split('?')[0].split('#')[0];
  }

  function buildPersonalizedShareUrl(name) {
    const base = getBaseShareUrl();
    const cleaned = sanitizeName(name);
    if (!cleaned) return base;
    return `${base}?from=${encodeURIComponent(cleaned)}`;
  }

  /* ------------------------------------------------------------------------
     Web Audio Synthesizer (With Safe Fallbacks)
     ------------------------------------------------------------------------ */
  class FestiveAudio {
    constructor() {
      this.ctx = null;
      this.supported = Boolean(window.AudioContext || window.webkitAudioContext);
    }

    ensureContext() {
      if (!this.supported) return null;
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => { });
        }
        return this.ctx;
      } catch (_) {
        return null;
      }
    }

    playTone(freq, duration = 0.16, type = 'sine', volume = 0.06, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {
        // Ignore audio errors gracefully
      }
    }

    playTick(isIphoneZone = false) {
      // Slightly deeper/crisper suspense tick when passing the iPhone slice
      const freq = isIphoneZone ? 980 : 660;
      this.playTone(freq, 0.045, 'triangle', 0.055);
    }

    playWinFanfare(isExtraSpin = false) {
      const notes = isExtraSpin
        ? [523.25, 659.25, 783.99, 1046.5]
        : [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((freq, idx) => {
        this.playTone(freq, 0.28, 'triangle', 0.08, idx * 0.08);
      });
    }
  }

  const audio = new FestiveAudio();

  /* ------------------------------------------------------------------------
     Background Canvas: Stars, Launching Firecrackers & Falling Confetti
     ------------------------------------------------------------------------ */
  class CelebrationBackground {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.stars = [];
      this.confetti = [];
      this.rockets = [];
      this.sparks = [];
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.width = 0;
      this.height = 0;
      this.lastFireworkAt = 0;

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.animate(0);
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = this.width < 640;
      const starCount = isMobile ? 40 : 80;
      const confettiCount = isMobile ? 18 : 34;

      this.stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 1.5 + 0.5,
        phase: Math.random() * TWO_PI,
        speed: Math.random() * 0.03 + 0.01,
      }));

      this.confetti = Array.from({ length: confettiCount }, () => this.makeConfetti(true));
    }

    makeConfetti(randomY = false) {
      const palette = ['#ffd700', '#f59e0b', '#fff3b0', '#ef4444', '#fb7185'];
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -12,
        w: Math.random() * 6 + 4,
        h: Math.random() * 4 + 3,
        vy: Math.random() * 1.1 + 0.55,
        vx: (Math.random() - 0.5) * 0.65,
        rot: Math.random() * TWO_PI,
        vRot: (Math.random() - 0.5) * 0.08,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: Math.random() * 0.4 + 0.35,
      };
    }

    launchRocket(targetX = null, targetY = null, particleCount = null, options = {}) {
      if (this.reducedMotion) {
        if (options.onBlast) options.onBlast();
        return;
      }
      // Mix launches outside the cards (left/right sky margins) and across the sky
      const outsideBias = Math.random() > 0.45;
      const defaultTx = outsideBias
        ? Math.random() > 0.5
          ? this.width * (0.04 + Math.random() * 0.12)
          : this.width * (0.84 + Math.random() * 0.12)
        : this.width * (0.18 + Math.random() * 0.64);
      const tx = targetX ?? defaultTx;
      const ty = targetY ?? this.height * (0.1 + Math.random() * 0.42);
      const startX = options.startX ?? tx + (Math.random() - 0.5) * 90;
      const startY = this.height + 14;
      const palette = ['#ffd700', '#ff3366', '#00e5ff', '#22ff88', '#c084fc', '#ff7b00', '#ff55cc'];
      const color = palette[Math.floor(Math.random() * palette.length)];

      // Solve initial velocity to reach (tx, ty) smoothly under gravity
      const frames = options.frames ?? (36 + Math.floor(Math.random() * 16));
      const gravity = 0.14;
      const vx = (tx - startX) / frames;
      const vy = (ty - startY - 0.5 * gravity * frames * frames) / frames;

      this.rockets.push({
        x: startX,
        y: startY,
        vx,
        vy,
        gravity,
        framesLeft: frames,
        color,
        particleCount: particleCount ?? (this.width < 640 ? 34 : 54),
        isGrand: Boolean(options.isGrand),
        onBlast: options.onBlast || null,
        trail: [],
      });
    }

    launchGrandIntroRocket(onBlast) {
      let revealed = false;
      const triggerReveal = () => {
        if (revealed) return;
        revealed = true;
        if (typeof onBlast === 'function') onBlast();
      };

      if (this.reducedMotion) {
        triggerReveal();
        return;
      }

      // Failsafe so cards always appear even if tab was opened in the background
      setTimeout(triggerReveal, 1800);

      // Launch one big center rocket straight up into the night sky, then blast & reveal!
      const centerX = this.width * 0.5;
      const apexY = this.height * 0.26;
      const bigCount = this.width < 640 ? 75 : 115;

      this.launchRocket(centerX, apexY, bigCount, {
        startX: centerX,
        frames: 48,
        isGrand: true,
        onBlast: () => {
          this.spawnFountain('left');
          this.spawnFountain('right');
          this.spawnFirework(centerX * 0.45, apexY + 30, 48);
          this.spawnFirework(centerX * 1.55, apexY + 30, 48);
          triggerReveal();
        },
      });
    }

    spawnFirework(cx = null, cy = null, particleCount = 48, isGrand = false) {
      if (this.reducedMotion) return;
      const x = cx ?? this.width * (0.1 + Math.random() * 0.8);
      const y = cy ?? this.height * (0.12 + Math.random() * 0.42);
      const multiColors = [
        '#ffd700',
        '#ff3366',
        '#00e5ff',
        '#22ff88',
        '#c084fc',
        '#ff7b00',
        '#ff55cc',
        '#ffffff',
      ];
      const isDoubleRing = isGrand || Math.random() > 0.35;

      for (let i = 0; i < particleCount; i += 1) {
        const angle = (TWO_PI * i) / particleCount + (Math.random() - 0.5) * 0.22;
        const baseSpeed = isGrand ? Math.random() * 6.2 + 2.4 : Math.random() * 4.0 + 1.8;
        const speed = baseSpeed * (isDoubleRing && i % 2 === 0 ? 0.58 : 1);
        const crackle = isGrand ? i % 3 === 0 : i % 5 === 0;
        const sparkColor = multiColors[(i + Math.floor(Math.random() * 3)) % multiColors.length];
        this.sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: isGrand ? Math.random() * 0.011 + 0.009 : Math.random() * 0.013 + 0.011,
          size: crackle ? (isGrand ? 3.8 : 3.0) : Math.random() * 2.2 + 1.4,
          color: sparkColor,
          crackle,
          cracklePopped: false,
        });
      }
    }

    spawnFountain(side = 'left') {
      if (this.reducedMotion) return;
      const baseX = side === 'left' ? 32 : this.width - 32;
      const baseY = this.height - 6;
      const count = this.width < 640 ? 12 : 20;
      const fountainColors = ['#ffd700', '#ff3366', '#00e5ff', '#22ff88', '#ff7b00'];
      for (let i = 0; i < count; i += 1) {
        const spread = side === 'left' ? -Math.PI / 2 + 0.28 : -Math.PI / 2 - 0.28;
        const angle = spread + (Math.random() - 0.5) * 0.45;
        const speed = Math.random() * 6.5 + 3.2;
        this.sparks.push({
          x: baseX,
          y: baseY,
          prevX: baseX,
          prevY: baseY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.95,
          decay: 0.022 + Math.random() * 0.015,
          size: 2.1,
          color: fountainColors[i % fountainColors.length],
          crackle: false,
          cracklePopped: true,
        });
      }
    }

    launchOpeningSalvo() {
      if (this.reducedMotion) return;
      setTimeout(() => this.launchRocket(this.width * 0.09, this.height * 0.22, 52), 200);
      setTimeout(() => this.launchRocket(this.width * 0.91, this.height * 0.22, 52), 500);
      setTimeout(() => this.launchRocket(this.width * 0.5, this.height * 0.18, 60), 850);
    }

    burstCelebration() {
      if (this.reducedMotion) return;
      this.spawnFountain('left');
      this.spawnFountain('right');
      this.launchRocket(this.width * 0.08, this.height * 0.24, 58);
      this.launchRocket(this.width * 0.92, this.height * 0.24, 58);
      setTimeout(() => {
        this.spawnFirework(this.width * 0.5, this.height * 0.2, 68);
      }, 300);
      setTimeout(() => {
        this.launchRocket(this.width * 0.34, this.height * 0.2, 54);
        this.launchRocket(this.width * 0.66, this.height * 0.2, 54);
      }, 620);
    }

    animate(timestamp) {
      requestAnimationFrame((t) => this.animate(t));
      if (document.hidden) return;

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Stars
      for (let i = 0; i < this.stars.length; i += 1) {
        const s = this.stars[i];
        s.phase += s.speed;
        const alpha = 0.28 + 0.5 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 245, 200, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TWO_PI);
        ctx.fill();
      }

      if (this.reducedMotion) return;

      // Periodic launching firecracker rockets + corner fountains
      if (timestamp - this.lastFireworkAt > 1650) {
        this.lastFireworkAt = timestamp;
        this.launchRocket();
        if (Math.random() > 0.5) {
          this.spawnFountain(Math.random() > 0.5 ? 'left' : 'right');
        }
      }

      // Falling golden confetti
      for (let i = 0; i < this.confetti.length; i += 1) {
        const c = this.confetti[i];
        c.y += c.vy;
        c.x += c.vx + Math.sin(c.y * 0.02) * 0.25;
        c.rot += c.vRot;

        if (c.y > this.height + 16) {
          this.confetti[i] = this.makeConfetti(false);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Rising firecracker rockets with glowing ember trails
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > (r.isGrand ? 16 : 8)) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += r.gravity;
        r.framesLeft -= 1;

        // Draw rocket tail
        for (let t = 0; t < r.trail.length; t += 1) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.globalAlpha = ratio * 0.9;
          ctx.fillStyle = t % 2 === 0 ? '#ffd700' : r.isGrand ? '#ff3366' : r.color;
          const radius = (r.isGrand ? 2.6 : 1.4) + ratio * (r.isGrand ? 3.2 : 1.5);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, TWO_PI);
          ctx.fill();
        }

        // Bright rocket nose
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.isGrand ? 5.5 : 3, 0, TWO_PI);
        ctx.fill();

        if (r.framesLeft <= 0 || (!r.isGrand && r.vy >= 0.4)) {
          this.spawnFirework(r.x, r.y, r.particleCount, r.isGrand);
          if (r.onBlast) r.onBlast();
          this.rockets.splice(i, 1);
        }
      }

      // Exploding firecracker sparks + crackling secondary pops
      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const p = this.sparks[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055; // gravity droop
        p.vx *= 0.978;
        p.life -= p.decay;

        // Crackling pop halfway through life
        if (p.crackle && !p.cracklePopped && p.life < 0.42) {
          p.cracklePopped = true;
          for (let k = 0; k < 4; k += 1) {
            const subAng = Math.random() * TWO_PI;
            const subSpd = 0.8 + Math.random() * 1.6;
            this.sparks.push({
              x: p.x,
              y: p.y,
              prevX: p.x,
              prevY: p.y,
              vx: Math.cos(subAng) * subSpd,
              vy: Math.sin(subAng) * subSpd,
              life: 0.45,
              decay: 0.026,
              size: 1.5,
              color: '#fffbeb',
              crackle: false,
              cracklePopped: true,
            });
          }
        }

        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.life * 0.9);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, TWO_PI);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  const celebrationBg = new CelebrationBackground(els.celebrationCanvas);

  // Before Dec 31, 2026 at 11:00 PM local time: show "in Advance";
  // from 11:00 PM on Dec 31, 2026 onward: show "Happy New Year 2027" only.
  const NEW_YEAR_SWITCH_AT = new Date(2026, 11, 31, 23, 0, 0).getTime();
  let lastAdvanceState = null;

  function isAdvanceNewYearPeriod() {
    return Date.now() < NEW_YEAR_SWITCH_AT;
  }

  function getNewYearHeadingText() {
    return isAdvanceNewYearPeriod()
      ? 'HAPPY NEW YEAR 2027 IN ADVANCE'
      : 'HAPPY NEW YEAR 2027';
  }

  function getNewYearPhrase() {
    return isAdvanceNewYearPeriod()
      ? 'Happy New Year 2027 in Advance'
      : 'Happy New Year 2027';
  }

  function updateGreetingPhaseText() {
    const isAdvance = isAdvanceNewYearPeriod();
    if (lastAdvanceState === isAdvance) return;
    lastAdvanceState = isAdvance;

    const headingText = getNewYearHeadingText();
    document.querySelectorAll('.hero-title .shimmer-text').forEach((el) => {
      el.textContent = headingText;
    });
    document.querySelectorAll('.hero-title').forEach((el) => {
      el.classList.toggle('hero-title-advance', isAdvance);
    });

    const params = new URLSearchParams(window.location.search);
    const senderName = sanitizeName(params.get('from') || '');
    if (senderName) {
      document.title = `🎉 ${getNewYearPhrase()} from ${senderName} – Spin & Win`;
    }
  }

  /* ------------------------------------------------------------------------
     Receiver Personalization (?from=)
     ------------------------------------------------------------------------ */
  function initReceiverPersonalization() {
    const params = new URLSearchParams(window.location.search);
    const rawFrom = params.get('from');
    const senderName = sanitizeName(rawFrom || '');

    if (senderName) {
      els.senderNameHighlight.textContent = senderName;
      els.senderQuickBadge.textContent =
        `May 2027 bring lots of happiness, prosperity, good health, and success! — Best Wishes, ${senderName} ❤️`;
      els.personalizedHeroBanner.classList.remove('hidden');
      els.defaultHeroBanner.classList.add('hidden');
      document.title = `🎉 ${getNewYearPhrase()} from ${senderName} – Spin & Win`;
    } else {
      els.personalizedHeroBanner.classList.add('hidden');
      els.defaultHeroBanner.classList.remove('hidden');
    }
  }

  /* ------------------------------------------------------------------------
     New Year 2027 Countdown
     ------------------------------------------------------------------------ */
  function initCountdown() {
    const targetTime = new Date(2027, 0, 1, 0, 0, 0).getTime();

    function update() {
      updateGreetingPhaseText();
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        els.countdownGrid.classList.add('hidden');
        els.countdownLabel.textContent = '🎆 Happy New Year 2027!';
        els.countdownArrived.classList.remove('hidden');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      els.cdDays.textContent = String(days).padStart(2, '0');
      els.cdHours.textContent = String(hours).padStart(2, '0');
      els.cdMinutes.textContent = String(minutes).padStart(2, '0');
      els.cdSeconds.textContent = String(seconds).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
     Spin & Win Wheel Engine
     ------------------------------------------------------------------------ */
  const wheelState = {
    spinsLeft: 1,
    lastPrize: 'None yet',
    isSpinning: false,
    // Start rotation so slice 3 faces top cleanly on load
    currentRotation: normalizeAngle(POINTER_ANGLE - 3.5 * SLICE_ANGLE),
    lastTickSliceIndex: -1,
  };

  function loadSpinState() {
    try {
      // Clear any legacy reserve spin count so spins never stack across visits
      localStorage.removeItem(STORAGE_KEYS.spins);
      const freeUsed = localStorage.getItem(STORAGE_KEYS.freeSpinUsed) === '1';
      wheelState.spinsLeft = freeUsed ? 0 : 1;

      const savedPrize = localStorage.getItem(STORAGE_KEYS.lastPrize);
      if (savedPrize) {
        wheelState.lastPrize = savedPrize;
      }
    } catch (_) {
      // Ignore localStorage failures in private mode
    }
    renderSpinStatus();
  }

  function saveSpinState() {
    try {
      // Never persist reserve spins; only track that the initial free spin was used
      localStorage.removeItem(STORAGE_KEYS.spins);
      localStorage.setItem(STORAGE_KEYS.freeSpinUsed, '1');
      localStorage.setItem(STORAGE_KEYS.lastPrize, wheelState.lastPrize);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function renderSpinStatus() {
    els.spinCountDisplay.textContent = String(wheelState.spinsLeft);
    els.lastPrizeDisplay.textContent = wheelState.lastPrize;

    const disableButtons = wheelState.isSpinning;
    els.spinNowBtn.disabled = disableButtons;
    els.centerSpinBtn.disabled = disableButtons;

    if (!wheelState.isSpinning && wheelState.spinsLeft <= 0) {
      els.noSpinAlert.classList.remove('hidden');
    } else {
      els.noSpinAlert.classList.add('hidden');
    }
  }

  function getSliceAtRotation(rotation) {
    const relative = normalizeAngle(POINTER_ANGLE - rotation);
    const index = Math.floor(relative / SLICE_ANGLE) % SLICE_COUNT;
    return WHEEL_SLICES[index];
  }

  // Preload real iPhone 18 Pro Max image for the wheel's dream teaser slice
  const iphoneSliceImage = new Image();
  let iphoneSliceImageReady = false;
  iphoneSliceImage.onload = () => {
    iphoneSliceImageReady = true;
    drawWheel();
  };
  iphoneSliceImage.src = 'assets/iphone-18-pro-max.jpg';

  function drawWheel() {
    const canvas = els.wheelCanvas;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);

    // Outer metallic gold rim
    const rimGrad = ctx.createRadialGradient(cx, cy, outerRadius - 14, cx, cy, outerRadius + 8);
    rimGrad.addColorStop(0, '#fff3b0');
    rimGrad.addColorStop(0.5, '#f59e0b');
    rimGrad.addColorStop(1, '#78350f');
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius + 6, 0, TWO_PI);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Draw the 6 visual wedges
    for (let i = 0; i < SLICE_COUNT; i += 1) {
      const slice = WHEEL_SLICES[i];
      const startAngle = wheelState.currentRotation + i * SLICE_ANGLE;
      const endAngle = startAngle + SLICE_ANGLE;
      const midAngle = startAngle + SLICE_ANGLE / 2;

      const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, outerRadius - 8);
      grad.addColorStop(0, slice.accentColor);
      grad.addColorStop(1, slice.color);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerRadius - 8, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Golden divider line
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255, 232, 133, 0.85)';
      ctx.stroke();

      // Slice text & icon
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      // Icon or real iPhone 18 Pro Max thumbnail
      if (slice.id === 'iphone-dream' && iphoneSliceImageReady) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(outerRadius - 32, 0, 17, 0, TWO_PI);
        ctx.clip();
        ctx.drawImage(iphoneSliceImage, outerRadius - 49, -17, 34, 34);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(outerRadius - 32, 0, 17, 0, TWO_PI);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffd700';
        ctx.stroke();
      } else {
        ctx.font = '24px sans-serif';
        ctx.fillText(slice.icon, outerRadius - 24, 0);
      }

      // Main label
      ctx.fillStyle = slice.textColor;
      ctx.font = '700 15px "Plus Jakarta Sans", Poppins, sans-serif';
      ctx.fillText(slice.label, outerRadius - 56, -9);

      // Sub label
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.font = '500 12px "Plus Jakarta Sans", Poppins, sans-serif';
      ctx.fillText(slice.subLabel, outerRadius - 56, 11);

      ctx.restore();
    }

    // Rim decorative twinkling LED bulbs
    const bulbCount = 18;
    const blinkPhase = Math.floor(Date.now() / 380) % 2;
    for (let b = 0; b < bulbCount; b += 1) {
      const angle = wheelState.currentRotation + (b * TWO_PI) / bulbCount;
      const bx = cx + Math.cos(angle) * (outerRadius - 1);
      const by = cy + Math.sin(angle) * (outerRadius - 1);
      const isLit = b % 2 === blinkPhase;
      ctx.beginPath();
      ctx.arc(bx, by, isLit ? 4.8 : 3.6, 0, TWO_PI);
      ctx.fillStyle = isLit ? '#fffbeb' : '#f59e0b';
      ctx.fill();
    }
  }

  /**
   * Builds a strictly increasing rotation lookup table from startRot to targetRot.
   * Slows down smoothly whenever the pointer passes across the iPhone Dream Prize
   * slice in the final portion of the spin, creating high suspense without ever
   * stopping on the iPhone.
   */
  function buildSuspenseRotationCurve(startRot, targetRot, steps = 260) {
    const totalDelta = targetRot - startRot;

    // First pass: base deceleration profile to estimate angle at each step
    const baseWeights = [];
    let baseSum = 0;
    for (let k = 0; k < steps; k += 1) {
      const u = k / (steps - 1);
      const w = Math.pow(1 - u, 2.35) + 0.022;
      baseWeights.push(w);
      baseSum += w;
    }

    // Second pass: apply smooth slowdown whenever pointer nears slice 0 (iPhone)
    // during the final half of the spin
    const finalWeights = [];
    let finalSum = 0;
    let running = 0;
    for (let k = 0; k < steps; k += 1) {
      running += baseWeights[k];
      const approxU = running / baseSum;
      const approxRot = startRot + approxU * totalDelta;
      const relative = normalizeAngle(POINTER_ANGLE - approxRot);

      // Distance from center of iPhone slice (slice 0: 0..SLICE_ANGLE)
      const iphoneCenter = SLICE_ANGLE * 0.5;
      let dist = Math.abs(relative - iphoneCenter);
      if (dist > Math.PI) dist = TWO_PI - dist;

      let suspenseFactor = 1;
      if (approxU > 0.48 && dist < SLICE_ANGLE * 0.8) {
        const normalizedDist = dist / (SLICE_ANGLE * 0.55);
        suspenseFactor = 1 - 0.68 * Math.exp(-(normalizedDist * normalizedDist));
      }

      const w = baseWeights[k] * suspenseFactor;
      finalWeights.push(w);
      finalSum += w;
    }

    // Integrate into monotonically increasing angles in [startRot, targetRot]
    const angles = [startRot];
    let acc = 0;
    for (let k = 0; k < steps; k += 1) {
      acc += finalWeights[k];
      angles.push(startRot + (acc / finalSum) * totalDelta);
    }
    angles[angles.length - 1] = targetRot;
    return angles;
  }

  function sampleCurve(curve, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (curve.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    if (idx >= curve.length - 1) return curve[curve.length - 1];
    return curve[idx] + (curve[idx + 1] - curve[idx]) * frac;
  }

  function spinWheel() {
    if (wheelState.isSpinning) return;

    if (wheelState.spinsLeft <= 0) {
      els.noSpinAlert.classList.remove('hidden');
      els.noSpinAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      showToast('No spins left! Click "WATCH AD & GET EXTRA SPIN" to unlock +1 spin.');
      els.watchAdBtn.focus();
      return;
    }

    wheelState.spinsLeft = 0;
    wheelState.isSpinning = true;
    saveSpinState();
    renderSpinStatus();

    // Pick winner strictly from the 5 selectable reward categories (never iPhone)
    const winnerIndex = Math.floor(Math.random() * SELECTABLE_REWARDS.length);
    const winner = SELECTABLE_REWARDS[winnerIndex];

    // Safe margin inside the chosen selectable slice (18%..82% of slice width)
    const offsetInsideSlice = SLICE_ANGLE * (0.18 + Math.random() * 0.64);
    const targetMod = normalizeAngle(
      POINTER_ANGLE - (winner.visualIndex * SLICE_ANGLE + offsetInsideSlice)
    );
    const currentMod = normalizeAngle(wheelState.currentRotation);
    const deltaMod = normalizeAngle(targetMod - currentMod);

    const fullSpins = 5 + Math.floor(Math.random() * 2); // 5 or 6 full rotations
    const startRot = wheelState.currentRotation;
    const targetRot = startRot + fullSpins * TWO_PI + deltaMod;

    // Runtime safeguard: confirm targetRot lands on the chosen selectable reward, never iPhone
    const verifiedLanding = getSliceAtRotation(targetRot);
    if (!verifiedLanding.selectable || verifiedLanding.id !== winner.id) {
      // Should never occur, but keeps invariant ironclad
      wheelState.spinsLeft = 1;
      wheelState.isSpinning = false;
      renderSpinStatus();
      return;
    }

    const curve = buildSuspenseRotationCurve(startRot, targetRot);
    const durationMs = 5400;
    const startTime = performance.now();
    wheelState.lastTickSliceIndex = getSliceAtRotation(startRot).visualIndex;

    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      wheelState.currentRotation = sampleCurve(curve, progress);
      drawWheel();

      const currentSlice = getSliceAtRotation(wheelState.currentRotation);
      if (currentSlice.visualIndex !== wheelState.lastTickSliceIndex) {
        wheelState.lastTickSliceIndex = currentSlice.visualIndex;
        audio.playTick(currentSlice.id === 'iphone-dream');
      }

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        finishSpin(winner);
      }
    }

    requestAnimationFrame(frame);
  }

  function finishSpin(winner) {
    wheelState.isSpinning = false;
    wheelState.lastPrize = winner.fullTitle;

    // Never stack > 1 spin; Extra Spin grants 1 active try in memory only (0 if user leaves)
    if (winner.isExtraSpin) {
      wheelState.spinsLeft = 1;
    } else {
      wheelState.spinsLeft = 0;
    }

    saveSpinState();
    renderSpinStatus();

    audio.playWinFanfare(winner.isExtraSpin);
    celebrationBg.burstCelebration();
    openPrizeModal(winner);
  }

  /* ------------------------------------------------------------------------
     Prize Celebration Popup Modal
     ------------------------------------------------------------------------ */
  function openPrizeModal(prize) {
    els.prizeModalIcon.textContent = prize.icon;
    els.prizeModalTitle.textContent = prize.isExtraSpin
      ? 'Bonus Extra Spin Unlocked!'
      : '🎉 Congratulations!';
    els.prizeModalReward.textContent = prize.fullTitle;
    els.prizeModalDesc.textContent = prize.description;

    if (prize.claimUrl && els.claimSurpriseBtn) {
      els.claimSurpriseBtn.href = prize.claimUrl;
      els.claimSurpriseBtn.textContent = prize.claimLabel || '🎁 Claim Reward Now';
      els.claimSurpriseBtn.classList.remove('hidden');
    } else if (els.claimSurpriseBtn) {
      els.claimSurpriseBtn.classList.add('hidden');
    }

    if (prize.isExtraSpin) {
      els.tryAgainBtn.classList.remove('hidden');
    } else {
      els.tryAgainBtn.classList.add('hidden');
    }

    els.prizeModal.classList.remove('hidden');
  }

  function closePrizeModal() {
    els.prizeModal.classList.add('hidden');
  }

  /* ------------------------------------------------------------------------
     Simulated 10-Second Demo Ad Experience
     ------------------------------------------------------------------------ */
  const AD_DURATION_MS = 10000;
  let adInterval = null;
  let adUnlockAt = 0;
  let adRewardReady = false;

  function syncAdCountdown() {
    if (els.adModal.classList.contains('hidden')) return;

    const remainingMs = Math.max(0, adUnlockAt - Date.now());
    const remainingSec = Math.ceil(remainingMs / 1000);
    const pct = Math.min(100, ((AD_DURATION_MS - remainingMs) / AD_DURATION_MS) * 100);

    els.adCountdownNumber.textContent = String(remainingSec);
    els.adProgressBar.style.width = `${pct}%`;

    if (remainingMs <= 0) {
      clearInterval(adInterval);
      adInterval = null;
      if (!adRewardReady) {
        adRewardReady = true;
        els.adCountdownRing.classList.add('hidden');
        els.adUnlockIcon.classList.remove('hidden');
        els.adTopTimerText.textContent = 'Reward Unlocked ✓';
        els.adModalTitle.textContent = 'Extra Spin Unlocked!';
        els.adStatusText.textContent = 'Welcome back! Tap below to claim your +1 Extra Spin.';
        els.claimAdSpinBtn.classList.remove('hidden');
        els.closeAdModalBtn.classList.remove('hidden');
        audio.playWinFanfare(true);
      }
      return;
    }

    els.adTopTimerText.textContent = `Ad Opened • ${remainingSec}s Remaining`;
    els.adStatusText.innerHTML =
      `Ad opened in a new tab—return after <strong id="adWaitSeconds">${remainingSec}</strong>s to claim your +1 Extra Spin!`;
  }

  function openDemoAdModal() {
    if (wheelState.isSpinning) {
      showToast('Wait for the wheel to finish spinning first!');
      return;
    }

    if (wheelState.spinsLeft >= 1) {
      showToast('You already have 1 spin ready—click SPIN NOW!');
      els.spinNowBtn.focus();
      return;
    }

    if (AD_CONFIG.directLinkUrl) {
      window.open(AD_CONFIG.directLinkUrl, '_blank', 'noopener,noreferrer');
    }

    clearInterval(adInterval);
    adUnlockAt = Date.now() + AD_DURATION_MS;
    adRewardReady = false;

    els.adUnlockIcon.classList.add('hidden');
    els.adCountdownRing.classList.remove('hidden');
    els.adModalTitle.textContent = 'Unlocking +1 Extra Spin';
    els.claimAdSpinBtn.classList.add('hidden');
    els.closeAdModalBtn.classList.add('hidden');
    els.adModal.classList.remove('hidden');

    syncAdCountdown();
    adInterval = setInterval(syncAdCountdown, 250);
  }

  function closeDemoAdModal() {
    clearInterval(adInterval);
    adInterval = null;
    els.adModal.classList.add('hidden');
  }

  function handleAdCloseClick() {
    if (adRewardReady) {
      claimDemoAdSpin();
    } else {
      closeDemoAdModal();
    }
  }

  function claimDemoAdSpin() {
    // Do not reserve/stack spins: grant 1 spin and immediately spin the wheel
    wheelState.spinsLeft = 1;
    closeDemoAdModal();
    document.getElementById('spin-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
    spinWheel();
  }

  /* ------------------------------------------------------------------------
     Unified Post-Spin Create & Share (Wishes + WhatsApp)
     ------------------------------------------------------------------------ */
  /* ------------------------------------------------------------------------
     Personalized Wish Card Image Generator (Ornamental Bokeh 1080x1080)
     ------------------------------------------------------------------------ */
  function drawCardSparkle(ctx, cx, cy, size, alpha) {
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 1.45);
    glow.addColorStop(0, `rgba(255, 245, 100, ${alpha})`);
    glow.addColorStop(0.45, `rgba(245, 225, 65, ${alpha * 0.42})`);
    glow.addColorStop(1, 'rgba(245, 225, 65, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 1.45, 0, TWO_PI);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 246, 125, ${alpha})`;
    ctx.beginPath();
    const inner = size * 0.22;
    for (let i = 0; i < 8; i += 1) {
      const rad = i % 2 === 0 ? size : inner;
      const ang = (i * Math.PI) / 4;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCardOrnament(ctx, cx, cy, flipY = false) {
    ctx.save();
    ctx.translate(cx, cy);
    if (flipY) ctx.scale(1, -1);
    ctx.strokeStyle = '#4a312c';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.scale(dir, 1);

      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(14, -18, 44, -24, 54, -6);
      ctx.bezierCurveTo(60, 6, 44, 16, 34, 6);
      ctx.stroke();

      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(18, 8);
      ctx.bezierCurveTo(72, 28, 168, 26, 242, 6);
      ctx.bezierCurveTo(286, -8, 308, -32, 288, -46);
      ctx.bezierCurveTo(268, -60, 244, -44, 254, -26);
      ctx.bezierCurveTo(262, -12, 280, -18, 276, -32);
      ctx.stroke();

      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(68, 10);
      ctx.bezierCurveTo(114, -22, 178, -32, 216, -8);
      ctx.bezierCurveTo(234, 6, 222, 24, 202, 16);
      ctx.stroke();

      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(124, 16);
      ctx.bezierCurveTo(150, 36, 188, 34, 194, 16);
      ctx.stroke();

      ctx.restore();
    });

    ctx.fillStyle = '#4a312c';
    ctx.beginPath();
    ctx.arc(0, -12, 4.5, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  function buildWishImageCanvas(name) {
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Soft warm tan-to-cream gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#847064');
    bgGrad.addColorStop(0.30, '#b8a594');
    bgGrad.addColorStop(0.62, '#e5dbcb');
    bgGrad.addColorStop(1, '#f9f4ea');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const radialGlow = ctx.createRadialGradient(W / 2, H * 0.72, 40, W / 2, H * 0.72, W * 0.56);
    radialGlow.addColorStop(0, 'rgba(255, 252, 242, 0.72)');
    radialGlow.addColorStop(1, 'rgba(255, 252, 242, 0)');
    ctx.fillStyle = radialGlow;
    ctx.fillRect(0, 0, W, H);

    // Gentle out-of-focus bokeh lights along the left & right sides
    const bokehSpots = [
      [88, 120, 68, 'rgba(255,255,255,0.22)'], [175, 225, 52, 'rgba(255,238,130,0.23)'],
      [70, 315, 58, 'rgba(255,255,255,0.19)'], [145, 430, 44, 'rgba(255,236,120,0.17)'],
      [82, 540, 50, 'rgba(255,255,255,0.14)'], [195, 105, 42, 'rgba(255,255,255,0.16)'],
      [985, 125, 70, 'rgba(255,255,255,0.22)'], [905, 235, 54, 'rgba(255,240,135,0.23)'],
      [1005, 345, 56, 'rgba(255,255,255,0.19)'], [930, 445, 44, 'rgba(255,236,120,0.17)'],
      [995, 555, 48, 'rgba(255,255,255,0.14)'], [875, 100, 42, 'rgba(255,255,255,0.16)'],
    ];
    bokehSpots.forEach(([x, y, r, color]) => {
      const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(0.75, color);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TWO_PI);
      ctx.fill();
    });

    // Delicate golden star sparkles along the sides
    const stars = [
      [82, 170, 22, 0.84], [155, 110, 16, 0.7], [125, 290, 24, 0.86], [75, 420, 17, 0.7],
      [155, 515, 15, 0.64], [998, 175, 22, 0.84], [920, 115, 16, 0.7], [955, 295, 24, 0.86],
      [1005, 425, 17, 0.7], [925, 520, 15, 0.64],
    ];
    stars.forEach(([x, y, s, a]) => drawCardSparkle(ctx, x, y, s, a));

    // Top calligraphic swirl divider
    drawCardOrnament(ctx, W / 2, 155, false);

    // Classic bold serif stacked title "HAPPY NEW YEAR 2027"
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#442b27';
    ctx.font = '700 84px Georgia, "Times New Roman", serif';
    ctx.fillText('HAPPY', W / 2, 265);
    ctx.fillText('NEW', W / 2, 362);
    ctx.fillText('YEAR', W / 2, 459);

    ctx.font = '700 62px Georgia, "Times New Roman", serif';
    ctx.fillText('2027', W / 2, 548);

    if (isAdvanceNewYearPeriod()) {
      ctx.fillStyle = '#7c5347';
      ctx.font = '700 28px Georgia, "Times New Roman", serif';
      ctx.fillText('IN ADVANCE', W / 2, 594);
    }

    // Bottom calligraphic swirl divider
    drawCardOrnament(ctx, W / 2, isAdvanceNewYearPeriod() ? 642 : 618, true);

    // Centered wishing message in dark brown sans-serif font
    ctx.fillStyle = '#4c3631';
    ctx.font = '500 30px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText('Warmest thoughts and best wishes for a', W / 2, 735);
    ctx.fillText('Happy New Year. May peace, love, and', W / 2, 783);
    ctx.fillText('prosperity follow you always.', W / 2, 831);

    // Bold dark brown sender signature
    ctx.fillStyle = '#3e2622';
    ctx.font = '700 34px Georgia, "Times New Roman", serif';
    ctx.fillText(`Best Wishes 2027 — ${name}`, W / 2, 934, W - 120);

    return canvas;
  }

  function generateWishImageFile(name) {
    return new Promise((resolve) => {
      try {
        const canvas = buildWishImageCanvas(name);
        canvas.toBlob((blob) => {
          if (!blob) {
            resolve(null);
            return;
          }
          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'friend';
          resolve(new File([blob], `happy-new-year-2027-${slug}.png`, { type: 'image/png' }));
        }, 'image/png');
      } catch (_) {
        resolve(null);
      }
    });
  }

  function buildWishText(name) {
    return (
      `🎉 ${getNewYearPhrase()}! 🎉\n\n` +
      `May 2027 bring endless happiness, good health, peace, and success to you and your family! ✨\n` +
      `— Best Wishes from ${name} ❤️`
    );
  }

  function updateShareLinkPreview() {
    const name = sanitizeName(els.userNameInput.value);
    const personalUrl = buildPersonalizedShareUrl(name);

    els.shareUrlPreview.textContent = personalUrl;
    els.shareUrlPreview.href = personalUrl;

    if (name) {
      const waMessage = buildWhatsAppMessage(name);
      els.whatsappShareBtn.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(waMessage)}`;
    } else {
      els.whatsappShareBtn.href = 'https://api.whatsapp.com/send';
    }
    els.instagramShareBtn.href = 'https://www.instagram.com/direct/inbox/';
  }

  function renderWishCard(name) {
    els.generatedWishText.textContent = buildWishText(name);
    els.generatedWishCard.classList.remove('hidden');
  }

  function downloadWishImage(name) {
    try {
      const canvas = buildWishImageCanvas(name);
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'friend';
      const link = document.createElement('a');
      link.download = `happy-new-year-2027-${slug}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch (_) {
      return false;
    }
  }

  function buildWhatsAppMessage(name) {
    const personalUrl = buildPersonalizedShareUrl(name);
    return (
      `🎉 ${getNewYearPhrase()}! 🎉\n\n` +
      `May 2027 bring endless happiness, good health, peace, and success to you and your family! ✨\n` +
      `— Best Wishes from ${name} ❤️\n\n` +
      `✨ Tap this link to create your own wish & share with family and friends:\n` +
      `${personalUrl}`
    );
  }

  function requireUserName() {
    const name = sanitizeName(els.userNameInput.value);
    if (!name) {
      els.nameError.classList.remove('hidden');
      els.userNameInput.focus();
      return '';
    }
    els.nameError.classList.add('hidden');
    try {
      localStorage.setItem(STORAGE_KEYS.senderDraft, name);
    } catch (_) {
      // Ignore storage errors
    }
    return name;
  }

  function handleGenerateWish() {
    const name = requireUserName();
    if (!name) return;
    renderWishCard(name);
    updateShareLinkPreview();
    celebrationBg.burstCelebration();
  }

  async function handleWhatsAppShare(event) {
    const name = requireUserName();
    if (!name) {
      event.preventDefault();
      return;
    }

    renderWishCard(name);
    updateShareLinkPreview();

    const personalUrl = buildPersonalizedShareUrl(name);
    const message = buildWhatsAppMessage(name);

    // Share BOTH the generated image + link via Web Share Level 2 when supported
    if (navigator.share && navigator.canShare) {
      const imageFile = await generateWishImageFile(name);
      if (imageFile && navigator.canShare({ files: [imageFile] })) {
        event.preventDefault();
        try {
          await navigator.share({
            files: [imageFile],
            title: `🎉 ${getNewYearPhrase()} from ${name}`,
            text: message,
            url: personalUrl,
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
        window.open(
          `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`,
          '_blank',
          'noopener,noreferrer'
        );
        return;
      }
    }

    // Desktop fallback: download the generated PNG card so user can attach it in WhatsApp Web
    downloadWishImage(name);
    showToast(`Card image downloaded & opening WhatsApp—attach the image to share!`);
  }

  async function handleInstagramShare(event) {
    const name = requireUserName();
    if (!name) {
      event.preventDefault();
      return;
    }

    renderWishCard(name);
    updateShareLinkPreview();

    const personalUrl = buildPersonalizedShareUrl(name);
    const message = buildWhatsAppMessage(name);

    // Share generated wish image + clickable link via native share sheet when supported
    if (navigator.share) {
      event.preventDefault();
      const imageFile = await generateWishImageFile(name);
      try {
        if (imageFile && navigator.canShare && navigator.canShare({ files: [imageFile] })) {
          await navigator.share({
            files: [imageFile],
            title: `🎉 Happy New Year 2027 from ${name}`,
            text: message,
            url: personalUrl,
          });
        } else {
          await navigator.share({
            title: `🎉 Happy New Year 2027 from ${name}`,
            text: message,
            url: personalUrl,
          });
        }
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
      return;
    }

    showToast(`Opening Instagram—share your link from ${name}!`);
  }

  /* ------------------------------------------------------------------------
     Event Wiring & Boot
     ------------------------------------------------------------------------ */
  function bindEvents() {
    els.spinNowBtn.addEventListener('click', spinWheel);
    els.centerSpinBtn.addEventListener('click', spinWheel);

    els.closePrizeModalBtn.addEventListener('click', closePrizeModal);
    els.tryAgainBtn.addEventListener('click', () => {
      closePrizeModal();
      spinWheel();
    });
    els.goCreateShareBtn.addEventListener('click', () => {
      closePrizeModal();
      const welcomeEl = document.getElementById('welcome');
      if (welcomeEl) {
        welcomeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      els.userNameInput.classList.remove('input-attention');
      void els.userNameInput.offsetWidth;
      els.userNameInput.classList.add('input-attention');
      setTimeout(() => {
        try {
          els.userNameInput.focus({ preventScroll: true });
        } catch (_) {
          // Skip focus if preventScroll unsupported so header stays visible
        }
      }, 450);
    });

    els.prizeModal.addEventListener('click', (e) => {
      if (e.target === els.prizeModal || e.target.closest('#closePrizeModalBtn')) {
        closePrizeModal();
      }
    });

    els.watchAdBtn.addEventListener('click', openDemoAdModal);
    els.closeAdModalBtn.addEventListener('click', handleAdCloseClick);
    els.claimAdSpinBtn.addEventListener('click', claimDemoAdSpin);

    els.generateWishBtn.addEventListener('click', handleGenerateWish);

    els.createShareForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleGenerateWish();
    });
    els.userNameInput.addEventListener('input', () => {
      const name = sanitizeName(els.userNameInput.value);
      if (name) {
        els.nameError.classList.add('hidden');
        renderWishCard(name);
      } else {
        els.generatedWishCard.classList.add('hidden');
      }
      updateShareLinkPreview();
    });
    els.whatsappShareBtn.addEventListener('click', handleWhatsAppShare);
    els.instagramShareBtn.addEventListener('click', handleInstagramShare);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) syncAdCountdown();
    });
    window.addEventListener('focus', syncAdCountdown);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closePrizeModal();
        if (adRewardReady) closeDemoAdModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Static Bottom Winner Toast (Every 2 Minutes, Auto-Removes)
     ------------------------------------------------------------------------ */
  const STATIC_WINNERS = [
    { name: 'Aarav Sharma', city: 'Mumbai, India', prize: 'iPhone 18 Pro Max' },
    { name: 'Emily Johnson', city: 'New York, USA', prize: 'iPhone 18 Pro Max' },
    { name: 'Liam Carter', city: 'London, UK', prize: 'iPhone 18 Pro Max' },
    { name: 'Priya Patel', city: 'Ahmedabad, India', prize: 'iPhone 18 Pro Max' },
    { name: 'Omar Al-Mansoor', city: 'Dubai, UAE', prize: 'iPhone 18 Pro Max' },
    { name: 'Yuki Tanaka', city: 'Tokyo, Japan', prize: 'iPhone 18 Pro Max' },
    { name: 'Lucas Silva', city: 'São Paulo, Brazil', prize: 'iPhone 18 Pro Max' },
    { name: 'Sophia Müller', city: 'Berlin, Germany', prize: 'iPhone 18 Pro Max' },
    { name: 'Noah Tremblay', city: 'Toronto, Canada', prize: 'iPhone 18 Pro Max' },
    { name: 'Amara Okafor', city: 'Lagos, Nigeria', prize: 'iPhone 18 Pro Max' },
    { name: 'Camille Laurent', city: 'Paris, France', prize: 'iPhone 18 Pro Max' },
    { name: 'Ethan Wright', city: 'Sydney, Australia', prize: 'iPhone 18 Pro Max' },
    { name: 'Min-ji Kim', city: 'Seoul, South Korea', prize: 'iPhone 18 Pro Max' },
    { name: 'Mateo Rivera', city: 'Madrid, Spain', prize: 'iPhone 18 Pro Max' },
    { name: 'Fatima Zahra', city: 'Riyadh, Saudi Arabia', prize: 'iPhone 18 Pro Max' },
    { name: 'Rohan Verma', city: 'Delhi, India', prize: 'iPhone 18 Pro Max' },
  ];

  function initWinnerToastLoop() {
    const toastEl = document.getElementById('winnerToast');
    const titleEl = document.getElementById('winnerToastTitle');
    const msgEl = document.getElementById('winnerToastMsg');
    if (!toastEl || !titleEl || !msgEl) return;

    const INTERVAL_MS = 2 * 60 * 1000; // Every 2 minutes
    const DISPLAY_MS = 6000; // Auto-remove after 6 seconds
    let currentIndex = Math.floor(Math.random() * STATIC_WINNERS.length);
    let hideTimer = null;
    let exitTimer = null;

    function hideWinnerToast() {
      if (toastEl.classList.contains('hidden')) return;
      toastEl.classList.add('winner-toast-exit');
      clearTimeout(exitTimer);
      exitTimer = setTimeout(() => {
        toastEl.classList.add('hidden');
        toastEl.classList.remove('winner-toast-exit');
      }, 350);
    }

    function showNextWinnerToast() {
      if (document.hidden) return;
      const winner = STATIC_WINNERS[currentIndex % STATIC_WINNERS.length];
      currentIndex = (currentIndex + 1) % STATIC_WINNERS.length;

      clearTimeout(hideTimer);
      clearTimeout(exitTimer);
      toastEl.classList.remove('winner-toast-exit', 'hidden');

      titleEl.textContent = `🎉 Congratulations, ${winner.name}!`;
      msgEl.textContent = `${winner.name} from ${winner.city} just won an ${winner.prize}! ${getNewYearPhrase()}!`;

      hideTimer = setTimeout(hideWinnerToast, DISPLAY_MS);
    }

    // Show first winner toast shortly after visitor arrives, then every 2 minutes
    setTimeout(showNextWinnerToast, 5000);
    setInterval(showNextWinnerToast, INTERVAL_MS);
  }

  function init() {
    initReceiverPersonalization();
    initCountdown();
    loadSpinState();
    drawWheel();
    setInterval(() => {
      if (!wheelState.isSpinning && !document.hidden) drawWheel();
    }, 380);

    // Always start with a blank sender name input on page load
    els.userNameInput.value = '';
    try {
      localStorage.removeItem(STORAGE_KEYS.senderDraft);
    } catch (_) {
      // Ignore storage errors
    }

    updateShareLinkPreview();
    bindEvents();
    initWinnerToastLoop();

    // Launch one big firecracker rocket into the sky, blast, then reveal cards & wishes!
    celebrationBg.launchGrandIntroRocket(() => {
      document.body.classList.remove('intro-pending');
    });
  }

  init();
})();
