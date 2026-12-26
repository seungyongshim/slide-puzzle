# 퍼즐 놀이터

브라우저에서 동작하는 3×3 / 4×4 / 5×5 슬라이드 퍼즐입니다. 빌드 과정 없이 실행됩니다.

| 경로 | 내용 |
|---|---|
| `index.html` | 대문 (테마 선택) |
| `kukbo/` | 국보 맞추기 |
| `magic/` | 별빛 마법학교 (직접 그린 오리지널 그림, 내 사진 불러오기) |
| `common/` | 게임 코드와 기본 스타일 |

테마를 추가하려면 폴더를 만들어 `theme.js`(그림 목록)와 `theme.css`(색)를 넣습니다.

## 조작

- 빈칸과 같은 줄의 타일을 클릭/터치
- 방향키 또는 스와이프

## 아이패드

가로·세로 화면에 맞춰 배치가 바뀝니다. Safari의 공유 → "홈 화면에 추가"를 하면 앱처럼 전체 화면으로 열립니다. 소리가 안 나면 무음 모드와 음량을 확인하세요.

## 효과와 소리

타일 이동·제자리·완성 효과가 있습니다. 소리는 Web Audio로 생성하며 화면의 "소리" 체크박스로 끌 수 있습니다.

## GitHub Pages 배포

1. GitHub에 저장소를 만들고 이 폴더의 파일을 `main` 브랜치에 올립니다.
2. 저장소의 **Settings → Pages**에서 Source를 **Deploy from a branch**, 브랜치를 `main` / `(root)`로 지정합니다.
3. 잠시 후 `https://<사용자명>.github.io/<저장소명>/`에서 접속합니다.

## 그림 출처 (국보)

모두 정사각형으로 편집했습니다 (자르기 또는 여백 채우기). CC BY-SA 4.0 사진의 편집본은 같은 라이선스를 따릅니다.

| 그림 | 저작자 | 라이선스 |
|---|---|---|
| [숭례문](https://commons.wikimedia.org/wiki/File:%EC%84%9C%EC%9A%B8_%EC%88%AD%EB%A1%80%EB%AC%B8_%EC%B8%A1%EB%A9%B4_%EC%A0%84%EA%B2%BD_%282015%EB%85%84%29.jpg) | Vichycombo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [경복궁 근정전](https://commons.wikimedia.org/wiki/File:Front_view_of_the_Imperial_Throne_Hall_Geunjeongjeon_at_Gyeongbokgung_Palace_with_blue_sky_in_Seoul.jpg) | Basile Morin | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [불국사 다보탑](https://commons.wikimedia.org/wiki/File:%EA%B2%BD%EC%A3%BC_%EB%B6%88%EA%B5%AD%EC%82%AC_%EB%8B%A4%EB%B3%B4%ED%83%91.jpg) | Asadal | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [첨성대](https://commons.wikimedia.org/wiki/File:Cheomseongdae-1.jpg) | Zsinj | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [석굴암](https://commons.wikimedia.org/wiki/File:Front_view_of_Seokguram_from_front_chamber.jpg) | 한석홍 | [공공누리 제1유형](http://www.kogl.or.kr/info/licenseType1.do) |
| [백제 금동대향로](https://commons.wikimedia.org/wiki/File:%EB%B0%B1%EC%A0%9C_%EA%B8%88%EB%8F%99%EB%8C%80%ED%96%A5%EB%A1%9C.jpg) | 국립중앙박물관 | [공공누리 제1유형](http://www.kogl.or.kr/info/licenseType1.do) |
| [훈민정음 해례본](https://commons.wikimedia.org/wiki/File:Hunminjeongum.jpg) | - | 퍼블릭 도메인 |
| [인왕제색도](https://commons.wikimedia.org/wiki/File:Inwangjesaekdo.jpg) | 정선 | 퍼블릭 도메인 |

## 그림 출처 (마법학교)

`magic/images/`의 그림은 이 게임을 위해 직접 그린 것입니다.
