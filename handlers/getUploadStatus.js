import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const dynamoClient = new DynamoDBClient({});

export const handler = async (event) => {
  const uploadId = event.pathParameters.uploadId;

  try {
    const data = await dynamoClient.send(new GetItemCommand({
      TableName: "uploadState",
      Key: {
        upload_id: { S: uploadId }
      },
    }));
    const item = unmarshall(data.Item);
    return item;
  } catch (error) {
    throw new Error(error);
  }
}
