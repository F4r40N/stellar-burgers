import { LoginUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { selectLoginError } from '@services/selectors';
import { loginUser } from '@services/slices/user-slice';
import { useDispatch, useSelector } from '@services/store';
import { getAuthRedirectState } from '@utils/auth-redirect';

export const Login = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const location = useLocation();
  const errorText = useSelector(selectLoginError);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const linkState = getAuthRedirectState(location.state);

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    void dispatch(loginUser({ email, password }));
  };

  return (
    <LoginUI
      errorText={errorText ?? ''}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
      linkState={linkState}
    />
  );
};
