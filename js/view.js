// 화면 전체. 어떤 칸이 열려 있는지에 따라 각 칸의 높이와 내용을 정함
import { renderGiveArrow, renderGoalArrow } from './arrows.js';
import { goalColors } from './color.js';
import { renderControls } from './controls.js';
import { byId, createButton } from './dom.js';
import { renderGivePanel, renderGoalNamePanel, renderGoalTimePanel, renderPenaltyPanel } from './panels.js';
import { balanceGives, isComplete, resetState, saveState, state } from './state.js';
import { textWidth } from './text.js';

const MAX_WIDTH = 480;
const TITLE_HEIGHT = 60;
const MAX_TITLE_SIZE = 25;
const BAND_HEIGHT = 64;
const CONTROLS_HEIGHT = 64;
const CONTROLS_HEIGHT_WITH_COLORS = 120;

const SECTION_IDS = ['give', 'goal', 'penalty'];

// ratios: 칸이 열렸을 때 [포기할 것, 목표, 벌칙]이 차지하는 높이 비율
const GOAL_RATIOS = [0.24, 0.76, 0];
const PANELS = {
  goalName: { sectionId: 'goal', ratios: GOAL_RATIOS, render: renderGoalNamePanel },
  goalTime: { sectionId: 'goal', ratios: GOAL_RATIOS, render: renderGoalTimePanel },
  give: { sectionId: 'give', ratios: [0.76, 0.24, 0], render: renderGivePanel },
  penalty: { sectionId: 'penalty', ratios: [0.2, 0.2, 0.6], render: renderPenaltyPanel },
};

// 열려 있는 칸. { type: PANELS의 이름, index: 목표 순서 } 이고 없으면 null
let panel = null;
let screen = { width: 0, height: 0 };
let isStarted = false;
let wasComplete = false;

const bodyOf = (sectionId) => byId(sectionId).querySelector('.body');

export function startView() {
  const nameInput = byId('name');
  nameInput.value = state.name;
  nameInput.addEventListener('input', () => {
    state.name = nameInput.value.trim();
    fitTitle();
    saveState();
  });
  nameInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) nameInput.blur();
  });
  window.addEventListener('resize', handleResize);
  window.visualViewport?.addEventListener('resize', () => {
    handleResize();
    scrollTo(0, 0);
  });

  measureScreen();
  fitTitle();
  render();
  isStarted = true;
}

function openPanel(nextPanel) {
  panel = nextPanel;
  render();
}

const closePanel = () => openPanel(null);

function reset() {
  resetState();
  byId('name').value = '';
  fitTitle();
  wasComplete = false;
  closePanel();
}

function render() {
  if (!state.goals.length && panel?.type !== 'goalName') panel = { type: 'goalName' };
  balanceGives();
  paintColors();

  const heights = sectionHeights();
  setSectionHeights(heights);
  const focusTarget = panel ? renderOpenPanel(heights) : renderOverview(heights);
  renderBottom();
  paintGiveArrow();
  saveState();
  celebrateCompletion();
  // 처음 열자마자 키보드가 올라오지 않게 함
  if (isStarted) focusTarget?.focus({ preventScroll: true });
}

function sectionHeights() {
  const available = screen.height - TITLE_HEIGHT;
  if (panel) return PANELS[panel.type].ratios.map((ratio) => available * ratio);
  if (!isComplete()) {
    const half = (available - CONTROLS_HEIGHT) / 2;
    return [half, half, 0];
  }
  const half = (available - CONTROLS_HEIGHT_WITH_COLORS - BAND_HEIGHT) / 2;
  return [half, half, BAND_HEIGHT];
}

function setSectionHeights(heights) {
  SECTION_IDS.forEach((id, index) => {
    byId(id).style.height = `${heights[index]}px`;
  });
}

function clearSections(openSectionId) {
  for (const id of SECTION_IDS) {
    byId(id).classList.toggle('open', id === openSectionId);
    bodyOf(id).replaceChildren();
    bodyOf(id).scrollTop = 0;
  }
}

function renderOpenPanel(heights) {
  const { sectionId, render: renderPanel } = PANELS[panel.type];
  clearSections(sectionId);
  renderArrows(heights, sectionId);
  return renderPanel(bodyOf(sectionId), {
    screen,
    panel,
    openPanel,
    closePanel,
    onGivesChange: paintGiveArrow,
  });
}

function renderOverview(heights) {
  clearSections(null);
  renderArrows(heights, null);
  if (isComplete()) renderPenaltyBand();
}

function renderArrows([giveHeight, goalHeight], openSectionId) {
  const options = { screen, compact: openSectionId !== null, openPanel };
  // 포기할 것이 목표보다 커 보이지 않게, 목표를 먼저 그리고 그 크기를 넘겨줌
  let goalSize = Infinity;
  if (openSectionId !== 'goal') {
    goalSize = renderGoalArrow(bodyOf('goal'), { ...options, height: goalHeight });
  }
  if (openSectionId !== 'give') {
    renderGiveArrow(bodyOf('give'), { ...options, height: giveHeight, goalSize });
  }
}

function renderPenaltyBand() {
  const text = state.penalty ? `어기면 ${state.penalty}` : '+ 어기면 뭐 할래?';
  const band = createButton(text, () => openPanel({ type: 'penalty' }), { className: 'penalty-band' });
  const maxSize = state.penalty ? 34 : 24;
  band.style.fontSize = `${Math.min(maxSize, (screen.width - 44) / textWidth(text))}px`;
  bodyOf('penalty').append(band);
}

function renderBottom() {
  const controls = byId('controls');
  controls.replaceChildren();
  controls.hidden = Boolean(panel);
  if (!panel) renderControls(controls, { onColorChange: paintColors, onReset: reset });
}

function paintColors() {
  const { arrow, text } = goalColors(state.color);
  byId('app').style.setProperty('--goal', arrow);
  byId('app').style.setProperty('--goal-text', text);
}

// 포기할 것을 고르기 전에는 화살표가 비어 있다가, 고르면 회색으로 채워짐
function paintGiveArrow() {
  byId('give').style.setProperty('--filled', state.gives.length ? '100%' : '0%');
}

function celebrateCompletion() {
  if (panel) {
    byId('app').classList.remove('completed');
    return;
  }
  const isJustCompleted = isComplete() && !wasComplete;
  byId('app').classList.toggle('completed', isJustCompleted);
  if (isJustCompleted) byId('status').textContent = '교환 성립';
  wasComplete = isComplete();
}

function fitTitle() {
  const nameInput = byId('name');
  const nameWidth = textWidth(nameInput.value || nameInput.placeholder) + 0.08;
  const titleWidth = nameWidth + textWidth('의 2027 등가교환');
  nameInput.style.width = `${nameWidth}em`;
  byId('title').style.fontSize = `${Math.min(MAX_TITLE_SIZE, (screen.width - 44) / titleWidth)}px`;
}

function measureScreen() {
  const height = Math.round(window.visualViewport?.height ?? innerHeight);
  screen = { width: Math.min(MAX_WIDTH, innerWidth), height };
  byId('app').style.setProperty('--screen-height', `${height}px`);
}

// 키보드가 올라올 때 다시 그리면 적던 글이 지워져서, 입력 중에는 높이만 맞춤
function handleResize() {
  measureScreen();
  fitTitle();
  if (panel) setSectionHeights(sectionHeights());
  else if (document.activeElement !== byId('name')) render();
}
