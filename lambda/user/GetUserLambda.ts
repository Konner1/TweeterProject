import type { UserRequest, UserResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (
  request: UserRequest
): Promise<UserResponse> => {
  const daoFactory = new DynamoDaoFactory();  
  const authService = new AuthService(daoFactory);
  const userService = new UserService(daoFactory);

  try{
    await authService.assertAuthorized(request.token);

    const user = await userService.getUser(request.token, request.alias);

    return {
      success: true,
      message: null,
      user: user,
    };
  } catch (e: any) {
    return {
      success: false,
      message: e.message ?? "Get user failed",
      user: null,
    };
  }

};
