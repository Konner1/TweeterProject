import type { SQSHandler } from "aws-lambda";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory.js";

const sqs = new SQSClient({});

const FANOUT_QUEUE_URL = process.env.FANOUT_QUEUE_URL;
const CHUNK_QUEUE_URL = process.env.CHUNK_QUEUE_URL;

export const handler: SQSHandler = async (event) => {
  console.log("FanOut: invoked", { records: event.Records.length });
console.log("FanOut: env", {
  FANOUT_QUEUE_URL,
  CHUNK_QUEUE_URL,
}); // just logs to check


  if (!FANOUT_QUEUE_URL) throw new Error("Missing FANOUT_QUEUE_URL");
  if (!CHUNK_QUEUE_URL) throw new Error("Missing CHUNK_QUEUE_URL");

  

  const daoFactory = new DynamoDaoFactory();
  const followsDAO = daoFactory.getFollowsDAO();

  for (const record of event.Records) {
    const msg = JSON.parse(record.body);
    console.log("FanOut: body", record.body);


    const {
      posterAlias,
      firstName,
      lastName,
      imageUrl,
      post,
      timestamp,
      lastFollowerHandle,
    } = msg;

    if (!posterAlias || !post || !timestamp) {
      console.log("Bad fanout message:", msg);
      continue;
    }

    const pageSize = 200;

    const page = await followsDAO.getPageOfFollowers(
      posterAlias,
      pageSize,
      lastFollowerHandle
    );

    console.log("FanOut debug", {
      posterAlias,
      pageValuesLength: page.values?.length ?? 0,
      sampleItem: page.values?.[0],
      lastKey: page.lastKey,
    });
    

    const receivers = page.values.map((f: any) =>
      f.follower_handle ?? f.follower_alias ?? f.followerAlias ?? f.follower
    ).filter(Boolean);

    console.log("FanOut: receivers", {
      receiversCount: receivers.length,
      sample: receivers.slice(0, 5),
    }); //just another check
    


    if (!receivers.includes(posterAlias)) {
      receivers.push(posterAlias);
    }

    if (receivers.length > 0) {
      await sqs.send(
        new SendMessageCommand({
          QueueUrl: CHUNK_QUEUE_URL,
          MessageBody: JSON.stringify({
            receivers,
            author: {
              alias: posterAlias,
              firstName,
              lastName,
              imageUrl,
            },
            post,
            timestamp,
          }),
        })
      );
    }

    if (page.lastKey) {
      await sqs.send(
        new SendMessageCommand({
          QueueUrl: FANOUT_QUEUE_URL,
          MessageBody: JSON.stringify({
            posterAlias,
            firstName,
            lastName,
            imageUrl,
            post,
            timestamp,
            lastFollowerHandle: page.lastKey,
          }),
        })
      );
    }
  }
};
