// 브라우저 탭의 휙이를 포기할 것의 회색과 목표의 초록으로 번갈아 바꿈
import { GIVE_COLOR } from './color.js';
import { COLOR_PRESETS } from './constants.js';

const INTERVAL = 1500;
const GOAL_COLOR = COLOR_PRESETS[0].hex;

const link = document.querySelector('link[rel="icon"]');

// 바꿀 때마다 파일을 다시 받지 않게 그림을 주소 안에 담아 둠
async function loadIcons() {
  const svg = await (await fetch(link.href)).text();
  return [GIVE_COLOR, GOAL_COLOR].map(
    (color) => `data:image/svg+xml,${encodeURIComponent(svg.replaceAll(GOAL_COLOR, color))}`,
  );
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const icons = await loadIcons();
  let index = 0;
  setInterval(() => {
    link.href = icons[index];
    index = 1 - index;
  }, INTERVAL);
}
