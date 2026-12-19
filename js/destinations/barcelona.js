// 바르셀로나 (스페인)
import { P } from "./poi.js";

export default {
  id: "barcelona", name: "바르셀로나", country: "스페인", region: "europe",
  airport: { code: "BCN", city: "바르셀로나", lat: 41.2974, lon: 2.0833 }, tz: "Europe/Madrid",
  febHigh: 15, highs: [14, 15, 16, 19, 22, 26, 28, 29, 26, 22, 18, 15],
  lows: [6, 6, 8, 10, 14, 18, 21, 21, 18, 14, 9, 6], rain: [41, 30, 42, 47, 42, 26, 27, 51, 86, 82, 46, 37], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["architecture", "art", "city", "food", "beach"],
  sights: ["사그라다 파밀리아 성당", "구엘 공원", "카사 바트요", "바르셀로네타 해변"],
  wearNote: "성당은 수영복·짧은 하의 안 됨", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "Sagrada Família Barcelona",
  stayNames: ["Little Mosaic Hotel", "The Corner Guesthouse", "Eixample Light Hotel", "Blue Rooftop Apartments", "Sea & Iron Grand Hotel", "Green Dragon Hostel"],
  pois: [
    P("사그라다 파밀리아", 41.4036, 2.1744, "architecture", "오전 빛이 드는 동쪽 파사드", "Sagrada Família", "Sagrada Família, Barcelona"),
    P("구엘 공원", 41.4145, 2.1527, "architecture", "모자이크 벤치", "Park Güell", "Park Güell, Barcelona"),
    P("카사 바트요", 41.3917, 2.1649, "architecture", "용 비늘 지붕", "Casa Batlló", "Casa Batlló, Barcelona"),
    P("고딕 지구", 41.3839, 2.1763, "history", "골목 산책", "Barri Gòtic Barcelona", "Gothic Quarter, Barcelona"),
    P("피카소 미술관", 41.3852, 2.1808, "art", "청년 피카소", "File:Museu Picasso Barcelona.jpg", "Museu Picasso, Barcelona"),
    P("몬주익 언덕", 41.3636, 2.1586, "city", "항구 전망", "Montjuïc Barcelona", "Montjuïc, Barcelona"),
    P("바르셀로네타 해변", 41.3784, 2.1925, "beach", "해산물 파에야", "Barceloneta beach", "Barceloneta Beach, Barcelona"),
    P("카사 밀라", 41.3953, 2.1617, "architecture", "물결치는 외벽과 옥상 굴뚝", "Casa Milà", "Casa Milà, Barcelona"),
    P("카탈루냐 음악당", 41.3875, 2.1756, "architecture", "스테인드글라스 천장 공연장", "Palau de la Música Catalana", "Palau de la Música Catalana, Barcelona"),
    P("산 파우 병원", 41.4128, 2.1744, "architecture", "모데르니스모 병원 건물군", "Sant Pau Recinte Modernista", "Sant Pau Recinte Modernista, Barcelona"),
    P("라 보케리아 시장", 41.3819, 2.1719, "food", "람블라스 옆 시장", "La Boqueria", "Mercat de la Boqueria, Barcelona"),
    P("몬세라트 수도원", 41.5932, 1.8371, "nature", "톱니 바위산 수도원, 당일치기", "Santa Maria de Montserrat Abbey", "Montserrat Abbey, Spain"),
    P("시우타데야 공원", 41.3881, 2.1875, "nature", "분수와 호수 공원", "Parc de la Ciutadella", "Parc de la Ciutadella, Barcelona"),
    P("바르셀로나 대성당", 41.3839, 2.1764, "history", "고딕 지구 대성당", "Barcelona Cathedral", "Barcelona Cathedral, Barcelona"),
  ],
};
