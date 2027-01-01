// 어떤 브라우저에서 열렸는지에 따라 달라지는 것
const KAKAO = /KAKAOTALK/i;
// 다른 앱 안에서 열린 브라우저. 파일 내려받기가 막혀 있는 경우가 많음
const IN_APP = /KAKAOTALK|Instagram|LinkedInApp|FBAN|FBAV|Threads|Line\/|NAVER\(|DaumApps|; wv\)/i;

// 아이폰은 내려받으면 사진 앱이 아니라 파일 앱에 들어가서 뺌
export function canDownloadImage(userAgent, isTouchDevice) {
  if (!isTouchDevice) return true;
  return /Android/i.test(userAgent) && !IN_APP.test(userAgent);
}

// 카톡 안에서 열렸을 때 휴대폰의 기본 브라우저로 여는 주소. 카톡이 아니면 null
export function externalBrowserUrl(userAgent, url) {
  return KAKAO.test(userAgent) ? `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}` : null;
}

// 운영자 페이지에서 나눠 볼, 앱이 열린 곳
export function browserPlace(userAgent, isTouchDevice) {
  if (KAKAO.test(userAgent)) return 'kakao';
  if (/Instagram/i.test(userAgent)) return 'instagram';
  if (/LinkedInApp/i.test(userAgent)) return 'linkedin';
  if (IN_APP.test(userAgent)) return 'inapp';
  if (/Android/i.test(userAgent)) return 'android';
  return /iPhone|iPad/i.test(userAgent) || isTouchDevice ? 'ios' : 'desktop';
}

const SOURCES = [
  ['kakao', /(^|\.)kakao\.com$/],
  ['instagram', /(^|\.)instagram\.com$/],
  ['linkedin', /(^|\.)linkedin\.(com|android)$|^lnkd\.in$/],
  ['threads', /(^|\.)threads\.(net|com)$/],
  ['x', /^(t\.co|x\.com|twitter\.com)$/],
  ['search', /(^|\.)(google\.[a-z.]+|naver\.com|daum\.net|bing\.com)$/],
];

// 어디에서 링크를 눌러 왔는지. 앱 안에서는 이전 주소를 안 알려 주는 일이 많아서 앱 이름을 먼저 봄
export function visitSource(referrer, place, origin) {
  if (['kakao', 'instagram', 'linkedin'].includes(place)) return place;
  if (!referrer || referrer.startsWith(`${origin}/`)) return 'direct';
  const host = URL.canParse(referrer) ? new URL(referrer).hostname : '';
  return SOURCES.find(([, pattern]) => pattern.test(host))?.[0] ?? 'other';
}
