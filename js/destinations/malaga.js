// 말라가 (스페인 안달루시아). 명소는 말라가 시내와 근교(네르하, 카미니토 델 레이).
import { P } from "./poi.js";

export default {
  id: "malaga", name: "말라가", country: "스페인", region: "europe",
  airport: { code: "AGP", city: "말라가", lat: 36.6749, lon: -4.4991 }, tz: "Europe/Madrid",
  febHigh: 18, highs: [17, 18, 20, 22, 25, 29, 31, 32, 28, 24, 20, 18],
  lows: [8, 8, 10, 12, 15, 19, 21, 22, 19, 15, 11, 9], rain: [62, 56, 66, 41, 23, 4, 0, 3, 25, 61, 77, 88], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "architecture", "art", "beach", "food", "city", "nomad"],
  sights: ["알카사바", "말라가 피카소 미술관", "말라가 대성당", "말라게타 해변"],
  photo: "File:Da Gibralfaro (cropped)22.jpg",
  stayNames: ["Jasmine Courtyard Hotel", "Little Fig Tree Inn", "Seafront Light Hotel Málaga", "Old Town Patio Suites", "The Andalusian Grand", "Sunny Lizard Hostel"],
  pois: [
    P("알카사바", 36.7214, -4.4156, "history", "언덕 위 이슬람 요새", "Alcazaba Málaga patio", "Alcazaba of Málaga, Málaga"),
    P("히브랄파로 성", 36.7234, -4.4108, "history", "항구가 내려다보이는 성벽", "Castillo de Gibralfaro", "Castillo de Gibralfaro, Málaga"),
    P("말라가 대성당", 36.7202, -4.4194, "architecture", "탑 하나가 미완성인 대성당", "Málaga Cathedral", "Málaga Cathedral, Málaga"),
    P("말라가 피카소 미술관", 36.7216, -4.4183, "art", "피카소 고향의 미술관", "File:Patio del Museo Picasso Málaga (2018).jpg", "Museo Picasso Málaga, Málaga"),
    P("피카소 생가", 36.7227, -4.4166, "art", "메르세드 광장의 생가 박물관", "Casa Natal de Picasso", "Museo Casa Natal Picasso, Málaga"),
    P("로마 극장", 36.7212, -4.4167, "history", "알카사바 아래 로마 극장", "Roman Theatre of Málaga", "Teatro Romano de Málaga, Málaga"),
    P("퐁피두 센터 말라가", 36.7186, -4.4148, "art", "항구 앞 색유리 큐브 미술관", "Centre Pompidou Málaga", "Centre Pompidou Málaga, Málaga"),
    P("팔메랄 산책로", 36.7190, -4.4180, "city", "흰 파고라와 야자수 항구 산책로", "File:Palmeral de las Sorpresas 2020.jpg", "Palmeral de las Sorpresas, Málaga"),
    P("말라게타 해변", 36.7172, -4.4098, "beach", "도심 바로 옆 모래 해변", "Playa de la Malagueta", "Playa de la Malagueta, Málaga"),
    P("라리오스 거리", 36.7197, -4.4214, "city", "반들반들한 돌바닥 보행자 거리", "File:Calle Larios 3, Málaga 01.jpg", "Calle Marqués de Larios, Málaga"),
    P("아타라사나스 시장", 36.7193, -4.4243, "food", "옛 조선소 문이 남은 시장", "Mercado de Atarazanas", "Mercado Central de Atarazanas, Málaga"),
    P("카미니토 델 레이", 36.9158, -4.7728, "nature", "협곡 절벽 산책로(예약제)", "Caminito del Rey", "Caminito del Rey, Ardales"),
  ],
};
