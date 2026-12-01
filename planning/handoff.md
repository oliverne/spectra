# 작업 인계

갱신일: 2026-12-01

이 문서는 새 세션·모델·에이전트의 진입점이다. 상태의 원본은 [progress.md](progress.md), 전체 계약과 단계 순서는 [plan.md](plan.md), 완료된 직전 범위는 [Phase 03 문서](phase-03-components.md)이고, 다음은 Phase 04다. Phase 03은 2026-10-24에 완료됐다. Phase 04(experimentals·icons·RTL) 실행 문서는 2026-10-25에 [phase-04-experimentals-icons-rtl.md](phase-04-experimentals-icons-rtl.md)로 확정했고, 패킷 0(도구·엔트리)·패킷 1(autocomplete·calendars)을 2026-12-01에 완료했다(다음은 패킷 2).

## 새 컨텍스트 시작 순서

1. 루트 `AGENTS.md`와 이 문서를 읽는다.
2. `planning/plan.md`, `planning/progress.md`, 현재 phase 문서를 읽는다.
3. `git status --short --branch`와 최근 커밋을 확인한다. 아래 변경 세트와 검증 기록은 2026-10-24 스냅샷이므로 현재 결과로 다시 확인한다.
4. Node.js `24.21.0`, pnpm `12.5.1`인지 확인한다.
5. 컴포넌트 전환에는 `.agents/skills/spectra-css-migration/SKILL.md`를 적용한다.
6. 현재 phase의 다음 미완료 작업 패킷 하나만 구현하고 검증한다. 완료되지 않은 phase를 건너뛰거나 다음 phase 구현으로 자동 전환하지 않는다.
7. 작업을 마칠 때 실제 결과로 phase 문서, `progress.md`, 이 문서를 갱신한다.

## 현재 체크포인트

