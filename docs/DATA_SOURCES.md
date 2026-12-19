# 항공 시간표 데이터 조사 (2026-12-12)

목적: SerpApi 실시간 가격 검색(유료) 대신 정기 운항 시간표(어느 노선을 무슨 요일 몇 시에 운항하는지)를 쓴다. 다른 사람이 쓰는 공개 정적 웹앱이 될 수 있다는 전제로 무료 여부와 저장·재배포 조건을 본다. 각 서비스의 공식 페이지에서 확인한 내용만 적었다.

| 출처 | 앞으로의 날짜 시간표 | 무료 사용 | 공개 앱에 저장·재배포 |
|---|---|---|---|
| OpenFlights | 없음. 노선표에 시각·요일이 없고, 노선 데이터는 2014-06 이후 갱신 중단 | 무료 | 가능(출처 표시 + ODbL 동일 조건 공개) |
| Aviationstack | 유료(Basic $49.99/월부터)에만 `flight_schedules`, `flightsFuture` | 무료 100회/월, 시간표 기능 없음, 비상업 | 조건 확인 못 함 |
| AeroDataBox | 있음, Basic(무료)에서 "최대 365일 앞" (데이터 범위에 따라) | 무료 400 units/월, 1회/초, 상업 이용 불가, 출처 표시 필요 | 불가: 7일까지만 저장, 영구 사본·원본 재배포 금지. API 키를 공개 저장소·브라우저 코드에 노출하면 약관 위반 |
| FlightAware AeroAPI | `scheduled_departures`/`scheduled_arrivals` 등 있음 | 월 $5 상당 무료 사용량 | Personal 등급은 개인·학술 목적만, B2C는 Standard($100/월부터) |

결론:

- 무료로 쓰면서 공개 앱에 실제 시간표를 저장해 보여 줄 수 있는 출처는 찾지 못했다.
- 혼자 쓰는 MVP라면 AeroDataBox 무료 등급을 자체 서버에서 호출해 7일 이내로 캐시하는 방식은 약관 범위 안이다(비상업, 출처 표시, 키는 서버에만).
- 공개 배포 때는 유료 등급(재배포 조건 재확인)으로 가거나, 가상 시간표를 쓴다.

읽은 페이지: openflights.org/data.php, aviationstack.com/product, docs.apilayer.com/aviationstack, aerodatabox.com(pricing, terms, 2026-09 terms update), flightaware.com/commercial/aeroapi. 읽지 못한 것: Aviationstack 약관, FlightAware 이용약관, AeroDataBox 응답 형식(시각·요일 필드).
