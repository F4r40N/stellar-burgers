import { ForgotPasswordUI } from '@ui-pages';
import { useState, type SyntheticEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { forgotPassword } from '@services/slices/user-slice';
import { useDispatch } from '@services/store';
import { getThunkErrorMessage } from '@services/utils';
import { getAuthRedirectState } from '@utils/auth-redirect';

export const ForgotPassword = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const linkState = getAuthRedirectState(location.state);

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    setError(null);

    void dispatch(forgotPassword({ email }))
      .unwrap()
      .then(() => {
        localStorage.setItem('resetPassword', 'true');
        void navigate('/reset-password', { replace: true, state: linkState });
      })
      .catch((err: unknown) => {
        setError(new Error(getThunkErrorMessage(err)));
      });
  };

  return (
    <ForgotPasswordUI
      errorText={error?.message}
      email={email}
      setEmail={setEmail}
      handleSubmit={handleSubmit}
      linkState={linkState}
    />
  );
};
