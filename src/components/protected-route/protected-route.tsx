import { Preloader } from '@ui';
import { Navigate, useLocation } from 'react-router-dom';

import { useSelector } from '@services/store';

import { selectIsAuthChecked, selectUser } from '../../services/selectors';

type ProtectedRouteProps = {
  onlyUnAuth?: boolean;
  children: React.JSX.Element;
};

const getFromPath = (state: unknown): string => {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return '/';
  }

  const { from } = state;
  if (typeof from !== 'object' || from === null || !('pathname' in from)) {
    return '/';
  }

  if (
    typeof from.pathname !== 'string' ||
    !from.pathname ||
    from.pathname === '/login'
  ) {
    return '/';
  }

  return from.pathname;
};

export const ProtectedRoute = ({
  onlyUnAuth = false,
  children,
}: ProtectedRouteProps): React.JSX.Element => {
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const user = useSelector(selectUser);
  const location = useLocation();

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!onlyUnAuth && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (onlyUnAuth && user) {
    return <Navigate to={getFromPath(location.state)} replace />;
  }

  return children;
};
