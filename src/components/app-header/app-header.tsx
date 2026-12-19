import { AppHeaderUI } from '@ui';
import { useLocation } from 'react-router-dom';

import { selectUser } from '@services/selectors';
import { useSelector } from '@services/store';

export const AppHeader = (): React.JSX.Element => {
  const userName = useSelector(selectUser)?.name;
  const { pathname } = useLocation();
  const isConstructorHighlighted = pathname.startsWith('/ingredients');

  return (
    <AppHeaderUI
      userName={userName}
      isConstructorHighlighted={isConstructorHighlighted}
    />
  );
};
