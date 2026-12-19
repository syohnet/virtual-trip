// 안달루시아 (스페인)
import { P } from "./poi.js";

export default {
  id: "andalusia", name: "안달루시아", country: "스페인", region: "europe",
  airport: { code: "SVQ", city: "세비야", lat: 37.418, lon: -5.8931 }, tz: "Europe/Madrid",
  febHigh: 18, highs: [16, 18, 22, 24, 28, 33, 36, 36, 32, 26, 20, 17],
  lows: [6, 7, 10, 12, 15, 19, 21, 21, 18, 15, 10, 7], rain: [56, 46, 47, 52, 34, 6, 1, 3, 33, 75, 73, 77], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "architecture", "art", "city", "food"],
  sights: ["알람브라 궁전", "세비야 대성당", "스페인 광장", "코르도바 메스키타"],
  photo: "Plaza de España Seville",
  stayNames: ["Orange Blossom House", "Little Orange Tree Inn", "Riverside View Hotel Seville", "Blue Tile Courtyard Apartments", "The Grand Palace Seville", "Lizard Hostel Seville"],
  pois: [
    P("세비야 대성당", 37.3858, -5.9931, "architecture", "히랄다 탑에 올라 도시 보기", "Seville Cathedral Giralda", "Seville Cathedral, Seville"),
    P("레알 알카사르", 37.3831, -5.9902, "history", "무데하르 양식 궁전과 정원", "Alcázar of Seville", "Real Alcázar de Sevilla, Seville"),
    P("스페인 광장", 37.3772, -5.9869, "architecture", "타일 벤치에 앉아 쉬기", "Plaza de España Sevilla", "Plaza de España, Seville"),
    P("코르도바 메스키타", 37.8789, -4.7794, "history", "기둥 숲 같은 모스크 대성당", "Mosque–Cathedral of Córdoba interior", "Mosque-Cathedral of Córdoba, Córdoba"),
    P("알람브라 궁전", 37.1761, -3.5881, "history", "그라나다, 나스르 궁전 예약 시간 지키기", "Alhambra Granada", "Alhambra, Granada"),
    P("알바이신 산 니콜라스 전망대", 37.1811, -3.5926, "city", "해 질 녘 알람브라 보기", "Mirador de San Nicolás Granada", "Mirador de San Nicolás, Granada"),
    P("론다 누에보 다리", 36.7409, -5.1655, "nature", "협곡 위 다리", "Puente Nuevo Ronda", "Puente Nuevo, Ronda"),
    P("메트로폴 파라솔", 37.3933, -5.9917, "architecture", "나무 구조물 위 산책로", "Metropol Parasol Sevilla", "Setas de Sevilla, Seville"),
    P("트리아나 지구", 37.3836, -6.0052, "city", "강 건너 도자기 공방 골목", "Triana, Seville", "Triana, Seville"),
    P("카사 데 필라토스", 37.3899, -5.9871, "architecture", "세비야 귀족 저택과 타일 안뜰", "Casa de Pilatos", "Casa de Pilatos, Seville"),
    P("말라가 알카사바", 36.7214, -4.4156, "history", "언덕 위 이슬람 요새", "Alcazaba of Málaga", "Alcazaba of Málaga, Málaga"),
    P("네르하 동굴", 36.7617, -3.8458, "nature", "거대한 종유석 동굴", "Caves of Nerja", "Cueva de Nerja, Nerja"),
    P("카디스 대성당", 36.5291, -6.2953, "architecture", "바다 앞 황금 돔", "Cádiz Cathedral", "Cádiz Cathedral, Cádiz"),
    P("사크로몬테", 37.1808, -3.5928, "city", "그라나다 동굴 집 동네", "Sacromonte", "Sacromonte, Granada"),
  ],
};
