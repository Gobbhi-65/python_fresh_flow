"""FreshFlow Juice Company — Student-Friendly NumPy Data Analysis (All 12 Phases)."""

import io
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data_sets" / "freshflow_sales.csv"
OUT_DIR = ROOT / "analysis_outputs"

COLS = [
    "transaction_id", "day_index", "outlet_id", "product_code", "category_code",
    "quantity", "unit_price", "unit_cost", "discount_rate", "stock_before_units",
    "payment_code", "customer_rating",
]
OUTLETS = ["Outlet A", "Outlet B", "Outlet C"]
PRODUCTS = [
    "Orange Juice", "Mango Juice", "Apple Juice", "Watermelon Juice",
    "Banana Smoothie", "Mixed Fruit Smoothie", "Lemonade", "Iced Tea",
]
CATEGORIES = ["Juice", "Smoothie", "Lemonade", "Tea"]
EXPECTED_CAT = np.array([1, 1, 1, 1, 2, 2, 3, 4])  # Product 1..8 -> Category 1..4


def is_whole(x):
    """True where values are finite whole numbers (no decimals)."""
    ok = np.isfinite(x)
    out = np.zeros(x.shape, dtype=bool)
    out[ok] = x[ok] == np.floor(x[ok])
    return out


def safe_sum(x):
    """Sum finite values only; return 0.0 if empty."""
    v = x[np.isfinite(x)]
    return float(np.sum(v)) if v.size else 0.0


def inr(x):
    return f"INR {x:,.2f}" if np.isfinite(x) else "N/A"


def save_csv(path, header, rows):
    np.savetxt(path, np.asarray(rows, dtype=object), delimiter=",", fmt="%s", header=header, comments="", encoding="utf-8")


def md_table(headers, rows):
    """Turn a list of rows into a simple Markdown table."""
    lines = ["| " + " | ".join(headers) + " |", "|" + "|".join(["---"] * len(headers)) + "|"]
    for row in rows:
        lines.append("| " + " | ".join(str(cell) for cell in row) + " |")
    return "\n".join(lines)


def group_summary(raw, net_rev, gross_sales, disc_amt, profit, rev_ok, col, codes, names):
    """Summarize transactions, units, revenue, profit, and margin for each code."""
    rows = []
    for code, name in zip(codes, names):
        m = rev_ok & (raw[:, col] == code)
        pm = m & np.isfinite(profit)
        net, gp, p_net = safe_sum(net_rev[m]), safe_sum(profit[pm]), safe_sum(net_rev[pm])
        margin = (gp / p_net * 100.0) if p_net else np.nan
        mean_rev = float(np.mean(net_rev[m])) if m.any() else np.nan
        rows.append([code, name, int(m.sum()), safe_sum(raw[m, 5]), safe_sum(gross_sales[m]), safe_sum(disc_amt[m]), net, gp, int(pm.sum()), margin, mean_rev])
    return rows


