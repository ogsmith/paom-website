# PAOM website

The website for PAOM (PAs in Obesity Medicine). It includes a public site, an Education Hub, a member area, online joining and renewal with Stripe, and an admin portal.

## What's in it

| Area | Paths | Who |
|---|---|---|
| Public site | `/`, `/about`, `/membership`, `/education`, `/events`, `/conference`, `/contact`, `/news/[slug]` | Everyone |
| Sign-in | `/login`, `/auth/google`, `/forgot-password`, `/reset-password/[token]` | Everyone |
| Join and renew | `/join`, `/join/success` | Everyone |
| Member area | `/members`, `/members/recordings`, `/members/resources`, `/members/account` | Current members (account page: any signed-in user) |
| Admin portal | `/admin/...` | Users with the Admin role |

**Admin portal**
- **Overview:** current members, renewals due, lapsed, dues collected, and the auto-renew rate.
- **Members:** search and filter, plan and payment history, and activity. Admins can extend a membership, set an expiry date, email a reminder, change a role, add a member, and download a CSV.
- **Activity:** a log of sign-ins, recordings watched, live joins, resources opened, payments, and admin changes.
- **Posts:** add and edit posts, and email a post to members.
- **Content:** edit live events, recorded webinars, resources, and site copy (headline, mission, dues, contact email, conference link).
- **Messages:** contact form messages.

**Stack:** Next.js 14 (App Router, server actions), PostgreSQL with Prisma, Stripe Checkout and subscriptions, Google sign-in (OAuth 2.0 with PKCE), email and password sign-in with bcrypt, signed httpOnly session cookies, Resend for email, and Vercel Cron for renewal reminders.

## Editing the site

In the admin, **Pages and settings** lists every page (Home, About, Board of Directors, Membership, Education Hub, Events, Conference, Contact and the footer). Each page's headings, paragraphs and bullet lists can be edited there. Clearing a box brings back the original text. In paragraphs, a blank line starts a new paragraph and `[link text](https://example.com)` makes a link. The defaults live in `src/lib/pagetext.ts`; add a field there to make more text editable.

Settings, on the same admin page, holds dues, the contact email, the conference link, and the Facebook, Instagram and LinkedIn links shown as icons in the footer and on the Contact page. An empty social link hides its icon.

**News** (`/news`) lists published posts, pinned posts first and then newest first, 10 per page, with a search box that matches titles, post text and the "Posted by" name. Pin a post or set "Posted by" in the admin's post editor.

**Home page photo** (Pages and settings) is a wide photo, such as the board together, shown at the top of the home page and on the Board page. Without one, the home page shows the upcoming webinars card there instead.

**Obesity resources** in the admin manages the links on `/obesity-resources`, grouped by their "Group heading". **Events & Education** (`/education`) combines live webinars, recordings, resources, the conference box and news; `/events` redirects there.

Design: colors come from the logo (navy, sky, accent blue) plus teal from PAOM's webinar flyers and a sunny yellow for Join buttons. Hero backgrounds use the produce line art in `public/art`. Photos live in `public/photos`. Scroll and hover animations are CSS, switched off for visitors who ask for reduced motion.

**Board of Directors** in the admin adds, orders and removes board members, with a photo, credentials, role and bio. They show on `/board`.

## Membership logic

- New members pay through Stripe Checkout. With auto-renew on, they get a yearly Stripe subscription. With it off, they make a one-time payment. Either way, membership runs 12 months.
- The Stripe webhook (`/api/stripe/webhook`) records payments, extends memberships when a subscription renews, marks failed renewals as "Payment due", and keeps the auto-renew setting in sync.
- A daily cron job (`/api/cron/reminders`) emails reminders 30 and 7 days before expiry and a notice after a membership lapses. It sends each email once per expiry date.
- Members keep access through their paid-through date even if they turn off auto-renew.

## Member emails (Resend)

- **Automatic announcements.** When an admin publishes a post, or adds an upcoming event, every current member with announcements turned on gets an email. Each post and event is emailed once, and resaving it doesn't send it again. A post with a future publish date goes out with the daily cron once that date arrives. Admins can untick "Email members" for anything that shouldn't go out, or use "Email members again" to resend.
- **Renewal emails.** Reminders go out 30 and 7 days before expiry, plus a lapse notice afterwards.
- **Transactional emails.** Welcome and receipt emails, password links, and contact form messages.
- Emails are sent through Resend's batch API in groups of 100, one message per member, with a List-Unsubscribe header pointing at the member's email settings.

## Post images

