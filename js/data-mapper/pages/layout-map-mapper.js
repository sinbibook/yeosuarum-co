(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function LayoutMapMapper() {
    BaseDataMapper.call(this);
  }
  LayoutMapMapper.prototype = Object.create(BaseDataMapper.prototype);
  LayoutMapMapper.prototype.constructor = LayoutMapMapper;

  // 섹션 배정 — pages.layoutMap.sections[0] 은 `hero` 와 `about` 둘뿐이다.
  //
  //   hero.images       → .visual 슬라이드 (객실 사진)
  //   hero.title        → 히어로 한 줄      (원본 `우리가 머무를 그 곳`)
  //   hero.description  → ROOM PREVIEW 제목 (원본 `당신을 위한 아름다운 객실입니다.`)
  //   about.title       → PREVIEW 제목      (원본 `{숙소명}의 객실을 미리 만나보세요.`)
  //   about.images      → .wide_img 배치도
  //
  // 객실 목록(.room_list)은 customFields.roomtypes[] 가 소스라 블록을 배정하지 않는다.
  // `FOR` 줄(`당신의 {숙소명}`)은 원본 CSS 가 이 페이지에서 숨기는 자리라 하드코딩이다.
  //
  // ⚠️ `about.description` 은 쓰지 않는다 — 배치도 옆에 글을 놓을 자리가 없다.
  // ⚠️ main 의 `about[]` 은 배열이지만 여기 `about` 은 **단일 객체**다.
  LayoutMapMapper.prototype.getSection = function () {
    var page = this.getPages().layoutMap;
    return (page && page.sections && page.sections[0]) || null;
  };

  LayoutMapMapper.prototype.mapPage = function () {
    // enabled=false (또는 섹션 자체가 없음) → 404 리다이렉트.
    // 헤더의 '미리보기' li 숨김과 대메뉴 `객실보기` 이동처(첫 객실 상세)도
    // header-footer-mapper 가 같은 기준(isLayoutMapEnabled)으로 정한다.
    if (!this.isLayoutMapEnabled()) {
      window.location.href = '404.html';
      return;
    }

    this.mapPropertyNames();
    this.mapHero();
    this.mapIntro();
    this.renderRoomSlides('[data-layoutmap-room-slides]');
    this.mapLayoutImages();

    if (typeof window.initLayoutMap === 'function') window.initLayoutMap();
  };

  LayoutMapMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 값이 없으면 요소째 숨긴다. 빈 <p> 를 남기면 원본 margin 때문에 빈 줄이 생긴다.
  LayoutMapMapper.prototype.setCopySlot = function (selector, value, asHtml) {
    var self = this;
    document.querySelectorAll(selector).forEach(function (el) {
      if (!value) {
        el.textContent = '';
        el.style.display = 'none';
        return;
      }
      el.style.display = '';
      if (asHtml) el.innerHTML = self.nl2br(value);
      else el.textContent = value;
    });
  };

  // 객실 썸네일 중 첫 번째로 찾은 URL (히어로 배경 폴백용)
  LayoutMapMapper.prototype.firstRoomThumbUrl = function () {
    var roomtypes = this.getRoomtypes();
    for (var i = 0; i < roomtypes.length; i++) {
      var url = this.getRoomThumbUrl(roomtypes[i]);
      if (url) return url;
    }
    return '';
  };

  // MAPPER: hero.images / hero.title → .visual 슬라이더
  //
  // 원본은 객실 사진 2장이 fade 로 돈다. 이 페이지는 객실 미리보기라
  // 객실 썸네일이 property 외경보다 앞선다.
  LayoutMapMapper.prototype.HERO_FALLBACK_TITLE = '우리가 머무를 그 곳';

  LayoutMapMapper.prototype.mapHero = function () {
    var self = this;
    var hero = (this.getSection() || {}).hero || {};

    setAllText('[data-layoutmap-hero-title]', this.firstText(hero.title, this.HERO_FALLBACK_TITLE));

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    // 히어로 사진이 없으면 객실 썸네일 → property 외경 순으로 한 장 빌린다
    if (!images.length) {
      var url =
        this.firstRoomThumbUrl() || (this.pickPropertyImage(['exterior', 'thumbnail']) || {}).url;
      if (url) images = [{ url: url }];
    }

    var wrapper = document.querySelector('[data-layoutmap-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '객실 이미지');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, '객실 이미지');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: hero.description / about.title → 제목 3줄
  //
  // 원본 제목은 title_box 3개다 (문구는 두 원본이 숙소명만 빼고 같다).
  //   FOR          / 당신의 {숙소명}                  ← .sub2_1 에서 CSS 가 숨긴다
  //   ROOM PREVIEW / 당신을 위한 아름다운 객실입니다.  ← 실제로 보이는 줄
  //   PREVIEW      / {숙소명}의 객실을 미리 만나보세요. ← 배치도 위
  LayoutMapMapper.prototype.mapIntro = function () {
    var section = this.getSection() || {};
    var hero = section.hero || {};
    var about = section.about || {};
    var name = this.getPropertyName();

    this.setCopySlot('[data-layoutmap-room-title]', name ? '당신의 ' + name : '');
    this.setCopySlot(
      '[data-layoutmap-room-description]',
      this.firstText(hero.description, '당신을 위한 아름다운 객실입니다.')
    );
    this.setCopySlot(
      '[data-layoutmap-layout-title]',
      this.firstText(about.title, name ? name + '의 객실을 미리 만나보세요.' : '')
    );
  };

  // MAPPER: about.images → .wide_img 배치도
  //
  // 원본은 배치도 이미지가 한 장이지만(`<img src="room/layout.webp">`) 숙소에 따라
  // 동/층별로 여러 장을 올린다. isSelected 순서대로 **전부** 세로로 쌓는다.
  //
  // ⚠️ 이미지가 없어도 영역을 유지하고 placeholder 를 세운다.
  //    배치도는 이 페이지 이름이 가리키는 본 목적이라, 비었다고 숨기면
  //    객실 목록만 남아 layout-map 이 아니게 된다.
  //    (room.html 의 평면도는 부가 정보라 반대로 영역째 숨긴다)
  //
  // ⚠️ 원본 CSS 에 `.wide_img` 규칙이 한 줄도 없다. `.inner` 의 좌우 50px 여백과
  //    `reset.css` 의 `img{max-width:100%}` 로만 선다.
  LayoutMapMapper.prototype.mapLayoutImages = function () {
    var self = this;
    var section = this.getSection() || {};
    var about = section.about || {};
    var images = this.getSelectedImages(about.images || []).filter(function (img) {
      return img && img.url;
    });

    var host = document.querySelector('[data-layoutmap-images]');
    if (!host) return;
    host.innerHTML = '';

    if (!images.length) {
      ImageHelpers.applyBackgroundPlaceholder(host, '배치도');
      host.style.minHeight = '320px';
      return;
    }
    host.classList.remove('empty-image-placeholder');
    host.style.backgroundImage = '';
    host.style.minHeight = '';

    var name = this.getPropertyName();
    images.forEach(function (image) {
      var img = document.createElement('img');
      var label = self.cleanText(image.description) || (name ? name + ' 배치도' : '배치도');
      // URL 이 죽어 있으면(크롤링 당시 경로가 사라진 숙소가 있다) placeholder 로 떨어뜨린다
      ImageHelpers.setImage(img, image.url, label);
      host.appendChild(img);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new LayoutMapMapper().initialize();
  });

  global.LayoutMapMapper = LayoutMapMapper;
})(window);
