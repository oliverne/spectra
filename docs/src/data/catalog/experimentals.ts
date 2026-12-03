import type { CatalogItem } from "./types";

export const experimentalsCatalog: CatalogItem[] = [
  {
    slug: "autocomplete",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Autocomplete", ko: "자동완성" },
    summary: {
      en: "Multi-tag chip input paired with a suggestion menu dropdown.",
      ko: "다중 칩 입력과 추천 메뉴 드롭다운을 결합한 자동완성 컴포넌트입니다.",
    },
    description: {
      en: "Requires `spectra.css` and `spectra-exp.css`. Combine `.form-autocomplete`, `.form-autocomplete-input`, `.chip`, and `.menu`.",
      ko: "`spectra.css`와 `spectra-exp.css`가 필요합니다. `.form-autocomplete`, `.form-autocomplete-input`, `.chip`, `.menu`를 조합합니다.",
    },
    classes: [
      { name: ".form-autocomplete", description: { en: "Autocomplete wrapper", ko: "자동완성 루트 래퍼" } },
      { name: ".form-autocomplete-input / .is-focused", description: { en: "Flex chip + input container", ko: "칩과 입력창을 담는 Flex 컨테이너" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-focus"],
    examples: [
      {
        id: "autocomplete-demo",
        title: { en: "Tag Autocomplete", ko: "태그 자동완성" },
        bundles: ["base", "exp"],
        minHeight: 200,
        html: `<div class="form-autocomplete" style="max-width:22rem;">
  <div class="form-autocomplete-input form-input is-focused">
    <span class="chip">Pure CSS <a href="#rm" class="btn btn-clear" role="button"></a></span>
    <span class="chip">Tokens <a href="#rm" class="btn btn-clear" role="button"></a></span>
    <input class="form-input" type="text" placeholder="Add tag..." />
  </div>
  <ul class="menu">
    <li class="menu-item"><a href="#rtl"><div class="tile tile-centered"><div class="tile-content">RTL Support</div></div></a></li>
    <li class="menu-item"><a href="#icons"><div class="tile tile-centered"><div class="tile-content">CSS Icons</div></div></a></li>
  </ul>
</div>`,
      },
    ],
  },
  {
    slug: "calendars",
    category: "experimentals",
    bundles: ["base", "exp", "icons"],
    title: { en: "Calendars", ko: "캘린더" },
    summary: {
      en: "7-column date picker grid with today, range, and badge states.",
      ko: "오늘 날짜, 범위 선택, 배지 상태를 지원하는 7열 달력 그리드입니다.",
    },
    description: {
      en: "Supports `.calendar`, `.calendar-lg`, `.date-today`, `.date-range` (`.range-start`, `.range-end`), and `.prev-month`/`.next-month`.",
      ko: "`.calendar`, `.calendar-lg`, `.date-today`, `.date-range`(`.range-start`, `.range-end`) 등을 지원합니다.",
    },
    classes: [
      { name: ".calendar / .calendar-lg", description: { en: "Calendar container and large view", ko: "캘린더 컨테이너 및 대형 뷰" } },
      { name: ".calendar-date / .date-item", description: { en: "Date cell and button", ko: "날짜 셀 및 버튼" } },
      { name: ".date-today / .date-range / .range-start / .range-end", description: { en: "Date states and range highlight", ko: "오늘 및 범위 선택 상태" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-accent", "--spectra-color-border"],
    examples: [
      {
        id: "calendar-demo",
        title: { en: "Calendar with Range", ko: "범위 선택 캘린더" },
        bundles: ["base", "exp", "icons"],
        minHeight: 300,
        html: `<div class="calendar" style="max-width:19rem;">
  <div class="calendar-nav navbar">
    <button class="btn btn-action btn-link btn-lg"><i class="icon icon-arrow-left"></i></button>
    <div class="navbar-primary">December 2026</div>
    <button class="btn btn-action btn-link btn-lg"><i class="icon icon-arrow-right"></i></button>
  </div>
  <div class="calendar-container">
    <div class="calendar-header">
      <div class="calendar-date">Sun</div><div class="calendar-date">Mon</div><div class="calendar-date">Tue</div>
      <div class="calendar-date">Wed</div><div class="calendar-date">Thu</div><div class="calendar-date">Fri</div><div class="calendar-date">Sat</div>
    </div>
    <div class="calendar-body">
      <div class="calendar-date prev-month"><button class="date-item">29</button></div>
      <div class="calendar-date prev-month"><button class="date-item">30</button></div>
      <div class="calendar-date"><button class="date-item">1</button></div>
      <div class="calendar-date"><button class="date-item">2</button></div>
      <div class="calendar-date"><button class="date-item date-today">3</button></div>
      <div class="calendar-date"><button class="date-item">4</button></div>
      <div class="calendar-date"><button class="date-item">5</button></div>
      <div class="calendar-date"><button class="date-item">6</button></div>
      <div class="calendar-date calendar-range range-start"><button class="date-item">7</button></div>
      <div class="calendar-date calendar-range"><button class="date-item">8</button></div>
      <div class="calendar-date calendar-range"><button class="date-item">9</button></div>
      <div class="calendar-date calendar-range range-end"><button class="date-item">10</button></div>
      <div class="calendar-date"><button class="date-item">11</button></div>
      <div class="calendar-date"><button class="date-item">12</button></div>
    </div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "carousels",
    category: "experimentals",
    bundles: ["base", "exp", "icons"],
    title: { en: "Carousels", ko: "캐러셀" },
    summary: {
      en: "Pure CSS radio-driven slideshow supporting up to 8 slides.",
      ko: "라디오 입력으로 제어되는 최대 8슬라이드 순수 CSS 캐러셀입니다.",
    },
    description: {
      en: "Uses hidden `.carousel-locator` radio inputs and CSS sibling selectors (`#slide-1`..`#slide-8`) to animate slides without JavaScript.",
      ko: "숨겨진 `.carousel-locator` 라디오 입력과 형제 선택자를 사용해 JS 없이 슬라이드를 전환합니다.",
    },
    classes: [
      { name: ".carousel / .carousel-locator", description: { en: "Carousel container and radio locators", ko: "캐러셀 컨테이너 및 라디오 제어자" } },
      { name: ".carousel-container / .carousel-item", description: { en: "Slide viewport and individual slide", ko: "슬라이드 뷰포트 및 개별 슬라이드" } },
      { name: ".carousel-nav / .item-prev / .item-next", description: { en: "Dot navigation and prev/next arrows", ko: "하단 점 네비게이션 및 좌우 화살표" } },
    ],
    tokens: ["--spectra-color-indicator", "--spectra-color-indicator-soft"],
    examples: [
      {
        id: "carousel-demo",
        title: { en: "CSS-only 3-Slide Carousel", ko: "순수 CSS 캐러셀 (클릭 가능)" },
        bundles: ["base", "exp", "icons"],
        minHeight: 220,
        html: `<div class="carousel" style="max-width:26rem;">
  <input class="carousel-locator" id="slide-1" type="radio" name="carousel-radio" hidden checked />
  <input class="carousel-locator" id="slide-2" type="radio" name="carousel-radio" hidden />
  <input class="carousel-locator" id="slide-3" type="radio" name="carousel-radio" hidden />
  <div class="carousel-container" style="height:170px;">
    <figure class="carousel-item">
      <label class="item-prev btn btn-action btn-lg" for="slide-3"><i class="icon icon-arrow-left"></i></label>
      <label class="item-next btn btn-action btn-lg" for="slide-2"><i class="icon icon-arrow-right"></i></label>
      <div style="height:100%;background:linear-gradient(135deg,#5755d9,#818cf8);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;">Slide 1 · Pure CSS</div>
    </figure>
    <figure class="carousel-item">
      <label class="item-prev btn btn-action btn-lg" for="slide-1"><i class="icon icon-arrow-left"></i></label>
      <label class="item-next btn btn-action btn-lg" for="slide-3"><i class="icon icon-arrow-right"></i></label>
      <div style="height:100%;background:linear-gradient(135deg,#0284c7,#38bdf8);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;">Slide 2 · Design Tokens</div>
    </figure>
    <figure class="carousel-item">
      <label class="item-prev btn btn-action btn-lg" for="slide-2"><i class="icon icon-arrow-left"></i></label>
      <label class="item-next btn btn-action btn-lg" for="slide-1"><i class="icon icon-arrow-right"></i></label>
      <div style="height:100%;background:linear-gradient(135deg,#059669,#34d399);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;">Slide 3 · Zero Runtime</div>
    </figure>
  </div>
  <div class="carousel-nav">
    <label class="nav-item text-hide c-hand" for="slide-1">1</label>
    <label class="nav-item text-hide c-hand" for="slide-2">2</label>
    <label class="nav-item text-hide c-hand" for="slide-3">3</label>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "comparison-sliders",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Comparison Sliders", ko: "비교 슬라이더" },
    summary: {
      en: "Before/after split comparison using a CSS-resizable overlay.",
      ko: "CSS resize 속성을 이용해 전/후 화면을 비교하는 슬라이더입니다.",
    },
    description: {
      en: "Uses `.comparison-slider`, `.comparison-before`, `.comparison-after`, and `.comparison-resizer` (`resize: horizontal`).",
      ko: "`.comparison-slider`, `.comparison-before`, `.comparison-after`, `.comparison-resizer`를 조합해 가로 드래그 비교를 제공합니다.",
    },
    classes: [
      { name: ".comparison-slider", description: { en: "Comparison viewport container", ko: "비교 슬라이더 컨테이너" } },
      { name: ".comparison-before / .comparison-after", description: { en: "Layered before/after panels", ko: "전/후 비교 레이어" } },
      { name: ".comparison-resizer", description: { en: "Draggable resize handle", ko: "드래그 가능한 크기 조절 핸들" } },
    ],
    tokens: ["--spectra-color-backdrop-dark", "--spectra-space-4"],
    examples: [
      {
        id: "comparison-demo",
        title: { en: "Before / After Comparison", ko: "전/후 비교 슬라이더" },
        bundles: ["base", "exp"],
        minHeight: 190,
        html: `<div class="comparison-slider" style="max-width:24rem;height:160px;border-radius:.2rem;">
  <figure class="comparison-after">
    <div style="width:100%;height:100%;background:#18181b;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;">Dark Theme</div>
    <div class="comparison-label">After</div>
  </figure>
  <figure class="comparison-before">
    <div style="width:100%;height:100%;background:#f4f4f5;color:#18181b;display:flex;align-items:center;justify-content:center;font-weight:600;">Light Theme</div>
    <div class="comparison-label">Before</div>
    <textarea class="comparison-resizer" readonly></textarea>
  </figure>
</div>`,
      },
    ],
  },
  {
    slug: "filters",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Filters", ko: "필터" },
    summary: {
      en: "CSS-only category filtering via `#tag-0` through `#tag-8` radio inputs.",
      ko: "`#tag-0`~`#tag-8` 라디오 입력으로 동작하는 순수 CSS 카테고리 필터입니다.",
    },
    description: {
      en: "Combine `.filter-tag` radio inputs with `.filter-nav` chips and `.filter-body` items tagged with `data-tag=\"tag-1\"`..`\"tag-8\"`.",
      ko: "`.filter-tag` 라디오 입력, `.filter-nav` 칩, `data-tag` 속성이 있는 `.filter-body` 아이템을 조합합니다.",
    },
    classes: [
      { name: ".filter / .filter-tag", description: { en: "Filter wrapper and hidden radio states", ko: "필터 래퍼 및 숨겨진 라디오 상태" } },
      { name: ".filter-nav / .filter-body / .filter-item", description: { en: "Filter chips and filtered grid", ko: "필터 칩 네비게이션 및 필터링 아이템" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-space-2"],
    examples: [
      {
        id: "filter-demo",
        title: { en: "Interactive CSS Filter", ko: "순수 CSS 필터 (클릭 가능)" },
        bundles: ["base", "exp"],
        minHeight: 160,
        html: `<div class="filter">
  <input type="radio" id="tag-0" class="filter-tag" name="filter-radio" hidden checked />
  <input type="radio" id="tag-1" class="filter-tag" name="filter-radio" hidden />
  <input type="radio" id="tag-2" class="filter-tag" name="filter-radio" hidden />
  <div class="filter-nav">
    <label class="chip" for="tag-0">All</label>
    <label class="chip" for="tag-1">Core</label>
    <label class="chip" for="tag-2">Experimental</label>
  </div>
  <div class="filter-body columns" style="margin-top:.5rem;">
    <div class="column col-4 filter-item" data-tag="tag-1"><div class="card"><div class="card-body">Buttons (Core)</div></div></div>
    <div class="column col-4 filter-item" data-tag="tag-2"><div class="card"><div class="card-body">Carousel (Exp)</div></div></div>
    <div class="column col-4 filter-item" data-tag="tag-1"><div class="card"><div class="card-body">Forms (Core)</div></div></div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "meters",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Meters", ko: "미터" },
    summary: {
      en: "Styled native `<meter>` elements with low, optimum, and high ranges.",
      ko: "저/적정/고 범위에 따라 색상이 변하는 네이티브 `<meter>` 스타일입니다.",
    },
    description: {
      en: "Apply `.meter` to native `<meter>` elements to style track and value indicators consistently across browsers.",
      ko: "네이티브 `<meter>` 요소에 `.meter` 클래스를 추가해 일관된 트랙 및 값 표시를 제공합니다.",
    },
    classes: [{ name: ".meter", description: { en: "Styled native meter element", ko: "스타일이 적용된 meter 요소" } }],
    tokens: ["--spectra-color-success", "--spectra-color-warning", "--spectra-color-error"],
    examples: [
      {
        id: "meter-demo",
        title: { en: "Optimum, Suboptimum & Low Meters", ko: "상태별 미터" },
        bundles: ["base", "exp"],
        minHeight: 110,
        html: `<div style="display:flex;flex-direction:column;gap:.65rem;max-width:20rem;">
  <meter class="meter" value="80" min="0" max="100" low="30" high="75" optimum="85"></meter>
  <meter class="meter" value="50" min="0" max="100" low="30" high="75" optimum="85"></meter>
  <meter class="meter" value="20" min="0" max="100" low="30" high="75" optimum="85"></meter>
</div>`,
      },
    ],
  },
  {
    slug: "off-canvas",
    category: "experimentals",
    bundles: ["base", "exp", "icons"],
    title: { en: "Off-canvas", ko: "오프캔버스" },
    summary: {
      en: "CSS `:target` slide-out navigation sidebar that adapts at `960px`.",
      ko: "`960px` 이상에서 고정 사이드바로 전환되는 CSS `:target` 슬라이드 드로어입니다.",
    },
    description: {
      en: "Uses `.off-canvas`, `.off-canvas-toggle`, `.off-canvas-sidebar`, `.off-canvas-overlay`, and `.off-canvas-content`. Also adapts cleanly in `spectra-rtl.css`.",
      ko: "`.off-canvas`, `.off-canvas-toggle`, `.off-canvas-sidebar`, `.off-canvas-overlay`, `.off-canvas-content`를 조합합니다.",
    },
    classes: [
      { name: ".off-canvas / .off-canvas-sidebar-show", description: { en: "Layout root and desktop sticky mode", ko: "오프캔버스 루트 및 데스크톱 고정 모드" } },
      { name: ".off-canvas-toggle / .off-canvas-sidebar / .off-canvas-overlay", description: { en: "Toggle button, drawer, and backdrop", ko: "토글 버튼, 사이드바, 배경 오버레이" } },
    ],
    tokens: ["--spectra-space-2", "--spectra-color-surface", "--spectra-z-index-3"],
    examples: [
      {
        id: "offcanvas-demo",
        title: { en: "Off-canvas Drawer", ko: "오프캔버스 드로어" },
        bundles: ["base", "exp", "icons"],
        minHeight: 190,
        html: `<div class="off-canvas" style="height:170px;border:1px solid #dadee4;border-radius:.2rem;">
  <a class="off-canvas-toggle btn btn-primary btn-action" href="#oc-sidebar"><i class="icon icon-menu"></i></a>
  <div id="oc-sidebar" class="off-canvas-sidebar" style="padding:1rem;">
    <strong>Sidebar</strong>
    <ul class="nav">
      <li class="nav-item"><a href="#close">Overview</a></li>
      <li class="nav-item"><a href="#close">Tokens</a></li>
    </ul>
  </div>
  <a class="off-canvas-overlay" href="#close"></a>
  <div class="off-canvas-content" style="padding:1rem 1rem 1rem 3rem;">
    <p>Click the menu button to toggle the CSS-only off-canvas sidebar.</p>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "parallax",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Parallax", ko: "패럴랙스" },
    summary: {
      en: "3D perspective tilt card driven by pure CSS hover quadrants.",
      ko: "순수 CSS 호버 사분면으로 3D 기울기 효과를 내는 패럴랙스 카드입니다.",
    },
    description: {
      en: "Uses `.parallax`, `.parallax-content`, `.parallax-front` with 4 `.parallax-top-left`..`.parallax-bottom-right` hover zones.",
      ko: "`.parallax` 내부의 4개 사분면 호버 영역으로 카드의 3D 기울기와 그림자를 제어합니다.",
    },
    classes: [
      { name: ".parallax / .parallax-content", description: { en: "Perspective wrapper and inner stage", ko: "3D 원근 래퍼 및 콘텐츠 스테이지" } },
      { name: ".parallax-front / .parallax-back", description: { en: "Foreground title and background card", ko: "전면 제목 및 배경 레이어" } },
    ],
    tokens: ["--spectra-shadow-xxl", "--spectra-color-text-shadow"],
    examples: [
      {
        id: "parallax-demo",
        title: { en: "Hover 3D Tilt Card", ko: "호버 3D 패럴랙스 카드" },
        bundles: ["base", "exp"],
        minHeight: 200,
        html: `<div class="parallax" style="max-width:18rem;height:160px;">
  <div class="parallax-top-left" tabindex="1"></div>
  <div class="parallax-top-right" tabindex="2"></div>
  <div class="parallax-bottom-left" tabindex="3"></div>
  <div class="parallax-bottom-right" tabindex="4"></div>
  <div class="parallax-content">
    <div class="parallax-front"><h2>Spectra</h2></div>
    <div class="parallax-back">
      <div style="width:100%;height:160px;border-radius:.2rem;background:linear-gradient(135deg,#312e81,#5755d9);"></div>
    </div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "progress",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Progress", ko: "프로그레스" },
    summary: {
      en: "Styled native `<progress>` element for determinate and indeterminate states.",
      ko: "확정 및 불확정(로딩) 상태를 지원하는 네이티브 `<progress>` 스타일입니다.",
    },
    description: {
      en: "Add `.progress` to `<progress>` elements with or without a `value` attribute.",
      ko: "`<progress>` 요소에 `.progress` 클래스를 추가해 확정/무한 진행 상태를 표시합니다.",
    },
    classes: [{ name: ".progress", description: { en: "Styled native progress bar", ko: "스타일이 적용된 progress 요소" } }],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-muted"],
    examples: [
      {
        id: "progress-demo",
        title: { en: "Determinate & Indeterminate", ko: "확정 및 불확정 프로그레스" },
        bundles: ["base", "exp"],
        minHeight: 90,
        html: `<div style="display:flex;flex-direction:column;gap:.75rem;max-width:20rem;">
  <progress class="progress" value="65" max="100"></progress>
  <progress class="progress" max="100"></progress>
</div>`,
      },
    ],
  },
  {
    slug: "sliders",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "Sliders", ko: "슬라이더" },
    summary: {
      en: "Custom-styled `<input type=\"range\">` with optional tooltip.",
      ko: "커스텀 트랙/핸들과 툴팁을 지원하는 `<input type=\"range\">` 스타일입니다.",
    },
    description: {
      en: "Add `.slider` to `<input type=\"range\">` and optionally `.tooltip` for hover value previews.",
      ko: "`<input type=\"range\">`에 `.slider`를 추가하며 `.tooltip`과 함께 사용할 수 있습니다.",
    },
    classes: [{ name: ".slider", description: { en: "Styled range input", ko: "커스텀 range 입력" } }],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-muted"],
    examples: [
      {
        id: "slider-demo",
        title: { en: "Range Sliders", ko: "범위 슬라이더" },
        bundles: ["base", "exp"],
        minHeight: 100,
        html: `<div style="max-width:20rem;display:flex;flex-direction:column;gap:.75rem;">
  <input class="slider tooltip" type="range" min="0" max="100" value="50" data-tooltip="50%" />
  <input class="slider" type="range" min="0" max="100" value="30" disabled />
</div>`,
      },
    ],
  },
  {
    slug: "timelines",
    category: "experimentals",
    bundles: ["base", "exp", "icons"],
    title: { en: "Timelines", ko: "타임라인" },
    summary: {
      en: "Vertical chronological event feeds with icon markers and connectors.",
      ko: "아이콘 마커와 연결선으로 시간순 이벤트를 보여주는 타임라인입니다.",
    },
    description: {
      en: "Compose `.timeline` with `.timeline-item`, `.timeline-left`, `.timeline-icon` (or `.icon-lg`), and `.timeline-content`.",
      ko: "`.timeline` 내부에 `.timeline-item`, `.timeline-left`, `.timeline-icon`, `.timeline-content`를 배치합니다.",
    },
    classes: [
      { name: ".timeline / .timeline-item", description: { en: "Timeline list and event row", ko: "타임라인 목록 및 이벤트 행" } },
      { name: ".timeline-icon / .icon-lg", description: { en: "Dot or large icon node", ko: "점 또는 대형 아이콘 노드" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-border"],
    examples: [
      {
        id: "timeline-demo",
        title: { en: "Release Timeline", ko: "릴리스 타임라인" },
        bundles: ["base", "exp", "icons"],
        minHeight: 180,
        html: `<div class="timeline">
  <div class="timeline-item">
    <div class="timeline-left"><a class="timeline-icon" href="#1"></a></div>
    <div class="timeline-content">
      <div class="tile-title"><strong>Phase 01–04</strong> · Pure CSS Migration</div>
      <div class="tile-subtitle text-gray">Base, Experimentals, Icons, and RTL complete</div>
    </div>
  </div>
  <div class="timeline-item">
    <div class="timeline-left"><a class="timeline-icon icon-lg" href="#2"><i class="icon icon-check"></i></a></div>
    <div class="timeline-content">
      <div class="tile-title"><strong>Phase 05</strong> · Astro Documentation</div>
      <div class="tile-subtitle text-gray">Interactive gallery and live token customizer</div>
    </div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "viewer-360",
    category: "experimentals",
    bundles: ["base", "exp"],
    title: { en: "360° Viewer", ko: "360° 뷰어" },
    summary: {
      en: "Interactive 36-frame sprite rotation powered by CSS attribute selectors.",
      ko: "36프레임 스프라이트를 CSS 속성 선택자로 회전시키는 360° 뷰어입니다.",
    },
    description: {
      en: "Maps `.viewer-slider[max=\"36\"][value=\"1..36\"]` to sprite `background-position-y` offsets.",
      ko: "`.viewer-slider`의 `value=\"1\"`~`\"36\"` 속성에 따라 스프라이트 이미지의 수직 오프셋을 전환합니다.",
    },
    classes: [
      { name: ".viewer-360", description: { en: "360 viewer container", ko: "360 뷰어 컨테이너" } },
      { name: ".viewer-slider / .viewer-image", description: { en: "36-step range input and sprite canvas", ko: "36단계 슬라이더 및 스프라이트 캔버스" } },
    ],
    tokens: ["--spectra-space-4"],
    examples: [
      {
        id: "viewer-demo",
        title: { en: "36-Step Slider Mapping", ko: "36단계 뷰어 구조" },
        bundles: ["base", "exp"],
        minHeight: 130,
        html: `<div class="viewer-360" style="max-width:20rem;">
  <input class="viewer-slider slider" type="range" min="1" max="36" value="18" oninput="this.setAttribute('value', this.value)" />
  <div class="viewer-image" style="height:60px;background:linear-gradient(180deg,#e0e7ff,#5755d9);border-radius:.2rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;">36-frame sprite target</div>
</div>`,
      },
    ],
  },
];
