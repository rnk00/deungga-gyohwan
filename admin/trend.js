// 저장한 사람 막대그래프. 막대를 가리키거나 탭 키로 옮기면 숫자가 나옴
import { element } from './render.js';

const LABEL_EVERY = { 1: 6, 7: 1, 30: 7 };

const formatter = (options) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', ...options });
const hour = formatter({ hour: 'numeric', hourCycle: 'h23' });
const date = formatter({ month: 'long', day: 'numeric', weekday: 'short' });
const shortDate = formatter({ month: 'long', day: 'numeric' });

export function renderTrend({ trend, days }) {
  const format = (time) => (days === 1 ? hour : date).format(time);
  const formatLabel = (time) => (days === 1 ? hour : shortDate).format(time);
  const most = Math.max(...trend.map(({ save }) => save ?? 0));
  const top = niceTop(most);
  const readout = element('p', 'readout', '\u00a0');
  const describe = ({ time, app, save }) =>
    save === null ? `${format(time)}: 기록 없음` : `${format(time)}: 저장 ${save}명, 앱 엶 ${app}명`;

  const columns = trend.map((point, index) => {
    const fill = element('i');
    fill.style.height = `${((point.save ?? 0) / top) * 100}%`;
    const column = element('button', point.save === null ? 'column unknown' : 'column', fill);
    column.type = 'button';
    column.setAttribute('aria-label', describe(point));
    if (index % LABEL_EVERY[days] === 0) column.append(element('span', '', formatLabel(point.time)));
    const show = () => { readout.textContent = describe(point); };
    column.addEventListener('pointerenter', show);
    column.addEventListener('focus', show);
    return column;
  });
  const plot = element('div', 'plot', element('span', 'top', `${top}명`), ...columns);
  return element('div', days === 7 ? 'trend wide' : 'trend', readout, plot);
}

function niceTop(most) {
  if (most <= 5) return 5;
  const unit = 10 ** Math.floor(Math.log10(most));
  return [1, 2, 5, 10].map((step) => step * unit).find((value) => value >= most);
}
