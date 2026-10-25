# Phase 03 — 기본 컴포넌트

상태: 완료 (2026-10-24). 도구 보완과 기본 컴포넌트 20개 전환을 마쳤다. 다음 단계는 Phase 04이며, 착수 전에 실행 문서를 작성한다.

## 목표

Phase 02까지 기본 요소·forms·layout·utilities를 Pure CSS로 전환했다. Phase 03은 남은 기본 컴포넌트 20개를 기존 import 순서대로 작은 의존 그룹으로 전환해 기본 번들 전체를 Pure CSS로 만든다. 공개 클래스, selector 순서, 상태·pseudo-element·CSS-only 상호작용, 외부 override를 유지하고, 세 브라우저에서 computed style·pixel parity와 실제 상태 동작을 검증한다.

## 범위

- accordions, avatars, badges, breadcrumbs, bars, cards, chips, dropdowns, empty, menus, modals, navs, pagination, panels, popovers, steps, tabs, tiles, toasts, tooltips.
- 각 컴포넌트는 `src/components/<component>.css`로 전환하고 `src/spectra.css`의 legacy 순서를 유지한다.
- 새 의존성, 새 빌드 도구, CSS 생성 DSL은 도입하지 않는다.
- `experimentals`, icons, RTL은 Phase 04 범위다.
- `dist/spectre*.css`, `docs/dist/*`, Gulp/Sass, 패키지 metadata는 이번 phase에서 변경하지 않는다.

### Legacy 현황

- 20개 컴포넌트의 legacy 구간에는 media query가 없다(정적 폭 `$control-width-*`만 사용).
- Sass 동적 구문은 mixin include뿐이다: `avatar-base`(avatars 5회), `shadow-variant`(menus·modals·popovers), `toast-variant`(toasts 5회), `text-ellipsis`(tiles 1회). loop·interpolation·conditional·extend는 없다.
- `!important`는 없다.
- Sass 색상 계산은 `rgba()` 3곳(avatars 전경 85%, modal overlay 75%, tooltip 배경 95%), toast variant의 alpha 배경, shadow rgba, nav active의 `darken()`이다. 배포 CSS의 계산 결과를 그대로 옮기고 `color-mix()`로 근사하지 않는다.
- `dropdowns`와 `modals`는 `slide-down` keyframe을 사용한다. Phase 02에서 `src/utilities/animations.css`로 옮겼으므로 컴포넌트는 이름과 timing만 참조한다.

### 의존 관계

| 그룹 | 컴포넌트 | 공유 의존성 |
| --- | --- | --- |
| 정적 표면 | breadcrumbs, cards, panels, tiles, empty | spacing·border·text-ellipsis, `.card`는 popovers가 재사용 |
| 표시 단위 | avatars, badges, chips | badges는 `.btn`/`.avatar` 위에 겹침, chips는 `.avatar`/`.btn-clear` 포함 |
| 진행·탐색 | bars, steps, navs, pagination | bars의 active 상태, steps의 `~` 형제, navs 중첩, pagination disabled/active |
| 메뉴 | menus | `.menu`는 dropdowns의 패널이며 `.label`·`.form-checkbox`·`.badge`를 포함 |
| 탭 | tabs | `.badge` 위치 보정, `.tab-block` |
| 접기 | accordions | `.icon` 회전, `input:checked ~`·`details[open]` |
| 오버레이 | dropdowns, popovers | `.menu`, `.card`, `slide-down` |
| 툴팁 | tooltips | pseudo-element, `[disabled]`/`.disabled`, 4방향 |
| 모달 | modals | `:target`/`.active`, overlay, `.btn-clear`, `slide-down` |
| 알림 | toasts | variant 색, `.btn-clear`, 링크 상태 |

## 도구 보완

`inspect tooltips`의 legacy 구간은 `_animations.scss`가 selector 없이 keyframes로 시작해 다음 selector 경계를 찾지 못하고 파일 끝까지(utilities 포함) 추출한다. 현재 결과는 classes 111개로 실제 `.tooltip` 범위를 넘는다.

- `legacySlice`가 컴포넌트 뒤의 `@keyframes <name>`을 경계로 인식하도록 확장한다. `tooltips`의 다음 경계는 `@keyframes loading`이다.
- 또는 `inspect`/`scaffold`에 `--legacy-start`/`--legacy-end`를 추가해 명시 구간을 쓴다. verify는 이미 지원한다.
- 수용 조건: `inspect tooltips`의 classes에 `text-primary`, `m-1`, `d-none`이 없고, `scaffold tooltips`의 `legacy.css`가 `.tooltip` 규칙에서 끝난다. 회귀 테스트를 `tests/build/css-migration.test.ts`에 추가한다.
- tooltips 패킷은 이 보완 전에 시작하지 않는다.

### 완료한 패킷: 도구 보완 (2026-10-24)

