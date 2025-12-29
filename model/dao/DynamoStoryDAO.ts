import {
    DynamoDBDocumentClient,
    PutCommand,
    QueryCommand,
  } from "@aws-sdk/lib-dynamodb";
  import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
  import { IStoryDAO } from "./IStoryDAO";
  import { StoryItem } from "./StoryItem";
  import { DataPage } from "./DataPage";
  
  export class DynamoStoryDAO implements IStoryDAO {
    private readonly tableName = "story";
    private readonly userAliasAttr = "user_alias";
    private readonly timestampAttr = "timestamp";
  
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());
  
    async putStatus(status: StoryItem): Promise<void> {
      const params = {
        TableName: this.tableName,
        Item: status,
      };
  
      await this.client.send(new PutCommand(params));
    }
  
    async getPageOfStory(
      userAlias: string,
      pageSize: number,
      lastTimestamp: number | undefined
    ): Promise<DataPage<StoryItem, number>> {
      const params: any = {
        TableName: this.tableName,
        KeyConditionExpression: "#ua = :ua",
        ExpressionAttributeNames: {
          "#ua": this.userAliasAttr,
        },
        ExpressionAttributeValues: {
          ":ua": userAlias,
        },
        Limit: pageSize,
        ScanIndexForward: false,
      };
  
      if (lastTimestamp !== undefined) {
        params.ExclusiveStartKey = {
          [this.userAliasAttr]: userAlias,
          [this.timestampAttr]: lastTimestamp,
        };
      }
  
      const result = await this.client.send(new QueryCommand(params));
  
      const items = (result.Items ?? []) as StoryItem[];
  
      let newLastKey: number | undefined = undefined;
      if (result.LastEvaluatedKey) {
        newLastKey = result.LastEvaluatedKey[this.timestampAttr] as number;
      }
  
      return {
        values: items,
        lastKey: newLastKey,
      };
    }
  }
  