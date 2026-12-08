/* ============================================================
   directions.js — 오시는길 페이지 초기화

   ⚠️ 원본에 대응 페이지가 없다. 히어로는 이 스킨의 다른 서브 페이지
      (`travel.html`)와 같은 규격이라 index 히어로와 같은 공용본을 쓴다.
      사진이 한 장이면 TplSwiper 가 loop 를 스스로 끄고 화살표도 잠근다.

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initDirections 로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initDirections() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    // 히어로 한 줄 + 서브 타이틀의 영문 라벨. 매퍼가 문구를 채운 뒤에 호출돼야 한다.
    TextMove.init();

    TplSwiper.initVisual('directions-hero');
  }

  global.initDirections = initDirections;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['directions-hero']) initDirections();
    }, 3000);
  });
})(window);
