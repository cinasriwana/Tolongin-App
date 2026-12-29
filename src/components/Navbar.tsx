import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "../lib/cn";
import { paths } from "../lib/useHashRoute";

const links = [
  { label: "Beranda", href: "#beranda" },
  { label: "Fitur", href: "#fitur" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Tentang", href: "#tentang" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#beranda");
  const [hovered, setHovered] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      // Section terakhir yang puncaknya sudah melewati 40% tinggi layar
      const line = window.innerHeight * 0.4;
      const current = links
        .map((l) => ({ href: l.href, top: document.querySelector(l.href)?.getBoundingClientRect().top ?? Infinity }))
        .filter((s) => s.top <= line)
        .sort((a, b) => b.top - a.top)[0];
      setActive(current?.href ?? "#beranda");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={cn(
        "mx-auto max-w-7xl px-4 sm:px-6 transition-all duration-300",
        scrolled ? "pt-2.5" : "pt-4",
      )}>
        <nav className={cn(
          "relative overflow-hidden flex items-center justify-between rounded-2xl px-4 sm:px-5 py-3 transition-all duration-300",
          scrolled ? "glass shadow-soft" : "bg-white/60 backdrop-blur-md border border-white/50",
        )}>
          <a href="#beranda" aria-label="Tolongin, ke beranda" className="rounded-xl transition-transform active:scale-95">
            <Logo />
          </a>

          <div className="hidden lg:flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onMouseEnter={() => setHovered(l.href)}
                aria-current={active === l.href ? "location" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:text-brand",
                  active === l.href ? "text-brand" : "text-ink-soft",
                )}
              >
                {(hovered ?? active) === l.href && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-brand-soft"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href={paths.login}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
            >
              Masuk
            </a>
            <a
              href={paths.register}
              className="group rounded-full bg-gold px-4 py-2 text-sm font-bold text-brand-deep shadow-glow hover:bg-gold-dark transition-colors"
            >
              Mulai Sekarang
              <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
            </a>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden grid place-items-center w-10 h-10 rounded-xl bg-white shadow-soft text-ink"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <motion.span aria-hidden style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold" />
        </nav>

        {/* mobile menu */}
        <div inert={!open} className={cn(
          "lg:hidden overflow-hidden transition-all duration-300",
          open ? "max-h-[420px] mt-2.5 opacity-100" : "max-h-0 opacity-0",
        )}>
          <div className="bg-white rounded-2xl ring-1 ring-line shadow-soft p-3 flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink hover:bg-brand-soft"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <a href={paths.login} className="rounded-xl border border-line px-4 py-2.5 text-center text-sm font-semibold text-ink">Masuk</a>
              <a href={paths.register} className="rounded-xl bg-gold px-4 py-2.5 text-center text-sm font-bold text-brand-deep">Mulai</a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
