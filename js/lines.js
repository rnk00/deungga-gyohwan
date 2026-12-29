// 화살표 안에 들어갈 줄 만들기. 화면과 저장 이미지가 같이 씀
// 한 줄은 { name, time } 이고, 비밀 목표는 name 대신 barWidth를 가짐
import { textWidth } from './text.js';
import { formatItemTime } from './time.js';

export const TIME_SCALE = 0.46;
export const TIME_GAP = 0.2;

// 막대 길이로 이름을 짐작하지 못하게, 이름과 상관없이 순서대로 정해 둠
const SECRET_BAR_WIDTHS = [3.9, 3.2, 4.4];
const PACKED_LINE_HEIGHT = 1.05;

export const nameWidth = (line) => line.barWidth ?? textWidth(line.name);

export function lineWidth(line) {
  const timeWidth = line.time ? TIME_GAP + TIME_SCALE * textWidth(line.time) : 0;
  return nameWidth(line) + timeWidth;
}

export const giveLine = (give) => ({ name: give.name, time: formatItemTime(give) });

export const giveLines = (give, maxWidth, minSize) => splitLongLine(giveLine(give), maxWidth, minSize);

export function goalLines(goal, index, maxWidth, minSize) {
  const time = formatItemTime(goal);
  if (goal.secret) return [{ barWidth: SECRET_BAR_WIDTHS[index], time }];
  return splitLongLine({ name: goal.name, time }, maxWidth, minSize);
}

// 한 줄로 썼을 때 글씨가 minSize보다 작아지면 두 줄로 나눔
function splitLongLine(line, maxWidth, minSize) {
  const halves = splitInTwo(line.name);
  if (!halves || maxWidth / lineWidth(line) >= minSize) return [line];
  return [{ name: halves[0] }, { name: halves[1], time: line.time }];
}

function splitInTwo(text) {
  const words = text.split(' ');
  if (words.length < 2) return null;
  const candidates = words.slice(1).map((_, index) => [
    words.slice(0, index + 1).join(' '),
    words.slice(index + 1).join(' '),
  ]);
  const longestHalf = (halves) => Math.max(...halves.map(textWidth));
  return candidates.reduce((best, halves) => (longestHalf(halves) < longestHalf(best) ? halves : best));
}

// 이름을 쉼표로 이어 씀. 줄바꿈을 모두 해 보고 글씨가 제일 커지는 것을 고름
export function packNames(names, maxWidth, maxHeight) {
  let best = null;
  const breakPatternCount = 2 ** (names.length - 1);
  for (let pattern = 0; pattern < breakPatternCount; pattern++) {
    const rows = joinNames(names, pattern);
    const size = Math.min(
      maxHeight / (rows.length * PACKED_LINE_HEIGHT),
      ...rows.map((row) => maxWidth / textWidth(row)),
    );
    if (!best || size > best.size) best = { rows, size };
  }
  return best.rows.map((name) => ({ name }));
}

// breakPattern의 n번째 비트가 1이면 n번째 이름 뒤에서 줄을 바꿈
function joinNames(names, breakPattern) {
  const rows = [names[0]];
  names.slice(1).forEach((name, index) => {
    rows[rows.length - 1] += ',';
    if ((breakPattern >> index) & 1) rows.push(name);
    else rows[rows.length - 1] += ` ${name}`;
  });
  return rows;
}
