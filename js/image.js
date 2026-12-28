// 완성 그림을 이미지 파일로 저장하거나 공유하기
import { HEIGHT, WIDTH, drawArtwork } from './artwork.js';

const FILE_NAME = '등가교환-2027.png';

const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
const context = canvas.getContext('2d');

export async function saveImage() {
  drawArtwork(context);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve));
  const file = new File([blob], FILE_NAME, { type: 'image/png' });
  if (canShareFile(file)) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
      // 공유가 막히면 아래에서 내려받게 함
    }
  }
  download(file);
  return 'downloaded';
}

function canShareFile(file) {
  const isTouchDevice = matchMedia('(pointer:coarse)').matches;
  return isTouchDevice && Boolean(navigator.canShare?.({ files: [file] }));
}

function download(file) {
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