- Phase 01과 Phase 02가 완료됐다. Phase 02는 마이그레이션 도구와 `layout`, `hero`, `navbar`, `typography`, `asian`, `tables`, `media`, `forms`, `labels`, `codes`, `animations`, `utilities` 패킷을 완료했다. Phase 03 실행 문서, tooltips legacy 경계 도구 보완, 정적 표면 5개, 표시 단위 3개, 진행·탐색 4개, menus, tabs, accordions, 오버레이(dropdowns, popovers), modals, toasts, tooltips를 완료했다. Phase 03은 2026-10-24에 완료됐다.
- Phase 04 패킷 1(autocomplete·calendars)을 완료했다. `src/experimentals/autocomplete.css`·`calendars.css`가 신규 토큰 없이 기존 토큰만 사용한다(예외: `$secondary-color-light` `#fefeff` hover 배경은 리터럴 + 주석). exp 번들은 6,637바이트(압축 5,822)이고 RTL은 89,917바이트다. base는 82,993바이트로 불변이다. visual 453개(신규 30개), `pnpm test` 24개, `check:phase1` 경고 118건(calendars selector 순서 4건 추가).
- Phase 04 패킷 0(도구·엔트리)을 완료했다. `scripts/build-css.mts`는 엔트리 basename에서 출력 파일명을 유도하고 `buildAll()`로 base→exp→icons→rtl을 빌드한다. `scripts/css-migration.mts`는 `--bundle base|exp|icons`(기본 base)·`--entry`/`--legacy` override·문자열 변수 interpolation을 지원하고, `%placeholder`를 selector 후보에서 제외한다. `src/spectra-exp.css`·`src/spectra-icons.css`는 banner만, `docs/src/css/spectra-rtl.css`는 base+exp import와 override 3개를 담는다. 산출물은 base 82,993, exp 167, icons 161, rtl 83,447바이트다. `src/experimentals`는 패킷 1에서 `check:phase1`에 추가한다.
- Phase 04 실행 문서를 2026-10-25에 확정했다. 계약 요지: exp 12개는 `src/experimentals/*.css`로 전환하고 번들은 토큰을 재선언하지 않으며(`var(--spectra-*, fallback)`), icons는 `src/icons/{core,navigation,action,object}.css`로 base 없이 단독 렌더링되고, RTL은 `docs/src/css/spectra-rtl.css` 합본에 override 3개(`left: auto` 포함)만 둔다. 반복 선택자는 carousel 8×2, filter 9+8, viewer 36을 확장 CSS로 체크인한다. 산출물은 `build/phase-01/spectra{,-exp,-icons,-rtl}.css{,.map,.min.css}`이고 `dist/`·`docs/dist/`는 건드리지 않는다. 신규 토큰 7개, `build:phase1`/`check:phase1` 이름 유지, UA pseudo-element는 pixel-only 예외다.
- `src/spectra.css`는 tokens, normalize/base, typography, asian, tables, buttons, forms, labels, codes, media, layout, hero, navbar, accordions, avatars, badges, breadcrumbs, bars, cards, chips, dropdowns, empty, menus, modals, navs, pagination, panels, popovers, steps, tabs, tiles, toasts, tooltips, animations, utilities 순서로 조립한다. `src/components/*.css`, `src/layout/*.css`, `src/utilities/*.css`가 레거시 평탄 CSS를 담는다. Sass partial은 Phase 06까지 남겨둔다.
- `pnpm migrate:css inspect|scaffold|verify`가 SCSS 조사, 체크인된 기존 CSS 구간 추출, 후보의 정적 범위 검사를 제공한다. `legacySlice`는 마지막 완전한 규칙까지만 남겨 다음 컴포넌트의 부분 selector 클래스가 새지 않는다. `verify`는 Lightning CSS가 `top/right/bottom/left`를 접은 `inset` 축약을 물리 longhand 커버리지로 인정한다. selector 경계가 없는 구간은 `--legacy-start`/`--legacy-end`, 분할 파일은 `--target` 반복으로 검사하며 `@keyframes` 이름 누락을 실패로 계산한다.
- `layout`, `hero`, `navbar`, `typography`, `asian`, `tables`, `media`, `forms`, `labels`, `codes` 작업 패킷은 무시되는 `build/migration/<component>/`에 있다. `animations`와 `utilities`는 `legacy: null`이라 scaffold를 만들지 않았고 range verify로 정적 검사를 대신했다. 같은 workspace에서 파일이 존재하면 `scaffold`를 다시 실행하지 않는다(기존 패킷을 덮어쓰지 않고 실패한다). 새 checkout처럼 파일이 없으면 명령으로 재생성한다.
- 기존 Gulp/Sass, Pug, `dist/spectre*.css`, `docs/dist/spectre*.css`, 패키지 `main`은 유지돼 있다. 정식 `dist/spectra.css`는 아직 없다.
- `pnpm-workspace.yaml`이 이번 세션에 생겼다. `allowBuilds`에서 `node-sass`만 `false`이고 `core-js`, `es5-ext`, `fsevents`, `highlight.js`는 `true`다. node-sass postinstall은 darwin-arm64 바이너리 404와 python2 부재로 실패해 install을 막는다.

### Phase 03 tooltips 변경 세트

아래 파일이 커밋되지 않은 tooltips 작업 트리를 구성한다. 정적 표면까지는 `664fb07`, 표시 단위·진행·탐색·menus는 `03559ea`, tabs·accordions·오버레이는 `666776d`, modals는 `fbca524`, toasts는 `d934b48`로 커밋됐다. 커밋 여부와 브랜치·원격 차이는 새 컨텍스트에서 Git으로 다시 확인한다.

```text
modified  src/spectra.css
modified  src/tokens.css
modified  tests/build/css-build.test.ts
added     src/components/tooltips.css
added     tests/visual/tooltips.spec.ts
modified  planning/phase-03-components.md
modified  planning/progress.md
modified  planning/handoff.md
modified  planning/plan.md
```

무시되는 작업물:

```text
build/phase-01/spectra.css
build/phase-01/spectra.css.map
build/phase-01/spectra.min.css
build/migration/{layout,hero,navbar,typography,asian,tables,media,forms,labels,codes,tooltips,breadcrumbs,cards,panels,tiles,empty}/{inspection.json,legacy.css,candidate.css}
```

