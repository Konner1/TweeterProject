import {
    DynamoDBDocumentClient,
    GetCommand,
    PutCommand,
    DeleteCommand,
  } from "@aws-sdk/lib-dynamodb";
  import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
  import { IAuthDAO } from "./IAuthDAO";
  import { AuthRecord } from "./AuthRecord";
  import { AuthToken } from "tweeter-shared";
  
  export class DynamoAuthDAO implements IAuthDAO {
    private readonly tableName = "auth";
    private readonly tokenAttr = "token";
  
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

    private readonly TOKEN_LIFETIME_MS = 15 * 60 * 1000;
  
    async createAuthToken(alias: string): Promise<AuthToken> {
        const token = this.generateToken();
        const expiration = Date.now() + this.TOKEN_LIFETIME_MS;
      
        const record: AuthRecord = {
          token,
          alias,
          expiration_time: expiration,
        };
      
        const params = {
          TableName: this.tableName,
          Item: record,
        };
      
        await this.client.send(new PutCommand(params));

        const authToken: AuthToken = new AuthToken(token, Date.now());
        return authToken;
      }
      
  
    async getAuthRecord(token: string): Promise<AuthRecord | undefined> {
      const params = {
        TableName: this.tableName,
        Key: {
          [this.tokenAttr]: token,
        },
      };
  
      const result = await this.client.send(new GetCommand(params));
      return result.Item as AuthRecord | undefined;
    }
  
    async deleteAuthToken(token: string): Promise<void> {
      const params = {
        TableName: this.tableName,
        Key: {
          [this.tokenAttr]: token,
        },
      };
  
      await this.client.send(new DeleteCommand(params));
    }

    private generateToken(): string {
      return `${Date.now()}-${Math.random().toString(36).substring(2)}`;
    }
  }
  