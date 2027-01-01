// 화면 전체. 어떤 칸이 열려 있는지에 따라 각 칸의 높이와 내용을 정함
import {
  renderCompactGives,
  renderCompactGoals,
  renderGiveArtwork,
  renderGoalArtwork,
  renderPenaltyArtwork,
  renderSiteLink,
} from './arrows.js';
import { MARGIN, TITLE, WIDTH, artworkFrames, titleSize } from './artwork.js';
import { countOnce } from './count.js';
import { MAX_GOALS } from './constants.js';
import { goalColors } from './color.js';
import { renderControls } from './controls.js';
import { byId, createButton } from './dom.js';
import { renderGivePanel, renderGoalNamePanel, renderGoalTimePanel, renderPenaltyPanel } from './panels.js';
import { balanceGives, isComplete, resetState, saveState, state } from './state.js';
import { textBaseline, textWidth } from './text.js';

// 칸을 열었을 때의 제목. 닫혀 있을 때는 저장 이미지와 같은 자리에 둠
const PANEL_TITLE = { height: 60, paddingTop: 8, margin: 20, maxSize: 25 };
const PENALTY_PROMPT_HEIGHT = 64;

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
// scale: 저장 이미지의 길이를 화면 길이로 바꾸는 비율
let screen = { width: 0, height: 0, scale: 0 };
let isStarted = false;
let wasComplete = false;
// 벌칙은 화면 아래에 있어 놓치기 쉬워서, 포기할 것을 고른 뒤 한 번 이어서 물어봄
let hasAskedPenalty = false;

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
  byId('add-goal').addEventListener('click', () => openPanel({ type: 'goalName' }));
  window.addEventListener('resize', handleResize);
  window.visualViewport?.addEventListener('resize', () => {
    handleResize();
    if (panel) scrollTo(0, 0);
  });

  hasAskedPenalty = isComplete();
  measureScreen();
  render();
  isStarted = true;
}

function openPanel(nextPanel) {
  panel = nextPanel;
  if (panel?.type === 'penalty') hasAskedPenalty = true;
  render();
}

const closePanel = () => openPanel(null);

const finishGives = () => openPanel(state.penalty || hasAskedPenalty ? null : { type: 'penalty' });

function reset() {
  resetState();
  byId('name').value = '';
  wasComplete = false;
  hasAskedPenalty = false;
  closePanel();
}

function render() {
  if (!state.goals.length && panel?.type !== 'goalName') panel = { type: 'goalName' };
  balanceGives();
  paintColors();

  byId('app').classList.toggle('overview', !panel);
  if (panel) scrollTo(0, 0);
  fitTitle();
  placeSections();
  const focusTarget = panel ? renderOpenPanel() : renderOverview();
  renderAddGoal();
  byId('site-link').replaceChildren();
  if (!panel && isComplete()) renderSiteLink(byId('site-link'), { scale: screen.scale });
  renderBottom();
  paintGiveArrow();
  saveState();
  if (state.goals.length) countOnce('goal');
  if (isComplete()) countOnce('complete');
  celebrateCompletion();
  // 처음 열자마자 키보드가 올라오지 않게 함
  if (isStarted) focusTarget?.focus({ preventScroll: true });
}

function placeSections() {
  if (panel) {
    const heights = panelHeights();
    SECTION_IDS.forEach((id, index) => placeSection(id, 0, heights[index]));
    return;
  }
  const { scale } = screen;
  const { give, goal, penalty } = artworkFrames();
  placeSection('give', 0, give.height * scale);
  placeSection('goal', (goal.top - give.top - give.height) * scale, goal.height * scale);
  const penaltyGap = (penalty.top - goal.top - goal.height) * scale;
  placeSection('penalty', penaltyGap, state.penalty ? penalty.height * scale : promptHeight());
}

function placeSection(id, gap, height) {
  Object.assign(byId(id).style, { marginTop: `${gap}px`, height: `${height}px` });
}

const panelHeights = () =>
  PANELS[panel.type].ratios.map((ratio) => (screen.height - PANEL_TITLE.height) * ratio);

