import type { RootState } from './store';
import type { SerializedError } from '@reduxjs/toolkit';
import type { TConstructorState, TIngredient, TOrder, TUser } from '@utils-types';

export const selectIngredients = (state: RootState): TIngredient[] =>
  state.ingredients.items;

export const selectIngredientsLoading = (state: RootState): boolean =>
  state.ingredients.isLoading;

export const selectIngredientsError = (state: RootState): SerializedError | null =>
  state.ingredients.error;

export const selectIngredientById =
  (id: string | undefined) =>
  (state: RootState): TIngredient | null =>
    state.ingredients.items.find((item) => item._id === id) ?? null;

export const selectConstructorItems = (state: RootState): TConstructorState =>
  state.burgerConstructor;

export const selectOrderRequest = (state: RootState): boolean =>
  state.order.orderRequest;

export const selectOrderModalData = (state: RootState): TOrder | null =>
  state.order.orderModalData;

export const selectCurrentOrder = (state: RootState): TOrder | null =>
  state.order.currentOrder;

export const selectOrderLoadError = (state: RootState): string | null =>
  state.order.loadError;

export const selectOrderLoading = (state: RootState): boolean => state.order.isLoading;

export const selectOrderError = (state: RootState): string | null => state.order.error;

export const selectFeedOrders = (state: RootState): TOrder[] => state.feed.orders;

export const selectFeedTotal = (state: RootState): number => state.feed.total;

export const selectFeedTotalToday = (state: RootState): number => state.feed.totalToday;

export const selectFeedLoading = (state: RootState): boolean => state.feed.isLoading;

export const selectFeedError = (state: RootState): string | null => state.feed.error;

export const selectProfileOrders = (state: RootState): TOrder[] =>
  state.feed.profileOrders;

export const selectProfileOrdersLoading = (state: RootState): boolean =>
  state.feed.isProfileOrdersLoading;

export const selectProfileOrdersLoaded = (state: RootState): boolean =>
  state.feed.isProfileOrdersLoaded;

export const selectProfileOrdersError = (state: RootState): string | null =>
  state.feed.profileOrdersError;

export const selectUser = (state: RootState): TUser | null => state.user.user;

export const selectIsAuthChecked = (state: RootState): boolean =>
  state.user.isAuthChecked;

export const selectLoginError = (state: RootState): string | null =>
  state.user.loginError;

export const selectRegisterError = (state: RootState): string | null =>
  state.user.registerError;

export const selectUpdateUserError = (state: RootState): string | null =>
  state.user.updateUserError;