Admins can upload a JPG, PNG, GIF, or WebP image (up to 4 MB) to a post. Images are stored in Postgres and served from `/media/[id]` with long-term caching, so they need no separate file-storage account. They appear on post cards, on the post page, and in the announcement email.

## Webinar videos (Vercel Blob)

Admins upload a recording's video file in the recording editor. The browser sends the file straight to Vercel Blob (`/api/admin/video-upload` only hands out a short-lived, admin-only upload token), so file size isn't limited by the server; the cap is 5 GB. Members watch it on `/members/recordings/[id]`, which is members-only and logs a "watch" activity. Replacing or removing a video, or deleting the recording, deletes the old file from storage.

Setup: in Vercel, open the project, go to **Storage**, create a **Blob** store, and connect it to the project. That adds `BLOB_READ_WRITE_TOKEN`; redeploy afterwards. Without it, the upload box explains that storage isn't connected and the "recording link" box still works. Blob URLs are public but long and random, and they're only shown on the members-only page.

## Setup checklist

1. **Database.** In Vercel, go to Storage, then Neon, and connect it to the project with the env var prefix `PAOM_`. That sets `PAOM_DATABASE_URL` (pooled, used by the site) and `PAOM_DATABASE_URL_UNPOOLED` (direct, used for migrations). `npm run build` runs `prisma migrate deploy`, which creates and updates the tables.
2. **Hosting.** Import this repo into Vercel and add the environment variables from `.env.example`.
3. **Session secret.** Set `SESSION_SECRET` to the output of `openssl rand -base64 48`.
4. **Google sign-in.**
   - In Google Cloud Console, go to APIs & Services, then Credentials, then Create OAuth client ID, with type "Web application".
   - Add the authorized redirect URI `https://<your-domain>/auth/google/callback`.
   - Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
   - The Google button appears once both are set.
5. **Stripe.**
   - Set `STRIPE_SECRET_KEY`. Use test mode first.
   - Add a webhook endpoint at `https://<your-domain>/api/stripe/webhook` with the events `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, and `customer.subscription.deleted`.
   - Set `STRIPE_WEBHOOK_SECRET`.
   - The site creates the "PAOM annual membership" Product and its Prices itself (one-time and yearly, one per dues amount), and a Customer Portal configuration on first use. No Dashboard setup is needed for those.
   - One-time payments come with a paid invoice PDF that members can give their employer. Subscription renewals get invoices automatically.
   - Members can enter promotion codes at checkout. Create them under Product catalog, then Coupons.
   - In Settings, then Customer emails, turn on "Successful payments" and "Refunds" so Stripe emails receipts. In Billing, then Revenue recovery, turn on Smart Retries and failed-payment emails.
   - **Tax (optional).** Membership dues are often not taxable, so check with your accountant first. To collect tax, add your origin address and registrations under Tax in the Dashboard, then set `STRIPE_AUTOMATIC_TAX=true`. Checkout will then ask for a billing address and add tax where it applies.
6. **Email.**
   - Create a Resend account (resend.com) and add the sending domain, such as paom.org. Add the DNS records Resend shows you (SPF, DKIM) at your domain registrar.
   - Set `RESEND_API_KEY` and `EMAIL_FROM` (for example `PAOM <news@paom.org>`).
   - Until then, emails are written to the server log instead of sent.
7. **Cron.** Set `CRON_SECRET`. Vercel Cron calls the reminders job daily (see `vercel.json`).
8. **Admin login.** Set `SEED_ADMIN_PASSWORD` (12 or more characters) in Vercel and redeploy, then sign in with username `paom_admin` (change it with `SEED_ADMIN_USERNAME`). `SEED_ADMIN_EMAIL` is the admin's contact email. Every Vercel build runs the seed, which sets the admin password to `SEED_ADMIN_PASSWORD`, so to change the admin password, change that variable and redeploy. The seed otherwise only adds what's missing, so nobody needs to run it by hand against Neon. This also loads starter content from the current MyPA Network site. Admins can promote other members under Members.
9. **Import current members.** Export them from the MyPA Network as CSV with columns `name,email,expires`, then run `npm run import:members -- members.csv`. Imported members sign in with Google or with "Set or reset your password".
10. **Domain.** Point paom.org (or the chosen domain) at Vercel and update `APP_URL`.

## Local development

```bash
cp .env.example .env    # fill in both PAOM_DATABASE_URL* values and SESSION_SECRET at minimum
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Without `STRIPE_SECRET_KEY`, local joins and renewals activate immediately with no charge, so the flow can be tested. Production always requires Stripe.
