# Data Mapping 정의서 — t-template-K

`standard-template-data.json` 기준 HTML의 `data-*` 속성 매핑 정의.

원본 디자인: [hillstay.kr](https://hillstay.kr/) (정본) / 동일 계열 대조: [milagro.kr](https://milagro.kr/)

두 사이트는 같은 트립일레븐 원본의 **완전히 동일한 스킨**이다.
`index` 마크업은 클래스 구성·순서가 한 글자도 다르지 않고, `style.css` / `custom.js` 도 같다.
갈리는 것은 데이터뿐이다 — 객실 3실(hillstay) / 9실(milagro), 시설·지역명.

정본은 **hillstay.kr** 로 삼고, 객실이 많을 때의 `room_list` 동작만 milagro 로 대조한다.

베이스 인프라는 **t-template-J** 에서 가져왔다. 전 템플릿 `index.html` 섹션 구성을 원본과
대조했을 때 `visual_box` + `visual_txt` + `main_room` 조합을 가진 후보가 C2 / E2 / G / H / J
였고, 그중 J 가 가장 최근 작업분이라 매퍼 9종·preview-handler·린트 설정이 최신이었다.
**J 의 디자인은 가져오지 않았다** — CSS·마크업·UI 스크립트는 전부 hillstay 원본이다.

### 원본과 다르게 간 것

- **PC 상단 메뉴(LNB) 없음.** 원본은 우상단 햄버거로 여는 `.aside` 패널 하나뿐이다.
  J 의 `#hd_lnb` hover 서브메뉴는 마크업·CSS·JS 모두 가져오지 않았다.
- **푸터 사업자정보 3줄 분리.** 원본은 `사업자 : 000 / 상호명 : 000<br>대표자 : 000` 을
  `<dd>` 하나에 몰아넣어 25% 칸에서 제멋대로 접힌다. `사업자번호 / 상호명 / 대표자` 를
  각각 `<dd data-footer-row>` 로 쪼갰다.
- **푸터 `map.` 위 빈 `<dd>` 제거.** 원본의 `<dd><strong></strong></dd>` 때문에 `map.` 줄만
  아래로 밀려 옆 칸 `tel.` 과 높이가 어긋난다.
- **상담하기 버튼(`#talk_custom_button`) 은 마크업만 심어 두고 숨겨 둔다.**
  bookingplay CTI `tid` 를 담을 필드가 백오피스 스키마에 아직 없다 (아래 「상담하기 버튼」 참고).

## 진행 현황

| 구분   | 파일                                                                         | 상태                   |
| ------ | ---------------------------------------------------------------------------- | ---------------------- |
| 공통   | `styles/theme.css` (토큰 5개)                                                | 완료                   |
| 공통   | `styles/reset.css`                                                           | 미사용 폰트 정리       |
| 공통   | `styles/style.css` (상단/하단/메인 원본 이식 + 토큰화)                       | 완료                   |
| 공통   | `styles/style.css` 서브 전 구간 (공통표 / about / location / room / special) | 완료                   |
| 공통   | `styles/popup.css`                                                           | 공통본 그대로          |
| 공통   | `js/` 인프라                                                                 | J 복사본 + K 대응      |
| 공통   | `common/header.html` + `common/footer.html` + `header-footer-mapper.js`      | 완료                   |
| 공통   | `js/common.js` (원본 `custom.js` UI 동작 + `TplSwiper`)                      | 완료                   |
| 페이지 | `index.html` + `index-mapper.js` + `pages/index.js`                          | 완료                   |
| 페이지 | `main.html` + `main-mapper.js` + `pages/main.js`                             | 완료                   |
| 페이지 | `layout-map.html` + `layout-map-mapper.js` + `pages/layout-map.js`           | 완료                   |
| 페이지 | `room.html` + `room-mapper.js` + `pages/room.js`                             | 완료                   |
| 페이지 | `facility.html` + `facility-mapper.js` + `pages/facility.js`                 | 완료                   |
| 페이지 | `reservation.html` + 매퍼 + `pages/reservation.js`                           | 완료                   |
| 페이지 | `nearby-attractions.html` + 매퍼 + `pages/nearby-attractions.js`             | 완료                   |
| 페이지 | `directions.html` + `directions-mapper.js` + `pages/directions.js`           | 완료 — 원본 없음, 조립 |
| 페이지 | `404.html`                                                                   | 공통본 그대로 사용     |

**전 페이지 이식 완료.** `styles/theme.css` 확정, 죽은 코드 정리,
`standard-template-data.json` 플레이스홀더 원복까지 끝났다.

---

## 원본 페이지 → 템플릿 파일명

| 원본 (hillstay.kr)    | 템플릿                     | 데이터 소스                                  |
| --------------------- | -------------------------- | -------------------------------------------- |
| `index.html`          | `index.html`               | `pages.index.sections[0]`                    |
| `about.html`          | `main.html`                | `pages.main.sections[0]`                     |
| `room.html` 목록      | `layout-map.html`          | `pages.layoutMap.sections[0]`                |
| `room.html?room_id=`  | `room.html?room_id=`       | `pages.room[]` + `roomtypes[]` + `rooms[]`   |
| `special.html` (목록) | `facility.html?id=` (상세) | `property.facilities[]`                      |
| `reservation.html`    | `reservation.html`         | `pages.reservation.sections[0]` + `property` |
| `travel.html`         | `nearby-attractions.html`  | `pages.nearbyAttractions.sections[0]`        |
| **원본 없음**         | `directions.html`          | `pages.directions.sections[0]` + `property`  |
| —                     | `404.html`                 | 공통본                                       |

원본 메뉴는 `소개 / 객실보기 / 특별함 / {지역}여행 / 예약하기 / 이용안내` 6개다.
⚠️ **오시는길·지도 페이지는 원본에 아예 없다** — `traffic.html` / `map.html` / `location.html`
모두 404 이고, 두 사이트 어느 페이지에도 지도가 없다(주소는 헤더 aside 와 푸터 텍스트뿐).
우리 템플릿은 필수 페이지라 이 스킨의 다른 서브 페이지 어휘로 조립했다 — `directions.html` 항목 참고.

원본 객실 id 참고 — hillstay: `32500 / 32501 / 35212` (3실) / milagro: `33073~41374` (9실).

---

## 구현 원칙

A/B/C2/D2/E2/G/H/I 와 동일하다.

- 파일명과 JS 구조는 우리 템플릿 구조를 따른다. 원본 `about.html`, `special1~9.html`,
  `travel.html` 파일명은 쓰지 않는다.
- 페이지 링크는 GitHub Pages 하위 경로 배포를 위해 상대경로(`./xxx.html`)만 쓴다.
- 이미지·아이콘 등 템플릿 고정 에셋은 `images/` 에 둔다. 원본 도메인(`/assets/...`) 직접 참조 금지.
- **로고는 고정 저장하지 않는다.** `homepage.images[0].logo[isSelected]` → 숙소명 텍스트 →
  placeholder 3단 폴백. 헤더 2곳(`.logo1` / `.logo2`) + 푸터 1곳(`.foot_logo`) + 파비콘이 같은 값을 쓴다.
- **객실 목록의 단일 소스는 `homepage.customFields.roomtypes`** 다. 최상위 `rooms[]` 는
  `roomtypes[i].id === rooms[j].id` 매칭으로 **상세값을 조회할 때만** 쓴다.
- 각 페이지 mapper 는 `js/preview-handler.js` 의 `mapperConfig` 에 등록한다. 초기화 주체는
  `preview-handler` 이고, 페이지 매퍼의 `DOMContentLoaded` 핸들러는 `if (window.previewHandler) return;` 로 빠진다.
- **렌더 게이트**: 각 HTML `<head>` 에 `html.tpl-loading body{opacity:0}` + `window.__tplReveal`(3초 타임아웃)을 둔다.
- **원본의 장식용 하드코딩 텍스트는 그대로 둔다.** 모든 영역을 매핑하지 않는다.
- **원본에서 주석 처리된 블록은 가져오지 않는다.** (아래 「원본에서 가져오지 않은 것」 참고)
- 값이 비어 있으면 `firstText()` / `cleanText()` 가 `trim()` 후 판단해 다음 폴백으로 넘어간다.
- Swiper 초기화는 `TplSwiper.init()` / `initVisual()` / `initRoomList()` 를 거친다.

### 문구 매핑 1순위는 항상 `customFields`

각 페이지의 제목·설명 슬롯은 **`pages.{page}.sections[0]` 의 값이 1순위**이고,
비어 있을 때만 원본 문구(+숙소명)를 기본값으로 쓴다.

| 페이지               | 슬롯                     | 1순위                                  | 폴백                                                |
| -------------------- | ------------------------ | -------------------------------------- | --------------------------------------------------- |
| `index`              | 히어로 대제목 / 리드     | `hero.title` / `description`           | 숙소명 / `Welcome To {영문 숙소명}`                 |
| `index`              | 히어로 아래 문구 밴드    | `hero.description`                     | **없음 — 비면 밴드째 숨김**                         |
| `index`              | 객실 미리보기 제목 2줄   | `essence.title` / `description`        | `당신의 {숙소명}` / `당신을 위한 아름다운 …`        |
| `index`              | 예약 배너 2줄            | `closing.description/title`            | `Welcome To …` / `Make your Stay …`                 |
| `index`              | 둘러보기 리드            | `gallery.description/title`            | `{숙소명} 내·외부 둘러보기`                         |
| `main`               | 세로쓰기 카피            | `hero.title`                           | `지금이순간 / 너와 / 나에게 / 제일 / …`             |
| `main`               | 인사말 / 해시태그 줄     | `about[0].description` / `title`       | `property.description` / 없음(숨김)                 |
| `layout-map`         | 히어로 한 줄             | `hero.title`                           | `우리가 머무를 그 곳`                               |
| `layout-map`         | ROOM PREVIEW / PREVIEW   | `hero.description` / `about.title`     | `당신을 위한 아름다운 …` / `{숙소명}의 객실을 …`    |
| `room`               | 히어로 한 줄 / 리드      | `hero.title` / `description`           | `우리가 머무를 그 곳, {객실명}` / `온전한 휴식을 …` |
| `facility`           | 시설명 / 영문명 / 소개문 | `facilities[].name/nameEn/description` | 없음 (라벨 `SPECIAL` / 제목 2줄은 하드코딩)         |
| `reservation`        | 히어로 한 줄 / 제목      | `hero.title` / `about.title`           | `너와 함께했던 그 곳의 향기` / `이용안내`           |
| `nearby-attractions` | 히어로 한 줄 + 제목      | `hero.title` / `description`           | `너와 함께 떠나는 여행지` (두 곳이 같은 값)         |
| `directions`         | 히어로 한 줄 + 제목      | `hero.title`                           | `오시는 길` (두 곳이 같은 값)                       |
| `directions`         | 교통 안내 제목 / 본문    | `notice.title/description`             | `대중교통 이용시`                                   |

**배정할 블록이 없어 하드코딩으로 남긴 자리**는 다음과 같다. 모두 섹션 라벨·영문 장식 문구이고
본체는 `facilities[]` / `roomtypes[]` / `property` 가 채운다.

- 모든 페이지의 `.title_box span` 눈썹 (`ROOMS PREVIEW` / `SPECIAL POINTS` / `ABOUT` / `LOCATION` …)
- 모든 서브 히어로의 `h3` (`ABOUT` / `ROOMS PREVIEW` / `LOCATION` / `RESERVATION` / `TRAVEL` / `SPECIAL`)
  — 페이지 이름이라 데이터로 뺄 값이 아니다
- `index` / `room` / `layout-map` 의 `.main_room .title_box` 영문 라벨 (`FOR` / `ROOM PREVIEW` / `PREVIEW`)
- `layout-map` 의 `FOR` 줄 본문 (`당신의 {숙소명}`) — 원본 CSS 가 이 페이지에서 숨기는 자리다
- `index` 의 `.main_special .ps_txt` (`Special Points`, Alex Brush 배경 장식)
- `index` / `main` 의 `.main_wide_bg strong` (`Make your Stay Even Better`) — **두 원본이 완전히 동일**
- `room` 의 `ROOMS` / `Information` 라벨, 표 머리글 5개(`객실명 / 기준 / 최대 / 유형 / 평형`), `집기품목` 라벨
- `reservation` 의 `RESERVATION` 영문 라벨과 `#펜션안내` / `#환불규정` dt 라벨
- `directions` 의 `LOCATION` 영문 라벨, `자가용 이용시` dt, `네비게이션에 주소를 검색해주세요.` 리드
  — 원본에 대응 페이지가 없어 베껴 올 원문 자체가 없다

### 매핑하지 않은 `customFields` 필드

배정할 자리가 원본 마크업에 없어 읽지 않는 값이다. **의도된 미사용**이다.

| 필드                                                         | 이유                                                                    |
| ------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `mediaType` / `videos` (`index.signature` 제외)              | 원본에 비디오 영역이 없다. `index.signature` 만 인트로 영상 밴드에 쓴다 |
| `index.essence.images` / `signature.images`                  | 두 섹션의 본체가 `roomtypes[]` / `facilities[]` 라 사진 자리가 없다     |
| `layoutMap.about.description`                                | 배치도 이미지 옆에 글을 놓을 자리가 없다 (`about.title` 은 쓴다)        |
| `reservation.about.images`                                   | 히어로는 `hero.images` 를 쓰고, 본문에 사진을 놓을 자리가 없다          |
| `room.hero.title/description`, `gallery.title/description`   | 원본 객실 상세 히어로에 `.txt_box` 가 없다                              |
| `pages.facility[]` 전체 (`hero` / `about` / `experience`)    | 내용을 전부 `property.facilities[]` 에서 읽는다 (I 와 동일)             |
| `pages.index.sections[0].signature` title/description/images | `.main_room` 은 특색이 아니라 **객실 미리보기**라 `essence` 를 받는다   |

---

## 공통 — 헤더 / 푸터

`common/header.html` · `common/footer.html` 을 `js/header-footer-loader.js` 가 fetch 로 주입하고,
`header-footer-mapper.js` 가 `headerFooterLoaded` 이벤트에서 매핑한다.

| 슬롯                                               | 데이터                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| `[data-logo-image]` / `.logo_text` / `.logo_sub`   | `homepage.images[0].logo[isSelected]` → 숙소명 → placeholder       |
| `link[rel=icon]`                                   | 같은 로고 URL (없으면 그대로 둔다)                                 |
| `[data-property-name]` / `[data-property-name-en]` | `customFields.property.name` → `property.name` / 영문명 체인       |
| `[data-rooms-submenu]`                             | `roomtypes[]` (그룹이 있으면 그룹명으로 접는다)                    |
| `[data-special-submenu]`                           | `property.facilities[]` (displayOrder 순)                          |
| `[data-special-menu]`                              | 시설 0개면 SPECIAL 메뉴째 숨김                                     |
| `[data-menu-id="layout-map"]`                      | `pages.layoutMap.sections[0].enabled === false` 면 숨김            |
| `[data-rooms-link]`                                | `객실보기` 이동처 — 켜짐 `layout-map.html` / 꺼짐 첫 객실 상세     |
| `[data-travel-menu]`                               | `pages.nearbyAttractions…enabled === false` 면 숨김                |
| `[data-booking-link]`                              | `property.realtimeBookingId` (URL 로 보일 때만 링크)               |
| `[data-ybs-button]` / `[data-ybs-wrap]`            | `property.ybsId` (없으면 줄째 숨김)                                |
| `[data-consult-button]` / `[data-consult-wrap]`    | `property.tripId` — **미구현 필드**, 없으면 버튼째 숨김            |
| `[data-homepage-socialLinks-blog]`                 | `homepage.socialLinks.blog` — 헤더 네이버 버튼 (없으면 숨김)       |
| `[data-homepage-socialLinks-instagram]`            | `homepage.socialLinks.instagram` — 헤더 인스타 버튼 (없으면 숨김)  |
| `[data-footer-property-name]`                      | 숙소명                                                             |
| `[data-footer-address]`                            | `property.address` → `businessInfo.businessAddress`                |
| `[data-footer-representative]`                     | `businessInfo.representativeName`                                  |
| `[data-footer-business-number]`                    | `businessInfo.businessNumber`                                      |
| `[data-footer-phone]` / `[data-footer-phone-link]` | `property.contactPhone[]` — 번호 수만큼 링크를 복제해 `\|` 로 구분 |

- 전화번호는 **`contactPhone` 배열**을 쓴다. `businessInfo.businessPhone` 은 쓰지 않는다.
- 푸터의 값 슬롯은 값이 비면 `<p>` 줄째 숨긴다 (`대표자 :` 만 남는 빈 줄 방지).
- 원본은 ABOUT 에 서브메뉴가 **없다**(`depth1_a` 라벨이 숙소명 한 줄이고 `depth_box` 가 비어 있다).
  우리 템플릿은 `오시는길` 페이지가 반드시 있어야 해서 `펜션소개 / 오시는길` 2개를 붙였다.
  원본 about 페이지에는 서브 탭(`.sub_cate_wrap`)도 없다 — `main.html` 에도 두지 않았다.
- 헤더 네이버·인스타그램 버튼(socialLinks): 원본(hillstay/milagro) `.hd_right` 에 주석으로 남아 있는
  `.btn_insta` 자리 = **오른쪽 fixed 세로 아이콘 열의 예약 아이콘 아래**에 `네이버 → 인스타` 순으로 이어 붙인다
  (간격은 기존 `a + a` 18px). PC·모바일 공통이고, 열이 aside(z 90) 위(z 99)에 떠 있어 메뉴를 열어도 그대로 보인다
  — aside 에 따로 넣지 않는다. 헤더 높이는 변하지 않고(열이 흐름 밖) 열만 아래로 길어진다.
  - 크기: 네이버 30×30(≤640 27), 인스타 높이 34(≤640 31) + 폭 auto(로고 122×126 비율 유지). 열 폭 34(≤640 31) 안에서 가운데.
  - 네이버 버튼은 **blog** 칸(어드민에서 네이버 플레이스 주소를 blog 에 입력), 인스타 버튼은 **instagram** 칸.
  - 마크업은 `.hidden-social-link`(숨김) 로 시작하고 `mapSocialLinks()` 가 값이 있을 때만 `href`(+`target=_blank`
    `rel=noopener`) 를 넣고 클래스를 뗀다(`null`·빈 문자열·공백·키 없음 → 숨김). 매퍼는 `facebook / instagram / blog / youtube`
    4종을 처리하고 K형 헤더 마크업은 blog·instagram 두 개다. 헤더 버튼이 하나라도 보이면 `<html data-social="on">`, 아니면 `"off"`.
  - 로고 이미지: `images/n_logo.png`(200×200), `images/insta_logo.png`(122×126) — 컬러 로고라 흰 본문 위에서도 보인다.
  - 레이아웃 보정(`[data-social='on']` 일 때만): 열이 길어져 ≤640 의 272px 히어로 가운데 다음 화살표(y152)를 덮으므로
    메인 히어로 화살표를 `top: calc(50% + 60px)` 로 열 아래로 내린다. 긴 히어로 문구가 아이콘 밑으로 들어가지 않게
    `.visual_txt` 좌우 여백을 ≤860 80px / ≤640 56px 로 넓힌다(가운데 정렬 유지).
  - 어드민 프리뷰 `section_update` 의 `section === 'socialLinks'` 는 루트 merge 가 아니라 `homepage.socialLinks` 에
    반영하고 헤더 버튼만 다시 매핑한다.

### 공통 이미지 (`images/common/`)

원본 `/assets/images/common/` 에서 가져온 것만 쓴다.

| 파일                     | 크기      | 쓰이는 곳                                                             |
| ------------------------ | --------- | --------------------------------------------------------------------- |
| `hd_ico_menu.png`        | 34×24     | 헤더 햄버거 (`.btn_menu`)                                             |
| `hd_ico_reservation.png` | 34×36     | 헤더 실시간예약 (`.btn_reserve`)                                      |
| `talk.png`               | 92×91     | 모바일 실시간예약 플로팅 버튼 (빨강 `예약하기`)                       |
| `consult.png`            | 92×91     | 우측 하단 상담하기 (파랑 `상담하기`)                                  |
| `about_img_bg.png`       | 1280×1680 | about 창 슬라이더 위에 겹치는 흰 **창틀** 오버레이 (`.about_sld .bg`) |

⚠️ **J 의 `b_nav.png`(100×90) / `reserv_icon.png`(82×90) 를 쓰면 안 된다.**
평균색이 `#333`(검정)이라 히어로 사진 위 투명 헤더에서 보이지 않는다.
원본 아이콘은 `#d7d7d7`(흰색 계열)이고 CSS `.hd_right {width:34px}` 에 원본 크기가 정확히 맞는다.

⚠️ 화살표는 이미지가 아니다. 히어로 `.arw` 와 `.scroll_btn` 모두 CSS `border` 로 그린 꺾쇠다.
about·room 의 와이드 슬라이더 화살표도 같은 `.arw` 꺾쇠다. 그래서
`next / prev / room_next / room_prev.png` 는 **파일째 삭제했다**(`b_nav` / `reserv_icon` / `close` 도 같이).

⚠️ `close.png` 도 삭제했다. 원본 aside 에는 닫기 버튼이 없다.
`.hd_right`(fixed, z-index 99)가 패널(z-index 90) 위에 떠 있어 같은 햄버거를 다시 누르는 것이 닫기다.
원본 `custom.js` 가 바인딩하는 `.btn_close` 는 어느 페이지에도 없는 죽은 셀렉터다.

### 상담하기 버튼 (`#talk_custom_button`)

원본은 우측 하단에 플로팅 버튼 2개를 세로로 쌓는다.

| 요소                       | 이미지               | 위치          | 노출      |
| -------------------------- | -------------------- | ------------- | --------- |
| `#talk_custom_button`      | `consult.png` (파랑) | `bottom:6px`  | 전 화면폭 |
| `.ft_btn_reserve.for_m.on` | `talk.png` (빨강)    | `bottom:80px` | 모바일만  |

상담 URL 은 `https://www.bookingplay.co.kr/api/cti_eicn/kakao_happy_talk?tid={tid}` 다.

⚠️ **trip id 를 담을 백오피스 필드가 아직 없다.** `ybsId` / `realtimeBookingId` 에서 유도할 수
없는 독립 식별자다.

| 사이트   | `tid` | `ypIdx`(=`ybsId`) | `bizes`(=`realtimeBookingId`) |
| -------- | ----- | ----------------- | ----------------------------- |
| hillstay | 4657  | 71659             | 1083554                       |
| milagro  | 5042  | 27861             | 1131281                       |

세 값 사이에 규칙이 없다. 기존 bookingplay 사이트가 있는 업체라면 크롤링으로
`/kakao_happy_talk\?tid=(\d+)/` 를 뽑을 수는 있지만, **저장할 필드가 없으면 템플릿이
읽을 방법이 없다.** 신규 업체는 크롤링 대상도 없다.

그래서 마크업·CSS·매퍼는 미리 심어 두고 값이 없는 동안은 버튼째 숨긴다
(`mapKakaoTalk()`, `[data-ybs-wrap]` 과 같은 패턴). 필드가 생기면 그대로 동작한다.

**백엔드에 요청한 스펙** — `property.tripId`, `string`(nullable), **ID 만** 내려받는다.

⚠️ 값은 **trip id** 다. 카카오 계정 ID 가 아니다 — bookingplay(트립일레븐) 시스템의
업체 식별자이고 상담 URL 의 `?tid=` 파라미터에 들어간다.

| 버튼       | 데이터 값                          | 템플릿이 하는 일          |
| ---------- | ---------------------------------- | ------------------------- |
| 예약하기   | `realtimeBookingId` = **전체 URL** | 그대로 `href` (base 없음) |
| 야놀자 YBS | `ybsId` = **ID 만** (`"71659"`)    | `YBS_BASE_URL + 값`       |
| 상담하기   | `tripId` = **ID 만** (`"4657"`)    | `CONSULT_BASE_URL + 값`   |

`realtimeBookingId` 만 전체 URL 인 이유는 업체마다 예약 도메인이 달라(네이버 / 야놀자 / 자체)
base 를 고정할 수 없기 때문이다. 상담은 bookingplay 한 곳이라 base 를 템플릿이 들고 있다.

⚠️ base URL 이 템플릿에 하드코딩되므로 bookingplay 가 경로를 바꾸면 전 템플릿을 고쳐야 한다.
YBS 도 같은 구조다. 감수하고 가기로 했다.

⚠️ **숫자만 통과시킨다.** 백오피스가 미입력 상태의 안내 문구를 그대로 내려보내면
`?tid=%EC%B9%B4%EC%B9%B4...` 같은 깨진 URL 이 만들어진다. `/^[0-9]+$/` 가 아니면 버튼째 숨긴다.

| `property.tripId` | 버튼        |
| ----------------- | ----------- |
| 필드 없음         | 숨김        |
| `""` / `null`     | 숨김        |
| 숫자가 아닌 문구  | 숨김        |
| `" 5042 "`        | 표시 (trim) |
| `"5042"`          | 표시        |

### 팝업

`js/popup.js` + `styles/popup.css` + 각 페이지의 `<div id="popup-container">` 로 동작한다.
A~L 공통본이며 K 에서 손대지 않았다.

- **`index.html` 에서만 뜬다.** 서브 페이지에는 `popup.css` / `popup.js` / `#popup-container`
  를 걸지 않는다. 원본도 `/` 에만 `.mh_layer_popup` 이 있고
  `/special.html`·`/room.html`·`/reservation.html` 에는 없다.
  (⚠️ 베이스인 J 는 전 페이지에 걸려 있었다. K 로 옮기면서 뺐다.
  C2 / E2 / G / H / I / J 가 전 페이지, A / B / C / D / D2 / E / F / L 이 index 전용이다)
- 데이터: `homepage.customFields.popup.popups[]`
  (`enabled` / `images[isSelected]` / `slider` / `startDate` / `endDate` / `sortOrder` / `link`)
- `enabled !== true` 이거나 이미지가 없거나 노출 기간 밖이면 아무것도 그리지 않는다.
- `1일간 보지않기` 는 `localStorage` 의 `popup_hidden_{popupId}_{idx}` 로 기억한다.

⚠️ 원본의 팝업(`.mh_layer_popup`)은 bookingplay 가 주입하는 별도 위젯이고 쿠키(`$.cookie`)를
쓴다. 마크업·스크립트를 가져오지 않고 우리 공통본을 그대로 쓴다.

---

## 페이지별 매핑

### index.html

| 슬롯                                                       | 데이터                                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `[data-index-hero-video-wrap]` / `[data-index-hero-video]` | `signature.videos[0]` (`mediaType==="video"` 일 때만, 없으면 밴드째 숨김) — 히어로 위 `.vimeoWrap` (elpis36) |
| `[data-index-hero-title]`                                  | `hero.title` → 숙소명                                                                                        |
| `[data-index-hero-slides]`                                 | `hero.images` → `property.images[0].thumbnail`+`exterior`                                                    |
| `[data-index-essence-title]`                               | `essence.description/title`                                                                                  |
| `[data-index-room-title]`                                  | `signature.title` → `당신의 {숙소명}`                                                                        |
| `[data-index-room-description]`                            | `signature.description` → `당신을 위한 아름다운 객실입니다.`                                                 |
| `[data-index-room-list]`                                   | `roomtypes[]` (`renderRoomSlides`)                                                                           |
| `[data-index-gallery-section]`                             | 사진 0장이면 섹션째 숨김                                                                                     |
| `[data-index-gallery-label]`                               | `FROM {영문 숙소명}` (대문자)                                                                                |
| `[data-index-gallery-title]`                               | `gallery.title` → `나의 {숙소명}`                                                                            |
| `[data-index-gallery-list]`                                | `gallery.images` → property 외경/공용/주변 → 시설 대표 사진                                                  |
| `[data-index-closing-title]`                               | `closing.description/title`                                                                                  |

**섹션 배정** — `hero`→히어로 / `essence`→`.main_txt.section02` / `signature`→`.main_room` /
`gallery`→`.main_insta` / `closing`→`.main_txt.section04`. 5개 블록을 전부 쓴다.

**인트로 영상** — 비어 있던 `signature` 의 `videos` / `mediaType` 만 히어로 위 `.vimeoWrap` 영상 밴드에 쓴다 (template-G 와 같은 방식).

**쓰지 않는 필드** — `index.signature` 를 뺀 `mediaType` / `videos` 와 `hero.description`,
`gallery.description`, `essence.images`, `signature.images`, `closing.images`.
원본 디자인에 해당 자리가 없어서 비워 둔다.
(`gallery.images` 는 index 본문에서는 안 쓰고 **푸터 전용 로고 칸**으로 빌려 쓴다 — 아래 참고) **없는 자리를 새로 만들지 않는다** —
문구 밴드는 한 줄, `.main_insta` 제목은 `p` + `h3` 두 줄, 히어로는 한 줄이 원본 그대로다.

⚠️ `.main_insta` 는 **원본에 제목 2줄뿐이고 본문이 아예 없다.**
클래스명 때문에 인스타 임베드 자리로 보이지만 아니다 — 두 사이트 HTML 어디에도 위젯
스크립트(`instagram` / `elfsight` / `powr` / `snapwidget` / `lightwidget` …)가 **0건**이고,
CSS 도 `padding-top/bottom` 두 줄이 전부다. 만들다 만 구간이다.
위아래 160px 여백 + 제목만 두는 것이 원본 그대로이므로 사진 그리드를 넣지 않는다.
따라서 `gallery.images` 는 index 에서 쓰지 않는다.

**`gallery.images[isSelected][0]` = 푸터 전용 로고.** 원본이 헤더(흰 글씨 `hd_logo`) / 푸터(진한 글씨
`ft_logo`) 로고를 따로 두는 숙소(blue21)가 있는데 숙소 데이터의 로고 칸은 하나뿐이다.
크롤러가 `#footer .ft_logo img` 가 헤더 로고와 다를 때만 이 칸에 넣고, 템플릿은 푸터 로고로 먼저 읽어
필터 없이 그대로 쓴다(`.is-logo-own`). 없으면 대표 로고의 흰 픽셀 비율로 나눈다 —
30% 이하면 원본 그대로(`.is-logo-color`), 그 이상(흰 로고, 컬러 + 흰 글씨 로고)이나
잴 수 없으면(CORS) 진회색 실루엣(기본).

⚠️ **Swiper 8 이 스크롤바를 띄우는 것을 되돌려야 한다.**
원본은 Swiper 7 이고 규칙이 `.swiper-container-horizontal > .swiper-scrollbar`(직계 자식)였다.
이 마크업에서 `.swiper-scrollbar` 는 `.swiper-container` 의 **형제**라 규칙이 안 먹었고,
그래서 static 블록으로 `margin:90px 0 1px 0` 만큼 카드 아래에 떨어져 놓였다.
Swiper 8 은 같은 규칙이 `.swiper-scrollbar.swiper-scrollbar-horizontal` 로 바뀌어
**DOM 위치와 무관하게 잡히고** `position:absolute; bottom:3px; left:1%; width:98%` 가 적용된다.
그대로 두면 스크롤바가 카드 하단에 겹쳐 붙고 `margin-top` 이 통째로 무효가 된다.
`#wrap .swiper-scrollbar` 에 `position:static; left:auto; bottom:auto; width:auto` 를 명시해
되돌린다 (ID 우선순위 1,1,0 > 0,2,0 이라 로드 순서와 무관하게 이긴다).

⚠️ `.room_list` 에는 화살표가 없다. 원본 `sld_opt1` 에 `navigation` 이 아예 없고
하단 `.swiper-scrollbar` 로 넘긴다. PC 에서도 2열이다(원본 breakpoints 1201 → `slidesPerView: 2`).

#### 글자 하나씩 페이드인 (`.txt_move` / `.txt_move2`)

원본은 `jquery.lettering` + `jquery.textillate` + `animate.css` 3종으로 처리한다.

```js
$('.txt_move').textillate({
  minDisplayTime: 5000,
  in: { effect: 'fadeIn', delayScale: 2, delay: 100 }
});
```

라이브러리를 그대로 붙이지 않고 `js/common.js` 의 **`TextMove`** 로 대체했다. 이유는
CDN 의존이 3개 늘고, 백오피스 preview 처럼 외부 요청이 막힌 환경에서는 textillate 가
시작 전 `opacity:0` 을 깔기 때문에 **글자가 통째로 안 보이게** 되기 때문이다.

- 대상은 원본과 같은 5곳 — `.txt_move` 3개(히어로 / `.section02` / `.section04`),
  `.txt_move2` 2개(`.main_room` 제목).
- 글자당 `100ms` 스태거(원본 `in.delay`), `1s` fadeIn.
- 히어로는 즉시 재생, 나머지는 화면에 들어올 때 재생한다.
  (원본은 스크롤 오프셋 3개를 하드코딩해 비교하지만 결과는 같다 → `IntersectionObserver`)
- 숨김(`opacity:0`)은 `.tt_ready` 가 붙은 뒤에만 걸린다. **JS 가 안 돌면 글자는 그냥 보인다.**
- 매퍼가 문구를 채운 **뒤에** `TextMove.init()` 이 불려야 한다 (`js/pages/index.js`).
- ⚠️ 멱등성 — 문구만 비교하면 안 된다. 매퍼가 `innerHTML` 을 다시 채우면 쪼개 둔 `<span>` 은
  날아가는데 `dataset` 은 요소에 남는다. `.tt_char` 존재 여부를 함께 본다.
- ⚠️ `.tt_char` 에 `color/font-*/line-height/letter-spacing: inherit` 를 전부 되돌려야 한다.
  `reset.css` 의 전역 리셋이 `span` 을 포함한 모든 요소에 `color:#333` 과 본문 서체를 박기 때문에,
  그냥 쪼개면 **글자가 검정 + 본문 서체로 튄다.**

### Reveal — 떠오르며 페이드인 (원본 `AOS` 대체)

원본은 `aos.css` + `aos.js` 를 CDN 으로 얹고 `AOS.init({duration:1000})` 을 돌린다.
`data-aos` 속성이 붙은 곳은 **`about.html` 의 `.about_sld_txt p` 5개뿐**이다
(`fade-up` / `delay` 100·150·200·250·300 / `duration` 2000). 두 원본이 같다.

원본 6개 페이지를 모두 훑은 결과 (hillstay / milagro 동일):

| 원본 페이지          | `data-aos` | 내용                                                                         |
| -------------------- | ---------- | ---------------------------------------------------------------------------- |
| `index.html`         | 0          | —                                                                            |
| `about.html`         | **5**      | `.about_sld_txt p` — delay 100·150·200·250·300 / 2000ms                      |
| `room.html` (목록)   | 0          | —                                                                            |
| `room.html?room_id=` | **5**      | 제목 2줄 2000ms · `.sub_txt` 1500ms · `.room_bnr li` 1000ms, 모두 `ease-out` |
| `special.html`       | 0          | —                                                                            |
| `reservation.html`   | 0          | —                                                                            |
| `travel.html`        | 0          | —                                                                            |

⚠️ **쿼리스트링이 붙는 상세 화면은 따로 봐야 한다.** 처음 조사할 때 `room.html` 목록만 보고
`about.html` 5개가 전부라고 적었는데, `?room_id=` 상세에 5개가 더 있었다.
`special.html` 은 쿼리 유무에 관계없이 같은 내용이라(0개) 문제없다.

`duration` / `easing` 은 `--reveal-dur` / `--reveal-ease` 로 덮는다. 기본값 2s / `ease` 는
about 페이지 값이고, room 상세는 CSS 로 요소별 값을 준다. 글자 단위 페이드인(`.txt_move` /
`.txt_move2` → `TextMove`)은 별개이며 서브 페이지에서도 계속 쓴다.

AOS 자체는 가져오지 않았다 — `TextMove` 와 같은 이유다. 이 효과 하나에 CDN 의존이 2개 늘고,
외부 요청이 막힌 환경(백오피스 preview)에서 AOS 가 못 뜨면 `opacity:0` 만 남아 글이 사라진다.
`js/common.js` 의 `Reveal` 이 `IntersectionObserver` 로 같은 동작을 낸다.

- `data-reveal="fade-up"` 이 붙은 요소를 찾아 `.reveal_ready`(숨김) → 화면 진입 시 `.reveal_on`.
- 숨김은 `.reveal_ready` 가 붙은 뒤에만 걸린다. **JS 가 안 돌면 요소는 그냥 보인다.**
- 재생 시점은 AOS 기본값(뷰포트 아래 120px)을 `rootMargin` 으로 맞췄다.
- 지연 시간은 매퍼가 `transition-delay` 인라인으로 준다 (`REVEAL_BASE_DELAY` / `REVEAL_STEP`).
- ⚠️ 멱등성 — 이미 `.reveal_ready` 인 요소는 건드리지 않는다. 다시 숨겼는데 관찰자가 안 붙으면
  영영 안 보인다.
- `prefers-reduced-motion: reduce` 에서는 애니메이션 없이 바로 보인다 (원본에 없는 추가분).

### main.html — 원본 `about.html`

| 슬롯                       | 데이터                                                                |
| -------------------------- | --------------------------------------------------------------------- |
| `[data-main-hero-slides]`  | `hero.images` → property 외경 앞 3장 (`.about_sld` 세로 창 슬라이더)  |
| `[data-main-hero-title]`   | `hero.title` → `지금이순간 / 너와 / 나에게 / 제일 / 적당한 / 순간`    |
| `[data-main-about-blocks]` | `about[]` — **블록마다** `.about_txt` + `.about_img_sld` 한 벌씩 생성 |

원본은 **한 페이지에 네 덩어리**뿐이다. 서브 탭도, 별도 서브 비주얼(`.sub_visual`)도 없다.
hillstay / milagro 두 원본의 마크업이 완전히 같고 사진·인사말·해시태그만 다르다.

```
.sub_cont
  .about_sld       오른쪽 67.3% · 높이 150vh 세로 슬라이더 (fade, autoplay, 화살표 없음)
    .bg            그 위에 겹치는 흰 창틀 PNG — 사진이 창밖 풍경처럼 보인다
  .about_sld_txt   세로쓰기 카피 (문서 기준 absolute)
  .about_txt       인사말 <p> + 해시태그 <em>      ┐ about[n] 한 블록
  .about_img_sld   와이드 슬라이더 (fade, 화살표) ┘ — 블록 수만큼 반복
```

**소개 블록은 `about[]` 개수만큼 반복된다.** 블록 하나가 `.about_txt`(인사말 `<p>` + 해시태그
`<em>`) + `.about_img_sld`(그 블록 사진들) 한 벌이다. 원본은 블록이 하나뿐이라 한 벌로 끝나지만,
백오피스에서 더 넣으면 같은 벌이 그만큼 쌓인다.

- 글이 비면 `<p>`/`<em>` 을 만들지 않고, 사진이 없는 블록은 슬라이더를 만들지 않는다
- ⚠️ **폴백은 첫 블록에만 건다.** 둘째 블록부터 `property.description` 으로 떨어지면 같은 문구가
  여러 번 반복된다. 사진 폴백(property 외경)도 첫 블록만이고, **히어로가 쓴 사진은 제외**한다
- ⚠️ `.about_txt` 가 `float:left`, `.about_img_sld` 가 `clear:both` 다. 순서를 바꾸면 무너진다
- ⚠️ 슬라이더가 여러 개가 되므로 매퍼가 `data-main-block="{n}"` 을 붙이고 `js/pages/main.js` 가
  그 값으로 **각각** 초기화한다. 한 셀렉터로 잡으면 첫 번째만 살아난다

**세로쓰기 카피**(`.about_sld_txt`)는 `width:50px` + `word-break:break-word` 로 글자를 세로로
쌓는다. 첫 조각만 `<span>`(36px), 나머지는 `<p>`(50px) 다. 매퍼가 `hero.title` 을 **줄바꿈이 있으면
줄 단위로, 없으면 어절 단위로** 쪼개 만든다. 원본 문구(`지금이순간 / 너와 / 나에게 / 제일 /
적당한 / 순간`)는 두 사이트가 똑같아 사실상 디자인 장식이지만, 직접 쓸 수 있도록 슬롯은 열어 뒀다.

⚠️ `.about_sld_txt` 는 **문서 기준** absolute 다(위치를 잡아 주는 조상이 없다). 마크업 순서를
바꾸거나 조상에 `position` 을 주면 위치가 통째로 틀어진다.

⚠️ 두 슬라이더가 같은 폴백(property 외경)을 본다. 창 슬라이더가 폴백을 쓸 때는 **앞 3장만**
가져가고(`HERO_FALLBACK_COUNT`, 원본도 3장이다), 외경 슬라이더는 그 3장을 뺀 나머지를 쓴다.
숙소 사진이 3장 이하라 전부 겹치면 빈 슬라이더를 두느니 중복을 감수하고 그대로 쓴다.

**애니메이션** — `.about_sld_txt` 의 `<p>` 5개가 원본 `data-aos="fade-up"` 대상이다.
매퍼가 `data-reveal="fade-up"` 과 `transition-delay`(100ms 부터 50ms 씩)를 달고,
`js/pages/main.js` 의 `Reveal.init()` 이 재생한다. 첫 조각(`<span>`)에는 원본에도 없다.

⚠️ `.about_img_sld .swiper-slide` 는 높이값이 없다 — `padding-bottom:32.6%` 로 만든 고정 비율
박스다. `height` 를 주면 비율이 깨진다.

### layout-map.html — 원본 `room.html` 목록

| 슬롯                                | 데이터                                                         |
| ----------------------------------- | -------------------------------------------------------------- |
| `[data-layoutmap-hero-slides]`      | `hero.images` → 객실 썸네일 첫 장 → property 외경              |
| `[data-layoutmap-hero-title]`       | `hero.title` → `우리가 머무를 그 곳`                           |
| `[data-layoutmap-room-title]`       | `당신의 {숙소명}` (하드코딩 — CSS 가 숨기는 자리다)            |
| `[data-layoutmap-room-description]` | `hero.description` → `당신을 위한 아름다운 객실입니다.`        |
| `[data-layoutmap-room-slides]`      | `roomtypes[]` (`renderRoomSlides` — 그룹과 무관하게 전체 객실) |
| `[data-layoutmap-layout-title]`     | `about.title` → `{숙소명}의 객실을 미리 만나보세요.`           |
| `[data-layoutmap-images]`           | `about.images` — 배치도. 없으면 **placeholder 유지**           |

원본 `room.html` 은 목록과 상세를 한 파일에서 `?room_id=` 로 가른다. 우리 템플릿은
목록을 `layout-map.html`, 상세를 `room.html` 로 나눈다.

**히어로는 풀높이 `.main_visual.visual`** 이다(원본은 객실 사진 2장이 fade 로 돈다).
`.sub_visual`(500px 단일 배경)이 아니다. 원본에 **서브 탭(`.sub_cate_wrap`)도 없다.**

**객실 목록의 마크업은 index 의 `.main_room` 과 완전히 같다.** 원본은 CSS 로만 모양을 바꾼다 —
`.sub2_1` 아래에서:

- `.title_box` 를 숨기고 `.for_sub` 만 보인다 (**index 와 정반대**)
- `.swiper-wrapper {display:block}` 으로 스와이퍼를 죽이고, 슬라이드를
  `width:calc(50% - 7px)` float **2열 그리드**로 만든다
- `.img` 는 `padding-bottom:52.2%` 비율 박스이고 hover 에 `scale(1.1)`
- `.over_box`(호버 오버레이)를 숨기고, `.txt_box` 를 사진 **위** 우측 하단에 흰 글씨로 얹는다.
  그 안에서 `.txt`(객실명)는 숨고 `.tag`(구조 문자열)만 남는다
- 스크롤바(`#wrap .sub2_1 .swiper-scrollbar`)도 숨긴다

⚠️ **이 페이지에서는 Swiper 를 초기화하지 않는다.** 초기화하면 슬라이드에 width 가 인라인으로
박혀 2열 그리드가 깨진다. 원본 `custom.js` 도 `#content.sub2_1` 이면 슬라이더를 만들지 않고
인라인 스타일을 지우기만 한다(`$('.room_list .swiper-slide').removeAttr('style')`).
우리는 애초에 만들지 않으므로 지울 것도 없다.

**제목은 title_box 3개**다. 문구는 두 원본이 숙소명만 빼고 같다.

| 라벨           | 본문                               | 위치                         |
| -------------- | ---------------------------------- | ---------------------------- |
| `FOR`          | 당신의 {숙소명}                    | `.sub2_1` 에서 CSS 가 숨긴다 |
| `ROOM PREVIEW` | 당신을 위한 아름다운 객실입니다.   | 실제로 보이는 줄             |
| `PREVIEW`      | {숙소명}의 객실을 미리 만나보세요. | 배치도 위 (`.sub_cont2`)     |

**배치도**는 원본 `room.html` 맨 아래 `.sub_cont2 > .wide_img` 다(두 사이트 모두
`room/layout.webp` 한 장). 숙소에 따라 동/층별 여러 장이 올 수 있어 순서대로 세로로 쌓는다.

⚠️ 비어도 영역을 유지하고 placeholder 를 세운다 — 이 페이지 이름이 가리키는 본 목적이다.
(원본 room 상세에는 평면도 블록이 아예 없다)

⚠️ 원본 CSS 에 `.sub_cont2` / `.wide_img` 규칙이 **한 줄도 없다.** `.inner` 의 좌우 50px 여백과
`reset.css` 의 `img{max-width:100%}` 로만 선다. 여백을 새로 만들지 않았다 — 그래서 배치도
아래에 하단 여백이 없는 것도 **원본 그대로다.**

`sections[0].enabled === false` 면 `404.html` 로 리다이렉트한다(백오피스 preview 제외).
헤더의 `미리보기` li 도 같은 기준으로 숨는다.

**대메뉴 `객실보기`(`[data-rooms-link]`, aside + 푸터)는 이 값에 따라 이동처가 갈린다.** — `getRoomsEntryLink()`

| `layoutMap` | 객실보기 클릭 시                                  |
| ----------- | ------------------------------------------------- |
| 켜짐        | `layout-map.html` (객실 목록·배치도)              |
| 꺼짐        | 첫 번째 객실 상세 (헤더 객실 메뉴 첫 항목과 같음) |

꺼진 상태에서 그대로 두면 `layout-map.html` 이 404 로 튕긴다. 판정은 이 페이지의 404 기준과 같은
`isLayoutMapEnabled()`(섹션 없음 / `enabled:false` → 꺼짐)를 쓴다. 객실이 하나도 없으면 원래 href 를 둔다.

### room.html — 원본 `room.html?room_id=`

| 슬롯                          | 데이터                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `[data-room-hero-slides]`     | `hero.images` → 객실 사진(인테리어→썸네일)                                     |
| `[data-room-hero-title]`      | `hero.title` → `우리가 머무를 그 곳, {객실명}`                                 |
| `[data-room-heading]`         | `{객실명} {구조}` — 원본이 둘을 공백으로 잇는다                                |
| `[data-room-lead]`            | `hero.description` → `온전한 휴식을 위한 이 곳에서 …`                          |
| `[data-room-bnr]`             | `room_bnr:N` 마커 컷 → `gallery.images` **앞 2장** — 2장 못 채우면 `<ul>` 숨김 |
| 표 (`[data-room-*]`)          | `roomtypes[]` + `rooms[]` — 객실명/기준/최대/유형/평형                         |
| `[data-room-amenities]`       | `rooms[].amenities` → `집기품목 : …`                                           |
| `[data-room-floorplan-image]` | 이미지 카테고리 `floor_plan` **첫 장** — 없으면 영역째 숨김                    |
| `[data-room-gallery-slides]`  | `room_gallery:N` 마커 컷 → `gallery.images` **3번째부터** — 없으면 블록째 숨김 |
| `[data-room-list-slides]`     | `roomtypes[]` (`renderRoomSlides`)                                             |

원본은 목록과 상세를 한 파일에서 `?room_id=` 로 가른다. 매퍼도 `?room_id=` 를 읽고,
값이 없거나 못 찾으면 첫 객실로 떨어진다. `pages.room[]` 은 `id === roomtype.id` 로 맞춘다.

⚠️ 원본 상세에 **서브 탭(`.sub_cate_wrap`)이 없다.** 두 원본 모두 없다.

**히어로**는 객실 사진 풀높이 슬라이더다. index 와 달리 **화살표와 페이지네이션이 둘 다 있다**
(객실당 사진이 10장을 넘어 넘길 일이 많다).
⚠️ 문구는 `우리가 머무를 그 곳, {객실명}` 인데, 객실명이 없으면 쉼표도 뺀다 — 대조본(milagro)이
객실명을 비워 둔 채 `우리가 머무를 그 곳,` 로 쉼표만 남아 있다. 그 상태는 따라가지 않는다.

**원본이 고른 컷은 마커로 받는다 — `room_bnr:N` / `room_gallery:N`.**
원본 표 위 2칸과 와이드 슬라이더는 객실 사진 중에서 따로 고른 컷이다
(hillstay STAY1: 2칸 `1 · 5` / 슬라이더 `4 · 12`, milagro 대관: 2칸 `5 · 2` / 슬라이더 `3 · 20`).
`pages.room[]` 사진은 어드민 콜백이 미러링하지 않고 백오피스에서 편집할 수도 없어(G · H · I · J 와 같다)
크롤러가 `roomtype_interior` 사본에 `description` 마커를 남긴다 — D2 `room_bnr` · E2 `room_gallery` 와 같은 규약.
`getRoomMarkedImages()` 가 번호 순으로 읽고, `getRoomtypeImages()` 는 마커 사본을 빼서 히어로 · 카드 조각컷에
섞이지 않는다. 마커는 `alt` 로 쓰지 않는다. 마커가 없으면 아래 종전 규칙으로 떨어진다.

**객실 사진은 두 자리로 나뉜다.** `gallery.images` 앞 2장이 `.room_bnr`(표 위 2칸),
나머지가 `.about_img_sld`(와이드 슬라이더)로 간다. 원본은 각각 2장씩이다.
⚠️ `.room_bnr` 은 `width:calc(50% - 7px)` + `li + li {margin-left:14px}` 인 **2칸 전제** CSS 다.
한 장만 넣으면 오른쪽 절반이 빈다 — 2장을 못 채우면 `<ul>` 을 만들지 않는다.
⚠️ `.about_img_sld` 는 **about 페이지와 같은 클래스를 재사용**한다. CSS 를 새로 만들지 않았다.

**객실 평면도**(`.room_floor`)는 **원본에 없는 추가분**이다. 두 원본 어느 객실에도 평면도가
없지만, 백오피스가 평면도를 올린 숙소에서 쓰이도록 **모든 템플릿 공통으로** 넣는다.

- `floor_plan` / `floorplan` / `roomtype_floorplan` / `room_floorplan` 네 표기를 모두 본다
  (`getRoomFloorplanImage`)
- **객실당 한 장이다.** 평면도는 객실마다 한 장으로 끝나는 것이 보통이라 여러 장을 받지
  않는다 — 여러 장이 올라와도 첫 장만 쓴다
- **제목은 두지 않는다.** 이미지 영역만이고, 카테고리 이미지가 없으면 `.room_floor` 째 숨긴다
- ⚠️ HTML 의 `<img>` 에 `src` 속성을 두지 않는다. `src=""` 는 브라우저가 현재 페이지를
  다시 요청한다 — 매퍼가 채우기 전까지 속성 자체가 없어야 한다
- ⚠️ **일반 객실 사진으로 폴백하지 않는다.** 평면도 자리에 인테리어 사진이 들어가면 잘못된
  정보다. 반대로 평면도가 히어로·`.room_bnr`·와이드 슬라이더에 섞이지도 않는다
  (`getRoomPhotos` 가 `roomtype_interior` / `roomtype_thumbnail` 만 고른다)

**객실 정보 표**는 PC(5열) / 모바일(4열, `평형` 없음) 두 벌이고 `.for_pc` / `.for_m` 전역 유틸이
640px 에서 갈아끼운다. 열 구성이 달라 하나로 합칠 수 없다.
평형은 항상 `평` 으로 낸다(`sizePyeong` → 없으면 `size`(㎡) 환산, 소수점 2자리). 값이 없는 칸은 `-`.
⚠️ 원본은 `.table_box` 를 **두 겹**으로 감싼다. 퍼블리싱 include 흔적으로 보이지만
`padding-bottom:100px` 이 두 번 걸린 것이 실제 여백이라 그대로 뒀다.

**객실 미리보기**(`.main_room`)는 여기서 **스와이퍼로 동작한다.** layout-map(`.sub2_1`)의
float 2열 그리드 CSS 는 이 페이지에 걸리지 않고, 원본 custom.js 도 `sub_room_detail` 이면
`sld_opt1` 으로 초기화한다.

**애니메이션** — 원본 `data-aos` 5개가 이 페이지에 있다. 제목 2줄(2000ms) · `.sub_txt`(1500ms) ·
`.room_bnr li` 2개(1000ms), 모두 `ease-out`. `data-reveal="fade-up"` 으로 옮기고 길이·가속도는
CSS(`--reveal-dur` / `--reveal-ease`)로 준다.

**객실 그룹** — `roomtypes[].groupName` 이 하나라도 있으면 그룹 모드다 (공용 `getRoomMenuItems()`).

- 헤더 ROOMS 서브메뉴 → **그룹명으로 접힌 목록**. 그룹명이 객실명보다 우선한다
- 미리보기 카드(`renderRoomSlides`) → 그룹과 무관하게 **항상 전체 객실**. 카드마다 자기 객실 상세로 연결한다
  (index / layout-map / room / reservation 이 모두 이 렌더러를 쓴다)
- 그룹 항목 클릭 → 그 그룹의 **첫 객실 상세**로 이동
- 상세 페이지의 제목은 **객실명**이다. 그룹명이 아니다
- ⚠️ K 원본에는 객실 서브 탭이 없어 **그룹명이 글자로 보이는 곳은 헤더 서브메뉴뿐**이다.
  미리보기 카드는 CSS 가 `.txt`(객실명·그룹명)를 숨기고 `.tag`(구조 문자열)만 남기므로,
  화면에는 객실마다 자기 구조 문자열이 나온다

### facility.html — 원본 `special.html` **을 상세로 바꿈**

| 슬롯                          | 데이터                                                  |
| ----------------------------- | ------------------------------------------------------- |
| `[data-facility-hero-slides]` | `facilities[i].images` → 전체 시설 사진 → property 외경 |
| `[data-facility-hero-title]`  | `너와 나를 위한 특별함` (하드코딩)                      |
| `[data-facility-label]`       | `facilities[i].nameEn` → `SPECIAL03` (표시 순서 번호)   |
| `[data-facility-name]`        | `facilities[i].name` → `nameEn`                         |
| `[data-facility-description]` | `description` + (한 줄 띄고) `usageGuide`               |
| `[data-facility-list-title]`  | `당신을 위해 준비한 특별함` (하드코딩)                  |
| `[data-facility-list]`        | `property.facilities[]` **전체** (displayOrder 순)      |

내용은 **전부 `property.facilities[]`** 에서 온다. `pages.facility[]` 는 읽지 않는다.

⚠️ **원본은 시설 전부를 한 페이지에 나열하는 목록 한 장이다.** 시설별 상세가 없다 —
`?id=` / `?special_id=` / `?sid=` 등 무엇을 붙여도 본문 md5 가 같고, `special1~9.html` 은 404 다.

**그런데 우리 데이터 모델은 시설마다 사진 여러 장 + `description` + `usageGuide` 를 들고 있다.**
목록 한 장에 담으면 항목당 사진 1장과 설명 한 단락밖에 못 쓰고 나머지는 버려진다. 헤더
서브메뉴가 항목별 링크를 거는 것도 상세가 있다는 전제다. 그래서 **`?id=` 상세 + 그 아래
나머지 시설 목록** 으로 바꿨다. 원본에서 멀어지는 대신 데이터를 다 쓴다.

```
.main_visual.visual   현재 시설 사진          ← 원본 히어로 그대로
.sub_cont > .inner
  .title_box          {영문명 or SPECIAL} / {시설명}   ← 원본 서브 타이틀 규격
  .special_txt        설명 + 이용안내                   ← 유일한 추가분
  .title_box          SPECIAL / 당신을 위해 준비한 특별함 ← 원본 제목을 목록 위로 내렸다
  ul.bnr_list         시설 목록 (현재 항목 포함)         ← 원본 목록 그대로
```

- `?id=` 가 없거나 못 찾으면 **첫 시설**로 떨어진다 (`room.html` 의 `?room_id=` 와 같은 규칙)
- 시설이 하나도 없으면 `404.html` 로 보낸다(백오피스 preview 제외). 헤더도 SPECIAL 메뉴째
  숨기므로 직접 주소를 친 경우만 여기에 온다
- 목록은 **현재 보고 있는 시설을 포함해 전부** 나열한다. 원본 목록 그대로이고, 여기서 다른
  시설로 바로 건너뛴다. 현재 항목의 `li` 에는 `on` 을 붙여 두지만 **대응 스타일은 없다** —
  원본에 그런 표시가 없어서다. 나중에 표시가 필요해지면 쓸 자리다.
  시설이 하나도 없으면 제목까지 블록째 숨긴다(다만 그 경우 `404.html` 로 먼저 보낸다)
- 카드 전체가 그 시설 상세로 가는 링크다 (`.bnr_list li > a`)
- **영문 라벨은 `nameEn` → `SPECIAL01`·`SPECIAL02`… 폴백이다.** `nameEn` 은 원본 `h5 > span`
  에만 있는 값이라 **대부분 비어 있다** — 크롤러가 이름으로 매칭해 숙소관리 DB 시설에 사진·설명을
  붙이는 방식이면 영문명은 따라오지 않는다. 그래서 폴백이 사실상 기본값이다.
  ⚠️ 전부 `SPECIAL` 로 두면 목록에서 같은 라벨이 N번 반복돼 라벨이 정보를 잃는다. **표시 순서
  번호**를 붙여 목록과 상세가 같은 번호로 이어지게 한다(`SPECIAL03` 카드 → 상세도 `SPECIAL03`).
  ⚠️ span 을 비우면 `margin-bottom:1.83em` 만큼 제목이 밀려 칸마다 높이가 달라진다 —
  그래서 빈 span 을 두지 않고 **항상** 라벨을 채운다
- ⚠️ 목록 `h5` 는 `#오션뷰` 처럼 `#` 를 붙이지만 상세 `h3` 에는 붙이지 않는다. `#` 는 카드의
  태그 표기이고 `.title_box h3` 은 이 스킨에서 문장을 담는 자리다

**`.bnr_list` 배치** — 3개 단위로 큰 칸 1 + 작은 칸 2 가 반복된다.

| 칸                     | 폭    | 사진 비율      |
| ---------------------- | ----- | -------------- |
| `li:nth-of-type(3n+1)` | 49.6% | 69.9% (가로형) |
| 나머지                 | 24.4% | 142% (세로형)  |

860px 아래에서는 큰 칸이 100%, 작은 칸이 2열로 떨어진다.
⚠️ 여행지 목록(`nearby-attractions`)도 **같은 클래스**를 쓴다. CSS 를 두 번 만들지 않는다.
⚠️ `nameEn` 이 비면 `<span>` 을 만들지 않는다 — 빈 span 에도 `margin-bottom:1.83em` 이 걸려
있어 제목이 아래로 밀린다. 본문이 비면 `<p>` 도 만들지 않는다(`margin-top:1.5625em`).
⚠️ 원본 special 구간의 `.service_info` 는 가져오지 않았다. 두 원본 어느 페이지에도 그 마크업이
없는 죽은 CSS 다.

**부대시설은 `special.html` 목록에서 크롤링한다.** 원본에 `special1~N.html` 이 없어 공용 수집기
(헤더 `specialN` 링크 기반)는 0 개가 나온다. `trip-template-crawlers/template-k` 가 목록 `li` 마다
`{ name(#를 뗀 h5), description(p), images(카드 사진 + 같은 /special/{N}/ 히어로 사진) }` 을 만든다.
영문명(`h5 span`)은 공용 시설 모양에 자리가 없어 담지 않는다 — 라벨은 `SPECIAL01` 폴백이 쓰인다.

### reservation.html — 원본 `reservation.html` (메뉴 이름은 `이용안내`)

| 슬롯                             | 데이터                                        |
| -------------------------------- | --------------------------------------------- |
| `[data-reservation-hero-slides]` | `hero.images` → property 외경/주변/썸네일 1장 |
| `[data-reservation-hero-title]`  | `hero.title` → `너와 함께했던 그 곳의 향기`   |
| `[data-reservation-title]`       | `about.title` → `이용안내`                    |
| `[data-reservation-info]`        | `dl` 2개 — `#펜션안내` / `#환불규정`          |
| `[data-reservation-room-slides]` | `roomtypes[]` (`renderRoomSlides`)            |

**CSS 추가분이 없다.** `.info_box` 는 오시는길에서, `.main_room` 은 index 에서 이식한 것을 쓴다.
서브 탭도 없다.

```
.main_visual.visual   사진 1장 + 히어로 한 줄
.sub_cont
  .inner
    .title_box        RESERVATION / 이용안내
    .info_box         dl(#펜션안내) + dl(#환불규정)
  .main_room          객실 미리보기 (스와이퍼로 동작)
```

⚠️ `.title_box`(RESERVATION / 이용안내)는 **정본(hillstay)에만 있다.** 대조본(milagro)은 제목 없이
바로 `.info_box` 로 들어간다 — 퍼블리싱 누락으로 보여 정본을 따랐다.

⚠️ `.main_room` 은 layout-map(`.sub2_1`)과 달리 **여기서는 스와이퍼로 동작한다.** 원본 custom.js 도
`#content` 가 `sub_reserve` 면 `sld_opt1` 으로 초기화한다.

**`#펜션안내`** 는 `about.description` → `property.usageGuide` → `reservationGuide` →
`checkInOutInfo` 순으로 받는다.
⚠️ `checkInOutInfo` 를 `usageGuide` 와 **함께 붙이면 안 된다.** `usageGuide` 안에 이미
`[입퇴실안내]` 절이 들어 있어 같은 내용이 두 번 나온다. 앞이 비었을 때만 뒤로 넘어간다.

**`#환불규정`** 은 `property.refundPolicies[]`(`{refundProcessingDays, refundRate}` 배열)로
문장을 조립한다. 원본은 문장으로 박혀 있지만 백오피스는 구조화해 들고 있다.

| 조건           | 문장                             |
| -------------- | -------------------------------- |
| 가장 이른 날짜 | `* 이용일 10일이전 취소시 …`     |
| 그 사이        | `* 이용일 9일전 취소시 90% 환불` |
| 0일            | `* 이용일 당일 취소시 환불 불가` |
| 비율 100 / 0   | `전액 환불` / `환불 불가`        |

⚠️ 남은 일수가 많은 것부터 내려온다. **백오피스 배열 순서를 믿지 않고 직접 정렬한다.**
`refundSettings.customerRefundNotice` 가 있으면 규정 아래에 한 줄 띄고 잇는다.

⚠️ 내용이 없는 `dl` 은 만들지 않는다(dt 만 남으면 빈 항목이 된다). 둘 다 없으면 `.info_box` 째
숨긴다. `dl` 이 하나만 남으면 `.info_box dl:only-child {width:100%}` 가 오른쪽 빈칸을 막는다.

### nearby-attractions.html — 원본 `travel.html`

| 슬롯                        | 데이터                                                  |
| --------------------------- | ------------------------------------------------------- |
| `[data-nearby-hero-slides]` | `hero.images` → 첫 여행지 사진 → property 주변/외경 1장 |
| `[data-nearby-hero-title]`  | `hero.title` → `너와 함께 떠나는 여행지`                |
| `[data-nearby-title]`       | `hero.description` → 위와 **같은 값**                   |
| `[data-nearby-list]`        | `about[]` → `property.nearbyAttractions[]` 폴백         |

원본은 여행지 전부를 한 페이지에 나열한다. 서브 탭(`.sub_cate_wrap`)은 없다.
히어로는 풀높이 `.visual` 이고 원본 슬라이드가 `travel/top.webp` **한 장**이라 사실상 정지 화면이다.
원본이 히어로 한 줄과 `.title_box h3` 에 **같은 문구**를 쓴다 — `TOUR` 라벨만 HTML 에 고정이다.

`sections[0].enabled === false` 면 `404.html` 로 리다이렉트(백오피스 preview 제외).
헤더 여행 메뉴도 같은 기준으로 숨는다(라벨은 `property.city` 를 타 `동해여행` / `여수여행`).

⚠️ 이 섹션의 `about` 은 **여행지 항목 배열**이다. `layoutMap` / `reservation` 의 `about` 은
단일 객체라 헷갈리기 쉽다(`main` 의 `about` 만 여기와 같은 배열이다).
⚠️ `property.nearbyAttractions[]` 는 **문자열 배열(이름만)** 이다. `about[]` 이 비었을 때만
이름 카드로 폴백한다 — 사진도 설명도 없이 제목만 있는 카드가 된다.

**목록은 특별함(`facility`)과 같은 `.bnr_list`** 다. 3개 단위로 큰 칸 1 + 작은 칸 2 가 반복되고,
860px 아래에서 큰 칸이 100% / 작은 칸이 2열로 떨어진다. **CSS 추가분이 없다** — facility 에서
이식한 것을 그대로 쓴다(원본 `/* travel */` 구간은 빈 미디어쿼리뿐이다).

**항목 하나**는 `사진 + h5(Tour1 / #여행지명) + 본문` 이다.

⚠️ 라벨 `Tour1`, `Tour2` … 는 **원본이 직접 번호를 매긴 것**이다(두 원본 동일). 여행지에는
영문명 필드가 없어 번호가 유일한 라벨이다. 0 을 채우지 않는다 — 원본이 `Tour1` 이지 `Tour01` 이
아니다. (특별함의 `SPECIAL01` 은 우리가 만든 폴백이라 규칙이 다르다)

⚠️ 본문 **마지막 줄이 `위치` 로 시작하면 `<span>` 으로 감싼다.** 원본이 그 줄만
`.bnr_list li .txt p span`(14px / `display:block`)으로 작게 떨어뜨린다. 나머지 줄은 `<br>` 로 잇는다.

```html
<p>
  동해시의 푸른 하늘과 …특화관광지
  <br />
  (자료출처 : 대한민국 구석구석 - korean.visitkorea.or.kr)
  <span>위치 : 펜션에서 약 1.4km, 차량 약 3분 거리</span>
</p>
```

⚠️ 본문이 비면 `<p>` 를 만들지 않는다(`margin-top:1.5625em` 만큼 빈 칸이 생긴다).
항목이 하나도 없으면 `<ul>` 째 숨긴다.

### directions.html — **원본 없음** (이 스킨 어휘로 조립)

| 슬롯                                   | 데이터                                            |
| -------------------------------------- | ------------------------------------------------- |
| `[data-directions-hero-slides]`        | `hero.images` → property 주변/외경/썸네일 1장     |
| `[data-directions-hero-title]`         | `hero.title` → `오시는 길` (히어로 한 줄)         |
| `[data-directions-title]`              | 위와 **같은 값** (`.title_box h3`)                |
| `[data-directions-address]`            | `property.address` — 지도 아래 한 줄              |
| `[data-directions-map]` (`#kakao-map`) | `property.latitude` / `longitude`                 |
| `[data-directions-info]`               | `dl` 2개 — 앞은 `property.address`, 뒤는 `notice` |

⚠️ **두 원본 어디에도 오시는길·지도 페이지가 없다.** `traffic.html` / `map.html` /
`location.html` 이 모두 404 이고, 6개 원본 페이지 어느 곳에도 지도 마크업이나 카카오/다음
지도 스크립트가 없다. 우리 템플릿은 필수 페이지라 **이 스킨의 다른 서브 페이지 어휘로 조립**했다.
그래서 이 페이지만은 "원본대로" 가 아니라 "원본과 같은 언어로" 가 기준이다.

- **히어로** — `travel.html` 의 서브 히어로와 같은 규격이다. 풀높이 `.main_visual.visual` 에
  사진 한 장, 가운데 `.visual_txt p.txt_move` 한 줄. 화살표도 페이지네이션도 없다.
  ⚠️ `.sub_visual`(500px 단일 배경)이 **아니다.** 그 클래스는 원본 CSS 에 미디어쿼리 잔해만
  남아 있고 어느 페이지도 쓰지 않는다.
- **서브 타이틀** — 원본 서브 페이지의 `영문 라벨 + 한글 제목` 두 줄(travel 의 `TOUR`)을 따라
  `LOCATION` + 제목이다. 원본이 히어로와 `h3` 에 **같은 문구**를 쓰므로 `hero.title` 하나를 둘 다 넣는다.
- **교통 안내** — 원본 `reservation.html` 의 `.info_box`(2단 `dl`) 규격 그대로다.
  `자가용 이용시` 는 `property.address` 로 만들고, 뒤 `dl` 만 `notice` 가 채운다
  (`notice` 는 `{title, description}` 하나뿐이다). 내용이 없는 `dl` 은 만들지 않고,
  하나도 없으면 `.info_box` 째 숨긴다.
  ⚠️ `dl` 이 하나만 남으면 원본 `width:50%` 때문에 오른쪽 절반이 빈다 —
  `.info_box dl:only-child {width:100%}` 한 줄만 **원본에 없는 추가분**으로 넣었다.
- **지도** — `js/kakao-maps-sdk.js` 로 좌표를 찍는다. 높이는 CSS(`.map_wrap .map`, 500px →
  400 → 300 → 250)로 준다. 높이를 안 주면 지도가 0px 로 잡혀 아무것도 안 보인다.
  좌표가 없으면 placeholder 를 세워 영역은 유지한다 (안을 비우면 페이지가 무너진 것처럼 보인다).
  preview 재매핑 때 `new Map()` 이 쌓이지 않도록 이미 있으면 중심만 옮긴다.

---

## 테마 색상/폰트

`styles/theme.css` 토큰 5개. **백오피스(`js/preview-handler.js`)가 덮어쓰는 이름이 정확히 이 5개**라
다른 이름을 추가해도 업주가 바꿀 수 없다.

⚠️ 토큰 값은 `theme.css` 한 곳에만 둔다. `var(--x, #hex)` 처럼 사용처에 폴백을 붙이지 않는다 —
값이 두 군데로 갈라져 실제로 어긋난 적이 있다(I/J/G/C2/E2 도 모두 폴백 없이 쓴다).

| 토큰                | 값                      | 사용처                                             |
| ------------------- | ----------------------- | -------------------------------------------------- |
| `--color-primary`   | `#97b8c2`               | **쓰지 않는다** (아래 ⚠️ 참고)                     |
| `--color-secondary` | `#7096a2`               | 브랜드 포인트 **11곳** — 이 템플릿의 유일한 강조색 |
| `--font-ko-main`    | `'Gowun Batang', serif` | 한글 제목 **12곳** — 원본 최다 사용                |
| `--font-ko-sub`     | `'Noto Sans KR'`        | `reset.css` 전역 본문 + `.ff_notokr`               |
| `--font-en-main`    | `'Montserrat'`          | 영문 눈썹·라벨 **3곳**                             |

색 사용처는 **대조본 milagro 의 CSS 를 선택자 단위로 대조**해 확인했다. 원본은 `#97b8c2`(영문 눈썹)와
`#7096a2`(그 외 포인트)를 나눠 쓰지만 토큰 의미를 맞추느라 한쪽으로 합쳤다 — 영문 눈썹 라벨이
원본보다 한 단계 진해지는 것이 유일한 차이다(흰 배경 대비 2.11 → 3.19 로 가독성은 좋아진다).

⚠️ **`--color-primary` 는 이 템플릿에서 쓰지 않는다.** 다른 템플릿에서 이 토큰은 연한 배경 톤
(I/G `#f5f5f5` · L `#dbdbdb`)이라 강조색으로 쓰면 의미가 어긋난다. K 에는 그런 배경 자리가 없어
강조를 전부 `--color-secondary` 로 몰았다. 백오피스가 토큰 5개 세트를 전제하므로 선언만 남긴다.

`--color-secondary` 11곳 — 스크롤바 드래그 1 / 객실 카드 호버 오버레이 3(`::after` 테두리 ·
`p strong` 객실명 · `em` 구조) / `.about_txt em` 해시태그 1 / 표 상단선 1 /
예약 버튼 3(글자 · 테두리 · hover 배경) / 영문 눈썹 라벨 2(`.title_box p` · `.footer .ft_info dt`).
`404.html` 의 숫자·홈 버튼도 이 토큰을 쓴다.

⚠️ **표 상단선과 예약 버튼은 두 원본이 서로 다른 유일한 자리**다
(hillstay `#7096a2` / milagro 표 `#f89725` · 버튼 `#f18e31`). 숙소마다 갈아끼우는 자리라
정본(hillstay)을 따라 `--color-secondary` 에 묶었다. 나머지 7곳은 두 원본이 같은 값을 쓴다.

**무채색 21종은 토큰화하지 않는다.** 본문 가독성 축(`#8e8e8e` 본문 · `#2d2d2d` 소제목 ·
`#aaa` · `#888` …)이라 브랜드색을 따라가면 안 되고, `#b00`(환불·경고)은 의미색이다.
`#b5d8e8`(페이지네이션 활성 점)은 원본에도 1회뿐이라 그대로 뒀다.

**폰트 로딩** — `Gowun Batang` · `Montserrat` 은 `theme.css` 의 `@import`, `Noto Sans KR` 은
`reset.css` 의 `@font-face` 다. 실사용 weight 만 남겼다(`Gowun Batang:400` / `Montserrat:400;500`).

⚠️ `--font-ko-main` 값에 제네릭(`serif`)이 **들어 있어야 한다.** `preview-handler.applyFont` 가
`defaultValue.split(',').pop()` 으로 제네릭을 뽑아 쓰기 때문에, 없으면 업주가 폰트를 바꿨을 때
폴백이 `Gowun Batang` 자기 자신이 된다. 그래서 사용처는 `var(--font-ko-main)` 만 쓰고 스택을
덧붙이지 않는다(덧붙이면 `'Gowun Batang', serif, 'Noto Sans KR'` 이 되어 뒤가 죽는다).

⚠️ `reset.css` 전역 기본 서체가 원본과 다르다. 원본은 `'Montserrat', 'Noto Sans KR', …` 라
**영문은 Montserrat / 한글은 Noto Sans KR** 로 갈려 렌더되는데, 우리는 `var(--font-ko-sub)` 가
앞에 있어 영문·숫자도 Noto Sans KR 이다. `reset.css` 가 공용본인지 확인되면 맞출 수 있다.

### 죽은 코드 정리 (커밋 전 점검)

전 페이지 이식이 끝난 뒤 마크업·JS·CSS 를 전수 대조해 쓰이지 않는 것을 걷어냈다.

**`js/data-mapper/core/base-mapper.js` — 11개 제거** (845 → 622줄). J 디자인 전용이거나
K 마크업에 대응물이 없는 것들이다.

`setTextIfExist` · `setAttrIfExist` · `setAllAttr` (범용 헬퍼, 호출부 없음) ·
`getLandscapeImages`(J 의 외경보기) · `findFacilityById` · `renderSpecialCards`(J index 시설 카드) ·
`renderRoomNav` + `isRoomMenuItemActive`(서브 탭 — K 원본에 없다) ·
`SPECIAL_EYEBROW` · `BNR_FALLBACK_DESC_HTML` · `BNR_MAX` · `CLOSING_FALLBACK_DESC_HTML`

⚠️ `updateData` 는 호출부가 없어도 **남긴다.** 백오피스가 데이터를 갈아끼울 때 부르는 공개 API 다.
⚠️ `base-mapper.js` 는 템플릿마다 별도 파일이라(I 871 / J 812 / G 775 / L 119줄) K 것만 줄여도 된다.

**`images/common/` — 7개 삭제.** `b_nav` · `close` · `next` · `prev` · `reserv_icon` ·
`room_next` · `room_prev`. 남은 것은 `about_img_bg` · `consult` · `hd_ico_menu` ·
`hd_ico_reservation` · `talk` 5개다.

**`styles/reset.css` — 미사용 웹폰트 정리.** `Alex Brush` · `Playfair Display` · `Noto Serif KR` ·
`Roboto` 의 `@import` 4개와 `Noto Sans KR` 900 weight `@font-face` 를 지웠다.
⚠️ 700 weight 는 **남긴다.** `font-weight:600` 선언 5곳이 CSS 폰트 매칭 규칙상 700 으로 해석된다.

**CSS 죽은 셀렉터 0건.** `.ff_notokr` / `.ff_noto_serif` 는 백오피스 본문용 유틸리티라 남기고,
`.swiper-pagination-bullet*` / `.swiper-scrollbar-drag` 는 Swiper 가 런타임에 만든다.

### 죽은 코드 정리 (커밋 전 점검)

전 페이지 이식이 끝난 뒤 마크업·JS·CSS 를 전수 대조해 쓰이지 않는 것을 걷어냈다.

**`js/data-mapper/core/base-mapper.js` — 11개 제거** (845 → 622줄).

`setTextIfExist` · `setAttrIfExist` · `setAllAttr`(범용 헬퍼, 호출부 없음) ·
`getLandscapeImages`(J 의 외경보기) · `findFacilityById` · `renderSpecialCards`(J index 시설 카드) ·
`renderRoomNav` + `isRoomMenuItemActive`(서브 탭 — K 원본에 없다) ·
`SPECIAL_EYEBROW` · `BNR_FALLBACK_DESC_HTML` · `BNR_MAX` · `CLOSING_FALLBACK_DESC_HTML`

⚠️ `updateData` 는 호출부가 없어도 **남긴다.** 백오피스가 데이터를 갈아끼울 때 부르는 공개 API 다.
⚠️ `base-mapper.js` 는 템플릿마다 별도 파일이라(I 871 / J 812 / G 775 / L 119줄) K 것만 줄여도 된다.

**`images/common/` — 7개 삭제.** `b_nav` · `close` · `next` · `prev` · `reserv_icon` ·
`room_next` · `room_prev`. 남은 것은 `about_img_bg` · `consult` · `hd_ico_menu` ·
`hd_ico_reservation` · `talk` 5개다.

**`styles/reset.css` — 미사용 웹폰트 정리.** `Alex Brush` · `Playfair Display` · `Noto Serif KR` ·
`Roboto` 의 `@import` 4개와 `Noto Sans KR` 900 weight `@font-face` 를 지웠다.
⚠️ 700 weight 는 **남긴다.** `font-weight:600` 선언 5곳이 CSS 폰트 매칭 규칙상 700 으로 해석된다.

**CSS 죽은 셀렉터 0건.** `.ff_notokr` / `.ff_noto_serif` 는 백오피스 본문용 유틸리티라 남기고,
`.swiper-pagination-bullet*` / `.swiper-scrollbar-drag` 는 Swiper 가 런타임에 만든다.

### 하드코딩으로 남긴 값

| 값                      | 위치                                                                           | 이유                                                               |
| ----------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| 무채색 15종             | 전역                                                                           | `#fff`×32 `#333`×14 `#666`×8 `#ddd`×6 `#acacac`×5 … 본문 가독성 축 |
| rgba 오버레이 8종       | 헤더·히어로·배너                                                               | 전부 검정/흰색 알파다                                              |
| `#f89725`               | `.table_default` `border-top` 1px                                              | 표 상단선. 브랜드색과 별개인 강조선이라 그대로 뒀다                |
| `#b00`                  | `.table_text li.point`                                                         | 경고 문구. 의미색이라 브랜드색을 따라가면 안 된다                  |
| `'Alex Brush', cursive` | `.ps_txt` / `.main_wide_bg strong` / `.about_pension` / `.view_pension`        | 필기체 장식 4곳. 두 원본 동일                                      |
| `'Roboto', sans-serif`  | `.title_box span` / `.visual_txt p` / `.special_list span` / `.main_wide_bg p` | 영문 눈썹 4곳. 두 원본 동일                                        |
| `'Noto Serif KR'`       | `.aside .depth1 span` / `.visual_txt` / `.ff_noto_serif` 외                    | 한글 세리프 5곳. 두 원본 동일                                      |

`styles/theme.css` 에 `GangwonEdu_OTFBoldA` `@font-face` 도 함께 넣었다 — 개울가로 갈아끼울 때
토큰 값만 바꾸면 되도록 한 것이다. `Playfair Display` 는 `reset.css` 가 이미 `@import` 하고 있다.

### CSS 정리 내역

원본에서 다음을 정리했다.

- `SDSamliphopangche_Basic` `@font-face` 가 `reset.css` 와 `style.css` 에 **중복 선언**돼 있던 것을
  `theme.css` 한 곳으로 모았다.
- `reset.css` textarea 의 `'Lato'` 는 `@import` 가 없어 **로드되지 않던 값**이라
  `--font-ko-sub` 로 통일했다.
- 빈 규칙(`{}`)과 빈 `@media` 블록을 제거했다. prettier 로 확장하고 stylelint 를 통과시켰다.

**쓰이지 않는 셀렉터 20종(71개 규칙 / 812줄)을 제거했다.** 두 원본 어느 페이지에도, 템플릿
마크업에도, 매퍼가 만드는 className 에도 없는 것들이다 — 같은 makehome 계열의 다른 변형에서
쓰던 잔여 CSS 로 보인다.

`.about_wrap` · `.about_top_all` · `.about_top_img` · `.about_top_txt` · `.about_bottom` ·
`.view_top_all` · `.view_top_img` · `.view_top_txt` · `.bottom_img` · `.bottom_mask` ·
`.bottom_tit` · `.bottom_txt_all` · `.top_tit` · `.main_about` · `.ft_kakao` ·
`.sub_title_box` · `.sub_wide_visual` · `.special_img_bnr`(로드되지도 않는 `'Homemade Apple'` 포함) ·
`.root_daum_roughmap` · `.wrap_map`(원본에 지도 페이지 자체가 없다 → `directions.html` 은 Kakao SDK 로 새로 만들었다)

**남긴 것** — `.about_pension` / `.view_pension` 은 매퍼가 `kind + '_pension'` 으로 조합해 만든다.
`.bg` · `.clear` · `.dn` · `.point` · `.ff_noto_serif` · `.ff_notokr` 는 백오피스 본문이 쓸 수 있는
유틸리티라 남겼다. `styles/style.css` 2888줄 → 2548줄.

### 템플릿 추가분 (원본에 없는 규칙)

| 규칙                                                                 | 이유                                              |
| -------------------------------------------------------------------- | ------------------------------------------------- |
| `.header .logo .logo_text` / `.logo_sub`                             | 로고가 텍스트로 폴백됐을 때 쓸 자리가 원본에 없다 |
| `#footer .foot_logo .logo_text`                                      | 같음 (20% 칸이라 20px + `word-break: keep-all`)   |
| `#footer .foot_txt span` / `.foot_tel a` / `span` → `color: inherit` | 아래 참고                                         |
| `#footer .foot_tel` → `white-space: nowrap`                          | 칸이 240px 뿐이라 번호가 길면 두 줄로 넘어간다    |
| `.map_wrap .map` 높이 500 → 400 → 300 → 250px                        | 원본에 지도 페이지가 없어 새로 만들었다           |
| `.room_floor` (객실 평면도 이미지 1장 영역)                          | 원본에 평면도가 없다. 백오피스 `floor_plan` 대응  |
| `.info_box dl:only-child {width:100%}`                               | 원본은 항상 dl 2개다. 한 쪽만 찰 때 대비          |
| `.special_txt` (시설 상세 본문)                                      | 원본에 시설 상세가 없어 본문 자리가 없었다        |
| `.bnr_list li > a`                                                   | 카드 전체를 상세 링크로 만들었다                  |

### 이미지 로드 실패 처리

`ImageHelpers.applyPlaceholder` 는 **URL 이 아예 없을 때**만 막아 준다. URL 은 있는데 404/차단이면
브라우저가 깨진 이미지 아이콘 + `alt` 텍스트를 그린다. 크롤링 당시 경로가 이미 사라진 숙소가
실제로 있어(호스팅 이전 등) `ImageHelpers.setImage(img, url, label, onFail)` 로 `onerror` 를 문다.

배경 이미지 슬롯(`setBackground`)은 CSS 라 실패해도 빈 칸으로 조용히 끝나지만,
`<img>` 를 쓰는 네 곳은 깨진 아이콘이 그대로 드러나므로 전부 이 헬퍼를 거친다.

| `<img>` 슬롯                       | 로드 실패 시                        |
| ---------------------------------- | ----------------------------------- |
| 배치도 (`layout-map`)              | placeholder SVG (`{숙소명} 배치도`) |
| 평면도 (`room`)                    | placeholder SVG (`{객실명} 평면도`) |
| 객실 사진 2칸 (`room` `.room_bnr`) | placeholder SVG (객실 이미지)       |
| 여행지 사진 (`nearby-attractions`) | placeholder SVG (여행지명)          |
| 로고 (헤더 2곳 · 푸터)             | **숙소명 텍스트 폴백**              |

⚠️ **푸터 `color: inherit` 세 줄이 중요하다.** `reset.css` 의 범용 리셋 블록
(`html, body, div, span, …, p, a, …`)이 `color: #333` 을 **직접** 선언한다. 상속이 아니라 자기 규칙이다.
원본 푸터는 `대표자 : 김란숙` 이 통짜 텍스트라 `<p>` 의 `color: inherit` 만 타서 흰색이었는데,
템플릿이 값을 매핑하려고 `<span>` 으로 감싸는 순간 `#333` 이 걸려 남색 배경 위에서 안 보이게 된다.
`tel:` 링크도 `a { color: #666 }` 로 같은 문제다.

⚠️ **푸터 로고는 `<a>` 로 감싸지 않는다.** 원본 `.foot_logo` 에 링크가 없다. 감싸면 블록이 하나 더
생겨 20% 칸의 높이·정렬이 원본과 달라진다. (헤더 `.logo1` / `.logo2` 는 원본에도 `<a>` 가 있다)

---

## 원본에서 가져오지 않은 것

| 원본                                                         | 이유                                                             |
| ------------------------------------------------------------ | ---------------------------------------------------------------- |
| `board.js` / `board_black.css`                               | 예약 게시판. 템플릿은 실시간 예약 링크만 쓴다                    |
| `popup_black.css`                                            | 팝업은 `js/popup.js` + `styles/popup.css` 공통본을 쓴다          |
| `jquery.cookie.min.js`                                       | 위와 같음 (원본 팝업의 "오늘 하루 보지 않기" 전용)               |
| `#talk_custom_button` (카카오 상담)                          | bookingplay `tid` 하드코딩이라 데이터로 만들 수 없다             |
| `special*.html` 의 `.special_info`                           | 두 원본의 special 14개 페이지 **전부** 주석 처리돼 있다          |
| `.lnb_bg`                                                    | 마크업은 남겼으나 원본에 `display:block` 규칙이 없어 뜨지 않는다 |
| `custom.js` 의 `.btn_top` / `.btn_toggle` / `.btn_lnb_close` | 두 원본 어느 페이지에도 해당 요소가 없는 죽은 코드               |

---

## 알려진 제약

**로고가 한 장뿐이다.** 원본은 흰 로고(`w_logo.png`)와 검정 로고(`b_logo.png`) 두 파일을 CSS 로
갈아끼운다 — `.logo1` 은 히어로 위 투명 헤더용, `.logo2` 는 스크롤 시 흰 헤더용이다.
그런데 `homepage.images[0].logo` 는 `isSelected` 하나만 고르는 구조라 한 장밖에 못 받는다.
지금은 세 자리(`.logo1` / `.logo2` / `.foot_logo`)에 같은 URL 이 들어가므로,
**업주가 어두운 배경과 밝은 배경 모두에서 보이는 로고를 올려야 한다.**
A~I 도 같은 구조다.

**부대시설은 원본 `special.html` 목록에서 크롤링한다** (위 facility 절 참고). 크롤링 대상이 없는
신규 업주는 백오피스에서 등록해야 채워진다. 미등록 상태에서도 화면이 무너지지 않도록 SPECIAL 메뉴와
index 섹션을 숨기도록 했다.

---

## 카피라이트 (`data-copyright`)

푸터 카피라이트는 `property.tripProviderName`(Trip11 공급자명)으로 렌더한다.

`common/footer.html` 의 카피라이트 요소에 템플릿 문자열을 두고,
`header-footer-mapper.js` 의 `mapCopyright()` 가 `{provider}` 를 치환한다.

```html
<a href="http://trip11.kr/" data-copyright="COPYRIGHT©{provider}. ALL RIGHTS RESERVED.">
  COPYRIGHT©(주)트립일레븐. ALL RIGHTS RESERVED.
</a>
```

| `property.tripProviderName` | 결과                                     |
| --------------------------- | ---------------------------------------- |
| `"신비서"`                  | `COPYRIGHT©신비서. ALL RIGHTS RESERVED.` |
| `""` / 미입력               | HTML 에 적힌 기존 문구 그대로            |

- 문구 형식(대소문자, `ⓒ` 접두, `(주)` 표기)은 템플릿마다 달라서 **형식은 `data-copyright` 속성값이 갖고
  매퍼는 이름만 바꾼다**.
- 값이 없을 때(백오피스 미입력 → `""`) 는 건드리지 않으므로 기존 트립일레븐 문구가 그대로 남는다.
- `trip11.kr` 링크는 변경하지 않는다.
