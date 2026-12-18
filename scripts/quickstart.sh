#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="212"
SKILL_SLUG="dat-customer-rfm-ltv-clustering"
REPO_URL="https://github.com/vbc-official/dat-customer-rfm-ltv-clustering.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Order Transaction Table" "customer_id, order_id, order_date, net_order_value (excluding tax/refunds)."
  printf '  - %s: %s\n' "Snapshot Date" "Reference 'as-of' date for Recency calculation."
  printf '  - %s: %s\n' "Lookback Window" "Historical window (e.g., trailing 12 or 24 months) for F and M."
  printf '  - %s: %s\n' "Business Actions" "Intended marketing/CRM actions per segment (VIP, win-back, onboarding)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Customer-level RFM metrics and scores table as of the snapshot date."
  printf '%s\n' "2. [ ] Segment summary table (Customer Count, % Users, Total Revenue, % Revenue, Median R/F/M)."
  printf '%s\n' "3. [ ] LTV quartile concentration breakdown."
  printf '%s\n' "4. [ ] Actionable CRM playbook mapping each segment to a target campaign strategy."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
