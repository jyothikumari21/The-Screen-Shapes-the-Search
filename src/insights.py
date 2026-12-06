"""Reproducible, descriptive insights from recorded UCI product clicks.

Every row is an observed product click, not a product impression or purchase.
All comparisons describe the single historical source store (April–August 2008).
"""
import pandas as pd


def _records(df):
    """Require the original columns rather than silently inventing values."""
    required = {"session_id", "order", "year", "month", "page",
                "page_1_main_category", "price", "location"}
    missing = sorted(required.difference(df.columns))
    if missing:
        raise ValueError("Required UCI source columns missing: " + ", ".join(missing))
    return df


def build_insights(df: pd.DataFrame) -> dict:
    """Return small, JSON-friendly aggregations for GitHub Pages."""
    df = _records(df)
    valid_id = df.dropna(subset=["session_id"])
    total = len(df)
    quality = {
        "click_rows": int(total),
        "sessions_with_clicks": int(valid_id["session_id"].nunique()),
        "missing_session_ids": int(df["session_id"].isna().sum()),
        "missing_click_orders": int(df["order"].isna().sum()),
        "missing_prices": int(pd.to_numeric(df["price"], errors="coerce").isna().sum()),
        "unrecognized_screen_positions": int((~df["location"].isin(range(1, 7))).sum()),
        "missing_page_numbers": int(pd.to_numeric(df["page"], errors="coerce").isna().sum()),
    }

    # This is click volume, not exposure, demand or sales.
    valid_months = df.dropna(subset=["year", "month"]).copy()
    valid_months = valid_months[valid_months["month"].between(1, 12)]
    monthly = (
        valid_months.groupby(["year", "month"])
        .agg(clicks=("session_id", "size"), sessions=("session_id", "nunique"))
        .reset_index()
        .sort_values(["year", "month"])
    )
    month_rows = [
        {"year": int(row.year), "month": int(row.month),
         "clicks": int(row.clicks), "sessions": int(row.sessions)}
        for row in monthly.itertuples(index=False)
    ]

    # Prices refer only to clicked products, not all listed products.
    prices = pd.to_numeric(df["price"], errors="coerce")
    prices = prices[prices.ge(0) & prices.notna()]
    edges = [0, 25, 50, 75, 100, float("inf")]
    labels = ["Under $25", "$25–49.99", "$50–74.99", "$75–99.99", "$100+"]
    bands = pd.cut(prices, bins=edges, labels=labels, right=False, include_lowest=True)
    price_counts = bands.value_counts().reindex(labels, fill_value=0)
    price_rows = [
        {"label": label, "clicks": int(price_counts[label])}
        for label in labels
    ]

    # Clicked-product page numbers (not page views).
    pages = pd.to_numeric(df["page"], errors="coerce")
    pages = pages[pages.notna() & (pages >= 1) & (pages % 1 == 0)]
    page_counts = pages.astype(int).value_counts().sort_index()
    page_rows = [
        {"page": int(page), "clicks": int(count)}
        for page, count in page_counts.items()
    ]

    # Consecutive *recorded* clicks within each anonymous session.
    # Ties in click order are skipped: the next clicked item is ambiguous.
    sequence = df.dropna(subset=["session_id", "order"]).copy()
    sequence["_category"] = sequence["page_1_main_category"].astype("string")
    sequence = sequence.sort_values(["session_id", "order"], kind="mergesort")
    by_session = sequence.groupby("session_id", sort=False)
    sequence["_next_category"] = by_session["_category"].shift(-1)
    sequence["_next_order"] = by_session["order"].shift(-1)
    adjacent = sequence[
        sequence["_category"].notna()
        & sequence["_next_category"].notna()
        & (sequence["_next_order"] > sequence["order"])
    ]
    pairs = (
        adjacent.groupby(["_category", "_next_category"], sort=True)
        .size().reset_index(name="clicks")
        .sort_values(["clicks", "_category", "_next_category"],
                     ascending=[False, True, True])
    )
    transition_rows = [
        {"from": str(r[0]), "to": str(r[1]), "clicks": int(r[2])}
        for r in pairs.itertuples(index=False, name=None)
    ]
    return {
        "quality": quality,
        "monthly": month_rows,
        "price": {"valid_clicked_prices": int(len(prices)),
                  "bins": price_rows},
        "pages": {"valid_page_clicks": int(len(pages)),
                  "rows": page_rows},
        "transitions": {
            "total_pairs": int(len(adjacent)),
            "ambiguous_equal_order_pairs_excluded": int(
                (sequence["_next_order"].notna()
                 & (sequence["_next_order"] == sequence["order"])).sum()
            ),
            "pairs": transition_rows,
        },
    }
