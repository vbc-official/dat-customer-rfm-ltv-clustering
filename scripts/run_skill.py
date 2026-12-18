#!/usr/bin/env python3
"""Python runner and input validator for dat-customer-rfm-ltv-clustering."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "212",
  "slug": "dat-customer-rfm-ltv-clustering",
  "title": "Customer Segmentation Using RFM Scoring and LTV Quartiles",
  "description": "Segments customer bases using Recency, Frequency, and Monetary (RFM) scoring and historical LTV quartiles to target lifecycle marketing, retention campaigns, and VIP programs.",
  "category": "Data Analytics & Spreadsheets",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Order Transaction Table",
      "detail": "customer_id, order_id, order_date, net_order_value (excluding tax/refunds)."
    },
    {
      "field": "Snapshot Date",
      "detail": "Reference 'as-of' date for Recency calculation."
    },
    {
      "field": "Lookback Window",
      "detail": "Historical window (e.g., trailing 12 or 24 months) for F and M."
    },
    {
      "field": "Business Actions",
      "detail": "Intended marketing/CRM actions per segment (VIP, win-back, onboarding)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Clean Orders and Aggregate Customer Metrics",
      "actions": [
        "Exclude cancelled, fraudulent, or $0 test orders; net out partial refunds.",
        "Aggregate per customer_id: Recency (days since last order), Frequency (distinct order count), Monetary (total net spend)."
      ]
    },
    {
      "stepTitle": "Score R, F, and M Dimensions",
      "actions": [
        "Assign R_score (5 = most recent, 1 = oldest), F_score (5 = highest frequency), and M_score (5 = highest spend) using quintiles or domain tiers.",
        "Handle skewed Frequency where >50% of customers have F=1 by using rank/custom buckets instead of failing qcut."
      ]
    },
    {
      "stepTitle": "Map Scores to Actionable Segments",
      "actions": [
        "Group RFM combinations into 6-8 clear segments (Champions, Loyal, Potential Loyalist, New, At-Risk, Hibernating).",
        "Compute LTV quartiles (Q1-Q4) and cross-tabulate segment counts, % of customers, and % of total revenue."
      ]
    },
    {
      "stepTitle": "Profile and Validate Segment Stability",
      "actions": [
        "Verify segment profiles (median R, F, M, AOV, category affinity) make intuitive business sense.",
        "Optionally backtest on a prior snapshot to confirm 'Champions' retain at significantly higher rates than 'At-Risk'."
      ]
    },
    {
      "stepTitle": "Recommend Lifecycle Playbooks",
      "actions": [
        "Attach a concrete CRM action, channel, and offer rule to each segment (e.g., no deep discounts for Champions).",
        "Export customer-level segment table with refresh cadence."
      ]
    }
  ],
  "rules": [
    "Recency = DATEDIFF('day', MAX(order_date), snapshot_date); lower days = higher R_score.",
    "Frequency = COUNT(DISTINCT order_id) within lookback window (group same-day split shipments if needed).",
    "Gross Margin LTV (Historical) = SUM(order_net_revenue - COGS - shipping_cost) per customer."
  ],
  "pitfalls": [
    "Using qcut(5) blindly on Frequency when 70% of customers bought once, causing duplicate bin edge errors.",
    "Including gross revenue before refunds, inflating Monetary scores for serial returners.",
    "Creating 125 (5x5x5) micro-segments that marketing teams cannot operationally target."
  ],
  "checklist": [
    "Customer-level RFM metrics and scores table as of the snapshot date.",
    "Segment summary table (Customer Count, % Users, Total Revenue, % Revenue, Median R/F/M).",
    "LTV quartile concentration breakdown.",
    "Actionable CRM playbook mapping each segment to a target campaign strategy."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
