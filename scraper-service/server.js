// Minimal LinkedIn scraper microservice.
// Deployed separately (Railway) because Vercel's serverless runtime
// doesn't ship a headless browser.
//
// NOTE: LinkedIn actively blocks unauthenticated scraping. In production you'll
// likely want a login cookie (LI_AT env var) and a proxy. Without those the
// scraper will usually return sparse fields — the /api/scrape route handles
// that by switching the UI to manual entry.

const express = require("express");
const cors = require("cors");
const puppeteer = require("puppeteer");

const PORT = process.env.PORT || 8080;
const LI_AT = process.env.LINKEDIN_LI_AT; // optional session cookie

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => res.json({ ok: true, service: "pitchpersonal-scraper" }));

app.post("/scrape", async (req, res) => {
  const { url } = req.body || {};
  if (!url || !/linkedin\.com\/in\//i.test(url)) {
    return res.status(400).json({ error: "invalid_url" });
  }

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    });
    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    );

    if (LI_AT) {
      await page.setCookie({
        name: "li_at",
        value: LI_AT,
        domain: ".linkedin.com",
        path: "/",
        httpOnly: true,
        secure: true,
      });
    }

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25_000 });
    await new Promise((r) => setTimeout(r, 2500));

    const data = await page.evaluate(() => {
      const pick = (selectors) => {
        for (const s of selectors) {
          const el = document.querySelector(s);
          const txt = el?.textContent?.trim();
          if (txt) return txt;
        }
        return "";
      };

      const name = pick(["h1", "h1.text-heading-xlarge"]);
      const headline = pick([
        "div.text-body-medium",
        'div[data-generated-suggestion-target]',
      ]);

      // Experience block — grab the first role/company pair we find.
      const firstExp = document.querySelector("section [data-view-name='profile-component-entity']");
      const title = firstExp
        ? firstExp.querySelector("span[aria-hidden='true']")?.textContent?.trim() ?? ""
        : "";
      const company = firstExp
        ? firstExp.querySelector("span.t-14.t-normal span[aria-hidden='true']")?.textContent?.trim() ?? ""
        : "";

      const about = pick([
        "section.pv-about-section .inline-show-more-text",
        "div.display-flex.ph5.pv3 span[aria-hidden='true']",
      ]);

      const recent_post = pick([
        "div.feed-shared-update-v2 .feed-shared-inline-show-more-text",
      ]);

      return { name, title, company, headline, about, recent_post };
    });

    res.json({ ...data, company_news: "" });
  } catch (err) {
    console.error("scrape error", err?.message);
    res.status(500).json({ error: "scrape_failed" });
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
});

app.listen(PORT, () => {
  console.log(`scraper service listening on :${PORT}`);
});
