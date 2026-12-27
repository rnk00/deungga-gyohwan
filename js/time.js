// 시간 계산. 화면과 상관없는 순수 함수만 둠
import { MAX_GIVES } from './constants.js';

export const HOUR_STEP = 0.5;

const DAYS_PER_WEEK = 7;
const MAX_HOURS_PER_DAY = 12;
const MAX_HOURS_PER_WEEK = 40;
const ROUNDING_ERROR = 1e-9;

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

export const weeklyHours = (item) => item.hours * (item.daily ? DAYS_PER_WEEK : 1);

export const totalHours = (items) => sum(items.map(weeklyHours));

export const maxGoalHours = (goal) => (goal.daily ? MAX_HOURS_PER_DAY : MAX_HOURS_PER_WEEK);

export const formatHours = (hours) => (hours === HOUR_STEP ? '30분' : `${hours}시간`);

// 매일 똑같이 나눌 수 있으면 '하루', 아니면 '주' 단위로 씀
export function formatItemTime(item) {
  const hours = weeklyHours(item);
  const splitsEvenlyByDay = hours % (DAYS_PER_WEEK * HOUR_STEP) === 0;
  return splitsEvenlyByDay ? `하루 ${formatHours(hours / DAYS_PER_WEEK)}` : `주 ${formatHours(hours)}`;
}

// 하나에 30분은 있어야 해서, 목표 시간이 짧으면 고를 수 있는 개수도 줄어듦
export const maxGiveCount = (goals) => Math.min(MAX_GIVES, totalHours(goals) / HOUR_STEP);

// 포기할 시간의 합을 목표 시간에 맞춤. 지금 비율을 지키면서 되도록 1시간 단위로 나눔
export function balanceGiveHours(goals, gives) {
  const target = totalHours(goals);
  if (!target || !gives.length) return gives;

  const kept = gives.slice(0, target / HOUR_STEP);
  if (totalHours(kept) === target) return kept;

  const canUseWholeHours = Number.isInteger(target) && kept.length <= target;
  const unit = canUseWholeHours ? 1 : HOUR_STEP;
  const counts = splitByWeight(target / unit, kept.map((give) => give.hours));
  return kept.map((give, index) => ({ ...give, hours: counts[index] * unit }));
}

// total을 weights 비율대로 1 이상의 정수로 나눔
function splitByWeight(total, weights) {
  const weightSum = sum(weights) || 1;
  const ideals = weights.map((weight) => (weight / weightSum) * total);
  const counts = ideals.map((ideal) => Math.max(1, Math.floor(ideal + ROUNDING_ERROR)));

  let remaining = total - sum(counts);
  for (; remaining > 0; remaining--) counts[mostShortIndex(ideals, counts)]++;
  for (; remaining < 0; remaining++) counts[counts.indexOf(Math.max(...counts))]--;
  return counts;
}

function mostShortIndex(ideals, counts) {
  const shortage = (index) => ideals[index] - counts[index];
  return ideals.reduce(
    (best, _, index) => (shortage(index) > shortage(best) + ROUNDING_ERROR ? index : best),
    0,
  );
}

export function canAddGiveHours(gives, index) {
  return gives.some((give, other) => other !== index && give.hours > HOUR_STEP);
}

export const canCutGiveHours = (gives, index) => gives[index].hours > HOUR_STEP;

// 하나를 30분 늘리면 제일 긴 것에서 빼고, 줄이면 제일 짧은 것에 더해서 합을 지킴
export function addGiveHours(gives, index) {
  if (!canAddGiveHours(gives, index)) return gives;
  const longest = pickOther(gives, index, (a, b) => a.hours > b.hours);
  return moveHours(gives, longest, index);
}

export function cutGiveHours(gives, index) {
  if (!canCutGiveHours(gives, index)) return gives;
  const shortest = pickOther(gives, index, (a, b) => a.hours < b.hours);
  return moveHours(gives, index, shortest);
}

function pickOther(gives, excluded, isBetter) {
  const others = gives.map((_, index) => index).filter((index) => index !== excluded);
  return others.reduce((best, index) => (isBetter(gives[index], gives[best]) ? index : best));
}

function moveHours(gives, from, to) {
  return gives.map((give, index) => {
    if (index === from) return { ...give, hours: give.hours - HOUR_STEP };
    if (index === to) return { ...give, hours: give.hours + HOUR_STEP };
    return give;
  });
}
