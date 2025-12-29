import {
    DynamoDBDocumentClient,
    PutCommand,
    QueryCommand,
  } from "@aws-sdk/lib-dynamodb";
  import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
  import { IFeedDAO } from "./IFeedDAO";
  import { FeedItem } from "./FeedItem";
  import { DataPage } from "./DataPage";
  
  export class DynamoFeedDAO implements IFeedDAO {
    private readonly tableName = "feed";
    private readonly receiverAliasAttr = "receiver_alias";
    private readonly timestampAttr = "timestamp";
  
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());
  
    async putStatusToFeed(item: FeedItem): Promise<void> {
      const params = {
        TableName: this.tableName,
        Item: item,
      };
  
      await this.client.send(new PutCommand(params));
    }
  
    async getPageOfFeed(
      receiverAlias: string,
      pageSize: number,
      lastTimestamp: number | undefined
    ): Promise<DataPage<FeedItem, number>> {
      const params: any = {
        TableName: this.tableName,
        KeyConditionExpression: "#ra = :ra",
        ExpressionAttributeNames: {
          "#ra": this.receiverAliasAttr,
        },
        ExpressionAttributeValues: {
          ":ra": receiverAlias,
        },
        Limit: pageSize,
        ScanIndexForward: false,
      };
  
      if (lastTimestamp !== undefined) {
        params.ExclusiveStartKey = {
          [this.receiverAliasAttr]: receiverAlias,
          [this.timestampAttr]: lastTimestamp,
        };
      }
  
      const result = await this.client.send(new QueryCommand(params));
  
      const items = (result.Items ?? []) as FeedItem[];
  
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
  