1. `firstAtRuleBoundary`를 추가하고 `legacySlice`의 다음 컴포넌트 경계가 selector가 없으면 첫 `@keyframes <name>` prelude를 사용하도록 변경했다. 컴포넌트 자신의 start는 계속 실제 selector만 인정하므로 `inspect animations`는 `legacy: null`을 유지한다.
2. `tests/build/css-migration.test.ts`에 회귀 테스트를 추가했다. `inspect tooltips`는 `nextComponent: "animations"`, classes 5개(`tooltip`, `tooltip-right`, `tooltip-bottom`, `tooltip-left`, `disabled`)만 보고하고 `text-primary`·`m-1`은 포함하지 않는다. `scaffold tooltips`의 `legacy.css`는 70줄로 `.tooltip` 규칙에서 끝나고 `@keyframes`·utilities가 없다.
3. `pnpm migrate:css scaffold tooltips`를 실행해 무시되는 `build/migration/tooltips/` 패킷을 만들었다.
4. `pnpm check:phase1` 통과(경고 108건 유지), `pnpm test` 14개 통과, `git diff --check` 통과. CSS 번들은 변경되지 않아 `pnpm test:visual`은 재실행하지 않았다(직전 183개 통과 유지).

## 작업 패킷 순서

각 패킷은 Phase 02와 같은 순서로 진행한다: 실패하는 visual 계약 → 평탄한 CSS → token/cascade 검토 → `verify` → 세 브라우저 검증. 한 패킷 완료만으로 Phase 03을 완료 처리하지 않는다.

1. **도구 보완**: tooltips legacy 경계 수정과 회귀 테스트.
2. **정적 표면**: breadcrumbs, cards, panels, tiles, empty.
3. **표시 단위**: avatars, badges, chips.
4. **진행·탐색**: bars, steps, navs, pagination.
5. **메뉴**: menus.
6. **탭**: tabs.
7. **접기**: accordions.
8. **오버레이**: dropdowns, popovers.
9. **툴팁**: tooltips.
10. **모달**: modals.
11. **알림**: toasts.

menus를 dropdowns보다 먼저, cards를 popovers보다 먼저 전환한다. badges·avatars·chips는 서로의 fixture에 companion CSS로 포함한다. modals·toasts는 `.btn-clear`, `.btn`을 companion으로 사용한다.

## 완료한 패킷: 정적 표면 (2026-10-24)

1. `pnpm migrate:css scaffold breadcrumbs|cards|panels|tiles|empty`와 `inspect`로 legacy 구간·클래스·속성을 조사했다. 다섯 컴포넌트 모두 media query·상태 선택자·Sass loop가 없다.
2. `tests/visual/{breadcrumbs,cards,panels,tiles,empty}.spec.ts`에 각 4개씩 계약을 추가했다. computed style·pixel parity, 컴포넌트 계약, 전역·중첩 token scope, 후행 외부 override를 검증한다.
3. `src/components/{breadcrumbs,cards,empty,panels,tiles}.css`를 평탄한 CSS로 작성하고 `src/spectra.css`에 legacy 순서(breadcrumbs, cards, empty, panels, tiles)로 import했다.
4. 새 토큰은 추가하지 않았다. 기존 `--spectra-color-text-muted`, `--spectra-color-background`, `--spectra-color-background-subtle`, `--spectra-color-border`, `--spectra-border-*`, `--spectra-space-{1,2,4}`, `--spectra-line-height`로 모두 대응했다. empty의 3.2/1.6rem는 `calc(4 * var(--spectra-space-4))`/`calc(2 * var(--spectra-space-4))`로 표현했다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 다섯 파일을 추가했다.

결과 (2026-10-24):

- 다섯 `verify` 모두 통과(`ok: true`, 누락 클래스·media query·표준 속성 없음).
- 실패 우선: 다섯 CSS가 없는 번들에서 60개 중 47개가 실패했고, 후행 외부 override를 독립적으로 설정하는 13개만 통과했다. 변환 후 세 브라우저 60개가 모두 통과했다.
- `pnpm test:visual` 243개 통과(기존 183 + 정적 표면 60).
- `pnpm test` 14개, `pnpm check:phase1` 통과(경고 108건 유지, 신규 CSS 경고 없음).
- 일반 62,052바이트, 압축 53,168바이트, gzip 일반 9,764바이트(animations/utilities 시점 58,672/50,214/9,337).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256이 유지됐다.
- 브라우저 보고 차이로 contract 기대값을 조정한 항목: `margin: 0`은 `margin-right`가 별도로 적용되어 longhand로 확인, `margin: auto`는 사용값 0px, 마지막 자식 padding·tile content 우측 padding은 실제 계산값(0)을 사용했다. 높은 명시도(`:not(:first-child)`) 규칙을 덮는 외부 override는 같은 selector로 작성했다.

## 완료한 패킷: 표시 단위 (2026-10-24)

