/* ============================================================
   reservation.js — 이용안내(원본 reservation.html) 페이지 초기화

   슬라이더는 둘이다.
     .visual      사진 한 장짜리 풀높이 히어로
     .room_list   객실 미리보기 카드 (`sld_opt1`)

   ⚠️ `.room_list` 는 layout-map 과 달리 **여기서는 스와이퍼로 동작한다.**
      원본 custom.js 도 `#content` 가 `sub_reserve` 면 `sld_opt1` 으로 만든다.
   ============================================================ */

(function (global) {
  'use strict';

  function initReservation() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    TextMove.init();

    TplSwiper.initVisual('reservation-hero');

    TplSwiper.initRoomList('reservation-room', '.main_room .room_list .swiper-container', {
      scrollbar: {
        el: '.main_room .room_list .swiper-scrollbar',
        clickable: true,
        draggable: true
      },
      lockHide: '.main_room .room_list .swiper-scrollbar'
    });
  }

  global.initReservation = initReservation;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['reservation-hero']) initReservation();
    }, 3000);
  });
})(window);
