# 무사시 포켓 여행

도쿄 네리마구 사립 무사시 고등학교 주변의 한국어 여행 안내 사이트입니다.

[기존 사이트 열기](https://musashi-pocket-trip-1122.relief-8466.chatgpt.site/)

## 포함된 기능

- 10·20·30·45·60·90분 자유시간별 장소 추천
- 장소와 취향 검색, 저장 목록
- 장소 설명과 리뷰 근거 확인 후 지도·길찾기
- 여행 PDF 다운로드

## 파일

`dist/`에 실제 사이트와 PDF가 있습니다. `places.json`은 장소 정보 원본이며, 사이트에서는 `dist/places.js`를 사용합니다. 장소 내용을 변경할 때 두 파일을 함께 갱신하세요.

## 실행

프로젝트 폴더에서 `python3 -m http.server 8000 --directory dist`를 실행한 뒤 브라우저에서 `http://localhost:8000`을 여세요.

## 자료의 범위

검색은 조사한 9곳을 대상으로 하며 실시간 리뷰 검색이 아닙니다. 도보 시간은 실측하지 않은 예상입니다. 10분 코스는 실제 출입문에서 편도 3분 이내이고 계산 대기가 없을 때만 가능한 조건부 일정입니다.

PDF는 현재 사이트의 10·20·30·45·60·90분 코스, 장소 9곳, 기존 리뷰 요약과 원문 링크를 반영한 11쪽 동기화판입니다. 리뷰를 이번 개정에서 새로 수집하지 않았으며 조사 시점과 근거의 범위를 PDF에 표시했습니다.

[최신 PDF 보기](dist/musashi-guide.pdf)

[GitHub Pages 사이트 열기](https://hyunseoyu21.github.io/musashi-pocket-trip/)

`main` 브랜치에 변경 사항을 저장하면 GitHub Actions가 `dist/`를 GitHub Pages에 자동 게시합니다. 기존 Sites 사이트는 별도로 유지됩니다.

이 GitHub 복사본과 기존 Sites 사이트는 자동으로 동기화되지 않습니다.
