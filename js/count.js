// 운영자 페이지에서 볼 횟수를 보냄. 이름, 목표, 포기할 것은 보내지 않음
import { browserPlace, visitSource } from './browser.js';

const ENDPOINT = '/api/count';
const COUNTED_KEY = 'deungga2027-counted';
// 운영자 페이지에 로그인한 브라우저에 남음. 있으면 세지 않음
const OPERATOR_KEY = 'deungga2027-operator';
const SEND_DELAY = 400;
const MAX_ERRORS = 5;
const LOAD_STEP = 250;
const MAX_LOAD = 10000;

const isTouchDevice = matchMedia('(pointer:coarse)').matches;
const place = browserPlace(navigator.userAgent, isTouchDevice);
let waiting = [];
let timer = 0;
let errorCount = 0;

// 할 때마다 셈. 이 브라우저에서 처음이면 사람 수에도 들어감
export function count(name, detail = place) {
  if (isOperator()) return;
  waiting.push({ name, detail, isFirst: markCounted(name) });
  timer ||= setTimeout(send, SEND_DELAY);
}

// 이 브라우저에서 처음일 때만 셈
export function countOnce(name, detail) {
  if (!readCounted().includes(name)) count(name, detail);
}

export function countVisit(page) {
  count(page);
  countOnce('from', visitSource(document.referrer, place, location.origin));
}

export function countLoadTime(page, milliseconds) {
  if (document.hidden) return;
  const rounded = Math.ceil(milliseconds / LOAD_STEP) * LOAD_STEP;
  count('load', `${page}:${Math.min(MAX_LOAD, Math.max(LOAD_STEP, rounded))}`);
}

function send() {
  clearTimeout(timer);
  timer = 0;
  while (waiting.length) navigator.sendBeacon?.(ENDPOINT, JSON.stringify(waiting.splice(0, 10)));
}

// 오류 문구에는 적은 내용이 섞일 수 있어서, 오류 종류와 코드 위치만 보냄
function countError(error, file = '', line = 0) {
  const found = file ? { file, line } : findPlace(error?.stack);
  // 브라우저 확장 프로그램이 낸 오류는 세지 않음
  if (found && !found.file.startsWith(`${location.origin}/`)) return;
  if (errorCount++ >= MAX_ERRORS) return;
  const type = /^[A-Za-z]{1,40}$/.test(error?.name) ? error.name : 'Error';
  count('error', `${type} ${found ? `${new URL(found.file).pathname}:${found.line}` : 'unknown'}`);
}

function findPlace(stack = '') {
  const match = String(stack).match(/(https?:\/\/[^\s()]+?):(\d+):\d+/);
  return match && { file: match[1], line: match[2] };
}

function readCounted() {
  try {
    const counted = JSON.parse(localStorage.getItem(COUNTED_KEY));
    return Array.isArray(counted) ? counted : [];
  } catch {
    return [];
  }
}

function markCounted(name) {
  const counted = readCounted();
  if (counted.includes(name)) return false;
  try {
    localStorage.setItem(COUNTED_KEY, JSON.stringify([...counted, name]));
    return true;
  } catch {
    return false;
  }
}

function isOperator() {
  try {
    return localStorage.getItem(OPERATOR_KEY) === '1';
  } catch {
    return false;
  }
}

addEventListener('error', (event) => countError(event.error, event.filename, event.lineno));
addEventListener('unhandledrejection', (event) => countError(event.reason));
addEventListener('pagehide', send);
