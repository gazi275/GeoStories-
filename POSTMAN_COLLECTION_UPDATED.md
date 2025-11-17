# Postman Collection - Successfully Updated! ✅

## Overview
Postman collection has been **automatically generated** with all **74 API endpoints** from **13 modules**.

---

## 📊 Collection Statistics

### Total Coverage
- **Modules**: 13
- **Total Endpoints**: 74
- **File Size**: 6,953 lines
- **Generated**: November 17, 2025, 8:31:19 AM

### Module Breakdown

| Module | Endpoints | Description |
|--------|-----------|-------------|
| **Auth** | 7 | Login, register, password reset, verify |
| **Comment** ✅ | 7 | Create comment, reply, get all, update, delete |
| **Follower** ✅ | 6 | Follow/unfollow, get followers/following |
| **Health** | 4 | Health check endpoints |
| **Notifications** ✅ | 7 | Send, get, mark as read, unread count |
| **Payment** | 4 | Payment processing endpoints |
| **Reaction** ✅ | 6 | React to stories, comments, replies |
| **Search** | 3 | Search functionality |
| **Story** ✅ | 13 | Create, get, save, approve, reject, publish |
| **StoryReport** | 5 | Report stories, admin management |
| **Upload** | 1 | File upload |
| **User** | 7 | User profile, update, get users |
| **Webhook** | 4 | Webhook handlers |

**✅ = New/Enhanced Modules**

---

## 🎯 Story Module Endpoints (13 Total)

### Public Endpoints
1. **GET** `/api/Story/` - Get all stories
   - Query params: `page`, `limit`, `place`, `radius`, `search`
   
2. **GET** `/api/Story/:id` - Get single story with full details
   
3. **POST** `/api/Story/` - Create story (anonymous or authenticated)

### Authenticated User Endpoints
4. **GET** `/api/Story/my/stories` - Get my stories
   
5. **POST** `/api/Story/save` - Save a story
   - Body: `{ "storyId": "..." }`
   
6. **POST** `/api/Story/unsave` - Unsave a story
   - Body: `{ "storyId": "..." }`
   
7. **GET** `/api/Story/my/saved` - Get my saved stories

### Admin Endpoints
8. **POST** `/api/Story/:id/approve` - Approve story
   
9. **POST** `/api/Story/:id/reject` - Reject story
   
10. **POST** `/api/Story/:id/publish` - Publish story
    
11. **POST** `/api/Story/:id/unpublish` - Unpublish story
    
12. **PATCH** `/api/Story/:id` - Update story
    
13. **DELETE** `/api/Story/:id` - Delete story

---

## 🎯 Follower Module Endpoints (6 Total)

1. **POST** `/api/follower/follow` - Follow a user
   - Body: `{ "followeeId": "user_id" }`
   
2. **POST** `/api/follower/unfollow` - Unfollow a user
   - Body: `{ "followeeId": "user_id" }`
   
3. **GET** `/api/follower/my-followers` - Get my followers
   
4. **GET** `/api/follower/my-following` - Get who I'm following
   
5. **GET** `/api/follower/:id/followers` - Get user's followers
   
6. **GET** `/api/follower/:id/following` - Get user's following

---

## 🎯 Reaction Module Endpoints (6 Total)

1. **POST** `/api/reaction/story` - React to story
   - Body: `{ "storyId": "...", "type": "LIKE" }`
   - Types: LIKE, LOVE, HAHA, WOW, SAD, ANGRY
   
2. **DELETE** `/api/reaction/story` - Remove story reaction
   - Body: `{ "storyId": "..." }`
   
3. **POST** `/api/reaction/comment` - React to comment
   - Body: `{ "commentId": "...", "type": "LOVE" }`
   
4. **DELETE** `/api/reaction/comment` - Remove comment reaction
   
5. **POST** `/api/reaction/reply` - React to reply
   - Body: `{ "replyId": "...", "type": "HAHA" }`
   
6. **DELETE** `/api/reaction/reply` - Remove reply reaction

---

## 🎯 Comment Module Endpoints (7 Total)

1. **POST** `/api/comment/` - Create comment on story
   - Body: `{ "storyId": "...", "content": "Great story!" }`
   
2. **POST** `/api/comment/reply` - Reply to comment
   - Body: `{ "commentId": "...", "content": "Thanks!" }`
   
3. **GET** `/api/comment/` - Get all comments
   
4. **GET** `/api/comment/:id` - Get single comment with replies
   
5. **PATCH** `/api/comment/:id` - Update comment
   
6. **DELETE** `/api/comment/:id` - Delete comment
   
7. **DELETE** `/api/comment/reply/:id` - Delete reply

---

## 🎯 Notification Module Endpoints (7 Total)

1. **POST** `/api/notifications/send-notification/:userId` - Send to single user
   
2. **POST** `/api/notifications/send-notification` - Send to all users
   
3. **GET** `/api/notifications/` - Get my notifications
   
4. **GET** `/api/notifications/unread-count` ✅ - Get unread count
   
5. **GET** `/api/notifications/:notificationId` - Get single notification
   
6. **PATCH** `/api/notifications/:id/read` ✅ - Mark as read
   
7. **PATCH** `/api/notifications/read-all` ✅ - Mark all as read

**✅ = Newly Added Endpoints**

---

## 🎯 Features Included in Collection

### Auto-Generated Features
✅ **Smart Request Bodies** - Pre-filled with sample data
✅ **Query Parameters** - All optional params included with descriptions
✅ **Path Variables** - Auto-detected from route patterns
✅ **Authentication** - Bearer token setup on protected routes
✅ **Test Scripts** - Comprehensive validation for each request
✅ **Auto-Save IDs** - Automatically saves resource IDs to environment