1. `pnpm migrate:css inspect avatars|badges|chips`로 legacy 구간을 조사했다. 세 컴포넌트 모두 media query·상태 pseudo-class·Sass loop가 없다. avatars의 `avatar-base` mixin은 크기 4종 + font-size(size/2)로 전개했고, chips는 `.btn-clear`·`.avatar`를 companion으로 사용한다.
2. `tests/visual/{avatars,badges,chips}.spec.ts`에 각 4개씩 계약을 추가했다. computed style·pixel parity, 크기·presence·`data-initial`, badge dot/count/overlay, chip active/avatar/clear, 전역·중첩 token scope, 후행 외부 override를 검증한다.
3. `src/components/{avatars,badges,chips}.css`를 평탄한 CSS로 작성하고 `src/spectra.css`의 legacy 순서(avatars, badges, breadcrumbs, cards, chips, empty, …)로 import했다.
4. `src/tokens.css`에 14개 토큰을 추가했다: `--spectra-color-on-accent-soft`(avatar 전경 85%), `--spectra-avatar-size{,-xs,-sm,-lg,-xl}`(1.6/0.8/1.2/2.4/3.2rem), `--spectra-control-width-{xs,sm,md,lg}`(180/320/640/960px), `--spectra-z-index-{1,2,3,4}`(100/200/300/400). avatar font-size는 `calc(size / 2)`로 legacy `$size / 2`를 재현했다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 세 파일을 추가했다.

결과 (2026-10-24):

- 세 `verify` 모두 통과(`ok: true`, 누락 클래스·media query·표준 속성 없음). scaffold는 만들지 않고 `inspect`+`verify`로 검사했다.
- 실패 우선: 세 CSS가 없는 번들에서 36개 중 27개가 실패했고, 후행 외부 override 9개만 통과했다. 변환 후 세 브라우저 36개가 모두 통과했다.
- `pnpm test:visual` 279개 통과(기존 243 + 표시 단위 36).
- `pnpm test` 14개, `pnpm check:phase1` 통과(경고 108건 유지, 신규 CSS 경고 없음).
- 일반 67,055바이트, 압축 57,529바이트, gzip 일반 10,574바이트(정적 표면 시점 62,052/53,168/9,764).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- 브라우저 보고 차이로 contract 기대값을 조정한 항목: grid fixture의 item blockification 때문에 `display: inline-block`/`inline-flex`가 `block`/`flex`로 계산되어 display 단언을 제거했고, `top/right: 14.64%`는 layout unit(1/64px)으로 반올림되어(7.0272 → 7.01562) `toBeCloseTo` 허용 오차를 썼다. `.chip`의 `font-size: 90%`는 root가 아니라 상속된 body 0.8rem(16px) 기준이므로 14.4px다.

## 완료한 패킷: 진행·탐색 (2026-10-24)

1. `pnpm migrate:css inspect bars|steps|navs|pagination`으로 legacy 구간을 조사했다. 네 컴포넌트 모두 media query·`!important`·Sass loop가 없고, 상태는 `.active`·`.disabled`·`:hover`/`:focus`/`:active`·`~` 형제 선택자다.
2. `tests/visual/{bars,steps,navs,pagination}.spec.ts`에 각 4개씩 계약을 추가했다. computed style·pixel parity, bar segment radius·`bar-sm`·slider `:active`, step connector·active marker·`~` 형제, nav active/hover/focus·중첩 margin, pagination active/disabled·prev/next를 검증한다.
3. `src/components/{bars,steps,navs,pagination}.css`를 평탄한 CSS로 작성하고 `src/spectra.css`의 legacy 순서(… breadcrumbs, bars, cards, chips, empty, navs, pagination, panels, steps, tiles)로 import했다.
4. `src/tokens.css`에 `--spectra-color-text-emphasis: #505c6e` 1개를 추가했다. legacy nav active의 `darken($gray-color-dark, 10%)` 계산 결과이며 `color-mix()`로 근사하지 않았다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 네 파일을 추가했다.

결과 (2026-10-24):

- 네 `verify` 모두 통과(`ok: true`, 누락 클래스·media query·표준 속성 없음).
- 실패 우선: 네 CSS가 없는 번들에서 48개 중 36개가 실패했고, 후행 외부 override 12개만 통과했다. 변환 후 세 브라우저 48개가 모두 통과했다.
- `pnpm test:visual` 327개 통과(기존 279 + 진행·탐색 48).
- `pnpm test` 14개, `pnpm check:phase1` 통과(경고 108건 유지, 신규 CSS 경고 없음).
- 일반 72,295바이트, 압축 62,056바이트, gzip 일반 11,176바이트(표시 단위 시점 67,055/57,529/10,574).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- 브라우저 보고 차이로 contract 기대값을 조정한 항목: `left/top/width`의 percentage는 세 브라우저 모두 used px로 반환되어(`50%` → `87px`, `100%` → `174px`, `top: 50%` → `1px`) 컨테이닝 박스와의 관계로 검증했다. `--spectra-space-1`은 20px root에서 4px이고, 같은 값의 `padding: 5px 5px`는 `5px`로 직렬화된다. slider z-index 계약은 `:not(:last-child):first-child` 때문에 bar-item을 2개 둔 fixture로 검증했다.

## 완료한 패킷: 메뉴 (2026-10-24)

