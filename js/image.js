// 인스타 스토리 크기의 이미지 만들기
import { GIVE_COLOR, GIVE_TEXT_COLOR, INK, WHITE, goalColors } from './color.js';
import { MAX_GIVES_WITH_TIME } from './constants.js';
import { TIME_GAP, TIME_SCALE, giveLine, goalLines, lineWidth, nameWidth, packNames } from './lines.js';
import { state } from './state.js';
import { TITLE_FONT, layoutText, textWidth } from './text.js';
import { formatHours, totalHours } from './time.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const MARGIN = 60;
const CONTENT_WIDTH = WIDTH - MARGIN * 2;
const FILE_NAME = '등가교환-2027.png';

const TITLE = { baseline: 206, maxSize: 98 };
const TOTAL = { size: 74, offset: 100 };
const BAND = { top: 1620, height: 300, maxSize: 156 };
const GIVE = { width: 760, topOffset: 134, bottomOffset: 28, minSizeCap: 84 };
const GOAL = { width: 800, topOffset: 130, bottomOffset: 24, minSingleLineSize: 86 };
const ARROW = { neckX: 790, tipX: 1050 };

// 벌칙 띠가 있으면 화살표를 위로 올리고 조금 줄임. 화살표 위치는 세로 가운데 기준
const LAYOUT_WITH_BAND = { giveY: 592, goalY: 1236, bodyHalf: 240, headHalf: 310, giveSize: 122, goalSize: 164 };
const LAYOUT_WITHOUT_BAND = { giveY: 660, goalY: 1450, bodyHalf: 300, headHalf: 385, giveSize: 140, goalSize: 176 };

// 글씨 크기를 1로 봤을 때의 세로 길이
const LETTER_HEIGHT = 0.76;
const LINE_GAP = 0.28;
const SECRET_LABEL_SCALE = 0.56;

const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
const context = canvas.getContext('2d');

export async function saveImage() {
  drawImage();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve));
  const file = new File([blob], FILE_NAME, { type: 'image/png' });
  if (canShareFile(file)) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
      // 공유가 막히면 아래에서 내려받게 함
    }
  }
  download(file);
  return 'downloaded';
}

function canShareFile(file) {
  const isTouchDevice = matchMedia('(pointer:coarse)').matches;
  return isTouchDevice && Boolean(navigator.canShare?.({ files: [file] }));
}

function download(file) {
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function drawImage() {
  const layout = state.penalty ? LAYOUT_WITH_BAND : LAYOUT_WITHOUT_BAND;
  const colors = goalColors(state.color);

  context.fillStyle = WHITE;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  drawTitle();
  const goalSize = drawGoals(layout, colors);
  drawGives(layout, goalSize);
  if (state.penalty) drawPenaltyBand();
}

function drawTitle() {
  const title = `${state.name ? `${state.name}의 ` : ''}2027 등가교환`;
  const size = Math.min(TITLE.maxSize, CONTENT_WIDTH / textWidth(title));
  drawText(title, { x: MARGIN, y: TITLE.baseline, size, color: INK });
}

function drawGoals({ goalY, bodyHalf, headHalf, goalSize }, colors) {
  const top = goalY - bodyHalf;
  const x = WIDTH - MARGIN;
  drawArrow({ y: goalY, bodyHalf, headHalf, color: colors.arrow, pointsLeft: true });
  const total = `${formatHours(totalHours(state.goals))} 구해요`;
  drawText(total, { x, y: top + TOTAL.offset, size: TOTAL.size, color: colors.text, align: 'right' });

  const lines = state.goals.flatMap((goal, index) =>
    goalLines(goal, index, GOAL.width, GOAL.minSingleLineSize),
  );
  return drawLines(lines, {
    x,
    top: top + GOAL.topOffset,
    bottom: goalY + bodyHalf - GOAL.bottomOffset,
    width: GOAL.width,
    maxSize: goalSize,
    color: colors.text,
    barLabelColor: colors.arrow,
    align: 'right',
  });
}

function drawGives({ giveY, bodyHalf, headHalf, giveSize }, goalSize) {
  const top = giveY - bodyHalf + GIVE.topOffset;
  const bottom = giveY + bodyHalf - GIVE.bottomOffset;
  drawArrow({ y: giveY, bodyHalf, headHalf, color: GIVE_COLOR });
  const total = `${formatHours(totalHours(state.gives))} 있어요`;
  drawText(total, { x: MARGIN, y: giveY - bodyHalf + TOTAL.offset, size: TOTAL.size, color: GIVE_TEXT_COLOR });

  const { gives } = state;
  const lines =
    gives.length > MAX_GIVES_WITH_TIME
      ? packNames(gives.map((give) => give.name), GIVE.width, bodyHalf * 2 - 174)
      : gives.map(giveLine);
  // 포기할 것이 목표보다 커 보이지 않게 함
  const maxSize = Math.min(giveSize, Math.max(goalSize, GIVE.minSizeCap));
  drawLines(lines, { x: MARGIN, top, bottom, width: GIVE.width, maxSize, color: GIVE_TEXT_COLOR });
}

function drawPenaltyBand() {
  context.fillStyle = INK;
  context.fillRect(0, BAND.top, WIDTH, BAND.height);
  const penalty = `어기면 ${state.penalty}`;
  const size = Math.min(BAND.maxSize, CONTENT_WIDTH / textWidth(penalty));
  const y = BAND.top + BAND.height / 2 + size * 0.37;
  drawText(penalty, { x: WIDTH / 2, y, size, color: WHITE, align: 'center' });
}

function drawArrow({ y, bodyHalf, headHalf, color, pointsLeft = false }) {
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

// 영역 안에 들어가는 제일 큰 크기로 줄을 그리고, 그 크기를 돌려줌
function drawLines(lines, { x, top, bottom, width, maxSize, color, barLabelColor, align = 'left' }) {
  const heightRatio = lines.length * LETTER_HEIGHT + (lines.length - 1) * LINE_GAP;
  const size = Math.min(
    maxSize,
    ...lines.map((line) => width / lineWidth(line)),
    (bottom - top) / heightRatio,
  );
  const direction = align === 'right' ? -1 : 1;
  let y = top + (bottom - top - size * heightRatio) / 2 + size * LETTER_HEIGHT;

  for (const line of lines) {
    const drawnWidth = nameWidth(line) * size;
    if (line.barWidth) {
      const left = align === 'right' ? x - drawnWidth : x;
      drawSecretBar({ left, y, width: drawnWidth, size, color, labelColor: barLabelColor });
    } else {
      drawText(line.name, { x, y, size, color, align });
    }
    if (line.time) {
      const timeX = x + direction * (drawnWidth + TIME_GAP * size);
      drawText(line.time, { x: timeX, y, size: size * TIME_SCALE, color, align });
    }
    y += size * (LETTER_HEIGHT + LINE_GAP);
  }
  return size;
}

function drawSecretBar({ left, y, width, size, color, labelColor }) {
  context.fillStyle = color;
  context.fillRect(left, y - size * 0.8, width, size * 0.86);
  drawText('비밀', {
    x: left + width / 2,
    y: y - size * 0.17,
    size: size * SECRET_LABEL_SCALE,
    color: labelColor,
    align: 'center',
  });
}

function drawText(text, { x, y, size, color, align = 'left' }) {
  const { glyphs, width } = layoutText(text);
  const shift = { left: 0, center: 0.5, right: 1 }[align] * width * size;
  context.font = `${size}px ${TITLE_FONT}`;
  context.fillStyle = color;
  for (const glyph of glyphs) context.fillText(glyph.character, x - shift + glyph.x * size, y);
}
