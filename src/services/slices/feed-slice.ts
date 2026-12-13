import { getFeedsApi, getOrdersApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logoutUser } from './user-slice';

import type { TOrder } from '@utils-types';

type TFeedSliceState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  isLoading: boolean;
  error: string | null;
  profileOrders: TOrder[];
  isProfileOrdersLoading: boolean;
  isProfileOrdersLoaded: boolean;
  profileOrdersError: string | null;
};

export const fetchFeeds = createAsyncThunk('feed/fetchAll', async () => {
  const data = await getFeedsApi();
  return {
    orders: data.orders,
    total: data.total,
    totalToday: data.totalToday,
  };
});

export const fetchUserOrders = createAsyncThunk('feed/fetchUserOrders', getOrdersApi);

const initialState: TFeedSliceState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: true,
  error: null,
  profileOrders: [],
  isProfileOrdersLoading: false,
  isProfileOrdersLoaded: false,
  profileOrdersError: null,
};

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить ленту заказов';
      })
      .addCase(fetchUserOrders.pending, (state) => {
        state.isProfileOrdersLoading = true;
        state.profileOrdersError = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.isProfileOrdersLoading = false;
        state.isProfileOrdersLoaded = true;
        state.profileOrders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.isProfileOrdersLoading = false;
        state.isProfileOrdersLoaded = true;
        state.profileOrdersError =
          action.error.message ?? 'Не удалось загрузить историю заказов';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.profileOrders = [];
        state.isProfileOrdersLoaded = false;
        state.profileOrdersError = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.profileOrders = [];
        state.isProfileOrdersLoaded = false;
        state.profileOrdersError = null;
      });
  },
});

export const feedReducer = feedSlice.reducer;
