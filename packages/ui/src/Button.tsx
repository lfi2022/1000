import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  icon?: ReactNode;
};

const variants = {
  primary: "bg-[#2f8f5b] text-white shadow-sm hover:bg-[#28794e]",
  secondary: "bg-[#fff8ea] text-[#3b2a1b] shadow-sm ring-1 ring-[#e4cfa5] hover:bg-[#fff1d4]",
  danger: "bg-[#d95d4f] text-white shadow-sm hover:bg-[#bf4f43]",
  ghost: "bg-transparent text-[#4a3725] hover:bg-[#f1dfbd]",
};

export function Button({ className = "", variant = "primary", icon, children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
