import type { TweeterResponse } from "./TweeterResponse";

export interface IsFollowerStatusResponse extends TweeterResponse {
  isFollower: boolean;
}
