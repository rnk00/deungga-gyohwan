// 화살표를 눌렀을 때 펼쳐지는 입력 칸들. 처음에 커서를 둘 입력 칸이 있으면 돌려줌
import { GIVE_PRESETS, GOAL_EXAMPLES, PENALTY_PRESETS } from './constants.js';
import { createButton, createElement, createText, setPressed } from './dom.js';
import {
  addGive,
  addGoal,
  canAddGive,
  hasGive,
  removeGive,
  removeGoal,
  renameGoal,
  saveState,
  setPenalty,
  state,
} from './state.js';
import { textWidth } from './text.js';
import {
  HOUR_STEP,
  addGiveHours,
  canAddGiveHours,
  canCutGiveHours,
  cutGiveHours,
  formatHours,
  formatItemTime,
  maxGoalHours,
} from './time.js';

const DEFAULT_DAILY_HOURS = 1;
const DEFAULT_WEEKLY_HOURS = 3;
const MAX_GOAL_NAME_LENGTH = 16;
const MAX_GOAL_NAME_SIZE = 40;

export function renderGoalNamePanel(body, { openPanel, closePanel }) {
  const isFirstGoal = !state.goals.length;
  const field = createTextField({
    label: '목표',
    placeholder: GOAL_EXAMPLES[state.goals.length],
    maxLength: MAX_GOAL_NAME_LENGTH,
    submitText: '다음',
    onSubmit: (text) => openPanel({ type: 'goalTime', index: addGoal(text) }),
    sideButton: isFirstGoal ? null : createButton('취소', closePanel),
  });
  body.append(createQuestion('2027년엔 뭐 할 거예요?'), ...field.elements);
  return field.input;
}

export function renderGoalTimePanel(body, { screen, panel, closePanel }) {
  const goal = state.goals[panel.index];
  const nameInput = createGoalNameInput(panel.index, screen.width - 44);

  const changeGoal = (changes) => {
    Object.assign(goal, changes);
    update();
    saveState();
  };
  const changePeriod = (daily) => {
    if (goal.daily === daily) return;
    changeGoal({ daily, hours: daily ? DEFAULT_DAILY_HOURS : DEFAULT_WEEKLY_HOURS });
  };
  const changeHours = (hours) =>
    changeGoal({ hours: Math.min(maxGoalHours(goal), Math.max(HOUR_STEP, hours)) });

  const dailyButton = createButton('매일', () => changePeriod(true));
  const weeklyButton = createButton('일주일에', () => changePeriod(false));
  const cutButton = createButton('−', () => changeHours(goal.hours - HOUR_STEP), { label: '30분 줄이기' });
  const addButton = createButton('+', () => changeHours(goal.hours + HOUR_STEP), { label: '30분 늘리기' });
  const hours = createElement('output');
  const secretButton = createButton('비밀로 하기', () => changeGoal({ secret: !goal.secret }), {
    className: 'secret-toggle',
  });
  const deleteButton = createButton('삭제', () => {
    removeGoal(panel.index);
    closePanel();
  });

  function update() {
    hours.replaceChildren(createText('span', formatHours(goal.hours)));
    cutButton.disabled = goal.hours <= HOUR_STEP;
    addButton.disabled = goal.hours >= maxGoalHours(goal);
    setPressed(dailyButton, Boolean(goal.daily));
    setPressed(weeklyButton, !goal.daily);
    setPressed(secretButton, Boolean(goal.secret));
  }

  update();
  body.append(
    nameInput,
    createElement('div', { className: 'period' }, [dailyButton, weeklyButton]),
    createElement('div', { className: 'stepper' }, [cutButton, hours, addButton]),
    secretButton,
    createActions(deleteButton, createConfirmButton(closePanel)),
  );
}

function createGoalNameInput(index, maxWidth) {
  const goal = state.goals[index];
  const input = createElement('input', { className: 'field', label: '목표 이름' });
  Object.assign(input, {
    value: goal.name,
    maxLength: MAX_GOAL_NAME_LENGTH,
    enterKeyHint: 'done',
    autocomplete: 'off',
  });
  const fitSize = () => {
    const size = Math.min(MAX_GOAL_NAME_SIZE, (maxWidth / textWidth(input.value)) * 0.97);
    input.style.fontSize = `${size}px`;
  };
  input.addEventListener('input', () => {
    renameGoal(index, input.value);
    fitSize();
    saveState();
  });
  input.addEventListener('blur', () => {
    input.value = goal.name;
    fitSize();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) input.blur();
  });
  fitSize();
  return input;
}

