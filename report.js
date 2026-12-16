const el = (id) => document.getElementById(id);
const fmt = (v, n = 0) =>
  v == null
    ? "—"
    : v.toLocaleString("en-US", {
        minimumFractionDigits: n,
        maximumFractionDigits: n,
      });
const money = (v) => (v == null ? "—" : "$" + fmt(v)),
  pct = (v) => fmt(v, 1) + "%",
  days = (v) => (v == null ? "—" : fmt(v, 1) + " days");
const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
const mean = (rows) => sum(rows, "price") / rows.length;
function median(rows, k = "price") {
  const a = rows
    .map((r) => r[k])
    .filter((x) => x != null)
    .sort((a, b) => a - b);
  return a.length
    ? (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2
    : null;
}
const query = new URLSearchParams(location.search);
function theme(dark) {
  document.body.classList.toggle("dark", dark);
  el("theme").textContent = dark ? "Light mode" : "Dark mode";
}
theme(query.get("mode") === "dark");
el("theme").onclick = () => {
  theme(!document.body.classList.contains("dark"));
  if (el("city")) save();
};
function save() {
  const p = new URLSearchParams();
  document
    .querySelectorAll("select,input:not([type=range])")
    .forEach((x) => p.set(x.id, x.value));
  if (document.body.classList.contains("dark")) p.set("mode", "dark");
  history.replaceState(null, "", "?" + p + location.hash);
}
window.addEventListener("DOMContentLoaded", async () => {
  try {
    const response = await fetch("data/college_town_home_sales.csv");
    if (!response.ok) throw Error(response.status);
    const raw = Papa.parse(await response.text(), {
      header: true,
      skipEmptyLines: true,
    });
    if (raw.errors.length) throw Error(raw.errors[0].message);
    if (!raw.data.length || !raw.meta.fields.includes("listing_id"))
      throw Error("Missing sales data");
    build(
      raw.data.map((r) => ({
        city: r.city + ", " + r.state,
        campus: r.university,
        price: +r.sale_price,
        tax: +r.tax_annual_amount,
        year: r.sale_date.slice(0, 4),
        month: +r.sale_date.slice(5, 7),
        beds: +r.beds,
        distance: +r.miles_to_campus,
        base:
          r.has_basement === "" ? "Unknown" : +r.has_basement ? "Yes" : "No",
        lat: +r.latitude,
        lon: +r.longitude,
        dom:
          r.contract_date && r.list_date
            ? (Date.parse(r.contract_date) - Date.parse(r.list_date)) / 86400000
            : null,
      })),
    );
  } catch (e) {
    console.error(e);
    el("report").innerHTML =
      '<div class="notice" role="alert"><p>We couldn’t load the sales report. Check your connection and try again. The data download is available under Data and methods.</p><button id="retry">Reload report</button></div>';
    el("retry").onclick = () => location.reload();
  }
});
const section = (id, title, body) =>
  '<section class="chart-wrap" tabindex="-1" id="' +
  id +
  '"><h2>' +
  title.replace(/^(Q\d+) · /, '<span class="number">$1</span>') +
  "</h2>" +
  body +
  "</section>";
const controls = (html) => '<div class="controls">' + html + "</div>";
const select = (id, label, list, initial) =>
  `<label>${label}<select id="${id}">${list.map((v) => `<option ${v == initial ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
const input = (id, label, v, attrs = 'type="number" min="0" step="any"') =>
  `<label>${label}<input id="${id}" value="${v}" ${attrs}></label>`;
const val = (id) => el(id).value,
  num = (id) => el(id).valueAsNumber;
const empty =
  "No matching sales. Try a different bedroom count or a wider price range.";
function invalidRange(low, high, label) {
  if (!Number.isFinite(num(low)) || !Number.isFinite(num(high)))
    return "Enter both " + label + " limits.";
  if (num(low) > num(high))
    return "The minimum " + label + " cannot exceed the maximum.";
  return "";
}
const answer = (s) => '<p class="answer">' + s + "</p>";
function metrics(first, second, city = "") {
  const card = ([value, label]) =>
    `<span class="metric"><strong>${value}</strong> ${label}</span>`;
  const name = city ? `<span class="city-name">${city}</span>` : "";
  return `<p class="answer metrics">${name}${card(first)}<span class="sr-only"> · </span>${card(second)}</p>`;
}
const descending = (a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity);
function leaders(rows, format, low = false) {
  const sorted = rows.filter((r) => r.v != null).sort(descending);
  const target = sorted.at(low ? -1 : 0)?.v;
  return (
    sorted
      .filter((r) => r.v === target)
      .map((r) => {
        r.hit = true;
        return r.name + " (" + format(r.v) + ")";
      })
      .join(", ") || empty
  );
}
function chart(
  rows,
  format,
  title,
  category = "City",
  metric = "Median price",
  type = "bar",
) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.v)));
  const signed = type === "signed";
  const ticks = !rows.some((r) => r.v != null)
    ? []
    : signed
      ? [format(-max), "0", format(max)]
      : ["0", format(max)];
  const axis = `<div class="axis"><span>${category}</span><span class="scale">${ticks.map((t) => "<span>" + t + "</span>").join("")}</span><span>${metric}</span></div>`;
  return (
    `<h3>${title}</h3>${axis}<div class="chart ${type}-chart" role="group" aria-label="${title}">` +
    rows
      .map((r, index) => {
        const width = (100 * Math.abs(r.v)) / max;
        const style =
          type === "dot"
            ? "left:" + width + "%"
            : type === "signed"
              ? "left:" +
                (r.v < 0 ? 50 - width / 2 : 50) +
                "%;width:" +
                width / 2 +
                "%"
              : "width:" + width + "%";
        return `<div tabindex="${index === 0 ? 0 : -1}" class="bar-row ${r.hit ? "hit" : ""}"><span>${r.name}</span><div class="track">${r.v == null ? "" : `<div class="bar ${type}" style="${style}"></div>`}</div><span class="amount">${r.label ?? format(r.v)}</span></div>`;
      })
      .join("") +
    "</div>"
  );
}
function build(all) {
  const valid = all.filter((r) => r.price >= 10000 && r.price <= 5000000);
  const unique = (k) =>
    [...new Set(all.map((r) => r[k]))]
      .filter((x) => x !== "")
      .sort((a, b) => (typeof a === "number" ? a - b : a.localeCompare(b)));
  const cities = unique("city"),
    campuses = unique("campus"),
    years = unique("year"),
    beds = unique("beds");
  function group(rows, k = "city", metric = median) {
    const groups = Object.groupBy(rows, (r) => r[k]);
    return (k === "city" ? cities : campuses).map((name) => {
      const sales = groups[name] || [];
      return { name, v: sales.length ? metric(sales) : null, n: sales.length };
    });
  }
  const prices = group(valid).sort(descending);
  const gaps = group(
    all,
    "city",
    (a) => ((mean(a) - median(a)) * 100) / median(a),
  ).sort(descending);
  for (const r of gaps) {
    const a = all.filter((x) => x.city === r.name);
    r.label = money(mean(a)) + " / " + money(median(a)) + " · " + pct(r.v);
  }
  const top = gaps[0].name,
    before = all.filter((r) => r.city === top),
    after = valid.filter((r) => r.city === top);
  const ranks = (rows) => group(rows, "city", mean).sort(descending);
  const scoped = ranks(valid),
    full = ranks(all);
  const rank = (a, name) =>
    a.findIndex((x) => x.v === a.find((y) => y.name === name).v) + 1;
  const moves = full.map(({ name }) => {
    const a = rank(full, name),
      b = rank(scoped, name),
      v = a - b;
    return {
      name,
      v,
      hit: !!v,
      label:
        a +
        " → " +
        b +
        " · " +
        (v ? (v > 0 ? "up " : "down ") + Math.abs(v) : "unchanged"),
    };
  });
  const changes = group(valid, "campus", (a) => {
    const annual = (y) => median(a.filter((r) => r.year === y));
    return (100 * (annual("2025") - annual("2024"))) / annual("2024");
  }).sort(descending);
  changes.forEach((r) => {
    if (r.v < 0) r.hit = true;
  });
  const speed = group(
    valid.filter((r) => r.dom != null),
    "campus",
    (a) => median(a, "dom"),
  ).sort(descending);
  const tax = group(
    valid.filter((r) => r.tax > 0 && r.tax * 10 < r.price),
    "campus",
    (a) => (100 * sum(a, "tax")) / sum(a, "price"),
  ).sort(descending);
  const range =
    'min="0" max="' + Math.max(...all.map((r) => r.distance)) + '" step="0.1"';
  const any = (id, label, list) => select(id, label, ["Any", ...list]);
  const live = (id) => '<div id="' + id + '"></div>';
  el("report").innerHTML =
    section(
      "explore",
      "Explore sales",
      '<p>Select a marker or choose a city below. These filters affect only Explore sales. Copy the page address to share your settings. <span id="map-note" role="status"></span></p><div id="map" role="region" aria-label="City sales map"></div>' +
        controls(
          any("city", "City", cities) +
            any("year", "Sale year", years) +
            any("beds", "Exact bedrooms", beds) +
            any("base", "Basement", ["Yes", "No", "Unknown"]) +
            input("min", "Minimum $", 10000) +
            input("max", "Maximum $", 5000000) +
            ["from", "to"]
              .map((id, i) => {
                const v = i ? Math.max(...all.map((r) => r.distance)) : 0;
                return (
                  input(
                    id,
                    (i ? "Maximum" : "Minimum") + " miles",
                    v,
                    'type="number" ' + range,
                  ) +
                  input(
                    id + "Slide",
                    (i ? "Maximum" : "Minimum") + " miles slider",
                    v,
                    'type="range" ' + range,
                  )
                );
              })
              .join("") +
            '<button id="reset">Reset filters</button>',
        ) +
        live("results"),
    ) +
    section(
      "compare",
      "Compare cities · all years",
      '<div class="compare">' +
        ["left", "right"]
          .map(
            (id, i) =>
              "<div>" +
              select(id, "City " + (i + 1), cities, cities[i]) +
              live(id + "Stats") +
              "</div>",
          )
          .join("") +
        "</div>",
    ) +
    section(
      "q1",
      "Q1 · Where are prices highest?",
      answer("Highest median — " + leaders(prices, money)) +
        chart(prices, money, "Median sale price by city ($)"),
    ) +
    section(
      "q2",
      "Q2 · Where does the mean exceed the median most?",
      answer(leaders(gaps, pct)) +
        "<p>A sale of " +
        money(Math.max(...before.map((r) => r.price))) +
        " pulls the mean upward. The median depends on the middle sales and barely responds to the size of that outlier.</p>" +
        chart(
          gaps,
          pct,
          "Mean above median · all sales (mean / median · gap)",
          "City",
          "Gap (%)",
          "dot",
        ),
    ) +
    section(
      "q3",
      "Q3 · How does the price rule change rankings?",
      answer(
        moves
          .filter((r) => r.hit)
          .map((r) => r.name + " " + r.label)
          .join("; "),
      ) +
        chart(
          moves,
          String,
          "Mean price rank by city · all → in scope (1 is highest, gains right)",
          "City",
          "Rank change",
          "signed",
        ),
    ) +
    section(
      "q4",
      "Q4 · How did campus prices change?",
      answer(
        "Largest increase — " +
          leaders(changes, pct) +
          ". Declines — " +
          changes
            .filter((r) => r.v < 0)
            .map((r) => r.name + " " + pct(r.v))
            .join(", "),
      ) +
        chart(
          changes,
          pct,
          "Median price change by campus · 2024 to 2025 (%)",
          "Campus",
          "Change (%)",
          "signed",
        ),
    ) +
    section(
      "q5",
      "Q5 · Where do homes go under contract fastest?",
      answer(
        "Fastest — " +
          leaders(speed, days, true) +
          ". Slowest — " +
          leaders(speed, days),
      ) +
        chart(
          speed,
          days,
          "Median days on market by campus",
          "Campus",
          "Median days",
          "dot",
        ),
    ) +
    section(
      "q6",
      "Q6 · How do annual taxes compare?",
      answer(
        "Highest — " +
          leaders(tax, pct) +
          ". Lowest — " +
          leaders(tax, pct, true),
      ) +
        chart(
          tax,
          pct,
          "Total annual tax / total sale price by campus (%)",
          "Campus",
          "Tax share (%)",
        ),
    ) +
    section(
      "q7",
      "Q7 · Lowest median by bedroom count",
      controls(
        input("exact", "Exact bedrooms", 3, 'type="number" min="0" step="1"'),
      ) + live("seven"),
    ) +
    section(
      "q8",
      "Q8 · Fastest market within a price range",
      controls(
        input("floor", "Minimum $", 200000) + input("cap", "Maximum $", 400000),
      ) + live("eight"),
    ) +
    section(
      "q9",
      "Q9 · When did sales peak?",
      controls(
        select("town", "City", cities, "Champaign, IL") +
          select("period", "Year", years, 2025),
      ) + live("nine"),
    ) +
    section(
      "q10",
      "Q10 · How close can buyers live to campus?",
      controls(
        select("area", "Campus", campuses) +
          input("budget", "Budget $", 400000) +
          input(
            "minimum",
            "Minimum bedrooms",
            2,
            'type="number" min="0" step="1"',
          ),
      ) + live("ten"),
    ) +
    section("insights", "Insights", insight(top, before, after));
  const fields = [...document.querySelectorAll("select,input")];
  const defaults = fields.map((x) => x.value);
  fields.forEach((x) => {
    if (query.has(x.id) && !x.id.endsWith("Slide")) {
      x.value = query.get(x.id);
      if (x.selectedIndex === -1) x.selectedIndex = 0;
    }
  });
  let sort = "n",
    dir = -1;
  // Announce just the summary, without reading every chart row on each edit.
  const status = document.createElement("span");
  status.className = "sr-only";
  status.setAttribute("role", "status");
  document.body.append(status);
  const markers = {};
  function explore() {
    for (const id of ["from", "to"]) el(id + "Slide").value = val(id);
    const rows = valid.filter(
      (r) =>
        ["city", "year", "beds", "base"].every(
          (k) => val(k) === "Any" || val(k) == r[k],
        ) &&
        r.price >= num("min") &&
        r.price <= num("max") &&
        r.distance >= num("from") &&
        r.distance <= num("to"),
    );
    for (const [name, m] of Object.entries(markers)) {
      const selected = name === val("city");
      m.setStyle({
        fillColor: selected ? "var(--mark)" : "var(--marker)",
        weight: selected ? 3 : 2,
      }).setRadius(selected ? 10 : 7);
      if (selected) m.bringToFront();
    }
    const problem =
      invalidRange("min", "max", "price") ||
      invalidRange("from", "to", "distance");
    if (problem) {
      el("results").innerHTML = answer(problem);
      return;
    }
    const data = group(rows).filter((r) => r.n);
    data.sort(
      (a, b) =>
        dir *
        (sort === "name" ? a.name.localeCompare(b.name) : a[sort] - b[sort]),
    );
    el("results").innerHTML = !rows.length
      ? answer(
          "No sales match these filters. Widen the price or distance range, or choose Reset filters.",
        )
      : metrics([fmt(rows.length), "sales"], [money(median(rows)), "median"]) +
        chart(data, money, "Median sale price by city ($)") +
        "<table><caption>Sales by city · select a heading to sort</caption><thead><tr>" +
        Object.entries({ name: "City", n: "Sales", v: "Median" })
          .map(
            ([k, title]) =>
              `<th aria-sort="${sort !== k ? "none" : dir === 1 ? "ascending" : "descending"}"><button data-sort="${k}">${title} <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${sort !== k ? "M4 6l4-4 4 4M4 10l4 4 4-4" : dir === 1 ? "M8 14V2M3 7l5-5 5 5" : "M8 2v12M3 9l5 5 5-5"}"/></svg></button></th>`,
          )
          .join("") +
        "</tr></thead><tbody>" +
        data
          .map(
            (r) =>
              "<tr><td>" +
              r.name +
              "</td><td>" +
              fmt(r.n) +
              "</td><td>" +
              money(r.v) +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table>";
  }
  el("results").onclick = (e) => {
    const k = e.target.closest("button")?.dataset.sort;
    if (k) {
      dir = sort === k ? -dir : 1;
      sort = k;
      explore();
      document.querySelector("[data-sort=" + k + "]").focus();
    }
  };
  function update(id) {
    if (id.endsWith("Slide")) el(id.slice(0, -5)).value = val(id);
    if (el("explore").contains(el(id))) explore();
    if (["left", "right"].includes(id)) {
      const r = prices.find((r) => r.name === val(id));
      el(id + "Stats").innerHTML = metrics(
        [money(r.v), "median"],
        [fmt(r.n), "sales"],
        r.name,
      );
    }
    if (id === "exact" || ["floor", "cap"].includes(id)) {
      const price = id === "exact",
        format = price ? money : days;
      const error = price
        ? !Number.isInteger(num(id)) || num(id) < 0
          ? "Enter a whole bedroom count of zero or more."
          : ""
        : invalidRange("floor", "cap", "price");
      if (error) {
        el(price ? "seven" : "eight").innerHTML = answer(error);
        return;
      }
      const rows = valid.filter((r) =>
        price
          ? r.beds === num(id)
          : r.price >= num("floor") && r.price <= num("cap") && r.dom != null,
      );
      const data = group(rows, "city", (a) =>
        median(a, price ? "price" : "dom"),
      )
        .sort(descending)
        .reverse();
      data.forEach(
        (r) => (r.label = format(r.v) + " · " + fmt(r.n) + " sales"),
      );
      el(price ? "seven" : "eight").innerHTML =
        answer(leaders(data, format, true)) +
        chart(
          data,
          format,
          price
            ? "City median price ($) and sales"
            : "Median days on market and sales with both dates",
          "City",
          price ? "Median price" : "Median days",
        );
    }
    if (["town", "period"].includes(id)) {
      const rows = all.filter(
        (r) => r.city === val("town") && r.year === val("period"),
      );
      const months =
        "January February March April May June July August September October November December"
          .split(" ")
          .map((name, i) => ({
            name,
            v: rows.filter((r) => r.month === i + 1).length,
          }));
      el("nine").innerHTML =
        answer(
          rows.length
            ? "Peak — " + leaders(months, (v) => fmt(v) + " sales")
            : "No sales in this year. All months tied at zero.",
        ) +
        chart(
          months,
          (v) => fmt(v),
          "Closed sales by month · all prices",
          "Month",
          "Sales",
        );
    }
    if (["area", "budget", "minimum"].includes(id)) {
      if (
        !Number.isFinite(num("budget")) ||
        !Number.isInteger(num("minimum")) ||
        num("minimum") < 0
      ) {
        el("ten").innerHTML = answer(
          "Enter a budget and a whole minimum bedroom count of zero or more.",
        );
        return;
      }
      const rows = valid.filter(
        (r) =>
          r.campus === val("area") &&
          r.price <= num("budget") &&
          r.beds >= num("minimum"),
      );
      const m = median(rows, "distance");
      const bins = Array.from(
        { length: Math.floor(Math.max(0, ...rows.map((r) => r.distance))) + 1 },
        (_, i) => ({
          name: i + " to <" + (i + 1) + " mi",
          v: rows.filter((r) => Math.floor(r.distance) === i).length,
          hit: i === Math.floor(m),
        }),
      );
      el("ten").innerHTML =
        (rows.length
          ? metrics([fmt(rows.length), "sales"], [fmt(m, 2), "miles median"])
          : answer("0 sales. Try a higher budget or fewer bedrooms.")) +
        (rows.length
          ? chart(
              bins,
              (v) => fmt(v),
              val("area") +
                " · sales by distance (miles) · median interval highlighted",
              "Miles",
              "Sales",
              "hist",
            )
          : "");
    }
  }
  el("reset").onclick = () => {
    fields.forEach((x, i) => {
      if (el("explore").contains(x)) x.value = defaults[i];
    });
    explore();
    save();
  };
  fields.forEach(
    (x) =>
      (x.oninput = () => {
        update(x.id);
        const scope = x.closest(".compare > div") || x.closest("section");
        status.textContent = scope.querySelector(".answer")?.textContent || "";
        save();
      }),
  );
  ["city", "left", "right", "exact", "floor", "town", "area"].forEach(update);
  if (window.L) {
    const map = L.map("map", { scrollWheelZoom: false });
    const tiles = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    ).addTo(map);
    tiles.on("tileerror", () => {
      el("map-note").textContent =
        "Some map tiles are unavailable. The City filter still works.";
    });
    const points = cities.map((name) => {
      const rows = all.filter((r) => r.city === name);
      const p = [median(rows, "lat"), median(rows, "lon")];
      markers[name] = L.circleMarker(p, {
        radius: 7,
        color: "var(--card)",
        weight: 2,
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip(
          name +
            "<br>" +
            money(prices.find((r) => r.name === name).v) +
            " median · all years",
          { direction: "auto" },
        )
        .on("mouseover", (e) => e.target.setStyle({ weight: 4 }))
        .on("mouseout", (e) =>
          e.target.setStyle({ weight: name === val("city") ? 3 : 2 }),
        )
        .on("click", () => {
          el("city").value = name;
          map.setView(p, 11);
          explore();
          save();
        });
      return p;
    });
    map.fitBounds(points, { padding: [15, 15] });
    if (markers[val("city")]) map.setView(markers[val("city")].getLatLng(), 11);
    new ResizeObserver(() => map.invalidateSize()).observe(el("map"));
    el("reset").addEventListener("click", () =>
      map.fitBounds(points, { padding: [15, 15] }),
    );
    el("city").addEventListener("change", () =>
      val("city") === "Any"
        ? map.fitBounds(points, { padding: [15, 15] })
        : map.setView(markers[val("city")].getLatLng(), 11),
    );
    explore();
  } else {
    el("map").textContent =
      "The map is unavailable. Use the City filter to select a market.";
  }
  if (location.hash) el(location.hash.slice(1))?.scrollIntoView();
}
function insight(city, a, b) {
  return `<h3>P1 · How much can extreme prices move a city average?</h3>
 <p>${city} has the largest percentage gap between the mean and median in Q2. Its most expensive recorded sale alone accounts for ${pct((100 * Math.max(...a.map((r) => r.price))) / sum(a, "price"))} of all dollars spent in the city sample. Each additional dollar on that sale raises the total used in the mean. The median instead depends on where sales fall in the ordered list.</p>
 <table><thead><tr><th>Scope</th><th>Sales</th><th>Mean</th><th>Median</th></tr></thead>${[a, b].map((r, i) => "<tr><td>" + (i ? "In scope" : "All") + "</td><td>" + fmt(r.length) + "</td><td>" + money(mean(r)) + "</td><td>" + money(median(r)) + "</td></tr>").join("")}</table>
 <p>Applying the same $10,000 to $5 million window used in Q1 removes ${fmt(a.length - b.length)} sales here. The mean falls by ${money(mean(a) - mean(b))}, while the absolute change in the median is ${money(Math.abs(median(a) - median(b)))}. That difference matters for a buyer trying to gauge a typical purchase. A few large transactions can make the average look substantially less affordable even when the middle of the market changes very little.</p>
 <p>The records alone cannot tell us whether a high price reflects a luxury property or a reporting error. I kept both versions for the ranking comparison in Q3 so readers can see which cities move when the same limits apply everywhere. The filtered figures describe a narrower slice of the market and should not be used to estimate total transaction volume.</p>
 <h3>P2 · Working with a coding agent</h3>
 <p>Using ChatGPT Codex to develop this website was different from performing the analysis myself with pandas or SQL in a Jupyter notebook. In a notebook, I would typically write code to clean the dataset, calculate statistics, and visualize results individually. With Codex, I could instead describe the requirements in natural language and have the agent implement the analysis and interactive website.</p>
 <p>One of the biggest advantages was how quickly Codex could build features that would have taken me significantly longer to implement manually, particularly the interactive filters, charts, and responsive layouts. I also used Codex to independently verify the calculations using pandas, which helped ensure the numerical results were accurate.</p>
 <p>However, using a coding agent still required oversight. I initially encountered issues setting up the Codex Cloud environment, which remained stuck during publishing. I eventually switched to the VS Code extension to continue working locally. This experience showed me that even when the agent handles the coding, I still need to troubleshoot tools and manage the development process.</p>
 <p>Overall, I prefer using a coding agent for projects like this because it allows me to focus more on interpreting the data, evaluating results, and improving the user experience. However, I would still use pandas or SQL directly when I want greater control over individual calculations or need to investigate unexpected results.</p>`;
}

// Keep the contents available alongside the report or as a compact mobile menu.
const contents = document.querySelector("nav details");
const compact = matchMedia("(max-width: 960px)");
function fitContents() {
  contents.open = !compact.matches;
}
fitContents();
compact.addEventListener("change", fitContents);
contents.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  if (compact.matches) contents.open = false;
  el(link.hash.slice(1))?.focus({ preventScroll: true });
});

