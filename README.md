# What homes sell for near campus

[Explore the Campus Housing Report](https://sarahmarron.github.io/campustown-home-sales-site/)

Which college towns have the highest prices? Where do homes go under contract fastest? How close to campus can you live on a given budget?

Choose a city from the map or the City menu. Refine the results by sale year, bedroom count, price, basement status and distance. Copy the page address to share your selections. Compare two cities side by side in **Compare cities**.

- **Q1–Q6** compare prices, rankings, annual changes, time to contract and property taxes across markets. They stay fixed when you filter.
- **Q7–Q10** have independent controls for bedroom count, price range, monthly sales and distance to campus.
- **Insights** examines how extreme prices affect the mean and median in Athens, Georgia.

Use Tab to reach a chart, Up and Down to move through its rows and Escape to dismiss a tooltip. The City menu provides keyboard access to the same locations as the map.

## Data and methods

[College-town home sales dataset](data/college_town_home_sales.csv), version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

The report counts individual sales, including sales with shared addresses. The usual price window is $10,000 through $5 million inclusive. Q2, the unrestricted Q3 ranking and Q9 cover all prices. Days on market require both listing and contract dates. See the [data notes](docs/data_description_sheet.md) and [report methodology](https://sarahmarron.github.io/campustown-home-sales-site/#methods).

## Development

Built with OpenAI Codex, HTML, CSS and JavaScript. Papa Parse reads the CSV in the browser. Leaflet displays median city coordinates over OpenStreetMap tiles. DM Sans and Source Serif 4 are hosted locally. GitHub Pages publishes the repository directly without a build step.

[Independent pandas calculations](scripts/verify.py) cross-check the browser results. The [final design audit](docs/round-3-audit.md) records tested settings, results and remaining checks.
