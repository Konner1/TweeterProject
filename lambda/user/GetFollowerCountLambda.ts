import type {
    FollowerCountRequest,
    FollowerCountResponse,
  } from "tweeter-shared";
  import { UserService } from "../../model/service/UserService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";
  
  export const handler = async (
    request: FollowerCountRequest
  ): Promise<FollowerCountResponse> => {
    const daoFactory = new DynamoDaoFactory();  
    const authService = new AuthService(daoFactory);
    const userService = new UserService(daoFactory);

    try{
      await authService.assertAuthorized(request.token);

      const count = await userService.getFollowerCount(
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
        message: e.message ?? "Get follower count failed",
        count: 0,
      };
    }
  

  };
  