표시 단위·진행·탐색·menus·tabs는 `inspect`+`verify`만 사용했고 새 `build/migration/{avatars,badges,chips,bars,steps,navs,pagination,menus,tabs}/` 패킷은 만들지 않았다. 이 변경 세트에는 새 의존성이 없고 `pnpm-lock.yaml`은 바뀌지 않았다.

## 마지막 검증 근거

- `pnpm migrate:css verify breadcrumbs|cards|panels|tiles|empty --target src/components/<component>.css`: 모두 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify avatars|badges|chips --target src/components/<component>.css`: 모두 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify bars|steps|navs|pagination --target src/components/<component>.css`: 모두 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify menus --target src/components/menus.css`: 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify tabs --target src/components/tabs.css`: 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify accordions --target src/components/accordions.css`: 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify dropdowns|popovers --target src/components/<component>.css`: 모두 통과. 누락 클래스·media query·표준 속성이 없다.
- `pnpm migrate:css verify modals --target src/components/modals.css`: 통과. 누락 클래스·keyframe·media query·표준 속성이 없다.
- `pnpm migrate:css verify toasts --target src/components/toasts.css`: 통과. 누락 클래스·mixin 속성·media query·표준 속성이 없다.
- `pnpm migrate:css verify tooltips --target src/components/tooltips.css`: 통과. 누락 클래스·pseudo 속성·media query·표준 속성이 없다.
- `pnpm migrate:css verify animations --target src/utilities/animations.css --legacy-start "@keyframes loading" --legacy-end ".text-primary"`: 통과. 누락 keyframe·속성이 없다.
- `pnpm migrate:css verify utilities --legacy-start ".text-primary"` + `src/utilities/*.css` 8개 반복 target: 통과. 누락 클래스·keyframe·media query·표준 속성이 없다.
- `pnpm migrate:css verify <component> --target src/_<component>.scss`: layout/hero/navbar/typography/asian/tables/media/forms/labels/codes 모두 의도대로 종료 코드 1. 잔존 Sass와 breakpoint 불일치를 보고했다.
- `pnpm migrate:css verify autocomplete|calendars --bundle exp --target src/experimentals/<component>.css`: 모두 통과. 누락 클래스·keyframe·media query·표준 속성이 없다.
- `pnpm test:visual`: 세 브라우저 453개 통과(Phase 03의 423개 + 패킷 1의 30개).
- `pnpm check:phase1`: 통과. 경고 118건(Phase 03의 114건 + calendars의 legacy selector 순서 4건).
- `pnpm test`: 2개 파일 24개 통과(Phase 03의 14개 + 패킷 0의 9개 + 주석 내 Sass 이름 회귀 1개). 패킷 0 계약은 4개 엔트리 빌드·파생 파일명·source map·exp/icons의 토큰 비선언·RTL 토큰 1블록과 override·4개 엔트리 재빌드 byte-identity·exp/icons/RTL 배포물 SHA-256, 그리고 exp/icons 16개 컴포넌트의 legacy 경계·interpolation·잘못된 bundle 거부를 검사한다. 실패 우선으로 8개가 실패했다.
- `pnpm build:phase1` 4개 엔트리: base 82,993/71,368바이트(Phase 03과 byte-identical), exp 167/121, icons 161/113, rtl 83,447/71,655.
- `pnpm test:visual`: 423개 통과(Phase 03과 동일). base 번들이 바뀌지 않았으므로 기존 계약이 그대로 통과한다.
- `pnpm test`: 2개 파일 14개 통과. source map의 `src/components/*.css`, `src/layout/*.css`, `src/utilities/*.css` 포함 검사를 추가했다. range verify·keyframe 누락·다중 target·잘못된 start selector 회귀 검사를 추가했다.
- 실패 우선: 정적 표면 CSS가 없는 번들에서 `tests/visual/{breadcrumbs,cards,panels,tiles,empty}.spec.ts` 60개 중 47개가 실패했다(외부 override 13건은 라이브러리 CSS가 없어도 통과).
- `pnpm test:visual`: Chromium/Firefox/WebKit 423개 통과(기존 411 + tooltips 12). tooltips는 pseudo content·4방향·hover/focus/disabled·multiline과 token scope·외부 override를 검증한다.
- 실패 우선: tooltips 1개 spec 12개 중 9개가 실패했고 외부 override 3개만 통과했다. 변환 후 12개가 모두 통과했고 Phase 03 전체 423개가 통과했다.
- `pnpm check:phase1`: 통과. 경고 114건(레거시 show/hide 12건, typography 2건, forms 17건, utilities의 레거시 `!important` 77건, accordions 3건, popovers 2건, modals 1건). tooltips 신규 경고는 없다.
- `pnpm build:phase1`: 통과. 일반 82,993바이트, 압축 71,368바이트, gzip 일반 12,678바이트(toasts 시점 81,192/69,786/12,447).
- WebKit에서 `:root` custom property가 있을 때 단일 `<select>`의 `getComputedStyle`이 rem 기반 값을 초기 16px root로 보고하는 현상을 확인했다. 실제 렌더링은 legacy와 byte-identical이므로 CSS 보정을 넣지 않았고, WebKit에 한해 select computed style 비교만 제외한 뒤 pixel 비교를 유지했다. 1.25배 CSS 보정은 실제 렌더링을 확대해 회귀를 만들었다.
- `pnpm test` 14개 통과. `tests/build/css-migration.test.ts`에 `tooltips`가 `@keyframes loading`에서 끝나는 회귀 검사와 `scaffold tooltips`의 utilities 비포함 검사를 추가했다.
- `git diff --check`: 통과. `dist/spectre*.css`와 docs 사본은 변경하지 않았고 SHA-256 `c7f773ca3363bc5bd54b2849c0e37435c9e1afbb353fc1d79e16d422907fb924`가 유지됐다.
- Playwright 세 브라우저 바이너리는 이전 세션에 설치했다.
- Safari/iOS Safari 16.4 실기기 검증은 미수행이다. Playwright WebKit 결과로 대체하지 않는다.

