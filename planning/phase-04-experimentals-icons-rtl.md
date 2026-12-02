# Phase 04 — experimentals·icons·RTL

상태: 완료 (2026-12-02) · 확정 (2026-10-25), 패킷 0·1 완료(2026-12-01), 패킷 2–8 완료(2026-12-02). Phase 03(기본 컴포넌트 20개) 완료 후의 실행 계약이며, 승인된 결정을 그대로 고정한다.

## 목표

Phase 03까지 기본 번들(`src/spectra.css`)이 Pure CSS가 됐다. Phase 04는 남은 두 배포 번들과 RTL 합본을 표준 CSS로 전환한다.

- 12개 experimental 컴포넌트의 Sass loop·`@extend`·interpolation 결과를 명시적 CSS 규칙으로 펼친다.
- icons의 단독 사용 계약(기본 번들 없이 동작)을 보존한다.
- RTL의 방향 분기 3곳을 레거시와 동일하게 재현하고, 물리 방향 utility의 의미는 바꾸지 않는다.
- 새 엔트리 3개(exp, icons, rtl)가 결정적으로 빌드되고 source map이 실제 소스를 가리킨다.

완료의 의미는 "파일이 생겼다"가 아니라 아래 네 가지가 세 브라우저에서 확인된 상태다.

1. loop가 만든 선택자 범위(carousel 8, filter 9+8, viewer 36)가 전부 존재하고 상태 동작이 레거시와 같다.
2. icons 43개 클래스가 base 없이도 레거시와 같은 픽셀을 만들고, 크기·컴포넌트 통합 규칙이 유지된다.
3. RTL 합본이 `docs/dist/spectre-rtl.css`와 같은 computed style·픽셀을 만들고, 물리 utility는 바뀌지 않는다.
4. 기본 번들은 토큰 선언 추가 외에 규칙이 변하지 않아 기존 423개 계약이 그대로 통과한다.

## 진입 조건

- Phase 03 완료 커밋 `9cf9df3`, 작업 트리 clean. 이 실행 문서와 planning 갱신을 먼저 커밋한 뒤 패킷 0을 시작한다. 즉 구현 착수 시점의 작업 트리가 clean이어야 한다.
- `pnpm test` 14개, `pnpm test:visual` 423개, `pnpm check:phase1` 경고 114건, `pnpm build:phase1` 82,993/71,368/12,678바이트.
- Node.js `24.21.0`, pnpm `12.5.1`, `pnpm-lock.yaml` 불변.
- 레거시 기준선 SHA-256: `dist/spectre.css` `c7f773ca3363bc5bd54b2849c0e37435c9e1afbb353fc1d79e16d422907fb924`, `dist/spectre-exp.css` `5bcabb6c9a379b041f31091a22a565b1a4ae532c3406c37e971d8b49ade1abcd`, `dist/spectre-icons.css` `d72b236a82ad3e67585136a922eff2e1fdb83d4e78ae9e1c9b5e6f545a817cad`, `docs/dist/spectre-rtl.css` `3be6f9f256981af42270ebe142ce3af5816b7114e7125c1ca123fbacfedd6a0e`.
- 이 문서의 결정이 승인됐다. 결정을 바꾸려면 이 문서를 먼저 갱신한다.
- 패킷 0(도구·엔트리) 이전에는 `src/` 소스 CSS와 `scripts/` 빌드 스크립트를 변경하지 않는다.

## 확정 결정

| # | 항목 | 결정 | 근거·영향 |
| --- | --- | --- | --- |
| 1 | exp 번들 토큰 | `tokens.css`를 import하지 않고 `var(--spectra-*, fallback)`만 사용. `:root` 재선언 금지 | `plan.md`의 "실험적 번들은 토큰을 재선언하지 않는다". base와 함께 쓰면 토큰이, 단독이면 fallback이 값을 만든다 |
| 2 | icons 번들 토큰 | 아이콘은 색 토큰을 쓰지 않는다. 굵기만 `var(--spectra-border-width-lg, 0.1rem)` | `plan.md`의 "아이콘 단독 사용 보존". base 없이도 렌더링된다 |
| 3 | 산출물 경로 | `build/phase-01/spectra{,-exp,-icons,-rtl}.css{,.map,.min.css}` 유지 | 33개 spec이 경로를 참조한다. 디렉터리 rename은 Phase 06 배포물 전환에서 한 번만 |
| 4 | 소스 배치 | `src/experimentals/*.css`, `src/icons/{core,navigation,action,object}.css`, RTL은 `docs/src/css/spectra-rtl.css` | `plan.md`의 권장 구조. RTL은 배포 `dist` 대상이 아니라 docs 산출물이다 |
| 5 | RTL 구현 | 별도 합본 엔트리 + 최소 override 3개. `dir` 인식이나 logical properties 전환 없음 | 레거시 `rtl.html`에 `dir` 속성이 없고, LTR 동작·바이트를 바꾸지 않는다. 신규 의존성 없음 |
| 6 | RTL 범위 | 레거시 delta 3개만. `timelines`의 `left: 11px`, `comparison-slider`의 좌우 배치, 물리 utility는 미러하지 않는다 | 기존 동작 보존. 미러링 확대는 별도 설계 대상이며 Phase 04 비목표 |
| 7 | RTL 기준선 | `docs/dist/spectre-rtl.css`(base+exp 합본, icons 제외)를 parity 기준으로 사용 | 레거시 배포물 그대로. icons는 RTL 번들에 넣지 않는다 |
| 8 | 반복 범위 | carousel 8×2, filter 9+8, viewer 36을 **확장된 CSS로 체크인** | `plan.md`의 "CSS 규칙으로 펼친다. 별도 CSS 생성 DSL은 도입하지 않는다" |
| 9 | 정밀도 | viewer의 10자리 %가 6자리로 절단되는 것을 수용. computed는 허용 오차, 픽셀은 byte 비교 | Lightning CSS minify가 긴 percentage 리터럴을 6자리로 절단함을 실측 확인했다(`2.8571428571%` → `2.85714%`). 이 계약에 `calc()`은 등장하지 않는다. 오차는 1e-6% 수준 |
| 10 | 마이그레이션 도구 | `--bundle base\|exp\|icons`(기본 `base`) + `--entry`/`--legacy` override + 문자열 변수 interpolation 확장 | exp 12개·icons 4개를 기존 `inspect`/`verify` 흐름으로 검사한다 |
| 11 | spec 세분화 | 컴포넌트 1개당 spec 1개, 각 5개 계약 | Phase 03 관례 유지. 예상 visual 증가 180개(12×5×3) |
| 12 | fixture 조합 | parity는 base+exp 동시 로드, 추가로 exp 단독 fallback parity 1개씩 | 문서 사용 방식과 단독 배포 계약을 모두 검증한다 |
| 13 | UA pseudo-element | `::-webkit-progress-*`, `::-moz-progress-bar`, `::-webkit-meter-*`, `::-moz-range-thumb` 등은 pixel + 규칙 존재로만 검증 | computed style 접근이 불가능한 영역이다. **computed style parity 원칙의 명시적 예외** |
| 14 | 애니메이션 | 스크린샷은 Playwright `animations: "disabled"`, 전환은 종료 대기 후 캡처 | `:indeterminate`(1.5s infinite)·carousel(.75s)은 두 페이지 위상이 달라 byte 비교가 불가능하다 |
| 15 | icons 계약 | 43개 아이콘 클래스 전체 pixel + 크기 3종 + 컴포넌트 통합(accordion/btn/toast/menu/btn-lg) | 단독 번들의 실제 사용 표면을 모두 덮는다 |
| 16 | 신규 토큰 | 아래 7개만 추가. 그 외는 기존 토큰 재사용 | 토큰 목록은 "토큰" 절에 고정 |
| 17 | 스크립트 이름 | `build:phase1`, `check:phase1`, `test`, `test:visual` 유지 + 범위 확장 | rename은 Phase 06. 이번 phase에서 호출 계약을 흔들지 않는다 |
| 18 | 비목표 | `dist/*`, `docs/dist/*`, `docs/rtl.html`, `src/**/*.scss`, 패키지 metadata, lockfile 변경 금지 | Sass/Gulp 제거와 배포 계약은 Phase 06 |

