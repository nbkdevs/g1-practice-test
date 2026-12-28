/* G1 Practice Test web app. Needs signs.js and bank.js loaded first. */
(function () {
  'use strict';
  const B = G1Bank, S = G1Signs;
  const KEYS = ['A', 'B', 'C', 'D'];
  const STORE = 'g1-practice-test-history-v1';
  const app = document.getElementById('app');
  let state = null; // {mode, set, answers, i, locked, seed}

  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const history = () => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; } };
  const saveHistory = (h) => { try { localStorage.setItem(STORE, JSON.stringify(h.slice(-20))); } catch {} };
  const sectionName = (s) => s === 'signs' ? 'Road signs' : 'Rules of the road';

  function home() {
    state = null;
    const h = history();
    const signs = B.bySection('signs').length, rules = B.bySection('rules').length;
    app.innerHTML = '<div class="card">' +
      '<h2>Practise the Ontario G1 knowledge test</h2>' +
      '<p class="muted">Each full test has 40 questions: 20 on road signs and 20 on the rules of the road. You see the right answer and a short explanation after every question, then your score for each section next to the 80% mark.</p>' +
      '<div class="modes" id="modes">' +
      '<button class="mode sel" data-mode="full"><b>Full practice test</b><span>40 questions, 20 signs + 20 rules</span></button>' +
      '<button class="mode" data-mode="signs"><b>Road signs only</b><span>20 sign questions with drawings</span></button>' +
      '<button class="mode" data-mode="rules"><b>Rules only</b><span>20 rules of the road questions</span></button>' +
      '</div>' +
      '<div class="row" style="margin-top:16px"><button class="btn primary" id="start">Start test</button>' +
      '<span class="small muted">Bank: ' + signs + ' sign questions and ' + rules + ' rules questions, all original.</span></div>' +
      '</div>' +
      (h.length ? '<div class="card"><h3 style="margin-top:0">Your recent results</h3><table><tr><th>Date</th><th>Mode</th><th>Signs</th><th>Rules</th><th>Total</th></tr>' +
        h.slice().reverse().slice(0, 8).map(r => '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.mode) + '</td><td>' + (r.signs || '–') + '</td><td>' + (r.rules || '–') + '</td><td>' + r.total + (r.passed ? ' <span class="ans-ok">✓</span>' : '') + '</td></tr>').join('') +
        '</table><div class="row" style="margin-top:10px"><button class="btn small" id="clear">Clear history</button></div></div>' : '') +
      '<p class="disclaimer">Study aid only. Not affiliated with, or endorsed by, the MTO, DriveTest or ServiceOntario. Questions and sign drawings are original.</p>';
    let mode = 'full';
    app.querySelectorAll('.mode').forEach(b => b.onclick = () => {
      mode = b.dataset.mode;
      app.querySelectorAll('.mode').forEach(x => x.classList.toggle('sel', x === b));
    });
    document.getElementById('start').onclick = () => start(mode);
    const c = document.getElementById('clear');
    if (c) c.onclick = () => { saveHistory([]); home(); };
  }

  function start(mode, seed) {
    const set = B.buildSet({ mode, seed });
    state = { mode, set, answers: new Array(set.length).fill(null), i: 0, locked: false };
    question();
  }

  function question() {
    const { set, i } = state;
    const q = set[i];
    const answered = state.answers[i] !== null;
    state.locked = answered;
    app.innerHTML = '<div class="card">' +
      '<div class="meta"><span>Question ' + (i + 1) + ' of ' + set.length + '</span><span class="tag ' + (q.section === 'rules' ? 'rules' : '') + '">' + sectionName(q.section) + ' · ' + esc(q.topic) + '</span></div>' +
      '<div class="progress"><i style="width:' + ((i + (answered ? 1 : 0)) / set.length * 100) + '%"></i></div>' +
      (q.sign ? '<div class="signbox">' + S.signSvg(q.sign, 150) + '</div>' : '') +
      '<div class="prompt">' + esc(q.prompt) + '</div>' +
      '<div class="choices" id="choices">' + q.choices.map((c, k) => '<button class="choice" data-k="' + k + '"><span class="k">' + KEYS[k] + '</span><span>' + esc(c) + '</span></button>').join('') + '</div>' +
      '<div id="fb"></div>' +
      '<div class="nav"><button class="btn" id="quit">End test</button><div class="row"><span class="kbd">Keys: A–D to answer, Enter for next</span><button class="btn primary hidden" id="next">' + (i + 1 === set.length ? 'See results' : 'Next question') + '</button></div></div>' +
      '</div>';
    app.querySelectorAll('.choice').forEach(b => b.onclick = () => choose(+b.dataset.k));
    document.getElementById('quit').onclick = () => { if (confirm('End this test? Your answers so far will not be scored.')) home(); };
    document.getElementById('next').onclick = next;
    if (answered) reveal();
  }

  function choose(k) {
    if (state.locked) return;
    state.answers[state.i] = k;
    state.locked = true;
    reveal();
  }

  function reveal() {
    const q = state.set[state.i];
    const k = state.answers[state.i];
    const ok = k === q.answer;
    app.querySelectorAll('.choice').forEach(b => {
      const j = +b.dataset.k;
      b.disabled = true;
      if (j === q.answer) b.classList.add('correct');
      else if (j === k) b.classList.add('wrong');
    });
    document.getElementById('fb').innerHTML = '<div class="explain ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? 'Correct' : 'Not quite. The answer is ' + KEYS[q.answer] + ': ' + esc(q.choices[q.answer])) + '</b>' + esc(q.explanation) + '</div>';
    const n = document.getElementById('next');
    n.classList.remove('hidden');
    n.focus();
    document.querySelector('.progress>i').style.width = ((state.i + 1) / state.set.length * 100) + '%';
  }

  function next() {
    if (!state.locked) return;
    if (state.i + 1 < state.set.length) { state.i++; question(); window.scrollTo(0, 0); }
    else results();
  }

  function bar(label, s) {
    if (!s.total) return '';
    const low = !s.atPassMark;
    return '<div class="score"><div class="lbl"><span>' + label + '</span><span>' + s.correct + ' / ' + s.total + ' · ' + s.percent + '%</span></div>' +
      '<div class="bar"><i class="' + (low ? 'low' : '') + '" style="width:' + s.percent + '%"></i><span class="mark" style="left:80%"></span></div>' +
      '<div class="small muted">' + (low ? 'Below 80%: ' + (s.needed - s.correct) + ' more correct needed to reach ' + s.needed + ' / ' + s.total : 'At or above 80%') + '</div></div>';
  }

  function results() {
    const r = B.scoreSet(state.set, state.answers);
    const h = history();
    const fmt = (s) => s.total ? s.correct + '/' + s.total : '';
    h.push({ date: new Date().toLocaleDateString('en-CA'), mode: state.mode === 'full' ? 'Full test' : state.mode === 'signs' ? 'Signs only' : 'Rules only', signs: fmt(r.sections.signs), rules: fmt(r.sections.rules), total: r.correct + '/' + r.total, passed: r.passed });
    saveHistory(h);
    const misses = r.misses.map(m => {
      const q = state.set[m.index];
      return '<div class="review"><div class="meta"><span>Question ' + (m.index + 1) + '</span><span class="tag ' + (q.section === 'rules' ? 'rules' : '') + '">' + esc(q.topic) + '</span></div>' +
        (q.sign ? '<div class="signbox">' + S.signSvg(q.sign, 100) + '</div>' : '') +
        '<p><b>' + esc(q.prompt) + '</b></p>' +
        '<p class="ans-bad">Your answer: ' + (m.chosen == null ? 'No answer' : KEYS[m.chosen] + '. ' + esc(q.choices[m.chosen])) + '</p>' +
        '<p class="ans-ok">Correct answer: ' + KEYS[q.answer] + '. ' + esc(q.choices[q.answer]) + '</p>' +
        '<p class="small">' + esc(q.explanation) + '</p></div>';
    }).join('');
    app.innerHTML = '<div class="card"><h2>Your results</h2>' +
      '<p><span class="verdict ' + (r.passed ? 'pass' : 'fail') + '">' + (r.passed ? 'At or above the 80% pass mark' : 'Below the 80% pass mark') + '</span></p>' +
      '<div class="scores">' + bar('Road signs', r.sections.signs) + bar('Rules of the road', r.sections.rules) + bar('Total', { correct: r.correct, total: r.total, percent: r.percent, atPassMark: r.passed, needed: r.needed }) + '</div>' +
      '<p class="small muted" style="margin-top:12px">The real knowledge test asks for a total of at least 80%. Section scores are shown so you can see which half needs work. If you retake within a year, you only redo the sections you did not pass.</p>' +
      (r.weakTopics.length ? '<h3>Topics to review</h3><table><tr><th>Topic</th><th>Section</th><th>Correct</th></tr>' + r.weakTopics.map(t => '<tr><td>' + esc(t.topic) + '</td><td>' + sectionName(t.section) + '</td><td>' + t.correct + ' / ' + t.total + '</td></tr>').join('') + '</table>' : '<p>No mistakes. Great work.</p>') +
      '<div class="row" style="margin-top:18px"><button class="btn primary" id="again">New test, fresh mix</button><button class="btn" id="retry" ' + (r.misses.length ? '' : 'disabled') + '>Retry missed questions</button><button class="btn" id="home">Home</button></div>' +
      '</div>' +
      (misses ? '<div class="card"><h3 style="margin-top:0">Review your ' + r.misses.length + ' missed question' + (r.misses.length > 1 ? 's' : '') + '</h3>' + misses + '</div>' : '') +
      '<p class="disclaimer">Study aid only. Not affiliated with, or endorsed by, the MTO, DriveTest or ServiceOntario.</p>';
    document.getElementById('again').onclick = () => start(state.mode);
    document.getElementById('home').onclick = home;
    document.getElementById('retry').onclick = () => {
      const missed = r.misses.map(m => state.set[m.index]);
      const rand = B.rng(Date.now() & 0xffffffff);
      state = { mode: state.mode, set: missed.map(q => B.shuffleChoices(q, rand)), answers: new Array(missed.length).fill(null), i: 0, locked: false };
      question();
    };
    window.scrollTo(0, 0);
  }

  document.addEventListener('keydown', (e) => {
    if (!state) return;
    const k = e.key.toUpperCase();
    if (KEYS.includes(k)) choose(KEYS.indexOf(k));
    else if (e.key >= '1' && e.key <= '4') choose(+e.key - 1);
    else if (e.key === 'Enter' && state.locked && document.getElementById('next')) { e.preventDefault(); next(); }
  });

  window.G1PracticeApp = { start, home, getState: () => state };
  home();
})();
