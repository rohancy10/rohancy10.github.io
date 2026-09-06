/* ═══════════════════════════════════════════════════════════════════════
   Rohan Choudhury · portfolio
   No dependencies. Motion only where it aids comprehension.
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
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    $$('.rise').forEach(function (el) {
      setTimeout(function () { el.classList.add('is-in'); }, 40);
    });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  })();

  /* ─────────────────────────  3. Counters  ────────────────────────── */
  (function counters() {
    var nums = $$('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target = parseFloat(el.dataset.count) || 0;
      var suffix = el.dataset.suffix || '';
      if (reduced.matches) {
        el.textContent = target.toLocaleString('en-US') + suffix;
        return;
      }
      var dur = 1100, start = performance.now();
      function frame(now) {
        var p = clamp((now - start) / dur, 0, 1);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(target * eased).toLocaleString('en-US') + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        run(e.target); io.unobserve(e.target);
      });
    }, { threshold: 0.45 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ─────────────────────────  4. Nav  ─────────────────────────────── */
  (function nav() {
    var bar    = $('#nav');
    var links  = $$('#navLinks > a');
    var burger = $('#burger');
    var menu   = $('#navLinks');
    var current = null;

    function setActive(id) {
      if (id === current) return;
      current = id;
      links.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
      });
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

    var progress = $('#progressBar');
    var rail = $('#railFill');
    var tl = $('.tl');
    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (bar) bar.classList.toggle('is-stuck', y > 10);

      if (progress) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? clamp(y / h, 0, 1) * 100 : 0) + '%';
      }
      if (rail && tl) {
        var r = tl.getBoundingClientRect();
        rail.style.height = (clamp((window.innerHeight * 0.6 - r.top) / r.height, 0, 1) * 100) + '%';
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

  /* ─────────────────  5. Lifecycle: static per stage  ─────────────── */
  (function lifecycle() {
    var stage = $('#lcStage');
    var svg   = $('#lcWires');
    if (!stage || !svg) return;

    var tabs   = $$('.lc__tab');
    var panels = $$('.lc__panel');
    var keyEl  = $('#lcKey');

    var PIPS  = { ad: 4, entra: 4, sap: 3, apps: 5 };
    var EDGES = [
      { from: 'hr',  to: 'iga'   },
      { from: 'iga', to: 'pam'   },
      { from: 'iga', to: 'ad'    },
      { from: 'iga', to: 'entra' },
      { from: 'iga', to: 'sap'   },
      { from: 'iga', to: 'apps'  }
    ];

    var STAGES = {
      joiner:  { tone: '--grant',  cls: 'is-grant',  source: 'hr',  pip: 'grant',
                 key: [['on-grant', 'access granted']] },
      mover:   { tone: '--change', cls: 'is-change', source: 'hr',  pip: 'mover',
                 key: [['on-change', 'recalculated'], ['on-revoke', 'removed']] },
      leaver:  { tone: '--revoke', cls: 'is-revoke', source: 'hr',  pip: 'revoke',
                 key: [['on-revoke', 'deprovisioned']] },
      certify: { tone: '--accent', cls: 'is-review', source: null,  pip: 'certify',
                 key: [['on-review', 'under review'], ['on-revoke', 'revoked']] },
      onboard: { tone: '--accent', cls: 'is-review', source: null,  pip: 'collect',
                 key: [['on-review', 'entitlements collected and modeled']] },
      /* Operate is about the platform, not a flow through it, so the
         connected systems stay neutral and only the platform lights up. */
      operate: { tone: '--grant',  cls: '',          source: null,  pip: 'steady',
                 targetsNeutral: true,
                 key: [['on-grant', 'steady state']] }
    };

    var wires = [];
    var stageKey = 'joiner';

    Object.keys(PIPS).forEach(function (k) {
      var host = stage.querySelector('[data-pips="' + k + '"]');
      if (!host) return;
      host.innerHTML = '';
      for (var i = 0; i < PIPS[k]; i++) host.appendChild(document.createElement('i'));
    });

    function nodeEl(k) { return stage.querySelector('[data-node="' + k + '"]'); }
    function ns(tag) { return document.createElementNS('http://www.w3.org/2000/svg', tag); }

    function anchor(el, side) {
      var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
      var y = r.top - s.top + r.height / 2;
      return side === 'right' ? { x: r.right - s.left, y: y } : { x: r.left - s.left, y: y };
    }

    function drawWires() {
      $$('path', svg).forEach(function (n) { n.remove(); });
      wires = [];
      var vertical = window.innerWidth <= 620;
      var sr = stage.getBoundingClientRect();

      EDGES.forEach(function (e) {
        var a = nodeEl(e.from), b = nodeEl(e.to);
        if (!a || !b) return;
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        var d, p1, p2;

        if (vertical) {
          p1 = { x: ra.left - sr.left + ra.width / 2, y: ra.bottom - sr.top };
          p2 = { x: rb.left - sr.left + rb.width / 2, y: rb.top - sr.top };
          if (p2.y < p1.y) return;
          var mid = (p1.y + p2.y) / 2;
          d = 'M' + p1.x + ',' + p1.y + ' C' + p1.x + ',' + mid + ' ' + p2.x + ',' + mid + ' ' + p2.x + ',' + p2.y;
        } else {
          p1 = anchor(a, 'right');
          p2 = anchor(b, 'left');
          if (p2.x <= p1.x + 4) {
            p1 = { x: ra.left - sr.left + ra.width / 2, y: ra.bottom - sr.top };
            p2 = { x: rb.left - sr.left + rb.width / 2, y: rb.top - sr.top };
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
        svg.appendChild(live);

        wires.push({ live: live, to: e.to });
      });
      paint();
    }

    function pipClassFor(i) {
      switch (STAGES[stageKey].pip) {
        case 'mover':   return (i % 3 === 2) ? 'on-revoke' : 'on-change';
        case 'certify': return (i % 4 === 3) ? 'on-revoke' : 'on-review';
        case 'revoke':  return 'on-revoke';
        case 'collect': return 'on-review';
        default:        return 'on-grant';
      }
    }

    /* Paint the finished state of the selected stage. Nothing animates
       on a loop; the diagram simply shows what that stage leaves behind. */
    function paint() {
      var cfg = STAGES[stageKey];
      var tone = (getComputedStyle(document.documentElement).getPropertyValue(cfg.tone) || '').trim();

      $$('.node', stage).forEach(function (n) {
        n.classList.remove('is-hot', 'is-grant', 'is-change', 'is-revoke', 'is-review');
      });
      if (cfg.source) { var s = nodeEl(cfg.source); if (s) s.classList.add('is-hot'); }
      var iga = nodeEl('iga'); if (iga) iga.classList.add('is-hot');
      if (!cfg.targetsNeutral && cfg.cls) {
        $$('.node--target', stage).forEach(function (n) { n.classList.add(cfg.cls); });
      }

      wires.forEach(function (w) { w.live.style.stroke = tone; });

      Object.keys(PIPS).forEach(function (k) {
        var host = stage.querySelector('[data-pips="' + k + '"]');
        if (!host) return;
        for (var i = 0; i < host.children.length; i++) host.children[i].className = pipClassFor(i);
      });

      if (keyEl) {
        keyEl.innerHTML = cfg.key.map(function (pair) {
          return '<i class="' + pair[0] + '"></i>' + pair[1];
        }).join('<span class="sep" aria-hidden="true"></span>');
      }
    }

    function select(key) {
      stageKey = key;
      tabs.forEach(function (t) {
        var on = t.dataset.stage === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.dataset.stage !== key; });
      paint();
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { select(t.dataset.stage); });
      t.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(t), n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (!n) return;
        e.preventDefault(); n.focus(); select(n.dataset.stage);
      });
    });

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(drawWires, 160);
    });
    window.addEventListener('rc:theme', paint);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawWires);

    drawWires();
    select('joiner');
  })();

  /* ─────────────────────  6. Experience accordion  ────────────────── */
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
        if (job.classList.contains('is-open')) {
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

  /* ─────────────────────────  7. Skills  ──────────────────────────── */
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

    /* Shown for skills the resume lists without tying to one engagement. */
    var CTX = {
      iga:  'Core identity governance ground, applied across the certification, lifecycle and role work in my roles above.',
      pam:  'Part of the privileged access picture around the One Identity Safeguard deployment I run.',
      dir:  'Directory and cloud identity groundwork underneath the platforms and connectors I maintain.',
      int:  'Integration surface I work across when connecting enterprise applications to the governance platform.',
      sec:  'Security and compliance ground I work within across SOX-regulated global enterprise environments.',
      auto: 'Scripting and automation I use across platform operations, reporting and workflow build.',
      sys:  'System administration underneath the identity platforms I operate.'
    };

    var N = 'Nouryon', CA = 'Capgemini, Associate Consultant', CS = 'Capgemini, Senior Analyst';
    var YN = '2023 to present', YA = '2023', YS = '2021 to 2023';

    var SKILLS = [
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
        w: [[N, YN, 'Designed and deployed end to end, eliminating standing access for terminated users across 10+ business units.']] },
      { n: 'Role-based access control (RBAC)', c: 'iga',
        d: 'Access models built around roles rather than individual grants, so every entitlement is justified by the job rather than by history.',
        w: [[N, YN, 'Aligned access models with RBAC and least-privilege principles when onboarding new applications.']] },
      { n: 'Segregation of duties (SoD)', c: 'iga',
        d: 'Finding entitlement combinations that let one person complete a sensitive process end to end, then getting them remediated.',
        w: [[CS, YS, 'Identified SoD violations during IAM security risk assessments and drove remediation through governance workflows.']] },
      { n: 'Entitlement management', c: 'iga',
        d: 'Collecting, modeling and maintaining what each application actually grants. Everything else in governance depends on getting this right.',
        w: [
          [CA, YA, 'Engineered entitlement collection and provisioning optimizations, cutting certification cycle time.'],
          [CS, YS, 'Identified entitlement risks during IAM security risk assessments.']
        ] },
      { n: 'Access reviews', c: 'iga',
        d: 'The recurring review cycle that keeps granted access defensible in the long gap between audits.', w: [] },
      { n: 'Role mining', c: 'iga',
        d: 'Deriving candidate roles from the entitlement data that already exists, instead of designing a role model from scratch.', w: [] },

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
        d: 'The information security management framework enterprise programs get measured against.', w: [] },
      { n: 'ITIL v4', c: 'sec',
        d: 'Service management practice for how change, incident and problem work actually run day to day.', w: [] },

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

    /* The full list is 40+ chips, a long scroll on a phone. Clamp when it
       overflows on a small screen; desktop has room for all of them. */
    var col = document.createElement('div');
    col.className = 'stack__col';
    chipHost.parentNode.insertBefore(col, chipHost);
    col.appendChild(chipHost);

    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'btn btn--sm stack__more';
    more.hidden = true;
    col.appendChild(more);

    var expanded = false;
    function syncClamp() {
      chipHost.classList.remove('is-clamped');
      if (window.innerWidth > 900) { more.hidden = true; return; }
      if (expanded) { more.hidden = false; more.textContent = 'Show fewer'; return; }
      if (chipHost.scrollHeight <= 20 * 16 + 40) { more.hidden = true; return; }
      chipHost.classList.add('is-clamped');
      var n = chips.filter(function (c) { return !c.classList.contains('is-dim'); }).length;
      more.hidden = false;
      more.textContent = 'Show all ' + n + ' skills';
    }
    more.addEventListener('click', function () { expanded = !expanded; syncClamp(); });
    window.addEventListener('resize', syncClamp);

    function show(i) {
      var s = SKILLS[i];
      chips.forEach(function (c) { c.classList.toggle('is-sel', +c.dataset.i === i); });

      var where = s.w && s.w.length
        ? '<div class="det__where"><span class="det__k">Where I used it</span><div class="det__roles">' +
            s.w.map(function (r) {
              return '<div class="det__role"><b>' + esc(r[0]) + '</b> <em>' + esc(r[1]) +
                     '</em><br>' + esc(r[2]) + '</div>';
            }).join('') +
          '</div></div>'
        : '<div class="det__where"><span class="det__k">In practice</span>' +
          '<p class="det__empty">' + esc(CTX[s.c] || CAT[s.c]) + '</p></div>';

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
      if (b) show(+b.dataset.i);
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

  /* ─────────────────────  8. Contact and footer  ──────────────────── */
  (function contact() {
    var link = $('#mailLink');
    var txt  = $('#mailText');
    if (link) {
      var addr = link.dataset.u + '@' + link.dataset.d;
      link.href = 'mailto:' + addr;
      if (txt) txt.textContent = addr;
      var hero = $('#heroMail');
      if (hero) hero.href = 'mailto:' + addr;
    }
    var yr = $('#yr');
    if (yr) yr.textContent = String(new Date().getFullYear());
  })();

})();