## 번들 계약

### 엔트리

| 엔트리 | 배너 | import | 출력 |
| --- | --- | --- | --- |
| `src/spectra-exp.css` | `/*! Spectra Experimentals v0.1.0-dev \| Derived from Spectre.css v0.5.9 \| MIT License \| github.com/picturepan2/spectre */` | `./experimentals/<component>.css` 12개(레거시 순서) | `build/phase-01/spectra-exp{,.min}.css`, `.map` |
| `src/spectra-icons.css` | `/*! Spectra Icons v0.1.0-dev \| Derived from Spectre.css v0.5.9 \| MIT License \| github.com/picturepan2/spectre */` | `./icons/{core,navigation,action,object}.css` | `build/phase-01/spectra-icons{,.min}.css`, `.map` |
| `docs/src/css/spectra-rtl.css` | `/*! Spectra RTL v0.1.0-dev \| Derived from Spectre.css v0.5.9 \| MIT License \| github.com/picturepan2/spectre */` | `../../../src/spectra.css`, `../../../src/spectra-exp.css`, 이어서 RTL override 3개 | `build/phase-01/spectra-rtl{,.min}.css`, `.map` |
| `src/spectra.css` | 변경 없음 | Phase 03과 동일 | `build/phase-01/spectra{,.min}.css`, `.map` |

experimentals import 순서는 레거시 `src/spectre-exp.scss`를 그대로 따른다: autocomplete, calendars, carousels, comparison-sliders, filters, meters, off-canvas, parallax, progress, sliders, timelines, viewer-360.

- 엔트리는 banner → import만 담는다. RTL만 banner → import(base, exp) → override 3개 순서다.
- 상대 경로만 사용한다(`scripts/build-css.mts`가 비상대 import를 거부한다).
- `src/spectra-exp.css`는 `./tokens.css`를 import하지 않는다(결정 1).
- RTL 합본은 `src/spectra.css`를 import하므로 `:root` 토큰 블록이 정확히 1개다.

### 토큰

Phase 04에서 추가하는 토큰은 7개다. 값은 레거시 배포 CSS의 계산 결과를 그대로 옮긴다.

| 토큰 | 값 | 사용처 |
| --- | --- | --- |
| `--spectra-color-indicator` | `rgb(247 248 249 / 50%)` | carousel nav의 border·color (`rgba($gray-color-light, .5)`) |
| `--spectra-color-indicator-soft` | `rgb(247 248 249 / 25%)` | carousel nav hover 배경 (`rgba($gray-color-light, .25)`) |
| `--spectra-color-backdrop-dark` | `rgb(48 55 66 / 50%)` | comparison-slider label 배경 (`rgba($dark-color, .5)`) |
| `--spectra-color-backdrop-dark-soft` | `rgb(48 55 66 / 10%)` | off-canvas overlay (`rgba($dark-color, .1)`) |
| `--spectra-color-text-shadow` | `rgb(48 55 66 / 75%)` | parallax front text-shadow (`rgba($dark-color, .75)`) |
| `--spectra-color-on-accent-faint` | `rgb(255 255 255 / 35%)` | parallax 4방향 fade gradient (`rgba(#fff, .35)`) |
| `--spectra-shadow-xxl` | `0 1rem 2.1rem rgb(48 55 66 / 30%)` | parallax `.parallax-content` (`shadow-variant(1rem)`) |

- 기존 토큰 재사용: `--spectra-color-focus-ring`(control-shadow), `--spectra-color-primary-darker`(`darken($primary-color-dark, 5%)` 결과 `#3634d2`), `--spectra-color-primary-dark`(calendars active 배경 `#4b48d6`), `--spectra-color-text-subtle`, `--spectra-color-dark`, `--spectra-space-*`, `--spectra-border-*`, `--spectra-z-index-*`.
- `color-mix()`로 Sass 결과를 근사하지 않는다.
- 토큰 이름을 바꿔야 할 근거가 생기면 패킷 안에서 임의로 바꾸지 않고 `progress.md`에 기록한 뒤 이 문서를 갱신한다.
- 기본 번들은 `src/tokens.css`를 import하므로 토큰 7개만큼 커진다. 규칙 변경은 없어야 한다.

### RTL override 계약

