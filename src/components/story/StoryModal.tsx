import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion, useAnimationFrame, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, Pause, Play, RotateCcw, X } from "lucide-react";
import { Logo } from "../Logo";
import { cn } from "../../lib/cn";
import { paths } from "../../lib/useHashRoute";
import { ACCEPT_AT, CREATE_AT, SCENES, STARTS, TOTAL, cameraAt, sceneAt, usePop, useSpan } from "./timeline";
import { SET_H, SET_W, SceneAccept, SceneCreate, SceneProblem, SceneReward, SceneTogether } from "./Scenes";

const N = SCENES.length;

function useStage() {
  const read = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const wide = w >= 900 || w / h > 1.35;
    const roomW = wide ? w * 0.52 : w - 32;
    const roomH = wide ? h - 190 : h - 350;
    return { wide, scale: Math.max(0.35, Math.min(roomW / SET_W, roomH / SET_H, 1.45)) };
  };
  const [stage, setStage] = useState(read);
  useEffect(() => {
    const on = () => setStage(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return stage;
}

/** Kampus di latar: tiga lapisan dengan kecepatan kamera berbeda. */
function Backdrop({ cam }: { cam: MotionValue<number> }) {
  const far = useTransform(cam, (v) => `${-v * 7}%`);
  const mid = useTransform(cam, (v) => `${-v * 13}%`);
  const windows = (x: number, y: number, cols: number, rows: number) =>
    Array.from({ length: cols * rows }, (_, i) => (
      <rect key={i} x={x + (i % cols) * 26} y={y + Math.floor(i / cols) * 32} width="13" height="18" rx="3" fill="#E9F5ED" />
    ));
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#F7FBF8] to-[#E3F2E8]">
      <motion.svg style={{ x: far }} viewBox="0 0 2400 400" preserveAspectRatio="xMinYMax slice" className="absolute bottom-[18%] left-0 h-[46%] w-[170%]">
        <path d="M0 400V250C200 120 380 150 560 230S900 330 1120 210s420-120 620 0 420 90 660-20V400Z" fill="#DEF0E4" />
      </motion.svg>
      <motion.svg style={{ x: mid }} viewBox="0 0 3000 320" preserveAspectRatio="xMinYMax slice" className="absolute bottom-[18%] left-0 h-[36%] w-[230%]">
        {[60, 660, 1290, 1880, 2460].map((x, i) => (
          <g key={x} fill="#D2E9DA">
            <rect x={x} y={90 + (i % 3) * 30} width="180" height="260" rx="10" />
            <rect x={x + 170} y={170 - (i % 2) * 30} width="230" height="200" rx="10" />
            {windows(x + 28, 116 + (i % 3) * 30, 5, 4)}
            {windows(x + 206, 200 - (i % 2) * 30, 7, 3)}
            <circle cx={x + 470} cy="250" r="46" fill="#AFD6BC" />
            <rect x={x + 465} y="260" width="10" height="70" fill="#9CC7AB" />
          </g>
        ))}
      </motion.svg>
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-[#CFE7D7]" />
    </div>
  );
}

function SceneText({ i, l, wide, children }: { i: number; l: MotionValue<number>; wide: boolean; children?: ReactNode }) {
  const s = SCENES[i];
  const a = useSpan(l, i ? 0.55 : 0.2, i ? 1.15 : 0.8);
  const b = useSpan(l, i ? 0.7 : 0.35, i ? 1.3 : 0.95);
  const y1 = useTransform(a, [0, 1], ["105%", "0%"]);
  const y2 = useTransform(b, [0, 1], ["105%", "0%"]);
  const body = usePop(l, i ? 1.1 : 0.8);
  return (
    <div className={cn(wide ? "w-[38%] max-w-md" : "w-full max-w-md text-center")}>
      <h3 className={cn("font-display font-extrabold leading-[1.08] tracking-tight", wide ? "text-[clamp(1.7rem,4vw,3.6rem)]" : "text-[1.9rem]")}>
        <span className="block overflow-hidden pb-1 text-ink"><motion.span style={{ y: y1 }} className="block">{s.title[0]}</motion.span></span>
        <span className="block overflow-hidden pb-1 text-brand"><motion.span style={{ y: y2 }} className="block">{s.title[1]}</motion.span></span>
      </h3>
      <motion.p style={body} className={cn("mt-2 leading-relaxed text-ink-soft", wide ? "text-base lg:text-lg" : "text-sm")}>{s.body}</motion.p>
      {children}
    </div>
  );
}

function Segment({ t, i }: { t: MotionValue<number>; i: number }) {
  const scaleX = useTransform(t, (v) => Math.min(1, Math.max(0, (v - STARTS[i]) / SCENES[i].dur)));
  return (
    <span style={{ flexGrow: SCENES[i].dur }} className="relative h-1.5 basis-0 overflow-hidden rounded-full bg-brand-deep/15">
      <motion.span style={{ scaleX }} className="absolute inset-0 origin-left rounded-full bg-brand" />
    </span>
  );
}

const fmt = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

export default function StoryModal({ startScene, onClose }: { startScene: number; onClose: () => void }) {
  const reduced = !!useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const t = useMotionValue<number>(STARTS[startScene]);
  const [scene, setScene] = useState(startScene);
  const [playing, setPlaying] = useState(!reduced);
  const [ended, setEnded] = useState(false);
  const [cta, setCta] = useState(false);
  const [rated, setRated] = useState(0);
  const { wide, scale } = useStage();

  const cam = useTransform(t, (v) => cameraAt(v, reduced));
  const stripX = useTransform(cam, (v) => `${(-v * 100) / N}%`);
  const trail = useTransform(t, (v) => `inset(0 ${100 - ((cameraAt(v, reduced) + 0.75) / N) * 100}% 0 0)`);
  const clock = useTransform(t, (v) => `${fmt(v)} / ${fmt(TOTAL)}`);

  // Parallax halus mengikuti kursor
  const px = useSpring(0, { stiffness: 50, damping: 16 });
  const setX = useTransform(px, (v) => v * 14);

  const seek = useCallback((v: number) => {
    const next = Math.min(TOTAL, Math.max(0, v));
    if (next < STARTS[N - 1]) setRated(0);
    t.set(next);
  }, [t]);

  const replay = () => { setRated(0); seek(0); setPlaying(true); };
  const toggle = () => (t.get() >= TOTAL ? replay() : setPlaying((p) => !p));
  const jump = (v: number) => { seek(v); setPlaying(true); };

  useAnimationFrame((_, delta) => {
    if (playing) t.set(Math.min(TOTAL, t.get() + Math.min(delta, 60) / 1000));
  });

  useMotionValueEvent(t, "change", (v) => {
    setScene(sceneAt(v));
    setCta(v >= STARTS[N - 1] + 5.6);
    setEnded(v >= TOTAL);
    if (v >= TOTAL) setPlaying(false);
    if (range.current) range.current.value = String(v);
  });

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    // Tab tersembunyi: jeda supaya cerita tidak terlewat
    const hide = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", hide);
    return () => {
      root.style.overflow = before;
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement;
    if (e.key === " " && !["BUTTON", "A"].includes(el.tagName)) { e.preventDefault(); toggle(); }
    if (el !== range.current && e.key === "ArrowRight") seek(t.get() + 2);
    if (el !== range.current && e.key === "ArrowLeft") seek(t.get() - 2);
  };

  return (
    <motion.dialog
      ref={dialog}
      aria-label="Cara kerja Tolongin, cerita interaktif"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={onKey}
      onPointerMove={(e) => !reduced && px.set((e.clientX / window.innerWidth - 0.5) * -2)}
      initial={{ clipPath: "circle(0% at 30% 60%)" }}
      animate={{ clipPath: "circle(150% at 30% 60%)" }}
      exit={{ clipPath: "circle(0% at 95% 5%)" }}
      transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#F7FBF8] p-0 text-ink"
    >
      <Backdrop cam={cam} />

      {/* Dunia cerita: lima scene berjajar, kamera berjalan menyusurinya */}
      <motion.div style={{ x: stripX, width: `${N * 100}%` }} className="absolute inset-y-0 left-0 flex">
        <div aria-hidden className="absolute inset-x-0 bottom-[11%] h-10">
          {[false, true].map((live) => (
            <motion.div key={String(live)} style={live ? { clipPath: trail } : undefined} className="absolute inset-0">
              <svg viewBox="0 0 5000 40" preserveAspectRatio="none" className="h-full w-full">
                <path d="M0 20C300 0 500 40 900 22S1700 2 2100 20s800 18 1200 0 800-6 1700 4" fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeWidth={live ? 9 : 5} stroke={live ? "#F4C430" : "#FFFFFF"} />
              </svg>
            </motion.div>
          ))}
        </div>
        {SCENES.map((s, i) => (
          <SceneFrame key={s.label} i={i} t={t} current={scene === i} wide={wide} scale={scale} x={setX}>
            {(l) => ({
              set: [
                <SceneProblem key={0} l={l} />,
                <SceneCreate key={1} l={l} onCreate={() => jump(STARTS[1] + CREATE_AT)} />,
                <SceneAccept key={2} l={l} onAccept={() => jump(STARTS[2] + ACCEPT_AT)} />,
                <SceneTogether key={3} l={l} />,
                <SceneReward key={4} l={l} rated={rated} onRate={setRated} />,
              ][i],
              extra: i === N - 1 && (
                <motion.div
                  initial={false}
                  animate={{ opacity: cta ? 1 : 0, y: cta ? 0 : 14 }}
                  inert={!cta}
                  className={cn("mt-4 flex flex-wrap gap-2.5", !wide && "justify-center")}
                >
                  <a href={paths.register} className="group inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white shadow-glow transition-colors hover:bg-brand-dark">
                    Daftar / Masuk <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </motion.div>
              ),
            })}
          </SceneFrame>
        ))}
      </motion.div>

      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
        <Logo />
        <button type="button" onClick={onClose} aria-label="Tutup cerita" className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-ink shadow-soft transition-transform hover:rotate-90">
          <X className="h-5 w-5" />
        </button>
      </div>

      <p className="sr-only" aria-live="polite">{`Bagian ${scene + 1} dari ${N}: ${SCENES[scene].title.join(" ")} ${SCENES[scene].body}`}</p>

      {/* Kontrol */}
      <div className="absolute inset-x-0 bottom-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-5">
        <div className="mx-auto flex max-w-5xl items-center gap-2 rounded-3xl bg-white/90 px-3 py-2.5 shadow-float sm:gap-3 sm:px-4">
          <button type="button" autoFocus onClick={toggle} aria-label={playing ? "Jeda" : "Putar"} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark">
            {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
          </button>
          <button type="button" onClick={replay} aria-label="Ulangi dari awal" className={cn("grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors", ended ? "bg-gold text-brand-deep" : "bg-brand-soft text-brand hover:bg-brand hover:text-white")}>
            <RotateCcw className="h-4.5 w-4.5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="relative flex h-6 items-center gap-1.5 rounded-full has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold">
              {SCENES.map((s, i) => <Segment key={s.label} t={t} i={i} />)}
              <input
                ref={range}
                type="range"
                min={0}
                max={TOTAL}
                step={0.1}
                defaultValue={STARTS[startScene]}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Progress cerita"
                aria-valuetext={`Bagian ${scene + 1}, ${SCENES[scene].label}`}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
            <div className="hidden gap-1.5 sm:flex">
              {SCENES.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => jump(STARTS[i] + (i ? 0.01 : 0))}
                  aria-current={scene === i ? "step" : undefined}
                  style={{ flexGrow: s.dur }}
                  className={cn("basis-0 cursor-pointer truncate py-1 text-left text-xs font-semibold transition-colors", scene === i ? "text-brand" : "text-ink-soft hover:text-ink")}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <motion.span className="hidden shrink-0 text-xs font-semibold tabular-nums text-ink-soft min-[420px]:block">{clock}</motion.span>
        </div>
      </div>
    </motion.dialog>
  );
}

function SceneFrame({ i, t, current, wide, scale, x, children }: {
  i: number;
  t: MotionValue<number>;
  current: boolean;
  wide: boolean;
  scale: number;
  x: MotionValue<number>;
  children: (l: MotionValue<number>) => { set: ReactNode; extra: ReactNode };
}) {
  const l = useTransform(t, (v) => v - STARTS[i]);
  const { set, extra } = children(l);
  return (
    <section
      inert={!current}
      style={{ width: `${100 / N}%` }}
      className={cn(
        "relative flex h-full",
        // Hanya kartu Quest di scene 2 yang boleh terbang melewati batas scene
        i !== 1 && "overflow-hidden",
        wide ? "items-center justify-center gap-[4vw] px-[4vw] pb-[90px] pt-[64px]" : "flex-col items-center justify-between px-4 pb-[104px] pt-[76px]",
      )}
    >
      <SceneText i={i} l={l} wide={wide}>{extra}</SceneText>
      <motion.div style={{ x, width: SET_W * scale, height: SET_H * scale }} className="relative shrink-0">
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: SET_W, height: SET_H, transform: `scale(${scale})` }}>
          {set}
        </div>
      </motion.div>
    </section>
  );
}
