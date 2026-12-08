(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function ReservationMapper() {
    BaseDataMapper.call(this);
  }
  ReservationMapper.prototype = Object.create(BaseDataMapper.prototype);
  ReservationMapper.prototype.constructor = ReservationMapper;

  // 섹션 배정 — pages.reservation.sections[0]
  //
  //   hero.title        → 히어로 한 줄
  //   hero.images       → .visual 슬라이드 (원본은 한 장)
  //   about.title       → .title_box h3 (`이용안내`)
  //   about.description → `#펜션안내` dd
  //
  // 환불규정은 `property.refundPolicies[]` 로 조립한다 — 백오피스가 구조화해 들고 있어
  // 문장을 그대로 받지 않는다.
  //
  // ⚠️ 여기 `about` 은 **단일 객체**다 (`main` / `nearbyAttractions` 의 `about` 은 배열).
  ReservationMapper.prototype.HERO_FALLBACK_TITLE = '너와 함께했던 그 곳의 향기';
  ReservationMapper.prototype.TITLE_FALLBACK = '이용안내';
  ReservationMapper.prototype.GUIDE_LABEL = '#펜션안내';
  ReservationMapper.prototype.REFUND_LABEL = '#환불규정';

  ReservationMapper.prototype.getSection = function () {
    var page = this.getPages().reservation;
    return (page && page.sections && page.sections[0]) || {};
  };

  ReservationMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapInfo();
    this.mapRoomList();
    this.renderRoomSlides('[data-reservation-room-slides]');

    if (typeof window.initReservation === 'function') window.initReservation();
  };

  ReservationMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  ReservationMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: hero.images / hero.title → .visual
  ReservationMapper.prototype.mapHero = function () {
    var self = this;
    var section = this.getSection();
    var hero = section.hero || {};
    var about = section.about || {};

    setAllText(
      '[data-reservation-hero-title]',
      this.firstText(hero.title, this.HERO_FALLBACK_TITLE)
    );
    setAllText('[data-reservation-title]', this.firstText(about.title, this.TITLE_FALLBACK));

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    // 히어로 사진이 없으면 외경 → 주변 전경 → 썸네일에서 한 장 빌린다
    if (!images.length) {
      images = this.getPropertyImagesByCategory('exterior')
        .concat(this.getPropertyImagesByCategory('surrounding'))
        .concat(this.getPropertyImagesByCategory('thumbnail'))
        .filter(function (img) {
          return img && img.url;
        })
        .slice(0, 1);
    }

    var wrapper = document.querySelector('[data-reservation-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'RESERVATION');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, img.url, 'RESERVATION');
      wrapper.appendChild(slide);
    });
  };

  // ── 환불규정 ─────────────────────────────────────────────
  // `refundPolicies[]` 는 `{refundProcessingDays, refundRate}` 배열이다.
  // 원본 문장 형식을 그대로 만든다 (두 원본 동일).
  //
  //   * 이용일 10일이전 취소시 전액 환불      ← 100%
  //   * 이용일 9일전 취소시 90% 환불
  //   * 이용일 당일 취소시 환불 불가          ← 0일 / 0%
  //
  // ⚠️ 남은 일수가 많은 것부터 내려온다. 백오피스 배열 순서를 믿지 않고 직접 정렬한다.
  ReservationMapper.prototype.formatRefundPolicies = function () {
    var policies = (this.getProperty().refundPolicies || []).filter(function (p) {
      return p && p.refundProcessingDays !== undefined && p.refundProcessingDays !== null;
    });
    if (!policies.length) return '';

    policies = policies.slice().sort(function (a, b) {
      return Number(b.refundProcessingDays) - Number(a.refundProcessingDays);
    });

    var max = Number(policies[0].refundProcessingDays);

    return policies
      .map(function (p) {
        var days = Number(p.refundProcessingDays);
        var rate = Number(p.refundRate);

        if (!days) return '* 이용일 당일 취소시 ' + (rate ? rate + '% 환불' : '환불 불가');
        // 가장 이른 항목만 `N일이전`(그 이전 전부)이고 나머지는 `N일전`(그 하루)이다
        var when = '이용일 ' + days + '일' + (days === max ? '이전' : '전');
        return '* ' + when + ' 취소시 ' + (rate >= 100 ? '전액 환불' : rate + '% 환불');
      })
      .join('\n');
  };

  // MAPPER: about.description / refundPolicies[] → .info_box
  //
  // dt 라벨 두 개는 원본 고정 문구다. 내용이 없는 dl 은 만들지 않는다 —
  // dt 만 남으면 빈 항목이 되고, 둘 다 없으면 `.info_box` 째 숨긴다.
  ReservationMapper.prototype.mapInfo = function () {
    var self = this;
    var about = this.getSection().about || {};
    var prop = this.getProperty();

    var items = [];

    var guide = this.firstText(
      about.description,
      this.stripChannelBlocks(prop.usageGuide), // ⚠️ usageGuide 뒤에 붙는 채널 문구 블록은 걷어낸다 (base-mapper stripChannelBlocks)
      prop.reservationGuide,
      prop.checkInOutInfo
    );
    if (guide) items.push({ title: this.GUIDE_LABEL, body: guide });

    // 환불 안내 문구가 따로 있으면 규정 아래에 한 줄 띄고 잇는다
    var refund = this.formatRefundPolicies();
    var notice = this.cleanText((prop.refundSettings || {}).customerRefundNotice);
    if (notice) refund = refund ? refund + '\n\n' + notice : notice;
    if (refund) items.push({ title: this.REFUND_LABEL, body: refund });

    document.querySelectorAll('[data-reservation-info]').forEach(function (box) {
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

  // MAPPER: .main_room .title_box — index / layout-map 과 문구를 맞춘다.
  ReservationMapper.prototype.mapRoomList = function () {
    var name = this.getPropertyName();
    this.setCopySlot('[data-reservation-room-title]', name ? '당신의 ' + name : '');
    this.setCopySlot('[data-reservation-room-description]', '당신을 위한 아름다운 객실입니다.');
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new ReservationMapper().initialize();
  });

  global.ReservationMapper = ReservationMapper;
})(window);
