// 하와이 (미국). 명소는 모두 오아후섬.
import { P } from "./poi.js";

export default {
  id: "hawaii", name: "하와이", country: "미국", region: "pacific",
  airport: { code: "HNL", city: "호놀룰루", lat: 21.3187, lon: -157.9225 }, tz: "Pacific/Honolulu",
  febHigh: 27, highs: [27, 27, 27, 28, 29, 31, 31, 32, 31, 31, 29, 28],
  lows: [19, 20, 20, 21, 22, 23, 24, 24, 24, 23, 22, 21], rain: [47, 49, 60, 20, 21, 13, 13, 21, 22, 38, 57, 55], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["beach", "nature", "food", "history", "city"],
  sights: ["와이키키 해변", "다이아몬드 헤드", "하나우마 베이", "진주만"],
  photo: "File:Eddie Aikau Big Wave Invitational Surf Contest Waimea Bay Hawaii Febrary 2016 (24982900920).jpg",
  stayNames: ["Plumeria House Waikiki", "Little Palm Guesthouse", "Trade Wind Hotel Honolulu", "Lanai Breeze Apartments", "The Coral Crown Resort", "Sea Turtle Hostel"],
  pois: [
    P("와이키키 해변", 21.2766, -157.827, "beach", "서핑 강습, 해 질 녘 산책", "Waikiki Beach", "Waikiki Beach, Honolulu"),
    P("다이아몬드 헤드", 21.2614, -157.8045, "nature", "분화구 정상 트레일, 아침 일찍", "Diamond Head Oahu crater", "Diamond Head State Monument, Honolulu"),
    P("이올라니 궁전", 21.3068, -157.8588, "history", "하와이 왕국 궁전", "Iolani Palace", "Iolani Palace, Honolulu"),
    P("하나우마 베이", 21.2693, -157.694, "beach", "산호초 만 스노클링", "Hanauma Bay", "Hanauma Bay, Honolulu"),
    P("진주만", 21.3649, -157.95, "history", "애리조나 기념관", "File:USS Arizona Memorial (aerial view).jpg", "Pearl Harbor National Memorial, Honolulu"),
    P("쿠알로아 랜치", 21.5206, -157.837, "nature", "영화 촬영지 계곡", "Kualoa Ranch", "Kualoa Ranch, Kaneohe"),
    P("할레이바", 21.5933, -158.1036, "city", "노스쇼어 서핑 마을", "File:Haleiwa bridge.jpg", "Haleiwa, Oahu"),
    P("라니카이 해변", 21.3929, -157.7153, "beach", "에메랄드빛 바다", "Lanikai Beach", "Lanikai Beach, Kailua"),
    P("마카푸우 등대 트레일", 21.3097, -157.6497, "nature", "해안 절벽 등대 길", "Makapuu Point Lighthouse", "Makapuu Point Lighthouse Trail, Waimanalo"),
    P("호놀룰루 미술관", 21.3044, -157.8487, "art", "아시아·하와이 미술", "File:Courtyard at the Honolulu Museum of Art.tif", "Honolulu Museum of Art, Honolulu"),
    P("비숍 박물관", 21.3331, -157.8706, "history", "폴리네시아 역사 박물관", "File:Hawaiian Hall - hale replica with placard.jpg", "Bishop Museum, Honolulu"),
    P("와이메아 계곡", 21.6316, -158.0503, "nature", "폭포까지 숲길", "File:Waimea Falls, Oʻahu (2024)-104A4148.jpg", "Waimea Valley, Haleiwa"),
    P("카카아코 벽화 거리", 21.2965, -157.8595, "art", "거리 벽화", "Kakaako murals Honolulu", "Kakaako, Honolulu"),
    P("호놀룰루 차이나타운", 21.3118, -157.8628, "food", "레이 가게와 식당", "File:Beretania Street, Chinatown, Honolulu, HI.jpg", "Chinatown, Honolulu"),
    P("알라 모아나 비치 파크", 21.29, -157.848, "beach", "현지인 해변 공원", "File:Sunset from Ala Moana Beach Park (28866356764).jpg", "Ala Moana Beach Park, Honolulu"),
  ],
};
