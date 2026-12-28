// 글자 폭 재기와 간격 맞추기. 길이는 모두 글자 크기를 1로 봤을 때의 값(em)
export const TITLE_FONT = '"Paperlogy ExtraBold"';

const MEASURE_SIZE = 1000;
const SPACE_WIDTH = 0.24;
const LETTER_TIGHTENING = 0.012;
// 이 글꼴은 숫자 1의 양옆이 넓게 비어서 간격을 따로 줌
const ONE_SIDE_GAP = 0.045;

const context = document.createElement('canvas').getContext('2d');
const segmenter = globalThis.Intl?.Segmenter && new Intl.Segmenter('ko');
const measuredCharacters = new Map();

// 이모지가 쪼개지지 않게 눈에 보이는 글자 단위로 나눔
export function splitCharacters(text) {
  return segmenter ? Array.from(segmenter.segment(text), ({ segment }) => segment) : [...text];
}

// left, right: 잉크가 실제로 찍히는 범위, advance: 다음 글자까지의 거리
export function measureCharacter(character) {
  if (!measuredCharacters.has(character)) {
    context.font = `${MEASURE_SIZE}px ${TITLE_FONT}`;
    const box = context.measureText(character);
    measuredCharacters.set(character, {
      advance: box.width / MEASURE_SIZE,
      left: -box.actualBoundingBoxLeft / MEASURE_SIZE,
      right: box.actualBoundingBoxRight / MEASURE_SIZE,
    });
  }
  return measuredCharacters.get(character);
}

export function layoutText(text) {
  const glyphs = [];
  let cursor = 0;
  let width = 0;

  splitCharacters(text).forEach((character, index) => {
    if (character === ' ') {
      cursor += SPACE_WIDTH;
      return;
    }
    const { advance, left, right } = measureCharacter(character);
    const isOne = character === '1';
    let x = isOne ? cursor + ONE_SIDE_GAP - left : cursor;
    if (index === 0) {
      x = -left;
      cursor = isOne ? -ONE_SIDE_GAP : x;
    }
    glyphs.push({ character, x });
    width = x + right;

    if (isOne) cursor += right - left + ONE_SIDE_GAP * 2;
    else cursor += advance - (/\d/.test(character) ? 0 : LETTER_TIGHTENING);
  });

  return { glyphs, width: width || 0.01 };
}

// 줄의 세로 가운데에서 글자 밑선까지의 거리
export function textBaseline() {
  context.font = `${MEASURE_SIZE}px ${TITLE_FONT}`;
  const { fontBoundingBoxAscent, fontBoundingBoxDescent } = context.measureText('가');
  return (fontBoundingBoxAscent - fontBoundingBoxDescent) / 2 / MEASURE_SIZE;
}

export const textWidth = (text) => layoutText(text).width;
