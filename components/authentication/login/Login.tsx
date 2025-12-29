import "./Login.css";
import "bootstrap/dist/css/bootstrap.css";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthenticationFormLayout from "../AuthenticationFormLayout";
import { ToastType } from "../../toaster/Toast";
import AuthenticationFields from "../AuthenticationFields";
import { useMessageActions } from "../../toaster/MessageHooks";
import { useUserInfoActions } from "../../userInfo/UserHooks";
import { LoginPresenter, loginView } from "../../../presenter/LoginPresenter";


interface Props {
  originalUrl?: string;
  presenter?: LoginPresenter;
}

const Login = (props: Props) => {
  const [alias, setAlias] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { updateUserInfo } = useUserInfoActions();
  const { displayErrorMessage } = useMessageActions();

  const listener: loginView = {
    setIsLoading,
    displayErrorMessage: (message: string) =>
      displayErrorMessage(ToastType.Error, message),
    updateUserInfo,
    navigateToUser: (user) => {
      if (!!props.originalUrl) {
        navigate(props.originalUrl);
      } else {
        navigate(`/feed/${user.alias}`);
      }
    }
  };

  const presenter = useMemo(
    () => (props.presenter ?? new LoginPresenter(listener)),
    [displayErrorMessage, updateUserInfo, navigate, props.originalUrl]
  );

  const checkSubmitButtonStatus = (): boolean => {
    return !alias || !password;
  };

  const loginOnEnter = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key == "Enter" && !checkSubmitButtonStatus()) {
      doLogin();
    }
  };

  const doLogin = async () => {
    await (props.presenter ?? presenter).doLogin(alias, password, rememberMe);
  };

  const inputFieldFactory = () => {
      return (
        <>
          <AuthenticationFields
            alias={alias}
            password={password}
            onAliasChange={(event) => setAlias(event.target.value)}
            onPasswordChange={(event) => setPassword(event.target.value)}
            onKeyDown={loginOnEnter}
            />
          </>
        );
    };

  const switchAuthenticationMethodFactory = () => {
    return (
      <div className="mb-3">
        Not registered? <Link to="/register">Register</Link>
      </div>
    );
  };

  return (
    <AuthenticationFormLayout
      headingText="Please Sign In"
      submitButtonLabel="Sign in"
      oAuthHeading="Sign in with:"
      inputFieldFactory={inputFieldFactory}
      switchAuthenticationMethodFactory={switchAuthenticationMethodFactory}
      setRememberMe={setRememberMe}
      submitButtonDisabled={checkSubmitButtonStatus}
      isLoading={isLoading}
      submit={doLogin}
    />
  );
};

export default Login;
