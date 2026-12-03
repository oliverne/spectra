# 진행 상태

갱신일: 2026-12-03

## 현재

- 요청 범위: **Phase 06(구 도구 제거·CI·`spectra.css` 배포물 계약 확정)**를 완료했다(2026-12-03). 상세 기록은 [phase-06-cleanup-release.md](phase-06-cleanup-release.md)에 있다.
  - Phase 05 변경 사항을 `33ec1e9`로 먼저 커밋했다.
  - 레거시 시각 회귀 기준선(`dist/spectre{,-exp,-icons}.css`)을 `tests/fixtures/legacy/`로 이관하고, `dist/spectre*.min.css`, `gulpfile.js`, `.csscomb.json`, `.hound.yml`, `.scss-lint.yml`, `bower.json`, `src/**/*.scss`, `scripts/css-migration.mts`, `tests/build/css-migration.test.ts`, `.agents/skills/spectra-css-migration/`, `build/`를 제거했다.
  - `LICENSE`와 `CHANGELOG.md`의 기존 Spectre.css 이력, CSS 배너 출처, `README.md`/문서의 파생 명시는 보존했다.
  - `package.json`(`name: "spectra.css"`, `version: "0.1.0"`, `main: "dist/spectra.css"`, `exports`, `files`, `contributors`, 구 Gulp/Sass/Pug `devDependencies` 제거), `scripts/build-css.mts`(출력 `dist/`), `scripts/sync-docs-css.mts`, `.gitignore`(`!.github/` 추가), `.github/workflows/ci.yml`, `README.md`, `AGENTS.md`, `tests/build/css-build.test.ts`, `tests/visual/*.spec.ts`를 갱신했다.
  - 검증: `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm build:docs`, `pnpm check`(오류 0건, 경고 125건), `pnpm test`(15개 통과), `pnpm test:visual`(639개 통과), `pnpm pack --dry-run` 모두 통과했다.
