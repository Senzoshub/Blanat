"use client";

import * as React from "react";
import clsx from "clsx";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default"|"ghost"|"outline" };

export function Button({ className, variant="default", ...props }: Props) {
  const base = "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2";
  const variants = {
    default: "bg-brand-blue/80 hover:bg-brand-blue text-white focus-visible:ring-brand-gold",
    ghost: "bg-transparent hover:bg-white/5 text-white",
    outline: "border border-white/10 hover:bg-white/5"
  };
  return <button className={clsx(base, variants[variant], className)} {...props} />;
}

export default Button;