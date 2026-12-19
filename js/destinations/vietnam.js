// 다낭·호이안 (베트남)
import { P } from "./poi.js";

export default {
  id: "vietnam", name: "다낭·호이안", country: "베트남", region: "sea",
  airport: { code: "DAD", city: "다낭", lat: 16.0439, lon: 108.1994 }, tz: "Asia/Ho_Chi_Minh",
  febHigh: 26, highs: [25, 26, 28, 31, 33, 35, 34, 34, 32, 30, 27, 25],
  lows: [19, 20, 22, 24, 25, 26, 26, 26, 25, 24, 22, 20], rain: [82, 24, 25, 35, 81, 83, 93, 141, 351, 628, 448, 218], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["history", "beach", "food", "city", "nomad"],
  sights: ["호이안 구시가", "내원교", "미케 해변", "미선 유적"],
  wearNote: "후에 왕궁·사원은 어깨·무릎 가리기", // 옷차림에 늘 붙는 말(출처 확인), 나머지는 js/wear.js가 달마다 만든다
  photo: "Hoi An ancient town lanterns",
  stayNames: ["Lantern House Boutique", "Old Town Little Homestay", "Han River View Hotel", "Beachside Garden Villas", "Marble Coast Grand Resort", "Lantern Lane Hostel"],
  pois: [
    P("호이안 구시가", 15.8801, 108.338, "history", "밤 등불 거리", "Hoi An ancient town", "Hoi An Ancient Town, Hoi An"),
    P("내원교", 15.8773, 108.3263, "architecture", "일본인 다리", "Japanese Covered Bridge Hoi An", "Japanese Covered Bridge, Hoi An"),
    P("미케 해변", 16.0544, 108.2478, "beach", "아침 수영", "My Khe beach Da Nang", "My Khe Beach, Da Nang"),
    P("오행산", 16.0036, 108.2638, "nature", "동굴 사원", "Marble Mountains Da Nang", "Marble Mountains, Da Nang"),
    P("미선 유적", 15.7642, 108.124, "history", "참파 왕국 사원군", "My Son Sanctuary", "My Son Sanctuary, Da Nang"),
    P("후에 왕궁", 16.4698, 107.5786, "history", "응우옌 왕조 도읍", "Imperial City Hue", "Imperial City, Hue"),
    P("골든 브리지", 15.9949, 107.9963, "nature", "바나힐 손 모양 다리", "Golden Bridge (Vietnam)", "Golden Bridge, Ba Na Hills, Da Nang"),
    P("용다리", 16.0611, 108.2267, "city", "주말 밤 불 뿜는 다리", "Dragon Bridge (Da Nang)", "Dragon Bridge, Da Nang"),
    P("하이반 고개", 16.2, 108.1333, "nature", "해안 고갯길 전망", "Hải Vân Pass", "Hai Van Pass, Vietnam"),
    P("참 조각 박물관", 16.0599, 108.2226, "art", "참파 조각", "Museum of Cham Sculpture", "Museum of Cham Sculpture, Da Nang"),
    P("투본강", 15.863, 108.283, "nature", "호이안 강 위 배", "Thu Bồn River", "Thu Bon River, Hoi An"),
  ],
};