1. `pnpm migrate:css inspect menus`로 legacy 구간을 조사했다. media query··`!important`·Sass loop가 없고 상태는 `:focus`/`:hover`/`:active`/`.active`다. `.menu`는 `.label`·`.form-checkbox`·`.divider`를 companion으로 사용한다.
2. `tests/visual/menus.spec.ts`에 4개 계약을 추가했다. computed style·pixel parity, menu panel·`menu-nav`·item link 상태·form control·`menu-badge` 위치, 전역·중첩 token scope, 후행 외부 override를 검증한다.
3. `src/components/menus.css`를 평탄한 CSS로 작성하고 `src/spectra.css`의 legacy 순서(empty, menus, modals…)로 import했다.
4. `src/tokens.css`에 `--spectra-shadow-sm`(menus)과 `--spectra-shadow-lg`(modals/popovers 예정)를 추가했다. legacy `shadow-variant(.05rem)`의 alpha 결과 `rgb(48 55 66 / 30%)`를 그대로 옮겼다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 `menus.css`를 추가했다.

결과 (2026-10-24):

- `verify menus` 통과(`ok: true`, 누락 클래스·media query·표준 속성 없음).
- 실패 우선: menus CSS가 없는 번들에서 12개 중 9개가 실패했고, 후행 외부 override 3개만 통과했다. 변환 후 세 브라우저 12개가 모두 통과했다.
- `pnpm test:visual` 339개 통과(기존 327 + menus 12).
- `pnpm test` 14개, `pnpm check:phase1` 통과(경고 108건 유지, 신규 CSS 경고 없음).
- 일반 73,903바이트, 압축 63,449바이트, gzip 일반 11,382바이트(진행·탐색 시점 72,295/62,056/11,176).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- alpha 그림자는 computed style에서 `rgba(48, 55, 66, 0.3)`으로 직렬화되므로 계약은 불투명 `rgb()` 문자열이 아니라 채널 값으로 확인한다.

## 완료한 패킷: 탭 (2026-10-24)

1. `pnpm migrate:css inspect tabs`로 legacy 구간을 조사했다. media query··`!important`·Sass loop가 없고 상태는 `:focus`/`:hover`·`.active`다. `.badge`·`.btn-clear`를 companion으로 사용한다.
2. `tests/visual/tabs.spec.ts`에 4개 계약을 추가했다. computed style·pixel parity, tab border·active(`.tab-item.active a`·`a.active`)·`tab-action`·`.btn-clear` 음수 margin·`tab-block` badge 위치·비-block badge padding, 전역·중첩 token scope, 후행 외부 override를 검증한다.
3. `src/components/tabs.css`를 평탄한 CSS로 작성하고 `src/spectra.css`의 legacy 순서(steps, tabs, tiles)로 import했다.
4. 새 토큰은 추가하지 않았다. 기존 `--spectra-color-border`, `--spectra-color-primary`, `--spectra-color-link`, `--spectra-border-width{,-lg}`, `--spectra-space-{half,1,2}`로 대응했고, legacy의 `$unit-1 - $border-width`·`$unit-2 - $border-width-lg`는 `calc()`로 보존했다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 `tabs.css`를 추가했다.

결과 (2026-10-24):

- `verify tabs` 통과(`ok: true`, 누락 클래스·media query·표준 속성 없음).
- 실패 우선: tabs CSS가 없는 번들에서 12개 중 9개가 실패했고, 후행 외부 override 3개만 통과했다. 변환 후 세 브라우저 12개가 모두 통과했다.
- `pnpm test:visual` 351개 통과(기존 339 + tabs 12).
- `pnpm test` 14개, `pnpm check:phase1` 통과(경고 108건 유지, 신규 CSS 경고 없음).
- 일반 75,406바이트, 압축 64,758바이트, gzip 일반 11,581바이트(menus 시점 73,903/63,449/11,382).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- 브라우저 보고 차이로 contract 기대값을 조정한 항목: `flex: 1 0 0`의 computed `flex-basis`는 `0%`가 아니라 `0px`다. 비-block 탭의 `.badge`는 `padding-right: 0`이 적용되어 padding shorthand가 4값(`9px 0px 4px 7px`)으로 직렬화되므로 계약은 `.badge`가 아닌 일반 link에서 padding을 확인한다.

## 완료한 패킷: 접기 (2026-10-24)

1. `pnpm migrate:css inspect accordions`로 legacy 구간을 조사했다. media query··`!important`·Sass loop가 없고 상태는 `input:checked ~`와 `details[open]`이다.
2. `tests/visual/accordions.spec.ts`에 4개 계약을 추가했다. computed style·pixel parity, radio/checkbox checked 전환·`details` open 전환·icon rotate(90deg)·body `max-height: 50rem`/0·transition, 전역·중첩 spacing scope, 후행 외부 override를 검증한다. icon은 Phase 04 범위이므로 fixture에서 `display: inline-block`·12px box만 부여해 transform을 실제로 적용했다.
3. `src/components/accordions.css`를 legacy selector 순서 그대로 작성하고 `src/spectra.css`의 legacy 첫 컴포넌트 위치(accordions, avatars…)로 import했다.
4. 새 토큰은 추가하지 않았다. header padding은 `--spectra-space-{1,2}`, body margin은 `--spectra-space-2`로 대응했고 `50rem`·`0.25s`·`rotate(90deg)`는 레거시 정적 값 그대로다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 `accordions.css`를 추가했다.

