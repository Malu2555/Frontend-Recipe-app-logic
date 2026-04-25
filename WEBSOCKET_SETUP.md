# WebSocket Configuration for Reviews

## Environment Setup

Add the following to your `.env` file (if your WebSocket server is on a different domain/port):

```
VITE_WS_URL=localhost:8000
```

Or leave it blank to use the same host as your frontend:

```
VITE_WS_URL=
```

## WebSocket URL Formats

- **Development (HTTP):** `ws://localhost:8000/ws/recipes/{recipe_id}/reviews/`
- **Production (HTTPS):** `wss://yourdomain.com/ws/recipes/{recipe_id}/reviews/`

The `useWebSocketReviews` composable automatically detects HTTPS vs HTTP and uses the correct protocol (wss vs ws).

## Backend Requirements

Your Django backend should have a WebSocket consumer at the following endpoint:

```
/ws/recipes/{recipe_id}/reviews/
```

### Expected Message Types

1. **review_list** - Initial list of reviews

   ```json
   {
     "type": "review_list",
     "reviews": [...]
   }
   ```

2. **review_created** - New review added

   ```json
   {
     "type": "review_created",
     "review": {...}
   }
   ```

3. **review_updated** - Review updated

   ```json
   {
     "type": "review_updated",
     "review": {...}
   }
   ```

4. **review_deleted** - Review deleted
   ```json
   {
     "type": "review_deleted",
     "review_id": 123
   }
   ```

## Frontend Components

### ReviewView (Main Container)

- Handles WebSocket connection
- Manages all review operations
- Shows connection status

### ReviewForm

- Form for submitting new reviews
- Validation for rating (1-5) and comment (3-500 chars)
- Shows login prompt if user not authenticated

### ReviewsList

- Displays all reviews with stars
- Edit/delete functionality for own reviews
- Real-time updates from WebSocket
- Shows "Live" indicator when connected

## Usage

```vue
<ReviewView :recipe-id="recipeId" />
```

Features include:

- ⭐ Star ratings (1-5)
- 💬 Comments with character counter
- ✏️ Edit own reviews
- 🗑️ Delete own reviews
- 🟢 Live connection status
- 🔄 Auto-reconnect on disconnect
- 📱 Responsive design
