# Geer

A full-stack e-commerce platform for modern jewellery discovery and online shopping, built with React, Next.js, MongoDB, Razorpay, and AI-powered assistance.

**[View Live Demo](https://geer.vercel.app/)**

## Screenshots

<p align="center">
  <img src="https://santosh-gamma.vercel.app/projects/geer/1.webp" alt="Geer screenshot 1" width="32%">
  <img src="https://santosh-gamma.vercel.app/projects/geer/2.webp" alt="Geer screenshot 2" width="32%">
  <img src="https://santosh-gamma.vercel.app/projects/geer/3.webp" alt="Geer screenshot 3" width="32%">
</p>

## Highlights

- Responsive, product-focused shopping experience
- MongoDB-backed product, cart, order, and user data
- Google and credential-based authentication with NextAuth
- Secure Razorpay checkout flow
- AI shopping assistant for jewellery categories and shapes
- Redux-based client state management
- Server-side API routes built into Next.js

## Key Features

- Product search and browsing
- Shopping cart and order placement
- Secure Google authentication
- Razorpay payment integration
- AI-powered assistant

## Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend | React, Next.js |
| Styling | SCSS Modules |
| State Management | Redux Toolkit |
| Backend | Next.js API Routes |
| Database | MongoDB, Mongoose |
| Authentication | NextAuth |
| Payments | Razorpay |
| AI | OpenAI SDK |

## Run Locally

### Prerequisites

- Node.js LTS
- npm
- MongoDB database
- Google OAuth credentials
- Razorpay API credentials
- OpenAI API key

### Installation

```bash
git clone https://github.com/SantoshThapa9/geer.git
cd geer
npm install
```

Create a `.env.local` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
OPENAI_API_KEY=your_openai_api_key
ADMIN_PASS=your_admin_password
```

`MONGODB_DNS_SERVERS` is optional and can be used to provide custom DNS servers for MongoDB connections.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
