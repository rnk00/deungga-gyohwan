export const GIVE_COLOR = '#a5a6a8';
export const GIVE_TEXT_COLOR = '#3f4145';
export const INK = '#1b1c1f';
export const WHITE = '#ffffff';

const MIN_CONTRAST_WITH_WHITE = 1.3;
const DARKEN_STEP = 5;

const toRgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

const toHex = (rgb) => `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;

const darken = (hex) => toHex(toRgb(hex).map((value) => Math.max(0, value - DARKEN_STEP)));

// WCAG 상대 휘도
function luminance(hex) {
  const [red, green, blue] = toRgb(hex).map((value) => {
    const ratio = value / 255;
    return ratio <= 0.03928 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(hexA, hexB) {
  const [darker, lighter] = [luminance(hexA), luminance(hexB)].sort((a, b) => a - b);
  return (lighter + 0.05) / (darker + 0.05);
}

// 흰 배경에 묻히는 색은 조금 어둡게 하고, 글씨는 검정과 흰색 중 더 잘 보이는 쪽을 씀
export function goalColors(pickedColor) {
  let arrow = pickedColor;
  while (contrast(arrow, WHITE) < MIN_CONTRAST_WITH_WHITE) arrow = darken(arrow);
  const text = contrast(arrow, INK) >= contrast(arrow, WHITE) ? INK : WHITE;
  return { arrow, text };
}
