(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function NearbyAttractionsMapper() {
    BaseDataMapper.call(this);
  }
  NearbyAttractionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  NearbyAttractionsMapper.prototype.constructor = NearbyAttractionsMapper;

  // 섹션 배정 — pages.nearbyAttractions.sections[0]
  //
  //   hero.images      → .visual 슬라이드 (원본은 `travel/top.webp` 한 장)
  //   hero.title       → 히어로 한 줄 + .title_box h3 (원본이 같은 문구를 둘 다 쓴다)
  //   about[]          → .bnr_list — **한 항목이 여행지 하나**
  //
  // ⚠️ 여기 `about` 은 **배열**이다. `layoutMap` / `reservation` 의 `about` 은 단일
  //    객체라 헷갈리기 쉽다 (`main` 의 `about` 만 여기와 같은 배열이다).
  // ⚠️ `property.nearbyAttractions[]` 는 **문자열 배열**(이름만)이다. `about[]` 이
  //    비었을 때만 이름 카드로 폴백한다.
  NearbyAttractionsMapper.prototype.HERO_FALLBACK_TITLE = '너와 함께 떠나는 여행지';
  NearbyAttractionsMapper.prototype.LABEL_PREFIX = 'Tour';

  NearbyAttractionsMapper.prototype.getSection = function () {
    var page = this.getPages().nearbyAttractions;
    return (page && page.sections && page.sections[0]) || null;
  };

  NearbyAttractionsMapper.prototype.mapPage = function () {
    var section = this.getSection();

    // enabled=false (또는 섹션 자체가 없음) → 404 리다이렉트.
    // 헤더의 여행 메뉴도 header-footer-mapper 가 같은 기준으로 숨긴다.
    if (!section || section.enabled === false) {
      window.location.href = '404.html';
      return;
    }

    this.mapPropertyNames();
    this.mapHero();
    this.mapList();

    if (typeof window.initNearby === 'function') window.initNearby();
  };

  NearbyAttractionsMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // MAPPER: hero.images / hero.title → .visual + .title_box h3
  //
  // 원본은 히어로 한 줄과 `.title_box h3` 에 **같은 문구**를 쓴다(`너와 함께 떠나는 여행지`).
  // `.title_box p` 의 `TOUR` 라벨만 HTML 에 고정이다.
  NearbyAttractionsMapper.prototype.mapHero = function () {
    var self = this;
    var hero = (this.getSection() || {}).hero || {};
    var title = this.firstText(hero.title, this.HERO_FALLBACK_TITLE);

    setAllText('[data-nearby-hero-title]', title);
    setAllText('[data-nearby-title]', this.firstText(hero.description, title));

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    // 히어로 사진이 없으면 여행지 사진 → 숙소 주변 전경 순으로 빌린다
    if (!images.length) {
      this.getBlocks().forEach(function (block) {
        images = images.concat(
          self.getSelectedImages((block && block.images) || []).filter(function (img) {
            return img && img.url;
          })
        );
      });
      images = images.slice(0, 1);
    }
    if (!images.length) {
      images = this.getPropertyImagesByCategory('surrounding')
        .concat(this.getPropertyImagesByCategory('exterior'))
        .filter(function (img) {
          return img && img.url;
        })
        .slice(0, 1);
    }

    var wrapper = document.querySelector('[data-nearby-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'TOUR');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, 'TOUR');
      wrapper.appendChild(slide);
    });
  };

  // 여행지 항목 목록. `about[]` 이 소스이고, 비면 `property.nearbyAttractions[]`
  // (문자열 배열)을 이름만 있는 항목으로 바꿔 쓴다.
  NearbyAttractionsMapper.prototype.getBlocks = function () {
    var about = (this.getSection() || {}).about;
    if (Array.isArray(about) && about.length) return about;
    if (about && !Array.isArray(about)) return [about];

    var names = this.getProperty().nearbyAttractions || [];
    return names
      .map(function (n) {
        return typeof n === 'string' ? { title: n } : n;
      })
      .filter(function (b) {
        return b && (b.title || b.name);
      });
  };

  // MAPPER: about[] → .bnr_list
  //
  // 항목 하나는 `사진 + h5(Tour1 / #여행지명) + 본문` 이다.
  //
  // ⚠️ 라벨 `Tour1`, `Tour2` … 는 **원본이 직접 번호를 매긴 것**이다(두 원본 동일).
  //    여행지에는 영문명 필드가 없어 번호가 유일한 라벨이다.
  //    0 을 채우지 않는다 — 원본이 `Tour1` 이지 `Tour01` 이 아니다.
  // ⚠️ 본문 마지막 줄이 `위치` 로 시작하면 `<span>` 으로 감싼다. 원본이 그 줄만
  //    `.bnr_list li .txt p span`(14px / display:block)으로 작게 떨어뜨린다.
  NearbyAttractionsMapper.prototype.LOCATION_PREFIX = '위치';

  NearbyAttractionsMapper.prototype.appendBody = function (txt, body) {
    var lines = body.split('\n').filter(function (line) {
      return line.trim();
    });
    if (!lines.length) return;

    var last = lines[lines.length - 1].trim();
    var hasLocation = last.indexOf(this.LOCATION_PREFIX) === 0;
    if (hasLocation) lines.pop();

    var p = document.createElement('p');
    p.innerHTML = this.nl2br(lines.join('\n'));
    if (hasLocation) {
      var span = document.createElement('span');
      span.textContent = last;
      p.appendChild(span);
    }
    txt.appendChild(p);
  };

  NearbyAttractionsMapper.prototype.mapList = function () {
    var self = this;
    var blocks = this.getBlocks();
    var host = document.querySelector('[data-nearby-list]');
    if (!host) return;

    host.innerHTML = '';
    if (!blocks.length) {
      host.style.display = 'none';
      return;
    }
    host.style.display = '';

    blocks.forEach(function (block, index) {
      var name = self.cleanText(block.title || block.name);
      if (!name) return;

      var li = document.createElement('li');

      var imgBox = document.createElement('div');
      imgBox.className = 'img';
      self.setBackground(imgBox, self.getFirstSelectedImage(block.images || []), name);

      var txt = document.createElement('div');
      txt.className = 'txt';

      var h5 = document.createElement('h5');
      var span = document.createElement('span');
      span.textContent = self.LABEL_PREFIX + (index + 1);
      h5.appendChild(span);
      h5.appendChild(document.createTextNode('#' + name));
      txt.appendChild(h5);

      // 본문이 없으면 <p> 를 만들지 않는다 — `margin-top:1.5625em` 만큼 빈 칸이 생긴다
      var body = self.cleanText(block.description);
      if (body) self.appendBody(txt, body);

      li.appendChild(imgBox);
      li.appendChild(txt);
      host.appendChild(li);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new NearbyAttractionsMapper().initialize();
  });

  global.NearbyAttractionsMapper = NearbyAttractionsMapper;
})(window);
