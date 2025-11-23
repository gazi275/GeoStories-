# Comment Report API Documentation

## Overview
The Comment Report system allows users to report inappropriate comments and admins to manage these reports. Similar to the Story Report system, it provides comprehensive reporting and moderation capabilities.

## Features
- ✅ Users can report comments with reason and optional notes
- ✅ Prevents duplicate reports (same user cannot report same comment twice)
- ✅ Admins can view all reported comments
- ✅ Admins can delete individual reports
- ✅ Admins can delete the reported comment (cascades and deletes all related reports)
- ✅ Full pagination support
- ✅ Filter reports by commentId

## Database Schema

```prisma
model CommentReport {
  id         String   @id @default(auto()) @map("_id") @db.ObjectId
  commentId  String   @db.ObjectId
  userId     String   @db.ObjectId
  reason     String
  notes      String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  comment    Comment  @relation(fields: [commentId], references: [id], onDelete: Cascade)
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("commentReports")
}
```

## API Endpoints

### 1. Report a Comment (User)
**POST** `/api/v1/comment-reports`

**Auth Required:** Yes (Any authenticated user)

**Request Body:**
```json
{
  "commentId": "comment_id_here",
  "reason": "This comment contains inappropriate content",
  "notes": "Additional details about the report (optional)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Comment reported successfully",
  "data": {
    "id": "report_id",
    "commentId": "comment_id",
    "userId": "user_id",
    "reason": "This comment contains inappropriate content",
    "notes": "Additional details",
    "createdAt": "2025-11-23T10:30:00.000Z",
    "updatedAt": "2025-11-23T10:30:00.000Z",
    "comment": {
      "id": "comment_id",
      "content": "Comment text here",
      "storyId": "story_id",
      "userId": "comment_author_id",
      "createdAt": "2025-11-20T08:00:00.000Z"
    },
    "user": {
      "id": "reporter_user_id",
      "name": "Reporter Name",
      "email": "reporter@example.com",
      "image": "profile_image_url"
    }
  }
}
```

**Error Responses:**
- `404` - Comment not found
- `400` - You have already reported this comment
- `400` - Reason must be at least 5 characters

---

### 2. Get All Reported Comments (Admin)
**GET** `/api/v1/comment-reports?page=1&limit=10&commentId=specific_comment_id`

**Auth Required:** Yes (ADMIN or SUPER_ADMIN only)

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `commentId` (optional): Filter reports for a specific comment

**Success Response (200):**
```json
{
  "success": true,
  "message": "Comment reports retrieved successfully",
  "data": {
    "meta": {
      "page": 1,
      "limit": 10,
      "totalCount": 25,
      "totalPages": 3
    },
    "data": [
      {
        "id": "report_id",
        "commentId": "comment_id",
        "userId": "user_id",
        "reason": "Spam content",
        "notes": "Multiple spam links",
        "createdAt": "2025-11-23T10:30:00.000Z",
        "updatedAt": "2025-11-23T10:30:00.000Z",
        "comment": {
          "id": "comment_id",
          "content": "Comment text",
          "storyId": "story_id",
          "userId": "comment_author_id",
          "createdAt": "2025-11-20T08:00:00.000Z",
          "user": {
            "id": "comment_author_id",
            "name": "Comment Author",
            "email": "author@example.com",
            "image": "author_image"
          }
        },
        "user": {
          "id": "reporter_id",
          "name": "Reporter Name",
          "email": "reporter@example.com",
          "image": "reporter_image"
        }
      }
    ]
  }
}
```

---

### 3. Get Single Comment Report (Admin)
**GET** `/api/v1/comment-reports/:id`

