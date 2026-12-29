import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { ProblemSection } from "./components/ProblemSection";
import { HowItWorks } from "./components/HowItWorks";
import { CustomerHelper } from "./components/CustomerHelper";
import { Testimonials } from "./components/Testimonials";
import { FAQ } from "./components/FAQ";
import { Footer } from "./components/Footer";
import { Splash } from "./components/Splash";
import { LogoMark } from "./components/Logo";
import { useHashRoute } from "./lib/useHashRoute";

const StoryModal = lazy(() => import("./components/story/StoryModal"));
const AuthPage = lazy(() => import("./components/auth/AuthPage"));

function Loading() {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#03401F]" role="status" aria-label="Memuat">
      <LogoMark alt="" className="h-24 w-24 animate-pulse" />
    </div>
  );
}

function Home() {
  // null = tertutup; angka = scene awal
  const [story, setStory] = useState<number | null>(null);
  const openStory = useCallback((scene = 0) => setStory(scene), []);

  // Datang dari halaman autentikasi lewat tautan section, misalnya "#faq"
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero onOpenStory={openStory} />
        <ProblemSection />
        <HowItWorks onOpenStory={openStory} />
        <CustomerHelper />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
      <Suspense fallback={<Loading />}>
        <AnimatePresence>
          {story !== null && <StoryModal startScene={story} onClose={() => setStory(null)} />}
        </AnimatePresence>
      </Suspense>
    </>
  );
}

function firstVisit() {
  try {
    return !sessionStorage.getItem("tolongin:splash");
  } catch {
    return true;
  }
}

export default function App() {
  const route = useHashRoute();
  const reduced = useReducedMotion();
  const [splash, setSplash] = useState(() => !reduced && firstVisit());
  const isAuth = route !== "home";

  const endSplash = useCallback(() => {
    setSplash(false);
    try {
      sessionStorage.setItem("tolongin:splash", "1");
    } catch {
      /* penyimpanan diblokir: splash tampil lagi, tidak masalah */
    }
  }, []);

  useEffect(() => {
    if (!isAuth) document.title = "Tolongin — Saling Bantu, Sesama Mahasiswa";
  }, [isAuth]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-bg text-ink antialiased">
        <AnimatePresence>{splash && <Splash key="splash" onDone={endSplash} />}</AnimatePresence>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={isAuth ? "auth" : "home"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {route === "home" ? (
              <Home />
            ) : (
              <Suspense fallback={<Loading />}>
                <AuthPage mode={route} />
              </Suspense>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
