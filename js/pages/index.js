/* ============================================================
   index.js — 메인 페이지 슬라이더 초기화
   원본 hillstay.kr /js/custom.js 의 Swiper 2개를 옮긴 것.

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initIndexSwipers 로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initIndexSwipers() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    // .txt_move 3곳(히어로 / section02 / section04) + .txt_move2 2곳(객실 제목).
    // 매퍼가 문구를 채운 뒤에 호출돼야 한다.
    TextMove.init();

    // ── 히어로 (원본: swiper) ───────────────────────────────
    // fade 전환 풀높이 슬라이더. TplSwiper 공용본을 쓴다.
    TplSwiper.initVisual('index-hero');

    // ── 객실 미리보기 (원본: swiper2 / sld_opt1) ────────────
    // 화살표가 없다. 하단 스크롤바(.swiper-scrollbar)로 넘긴다.
    TplSwiper.initRoomList('index-room', '.main_room .room_list .swiper-container', {
      scrollbar: {
        el: '.main_room .room_list .swiper-scrollbar',
        clickable: true,
        draggable: true
      },
      lockHide: '.main_room .room_list .swiper-scrollbar'
    });
  }

  global.initIndexSwipers = initIndexSwipers;

  // 매퍼가 돌지 않는 경우(데이터 로드 실패 등)에도 원본 마크업이 있으면 초기화한다
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['index-hero']) initIndexSwipers();
    }, 3000);
  });
})(window);
