import { AuthToken } from "tweeter-shared";
import { AuthRecord } from "./AuthRecord";

export interface IAuthDAO {
  createAuthToken(alias: string): Promise<AuthToken>;

  getAuthRecord(token: string): Promise<AuthRecord | undefined>;

  deleteAuthToken(token: string): Promise<void>;
}
