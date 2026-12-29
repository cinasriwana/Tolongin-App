import { useEffect } from "react";
import { motion } from "framer-motion";
import { LogoMark } from "./Logo";

const ease = [0.22, 1, 0.36, 1] as const;

/** Splash: sisi Customer dan sisi Helper pada logo bertemu, lalu layar terangkat. */
export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 1500);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center bg-[#03401F]"
      exit={{ y: "-100%", borderBottomLeftRadius: "50% 18%", borderBottomRightRadius: "50% 18%" }}
      transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
      role="status"
      aria-label="Memuat Tolongin"
    >
      <div className="relative h-36 w-36">
        {([["inset(0 50% 0 0)", -46], ["inset(0 0 0 50%)", 46]] as const).map(([clipPath, x]) => (
          <motion.div
            key={x}
            className="absolute inset-0"
            style={{ clipPath }}
            initial={{ x, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.75, ease }}
          >
            <LogoMark alt="" className="h-full w-full rounded-none" />
          </motion.div>
        ))}
        <p aria-hidden className="absolute inset-x-0 top-full flex justify-center overflow-hidden font-display text-3xl font-extrabold tracking-tight text-white">
          {[..."Tolongin"].map((c, i) => (
            <motion.span
              key={i}
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.5 + i * 0.035, duration: 0.5, ease }}
              className="inline-block pb-1"
            >
              {c}
            </motion.span>
          ))}
        </p>
      </div>
    </motion.div>
  );
}
