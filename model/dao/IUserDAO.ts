import { UserRecord } from "./UserRecord";

export interface IUserDAO {
  getUser(alias: string): Promise<UserRecord | undefined>;

  createUser(user: UserRecord): Promise<void>;
}
