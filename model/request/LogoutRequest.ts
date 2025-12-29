import type { TweeterRequest } from "./TweeterRequest";

export interface LogoutRequest extends TweeterRequest {
  token: string;
}
