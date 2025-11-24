# Story Filtering & Sorting Documentation

## Overview
The Story API now supports multiple sorting options via the `sortBy` query parameter.

## API Endpoint
```
GET /api/v1/stories?sortBy={sortType}
```

## Supported Sort Types

### 1. **newest** (Default)
- Sorts stories by creation date (newest first)
- Database-level sorting: `ORDER BY createdAt DESC`
- Example: `/api/v1/stories?sortBy=newest`

### 2. **oldest**
- Sorts stories by creation date (oldest first)
- Database-level sorting: `ORDER BY createdAt ASC`
- Example: `/api/v1/stories?sortBy=oldest`

### 3. **topRated**
- Sorts by like percentage (highest rated first)
- Calculated from: `(likes / (likes + dislikes)) * 100`
- Memory sorting after enrichment
- Example: `/api/v1/stories?sortBy=topRated`

### 4. **trending**
- Sorts by average reaction score (highest engagement first)
- Uses weighted reaction system:
  - UNLIKE: 0
  - LIKE_LOW: 25
  - LIKE_MEDIUM: 50
  - LIKE_HIGH: 75
  - LIKE_VERY_HIGH: 100
- Memory sorting after enrichment
- Example: `/api/v1/stories?sortBy=trending`

### 5. **mostLiked**
- Sorts by total number of likes (most liked first)
- Database-level sorting: `ORDER BY likes DESC`
- Example: `/api/v1/stories?sortBy=mostLiked`

### 6. **mostCommented**
- Sorts by total number of comments (most discussed first)
- Memory sorting after enrichment
- Example: `/api/v1/stories?sortBy=mostCommented`

## Query Parameter Combinations

### Basic Sorting
```
GET /api/v1/stories?sortBy=topRated
```

### Sorting with Pagination
```
GET /api/v1/stories?sortBy=trending&page=1&limit=20
```

### Sorting with Search
```
GET /api/v1/stories?sortBy=newest&search=adventure
```

### Sorting with Location Filter
```
GET /api/v1/stories?sortBy=topRated&place=New+York&radius=10
```

### Sorting with Status Filter
```
GET /api/v1/stories?sortBy=mostCommented&status=APPROVED
```

### Sorting with User Filter
```
GET /api/v1/stories?sortBy=newest&userId=user123
```

## Response Structure

Each story in the response includes:

```json
{
  "id": "story_id",
  "title": "Story Title",
  "description": "Story content...",
  "image": "image_url",
  "rating": {
    "likes": 150,
    "dislikes": 10,
    "totalRatings": 160,
    "likePercentage": 93.75
  },
  "reactionStats": {
    "averageScore": 82.5,
    "averageReactionType": "LIKE_VERY_HIGH",
    "totalReactions": 200,
    "reactionBreakdown": {
      "UNLIKE": 5,
      "LIKE_LOW": 15,
      "LIKE_MEDIUM": 30,
      "LIKE_HIGH": 50,
      "LIKE_VERY_HIGH": 100
    }
  },
  "totalLikes": 200,
  "totalComments": 45,
  "timeAgo": "2 hours ago",
  "distance": "1.5 miles away",
  "isFollowing": true,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T12:00:00Z"
}
```

## Implementation Details

### Database-Level Sorting
Used for: `newest`, `oldest`, `mostLiked`
- More efficient for large datasets
- Sorting happens in MongoDB/Prisma query
- Lower memory usage

### Memory-Level Sorting
Used for: `topRated`, `trending`, `mostCommented`
- Required for calculated fields (rating percentage, reaction scores)
- Applied after data enrichment
- Allows complex sorting logic

## Performance Considerations

1. **Database Sorting** (newest, oldest, mostLiked)
   - Best performance
   - Use for real-time heavy traffic

2. **Memory Sorting** (topRated, trending, mostCommented)
   - Slightly slower for large result sets
   - Consider caching for frequently accessed sorted lists
   - Already enriched with user-specific data (distance, isFollowing)

## Example Use Cases

### 1. Discover Top Content
```
GET /api/v1/stories?sortBy=topRated&limit=10
```
Show the 10 highest-rated stories

### 2. What's Trending Now
```
GET /api/v1/stories?sortBy=trending&limit=20
```
Display most engaging content based on reaction quality

### 3. Latest Updates
```
GET /api/v1/stories?sortBy=newest&page=1&limit=15
```
Show most recent stories (default behavior)

### 4. Most Discussed Topics
```
GET /api/v1/stories?sortBy=mostCommented&limit=10
```
Find stories with most active discussions

### 5. Popular in Your Area
```
GET /api/v1/stories?sortBy=topRated&place=Boston&radius=5
```
Top-rated stories within 5 miles of Boston

## Notes

- If no `sortBy` parameter is provided, defaults to `newest`
- All sorting options respect existing filters (status, search, location, etc.)
- Pagination works consistently across all sort types
- User-specific data (isFollowing, distance) is calculated regardless of sort type
