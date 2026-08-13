# File Attachments System

## Overview

A complete file attachment system for NexSolve AI that allows users to upload files (PDFs, images, documents) to problem nodes using Vercel Blob storage.

## Features

- ✅ Upload files to problem nodes via drag-and-drop or file picker
- ✅ Support for multiple file types (PDF, images, DOCX, XLSX, TXT, MD)
- ✅ Tier-based limits (FREE: 2MB/file, 2 files/node; PRO: 10MB/file, unlimited)
- ✅ Image preview for uploaded images
- ✅ Download and delete functionality
- ✅ Permission-based access (only uploader/owner can delete)
- ✅ Secure storage with Vercel Blob
- ✅ UUID-based file paths to prevent enumeration

## Database Schema

### Attachment Model

- `id` - Unique identifier
- `problemId` - Associated problem
- `nodeId` - Optional: specific problem node
- `filename` - Generated filename for storage
- `originalName` - Original filename from user
- `fileUrl` - Public Vercel Blob URL
- `blobUrl` - Full Vercel Blob URL
- `fileSize` - File size in bytes
- `mimeType` - MIME type
- `uploadedById` - User who uploaded
- `createdAt` - Upload timestamp

## API Endpoints

### POST /api/attachments/upload

Upload a file to Vercel Blob storage.

**Request:** `multipart/form-data`

- `file` - File to upload (required)
- `problemId` - Problem ID (required)
- `nodeId` - Node ID (optional)

**Response:** `201 Created`

```json
{
  "id": "string",
  "url": "string",
  "filename": "string",
  "size": 1234567,
  "mimeType": "application/pdf",
  "uploadedBy": {
    "id": "string",
    "name": "string",
    "email": "string",
    "image": "string"
  },
  "createdAt": "ISO date"
}
```

**Error Responses:**

- `400` - Invalid file type or missing parameters
- `403` - Tier limit reached (FREE tier: 2 attachments per node)
- `404` - Problem not found or access denied
- `413` - File size exceeds limit

### GET /api/attachments

List attachments for a problem or node.

**Query Parameters:**

- `problemId` - Filter by problem (required if nodeId not provided)
- `nodeId` - Filter by node (optional)

**Response:** `200 OK`

```json
{
  "attachments": [
    {
      "id": "string",
      "filename": "document.pdf",
      "url": "https://blob.vercel-storage.com/...",
      "size": 1234567,
      "mimeType": "application/pdf",
      "uploadedBy": { ... },
      "createdAt": "ISO date"
    }
  ]
}
```

### DELETE /api/attachments/[id]

Delete an attachment (blob + database record).

**Permissions:** Only the uploader, problem owner, or team editors can delete.

**Response:** `200 OK`

```json
{
  "success": true,
  "id": "string"
}
```

## UI Components

### AttachmentUploader

Drag-and-drop file uploader with progress indicator.

**Usage:**

```tsx
import { AttachmentUploader } from "@/components/attachments";

<AttachmentUploader
  problemId="problem-123"
  nodeId="node-456" // optional
  onUploadComplete={() => console.log("Upload complete")}
/>;
```

**Features:**

- Drag-and-drop zone
- File type validation
- Size validation with tier-based limits
- Upload progress bar
- File preview before upload
- Tier limit warnings

### AttachmentList

Display list of uploaded attachments with actions.

**Usage:**

```tsx
import { AttachmentList } from "@/components/attachments";

<AttachmentList
  problemId="problem-123"
  nodeId="node-456" // optional
  onDelete={() => console.log("Attachment deleted")}
/>;
```

**Features:**

- File type icons (PDF, image, generic)
- Image thumbnails for image files
- Download button
- Delete button (permission-based)
- File size and upload time display
- Auto-refresh on upload

## File Type Support

### Allowed Types

- **Documents:** PDF, DOCX, XLSX, TXT, MD
- **Images:** PNG, JPG, JPEG, GIF, WEBP

### MIME Types

```javascript
const ALLOWED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/markdown",
];
```

## Tier Limits

### FREE Tier

- **Max file size:** 2 MB per file
- **Max attachments:** 2 per node
- **Total storage:** Unlimited (but limited by file count)

### PRO Tier

- **Max file size:** 10 MB per file
- **Max attachments:** Unlimited
- **Total storage:** Unlimited

### ENTERPRISE Tier

- Same as PRO tier
- Additional team collaboration features

## Security

### File Path Generation

Files are stored with UUID-based paths to prevent enumeration:

```
attachments/{uuid}/{sanitized-filename}
```

### Access Control

- Users can only upload to problems they own or are team members of
- Only the uploader, problem owner, or team editors can delete attachments
- All file URLs are public but non-guessable

### File Validation

- File type validation (MIME type + extension)
- File size validation (tier-based)
- Filename sanitization (removes special characters)

## Vercel Blob Configuration

### Environment Variables

```bash
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_your-token-here"
```

### Setup

1. Create a Vercel Blob store in your Vercel project
2. Copy the read-write token
3. Add to `.env` file
4. Token is used server-side only (never exposed to client)

## Integration Example

```tsx
// In problem workspace page
import { AttachmentUploader, AttachmentList } from "@/components/attachments";

<Card>
  <CardHeader>
    <CardTitle>Attachments</CardTitle>
  </CardHeader>
  <CardContent className="space-y-6">
    <AttachmentUploader
      problemId={problem.id}
      nodeId={selectedNode.id}
      onUploadComplete={() => {
        // Trigger refresh
        window.dispatchEvent(new CustomEvent("attachments-updated"));
      }}
    />
    <AttachmentList problemId={problem.id} nodeId={selectedNode.id} />
  </CardContent>
</Card>;
```

## Error Handling

### Upload Errors

- **File too large:** Shows tier-specific error message with upgrade CTA
- **Invalid file type:** Lists allowed file types
- **Tier limit reached:** Shows upgrade prompt for FREE users
- **Network error:** Generic error message with retry option

### Delete Errors

- **Permission denied:** User doesn't have permission to delete
- **Not found:** Attachment doesn't exist
- **Blob deletion failed:** Continues with DB deletion

## Performance Considerations

### Upload Optimization

- Files uploaded directly to Vercel Blob (not through Next.js server)
- Progress indicator for user feedback
- Async upload with loading states

### List Optimization

- Attachments fetched on demand (not with initial problem load)
- Auto-refresh on upload via custom events
- Image thumbnails lazy-loaded

## Future Enhancements

- [ ] Bulk upload (multiple files at once)
- [ ] File versioning (replace existing files)
- [ ] Attachment comments/annotations
- [ ] OCR for PDF text extraction
- [ ] Virus scanning integration
- [ ] Attachment search
- [ ] Folder organization
- [ ] Shared attachment library (team-wide)
- [ ] Attachment analytics (views, downloads)

## Troubleshooting

### Upload fails with "File too large"

- Check user's subscription tier
- FREE tier: 2MB limit
- PRO/Enterprise: 10MB limit
- Suggest compression or upgrade

### Upload fails with "Tier limit reached"

- FREE tier allows only 2 attachments per node
- Show upgrade prompt to PRO tier

### Blob deletion fails but DB record deleted

- This is expected behavior (fail-safe)
- Orphaned blobs can be cleaned up via Vercel dashboard
- Consider implementing cleanup cron job

### Images not displaying

- Check CORS settings on Vercel Blob
- Verify blob URL is accessible
- Check browser console for errors

## Testing

Run tests:

```bash
npm run test
```

Test files:

- `__tests__/integration/attachments-api.test.ts` - API endpoint tests
- `__tests__/unit/file-validation.test.ts` - File validation logic
