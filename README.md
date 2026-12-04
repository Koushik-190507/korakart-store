# Banyan & Volt — D2C Lifestyle & Electronics Storefront

An end-to-end e-commerce web application built with **React**, **Vite**, and **Tailwind CSS**, pre-configured for static deployment on **GitHub Pages** (`base: './'` in `vite.config.js`).

## Overview

**Banyan & Volt** is a Bengaluru-based direct-to-consumer storefront offering everyday audio hardware, carry goods, home workspace objects, and heavyweight studio apparel priced in INR (`₹`). All catalogue state, cart items, wishlist entries, customer profiles, and order records persist seamlessly in `localStorage`.

## Key Features

- **Curated Product Catalogue:** 16 realistic products across 4 departments (*Audio & Tech*, *Everyday Carry*, *Home Workspace*, *Apparel*) with INR pricing, discount badges, customer ratings, stock indicators, and automatic fallback image handling.
- **Live Search, Filtering & Sorting:** Real-time keyword search, category pills, interactive max-price range slider, in-stock filter, and multi-mode sorting (*Featured*, *Price: Low to High*, *Price: High to Low*, *Top Rated*).
- **Product Detail View:** Multi-image gallery, colour and size/edition variant selectors, quantity stepper, technical specification table, and verified buyer reviews.
- **Persistent Cart & Wishlist:** Slide-over shopping bag and wishlist drawers synced to `localStorage`, free pan-India shipping progress bar (`₹1,999` threshold), promo codes (`WELCOME10` for 10% off, `BANYAN15` for 15% off above `₹5,000`), and transparent 18% GST calculation.
- **Multi-Step Checkout & Payment Simulation:**
  1. Validated Indian shipping address form (10-digit mobile, 6-digit PIN code, state selector).
  2. Standard vs. Priority Air Express delivery options.
  3. Simulated payment gateway supporting **UPI (QR & UPI ID)**, **Credit/Debit Card**, and **Cash on Delivery (COD)**, generating a unique `#ORD-XXXXX` receipt while deducting live product stock.
- **Customer Account & Order History:** Login/Signup modal with a one-click **Demo Customer Login** (`Aarav Mehta`) and a dedicated **My Orders** page tracking `Confirmed`, `Packed`, and `Shipped` orders.
- **Store Manager Panel:** Built-in inventory console allowing live product creation, stock level adjustments, product deletion, and default catalogue restoration.

## Tech Stack

- **Framework:** React 19
- **Build Tool:** Vite 6 (`base: './'`)
- **Styling:** Tailwind CSS v3 (`Plus Jakarta Sans` & `Inter`)
- **Icons:** Lucide React
- **State Persistence:** Browser `localStorage`

## Project Structure

```text
src/
├── components/       # Navbar, Footer, ProductCard, CartDrawer, WishlistDrawer, AuthModal, ImageWithFallback
├── context/          # StoreContext (cart, wishlist, auth, orders, inventory state)
├── data/             # products.js (16 seeded SKUs), seedOrders.js
├── hooks/            # useLocalStorage.js
├── pages/            # ShopPage, ProductDetailPage, CheckoutPage, OrdersPage, AdminPage
├── utils/            # formatters.js (INR currency, GST & shipping math)
├── App.jsx
├── main.jsx
└── index.css
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production / GitHub Pages:
   ```bash
   npm run build
   ```
   The static output is generated in `dist/` and ready for deployment to GitHub Pages.
