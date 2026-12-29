// 완성 그림 그리기. 화면과 저장 이미지가 같이 써서 둘의 배치가 항상 같음
// 길이는 모두 저장 이미지(1080x1920) 기준
import { GIVE_COLOR, GIVE_TEXT_COLOR, INK, WHITE, goalColors } from './color.js';
import { MAX_GIVES_WITH_TIME } from './constants.js';
import { TIME_GAP, TIME_SCALE, giveLine, giveLines, goalLines, lineWidth, nameWidth, packNames } from './lines.js';
import { SITE_ADDRESS } from './site-link.js';
import { state } from './state.js';
import { TITLE_FONT, layoutText, textWidth } from './text.js';
import { formatHours, totalHours } from './time.js';

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const MARGIN = 60;
const CONTENT_WIDTH = WIDTH - MARGIN * 2;

export const TITLE = { baseline: 206, maxSize: 98 };
const TOTAL = { size: 74, offset: 100 };
const BAND = { top: 1620, height: 300, maxSize: 156 };
const GIVE = { width: 760, topOffset: 134, bottomOffset: 28, minSizeCap: 84, minSingleLineSize: 70 };
const GOAL = { width: 800, topOffset: 130, bottomOffset: 24, minSingleLineSize: 86 };
// 목표 화살표 아래 왼쪽의 빈자리
const SITE_LINK = { height: 40, size: 25 };
const ARROW = { neckX: 790, tipX: 1050 };

// 벌칙 띠가 있으면 화살표를 위로 올리고 조금 줄임. 화살표 위치는 세로 가운데 기준
const LAYOUT_WITH_BAND = { giveY: 592, goalY: 1236, bodyHalf: 240, headHalf: 310, giveSize: 122, goalSize: 164, linkBottom: 1599 };
const LAYOUT_WITHOUT_BAND = { giveY: 660, goalY: 1450, bodyHalf: 300, headHalf: 385, giveSize: 140, goalSize: 176, linkBottom: 1880 };

// 글씨 크기를 1로 봤을 때의 세로 길이
const LETTER_HEIGHT = 0.76;
const LINE_GAP = 0.28;
const SECRET_LABEL_SCALE = 0.56;

const currentLayout = () => (state.penalty ? LAYOUT_WITH_BAND : LAYOUT_WITHOUT_BAND);

// 화면에 주소를 따로 얹을 때의 자리
export function siteLinkFrame() {
  return { top: currentLayout().linkBottom - SITE_LINK.height, height: SITE_LINK.height };
}

// 화면에서 각 칸을 놓을 자리
export function artworkFrames() {
  const { giveY, goalY, bodyHalf, headHalf } = currentLayout();
  return {
    give: { top: giveY - headHalf, height: headHalf * 2 },
    goal: { top: goalY - headHalf, height: headHalf * 2, bodyBottom: goalY + bodyHalf },
    penalty: state.penalty ? BAND : { top: HEIGHT, height: 0 },
  };
}

export function drawArtwork(context) {
  const { giveY, goalY, bodyHalf, headHalf } = currentLayout();
  const { arrow } = goalColors(state.color);

  context.fillStyle = WHITE;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  drawTitle(context);
  drawArrow(context, { y: goalY, bodyHalf, headHalf, color: arrow, pointsLeft: true });
  drawGoalText(context);
  drawArrow(context, { y: giveY, bodyHalf, headHalf, color: GIVE_COLOR });
  drawGiveText(context);
  drawSiteLink(context);
  if (state.penalty) {
    context.fillStyle = INK;
    context.fillRect(0, BAND.top, WIDTH, BAND.height);
    drawPenaltyText(context);
  }
}

function drawTitle(context) {
  const title = `${state.name ? `${state.name}의 ` : ''}2027 등가교환`;
  const size = titleSize(title);
  drawText(context, title, { x: MARGIN, y: TITLE.baseline, size, color: INK });
}

export const titleSize = (title) => Math.min(TITLE.maxSize, CONTENT_WIDTH / textWidth(title));

export function drawGoalText(context) {
  const { goalY, bodyHalf } = currentLayout();
  const { arrow, text } = goalColors(state.color);
  const x = WIDTH - MARGIN;
  const total = `${formatHours(totalHours(state.goals))} 구해요`;
  drawText(context, total, {
    x,
    y: goalY - bodyHalf + TOTAL.offset,
    size: TOTAL.size,
    color: text,
    align: 'right',
  });
  drawLines(context, layoutGoals(), { x, color: text, barLabelColor: arrow, align: 'right' });
}

export function drawGiveText(context) {
  const { giveY, bodyHalf } = currentLayout();
  const total = `${formatHours(totalHours(state.gives))} 있어요`;
  drawText(context, total, {
    x: MARGIN,
    y: giveY - bodyHalf + TOTAL.offset,
    size: TOTAL.size,
    color: GIVE_TEXT_COLOR,
  });
  drawLines(context, layoutGives(), { x: MARGIN, color: GIVE_TEXT_COLOR });
}

export function drawPenaltyText(context) {
  const penalty = `어기면 ${state.penalty}`;
  const size = Math.min(BAND.maxSize, CONTENT_WIDTH / textWidth(penalty));
  const y = BAND.top + BAND.height / 2 + size * 0.37;
  drawText(context, penalty, { x: WIDTH / 2, y, size, color: WHITE, align: 'center' });
}

