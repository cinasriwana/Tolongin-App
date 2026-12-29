import type { ReactNode } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { Building2, Check, Clock, MapPin, Package, Star, Users, Wallet } from "lucide-react";
import { PhoneFrame } from "../PhoneFrame";
import { art } from "../../lib/art";
import { cn } from "../../lib/cn";
import { ACCEPT_AT, CREATE_AT, PAY_AT, RATE_AT, usePop, useSpan } from "./timeline";

type SceneProps = {
  /** Waktu lokal scene dalam detik */
  l: MotionValue<number>;
};

/** Setiap set digambar pada kanvas 560x480 lalu diskalakan mengikuti layar. */
export const SET_W = 560;
export const SET_H = 480;

function Pop({ l, at, until, className, children }: SceneProps & { at: number; until?: number; className?: string; children: ReactNode }) {
  const style = usePop(l, at, until);
  return <motion.div style={style} className={cn("absolute", className)}>{children}</motion.div>;
}

function Bubble({ icon: Icon, children }: { icon: typeof Clock; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap rounded-2xl bg-white px-4 py-2.5 text-[15px] font-semibold text-ink shadow-float">
      <Icon className="h-4 w-4 text-gold-dark" />
      {children}
    </div>
  );
}

function Shadow({ className }: { className?: string }) {
  return <div className={cn("absolute h-5 rounded-[50%] bg-brand-deep/15 blur-md", className)} />;
}

/* 1 — Mahasiswa kesulitan */
export function SceneProblem({ l }: SceneProps) {
  const enter = useSpan(l, 0, 2.6);
  // Langkah kaki berhenti saat ia kelelahan
  const step = useTransform(l, (v) => (v < 2.6 ? Math.abs(Math.sin(v * 7)) * -9 : Math.sin(v * 2.4) * 2));
  const x = useTransform(enter, [0, 1], [-230, 0]);
  const rotate = useTransform(l, (v) => (v < 2.6 ? Math.sin(v * 7) * 1.6 : 2 + Math.sin(v * 1.8) * 1.8));
  const nudge = useMotionValue(0);
  return (
    <>
      <motion.div style={{ x, y: step, rotate }} className="absolute bottom-0 left-[70px] h-[420px] w-[420px] origin-bottom">
        <Shadow className="bottom-1 left-16 w-64" />
        <motion.button
          type="button"
          style={{ rotate: nudge }}
          whileTap={{ rotate: [0, -6, 5, -3, 0] }}
          aria-label="Goyangkan tumpukan kardus"
          className="h-full w-full cursor-pointer"
        >
          <img src={art.pindahan} alt="Mahasiswa membawa tumpukan kardus sendirian" className="h-full w-full object-contain" />
        </motion.button>
      </motion.div>
      <Pop l={l} at={2.4} className="left-0 top-[14px]"><Bubble icon={Clock}>Kelas mulai 10 menit lagi</Bubble></Pop>
      <Pop l={l} at={3.3} className="right-0 top-0"><Bubble icon={Building2}>Kamarnya di lantai 4</Bubble></Pop>
      <Pop l={l} at={4.2} className="right-0 bottom-[120px]"><Bubble icon={Users}>Teman-teman lagi sibuk</Bubble></Pop>
    </>
  );
}

function Typed({ l, text, from }: SceneProps & { text: string; from: number }) {
  const shown = useTransform(l, (v) => text.slice(0, Math.max(0, Math.floor((v - from) * 22))));
  return <motion.span>{shown}</motion.span>;
}

function FormRow({ l, label, text, from }: SceneProps & { label: string; text: string; from: number }) {
  const active = useTransform(l, (v) => (v >= from && v < from + 1.1 ? "#1B6B3A" : "#E5E7EB"));
  return (
    <div>
      <p className="text-[11px] font-semibold text-ink-soft">{label}</p>
      <motion.div style={{ borderColor: active }} className="mt-1 flex h-10 items-center rounded-xl border-2 bg-white px-3 text-[13px] font-semibold text-ink">
        <Typed l={l} text={text} from={from} />
      </motion.div>
    </div>
  );
}

