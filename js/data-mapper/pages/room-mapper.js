(function (global) {
  'use strict';

  // 1평 = 3.305785㎡
  var SQM_PER_PYEONG = 3.305785;

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function RoomMapper() {
    BaseDataMapper.call(this);
  }
  RoomMapper.prototype = Object.create(BaseDataMapper.prototype);
  RoomMapper.prototype.constructor = RoomMapper;

  // 섹션 배정 — pages.room[] 은 객실별 배열이다 (id 로 찾는다).
  //
  //   hero.title       → 히어로 한 줄 (`우리가 머무를 그 곳, {객실명}`)
  //   hero.images      → .main_visual 슬라이드
  //   hero.description → .sub_txt (원본 고정 문구)
  //   gallery.images   → .room_bnr 앞 2장 + .about_img_sld 나머지
  //
  // 평면도는 섹션이 아니라 이미지 카테고리(`floor_plan`)에서 온다 — 있을 때만 노출.
  //
  // 객실명 / 구조 / 인원 / 평형 / 집기품목은 전부 roomtypes[] + rooms[] 에서 온다.
  //
  // ⚠️ 객실 목록의 단일 소스는 customFields.roomtypes 다. 최상위 rooms[] 는
  //    같은 id 매칭으로 **상세값을 조회할 때만** 쓴다.
  RoomMapper.prototype.getRoomId = function () {
    var params = new URLSearchParams(window.location.search);
    return params.get('room_id') || params.get('roomId') || '';
  };

  // 현재 객실. room_id 가 없거나 못 찾으면 첫 번째 객실로 떨어진다.
  RoomMapper.prototype.getCurrentRoomtype = function () {
    var roomtypes = this.getRoomtypes();
    if (!roomtypes.length) return null;

    var id = this.getRoomId();
    if (id) {
      for (var i = 0; i < roomtypes.length; i++) {
        if (String(roomtypes[i].id) === String(id)) return roomtypes[i];
      }
    }
    return roomtypes[0];
  };

  RoomMapper.prototype.getSection = function (roomtype) {
    var pages = this.getPages().room;
    if (!Array.isArray(pages) || !roomtype) return {};
    for (var i = 0; i < pages.length; i++) {
      if (String(pages[i].id) === String(roomtype.id)) {
        return (pages[i].sections && pages[i].sections[0]) || {};
      }
    }
    return {};
  };

  RoomMapper.prototype.mapPage = function () {
    var roomtype = this.getCurrentRoomtype();

    this.mapPropertyNames();
    this.mapHeroSlides(roomtype);
    this.mapRoomHeading(roomtype);
    this.mapLead(roomtype);
    this.mapTable(roomtype);
    this.mapBnr(roomtype);
    this.mapFloorplan(roomtype);
    this.mapGallery(roomtype);
    this.mapRoomListIntro();
    this.renderRoomSlides('[data-room-list-slides]');

    if (typeof window.initRoom === 'function') window.initRoom();
  };

  RoomMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  RoomMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // 객실 사진 — 인테리어 우선, 없으면 썸네일.
  // 평면도는 섞이지 않는다 (getRoomtypeImages 가 category 로 거른다).
  RoomMapper.prototype.getRoomPhotos = function (roomtype) {
    var interiors = this.getRoomtypeImages(roomtype, 'roomtype_interior');
    var thumbs = this.getRoomtypeImages(roomtype, 'roomtype_thumbnail');
    var list = interiors.length ? interiors : thumbs;
    return list.filter(function (img) {
      return img && img.url;
    });
  };

  // MAPPER: hero.images / 객실 사진 → .main_visual 슬라이드 + 히어로 한 줄
  //
  // 문구는 목록 히어로(`우리가 머무를 그 곳`)에 객실명을 잇는다. 두 원본이 같다.
  // ⚠️ 객실명이 없으면 쉼표도 빼야 한다 — 대조본(milagro)이 객실명을 비워 둔 채
  //    `우리가 머무를 그 곳,` 로 쉼표만 남아 있다. 그 상태를 따라가지 않는다.
  RoomMapper.prototype.HERO_PREFIX = '우리가 머무를 그 곳';

  RoomMapper.prototype.mapHeroSlides = function (roomtype) {
    var self = this;
    var section = this.getSection(roomtype);
    var hero = section.hero || {};

    var name = this.getRoomtypeName(roomtype);
    setAllText(
      '[data-room-hero-title]',
      this.firstText(hero.title, name ? this.HERO_PREFIX + ', ' + name : this.HERO_PREFIX)
    );

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    if (!images.length) images = this.getRoomPhotos(roomtype);

    var wrapper = document.querySelector('[data-room-hero-slides]');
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

  // MAPPER: 객실명 + 구조 문자열 → .room_title / 표
  //
  // ⚠️ document.title 은 여기서 건드리지 않는다.
  //    HeaderFooterMapper.updateMetaTags() 가 homepage.seo.title 로 <title> 을 채우는데,
  //    preview-handler 는 페이지 매퍼 → 헤더푸터 매퍼 순으로 돌리고 standalone 은
  //    DOMContentLoaded / headerFooterLoaded 순서가 확정적이지 않다.
  //    여기서 객실명을 넣으면 실행 순서에 따라 제목이 오락가락한다.
  RoomMapper.prototype.mapRoomHeading = function (roomtype) {
    var room = this.findRoomById(roomtype && roomtype.id) || {};

    // 상세 페이지의 제목은 **객실명**이다. 그룹명이 아니다
    // (그룹명은 헤더 메뉴 / 미리보기 카드에서만 쓴다).
    var name = this.getRoomtypeName(roomtype);
    var structure = this.formatRoomStructure(room);

    setAllText('[data-room-name]', name);
    setAllText('[data-room-structure]', structure);

    // 제목은 `{객실명} {구조}` 한 줄이다 — 원본이 둘을 공백으로 잇는다
    setAllText('[data-room-heading]', [name, structure].filter(Boolean).join(' '));
  };

  // MAPPER: hero.description → .sub_txt
  // 원본은 두 사이트가 같은 고정 문구다.
  RoomMapper.prototype.LEAD_FALLBACK = '온전한 휴식을 위한 이 곳에서 당신을 기다립니다.';

  RoomMapper.prototype.mapLead = function (roomtype) {
    var hero = this.getSection(roomtype).hero || {};
    this.setCopySlot('[data-room-lead]', this.firstText(hero.description, this.LEAD_FALLBACK));
  };

  // MAPPER: rooms[] → 객실 정보 표 + 집기품목
  //
  // 원본 표는 `객실명 / 기준 / 최대 / 유형 / 평형` 5열이다.
  // 값이 없는 칸은 `-` 로 둔다 — 비우면 표의 행 높이가 무너진다.
  RoomMapper.prototype.mapTable = function (roomtype) {
    var room = this.findRoomById(roomtype && roomtype.id) || {};

    var base = Number(room.baseOccupancy);
    var max = Number(room.maxOccupancy);
    setAllText('[data-room-base-occupancy]', base ? String(base) : '-');
    setAllText('[data-room-max-occupancy]', max ? String(max) : '-');

    // 평형은 항상 `평` 으로 낸다. ㎡ 는 노출하지 않는다.
    // sizePyeong 이 없으면 size(㎡)에서 환산한다.
    //
    // ⚠️ base-mapper 의 toPyeong() 은 '4평' 같은 **문자열**을 돌려준다.
    //    여기서는 소수점 2자리(원본 표기 `4.00평`)로 맞춰야 해서 직접 환산한다.
    var pyeong = Number(room.sizePyeong);
    if (!pyeong && Number(room.size)) pyeong = Number(room.size) / SQM_PER_PYEONG;
    setAllText('[data-room-size]', pyeong ? pyeong.toFixed(2) + '평' : '-');

    // 집기품목. 배열이 비면 줄째 숨긴다 ("집기품목 :" 만 남는 빈 줄 방지)
    var amenities = (room.amenities || []).filter(function (a) {
      return a && String(a).trim();
    });
    document.querySelectorAll('[data-room-amenities]').forEach(function (ul) {
      ul.innerHTML = '';
      if (!amenities.length) {
        ul.style.display = 'none';
        return;
      }
      ul.style.display = '';
      var li = document.createElement('li');
      var strong = document.createElement('strong');
      strong.textContent = '집기품목';
      li.appendChild(strong);
      li.appendChild(document.createTextNode(' : ' + amenities.join(', ')));
      ul.appendChild(li);
    });
  };

  // ── 객실 사진 나누기 ─────────────────────────────────────
  // 원본은 `gallery` 자리를 두 곳으로 나눠 쓴다.
  //
  //   .room_bnr       2칸 (표 위)        — 원본 예외 없이 2장
  //   .about_img_sld  와이드 슬라이더    — 원본 2장, about 페이지와 같은 클래스
  //
  // 앞 2장을 `.room_bnr` 이 가져가고 나머지가 슬라이더로 간다.
  //
  // 크롤러가 원본 컷에 남긴 마커(room_bnr:N / room_gallery:N, base-mapper 참고)가 1순위다.
  // 마커가 없으면 종전처럼 gallery.images → 객실 사진을 앞에서부터 나눈다.
  RoomMapper.prototype.BNR_COUNT = 2;

  RoomMapper.prototype.bnrImages = function (roomtype) {
    var marked = this.getRoomMarkedImages(roomtype, 'room_bnr');
    if (marked.length >= this.BNR_COUNT) return marked.slice(0, this.BNR_COUNT);
    return this.galleryImages(roomtype).slice(0, this.BNR_COUNT);
  };

  RoomMapper.prototype.sliderImages = function (roomtype) {
    var marked = this.getRoomMarkedImages(roomtype, 'room_gallery');
    if (marked.length) return marked;
    return this.galleryImages(roomtype).slice(this.BNR_COUNT);
  };

  RoomMapper.prototype.galleryImages = function (roomtype) {
    var gallery = this.getSection(roomtype).gallery || {};
    var images = this.getSelectedImages(gallery.images || []).filter(function (img) {
      return img && img.url;
    });
    return images.length ? images : this.getRoomPhotos(roomtype);
  };

  // MAPPER: gallery.images → .room_bnr (2칸)
  //
  // ⚠️ `width:calc(50% - 7px)` + `li + li {margin-left:14px}` 인 **2칸 전제** CSS 다.
  //    한 장만 넣으면 왼쪽 절반만 차고 오른쪽이 빈다. 2장을 못 채우면 만들지 않는다.
  RoomMapper.prototype.mapBnr = function (roomtype) {
    var self = this;
    var images = this.bnrImages(roomtype);

    document.querySelectorAll('[data-room-bnr]').forEach(function (ul) {
      ul.innerHTML = '';
      if (images.length < self.BNR_COUNT) {
        ul.style.display = 'none';
        return;
      }
      ul.style.display = '';
      images.forEach(function (image) {
        var li = document.createElement('li');
        li.setAttribute('data-reveal', 'fade-up');
        var img = document.createElement('img');
        // 마커(room_bnr:N)는 alt 로 쓰지 않는다
        var alt = self.getRoomPhotoMark(image) ? '' : self.cleanText(image.description);
        ImageHelpers.setImage(img, image.url, alt || '객실 이미지');
        li.appendChild(img);
        ul.appendChild(li);
      });
    });
  };

  // MAPPER: 이미지 카테고리 `floor_plan` → 객실 평면도
  //
  // ⚠️ **원본에 없는 추가분이다.** 두 원본 어느 객실에도 평면도가 없다.
  //    백오피스가 평면도를 올린 숙소에서만 켜지는 블록이라, 카테고리 이미지가
  //    **있을 때만** 노출하고 없으면 영역째 숨긴다. 제목은 두지 않는다.
  //
  // ⚠️ 객실당 **한 장**이다. 여러 장이 올라와도 첫 장만 쓴다
  //    (`getRoomFloorplanImage`). 객실 평면도는 한 장으로 끝나는 것이 보통이다.
  //
  // ⚠️ 일반 객실 사진으로 폴백하지 않는다. 평면도 자리에 인테리어 사진이
  //    들어가면 잘못된 정보다. (`getRoomFloorplanImages` 가 category 로만 고른다)
  RoomMapper.prototype.mapFloorplan = function (roomtype) {
    var image = this.getRoomFloorplanImage(roomtype);
    var wrap = document.querySelector('[data-room-floorplan]');
    var img = document.querySelector('[data-room-floorplan-image]');

    if (!image || !image.url) {
      if (wrap) wrap.style.display = 'none';
      return;
    }
    if (wrap) wrap.style.display = '';
    if (!img) return;

    var name = this.getRoomtypeName(roomtype);
    var label = this.cleanText(image.description) || (name ? name + ' 평면도' : '평면도');
    // URL 이 죽어 있으면 placeholder 로 떨어뜨린다
    ImageHelpers.setImage(img, image.url, label);
  };

  // MAPPER: gallery.images 나머지 → .about_img_sld
  //
  // 남는 사진이 없으면 블록째 숨긴다. 원본 슬라이드는 배경 <div> 뿐이라
  // placeholder 를 세우면 안내 문구만 깔린 빈 띠가 된다.
  RoomMapper.prototype.mapGallery = function (roomtype) {
    var self = this;
    var images = this.sliderImages(roomtype);

    var block = document.querySelector('[data-room-gallery]');
    var wrapper = document.querySelector('[data-room-gallery-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      if (block) block.style.display = 'none';
      return;
    }
    if (block) block.style.display = '';

    images.forEach(function (image) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, image.url, '객실 이미지');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: .main_room .title_box — 배정할 블록이 없어 원본 문구 + 숙소명이다.
  // index / layout-map 의 같은 자리와 문구를 맞춘다.
  RoomMapper.prototype.mapRoomListIntro = function () {
    var name = this.getPropertyName();
    this.setCopySlot('[data-room-list-title]', name ? '당신의 ' + name : '');
    this.setCopySlot('[data-room-list-description]', '당신을 위한 아름다운 객실입니다.');
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new RoomMapper().initialize();
  });

  global.RoomMapper = RoomMapper;
})(window);