결과 (2026-10-24):

- `verify accordions` 통과(`ok: true`, 누락 클래스·media query·표준 속성 없음). `summary.accordion-header::-webkit-details-marker` 제거도 정적으로 커버된다.
- 실패 우선: accordions CSS가 없는 번들에서 12개 중 9개가 실패했고, 후행 외부 override 3개만 통과했다. 변환 후 세 브라우저 12개가 모두 통과했다.
- `pnpm test:visual` 363개 통과(기존 351 + accordions 12).
- `pnpm test` 14개, `pnpm check:phase1` 통과. 경고는 108→111건으로 늘었고, 증가분 3건은 legacy selector 순서(`input:checked ~` 규칙이 base `.accordion-body`보다 앞)에서 오는 `noDescendingSpecificity`다. 실제 명시도는 checked 규칙이 더 높아 cascade 결과는 레거시와 동일하다.
- 일반 76,075바이트, 압축 65,345바이트, gzip 일반 11,724바이트(tabs 시점 75,406/64,758/11,581).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- 브라우저 차이: `details`를 다시 닫은 뒤 Firefox는 닫힌 하위 트리의 computed `max-height`를 `1000px`로, WebKit은 transition 중간값을 보고했다. 닫힘 상태는 `open` attribute 제거로 검증하고, closed `max-height: 0`은 초기 상태에서 검증한다. radio/checkbox의 uncheck 후 `max-height: 0`은 세 브라우저에서 안정적으로 통과한다.

## 완료한 패킷: 오버레이 (2026-10-24)

1. `pnpm migrate:css inspect dropdowns|popovers`로 legacy 구간을 조사했다. media query·`!important`·Sass loop가 없고, dropdowns는 `:focus`·`.active`·`:hover`, popovers는 4방향 `:hover`/`*:focus` 상태를 가진다. dropdowns는 `slide-down` keyframe을 이름으로 참조하고, popovers는 `.card`와 `shadow-variant(.2rem)`을 재사용한다.
2. `tests/visual/dropdowns.spec.ts`·`popovers.spec.ts`에 각각 4개 계약을 추가했다. computed style·pixel parity, focus/active/hover/right/btn-group과 4방향 배치·transform·card shadow, 전역·중첩 token scope, 후행 외부 override를 검증한다. dropdown menu는 animation이 끝난 뒤 pixel을 비교하고, popover는 방향별 container를 hover 상태로 캡처한다.
3. `src/components/dropdowns.css`·`popovers.css`를 legacy selector 순서 그대로 작성하고 `src/spectra.css`의 legacy 위치(chips 다음, panels 다음)로 import했다.
4. `--spectra-shadow-xl: 0 0.2rem 0.5rem rgb(48 55 66 / 30%)`를 추가했다. popover `.card`의 `shadow-variant(.2rem)` 결과이고 modals도 같은 값을 재사용할 예정이다. width는 `--spectra-control-width-sm`, padding은 `--spectra-space-2`, z-index는 `--spectra-z-index-3`, btn-group radius는 `--spectra-border-radius`로 대응했다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 두 파일을 추가했다.

결과 (2026-10-24):

- `verify dropdowns|popovers` 통과(누락 클래스·keyframe·media query·표준 속성 없음). `slide-down` 참조는 Phase 02 animations에 이미 있다.
- 실패 우선: 두 CSS가 없는 번들에서 24개 중 18개가 실패했고, 후행 외부 override 6개만 통과했다. 변환 후 세 브라우저 24개가 모두 통과했다.
- `pnpm test:visual` 387개 통과(기존 363 + 오버레이 24).
- `pnpm test` 14개, `pnpm check:phase1` 통과. 경고는 111→113건으로 늘었고, 증가분 2건은 popovers의 legacy selector 순서(`:hover` 규칙 다음에 방향별 base 규칙)에서 오는 `noDescendingSpecificity`다. 상태·방향별 hover 규칙이 뒤에 와 실제 cascade 결과는 레거시와 동일하다.
- 일반 77,973바이트, 압축 66,978바이트, gzip 일반 12,013바이트(accordions 시점 76,075/65,345/11,724).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- 브라우저/레이아웃 차이: grid item인 `.dropdown`·`.popover`는 `display: inline-block` 대신 `block`으로 계산되므로 display 단언을 두지 않는다. dropdown menu의 `top: 100%`는 computed style에서 `100%`로 남을 수 있어 `offsetTop`과 container 높이의 관계로 검증한다. `left: auto`는 사용값 px로 보고되므로 `right: 0`과 우측 정렬 관계로 확인한다. popover transform은 translate percentage가 px로 풀리므로 container offsetHeight와의 관계로 검증한다. `border: 0` 뒤 `border-top-width`만 외부에서 바꾸면 style이 `none`이라 0px이 되므로, 외부 override 계약은 `border-top` shorthand로 확인한다.

