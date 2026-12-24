
    /* Tirai intro: hanya bila intro akan diputar */
    (function (d) {
      try {
        if (sessionStorage.getItem('clayy-intro') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.replace('#beranda', '')) return;
        d.classList.add('intro-pending');
        setTimeout(function () { d.classList.remove('intro-pending'); }, 2500);
      } catch (e) {}
    })(document.documentElement);
  