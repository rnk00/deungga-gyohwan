// 서버가 보낸 숫자를 화면으로 그리기
import { renderTrend } from './trend.js';

const PREVIOUS = { today: '어제 이 시각까지', week: '지난 7일', month: '지난 30일' };
const STATUS = { good: '정상', warning: '주의', problem: '문제' };
const STEPS = {
  intro: '소개 페이지를 봄',
  app: '앱을 엶',
  goal: '목표를 적음',
  complete: '포기할 것까지 고름',
  save: '이미지를 저장함',
};
const PLACES = {
  kakao: '카톡 안',
  instagram: '인스타 안',
  linkedin: '링크드인 안',
  inapp: '다른 앱 안',
  ios: '아이폰',
  android: '안드로이드',
  desktop: '컴퓨터',
};
const SOURCES = {
  kakao: '카톡',
  instagram: '인스타',
  linkedin: '링크드인',
  threads: '스레드',
  x: 'X',
  search: '검색',
  other: '다른 사이트',
  direct: '주소를 직접 엶, 또는 모름',
};
const WAYS = {
  downloaded: '바로 저장됨',
  shared: '공유 창에서 보냄',
  shown: '이미지를 띄워 꾹 누르게 함',
  cancelled: '공유 창을 그냥 닫음',
};
const PAGES = { intro: '소개 페이지', app: '앱' };

const number = (value) => value.toLocaleString('ko-KR');
const seconds = (milliseconds) => `${milliseconds / 1000}초`;
const percent = (part, whole) => `${Math.round((part / whole) * 100)}%`;
const koreanTime = (time, options) =>
  new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', ...options }).format(time);

