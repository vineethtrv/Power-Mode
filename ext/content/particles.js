(() => {
  const ns = (globalThis.__PowerMode = globalThis.__PowerMode || {});

  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  class ParticleEngine {
    constructor(maxParticles = 150) {
      this.maxParticles = maxParticles;
      this.particles = [];
      this.rings = [];
      this.activeFlames = [];
      this.lastKeyTime = 0;
      this.lastFlameSpawnTime = 0;
      this.avgKeyInterval = 250;
      this.flameSeq = 0;
      this.canvas = null;
      this.ctx = null;
      this.rafId = null;
      this.dpr = 1;
      this.handleResize = this.resize.bind(this);
      const getUrl = (p) => (globalThis.chrome?.runtime?.getURL ? globalThis.chrome.runtime.getURL(p) : `../${p}`);
      this.flameGifUrl = getUrl('images/flames.gif');
      this.flamePngUrl = getUrl('images/flames.png');
      this.useGif = true;
    }

    setMaxParticles(max) {
      this.maxParticles = Math.max(10, Number(max) || 150);
    }

    ensureCanvas() {
      if (this.canvas && document.documentElement.contains(this.canvas)) {
        return;
      }
      this.canvas = document.createElement('canvas');
      this.canvas.id = '__power-mode-canvas';
      Object.assign(this.canvas.style, {
        position: 'fixed',
        inset: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '2147483647',
      });
      document.documentElement.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', this.handleResize, { passive: true });
    }

    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }

    spawn(x, y, preset = 'particles', textColor = '#ffffff') {
      this.ensureCanvas();

      switch (preset) {
        case 'fireworks':
          this.spawnFireworks(x, y);
          break;
        case 'flames':
          this.spawnFlames(x, y);
          break;
        case 'magic':
          this.spawnMagic(x, y);
          break;
        case 'rift':
          this.spawnRift(x, y);
          break;
        case 'particles':
        default:
          this.spawnParticles(x, y, textColor);
          break;
      }

      if (this.particles.length > this.maxParticles) {
        this.particles.splice(0, this.particles.length - this.maxParticles);
      }

      if (!this.rafId) {
        this.rafId = requestAnimationFrame(() => this.tick());
      }
    }

    spawnClick(x, y, preset = 'ripple') {
      this.ensureCanvas();

      switch (preset) {
        case 'spark':
          this.spawnClickSpark(x, y);
          break;
        case 'confetti':
          this.spawnClickConfetti(x, y);
          break;
        case 'magic':
          this.spawnMagic(x, y);
          break;
        case 'pulse':
          this.spawnClickPulse(x, y);
          break;
        case 'ripple':
        default:
          this.spawnClickRipple(x, y);
          break;
      }

      if (this.particles.length > this.maxParticles) {
        this.particles.splice(0, this.particles.length - this.maxParticles);
      }

      if (!this.rafId) {
        this.rafId = requestAnimationFrame(() => this.tick());
      }
    }

    spawnClickRipple(x, y) {
      this.rings.push({
        x,
        y,
        radius: 4,
        maxRadius: 42,
        alpha: 0.9,
        color: '#38bdf8',
      });
      this.rings.push({
        x,
        y,
        radius: 2,
        maxRadius: 26,
        alpha: 0.75,
        color: '#ffffff',
      });
    }

    spawnClickPulse(x, y) {
      const palette = ['#ff5c72', '#a855f7', '#22d3ee'];
      const color = pick(palette);
      this.rings.push({
        x,
        y,
        radius: 3,
        maxRadius: 48,
        alpha: 0.95,
        color,
      });
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * 2.8,
          vy: Math.sin(angle) * 2.8,
          gravity: 0,
          drag: 0.92,
          size: 2.5,
          alpha: 1,
          decay: 0.045,
          color,
          shape: 'circle',
        });
      }
    }

    spawnClickSpark(x, y) {
      const palette = ['#fde047', '#fb923c', '#ff5c72', '#ffffff'];
      for (let i = 0; i < 14; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(2.2, 6.2);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.14,
          drag: 0.95,
          size: rand(2, 3.8),
          alpha: 1,
          decay: rand(0.03, 0.05),
          color: pick(palette),
          shape: 'circle',
        });
      }
    }

    spawnClickConfetti(x, y) {
      const palette = ['#ff5c72', '#fbbf24', '#34d399', '#38bdf8', '#c084fc'];
      for (let i = 0; i < 16; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(2, 5.8);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.8, 2.2),
          gravity: 0.2,
          drag: 0.96,
          size: rand(3, 5),
          alpha: 1,
          decay: rand(0.02, 0.035),
          color: pick(palette),
          shape: 'rect',
          rotation: rand(0, Math.PI),
          spin: rand(-0.2, 0.2),
        });
      }
    }

    spawnParticles(x, y, textColor) {
      const palette = [textColor, '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'];
      const count = 12;
      for (let i = 0; i < count; i++) {
        const angle = rand(-Math.PI, 0) + rand(-0.35, 0.35);
        const speed = rand(2.2, 5.8);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.6, 1.8),
          gravity: 0.24,
          drag: 0.97,
          size: rand(2.2, 4.4),
          alpha: 1,
          decay: rand(0.026, 0.044),
          color: i < 4 ? textColor : pick(palette),
          shape: 'circle',
        });
      }
    }

    spawnFireworks(x, y) {
      const baseHue = Math.floor(rand(0, 360));
      const accentHue = (baseHue + pick([45, 140, 180])) % 360;

      // Brief central starburst flash
      this.rings.push({
        x,
        y,
        radius: 2,
        maxRadius: rand(18, 26),
        alpha: 0.85,
        color: `hsl(${baseHue}, 100%, 75%)`,
      });

      // Primary firework streaks with comet trails
      const streakCount = 18;
      for (let i = 0; i < streakCount; i++) {
        const angle = (Math.PI * 2 * i) / streakCount + rand(-0.14, 0.14);
        const speed = rand(3.2, 7.8);
        const hue = i % 3 === 0 ? accentHue : (baseHue + rand(-18, 18) + 360) % 360;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.2, 1.2),
          gravity: 0.14,
          drag: 0.93,
          size: rand(1.8, 3),
          alpha: 1,
          decay: rand(0.022, 0.036),
          color: `hsl(${hue}, 100%, 66%)`,
          shape: 'trail',
          trail: [{ x, y }],
        });
      }

      // Secondary twinkling glitter sparks
      const glitterCount = 10;
      for (let i = 0; i < glitterCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(1.2, 4.4);
        const hue = i % 2 === 0 ? baseHue : accentHue;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.1,
          drag: 0.95,
          size: rand(1.4, 2.5),
          alpha: 1,
          decay: rand(0.018, 0.03),
          color: `hsl(${hue}, 100%, 78%)`,
          shape: 'circle',
          twinkle: true,
        });
      }
    }

    spawnFlames(x, y) {
      const now = performance.now();
      if (this.lastKeyTime > 0) {
        const keyDelta = now - this.lastKeyTime;
        this.avgKeyInterval = keyDelta < 1000
          ? this.avgKeyInterval * 0.65 + keyDelta * 0.35
          : 250;
      }
      this.lastKeyTime = now;

      // Debounce more aggressively during fast typing so flames don't overlap excessively
      const cooldown = this.avgKeyInterval >= 220
        ? 0
        : Math.min(200, Math.max(80, Math.round(260 - this.avgKeyInterval)));

      if (now - this.lastFlameSpawnTime < cooldown) {
        return;
      }
      this.lastFlameSpawnTime = now;

      const size = rand(42, 56);
      const img = document.createElement('img');
      const seq = ++this.flameSeq;
      img.src = this.useGif ? `${this.flameGifUrl}?k=${seq}` : this.flamePngUrl;
      img.onerror = () => {
        if (this.useGif) {
          this.useGif = false;
          img.src = this.flamePngUrl;
        }
      };
      img.alt = '';
      Object.assign(img.style, {
        position: 'fixed',
        left: `${Math.round(x - size * 0.5)}px`,
        top: `${Math.round(y - size * 0.88)}px`,
        width: `${Math.round(size)}px`,
        height: `${Math.round(size)}px`,
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: '2147483647',
        transformOrigin: 'center bottom',
      });
      document.documentElement.appendChild(img);
      this.activeFlames.push(img);

      const driftX = rand(-8, 8);
      const anim = img.animate(
        [
          { opacity: 0.95, transform: 'translate3d(0, 4px, 0) scale(0.8)', offset: 0 },
          { opacity: 1, transform: `translate3d(${driftX * 0.4}px, -8px, 0) scale(1.06)`, offset: 0.35 },
          { opacity: 0.9, transform: `translate3d(${driftX * 0.75}px, -16px, 0) scale(1)`, offset: 0.75 },
          { opacity: 0, transform: `translate3d(${driftX}px, -26px, 0) scale(0.9)`, offset: 1 },
        ],
        {
          duration: 900,
          easing: 'ease-out',
          fill: 'forwards',
        }
      );

      const cleanup = () => {
        const idx = this.activeFlames.indexOf(img);
        if (idx !== -1) this.activeFlames.splice(idx, 1);
        img.remove();
      };
      anim.onfinish = cleanup;
      anim.oncancel = cleanup;
    }

    spawnMagic(x, y) {
      const palette = ['#c084fc', '#60a5fa', '#f472b6', '#fde047', '#34d399'];
      const count = 11;
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(0.8, 3.4);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.4, 1.5),
          gravity: -0.02,
          drag: 0.97,
          size: rand(2.5, 5),
          alpha: 1,
          decay: rand(0.018, 0.032),
          color: pick(palette),
          shape: 'star',
          rotation: rand(0, Math.PI),
          spin: rand(-0.12, 0.12),
        });
      }
    }

    spawnRift(x, y) {
      const palette = ['#22d3ee', '#38bdf8', '#a855f7', '#e879f9'];
      this.rings.push({
        x,
        y,
        radius: 3,
        maxRadius: rand(22, 34),
        alpha: 0.9,
        color: pick(palette),
      });

      const count = 9;
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(2.5, 6);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0,
          drag: 0.94,
          size: rand(2.2, 4.4),
          alpha: 1,
          decay: rand(0.03, 0.05),
          color: pick(palette),
          shape: 'diamond',
          rotation: angle,
          spin: 0.08,
        });
      }
    }

    drawStar(ctx, x, y, r, rotation) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * r * 1.4, Math.sin(angle) * r * 1.4);
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * r * 0.45,
          Math.sin(angle + Math.PI / 4) * r * 0.45
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawDiamond(ctx, x, y, r, rotation) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.5);
      ctx.lineTo(r * 0.8, 0);
      ctx.lineTo(0, r * 1.5);
      ctx.lineTo(-r * 0.8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    tick() {
      const ctx = this.ctx;
      if (!ctx) {
        this.rafId = null;
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.radius += (ring.maxRadius - ring.radius) * 0.22;
        ring.alpha -= 0.055;
        if (ring.alpha <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = ring.alpha;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        if (p.trail) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();
        }
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.spin) p.rotation += p.spin;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        const renderAlpha = p.twinkle
          ? Math.max(0, p.alpha * (0.45 + Math.random() * 0.55))
          : Math.max(0, p.alpha);

        ctx.save();
        ctx.globalAlpha = renderAlpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'trail' && p.trail && p.trail.length > 0) {
          ctx.strokeStyle = p.color;
          ctx.lineCap = 'round';
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          this.drawStar(ctx, p.x, p.y, p.size, p.rotation || 0);
        } else if (p.shape === 'diamond') {
          this.drawDiamond(ctx, p.x, p.y, p.size, p.rotation || 0);
        } else if (p.shape === 'rect') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation || 0);
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (this.particles.length > 0 || this.rings.length > 0) {
        this.rafId = requestAnimationFrame(() => this.tick());
      } else {
        this.rafId = null;
      }
    }

    destroy() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.particles = [];
      this.rings = [];
      for (const img of this.activeFlames) {
        img.remove();
      }
      this.activeFlames = [];
      window.removeEventListener('resize', this.handleResize);
      if (this.canvas) {
        this.canvas.remove();
        this.canvas = null;
        this.ctx = null;
      }
    }
  }

  ns.ParticleEngine = ParticleEngine;
})();
