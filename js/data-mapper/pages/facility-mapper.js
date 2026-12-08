(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function FacilityMapper() {
    BaseDataMapper.call(this);
  }
  FacilityMapper.prototype = Object.create(BaseDataMapper.prototype);
  FacilityMapper.prototype.constructor = FacilityMapper;

  // 내용을 전부 `property.facilities[]` 에서 읽는다.
  // `pages.facility` 의 hero / about / experience 블록은 쓰지 않는다.
  //
  // ⚠️ **원본에는 시설 상세가 없다.** 원본 `special.html` 은 시설 전부를 한 페이지에
  //    나열하는 목록 한 장이다(어떤 쿼리를 붙여도 같은 본문, `special1~9.html` 은 404).
  //    우리 데이터는 시설마다 사진 여러 장 + 설명 + 이용안내를 들고 있어 목록 한 장에
  //    담기지 않으므로, `?id=` 상세 + 그 아래 나머지 목록으로 바꿨다.
  //
  //   facilities[i].images      → .visual 슬라이드
  //   facilities[i].nameEn/name → .title_box (영문 라벨 / 제목)
  //   facilities[i].description → .special_txt (+ usageGuide)
  //   facilities[] 전체        → .bnr_list
  FacilityMapper.prototype.HERO_FALLBACK_TITLE = '너와 나를 위한 특별함';
  FacilityMapper.prototype.LIST_TITLE = '당신을 위해 준비한 특별함';
  // 영문 라벨 폴백 — `SPECIAL01`, `SPECIAL02` …
  //
  // ⚠️ `nameEn` 은 원본 `h5 > span` 에만 있는 값이라 **대부분 비어 있다.** 크롤러가
  //    이름으로 매칭해 숙소관리 DB 시설에 사진·설명을 붙이는 방식이면 영문명은
  //    따라오지 않는다. 그래서 폴백이 사실상 기본값이다.
  // ⚠️ 전부 `SPECIAL` 로 두면 목록에서 같은 라벨이 N번 반복돼 라벨이 정보를 잃는다.
  //    **표시 순서 번호**를 붙여 목록과 상세가 같은 번호로 이어지게 한다.
  FacilityMapper.prototype.LABEL_PREFIX = 'SPECIAL';

  FacilityMapper.prototype.facilityLabel = function (facility, index) {
    var nameEn = this.cleanText(facility && facility.nameEn);
    if (nameEn) return nameEn;
    var n = index + 1;
    return this.LABEL_PREFIX + (n < 10 ? '0' + n : String(n));
  };

  // displayOrder 로 정렬된 목록에서의 위치. 라벨 번호가 목록과 상세에서 같아야 한다.
  FacilityMapper.prototype.indexOfFacility = function (facility) {
    var id = facility && facility.id;
    var list = this.getFacilities();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return i;
    }
    return 0;
  };

  // ?id= 가 없거나 못 찾으면 첫 시설로 떨어진다 (room.html 의 ?room_id= 와 같은 규칙).
  FacilityMapper.prototype.getCurrent = function () {
    var facilities = this.getFacilities();
    if (!facilities.length) return null;

    var id = new URLSearchParams(window.location.search).get('id');
    if (id) {
      for (var i = 0; i < facilities.length; i++) {
        if (String(facilities[i].id) === String(id)) return facilities[i];
      }
    }
    return facilities[0];
  };

  FacilityMapper.prototype.mapPage = function () {
    var current = this.getCurrent();

    // 시설이 하나도 없으면 보여 줄 것이 없다. 헤더도 SPECIAL 메뉴째 숨기므로
    // 직접 주소를 친 경우만 여기에 온다.
    // 백오피스 preview 에서는 리다이렉트하지 않는다 — 편집자가 시설을 등록하는
    // 중에도 화면이 유지돼야 한다.
    if (!current) {
      if (!this.isPreviewMode()) {
        window.location.href = '404.html';
        return;
      }
    }

    this.mapPropertyNames();
    this.mapHero(current);
    this.mapDetail(current);
    this.mapList(current);

    if (typeof window.initFacility === 'function') window.initFacility();
  };

  FacilityMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 값이 없으면 요소째 숨긴다. 빈 블록을 남기면 원본 여백만큼 빈 칸이 생긴다.
  FacilityMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  FacilityMapper.prototype.facilityImages = function (facility) {
    return this.getSelectedImages((facility && facility.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  // MAPPER: facilities[i].images → .visual 슬라이드
  //
  // 상세이므로 **현재 시설의 사진**을 돌린다. 사진이 없으면 다른 시설 사진을 모아
  // 쓰고, 그래도 없으면 숙소 외경이다 — 히어로가 비면 페이지 상단이 통째로 빈다.
  FacilityMapper.prototype.mapHero = function (current) {
    var self = this;

    setAllText('[data-facility-hero-title]', this.HERO_FALLBACK_TITLE);

    var images = this.facilityImages(current);
    if (!images.length) {
      this.getFacilities().forEach(function (f) {
        images = images.concat(self.facilityImages(f));
      });
    }
    if (!images.length) {
      images = this.getPropertyImagesByCategory('exterior')
        .concat(this.getPropertyImagesByCategory('commonArea'))
        .filter(function (img) {
          return img && img.url;
        });
    }

    var wrapper = document.querySelector('[data-facility-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'SPECIAL');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, 'SPECIAL');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: facilities[i] → .title_box + .special_txt
  //
  // 원본 서브 타이틀 규격(영문 라벨 + 한글 제목)을 쓴다. 영문명이 없으면 목록과 같은
  // 번호 라벨(`SPECIAL03`)로 떨어진다 — 목록에서 누른 번호가 상세에서도 이어진다.
  //
  // ⚠️ 목록의 `h5` 는 `#오션뷰` 처럼 `#` 를 붙이지만 여기 `h3` 에는 붙이지 않는다.
  //    `#` 는 카드의 태그 표기이고, `.title_box h3` 은 이 스킨에서 문장을 담는 자리다.
  FacilityMapper.prototype.mapDetail = function (current) {
    var name = this.cleanText(current && current.name);
    var nameEn = this.cleanText(current && current.nameEn);

    setAllText('[data-facility-label]', this.facilityLabel(current, this.indexOfFacility(current)));
    // 한글명이 없으면 영문명을 제목 자리에 올린다(빈 제목 방지)
    setAllText('[data-facility-name]', name || nameEn);

    // 이용안내가 따로 있으면 한 줄 띄고 잇는다
    var body = this.cleanText(current && current.description);
    var guide = this.cleanText(current && current.usageGuide);
    if (guide) body = body ? body + '\n\n' + guide : guide;

    this.setCopySlot('[data-facility-description]', body, true);
  };

  // MAPPER: facilities[] 전체 → .bnr_list
  //
  // **현재 보고 있는 시설도 포함해 전부** 나열한다. 원본 목록 그대로이고,
  // 여기서 다른 시설로 바로 건너뛴다. 현재 항목의 li 에는 `on` 을 붙여 둔다
  // (원본에 대응 스타일은 없다 — 나중에 표시가 필요해지면 쓸 자리다).
  // 시설이 하나도 없으면 제목까지 블록째 숨긴다.
  //
  // 순서는 `getFacilities()` 의 displayOrder 정렬 그대로다 (헤더 서브메뉴와 같은 순서).
  //
  // ⚠️ 원본 h5 는 `<span>영문명</span>#한글명` 이다. 한글명 앞의 `#` 는 두 원본이 같다.
  //    `nameEn` 이 비면 `SPECIAL01` 같은 번호 라벨이 대신 들어간다 — span 을 비우면
  //    `margin-bottom:1.83em` 만큼 제목이 아래로 밀려 칸마다 높이가 달라진다.
  FacilityMapper.prototype.mapList = function (current) {
    var self = this;
    var currentId = current && current.id;
    var facilities = this.getFacilities();

    var block = document.querySelector('[data-facility-list-block]');
    var host = document.querySelector('[data-facility-list]');

    if (!facilities.length) {
      if (block) block.style.display = 'none';
      if (host) host.innerHTML = '';
      return;
    }
    if (block) block.style.display = '';
    setAllText('[data-facility-list-title]', this.LIST_TITLE);
    if (!host) return;

    host.innerHTML = '';
    facilities.forEach(function (f, index) {
      var name = self.cleanText(f.name);
      var nameEn = self.cleanText(f.nameEn);
      if (!name && !nameEn) return;

      var li = document.createElement('li');
      if (String(f.id) === String(currentId)) li.className = 'on';

      // 카드 전체가 그 시설 상세로 가는 링크다
      var link = document.createElement('a');
      link.href = './facility.html?id=' + f.id;
      link.title = name || nameEn;

      var imgBox = document.createElement('div');
      imgBox.className = 'img';
      self.setBackground(imgBox, self.getFirstSelectedImage(f.images || []), name || '부대시설');

      var txt = document.createElement('div');
      txt.className = 'txt';

      var h5 = document.createElement('h5');
      var span = document.createElement('span');
      span.textContent = self.facilityLabel(f, index);
      h5.appendChild(span);
      h5.appendChild(document.createTextNode(name ? '#' + name : nameEn));
      txt.appendChild(h5);

      // 본문이 없으면 <p> 를 만들지 않는다 — `margin-top:1.5625em` 만큼 빈 칸이 생긴다
      var body = self.firstText(f.description, f.usageGuide);
      if (body) {
        var p = document.createElement('p');
        p.innerHTML = self.nl2br(body);
        txt.appendChild(p);
      }

      link.appendChild(imgBox);
      link.appendChild(txt);
      li.appendChild(link);
      host.appendChild(li);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new FacilityMapper().initialize();
  });

  global.FacilityMapper = FacilityMapper;
})(window);
