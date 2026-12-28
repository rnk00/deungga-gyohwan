// 사용자가 적은 내용. 이 기기의 브라우저에만 저장함
import { DEFAULT_COLOR, MAX_GIVES, MAX_GOALS } from './constants.js';
import { balanceGiveHours, maxGiveCount, totalHours } from './time.js';

const STORAGE_KEY = 'deungga2027';

const emptyState = () => ({ name: '', goals: [], gives: [], penalty: '', color: DEFAULT_COLOR });

export const state = emptyState();

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return;
    if (typeof saved.name === 'string') state.name = saved.name;
    if (typeof saved.penalty === 'string') state.penalty = saved.penalty;
    if (/^#[0-9a-f]{6}$/i.test(saved.color)) state.color = saved.color;
    state.goals = validItems(saved.goals, MAX_GOALS);
    state.gives = validItems(saved.gives, MAX_GIVES);
  } catch {
    // 저장된 내용을 못 읽으면 처음부터 시작함
  }
}

function validItems(items, maxCount) {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => item?.name && item.hours > 0).slice(0, maxCount);
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 저장이 막힌 브라우저에서도 이미지는 만들 수 있게 그냥 넘어감
  }
}

export function resetState() {
  Object.assign(state, emptyState());
}

export const isComplete = () => state.goals.length > 0 && state.gives.length > 0;

export const canAddGive = () => state.gives.length < maxGiveCount(state.goals);

// 목표를 더하고 그 순서를 돌려줌. 이미 있으면 있던 것의 순서를 돌려줌
export function addGoal(text) {
  const name = tidy(text);
  const existing = state.goals.findIndex((goal) => goal.name === name);
  if (existing >= 0) return existing;
  state.goals.push({ name, daily: true, hours: 1, secret: false });
  return state.goals.length - 1;
}

// 다 지운 채로 두면 원래 이름을 남김
export function renameGoal(index, text) {
  const name = tidy(text);
  if (name) state.goals[index].name = name;
}

export function removeGoal(index) {
  state.goals.splice(index, 1);
}

export const hasGive = (text) => state.gives.some((give) => give.name === tidy(text));

export function addGive(text) {
  if (hasGive(text) || !canAddGive()) return;
  const { gives } = state;
  const averageHours = gives.length ? totalHours(gives) / gives.length : 1;
  gives.push({ name: tidy(text), hours: averageHours });
  balanceGives();
}

export function removeGive(name) {
  state.gives = state.gives.filter((give) => give.name !== name);
  balanceGives();
}

export function balanceGives() {
  state.gives = balanceGiveHours(state.goals, state.gives);
}

export function setPenalty(text) {
  state.penalty = tidy(text);
}

const tidy = (text) => text.trim().replace(/\s+/g, ' ');
