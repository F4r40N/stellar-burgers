export const getAuthRedirectState = (
  state: unknown
): { from: { pathname: string } } | undefined => {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return undefined;
  }

  const { from } = state;
  if (typeof from !== 'object' || from === null || !('pathname' in from)) {
    return undefined;
  }

  const { pathname } = from;
  if (typeof pathname !== 'string' || pathname === '' || pathname === '/login') {
    return undefined;
  }

  return { from: { pathname } };
};
