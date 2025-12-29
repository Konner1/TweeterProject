import type { TweeterRequest } from "./TweeterRequest";

export interface FollowerCountRequest extends TweeterRequest {
  token: string;
  userAlias: string;
}
