#!/usr/bin/env bash
# macOS / Linux installer for wechat-newsstand (DeepSeek Harness Native Cordis Plugin)
# Safe by design: never modifies user secrets or kills running apps automatically.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

DSH_CLI="${DSH_CLI:-}"
PROFILE="desktop"
SKIP_BUILD=0

usage() {
  cat <<'EOF'
Usage: scripts/install-dsh.sh [options]

Options:
  --dsh-cli <path>   Explicit path to the DeepSeek Harness `dsh` executable
  --profile <name>   DSH profile name (default: desktop)
  --skip-build       Skip auto-building missing dist/app.html or lib/* bundles
  -h, --help         Show this help message
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --dsh-cli)
      DSH_CLI="${2:?Missing value for --dsh-cli}"
      shift 2
      ;;
    --profile)
      PROFILE="${2:?Missing value for --profile}"
      shift 2
      ;;
    --skip-build)
      SKIP_BUILD=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

resolve_dsh_cli() {
  if [ -n "${DSH_CLI}" ]; then
    if [ -x "${DSH_CLI}" ]; then
      printf '%s\n' "${DSH_CLI}"
      return 0
    fi
    echo "Error: specified --dsh-cli is not executable: ${DSH_CLI}" >&2
    return 1
  fi

  if command -v dsh >/dev/null 2>&1; then
    command -v dsh
    return 0
  fi

  local candidate
  for candidate in \
    "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" \
    "${HOME}/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" \
    "/opt/DeepSeek Harness/resources/runtime/cli/bin/dsh" \
    "${HOME}/.local/bin/dsh"; do
    if [ -x "${candidate}" ]; then
      printf '%s\n' "${candidate}"
      return 0
    fi
  done

  return 1
}

echo "==> Preparing wechat-newsstand (海马体居委会) for DeepSeek Harness..."
echo "    Repository: ${REPO_ROOT}"
echo "    Profile:    ${PROFILE}"

# Friendly non-destructive check for a running DSH Desktop instance
if command -v pgrep >/dev/null 2>&1 && pgrep -if "DeepSeek Harness" >/dev/null 2>&1; then
  echo ""
  echo "[Notice] DeepSeek Harness Desktop appears to be running."
  echo "         This script will NOT close it automatically."
  echo "         If pnpm reports a lock or the sidebar entry does not show up, quit DeepSeek Harness Desktop and re-run or relaunch."
  echo ""
fi

APP_HTML="${REPO_ROOT}/dist/app.html"
LIB_INDEX="${REPO_ROOT}/lib/index.js"
LIB_CLIENT="${REPO_ROOT}/lib/client.js"

if [ "${SKIP_BUILD}" -eq 0 ]; then
  if [ ! -f "${APP_HTML}" ] || [ ! -f "${LIB_INDEX}" ] || [ ! -f "${LIB_CLIENT}" ]; then
    (
      cd "${REPO_ROOT}"
      if [ ! -d "${REPO_ROOT}/node_modules" ]; then
        echo "==> Installing build dependencies..."
        npm install --no-audit --no-fund
      fi
      if [ ! -f "${APP_HTML}" ]; then
        echo "==> Building UI bundle (dist/app.html)..."
        npm run build:ui
      fi
      if [ ! -f "${LIB_INDEX}" ] || [ ! -f "${LIB_CLIENT}" ]; then
        echo "==> Building DSH Cordis bundles (lib/index.js + lib/client.js)..."
        node scripts/build-dsh.mjs
      fi
    )
  fi
fi

for artifact in "${APP_HTML}" "${LIB_INDEX}" "${LIB_CLIENT}"; do
  if [ ! -f "${artifact}" ]; then
    echo "Error: missing build artifact: ${artifact}" >&2
    echo "Run 'npm run build' and 'node scripts/build-dsh.mjs' first." >&2
    exit 1
  fi
done

if ! RESOLVED_DSH_CLI="$(resolve_dsh_cli)"; then
  echo "" >&2
  echo "[!] Could not auto-detect the DeepSeek Harness CLI ('dsh')." >&2
  echo "    Option 1: Pass --dsh-cli /path/to/dsh" >&2
  echo "    Option 2: Install in-app via DeepSeek Harness -> Plugins -> Add local plugin:" >&2
  echo "              file:${REPO_ROOT}" >&2
  exit 1
fi

FILE_SPEC="file:${REPO_ROOT}"
echo "==> Registering plugin via DSH CLI..."
echo "    CLI:  ${RESOLVED_DSH_CLI}"
echo "    Spec: ${FILE_SPEC}"

if ! "${RESOLVED_DSH_CLI}" plugin --profile "${PROFILE}" add "${FILE_SPEC}"; then
  echo "" >&2
  echo "[!] DSH CLI installation failed." >&2
  echo "    Troubleshooting tips:" >&2
  echo "    1. Quit DeepSeek Harness Desktop completely and re-run scripts/install-dsh.sh" >&2
  echo "    2. Or open DeepSeek Harness Desktop -> Plugins UI -> add local package:" >&2
  echo "       ${FILE_SPEC}" >&2
  exit 1
fi

echo ""
echo "Done! wechat-newsstand (海马体居委会) has been added to DSH profile '${PROFILE}'."
echo "Next steps:"
echo "  1. Relaunch DeepSeek Harness Desktop (if it was already open)."
echo "  2. Click '海马体居委会' in the Left Sidebar (zero-chat persistent panel)."
echo "  3. Inside any chat session, you can also dock '海马体居委会' from the Right Sidebar tab guide."
