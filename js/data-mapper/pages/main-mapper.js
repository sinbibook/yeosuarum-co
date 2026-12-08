(function (global) {
  'use strict';

  function MainMapper() {
    BaseDataMapper.call(this);
  }
  MainMapper.prototype = Object.create(BaseDataMapper.prototype);
  MainMapper.prototype.constructor = MainMapper;

  MainMapper.prototype.mapPage = function () {
    this.mapHeroSlides();
    this.mapHeroTitle();
    this.mapAboutBlocks();

    if (typeof window.initMainSwipers === 'function') window.initMainSwipers();
  };

  // 섹션 배정 — pages.main.sections[0] 에는 `hero` 와 `about[]` 둘뿐이다.
  //
  //   hero.images        → .about_sld       (세로 창 슬라이더)
  //   hero.title         → .about_sld_txt   (세로쓰기 카피)
  //   about[n].description → .about_txt p      (인사말)
  //   about[n].title       → .about_txt em     (해시태그 줄)
  //   about[n].images      → .about_img_sld    (와이드 슬라이더)
  //
  // **블록 하나 = `.about_txt` + `.about_img_sld` 한 벌**이고, `about[]` 개수만큼 반복한다.
  //
  // 원본은 블록이 한 세트뿐이지만 백오피스에서 여러 개를 넣을 수 있다.
  MainMapper.prototype.getSection = function () {
    var page = this.getPages().main;
    return (page && page.sections && page.sections[0]) || {};
  };

  MainMapper.prototype.getAboutBlocks = function () {
    var about = this.getSection().about;
    if (Array.isArray(about)) return about;
    return about ? [about] : [];
  };

  // 숙소 사진 폴백 — 외경 우선. 두 슬라이더가 같은 순서를 본다.
  MainMapper.prototype.propertyPhotos = function () {
    return this.getPropertyImagesByCategory('exterior')
      .concat(this.getPropertyImagesByCategory('surrounding'))
      .concat(this.getPropertyImagesByCategory('commonArea'))
      .concat(this.getPropertyImagesByCategory('thumbnail'))
      .filter(function (img) {
        return img && img.url;
      });
  };

  MainMapper.prototype.blockImages = function (block) {
    return this.getSelectedImages((block && block.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  // 배경만 있는 빈 <div class="swiper-slide"> 를 채운다. 원본 슬라이드에 내용이 없다.
  MainMapper.prototype.fillSlides = function (selector, images, label) {
    var self = this;
    var wrapper = document.querySelector(selector);
    if (!wrapper) return;
    wrapper.innerHTML = '';

    // 한 장도 없으면 매핑 위치를 알려 주는 placeholder 한 장을 세운다
    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, label);
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, label);
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: hero.images → .about_sld (세로 창 슬라이더)
  //
  // 폴백으로 숙소 사진을 쓸 때는 앞 몇 장만 가져간다. 두 슬라이더가 같은 폴백을
  // 보는데 전부 집어가면 아래 외경 슬라이더에 남는 사진이 없어 같은 사진이 두 번
  // 깔린다. 원본 창 슬라이더도 3장뿐이다.
  MainMapper.prototype.HERO_FALLBACK_COUNT = 3;

  MainMapper.prototype.mapHeroSlides = function () {
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    if (!images.length) images = this.propertyPhotos().slice(0, this.HERO_FALLBACK_COUNT);
    this.fillSlides('[data-main-hero-slides]', images, 'ABOUT');
  };

  // MAPPER: hero.title → .about_sld_txt (세로쓰기 카피)
  //
  // 원본은 두 사이트가 똑같이 `지금이순간 / 너와 / 나에게 / 제일 / 적당한 / 순간` 이다.
  // 숙소마다 바뀌는 값이 아니라 이 디자인의 고정 장식에 가깝지만, 직접 쓸 수 있도록
  // hero.title 을 받고 비면 원본 문구로 떨어진다.
  //
  // 줄 나누기 규칙 — 줄바꿈이 있으면 줄 단위로, 없으면 공백(어절) 단위로 쪼갠다.
  // 첫 조각만 <span>(작은 글씨), 나머지는 <p> 다. 세로로 쌓이는 칸이라 한 조각이
  // 길면 그만큼 아래로 늘어진다.
  MainMapper.prototype.HERO_FALLBACK_TITLE = '지금이순간\n너와\n나에게\n제일\n적당한\n순간';

  // 원본 data-aos-delay (100 부터 50ms 씩). 재생은 js/common.js 의 Reveal 이 맡는다.
  MainMapper.prototype.REVEAL_BASE_DELAY = 100;
  MainMapper.prototype.REVEAL_STEP = 50;

  MainMapper.prototype.mapHeroTitle = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var box = document.querySelector('[data-main-hero-title]');
    if (!box) return;

    var raw = this.firstText(hero.title, this.HERO_FALLBACK_TITLE);
    box.innerHTML = '';
    if (!raw) {
      box.style.display = 'none';
      return;
    }
    box.style.display = '';

    var parts = (raw.indexOf('\n') >= 0 ? raw.split(/\r?\n/) : raw.split(/\s+/))
      .map(function (t) {
        return t.trim();
      })
      .filter(Boolean);

    parts.forEach(function (text, i) {
      var el = document.createElement(i === 0 ? 'span' : 'p');
      el.textContent = text;
      // 원본은 <span> 에 애니메이션이 없고 <p> 만 100ms 부터 50ms 씩 밀린다
      // (data-aos="fade-up" / delay 100·150·200·250·300 / duration 2000).
      if (i > 0) {
        el.setAttribute('data-reveal', 'fade-up');
        el.style.transitionDelay = self.REVEAL_BASE_DELAY + (i - 1) * self.REVEAL_STEP + 'ms';
      }
      box.appendChild(el);
    });
  };

  // MAPPER: about[] → .about_txt + .about_img_sld 반복
  //
  // 블록 하나가 `인사말 + 해시태그` 한 덩어리와 `사진 슬라이더` 한 벌이다.
  // 원본은 인사말이 `{숙소명}에 오신것을 환영합니다.` 로 시작하고 em 은
  // `#오션뷰 #테라스 …` 해시태그 한 줄이다.
  //
  // ⚠️ 첫 블록만 글이 비었을 때 `property.description` 으로 떨어진다. 둘째 블록부터
  //    같은 폴백을 걸면 같은 문구가 여러 번 반복된다.
  // ⚠️ 사진이 없는 블록은 슬라이더를 만들지 않는다. 원본 슬라이드는 배경 <div> 뿐이라
  //    placeholder 를 세우면 안내 문구만 깔린 빈 띠가 된다.
  // ⚠️ 블록이 하나도 없어도 빈 블록 한 개로 그린다 — 백오피스가 아직 아무것도 넣지
  //    않은 상태에서 페이지가 통째로 비지 않도록.
  MainMapper.prototype.mapAboutBlocks = function () {
    var self = this;
    var host = document.querySelector('[data-main-about-blocks]');
    if (!host) return;
    host.innerHTML = '';

    var blocks = this.getAboutBlocks();
    if (!blocks.length) blocks = [{}];

    // 히어로(창 슬라이더)가 쓴 사진은 블록 폴백에서 뺀다 — 한 화면에 같은 사진이
    // 두 번 깔리는 것을 막는다.
    var used = {};
    document.querySelectorAll('[data-main-hero-slides] .swiper-slide').forEach(function (el) {
      var m = /url\(["']?(.*?)["']?\)/.exec(el.style.backgroundImage || '');
      if (m) used[m[1]] = true;
    });

    blocks.forEach(function (block, index) {
      host.appendChild(self.buildAboutText(block, index));

      var images = self.blockImages(block);
      // 첫 블록에 사진이 없으면 숙소 사진 중 히어로가 안 쓴 것으로 채운다
      if (!images.length && index === 0) {
        images = self.propertyPhotos().filter(function (img) {
          return !used[img.url];
        });
      }
      if (images.length) host.appendChild(self.buildAboutSlider(images, index));
    });
  };

  MainMapper.prototype.buildAboutText = function (block, index) {
    var box = document.createElement('div');
    box.className = 'about_txt';
    box.setAttribute('data-main-block', String(index));

    var name = this.getPropertyName();
    var body = this.firstText(
      block.description,
      index === 0 ? this.getProperty().description : '',
      index === 0 && name ? name + '에 오신 것을 환영합니다.' : ''
    );
    // 값이 없으면 요소를 만들지 않는다 — 원본 여백만큼 빈 줄이 생긴다
    if (body) {
      var p = document.createElement('p');
      p.innerHTML = this.nl2br(body);
      box.appendChild(p);
    }

    var tags = this.cleanText(block.title);
    if (tags) {
      var em = document.createElement('em');
      em.textContent = tags;
      box.appendChild(em);
    }
    return box;
  };

  MainMapper.prototype.buildAboutSlider = function (images, index) {
    var self = this;
    var wrap = document.createElement('div');
    wrap.className = 'about_img_sld';
    wrap.setAttribute('data-main-block', String(index));

    var container = document.createElement('div');
    container.className = 'swiper-container';

    var wrapper = document.createElement('div');
    wrapper.className = 'swiper-wrapper';
    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, '소개 이미지');
      wrapper.appendChild(slide);
    });

    // 화살표는 `.swiper-container` **안**에 둔다 (`#wrap .arw` 가 부모 기준 absolute)
    var arw = document.createElement('div');
    arw.className = 'arw';
    ['prev', 'next'].forEach(function (dir) {
      var btn = document.createElement('div');
      btn.className = 'swiper-button-' + dir;
      arw.appendChild(btn);
    });

    container.appendChild(wrapper);
    container.appendChild(arw);
    wrap.appendChild(container);
    return wrap;
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new MainMapper().initialize();
  });

  global.MainMapper = MainMapper;
})(window);
