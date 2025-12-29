import type { TweeterResponse } from "./TweeterResponse";
import type { UserDto } from "../dto/UserDto";
import type { AuthToken } from "../domain/AuthToken";

export interface LoginResponse extends TweeterResponse {
  user: UserDto | null;
  authToken: AuthToken | null;
}
