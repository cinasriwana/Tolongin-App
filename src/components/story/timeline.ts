import { useTransform, type MotionValue } from "framer-motion";

export const SCENES = [
  { label: "Kesulitan", dur: 7, title: ["Semua", "sendirian."], body: "Hari pindahan kamar, kardus menumpuk, kelas sebentar lagi mulai, dan semua teman sedang sibuk." },
  { label: "Buat Quest", dur: 9, title: ["Tinggal", "buat Quest."], body: "Customer menulis kebutuhannya di Tolongin, menentukan lokasi, lalu memasang reward." },
  { label: "Diterima", dur: 9, title: ["Helper terdekat", "menerima."], body: "Quest muncul di layar mahasiswa terverifikasi di sekitar. Satu ketukan, dan Helper langsung berangkat." },
  { label: "Saling bantu", dur: 8, title: ["Berat jadi", "ringan."], body: "Customer dan Helper bertemu dan mengangkat kardus bersama. Selesai jauh lebih cepat." },
  { label: "Reward", dur: 9, title: ["Dibantu,", "lalu membantu."], body: "Helper menerima reward, Customer memberi rating. Besok peranmu bisa bertukar, cukup dengan satu akun." },
] as const;

export const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((s, x) => s + x.dur, 0));
export const TOTAL = SCENES.reduce((s, x) => s + x.dur, 0);

/** Waktu (detik lokal scene) saat aksi utama terjadi. */
export const CREATE_AT = 5.4;
export const ACCEPT_AT = 3.4;
export const PAY_AT = 1.2;
export const RATE_AT = 3.8;

export const sceneAt = (t: number) => {
  for (let i = STARTS.length - 1; i >= 0; i--) if (t >= STARTS[i]) return i;
  return 0;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const outBack = (v: number) => 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2;

/** Posisi kamera dalam satuan scene, dengan perjalanan halus di setiap pergantian. */
export function cameraAt(t: number, snap: boolean) {
  const i = sceneAt(t);
  if (snap || i === 0) return i;
  return i - 1 + smooth(clamp01((t - STARTS[i]) / 1.1));
}

/** Progres 0..1 antara dua waktu. */
export function useSpan(l: MotionValue<number>, from: number, to: number) {
  return useTransform(l, (v) => smooth(clamp01((v - from) / (to - from))));
}

/** Gaya muncul dengan sedikit pantulan, sepenuhnya diturunkan dari timeline. */
export function usePop(l: MotionValue<number>, at: number, until = Infinity) {
  const p = useTransform(l, (v) => clamp01((v - at) / 0.5) * (1 - clamp01((v - until) / 0.3)));
  return {
    opacity: useTransform(p, (v) => Math.min(1, v * 2.5)),
    scale: useTransform(p, (v) => 0.7 + 0.3 * outBack(v)),
    y: useTransform(p, (v) => (1 - v) * 18),
  };
}
