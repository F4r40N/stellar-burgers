import { fetchIngredients, ingredientsReducer } from '../ingredients-slice';

import type { TIngredient } from '@utils-types';

const bun: TIngredient = {
  _id: 'bun-1',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: 'bun.png',
  image_large: 'bun-large.png',
  image_mobile: 'bun-mobile.png',
};

const initialState = {
  items: [] as TIngredient[],
  isLoading: true,
  error: null,
};

describe('ingredientsReducer', () => {
  it('возвращает начальное состояние для неизвестного экшена', (): void => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual(initialState);
  });

  it('ставит isLoading в true при fetchIngredients.pending', (): void => {
    const state = ingredientsReducer(
      { ...initialState, isLoading: false, error: { name: 'Error', message: 'fail' } },
      fetchIngredients.pending('request-id', undefined)
    );

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('сохраняет ингредиенты при fetchIngredients.fulfilled', (): void => {
    const state = ingredientsReducer(
      initialState,
      fetchIngredients.fulfilled([bun], 'request-id', undefined)
    );

    expect(state.isLoading).toBe(false);
    expect(state.items).toEqual([bun]);
    expect(state.error).toBeNull();
  });

  it('сохраняет ошибку при fetchIngredients.rejected', (): void => {
    const error = new Error('Не удалось загрузить ингредиенты');
    const state = ingredientsReducer(
      initialState,
      fetchIngredients.rejected(error, 'request-id', undefined)
    );

    expect(state.isLoading).toBe(false);
    expect(state.items).toEqual([]);
    expect(state.error?.message).toBe(error.message);
  });
});
