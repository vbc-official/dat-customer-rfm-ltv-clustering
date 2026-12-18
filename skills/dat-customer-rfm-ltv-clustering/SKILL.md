---
name: dat-customer-rfm-ltv-clustering
description: >-
  Use when: Building actionable customer segments (Champions, Loyal, At-Risk, Hibernating) from order history. Segments customer bases using Recency, Frequency, and Monetary (RFM) scoring and historical LTV quartiles to target lifecycle marketing, retention campaigns, and VIP programs. Produces: Customer-level RFM metrics and scores table as of the snapshot date. | Kích hoạt khi cần: Phân khúc khách hàng bằng điểm RFM và tứ phân vị LTV - Phân nhóm khách hàng dựa trên chấm điểm Recency, Frequency, Monetary (RFM) và tứ phân vị giá trị vòng đời (LTV) để nhắm đúng chiến dịch giữ chân, chăm sóc và VIP..
---

# Customer Segmentation Using RFM Scoring and LTV Quartiles (Phân khúc khách hàng bằng điểm RFM và tứ phân vị LTV)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Data Analytics & Spreadsheets | **Repository:** `vbc-official/dat-customer-rfm-ltv-clustering`
> **VI Summary:** Phân nhóm khách hàng dựa trên chấm điểm Recency, Frequency, Monetary (RFM) và tứ phân vị giá trị vòng đời (LTV) để nhắm đúng chiến dịch giữ chân, chăm sóc và VIP.

## 1. When to Use / Khi nào kích hoạt
- Building actionable customer segments (Champions, Loyal, At-Risk, Hibernating) from order history.
- Prioritizing CRM retention budgets toward high-LTV customers showing early recency decay.
- Profiling how much revenue is concentrated in top customer quartiles.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Compute RFM at a consistent observation snapshot date, excluding future orders, returns, and cancelled transactions.
- Use quantile-based scoring (quintiles 1-5) or business-meaningful thresholds, handling ties cleanly.
- Validate segments by checking future repeat-purchase rate or 90-day margin, not just descriptive labels.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Order Transaction Table** | customer_id, order_id, order_date, net_order_value (excluding tax/refunds). |
| **Snapshot Date** | Reference 'as-of' date for Recency calculation. |
| **Lookback Window** | Historical window (e.g., trailing 12 or 24 months) for F and M. |
| **Business Actions** | Intended marketing/CRM actions per segment (VIP, win-back, onboarding). |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Recency = DATEDIFF('day', MAX(order_date), snapshot_date); lower days = higher R_score.
- Frequency = COUNT(DISTINCT order_id) within lookback window (group same-day split shipments if needed).
- Gross Margin LTV (Historical) = SUM(order_net_revenue - COGS - shipping_cost) per customer.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Using qcut(5) blindly on Frequency when 70% of customers bought once, causing duplicate bin edge errors.
- [!] Including gross revenue before refunds, inflating Monetary scores for serial returners.
- [!] Creating 125 (5x5x5) micro-segments that marketing teams cannot operationally target.

### Verification Checklist
- [ ] Customer-level RFM metrics and scores table as of the snapshot date.
- [ ] Segment summary table (Customer Count, % Users, Total Revenue, % Revenue, Median R/F/M).
- [ ] LTV quartile concentration breakdown.
- [ ] Actionable CRM playbook mapping each segment to a target campaign strategy.
