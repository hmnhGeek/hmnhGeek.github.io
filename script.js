(function () {
  'use strict';

  window.__siteReady = true;
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Theme toggle (persisted) */
  var themeBtn = document.getElementById('theme-toggle');
  function currentTheme() {
    return root.getAttribute('data-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* Mobile menu */
  var menuBtn = document.getElementById('menu-toggle');
  var links = document.getElementById('nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* Scroll progress and header state */
  var progress = document.getElementById('progress');
  var header = document.getElementById('header');
  var ticking = false;
  function onScroll() {
    var h = root.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.scrollY / h) * 100 : 0;
    if (progress) progress.style.width = p + '%';
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* Certification status and validity bar, from the dates on the card */
  document.querySelectorAll('.cert').forEach(function (card) {
    var from = Date.parse(card.getAttribute('data-issued'));
    var to = Date.parse(card.getAttribute('data-expires'));
    var done = Math.min(Math.max((Date.now() - from) / (to - from), 0), 1);
    var status = card.querySelector('.cert-status');
    card.style.setProperty('--elapsed', (done * 100).toFixed(1) + '%');
    status.textContent = Date.now() < to ? 'Active' : 'Expired';
    status.classList.toggle('expired', Date.now() >= to);
    status.hidden = false;
  });

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = Math.min((i % 5) * 60, 240) + 'ms';
      ro.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* Active nav link */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + en.target.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) so.observe(s); });
  }

  /* Project filters */
  var filterBar = document.getElementById('filters');
  if (filterBar) {
    var buttons = filterBar.querySelectorAll('.filter');
    /* The featured project also gets a regular card in the grid, so filters include it. */
    var featured = document.querySelector('#projects .project.featured');
    if (featured) {
      var copy = featured.cloneNode(true);
      copy.classList.remove('featured', 'reveal');
      var grid = document.getElementById('project-grid');
      grid.insertBefore(copy, grid.firstChild);
    }
    var cards = document.querySelectorAll('#project-grid .project');
    document.getElementById('demo-count').textContent = document.querySelectorAll('#project-grid [data-demo]').length;
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      buttons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      cards.forEach(function (c) {
        var show = f === 'all' || (f === 'demo' ? c.hasAttribute('data-demo') : c.getAttribute('data-cat') === f);
        c.hidden = !show;
        c.classList.remove('pop');
        if (show && !reduceMotion) {
          void c.offsetWidth;
          c.classList.add('pop');
        }
        /* Cards that were never scrolled into view must not stay invisible. */
        if (show) c.classList.add('in');
      });
    });
  }

  /* Show more articles */
  var postGrid = document.getElementById('post-grid');
  var postsToggle = document.getElementById('posts-toggle');
  if (postGrid && postsToggle) {
    postsToggle.hidden = false;
    var total = postGrid.querySelectorAll('.post').length;
    postsToggle.addEventListener('click', function () {
      var open = postGrid.classList.toggle('open');
      postsToggle.setAttribute('aria-expanded', String(open));
      postsToggle.textContent = open ? 'Show fewer articles' : 'Show all ' + total + ' articles';
      if (open) {
        postGrid.querySelectorAll('.post.extra').forEach(function (c) { c.classList.add('in'); });
      }
    });
  }

  /* Pointer spotlight on cards and hero (fine pointers only) */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var spotEls = document.querySelectorAll('.card, .project, .skill-card');
    spotEls.forEach(function (el) { el.classList.add('spot'); });
    document.addEventListener('pointermove', function (e) {
      var t = e.target.closest ? e.target.closest('.spot') : null;
      if (t) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        t.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
    }, { passive: true });
    var hero = document.querySelector('.hero');
    if (hero) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--hx', (e.clientX - r.left) + 'px');
        hero.style.setProperty('--hy', (e.clientY - r.top) + 'px');
      }, { passive: true });
    }
  }

  /* Email address, assembled in the browser so it is not in the page source as plain text */
  var emailBtn = document.getElementById('email-btn');
  if (emailBtn) {
    var addr = emailBtn.getAttribute('data-r').split('').reverse().join('');
    var mail = 'mailto:' + addr + '?subject=' + encodeURIComponent('Hello Himanshu');
    emailBtn.setAttribute('href', mail);
    emailBtn.removeAttribute('data-r');

    /* Fallback for visitors without a mail app or who use webmail: copy the address */
    var help = document.getElementById('email-help');
    var copyBtn = document.getElementById('email-copy');
    var copied = document.getElementById('email-copied');
    if (help && copyBtn) {
      var timer;
      var done = function (ok) {
        copyBtn.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
        if (copied) copied.textContent = ok ? 'Email address copied to the clipboard' : 'Could not copy automatically';
        clearTimeout(timer);
        timer = setTimeout(function () { copyBtn.textContent = 'Copy address'; if (copied) copied.textContent = ''; }, 2500);
      };
      var legacyCopy = function () {
        var ta = document.createElement('textarea');
        ta.value = addr; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done(ok);
      };
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(addr).then(function () { done(true); }, legacyCopy);
        } else { legacyCopy(); }
      });
      help.hidden = false;
    }
  }

  /* Count-up stats */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var start = null, dur = 1200;
    function step(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + (t === 1 ? suffix : '');
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* Rotating hero phrase */
  var rot = document.getElementById('rotator');
  if (rot && !reduceMotion) {
    var phrases = [
      'reliable backend systems',
      'scalable web applications',
      'cloud-ready services on Azure',
      'software with agentic AI'
    ];
    var idx = 0;
    setInterval(function () {
      rot.classList.add('swap');
      setTimeout(function () {
        idx = (idx + 1) % phrases.length;
        rot.textContent = phrases[idx];
        rot.classList.remove('swap');
      }, 350);
    }, 3200);
  }
})();
