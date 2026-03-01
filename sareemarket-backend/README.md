# SareeMarket Pro - Backend API

A comprehensive Node.js backend for the SareeMarket Pro multi-vendor saree marketplace platform.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (Customer, Seller, Admin)
- **User Management**: Registration, login, profile management, addresses, wishlist
- **Shop Management**: Shop creation, verification, dashboard, analytics
- **Product Management**: CRUD operations, variants, inventory, images, videos
- **Order Management**: Order creation, tracking, status updates, refunds
- **Cart & Wishlist**: Full cart functionality with coupon support
- **Reviews & Ratings**: Product reviews with helpful votes and replies
- **Offers & Coupons**: Flexible discount system with usage limits
- **Live Streaming**: Real-time shopping streams with chat
- **Chat System**: Real-time messaging between customers and sellers
- **Wallet System**: Customer wallets and seller payouts
- **Notifications**: In-app and push notifications
- **Search & Filters**: Full-text search with suggestions
- **Admin Dashboard**: Comprehensive analytics and management tools

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io
- **File Upload**: Multer
- **Validation**: Express Validator
- **Logging**: Winston

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sareemarket-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sareemarket
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
# ... other configs
```

5. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID (Admin)
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)
- `GET /api/users/me/dashboard` - Get user dashboard
- `GET /api/users/addresses` - Get user addresses
- `POST /api/users/addresses` - Add address
- `PUT /api/users/addresses/:id` - Update address
- `DELETE /api/users/addresses/:id` - Delete address

### Shops
- `GET /api/shops` - Get all shops
- `GET /api/shops/:slug` - Get shop by slug
- `POST /api/shops` - Create shop (Seller)
- `PUT /api/shops/:id` - Update shop (Seller)
- `DELETE /api/shops/:id` - Delete shop (Seller)
- `GET /api/shops/:slug/products` - Get shop products
- `GET /api/shops/:id/orders` - Get shop orders (Seller)
- `GET /api/shops/:id/dashboard` - Get shop dashboard (Seller)
- `PUT /api/shops/:id/verify` - Verify shop (Admin)

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:slug` - Get product by slug
- `POST /api/products` - Create product (Seller)
- `PUT /api/products/:id` - Update product (Seller)
- `DELETE /api/products/:id` - Delete product (Seller)
- `GET /api/products/:id/reviews` - Get product reviews
- `POST /api/products/:id/reviews` - Add review
- `GET /api/products/featured/list` - Get featured products
- `GET /api/products/trending/list` - Get trending products
- `GET /api/products/new-arrivals/list` - Get new arrivals

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/tree` - Get category tree
- `GET /api/categories/:slug` - Get category by slug
- `GET /api/categories/:slug/products` - Get category products
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Orders
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/cancel` - Cancel order
- `POST /api/orders/:id/tracking` - Add tracking info

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update item quantity
- `DELETE /api/cart/remove/:productId` - Remove item
- `DELETE /api/cart/clear` - Clear cart
- `POST /api/cart/apply-coupon` - Apply coupon
- `DELETE /api/cart/remove-coupon` - Remove coupon

### Offers
- `GET /api/offers` - Get all offers (Admin)
- `GET /api/offers/active` - Get active offers
- `POST /api/offers` - Create offer (Admin)
- `PUT /api/offers/:id` - Update offer (Admin)
- `DELETE /api/offers/:id` - Delete offer (Admin)
- `POST /api/offers/validate` - Validate offer code

### Reviews
- `GET /api/reviews/product/:productId` - Get product reviews
- `GET /api/reviews/my-reviews` - Get my reviews
- `PUT /api/reviews/:id/helpful` - Mark review as helpful
- `POST /api/reviews/:id/reply` - Reply to review (Seller)

### Notifications
- `GET /api/notifications` - Get notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Live Streams
- `GET /api/livestreams` - Get all streams
- `GET /api/livestreams/live` - Get live streams
- `GET /api/livestreams/upcoming` - Get upcoming streams
- `GET /api/livestreams/:id` - Get stream by ID
- `POST /api/livestreams` - Create stream (Seller)
- `PUT /api/livestreams/:id` - Update stream (Seller)
- `POST /api/livestreams/:id/start` - Start stream (Seller)
- `POST /api/livestreams/:id/end` - End stream (Seller)

### Chat
- `GET /api/chats` - Get user chats
- `GET /api/chats/:id` - Get chat by ID
- `POST /api/chats` - Create chat
- `POST /api/chats/:id/messages` - Send message
- `PUT /api/chats/:id/read` - Mark chat as read

### Wallet
- `GET /api/wallet` - Get wallet
- `GET /api/wallet/transactions` - Get transactions
- `POST /api/wallet/deposit` - Deposit money
- `POST /api/wallet/withdraw` - Withdraw money
- `GET /api/wallet/payouts` - Get payouts (Seller)
- `POST /api/wallet/payouts/request` - Request payout (Seller)

### Search
- `GET /api/search?q=query` - Search
- `GET /api/search/suggestions` - Get search suggestions
- `GET /api/search/trending` - Get trending searches
- `GET /api/search/filters` - Get filter options

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/sales-chart` - Get sales chart data
- `GET /api/admin/orders-chart` - Get orders chart data
- `GET /api/admin/users` - Get all users
- `GET /api/admin/shops/pending` - Get pending shops
- `GET /api/admin/products/pending` - Get pending products
- `GET /api/admin/reports/sales` - Get sales report
- `GET /api/admin/reports/products` - Get products report
- `GET /api/admin/reports/shops` - Get shops report

## WebSocket Events

### Authentication
- `authenticate` - Authenticate socket with JWT token
- `authenticated` - Response after authentication

### Live Streams
- `join_stream` - Join a live stream
- `leave_stream` - Leave a live stream
- `stream_message` - Send chat message in stream
- `viewer_joined` - New viewer joined
- `viewer_left` - Viewer left
- `new_message` - New chat message

### Chat
- `join_chat` - Join a chat room
- `chat_message` - Send chat message
- `typing` - Typing indicator
- `stop_typing` - Stop typing indicator
- `user_typing` - User is typing
- `user_stopped_typing` - User stopped typing

## Folder Structure

```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Express middleware
├── models/         # Mongoose models
├── routes/         # API routes
├── services/       # Business logic services
├── utils/          # Utility functions
├── server.js       # Entry point
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | development |
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/sareemarket |
| JWT_SECRET | JWT secret key | - |
| JWT_EXPIRE | JWT expiration | 7d |
| JWT_REFRESH_SECRET | Refresh token secret | - |
| JWT_REFRESH_EXPIRE | Refresh token expiration | 30d |
| CLIENT_URL | Frontend URL | http://localhost:5173 |
| SMTP_HOST | SMTP server host | - |
| SMTP_PORT | SMTP server port | 587 |
| SMTP_USER | SMTP username | - |
| SMTP_PASS | SMTP password | - |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name | - |
| CLOUDINARY_API_KEY | Cloudinary API key | - |
| CLOUDINARY_API_SECRET | Cloudinary API secret | - |
| RAZORPAY_KEY_ID | Razorpay key ID | - |
| RAZORPAY_KEY_SECRET | Razorpay key secret | - |

## License

MIT
