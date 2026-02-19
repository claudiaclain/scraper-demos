#!/usr/bin/env node
/**
 * products-scraper.js
 * Scrapes book listings from https://books.toscrape.com (a safe scraping sandbox)
 *
 * Usage:
 *   node products-scraper.js
 *   node products-scraper.js --limit 5
 *
 * Output: JSON array to stdout, each item with:
 *   - title  : book title
 *   - price  : price string (e.g. "£51.77")
 *   - rating : star rating as a word ("One" … "Five") converted to a number (1-5)
 *   - url    : full link to the book's detail page
 *   - inStock: boolean availability flag
 */

const axios   = require('axios');
const cheerio = require('cheerio');
const args    = require('minimist')(process.argv.slice(2));

const LIMIT = parseInt(args.limit, 10) || 10;
const BASE  = 'https://books.toscrape.com';

// The site uses word-based rating classes; map them to numbers
const RATING_MAP = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5 };

/**
 * Fetches one catalogue page and returns parsed book objects plus the next-page URL.
 */
async function scrapePage(pageUrl) {
  let html;

  try {
    const response = await axios.get(pageUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Products-Scraper-Demo/1.0)' },
      timeout: 10_000,
    });
    html = response.data;
  } catch (err) {
    console.error(`[error] Failed to fetch ${pageUrl}: ${err.message}`);
    process.exit(1);
  }

  const $ = cheerio.load(html);
  const books = [];

  // Each book is an <article class="product_pod">
  $('article.product_pod').each((_, el) => {
    // Title is in the <a> tag's "title" attribute (the visible text is truncated)
    const $a    = $(el).find('h3 > a');
    const title = $a.attr('title') || $a.text().trim();

    // Build the full URL — catalogue links are relative to /catalogue/
    const href  = $a.attr('href') || '';
    const url   = href.startsWith('catalogue/')
      ? `${BASE}/catalogue/${href.replace(/^(\.\.\/)+catalogue\//, '')}`
      : `${BASE}/catalogue/${href.replace(/^.*catalogue\//, '')}`;

    const price   = $(el).find('.price_color').text().trim();
    const ratingWord = $(el).find('p.star-rating').attr('class')?.split(' ')[1] || 'Zero';
    const rating  = RATING_MAP[ratingWord] ?? 0;
    const inStock = $(el).find('.availability').text().trim().toLowerCase() === 'in stock';

    books.push({ title, price, rating, inStock, url });
  });

  // Find next page link (relative href like "catalogue/page-2.html")
  const nextRel  = $('li.next > a').attr('href') || null;
  let nextUrl = null;
  if (nextRel) {
    // When we're on the root page the link is "catalogue/page-2.html";
    // on subsequent catalogue pages it's just "page-3.html"
    nextUrl = nextRel.startsWith('catalogue/')
      ? `${BASE}/${nextRel}`
      : `${BASE}/catalogue/${nextRel}`;
  }

  return { books, nextUrl };
}

async function scrapeProducts() {
  const results = [];
  let url = `${BASE}/`;

  while (results.length < LIMIT && url) {
    const { books, nextUrl } = await scrapePage(url);
    results.push(...books);
    url = nextUrl;
  }

  return results.slice(0, LIMIT);
}

(async () => {
  const products = await scrapeProducts();
  console.log(JSON.stringify(products, null, 2));
})();
