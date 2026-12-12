import {
  feedWsConnect,
  feedWsDisconnect,
  feedWsMessage,
  profileOrdersWsConnect,
  profileOrdersWsDisconnect,
  profileOrdersWsMessage,
} from './slices/feed-slice';
import {
  FEED_WS_URL,
  getProfileOrdersWsUrl,
  parseFeedWsMessage,
  parseProfileOrdersWsMessage,
} from './ws';

import type { TFeedWsMessage, TProfileOrdersWsMessage } from './ws';
import type {
  ActionCreatorWithPayload,
  ActionCreatorWithoutPayload,
  Middleware,
} from '@reduxjs/toolkit';

const RECONNECT_DELAY = 3000;

type TSocketOptions<Message> = {
  connect: ActionCreatorWithPayload<string>;
  disconnect: ActionCreatorWithoutPayload;
  onMessage: ActionCreatorWithPayload<Message>;
  parse: (raw: string) => Message | null;
  resolveUrl?: () => string | null;
};

export const createSocketMiddleware = <Message>(
  options: TSocketOptions<Message>
): Middleware => {
  return (store) => {
    let socket: WebSocket | null = null;
    let closedByUser = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    const clearReconnect = (): void => {
      if (reconnectTimer === undefined) return;
      clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
    };

    const closeSocket = (): void => {
      if (!socket) return;
      socket.onclose = null;
      socket.close();
      socket = null;
    };

    const openSocket = (url: string): void => {
      closeSocket();
      socket = new WebSocket(url);
      socket.onmessage = (event: MessageEvent<string>): void => {
        const message = options.parse(event.data);
        if (message !== null) {
          store.dispatch(options.onMessage(message));
        }
      };
      socket.onclose = (): void => {
        socket = null;
        if (closedByUser) return;
        reconnectTimer = setTimeout(() => {
          const nextUrl = options.resolveUrl?.() ?? url;
          if (nextUrl) openSocket(nextUrl);
        }, RECONNECT_DELAY);
      };
    };

    return (next) =>
      (action: unknown): unknown => {
        if (options.connect.match(action)) {
          closedByUser = false;
          clearReconnect();
          const url = options.resolveUrl?.() ?? action.payload;
          if (url) openSocket(url);
        }

        if (options.disconnect.match(action)) {
          closedByUser = true;
          clearReconnect();
          closeSocket();
        }

        return next(action);
      };
  };
};

export const feedSocketMiddleware = createSocketMiddleware<TFeedWsMessage>({
  connect: feedWsConnect,
  disconnect: feedWsDisconnect,
  onMessage: feedWsMessage,
  parse: parseFeedWsMessage,
  resolveUrl: () => FEED_WS_URL,
});

export const profileOrdersSocketMiddleware =
  createSocketMiddleware<TProfileOrdersWsMessage>({
    connect: profileOrdersWsConnect,
    disconnect: profileOrdersWsDisconnect,
    onMessage: profileOrdersWsMessage,
    parse: parseProfileOrdersWsMessage,
    resolveUrl: getProfileOrdersWsUrl,
  });