// 벌칙이 없으면 저장 이미지에도 띠가 없어서, 묻는 버튼을 이미지 바로 아래에 둠
const promptHeight = () => (isComplete() ? PENALTY_PROMPT_HEIGHT : 0);

function clearSections(openSectionId) {
  for (const id of SECTION_IDS) {
    byId(id).classList.toggle('open', id === openSectionId);
    bodyOf(id).replaceChildren();
    bodyOf(id).scrollTop = 0;
  }
}

function renderOpenPanel() {
  const { sectionId, render: renderPanel } = PANELS[panel.type];
  const [giveHeight, goalHeight] = panelHeights();
  clearSections(sectionId);
  if (sectionId !== 'goal') renderCompactGoals(bodyOf('goal'), { screen, height: goalHeight, openPanel });
  if (sectionId !== 'give') renderCompactGives(bodyOf('give'), { screen, height: giveHeight, openPanel });
  return renderPanel(bodyOf(sectionId), {
    screen,
    panel,
    openPanel,
    closePanel,
    finishGives,
    onGivesChange: paintGiveArrow,
  });
}

function renderOverview() {
  const options = { scale: screen.scale, openPanel };
  clearSections(null);
  renderGoalArtwork(bodyOf('goal'), options);
  renderGiveArtwork(bodyOf('give'), options);
  if (state.penalty) renderPenaltyArtwork(bodyOf('penalty'), options);
  else if (isComplete()) renderPenaltyPrompt();
}

function renderPenaltyPrompt() {
  bodyOf('penalty').append(
    createButton('+ 어기면 뭐 할래요?', () => openPanel({ type: 'penalty' }), { className: 'penalty-prompt' }),
  );
}

// 목표 화살표 아래의 빈자리에 둬서 다른 것의 배치를 밀지 않음
function renderAddGoal() {
  const button = byId('add-goal');
  button.hidden = Boolean(panel) || state.goals.length >= MAX_GOALS;
  button.style.top = `${artworkFrames().goal.bodyBottom * screen.scale}px`;
  button.style.right = `${MARGIN * screen.scale}px`;
}

function renderBottom() {
  const controls = byId('controls');
  controls.replaceChildren();
  controls.hidden = Boolean(panel);
  if (panel) return;
  renderControls(controls, {
    onColorChange: changeColor,
    onReset: reset,
    openPenalty: () => openPanel({ type: 'penalty' }),
  });
}

function changeColor() {
  paintColors();
  bodyOf('goal').replaceChildren();
  renderGoalArtwork(bodyOf('goal'), { scale: screen.scale, openPanel });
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
  const name = nameInput.value || nameInput.placeholder;
  const title = `${name}의 2027 등가교환`;
  nameInput.style.width = `${textWidth(name) + 0.08}em`;

  if (panel) {
    const { height, paddingTop, margin, maxSize } = PANEL_TITLE;
    const size = Math.min(maxSize, (screen.width - margin * 2) / textWidth(title));
    placeTitle({ height, paddingTop, margin, size });
    return;
  }
  const { scale } = screen;
  const height = artworkFrames().give.top * scale;
  const size = titleSize(title) * scale;
  const center = TITLE.baseline * scale - textBaseline() * size;
  placeTitle({ height, paddingTop: center * 2 - height, margin: MARGIN * scale, size });
}

function placeTitle({ height, paddingTop, margin, size }) {
  Object.assign(byId('title').style, {
    height: `${height}px`,
    padding: `${paddingTop}px ${margin}px 0`,
    fontSize: `${size}px`,
  });
}

function measureScreen() {
  const width = byId('app').clientWidth;
  const height = Math.floor(window.visualViewport?.height ?? innerHeight);
  screen = { width, height, scale: width / WIDTH };
  byId('app').style.setProperty('--screen-height', `${height}px`);
}

// 키보드가 올라올 때 다시 그리면 적던 글이 지워져서, 입력 중에는 높이만 맞춤
// 닫혀 있을 때의 배치는 폭으로만 정해져서, 스크롤로 주소창이 접힐 때는 다시 그리지 않음
function handleResize() {
  const previousWidth = screen.width;
  measureScreen();
  if (panel) {
    fitTitle();
    placeSections();
  } else if (screen.width !== previousWidth) {
    render();
  }
}
