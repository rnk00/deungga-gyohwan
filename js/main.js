import { loadState } from './state.js';
import { TITLE_FONT } from './text.js';
import { startView } from './view.js';

// 글자 폭을 재서 배치하기 때문에 글꼴을 먼저 불러옴. 실패해도 기본 글꼴로 시작함
await Promise.allSettled([
  document.fonts.load(`100px ${TITLE_FONT}`, '가1'),
  document.fonts.load('16px "Paperlogy Medium"', '가'),
]);
loadState();
startView();
