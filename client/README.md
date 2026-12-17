# Indian E-Commerce Store Frontend

Mobile-first React (Vite) + Tailwind CSS v4 frontend connected to the Express + MongoDB backend in `../server/`.

## Setup

1. Install dependencies (requires Node.js >= 18):

```bash
cd client
npm install
```

2. Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Configure:
- `VITE_API_URL=http://localhost:5000/api`
- `VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id`

3. Start the Vite dev server:

```bash
npm run dev
```

## Key Features & Routes

- `/` — Hero banner, featured Indian e-commerce categories, and latest products grid
- `/products` — Category filters, search bar, sort selector, pagination, and ₹ (INR) pricing
- `/product/:id` — Interactive image gallery, stock status, quantity selector, and Add to Cart / Buy Now
- `/cart` — Persistent `localStorage` cart with quantity `+`/`-`, remove, and ₹ subtotal
- `/checkout` — Indian shipping address form (10-digit phone, 6-digit PIN code), Cash on Delivery (`POST /api/orders/cod`), and Razorpay Checkout (`POST /api/orders/razorpay/create` → `checkout.razorpay.com` → `POST /api/orders/razorpay/verify`)
- `/order-confirmation` — Order confirmation summary
- `/my-orders` — Customer order history and live statuses
- `/profile` — User account details and saved delivery addresses
- `/login` & `/register` — JWT authentication
- `/admin` — Protected `AdminRoute` dashboard (`role === "admin"`) with Products table + Add/Edit modal (Cloudinary image upload) and Orders management table
- `/privacy-policy`, `/terms-and-conditions`, `/refund-policy`, `/contact-us` — Razorpay KYC policy & support pages (update placeholders in `src/utils/businessInfo.js`)
