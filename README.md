# Retail Offer Incrementality Lab

**Decision:** Would a coupon rollout produce additional contribution, or just subsidize purchases that would have happened anyway?

The synthetic baseline estimates **+$1,668 net contribution per pair-day** (approximate 95% interval **+$774 to +$2,561**) and **7.4% unit redemption**. But the pre-period placebo is **−$100.42**, just beyond the default **$100** tolerance, so the decision is **hold and investigate baseline drift**. Do not round the diagnostic before applying the threshold. Metro household offers in the late window, excluding overlapping pairs and using the recent baseline, give +$1,466 on 14 pairs; that is a sensitivity result, not a recommendation to cherry-pick a winning segment.

## Launch

Open `index.html` in a modern browser, or serve the directory with `python -m http.server 8000`. No account, services or external libraries required. The browser runs on a pre-aggregated cube (not raw rows). Seven input dimensions include scope, cohort, baseline, time window, spillover risk and two explicit, adjustable decision guardrails. Export exact filtered pair evidence as CSV; a keyboard-accessible table is available below the plot.

## Evidence design

One of two synthetic clusters per matched pair receives assignment using seeded randomization. Analysis is intent-to-treat; never condition the effect on a post-assignment variable such as redemption. Subtract the average pre-period treated-control contribution gap from the average post-period gap. Every eligible pair has equal weight. Contribution is units × pre-coupon margin less the face discount on redeemed units; no deployment cost is modeled, so use the minimum contribution hurdle as a decision input. The placebo contrasts days 31–60 against 1–30. The interval uses 1.96 × the pair-level standard error; it treats pairs as independent and is not a multiple-testing adjustment. Placebo alarms are diagnostics, not formal significance tests. Deliberate spillover in some controls and heterogeneous effects make the sensitivity controls meaningful. These are simulated observations, not employer, customer or production data.

## Data and tests

- **12,441,600 distinct observations**, the complete grain of 72 pairs × 2 clusters × 120 days × 720 SKUs. Seasonality, pairing, SKU margins, physical cluster assignment, heterogeneous response and overlap exposure vary meaningfully. Seed **83492**.
- Generator-to-cube conservation: **86,330,734,495 contribution cents**, **301,984,333 units**, **6,216,391 redeemed units**. The demo cubed grain is pair × day × arm × product family.
- Reproduce: `python generate.py`, then `node test.js`. Optional `python generate.py --raw /path/to/facts.csv` exports the large observations in streaming order.
- Optional browser workflow: `python -m pip install playwright`; `python -m playwright install chromium`; `python browser_test.py`.

| Skill | Working evidence |
| --- | --- |
| Experiment and KPI design | `lab.js`: paired baseline adjustment, ITT outcome, guardrails; `test.js`: independent pooled calculation and combined-scenario check |
| Analytics engineering | `generate.py`: deterministic linked cube, exact cents, fact-count and conservation checks |
| Accessible dashboard design | `index.html`, `ui.js`, `style.css`: exact pair table, reduced-motion contrast plot, live comparison and CSV evidence |
| UAT | `browser_test.py`: desktop and narrow mobile workflows, filtered download, keyboard reset |
