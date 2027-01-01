// 완성 그림을 이미지 파일로 공유하거나 저장하기
import { HEIGHT, WIDTH, drawArtwork } from './artwork.js';
import { canDownloadImage } from './browser.js';
import { createButton, createElement } from './dom.js';

const FILE_NAME = '등가교환-2027.png';

const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
const context = canvas.getContext('2d');

// 바로 내려받을 수 있으면 내려받고, 아이폰이나 다른 앱 안에서는 공유 창을 엶
// 공유도 막혀 있으면 이미지를 띄워 직접 저장하게 함
export async function saveImage() {
  drawArtwork(context);
  if (canDownloadImage(navigator.userAgent, matchMedia('(pointer:coarse)').matches)) {
    download(await createFile());
    return 'downloaded';
  }
  try {
    const file = await createFile();
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return 'shared';
    }
  } catch (error) {
    if (error.name === 'AbortError') return 'cancelled';
  }
  showImage();
  return 'shown';
}

async function createFile() {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve));
  return new File([blob], FILE_NAME, { type: 'image/png' });
}

function download(file) {
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function showImage() {
  const image = Object.assign(new Image(), { src: canvas.toDataURL(), alt: '완성된 이미지' });
  const dialog = createElement('dialog', { className: 'image-viewer', label: '이미지 저장' }, [
    createElement('p', { text: '이미지를 꾹 누르면 저장돼요.\n안 되면 캡처해도 돼요' }),
    image,
    createButton('닫기', () => dialog.close()),
  ]);
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
