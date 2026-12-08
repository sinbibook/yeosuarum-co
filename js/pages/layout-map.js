/* ============================================================
   layout-map.js — 객실 목록(원본 room.html 목록) 페이지 초기화

   ⚠️ **객실 목록에는 Swiper 를 만들지 않는다.** 원본 CSS 가 `.sub2_1` 아래에서
      `.swiper-wrapper {display:block}` 으로 스와이퍼를 죽이고 float 2열 그리드로
      바꾼다. 원본 custom.js 도 `#content.sub2_1` 이면 슬라이더를 만들지 않고
      인라인 스타일만 지운다. 초기화하면 Swiper 가 슬라이드에 width 를 인라인으로
      박아 2열 그리드가 깨진다.

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initLayoutMap 으로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initLayoutMap() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    // 히어로 한 줄 + title_box 의 영문 라벨 3곳.
    TextMove.init();

    // 히어로만 슬라이더다 (객실 사진 2장이 fade 로 돈다)
    TplSwiper.initVisual('layoutmap-hero');
  }

  global.initLayoutMap = initLayoutMap;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['layoutmap-hero']) initLayoutMap();
    }, 3000);
  });
})(window);