export function renderGivePanel(body, context) {
  const { closePanel, finishGives, onGivesChange } = context;
  const refresh = () => {
    saveState();
    body.replaceChildren();
    renderGivePanel(body, context);
    onGivesChange();
  };
  const { gives } = state;

  body.append(createQuestion('대신 뭐 포기할래요? 여러 개도 돼요'), createGiveChoices(refresh));
  if (canAddGive()) {
    const field = createTextField({
      label: '포기할 것',
      placeholder: '직접 입력',
      maxLength: 16,
      submitText: '추가',
      isSmall: true,
      onSubmit: (text) => {
        addGive(text);
        refresh();
      },
    });
    body.append(...field.elements);
  }
  body.append(...gives.map((_, index) => createGiveTimeRow(body, index, refresh)));
  if (gives.length === 1 && canAddGive()) body.append(createQuestion('하나 더 고르면 시간을 나눌 수 있어요'));
  body.append(
    gives.length ? createActions(createConfirmButton(finishGives)) : createButton('취소', closePanel),
  );
}

function createGiveChoices(refresh) {
  const names = new Set([...GIVE_PRESETS, ...state.gives.map((give) => give.name)]);
  const buttons = Array.from(names, (name) => {
    const isPicked = hasGive(name);
    const button = createButton(name, () => {
      if (isPicked) removeGive(name);
      else addGive(name);
      refresh();
    });
    setPressed(button, isPicked);
    button.disabled = !isPicked && !canAddGive();
    return button;
  });
  return createElement('div', { className: 'choices' }, buttons);
}

function createGiveTimeRow(body, index, refresh) {
  const { gives } = state;
  const give = gives[index];
  const name = createText('b', give.name);
  const time = createText('output', formatItemTime(give));
  // 하나뿐이면 시간을 나눌 상대가 없음
  if (gives.length === 1) return createElement('div', { className: 'give-row' }, [name, time]);

  // 칸을 새로 그려도 누르던 버튼에 커서가 남게 함
  const change = (changeHours, buttonIndex) => {
    state.gives = changeHours(state.gives, index);
    refresh();
    const button = body.querySelectorAll('.give-row')[index].querySelectorAll('button')[buttonIndex];
    if (!button.disabled) button.focus({ preventScroll: true });
  };
  const cutButton = createButton('−', () => change(cutGiveHours, 0), { label: `${give.name} 30분 줄이기` });
  const addButton = createButton('+', () => change(addGiveHours, 1), { label: `${give.name} 30분 늘리기` });
  cutButton.disabled = !canCutGiveHours(gives, index);
  addButton.disabled = !canAddGiveHours(gives, index);
  return createElement('div', { className: 'give-row' }, [name, cutButton, time, addButton]);
}

export function renderPenaltyPanel(body, { closePanel }) {
  const choose = (penalty) => {
    setPenalty(penalty);
    closePanel();
  };
  const presets = PENALTY_PRESETS.map((penalty) => createButton(penalty, () => choose(penalty)));
  const field = createTextField({
    label: '어기면 할 것',
    placeholder: '직접 입력',
    maxLength: 14,
    value: state.penalty,
    submitText: '확인',
    isSmall: true,
    onSubmit: choose,
    sideButton: state.penalty
      ? createButton('삭제', () => choose(''))
      : createButton('건너뛰기', closePanel),
  });
  body.append(
    createQuestion('어기면 뭐 할래요?'),
    createElement('div', { className: 'choices' }, presets),
    ...field.elements,
  );
}

const createQuestion = (text) => createElement('p', { className: 'question', text });

const createActions = (...buttons) =>
  createElement('div', { className: 'actions' }, buttons.filter(Boolean));

const createConfirmButton = (onClick) => createButton('확인', onClick, { className: 'primary' });

function createTextField({ label, placeholder, maxLength, value = '', submitText, isSmall, onSubmit, sideButton }) {
  const input = createElement('input', { className: isSmall ? 'field small' : 'field', label });
  Object.assign(input, { placeholder, maxLength, value, enterKeyHint: 'done', autocomplete: 'off' });

  const submit = () => {
    if (input.value.trim()) onSubmit(input.value);
  };
  const submitButton = createButton(submitText, submit, { className: 'submit' });
  const updateSubmitButton = () => {
    submitButton.hidden = !input.value.trim();
  };
  input.addEventListener('input', updateSubmitButton);
  updateSubmitButton();

  const form = createElement('form', {}, [input]);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });
  return { input, elements: [form, createActions(sideButton, submitButton)] };
}
