import type { RegisterRequest, RegisterResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";

export const handler = async (
  request: RegisterRequest
): Promise<RegisterResponse> => {
  const daoFactory = new DynamoDaoFactory();
  const userService = new UserService(daoFactory);

  try {
    const [user, authToken] = await userService.register(
      request.firstName,
      request.lastName,
      request.alias,
      request.password,
      request.imageStringBase64,
      request.imageFileExtension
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
      message: e.message ?? "Registration failed",
      user: null,
      authToken: null,
    };
  }
};
