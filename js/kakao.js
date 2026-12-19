// 카드 제목은 "… by 여행갔다옴". 제목과 설명을 합쳐 4줄까지만 보이니
// 설명은 2줄. "가상" 표시는 카드에 넣지 않고 링크 페이지 맨 아래 안내에 둔다.
// 카카오톡 공유: 받는 사람 채팅방에 "내 탑승권·숙소" 카드(제목·설명·사진·버튼)로 보낸다.
// 카카오 개발자 사이트에서 만든 앱의 JavaScript 키가 필요하다. 이 키는 원래 웹페이지에 공개되는 키이고,
// 카카오 앱 설정에 등록한 도메인(www.gatdaom.com)에서만 작동한다. 키가 비어 있으면 버튼을 숨긴다.
// 무료 쿼터는 하루 3만 건. 넘으면 유료 설정을 켜지 않는 한 공유가 실패할 뿐 비용은 생기지 않는다.
import { SITE_URL, shareUrl } from "./share.js";
import { weekdayOf } from "./geo.js";

export const KAKAO_JS_KEY = "94b104743eeeb86fe39f5ded90b4ef4f";
const SDK = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
const SDK_SRI = "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";

export const kakaoReady = () => Boolean(KAKAO_JS_KEY);

const WD = ["일", "월", "화", "수", "목", "금", "토"];
const mdw = (d) => {
  const [, m, dd] = d.split("-");
  return `${+m}/${+dd}(${WD[weekdayOf(d)]})`;
};

let loading;
// 버튼이 있는 화면을 그릴 때 미리 불러 둔다. 누른 뒤에 받기 시작하면 휴대폰 브라우저가 카카오톡 앱 열기를 막을 수 있다.
export function loadSdk() {
  if (window.Kakao) return Promise.resolve(window.Kakao);
  loading ||= new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = SDK;
    s.integrity = SDK_SRI;
    s.crossOrigin = "anonymous";
    s.onload = () => ok(window.Kakao);
    s.onerror = () => {
      loading = null;
      fail(new Error("sdk"));
    };
    document.head.append(s);
  });
  return loading;
}

export function kakaoCard(info) {
  const url = shareUrl(info);
  const link = { mobileWebUrl: url, webUrl: url };
  const imageUrl = `${SITE_URL}img/og/${info.d}-${info.kind}.jpg?v=6`; // scripts/make_share_pages.py의 OG_VERSION과 맞춘다
  if (info.kind === "plan") {
    return {
      objectType: "feed",
      content: {
        title: `${info.area} 여행 일정 by 여행갔다옴`,
        description: `${mdw(info.date)} ~ ${mdw(info.backDate)} · ${info.n}박 ${info.dayCount}일\n명소 ${info.places}곳`,
        imageUrl,
        imageWidth: 1200,
        imageHeight: 630,
        link,
      },
      buttons: [{ title: "일정 보기", link }],
    };
  }
  if (info.kind === "flight") {
    return {
      objectType: "feed",
      content: {
        title: `${info.city}행 항공권 by 여행갔다옴`,
        description: `${info.carrier} ${info.flights}\n${mdw(info.date)} ${info.dep} 출발 · 좌석 ${info.seat}`,
        imageUrl,
        imageWidth: 1200,
        imageHeight: 630,
        link,
      },
      buttons: [{ title: "탑승권 보기", link }],
    };
  }
  return {
    objectType: "feed",
    content: {
      title: `${info.area} 숙소 예약 확정 by 여행갔다옴`,
      description: `${info.name}\n${mdw(info.inDate)} ~ ${mdw(info.outDate)} · ${info.n}박`,
      imageUrl,
      imageWidth: 1200,
      imageHeight: 630,
      link,
    },
    buttons: [{ title: "예약 확인서 보기", link }],
  };
}

export async function shareKakao(info, say) {
  try {
    const Kakao = window.Kakao || (await loadSdk());
    if (!Kakao.isInitialized()) Kakao.init(KAKAO_JS_KEY);
    Kakao.Share.sendDefault(kakaoCard(info));
  } catch {
    say("카카오톡 공유 실패. '링크 공유'를 이용해 주세요");
  }
}
