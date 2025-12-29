import { StoryItem } from "./StoryItem";
import { DataPage } from "./DataPage";

export interface IStoryDAO {
  putStatus(status: StoryItem): Promise<void>;

  getPageOfStory(
    userAlias: string,
    pageSize: number,
    lastTimestamp: number | undefined
  ): Promise<DataPage<StoryItem, number>>;
}
