import {
    DeleteCommand,
    DynamoDBDocumentClient,
    GetCommand,
    PutCommand,
    UpdateCommand,
    QueryCommand
  } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { Follow } from "./FollowEnt";
import { DataPage } from "./DataPage";
import { IFollowsDAO } from "./IFollowsDAO";
  
  export class DynamoFollowsDAO implements IFollowsDAO {
    readonly tableName = "follows";
    readonly followerHandleAttr = "follower_handle";
    readonly followerNameAttr = "follower_name";
    readonly followeeHandleAttr = "followee_handle";
    readonly followeeIndexHandleAttr = "followee_handle";
    readonly followeeNameAttr = "followee_name";
    readonly indexName = "follows_index";
  
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

    async putFollow(follow: Follow): Promise<void> {
      const params = {
        TableName: this.tableName,
        Item: {
          [this.followerHandleAttr]: follow.follower_handle,
          [this.followeeHandleAttr]: follow.followee_handle,
          [this.followerNameAttr]:   follow.follower_name,
          [this.followeeNameAttr]:   follow.followee_name,
        },
      };
      await this.client.send(new PutCommand(params));
    }
    

    async getFollow(follower_handle: string, followee_handle: string): Promise<Follow | undefined> {
        const params = {
          TableName: this.tableName,
          Key: {
            [this.followerHandleAttr]: follower_handle,
            [this.followeeHandleAttr]: followee_handle,
          },
        };
    
        const result = await this.client.send(new GetCommand(params));
        console.log("Get result:", result.Item);
        return result.Item as Follow | undefined;
      }

    async isFollower(
        followerAlias: string,
        followeeAlias: string
      ): Promise<boolean> {
        const params = {
          TableName: this.tableName,
          Key: {
            [this.followerHandleAttr]: followerAlias,
            [this.followeeHandleAttr]: followeeAlias,
          },
        };
    
        const result = await this.client.send(new GetCommand(params));
        return !!result.Item;
      }
    

    async updateFollow(
        follower_handle: string,
        followee_handle: string,
        newFollowerName: string,
        newFolloweeName: string
      ): Promise<void> {
        const params = {
          TableName: this.tableName,
          Key: {
            [this.followerHandleAttr]: follower_handle,
            [this.followeeHandleAttr]: followee_handle,
          },
          UpdateExpression: `SET ${this.followerNameAttr} = :fn, ${this.followeeNameAttr} = :fe`,
          ExpressionAttributeValues: {
            ":fn": newFollowerName,
            ":fe": newFolloweeName,
          },
          ReturnValues: "UPDATED_NEW" as const
        };
    
        const result = await this.client.send(new UpdateCommand(params));
        console.log("Updated attributes:", result.Attributes);
      }
  
      async deleteFollow(followerHandle: string, followeeHandle: string): Promise<void> {
        const params = {
          TableName: this.tableName,
          Key: {
            [this.followerHandleAttr]: followerHandle,
            [this.followeeHandleAttr]: followeeHandle,
          },
        };
        await this.client.send(new DeleteCommand(params));
      }
      

    private generateFollowKey(follower_handle: string, followee_handle: string) {
      return {
        [this.followerHandleAttr]: follower_handle,
        [this.followeeHandleAttr]: followee_handle,
      };
    }

    async getPageOfFollowees(
      followerHandle: string,
      pageSize: number,
      lastFolloweeHandle?: string
    ): Promise<DataPage<Follow>> {
      const params: any = {
        TableName: this.tableName,
        KeyConditionExpression: "#fh = :fh",
        ExpressionAttributeNames: {
          "#fh": this.followerHandleAttr, 
        },
        ExpressionAttributeValues: {
          ":fh": followerHandle,
        },
        Limit: pageSize,
      };
    
      if (lastFolloweeHandle) {
        params.ExclusiveStartKey = {
          [this.followerHandleAttr]: followerHandle,
          [this.followeeHandleAttr]: lastFolloweeHandle,
        };
      }
    
      const result = await this.client.send(new QueryCommand(params));
      const items = (result.Items ?? []) as Follow[];
    
      return {
        values: items,
        lastKey: result.LastEvaluatedKey
          ? (result.LastEvaluatedKey[this.followeeHandleAttr] as string)
          : undefined,
      };
    }
    

    async getPageOfFollowers(
      followeeHandle: string,
      pageSize: number,
      lastFollowerHandle?: string
    ): Promise<DataPage<Follow>> {
      const params: any = {
        TableName: this.tableName,
        IndexName: this.indexName,
        KeyConditionExpression: "#fe = :fe",
        ExpressionAttributeNames: {
          "#fe": this.followeeHandleAttr, 
        },
        ExpressionAttributeValues: {
          ":fe": followeeHandle,
        },
        Limit: pageSize,
      };
    
      if (lastFollowerHandle) {
        params.ExclusiveStartKey = {
          [this.followeeHandleAttr]: followeeHandle,
          [this.followerHandleAttr]: lastFollowerHandle,
        };
      }
    
      const result = await this.client.send(new QueryCommand(params));
      const items = (result.Items ?? []) as Follow[];
    
      return {
        values: items,
        lastKey: result.LastEvaluatedKey
          ? (result.LastEvaluatedKey[this.followerHandleAttr] as string)
          : undefined,
      };
    }
    

    async getFolloweeCount(followerAlias: string): Promise<number> {
      let count = 0;
      let lastKey: any = undefined;
    
      do {
        const params: any = {
          TableName: this.tableName,
          KeyConditionExpression: "#f = :f",
          ExpressionAttributeNames: {
            "#f": this.followerHandleAttr,
          },
          ExpressionAttributeValues: {
            ":f": followerAlias,
          },
          Select: "COUNT",
          ExclusiveStartKey: lastKey,
        };
    
        const result = await this.client.send(new QueryCommand(params));
        count += result.Count ?? 0;
        lastKey = result.LastEvaluatedKey;
      } while (lastKey);
    
      return count;
    }
    
    
    async getFollowerCount(followeeAlias: string): Promise<number> {
      let count = 0;
      let lastKey: any = undefined;
    
      do {
        const params: any = {
          TableName: this.tableName,
          IndexName: this.indexName,
          KeyConditionExpression: "#fe = :fe",
          ExpressionAttributeNames: {
            "#fe": this.followeeHandleAttr,
          },
          ExpressionAttributeValues: {
            ":fe": followeeAlias,
          },
          Select: "COUNT",
          ExclusiveStartKey: lastKey,
        };
    
        const result = await this.client.send(new QueryCommand(params));
        count += result.Count ?? 0;
        lastKey = result.LastEvaluatedKey;
      } while (lastKey);
    
      return count;
    }
    
      
    
    
  }