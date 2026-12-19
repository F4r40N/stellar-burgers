import type { Dispatch, SetStateAction, SyntheticEvent } from 'react';

export type AuthLinkState = {
  from: { pathname: string };
};

export type PageUIProps = {
  errorText: string | undefined;
  email: string;
  setEmail: Dispatch<SetStateAction<string>>;
  handleSubmit: (e: SyntheticEvent) => void;
  linkState?: AuthLinkState;
};
