import { measureCharacter, splitCharacters } from './text.js';

export const byId = (id) => document.getElementById(id);

export function createElement(tag, { className, text, label, onClick } = {}, children = []) {
  const element = document.createElement(tag);
  if (tag === 'button') element.type = 'button';
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  if (label) element.setAttribute('aria-label', label);
  if (onClick) element.addEventListener('click', onClick);
  element.append(...children);
  return element;
}

export const createButton = (text, onClick, options) =>
  createElement('button', { text, onClick, ...options });

export const setPressed = (button, isPressed) => button.setAttribute('aria-pressed', isPressed);

// 숫자 1의 양옆이 벌어져 보이지 않게 당겨서 글자를 넣음
export function createText(tag, text, className) {
  const element = createElement(tag, { className });
  for (const character of splitCharacters(text)) {
    element.append(character === '1' ? createTightOne() : character);
  }
  return element;
}

function createTightOne() {
  const { advance, left, right } = measureCharacter('1');
  const one = createElement('span', { text: '1' });
  one.style.marginLeft = `${0.04 - left}em`;
  one.style.marginRight = `${right + 0.05 - advance}em`;
  return one;
}