/* 2 — Customer membuat Quest */
export function SceneCreate({ l, onCreate }: SceneProps & { onCreate: () => void }) {
  const phone = useSpan(l, 0.4, 1.4);
  const phoneY = useTransform(phone, [0, 1], [90, 0]);
  const press = useTransform(l, (v) => 1 - 0.08 * Math.max(0, 1 - Math.abs(v - CREATE_AT) / 0.16));
  const sent = useSpan(l, CREATE_AT + 0.15, CREATE_AT + 0.6);
  const sentY = useTransform(sent, [0, 1], ["100%", "0%"]);
  const breathe = useTransform(l, (v) => 1 + Math.sin(v * 2) * 0.006);
  // Kartu Quest terbang keluar layar menuju scene berikutnya
  const fly = useSpan(l, CREATE_AT + 1.5, CREATE_AT + 3.3);
  const flyX = useTransform(fly, [0, 1], [0, 460]);
  const flyY = useTransform(fly, [0, 0.5, 1], [0, -90, -30]);
  return (
    <>
      <motion.div style={{ scaleY: breathe }} className="absolute bottom-0 -left-8 h-[370px] w-[370px] origin-bottom">
        <Shadow className="bottom-1 left-14 w-60" />
        <img src={art.bingung} alt="Customer menulis Quest di ponselnya" className="h-full w-full -scale-x-100 object-contain" />
      </motion.div>
      <motion.div style={{ opacity: phone, y: phoneY }} className="absolute right-2 top-0">
        <div className="h-[476px] w-[230px]">
          <PhoneFrame className="origin-top-left scale-[0.85]">
            <div className="relative flex h-full flex-col gap-3 bg-bg px-4 pt-3">
              <p className="text-base font-extrabold text-ink">Buat Quest</p>
              <FormRow l={l} label="Butuh bantuan apa?" text="Bantu pindahan kamar" from={1.4} />
              <FormRow l={l} label="Lokasi" text="Gedung C · 2.1 km" from={2.7} />
              <FormRow l={l} label="Reward" text="Rp 40.000" from={3.9} />
              <motion.button
                type="button"
                onClick={onCreate}
                style={{ scale: press }}
                className="mt-2 cursor-pointer rounded-full bg-gold py-3 text-sm font-bold text-brand-deep shadow-glow hover:bg-gold-dark"
              >
                Buat Quest
              </motion.button>
              <motion.div style={{ y: sentY }} className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-brand px-6 text-center text-white">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-gold text-brand-deep"><Check className="h-8 w-8" strokeWidth={3} /></span>
                <p className="text-lg font-extrabold leading-tight">Quest terkirim</p>
                <p className="text-xs text-white/80">Mencari Helper terdekat…</p>
              </motion.div>
            </div>
          </PhoneFrame>
        </div>
      </motion.div>
      <motion.div style={{ x: flyX, y: flyY }} className="absolute left-[270px] top-[300px]">
        <Pop l={l} at={CREATE_AT + 0.8} until={CREATE_AT + 3.2} className="static"><QuestCard /></Pop>
      </motion.div>
    </>
  );
}

function QuestCard({ children }: { children?: ReactNode }) {
  return (
    <div className="w-[230px] rounded-2xl bg-white p-3 shadow-float">
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Package className="h-5 w-5" /></span>
        <div className="min-w-0 text-left">
          <p className="truncate text-[13px] font-bold text-ink">Bantu pindahan kamar</p>
          <p className="flex items-center gap-1 text-[11px] text-ink-soft"><MapPin className="h-3 w-3" /> Gedung C · <b className="text-brand">Rp 40.000</b></p>
        </div>
      </div>
      {children}
    </div>
  );
}

function FacePin({ src, alt, tone }: { src: string; alt: string; tone: "gold" | "brand" }) {
  return (
    <div className="relative h-[124px] w-[100px]">
      <div className={cn("absolute left-1/2 top-[62px] h-12 w-12 -translate-x-1/2 rotate-45 rounded-br-lg", tone === "gold" ? "bg-gold" : "bg-brand")} />
      <div className={cn("relative h-[100px] w-[100px] overflow-hidden rounded-full border-[5px] bg-brand-soft", tone === "gold" ? "border-gold" : "border-brand")}>
        <img src={src} alt={alt} className="absolute inset-x-0 bottom-0 mx-auto w-[92%]" />
      </div>
    </div>
  );
}

