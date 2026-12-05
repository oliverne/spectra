import type { CatalogItem } from "./types";

export const componentsCatalog: CatalogItem[] = [
  {
    slug: "accordions",
    category: "components",
    bundles: ["base"],
    title: { en: "Accordions", ko: "아코디언" },
    summary: {
      en: "CSS-only collapsible panels using native `<details>` or checkbox/radio inputs.",
      ko: "네이티브 `<details>` 또는 체크박스/라디오 입력으로 동작하는 순수 CSS 접이식 패널입니다.",
    },
    description: {
      en: "Use native `<details class=\"accordion\">` with `<summary class=\"accordion-header\">` or hidden `<input type=\"checkbox\"|\"radio\">` siblings for CSS-only expand/collapse.",
      ko: "`<details class=\"accordion\">` 또는 숨겨진 체크박스/라디오를 사용해 자바스크립트 없이 아코디언을 구현할 수 있습니다.",
    },
    classes: [
      { name: ".accordion", description: { en: "Accordion item container", ko: "아코디언 항목 컨테이너" } },
      { name: ".accordion-header", description: { en: "Clickable summary/label trigger", ko: "클릭 가능한 헤더 트리거" } },
      { name: ".accordion-body", description: { en: "Collapsible content area", ko: "접히는 본문 영역" } },
    ],
    tokens: ["--spectra-space-1", "--spectra-space-2"],
    examples: [
      {
        id: "details-accordion",
        title: { en: "Native <details> Accordion", ko: "네이티브 <details> 아코디언" },
        minHeight: 190,
        html: `<details class="accordion" open>
  <summary class="accordion-header">
    ▸ What is Spectra?
  </summary>
  <div class="accordion-body">
    <p>Spectra is a pure CSS UI framework with <code>--spectra-*</code> custom properties and zero JavaScript runtime.</p>
  </div>
</details>
<details class="accordion">
  <summary class="accordion-header">
    ▸ Does it require Sass?
  </summary>
  <div class="accordion-body">
    <p>No. Every component is authored in standard CSS and bundled with Lightning CSS.</p>
  </div>
</details>`,
      },
    ],
  },
  {
    slug: "avatars",
    category: "components",
    bundles: ["base"],
    title: { en: "Avatars", ko: "아바타" },
    summary: {
      en: "Circular user thumbnails with initials, size scales, and presence dots.",
      ko: "이니셜, 크기 변형, 상태 표시 점을 지원하는 원형 사용자 아바타입니다.",
    },
    description: {
      en: "Supports `data-initial` fallback letters, four sizes (`avatar-xs` to `avatar-xl`), `.avatar-presence` statuses (`online`, `busy`, `away`), and `.avatar-icon`.",
      ko: "`data-initial` 이니셜, 4가지 크기(`avatar-xs`~`avatar-xl`), `.avatar-presence`(`online`, `busy`, `away`), `.avatar-icon`을 지원합니다.",
    },
    classes: [
      { name: ".avatar", description: { en: "Circular avatar container", ko: "원형 아바타 컨테이너" } },
      { name: ".avatar-xs / .avatar-sm / .avatar-lg / .avatar-xl", description: { en: "Size modifiers", ko: "크기 변형 클래스" } },
      { name: ".avatar-presence (.online / .busy / .away)", description: { en: "Status indicator dot", ko: "상태 표시 점" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-avatar-size", "--spectra-avatar-size-lg", "--spectra-color-success"],
    examples: [
      {
        id: "avatar-sizes",
        title: { en: "Sizes, Initials & Presence", ko: "크기, 이니셜 및 상태 표시" },
        minHeight: 110,
        html: `<div style="display:flex;gap:.75rem;align-items:center;">
  <figure class="avatar avatar-xl" data-initial="SP"></figure>
  <figure class="avatar avatar-lg" data-initial="YZ"><i class="avatar-presence online"></i></figure>
  <figure class="avatar" data-initial="UI"><i class="avatar-presence busy"></i></figure>
  <figure class="avatar avatar-sm" data-initial="CS"><i class="avatar-presence away"></i></figure>
  <figure class="avatar avatar-xs" data-initial="S"></figure>
</div>`,
      },
    ],
  },
  {
    slug: "badges",
    category: "components",
    bundles: ["base"],
    title: { en: "Badges", ko: "배지" },
    summary: {
      en: "Notification counters and indicator dots attached via `data-badge`.",
      ko: "`data-badge` 속성으로 알림 수나 상태 점을 표시하는 배지입니다.",
    },
    description: {
      en: "Add `.badge` and `data-badge=\"...\"` to buttons, avatars, or spans. Leave `data-badge` empty for a compact notification dot.",
      ko: "버튼, 아바타, 스팬에 `.badge`와 `data-badge`를 추가해 카운터 또는 빈 알림 점을 표시합니다.",
    },
    classes: [
      { name: ".badge[data-badge]", description: { en: "Anchored counter or dot", ko: "우상단 고정 카운터/점" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-on-accent-soft", "--spectra-z-index-1"],
    examples: [
      {
        id: "badge-examples",
        title: { en: "Counter & Dot Badges", ko: "카운터 및 점 배지" },
        minHeight: 90,
        html: `<div style="display:flex;gap:1.5rem;align-items:center;padding-top:.5rem;">
  <span class="badge" data-badge="8">Notifications</span>
  <button class="btn badge" data-badge="99+">Inbox</button>
  <button class="btn btn-primary badge" data-badge="">Updates</button>
  <figure class="avatar avatar-lg badge" data-initial="SP" data-badge="3"></figure>
</div>`,
      },
    ],
  },
  {
    slug: "bars",
    category: "components",
    bundles: ["base"],
    title: { en: "Bars", ko: "바 / 진행 바" },
    summary: {
      en: "Segmented progress bars and interactive-looking slider bars.",
      ko: "세그먼트형 진행 바와 슬라이더 바 컴포넌트입니다.",
    },
    description: {
      en: "Use `.bar` with `.bar-item` children to show single or multi-segment percentages, or add `.bar-slider` for thumb handles.",
      ko: "`.bar` 안에 `.bar-item`을 배치해 단일/다중 진행률을 표시하거나 `.bar-slider`로 핸들을 표시합니다.",
    },
    classes: [
      { name: ".bar / .bar-sm", description: { en: "Progress bar track", ko: "진행 바 트랙" } },
      { name: ".bar-item", description: { en: "Percentage fill segment", ko: "비율 채움 세그먼트" } },
      { name: ".bar-slider / .bar-slider-btn", description: { en: "Slider track and thumb button", ko: "슬라이더 트랙 및 핸들" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-muted"],
    examples: [
      {
        id: "bars-demo",
        title: { en: "Multi-segment & Slider Bar", ko: "다중 세그먼트 및 슬라이더 바" },
        minHeight: 140,
        html: `<div class="bar" style="margin-bottom:1rem;">
  <div class="bar-item" style="width:25%;">25%</div>
</div>
<div class="bar bar-sm" style="margin-bottom:1rem;">
  <div class="bar-item" style="width:45%;"></div>
  <div class="bar-item" style="width:25%;background:#818cf8;"></div>
</div>
<div class="bar bar-slider">
  <div class="bar-item" style="width:60%;">
    <button class="bar-slider-btn btn" role="slider"></button>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "breadcrumbs",
    category: "components",
    bundles: ["base"],
    title: { en: "Breadcrumbs", ko: "브레드크럼" },
    summary: {
      en: "Hierarchical navigation trail showing the current page location.",
      ko: "현재 페이지의 상위 계층 경로를 보여주는 탐색 트레일입니다.",
    },
    description: {
      en: "Render `<ul class=\"breadcrumb\">` with `<li class=\"breadcrumb-item\">` items.",
      ko: "`<ul class=\"breadcrumb\">`와 `<li class=\"breadcrumb-item\">`로 경로를 표시합니다.",
    },
    classes: [
      { name: ".breadcrumb", description: { en: "Breadcrumb list container", ko: "브레드크럼 목록 컨테이너" } },
      { name: ".breadcrumb-item", description: { en: "Individual path segment", ko: "개별 경로 항목" } },
    ],
    tokens: ["--spectra-color-text-muted", "--spectra-space-2"],
    examples: [
      {
        id: "breadcrumb-demo",
        title: { en: "Breadcrumb Trail", ko: "경로 탐색" },
        minHeight: 70,
        html: `<ul class="breadcrumb">
  <li class="breadcrumb-item"><a href="#home">Home</a></li>
  <li class="breadcrumb-item"><a href="#docs">Docs</a></li>
  <li class="breadcrumb-item"><a href="#components">Components</a></li>
  <li class="breadcrumb-item">Breadcrumbs</li>
</ul>`,
      },
    ],
  },
  {
    slug: "calendars",
    category: "components",
    bundles: ["base"],
    title: { en: "Calendars", ko: "캘린더" },
    summary: {
      en: "7-column date picker grid with today, range, and badge states.",
      ko: "오늘 날짜, 범위 선택, 배지 상태를 지원하는 7열 달력 그리드입니다.",
    },
    description: {
      en: "Supports `.calendar`, `.calendar-lg`, `.date-today`, `.calendar-range` (`.range-start`, `.range-end`), and `.prev-month`/`.next-month`.",
      ko: "`.calendar`, `.calendar-lg`, `.date-today`, `.calendar-range`(`.range-start`, `.range-end`) 등을 지원합니다.",
    },
    classes: [
      { name: ".calendar / .calendar-lg", description: { en: "Calendar container and large view", ko: "캘린더 컨테이너 및 대형 뷰" } },
      { name: ".calendar-date / .date-item", description: { en: "Date cell and button", ko: "날짜 셀 및 버튼" } },
      { name: ".date-today / .calendar-range / .range-start / .range-end", description: { en: "Date states and range highlight", ko: "오늘 및 범위 선택 상태" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-accent", "--spectra-color-border"],
    examples: [
      {
        id: "calendar-demo",
        title: { en: "Calendar with Range", ko: "범위 선택 캘린더" },
        minHeight: 300,
        html: `<div class="calendar" style="max-width:19rem;">
  <div class="calendar-nav navbar">
    <button class="btn btn-action btn-link btn-lg">←</button>
    <div class="navbar-primary">December 2026</div>
    <button class="btn btn-action btn-link btn-lg">→</button>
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
    slug: "cards",
    category: "components",
    bundles: ["base"],
    title: { en: "Cards", ko: "카드" },
    summary: {
      en: "Flexible content containers with header, media, body, and footer slots.",
      ko: "헤더, 이미지, 본문, 푸터 슬롯을 갖춘 유연한 콘텐츠 컨테이너입니다.",
    },
    description: {
      en: "Combine `.card` with `.card-image`, `.card-header`, `.card-body`, and `.card-footer`.",
      ko: "`.card` 내부에 `.card-image`, `.card-header`, `.card-body`, `.card-footer`를 조합합니다.",
    },
    classes: [
      { name: ".card", description: { en: "Bordered card surface", ko: "테두리가 있는 카드 컨테이너" } },
      { name: ".card-header / .card-title / .card-subtitle", description: { en: "Title and subtitle header", ko: "제목과 부제목 헤더" } },
      { name: ".card-body / .card-footer", description: { en: "Content and action footer", ko: "본문 및 액션 푸터" } },
    ],
    tokens: ["--spectra-color-background", "--spectra-color-border", "--spectra-border-radius"],
    examples: [
      {
        id: "card-demo",
        title: { en: "Product Card", ko: "프로덕트 카드" },
        minHeight: 260,
        html: `<div class="card" style="max-width:20rem;">
  <div class="card-image">
    <div style="height:110px;background:linear-gradient(135deg,#18181b,#3f3f46);display:flex;align-items:center;justify-content:center;color:#fafafa;font-weight:700;">Spectra UI</div>
  </div>
  <div class="card-header">
    <div class="card-title h5">Pure CSS Tokens</div>
    <div class="card-subtitle text-gray">Themeable at runtime</div>
  </div>
  <div class="card-body">
    Customize colors, spacing, and radii with standard CSS custom properties.
  </div>
  <div class="card-footer">
    <button class="btn btn-primary">Explore</button>
    <button class="btn btn-link">Docs</button>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "chips",
    category: "components",
    bundles: ["base"],
    title: { en: "Chips", ko: "칩" },
    summary: {
      en: "Compact pill tags for people, filters, and removable selections.",
      ko: "사용자, 필터, 삭제 가능한 선택 항목을 표현하는 칩 컴포넌트입니다.",
    },
    description: {
      en: "Combine `.chip` with `.avatar`, `.active`, or `.btn-clear` for compact interactive tags.",
      ko: "`.chip`에 `.avatar`, `.active`, `.btn-clear`를 조합해 태그와 필터를 구성합니다.",
    },
    classes: [
      { name: ".chip", description: { en: "Pill tag container", ko: "알약형 칩 컨테이너" } },
      { name: ".chip.active", description: { en: "Selected primary state", ko: "선택된 활성 상태" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-muted"],
    examples: [
      {
        id: "chips-demo",
        title: { en: "Chips with Avatars & Close", ko: "아바타 및 닫기 칩" },
        minHeight: 80,
        html: `<div style="display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;">
  <span class="chip">Design Tokens</span>
  <span class="chip active">Pure CSS</span>
  <span class="chip">
    <figure class="avatar avatar-sm" data-initial="SP"></figure>
    Spectra Team
    <a href="#close" class="btn btn-clear" aria-label="Close" role="button"></a>
  </span>
</div>`,
      },
    ],
  },
  {
    slug: "dropdowns",
    category: "components",
    bundles: ["base"],
    title: { en: "Dropdowns", ko: "드롭다운" },
    summary: {
      en: "Hover and focus-triggered floating menus anchored to buttons.",
      ko: "버튼에 연결되어 호버 또는 포커스 시 열리는 플로팅 메뉴입니다.",
    },
    description: {
      en: "Wrap a trigger and `.menu` inside `.dropdown`. Use `.dropdown-right` for right-aligned menus or `.active` to keep it open.",
      ko: "`.dropdown` 안에 `.dropdown-toggle`과 `.menu`를 배치합니다. 우측 정렬은 `.dropdown-right`를 사용합니다.",
    },
    classes: [
      { name: ".dropdown / .dropdown-right", description: { en: "Dropdown anchor container", ko: "드롭다운 기준 컨테이너" } },
      { name: ".dropdown-toggle", description: { en: "Trigger element", ko: "트리거 요소" } },
    ],
    tokens: ["--spectra-z-index-2", "--spectra-shadow-sm"],
    examples: [
      {
        id: "dropdown-demo",
        title: { en: "Active & Hover Dropdown", ko: "드롭다운 메뉴" },
        minHeight: 200,
        html: `<div class="dropdown active">
  <a href="#dd" class="btn btn-primary dropdown-toggle" tabindex="0">
    Actions ▾
  </a>
  <ul class="menu">
    <li class="menu-item"><a href="#new">New Token</a></li>
    <li class="menu-item"><a href="#export">Export CSS</a></li>
    <li class="divider"></li>
    <li class="menu-item"><a href="#reset">Reset Defaults</a></li>
  </ul>
</div>`,
      },
    ],
  },
  {
    slug: "empty",
    category: "components",
    bundles: ["base"],
    title: { en: "Empty States", ko: "빈 상태" },
    summary: {
      en: "Centered placeholder panels for empty lists, search results, or onboarding.",
      ko: "빈 목록, 검색 결과 없음, 온보딩 화면을 위한 중앙 정렬 플레이스홀더입니다.",
    },
    description: {
      en: "Compose `.empty` with `.empty-icon`, `.empty-title`, `.empty-subtitle`, and `.empty-action`.",
      ko: "`.empty` 안에 `.empty-icon`, `.empty-title`, `.empty-subtitle`, `.empty-action`을 배치합니다.",
    },
    classes: [
      { name: ".empty", description: { en: "Centered empty state surface", ko: "중앙 정렬 빈 상태 컨테이너" } },
      { name: ".empty-icon / .empty-title / .empty-subtitle / .empty-action", description: { en: "Structured empty state slots", ko: "아이콘, 제목, 부제목, 액션 슬롯" } },
    ],
    tokens: ["--spectra-color-surface", "--spectra-space-5"],
    examples: [
      {
        id: "empty-demo",
        title: { en: "Empty Inbox State", ko: "빈 상태 예시" },
        minHeight: 240,
        html: `<div class="empty">
  <div class="empty-icon" style="font-size:2rem;">✉</div>
  <p class="empty-title h5">You have no new messages</p>
  <p class="empty-subtitle">Click the button below to start a conversation.</p>
  <div class="empty-action">
    <button class="btn btn-primary">Send a message</button>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "menus",
    category: "components",
    bundles: ["base"],
    title: { en: "Menus", ko: "메뉴" },
    summary: {
      en: "Vertical list menus with dividers, badges, and interactive items.",
      ko: "구분선, 배지, 선택 항목을 포함하는 수직 메뉴 리스트입니다.",
    },
    description: {
      en: "Use `<ul class=\"menu\">` with `.menu-item` entries, `.divider` separators, and `.menu-badge` metadata.",
      ko: "`<ul class=\"menu\">` 안에 `.menu-item`, `.divider`, `.menu-badge`를 배치합니다.",
    },
    classes: [
      { name: ".menu / .menu-nav", description: { en: "Menu surface or transparent nav menu", ko: "카드형 메뉴 또는 투명 네비게이션 메뉴" } },
      { name: ".menu-item / .menu-badge", description: { en: "Menu entry and right-aligned badge", ko: "메뉴 항목 및 우측 배지" } },
    ],
    tokens: ["--spectra-shadow-sm", "--spectra-color-background", "--spectra-color-surface-accent"],
    examples: [
      {
        id: "menu-demo",
        title: { en: "Menu with Badges & Divider", ko: "배지와 구분선이 있는 메뉴" },
        minHeight: 210,
        html: `<ul class="menu" style="max-width:16rem;">
  <li class="menu-item">
    <a href="#profile" class="active">Profile</a>
  </li>
  <li class="menu-item">
    <a href="#settings">Settings</a>
    <div class="menu-badge"><label class="label label-primary">2</label></div>
  </li>
  <li class="divider" data-content="WORKSPACE"></li>
  <li class="menu-item"><a href="#billing">Billing</a></li>
  <li class="menu-item"><a href="#logout">Sign out</a></li>
</ul>`,
      },
    ],
  },
  {
    slug: "meters",
    category: "components",
    bundles: ["base"],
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
    slug: "modals",
    category: "components",
    bundles: ["base"],
    title: { en: "Modals", ko: "모달" },
    summary: {
      en: "CSS-only dialog overlays controlled by `:target` or `.active`.",
      ko: "`:target` 또는 `.active` 클래스로 제어하는 순수 CSS 모달 다이얼로그입니다.",
    },
    description: {
      en: "Toggle `.modal` via URL fragment (`#modal-id`) or `.active`. Supports `.modal-sm`, `.modal-lg`, and `.modal-fullheight`.",
      ko: "URL 해시(`#modal-id`) 또는 `.active`로 `.modal`을 열고 닫습니다. `.modal-sm`, `.modal-lg`, `.modal-fullheight` 크기를 지원합니다.",
    },
    classes: [
      { name: ".modal / .modal.active", description: { en: "Fixed backdrop and modal root", ko: "고정 배경 및 모달 루트" } },
      { name: ".modal-overlay / .modal-container", description: { en: "Click-to-close overlay and dialog box", ko: "닫기 오버레이 및 다이얼로그 박스" } },
      { name: ".modal-header / .modal-body / .modal-footer", description: { en: "Dialog sections", ko: "헤더, 본문, 푸터 영역" } },
    ],
    tokens: ["--spectra-color-backdrop", "--spectra-shadow-xl", "--spectra-z-index-4"],
    examples: [
      {
        id: "modal-target",
        title: { en: "CSS :target Modal", ko: "CSS :target 모달 (클릭 가능)" },
        minHeight: 240,
        html: `<a class="btn btn-primary" href="#demo-modal">Open Modal</a>
<div class="modal" id="demo-modal">
  <a href="#close" class="modal-overlay" aria-label="Close"></a>
  <div class="modal-container">
    <div class="modal-header">
      <a href="#close" class="btn btn-clear float-right" aria-label="Close"></a>
      <div class="modal-title h5">Confirm Publish</div>
    </div>
    <div class="modal-body">
      <div class="content">This dialog opens and closes using pure CSS <code>:target</code> without JavaScript.</div>
    </div>
    <div class="modal-footer">
      <a href="#close" class="btn btn-primary">Confirm</a>
      <a href="#close" class="btn btn-link">Cancel</a>
    </div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "navs",
    category: "components",
    bundles: ["base"],
    title: { en: "Navs", ko: "네비게이션" },
    summary: {
      en: "Vertical sidebar navigation trees with active states and nested sub-navs.",
      ko: "활성 상태와 중첩 하위 메뉴를 지원하는 수직 네비게이션입니다.",
    },
    description: {
      en: "Nest `.nav` inside `.nav-item` to create clean multi-level sidebar navigation.",
      ko: "`.nav-item` 안에 `.nav`를 중첩해 다단계 사이드바 네비게이션을 만듭니다.",
    },
    classes: [
      { name: ".nav / .nav-item", description: { en: "Vertical nav list and item", ko: "수직 네비게이션 목록 및 항목" } },
      { name: ".nav-item.active", description: { en: "Bold active item", ko: "강조된 활성 항목" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-text-emphasis"],
    examples: [
      {
        id: "nav-tree",
        title: { en: "Nested Navigation", ko: "중첩 네비게이션" },
        minHeight: 190,
        html: `<ul class="nav" style="max-width:14rem;">
  <li class="nav-item"><a href="#elements">Elements</a></li>
  <li class="nav-item active">
    <a href="#components">Components</a>
    <ul class="nav">
      <li class="nav-item"><a href="#buttons">Buttons</a></li>
      <li class="nav-item"><a href="#cards">Cards</a></li>
      <li class="nav-item"><a href="#modals">Modals</a></li>
    </ul>
  </li>
  <li class="nav-item"><a href="#utilities">Utilities</a></li>
</ul>`,
      },
    ],
  },
  {
    slug: "pagination",
    category: "components",
    bundles: ["base"],
    title: { en: "Pagination", ko: "페이지네이션" },
    summary: {
      en: "Page number lists and previous/next split navigation.",
      ko: "페이지 번호 목록과 이전/다음 분할 네비게이션입니다.",
    },
    description: {
      en: "Use `.pagination` with `.page-item`, `.active`, `.disabled`, and `.page-prev` / `.page-next`.",
      ko: "`.pagination`에 `.page-item`, `.active`, `.disabled`, `.page-prev`/`.page-next`를 조합합니다.",
    },
    classes: [
      { name: ".pagination / .page-item", description: { en: "Pagination list and item", ko: "페이지네이션 목록 및 항목" } },
      { name: ".page-prev / .page-next", description: { en: "Split previous/next cards", ko: "좌/우 분할 이전·다음 카드" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-text-muted"],
    examples: [
      {
        id: "pagination-demo",
        title: { en: "Numeric & Prev/Next Pagination", ko: "숫자 및 이전/다음 페이지네이션" },
        minHeight: 150,
        html: `<ul class="pagination">
  <li class="page-item disabled"><a href="#prev" tabindex="-1">Previous</a></li>
  <li class="page-item active"><a href="#1">1</a></li>
  <li class="page-item"><a href="#2">2</a></li>
  <li class="page-item"><a href="#3">3</a></li>
  <li class="page-item"><span>...</span></li>
  <li class="page-item"><a href="#12">12</a></li>
  <li class="page-item"><a href="#next">Next</a></li>
</ul>
<ul class="pagination">
  <li class="page-item page-prev"><a href="#p"><div class="page-item-subtitle">Previous</div><div class="page-item-title h5">Layout</div></a></li>
  <li class="page-item page-next"><a href="#n"><div class="page-item-subtitle">Next</div><div class="page-item-title h5">Experimentals</div></a></li>
</ul>`,
      },
    ],
  },
  {
    slug: "panels",
    category: "components",
    bundles: ["base"],
    title: { en: "Panels", ko: "패널" },
    summary: {
      en: "Scrollable flex containers with pinned header, nav, and footer slots.",
      ko: "고정된 헤더, 탭, 푸터와 스크롤 본문을 제공하는 Flex 패널입니다.",
    },
    description: {
      en: "Ideal for chat threads, inspector drawers, and activity feeds using `.panel`, `.panel-header`, `.panel-nav`, `.panel-body`, and `.panel-footer`.",
      ko: "`.panel` 내부에 `.panel-header`, `.panel-nav`, `.panel-body`, `.panel-footer`를 배치해 채팅/인스펙터 패널을 구성합니다.",
    },
    classes: [
      { name: ".panel", description: { en: "Bordered flex column container", ko: "테두리가 있는 Flex 컬럼 패널" } },
      { name: ".panel-header / .panel-nav / .panel-body / .panel-footer", description: { en: "Pinned and scrollable slots", ko: "고정 및 스크롤 영역" } },
    ],
    tokens: ["--spectra-color-border", "--spectra-space-4"],
    examples: [
      {
        id: "panel-demo",
        title: { en: "Activity Panel", ko: "활동 패널" },
        minHeight: 240,
        html: `<div class="panel" style="max-width:22rem;height:210px;">
  <div class="panel-header"><div class="panel-title h6">Activity</div></div>
  <div class="panel-nav">
    <ul class="tab tab-block">
      <li class="tab-item active"><a href="#all">All</a></li>
      <li class="tab-item"><a href="#mentions">Mentions</a></li>
    </ul>
  </div>
  <div class="panel-body">
    <div class="tile tile-centered" style="padding:.4rem 0;">
      <div class="tile-content"><div class="tile-title">Tokens updated</div><small class="text-gray">2m ago</small></div>
    </div>
    <div class="tile tile-centered" style="padding:.4rem 0;">
      <div class="tile-content"><div class="tile-title">RTL bundle verified</div><small class="text-gray">10m ago</small></div>
    </div>
  </div>
  <div class="panel-footer">
    <button class="btn btn-primary btn-block btn-sm">Mark all read</button>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "popovers",
    category: "components",
    bundles: ["base"],
    title: { en: "Popovers", ko: "팝오버" },
    summary: {
      en: "Rich hover/focus card overlays positioned in four directions.",
      ko: "4방향으로 배치되는 호버/포커스 기반 카드 팝오버입니다.",
    },
    description: {
      en: "Place a `.popover-container` containing a `.card` next to a trigger inside `.popover`, with `.popover-right`, `.popover-bottom`, or `.popover-left`.",
      ko: "`.popover` 내부에 트리거와 `.popover-container`(`.card`)를 배치하며, `.popover-right`, `.popover-bottom`, `.popover-left` 방향을 지원합니다.",
    },
    classes: [
      { name: ".popover / .popover-{right,bottom,left}", description: { en: "Popover wrapper and placement", ko: "팝오버 래퍼 및 방향 지정" } },
      { name: ".popover-container", description: { en: "Animated floating card container", ko: "애니메이션 플로팅 카드 컨테이너" } },
    ],
    tokens: ["--spectra-z-index-3", "--spectra-control-width-sm", "--spectra-shadow-xl"],
    examples: [
      {
        id: "popover-demo",
        title: { en: "Hover Popover (Right)", ko: "호버 팝오버 (오른쪽)" },
        minHeight: 160,
        html: `<div class="popover popover-right" style="margin-top:2rem;">
  <button class="btn btn-primary">Hover or focus me</button>
  <div class="popover-container">
    <div class="card">
      <div class="card-header"><div class="card-title h6">Spectra Popover</div></div>
      <div class="card-body">Pure CSS hover and focus card overlay.</div>
    </div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "progress",
    category: "components",
    bundles: ["base"],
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
        minHeight: 90,
        html: `<div style="display:flex;flex-direction:column;gap:.75rem;max-width:20rem;">
  <progress class="progress" value="65" max="100"></progress>
  <progress class="progress" max="100"></progress>
</div>`,
      },
    ],
  },
  {
    slug: "steps",
    category: "components",
    bundles: ["base"],
    title: { en: "Steps", ko: "스텝" },
    summary: {
      en: "Linear multi-step progress indicators for wizards and checkouts.",
      ko: "마법사, 결제, 온보딩 흐름을 나타내는 단계별 진행 표시기입니다.",
    },
    description: {
      en: "Use `<ul class=\"step\">` with `<li class=\"step-item\">` and mark the current step with `.active`.",
      ko: "`<ul class=\"step\">`와 `<li class=\"step-item\">`을 사용하고 현재 단계에 `.active`를 추가합니다.",
    },
    classes: [
      { name: ".step / .step-item", description: { en: "Step track and step node", ko: "단계 트랙 및 개별 노드" } },
      { name: ".step-item.active", description: { en: "Current step marker", ko: "현재 진행 중인 단계" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-surface-muted"],
    examples: [
      {
        id: "steps-demo",
        title: { en: "4-Step Workflow", ko: "4단계 워크플로우" },
        minHeight: 90,
        html: `<ul class="step">
  <li class="step-item"><a href="#1">Install</a></li>
  <li class="step-item active"><a href="#2">Configure Tokens</a></li>
  <li class="step-item"><a href="#3">Build CSS</a></li>
  <li class="step-item"><a href="#4">Deploy</a></li>
</ul>`,
      },
    ],
  },
  {
    slug: "tabs",
    category: "components",
    bundles: ["base"],
    title: { en: "Tabs", ko: "탭" },
    summary: {
      en: "Horizontal navigation tabs with default and full-width block layouts.",
      ko: "기본 및 전체 너비 블록 레이아웃을 지원하는 가로형 탭입니다.",
    },
    description: {
      en: "Use `<ul class=\"tab\">` or `.tab-block` with `.tab-item` and `.active`.",
      ko: "`<ul class=\"tab\">` 또는 `.tab-block`에 `.tab-item`과 `.active`를 조합합니다.",
    },
    classes: [
      { name: ".tab / .tab-block", description: { en: "Tab strip and equal-width block variant", ko: "탭 바 및 균등 분할 블록 변형" } },
      { name: ".tab-item / .tab-action", description: { en: "Tab link item and right-aligned action slot", ko: "탭 항목 및 우측 액션 슬롯" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-border"],
    examples: [
      {
        id: "tabs-demo",
        title: { en: "Default & Block Tabs", ko: "기본 및 블록 탭" },
        minHeight: 130,
        html: `<ul class="tab" style="margin-bottom:1rem;">
  <li class="tab-item active"><a href="#overview">Overview</a></li>
  <li class="tab-item"><a href="#tokens" class="badge" data-badge="7">Tokens</a></li>
  <li class="tab-item"><a href="#rtl">RTL</a></li>
</ul>
<ul class="tab tab-block">
  <li class="tab-item active"><a href="#css">Standard CSS</a></li>
  <li class="tab-item"><a href="#exp">Experimentals</a></li>
  <li class="tab-item"><a href="#icons">Icons</a></li>
</ul>`,
      },
    ],
  },
  {
    slug: "tiles",
    category: "components",
    bundles: ["base"],
    title: { en: "Tiles", ko: "타일" },
    summary: {
      en: "Repeatable horizontal media-object rows for lists, files, and contacts.",
      ko: "목록, 파일, 연락처 행을 구성하는 가로형 미디어-콘텐츠 타일입니다.",
    },
    description: {
      en: "Combine `.tile` (or `.tile-centered`) with `.tile-icon`, `.tile-content`, and `.tile-action`.",
      ko: "`.tile`(또는 `.tile-centered`) 안에 `.tile-icon`, `.tile-content`, `.tile-action`을 배치합니다.",
    },
    classes: [
      { name: ".tile / .tile-centered", description: { en: "Flex media row container", ko: "가로 정렬 미디어 행" } },
      { name: ".tile-icon / .tile-content / .tile-action", description: { en: "Leading icon, body, and trailing actions", ko: "아이콘, 본문, 우측 액션 슬롯" } },
    ],
    tokens: ["--spectra-space-2", "--spectra-space-4"],
    examples: [
      {
        id: "tiles-demo",
        title: { en: "Contact & File Tiles", ko: "연락처 및 파일 타일" },
        minHeight: 150,
        html: `<div class="tile tile-centered" style="margin-bottom:.75rem;">
  <div class="tile-icon"><figure class="avatar" data-initial="SP"></figure></div>
  <div class="tile-content">
    <div class="tile-title">spectra.min.css</div>
    <small class="tile-subtitle text-gray">78.2 kB · 12.8 kB gzipped</small>
  </div>
  <div class="tile-action"><button class="btn btn-primary btn-sm">Inspect</button></div>
</div>
<div class="tile tile-centered">
  <div class="tile-icon"><figure class="avatar" data-initial="RT"></figure></div>
  <div class="tile-content">
    <div class="tile-title">spectra-rtl.min.css</div>
    <small class="tile-subtitle text-gray">78.3 kB · RTL overrides</small>
  </div>
  <div class="tile-action"><button class="btn btn-link btn-sm">⋮</button></div>
</div>`,
      },
    ],
  },
  {
    slug: "timelines",
    category: "components",
    bundles: ["base"],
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
        minHeight: 180,
        html: `<div class="timeline">
  <div class="timeline-item">
    <div class="timeline-left"><a class="timeline-icon" href="#1"></a></div>
    <div class="timeline-content">
      <div class="tile-title"><strong>Phase 01–04</strong> · Pure CSS Migration</div>
      <div class="tile-subtitle text-gray">Base components and RTL complete</div>
    </div>
  </div>
  <div class="timeline-item">
    <div class="timeline-left"><a class="timeline-icon icon-lg" href="#2">✓</a></div>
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
    slug: "toasts",
    category: "components",
    bundles: ["base"],
    title: { en: "Toasts", ko: "토스트" },
    summary: {
      en: "Alert and notification banners in neutral and semantic colors.",
      ko: "중립 및 시맨틱 색상의 알림 배너 컴포넌트입니다.",
    },
    description: {
      en: "Use `.toast` with optional `.toast-primary`, `.toast-success`, `.toast-warning`, or `.toast-error` and `.btn-clear`.",
      ko: "`.toast`와 `.toast-primary`, `.toast-success`, `.toast-warning`, `.toast-error`, `.btn-clear`를 조합합니다.",
    },
    classes: [
      { name: ".toast", description: { en: "Default dark-tinted alert banner", ko: "기본 다크 틴트 알림 배너" } },
      { name: ".toast-primary / .toast-success / .toast-warning / .toast-error", description: { en: "Semantic toast variants", ko: "시맨틱 토스트 변형" } },
    ],
    tokens: [
      "--spectra-color-toast-dark",
      "--spectra-color-toast-primary",
      "--spectra-color-toast-success",
      "--spectra-color-toast-warning",
      "--spectra-color-toast-error",
    ],
    examples: [
      {
        id: "toasts-demo",
        title: { en: "Semantic Toasts", ko: "시맨틱 토스트" },
        minHeight: 200,
        html: `<div style="display:flex;flex-direction:column;gap:.5rem;">
  <div class="toast"><button class="btn btn-clear float-right"></button>Default toast notification.</div>
  <div class="toast toast-primary"><button class="btn btn-clear float-right"></button>Primary toast with <a href="#link">action link</a>.</div>
  <div class="toast toast-success"><button class="btn btn-clear float-right"></button>Build succeeded with 0 errors.</div>
  <div class="toast toast-error"><button class="btn btn-clear float-right"></button>Invalid token value detected.</div>
</div>`,
      },
    ],
  },
  {
    slug: "tooltips",
    category: "components",
    bundles: ["base"],
    title: { en: "Tooltips", ko: "툴팁" },
    summary: {
      en: "CSS-only attribute-driven tooltips in four directions.",
      ko: "`data-tooltip` 속성으로 4방향에 표시되는 순수 CSS 툴팁입니다.",
    },
    description: {
      en: "Add `.tooltip` and `data-tooltip=\"...\"` to any element. Use `.tooltip-right`, `.tooltip-bottom`, or `.tooltip-left` for placement.",
      ko: "요소에 `.tooltip`과 `data-tooltip`을 추가합니다. 방향은 `.tooltip-right`, `.tooltip-bottom`, `.tooltip-left`로 지정합니다.",
    },
    classes: [
      { name: ".tooltip[data-tooltip]", description: { en: "Top tooltip by default", ko: "기본 상단 툴팁" } },
      { name: ".tooltip-{right,bottom,left}", description: { en: "Directional placement", ko: "방향 지정 클래스" } },
    ],
    tokens: ["--spectra-color-tooltip", "--spectra-z-index-3"],
    examples: [
      {
        id: "tooltips-demo",
        title: { en: "4-Direction Tooltips", ko: "4방향 툴팁 (호버)" },
        minHeight: 110,
        html: `<div style="display:flex;flex-wrap:wrap;gap:.75rem;padding:1.75rem 0 .75rem;">
  <button class="btn tooltip" data-tooltip="Top tooltip">Top</button>
  <button class="btn tooltip tooltip-right" data-tooltip="Right tooltip">Right</button>
  <button class="btn tooltip tooltip-bottom" data-tooltip="Bottom tooltip">Bottom</button>
  <button class="btn tooltip tooltip-left" data-tooltip="Left tooltip">Left</button>
</div>`,
      },
    ],
  },
];
