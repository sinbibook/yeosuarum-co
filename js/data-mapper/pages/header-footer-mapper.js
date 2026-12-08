(function (global) {
  'use strict';

  var YBS_BASE_URL = 'https://www.yapen.co.kr/external?ypIdx=';
  // 상담하기 — 뒤에 property.tripPropertyId 가 붙는다
  var CONSULT_BASE_URL = 'https://www.bookingplay.co.kr/api/cti_eicn/kakao_happy_talk?tid=';

  // 파트너 타입 — 원천은 백오피스 DB `public.contract_info.partner_type` 이고
  // BFF 가 코드 문자열을 그대로 내려준다. **분기는 템플릿이 한다**(PC/모바일은 템플릿만 안다).
  //
  //   distributor_a  총판A     PC 상담하기        / 모바일 상담하기 + 예약하기
  //   distributor_b  총판B     PC 없음            / 모바일 예약하기
  //   sales_agency   판매대행  PC 없음            / 모바일 예약하기
  //
  // ⚠️ 예약하기는 **파트너 타입과 무관**하다 — 세 타입 모두 모바일에서만 뜬다.
  //    그건 기존 `.ft_btn_reserve.for_m` 의 미디어쿼리가 이미 하고 있어 손대지 않는다.
  //    타입으로 갈리는 것은 상담하기 하나뿐이다.
  var CONSULT_PARTNER_TYPES = ['distributor_a'];

  // ⚠️ base-mapper 에 `cleanText` 가 없는 템플릿이 있어 의존하지 않는다.
  function consultText(v) {
    return v === undefined || v === null ? '' : String(v).trim();
  }


  // 백오피스가 전달한 실시간 달력 링크가 http(s) URL일 때만 푸터에 노출한다.
  function mapFooterCalendar(data) {
    var homepageFields = data && data.homepage && data.homepage.customFields;
    var fields = homepageFields || (data && data.customFields) || {};
    var raw = fields.footer && fields.footer.calendarUrl;
    var value = typeof raw === 'string' ? raw.trim() : '';
    var valid = false;
    if (/^https?:\/\//i.test(value)) {
      try {
        var parsed = new URL(value);
        valid = (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !!parsed.hostname;
      } catch (error) {
        valid = false;
      }
    }
    document.querySelectorAll('[data-calendar-wrap]').forEach(function (el) {
      el.style.display = valid ? '' : 'none';
    });
    document.querySelectorAll('[data-calendar-link]').forEach(function (el) {
      if (valid) el.setAttribute('href', value);
      else el.removeAttribute('href');
    });
  }

  function HeaderFooterMapper() {
    BaseDataMapper.call(this);
  }
  HeaderFooterMapper.prototype = Object.create(BaseDataMapper.prototype);
  HeaderFooterMapper.prototype.constructor = HeaderFooterMapper;

  HeaderFooterMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapFavicon();
    this.mapBookingLinks();
    this.mapYbs();
    this.mapConsult();
    this.mapSocialLinks();
    this.mapRoomMenu();
    this.mapSpecialMenu();
    this.mapPageToggles();
    this.mapTravelLabel();
    this.mapFooter();
    mapFooterCalendar(this.data);
    // SEO: homepage.seo → title + description/keywords + 네이버/구글 사이트 인증 (전 페이지 공통)
    this.updateMetaTags();
  };

  // 페이지 enabled 여부 (sections[0].enabled === false 이면 비활성)
  HeaderFooterMapper.prototype.isPageEnabled = function (pageKey) {
    var page = this.getPages()[pageKey];
    var section = page && page.sections && page.sections[0];
    return !(section && section.enabled === false);
  };

  // 로고 이미지 / 텍스트 폴백.
  // 템플릿에 고정 로고 파일을 두지 않으므로 3단으로 떨어뜨린다.
  //   homepage.images[0].logo[isSelected] → 숙소명 텍스트 → placeholder
  //
  // 원본(hillstay/milagro)의 로고 자리는 2곳이다.
  //   .logo .logo1     = 헤더 (히어로 위 absolute, 스크롤해도 반전되지 않는다)
  //   .footer .ft_logo = 푸터 첫 칸
  // J 처럼 흰/검정 로고를 겹쳐 두지 않는다 — 원본에 .logo2 가 없다.
  HeaderFooterMapper.prototype.applyLogo = function (host, logoUrl, name, nameEn) {
    if (!host) return;
    var img = host.querySelector('[data-logo-image]');
    var textEl = host.querySelector('.logo_text');
    var subEl = host.querySelector('.logo_sub');
    if (!img) return;

    var showText = function (visible) {
      if (textEl) textEl.style.display = visible ? '' : 'none';
      // 부제(한글 숙소명)는 영문명과 값이 같으면 같은 줄이 두 번 나오므로 숨긴다
      if (subEl) {
        var dup = !name || name === (nameEn || '');
        subEl.style.display = visible && !dup ? '' : 'none';
      }
    };

    if (logoUrl) {
      // 로고 URL 이 죽어 있으면 깨진 아이콘 대신 숙소명 텍스트로 떨어뜨린다
      ImageHelpers.setImage(img, logoUrl, name || nameEn || 'logo', function () {
        img.style.display = 'none';
        img.removeAttribute('src');
        if (textEl) textEl.textContent = nameEn || name;
        if (subEl) subEl.textContent = name;
        showText(!!(name || nameEn));
      });
      img.style.display = '';
      showText(false);
      return;
    }

    if (name || nameEn) {
      img.style.display = 'none';
      img.removeAttribute('src');
      if (textEl) textEl.textContent = nameEn || name;
      if (subEl) subEl.textContent = name;
      showText(true);
      return;
    }

    // 로고도 숙소명도 없으면(데이터 미입력) 영역이 사라지지 않도록
    // 매핑 위치 안내용 placeholder 를 세운다.
    ImageHelpers.applyPlaceholder(img, '로고');
    img.style.display = '';
    showText(false);
  };

  // MAPPER: homepage.images[0].logo / property name → 헤더 로고(.logo / .logo2)
  HeaderFooterMapper.prototype.mapPropertyNames = function () {
    var self = this;
    var nameEn = this.getPropertyNameEn();
    var name = this.getPropertyName();
    var logoUrl = this.getLogo();

    document.querySelectorAll('[data-property-name-en]').forEach(function (el) {
      // 로고 슬롯의 텍스트는 applyLogo 가 값·표시 여부를 함께 정한다
      if (el.classList.contains('logo_text')) return;
      el.textContent = nameEn;
    });
    document.querySelectorAll('[data-property-name]').forEach(function (el) {
      if (el.classList.contains('logo_sub')) return;
      el.textContent = name;
    });

    document.querySelectorAll('.logo .logo1').forEach(function (host) {
      self.applyLogo(host, logoUrl, name, nameEn);
    });

    var footerLogo = document.querySelector('.footer .ft_logo');
    if (!footerLogo) return;
    var ownFooterLogo = this.getFooterLogo();
    this.applyLogo(footerLogo, ownFooterLogo || logoUrl, name, nameEn);
    footerLogo.classList.toggle('is-logo-own', !!ownFooterLogo);
    // 푸터 전용 로고는 원본이 흰 배경용으로 만든 것이라 그대로 쓴다 — 톤 판별은 대표 로고일 때만
    this.applyFooterLogoTone(footerLogo, ownFooterLogo ? '' : logoUrl);
  };

  // MAPPER: pages.index.sections[0].gallery.images[isSelected][0] → .footer .ft_logo
  // 원본은 헤더용(흰 글씨) / 푸터용(진한 글씨) 로고를 따로 두는 경우가 있다(blue21 hd_logo / ft_logo).
  // 숙소 데이터에 로고 칸은 하나뿐이라, K형 index 에서 쓰지 않는 gallery 이미지 칸을
  // 푸터 로고 칸으로 빌린다(A형이 같은 칸을 헤더 로고로 빌리는 것과 같은 방식).
  // 크롤러가 원본 `#footer .ft_logo img` 가 헤더 로고와 다를 때만 넣는다.
  HeaderFooterMapper.prototype.getFooterLogo = function () {
    var index = this.getPages().index;
    var section = (index && index.sections && index.sections[0]) || {};
    return this.getFirstSelectedImage((section.gallery || {}).images || []);
  };

  // 푸터 로고 톤 분기 (푸터 전용 로고가 없을 때).
  // 푸터 배경은 흰색이고 로고는 히어로 사진 위에 얹히도록 흰색으로 만드는 경우가 많아서,
  // 기본값(클래스 없음)은 어떤 로고든 보이는 진회색 실루엣이다(style.css .footer .ft_logo img).
  // 로고가 canvas 로 읽히면(Supabase 스토리지는 CORS `*`) 흰 픽셀 비율로 나눈다.
  //   30% 이하 → .is-logo-color : 헤더처럼 원본 그대로 (구름 같은 흰 디테일이 조금 있는 컬러 로고 포함)
  //   그 이상  → 클래스 없음(실루엣). 흰 로고, 컬러 + 흰 글씨 로고(blue21 hd_logo 45%)가 여기다.
  // 읽기에 실패하면(CORS 없는 예전 도메인 등) 실루엣 그대로 둔다.
  var LOGO_COLOR_MAX = 0.3;

  HeaderFooterMapper.prototype.applyFooterLogoTone = function (host, logoUrl) {
    host.classList.remove('is-logo-color');
    host.removeAttribute('data-logo-tone-src');
    if (!logoUrl) return;
    host.setAttribute('data-logo-tone-src', logoUrl);

    var probe = document.createElement('img');
    probe.crossOrigin = 'anonymous';
    probe.onload = function () {
      // 그 사이 미리보기에서 로고가 바뀌었으면 늦게 온 결과는 버린다
      if (host.getAttribute('data-logo-tone-src') !== logoUrl) return;
      var ratio = measureWhiteRatio(probe);
      if (ratio !== null && ratio <= LOGO_COLOR_MAX) host.classList.add('is-logo-color');
    };
    probe.src = logoUrl;
  };

  // 불투명 픽셀 중 거의 흰색(채도 낮고 밝음)인 비율. 읽을 수 없으면 null.
  function measureWhiteRatio(img) {
    var w = img.naturalWidth;
    var h = img.naturalHeight;
    if (!w || !h) return null;
    var scale = Math.min(1, 128 / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * scale));
    var ch = Math.max(1, Math.round(h * scale));
    var canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    var ctx = canvas.getContext('2d');
    var data;
    try {
      ctx.drawImage(img, 0, 0, cw, ch);
      data = ctx.getImageData(0, 0, cw, ch).data;
    } catch {
      return null; // tainted canvas
    }
    var opaque = 0;
    var white = 0;
    for (var i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      opaque++;
      if (Math.min(data[i], data[i + 1], data[i + 2]) > 225) white++;
    }
    return opaque ? white / opaque : null;
  }

  // MAPPER: favicon ← homepage.images[0].logo[isSelected].url
  HeaderFooterMapper.prototype.mapFavicon = function () {
    var logoUrl = this.getLogo();
    if (!logoUrl) return;
    var link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = logoUrl;
  };

  // MAPPER: property.realtimeBookingId → [data-booking-link] (href 직접 주입)
  HeaderFooterMapper.prototype.mapBookingLinks = function () {
    var bookingUrl = this.getBookingUrl();
    document.querySelectorAll('[data-booking-link]').forEach(function (el) {
      if (bookingUrl && bookingUrl !== '#!') {
        el.href = bookingUrl;
        el.setAttribute('target', '_blank');
      }
    });
  };

  // MAPPER: property.ybsId → [data-ybs-button] (없으면 감싸는 줄째 숨김)
  // 원본은 이 링크가 헤더가 아니라 푸터 사업자정보 줄에 있다.
  HeaderFooterMapper.prototype.mapYbs = function () {
    var ybsId = this.getProperty().ybsId;
    document.querySelectorAll('[data-ybs-button]').forEach(function (el) {
      var host = el.closest('[data-ybs-wrap]') || el;
      if (!ybsId) {
        host.style.display = 'none';
        return;
      }
      host.style.display = '';
      var target = el.tagName === 'A' ? el : el.querySelector('a');
      if (target) {
        target.href = YBS_BASE_URL + ybsId;
        target.setAttribute('target', '_blank');
      }
    });
  };

  // MAPPER: homepage.socialLinks.{facebook|instagram|blog|youtube} → [data-homepage-socialLinks-{platform}]
  //
  // 값이 있으면 href + 노출, 없으면(null·빈 문자열·공백·키 없음) 숨긴다.
  // 마크업은 매핑 전 깜빡임이 없도록 `.hidden-social-link`(숨김) 상태로 시작한다.
  // 헤더 네이버 N 로고 버튼은 blog 값을 쓴다(어드민 blog 칸에 네이버 플레이스 주소를 넣는다).
  // 인스타그램 버튼은 instagram 값. facebook / youtube 는 K형 헤더에 마크업이 없어 매칭 요소가 0개다.
  // 헤더에 버튼이 하나라도 보이면 루트에 data-social="on", 아니면 "off" 를 찍는다
  // (레이아웃 보정 CSS 기준 — :has 대신. K형은 세로 fixed 열이라 현재 보정 규칙은 없다).
  HeaderFooterMapper.prototype.mapSocialLinks = function () {
    var socialLinks = this.getHomepage().socialLinks || {};
    var headerOn = false;
    ['facebook', 'instagram', 'blog', 'youtube'].forEach(function (platform) {
      var url = consultText(socialLinks[platform]);
      var selector = '[data-homepage-socialLinks-' + platform + ']';
      document.querySelectorAll(selector).forEach(function (el) {
        if (!url) {
          el.classList.add('hidden-social-link');
          el.setAttribute('href', '#!');
          return;
        }
        el.setAttribute('href', url);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
        el.classList.remove('hidden-social-link');
        if (el.closest('.header')) headerOn = true;
      });
    });
    document.documentElement.setAttribute('data-social', headerOn ? 'on' : 'off');
  };

  // 상담하기 버튼 노출 여부. 노출 조건이 늘어나면 이 함수만 고친다.
  //
  // ⚠️ 값은 **Trip 숙소 ID** 다. 카카오 계정 ID 가 아니다.
  //    bookingplay(트립일레븐) 시스템의 업체 식별자이고, 상담 URL 의 `?tid=` 에 들어간다.
  //    `ybsId` / `realtimeBookingId` 에서 유도할 수 없는 독립 식별자다
  //    (hillstay: tid 4657 / ypIdx 71659, milagro: tid 5042 / ypIdx 27861).
  //
  // 백엔드는 **ID 만** 내려준다(`"4657"`). base URL 은 템플릿이 들고 있다 —
  // `ybsId` 와 같은 방식이다. (`realtimeBookingId` 만 전체 URL 을 받는다.
  //  업체마다 예약 도메인이 달라 base 를 고정할 수 없기 때문이다)
  //
  // ⚠️ 숫자만 통과시킨다. 백오피스 미입력 상태의 안내 문구가 그대로 내려오면
  //    `?tid=%EC%B9%B4...` 같은 URL 이 만들어지는데, 상담 엔드포인트는 잘못된 tid 에도
  //    200 으로 빈 상담창을 띄운다. 깨진 걸 화면으로 알 수 없으니 여기서 막는다.
  HeaderFooterMapper.prototype.getConsultId = function () {
    var property = this.getProperty();
    // 숙소별 on/off 토글 필드가 생기면 여기에 한 줄 추가한다:
    // if (property.consultEnabled === false) return '';
    var raw = consultText(property.tripPropertyId);
    // ⚠️ URL 쿼리에 그대로 붙는 값이라 토큰 형태만 통과시킨다. 플레이스홀더
    //    문자열(`숙소 ID` 같은 한글·공백)이 들어와도 링크가 깨지지 않는다.
    return /^[A-Za-z0-9_-]+$/.test(raw) ? raw : '';
  };

  // 상담하기 노출 대상인가 — 파트너 타입 + tripPropertyId 둘 다 있어야 한다.
  HeaderFooterMapper.prototype.isConsultVisible = function () {
    var partnerType = consultText(this.getProperty().partnerType);
    return Boolean(this.getConsultId()) && CONSULT_PARTNER_TYPES.indexOf(partnerType) !== -1;
  };

  // MAPPER: property.tripPropertyId + partnerType → [data-consult-button] (우측 하단 상담하기)
  //
  // 총판A 만 노출하고, `tripPropertyId` 가 비면 타입과 무관하게 숨긴다.
  // 값이 없으면 `[data-consult-wrap]` 째 숨긴다 — 버튼만 숨기면 원본 CSS 의
  // `#talk_custom_button` 박스가 빈 채로 남는다.
  HeaderFooterMapper.prototype.mapConsult = function () {
    var tripPropertyId = this.getConsultId();
    var visible = this.isConsultVisible();

    // 상담하기가 빠지면 예약하기(bottom:80px) 아래가 비어 버린다.
    // CSS 가 위치를 되돌릴 수 있도록 상태를 루트에 찍는다.
    document.documentElement.setAttribute('data-consult', visible ? 'on' : 'off');

    document.querySelectorAll('[data-consult-button]').forEach(function (el) {
      var host = el.closest('[data-consult-wrap]') || el;
      if (!visible) {
        host.style.display = 'none';
        return;
      }
      host.style.display = '';
      var target = el.tagName === 'A' ? el : el.querySelector('a');
      if (target) {
        target.href = CONSULT_BASE_URL + tripPropertyId;
        target.setAttribute('target', '_blank');
      }
    });
  };

  // MAPPER: roomtypes[].name → [data-rooms-submenu] (미리보기 li 뒤에 동적 생성, PC + 모바일 aside)
  HeaderFooterMapper.prototype.mapRoomMenu = function () {
    var self = this;
    var roomItems = this.getRoomMenuItems();
    document.querySelectorAll('[data-rooms-submenu]').forEach(function (container) {
      // 이전 생성분 제거 (preview 재렌더 대비)
      container.querySelectorAll('[data-generated="room"]').forEach(function (li) {
        li.remove();
      });
      roomItems.forEach(function (item) {
        var name = self.getRoomMenuLabel(item);
        // 이름이 없으면 빈 메뉴 항목(여백)이 되므로 건너뜀
        if (!String(name).trim()) return;
        var li = document.createElement('li');
        li.setAttribute('data-generated', 'room');
        var a = document.createElement('a');
        a.href = self.getRoomMenuLink(item);
        a.textContent = name;
        a.title = name; // 메뉴 폭이 좁으면 줄바꿈되므로 전체 문구를 툴팁으로 남긴다
        li.appendChild(a);
        container.appendChild(li);
      });
    });
  };

  // MAPPER: property.facilities[].name → [data-special-submenu] (컨테이너 비우고 동적 생성)
  //
  // ⚠️ 시설을 하나도 등록하지 않으면 SPECIAL 메뉴째 숨긴다.
  //    부대시설은 property.facilities[] 가 유일한 소스라(크롤링으로 채워지지 않는다)
  //    비어 있는 숙소가 실제로 있다. 그대로 두면 서브 0개짜리 메뉴가 남고
  //    누르면 facility.html 이 404 로 튕긴다.
  HeaderFooterMapper.prototype.mapSpecialMenu = function () {
    // getFacilities() 는 displayOrder 로 정렬한다 — index 카드 / facility 탭과 같은 순서
    var facilities = this.getFacilities();

    document.querySelectorAll('[data-special-menu]').forEach(function (el) {
      el.style.display = facilities.length ? '' : 'none';
    });

    document.querySelectorAll('[data-special-submenu]').forEach(function (container) {
      container.innerHTML = '';
      facilities.forEach(function (f) {
        if (!f.name || !f.name.trim()) return;
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = './facility.html?id=' + f.id;
        a.textContent = f.name;
        a.title = f.name; // 메뉴 폭이 좁으면 줄바꿈되므로 전체 문구를 툴팁으로 남긴다
        li.appendChild(a);
        container.appendChild(li);
      });
    });
  };

  // MAPPER: pages.layoutMap / nearbyAttractions enabled → 메뉴 표시/숨김
  //
  // 미리보기가 꺼지면 "미리보기" li 를 숨기고, 대메뉴 `객실보기`([data-rooms-link] —
  // aside + 푸터)는 첫 번째 객실 상세로 보낸다 — 그대로 두면 layout-map.html 이 404 로 튕긴다.
  // 판정은 layout-map.html 의 404 기준과 같은 isLayoutMapEnabled() 를 쓴다.
  HeaderFooterMapper.prototype.mapPageToggles = function () {
    var layoutMapEnabled = this.isLayoutMapEnabled();
    document.querySelectorAll('[data-menu-id="layout-map"]').forEach(function (el) {
      var li = el.closest('li') || el;
      li.style.display = layoutMapEnabled ? '' : 'none';
    });

    var roomsLink = this.getRoomsEntryLink();
    if (roomsLink) {
      document.querySelectorAll('[data-rooms-link]').forEach(function (el) {
        el.setAttribute('href', roomsLink);
      });
    }

    var nearbyEnabled = this.isPageEnabled('nearbyAttractions');
    document.querySelectorAll('[data-travel-menu]').forEach(function (el) {
      el.style.display = nearbyEnabled ? '' : 'none';
    });
  };

  // 여행 메뉴명은 숙소 지역과 무관하게 동일하게 표시한다.
  HeaderFooterMapper.prototype.mapTravelLabel = function () {
    document.querySelectorAll('[data-travel-label]').forEach(function (el) {
      el.textContent = '여행지';
    });
  };

  // 전화번호 링크(<a data-footer-phone-link>)를 번호 개수만큼 복제해 " | " 로 구분 노출.
  HeaderFooterMapper.prototype.renderFooterPhones = function (phones) {
    if (!phones.length) return;
    var tel0 = 'tel:' + String(phones[0]).replace(/[^0-9+]/g, '');

    document.querySelectorAll('[data-footer-phone-link]').forEach(function (link) {
      // 번호 텍스트 슬롯이 없는 링크(아이콘 버튼 등)는 첫 번째 번호로 href 만 연결
      if (!link.querySelector('[data-footer-phone]')) {
        link.setAttribute('href', tel0);
        return;
      }

      var parent = link.parentNode;
      if (!parent) return;

      // 멱등: 이전 렌더로 만든 복제 링크/구분자를 정리하고 원본 링크 하나만 남긴다
      parent.querySelectorAll('[data-footer-phone-link]').forEach(function (el, i) {
        if (i > 0) parent.removeChild(el);
      });
      parent.querySelectorAll('[data-footer-phone-sep]').forEach(function (el) {
        parent.removeChild(el);
      });

      phones.forEach(function (phone, idx) {
        var el = idx === 0 ? link : link.cloneNode(true);
        var span = el.querySelector('[data-footer-phone]');
        if (span) span.textContent = phone;
        el.setAttribute('href', 'tel:' + String(phone).replace(/[^0-9+]/g, ''));

        if (idx > 0) {
          var sep = document.createElement('span');
          sep.setAttribute('data-footer-phone-sep', '');
          sep.textContent = ' | ';
          parent.appendChild(sep);
          parent.appendChild(el);
        }
      });
    });
  };

  // MAPPER: property.address / property.contactPhone / property.businessInfo → 푸터
  // 원본 푸터의 주소는 사업장 주소가 아니라 숙소 주소다(Reservation 블록).
  // 전화번호도 businessInfo.businessPhone 이 아니라 노출용 contactPhone 배열을 쓴다.
  // MAPPER: property.tripProviderName → [data-copyright]
  // 공급사명이 있으면 data-copyright 의 템플릿 문자열에서 {provider} 를 치환한다.
  // 값이 없으면(백오피스 미입력 → "") HTML 의 기존 트립일레븐 문구를 그대로 둔다.
  HeaderFooterMapper.prototype.mapCopyright = function () {
    var provider = String(this.getProperty().tripProviderName || '').trim();
    if (!provider) return;
    document.querySelectorAll('[data-copyright]').forEach(function (el) {
      var tpl = el.getAttribute('data-copyright') || '';
      el.textContent = tpl.replace(/\{provider\}/g, provider);
    });
  };

  // MAPPER: customFields.footer.ruralStayMark → [data-footer-rural-stay-mark]
  // 농어촌민박사업자 이미지(표시마크 + 신고번호)가 있을 때만 줄을 노출한다.
  // 없으면 줄째 숨겨 기존 푸터와 같다. 프리뷰는 같은 페이지에서 다시 매핑하므로 매번 표시 상태를 되돌린다.
  HeaderFooterMapper.prototype.mapFooterRuralStayMark = function () {
    var footer = this.getCustomFields().footer || {};
    var footerMarks = footer;
    var marks = Array.isArray(footerMarks.ruralStayMarks)
      ? footerMarks.ruralStayMarks.slice(0, 3)
      : [footerMarks.ruralStayMark];
    var markUrl = marks.some(function (mark) { return mark && mark.url; });

    document.querySelectorAll('[data-footer-rural-stay-mark-wrap]').forEach(function (wrap) {
      wrap.style.display = markUrl ? '' : 'none';
    });
    // PC 는 마크가 로고 칸 안 로고 아래에 온다 — 로고를 absolute 에서 풀어 위아래로 쌓는 기준 (CSS)
    document.querySelectorAll('.footer .ft_logo').forEach(function (cell) {
      cell.classList.toggle('has-rural-mark', markUrl);
    });
    document.querySelectorAll('[data-footer-rural-stay-mark-wrap]').forEach(function (wrap) {
      var images = wrap.querySelectorAll('[data-footer-rural-stay-mark]');
      var count = marks.filter(function (mark) { return mark && mark.url; }).length;
      images.forEach(function (img, index) {
        var mark = marks[index];
        var url = mark && mark.url ? String(mark.url) : '';
        img.style.display = url ? 'inline-block' : 'none';
        img.style.maxWidth = count > 1 ? 'calc((100% - ' + 12 * (count - 1) + 'px) / ' + count + ')' : '';
        img.style.marginLeft = url && marks.slice(0, index).some(function (prev) { return prev && prev.url; }) ? '12px' : '';
        if (!url) {
          img.removeAttribute('src');
          return;
        }
        img.src = url;
        img.alt = (mark.description && String(mark.description).trim()) || '농어촌민박사업자';
      });
    });
  };

  HeaderFooterMapper.prototype.mapFooter = function () {
    this.mapCopyright();
    this.mapFooterRuralStayMark();
    var prop = this.getProperty();
    var biz = prop.businessInfo || {};
    var phones = this.toPhoneList(prop.contactPhone);

    var fields = {
      '[data-footer-property-name]': this.getPropertyName(),
      '[data-footer-address]': this.firstText(prop.address, biz.businessAddress),
      '[data-footer-representative]': biz.representativeName,
      '[data-footer-business-number]': biz.businessNumber,
      '[data-footer-business-name]': this.firstText(biz.businessName, this.getPropertyName())
    };
    Object.keys(fields).forEach(function (selector) {
      var value = fields[selector];
      document.querySelectorAll(selector).forEach(function (el) {
        // 값이 없으면 줄째로 숨긴다 ("대표자 :" 만 남는 빈 줄 방지).
        // 푸터는 dd(=[data-footer-row]), aside 는 p 가 줄 단위다.
        var row = el.closest('[data-footer-row]') || el.closest('p') || el;
        if (value === undefined || value === null || value === '') {
          row.style.display = 'none';
          return;
        }
        row.style.display = '';
        el.textContent = value;
      });
    });

    this.renderFooterPhones(phones);
  };

  document.addEventListener('headerFooterLoaded', function () {
    var mapper = new HeaderFooterMapper();
    mapper.initialize();
    global.headerFooterMapperInstance = mapper;
  });

  global.HeaderFooterMapper = HeaderFooterMapper;
})(window);
