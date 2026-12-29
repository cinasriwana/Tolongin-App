import { motion } from "framer-motion";
import { cn } from "../lib/cn";

/** Judul section: tiap kata naik dari balik garis saat masuk layar. */
export function RevealHeading({ text, className }: { text: string; className?: string }) {
  return (
    <motion.h2
      className={cn("font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-balance", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: 0.06 }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((w, i) => (
          <span key={i}>
            <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
              <motion.span
                className="inline-block origin-bottom"
                variants={{ hidden: { y: "110%", scaleY: 1.5 }, show: { y: 0, scaleY: 1 } }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            </span>{" "}
          </span>
        ))}
      </span>
    </motion.h2>
  );
}
