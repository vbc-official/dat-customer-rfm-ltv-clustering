# Customer Segmentation Using RFM Scoring and LTV Quartiles (Phân khúc khách hàng bằng điểm RFM và tứ phân vị LTV)

> **Category / Danh mục:** Data Analytics & Spreadsheets | **Repository:** `vbc-official/dat-customer-rfm-ltv-clustering` | **License:** MIT

- **EN:** Segments customer bases using Recency, Frequency, and Monetary (RFM) scoring and historical LTV quartiles to target lifecycle marketing, retention campaigns, and VIP programs.
- **VI:** **Phân khúc khách hàng bằng điểm RFM và tứ phân vị LTV** - Phân nhóm khách hàng dựa trên chấm điểm Recency, Frequency, Monetary (RFM) và tứ phân vị giá trị vòng đời (LTV) để nhắm đúng chiến dịch giữ chân, chăm sóc và VIP.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Customer Segmentation Using RFM Scoring and LTV Quartiles** (**Phân khúc khách hàng bằng điểm RFM và tứ phân vị LTV**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Building actionable customer segments (Champions, Loyal, At-Risk, Hibernating) from order history.
- Prioritizing CRM retention budgets toward high-LTV customers showing early recency decay.
- Profiling how much revenue is concentrated in top customer quartiles.

**Sample Prompts (EN / VI):**
- *"Use `dat-customer-rfm-ltv-clustering` to execute Customer Segmentation Using RFM Scoring and LTV Quartiles for my current project."*
- *"Áp dụng skill `dat-customer-rfm-ltv-clustering` (Phân khúc khách hàng bằng điểm RFM và tứ phân vị LTV) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Customer Segmentation Using RFM Scoring and LTV Quartiles."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Compute RFM at a consistent observation snapshot date, excluding future orders, returns, and cancelled transactions.
- Use quantile-based scoring (quintiles 1-5) or business-meaningful thresholds, handling ties cleanly.
- Validate segments by checking future repeat-purchase rate or 90-day margin, not just descriptive labels.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Order Transaction Table** | customer_id, order_id, order_date, net_order_value (excluding tax/refunds). |
| **Snapshot Date** | Reference 'as-of' date for Recency calculation. |
| **Lookback Window** | Historical window (e.g., trailing 12 or 24 months) for F and M. |
| **Business Actions** | Intended marketing/CRM actions per segment (VIP, win-back, onboarding). |

**Sample JSON Payload (`input.json`):**
```json
{
  "Order Transaction Table": "<customer_id, order_id, order_date, net_order_val>",
  "Snapshot Date": "<Reference 'as-of' date for Recency calculation.>",
  "Lookback Window": "<Historical window (e.g., trailing 12 or 24 month>",
  "Business Actions": "<Intended marketing/CRM actions per segment (VIP,>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Clean Orders and Aggregate Customer Metrics
  - Exclude cancelled, fraudulent, or $0 test orders; net out partial refunds.
  - Aggregate per customer_id: Recency (days since last order), Frequency (distinct order count), Monetary (total net spend).

### Step 2: Score R, F, and M Dimensions
  - Assign R_score (5 = most recent, 1 = oldest), F_score (5 = highest frequency), and M_score (5 = highest spend) using quintiles or domain tiers.
  - Handle skewed Frequency where >50% of customers have F=1 by using rank/custom buckets instead of failing qcut.

### Step 3: Map Scores to Actionable Segments
  - Group RFM combinations into 6-8 clear segments (Champions, Loyal, Potential Loyalist, New, At-Risk, Hibernating).
  - Compute LTV quartiles (Q1-Q4) and cross-tabulate segment counts, % of customers, and % of total revenue.

### Step 4: Profile and Validate Segment Stability
  - Verify segment profiles (median R, F, M, AOV, category affinity) make intuitive business sense.
  - Optionally backtest on a prior snapshot to confirm 'Champions' retain at significantly higher rates than 'At-Risk'.

### Step 5: Recommend Lifecycle Playbooks
  - Attach a concrete CRM action, channel, and offer rule to each segment (e.g., no deep discounts for Champions).
  - Export customer-level segment table with refresh cadence.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Recency = DATEDIFF('day', MAX(order_date), snapshot_date); lower days = higher R_score.
- Frequency = COUNT(DISTINCT order_id) within lookback window (group same-day split shipments if needed).
- Gross Margin LTV (Historical) = SUM(order_net_revenue - COGS - shipping_cost) per customer.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Using qcut(5) blindly on Frequency when 70% of customers bought once, causing duplicate bin edge errors.
- [!] Including gross revenue before refunds, inflating Monetary scores for serial returners.
- [!] Creating 125 (5x5x5) micro-segments that marketing teams cannot operationally target.

### Verification Checklist
- [ ] Customer-level RFM metrics and scores table as of the snapshot date.
- [ ] Segment summary table (Customer Count, % Users, Total Revenue, % Revenue, Median R/F/M).
- [ ] LTV quartile concentration breakdown.
- [ ] Actionable CRM playbook mapping each segment to a target campaign strategy.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dat-customer-rfm-ltv-clustering.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dat-customer-rfm-ltv-clustering` (Windows) or `~/.gemini/config/plugins/dat-customer-rfm-ltv-clustering` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dat-customer-rfm-ltv-clustering/` into `.agents/skills/dat-customer-rfm-ltv-clustering` or `.claude/skills/dat-customer-rfm-ltv-clustering`.

### Repository Layout / Cấu trúc tệp
```text
dat-customer-rfm-ltv-clustering/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dat-customer-rfm-ltv-clustering/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
