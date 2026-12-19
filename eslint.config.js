// ESLint: 실수하기 쉬운 코드를 찾는다. 모양(들여쓰기, 따옴표)은 Prettier가 맡는다.
import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["img/", "s/", "node_modules/", "js/vendor/", "js/photos.js"] },
  js.configs.recommended,
  // 저장소 접근이 막힌 브라우저 등에서 일부러 오류를 무시하는 catch {}는 허용한다.
  { rules: { "no-empty": ["error", { allowEmptyCatch: true }] } },
  { files: ["js/**/*.js"], languageOptions: { globals: globals.browser } },
  { files: ["tests/**/*.mjs", "eslint.config.js"], languageOptions: { globals: globals.node } },
  // E2E 테스트는 page.evaluate 안의 코드가 브라우저에서 돌아서 브라우저 전역도 쓴다.
  { files: ["tests/e2e/**/*.mjs"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
