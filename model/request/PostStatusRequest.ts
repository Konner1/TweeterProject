import type { Status } from "../domain/Status";

export interface PostStatusRequest {
  token: string;
  newStatus: Status; 
}
