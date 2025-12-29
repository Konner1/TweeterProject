import type { TweeterResponse } from "./TweeterResponse";

export interface FolloweeCountResponse extends TweeterResponse {
  count: number;
}
