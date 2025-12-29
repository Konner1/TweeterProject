import type { PagedUserItemRequest, PagedUserItemResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DynamoDaoFactory } from "../../model/dao/DynamoDaoFactory";
import { AuthService } from "../../model/service/AuthService";

export const handler = async (request: PagedUserItemRequest): Promise <PagedUserItemResponse> => {
    const daoFactory = new DynamoDaoFactory();
    const authService = new AuthService(daoFactory);
    const followService = new FollowService(daoFactory);

    try{
        await authService.assertAuthorized(request.token);
        const [items, hasMore] = await followService.loadMoreFollowers(
            request.token,
            request.userAlias,
            request.pageSize,
            request.lastItemAlias
        );
    
        return {
            success: true,
            message: null,
            items: items,
            hasMore: hasMore
        }
    } catch (e: any) {  
        return {
            success: false,
            message: e.message ?? "Get followers failed",
            items: [],
            hasMore: false
        }
    }
}