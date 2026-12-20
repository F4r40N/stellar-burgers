import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const testsDir = path.dirname(fileURLToPath(import.meta.url));

const BUN_NAME = 'Краторная булка N-200i';
const FILLING_NAME = 'Биокотлета из марсианской Магнолии';
const ORDER_NUMBER = '12345';
const FAKE_ACCESS_TOKEN = 'Bearer fake-access-token';
const FAKE_REFRESH_TOKEN = 'fake-refresh-token';

const harPath = (fileName: string): string => path.join(testsDir, 'hars', fileName);

const mockBackend = async (page: Page, files: string[]): Promise<void> => {
  await page.route('**/api/**', (route) => route.abort());

  const routes: Record<string, string | RegExp> = {
    'ingredients.har': '**/api/ingredients',
    'user.har': '**/api/auth/user',
    'order.har': /\/api\/orders/,
  };

  for (const file of files) {
    await page.routeFromHAR(harPath(file), {
      url: routes[file],
      update: false,
      notFound: 'abort',
    });
  }
};

const addIngredientByName = async (page: Page, name: string): Promise<void> => {
  const card = page.getByTestId('ingredient-card').filter({ hasText: name });
  await card.getByRole('button', { name: 'Добавить' }).click();
};

const constructorSection = (page: Page): ReturnType<Page['getByTestId']> =>
  page.getByTestId('burger-constructor');

const modalRoot = (page: Page): ReturnType<Page['locator']> => page.locator('#modals');

const openConstructor = async (page: Page): Promise<void> => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Соберите бургер' })).toBeVisible();
};

test.describe('Конструктор бургера: добавление ингредиентов', () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page, ['ingredients.har']);
    await openConstructor(page);
  });

  test('добавляет булку из списка в конструктор', async ({ page }) => {
    const constructor = constructorSection(page);

    await expect(constructor.getByText('Выберите булки')).toHaveCount(2);

    await addIngredientByName(page, BUN_NAME);

    await expect(constructor.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(constructor.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
    await expect(constructor.getByText('Выберите булки')).toHaveCount(0);
  });

  test('добавляет начинку из списка в конструктор', async ({ page }) => {
    const constructor = constructorSection(page);

    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    await addIngredientByName(page, FILLING_NAME);

    await expect(constructor.getByText(FILLING_NAME)).toBeVisible();
    await expect(constructor.getByText('Выберите начинку')).toHaveCount(0);
  });
});

test.describe('Конструктор бургера: модальное окно ингредиента', () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page, ['ingredients.har']);
    await openConstructor(page);
  });

  test('открывает модальное окно с данными выбранного ингредиента', async ({ page }) => {
    await page.getByRole('link', { name: new RegExp(BUN_NAME) }).click();

    const modal = modalRoot(page);

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();
    await expect(modal.getByRole('heading', { name: BUN_NAME })).toBeVisible();
    await expect(modal.getByText('Калории, ккал')).toBeVisible();
    await expect(modal.getByText('420', { exact: true })).toBeVisible();
    await expect(modal.getByText('Белки, г')).toBeVisible();
    await expect(modal.getByText('80', { exact: true })).toBeVisible();
  });

  test('закрывает модальное окно ингредиента по клику на крестик', async ({ page }) => {
    await page.getByRole('link', { name: new RegExp(BUN_NAME) }).click();

    const modal = modalRoot(page);

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByRole('heading', { name: 'Детали ингредиента' })).toHaveCount(
      0
    );
    await expect(modal.getByRole('heading', { name: BUN_NAME })).toHaveCount(0);
  });

  test('закрывает модальное окно ингредиента по клику на оверлей', async ({ page }) => {
    await page.getByRole('link', { name: new RegExp(BUN_NAME) }).click();

    const modal = modalRoot(page);

    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await modal.getByTestId('modal-overlay').click({
      position: { x: 8, y: 8 },
    });

    await expect(modal.getByRole('heading', { name: 'Детали ингредиента' })).toHaveCount(
      0
    );
  });
});

test.describe('Конструктор бургера: создание заказа', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'accessToken',
        value: FAKE_ACCESS_TOKEN,
        url: 'http://localhost:4000',
      },
    ]);
    await page.addInitScript((refreshToken) => {
      window.localStorage.setItem('refreshToken', refreshToken);
    }, FAKE_REFRESH_TOKEN);

    await mockBackend(page, ['ingredients.har', 'user.har', 'order.har']);
    await openConstructor(page);
  });

  test('оформляет заказ, показывает номер и очищает конструктор', async ({ page }) => {
    const constructor = constructorSection(page);
    const modal = modalRoot(page);

    await addIngredientByName(page, BUN_NAME);
    await addIngredientByName(page, FILLING_NAME);

    await expect(constructor.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(constructor.getByText(FILLING_NAME)).toBeVisible();

    await constructor.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(modal.getByText(ORDER_NUMBER, { exact: true })).toBeVisible();
    await expect(modal.getByText('идентификатор заказа')).toBeVisible();
    await expect(constructor.getByText('Выберите булки')).toHaveCount(2);
    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByText('идентификатор заказа')).toHaveCount(0);
    await expect(modal.getByText(ORDER_NUMBER, { exact: true })).toHaveCount(0);
    await expect(modal.getByTestId('modal')).toHaveCount(0);
  });
});
