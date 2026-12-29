import { useSyncExternalStore } from "react";

export type AuthMode = "login" | "register" | "forgot";
export type Route = "home" | AuthMode;

/**
 * Routing berbasis hash supaya refresh dan tautan langsung tetap jalan di
 * GitHub Pages. "#/..." adalah halaman, "#faq" dan sejenisnya tetap anchor.
 */
export const paths: Record<AuthMode, string> = {
  login: "#/masuk",
  register: "#/daftar",
  forgot: "#/lupa-sandi",
};

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const match = (Object.keys(paths) as AuthMode[]).find((k) => paths[k] === hash);
  return match ?? "home";
}
