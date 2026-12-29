import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, GraduationCap, Info, Lock, Mail, Repeat, ShieldCheck, User } from "lucide-react";
import { Logo } from "../Logo";
import { AuthStage, type Mood } from "./AuthStage";
import { Field } from "./Field";
import { art } from "../../lib/art";
import { submitAuth, type Role } from "../../lib/auth";
import { cn } from "../../lib/cn";
import { EARLY_ACCESS_FORM } from "../../lib/links";
import { paths, type AuthMode } from "../../lib/useHashRoute";

type Values = { name: string; email: string; university: string; password: string; confirm: string };
type Key = keyof Values;
type Errors = Partial<Record<Key | "role", string>>;

const empty: Values = { name: "", email: "", university: "", password: "", confirm: "" };

const campuses = [
  "Universitas Indonesia", "Universitas Gadjah Mada", "Institut Teknologi Bandung", "Universitas Airlangga",
  "Universitas Brawijaya", "Universitas Diponegoro", "Universitas Padjadjaran", "Universitas Hasanuddin",
  "Institut Teknologi Sepuluh Nopember", "IPB University", "Universitas Sebelas Maret", "Universitas Sumatera Utara",
  "Bina Nusantara University", "Universitas Mercu Buana", "Universitas Esa Unggul", "Universitas Tarumanagara", "Universitas Trisakti",
];

const copy: Record<AuthMode, { title: string; sub: string; cta: string; doc: string }> = {
  login: { title: "Masuk ke Tolongin", sub: "Lanjutkan Quest atau cari bantuan baru.", cta: "Masuk", doc: "Masuk" },
  register: { title: "Buat akun Tolongin", sub: "Satu akun untuk minta bantuan dan membantu.", cta: "Buat akun", doc: "Daftar" },
  forgot: { title: "Lupa kata sandi", sub: "Tulis email akunmu untuk menerima tautan atur ulang.", cta: "Kirim tautan", doc: "Lupa kata sandi" },
};

const fieldsOf: Record<AuthMode, Key[]> = {
  login: ["email", "password"],
  register: ["name", "email", "university", "password", "confirm"],
  forgot: ["email"],
};

function check(key: Key, v: Values, mode: AuthMode): string | undefined {
  switch (key) {
    case "name": return v.name.trim().length < 3 ? "Tulis nama lengkapmu, minimal 3 huruf." : undefined;
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()) ? undefined : "Tulis email lengkap, contohnya nama@kampus.ac.id.";
    case "university": return v.university.trim().length < 2 ? "Isi nama perguruan tinggimu." : undefined;
    case "password":
      if (!v.password) return "Isi kata sandimu.";
      return mode === "register" && v.password.length < 8 ? "Gunakan minimal 8 karakter." : undefined;
    case "confirm": return !v.confirm ? "Ulangi kata sandimu." : v.confirm !== v.password ? "Belum sama dengan kata sandi di atas." : undefined;
  }
}

/** Kolom yang membuka dan menutup halus saat berpindah halaman. */
function Collapse({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1] }}
      className="-mx-1 overflow-hidden px-1"
    >
      <div className="pb-3.5">{children}</div>
    </motion.div>
  );
}

const roleCards: { role: Role; title: string; desc: string; img: string }[] = [
  { role: "customer", title: "Customer", desc: "Aku butuh bantuan", img: art.customer },
  { role: "helper", title: "Helper", desc: "Aku mau membantu", img: art.penolong },
];

