import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Check } from "lucide-react";
import { RevealHeading } from "./Reveal";
import { art } from "../lib/art";

const problems = [
  {
    img: art.pindahan,
    title: "Harus pindahan kos sendirian",
    desc: "Bawa kardus, tas, dan perlengkapan naik turun tangga sendiri. Capek banget.",
    tag: "Pindahan",
  },
  {
    img: art.bingung,
    title: "Tidak sempat mengambil paket",
    desc: "Lagi kelas atau di luar kota, padahal paket sudah datang di lobi kos.",
    tag: "Paket",
  },
  {
    img: art.sakit,
    title: "Sedang sakit dan butuh makanan",
    desc: "Demam, nggak kuat keluar kos, tapi perut lapar dan obat habis.",
    tag: "Kesehatan",
  },
  {
    img: art.cuan,
    title: "Ingin penghasilan tambahan",
    desc: "Uang saku habis awal bulan, butuh cuan fleksibel tanpa ngotorin jadwal kuliah.",
    tag: "Cuan",
  },
];

export function ProblemSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Karakter bergerak sedikit lebih lambat dari lingkarannya
  const drift = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [16, -16]);

  return (
    <section ref={ref} id="fitur" className="relative py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto">
          <RevealHeading className="mt-4 text-[#0D3D20]" text="Pernah Mengalami Situasi Seperti Ini?" />
          <p className="mt-3 text-[#1B6B3A]/80 text-base sm:text-lg text-balance">
            Jadi mahasiswa itu nggak gampang. Untungnya, sekarang ada teman satu kampus yang siap nolongin.
          </p>
        </div>

        {/* Handcrafted Grid Layout */}
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {problems.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ type: "spring", stiffness: 120, damping: 17, delay: i * 0.09 }}
              className="group flex flex-col items-center text-center"
            >
              {/* Frame Lingkaran Karakter dengan Background #F2F7F4 */}
              <div className="relative w-48 h-48 rounded-full bg-[#F2F7F4] flex items-center justify-center mb-6 ring-4 ring-[#F2F7F4]/60 shadow-inner overflow-visible transition-shadow duration-300 group-hover:ring-gold/40">
                
                {/* Image Ilustrasi Karakter */}
                <motion.img
                  style={{ y: drift }}
                  whileHover={{ rotate: [0, -4, 4, -2, 0], transition: { duration: 0.6 } }}
                  src={p.img}
                  alt={p.title}
                  className="w-36 h-36 object-contain rounded-full"
                  loading="lazy"
                />

                {/* Badge Tag Kategori (Mengambang Halus di Bawah Lingkaran) */}
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white border border-[#1B6B3A]/10 px-3 py-1 text-[11px] font-extrabold text-[#1B6B3A] shadow-md tracking-wide">
                  {p.tag}
                </span>

                {/* Badge Centang Hijau Tua (#1B6B3A) di Sisi Kanan Atas */}
                <div className="absolute top-2 right-4 w-7 h-7 rounded-full bg-[#1B6B3A] text-white flex items-center justify-center shadow-md border-2 border-white transition-transform group-hover:scale-110 duration-300">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
              </div>

              {/* Teks Informasi Masalah */}
              <div className="mt-2 max-w-[240px]">
                <h3 className="font-display font-bold text-[#0D3D20] text-base leading-snug">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm text-[#0D3D20]/60 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Kalimat Penutup Alur Kampus */}
        <p className="text-center text-sm text-[#1B6B3A]/70 font-semibold mt-16 max-w-2xl mx-auto border-t border-[#1B6B3A]/10 pt-6">
          Tolongin hadir untuk menghubungkan mahasiswa yang membutuhkan bantuan dengan mahasiswa yang siap membantu.
        </p>

      </div>
    </section>
  );
}