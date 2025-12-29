import { useNavigate } from "react-router-dom";
import { useMessageActions } from "../toaster/MessageHooks";
import { useUserInfo, useUserInfoActions } from "../userInfo/UserHooks";
import { useMemo } from "react";
import { NavigationView, NavigationPresenter } from "../../presenter/NavigationPresenter";


export const useUserNavigation = (featurePath: string) => {
  const navigate = useNavigate();
  const { displayedUser, authToken } = useUserInfo();
  const { setDisplayedUser } = useUserInfoActions();
  const { displayErrorMessage } = useMessageActions();

  const listener: NavigationView = {
    setDisplayedUser,
    navigate,
    displayErrorMessage
  };

  const presenter = useMemo(
    () => new NavigationPresenter(listener),
    [setDisplayedUser, navigate, displayErrorMessage]
  );

  const navigateToUser = async (event: React.MouseEvent): Promise<void> => {
    event.preventDefault();
    const alias = presenter.extractAlias(event.target.toString());
    await presenter.navigateToUser(authToken!, alias, displayedUser!, featurePath);
  };

  return { navigateToUser }
};
