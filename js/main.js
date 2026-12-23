/* Page behaviour: theme, clock, navigation, reveal-on-scroll, copy, results count-up,
   and the project figures (service, RAG verdicts, Crosscheck pipeline, demo video). */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ─── Theme ─────────────────────────────────────────── */

  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function currentTheme() {
    var t = doc.getAttribute('data-theme');
    if (t) return t;
    return darkQuery.matches ? 'dark' : 'light';
  }

  var themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      doc.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ─── Addis Ababa clock ─────────────────────────────── */

  var clock = document.getElementById('clock');
  if (clock) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Addis_Ababa'
      });
    } catch (e) { fmt = null; }

    var tickClock = function () {
      if (!fmt) return;
      clock.textContent = fmt.format(new Date());
    };
    tickClock();
    setInterval(tickClock, 15000);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ─── Header state + active section ─────────────────── */

  var nav = document.querySelector('.nav');
  var onScroll = function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ─── Mobile menu ───────────────────────────────────── */

  var menuBtn = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
      menu.hidden = !open;
    };
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ─── Reveal on scroll ──────────────────────────────── */

  var revealTargets = document.querySelectorAll('[data-reveal], #tiers');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ─── Copy email ────────────────────────────────────── */

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.textContent = 'Copied';
        btn.classList.add('is-done');
        setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  /* ─── Portrait: resolve from coarse pixels, then "detect" ── */

  var portrait = document.getElementById('portrait');
  if (portrait) {
    var img = portrait.querySelector('img');
    var pixels = portrait.querySelector('.portrait__pixels');
    var overlayBtn = portrait.querySelector('.portrait__toggle');
    var resolveTimer = 0;

    overlayBtn.addEventListener('click', function () {
      var on = overlayBtn.getAttribute('aria-pressed') !== 'true';
      overlayBtn.setAttribute('aria-pressed', String(on));
      overlayBtn.textContent = on ? 'overlay on' : 'overlay off';
      portrait.classList.toggle('overlay-off', !on);
    });

    var detect = function () { portrait.classList.add('is-detected'); };

    var resolve = function () {
      clearTimeout(resolveTimer);
      portrait.classList.remove('is-detected');
      var ctx = pixels.getContext('2d');
      var small = document.createElement('canvas');
      var sctx = small.getContext('2d');
      var steps = [6, 10, 16, 28, 48, 90];
      var k = 0;
      ctx.imageSmoothingEnabled = false;
      portrait.classList.add('is-resolving');

      var draw = function () {
        if (k >= steps.length) {
          portrait.classList.remove('is-resolving');
          resolveTimer = setTimeout(detect, 200);
          return;
        }
        var n = steps[k++];
        small.width = small.height = n;
        sctx.drawImage(img, 0, 0, n, n);
        ctx.clearRect(0, 0, pixels.width, pixels.height);
        ctx.drawImage(small, 0, 0, n, n, 0, 0, pixels.width, pixels.height);
        resolveTimer = setTimeout(draw, 110);
      };
      draw();
    };

    var whenLoaded = function (fn) {
      if (img.complete && img.naturalWidth) fn();
      else {
        img.addEventListener('load', fn, { once: true });
        img.addEventListener('error', detect, { once: true });
      }
    };

    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      detect();
    } else {
      var portraitObserver = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        portraitObserver.disconnect();
        whenLoaded(resolve);
      }, { threshold: 0.4 });
      portraitObserver.observe(portrait);

      // click the photo to run it again
      portrait.querySelector('.portrait__frame').addEventListener('click', function () {
        whenLoaded(resolve);
      });
    }
  }

  /* ─── Inference service diagram ─────────────────────── */
  // One request walks down the layers (api → service → model) and back up,
  // the core layer flags each step as logged, then the JSON response prints.
  // Each pass runs on the next backend; time in the model layer scales with
  // that backend's benchmarked mean latency.

  var svc = document.getElementById('svc');
  if (svc) {
    var svcState = document.getElementById('svc-state');
    var step = function (name) { return svc.querySelector('[data-step="' + name + '"]'); };
    var lines = svc.querySelectorAll('.ln');
    var coreLayer = step('core');
    var chips = svc.querySelectorAll('.svc__backends i');
    var resBackend = document.getElementById('res-backend');
    var resPrecision = document.getElementById('res-precision');
    var resMs = document.getElementById('res-ms');
    var BACKENDS = [
      { b: 'tensorrt', p: 'fp16', d: 'cuda', ms: '3.98' },
      { b: 'onnxruntime', p: 'fp32', d: 'cuda', ms: '15.94' },
      { b: 'openvino', p: 'int8', d: 'cpu', ms: '33.72' },
      { b: 'pytorch', p: 'fp32', d: 'cpu', ms: '73.00' }
    ];
    var pass = 0;
    var timers = [];
    var running = false;

    var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
    var clearLit = function () {
      svc.querySelectorAll('.is-lit').forEach(function (el) { el.classList.remove('is-lit'); });
    };
    var setBackend = function (be) {
      chips.forEach(function (c) { c.classList.toggle('is-on', c.getAttribute('data-b') === be.b); });
      resBackend.textContent = '"' + be.b + '"';
      resPrecision.textContent = '"' + be.p + '"';
      resMs.textContent = be.ms;
    };

    var run = function () {
      timers = [];
      var be = BACKENDS[pass++ % BACKENDS.length];
      var steps = [
        ['req', 650, 'POST /api/v1/detect'],
        ['api', 480, 'validate request'],
        ['service', 480, 'orchestrate'],
        ['model', 260 + parseFloat(be.ms) * 10, 'YOLOv8 · ' + be.b + ' ' + be.p + ' (' + be.d + ')'],
        ['service', 360, 'build response'],
        ['api', 360, 'serialize']
      ];
      clearLit();
      lines.forEach(function (l) { l.classList.remove('is-on'); });
      svc.classList.add('is-running');
      setBackend(be);

      var t = 0;
      steps.forEach(function (s) {
        later(function () {
          clearLit();
          step(s[0]).classList.add('is-lit');
          coreLayer.classList.add('is-log');
          later(function () { coreLayer.classList.remove('is-log'); }, 220);
          svcState.textContent = s[2];
        }, t);
        t += s[1];
      });
      later(function () { clearLit(); svcState.textContent = '200 OK · ' + be.ms + ' ms'; }, t);
      lines.forEach(function (l, i) { later(function () { l.classList.add('is-on'); }, t + i * 70); });
      later(run, t + lines.length * 70 + 3000);
    };

    setBackend(BACKENDS[0]);
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      svcState.textContent = '200 OK · ' + BACKENDS[0].ms + ' ms';
    } else {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) {
          running = true;
          run();
        } else if (!vis && running) {
          running = false;
          timers.forEach(clearTimeout);
          clearLit();
          coreLayer.classList.remove('is-log');
          svc.classList.remove('is-running');
          svcState.textContent = 'idle';
        }
      }, { threshold: 0.3 }).observe(svc);
    }
  }

  /* ─── Results row: numbers settle on their value ───── */
  // The final value is in the HTML; the count only animates toward it.

  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reducedMotion.matches && 'IntersectionObserver' in window) {
    var countUp = function (el) {
      var to = parseFloat(el.textContent);
      var from = parseFloat(el.getAttribute('data-from'));
      var dec = +(el.getAttribute('data-dec') || 0);
      var t0 = null;
      var tick = function (now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / 1400);
        var e = 1 - Math.pow(1 - k, 3);
        el.textContent = (from + (to - from) * e).toFixed(dec);
        if (k < 1) requestAnimationFrame(tick);
      };
      el.textContent = from.toFixed(dec);
      requestAnimationFrame(tick);
    };
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        countUp(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { countObserver.observe(c); });
  }

  /* ─── Run a looping figure only while it is on screen ─ */

  function whileVisible(node, start, stop) {
    if (!('IntersectionObserver' in window)) return;
    var running = false;
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis && !running) { running = true; start(); }
      else if (!vis && running) { running = false; stop(); }
    }, { threshold: 0.3 }).observe(node);
  }

  /* ─── RAG Sentinel: retrieve, check versions, verdict ─ */
  // The first question is the one from the demo recording; the other two are
  // illustrative. Without motion the first one is shown in its final state.

  var ragq = document.getElementById('ragq');
  if (ragq && !reducedMotion.matches) {
    var ragText = document.getElementById('ragq-text');
    var ragSrc = document.getElementById('ragq-src');
    var ragState = document.getElementById('ragq-state');
    var verdicts = document.getElementById('verdicts');
    var RAG = [
      { q: 'How many days of paid sick leave do employees get?', v: 'VERIFIED', say: 'verified · 12 days',
        src: [['sick_leave_policy.md', 'in force', '12 days', 'ok'],
              ['employee_handbook_2025.md', 'older, lower standing', '10 days', 'stale']] },
      { q: 'Can unused leave be carried over to next year?', v: 'NEEDS_REVIEW', say: 'needs review · sources disagree',
        src: [['leave_policy_v2.md', 'in force', 'up to 5 days', 'conflict'],
              ['hr_faq.md', 'in force', 'not allowed', 'conflict']] },
      { q: 'How much sick leave do contractors get?', v: 'INSUFFICIENT_EVIDENCE', say: 'refused · no evidence',
        src: [['sick_leave_policy.md', 'in force', 'employees only', 'none'],
              ['contractor_faq.md', 'in force', 'no mention', 'none']] }
    ];
    var ragTimers = [];
    var ragN = 0;
    var ragLater = function (fn, ms) { ragTimers.push(setTimeout(fn, ms)); };

    var ragRun = function () {
      ragTimers = [];
      var sc = RAG[ragN++ % RAG.length];
      verdicts.classList.add('is-running');
      verdicts.querySelectorAll('.verdict').forEach(function (v) { v.classList.remove('is-on'); });
      ragText.textContent = sc.q;
      ragState.textContent = 'retrieve';
      ragSrc.textContent = '';
      ragSrc.className = 'ragq__src is-untagged';
      var items = sc.src.map(function (d) {
        var li = document.createElement('li');
        var code = document.createElement('code'); code.textContent = d[0];
        var st = document.createElement('span'); st.className = 'ragq__status mono'; st.textContent = d[1];
        var val = document.createElement('b'); val.className = 'mono'; val.textContent = d[2];
        li.appendChild(code); li.appendChild(st); li.appendChild(val);
        ragSrc.appendChild(li);
        return li;
      });
      items.forEach(function (li, i) { ragLater(function () { li.classList.add('is-in'); }, 300 + i * 320); });
      ragLater(function () { ragState.textContent = 'check versions'; ragSrc.classList.remove('is-untagged'); }, 1300);
      ragLater(function () {
        ragState.textContent = 'verify evidence';
        items.forEach(function (li, i) { li.classList.add('is-' + sc.src[i][3]); });
      }, 2200);
      ragLater(function () {
        ragState.textContent = sc.say;
        verdicts.querySelector('[data-v="' + sc.v + '"]').classList.add('is-on');
      }, 3100);
      ragLater(ragRun, 6600);
    };

    whileVisible(ragq, ragRun, function () {
      ragTimers.forEach(clearTimeout);
    });
  }

  /* ─── Crosscheck: one library through the pipeline ─── */
  // Release, build attempts and test results per library are from the
  // Crosscheck README's results table.

  var steps = document.getElementById('steps');
  if (steps && !reducedMotion.matches) {
    var portState = document.getElementById('port-state');
    var stepEls = steps.querySelectorAll('[data-step]');
    var LIBS = [
      { n: 'sockpp v1.0.0', builds: 4, tests: '33/33 cases pass' },
      { n: 'spdlog v1.17.0', builds: 3, tests: '180/180 cases pass' },
      { n: 'yaml-cpp 0.9.0', builds: 1, tests: '1008/1008 cases pass' },
      { n: 'paho.mqtt.c v1.3.16', builds: 2, tests: '103/103 programs pass' },
      { n: 'open62541 v1.5.10', builds: 7, tests: '5029/5187 cases pass' }
    ];
    var portTimers = [];
    var libN = 0;
    var portLater = function (fn, ms) { portTimers.push(setTimeout(fn, ms)); };
    var reset = function () {
      stepEls.forEach(function (s) { s.classList.remove('is-lit', 'is-done'); });
    };

    var portRun = function () {
      portTimers = [];
      var lib = LIBS[libN++ % LIBS.length];
      reset();
      var plan = [
        ['scan', 700, 'scan · predict configure'],
        ['fix', 600, 'apply cited rules'],
        ['generate', 600, 'write qnx-ports layout']
      ];
      for (var i = 1; i <= lib.builds; i++) {
        plan.push(['build', 420, 'qcc build ' + i + '/' + lib.builds + (i < lib.builds ? ' · fix error' : ' · ok')]);
      }
      plan.push(['test', 900, lib.tests]);
      plan.push(['report', 600, 'report.html']);

      var t = 0;
      plan.forEach(function (p) {
        portLater(function () {
          stepEls.forEach(function (s) {
            if (s.classList.contains('is-lit') && s.getAttribute('data-step') !== p[0]) {
              s.classList.remove('is-lit');
              s.classList.add('is-done');
            }
          });
          steps.querySelector('[data-step="' + p[0] + '"]').classList.add('is-lit');
          portState.textContent = lib.n + ' · ' + p[2];
        }, t);
        t += p[1];
      });
      portLater(function () {
        stepEls.forEach(function (s) { s.classList.remove('is-lit'); s.classList.add('is-done'); });
        portState.textContent = lib.n + ' · built in ' + lib.builds + (lib.builds > 1 ? ' attempts' : ' attempt') + ' · ' + lib.tests;
      }, t);
      portLater(portRun, t + 2800);
    };

    whileVisible(steps, portRun, function () {
      portTimers.forEach(clearTimeout);
      reset();
      portState.textContent = 'QNX SDP 8.0 · x86_64 target';
    });
  }

  /* ─── Demo recording: play only while visible ──────── */
  // Muted and looping; a pause button keeps it under the reader's control.

  var video = document.getElementById('rag-video');
  var videoBtn = document.getElementById('rag-video-btn');
  if (video && videoBtn) {
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      video.controls = true;
    } else {
      var userPaused = false;
      var setBtn = function () {
        videoBtn.textContent = video.paused ? 'play' : 'pause';
        videoBtn.setAttribute('aria-pressed', String(video.paused));
      };
      videoBtn.hidden = false;
      videoBtn.addEventListener('click', function () {
        if (video.paused) { userPaused = false; video.play().catch(function () {}); }
        else { userPaused = true; video.pause(); }
      });
      video.addEventListener('play', setBtn);
      video.addEventListener('pause', setBtn);
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          if (!userPaused) video.play().catch(function () { video.controls = true; });
        } else if (!video.paused) {
          video.pause();
        }
      }, { threshold: 0.5 }).observe(video);
    }
  }

})();
