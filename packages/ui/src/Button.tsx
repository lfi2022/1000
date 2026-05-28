import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  icon?: ReactNode;
};

const variants = {
  primary: "bg-[#00d5ff] text-[#03101d] shadow-[0_0_22px_rgba(0,213,255,0.35)] hover:bg-[#5be7ff]",
  secondary: "bg-[#101a31] text-white shadow-sm ring-1 ring-[#2b7cff]/60 hover:bg-[#162548]",
  danger: "bg-[#ff3d2e] text-white shadow-[0_0_22px_rgba(255,61,46,0.3)] hover:bg-[#ff675b]",
  ghost: "bg-transparent text-[#cfe8ff] ring-1 ring-white/15 hover:bg-white/10",
};

export function Button({ variant = "primary", icon, className = "", children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-black uppercase tracking-normal transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
