# API Documentation

REST API documentation for NexSolve AI platform.

## Base URL

- **Development:** `http://localhost:3000`
- **Production:** `https://yourdomain.com`

## Authentication

Most endpoints require authentication via NextAuth session or API key.

### Session Authentication (Web)

Handled automatically by NextAuth.js. Include session cookie in requests.

### API Key Authentication (Programmatic)

**Enterprise only.** Include API key in Authorization header:

```
Authorization: Bearer nxs_your_api_key_here
```

Generate API keys at: `/dashboard/settings/api-keys`

---

## Rate Limiting

- **Free tier:** Limited by credits (10/month)
- **Pro tier:** Limited by monthly budget ($100/month default)
- **Enterprise tier:** No limits

---

## Endpoints

### Authentication

#### Register New User

```http
POST /api/auth/register
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:** `201 Created`

```json
{
  "user": {
    "id": "cuid_123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

---

### Problems

#### List Problems

```http
GET /api/problems?status={status}&cursor={cursor}&limit={limit}
```

**Query Parameters:**

- `status` (optional): `DRAFT`, `IN_PROGRESS`, `SOLVED`, `ARCHIVED`
- `cursor` (optional): Pagination cursor (ISO date string)
- `limit` (optional): Results per page (default: 20, max: 100)

**Response:** `200 OK`

```json
{
  "problems": [
    {
      "id": "cuid_123",
      "title": "Optimize database queries",
      "description": "Need to improve query performance...",
      "status": "IN_PROGRESS",
      "createdAt": "2025-01-15T10:00:00Z",
      "updatedAt": "2025-01-16T14:30:00Z"
    }
  ],
  "nextCursor": "2025-01-16T14:30:00Z",
  "hasMore": true
}
```

#### Create Problem

```http
POST /api/problems
```

**Request Body:**

```json
{
  "title": "Improve user onboarding",
  "description": "Users are confused during the first-time setup..."
}
```

**Response:** `200 OK`

```json
{
  "id": "cuid_123",
  "title": "Improve user onboarding",
  "description": "Users are confused...",
  "status": "DRAFT",
  "treeData": {
    "id": "root",
    "title": "Improve user onboarding",
    "description": "Break down into steps...",
    "children": [...]
  },
  "userId": "user_123",
  "createdAt": "2025-01-17T10:00:00Z"
}
```

**Notes:**

- AI automatically decomposes problem into tree structure
- Consumes 1 credit (Free tier) or counts toward budget (Pro tier)

#### Get Problem Details

```http
GET /api/problems/{id}
```

**Response:** `200 OK`

```json
{
  "id": "cuid_123",
  "title": "Improve user onboarding",
  "description": "Users are confused...",
  "status": "IN_PROGRESS",
  "treeData": { ... },
  "userId": "user_123",
  "teamId": null,
  "createdAt": "2025-01-17T10:00:00Z",
  "updatedAt": "2025-01-17T12:00:00Z"
}
```

#### Update Problem

```http
PATCH /api/problems/{id}
```

**Request Body:**

```json
{
  "status": "SOLVED",
  "title": "Updated title"
}
```

**Response:** `200 OK`

#### Delete Problem

```http
DELETE /api/problems/{id}
```

**Response:** `200 OK`

---

### Solutions

#### Generate Solution

```http
POST /api/problems/{id}/solutions
```

**Request Body:**

```json
{
  "nodeId": "node_123",
  "nodeDescription": "Create a tutorial wizard"
}
```

**Response:** Streaming (Server-Sent Events)

```
data: {"token":"To"}
data: {"token":" create"}
data: {"token":" a tutorial"}
...
data: [DONE]
data: {"usage":{"inputTokens":150,"outputTokens":800,"tokensUsed":950,"model":"claude-sonnet-4-20250514","provider":"anthropic"}}
data: {"solution":{"id":"sol_123","problemId":"prob_123","nodeId":"node_123","content":"...","version":1}}
```

**Notes:**

- Returns cached response if available (no charge)
- Streams response in real-time for new solutions
- Consumes 1 credit per new solution

#### Get Solutions for Node

```http
GET /api/problems/{id}/solutions?nodeId={nodeId}
```

**Response:** `200 OK`

```json
[
  {
    "id": "sol_123",
    "problemId": "prob_123",
    "nodeId": "node_123",
    "content": "Detailed solution content...",
    "version": 2,
    "isActive": true,
    "createdAt": "2025-01-17T10:30:00Z"
  },
  {
    "id": "sol_122",
    "nodeId": "node_123",
    "content": "Previous version...",
    "version": 1,
    "isActive": false
  }
]
```

---

### Comments

#### Add Comment

```http
POST /api/comments
```

**Request Body:**

```json
{
  "problemId": "prob_123",
  "nodeId": "node_123",
  "content": "Great solution! @username what do you think?"
}
```

**Response:** `201 Created`

#### Reply to Comment

```http
POST /api/comments/{id}/reply
```

**Request Body:**

```json
{
  "content": "I agree with this approach."
}
```

---

### Attachments

#### Upload File

```http
POST /api/attachments/upload
```

**Request:** `multipart/form-data`

- `file`: File to upload
- `problemId`: Problem ID
- `nodeId` (optional): Node ID

**Response:** `200 OK`

```json
{
  "id": "attach_123",
  "filename": "diagram.png",
  "originalName": "architecture-diagram.png",
  "fileUrl": "https://blob.vercel-storage.com/...",
  "fileSize": 125440,
  "mimeType": "image/png"
}
```

---

### Teams

#### Create Team

```http
POST /api/teams
```

**Request Body:**

```json
{
  "name": "Engineering Team"
}
```

#### Invite Team Member

```http
POST /api/teams/{id}/invite
```

**Request Body:**

```json
{
  "email": "member@example.com",
  "role": "EDITOR"
}
```

**Roles:** `OWNER`, `EDITOR`, `VIEWER`

---

### Analytics

#### Get User Stats

```http
GET /api/user/stats
```

**Response:** `200 OK`

```json
{
  "totalProblems": 15,
  "solvedProblems": 8,
  "totalSolutions": 42,
  "aiCallsThisMonth": 67,
  "creditsRemaining": 5
}
```

#### Get Analytics Dashboard

```http
GET /api/analytics/user
```

**Response:** Comprehensive analytics data for charts and reports.

---

### Subscriptions

#### Create Checkout Session

```http
POST /api/stripe/checkout
```

**Request Body:**

```json
{
  "priceId": "price_pro_monthly",
  "successUrl": "https://yourdomain.com/dashboard",
  "cancelUrl": "https://yourdomain.com/pricing"
}
```

**Response:** `200 OK`

```json
{
  "url": "https://checkout.stripe.com/..."
}
```

#### Open Customer Portal

```http
POST /api/stripe/portal
```

**Response:** `200 OK`

```json
{
  "url": "https://billing.stripe.com/..."
}
```

---

### API Keys (Enterprise)

#### Create API Key

```http
POST /api/keys
```

**Request Body:**

```json
{
  "name": "Production API Key",
  "scopes": ["problems:read", "problems:write", "solutions:generate"],
  "expiresAt": "2026-01-01T00:00:00Z"
}
```

**Response:** `201 Created`

```json
{
  "id": "key_123",
  "key": "nxs_abc123...",
  "name": "Production API Key",
  "keyPrefix": "nxs_abc1",
  "scopes": ["problems:read", "problems:write"],
  "expiresAt": "2026-01-01T00:00:00Z"
}
```

**⚠️ Warning:** The full `key` is only shown once. Store it securely.

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message describing what went wrong"
}
```

### Common Status Codes

- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Not authenticated
- `402 Payment Required` - Insufficient credits (Free tier)
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource doesn't exist
- `429 Too Many Requests` - Budget exceeded (Pro tier) or rate limit
- `500 Internal Server Error` - Server error

---

## Webhooks (Enterprise)

Configure webhooks at `/dashboard/settings/webhooks`

### Events

- `problem.created`
- `problem.updated`
- `problem.deleted`
- `solution.generated`
- `node.completed`

### Webhook Payload

```json
{
  "event": "solution.generated",
  "timestamp": "2025-01-17T10:00:00Z",
  "data": {
    "problemId": "prob_123",
    "nodeId": "node_123",
    "solutionId": "sol_456"
  }
}
```

### Signature Verification

Verify webhook signatures using HMAC-SHA256:

```typescript
const crypto = require("crypto");

const signature = req.headers["x-nexsolve-signature"];
const payload = JSON.stringify(req.body);
const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(payload).digest("hex");

if (signature !== expectedSignature) {
  throw new Error("Invalid signature");
}
```

---

## SDK Examples

### JavaScript/TypeScript

```typescript
const response = await fetch("https://api.yourdomain.com/api/problems", {
  method: "POST",
  headers: {
    Authorization: "Bearer nxs_your_api_key",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "New Problem",
    description: "Problem description...",
  }),
});

const problem = await response.json();
```

### Python

```python
import requests

response = requests.post(
    'https://api.yourdomain.com/api/problems',
    headers={
        'Authorization': 'Bearer nxs_your_api_key',
        'Content-Type': 'application/json',
    },
    json={
        'title': 'New Problem',
        'description': 'Problem description...',
    }
)

problem = response.json()
```

---

## Rate Limits & Quotas

| Tier       | Problems/Month | AI Calls    | API Access |
| ---------- | -------------- | ----------- | ---------- |
| Free       | 3              | 10 credits  | ❌         |
| Pro        | Unlimited      | $100 budget | ❌         |
| Enterprise | Unlimited      | Unlimited   | ✅         |

---

## Support

For API issues:

- Check [Troubleshooting Guide](./TROUBLESHOOTING.md)
- Open issue on GitHub
- Contact support: support@nexsolve.ai
