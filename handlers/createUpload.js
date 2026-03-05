import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

import crypto from "node:crypto";

export const handler = async () => {
  const client = new S3Client({ region: "us-east-1" });
  const dynamoClient = new DynamoDBClient({});

  const uploadId = crypto.randomUUID();
  const key = `uploads/${uploadId}`;

  const command = new PutObjectCommand({ Bucket: "myapp", Key: key });
  const url = await getSignedUrl(client, command, { expiresIn: 900 });

  const params = {
    TableName: "uploadState",
    Item: {
      "upload_id": { S: uploadId },
      "status": { S: "PENDING" },
      "created_at": { S: new Date().toISOString() }
    }
  };

  try {
    await dynamoClient.send(new PutItemCommand(params));
  } catch (error) {
    throw new Error(error);
  }

  return {
    presignedUrl: url,
    uploadId
  }
}
