# Phase 05 — Spectra Astro Documentation Site

상태: 완료 · 작성일: 2026-12-03 · 완료일: 2026-12-03

## 목표와 범위 전환 결정

기존 Pug/Gulp 기반 `docs/` 문서를 변환하는 대신 **폐기**하고, 새로운 `spectra.css`를 위한 **Astro 기반 정적 문서 사이트**를 `docs/`에 새로 구축한다.

- **프레임워크**: Astro 7 (`output: "static"`, `base: "/"`, `pnpm-workspace.yaml` 내 `@spectra/docs` 워크스페이스 패키지)
- **다국어(i18n)**: 영어 기본(`/`) + 한국어(`/ko/`), 헤더 언어 전환기 제공
- **UI/UX 방향**: shadcn/ui 스타일의 모던한 문서 셸(라이트/다크 모드, 사이드바, 목차, `Cmd+K` 검색, Preview/Code 탭, 원클릭 복사) + 모든 프리뷰는 격리된 `<iframe>`에서 실제 `spectra*.css` 번들을 로드해 실시간 `--spectra-*` 토큰 테마 변경을 시연
- **전체 커버리지**: 랜딩 페이지, 가이드 4종(Getting Started, Theming, Migration, Browsers), 컴포넌트 갤러리(`/gallery`), 실시간 토큰 커스터마이저(`/tokens`), 아이콘 탐색기(`/icons`), 그리고 Elements(8) · Layout(3) · Components(20) · Experimentals(12) · Utilities(9) · RTL(1) 전 53개 레퍼런스 페이지(EN + KO 총 106개 동적 라우트)
- **README 갱신**: 루트 `README.md`를 Spectra 명칭, `--spectra-*` 토큰, 신규 빌드/문서 명령, 브라우저 지원 및 Spectre.css 원본 출처/MIT 라이선스로 갱신

## 진입 조건 및 선행 이관

기존 `docs/` 폐기 전 Phase 01–04 빌드·회귀 계약을 보존하기 위해 다음 두 파일을 안전하게 이관한다.

1. `docs/src/css/spectra-rtl.css` → `src/spectra-rtl.css` (엔트리 4개를 `src/`에 통합, 내부 `@import`를 `./spectra.css`, `./spectra-exp.css`로 조정)
2. `docs/dist/spectre-rtl.css` → `tests/fixtures/legacy/spectre-rtl.css` (SHA-256 `3be6f9f256981af42270ebe142ce3af5816b7114e7125c1ca123fbacfedd6a0e` 보존)
3. `scripts/build-css.mts`, `package.json`, `tests/build/css-build.test.ts`, `tests/visual/rtl.spec.ts`의 경로 참조를 갱신하고, 기존 `docs/` 삭제 직후 `pnpm build:phase1`, `pnpm check:phase1`, `pnpm test`, `pnpm test:visual -- tests/visual/rtl.spec.ts` 통과를 확인한다.

## 쓰기 범위

- `src/spectra-rtl.css`
- `tests/fixtures/legacy/spectre-rtl.css`
- `scripts/build-css.mts`, `scripts/sync-docs-css.mts`
- `package.json`, `pnpm-workspace.yaml`, `.gitignore`
- `docs/**` (Astro 프로젝트 전체; `docs/dist/`, `docs/.astro/`, `docs/public/spectra/`는 gitignore)
- `README.md`
- `tests/build/css-build.test.ts`, `tests/visual/rtl.spec.ts`, `tests/docs/docs-site.test.ts`, `tests/visual/docs-site.spec.ts`
- `planning/phase-05-docs-build.md`, `planning/plan.md`, `planning/progress.md`, `planning/handoff.md`

### 보존 대상 (Phase 06까지 불변)
- `dist/spectre*.css`, `src/**/*.scss`, `gulpfile.js`, `package.json`의 `name`/`main`/`version`/`author`/`repository` 메타데이터, 기존 `tests/visual/*.spec.ts` 패리티 기준선.

## 완료 조건

1. `pnpm build:docs`가 오류 없이 완료되고 `docs/dist/`에 EN/KO 전 라우트(랜딩, 갤러리, 토큰, 아이콘, 가이드 4종, 카탈로그 53종 × 2언어)가 정적으로 생성된다.
2. 정적 링크/라우트 무결성 테스트(`tests/docs/docs-site.test.ts`)가 모든 내부 `href`/`src` 및 필수 페이지를 통과한다.
3. Playwright 기반 문서 사이트 E2E 검증(`tests/visual/docs-site.spec.ts`)이 콘솔/페이지 오류 0건, 언어 전환, Preview/Code 탭, 토큰 커스터마이저 실시간 `--spectra-*` 주입, 반응형 레이아웃을 통과한다.
4. `pnpm build:phase1`, `pnpm check:phase1`, `pnpm test`, `pnpm test:visual`, `git diff --check`가 모두 통과한다.

## 최종 결과 (2026-12-03)

- `pnpm build:docs`: 123개 정적 페이지(`docs/dist/`, EN/KO 랜딩·갤러리·토큰·아이콘·가이드 4종·카탈로그 53종 × 2언어 + 404)와 8개 동기화 CSS 번들(`docs/dist/spectra/`) 빌드 완료.
- `pnpm test`: 3개 파일 28개 통과(`css-migration.test.ts` 14개 + `css-build.test.ts` 11개 + `docs-site.test.ts` 3개).
- `pnpm test:visual`: Chromium/Firefox/WebKit 639개 통과(기존 CSS 패리티 633개 + `docs-site.spec.ts` 6개).
- `pnpm check:phase1`: 오류 0건(기존 CSS 경고 125건 유지).
- `git diff --check`: 통과. `dist/spectre*.css`, `src/**/*.scss`, `package.json` 메타데이터 불변.