- Phase 05(Astro 문서 사이트 및 사용 안내 교체)를 완료했다(2026-12-03). 기존 Pug/Gulp 기반 `docs/`를 폐기하고 `docs/`에 Astro 7(`7.4.14`) 정적 사이트(`@spectra/docs`, 영어 기본 `/` + 한국어 `/ko/`)를 구축했으며, `README.md`를 Spectra 명칭·토큰·명령·원본 출처 기준으로 갱신했다.
- 선행 이관: `docs/src/css/spectra-rtl.css` → `src/spectra-rtl.css`, `docs/dist/spectre-rtl.css` → `tests/fixtures/legacy/spectre-rtl.css`(SHA-256 `3be6f9f2…` 유지). `scripts/build-css.mts`, `package.json`, `biome.json`, `tests/build/css-build.test.ts`, `tests/visual/rtl.spec.ts` 경로를 갱신해 Phase 01–04 계약을 100% 보존했다.
- Astro 문서 사이트: `scripts/sync-docs-css.mts`로 `spectra{,-exp,-icons,-rtl}{,.min}.css`를 `docs/public/spectra/`에 동기화하며, `BaseLayout`/`DocsLayout`/`PreviewFrame`(격리 iframe + 실시간 `--spectra-*` 주입 + Preview/Code 탭 + 복사)/`ThemeBar`/`SearchModal`(`Cmd+K`)를 구현했다.
- 콘텐츠 커버리지: 랜딩 페이지, 컴포넌트 갤러리(`/gallery`), 라이브 토큰 커스터마이저(`/tokens`, `src/tokens.css` 자동 파싱), 39개 순수 CSS 아이콘 탐색기(`/icons`), 가이드 4종, Elements(8)·Layout(3)·Components(20)·Experimentals(12)·Utilities(9)·RTL(1) 전 53개 레퍼런스 페이지를 EN/KO 양방향으로 구축해 총 123개 정적 페이지를 생성했다.
- Phase 04(experimentals·icons·RTL) 완료(2026-12-02). 패킷 0–8이 모두 완료됐다.
- Phase 04 패킷 2(carousels·filters)를 완료했다(2026-12-02). `src/tokens.css`에 `--spectra-color-indicator`, `--spectra-color-indicator-soft` 2개를 추가했고, `src/experimentals/carousels.css`(8×2 `:checked` 확장·`carousel-slidein`/`carousel-slideout`)·`filters.css`(#tag-0..8 nav 9 + #tag-1..8 body 8)를 작성했다. 실패 우선 30개 중 24개 실패·6개 통과, 구현 후 30개 통과.
- Phase 04 패킷 3(comparison-sliders·viewer-360)을 완료했다(2026-12-02). `src/tokens.css`에 `--spectra-color-backdrop-dark`를 추가했고, `src/experimentals/comparison-sliders.css`(`first-run`·resizer·4방향 label)·`viewer-360.css`(36개 `[max="36"][value="1..36"]` 규칙, Lightning CSS 6자리 % 절단 수용)를 작성했다. 실패 우선 30개 중 26개 실패·4개 통과, 구현 후 30개 통과. WebKit에서 `<textarea>` resizer computed width(18px)·`80%` width(`300.796875px`) 반올림을 허용 범위로 검증했다.
- Phase 04 패킷 4(meters·progress·sliders)를 완료했다(2026-12-02). `src/experimentals/{meters,progress,sliders}.css`를 작성했다. 결정 13에 따라 UA pseudo-element(`::-webkit-meter-*`, `:-moz-meter-*`, `::-webkit-progress-*`, `::-moz-progress-bar`, `::-webkit-slider-thumb`, `::-moz-range-thumb`, `::-ms-thumb`)의 computed style 조회는 제외하고 pixel parity + 규칙 존재 + 호스트 요소 computed style로 검증했다(`::-ms-thumb`는 `verify` 정적 검사로만 확인). 실패 우선 45개 중 37개 실패·8개 통과, 구현 후 45개 통과.
- Phase 04 패킷 5(off-canvas·parallax·timelines)를 완료했다(2026-12-02). `src/tokens.css`에 `--spectra-color-backdrop-dark-soft`, `--spectra-color-text-shadow`, `--spectra-color-on-accent-faint`, `--spectra-shadow-xxl` 4개를 추가해 Phase 04 신규 토큰 7개를 모두 반영했다. `src/spectra-exp.css` import 순서를 레거시 12개 순서로 확정했다. 실패 우선 45개 중 36개 실패·9개 통과, 구현 후 45개 통과.
- Phase 04 패킷 6–7(icons core·navigation·action·object)을 완료했다(2026-12-02). `src/icons/{core,navigation,action,object}.css`가 색 토큰 없이 `--spectra-border-width-lg`만 참조해 base 번들 없이 단독 렌더링된다. 패킷 6 실패 우선 15개 중 12개 실패·3개 통과 → 15개 통과. 패킷 7 실패 우선(43개 클래스 확장) 15개 중 6개 실패·9개 통과 → 15개 통과. `scripts/css-migration.mts`의 `expandInsetShorthand`에 `border-color` shorthand 확장을 추가해 Lightning CSS가 `border-left-color`를 접을 때도 `verify`가 커버리지를 인정한다.
- Phase 04 패킷 8(RTL)을 완료했다(2026-12-02). `tests/visual/rtl.spec.ts` 5개 계약으로 `docs/dist/spectre-rtl.css` 대비 parity, `.table` 우측 정렬, off-canvas toggle/sidebar 우측 배치(sidebar 200px 유지)·닫힘/열림 위치, 물리 utility 불변, 비목표(timeline `left: 11px`, icons 미포함)를 검증했다. override 3개를 임시 주석 처리한 실패 우선에서 15개 중 9개 실패·6개 통과, 복원 후 15개 통과.
- `tests/build/css-build.test.ts`에 exp 12개·icons 4개·RTL source map 커버리지, carousel(`:first-of-type`/`:nth-of-type(2..8)`)·filter(9+8)·viewer-360(36) 루프 확장, icons `--spectra-border-width-lg` 단독 참조 검사를 추가했다.
- Phase 04 패킷 1을 완료했다(2026-12-01). `src/experimentals/autocomplete.css`가 `.is-focused` control shadow·입력 flex 배치·`.menu` 오버레이·oneline 줄바꿈을, `src/experimentals/calendars.css`가 7열 grid(14.28%)·nav/header·date-item 상태(today/focus/hover/active/badge/disabled/prev·next month)·range 3종(`::before` 50% 분할)·`calendar-lg`(5.5rem 셀, 7n 우측 테두리 제거, 마지막 행 하단 제거, 19px range 보정)을 평탄한 CSS로 옮겼다. 두 파일 모두 신규 토큰 없이 기존 토큰만 쓰고, `$secondary-color-light`(`#fefeff` hover 배경)만 대응 토큰이 없어 리터럴 + 주석으로 남겼다.
- `spec` 2개를 실패 우선으로 추가했다. 실패 우선 기록: 두 spec 30개 중 27개가 실패했고(외부 override 3건은 CSS 없이도 통과), 구현 후 30개가 모두 통과했다. 계약 5개씩: base+exp parity, exp 단독 parity, 상태·구조, 전역·중첩 token scope, 후행 외부 override.
- `verify`의 `unresolvedSassConstructs`가 주석 안의 `$variable`을 미해결 Sass로 오인했다. 주석을 제거한 소스를 검사하도록 고치고 회귀 테스트를 추가했다(calendars의 legacy 변수명 주석 때문).
- 패킷 1 시점 산출물: base 82,993바이트(불변), exp 6,637(압축 5,822), icons 161, rtl 89,917(압축 77,356). `pnpm check:phase1` 경고는 118건으로 늘었다(calendars의 legacy selector 순서 보존 4건).
- Phase 04 패킷 0을 완료했다(2026-12-01). `scripts/build-css.mts`가 엔트리 basename에서 출력 파일명을 유도하고 `buildAll()`로 base→exp→icons→rtl 4개 엔트리를 빌드한다. `scripts/css-migration.mts`에 `--bundle base|exp|icons`(기본 base)·`--entry`/`--legacy` override·문자열 변수 interpolation 치환을 추가했고, `%placeholder` 블록을 selector 경계 후보에서 제외해 carousels/filters가 `.carousel`/`.filter`에서 시작한다. `src/spectra-exp.css`·`src/spectra-icons.css`(banner만)·`docs/src/css/spectra-rtl.css`(base+exp import + override 3개)를 만들었고, `check:phase1`에 `src/spectra-exp.css`, `src/spectra-icons.css`, `src/icons`, `docs/src/css`를 추가했다. `src/experimentals`는 디렉터리가 생기는 패킷 1에서 추가한다.
- 패킷 0 시점 산출물: base 82,993바이트(Phase 03과 byte-identical), exp 167, icons 161, rtl 83,447(압축 71,655). RTL 번들의 `:root` 블록과 `--spectra-color-primary:` 선언은 각각 1개다.
- `inspect`로 exp 12개·icons 4개 경계를 확인했다: exp는 `.form-autocomplete`→`.calendar`→`.carousel`→`.comparison-slider`→`.filter`→`.meter`→`.off-canvas`→`.parallax`→`.progress`→`.slider`→`.timeline`→`.viewer-360`(nextComponent `null`), icons는 `.icon`(classes에 `icon`, `icon-2x`, `btn-lg`, `accordion`, `menu`, `toast`)→`.icon-arrow-down`→`.icon-resize-horiz`→`.icon-time`(nextComponent `null`)다.
- 실행 문서 리뷰를 마쳤고 문서만 수정했다(2026-10-25): 패킷 0 착수 전 planning 커밋 요구를 진입 조건에 명시, 결정 9의 근거 문구를 "minify 시 긴 percentage 리터럴 절단"으로 교정(`calc()` 폴딩 표현 제거), 패킷 5에 toggle 오프셋 토큰 `--spectra-space-2` 명시. 패킷 8의 `left: auto`·`10rem(200px)` 등 핵심 주장은 저장소 실측과 일치 확인.
- Phase 04 계약을 실측으로 고정했다. experimentals 12개는 1,078줄·Sass loop 3곳(carousel 8×2, filter 9+8, viewer 36)·`@extend` 4곳이며, icons는 클래스 48개(`.icon` + 크기 3 + 글리프 39 + 컴포넌트 5)다. RTL 차이는 `docs/dist/spectre-rtl.css` 기준 정확히 3개 규칙군(tables `text-align`, off-canvas toggle/sidebar의 좌우·`translateX` 부호)이다. `dist/spectre-exp.css` 27,587바이트·클래스 69·media 1, `dist/spectre-icons.css` 10,616바이트·media/keyframe 0.
- Phase 03을 다시 확인한 결과: `pnpm test` 14개, `pnpm test:visual` 423개, `pnpm check:phase1` 경고 114건, `pnpm build:phase1` 82,993/71,368/12,678바이트, `dist/spectre.css` SHA-256 `c7f773ca…fb924` 유지. Phase 03 커밋은 `9cf9df3`이고 작업 트리는 clean이다(`master`가 `origin/master`보다 5커밋 앞섬).
- Phase 01 완료. Node.js 24.21.0, pnpm 12.5.1, lockfile, Lightning CSS 시험 빌드, Biome, Vitest, Playwright를 도입했다.
- `layout` 패킷을 완료했다. `src/layout/layout.css`가 `.container`, grid 최대 폭, `.cols/.columns`, `.col-{1..12}`, `.col-auto`, `.col-*` responsive, `.show-*`/`.hide-*`를 `--spectra-space-2` gutter와 정적 480/600/840/960/1280px 경계로 옮겼다.
- `hero`, `navbar` 패킷을 완료했다. `src/layout/hero.css`가 `.hero`/`.hero-sm`/`.hero-lg` padding과 `.hero-body`의 `--spectra-space-2`를, `src/layout/navbar.css`가 `.navbar`, `.navbar-section`, `.navbar-section:not(:first-child):last-child`, `.navbar-center`, `.navbar-brand`의 `--spectra-font-size-lg`를 평탄한 CSS로 옮겼다. 두 컴포넌트에는 media query와 상태 선택자가 없다.
- `typography`, `asian`, `tables`, `media` 패킷을 완료했다. `src/components/typography.css`가 h1–h6/`.h1`–`.h6`, `p`, `abbr[title]`, `kbd`, `mark`, `blockquote`, 중첩 `ul`/`ol`, `dl`을 옮겼고, `src/components/asian.css`가 `html:lang(...)`/`.lang-*` CJK font-family와 ins/u·인접 del 규칙을 옮겼다. `src/components/tables.css`가 `.table` 상태 배경·테두리·스크롤을, `src/components/media.css`가 이미지·비디오 비율·figure를 옮겼다. 네 컴포넌트 모두 media query가 없다.
- `forms` 패킷을 완료했다. `src/components/forms.css`가 `.form-group`, `fieldset`/`legend`, `.form-label` 변형, `.form-input`/`textarea`/`.form-select`의 기본·focus·placeholder·size·disabled/readonly, icon wrapper, checkbox/radio/switch의 checked/indeterminate/active/focus/error, input group, validation state, horizontal/inline을 옮겼다. media query는 없다. `src/tokens.css`에 `--spectra-color-text-subtle`, `--spectra-color-border-dark`, `--spectra-color-success-surface`, `--spectra-color-error-surface`, `--spectra-control-icon-size`, `--spectra-control-padding-{x,y}{,-sm,-lg}`를 추가했다.
- `labels`, `codes` 패킷을 완료했다. `src/components/labels.css`가 `.label` 기본(배경·`--spectra-color-text-soft`·radius·padding·`inline-block`)과 `.label-rounded`, `primary`/`secondary`/`success`/`warning`/`error` 변형을 옮겼다. `src/components/codes.css`가 `code` 요소의 `font-size: 85%`, `.code`의 `position: relative`, `.code::before`의 `attr(data-lang)` 라벨, `.code code`의 block·스크롤·`--spectra-space-5` padding을 옮겼다. 두 컴포넌트 모두 media query·상태 선택자가 없다. `src/tokens.css`에 `--spectra-color-text-soft`, `--spectra-color-warning`, `--spectra-color-code`, `--spectra-color-code-surface`를 추가했다.
- `src/spectra.css`는 tokens, normalize/base, typography, asian, tables, buttons, forms, labels, codes, media, layout, hero, navbar, accordions, avatars, badges, breadcrumbs, bars, cards, chips, dropdowns, empty, menus, modals, navs, pagination, panels, popovers, steps, tabs, tiles, toasts, tooltips, animations, utilities 순서로 조립한다. `package.json`의 `check:phase1`은 `src/components`와 `src/utilities`를 포함한다.
- `animations`, `utilities` 패킷을 완료했다. `src/utilities/animations.css`가 `loading`·`slide-down` keyframes를, `src/utilities/{colors,cursors,display,divider,loading,position,shapes,text}.css`가 `.text-*`/`.bg-*`, cursor, display·assistive, divider, loading, clearfix·float·position·spacing, shape, text 유틸리티를 평탄한 CSS로 옮겼다. legacy `!important` 의미를 유지했고 media query는 없다. `src/tokens.css`에 `--spectra-color-border-light`와 `--spectra-color-text-{primary,secondary,gray,light,dark,success,warning,error}{,-hover,-visited}` 24개를 추가했다.
- 마이그레이션 도구를 확장했다. `verify`가 `--legacy-start`/`--legacy-end`로 명시 구간을 검사하고 `--target` 반복으로 분할 파일을 합산하며 `@keyframes` 이름 누락을 보고한다. selector 경계가 없는 animations·utilities를 정적 검사할 수 있다.
- Phase 03 정적 표면 패킷을 완료했다. `src/components/{breadcrumbs,cards,empty,panels,tiles}.css`가 breadcrumb separator·link 색, card section·image corner, empty spacing, panel flex·scroll, tile spacing·centered ellipsis를 옮겼다. 다섯 컴포넌트 모두 media query·상태 선택자가 없고 신규 토큰도 없다. `src/spectra.css`에 legacy 순서(breadcrumbs, cards, empty, panels, tiles)로 import했다.
- Phase 03 표시 단위 패킷을 완료했다. `src/components/avatars.css`가 4크기·`avatar-presence`(online/busy/away/기본)·`data-initial`·`avatar-icon` 레이어를, `src/components/badges.css`가 `[data-badge]`/빈 badge dot·`.btn`/`.avatar` 오버레이를, `src/components/chips.css`가 `.active`·내부 `.avatar` 음수 여백·`.btn-clear` scale을 옮겼다. 세 컴포넌트 모두 media query·상태 선택자가 없고 `!important`도 없다. `src/spectra.css`의 legacy 순서(avatars, badges, breadcrumbs, cards, chips, empty, …)를 유지했다. `src/tokens.css`에 `--spectra-color-on-accent-soft`, `--spectra-avatar-size{,-xs,-sm,-lg,-xl}`, `--spectra-control-width-{xs,sm,md,lg}`, `--spectra-z-index-{1,2,3,4}` 14개를 추가했고 avatar font-size는 `calc(size / 2)`로 전개했다.
- Phase 03 진행·탐색 패킷을 완료했다. `src/components/bars.css`가 `bar`/`bar-sm`·segment first/last radius·`bar-slider`·slider `:active` box-shadow를, `src/components/steps.css`가 connector·active marker·`~` 형제 색을, `src/components/navs.css`가 active weight·hover/focus·중첩 margin을, `src/components/pagination.css`가 active/disabled·prev/next·title/subtitle을 옮겼다. 네 컴포넌트 모두 media query가 없다. `src/spectra.css`의 legacy 순서(breadcrumbs, bars, cards, chips, empty, navs, pagination, panels, steps, tiles)를 유지했다. `src/tokens.css`에 nav active `darken($gray-color-dark, 10%)` 결과를 명시한 `--spectra-color-text-emphasis: #505c6e`를 추가했다.
- Phase 03 menus 패킷을 완료했다. `src/components/menus.css`가 panel background·`--spectra-shadow-sm`·`control-width-xs`·translateY, `menu-nav` 투명화, item link focus/hover/active·active 색, form control margin, `menu-badge` 절대 위치와 `.label` 여백을 옮겼다. media query·`!important`가 없다. `src/spectra.css`의 legacy 순서(empty, menus, modals…)를 유지했고 `src/tokens.css`에 `--spectra-shadow-sm`·`--spectra-shadow-lg`를 추가했다.
- Phase 03 tabs 패킷을 완료했다. `src/components/tabs.css`가 탭 하단 border·active(`.tab-item.active a`·`a.active`)·`tab-action`·`.btn-clear` 음수 margin·`tab-block` badge 위치·비-block badge `padding-right: 0`을 옮겼다. media query·`!important` 없이 기존 색·spacing·border 토큰만 사용했고, `$unit-1 - $border-width`·`$unit-2 - $border-width-lg`는 `calc()`로 보존했다. `src/spectra.css`의 legacy 순서(steps, tabs, tiles)를 유지했다.
- Phase 03 accordions 패킷을 완료했다. `src/components/accordions.css`가 `input:checked ~`·`details[open]`의 icon rotate(90deg)·body `max-height: 50rem`, 기본 `max-height: 0`·overflow hidden·transition `.25s`, `summary.accordion-header::-webkit-details-marker` 제거를 옮겼다. media query·`!important`가 없고 신규 토큰 없이 `--spectra-space-{1,2}`만 썰다. `src/spectra.css`의 legacy 첫 컴포넌트 위치(accordions, avatars…)를 유지했고 selector 순서를 그대로 보존해 `noDescendingSpecificity` 경고 3건이 추가됐다.
- Phase 03 오버레이 패킷(dropdowns, popovers)을 완료했다. `dropdowns.css`는 `.menu`의 animation·display·left/top·max-height·overflow, `.active`/`:focus`/`:hover` 표시, `dropdown-right`, btn-group 우측 radius를 옮겼고, `popovers.css`는 4방향 container 위치·transform·opacity·transition, `control-width-sm`·`z-index-3`, `.card`의 `shadow-variant(.2rem)`을 옮겼다. `--spectra-shadow-xl`을 추가했고 legacy selector 순서를 보존해 `noDescendingSpecificity` 경고가 2건 늘었다.
- Phase 03 modals 패킷을 완료했다. `modals.css`가 `:target`/`.active`의 display·opacity·z-index, overlay 배경·inset, container의 flex·shadow·max-width·padding, header/body/footer, `modal-sm`/`modal-lg`/`modal-fullheight`를 옮겼다. `--spectra-color-backdrop`을 추가했고 `--spectra-shadow-xl`을 popovers와 공유한다. legacy selector 순서 보존으로 경고 1건이 늘었다.
- Phase 03 toasts 패킷을 완료했다. `toasts.css`가 `.toast` base(배경·border·radius·padding·width), primary/success/warning/error variant, 링크 색·underline·상태 opacity, `.btn-clear` margin, 마지막 `p` margin을 옮겼다. `--spectra-color-toast-{dark,primary,success,warning,error}` 5개를 추가했고 신규 CSS 경고는 없다.
- Phase 03 tooltips 패킷을 완료했다. `tooltips.css`가 `::after` content·배경·4방향 위치·transform·transition·z-index, `[disabled]`/`.disabled`, multiline `white-space: pre`를 옮겼다. `--spectra-color-tooltip`을 추가했고 음수 offset은 `calc()`로 보존했다. 이로써 기본 컴포넌트 20개 전환이 끝났다.
- Phase 03 도구 보완을 완료했다. `legacySlice`가 selector 없는 다음 컴포넌트의 첫 `@keyframes`를 경계로 사용해 `inspect tooltips`가 utilities를 삼키지 않는다(classes 5개, scaffold 70줄). `pnpm test` 14개 통과, `pnpm check:phase1` 경고 108건 유지.
- 도구 경계 버그를 고쳤다. legacy 구간이 다음 컴포넌트의 부분 selector에서 끝날 때 그 클래스가 새던 문제를 `scripts/css-migration.mts`의 `legacySlice`가 마지막 완전한 규칙까지만 남기도록 수정했고, `tests/build/css-migration.test.ts`에 회귀 테스트를 추가했다.
- Lightning CSS가 `position: absolute`의 `top/right/bottom/left`를 `inset`으로 접어 정적 검사가 누락으로 오인했다. `inset`을 해당 longhand의 커버리지로 계산하도록 도구를 확장하고 `media` 회귀 테스트를 추가했다.
- `tests/visual/`의 layout 5개, hero 4개, navbar 4개, typography 4개, asian 5개, tables 5개, media 4개, forms 6개, labels 4개, codes 4개 계약이 Chromium/Firefox/WebKit에서 통과했다. computed style은 0.05px 허용 오차(빌드 float32 직렬화), pixel은 byte 비교다. asian font-family 문자열은 브라우저별 따옴표 정규화를 피해 정규식으로 비교한다. forms는 상태·validation·input group·token override·외부 override를 검증한다.
- WebKit은 `:root` custom property가 있을 때 단일 `<select>`의 `getComputedStyle`에서 rem 기반 값을 초기 16px root로 보고하지만, 실제 렌더링은 기존 20px root와 byte-identical이다. `tests/visual/forms.spec.ts`는 WebKit에서만 select computed style 비교를 제외하고 pixel 비교는 모든 브라우저에서 유지한다. CSS 보정은 실제 렌더링을 1.25배 확대해 회귀를 만들므로 넣지 않았다.
- 기존 Gulp/Sass, Pug, `dist/spectre*.css`, `docs/dist/spectre*.css`, 패키지 `main`은 유지했다. 레거시 일반 CSS SHA-256은 `c7f773ca3363bc5bd54b2849c0e37435c9e1afbb353fc1d79e16d422907fb924`로 변하지 않았다.
- 기존 Node Sass 4.14.1 기반 빌드는 Node.js 24/macOS arm64 환경에서 실행하지 못한다. Dart Sass 재컴파일도 검증하지 않았다.
- `pnpm approve-builds`가 비대화형 셸에서 `IO error: not a terminal`로 실패하면서 `pnpm-workspace.yaml`이 생성됐다. `allowBuilds`에서 `node-sass`는 `false`, 나머지(`core-js`, `es5-ext`, `fsevents`, `highlight.js`)는 `true`로 두어 install이 통과한다. node-sass는 darwin-arm64 바이너리 404와 python2 부재로 빌드할 수 없다.

## 검증

- `pnpm migrate:css verify` 16개(exp 12 + icons 4): 전부 `ok: true`.
- `pnpm check:phase1`: 통과. 경고 125건(Phase 03 114건 + calendars 4 + carousels 4 + comparison-sliders 1 + off-canvas `!important` 1 + 기타 legacy 순서 1).
- `pnpm test`: 2개 파일 25개 통과(`css-migration.test.ts` 14개 + `css-build.test.ts` 11개).
- `pnpm build:phase1`: 4개 엔트리 빌드 통과.
  - `spectra.css`: 83,308B (min 71,655B, gzip 12,731B, min gzip 12,043B)
  - `spectra-exp.css`: 31,531B (min 27,609B, gzip 4,467B, min gzip 4,251B)
  - `spectra-icons.css`: 12,080B (min 10,201B, gzip 1,830B, min gzip 1,722B)
  - `spectra-rtl.css`: 115,126B (min 99,430B, gzip 16,515B, min gzip 15,507B)
- `pnpm test:visual`: 세 브라우저(Chromium/Firefox/WebKit) 633개 전부 통과.
- `git diff --check`: 통과. `dist/*`, `docs/dist/*`, `docs/rtl.html`, `src/**/*.scss`, `package.json` 메타데이터, `pnpm-lock.yaml` 불변.
- Safari/iOS Safari 16.4 실기기 검증은 미수행(Playwright WebKit 결과로 대체하지 않음).

### 이전 검증 이력 (패킷 0–1 / Phase 03)

- `pnpm test`: 2개 파일 24개 통과(패킷 0 계약 9개 + 패킷 1 회귀 1개 추가).
- `pnpm test:visual`: 세 브라우저 453개 통과(Phase 03의 423개 + 신규 30개). 신규 30개는 autocomplete·calendars 각 15개다.
- `pnpm migrate:css verify autocomplete|calendars --bundle exp --target src/experimentals/<component>.css`: 모두 통과. 누락 클래스·keyframe·media query·표준 속성이 없다.
- `pnpm migrate:css inspect autocomplete|calendars --bundle exp`: `legacy.path`가 `dist/spectre-exp.css`, `nextComponent`가 각각 `calendars`·`carousels`다.
- `pnpm check:phase1`: 통과. 경고 118건(Phase 03의 114건 + calendars의 legacy selector 순서 4건).
- `pnpm test`: 2개 파일 23개 통과(Phase 03의 14개 + Phase 04 패킷 0 계약 9개). 실패 우선으로 8개가 실패했고(빌드 4·마이그레이션 4), 구현 후 23개가 모두 통과했다.
- `pnpm test:visual`: 세 브라우저 423개 통과(Phase 03과 동일, 회귀 없음).
- `pnpm check:phase1`: 통과. 경고 114건 유지(신규 경고 없음).
- `pnpm build:phase1`: 4개 엔트리 빌드. base 82,993/71,368바이트, exp 167/121, icons 161/113, rtl 83,447/71,655. 같은 입력으로 재빌드해도 4개 모두 byte-identical이다.
- `pnpm migrate:css inspect <component> --bundle exp|icons`: exp 12개·icons 4개 모두 `legacy`가 비어 있지 않고 `nextComponent`가 레거시 import 순서와 일치한다(각 번들의 마지막은 `null`). 반복 실행도 같은 결과다.
- `node scripts/css-migration.mts inspect carousels --bundle unknown`: `Invalid bundle: unknown. Expected one of base, exp, icons.`로 종료 코드 1.
- `git diff --check`: 통과. `dist/spectre*.css`와 `docs/dist/spectre-rtl.css` SHA-256은 기준선(`c7f773ca…`, `5bcabb6c…`, `d72b236a…`, `3be6f9f2…`)과 동일하다.
- `pnpm migrate:css verify layout --target src/layout/layout.css`: 통과.
- `pnpm migrate:css verify hero --target src/layout/hero.css`: 통과.
- `pnpm migrate:css verify navbar --target src/layout/navbar.css`: 통과.
- `pnpm migrate:css verify typography --target src/components/typography.css`: 통과.
- `pnpm migrate:css verify asian --target src/components/asian.css`: 통과.
- `pnpm migrate:css verify tables --target src/components/tables.css`: 통과.
- `pnpm migrate:css verify media --target src/components/media.css`: 통과(Lightning CSS의 `inset` 축약 인식 적용).
- `pnpm migrate:css verify forms --target src/components/forms.css`: 통과.
- `pnpm migrate:css verify labels --target src/components/labels.css`: 통과.
- `pnpm migrate:css verify codes --target src/components/codes.css`: 통과.
- `pnpm migrate:css verify breadcrumbs|cards|panels|tiles|empty --target src/components/<component>.css`: 모두 통과.
- `pnpm migrate:css verify avatars|badges|chips --target src/components/<component>.css`: 모두 통과(누락 클래스·media query·표준 속성 없음).
- `pnpm migrate:css verify bars|steps|navs|pagination --target src/components/<component>.css`: 모두 통과.
- `pnpm migrate:css verify menus --target src/components/menus.css`: 통과.
- `pnpm migrate:css verify tabs --target src/components/tabs.css`: 통과.
- `pnpm migrate:css verify accordions --target src/components/accordions.css`: 통과.
- `pnpm migrate:css verify dropdowns|popovers --target src/components/<component>.css`: 모두 통과.
- `pnpm migrate:css verify modals --target src/components/modals.css`: 통과.
- `pnpm migrate:css verify toasts --target src/components/toasts.css`: 통과.
- `pnpm migrate:css verify tooltips --target src/components/tooltips.css`: 통과.
- `pnpm migrate:css verify animations --target src/utilities/animations.css --legacy-start "@keyframes loading" --legacy-end ".text-primary"`: 통과.
- `pnpm migrate:css verify utilities --target src/utilities/{colors,cursors,display,divider,loading,position,shapes,text}.css --legacy-start ".text-primary"`: 통과(8개 target 합산).
- `pnpm migrate:css verify <component> --target src/_<component>.scss`: layout/hero/navbar/typography/asian/tables/media/forms/labels/codes 모두 의도대로 실패(잔존 Sass·breakpoint 누락 보고, 종료 코드 1).
- `pnpm check:phase1`: 통과. 경고 114건(레거시 `.show-*`/`.hide-*`의 의도된 `!important` 12건, typography 중첩 목록의 하위 명시도 선언 2건, forms 17건, utilities의 레거시 `!important` 77건, accordions 3건, popovers 2건, modals 1건).
- `pnpm build:phase1`: 통과. 일반 82,993바이트, 압축 71,368바이트, gzip 일반 12,678바이트. toasts 시점은 81,192/69,786/12,447바이트다.
- `pnpm test`: 2개 파일 14개 통과. source map의 `src/components/{typography,asian,tables,buttons,forms,labels,codes,media,avatars,badges,breadcrumbs,cards,chips,empty,panels,tiles}.css`, `src/layout/*.css`, `src/utilities/*.css` 포함 검사를 추가했다. range verify·keyframe 누락·다중 target·잘못된 start selector 회귀 검사를 추가했다.
- `pnpm test:visual`: 세 브라우저 423개 통과(기존 411 + tooltips 12). Phase 03 전체 계약이 통과했다.
- 실패 우선: labels/codes 두 spec 24개 중 18개, animations/utilities 두 spec 36개 중 33개, 정적 표면 5개 spec 60개 중 47개, 표시 단위 3개 spec 36개 중 27개, 진행·탐색 4개 spec 48개 중 36개, menus 12개 중 9개, tabs 12개 중 9개, accordions 12개 중 9개, dropdowns/popovers 24개 중 18개, modals 12개 중 9개, toasts 12개 중 9개, tooltips 12개 중 9개가 실패했다(각각 외부 override만 통과). 변환 후 423개가 모두 통과했다.
- `git diff --check`: 통과.
- Playwright Chromium/Firefox/WebKit 바이너리는 이전 세션에 설치했다.
- Safari/iOS Safari 16.4 실기기 검증은 미수행이다. Playwright WebKit 결과로 대체하지 않는다.

## 남은 결정

- WebKit의 select computed style 보고 차이는 실제 렌더링과 무관한 브라우저 동작이다. forms 테스트는 WebKit에서 select computed style만 제외하고 pixel 비교를 유지한다. Safari 실기기에서도 같은 현상인지 확인하려면 Phase 04–05의 실기기 검증이 필요하다.
- Phase 03 실행 문서에서 `src/elements/` 이동을 하지 않기로 결정했다(문서 사이트의 정보 구조와 소스 디렉터리를 분리). `typography`, `asian`, `tables`, `media`, `forms`, `labels`, `codes`는 기존 `src/components/`에 둔다.
- `margin: 0`·`margin: auto`는 computed shorthand가 브라우저 사용값(0px)으로 보고되고, 마지막 자식 padding과 `:not(:first-child)` 명시도는 실제 계산 결과가 다르다. Phase 03 계약은 longhand·실제 계산값을 확인하고 외부 override는 같은 selector로 작성한다.
- Firefox는 `small`의 80% font-size를 `12.7969px`로, WebKit은 중첩 `code`의 `line-height`를 `20.400002px`로 보고한다. labels/codes 계약은 절대값 대신 허용 오차와 line-height 비율(1.25/1.5)로 검증한다.
- Firefox/WebKit은 `text-*`의 em font-size를 `19.1875px`/`19.200001px`처럼 다르게 보고한다. 유틸리티 계약은 `toBeCloseTo` 허용 오차를 쓴다. `:visited`는 브라우저가 computed style을 숨기므로 규칙·토큰 존재만 정적으로 확인하고 hover/focus는 실제 상태로 비교한다.
- 표시 단위 계약은 grid fixture에서 item blockification을 고려한다. `.avatar`의 `inline-block`, `.chip`의 `inline-flex`는 grid item에서 `block`/`flex`로 계산되므로 display 단언을 두지 않고 parity·pixel로 확인한다. `top/right: 14.64%`는 layout unit(1/64px)으로 반올림되어 `toBeCloseTo` 허용 오차를 쓴다. `.chip`의 `font-size: 90%`는 root가 아니라 상속된 body 0.8rem 기준이다(14.4px).
- 진행·탐색 계약에서 `left/top/width`의 percentage는 세 브라우저 모두 used px로 반환된다(`left: -50%` → `-87px`, `width: 100%` → `174px`, `top: 50%` → `1px`). 계약은 픽셀 상수가 아니라 컨테이닝 박스와의 관계(`toBeCloseTo(box / 2)`)로 검증한다. `--spectra-space-1`은 20px root에서 4px이고, 같은 값의 `padding: 5px 5px`는 `5px`로 직렬화된다. slider z-index는 `:not(:last-child):first-child` 때문에 bar-item 2개 fixture로 확인한다.
- tabs 계약에서 `flex: 1 0 0`의 computed `flex-basis`는 `0%`가 아니라 `0px`다. 비-block 탭의 `.badge`는 `padding-right: 0`이 적용되어 padding shorthand가 4값으로 직렬화되므로, padding 계약은 `.badge`가 아닌 일반 link에서 확인한다.
- `details`를 다시 닫은 뒤 Firefox는 닫힌 하위 트리의 computed `max-height`를 `1000px`로, WebKit은 transition 중간값을 보고한다. accordions 계약은 닫힘을 `open` attribute 제거로 검증하고, closed `max-height: 0`은 초기 상태에서 확인한다. radio/checkbox uncheck 후 0은 세 브라우저에서 안정적이다.
- accordions는 legacy selector 순서(`input:checked ~` 규칙이 base `.accordion-body`보다 앞)를 보존해 `noDescendingSpecificity` 경고 3건이 추가됐다(경고 총 111건). 실제 명시도는 checked 규칙이 더 높아 cascade 결과는 레거시와 같다.
- tooltips 계약에서 `bottom: 100%`·`left: 50%`는 border가 아닌 client box 기준이므로 `clientWidth`/`clientHeight`와 비교한다. pseudo width는 shrink-to-fit이므로 translate tx는 computed width로 계산하고, focus/hover transition(.2s) 종료 후 opacity·transform을 읽는다. multiline은 실제 개행이 든 `data-tooltip`의 height 차이로 확인한다.
- toasts 계약에서 alpha 배경은 `rgba(48, 55, 66, 0.95)`처럼 직렬화되므로 채널·alpha 문자열로 비교한다. `.toast a:active`는 실제 pressed 상태 대신 `.active` 클래스로 같은 selector를 검증한다.
- modals 계약에서 `:target`은 `about:blank#target-modal`로 이동한 뒤 `setContent`해 URL fragment를 유지한다. `max-height: 100vh`는 computed style에서 viewport px로 보고되므로 `window.innerHeight`와 비교한다. `.modal-container` base 규칙이 변형·상태 규칙 뒤에 오는 legacy 순서로 `noDescendingSpecificity` 경고가 1건 늘었다.
- 오버레이 계약에서 grid item인 `.dropdown`·`.popover`는 `display: inline-block` 대신 `block`으로 계산되므로 display 단언을 두지 않는다. dropdown menu의 `top: 100%`는 computed style에 `100%`로 남고, `left: auto`는 사용값 px로 보고되므로 `offsetTop`·우측 정렬 관계로 검증한다. popover transform은 translate percentage가 px로 풀리고 `offsetHeight` 기준이므로 방향별 tx/ty를 container 높이와의 관계로 확인한다. `border: 0` 뒤 `border-top-width`만 바꾸면 style이 `none`이라 0px이 되므로 외부 override는 `border-top` shorthand를 쓴다.
- npm 식별자는 미확정이다. `spectra.css`는 후보이며 사용 가능 여부와 소유권은 Phase 06에서 확인한다.
- `pnpm-workspace.yaml`의 `allowBuilds`는 이번 세션에 생겼다. `node-sass` 거부는 이 환경 제약에 근거하며, Phase 06의 frozen clean install 전에 최종 allow/deny로 재검토한다.
- Pug 필터 대체 조합과 문서 빌드 전환은 Phase 05 범위다. 전체 문서 사이트가 새 빌드로 생성된 뒤 Phase 06에서 Gulp/Sass 제거 여부를 확정한다.
- autocomplete 입력은 `.form-autocomplete-input`이 flex container라 flex item이 되어 `display: inline-block`이 `block`으로 계산된다. 계약은 display 단언 대신 `flex`·기하 관계로 검증한다. Firefox는 `<input>`의 `line-height`를, Chromium/Firefox는 `margin: … auto`의 computed shorthand를 서로 다르게 보고하므로 두 속성은 단언하지 않는다.
- calendars의 range `::before`는 절대 위치 요소라 `left: 50%`나 `left: auto`가 사용값 px로 보고된다. `calendar-lg`는 셀에 1px 테두리가 있어 padding box 기준 오프셋이 border box 폭보다 1~2px 작다. 계약은 픽셀 상수 대신 컨테이너 폭과의 관계(±2px)로 검증한다.
- `$secondary-color-dark`(`#e5e5f9`)는 `--spectra-color-text-secondary`로, `$secondary-color-light`(`#fefeff`)는 대응 토큰이 없어 리터럴 + 주석으로 남겼다. 토큰 예산(7개)을 넘기지 않기 위한 결정이며 후속 audit 대상이다.
- 마이그레이션 도구의 selector 경계 탐지는 `%placeholder` 블록을 후보에서 제외한다(Sass는 `@extend`로만 출력하므로 legacy 번들에 존재하지 않는다). `@mixin`/`@function` 정의는 원래대로 건너뛰고, 어떤 후보도 찾지 못하면 slice를 만들지 않고 이유를 보고한다.
- `src/spectre-icons.scss`는 `icons/icons-core`를 import한다. 도구는 `icons/core`와 `icons/icons-core`를 같은 컴포넌트로 해소하고(`src/icons/_icons-core.scss`), `nextComponent`는 짧은 이름(`icons/navigation`)으로 보고한다.
- `check:phase1`에 없는 경로를 넣으면 Biome이 "no files were processed"류 오류로 실패한다. `src/experimentals`는 디렉터리가 생기는 패킷 1에서 추가한다.
- Phase 04 결정 18개를 [실행 문서](phase-04-experimentals-icons-rtl.md)에 고정했다. 핵심은 exp 번들의 토큰 비재선언(`var(--spectra-*, fallback)`), icons 단독 사용(base 불필요), RTL 별도 합본 + 3개 override(`left: auto` 필수), 반복 선택자의 확장 CSS 체크인, 산출물 경로 `build/phase-01/` 유지, `docs/src/css/spectra-rtl.css` 배치, UA pseudo-element의 pixel-only 예외, `animations: "disabled"` 캡처 정책이다. 신규 토큰은 `--spectra-color-indicator{,-soft}`, `--spectra-color-backdrop-dark{,-soft}`, `--spectra-color-text-shadow`, `--spectra-color-on-accent-faint`, `--spectra-shadow-xxl` 7개로 제한한다.

## 다음 단계

Phase 01–06이 모두 완료됐다. Safari/iOS Safari 16.4 실기기 검증은 아직 미수행이며, 원격 저장소 `push` 및 `npm publish`는 사용자 요청 시 별도로 진행한다.
