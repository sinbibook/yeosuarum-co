(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function IndexMapper() {
    BaseDataMapper.call(this);
  }
  IndexMapper.prototype = Object.create(BaseDataMapper.prototype);
  IndexMapper.prototype.constructor = IndexMapper;

  IndexMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapIntroVideo();
    this.mapHero();
    this.mapEssence();
    this.mapRooms();
    this.mapGallery();
    this.mapClosing();

    if (typeof window.initIndexSwipers === 'function') window.initIndexSwipers();
  };

  // 섹션 배정 — pages.index.sections[0] 의 블록 5개를 전부 쓴다.
  //
  //   hero.images       → .visual              (풀높이 fade 슬라이더)
  //   hero.title        → .visual 가운데 한 줄
  //   hero.description  → .main_txt.section02  (히어로 바로 아래 문구 밴드)
  //   essence           → .main_room           (객실 미리보기 제목 2줄)
  //   gallery           → .main_insta          (제목 2줄 — 원본에 본문이 없다)
  //   closing           → .main_txt.section04  (마지막 문구 밴드)
  //
  //   signature.videos  → .vimeoWrap           (인트로 영상 밴드 — mediaType==='video' 일 때만)
  //
  // ⚠️ `signature` 의 title/description/images 는 쓰지 않는다. 원래 `.main_room` 이 이 블록을
  //    받았지만, 그 자리는 특색이 아니라 **객실 미리보기**라 핵심 메시지(`essence`)를 받는 것이 맞다.
  //    비어 있던 이 블록의 videos/mediaType 만 인트로 영상에 쓴다 (template-G 와 같은 방식).
  IndexMapper.prototype.getSection = function () {
    var page = this.getPages().index;
    return (page && page.sections && page.sections[0]) || {};
  };

  // MAPPER: signature.videos[0] → .vimeoWrap 인트로 영상 밴드 (히어로 위)
  // mediaType 이 'video' 일 때만 연다. 영상이 없으면 .vimeoWrap 째 숨긴다 —
  // <video> 만 비우면 브라우저가 빈 플레이어(컨트롤 바)를 그려 히어로 위에 검은 띠가 남는다.
  IndexMapper.prototype.mapIntroVideo = function () {
    var signature = this.getSection().signature || {};
    var url =
      signature.mediaType === 'video' ? this.getFirstSelectedImage(signature.videos || []) : '';

    document.querySelectorAll('[data-index-hero-video-wrap]').forEach(function (wrap) {
      wrap.style.display = url ? '' : 'none';
    });
    document.querySelectorAll('[data-index-hero-video]').forEach(function (video) {
      if (!url) {
        video.removeAttribute('src');
        return;
      }
      // 같은 URL 을 다시 넣으면 재생이 처음으로 돌아간다 (미리보기 재매핑 시)
      if (video.getAttribute('src') !== url) video.src = url;
    });
  };

  IndexMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 블록의 isSelected 이미지 목록
  IndexMapper.prototype.blockImages = function (key) {
    var block = this.getSection()[key] || {};
    return this.getSelectedImages(block.images || []);
  };

  // 값이 없으면 요소째 숨긴다. 빈 <p> 를 남기면 원본 padding(4.66em) 때문에
  // 문구 없는 빈 띠가 화면 한가운데에 들어간다.
  IndexMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: hero → .visual
  //
  // 원본 히어로 문구는 한 줄짜리 감성 카피다("당신을 위한 쉼표 하나,").
  // 업주가 입력하지 않으면 숙소명으로 떨어뜨린다.
  //
  // ⚠️ 비어도 요소를 숨기지 않는다. .visual_txt 는 화면 정중앙 고정이라
  //    줄이 사라져도 레이아웃이 흔들리지 않고, 히어로가 문구 없이 사진만
  //    남는 것이 원본에서도 정상 상태다.
  IndexMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var images = this.blockImages('hero');

    document.querySelectorAll('[data-index-hero-title]').forEach(function (el) {
      el.innerHTML = self.nl2br(self.firstText(hero.title, self.getPropertyName()));
    });

    var wrapper = document.querySelector('[data-index-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    // hero 블록이 비면 숙소 대표 사진으로 폴백한다. 히어로가 통째로
    // 빈 화면이 되는 것보다 낫다.
    var urls = images
      .map(function (img) {
        return img.url;
      })
      .filter(Boolean);

    if (!urls.length) {
      urls = this.getPropertyImagesByCategory('thumbnail')
        .concat(this.getPropertyImagesByCategory('exterior'))
        .map(function (img) {
          return img.url;
        })
        .filter(Boolean);
    }

    // 원본 슬라이드는 내용 없는 배경 <div> 다. 한 장도 없으면
    // 매핑 위치 안내용 placeholder 슬라이드를 한 장 세운다.
    if (!urls.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'Hero Image');
      wrapper.appendChild(empty);
      return;
    }

    urls.forEach(function (url) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, url, 'Hero Image');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: hero.description → .main_txt.section02 (히어로 바로 아래 문구 밴드)
  //
  // 원본은 `바다를 바라보는, 너를 바라보는 나...` 같은 한 줄이다.
  // ⚠️ **폴백이 없다.** 히어로 설명을 비워 두면 이 밴드는 통째로 사라진다
  //    (`setCopySlot` 이 값이 없으면 요소를 숨긴다).
  IndexMapper.prototype.mapEssence = function () {
    var hero = this.getSection().hero || {};
    this.setCopySlot('[data-index-essence-title]', this.cleanText(hero.description), true);
  };

  // MAPPER: essence + customFields.roomtypes[] → .main_room
  //
  // 제목은 title_box 2개다.
  //   FOR          / 당신의 {숙소명}
  //   ROOM PREVIEW / {객실 소개 한 줄}
  // 둘째 줄은 원본 CSS 에서 PC 기준 display:none 이지만 마크업은 남겨 둔다.
  //
  // ⚠️ 이 자리는 **객실 미리보기**다. 특색(`signature`)이 아니라 핵심 메시지(`essence`)를
  //    받는다. 값이 비면 원본 문구(`당신의 {숙소명}` / `당신을 위한 아름다운 객실입니다.`)로
  //    떨어진다 — 히어로 아래 밴드와 달리 여기는 비면 제목 없는 목록이 되므로 폴백을 둔다.
  IndexMapper.prototype.mapRooms = function () {
    var essence = this.getSection().essence || {};
    var name = this.getPropertyName();

    this.setCopySlot(
      '[data-index-room-title]',
      this.firstText(essence.title, name ? '당신의 ' + name : '')
    );
    this.setCopySlot(
      '[data-index-room-description]',
      this.firstText(essence.description, '당신을 위한 아름다운 객실입니다.')
    );

    this.renderRoomSlides('[data-index-room-list]');
  };

  // MAPPER: gallery → .main_insta (제목 2줄)
  //
  // ⚠️ 원본은 이 구간에 본문이 없다. 제목 2줄 + 위아래 160px 여백이 전부다.
  //    인스타 임베드도 아니다(두 사이트 어디에도 위젯 스크립트가 없다).
  //    따라서 `gallery.images` 는 index 에서 쓰지 않는다.
  //
  // 원본 문구는 `FROM {영문 숙소명}` / `나의 {숙소명}` 이다.
  // 둘 다 비면 제목 없는 빈 띠만 남으므로 섹션째 숨긴다.
  IndexMapper.prototype.mapGallery = function () {
    var gallery = this.getSection().gallery || {};
    var name = this.getPropertyName();
    var nameEn = this.getPropertyNameEn();

    var label = nameEn ? 'FROM ' + nameEn.toUpperCase() : '';
    var title = this.firstText(gallery.title, name ? '나의 ' + name : '');

    this.setCopySlot('[data-index-gallery-label]', label);
    this.setCopySlot('[data-index-gallery-title]', title);

    document.querySelectorAll('[data-index-gallery-section]').forEach(function (el) {
      el.style.display = label || title ? '' : 'none';
    });
  };

  // MAPPER: closing → .main_txt.section04 (마지막 문구 밴드)
  IndexMapper.prototype.mapClosing = function () {
    var closing = this.getSection().closing || {};
    this.setCopySlot(
      '[data-index-closing-title]',
      this.firstText(closing.description, closing.title),
      true
    );
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new IndexMapper().initialize();
  });

  global.IndexMapper = IndexMapper;
})(window);
