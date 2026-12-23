// Self-check: Leitner scheduling (3.3 bước 5 – ôn lại theo khoảng cách tăng dần).
import assert from 'node:assert/strict';
import { nextState, dueKeys, recordReview, loadReview } from '../src/lib/review.js';

const DAY = 86400000;
let s = nextState(undefined, true, 0);
assert.deepEqual([s.box, s.due], [1, 1 * DAY]);
s = nextState(s, true, DAY); // đúng hạn
assert.deepEqual([s.box, s.due], [2, 4 * DAY]);
s = nextState(s, false, DAY);
assert.deepEqual([s.box, s.due], [1, DAY]); // quên → về hộp 1, ôn ngay
const early = nextState({ box: 2, due: 10 * DAY, seen: 1 }, true, 0);
assert.deepEqual([early.box, early.due], [2, 10 * DAY]); // chưa đến hạn → giữ hộp
let top = { box: 5 };
assert.equal(nextState(top, true, 0).box, 5);

assert.deepEqual(dueKeys({ a: { due: 5 }, b: { due: 50 } }, 10), ['a']);

const mem = {
  v: null,
  getItem() {
    return this.v;
  },
  setItem(_, v) {
    this.v = v;
  },
};
recordReview('x', true, mem);
assert.equal(loadReview(mem).x.box, 1);
console.log('review.check ok');