/* 3 — Helper menerima Quest */
const ROUTE = "M440 330 L440 215 L250 215 L250 330 L130 330";
export function SceneAccept({ l, onAccept }: SceneProps & { onAccept: () => void }) {
  const route = useSpan(l, ACCEPT_AT + 0.5, ACCEPT_AT + 1.7);
  const travel = useSpan(l, ACCEPT_AT + 1.8, ACCEPT_AT + 5);
  // Titik belok rute dalam proporsi panjang lintasan (115 + 190 + 115 + 70)
  const stops = [0, 0.235, 0.622, 0.857, 1];
  const x = useTransform(travel, stops, [390, 390, 200, 200, 130]);
  const y = useTransform(travel, stops, [206, 91, 91, 206, 206]);
  const press = useTransform(l, (v) => 1 - 0.08 * Math.max(0, 1 - Math.abs(v - ACCEPT_AT) / 0.16));
  const btnBg = useTransform(l, (v) => (v >= ACCEPT_AT ? "#1B6B3A" : "#F4C430"));
  const btnColor = useTransform(l, (v) => (v >= ACCEPT_AT ? "#FFFFFF" : "#0F3D20"));
  const label = useTransform(l, (v): string => (v >= ACCEPT_AT ? "Quest diterima" : "Terima Quest"));
  const pulse = useTransform(l, (v) => 0.4 + ((v * 0.55) % 1) * 1.9);
  const pulseO = useTransform(l, (v) => (v < ACCEPT_AT ? 0.45 * (1 - ((v * 0.55) % 1)) : 0));
  return (
    <>
      <div className="absolute inset-x-0 bottom-3 top-10 overflow-hidden rounded-[32px] border-[6px] border-white bg-[#DDEFE3] shadow-float">
        <svg viewBox="0 0 560 430" className="h-full w-full" aria-hidden>
          <g fill="#C8E4D1">
            <rect x="20" y="20" width="190" height="160" rx="14" /><rect x="290" y="20" width="250" height="75" rx="14" />
            <rect x="290" y="118" width="110" height="62" rx="14" /><rect x="480" y="118" width="60" height="280" rx="14" />
            <rect x="20" y="250" width="190" height="50" rx="14" /><rect x="290" y="250" width="110" height="150" rx="14" />
            <rect x="20" y="360" width="190" height="50" rx="14" />
          </g>
          <circle cx="345" cy="325" r="34" fill="#A9D5B8" /><circle cx="110" cy="100" r="42" fill="#A9D5B8" />
          <g stroke="#fff" strokeWidth="26" strokeLinecap="round" fill="none">
            <path d="M-10 215 H570 M250 -10 V440 M440 -10 V440 M-10 330 H250" />
          </g>
          <motion.path d={ROUTE} fill="none" stroke="#F4C430" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: route, opacity: route }} />
        </svg>
      </div>
      <motion.div style={{ scale: pulse, opacity: pulseO }} className="absolute left-[50px] top-[270px] h-[120px] w-[120px] rounded-full bg-gold" />
      <Pop l={l} at={0.7} className="left-[60px] top-[246px]"><FacePin src={art.wajahCustomer} alt="Customer" tone="gold" /></Pop>
      <motion.div style={{ x, y }} className="absolute left-0 top-[40px]">
        <Pop l={l} at={1.2} className="static"><FacePin src={art.wajahHelper} alt="Helper" tone="brand" /></Pop>
      </motion.div>
      <Pop l={l} at={2} until={ACCEPT_AT + 1.2} className="right-1 top-[100px]">
        <QuestCard>
          <motion.button
            type="button"
            onClick={onAccept}
            style={{ scale: press, backgroundColor: btnBg, color: btnColor }}
            className="mt-2.5 w-full cursor-pointer rounded-full py-2.5 text-[13px] font-bold"
          >
            <motion.span>{label}</motion.span>
          </motion.button>
        </QuestCard>
      </Pop>
      <Pop l={l} at={ACCEPT_AT + 1.8} className="left-1/2 top-0 -translate-x-1/2"><Bubble icon={MapPin}>Helper menuju lokasimu</Bubble></Pop>
    </>
  );
}

