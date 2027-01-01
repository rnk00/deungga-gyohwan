// 이미지 아래의 색 고르기, 이미지 저장, 링크 복사, 처음부터
import { count } from './count.js';
import { COLOR_PRESETS } from './constants.js';
import { byId, createButton, createElement, setPressed } from './dom.js';
import { saveImage } from './image.js';
import { copySiteLink } from './site-link.js';
import { isComplete, saveState, state } from './state.js';

const RESET_CONFIRM_MS = 4000;
const DONE_MESSAGE_MS = 1800;

// 링크 복사는 이미지를 한 번 저장한 뒤부터 보여 줌
let hasSaved = false;
// 벌칙 없이 저장하겠다고 한 번 답하면 다시 묻지 않음
let canSkipPenalty = false;

export function renderControls(container, { onColorChange, onReset, openPenalty }) {
  const resetButton = createResetButton(() => {
    hasSaved = false;
    canSkipPenalty = false;
    onReset();
  });
  if (!isComplete()) {
    container.append(createElement('div', { className: 'actions' }, [resetButton]));
    return;
  }
  const linkButton = createLinkButton();
  const saveButton = createSaveButton({
    openPenalty,
    onSaved: () => {
      hasSaved = true;
      linkButton.hidden = false;
    },
  });
  container.append(
    createColorPicker(onColorChange),
    createElement('div', { className: 'actions' }, [saveButton, resetButton]),
    linkButton,
  );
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

function createSaveButton({ openPenalty, onSaved }) {
  const save = async () => {
    const result = await saveImage();
    count('way', result);
    if (result === 'cancelled') return;
    count('save');
    onSaved();
    if (result === 'downloaded') showDone(button, '저장했어요');
  };
  const button = createButton('이미지 저장', () => {
    if (state.penalty || canSkipPenalty) save();
    else askPenalty({ openPenalty, save });
  }, { className: 'primary' });
  return button;
}

function askPenalty({ openPenalty, save }) {
  const closeAnd = (next) => () => {
    dialog.close();
    next();
  };
  const message = '어기면 뭐 할지 아직 안\u00a0정했어요.\n그래도 저장할래요?';
  const actions = createElement('div', { className: 'actions' }, [
    createButton('정하러 가기', closeAnd(openPenalty), { className: 'primary' }),
    createButton('그냥 저장', closeAnd(() => {
      canSkipPenalty = true;
      save();
    })),
  ]);
  const content = createElement('div', { className: 'ask-body' }, [createElement('p', { text: message }), actions]);
  const dialog = createElement('dialog', { className: 'ask', label: message }, [content]);
  // 바깥을 누르면 닫음
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

function createLinkButton() {
  const button = createButton('링크 복사', async () => {
    const isCopied = await copySiteLink();
    if (isCopied) count('copy');
    showDone(button, isCopied ? '복사했어요' : '복사가 안 돼요');
  }, { className: 'copy-link' });
  button.hidden = !hasSaved;
  return button;
}

// 버튼 글자를 잠깐 바꿔서 됐다고 알려 줌
function showDone(button, message) {
  const label = button.dataset.label ?? button.textContent;
  button.dataset.label = label;
  button.textContent = message;
  byId('status').textContent = message;
  setTimeout(() => {
    button.textContent = label;
  }, DONE_MESSAGE_MS);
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
    button.textContent = '다 지울까요?';
    setTimeout(() => {
      isConfirming = false;
      button.textContent = label;
    }, RESET_CONFIRM_MS);
  }, { className: 'reset' });
  return button;
}
