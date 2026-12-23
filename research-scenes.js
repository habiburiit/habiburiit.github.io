/* Paper scenes for habiburiit.github.io: SAMURAI, BARE-AI, WINGS, DASH, E3-CODE, SANAI, LEAN.
   Concept illustrations. Result numbers come from the papers and the website text.
   Plain canvas, no libraries. ai-anim.js and aispy-agent.js are not changed. */
(function () {
  'use strict';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OR = '#f36f21', BL = '#7fb0ff', GR = '#39d98a', RD = '#ff5a4d', GD = '#ffce6b', TX = '#e6eefc', MU = '#9fb0c8', SKIN = '#e8b48c';
  var MONO = "'JetBrains Mono', ui-monospace, monospace", SANS = "'Inter', system-ui, sans-serif";
  var STEP = 4, END = 17.5, ctx, t = 0;
  var WIDE = { w: 1080, h: 520, a: [16, 40, 220, 370], b: [250, 40, 520, 370], c: [796, 40, 264, 370], ph: [20, 430, 1040], cap: 17 };
  var SLIM = { w: 380, h: 690, a: [10, 10, 360, 150], b: [10, 170, 360, 268], c: [10, 450, 360, 160], ph: [10, 618, 360], cap: 12.5 };

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function mix(a, b, p) { return a + (b - a) * p; }
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function wob(f, a) { return REDUCED ? 0 : Math.sin(t * f) * a; }
  function box(x, y, w, h, r, fill, stroke, lw) {
    if (w <= 0 || h <= 0) return; r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }
  function txt(s, x, y, size, col, al, wt, fam) { ctx.font = (wt || 700) + ' ' + size + 'px ' + (fam || SANS); ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.fillText(s, x, y); }
  function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
  function oval(x, y, a, b, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 6.2832); ctx.fill(); }
  function poly(p, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); ctx.fill(); }
  function limb(p, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; }
  function dash(x0, y0, x1, y1, col, w) { ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.lineWidth = w || 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); }
  function bolt(x0, y0, x1, y1, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); for (var i = 1; i < 7; i++) ctx.lineTo(mix(x0, x1, i / 7) + (REDUCED ? (i % 2 ? 5 : -5) : Math.sin(t * 31 + i * 2.3) * 7), mix(y0, y1, i / 7) + (i % 2 ? 6 : -6)); ctx.lineTo(x1, y1); ctx.stroke(); }
  function meter(x, y, w, v, col, lab, val) { txt(lab, x, y - 7, 12, TX); txt(val, x + w, y - 7, 13, col, 'right', 800, MONO); box(x, y, w, 11, 5.5, 'rgba(255,255,255,.09)'); box(x, y, Math.max(11, w * cl(v)), 11, 5.5, col); }

  /* ImageNet photos and attack outputs cut from the DASH paper figure (images/DASH.png).
     which: 0 iguana, 1 iguana after DASH, 2 church, 3 church after DASH; n = drawn noise 0..1 */
  var photo = new Image(); photo.onload = function () { window.dispatchEvent(new Event('resize')); }; photo.src = window.SCENE_PHOTOS || 'images/SCENE_PHOTOS.jpg';
  function pic(x, y, s, n, which) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); ctx.fillStyle = '#33507f'; ctx.fillRect(x, y, s, s);
    if (photo.complete && photo.naturalWidth) ctx.drawImage(photo, (which || 0) * 180 + 1, 1, 178, 178, x, y, s, s);
    if (n > 0) { var g = 9, c = s / g; for (var i = 0; i < g * g; i++) if (rnd(i * 3.7) > 0.58) { ctx.fillStyle = 'rgba(243,111,33,' + (n * (0.35 + 0.6 * rnd(i))) + ')'; ctx.fillRect(x + (i % g) * c, y + Math.floor(i / g) * c, c, c); } }
    ctx.restore(); box(x, y, s, s, 3, null, 'rgba(255,255,255,.7)', 1.4);
  }
  /* zoomed detail: 0 AdvAD, 1 DASH (iguana), 2 DiffAttack, 3 DASH (church) */
  function zoom(x, y, s, i, col) { if (photo.complete && photo.naturalWidth) ctx.drawImage(photo, i * 102 + 1, 181, 100, 100, x, y, s, s); box(x, y, s, s, 3, null, col, 2); }

  /* ---------- characters. (x, y) = feet, about 135 tall at k = 1 ---------- */
  function body(x, y, k, o) {
    var d = o.dir || 1, w = o.walk && !REDUCED ? Math.sin(t * 9) : 0, A = o.back || [-21, -62, -17, -46], B = o.front || [21, -62, 18, -46];
    ctx.save(); ctx.translate(x, y);
    if (!o.fly) oval(0, 1, 26 * k, 5 * k, 'rgba(0,0,0,.35)');
    ctx.scale(k * d, k);
    if (o.under) o.under();
    limb([-5, -40, -6 - w * 12, -3], 10, o.legs); limb([5, -40, 6 + w * 12, -3], 10, o.legs);
    limb([-7 - w * 12, -2, 2 - w * 12, -2], 6, '#05080f'); limb([5 + w * 12, -2, 14 + w * 12, -2], 6, '#05080f');
    limb([-13, -80, A[0], A[1], A[2], A[3]], 10, o.shade); dot(A[2], A[3], 5, o.skin || SKIN);
    poly([-17, -89, 17, -89, 21, -(o.hem || 34), -21, -(o.hem || 34)], o.coat); if (o.chest) o.chest();
    dot(0, -103, 13, o.skin || SKIN); if (!o.mask) { dot(3, -104, 1.8, '#1a1410'); dot(9, -104, 1.8, '#1a1410'); limb([2, -96.5, 8, -97], 1.7, '#7a4128'); }
    if (o.head) o.head();
    limb([13, -80, B[0], B[1], B[2], B[3]], 10, o.coat); dot(B[2], B[3], 5, o.skin || SKIN); if (o.tool) o.tool(B[2], B[3]);
    ctx.restore();
  }
  function user(x, y, k) { body(x, y, k, { legs: '#2b3a5c', shade: '#3d7f64', coat: '#4fa07e', head: function () { poly([-14, -104, -12, -118, 0, -121, 12, -118, 13, -108, 4, -112], '#2a1c14'); }, front: [24, -70, 32, -80] }); }
  function attacker(x, y, k, hot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); var b = wob(1.6, 1.5), ty = wob(13, 2);
    var g = ctx.createRadialGradient(0, -70, 10, 0, -70, 105); g.addColorStop(0, 'rgba(255,90,77,' + (0.14 + 0.24 * hot) + ')'); g.addColorStop(1, 'rgba(255,90,77,0)'); ctx.fillStyle = g; ctx.fillRect(-105, -175, 210, 210);
    ctx.fillStyle = '#2b3550'; ctx.beginPath(); ctx.moveTo(-62, 0); ctx.bezierCurveTo(-62, -62, -40, -76, -20, -84 + b); ctx.lineTo(20, -84 + b); ctx.bezierCurveTo(40, -76, 62, -62, 62, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#36425f'; ctx.beginPath(); ctx.moveTo(-34, -74 + b); ctx.bezierCurveTo(-44, -128 + b, -20, -158 + b, 0, -160 + b); ctx.bezierCurveTo(20, -158 + b, 44, -128 + b, 34, -74 + b); ctx.bezierCurveTo(16, -62 + b, -16, -62 + b, -34, -74 + b); ctx.fill();
    oval(0, -108 + b, 23, 30, '#0a1020'); ctx.fillStyle = '#b98363'; ctx.beginPath(); ctx.ellipse(0, -98 + b, 15, 17, 0, 0, Math.PI); ctx.fill();
    poly([-17, -114 + b, -4, -109 + b, -5, -105 + b, -15, -108 + b], RD); poly([17, -114 + b, 4, -109 + b, 5, -105 + b, 15, -108 + b], RD); limb([-6, -90 + b, 1, -88 + b, 8, -92 + b], 2, '#5b2f22');
    limb([-50, -30, -40, -4 + ty], 13, '#36425f'); limb([50, -30, 40, -4 - ty], 13, '#36425f'); box(-36, -44, 72, 44, 5, '#111b33', '#51617f', 1.5); dot(0, -22, 6, RD); box(-78, 0, 156, 8, 3, '#51617f'); ctx.restore();
  }
  function samurai(x, y, k, o) {
    var s = o.slash, a = s < 0 ? -0.15 : mix(-1.6, 1.85, ez(s)), hx = s < 0 ? 22 : mix(12, 34, ez(s)), hy = s < 0 ? -58 : mix(-112, -58, ez(s));
    ctx.save(); ctx.translate(x, y); ctx.rotate((o.bow || 0) * -0.28); ctx.translate(-x, -y);
    body(x, y, k, { dir: -1, legs: '#18233f', shade: '#1d3468', coat: '#2a4a94', hem: 26, mask: 1, front: [mix(24, hx, 0.4), mix(-70, hy, 0.5), hx, hy], back: [-8, -66, s < 0 ? -16 : hx - 8, s < 0 ? -50 : hy + 4],
      under: function () { limb([-20, -58, -44, -34], 5, '#0c0f18'); },
      chest: function () { for (var i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#1d3468' : '#24407f'; ctx.fillRect(-18, -84 + i * 10, 36, 9); ctx.fillStyle = OR; for (var j = 0; j < 5; j++) ctx.fillRect(-15 + j * 7, -82 + i * 10, 2.4, 5); } box(-20, -45, 40, 6, 2, '#0c0f18'); poly([-24, -90, -10, -90, -12, -68, -27, -70], '#24407f'); poly([10, -90, 24, -90, 27, -70, 12, -68], '#24407f'); limb([-26, -71, -12, -69], 2, OR); limb([12, -69, 26, -71], 2, OR); },
      head: function () { poly([-12, -102, 13, -102, 10, -90, 0, -87, -10, -90], '#7d1f22'); limb([-4, -95, 8, -95], 2, '#f4d9c0'); dot(3, -105, 2, '#0c0f18'); dot(9, -105, 2, '#0c0f18'); poly([-24, -92, -15, -118, 15, -118, 24, -92, 15, -98, 14, -109, -13, -109, -14, -98], '#24407f'); ctx.fillStyle = '#1a2c59'; ctx.beginPath(); ctx.arc(0, -112, 16, Math.PI, 0); ctx.fill(); limb([-17, -112, 17, -112], 4, GD); ctx.strokeStyle = GD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(1, -134, 15, 0.25, Math.PI - 0.25); ctx.stroke(); },
      tool: function (X, Y) { ctx.save(); ctx.translate(X, Y); ctx.rotate(a); limb([0, 8, 0, -8], 5, '#0c0f18'); limb([-5, -9, 5, -9], 4, GD); ctx.strokeStyle = '#eef4ff'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(3, -45, -5, -76); ctx.stroke(); ctx.restore(); }
    }); ctx.restore();
  }
  function medic(x, y, k, o) {
    body(x, y, k, { dir: o.dir, walk: o.walk, legs: '#33507f', shade: '#cfd9ea', coat: '#f4f7fd', hem: 26, front: o.fix ? [27, -92, 32, -114] : [27, -84, 34, -100],
      chest: function () { limb([0, -88, 0, -28], 1.4, '#b9c6dc'); ctx.strokeStyle = '#33507f'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(1, -86, 9, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.fillStyle = RD; ctx.fillRect(-14, -62, 9, 3); ctx.fillRect(-11, -65, 3, 9); },
      head: function () { poly([-14, -102, -14, -118, 14, -118, 13, -109, -4, -110], '#33251c'); box(-12, -125, 25, 11, 3, '#fff'); ctx.fillStyle = RD; ctx.fillRect(-3.5, -121, 8, 3); ctx.fillRect(-1, -123.5, 3, 8); },
      tool: function (X, Y) { if (o.fix) { limb([X, Y, X + 2, Y - 14], 4, '#8292ad'); dot(X + 2, Y - 18, 4 + wob(12, 1), GR); } else { ctx.strokeStyle = '#33507f'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(9, -80); ctx.quadraticCurveTo(24, -64, X, Y); ctx.stroke(); dot(X + 1, Y - 6, 6, '#c3cfe4'); dot(X + 1, Y - 6, 3, '#33507f'); } } });
  }
  function builder(x, y, k, cast) {
    var f = REDUCED ? 0.2 : Math.sin(t * 6) * 0.35;
    body(x, y + wob(2.4, 4), k, { fly: 1, legs: '#33406b', shade: '#c98a2e', coat: '#f0b24a', hem: 30, front: cast ? [25, -94, 34, -114] : [24, -70, 32, -78],
      under: function () { [-1, 1].forEach(function (d) { ctx.save(); ctx.translate(0, -76); ctx.scale(d, 1); ctx.rotate(-f); for (var i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-0.85 + i * 0.36); oval(38 - i * 3, 0, 32 - i * 3, 7, i % 2 ? '#dbe8ff' : '#f6f9ff'); ctx.restore(); } ctx.restore(); }); },
      chest: function () { box(-20, -50, 40, 6, 2, '#6b4414'); box(-9, -78, 18, 18, 3, '#d8962f'); },
      head: function () { poly([-14, -100, -13, -112, 13, -112, 13, -107, -6, -108], '#4a2f1c'); ctx.fillStyle = OR; ctx.beginPath(); ctx.arc(0, -110, 15, Math.PI, 0); ctx.fill(); limb([-16, -110, 20, -110], 4, '#d95d14'); },
      tool: function (X, Y) { limb([X, Y, X + 3, Y - 16], 3.4, '#6b4414'); dot(X + 3, Y - 19, cast ? 5 + wob(12, 1.4) : 3, cast ? GD : '#c98a2e'); } });
  }
  function runner(x, y, k, o) {
    body(x, y, k, { walk: o.run, legs: '#1c2a4a', shade: '#c4490d', coat: OR, hem: 40, front: [27, -78, 36, -92], back: o.run ? [-24, -70, -28, -54] : null,
      chest: function () { box(-10, -80, 20, 15, 2, '#fff'); txt('D', 0, -68, 12, '#c4490d', 'center', 800); limb([-20, -44, 20, -44], 3, '#fff'); },
      head: function () { poly([-14, -100, -15, -114, -4, -121, 12, -118, 13, -109, 0, -111], '#2a1c14'); limb([-14, -110, 13, -110], 4, '#fff'); if (o.run) limb([-14, -110, -28, -114 + wob(12, 3)], 3, '#fff'); },
      tool: function (X, Y) { if (o.tile) { ctx.save(); ctx.scale(1, 1); pic(X - 8, Y - 32, 32, 0.2, o.img); ctx.restore(); } } });
  }
  function keeper(x, y, k, glow) {
    body(x, y, k, { legs: '#3a2350', shade: '#4d2f70', coat: '#68409a', hem: 10, front: [26, -90, 32, -112],
      chest: function () { poly([-17, -89, 0, -62, 17, -89, 9, -92, -9, -92], '#8b63bd'); limb([0, -62, 0, -12], 2, '#4d2f70'); box(-20, -53, 40, 7, 2, GD); },
      head: function () { ctx.fillStyle = '#56327f'; ctx.beginPath(); ctx.arc(-1, -105, 17, 2.2, 5.75); ctx.lineTo(-4, -92); ctx.fill(); poly([-9, -95, 11, -95, 7, -76, 0, -72, -6, -78], '#e9ecf4'); limb([3, -96.5, 9, -97], 1.7, '#7a4128'); },
      tool: function (X, Y) { if (glow) dot(X, Y - 20, 22 + wob(6, 2), 'rgba(255,206,107,.22)'); ctx.strokeStyle = GD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X, Y - 26, 8, 0, 6.2832); ctx.stroke(); limb([X, Y - 18, X, Y + 6], 4, GD); limb([X, Y + 5, X + 8, Y + 5], 4, GD); limb([X, Y - 2, X + 6, Y - 2], 4, GD); } });
  }
  function trainer(x, y, k, o) {
    body(x, y, k, { dir: -1, walk: o.walk, legs: '#1c2a4a', shade: '#1b7d5a', coat: '#25a577', hem: 38, front: o.push ? [28, -78, 42, -76] : [22, -62, 28, -76], back: o.push ? [10, -66, 40, -62] : null,
      chest: function () { limb([-16, -84, -19, -42], 3, '#fff'); limb([0, -88, 3, -68], 1.8, '#fff'); dot(3, -66, 4, GD); },
      head: function () { ctx.fillStyle = '#17634a'; ctx.beginPath(); ctx.arc(0, -107, 14.5, Math.PI, 0); ctx.fill(); limb([8, -107, 24, -106], 4, '#17634a'); } });
  }

  function tailor(x, y, k, o) {
    body(x, y, k, { dir: o.dir, walk: o.walk, legs: '#26324f', shade: '#1f7f8c', coat: '#2aa3b3', hem: 32, front: o.sew ? [27, -92, 34, -112] : [24, -70, 32, -80],
      chest: function () { poly([-13, -76, 13, -76, 16, -34, -16, -34], '#f3ead7'); limb([-10, -88, -7, -76], 2.4, '#f3ead7'); limb([10, -88, 7, -76], 2.4, '#f3ead7'); limb([-16, -88, -11, -58, -13, -44], 3, GD); box(-7, -56, 14, 11, 2, '#dccfb4'); },
      head: function () { poly([-14, -100, -15, -114, -5, -121, 11, -119, 14, -110, 2, -112], '#8a8f9c'); ctx.strokeStyle = '#1a2338'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(2.5, -104, 4, 0, 6.2832); ctx.stroke(); ctx.beginPath(); ctx.arc(10.5, -104, 3.6, 0, 6.2832); ctx.stroke(); },
      tool: function (X, Y) { limb([X - 3, Y + 8, X + 6, Y - 22], 2.6, '#eef4ff'); dot(X + 6, Y - 22, o.sew ? 4 + wob(12, 1) : 2, GD); } });
  }

  /* ---------- shared panels ---------- */
  function panel(r, title, hot, col) { box(r[0], r[1], r[2], r[3], 14, 'rgba(255,255,255,.035)', hot ? col : 'rgba(255,255,255,.16)', hot ? 2 : 1); txt(title, r[0] + 16, r[1] + 24, 11, MU, 'left', 700, MONO); }
  function room(r, title, right) { box(r[0], r[1], r[2], r[3], 16, '#0c1833', 'rgba(127,176,255,.45)', 1.6); txt(title, r[0] + 16, r[1] + 22, 11, MU, 'left', 700, MONO); if (right) txt(right, r[0] + r[2] - 16, r[1] + 22, 11, BL, 'right', 700, MONO); }
  function side(k, head, sub, col) { var a = k.a; if (k.slim) { txt(head, a[0] + 128, a[1] + 44, 14, col, 'left', 800, MONO); txt(sub, a[0] + 128, a[1] + 64, 12, TX, 'left', 600); } else { txt(head, a[0] + 110, a[1] + 28, 14, col, 'center', 800, MONO); txt(sub, a[0] + 110, a[1] + 48, 12.5, TX, 'center', 600); } }
  function spot(k) { return k.slim ? [k.a[0] + 58, k.a[1] + 138, 0.76] : [k.a[0] + 108, k.a[1] + 296, 1]; }
  function rows(k, y, list) { var c = k.c; list.forEach(function (r, i) { var yy = y + i * (k.slim ? 22 : 36); dot(c[0] + 23, yy - 4, 6, r[1] ? r[2] : 'rgba(255,255,255,.14)'); txt(r[0], c[0] + 38, yy, k.slim ? 12 : 13.5, r[1] ? TX : MU, 'left', 700); }); }
  function pct(v) { return v.toFixed(1) + '%'; }

  /* ---------- 1. SAMURAI ---------- */
  var S = {};
  S.samurai = {
    ph: ['Input', 'Count', 'Decide', 'Act'], vars: ['Adversarial input', 'Clean input'],
    cap: function (p, v) { return [v ? 'A normal user sends an image to the AI accelerator.' : 'An attacker sends an image with a tiny hidden change.', 'A performance counter (APC) on each layer counts its activity.', 'The on-chip TANTO engine reads all the counters in one pass.', v ? 'The counts look normal, so SAMURAI lets the answer pass.' : 'The counts drift from normal, so SAMURAI stops the attack.'][p]; },
    draw: function (k) {
      var b = k.b, sl = k.slim, adv = k.v === 0, q = k.q, P = spot(k), i, j, col = adv ? RD : GR, n = 4;
      side(k, adv ? 'ATTACKER' : 'USER', adv ? 'hides a tiny change' : 'sends a normal image', col);
      if (adv) attacker(P[0], P[1], P[2], 1 - q[1]); else user(P[0], P[1] + 6, P[2] * 1.15);
      room(b, 'AI ACCELERATOR', 'inference');
      var x0 = b[0] + (sl ? 34 : 64), x1 = b[0] + (sl ? 196 : 300), top = b[1] + (sl ? 40 : 50), hgt = sl ? 100 : 145, cnt = [4, 6, 6, 3], X = [], wave = q[1] * 3.6 - 0.3, active = k.ph === 1 || REDUCED;
      for (i = 0; i < n; i++) X.push(mix(x0, x1, i / 3));
      function Y(l, m) { return top + hgt * (m + 0.5) / cnt[l]; }
      for (i = 0; i < 3; i++) for (j = 0; j < cnt[i]; j++) for (var m = 0; m < cnt[i + 1]; m++) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.07 + 0.22 * (k.ph === 1 ? cl(1 - Math.abs(wave - i - 0.5)) : 0)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X[i], Y(i, j)); ctx.lineTo(X[i + 1], Y(i + 1, m)); ctx.stroke(); }
      for (i = 0; i < n; i++) for (j = 0; j < cnt[i]; j++) { var on = active ? cl(1 - Math.abs(wave - i)) : 0, hot = adv && rnd(i * 7 + j * 3) > 0.5; dot(X[i], Y(i, j), (sl ? 4 : 5.5) + 2.5 * on, on > 0.05 ? (hot ? OR : BL) : '#33507f'); }
      var ay = b[1] + (sl ? 152 : 222), aw = sl ? 48 : 74, ah = sl ? 34 : 44, nom = [412, 968, 731, 205], dv = [0.04, 0.17, 0.29, 0.41];
      for (i = 0; i < n; i++) { var g = ez(wave - i + 0.6), al = adv && g > 0.98 && dv[i] > 0.1; dash(X[i], top + hgt + 2, X[i], ay, al ? OR : 'rgba(127,176,255,.6)', 1.2); box(X[i] - aw / 2, ay, aw, ah, 7, al ? '#3a2417' : '#12254a', al ? OR : 'rgba(127,176,255,.6)', al ? 2 : 1); txt('APC ' + (i + 1), X[i], ay + 13, sl ? 10 : 11, MU, 'center', 700, MONO); txt(('000' + Math.round(nom[i] * (1 + (adv ? dv[i] : 0)) * g)).slice(-4), X[i], ay + ah - 7, sl ? 12 : 15, al ? '#ffb48a' : TX, 'center', 800, MONO); }
      var ty = b[1] + (sl ? 206 : 296), tw = sl ? 170 : 236, tx = b[0] + (sl ? 30 : 62), dec = q[2] > 0.6;
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.4; for (i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(X[i], ay + ah); ctx.lineTo(X[i], ty); ctx.stroke(); if (k.ph === 2) dot(X[i], mix(ay + ah, ty, (t * 1.5 + i * 0.2) % 1), 3, adv ? OR : BL); }
      box(tx, ty, tw, sl ? 40 : 50, 9, '#0a1530', dec ? col : 'rgba(255,255,255,.35)', dec ? 2.4 : 1.2); txt('TANTO ENGINE', tx + 12, ty + (sl ? 16 : 20), sl ? 10.5 : 12, MU, 'left', 700, MONO); txt(dec ? (adv ? 'attack detected' : 'clean') : k.ph >= 2 ? 'reading counters' : 'waiting', tx + 12, ty + (sl ? 32 : 39), sl ? 13 : 16, dec ? col : TX, 'left', 800);
      /* input flies in */
      if (k.ph === 0) { var z = ez(q[0] * 1.15), s0 = sl ? 44 : 70; pic(mix(P[0] + (sl ? 90 : 30), X[0] - s0 / 2, z) - (sl ? 0 : 0), mix(P[1] - (sl ? 46 : 140), top + hgt / 2 - s0 / 2, z), s0, adv ? 0.45 : 0, adv ? 0 : 2); }
      /* guard at the exit */
      var gx = b[0] + b[2] - (sl ? 62 : 84), fy = b[1] + b[3] - (sl ? 14 : 28), gk = sl ? 0.88 : 1.22, sp = adv && k.ph === 3 ? cl((q[3] - 0.32) / 0.14) : -1, bow = !adv && k.ph === 3 ? Math.sin(cl(q[3] / 0.7) * 3.14) : 0;
      ctx.fillStyle = 'rgba(127,176,255,.16)'; ctx.fillRect(gx - (sl ? 52 : 76), fy, sl ? 106 : 150, 3);
      samurai(gx, fy, gk, { slash: adv && k.ph === 3 ? Math.max(0, sp) : -1, bow: bow });
      txt('SAMURAI', gx, b[1] + (sl ? 62 : 90), sl ? 12 : 15, '#fff', 'center', 800); if (!sl) txt('guards the output', gx, b[1] + 108, 12, MU, 'center', 600);
      if (k.ph === 3) {
        var o = sl ? 30 : 46, u = ez(q[3] / 0.32), hitX = gx - (sl ? 46 : 74), oy = fy - (sl ? 44 : 62), ox = mix(X[3] + 10, hitX, u), oY = mix(top + hgt / 2, oy, u);
        if (!adv) { var u2 = ez((q[3] - 0.35) / 0.5); ox = mix(ox, b[0] + b[2] + 4, u2); ctx.globalAlpha = 1 - cl((q[3] - 0.75) * 5); box(ox - o / 2, oY - o / 2 - u2 * 26, o, o, 6, '#123d2c', GR, 2); txt('ok', ox, oY + 5 - u2 * 26, 13, GR, 'center', 800); ctx.globalAlpha = 1; }
        else { var cut = cl((q[3] - 0.42) / 0.4); ctx.globalAlpha = 1 - cut * 0.85; [-1, 1].forEach(function (d) { ctx.save(); ctx.translate(ox + d * cut * 18, oY + cut * cut * 40); ctx.rotate(d * cut * 0.7); ctx.beginPath(); ctx.moveTo(-o, d * o * 0.0 - o * 0.35); ctx.lineTo(o, o * 0.35); ctx.lineTo(o, d * -o); ctx.lineTo(-o, d * -o); ctx.closePath(); ctx.clip(); pic(-o / 2, -o / 2, o, 0.45, 0); ctx.restore(); }); ctx.globalAlpha = 1; if (cut > 0 && cut < 0.5) limb([ox - o, oY - o * 0.5, ox + o, oY + o * 0.5], 4, '#fff'); }
      }
      /* effect: trace */
      var c = k.c, cx = c[0] + 16, cw = c[2] - 32, gy = c[1] + (sl ? 44 : 60), gh = sl ? 62 : 120, thr = 0.62; panel(c, 'APC TRACE SEEN BY TANTO', dec, col);
      box(cx, gy, cw, gh, 8, 'rgba(255,255,255,.04)'); dash(cx, gy + gh * (1 - thr), cx + cw, gy + gh * (1 - thr), OR); txt('threshold', cx + cw / 2, gy + gh * (1 - thr) + 13, 11, OR, 'center', 700);
      ctx.lineWidth = 3; var e = cl(q[1] * 0.75 + q[2] * 0.25), px = cx, py = gy + gh * 0.72; for (i = 1; i <= 90 * e; i++) { var f = i / 90, v = 0.28 + Math.sin(f * 3.14) * (adv ? 0.52 : 0.18) + (rnd(i) - 0.5) * (adv ? 0.13 : 0.05), nx = cx + cw * f, ny = gy + gh * (1 - v); ctx.strokeStyle = v > thr ? RD : BL; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny; }
      if (sl) { txt(dec ? (adv ? (k.ph === 3 && q[3] > 0.45 ? 'Attack blocked' : 'Attack detected') : 'Clean input') : 'Watching', cx, gy + gh + 22, 15, dec ? col : TX, 'left', 800); txt('up to 98% detection', cx + cw, gy + gh + 22, 12, TX, 'right', 700); txt('energy < 3%   area < 4%   latency < 10%', cx, gy + gh + 41, 11.5, MU, 'left', 600); }
      else { txt(dec ? (adv ? (k.ph === 3 && q[3] > 0.45 ? 'Attack blocked' : 'Attack detected') : 'Clean input') : 'Watching', cx, gy + gh + 34, 20, dec ? col : TX, 'left', 800); rows(k, gy + gh + 72, [['98% detection accuracy', 1, GR], ['energy < 3%, area < 4%', 1, GR], ['latency < 10%', 1, GR]]); }
    }
  };

  /* ---------- 2. BARE-AI ---------- */
  var BA = [['ResNet-18', 69.8, 0.1, 67.4, 15], ['ResNet-50', 75.3, 5.2, 72.5, 20], ['VGG-16', 71.1, 3.9, 69.8, 20]];
  S.bareai = {
    ph: ['Bit flip', 'Detect', 'Locate', 'Repair'], vars: ['ResNet-18', 'ResNet-50', 'VGG-16'],
    cap: function (p, v) { return ['The attacker flips ' + BA[v][4] + ' bits in the stored weights.', 'The counters shift and PULSE reports a compromised model.', 'The layer with the largest activation shift is flagged.', 'Outlier weights are reset to the clean mean of that layer.'][p]; },
    draw: function (k) {
      var b = k.b, sl = k.slim, q = k.q, P = spot(k), N = 8, H = 5, i, j, D = BA[k.v];
      side(k, 'ATTACKER', 'flips bits in memory', RD); attacker(P[0], P[1], P[2], 1 - q[1]); room(b, 'MODEL WEIGHTS, LAYER BY LAYER', sl ? '' : 'inference');
      var x0 = b[0] + 20, gw = (b[2] - 40) / N, cs = sl ? 12 : 17, top = b[1] + (sl ? 36 : 44), R = 5, bad = { 1: 1, 6: 1, 8: 1, 12: 1 }, order = [1, 6, 8, 12];
      for (i = 0; i < N; i++) {
        var cx = x0 + gw * (i + 0.5), fl = i === H && q[2] > 0.5 && q[3] < 1; if (i === H && q[2] > 0.5) box(cx - cs * 1.5 - 5, top - 5, cs * 3 + 9, R * cs + 9, 6, q[3] > 0.95 ? 'rgba(57,217,138,.12)' : 'rgba(243,111,33,.14)', q[3] > 0.95 ? GR : OR, 2);
        for (j = 0; j < 15; j++) { var X = cx + ((j % 3) - 1.5) * cs, Y = top + Math.floor(j / 3) * cs, c = 'hsl(217,45%,' + (30 + 26 * rnd(i * 17 + j)) + '%)'; if (i === H && bad[j]) { var o = order.indexOf(j); if (q[0] > 0.35 + o * 0.12) c = RD; if (q[3] > 0.2 + o * 0.17) c = GR; } ctx.fillStyle = c; ctx.fillRect(X, Y, cs - 2, cs - 2); }
        txt('L' + (i + 1), cx, top + R * cs + 14, 11, i === H && q[2] > 0.5 ? OR : MU, 'center', 700, MONO);
      }
      var hx = x0 + gw * (H + 0.5); if (k.ph === 0 && q[0] > 0.15) { var z = Math.min(3, Math.floor((q[0] - 0.25) / 0.14)), jj = order[Math.max(0, z)]; bolt(P[0] + 40 * P[2], P[1] - 40 * P[2], hx + ((jj % 3) - 1) * cs, top + Math.floor(jj / 3) * cs + 6, RD, 3); }
      /* activation shift bars */
      var by = top + R * cs + (sl ? 62 : 104), bh = sl ? 40 : 72, sh = [0.12, 0.2, 0.1, 0.24, 0.18, 1, 0.22, 0.14], g = ez(q[2] * 1.7);
      if (g > 0) { for (i = 0; i < N; i++) { var hh = bh * sh[i] * g * (i === H ? 1 - 0.82 * ez(q[3] * 1.2 - 0.2) : 1), hc = i === H ? (q[3] > 0.95 ? GR : OR) : BL; box(x0 + gw * (i + 0.5) - gw * 0.22, by - hh, gw * 0.44, hh, 3, hc); } dash(x0, by - bh * 0.88, x0 + gw * N, by - bh * 0.88, GD); txt(sl ? 'mean + 2 std' : 'activation shift limit: mean + 2 std', x0 + 4, by - bh * 0.88 + (sl ? 12 : -5), 11, GD, 'left', 700); }
      else txt(k.ph === 1 ? 'reading the activation counters' : '', x0 + 4, by - bh * 0.4, 13, BL);
      ctx.fillStyle = 'rgba(127,176,255,.16)'; ctx.fillRect(x0, by, b[2] - 40, 2);
      /* PULSE the doctor */
      var fy = b[1] + b[3] - (sl ? 10 : 14), sx = x0 + 30, u = ez(q[1] * 1.05), mk = sl ? 0.62 : 0.92, end = hx - 33 * mk, mx = k.ph === 0 ? sx : k.ph === 1 ? mix(sx, b[0] + b[2] * 0.45, u) : mix(b[0] + b[2] * 0.45, end, ez(q[2] * 1.8));
      medic(mx, fy, mk, { walk: (k.ph === 1 && q[1] < 0.95) || (k.ph === 2 && q[2] < 0.55), fix: k.ph === 3 });
      if (k.ph === 3 && q[3] < 0.95) limb([hx, fy - 134 * mk, hx, top + R * cs + 20], 2.4, 'rgba(57,217,138,.7)');
      var lx = k.ph === 0 ? mx + 58 : mx - (sl ? 50 : 72); box(lx - (sl ? 28 : 40), fy - (sl ? 46 : 70), sl ? 56 : 80, sl ? 20 : 26, 6, '#0a1530', GR, 1.3); txt('PULSE', lx, fy - (sl ? 32 : 52), sl ? 12 : 14, '#fff', 'center', 800);
      /* effect */
      var c0 = k.c, X0 = c0[0] + 16, w = c0[2] - 32, acc = mix(mix(D[1], D[2], ez((q[0] - 0.35) / 0.5)), D[3], ez((q[3] - 0.2) / 0.65)), broken = acc < 40, ac = k.ph === 3 && !broken ? GR : broken ? RD : BL; panel(c0, sl ? 'EFFECT: ' + D[0] + ', ImageNet' : 'EFFECT ON THE MODEL', k.ph === 3 && !broken, GR);
      var hy = c0[1] + (sl ? 50 : 92), hhh = sl ? 12 : 26; ctx.strokeStyle = ac; ctx.lineWidth = 3; ctx.beginPath(); for (i = 0; i <= 80; i++) { var f = i / 80, z2 = (f * 3 - (REDUCED ? 0 : t * 0.7)) % 1; if (z2 < 0) z2 += 1; var beat = z2 > 0.42 && z2 < 0.58 ? Math.sin((z2 - 0.42) / 0.16 * 6.283) : 0; if (broken) beat = beat * 0.15 + (rnd(i + Math.floor(t * 8)) - 0.5) * 0.7; ctx.lineTo(X0 + w * f, hy - beat * hhh); } ctx.stroke();
      if (!sl) txt(D[0] + ', ImageNet', X0, c0[1] + 52, 17, '#fff', 'left', 800);
      meter(X0, c0[1] + (sl ? 86 : 160), w, acc / 100, ac, 'Accuracy', pct(acc));
      if (sl) { txt((k.ph > 0 ? 'Detected' : 'Hidden') + (q[2] > 0.5 ? '  >  layer found' : '') + (k.ph === 3 && !broken ? '  >  repaired' : ''), X0, c0[1] + 121, 12.5, TX); txt('clean ' + pct(D[1]) + ',  no retraining', X0, c0[1] + 143, 12, MU, 'left', 600); }
      else { rows(k, c0[1] + 208, [['Attack detected by PULSE', k.ph > 1 || q[1] > 0.6, GR], ['Damaged layer found', q[2] > 0.5, GR], ['Weights repaired', k.ph === 3 && !broken, GR]]); txt('Clean accuracy ' + pct(D[1]), X0, c0[1] + 322, 13, TX, 'left', 700); txt('No retraining needed.', X0, c0[1] + 344, 12.5, MU, 'left', 600); }
    }
  };

  /* ---------- 3. WINGS ---------- */
  var WG = [['FC layers', 53], ['AlexNet', 14], ['ResNet-50', 11]];
  S.wings = {
    ph: ['Rank', 'Compress', 'Predict', 'Rebuild'], vars: ['FC layers', 'AlexNet', 'ResNet-50'],
    cap: function (p) { return ['Gradients show which layers are sensitive.', 'PCA shrinks the low-sensitivity layers. The rest stay as they are.', 'Small SVR models predict each layer from the one before it.', 'Weights are generated at inference time instead of being stored.'][p]; },
    draw: function (k) {
      var b = k.b, a = k.a, sl = k.slim, q = k.q, i, j, D = WG[k.v], keep = 3, N = 5, small = ez(q[1] * 1.2 - 0.1);
      /* storage shelf */
      side(k, 'WEIGHT STORAGE', small > 0.9 ? 'almost empty' : small > 0.1 ? 'emptying' : 'full', BL); var sx = sl ? a[0] + 14 : a[0] + 26, sy = sl ? a[1] + 22 : a[1] + 72, sw = sl ? 96 : 168, sh = sl ? 114 : 252, rowsN = 4, colsN = 3, total = 12, left = Math.max(1, Math.round(mix(12, 12 / D[1] + 0.4, small)));
      box(sx, sy, sw, sh, 8, 'rgba(255,255,255,.04)', 'rgba(127,176,255,.45)', 1.4);
      for (i = 0; i < rowsN; i++) { ctx.fillStyle = 'rgba(127,176,255,.35)'; ctx.fillRect(sx + 4, sy + sh * (i + 1) / rowsN - 4, sw - 8, 2); for (j = 0; j < colsN; j++) { var id = (rowsN - 1 - i) * colsN + j; if (id < left) box(sx + 8 + j * (sw - 12) / colsN, sy + sh * i / rowsN + sh * 0.055, (sw - 28) / colsN, sh / rowsN - sh * 0.055 - 5, 4, id === 0 ? GD : '#33507f', 'rgba(255,255,255,.35)'); } }
      if (sl) txt(small > 0.4 ? 'only the small parts are kept' : 'every weight is stored', a[0] + 128, a[1] + 84, 12, MU, 'left', 600); else txt(small > 0.4 ? 'only the small parts are kept' : 'every weight is stored', a[0] + 110, sy + sh + 26, 12.5, MU, 'center', 600);
      room(b, 'DNN LAYERS', k.ph === 3 ? 'inference' : 'offline');
      var gw = (b[2] - 32) / N, bs = sl ? 52 : 76, top = b[1] + (sl ? 74 : 96), X = [], flyI = 0;
      for (i = 0; i < N; i++) X.push(b[0] + 16 + gw * (i + 0.5));
      var sens = [0.32, 0.24, 0.3, 0.95, 0.2];
      for (i = 0; i < N; i++) {
        var hi = i === keep, r = ez(q[0] * 2.2 - i * 0.22), sH = sl ? 24 : 36; box(X[i] - bs / 2, top - 10 - sH * sens[i] * r, bs, sH * sens[i] * r, 3, hi ? OR : BL);
        var pred = !hi && i > 0, w = bs, al = 1, st = 0;
        if (!hi) { var sq = ez(q[1] * 1.6 - 0.1); w = mix(bs, bs * 0.2, sq); if (pred) al = 1 - ez(q[1] * 3 - 2); if (pred && k.ph >= 2) { al = ez(q[2] * 4.2 - (i > keep ? i - 1 : i) * 0.95 + 0.3); } if (k.ph === 3) { st = ez(q[3] * 6 - i * 0.95); w = mix(bs * 0.2, bs, st); } }
        dash(X[i] - bs / 2, top, X[i] + bs / 2, top, 'rgba(255,255,255,.3)', 1); box(X[i] - bs / 2, top, bs, bs, 4, null, 'rgba(255,255,255,.18)');
        ctx.globalAlpha = al; var g = 6, c = bs / g; ctx.save(); ctx.beginPath(); ctx.rect(X[i] - w / 2, top, w, bs); ctx.clip(); for (j = 0; j < 36; j++) { ctx.fillStyle = 'hsl(' + (hi ? 22 : k.ph >= 2 && pred ? 42 : 217) + ',' + (hi ? 80 : 55) + '%,' + (32 + 30 * rnd(i * 41 + j)) + '%)'; ctx.fillRect(X[i] - w / 2 + (j % g) * w / g, top + Math.floor(j / g) * c, Math.max(1, w / g - 1), c - 1); } ctx.restore(); ctx.globalAlpha = 1;
        var lb = hi ? (q[0] > 0.6 ? 'kept' : '') : q[0] < 0.6 ? '' : k.ph === 0 ? 'low' : k.ph === 1 ? 'PCA' : k.ph === 2 ? (i ? 'SVR' : 'stored') : st > 0.9 ? 'rebuilt' : 'PCA'; txt(lb, X[i], top + bs + 16, sl ? 11 : 13, hi ? OR : st > 0.9 ? GR : TX, 'center', 700); if (st > 0.1 || (k.ph === 2 && al > 0.1)) flyI = Math.max(flyI, i);
      }
      if (k.ph === 2) [[0, 1], [1, 2], [2, 4]].forEach(function (e, n) { var z = cl(q[2] * 4.2 - 0.3 - n); if (z <= 0) return; var x0 = X[e[0]], x1 = X[e[1]], y0 = top + bs + 24, dp = sl ? 14 : 22; ctx.strokeStyle = GD; ctx.lineWidth = 2.4; ctx.beginPath(); for (j = 0; j <= 20 * z; j++) ctx.lineTo(mix(x0, x1, j / 20), y0 + Math.sin(j / 20 * 3.14) * dp); ctx.stroke(); dot(mix(x0, x1, z), y0 + Math.sin(z * 3.14) * dp, 4.5, GD); });
      var mk = sl ? 0.62 : 0.98, tgt = k.ph < 2 ? b[0] + 70 + ez(q[0]) * (sl ? 40 : 90) + ez(q[1]) * (sl ? 60 : 110) : X[flyI] - 34 * mk; k.m.wx = k.m.wx === undefined || REDUCED ? tgt : k.m.wx + (tgt - k.m.wx) * Math.min(1, k.dt * 3.5);
      builder(k.m.wx, b[1] + b[3] - (sl ? 14 : 20), mk, k.ph > 0);
      if (k.ph < 2) txt('weight generator', b[0] + b[2] - 16, b[1] + b[3] - 16, 12, MU, 'right', 600);
      /* effect */
      var c2 = k.c, X0 = c2[0] + 16, W = c2[2] - 32, ratio = mix(1, D[1], small); panel(c2, 'EFFECT ON STORAGE', small > 0.95, GR);
      txt(small < 0.95 ? (small < 0.05 ? 'original size' : 'shrinking') : D[1] + 'x smaller', X0, c2[1] + (sl ? 58 : 76), sl ? 26 : 34, small > 0.95 ? GR : TX, 'left', 800); if (sl) txt(D[0], X0 + W, c2[1] + 56, 13, TX, 'right', 700); else txt(D[0], X0, c2[1] + 104, 16, TX, 'left', 700);
      meter(X0, c2[1] + (sl ? 90 : 160), W, 1, BL, 'Original weights', '1x'); meter(X0, c2[1] + (sl ? 126 : 212), W, Math.max(0.0, 1 / ratio), GR, 'With WINGS', small > 0.95 ? '1/' + D[1] : small < 0.05 ? 'before' : ''); 
      if (sl) txt('accuracy loss < 1%', X0 + W, c2[1] + 24, 12, GR, 'right', 700); else rows(k, c2[1] + 270, [['Accuracy loss < 1%', 1, GR], ['No retraining', 1, GR], ['A flipped bit becomes visible', 1, GR]]);
    }
  };

  /* ---------- 4. DASH ---------- */
  var DS = [['AdvAD', 79.14, 83.18], ['DiffAttack', 77.24, 91.16]];
  S.dash = {
    ph: ['Try', 'Blend', 'Refine', 'Result'], vars: ['Compare with AdvAD', 'Compare with DiffAttack'],
    cap: function (p) { return ['Each base attack proposes its own version of the image.', 'DASH learns how much weight to give each proposal.', 'The blend runs to the next stage and is improved again.', 'The model is fooled and the image still looks the same.'][p]; },
    draw: function (k) {
      var b = k.b, a = k.a, sl = k.slim, q = k.q, i, j, D = DS[k.v], ps = sl ? 88 : 128;
      side(k, 'IMAGENET PHOTO', k.ph === 3 ? 'looks the same' : 'original', k.ph === 3 ? OR : BL); var ix = sl ? a[0] + 18 : a[0] + 46, iy = sl ? a[1] + 28 : a[1] + 84; pic(ix, iy, ps, 0, k.v * 2 + (k.ph === 3 && q[3] > 0.3 ? 1 : 0));
      var fooled = k.ph === 3 && q[3] > 0.3; if (sl) { txt('robust model says:', a[0] + 128, a[1] + 94, 12, MU, 'left', 600); txt(fooled ? 'something else' : (k.v ? 'church' : 'iguana'), a[0] + 128, a[1] + 114, 16, fooled ? RD : GR, 'left', 800); } else { txt('robust model says', a[0] + 110, iy + ps + 40, 13, MU, 'center', 600); txt(fooled ? 'something else' : (k.v ? 'church' : 'iguana'), a[0] + 110, iy + ps + 66, 20, fooled ? RD : GR, 'center', 800); }
      if (fooled) { var zs = sl ? 52 : 70, zx = sl ? [a[0] + 292, a[0] + 292] : [a[0] + 34, a[0] + 116], zy = sl ? [a[1] + 14, a[1] + 84] : [a[1] + 290, a[1] + 290];
        zoom(zx[0], zy[0], zs, k.v * 2, BL); zoom(zx[1], zy[1], zs, k.v * 2 + 1, OR); txt(D[0], zx[0] + zs / 2, zy[0] + zs + 12, 11, BL, 'center', 700); txt('DASH', zx[1] + zs / 2, zy[1] + zs + 12, 11, OR, 'center', 700); }
      room(b, 'DASH: THREE ATTACK STAGES', sl ? '' : 'meta-attack');
      var names = ['FGSM', 'PGD', 'CW', 'FAB', 'MI-FGSM'], fin = [[0.12, 0.62, 0.92, 0.3, 0.5], [0.08, 0.4, 0.78, 0.7, 0.26], [0.05, 0.24, 0.95, 0.52, 0.16]], sw = (b[2] - 32 - 20) / 3, top = b[1] + (sl ? 36 : 40), sh = sl ? 142 : 196, sp = [k.ph === 0 ? 0 : ez(q[1] * 1.3), ez(q[2] * 2.4 - 0.35), ez(q[2] * 2.4 - 1.35)], run = k.ph === 2;
      for (i = 0; i < 3; i++) {
        var x = b[0] + 16 + i * (sw + 10), act = i === 0 ? q[0] > 0 : sp[i] > 0; box(x, top, sw, sh, 9, act ? 'rgba(243,111,33,.09)' : 'rgba(255,255,255,.03)', act ? OR : 'rgba(255,255,255,.18)', act ? 1.8 : 1); txt('Stage ' + (i + 1), x + 9, top + 17, sl ? 12 : 13, act ? '#fff' : MU, 'left', 800);
        for (j = 0; j < 5; j++) { var yy = top + (sl ? 30 : 34) + j * (sl ? 17 : 21), sH = i === 0 ? cl(q[0] * 5 - j * 0.6) : act ? 1 : 0.25, v = mix(0.45, fin[i][j], sp[i]), lw = sl ? 0 : 58; ctx.globalAlpha = 0.25 + 0.75 * sH; txt(sl && j === 4 ? 'MI' : names[j], x + 9, yy + 9, 11, TX, 'left', 600); var bx = x + (sl ? 44 : 9 + lw), bwid = sw - (sl ? 52 : 18 + lw); box(bx, yy + 1, bwid, 9, 4, 'rgba(255,255,255,.1)'); box(bx, yy + 1, bwid * v * sH, 9, 4, j === 2 ? OR : BL); ctx.globalAlpha = 1; }
        var ts = sl ? 26 : 46; if (sp[i] > 0.25) { ctx.globalAlpha = cl(sp[i] * 2 - 0.5); pic(x + sw / 2 - ts / 2, top + sh - ts - (sl ? 4 : 10), ts, [0.45, 0.22, 0][i], k.v * 2); ctx.globalAlpha = 1; } else if (!sl) txt(i ? '' : 'softmax weights', x + sw / 2, top + sh - 24, 12, MU, 'center', 600);
      }
      var c0 = b[0] + 16 + sw / 2, fy = b[1] + b[3] - (sl ? 8 : 16), mk = sl ? 0.58 : 0.92, z = k.ph < 2 ? 0 : k.ph === 3 ? 2 : ez(q[2] * 2.4) + ez(q[2] * 2.4 - 1.05), mv = run && ((q[2] < 0.42) || (q[2] > 0.44 && q[2] < 0.86)), rx = c0 + z * (sw + 10) - (sl ? 14 : 18);
      ctx.fillStyle = 'rgba(243,111,33,.4)'; ctx.fillRect(b[0] + 16, fy, b[2] - 32, 3); if (mv) for (i = 0; i < 3; i++) limb([rx - 34 * mk - i * 7, fy - 40 * mk - i * 18 * mk, rx - 62 * mk - i * 7, fy - 40 * mk - i * 18 * mk], 2.4, 'rgba(255,255,255,.35)');
      runner(rx, fy, mk, { run: mv, tile: k.ph >= 1, img: k.v * 2 });
      /* effect */
      var c = k.c, X = c[0] + 16, W = c[2] - 32, p = ez(q[3] * 2.4), rv = p > 0.98; panel(c, sl ? 'CIFAR-100, robust model' : 'RESULT ON CIFAR-100', k.ph === 3, OR); if (!sl) { txt('DASH vs ' + D[0], X, c[1] + 54, 19, '#fff', 'left', 800); txt('against a robust model', X, c[1] + 74, 12.5, MU, 'left', 600); }
      if (sl) { var h = (W - 16) / 2; txt('Attack success', X, c[1] + 46, 12.5, OR, 'left', 800); txt('Looks alike (SSIM)', X + h + 16, c[1] + 46, 12.5, GR, 'left', 800); meter(X, c[1] + 78, h, 0.9977 * p, OR, 'DASH', rv ? '99.8%' : 'running'); meter(X, c[1] + 118, h, D[1] / 100, BL, D[0], pct(D[1])); meter(X + h + 16, c[1] + 78, h, 0.9443 * p, GR, 'DASH', rv ? '94.4' : 'running'); meter(X + h + 16, c[1] + 118, h, D[2] / 100, BL, D[0], D[2].toFixed(1)); txt('CVPR 2026', X + W, c[1] + 24, 12, GD, 'right', 800); }
      else { txt('Attack success rate', X, c[1] + 112, 14, OR, 'left', 800); meter(X, c[1] + 142, W, 0.9977 * p, OR, 'DASH', rv ? '99.8%' : 'running'); meter(X, c[1] + 182, W, D[1] / 100, BL, D[0], pct(D[1])); txt('Image similarity (SSIM)', X, c[1] + 232, 14, GR, 'left', 800); meter(X, c[1] + 262, W, 0.9443 * p, GR, 'DASH', rv ? '94.4' : 'running'); meter(X, c[1] + 302, W, D[2] / 100, BL, D[0], D[2].toFixed(1)); txt('CVPR 2026', X, c[1] + 346, 14, GD, 'left', 800); }
    }
  };

  /* ---------- 5. SANAI ---------- */
  var SN = [
    ['Progressive bit search', 'ResNet-18, CIFAR-10, 500 flips', 'Accuracy', 10.1, 94.9],
    ['Targeted attack (T-BFA)', 'ResNet-18, CIFAR-10', 'Attack success', 95.7, 4.9],
    ['LLM sign-bit attack', 'Qwen2-0.5B, 10 flips', 'MMLU score', 25.8, 45.6]
  ];
  S.sanai = {
    ph: ['Select', 'Hide', 'Attack', 'Correct'], vars: ['Bit search', 'Targeted attack', 'LLM attack'],
    cap: function (p) { return ['SANAI finds the critical weights and their top bits.', 'A secret key hides the parity in the low bits of other weights.', 'The attacker flips the most damaging bits.', 'The key reads the hidden parity back and the code repairs the bits.'][p]; },
    draw: function (k) {
      var b = k.b, sl = k.slim, q = k.q, P = spot(k), D = SN[k.v], R = 7, i, r, c;
      side(k, 'ATTACKER', k.ph === 3 ? 'has no key' : D[0].split(' (')[0].toLowerCase(), RD); attacker(P[0], P[1], P[2], k.ph === 2 ? 1 : 0); room(b, 'WEIGHT MEMORY', sl ? '' : 'no extra parity storage');
      var cs = sl ? 16 : 23, top = b[1] + (sl ? 58 : 72), gx = [b[0] + (sl ? 18 : 28), b[0] + b[2] - (sl ? 18 : 28) - 8 * cs], flips = [[0, 1], [2, 0], [3, 2], [5, 0], [6, 1]], show = q[0];
      txt('critical weights', gx[0], top - 10, sl ? 12 : 14, BL, 'left', 800); txt('other weights', gx[1], top - 10, sl ? 12 : 14, GD, 'left', 800);
      for (i = 0; i < 2; i++) for (r = 0; r < R; r++) for (c = 0; c < 8; c++) {
        var x = gx[i] + c * cs, y = top + r * cs, bit = rnd(i * 99 + r * 11 + c * 5) > 0.5 ? '1' : '0', prot = i === 0 && c < 4 && show * 9 > r + 1, f = i === 0 ? flips.findIndex(function (e) { return e[0] === r && e[1] === c; }) : -1, hit = f >= 0 && q[2] > 0.15 + f * 0.14, fix = f >= 0 && q[3] > 0.35 + f * 0.1;
        if (hit) bit = bit === '1' ? '0' : '1'; if (fix) bit = bit === '1' ? '0' : '1';
        box(x, y, cs - 2, cs - 2, 3, fix ? '#12513a' : hit ? '#6b1f22' : prot ? '#1f3f7d' : '#111f3d', fix ? GR : hit ? RD : prot ? BL : 'rgba(255,255,255,.12)', hit || fix ? 2 : 1); txt(bit, x + cs / 2 - 1, y + cs * 0.68, sl ? 10 : 13, prot || hit ? '#fff' : MU, 'center', 700, MONO);
      }
      var gy = top + R * cs; txt('top bits', gx[0] + 2 * cs, gy + 13, 11, BL, 'center', 700); txt('low bits', gx[1] + 6.5 * cs, gy + 13, 11, GD, 'center', 700);
      /* parity marks travel to key-chosen low bits */
      for (i = 0; i < 9; i++) { var rr = Math.floor(rnd(i * 5 + 3) * R), cc = 5 + Math.floor(rnd(i * 7 + 1) * 3), hx = gx[1] + cc * cs + cs / 2 - 1, hy = top + ((i * 3 + 1) % R) * cs + cs / 2 - 1, fx = gx[0] + 3.6 * cs, fy0 = top + (i % R) * cs + cs / 2, z = ez(q[1] * 2.2 - i * 0.13); if (k.ph === 0) break; var xx = mix(fx, hx, z), yy = mix(fy0, hy, z) - Math.sin(z * 3.14) * 24; if (z > 0) { box(hx - cs / 2 + 1, hy - cs / 2 + 1, cs - 2, cs - 2, 3, z > 0.97 ? 'rgba(255,206,107,.22)' : null, z > 0.97 ? GD : null, 1.8); if (z < 0.98) dot(xx, yy, sl ? 4 : 5.5, GD); }
        if (k.ph === 3 && q[3] < 0.85) { var e = flips[i % 5], w = (q[3] * 2.2 + i * 0.12) % 1; dot(mix(hx, gx[0] + e[1] * cs + cs / 2, w), mix(hy, top + e[0] * cs + cs / 2, w) - Math.sin(w * 3.14) * 18, 3.6, GD); } }
      if (k.ph === 2 && q[2] < 0.92) { var n = Math.max(0, Math.min(4, Math.floor((q[2] - 0.1) / 0.14))); bolt(P[0] + 40 * P[2], P[1] - 40 * P[2], gx[0] + flips[n][1] * cs + cs / 2, top + flips[n][0] * cs + cs / 2, RD, 3); }
      var mk = sl ? 0.58 : 0.95, kx = b[0] + b[2] / 2 - 14, ky = b[1] + b[3] - (sl ? 5 : 12); keeper(kx, ky, mk, k.ph === 1 || k.ph === 3);
      txt('SANAI', kx + (sl ? 40 : 58), ky - (sl ? 26 : 40), sl ? 13 : 16, '#fff', 'left', 800); txt('holds the key', kx + (sl ? 40 : 58), ky - (sl ? 11 : 20), sl ? 11 : 12.5, MU, 'left', 600);
      /* effect */
      var C = k.c, X = C[0] + 16, W = C[2] - 32, atk = ez((q[2] - 0.2) / 0.6), cor = ez((q[3] - 0.3) / 0.5), done = cor > 0.95; panel(C, 'EFFECT ON THE MODEL', done, GR);
      txt(D[0], X, C[1] + (sl ? 48 : 58), sl ? 14 : 17, '#fff', 'left', 800); txt(D[1], X, C[1] + (sl ? 66 : 80), 12.5, MU, 'left', 600);
      txt(D[2] + (k.v === 1 ? ' (lower is better)' : ''), X, C[1] + (sl ? 0 : 122), 14, k.ph < 2 || sl ? 'rgba(0,0,0,0)' : TX, 'left', 800);
      if (k.ph < 2) txt('waiting for the attack', X, C[1] + (sl ? 108 : 160), 14, MU, 'left', 600);
      else { meter(X, C[1] + (sl ? 94 : 156), W, (k.v === 1 ? mix(0, D[3], atk) : mix(k.v ? 45 : 95, D[3], atk)) / 100, atk > 0.95 ? RD : BL, sl ? 'No protection: ' + D[2].toLowerCase() : 'No protection', atk > 0.95 ? pct(D[3]) : 'under attack'); meter(X, C[1] + (sl ? 130 : 206), W, k.v === 1 ? D[4] / 100 * cor : mix(k.v ? 45 : 95, D[4], cor) / 100, GR, 'With SANAI', done ? pct(D[4]) : 'correcting'); }
      if (!sl) rows(k, C[1] + 268, [['Critical weights protected', q[0] > 0.9, BL], ['Parity hidden with a key', k.ph > 1 || q[1] > 0.8, GD], ['Zero added parity storage', k.ph > 1 || q[1] > 0.8, GR]]);
    }
  };

  /* ---------- 6. LEAN ---------- */
  var LN = [
    ['Fewer sensitive weights', 'ResNet-18, CIFAR-10', 'Normal', 1, '112k', 'LEAN', 13 / 112, '13k', '9x fewer, accuracy within 0.5 points'],
    ['Less parity to pay', 'Same guarantee, \u03BB = 10', 'Normal', 0.72, '18%', 'LEAN', 0.192, '4.8%', 'about 3.7x less parity'],
    ['Survives more bit flips', 'ResNet-18, 1% code, bit search', 'Normal breaks', 0.4, '200 flips', 'LEAN holds 94%', 0.6, '300 flips', 'all three training seeds'],
    ['Smaller storage', 'ResNet-50, ImageNet', 'INT8', 1, '25.6 MB', 'LEAN', 10.5 / 25.6, '10.5 MB', '77.2% top-1 at 3.29 bits per weight']
  ];
  S.lean = {
    ph: ['Measure', 'Train', 'Reshape', 'Payoff'], vars: ['Fewer sensitive weights', 'Less parity', 'More flips survived', 'Smaller storage'],
    cap: function (p) { return ['A few weights in the tail cause most of the damage.', 'LEAN adds one penalty to the loss. The knob \u03BB sets its strength.', 'Training pushes the sensitive tail back below the line.', 'Fewer sensitive weights means less to protect and store.'][p]; },
    draw: function (k) {
      var b = k.b, a = k.a, sl = k.slim, q = k.q, i, D = LN[k.v], turn = ez(q[1] * 1.3), sh = ez(q[2] * 1.15);
      /* knob */
      side(k, 'TRAINING LOSS', turn > 0.9 ? 'penalty is on' : 'penalty is off', BL); var kx = sl ? a[0] + 62 : a[0] + 110, ky = sl ? a[1] + 82 : a[1] + 170, r = sl ? 38 : 62, an = mix(2.4, 6.6, turn);
      ctx.lineWidth = sl ? 7 : 10; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(kx, ky, r, 2.4, 7.02); ctx.stroke(); ctx.strokeStyle = OR; ctx.beginPath(); ctx.arc(kx, ky, r, 2.4, an); ctx.stroke(); dot(kx, ky, r * 0.72, '#1f3f7d'); limb([kx + Math.cos(an) * r * 0.32, ky + Math.sin(an) * r * 0.32, kx + Math.cos(an) * r * 0.6, ky + Math.sin(an) * r * 0.6], 4, '#fff'); txt('\u03BB', kx, ky + (sl ? 7 : 11), sl ? 20 : 32, '#fff', 'center', 800);
      if (sl) { txt('loss = task loss', a[0] + 128, a[1] + 94, 13, TX, 'left', 700, MONO); txt('+ \u03BB x penalty', a[0] + 128, a[1] + 114, 13, turn > 0.3 ? OR : MU, 'left', 700, MONO); } else { txt('loss = task loss', kx, ky + r + 56, 14, TX, 'center', 700, MONO); txt('+ \u03BB x penalty', kx, ky + r + 80, 14, turn > 0.3 ? OR : MU, 'center', 700, MONO); txt('one fine-tune, ten epochs', kx, ky + r + 112, 12.5, MU, 'center', 600); }
      room(b, 'WEIGHT SENSITIVITY DISTRIBUTION', sl ? '' : 'log scale');
      var x0 = b[0] + 22, w = b[2] - 44, fl = b[1] + b[3] - (sl ? 34 : 44), hh = sl ? 150 : 236, N = 34, tl = 0.66, bw = w / N, grow = ez(q[0] * 1.4), left = 0;
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x0, fl, w, 2);
      for (i = 0; i < N; i++) { var f = (i + 0.5) / N, n0 = Math.exp(-Math.pow((f - 0.36) / 0.13, 2)) + (f > 0.4 ? 0.3 * Math.exp(-Math.pow((f - 0.6) / 0.19, 2)) : 0), n1 = 1.08 * Math.exp(-Math.pow((f - 0.32) / 0.125, 2)) + (f > tl && f < tl + 0.05 ? 0.02 : 0), h = hh * 0.86 * mix(n0, n1, f > 0.4 ? cl(sh * 1.9 - (1 - f) * 1.5) : sh) * grow; if (h > 1) box(x0 + i * bw + 1, fl - h, bw - 2, h, 2, f > tl ? OR : BL); }
      dash(x0 + w * tl, b[1] + (sl ? 38 : 46), x0 + w * tl, fl, GD, 2); txt('sensitive', x0 + w * tl + 7, b[1] + (sl ? 50 : 60), sl ? 12 : 14, OR, 'left', 800); txt('one flip hurts the most', x0 + w * tl + 7, b[1] + 78, 12, sl ? 'rgba(0,0,0,0)' : MU, 'left', 600);
      txt('harmless', x0, fl + 18, 12, MU, 'left', 600); txt('damage if this weight is flipped', x0 + w / 2, fl + 18, 12, sl ? 'rgba(0,0,0,0)' : TX, 'center', 600); txt('harmful', x0 + w, fl + 18, 12, MU, 'right', 600);
      var mk = sl ? 0.62 : 1, wall = x0 + w * mix(0.9, tl + 0.015, sh), tx = wall + 45 * mk; if (k.ph >= 2) { box(wall - 6, fl - 108 * mk, 7, 108 * mk, 3, '#dce7fb', '#8292ad'); } trainer(k.ph >= 2 ? tx : x0 + w - 12 * mk, fl, mk, { push: k.ph === 2 || (k.ph === 3 && REDUCED), walk: k.ph === 2 && q[2] < 0.85 });
      if (k.ph !== 2 || q[2] > 0.5) txt('LEAN', k.ph >= 2 ? tx + 2 : x0 + w - 12 * mk, fl - 128 * mk, sl ? 12 : 15, '#fff', 'center', 800);
      /* effect */
      var c = k.c, X = c[0] + 16, W = c[2] - 32, p = ez(q[2] * 0.5 + q[3] * 1.4), done = k.ph === 3 && p > 0.95; panel(c, 'EFFECT', done, GR); txt(D[0], X, c[1] + (sl ? 46 : 58), sl ? 15 : 18, '#fff', 'left', 800); txt(D[1], X, c[1] + (sl ? 64 : 82), 12.5, MU, 'left', 600);
      meter(X, c[1] + (sl ? 94 : 140), W, D[3], BL, D[2], D[4]); meter(X, c[1] + (sl ? 130 : 196), W, mix(D[3], D[6], p), p > 0.95 ? GR : OR, D[5], done ? D[7] : k.ph < 2 ? 'before training' : 'training');
      if (!sl) { txt('Result', X, c[1] + 258, 12, done ? MU : 'rgba(0,0,0,0)', 'left', 700); if (done) { var ws = D[8].split(', '), y = c[1] + 282; if (ws.length < 2 && D[8].length > 30) ws = [D[8].slice(0, D[8].indexOf(' at ')), D[8].slice(D[8].indexOf(' at ') + 1)]; ws.forEach(function (e, n) { txt(e, X, y + n * 22, 15, n ? TX : GR, 'left', 800); }); } }
    }
  };

  /* ---------- 7. E3-CODE: accuracy (%) at 6% burst error rate, Table 2 of the paper ---------- */
  var E3 = [
    ['ResNet-50', 'ImageNet', 76.1, 0.4, 65.1, 70.0, 74.7],
    ['MobileNet-V2', 'ImageNet', 71.5, 0.0, 20.9, 36.9, 65.5],
    ['ResNet-18', 'CIFAR-10', 82.0, 0.05, 77.5, 78.8, 81.3]
  ];
  S.e3code = {
    ph: ['Plan', 'Embed', 'Burst', 'Correct'], vars: ['ResNet-50', 'MobileNet-V2', 'ResNet-18'],
    cap: function (p) { return ['An optimizer picks the best places for parity across the whole weight.', 'The parity is stitched into the weights, so no extra memory is used.', 'A burst error corrupts many neighboring bits at once.', 'The embedded parity repairs the bits, so far more accuracy is kept.'][p]; },
    draw: function (k) {
      var b = k.b, a = k.a, sl = k.slim, q = k.q, D = E3[k.v], R = 6, i, r, c, storm = k.ph === 2, cx = sl ? a[0] + 62 : a[0] + 110, cy = sl ? a[1] + 58 : a[1] + 150, f = sl ? 0.62 : 1;
      /* storm cloud: burst errors come from the environment, not from an attacker */
      side(k, 'BURST ERROR', storm ? 'hits nearby bits' : 'noise in memory', storm ? RD : BL);
      if (storm) dot(cx, cy, 78 * f, 'rgba(255,90,77,.13)'); var cc = storm ? '#7687a8' : '#465575'; oval(cx - 34 * f, cy + 6 * f, 34 * f, 25 * f, cc); oval(cx + 36 * f, cy + 7 * f, 34 * f, 24 * f, cc); oval(cx, cy - 13 * f, 38 * f, 33 * f, cc); box(cx - 58 * f, cy + 3 * f, 118 * f, 28 * f, 14 * f, cc);
      poly([cx + 6 * f, cy + 36 * f, cx - 15 * f, cy + 70 * f, cx - 2 * f, cy + 70 * f, cx - 11 * f, cy + 98 * f, cx + 18 * f, cy + 60 * f, cx + 4 * f, cy + 60 * f, cx + 17 * f, cy + 36 * f], storm ? GD : '#33415f');
      if (!sl) { txt('Edge devices see bursts', cx, cy + 140, 13, TX, 'center', 700); txt('that corrupt stored weights.', cx, cy + 160, 12.5, MU, 'center', 600); } else { txt('edge devices see bursts that', a[0] + 128, a[1] + 94, 12, MU, 'left', 600); txt('corrupt stored weights', a[0] + 128, a[1] + 110, 12, MU, 'left', 600); }
      room(b, 'WEIGHT MEMORY', sl ? 'no extra memory' : 'zero memory overhead');
      var cs = sl ? 19.5 : 28, gap = sl ? 10 : 14, x0 = b[0] + (b[2] - 16 * cs - gap) / 2, top = b[1] + (sl ? 56 : 74), run = [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [3, 3], [3, 4], [3, 5]], par = [];
      for (r = 0; r < R; r++) for (i = 0; i < 2; i++) { par.push([r, i * 8 + Math.floor(rnd(r * 13 + i * 5 + 2) * 4)]); par.push([r, i * 8 + 4 + Math.floor(rnd(r * 7 + i * 11 + 4) * 4)]); }
      function X(c) { return x0 + c * cs + (c > 7 ? gap : 0); } function Y(r) { return top + r * cs; }
      txt('weight 1', X(0), top - 10, sl ? 12 : 14, BL, 'left', 800); txt('weight 2', X(8), top - 10, sl ? 12 : 14, BL, 'left', 800);
      for (r = 0; r < R; r++) for (c = 0; c < 16; c++) {
        var pi = par.findIndex(function (e) { return e[0] === r && e[1] === c; }), bi = run.findIndex(function (e) { return e[0] === r && e[1] === c; }), plan = pi >= 0 && q[0] * 26 > pi + 1, sewn = pi >= 0 && q[1] * 27 > pi + 1, hit = bi >= 0 && q[2] > 0.25 + bi * 0.03, fix = bi >= 0 && q[3] > 0.2 + bi * 0.05, bit = rnd(r * 31 + c * 7) > 0.5 ? 1 : 0; if (hit && !fix) bit = 1 - bit;
        box(X(c), Y(r), cs - 2, cs - 2, 3, fix ? '#12513a' : hit ? '#6b1f22' : sewn ? '#5a451a' : '#152c5a', fix ? GR : hit ? RD : plan || sewn ? GD : 'rgba(255,255,255,.13)', hit || fix || plan ? 1.8 : 1); txt(String(bit), X(c) + cs / 2 - 1, Y(r) + cs * 0.67, sl ? 11 : 14, sewn && !hit ? GD : hit || fix ? '#fff' : TX, 'center', 700, MONO);
      }
      var gb = top + R * cs + (sl ? 12 : 18); box(x0, gb - 8, 9, 9, 2, '#5a451a', GD, 1.4); txt(k.ph === 0 ? 'planned parity place' : 'parity bit', x0 + 15, gb, sl ? 11 : 12.5, GD, 'left', 700); txt(sl ? 'all bit positions' : 'not only the last bits: all positions are used', X(15) + cs - 2, gb, sl ? 11 : 12.5, MU, 'right', 600);
      if (storm && q[2] > 0.12 && q[2] < 0.75) { bolt(cx + 6 * f, cy + 60 * f, X(4) + cs / 2, Y(2) + cs / 2, GD, 3.4); }
      /* the tailor and the thread */
      var mk = sl ? 0.54 : 0.74, fy = b[1] + b[3] - (sl ? 5 : 10), n = Math.min(par.length - 1, Math.max(0, Math.floor(q[1] * 27) - 1)), tg = k.ph === 0 ? X(1) : k.ph === 1 ? X(par[n][1]) : X(6), lo = b[0] + 40, hi = b[0] + b[2] - (sl ? 60 : 90); tg = Math.max(lo, Math.min(hi, tg - 20 * mk)); k.m.x = k.m.x === undefined || REDUCED ? tg : k.m.x + (tg - k.m.x) * Math.min(1, k.dt * 4);
      if (k.ph === 1 && q[1] < 0.97) { ctx.strokeStyle = GD; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(k.m.x + 40 * mk, fy - 134 * mk); for (i = n; i >= Math.max(0, n - 3); i--) ctx.lineTo(X(par[i][1]) + cs / 2, Y(par[i][0]) + cs / 2); ctx.stroke(); }
      if (k.ph === 3 && q[3] > 0.1 && q[3] < 0.8) for (i = 0; i < 6; i++) { var u = (q[3] * 2.4 + i / 6) % 1, pp = par[4 + i * 2], tt = run[i]; dot(mix(X(pp[1]), X(tt[1]), u) + cs / 2, mix(Y(pp[0]), Y(tt[0]), u) + cs / 2, sl ? 3 : 4, GD); }
      tailor(k.m.x, fy, mk, { sew: k.ph === 1 || k.ph === 3, walk: Math.abs(tg - k.m.x) > 14 }); var right = k.m.x < b[0] + b[2] * 0.55, nx = right ? k.m.x + 56 * mk + 6 : k.m.x - 34 * mk - 6; txt('E\u00B3-CODE', nx, fy - (sl ? 24 : 40), sl ? 13 : 16, '#fff', right ? 'left' : 'right', 800); txt('stitches parity in', nx, fy - (sl ? 10 : 20), sl ? 11 : 12.5, MU, right ? 'left' : 'right', 600);
      /* effect */
      var C = k.c, x = C[0] + 16, W = C[2] - 32, p = ez((q[3] - 0.15) / 0.6), rv = p > 0.97, show = k.ph === 3; panel(C, sl ? D[0] + ', ' + D[1] : 'ACCURACY AT 6% BURST ERRORS', rv, GR);
      if (!sl) { txt(D[0] + ', ' + D[1], x, C[1] + 56, 17, '#fff', 'left', 800); txt('no errors: ' + pct(D[2]), x, C[1] + 78, 12.5, MU, 'left', 600); }
      var L4 = [['Weight nulling', D[3], RD], ['Value-aware parity', D[4], BL], ['E\u00B3-CODE', D[5], GR], ['E\u00B3-CODE-H (hybrid)', D[6], GD]];
      if (!show) txt(k.ph === 2 ? 'burst in progress' : 'waiting for the burst', x, C[1] + (sl ? 84 : 150), 14, MU, 'left', 600);
      else L4.forEach(function (e, i) { var w = sl ? (W - 16) / 2 : W, xx = sl ? x + (i % 2) * (w + 16) : x, yy = sl ? C[1] + 62 + Math.floor(i / 2) * 44 : C[1] + 122 + i * 46; meter(xx, yy, w, e[1] / 100 * p, e[2], sl && i === 3 ? 'E\u00B3-CODE-H' : e[0], rv ? (e[1] === 0.05 ? '0.05%' : pct(e[1])) : ''); });
      if (sl) { txt('at 6% burst errors', x + W, C[1] + 24, 11, MU, 'right', 600); txt('E\u00B3-CODE adds no memory. Hybrid adds < 2%.', x, C[1] + 144, 11.5, TX, 'left', 700); }
      else { txt('E\u00B3-CODE: no extra memory', x, C[1] + 316, 13, GR, 'left', 800); txt('Hybrid: less than 2% extra', x, C[1] + 338, 13, GD, 'left', 800); }
    }
  };

  /* ---------- engine ---------- */
  function mount(card) {
    var cv = card.querySelector('canvas'), sc = S[card.getAttribute('data-scene')]; if (!cv || !sc) return;
    var c2 = cv.getContext('2d'), s = 0, v = 0, L = null, W = 0, H = 0, vis = false, paused = false, raf = 0, last = 0, mem = {}, stat = card.querySelector('.lab-stat'), btns = [].slice.call(card.querySelectorAll('[data-v]')), pb = card.querySelector('[data-pause]'), shown = '', clock = 0;
    function paint(dt) {
      if (!W) return; ctx = c2; t = clock; var kk = Math.min(W / L.w, H / L.h), dpr = Math.min(window.devicePixelRatio || 1, 2), ph = Math.min(3, Math.floor(s / STEP)), i;
      ctx.setTransform(dpr * kk, 0, 0, dpr * kk, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#060e1f'; ctx.fillRect(0, 0, L.w, L.h);
      sc.draw({ s: s, ph: ph, v: v, q: [cl(s / STEP), cl(s / STEP - 1), cl(s / STEP - 2), cl(s / STEP - 3)], a: L.a, b: L.b, c: L.c, slim: L === SLIM, m: mem, dt: dt || 0 });
      var P = L.ph, sl = L === SLIM, pw = (P[2] - 24) / 4;
      for (i = 0; i < 4; i++) { var x = P[0] + i * (pw + 8), f = i < 3 ? cl(s / STEP - i) : cl((s - 12) / (END - 12)); txt((i + 1) + ' ' + sc.ph[i], x, P[1] + 12, sl ? 12 : 14, i === ph ? '#fff' : MU, 'left', i === ph ? 800 : 600); box(x, P[1] + 20, pw, 4, 2, 'rgba(255,255,255,.12)'); if (f > 0) box(x, P[1] + 20, Math.max(4, pw * f), 4, 2, i > 1 ? OR : BL); }
      var ws = sc.cap(ph, v).split(' '), ln = '', ly = P[1] + (sl ? 45 : 58); ctx.font = '600 ' + L.cap + 'px ' + SANS; ws.forEach(function (w) { if (ln && ctx.measureText(ln + ' ' + w).width > P[2]) { txt(ln, P[0], ly, L.cap, TX, 'left', 600); ln = w; ly += L.cap * 1.3; } else ln = ln ? ln + ' ' + w : w; }); txt(ln, P[0], ly, L.cap, TX, 'left', 600);
      var st = sc.vars[v] + ': ' + sc.ph[ph].toLowerCase(); if (stat && st !== shown) stat.textContent = shown = st;
    }
    function size() { W = cv.clientWidth; H = cv.clientHeight; if (!W) return; L = H > W ? SLIM : WIDE; var d = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * d); cv.height = Math.round(H * d); paint(); }
    function tick(now) { raf = 0; var dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0)); last = now; clock += dt; s += dt; if (s >= END) pick((v + 1) % sc.vars.length); paint(dt); go(); }
    function go() { if (!raf && vis && !paused && !REDUCED && !document.hidden && !card.hidden) raf = requestAnimationFrame(tick); }
    function wake() { if (!raf) last = performance.now(); go(); }
    function pick(i) { v = i; s = REDUCED ? END - 0.01 : 0; mem = {}; btns.forEach(function (b, j) { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    function pause(p) { paused = p; if (pb) pb.textContent = p ? 'Play' : 'Pause'; if (!p) wake(); }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); pause(false); paint(); }); });
    if (pb) { if (REDUCED) pb.style.display = 'none'; pb.addEventListener('click', function () { pause(!paused); }); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; wake(); }, { threshold: 0.05 }).observe(cv); else vis = true;
    document.addEventListener('visibilitychange', wake); window.addEventListener('resize', function () { size(); wake(); });
    card.addEventListener('scene:show', function () { pick(v); pause(false); size(); wake(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { paint(); }); pick(0); size(); wake();
  }
  [].forEach.call(document.querySelectorAll('[data-scene]'), mount);

  /* ---------- paper picker ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.paper-tab'));
  function open(i, focus) {
    tabs.forEach(function (b, j) { var on = i === j, card = document.getElementById(b.getAttribute('aria-controls')); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; card.hidden = !on; if (on) { card.dispatchEvent(new CustomEvent('scene:show')); if (focus) b.focus(); } });
    window.dispatchEvent(new Event('resize'));
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { open(i); });
    b.addEventListener('keydown', function (e) { var n = tabs.length, to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null; if (to !== null) { e.preventDefault(); open((to + n) % n, true); } });
  });
  if (tabs.length) open(0);
})();
