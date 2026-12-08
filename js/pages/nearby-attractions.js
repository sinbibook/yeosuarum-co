/* ============================================================
   nearby-attractions.js — 주변여행지(원본 travel.html) 페이지 초기화

   원본은 여행지 전부를 한 페이지에 나열한다. 슬라이더는 히어로 하나뿐이다
   (원본 히어로 슬라이드는 `travel/top.webp` 한 장이라 사실상 정지 화면이다).

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initNearby 로 내보내고,
   매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initNearby() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    // 히어로 한 줄 + `.title_box` 의 `TOUR` 라벨.
    TextMove.init();

    TplSwiper.initVisual('nearby-hero');
  }

  global.initNearby = initNearby;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['nearby-hero']) initNearby();
    }, 3000);
  });
})(window);
