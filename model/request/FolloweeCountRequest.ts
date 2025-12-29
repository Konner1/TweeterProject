import type { TweeterRequest } from "./TweeterRequest";

export interface FolloweeCountRequest extends TweeterRequest {
  token: string;
  userAlias: string;
}
