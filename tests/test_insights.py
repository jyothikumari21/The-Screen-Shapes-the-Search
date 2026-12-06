"""Focused fixture tests. These made-up rows test code, not research findings."""
import pandas as pd
from src.insights import build_insights


def fixture():
    return pd.DataFrame({
        "session_id": [10, 10, 10, 11, 11],
        "order": [1, 2, 3, 1, 2],
        "year": [2008] * 5,
        "month": [4, 4, 4, 5, 5],
        "page_1_main_category": [1, 2, 2, 1, 1],
        "price": [20, 42, 55, 101, None],
        "page": [1, 2, 3, 1, 2],
        "location": [1, 2, 3, 9, 6],
    })


def test_insights_click_volume_and_quality():
    result = build_insights(fixture())
    assert result["quality"]["click_rows"] == 5
    assert result["quality"]["sessions_with_clicks"] == 2
    assert result["quality"]["missing_prices"] == 1
    assert result["quality"]["unrecognized_screen_positions"] == 1
    assert [m["clicks"] for m in result["monthly"]] == [3, 2]
    assert [m["sessions"] for m in result["monthly"]] == [1, 1]


def test_insights_price_and_page_bins():
    result = build_insights(fixture())
    assert [row["clicks"] for row in result["price"]["bins"]] == [1, 1, 1, 0, 1]
    assert sum(r["clicks"] for r in result["pages"]["rows"]) == 5
    assert [r["page"] for r in result["pages"]["rows"]] == [1, 2, 3]


def test_insights_transitions_respect_session_boundaries():
    result = build_insights(fixture())
    assert result["transitions"]["total_pairs"] == 3
    assert {(r["from"], r["to"], r["clicks"]) for r in result["transitions"]["pairs"]} == {
        ("1", "2", 1), ("2", "2", 1), ("1", "1", 1)
    }


def test_equal_order_is_not_treated_as_known_sequence():
    df = fixture().iloc[:2].copy()
    df.loc[df.index[1], "order"] = 1
    result = build_insights(df)
    assert result["transitions"]["total_pairs"] == 0
    assert result["transitions"]["ambiguous_equal_order_pairs_excluded"] == 1


def test_empty_source_produces_zero_counts():
    df = fixture().iloc[:0].copy()
    result = build_insights(df)
    assert result["quality"]["click_rows"] == 0
    assert result["transitions"]["total_pairs"] == 0
    assert sum(x["clicks"] for x in result["price"]["bins"]) == 0


def test_missing_category_does_not_bridge_unobserved_sequence():
    # Missing category in click 2 means click 1 and 3 are not adjacent.
    df = fixture().iloc[:3].copy()
    df.loc[df.index[1], "page_1_main_category"] = None
    out = build_insights(df)
    assert out["transitions"]["total_pairs"] == 0
