import { getCookie } from '@utils/cookie';

import type { TOrder } from '@utils-types';

/** REST lives on burger.education-services.ru; the order socket is on this host. */
export const FEED_WS_URL = 'wss://norma.education-services.ru/orders/all';

const PROFILE_ORDERS_WS_URL = 'wss://norma.education-services.ru/orders';

export type TFeedWsMessage = {
  success: true;
  orders: TOrder[];
  total: number;
  totalToday: number;
};

export type TProfileOrdersWsMessage = {
  success: true;
  orders: TOrder[];
};

export const getProfileOrdersWsUrl = (): string | null => {
  const accessToken = getCookie('accessToken');
  if (!accessToken) return null;

  const token = accessToken.replace(/^Bearer\s+/i, '');
  if (!token) return null;

  return `${PROFILE_ORDERS_WS_URL}?token=${encodeURIComponent(token)}`;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');

const isOrder = (value: unknown): value is TOrder => {
  if (!isRecord(value)) return false;

  return (
    typeof value._id === 'string' &&
    typeof value.status === 'string' &&
    typeof value.name === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.number === 'number' &&
    isStringArray(value.ingredients)
  );
};

const isOrderArray = (value: unknown): value is TOrder[] =>
  Array.isArray(value) && value.every((item: unknown) => isOrder(item));

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
};

export const parseFeedWsMessage = (raw: string): TFeedWsMessage | null => {
  const data = parseJson(raw);
  if (!isRecord(data) || data.success !== true) return null;
  if (!isOrderArray(data.orders)) return null;
  if (typeof data.total !== 'number' || typeof data.totalToday !== 'number') return null;

  return {
    success: true,
    orders: data.orders,
    total: data.total,
    totalToday: data.totalToday,
  };
};

export const parseProfileOrdersWsMessage = (
  raw: string
): TProfileOrdersWsMessage | null => {
  const data = parseJson(raw);
  if (!isRecord(data) || data.success !== true || !isOrderArray(data.orders))
    return null;

  return {
    success: true,
    orders: data.orders,
  };
};

export const getThunkErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message } = error;
    if (typeof message === 'string' && message) return message;
  }

  return 'Не удалось выполнить запрос';
};
