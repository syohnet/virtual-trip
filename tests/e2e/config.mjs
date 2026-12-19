// E2E 테스트 설정값. 테스트 코드에 숫자나 경로를 직접 쓰지 않고 여기서 관리한다.

// 브라우저: 설치된 Chrome. 다른 경로는 환경 변수 CHROME_PATH로 바꾼다.
export const CHROME_PATH = process.env.CHROME_PATH || "/usr/bin/google-chrome";

// 휴대폰 화면(사이트는 휴대폰 화면 우선)
export const DEVICE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  locale: "ko-KR",
};

// 앱이 상태를 저장하는 localStorage 키. js/app.js의 KEY와 같아야 한다.
export const STORAGE_KEY = "vt.v3";

// 결제 처리(가짜 대기 1.2초)와 화면 전환을 기다리는 최대 시간(밀리초)
export const WAIT_MS = 5000;

// 회귀 테스트: 정렬 칩을 누르는 횟수, 뒤로 가기 횟수와 사이 대기 시간(밀리초)
export const SORT_CLICKS = 12;
export const BACK_STEPS = 4;
export const BACK_WAIT_MS = 150;

// 테스트용 정적 서버가 돌려주는 Content-Type
export const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
};
