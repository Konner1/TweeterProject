import type {
  PostStatusRequest,
  PostStatusResponse,
} from "tweeter-shared";
import { Status } from "tweeter-shared"; 
import { StatusService } from "../../model/service/StatusService.js";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory.js";
import { AuthService } from "../../model/service/AuthService.js";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";



export const handler = async (
request: PostStatusRequest
): Promise<PostStatusResponse> => {
const daoFactory = new DynamoDaoFactory();
const statusService = new StatusService(daoFactory);
const authService = new AuthService(daoFactory);
const sqs = new SQSClient({});
const FANOUT_QUEUE_URL = "https://sqs.us-west-2.amazonaws.com/311141547070/status-fanout-queue";




try{
  await authService.assertAuthorized(request.token);

  const status = Status.fromJson(JSON.stringify(request.newStatus));


  const author = (status as any)._user ?? status!.user;
  const posterAlias = (author as any)._alias ?? author.alias;
  const firstName = (author as any)._firstName ?? author.firstName ?? "";
  const lastName = (author as any)._lastName ?? author.lastName ?? "";
  const imageUrl = (author as any)._imageUrl ?? author.imageUrl ?? "";

  const post = (status as any)._post ?? status!.post ?? "";
  const timestamp = (status as any)._timestamp ?? status!.timestamp ?? Date.now();




  await statusService.postStatus(request.token, status!); // up to this works

  console.log("PostStatus: about to enqueue fanout", {posterAlias,timestamp,queue: FANOUT_QUEUE_URL,});
  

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
      }),
    })
  );
  console.log("PostStatus: fanout enqueued");

  return {
    success: true,
    message: "Successfully Posted!",
  };

} catch (e: any) {
  return {
    success: false,
    message: e.message ?? "Post status failed",
  };
}

};

  