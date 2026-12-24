import React from "react";
import { ArrowRight } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "frost" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  withIcon?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  withIcon = false,
  className = "",
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center rounded-lg font-medium transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] cursor-pointer";

  const variants = {
    primary: "bg-accent hover:bg-accent-hover text-white border border-transparent",
    secondary:
      "bg-surface hover:bg-subtle text-ink border border-rule",
    outline:
      "bg-transparent border border-accent text-accent hover:bg-accent-soft",
    frost:
      "bg-frost hover:bg-frost-border/50 text-frost-ink border border-frost-border",
    ghost: "bg-transparent hover:bg-subtle text-muted hover:text-ink border border-transparent",
  };

  const sizes = {
    sm: "px-3.5 py-2 text-xs gap-1.5",
    md: "px-5 py-2.5 text-sm gap-2",
    lg: "px-7 py-3.5 text-sm gap-2",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {children}
        {withIcon && <ArrowRight size={16} />}
      </span>
    </button>
  );
};

export default Button;
