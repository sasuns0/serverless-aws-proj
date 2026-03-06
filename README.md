# Serverless "Image Upload + Async Processing" API

## Step 1

Configure AWS CLI
- Run `aws configure` with your access key, secret, and region

## Step 2

```bash
pnpm i -g serverless
```

## Step 3

```bash
pnpm i
```

## Step 4

Edit `bucketName`, `tableName`, and `queueName` inside `serverless.yml` and inside `utils/constants.js`

## Step 5

Deploy to AWS with `serverless deploy` or `serverless dev` (for dev environment and easier testing)


# Testing

## Testing presignedUrl creation with createUpload lambda

```bash
curl -X POST https://vqz5xh5otl.execute-api.us-east-1.amazonaws.com/uploads
```

**Response:** `{presignedUrl, uploadId}`

## Testing processing

```bash
curl -X PUT \
  -H "Content-Type: image/png" \
  --upload-file ./image.png \
  "PRESIGNED_URL"
```

This will process the image and update the record inside DynamoDB using `uploadId`.

*Note: Nothing is returned, only logs for devs.*

## Testing status

We can get info about our upload record by using this command:

```bash
curl https://vqz5xh5otl.execute-api.us-east-1.amazonaws.com/uploads/{upload-id}
```

This endpoint returns HTTP response with our upload record data.

Example of response:

```json
{
  "contentType": "image/png",
  "createdAt": "2026-03-06T16:19:52.808Z",
  "fileKey": "uploads/4d31ecfa-b762-4539-beb7-0cb845d2b7d0",
  "fileSize": 6608,
  "processedAt": "2026-03-06T16:24:13.943Z",
  "status": "DONE",
  "upload_id": "4d31ecfa-b762-4539-beb7-0cb845d2b7d0"
}
```
