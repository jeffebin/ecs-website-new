/* =========================================================
   Emergency Care Solutions — site behavior
   Vanilla JS, no dependencies.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Header scroll state + measured header height ----------
     The header is `position:fixed`, so its height is compensated for
     via the --header-height CSS custom property (used by body padding-
     top, html scroll-padding-top, and the gateway/legal page paddings).
     Measuring it in JS — rather than hardcoding a pixel value — keeps
     this correct even if the brand text wraps on a narrow screen, if
     web fonts swap in and change the header's rendered height, or if
     the header shrinks into its "scrolled" compact state. */
  var header = document.getElementById('site-header');
  function setHeaderHeightVar() {
    if (!header) return;
    var h = header.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--header-height', h + 'px');
  }
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 20);
    setHeaderHeightVar();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setHeaderHeightVar);
  window.addEventListener('orientationchange', setHeaderHeightVar);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(setHeaderHeightVar);
  }
  if (header && 'ResizeObserver' in window) {
    new ResizeObserver(setHeaderHeightVar).observe(header);
  }
  setHeaderHeightVar();
  onScroll();

  /* ---------- Scroll reveal ---------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('in');
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Accessible full-screen mobile menu ---------- */
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    var mmClose = mobileMenu.querySelector('.mm-close');
    var lastFocusedMM = null;

    function mmFocusable() {
      return Array.prototype.slice.call(mobileMenu.querySelectorAll('a, button'))
        .filter(function (el) { return el.offsetParent !== null; });
    }
    function openMenu() {
      lastFocusedMM = document.activeElement;
      mobileMenu.hidden = false;
      requestAnimationFrame(function () { mobileMenu.classList.add('open'); });
      menuToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      var items = mmFocusable();
      if (items.length) items[0].focus();
      document.addEventListener('keydown', onMMKeydown);
    }
    function closeMenu() {
      mobileMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      document.removeEventListener('keydown', onMMKeydown);
      setTimeout(function () {
        if (!mobileMenu.classList.contains('open')) mobileMenu.hidden = true;
      }, 450);
      if (lastFocusedMM) lastFocusedMM.focus();
    }
    function onMMKeydown(e) {
      if (e.key === 'Escape') { closeMenu(); return; }
      if (e.key === 'Tab') {
        var items = mmFocusable();
        if (!items.length) return;
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    menuToggle.addEventListener('click', openMenu);
    if (mmClose) mmClose.addEventListener('click', closeMenu);
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }

  /* =========================================================
     Reusable graphic system — three compositions, selected per
     page via data-graphic="mobility|network|escalation" on an
     <svg> placeholder. Colors reference the site's design tokens;
     motion respects prefers-reduced-motion (the `reduced` flag
     computed above).
     ========================================================= */
  (function () {
    var ns = 'http://www.w3.org/2000/svg';
    var GOLD = 'rgba(197,160,107,';
    var LINE = 'rgba(182,189,197,';

    function el(tag, attrs) {
      var e = document.createElementNS(ns, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    }

    // 1. GLOBAL MOBILITY — globe arcs, route lines, coordinate nodes.
    // Used on travel, aviation, and maritime pages.
    function buildMobility(svg) {
      var cx = 210, cy = 210, r = 170;
      svg.appendChild(el('circle', { cx: cx, cy: cy, r: r, stroke: LINE + '0.14)', 'stroke-width': 1, fill: 'none' }));
      [0.35, 0.65].forEach(function (f) {
        svg.appendChild(el('ellipse', { cx: cx, cy: cy, rx: r, ry: r * f, stroke: LINE + '0.1)', 'stroke-width': 1, fill: 'none' }));
      });
      svg.appendChild(el('line', { x1: cx - r, y1: cy, x2: cx + r, y2: cy, stroke: LINE + '0.1)', 'stroke-width': 1 }));
      svg.appendChild(el('line', { x1: cx, y1: cy - r, x2: cx, y2: cy + r, stroke: LINE + '0.1)', 'stroke-width': 1 }));

      var defs = [{ a: -40, rf: 0.9 }, { a: 20, rf: 0.62 }, { a: 100, rf: 0.85 }, { a: 200, rf: 0.68 }];
      var nodes = defs.map(function (n) {
        var rad = n.a * Math.PI / 180;
        return { x: cx + Math.cos(rad) * r * n.rf, y: cy + Math.sin(rad) * r * n.rf };
      });
      var paths = [];
      nodes.forEach(function (a, i) {
        var b = nodes[(i + 1) % nodes.length];
        var p = el('path', { stroke: GOLD + (0.32 + i * 0.1) + ')', 'stroke-width': 1.1, fill: 'none' });
        svg.appendChild(p);
        paths.push({ el: p, a: a, b: b });
        svg.appendChild(el('circle', { cx: a.x, cy: a.y, r: 3, fill: GOLD + '0.85)' }));
      });

      var t = 0;
      function frame() {
        t += reduced ? 0 : 0.0018;
        paths.forEach(function (pd, idx) {
          var midx = (pd.a.x + pd.b.x) / 2;
          var midy = (pd.a.y + pd.b.y) / 2 - 34 - idx * 6 + Math.sin(t + idx) * 4;
          pd.el.setAttribute('d', 'M ' + pd.a.x + ' ' + pd.a.y + ' Q ' + midx + ' ' + midy + ' ' + pd.b.x + ' ' + pd.b.y);
        });
        requestAnimationFrame(frame);
      }
      frame();
    }

    // 2. PRINCIPAL MEDICAL NETWORK — principal at center, connected to
    // family office, security, aviation, medical team, and destination
    // resources. Used on family-office, executive-protection, and
    // private-readiness pages.
    function buildNetwork(svg) {
      var cx = 210, cy = 210;
      svg.appendChild(el('circle', { cx: cx, cy: cy, r: 34, stroke: GOLD + '0.7)', 'stroke-width': 1.2, fill: 'rgba(197,160,107,0.05)' }));
      var label = el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': 10, 'font-family': 'Inter, sans-serif', 'letter-spacing': 1, fill: 'rgba(242,235,221,0.85)' });
      label.textContent = 'ECS';
      svg.appendChild(label);
      var count = 6;
      for (var i = 0; i < count; i++) {
        var deg = (360 / count) * i - 90, rad = deg * Math.PI / 180;
        var x = cx + Math.cos(rad) * 160, y = cy + Math.sin(rad) * 160;
        svg.appendChild(el('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: LINE + '0.14)', 'stroke-width': 1 }));
        svg.appendChild(el('circle', { cx: x, cy: y, r: 3, fill: GOLD + '0.75)' }));
      }
      svg.appendChild(el('circle', { cx: cx, cy: cy, r: 160, stroke: LINE + '0.08)', 'stroke-width': 1, fill: 'none' }));
    }

    // 3. STABILIZATION & ESCALATION — several uncertain paths moving
    // through assessment and stabilization, resolving into one clear
    // route to transport and definitive care. Used on medical-crisis
    // and governance pages.
    function buildEscalation(svg) {
      var startYs = [40, 90, 170, 220];
      var endX = 380, endY = 130;
      var paths = [];
      startYs.forEach(function (y, i) {
        var isLast = i === startYs.length - 1;
        var p = el('path', { stroke: isLast ? GOLD + '0.9)' : LINE + (0.16 + i * 0.08) + ')', 'stroke-width': isLast ? 1.6 : 1, fill: 'none' });
        svg.appendChild(p);
        paths.push({ el: p, y: y });
      });
      svg.appendChild(el('circle', { cx: endX, cy: endY, r: 4, fill: GOLD + '0.9)' }));

      var t = 0;
      function frame() {
        t += reduced ? 0 : 0.0022;
        paths.forEach(function (pd, idx) {
          var pts = 8;
          var d = 'M 20 ' + pd.y;
          for (var i = 1; i <= pts; i++) {
            var progress = i / pts;
            var x = 20 + (endX - 20) * progress;
            var y = pd.y + (endY - pd.y) * progress;
            var wobble = Math.sin(t * 1.3 + idx * 1.6 + i * 0.8) * 10 * (1 - progress);
            d += ' L ' + x + ' ' + (y + wobble);
          }
          pd.el.setAttribute('d', d);
        });
        requestAnimationFrame(frame);
      }
      frame();
    }

    // 4. HOUSTON-ORIGIN ROUTE — one restrained origin node with a small
    // number of routes extending outward. Used only on the Houston page.
    function buildHoustonRoute(svg) {
      var ox = 60, oy = 130;
      svg.appendChild(el('circle', { cx: ox, cy: oy, r: 4, fill: GOLD + '0.9)' }));
      var ends = [{ x: 340, y: 40 }, { x: 360, y: 130 }, { x: 330, y: 220 }];
      var paths = ends.map(function (end, i) {
        var p = el('path', { stroke: GOLD + (0.3 + i * 0.15) + ')', 'stroke-width': 1.1, fill: 'none' });
        svg.appendChild(p);
        svg.appendChild(el('circle', { cx: end.x, cy: end.y, r: 3, fill: LINE + '0.7)' }));
        return { el: p, end: end };
      });
      var t = 0;
      function frame() {
        t += reduced ? 0 : 0.0018;
        paths.forEach(function (pd, idx) {
          var midx = (ox + pd.end.x) / 2;
          var midy = (oy + pd.end.y) / 2 + Math.sin(t + idx) * 6 - 10;
          pd.el.setAttribute('d', 'M ' + ox + ' ' + oy + ' Q ' + midx + ' ' + midy + ' ' + pd.end.x + ' ' + pd.end.y);
        });
        requestAnimationFrame(frame);
      }
      frame();
    }

    var builders = { mobility: buildMobility, network: buildNetwork, escalation: buildEscalation, houston: buildHoustonRoute };
    document.querySelectorAll('[data-graphic]').forEach(function (svg) {
      var type = svg.getAttribute('data-graphic');
      if (builders[type]) builders[type](svg);
    });
  })();

  /* ---------- Inquiry gateway (accessible slide-in panel) ---------- */
  var overlay = document.getElementById('gateway-overlay');
  var gateway = document.getElementById('gateway');
  var openers = document.querySelectorAll('[data-open-gateway]');
  var closers = document.querySelectorAll('[data-close-gateway]');
  var lastFocused = null;

  function gwFocusable() {
    return Array.prototype.slice.call(gateway.querySelectorAll('a, button, input, select, textarea'))
      .filter(function (el) { return el.offsetParent !== null; });
  }
  function openGateway() {
    lastFocused = document.activeElement;
    gateway.hidden = false;
    requestAnimationFrame(function () {
      overlay.classList.add('open');
      gateway.classList.add('open');
    });
    document.body.classList.add('gateway-open');
    var items = gwFocusable();
    if (items.length) items[0].focus();
    document.addEventListener('keydown', onGWKeydown);
  }
  function closeGateway() {
    overlay.classList.remove('open');
    gateway.classList.remove('open');
    document.body.classList.remove('gateway-open');
    document.removeEventListener('keydown', onGWKeydown);
    setTimeout(function () { gateway.hidden = true; }, 500);
    if (lastFocused) lastFocused.focus();
  }
  function onGWKeydown(e) {
    if (e.key === 'Escape') { closeGateway(); return; }
    if (e.key === 'Tab') {
      var items = gwFocusable();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  if (gateway) {
    openers.forEach(function (b) { b.addEventListener('click', openGateway); });
    closers.forEach(function (b) { b.addEventListener('click', closeGateway); });
  }

  /* ---------- Inquiry form submission (Formspree) ----------
     IMPORTANT: Replace the placeholder endpoint in index.html's
     <form action="https://formspree.io/f/REPLACE_WITH_FORM_ID"> with your
     real Formspree form ID before launch. See README.md for instructions.
     Includes a honeypot field ("_gotcha") for basic spam protection. */
  var gatewayForm = document.getElementById('gateway-form');
  var gatewayFormWrap = document.getElementById('gateway-form-wrap');
  var gatewayConfirm = document.getElementById('gateway-confirm');
  var gatewayError = document.getElementById('gateway-error');
  var submitBtn = document.getElementById('gateway-submit-btn');

  if (gatewayForm) {
    gatewayForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Honeypot check — if the hidden field was filled, silently treat as success
      // without sending anything further (likely a bot).
      var honeypot = gatewayForm.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value) {
        showConfirm();
        return;
      }

      var endpoint = gatewayForm.getAttribute('action');
      var isPlaceholder = !endpoint || endpoint.indexOf('REPLACE_WITH_FORM_ID') !== -1;

      if (isPlaceholder) {
        // No real endpoint configured yet — do not pretend the message was sent.
        showError('This inquiry channel is not yet connected to a live submission endpoint (Formspree placeholder ID still in use). No information has been transmitted. See README.md to configure Formspree before launch.');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(gatewayForm)
      }).then(function (response) {
        if (response.ok) {
          showConfirm();
        } else {
          response.json().then(function (data) {
            var msg = (data && data.errors) ? data.errors.map(function (x) { return x.message; }).join(', ') : 'The inquiry could not be submitted.';
            showError(msg);
          }).catch(function () {
            showError('The inquiry could not be submitted. Please try again.');
          });
        }
      }).catch(function () {
        showError('The inquiry could not be submitted due to a network error. Please try again.');
      });
    });
  }

  function showConfirm() {
    if (gatewayFormWrap) gatewayFormWrap.style.display = 'none';
    if (gatewayError) gatewayError.style.display = 'none';
    if (gatewayConfirm) { gatewayConfirm.style.display = 'block'; gatewayConfirm.focus(); }
  }
  function showError(message) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Inquiry';
    if (gatewayError) {
      gatewayError.style.display = 'block';
      gatewayError.querySelector('p').textContent = message;
      gatewayError.focus();
    }
  }

});
