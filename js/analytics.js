// 방문·클릭 기록(Umami, 쿠키 없음). index.html의 Umami 스크립트가 없거나 막혀 있으면 아무것도 하지 않는다.
// 화면이 주소 뒤 #으로 바뀌어 Umami가 스스로 세지 못하므로 data-auto-pageview="false"로 끄고 여기서 보낸다.
// 예약 내용(날짜·편명·이름)은 보내지 않는다. 화면 이름과 버튼 이름만.
let last = null;

export function pageview(name) {
  if (name === last || !window.umami) return;
  last = name;
  try {
    window.umami.track((p) => ({ ...p, url: name === "home" ? "/" : `/#${name}` }));
  } catch {}
}

export function track(event, data) {
  try {
    window.umami?.track(event, data);
  } catch {}
}