export function element(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

export function renderSummary(summary, period) {
  return [
    renderStatus(summary),
    renderNumbers(summary, period),
    section('저장한 사람', renderTrend(summary)),
    section('어디서 그만두나', renderSteps(summary.steps)),
    element('div', 'columns',
      section('여는 곳마다 저장까지 갔나', renderPlaces(summary.places)),
      section('어디서 왔나', renderBars(summary.sources, SOURCES, 'people', '명')),
      section('어떻게 저장했나', renderBars(summary.ways, WAYS, 'total', '번')),
      section('화면이 뜨는 속도', renderLoad(summary.load)),
      section('오류', renderErrors(summary.errors)),
      section('오늘 남긴 기록', renderWritten(summary)),
    ),
  ];
}

function section(title, ...children) {
  return element('section', '', element('h2', '', title), ...children);
}

const empty = (text = '아직 없음') => element('p', 'empty', text);

function renderStatus({ status, since }) {
  const reasons = {
    errorRate: `오류가 많음. 화면을 ${number(status.opens)}번 여는 동안 ${number(status.errors)}번 남`,
    loadMs: `화면이 늦게 뜸. 느린 편이 ${seconds(status.p95 ?? 0)}`,
    written: `Cloudflare 무료 한도가 거의 참. 넘으면 앱은 되지만 숫자가 안 쌓임`,
  };
  const todos = status.reasons.map((key) => reasons[key]);
  if (status.errors && !status.reasons.includes('errorRate')) {
    todos.push(`24시간 안에 난 오류 ${number(status.errors)}번. 아래 오류 목록 보기`);
  }
  // 기록이 없으면 잘 돌아가는지 알 수 없어서 정상이라고 하지 않음
  if (since === null) return element('div', 'status none', element('strong', '', '아직 기록이 없음'));
  const text = todos.length ? '' : '지금 처리할 일 없음';
  const box = element('div', `status ${status.level}`, element('strong', '', STATUS[status.level]));
  if (text) box.append(element('span', '', text));
  if (todos.length) box.append(element('ul', '', ...todos.map((todo) => element('li', '', todo))));
  return box;
}

function renderNumbers({ numbers, previous, since }, period) {
  const compare = (key, unit) => {
    if (!previous) return '';
    const difference = numbers[key] - previous[key];
    const change = difference ? `${difference > 0 ? '+' : '-'}${number(Math.abs(difference))}` : '같음';
    return `${PREVIOUS[period]} ${number(previous[key])}${unit}, ${change}`;
  };
  const { savers, openers } = numbers;
  const list = element('dl', 'numbers',
    tile('저장한 사람', `${number(savers)}명`, '처음으로 이미지를 저장한 사람', compare('savers', '명')),
    tile('앱을 연 사람', `${number(openers)}명`, '처음으로 앱을 연 사람', compare('openers', '명')),
    tile('저장까지 간 비율', openers ? percent(savers, openers) : '-', openers ? `앱을 연 ${number(openers)}명, 저장한 ${number(savers)}명` : '앱을 연 사람이 아직 없음',
      previous?.openers ? `${PREVIOUS[period]} ${percent(previous.savers, previous.openers)}` : ''),
    tile('저장한 횟수', `${number(numbers.saves)}번`, '한 사람이 여러 번 한 것도 셈', compare('saves', '번')),
    tile('링크를 복사한 사람', `${number(numbers.copiers)}명`, '저장한 뒤 링크 복사를 처음 누른 사람', compare('copiers', '명')),
  );
  const notes = ['사람 수는 브라우저마다 한 번만 셈'];
  if (since !== null) notes.push(`${koreanTime(since, { month: 'long', day: 'numeric' })}부터 모음`);
  if (!previous) notes.push('앞 기간 기록이 없어 비교는 나중에 나옴');
  return element('div', '', list, element('p', 'note', notes.join('. ')));
}

function tile(name, value, description, comparison) {
  const box = element('div', '', element('dt', '', name), element('dd', 'value', value), element('dd', '', description));
  if (comparison) box.append(element('dd', 'comparison', comparison));
  return box;
}

function renderSteps(steps) {
  const most = Math.max(...steps.map(({ people }) => people));
  if (!most) return empty();
  const losses = steps.map(({ people }, index) => (index ? steps[index - 1].people - people : 0));
  const biggest = Math.max(...losses);
  return element('ol', 'steps', ...steps.map(({ name, people }, index) => {
    const row = element('li', '', element('span', '', STEPS[name]), bar(people / most), element('b', '', `${number(people)}명`));
    if (biggest > 0 && losses[index] === biggest) {
      row.className = 'biggest';
      row.append(element('em', '', `여기서 ${number(biggest)}명이 그만둠. 가장 많음`));
    }
    return row;
  }));
}

function bar(ratio) {
  const fill = element('i');
  fill.style.width = `${ratio * 100}%`;
  return element('span', 'bar', fill);
}

function renderBars(rows, names, field, unit) {
  if (!rows.length) return empty();
  const most = Math.max(...rows.map((row) => row[field]));
  return element('ol', 'bars', ...rows.map((row) =>
    element('li', '', element('span', '', names[row.detail]), element('b', '', `${number(row[field])}${unit}`), bar(most ? row[field] / most : 0)),
  ));
}

function table(heads, rows) {
  const headRow = element('tr', '', ...heads.map((head) => element('th', '', head)));
  const bodyRows = rows.map((cells) => element('tr', '', ...cells.map((cell) => element('td', '', cell))));
  return element('table', '', element('thead', '', headRow), element('tbody', '', ...bodyRows));
}

function renderPlaces(places) {
  if (!places.length) return empty();
  return table(['', '앱 엶', '저장', '비율'], places.map(({ detail, app, save }) => [
    PLACES[detail], number(app), number(save), app ? percent(save, app) : '-',
  ]));
}

function renderLoad(pages) {
  if (!pages.some(({ count }) => count)) return empty();
  return element('div', '',
    table(['', '보통', '느린 편', '잰 횟수'], pages.map(({ page, count, p50, p95 }) => [
      PAGES[page], count ? seconds(p50) : '-', count ? seconds(p95) : '-', number(count),
    ])),
    element('p', 'note', '느린 편은 100번 중 95번이 이 시간 안에 떴다는 뜻'),
  );
}

function renderErrors(errors) {
  if (!errors.length) return empty('없음');
  return table(['오류와 코드 위치', '횟수', '마지막'], errors.map(({ detail, total, last }) => [
    detail.replace(' unknown', ' 위치 모름'), number(total),
    koreanTime(last, { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
  ]));
}

function renderWritten({ written, status }) {
  return element('div', '',
    element('p', 'written', element('b', '', `${number(written)}개`), ` / 무료 한도 ${number(status.writtenLimit)}개`),
    bar(Math.min(1, written / status.writtenLimit)),
    element('p', 'note', '매일 오전 9시에 0으로 돌아감. 같은 계정의 다른 서비스가 쓴 것은 안 들어 있음'),
  );
}
