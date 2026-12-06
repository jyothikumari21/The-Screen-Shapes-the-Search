"""Descriptive statistics on observed product clicks (not impressions)."""
import pandas as pd
from .data import POSITIONS

def position_summary(df: pd.DataFrame) -> pd.DataFrame:
    """Return counts and click shares, preserving all six screen locations."""
    counts = df["location"].value_counts().reindex(range(1, 7), fill_value=0)
    total = counts.sum()
    shares = counts.to_numpy() / total * 100 if total else [0.0] * 6
    return pd.DataFrame({
        "location": counts.index,
        "position": [POSITIONS[i] for i in counts.index],
        "clicks": counts.to_numpy(),
        "share_pct": shares,
    })

def session_clicks(df: pd.DataFrame, session_id: int) -> pd.DataFrame:
    """Return one anonymous session in recorded click order."""
    return df.loc[df["session_id"] == session_id].sort_values("order").copy()


def session_length_distribution(df: pd.DataFrame) -> dict:
    """Summarize recorded clicks per anonymous session.

    A session length is a COUNT of click records, not elapsed time, visits,
    product impressions, or purchases. Only session IDs with observations
    contribute to the denominator. Distribution bins are non-overlapping.
    """
    if "session_id" not in df:
        raise ValueError("session_id column is required")
    sizes = df.dropna(subset=["session_id"]).groupby("session_id").size()
    if sizes.empty:
        return {
            "sessions": 0, "mean_clicks": None, "median_clicks": None,
            "max_clicks": None,
            "bins": [
                {"label": label, "sessions": 0}
                for label in ("1", "2", "3–4", "5–9", "10–19", "20+")
            ],
        }
    groups = [
        ("1", sizes.eq(1)),
        ("2", sizes.eq(2)),
        ("3–4", sizes.between(3, 4)),
        ("5–9", sizes.between(5, 9)),
        ("10–19", sizes.between(10, 19)),
        ("20+", sizes.ge(20)),
    ]
    return {
        "sessions": int(len(sizes)),
        "mean_clicks": round(float(sizes.mean()), 2),
        "median_clicks": float(sizes.median()),
        "max_clicks": int(sizes.max()),
        "bins": [
            {"label": name, "sessions": int(mask.sum())}
            for name, mask in groups
        ],
    }