## 완료한 패킷: modals (2026-10-24)

1. `pnpm migrate:css inspect modals`로 legacy 구간을 조사했다. `:target`/`.active` 표시, overlay·container·header/body/footer, `modal-sm`/`modal-lg`/`modal-fullheight` 변형이 있고 `slide-down` keyframe을 참조한다.
2. `tests/visual/modals.spec.ts`에 4개 계약을 추가했다. hidden/active computed style·active viewport pixel parity, `:target`·`.active`·변형·fullheight 동작, 전역·중첩 token scope, 후행 외부 override를 검증한다. `:target`은 `about:blank#target-modal`로 이동한 뒤 `setContent`해 실제 URL fragment로 확인한다.
3. `src/components/modals.css`를 legacy selector 순서 그대로 작성하고 `src/spectra.css`의 legacy 위치(menus 다음, navs 앞)로 import했다.
4. `--spectra-color-backdrop: rgb(247 248 249 / 75%)`를 추가했다. `rgba($bg-color, .75)` 결과를 그대로 옮긴 값이다. backdrop·container 배경·header 색·spacing·control width·z-index·shadow는 기존 토큰을 재사용했고 `--spectra-shadow-xl`은 popovers와 공유한다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 `modals.css`를 추가했다.

결과 (2026-10-24):

- `verify modals` 통과(누락 클래스·keyframe·media query·표준 속성 없음).
- 실패 우선: modals CSS가 없는 번들에서 12개 중 9개가 실패했고 후행 외부 override 3개만 통과했다. 변환 후 세 브라우저 12개가 모두 통과했다.
- `pnpm test:visual` 399개 통과(기존 387 + modals 12).
- `pnpm test` 14개, `pnpm check:phase1` 통과. 경고는 113→114건으로 늘었고, 증가분 1건은 `.modal-container` base 규칙이 변형·상태 규칙 뒤에 오는 legacy 순서에서 오는 `noDescendingSpecificity`다.
- 일반 79,741바이트, 압축 68,503바이트, gzip 일반 12,261바이트(오버레이 시점 77,973/66,978/12,013).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- `max-height: 100vh`는 computed style에서 viewport px(720px)로 보고되므로 `window.innerHeight`와 비교한다. 고정 modal은 viewport 전체를 덮으므로 parity pixel은 viewport screenshot으로 비교하고 animation(.2s) 종료 후 캡처한다.

## 완료한 패킷: toasts (2026-10-24)

1. `pnpm migrate:css inspect toasts`로 legacy 구간을 조사했다. base toast와 primary/success/warning/error variant, 링크 상태, `.btn-clear` margin, 마지막 `p` margin이 있고 `toast-variant` mixin은 `rgba($color, .95)` 배경과 border-color만 만든다.
2. `tests/visual/toasts.spec.ts`에 4개 계약을 추가했다. computed style·pixel parity, variant·링크 hover/focus/active·clear button·last paragraph 동작, 전역·중첩 token scope, 후행 외부 override를 검증한다.
3. `src/components/toasts.css`를 legacy selector 순서 그대로 작성하고 `src/spectra.css`의 legacy 위치(tiles 다음, tooltips 앞)로 import했다.
4. 토큰 5개(`--spectra-color-toast-{dark,primary,success,warning,error}`)를 추가했다. `rgba($color, .95)` 결과를 그대로 옮긴 값이다. border-color는 기존 `--spectra-color-{dark,primary,success,warning,error}`, 텍스트·링크는 `--spectra-color-on-accent`, clear margin은 `--spectra-space-half`를 쓴다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 `toasts.css`를 추가했다.

결과 (2026-10-24):

- `verify toasts` 통과(누락 클래스·mixin 속성·media query·표준 속성 없음).
- 실패 우선: toasts CSS가 없는 번들에서 12개 중 9개가 실패했고 후행 외부 override 3개만 통과했다. 변환 후 세 브라우저 12개가 모두 통과했다.
- `pnpm test:visual` 411개 통과(기존 399 + toasts 12).
- `pnpm test` 14개, `pnpm check:phase1` 통과. 경고는 114건으로 변동 없다(신규 CSS 경고 없음).
- 일반 81,192바이트, 압축 69,786바이트, gzip 일반 12,447바이트(modals 시점 79,741/68,503/12,261).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- alpha 배경은 computed style에서 `rgba(48, 55, 66, 0.95)`처럼 직렬화되므로 채널·alpha 문자열로 비교한다. `.toast a:active`는 실제 마우스 pressed 상태 대신 `.active` 클래스로 같은 selector를 검증한다.

## 완료한 패킷: tooltips (2026-10-24)

