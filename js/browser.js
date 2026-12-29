// 어떤 브라우저에서 열렸는지에 따라 달라지는 것
const KAKAO = /KAKAOTALK/i;
// 다른 앱 안에서 열린 브라우저. 파일 내려받기가 막혀 있는 경우가 많음
const IN_APP = /KAKAOTALK|Instagram|FBAN|FBAV|Threads|Line\/|NAVER\(|DaumApps|; wv\)/i;

// 아이폰은 내려받으면 사진 앱이 아니라 파일 앱에 들어가서 뺌
export function canDownloadImage(userAgent, isTouchDevice) {
  if (!isTouchDevice) return true;
  return /Android/i.test(userAgent) && !IN_APP.test(userAgent);
}

// 카톡 안에서 열렸을 때 휴대폰의 기본 브라우저로 여는 주소. 카톡이 아니면 null
export function externalBrowserUrl(userAgent, url) {
  return KAKAO.test(userAgent) ? `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}` : null;
}
