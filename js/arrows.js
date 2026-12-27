// 화살표 안의 목록. 포기할 것과 목표가 같은 모양을 씀
import { MAX_GIVES_WITH_TIME, MAX_GOALS } from './constants.js';
import { createButton, createElement, createText } from './dom.js';
import { TIME_GAP, TIME_SCALE, giveLine, goalLines, lineWidth, nameWidth, packNames } from './lines.js';
import { state } from './state.js';
import { textWidth } from './text.js';
import { formatHours, formatItemTime, totalHours } from './time.js';

// style.css의 화살표 모양과 맞춘 값
const BODY_HEIGHT_RATIO = 0.774;
const BODY_WIDTH_RATIO = 0.76;
const TOTAL_HEIGHT = 28;
const LINE_HEIGHT = 1.14;

const MIN_NAME_SIZE = 12;
const MIN_TIME_SIZE = 13;
const MAX_COMPACT_SIZE = 22;
const MAX_GOAL_SIZE = 58;
const MAX_GIVE_SIZE = 46;
const MIN_GIVE_SIZE_CAP = 20;
const MIN_SINGLE_LINE_GOAL_SIZE = 27;
const SHORT_SCREEN_HEIGHT = 680;

// compact: 다른 칸을 고치는 동안 작아진 화살표. 이름만 보여 줌
// 목표 글씨 크기를 돌려줌
export function renderGoalArrow(body, { screen, height, compact, openPanel }) {
  const { goals } = state;
  if (!goals.length) return Infinity;

  const area = arrowArea(screen, height, compact);
  const items = goals.map((goal, index) => ({
    lines: goalLines(goal, index, area.width, MIN_SINGLE_LINE_GOAL_SIZE),
    label: `${goal.name} ${formatItemTime(goal)}, 수정`,
    onClick: () => openPanel({ type: 'goalTime', index }),
  }));
  const canAdd = !compact && goals.length < MAX_GOALS;
  // 낮은 화면에서는 추가 버튼을 합계 옆에 둬서 목표 글씨 자리를 지킴
  const isShort = screen.height < SHORT_SCREEN_HEIGHT;
  const addButtonHeight = isShort ? 16 : 44;

  const size = fitSize(items, area, {
    maxSize: compact ? MAX_COMPACT_SIZE : MAX_GOAL_SIZE,
    reservedHeight: canAdd ? addButtonHeight : 0,
    compact,
  });
  const total = compact ? [] : [createTotal(goals, '구해요')];
  const addButton = canAdd
    ? [createButton('+ 목표 추가', () => openPanel({ type: 'goalName' }), { className: 'add-goal' })]
    : [];
  const list = items.map((item) => createItem(item, size, { compact, timeFirst: true }));

  if (canAdd && isShort) {
    body.append(createElement('div', { className: 'total-row' }, [...addButton, ...total]), ...list);
  } else {
    body.append(...total, ...list, ...addButton);
  }
  return compact ? Infinity : size;
}

export function renderGiveArrow(body, { screen, height, compact, openPanel, goalSize }) {
  const { gives } = state;
  const openGives = () => openPanel({ type: 'give' });
  if (!gives.length) {
    if (!compact) body.append(createButton('대신 뭐 포기할래?', openGives, { className: 'empty-give' }));
    return;
  }

  const area = arrowArea(screen, height, compact);
  const items = giveItems(gives, area).map((item) => ({ ...item, onClick: openGives }));
  const size = fitSize(items, area, {
    maxSize: compact ? MAX_COMPACT_SIZE : Math.min(MAX_GIVE_SIZE, Math.max(MIN_GIVE_SIZE_CAP, goalSize)),
    reservedHeight: 0,
    compact,
  });
  if (!compact) body.append(createTotal(gives, '있어요'));
  body.append(...items.map((item) => createItem(item, size, { compact, timeFirst: false })));
}

function giveItems(gives, area) {
  if (gives.length <= MAX_GIVES_WITH_TIME) {
    return gives.map((give) => ({
      lines: [giveLine(give)],
      label: `${give.name} ${formatItemTime(give)}, 수정`,
    }));
  }
  const names = gives.map((give) => give.name);
  return [{ lines: packNames(names, area.width, area.height), label: `${names.join(', ')}, 수정` }];
}

function arrowArea(screen, height, compact) {
  return {
    width: screen.width * BODY_WIDTH_RATIO - 22,
    height: height * BODY_HEIGHT_RATIO - 12 - (compact ? 0 : TOTAL_HEIGHT),
  };
}

function fitSize(items, area, { maxSize, reservedHeight, compact }) {
  const lines = items.flatMap((item) => item.lines);
  const sizeByHeight = (area.height - reservedHeight) / (lines.length * LINE_HEIGHT);
  const sizesByWidth = lines.map((line) => sizeForWidth(line, area.width, compact) * 0.97);
  return Math.max(MIN_NAME_SIZE, Math.min(maxSize, sizeByHeight, ...sizesByWidth));
}

// 시간은 MIN_TIME_SIZE보다 작아지지 않아서, 그때는 이름이 쓸 수 있는 폭을 다시 계산함
function sizeForWidth(line, width, compact) {
  if (compact || !line.time) return width / nameWidth(line);
  const size = width / lineWidth(line);
  if (size * TIME_SCALE >= MIN_TIME_SIZE) return size;
  return (width - MIN_TIME_SIZE * textWidth(line.time)) / (nameWidth(line) + TIME_GAP);
}

const createTotal = (items, verb) =>
  createText('p', `${formatHours(totalHours(items))} ${verb}`, 'total');

function createItem({ lines, label, onClick }, size, { compact, timeFirst }) {
  const rows = lines.map((line) => {
    const parts = [createName(line)];
    if (line.time && !compact) parts.push(createTime(line.time, size, timeFirst));
    if (timeFirst) parts.reverse();
    return createElement('div', { className: 'line' }, parts);
  });
  const item = createElement('button', { className: 'item', label, onClick }, rows);
  item.style.fontSize = `${size}px`;
  return item;
}

function createName(line) {
  if (!line.barWidth) return createText('span', line.name);
  const bar = createElement('span', { className: 'secret-bar' }, [createElement('span', { text: '비밀' })]);
  bar.style.width = `${line.barWidth}em`;
  return bar;
}

function createTime(time, nameSize, isBeforeName) {
  const element = createText('span', time, 'time');
  const gap = `${nameSize * TIME_GAP}px`;
  element.style.fontSize = `${Math.max(MIN_TIME_SIZE, nameSize * TIME_SCALE)}px`;
  element.style[isBeforeName ? 'marginRight' : 'marginLeft'] = gap;
  return element;
}
