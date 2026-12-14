/* Touch of Love Agency: phone menu, video slideshow, welcome popup, contact form. */
(function () {
  // Contact form messages are emailed here through FormSubmit (formsubmit.co).
  var FORM_EMAIL = 'info@touchofloveagency.com';

  // ---- phone menu + header shadow ----
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var header = document.querySelector('.header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- video slideshow ----
  var show = document.querySelector('.slides');
  if (show) {
    var slides = [].slice.call(show.querySelectorAll('.slide'));
    var dots = [].slice.call(show.querySelectorAll('.slide-dots button'));
    var current = 0, timer;
    function go(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var on = n === current;
        s.classList.toggle('is-active', on);
        var v = s.querySelector('video');
        if (v) { if (on) { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      });
      dots.forEach(function (d, n) { d.classList.toggle('is-active', n === current); d.setAttribute('aria-current', n === current ? 'true' : 'false'); });
      clearTimeout(timer);
      timer = setTimeout(function () { go(current + 1); }, 7000);
    }
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });
    var prev = show.querySelector('.prev'), next = show.querySelector('.next');
    if (prev) prev.addEventListener('click', function () { go(current - 1); });
    if (next) next.addEventListener('click', function () { go(current + 1); });
    go(0);
  }

  // ---- welcome popup (once per visit) ----
  var welcome = document.querySelector('.welcome');
  if (welcome) {
    var vid = welcome.querySelector('video');
    function close() {
      welcome.classList.remove('is-open');
      if (vid) vid.pause();
    }
    function open() {
      welcome.classList.add('is-open');
      if (vid) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    }
    welcome.addEventListener('click', function (e) { if (e.target === welcome || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    var seen = false;
    try { seen = sessionStorage.getItem('tola-welcome') === '1'; sessionStorage.setItem('tola-welcome', '1'); } catch (e) {}
    if (!seen && window.innerWidth > 700) setTimeout(open, 3500);
  }

  // ---- contact form ----
  var form = document.querySelector('form.form');
  if (form) {
    // "Residential Placement Inquiries" buttons link here with ?inquiry=residential
    var residential = /[?&]inquiry=residential\b/.test(location.search);
    if (residential) {
      var topic = form.querySelector('.form-topic');
      if (topic) topic.hidden = false;
      var kind = form.querySelector('input[name="Inquiry"]');
      if (kind) kind.value = 'Residential placement';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data._subject = residential ? 'Residential placement inquiry from the Touch of Love Agency website' : 'New message from the Touch of Love Agency website';
      data._template = 'table';
      btn.disabled = true; btn.textContent = 'Sending...';
      fetch('https://formsubmit.co/ajax/' + FORM_EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('send failed');
        form.reset();
        form.classList.add('is-sent');
        btn.textContent = 'Submit';
        btn.disabled = false;
      }).catch(function () {
        btn.textContent = 'Submit';
        btn.disabled = false;
        window.alert('Sorry, your message could not be sent. Please call us at (386) 259-5542 or email ' + FORM_EMAIL + '.');
      });
    });
  }

  // ---- gentle reveal on scroll ----
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('is-in'); });
})();