function Spark({ l, i }: SceneProps & { i: number }) {
  const p = useTransform(l, (v) => Math.min(1, Math.max(0, (v - 2.4) / 1.1)));
  const a = (i / 12) * Math.PI * 2;
  const x = useTransform(p, (v) => Math.cos(a) * (60 + 170 * (1 - (1 - v) ** 3)));
  const y = useTransform(p, (v) => Math.sin(a) * (50 + 130 * (1 - (1 - v) ** 3)));
  const opacity = useTransform(p, [0, 0.01, 0.6, 1], [0, 1, 1, 0]);
  return <motion.span style={{ x, y, opacity }} className={cn("absolute left-[240px] top-[250px] h-3 w-3 rounded-full", i % 2 ? "bg-gold" : "bg-brand")} />;
}

/* 4 — Saling membantu: dua sisi bertemu, seperti pada logo */
export function SceneTogether({ l }: SceneProps) {
  const meet = useTransform(l, (v) => {
    const p = Math.min(1, Math.max(0, (v - 0.3) / 2.1));
    return 1 - (1 - p) ** 2.2;
  });
  const leftX = useTransform(meet, [0, 1], [-190, 0]);
  const rightX = useTransform(meet, [0, 1], [190, 0]);
  const bob = (phase: number) => (v: number) =>
    v < 2.4 ? -Math.abs(Math.sin(v * 7 + phase)) * 10 * (1 - Math.min(1, Math.max(0, (v - 1.9) / 0.5))) : -Math.abs(Math.sin((v - 2.4) * 2.4)) * 7;
  const leftY = useTransform(l, bob(0));
  const rightY = useTransform(l, (v) => (v < 2.4 ? bob(1.4)(v) : bob(0)(v)));
  const pop = useTransform(l, (v) => 1 + 0.06 * Math.max(0, 1 - Math.abs(v - 2.55) / 0.25));
  const img = "absolute inset-0 h-full w-full object-contain";
  return (
    <>
      <Shadow className="bottom-0 left-24 w-80" />
      <motion.div style={{ scale: pop }} className="absolute bottom-0 left-[45px] h-[430px] w-[430px] origin-bottom">
        <motion.div style={{ x: leftX, y: leftY }} className="absolute inset-0">
          <img src={art.serahTerima} alt="Customer dan Helper mengangkat kardus bersama" className={img} style={{ clipPath: "inset(0 57.05% 0 0)" }} />
        </motion.div>
        <motion.div style={{ x: rightX, y: rightY }} className="absolute inset-0">
          <img src={art.serahTerima} alt="" className={img} style={{ clipPath: "inset(0 0 0 42.9%)" }} />
        </motion.div>
      </motion.div>
      {Array.from({ length: 12 }, (_, i) => <Spark key={i} l={l} i={i} />)}
      {["Helper tiba di lokasi", "Kardus diangkat berdua", "Kamar baru siap ditempati"].map((t, i) => (
        <Pop key={t} l={l} at={2.7 + i * 1.15} className={["left-0 -top-1", "right-0 top-4", "bottom-[46px] right-0"][i]}>
          <Bubble icon={Check}>{t}</Bubble>
        </Pop>
      ))}
    </>
  );
}

function Coin({ l, i }: SceneProps & { i: number }) {
  const p = useSpan(l, PAY_AT + i * 0.16, PAY_AT + 0.9 + i * 0.16);
  const x = useTransform(p, [0, 1], [130, 390]);
  const y = useTransform(p, (v) => 130 - Math.sin(v * Math.PI) * 110);
  const opacity = useTransform(p, [0, 0.05, 0.92, 1], [0, 1, 1, 0]);
  return (
    <motion.span style={{ x, y, opacity }} className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border-2 border-gold-dark bg-gold text-[11px] font-extrabold text-brand-deep">
      Rp
    </motion.span>
  );
}

