# Phase 06 — 구 도구 제거 및 spectra.css 정식 배포 구성

상태: 완료 · 갱신일: 2026-12-03

## 목표

1. Phase 05 변경 사항을 먼저 커밋한다(`33ec1e9`).
2. 구 Gulp/Sass/Pug 도구, SCSS 소스(`src/**/*.scss`), 마이그레이션 전용 스크립트(`scripts/css-migration.mts` 등) 및 구 `dist/spectre*.css`를 정리한다.
3. `package.json`, `scripts/build-css.mts`, `scripts/sync-docs-css.mts`, `dist/spectra*.css`, CI(`.github/workflows/ci.yml`), `README.md`, `AGENTS.md`를 정식 `spectra.css` 구성으로 확정한다.
4. 원본 **Spectre.css v0.5.9 (Yan Zhu)**에 대한 출처·라이선스·이력(`LICENSE`, `CHANGELOG.md`, CSS 헤더 배너, `package.json` `contributors`, `README.md`/문서)을 보존한다.

## 제거 및 이관 목록

- **이관 (시각 회귀 기준선 보존)**: `dist/spectre{,-exp,-icons}.css` → `tests/fixtures/legacy/spectre{,-exp,-icons}.css` (`spectre-rtl.css` 포함 4개 유지)
- **제거**:
  - 구 배포물: `dist/spectre*.min.css`
  - 구 Gulp/Sass/Bower 설정: `gulpfile.js`, `.csscomb.json`, `.hound.yml`, `.scss-lint.yml`, `bower.json`
  - 구 Sass 소스: `src/**/*.scss`, `src/mixins/`
  - 완료된 마이그레이션 전용 도구: `scripts/css-migration.mts`, `tests/build/css-migration.test.ts`, `.agents/skills/spectra-css-migration/`, `build/`
  - 구 `devDependencies`: `gulp`, `gulp-autoprefixer`, `gulp-clean-css`, `gulp-csscomb`, `gulp-pug`, `gulp-rename`, `gulp-sass`, `jstransformer-highlight`, `jstransformer-markdown-it`

## 보존 목록 (원본 리스펙트)

- `LICENSE`: Yan Zhu MIT 라이선스 원문 유지
- `CHANGELOG.md`: Spectre.css v0.5.9 이하 기존 이력 유지
- CSS 엔트리 배너(`src/spectra*.css`): `Derived from Spectre.css v0.5.9 | MIT License | github.com/picturepan2/spectre` 유지
- `package.json`: `contributors`에 Yan Zhu 명시
- `README.md` 및 `docs/`: Spectre.css v0.5.9 파생 출처 명시

## 배포물 계약

- 패키지명: `spectra.css` (`0.1.0`)
- `main` / `style`: `dist/spectra.css`
- `exports`: `.` → `./dist/spectra.css`, `./dist/*`, `./src/*`, `./package.json`
- `files`: `["dist/", "src/", "LICENSE", "README.md", "CHANGELOG.md"]`
- 산출물(`dist/`):
  - `spectra.css` 83,304B (min 71,651B) + `spectra.css.map`
  - `spectra-exp.css` 31,527B (min 27,605B) + `spectra-exp.css.map`
  - `spectra-icons.css` 12,076B (min 10,197B) + `spectra-icons.css.map`
  - `spectra-rtl.css` 115,114B (min 99,422B) + `spectra-rtl.css.map`

## 검증 결과 (2026-12-03)

- `pnpm install --frozen-lockfile`: 통과 (331 entries, pnpm v12.5.1)
- `pnpm build`: 통과 (`dist/spectra{,-exp,-icons,-rtl}{,.css,.css.map,.min.css}` 12개 생성)
- `pnpm build:docs`: 통과 (`docs/public/spectra/` 8개 동기화, `docs/dist/` 정적 사이트 빌드)
- `pnpm check`: 통과 (119 files, 오류 0건, 기존 레거시 경고 125건)
- `pnpm test`: 통과 (2개 파일 15개 테스트 — `css-build.test.ts` 12개 + `docs-site.test.ts` 3개)
- `pnpm test:visual`: 통과 (Chromium/Firefox/WebKit 639개 테스트, 36.1s)
- `pnpm pack --dry-run`: 통과 (`spectra.css-0.1.0.tgz`에 `dist/`, `src/`, `LICENSE`, `README.md`, `CHANGELOG.md`, `package.json`만 포함)
- Safari/iOS Safari 16.4 실기기 검증은 미수행(Playwright WebKit으로 대체하지 않음)
