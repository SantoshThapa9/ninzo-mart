# Geer - Modern E-commerce Website

A modern e-commerce site using **Next.js** and **MongoDB**, inspired by [geer.in](https://geer.in).

- Products fetched from MongoDB
- Admin (password: `you.are.hired.santosh`) can add/remove products
- Accidentally deleted? Reset with password: `reset` (20 backup products in `data/products`)

## 🛠️ Tech Stack

- **Frontend**: Next.js, React, Redux, React Icons
- **Styling**: SCSS Modules
- **Backend**: Next.js API Routes
- **Database**: MongoDB, JSON backup
- **Images**: Unsplash

## ✅ Features

### Frontend

- Product list (`/products`) + search/filter
- Product details (`/products/[id]`)
- Responsive UI, modern animations

### Backend

- REST API for CRUD & reset:
  - `GET/POST /api/products`
  - `GET/DELETE /api/products/[id]`
  - `POST /api/products/seed` → reset

### Admin

- Admin panel (`/admin`) → Add/Delete products

### SEO & Performance

- `robots.txt`, `sitemap.xml`, meta tags
- Optimized images, semantic HTML

## 🚀 Quick Start

```bash
git clone https://github.com/SantoshThapa9/geer-intern-assignment
cd geer
npm install
npm run dev
```
