#!/usr/bin/env node
/**
 * hn-scraper.js
 * Scrapes the top stories from Hacker News (https://news.ycombinator.com)
 *
 * Usage:
 *   node hn-scraper.js
 *   node hn-scraper.js --limit 5
 *
 * Output: JSON array to stdout, each item with:
 *   - rank    : position on the front page
 *   - title   : story headline
 *   - url     : link to the story (or HN comment thread for text posts)
 *   - points  : number of upvotes
 *   - comments: number of comments
 *   - author  : submitter username
 */

const axios   = require('axios');
const cheerio = require('cheerio');
const args    = require('minimist')(process.argv.slice(2));

// --limit flag with a default of 10
const LIMIT = parseInt(args.limit, 10) || 10;
const HN_URL = 'https://news.ycombinator.com';

async function scrapeHN() {
  let html;
  try {
    const response = await axios.get(HN_URL, {
      headers: {
        // Polite user-agent so the server knows who's knocking
        'User-Agent': 'Mozilla/5.0 (compatible; HN-Scraper-Demo/1.0; +https://github.com/scraper-demos)',
      },
      timeout: 10_000,
    });
    html = response.data;
  } catch (err) {
    console.error(`[error] Failed to fetch ${HN_URL}: ${err.message}`);
    process.exit(1);
  }

  const $ = cheerio.load(html);
  const results = [];

  // HN renders stories in <tr class="athing"> rows.
  // The score/author/comments live in the very next <tr> (the "subtext" row).
  $('.athing').each((i, row) => {
    if (results.length >= LIMIT) return false; // cheerio .each — return false to break

    const $row = $(row);
    const rank = parseInt($row.find('.rank').text(), 10);

    // Title and URL
    const $titleLink = $row.find('.titleline > a').first();
    const title = $titleLink.text().trim();
    let url = $titleLink.attr('href') || '';

    // HN stores internal links as relative paths (e.g. "item?id=...")
    if (url.startsWith('item?')) {
      url = `${HN_URL}/${url}`;
    }

    // The subtext row sits immediately after the story row
    const $subtext = $row.next('tr').find('.subtext');
    const points   = parseInt($subtext.find('.score').text(), 10) || 0;
    const author   = $subtext.find('.hnuser').text().trim();

    // The last link in subtext that matches "N comments" (or "discuss")
    let comments = 0;
    $subtext.find('a').each((_, a) => {
      const text = $(a).text().trim();
      const match = text.match(/^(\d+)\s+comment/);
      if (match) comments = parseInt(match[1], 10);
    });

    if (title) {
      results.push({ rank, title, url, points, author, comments });
    }
  });

  return results;
}

(async () => {
  const stories = await scrapeHN();
  console.log(JSON.stringify(stories, null, 2));
})();
