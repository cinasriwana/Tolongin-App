export type Role = "customer" | "helper";

export type AuthRequest =
  | { mode: "login"; email: string; password: string }
  | { mode: "register"; name: string; email: string; university: string; password: string; role: Role }
  | { mode: "forgot"; email: string };

export type AuthResult = { status: "ok" } | { status: "unavailable" };

/**
 * Titik integrasi backend. Selama backend belum ada, fungsi ini sengaja tidak
 * mengirim maupun menyimpan apa pun dan selalu menjawab "unavailable".
 *
 * Saat backend siap: kirim `request` lewat HTTPS, biarkan server yang melakukan
 * hashing, dan simpan sesi di cookie HttpOnly. Jangan taruh kata sandi atau
 * token di localStorage. `role` hanyalah peran awal, satu akun bisa berganti peran.
 */
export async function submitAuth(request: AuthRequest): Promise<AuthResult> {
  void request;
  return { status: "unavailable" };
}
