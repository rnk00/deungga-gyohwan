// 브라우저 탭의 휙이. 포기할 것의 회색일 때는 오른쪽, 목표의 초록일 때는 왼쪽을 보며 휙휙 넘어감
// 크롬은 탭 아이콘을 0.2초에 한 번쯤만 바꿔 줘서, 도는 중간 장면을 넣으면 오히려 끊겨 보임
import { GIVE_COLOR } from './color.js';
import { COLOR_PRESETS } from './constants.js';

const INTERVAL = 1000;
const GOAL_COLOR = COLOR_PRESETS[0].hex;

const link = document.querySelector('link[rel="icon"]');

// 바꿀 때마다 파일을 다시 받지 않게 그림을 주소 안에 담아 둠
async function loadIcons() {
  const svg = await (await fetch(link.href)).text();
  const [left, , width] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const flipped = svg
    .replace(/<svg[^>]*>/, `$&<g transform="translate(${left * 2 + width} 0) scale(-1 1)">`)
    .replace('</svg>', '</g></svg>')
    .replaceAll(GOAL_COLOR, GIVE_COLOR);
  return [flipped, svg].map((icon) => `data:image/svg+xml,${encodeURIComponent(icon)}`);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const icons = await loadIcons();
  let index = 0;
  setInterval(() => {
    link.href = icons[index];
    index = 1 - index;
  }, INTERVAL);
}
