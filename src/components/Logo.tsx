import { cn } from "../lib/cn";
// Satu-satunya sumber logo. Ganti file ini untuk memperbarui logo di seluruh
// website, termasuk favicon dan loading screen (index.html memakai file yang sama).
import logo from "../assets/logo.png";

/** Simbol logo saja, selalu persegi sehingga tidak pernah terdistorsi. */
export function LogoMark({ className, alt = "Logo Tolongin" }: { className?: string; alt?: string }) {
  return (
    <img
      src={logo}
      alt={alt}
      width={512}
      height={512}
      draggable={false}
      className={cn("aspect-square shrink-0 rounded-[24%] object-cover", className)}
    />
  );
}

export function Logo({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "light";
}) {
  const light = variant === "light";
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <LogoMark alt="" className={cn("h-10 w-10", light && "ring-1 ring-white/20")} />
      <span className={cn("font-display font-extrabold text-xl tracking-tight", light ? "text-white" : "text-ink")}>
        Tolongin
      </span>
    </div>
  );
}
