import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Zap, ShieldCheck, Clock, CheckCircle } from "lucide-react";
import { PhoneFrame } from "./PhoneFrame";
import { DashboardScreen, QuestListScreen } from "./PhoneScreens";
import { LogoMark } from "./Logo";
import { RevealHeading } from "./Reveal";
import { art } from "../lib/art";
import { cn } from "../lib/cn";

type Role = "customer" | "helper";

const features = [
  { icon: Zap, label: "Cepat" },
  { icon: ShieldCheck, label: "Aman" },
  { icon: Clock, label: "Fleksibel" },
  { icon: CheckCircle, label: "Terpercaya" },
];

const roles = {
  customer: {
    badge: "Sebagai Customer",
    badgeClass: "bg-[#1B6B3A] text-white",
    img: art.customer,
    title: "Butuh Bantuan?",
    desc: "Buat quest, pilih penolong terverified, selesaiin kebutuhanmu. Bayar aman lewat dompet.",
  },
  helper: {
    badge: "Sebagai Helper",
    badgeClass: "bg-[#F5B800] text-[#0D3D20]",
    img: art.penolong,
    title: "Mau Dapat Cuan?",
    desc: "Ambil quest yang cocok jadwalmu, kerjain, dan tarik penghasilan tambahan tiap minggu.",
  },
} as const;

/** Splash screen aplikasi, tampil sebelum pengunjung memilih peran. */
function AppSplash() {
  return (
    <div className="absolute inset-0 -top-8 grid place-items-center bg-[#03401F]">
      <LogoMark className="w-40 rounded-none" />
    </div>
  );
}

function RoleCard({ role, active, onSelect }: { role: Role; active: Role | null; onSelect: (r: Role) => void }) {
  const r = roles[role];
  const left = role === "customer";
  const dimmed = active !== null && active !== role;
  return (
    <motion.div
      initial={{ opacity: 0, x: left ? -60 : 60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 90, damping: 18 }}
      className={cn("flex flex-col items-center text-center", left ? "lg:items-end lg:text-right" : "lg:items-start lg:text-left")}
    >
      <button
        type="button"
        onClick={() => onSelect(role)}
        aria-pressed={active === role}
        className={cn(
          "group flex max-w-sm cursor-pointer flex-col items-center rounded-3xl p-2 transition-opacity duration-300",
          left ? "lg:items-end" : "lg:items-start",
          dimmed && "opacity-60 hover:opacity-100",
        )}
      >
        <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-bold shadow-sm mb-3", r.badgeClass)}>{r.badge}</span>
        <motion.img
          src={r.img}
          alt=""
          loading="lazy"
          className="w-64 h-64 sm:w-72 sm:h-72 mb-2 object-contain origin-bottom"
          animate={{ scale: active === role ? 1.06 : dimmed ? 0.94 : 1, rotate: active === role ? (left ? 2 : -2) : 0 }}
          whileHover={{ scale: 1.06 }}
          transition={{ type: "spring", stiffness: 220, damping: 14 }}
        />
      </button>
      <h3 className="font-display font-bold text-[#0D3D20] text-xl">{r.title}</h3>
      <p className="mt-1 text-sm text-[#0D3D20]/70 leading-relaxed max-w-[280px]">{r.desc}</p>
    </motion.div>
  );
}

export function CustomerHelper() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [role, setRole] = useState<Role | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const phoneY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [18, -18]);
  const phoneRotate = useTransform(scrollYProgress, [0, 0.5, 1], reduced ? [-3, -3, -3] : [-6, -3, 0]);

  return (
    <section ref={ref} id="tentang" className="relative py-12 lg:py-16 bg-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <RevealHeading text="Satu Platform untuk Membantu dan Dibantu" className="mt-3 text-[#0D3D20]" />
          <p className="mt-2 text-[#1B6B3A]/80 text-base sm:text-lg text-balance">
            Mau minta bantuan? Atau mau jadi penolong dan cuan? Tinggal pilih peranmu.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 lg:gap-6 items-center max-w-6xl mx-auto">
          <RoleCard role="customer" active={role} onSelect={setRole} />

          <div className="flex flex-col items-center justify-center w-full">
            <motion.div style={{ y: phoneY, rotate: phoneRotate, scale: 0.86 }} className="z-20 -mt-10 -mb-4">
              <PhoneFrame screenClassName={role ? undefined : "bg-[#03401F]"}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={role ?? "splash"}
                    className="absolute inset-0 top-8 bg-bg"
                    initial={{ x: role === "helper" ? "100%" : "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 210, damping: 27 }}
                  >
                    {role === null ? <AppSplash /> : role === "customer" ? <DashboardScreen /> : <QuestListScreen />}
                  </motion.div>
                </AnimatePresence>
              </PhoneFrame>
            </motion.div>

            {/* Satu akun, dua peran */}
            <div role="group" aria-label="Pilih peran" className="relative z-20 mt-8 grid grid-cols-2 rounded-full bg-[#F2F7F4] p-1 ring-1 ring-[#1B6B3A]/10">
              {(["customer", "helper"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  aria-pressed={role === r}
                  className={cn(
                    "relative cursor-pointer rounded-full px-5 py-2.5 text-sm font-bold transition-colors",
                    role === r ? (r === "customer" ? "text-white" : "text-[#0D3D20]") : "text-[#0D3D20]/70 hover:text-[#0D3D20]",
                  )}
                >
                  {role === r && (
                    <motion.span
                      layoutId="role-pill"
                      className={cn("absolute inset-0 rounded-full", r === "customer" ? "bg-[#1B6B3A]" : "bg-[#F5B800]")}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">{r === "customer" ? "Customer" : "Helper"}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs font-medium text-[#0D3D20]/70">Satu akun, bisa ganti peran kapan saja.</p>
          </div>

          <RoleCard role="helper" active={role} onSelect={setRole} />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:gap-6 max-w-4xl mx-auto">
          {features.map((feat, i) => (
            <motion.div
              key={feat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.07 }}
              whileHover={{ y: -4 }}
              className="flex items-center gap-2.5 bg-white border border-[#1B6B3A]/10 px-5 py-2 rounded-full shadow-sm"
            >
              <div className="w-7 h-7 rounded-full bg-[#F2F7F4] flex items-center justify-center text-[#1B6B3A]">
                <feat.icon className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span className="text-sm font-bold text-[#0D3D20]">{feat.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
