import {
  addIngredient,
  burgerConstructorReducer,
  moveIngredient,
  removeIngredient,
} from '../burger-constructor-slice';
import { createOrder } from '../order-slice';

import type { TConstructorIngredient, TIngredient, TOrder } from '@utils-types';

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

const filling: TIngredient = {
  _id: 'main-1',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 420,
  fat: 142,
  carbohydrates: 242,
  calories: 4242,
  price: 424,
  image: 'meat.png',
  image_large: 'meat-large.png',
  image_mobile: 'meat-mobile.png',
};

const sauce: TIngredient = {
  _id: 'sauce-1',
  name: 'Соус Spicy-X',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'sauce.png',
  image_large: 'sauce-large.png',
  image_mobile: 'sauce-mobile.png',
};

const fillingItem: TConstructorIngredient = { ...filling, id: 'filling-id' };
const sauceItem: TConstructorIngredient = { ...sauce, id: 'sauce-id' };

const filledState = {
  bun: { ...bun, id: 'bun-id' },
  ingredients: [fillingItem, sauceItem],
};

const order: TOrder = {
  _id: 'order-1',
  status: 'done',
  name: 'Краторный бургер',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  number: 12345,
  ingredients: [bun._id, filling._id, bun._id],
};

describe('burgerConstructorReducer', () => {
  it('возвращает начальное состояние для неизвестного экшена', (): void => {
    expect(burgerConstructorReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      bun: null,
      ingredients: [],
    });
  });

  it('добавляет булку в конструктор', (): void => {
    const state = burgerConstructorReducer(undefined, addIngredient(bun));

    expect(state.bun).toMatchObject(bun);
    expect(state.bun?.id).toEqual(expect.any(String));
    expect(state.ingredients).toEqual([]);
  });

  it('добавляет начинку в конструктор', (): void => {
    const state = burgerConstructorReducer(undefined, addIngredient(filling));

    expect(state.bun).toBeNull();
    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0]).toMatchObject(filling);
    expect(state.ingredients[0].id).toEqual(expect.any(String));
  });

  it('удаляет ингредиент из конструктора', (): void => {
    const state = burgerConstructorReducer(
      filledState,
      removeIngredient(fillingItem.id)
    );

    expect(state.ingredients).toEqual([sauceItem]);
    expect(state.bun).toEqual(filledState.bun);
  });

  it('перемещает ингредиент вверх', (): void => {
    const state = burgerConstructorReducer(
      filledState,
      moveIngredient({ index: 1, direction: 'up' })
    );

    expect(state.ingredients).toEqual([sauceItem, fillingItem]);
  });

  it('перемещает ингредиент вниз', (): void => {
    const state = burgerConstructorReducer(
      filledState,
      moveIngredient({ index: 0, direction: 'down' })
    );

    expect(state.ingredients).toEqual([sauceItem, fillingItem]);
  });

  it('очищает конструктор после успешного создания заказа', (): void => {
    const state = burgerConstructorReducer(
      filledState,
      createOrder.fulfilled(order, 'request-id', [bun._id, filling._id, bun._id])
    );

    expect(state).toEqual({
      bun: null,
      ingredients: [],
    });
  });
});
