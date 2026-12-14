import { RegisterUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { selectRegisterError } from '@services/selectors';
import { registerUser } from '@services/slices/user-slice';
import { useDispatch, useSelector } from '@services/store';
import { getAuthRedirectState } from '@utils/auth-redirect';

export const Register = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const location = useLocation();
  const errorText = useSelector(selectRegisterError);
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const linkState = getAuthRedirectState(location.state);

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    void dispatch(registerUser({ email, name: userName, password }));
  };

  return (
    <RegisterUI
      errorText={errorText ?? ''}
      email={email}
      userName={userName}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      setUserName={setUserName}
      handleSubmit={handleSubmit}
      linkState={linkState}
    />
  );
};
