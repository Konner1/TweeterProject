import type { SQSHandler, SQSEvent } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";

const docClient = DynamoDBDocumentClient.from(new DynamoDBClient());

const FEED_TABLE = "feed"; 

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export const handler: SQSHandler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    const msg = JSON.parse(record.body);

    const { receivers, post, timestamp } = msg;

    const author =
      msg.author ?? {
        alias: msg.posterAlias ?? msg.author_alias,
        firstName: msg.firstName ?? msg.first_name,
        lastName: msg.lastName ?? msg.last_name,
        imageUrl: msg.imageUrl ?? msg.image_url,
      };

    if (!receivers?.length || !author?.alias || post == null || timestamp == null) {
      console.log("Bad chunk message:", msg);
      continue;
    }

    const writeRequests: any[] = receivers.map((receiverAlias: string) => ({
      PutRequest: {
        Item: {
          receiver_alias: receiverAlias,
          timestamp,
          post,
          author_alias: author.alias,
          first_name: author.firstName ?? "",
          last_name: author.lastName ?? "",
          image_url: author.imageUrl ?? "",
        },
      },
    }));

    const batches = chunk(writeRequests, 25);

    for (const batch of batches) {
      let unprocessed = batch;

      for (let attempt = 0; attempt < 10 && unprocessed.length > 0; attempt++) {
        const res = await docClient.send(
          new BatchWriteCommand({
            RequestItems: { [FEED_TABLE]: unprocessed },
          })
        );

        unprocessed = (res.UnprocessedItems?.[FEED_TABLE] ?? []) as any[];

        if (unprocessed.length > 0) {
          await new Promise(r => setTimeout(r, 100 * (attempt + 1)));
        }
      }

      if (unprocessed.length > 0) {
        throw new Error("Unprocessed feed items remain after retries");
      }
    }
  }
};
