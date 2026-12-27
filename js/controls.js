// 맨 아래의 색 고르기, 이미지 저장, 처음부터
import { COLOR_PRESETS } from './constants.js';
import { byId, createButton, createElement, setPressed } from './dom.js';
import { saveImage } from './image.js';
import { isComplete, saveState, state } from './state.js';

const RESET_CONFIRM_MS = 4000;
const SAVED_MESSAGE_MS = 1800;

export function renderControls(container, { onColorChange, onReset }) {
  const actions = createElement('div', { className: 'actions' });
  if (isComplete()) {
    container.append(createColorPicker(onColorChange));
    actions.append(createSaveButton());
  }
  actions.append(createResetButton(onReset));
  container.append(actions);
}

function createColorPicker(onColorChange) {
  const presetButtons = COLOR_PRESETS.map(({ name, hex }) => {
    const button = createButton(null, () => pick(hex), { label: name });
    button.append(createSwatch(hex));
    return button;
  });
  const customInput = createElement('input', { label: '색 직접 고르기' });
  Object.assign(customInput, { type: 'color', value: state.color });
  customInput.addEventListener('input', () => pick(customInput.value));
  const customSwatch = createSwatch(state.color);
  const customPicker = createElement('label', {}, [customSwatch, customInput]);

  function pick(color) {
    state.color = color;
    saveState();
    onColorChange();
    markPicked();
  }

  function markPicked() {
    COLOR_PRESETS.forEach(({ hex }, index) => {
      const isPicked = hex === state.color;
      presetButtons[index].classList.toggle('picked', isPicked);
      setPressed(presetButtons[index], isPicked);
    });
    const isCustom = COLOR_PRESETS.every(({ hex }) => hex !== state.color);
    customPicker.classList.toggle('picked', isCustom);
    customSwatch.style.setProperty('--swatch', state.color);
  }

  markPicked();
  const picker = createElement('div', { className: 'colors', label: '색' }, [...presetButtons, customPicker]);
  picker.setAttribute('role', 'group');
  return picker;
}

function createSwatch(color) {
  const swatch = createElement('i');
  swatch.style.setProperty('--swatch', color);
  return swatch;
}

function createSaveButton() {
  const label = '이미지 저장';
  const button = createButton(label, async () => {
    if ((await saveImage()) !== 'downloaded') return;
    button.textContent = '저장했어';
    byId('status').textContent = '저장했어';
    setTimeout(() => {
      button.textContent = label;
    }, SAVED_MESSAGE_MS);
  }, { className: 'primary' });
  return button;
}

// 실수로 다 지우지 않게 두 번 눌러야 함. 시간이 지나면 처음 상태로 돌아감
function createResetButton(onReset) {
  const label = '처음부터';
  let isConfirming = false;
  const button = createButton(label, () => {
    if (isConfirming) {
      onReset();
      return;
    }
    isConfirming = true;
    button.textContent = '다 지울까?';
    setTimeout(() => {
      isConfirming = false;
      button.textContent = label;
    }, RESET_CONFIRM_MS);
  }, { className: 'reset' });
  return button;
}
