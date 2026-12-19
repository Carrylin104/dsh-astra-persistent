#!/usr/bin/env bash
set -euo pipefail

PROFILE="${1:-web}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
PATCH_FILE="${PROJECT_ROOT}/cordis.patch.yml"

echo "[dsh-astra-persistent] Project root: ${PROJECT_ROOT}"
echo "[dsh-astra-persistent] Building server & Web UI bundles..."
npm run --prefix "${PROJECT_ROOT}" build

if command -v dsh >/dev/null 2>&1; then
  echo "[dsh-astra-persistent] Installing into DSH profile '${PROFILE}'..."
  dsh plugin --profile "${PROFILE}" add "link:${PROJECT_ROOT}"
else
  echo "[dsh-astra-persistent] Global 'dsh' not found; using 'npx @deepseek-ai/dsh@latest'..."
  npx -y @deepseek-ai/dsh@latest plugin --profile "${PROFILE}" add "link:${PROJECT_ROOT}"
fi

echo ""
echo "[dsh-astra-persistent] Installed! Launch DSH Web UI with:"
echo "  npx @deepseek-ai/dsh@latest web"
echo "Or zero-install preview:"
echo "  npx @deepseek-ai/dsh@latest web --patch \"${PATCH_FILE}\""
