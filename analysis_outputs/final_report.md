# FreshFlow Juice Company — Final Report

## 1. Executive summary
- **Revenue & Profit:** 4,972 revenue-valid rows -> **INR 2,156,048.65** net revenue; 4,966 profit-valid rows -> **INR 1,094,496.23** gross profit (**50.81%** margin).
- **Outlets & Products:** Outlet A leads revenue (INR 792,483.89); Orange Juice leads units (3,816); Mango Juice leads profit (INR 192,740.29).
- **Data Quality:** 176 unique flagged rows; 5 duplicate ID collisions; 5 zero-stock sales.

## 2. Dataset profile
| Column | Missing | Min | Max |
|---|---|---|---|
| transaction_id | 0 | 100001 | 105000 |
| day_index | 0 | 1 | 30 |
| outlet_id | 0 | 0 | 9 |
| product_code | 0 | 1 | 8 |
| category_code | 0 | 1 | 4 |
| quantity | 0 | -3 | 8 |
| unit_price | 4 | -79.48 | 224.77 |
| unit_cost | 4 | -24.32 | 112.74 |
| discount_rate | 0 | 0 | 1.19 |
| stock_before_units | 0 | 0 | 120 |
| payment_code | 0 | 1 | 4 |
| customer_rating | 20 | 0 | 7 |

## 3. Data quality audit
| Rule | Flagged | Excl. Rev | Excl. Profit | Changed | Note |
|---|---|---|---|---|---|
| missing_unit_price | 4 | 4 | 4 | 0 | See cleaning policy |
| missing_unit_cost | 4 | 0 | 4 | 0 | See cleaning policy |
| missing_customer_rating | 20 | 0 | 0 | 0 | See cleaning policy |
| invalid_transaction_id | 0 | 0 | 0 | 0 | See cleaning policy |
| duplicate_transaction_id | 10 | 10 | 10 | 0 | See cleaning policy |
| invalid_day_index | 0 | 0 | 0 | 0 | See cleaning policy |
| unknown_outlet_code | 2 | 2 | 2 | 0 | See cleaning policy |
| unknown_product_code | 0 | 0 | 0 | 0 | See cleaning policy |
| unknown_category_code | 0 | 0 | 0 | 0 | See cleaning policy |
| category_mapping_mismatch | 4 | 4 | 4 | 0 | See cleaning policy |
| unknown_payment_code | 0 | 0 | 0 | 0 | See cleaning policy |
| invalid_quantity | 4 | 4 | 4 | 0 | See cleaning policy |
| invalid_unit_price | 2 | 2 | 2 | 0 | See cleaning policy |
| negative_unit_cost | 2 | 0 | 2 | 0 | See cleaning policy |
| impossible_discount | 2 | 2 | 2 | 0 | See cleaning policy |
| negative_stock | 0 | 0 | 0 | 0 | See cleaning policy |
| invalid_customer_rating | 3 | 0 | 0 | 0 | See cleaning policy |
| zero_stock_with_sale | 5 | 0 | 0 | 0 | See cleaning policy |
| high_price_review | 3 | 0 | 0 | 0 | See cleaning policy |
| high_discount_review | 5 | 0 | 0 | 0 | See cleaning policy |

## 4. Outlet & Product performance
| Outlet | Tx | Units | Net Revenue | Gross Profit | Margin % |
|---|---|---|---|---|---|
| Outlet A | 1861 | 8,285 | INR 792,483.89 | INR 403,456.01 | 50.94% |
| Outlet B | 1706 | 7,726 | INR 764,868.82 | INR 387,868.60 | 50.77% |
| Outlet C | 1405 | 6,404 | INR 598,695.94 | INR 303,171.62 | 50.70% |

