import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';

import {
  selectProfileOrders,
  selectProfileOrdersError,
  selectProfileOrdersLoaded,
} from '../../services/selectors';
import { fetchUserOrders } from '../../services/slices/feed-slice';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectProfileOrders);
  const isLoaded = useSelector(selectProfileOrdersLoaded);
  const error = useSelector(selectProfileOrdersError);

  useEffect(() => {
    void dispatch(fetchUserOrders());
  }, [dispatch]);

  if (!isLoaded) {
    return <Preloader />;
  }

  if (error && !orders.length) {
    return (
      <p className="text text_type_main-medium mt-30 ml-10">
        Не удалось загрузить историю заказов
      </p>
    );
  }

  return <ProfileOrdersUI orders={orders} />;
};
