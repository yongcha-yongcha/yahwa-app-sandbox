#!/usr/bin/env bash
# 시연 링크 다시 올리기 — 웹으로 빌드해서 gh-pages 가지에 올린다(GitHub Pages가 그 가지를 보여 준다).
# 결과: https://yongcha-yongcha.github.io/yahwa-app-sandbox/
# PM분들은 쓸 일이 없어요(로컬 실행은 README의 npx pnpm@10 start).
set -euo pipefail
cd "$(dirname "$0")/.."
BASE=/yahwa-app-sandbox
rm -rf dist
DEMO_BASE_URL=$BASE npx expo export --platform web --output-dir dist
node scripts/pages-paths.mjs dist "$BASE"
cp dist/index.html dist/404.html     # 새로고침 · 바로 들어온 주소도 앱이 받게
touch dist/.nojekyll                 # _expo 폴더(밑줄로 시작)를 Pages가 숨기지 않게
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d)
cp -R dist/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git commit -q -m "시연 링크 빌드 $(date '+%Y-%m-%d %H:%M')"
git push -q -f "$REMOTE" gh-pages
echo "올렸어요 → https://yongcha-yongcha.github.io$BASE/"
