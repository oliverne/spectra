# 작업 인계

갱신일: 2026-12-05

이 문서는 새 세션·모델·에이전트의 진입점이다. 상태의 원본은 [progress.md](progress.md), 전체 계약과 단계 순서는 [plan.md](plan.md), 최종 정리 범위는 [Phase 06 문서](phase-06-cleanup-release.md)다. Phase 01–06은 2026-12-03에 모두 완료됐고, 2026-12-04에 `package.json`, `docs/package.json`, `README.md`, `CHANGELOG.md`, `.gitignore` 등 프로젝트 메타데이터·문서 정리를 마쳤으며, 2026-12-05에 아이콘 번들·잔여 실험적 번들을 제거하고 `calendars`, `meters`, `progress`, `timelines`를 기본 컴포넌트로 승격한 뒤 `ui.shadcn.com` 기반 뉴트럴 모노크롬 디자인 토큰으로 전환했다. 이어서 `tokens.css`를 131개 → 88개로 슬림화하고 `tokens.css` 정의 전역 토큰의 중복 `var()` fallback 제거 및 `utilities/colors.css`·`position.css` 단축을 적용해 `dist/spectra.min.css` 기준 73,458B(gzip 12,204B / brotli 10,586B)로 경량화했다.

## 새 컨텍스트 시작 순서

1. 루트 `AGENTS.md`와 이 문서를 읽는다.
2. `planning/plan.md`와 `planning/progress.md`를 읽는다.
3. `git status --short --branch`와 최근 커밋을 확인한다.
4. Node.js `24` (`package.json` `engines`: `>=24 <25`), pnpm `12.5.1` (`package.json` `packageManager`) 환경을 확인한다. Node 패치 버전은 별도 파일로 고정하지 않는다.
5. 변경 작업 후 `pnpm check`, `pnpm build`, `pnpm build:docs`, `pnpm test`, `pnpm test:visual`로 검증하고, 실제 결과로 `progress.md`와 이 문서를 갱신한다.

## 현재 구조와 산출물 계약

- **패키지**: `spectra.css` (`0.1.0`), `main` / `style`: `dist/spectra.css`, `sideEffects: ["*.css"]`, `exports`: `.`, `./dist/*`, `./src/*`, `./package.json`.
- **소스 엔트리 (`src/`)**:
  - `src/spectra.css`: `tokens.css`, `base/*`, `components/*`(기존 20개 + 승격된 `calendars`, `meters`, `progress`, `timelines` 총 24개), `layout/*`, `utilities/*`를 cascade 순서대로 조립.
  - `src/spectra-rtl.css`: `spectra.css` + RTL 테이블 방향 오버라이드(`.table { text-align: right; }`).
- **배포 산출물 (`dist/`)**: `pnpm build` (`scripts/build-css.mts`)로 2개 엔트리 각각의 `.css`, `.css.map`, `.min.css` 총 6개 파일 생성.
- **문서 사이트 (`docs/`)**: Astro 7 정적 사이트(`@spectra/docs`, 현재 EN 단독 `/` 52페이지; KO 라우트는 영문 문서 정비 후 일괄 재생성 예정). `pnpm build:docs` (`scripts/sync-docs-css.mts`)로 CSS 4개 번들을 `docs/public/spectra/`에 동기화한 뒤 `docs/dist/`를 빌드.
- **레거시 기준선 (`tests/fixtures/legacy/`)**: 시각 회귀 비교용 `spectre.css`, `spectre-exp.css`, `spectre-rtl.css` 3개 보존.
- **원본 출처 보존**: `LICENSE`(Yan Zhu MIT), `CHANGELOG.md`(Spectre.css v0.5.9 이하 이력 + Spectra v0.1.0), CSS 엔트리 배너, `package.json` `contributors`, `README.md`·문서 출처 명시 유지.

## 주요 명령어

- `pnpm check`: Biome 포맷/린트 검사 (`biome.json`, `package.json`, `docs/package.json`, 설정·스크립트·테스트·`src`).
- `pnpm build`: `dist/`에 CSS 번들·소스맵·압축본 6개 생성.
- `pnpm build:docs`: CSS 번들 동기화 + Astro 문서 사이트(`docs/dist/`) 빌드.
- `pnpm dev:docs` / `pnpm preview:docs`: Astro 문서 개발 서버 / 빌드 결과 미리보기.
- `pnpm test`: Vitest 빌드·문서 계약 테스트 실행 (`docs/dist/` 검증 포함이므로 `pnpm build:docs` 이후 실행).
- `pnpm test:visual`: `pnpm build:docs` 실행 후 Playwright(Chromium/Firefox/WebKit) 시각 회귀·문서 E2E 테스트 실행.

## 고정 결정과 주의점

- 프로젝트명은 Spectra, 공개 토큰 접두사는 `--spectra-*`다. 공개 클래스, 기본 외형, selector 상세도·순서와 외부 override를 유지한다.
- 표준 CSS와 평탄한 selector를 사용한다. native nesting과 cascade layer(`@layer`)를 도입하지 않는다.
- 지원 범위는 최근 Chrome·Edge·Firefox 2개 major, Firefox ESR, Safari/iOS Safari 16.4 이상이다. IE와 EdgeHTML은 지원하지 않는다.
- media query의 `480/600/840/960/1280/1440px` 경계는 정적 값으로 유지한다.
- `pnpm-workspace.yaml`은 `docs` 워크스페이스와 `allowBuilds`(`esbuild`, `fsevents`, `sharp`)를 관리한다. `pnpm-lock.yaml`을 보존한다.

## 남은 항목

- Safari / iOS Safari 16.4 실기기 검증 (Playwright WebKit 결과로 대체하지 않음)
- 원격 저장소 `push` 및 `npm publish` (사용자 별도 요청 시 진행)
