'use strict';
const test = require('node:test');
const assert = require('node:assert');
const g1 = require('../lib/index.js');

test('bank has 120 original questions, 60 per section, each with 4 choices and an explanation', () => {
  assert.equal(g1.QUESTIONS.length, 120);
  assert.equal(g1.listQuestions({ section: 'signs' }).length, 60);
  assert.equal(g1.listQuestions({ section: 'rules' }).length, 60);
  const ids = new Set();
  for (const q of g1.QUESTIONS) {
    assert.ok(!ids.has(q.id), 'duplicate id ' + q.id); ids.add(q.id);
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.answer >= 0 && q.answer <= 3);
    assert.ok(q.explanation.length > 20);
    if (q.section === 'signs') assert.ok(g1.SIGNS[q.sign], 'missing drawing for ' + q.id);
  }
});

test('full set has 40 questions: 20 signs then 20 rules, no repeats', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const set = g1.buildSet({ seed });
    assert.equal(set.length, 40);
    assert.equal(set.filter(q => q.section === 'signs').length, 20);
    assert.equal(set.filter(q => q.section === 'rules').length, 20);
    assert.equal(new Set(set.map(q => q.id)).size, 40);
  }
});

test('same seed gives the same set; choice shuffling keeps the correct answer text', () => {
  const a = g1.buildSet({ seed: 7 }), b = g1.buildSet({ seed: 7 });
  assert.deepEqual(a, b);
  for (const q of a) {
    const orig = g1.getQuestion(q.id);
    assert.equal(q.choices[q.answer], orig.choices[orig.answer]);
  }
});

test('signs-only and rules-only modes', () => {
  assert.ok(g1.buildSet({ mode: 'signs', seed: 1 }).every(q => q.section === 'signs'));
  assert.equal(g1.buildSet({ mode: 'rules', seed: 1 }).length, 20);
  assert.equal(g1.buildSet({ mode: 'rules', count: 10, seed: 1 }).length, 10);
});

test('scoring: all correct passes, section scores and 80% mark', () => {
  const set = g1.buildSet({ seed: 11 });
  const all = g1.scoreSet(set, set.map(q => q.answer));
  assert.equal(all.correct, 40); assert.equal(all.passed, true); assert.equal(all.needed, 32);
  // miss 4 signs and 4 rules => 32/40 = 80% passes overall, each section 16/20 = 80%
  let ms = 0, mr = 0;
  const ans = set.map(q => {
    if (q.section === 'signs' && ms < 4) { ms++; return (q.answer + 1) % 4; }
    if (q.section === 'rules' && mr < 4) { mr++; return (q.answer + 1) % 4; }
    return q.answer;
  });
  const r = g1.scoreSet(set, ans);
  assert.equal(r.correct, 32); assert.equal(r.passed, true);
  assert.equal(r.sections.signs.correct, 16); assert.equal(r.sections.rules.atPassMark, true);
  // one more miss drops below 80%
  const ans2 = ans.slice(); const i = ans2.findIndex((a, k) => a === set[k].answer); ans2[i] = null;
  const r2 = g1.scoreSet(set, ans2);
  assert.equal(r2.correct, 31); assert.equal(r2.passed, false); assert.equal(r2.misses.length, 9);
  assert.ok(r2.weakTopics.length >= 1);
});

test('scoreAnswers accepts an id map', () => {
  const set = g1.buildSet({ seed: 5 });
  const map = {}; set.forEach(q => { map[q.id] = q.answer; });
  assert.equal(g1.scoreAnswers(set, map).correct, 40);
});

test('signSvg returns sized SVG', () => {
  const svg = g1.signSvg('stop', 64);
  assert.match(svg, /^<svg/); assert.match(svg, /width="64"/);
  assert.equal(g1.signSvg('nope'), '');
});

test('formatResult prints sections and total', () => {
  const set = g1.buildSet({ seed: 2 });
  const txt = g1.formatResult(g1.scoreSet(set, set.map(q => q.answer)));
  assert.match(txt, /Road signs/); assert.match(txt, /PASS/);
});
