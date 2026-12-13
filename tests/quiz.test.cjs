const assert = require('node:assert/strict');
const test = require('node:test');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const source = readFileSync(require.resolve('../quiz.js'), 'utf8');

function loadQuiz(random = Math.random) {
  const context = { Math: Object.assign(Object.create(Math), { random }) };
  vm.runInNewContext(source, context);
  return context.Quiz;
}

function local(value) {
  return JSON.parse(JSON.stringify(value));
}

test('the bank has 48 distinct questions and one choice per house', () => {
  const { bank } = loadQuiz();
  assert.equal(bank.length, 48);
  assert.equal(new Set(bank.map(({ text }) => text)).size, 48);

  for (const { text, options } of local(bank)) {
    assert(text.includes('¿'));
    assert.deepEqual(options.map(({ house }) => house), [0, 1, 2, 3]);
    assert.equal(new Set(options.map((option) => option.text)).size, 4);
    for (const option of options) {
      assert(option.text.length > 0 && option.text.length <= 70, option.text);
    }
  }
});

test('draw supplies two rounds of 12 plus replacements and shuffles choices independently', () => {
  let state = 0x484f4757;
  const { bank, draw } = loadQuiz(() => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  });
  const original = local(bank);
  const expected = new Map(original.map((entry) => [entry.text, entry.options]));
  const selectedQuestions = new Set();
  const choiceOrders = new Map();
  const firstQuestions = new Set();

  for (let run = 0; run < 50; run++) {
    const deck = local(draw());
    assert.equal(new Set(deck.map(q => q.text)).size, 48);
    const questions = deck.slice(0, 24);
    assert.equal(questions.length, 24);
    assert.equal(new Set(questions.map(({ text }) => text)).size, 24);
    firstQuestions.add(questions[0].text);

    for (const { text, options } of questions) {
      selectedQuestions.add(text);
      const order = options.map(({ house }) => house).join('');
      if (!choiceOrders.has(text)) choiceOrders.set(text, new Set());
      choiceOrders.get(text).add(order);
      assert.deepEqual(options.sort((left, right) => left.house - right.house), expected.get(text));
    }
  }

  assert.equal(selectedQuestions.size, 48);
  assert(firstQuestions.size > 24);
  for (const orders of choiceOrders.values()) assert(orders.size > 1);
  assert.deepEqual(local(bank), original);

  const result = draw();
  result[0].text = '';
  result[0].options[0].text = '';
  assert.deepEqual(local(bank), original);
});

test('draw covers the valid random-number boundaries', () => {
  const smallest = loadQuiz(() => 0);
  const largest = loadQuiz(() => 1 - Number.EPSILON);
  const first = local(largest.draw());
  const rotated = local(smallest.draw());

  assert.deepEqual(first, local(largest.bank));
  assert.deepEqual(rotated.map(({ text }) => text),
    local(smallest.bank.slice(1).concat(smallest.bank[0])).map(({ text }) => text));
  assert.deepEqual(rotated[0].options.map(({ house }) => house), [1, 2, 3, 0]);
});

test('a replay prioritises unseen questions, even with swaps', () => {
  const {draw, roundSize} = loadQuiz();
  assert.equal(roundSize, 12);
  for (const n of [12, 24, 27, 38, 48]) {
    const seen = new Set(draw().slice(0, n).map(q => q.text));
    const next = draw(seen);
    assert.equal(next.length, 48);
    next.forEach((q,i) => assert.equal(seen.has(q.text), i >= 48 - n));
  }
});

test('all 455 short results sum to 100.00% with the right precision', () => {
  const {percentages} = loadQuiz();
  let tested = 0;
  for (let a = 0; a <= 12; a++) {
    for (let b = 0; b <= 12-a; b++) {
      for (let c = 0; c <= 12-a-b; c++) {
        const votes = [a,b,c,12-a-b-c];
        const units = local(percentages(votes));
        assert.equal(units.reduce((sum,n) => sum+n, 0), 10000);
        units.forEach((u,i) => assert(Math.abs(u - votes[i]*10000/12) < 1));
        tested++;
      }
    }
  }
  assert.equal(tested, 455);
  assert.deepEqual(local(percentages([3,3,3,3])), [2500,2500,2500,2500]);
  assert.deepEqual(local(percentages([1,2,3,6])), [833,1667,2500,5000]);
  assert.throws(() => percentages([1,1,1,1]));
});

test('all 2,925 distributions sum to 100.00% and use stable largest remainders', () => {
  const { percentages } = loadQuiz();
  let tested = 0;

  for (let first = 0; first <= 24; first++) {
    for (let second = 0; second <= 24 - first; second++) {
      for (let third = 0; third <= 24 - first - second; third++) {
        const votes = [first, second, third, 24 - first - second - third];
        const units = local(percentages(votes));
        assert.equal(units.length, 4);
        assert.equal(units.reduce((sum, value) => sum + value, 0), 10000);
        tested++;

        // 10,000 / 24 reduces to 1,250 / 3. Its fractional parts are
        // 2/3 and 1/3 occur when the vote count leaves remainders 1 and 2.
        const floors = votes.map((count) => Math.floor(count * 1250 / 3));
        const priority = [1, 2, 0].flatMap((remainder) => (
          votes.flatMap((count, house) => count % 3 === remainder ? [house] : [])
        ));
        const available = 10000 - floors.reduce((sum, value) => sum + value, 0);
        for (const [house, floor] of floors.entries()) {
          assert.equal(units[house], floor + Number(priority.indexOf(house) < available));
          if (votes[house] === 0) assert.equal(units[house], 0);
          for (const [other, count] of votes.entries()) {
            if (votes[house] > count) assert(units[house] > units[other]);
          }
        }
      }
    }
  }

  assert.equal(tested, 2925);
  assert.deepEqual(local(percentages([6, 6, 6, 6])), [2500, 2500, 2500, 2500]);
  assert.deepEqual(local(percentages([1, 1, 1, 21])), [417, 417, 416, 8750]);
});
