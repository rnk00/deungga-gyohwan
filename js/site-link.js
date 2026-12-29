// 앱 주소. 저장 이미지에 넣고, 링크로 복사함
export const SITE_ADDRESS = 'deungga-gyohwan.no-name-note.workers.dev';

const SITE_URL = `https://${SITE_ADDRESS}`;

// 다른 앱 안의 브라우저에서는 clipboard가 막혀 있을 수 있어서 예전 방식도 해 봄
export async function copySiteLink() {
  try {
    await navigator.clipboard.writeText(SITE_URL);
    return true;
  } catch {
    return copyWithSelection(SITE_URL);
  }
}

function copyWithSelection(text) {
  const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  field.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(field);
  field.select();
  const isCopied = document.execCommand('copy');
  field.remove();
  return isCopied;
}
