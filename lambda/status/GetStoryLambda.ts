import type { PagedStatusItemRequest, PagedStatusItemResponse } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (
  request: PagedStatusItemRequest
): Promise<PagedStatusItemResponse> => {
  const daoFactory = new DynamoDaoFactory();
  const authService = new AuthService(daoFactory);
  const statusService = new StatusService(daoFactory);

  try{
    await authService.assertAuthorized(request.token);

    const [items, hasMore] = await statusService.loadMoreStoryItems(
      request.token,
      request.userAlias,
      request.pageSize,
      request.lastItem
    );
  
    return {
      success: true,
      message: null,
      items,
      hasMore,
    };

  } catch (e: any) {
    return {
      success: false,
      message: e.message ?? "Get story failed",
      items: [],
      hasMore: false,
    };
  }
};

