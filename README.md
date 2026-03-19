# Cartly

> A full-stack e-commerce platform built with Node.js, React, PostgreSQL and Prisma — featuring JWT authentication, a real-time cart, order management, and a polished animated UI.

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Scripts](#scripts)

---

## Overview

Cartly is a production-ready e-commerce monorepo. The backend exposes a RESTful API built with Express and secured by a dual-token JWT system (short-lived access token + long-lived refresh token with rotation). The frontend is a React SPA with animated page transitions, a sliding cart drawer, an admin dashboard, and a warm editorial design system built on TailwindCSS and Framer Motion.

---

## Features

### Storefront

- Browse products with search, category filtering and sort
- Animated product cards with image crossfade on hover
- Wishlist toggle per product
- Product detail page with image gallery and animated quantity selector
- Persistent shopping cart with real-time item count in the navbar
- Transactional checkout with saved address selection
- Order history and per-order detail view

### Authentication

- Register / login with email & password
- JWT access token (15 min) + HttpOnly refresh token cookie (7 days)
- Automatic silent token refresh via Axios interceptor
- Refresh token rotation and revocation on logout

### Admin Dashboard

- Overview: total revenue, order count, user count, low-stock alerts
- Product management: create, edit, delete, image upload, featured toggle
- Order management: view all orders, update order status
- Category management: hierarchical categories (parent → child)

### Infrastructure

- Rate limiting, CORS, compression, Helmet security headers
- Centralized error handling with typed `ApiError`
- Zod schema validation on all API inputs
- Multer file uploads for product images
- Prisma migrations and seed script

---

## Tech Stack

| Layer           | Technology                                                      |
| --------------- | --------------------------------------------------------------- |
| **Language**    | TypeScript 5.5 (both server & client)                           |
| **Frontend**    | React 18, Vite 5, React Router 6                                |
| **Styling**     | TailwindCSS 3, Framer Motion 12, Cormorant Garamond + Outfit    |
| **State**       | Zustand (auth, cart UI), TanStack React Query v5 (server state) |
| **Forms**       | React Hook Form + Zod                                           |
| **HTTP Client** | Axios with refresh interceptor                                  |
| **Backend**     | Express 4, Node.js 20                                           |
| **Database**    | PostgreSQL 16 via Prisma ORM 5                                  |
| **Auth**        | bcryptjs, jsonwebtoken, HttpOnly cookies                        |
| **Validation**  | Zod (server-side)                                               |
| **Dev Tools**   | ts-node-dev, Prettier, EditorConfig                             |

---

## Architecture

```
cartly/
├── server/          # Express API (Node.js + TypeScript)
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Demo data seeder
│   └── src/
│       ├── modules/            # Feature modules (auth, products, cart…)
│       │   └── <module>/
│       │       ├── *.controller.ts   # Route handlers
│       │       ├── *.service.ts      # Business logic
│       │       ├── *.router.ts       # Express router
│       │       └── *.schema.ts       # Zod validation schemas
│       ├── middlewares/         # auth, admin, error, validate
│       ├── utils/               # asyncHandler, ApiError, jwt, bcrypt
│       └── config/              # env validation, Prisma client
│
└── client/          # React SPA (Vite + TypeScript)
    └── src/
        ├── api/                 # Axios API layer
        ├── components/
        │   ├── layout/          # Navbar, Footer, AdminLayout
        │   ├── ui/              # Button, Input, Modal, Toast, Skeleton…
        │   ├── product/         # ProductCard, ProductGrid
        │   └── cart/            # CartDrawer, CartItem
        ├── pages/               # Route-level page components
        │   └── admin/           # Admin dashboard pages
        ├── routes/              # AppRouter, ProtectedRoute, AdminRoute
        └── store/               # Zustand stores (auth, cart UI)
```

### Request lifecycle

```
Browser → Axios (+ Bearer header) → Express Router
       → validate middleware (Zod)
       → auth/admin middleware (JWT verify)
       → Controller → Service → Prisma → PostgreSQL
       → JSON response
```

### Auth flow

```
Login ──► POST /api/v1/auth/login
          ◄── { accessToken } + Set-Cookie: refreshToken (HttpOnly)

Every request ──► Authorization: Bearer <accessToken>

Token expired ──► 401 intercepted by Axios
               ──► POST /api/v1/auth/refresh  (cookie sent automatically)
               ◄── new accessToken (+ rotated refreshToken cookie)
               ──► retry original request
```

---

## Getting Started

### Prerequisites

| Tool       | Version |
| ---------- | ------- |
| Node.js    | ≥ 20    |
| npm        | ≥ 10    |
| PostgreSQL | ≥ 14    |

### 1 — Clone and install

```bash
git clone https://github.com/your-username/cartly.git
cd cartly
npm install
```

### 2 — Configure the server

```bash
cp server/.env.example server/.env
```

Open `server/.env` and fill in the values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/cartly"
JWT_ACCESS_SECRET="<random 64-char hex>"
JWT_REFRESH_SECRET="<random 64-char hex>"
```

Generate secure secrets in one command:

```bash
node -e "const c=require('crypto'); console.log('ACCESS: ',c.randomBytes(64).toString('hex')); console.log('REFRESH:',c.randomBytes(64).toString('hex'));"
```

### 3 — Set up the database

```bash
# Create the database first (if it doesn't exist)
createdb cartly

# Run migrations
npm run db:migrate

# Seed demo categories, products and an admin user
npm run db:seed
```

After seeding you'll have:

| Role     | Email                 | Password      |
| -------- | --------------------- | ------------- |
| Admin    | `admin@cartly.com`    | `admin123`    |
| Customer | `customer@cartly.com` | `customer123` |

### 4 — Start development

```bash
# Terminal 1 – API server  (http://localhost:4000)
npm run dev:server

# Terminal 2 – React app   (http://localhost:5173)
npm run dev:client
```

---

## Project Structure

```
cartly/
├── .editorconfig
├── .gitignore
├── .prettierrc
├── .prettierignore
├── package.json                 # Workspace root + shared scripts
├── README.md
│
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── server.ts            # Entry point
│       ├── app.ts               # Express app factory
│       ├── config/
│       │   ├── env.ts           # Zod-validated env
│       │   └── prisma.ts        # Prisma client singleton
│       ├── middlewares/
│       │   ├── auth.middleware.ts
│       │   ├── admin.middleware.ts
│       │   ├── error.middleware.ts
│       │   └── validate.middleware.ts
│       ├── modules/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── products/
│       │   ├── categories/
│       │   ├── cart/
│       │   └── orders/
│       └── utils/
│           ├── asyncHandler.ts
│           ├── ApiError.ts
│           ├── jwt.ts
│           └── bcrypt.ts
│
└── client/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.ts
    ├── tsconfig.json
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── api/                 # axios.ts + per-resource API modules
        ├── components/
        │   ├── cart/
        │   ├── layout/
        │   ├── order/
        │   ├── product/
        │   └── ui/              # Design system components
        ├── pages/
        │   └── admin/
        ├── routes/
        ├── store/
        └── types/
```

---

## API Reference

All endpoints are prefixed with `/api/v1`.

### Auth

| Method | Endpoint         | Auth   | Description           |
| ------ | ---------------- | ------ | --------------------- |
| `POST` | `/auth/register` | —      | Create account        |
| `POST` | `/auth/login`    | —      | Login, receive tokens |
| `POST` | `/auth/refresh`  | Cookie | Rotate refresh token  |
| `POST` | `/auth/logout`   | Bearer | Revoke refresh token  |

### Products

| Method   | Endpoint                        | Auth  | Description                                    |
| -------- | ------------------------------- | ----- | ---------------------------------------------- |
| `GET`    | `/products`                     | —     | List products (search, filter, sort, paginate) |
| `GET`    | `/products/featured`            | —     | Featured products                              |
| `GET`    | `/products/:slug`               | —     | Single product                                 |
| `POST`   | `/products`                     | Admin | Create product                                 |
| `PUT`    | `/products/:id`                 | Admin | Update product                                 |
| `DELETE` | `/products/:id`                 | Admin | Delete product                                 |
| `POST`   | `/products/:id/images`          | Admin | Upload product images                          |
| `DELETE` | `/products/:id/images/:imageId` | Admin | Delete product image                           |

### Categories

| Method   | Endpoint          | Auth  | Description     |
| -------- | ----------------- | ----- | --------------- |
| `GET`    | `/categories`     | —     | All categories  |
| `POST`   | `/categories`     | Admin | Create category |
| `PUT`    | `/categories/:id` | Admin | Update category |
| `DELETE` | `/categories/:id` | Admin | Delete category |

### Cart

| Method   | Endpoint          | Auth   | Description      |
| -------- | ----------------- | ------ | ---------------- |
| `GET`    | `/cart`           | Bearer | Get current cart |
| `POST`   | `/cart/items`     | Bearer | Add item         |
| `PATCH`  | `/cart/items/:id` | Bearer | Update quantity  |
| `DELETE` | `/cart/items/:id` | Bearer | Remove item      |
| `DELETE` | `/cart`           | Bearer | Clear cart       |

### Orders

| Method  | Endpoint                   | Auth   | Description                 |
| ------- | -------------------------- | ------ | --------------------------- |
| `POST`  | `/orders/checkout`         | Bearer | Place order (transactional) |
| `GET`   | `/orders`                  | Bearer | My orders                   |
| `GET`   | `/orders/:id`              | Bearer | Order detail                |
| `POST`  | `/orders/:id/cancel`       | Bearer | Cancel order                |
| `GET`   | `/orders/admin/all`        | Admin  | All orders                  |
| `GET`   | `/orders/admin/stats`      | Admin  | Dashboard stats             |
| `PATCH` | `/orders/admin/:id/status` | Admin  | Update order status         |

### Users

| Method   | Endpoint                  | Auth   | Description    |
| -------- | ------------------------- | ------ | -------------- |
| `GET`    | `/users/me`               | Bearer | My profile     |
| `PATCH`  | `/users/me`               | Bearer | Update profile |
| `GET`    | `/users/me/addresses`     | Bearer | My addresses   |
| `POST`   | `/users/me/addresses`     | Bearer | Add address    |
| `DELETE` | `/users/me/addresses/:id` | Bearer | Remove address |

---

## Scripts

Run all scripts from the **repo root** unless noted.

| Script                 | Description                              |
| ---------------------- | ---------------------------------------- |
| `npm run dev:server`   | Start Express dev server with hot reload |
| `npm run dev:client`   | Start Vite dev server                    |
| `npm run build`        | Type-check and build both workspaces     |
| `npm run format`       | Format all files with Prettier           |
| `npm run format:check` | Check formatting without writing         |
| `npm run db:migrate`   | Run Prisma migrations                    |
| `npm run db:seed`      | Seed the database with demo data         |
| `npm run db:studio`    | Open Prisma Studio GUI                   |

---

## License

MIT
