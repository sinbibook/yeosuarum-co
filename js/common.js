/* ============================================================
   common.js — 전 페이지 공통 스크립트
   원본 hillstay.kr /js/custom.js 의 UI 동작을 옮긴 것.
   (대조: milagro.kr — 두 파일은 완전히 같다)

   - 사이드 메뉴(.aside) 열고 닫기
   - 스크롤 시 헤더 on / 하단 스크롤 버튼 상태

   ⚠️ 원본에는 PC 상단 메뉴(LNB)가 없다. 메뉴는 우상단 햄버거로 여는
      `.aside` 패널 하나뿐이라 J 의 `#hd_lnb` hover 로직은 가져오지 않았다.

   ⚠️ `.aside .depth_box` 는 아코디언이 아니다. 원본 CSS 가 float:left 로
      상시 펼쳐 두므로 클릭 토글을 붙이면 안 된다.

   헤더·푸터는 header-footer-loader.js 가 fetch 로 주입하고, 객실·시설 메뉴는
   매퍼가 나중에 만든다. 그래서 바인딩은 window.loaderReady 이후에 하고
   동적으로 생기는 요소는 전부 이벤트 위임으로 잡는다.
   ============================================================ */

$(function () {
  (window.loaderReady || Promise.resolve()).then(function () {
    // ── 사이드 메뉴 토글 ───────────────────────────────────
    // 원본은 패널이 열리면 로고와 스크롤 버튼을 숨긴다(패널이 우측 640px 이라
    // 좌측 로고가 그대로 비친다). 열린 동안 배경 스크롤도 잠근다.
    //
    // ⚠️ 닫기 버튼은 없다. `.hd_right`(fixed, z-index 99)가 패널(z-index 90)
    //    위에 계속 떠 있어 같은 햄버거를 다시 누르는 것이 원본의 닫기다.
    //    (원본 custom.js 가 바인딩하는 `.btn_close` 는 어느 페이지에도 없는 죽은 셀렉터다)
    $(document).on('click', '.btn_menu', function (e) {
      e.preventDefault();
      if ($('.aside').hasClass('on')) {
        closeAside();
      } else {
        $('.aside, .aside_bg').addClass('on');
        $('.header .logo, .scroll_btn').hide();
        $('html, body').css({ height: '100%', overflow: 'hidden' });
      }
    });
    $(document).on('click', '.aside_bg', closeAside);

    function closeAside() {
      $('.aside, .aside_bg').removeClass('on');
      $('.header .logo, .scroll_btn').show();
      $('html, body').css({ height: 'inherit', overflow: 'inherit' });
    }

    // ── 하단 스크롤 버튼 ───────────────────────────────────
    // 원본은 누를 때마다 문서 높이의 1/5 씩 내려가고, 바닥에 닿으면 `.on` 으로
    // 뒤집혀 맨 위로 돌아가는 버튼이 된다. `.bg` 는 화살표를 흰색→회색으로
    // 바꾸는 상태다(히어로 위에서는 흰색이어야 보인다).
    var SCROLL_STEPS = 5;

    $(document).on('click', '.scroll_btm', function (e) {
      e.preventDefault();
      var step = $(document).height() / SCROLL_STEPS;
      var counter = $(this).data('counter') || 1;
      $(this).data('counter', counter + 1);
      $('html, body').animate({ scrollTop: step * counter }, 'slow');
      $('.scroll_btn').addClass('bg');
    });

    $(document).on('click', '.scroll_top', function (e) {
      e.preventDefault();
      $('html, body').stop().animate({ scrollTop: 0 }, 300);
      $('.scroll_btn').removeClass('bg on');
      $('.scroll_btm').data('counter', 1);
    });

    // ── 스크롤 상태 동기화 ─────────────────────────────────
    // 원본은 매 스크롤마다 addClass/removeClass 를 다시 호출한다.
    // 상태가 실제로 바뀔 때만 건드린다.
    var lastTop = 0;
    var scrolled = null;

    function syncScroll() {
      var top = $(window).scrollTop();

      var next = top > 0;
      if (next !== scrolled) {
        scrolled = next;
        $('#header').toggleClass('on', next);
        $('.scroll_btn').toggleClass('bg', next);
      }

      // 바닥에 닿으면 "맨 위로" 버튼으로 뒤집는다
      if (Math.ceil(top + $(window).height()) >= $(document).height()) {
        $('.scroll_btm').data('counter', 1);
        $('.scroll_btn').addClass('bg on');
      }
      // 위로 스크롤하면 다시 "아래로" 버튼
      if (top < lastTop) $('.scroll_btn').removeClass('on');

      lastTop = top;
    }

    $(window).on('scroll', syncScroll);
    syncScroll();
  });
});

