// 지금 상태 판단. 최근 24시간을 봄. 기준은 여기서만 바꿈
import { loadTimes, sumOf } from './summary.js';

export const LIMITS = {
  // 화면이 뜨기까지 걸린 시간의 느린 편(p95)
  loadMs: { warning: 3000, problem: 5000 },
  // 화면을 연 횟수에 비해 오류가 난 비율
  errorRate: { warning: 0.01, problem: 0.05 },
  // Cloudflare 무료 요금제에서 하루에 남길 수 있는 기록
  written: { warning: 80000, problem: 100000 },
  // 이보다 적게 열렸으면 비율과 속도로 판단하지 않음
  minOpens: 20,
};

export function judgeStatus({ recent, written }) {
  const opens = sumOf(recent, 'intro', 'total') + sumOf(recent, 'app', 'total');
  const errors = sumOf(recent, 'error', 'total');
  const { p95 } = loadTimes(recent);
  const levels = { written: levelOf(written, LIMITS.written) };
  if (opens >= LIMITS.minOpens) {
    levels.errorRate = levelOf(errors / opens, LIMITS.errorRate);
    levels.loadMs = levelOf(p95 ?? 0, LIMITS.loadMs);
  }
  const found = Object.values(levels);
  const level = ['problem', 'warning'].find((name) => found.includes(name)) ?? 'good';
  return {
    level,
    reasons: Object.keys(levels).filter((key) => levels[key] !== 'good'),
    opens,
    errors,
    p95,
    writtenLimit: LIMITS.written.problem,
  };
}

const levelOf = (value, { warning, problem }) =>
  value > problem ? 'problem' : value > warning ? 'warning' : 'good';
