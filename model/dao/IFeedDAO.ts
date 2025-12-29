import { FeedItem } from "./FeedItem";
import { DataPage } from "./DataPage";

export interface IFeedDAO {

  putStatusToFeed(item: FeedItem): Promise<void>;

  getPageOfFeed(
    receiverAlias: string,
    pageSize: number,
    lastTimestamp: number | undefined
  ): Promise<DataPage<FeedItem, number>>;
}
