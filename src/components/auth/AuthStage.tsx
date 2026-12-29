import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { art } from "../../lib/art";
import { cn } from "../../lib/cn";
import type { Role } from "../../lib/auth";
import type { AuthMode } from "../../lib/useHashRoute";

export type Mood = "idle" | "look" | "hide" | "peek" | "sad" | "happy";

/** Tiga gelombang dengan struktur path identik agar bisa berubah bentuk antar halaman. */
const waves: Record<AuthMode, [string, string, string]> = {
  login: [
    "M0 300 C 150 200 260 420 400 330 S 560 200 600 250 L 600 800 L 0 800 Z",
    "M0 430 C 140 340 280 540 410 440 S 560 350 600 390 L 600 800 L 0 800 Z",
    "M0 590 C 130 520 270 660 400 590 S 550 540 600 570 L 600 800 L 0 800 Z",
  ],
  register: [
    "M0 180 C 120 320 240 120 380 260 S 540 420 600 330 L 600 800 L 0 800 Z",
    "M0 360 C 150 480 260 300 390 410 S 540 540 600 470 L 600 800 L 0 800 Z",
    "M0 560 C 120 640 260 520 400 600 S 540 670 600 620 L 600 800 L 0 800 Z",
  ],
  forgot: [
    "M0 380 C 150 380 260 300 400 300 S 560 380 600 380 L 600 800 L 0 800 Z",
    "M0 480 C 150 480 270 420 400 420 S 560 480 600 480 L 600 800 L 0 800 Z",
    "M0 620 C 150 620 270 570 400 570 S 560 620 600 620 L 600 800 L 0 800 Z",
  ],
};
const waveFill = ["#1B6B3A", "#2A8049", "#F4C430"];

const headline: Record<AuthMode, [string, string]> = {
  login: ["Senang ketemu", "kamu lagi."],
  register: ["Yuk, saling", "bantu."],
  forgot: ["Tenang, bisa", "diatur."],
};

const pose: Record<Mood, { y: string; rotate: number | number[]; x?: number | number[] }> = {
  idle: { y: "0%", rotate: 0, x: 0 },
  look: { y: "-2%", rotate: 5, x: 6 },
  hide: { y: "50%", rotate: 0, x: 0 },
  peek: { y: "34%", rotate: 4, x: 0 },
  sad: { y: "3%", rotate: [0, -4, 4, -3, 0], x: [0, -10, 10, -6, 0] },
  happy: { y: "-6%", rotate: [0, -5, 5, 0], x: 0 },
};

function Character({ role, mood, selected, lean }: { role: Role; mood: Mood; selected: Role | null; lean: number }) {
  const mine = selected === role;
  const dim = selected !== null && !mine;
  const p = pose[mood];
  const left = role === "customer";
  return (
    <motion.div
      className={cn("absolute bottom-[-5%] aspect-square w-[56%] origin-bottom", left ? "left-[-3%]" : "right-[-3%]")}
      animate={{ scale: mine ? 1.1 : dim ? 0.86 : 1, opacity: dim ? 0.6 : 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 16 }}
      style={{ zIndex: mine ? 2 : 1 }}
    >
      <motion.img
        src={left ? art.customer : art.penolong}
        alt=""
        draggable={false}
        className="h-full w-full origin-bottom object-contain"
        animate={{ ...p, rotate: mood === "look" ? 2 + lean * 6 : p.rotate }}
        transition={
          Array.isArray(p.rotate)
            ? { duration: 0.55 }
            : { type: "spring", stiffness: 170, damping: mood === "hide" ? 20 : 14, delay: left ? 0 : 0.06 }
        }
      />
    </motion.div>
  );
}

export function AuthStage({ mode, mood, selected, lean, message }: {
  mode: AuthMode;
  mood: Mood;
  selected: Role | null;
  /** 0..1, seberapa panjang teks yang sedang diketik */
  lean: number;
  message: string;
}) {
  const reduced = useReducedMotion();
  const px = useSpring(0, { stiffness: 50, damping: 15 });
  const x = useTransform(px, (v) => v * 10);
  const xBack = useTransform(px, (v) => v * -14);

  useEffect(() => {
    if (reduced) return;
    const move = (e: PointerEvent) => px.set((e.clientX / window.innerWidth - 0.5) * 2);
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [px, reduced]);

  return (
    <div className="relative h-full overflow-hidden bg-brand-deep">
      <motion.svg style={{ x: xBack }} viewBox="0 0 600 800" preserveAspectRatio="none" aria-hidden className="absolute inset-y-0 -left-[5%] h-full w-[110%]">
        {waves[mode].slice(0, 2).map((_, i) => (
          <motion.path key={i} initial={false} animate={{ d: waves[mode][i] }} transition={{ duration: 1, delay: i * 0.07, ease: [0.65, 0, 0.35, 1] }} fill={waveFill[i]} />
        ))}
      </motion.svg>

      <div className="absolute left-6 top-[84px] z-10 sm:left-10 lg:left-12 lg:top-[17%]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={mode}
            className="font-display text-[1.7rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[clamp(2.4rem,4vw,3.6rem)]"
            initial="hidden"
            animate="show"
            exit="exit"
            transition={{ staggerChildren: 0.02 }}
          >
            {headline[mode].map((line, i) => (
              <span key={i} className={cn("block overflow-hidden pb-1", i === 1 && "text-gold")}>
                {[...line].map((c, j) => (
                  <motion.span
                    key={j}
                    className="inline-block whitespace-pre"
                    variants={{ hidden: { y: "110%" }, show: { y: 0 }, exit: { y: "-110%" } }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {c}
                  </motion.span>
                ))}
              </span>
            ))}
          </motion.p>
        </AnimatePresence>
      </div>

      <motion.div style={{ x }} className="absolute bottom-0 right-2 aspect-[10/7] h-[74%] max-lg:max-w-[64%] lg:left-1/2 lg:right-auto lg:h-auto lg:w-[min(92%,640px)] lg:-translate-x-1/2">
        <Character role="customer" mood={mood} selected={selected} lean={lean} />
        <Character role="helper" mood={mood} selected={selected} lean={lean} />
      </motion.div>

      <svg viewBox="0 0 600 800" preserveAspectRatio="none" aria-hidden className="absolute -bottom-[1px] left-0 z-[3] h-[46%] w-full">
        <motion.path initial={false} animate={{ d: waves[mode][2] }} transition={{ duration: 1, delay: 0.1, ease: [0.65, 0, 0.35, 1] }} fill={waveFill[2]} />
      </svg>

      <div className="absolute bottom-7 left-4 right-4 z-10 flex lg:bottom-8 lg:justify-center" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-white px-4 py-2 text-[13px] font-bold text-brand-deep shadow-float lg:px-5 lg:py-3 lg:text-base"
          >
            {message}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
