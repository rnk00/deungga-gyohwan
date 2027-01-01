import assert from 'node:assert/strict';
import test from 'node:test';
import { browserPlace, visitSource } from '../js/browser.js';
import { SLOT_MS, readItems } from '../worker/counts.js';
import { judgeStatus } from '../worker/status.js';
import { buildSummary, loadTimes, periodRange } from '../worker/summary.js';

const korea = (text) => Date.parse(`${text}+09:00`);
const slotOf = (text) => korea(text) / SLOT_MS;
const row = (name, detail, total, people = total) => ({ name, detail, total, people });

test('오늘은 한국 시간 자정부터고, 어제 같은 시각까지와 비교함', () => {
  const range = periodRange(1, korea('2026-12-30T00:10:00'));
  assert.equal(range.from, slotOf('2026-12-30T00:00:00'));
  assert.equal(range.to, slotOf('2026-12-30T00:00:00'));
  assert.equal(range.previousFrom, slotOf('2026-12-29T00:00:00'));
  assert.equal(range.previousTo, slotOf('2026-12-29T00:00:00'));
  assert.equal(periodRange(1, korea('2026-12-29T23:59:00')).from, slotOf('2026-12-29T00:00:00'));
  assert.equal(periodRange(7, korea('2026-12-30T12:00:00')).from, slotOf('2026-12-24T00:00:00'));
});

test('정해 둔 것만 받고 적은 내용은 받지 않음', () => {
  const items = (value) => readItems(JSON.stringify(value));
  assert.deepEqual(items([{ name: 'save', detail: 'ios', isFirst: true }]), [{ name: 'save', detail: 'ios', people: 1 }]);
  assert.ok(items([{ name: 'app', detail: 'linkedin' }, { name: 'from', detail: 'linkedin' }]));
  assert.equal(items([{ name: 'goal', detail: '토익 900' }]), null);
  assert.equal(items([{ name: 'toString', detail: 'ios' }]), null);
  assert.equal(items([{ name: 'error', detail: 'TypeError 토익 900' }]), null);
  assert.equal(items([]), null);
  assert.equal(items(Array(11).fill({ name: 'save', detail: 'ios' })), null);
  assert.equal(readItems('{'), null);
});

test('보통과 느린 편 속도를 구함', () => {
  const rows = [row('load', 'app:500', 90), row('load', 'app:1000', 5), row('load', 'app:4000', 5), row('load', 'intro:9000', 9)];
  assert.deepEqual(loadTimes(rows, 'app'), { count: 100, p50: 500, p95: 1000 });
  assert.deepEqual(loadTimes([], 'app'), { count: 0, p50: null, p95: null });
});

test('적게 열렸을 때는 오류 비율로 문제라고 하지 않음', () => {
  assert.equal(judgeStatus({ recent: [row('app', 'ios', 5), row('error', 'x', 1)], written: 0 }).level, 'good');
  assert.equal(judgeStatus({ recent: [row('app', 'ios', 50), row('error', 'x', 1)], written: 0 }).level, 'warning');
  assert.equal(judgeStatus({ recent: [row('app', 'ios', 50), row('error', 'x', 5)], written: 0 }).level, 'problem');
  assert.equal(judgeStatus({ recent: [], written: 100001 }).level, 'problem');
});

test('모으기 전은 0이 아니라 없음으로 두고 비교하지 않음', () => {
  const now = korea('2026-12-30T12:00:00');
  const summary = buildSummary({
    days: 7, now, range: periodRange(7, now), current: [], previous: [], recent: [], trend: [], errors: [],
    first: slotOf('2026-12-29T10:00:00'), written: 0,
  });
  assert.deepEqual(summary.trend.map(({ save }) => save), [null, null, null, null, null, 0, 0]);
  assert.equal(summary.previous, null);
});

test('여는 곳과 들어온 곳을 나눔', () => {
  assert.equal(browserPlace('iPhone KAKAOTALK/25', true), 'kakao');
  assert.equal(browserPlace('Windows NT 10.0', false), 'desktop');
  assert.equal(visitSource('https://l.instagram.com/', 'ios', 'https://a.com'), 'instagram');
  assert.equal(visitSource('https://fakekakao.com/', 'ios', 'https://a.com'), 'other');
  assert.equal(browserPlace('iPhone [LinkedInApp]/9.30', true), 'linkedin');
  for (const referrer of ['https://www.linkedin.com/', 'https://lnkd.in/abc', 'android-app://com.linkedin.android/']) {
    assert.equal(visitSource(referrer, 'ios', 'https://a.com'), 'linkedin');
  }
  assert.equal(visitSource('https://notlinkedin.com/', 'ios', 'https://a.com'), 'other');
  assert.equal(visitSource('', 'kakao', 'https://a.com'), 'kakao');
  assert.equal(visitSource('', 'ios', 'https://a.com'), 'direct');
});
