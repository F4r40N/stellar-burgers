import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  selectConstructorItems,
  selectIsAuthChecked,
  selectOrderError,
  selectOrderModalData,
  selectOrderRequest,
  selectUser,
} from '@services/selectors';
import { fetchFeeds, fetchUserOrders } from '@services/slices/feed-slice';
import { clearOrder, createOrder } from '@services/slices/order-slice';
import { useDispatch, useSelector } from '@services/store';

import type { TConstructorIngredient } from '@utils-types';

export const BurgerConstructor = (): React.JSX.Element | null => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const constructorItems = useSelector(selectConstructorItems);
  const orderRequest = useSelector(selectOrderRequest);
  const orderModalData = useSelector(selectOrderModalData);
  const orderError = useSelector(selectOrderError);
  const user = useSelector(selectUser);
  const isAuthChecked = useSelector(selectIsAuthChecked);

  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest || !isAuthChecked) return;

    if (!user) {
      void navigate('/login', { state: { from: location } });
      return;
    }

    const bunId = constructorItems.bun._id;
    void dispatch(
      createOrder([
        bunId,
        ...constructorItems.ingredients.map((item) => item._id),
        bunId,
      ])
    )
      .unwrap()
      .then(() => {
        void dispatch(fetchFeeds());
        void dispatch(fetchUserOrders());
      })
      .catch(() => undefined);
  };

  const closeOrderModal = (): void => {
    dispatch(clearOrder());
  };

  const price = useMemo(
    () =>
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      constructorItems.ingredients.reduce(
        (sum: number, item: TConstructorIngredient) => sum + item.price,
        0
      ),
    [constructorItems]
  );

  return (
    <>
      <BurgerConstructorUI
        price={price}
        orderRequest={orderRequest}
        constructorItems={constructorItems}
        orderModalData={orderModalData}
        onOrderClick={onOrderClick}
        closeOrderModal={closeOrderModal}
      />
      {orderError && (
        <p
          className="text text_type_main-default mt-4 mr-4"
          style={{ color: '#e52b1a' }}
        >
          {orderError}
        </p>
      )}
    </>
  );
};
