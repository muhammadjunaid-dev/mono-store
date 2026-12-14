# MONO — Full-Stack E-Commerce Web Application

Minimalist full-stack desk & audio hardware storefront built for **Web Engineering Assignment 03** using the **PERN** stack (**PostgreSQL**, **Express**, **React**, **Node.js**) in plain ES Module JavaScript.

---

## Implemented Features (Requirements 1–6)

1. **Client-Side Routing & Code Splitting (`react-router-dom`)**
   - Public routes: `/`, `/about` (lazy-loaded via `React.lazy` + `Suspense`), `/products`, `/login`, `/register`.
   - Protected routes wrapped in `PrivateRoute`: `/dashboard`, `/cart`, `/orders`.
2. **Redux Toolkit State Management (`@reduxjs/toolkit`, `react-redux`)**
   - `store.js` (`configureStore`) combining:
     - `authSlice`: `loginUser`, `registerUser`, `fetchCurrentUser` thunks + `logout` and `clearAuthError` reducers.
     - `counterSlice`: per-product quantity map (`incrementQuantity`, `decrementQuantity`, `setQuantity`, `resetQuantity`).
     - `productsSlice`: `fetchProducts` and `fetchCategories` `createAsyncThunk` actions.
     - `cartSlice`: `fetchCart`, `addToCart`, `updateCartQuantity`, `removeFromCart` thunks + `clearCartLocal` reducer.
3. **Server-Side Product Data Table (`@tanstack/react-table`)**
   - `ProductsPage` uses `manualPagination`, `manualSorting`, and `manualFiltering` backed by PostgreSQL queries.
   - Includes 350ms debounced search, category filtering, sortable `Price` and `Stock` columns, page size selection (`8`, `12`, `24`), and per-row `counterSlice` quantity controls.
4. **Express + PostgreSQL REST API**
   - Raw parameterized SQL via `pg` (`Pool` / `query`) with no ORMs, strict `ORDER BY` column whitelisting, and IDOR protection (`req.user.id` from JWT, server-side pricing from `products`).
5. **Database-Synced Cart & Transactional Mock Checkout**
   - Persistent `cart_items` synchronized with backend calculations (`itemCount`, `totalAmount`).
   - Atomic `POST /api/v1/orders/checkout` transaction using `FOR UPDATE OF p` row locks, stock validation/decrement, `MOCK_CARD` / `CASH_ON_DELIVERY` support, cart clearing, and order confirmation + history on `/orders`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM, TanStack Table, Lucide React, Axios |
| **State Management** | Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`), React Redux |
| **Backend** | Node.js (ES Modules), Express 5 |
| **Database** | PostgreSQL (`pg` / `node-postgres` with raw parameterized SQL) |
| **Security & Validation** | `bcryptjs` (cost 12), `jsonwebtoken` (`HS256`), `zod`, `helmet`, `cors`, `express-rate-limit` |

---

## Database Schema Summary

Defined in [database/schema.sql](database/schema.sql) and seeded with 4 categories and 24 products via [database/seed.sql](database/seed.sql):

- **`users`**: Stores `id`, `name`, unique `email`, `password_hash`, and `created_at`.
- **`categories`**: Product categories (`id`, unique `name`, unique `slug`: `keyboards`, `audio`, `desk-accessories`, `lighting`).
- **`products`**: Catalog items (`id`, `name`, `description`, `price >= 0`, `stock >= 0`, `image_url`, `category_id` → `categories(id)` with `ON DELETE RESTRICT`, `created_at`).
- **`cart_items`**: User shopping bag (`user_id` → `users(id)` `ON DELETE CASCADE`, `product_id` → `products(id)` `ON DELETE CASCADE`, `quantity > 0`, `UNIQUE(user_id, product_id)`).
- **`orders`**: Completed orders (`user_id` → `users(id)` `ON DELETE RESTRICT`, `total_amount >= 0`, `payment_status`, `payment_method`, `shipping_address`, `created_at`).
- **`order_items`**: Line items per order (`order_id` → `orders(id)` `ON DELETE CASCADE`, `product_id` → `products(id)` `ON DELETE RESTRICT`, `quantity > 0`, `unit_price >= 0`).

---

## API Endpoints Reference

Base URL: `/api/v1`

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | No | Verifies PostgreSQL connectivity (`SELECT 1`) |
| `POST` | `/api/v1/auth/register` | No | Creates user account, returns user + HS256 JWT |
| `POST` | `/api/v1/auth/login` | No | Authenticates credentials, returns user + HS256 JWT |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Returns current authenticated user profile |
| `GET` | `/api/v1/categories` | No | Lists all product categories |
| `GET` | `/api/v1/products` | No | Paginated, searched, filtered, and sorted products |
| `GET` | `/api/v1/products/:id` | No | Fetches single product joined with category |
| `GET` | `/api/v1/cart` | Bearer JWT | Returns hydrated cart items, `itemCount`, `totalAmount` |
| `POST` | `/api/v1/cart/items` | Bearer JWT | Adds/increments cart item after checking stock |
| `PATCH` | `/api/v1/cart/items/:productId` | Bearer JWT | Updates item quantity in cart |
| `DELETE` | `/api/v1/cart/items/:productId` | Bearer JWT | Removes item from cart |
| `POST` | `/api/v1/orders/checkout` | Bearer JWT | Transactional checkout, decrements stock, clears cart |
| `GET` | `/api/v1/orders` | Bearer JWT | Lists user's orders with hydrated `items` |

---

## Local Setup & Run Instructions

### 1. Create & Seed PostgreSQL Database

Create a database named `mono_store`, then execute the schema and seed scripts:

```bash
createdb -U postgres mono_store
psql -U postgres -d mono_store -f database/schema.sql
psql -U postgres -d mono_store -f database/seed.sql
```

### 2. Configure Environment Variables

Copy the example environment files and update credentials as needed:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

- **`backend/.env`**:
  ```env
  PORT=5000
  NODE_ENV=development
  DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/mono_store
  JWT_SECRET=replace_with_a_long_random_64_char_hex_string
  JWT_EXPIRES_IN=7d
  CLIENT_URL=http://localhost:5173
  ```
- **`frontend/.env`**:
  ```env
  VITE_API_BASE_URL=http://localhost:5000/api/v1
  ```

### 3. Install Dependencies & Run Servers

Start the backend API (`http://127.0.0.1:5000`):

```bash
cd backend
npm install
npm run dev
```

In a second terminal, start the frontend dev server (`http://localhost:5173`):

```bash
cd frontend
npm install
npm run dev
```
