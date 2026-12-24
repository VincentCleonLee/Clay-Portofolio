
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches && innerWidth >= 768;
  var touchLayout = !finePointer;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, Flip = window.Flip;
  var animate = !!(gsap && ScrollTrigger && Flip) && !reduce;

  /* ---------- Fungsi dasar: tetap jalan walau GSAP gagal dimuat ---------- */

  function initMenu() {
    var drawer = $('#mobile-menu-drawer'), open = $('#mobile-menu-open');
    if (!drawer || !open) return;
    open.addEventListener('click', function () { drawer.showModal(); });
    $('#mobile-menu-close').addEventListener('click', function () { drawer.close(); });
    drawer.addEventListener('click', function (e) { if (e.target === drawer) drawer.close(); });
    $$('.mobile-nav-link').forEach(function (l) { l.addEventListener('click', function () { drawer.close(); }); });
  }

  function initNavbar() {
    var header = $('body header.sticky');
    if (!header) return;
    header.classList.add('site-header');
    var bar = header.firstElementChild;
    header.style.setProperty('--nav-compact', (innerWidth >= 768 && bar.classList.contains('h-20') ? 72 : 56) + 'px');
    var progress = document.createElement('span');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    header.appendChild(progress);

    var nav = $('nav', header), line = null;
    if (nav) {
      nav.classList.add('nav-track');
      line = document.createElement('span');
      line.className = 'nav-underline';
      line.setAttribute('aria-hidden', 'true');
      nav.appendChild(line);
    }
    var links = $$('a[href^="#"]', nav || $('#mobile-menu-drawer nav') || header);
    var sections = $$('main > section[id]');
    var current = '';

    function place() {
      var link = links.filter(function (l) { return l.hash === '#' + current; })[0];
      if (line && link) line.style.transform = 'translateX(' + link.offsetLeft + 'px) scaleX(' + (link.offsetWidth / 100) + ')';
    }
    function update() {
      var y = window.scrollY, max = root.scrollHeight - innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (y > 48) header.classList.add('is-compact'); else if (y < 16) header.classList.remove('is-compact');
      var id = sections.length ? sections[0].id : '';
      sections.forEach(function (s) { if (s.getBoundingClientRect().top <= innerHeight * 0.4) id = s.id; });
      if (max > 0 && y >= max - 4) id = sections[sections.length - 1].id;
      if (id === current) return;
      current = id;
      links.forEach(function (l) {
        var on = l.hash === '#' + id;
        if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        if (nav) { l.classList.toggle('text-cream', on); l.classList.toggle('text-ink-muted', !on); }
      });
      place();
    }
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', function () { update(); place(); });
    if (document.fonts) document.fonts.ready.then(place);
    update();
    setTimeout(place, 300);
  }

  function initButtons() {
    var list = $$('a[data-component-type="button"], button[data-component-type="button"], #gallery-modal-close, #gallery-modal-done');
    list.forEach(function (el) {
      var c = el.classList, base = 'transparent', fill = '#F3EDE2';
      if (c.contains('bg-cream')) { base = '#F3EDE2'; fill = '#E9C46A'; }
      else if (c.contains('bg-butter')) { base = '#E9C46A'; }
      else if (c.contains('bg-background')) { base = '#141210'; }
      el.style.setProperty('--base', base);
      el.style.setProperty('--fill', fill);
      el.classList.add('fx-fill', 'fx-press');
      function origin(e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--fx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--fy', (e.clientY - r.top) + 'px');
        el.style.setProperty('--rmax', Math.ceil(Math.hypot(r.width, r.height)) + 'px');
      }
      el.addEventListener('pointerenter', origin);
      el.addEventListener('pointerleave', origin);
      $$('.material-symbols-outlined', el).forEach(function (i) {
        var name = i.textContent.trim();
        if (name === 'arrow_forward') i.classList.add('fx-arrow');
        if (name === 'arrow_outward') i.classList.add('fx-arrow', 'fx-arrow-out');
      });
    });
  }

  function initCopy() {
    var btn = $('#copy-email-btn'), status = $('#copy-email-status');
    if (!btn || !status) return;
    var timer;
    status.setAttribute('role', 'status');
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(btn.getAttribute('data-email')).catch(function () {});
      }
      clearTimeout(timer);
      status.innerHTML = '<svg class="copy-check" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 12.5l5 5L20 6.5"/></svg>Copied';
      status.classList.remove('text-ink-muted', 'border-border');
      status.classList.add('bg-sage', 'text-on-sage', 'border-sage');
      timer = setTimeout(function () {
        status.textContent = 'Copy';
        status.classList.remove('bg-sage', 'text-on-sage', 'border-sage');
        status.classList.add('text-ink-muted', 'border-border');
      }, 2000);
    });
  }

  /* ---------- Galeri: foto terbang dari folder dan kembali lagi ---------- */

  function initGallery() {
    var modal = $('#gallery-modal');
    if (!modal) return;
    var grid = $('#gallery-modal-grid');
    var photoShape = touchLayout && $('#mobile-menu-drawer') ? 'aspect-[4/3]' : 'aspect-square';
    var data = {
      'organisasi': { title: 'Organization', desc: 'HMPTI 27', photos: [
        { src: 'assets/images/hmpti-27-1.png', caption: 'HMPTI 27' },
        { src: 'assets/images/hmpti-27-2.png', caption: 'HMPTI 27' },
        { src: 'assets/images/hmpti-27-3.png', caption: 'HMPTI 27' }
      ] },
      'kepanitiaan': { title: 'Committee', desc: 'Committee activity documentation. ', photos: [
        { src: 'assets/images/committee-photo-1.png', caption: 'Committee Photo 01' },
        { src: 'assets/images/committee-photo-1.png', caption: 'Committee Photo 02' },
        { src: 'assets/images/committee-photo-1.png', caption: 'Committee Photo 03' }
      ] },
      'kegiatan-kampus': { title: 'Campus Activities', desc: 'Campus activity documentation', photos: [
        { src: 'assets/images/observasi-sman1-salatiga.png', caption: 'Network Observation at SMAN 1 Salatiga' },
        { src: 'assets/images/asisten-dosen-pti.png', caption: 'Teaching Assistant for Introduction to Information Technology' },
        { src: 'assets/images/observasi-umkm.png', caption: 'Small and Medium Enterprise Observation' }
      ] }
    };
    var sources = [], folder = null, closing = false, flights = [];

    function cleanup() {
      flights.forEach(function (t) { t.kill(); });
      flights = [];
      $$('.flying-photo', modal).forEach(function (g) { g.remove(); });
      $$('figure', grid).forEach(function (f) { f.style.visibility = ''; });
      sources.forEach(function (s) { s.style.visibility = ''; });
    }

    function ghostOf(fig, rect) {
      var g = fig.cloneNode(true);
      g.classList.add('flying-photo');
      g.style.visibility = 'visible';
      g.style.left = rect.left + 'px';
      g.style.top = rect.top + 'px';
      g.style.width = rect.width + 'px';
      g.style.height = rect.height + 'px';
      g.setAttribute('aria-hidden', 'true');
      modal.appendChild(g);
      return g;
    }

    function open(btn) {
      var d = data[btn.getAttribute('data-folder')];
      if (!d || modal.open) return;
      cleanup();
      folder = btn;
      closing = false;
      modal.classList.remove('is-closing');
      sources = $$('[class*="polaroid-peek"]', btn);
      $('#gallery-modal-title').textContent = d.title;
      $('#gallery-modal-desc').textContent = d.desc;
      grid.innerHTML = d.photos.map(function (photo, i) {
        return '<figure class="rounded-sm bg-cream text-on-cream p-2.5 pb-5 border border-border">' +
          '<div class="w-full ' + photoShape + ' rounded-sm bg-surface border border-border overflow-hidden flex items-center justify-center">' +
          (photo.src ? '<img src="' + photo.src + '" alt="' + photo.caption + '" class="w-full h-full object-cover">' : '<span class="font-label text-label-sm text-ink-muted">' + photo.caption + '</span>') + '</div>' +
          '<figcaption class="pt-2.5 font-headline text-body-sm text-on-cream text-center">' + photo.caption + '</figcaption></figure>';
      }).join('');
      modal.showModal();
      modal.scrollTop = 0;
      if (!animate) return;
      $$('figure', grid).forEach(function (fig, i) {
        var src = sources[i];
        if (!src) return;
        var ghost = ghostOf(fig, fig.getBoundingClientRect());
        fig.style.visibility = 'hidden';
        Flip.fit(ghost, src, { scale: true });
        var state = Flip.getState(ghost);
        gsap.set(ghost, { clearProps: 'transform,translate,rotate,scale' });
        src.style.visibility = 'hidden';
        flights.push(Flip.from(state, {
          targets: ghost, scale: true, duration: 0.7, delay: i * 0.08, ease: 'back.out(1.4)',
          onComplete: function () { fig.style.visibility = ''; ghost.remove(); }
        }));
      });
    }

    function close() {
      if (!modal.open || closing) return;
      if (!animate || !folder) { modal.close(); return; }
      closing = true;
      flights.forEach(function (t) { t.kill(); });
      flights = [];
      $$('.flying-photo', modal).forEach(function (g) { g.remove(); });
      var pending = 0;
      $$('figure', grid).forEach(function (fig, i) {
        var src = sources[i];
        if (!src) return;
        var ghost = ghostOf(fig, fig.getBoundingClientRect());
        fig.style.visibility = 'hidden';
        src.style.visibility = 'hidden';
        pending++;
        flights.push(Flip.fit(ghost, src, {
          scale: true, duration: 0.55, delay: i * 0.06, ease: 'power3.inOut',
          onComplete: function () { src.style.visibility = ''; ghost.style.visibility = 'hidden'; if (--pending === 0) modal.close(); }
        }));
      });
      modal.classList.add('is-closing');
      if (!pending) modal.close();
    }

    $$('[data-folder]').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    $('#gallery-modal-close').addEventListener('click', close);
    $('#gallery-modal-done').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    modal.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    modal.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } });
    modal.addEventListener('close', function () { if (!modal.open) { cleanup(); closing = false; modal.classList.remove('is-closing'); } });
  }

  /* Di layar sentuh, folder membuka sendiri saat berada di layar */
  function initTouchFolders() {
    if (!touchLayout || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-open', e.intersectionRatio >= 0.85); });
    }, { threshold: [0, 0.85], rootMargin: '0px 0px -5% 0px' });
    $$('[data-folder]').forEach(function (f) { io.observe(f); });
  }

  /* ---------- Animasi GSAP ---------- */

  var ALL = 'transform,translate,rotate,scale,opacity,visibility,clipPath';

  function splitWords(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map(function (w) {
      return '<span class="word-mask" aria-hidden="true"><span>' + w.replace(/&/g, '&amp;') + '</span></span>';
    }).join(' ');
    return $$('.word-mask > span', el);
  }

  function once(trigger, start, fn) {
    ScrollTrigger.create({ trigger: trigger, start: start || 'top 82%', once: true, onEnter: fn });
  }

  /* Muncul dari bawah saat terlihat */
  function rise(els, trigger, vars) {
    els = els.filter(Boolean);
    if (!els.length) return;
    gsap.set(els, { autoAlpha: 0, y: 24 });
    once(trigger || els[0], null, function () {
      gsap.to(els, Object.assign({ autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: ALL }, vars || {}));
    });
  }

  function buildHero() {
    var hero = $('#beranda'), h1 = $('h1', hero);
    var hello = h1.previousElementSibling;
    var role = h1.nextElementSibling;
    var buttons = $$('a[data-component-type="button"]:not([data-component-variant="with-icon"])', hero);
    var stats = $$('[data-count-ipk], [data-count-ipk] ~ span', hero).map(function (e) { return e.parentNode; })[0];
    var statRow = stats && stats.parentNode;
    var socials = $$('a[aria-label]', hero);
    var card = $('article', hero);
    var photo = $('.portrait-warm-glow', hero).nextElementSibling;
    var glow = $('.portrait-warm-glow', hero);
    var cardInRow = innerWidth >= 1024;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 0.6 } });

    tl.from(hello, { autoAlpha: 0, y: 16, duration: 0.5 }, 0)
      .from($$('.letter-char', h1), { yPercent: 115, duration: 0.6, stagger: 0.035 }, 0.1)
      .from(photo, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.8 }, 0.15)
      .from(role, { autoAlpha: 0, y: 16 }, 0.45)
      .from(buttons, { autoAlpha: 0, y: 16, stagger: 0.07, clearProps: ALL }, 0.55);
    if (statRow) tl.from(statRow, { autoAlpha: 0, y: 16 }, 0.7);
    tl.from(socials, { autoAlpha: 0, y: 12, stagger: 0.07, clearProps: ALL }, 0.8);

    var ipk = $('[data-count-ipk]', hero);
    if (ipk) {
      var n = { v: 0 }, target = parseFloat(ipk.getAttribute('data-count-ipk'));
      var write = function () { ipk.textContent = n.v.toFixed(2).replace('.', ','); };
      write();
      tl.to(n, { v: target, duration: 0.9, ease: 'power2.out', onUpdate: write }, 0.7);
    }

    if (card) {
      var parts = [].concat(Array.prototype.slice.call($('header', card).children), Array.prototype.slice.call($('header', card).nextElementSibling.children));
      var cta = $('a[data-component-variant="with-icon"]', card);
      parts.push(cta.parentNode === card ? cta : cta.parentNode);
      var cardTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      cardTl.from(card, cardInRow ? { autoAlpha: 0, x: 56, duration: 0.8 } : { autoAlpha: 0, y: 32, duration: 0.7 })
        .from(parts, { autoAlpha: 0, x: cardInRow ? 20 : 0, y: cardInRow ? 0 : 14, duration: 0.5, stagger: 0.07, clearProps: ALL }, 0.25);
      if (cardInRow) tl.add(cardTl.paused(false), 0.3);
      else once(card, 'top 85%', function () { cardTl.play(); });
    }

    /* Parallax halus mengikuti kursor, maksimum 12px */
    if (finePointer) {
      var layers = [[photo, 12, 0], [glow, -8, -6], [card && card.parentNode, 6, 6]].filter(function (l) { return l[0]; }).map(function (l) {
        return { x: gsap.quickTo(l[0], 'x', { duration: 0.6, ease: 'power3.out' }), y: gsap.quickTo(l[0], 'y', { duration: 0.6, ease: 'power3.out' }), mx: l[1], my: l[2] };
      });
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width * 2 - 1, py = (e.clientY - r.top) / r.height * 2 - 1;
        layers.forEach(function (l) { l.x(px * l.mx); l.y(py * l.my); });
      });
      hero.addEventListener('pointerleave', function () { layers.forEach(function (l) { l.x(0); l.y(0); }); });
    }
    return tl;
  }

  /* Intro: folder kuning terbuka, polaroid melompat, lalu menjadi hero. 1,45 detik, sekali per sesi. */
  function playIntro(done) {
    var intro = document.createElement('div');
    intro.className = 'intro';
    intro.setAttribute('aria-hidden', 'true');
    var photo = '<div class="intro-photo"><span></span></div>';
    intro.innerHTML = '<div class="intro-bg"></div><div class="intro-folder"><div class="intro-tab"></div><div class="intro-back"></div>' +
      photo + photo + photo + '<div class="intro-flap"></div></div>';
    document.body.appendChild(intro);
    root.classList.remove('intro-pending');
    try { sessionStorage.setItem('clayy-intro', '1'); } catch (e) {}

    var folder = $('.intro-folder', intro), shots = $$('.intro-photo', intro);
    var events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var started = false;
    function go() { if (!started) { started = true; done(); } }
    var tl = gsap.timeline({
      onComplete: function () {
        events.forEach(function (n) { removeEventListener(n, skip); });
        intro.remove();
        go();
      }
    });
    function skip() { tl.progress(1); }
    events.forEach(function (n) { addEventListener(n, skip, { passive: true }); });

    tl.from(folder, { y: 40, scale: 0.8, autoAlpha: 0, duration: 0.3, ease: 'back.out(1.4)' }, 0)
      .to($('.intro-flap', intro), { rotationX: -58, duration: 0.4, ease: 'back.out(1.4)' }, 0.22)
      .to(shots, { x: function (i) { return (i - 1) * 96; }, y: function (i) { return i === 1 ? -112 : -88; }, rotation: function (i) { return (i - 1) * 14; }, duration: 0.45, stagger: 0.06, ease: 'back.out(1.4)' }, 0.36)
      .to(folder, { scale: 7, duration: 0.55, ease: 'power3.in' }, 0.9)
      .to(intro, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 1.15)
      .call(go, null, 1.1);
  }

  function initSections() {
    /* Judul bagian */
    ['#keahlian', '#pengalaman', '#proyek'].forEach(function (id) {
      var h = $(id + ' .reveal-heading');
      if (h) rise(Array.prototype.slice.call(h.children), h);
    });

    /* Tentang: judul naik per baris, polaroid jatuh */
    var about = $('#tentang'), box = $('.reveal-heading', about), h2 = $('h2', box);
    var words = splitWords(h2);
    gsap.set(words, { yPercent: 115 });
    rise([h2.previousElementSibling, h2.nextElementSibling], box, { delay: 0.1 });
    once(box, null, function () {
      var tops = [];
      words.forEach(function (w) { var t = w.parentNode.offsetTop; if (tops.indexOf(t) < 0) tops.push(t); });
      gsap.to(words, { yPercent: 0, duration: 0.7, ease: 'power3.out', delay: function (i) { return tops.indexOf(words[i].parentNode.offsetTop) * 0.1; } });
    });

    var pola = $('figure', about), landed = false;
    var tilt = gsap.getProperty(pola, 'rotation') || -2;
    gsap.set(pola, { autoAlpha: 0, y: -140, rotation: tilt - 12, transformPerspective: 700 });
    once(pola.parentNode, 'top 78%', function () {
      gsap.to(pola, { autoAlpha: 1, duration: 0.25 });
      gsap.to(pola, { y: 0, rotation: tilt * 1.5, duration: 0.8, ease: 'back.out(1.4)', onComplete: function () { landed = true; } });
    });
    if (finePointer) {
      var rx = gsap.quickTo(pola, 'rotationX', { duration: 0.25 }), ry = gsap.quickTo(pola, 'rotationY', { duration: 0.25 });
      pola.addEventListener('pointermove', function (e) {
        if (!landed) return;
        var r = pola.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 16);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
      });
      pola.addEventListener('pointerleave', function () { if (landed) { rx(0); ry(0); } });
    }

    /* Keahlian: kartu dibagikan seperti kartu remi */
    var tiles = $$('.skill-tile'), deck = tiles[0].parentNode;
    tiles.forEach(function (t) { t.style.transitionDelay = ''; });
    gsap.set(tiles, { autoAlpha: 0 });
    once(deck, 'top 80%', function () {
      var cx = deck.offsetWidth / 2;
      tiles.forEach(function (t, i) {
        gsap.fromTo(t,
          { x: cx - (t.offsetLeft - deck.offsetLeft + t.offsetWidth / 2), y: 56, rotation: (i % 2 ? 1 : -1) * (6 + i), autoAlpha: 0 },
          { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 0.6, delay: i * 0.08, ease: 'power3.out', clearProps: ALL, overwrite: true });
      });
    });

    /* Pengalaman: tumpukan folder menyebar mengikuti scroll */
    var folders = $$('[data-folder]'), shelf = folders[0].parentNode;
    var sideBySide = folders[1].offsetTop === folders[0].offsetTop;
    if (sideBySide) {
      gsap.fromTo(folders,
        { x: function (i) { return folders[1].offsetLeft - folders[i].offsetLeft + (i - 1) * 14; }, y: function (i) { return Math.abs(i - 1) * 18 + 40; }, rotation: function (i) { return (i - 1) * 7; } },
        { x: 0, y: 0, rotation: 0, ease: 'power2.out', scrollTrigger: { trigger: shelf, start: 'top 92%', end: 'top 38%', scrub: 0.5, invalidateOnRefresh: true } });
    } else {
      folders.forEach(function (f, i) {
        gsap.fromTo(f, { y: 36, rotation: i % 2 ? 4 : -4, scale: 0.95 },
          { y: 0, rotation: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: f, start: 'top 98%', end: 'top 68%', scrub: 0.4 } });
      });
    }

    /* Proyek: tangkapan layar membesar dan tersingkap */
    var shot = $('#proyek .project-wipe'), info = shot.nextElementSibling;
    gsap.fromTo(shot, { scale: 0.85, clipPath: 'inset(14% 14% 14% 14% round 16px)' },
      { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'none', scrollTrigger: { trigger: shot.parentNode, start: 'top 92%', end: 'top 40%', scrub: 0.4 } });
    var bits = [];
    Array.prototype.forEach.call(info.children, function (c) {
      var inner = c.tagName === 'DIV' ? Array.prototype.slice.call(c.children) : [c];
      bits = bits.concat(inner);
    });
    rise(bits, info);

    /* Kontak: judul naik per kata, kartu berurutan */
    var contact = $('#kontak'), title = $('h2', contact), tw = splitWords(title);
    gsap.set(tw, { yPercent: 115 });
    once(title, 'top 90%', function () { gsap.to(tw, { yPercent: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }); });
    rise([title.previousElementSibling], title);
    var cards = Array.prototype.slice.call($('#copy-email-btn').parentNode.children);
    rise(cards, cards[0].parentNode, { stagger: 0.09 });

    /* Tombol utama tertarik halus ke kursor */
    if (finePointer) {
      $$('[data-component-variant="primary"], [data-component-variant="with-icon"]:not(.w-full)').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2) + gsap.getProperty(el, 'x');
          var dy = e.clientY - (r.top + r.height / 2) + gsap.getProperty(el, 'y');
          gsap.to(el, { x: dx * 0.18, y: dy * 0.25, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
        });
        el.addEventListener('pointerleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.25, ease: 'power3.out', overwrite: 'auto' }); });
      });
    }
  }

  function safe(fn) { try { return fn(); } catch (e) { console.error(e); } }

  [initMenu, initNavbar, initButtons, initCopy, initGallery, initTouchFolders].forEach(safe);

  if (animate) {
    try {
      gsap.registerPlugin(ScrollTrigger, Flip);
      var heroTl = buildHero();
      initSections();
      var seen = false;
      try { seen = sessionStorage.getItem('clayy-intro') === '1'; } catch (e) {}
      if (!seen && window.scrollY < 10 && !location.hash.replace('#beranda', '')) playIntro(function () { heroTl.play(); });
      else heroTl.play();
      addEventListener('load', function () { ScrollTrigger.refresh(); });
      if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    } catch (e) {
      console.error(e);
      ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
      gsap.globalTimeline.clear();
      gsap.set('main *', { clearProps: ALL });
      $$('.intro').forEach(function (n) { n.remove(); });
    }
  }
  root.classList.remove('intro-pending');
})();
  