/* ============================================================
   TextMove — 글자 하나씩 페이드인 (원본 textillate 대체)

   원본 custom.js:
     $('.txt_move').textillate({ minDisplayTime:5000,
       in:{ effect:'fadeIn', delayScale:2, delay:100 } });
     $('.txt_move2').textillate({ … sync:false, reverse:false });
   + 스크롤이 각 섹션을 지날 때 `.textillate("start")` 로 재생.

   ⚠️ 원본 라이브러리 3종(jquery.lettering / jquery.textillate / animate.css)을
      그대로 붙이지 않았다. 이 효과 하나 때문에 CDN 의존이 3개 늘고, 백오피스
      preview 처럼 외부 요청이 막힌 환경에서 글자가 통째로 안 보이게 된다
      (textillate 는 시작 전 opacity:0 을 깔기 때문이다).
      같은 결과를 내는 최소 구현을 두고, 라이브러리가 없어도 글자는 항상 보인다.

   ⚠️ 매퍼가 문구를 채운 **뒤에** 호출해야 한다. js/pages/*.js 에서 부른다.
   ============================================================ */
window.TextMove = (function () {
  var CHAR_DELAY = 100; // 원본 textillate 의 in.delay

  // 텍스트 노드만 글자 단위 <span> 으로 쪼갠다.
  // nl2br 이 만든 <br> 이나 다른 자식 요소는 그대로 둔다.
  function split(el) {
    var chars = [];

    (function walk(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      kids.forEach(function (child) {
        if (child.nodeType === 3) {
          var text = child.nodeValue;
          if (!text) return;
          var frag = document.createDocumentFragment();
          text.split('').forEach(function (ch) {
            var span = document.createElement('span');
            span.className = 'tt_char';
            span.textContent = ch;
            frag.appendChild(span);
            chars.push(span);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains('tt_char')) {
          walk(child);
        }
      });
    })(el);

    chars.forEach(function (span, i) {
      span.style.animationDelay = i * CHAR_DELAY + 'ms';
    });
    return chars;
  }

  // 재생(또는 재생 리셋). 클래스를 뗐다 붙이려면 리플로우를 한 번 강제해야 한다.
  function play(el) {
    if (!el) return;
    el.classList.remove('tt_on');
    void el.offsetWidth;
    el.classList.add('tt_on');
  }

  // ⚠️ 멱등이어야 한다. 백오피스 preview 는 데이터가 바뀔 때마다 매퍼를
  //    다시 돌리고, 그때마다 문구가 새로 채워져 이 함수가 또 불린다.
  //    이미 쪼갠 요소는 문구가 그대로면 건드리지 않는다.
  function init(selector) {
    var targets = document.querySelectorAll(selector || '.txt_move, .txt_move2');
    if (!targets.length) return;

    targets.forEach(function (el) {
      var text = el.textContent;
      // ⚠️ 문구만 비교하면 안 된다. 매퍼가 innerHTML 을 다시 채우면 쪼개 둔
      //    <span> 은 날아가는데 dataset 은 요소에 그대로 남아, 같은 문구가
      //    다시 들어왔을 때 재분할을 건너뛰고 글자가 통째로 사라진다.
      if (el.querySelector('.tt_char') && el.dataset.ttText === text) return;
      el.dataset.ttText = text;
      el.classList.remove('tt_on');
      split(el);
      el.classList.add('tt_ready');

      // 히어로는 첫 화면이라 바로 재생한다. 나머지는 화면에 들어올 때.
      if (el.closest('.visual')) {
        play(el);
        return;
      }
      observe(el);
    });
  }

  // 원본은 스크롤 오프셋 3개를 하드코딩해 비교하지만, 결과는 "그 섹션이
  // 화면에 들어오면 재생"이다. IntersectionObserver 로 같은 동작을 낸다.
  function observe(el) {
    if (!('IntersectionObserver' in window)) {
      play(el);
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          play(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    io.observe(el);
  }

  return { init: init, play: play, split: split };
})();

/* ============================================================
   Reveal — 화면에 들어오면 떠오르며 페이드인 (원본 AOS 대체)

   원본 about.html:
     <p data-aos="fade-up" data-aos-delay="100" data-aos-duration="2000">
     + custom.js 의 AOS.init({ duration:1000 })

   ⚠️ AOS(CDN 2개: aos.css + aos.js)를 붙이지 않았다. TextMove 와 같은 이유다 —
      외부 요청이 막힌 환경(백오피스 preview)에서 AOS 가 못 뜨면 `opacity:0` 만
      남아 글이 통째로 사라진다. 숨김은 JS 가 `.reveal_ready` 를 붙인 뒤에만
      걸리므로, 이 스크립트가 안 돌면 글은 그냥 처음부터 보인다.

   ⚠️ 매퍼가 요소를 만든 **뒤에** 호출해야 한다. js/pages/*.js 에서 부른다.
   ============================================================ */
window.Reveal = (function () {
  // AOS 가 뷰포트 아래 120px 을 미리 당겨 재생하는 것과 같은 효과
  var OFFSET = 120;

  function play(el) {
    if (!el) return;
    el.classList.add('reveal_on');
  }

  function observe(el) {
    if (!('IntersectionObserver' in window)) {
      play(el);
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          play(entry.target);
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -' + OFFSET + 'px 0px' }
    );
    io.observe(el);
  }

  // ⚠️ 멱등이어야 한다. 백오피스 preview 는 데이터가 바뀔 때마다 매퍼를 다시
  //    돌리고, 그때마다 이 함수가 또 불린다. 이미 준비된 요소는 건드리지 않는다
  //    (다시 숨겼다가 관찰자가 안 붙으면 영영 안 보인다).
  function init(selector) {
    var targets = document.querySelectorAll(selector || '[data-reveal]');
    if (!targets.length) return;

    targets.forEach(function (el) {
      if (el.classList.contains('reveal_ready')) return;
      el.classList.add('reveal_ready');
      observe(el);
    });
  }

  return { init: init, play: play };
})();

/* ============================================================
   Swiper 공용 헬퍼 (G / H / I 공통본)
   매퍼가 슬라이드를 동적 생성한 뒤 호출되므로, 같은 컨테이너에
   이미 인스턴스가 있으면 destroy 후 재생성한다.
   ============================================================ */
window.TplSwiper = (function () {
  var instances = {};

  function init(key, selector, options) {
    var el = document.querySelector(selector);
    if (!el) return null;

    // 슬라이드가 하나도 없으면 초기화하지 않는다 (매핑 전/데이터 없음)
    var slideCount = el.querySelectorAll('.swiper-slide').length;
    if (!slideCount) return null;

    if (instances[key]) {
      try {
        instances[key].destroy(true, true);
      } catch (e) {
        /* 이미 파괴된 인스턴스 무시 */
      }
      delete instances[key];
    }

    var opts = options || {};

    // loop 는 화면에 보이는 수보다 슬라이드가 많아야 정상 동작한다.
    // 부족한 상태로 켜면 Swiper 가 레이아웃을 못 잡거나 예외를 던진다.
    var perView = Number(opts.slidesPerView) || 1;
    if (opts.loop && slideCount <= perView) {
      var relaxed = {};
      Object.keys(opts).forEach(function (k) {
        relaxed[k] = opts[k];
      });
      relaxed.loop = false;
      opts = relaxed;
    }

    // 넘길 슬라이드가 없을 때 화살표를 숨길 대상 (Swiper 옵션이 아니므로 분리해 둔다)
    var lockHide = opts.lockHide;
    if (lockHide) {
      var cleaned = {};
      Object.keys(opts).forEach(function (k) {
        if (k !== 'lockHide') cleaned[k] = opts[k];
      });
      opts = cleaned;
    }

    // 한 슬라이더가 실패해도 같은 페이지의 나머지 초기화까지 멈추면 안 된다.
    try {
      instances[key] = new Swiper(selector, opts);
    } catch (e) {
      console.error('[TplSwiper] init failed:', key, selector, e);
      return null;
    }

    if (lockHide) bindLockHide(instances[key], lockHide);
    return instances[key];
  }

  // 슬라이드가 화면에 다 들어와 넘길 게 없으면 화살표 영역을 숨긴다.
  // Swiper 의 watchOverflow(기본 on)가 그 상태를 isLocked / lock·unlock 이벤트로 알려준다.
  // 브레이크포인트마다 slidesPerView 가 달라 잠김 여부가 바뀌므로 resize 에도 다시 본다.
  function bindLockHide(swiper, selector) {
    var target = document.querySelector(selector);
    if (!target || !swiper) return;

    function sync() {
      target.style.display = swiper.isLocked ? 'none' : '';
    }

    swiper.on('lock', sync);
    swiper.on('unlock', sync);
    swiper.on('resize', sync);
    sync();
  }

  // 풀높이 히어로 슬라이더 공용 초기화 — `.main_visual.visual`.
  // 원본 custom.js 의 `new Swiper('.visual .swiper-container', …)` 그대로다.
  //
  // ⚠️ effect:'fade' 다. 좌우로 밀지 않고 겹쳐서 페이드된다.
  //    이 템플릿의 히어로 화살표는 `.arw`(border 로 그린 꺾쇠)이고
  //    하단 가운데에 bullet 페이지네이션이 함께 붙는다.
  function initVisual(key) {
    return init(key || 'visual', '.main_visual .swiper-container', {
      loop: true,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      spaceBetween: 0,
      navigation: {
        nextEl: '.main_visual .swiper-button-next',
        prevEl: '.main_visual .swiper-button-prev'
      },
      pagination: {
        el: '.main_visual .swiper-pagination',
        clickable: true
      },
      autoplay: { delay: 4000, disableOnInteraction: false },
      // 사진이 1장이면 넘길 게 없으므로 화살표를 숨긴다
      lockHide: '.main_visual .arw'
    });
  }

  // 객실 카드 목록 공용 초기화 — index / layout-map / room 하단이 같은 규격을 쓴다.
  //
  // ⚠️ 원본 sld_opt1 에는 navigation 이 없다. 화살표 대신 하단 스크롤바로 넘긴다.
  //    breakpoints 도 원본 값 그대로다 (280/479/861/1201 → 1.5/2/2/2열,
  //    spaceBetween 10/10/15/40). PC 에서도 2열이고, 마지막 칸이 반쯤 걸쳐
  //    보이는 1.5 열이 모바일 기본값이다.
  //    객실이 열 수보다 적으면 빈 칸이 생기므로 개수만큼만 배치한다.
  var ROOM_MAX_COLS = 2;

  function initRoomList(key, selector, extra) {
    var el = document.querySelector(selector);
    if (!el) return null;

    var count = el.querySelectorAll('.swiper-slide').length;
    if (!count) return null;

    var cap = function (n) {
      return Math.min(n, count);
    };
    var perView = cap(ROOM_MAX_COLS);

    var opts = {
      loop: false,
      slidesPerView: perView,
      spaceBetween: 40,
      roundLengths: true,
      grabCursor: true,
      autoplay: { delay: 4000, disableOnInteraction: false },
      breakpoints: {
        280: { slidesPerView: cap(1.5), spaceBetween: 10 },
        479: { slidesPerView: cap(2), spaceBetween: 10 },
        861: { slidesPerView: cap(2), spaceBetween: 15 },
        1201: { slidesPerView: perView, spaceBetween: 40 }
      }
    };
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        opts[k] = extra[k];
      });
    }

    return init(key, selector, opts);
  }

  return {
    init: init,
    initVisual: initVisual,
    initRoomList: initRoomList,
    instances: instances
  };
})();
