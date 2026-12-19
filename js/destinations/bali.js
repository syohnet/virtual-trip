// 발리 (인도네시아). 명소는 창구·우붓·남부 해안과 섬 중부.
import { P } from "./poi.js";

export default {
  id: "bali", name: "발리", country: "인도네시아", region: "sea",
  airport: { code: "DPS", city: "덴파사르", lat: -8.7482, lon: 115.1675 }, tz: "Asia/Makassar",
  febHigh: 31, highs: [31, 31, 31, 31, 31, 30, 29, 29, 30, 31, 32, 31],
  lows: [25, 25, 25, 25, 25, 25, 24, 24, 24, 25, 25, 25], rain: [388, 299, 214, 115, 73, 51, 30, 16, 41, 68, 149, 299], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["beach", "nature", "history", "art", "food", "nomad"],
  sights: ["창구 해변", "우붓 원숭이 숲", "뜨갈랄랑 계단식 논", "따나롯 사원"],
  wearNote: "사원은 입구에서 사롱 빌려 두르기", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "File:Tanah-Lot Bali Indonesia Pura-Tanah-Lot-01.jpg",
  stayNames: ["Hibiscus Garden Villa", "Little Banyan Homestay", "Coral Breeze Hotel Bali", "Bamboo Grove Suites", "The Temple Bay Grand Resort", "Coconut Surf Hostel"],
  pois: [
    P("창구 해변", -8.6593, 115.1300, "beach", "서핑과 카페 거리", "File:Batu Bolong.jpg", "Batu Bolong Beach, Canggu"),
    P("우붓 원숭이 숲", -8.5188, 115.2585, "nature", "원숭이가 사는 사원 숲", "Sacred Monkey Forest Sanctuary Ubud", "Sacred Monkey Forest Sanctuary, Ubud"),
    P("뜨갈랄랑 계단식 논", -8.4335, 115.2793, "nature", "골짜기를 따라 층층이 논", "Tegallalang Rice Terrace", "Tegallalang Rice Terrace, Ubud"),
    P("따나롯 사원", -8.6212, 115.0868, "history", "바다 바위 위 사원", "File:Bali - Pura Tanah Lot, 20220827 0958 1114.jpg", "Tanah Lot, Tabanan"),
    P("울루와뚜 사원", -8.8291, 115.0849, "history", "절벽 위 사원, 케착 춤", "Pura Luhur Uluwatu", "Uluwatu Temple, Bali"),
    P("우붓 왕궁", -8.5069, 115.2625, "history", "왕족이 지금도 사는 우붓 중심 왕궁", "Puri Saren Agung Ubud", "Ubud Palace, Ubud"),
    P("띠르따 엠풀 사원", -8.4153, 115.3153, "history", "샘물 정화 의식 사원", "Tirta Empul", "Tirta Empul Temple, Tampaksiring"),
    P("우붓 시장", -8.5072, 115.2630, "art", "공예품·옷 시장", "File:Ubud market (16435596274).jpg", "Ubud Art Market, Ubud"),
    P("울룬 다누 브라탄 사원", -8.2752, 115.1668, "history", "호숫가 물 위 사원", "Pura Ulun Danu Bratan", "Ulun Danu Beratan Temple, Bedugul"),
    P("바투르 산", -8.2420, 115.3750, "nature", "새벽 일출 등반 화산", "Mount Batur", "Mount Batur, Kintamani"),
    P("스미냑 해변", -8.6913, 115.1569, "beach", "해 질 녘 해변", "Seminyak Beach", "Seminyak Beach, Bali"),
    P("누사두아 해변", -8.8008, 115.2320, "beach", "잔잔한 바다 리조트 해변", "Nusa Dua beach", "Nusa Dua Beach, Bali"),
    P("짐바란 해변", -8.7756, 115.1650, "food", "모래사장 해산물 구이", "Jimbaran Bay", "Jimbaran Beach, Bali"),
  ],
};
