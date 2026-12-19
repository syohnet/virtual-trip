// 새 여행지 틀. 이 파일을 <id>.js로 복사해서 채우고, index.js에 import 한 줄과 배열 한 칸을 더한다.
// 그다음 python3 scripts/fetch_photos.py(사진), python3 scripts/make_share_pages.py(공유 페이지), npm test(빠진 칸 확인).
import { P } from "./poi.js";

export default {
  id: "newplace", // 영어 소문자. 주소(s/<id>/)와 사진 파일 이름에 쓰인다.
  name: "도시 이름",
  country: "나라",
  region: "europe", // region: europe | sea | oceania | pacific | namerica (data.js의 CARRIERS, STAY_BASE_KRW)
  airport: { code: "XXX", city: "공항 도시", lat: 0, lon: 0 },
  tz: "Europe/Madrid", // tz: IANA 시간대
  febHigh: 15, // 2월 평년 낮 최고기온(°C) = highs[1]
  highs: [0, 15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 1~12월 평년 낮 최고기온(°C), 위키백과 기후표(1991–2020 평년값) 반올림
  lows: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  rain: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 같은 표의 아침 최저(°C)·강수량(mm)
  // wearNote: "사원은 어깨·무릎 가리기", // 옷차림에 늘 붙는 말(있으면, 출처 확인). 옷차림은 js/wear.js가 달마다 만든다
  tags: ["history", "food"], // data.js의 TAGS 키
  sights: ["명소1", "명소2", "명소3", "명소4"], // 주요 관광지 4곳. 각 이름 안에 pois의 명소 이름이 들어 있어야 한다(예: "사그라다 파밀리아 성당" ← "사그라다 파밀리아").
  photo: "English search text", // 큰 사진. 위키미디어 공용 검색어 또는 "File:..."
  // 가상 숙소 이름 6개(STAY_TYPES 순서: snail, corner, cloud, slow, keeper, wind).
  // 실제 있을 법한 영어 이름, 유명 체인·호텔 이름은 피한다. 배포 전에 같은 이름의 실제 숙소가 있는지 검색한다.
  stayNames: ["", "", "", "", "", ""],
  pois: [
    // P(이름, 위도, 경도, 태그, 한 줄 설명, 사진 검색어, 지도 검색용 영어 이름 "이름, 도시")
    P("명소1", 0, 0, "history", "한 줄 설명", "English search text", "Place Name, City"),
  ],
};
