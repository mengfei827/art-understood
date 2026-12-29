export type FavoriteActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  favorite?: boolean;
};
