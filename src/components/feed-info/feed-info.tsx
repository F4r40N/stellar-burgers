import { FeedInfoUI } from '@ui';

import {
  selectFeedError,
  selectFeedLoading,
  selectFeedOrders,
  selectFeedTotal,
  selectFeedTotalToday,
} from '@services/selectors';
import { useSelector } from '@services/store';

import type { TFeedState, TOrder } from '@utils-types';

const ORDERS_STATUS_LIMIT = 20;

const getOrders = (orders: TOrder[], status: string): number[] =>
  orders
    .filter((item) => item.status === status)
    .map((item) => item.number)
    .slice(0, ORDERS_STATUS_LIMIT);

export const FeedInfo = (): React.JSX.Element => {
  const orders = useSelector(selectFeedOrders);
  const total = useSelector(selectFeedTotal);
  const totalToday = useSelector(selectFeedTotalToday);
  const isLoading = useSelector(selectFeedLoading);
  const error = useSelector(selectFeedError);

  const feed: TFeedState = {
    orders,
    total,
    totalToday,
    isLoading,
    error,
  };

  const readyOrders = getOrders(orders, 'done');
  const pendingOrders = [
    ...getOrders(orders, 'pending'),
    ...getOrders(orders, 'created'),
  ].slice(0, ORDERS_STATUS_LIMIT);

  return (
    <FeedInfoUI readyOrders={readyOrders} pendingOrders={pendingOrders} feed={feed} />
  );
};
