# Comments & Collaboration System

## Overview

A full-featured commenting system with @mentions, threaded replies, and real-time notifications for NexSolve AI.

## Features

- ✅ Create, edit, and delete comments
- ✅ Threaded replies (nested conversations)
- ✅ @mention teammates with autocomplete
- ✅ Soft delete (comments can be recovered)
- ✅ Real-time notifications for mentions and replies
- ✅ Permission-based access (team members only)
- ✅ Character limit (2000 chars per comment)
- ✅ Pagination support

## Database Schema

### Comment Model

- `id` - Unique identifier
- `problemId` - Associated problem
- `nodeId` - Optional: specific problem node
- `parentId` - For threaded replies
- `content` - Comment text (max 2000 chars)
- `userId` - Comment author
- `createdAt` - Creation timestamp
- `updatedAt` - Last edit timestamp
- `deletedAt` - Soft delete timestamp

### Mention Model

- `id` - Unique identifier
- `commentId` - Associated comment
- `mentionedUserId` - User who was mentioned
- `notified` - Whether notification was sent

### Notification Model

- `id` - Unique identifier
- `userId` - Recipient
- `type` - Notification type (mention, comment_reply, etc.)
- `title` - Notification title
- `message` - Notification message
- `link` - URL to navigate to
- `read` - Read status

## API Endpoints

### POST /api/comments

Create a new comment.

**Request Body:**

```json
{
  "problemId": "string",
  "nodeId": "string (optional)",
  "content": "string (1-2000 chars)",
  "parentId": "string (optional)"
}
```

**Response:** `201 Created`

```json
{
  "id": "string",
  "content": "string",
  "userId": "string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "image": "string"
  },
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```

### GET /api/comments

List comments for a problem or node.

**Query Parameters:**

- `problemId` - Filter by problem (required if nodeId not provided)
- `nodeId` - Filter by node (optional)
- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 50)

**Response:** `200 OK`

```json
{
  "comments": [
    {
      "id": "string",
      "content": "string",
      "user": { ... },
      "replies": [ ... ],
      "mentions": [ ... ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 50,
    "total": 100,
    "totalPages": 2
  }
}
```

### PATCH /api/comments/[id]

Edit your own comment.

**Request Body:**

```json
{
  "content": "string (1-2000 chars)"
}
```

**Response:** `200 OK` (updated comment)

### DELETE /api/comments/[id]

Soft delete your own comment.

**Response:** `200 OK`

```json
{
  "success": true,
  "id": "string"
}
```

### POST /api/comments/[id]/reply

Reply to a comment.

**Request Body:**

```json
{
  "content": "string (1-2000 chars)"
}
```

**Response:** `201 Created` (new reply comment)

## UI Components

### CommentThread

Main component that displays all comments for a problem/node.

**Usage:**

```tsx
import { CommentThread } from "@/components/comments";

<CommentThread
  problemId="problem-123"
  nodeId="node-456" // optional
/>;
```

### CommentInput

Input field with @mention autocomplete.

**Features:**

- Character counter (0/2000)
- @mention autocomplete dropdown
- Keyboard shortcuts (Ctrl+Enter to submit)
- Cancel button for edit/reply mode

### CommentItem

Individual comment display with actions.

**Features:**

- User avatar and name
- Timestamp with "edited" indicator
- Reply, Edit, Delete actions
- Nested replies display
- Highlighted @mentions

### MentionAutocomplete

Dropdown for @mention suggestions.

**Features:**

- Keyboard navigation (↑↓ arrows)
- Enter to select
- Escape to close
- Filters by username

## @Mention System

### How It Works

1. User types `@` in comment input
2. Autocomplete dropdown appears
3. User selects a teammate
4. On submit, backend parses `@username` patterns
5. Creates `Mention` records in database
6. Sends notifications to mentioned users

### Mention Parsing

The `parseMentions()` utility extracts usernames:

```typescript
parseMentions("Hey @john and @jane, check this out");
// Returns: ["john", "jane"]
```

**Regex:** `/@(\w+)/g`

- Matches: `@username`, `@user_name`, `@user123`
- Ignores: Email addresses like `john@example.com`

## Notifications

When a user is mentioned or receives a reply:

1. `Notification` record created in database
2. Notification includes:
   - Title: "You were mentioned" or "New reply to your comment"
   - Message: Who mentioned/replied
   - Link: Direct link to the problem

**Future Enhancement:** Real-time push notifications via WebSocket or Pusher.

## Permissions

- Users can only comment on problems they own or are team members of
- Users can only edit/delete their own comments
- Soft delete preserves comment history
- Team members can see all comments on team problems

## Testing

### Unit Tests

- `__tests__/unit/parse-mentions.test.ts` - Mention parsing logic

### Integration Tests

- `__tests__/integration/comments-api.test.ts` - API endpoint tests

**Run tests:**

```bash
npm run test
```

## Future Enhancements

- [ ] Rich text editor (bold, italic, code blocks)
- [ ] File attachments in comments
- [ ] Emoji reactions
- [ ] Comment search
- [ ] Email notifications
- [ ] Real-time updates via WebSocket
- [ ] Comment moderation (admin features)
- [ ] Export comments to PDF/Markdown

## Troubleshooting

### Comments not loading

- Check browser console for API errors
- Verify user has access to the problem
- Check database connection

### Mentions not working

- Ensure mentioned user exists in the system
- Verify username matches exactly (case-sensitive)
- Check notification records in database

### Performance issues

- Enable pagination for large comment threads
- Add database indexes on frequently queried fields
- Consider caching for read-heavy workloads
