#!/usr/bin/env node
/**
 * quotes-scraper.js
 * Scrapes quotes from https://quotes.toscrape.com (a safe scraping sandbox)
 *
 * Usage:
 *   node quotes-scraper.js
 *   node quotes-scraper.js --limit 5
 *
 * Output: JSON array to stdout, each item with:
 *   - text   : the quote body
 *   - author : who said it
 *   - tags   : array of topic tags
 */

const axios   = require('axios');
const cheerio = require('cheerio');
const args    = require('minimist')(process.argv.slice(2));

const LIMIT   = parseInt(args.limit, 10) || 10;
const BASE    = 'https://quotes.toscrape.com';

/**
 * Fetches one page of quotes and returns parsed quote objects.
 * Also returns the "next page" path (or null when no more pages exist).
 */
async function scrapePage(path) {
  const url = `${BASE}${path}`;
  let html;

  try {
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Quotes-Scraper-Demo/1.0)' },
      timeout: 10_000,
    });
    html = response.data;
  } catch (err) {
    console.error(`[error] Failed to fetch ${url}: ${err.message}`);
    process.exit(1);
  }

  const $ = cheerio.load(html);
  const quotes = [];

  // Each quote lives in a <div class="quote"> block
  $('.quote').each((_, el) => {
    const text   = $(el).find('.text').text().replace(/[""]/g, '').trim();
    const author = $(el).find('.author').text().trim();
    const tags   = $(el).find('.tag').map((_, t) => $(t).text().trim()).get();

    quotes.push({ text, author, tags });
  });

  // The pagination "next" button — grab its href if it exists
  const nextHref = $('.next a').attr('href') || null;

  return { quotes, nextHref };
}

async function scrapeQuotes() {
  const results = [];
  let path = '/';

  // Paginate until we have enough quotes or run out of pages
  while (results.length < LIMIT && path) {
    const { quotes, nextHref } = await scrapePage(path);
    results.push(...quotes);
    path = nextHref; // null when there's no more pages
  }

  return results.slice(0, LIMIT);
}

(async () => {
  const quotes = await scrapeQuotes();
  console.log(JSON.stringify(quotes, null, 2));
})();
