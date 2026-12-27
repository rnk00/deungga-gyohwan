import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addGiveHours,
  balanceGiveHours,
  cutGiveHours,
  formatItemTime,
  maxGiveCount,
  totalHours,
} from '../js/time.js';

const goal = (hours, daily = false) => ({ name: '목표', hours, daily });
const gives = (...hours) => hours.map((h, index) => ({ name: `포기 ${index}`, hours: h }));
const hoursOf = (items) => items.map((item) => item.hours);

test('매일 1시간은 일주일에 7시간', () => {
  assert.equal(totalHours([goal(1, true), goal(3)]), 10);
});

test('매일 나눌 수 있으면 하루, 아니면 주 단위로 씀', () => {
  assert.equal(formatItemTime(goal(7)), '하루 1시간');
  assert.equal(formatItemTime(goal(3.5)), '하루 30분');
  assert.equal(formatItemTime(goal(5)), '주 5시간');
  assert.equal(formatItemTime(goal(0.5)), '주 30분');
});

test('되도록 1시간 단위로 나눔', () => {
  assert.deepEqual(hoursOf(balanceGiveHours([goal(10)], gives(1, 1, 1))), [4, 3, 3]);
});

test('이미 맞으면 직접 고른 시간을 바꾸지 않음', () => {
  assert.deepEqual(hoursOf(balanceGiveHours([goal(10)], gives(8.5, 1.5))), [8.5, 1.5]);
});

test('목표 시간이 짧으면 30분씩 나눌 수 있는 만큼만 남김', () => {
  assert.equal(maxGiveCount([goal(1)]), 2);
  assert.deepEqual(hoursOf(balanceGiveHours([goal(1)], gives(1, 1, 1))), [0.5, 0.5]);
});

test('시간을 옮겨도 합은 그대로', () => {
  assert.deepEqual(hoursOf(addGiveHours(gives(2, 5, 3), 0)), [2.5, 4.5, 3]);
  assert.deepEqual(hoursOf(cutGiveHours(gives(2, 5, 3), 1)), [2.5, 4.5, 3]);
});

test('30분보다 줄일 수 없음', () => {
  assert.deepEqual(hoursOf(cutGiveHours(gives(0.5, 5), 0)), [0.5, 5]);
  assert.deepEqual(hoursOf(addGiveHours(gives(5, 0.5), 0)), [5, 0.5]);
});

test('어떤 조합이든 양쪽 시간이 같음', () => {
  const randomHours = (max) => Math.ceil(Math.random() * max * 2) / 2;
  for (let round = 0; round < 20000; round++) {
    const goals = Array.from({ length: 1 + (round % 3) }, (_, index) =>
      index % 2 ? goal(randomHours(12), true) : goal(randomHours(40)),
    );
    const before = gives(...Array.from({ length: 1 + (round % 6) }, () => randomHours(40)));
    const after = balanceGiveHours(goals, before);
    assert.equal(totalHours(after), totalHours(goals));
    assert.ok(after.every((give) => give.hours >= 0.5 && give.hours % 0.5 === 0));
  }
});