### Test Scripts Include
- ✅ Status code validation (200/201)
- ✅ Response time validation (<2000ms)
- ✅ Response structure validation
- ✅ Auto-save authentication tokens
- ✅ Auto-save created resource IDs
- ✅ Environment variable management

---

## 📁 Collection Files

### Main Collection
**File**: `postman/jayJulianpayne_Backend_API.postman_collection.json`
- Size: 6,953 lines
- Format: Postman Collection v2.1.0
- Auto-generated: ✅

### Environment Files
1. **Local Environment**
   - File: `postman/Local.postman_environment.json`
   - Base URL: `http://localhost:5000`
   
2. **Production Environment**
   - File: `postman/Production.postman_environment.json`
   - Base URL: `https://your-production-url.com`

---

## 🚀 How to Use

### Step 1: Import Collection
1. Open Postman Desktop or Web
2. Click **Import** button
3. Select `jayJulianpayne_Backend_API.postman_collection.json`
4. Click **Import**

### Step 2: Import Environment
1. Click **Import** again
2. Select `Local.postman_environment.json` or `Production.postman_environment.json`
3. Click **Import**
4. Select the environment from dropdown (top-right corner)

### Step 3: Get Authentication Token
1. Go to **Auth** folder
2. Run **Post Login** request with valid credentials
3. Token will be **automatically saved** to environment
4. All subsequent requests will use this token

### Step 4: Test Endpoints
Now you can test all endpoints! The collection is organized by module.

---

## 📝 Sample Request Examples

### Create Anonymous Story
```json
POST /api/Story/
{
  "title": "Beautiful Sunset in Cox's Bazar",
  "description": "Witnessed an amazing sunset!",
  "latitude": 21.4272,
  "longitude": 92.0058,
  "placeName": "Cox's Bazar",
  "isAnonymous": true,
  "tags": ["sunset", "beach", "nature"]
}
```

### Search Stories by Location
```
GET /api/Story/?place=Dhaka&radius=2&page=1&limit=10
```

### Follow User
```json
POST /api/follower/follow
{
  "followeeId": "user_id_here"
}
```

### React to Story
```json
POST /api/reaction/story
{
  "storyId": "story_id_here",
  "type": "LOVE"
}
```

### Mark All Notifications as Read
```
PATCH /api/notifications/read-all
```

---

## 🔄 Regenerate Collection

When you add new routes or modify existing ones:

```bash
npm run genPostman
```

This will:
1. Scan all route files in `src/app/modules/`
2. Detect all endpoints automatically
3. Generate request bodies based on validation schemas
4. Create/update the Postman collection
5. Preserve your environment files

---

## 🎨 Collection Organization

The collection is organized into folders by module:

```
jayJulianpayne Backend API/
├── Auth/
│   ├── Post Login
│   ├── Post Register
│   └── ...
├── Story/ ✅ NEW
│   ├── Get All
│   ├── Get By ID
│   ├── Post Create
│   ├── Get My Stories
│   ├── Post Save
│   ├── Post Unsave
│   ├── Get My Saved
│   ├── Post Approve (Admin)
│   ├── Post Reject (Admin)
│   └── ...
├── Follower/ ✅ NEW
│   ├── Post Follow
│   ├── Post Unfollow
│   └── ...
├── Reaction/ ✅ NEW
│   ├── Post Story Reaction
│   ├── Delete Story Reaction
│   └── ...
├── Comment/ ✅ ENHANCED
│   ├── Post Create
│   ├── Post Reply ✅ NEW
│   ├── Delete Reply ✅ NEW
│   └── ...
├── Notifications/ ✅ ENHANCED
│   ├── Get Unread Count ✅ NEW
│   ├── Patch Mark as Read ✅ NEW
│   ├── Patch Mark All Read ✅ NEW
│   └── ...
└── User/
    └── ...
```

---

## ✅ Verification Checklist

- [x] All 74 endpoints included
- [x] Story module (13 endpoints) ✅
- [x] Follower module (6 endpoints) ✅
- [x] Reaction module (6 endpoints) ✅
- [x] Comment module (7 endpoints including reply) ✅
- [x] Notification module (7 endpoints including mark-as-read) ✅
- [x] Request bodies pre-filled with sample data
- [x] Authentication setup on protected routes
- [x] Test scripts for all requests
- [x] Auto-save functionality for tokens and IDs
- [x] Environment variables configured
- [x] Query parameters documented
- [x] Path variables placeholders
- [x] Role-based access noted

---

## 🎉 Summary

### What's Included
✅ **74 API endpoints** from 13 modules
✅ **13 Story endpoints** (anonymous posting, geospatial search, save/unsave, admin controls)
✅ **6 Follower endpoints** (follow system)
✅ **6 Reaction endpoints** (multi-type reactions)
✅ **7 Comment endpoints** (with reply support)
✅ **7 Notification endpoints** (with mark-as-read)
✅ **Auto-generated** request bodies
✅ **Comprehensive** test scripts
✅ **Environment** file support

### Ready to Use
- Import collection into Postman
- Select Local or Production environment
- Login to get authentication token
- Start testing all endpoints immediately!

### Regeneration
When you create new modules or modify routes, just run:
```bash
npm run genPostman
```

---

**Collection Updated Successfully!** 🎉
**File**: `postman/jayJulianpayne_Backend_API.postman_collection.json`
**Total Endpoints**: 74
**Status**: ✅ Ready to Import and Test
