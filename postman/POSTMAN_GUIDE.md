# 📮 Postman Collection - jayJulianPayne Backend API

## 📦 Files

- **`Complete_Backend_API.postman_collection.json`** - Complete API collection with all endpoints and exact values
- **`Local_Complete.postman_environment.json`** - Environment variables for local development

## 🚀 Quick Start

### 1. Import Collection
1. Open Postman
2. Click **Import** button
3. Select `Complete_Backend_API.postman_collection.json`
4. Click **Import**

### 2. Import Environment
1. Click on **Environments** (left sidebar)
2. Click **Import**
3. Select `Local_Complete.postman_environment.json`
4. Click **Import**
5. Select "Local Development" from environment dropdown (top right)

### 3. Update Base URL (if needed)
If your backend runs on a different port:
1. Go to **Environments** → **Local Development**
2. Update `base_url` value (default: `http://localhost:5000`)

## 🔐 Authentication Flow

### Step 1: Register
```
POST /api/v1/auth/signup
Body (JSON):
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phoneNumber": "+1234567890",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "location": "New York, USA"
}
```

### Step 2: Verify OTP
```
POST /api/v1/auth/verify-otp
Body (JSON):
{
  "email": "john@example.com",
  "otp": 123456
}
```
✅ **Token is automatically saved to environment!**

### Alternative: Login Directly
```
POST /api/v1/auth/login
Body (JSON):
{
  "email": "john@example.com",
  "password": "password123"
}
```

## 📋 Collection Structure

### 1. Authentication (7 endpoints)
- Register User
- Verify OTP
- Login
- Forgot Password
- Reset Password
- Change Password

### 2. Stories (14 endpoints)
- Create Story (Form Data with image upload)
- Get All Stories (with filters: page, limit, search, place, radius)
- Get Single Story
- Get My Stories
- Update My Story (Form Data)
- Save/Unsave Story
- Get Saved Stories
- Rate Story (Like/Dislike)
- Get Rating Stats
- **[Admin]** Update Story Status (PENDING/APPROVED/REJECTED)
- **[Admin]** Get Stories By Status
- **[Admin]** Delete Story

### 3. Comments (7 endpoints)
- Create Comment (>50 chars = 1 point)
- Create Reply
- Get All Comments
- Get Single Comment
- **[Admin]** Update Comment
- **[Admin]** Delete Comment
- Delete Reply

### 4. Reactions (6 endpoints)
- React to Story (5 reaction types)
- Remove Story Reaction
- React to Comment
- Remove Comment Reaction
- React to Reply
- Remove Reply Reaction

### 5. Points & Badges (4 endpoints)
- Share - Registration (100 points)
- Share - Story (5 points)
- Get My Stats
- Get User Stats (Public)

### 6. Users (6 endpoints)
- Get My Profile
- Update Profile (Form Data with image)
- Get All Users
- Get Single User
- **[Admin]** Ban User
- **[Admin]** Delete User

### 7. Followers (4 endpoints)
- Follow User
- Unfollow User
- Get My Followers
- Get My Following

### 8. Notifications (4 endpoints)
- Get My Notifications
- Mark as Read
- Mark All as Read
- Delete Notification

### 9. Search (3 endpoints)
- Search Stories
- Search Users
- Global Search

### 10. Upload (1 endpoint)
- Upload Image (Form Data)

### 11. Story Reports (3 endpoints)
- Report Story
- **[Admin]** Get All Reports
- **[Admin]** Delete Report

### 12. Health (1 endpoint)
- Health Check

## 🎯 Key Features

### Auto-Save Variables
The collection automatically saves important IDs to environment:
- ✅ **token** - Saved from login/register
- ✅ **userId** - Saved from login/register
- ✅ **storyId** - Saved when creating story
- ✅ **commentId** - Saved when creating comment
- ✅ **replyId** - Saved when creating reply

### Form Data Requests
Stories and Profile updates use **Form Data** with all fields:
```
Create Story:
- title: "My Amazing Story"
- description: "Detailed description..."
- tags: ["adventure", "travel", "life"]
- latitude: 40.7128
- longitude: -74.0060
- placeName: "New York City"
- isAnonymous: false
- isPGContent: false
- isRContent: false
- source: "mobile_app"
- image: [FILE]
```

### JSON Body Requests
Other endpoints use **JSON** with complete values:
```json
{
  "storyId": "{{storyId}}",
  "content": "This is a great story! I really enjoyed reading it and found it very inspiring."
}
```

## 📊 Points & Levels System

### Earning Points
- 🎁 **Registration Share**: 100 points
- 📤 **Story Share**: 5 points
- 💬 **Comment (>50 chars)**: 1 point
- ⭐ **Story Rating >79%**: rating%/2 points (via cron job)

### Levels
- Level 1: 0-199 points
- Level 2: 200-499
- Level 3: 500-999
- Level 4: 1000-1999
- Level 5: 2000-4999
- Level 6: 5000-9999
- Level 7: 10000-19999
- Level 8: 20000-49999
- Level 9: 50000-99999
- Level 10: 100000+

### Badges
- 🏆 **StoryMaster**: 50 posts that earned points
- 📝 **Storyteller**: 50 posts total
- 🌐 **Socialite**: 100 shares
- 💬 **Commentator**: 200 comments
- ❤️ **LikeLover**: 300 likes given

## 🔒 Admin Endpoints

Endpoints marked with **[Admin]** require ADMIN or SUPER_ADMIN role:
- Update Story Status
- Get Stories By Status
- Delete Story
- Update/Delete Comment
- Ban User
- Delete User
- Get All Reports
- Delete Report

## 💡 Tips

### 1. Start with Authentication
Always start by registering/logging in to get a token.

### 2. Use Variables
Use `{{variableName}}` to reference saved values:
- `{{token}}` - Your auth token
- `{{storyId}}` - Last created story ID
- `{{userId}}` - Your user ID

### 3. File Uploads
For form-data with files:
1. Select "Form Data" in Body
2. Find the field with type "file"
3. Click "Select Files" to choose your image

### 4. Test the Flow
Recommended testing order:
1. Register → Verify OTP
2. Create Story
3. Rate Story (Like)
4. Comment on Story (>50 chars for points)
5. Share Story (earn 5 points)
6. Check Stats (see points, level, badges)

## 🐛 Troubleshooting

### Token Not Saved?
1. Check if you're using "Local Development" environment
2. Re-run login request
3. Manually copy token from response to environment

### Image Upload Not Working?
1. Make sure Content-Type header is NOT set (Postman auto-sets for form-data)
2. Select actual file from your computer
3. Check file size (max 5MB typically)

### 401 Unauthorized?
1. Check if token is saved in environment
2. Verify environment is selected (top right dropdown)
3. Re-login to get fresh token

## 📞 Support

For issues or questions about the API, contact the development team.

---

**Last Updated**: November 19, 2025  
**API Version**: v1  
**Total Endpoints**: 60+
