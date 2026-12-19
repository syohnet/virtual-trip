# 여행갔다옴

결제 없이 떠나는 가상 여행 웹앱. 가고 싶은 곳을 고르고, 항공권을 끊고, 숙소를 잡고, 카카오톡으로 공유한다.

**사이트**: https://www.gatdaom.com

> 모든 항공편·숙소·가격은 가상 데이터이며 실제 결제·예약은 이루어지지 않는다.

## 주요 기능

- 여행 날짜·인원·취향에 맞는 여행지 추천(13곳)
- 가상 항공권 예매: 날짜별 최저가, 운임 비교, 좌석 선택, 결제, 모바일 탑승권
- 가상 숙소 예약: 검색 조건, 객실 선택, 결제, 예약 확인서
- 날짜별 여행 캘린더와 구글 어스 둘러보기
- 탑승권·확인서·일정 공유(링크, 카카오톡, 1080×1920 이미지)

## 기술 구성

| 항목 | 내용 |
|---|---|
| 프론트엔드 | JavaScript(ES 모듈), 프레임워크·빌드 단계 없음 |
| 저장 | 브라우저 localStorage(서버 없음) |
| 배포 | Netlify(`main` 브랜치 자동 배포) |
| 테스트 | Node 내장 테스트 |
| 사진 | 위키미디어 공용 자유 이용 사진 |

## 실행

```bash
npm run serve          # http://localhost:8080
npm test               # 단위 테스트
```

## 폴더 구조

```
index.html          앱 진입점
css/app.css         스타일
js/app.js           화면 전체
js/data.js          공통 데이터(항공사, 숙소 종류, 홈 카테고리)
js/destinations/    여행지별 데이터(한 곳 = 파일 하나)
js/share*.js        공유 링크·이미지
s/                  공유 링크 페이지(스크립트로 생성)
scripts/            사진 수집, 공유 페이지 생성
tests/              테스트
docs/               기획·조사 문서
```

## 문서

- [CONTRIBUTING.md](CONTRIBUTING.md): 이슈·브랜치·PR 규칙
- [SECURITY.md](SECURITY.md): 보안 문제 신고
- [docs/MVP.md](docs/MVP.md): 첫 버전 범위
- [docs/IDEAS.md](docs/IDEAS.md): 향후 과제
- [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md): 항공 시간표 데이터 조사
- [CLAUDE.md](CLAUDE.md): AI 코딩 도구(Claude Code)용 프로젝트 지침

## 라이선스

코드는 [MIT](LICENSE). 다음은 MIT에 포함되지 않고 각자의 조건을 따른다.

- 사진(`img/`): 위키미디어 공용 원작자의 라이선스(CC0·PD·CC BY·CC BY-SA). 작가·라이선스는 `js/photos.js`와 사이트의 출처 화면에 있다.
- 글꼴 Pretendard(`scripts/fonts/`): SIL Open Font License 1.1(`scripts/fonts/LICENSE.txt`).
- `js/vendor/qrcode.js`: qrcode-generator(Kazuhiko Arase), MIT.
- "여행갔다옴" 이름과 로고(`img/brand/`)는 라이선스 대상이 아니다. 고쳐서 따로 운영할 때는 다른 이름과 로고를 쓴다.