1. `inspect tooltips`가 `@keyframes loading` 경계에서 끝나는 것을 확인하고 legacy 구간을 조사했다. `::after` content·4방향 위치·transform·transition, `[disabled]`/`.disabled`가 있다.
2. `tests/visual/tooltips.spec.ts`에 4개 계약을 추가했다. pseudo computed style·방향별 hover pixel parity, content/hover/focus/disabled·multiline 동작, 전역·중첩 token scope, 후행 외부 override를 검증한다.
3. `src/components/tooltips.css`를 legacy selector 순서 그대로 작성하고 `src/spectra.css`의 마지막 컴포넌트 위치(toasts 다음)로 import했다.
4. `--spectra-color-tooltip: rgb(48 55 66 / 95%)`를 추가했다. `rgba($dark-color, .95)` 결과를 그대로 옮긴 값이다. font-size·spacing·control width·z-index·color·radius는 기존 토큰을 재사용했고 음수 offset은 `calc(var(--spectra-*) * -1)`로 보존했다.
5. `tests/build/css-build.test.ts`의 source map 검사 목록에 `tooltips.css`를 추가했다.

결과 (2026-10-24):

- `verify tooltips` 통과(누락 클래스·pseudo 속성·media query·표준 속성 없음).
- 실패 우선: tooltips CSS가 없는 번들에서 12개 중 9개가 실패했고 후행 외부 override 3개만 통과했다. 변환 후 세 브라우저 12개가 모두 통과했다.
- `pnpm test:visual` 423개 통과(기존 411 + tooltips 12).
- `pnpm test` 14개, `pnpm check:phase1` 통과. 경고는 114건으로 변동 없다.
- 일반 82,993바이트, 압축 71,368바이트, gzip 일반 12,678바이트(toasts 시점 81,192/69,786/12,447).
- `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca…fb924`가 유지됐다.
- pseudo-element 계약: `bottom: 100%`·`left: 50%`는 border가 아닌 client box 기준이므로 `clientWidth`/`clientHeight`와 비교한다. pseudo width는 shrink-to-fit이라 `width` computed 값을 기준으로 translate tx를 계산한다. focus/hover의 opacity·transform은 transition(.2s) 종료 후 읽는다. multiline은 실제 개행을 가진 `data-tooltip`으로 height 차이를 확인한다.

## Phase 03 완료 (2026-10-24)

기본 컴포넌트 20개(accordions, avatars, badges, breadcrumbs, bars, cards, chips, dropdowns, empty, menus, modals, navs, pagination, panels, popovers, steps, tabs, tiles, toasts, tooltips)를 legacy import 순서대로 `src/components/*.css`로 전환했다. `src/spectra.css`는 기본 엔트리 전체가 평탄한 CSS import로 구성되고 `src/components/`의 28개 파일이 요소·컴포넌트를 담는다.

최종 검증:

- `pnpm test:visual` 세 브라우저 423개 통과. 각 컴포넌트는 computed style·pixel parity, 상태·pseudo-element 동작, 전역·중첩 token scope, 후행 외부 override 계약을 가진다.
- `pnpm test` 14개, `pnpm check:phase1` 통과. 경고 114건은 모두 레거시 selector 순서·의도된 `!important`에서 오는 기존 성질이다.
- 기본 번들 일반 82,993바이트, 압축 71,368바이트, gzip 일반 12,678바이트.
- `dist/spectre*.css`, `docs/dist/*`, Gulp/Sass, 패키지 metadata는 변경하지 않았고 dist SHA-256 `c7f773ca…fb924`가 유지됐다.
- Phase 03에서 추가한 토큰: `--spectra-color-on-accent-soft`, `--spectra-avatar-size*`, `--spectra-control-width-*`, `--spectra-z-index-*`, `--spectra-color-text-emphasis`, `--spectra-shadow-{sm,lg,xl}`, `--spectra-color-backdrop`, `--spectra-color-toast-*`, `--spectra-color-tooltip`.

## 수용 조건

### 공통

- selector 순서·상세도, 공개 클래스, 기본 외형, 상태·pseudo-element를 legacy와 동일하게 유지한다.
- 기존 `--spectra-*` 토큰을 재사용하고, 실제 테마 제어에 필요한 값만 컴포넌트·의미 토큰으로 추가한다.
- `<component>`마다 `tests/visual/<component>.spec.ts`에 legacy 대비 computed style·대표 pixel, 상태, token scope(전역·중첩·영향 없는 형제), 후행 외부 override 계약을 둔다.
- media query가 없으므로 breakpoint 계약은 없다. viewport는 960px 기본과 fixture 폭으로 검증한다.
- animation은 computed `animation-*`와 paused probe로 keyframe 값을 검증하고, pixel 비교는 animation을 고정한다.
- `pnpm migrate:css verify <component> --target src/components/<component>.css` 통과. 원본 `src/_<component>.scss` negative verify는 종료 코드 1로 실패해야 한다.

### 패킷별 상태·상호작용

