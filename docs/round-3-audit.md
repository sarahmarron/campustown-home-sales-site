# College-town home sales · final design audit

This checklist applies to the Round 3 branch. Checked items were verified in the source, browser or repository. Open boxes are personal, deployment or manual checks.

## Numerical rules

- [x] Read the original CSV. All 35,442 listing IDs are unique. Shared addresses remain separate and ZIP, FIPS and parcel identifiers stay text.
- [x] Include both price endpoints. The $10,000–$5,000,000 window retains 35,371 sales. Q2 and the unrestricted Q3 ranking use every sale. Q9 uses dated sales at all prices.
- [x] Combine city and state, use university for campus, and derive month and year from sale date.
- [x] Subtract listing from contract date. Both dates are present on 28,028 in-scope rows. Same-day contracts count as zero.
- [x] Compare unrounded values, retain ties, use medians unless specified, and format prices in whole dollars. Percentage and day labels use one decimal. Distance uses two.
- [x] Confirmed all 87 rows in Q1–Q6 and 180 chart rows across three Q7–Q10 configurations against independent pandas calculations. Compared the answers and plotted labels with merged Round 2.

## Questions and insights

Each question has a written answer and chart. Q1–Q6 remain independent of filters.

- [x] Q1 · Davis, CA had the highest median at $889,000.
- [x] Q2 · Athens, GA had a 32.8% gap. The all-price mean was $491,377 and median was $370,000. The explanation identifies the $81,510,000 outlier.
- [x] Q3 · Athens fell from 9 to 11. Madison rose from 10 to 9 and State College from 11 to 10.
- [x] Q4 · Illinois led at +7.6%. UC Davis fell 1.7% and UNC Chapel Hill fell 4.6%.
- [x] Q5 · Georgia was slowest at 27 days. Illinois, Michigan, Virginia and Wisconsin–Madison tied at 7 days.
- [x] Q6 · Illinois led at 1.9% and Purdue was lowest at 0.6%. Both totals use the same 34,683 sales with positive tax strictly below 10% of price.
- [x] Q7 · Exact bedroom counts, every city’s median and count, including cities with no matches.
- [x] Q8 · Inclusive, free-entry bounds, both dates required, all ties and city counts.
- [x] Q9 · All twelve months, including zeros, with peak months identified.
- [x] Q10 · Campus, inclusive budget and minimum bedrooms, count and median straight-line miles. The price ceiling still applies to an $8 million budget.
- [x] P1 · The Athens table and discussion compare means and medians before and after filtering. The scoped mean is $455,639 and the median remains $370,000.
- [ ] P2 · The author still needs to write 150–300 words about the coding-agent experience, a specific example, comparison with pandas or SQL in Jupyter and a preference.

| Question | Default | Alternate A | Alternate B |
|---|---|---|---|
| Q7 | 3 beds · Champaign $215,000 | 4 beds · Urbana $270,000 | 1 bed · Urbana $82,500 |
| Q8 | $200,000–$400,000 · Champaign, Madison and Savoy 6 days | Exactly $400,000 · Iowa City 5 days | $400,000–$600,000 · Ann Arbor, Madison and State College 7 days |
| Q9 | Champaign 2025 · June 86 | Champaign 2024 · August 97 | Davis 2024 · May 42 |
| Q10 | Purdue, $400,000, 2+ beds · 3,522 sales, 3.70 mi | Purdue, $8 million, 2+ beds · 4,595 sales, 3.80 mi | UC Davis, $8 million, 3+ beds · 894 sales, 2.00 mi |

## Required features

- [x] 1. City, year, exact bedrooms and price filters update count, median, chart and table.
- [x] 2. Selectable map markers use median city coordinates. The City menu provides equivalent keyboard access.
- [x] 3. Minimum and maximum distance sliders synchronize with numeric inputs.
- [x] 4. Basement options include Any, Yes, No and Unknown. Blanks remain unknown.
- [x] 5. URL parameters restore filters, comparison choices, question settings and theme.
- [x] 6. Side-by-side city panels show median price and sales.
- [x] 7. All three sortable columns use directional SVG icons and accessible sort states.
- [x] 8. Responsive layout checked from 320 to 1440 CSS pixels.
- [x] 9. Both themes tested with charts, controls and map tiles.
- [x] 10. Methods and citation are included. Charts include bars, dot plots and a distance histogram.

## Design and polish

- [x] 1. Locally hosted open-source DM Sans and Source Serif 4 distinguish headings, labels and values.
- [x] 2. Both palettes emphasize leading or tied results. Automated contrast and accessibility scans reported no violations at 320 and 1440 pixels in either theme.
- [x] 3. Checked overflow at 320, 390, 650, 651, 768, 960, 961, 1160 and 1440 pixels.
- [x] 4. Keyboard focus, arrow-key chart navigation, Escape dismissal, hover states and sort indicators checked.
- [x] 5. Chart titles, labeled scales, units and values are visible. All ten tooltips were tested at phone width in both themes.
- [x] 6. Descriptive tab title, loading notice, retry after a simulated failed CSV request, map fallback, invalid ranges and no-results guidance are included.
- [x] 7. Three separate design commits follow the functional Part 2 version.
- [ ] A physical phone and screen reader walkthrough remains recommended. Automated browser checks cannot establish full accessibility or predict design scores.

## Repository and submission

- [x] Public GitHub repository, correct About link and working public Pages site verified before the Round 3 merge. The local preview also loaded real OpenStreetMap tiles.
- [x] Visitor README includes the live URL, business questions, tools and agent. The original datasets and Pages workflow are unchanged.
- [ ] After the final authorized merge, verify the new title, P2, charts and map on the public URL in a signed-out browser.
- [ ] Submit the repository, site, exact agent/model name and session links in Canvas. Use the local designation for local sessions. Check sharing permissions for cloud sessions.
- [ ] Keep main unchanged after the assignment deadline until grades are released.