`docs/src/css/spectra-rtl.css`의 override는 다음 3개 규칙군이 전부다. base 규칙 뒤에 오므로 같은 명시도에서 후행이 이긴다.

```css
/* 1. tables */
.table {
  text-align: right;
}

/* 2. off-canvas toggle */
.off-canvas .off-canvas-toggle {
  left: auto;
  right: var(--spectra-space-2, 0.4rem);
}

/* 3. off-canvas sidebar */
.off-canvas .off-canvas-sidebar {
  left: auto;
  right: 0;
  transform: translateX(100%);
}
```

- `left: auto`는 필수다. 레거시 RTL에는 `left` 선언 자체가 없다. `right`만 덮으면 fixed 사이드바에 `left: 0`과 `right: 0`이 동시에 적용돼 `width: auto`가 뷰포트 폭까지 늘어난다.
- `:target`/`.active`의 `transform: translateX(0)`과 `min-width: 960px` 분기의 `transform: none`은 방향 중립이므로 override하지 않는다.
- `.table`은 base의 `text-align: left`를 덮는다. 번들에 두 선언이 공존하는 것이 정상이며, 중복 제거를 위해 물리 방향을 `start`/`end`로 바꾸지 않는다(결정 5).
- transform의 진행 방향은 `translateX(100%)`(닫힘, 오른쪽으로 밀림)와 `translateX(0)`(열림)이다.
- 물리 방향 utility(`.text-left`, `.float-left`, `.ml-*`, `.pl-*` 등)는 override하지 않는다.

## Legacy 현황

### experimentals

`dist/spectre-exp.css` 27,587바이트(압축 23,711, gzip 4,234), 클래스 69개, keyframe 4개(`carousel-slidein`, `carousel-slideout`, `first-run`, `progress-indeterminate`), media query 1개(`min-width: 960px`).

| 컴포넌트 | 줄 | Sass 동적 구문 | 상태·생성 | companion |
| --- | --- | --- | --- | --- |
| autocomplete | 47 | `control-shadow` 1 | `.is-focused`, `.autocomplete-oneline` | `.form-input`, `.menu`, `.chip` |
| calendars | 222 | `control-shadow` 1, `darken()` 2 | `.active`, `.disabled`, `:hover`, `:focus`, `:active`, `:disabled`, `:nth-child`, `:nth-last-child`, `.calendar-lg`, `.date-today`, `.prev-month`, `.next-month`, `.range-start`, `.range-end`, `.badge` | `.badge` |
| carousels | 136 | `@extend` 2, loop 2, interpolation 4, `rgba()` 3 | `:checked` 8+8, `:hover`, keyframe 2 | 없음 |
| comparison-sliders | 116 | keyframe 1, `rgba()` 1 | `.comparison-resizer`, 4방향 label | 없음 |
| filters | 37 | `@extend` 2, loop 2, interpolation 4 | `#tag-0..8:checked` 9+8 | `.chip` |
| meters | 57 | 없음 | UA pseudo `::-webkit-meter-*`, `:-moz-meter-*` | 없음 |
| off-canvas | 95 | `@if $rtl` 2, `rgba()` 1, media 1 | `:target`, `.active`, `min-width: 960px` | 없음 |
| parallax | 135 | `shadow-variant(1rem)`, `parallax-dir` 4, `rgba()` 2 | `:hover`/`:focus` 4방향 | 없음 |
| progress | 45 | keyframe 1, `:indeterminate` | UA pseudo 2종 | 없음 |
| sliders | 99 | `control-shadow` 1 | `:focus`, `:active`, `:disabled`, `.disabled`, `.tooltip` | `.tooltip` |
| timelines | 56 | 없음 | `.icon-lg` 변형 | 없음 |
| viewer-360 | 33 | loop 1(36), interpolation 2, mixin 1 | `[max="36"][value="1..36"]` 36개 | 없음 |

Loop가 만드는 실제 선택자 수:

- carousels: `carousel-locator:nth-of-type(1..8):checked ~ … carousel-item:nth-of-type(N)` 8개와 `… carousel-nav .nav-item:nth-of-type(N)` 8개.
- filters: `#tag-0..8:checked ~ .filter-nav .chip[for="tag-N"]` 9개, `#tag-1..8:checked ~ .filter-body .filter-item:not([data-tag~="tag-N"])` 8개.
- viewer-360: `.viewer-360 .viewer-slider[max="36"][value="N"] + .viewer-image` 36개, `background-position-y` 값 35종(1번 프레임은 `0%`).

`@extend`는 placeholder 선언을 각 규칙에 그대로 전개한다. 새 CSS에서는 placeholder·mixin 대신 16개(carousel)·17개(filter) 선택자에 선언을 반복하고, legacy 선택자 순서를 유지한다.

### icons

`dist/spectre-icons.css` 10,616바이트(압축 8,854, gzip 1,758), media query·keyframe 없음.

- `.icon` 베이스: `box-sizing`, `display: inline-block`, `font-size: inherit`, `height/width: 1em`, `position: relative`, `text-indent: -9999px`, `vertical-align: middle`, `::before`/`::after` 공통 배치.
- 크기: `.icon-2x` 1.6rem, `.icon-3x` 2.4rem, `.icon-4x` 3.2rem.
- 글리프 39개: navigation 11, action 20, object 8. 모두 `::before`/`::after`의 border·background·transform으로 그린다.
- 컴포넌트 통합: `.accordion .icon`, `.btn .icon`, `.toast .icon`, `.menu .icon` → `vertical-align: -10%`, `.btn-lg .icon` → `-15%`.
- Sass 보간 `.#{$icon-prefix}`가 `.icon`이 된다. `$icon-border-width: $border-width-lg`(0.1rem).
- 총 클래스 48개 = `.icon` + 크기 3 + 글리프 39 + 컴포넌트 5.

### RTL

`docs/dist/spectre-rtl.css` 90,020바이트(압축 70,438)는 `src/spectre.scss` + `src/spectre-exp.scss` 합본이다. icons는 포함하지 않는다. LTR 합본과의 차이는 정확히 3개 규칙군이다.

1. `.table { text-align: left }` → `right`
2. `.off-canvas .off-canvas-toggle { left: .4rem }` → `right: .4rem`
3. `.off-canvas .off-canvas-sidebar { left: 0; transform: translateX(-100%) }` → `right: 0; transform: translateX(100%)`

