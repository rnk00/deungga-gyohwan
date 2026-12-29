// 소개 페이지에서는 횟수만 셈
import { countLoadTime, countVisit } from './count.js';

countVisit('intro');

const countWhenLoaded = () => setTimeout(() => {
  countLoadTime('intro', performance.getEntriesByType('navigation')[0]?.loadEventEnd ?? performance.now());
});
if (document.readyState === 'complete') countWhenLoaded();
else addEventListener('load', countWhenLoaded);
