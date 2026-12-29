// /api 주소만 처리함. 나머지 파일은 Cloudflare가 바로 보내 줌
import { createSession, isOperator, isPasswordSet, isRightPassword, sessionCookie } from './auth.js';
import { readItems, saveItems } from './counts.js';
import { PERIODS, loadSummary } from './summary.js';

const ROUTES = {
  'POST /api/count': count,
  'POST /api/admin/login': login,
  'POST /api/admin/logout': logout,
  'GET /api/admin/summary': summary,
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const handle = ROUTES[`${request.method} ${pathname}`];
    if (!handle) return new Response('Not found', { status: 404 });
    if (request.method === 'POST' && !isSameSite(request)) return reply({ error: 'forbidden' }, 403);
    try {
      return await handle(request, env);
    } catch (error) {
      console.error(pathname, error.name, error.message);
      return reply({ error: 'failed' }, 500);
    }
  },
};

async function count(request, env) {
  if (await isOverLimit(env.COUNT_LIMIT, request)) return reply({ error: 'too many' }, 429);
  const items = readItems(await request.text());
  if (!items) return reply({ error: 'bad request' }, 400);
  await saveItems(env.DB, items, Date.now());
  return new Response(null, { status: 204 });
}

async function login(request, env) {
  if (await isOverLimit(env.LOGIN_LIMIT, request)) return reply({ error: 'too many' }, 429);
  if (!isPasswordSet(env)) return reply({ error: 'no password' }, 503);
  const { password } = await request.json().catch(() => ({}));
  if (!(await isRightPassword(env, password))) return reply({ error: 'wrong password' }, 401);
  return reply({}, 200, { 'Set-Cookie': sessionCookie(await createSession(env, Date.now())) });
}

function logout() {
  return reply({}, 200, { 'Set-Cookie': sessionCookie('', 0) });
}

async function summary(request, env) {
  if (!(await isOperator(request, env, Date.now()))) return reply({ error: 'login' }, 401);
  const period = new URL(request.url).searchParams.get('period');
  if (!Object.hasOwn(PERIODS, period)) return reply({ error: 'bad request' }, 400);
  return reply(await loadSummary(env.DB, PERIODS[period], Date.now()));
}

const isOverLimit = async (limiter, request) =>
  !(await limiter.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'local' })).success;

const isSameSite = (request) => request.headers.get('Origin') === new URL(request.url).origin;

const reply = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...headers } });
