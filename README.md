# FreshFlow Juice Company — NumPy Data Analysis

A compact, student-friendly NumPy script covering all **12 phases** of the assignment using **NumPy only** (no Pandas).

## Run

```powershell
.\.venv\Scripts\python.exe Fresh_Flow\fresh_flow.py
```

Outputs are saved in `Fresh_Flow/analysis_outputs/`.

## The 12 Phases Inside `fresh_flow.py`

1. **Phase 1 — Load & Inspect:** List vs NumPy array, array builders (`arange`, `linspace`, `zeros`, `ones`, `full`, `eye`), `np.loadtxt()` on a clean demo, `np.genfromtxt()` on `freshflow_sales.csv` (`(5000, 12)`), and column profile.
2. **Phase 2 — Select & Filter:** Indexing, slicing, fancy indexing, Boolean masks (`&`, `|`, `~`), `np.nonzero()`, `np.where()`, and `np.select()` for discount bands.
3. **Phase 3 — Clean & Validate:** Keeps `raw` unchanged (`work = raw.copy()`), detects `NaN`/duplicates/bad codes/category mismatches/unusual product prices, and separates `rev_ok` (4,972), `profit_ok` (4,966), and `rating_ok` (4,949).
4. **Phase 4 — Calculate Metrics:** Gross sales, discount, net revenue, COGS, gross profit, margin %, and average selling price with zero-denominator guards + ufuncs.
5. **Phase 5 — Descriptive Statistics:** Mean, median, population/sample SD, variance, `ptp`, quartiles, `histogram`, and weighted `np.average()`.
6. **Phase 6 — Compare Groups & Matrix:** Outlet/product/category summaries, `bincount`, `argsort`/`argmax`/`argmin`, and a `(3, 8)` Outlet × Product matrix (`axis=0`, `axis=1`, `.T`, `reshape`, `ravel`, `flatten`, `expand_dims`, `squeeze`).
7. **Phase 7 — Daily Time Trend:** 30-day revenue series (`datetime64`, `diff`, `cumsum`, `cumprod`, 7-day moving average, `|z| >= 2` review flag).
8. **Phase 8 — Anomalies:** IQR + quality flags combined into `anomaly_register.csv` (176 unique flagged rows).
9. **Phase 9 — Discount Bands & Scenarios:** Band comparison, `corrcoef`/`cov`, broadcasting `(N, 1) * (1, 3)` for static 5%/10%/20% scenarios, `isclose`, and `default_rng`.
10. **Phase 10 — Combine & Split:** `split`, `array_split`, `concatenate`, `stack`, `vstack`, `hstack`, and `matmul` (`@`).
11. **Phase 11 — Validation Tests:** 5 hand-calculated row checks with `assert_allclose()`, `assert_array_equal()`, and `errstate` zero-denominator guard.
12. **Phase 12 — Save Deliverables:** Exports all CSVs, `cleaned_analytical_arrays.npz`, and `final_report.md`.
