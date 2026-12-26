#!/usr/bin/env bash
# macOS / Linux installer for wechat-newsstand (Codex Plugin / MCP + Skill)
# Safe by design: never touches auth.json / mailbox secrets or kills running apps.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

CODEX_HOME="${CODEX_HOME:-${HOME}/.codex}"
MODE="plugin"
CODEX_CLI="${CODEX_CLI:-}"
SKIP_BUILD=0

usage() {
  cat <<'EOF'
Usage: scripts/install-codex.sh [options]

Options:
  --codex-home <dir>   Target Codex home directory (default: $CODEX_HOME or ~/.codex)
  --mode <plugin|mcp>  Installation mode (default: plugin, with automatic fallback to mcp)
  --codex-cli <path>   Explicit path to the `codex` executable
  --skip-build         Skip auto-building missing dist/app.html or dist/server.mjs
  -h, --help           Show this help message
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --codex-home)
      CODEX_HOME="${2:?Missing value for --codex-home}"
      shift 2
      ;;
    --mode)
      MODE="${2:?Missing value for --mode}"
      if [ "${MODE}" != "plugin" ] && [ "${MODE}" != "mcp" ]; then
        echo "Error: --mode must be 'plugin' or 'mcp' (got '${MODE}')" >&2
        exit 1
      fi
      shift 2
      ;;
    --codex-cli)
      CODEX_CLI="${2:?Missing value for --codex-cli}"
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

supports_plugin_support() {
  local cli="$1"
  local plugin_out mkt_out
  if plugin_out="$("${cli}" plugin --help 2>&1)" && printf '%s' "${plugin_out}" | grep -Eq '(^|[[:space:]])add([[:space:]]|$)'; then
    if mkt_out="$("${cli}" plugin marketplace --help 2>&1)" && printf '%s' "${mkt_out}" | grep -Eq '(^|[[:space:]])add([[:space:]]|$)'; then
      return 0
    fi
  fi
  return 1
}

resolve_codex_cli() {
  if [ -n "${CODEX_CLI}" ]; then
    if [ -x "${CODEX_CLI}" ]; then
      printf '%s\n' "${CODEX_CLI}"
      return 0
    fi
    echo "Error: specified --codex-cli is not executable: ${CODEX_CLI}" >&2
    return 1
  fi

  local candidates=()
  if command -v codex >/dev/null 2>&1; then
    candidates+=("$(command -v codex)")
  fi
  if [ -x "/Applications/Codex.app/Contents/Resources/codex" ]; then
    candidates+=("/Applications/Codex.app/Contents/Resources/codex")
  fi
  if [ -x "${CODEX_HOME}/.sandbox-bin/codex" ]; then
    candidates+=("${CODEX_HOME}/.sandbox-bin/codex")
  fi

  if [ "${#candidates[@]}" -eq 0 ]; then
    return 1
  fi

  if [ "${MODE}" = "plugin" ]; then
    local c
    for c in "${candidates[@]}"; do
      if supports_plugin_support "${c}"; then
        printf '%s\n' "${c}"
        return 0
      fi
    done
  fi

  printf '%s\n' "${candidates[0]}"
  return 0
}

copy_skill() {
  local src_skill="${REPO_ROOT}/skills/wechat-newsstand/SKILL.md"
  if [ ! -f "${src_skill}" ]; then
    echo "[Notice] Skill source not found at ${src_skill}; skipping skill copy."
    return 0
  fi

  local dst_dir="${CODEX_HOME}/skills/wechat-newsstand"
  mkdir -p "${dst_dir}"
  cp "${src_skill}" "${dst_dir}/SKILL.md"
  echo "==> Installed Codex skill: ${dst_dir}/SKILL.md"
}

export CODEX_HOME
mkdir -p "${CODEX_HOME}"

echo "==> Installing wechat-newsstand (海马体居委会) for Codex..."
echo "    Repository: ${REPO_ROOT}"
echo "    CODEX_HOME: ${CODEX_HOME}"
echo "    Requested:  ${MODE}"

APP_HTML="${REPO_ROOT}/dist/app.html"
DIST_SERVER="${REPO_ROOT}/dist/server.mjs"
BUILD_SERVER="${REPO_ROOT}/scripts/build-server.mjs"

if [ "${SKIP_BUILD}" -eq 0 ]; then
  if [ ! -f "${APP_HTML}" ] || { [ ! -f "${DIST_SERVER}" ] && [ -f "${BUILD_SERVER}" ]; }; then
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
      if [ ! -f "${DIST_SERVER}" ] && [ -f "${BUILD_SERVER}" ]; then
        echo "==> Building bundled MCP server (dist/server.mjs)..."
        node scripts/build-server.mjs
      fi
    )
  fi
