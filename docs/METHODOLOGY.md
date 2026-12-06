# Methodology and responsible interpretation

## Source and unit of analysis

The source is [UCI Clickstream Data for Online Shopping](https://archive.ics.uci.edu/dataset/553/clickstream+data+for+online+shopping), DOI [10.24432/C5QK7X](https://doi.org/10.24432/C5QK7X), made available under CC BY 4.0. The observations were collected from one maternity-clothing e-commerce store in 2008.

Each row represents **one recorded product click**, not a product impression, unique visitor, purchase, or conversion. Session IDs identify anonymous sessions, not verified individual people.

## Processing

The original source CSV has fourteen semicolon-separated fields. `src/data.py` loads the file and assigns documented field names, converts numeric fields, derives a date and provides labels for screen position codes 1–6. The raw source data is not modified in place.

The six positions are: top left, top middle, top right, bottom left, bottom middle, bottom right. Click share is calculated as the number of clicks in a position divided by all clicks in the currently filtered data, multiplied by 100.

## Maya's story

Maya is a fictional narrative device. Her sequence is based on anonymous session ID 18817. We can trace recorded clicks by order, but **cannot reconstruct the unobserved interface, the products she saw but ignored, her intentions, or any completed transaction**.

## Interpretation safeguards

- Click share is not click-through rate; the denominator of impressions is missing.
- Comparisons between locations do not prove location caused clicks.
- The dataset lacks direct records of unseen products, actual visual attention, and purchases.
- The observations represent one store and are from 2008. Avoid presenting them as universal or current e-commerce behaviour.
- Filters and figures in this repository are descriptive, not causal or predictive.

## Future study design

A better test of the effect of product positioning would capture impression-level exposure, inventory, placement, page layout, click events and purchases, followed by a properly designed randomized experiment where feasible. Those data are *not* present here.

## Interactive learning demonstration (not historical data)

The website's **Try a click** lab is a fictional browser-only mini-store with six illustrative products, prices and categories. It demonstrates the difference between a user-visible product and an event record. Every click creates a local `DEMO-LOCAL` session event with click order, product code, category, colour, screen position, price and page number. The website never saves or uploads those clicks and never joins them to the UCI dataset. Visitors may explicitly download their own demonstration log as a CSV file. Refreshing clears the local session.

The real Maya sequence and published analysis remain grounded in the UCI dataset. Do not present the demonstration click events as observed results, 2008 inventory, an original website reconstruction, or evidence of shopper intentions.

## Session-length analysis

For each nonmissing anonymous `session_id`, count the number of recorded product-click rows. The session-length distribution is grouped into **1**, **2**, **3–4**, **5–9**, **10–19**, and **20 or more** clicks; the bins are mutually exclusive and include all sessions with recorded clicks. The denominator for percentages is the number of distinct nonmissing session IDs across the **entire dataset**, not the previously selected month/category filters. Mean, median and maximum are calculated over those per-session counts.

**Caution:** The dataset provides the sequence `order` and calendar dates but not precise time-of-day stamps for each click. Thus this analysis is not a measure of elapsed browsing time, engagement quality, purchases or unique people. A session ID denotes an anonymous recorded session, not verified identity. The on-page filters for screen-position analysis **do not change** this separate, full-dataset session-length chart.

## Additional descriptive analytics

All new analytics are computed from the original historical click records via `src/insights.py`.

- **Monthly activity:** Group records by source year/month; count clicked-product rows and distinct anonymous session IDs within each month. These are not measures of sales, exposure or demand.
- **Category transitions:** Sort recorded clicks by anonymous session ID and click order, then count adjacent category-code pairs. Never join separate sessions. Exclude adjacent observations with equal recorded order because a directional sequence cannot be established. Percentages shown when selecting a category have the selected valid pairs as their denominator. The displayed top pairs may not account for the entire denominator.
- **Clicked-product prices:** Count valid nonnegative prices (USD) in nonoverlapping fixed bins: below $25, $25–49.99, $50–74.99, $75–99.99, and $100 or above. No conclusions about unclicked products or customer spending.
- **Page progression:** Count clicks whose source `page` field is a positive integer; do not interpret as page views or browsing duration.
- **Data quality:** Show total click rows and distinct nonmissing session IDs, missing session IDs, missing recorded orders, missing or nonnumeric prices, unrecognized screen-location codes (including missing values), and missing/non-numeric page numbers. Quality counts do not themselves establish missingness mechanisms.

The additional filters for month/category, category transitions, and monthly counts operate on their **own specifically identified source populations**. They are not assumed to share a denominator with session-length bars or price distributions. We do not perform hypothesis tests or causal inference on this observational click-only source.
