import type { LoginRequest, LoginResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";

export const handler = async (
  request: LoginRequest
): Promise<LoginResponse> => {
  const daoFactory = new DynamoDaoFactory();
  const userService = new UserService(daoFactory);

  try {
    const [user, authToken] = await userService.login(
      request.alias,
      request.password
    );

    return {
      success: true,
      message: null,
      user,
      authToken,
    };
  } catch (e: any) {
    return {
      success: false,
      message: e.message ?? "Login failed",
      user: null,
      authToken: null,
    };
  }
};
