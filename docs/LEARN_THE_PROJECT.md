# Learn the entire project — from zero to portfolio-ready

**The Screen Shapes the Search — a guided technical and business walkthrough**

This is your self-paced course for understanding what we built in the GitHub repository. The project uses **real historical UCI click data** for research and a **clearly separate fictional store** for teaching how click events are recorded.

Start with [the live website](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/). Keep [the repository](https://github.com/jyothikumari21/The-Screen-Shapes-the-Search) open in another browser tab.

## Lesson 1 — Explain the project without talking about code

**Business problem:** E-commerce teams see where people click, but click logs alone do not tell them why a shopper chose a product or which displayed items they ignored.

**Research question:** What observable patterns of click behaviour appear across screen positions, product categories, sessions, pages, prices and months?

**HCI question:** What is the difference between the shopping interface a person experiences and the variables the system actually records?

**What success looks like:** A visitor can follow Maya (a fictional character anchored to anonymous session 18817), interact with a clearly illustrative demo, explore real source-backed charts, and understand the limits of the evidence.

**30-second explanation:** “I built a human-centred clickstream analytics website. Python processes real UCI shopping logs; GitHub Actions publishes aggregate results; JavaScript lets visitors explore patterns and experience a demonstration of click tracking. The project deliberately distinguishes observed behaviour from shopper intent and causality.”

## Lesson 2 — GitHub vocabulary and the basic workflow

- **Repository:** A folder for project source code, documentation and change history.
- **File:** For example, `src/insights.py` contains analytic functions.
- **Branch:** A line of development. This repository publishes from `main`.
- **Commit:** A saved snapshot of changes. Click the repository's **Commits** link to see what changed and why.
- **GitHub Actions:** A temporary cloud computer that executes the steps described in YAML workflows.
- **GitHub Pages:** Hosts the finished HTML, CSS, JavaScript and JSON files.
- **Test:** A check that code behaves correctly on a small known example; passing tests do not prove that every research conclusion is true.
- **Build:** The automated process that reads the source, calculates aggregates and packages the site.
- **Deployment:** Making the built website available through a public URL.

You do not need Streamlit or a separate website host.

**Try it:** Open `.github/workflows/pages.yml` in your repository. Point out the lines that install Python, run tests, generate research JSON and deploy the website.

## Lesson 3 — Follow one piece of data through the system

```text
UCI original zipped CSV (downloaded in the workflow, not committed)
    ↓
src/data.py  →  cleaned field names and typed records
    ↓
src/analysis.py + src/insights.py  →  descriptive summaries
    ↓
scripts/build_site_data.py  →  docs/data/summary.json (generated during build)
    ↓
docs/site.js + docs/insights.js  →  charts in the browser
    ↓
docs/index.html + CSS  →  final public GitHub Pages website
```

`docs/demo.js` is a **separate path**: it generates made-up products and captures your temporary demonstration clicks only in your browser. It never adds them to the UCI research data.

## Lesson 4 — Read the dataset like an analyst

**Dataset:** [UCI Clickstream Data for Online Shopping](https://doi.org/10.24432/C5QK7X) — one historical maternity-clothing online store, April to August 2008.

**Unit of observation:** A **recorded product click**, not a purchase, unique shopper, product impression or page view.

**Fields that matter most:**

| Source field | Why it matters |
| --- | --- |
| `session_id` | Groups anonymous clicks into a recorded session |
| `order` | Gives order of recorded clicks within a session |
| `page_1_main_category` | Product category code |
| `page_2_clothing_model` | Product/model code |
| `location` | Six screen-position codes |
| `price` | Recorded clicked-product price in USD |
| `page` | Page number associated with the click |
| `year`, `month`, `day` | Calendar fields for descriptive trend analysis |

For every other field, see [DATA_DICTIONARY.md](DATA_DICTIONARY.md). We don't assume undocumented meanings.

**Ask:** Why can't we calculate a proper click-through rate? Because a CTR needs **number of clicks / number of product impressions**, and the original data lacks the exposure denominator.

## Lesson 5 — Learn the Python loader

Open [`src/data.py`](../src/data.py).

```python
df = pd.read_csv(BytesIO(content), sep=";")
```

- `pandas` is a Python data-analysis library.
- `BytesIO` lets pandas treat downloaded bytes like a file.
- `sep=";"` means columns are separated by semicolons in the original CSV.
- `df` is short for DataFrame: a two-dimensional table.
- The loader maps original fields to readable names and converts numeric columns.
- `position_name` maps screen code 1–6 to top/bottom, left/middle/right.

**Try it:** Open [Notebook 01](../notebooks/01_understanding_the_data.ipynb). Read each code cell and predict what it would display before running it.

## Lesson 6 — How aggregation works

Open [`src/analysis.py`](../src/analysis.py).

**Screen click share:**

```python
counts = df["location"].value_counts().reindex(range(1, 7), fill_value=0)
share = counts / counts.sum() * 100
```

`value_counts()` counts observed rows by location. `reindex(...)` ensures all six positions appear even if one had no observations. The denominator is **all recognized-location click rows** in the selected data, not products shown on screen.

**Clicks per session:**

```python
sizes = df.dropna(subset=["session_id"]).groupby("session_id").size()
```

`dropna()` removes records without a usable session ID for this specific analysis; `groupby()` collects click rows with the same session ID; `size()` counts them. A session with six recorded clicks belongs in the **5–9 clicks** range. It does not imply six minutes or six products purchased.

**Mean vs median:** Mean adds all session click counts and divides by number of sessions; median is the middle session click count after sorting. A very long session can raise the mean substantially.

## Lesson 7 — The four advanced analyses

Open [`src/insights.py`](../src/insights.py) and [Notebook 02](../notebooks/02_clickstream_analytics.ipynb).

1. **Monthly patterns:** Group click records by year and month, then count rows. Distinct session IDs are counted within each month. A higher count doesn't establish higher demand: inventory, exposure and site traffic are not controlled.
2. **Category transitions:** Sort recorded clicks by session and click order, then inspect adjacent category codes **within the same session**. An example `Code 1 → 2` means consecutive recorded clicks moved from category code 1 to code 2; it does not prove a preference or purchase. Ties in click order are excluded because their order is ambiguous.
3. **Price distribution:** Group clicked product prices into fixed USD ranges. Counts tell us about the prices of items clicked, *not* every item available for sale.
4. **Page progression:** Count clicks by the source's `page` field. This does *not* measure the number of page views.
5. **Data quality:** Count missing session IDs, click order, prices, page numbers and unrecognized location codes. A data quality check describes observed gaps; do not silently replace source values.

**Try it:** Open the [advanced analytics section](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/#patterns). Change the **Monthly measure** and **From category** selectors. Can you explain what the denominator of each percentage is?

## Lesson 8 — From Python results to a browser chart

Open [`scripts/build_site_data.py`](../scripts/build_site_data.py).

```python
summary = build_summary(df)
OUTPUT.write_text(json.dumps(summary, indent=2), encoding="utf-8")
```

`build_summary()` calls analysis functions, combines the results into a dictionary and writes **JSON** (JavaScript Object Notation): a lightweight text data format that browsers can read. The published JSON is generated by GitHub Actions **during deployment**, not edited by hand or committed as a permanent raw-data copy.

JavaScript in [`docs/site.js`](../docs/site.js) and [`docs/insights.js`](../docs/insights.js) fetches that JSON. When visitors change a filter, JavaScript recalculates the view or selects a subset of already-computed aggregate data.

**The key separation:** Python performs the substantive analysis at build time. JavaScript presents the results interactively in the browser.

## Lesson 9 — Learn basic web development

Open [`docs/index.html`](../docs/index.html), [`docs/style.css`](../docs/style.css) and [`docs/insights.js`](../docs/insights.js).

- **HTML:** Structure, headings, links, labels, buttons and chart containers.
- **CSS:** Colours, typography, spacing, responsive columns and focus indicators.
- **JavaScript:** Handles actions, reads JSON, updates charts and exports the local demonstration click log.
- **Accessibility:** Buttons and labels should work with a keyboard; text must remain readable on mobile. A passing syntax check does not replace a browser accessibility review.

**Try it:** In `docs/index.html`, find `id="patterns"`. Then search `docs/insights.js` for `insight-transitions`. The IDs connect the visible container to the code that fills it.

## Lesson 10 — Understand the illustrative shopping demo

Open [`docs/demo.js`](../docs/demo.js). When a user clicks a fictional product, JavaScript:

1. Reads its sample product code, category, price and screen position.
2. Creates a temporary event with `session_id = DEMO-LOCAL` and increasing `click_order`.
3. Adds that event to a list in browser memory.
4. Displays the resulting event log.
5. Allows the visitor to download their **own demo events** as CSV or reset the list.

**Privacy:** No server receives these demo events. Refreshing clears them. The demo is an explanation of HCI/data collection and must never be presented as the historical 2008 source.

## Lesson 11 — Tests, GitHub Actions and deployment

Open [`.github/workflows/tests.yml`](../.github/workflows/tests.yml) and [`.github/workflows/pages.yml`](../.github/workflows/pages.yml).

**Test workflow:** GitHub checks out the code, installs requirements, runs `python -m pytest -q`, and verifies JavaScript syntax with `node --check`.

**Pages workflow:** GitHub performs those checks, downloads the actual dataset, prepares `docs/data/summary.json`, then uploads and deploys the static website.

**Where to inspect:** Repository → **Actions** → choose a workflow → latest run → **Jobs** → inspect each step.

- Green check: that workflow completed successfully.
- Red cross: inspect the failed step's logs, not just the overall status.
- Old red entries remain in GitHub history after a fix; focus on the latest run for the current commit.
- Cancelled intermediate deployments can be expected when a newer push replaces them.

**Practice:** Find the test that confirms the category transitions don't connect clicks across different session IDs.

## Lesson 12 — Responsible interpretation and next UX experiment

**What the current dataset supports:** Observed product-click counts, source codes, anonymous session sequences, click-count distributions, page numbers and recorded product prices.

**What it does not support:** A user's motivation, the products they viewed without clicking, click-through rate, time on site, conversion rate, revenue, or the causal effect of screen position.

A sensible follow-up research plan would:

1. Collect product impressions and click events (both numerator and denominator).
2. Add reliable page layout, product availability and time stamps.
3. Get user feedback about discoverability and decision-making.
4. Conduct a controlled layout experiment where appropriate, monitoring exposure, clicks and actual outcomes.

Read [CASE_STUDY.md](CASE_STUDY.md) for the business-facing narrative and [METHODOLOGY.md](METHODOLOGY.md) for assumptions and limitations.

## Lesson 13 — What to say in an interview

**Q: Why did you choose this project?**

A: “My interest in customer behaviour and marketing analytics led me to explore what online click records can reveal. I wanted to combine analytics with HCI and build an interactive story that explains both observed patterns and uncertainty.”

**Q: Why use GitHub Pages instead of Streamlit?**

A: “I wanted a lightweight site whose code and version history were openly inspectable. Python aggregates run in GitHub Actions, and the published site reads the resulting JSON without needing a running Python server.”

**Q: Can you tell which screen position performs best?**

A: “Not from this dataset alone. We can compare shares of clicked items by position, but we do not have the number of products displayed at each location. Without impressions or a controlled experiment, we cannot establish CTR or causation.”

**Q: How did you ensure reliability?**

A: “I retained the original source, wrote calculations as separate functions, tested them against small known fixtures, added data-quality reporting, and configured GitHub Actions to validate code during publishing. Source data and the fictional demo never mix.”

**Q: What would you improve next?**

A: “I'd expand the research with impression-level data and carefully designed UX testing. I'd also conduct hands-on accessibility, mobile, and interaction testing on the live site.”

## Practice checklist — test your understanding

- [ ] Explain the difference between a click record and a product impression.
- [ ] Locate the Python file that downloads the source CSV.
- [ ] Locate the function calculating session-length bins.
- [ ] Find the function that counts consecutive category clicks.
- [ ] Explain why two identical-category clicks can form a transition.
- [ ] Explain why ties in click order are excluded.
- [ ] Find where the final JSON file is generated.
- [ ] Describe how JavaScript updates a chart.
- [ ] Explain the difference between the demo click log and UCI observations.
- [ ] Find the latest successful test and publishing workflows.
- [ ] Explain why higher click share is not proof of better placement.
- [ ] Present the project in under one minute without reading notes.

**Continue learning:** Start with Lesson 1 and Lesson 2, then open the Python notebooks in the order shown above. Each lesson maps to real files in this repository, so you can learn by following the source rather than memorizing theory.
