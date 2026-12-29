import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Play } from "lucide-react";
import { RevealHeading } from "./Reveal";
import { art } from "../lib/art";

// scene = scene storytelling yang dibuka saat langkah diklik
const steps = [
  { n: "1", img: art.buatQuest, scene: 1, title: "Buat Quest", desc: "Ceritakan kebutuhanmu, tentukan lokasi, dan pasang reward." },
  { n: "2", img: art.temukanPenolong, scene: 2, title: "Temukan Penolong", desc: "Pilih Penolong terdekat dari komunitas mahasiswa terverifikasi." },
  { n: "3", img: art.serahTerima, scene: 3, title: "Tugas Diselesaikan", desc: "Penolong mengerjakan questmu dengan cepat dan bertanggung jawab." },
  { n: "4", img: art.rating, scene: 4, title: "Bayar & Beri Rating", desc: "Bayar aman di aplikasi dan berikan rating untuk menjaga kualitas." },
];

export function HowItWorks({ onOpenStory }: { onOpenStory: (scene: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "start 0.35"] });
  const line = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  const clipPath = useTransform(line, (v) => `inset(0 ${Math.max(0, 100 - v * 100)}% 0 0)`);

  return (
    <section id="cara-kerja" className="relative pt-6 pb-16 lg:pt-8 lg:pb-24 bg-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <RevealHeading text="Cara Kerja Tolongin" className="text-[#0D3D20]" />
          <p className="mt-3 text-[#1B6B3A]/80 text-sm sm:text-base max-w-xl mx-auto">
            Hanya butuh 4 langkah sederhana untuk meminta bantuan atau mulai menghasilkan uang.
          </p>
        </div>

        <div ref={ref} className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative">
          {/* Garis penghubung: tergambar mengikuti scroll */}
          <div aria-hidden className="pointer-events-none absolute top-[72px] left-[12.5%] right-[12.5%] h-0.5 hidden lg:block">
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#1B6B3A_0_6px,transparent_6px_12px)] opacity-20" />
            <motion.div style={{ clipPath }} className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#F4C430_0_6px,transparent_6px_12px)]" />
          </div>

          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ type: "spring", stiffness: 120, damping: 17, delay: i * 0.12 }}
              className="flex flex-col items-center text-center"
            >
              <motion.button
                type="button"
                onClick={() => onOpenStory(s.scene)}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.96 }}
                aria-label={`Putar cerita: ${s.title}`}
                className="group relative w-36 h-36 rounded-3xl bg-[#F2F7F4] shadow-sm flex items-end justify-center mb-5 overflow-hidden border border-[#1B6B3A]/10 cursor-pointer"
              >
                <img
                  src={s.img}
                  alt=""
                  className="w-[90%] h-[90%] object-contain object-bottom select-none z-10 transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-[#1B6B3A] text-white text-xs font-extrabold flex items-center justify-center shadow-sm z-20">
                  {s.n}
                </span>
                <span className="absolute bottom-2 right-2 z-20 grid h-7 w-7 place-items-center rounded-full bg-gold text-brand-deep shadow-sm transition-transform group-hover:scale-115">
                  <Play className="h-3 w-3 fill-current" />
                </span>
              </motion.button>

              <div className="max-w-[240px]">
                <h3 className="font-display font-bold text-[#0D3D20] text-lg tracking-tight">{s.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-[#0D3D20]/70 leading-relaxed">{s.desc}</p>
              </div>

              {i < steps.length - 1 && (
                <div className="sm:hidden h-10 w-px border-l-2 border-dashed border-[#1B6B3A]/20 mt-6 -mb-2" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
