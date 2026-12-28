'use strict';
/**
 * g1-practice-test: build and score Ontario G1-style practice tests from an original
 * bank of 120 questions (60 road signs, 60 rules of the road).
 */
const bank = require('./bank.js');
const data = require('./questions.json');

const SIGNS = data.signs;

/** Sign drawing (SVG markup) for a sign id, or '' if unknown. */
function signSvg(id, size) {
  const s = SIGNS[id];
  if (!s) return '';
  const px = size || 120;
  return s.svg.replace('width="120" height="120"', 'width="' + px + '" height="' + px + '"');
}

/** Look up one question by id. */
function getQuestion(id) {
  return bank.QUESTIONS.find(q => q.id === id) || null;
}

/** Filter the bank: { section: 'signs'|'rules', topic }. */
function listQuestions(filter) {
  filter = filter || {};
  return bank.QUESTIONS.filter(q => (!filter.section || q.section === filter.section) && (!filter.topic || q.topic === filter.topic));
}

/**
 * Score answers given as { questionId: chosenIndex } or an array aligned with the set.
 * Returns section scores, pass/fail against the 80% mark, weak topics and misses.
 */
function scoreAnswers(set, answers, passMark) {
  const arr = Array.isArray(answers) ? answers : set.map(q => (answers && answers[q.id] != null ? answers[q.id] : null));
  return bank.scoreSet(set, arr, passMark);
}

/** Plain-text report of a score result. */
function formatResult(result) {
  const lines = [];
  const row = (label, s) => { if (s.total) lines.push(label.padEnd(20) + (s.correct + ' / ' + s.total).padEnd(10) + s.percent + '%  ' + (s.atPassMark ? 'at or above 80%' : 'below 80%')); };
  row('Road signs', result.sections.signs);
  row('Rules of the road', result.sections.rules);
  lines.push('Total'.padEnd(20) + (result.correct + ' / ' + result.total).padEnd(10) + result.percent + '%  ' + (result.passed ? 'PASS (80% mark)' : 'BELOW 80%'));
  if (result.weakTopics.length) {
    lines.push('', 'Topics to review:');
    for (const t of result.weakTopics) lines.push('  - ' + t.topic + ': ' + t.correct + ' / ' + t.total);
  }
  return lines.join('\n');
}

module.exports = {
  QUESTIONS: bank.QUESTIONS,
  PASS_MARK: bank.PASS_MARK,
  SIGNS,
  buildSet: bank.buildSet,
  scoreSet: bank.scoreSet,
  scoreAnswers,
  shuffleChoices: bank.shuffleChoices,
  topics: bank.topics,
  rng: bank.rng,
  signSvg,
  getQuestion,
  listQuestions,
  formatResult
};
