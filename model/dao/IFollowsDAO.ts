import { Follow } from "./FollowEnt";
import { DataPage } from "./DataPage";

export interface IFollowsDAO {
  putFollow(follow: Follow): Promise<void>;

  deleteFollow(follower_handle: string, followee_handle: string): Promise<void>;

  getFollow(
    follower_handle: string,
    followee_handle: string
  ): Promise<Follow | undefined>;

  getPageOfFollowees(
    followerHandle: string,
    pageSize: number,
    lastFolloweeHandle: string | undefined
  ): Promise<DataPage<Follow>>;

  getPageOfFollowers(
    followeeHandle: string,
    pageSize: number,
    lastFollowerHandle: string | undefined
  ): Promise<DataPage<Follow>>;

  getFolloweeCount(followerAlias: string): Promise<number>;
  getFollowerCount(followeeAlias: string): Promise<number>;
  isFollower(followerAlias: string, followeeAlias: string): Promise<boolean>;
}
