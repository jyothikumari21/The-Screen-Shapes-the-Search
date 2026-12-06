# Case study — The Screen Shapes the Search

## Executive summary

**Challenge:** E-commerce product teams often evaluate which parts of an interface receive clicks. Yet a click log is an incomplete record of the user experience: it records selected product interactions, not the full set of products shown or the shopper's intent.

**Solution:** An open, reproducible, human-centred analytics website that follows one anonymous click sequence through a fictional character (Maya), then expands to descriptive analysis of screen locations, session lengths, monthly volume, category transitions, price ranges and page progression. A separate fictional shopping lab demonstrates how interaction events are captured.

**Audience:** E-commerce product managers, UX researchers, designers, digital marketers and analytics recruiters.

## Business questions

1. Where do recorded product clicks appear within the six screen-location categories?
2. How many recorded product clicks occur in a shopping session?
3. Which product category codes appear consecutively within sessions?
4. How do observed click distributions differ by month, page and price range?
5. Which important business questions remain unanswered by the click-only dataset?

## Data and methodology

The project uses [UCI Clickstream Data for Online Shopping](https://doi.org/10.24432/C5QK7X) (CC BY 4.0), a historical source from a single maternity-clothing e-commerce store in 2008.

- **Source unit:** observed product-click row.
- **Methods:** descriptive groupby counts, percentages, anonymous session click sequences, adjacent category transitions, page/price bins and data-quality audits.
- **Reproducibility:** Python functions and test fixtures are version-controlled; GitHub Actions downloads the original dataset, runs tests and publishes aggregate JSON to GitHub Pages.
- **Presentation:** accessible HTML/CSS/JavaScript charts, simple filters, and an illustrative shopping demo kept separate from the research data.

## What this project delivers

- An interactive narrative that connects a relatable user journey to the underlying event logs.
- Exploratory views of historical clicking patterns supported by transparent calculations.
- A hands-on simulation of how click events become structured records (not research observations).
- A plainly written data dictionary and methodology, with explicit limitations.
- Automated tests, a publishing workflow, a public repository and a live website.

## Implications for an e-commerce team

**Current finding boundary:** This dataset can describe *where clicked products were recorded*, not *which placement performed better*. Without product impressions, one cannot calculate placement-specific click-through rates, and the dataset cannot establish causality.

**Reasonable next research:** Collect product exposure, item availability and layout, build trustworthy funnel instrumentation, interview users about discoverability, and test layout changes with randomized conditions when practical.

**Do not claim:** that the observed pattern caused any shopper choice, that the project predicts conversion or sales, or that one-store 2008 patterns generalize to current commerce.

## Technical architecture

`UCI archive → pandas loader → descriptive functions → aggregate JSON → GitHub Actions → GitHub Pages → browser visualizations`

## Skills demonstrated

- Python and pandas
- Data validation and exploratory analytics
- Human-Computer Interaction and user-centred explanation
- Interactive visualization and responsive front-end basics
- GitHub commits, continuous integration and publishing automation
- Data ethics, statistical interpretation and business storytelling

## Next independent validation

Before presenting a final empirical narrative, manually inspect the live charts and real-data JSON, confirm source schema and records, check mobile/keyboard navigation and evaluate the quality of chart captions. Automated tests are necessary but not a substitute for end-to-end browser testing.

**Project origin:** Jyothi Kumari's storyboard, *The Screen Shapes the Search*, was independently expanded into this technical portfolio case study.
