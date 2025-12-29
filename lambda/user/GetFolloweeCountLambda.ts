import type {
    FolloweeCountRequest,
    FolloweeCountResponse,
  } from "tweeter-shared";
  import { UserService } from "../../model/service/UserService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";
  
  export const handler = async (
    request: FolloweeCountRequest
  ): Promise<FolloweeCountResponse> => {
    const daoFactory = new DynamoDaoFactory();
    const authService = new AuthService(daoFactory);
    const userService = new UserService(daoFactory);

    try{
      await authService.assertAuthorized(request.token);
      const count = await userService.getFolloweeCount(
        request.token,
        request.userAlias
      );
    
      return {
        success: true,
        message: null,
        count,
      };
    } catch (e: any) {
      return {
        success: false,
        message: e.message ?? "Get followee count failed",
        count: 0,
      };
    }
  
  };
  