export function drawSiteLink(context) {
  const { top, height } = siteLinkFrame();
  drawText(context, SITE_ADDRESS, { x: MARGIN, y: top + height - 8, size: SITE_LINK.size, color: INK });
}

// 목표마다 눌러서 고칠 수 있는 세로 범위
export function goalRanges() {
  const { rows, size } = layoutGoals();
  return state.goals.map((_, index) => {
    const ys = rows.filter(({ line }) => line.goalIndex === index).map(({ y }) => y);
    return {
      top: Math.min(...ys) - size * (LETTER_HEIGHT + LINE_GAP / 2),
      bottom: Math.max(...ys) + size * (LINE_GAP / 2),
    };
  });
}

function layoutGoals() {
  const { goalY, bodyHalf, goalSize } = currentLayout();
  const lines = state.goals.flatMap((goal, goalIndex) =>
    goalLines(goal, goalIndex, GOAL.width, GOAL.minSingleLineSize).map((line) => ({ ...line, goalIndex })),
  );
  return layoutLines(lines, {
    top: goalY - bodyHalf + GOAL.topOffset,
    bottom: goalY + bodyHalf - GOAL.bottomOffset,
    width: GOAL.width,
    maxSize: goalSize,
  });
}

function layoutGives() {
  const { giveY, bodyHalf, giveSize } = currentLayout();
  const { gives } = state;
  const area = {
    top: giveY - bodyHalf + GIVE.topOffset,
    bottom: giveY + bodyHalf - GIVE.bottomOffset,
    width: GIVE.width,
    // 포기할 것이 목표보다 커 보이지 않게 함
    maxSize: Math.min(giveSize, Math.max(layoutGoals().size, GIVE.minSizeCap)),
  };
  if (gives.length > MAX_GIVES_WITH_TIME) {
    return layoutLines(packNames(gives.map((give) => give.name), GIVE.width, bodyHalf * 2 - 174), area);
  }
  // 긴 이름은 두 줄로 나눠 보고, 글씨가 더 커질 때만 씀
  const singleLines = layoutLines(gives.map(giveLine), area);
  const splitLines = layoutLines(
    gives.flatMap((give) => giveLines(give, GIVE.width, GIVE.minSingleLineSize)),
    area,
  );
  return splitLines.size > singleLines.size ? splitLines : singleLines;
}

function drawArrow(context, { y, bodyHalf, headHalf, color, pointsLeft = false }) {
  const outside = -10;
  context.save();
  if (pointsLeft) {
    context.translate(WIDTH, y * 2);
    context.rotate(Math.PI);
  }
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(outside, y - bodyHalf);
  context.lineTo(ARROW.neckX, y - bodyHalf);
  context.lineTo(ARROW.neckX, y - headHalf);
  context.lineTo(ARROW.tipX, y);
  context.lineTo(ARROW.neckX, y + headHalf);
  context.lineTo(ARROW.neckX, y + bodyHalf);
  context.lineTo(outside, y + bodyHalf);
  context.fill();
  context.restore();
}

// 영역 안에 들어가는 제일 큰 글씨 크기와 각 줄의 위치를 정함
function layoutLines(lines, { top, bottom, width, maxSize }) {
  const heightRatio = lines.length * LETTER_HEIGHT + (lines.length - 1) * LINE_GAP;
  const size = Math.min(
    maxSize,
    ...lines.map((line) => width / lineWidth(line)),
    (bottom - top) / heightRatio,
  );
  const firstY = top + (bottom - top - size * heightRatio) / 2 + size * LETTER_HEIGHT;
  const rows = lines.map((line, index) => ({ line, y: firstY + index * size * (LETTER_HEIGHT + LINE_GAP) }));
  return { size, rows };
}

function drawLines(context, { size, rows }, { x, color, barLabelColor, align = 'left' }) {
  const direction = align === 'right' ? -1 : 1;
  for (const { line, y } of rows) {
    const drawnWidth = nameWidth(line) * size;
    if (line.barWidth) {
      const left = align === 'right' ? x - drawnWidth : x;
      drawSecretBar(context, { left, y, width: drawnWidth, size, color, labelColor: barLabelColor });
    } else {
      drawText(context, line.name, { x, y, size, color, align });
    }
    if (line.time) {
      const timeX = x + direction * (drawnWidth + TIME_GAP * size);
      drawText(context, line.time, { x: timeX, y, size: size * TIME_SCALE, color, align });
    }
  }
}

function drawSecretBar(context, { left, y, width, size, color, labelColor }) {
  context.fillStyle = color;
  context.fillRect(left, y - size * 0.8, width, size * 0.86);
  drawText(context, '비밀', {
    x: left + width / 2,
    y: y - size * 0.17,
    size: size * SECRET_LABEL_SCALE,
    color: labelColor,
    align: 'center',
  });
}

function drawText(context, text, { x, y, size, color, align = 'left' }) {
  const { glyphs, width } = layoutText(text);
  const shift = { left: 0, center: 0.5, right: 1 }[align] * width * size;
  context.font = `${size}px ${TITLE_FONT}`;
  context.fillStyle = color;
  for (const glyph of glyphs) context.fillText(glyph.character, x - shift + glyph.x * size, y);
}
