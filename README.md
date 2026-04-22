# PitchPersonal

Cold email personalization engine. Paste a LinkedIn URL → get 5 hyper-personalized openers (one per tone) from Claude.

## Stack

- **Frontend + API**: Next.js 14 (App Router) + Tailwind + shadcn-style primitives
- **AI**: Anthropic Claude (`claude-sonnet-4-20250514`)
- **Auth + DB**: Supabase
- **Payments**: Stripe checkout
- **Scraper**: Separate Express + Puppeteer service (Vercel's runtime has no headless browser)

## Local setup

1. **Install deps**
   ```bash
   npm install
   ```

2. **Supabase**
   - Create a project at [supabase.com](https://supabase.com).
   - Open the SQL editor and run `supabase/schema.sql`.
   - Copy the project URL, anon key, and service role key into `.env.local`.

3. **Anthropic**
   - Create a key at [console.anthropic.com](https://console.anthropic.com) and add `ANTHROPIC_API_KEY`.

4. **Stripe**
   - Create 3 Products with prices:
     - Starter — $19 one-time
     - Popular — $39 one-time
     - Agency — $49/mo subscription
   - Copy each price ID into `STRIPE_PRICE_STARTER / POPULAR / AGENCY`.
   - Run the CLI webhook listener for local dev:
     ```bash
     stripe listen --forward-to localhost:3000/api/stripe/webhook
     ```
     Paste the signing secret it prints into `STRIPE_WEBHOOK_SECRET`.

5. **Scraper service** (optional locally — UI falls back to manual entry if unset)
   ```bash
   cd scraper-service
   npm install
   npm start
   ```
   Then set `PUPPETEER_SERVICE_URL=http://localhost:8080` in `.env.local`.

6. **Run**
   ```bash
   npm run dev
   ```

## Env vars

Copy `.env.example` to `.env.local` and fill in:

| Var | Where to get it |
| --- | --- |
| `ANTHROPIC_API_KEY` | console.anthropic.com |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings (server-only — never expose to client) |
| `STRIPE_SECRET_KEY` | Stripe dashboard |
| `STRIPE_WEBHOOK_SECRET` | `stripe listen` output locally; endpoint signing secret in prod |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe dashboard |
| `STRIPE_PRICE_STARTER / POPULAR / AGENCY` | Stripe product prices |
| `PUPPETEER_SERVICE_URL` | Railway URL for the scraper service |
| `NEXT_PUBLIC_APP_URL` | e.g. `http://localhost:3000` or your Vercel URL |

## Deploy

**Next.js app → Vercel**

1. Push the repo (without `scraper-service`) to GitHub.
2. Import into Vercel.
3. Set all env vars from above.
4. Add the Stripe webhook endpoint at `https://YOUR_DOMAIN/api/stripe/webhook` and listen for `checkout.session.completed`. Paste the signing secret into Vercel as `STRIPE_WEBHOOK_SECRET`.

**Scraper → Railway**

1. Create a new Railway project, point it at the `scraper-service/` directory (or the Dockerfile).
2. Set env vars:
   - `PORT=8080`
   - `LINKEDIN_LI_AT` (optional — improves results dramatically; copy the `li_at` cookie from a logged-in browser)
3. Copy the generated public URL into the Vercel env var `PUPPETEER_SERVICE_URL`.

## Credit flow

- Signup → trigger in `schema.sql` gives 3 free credits.
- Each `/api/generate` call verifies `credits >= 1` server-side *before* calling Claude, then deducts 1 only after a successful generation.
- Credits are added exclusively via the Stripe webhook — never the client.

## Phase 2

Stubbed in `prompt.md` — tone selector, bulk CSV mode, history search, saved lines, team seats, public API, Chrome extension.

## File layout

```
app/
  api/
    scrape/route.ts
    generate/route.ts
    credits/route.ts
    history/route.ts
    stripe/create-checkout/route.ts
    stripe/webhook/route.ts
  (auth)/login/page.tsx
  (auth)/signup/page.tsx
  onboarding/page.tsx
  dashboard/page.tsx
  dashboard/DashboardClient.tsx
  history/page.tsx
  history/HistoryClient.tsx
  pricing/page.tsx
  pricing/PricingClient.tsx
  settings/page.tsx
  settings/SettingsClient.tsx
  layout.tsx
  page.tsx                  # landing
  globals.css
components/
  ui/                       # button, input, card, dialog, tabs, textarea, label, badge, skeleton
  CreditBadge.tsx
  GenerateForm.tsx
  NavBar.tsx
  ProspectForm.tsx
  ResultCard.tsx
  ToneBadge.tsx
  UpgradeModal.tsx
lib/
  anthropic.ts
  credits.ts
  scraper.ts
  stripe.ts
  supabase.ts
  utils.ts
supabase/schema.sql
scraper-service/
  server.js
  package.json
  Dockerfile
middleware.ts
```
