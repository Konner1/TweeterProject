import type { TweeterRequest } from "./TweeterRequest";

export interface IsFollowerStatusRequest extends TweeterRequest {
  token: string;
  followerAlias: string;
  followeeAlias: string;
}
