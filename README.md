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
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=Veredero <noreply@veredero.com>
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET=
TURNSTILE_HOSTNAMES=veredero.com,www.veredero.com
```

If `NEXT_PUBLIC_POSTHOG_KEY` is missing, the site still builds and runs; analytics calls no-op. The contact form needs `RESEND_API_KEY` and `CONTACT_TO_EMAIL` to deliver messages, plus Turnstile keys and `TURNSTILE_HOSTNAMES` for bot verification. Newsletter signup needs `RESEND_API_KEY` and `RESEND_NEWSLETTER_SEGMENT_ID`. Welcome emails include a signed unsubscribe link; `UNSUBSCRIBE_SECRET` is optional and falls back to `RESEND_API_KEY`. Preview deployments also accept the current `*.vercel.app` host.

## Catalog

The verified seed catalog lives at `src/data/makers.json`. The directory renders every maker in that file. Maker profiles are statically generated at `/makers/[id]`.

## Launch notes

- Text-only maker cards and profiles; no product photography.
- Newsletter signup posts to `/api/subscribe`, adds the contact to the Resend newsletter segment, and sends a welcome email with a signed unsubscribe link. `/api/unsubscribe` accepts browser `GET` clicks and RFC 8058 one-click `POST` requests, then marks the Resend contact as unsubscribed. After a second listing click in a visit, a dismissible prompt invites the same signup.
- Outbound maker website, source-reference, and featured-gear links emit a PostHog `maker_outbound_click` event. Featured-gear cards with a product URL open that page in a new tab and keep the Veredero referrer.
- Maker update, claim, and removal requests go through `/contact?topic=maker`.

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm start` — serve the production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript
