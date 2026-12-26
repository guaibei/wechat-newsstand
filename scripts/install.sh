#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TARGET_DIR="${HOME}/.gemini/config/plugins/wechat-newsstand"

echo "==> Installing wechat-newsstand to ${TARGET_DIR}"
mkdir -p "${TARGET_DIR}"

for item in plugin.json mcp_config.json package.json README.md LICENSE assets examples src scripts skills dist; do
  if [ -e "${REPO_ROOT}/${item}" ]; then
    rm -rf "${TARGET_DIR}/${item}"
    cp -R "${REPO_ROOT}/${item}" "${TARGET_DIR}/${item}"
  fi
done

cd "${TARGET_DIR}"
echo "==> Installing production dependencies..."
npm install --omit=dev --no-audit --no-fund

if [ ! -f "${TARGET_DIR}/dist/app.html" ]; then
  echo "==> Building UI bundle..."
  npm install --no-audit --no-fund
  npm run build:ui
fi

echo ""
echo "Done! Open Antigravity -> Plugins -> enable 'wechat-newsstand' (海马体居委会)."
echo "Tip: Click '海马体居委会' in the left sidebar or side-pane '+' menu to open."