`docs/rtl.html`은 `<html dir="rtl">`을 쓰지 않고 RTL CSS만 참조한다. 따라서 RTL 동작은 `dir` 속성이 아니라 "RTL 파일을 불러오는 것"으로 결정된다. 이 동작을 유지한다.

## 도구 보완

### build 스크립트

현재 `scripts/build-css.mts`는 `spectra.css`/`spectra.css.map`/`spectra.min.css` 고정 이름으로만 출력한다.

- 출력 파일명을 엔트리 basename에서 유도한다: `spectra-exp.css` → `spectra-exp.css`, `spectra-exp.css.map`, `spectra-exp.min.css`. `sourceMappingURL`도 같은 이름을 쓴다.
- `buildAll(options?)`를 추가해 4개 엔트리를 순서대로 빌드하고 `{ entry, css, map, minifiedCss }` 배열을 돌려준다.
- 기존 `buildCss()`/`buildEntry()` 시그니처와 기본 동작(base 엔트리)은 유지한다. `tests/build/css-build.test.ts`의 기존 호출이 그대로 컴파일돼야 한다.
- `pnpm build:phase1`은 `buildAll()`을 실행하고 4개 파일의 바이트 수를 출력한다.
- 빌드 순서는 base → exp → icons → rtl이며, 서로의 산출물을 읽지 않는다(모두 소스를 직접 해소).
- 실패 시 비상대 import·순환 import·구문 오류는 지금처럼 비-0 종료 코드로 전달한다.

수용 테스트:

- 4개 엔트리의 source map `sections`가 각 소스 파일(`src/experimentals/*.css`, `src/icons/*.css`, `src/tokens.css`, `docs/src/css/spectra-rtl.css`)을 가리킨다.
- `spectra-exp.css`·`spectra-icons.css`에 `:root`와 `--spectra-` 선언이 없다(결정 1·2).
- `spectra-rtl.css`의 `:root` 블록은 1개이고, `--spectra-color-primary:` 선언도 1개다.
- `spectra-rtl.css`는 `.table`의 `text-align: right`, off-canvas의 `left: auto`·`translateX(100%)`를 포함하고 `.icon-arrow-up`은 포함하지 않는다.
- 같은 입력으로 두 번 빌드하면 4개 엔트리 모두 byte-identical이다.
- 기존 배포물 baseline 테스트에 exp/icons/RTL 바이트 수와 SHA-256을 추가한다.

### 마이그레이션 도구

현재 `scripts/css-migration.mts`는 엔트리를 `src/spectre.scss`, 레거시 번들을 `dist/spectre.css`로 하드코딩한다.

- `--bundle base|exp|icons`를 추가한다. 기본값 `base`라 기존 명령이 그대로 동작한다.
  - `base`: `src/spectre.scss` / `dist/spectre.css`
  - `exp`: `src/spectre-exp.scss` / `dist/spectre-exp.css`
  - `icons`: `src/spectre-icons.scss` / `dist/spectre-icons.css`
- `--entry <path>`·`--legacy <path>`로 개별 override를 허용한다(둘 다 저장소 상대 경로).
- `startSelector`/경계 selector를 Sass 문자열 변수로 확장한다: 같은 파일의 `$name: "literal";` 선언을 모아 `#{$name}`을 치환한다. `icons/core`의 `.#{$icon-prefix}` → `.icon`이 대표 사례다. 치환할 수 없으면 지금처럼 slice를 만들지 않고 이유를 보고한다.
- 오류 메시지의 `src/spectre.scss` 하드코딩을 실제 엔트리 경로로 바꾼다.
- `describeLegacy().path`는 실제 레거시 번들 경로를 보고한다.
- CLI usage 문자열을 갱신한다.
- 사용 예: `pnpm migrate:css inspect autocomplete --bundle exp`, `pnpm migrate:css verify autocomplete --bundle exp --target src/experimentals/autocomplete.css`, `pnpm migrate:css verify icons/icons-core --bundle icons --target src/icons/core.css`.

수용 테스트(`tests/build/css-migration.test.ts`):

- `inspect("icons/navigation", { bundle: "icons" })` → `legacy.nextComponent === "icons/action"`, `startSelector === ".icon-arrow-down"`, `legacy.path === "dist/spectre-icons.css"`.
- `inspect("icons/core", { bundle: "icons" })` → `startSelector === ".icon"`, `legacy.classes`에 `icon`, `icon-2x`, `btn-lg`가 포함되고 `icon-arrow-down`은 없다.
- `inspect("carousels", { bundle: "exp" })` → `legacy.nextComponent === "comparison-sliders"`, `legacy.keyframes`에 `carousel-slidein`·`carousel-slideout`이 포함된다.
- `inspect("viewer-360", { bundle: "exp" })`의 `legacy.classes`에 `viewer-slider`, `viewer-image`가 있고 `legacy` 구간이 exp 번들 끝까지다.
- 잘못된 `--bundle` 값은 오류로 종료한다.
- 기존 base 도구 회귀 테스트(`css-migration.test.ts` 9개)는 옵션 없이 그대로 통과한다.

### 공통 스크립트

- `package.json`의 `check:phase1` 경로에 `src/spectra-exp.css`, `src/spectra-icons.css`, `src/experimentals`, `src/icons`, `docs/src/css`를 추가한다.
- `test:visual`은 계속 `build:phase1`을 선행한다(4개 엔트리가 모두 필요하다).
- 의존성·lockfile은 변경하지 않는다.

## 작업 패킷

각 패킷은 같은 순서를 따른다: 실패하는 계약(visual/unit) → 평탄한 CSS → token·cascade 검토 → `pnpm migrate:css verify` → 세 브라우저 검증 → `pnpm check:phase1`·`pnpm test`·`pnpm build:phase1` → `progress.md` 기록. 한 패킷 완료로 Phase 04를 완료 처리하지 않는다.

### 패킷 0 — 도구·엔트리 (완료 2026-12-01)

범위:

