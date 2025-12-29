import { useContext } from "react"
import { UserInfoContext, UserInfoActionsContext } from "./UserInfoContexts";
import { UserInfo } from "./UserInfo";



export const useUserInfo = (): UserInfo => {
    return useContext(UserInfoContext);
}

export const useUserInfoActions = () => {
    return useContext(UserInfoActionsContext);
}