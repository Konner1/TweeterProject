import React from 'react';

interface Props {
  alias: string;
  password: string;
  onAliasChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}

const AuthenticationFields = ({ 
  alias, 
  password, 
  onAliasChange, 
  onPasswordChange, 
  onKeyDown 
}: Props) => {
  return (
    <>
      <div className="form-floating">
        <input
          type="text"
          className="form-control"
          size={50}
          id="aliasInput"
          aria-label ="alias"
          placeholder="name@example.com"
          value={alias}
          onKeyDown={onKeyDown}
          onChange={onAliasChange}
        />
        <label htmlFor="aliasInput">Alias</label>
      </div>
      <div className="form-floating mb-3">
        <input
          type="password"
          className="form-control bottom"
          id="passwordInput"
          aria-label ="password"
          placeholder="Password"
          value={password}
          onKeyDown={onKeyDown}
          onChange={onPasswordChange}
        />
        <label htmlFor="passwordInput">Password</label>
      </div>
    </>
  );
};

export default AuthenticationFields;