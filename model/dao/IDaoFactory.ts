import { IAuthDAO } from "./IAuthDAO";
import { IFeedDAO } from "./IFeedDAO";
import { IFollowsDAO } from "./IFollowsDAO";
import { IImageDAO } from "./IImageDAO";
import { IStoryDAO } from "./IStoryDAO";
import { IUserDAO } from "./IUserDAO";

export interface IDaoFactory {
  getFollowsDAO(): IFollowsDAO;
  getStoryDAO(): IStoryDAO;
  getFeedDAO(): IFeedDAO;
  getUserDAO(): IUserDAO;
  getAuthDAO(): IAuthDAO;
  getImageDAO(): IImageDAO; 
}
