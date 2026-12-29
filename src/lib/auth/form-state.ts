export type AuthFieldErrors = {
  displayName?: string;
  email?: string;
  password?: string;
};

export type AuthFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: AuthFieldErrors;
};

export const INITIAL_AUTH_STATE: AuthFormState = { status: "idle" };
