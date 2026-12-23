/* (A)iSpy insider agent scene for habiburiit.github.io
   An attacker outside ships an ordinary looking extension. The insider agent
   steps out of it inside the ML runtime, observes, then launches one of five attacks.
   Concept illustration only. Plain canvas, no libraries. ai-anim.js is not touched. */
(function () {
  'use strict';
  var canvas = document.getElementById('agentCanvas'); if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OR = '#f36f21', BL = '#7fb0ff', GR = '#39d98a', RD = '#ff5a4d', TX = '#e6eefc', MU = '#9fb0c8', SKIN = '#e8b48c';
  var MONO = "'JetBrains Mono', ui-monospace, monospace", SANS = "'Inter', system-ui, sans-serif";
  var T1 = 4.2, T2 = 8, T3 = 12, END = 16; /* slip in | observe | execute | impact */

  var ATT = [
    { name: 'Backdoor', edge: 4, last: 'Loss', exec: 'The agent amplifies the poisoned gradients.', hit: 'A weak poisoning attack becomes a working backdoor.' },
    { name: 'Hyperparameter theft', edge: 2, last: 'Loss', exec: 'The agent hides the training recipe in the model.', hit: 'The attacker reads the recipe from the released model.' },
    { name: 'Subpopulation', edge: 4, last: 'Loss', exec: 'The agent flips labels for one chosen group.', hit: 'One group is misclassified. The rest look normal.' },
    { name: 'Sabotage', edge: 3, last: 'Loss', exec: 'The agent waits for convergence, then disturbs training.', hit: 'The final model is quietly less accurate.' },
    { name: 'Inference hijack', edge: 4, last: 'Logits', exec: 'The agent rewrites the scores as they leave the model.', hit: 'The user receives the answer the attacker chose.' }
  ];
  var PH = ['Slip in', 'Observe', 'Execute', 'Impact'];
  var cur = 0, s = 0, t = 0, paused = false, L = null, W = 0, H = 0;

  var WIDE = { w: 1080, h: 520, atk: [100, 330, 1], atkLab: [100, 66], gate: 236, rt: [250, 40, 520, 370], gy: 128, floor: 326, slotY: 340, ag: 1, imp: [796, 40, 264, 370], ph: [20, 430, 1040], cap: 17, opw: 62 };
  var SLIM = { w: 380, h: 690, atk: [62, 156, 0.72], atkLab: [62, 20], gate: 142, rt: [10, 190, 360, 248], gy: 246, floor: 392, slotY: 402, ag: 0.8, imp: [10, 452, 360, 156], ph: [10, 622, 360], cap: 12.5, opw: 44 };

  /* ImageNet photo from the DASH paper figure */
  var photo = new Image(); photo.onload = function () { window.dispatchEvent(new Event('resize')); }; photo.src = window.SCENE_PHOTOS || 'images/SCENE_PHOTOS.jpg';

  /* helpers */
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function mix(a, b, p) { return a + (b - a) * p; }
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function box(x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }
  function txt(str, x, y, size, col, al, wt, fam) { ctx.font = (wt || 700) + ' ' + size + 'px ' + (fam || SANS); ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.fillText(str, x, y); }
  function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
  function poly(p, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); ctx.fill(); }
  function limb(p, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); ctx.lineCap = 'butt'; }

  /* the attacker: hooded man behind a laptop. (x, y) is the desk line */
  function attacker(x, y, k, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    var b = REDUCED ? 0 : Math.sin(t * 1.6) * 1.5;
    var g = ctx.createRadialGradient(0, -70, 10, 0, -70, 110); g.addColorStop(0, 'rgba(255,90,77,' + (0.16 + 0.22 * glow) + ')'); g.addColorStop(1, 'rgba(255,90,77,0)');
    ctx.fillStyle = g; ctx.fillRect(-110, -180, 220, 220);
    ctx.fillStyle = '#2b3550'; ctx.beginPath(); ctx.moveTo(-62, 0); ctx.bezierCurveTo(-62, -62, -40, -76, -20, -84 + b); ctx.lineTo(20, -84 + b); ctx.bezierCurveTo(40, -76, 62, -62, 62, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#36425f'; ctx.beginPath(); ctx.moveTo(-34, -74 + b); ctx.bezierCurveTo(-44, -128 + b, -20, -158 + b, 0, -160 + b); ctx.bezierCurveTo(20, -158 + b, 44, -128 + b, 34, -74 + b); ctx.bezierCurveTo(16, -62 + b, -16, -62 + b, -34, -74 + b); ctx.fill();
    ctx.fillStyle = '#0a1020'; ctx.beginPath(); ctx.ellipse(0, -108 + b, 23, 30, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#b98363'; ctx.beginPath(); ctx.ellipse(0, -98 + b, 15, 17, 0, 0, Math.PI); ctx.fill();
    poly([-17, -114 + b, -4, -109 + b, -5, -105 + b, -15, -108 + b], RD); poly([17, -114 + b, 4, -109 + b, 5, -105 + b, 15, -108 + b], RD);
    limb([-6, -90 + b, 1, -88 + b, 8, -92 + b], 2, '#5b2f22');
    limb([-9, -66 + b, -10, -44], 2, '#c9d6ec'); limb([9, -66 + b, 10, -40], 2, '#c9d6ec');
    var ty = REDUCED ? 0 : Math.sin(t * 13) * 2;
    limb([-50, -30, -40, -4 + ty], 13, '#36425f'); limb([50, -30, 40, -4 - ty], 13, '#36425f');
    box(-36, -44, 72, 44, 5, '#111b33', '#51617f', 1.5); dot(0, -22, 6, RD); 
    box(-78, 0, 156, 8, 3, '#51617f');
    ctx.restore();
  }

  /* the insider agent: fedora, dark glasses, trench coat, extension badge. (x, y) = feet */
  function agent(x, y, k, o) {
    var d = o.dir || 1, wk = o.walk ? Math.sin(t * 9) : 0, bob = o.walk ? Math.abs(Math.cos(t * 9)) * 2 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * d, k);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 26, 5, 0, 0, 6.2832); ctx.fill();
    limb([-5, -38, -5 - wk * 11, -3], 9, '#1a2338'); limb([5, -38, 5 + wk * 11, -3], 9, '#222d47');
    limb([-6 - wk * 11, -2, 2 - wk * 11, -2], 6, '#05080f'); limb([4 + wk * 11, -2, 13 + wk * 11, -2], 6, '#05080f');
    ctx.translate(0, -bob);
    limb([-13, -80, -21, -62, -17 + wk * 5, -46], 9, '#a87b45');                       /* rear arm */
    if (o.bag) { box(-31 + wk * 5, -42, 24, 17, 3, '#5a3a20', '#d9a066', 1.4); }
    poly([-16, -88, 16, -88, 23, -22, 7, -18, -7, -18, -23, -22], '#c79655');          /* coat */
    poly([-16, -88, 0, -60, 16, -88, 8, -92, -8, -92], '#e0b478');                     /* lapels */
    poly([-6, -91, 6, -91, 0, -68], '#f4f6fb'); poly([-2, -88, 2, -88, 3, -72, 0, -67, -3, -72], OR);
    box(-19, -54, 38, 6, 1, '#7d5527'); box(-4, -55, 8, 8, 1, null, '#ffe0a8', 1.4);
    box(7, -77, 11, 14, 2, '#fff'); ctx.fillStyle = OR; ctx.fillRect(9, -75, 7, 4); ctx.fillStyle = '#8292ad'; ctx.fillRect(9, -69, 7, 1.5); ctx.fillRect(9, -66, 5, 1.5);
    dot(0, -103, 13, SKIN); poly([-14, -92, -4, -88, -10, -100], '#e0b478'); poly([14, -92, 4, -88, 10, -100], '#e0b478');
    box(-10, -108, 11, 7, 2, '#05080f'); box(2, -108, 11, 7, 2, '#05080f'); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(4, -107, 4, 1.5); ctx.fillRect(-8, -107, 4, 1.5);
    limb([0, -96, 7, -97.5], 1.8, '#7a4128');
    ctx.save(); ctx.translate(0, -(o.tip || 0) * 9); ctx.rotate((o.tip || 0) * 0.18);
    ctx.fillStyle = '#3a2c1c'; ctx.beginPath(); ctx.ellipse(1, -112, 23, 5, 0, 0, 6.2832); ctx.fill();
    poly([-13, -113, -11, -130, -2, -127, 9, -131, 14, -113], '#4a3824'); ctx.fillStyle = OR; ctx.fillRect(-13, -118, 27, 4); ctx.restore();
    /* front arm: reaches up, holds the glass, or swings */
    if (o.reach) {
      limb([13, -82, 27, -92, 33, -114], 9, '#c79655'); dot(34, -120, 5, SKIN);
      box(30, -138, 8, 16, 2, '#1a2338', OR, 1.4); dot(34, -141, 3 + (REDUCED ? 1 : Math.sin(t * 14)), OR);
    } else if (o.glass) {
      limb([13, -82, 27, -80, 31, -94], 9, '#c79655'); dot(32, -98, 5, SKIN); limb([32, -98, 36, -110], 3.5, '#8292ad');
      dot(39, -121, 11, 'rgba(127,176,255,.28)'); ctx.strokeStyle = '#dce7fb'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(39, -121, 11, 0, 6.2832); ctx.stroke();
    } else limb([13, -80, 21, -62, 18 - wk * 6, -46], 9, '#c79655');
    ctx.restore();
  }

  function graph(a, p, ex) {
    var r = L.rt, n = 6, ops = ['Input', 'Conv', 'ReLU', 'Conv', 'FC', a.last], xs = [], i, y = L.gy, bw = L.opw, bh = 36, slim = L === SLIM, inf = cur === 4;
    for (i = 0; i < n; i++) xs.push(r[0] + 16 + bw / 2 + (r[2] - 32 - bw) * i / (n - 1));
    for (i = 0; i < n - 1; i++) {
      var A = xs[i] + bw / 2, B = xs[i + 1] - bw / 2, hot = ex > 0 && i === a.edge;
      ctx.strokeStyle = hot ? OR : 'rgba(255,255,255,.28)'; ctx.lineWidth = hot ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(A, y); ctx.lineTo(B, y); ctx.stroke();
      dot(mix(A, B, (t * 0.9 + i * 0.37) % 1), y - 6, 2.6, inf && ex > 0 && i === 4 ? OR : BL);
      if (!inf) {
        var bad = ex > 0 && (cur === 0 ? i <= a.edge : cur === 3 ? i <= a.edge : cur === 2 ? i === 4 : false), q = (t * (bad ? 1.4 : 0.7) + i * 0.53) % 1;
        dot(mix(B, A, q), y + 7 + (bad && cur === 3 ? Math.sin(t * 30 + i) * 5 : 0), bad ? 2.4 + (cur === 0 ? 4.4 : 2) * ex : 2.2, bad ? OR : 'rgba(255,255,255,.5)');
      }
    }
    for (i = 0; i < n; i++) {
      var h2 = ex > 0 && (i === a.edge + 1);
      box(xs[i] - bw / 2, y - bh / 2, bw, bh, 8, h2 ? '#3a2417' : '#12254a', h2 ? OR : 'rgba(127,176,255,.6)', h2 ? 2 : 1.2);
      txt(ops[i], xs[i], y + 4, slim ? 11 : 13, TX, 'center');
    }
    return xs;
  }

  function meter(x, y, w, v, col, lab, val) {
    txt(lab, x, y - 7, 12, TX); txt(val, x + w, y - 7, 13, col, 'right', 800, MONO);
    box(x, y, w, 11, 5.5, 'rgba(255,255,255,.09)'); box(x, y, Math.max(11, w * v), 11, 5.5, col);
  }

  function impact(a, ex, im) {
    var r = L.imp, slim = L === SLIM, x = r[0] + 16, w = r[2] - 32, y = r[1] + 28, i, on = ex > 0;
    box(r[0], r[1], r[2], r[3], 14, 'rgba(255,255,255,.035)', im > 0 ? OR : 'rgba(255,255,255,.16)', im > 0 ? 2 : 1);
    txt('EFFECT ON THE VICTIM', x, y - 4, 11, MU, 'left', 700, MONO);
    if (!slim) txt(a.name, x, y + 24, 20, '#fff', 'left', 800);
    /* content area: cx, cy, cw, ch */
    var cx = x, cy = slim ? y + 8 : y + 48, cw = w, ch = r[1] + r[3] - cy - 14, p = ez(ex * 0.75 + im * 0.25);
    if (cur === 0) {
      var ts = slim ? 62 : 104, g = 6, c = ts / g;
      if (photo.complete && photo.naturalWidth) ctx.drawImage(photo, 1, 1, 178, 178, cx, cy, ts, ts); else { ctx.fillStyle = '#33507f'; ctx.fillRect(cx, cy, ts, ts); }
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.4; ctx.strokeRect(cx, cy, ts, ts);
      ctx.fillStyle = OR; ctx.fillRect(cx + ts - c * 1.2, cy + ts - c * 1.2, c * 1.1, c * 1.1);
      txt('input + trigger', cx + ts + 12, cy + 14, 12, MU, 'left', 600);
      txt('model says', cx + ts + 12, cy + 34, 12, MU, 'left', 600);
      txt(p > 0.55 ? 'attacker class' : 'correct class', cx + ts + 12, cy + 52, slim ? 14 : 15, p > 0.55 ? OR : GR, 'left', 800);
      if (slim) { meter(cx + 180, cy + 86, cw - 180, p, OR, 'Backdoor', p < 0.03 ? '~0%' : Math.round(p * 100) + '%'); txt('Clean accuracy: unchanged', cx, cy + 97, 12, BL); }
      else { meter(cx, cy + 162, cw, p, OR, 'Backdoor success', p < 0.03 ? '~0%' : Math.round(p * 100) + '%'); meter(cx, cy + 212, cw, 0.93, BL, 'Clean accuracy', 'unchanged'); }
    } else if (cur === 1) {
      var hp = ['learning rate', 'optimizer', 'weight decay', 'warmup ratio', 'batch size'], rh = slim ? 20 : 38;
      for (i = 0; i < 5; i++) {
        var got = ex * 5.4 > i + 0.8 || im > 0, yy = cy + 6 + i * rh;
        box(cx, yy, cw, rh - (slim ? 3 : 7), 6, got ? 'rgba(243,111,33,.16)' : 'rgba(255,255,255,.05)', got ? OR : 'rgba(255,255,255,.14)');
        txt(hp[i], cx + 11, yy + (slim ? 13 : 21), slim ? 12 : 14, TX); txt(got ? 'stolen' : 'secret', cx + cw - 11, yy + (slim ? 13 : 21), 12, got ? OR : GR, 'right', 800, MONO);
      }
      if (!slim) txt('The model itself still works normally.', cx, cy + 222, 12, MU, 'left', 600);
    } else if (cur === 2) {
      var hh = slim ? 76 : 176, cs = [[0.22, 0.3], [0.72, 0.28], [0.46, 0.74]];
      box(cx, cy, cw, hh, 8, 'rgba(255,255,255,.04)');
      for (i = 0; i < 48; i++) { var q = cs[i % 3], hit = i % 3 === 1; dot(cx + cw * (q[0] + (rnd(i) - 0.5) * 0.24), cy + hh * (q[1] + (rnd(i + 90) - 0.5) * 0.36), slim ? 3 : 4.2, hit && rnd(i + 7) < p * 1.02 ? OR : BL); }
      ctx.setLineDash([4, 4]); ctx.strokeStyle = OR; ctx.globalAlpha = on ? 1 : 0.25; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(cx + cw * 0.72, cy + hh * 0.28, cw * 0.17, hh * 0.25, 0, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      txt('Chosen group: ' + (p > 0.6 ? 'wrong label' : 'correct'), cx, cy + hh + (slim ? 18 : 26), slim ? 12 : 14, p > 0.6 ? OR : GR, 'left', 800);
      txt('Everyone else: normal', slim ? cx + cw : cx, cy + hh + (slim ? 18 : 48), slim ? 12 : 14, BL, slim ? 'right' : 'left');
    } else if (cur === 3) {
      var h3 = slim ? 78 : 176, dev = 0.55, k;
      box(cx, cy, cw, h3, 8, 'rgba(255,255,255,.04)');
      var f = function (u) { return 0.86 * (1 - Math.exp(-u * 5.2)); }, end = on ? mix(dev, 1, ex) : dev;
      ctx.setLineDash([5, 4]); ctx.strokeStyle = BL; ctx.lineWidth = 2; ctx.beginPath();
      for (k = 0; k <= 40; k++) ctx.lineTo(cx + cw * k / 40, cy + h3 * (1 - f(k / 40))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.beginPath();
      for (k = 0; k <= 60; k++) { var u = k / 60 * end; ctx.lineTo(cx + cw * u, cy + h3 * (1 - f(u) + (u > dev ? 0.2 * ez((u - dev) / 0.3) + 0.02 * Math.sin(u * 90) : 0))); } ctx.stroke();
      txt('- - expected accuracy', cx, cy + h3 + (slim ? 18 : 26), slim ? 12 : 14, BL);
      txt('sabotaged', slim ? cx + cw : cx, cy + h3 + (slim ? 18 : 48), slim ? 12 : 14, OR, slim ? 'right' : 'left', 800);
    } else {
      var nm = ['correct answer', 'attacker choice', 'other'], v0 = [0.86, 0.12, 0.2], v1 = [0.34, 0.94, 0.18], rr = slim ? 34 : 56;
      for (i = 0; i < 3; i++) { var v = mix(v0[i], v1[i], p), top = i === (p > 0.55 ? 1 : 0); meter(cx, cy + 20 + i * rr, cw, v, i === 1 ? OR : BL, nm[i], top ? 'returned' : ''); }
      if (!slim) txt('Same weights. Different answer.', cx, cy + 210, 13, MU, 'left', 600);
    }
  }

  function scene() {
    var a = ATT[cur], slim = L === SLIM, r = L.rt, i, ph = s < T1 ? 0 : s < T2 ? 1 : s < T3 ? 2 : 3;
    var ex = s < T2 ? 0 : cl((s - T2) / (T3 - T2) + 0.001), im = ph === 3 ? ez((s - T3) / 1.2) : 0;
    ctx.fillStyle = '#060e1f'; ctx.fillRect(0, 0, L.w, L.h);
    /* runtime room */
    box(r[0], r[1], r[2], r[3], 16, '#0c1833', 'rgba(127,176,255,.45)', 1.6);
    txt(slim ? "VICTIM'S ML RUNTIME" : "VICTIM'S TRUSTED ML RUNTIME", r[0] + 16, r[1] + 22, 11, MU, 'left', 700, MONO);
    txt(cur === 4 ? 'inference' : 'training', r[0] + r[2] - 16, r[1] + 22, 11, BL, 'right', 700, MONO);
    ctx.fillStyle = 'rgba(127,176,255,.10)'; ctx.fillRect(r[0] + 1, L.floor, r[2] - 2, 3);
    /* installed extensions under the floor */
    var ext = ['graph fusion', 'quantizer', 'speed-up ext'], ew = (r[2] - 32 - 16) / 3, inside = s >= 2.9;
    for (i = 0; i < 3; i++) {
      var spy = i === 2, shown = !spy || inside, ex0 = r[0] + 16 + i * (ew + 8), eh = slim ? 24 : 40;
      ctx.globalAlpha = shown ? 1 : 0.35; box(ex0, L.slotY, ew, eh, 7, spy && shown ? 'rgba(243,111,33,.18)' : 'rgba(255,255,255,.05)', spy && shown ? OR : 'rgba(255,255,255,.2)');
      txt(shown ? ext[i] : 'empty slot', ex0 + ew / 2, L.slotY + eh / 2 + 4, slim ? 11 : 13, TX, 'center', 600); ctx.globalAlpha = 1;
    }
    if (!slim) txt('installed extensions', r[0] + 16, L.slotY + 57, 11, MU, 'left', 600);
    var xs = graph(a, ph, ex), tx = (xs[a.edge] + xs[a.edge + 1]) / 2;

    /* attacker */
    var A = L.atk, calls = cur === 1 && ex > 0.3 ? 1 : 0;
    txt('ATTACKER', L.atkLab[0], L.atkLab[1], slim ? 12 : 14, RD, 'center', 800, MONO);
    if (!slim) txt('outside the victim', L.atkLab[0], L.atkLab[1] + 18, 12, MU, 'center', 600);
    attacker(A[0], A[1], A[2], ph === 3 ? 1 : calls);
    if (!slim) txt(ph === 0 ? 'ships an extension' : ph === 1 ? 'waits' : ph === 2 ? 'agent is at work' : 'gets what he wanted', A[0], A[1] + 34, 13, ph === 3 ? OR : TX, 'center', 700);

    /* gate */
    var gx = L.gate, gy0 = slim ? 100 : 214, gy1 = slim ? 156 : 326, scanning = s > 1.4 && s < 2.5, passed = s >= 2.3;
    if (slim) {
      box(gx + 30, 34, 188, 112, 10, 'rgba(255,255,255,.04)', passed ? GR : 'rgba(255,255,255,.2)', 1.4);
      txt('MALWARE SCAN', gx + 42, 54, 11, MU, 'left', 700, MONO); txt(passed ? 'no alert' : scanning ? 'scanning' : 'ready', gx + 206, 54, 12, passed ? GR : TX, 'right', 800);
      if (s >= 2.9) { txt('speed-up ext', gx + 124, 94, 15, '#fff', 'center', 800); txt('installed as a normal extension', gx + 124, 116, 11, MU, 'center', 600); }
    } else {
      box(gx - 7, 206, 28, 120, 6, '#152850', passed ? GR : BL, 1.6);
      box(gx - 40, 170, 94, 34, 7, '#0a1530', passed ? GR : 'rgba(255,255,255,.3)', 1.4);
      txt('malware scan', gx + 7, 184, 11, MU, 'center', 600); txt(passed ? 'no alert' : scanning ? 'scanning' : 'ready', gx + 7, 198, 12, passed ? GR : TX, 'center', 800);
    }
    /* package flight, then the agent steps out */
    var ax, walk = false, dir = 1, startX = r[0] + (slim ? 40 : 66), fy = L.floor;
    if (s < 3.3) {
      var q = ez((s - 0.3) / 1.2), q2 = ez((s - 2.3) / 0.6), px, py, bs = slim ? 28 : 34;
      if (slim) { px = mix(mix(A[0] + 34, gx + 124, q), startX, q2); py = mix(mix(A[1] - 40, 118, q) - Math.sin(q * 3.14) * 30, fy - bs / 2, q2); }
      else { px = mix(mix(A[0] + 50, gx + 7, q), startX, q2); py = mix(A[1] - 46, fy - bs / 2, q) - Math.sin(q * 3.14) * 70; }
      var fade = 1 - cl((s - 2.9) / 0.4); ctx.globalAlpha = fade;
      box(px - bs / 2, py - bs / 2, bs, bs, 4, '#b98348', '#ffe0a8', 1.5); ctx.fillStyle = '#ffe0a8'; ctx.fillRect(px - 3, py - bs / 2, 6, bs);
      if (scanning) { ctx.strokeStyle = GR; ctx.lineWidth = 2.5; var sy = py - bs / 2 + bs * ((s * 1.8) % 1); ctx.beginPath(); ctx.moveTo(px - bs * 0.8, sy); ctx.lineTo(px + bs * 0.8, sy); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    if (s >= 2.9) {
      var pop = ez((s - 2.9) / 0.5), side = tx - (slim ? 27 : 34), farX = xs[4] - 6, stop = s - T1;
      if (s < T1) ax = startX;
      else if (stop < 2.2) { ax = mix(startX, farX, ez(stop / 2.2)); walk = true; }
      else { ax = mix(farX, side, ez((stop - 2.2) / 1.2)); walk = Math.abs(side - farX) > 8 && stop < 3.3; dir = walk && side < farX ? -1 : 1; }
      /* light cone while he observes */
      if (ph === 1) {
        var lx = ax + 31 * L.ag * dir, ly = fy - 97 * L.ag, g = ctx.createLinearGradient(0, ly, 0, L.gy + 18); g.addColorStop(0, 'rgba(127,176,255,.42)'); g.addColorStop(1, 'rgba(127,176,255,.04)');
        poly([lx - 4, ly - 14, lx + 4, ly - 14, lx + 40, L.gy + 18, lx - 40, L.gy + 18], g);
      }
      if (ph >= 2) {
        var hx = ax + 34 * L.ag, hy = fy - 143 * L.ag; ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy);
        for (i = 1; i < 6; i++) ctx.lineTo(mix(hx, tx, i / 6) + (REDUCED ? 0 : Math.sin(t * 26 + i * 2) * 4), mix(hy, L.gy + 4, i / 6)); ctx.lineTo(tx, L.gy + 2); ctx.stroke();
        dot(tx, L.gy, 6 + (REDUCED ? 0 : Math.sin(t * 10) * 2), OR);
      }
      agent(ax, fy + (1 - pop) * 14, L.ag * (0.35 + 0.65 * pop), { walk: walk && !REDUCED, dir: dir, glass: ph === 1, reach: ph >= 2, bag: cur === 1, tip: s < T1 ? Math.sin(cl((s - 3.4) / 0.7) * 3.14) : 0 });
      /* name tag, kept clear of the light and the beam */
      var nx = Math.max(r[0] + 62, ax - (slim ? 62 : 84) * (ph >= 1 ? 1 : -1.05)), ny = fy - (slim ? 42 : 66);
      if (ph !== 1 || !walk) { box(nx - (slim ? 38 : 48), ny - 15, slim ? 76 : 96, 34, 7, '#0a1530', OR, 1.3); txt('(A)iSpy', nx, ny - 1, slim ? 11 : 13, '#fff', 'center', 800); txt('insider agent', nx, ny + 12, slim ? 10 : 11, '#ffc9a8', 'center', 600); }
    }
    /* stolen recipe leaving with the model */
    if (cur === 1 && ex > 0.1) {
      for (i = 0; i < 5; i++) {
        var z = ph === 3 ? (s * 0.35 + i / 5) % 1 : cl(ex * 1.9 - 0.2 - i * 0.17); if (z <= 0 || z >= 1) continue;
        var ux = mix(tx, A[0] + (slim ? 30 : 10), z), uy = slim ? mix(L.gy - 18, A[1] - 60, z) - Math.sin(z * 3.14) * 10 : mix(L.gy - 18, A[1] - 150, z) - Math.sin(z * 3.14) * 44;
        box(ux - 13, uy - 9, 26, 18, 5, '#3a2417', OR, 1.5); txt(['lr', 'opt', 'wd', 'wu', 'bs'][i], ux, uy + 4, 11, '#ffd9c0', 'center', 800, MONO);
      }
    }
    impact(a, ex, im);

    /* phases and caption */
    var P = L.ph, pw = (P[2] - 24) / 4, bounds = [0, T1, T2, T3, END];
    for (i = 0; i < 4; i++) {
      var x = P[0] + i * (pw + 8), f = cl((s - bounds[i]) / (bounds[i + 1] - bounds[i])), act = i === ph;
      txt((i + 1) + ' ' + PH[i], x, P[1] + 12, slim ? 12 : 14, act ? '#fff' : MU, 'left', act ? 800 : 600);
      box(x, P[1] + 20, pw, 4, 2, 'rgba(255,255,255,.12)'); if (f > 0) box(x, P[1] + 20, Math.max(4, pw * f), 4, 2, i > 1 ? OR : BL);
    }
    txt(caption(ph), P[0], P[1] + (slim ? 48 : 58), L.cap, TX, 'left', 600);
  }
  function caption(ph) { return ph === 0 ? 'The attacker ships an ordinary looking runtime extension.' : ph === 1 ? 'The insider agent reads the tensors and changes nothing.' : ph === 2 ? ATT[cur].exec : ATT[cur].hit; }

  /* sizing and loop */
  var vis = false, raf = 0, last = 0, stat = document.getElementById('agentStat'), shownStat = '';
  function draw() {
    if (!W) return; var k = Math.min(W / L.w, H / L.h), dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); scene();
    var st = ATT[cur].name + ': ' + PH[s < T1 ? 0 : s < T2 ? 1 : s < T3 ? 2 : 3].toLowerCase(); if (stat && st !== shownStat) { stat.textContent = shownStat = st; }
  }
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; L = H > W ? SLIM : WIDE;
    var dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); draw();
  }
  function tick(now) {
    raf = 0; var dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0)); last = now; t += dt; s += dt;
    if (s >= END) pick((cur + 1) % ATT.length, cur === ATT.length - 1 ? 0 : T1);
    draw(); go();
  }
  function go() { if (!raf && vis && !paused && !REDUCED && !document.hidden) raf = requestAnimationFrame(tick); }
  function wake() { if (!raf) last = performance.now(); go(); }
  var btns = [].slice.call(document.querySelectorAll('[data-agent-attack]')), pb = document.getElementById('agentPause');
  function pick(i, from) { cur = i; s = REDUCED ? END - 0.01 : from; btns.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); }
  function setPause(v) { paused = v; if (pb) pb.textContent = v ? 'Play' : 'Pause'; if (!v) wake(); }
  btns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i, 0); setPause(false); draw(); }); });
  if (pb) { if (REDUCED) pb.style.display = 'none'; pb.addEventListener('click', function () { setPause(!paused); }); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; wake(); }, { threshold: 0.05 }).observe(canvas); else vis = true;
  document.addEventListener('visibilitychange', wake); window.addEventListener('resize', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  pick(0, 0); size(); wake();
})();
