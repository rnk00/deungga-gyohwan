// 화살표 안의 내용. 다른 칸을 고치는 동안에는 작아져서 이름만 보여 줌
import {
  MARGIN,
  WIDTH,
  artworkFrames,
  drawGiveText,
  drawGoalText,
  drawPenaltyText,
  drawSiteLink,
  goalRanges,
  siteLinkFrame,
} from './artwork.js';
import { MAX_GIVES_WITH_TIME } from './constants.js';
import { createButton, createElement, createText } from './dom.js';
import { giveLine, goalLines, nameWidth, packNames } from './lines.js';
import { state } from './state.js';
import { formatItemTime } from './time.js';

// style.css의 화살표 모양과 맞춘 값
const BODY_HEIGHT_RATIO = 0.774;
const BODY_WIDTH_RATIO = 0.76;
const LINE_HEIGHT = 1.14;

const MIN_NAME_SIZE = 12;
const MAX_NAME_SIZE = 22;
const MIN_SINGLE_LINE_GOAL_SIZE = 27;

export function renderGoalArtwork(body, { scale, openPanel }) {
  const { goal: frame } = artworkFrames();
  const buttons = goalRanges().map(({ top, bottom }, index) => {
    const button = createButton(null, () => openPanel({ type: 'goalTime', index }), {
      label: goalLabel(state.goals[index]),
    });
    button.style.top = `${(top - frame.top) * scale}px`;
    button.style.height = `${(bottom - top) * scale}px`;
    return button;
  });
  body.append(createArtwork(frame, scale, drawGoalText, buttons));
}

export function renderGiveArtwork(body, { scale, openPanel }) {
  const openGives = () => openPanel({ type: 'give' });
  if (!state.gives.length) {
    const button = createButton('대신 뭐 포기할래?', openGives, { className: 'empty-give' });
    button.style.paddingLeft = `${MARGIN * scale}px`;
    body.append(button);
    return;
  }
  const label = `${state.gives.map((give) => `${give.name} ${formatItemTime(give)}`).join(', ')}, 수정`;
  const button = createButton(null, openGives, { label });
  body.append(createArtwork(artworkFrames().give, scale, drawGiveText, [button]));
}

export function renderPenaltyArtwork(body, { scale, openPanel }) {
  const button = createButton(null, () => openPanel({ type: 'penalty' }), {
    label: `어기면 ${state.penalty}, 수정`,
  });
  body.append(createArtwork(artworkFrames().penalty, scale, drawPenaltyText, [button]));
}

export function renderSiteLink(container, { scale }) {
  const frame = siteLinkFrame();
  container.style.top = `${frame.top * scale}px`;
  container.append(createArtworkCanvas(frame, scale, drawSiteLink));
}

// 저장 이미지에서 frame 부분의 글자만 그리고, 그 위에 투명한 버튼을 얹음
function createArtwork(frame, scale, draw, buttons) {
  const canvas = createArtworkCanvas(frame, scale, draw);
  const artwork = createElement('div', { className: 'artwork' }, [canvas, ...buttons]);
  artwork.style.height = `${frame.height * scale}px`;
  return artwork;
}

function createArtworkCanvas({ top, height }, scale, draw) {
  const pixelScale = scale * devicePixelRatio;
  const canvas = Object.assign(document.createElement('canvas'), {
    width: Math.round(WIDTH * pixelScale),
    height: Math.round(height * pixelScale),
  });
  const context = canvas.getContext('2d');
  context.scale(pixelScale, pixelScale);
  context.translate(0, -top);
  draw(context);
  return canvas;
}

export function renderCompactGoals(body, { screen, height, openPanel }) {
  const area = compactArea(screen, height);
  const items = state.goals.map((goal, index) => ({
    lines: goalLines(goal, index, area.width, MIN_SINGLE_LINE_GOAL_SIZE),
    label: goalLabel(goal),
    onClick: () => openPanel({ type: 'goalTime', index }),
  }));
  appendCompactItems(body, items, area);
}

export function renderCompactGives(body, { screen, height, openPanel }) {
  const { gives } = state;
  if (!gives.length) return;

  const area = compactArea(screen, height);
  const names = gives.map((give) => give.name);
  const items =
    gives.length > MAX_GIVES_WITH_TIME
      ? [{ lines: packNames(names, area.width, area.height), label: `${names.join(', ')}, 수정` }]
      : gives.map((give) => ({ lines: [giveLine(give)], label: `${give.name} ${formatItemTime(give)}, 수정` }));
  const onClick = () => openPanel({ type: 'give' });
  appendCompactItems(body, items.map((item) => ({ ...item, onClick })), area);
}

const goalLabel = (goal) => `${goal.name} ${formatItemTime(goal)}, 수정`;

const compactArea = (screen, height) => ({
  width: screen.width * BODY_WIDTH_RATIO - 22,
  height: height * BODY_HEIGHT_RATIO - 12,
});

function appendCompactItems(body, items, area) {
  const lines = items.flatMap((item) => item.lines);
  const sizeByHeight = area.height / (lines.length * LINE_HEIGHT);
  const sizesByWidth = lines.map((line) => (area.width / nameWidth(line)) * 0.97);
  const size = Math.max(MIN_NAME_SIZE, Math.min(MAX_NAME_SIZE, sizeByHeight, ...sizesByWidth));

  for (const { lines: itemLines, label, onClick } of items) {
    const rows = itemLines.map((line) => createElement('div', { className: 'line' }, [createName(line)]));
    const item = createElement('button', { className: 'item', label, onClick }, rows);
    item.style.fontSize = `${size}px`;
    body.append(item);
  }
}

function createName(line) {
  if (!line.barWidth) return createText('span', line.name);
  const bar = createElement('span', { className: 'secret-bar' }, [createElement('span', { text: '비밀' })]);
  bar.style.width = `${line.barWidth}em`;
  return bar;
}
