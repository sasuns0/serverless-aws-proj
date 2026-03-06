import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { TABLE_NAME } from "../utils/constants.js";

const dynamoClient = new DynamoDBClient({});

export const handler = async (event) => {
  const uploadId = event.pathParameters.uploadId;

  try {
    const data = await dynamoClient.send(new GetItemCommand({
      TableName: TABLE_NAME,
      Key: {
        upload_id: { S: uploadId }
      },
    }));
    const item = unmarshall(data.Item);

    return {
      statusCode: 200,
      body: JSON.stringify(item)
    };
  } catch (error) {
    throw new Error(error);
  }
}
