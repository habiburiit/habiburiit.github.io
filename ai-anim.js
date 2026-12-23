/* Animated extras for habiburiit.github.io
   1) heroNet  : neural network with signals flowing behind the hero
   2) samurai  : runtime attack detection with AI Performance Counters (illustration)
   3) aispy    : parasitic runtime extension amplifying gradients (illustration)
   Plain canvas, no libraries. Pauses when off screen. Honors reduced motion. */
(function () {
  'use strict';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { blue: '#7fb0ff', blueDim: 'rgba(127,176,255,', white: 'rgba(255,255,255,', orange: '#f36f21', orangeDim: 'rgba(243,111,33,', green: '#39d98a', red: '#ff5a4d', text: '#c9d6ec', mute: '#7f90ab' };
  var MONO = "'JetBrains Mono', ui-monospace, monospace", SANS = "'Inter', system-ui, sans-serif";

  function mount(canvas, draw) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d'), w = 0, h = 0, visible = false, raf = 0, last = 0, t = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (api.onResize) api.onResize(w, h);
      if (!raf) frame(0, true);
    }
    function frame(now, once) {
      var dt = once === true ? 0 : Math.max(0, Math.min(0.05, (now - last) / 1000 || 0));
      last = now; t += dt;
      if (w > 0 && h > 0) { ctx.clearRect(0, 0, w, h); draw(ctx, w, h, t, dt); }
      raf = 0;
      if (visible && !REDUCED && once !== true) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !REDUCED) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    var api = { redraw: function () { if (!raf) frame(0, true); }, onResize: null };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; start(); }, { threshold: 0.01 }).observe(canvas);
    } else { visible = true; }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    window.addEventListener('scroll', function () {
      var r = canvas.getBoundingClientRect();
      visible = r.bottom > 0 && r.top < (window.innerHeight || 0);
      start();
    }, { passive: true });
    window.addEventListener('resize', resize);
    setTimeout(function () { resize(); start(); }, 0);
    return api;
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
  function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------------- 1) HERO NETWORK ---------------- */
  (function () {
    var canvas = document.getElementById('heroNet'); if (!canvas) return;
    var sizes = [4, 6, 8, 8, 6, 3], nodes = [], pulses = [], spawn = 0, mouse = null;
    var api = mount(canvas, function (ctx, w, h, t, dt) {
      var i, j, n, m, p;
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length - 1; i++) for (j = 0; j < nodes[i].length; j++) for (m = 0; m < nodes[i + 1].length; m++) {
        n = nodes[i][j]; p = nodes[i + 1][m];
        ctx.strokeStyle = C.white + (0.055 + 0.07 * Math.max(n.g, p.g)) + ')';
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      spawn -= dt;
      if (spawn <= 0 && pulses.length < 46) {
        spawn = 0.16 + Math.random() * 0.22;
        pulses.push({ l: 0, a: (Math.random() * sizes[0]) | 0, b: (Math.random() * sizes[1]) | 0, p: 0, s: 0.55 + Math.random() * 0.5, hot: Math.random() < 0.14 });
      }
      for (i = pulses.length - 1; i >= 0; i--) {
        p = pulses[i]; p.p += dt * p.s;
        var A = nodes[p.l][p.a], B = nodes[p.l + 1][p.b];
        if (p.p >= 1) {
          B.g = 1; B.hot = p.hot; pulses.splice(i, 1);
          if (p.l + 2 < nodes.length) pulses.push({ l: p.l + 1, a: p.b, b: (Math.random() * sizes[p.l + 2]) | 0, p: 0, s: p.s, hot: p.hot });
          continue;
        }
        var x = A.x + (B.x - A.x) * p.p, y = A.y + (B.y - A.y) * p.p;
        ctx.fillStyle = p.hot ? C.orange : C.blue; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(x, y, p.hot ? 2.6 : 2, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(x, y, p.hot ? 7 : 5, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
      }
      for (i = 0; i < nodes.length; i++) for (j = 0; j < nodes[i].length; j++) {
        n = nodes[i][j]; n.g = Math.max(0, n.g - dt * 1.3);
        var near = 0;
        if (mouse) { var d = Math.hypot(mouse.x - n.x, mouse.y - n.y); near = Math.max(0, 1 - d / 150); }
        var g = Math.max(n.g, near), by = Math.sin(t * 0.6 + n.ph) * 3;
        ctx.fillStyle = (n.hot && n.g > 0.05 ? C.orangeDim : C.blueDim) + (0.16 + 0.75 * g) + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y + by, 3 + 2.5 * g, 0, 6.283); ctx.fill();
        if (g > 0.05) { ctx.strokeStyle = (n.hot && n.g > 0.05 ? C.orangeDim : C.blueDim) + (0.35 * g) + ')'; ctx.beginPath(); ctx.arc(n.x, n.y + by, 8 + 6 * g, 0, 6.283); ctx.stroke(); }
      }
    });
    api.onResize = function (w, h) {
      nodes = [];
      var x0 = w * 0.06, x1 = w * 0.95;
      for (var i = 0; i < sizes.length; i++) {
        var col = [], n = sizes[i], span = Math.min(h * 0.78, n * 78);
        for (var j = 0; j < n; j++) col.push({ x: x0 + (x1 - x0) * i / (sizes.length - 1), y: h / 2 + (n === 1 ? 0 : (j / (n - 1) - 0.5) * span), g: REDUCED ? rnd(i * 9 + j) * 0.6 : 0, hot: false, ph: i * 1.7 + j });
        nodes.push(col);
      }
      pulses = [];
    };
    var home = document.getElementById('home');
    if (home) {
      home.addEventListener('mousemove', function (e) { var r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
      home.addEventListener('mouseleave', function () { mouse = null; });
    }
  })();

  /* ---------------- 2) SAMURAI ---------------- */
  (function () {
    var canvas = document.getElementById('samuraiCanvas'); if (!canvas) return;
    var layers = [5, 7, 7, 4], DUR = 3.4, GAP = 0.7, THR = 0.62;
    var NOM = [412, 968, 731, 205], ADV = [0.04, 0.17, 0.29, 0.41]; /* illustrative counter values */
    var cur = null, next = null, idle = 0.4, trace = [], acc = 0, count = 0, flagged = 0, verdict = null, vt = 0, sid = 1, interacted = false;
    var stat = document.getElementById('samuraiStat');
    for (var k = 0; k < 220; k++) trace.push(0.28);
    function begin(adv) { cur = { adv: adv, t: 0, id: sid++, done: false }; verdict = null; }
    function send(adv) { interacted = true; if (cur && cur.t < DUR) next = adv; else begin(adv); }
    var b1 = document.getElementById('samuraiClean'), b2 = document.getElementById('samuraiAdv');
    if (b1) b1.addEventListener('click', function () { send(false); });
    if (b2) b2.addEventListener('click', function () { send(true); });
    function level(t) {
      if (!cur) return 0.28;
      var prog = cur.t / DUR, bump = Math.sin(Math.PI * Math.min(1, Math.max(0, (prog - 0.1) / 0.6)));
      if (prog > 0.7) bump = 0;
      return cur.adv ? 0.28 + bump * (0.5 + 0.14 * Math.sin(t * 38) + 0.08 * Math.sin(t * 91)) : 0.28 + bump * 0.2;
    }
    mount(canvas, function (ctx, w, h, t, dt) {
      var small = w < 420, pad = small ? 12 : 18, i, j;
      if (REDUCED && !cur) { begin(true); cur.t = DUR * 0.72; verdict = 'adv'; vt = 1; count = 1; flagged = 1; for (i = 0; i < 220; i++) trace[i] = i > 120 && i < 190 ? 0.28 + Math.sin((i - 120) / 70 * Math.PI) * (0.5 + 0.12 * Math.sin(i * 1.9)) : 0.28 + 0.02 * Math.sin(i); }
      if (cur) {
        cur.t += dt;
        if (!cur.done && cur.t >= DUR * 0.72) { cur.done = true; verdict = cur.adv ? 'adv' : 'clean'; vt = 0; count++; if (cur.adv) flagged++; if (stat) stat.textContent = 'inputs ' + count + '  ·  flagged ' + flagged; }
        if (cur.t >= DUR + GAP) { var nx = next; next = null; cur = null; idle = 0; if (nx !== null) begin(nx); }
      } else if (!REDUCED) { idle += dt; if (idle > (interacted ? 2.2 : 0.5)) begin(Math.random() < 0.45); }
      vt += dt;
      acc += dt; while (acc > 1 / 60) { acc -= 1 / 60; trace.push(level(t) + (Math.random() - 0.5) * 0.03); trace.shift(); }

      var topH = h * 0.46, s = Math.min(small ? 62 : 84, topH - 40), tx = pad, ty = (topH - s) / 2 + 8;
      var prog = cur ? cur.t / DUR : 0, show = cur ? ease(cur.t / 0.35) * (cur.t > DUR ? 1 - ease((cur.t - DUR) / GAP) : 1) : 0;
      /* input tile */
      ctx.font = '700 9px ' + MONO; ctx.fillStyle = C.mute; ctx.textAlign = 'left'; ctx.fillText('INPUT', tx, ty - 8);
      ctx.strokeStyle = C.white + '0.18)'; rr(ctx, tx, ty, s, s, 8); ctx.stroke();
      if (cur && show > 0) {
        var g = 6, cs = (s - 8) / g;
        for (i = 0; i < g; i++) for (j = 0; j < g; j++) {
          var v = rnd(cur.id * 53 + i * 7 + j * 13), hue = 205 + 40 * rnd(cur.id + i + j * 3);
          ctx.fillStyle = 'hsla(' + hue + ',55%,' + (30 + 40 * v) + '%,' + show + ')';
          ctx.fillRect(tx + 4 + i * cs, ty + 4 + j * cs, cs - 1, cs - 1);
          if (cur.adv && rnd(cur.id * 91 + i * 17 + j * 29) > 0.72) { ctx.fillStyle = C.orangeDim + (0.55 * show * (0.6 + 0.4 * Math.sin(t * 9 + i + j))) + ')'; ctx.fillRect(tx + 4 + i * cs, ty + 4 + j * cs, cs - 1, cs - 1); }
        }
      }
      /* accelerator layers */
      var vw = small ? 96 : 132, lx0 = tx + s + (small ? 22 : 40), lx1 = w - pad - vw - (small ? 18 : 34), wave = (prog - 0.08) / 0.6 * (layers.length - 1);
      ctx.fillStyle = C.mute; ctx.textAlign = 'center'; ctx.fillText('AI ACCELERATOR', (lx0 + lx1) / 2, 16);
      var pos = [];
      for (i = 0; i < layers.length; i++) { pos.push([]); for (j = 0; j < layers[i]; j++) pos[i].push({ x: lx0 + (lx1 - lx0) * i / (layers.length - 1), y: 30 + (topH - 44) * (j + 0.5) / layers[i] }); }
      for (i = 0; i < layers.length - 1; i++) for (j = 0; j < layers[i]; j++) for (var m = 0; m < layers[i + 1]; m++) {
        var on = cur ? Math.max(0, 1 - Math.abs(wave - i - 0.5) * 1.4) : 0;
        ctx.strokeStyle = C.white + (0.04 + 0.1 * on) + ')'; ctx.beginPath(); ctx.moveTo(pos[i][j].x, pos[i][j].y); ctx.lineTo(pos[i + 1][m].x, pos[i + 1][m].y); ctx.stroke();
      }
      for (i = 0; i < layers.length; i++) for (j = 0; j < layers[i]; j++) {
        var a = cur ? Math.max(0, 1 - Math.abs(wave - i) * 1.1) * (0.35 + 0.65 * rnd(cur.id * 3 + i * 11 + j * 5)) : 0;
        var hot = cur && cur.adv && rnd(cur.id * 7 + i * 3 + j * 19) > 0.55;
        ctx.fillStyle = (hot ? C.orangeDim : C.blueDim) + (0.18 + 0.8 * a) + ')';
        ctx.beginPath(); ctx.arc(pos[i][j].x, pos[i][j].y, (small ? 3.5 : 4.5) + 2 * a, 0, 6.283); ctx.fill();
      }
      /* intermediate AI Performance Counters: one per layer, feeding TANTO */
      var vx = w - pad - vw, vy = ty - 4, vh = s + 8;
      var cw = Math.min(small ? 38 : 76, (lx1 - lx0) / (layers.length - 1) - 6), apcH = small ? 32 : 38, apcY = topH + 8, midY = apcY + apcH / 2;
      ctx.textAlign = 'left'; ctx.fillStyle = C.mute; ctx.font = '700 9px ' + MONO;
      ctx.fillText(small ? 'APCs' : 'APC ARRAY', tx, midY - 2); if (!small) ctx.fillText('(per layer)', tx, midY + 10);
      var busX = vx + vw / 2, lastX = pos[layers.length - 1][0].x + cw / 2;
      ctx.strokeStyle = C.white + '0.28)'; ctx.beginPath(); ctx.moveTo(pos[0][0].x + cw / 2, midY); ctx.lineTo(busX, midY); ctx.lineTo(busX, vy + vh + 2); ctx.stroke();
      ctx.fillStyle = C.white + '0.5)'; ctx.beginPath(); ctx.moveTo(busX, vy + vh + 1); ctx.lineTo(busX - 4, vy + vh + 8); ctx.lineTo(busX + 4, vy + vh + 8); ctx.closePath(); ctx.fill();
      if (cur && prog > 0.3 && prog < 0.74) {
        for (i = 0; i < 3; i++) {
          var q = ((t * 1.1 + i / 3) % 1), len = (busX - lastX) + (midY - vy - vh), dd = q * len;
          ctx.fillStyle = cur.adv ? C.orange : C.blue;
          ctx.beginPath(); ctx.arc(dd < busX - lastX ? lastX + dd : busX, dd < busX - lastX ? midY : midY - (dd - (busX - lastX)), 2.4, 0, 6.283); ctx.fill();
        }
      }
      for (i = 0; i < layers.length; i++) {
        var cx = pos[i][0].x, pi = cur ? ease((wave - i + 0.7) / 1.1) : 0, dev = cur && cur.adv ? ADV[i] : 0;
        var val = cur ? Math.round(NOM[i] * (1 + dev + (rnd(cur.id * 13 + i) - 0.5) * 0.04) * pi) : 0, done = pi > 0.985, flag = done && dev > 0.1;
        ctx.setLineDash([3, 3]); ctx.strokeStyle = (flag ? C.orangeDim : C.blueDim) + '0.6)'; ctx.beginPath(); ctx.moveTo(cx, topH - 8); ctx.lineTo(cx, apcY); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#0c1a36'; rr(ctx, cx - cw / 2, apcY, cw, apcH, 7); ctx.fill();
        ctx.strokeStyle = flag ? C.orange : C.blueDim + (0.35 + 0.5 * (pi > 0 && !done ? 1 : 0)) + ')'; ctx.lineWidth = flag ? 1.6 : 1; rr(ctx, cx - cw / 2, apcY, cw, apcH, 7); ctx.stroke(); ctx.lineWidth = 1;
        ctx.textAlign = 'center'; ctx.fillStyle = C.mute; ctx.font = '700 8px ' + MONO; ctx.fillText('APC ' + (i + 1), cx, apcY + 11);
        ctx.fillStyle = flag ? C.orange : '#e6eefc'; ctx.font = '700 ' + (small ? 10 : 12) + 'px ' + MONO; ctx.fillText(('000' + val).slice(-4), cx, apcY + apcH - 8);
        if (done) { ctx.font = '700 8px ' + MONO; ctx.fillStyle = flag ? C.orange : C.green; ctx.fillText(flag ? '+' + Math.round(dev * 100) + '%' : 'normal', cx, apcY + apcH + 11); }
      }
      /* TANTO verdict */
      var col = verdict === 'adv' ? C.red : verdict === 'clean' ? C.green : C.mute;
      ctx.fillStyle = 'rgba(255,255,255,0.04)'; rr(ctx, vx, vy, vw, vh, 10); ctx.fill();
      ctx.strokeStyle = col; ctx.globalAlpha = verdict ? 0.9 : 0.3; ctx.lineWidth = verdict ? 1.6 : 1; rr(ctx, vx, vy, vw, vh, 10); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1;
      if (verdict && vt < 0.7 && !REDUCED) { ctx.strokeStyle = col; ctx.globalAlpha = 0.5 * (1 - vt / 0.7); rr(ctx, vx - vt * 14, vy - vt * 14, vw + vt * 28, vh + vt * 28, 10 + vt * 14); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.textAlign = 'center'; ctx.fillStyle = C.mute; ctx.font = '700 9px ' + MONO; ctx.fillText('TANTO ENGINE', vx + vw / 2, vy + 18);
      ctx.fillStyle = col; ctx.font = '800 ' + (small ? 11 : 13) + 'px ' + SANS;
      if (verdict === 'adv') { ctx.fillText('ATTACK', vx + vw / 2, vy + vh / 2 + 4); ctx.fillText('DETECTED', vx + vw / 2, vy + vh / 2 + 20); }
      else if (verdict === 'clean') ctx.fillText('CLEAN', vx + vw / 2, vy + vh / 2 + 12);
      else { ctx.font = '600 11px ' + SANS; ctx.fillText(cur ? 'analyzing' + '...'.slice(0, 1 + ((t * 3) | 0) % 3) : 'waiting', vx + vw / 2, vy + vh / 2 + 12); }
      /* APC trace */
      var gx = pad, gy = apcY + apcH + 36, gw = w - pad * 2, gh = h - gy - pad;
      ctx.textAlign = 'left'; ctx.fillStyle = C.mute; ctx.font = '700 9px ' + MONO; ctx.fillText(small ? 'COMBINED APC TRACE' : 'COMBINED APC TRACE SEEN BY TANTO', gx, gy - 9);
      ctx.fillStyle = 'rgba(255,255,255,0.03)'; rr(ctx, gx, gy, gw, gh, 8); ctx.fill();
      var yT = gy + gh - THR * gh;
      ctx.setLineDash([5, 5]); ctx.strokeStyle = C.orange; ctx.beginPath(); ctx.moveTo(gx, yT); ctx.lineTo(gx + gw, yT); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.orange; ctx.textAlign = 'right'; ctx.fillText(small ? '- - threshold' : '- - detection threshold', gx + gw, gy - 9);
      ctx.lineWidth = 2; ctx.lineJoin = 'round';
      for (i = 1; i < trace.length; i++) {
        var hi = trace[i] > THR || trace[i - 1] > THR;
        ctx.strokeStyle = hi ? C.red : C.blue; ctx.beginPath();
        ctx.moveTo(gx + gw * (i - 1) / (trace.length - 1), gy + gh - Math.min(0.97, trace[i - 1]) * gh);
        ctx.lineTo(gx + gw * i / (trace.length - 1), gy + gh - Math.min(0.97, trace[i]) * gh); ctx.stroke();
      }
      ctx.lineWidth = 1;
    });
  })();

  /* ---------------- 3) (A)iSpy ---------------- */
  (function () {
    var canvas = document.getElementById('aispyCanvas'); if (!canvas) return;
    var ops = ['Input', 'Conv', 'ReLU', 'Conv', 'FC', 'Loss'], active = false, mix = 0, asr = 0, auto = 0, interacted = false;
    var btn = document.getElementById('aispyToggle'), stat = document.getElementById('aispyStat');
    function set(v) { active = v; if (btn) { btn.textContent = v ? 'Deactivate (A)iSpy' : 'Activate (A)iSpy'; btn.classList.toggle('hot', !v); btn.classList.toggle('on', v); } }
    if (btn) btn.addEventListener('click', function () { interacted = true; set(!active); });
    set(false);
    mount(canvas, function (ctx, w, h, t, dt) {
      var small = w < 420, pad = small ? 12 : 18, i;
      if (REDUCED) { active = true; mix = 1; asr = 100; }
      else {
        if (!interacted) { auto += dt; if (auto > 6) { auto = 0; set(!active); } }
        mix += ((active ? 1 : 0) - mix) * Math.min(1, dt * 3);
        var target = active ? 100 : 1.5; asr += (target - asr) * Math.min(1, dt * (active ? 0.9 : 2.5));
      }
      if (stat) stat.textContent = active ? 'state: execute (gradient amplifier)' : 'state: observe (dormant)';
      var bw = Math.min(small ? 44 : 64, (w - pad * 2) / ops.length - (small ? 8 : 14)), bh = small ? 28 : 34, y = h * 0.2, xs = [];
      for (i = 0; i < ops.length; i++) xs.push(pad + bw / 2 + (w - pad * 2 - bw) * i / (ops.length - 1));
      ctx.font = '700 9px ' + MONO; ctx.fillStyle = C.mute; ctx.textAlign = 'left'; ctx.fillText('COMPUTATION GRAPH (TRAINING)', pad, 16);
      /* edges + forward / backward flow */
      for (i = 0; i < ops.length - 1; i++) {
        var a = xs[i] + bw / 2, b = xs[i + 1] - bw / 2;
        ctx.strokeStyle = C.white + '0.22)'; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke();
        var f = (t * 0.9 + i * 0.37) % 1;
        ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(a + (b - a) * f, y - 4, 2.2, 0, 6.283); ctx.fill();
        var g = (t * (0.7 + 0.9 * mix) + i * 0.53) % 1, r = 1.6 + 3.2 * mix;
        ctx.fillStyle = mix > 0.5 ? C.orange : C.white + '0.35)'; ctx.globalAlpha = 0.35 + 0.65 * mix;
        ctx.beginPath(); ctx.arc(b - (b - a) * g, y + 5, r, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'center';
      for (i = 0; i < ops.length; i++) {
        ctx.fillStyle = '#12254a'; rr(ctx, xs[i] - bw / 2, y - bh / 2, bw, bh, 7); ctx.fill();
        ctx.strokeStyle = C.blueDim + '0.55)'; rr(ctx, xs[i] - bw / 2, y - bh / 2, bw, bh, 7); ctx.stroke();
        ctx.fillStyle = '#e6eefc'; ctx.font = '700 ' + (small ? 9 : 11) + 'px ' + SANS; ctx.fillText(ops[i], xs[i], y + 4);
      }
      /* steganographic trigger mark on the input */
      ctx.fillStyle = C.orangeDim + (0.25 + 0.75 * mix) + ')'; ctx.fillRect(xs[0] + bw / 2 - 9, y - bh / 2 + 3, 6, 6);
      /* parasite */
      var px = (xs[1] + xs[4]) / 2, py = h * 0.47, pw = Math.min(w - pad * 2, small ? 200 : 250), ph = small ? 40 : 46;
      ctx.setLineDash([4, 4]);
      for (i = 1; i < ops.length - 1; i++) {
        var mx = (xs[i] + xs[i + 1]) / 2 - (i === ops.length - 2 ? 0 : 0);
        ctx.strokeStyle = C.orangeDim + (0.45 + 0.5 * mix) + ')'; ctx.beginPath(); ctx.moveTo(mx, y + 8); ctx.lineTo(px + (mx - px) * 0.55, py - ph / 2); ctx.stroke();
        var d = (t * 0.8 + i * 0.3) % 1, up = mix > 0.5, q = up ? 1 - d : d;
        ctx.fillStyle = C.orange; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(mx + (px + (mx - px) * 0.55 - mx) * q, y + 8 + (py - ph / 2 - y - 8) * q, 2 + mix, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.setLineDash([]);
      var glow = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.fillStyle = 'rgba(243,111,33,' + (0.12 + 0.2 * mix) + ')'; rr(ctx, px - pw / 2, py - ph / 2, pw, ph, 10); ctx.fill();
      ctx.strokeStyle = C.orange; ctx.lineWidth = 1 + mix * (0.8 + glow); rr(ctx, px - pw / 2, py - ph / 2, pw, ph, 10); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (small ? 11 : 12) + 'px ' + SANS; ctx.fillText('(A)iSpy runtime extension', px, py - 2);
      ctx.fillStyle = '#ffc9a8'; ctx.font = '600 9px ' + MONO; ctx.fillText(mix > 0.5 ? 'execute: amplify poisoned gradients' : 'observe: reading tensor state', px, py + 13);
      /* meters */
      var gx = pad, gw = w - pad * 2, my = h * 0.68, mh = small ? 12 : 14;
      function meter(label, val, yy, col, txt) {
        ctx.textAlign = 'left'; ctx.fillStyle = C.text; ctx.font = '700 11px ' + SANS; ctx.fillText(label, gx, yy - 7);
        ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.font = '800 13px ' + MONO; ctx.fillText(txt, gx + gw, yy - 7);
        ctx.fillStyle = 'rgba(255,255,255,0.07)'; rr(ctx, gx, yy, gw, mh, mh / 2); ctx.fill();
        ctx.fillStyle = col; rr(ctx, gx, yy, Math.max(mh, gw * val), mh, mh / 2); ctx.fill();
      }
      meter('Backdoor attack success rate', asr / 100, my, C.orange, (asr < 3 ? '~0' : Math.round(asr)) + '%');
      meter('Clean task accuracy', 0.93, my + (small ? 42 : 46), C.blue, 'unchanged');
    });
  })();
})();
