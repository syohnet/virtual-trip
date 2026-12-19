// 스리랑카 문화 삼각지대 (스리랑카)
import { P } from "./poi.js";

export default {
  id: "srilanka", name: "스리랑카 문화 삼각지대", country: "스리랑카", region: "sea",
  airport: { code: "CMB", city: "콜롬보", lat: 7.1808, lon: 79.8841 }, tz: "Asia/Colombo",
  febHigh: 32, highs: [31, 32, 32, 32, 32, 31, 30, 30, 30, 30, 31, 31],
  lows: [23, 24, 25, 25, 26, 26, 26, 26, 25, 25, 24, 24], rain: [80, 77, 103, 249, 314, 197, 123, 116, 264, 359, 346, 171], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "nature", "architecture"],
  sights: ["시기리야 바위", "담불라 석굴 사원", "캔디 불치사", "엘라 나인 아치 다리"],
  wearNote: "사원은 어깨·무릎 가리기", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "File:Sigiriya lion rock aerial (29448590113).jpg",
  stayNames: ["Kumbuk Tree Villa", "Lotus Pond Guest House", "Spice Court Hotel", "Tea Ridge Residence", "The Lion Rock Grand", "Monkey Tree Hostel"],
  pois: [
    P("시기리야 바위", 7.957, 80.7603, "history", "개장 직후 이른 아침 등반", "File:Sigiriya lion rock aerial (29448590113).jpg", "Sigiriya Rock Fortress, Sigiriya"),
    P("담불라 석굴 사원", 7.8567, 80.6492, "art", "동굴 벽화", "Dambulla cave temple", "Dambulla Cave Temple, Dambulla"),
    P("캔디 불치사", 7.2936, 80.6413, "history", "저녁 의식", "Temple of the Tooth Kandy", "Temple of the Sacred Tooth Relic, Kandy"),
    P("갈레 요새", 6.0269, 80.217, "architecture", "성벽 위 일몰", "Galle Fort", "Galle Fort, Galle"),
    P("엘라 나인 아치 다리", 6.8768, 81.0608, "nature", "차밭 기차", "Nine Arch Bridge Ella", "Nine Arches Bridge, Ella"),
    P("폴론나루와 유적", 7.9403, 81.0188, "history", "고대 도시", "Polonnaruwa", "Polonnaruwa Ancient City, Polonnaruwa"),
    P("아누라다푸라", 8.335, 80.4108, "history", "고대 수도 불탑들", "Anuradhapura", "Sacred City of Anuradhapura, Anuradhapura"),
    P("미힌탈레", 8.3506, 80.5169, "history", "바위산 사원", "Mihintale", "Mihintale, Sri Lanka"),
    P("페라데니야 식물원", 7.2711, 80.5956, "nature", "캔디 근교 식물원", "Peradeniya botanical garden palm avenue", "Royal Botanic Gardens, Peradeniya"),
    P("누와라엘리야", 6.9667, 80.7667, "nature", "고원 차 마을", "Nuwara Eliya", "Nuwara Eliya, Sri Lanka"),
    P("스리 파다", 6.8094, 80.4997, "nature", "12~5월 새벽 등반 성산", "Sri Pada Adam's Peak Sri Lanka mountain", "Adam's Peak (Sri Pada), Sri Lanka"),
    P("미리사", 5.9458, 80.4597, "beach", "남부 해변 마을", "Mirissa", "Mirissa Beach, Mirissa"),
    P("강가라마야 사원", 6.9164, 79.8564, "history", "콜롬보 사원", "Gangaramaya Temple", "Gangaramaya Temple, Colombo"),
  ],
};
