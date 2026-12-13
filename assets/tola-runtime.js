/* Restores the live Wix behaviours on the static clone: background videos,
   slideshow, welcome popup, contact form. Data is in window.TOLA. */
(function () {
  var T = window.TOLA || {};
  // Where contact form messages are emailed.
  var FORM_EMAIL = 'info@touchofloveagency.com';

  // ---- background videos ----
  function wireVideos(root) {
    root.querySelectorAll('wix-video[data-video-info]').forEach(function (wv) {
      var info;
      try { info = JSON.parse(wv.getAttribute('data-video-info')); } catch (e) { return; }
      var src = T.videos && T.videos[info.videoId];
      var v = wv.querySelector('video');
      if (!src || !v || v.dataset.tola) return;
      v.dataset.tola = '1';
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
      v.removeAttribute('crossorigin');
      v.style.cssText += ';position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:0;transition:opacity .6s';
      v.addEventListener('playing', function () {
        v.style.opacity = '1';
        var poster = wv.querySelector('.bgVideoposter');
        if (poster) poster.style.opacity = '0';
      });
      v.src = src;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }

  // ---- slideshows ----
  function wireSlideshow(id, slides) {
    var box = document.getElementById(id);
    if (!box || !slides || !slides.length) return;
    var wrap = box.querySelector('[data-testid="slidesWrapper"]');
    var dots = Array.prototype.slice.call(box.querySelectorAll('nav[aria-label="Slides"] li'));
    // order captured slides by the dot order
    var order = dots.map(function (li) { var a = li.querySelector('a'); return a ? (a.getAttribute('href') || '').split('#')[1] : ''; });
    var byId = {};
    slides.forEach(function (html) { var m = html.match(/id="(comp-[a-z0-9]+)"/); if (m) byId[m[1]] = html; });
    var ordered = order.map(function (k) { return byId[k]; }).filter(Boolean);
    if (ordered.length !== slides.length) ordered = slides;
    var activeClass = (function () { var a = box.querySelector('nav[aria-label="Slides"] li[aria-current] a'); if (!a) return ''; var c = a.className.split(/\s+/); return c[c.length - 1]; })();
    var cur = Math.max(0, dots.findIndex(function (li) { return li.hasAttribute('aria-current'); }));
    function show(i) {
      cur = (i + ordered.length) % ordered.length;
      wrap.innerHTML = ordered[cur];
      dots.forEach(function (li, k) {
        var a = li.querySelector('a');
        if (k === cur) { li.setAttribute('aria-current', 'true'); if (a && activeClass) a.classList.add(activeClass); }
        else { li.removeAttribute('aria-current'); if (a && activeClass) a.classList.remove(activeClass); }
      });
      wireVideos(wrap);
    }
    show(cur);
    var prev = box.querySelector('[data-testid="prevButton"]'), next = box.querySelector('[data-testid="nextButton"]');
    if (prev) prev.addEventListener('click', function (e) { e.preventDefault(); show(cur - 1); });
    if (next) next.addEventListener('click', function (e) { e.preventDefault(); show(cur + 1); });
    dots.forEach(function (li, k) { var a = li.querySelector('a'); if (a) a.addEventListener('click', function (e) { e.preventDefault(); show(k); }); });
    var hover = false;
    box.addEventListener('mouseenter', function () { hover = true; });
    box.addEventListener('mouseleave', function () { hover = false; });
    setInterval(function () { if (!hover && !document.hidden) show(cur + 1); }, 3000);
  }

  // ---- welcome popup (home + contact pages, desktop) ----
  function openPopup() {
    if (!T.popup) return;
    var root = document.getElementById('POPUPS_ROOT');
    if (!root) {
      root = document.createElement('div');
      root.id = 'POPUPS_ROOT';
      root.className = 'theme-vars POPUPS_ROOT TpENBi css-editing-scope';
      var site = document.getElementById('site-root');
      if (site && site.parentNode) site.parentNode.insertBefore(root, site.nextSibling); else document.body.appendChild(root);
    }
    root.innerHTML = T.popup;
    document.body.classList.add('siteScrollingBlocked');
    function close() { if (root.parentNode) root.parentNode.removeChild(root); document.body.classList.remove('siteScrollingBlocked'); }
    root.querySelectorAll('button, [role="button"], a').forEach(function (el) {
      var label = ((el.getAttribute('aria-label') || '') + ' ' + el.textContent).toLowerCase();
      if (/close|enter site|back to site/.test(label)) el.addEventListener('click', function (e) { e.preventDefault(); close(); });
    });
    // clicking the coloured overlay (outside the box) closes it, like Wix
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-testid="popupOverlay"], [id^="overlay"]') && !e.target.closest('[data-testid="popupContainer"], section, [data-mesh-id]')) close();
    });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  }

  // ---- contact form: validate, then show the same "Thanks for submitting!" ----
  function wireForm() {
    var form = document.querySelector('form.wixui-form');
    if (!form) return;
    var thanks = Array.prototype.find.call(document.querySelectorAll('[id^="comp-"]'), function (el) {
      return /^\s*Thanks for submitting!\s*$/.test(el.textContent) && el.children.length > 0;
    });
    if (thanks) { thanks.style.setProperty('visibility', 'hidden', 'important'); thanks.style.opacity = '0'; }
    var btn = form.querySelector('button[aria-label="Submit"]');
    var sending = false;
    function val(sel) { var el = form.querySelector(sel); return el ? el.value.trim() : ''; }
    function submit(e) {
      e.preventDefault();
      if (sending || !form.reportValidity()) return;
      var first = val('[name="first-name"]'), last = val('[name="last-name"]'), email = val('[name="email"]');
      var data = {
        'First Name': first,
        'Last Name': last,
        'Email': email,
        'Phone': val('[name="phone"]'),
        'Message': val('textarea'),
        _subject: 'Website message from ' + (first + ' ' + last).trim(),
        _replyto: email,
        _template: 'table',
        _captcha: 'false'
      };
      sending = true;
      if (btn) btn.style.opacity = '0.6';
      // Messages are emailed to the agency through FormSubmit (formsubmit.co).
      fetch('https://formsubmit.co/ajax/' + FORM_EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || j.success === false || j.success === 'false') throw new Error(j.message || 'send failed');
        });
      }).then(function () {
        form.reset();
        if (thanks) { thanks.style.setProperty('visibility', 'visible', 'important'); thanks.style.opacity = '1'; }
      }).catch(function () {
        window.alert('Sorry, your message could not be sent. Please call us at (386) 259-5542 or email ' + FORM_EMAIL + '.');
      }).then(function () {
        sending = false;
        if (btn) btn.style.opacity = '';
      });
    }
    form.addEventListener('submit', submit);
    if (btn) btn.addEventListener('click', submit);
  }

  // ---- parallax backgrounds (Wix "BgParallax": 20vh -> -20% + 40vh over the cover range) ----
  function wireParallax() {
    var items = (T.parallax || []).map(function (p) {
      return { el: document.getElementById(p.target), subj: document.getElementById(p.subject), len: p.len };
    }).filter(function (x) { return x.el && x.subj; });
    if (!items.length) return;
    function update() {
      var vh = window.innerHeight;
      items.forEach(function (it) {
        var r = it.subj.getBoundingClientRect();
        var len = it.len || (r.height + vh);
        var prog = Math.min(1, Math.max(0, (vh - r.top) / len));
        var from = 0.2 * vh, to = -0.2 * it.el.offsetHeight + 0.4 * vh;
        it.el.style.transform = 'translateY(' + (from + (to - from) * prog) + 'px)';
      });
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ---- mobile hamburger menu (same class/attribute changes Wix makes) ----
  function wireMobileMenu() {
    var t = document.getElementById('MENU_AS_CONTAINER_TOGGLE'), m = document.getElementById('MENU_AS_CONTAINER');
    if (!t || !m) return;
    var ov = document.getElementById('overlay-MENU_AS_CONTAINER'), c = document.getElementById('container-MENU_AS_CONTAINER');
    var open = false;
    function set(v) {
      open = v;
      m.classList.toggle('I_VSKP', v); m.setAttribute('data-undisplayed', v ? 'false' : 'true');
      t.classList.toggle('d0L2ow', v); t.setAttribute('aria-label', v ? 'Close navigation menu' : 'Open navigation menu');
      var inner = t.querySelector('.vlJDcR'), lines = t.querySelector('.pp3XSB');
      if (inner) inner.classList.toggle('d0L2ow', v);
      if (lines) lines.classList.toggle('sqDofR', v);
      if (ov) ov.setAttribute('style', v ? 'opacity: 1; visibility: inherit;' : '');
      if (c) c.setAttribute('style', v ? 'visibility: inherit;' : '');
      document.body.classList.toggle('siteScrollingBlockedIOSFix', v);
    }
    t.addEventListener('click', function (e) { e.preventDefault(); set(!open); });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!open); } });
    if (ov) ov.addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) set(false); });
  }

  // ---- header scroll effects + back-to-top + quick-action chat (as Wix does) ----
  function wireScrollChrome() {
    var hdr = document.getElementById('SITE_HEADER');
    var bg = hdr && hdr.querySelector('.TyA27X');
    var mobile = T.layout === 'mobile';
    var btt = document.getElementById('BACK_TO_TOP_BUTTON');
    var last = window.scrollY;
    function onScroll() {
      var y = window.scrollY;
      if (bg) bg.classList.toggle('x1iJFE', y > 0);
      if (mobile && hdr && y !== last) {
        if (y > last && y > 0) { hdr.classList.add('bE9qf9', 'zTHbOX'); hdr.classList.remove('GWjWcc'); }
        else if (y < last) { hdr.classList.remove('bE9qf9'); hdr.classList.add('GWjWcc', 'zTHbOX'); }
      }
      if (btt && y > window.innerHeight) btt.classList.add('z7UpAt');
      last = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (btt) btt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.querySelectorAll('#QUICK_ACTION_BAR a[data-aid="chat"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); location.href = 'contact-us.html'; });
    });
  }

  function init() {
    wireParallax();
    wireScrollChrome();
    wireMobileMenu();
    wireVideos(document);
    Object.keys(T.slides || {}).forEach(function (id) { wireSlideshow(id, T.slides[id]); });
    wireForm();
    if (T.popup) setTimeout(openPopup, 3500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