// One floating label serves all charts, including rows rebuilt by filters.
const tip = document.createElement("div");
tip.className = "chart-tip";
tip.hidden = true;
tip.setAttribute("aria-hidden", "true");
document.body.append(tip);
let activeRow, rowTop;
function showRow(row) {
  const chart = row.parentElement;
  const label = document.createElement("strong");
  label.textContent = row.firstElementChild.textContent;
  const value = document.createElement("div");
  value.textContent = row.lastElementChild.textContent;
  tip.replaceChildren(label, chart.getAttribute("aria-label"), value);
  tip.hidden = false;
  const box = row.getBoundingClientRect();
  activeRow = row;
  rowTop = box.top;
  const x = box.left + (box.width - tip.offsetWidth) / 2;
  const y = box.top - tip.offsetHeight - 8;
  tip.style.left =
    Math.max(8, Math.min(x, innerWidth - tip.offsetWidth - 8)) + "px";
  tip.style.top =
    Math.max(
      4,
      Math.min(innerHeight - tip.offsetHeight - 4, y < 60 ? box.bottom + 8 : y),
    ) + "px";
}
const hideTip = () => (tip.hidden = true);
for (const event of ["focusin", "pointerover", "click"]) {
  document.addEventListener(event, (e) => {
    const row = e.target.closest(".bar-row");
    if (row) showRow(row);
    else hideTip();
  });
}
document.addEventListener("pointerout", (e) => {
  const row = e.target.closest(".bar-row");
  if (row && !row.contains(e.relatedTarget)) hideTip();
});
document.addEventListener("focusout", hideTip);
window.addEventListener("resize", hideTip);
window.addEventListener(
  "scroll",
  () => {
    if (!tip.hidden && activeRow.getBoundingClientRect().top !== rowTop)
      hideTip();
  },
  true,
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    hideTip();
    if (compact.matches && contents.open) {
      contents.open = false;
      contents.querySelector("summary").focus();
    }
  }
  const row = e.target.closest(".bar-row");
  if (!row || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
  e.preventDefault();
  const next =
    e.key === "ArrowUp" ? row.previousElementSibling : row.nextElementSibling;
  if (next) {
    row.parentElement.querySelector('[tabindex="0"]').tabIndex = -1;
    next.tabIndex = 0;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: "nearest" });
    showRow(next);
  }
});
