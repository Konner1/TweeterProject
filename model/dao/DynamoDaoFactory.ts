import { IDaoFactory } from "./IDaoFactory";
import { IFollowsDAO } from "./IFollowsDAO";
import { DynamoFollowsDAO } from "./DynamoFollowsDAO";
import { DynamoStoryDAO } from "./DynamoStoryDAO";
import { IStoryDAO } from "./IStoryDAO";
import { DynamoFeedDAO } from "./DynamoFeedDAO";
import { IFeedDAO } from "./IFeedDAO";
import { IUserDAO } from "./IUserDAO";
import { DynamoUserDAO } from "./DynamoUserDAO";
import { IAuthDAO } from "./IAuthDAO";
import { DynamoAuthDAO } from "./DynamoAuthDAO";
import { IImageDAO } from "./IImageDAO";
import { S3ImageDAO } from "./S3ImageDAO";

export class DynamoDaoFactory implements IDaoFactory {
  private followsDAO: IFollowsDAO | null = null;
  private storyDAO: IStoryDAO | null = null;
  private feedDAO: IFeedDAO | null = null;
  private userDAO: IUserDAO | null = null;
  private authDAO: IAuthDAO | null = null;
  private imageDAO: IImageDAO | null = null;

  getFollowsDAO(): IFollowsDAO {
    if (!this.followsDAO) {
      this.followsDAO = new DynamoFollowsDAO();
    }
    return this.followsDAO;
  }

  getStoryDAO(): IStoryDAO {
    if (!this.storyDAO) {
      this.storyDAO = new DynamoStoryDAO();
    }
    return this.storyDAO;
  }

  getFeedDAO(): IFeedDAO {
    if (!this.feedDAO) {
      this.feedDAO = new DynamoFeedDAO();
    }
    return this.feedDAO;
  }

  getUserDAO(): IUserDAO {
    if (!this.userDAO) {
      this.userDAO = new DynamoUserDAO();
    }
    return this.userDAO;
  }

  getAuthDAO(): IAuthDAO {
    if (!this.authDAO) {
      this.authDAO = new DynamoAuthDAO();
    }
    return this.authDAO;
  }

  getImageDAO(): IImageDAO {
    if (!this.imageDAO) {
      this.imageDAO = new S3ImageDAO();
    }
    return this.imageDAO;
  }

}