- `scripts/build-css.mts` 다중 엔트리·파생 파일명·`buildAll`.
- `scripts/css-migration.mts` `--bundle`/`--entry`/`--legacy`·interpolation 확장.
- `src/spectra-exp.css`, `src/spectra-icons.css`, `docs/src/css/spectra-rtl.css` 생성. 이 시점의 exp/icons 엔트리는 banner만, RTL은 banner + base/exp import까지.
- `package.json`의 `check:phase1` 경로, `tests/build/*` 계약.
- 16개 컴포넌트 `inspect` 결과를 확인해 legacy 경계가 의도대로 잡히는지 기록한다(`scaffold`는 선택이며 필수가 아니다. 후보 초안이 필요할 때만 만든다).

수용 조건:

- 실패 우선: 새 빌드 계약 테스트를 먼저 추가해 실패를 기록한 뒤 구현한다.
- base 번들은 바이트 단위로 Phase 03과 동일하다(82,993바이트).
- `pnpm test`·`pnpm check:phase1`·`pnpm build:phase1` 통과, 기존 visual 423개 유지.
- `inspect`에서 exp 12개·icons 4개 모두 `legacy`가 비어 있지 않고 `nextComponent`가 레거시 import 순서와 일치한다(각 번들의 마지막 컴포넌트는 `null`).

구현 메모:

- 파일명은 엔트리 basename에서 유도한다(`spectra.css` → `spectra{,.map,.min.css}`, `docs/src/css/spectra-rtl.css` → `spectra-rtl{,.map,.min.css}`).
- `icon`/`filter`/`carousel` 경계를 찾으려면 두 가지가 필요했다. (1) `%placeholder` 블록을 selector 후보에서 제외한다(Sass는 `@extend`로만 출력하므로 legacy 번들에 존재하지 않는다). (2) 문자열 변수 `$name: "literal";`의 `#{$name}`을 치환한다(`icons/core`의 `.icon`).
- `src/spectre-icons.scss`는 `icons/icons-core`를 import하므로 도구는 `icons/core`·`icons/icons-core`를 같은 컴포넌트로 취급하고 `nextComponent`는 짧은 이름으로 보고한다.
- `check:phase1`에는 `src/spectra-exp.css`, `src/spectra-icons.css`, `src/icons`, `docs/src/css`를 추가했다. `src/experimentals`는 디렉터리가 생기는 패킷 1에서 추가한다(Biome은 존재하지 않는 경로에서 실패한다).
- 패킷 0 시점 산출물: base 82,993바이트(Phase 03과 동일), exp 167, icons 161, rtl 83,447. `tests/build` 계약은 23개다.

### 패킷 1 — 폼 연동: autocomplete, calendars (완료 2026-12-01)

- `src/experimentals/autocomplete.css`, `calendars.css`를 평탄한 CSS로 작성하고 엔트리에 추가한다.
- `control-shadow`는 `box-shadow: 0 0 0 0.1rem var(--spectra-color-focus-ring, …)`로 전개한다.
- calendars의 `darken($primary-color-dark, 5%)`는 `--spectra-color-primary-darker`(`#3634d2`), active 배경은 `--spectra-color-primary-dark`(`#4b48d6`)로 대응한다.
- `tests/visual/{autocomplete,calendars}.spec.ts` 각 5개 계약: base+exp parity, exp 단독 parity, 상태·구조(autocomplete `.is-focused`/oneline, calendars 7열·range·today·prev/next month·badge/calendar-lg), 전역·중첩 token scope, 후행 외부 override.
- `verify` → `pnpm test:visual` → 3 브라우저 통과. 신규 토큰 없음.

구현 메모(2026-12-01):

- 두 컴포넌트 모두 신규 토큰 없이 기존 토큰만 사용했다. `--spectra-space-half`·`--spectra-space-1`·`--spectra-space-2`·`--spectra-space-4`·`--spectra-space-5`, `--spectra-color-primary{,-dark,-darker}`, `--spectra-color-secondary`, `--spectra-color-background-subtle`, `--spectra-color-text-{subtle,muted,secondary}`, `--spectra-color-border`, `--spectra-border-*`, `--spectra-font-size-{sm,lg}`를 쓴다.
- `$secondary-color-dark`(`#e5e5f9`)는 정확히 일치하는 기존 토큰이 `--spectra-color-text-secondary`뿐이라 border-color에 그대로 매핑했다(forms의 `--spectra-color-text-subtle` 배경 사용과 같은 관례).
- `$secondary-color-light`(`#fefeff`, hover 배경)는 대응 토큰이 없어 리터럴로 두고 주석으로 legacy 변수명을 남겼다. 토큰 예산 7개를 넘기지 않기 위한 결정이며, 후속 token audit에서 정리 대상이다.
- 토큰이 없는 rem 값(`1.6rem`·`1.2rem`·`1.4rem`)과 px 값(`280px`·`5.5rem`·`19px`·`3px`·`4px`)은 리터럴로 보존했다.
- `verify`가 주석 안의 `$variable`을 미해결 Sass로 오인하던 문제를 고쳐 `unresolvedSassConstructs`가 `stripComments`를 거친 소스를 검사한다. 회귀 테스트를 추가했다.
- 계약에서 확인한 브라우저 차이: autocomplete 입력은 flex item이라 `display: inline-block`이 `block`으로 계산되고(blockification), Firefox는 `<input>`의 `line-height`를 다르게 보고하며, `margin: … auto`는 Chromium이 `2px 0px`로, Firefox가 `2px auto`로 직렬화한다. 계약은 display·line-height·auto margin 대신 parity와 계산된 기하 관계로 검증한다.
- `pnpm check:phase1` 경고가 114 → 118건으로 늘었다. calendars의 legacy selector 순서(`.calendar .calendar-date`가 3-class 규칙 뒤, `.calendar-range`가 상태 규칙 뒤, `.calendar.calendar-lg`가 4-class 규칙 뒤)를 보존한 결과다.
- 패킷 1 시점 산출물: base 82,993바이트(불변), exp 6,637(압축 5,822), icons 161, rtl 89,917.

### 패킷 2 — 반복 선택자: carousels, filters (완료 2026-12-02)