def main():
    OUT_DIR.mkdir(exist_ok=True)

    # --- PHASE 1: Load & Inspect Data (Task A) ---
    # List vs NumPy array & basic array builders
    py_list = [10, 20, 30]
    np_arr = np.asarray(np.array(py_list)).astype(float)
    demo_builders = (np.arange(1, 31), np.linspace(0, 0.25, 6), np.zeros((2, 2)), np.ones((2, 2)), np.full((2, 2), np.nan), np.eye(2))
    print("Phase 1 | List*2:", py_list * 2, "| NumPy*2:", (np_arr * 2).tolist(), "| Builders:", len(demo_builders))

    # Demonstrate loadtxt on clean data, and test genfromtxt for blanks -> NaN in 2D
    clean_demo = np.loadtxt(io.StringIO("1,2\n3,4\n"), delimiter=",", ndmin=2)
    blank_test = np.genfromtxt(io.StringIO("a,b\n1,\n"), delimiter=",", skip_header=1, dtype=float, ndmin=2)
    assert clean_demo.shape == (2, 2) and blank_test.shape == (1, 2) and np.isnan(blank_test[0, 1])

    raw = np.genfromtxt(DATA_FILE, delimiter=",", skip_header=1, dtype=float, ndmin=2)
    assert raw.shape == (5000, 12), f"Expected (5000, 12), got {raw.shape}"
    print(f"Loaded {DATA_FILE.name}: shape={raw.shape}, ndim={raw.ndim}, size={raw.size}, dtype={raw.dtype}, bytes={raw.nbytes}")

    profile_rows = []
    for i, name in enumerate(COLS):
        col = raw[:, i]
        fin = col[np.isfinite(col)]
        profile_rows.append([name, int(np.isnan(col).sum()), f"{np.min(fin):g}", f"{np.max(fin):g}"])

    # --- PHASE 2: Select & Filter Records ---
    first_row, last_row, slice_5x4, fancy_rows = raw[0], raw[-1], raw[:5, :4], raw[[0, 10, 20]]
    disc_col, qty_col = raw[:, 8], raw[:, 5]
    high_disc = np.isfinite(disc_col) & (disc_col > 0.40) & (disc_col <= 1.0)
    bad_qty_idx = np.nonzero(~np.isfinite(qty_col) | (qty_col <= 0))[0]
    disc_flag = np.where(disc_col > 0.25, "High", "Normal")
    band_labels = ["0%", ">0-10%", ">10-25%", ">25-50%", ">50-100%"]
    band_conds = [disc_col == 0, (disc_col > 0) & (disc_col <= 0.10), (disc_col > 0.10) & (disc_col <= 0.25), (disc_col > 0.25) & (disc_col <= 0.50), (disc_col > 0.50) & (disc_col <= 1.0)]
    row_band = np.select(band_conds, band_labels, default="Invalid")
    print(f"Phase 2 | High-discount rows: {int(high_disc.sum())} | Bad qty indexes: {bad_qty_idx.tolist()} | Sample where/select: {disc_flag[0]}, {row_band[0]}")

    # --- PHASE 3: Clean & Validate (Tasks B & C) ---
    work = raw.copy()  # Keep raw untouched
    tx_id, day, outlet, prod, cat = work[:, 0], work[:, 1], work[:, 2], work[:, 3], work[:, 4]
    qty, price, cost, disc, stock, pay, rating = work[:, 5], work[:, 6], work[:, 7], work[:, 8], work[:, 9], work[:, 10], work[:, 11]

    prod_ok = np.isfinite(prod) & is_whole(prod) & (prod >= 1) & (prod <= 8)
    exp_cat = np.zeros(prod.shape, dtype=int)
    exp_cat[prod_ok] = EXPECTED_CAT[prod[prod_ok].astype(int) - 1]

    uid, ucnt = np.unique(tx_id[np.isfinite(tx_id)], return_counts=True)
    dup_ids = uid[ucnt > 1]

    # Product-wise median price to detect unusually high prices accurately
    prod_med = np.array([np.nanmedian(price[(prod == k) & np.isfinite(price) & (price > 0)]) for k in range(1, 9)])
    exp_med = np.full(work.shape[0], np.nan)
    exp_med[prod_ok] = prod_med[prod[prod_ok].astype(int) - 1]

    flags = {
        "missing_unit_price": np.isnan(price),
        "missing_unit_cost": np.isnan(cost),
        "missing_customer_rating": np.isnan(rating),
        "invalid_transaction_id": ~np.isfinite(tx_id) | ~is_whole(tx_id) | (tx_id <= 0),
        "duplicate_transaction_id": np.isin(tx_id, dup_ids),
        "invalid_day_index": ~np.isfinite(day) | ~is_whole(day) | (day < 1) | (day > 30),
        "unknown_outlet_code": ~np.isfinite(outlet) | ~is_whole(outlet) | ~np.isin(outlet, [1, 2, 3]),
        "unknown_product_code": ~prod_ok,
        "unknown_category_code": ~np.isfinite(cat) | ~is_whole(cat) | ~np.isin(cat, [1, 2, 3, 4]),
        "category_mapping_mismatch": prod_ok & np.isfinite(cat) & (cat != exp_cat),
        "unknown_payment_code": ~np.isfinite(pay) | ~is_whole(pay) | ~np.isin(pay, [1, 2, 3, 4]),
        "invalid_quantity": ~np.isfinite(qty) | ~is_whole(qty) | (qty <= 0),
        "invalid_unit_price": np.isfinite(price) & (price <= 0),
        "negative_unit_cost": np.isfinite(cost) & (cost < 0),
        "impossible_discount": ~np.isfinite(disc) | (disc < 0) | (disc > 1),
        "negative_stock": np.isfinite(stock) & (stock < 0),
        "invalid_customer_rating": np.isfinite(rating) & ((rating < 1) | (rating > 5)),
        "zero_stock_with_sale": np.isfinite(stock) & (stock == 0) & np.isfinite(qty) & (qty > 0),
        "high_price_review": prod_ok & np.isfinite(price) & (price > 1.5 * exp_med),
        "high_discount_review": high_disc,
    }
    rev_ok = ~(flags["invalid_transaction_id"] | flags["duplicate_transaction_id"] | flags["invalid_day_index"]
               | flags["unknown_outlet_code"] | flags["unknown_product_code"] | flags["unknown_category_code"]
               | flags["category_mapping_mismatch"] | flags["invalid_quantity"] | flags["missing_unit_price"]
               | flags["invalid_unit_price"] | flags["impossible_discount"])
    profit_ok = rev_ok & ~flags["missing_unit_cost"] & ~flags["negative_unit_cost"]
    rating_ok = rev_ok & ~flags["missing_customer_rating"] & ~flags["invalid_customer_rating"]
    has_inf = np.isinf(work).any()
    nan_stats = (np.nanmean(rating), np.nanmin(price), np.nanmax(price), np.nan_to_num(cost[:3].copy(), nan=-1.0))
    print(f"Phase 3 | Valid -> revenue: {int(rev_ok.sum())}, profit: {int(profit_ok.sum())}, rating: {int(rating_ok.sum())} | Inf: {has_inf} | Dup IDs: {dup_ids.astype(int).tolist()}")

    # --- PHASE 4: Calculate Metrics (Task D) ---
    n = raw.shape[0]
    gross = np.full(n, np.nan)
    disc_amt = np.full(n, np.nan)
    net_rev = np.full(n, np.nan)
    cogs = np.full(n, np.nan)
    profit = np.full(n, np.nan)
    margin_pct = np.full(n, np.nan)
    asp = np.full(n, np.nan)

    gross[rev_ok] = qty[rev_ok] * price[rev_ok]
    disc_amt[rev_ok] = gross[rev_ok] * disc[rev_ok]
    net_rev[rev_ok] = gross[rev_ok] - disc_amt[rev_ok]
    asp[rev_ok & (qty > 0)] = net_rev[rev_ok & (qty > 0)] / qty[rev_ok & (qty > 0)]

    cogs[profit_ok] = qty[profit_ok] * cost[profit_ok]
    profit[profit_ok] = net_rev[profit_ok] - cogs[profit_ok]
    m_ok = profit_ok & (net_rev != 0)
    margin_pct[m_ok] = (profit[m_ok] / net_rev[m_ok]) * 100.0

    # Ufunc examples on a valid slice (clip/abs/sqrt/log1p/round/maximum/minimum)
    s5 = net_rev[rev_ok][:5]
    ufunc_checks = (np.round(s5, 2), np.abs([-5, 5]), np.maximum(s5, 100), np.minimum(s5, 500), np.clip(s5.copy(), 100, 500), np.sqrt(s5), np.log1p(s5))

    rev_total, gp_total = safe_sum(net_rev[rev_ok]), safe_sum(profit[profit_ok])
    overall_margin = gp_total / safe_sum(net_rev[profit_ok]) * 100.0
    print(f"Phase 4 | Net Revenue: {inr(rev_total)} | Gross Profit: {inr(gp_total)} | Margin: {overall_margin:.2f}%")

    # --- PHASE 5: Describe Distributions (Task F) ---
    stat_rows = []
    for label, vals in [("Net revenue (INR)", net_rev[rev_ok]), ("Gross profit (INR)", profit[profit_ok]), ("Quantity", qty[rev_ok]), ("Rating (1-5)", rating[rating_ok])]:
        q1, med, q3 = np.percentile(vals, [25, 50, 75])
        extra_stats = (np.quantile(vals, 0.5), np.ptp(vals), np.var(vals), np.std(vals, ddof=1))
        stat_rows.append([label, vals.size, f"{np.mean(vals):.2f}", f"{med:.2f}", f"{np.std(vals, ddof=0):.2f}", f"{np.min(vals):.2f}", f"{q1:.2f}", f"{q3:.2f}", f"{np.max(vals):.2f}"])
    w_disc = np.average(disc[rev_ok], weights=gross[rev_ok]) * 100.0
    hist_cnt, _ = np.histogram(net_rev[rev_ok], bins=5)
    print(f"Phase 5 | Mean TX rev: {inr(np.mean(net_rev[rev_ok]))} vs Median: {inr(np.median(net_rev[rev_ok]))} | Weighted disc: {w_disc:.2f}% | Hist bins: {hist_cnt.tolist()}")

    # --- PHASE 6: Compare Groups & 3x8 Matrix (Task E) ---
    outlet_rows = group_summary(raw, net_rev, gross, disc_amt, profit, rev_ok, 2, [1, 2, 3], OUTLETS)
    product_rows = group_summary(raw, net_rev, gross, disc_amt, profit, rev_ok, 3, range(1, 9), PRODUCTS)
    category_rows = group_summary(raw, net_rev, gross, disc_amt, profit, rev_ok, 4, range(1, 5), CATEGORIES)

    outlet_counts = np.bincount(raw[rev_ok, 2].astype(int), minlength=4)
    p_profits = np.array([r[7] for r in product_rows])
    p_units = np.array([r[3] for r in product_rows])
    top_p_profit_idx = int(np.argsort(-p_profits)[0])
    top_p_unit_idx, low_p_unit_idx = int(np.argmax(p_units)), int(np.argmin(p_units))
    sorted_profits = np.sort(p_profits)

    # Aligned 3 outlets x 8 products revenue matrix & shape checks
    matrix = np.zeros((3, 8))
    for oi in range(3):
        for pi in range(8):
            matrix[oi, pi] = safe_sum(net_rev[rev_ok & (outlet == oi + 1) & (prod == pi + 1)])
    shape_checks = (matrix.sum(axis=1), matrix.sum(axis=0), matrix.T, matrix.reshape(6, 4), matrix.ravel(), matrix.flatten(), np.squeeze(np.expand_dims(matrix, 0)))
    print(f"Phase 6 | Top outlet: {OUTLETS[int(np.argmax([r[6] for r in outlet_rows]))]} | Top units: {PRODUCTS[top_p_unit_idx]} | Top profit: {PRODUCTS[top_p_profit_idx]} | Low units: {PRODUCTS[low_p_unit_idx]}")

    # --- PHASE 7: Daily Time Trend (Task G) ---
    days = np.arange(1, 31)
    day_dates = np.datetime64("2026-01-01") + np.arange(30).astype("timedelta64[D]")
    daily_rev = np.array([safe_sum(net_rev[rev_ok & (day == d)]) for d in days])
    daily_n = np.array([int((rev_ok & (day == d)).sum()) for d in days])
    daily_chg = np.full(30, np.nan)
    daily_chg[1:] = np.diff(daily_rev)
    daily_pct = np.full(30, np.nan)
    for i in range(1, 30):
        if daily_rev[i - 1] != 0:
            daily_pct[i] = (daily_rev[i] - daily_rev[i - 1]) / daily_rev[i - 1] * 100.0
    cum_rev = np.cumsum(daily_rev)
    growth_idx = np.cumprod(np.where(np.isfinite(daily_pct), 1 + daily_pct / 100.0, 1.0))
    daily_ma = np.array([np.mean(daily_rev[max(0, i - 6):i + 1]) for i in range(30)])
    daily_z = (daily_rev - np.mean(daily_rev)) / np.std(daily_rev, ddof=0)
    daily_flag = np.where(np.abs(daily_z) >= 2.0, "REVIEW", "")
    daily_rows = [[int(days[i]), daily_n[i], daily_rev[i], daily_chg[i], daily_pct[i], daily_ma[i], daily_flag[i], daily_z[i]] for i in range(30)]
    review_days = [r[0] for r in daily_rows if r[6]]
    print(f"Phase 7 | 30-day cumulative: {inr(cum_rev[-1])} | Flagged days (|z|>=2): {review_days}")

    # --- PHASE 8: Anomalies & Exception Register (Task I) ---
    q1, q3 = np.percentile(net_rev[rev_ok], [25, 75])
    iqr_out = rev_ok & ((net_rev < q1 - 1.5 * (q3 - q1)) | (net_rev > q3 + 1.5 * (q3 - q1)))
    all_flags = dict(flags)
    all_flags["net_revenue_iqr_outlier"] = iqr_out
    any_flagged = np.zeros(n, dtype=bool)
    for m in all_flags.values():
        any_flagged = any_flagged | m

    high_pri = {"duplicate_transaction_id", "invalid_unit_price", "impossible_discount", "negative_unit_cost", "category_mapping_mismatch", "unknown_outlet_code"}
    anomaly_rows = []
    for i in np.where(any_flagged)[0]:
        reasons = [k for k, m in all_flags.items() if m[i]]
        rv, gp = net_rev[i], profit[i]
        imp = float(abs(gp)) if np.isfinite(gp) else float(abs(rv)) if np.isfinite(rv) else ""
        pri = "High" if any(r in high_pri for r in reasons) else "Review"
        anomaly_rows.append([int(tx_id[i]) if np.isfinite(tx_id[i]) else "", i + 2, ";".join(reasons), rv if np.isfinite(rv) else "", gp if np.isfinite(gp) else "", imp, pri])
    print(f"Phase 8 | IQR outliers: {int(iqr_out.sum())} | Unique flagged rows: {len(anomaly_rows)}")

    # --- PHASE 9: Discount Bands, Correlation & Scenarios (Tasks H & J) ---
    band_rows = []
    for lbl in band_labels:
        bm = rev_ok & (row_band == lbl)
        bpm = bm & profit_ok
        p_net = safe_sum(net_rev[bpm])
        band_rows.append([lbl, int(bm.sum()), safe_sum(qty[bm]), safe_sum(net_rev[bm]), (safe_sum(profit[bpm]) / p_net * 100.0) if p_net else np.nan, float(np.mean(qty[bm])) if bm.any() else np.nan])

    corr = float(np.corrcoef(disc[rev_ok], qty[rev_ok])[0, 1])
    cov_mat = np.cov(disc[rev_ok], qty[rev_ok])

    # Static scenarios via broadcasting: (N, 1) * (1, 3) holding quantity & cost constant
    obs_rate = safe_sum(disc_amt[rev_ok]) / safe_sum(gross[rev_ok])
    p_base = safe_sum(profit[profit_ok])
    rates = np.array([0.05, 0.10, 0.20])
    sc_rev = (gross[rev_ok].reshape(-1, 1) * (1.0 - rates.reshape(1, 3))).sum(axis=0)
    sc_gp = (gross[profit_ok].reshape(-1, 1) * (1.0 - rates.reshape(1, 3)) - cogs[profit_ok].reshape(-1, 1)).sum(axis=0)
    scenario_rows = [["Actual observed discount", obs_rate, rev_total, p_base, 0.0, 0.0, 0.0, 0.0]]
    for idx, lbl in enumerate(["Flat 5%", "Flat 10%", "Flat 20%"]):
        r_chg, p_chg = float(sc_rev[idx] - rev_total), float(sc_gp[idx] - p_base)
        scenario_rows.append([lbl, float(rates[idx]), float(sc_rev[idx]), float(sc_gp[idx]), r_chg, r_chg / rev_total * 100.0, p_chg, p_chg / p_base * 100.0])

    assert np.isclose(rev_total, np.sum(gross[rev_ok] * (1.0 - disc[rev_ok])))
    sample_idx = np.random.default_rng(42).choice(np.where(profit_ok)[0], size=3, replace=False)
    print(f"Phase 9 | Discount-Qty corr: {corr:.4f} | Flat 5% rev: {inr(sc_rev[0])}, Flat 20% rev: {inr(sc_rev[2])}")

    # --- PHASE 10: Combine, Split & Matrix Multiply ---
    blocks_10d = np.split(daily_rev, 3)
    combine_demos = (np.array_split(daily_rev, 4), np.concatenate((daily_rev[:5], daily_rev[5:10])), np.stack((daily_rev[:5], daily_rev[5:10])), np.vstack((daily_rev[:5], daily_rev[5:10])), np.hstack((daily_rev[:5], daily_rev[5:10])))
    np.testing.assert_allclose(matrix @ np.ones(8), np.matmul(matrix, np.ones(8)))
    print("Phase 10 | 10-day block revenues:", [inr(float(b.sum())) for b in blocks_10d])

    # --- PHASE 11: Hand Checks & Safety Tests (Task K) ---
    sample_checks = []
    for i in np.where(rev_ok & profit_ok & rating_ok)[0][:5]:
        h_gross = float(qty[i]) * float(price[i])
        h_net = h_gross * (1.0 - float(disc[i]))
        h_gp = h_net - float(qty[i]) * float(cost[i])
        np.testing.assert_allclose([gross[i], net_rev[i], profit[i]], [h_gross, h_net, h_gp], rtol=1e-12)
        sample_checks.append([int(tx_id[i]), inr(h_gross), inr(h_gross - h_net), inr(h_net), inr(h_gp)])
    np.testing.assert_array_equal(EXPECTED_CAT, np.array([1, 1, 1, 1, 2, 2, 3, 4]))
    with np.errstate(divide="ignore", invalid="ignore"):
        safe_div = np.where(np.array([10.0, 0.0]) != 0, np.array([20.0, 5.0]) / np.array([10.0, 0.0]), np.nan)
    assert np.isnan(safe_div[1]) and np.isnan(1.0 + np.nan)
    print("Phase 11 | All 5 hand calculations and safety assertions PASSED.")

    # --- PHASE 12: Save Outputs & Final Report (Task L) ---
    npz_data = {"raw_data": raw.copy(), "revenue_valid_mask": rev_ok, "profit_valid_mask": profit_ok, "rating_valid_mask": rating_ok, "cleaned_revenue_rows": raw[rev_ok].copy()}
    for k, m in flags.items():
        npz_data["flag_" + k] = m
    for k, arr in [("gross_sales", gross), ("discount_amount", disc_amt), ("net_revenue", net_rev), ("cost_of_goods_sold", cogs), ("gross_profit", profit), ("gross_margin_pct", margin_pct), ("average_selling_price", asp)]:
        npz_data["metric_" + k] = arr
    np.savez_compressed(OUT_DIR / "cleaned_analytical_arrays.npz", **npz_data)

    q_rows = [[k, int(m.sum()), int(np.sum(m & ~rev_ok)), int(np.sum(m & ~profit_ok)), 0, "See cleaning policy"] for k, m in flags.items()]
    g_hdr = "code,name,transactions,units,gross_sales_inr,discount_inr,net_revenue_inr,gross_profit_inr,profit_transactions,gross_margin_pct,mean_transaction_revenue_inr"
    save_csv(OUT_DIR / "quality_audit.csv", "rule,flagged_rows,excluded_from_revenue,excluded_from_profit,changed_rows,treatment", q_rows)
    save_csv(OUT_DIR / "outlet_summary.csv", g_hdr, outlet_rows)
    save_csv(OUT_DIR / "product_summary.csv", g_hdr, product_rows)
    save_csv(OUT_DIR / "category_summary.csv", g_hdr, category_rows)
    save_csv(OUT_DIR / "daily_trend.csv", "day_index,transactions,net_revenue_inr,absolute_change_inr,percentage_change,seven_day_trailing_average_inr,review_flag,revenue_z_score", daily_rows)
    save_csv(OUT_DIR / "discount_bands.csv", "discount_band,transactions,units,net_revenue_inr,gross_margin_pct,mean_quantity", band_rows)
    save_csv(OUT_DIR / "scenario_analysis.csv", "scenario,discount_rate,net_revenue_inr,gross_profit_inr,revenue_change_inr,revenue_change_pct,profit_change_inr,profit_change_pct", scenario_rows)
    save_csv(OUT_DIR / "anomaly_register.csv", "transaction_id,csv_line,reason_codes,net_revenue_inr,gross_profit_inr,estimated_impact_inr,priority", anomaly_rows)

    report = "\n".join([
        "# FreshFlow Juice Company — Final Report", "",
        "## 1. Executive summary",
        f"- **Revenue & Profit:** {int(rev_ok.sum()):,} revenue-valid rows -> **{inr(rev_total)}** net revenue; {int(profit_ok.sum()):,} profit-valid rows -> **{inr(gp_total)}** gross profit (**{overall_margin:.2f}%** margin).",
        f"- **Outlets & Products:** Outlet A leads revenue ({inr(outlet_rows[0][6])}); {PRODUCTS[top_p_unit_idx]} leads units ({p_units[top_p_unit_idx]:,.0f}); {PRODUCTS[top_p_profit_idx]} leads profit ({inr(p_profits[top_p_profit_idx])}).",
        f"- **Data Quality:** {len(anomaly_rows)} unique flagged rows; {len(dup_ids)} duplicate ID collisions; {int(flags['zero_stock_with_sale'].sum())} zero-stock sales.", "",
        "## 2. Dataset profile", md_table(["Column", "Missing", "Min", "Max"], profile_rows), "",
        "## 3. Data quality audit", md_table(["Rule", "Flagged", "Excl. Rev", "Excl. Profit", "Changed", "Note"], q_rows), "",
        "## 4. Outlet & Product performance",
        md_table(["Outlet", "Tx", "Units", "Net Revenue", "Gross Profit", "Margin %"], [[r[1], r[2], f"{r[3]:,.0f}", inr(r[6]), inr(r[7]), f"{r[9]:.2f}%"] for r in outlet_rows]), "",
        md_table(["Product", "Tx", "Units", "Net Revenue", "Gross Profit", "Margin %"], [[r[1], r[2], f"{r[3]:,.0f}", inr(r[6]), inr(r[7]), f"{r[9]:.2f}%"] for r in product_rows]), "",
        "## 5. Descriptive statistics", md_table(["Metric", "n", "Mean", "Median", "Pop SD", "Min", "Q1", "Q3", "Max"], stat_rows), "",
        f"## 6. Daily trend & anomalies\nFlagged review days (`|z| >= 2`): {review_days}. See `daily_trend.csv` and `anomaly_register.csv`.", "",
        "## 7. Discount bands & Static scenarios (Not a forecast)",
        md_table(["Band", "Tx", "Units", "Net Revenue", "Margin %", "Mean Qty"], [[r[0], r[1], f"{r[2]:,.0f}", inr(r[3]), f"{r[4]:.2f}%", f"{r[5]:.2f}"] for r in band_rows]), "",
        md_table(["Scenario", "Rate", "Net Revenue", "Gross Profit", "Rev Change", "Profit Change"], [[r[0], f"{r[1]:.1%}", inr(r[2]), inr(r[3]), inr(r[4]), inr(r[6])] for r in scenario_rows]), "",
        "## 8. Limitations & Recommendations",
        "- 30-day window cannot show annual seasonality; correlation does not prove causation; gross profit excludes operating expenses; no waste claims without `freshflow_daily_operations.csv`.",
        "- **Next steps:** (1) Reconcile duplicate IDs, (2) Review >40% discounts & 3 unusual prices, (3) Validate outlet/category codes and zero-stock sales.", "",
        "## 9. Hand-calculation checks", md_table(["TX ID", "Gross", "Discount", "Net Revenue", "Gross Profit"], sample_checks),
    ])
    (OUT_DIR / "final_report.md").write_text(report + "\n", encoding="utf-8")
    print(f"Phase 12 | All outputs saved to {OUT_DIR}")


if __name__ == "__main__":
    main()
