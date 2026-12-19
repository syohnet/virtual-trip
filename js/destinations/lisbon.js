// 리스본 (포르투갈)
import { P } from "./poi.js";

export default {
  id: "lisbon", name: "리스본", country: "포르투갈", region: "europe",
  airport: { code: "LIS", city: "리스본", lat: 38.7742, lon: -9.1342 }, tz: "Europe/Lisbon",
  febHigh: 16, highs: [15, 16, 19, 20, 23, 26, 28, 29, 27, 23, 18, 15],
  lows: [9, 9, 11, 12, 14, 17, 18, 19, 18, 15, 12, 9], rain: [104, 78, 69, 72, 58, 14, 3, 5, 39, 111, 134, 109], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "architecture", "city", "food"],
  sights: ["벨렝 탑", "제로니무스 수도원", "알파마 골목", "신트라 페나 궁전"],
  photo: "File:Rua Augusta Arch (Lisbon) 01.jpg",
  stayNames: ["Alfama Tile House", "Old Hill Guesthouse", "Seven Hills View Hotel", "Tagus Balcony Apartments", "The Riverside Palace Lisbon", "Seagull Hostel Lisbon"],
  pois: [
    P("벨렝 탑", 38.6916, -9.216, "history", "대항해 시대의 출발점", "Belém Tower", "Belém Tower, Lisbon"),
    P("제로니무스 수도원", 38.6979, -9.2068, "architecture", "마누엘 양식", "Jerónimos Monastery", "Jerónimos Monastery, Lisbon"),
    P("알파마 골목", 38.7114, -9.1305, "city", "파두 듣기", "Alfama Lisbon", "Alfama, Lisbon"),
    P("신트라 페나 궁전", 38.7876, -9.3906, "architecture", "숲속 동화 궁전", "Pena Palace Sintra", "Pena Palace, Sintra"),
    P("상 조르즈 성", 38.7139, -9.1335, "history", "도시 전망", "São Jorge Castle Lisbon", "São Jorge Castle, Lisbon"),
    P("호카 곶", 38.7804, -9.4989, "nature", "유라시아 서쪽 끝", "File:Portugal Cabo-da-Roca-Lighthouse-03.jpg", "Cabo da Roca, Colares"),
    P("산타 주스타 엘리베이터", 38.7122, -9.1394, "architecture", "철제 엘리베이터 전망대", "Santa Justa Lift", "Santa Justa Lift, Lisbon"),
    P("바이후 알투", 38.7122, -9.145, "food", "저녁 골목 식당과 파두", "Bairro Alto Lisbon street", "Bairro Alto, Lisbon"),
    P("굴벵키안 미술관", 38.7367, -9.1542, "art", "정원 안 미술관", "Gulbenkian Foundation garden Lisbon", "Calouste Gulbenkian Museum, Lisbon"),
    P("리스본 해양관", 38.7635, -9.0937, "nature", "대형 수족관", "Oceanário de Lisboa building exterior", "Oceanário de Lisboa, Lisbon"),
    P("카스카이스", 38.7, -9.4167, "beach", "기차로 가는 바닷가 마을", "Cascais", "Cascais, Portugal"),
  ],
};
