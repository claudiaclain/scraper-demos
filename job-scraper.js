#!/usr/bin/env node
/**
 * job-scraper.js
 * Scrapes remote job listings from We Work Remotely (https://weworkremotely.com)
 * via their public RSS feed, parsed with axios + cheerio.
 *
 * Original target was https://jobs.github.com (now defunct).
 * We Work Remotely is a high-quality alternative with a well-structured feed.
 *
 * Usage:
 *   node job-scraper.js
 *   node job-scraper.js --limit 5
 *   node job-scraper.js --category programming   (programming | design | marketing | all)
 *
 * Output: JSON array to stdout, each item with:
 *   - title   : job title
 *   - company : hiring company
 *   - location: region / country
 *   - category: job category
 *   - type    : employment type (Full-Time, Contract, …)
 *   - url     : link to the job posting
 */

const axios   = require('axios');
const cheerio = require('cheerio');
const args    = require('minimist')(process.argv.slice(2));

const LIMIT    = parseInt(args.limit, 10) || 10;
const CATEGORY = (args.category || 'programming').toLowerCase();

// RSS feed endpoints per category
const FEEDS = {
  programming: 'https://weworkremotely.com/categories/remote-programming-jobs.rss',
  design:      'https://weworkremotely.com/categories/remote-design-jobs.rss',
  marketing:   'https://weworkremotely.com/categories/remote-marketing-jobs.rss',
  all:         'https://weworkremotely.com/remote-jobs.rss',
};

// Static mock — used when the live feed is unreachable (network issues, etc.)
const MOCK_JOBS = [
  {
    title: 'Senior Full-Stack Engineer',
    company: 'Acme Corp',
    location: 'Worldwide',
    category: 'Programming',
    type: 'Full-Time',
    url: 'https://weworkremotely.com/remote-jobs/example-1',
  },
  {
    title: 'Backend Developer (Node.js)',
    company: 'TechStartup Inc.',
    location: 'USA / Canada',
    category: 'Programming',
    type: 'Full-Time',
    url: 'https://weworkremotely.com/remote-jobs/example-2',
  },
  {
    title: 'DevOps / Platform Engineer',
    company: 'Cloud Solutions Ltd.',
    location: 'Europe',
    category: 'Programming',
    type: 'Contract',
    url: 'https://weworkremotely.com/remote-jobs/example-3',
  },
];

/**
 * Parses a WWR RSS feed using cheerio (which handles XML just as well as HTML).
 * Returns an array of job objects.
 */
async function scrapeJobs() {
  const feedUrl = FEEDS[CATEGORY] || FEEDS.all;

  let xml;
  try {
    const response = await axios.get(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Job-Scraper-Demo/1.0; +https://github.com/scraper-demos)',
        'Accept': 'application/rss+xml, application/xml, text/xml',
      },
      timeout: 12_000,
    });
    xml = response.data;
  } catch (err) {
    // Network failure — return mock data so the script still demonstrates its shape
    console.error(`[warn] Live feed unavailable (${err.message}). Returning mock data.`);
    return MOCK_JOBS.slice(0, LIMIT);
  }

  // cheerio can parse XML when { xmlMode: true } is passed
  const $ = cheerio.load(xml, { xmlMode: true });
  const results = [];

  $('item').each((i, el) => {
    if (results.length >= LIMIT) return false;

    const rawTitle = $(el).find('title').text().trim();
    const url      = $(el).find('link').text().trim()
                  || $(el).find('guid').text().trim();
    const region   = $(el).find('region').text().trim()  || 'Remote';
    const category = $(el).find('category').text().trim();
    const jobType  = $(el).find('type').text().trim()    || 'Full-Time';

    // WWR title format: "CompanyName: Job Title"
    const colonIdx = rawTitle.indexOf(':');
    let company = 'Unknown';
    let title   = rawTitle;
    if (colonIdx !== -1) {
      company = rawTitle.substring(0, colonIdx).trim();
      title   = rawTitle.substring(colonIdx + 1).trim();
    }

    if (title) {
      results.push({ title, company, location: region, category, type: jobType, url });
    }
  });

  return results;
}

(async () => {
  const jobs = await scrapeJobs();
  console.log(JSON.stringify(jobs, null, 2));
})();
