// 로마와 남부 이탈리아 (이탈리아)
import { P } from "./poi.js";

export default {
  id: "rome", name: "로마와 남부 이탈리아", country: "이탈리아", region: "europe",
  airport: { code: "FCO", city: "로마", lat: 41.8003, lon: 12.2389 }, tz: "Europe/Rome",
  febHigh: 14, highs: [13, 14, 17, 20, 25, 30, 33, 33, 28, 23, 17, 13],
  lows: [3, 3, 6, 8, 13, 17, 19, 20, 16, 12, 8, 4], rain: [66, 63, 59, 69, 57, 30, 20, 30, 65, 88, 108, 98], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "architecture", "art", "city", "food"],
  sights: ["콜로세움", "바티칸 박물관", "트레비 분수", "피렌체 두오모"],
  wearNote: "바티칸은 어깨·무릎 가리기", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "Colosseum Rome",
  stayNames: ["Jasmine Lane Hotel", "Little Trastevere Inn", "Bakers Street Hotel Rome", "Ochre Terrace Apartments", "The Aurelian Palace Hotel", "Little Wolf Hostel"],
  pois: [
    P("콜로세움", 41.8902, 12.4922, "history", "포로 로마노와 함께", "Colosseum", "Colosseum, Rome"),
    P("판테온", 41.8986, 12.4769, "architecture", "천장의 구멍으로 드는 빛", "Pantheon Rome", "Pantheon, Rome"),
    P("트레비 분수", 41.9009, 12.4833, "city", "아침 일찍 가기", "Trevi Fountain", "Trevi Fountain, Rome"),
    P("바티칸 박물관", 41.9065, 12.4536, "art", "시스티나 예배당", "Vatican Museums spiral staircase", "Vatican Museums, Vatican City"),
    P("피렌체 두오모", 43.7731, 11.256, "architecture", "브루넬레스키 돔", "Florence Cathedral dome", "Florence Cathedral, Florence"),
    P("우피치 미술관", 43.7678, 11.2553, "art", "보티첼리", "Uffizi Gallery", "Uffizi Galleries, Florence"),
    P("폼페이 유적", 40.751, 14.4869, "history", "나폴리에서 당일치기", "Pompeii Vesuvius", "Archaeological Park of Pompeii, Pompei"),
    P("나폴리 스파카나폴리", 40.8486, 14.2559, "food", "구시가지를 가르는 일직선 길", "Spaccanapoli Naples", "Spaccanapoli, Naples"),
    P("포로 로마노", 41.8922, 12.4852, "history", "고대 로마 광장 유적", "Roman Forum", "Roman Forum, Rome"),
    P("스페인 계단", 41.9061, 12.4828, "city", "계단 위에서 내려다보기", "Spanish Steps Trinità dei Monti Rome", "Spanish Steps, Rome"),
    P("보르게세 미술관", 41.9142, 12.4922, "art", "베르니니 조각, 예약 필수", "Galleria Borghese", "Galleria Borghese, Rome"),
    P("트라스테베레", 41.8872, 12.4656, "food", "골목 식당 동네", "Trastevere", "Trastevere, Rome"),
    P("산탄젤로 성", 41.9031, 12.4663, "history", "테베레 강가 원형 성", "Castel Sant'Angelo", "Castel Sant'Angelo, Rome"),
    P("성 베드로 대성당", 41.9022, 12.4533, "architecture", "쿠폴라 올라가기", "St. Peter's Basilica", "St. Peter's Basilica, Vatican City"),
    P("아말피 해안", 40.65, 14.6, "nature", "절벽 따라 이어진 바닷가 마을", "Amalfi Coast", "Amalfi Coast, Italy"),
  ],
};