function RatingStar({ l, i, rated, onRate }: SceneProps & { i: number; rated: number; onRate: (n: number) => void }) {
  const pop = useTransform(l, (v) => {
    const d = v - (RATE_AT + i * 0.2);
    return d < 0 || d > 0.4 ? 1 : 1 + Math.sin((d / 0.4) * Math.PI) * 0.45;
  });
  const auto = useTransform(l, (v) => (v >= RATE_AT + i * 0.2 ? 1 : 0));
  return (
    <motion.button
      type="button"
      onClick={() => onRate(i + 1)}
      whileHover={{ y: -4 }}
      style={{ scale: pop }}
      aria-label={`Beri ${i + 1} bintang`}
      className="relative h-10 w-10 cursor-pointer"
    >
      <Star className="absolute inset-0 m-auto h-9 w-9 text-line" fill="currentColor" />
      <motion.span style={{ opacity: rated ? (i < rated ? 1 : 0) : auto }} className="absolute inset-0 grid place-items-center">
        <Star className="h-9 w-9 text-gold" fill="currentColor" />
      </motion.span>
    </motion.button>
  );
}

const rateText = ["", "Perlu diperbaiki", "Masih kurang", "Cukup baik", "Mantap", "Luar biasa, makasih!"];

/* 5 — Reward dan rating */
export function SceneReward({ l, rated, onRate }: SceneProps & { rated: number; onRate: (n: number) => void }) {
  const paid = useSpan(l, PAY_AT + 0.8, PAY_AT + 2.1);
  const amount = useTransform(paid, (v) => `Rp ${(Math.round(v * 40) * 1000).toLocaleString("id-ID")}`);
  const hopL = useTransform(l, (v) => -Math.abs(Math.sin(v * 2.2)) * 5);
  const hopR = useTransform(l, (v) => (v > PAY_AT + 0.9 ? -Math.abs(Math.sin(v * 4.2)) * 9 : 0));
  return (
    <>
      <Pop l={l} at={0.5} className="left-0 top-[70px]">
        <div className="relative h-[215px] w-[250px] overflow-hidden rounded-[28px] bg-gold">
          <span className="absolute left-4 top-3.5 text-xs font-bold text-brand-deep">Customer</span>
          <motion.img style={{ y: hopL }} src={art.wajahCustomer} alt="Customer tersenyum" className="absolute -bottom-2 left-1/2 w-[185px] -translate-x-1/2" />
        </div>
      </Pop>
      <Pop l={l} at={0.7} className="right-0 top-[70px]">
        <div className="relative h-[215px] w-[250px] overflow-hidden rounded-[28px] bg-brand">
          <span className="absolute left-4 top-3.5 text-xs font-bold text-white">Helper</span>
          <motion.img style={{ y: hopR }} src={art.wajahHelper} alt="Helper senang menerima reward" className="absolute -bottom-2 left-1/2 w-[185px] -translate-x-1/2" />
        </div>
      </Pop>
      {Array.from({ length: 6 }, (_, i) => <Coin key={i} l={l} i={i} />)}
      <Pop l={l} at={0.9} className="right-0 top-[300px]">
        <div className="w-[250px] rounded-3xl bg-white p-4 shadow-float">
          <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft"><Wallet className="h-4 w-4 text-brand" /> Reward diterima</p>
          <motion.p className="mt-1.5 text-3xl font-extrabold tabular-nums text-brand">{amount}</motion.p>
          <p className="mt-1 text-xs text-ink-soft">Masuk ke dompet Tolongin</p>
        </div>
      </Pop>
      <Pop l={l} at={3} className="left-0 top-[300px]">
        <div className="w-[250px] rounded-3xl bg-white p-4 shadow-float">
          <p className="text-xs font-semibold text-ink-soft">Beri rating untuk Helper</p>
          <div className="mt-1 flex justify-between">
            {[0, 1, 2, 3, 4].map((i) => <RatingStar key={i} l={l} i={i} rated={rated} onRate={onRate} />)}
          </div>
          <p className="mt-1 text-xs font-bold text-brand" aria-live="polite">{rated ? rateText[rated] : "Coba ketuk bintangnya"}</p>
        </div>
      </Pop>
    </>
  );
}
