// Terminal mode: browse the site with commands. All text is read from the page itself.
(function () {
  'use strict';

  var opener = document.getElementById('term-open');
  if (!opener || !window.HTMLDialogElement) return;

  var dialog = document.createElement('dialog');
  dialog.className = 'term';
  dialog.setAttribute('aria-label', 'Terminal');
  dialog.innerHTML =
    '<div class="term-bar"><span>himanshu@portfolio</span><button type="button" class="term-close" aria-label="Close terminal">&times;</button></div>' +
    '<div class="term-screen"><div class="term-out" role="log" aria-live="polite"></div>' +
    '<form class="term-form"><label for="term-input">$</label><input id="term-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300" aria-label="Command"></form></div>';
  document.body.appendChild(dialog);

  var $ = function (s) { return dialog.querySelector(s); };
  var out = $('.term-out'), input = $('input'), screen = $('.term-screen');
  var history = [], at = 0;

  function all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
  // Text of an element without screen-reader notes.
  function text(el) {
    if (!el) return '';
    var copy = el.cloneNode(true);
    all('.sr', copy).forEach(function (n) { n.remove(); });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  // Output is always added as text, never as HTML.
  function print(line, kind) {
    var p = document.createElement('p');
    if (kind) p.className = 'term-' + kind;
    p.textContent = line;
    out.appendChild(p);
    screen.scrollTop = screen.scrollHeight;
    return p;
  }
  function link(label, href) {
    var p = print('');
    var a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (href.indexOf('mailto:') !== 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    p.appendChild(a);
  }

  var URLS = {
    linkedin: '#contact a[href*="linkedin.com"]',
    github: '#contact a[href*="github.com"]',
    medium: '#contact a[href*="medium.com"]',
    resume: '#contact a[href$=".pdf"]'
  };
  function url(name) {
    var a = document.querySelector(URLS[name]);
    return a && a.href;
  }

  var COMMANDS = {
    help: ['list commands', function () {
      Object.keys(COMMANDS).forEach(function (name) {
        print(name.padEnd(16) + COMMANDS[name][0]);
      });
      print('Tab completes, arrow keys repeat, Esc closes.', 'dim');
    }],
    about: ['who is Himanshu', function () {
      all('#about p:not(.kicker)').forEach(function (p) { print(text(p)); });
    }],
    experience: ['work history', function () {
      all('#experience .timeline > li').forEach(function (li) {
        print(text(li.querySelector('h3')) + ' @ ' + text(li.querySelector('.org')), 'head');
        print(text(li.querySelector('.when')), 'dim');
      });
    }],
    projects: ['things built', function () {
      all('#project-grid article.project').forEach(function (card) {
        var a = card.querySelector('.project-links a');
        print(text(card.querySelector('h3')) + ': ' + text(card.querySelector('.project-sub')), 'head');
        if (a) link(a.href, a.href);
      });
    }],
    skills: ['tools and technologies', function () {
      all('#skills .skill-card').forEach(function (card) {
        print(text(card.querySelector('h3')), 'head');
        print(all('.chips li', card).map(text).join(', '));
      });
    }],
    education: ['degree', function () {
      all('#education .timeline > li').forEach(function (li) {
        print(text(li.querySelector('h3')), 'head');
        print(text(li.querySelector('.org')) + ', ' + text(li.querySelector('.when')));
      });
    }],
    certifications: ['credentials', function () {
      all('#certifications .cert').forEach(function (card) {
        print(text(card.querySelector('h3')), 'head');
        print(all('.cert-dates span', card).map(text).join(', '));
        link('Verify credential', card.querySelector('.cert-foot a').href);
      });
    }],
    writing: ['articles', function () {
      all('#writing .post-link').slice(0, 8).forEach(function (a) { link(text(a), a.href); });
      link('All articles on Medium', url('medium'));
    }],
    contact: ['ways to reach him', function () {
      ['linkedin', 'github', 'medium'].forEach(function (name) { link(name + ': ' + url(name), url(name)); });
      var mail = document.getElementById('email-btn');
      if (mail && mail.href.indexOf('mailto:') === 0) link('email', mail.href);
    }],
    resume: ['open the résumé', function () { link('Himanshu-Sharma-Resume.pdf', url('resume')); }],
    ask: ['ask a question: ask <question>', function (question) {
      if (!question) return print('Usage: ask where did he study', 'dim');
      if (!window.askAbout) return print('Questions are not available right now.', 'dim');
      var waiting = print('…', 'dim');
      window.askAbout(question).then(function (answer) {
        waiting.className = '';
        waiting.textContent = answer;
        screen.scrollTop = screen.scrollHeight;
      });
    }],
    theme: ['switch light or dark', function () {
      document.getElementById('theme-toggle').click();
      print('Theme switched.', 'dim');
    }],
    clear: ['clear the screen', function () { out.textContent = ''; }],
    exit: ['back to the page', function () { dialog.close(); }]
  };

  function run(line) {
    print('$ ' + line, 'cmd');
    var space = line.indexOf(' ');
    var name = (space < 0 ? line : line.slice(0, space)).toLowerCase();
    var rest = space < 0 ? '' : line.slice(space + 1).trim();
    if (Object.prototype.hasOwnProperty.call(COMMANDS, name)) COMMANDS[name][1](rest);
    else print('Command not found. Type help to see the list.', 'dim');
  }

  function show() {
    if (dialog.open) return;
    if (!out.firstChild) print('Welcome. Type help to see what you can do.', 'dim');
    dialog.showModal();
    input.focus();
  }

  opener.hidden = false;
  opener.addEventListener('click', show);
  $('.term-close').addEventListener('click', function () { dialog.close(); });
  screen.addEventListener('click', function () {
    if (!String(window.getSelection())) input.focus();
  });
  // The backtick key opens the terminal, unless the visitor is typing somewhere.
  document.addEventListener('keydown', function (e) {
    if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    e.preventDefault();
    show();
  });
  $('.term-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var line = input.value.trim();
    if (!line) return;
    input.value = '';
    history.push(line);
    at = history.length;
    run(line);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.min(Math.max(at + (e.key === 'ArrowUp' ? -1 : 1), 0), history.length);
      input.value = history[at] || '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
      var found = Object.keys(COMMANDS).filter(function (n) { return n.indexOf(input.value.toLowerCase()) === 0; });
      if (!found.length || found[0] === input.value) return;
      e.preventDefault();
      if (found.length === 1) input.value = found[0];
      else print(found.join('  '), 'dim');
    }
  });
})();