**Auth Required:** Yes (ADMIN or SUPER_ADMIN only)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Comment report retrieved successfully",
  "data": {
    "id": "report_id",
    "commentId": "comment_id",
    "userId": "user_id",
    "reason": "Inappropriate content",
    "notes": "Contains offensive language",
    "createdAt": "2025-11-23T10:30:00.000Z",
    "updatedAt": "2025-11-23T10:30:00.000Z",
    "comment": {
      "id": "comment_id",
      "content": "Comment text here",
      "storyId": "story_id",
      "userId": "comment_author_id",
      "createdAt": "2025-11-20T08:00:00.000Z",
      "user": {
        "id": "comment_author_id",
        "name": "Comment Author",
        "email": "author@example.com",
        "image": "author_image"
      }
    },
    "user": {
      "id": "reporter_id",
      "name": "Reporter Name",
      "email": "reporter@example.com",
      "image": "reporter_image"
    }
  }
}
```

**Error Response:**
- `404` - Comment report not found

---

### 4. Delete a Report (Admin)
**DELETE** `/api/v1/comment-reports/report/:id`

**Auth Required:** Yes (ADMIN or SUPER_ADMIN only)

**Description:** Deletes the report but keeps the comment

**Success Response (200):**
```json
{
  "success": true,
  "message": "Comment report deleted successfully",
  "data": {
    "id": "report_id",
    "commentId": "comment_id",
    "userId": "user_id",
    "reason": "Spam content",
    "notes": "False report",
    "createdAt": "2025-11-23T10:30:00.000Z",
    "updatedAt": "2025-11-23T10:30:00.000Z"
  }
}
```

**Error Response:**
- `404` - Comment report not found

---

### 5. Delete Reported Comment (Admin)
**DELETE** `/api/v1/comment-reports/comment/:commentId`

**Auth Required:** Yes (ADMIN or SUPER_ADMIN only)

**Description:** Deletes the comment and all its reports (cascades automatically)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Reported comment deleted successfully",
  "data": {
    "message": "Comment and all related reports deleted successfully"
  }
}
```

**Error Response:**
- `404` - Comment not found

---

## Usage Examples

### Report a Comment (Postman/cURL)

```bash
POST {{base_url}}/api/v1/comment-reports
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "commentId": "{{commentId}}",
  "reason": "This comment contains spam and inappropriate links",
  "notes": "Multiple promotional links detected"
}
```

### Get All Reported Comments (Admin)

```bash
GET {{base_url}}/api/v1/comment-reports?page=1&limit=20
Authorization: Bearer {{admin_token}}
```

### Delete a Specific Comment

```bash
DELETE {{base_url}}/api/v1/comment-reports/comment/{{commentId}}
Authorization: Bearer {{admin_token}}
```

---

## Validation Rules

### Report Comment
- `commentId`: Required, must be a valid ObjectId
- `reason`: Required, minimum 5 characters
- `notes`: Optional, string

---

## Business Logic

1. **Duplicate Prevention**: A user cannot report the same comment multiple times
2. **Cascade Deletion**: When a comment is deleted, all its reports are automatically deleted
3. **Comment Validation**: System verifies comment exists before creating report
4. **Admin Only Actions**: Only admins can view reports and delete comments
5. **Report Ordering**: Reports are ordered by creation date (newest first)

---

## Cache Invalidation

The following cache patterns are cleared after mutations:
- `cache:*/api/v1/comment-reports*` - After creating/deleting reports
- `cache:*/api/v1/comments*` - After deleting comments
- `cache:*/api/v1/stories*` - After deleting comments (affects story comment counts)

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error message here",
  "errorSources": ["Error details"],
  "stack": "Stack trace (development only)"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created (for new reports)
- `400` - Bad Request (validation errors, duplicate reports)
- `401` - Unauthorized (no token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (comment/report not found)
- `500` - Internal Server Error

---

## Integration Notes

### Frontend Integration
```javascript
// Report a comment
const reportComment = async (commentId, reason, notes) => {
  const response = await fetch(`${API_URL}/api/v1/comment-reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ commentId, reason, notes })
  });
  return response.json();
};

// Admin: Get all reported comments
const getReportedComments = async (page = 1, limit = 10) => {
  const response = await fetch(
    `${API_URL}/api/v1/comment-reports?page=${page}&limit=${limit}`,
    {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }
  );
  return response.json();
};

// Admin: Delete reported comment
const deleteReportedComment = async (commentId) => {
  const response = await fetch(
    `${API_URL}/api/v1/comment-reports/comment/${commentId}`,
    {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }
  );
  return response.json();
};
```

---

## Testing Checklist

- [ ] User can report a comment
- [ ] User cannot report same comment twice
- [ ] Cannot report non-existent comment
- [ ] Admin can view all reports
- [ ] Admin can filter reports by commentId
- [ ] Admin can delete individual reports
- [ ] Admin can delete reported comments
- [ ] Reports are deleted when comment is deleted (cascade)
- [ ] Pagination works correctly
- [ ] Non-admin users cannot access admin endpoints
- [ ] Cache is invalidated after mutations

---

## Related Modules

- **Comment Module**: Source of comments being reported
- **Story Report Module**: Similar reporting system for stories
- **User Module**: Reporter and comment author information
- **Notification Module**: Could be integrated to notify comment authors

---

## Future Enhancements

- [ ] Add notification to comment author when their comment is reported
- [ ] Add comment status (e.g., "under_review", "approved", "removed")
- [ ] Add report statistics/analytics
- [ ] Add bulk actions for admins
- [ ] Add report categories/types
- [ ] Add auto-moderation based on report count
- [ ] Add appeal system for deleted comments
