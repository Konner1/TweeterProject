import type { TweeterRequest } from "./TweeterRequest";

export interface FollowRequest extends TweeterRequest {
  token: string;
  followerAlias: string;
  followeeAlias: string;
}
