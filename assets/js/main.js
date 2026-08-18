/* ═══════════════════════════════════════════════════════════════════════
   Rohan Choudhury · portfolio
   No dependencies. Everything degrades if a piece is unsupported.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ─────────────────────────  1. Theme  ───────────────────────────── */
  (function theme() {
    var btn = $('#themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var now = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', now);
      try { localStorage.setItem('rc-theme', now); } catch (e) {}
      window.dispatchEvent(new CustomEvent('rc:theme'));
    });
  })();

  /* ─────────────────────────  2. Reveal  ──────────────────────────── */
  (function reveal() {
    var items = $$('.rise, .reveal');
    items.forEach(function (el) {
      if (el.dataset.d) el.style.setProperty('--d', el.dataset.d);
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.08 });

    // Hero rises immediately, everything else waits for scroll.
    $$('.rise').forEach(function (el) {
      setTimeout(function () { el.classList.add('is-in'); }, 60);
    });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  })();

  /* ─────────────────────────  3. Counters  ────────────────────────── */
  (function counters() {
    var nums = $$('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target  = parseFloat(el.dataset.count) || 0;
      var suffix  = el.dataset.suffix || '';
      var dur     = reduced.matches ? 1 : 1500;
      var start   = performance.now();

      function frame(now) {
        var p = clamp((now - start) / dur, 0, 1);
        var eased = 1 - Math.pow(1 - p, 4);
        var v = Math.round(target * eased);
        el.textContent = v.toLocaleString('en-US') + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        run(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ─────────────────────────  4. Nav  ─────────────────────────────── */
  (function nav() {
    var bar     = $('#nav');
    var links   = $$('#navLinks > a');
    var pill    = $('#navPill');
    var burger  = $('#burger');
    var menu    = $('#navLinks');
    var current = null;

    function movePill(a) {
      if (!pill || !a || window.innerWidth <= 900) { if (pill) pill.classList.remove('is-on'); return; }
      pill.style.width = a.offsetWidth + 'px';
      pill.style.transform = 'translate(' + a.offsetLeft + 'px, -50%)';
      pill.classList.add('is-on');
    }

    function setActive(id) {
      if (id === current) return;
      current = id;
      var hit = null;
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) hit = a;
      });
      movePill(hit);
    }

    var sections = $$('main section[id]');
    if ('IntersectionObserver' in window && sections.length) {
      var seen = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { seen[e.target.id] = e.intersectionRatio; });
        var best = null, bestR = 0;
        Object.keys(seen).forEach(function (k) {
          if (seen[k] > bestR) { bestR = seen[k]; best = k; }
        });
        if (best && bestR > 0.02) setActive(best);
      }, { threshold: [0, .05, .15, .3, .5, .75, 1], rootMargin: '-18% 0px -50% 0px' });
      sections.forEach(function (s) { io.observe(s); });
    }

    window.addEventListener('resize', function () {
      var a = $('#navLinks > a.is-active');
      if (a) movePill(a);
    });

    if (burger && menu) {
      burger.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        burger.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      menu.addEventListener('click', function (e) {
        if (e.target.tagName !== 'A') return;
        menu.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) burger.click();
      });
    }

    /* scroll-driven: nav background, progress bar, timeline rail */
    var progress = $('#progressBar');
    var rail     = $('#railFill');
    var tl       = $('.tl');
    var ticking  = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (bar) bar.classList.toggle('is-stuck', y > 12);

      if (progress) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? clamp(y / h, 0, 1) * 100 : 0) + '%';
      }

      if (rail && tl) {
        var r = tl.getBoundingClientRect();
        var p = clamp((window.innerHeight * 0.62 - r.top) / r.height, 0, 1);
        rail.style.height = (p * 100) + '%';
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onScroll);
    }, { passive: true });
    onScroll();
  })();

  /* ────────────────  5. Pointer: spotlight, magnets, tilt  ─────────── */
  (function pointer() {
    if (reduced.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.body.classList.add('has-pointer');

    var spot = $('.spotlight');
    var sx = window.innerWidth / 2, sy = window.innerHeight * 0.4;
    var tx = sx, ty = sy;

    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
    }, { passive: true });

    (function loop() {
      sx += (tx - sx) * 0.08;
      sy += (ty - sy) * 0.08;
      if (spot) {
        spot.style.setProperty('--mx', sx + 'px');
        spot.style.setProperty('--my', sy + 'px');
      }
      requestAnimationFrame(loop);
    })();

    /* magnetic buttons */
    $$('.magnet').forEach(function (el) {
      var raf = null, cx = 0, cy = 0, gx = 0, gy = 0;
      function tick() {
        cx += (gx - cx) * 0.18;
        cy += (gy - cy) * 0.18;
        el.style.transform = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px)';
        if (Math.abs(gx - cx) > 0.1 || Math.abs(gy - cy) > 0.1) { raf = requestAnimationFrame(tick); }
        else { raf = null; el.style.transform = gx || gy ? el.style.transform : ''; }
      }
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        gx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        gy = (e.clientY - (r.top + r.height / 2)) * 0.34;
        if (!raf) raf = requestAnimationFrame(tick);
      });
      el.addEventListener('pointerleave', function () {
        gx = 0; gy = 0;
        if (!raf) raf = requestAnimationFrame(tick);
      });
    });

    /* card glow follow + subtle tilt */
    $$('.card.tilt').forEach(function (el) {
      var glow = el.querySelector('.card__glow');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        if (glow) {
          glow.style.setProperty('--cx', (px * 100) + '%');
          glow.style.setProperty('--cy', (py * 100) + '%');
        }
        el.style.transform =
          'perspective(900px) rotateX(' + ((0.5 - py) * 4).toFixed(2) + 'deg) ' +
          'rotateY(' + ((px - 0.5) * 5).toFixed(2) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  })();

  /* ─────────────────────  6. Hero identity network  ───────────────── */
  (function network() {
    var cv = $('#netCanvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var nodes = [];
    var mouse = { x: -9999, y: -9999 };
    var running = true;
    var col = { line: 'rgba(255,255,255,.1)', a: '#8B6CFF', b: '#2FE0C4' };

    function readTheme() {
      var cs = getComputedStyle(document.documentElement);
      col.a = (cs.getPropertyValue('--violet') || '#8B6CFF').trim();
      col.b = (cs.getPropertyValue('--teal') || '#2FE0C4').trim();
      col.dark = document.documentElement.getAttribute('data-theme') !== 'light';
    }

    function build() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width  = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var density = Math.round(clamp((W * H) / 21000, 26, 88));
      nodes = [];
      for (var i = 0; i < density; i++) {
        var hub = i % 9 === 0;
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.19,
          vy: (Math.random() - 0.5) * 0.19,
          r: hub ? 2.6 + Math.random() * 1.4 : 1 + Math.random() * 1.1,
          hub: hub,
          ph: Math.random() * Math.PI * 2
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var link = W < 620 ? 108 : 142;
      var i, j, a, b, d, dx, dy;

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20;

        dx = a.x - mouse.x; dy = a.y - mouse.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130 && d > 0.01) {
          a.x += (dx / d) * (130 - d) * 0.012;
          a.y += (dy / d) * (130 - d) * 0.012;
        }
      }

      ctx.lineWidth = 0.7;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y;
          d = dx * dx + dy * dy;
          if (d > link * link) continue;
          d = Math.sqrt(d);
          var alpha = (1 - d / link) * (col.dark ? 0.3 : 0.24);
          ctx.strokeStyle = hexA(d < link * 0.5 ? col.b : col.a, alpha);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        var pulse = a.hub ? 1 + Math.sin(t / 900 + a.ph) * 0.28 : 1;
        ctx.fillStyle = hexA(a.hub ? col.b : col.a, a.hub ? 0.85 : 0.5);
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r * pulse, 0, Math.PI * 2);
        ctx.fill();
        if (a.hub) {
          ctx.strokeStyle = hexA(col.b, 0.22);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r * pulse * 3.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 0.7;
        }
      }
    }

    function hexA(hex, a) {
      hex = String(hex).trim();
      if (hex.charAt(0) !== '#') return hex;
      if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
      var n = parseInt(hex.slice(1), 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
    }

    function loop(t) {
      if (running) draw(t);
      requestAnimationFrame(loop);
    }

    readTheme(); build();
    window.addEventListener('rc:theme', readTheme);
    window.addEventListener('resize', build);
    window.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    window.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });

    if (reduced.matches) { draw(0); return; }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { running = e[0].isIntersecting; }, { threshold: 0 })
        .observe(cv);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false;
      else running = true;
    });
    requestAnimationFrame(loop);
  })();

  /* ────────────────────  7. Lifecycle walkthrough  ────────────────── */
  (function lifecycle() {
    var stage = $('#lcStage');
    var svg   = $('#lcWires');
    if (!stage || !svg) return;

    var tabs   = $$('.lc__tab');
    var pill   = $('#lcPill');
    var panels = $$('.lc__panel');
    var play   = $('#lcPlay');
    var playTx = $('#lcPlayTxt');

    var PIPS = { ad: 4, entra: 4, sap: 3, apps: 5 };
    var EDGES = [
      { from: 'hr',  to: 'iga',   key: 'in'  },
      { from: 'iga', to: 'pam',   key: 'pam' },
      { from: 'iga', to: 'ad',    key: 'ad'  },
      { from: 'iga', to: 'entra', key: 'entra' },
      { from: 'iga', to: 'sap',   key: 'sap' },
      { from: 'iga', to: 'apps',  key: 'apps' }
    ];

    var STAGES = {
      joiner:  { tone: '--grant',  pip: 'on-grant',  dir: 1,  nodeCls: 'is-grant',  source: 'hr' },
      mover:   { tone: '--change', pip: 'on-change', dir: 1,  nodeCls: 'is-change', source: 'hr' },
      leaver:  { tone: '--revoke', pip: 'on-revoke', dir: 1,  nodeCls: 'is-revoke', source: 'hr' },
      certify: { tone: '--violet', pip: 'on-review', dir: -1, nodeCls: 'is-review', source: null }
    };

    var wires = [];          // { base, live, path, len, key }
    var packets = [];
    var stageKey = 'joiner';
    var autoplay = !reduced.matches;
    var lastEmit = 0;
    var emitIdx  = 0;
    var pipIdx   = {};
    var visible  = true;
    var cycleAt  = 0;
    var ORDER = ['joiner', 'mover', 'leaver', 'certify'];

    /* build pips */
    Object.keys(PIPS).forEach(function (k) {
      var host = stage.querySelector('[data-pips="' + k + '"]');
      if (!host) return;
      host.innerHTML = '';
      for (var i = 0; i < PIPS[k]; i++) host.appendChild(document.createElement('i'));
    });

    function nodeEl(k) { return stage.querySelector('[data-node="' + k + '"]'); }

    function centerOf(el) {
      var r = el.getBoundingClientRect();
      var s = stage.getBoundingClientRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
    }
    function anchor(el, side) {
      var r = el.getBoundingClientRect();
      var s = stage.getBoundingClientRect();
      var y = r.top - s.top + r.height / 2;
      return side === 'right'
        ? { x: r.right - s.left, y: y }
        : { x: r.left  - s.left, y: y };
    }

    function ns(tag) { return document.createElementNS('http://www.w3.org/2000/svg', tag); }

    function drawWires() {
      // clear everything except <defs>
      $$('path, circle', svg).forEach(function (n) { n.remove(); });
      wires = []; packets = [];

      var vertical = window.innerWidth <= 620;

      EDGES.forEach(function (e) {
        var a = nodeEl(e.from), b = nodeEl(e.to);
        if (!a || !b) return;

        var p1, p2, d;
        if (vertical) {
          var ca = centerOf(a), cb = centerOf(b);
          var ra = a.getBoundingClientRect(), sr = stage.getBoundingClientRect();
          p1 = { x: ca.x, y: ra.bottom - sr.top };
          p2 = { x: cb.x, y: b.getBoundingClientRect().top - sr.top };
          if (p2.y < p1.y) return;                        // skip wires that would run backwards
          var midY = (p1.y + p2.y) / 2;
          d = 'M' + p1.x + ',' + p1.y + ' C' + p1.x + ',' + midY + ' ' + p2.x + ',' + midY + ' ' + p2.x + ',' + p2.y;
        } else {
          p1 = anchor(a, 'right');
          p2 = anchor(b, 'left');
          if (p2.x <= p1.x + 4) {                          // stacked in the same column
            var c1 = centerOf(a), c2 = centerOf(b);
            p1 = { x: c1.x, y: a.getBoundingClientRect().bottom - stage.getBoundingClientRect().top };
            p2 = { x: c2.x, y: b.getBoundingClientRect().top - stage.getBoundingClientRect().top };
            d = 'M' + p1.x + ',' + p1.y + ' L' + p2.x + ',' + p2.y;
          } else {
            var dx = (p2.x - p1.x) * 0.55;
            d = 'M' + p1.x + ',' + p1.y +
                ' C' + (p1.x + dx) + ',' + p1.y + ' ' + (p2.x - dx) + ',' + p2.y + ' ' + p2.x + ',' + p2.y;
          }
        }

        var base = ns('path');
        base.setAttribute('d', d);
        base.setAttribute('class', 'wire-base');
        svg.appendChild(base);

        var live = ns('path');
        live.setAttribute('d', d);
        live.setAttribute('class', 'wire-live');
        live.style.opacity = '0';
        svg.appendChild(live);

        wires.push({ base: base, live: live, len: base.getTotalLength(), key: e.key, to: e.to });
      });

      applyTone();
    }

    function toneColor() {
      var cs = getComputedStyle(document.documentElement);
      return (cs.getPropertyValue(STAGES[stageKey].tone) || '#2FE0C4').trim();
    }

    function applyTone() {
      var c = toneColor();
      wires.forEach(function (w) { w.live.style.stroke = c; });
    }

    function resetVisual() {
      $$('.node', stage).forEach(function (n) {
        n.classList.remove('is-hot', 'is-grant', 'is-change', 'is-revoke', 'is-review');
      });
      $$('.pips i', stage).forEach(function (p) {
        p.className = '';
      });
      pipIdx = {};
      Object.keys(PIPS).forEach(function (k) { pipIdx[k] = 0; });
      wires.forEach(function (w) { w.live.style.opacity = '0'; });
      packets.forEach(function (p) { if (p.el) p.el.remove(); });
      packets = [];
      emitIdx = 0;

      var cfg = STAGES[stageKey];
      if (cfg.source) { var s = nodeEl(cfg.source); if (s) s.classList.add('is-hot'); }
      var iga = nodeEl('iga'); if (iga) iga.classList.add('is-hot');
      applyTone();

      if (reduced.matches) {
        wires.forEach(function (w) { w.live.style.opacity = '.9'; });
        $$('.node--target', stage).forEach(function (n) { n.classList.add(cfg.nodeCls); });
        Object.keys(PIPS).forEach(function (k) {
          var host = stage.querySelector('[data-pips="' + k + '"]');
          if (!host) return;
          for (var i = 0; i < host.children.length; i++) host.children[i].className = pipClassFor(i);
        });
      }
    }

    function emit() {
      if (!wires.length) return;
      var w = wires[emitIdx % wires.length];
      emitIdx++;

      var c = ns('circle');
      c.setAttribute('r', '3.2');
      c.setAttribute('class', 'packet');
      c.setAttribute('fill', toneColor());
      c.style.color = toneColor();
      svg.appendChild(c);

      w.live.style.opacity = '.9';
      packets.push({ el: c, wire: w, t: 0, speed: 0.85 + Math.random() * 0.35 });
    }

    function pipClassFor(i) {
      var cfg = STAGES[stageKey];
      if (stageKey === 'mover')   return (i % 3 === 2) ? 'on-revoke' : 'on-change';
      if (stageKey === 'certify') return (i % 4 === 3) ? 'on-revoke' : 'on-review';
      return cfg.pip;
    }

    function arrive(w) {
      var cfg = STAGES[stageKey];
      var el = nodeEl(w.to);
      if (el) {
        el.classList.add(cfg.nodeCls);
        setTimeout(function () { el.classList.remove(cfg.nodeCls); }, 1400);
      }
      if (PIPS[w.to] != null) {
        var host = stage.querySelector('[data-pips="' + w.to + '"]');
        if (!host) return;
        var pips = host.children;
        var i = pipIdx[w.to] % pips.length;
        pipIdx[w.to]++;

        pips[i].className = pipClassFor(i);
      }
    }

    var last = 0;
    function frame(now) {
      var dt = Math.min(now - last, 60); last = now;

      if (visible && !reduced.matches) {
        if (now - lastEmit > 520) { lastEmit = now; emit(); }

        for (var i = packets.length - 1; i >= 0; i--) {
          var p = packets[i];
          p.t += (dt / 1000) * (215 * p.speed) / Math.max(p.wire.len, 40);
          if (p.t >= 1) {
            arrive(p.wire);
            p.el.remove();
            packets.splice(i, 1);
            continue;
          }
          var dir = STAGES[stageKey].dir;
          var at = dir > 0 ? p.t : 1 - p.t;
          var pt = p.wire.base.getPointAtLength(at * p.wire.len);
          p.el.setAttribute('cx', pt.x);
          p.el.setAttribute('cy', pt.y);
          p.el.setAttribute('opacity', String(Math.sin(p.t * Math.PI) * 0.6 + 0.4));
        }

        if (autoplay && now - cycleAt > 8200) {
          cycleAt = now;
          var next = ORDER[(ORDER.indexOf(stageKey) + 1) % ORDER.length];
          select(next, false);
        }
      }
      requestAnimationFrame(frame);
    }

    function movePill(btn) {
      if (!pill || window.innerWidth <= 620) return;
      pill.style.width = btn.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
      pill.classList.add('is-on');
    }

    function select(key, userDriven) {
      stageKey = key;
      tabs.forEach(function (t) {
        var on = t.dataset.stage === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on) movePill(t);
      });
      panels.forEach(function (p) { p.hidden = p.dataset.stage !== key; });
      resetVisual();
      if (userDriven) cycleAt = performance.now();
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { select(t.dataset.stage, true); });
      t.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(t), n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (!n) return;
        e.preventDefault(); n.focus(); select(n.dataset.stage, true);
      });
    });

    if (play) {
      play.addEventListener('click', function () {
        autoplay = !autoplay;
        play.setAttribute('aria-pressed', String(autoplay));
        if (playTx) playTx.textContent = autoplay ? 'Pause walkthrough' : 'Resume walkthrough';
        cycleAt = performance.now();
      });
      if (reduced.matches) {
        autoplay = false;
        play.setAttribute('aria-pressed', 'false');
        if (playTx) playTx.textContent = 'Resume walkthrough';
      }
    }

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { drawWires(); resetVisual(); }, 180);
    });
    window.addEventListener('rc:theme', function () { applyTone(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.12 })
        .observe(stage);
    }

    // Fonts can shift node geometry; redraw once they settle.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { drawWires(); resetVisual(); });
    }

    drawWires();
    select('joiner', false);
    requestAnimationFrame(frame);
  })();

  /* ─────────────────────  8. Governance panel  ────────────────────── */
  (function governance() {
    /* meters */
    var meters = $$('.meter');
    if (meters.length) {
      var fill = function (m) {
        var to = parseFloat(m.dataset.to) || 0;
        var bar = m.querySelector('.meter__fill');
        var ghost = m.querySelector('.meter__ghost');
        if (bar) bar.style.width = to + '%';
        if (ghost) ghost.style.left = to + '%';
      };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            fill(e.target); io.unobserve(e.target);
          });
        }, { threshold: 0.4 });
        meters.forEach(function (m) { io.observe(m); });
      } else { meters.forEach(fill); }
    }

    /* manual / automated switch */
    var list = $('#ctrlList');
    var bMan = $('#modeManual');
    var bAut = $('#modeAuto');
    var spill = $('#switchPill');
    var foot = $('#ctrlFoot');
    if (!list || !bMan || !bAut) return;

    var TXT = {
      manual: 'Reviewed by hand, evidence assembled after the fact and chased down at audit time.',
      auto:   'Designed with internal audit and external SOX compliance teams so the control runs itself and files its own evidence.'
    };

    function movePill(btn) {
      if (!spill) return;
      spill.style.width = btn.offsetWidth + 'px';
      spill.style.transform = 'translateX(' + (btn.offsetLeft - 3) + 'px)';
    }

    function set(mode) {
      var auto = mode === 'auto';
      list.classList.toggle('is-auto', auto);
      list.classList.toggle('is-manual', !auto);
      bAut.classList.toggle('is-on', auto);
      bMan.classList.toggle('is-on', !auto);
      bAut.setAttribute('aria-pressed', String(auto));
      bMan.setAttribute('aria-pressed', String(!auto));
      movePill(auto ? bAut : bMan);
      if (foot) foot.textContent = auto ? TXT.auto : TXT.manual;

      $$('.ctrl__row', list).forEach(function (row, i) {
        var st = row.querySelector('.ctrl__state');
        setTimeout(function () {
          if (st) st.textContent = auto ? 'Automated' : 'Manual';
          row.style.transform = 'translateX(' + (auto ? 3 : -3) + 'px)';
          setTimeout(function () { row.style.transform = ''; }, 220);
        }, i * (reduced.matches ? 0 : 70));
      });
    }

    bMan.addEventListener('click', function () { set('manual'); });
    bAut.addEventListener('click', function () { set('auto'); });
    window.addEventListener('resize', function () {
      movePill(list.classList.contains('is-auto') ? bAut : bMan);
    });

    set('auto');
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        movePill(list.classList.contains('is-auto') ? bAut : bMan);
      });
    }
  })();

  /* ─────────────────────  9. Experience accordion  ────────────────── */
  (function experience() {
    var jobs = $$('.job');
    if (!jobs.length) return;

    jobs.forEach(function (job) {
      var head = job.querySelector('.job__head');
      var body = job.querySelector('.job__body');
      if (!head || !body) return;

      var open = job.classList.contains('is-open');
      body.removeAttribute('hidden');
      body.style.height = open ? 'auto' : '0px';
      if (!open) body.setAttribute('inert', '');

      head.addEventListener('click', function () {
        var isOpen = job.classList.contains('is-open');

        if (isOpen) {
          body.style.height = body.scrollHeight + 'px';
          void body.offsetHeight;
          body.style.height = '0px';
          body.setAttribute('inert', '');
          job.classList.remove('is-open');
          head.setAttribute('aria-expanded', 'false');
        } else {
          body.removeAttribute('inert');
          body.style.height = body.scrollHeight + 'px';
          job.classList.add('is-open');
          head.setAttribute('aria-expanded', 'true');
          var done = function (e) {
            if (e.propertyName !== 'height') return;
            body.style.height = 'auto';
            body.removeEventListener('transitionend', done);
          };
          body.addEventListener('transitionend', done);
        }
      });
    });

    window.addEventListener('resize', function () {
      $$('.job.is-open .job__body').forEach(function (b) { b.style.height = 'auto'; });
    });
  })();

  /* ─────────────────────  10. Stack explorer  ─────────────────────── */
  (function stack() {
    var chipHost = $('#stackChips');
    var detail   = $('#stackDetail');
    var filters  = $$('#stackFilters .filt');
    if (!chipHost || !detail) return;

    var CAT = {
      iga:  'Identity governance',
      pam:  'Privileged access',
      dir:  'Cloud & directory',
      int:  'Enterprise integrations',
      sec:  'Security & compliance',
      auto: 'Automation & scripting',
      sys:  'System administration'
    };

    var N = 'Nouryon', CA = 'Capgemini, Associate Consultant', CS = 'Capgemini, Senior Analyst';
    var YN = '2023 to present', YA = '2023', YS = '2021 to 2023';

    var SKILLS = [
      /* ── Identity governance ── */
      { n: 'RSA Identity Governance & Lifecycle', c: 'iga', p: 1,
        d: 'The IGA platform at the center of nearly everything I have built. Workflow design, connector configuration, post-deployment customization, and the lifecycle of the platform itself.',
        w: [
          [N, YN, 'Own development and operations end to end, including installations, patching, migration and version upgrades.'],
          [CA, YA, 'Led workflow architecture design, access certifications and enterprise integrations for global manufacturing clients.'],
          [CS, YS, 'Daily health checks, L1/L2 troubleshooting and incident resolution within SLA for two global clients.']
        ] },
      { n: 'Access certifications', c: 'iga', p: 1,
        d: 'Campaign design and execution: who reviews what, on what cycle, and what actually happens to the revocations that come back.',
        w: [
          [N, YN, 'Campaigns across 10+ business units, with decisions feeding automated remediation rather than a spreadsheet.'],
          [CA, YA, 'Access certifications delivered as part of end-to-end IGA ownership.']
        ] },
      { n: 'Joiner-Mover-Leaver lifecycle', c: 'iga', p: 1,
        d: 'Lifecycle workflows that provision on hire, recalculate on transfer and deprovision on exit without a person in the loop.',
        w: [[N, YN, 'Designed and deployed end to end, automating provisioning and deprovisioning and eliminating standing access for terminated users.']] },
      { n: 'Role-based access control (RBAC)', c: 'iga',
        d: 'Access models built around roles rather than individual grants, so every entitlement is justified by the job rather than by history.',
        w: [[N, YN, 'Aligned access models with RBAC and least-privilege principles when onboarding new applications to the platform.']] },
      { n: 'Segregation of duties (SoD)', c: 'iga',
        d: 'Finding entitlement combinations that let one person complete a sensitive process end to end, then getting them remediated.',
        w: [[CS, YS, 'Identified SoD violations during IAM security risk assessments and drove remediation through governance workflows.']] },
      { n: 'Entitlement management', c: 'iga',
        d: 'Collecting, modeling and maintaining what each application actually grants. Everything else in governance depends on getting this right.',
        w: [
          [CA, YA, 'Engineered entitlement collection and provisioning optimizations across hybrid environments, cutting certification cycle time.'],
          [CS, YS, 'Identified entitlement risks during IAM security risk assessments.']
        ] },
      { n: 'Access reviews', c: 'iga',
        d: 'The recurring review cycle that keeps granted access defensible in the long gap between audits.', w: [] },
      { n: 'Role mining', c: 'iga',
        d: 'Deriving candidate roles from the entitlement data that already exists, instead of designing a role model from scratch.', w: [] },

      /* ── Privileged access ── */
      { n: 'One Identity Safeguard', c: 'pam', p: 1,
        d: 'Privileged account management: credentials live in the vault, sessions are brokered, and standing privileged access stops being a thing.',
        w: [[N, YN, 'Configured and manage it for privileged account management, credential vaulting and least-privilege enforcement across critical infrastructure.']] },
      { n: 'Credential vaulting', c: 'pam',
        d: 'Privileged credentials held and rotated centrally rather than known by the people who use them.',
        w: [[N, YN, 'Part of the Safeguard deployment protecting critical infrastructure.']] },
      { n: 'Privileged session management', c: 'pam',
        d: 'Brokering and recording privileged sessions so the access is both controlled and reviewable afterwards.', w: [] },
      { n: 'Least-privilege enforcement', c: 'pam',
        d: 'Granting the minimum the job requires, and making every exception visible rather than permanent.',
        w: [[N, YN, 'Enforced through Safeguard and applied when aligning access models for newly onboarded applications.']] },

      /* ── Cloud & directory ── */
      { n: 'Microsoft Entra ID (Azure AD)', c: 'dir', p: 1,
        d: 'Cloud identity, and the directory most modern access decisions now route through.',
        w: [[N, YN, 'Integrated into the IGA platform and governed as part of the managed estate of 30+ applications.']] },
      { n: 'Active Directory', c: 'dir', p: 1,
        d: 'The on-premises directory underneath most enterprise access, and usually the first thing a lifecycle workflow touches.',
        w: [[N, YN, 'Connector built and maintained; provisioning and deprovisioning driven from the IGA platform.']] },
      { n: 'LDAP', c: 'dir',
        d: 'Directory protocol for reading and writing identity data where a native connector will not do the job.',
        w: [[N, YN, 'One of the integration methods behind the connectors in production.']] },
      { n: 'SCIM', c: 'dir',
        d: 'Standards-based provisioning between identity providers and the applications that trust them.',
        w: [[N, YN, 'Used for connector integrations across the managed application estate.']] },
      { n: 'Single sign-on (SSO)', c: 'dir',
        d: 'One authentication event, many applications, and one place to reason about it.', w: [] },
      { n: 'Conditional access', c: 'dir',
        d: 'Policy that decides whether an authentication attempt should succeed based on the context around it.', w: [] },
      { n: 'Multi-factor authentication', c: 'dir',
        d: 'A second factor on the authentication path, and the policy that decides when to demand it.', w: [] },

      /* ── Integrations ── */
      { n: 'SAP', c: 'int', p: 1,
        d: 'Enterprise application with an access model all of its own, governed through the IGA platform rather than beside it.',
        w: [[N, YN, 'Among the 30+ integrated applications under governance, connected through the platform.']] },
      { n: 'REST APIs', c: 'int', p: 1,
        d: 'The default way I integrate anything that does not ship a native connector.',
        w: [[N, YN, 'Used to build and manage connectors across Active Directory, Entra ID, SAP and other systems.']] },
      { n: 'SOAP / WSDL', c: 'int',
        d: 'The older integration surface, and still how a good deal of enterprise software chooses to expose itself.',
        w: [[N, YN, 'One of the connector integration methods running in production.']] },
      { n: 'DB / JDBC integration', c: 'int',
        d: 'Reading identity and entitlement data straight from the application database when that is the only honest source.',
        w: [[N, YN, 'Used where applications expose their access model at the database layer.']] },
      { n: 'ServiceNow', c: 'int',
        d: 'The ticketing and workflow surface access requests and approvals tend to travel through.', w: [] },
      { n: 'HRIS integration', c: 'int',
        d: 'The feed from the HR system that makes joiner, mover and leaver events real rather than theoretical.', w: [] },

      /* ── Security & compliance ── */
      { n: 'SOX compliance', c: 'sec', p: 1,
        d: 'Turning control requirements into things the platform does by itself, with the evidence captured as it happens.',
        w: [[N, YN, 'Partnered with internal audit and external SOX teams; automated 5+ previously manual recertification controls.']] },
      { n: 'Audit readiness', c: 'sec',
        d: 'Being able to answer an auditor from the system itself, rather than reconstructing the answer under time pressure.',
        w: [[N, YN, 'Automated controls designed to keep regulatory alignment continuous instead of periodic.']] },
      { n: 'Risk analysis', c: 'sec',
        d: 'Finding the access that should not exist, before somebody else finds it.',
        w: [
          [N, YN, 'Automated security risk identification and remediation workflows across the managed applications.'],
          [CS, YS, 'Conducted IAM security risk assessments across client environments.']
        ] },
      { n: 'Incident response', c: 'sec',
        d: 'Working an identity or access incident down to root cause, then closing the path that produced it.',
        w: [
          [N, YN, 'Root-cause analysis with preventive controls that cut recurring identity-related incidents by 60%.'],
          [CS, YS, 'L1/L2 troubleshooting and incident resolution within SLA.']
        ] },
      { n: 'Zero Trust principles', c: 'sec',
        d: 'Stop treating the network as the boundary. Verify the identity and its context every time it asks for something.', w: [] },
      { n: 'Identity Threat Detection & Response', c: 'sec',
        d: 'Treating identity itself as an attack surface worth monitoring, not just a gate to pass through.', w: [] },
      { n: 'ISO 27001', c: 'sec',
        d: 'The information security management framework enterprise programmes get measured against.', w: [] },
      { n: 'ITIL v4', c: 'sec',
        d: 'Service management practice for how change, incident and problem work actually run day to day.', w: [] },

      /* ── Automation ── */
      { n: 'Workflow automation', c: 'auto', p: 1,
        d: 'Replacing a manual process with something the platform runs on its own, reliably enough that it counts as a control.',
        w: [
          [N, YN, 'Automated risk identification and remediation, cutting manual operational workload by 80%.'],
          [CA, YA, 'Developed IAM workflows and automation scripts to reduce manual effort on recurring tasks.']
        ] },
      { n: 'Custom report development', c: 'auto',
        d: 'Reporting built for the question being asked, rather than the report the product happened to ship with.',
        w: [
          [N, YN, 'Built reporting frameworks for access analytics, security event tracking and risk metrics for IT and CISO leadership.'],
          [CA, YA, 'Developed custom reports as part of end-to-end IGA delivery.']
        ] },
      { n: 'PowerShell', c: 'auto',
        d: 'Where most of the Windows and directory-side automation lands, from bulk operations to scheduled housekeeping.', w: [] },
      { n: 'Python', c: 'auto',
        d: 'General-purpose automation and the data work that sits around the identity platform.', w: [] },
      { n: 'Bash', c: 'auto',
        d: 'Linux-side scripting for the platform operations half of the job.', w: [] },
      { n: 'SQL', c: 'auto',
        d: 'Querying identity and entitlement data directly, which is where most useful reporting starts.', w: [] },

      /* ── Systems ── */
      { n: 'Windows Server', c: 'sys',
        d: 'The platform a large part of the identity estate actually runs on.',
        w: [[CS, YS, "Covered in Capgemini's selective Cybersecurity Premier Talent program alongside Linux administration."]] },
      { n: 'Linux', c: 'sys',
        d: 'Server administration for the platform operations side of identity work.',
        w: [[CS, YS, "Covered in Capgemini's selective Cybersecurity Premier Talent program alongside Windows administration."]] }
    ];

    var esc = function (s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };

    /* render chips */
    SKILLS.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sk';
      b.dataset.i = i;
      b.dataset.cat = s.c;
      if (s.p) b.dataset.primary = '1';
      b.textContent = s.n;
      chipHost.appendChild(b);
    });

    var chips = $$('.sk', chipHost);

    /* The full cloud is 40+ chips, which is a long scroll on a phone.
       Clamp it whenever it overflows and offer a toggle. */
    var col = document.createElement('div');
    col.className = 'stack__col';
    chipHost.parentNode.insertBefore(col, chipHost);
    col.appendChild(chipHost);

    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'chip-btn stack__more';
    more.hidden = true;
    col.appendChild(more);

    var expanded = false;
    function syncClamp() {
      chipHost.classList.remove('is-clamped');
      if (expanded) {
        more.hidden = false;
        more.innerHTML = '<span class="chip-btn__i" aria-hidden="true"></span>Show fewer';
        return;
      }
      var overflows = chipHost.scrollHeight > 21 * 16 + 40;
      if (!overflows) { more.hidden = true; return; }
      chipHost.classList.add('is-clamped');
      var n = chips.filter(function (c) { return !c.classList.contains('is-dim'); }).length;
      more.hidden = false;
      more.innerHTML = '<span class="chip-btn__i" aria-hidden="true"></span>Show all ' + n + ' skills';
    }
    more.addEventListener('click', function () { expanded = !expanded; syncClamp(); });
    window.addEventListener('resize', syncClamp);

    function show(i) {
      var s = SKILLS[i];
      chips.forEach(function (c) { c.classList.toggle('is-sel', +c.dataset.i === i); });

      var where = s.w && s.w.length
        ? '<div class="det__where"><span class="det__k">Where I used it</span><div class="det__roles">' +
            s.w.map(function (r) {
              return '<div class="det__role"><div><b>' + esc(r[0]) + '</b> <em>' + esc(r[1]) +
                     '</em><br>' + esc(r[2]) + '</div></div>';
            }).join('') +
          '</div></div>'
        : '<div class="det__where"><span class="det__k">Where I used it</span>' +
          '<p class="det__empty">Listed among my core competencies. The résumé does not tie it to a specific engagement, so I am not going to claim one here.</p></div>';

      detail.innerHTML =
        '<div class="det">' +
          '<span class="det__cat">' + esc(CAT[s.c]) + '</span>' +
          '<h3 class="det__n">' + esc(s.n) + '</h3>' +
          '<p class="det__p">' + esc(s.d) + '</p>' +
          where +
        '</div>';
    }

    chipHost.addEventListener('click', function (e) {
      var b = e.target.closest('.sk');
      if (!b) return;
      show(+b.dataset.i);
    });

    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        var cat = f.dataset.cat;
        filters.forEach(function (o) {
          var on = o === f;
          o.classList.toggle('is-on', on);
          o.setAttribute('aria-pressed', String(on));
        });
        chips.forEach(function (c) {
          c.classList.toggle('is-dim', cat !== 'all' && c.dataset.cat !== cat);
        });
        if (cat !== 'all') {
          var first = chips.filter(function (c) { return c.dataset.cat === cat; })[0];
          if (first) show(+first.dataset.i);
        }
        syncClamp();
      });
    });

    show(0);
    syncClamp();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncClamp);
  })();

  /* ─────────────────────  11. Contact & footer  ───────────────────── */
  (function contact() {
    var link = $('#mailLink');
    var txt  = $('#mailText');
    if (link) {
      var addr = link.dataset.u + '@' + link.dataset.d;
      link.href = 'mailto:' + addr;
      if (txt) txt.textContent = addr;
    }
    var yr = $('#yr');
    if (yr) yr.textContent = String(new Date().getFullYear());
  })();

})();
