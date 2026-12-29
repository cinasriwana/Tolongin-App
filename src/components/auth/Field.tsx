import { useId, useState, type InputHTMLAttributes } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string;
  icon: LucideIcon;
  value: string;
  error?: string;
  onValue: (v: string) => void;
  /** Diisi untuk kolom kata sandi yang bisa diperlihatkan */
  onToggleVisible?: (visible: boolean) => void;
};

export function Field({ label, icon: Icon, value, error, onValue, onToggleVisible, type = "text", ...rest }: Props) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const secret = type === "password";

  return (
    <div>
      <div
        className={cn(
          "group relative flex h-14 items-center rounded-2xl border-2 bg-white transition-colors",
          error ? "border-red-600" : "border-line focus-within:border-brand",
        )}
      >
        <Icon aria-hidden className={cn("ml-4 h-5 w-5 shrink-0 transition-colors", error ? "text-red-600" : "text-ink-soft group-focus-within:text-brand")} />
        <div className="relative h-full flex-1">
          <input
            {...rest}
            id={id}
            type={secret && visible ? "text" : type}
            value={value}
            onChange={(e) => onValue(e.target.value)}
            placeholder=" "
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-e` : undefined}
            className="peer h-full w-full rounded-2xl bg-transparent px-3 pt-4 text-base text-ink outline-none"
          />
          <label
            htmlFor={id}
            className="pointer-events-none absolute left-3 top-1.5 text-xs font-semibold text-ink-soft transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-medium peer-focus:top-1.5 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-brand"
          >
            {label}
          </label>
        </div>
        {secret && (
          <button
            type="button"
            onClick={() => { setVisible(!visible); onToggleVisible?.(!visible); }}
            aria-label={visible ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`}
            aria-pressed={visible}
            className="mr-1.5 grid h-11 w-11 cursor-pointer place-items-center rounded-xl text-ink-soft hover:text-brand"
          >
            {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-e`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden px-1 text-[13px] font-medium text-red-700"
          >
            <span className="block pt-1.5">{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
