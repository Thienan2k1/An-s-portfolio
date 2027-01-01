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

  /* ---------- Ribbons on the graphics card ----------
     A ribbon is a strip of triangles along its points, so the card has almost nothing to do, also on a large, sharp screen.
     Null where there is no real graphics card: then the lines are drawn with a pen, and the big scene of Home is left out. */
  const FINE = 4; // steps between two points, so that the strip bends smoothly
  const ribbons = (canvas) => {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const VERTEX = `attribute vec2 p, d; attribute vec2 e; attribute vec3 c; uniform highp vec2 size; uniform float grow, dpr;
      varying vec2 at, v; varying vec3 ink;
      void main() { float h = e.y + grow * min(1., e.y * .6); at = p + d * e.x * (h + 1. / dpr); v = vec2(e.x * (h + 1. / dpr), h); ink = c;
        gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., 0., 1.); }`;
    const PIXEL = `precision highp float; varying vec2 at, v; varying vec3 ink; uniform float dpr, alpha, mode; uniform sampler2D picture, calm; uniform vec2 size;
      uniform vec4 box; uniform vec2 way; uniform vec3 a, b, c2, d2;
      void main() {
        if (mode > 2.5) { gl_FragColor = vec4(0., 0., 0., texture2D(calm, at / size).a); return; }
        float edge = clamp((v.y - abs(v.x)) * dpr + .5, 0., 1.) * clamp(v.y * 4., 0., 1.);
        vec3 col = ink;
        if (mode > 1.5) col = texture2D(picture, (at - box.xy) / box.zw).rgb;
        else if (mode > .5) { float t = dot(at, way) / dot(way, way) * 5.;
          col = mix(a, b, clamp(t, 0., 1.)); col = mix(col, c2, clamp(t - 1., 0., 1.)); col = mix(col, d2, clamp(t - 2., 0., 1.)); col = mix(col, a, clamp(t - 3., 0., 1.)); col = mix(col, b, clamp(t - 4., 0., 1.)); }
        gl_FragColor = vec4(col, 1.) * edge * alpha; }`;
    let at, buffer, calm = null, textures = new Map(), W = 1, H = 1, dpr = 1, data = new Float32Array(9 * 4096), size = 0, strips = [];
    const start = () => {
      const program = gl.createProgram();
      for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, PIXEL]]) { const x = gl.createShader(kind); gl.shaderSource(x, text); gl.compileShader(x); gl.attachShader(program, x); }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      at = Object.fromEntries(['size', 'grow', 'dpr', 'alpha', 'mode', 'box', 'way', 'a', 'b', 'c2', 'd2', 'calm'].map((x) => [x, gl.getUniformLocation(program, x)]));
      buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      [['p', 2, 0], ['d', 2, 2], ['e', 2, 4], ['c', 3, 6]].forEach(([x, n, from]) => { const i = gl.getAttribLocation(program, x); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, from * 4); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      textures = new Map();
      gl.uniform1i(at.calm, 1);
      shadeOf = null;
      if (calm) shade(calm);
      return true;
    };
    const load = (picture, kind) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, picture);
      return t;
    };
    // The shape around the words waits in the card's second place for a picture, apart from the pictures of the big scene
    let shadeOf = null;
    const shade = (picture) => {
      calm = picture;
      gl.activeTexture(gl.TEXTURE1);
      if (shadeOf) gl.deleteTexture(shadeOf);
      shadeOf = load(picture, gl.RGBA);
      gl.activeTexture(gl.TEXTURE0);
    };
    if (!start()) return null;
    let gone = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gone = true; });
    canvas.addEventListener('webglcontextrestored', () => { gone = !start(); });
    const bend = (v, j, t, n) => { // through every point, without corners
      const a = v[max(0, j - 1)], b = v[j], c = v[min(n - 1, j + 1)], d = v[min(n - 1, j + 2)];
      return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    };
    const put = (x, y, dx, dy, side, h, r0, g, b) => {
      data[size++] = x; data[size++] = y; data[size++] = dx; data[size++] = dy; data[size++] = side; data[size++] = h; data[size++] = r0; data[size++] = g; data[size++] = b;
    };
    return {
      get gone() { return gone; },
      shade: (picture) => { if (gone) calm = picture; else shade(picture); },
      size: (w, h, sharp) => { W = w; H = h; dpr = sharp; canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp); },
      clear: () => { size = 0; strips = []; },
      // px, py: the points. half: half of the width at each. colour: r, g, b at each, 0 to 255. halo: how much wider its glow is
      add: (px, py, half, n, colour, halo = 0) => {
        const count = (n - 1) * FINE + 1, need = size + count * 18;
        if (need > data.length) { const more = new Float32Array(need * 2); more.set(data); data = more; }
        const from = size / 9;
        let lx = bend(px, 0, 0, n), ly = bend(py, 0, 0, n);
        for (let k = 0; k < count; k++) {
          const j = min(n - 2, (k / FINE) | 0), t = k / FINE - j, x = bend(px, j, t, n), y = bend(py, j, t, n);
          const q = min(k + 1, count - 1), i = min(n - 2, (q / FINE) | 0), u = q / FINE - i, dx = bend(px, i, u, n) - lx, dy = bend(py, i, u, n) - ly, long = hypot(dx, dy) || 1;
          const h = max(0, half[j] + (half[j + 1] - half[j]) * t);
          let r0 = 0, g = 0, b = 0;
          if (colour) { const o = j * 3; r0 = (colour[o] + (colour[o + 3] - colour[o]) * t) / 255; g = (colour[o + 1] + (colour[o + 4] - colour[o + 1]) * t) / 255; b = (colour[o + 2] + (colour[o + 5] - colour[o + 2]) * t) / 255; }
          put(x, y, dy / long, -dx / long, 1, h, r0, g, b); put(x, y, dy / long, -dx / long, -1, h, r0, g, b);
          lx = x; ly = y;
        }
        strips.push({ from, count: count * 2, halo });
      },
      // Everything that was added, in one go. passes: [{ mode: 0 own colour | 1 the rim's colours | 2 the picture, alpha, grow, halo }]
      draw: (passes, { picture, box, inks } = {}) => {
        if (gone) return;
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, size), gl.DYNAMIC_DRAW);
        gl.uniform2f(at.size, W, H); gl.uniform1f(at.dpr, dpr);
        if (picture) { gl.bindTexture(gl.TEXTURE_2D, textures.get(picture)); gl.uniform4f(at.box, ...box); }
        if (inks) { gl.uniform2f(at.way, W, H * 0.6); ['a', 'b', 'c2', 'd2'].forEach((x, i) => gl.uniform3f(at[x], ...inks[i].map((v) => v / 255))); }
        const one = (s, p) => { gl.uniform1f(at.mode, p.mode); gl.uniform1f(at.alpha, p.alpha); gl.uniform1f(at.grow, (p.grow || 0) + (p.halo ? s.halo : 0)); gl.drawArrays(gl.TRIANGLE_STRIP, s.from, s.count); };
        if (passes[0].mode) passes.forEach((p) => strips.filter((s) => !!s.whole === !!p.whole).forEach((s) => one(s, p))); else strips.filter((s) => !s.whole).forEach((s) => passes.forEach((p) => one(s, p)));
        // Last, the shape around the words wipes the lines away, in the same picture
        const all = calm && strips.find((s) => s.whole);
        if (all && !passes[0].mode) { gl.blendFunc(gl.ZERO, gl.SRC_ALPHA); one(all, { mode: 3, alpha: 1 }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
      },
      // One strip as large as the screen
      whole: () => { const from = size / 9; put(0, H / 2, 0, -1, 1, H, 0, 0, 0); put(0, H / 2, 0, -1, -1, H, 0, 0, 0); put(W, H / 2, 0, -1, 1, H, 0, 0, 0); put(W, H / 2, 0, -1, -1, H, 0, 0, 0); strips.push({ from, count: 4, halo: 0, whole: true }); },
      // The picture goes to the card once, before anybody needs it
      keep: (picture) => {
        if (gone || textures.has(picture)) return;
        textures.set(picture, load(picture, gl.RGB));
      },
      has: (picture) => !gone && textures.has(picture),
    };
  };
  // The sheet on which Home's lines open into a picture. ribbon colours as [r, g, b]
  window.pictureSheet = () => {
    const canvas = document.createElement('canvas'), card = ribbons(canvas);
    return card && { canvas, card, rgb };
  };

  window.livingLines = (section, { palette = PALETTE } = {}) => {
    const canvas = document.createElement('canvas'), card = ribbons(canvas), ctx = card ? null : canvas.getContext('2d');
    let colours = read(palette);
    if (!card && !ctx) return { ripple() {}, lean() {}, melt() {} }; // the still drawing stays
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;left:0;top:0;z-index:-1;pointer-events:none';

    let W = 0, H = 0, scale = 1, step = 0, n = 0; // the section, and the points along each line
    let X, mid, fan, px, py, half, tint, rows = [];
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
        [px, py, half] = [0, 1, 2].map(() => new Float32Array(n)); tint = new Float32Array(n * 3);
        rows = [];
      }
      W = w; H = h;
      if (card) card.size(w, h, dpr); else { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0); }
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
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
      const travel = time * 0.125, sway = 0.5 * sin(time * 0.17), sigh = time * 0.19;
      BASES.forEach((base, c) => {
        for (let j = 0; j < n; j++) {
          const t = (X[j] - left) / scale / TILE * TURN;
          mid[c][j] = base + 78 * sin(t + travel + c * 2.1) + 34 * sin(2 * (t + travel) + c * 1.3 + 0.6 + sway);
          fan[c][j] = 27 + 17 * sin(t * 2 + c * 1.7 - sigh);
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
    const dye = (ink) => {
      for (let j = 0; j < n; j++) {
        let [r, gr, b] = colours[ink];
        for (const w of waves) {
          if (!w.colours) continue;
          const a = soft((w.r - hypot(px[j] - w.x, py[j] - w.y)) / 130 + 0.5), to = w.colours[ink];
          const lit = a * (1 - a) * 2.2; // the change itself is pale light, never a muddy mix of two colours
          r += (to[0] - r) * a; gr += (to[1] - gr) * a; b += (to[2] - b) * a;
          r += (255 - r) * lit; gr += (247 - gr) * lit; b += (242 - b) * lit;
        }
        tint[j * 3] = r; tint[j * 3 + 1] = gr; tint[j * 3 + 2] = b;
      }
    };
    const paint = (ink) => {
      if (!waves.length) return `rgb(${colours[ink]})`;
      const g = ctx.createLinearGradient(X[0], 0, X[n - 1], 0);
      dye(ink);
      for (let j = 0; j < n; j++) g.addColorStop(j / (n - 1), `rgb(${tint[j * 3] | 0},${tint[j * 3 + 1] | 0},${tint[j * 3 + 2] | 0})`);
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

    // The lines as windows. trace() gives every line to each(px, py, half, n), each point as thick as swell(x, y, half) says.
    const trace = (swell, each) => {
      shape();
      for (const { c, i, k, width, lift } of rows) {
        for (let j = 0; j < n; j++) {
          px[j] = X[j]; py[j] = (mid[c][j] + (i - 2) * fan[c][j] + k * HIGH) * scale + lift[j];
          half[j] = max(0, swell(px[j], py[j], width * scale / 2));
        }
        each(px, py, half, n);
      }
    };
    let resting = false; // while the picture covers them, the lines cost nothing
    const rest = (on) => { resting = on; canvas.style.visibility = on ? 'hidden' : ''; };
    // While a pointer rests on an answer, the lines draw breath: they are about to open
    let breath = 0, held = 0;
    const lean = (on) => { held = on ? 1 : 0; };

    const draw = () => {
      if (card) card.clear(); else ctx.clearRect(0, 0, W, H);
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
          px[j] = x; py[j] = y; half[j] = width * scale / 2 * grow * (1 + breath * 1.5);
          if (y < top) top = y;
          if (y > low) low = y;
        }
        if (low < -30 || top > H + 30) continue;
        if (card) { dye(ink); card.add(px, py, half, n, tint, (HALO - width) / 2 * scale); continue; }
        ctx.fillStyle = paint(ink);
        ctx.globalAlpha = 0.13; ribbon((HALO - width) / 2 * scale);
        ctx.globalAlpha = 1; ribbon(0);
      }
      if (card) { if (calm) card.whole(); card.draw([{ mode: 0, alpha: 0.13, halo: true }, { mode: 0, alpha: 1 }]); }
      else if (calm) { ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(calm, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    };
    // The shape around the words (app.js draws it). It is part of every picture, never a CSS mask over the canvas:
    // Chrome on Windows left that mask out of single pictures, and the lines flashed behind the words.
    let calm = null;
    const melt = (shape) => { calm = shape; card?.shade(shape); if (W) draw(); };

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
      breath += (held - breath) * min(1, dt * 7);
      while (waves.length && waves[0].age >= WAVE) colours = waves.shift().colours || colours;
      if (resting) return;
      if (!phone.matches) { part(dt / 2); part(dt / 2); }
      draw();
    };
    const run = () => {
      const go = seen && !still.matches && !document.documentElement.classList.contains('shelved');
      if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!go) { cancelAnimationFrame(frame); frame = 0; mouse.on = false; settle(); draw(); }
    };
    still.addEventListener('change', run);
    for (const kind of ['shelved', 'unshelved']) document.addEventListener(kind, run); // another page lies over this one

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
    canvas.addEventListener('webglcontextrestored', () => { if (W) draw(); });
    return { ripple, canvas, trace, lean, rest, melt };
  };
})();
