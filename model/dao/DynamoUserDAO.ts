import {
    DynamoDBDocumentClient,
    GetCommand,
    PutCommand,
  } from "@aws-sdk/lib-dynamodb";
  import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
  import { IUserDAO } from "./IUserDAO";
  import { UserRecord } from "./UserRecord";
  
  export class DynamoUserDAO implements IUserDAO {
    private readonly tableName = "users";
    private readonly aliasAttr = "alias";
  
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());
  
    async getUser(alias: string): Promise<UserRecord | undefined> {
      const params = {
        TableName: this.tableName,
        Key: {
          [this.aliasAttr]: alias,
        },
      };
  
      const result = await this.client.send(new GetCommand(params));
      return result.Item as UserRecord | undefined;
    }
  
    async createUser(user: UserRecord): Promise<void> {
      const params = {
        TableName: this.tableName,
        Item: user,
        ConditionExpression: `attribute_not_exists(${this.aliasAttr})`,
      };
  
      await this.client.send(new PutCommand(params));
    }
  }
  