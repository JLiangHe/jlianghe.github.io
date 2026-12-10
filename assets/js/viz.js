/*
 * Small animated illustrations for the Selected Work cards on the home page.
 * These are schematic illustrations of the papers' mechanisms, not plots of
 * experimental data.
 */
(function () {
  "use strict";

  var BLUE = "#00356b"; // Yale Blue
  var GREY = "#9aa3ad";
  var FONT = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rgba(alpha) {
    return "rgba(0, 53, 107, " + alpha + ")";
  }

  // Sets up a canvas for crisp drawing and runs `draw(ctx, w, h, t)` while the
  // canvas is on screen. `t` is seconds of animation time.
  function mount(id, draw, staticTime) {
    var canvas = document.getElementById(id);
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var w = 0;
    var h = 0;
    var visible = false;
    var running = false;
    var elapsed = 0;
    var last = null;

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(now) {
      if (!visible) {
        running = false;
        last = null;
        return;
      }
      if (last !== null) elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, elapsed);
      window.requestAnimationFrame(frame);
    }

    function renderStatic() {
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, staticTime);
    }

    resize();
    window.addEventListener("resize", function () {
      resize();
      if (reduceMotion) renderStatic();
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      if (reduceMotion) {
        renderStatic();
      } else {
        visible = true;
        running = true;
        window.requestAnimationFrame(frame);
      }
      return;
    }

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !running) {
        running = true;
        window.requestAnimationFrame(frame);
      }
    }).observe(canvas);
  }

  // Deterministic pseudo-random numbers, so each loop is reproducible.
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var x = Math.imul(s ^ (s >>> 15), 1 | s);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  function col(c, a) {
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  }

  function mixCol(c1, c2, p) {
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * p),
      Math.round(c1[1] + (c2[1] - c1[1]) * p),
      Math.round(c1[2] + (c2[2] - c1[2]) * p)
    ];
  }

  // One accent colour plus greys.
  function palette() {
    return { accent: [0, 53, 107], idle: [166, 166, 173], ink: [18, 18, 20], glow: 0 };
  }

  // Training-time bar shared by the plots: grey at initialisation, blue once
  // trained, with a marker at the current progress `tp` in [0, 1].
  function trainingBar(ctx, pal, tp) {
    var barX0 = 112;
    var barX1 = 365;
    var barY = 250;
    ctx.fillStyle = col(pal.ink, 0.55);
    ctx.font = '10.5px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.textAlign = "left";
    ctx.fillText("training time", 18, barY + 3.5);
    var grad = ctx.createLinearGradient(barX0, 0, barX1, 0);
    grad.addColorStop(0, col(pal.idle, 1));
    grad.addColorStop(1, col(pal.accent, 1));
    ctx.fillStyle = grad;
    ctx.fillRect(barX0, barY - 2, barX1 - barX0, 4);
    var tx = barX0 + (barX1 - barX0) * tp;
    ctx.fillStyle = "#fafaf8";
    ctx.strokeStyle = col(mixCol(pal.idle, pal.accent, tp), 1);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(tx, barY, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  /*
   * Group composition on S4.
   *
   * Left: the group, drawn as its Cayley graph (the permutohedron).
   * Middle: a two-layer network whose hidden neurons each lock onto one
   * irreducible representation during training.
   * Right: for three neurons, that irrep's Fourier coefficient block in each
   * layer becomes low-rank, and the two layers align.
   */
  (function () {
    var VW = 385;
    var VH = 264;
    var TRAIN = 6;
    var HOLD = 3.5;
    var CYCLE = TRAIN + HOLD;

    // Permutohedron: vertices are permutations of (1,2,3,4); edges join
    // permutations that differ by exchanging the values k and k+1.
    var verts = [];
    var edges = [];
    (function () {
      var perms = [];
      (function rec(cur, rest) {
        if (!rest.length) return perms.push(cur);
        for (var i = 0; i < rest.length; i++) {
          rec(cur.concat(rest[i]), rest.slice(0, i).concat(rest.slice(i + 1)));
        }
      })([], [1, 2, 3, 4]);
      var r2 = Math.SQRT2;
      var r6 = Math.sqrt(6);
      var r12 = Math.sqrt(12);
      perms.forEach(function (q) {
        var v = q.map(function (x) {
          return x - 2.5;
        });
        verts.push([
          (v[0] - v[1]) / r2,
          (v[0] + v[1] - 2 * v[2]) / r6,
          (v[0] + v[1] + v[2] - 3 * v[3]) / r12
        ]);
      });
      for (var a = 0; a < perms.length; a++) {
        for (var b = a + 1; b < perms.length; b++) {
          var diff = [];
          for (var i = 0; i < 4; i++) if (perms[a][i] !== perms[b][i]) diff.push(i);
          if (
            diff.length === 2 &&
            Math.abs(perms[a][diff[0]] - perms[a][diff[1]]) === 1
          ) {
            edges.push([a, b]);
          }
        }
      }
    })();

    var N_IN = 5;
    var N_HID = 6;
    var N_OUT = 5;
    var X_IN = 132;
    var X_HID = 172;
    var X_OUT = 212;
    var SHOWN = [0, 2, 5]; // hidden neurons detailed on the right
    var ROW_Y = [66, 126, 186];
    var DIMS = [2, 3, 4]; // dimension of the irrep each shown neuron learns
    var CY = 126;

    function colY(n, i) {
      var top = 56;
      var bottom = 196;
      return top + ((bottom - top) * i) / (n - 1);
    }

    var cache = { round: -1 };

    function setup(round) {
      var rand = rng(77 + round * 15485863);
      var dims = DIMS.slice();
      for (var i = dims.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = dims[i];
        dims[i] = dims[j];
        dims[j] = tmp;
      }
      var neurons = [];
      for (var n = 0; n < N_HID; n++) {
        var shownAt = SHOWN.indexOf(n);
        var d = shownAt >= 0 ? dims[shownAt] : 1;
        var u = [];
        var ph = [];
        for (var c = 0; c < d * d * 2; c++) ph.push(rand() * 6.283);
        for (c = 0; c < d; c++) u.push(0.6 + 0.4 * rand());
        neurons.push({
          d: d,
          u: u,
          ph: ph,
          star: Math.floor(rand() * d),
          delay: 0.2 * rand()
        });
      }
      cache = { round: round, neurons: neurons };
    }

    function bezPath(ctx, x0, y0, x1, y1) {
      var mx = (x0 + x1) / 2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();
    }

    function dot(ctx, x, y, r, color, glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = glow;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // One d x d coefficient block. `byColumn` picks whether the surviving
    // rank-one direction is drawn as a column (layer 1) or a row (layer 2).
    function block(ctx, pal, x, y, size, nr, p, t, byColumn, offset) {
      var d = nr.d;
      var gap = 2;
      var cell = (size - gap * (d - 1)) / d;
      var c = mixCol(pal.idle, pal.accent, p);
      for (var i = 0; i < d; i++) {
        for (var j = 0; j < d; j++) {
          var noise =
            0.15 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.7 + nr.ph[offset + i * d + j]));
          var on = byColumn ? j === nr.star : i === nr.star;
          var fin = d === 1 ? 1 : on ? nr.u[byColumn ? i : j] : 0.04;
          var v = noise + (fin - noise) * p;
          ctx.fillStyle = col(c, 0.06 + 0.9 * v);
          ctx.fillRect(x + j * (cell + gap), y + i * (cell + gap), cell, cell);
        }
      }
      ctx.strokeStyle = col(c, 0.5);
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 3.5, y - 3.5, size + 7, size + 7);
    }

    mount(
      "viz-group",
      function (ctx, w, h, t) {
        var round = Math.floor(t / CYCLE);
        if (cache.round !== round) setup(round);
        var phase = t - round * CYCLE;
        var fade = Math.min(1, phase / 0.6, (CYCLE - phase) / 0.6);
        var neurons = cache.neurons;
        var pal = palette();
        var scale = Math.min(w / VW, h / VH);
        var i, n;

        ctx.save();
        ctx.translate((w - VW * scale) / 2, (h - VH * scale) / 2);
        ctx.scale(scale, scale);

        // --- The group: rotating Cayley graph of S4 ---------------------
        var gx = 56;
        var ang = t * 0.25;
        var ca = Math.cos(ang);
        var sa = Math.sin(ang);
        var ct = Math.cos(0.45);
        var st = Math.sin(0.45);
        var pts = verts.map(function (v) {
          var x = v[0] * ca + v[2] * sa;
          var z = -v[0] * sa + v[2] * ca;
          var y = v[1] * ct - z * st;
          z = v[1] * st + z * ct;
          return [gx + x * 19, CY + y * 19, z];
        });
        ctx.lineWidth = 1;
        edges.forEach(function (e) {
          var depth = (pts[e[0]][2] + pts[e[1]][2]) / 2;
          ctx.strokeStyle = col(pal.ink, 0.16 + 0.06 * depth);
          ctx.beginPath();
          ctx.moveTo(pts[e[0]][0], pts[e[0]][1]);
          ctx.lineTo(pts[e[1]][0], pts[e[1]][1]);
          ctx.stroke();
        });
        pts.forEach(function (pt) {
          dot(ctx, pt[0], pt[1], 1.7 + 0.35 * pt[2], col(pal.accent, 0.6 + 0.2 * pt[2]), 0);
        });

        // --- Data defines the feature space: arc from the group to the
        // irrep blocks the network ends up learning ------------------------
        ctx.strokeStyle = col(pal.accent, 0.9);
        ctx.fillStyle = col(pal.accent, 0.9);
        ctx.lineWidth = 1.2;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(gx, CY - 46);
        ctx.arcTo(gx, 22, 320, 22, 8);
        ctx.arcTo(320, 22, 320, 36, 8);
        ctx.lineTo(320, 35);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(320, 42);
        ctx.lineTo(316, 34);
        ctx.lineTo(324, 34);
        ctx.closePath();
        ctx.fill();

        // --- Flow from the group into the network -----------------------
        ctx.strokeStyle = col(pal.ink, 0.1);
        for (i = 0; i < N_IN; i++) {
          bezPath(ctx, 102, CY, X_IN - 5, colY(N_IN, i));
        }

        // --- Two-layer network ------------------------------------------
        var prog = [];
        for (n = 0; n < N_HID; n++) {
          prog.push(smooth((phase / TRAIN - neurons[n].delay) / 0.8) * fade);
        }
        for (n = 0; n < N_HID; n++) {
          var hy = colY(N_HID, n);
          var strong = SHOWN.indexOf(n) >= 0;
          var ec = mixCol(pal.ink, pal.accent, prog[n]);
          ctx.strokeStyle = col(ec, 0.08 + (strong ? 0.22 : 0.06) * prog[n]);
          for (i = 0; i < N_IN; i++) {
            ctx.beginPath();
            ctx.moveTo(X_IN, colY(N_IN, i));
            ctx.lineTo(X_HID, hy);
            ctx.stroke();
          }
          for (i = 0; i < N_OUT; i++) {
            ctx.beginPath();
            ctx.moveTo(X_HID, hy);
            ctx.lineTo(X_OUT, colY(N_OUT, i));
            ctx.stroke();
          }
        }
        for (i = 0; i < N_IN; i++) dot(ctx, X_IN, colY(N_IN, i), 2.6, col(pal.idle, 1), 0);
        for (i = 0; i < N_OUT; i++) dot(ctx, X_OUT, colY(N_OUT, i), 2.6, col(pal.idle, 1), 0);

        // --- Per-neuron low-rank, aligned blocks --------------------------
        var size = 34;
        for (var r = 0; r < SHOWN.length; r++) {
          n = SHOWN[r];
          var nr = neurons[n];
          var p = prog[n];
          var ry = ROW_Y[r];
          var lc = mixCol(pal.idle, pal.accent, p);

          ctx.strokeStyle = col(lc, 0.3 + 0.5 * p);
          ctx.lineWidth = 1.2;
          bezPath(ctx, X_HID + 5, colY(N_HID, n), 262, ry);
          var s2 = (t * 0.4 + r * 0.31) % 1;
          var mx = (X_HID + 5 + 262) / 2;
          var a = 1 - s2;
          var y0 = colY(N_HID, n);
          dot(
            ctx,
            a * a * a * (X_HID + 5) + 3 * a * s2 * mx + s2 * s2 * s2 * 262,
            a * a * (a + 3 * s2) * y0 + s2 * s2 * (3 * a + s2) * ry,
            1.6,
            col(lc, Math.sin(Math.PI * s2)),
            4 * pal.glow
          );

          block(ctx, pal, 272, ry - size / 2, size, nr, p, t, true, 0);
          block(ctx, pal, 334, ry - size / 2, size, nr, p, t, false, nr.d * nr.d);

          // Alignment link between the two layers.
          var link = smooth((p - 0.6) / 0.4);
          if (link > 0) {
            ctx.strokeStyle = col(pal.accent, 0.9 * link);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(313, ry);
            ctx.lineTo(327, ry);
            ctx.moveTo(316, ry - 3);
            ctx.lineTo(313, ry);
            ctx.lineTo(316, ry + 3);
            ctx.moveTo(324, ry - 3);
            ctx.lineTo(327, ry);
            ctx.lineTo(324, ry + 3);
            ctx.stroke();
          }
        }

        // Hidden neurons drawn last so they sit on top of the edges.
        for (n = 0; n < N_HID; n++) {
          var hc = mixCol(pal.idle, pal.accent, prog[n]);
          dot(ctx, X_HID, colY(N_HID, n), 4.2, col(hc, 1), 8 * prog[n] * pal.glow);
        }

        // Captions for the three parts.
        ctx.fillStyle = col(pal.ink, 0.55);
        ctx.font = '10.5px ui-monospace, "SF Mono", Menlo, monospace';
        ctx.textAlign = "center";
        ctx.fillText("data", gx, 231);
        ctx.fillText("neural network", X_HID, 231);
        ctx.fillText("representation space", 318, 231);

        trainingBar(ctx, pal, Math.min(1, phase / TRAIN) * fade);

        ctx.restore();
      },
      TRAIN
    );
  })();

  /*
   * Modular addition.
   *
   * Top left: the task, (a+b) mod p, with the residues drawn as a turning
   * ring.
   * Left: a two-layer network whose hidden neurons turn blue as they settle
   * on a feature.
   * Right: for three neurons, three tiles. Weights: noise that becomes a
   * cosine. Magnitude: equal Fourier bars that collapse onto a single
   * frequency. Phase: the two layers' phases moving together until they
   * meet. Each neuron keeps a different frequency.
   *
   * Schematic: the curves are interpolated, not simulated.
   */
  (function () {
    var VW = 385;
    var VH = 264;
    var P = 23;
    var TRAIN = 6;
    var HOLD = 3.5;
    var CYCLE = TRAIN + HOLD;
    var TWO_PI = 2 * Math.PI;
    var MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

    var N_IN = 5;
    var N_HID = 6;
    var N_OUT = 5;
    var X_IN = 30;
    var X_HID = 72;
    var X_OUT = 114;
    var SHOWN = [0, 2, 5]; // hidden neurons detailed on the right
    var ROW_Y = [76, 131, 186];
    var BARS = 6;
    var TILE_X = [160, 233, 306];
    var TW = 60;
    var TH = 36;

    function colY(n, i) {
      var top = 68;
      var bottom = 194;
      return top + ((bottom - top) * i) / (n - 1);
    }

    // Fixed per-neuron content, so every loop shows the same picture.
    var neurons = (function () {
      var rand = rng(23);
      var freq = { 0: 2, 2: 3, 5: 5 }; // cycles across the tile
      var LEVELS = {
        0: { meet: 0.76, up: 0.18, down: 0.4 },
        2: { meet: 0.48, up: 0.38, down: 0.32 },
        5: { meet: 0.22, up: 0.5, down: 0.16 }
      };
      var out = [];
      for (var n = 0; n < N_HID; n++) {
        var parts = [];
        for (var c = 0; c < 4; c++) {
          parts.push({ f: 3 + 9 * rand(), ph: rand() * TWO_PI, a: 0.5 + 0.5 * rand() });
        }
        var bars = [];
        for (c = 0; c < BARS; c++) bars.push(0.4 + 0.2 * rand());
        out.push({
          freq: freq[n] || 1,
          phase: rand() * TWO_PI,
          parts: parts,
          bars: bars,
          // Where the two phases meet (0..1 up the tile) and how far above
          // and below they start; a clearly different level for each neuron.
          meet: (LEVELS[n] || LEVELS[0]).meet,
          up: (LEVELS[n] || LEVELS[0]).up,
          down: (LEVELS[n] || LEVELS[0]).down,
          delay: 0.2 * rand()
        });
      }
      return out;
    })();

    function bezPath(ctx, x0, y0, x1, y1) {
      var mx = (x0 + x1) / 2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();
    }

    function dot(ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TWO_PI);
      ctx.fill();
    }

    function frame(ctx, x, y, wd, ht, c) {
      ctx.strokeStyle = col(c, 0.5);
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 3.5, y - 3.5, wd + 7, ht + 7);
    }

    // Tile 1: the neuron's weights, noise that settles into a cosine.
    function waveTile(ctx, pal, x, y, wd, ht, nr, p) {
      var c = mixCol(pal.idle, pal.accent, p);
      var N = 80;
      ctx.strokeStyle = col(c, 1);
      ctx.lineWidth = 1.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (var q = 0; q <= N; q++) {
        var u = q / N;
        var noise = 0;
        for (var i = 0; i < nr.parts.length; i++) {
          noise += nr.parts[i].a * Math.sin(TWO_PI * nr.parts[i].f * u + nr.parts[i].ph);
        }
        noise /= 2.2;
        var clean = Math.cos(TWO_PI * nr.freq * u + nr.phase);
        var v = Math.max(-1, Math.min(1, noise + (clean - noise) * p));
        var px = x + wd * u;
        var py = y + ht / 2 - (ht / 2 - 2) * v;
        if (q === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      frame(ctx, x, y, wd, ht, c);
    }

    // Tile 2: the Fourier magnitudes, equal bars that collapse onto one.
    function barTile(ctx, pal, x, y, wd, ht, nr, p) {
      var c = mixCol(pal.idle, pal.accent, p);
      var gap = 3;
      var bw = (wd - gap * (BARS - 1)) / BARS;
      var winner = nr.freq - 1;
      for (var k = 0; k < BARS; k++) {
        var fin = k === winner ? 1 : 0.04;
        var v = nr.bars[k] + (fin - nr.bars[k]) * p;
        var bh = Math.max(1, ht * v);
        ctx.fillStyle = k === winner ? col(c, 1) : col(pal.idle, 0.75);
        ctx.fillRect(x + k * (bw + gap), y + ht - bh, bw, bh);
      }
      frame(ctx, x, y, wd, ht, c);
    }

    // Tile 3: the two layers' phases, drawn over training time, meeting.
    function phaseTile(ctx, pal, x, y, wd, ht, nr, p) {
      var c = mixCol(pal.idle, pal.accent, p);
      var soft = mixCol(c, [255, 255, 255], 0.5);
      var N = 60;
      var last = Math.max(1, Math.round(N * p));
      [
        { off: -nr.down, c: soft },
        { off: nr.up, c: c }
      ].forEach(function (ln) {
        var ex = x;
        var ey = y;
        ctx.strokeStyle = col(ln.c, 1);
        ctx.lineWidth = 1.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (var q = 0; q <= last; q++) {
          var u = q / N;
          var level = nr.meet + ln.off * (1 - smooth(u / 0.7));
          ex = x + wd * u;
          ey = y + ht - ht * level;
          if (q === 0) ctx.moveTo(ex, ey);
          else ctx.lineTo(ex, ey);
        }
        ctx.stroke();
        dot(ctx, ex, ey, 2.2, col(ln.c, 1));
      });
      frame(ctx, x, y, wd, ht, c);
    }

    mount(
      "viz-modadd",
      function (ctx, w, h, t) {
        var phase = t % CYCLE;
        var fade = Math.min(1, phase / 0.6, (CYCLE - phase) / 0.6);
        var pal = palette();
        var scale = Math.min(w / VW, h / VH);
        var i, n;

        ctx.save();
        ctx.translate((w - VW * scale) / 2, (h - VH * scale) / 2);
        ctx.scale(scale, scale);

        // --- The task: (a+b) mod p, with the residues as a turning ring ----
        var gx = 30;
        var gy = 30;
        var R = 13;
        ctx.strokeStyle = col(pal.ink, 0.16);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(gx, gy, R, 0, TWO_PI);
        ctx.stroke();
        var turn = t * 1.6;
        for (i = 0; i < 12; i++) {
          var ang = (TWO_PI * i) / 12 - Math.PI / 2;
          dot(ctx, gx + R * Math.cos(ang), gy + R * Math.sin(ang), 1.2, col(pal.idle, 1));
        }
        dot(ctx, gx + R * Math.cos(turn), gy + R * Math.sin(turn), 2.6, col(pal.accent, 1));
        ctx.fillStyle = col(pal.ink, 0.7);
        ctx.font = "11px " + MONO;
        ctx.textAlign = "left";
        ctx.fillText("(a+b) mod p", gx + R + 9, gy + 4);

        // --- Two-layer network ------------------------------------------
        var prog = [];
        for (n = 0; n < N_HID; n++) {
          prog.push(smooth((phase / TRAIN - neurons[n].delay) / 0.8) * fade);
        }
        ctx.lineWidth = 1;
        for (n = 0; n < N_HID; n++) {
          var hy = colY(N_HID, n);
          var strong = SHOWN.indexOf(n) >= 0;
          var ec = mixCol(pal.ink, pal.accent, prog[n]);
          ctx.strokeStyle = col(ec, 0.08 + (strong ? 0.22 : 0.06) * prog[n]);
          for (i = 0; i < N_IN; i++) {
            ctx.beginPath();
            ctx.moveTo(X_IN, colY(N_IN, i));
            ctx.lineTo(X_HID, hy);
            ctx.stroke();
          }
          for (i = 0; i < N_OUT; i++) {
            ctx.beginPath();
            ctx.moveTo(X_HID, hy);
            ctx.lineTo(X_OUT, colY(N_OUT, i));
            ctx.stroke();
          }
        }
        for (i = 0; i < N_IN; i++) dot(ctx, X_IN, colY(N_IN, i), 2.6, col(pal.idle, 1));
        for (i = 0; i < N_OUT; i++) dot(ctx, X_OUT, colY(N_OUT, i), 2.6, col(pal.idle, 1));

        // --- Per-neuron tiles: weights, magnitude, phase -------------------
        for (var r = 0; r < SHOWN.length; r++) {
          n = SHOWN[r];
          var nr = neurons[n];
          var p = prog[n];
          var ry = ROW_Y[r];
          var lc = mixCol(pal.idle, pal.accent, p);

          ctx.strokeStyle = col(lc, 0.3 + 0.5 * p);
          ctx.lineWidth = 1.2;
          bezPath(ctx, X_HID + 5, colY(N_HID, n), TILE_X[0] - 8, ry);

          waveTile(ctx, pal, TILE_X[0], ry - TH / 2, TW, TH, nr, p);
          barTile(ctx, pal, TILE_X[1], ry - TH / 2, TW, TH, nr, p);
          phaseTile(ctx, pal, TILE_X[2], ry - TH / 2, TW, TH, nr, p);
        }

        // Hidden neurons drawn last so they sit on top of the edges.
        for (n = 0; n < N_HID; n++) {
          dot(ctx, X_HID, colY(N_HID, n), 4.2, col(mixCol(pal.idle, pal.accent, prog[n]), 1));
        }

        // Column headers for the tiles.
        ctx.fillStyle = col(pal.ink, 0.55);
        ctx.font = "9.5px " + MONO;
        ctx.textAlign = "center";
        ctx.fillText("weights", TILE_X[0] + TW / 2, 44);
        ctx.fillText("magnitude", TILE_X[1] + TW / 2, 44);
        ctx.fillText("phase", TILE_X[2] + TW / 2, 44);

        // Captions.
        ctx.font = "10.5px " + MONO;
        ctx.fillText("neural network", X_HID, 231);
        ctx.fillText("Fourier features", TILE_X[1] + TW / 2, 231);

        trainingBar(ctx, pal, Math.min(1, phase / TRAIN) * fade);

        ctx.restore();
      },
      TRAIN
    );
  })();

  /*
   * Post-training recipe: source text -> data -> training stages.
   *
   * Left: unstructured source text, a stack of pages being scanned.
   * Middle: the three kinds of synthesized data: verifiable questions,
   * rubric-graded open-ended problems, and agentic coding tasks.
   * Between data and training, two gates, as in the report: SFT data is
   * distilled from a teacher (rejection sampling against the item's grader),
   * and RL data is filtered (quality, then on-policy difficulty).
   * Right: the four post-training stages as a stepper. Progress runs down
   * the track; the active stage pulses and the data feeding it lights up.
   *
   * Schematic: which data type feeds which stage is drawn as mixed SFT
   * using all three, the reasoning stage using the two question types, and
   * the agentic stages using the coding tasks.
   */
  (function () {
    var VW = 385;
    var VH = 292;
    var TRAIN = 8;
    var HOLD = 2.5;
    var CYCLE = TRAIN + HOLD;
    var TWO_PI = 2 * Math.PI;
    var MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

    var CY = 132;
    var DATA_Y = [62, 132, 202];
    var DATA_X = 102;
    var TS = 42; // data chip size
    var STAGES = [
      { name: "Mixed SFT", y: 42, from: [0, 1, 2], gate: 0 },
      { name: "Agentic SFT", y: 102, from: [2], gate: 0 },
      { name: "Reasoning RL", y: 162, from: [0, 1], gate: 1 },
      { name: "Agentic RL", y: 222, from: [2], gate: 1 }
    ];
    var TRACK_X = 284;
    // Gates between data and training: how each kind of stage gets its data.
    var GATES = [
      { name: "distill", icon: "cap", y: 72 },
      { name: "filter", icon: "funnel", y: 192 }
    ];
    var GATE_X = 176;
    var GATE_W = 68;
    var GATE_H = 21;

    function bezPoint(x0, y0, x1, y1, u) {
      var mx = (x0 + x1) / 2;
      var a = 1 - u;
      return [
        a * a * a * x0 + 3 * a * u * mx + u * u * u * x1,
        a * a * (a + 3 * u) * y0 + u * u * (3 * a + u) * y1
      ];
    }

    // A flow curve whose stroke fades from `c0` at the start to `c1`.
    function flow(ctx, x0, y0, x1, y1, c0, c1, width) {
      var g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      var mx = (x0 + x1) / 2;
      ctx.strokeStyle = g;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();
    }

    function dot(ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TWO_PI);
      ctx.fill();
    }

    function roundRect(ctx, x, y, wd, ht, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + wd, y, x + wd, y + ht, r);
      ctx.arcTo(x + wd, y + ht, x, y + ht, r);
      ctx.arcTo(x, y + ht, x, y, r);
      ctx.arcTo(x, y, x + wd, y, r);
      ctx.closePath();
    }

    // White rounded card with a soft shadow.
    function card(ctx, pal, x, y, wd, ht, r, stroke) {
      ctx.save();
      ctx.shadowColor = col(pal.accent, 0.16);
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      roundRect(ctx, x, y, wd, ht, r);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
      roundRect(ctx, x + 0.5, y + 0.5, wd - 1, ht - 1, r);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function textLines(ctx, pal, x, y) {
      var lens = [16, 23, 19, 23, 12, 21, 17];
      ctx.strokeStyle = col(pal.ink, 0.18);
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (var i = 0; i < lens.length; i++) {
        ctx.beginPath();
        ctx.moveTo(x, y + i * 5.5);
        ctx.lineTo(x + lens[i], y + i * 5.5);
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    }

    // The three data types, each a rounded chip with a glyph.
    function chip(ctx, pal, kind, x, y, lit) {
      card(ctx, pal, x, y, TS, TS, 9, col(pal.accent, 0.25 + 0.6 * lit));
      if (lit > 0) {
        roundRect(ctx, x, y, TS, TS, 9);
        ctx.fillStyle = col(pal.accent, 0.08 * lit);
        ctx.fill();
      }
      var c = col(pal.accent, 0.75 + 0.25 * lit);
      ctx.strokeStyle = c;
      ctx.fillStyle = c;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      var cx = x + TS / 2;
      var cy = y + TS / 2;
      if (kind === 0) {
        // Verifiable question: a check inside a circle.
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, TWO_PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 4.5, cy + 0.5);
        ctx.lineTo(cx - 1, cy + 4);
        ctx.lineTo(cx + 5, cy - 4);
        ctx.stroke();
      } else if (kind === 1) {
        // Rubric-graded problem: a checklist.
        for (var i = 0; i < 3; i++) {
          var ly = cy - 7 + i * 7;
          ctx.beginPath();
          ctx.arc(cx - 8, ly, 1.6, 0, TWO_PI);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx - 3, ly);
          ctx.lineTo(cx + (i === 1 ? 5 : 9), ly);
          ctx.stroke();
        }
      } else {
        // Agentic coding task: a terminal prompt.
        ctx.beginPath();
        ctx.moveTo(cx - 9, cy - 6);
        ctx.lineTo(cx - 3, cy);
        ctx.lineTo(cx - 9, cy + 6);
        ctx.moveTo(cx + 1, cy + 6);
        ctx.lineTo(cx + 9, cy + 6);
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    }

    mount(
      "viz-recipe",
      function (ctx, w, h, t) {
        var phase = t % CYCLE;
        var fade = Math.min(1, phase / 0.6, (CYCLE - phase) / 0.6);
        var tp = Math.min(1, phase / TRAIN) * fade;
        var pal = palette();
        var scale = Math.min(w / VW, h / VH);
        var s, d;

        ctx.save();
        ctx.translate((w - VW * scale) / 2, (h - VH * scale) / 2);
        ctx.scale(scale, scale);

        var n = STAGES.length;
        var active = Math.min(n - 1, Math.floor(tp * n));
        var running = tp > 0 && tp < 1;
        var lit = [0, 0, 0];
        if (running) {
          STAGES[active].from.forEach(function (k) {
            lit[k] = 1;
          });
        }

        // --- Source text: a stack of pages being scanned --------------------
        var PW = 40;
        var PH = 56;
        var px = 12;
        var py = CY - PH / 2;
        card(ctx, pal, px + 10, py - 8, PW, PH, 5, col(pal.ink, 0.14));
        card(ctx, pal, px + 5, py - 4, PW, PH, 5, col(pal.ink, 0.16));
        card(ctx, pal, px, py, PW, PH, 5, col(pal.ink, 0.22));
        textLines(ctx, pal, px + 7, py + 10);
        // Scan band sweeping down the front page.
        var sweep = (t * 0.45) % 1;
        ctx.save();
        roundRect(ctx, px, py, PW, PH, 5);
        ctx.clip();
        var sy = py - 10 + (PH + 10) * sweep;
        var band = ctx.createLinearGradient(0, sy - 10, 0, sy + 2);
        band.addColorStop(0, col(pal.accent, 0));
        band.addColorStop(1, col(pal.accent, 0.28));
        ctx.fillStyle = band;
        ctx.fillRect(px, sy - 10, PW, 12);
        ctx.restore();

        // --- Source text -> data ---------------------------------------------
        for (d = 0; d < 3; d++) {
          var sx0 = px + PW + 13;
          flow(ctx, sx0, CY, DATA_X - 5, DATA_Y[d], col(pal.ink, 0.08), col(pal.accent, 0.35), 1.1);
          var u0 = (t * 0.4 + d * 0.33) % 1;
          var q0 = bezPoint(sx0, CY, DATA_X - 5, DATA_Y[d], u0);
          dot(ctx, q0[0], q0[1], 1.7, col(pal.accent, 0.85 * Math.sin(Math.PI * u0)));
        }

        // --- Data -> gate -> stages ---------------------------------------------
        var gateOn = [false, false];
        if (running) gateOn[STAGES[active].gate] = true;
        // Every data type reaches both gates.
        GATES.forEach(function (g, gi) {
          for (var k = 0; k < 3; k++) {
            var x0 = DATA_X + TS + 4;
            var x1 = GATE_X - 4;
            var feeds = running && gi === STAGES[active].gate && STAGES[active].from.indexOf(k) >= 0;
            if (feeds) {
              flow(ctx, x0, DATA_Y[k], x1, g.y, col(pal.accent, 0.35), col(pal.accent, 0.9), 1.5);
              var u = (t * 0.8 + k * 0.31) % 1;
              var q = bezPoint(x0, DATA_Y[k], x1, g.y, u);
              dot(ctx, q[0], q[1], 1.9, col(pal.accent, Math.sin(Math.PI * u)));
            } else {
              flow(ctx, x0, DATA_Y[k], x1, g.y, col(pal.ink, 0.1), col(pal.ink, 0.1), 1);
            }
          }
        });
        // Each gate hands its data to its two stages.
        for (s = 0; s < n; s++) {
          var g2 = GATES[STAGES[s].gate];
          var gx0 = GATE_X + GATE_W + 4;
          var gx1 = TRACK_X - 11;
          if (running && s === active) {
            flow(ctx, gx0, g2.y, gx1, STAGES[s].y, col(pal.accent, 0.6), col(pal.accent, 1), 1.5);
            var u2 = (t * 0.9) % 1;
            var q2 = bezPoint(gx0, g2.y, gx1, STAGES[s].y, u2);
            dot(ctx, q2[0], q2[1], 1.9, col(pal.accent, Math.sin(Math.PI * u2)));
          } else {
            flow(ctx, gx0, g2.y, gx1, STAGES[s].y, col(pal.ink, 0.12), col(pal.ink, 0.12), 1);
          }
        }
        GATES.forEach(function (g, gi) {
          var top = g.y - GATE_H / 2;
          card(ctx, pal, GATE_X, top, GATE_W, GATE_H, GATE_H / 2, col(pal.accent, gateOn[gi] ? 0.9 : 0.25));
          if (gateOn[gi]) {
            roundRect(ctx, GATE_X, top, GATE_W, GATE_H, GATE_H / 2);
            ctx.fillStyle = col(pal.accent, 0.08);
            ctx.fill();
          }
          var gc = gateOn[gi] ? col(pal.accent, 1) : col(pal.ink, 0.55);
          ctx.font = (gateOn[gi] ? "600 " : "") + "9.5px " + MONO;
          ctx.textAlign = "left";
          ctx.fillStyle = gc;
          ctx.fillText(g.name, GATE_X + 23, g.y + 3.3);
          // Small icon before the label.
          var ix = GATE_X + 13;
          ctx.strokeStyle = gc;
          ctx.lineWidth = 1.1;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          if (g.icon === "cap") {
            // Graduation cap: distilled from a teacher model.
            ctx.beginPath();
            ctx.moveTo(ix, g.y - 4.5);
            ctx.lineTo(ix + 6, g.y - 1.5);
            ctx.lineTo(ix, g.y + 1.5);
            ctx.lineTo(ix - 6, g.y - 1.5);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(ix - 3.2, g.y + 1.2);
            ctx.lineTo(ix - 3.2, g.y + 3.4);
            ctx.quadraticCurveTo(ix, g.y + 5.6, ix + 3.2, g.y + 3.4);
            ctx.lineTo(ix + 3.2, g.y + 1.2);
            ctx.stroke();
          } else {
            // Funnel: filtering.
            ctx.beginPath();
            ctx.moveTo(ix - 5, g.y - 4.5);
            ctx.lineTo(ix + 5, g.y - 4.5);
            ctx.lineTo(ix + 1.2, g.y);
            ctx.lineTo(ix + 1.2, g.y + 4.5);
            ctx.lineTo(ix - 1.2, g.y + 3.3);
            ctx.lineTo(ix - 1.2, g.y);
            ctx.closePath();
            ctx.fill();
          }
          ctx.lineCap = "butt";
        });
        for (d = 0; d < 3; d++) {
          chip(ctx, pal, d, DATA_X, DATA_Y[d] - TS / 2, lit[d]);
        }

        // --- Training stages: a stepper ------------------------------------------
        var yFirst = STAGES[0].y;
        var yLast = STAGES[n - 1].y;
        ctx.lineCap = "round";
        ctx.strokeStyle = col(pal.idle, 0.55);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(TRACK_X, yFirst);
        ctx.lineTo(TRACK_X, yLast);
        ctx.stroke();
        if (tp > 0) {
          var reach = Math.min(1, (tp * n) / (n - 1));
          ctx.strokeStyle = col(pal.accent, 1);
          ctx.beginPath();
          ctx.moveTo(TRACK_X, yFirst);
          ctx.lineTo(TRACK_X, yFirst + (yLast - yFirst) * reach);
          ctx.stroke();
        }
        ctx.lineCap = "butt";

        for (s = 0; s < n; s++) {
          var sy2 = STAGES[s].y;
          var done = tp >= (s + 1) / n;
          var isActive = running && s === active;
          if (isActive) {
            // Pulsing halo around the active stage.
            var pulse = (t * 1.2) % 1;
            ctx.strokeStyle = col(pal.accent, 0.5 * (1 - pulse));
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(TRACK_X, sy2, 7 + 7 * pulse, 0, TWO_PI);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(TRACK_X, sy2, 7, 0, TWO_PI);
          ctx.fillStyle = done ? col(pal.accent, 1) : "#ffffff";
          ctx.fill();
          ctx.strokeStyle = done || isActive ? col(pal.accent, 1) : col(pal.idle, 1);
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (done) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(TRACK_X - 3, sy2 + 0.3);
            ctx.lineTo(TRACK_X - 0.8, sy2 + 2.6);
            ctx.lineTo(TRACK_X + 3.2, sy2 - 2.4);
            ctx.stroke();
            ctx.lineCap = "butt";
          } else if (isActive) {
            dot(ctx, TRACK_X, sy2, 2.6, col(pal.accent, 1));
          }
          ctx.font = (isActive ? "600 " : "") + "10.5px " + MONO;
          ctx.textAlign = "left";
          ctx.fillStyle = done || isActive ? col(pal.accent, 1) : col(pal.ink, 0.5);
          ctx.fillText(STAGES[s].name, TRACK_X + 15, sy2 + 3.5);
        }

        // Captions for the three parts.
        ctx.fillStyle = col(pal.ink, 0.55);
        ctx.font = "10.5px " + MONO;
        ctx.textAlign = "center";
        ctx.fillText("source", px + PW / 2 + 5, 270);
        ctx.fillText("data", DATA_X + TS / 2, 270);
        ctx.fillText("training", TRACK_X + 42, 270);

        ctx.restore();
      },
      TRAIN
    );
  })();
})();
