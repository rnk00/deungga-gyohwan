// 앱이 보낸 횟수를 확인하고 저장하기. 정해 둔 이름과 모양이 아니면 받지 않음
export const SLOT_MS = 30 * 60 * 1000;

const MAX_LENGTH = 2000;
const MAX_ITEMS = 10;

const PLACE = /^(kakao|instagram|linkedin|inapp|ios|android|desktop)$/;
const ALLOWED = {
  intro: PLACE,
  app: PLACE,
  goal: PLACE,
  complete: PLACE,
  save: PLACE,
  copy: PLACE,
  from: /^(kakao|instagram|linkedin|threads|x|search|other|direct)$/,
  way: /^(downloaded|shared|shown|cancelled)$/,
  load: /^(intro|app):\d{3,5}$/,
  error: /^[A-Za-z]{1,40} (\/[\w./-]{0,60}:\d{1,6}|unknown)$/,
};

export function readItems(text) {
  if (text.length > MAX_LENGTH) return null;
  let items;
  try {
    items = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(items) || !items.length || items.length > MAX_ITEMS) return null;
  const isAllowed = (item) =>
    Object.hasOwn(ALLOWED, item?.name) && typeof item.detail === 'string' && ALLOWED[item.name].test(item.detail);
  if (!items.every(isAllowed)) return null;
  return items.map(({ name, detail, isFirst }) => ({ name, detail, people: isFirst === true ? 1 : 0 }));
}

export function saveItems(db, items, now) {
  const slot = Math.floor(now / SLOT_MS);
  const statement = db.prepare(
    `INSERT INTO counts (slot, name, detail, total, people) VALUES (?, ?, ?, 1, ?)
     ON CONFLICT DO UPDATE SET total = total + 1, people = people + excluded.people`,
  );
  return db.batch(items.map(({ name, detail, people }) => statement.bind(slot, name, detail, people)));
}
