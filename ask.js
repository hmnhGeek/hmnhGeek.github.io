/* "Ask about me" chat. Prepared answers work on their own; other questions go to the Worker. */
(function () {
  var ENDPOINT = 'https://ask-about-me.hmnhgeek.workers.dev'; // set to the deployed Worker URL, see worker/README.md

  var UNKNOWN = "I don't have an answer for that, please use the Contact section.";
  var SUGGESTED = ['current', 'skills', 'projects', 'contact'];
  var answers = [];
  var root = document.createElement('div');
  root.className = 'ask';
  root.innerHTML =
    '<div class="ask-panel" id="ask-panel" role="dialog" aria-label="Ask about Himanshu" hidden>' +
      '<div class="ask-head"><strong>Ask about me</strong>' +
        '<button type="button" class="ask-close" aria-label="Close">&times;</button></div>' +
      '<div class="ask-log" role="log" aria-live="polite"></div>' +
      '<div class="ask-suggest"></div>' +
      '<form class="ask-form"><input type="text" maxlength="300" aria-label="Your question" placeholder="Ask a question">' +
        '<button type="submit">Ask</button></form>' +
    '</div>' +
    '<button type="button" class="ask-toggle" aria-expanded="false" aria-controls="ask-panel">Ask about me</button>';
  document.body.appendChild(root);

  function $(s) { return root.querySelector(s); }
  var panel = $('.ask-panel'), toggle = $('.ask-toggle'), log = $('.ask-log'), input = $('input'), send = $('.ask-form button');

  function say(text, who) {
    var p = document.createElement('p');
    p.className = 'ask-msg ask-' + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  function open(state) {
    panel.hidden = !state;
    toggle.setAttribute('aria-expanded', String(state));
    if (state) input.focus();
  }

  function textFor(id) {
    var found = answers.filter(function (x) { return x.id === id; })[0];
    return found ? found.a : UNKNOWN;
  }

  // Keyword matching, used when the Worker is not set or not reachable.
  function match(question) {
    var words = question.toLowerCase().split(/[^a-z]+/);
    var best = null, score = 0;
    answers.forEach(function (item) {
      var s = item.k.filter(function (k) { return words.indexOf(k) > -1; }).length;
      if (s > score) { best = item; score = s; }
    });
    return best ? best.a : UNKNOWN;
  }

  // Shows typing dots; returns a function that swaps them for the answer.
  function typing() {
    var bubble = say('', 'bot');
    bubble.classList.add('ask-typing');
    bubble.setAttribute('aria-label', 'Typing');
    bubble.innerHTML = '<i></i><i></i><i></i>';
    var since = Date.now();
    send.disabled = true;
    return function (text) {
      // Keep the dots up long enough not to flicker.
      setTimeout(function () {
        bubble.classList.remove('ask-typing');
        bubble.removeAttribute('aria-label');
        bubble.textContent = text;
        send.disabled = false;
        log.scrollTop = log.scrollHeight;
      }, Math.max(450 - (Date.now() - since), 0));
    };
  }

  // Finds the answer to a question. Also used by the terminal.
  function resolve(question) {
    var exact = answers.filter(function (i) { return i.q === question; })[0];
    if (exact) return Promise.resolve(exact.a);
    if (!ENDPOINT) return Promise.resolve(match(question));

    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 15000);
    return fetch(ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question }), signal: abort.signal
    }).then(function (res) {
      if (res.status === 429) return null;
      if (!res.ok) throw new Error(res.status);
      return res.json();
    }).then(function (data) {
      // Only text from answers.json is ever shown.
      return data ? textFor(data.id) : 'That\u2019s a lot of questions. Please wait a minute and try again.';
    }).catch(function () {
      return match(question);
    }).then(function (text) {
      clearTimeout(timer);
      return text;
    });
  }
  window.askAbout = resolve;

  function answer(question) {
    if (send.disabled) return;
    say(question, 'you');
    var done = typing();
    resolve(question).then(done);
  }

  fetch('answers.json').then(function (res) { return res.json(); }).then(function (data) {
    answers = data;
    SUGGESTED.forEach(function (id) {
      var item = answers.filter(function (x) { return x.id === id; })[0];
      if (!item) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = item.q;
      b.addEventListener('click', function () { answer(item.q); });
      $('.ask-suggest').appendChild(b);
    });
  }).catch(function () {});

  toggle.addEventListener('click', function () { open(panel.hidden); });
  $('.ask-close').addEventListener('click', function () { open(false); toggle.focus(); });
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { open(false); toggle.focus(); }
  });
  $('.ask-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var question = input.value.trim();
    if (!question || send.disabled) return;
    input.value = '';
    answer(question);
  });
})();
