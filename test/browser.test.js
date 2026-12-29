import assert from 'node:assert/strict';
import test from 'node:test';
import { canDownloadImage, externalBrowserUrl } from '../js/browser.js';

const ANDROID = 'Mozilla/5.0 (Linux; Android 15; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko)';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';

test('안드로이드 브라우저에서는 바로 내려받음', () => {
  assert.equal(canDownloadImage(`${ANDROID} Chrome/140.0.0.0 Mobile Safari/537.36`, true), true);
  assert.equal(canDownloadImage(`${ANDROID} SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`, true), true);
});

test('다른 앱 안에서 열리면 내려받지 않음', () => {
  assert.equal(canDownloadImage(`${ANDROID} Chrome/140.0.0.0 Mobile Safari/537.36 KAKAOTALK/25.8.0`, true), false);
  assert.equal(canDownloadImage(`${ANDROID} Chrome/140.0.0.0 Mobile Safari/537.36 Instagram 390.0.0`, true), false);
});

test('아이폰은 내려받지 않고 컴퓨터는 내려받음', () => {
  assert.equal(canDownloadImage(`${IPHONE} Version/18.5 Mobile/15E148 Safari/604.1`, true), false);
  assert.equal(canDownloadImage('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', false), true);
});

test('카톡에서만 바깥 브라우저 주소를 줌', () => {
  const url = 'https://example.com/app';
  assert.equal(
    externalBrowserUrl(`${IPHONE} KAKAOTALK/25.8.0`, url),
    'kakaotalk://web/openExternal?url=https%3A%2F%2Fexample.com%2Fapp',
  );
  assert.equal(externalBrowserUrl(`${ANDROID} Instagram 390.0.0`, url), null);
});
