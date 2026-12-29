import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { cn } from "../lib/cn";

const LETTERS = [..."Tolongin"];
const RADIUS = 150;
const FAR = -9999;

function Letter({ char, i, px, py, hop }: {
  char: string;
  i: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
  hop: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  // 0 = kursor jauh, 1 = kursor tepat di atas huruf
  const near = useTransform(() => {
    const x = px.get();
    const y = py.get();
    const el = ref.current;
    if (!el || x === FAR) return 0;
    const d = Math.hypot(x - (el.offsetLeft + el.offsetWidth / 2), (y - (el.offsetTop + el.offsetHeight / 2)) * 0.8);
    return Math.max(0, 1 - d / RADIUS) ** 1.5;
  });
  const tilt = useTransform(() => {
    const el = ref.current;
    const x = px.get();
    if (!el || x === FAR) return 0;
    const dx = (el.offsetLeft + el.offsetWidth / 2 - x) / RADIUS;
    return Math.max(-1, Math.min(1, dx)) * near.get() * 16;
  });

  const spring = { stiffness: 320, damping: 18, mass: 0.5 };
  const n = useSpring(near, spring);
  const rotate = useSpring(tilt, spring);
  const y = useTransform(n, [0, 1], [0, -6]);
  const scaleY = useTransform(n, [0, 1], [1, 1.14]);
  const color = useTransform(n, [0, 1], ["#1B6B3A", "#D9A91A"]);

  return (
    <motion.span ref={ref} className="inline-block origin-bottom" style={{ y, scaleY, rotate, color }}>
      <motion.span
        className="inline-block origin-bottom"
        initial={{ y: "70%", scaleY: 2, opacity: 0 }}
        animate={{ y: 0, scaleY: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 190, damping: 15, delay: 0.25 + i * 0.05 }}
      >
        <motion.span
          key={hop}
          className="inline-block origin-bottom"
          animate={hop ? { y: [0, -26, 0], scaleY: [1, 1.15, 0.86, 1] } : undefined}
          transition={{ duration: 0.55, delay: i * 0.045, ease: "easeOut" }}
        >
          {char}
        </motion.span>
      </motion.span>
    </motion.span>
  );
}

/** Kata "Tolongin" yang bereaksi per huruf: mendekat = terangkat, diketuk = melompat. */
export function InteractiveWordmark({ className }: { className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const px = useMotionValue(FAR);
  const py = useMotionValue(FAR);
  const [hop, setHop] = useState(0);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const inside = x > -RADIUS && x < r.width + RADIUS && y > -RADIUS && y < r.height + RADIUS;
      px.set(inside ? x : FAR);
      py.set(inside ? y : FAR);
    };
    const leave = () => px.set(FAR);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [px, py]);

  return (
    <span ref={box} onClick={() => setHop((h) => h + 1)} className={cn("relative inline-block cursor-default select-none whitespace-nowrap", className)}>
      <span className="sr-only">Tolongin</span>
      <svg aria-hidden className="absolute -bottom-1 left-0 w-full" height="14" viewBox="0 0 180 10" fill="none" preserveAspectRatio="none">
        <motion.path
          d="M2 7 Q 90 1 178 6"
          stroke="#F4C430"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.8, duration: 0.7, ease: "easeOut" }}
        />
      </svg>
      <span aria-hidden className="relative">
        {LETTERS.map((c, i) => (
          <Letter key={i} char={c} i={i} px={px} py={py} hop={hop} />
        ))}
      </span>
    </span>
  );
}
