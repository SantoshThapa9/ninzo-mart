# Ninzo Mart

A full-stack multi-vendor marketplace for discovering and shopping products from independent sellers, built with React, Next.js, Supabase, Razorpay, and AI-powered assistance.

**[View Live Demo](https://ninzomart.vercel.app/)**

## Screenshots

<p align="center">
  <img src="https://santosh-gamma.vercel.app/projects/geer/1.webp" alt="Ninzo Mart screenshot 1" width="32%">
  <img src="https://santosh-gamma.vercel.app/projects/geer/2.webp" alt="Ninzo Mart screenshot 2" width="32%">
  <img src="https://santosh-gamma.vercel.app/projects/geer/3.webp" alt="Ninzo Mart screenshot 3" width="32%">
</p>

## Highlights

- Responsive, product-focused shopping experience
- Supabase Postgres-backed product, cart, order, and profile data
- Google and email/password authentication with Supabase Auth
- Secure Razorpay checkout flow
- AI shopping assistant for marketplace product discovery
- Redux-based client state management
- Server-side API routes built into Next.js

## Key Features

- Product search and browsing across clothing, electronics, and jewelry
- Multi-vendor seller storefronts and seller-managed product listings
- Admin tools for managing seller accounts and removing marketplace listings
- External HTTPS image links for seller product photos
- Shopping cart and order placement
- Secure Google authentication
- Razorpay payment integration
- AI-powered assistant

## Demo catalog data

Three sample JSON catalogs are available in `src/data/demoCatalog/`: 20 clothing
items, 20 electronics items, and 20 jewelry items. These are sample data files
only; they are not automatically inserted into Supabase.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend | React, Next.js |
| Styling | SCSS Modules |
| State Management | Redux Toolkit |
| Backend | Next.js API Routes |
| Database | Supabase Postgres |
| Authentication | Supabase Auth |
| Payments | Razorpay |
| AI | OpenAI SDK |

## Run Locally

### Prerequisites

- Node.js LTS
- npm
- Supabase project
- Google OAuth credentials
- Razorpay API credentials
- OpenAI API key
- EmailJS service and template

### Installation

```bash
git clone https://github.com/SantoshThapa9/geer.git
cd geer
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_server_only_secret_key
ADMIN_PASS=use-a-long-random-admin-access-code
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
ORDER_PROOF_SECRET=generate-a-separate-long-random-secret
OPENAI_API_KEY=your_openai_api_key
EMAILJS_SERVICE_ID=your_emailjs_service_id
EMAILJS_TEMPLATE_ID=your_emailjs_template_id
EMAILJS_PUBLIC_KEY=your_emailjs_public_key
EMAILJS_PRIVATE_KEY=your_emailjs_private_key
```

Configure the EmailJS template to use `from_name`, `reply_to`, `email`,
`phone`, `audience`, `inquiry_type`, `subject`, and `message`. Keep the private
key server-side; do not prefix it with `NEXT_PUBLIC_`.

## Supabase setup

1. Make sure the Supabase Data API is enabled. In the Supabase Dashboard, open **SQL Editor**, create a query, paste the contents of the appropriate SQL file, and run it:
   - Run [`supabase/supabase.sql`](./supabase/supabase.sql) once for new or existing projects. It creates missing tables, functions, indexes, and policies and can be rerun safely.

   If the app reports that `profiles.is_suspended` does not exist, rerun [`supabase/supabase.sql`](./supabase/supabase.sql), then refresh the app. If the column already exists but the API still reports it missing, reload PostgREST's schema cache from the SQL Editor:

   ```sql
   NOTIFY pgrst, 'reload schema';
   ```
2. Enable Email and Google under **Authentication → Sign In / Providers** in the Supabase Dashboard. Add your Google OAuth Client ID and Client Secret there. In Google Cloud, set the authorized redirect URI to the Supabase callback URL shown on that provider page (for a hosted project, it typically ends in `/auth/v1/callback`). Do **not** use `http://localhost:3000/api/auth/callback/google`; that is a NextAuth callback, and this app uses Supabase Auth. In Supabase's URL configuration, allow the app callback `http://localhost:3000/auth/callback` and your deployed `/auth/callback` URL. All new signups create customer accounts. Seller applications are submitted from the home or contact page and do not require a passcode.
3. Configure the Supabase Site URL and allowed redirect URLs for local and deployed environments.
4. Configure `ADMIN_PASS` in the local and deployment environments. It is checked only on the server against this environment value; it does not need to be copied into the database.
5. Configure `SUPABASE_SECRET_KEY` (or the legacy `SUPABASE_SERVICE_ROLE_KEY`) as a server-only environment variable. It is used by protected server routes to store seller applications and register verified admin sessions. Never prefix it with `NEXT_PUBLIC_` or expose it to browser code.
6. Configure `ORDER_PROOF_SECRET` with a separate random value in the app environment. Insert the same value into the private database table using the SQL Editor (replace the placeholder and escape single quotes). Run the query once; do not save or share the plaintext query:

   ```sql
   insert into private.payment_proof_secrets (name, secret)
   values ('orders', 'replace-with-ORDER_PROOF_SECRET')
   on conflict (name) do update
   set secret = excluded.secret;
   ```

   This key is stored in a private, RLS-protected schema. It lets Postgres reject direct order RPC calls that did not pass through the server-side Razorpay verification.

7. Sign up or sign in as a customer. To sell, submit the store application from **Start selling** on the home or contact page. An admin must approve it before the account becomes a seller and the dashboard is unlocked. Admin accounts cannot be created through public signup. Promote a trusted customer from the SQL Editor:

   ```sql
   update public.profiles
   set account_type = 'admin'
   where id = (
     select id from auth.users
     where email = 'trusted-admin@example.com'
   );
   ```

   The admin opens `/admin` directly and enters `ADMIN_PASS`; verified access expires after one hour. The private admin page can approve applications, suspend customer or seller accounts, manage seller access, and remove products.

Keep the admin code private and never expose it through `NEXT_PUBLIC_*` variables. `ORDER_PROOF_SECRET` is stored in a private, RLS-protected table and must also remain secret. The app uses the publishable key with Row Level Security for regular requests; the Supabase secret key stays on the server. This setup targets a fresh Supabase database; MongoDB records and existing MongoDB password hashes are not copied automatically. Existing users need to sign up again through Supabase Auth.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
