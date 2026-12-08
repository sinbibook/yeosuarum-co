/* ============================================================
   room.js — 객실 상세 페이지 초기화

   원본 custom.js 기준 이 페이지에서 도는 슬라이더는 셋이다.
     .visual          객실 사진 풀높이 히어로 (화살표 + 페이지네이션)
     .about_img_sld   객실 사진 와이드 슬라이더 (about 페이지와 같은 규격)
     .room_list       객실 미리보기 카드 (`sld_opt1`)

   ⚠️ `.room_list` 는 layout-map 과 달리 **여기서는 스와이퍼로 동작한다.**
      원본 custom.js 도 `#content` 가 `sub_room_detail` 이면 `sld_opt1` 으로 만든다
      (스와이퍼를 죽이는 float 그리드 CSS 는 `.sub2_1` 에만 걸린다).

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initRoom 으로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initRoom() {
    // ── 글자 하나씩 페이드인 (원본: textillate) ─────────────
    TextMove.init();

    // ── 떠오르며 페이드인 (원본: AOS) ───────────────────────
    // 제목 2줄 + 리드 + `.room_bnr` li 2개. li 는 매퍼가 만든 뒤라 여기서 잡힌다.
    Reveal.init();

    TplSwiper.initVisual('room-hero');

    TplSwiper.init('room-gallery', '.about_img_sld .swiper-container', {
      effect: 'fade',
      fadeEffect: { crossFade: true },
      spaceBetween: 30,
      speed: 1000,
      navigation: {
        nextEl: '.about_img_sld .swiper-button-next',
        prevEl: '.about_img_sld .swiper-button-prev'
      },
      lockHide: '.about_img_sld .arw'
    });

    TplSwiper.initRoomList('room-list', '.main_room .room_list .swiper-container', {
      scrollbar: {
        el: '.main_room .room_list .swiper-scrollbar',
        clickable: true,
        draggable: true
      },
      lockHide: '.main_room .room_list .swiper-scrollbar'
    });
  }

  global.initRoom = initRoom;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['room-hero']) initRoom();
    }, 3000);
  });
})(window);
