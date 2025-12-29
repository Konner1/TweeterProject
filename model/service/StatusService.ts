import { AuthToken, Status, User, StatusDto, UserDto } from "tweeter-shared";
import { Service } from "./Service";
import { IStoryDAO } from "../dao/IStoryDAO";
import { IDaoFactory } from "../dao/IDaoFactory";
import { StoryItem } from "../dao/StoryItem";
import { IFeedDAO } from "../dao/IFeedDAO";
import { FeedItem } from "../dao/FeedItem";
import { IFollowsDAO } from "../dao/IFollowsDAO";


export class StatusService implements Service {

    private storyDAO: IStoryDAO;
    private feedDAO: IFeedDAO;
    private followsDAO: IFollowsDAO;

    constructor(daoFactory: IDaoFactory) {
      this.storyDAO = daoFactory.getStoryDAO();
      this.feedDAO = daoFactory.getFeedDAO();
      this.followsDAO = daoFactory.getFollowsDAO();
    }

    public async postStatus ( //moved to status service
        token: string,
        newStatus: Status
      ): Promise<void> {

        const s: any = newStatus;

        const user = s._user ?? s.user;
        if (!user) {
          throw new Error("Invalid status format: missing user");
        }

        const alias = user._alias ?? user.alias;
        const firstName = user._firstName ?? user.firstName ?? "";
        const lastName = user._lastName ?? user.lastName ?? "";
        const imageUrl = user._imageUrl ?? user.imageUrl ?? "";

        const post = s._post ?? s.post ?? "";
        const timestamp = s._timestamp ?? s.timestamp ?? Date.now();

        await this.storyDAO.putStatus({
          user_alias: alias,
          timestamp: timestamp,
          post: post,
          first_name: firstName,
          last_name: lastName,
          image_url: imageUrl,
        } as StoryItem);

        // await this.fanOutToFollowers(alias, {
        //   post,
        //   timestamp,
        //   user_alias: alias,
        //   first_name: firstName,
        //   last_name: lastName,
        //   image_url: imageUrl,
        // });

    };

    public async loadMoreFeedItems ( // moved to statusservice
      token: string,
      userAlias: string,
      pageSize: number,
      lastItem: StatusDto | null
    ): Promise<[StatusDto[], boolean]> {

      const receiverAlias = userAlias;
      const lastTimestamp = lastItem ? lastItem.timestamp : undefined;

      const page = await this.feedDAO.getPageOfFeed(
        receiverAlias,
        pageSize,
        lastTimestamp
      );

      const statuses: StatusDto[] = page.values.map((item: FeedItem) => ({
        post: item.post,
        timestamp: item.timestamp,
        user: {
          alias: item.author_alias,
          firstName: item.first_name,
          lastName: item.last_name,
          imageUrl: item.image_url,
        } as UserDto,
      }));

      const hasMore = page.lastKey !== undefined;
      return [statuses, hasMore];
    };
  
    public async loadMoreStoryItems ( // moved to statusservice
      token: string,
      userAlias: string,
      pageSize: number,
      lastItem: StatusDto | null
    ): Promise<[StatusDto[], boolean]> {

      const storyOwner = userAlias;
      const lastTimestamp = lastItem ? lastItem.timestamp : undefined;

      const page = await this.storyDAO.getPageOfStory(
        storyOwner,
        pageSize,
        lastTimestamp
      );

      const statuses: StatusDto[] = page.values.map((item: StoryItem) => ({
        post: item.post,
        timestamp: item.timestamp,
        user: {
          alias: item.user_alias,
          firstName: item.first_name,
          lastName: item.last_name,
          imageUrl: item.image_url,
        } as UserDto,
      }));

      const hasMore = page.lastKey !== undefined;
      return [statuses, hasMore];


    };

    private async fanOutToFollowers(
      posterAlias: string,
      statusInfo: {
        post: string;
        timestamp: number;
        user_alias: string;
        first_name: string;
        last_name: string;
        image_url: string;
      }
    ): Promise<void> {
      let lastFollowerHandle: string | undefined = undefined;
    
      while (true) {
        const page = await this.followsDAO.getPageOfFollowers(
          posterAlias,
          25,              
          lastFollowerHandle  
        );
    
        const followers = page.values; 
        for (const f of followers) {
          const receiverAlias = f.follower_handle; 
    
          const feedItem: FeedItem = {
            receiver_alias: receiverAlias,
            timestamp: statusInfo.timestamp,
            post: statusInfo.post,
            author_alias: statusInfo.user_alias,
            first_name: statusInfo.first_name,
            last_name: statusInfo.last_name,
            image_url: statusInfo.image_url,
          };
    
          await this.feedDAO.putStatusToFeed(feedItem);
        }
    
        if (!page.lastKey) {
          break; 
        }
    
        lastFollowerHandle = page.lastKey;
      }
// just so it shows up in the poster's own feed
      const selfFeedItem: FeedItem = {
        receiver_alias: posterAlias,
        timestamp: statusInfo.timestamp,
        post: statusInfo.post,
        author_alias: statusInfo.user_alias,
        first_name: statusInfo.first_name,
        last_name: statusInfo.last_name,
        image_url: statusInfo.image_url,
      };
      await this.feedDAO.putStatusToFeed(selfFeedItem);
    }
    
    
}