- **정적 표면**: breadcrumbs의 `:not(:first-child)::before` slash와 `:not(:last-child)` 여백, cards의 header/body/footer·image radius, panels의 flex·scroll, tiles의 `tile-centered` ellipsis, empty의 spacing.
- **표시 단위**: avatar의 4크기와 `avatar-presence`(online/busy/away)·`data-initial`, badge의 `[data-badge]`·빈 badge 점·`.btn`/`.avatar` 위치, chip의 `.active`·avatar/btn-clear 여백.
- **진행·탐색**: bar의 first/last radius와 `bar-sm`, bar-slider `:active` box-shadow, steps의 active와 `~` 형제 색, nav의 active/hover와 중첩 margin, pagination의 `.active`·`.disabled`·prev/next.
- **menus**: item link의 `:focus`/`:hover`/`:active`/`.active`, `menu-badge .label`, 중첩 menu 여백.
- **tabs**: `.tab-item.active a`와 `a.active`, `.tab-block`에서 badge 위치, tab-action, `.btn-clear` 음수 margin.
- **accordions**: radio input `:checked ~`와 `details[open]`에서 icon rotate(90deg)·body `max-height: 50rem`, 기본 `max-height: 0`, transition `.25s`, `summary::-webkit-details-marker` 제거.
- **dropdowns/popovers**: `.active`·`.dropdown-toggle:focus + .menu`·`.menu:hover` 표시, `dropdown-right`, popover 4방향의 `:hover`/`*:focus`, transform·opacity·transition, popover 내 `.card` shadow.
- **tooltips**: `::after` content·최대 폭·ellipsis·`white-space: pre`, `:focus`/`:hover`, `[disabled]`/`.disabled`의 pointer-events, 4방향 transform.
- **modals**: `:target`(fragment 이동)과 `.active`, overlay 알파, `slide-down .2s`, `modal-sm`/`modal-lg`/`modal-fullheight`, header/body/footer padding.
- **toasts**: 기본·primary·success·warning·error 배경·border alpha, 링크 hover/focus/active opacity, `.btn-clear`, 마지막 `p` margin.

## 토큰 계획

값은 체크인된 `dist/spectre.css`에서 확인해 명시한다.

- z-index: `--spectra-z-index-1: 100` … `--spectra-z-index-4: 400`. zindex-0은 기존 `--spectra-z-index-active: 1`을 사용한다.
- 폭: `--spectra-control-width-{xs,sm,md,lg}` (180/320/640/960px).
- 그림자: `--spectra-shadow-sm`(menus), `--spectra-shadow-lg`(modals/popovers).
- alpha 표면: avatar 전경 `rgb(255 255 255 / 85%)`, modal overlay `rgb(255 255 255 / 75%)`, tooltip 배경 `rgb(48 55 66 / 95%)`, toast variant 배경.
- avatar: `--spectra-avatar-size`(1.6rem)와 `-xs/-sm/-lg/-xl`(0.8/1.2/2.4/3.2rem). font-size는 size/2를 `calc()`로 표현한다.
- badge·chip·step·bar의 크기·오프셋은 기존 spacing·radius·font token으로 표현하고, 독립 조정 가치가 없는 값은 리터럴로 둔다.

## 검증

```sh
pnpm migrate:css verify <component> --target src/components/<component>.css
pnpm check:phase1
pnpm build:phase1
pnpm test
pnpm test:visual
git diff --check
```

- `pnpm check:phase1`은 `src/components`를 이미 포함한다. 새 파일은 Biome 통과가 필요하다.
- `pnpm test`의 source map 검사 목록에 신규 컴포넌트를 추가한다.
- `pnpm test:visual`은 세 브라우저 전체를 유지한다. 실패 우선 증거와 최종 통과 수를 phase 문서에 기록한다.
- Safari/iOS Safari 16.4 실기기 검증은 Phase 04–05까지 미수행 상태로 남긴다.

## 범위 결정

- `typography`, `asian`, `tables`, `media`, `forms`, `labels`, `codes`는 `src/components/`에 유지한다. 문서 사이트의 `elements`/`components` 구분은 문서 정보 구조이므로 소스 디렉터리 이동(`src/elements/`)을 하지 않는다. 이동은 import·source map·테스트 경로를 불필요하게 흔든다.
- 컴포넌트 CSS가 서로를 직접 import하지 않는다. companion이 필요한 테스트 fixture만 legacy와 동일하게 함께 로드한다.
- `slide-down` keyframe은 `src/utilities/animations.css`에 유지하고 dropdowns·modals가 이름으로 참조한다.

## 완료 조건

- 20개 컴포넌트가 `src/components/*.css`로 전환되고 `src/spectra.css`에 legacy 순서로 포함된다.
- 기본 번들에 Sass 구문·미해결 `--spectra-*` fallback이 없고, 새 컴포넌트의 정적 verify와 세 브라우저 계약이 모두 통과한다.
- `pnpm check:phase1`, `pnpm test`, `pnpm build:phase1`, `pnpm test:visual`, `git diff --check`가 통과한다.
- `dist/spectre*.css`와 docs 사본이 변경되지 않았고 기존 SHA-256이 유지된다.
- phase 문서·`progress.md`·`handoff.md`에 결과와 남은 결정(실기기 검증, Phase 04 범위)을 기록한다.
