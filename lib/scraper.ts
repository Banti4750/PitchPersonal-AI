export interface ScrapedProspect {
  name: string;
  title: string;
  company: string;
  headline: string;
  about: string;
  recent_post: string;
  company_news: string;
}

const EMPTY: ScrapedProspect = {
  name: "",
  title: "",
  company: "",
  headline: "",
  about: "",
  recent_post: "",
  company_news: "",
};

// Calls the Puppeteer microservice hosted on Railway.
// Vercel's serverless runtime can't run a headless browser, so scraping
// lives in a separate Express service (see /scraper-service).
export async function scrapeLinkedIn(url: string): Promise<ScrapedProspect> {
  const serviceUrl = process.env.PUPPETEER_SERVICE_URL;
  if (!serviceUrl) {
    throw new Error("PUPPETEER_SERVICE_URL not set");
  }

  const res = await fetch(`${serviceUrl}/scrape`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url }),
    // Scraping can be slow.
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    throw new Error(`scrape_failed_${res.status}`);
  }

  const data = (await res.json()) as Partial<ScrapedProspect>;
  return { ...EMPTY, ...data };
}
