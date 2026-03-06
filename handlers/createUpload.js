import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

import crypto from "node:crypto";
import { REGION, BUCKET_NAME, TABLE_NAME } from "../utils/constants.js";

const client = new S3Client({ region: REGION });
const dynamoClient = new DynamoDBClient({});

export const handler = async () => {
  const uploadId = crypto.randomUUID();
  const key = `uploads/${uploadId}`;

  const command = new PutObjectCommand({ Bucket: BUCKET_NAME, Key: key });
  const url = await getSignedUrl(client, command, { expiresIn: 3600 });

  const params = {
    TableName: TABLE_NAME,
    Item: {
      "upload_id": { S: uploadId },
      "status": { S: "PENDING" },
      "createdAt": { S: new Date().toISOString() }
    }
  };

  try {
    await dynamoClient.send(new PutItemCommand(params));
  } catch (error) {
    throw new Error(error);
  }

  return {
    statusCode: 200,
    body: JSON.stringify({
      presignedUrl: url,
      uploadId
    })
  }
}
