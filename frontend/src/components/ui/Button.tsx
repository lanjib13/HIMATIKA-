import * as React from "react";
import Link from "next/link";

type Variant =
  | "primary"
  | "outline"
  | "outline-soft"
  | "fill"
  | "fill-white"
  | "filter";

type Size =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "lg-responsive"
  | "xl"
  | "wide"
  | "tall"
  | "pill";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Varian gaya tombol. Default: "primary" (maroon solid, teks putih). */
  variant?: Variant;
  /** Ukuran padding & teks. Pilih sesuai konteks agar konsisten. */
  size?: Size;
  /** Untuk variant="filter": apakah pill sedang aktif. */
  active?: boolean;
  /** Jika diisi, render sebagai <Link> (internal) atau <a> (eksternal). */
  href?: string;
}

const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition select-none";

const VARIANTS: Record<Exclude<Variant, "filter">, string> = {
  primary: "bg-[#630100] text-white hover:bg-[#4A0100]",
  outline: "border border-[#630100] text-[#630100] hover:bg-[#630100]/10",
  "outline-soft":
    "border border-[#630100] bg-white/75 text-[#630100] hover:bg-[#630100]/10",
  fill: "border border-[#630100] text-[#630100] hover:bg-[#630100] hover:text-white",
  "fill-white":
    "border border-[#630100] bg-white text-[#630100] hover:bg-[#630100] hover:text-white",
};

const SIZES: Record<Size, string> = {
  xs: "px-3 py-2.5 text-xs",
  sm: "px-4 py-2.5 text-xs",
  md: "px-5 py-2.5 text-xs",
  lg: "px-6 py-3 text-xs",
  "lg-responsive": "px-6 py-3 text-xs sm:text-sm",
  xl: "px-6 py-3.5 text-xs sm:text-sm",
  wide: "px-6 py-2.5 text-xs",
  tall: "px-5 py-3 text-xs",
  pill: "px-4 py-2 text-xs",
};

export default function Button({
  variant = "primary",
  size = "md",
  active = false,
  href,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const variantClass =
    variant === "filter"
      ? active
        ? "bg-[#630100] text-white shadow-sm"
        : "border border-[#630100]/15 bg-white/75 text-neutral-700 hover:border-[#630100] hover:text-[#630100]"
      : VARIANTS[variant];

  const cls = `${BASE} ${variantClass} ${SIZES[size]} ${className}`.trim();

  if (href !== undefined) {
    const external = /^(https?:|mailto:|tel:)/.test(href);
    if (external) {
      return (
        <a
          href={href}
          className={cls}
          target="_blank"
          rel="noopener noreferrer"
          {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        href={href}
        className={cls}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      className={cls}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