fi

SERVER_ENTRY="${DIST_SERVER}"
if [ ! -f "${SERVER_ENTRY}" ]; then
  if [ -f "${REPO_ROOT}/src/server.mjs" ]; then
    echo "[Notice] dist/server.mjs not found; falling back to src/server.mjs."
    SERVER_ENTRY="${REPO_ROOT}/src/server.mjs"
  else
    echo "Error: neither dist/server.mjs nor src/server.mjs was found under ${REPO_ROOT}." >&2
    exit 1
  fi
fi

RESOLVED_CODEX_CLI=""
if RESOLVED_CODEX_CLI="$(resolve_codex_cli)"; then
  echo "    Codex CLI:  ${RESOLVED_CODEX_CLI}"
else
  RESOLVED_CODEX_CLI=""
fi

EFFECTIVE_MODE="${MODE}"
if [ "${EFFECTIVE_MODE}" = "plugin" ]; then
  if [ -z "${RESOLVED_CODEX_CLI}" ]; then
    echo "[Notice] 'codex' CLI not found; falling back to MCP + Skill installation."
    EFFECTIVE_MODE="mcp"
  elif [ ! -f "${REPO_ROOT}/.codex-plugin/plugin.json" ] || [ ! -f "${REPO_ROOT}/.agents/plugins/marketplace.json" ]; then
    echo "[Notice] Codex plugin marketplace manifest not found in repo; falling back to MCP + Skill mode."
    EFFECTIVE_MODE="mcp"
  elif ! supports_plugin_support "${RESOLVED_CODEX_CLI}"; then
    echo "[Notice] Installed 'codex' CLI does not support 'plugin marketplace add' / 'plugin add'; falling back to MCP + Skill mode."
    EFFECTIVE_MODE="mcp"
  fi
fi

if [ "${EFFECTIVE_MODE}" = "plugin" ]; then
  echo "==> Registering local Codex plugin marketplace..."
  if "${RESOLVED_CODEX_CLI}" plugin marketplace add "${REPO_ROOT}"; then
    echo "==> Installing and enabling Codex plugin 'wechat-newsstand@wechat-newsstand-marketplace'..."
    if "${RESOLVED_CODEX_CLI}" plugin add wechat-newsstand@wechat-newsstand-marketplace; then
      echo "==> Installed & enabled Codex plugin 'wechat-newsstand@wechat-newsstand-marketplace'"
    else
      echo "[Notice] 'codex plugin add' failed; falling back to MCP + Skill registration..."
      EFFECTIVE_MODE="mcp"
    fi
  else
    echo "[Notice] 'codex plugin marketplace add' failed; falling back to MCP + Skill registration..."
    EFFECTIVE_MODE="mcp"
  fi
fi

if [ "${EFFECTIVE_MODE}" = "mcp" ]; then
  copy_skill

  if [ -n "${RESOLVED_CODEX_CLI}" ]; then
    echo "==> Registering MCP server via 'codex mcp add'..."
    if "${RESOLVED_CODEX_CLI}" mcp add wechat-newsstand -- node "${SERVER_ENTRY}"; then
      echo "==> Registered MCP server 'wechat-newsstand' -> node ${SERVER_ENTRY}"
    else
      echo ""
      echo "[Notice] 'codex mcp add' returned a non-zero exit code (it may already be registered)."
      echo "         To replace an existing entry, run:"
      echo "         codex mcp remove wechat-newsstand && codex mcp add wechat-newsstand -- node \"${SERVER_ENTRY}\""
    fi
  else
    echo ""
    echo "[Notice] 'codex' CLI was not found on PATH."
    echo "         Add the following block to ${CODEX_HOME}/config.toml manually (no secrets modified):"
    echo ""
    echo "[mcp_servers.wechat-newsstand]"
    echo 'command = "node"'
    echo "args = [\"${SERVER_ENTRY}\"]"
    echo ""
  fi
fi

echo ""
echo "Done! wechat-newsstand (海马体居委会) is ready for Codex."
echo "2-Step Pin Tip:"
echo "  1. Open Codex -> in the Left Sidebar click 'More' / 'Customize sidebar' and Pin '海马体居委会' (enable it in Plugins first if installed via marketplace)."
echo "  2. Or inside any conversation, click '+' in the Right Side Panel to open and dock '海马体居委会' alongside your chat."
