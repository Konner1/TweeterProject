import { AuthToken, User, UserDto } from "tweeter-shared";
import type { Service } from "./Service";
import { IDaoFactory } from "../dao/IDaoFactory";
import { IFollowsDAO } from "../dao/IFollowsDAO";
import { Follow } from "../dao/FollowEnt";
import { IUserDAO } from "../dao/IUserDAO";


export class FollowService implements Service {
    private followsDAO: IFollowsDAO;
    private userDAO: IUserDAO;

    constructor(daoFactory: IDaoFactory) {
      this.followsDAO = daoFactory.getFollowsDAO();
      this.userDAO = daoFactory.getUserDAO();
    }

    public async loadMoreFollowees (
        token: string,
        userAlias: string,
        pageSize: number,
        lastItem: UserDto | null
      ): Promise<[UserDto[], boolean]>  {

        const lastKey = lastItem ? lastItem.alias : undefined;
        const followerHandle = userAlias;
      
        const page = await this.followsDAO.getPageOfFollowees(
          followerHandle,
          pageSize,
          lastKey
        );
      
        const users: UserDto[] = [];
      
        for (const f of page.values) {
          const alias = (f as any).followee_handle as string;
      
          const record = await this.userDAO.getUser(alias);
          if (record) {
            users.push({
              alias: record.alias,
              firstName: record.first_name,
              lastName: record.last_name,
              imageUrl: record.image_url,
            });
          } else {
            users.push({
              alias,
              firstName: f.followee_name,
              lastName: "",
              imageUrl: "",
            });
          }
        }
      
        const hasMore = page.lastKey !== undefined;
        return [users, hasMore];

      };
    
      public async loadMoreFollowers (
        token: string,
        userAlias: string,
        pageSize: number,
        lastItem: UserDto | null
      ): Promise<[UserDto[], boolean]> {


        const lastKey = lastItem ? lastItem.alias : undefined;

        const page = await this.followsDAO.getPageOfFollowers(
          userAlias,
          pageSize,
          lastKey
        );

        const users: UserDto[] = [];

        for (const f of page.values) {
          const alias = f.follower_handle;

          const record = await this.userDAO.getUser(alias);
          if (record) {
            users.push({
              alias: record.alias,
              firstName: record.first_name,
              lastName: record.last_name,
              imageUrl: record.image_url,
            });
          } else {
            users.push({
              alias,
              firstName: f.follower_name,
              lastName: "",
              imageUrl: "",
            });
          }
        }

        const hasMore = page.lastKey !== undefined;
        return [users, hasMore];
      };

      public async follow ( 
        token: string,
        followerAlias: string,
        followeeAlias: string
      ): 
        Promise<void> {


        const follow: Follow = {
          follower_handle: followerAlias,
          follower_name: followerAlias, 
          followee_handle: followeeAlias,
          followee_name: followeeAlias,
        };
      
        await this.followsDAO.putFollow(follow);

      };

    public async unfollow ( // moved to FollowService
      token: string,
      followerAlias: string,
      followeeAlias: string
    ): 
        Promise<void> {
          
        await this.followsDAO.deleteFollow(followerAlias, followeeAlias);

    };


}

    