| Product | Tx | Units | Net Revenue | Gross Profit | Margin % |
|---|---|---|---|---|---|
| Orange Juice | 848 | 3,816 | INR 306,061.62 | INR 161,439.87 | 52.75% |
| Mango Juice | 769 | 3,505 | INR 379,468.27 | INR 192,740.29 | 50.98% |
| Apple Juice | 584 | 2,705 | INR 268,188.16 | INR 139,426.86 | 52.06% |
| Watermelon Juice | 623 | 2,726 | INR 208,181.30 | INR 115,640.57 | 55.55% |
| Banana Smoothie | 590 | 2,628 | INR 357,032.19 | INR 166,852.69 | 46.73% |
| Mixed Fruit Smoothie | 514 | 2,356 | INR 379,847.93 | INR 165,941.15 | 43.70% |
| Lemonade | 610 | 2,750 | INR 136,767.91 | INR 83,250.24 | 60.97% |
| Iced Tea | 434 | 1,929 | INR 120,501.27 | INR 69,204.56 | 57.43% |

## 5. Descriptive statistics
| Metric | n | Mean | Median | Pop SD | Min | Q1 | Q3 | Max |
|---|---|---|---|---|---|---|---|---|
| Net revenue (INR) | 4972 | 433.64 | 382.05 | 285.36 | 35.91 | 209.88 | 596.90 | 1599.19 |
| Gross profit (INR) | 4966 | 220.40 | 202.35 | 137.57 | -21.83 | 110.23 | 304.71 | 889.70 |
| Quantity | 4972 | 4.51 | 5.00 | 2.30 | 1.00 | 2.00 | 7.00 | 8.00 |
| Rating (1-5) | 4949 | 3.84 | 4.00 | 1.06 | 1.00 | 3.00 | 5.00 | 5.00 |

## 6. Daily trend & anomalies
Flagged review days (`|z| >= 2`): [3]. See `daily_trend.csv` and `anomaly_register.csv`.

## 7. Discount bands & Static scenarios (Not a forecast)
| Band | Tx | Units | Net Revenue | Margin % | Mean Qty |
|---|---|---|---|---|---|
| 0% | 859 | 3,832 | INR 404,719.15 | 56.24% | 4.46 |
| >0-10% | 2171 | 9,858 | INR 986,287.69 | 52.13% | 4.54 |
| >10-25% | 1937 | 8,697 | INR 763,897.13 | 46.30% | 4.49 |
| >25-50% | 1 | 5 | INR 212.90 | 36.47% | 5.00 |
| >50-100% | 4 | 23 | INR 931.78 | 1.93% | 5.75 |

| Scenario | Rate | Net Revenue | Gross Profit | Rev Change | Profit Change |
|---|---|---|---|---|---|
| Actual observed discount | 10.5% | INR 2,156,048.65 | INR 1,094,496.23 | INR 0.00 | INR 0.00 |
| Flat 5% | 5.0% | INR 2,289,003.74 | INR 1,227,285.35 | INR 132,955.09 | INR 132,789.12 |
| Flat 10% | 10.0% | INR 2,168,529.86 | INR 1,106,930.49 | INR 12,481.21 | INR 12,434.26 |
| Flat 20% | 20.0% | INR 1,927,582.10 | INR 866,220.77 | INR -228,466.56 | INR -228,275.46 |

## 8. Limitations & Recommendations
- 30-day window cannot show annual seasonality; correlation does not prove causation; gross profit excludes operating expenses; no waste claims without `freshflow_daily_operations.csv`.
- **Next steps:** (1) Reconcile duplicate IDs, (2) Review >40% discounts & 3 unusual prices, (3) Validate outlet/category codes and zero-stock sales.

## 9. Hand-calculation checks
| TX ID | Gross | Discount | Net Revenue | Gross Profit |
|---|---|---|---|---|
| 100001 | INR 444.85 | INR 44.49 | INR 400.37 | INR 216.72 |
| 100002 | INR 527.52 | INR 0.00 | INR 527.52 | INR 313.67 |
| 100003 | INR 147.40 | INR 14.74 | INR 132.66 | INR 62.24 |
| 100004 | INR 478.31 | INR 47.83 | INR 430.48 | INR 250.44 |
| 100005 | INR 527.55 | INR 52.75 | INR 474.79 | INR 211.78 |
