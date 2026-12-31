# Veredero

Independent bike and gear directory for gravel, touring, and urban errand riding.

Production site: [https://veredero.com](https://veredero.com)

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Static maker pages generated from `src/data/makers.json`

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm start
```

## Deploy on Vercel

1. Import this repository into Vercel.
2. Framework preset: Next.js.
3. Attach the custom domain `veredero.com`.

Set these environment variables in Vercel (and in a local `.env.local` file) to enable PostHog analytics and the contact form:

```bash
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
RESEND_API_KEY=
RESEND_NEWSLETTER_SEGMENT_ID=
UNSUBSCRIBE_SECRET=
VEREDERO_SUBSCRIBER_WEBHOOK_URL=
VEREDERO_SUBSCRIBER_WEBHOOK_SECRET=
POSTHOG_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=Veredero <noreply@veredero.com>
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET=
TURNSTILE_HOSTNAMES=veredero.com,www.veredero.com
```

If `NEXT_PUBLIC_POSTHOG_KEY` is missing, the site still builds and runs; analytics calls no-op. The contact form needs `RESEND_API_KEY` and `CONTACT_TO_EMAIL` to deliver messages, plus Turnstile keys and `TURNSTILE_HOSTNAMES` for bot verification. Newsletter signup needs `RESEND_API_KEY` and `RESEND_NEWSLETTER_SEGMENT_ID`, plus the same Turnstile keys and hostnames. Confirmation and unsubscribe links are signed with `UNSUBSCRIBE_SECRET`, which falls back to `RESEND_API_KEY`. After a subscriber confirms, Veredero can POST a signed payload to `VEREDERO_SUBSCRIBER_WEBHOOK_URL` when both webhook variables are set, and can capture a non-PII `newsletter_confirmed` event when a PostHog key is present. Preview deployments also accept the current `*.vercel.app` host.

## Catalog

The verified seed catalog lives at `src/data/makers.json`. The directory renders every maker in that file. Maker profiles are statically generated at `/makers/[id]`. Category landing pages live at `/categories/[slug]`, and riding-style landing pages live at `/riding/[slug]`. After each push to `main`, the IndexNow workflow submits the live sitemap URLs to `https://api.indexnow.org/indexnow`.

## Launch notes

- Text-only maker cards and profiles; no product photography.
- Newsletter signup posts to `/api/subscribe`, passes Cloudflare Turnstile, and sends a double opt-in confirmation email. The header CTA “Get Tuesday's picks” opens that signup modal. Confirmation emails link to `/subscribe/confirm`, and `GET /api/subscribe/confirm` redirects there without changing data. The contact is added to the Resend newsletter segment only after the reader clicks Confirm my spot and `POST /api/subscribe/confirm` verifies the signed token. Confirmed first-time subscribers can notify `VEREDERO_SUBSCRIBER_WEBHOOK_URL` and a server-side PostHog `newsletter_confirmed` event. Browser unsubscribe links open `/unsubscribe`, and `GET /api/unsubscribe` redirects there without changing data. The reader clicks Unsubscribe to `POST /api/unsubscribe`, which removes the contact from the Veredero newsletter segment only. RFC 8058 one-click `POST` requests do the same segment removal. After a second listing click in a visit, a dismissible prompt invites the same signup.
- Maker suggestions from the “Submit a maker” modal post to `/api/submit-maker`, pass Cloudflare Turnstile, and email `CONTACT_TO_EMAIL` (or `hello@veredero.com`) through Resend.
- `/privacy` describes the site’s actual collection, storage, and processors.
- Outbound maker website, source-reference, and featured-gear links emit a PostHog `maker_outbound_click` event. Featured-gear cards with a product URL open that page in a new tab and keep the Veredero referrer.
- Maker update, claim, and removal requests go through `/contact?topic=maker`.

## Scripts

- `npm run dev`: local development
- `npm run build`: production build
- `npm start`: serve the production build
- `npm run lint`: ESLint
- `npm run typecheck`: TypeScript
