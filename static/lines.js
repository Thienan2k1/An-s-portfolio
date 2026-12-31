// The living lines: the drawing of lines.svg, moving slowly on a canvas behind a loud section.
//   const lines = livingLines(section, { palette });
//   lines.ripple(x, y, palette);
// x, y: a point on the screen, like clientX and clientY of a click.
// palette: 5 colours, and if you like a 6th for the single green accent line. Without one, the wave keeps the colours.
// style.css needs one rule, to put the still drawing away:  .living.living.living::before{content:none}
(() => {
  const PALETTE = ['#FF8A3D', '#FF5FA8', '#FFC23D', '#5FE0F0', '#FF5FA8', '#C8F04A'];
  const WIDTHS = [9, 13, 7, 11, 6], BASES = [110, 445, 780], HALO = 38; // the same numbers as lines() in build.mjs
  const TILE = 1600, HIGH = 1000, TURN = Math.PI * 2;
  const WAVE = 0.95; // seconds a wave needs to reach the farthest corner
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(hover: none)');
  const { sin, cos, exp, hypot, max, min } = Math;
  const soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

  // Any colour that CSS knows, as [red, green, blue]
  const pen = document.createElement('canvas').getContext('2d');
  const rgb = (colour) => { pen.fillStyle = '#000'; pen.fillStyle = colour; return [1, 3, 5].map((i) => parseInt(pen.fillStyle.slice(i, i + 2), 16)); };
  const read = (palette) => PALETTE.map((_, i) => rgb(palette[i % palette.length]));

  window.livingLines = (section, { palette = PALETTE } = {}) => {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    let colours = read(palette);
    if (!ctx) return { ripple() {}, shine() {} }; // the still drawing stays
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;left:0;top:0;z-index:-1;pointer-events:none;-webkit-mask:var(--calm,none) 0 0/100% 100% no-repeat;mask:var(--calm,none) 0 0/100% 100% no-repeat';

    let W = 0, H = 0, scale = 1, step = 0, n = 0; // the section, and the points along each line
    let X, mid, fan, px, py, half, rows = [];
    let time = 0, life = 0, last = 0, frame = 0, seen = false;
    let waves = [];
    const mouse = { on: false, x: 0, y: 0, scroll: 0 };

    /* ---------- Size ---------- */
    // The lines hang from the top of the section and their size comes from its width only, so a new height (the address
    // bar of a phone) shows more or less of the same lines: nothing stretches and nothing starts again.
    const measure = () => {
      const w = section.clientWidth, h = section.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      const dpr = min(devicePixelRatio || 1, 1.5);
      if (w !== W) {
        scale = max(innerWidth, 1100) / TILE;
        n = max(16, Math.ceil(w / 28)) + 3;
        step = w / (n - 3);
        X = Float32Array.from({ length: n }, (_, j) => (j - 1) * step);
        [mid, fan] = [0, 1].map(() => BASES.map(() => new Float32Array(n)));
        [px, py, half] = [0, 1, 2].map(() => new Float32Array(n));
        rows = [];
      }
      W = w; H = h;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      // One row for each line that can be seen at this height; rows that were there already keep their state
      const old = rows; rows = [];
      BASES.forEach((base, c) => WIDTHS.forEach((width, i) => {
        for (let k = -1; (base + k * HIGH - 210) * scale < h; k++) {
          if ((base + k * HIGH + 210) * scale < 0) continue;
          rows.push(old.find((r) => r.c === c && r.i === i && r.k === k)
            || { c, i, k, width, ink: c === 1 && i === 2 ? 5 : (i + c * 2) % 5, lift: new Float32Array(n), speed: new Float32Array(n) });
        }
      }));
    };

    /* ---------- One picture ---------- */
    // At time 0 this is lines.svg to the pixel. Then the bands travel, breathe, and turn like ribbons of silk.
    const shape = () => {
      const left = (W - TILE * scale) / 2;
      const travel = time * 0.125, sway = 0.5 * sin(time * 0.17), breath = time * 0.19;
      BASES.forEach((base, c) => {
        for (let j = 0; j < n; j++) {
          const t = (X[j] - left) / scale / TILE * TURN;
          mid[c][j] = base + 78 * sin(t + travel + c * 2.1) + 34 * sin(2 * (t + travel) + c * 1.3 + 0.6 + sway);
          fan[c][j] = 27 + 17 * sin(t * 2 + c * 1.7 - breath);
        }
      });
    };

    // How far each wave has come. It leaves fast and settles; its push is gone when it reaches the last corner.
    const roll = () => waves.forEach((w) => {
      const p = w.age / WAVE;
      w.r = w.far * (1 - (1 - p) ** 1.5);
      w.push = min(1, p * 7) * (1 - p * p * p) * max(24, min(44, W * 0.03));
    });

    // The colour of a line along its way: every wave has painted what lies behind it, the newest on top
    const paint = (ink) => {
      if (!waves.length) return `rgb(${colours[ink]})`;
      const g = ctx.createLinearGradient(X[0], 0, X[n - 1], 0);
      for (let j = 0; j < n; j++) {
        let [r, gr, b] = colours[ink];
        for (const w of waves) {
          if (!w.colours) continue;
          const a = soft((w.r - hypot(px[j] - w.x, py[j] - w.y)) / 130 + 0.5), to = w.colours[ink];
          const lit = a * (1 - a) * 2.2; // the change itself is pale light, never a muddy mix of two colours
          r += (to[0] - r) * a; gr += (to[1] - gr) * a; b += (to[2] - b) * a;
          r += (255 - r) * lit; gr += (247 - gr) * lit; b += (242 - b) * lit;
        }
        g.addColorStop(j / (n - 1), `rgb(${r | 0},${gr | 0},${b | 0})`);
      }
      return g;
    };

    // A ribbon along the points: out along its upper edge, back along the lower one, both smooth
    const outline = (pen, thick) => {
      for (const side of [1, -1]) {
        let ax = 0, ay = 0;
        for (let s = 0; s < n; s++) {
          const j = side > 0 ? s : n - 1 - s, a = max(0, j - 1), b = min(n - 1, j + 1);
          const dx = px[b] - px[a], dy = py[b] - py[a], w = side * (thick ? half[j] + thick : half[j]) / (hypot(dx, dy) || 1);
          const x = px[j] + dy * w, y = py[j] - dx * w;
          if (!s) { if (side > 0) pen.moveTo(x, y); else pen.lineTo(x, y); } else pen.quadraticCurveTo(ax, ay, (ax + x) / 2, (ay + y) / 2);
          ax = x; ay = y;
        }
        pen.lineTo(ax, ay);
      }
      pen.closePath();
    };
    const ribbon = (thick) => { ctx.beginPath(); outline(ctx, thick); ctx.fill(); };

    // The lines as windows. trace() draws them into any pen, each point as much thicker as swell(x, y) says.
    const trace = (pen, swell) => {
      shape();
      pen.beginPath();
      for (const { c, i, k, width, lift } of rows) {
        for (let j = 0; j < n; j++) {
          px[j] = X[j]; py[j] = (mid[c][j] + (i - 2) * fan[c][j] + k * HIGH) * scale + lift[j];
          half[j] = max(0, swell(px[j], py[j], width * scale / 2));
        }
        outline(pen, 0);
      }
    };
    // While a pointer rests on an answer, a picture shines through the lines
    let shown = null, glass = 0, goal = 0;
    const shine = (picture) => { if (picture) shown = picture; goal = picture ? 1 : 0; };
    const window_ = () => {
      ctx.save();
      trace(ctx, (x, y, w) => w * (1 + glass * 2.6) - 2.6); // a thin rim keeps the colour of the line
      ctx.clip();
      ctx.globalAlpha = glass;
      const high = min(H, innerHeight), f = max(W / shown.naturalWidth, high / shown.naturalHeight), w = shown.naturalWidth * f, h = shown.naturalHeight * f;
      ctx.drawImage(shown, (W - w) / 2, (high - h) / 2, w, h);
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      shape(); roll();
      for (const row of rows) {
        const { c, i, k, width, ink, lift } = row;
        let top = 1e9, low = -1e9;
        for (let j = 0; j < n; j++) {
          let x = X[j], y = (mid[c][j] + (i - 2) * fan[c][j] + k * HIGH) * scale + lift[j], grow = 1;
          if (life) grow += life * 0.34 * sin(x / scale / 210 + i * 1.9 + c * 2.6 - time * 0.42); // the ribbon turns
          for (const w of waves) {
            const dx = x - w.x, dy = y - w.y, d = hypot(dx, dy), q = (d - w.r) / 95;
            const swell = q > 0 ? exp(-q * q * 2) : exp(-q * q * 0.35) * cos(q * 1.7); // a crest, and one dip after it
            const move = swell * w.push / max(d, 60);
            x += dx * move; y += dy * move;
            grow *= 1 + max(-0.25, swell) * w.push / 38;
          }
          px[j] = x; py[j] = y; half[j] = width * scale / 2 * grow * (1 + glass * 2.6);
          if (y < top) top = y;
          if (y > low) low = y;
        }
        if (low < -30 || top > H + 30) continue;
        ctx.fillStyle = paint(ink);
        ctx.globalAlpha = 0.13; ribbon((HALO - width) / 2 * scale);
        ctx.globalAlpha = 1; ribbon(0);
      }
      if (shown && glass > 0.01) window_();
    };

    /* ---------- The pointer ---------- */
    // Each point of a line hangs on a soft spring. Near the pointer it is pushed up or down, away from it.
    const part = (dt) => {
      const y0 = mouse.y + scrollY - mouse.scroll, reach = 170, open = 46;
      for (const { c, i, k, lift, speed } of rows) {
        for (let j = 0; j < n; j++) {
          let goal = 0;
          if (mouse.on) {
            const dx = (X[j] - mouse.x) / reach, dy = (mid[c][j] + (i - 2) * fan[c][j] + k * HIGH) * scale - y0, v = dy / reach;
            const near = dx * dx + v * v;
            if (near < 6) goal = open * Math.tanh(dy / 26) * exp(-near * 1.6);
          }
          speed[j] += ((goal - lift[j]) * 60 - speed[j] * 9.5) * dt;
          lift[j] += speed[j] * dt;
        }
      }
    };
    const point = (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = section.getBoundingClientRect();
      Object.assign(mouse, { on: true, x: e.clientX - box.left, y: e.clientY - box.top, scroll: scrollY });
    };
    section.addEventListener('pointermove', point, { passive: true });
    section.addEventListener('pointerleave', () => { mouse.on = false; });

    /* ---------- The clock ---------- */
    // Nothing runs while the section is off the screen, and the browser itself gives no frames to a hidden tab.
    const settle = () => { waves.forEach((w) => { colours = w.colours || colours; }); waves = []; };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const gap = now - last;
      if (phone.matches && !waves.length && gap < 30) return; // 30 pictures a second are enough on a phone
      last = now;
      const dt = min(gap / 1000, 0.05);
      life = min(1, life + dt / 3); // it starts from rest, so nobody sees the still drawing go
      time += dt * soft(life);
      waves.forEach((w) => { w.age += dt; });
      glass += (goal - glass) * min(1, dt * 9);
      while (waves.length && waves[0].age >= WAVE) colours = waves.shift().colours || colours;
      if (!phone.matches) { part(dt / 2); part(dt / 2); }
      draw();
    };
    const run = () => {
      const go = seen && !still.matches;
      if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!go) { cancelAnimationFrame(frame); frame = 0; mouse.on = false; settle(); draw(); }
    };
    still.addEventListener('change', run);

    const ripple = (x, y, next) => {
      const to = next ? read(next) : null;
      if (!frame) { if (to) { colours = to; draw(); } return; } // not on the screen, or no motion wanted: just the new colours
      const box = section.getBoundingClientRect(), cx = x - box.left, cy = y - box.top;
      if (waves.length > 4) colours = waves.shift().colours || colours;
      waves.push({ x: cx, y: cy, age: 0, r: 0, push: 0, far: hypot(max(cx, W - cx), max(cy, H - cy)) + 80, colours: to });
    };

    measure(); if (W) draw();
    section.append(canvas);
    section.classList.add('living');
    new ResizeObserver(() => { const w = W, h = H; measure(); if (W && (w !== W || h !== H)) draw(); }).observe(section);
    new IntersectionObserver(([x]) => { seen = x.isIntersecting; run(); }).observe(section);
    return { ripple, canvas, trace, shine };
  };
})();