function RolePicker({ value, error, onPick }: { value: Role | null; error?: string; onPick: (r: Role) => void }) {
  return (
    <fieldset aria-describedby={error ? "role-e" : "role-note"}>
      <legend className="mb-2 text-sm font-bold text-ink">Mulai sebagai apa?</legend>
      <div className="grid grid-cols-2 gap-3">
        {roleCards.map((c) => {
          const on = value === c.role;
          const gold = c.role === "helper";
          return (
            <motion.label
              key={c.role}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "group relative block h-[132px] cursor-pointer overflow-hidden rounded-2xl border-2 p-3 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
                on ? (gold ? "border-gold bg-gold" : "border-brand bg-brand") : error ? "border-red-600 bg-white" : "border-line bg-white hover:border-brand/50",
              )}
            >
              <input type="radio" name="role" value={c.role} checked={on} onChange={() => onPick(c.role)} className="sr-only" />
              <span className={cn("relative z-10 block text-base font-extrabold", on && !gold ? "text-white" : "text-brand-deep")}>{c.title}</span>
              <span className={cn("relative z-10 block max-w-[5.6rem] text-xs font-medium leading-snug", on ? (gold ? "text-brand-deep" : "text-white") : "text-ink-soft")}>{c.desc}</span>
              <motion.img
                src={c.img}
                alt=""
                className="absolute -bottom-3 -right-3 w-[98px] sm:w-[112px] origin-bottom"
                animate={{ scale: on ? 1.16 : 1, rotate: on ? -3 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 13 }}
              />
              <motion.span
                initial={false}
                animate={{ scale: on ? 1 : 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                className="absolute bottom-2.5 left-3 z-10 grid h-6 w-6 place-items-center rounded-full bg-white text-brand"
              >
                <Check className="h-4 w-4" strokeWidth={3} />
              </motion.span>
            </motion.label>
          );
        })}
      </div>
      {error && <p id="role-e" className="px-1 pt-1.5 text-[13px] font-medium text-red-700">{error}</p>}
      <p id="role-note" className="mt-2.5 flex items-center gap-2 text-[13px] text-ink-soft">
        <Repeat className="h-4 w-4 shrink-0 text-brand" /> Ini hanya peran awal. Kamu bisa berganti kapan saja di akun yang sama.
      </p>
    </fieldset>
  );
}

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<Values>(empty);
  const [role, setRole] = useState<Role | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [focus, setFocus] = useState<Key | "role" | null>(null);
  const [visible, setVisible] = useState(false);
  const [flash, setFlash] = useState<"sad" | "happy" | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const c = copy[mode];

  // Berpindah halaman: bersihkan pesan dan kata sandi, pertahankan email
  const [lastMode, setLastMode] = useState(mode);
  if (mode !== lastMode) {
    setLastMode(mode);
    setErrors({});
    setUnavailable(false);
    setFlash(null);
    setVisible(false);
    setV((s) => ({ ...s, password: "", confirm: "" }));
  }

  useEffect(() => {
    document.title = `${copy[mode].doc} — Tolongin`;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [mode]);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 1600);
    return () => clearTimeout(id);
  }, [flash]);

  useEffect(() => {
    if (unavailable) notice.current?.focus();
  }, [unavailable]);

  const bind = (key: Key) => ({
    name: key,
    value: v[key],
    error: errors[key],
    onValue: (val: string) => {
      const next = { ...v, [key]: val };
      setV(next);
      setUnavailable(false);
      if (errors[key]) setErrors((e) => ({ ...e, [key]: check(key, next, mode) }));
    },
    onFocus: () => setFocus(key),
    onBlur: () => {
      setFocus(null);
      if (v[key]) setErrors((e) => ({ ...e, [key]: check(key, v, mode) }));
    },
  });

  const secret = focus === "password" || focus === "confirm";
  const mood: Mood = flash ?? (secret ? (visible ? "peek" : "hide") : focus && focus !== "role" ? "look" : "idle");
  const lean = focus && focus !== "role" ? Math.min(1, v[focus].length / 24) : 0;
  const first = v.name.trim().split(/\s+/)[0].slice(0, 14);

  const message =
    flash === "sad" ? "Ada yang perlu dicek dulu, ya."
    : unavailable ? "Sebentar lagi, ya!"
    : secret ? (visible ? "Eh, ngintip dikit…" : "Tenang, kami nggak lihat!")
    : focus === "name" ? (first.length > 1 ? `Halo, ${first}!` : "Kenalan dulu, yuk!")
    : focus === "email" ? "Pakai email kampus lebih oke."
    : focus === "university" ? "Kampus mana, nih?"
    : mode === "register" && role ? (role === "customer" ? "Siap cari bantuan!" : "Siap jadi penolong!")
    : mode === "login" ? "Hai, apa kabar?" : mode === "register" ? "Pilih peranmu, bebas ganti nanti." : "Kami bantu masuk lagi.";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    for (const k of fieldsOf[mode]) {
      const err = check(k, v, mode);
      if (err) next[k] = err;
    }
    if (mode === "register" && !role) next.role = "Pilih salah satu peran dulu.";
    setErrors(next);
    const firstBad = fieldsOf[mode].find((k) => next[k]) ?? (next.role && "role");
    if (firstBad) {
      setFlash("sad");
      form.current?.querySelector<HTMLInputElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    setBusy(true);
    const email = v.email.trim();
    const result = await submitAuth(
      mode === "login" ? { mode, email, password: v.password }
      : mode === "register" ? { mode, name: v.name.trim(), email, university: v.university.trim(), password: v.password, role: role! }
      : { mode, email },
    );
    setBusy(false);
    // Kata sandi tidak ditahan di memori lebih lama dari yang diperlukan
    setV((s) => ({ ...s, password: "", confirm: "" }));
    if (result.status === "unavailable") setUnavailable(true);
    else setFlash("happy");
  };

  const strength = Math.min(4, [v.password.length >= 8, v.password.length >= 12, /\d/.test(v.password) && /[a-z]/i.test(v.password), /[^a-z0-9]/i.test(v.password)].filter(Boolean).length);

  return (
    <main className="min-h-dvh bg-bg lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <motion.div
        initial={false}
        className={cn("relative transition-[height] duration-700 ease-in-out lg:sticky lg:top-0 lg:h-dvh", mode === "register" ? "h-[270px]" : "h-[290px]")}
      >
        <AuthStage mode={mode} mood={mood} selected={mode === "register" ? role : null} lean={lean} message={message} />
        <a href="#beranda" aria-label="Tolongin, kembali ke beranda" className="absolute left-5 top-5 z-10 rounded-xl sm:left-9 lg:left-11 lg:top-9">
          <Logo variant="light" />
        </a>
      </motion.div>

      <div className="relative z-10 -mt-5 flex justify-center rounded-t-[28px] bg-bg px-5 pb-12 pt-7 sm:px-10 lg:mt-0 lg:min-h-dvh lg:items-center lg:rounded-none lg:py-12">
        <div className="w-full max-w-[440px]">
          <a href="#beranda" className="group mb-5 inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-ink-soft hover:text-brand">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Beranda
          </a>

          {mode !== "forgot" && (
            <nav aria-label="Pilih halaman akun" className="mb-6 grid grid-cols-2 rounded-full bg-brand-soft p-1">
              {(["login", "register"] as const).map((m) => (
                <a key={m} href={paths[m]} aria-current={mode === m ? "page" : undefined} className={cn("relative rounded-full py-2.5 text-center text-sm font-bold transition-colors", mode === m ? "text-white" : "text-brand")}>
                  {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 350, damping: 32 }} />}
                  <span className="relative">{m === "login" ? "Masuk" : "Daftar"}</span>
                </a>
              ))}
            </nav>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="mb-6">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{c.title}</h1>
              <p className="mt-1.5 text-[15px] text-ink-soft">{c.sub}</p>
            </motion.div>
          </AnimatePresence>

          <form ref={form} onSubmit={submit} noValidate>
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <Collapse key="role">
                  <div onFocus={() => setFocus("role")} onBlur={() => setFocus(null)}>
                    <RolePicker value={role} error={errors.role} onPick={(r) => { setRole(r); setErrors((e) => ({ ...e, role: undefined })); }} />
                  </div>
                </Collapse>
              )}
              {mode === "register" && (
                <Collapse key="name"><Field label="Nama lengkap" icon={User} autoComplete="name" {...bind("name")} /></Collapse>
              )}
              <Collapse key="email"><Field label="Email" icon={Mail} type="email" inputMode="email" autoComplete="email" {...bind("email")} /></Collapse>
              {mode === "register" && (
                <Collapse key="university">
                  <Field label="Perguruan tinggi" icon={GraduationCap} list="campuses" autoComplete="organization" {...bind("university")} />
                  <datalist id="campuses">{campuses.map((n) => <option key={n} value={n} />)}</datalist>
                </Collapse>
              )}
              {mode !== "forgot" && (
                <Collapse key="password">
                  <Field key={mode} label="Kata sandi" icon={Lock} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} onToggleVisible={setVisible} {...bind("password")} />
                  {mode === "register" && (
                    <div className="mt-2 flex items-center gap-1.5" aria-hidden>
                      {[1, 2, 3, 4].map((n) => (
                        <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                          <motion.span className={cn("block h-full origin-left rounded-full", strength < 2 ? "bg-gold" : "bg-brand")} initial={false} animate={{ scaleX: strength >= n ? 1 : 0 }} />
                        </span>
                      ))}
                    </div>
                  )}
                </Collapse>
              )}
              {mode === "register" && (
                <Collapse key="confirm"><Field label="Konfirmasi kata sandi" icon={ShieldCheck} type="password" autoComplete="new-password" onToggleVisible={setVisible} {...bind("confirm")} /></Collapse>
              )}
              {mode === "login" && (
                <Collapse key="forgot">
                  <p className="text-right"><a href={paths.forgot} className="inline-block py-1 text-sm font-bold text-brand hover:underline">Lupa kata sandi?</a></p>
                </Collapse>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={busy}
              whileTap={{ scale: 0.97 }}
              className="group mt-1 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand text-base font-bold text-white shadow-glow transition-colors hover:bg-brand-dark disabled:opacity-70"
            >
              {c.cta}
              <span className="grid h-6 w-6 place-items-center rounded-full bg-gold text-brand-deep transition-transform group-hover:translate-x-1"><ArrowRight className="h-3.5 w-3.5" /></span>
            </motion.button>

            <AnimatePresence>
              {unavailable && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div ref={notice} tabIndex={-1} role="status" className="mt-4 rounded-2xl bg-brand-soft p-4 text-sm text-ink outline-none">
                    <p className="flex items-center gap-2 font-bold text-brand-deep"><Info className="h-4 w-4 text-brand" /> Layanan akun belum dibuka</p>
                    <p className="mt-1.5 leading-relaxed text-ink-soft">Isianmu sudah benar, tapi data ini tidak dikirim atau disimpan di mana pun. Isi form minat untuk mendapat akses awal saat Tolongin rilis.</p>
                    <a href={EARLY_ACCESS_FORM} target="_blank" rel="noopener noreferrer" className="mt-2.5 inline-flex items-center gap-1.5 font-bold text-brand hover:underline">
                      Isi form akses awal <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            {mode === "login" ? "Belum punya akun? " : mode === "register" ? "Sudah punya akun? " : "Sudah ingat? "}
            <a href={mode === "login" ? paths.register : paths.login} className="font-bold text-brand hover:underline">{mode === "login" ? "Daftar" : "Masuk"}</a>
          </p>
        </div>
      </div>
    </main>
  );
}
