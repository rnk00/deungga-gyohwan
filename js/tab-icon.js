// 브라우저 탭의 휙이. 포기할 것의 회색일 때는 오른쪽, 목표의 초록일 때는 왼쪽을 보게 휙 돎
import { GIVE_COLOR } from './color.js';
import { COLOR_PRESETS } from './constants.js';

const INTERVAL = 1500;
const FRAME_MS = 60;
const GOAL_COLOR = COLOR_PRESETS[0].hex;
// 초록에서 회색으로 도는 동안의 가로 폭. 음수면 오른쪽을 봄
const TURN_WIDTHS = [1, 0.7, 0.3, -0.3, -0.7, -1];

const link = document.querySelector('link[rel="icon"]');

// 바꿀 때마다 파일을 다시 받지 않게 그림을 주소 안에 담아 둠
async function loadFrames() {
  const svg = await (await fetch(link.href)).text();
  const [left, , width] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const center = left + width / 2;
  return TURN_WIDTHS.map((scale) => {
    const turned = svg
      .replace(/(<svg[^>]*>)/, `$1<g transform="translate(${center} 0) scale(${scale} 1) translate(${-center} 0)">`)
      .replace('</svg>', '</g></svg>')
      .replaceAll(GOAL_COLOR, scale > 0 ? GOAL_COLOR : GIVE_COLOR);
    return `data:image/svg+xml,${encodeURIComponent(turned)}`;
  });
}

function turn(frames) {
  // 가려진 탭에서는 브라우저가 타이머를 늦춰서, 도는 중간에 멈춘 것처럼 보이지 않게 바로 바꿈
  if (document.hidden) {
    link.href = frames.at(-1);
    return;
  }
  frames.slice(1).forEach((frame, index) => {
    setTimeout(() => {
      link.href = frame;
    }, index * FRAME_MS);
  });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const toGive = await loadFrames();
  const toGoal = toGive.toReversed();
  let isGoal = true;
  setInterval(() => {
    turn(isGoal ? toGive : toGoal);
    isGoal = !isGoal;
  }, INTERVAL);
}
