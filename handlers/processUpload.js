import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";

const s3client = new S3Client({ region: 'us-east-1' });
const dynamoClient = new DynamoDBClient({});

export const handler = async (event) => {
  const records = event["Records"];

  for (const record of records) {
    try {
      const body = JSON.parse(record.body);
      const s3record = body["Records"][0]["s3"];
      const object = s3record["object"];

      const key = object["key"];
      const metadata = await s3client.send(
        new HeadObjectCommand({
          Bucket: "sasun-upload-files",
          Key: key
        })
      );

      const updateData = {
        status: "DONE",
        fileKey: key,
        fileSize: object["size"],
        contentType: metadata["ContentType"],
        processedAt: new Date().toISOString()
      }

      const dynamoItemKey = key.split("/")[1];
      await dynamoClient.send(new UpdateItemCommand({
        TableName: "uploadState",
        Key: {
          upload_id: { S: dynamoItemKey }
        },
        UpdateExpression: "set #status = :status, fileKey = :fileKey, fileSize = :fileSize, contentType = :contentType, processedAt = :processedAt",
        ExpressionAttributeNames: {
          "#status": "status"
        },
        ExpressionAttributeValues: {
          ":status": { S: updateData.status },
          ":fileKey": { S: updateData.fileKey },
          ":fileSize": { N: updateData.fileSize.toString() },
          ":contentType": { S: updateData.contentType },
          ":processedAt": { S: updateData.processedAt }
        },
        ReturnValues: "ALL_NEW",
      }))

      console.log(updateData);
    } catch (error) {
      throw new Error(error);
    }
  }
}