## 고정 결정과 주의점

- 프로젝트명은 Spectra, 공개 토큰 접두사는 `--spectra-*`다. 공개 클래스, 기본 외형, selector 상세도·순서와 외부 override를 유지한다.
- 표준 CSS와 평탄한 selector를 사용한다. native nesting과 cascade layer를 도입하지 않는다.
- 지원 범위는 최근 Chrome·Edge·Firefox 2개 major, Firefox ESR, Safari/iOS Safari 16.4 이상이다. IE와 EdgeHTML은 지원하지 않는다.
- media query의 480/600/840/960/1280/1440px 경계는 정적 값으로 유지한다. media query 조건에 CSS 변수를 사용하지 않는다.
- Sass의 `darken`, `lighten`, `rgba`, `lightness` 결과를 근사하지 않는다. 체크인된 기존 CSS의 계산 결과를 상태·대비·alpha 토큰으로 명시한다.
- 기존 Node Sass 4.14.1 빌드는 실행하지 못한다. `pnpm-workspace.yaml`의 `allowBuilds`에서 `node-sass: false`로 두어 pnpm 명령이 install 단계에서 막히지 않게 한다. 다른 승인 빌드는 통과한다. 이 allow/deny는 Phase 06 clean install 전에 재검토한다.
- migration `candidate.css`는 기존 CSS의 작업용 사본이다. 정적 `verify` 통과는 token scope, cascade, computed style, 픽셀 parity를 증명하지 않는다.
- Lightning CSS는 `position: absolute`의 `top/right/bottom/left`를 `inset`으로 접는다. `verify`는 `inset`이 있으면 네 물리 longhand가 커버된 것으로 본다(축약은 항상 네 변을 재설정한다).
- Lightning CSS가 숫자를 float32·6자리로 직렬화한다. `8.33333333%`가 `8.33333%`로 저장돼 일부 viewport에서 column computed width가 layout unit(1/60~1/64px)만큼 어긋난다. layout 시각 계약은 0.05px 허용 오차를 쓰고 pixel은 byte 비교를 유지한다. 소스의 calc·custom property 형태로도 정밀도를 되돌릴 수 없다.
- `verify`는 주석을 제거한 소스에서 미해결 Sass를 찾는다. 주석에 적은 `$variable`·interpolation은 오류가 아니다.
- autocomplete 입력은 flex item이라 `display: inline-block`이 `block`으로 계산된다. Firefox는 `<input>`의 `line-height`를, Chromium/Firefox는 `margin: … auto` shorthand를 다르게 직렬화하므로 계약은 display·line-height·auto margin을 단언하지 않는다.
- calendars range `::before`는 절대 위치라 `left: 50%`/`left: auto`가 사용값 px로 보고되고, `calendar-lg` 셀은 1px 테두리 때문에 padding box 오프셋이 border box 폭보다 1~2px 작다. 계약은 컨테이너 폭과의 관계(±2px)로 검증한다.
- `$secondary-color-dark`(`#e5e5f9`)는 `--spectra-color-text-secondary`로 매핑했고, `$secondary-color-light`(`#fefeff`)는 대응 토큰이 없어 리터럴 + 주석으로 남겼다. 토큰 예산(7개)을 지키기 위한 결정이며 후속 token audit 대상이다.
- helper의 `--bundle`은 엔트리와 레거시 번들을 함께 고른다(`base`: `src/spectre.scss`/`dist/spectre.css`, `exp`: `src/spectre-exp.scss`/`dist/spectre-exp.css`, `icons`: `src/spectre-icons.scss`/`dist/spectre-icons.css`). `--entry`/`--legacy`가 개별 override다. `%placeholder` 블록은 selector 경계 후보가 아니다(`@extend`로만 출력된다). 문자열 변수 `$name: "literal";`만 `#{$name}` 치환에 쓰이고, 그 밖의 interpolation은 slice를 만들지 않고 이유를 보고한다.
- `src/spectre-icons.scss`는 `icons/icons-core`를 import한다. helper는 `icons/core`·`icons/icons-core`를 같은 컴포넌트로 해소하고 `nextComponent`는 짧은 이름(`icons/navigation`)으로 보고한다.
- helper는 `src/spectre.scss`의 직접 import이면서 명확한 selector 경계가 있는 컴포넌트를 scaffold한다. keyframes로 시작하는 `animations`와 간접 aggregator인 `utilities`는 `legacy: null`이므로 `verify --legacy-start/--legacy-end`와 반복 `--target`으로 검사한다. 다음 컴포넌트가 selector 없이 `@keyframes`로 시작하면 그 prelude를 slice 경계로 쓴다(`tooltips`→`animations`).
- helper의 legacy 구간은 마지막 완전한 규칙에서 끝난다. 다음 컴포넌트의 부분 selector 클래스가 섞이지 않는다.
- `typography`, `asian`, `tables`, `media`, `forms`, `labels`, `codes`는 기존 `src/components/`에 둔다. Phase 03 문서에서 `src/elements/` 이동을 하지 않기로 결정했다(문서 사이트 정보 구조와 소스 디렉터리 분리).
- Firefox는 `small`의 80% font-size를 `12.7969px`로, WebKit은 중첩 `code`의 `line-height`를 `20.400002px`로 보고한다. labels/codes 계약은 절대값 대신 허용 오차와 line-height 비율(1.25/1.5)로 검증한다. Firefox/WebKit은 `text-*` em font-size를 `19.1875px`/`19.200001px`처럼 다르게 보고하므로 utilities 계약은 `toBeCloseTo`를 쓴다. `:visited`는 규칙·토큰 존재만 정적으로 확인한다.
- WebKit의 단일 `<select>` computed style 보고 차이는 실제 렌더링과 무관한 브라우저 동작이다. `forms.spec.ts`는 WebKit에서 select computed style만 제외하고 pixel 비교를 유지한다. CSS 보정으로 computed style을 맞추면 실제 렌더링이 확대되므로 금지한다. Safari 실기기에서도 같은 현상인지 확인하려면 Phase 04–05의 실기기 검증이 필요하다.
- 표시 단위 계약은 grid fixture의 item blockification을 고려한다. `.avatar`의 `inline-block`, `.chip`의 `inline-flex`는 grid item에서 `block`/`flex`로 계산되므로 display 단언은 두지 않는다. `top/right: 14.64%`는 layout unit(1/64px)으로 반올림되어(7.0272 → 7.01562) `toBeCloseTo` 허용 오차를 쓴다. `.chip`의 `font-size: 90%`는 root가 아니라 상속된 body 0.8rem 기준(14.4px)이다.
- 표시 단위에서 추가한 토큰: `--spectra-color-on-accent-soft`, `--spectra-avatar-size{,-xs,-sm,-lg,-xl}`, `--spectra-control-width-{xs,sm,md,lg}`, `--spectra-z-index-{1,2,3,4}`. avatar font-size는 `calc(var(--spectra-avatar-size…) / 2)`로 legacy `$size / 2`를 재현한다.
- 진행·탐색에서 nav active `darken($gray-color-dark, 10%)` 결과를 `--spectra-color-text-emphasis: #505c6e`로 명시했다. `.bar-slider .bar-slider-btn`의 `:active` box-shadow는 primary를 참조하고, slider z-index는 `--spectra-z-index-active`를 쓴다.
- menus에서 `--spectra-shadow-sm: 0 0.05rem 0.2rem rgb(48 55 66 / 30%)`와 `--spectra-shadow-lg: 0 0.1rem 0.3rem rgb(48 55 66 / 30%)`를 추가했다. sm은 menus가 사용하고 lg는 modals/popovers 패킷이 사용한다. alpha 그림자는 computed style에서 `rgba(48, 55, 66, 0.3)`으로 직렬화되므로 채널 값으로 검증한다.
- tabs 계약에서 `flex: 1 0 0`의 computed `flex-basis`는 `0%`가 아니라 `0px`다. 비-block 탭의 `.badge`는 `padding-right: 0`이 적용되어 padding shorthand가 4값으로 직렬화되므로 padding은 일반 link에서 확인한다. legacy의 `$unit-1 - $border-width`·`$unit-2 - $border-width-lg`는 `calc()`로 보존했다.
- accordions는 legacy selector 순서(`input:checked ~` 규칙이 base `.accordion-body`보다 앞)를 보존해 `noDescendingSpecificity` 경고 3건이 추가됐다(총 111건). 실제 명시도는 checked 규칙이 더 높아 cascade 결과는 레거시와 같다.
- `details`를 다시 닫은 뒤 Firefox는 닫힌 하위 트리의 computed `max-height`를 `1000px`로, WebKit은 transition 중간값을 보고한다. 계약은 닫힘을 `open` attribute 제거로 검증하고, closed `max-height: 0`은 초기 상태에서 확인한다. icon은 Phase 04 범위이므로 accordions fixture가 `display: inline-block`·12px box만 부여한다.
- 오버레이 계약에서 grid item인 `.dropdown`·`.popover`는 `display: inline-block` 대신 `block`으로 계산되므로 display 단언을 두지 않는다. dropdown menu의 `top: 100%`는 computed style에 `100%`로 남고, `left: auto`는 사용값 px로 보고되므로 `offsetTop`·우측 정렬 관계로 검증한다. popover transform은 translate percentage가 px로 풀리고 `offsetHeight` 기준이므로 방향별 tx/ty를 container 높이와의 관계로 확인한다. `border: 0` 뒤 `border-top-width`만 바꾸면 style이 `none`이라 0px이 되므로 외부 override는 `border-top` shorthand를 쓴다.
- popover `.card`는 `shadow-variant(.2rem)` 결과인 `--spectra-shadow-xl: 0 0.2rem 0.5rem rgb(48 55 66 / 30%)`를 사용한다. modals container도 같은 토큰을 재사용한다. dropdowns·modals는 `slide-down` keyframe을 이름으로만 참조하고, parity screenshot은 animation(.15s/.2s) 종료 후 비교한다.
- tooltips의 `bottom: 100%`·`left: 50%`는 border가 아닌 client box 기준이므로 `clientWidth`/`clientHeight`와 비교한다. pseudo width는 shrink-to-fit이므로 translate tx는 computed width로 계산하고, focus/hover transition(.2s) 종료 후 opacity·transform을 읽는다. multiline은 실제 개행이 든 `data-tooltip`의 height 차이로 확인한다.
- toasts의 alpha 배경은 `rgba(48, 55, 66, 0.95)`처럼 직렬화되므로 채널·alpha 문자열로 비교한다. `toast-variant`의 배경은 `--spectra-color-toast-*` 5개로 토큰화했고 border-color는 기존 색 토큰을 재사용한다.
- modals의 `:target` 계약은 `about:blank#target-modal`로 이동한 뒤 `setContent`해 URL fragment를 유지한다. `max-height: 100vh`는 computed style에서 viewport px로 보고되므로 `window.innerHeight`와 비교한다. `--spectra-color-backdrop`은 `rgba($bg-color, .75)` 결과다.
- 진행·탐색 계약에서 `left/top/width` percentage는 세 브라우저 모두 used px로 반환된다(`left: -50%` → `-87px`, `width: 100%` → `174px`, `top: 50%` → `1px`). 픽셀 상수 대신 컨테이닝 박스와의 관계로 검증한다. `--spectra-space-1`은 20px root에서 4px이고 같은 값의 `padding: 5px 5px`는 `5px`로 직렬화된다.
- npm 식별자, 정식 배포 경로, `package.json`의 `main`, Gulp/Sass 제거는 Phase 06 전까지 확정하거나 변경하지 않는다.
- 기존 라이선스·저작권·원작자 출처와 역사 기록을 유지한다.

