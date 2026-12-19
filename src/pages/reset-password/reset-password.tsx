import { ResetPasswordUI } from '@ui-pages';
import { type SyntheticEvent, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { resetPassword } from '@services/slices/user-slice';
import { useDispatch } from '@services/store';
import { getThunkErrorMessage } from '@services/utils';
import { getAuthRedirectState } from '@utils/auth-redirect';

export const ResetPassword = (): React.JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const linkState = getAuthRedirectState(location.state);

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    setError(null);

    void dispatch(resetPassword({ password, token }))
      .unwrap()
      .then(() => {
        localStorage.removeItem('resetPassword');
        void navigate('/login', { state: linkState });
      })
      .catch((err: unknown) => {
        setError(new Error(getThunkErrorMessage(err)));
      });
  };

  useEffect(() => {
    if (!localStorage.getItem('resetPassword')) {
      void navigate('/forgot-password', { replace: true, state: linkState });
    }
  }, [linkState, navigate]);

  return (
    <ResetPasswordUI
      errorText={error?.message}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
      linkState={linkState}
    />
  );
};
