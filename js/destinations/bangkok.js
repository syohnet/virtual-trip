// 방콕·아유타야 (태국)
import { P } from "./poi.js";

export default {
  id: "bangkok", name: "방콕·아유타야", country: "태국", region: "sea",
  airport: { code: "BKK", city: "방콕", lat: 13.69, lon: 100.7501 }, tz: "Asia/Bangkok",
  febHigh: 34, highs: [33, 34, 35, 36, 35, 34, 34, 33, 33, 33, 33, 32],
  lows: [23, 25, 26, 27, 27, 26, 26, 26, 25, 25, 25, 23], rain: [24, 21, 51, 93, 217, 199, 190, 227, 336, 289, 45, 12], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "architecture", "food", "city"],
  sights: ["왕궁과 왓 프라깨우", "왓 포", "왓 아룬", "아유타야 유적"],
  wearNote: "왕궁·사원은 어깨·무릎 가리기", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "File:Wat Arun Ratchawararam and the Royal Barge Procession.jpg",
  stayNames: ["Jasmine Riverside House", "Easy Lane Guesthouse", "Silom Orchid Court Hotel", "Banglamphu Loft Residence", "The Royal Garden Grand Bangkok", "Tuk Tuk Bunk Hostel"],
  pois: [
    P("왕궁과 왓 프라깨우", 13.75, 100.4913, "history", "복장 규정 지키기", "Wat Phra Kaew Grand Palace", "Grand Palace, Bangkok"),
    P("왓 포", 13.7465, 100.493, "architecture", "누워 있는 부처", "File:Wat Pho, Bangkok, Tailandia, 2013-08-22, DD 02.jpg", "Wat Pho, Bangkok"),
    P("왓 아룬", 13.7437, 100.4889, "architecture", "강 건너 해 질 녘", "Wat Arun", "Wat Arun, Bangkok"),
    P("아유타야 유적", 14.3532, 100.5689, "history", "자전거로 돌기", "Ayutthaya Wat Mahathat", "Ayutthaya Historical Park, Ayutthaya"),
    P("짜뚜짝 시장", 13.7999, 100.5502, "food", "주말 시장", "Chatuchak market", "Chatuchak Weekend Market, Bangkok"),
    P("차오프라야 강 보트", 13.7234, 100.5132, "city", "수상 버스", "Chao Phraya river boat", "Chao Phraya Express Boat (Sathorn Pier), Bangkok"),
    P("짐 톰슨 하우스", 13.7492, 100.5283, "art", "티크 목조 가옥 박물관", "Jim Thompson House", "Jim Thompson House, Bangkok"),
    P("룸피니 공원", 13.7306, 100.5417, "nature", "도심 공원 산책", "Lumphini Park", "Lumphini Park, Bangkok"),
    P("야오와랏 차이나타운", 13.7411, 100.5083, "food", "밤 노점 거리", "Yaowarat Road", "Yaowarat Road, Chinatown, Bangkok"),
    P("왓 사켓", 13.7539, 100.5083, "history", "황금 언덕 사원", "Golden Mount Wat Saket Bangkok", "Wat Saket (Golden Mount), Bangkok"),
    P("왓 벤차마보핏", 13.7666, 100.5141, "architecture", "대리석 사원", "Wat Benchamabophit", "Wat Benchamabophit, Bangkok"),
    P("담넌사두악 수상시장", 13.5193, 99.9592, "food", "배 위 시장, 당일치기", "Damnoen Saduak Floating Market", "Damnoen Saduak Floating Market, Ratchaburi"),
    P("아시아티크", 13.706, 100.5047, "city", "강변 야시장", "File:Asiatique (11384515613).jpg", "Asiatique The Riverfront, Bangkok"),
  ],
};