- `carousels.css`에 `@extend`·loop 결과를 전개한다: `:checked` 16개 규칙, `carousel-slidein`/`carousel-slideout` keyframe 2개, `carousel-item`/`carousel-nav` 상태.
- `filters.css`에 `#tag-0..8` nav 9개, `#tag-1..8` body 8개를 전개한다.
- 선택자 순서는 legacy 그대로 둔다(placeholder 전개 결과가 base 규칙보다 앞서는 순서 포함).
- `tests/visual/{carousels,filters}.spec.ts` 각 5개: 8개 locator 전환, filter tag 0·1·중간·8, keyframe 이름·timing, token scope, 외부 override.
- keyframe·animation이 있는 픽셀 비교는 `animations: "disabled"`를 쓴다(결정 14).
- 신규 토큰 2개(`--spectra-color-indicator*`)를 이 패킷에서 추가한다.
- 구현 메모(2026-12-02): 실패 우선 30개 중 24개 실패·6개 통과(외부 override), 구현 후 30개 전부 통과. `<input hidden>` 대신 label 클릭으로 상태를 전환하고, `carouselStyles`에서 `document.getAnimations()`를 finish한 뒤 스타일을 비교한다. `verify` 통과.

### 패킷 3 — 미디어 뷰어: comparison-sliders, viewer-360 (완료 2026-12-02)

- `comparison-sliders.css`: `first-run` keyframe, resizer, 4방향 label, `rgba($dark-color, .5)` → `--spectra-color-backdrop-dark`.
- `viewer-360.css`: 36개 `[max="36"][value="N"]` 규칙과 35개 `background-position-y` percentage를 체크인한다. 값은 레거시 10자리 대신 Lightning CSS가 보존하는 6자리로 두고, 차이는 주석 없이 그대로 둔다(정밀도 계약).
- `tests/visual/{comparison-sliders,viewer-360}.spec.ts` 각 5개: value=1·2·18·35·36의 `background-position-y`가 `(value-1)/35` 관계를 만족, `max` 불일치 시 미적용, resizer 초기 애니메이션 종료 후 크기, label 위치, token scope, 외부 override.
- 신규 토큰 1개(`--spectra-color-backdrop-dark`).
- 구현 메모(2026-12-02): 실패 우선 30개 중 26개 실패·4개 통과, 구현 후 30개 전부 통과. WebKit은 `<textarea>` resizer computed width를 `18px`(border 포함)로, `80%` width를 `300.796875px`로 보고하므로 허용 범위로 검증한다. `verify` 통과.

### 패킷 4 — 네이티브 요소: meters, progress, sliders (완료 2026-12-02)

- `meters.css`: `::-webkit-meter-*`, `:-moz-meter-*` 규칙을 그대로 옮긴다.
- `progress.css`: `::-webkit-progress-*`, `::-moz-progress-bar`, `:indeterminate`와 `progress-indeterminate` keyframe.
- `sliders.css`: `::-webkit-slider-thumb`/`::-moz-range-thumb`/`::-ms-thumb`, focus·active·disabled, `.tooltip` 보조.
- `tests/visual/{meters,progress,sliders}.spec.ts` 각 5개: UA pseudo는 pixel 중심(결정 13), `animationName`이 `progress-indeterminate`인지, `:indeterminate`·`disabled` 속성 동작, focus ring, token scope, 외부 override(불가능한 pseudo는 제외 사유 기록).
- `::-ms-thumb` 규칙은 Chromium/Firefox/WebKit에서 매치되지 않으므로 `verify`의 정적 검사로만 확인한다.
- 구현 메모(2026-12-02): 실패 우선 45개 중 37개 실패·8개 통과, 구현 후 45개 전부 통과. `verify` 3개 통과.

### 패킷 5 — 레이아웃·모션: off-canvas, parallax, timelines (완료 2026-12-02)

- `off-canvas.css`: RTL 분기를 제외한 LTR 규칙, `min-width: 960px` media query, overlay alpha. toggle 오프셋은 `var(--spectra-space-2, 0.4rem)`로 둔다(패킷 8의 RTL override가 이 토큰을 참조한다).
- `parallax.css`: `shadow-variant(1rem)` → `--spectra-shadow-xxl`, 4방향 `parallax-dir` 전개, fade hover/focus, `--spectra-color-on-accent-faint`·`--spectra-color-text-shadow`.
- `timelines.css`: connector `left: 11px`, `.icon-lg` 변형.
- `tests/visual/{off-canvas,parallax,timelines}.spec.ts` 각 5개: `:target`/`.active` 열림·닫힘, 960px 분기, 4방향 hover/focus transform, transition(.4s) 종료 후 캡처, connector 위치, token scope, 외부 override.
- 이 패킷이 끝나면 12개 experimentals가 모두 전환된다. 신규 토큰 4개(`--spectra-color-backdrop-dark-soft`, `--spectra-color-text-shadow`, `--spectra-color-on-accent-faint`, `--spectra-shadow-xxl`)를 추가한다.
- 구현 메모(2026-12-02): 실패 우선 45개 중 36개 실패·9개 통과, 구현 후 45개 전부 통과. `src/spectra-exp.css` import 순서를 레거시 12개 순서로 확정했다. `verify` 3개 통과.

### 패킷 6 — icons core·navigation (완료 2026-12-02)

- `src/icons/core.css`·`navigation.css`를 작성하고 `src/spectra-icons.css`에 import한다.
- core: `.icon` 베이스, `::before/::after`, 크기 3종, 컴포넌트 통합 5개 규칙. border 두께는 `var(--spectra-border-width-lg, 0.1rem)`.
- navigation: 글리프 11개(leak 없이 core 다음 순서).
- `tests/visual/icons.spec.ts` 생성, 이 시점에는 core·navigation 계약만:
  - base+icons parity, icons 단독 parity(베이스 없이), 크기 2x/3x/4x, 컴포넌트 통합, 외부 override.
- 5개 계약 × 3 브라우저 통과. icons 번들에 `:root`가 없고 `--spectra-` 사용이 `--spectra-border-width-lg` 하나뿐인지 확인한다.
- 구현 메모(2026-12-02): 실패 우선 15개 중 12개 실패·3개 통과, 구현 후 15개 전부 통과. `verify` 2개 통과.

### 패킷 7 — icons action·object (완료 2026-12-02)

