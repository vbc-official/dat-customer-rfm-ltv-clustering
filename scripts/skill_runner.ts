import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