## 즉시 재개할 작업

Phase 04 패킷 2(carousels·filters)부터 시작한다. 실행 계약은 [phase-04-experimentals-icons-rtl.md](phase-04-experimentals-icons-rtl.md)에 있고, 패킷 2는 carousel 8×2(`.carousel-locator:nth-of-type(1..8):checked`)·filter 9+8(`#tag-0..8`, `1..8`) 반복 선택자를 확장 CSS로 체크인하고 `src/experimentals/{carousels,filters}.css`를 작성하며, `tests/visual/{carousels,filters}.spec.ts` 각 5개 계약(실패 우선)을 추가한다. carousel은 `@keyframes carousel-slidein`·`carousel-slideout`과 `.75s`/`1s` 애니메이션을 쓰므로 스크린샷은 `animations: "disabled"`로 캡처한다(결정 14). filter는 `@extend`로만 출력되는 `%filter-checked-nav`·`%filter-checked-body` 결과를 명시 규칙으로 펼친다.

Phase 04의 나머지 패킷 순서와 수용 조건은 실행 문서를 따른다: 1 autocomplete·calendars, 2 carousels·filters, 3 comparison-sliders·viewer-360, 4 meters·progress·sliders, 5 off-canvas·parallax·timelines, 6 icons core·navigation, 7 icons action·object, 8 RTL. Phase 05–06의 범위와 단계 전환 규칙은 [plan.md의 `이후 단계 실행 로드맵`](plan.md)을 따른다. 현재 패킷이나 phase가 완료되기 전 다음 범위로 자동 전환하지 않는다.

## 다음 인계 때 갱신할 내용

- 완료한 작업 패킷과 실제 변경 파일
- 실행한 명령과 결과, 미실행 또는 환경 제한 검증
- 현재 Git 상태와 ignored 작업물의 재생성 필요 여부
- 남은 결정·차단 조건과 다음 한 작업 패킷