- `src/icons/action.css`(글리프 20개)·`object.css`(8개)를 작성하고 import한다.
- `tests/visual/icons.spec.ts`를 43개 클래스 전체 계약으로 확장한다: 모든 `.icon-*`가 pixel parity를 만족하고, 글리프별 pseudo 규칙(border/background/box-shadow/transform/border-radius)이 legacy와 같은 방향·크기를 만든다.
- `verify` 4개 통과: `icons/icons-core`→`src/icons/core.css`, `icons/icons-navigation`→`navigation.css`, `icons/icons-action`→`action.css`, `icons/icons-object`→`object.css`(모두 `--bundle icons`).
- 구현 메모(2026-12-02): 실패 우선 15개 중 6개 실패·9개 통과, 구현 후 15개 전부 통과. Lightning CSS가 `border` + `border-left-color` + `border-top-color`를 `border-color` shorthand로 접는 현상을 `scripts/css-migration.mts`의 `expandInsetShorthand`에 반영해 `verify` 4개가 모두 통과했다.

### 패킷 8 — RTL (완료 2026-12-02)

- `docs/src/css/spectra-rtl.css`의 base/exp import 뒤에 override 3개 규칙군을 추가한다.
- `tests/visual/rtl.spec.ts` 5개 계약:
  1. `docs/dist/spectre-rtl.css` vs `build/phase-01/spectra-rtl.css` computed style·pixel parity(table fixture, off-canvas 닫힘/열림).
  2. table 방향: `.table` `text-align`이 `right`.
  3. off-canvas: toggle의 우측 정렬, sidebar의 `clientWidth`가 `10rem`(200px)으로 유지(뷰포트 폭으로 늘어나지 않음), 닫힘 rect가 뷰포트 오른쪽 밖, `.active`에서 뷰포트 우측에 붙음.
  4. 물리 utility 불변: `.text-left`, `.float-left`, `.ml-*`, `.mr-*`, `.pl-*`, `.pr-*`가 RTL에서도 좌/우 의미를 유지.
  5. 비목표 확인: `.timeline-item::before`의 `left: 11px`가 RTL에서도 유지되고, RTL 번들에 icons 클래스가 없다.
- 실패 우선: override를 넣기 전(import만 있는 상태) 계약 2·3이 실패하고 4·5는 통과하는 것을 먼저 기록한다.
- 구현 메모(2026-12-02): 패킷 0에서 작성한 override 3개를 임시 주석 처리해 실패 우선 15개 중 9개 실패(계약 1·2·3)·6개 통과(계약 4·5)를 확인한 뒤 복원했다. 복원 후 `rtl.spec.ts` 15개 통과. toggle의 `left: auto`는 절대 위치 요소에서 사용값 px로 보고되므로 `getBoundingClientRect().right`와 컨테이너 우측 간격으로 검증했다.

## 최종 완료 기록 (2026-12-02)

- `pnpm migrate:css verify` 16개(exp 12 + icons 4): 전부 `ok: true`.
- `pnpm check:phase1`: 통과, 경고 125건(Phase 03 114건 + calendars 4 + carousels 4 + comparison-sliders 1 + off-canvas `!important` 1 + 기타 legacy 순서 1).
- `pnpm test`: 2개 파일 25개 통과(source map 전수, carousel `:first-of-type`/`:nth-of-type(2..8)`·filter 9+8·viewer 36 확장, icons `--spectra-border-width-lg` 단독 참조 검증 포함).
- `pnpm build:phase1`:
  - `spectra.css`: 83,308B (압축 71,655B, gzip 12,731B / 압축 gzip 12,043B)
  - `spectra-exp.css`: 31,531B (압축 27,609B, gzip 4,467B / 압축 gzip 4,251B)
  - `spectra-icons.css`: 12,080B (압축 10,201B, gzip 1,830B / 압축 gzip 1,722B)
  - `spectra-rtl.css`: 115,126B (압축 99,430B, gzip 16,515B / 압축 gzip 15,507B)
- `pnpm test:visual`: 세 브라우저 633개 전부 통과.
- `git diff --check`: 통과. `dist/*`, `docs/dist/*`, `docs/rtl.html`, `src/**/*.scss`, `package.json` 메타데이터, `pnpm-lock.yaml` 불변.
- Safari/iOS Safari 16.4 실기기 검증은 미수행(Playwright WebKit으로 대체하지 않음).

## 검증 계약

### 공통

- computed style은 기존 관례대로 허용 오차 0.05px, pixel은 byte 비교다. 예외는 아래에만 둔다.
- 각 spec은 legacy 페이지와 새 번들 페이지를 같은 fixture로 렌더링해 비교한다. baseline 이미지를 일괄 갱신해 차이를 숨기지 않는다.
- token scope 계약은 두 가지를 본다: `:root` 재정의가 반영되는가, 중첩 컨테이너(`#fixture { --spectra-*: … }`)에서 재정의가 반영되는가.
- 외부 override 계약은 라이브러리 CSS 뒤에 같은 selector를 추가해 실제로 이기는지 본다. 명시도가 높은 legacy 규칙은 같은 selector로 덮는다.
- 실패 우선 기록: 각 패킷은 CSS 추가 전 실패 수와 통과 수(외부 override 등 CSS 비의존 계약)를 `progress.md`에 남긴다.
- 브라우저 보고 차이로 기대값을 조정할 수 있다. 조정 시 근거를 `progress.md`에 적고 CSS 보정으로 맞추지 않는다.
- Safari/iOS 16.4 실기기 검증은 이번 phase에서도 미수행이며, Playwright WebKit 결과로 대체 표기하지 않는다.

### 실험별 예외·주의

