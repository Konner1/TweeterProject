import type { FollowRequest, FollowResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (
  request: FollowRequest
): Promise<FollowResponse> => {
  const daoFactory = new DynamoDaoFactory();
  const authService = new AuthService(daoFactory);
  const followService = new FollowService(daoFactory);

  try{
    await authService.assertAuthorized(request.token);

    await followService.unfollow(
      request.token,
      request.followerAlias,
      request.followeeAlias
    );
  
    return {
      success: true,
      message: null,
    };
  } catch (e: any) {
    return {
      success: false,
      message: e.message ?? "Unfollow user failed",
    };
  }

};

