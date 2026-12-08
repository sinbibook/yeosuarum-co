(function (global) {
  'use strict';

  function BaseDataMapper() {
    this.data = null;
    this.isDataLoaded = false;
  }

  BaseDataMapper.prototype.initialize = function () {
    var self = this;
    var url = 'standard-template-data.json?t=' + Date.now();
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to load standard-template-data.json');
        return res.json();
      })
      .then(function (json) {
        self.data = json;
        self.isDataLoaded = true;
        self.mapPage();
        if (window.__tplReveal) window.__tplReveal(); // 매핑 완료 → 화면 노출(페이드인)
      })
      .catch(function (err) {
        console.error('[BaseDataMapper] initialize error:', err);
        if (window.__tplReveal) window.__tplReveal(); // 실패해도 화면은 노출
      });
  };

  BaseDataMapper.prototype.mapPage = function () {};

  BaseDataMapper.prototype.updateData = function (newData) {
    this.data = newData;
    this.isDataLoaded = true;
    this.mapPage();
    if (window.__tplReveal) window.__tplReveal(); // 매핑 완료 → 화면 노출(페이드인)
  };

  // ── 데이터 접근 헬퍼 ──────────────────────────────────────
  // ── 백오피스 preview 판별 ────────────────────────────────
  // ⚠️ `window.previewHandler` 로 판별하면 안 된다.
  //    preview-handler.js 가 **로드되기만 하면 항상** 인스턴스를 만들기 때문에
  //    standalone 페이지에서도 늘 truthy 다.
  //    실제 preview 는 백오피스가 iframe 으로 띄운 상태다.
  BaseDataMapper.prototype.isPreviewMode = function () {
    try {
      return window.parent !== window;
    } catch (e) {
      // 크로스 오리진 접근이 막히면 iframe 안이라는 뜻이다
      return true;
    }
  };

  BaseDataMapper.prototype.getProperty = function () {
    return (this.data && this.data.property) || {};
  };

  BaseDataMapper.prototype.getHomepage = function () {
    return (this.data && this.data.homepage) || {};
  };

  BaseDataMapper.prototype.getCustomFields = function () {
    return this.getHomepage().customFields || {};
  };

  // customFields.roomtypes (localhost / preview 경로 모두 대응)
  // 객실 목록의 단일 소스. rooms[] 는 roomtypes[i].id === rooms[j].id 매칭으로
  // 인원/평형/집기 등 상세값을 조회할 때만 쓴다.
  BaseDataMapper.prototype.getRoomtypes = function () {
    var cf = this.getCustomFields();
    if (cf.roomtypes && cf.roomtypes.length) return cf.roomtypes;
    if (this.data && this.data.customFields && this.data.customFields.roomtypes) {
      return this.data.customFields.roomtypes;
    }
    return cf.roomtypes || [];
  };

  BaseDataMapper.prototype.getPages = function () {
    // localhost 경로: this.data.homepage.customFields.pages
    var pagesFromHomepage = this.getCustomFields().pages;
    if (pagesFromHomepage && Object.keys(pagesFromHomepage).length > 0) {
      return pagesFromHomepage;
    }

    // preview 경로: this.data.customFields.pages
    if (this.data && this.data.customFields && this.data.customFields.pages) {
      return this.data.customFields.pages;
    }

    return {};
  };

  // customFields.property.name 우선, 없으면 property.name
  BaseDataMapper.prototype.getPropertyName = function () {
    var cf = this.getCustomFields();
    if (cf.property && cf.property.name) return cf.property.name;
    return this.getProperty().name || '';
  };

  // customFields.property 영문명 우선, 없으면 property.nameEn
  BaseDataMapper.prototype.getPropertyNameEn = function () {
    var cf = this.getCustomFields();
    var cfProperty = cf.property || {};
    return this.firstText(
      cfProperty.propertyUnameEn,
      cfProperty.propertyunameen,
      cfProperty.propertyNameEn,
      cfProperty.propertynameen,
      cfProperty.nameEn,
      this.getProperty().nameEn
    );
  };

  // homepage.images[0].logo 중 isSelected인 URL
  BaseDataMapper.prototype.getLogo = function () {
    var hp = this.getHomepage();
    var images = hp.images;
    if (!images || !images[0] || !images[0].logo) return '';
    var logos = images[0].logo;
    var selected = logos.find(function (l) {
      return l.isSelected;
    });
    return selected ? selected.url : logos[0] ? logos[0].url : '';
  };

  // property.realtimeBookingId
  // realtimeBookingId 는 "실시간예약링크" 같은 플레이스홀더/설명 문구가 그대로 들어올 수 있다.
  // 그걸 href 로 쓰면 상대경로로 해석돼 404 페이지가 새 탭으로 열리므로,
  // 실제 URL 로 보일 때만 링크로 취급하고 그 외에는 '#!'(비활성) 로 처리한다.
  BaseDataMapper.prototype.getBookingUrl = function () {
    var raw = this.getProperty().realtimeBookingId;
    if (typeof raw !== 'string') return '#!';

    var v = raw.trim();
    if (!v || v === '#!') return '#!';

    if (/^https?:\/\//i.test(v)) return v; // http(s)://...
    if (/^\/\//.test(v)) return 'https:' + v; // //도메인/...

    // 프로토콜 없이 도메인만 들어온 경우(booking.example.com/abc)는 https 를 붙여준다
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]|$)/i.test(v)) return 'https://' + v;

    return '#!';
  };

  // ── 숙소 이미지 카테고리 ─────────────────────────────────
  // property.images[0] 은 카테고리 묶음이다 — thumbnail / exterior / surrounding / commonArea.
  // (객실 이미지처럼 images[].category 로 갈리지 않고 배열 키로 갈린다)
  BaseDataMapper.prototype.getPropertyImageSet = function () {
    var propImages = this.getProperty().images || [];
    return propImages[0] || {};
  };

  // isSelected + sortOrder 순. isSelected 가 하나도 없으면 카테고리 전체를 폴백으로 쓴다.
  BaseDataMapper.prototype.getPropertyImagesByCategory = function (category) {
    var list = this.getPropertyImageSet()[category] || [];
    var selected = this.getSelectedImages(list);
    return selected.length ? selected : list.slice();
  };

  // 카테고리 여러 개를 순서대로 훑어 첫 이미지를 고른다.
  // 숙소가 각 카테고리에 몇 장을 올릴지 알 수 없으므로 장수에 기대지 않는다.
  BaseDataMapper.prototype.pickPropertyImage = function (categories) {
    for (var i = 0; i < categories.length; i++) {
      var list = this.getPropertyImagesByCategory(categories[i]);
      if (list.length) return list[0];
    }
    return null;
  };

  // ── 이미지 헬퍼 ──────────────────────────────────────────
  // isSelected=true인 이미지를 sortOrder 순으로 반환
  BaseDataMapper.prototype.getSelectedImages = function (images) {
    if (!images || !images.length) return [];
    return images
      .filter(function (img) {
        return img.isSelected;
      })
      .sort(function (a, b) {
        return a.sortOrder - b.sortOrder;
      });
  };

  // 첫 번째 isSelected 이미지의 URL
  BaseDataMapper.prototype.getFirstSelectedImage = function (images) {
    var list = this.getSelectedImages(images);
    return list.length ? list[0].url : '';
  };

  // 데이터 변환 (스네이크 케이스 → 카멜 케이스)
  BaseDataMapper.prototype.convertToCamelCase = function (obj) {
    if (Array.isArray(obj)) {
      return obj.map((item) => this.convertToCamelCase(item));
    } else if (obj !== null && typeof obj === 'object') {
      return Object.keys(obj).reduce((result, key) => {
        const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
        result[camelKey] = this.convertToCamelCase(obj[key]);
        return result;
      }, {});
    }
    return obj;
  };

  // 텍스트 이스케이프 + 줄바꿈(\n) → <br />
  BaseDataMapper.prototype.nl2br = function (text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br />');
  };

  // ── 숙소명이 들어가는 문장 ───────────────────────────────
  // [data-property-caption="{name}의 객실을 소개합니다."] 처럼 템플릿 문자열을 속성에 두고
  // {name} / {nameEn} 을 치환한다.
  //
  // HTML 에 <span data-property-name></span>의 객실을… 형태로 두면
  // prettier(htmlWhitespaceSensitivity: ignore)가 인라인 텍스트를 줄바꿈하면서
  // 조사 앞에 공백이 끼어 "펜션 의 객실을" 로 렌더된다. 그래서 문장 전체를 매퍼가 조립한다.
  BaseDataMapper.prototype.applyPropertyCaptions = function () {
    var name = this.getPropertyName();
    var nameEn = this.getPropertyNameEn();

    document.querySelectorAll('[data-property-caption]').forEach(function (el) {
      var tpl = el.getAttribute('data-property-caption') || '';
      el.innerHTML = tpl
        .replace(/\{name\}/g, name)
        .replace(/\{nameEn\}/g, nameEn)
        .replace(/\\n/g, '<br />');
    });
  };

  // ── 조사 선택 ───────────────────────────────────────────
  // 숙소명은 백오피스 입력값이라 받침 유무를 미리 알 수 없다.
  // "{name}을 소개합니다" 같은 문장에서 을/를, 이/가, 은/는, 와/과를 골라 준다.
  // 한글이 아닌 문자로 끝나면(영문/숫자) 받침 없는 쪽을 쓴다.
  BaseDataMapper.prototype.hasFinalConsonant = function (word) {
    var s = String(word || '').trim();
    if (!s) return false;
    var code = s.charCodeAt(s.length - 1);
    if (code < 0xac00 || code > 0xd7a3) return false; // 한글 음절이 아님
    return (code - 0xac00) % 28 !== 0;
  };

  // withJosa('스테이', '을/를') → '스테이를'  /  withJosa('펜션', '을/를') → '펜션을'
  BaseDataMapper.prototype.withJosa = function (word, pair) {
    var s = this.cleanText(word);
    if (!s) return '';
    var parts = String(pair).split('/');
    return s + (this.hasFinalConsonant(s) ? parts[0] : parts[1]);
  };

  // 이용안내에서 채널 전용 블록 걷어내기
  //
  // 어드민은 블록정보 탭의 켜진 블록을 `[블록명]\n내용` 으로 이어 붙여 `property.usageGuide` 를 만든다.
  // 2026-12-04 에 생긴 Trip 채널 문구 블록 4개(info_intro 소개 · info_resv 예약안내 ·
  // info_traffic 교통정보 · info_etc_airbnb 시설안내(에어비앤비))도 어드민이 채널 전용으로
  // 빼지 않아 이용안내 뒤에 붙는다. 내용이 앞 블록(입퇴실 · 인원추가 · 바베큐 · 애견)을
  // 통째로 되풀이해서 홈페이지 이용안내가 두세 번 중복으로 보였다(2026-12-07 강릉 수와래).
  // ⚠️ 블록 머리(`[블록명]`)는 첫 줄이거나 빈 줄 바로 다음 줄이다 — 블록 안 소제목
  //    (`[주변관광지]` 처럼 머리 바로 아래 붙은 줄)은 머리로 보지 않는다.
  // ⚠️ 다 걷어내 비면 '' 를 돌려줘 호출부 firstText 가 다음 폴백으로 넘어가게 한다.
  var CHANNEL_BLOCK_TITLES = ['소개', '예약안내', '교통정보', '시설안내(에어비앤비)'];
  BaseDataMapper.prototype.stripChannelBlocks = function (value) {
    if (value === null || value === undefined) return value;
    var lines = String(value).replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var skipping = false;
    for (var i = 0; i < lines.length; i++) {
      var m = /^\[(.+)\]$/.exec(lines[i].trim());
      if (m && (i === 0 || lines[i - 1].trim() === '')) {
        skipping = CHANNEL_BLOCK_TITLES.indexOf(m[1].trim()) !== -1;
      }
      if (!skipping) out.push(lines[i]);
    }
    return out
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  // ── 텍스트 정규화 ───────────────────────────────────────
  // 백오피스에서 빈 값이 공백 한 칸(' ')으로 내려오는 경우가 흔하다.
  // 그대로 두면 truthy 라서 폴백이 동작하지 않으므로, 공백만 있는 값은 '' 로 본다.
  BaseDataMapper.prototype.cleanText = function (value) {
    if (value === undefined || value === null) return '';
    var s = String(value).trim();
    return s;
  };

  // 앞에서부터 비어있지 않은 첫 값을 고른다 (폴백 체인)
  BaseDataMapper.prototype.firstText = function () {
    for (var i = 0; i < arguments.length; i++) {
      var s = this.cleanText(arguments[i]);
      if (s) return s;
    }
    return '';
  };

  // ── 객실 공용 유틸 ──────────────────────────────────────
  // index / layout-map / room 세 페이지가 같은 구조 문자열을 쓴다.

  // totalRoomCount 키 → 한글 라벨 (값이 1 이상인 항목만 나열)
  // ⚠️ **선언 순서가 곧 노출 순서다.** 원본 두 사이트 모두
  //    `침대룸 → 온돌룸 → 거실 → 주방 → 화장실` 로 고정이다.
  //      hillstay: `독채형/분리형/복층형/ 침대룸2 거실 주방 화장실2`
  //      milagro : `원룸형/ 침대룸6 온돌룸2 주방8 화장실8`
  //    J 의 순서(침대룸/화장실/거실/주방)를 그대로 두면 안 된다.
  BaseDataMapper.prototype.ROOM_COUNT_LABELS = {
    bedroom: '침대룸',
    ondol: '온돌룸',
    livingRoom: '거실',
    kitchen: '주방',
    bathroom: '화장실'
  };

  // roomtypes[i].id === rooms[j].id 매칭으로 상세 객실 정보를 조회
  BaseDataMapper.prototype.findRoomById = function (id) {
    var rooms = (this.data && this.data.rooms) || [];
    for (var i = 0; i < rooms.length; i++) {
      if (rooms[i].id === id) return rooms[i];
    }
    return null;
  };

  // 객실명. roomtypes[i] 에 name 이 없는 응답이 흔하므로
  // 같은 id 의 rooms[j].name 으로 폴백한다 (동일 엔티티).
  BaseDataMapper.prototype.getRoomtypeName = function (roomtype) {
    if (!roomtype) return '';
    var room = this.findRoomById(roomtype.id);
    return this.firstText(roomtype.name, room && room.name);
  };

  // 객실 메뉴/미리보기 그룹 규칙.
  // roomtypes[].groupName 이 하나라도 있으면 groupName 을 메뉴명으로 쓰고,
  // 같은 그룹의 첫 번째 객실 id 로 상세 페이지에 진입한다.
  BaseDataMapper.prototype.getRoomGroupName = function (roomtype) {
    return this.firstText(roomtype && roomtype.groupName);
  };

  BaseDataMapper.prototype.hasRoomGroups = function (roomtypes) {
    var self = this;
    return (roomtypes || []).some(function (rt) {
      return !!self.getRoomGroupName(rt);
    });
  };

  BaseDataMapper.prototype.getRoomMenuItems = function () {
    var self = this;
    var roomtypes = this.getRoomtypes();
    if (!this.hasRoomGroups(roomtypes)) {
      return roomtypes.map(function (rt) {
        return { label: self.getRoomtypeName(rt), roomtype: rt, roomtypes: [rt] };
      });
    }

    var seen = {};
    var items = [];
    roomtypes.forEach(function (rt) {
      var groupName = self.getRoomGroupName(rt);
      // 그룹 숙소에서는 미그룹 객실을 메뉴에 내지 않는다.
      // 원본 헤더가 그룹만 노출하고, 미그룹 객실은 목록 / Room Preview 로만 도달한다.
      // (Room Preview 는 roomtypes[] 전체를 그리므로 영향 없다)
      if (!groupName) return;

      var label = groupName || self.getRoomtypeName(rt);
      if (!String(label).trim()) return;

      var key = groupName ? 'group:' + groupName : 'room:' + rt.id;
      if (!seen[key]) {
        seen[key] = { label: label, groupName: groupName, roomtype: rt, roomtypes: [rt] };
        items.push(seen[key]);
      } else {
        seen[key].roomtypes.push(rt);
      }
    });
    return items;
  };

  BaseDataMapper.prototype.getRoomMenuLabel = function (item) {
    return (item && item.label) || '';
  };

  BaseDataMapper.prototype.getRoomMenuRoomtype = function (item) {
    return (item && item.roomtype) || item;
  };

  BaseDataMapper.prototype.getRoomMenuLink = function (item) {
    var roomtype = this.getRoomMenuRoomtype(item);
    return './room.html?room_id=' + (roomtype && roomtype.id);
  };

  // ── 객실 미리보기(layout-map) 사용 여부 ──────────────────
  // layout-map.html 이 404 로 보내는 기준과 같아야 한다.
  // 섹션이 없거나 enabled=false 면 그 페이지는 열리지 않는다.
  BaseDataMapper.prototype.isLayoutMapEnabled = function () {
    var page = this.getPages().layoutMap;
    var section = page && page.sections && page.sections[0];
    return Boolean(section) && section.enabled !== false;
  };

  // 대메뉴 `객실보기`(ROOMS) 가 갈 곳.
  //   미리보기 켜짐 → layout-map.html (객실 목록·배치도)
  //   미리보기 꺼짐 → 첫 번째 객실 상세 (헤더 객실 메뉴의 첫 항목과 같은 곳)
  // 객실이 하나도 없으면 갈 곳이 없으므로 null — 호출부가 원래 href 를 둔다.
  BaseDataMapper.prototype.getRoomsEntryLink = function () {
    if (this.isLayoutMapEnabled()) return './layout-map.html';
    var self = this;
    var link = null;
    this.getRoomMenuItems().some(function (item) {
      if (!String(self.getRoomMenuLabel(item)).trim()) return false;
      link = self.getRoomMenuLink(item);
      return true;
    });
    return link;
  };

  // "원룸형/ 침대룸 화장실 주방" 형태의 구조 문자열
  BaseDataMapper.prototype.formatRoomStructure = function (room) {
    if (!room) return '';
    var labels = this.ROOM_COUNT_LABELS;
    var counts = room.totalRoomCount || {};
    // ⚠️ 개수가 2 이상이면 라벨 뒤에 숫자를 붙인다 — 원본 그대로다.
    //    `침대룸2 거실 주방 화장실2` / `침대룸6 온돌룸2 주방8 화장실8`
    //    1개면 숫자를 붙이지 않는다 (`침대룸 거실 주방 화장실`).
    var parts = Object.keys(labels)
      .filter(function (key) {
        return Number(counts[key]) >= 1;
      })
      .map(function (key) {
        var n = Number(counts[key]);
        return n >= 2 ? labels[key] + n : labels[key];
      });

    var structure = (room.roomStructures && room.roomStructures[0]) || '';
    if (!structure && !parts.length) return '';
    if (!parts.length) return structure;
    if (!structure) return parts.join(' ');
    return structure + '/ ' + parts.join(' ');
  };

  // rooms[].size 는 제곱미터(㎡). 화면에는 평으로 환산해 노출한다.
  // 1평 = 3.305785㎡, 소수 1자리. 예) 62.81㎡ → "19평"
  BaseDataMapper.prototype.toPyeong = function (sqm) {
    var n = Number(sqm);
    if (!n || isNaN(n)) return '';
    return Math.round((n / 3.305785) * 10) / 10 + '평';
  };

  // ── 객실 상세 사진 마커 (room_bnr:N / room_gallery:N) ──────
  // 원본 객실 상세의 표 위 2칸(.room_bnr)과 와이드 슬라이더(.about_img_sld)는 객실 사진 중에서
  // 따로 고른 컷이다 (hillstay STAY1: 2칸 1 · 5 / 슬라이더 4 · 12). 크롤러가 roomtype_interior
  // 사본에 description 마커를 남긴다 — D2 room_bnr · E2 room_gallery 와 같은 규약.
  // 마커 사본은 그 자리 전용이라 getRoomtypeImages 에서 빼 히어로 · 카드에 섞이지 않게 한다.
  var ROOM_PHOTO_MARKS = ['room_bnr', 'room_gallery'];

  // img 의 마커 [이름, 번호]. 마커가 없으면 null
  BaseDataMapper.prototype.getRoomPhotoMark = function (img) {
    var m = /^([a-z_]+):(\d+)$/.exec(String((img && img.description) || '').trim());
    if (!m || ROOM_PHOTO_MARKS.indexOf(m[1]) < 0) return null;
    return [m[1], parseInt(m[2], 10)];
  };

  // mark 가 붙은 선택된 사진을 번호 순으로. 없으면 빈 배열 (호출부가 종전 규칙으로 폴백한다)
  BaseDataMapper.prototype.getRoomMarkedImages = function (roomtype, mark) {
    var self = this;
    return this.getSelectedImages((roomtype && roomtype.images) || [])
      .filter(function (img) {
        var m = self.getRoomPhotoMark(img);
        return m && m[0] === mark && img.url;
      })
      .sort(function (a, b) {
        return self.getRoomPhotoMark(a)[1] - self.getRoomPhotoMark(b)[1];
      });
  };

  // roomtypes[i].images 중 특정 category 만 isSelected + sortOrder 순으로 반환
  // category 예) 'roomtype_thumbnail' | 'roomtype_interior' | 'roomtype_exterior'
  // 객실 상세 마커 사본(room_bnr:N / room_gallery:N)은 뺀다 — getRoomMarkedImages 로만 읽는다.
  BaseDataMapper.prototype.getRoomtypeImages = function (roomtype, category) {
    var self = this;
    var images = (roomtype && roomtype.images) || [];
    var filtered = images.filter(function (img) {
      return img.category === category && !self.getRoomPhotoMark(img);
    });
    var selected = this.getSelectedImages(filtered);
    // isSelected 가 하나도 없으면 카테고리 전체를 sortOrder 순으로 폴백
    if (selected.length) return selected;
    return filtered.slice().sort(function (a, b) {
      return a.sortOrder - b.sortOrder;
    });
  };

  // 객실 평면도 소스.
  // 크롤러가 원본 객실 상세의 평면도 영역에서 이미지를 찾았을 때만 이 필드/카테고리를 채운다.
  BaseDataMapper.prototype.getRoomFloorplanImages = function (roomtype) {
    if (!roomtype) return [];

    var direct =
      roomtype.floorplanImages ||
      roomtype.floorplans ||
      (roomtype.floorplan && roomtype.floorplan.images) ||
      [];
    if (direct && !Array.isArray(direct)) direct = [direct];

    var selectedDirect = this.getSelectedImages(direct);
    if (direct.length) return selectedDirect.length ? selectedDirect : direct;

    var images = roomtype.images || [];
    var filtered = images.filter(function (img) {
      return /^(roomtype_)?floorplan$|^room_floorplan$|^floor_plan$/i.test(img.category || '');
    });
    var selected = this.getSelectedImages(filtered);
    return selected.length ? selected : filtered.slice();
  };

  BaseDataMapper.prototype.getRoomFloorplanImage = function (roomtype) {
    var images = this.getRoomFloorplanImages(roomtype);
    return images.length ? images[0] : null;
  };

  // ── 배경 이미지 유틸 ────────────────────────────────────
  // url 이 있으면 cover 배경, 없으면 매핑 위치 안내용 placeholder
  BaseDataMapper.prototype.setBackground = function (el, url, label) {
    if (!el) return;
    if (url) {
      el.style.backgroundImage = 'url(' + url + ')';
      el.style.backgroundRepeat = 'no-repeat';
      el.style.backgroundPosition = 'center';
      el.style.backgroundSize = 'cover';
      el.classList.remove('empty-image-placeholder');
    } else {
      ImageHelpers.applyBackgroundPlaceholder(el, label);
    }
  };

  // ── 객실 썸네일 URL ─────────────────────────────────────
  // thumbnail 우선, 없으면 interior 첫 장으로 폴백
  BaseDataMapper.prototype.getRoomThumbUrl = function (roomtype) {
    var thumbs = this.getRoomtypeImages(roomtype, 'roomtype_thumbnail');
    if (thumbs.length && thumbs[0].url) return thumbs[0].url;
    var interiors = this.getRoomtypeImages(roomtype, 'roomtype_interior');
    return interiors.length ? interiors[0].url : '';
  };

  // ── 객실 슬라이드 공용 렌더러 ────────────────────────────
  // index.html / layout-map.html / room.html 하단이 같은 객실 카드 구조를 쓴다.
  // 원본(hillstay.kr) .room_list 마크업:
  //   .swiper-slide > a.link(카드 전체 덮개)
  //                 + .img(배경) > .over_box > div > p(room + strong 객실명) + em(구조)
  //                 + .txt_box > p > span.txt(객실명) + span.tag(구조)
  //
  // ⚠️ .over_box 는 hover 시에만 뜨는 흰 판이다(1023px 이하에서는 CSS 가 숨긴다).
  //    .txt_box 는 상시 노출이라 같은 값이 두 곳에 들어간다 — 원본 그대로다.
  //
  // 카드 제목은 getRoomMenuLabel() 이다 — 그룹이 있으면 그룹명, 없으면 객실명.
  // 링크도 getRoomMenuLink() 라 그룹이면 그 그룹의 첫 객실 상세로 간다.
  // (헤더 메뉴 / 객실 탭과 같은 규칙)
  BaseDataMapper.prototype.renderRoomSlides = function (selector) {
    var self = this;
    var roomtypes = this.getRoomtypes();

    document.querySelectorAll(selector).forEach(function (wrapper) {
      wrapper.innerHTML = '';

      // Room Preview 카드는 groupName 과 무관하게 **항상 전체 객실**을 깐다.
      // 그룹으로 접히는 곳은 헤더 ROOMS 메뉴와 객실 상세 탭뿐이고,
      // 카드는 저마다 자기 객실 상세로 연결한다.
      roomtypes.forEach(function (rt) {
        // 원본이 내려둔 객실은 카드도 내지 않는다 — 그룹도 없고 사진도 없으면 보여줄 게 없다.
        // (kalcamping: 원본 상세가 본문뿐인 껍데기. 백오피스는 숙소관리 DB 객실명을 합쳐
        //  보여주므로 이름만으로는 걸러지지 않는다)
        // 크롤러가 이름·사진을 못 읽은 경우는 groupName 이 남아 있어 여기서 걸리지 않는다.
        if (rt && !self.getRoomGroupName(rt) && !(rt.images || []).length) return;

        var name = self.getRoomtypeName(rt);
        if (!String(name).trim() || !rt) return;

        var href = './room.html?room_id=' + rt.id;
        var structure = self.formatRoomStructure(self.findRoomById(rt.id));

        var slide = document.createElement('div');
        slide.className = 'swiper-slide';

        var overlay = document.createElement('a');
        overlay.className = 'link';
        overlay.href = href;
        overlay.title = name;

        var imgBox = document.createElement('div');
        imgBox.className = 'img';
        self.setBackground(imgBox, self.getRoomThumbUrl(rt), '객실 이미지');

        // hover 오버레이 — room + 객실명 / 구조
        var overBox = document.createElement('div');
        overBox.className = 'over_box';
        var overInner = document.createElement('div');

        var overP = document.createElement('p');
        overP.appendChild(document.createTextNode('room '));
        var overStrong = document.createElement('strong');
        overStrong.textContent = name;
        overP.appendChild(overStrong);
        overInner.appendChild(overP);

        // 구조 문자열이 없으면 em 을 만들지 않는다 — 빈 줄만큼 여백이 생긴다
        if (structure) {
          var overEm = document.createElement('em');
          overEm.textContent = structure;
          overInner.appendChild(overEm);
        }

        overBox.appendChild(overInner);
        imgBox.appendChild(overBox);

        // 카드 하단 상시 노출 텍스트
        var txtBox = document.createElement('div');
        txtBox.className = 'txt_box';
        var p = document.createElement('p');

        var txtSpan = document.createElement('span');
        txtSpan.className = 'txt';
        txtSpan.textContent = name + ' ';
        p.appendChild(txtSpan);

        if (structure) {
          var tagSpan = document.createElement('span');
          tagSpan.className = 'tag';
          tagSpan.textContent = structure;
          p.appendChild(tagSpan);
        }

        txtBox.appendChild(p);

        slide.appendChild(overlay);
        slide.appendChild(imgBox);
        slide.appendChild(txtBox);
        wrapper.appendChild(slide);
      });
    });
  };

  // ── 부대시설 목록 ───────────────────────────────────────
  // displayOrder 는 문자열('0','1','2','4'…)로 내려오고 결번도 있다.
  // 숫자로 변환해 정렬하고, 값이 없는 항목은 뒤로 보낸다.
  // 헤더 서브메뉴 / index 카드 / facility 탭이 모두 이 순서를 쓴다.
  BaseDataMapper.prototype.getFacilities = function () {
    var list = (this.getProperty().facilities || []).slice();
    return list.sort(function (a, b) {
      var x = Number(a && a.displayOrder);
      var y = Number(b && b.displayOrder);
      if (isNaN(x) && isNaN(y)) return 0;
      if (isNaN(x)) return 1;
      if (isNaN(y)) return -1;
      return x - y;
    });
  };

  // ── 연락처 정규화 ────────────────────────────────────────
  // BFF의 property.contactPhone 은 문자열 배열(string[])로 내려온다.
  // 배포 시점 차이로 문자열/누락도 들어올 수 있으므로 셋 다 허용해 문자열 배열로 정규화한다.
  // 계약 타입(총판A/총판B/판매대행) 분기는 BFF가 판단하므로 템플릿은 받은 배열을 그대로 렌더링한다.
  BaseDataMapper.prototype.toPhoneList = function (value) {
    var fallbackPhone = '1833-9306';
    var list = [];
    if (Array.isArray(value)) {
      list = value.filter(function (v) {
        return typeof v === 'string' && v.trim();
      });
    } else if (typeof value === 'string' && value.trim()) {
      list = [value];
    }
    return list.length > 0 ? list : [fallbackPhone];
  };

  // ── SEO 메타태그 업데이트 ──────────────────────────────────────
  BaseDataMapper.prototype.updateMetaTags = function (pageSEO) {
    var hp = this.getHomepage();
    var globalSEO = (hp && hp.seo) || {};
    var finalSEO = Object.assign({}, globalSEO, pageSEO || {});

    if (Object.keys(finalSEO).length > 0) {
      this.updateSEOInfo(finalSEO);
    }
  };

  BaseDataMapper.prototype.updateSEOInfo = function (seo) {
    if (!seo) return;

    // name 기반 meta 태그를 upsert (값 없으면 태그 생성 안 함 → 빈 태그 방지)
    function upsertMetaByName(name, content) {
      if (!content) return;
      var meta = document.head.querySelector('meta[name="' + name + '"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    }

    if (seo.title) {
      var titleEl =
        document.querySelector('title[data-page-title]') || document.querySelector('title');
      if (titleEl) titleEl.textContent = seo.title;
    }

    upsertMetaByName('description', seo.description);
    upsertMetaByName('keywords', seo.keywords);
    upsertMetaByName('naver-site-verification', seo.naverSiteVerification);
    upsertMetaByName('google-site-verification', seo.googleSiteVerification);
  };

  global.BaseDataMapper = BaseDataMapper;
})(window);
