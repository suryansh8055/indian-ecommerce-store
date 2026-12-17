# Indian E-Commerce Store Backend

Production-ready Node.js, Express, and MongoDB (Mongoose) REST API supporting JWT authentication, Cloudinary image uploads, Cash on Delivery (COD), and Razorpay online payments.

## Folder Structure

```text
server/
├── config/
│   ├── cloudinary.js
│   ├── db.js
│   └── razorpay.js
├── controllers/
│   ├── authController.js
│   ├── orderController.js
│   └── productController.js
├── middleware/
│   ├── adminMiddleware.js
│   ├── authMiddleware.js
│   ├── errorMiddleware.js
│   └── uploadMiddleware.js
├── models/
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   ├── orderRoutes.js
│   └── productRoutes.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Setup

1. Install dependencies (requires Node.js >= 18):

```bash
cd server
npm install
```

2. Create `.env` from `.env.example` and configure your MongoDB URI, JWT secret, Cloudinary credentials, Razorpay keys, and client URL:

```bash
cp .env.example .env
```

3. Start the server:

```bash
npm run dev
# or for production
npm start
```

## API Endpoints

### Health
- `GET /api/health` — Service health check

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register user (`role` defaults to `"user"`)
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/auth/profile` (also `GET /api/auth/me`) — Get logged-in user profile (Auth)
- `PUT /api/auth/profile` — Update name and saved Indian addresses (Auth)

### Products (`/api/products`)
- `GET /api/products` — List active products (`search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`)
- `GET /api/products/:id` — Get single product
- `POST /api/products` — Create product with optional `images` upload (Admin + Multer/Cloudinary)
- `PUT /api/products/:id` — Update product and images (Admin + Multer/Cloudinary)
- `DELETE /api/products/:id` — Delete product and clean up Cloudinary images (Admin)

### Orders & Payments (`/api/orders`)
- `POST /api/orders/cod` — Place COD order; calculates total on server and atomically decrements stock (Auth)
- `POST /api/orders/razorpay/create` — Create Razorpay order with server-calculated INR amount in paise (Auth)
- `POST /api/orders/razorpay/verify` — Verify HMAC-SHA256 signature (`razorpay_order_id|razorpay_payment_id`), verify order amount via Razorpay API, create `"PAID"` order, and decrement stock (Auth)
- `GET /api/orders/my-orders` — List logged-in user's orders (Auth)
- `GET /api/orders/admin` — List all orders with optional status/payment filters (Admin)
- `PUT /api/orders/:id/status` — Update `orderStatus` (`PLACED`, `SHIPPED`, `DELIVERED`, `CANCELLED`); restores stock when cancelled (Admin)
