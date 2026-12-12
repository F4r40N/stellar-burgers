import { AppHeader, IngredientDetails, Modal, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  ProfileOrders,
  Register,
  ResetPassword,
} from '@pages';
import { Preloader } from '@ui';
import { useEffect } from 'react';
import {
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  type Location,
} from 'react-router-dom';

import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsLoading,
  selectIsAuthChecked,
  selectUser,
} from '@services/selectors';
import {
  feedWsConnect,
  feedWsDisconnect,
  profileOrdersWsConnect,
  profileOrdersWsDisconnect,
} from '@services/slices/feed-slice';
import { fetchIngredients } from '@services/slices/ingredients-slice';
import { checkUserAuth } from '@services/slices/user-slice';
import { useDispatch, useSelector } from '@services/store';
import { FEED_WS_URL, getProfileOrdersWsUrl } from '@services/ws';

import { ProtectedRoute } from '../protected-route/protected-route';

import type { AppContentProps } from './type';

import '../../index.css';

import styles from './app.module.css';

const getBackgroundLocation = (state: unknown): Location | undefined => {
  if (typeof state !== 'object' || state === null || !('background' in state)) {
    return undefined;
  }

  const { background } = state;
  if (
    typeof background !== 'object' ||
    background === null ||
    !('pathname' in background) ||
    typeof background.pathname !== 'string'
  ) {
    return undefined;
  }

  return background as Location;
};

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const ingredients = useSelector(selectIngredients);
  const isIngredientsLoading = useSelector(selectIngredientsLoading);
  const ingredientsError = useSelector(selectIngredientsError);
  const user = useSelector(selectUser);
  const isAuthChecked = useSelector(selectIsAuthChecked);

  useEffect(() => {
    void dispatch(fetchIngredients());
    void dispatch(checkUserAuth());
    dispatch(feedWsConnect(FEED_WS_URL));

    return (): void => {
      dispatch(feedWsDisconnect());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuthChecked && user) {
      const url = getProfileOrdersWsUrl();
      if (url) dispatch(profileOrdersWsConnect(url));
    } else {
      dispatch(profileOrdersWsDisconnect());
    }

    return (): void => {
      dispatch(profileOrdersWsDisconnect());
    };
  }, [dispatch, isAuthChecked, user]);

  return (
    <div className={styles.app}>
      <AppHeader />
      <AppContent
        ingredients={ingredients}
        isLoading={isIngredientsLoading}
        error={ingredientsError}
      />
    </div>
  );
};

export default App;

/* Маршруты показываются только когда ингредиенты загружены: без них не
   отрисовать ни конструктор, ни состав заказа. */
const AppContent = ({
  ingredients,
  isLoading,
  error,
}: AppContentProps): React.JSX.Element => {
  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return (
      <p className={`${styles.message} text text_type_main-medium`}>
        Не удалось загрузить ингредиенты
        {error.message ? `: ${error.message}` : '.'}
      </p>
    );
  }

  if (!ingredients.length) {
    return (
      <p className={`${styles.message} text text_type_main-medium`}>Нет ингредиентов</p>
    );
  }

  return <RouteComponent />;
};

const IngredientPage = (): React.JSX.Element => (
  <div className={styles.detailPageWrap}>
    <h1 className={`${styles.detailHeader} text text_type_main-large`}>
      Детали ингредиента
    </h1>
    <IngredientDetails />
  </div>
);

const OrderPage = (): React.JSX.Element => {
  const { number = '' } = useParams();

  return (
    <div className={styles.detailPageWrap}>
      <p className={`${styles.detailHeader} text text_type_digits-default`}>
        #{number.padStart(6, '0')}
      </p>
      <OrderInfo />
    </div>
  );
};

const IngredientModal = (): React.JSX.Element => {
  const navigate = useNavigate();

  return (
    <Modal
      title="Детали ингредиента"
      onClose={() => {
        void navigate(-1);
      }}
    >
      <IngredientDetails />
    </Modal>
  );
};

const OrderModal = (): React.JSX.Element => {
  const { number = '' } = useParams();
  const navigate = useNavigate();

  return (
    <Modal
      title={`#${number.padStart(6, '0')}`}
      onClose={() => {
        void navigate(-1);
      }}
    >
      <OrderInfo />
    </Modal>
  );
};

const RouteComponent = (): React.JSX.Element => {
  const location = useLocation();
  const background = getBackgroundLocation(location.state);

  return (
    <>
      <Routes location={background ?? location}>
        <Route path="/" element={<ConstructorPage />} />
        <Route path="/feed" element={<Feed />} />
        <Route
          path="/login"
          element={
            <ProtectedRoute onlyUnAuth>
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute onlyUnAuth>
              <Register />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <ProtectedRoute onlyUnAuth>
              <ForgotPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <ProtectedRoute onlyUnAuth>
              <ResetPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/orders"
          element={
            <ProtectedRoute>
              <ProfileOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/orders/:number"
          element={
            <ProtectedRoute>
              <OrderPage />
            </ProtectedRoute>
          }
        />
        <Route path="/feed/:number" element={<OrderPage />} />
        <Route path="/ingredients/:id" element={<IngredientPage />} />
        <Route path="*" element={<NotFound404 />} />
      </Routes>

      {background && (
        <Routes>
          <Route path="/ingredients/:id" element={<IngredientModal />} />
          <Route path="/feed/:number" element={<OrderModal />} />
          <Route
            path="/profile/orders/:number"
            element={
              <ProtectedRoute>
                <OrderModal />
              </ProtectedRoute>
            }
          />
        </Routes>
      )}
    </>
  );
};
