// 치앙마이 (태국)
import { P } from "./poi.js";

export default {
  id: "chiangmai", name: "치앙마이", country: "태국", region: "sea",
  airport: { code: "CNX", city: "치앙마이", lat: 18.7668, lon: 98.9626 }, tz: "Asia/Bangkok",
  febHigh: 33, highs: [30, 33, 35, 37, 35, 33, 32, 32, 32, 32, 31, 29],
  lows: [16, 17, 20, 23, 24, 25, 24, 24, 24, 23, 20, 17], rain: [11, 10, 20, 54, 168, 118, 149, 223, 207, 124, 41, 14], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "nature", "food", "city", "nomad"],
  sights: ["도이 수텝 사원", "왓 체디 루앙", "선데이 마켓", "님만해민"],
  wearNote: "사원은 어깨·무릎 가리기", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "Wat Phra That Doi Suthep",
  stayNames: ["Golden Lanna House", "Nimman Little House", "Ping River Court Hotel", "Mountain View Residence", "The Teakwood Grand", "Sleepy Elephant Hostel"],
  pois: [
    P("도이 수텝 사원", 18.805, 98.9216, "history", "산 위에서 도시 보기", "Doi Suthep temple", "Wat Phra That Doi Suthep, Chiang Mai"),
    P("왓 체디 루앙", 18.787, 98.9867, "history", "무너진 거대한 탑", "Wat Chedi Luang", "Wat Chedi Luang, Chiang Mai"),
    P("올드 시티 성곽", 18.7883, 98.9853, "city", "타패 게이트", "Tha Phae Gate Chiang Mai", "Tha Phae Gate, Chiang Mai"),
    P("선데이 마켓", 18.7877, 98.9893, "food", "일요일 밤 거리 시장", "Chiang Mai night market", "Sunday Walking Street, Chiang Mai"),
    P("님만해민", 18.7999, 98.9676, "city", "카페 거리", "Nimmanhaemin Chiang Mai", "Nimmanhaemin Road, Chiang Mai"),
    P("왓 프라싱", 18.7888, 98.9812, "history", "올드 시티 대표 사원", "Wat Phra Singh", "Wat Phra Singh, Chiang Mai"),
    P("왓 우몽", 18.7832, 98.9513, "history", "숲속 터널 사원", "Wat Umong", "Wat Umong, Chiang Mai"),
    P("왓 수안독", 18.7882, 98.9677, "architecture", "흰 탑들", "Wat Suan Dok", "Wat Suan Dok, Chiang Mai"),
    P("와로롯 시장", 18.7902, 99.0007, "food", "현지 시장", "Warorot Market", "Warorot Market, Chiang Mai"),
    P("치앙마이 나이트 바자", 18.7859, 99.0007, "city", "밤 시장", "Chiang Mai Night Bazaar", "Chiang Mai Night Bazaar, Chiang Mai"),
    P("도이 인타논", 18.5922, 98.4867, "nature", "태국 최고봉, 당일치기", "Doi Inthanon twin pagodas", "Doi Inthanon National Park, Chiang Mai"),
    P("왓 롱쿤", 19.8247, 99.7633, "architecture", "치앙라이 백색 사원, 당일치기", "Wat Rong Khun", "Wat Rong Khun (White Temple), Chiang Rai"),
    P("보상 우산 마을", 18.7692, 99.0867, "art", "종이우산 공방", "Bo Sang umbrella Chiang Mai", "Bo Sang Umbrella Village, San Kamphaeng"),
  ],
};
