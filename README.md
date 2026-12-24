# Pick&Pack (website)

Pick&Pack is an online grocery marketplace for Bangladesh. Customers buy fresh groceries from approved local stores, store managers run their own store, and admins look after the whole platform. Prices are in BDT.

- **Live site:** _add after deployment_
- **API repository:** https://github.com/humayra-yeasmin-star8/Pick-Pack_server

## Purpose

Small grocery stores rarely have their own online shop. Pick&Pack gives them one shared place to sell, and gives customers one place to find products, order them and follow the delivery.

## Features

**Everyone**
- Home page with featured products, deals, stores and collections
- Shop with search, category and price filters, sorting and pages
- Store directory, collections and a support page
- Works on phones, tablets and computers
- Loading placeholders, clear error messages with a way back, and helpful empty pages

**Customers**
- Register and log in with email or Google
- AI assistant that suggests products, meals and shopping lists
- Cart that holds one store's products at a time
- Checkout with a delivery address, and Cash on Delivery or online payment (SSLCommerz)
- Order history with step-by-step progress
- Dashboard with charts, and a profile with a saved address

**Store managers**
- Register a store and wait for admin approval
- Add, edit and remove products, with a photo from any image link
- Move orders from confirmed to delivered
- Dashboard with sales, stock and recent orders

**Admins**
- Approve or reject stores
- Turn products on or off
- Manage categories, customers and store managers
- See all orders, transactions and revenue

## Packages

| Package | Used for |
|---|---|
| `next`, `react`, `react-dom` | Website framework |
| `typescript` | Type checking |
| `tailwindcss`, `tw-animate-css` | Styling |
| `shadcn`, `@base-ui/react` | Base for menus, side panels and buttons |
| `class-variance-authority`, `cn` | Combining style classes |
| `better-auth` | Login and sessions |
| `framer-motion` | Animations |
| `lucide-react` | Icons |

## Run it on your computer

You need Node.js 20.9 or newer, and the API running first.

1. Install the packages:

   ```bash
   npm install
   ```

2. Create a `.env` file:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

3. Start the site and open http://localhost:3000:

   ```bash
   npm run dev
   ```

### Settings

| Name | Needed | What it is |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | On your computer | Address of the API, without a slash at the end. Leave it out on the live site |
| `API_URL` | On the live site | Address of the live API. The website passes `/api/v1` requests on to it, so login cookies stay on one address |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | No | Shown on the Support page |
| `NEXT_PUBLIC_SOCIAL_FACEBOOK_URL`, `..._INSTAGRAM_URL`, `..._YOUTUBE_URL`, `..._X_URL` | No | Footer links |

### Put it online (Vercel)

1. Deploy the API first (see its README).
2. Import this repository in Vercel and set `API_URL` to the API's address. Don't set `NEXT_PUBLIC_API_URL`.
3. Deploy, then set `WEB_ORIGIN` and `BETTER_AUTH_URL` on the API to this website's address and redeploy the API.

`API_URL` is read during the build, so redeploy the website after changing it.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Makes the production build |
| `npm start` | Runs the production build |
| `npm run typecheck` | Checks types |
| `npm run lint` | Checks code style |
