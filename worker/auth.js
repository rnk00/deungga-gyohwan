// 운영자 확인. 비밀번호는 코드에 없고 Cloudflare의 ADMIN_PASSWORD에만 있음
const COOKIE = 'operator';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const MIN_PASSWORD_LENGTH = 12;

const encoder = new TextEncoder();

export const isPasswordSet = (env) => (env.ADMIN_PASSWORD ?? '').length >= MIN_PASSWORD_LENGTH;

// 서명끼리 비교해서, 걸린 시간으로 비밀번호를 짐작하지 못하게 함
export async function isRightPassword(env, password) {
  if (typeof password !== 'string' || !isPasswordSet(env)) return false;
  return verify(env, 'password', await sign({ ADMIN_PASSWORD: password || ' ' }, 'password'));
}

// 끝나는 시각에 서명을 붙인 값. 비밀번호를 바꾸면 전에 로그인한 것도 풀림
export async function createSession(env, now) {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${await sign(env, `session ${expires}`)}`;
}

export async function isOperator(request, env, now) {
  if (!isPasswordSet(env)) return false;
  const cookies = (request.headers.get('Cookie') ?? '').split(/;\s*/);
  const session = cookies.find((cookie) => cookie.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [expires, signature] = (session ?? '').split('.');
  if (!signature || !(Number(expires) > now)) return false;
  return verify(env, `session ${expires}`, signature);
}

export const sessionCookie = (session, maxAge = SESSION_SECONDS) =>
  `${COOKIE}=${session}; Path=/api/admin; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

const importKey = (env) =>
  crypto.subtle.importKey('raw', encoder.encode(env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);

async function sign(env, text) {
  const signature = await crypto.subtle.sign('HMAC', await importKey(env), encoder.encode(text));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function verify(env, text, signature) {
  if (!/^[0-9a-f]{64}$/.test(signature)) return false;
  const bytes = Uint8Array.from(signature.match(/../g), (hex) => parseInt(hex, 16));
  return crypto.subtle.verify('HMAC', await importKey(env), bytes, encoder.encode(text));
}
