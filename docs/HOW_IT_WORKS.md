# How this GitHub-only project works (beginner guide)

**Goal:** Re-create one anonymous shopper's observed click sequence and visualize broader click patterns without claiming the positions caused the clicks.

## The big picture

```text
UCI original dataset (historical data)
             |
             v
src/data.py                <- read and label fields with pandas
             |
             v
src/analysis.py            <- calculate position counts and session order
             |
             v
scripts/build_site_data.py <- write aggregate JSON for a browser
             |
             v
docs/index.html + docs/site.js + docs/style.css
             |
             v
GitHub Actions -> GitHub Pages (your live portfolio website)
```

## What each tool does

- **GitHub repository** stores all version-controlled source files and records each commit.
- **GitHub Actions** provides a temporary computer to run Python during publishing.
- **GitHub Pages** serves the resulting HTML, CSS, JavaScript and JSON to visitors.
- **Python + pandas** read rows and summarize observed clicks.
- **HTML** provides the website sections and text.
- **CSS** controls typography, layout and mobile responsiveness.
- **JavaScript** loads the calculated JSON and responds to filter changes.
- **Jupyter Notebook** provides an explorable record of the analysis; GitHub displays notebook contents even if you never install Jupyter.

## What we have built so far

1. Created a website structure with story chapters based on Maya and the original storyboard.
2. Designed a screen-position grid and dynamic chart controls.
3. Wrote a script to compute JSON **from the authentic source**, not illustrative values.
4. Wrote a publishing workflow that attempts a fresh UCI download before deploying.
5. Added limitations and the original dataset attribution.

## Your job: activate Pages

1. Go to the GitHub repository and click **Settings**.
2. On the left, click **Pages**.
3. Under **Build and deployment**, choose **GitHub Actions** as the **Source**.
4. Click **Actions** at the top of the repository.
5. Open **Build and publish GitHub Pages story**; if no successful run appears, use **Run workflow**.
6. Verify a green check mark. If red, open the failed step and capture its message to debug.
7. Once published, open the URL shown in **Settings → Pages**.

## How we know the results are not invented

The numbers are calculated from original downloaded rows. The website never hardcodes observed counts or percentages. If the data build does not complete, the charts will not be presented as factual results.

## Questions to ask when you inspect the analysis

- What does one row represent?
- What does one session ID represent?
- How is a screen-location code mapped to a label?
- What is the denominator when we calculate click share?
- Why can't click share be called click-through rate?

## Next development stage

After confirming the workflow, we will review data-quality checks, compare monthly trends, examine transitions between clicks, and expand the explanation of each original storyboard frame.

## Hands-on interactive demo: what you see vs. what the data records

**Start here:** [Try a click on the live website](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/#try).

1. Click **Soft-knit top** (position 1). The demo uses `docs/index.html` for the product button and its labelled metadata.
2. Open [`docs/demo.js`](../docs/demo.js) in GitHub. The browser listens for the click; `demoEvent(button)` creates an **illustrative** row with position, product code, category, colour, price, order and a local demo session ID.
3. The `render()` function updates the visible count, event table and latest-event panel. Clicking twice creates two rows, just as two recorded click events would.
4. **Download CSV** creates a file on your device from the local event list; nothing is uploaded to the website.
5. **Reset** empties the event list. Refreshing also clears it.
6. Open [`docs/demo.css`](../docs/demo.css) to see how the responsive store and event-panel design is styled.

**Important distinction:** the six sample products are invented to teach the concept. They are not records from the UCI clickstream dataset. Maya's session (18817) and the aggregated research charts are separate and based on the real historical source.

## Session-length distribution (Phase 2)

This is **authentic descriptive analytics**, unlike the fictional shopping demonstration. The UCI data provides a `session_id` and a separate row for each product click. [`src/analysis.py`](../src/analysis.py) groups rows by session and calculates the number of clicks per session. We divide sessions into six exclusive ranges: 1, 2, 3–4, 5–9, 10–19, and 20+ clicks.

[`scripts/build_site_data.py`](../scripts/build_site_data.py) includes these aggregate counts in the JSON output. [`docs/site.js`](../docs/site.js) calculates the share of sessions in each range and displays the chart in the [Session length section](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/#sessions). The chart is for **all recorded sessions**, and is intentionally unaffected by the month/category filters above it.

**Practice question:** If a session has 6 rows, which bin does it belong to? Answer: **5–9 clicks**. This does not mean the user spent 6 minutes on the website.

## Where to learn the complete project

Open [LEARN_THE_PROJECT.md](LEARN_THE_PROJECT.md) for a full sequence of lessons covering the repository, real UCI data, Python loader, basic and advanced analytics, JavaScript/CSS/HTML, GitHub Actions, data limitations and interview explanations. Practice in [Notebook 02](../notebooks/02_clickstream_analytics.ipynb), then read the [business case study](CASE_STUDY.md) and [data dictionary](DATA_DICTIONARY.md).

## Choosing Maya's six recorded clicks and comparing experiences

The historical [Maya click trail](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/#maya-trail) contains six **clickable selector cards**, with one product code and screen position each. Click any card to inspect that original recorded event; **Previous/Next** moves sequentially. A selected card has `aria-pressed="true"`, so keyboard and screen-reader visitors can identify it. These controls navigate a recorded historical sequence; they do not make new research observations.

To **compare what a shopper sees versus what an analytics system records**, open the separate [illustrative shop and event-log experience](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/#try). Click a fictional product on the left; its demo event appears on the right. To **compare real historical clicks across screen positions**, use the [six-position filtered chart](https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/#explore). The demonstration does not add rows to the UCI source.
