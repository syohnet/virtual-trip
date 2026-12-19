// 시드니 (호주)
import { P } from "./poi.js";

export default {
  id: "sydney", name: "시드니", country: "호주", region: "oceania",
  airport: { code: "SYD", city: "시드니", lat: -33.9399, lon: 151.1753 }, tz: "Australia/Sydney",
  febHigh: 27, highs: [27, 27, 26, 24, 21, 18, 18, 19, 22, 23, 24, 26],
  lows: [20, 20, 18, 15, 12, 10, 9, 10, 12, 15, 17, 18], rain: [91, 132, 118, 114, 101, 142, 80, 75, 63, 68, 91, 73], // 1~12월 아침 최저(°C)·강수량(mm), 위키백과 기후표
  tags: ["architecture", "city", "beach", "nature"],
  sights: ["오페라 하우스", "하버 브리지", "본다이-쿠지 해안길", "블루마운틴 세 자매봉"],
  photo: "Sydney Opera House Harbour",
  stayNames: ["The Laneway Boutique Hotel", "Paddington Terrace House", "Harbourline Hotel", "Rocks Wharf Apartments", "The Sandstone Grand", "Jacaranda Backpackers"],
  pois: [
    P("오페라 하우스", -33.8568, 151.2153, "architecture", "계단에서 항구 보기", "Sydney Opera House", "Sydney Opera House, Sydney"),
    P("하버 브리지", -33.8523, 151.2108, "city", "다리 걸어서 건너기", "Sydney Harbour Bridge", "Sydney Harbour Bridge, Sydney"),
    P("본다이-쿠지 해안길", -33.8915, 151.2767, "nature", "절벽 해안 산책", "Bondi to Coogee walk", "Bondi to Coogee Coastal Walk, Sydney"),
    P("더 록스", -33.8599, 151.209, "history", "초기 정착지 골목", "The Rocks Sydney", "The Rocks, Sydney"),
    P("블루마운틴 세 자매봉", -33.7321, 150.3121, "nature", "당일치기", "File:Three sisters z Echo Point - panoramio.jpg", "Three Sisters, Katoomba"),
    P("뉴사우스웨일스 미술관", -33.8688, 151.2173, "art", "무료 상설전", "Art Gallery of New South Wales", "Art Gallery of New South Wales, Sydney"),
    P("왕립 식물원", -33.8639, 151.2169, "nature", "오페라 하우스 옆 정원", "Royal Botanic Garden, Sydney", "Royal Botanic Garden Sydney, Sydney"),
    P("타롱가 동물원", -33.8433, 151.2411, "nature", "페리 타고 가는 동물원", "Taronga Zoo Sydney", "Taronga Zoo, Sydney"),
    P("맨리 해변", -33.7897, 151.2878, "beach", "페리로 가는 해변", "Manly Beach", "Manly Beach, Sydney"),
    P("달링 하버", -33.8723, 151.199, "city", "항구 산책로", "Darling Harbour", "Darling Harbour, Sydney"),
    P("퀸 빅토리아 빌딩", -33.8718, 151.2067, "architecture", "옛 시장 건물 쇼핑몰", "Queen Victoria Building", "Queen Victoria Building, Sydney"),
    P("왓슨스 베이", -33.8428, 151.2812, "nature", "절벽 전망과 해산물", "Watsons Bay", "Watsons Bay, Sydney"),
    P("호주 박물관", -33.8743, 151.2134, "art", "자연사 박물관", "Australian Museum building College Street Sydney", "Australian Museum, Sydney"),
  ],
};
