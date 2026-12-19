// 오스틴 (미국 텍사스). 명소는 모두 오스틴 시내와 근교.
import { P } from "./poi.js";

export default {
  id: "austin", name: "오스틴", country: "미국", region: "namerica",
  airport: { code: "AUS", city: "오스틴", lat: 30.1944, lon: -97.67 }, tz: "America/Chicago",
  febHigh: 19, highs: [17, 19, 23, 27, 31, 34, 36, 37, 33, 28, 22, 18],
  lows: [5, 8, 11, 15, 19, 23, 24, 24, 21, 16, 10, 6], rain: [67, 48, 73, 61, 128, 93, 50, 70, 88, 99, 74, 69], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["city", "food", "nature", "art", "history", "nomad"],
  sights: ["텍사스 주 의사당", "바튼 스프링스 풀", "사우스 콩그레스", "레이디 버드 호수"],
  photo: "File:Busy people at a coffee shop (Unsplash).jpg",
  stayNames: ["Live Oak Boutique Hotel", "Little Pecan Inn", "Riverbend Hotel Austin", "South Lamar Suites", "The Lone Star Grand", "Armadillo Hostel"],
  pois: [
    P("텍사스 주 의사당", 30.2747, -97.7404, "history", "분홍 화강암 의사당", "File:TexasStateCapitol-2010-01.JPG", "Texas State Capitol, Austin"),
    P("레이디 버드 호수", 30.2638, -97.7512, "nature", "호숫가 산책로·카약", "File:Recreational Kayakers on Lady Bird Lake in Austin, Texas.jpg", "Lady Bird Lake, Austin"),
    P("바튼 스프링스 풀", 30.2640, -97.7713, "nature", "1년 내내 20도 샘물 수영장", "Barton Springs Pool", "Barton Springs Pool, Austin"),
    P("사우스 콩그레스", 30.2496, -97.7497, "city", "개성 있는 작은 가게 거리", "File:Soco-Austin-Jul2010-1.JPG", "South Congress Avenue, Austin"),
    P("콩그레스 애비뉴 다리", 30.2617, -97.7451, "nature", "봄~가을 해 질 녘 박쥐 비행", "Congress Avenue Bridge bats", "Ann W. Richards Congress Avenue Bridge, Austin"),
    P("질커 공원", 30.2636, -97.7767, "nature", "도심 큰 잔디 공원", "Zilker Park Austin", "Zilker Metropolitan Park, Austin"),
    P("6번가", 30.2672, -97.7390, "city", "라이브 음악 거리", "Sixth Street Austin", "6th Street, Austin"),
    P("레이니 스트리트", 30.2587, -97.7385, "food", "옛 집을 고친 바 거리", "Rainey Street Austin", "Rainey Street, Austin"),
    P("블랜턴 미술관", 30.2808, -97.7375, "art", "텍사스 대학교 미술관", "File:Exterior grounds and plaza by Snøhetta at the Blanton Museum of Art in Austin--photo by Steven Saylor.jpg", "Blanton Museum of Art, Austin"),
    P("텍사스 역사 박물관", 30.2804, -97.7391, "history", "텍사스 역사 전시", "Bullock Texas State History Museum", "Bullock Texas State History Museum, Austin"),
    P("LBJ 대통령 도서관", 30.2858, -97.7292, "history", "존슨 대통령 기록관", "File:Lyndon Baines Johnson Library and Museum - 3.jpg", "LBJ Presidential Library, Austin"),
    P("마운트 보넬", 30.3207, -97.7735, "nature", "콜로라도강 전망 언덕", "Mount Bonnell Austin", "Mount Bonnell, Austin"),
  ],
};
