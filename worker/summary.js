// 저장된 횟수를 운영자 페이지에 보여 줄 숫자로 바꾸기. 날짜는 한국 시간으로 자름
import { SLOT_MS } from './counts.js';
import { judgeStatus } from './status.js';

export const PERIODS = { today: 1, week: 7, month: 30 };

const SLOTS_PER_HOUR = 2;
const SLOTS_PER_DAY = 48;
const KOREA_OFFSET = 9 * SLOTS_PER_HOUR;
const KEEP_DAYS = 61;
const STEPS = ['intro', 'app', 'goal', 'complete', 'save'];

const koreanDay = (slot) => Math.floor((slot + KOREA_OFFSET) / SLOTS_PER_DAY);
const dayStart = (day) => day * SLOTS_PER_DAY - KOREA_OFFSET;

// 앞 기간은 같은 길이만큼 앞이고, 끝나는 시각도 지금과 같은 시각까지로 맞춤
export function periodRange(days, now) {
  const to = Math.floor(now / SLOT_MS);
  const from = dayStart(koreanDay(to) - days + 1);
  const shift = days * SLOTS_PER_DAY;
  return { from, to, previousFrom: from - shift, previousTo: to - shift };
}

export async function loadSummary(db, days, now) {
  const range = periodRange(days, now);
  const lastDay = range.to - SLOTS_PER_DAY + 1;
  const limitStart = Math.floor(range.to / SLOTS_PER_DAY) * SLOTS_PER_DAY;
  const grouped = 'SELECT name, detail, SUM(total) AS total, SUM(people) AS people FROM counts WHERE slot BETWEEN ? AND ? GROUP BY name, detail';
  const bucket = days === 1 ? `slot / ${SLOTS_PER_HOUR}` : `(slot + ${KOREA_OFFSET}) / ${SLOTS_PER_DAY}`;
  const results = await db.batch([
    db.prepare('DELETE FROM counts WHERE slot < ?').bind(dayStart(koreanDay(range.to) - KEEP_DAYS)),
    db.prepare(grouped).bind(range.from, range.to),
    db.prepare(grouped).bind(range.previousFrom, range.previousTo),
    db.prepare(grouped).bind(lastDay, range.to),
    db.prepare(`SELECT ${bucket} AS bucket, name, SUM(people) AS people FROM counts WHERE slot BETWEEN ? AND ? AND name IN ('app', 'save') GROUP BY 1, 2`).bind(range.from, range.to),
    db.prepare("SELECT detail, SUM(total) AS total, MAX(slot) AS last FROM counts WHERE slot BETWEEN ? AND ? AND name = 'error' GROUP BY detail ORDER BY last DESC, total DESC LIMIT 20").bind(range.from, range.to),
    db.prepare('SELECT MIN(slot) AS first FROM counts'),
    db.prepare('SELECT COALESCE(SUM(total), 0) AS total FROM counts WHERE slot >= ?').bind(limitStart),
  ]);
  const [, current, previous, recent, trend, errors, [{ first }], [{ total: written }]] = results.map((result) => result.results);
  return buildSummary({ days, now, range, current, previous, recent, trend, errors, first, written });
}

export function buildSummary({ days, now, range, current, previous, recent, trend, errors, first, written }) {
  // 모으기 시작한 때가 앞 기간의 시작보다 뒤면 비교가 맞지 않아서 비교하지 않음
  const canCompare = first !== null && first <= range.previousFrom;
  return {
    now,
    days,
    since: first === null ? null : first * SLOT_MS,
    status: judgeStatus({ recent, written }),
    numbers: pickNumbers(current),
    previous: canCompare ? pickNumbers(previous) : null,
    trend: buildTrend(trend, { days, range, first }),
    steps: STEPS.map((name) => ({ name, people: sumOf(current, name, 'people') })),
    places: listDetails(current, 'app').map(({ detail, people }) => ({
      detail,
      app: people,
      save: current.find((row) => row.name === 'save' && row.detail === detail)?.people ?? 0,
    })),
    sources: listDetails(current, 'from').map(({ detail, people }) => ({ detail, people })),
    ways: listDetails(current, 'way').map(({ detail, total }) => ({ detail, total })),
    load: ['intro', 'app'].map((page) => ({ page, ...loadTimes(current, page) })),
    errors: errors.map(({ detail, total, last }) => ({ detail, total, last: last * SLOT_MS })),
    written,
  };
}

const pickNumbers = (rows) => ({
  savers: sumOf(rows, 'save', 'people'),
  openers: sumOf(rows, 'app', 'people'),
  saves: sumOf(rows, 'save', 'total'),
  copiers: sumOf(rows, 'copy', 'people'),
});

export const sumOf = (rows, name, field) =>
  rows.reduce((sum, row) => (row.name === name ? sum + row[field] : sum), 0);

const listDetails = (rows, name) =>
  rows.filter((row) => row.name === name).sort((a, b) => b.people - a.people || b.total - a.total);

// 모으기 전과 아직 오지 않은 시간은 0이 아니라 null
function buildTrend(rows, { days, range, first }) {
  const isHourly = days === 1;
  const toBucket = isHourly ? (slot) => Math.floor(slot / SLOTS_PER_HOUR) : koreanDay;
  const start = toBucket(range.from);
  const firstBucket = first === null ? Infinity : toBucket(first);
  return Array.from({ length: isHourly ? 24 : days }, (_, index) => {
    const bucket = start + index;
    const time = (isHourly ? bucket * SLOTS_PER_HOUR : dayStart(bucket)) * SLOT_MS;
    if (bucket < firstBucket || bucket > toBucket(range.to)) return { time, app: null, save: null };
    const peopleOf = (name) => rows.find((row) => row.bucket === bucket && row.name === name)?.people ?? 0;
    return { time, app: peopleOf('app'), save: peopleOf('save') };
  });
}

// 0.25초 단위로 모은 것이라, 그 칸의 끝 시간을 씀
export function loadTimes(rows, page) {
  const buckets = rows
    .filter((row) => row.name === 'load' && (!page || row.detail.startsWith(`${page}:`)))
    .map((row) => ({ ms: Number(row.detail.split(':')[1]), total: row.total }))
    .sort((a, b) => a.ms - b.ms);
  const count = buckets.reduce((sum, { total }) => sum + total, 0);
  const percentile = (ratio) => {
    let seen = 0;
    return buckets.find(({ total }) => (seen += total) >= count * ratio)?.ms ?? null;
  };
  return { count, p50: percentile(0.5), p95: percentile(0.95) };
}