- UA pseudo-element(결정 13): meters/progress/sliders의 thumb·bar는 computed style로 값을 읽을 수 없다. pixel + 규칙 존재 + 접근 가능한 요소 속성으로 검증하고, 어떤 속성을 왜 제외했는지 spec 주석이 아니라 `progress.md`에 기록한다.
- 애니메이션(결정 14): `:indeterminate`는 infinite, carousel은 .75s, resizer는 1.5s, parallax/open 전환은 .25~.4s다. 애니메이션은 `animations: "disabled"`, transition은 종료 대기 후 캡처한다.
- `viewer-360` 정밀도(결정 9): computed `background-position-y`는 6자리 문자열(`2.85714%`)로 보고된다. 값 비교는 `(N-1)/35` 관계에 허용 오차를 적용하고, 픽셀은 byte 비교를 유지한다. 실패가 재현되면 해당 spec에만 1px 예산을 두고 사유를 기록한다.
- 반복 범위: 개수는 `tests/build`에서 정적으로, 상태 동작은 visual에서 확인한다. carousel 8, filter 9+8, viewer 36이 정적 검사의 클래스·선택자 수로 확인돼야 한다.
- `off-canvas` media query는 `min-width: 960px` 정적 값이어야 하며 `var()`를 쓰지 않는다.
- `icons`는 base 없이 렌더링되는 것이 계약이다. base 없이 `rem` 크기가 브라우저 기본 root(16px)로 계산되므로 기대값을 픽셀 상수로 두지 않고 legacy와의 관계로 검증한다.
- `RTL`의 `left`/`right`는 fixed 요소에서 사용값 px로 보고될 수 있다. 값 상수 대신 `getBoundingClientRect()`·`clientWidth`·컨테이너 관계로 검증한다.
- `RTL`은 `docs/rtl.html`이 `dir` 속성을 쓰지 않는 현실을 전제로 한다. `dir="rtl"`을 fixture에 넣어 통과시키는 방식은 계약이 아니다.

## 완료 조건

Phase 04는 아래가 모두 확인돼야 완료다. 하나라도 미확인이면 "완료"로 기록하지 않는다.

- `pnpm check:phase1` 통과. 신규 CSS 경고는 0건이거나, legacy selector 순서 보존에서 오는 `noDescendingSpecificity`로 한정하고 건수·사유를 기록한다.
- `pnpm test` 전부 통과. source map이 4개 엔트리의 모든 신규 소스를 가리키고, 다중 엔트리·토큰 비재선언·RTL 단일 `:root` 계약이 포함된다.
- `pnpm build:phase1` 통과. base/exp/icons/rtl 4개 일반·압축본과 map이 생성되고, gzip 크기를 기록한다.
- `pnpm test:visual` 세 브라우저에서 신규 12 exp spec + icons + rtl을 포함해 전부 통과한다(예상 약 630개: 기존 423 + exp 180 + icons 15 + rtl 15).
- `pnpm migrate:css verify` 16개 컴포넌트(exp 12 + icons 4)가 모두 `ok: true`다.
- exp 번들에 `:root`·`--spectra-` 선언이 없고, icons 번들은 `--spectra-border-width-lg` 참조만 가지며, RTL 번들은 `:root` 1개다.
- `dist/spectre*.css`, `docs/dist/*`, `docs/rtl.html`, `src/**/*.scss`, 패키지 metadata, `pnpm-lock.yaml`이 변경되지 않았다. `git diff --check` 통과.
- 기본 번들은 토큰 7개 추가분만 커졌고 규칙 변경이 없다. 기존 visual 423개가 그대로 통과한다.
- `planning/phase-04-experimentals-icons-rtl.md`, `planning/progress.md`, `planning/handoff.md`, `planning/plan.md`가 실제 결과로 갱신됐다.

## 예상 변경 파일

```text
modified  package.json                      check:phase1 경로
modified  scripts/build-css.mts              다중 엔트리, buildAll
modified  scripts/css-migration.mts          --bundle/--entry/--legacy, interpolation
modified  src/tokens.css                     토큰 7개
added     src/spectra-exp.css
added     src/spectra-icons.css
added     src/experimentals/{autocomplete,calendars,carousels,comparison-sliders,filters,meters,off-canvas,parallax,progress,sliders,timelines,viewer-360}.css
added     src/icons/{core,navigation,action,object}.css
added     docs/src/css/spectra-rtl.css
added     tests/visual/{autocomplete,calendars,carousels,comparison-sliders,filters,meters,off-canvas,parallax,progress,sliders,timelines,viewer-360,icons,rtl}.spec.ts
modified  tests/build/css-build.test.ts
modified  tests/build/css-migration.test.ts
modified  planning/{plan,progress,handoff}.md
```

무시되는 작업물: `build/phase-01/*`, `build/migration/*`(scaffold를 만든 경우).

## 위험과 미확인

- UA pseudo-element는 브라우저별 렌더링이 크게 다르다(특히 `meter`). 같은 브라우저 안에서 레거시와 비교하므로 parity는 성립하지만, computed style 검증 범위가 좁아진다. 이 약점을 완료 기록에 명시한다.
- `viewer-360`은 6자리 절단으로 레거시와 문자열이 다르다. 픽셀이 어긋나면 spec별 예산과 사유 기록이 필요하다.
- `progress:indeterminate`는 `animation-play-state`를 건드리지 않고 Playwright 옵션에만 의존한다. 브라우저별 프레임 고정 차이가 나오면 `animations: "disabled"` 결과를 근거로 기대값을 조정한다.
- `parallax`의 `perspective`·`translateZ`는 GPU 렌더링 경로에 따라 서브픽셀이 달라질 수 있다. 전환 종료 후 캡처하고, 차이가 나면 허용 오차가 아니라 캡처 시점 문제인지 먼저 확인한다.
- icons 43개 전체 pixel 비교는 실패 시 원인 파악이 어렵다. 글리프별 computed style 대조를 함께 두어 어떤 아이콘이 어긋났는지 식별 가능하게 한다.
- RTL은 `dir` 속성을 쓰지 않는 레거시 동작을 보존하므로, 향후 `dir` 기반 테마를 도입하려면 별도 phase가 필요하다.
- Safari/iOS 16.4 실기기 검증은 미수행이다.

## 하지 않을 일

- `dist/`·`docs/dist/`·`docs/*.html` 갱신, `docs/src/scss/` 수정, Sass partial 제거.
- `$rtl` 조건문이나 `docs/src/scss/spectre-rtl.scss` 수정.
- cascade layer, native nesting, CSS 생성 DSL, rtlcss·PostCSS 등 신규 의존성.
- 물리 방향 utility의 의미 변경, `dir` 기반 RTL 재설계, icons의 RTL 대응.
- logical properties로의 광범위한 재작성(의미가 완전히 같은 곳도 이번 phase에서는 손대지 않는다).
- `build/phase-01/` 경로 rename, 스크립트 이름 변경, npm 식별자·배포물 계약 확정.
- Phase 05 문서 빌드·Pug 전환·README/문서 갱신.
