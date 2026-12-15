# Ninzo Mart

**A full-stack, multi-vendor e-commerce marketplace built for customers, independent sellers, and marketplace administrators.**

[![Live application](https://img.shields.io/badge/Live-ninzomart.vercel.app-294733?style=for-the-badge)](https://ninzomart.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

## Overview

Ninzo Mart is a production-oriented marketplace application that combines shopping,
seller operations, administration, authentication, payments, and AI-assisted
product discovery in one experience.

Customers can browse and search a growing catalog, view product details, manage
cart and wishlist items, save addresses, place orders, and check order status.
Sellers can submit applications, create listings, manage products, and review
orders from a dedicated dashboard. Administrators can approve sellers, manage
accounts, and remove listings based on their database account role.

**Live application:** https://ninzomart.vercel.app/

## Screenshots

<p align="center">
  <img src="./public/1.webp" alt="Ninzo Mart marketplace screenshot" width="32%">
  <img src="./public/2.webp" alt="Ninzo Mart shopping experience screenshot" width="32%">
  <img src="./public/3.webp" alt="Ninzo Mart seller and product interface" width="32%">
</p>

## Core Features

### Shopping experience

- Responsive product catalog across clothing, electronics, jewelry, footwear,
  kitchenware, and beauty
- Search, category, price, rating, and sorting filters
- Detailed product pages with related listings and recently viewed products
- Persistent cart and wishlist workflows
- Saved delivery addresses and checkout flow
- Razorpay payment integration with server-side verification
- Demo catalog fallback for a useful experience when live listings are sparse

### Seller platform

- Customer-to-seller application workflow
- Admin approval before seller activation
- Product creation and image upload
- Seller product and order management
- Store identity and suspended-account controls

### Administration

- Protected admin dashboard controlled by database account role
- Customer, seller, and suspension management
- Seller application review
- Marketplace listing removal
- Account and listing activity visibility

### AI assistance

- OpenAI-powered shopping assistant
- Marketplace-aware conversational discovery
- Suggested prompts for new arrivals and current deals

## Technology

| Area | Technology |
| --- | --- |
| Application framework | Next.js 16 App Router |
| UI library | React 19 |
| Language | JavaScript and incremental TypeScript adoption |
| Styling | Tailwind CSS 4 plus retained legacy SCSS modules |
| Client state | Redux Toolkit and Redux persist patterns |
| Server API | Next.js Route Handlers |
| Database | Supabase Postgres |
| Authentication | Supabase Auth, email/password and Google OAuth |
| Authorization | Postgres Row Level Security and server-side role checks |
| Storage | Supabase Storage |
| Payments | Razorpay |
| AI | OpenAI SDK |
| Contact delivery | EmailJS |
| UI | MUI, Framer Motion, Lucide, React Icons |
| Deployment | Vercel |

## Architecture

```text
Browser
  -> Next.js App Router / Server and Client Components
  -> Route Handlers
  -> Supabase Auth
  -> Supabase Postgres and Storage
  -> Razorpay / OpenAI / EmailJS integrations

Supabase
  -> public profiles, products, cart, wishlist, orders, and addresses
  -> private database secrets
  -> RLS policies and grants
  -> server-side migrations in supabase/supabase.sql
```

The application separates browser-facing Supabase operations from privileged
server operations. `NEXT_PUBLIC_*` values are safe for the browser, while secret
keys and payment/role secrets remain server-only.

## Local Development

### Requirements

- Node.js 20 or newer
- npm
- A Supabase project
- Optional: Razorpay, OpenAI, EmailJS, and Google OAuth credentials

### Setup

```bash
git clone https://github.com/SantoshThapa9/geer.git
cd geer
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment Variables

Copy `.env.example` to `.env.local`, then fill only the integrations you need.
See the table below for how each value is used.

| Variable | Required | Scope |
| --- | :---: | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Browser and server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Browser and server |
| `SUPABASE_SECRET_KEY` | Production | Server only |
| `ORDER_PROOF_SECRET` | For checkout | Server only |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | For payments | Browser and server |
| `RAZORPAY_KEY_SECRET` | For payments | Server only |
| `OPENAI_API_KEY` | For AI chat | Server only |
| `EMAILJS_SERVICE_ID` | For contact form | Server only |
| `EMAILJS_TEMPLATE_ID` | For contact form | Server only |
| `EMAILJS_PUBLIC_KEY` | For contact form | Server only |
| `EMAILJS_PRIVATE_KEY` | For contact form | Server only |

Never commit `.env.local` or expose secret-key variables through `NEXT_PUBLIC_*`.
Use separate credentials for local development and production.

## Supabase Setup

1. Create a Supabase project and enable the Data API.
2. Open **SQL Editor** in the Supabase Dashboard.
3. Run [`supabase/supabase.sql`](./supabase/supabase.sql). The script creates the
   application tables, indexes, functions, grants, and RLS policies and is designed
   to be safe to rerun.
4. If PostgREST does not immediately recognize a new column, reload its schema:

   ```sql
   NOTIFY pgrst, 'reload schema';
   ```

### Authentication

Enable Email and Google providers in **Authentication -> Providers**.

- Local callback: `http://localhost:3000/auth/callback`
- Production callback: `https://ninzomart.vercel.app/auth/callback`
- Configure matching Site URL and Redirect URLs in Supabase
- New signups receive the customer role
- Seller and admin roles are not assigned through public signup

### Admin access

Admin access is assigned only by database administration. Promote a trusted
customer directly in `public.profiles`; no application password or separate
admin verification code is used:

```sql
update public.profiles
set account_type = 'admin'
where id = (
  select id
  from auth.users
  where email = 'trusted-admin@example.com'
);
```

Sign in with the account, then open `/admin`. Access is granted only when the
account is not suspended and `account_type` is `admin`.

### Order proof protection

For production checkout, configure `ORDER_PROOF_SECRET` and store the same value
in the private database table:

```sql
insert into private.payment_proof_secrets (name, secret)
values ('orders', 'replace-with-ORDER_PROOF_SECRET')
on conflict (name) do update
set secret = excluded.secret;
```

This value authenticates server-created payment proofs and should never be
exposed to browser code.

## Payments

Razorpay checkout requires:

- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `ORDER_PROOF_SECRET`

Use test credentials during development and live credentials only after testing
the complete checkout and webhook/payment verification flow in production.

## Build and Quality

```bash
npm run build
npm run lint
npm run dev
```

Before deployment:

- Populate all required production environment variables
- Run the Supabase schema and verify RLS policies
- Test email, Google, cart, checkout, seller, and admin flows
- Configure production redirect URLs
- Verify `/robots.txt` and `/sitemap.xml`
- Use a production Razorpay key only after payment testing

## SEO

Ninzo Mart includes:

- Root marketplace metadata and canonical URLs
- Open Graph and Twitter sharing metadata
- Structured `OnlineStore` and `WebSite` JSON-LD
- Dynamic product metadata
- Sitemap and robots configuration
- Public category and product routes
- Private account/admin route exclusions

## Security Notes

- Supabase RLS is enabled for marketplace-owned data
- Admin and seller authorization is checked by role-aware server flows
- Secret keys remain outside browser bundles
- Public signup cannot promote users to admin or seller
- Contact and payment integrations run through server Route Handlers
- Password and payment secrets should be rotated if exposed

## Project Structure

```text
src/
  app/
    api/             Next.js Route Handlers
    components/      Shared marketplace UI
    products/        Catalog and product detail routes
    seller/          Seller dashboard and onboarding
    admin/           Protected administration
  lib/
    supabase/        Browser, server, and admin clients
    demoCatalog/     Demo catalog JSON
  store/             Redux state and middleware
supabase/
  supabase.sql       Database schema, policy, and role setup
public/              Static images and brand assets
```

## Contributing

Contributions, bug reports, and feature requests are welcome.

1. Fork the repository
2. Create a focused feature branch
3. Add or update tests where behavior changes
4. Run the build and lint checks
5. Open a pull request with a clear summary and screenshots

## Author

**Santosh Thapa**

- Portfolio: https://santosh-gamma.vercel.app/
- Live project: https://ninzomart.vercel.app/
