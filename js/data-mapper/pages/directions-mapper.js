(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function DirectionsMapper() {
    BaseDataMapper.call(this);
  }
  DirectionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  DirectionsMapper.prototype.constructor = DirectionsMapper;

  // 섹션 배정 — pages.directions.sections[0] 에는 `hero` 와 `notice` 둘뿐이다.
  //
  //   hero.images  → .visual 슬라이드
  //   hero.title   → 히어로 한 줄 + .title_box h3 (원본 서브 페이지가 같은 문구를 둘 다 쓴다)
  //   notice       → .info_box 의 **두 번째** dl (대중교통)
  //
  // 첫 번째 dl(`자가용 이용시`)은 property.address 로 만든다. 지도 좌표도 property 에서 온다.
  //
  // ⚠️ 이 페이지는 **원본에 대응물이 없다.** 문구 폴백도 베껴 올 원문이 없어
  //    다른 템플릿과 같은 중립 문형을 쓴다.
  DirectionsMapper.prototype.getSection = function () {
    var page = this.getPages().directions;
    return (page && page.sections && page.sections[0]) || {};
  };

  DirectionsMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapAddress();
    this.mapInfo();
    this.mapKakaoMap();

    if (typeof window.initDirections === 'function') window.initDirections();
  };

  DirectionsMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 값이 없으면 요소째 숨긴다. 빈 <p> 를 남기면 원본 margin 때문에 빈 줄이 생긴다.
  DirectionsMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: hero.title / hero.images → 히어로 + .title_box h3
  //
  // 원본 서브 페이지(`travel.html`)는 히어로 한 줄과 `.title_box h3` 에 **같은 문구**를
  // 쓴다. 그 패턴을 따른다 — `.title_box p` 의 영문 라벨(LOCATION)만 HTML 에 고정이다.
  DirectionsMapper.prototype.HERO_FALLBACK_TITLE = '오시는 길';

  DirectionsMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var title = this.firstText(hero.title, this.HERO_FALLBACK_TITLE);

    setAllText('[data-directions-hero-title]', title);
    setAllText('[data-directions-title]', title);

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    // 히어로 사진이 없으면 주변 전경 → 외경 → 썸네일 순으로 한 장 빌린다
    if (!images.length) {
      var picked = this.pickPropertyImage(['surrounding', 'exterior', 'thumbnail']);
      if (picked && picked.url) images = [picked];
    }

    var wrapper = document.querySelector('[data-directions-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'LOCATION');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, 'LOCATION');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: property.address → 지도 아래 주소 한 줄
  DirectionsMapper.prototype.mapAddress = function () {
    this.setCopySlot('[data-directions-address]', this.cleanText(this.getProperty().address));
  };

  // ── 교통 안내 ────────────────────────────────────────────
  // `.info_box` 는 원본 `reservation.html` 의 2단 dl 배치다.
  //
  //   자가용 이용시   — 네비 안내 + 도로명 주소
  //   대중교통 이용시 — notice 블록 (백오피스 입력)
  //
  // notice 는 `{ title, description }` 하나뿐이라 뒤 쌍만 채운다.
  // 내용이 없는 dl 은 아예 만들지 않는다 — dt 만 남으면 빈 항목이 된다.
  DirectionsMapper.prototype.CAR_TITLE = '자가용 이용시';
  DirectionsMapper.prototype.CAR_LEAD = '네비게이션에 주소를 검색해주세요.';
  DirectionsMapper.prototype.TRANSIT_TITLE = '대중교통 이용시';

  DirectionsMapper.prototype.mapInfo = function () {
    var self = this;
    var notice = this.getSection().notice || {};
    var address = this.cleanText(this.getProperty().address);

    var items = [];

    if (address) {
      items.push({
        title: this.CAR_TITLE,
        body: this.CAR_LEAD + '\n도로명 주소 : ' + address
      });
    }

    var transitBody = this.cleanText(notice.description);
    if (transitBody) {
      items.push({
        title: this.firstText(notice.title, this.TRANSIT_TITLE),
        body: transitBody
      });
    }

    document.querySelectorAll('[data-directions-info]').forEach(function (box) {
      box.innerHTML = '';
      if (!items.length) {
        box.style.display = 'none';
        return;
      }
      box.style.display = '';

      items.forEach(function (item) {
        var dl = document.createElement('dl');
        var dt = document.createElement('dt');
        dt.textContent = item.title;
        var dd = document.createElement('dd');
        dd.innerHTML = self.nl2br(item.body);
        dl.appendChild(dt);
        dl.appendChild(dd);
        box.appendChild(dl);
      });
    });
  };

  // ── 지도 ────────────────────────────────────────────────
  // 원본에 지도가 없어 참고할 마크업이 없다. `property.latitude/longitude` 로
  // 그리는 Kakao Maps SDK(js/kakao-maps-sdk.js)를 쓴다.
  //
  // preview 는 데이터가 바뀔 때마다 매핑을 다시 돌린다. 그때마다 new Map() 을
  // 만들면 인스턴스가 쌓이므로, 이미 있으면 중심만 옮긴다.
  DirectionsMapper.prototype.mapKakaoMap = function () {
    var self = this;
    var container = document.getElementById('kakao-map');
    if (!container) return;

    var prop = this.getProperty();
    var lat = Number(prop.latitude);
    var lng = Number(prop.longitude);

    // 좌표가 없어도 영역은 유지한다. 안을 비우면 테두리만 남은 빈 띠가 되어
    // 페이지가 무너진 것처럼 보인다.
    if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
      ImageHelpers.applyBackgroundPlaceholder(container, '지도');
      return;
    }
    container.classList.remove('empty-image-placeholder');
    container.style.backgroundImage = '';

    function createMap() {
      try {
        var position = new kakao.maps.LatLng(lat, lng);

        if (self._kakaoMap) {
          self._kakaoMap.setCenter(position);
          self._kakaoMap.relayout();
          if (self._kakaoMarker) self._kakaoMarker.setPosition(position);
          return;
        }

        self._kakaoMap = new kakao.maps.Map(container, { center: position, level: 4 });
        self._kakaoMarker = new kakao.maps.Marker({ position: position });
        self._kakaoMarker.setMap(self._kakaoMap);

        // 지도가 숨겨진 상태로 생성되면 크기를 0 으로 잡는다. 노출 후 다시 계산한다.
        window.addEventListener('resize', function () {
          if (!self._kakaoMap) return;
          self._kakaoMap.relayout();
          self._kakaoMap.setCenter(position);
        });
      } catch (e) {
        console.error('[directions] kakao map init failed:', e);
      }
    }

    if (window.kakao && window.kakao.maps && window.kakao.maps.load) {
      window.kakao.maps.load(createMap);
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new DirectionsMapper().initialize();
  });

  global.DirectionsMapper = DirectionsMapper;
})(window);
