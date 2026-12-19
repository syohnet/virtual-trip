// 명소 한 곳. en은 구글 지도 검색용 영어 이름("이름, 도시"). photo는 위키미디어 공용 검색어, 또는 "File:"로 시작하는 파일 이름(검색이 엉뚱한 사진을 고를 때 직접 지정).
export const P = (name, lat, lon, kind, note, photo, en) => ({ name, lat, lon, kind, note, photo, en });
