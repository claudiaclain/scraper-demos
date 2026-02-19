# 🕷️ Web Scraping Portfolio — Node.js Demos

> **Purpose:** Portfolio pieces demonstrating real-world web scraping skills for Upwork clients.
> Built with **Node.js**, **axios**, and **cheerio**.

---

## What's Inside

| Script | Target | Data Extracted |
|---|---|---|
| `hn-scraper.js` | Hacker News front page | title, url, points, author, comments |
| `quotes-scraper.js` | quotes.toscrape.com | text, author, tags |
| `products-scraper.js` | books.toscrape.com | title, price, star rating, stock, url |
| `job-scraper.js` | We Work Remotely (RSS) | title, company, location, category, type, url |

All scrapers:
- ✅ Output **clean JSON** to stdout (pipe-friendly)
- ✅ Accept a `--limit N` flag (default 10)
- ✅ Handle pagination automatically when needed
- ✅ Have proper error handling with informative messages
- ✅ Include polite User-Agent headers
- ✅ Have graceful fallbacks for network failures

---

## Quick Start

```bash
# Install dependencies
npm install

# Run any scraper
node hn-scraper.js
node quotes-scraper.js
node products-scraper.js
node job-scraper.js

# Limit results
node hn-scraper.js --limit 5
node quotes-scraper.js --limit 3
node products-scraper.js --limit 20

# Job scraper supports categories: programming (default), design, marketing, all
node job-scraper.js --category design --limit 5

# Pretty-print with jq
node hn-scraper.js | jq '.[] | {rank, title, points}'

# Save to file
node products-scraper.js --limit 50 > books.json
```

---

## Sample Output

### Hacker News (`hn-scraper.js`)
```json
[
  {
    "rank": 1,
    "title": "Show HN: I built a self-hosted analytics tool",
    "url": "https://example.com/analytics",
    "points": 342,
    "author": "thrower",
    "comments": 87
  }
]
```

### Quotes (`quotes-scraper.js`)
```json
[
  {
    "text": "The world as we have created it is a process of our thinking.",
    "author": "Albert Einstein",
    "tags": ["change", "deep-thoughts", "thinking", "world"]
  }
]
```

### Books / Products (`products-scraper.js`)
```json
[
  {
    "title": "A Light in the Attic",
    "price": "£51.77",
    "rating": 3,
    "inStock": true,
    "url": "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html"
  }
]
```

### Job Listings (`job-scraper.js`)
```json
[
  {
    "title": "Senior Full-Stack Engineer",
    "company": "Acme Corp",
    "location": "Worldwide",
    "category": "Programming",
    "type": "Full-Time",
    "url": "https://weworkremotely.com/remote-jobs/..."
  }
]
```

---

## Tech Stack

- **[axios](https://axios-http.com/)** — HTTP client with timeout, headers, and redirect support
- **[cheerio](https://cheerio.js.org/)** — jQuery-style HTML/XML parsing on the server
- **[minimist](https://github.com/minimistjs/minimist)** — Lightweight CLI argument parsing

---

## Skills Demonstrated

- HTML/XML parsing with CSS selectors
- Multi-page / paginated scraping
- RSS feed scraping
- Polite scraping (User-Agent headers, timeouts)
- Graceful error handling and fallbacks
- Clean, pipe-friendly JSON output
- CLI flag support

---

## Notes

- **Robots.txt:** All target sites either explicitly allow scraping (`toscrape.com` is a sandbox
  built for this purpose) or provide public RSS/API feeds (`weworkremotely.com`).
- **Rate limiting:** For production use, add `p-limit` or `bottleneck` to avoid hammering servers.
- **JavaScript-rendered sites:** For SPAs/React apps, use Playwright or Puppeteer instead of cheerio.

---

*Built as a portfolio demonstration. Contact me on Upwork to discuss your scraping project.*
