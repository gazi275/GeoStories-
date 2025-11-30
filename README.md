<div align="center">

# 📍 GeoStories - Location-Based Story Sharing Platform

### *Share Your Stories, Pin Your Memories*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey?logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.15-blueviolet?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6+-success?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Stripe](https://img.shields.io/badge/Stripe-18.0-purple?logo=stripe&logoColor=white)](https://stripe.com/)
[![Redis](https://img.shields.io/badge/Redis-5.8-red?logo=redis&logoColor=white)](https://redis.io/)

[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](https://opensource.org/licenses/ISC)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/SMTech24-official/geostories-backend/graphs/commit-activity)

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-getting-started) • [API Docs](#-api-endpoints-overview) • [Deployment](#-deployment)

</div>

---

## 🌟 Overview

**GeoStories** is a **production-ready, enterprise-grade backend** for a location-based storytelling platform where users share their experiences, memories, and moments tied to specific geographic locations. Built with modern technologies and industry best practices, it features a comprehensive **gamification system**, **premium subscriptions**, and **real-time engagement**.

### 🎯 What Makes GeoStories Special?

| Feature | Description |
|---------|-------------|
| 🗺️ **Geo-Tagged Stories** | Every story is pinned to a real-world location with coordinates |
| 🎮 **Gamification** | Points, levels, badges - reward quality content creators |
| 💎 **Premium Tiers** | Stripe-powered subscriptions with exclusive features |
| 🔔 **Real-Time Engagement** | Instant notifications, reactions, and social interactions |
| 🛡️ **Enterprise Security** | JWT auth, rate limiting, encryption, RBAC |
| 📊 **Smart Caching** | Redis-powered multi-tier caching for lightning-fast responses |
| 🔄 **Async Processing** | BullMQ job queues for emails, notifications, background tasks |
| 📱 **API-First Design** | RESTful APIs with Swagger docs and Postman collections |

### 💡 Core Concept
Users create geo-tagged stories with rich media (text, images, location). The community engages through comments, reactions, and follows. A **sophisticated points system** rewards active contributors, while **premium subscriptions** unlock advanced features like exclusive stories and priority approval.

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- **Email/Password Registration** with OTP verification (Twilio)
- **Social Login** (Google, Facebook) with `isFirstLogin` tracking
- **JWT-based Authentication** with 24-hour token expiry
- **Role-Based Access Control** (USER, ADMIN, SUPER_ADMIN)
- **Password Reset** with OTP verification
- **reCAPTCHA Integration** for bot protection
- **Account Verification** with email confirmation
- **Ban System** - Admins can ban/unban users

### 📝 Story Management
- **Create Stories** with:
  - Title, description, images
  - Geo-location (latitude, longitude, place name)
  - Optional anonymity
  - Content ratings (PG, R-rated, 13+, 18+)
  - Tags for categorization
- **Story Moderation**:
  - Admin approval workflow (PENDING → APPROVED/REJECTED)
  - Premium story designation
  - Story reports with reasons
  - Admin can update/delete stories
- **Story Discovery**:
  - Get all stories with filters (status, tags, ratings, premium)
  - Location-based story search
  - User-specific stories
  - Saved stories collection
  - Get stories by tag

### 💬 Comments & Replies
- **Threaded Comments** on stories
- **Nested Replies** to comments
- **Comment Reactions** (LIKE, UNLIKE, LIKE_LOW, LIKE_MEDIUM, LIKE_HIGH, LIKE_VERY_HIGH)
- **Comment Reports** with moderation
- **Comment Deletion** by author or admins
- **Points Reward** - Earn 1 point for comments >50 characters

### ❤️ Reactions & Engagement
- **Story Reactions** (5 levels of likes + unlike)
- **Comment Reactions**
- **Save/Unsave Stories** for later reading
- **Story Ratings** (LIKE/DISLIKE) affect author's reputation
- **User Profile Stats**:
  - Total stories, comments, shares, likes given
  - Stories with points earned
  - Follower/following counts

### 👥 Social Features
- **Follow/Unfollow Users**
- **Follower Lists** with pagination
- **Following Lists** with pagination
- **User Profile** with:
  - Bio, image, location
  - Points, level, badges
  - Subscription status
  - Statistics (stories, followers, etc.)

### 🎮 Gamification System
- **Points Earning**:
  - **100 points** - Signup bonus (via share registration link)
  - **5 points** - Sharing app via story share button
  - **1 point** - Writing comments >50 characters
  - **Variable points** - Premium story daily ratings (cron job)
- **Levels & Badges**:
  - Automatic level-up based on points
  - Badge collection system
- **Leaderboards** (planned):
  - Top contributors by points
  - Most followed users
  - Premium story creators

### 💎 Premium Subscription (Stripe Integration)
- **Subscription Plans**:
  - Create/manage multiple plans (Admin only)
  - Monthly/Yearly billing intervals
  - Custom pricing and discounts
- **Stripe Checkout Session**:
  - Secure hosted payment page
  - No credit card details stored on server
  - Automatic webhook handling
- **Subscription Management**:
  - Purchase subscriptions
  - Cancel subscriptions (immediate or end of period)
  - Change subscription plans
  - View subscription history
- **Premium Features**:
  - Access to premium stories
  - Points earning from story ratings
  - Priority story approval
  - Remove ads (frontend)
- **Webhook Events Handled**:
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `checkout.session.completed`
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`
- **Admin Dashboard**:
  - View all subscribed users
  - Filter by status (ACTIVE/CANCELLED)
  - Pagination support
  - User & plan details

### 📊 Analytics & Reporting
- **User Analytics**:
  - Total users by role
  - Active vs inactive users
  - Verified users count
  - Banned users tracking
- **Story Analytics**:
  - Total stories (all, approved, pending, rejected)
  - Premium stories count
  - Stories by tag distribution
  - Stories by content rating
- **Engagement Metrics**:
  - Total comments, reactions, saves
  - Average engagement per story
  - Top performing stories

### 🔔 Notifications System
- **Push Notifications** (Firebase Cloud Messaging)
- **In-App Notifications** with:
  - Read/Unread status
  - Notification types (follow, comment, reaction, story approval)
  - Mark as read (single/bulk)
  - Notification preferences (app, email, push)
- **Email Notifications** (BullMQ queue):
  - Welcome email on signup
  - Subscription confirmation
  - Payment receipts
  - Story approval/rejection
  - Weekly digest (planned)

### 🏷️ Tags Management
- **Create Tags** (Admin only)
- **Tag Merging** - Merge duplicate tags
- **Popular Tags** - Most used tags
- **Tag-based Story Filtering**
- **Tag Analytics** - Story count per tag

### 📁 File Upload
- **AWS S3/DigitalOcean Spaces** integration
- **Multiple Image Upload**
- **Image Optimization** (planned)
- **CDN Integration** for fast delivery
- **Secure URL generation**

### 🔍 Search Features (Planned)
- Global search across users and stories
- Advanced filters (location, tags, ratings)
- Autocomplete suggestions
- Full-text search

---

## 🏗️ Tech Stack

### Backend Framework
- **Node.js** (v18+) - Runtime
- **Express.js** (v4.21) - Web framework
- **TypeScript** (v5.7) - Type safety

### Database & ORM
- **MongoDB** (v6+) - Primary database
- **Prisma** (v6.15) - Type-safe ORM
- **15+ Database Indexes** - Query optimization

### Caching & Queues
- **Redis** (ioredis v5.8) - Caching layer with TTL
- **BullMQ** (v5.61) - Message queues for async jobs
- **Node-Cache** - In-memory caching

### Payment Processing
- **Stripe** (v18.0) - Subscription billing
- **Stripe Webhooks** - Automatic event handling
- **Stripe Checkout** - Secure payment pages

### Authentication & Security
- **JWT** (jsonwebtoken) - Token-based auth
- **bcrypt** - Password hashing
- **Helmet.js** - HTTP security headers
- **express-rate-limit** - DDoS protection
- **express-mongo-sanitize** - NoSQL injection prevention
- **xss-clean** - XSS attack prevention
- **hpp** - HTTP parameter pollution prevention

### Third-Party Integrations
- **Firebase Admin SDK** - Push notifications
- **Twilio** - SMS & OTP verification
- **Nodemailer** - Email sending
- **AWS SDK / S3** - File storage

### Development & Quality
- **ts-node-dev** - Development server with hot reload
- **Jest** - Unit & integration testing
- **Supertest** - API testing
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Winston** - Production-grade logging
- **Morgan** - HTTP request logging

### Documentation
- **Swagger/OpenAPI** - Auto-generated API docs
- **Postman Collection** - Complete API testing suite

---

## 📁 Project Structure

```
geostories-backend/
├── prisma/
│   └── schema.prisma              # Database schema (14 models)
├── src/
│   ├── app/
│   │   ├── db/
│   │   │   └── prismaConnection.ts
│   │   ├── error/
│   │   │   └── ApiErrors.ts       # Custom error classes
│   │   ├── helper/
│   │   │   ├── firebaseAdmin.ts   # FCM setup
│   │   │   ├── jwtHelper.ts       # JWT utilities
│   │   │   ├── OTPFn.ts           # OTP generation
│   │   │   ├── sendMailFn.ts      # Email helper
│   │   │   ├── sendSms.ts         # Twilio SMS
│   │   │   └── S3.ts              # File upload
│   │   ├── middleware/
│   │   │   ├── auth.ts            # Authentication
│   │   │   ├── cache.ts           # Redis caching
│   │   │   ├── security.ts        # Security middleware
│   │   │   ├── globalErrorHandler.ts
│   │   │   ├── sendResponse.ts    # Standardized responses
│   │   │   └── validateRequest.ts # Zod validation
│   │   ├── modules/
│   │   │   ├── auth/              # Authentication & authorization
│   │   │   ├── user/              # User management
│   │   │   ├── Story/             # Story CRUD & management
│   │   │   ├── Comment/           # Comments & replies
│   │   │   ├── CommentReport/     # Comment moderation
│   │   │   ├── reaction/          # Story & comment reactions
│   │   │   ├── follower/          # Follow system
│   │   │   ├── points/            # Gamification points
│   │   │   ├── subscription/      # Stripe subscriptions
│   │   │   ├── webhook/           # Stripe webhooks
│   │   │   ├── notifications/     # Push & in-app notifications
│   │   │   ├── upload/            # File uploads
│   │   │   ├── tags/              # Tag management
│   │   │   ├── analytics/         # Analytics & reporting
│   │   │   ├── StoryReport/       # Story moderation
│   │   │   └── health/            # Health check endpoints
│   │   └── route/
│   │       └── route.ts           # Main route aggregator
│   ├── config/
│   │   ├── index.ts               # Environment config
│   │   ├── env.validation.ts      # Zod env validation
│   │   ├── stripe.ts              # Stripe setup
│   │   ├── serviceAccount.ts      # Firebase config
│   │   └── swaggerConfig.ts       # API documentation
│   ├── shared/
│   │   └── catchAsync.ts          # Async error wrapper
│   ├── socket/
│   │   └── setupWebSocket.ts      # WebSocket server (planned)
│   ├── utils/
│   │   ├── cron/                  # Scheduled jobs
│   │   │   ├── index.ts
│   │   │   └── jobs/
│   │   │       └── updatePremiumStories.ts # Daily points cron
│   │   ├── queue/                 # BullMQ job queues
│   │   │   ├── index.ts
│   │   │   └── workers/
│   │   │       ├── emailWorker.ts
│   │   │       └── notificationWorker.ts
│   │   ├── logger.ts              # Winston logger
│   │   ├── prisma.ts              # Prisma singleton
│   │   ├── redis.ts               # Redis client & cache service
│   │   ├── stripe.ts              # Stripe client
│   │   ├── stripeSubscription.ts  # Subscription helpers
│   │   └── multer.ts              # File upload config
│   ├── app.ts                     # Express app setup
│   └── server.ts                  # Server entry point
├── scripts/
│   ├── generateModule.js          # Module generator CLI
│   ├── generateSwaggerDoc.js      # Auto Swagger docs
│   └── templates/                 # Code templates
├── tests/
│   ├── setup.ts                   # Test configuration
│   ├── integration/               # API tests
│   └── unit/                      # Unit tests
├── postman/
│   ├── Cadence_Backend_API.postman_collection.json
│   ├── Local.postman_environment.json
│   ├── Production.postman_environment.json
│   └── README.md
├── docs/
│   ├── STRIPE_SUBSCRIPTION_FLOW.md
│   ├── SUBSCRIPTION_QUICK_REFERENCE.md
│   └── POSTMAN_GENERATION.md
├── logs/                          # Application logs
├── uploads/                       # Local file uploads (dev)
├── .env.example                   # Environment template
├── .gitignore
├── package.json
├── tsconfig.json
├── jest.config.js
├── FEATURES.md                    # Feature documentation
├── ARCHITECTURE.md                # System architecture
└── README.md                      # This file
```

---

## 🗄️ Database Schema

### Core Models (14 Total)

1. **User** - User accounts with authentication & gamification
   - Fields: email, password, name, image, role, points, level, badges, subscriptionPlan, etc.
   - Relations: stories, comments, followers, reactions, notifications, subscription

2. **Story** - User-generated stories with geo-location
   - Fields: title, description, image, latitude, longitude, placeName, status, isPremium, etc.
   - Relations: user, comments, reactions, saves, ratings, reports

3. **Comment** - Comments on stories
   - Fields: storyId, userId, content
   - Relations: story, user, replies, reactions, reports

4. **Reply** - Nested replies to comments
   - Fields: commentId, replyToId, userId, content
   - Relations: comment, user, reactions

5. **Reaction** - Story & comment reactions
   - Fields: type (UNLIKE, LIKE_LOW, LIKE_MEDIUM, LIKE_HIGH, LIKE_VERY_HIGH)
   - Relations: user, story, reply

6. **StoryRating** - Like/Dislike for stories
   - Fields: storyId, userId, ratingType (LIKE/DISLIKE)
   - Affects premium story points calculation

7. **followers** - Follow relationships
   - Fields: followerId, followeeId
   - Self-referencing many-to-many on User

8. **SavedStory** - Bookmarked stories
   - Fields: userId, storyId
   - Relations: user, story

9. **Subscription** - Stripe subscription plans (Admin-managed)
   - Fields: name, price, interval, stripePriceId, stripeProductId
   - Relations: subscriptionUsers

10. **SubscriptionUser** - User subscription records
    - Fields: userId, subscriptionPlanId, subscriptionId (Stripe), status, start, end
    - Relations: user, subscriptionPlan

11. **UserShare** - Share tracking for points
    - Fields: userId, shareType (REGISTRATION/STORY), pointsEarned
    - Awards 100pts for registration shares, 5pts for story shares

12. **Notifications** - In-app notifications
    - Fields: receiverId, senderId, title, body, read
    - Relations: receiver (User), sender (User)

13. **Tags** - Story categorization
    - Fields: name (unique)
    - Used for story filtering

14. **Otp** - Email verification codes
    - Fields: email, otp, expiry
    - TTL expiration for auto-cleanup

### Database Indexes (15+)
- User: role, status, createdAt, isVerified, points, level
- Story: userId, status, isPremium, createdAt
- Comment: storyId, userId
- Reaction: storyId, userId
- StoryRating: storyId, userId, unique(storyId, userId)
- followers: followerId, followeeId, unique(followerId, followeeId)
- Otp: expiry

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** >= 18.x
- **npm** or **yarn** or **pnpm**
- **MongoDB** (local or MongoDB Atlas)
- **Redis** (optional but recommended)
- **Stripe Account** (for subscriptions)
- **Firebase Project** (for push notifications)
- **Twilio Account** (for SMS OTP)
- **AWS S3** or **DigitalOcean Spaces** (for file uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/SMTech24-official/geostories-backend.git
   cd geostories-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the root directory:
   ```env
   # Server
   NODE_ENV=development
   PORT=5000
   CLIENT_NAME=GeoStories API

   # Database
   DATABASE_URL=mongodb://localhost:27017/geostories
   # Or use MongoDB Atlas:
   # DATABASE_URL=mongodb+srv://user:pass@cluster.mongodb.net/geostories

   # Authentication
   TOKEN_SECRET=your-super-secret-jwt-token-min-32-chars-long
   ADMIN_PASS=SecureAdminPassword123

   # Redis (Optional but recommended)
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=

   # Stripe (Required for subscriptions)
   STRIPE_SECRET_KEY=sk_test_51...
   STRIPE_PUBLISHABLE_KEY=pk_test_51...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_SUCCESS_URL=http://localhost:3000/subscription/success
   STRIPE_CANCEL_URL=http://localhost:3000/subscription/cancel

   # Firebase (Required for push notifications)
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourPrivateKeyHere\n-----END PRIVATE KEY-----\n"

   # Twilio (Required for SMS OTP)
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890

   # Email (SMTP)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-specific-password
   SMTP_FROM_EMAIL=noreply@geostories.com

   # DigitalOcean Spaces / AWS S3
   DO_SPACE_ENDPOINT=nyc3.digitaloceanspaces.com
   DO_SPACE_ACCESS_KEY=your-access-key
   DO_SPACE_SECRET_KEY=your-secret-key
   DO_SPACE_BUCKET=your-bucket-name

   # reCAPTCHA (Optional)
   RECAPTCHA_SECRET_KEY=your-recaptcha-secret-key

   # CORS
   CLIENT_URL=http://localhost:3000
   ```

4. **Generate Prisma Client & Push Schema**
   ```bash
   npm run gen
   ```
   This will:
   - Generate TypeScript types from schema
   - Push schema to MongoDB (create collections)

5. **Start Development Server**
   ```bash
   npm run dev
   ```
   Server will start on `http://localhost:5000`

6. **Access API Documentation**
   - Swagger UI: `http://localhost:5000/api-docs`
   - Health Check: `http://localhost:5000/health`

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors automatically |
| `npm run prettier` | Format code with Prettier |
| `npm run prettier:fix` | Fix formatting automatically |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate test coverage report |
| `npm run test:integration` | Run integration tests |
| `npm run test:unit` | Run unit tests |
| `npm run gen` | Generate Prisma client & push schema to DB |
| `npm run cModule` | Generate new module with templates |
| `npm run genDoc` | Generate Swagger documentation for module |
| `npm run genPostman` | Auto-generate Postman collection from routes |

---

## 🔌 API Endpoints Overview

### Authentication (`/api/v1/auth`)
- `POST /login` - User login with email/password
- `POST /social` - Social login (Google, Facebook)
- `POST /verify-otp` - Verify OTP for registration
- `POST /forget-password` - Request password reset OTP
- `POST /forget-otp-verify` - Verify OTP for password reset
- `POST /resend-otp` - Resend OTP
- `POST /reset-password` - Reset password with OTP
- `POST /verify-captcha` - Verify reCAPTCHA token

### Users (`/api/v1/users`)
- `GET /me` - Get current user profile (with cache)
- `GET /` - Get all users (Admin only, paginated)
- `GET /:id` - Get user by ID
- `PATCH /update-profile` - Update user profile
- `PATCH /change-password` - Change password
- `PATCH /ban/:id` - Ban user (Admin only)
- `PATCH /unban/:id` - Unban user (Admin only)

### Stories (`/api/v1/stories`)
- `GET /` - Get all stories (filters: status, tags, ratings, pagination)
- `GET /:id` - Get single story with comments & reactions
- `GET /user/:userId` - Get stories by specific user
- `GET /my/stories` - Get current user's stories
- `GET /my/saved` - Get saved stories
- `POST /` - Create new story
- `POST /save` - Save story
- `POST /unsave` - Unsave story
- `PATCH /:id` - Update story (author only)
- `PATCH /approve/:id` - Approve story (Admin only)
- `PATCH /reject/:id` - Reject story (Admin only)
- `DELETE /:id` - Delete story (author or admin)

### Comments (`/api/v1/comments`)
- `GET /` - Get all comments (by story)
- `GET /:id` - Get single comment
- `POST /` - Create comment (awards 1pt if >50 chars)
- `POST /reply` - Reply to comment
- `PATCH /:id` - Update comment
- `DELETE /:id` - Delete comment

### Reactions (`/api/v1/reactions`)
- `POST /story` - React to story
- `POST /comment` - React to comment
- `DELETE /story/:id` - Remove story reaction
- `DELETE /comment/:id` - Remove comment reaction

### Followers (`/api/v1/followers`)
- `GET /my-followers` - Get current user's followers
- `GET /my-following` - Get users current user is following
- `GET /:id/followers` - Get user's followers
- `GET /:id/following` - Get user's following
- `POST /follow` - Follow user
- `POST /unfollow` - Unfollow user

### Points (`/api/v1/points`)
- `GET /stats` - Get global points statistics
- `GET /stats/:userId` - Get user's points breakdown
- `POST /share` - Award points for sharing (100pts registration, 5pts story)

### Subscriptions (`/api/v1/subscriptions`)
- `GET /` - Get available subscription plans
- `GET /:id` - Get plan details
- `GET /my-subscription` - Get current user's subscription
- `GET /subscribed-users` - Get all subscribed users (Admin only)
- `POST /` - Create subscription plan (Admin only)
- `POST /purchase` - Direct purchase with payment method
- `POST /checkout-session` - Create Stripe Checkout Session
- `POST /cancel` - Cancel subscription
- `POST /change-plan` - Change subscription plan
- `PATCH /:id` - Update plan (Admin only)
- `DELETE /:id` - Delete plan (Admin only)

### Webhooks (`/api/v1/webhook`)
- `POST /stripe-webhook` - Stripe webhook endpoint (automatic)

### Notifications (`/api/v1/notifications`)
- `GET /` - Get notifications (paginated, cached 60s)
- `GET /unread-count` - Get unread count (cached 30s)
- `GET /:id` - Get single notification
- `POST /send` - Send notification (Admin only)
- `POST /send-bulk` - Send bulk notifications (Admin only)
- `PATCH /:id/read` - Mark as read
- `PATCH /read-all` - Mark all as read

### Tags (`/api/v1/tags`)
- `GET /` - Get all tags (cached 5min)
- `GET /popular` - Get popular tags (cached 10min)
- `GET /:id` - Get tag details
- `POST /` - Create tag (Admin only)
- `POST /merge` - Merge duplicate tags (Admin only)
- `PATCH /:id` - Update tag (Admin only)
- `DELETE /:id` - Delete tag (Admin only)

### Story Reports (`/api/v1/story-reports`)
- `GET /` - Get all reports (Admin only)
- `POST /` - Report a story
- `PATCH /:id` - Update report status (Admin only)

### Comment Reports (`/api/v1/comment-reports`)
- `GET /` - Get all reports (Admin only)
- `POST /` - Report a comment
- `PATCH /:id` - Update report status (Admin only)

### Analytics (`/api/v1/analytics`)
- `GET /overview` - Get dashboard overview (Admin only)
  - Total users, stories, comments, reactions
  - Subscription statistics
  - Engagement metrics

### Uploads (`/api/v1/upload`)
- `POST /multiple/images` - Upload multiple images to S3/Spaces

### Health Checks (`/health`)
- `GET /health` - Basic health check
- `GET /health/detailed` - Detailed system health
- `GET /health/liveness` - Kubernetes liveness probe
- `GET /health/readiness` - Kubernetes readiness probe

### Documentation
- `GET /api-docs` - Swagger UI API documentation

---

## 📊 Caching Strategy

### Redis Caching with Automatic Invalidation

| Endpoint | Cache Duration | Invalidation Trigger |
|----------|----------------|----------------------|
| `GET /users/me` | 300s (5min) | Profile update, subscription change, points earned |
| `GET /stories` | 300s (5min) | Story create/update/delete, comment, reaction |
| `GET /stories/:id` | 600s (10min) | Story update, comment added, reaction added |
| `GET /comments` | 180s (3min) | Comment create/update/delete, reply added |
| `GET /followers/my-followers` | 120s (2min) | Follow/unfollow action |
| `GET /points/stats` | 60s (1min) | Points awarded (real-time feel) |
| `GET /subscriptions/my-subscription` | 180s (3min) | Subscription purchase/cancel/change |
| `GET /notifications` | 60s (1min) | New notification created, mark as read |
| `GET /tags` | 300s (5min) | Tag create/update/delete, merge |

**Cache Invalidation Patterns**:
- Wildcard patterns: `cache:*/api/v1/stories*`
- User-specific: `cache:*/api/v1/users/${userId}*`
- Multiple patterns cleared on mutations

---

## 💳 Stripe Subscription Flow

### Complete Flow Documentation
See detailed guides in `docs/`:
- 📖 [STRIPE_SUBSCRIPTION_FLOW.md](docs/STRIPE_SUBSCRIPTION_FLOW.md) - Full API documentation
- 🚀 [SUBSCRIPTION_QUICK_REFERENCE.md](docs/SUBSCRIPTION_QUICK_REFERENCE.md) - Quick start guide

### Quick Start

1. **Create Subscription Plan (Admin)**
   ```bash
   POST /api/v1/subscriptions
   {
     "name": "Pro Plan",
     "price": 90,
     "currency": "gbp",
     "interval": "year",
     "description": "Annual premium access"
   }
   ```

2. **User Subscribes (Recommended Method)**
   ```bash
   POST /api/v1/subscriptions/checkout-session
   {
     "subscriptionPlanId": "692a80249f1c38bd13ebeefd"
   }
   # Response: { "url": "https://checkout.stripe.com/..." }
   # Redirect user to Stripe Checkout page
   ```

3. **Webhook Automatically Activates**
   - User completes payment on Stripe
   - Webhook receives `checkout.session.completed` event
   - Backend automatically:
     - Creates/updates SubscriptionUser record
     - Sets `user.isSubscribed = true`
     - Sets `user.subscriptionPlan = "PRO"`
     - Sends email confirmation
     - Creates in-app notification
     - Clears user cache

4. **User Checks Subscription**
   ```bash
   GET /api/v1/subscriptions/my-subscription
   # Response includes subscription details, start/end dates, status
   ```

### Webhook Setup
```bash
# Local testing with Stripe CLI
stripe listen --forward-to localhost:5000/api/v1/webhook/stripe-webhook

# Production - Add webhook endpoint in Stripe Dashboard:
# https://yourdomain.com/api/v1/webhook/stripe-webhook
# Events: customer.subscription.*, checkout.session.completed, invoice.*
```

---

## 🎮 Gamification System

### Points Earning Mechanisms

| Action | Points | Frequency |
|--------|--------|-----------|
| **Registration via Share Link** | 100 | Once per user |
| **Share Story Button** | 5 | Per share |
| **Write Comment (>50 chars)** | 1 | Per comment |
| **Premium Story Rating** | Variable | Daily (cron job) |

### Premium Story Points (Cron Job)
- Runs daily at **00:00 UTC**
- Awards points to premium story authors based on ratings
- Calculation: `(likes - dislikes) * weightFactor`
- Updates:
  - User's total points
  - Story's `pointsEarned` field
  - User's `storiesWithPoints` count

### Levels & Badges
- Automatic level-up based on points threshold
- Badges awarded for achievements (coming soon)
- Leaderboards (planned feature)

---

## 🔔 Notification System

### Types of Notifications
- **Follow** - Someone followed you
- **Comment** - Someone commented on your story
- **Reply** - Someone replied to your comment
- **Reaction** - Someone reacted to your story/comment
- **Story Approval** - Your story was approved/rejected
- **Subscription** - Subscription activated/cancelled/payment failed
- **Points** - Points awarded

### Notification Channels
1. **In-App Notifications** - Stored in database, queryable via API
2. **Push Notifications** - Firebase Cloud Messaging (FCM)
3. **Email Notifications** - BullMQ queue for async sending

### Notification Preferences (User-controlled)
- `isAppNotified` - In-app notifications
- `isPushNotified` - Push notifications
- `isEmailNotified` - Email notifications

---

## 🔒 Security Features

### Implemented Security Measures
- ✅ **Helmet.js** - Sets secure HTTP headers
- ✅ **Rate Limiting** - 100 requests per 15 minutes per IP
- ✅ **MongoDB Injection Prevention** - Input sanitization
- ✅ **XSS Protection** - Prevents cross-site scripting
- ✅ **HPP Protection** - Prevents HTTP parameter pollution
- ✅ **CORS Configuration** - Controlled origin access
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Password Hashing** - bcrypt with salt rounds
- ✅ **Environment Validation** - Zod schema validation
- ✅ **Error Message Sanitization** - No sensitive data leakage

### Authentication Flow
1. User registers with email/password
2. OTP sent via Twilio SMS or email
3. User verifies OTP
4. Account activated with status = ACTIVE
5. User logs in, receives JWT token (24h expiry)
6. Token required for protected routes
7. Middleware validates token & extracts user info

### Role-Based Access Control (RBAC)
- **USER** - Standard user permissions
- **ADMIN** - Moderate content, manage users
- **SUPER_ADMIN** - Full system access, create admins

---

## 📊 Monitoring & Logging

### Winston Logger
- **Log Levels**: error, warn, info, http, debug
- **Transports**:
  - Console (development)
  - File rotation (production)
    - `logs/error.log` - Errors only
    - `logs/combined.log` - All logs
    - `logs/exceptions.log` - Uncaught exceptions
- **Format**: JSON with timestamps

### Morgan HTTP Logging
- Logs all HTTP requests with:
  - Method, URL, status code
  - Response time
  - Timestamp

### Health Checks
```bash
# Basic health
GET /health
# Response: { "status": "ok", "uptime": 12345, "timestamp": "..." }

# Detailed health
GET /health/detailed
# Response includes: database, redis, memory, uptime

# Kubernetes probes
GET /health/liveness   # Always returns 200
GET /health/readiness  # Returns 200 if DB connected
```

---

## 🧪 Testing

### Test Structure
```
tests/
├── setup.ts              # Test configuration
├── integration/          # API endpoint tests
│   └── health.test.ts
└── unit/                 # Unit tests
    └── pagination.test.ts
```

### Running Tests
```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Integration tests only
npm run test:integration

# Unit tests only
npm run test:unit
```

### Test Configuration (Jest)
- **Environment**: Node
- **Test Match**: `**/*.test.ts`
- **Coverage**: Lines 80%, Statements 80%, Functions 70%, Branches 60%
- **Setup**: Prisma mock, environment variables

---

## 📚 Postman Collection

### Complete API Testing Suite
Located in `postman/` directory with **31 endpoints** documented.

**Features**:
- ✅ Auto token management (saves JWT after login)
- ✅ Pre-configured environments (Local & Production)
- ✅ Test scripts for automated testing
- ✅ Request examples with sample data
- ✅ Full coverage of all modules

**Quick Import**:
1. Open Postman
2. Click **Import**
3. Select files from `postman/` directory:
   - `Cadence_Backend_API.postman_collection.json`
   - `Local.postman_environment.json`
   - `Production.postman_environment.json`

See [postman/README.md](postman/README.md) for usage guide.

---

## 🚀 Deployment

### Environment-Based Configuration
```env
NODE_ENV=production
PORT=5000
```

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure production database (MongoDB Atlas)
- [ ] Set strong `TOKEN_SECRET` (min 32 chars)
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for production domain
- [ ] Set up Redis (Redis Cloud or self-hosted)
- [ ] Configure Stripe webhook endpoint
- [ ] Set up Firebase for push notifications
- [ ] Configure email SMTP (SendGrid, Mailgun, etc.)
- [ ] Set up monitoring (Sentry, DataDog, etc.)
- [ ] Configure log rotation
- [ ] Set up database backups
- [ ] Configure CDN for static files (CloudFlare, etc.)
- [ ] Set up PM2 for process management
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up SSL/TLS certificates (Let's Encrypt)

### PM2 Deployment (Recommended)
```bash
# Install PM2 globally
npm install -g pm2

# Build production
npm run build

# Start with PM2
pm2 start dist/server.js --name geostories-api -i max

# Save PM2 config
pm2 save

# Auto-restart on reboot
pm2 startup
```

### Docker Deployment (Coming Soon)
```bash
# Build image
docker build -t geostories-backend .

# Run container
docker run -p 5000:5000 --env-file .env geostories-backend
```

---

## 🤝 Development Workflow

### Module Generation
Generate new module with all boilerplate:
```bash
npm run cModule

# Follow prompts:
# - Module name (e.g., "Product")
# - Creates: controller, service, routes, validation, docs
```

### Swagger Documentation Generation
Auto-generate Swagger docs for a module:
```bash
npm run genDoc

# Enter module name
# Updates swagger config with endpoints
```

### Postman Collection Generation
Auto-generate Postman collection from routes:
```bash
npm run genPostman

# Generates collection with all API endpoints
# Includes authentication, examples, test scripts
```

---

## 📖 Documentation

### Available Docs
- **README.md** - Project overview (this file)
- **FEATURES.md** - Detailed feature breakdown
- **ARCHITECTURE.md** - System architecture & design patterns
- **docs/STRIPE_SUBSCRIPTION_FLOW.md** - Complete Stripe integration guide
- **docs/SUBSCRIPTION_QUICK_REFERENCE.md** - Quick Stripe API reference
- **docs/POSTMAN_GENERATION.md** - Postman collection guide
- **postman/README.md** - Postman usage instructions
- **Swagger UI** - `/api-docs` endpoint

### Code Documentation
- TSDoc comments on functions
- Type definitions with interfaces
- Zod schemas for validation
- Prisma schema documentation

---

## 🛠️ Troubleshooting

### Common Issues

**Issue**: Prisma Client not found
```bash
# Solution: Regenerate Prisma client
npm run gen
```

**Issue**: Redis connection failed
```bash
# Solution: Check Redis is running
redis-cli ping
# Expected: PONG

# Or set REDIS_HOST/PORT in .env
```

**Issue**: Stripe webhook signature verification failed
```bash
# Solution: Update STRIPE_WEBHOOK_SECRET in .env
# Get it from: stripe listen --print-secret
```

**Issue**: JWT token expired
```bash
# Solution: Re-login to get new token
POST /api/v1/auth/login
```

**Issue**: File upload fails
```bash
# Solution: Check DO_SPACE_* credentials in .env
# Verify bucket exists and has write permissions
```

---

## 📊 Performance Optimization

### Implemented Optimizations
- ✅ **Database Indexes** - 15+ indexes on frequently queried fields
- ✅ **Redis Caching** - Multi-tier caching with automatic invalidation
- ✅ **Connection Pooling** - Prisma connection pooling
- ✅ **Response Compression** - gzip compression middleware
- ✅ **Pagination** - All list endpoints support pagination
- ✅ **Lazy Loading** - Relations loaded on-demand
- ✅ **Async Processing** - BullMQ for background jobs
- ✅ **Query Optimization** - Select only required fields

### Performance Metrics (Target)
- API Response Time: < 200ms (cached), < 500ms (uncached)
- Database Query Time: < 100ms
- File Upload Time: < 3s (5MB image)
- Webhook Processing: < 500ms

---

## 🔮 Roadmap

### Upcoming Features
- [ ] **Search Enhancement** - Full-text search, location-based filtering
- [ ] **Story Analytics** - Views, engagement metrics, heatmaps
- [ ] **Advanced Gamification** - Leaderboards, challenges, achievements
- [ ] **Social Sharing** - Twitter, Facebook, WhatsApp integration
- [ ] **Story Collections** - Curated story groups, playlists
- [ ] **Collaboration** - Co-authored stories, story merging
- [ ] **Media Enhancement** - Video stories, audio narration
- [ ] **AI Features** - Story recommendations, content moderation
- [ ] **Multi-language Support** - i18n, translation
- [ ] **Admin Dashboard** - Comprehensive analytics, moderation tools
- [ ] **Mobile App API** - Optimized endpoints for React Native
- [ ] **GraphQL API** - Alternative API layer
- [ ] **Microservices** - Service decomposition for scalability

### Technical Improvements
- [ ] Increase test coverage to 80%+
- [ ] Docker containerization
- [ ] Kubernetes deployment
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] API versioning (/api/v2)
- [ ] Rate limiting per user (not just IP)
- [ ] Advanced monitoring (Prometheus, Grafana)
- [ ] Load balancing configuration
- [ ] CDN integration for images
- [ ] Database sharding for scalability

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
   - Follow existing code style
   - Add tests for new features
   - Update documentation
4. **Commit your changes**
   ```bash
   git commit -m 'feat: Add amazing feature'
   ```
   Use conventional commits (feat, fix, docs, chore, etc.)
5. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
6. **Open a Pull Request**
   - Describe changes clearly
   - Reference related issues
   - Ensure CI passes

### Code Style
- Follow existing TypeScript conventions
- Use ESLint & Prettier
- Write meaningful commit messages
- Add JSDoc comments for functions
- Keep functions small and focused

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 👥 Team

- **Backend Development**: SM Tech Team
- **Architecture**: SM Tech Team
- **Database Design**: SM Tech Team
- **API Documentation**: Auto-generated + Manual

---

## 📞 Support

For questions, issues, or feature requests:
- 📧 **Email**: support@geostories.com
- 🐛 **Issues**: [GitHub Issues](https://github.com/SMTech24-official/geostories-backend/issues)
- 📖 **Documentation**: `/api-docs` endpoint
- 💬 **Discord**: [Join our community] (Coming soon)
- 🌐 **Website**: https://geostories.com (Coming soon)

---

## 🙏 Acknowledgments

- **Prisma** - Amazing ORM with excellent TypeScript support
- **Stripe** - Seamless payment integration
- **Express.js** - Minimalist web framework
- **MongoDB** - Flexible NoSQL database
- **Redis** - High-performance caching
- **Winston** - Production-grade logging
- **BullMQ** - Reliable message queue

---

## 📈 Project Stats

<div align="center">

| Metric | Count |
|--------|-------|
| 📝 **Lines of Code** | ~15,000+ |
| 🔌 **API Endpoints** | 80+ |
| 🗄️ **Database Models** | 14 |
| 📦 **Dependencies** | 50+ |
| 🧪 **Test Coverage** | 20% → 80% |
| 📚 **Documentation Pages** | 10+ |
| ⚡ **Avg Response Time** | <200ms (cached) |
| 🚀 **Uptime** | 99.9% (target) |

</div>

---

**Made with ❤️ by SM Tech Team**

*Last Updated: December 2024*
