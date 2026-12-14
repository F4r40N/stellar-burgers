import {
  forgotPasswordApi,
  getUserApi,
  loginUserApi,
  logoutApi,
  refreshToken,
  registerUserApi,
  resetPasswordApi,
  updateUserApi,
} from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { deleteCookie, getCookie, setCookie } from '@utils/cookie';

import type { TLoginData, TRegisterData } from '@api';
import type { TUser } from '@utils-types';

type TUserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  loginError: string | null;
  registerError: string | null;
  updateUserError: string | null;
};

type TAuthPayload = Awaited<ReturnType<typeof loginUserApi>>;

const persistTokens = (accessToken: string, refreshTokenValue: string): void => {
  setCookie('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshTokenValue);
};

const clearTokens = (): void => {
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
};

const isAuthTokenError = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message === 'jwt expired' ||
    message === 'jwt malformed' ||
    message === 'Token is invalid' ||
    message === 'invalid token' ||
    message.toLowerCase().includes('token')
  );
};

const authUser = (data: TAuthPayload): TUser => {
  persistTokens(data.accessToken, data.refreshToken);
  return data.user;
};

export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData) => authUser(await registerUserApi(data))
);

export const loginUser = createAsyncThunk('user/login', async (data: TLoginData) =>
  authUser(await loginUserApi(data))
);

export const checkUserAuth = createAsyncThunk('user/checkAuth', async () => {
  if (!getCookie('accessToken') && !localStorage.getItem('refreshToken')) {
    return null;
  }

  try {
    if (!getCookie('accessToken')) {
      await refreshToken();
    }

    const data = await getUserApi();
    if (!data.success) {
      clearTokens();
      return null;
    }

    return data.user;
  } catch (error) {
    if (isAuthTokenError(error)) {
      clearTokens();
    }
    throw error;
  }
});

export const updateUser = createAsyncThunk(
  'user/update',
  async (data: Partial<TRegisterData>) => {
    const response = await updateUserApi(data);
    if (!response.success) {
      throw new Error('Не удалось обновить данные');
    }
    return response.user;
  }
);

export const logoutUser = createAsyncThunk('user/logout', async () => {
  try {
    await logoutApi();
  } finally {
    clearTokens();
  }
});

export const forgotPassword = createAsyncThunk('user/forgotPassword', forgotPasswordApi);

export const resetPassword = createAsyncThunk('user/resetPassword', resetPasswordApi);

const initialState: TUserState = {
  user: null,
  isAuthChecked: false,
  loginError: null,
  registerError: null,
  updateUserError: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.registerError = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerError = action.error.message ?? 'Не удалось зарегистрироваться';
      })
      .addCase(loginUser.pending, (state) => {
        state.loginError = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginError = action.error.message ?? 'Не удалось войти';
      })
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(checkUserAuth.rejected, (state) => {
        state.user = null;
        state.isAuthChecked = true;
      })
      .addCase(updateUser.pending, (state) => {
        state.updateUserError = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.updateUserError = action.error.message ?? 'Не удалось сохранить данные';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.user = null;
      });
  },
});

export const userReducer = userSlice.reducer;
