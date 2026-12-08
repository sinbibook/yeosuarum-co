/* ============================================================
   main.js — 펜션소개(about) 페이지 슬라이더 초기화

   원본 custom.js 의 swiper3 / swiper4 두 개를 그대로 옮겼다.
     .about_sld      세로 창 슬라이더 — loop + autoplay, 화살표 없음
     .about_img_sld  외경 와이드 슬라이더 — 화살표로만 넘긴다(autoplay 없음)

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initMainSwipers 로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initMainSwipers() {
    // ── 세로쓰기 카피 떠오르기 (원본: AOS fade-up) ──────────
    // 매퍼가 <p> 를 만든 뒤에 호출돼야 한다. 지연 시간은 매퍼가 인라인으로 준다.
    Reveal.init();

    // ⚠️ 원본에 navigation / pagination 이 아예 없다. autoplay 로만 넘어간다.
    TplSwiper.init('about-sld', '.about_sld .swiper-container', {
      loop: true,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      slidesPerView: 1,
      spaceBetween: 0,
      autoplay: { delay: 4000, disableOnInteraction: false }
    });

    // 소개 블록의 와이드 슬라이더는 **여러 개일 수 있다.**
    // TplSwiper 는 셀렉터 하나로 첫 요소만 잡으므로 블록 번호로 나눠 건다.
    document.querySelectorAll('.about_img_sld[data-main-block]').forEach(function (el) {
      var n = el.getAttribute('data-main-block');
      var sel = '.about_img_sld[data-main-block="' + n + '"]';
      TplSwiper.init('about-img-sld-' + n, sel + ' .swiper-container', {
        effect: 'fade',
        fadeEffect: { crossFade: true },
        spaceBetween: 30,
        speed: 1000,
        navigation: {
          nextEl: sel + ' .swiper-button-next',
          prevEl: sel + ' .swiper-button-prev'
        },
        // 사진이 1장이면 넘길 게 없으므로 화살표를 숨긴다
        lockHide: sel + ' .arw'
      });
    });
  }

  global.initMainSwipers = initMainSwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['about-sld']) initMainSwipers();
    }, 3000);
  });
})(window);
