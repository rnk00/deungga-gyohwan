// 운영자 화면. 숫자는 로그인한 뒤에만 서버가 보내 줌
import { renderSummary } from './render.js';

const OPERATOR_KEY = 'deungga2027-operator';
const LOGIN_MESSAGES = {
  401: '비밀번호가 달라',
  429: '너무 많이 시도했어. 1분 뒤에 다시 해 줘',
  503: '비밀번호를 아직 안 정했어. README의 운영자 페이지를 봐 줘',
};

const byId = (id) => document.getElementById(id);
const periodButtons = [...document.querySelectorAll('[data-period]')];
let period = 'today';
let requestNumber = 0;

async function load() {
  const current = ++requestNumber;
  periodButtons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.period === period));
  byId('updated').textContent = '불러오는 중';
  byId('content').classList.add('loading');
  let response = null;
  let summary = null;
  try {
    response = await fetch(`/api/admin/summary?period=${period}`, { cache: 'no-store' });
    if (response.ok) summary = await response.json();
  } catch {
    // 연결이 끊긴 경우. 아래에서 실패로 보여 줌
  }
  // 기간을 빠르게 바꾸면 늦게 온 앞의 답은 버림
  if (current !== requestNumber) return;
  if (response?.status === 401) {
    showLogin();
    return;
  }
  byId('login').hidden = true;
  byId('dashboard').hidden = false;
  byId('content').classList.remove('loading');
  if (!summary) {
    byId('updated').textContent = '';
    showFailure();
    return;
  }
  // 운영자가 앱을 써 봐도 숫자에 안 섞이게 함
  localStorage.setItem(OPERATOR_KEY, '1');
  const time = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit' });
  byId('updated').textContent = `${time.format(summary.now)} 기준`;
  byId('content').replaceChildren(...renderSummary(summary, period));
}

function showFailure() {
  const message = document.createElement('p');
  message.className = 'failure';
  message.textContent = '숫자를 못 불러왔어. 새로 고침을 눌러 줘';
  byId('content').replaceChildren(message);
}

function showLogin() {
  byId('dashboard').hidden = true;
  byId('content').replaceChildren();
  byId('login').hidden = false;
  byId('password').focus();
}

byId('login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.target.querySelector('button');
  button.disabled = true;
  byId('login-message').textContent = '';
  let status = 0;
  try {
    ({ status } = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: byId('password').value }),
    }));
  } catch {
    // 연결이 끊긴 경우
  }
  button.disabled = false;
  if (status !== 200) {
    byId('login-message').textContent = LOGIN_MESSAGES[status] ?? '연결이 안 돼. 다시 해 줘';
    return;
  }
  byId('password').value = '';
  load();
});

byId('logout').addEventListener('click', async () => {
  try {
    const { ok } = await fetch('/api/admin/logout', { method: 'POST' });
    if (ok) showLogin();
  } catch {
    showFailure();
  }
});

byId('refresh').addEventListener('click', load);
periodButtons.forEach((button) =>
  button.addEventListener('click', () => {
    period = button.dataset.period;
    load();
  }),
);

load();
