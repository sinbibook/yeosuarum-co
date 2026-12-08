/* ============================================================
   facility.js — 특별함(원본 special.html) 페이지 초기화

   원본은 시설 전부를 한 페이지에 나열한다. 슬라이더는 히어로 하나뿐이다.

   ⚠️ 헤더 서브메뉴가 `facility.html?id=` 로 링크를 걸지만 **그 id 로 스크롤하지
      않는다.** 원본에 시설별 상세가 없어 페이지는 항상 히어로부터 시작한다.
      첫 항목이 제목 바로 아래에 붙어 있어, 스크롤을 걸면 첫 시설을 눌렀을 때
      히어로를 건너뛰고 제목 근처에서 멈춘다.
      매퍼가 각 li 에 시설 id 를 붙여 두므로 `#facility-001` 같은 해시 링크가
      필요해지면 브라우저 기본 동작으로 처리된다.
   ============================================================ */

(function (global) {
  'use strict';

  function initFacility() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    TextMove.init();

    TplSwiper.initVisual('facility-hero');
  }

  global.initFacility = initFacility;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['facility-hero']) initFacility();
    }, 3000);
  });
})(window);
