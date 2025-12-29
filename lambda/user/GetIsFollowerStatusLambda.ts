import type {
    IsFollowerStatusRequest,
    IsFollowerStatusResponse,
  } from "tweeter-shared";
  import { UserService } from "../../model/service/UserService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";
  
  export const handler = async (
    request: IsFollowerStatusRequest
  ): Promise<IsFollowerStatusResponse> => {
    const daoFactory = new DynamoDaoFactory();  
    const authService = new AuthService(daoFactory);
    const userService = new UserService(daoFactory);
  
    try{
      await authService.assertAuthorized(request.token);

      const isFollower = await userService.getIsFollowerStatus(
        request.token,
        request.followerAlias,
        request.followeeAlias
      );
    
      return {
        success: true,
        message: null,
        isFollower,
      };
    } catch (e: any) {
      return {
        success: false,
        message: e.message ?? "Get is follower status failed",
        isFollower: false,
      };
    }

  };
  