# Data dictionary and derived metrics

**Dataset:** [UCI Clickstream Data for Online Shopping](https://doi.org/10.24432/C5QK7X), original e-commerce product click records from 2008.

Each source row represents one **recorded product click**, not a page impression, person, or purchase. The loader uses the 14 column names listed below, in source order. Types and exact categories should be verified against the original UCI documentation rather than inferred from field labels alone.

| Source column | How this project uses it |
| --- | --- |
| `year` | Year associated with recorded click |
| `month` | Month associated with recorded click |
| `day` | Day associated with recorded click |
| `order` | Recorded click sequence order within a session |
| `country` | Source country code; not used for causal claims |
| `session_id` | Anonymous session identifier |
| `page_1_main_category` | Original product category code |
| `page_2_clothing_model` | Original product/model code |
| `colour` | Product colour code |
| `location` | Source screen position code 1–6 |
| `model_photography` | Original product photography code; not used to infer visual attention |
| `price` | Price in USD of a clicked product |
| `price_2` | Original secondary price-related field; not used in current analyses |
| `page` | Source page number associated with click |

**Derived or labelled fields:**

- `date`: derived calendar date from year/month/day; not time-of-day.
- `position_name`: 1 top-left, 2 top-middle, 3 top-right, 4 bottom-left, 5 bottom-middle, 6 bottom-right.
- **Click share:** count of clicks in a recognized position ÷ clicks with recognized position in selected data × 100. Not CTR.
- **Session click count:** number of click records per nonmissing `session_id`.
- **Session length bins:** 1, 2, 3–4, 5–9, 10–19, 20+ click records.
- **Category transition:** adjacent recorded click categories inside the same session, sorted by click order. Exact-order ties are not counted as known directional transitions.
- **Monthly click count:** number of click records in that calendar month; not a measure of sales, traffic or demand.
- **Monthly distinct sessions:** number of unique anonymous session IDs observed within that month; not unique shoppers.
- **Price bins (USD):** under $25, $25–49.99, $50–74.99, $75–99.99, $100+ (for valid nonnegative clicked-product prices).
- **Page count:** number of clicks on each valid positive integer page number; not page-view counts.
- **Data-quality flags:** source records missing a session ID, click order, valid numeric price, page number, or recognized screen position.

**How to interpret any chart:** Always state the unit (click rows or anonymous sessions), population, denominator and source limitations. This project does not reconstruct the original shopping website or infer motives.
