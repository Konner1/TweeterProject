import type { TweeterRequest } from "./TweeterRequest";

export interface UserRequest extends TweeterRequest {
  token: string;
  alias: string;
}
