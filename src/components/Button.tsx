import type { ReactElement, ButtonHTMLAttributes } from "react";
import { SpinnerCircular } from 'spinners-react';

interface IButton extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  text?: string;
  onClick?: (() => void) | (() => Promise<void>);
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onlyYellow?: boolean;
  endIcon?: ReactElement | null;
  curve?: "rounded-md" | "rounded-full" | "rounded-lg" | "rounded-xl";
  startIcon?: ReactElement | null;
  padding?: string;
  loading?: boolean;
  loadingText?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
}

const Button = ({
  text = "",
  className = "",
  onClick = () => {},
  type = "button",
  disabled = false,
  onlyYellow = true,
  endIcon = null,
  curve = "rounded-xl",
  startIcon = null,
  padding = "px-4 py-2.5",
  loading = false,
  loadingText = "Loading...",
  variant,
  ...props
}: IButton) => {
  let variantStyles = "";

  if (variant === "outline") {
    variantStyles = "bg-transparent border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800";
  } else if (variant === "ghost") {
    variantStyles = "bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800";
  } else if (variant === "danger") {
    variantStyles = "bg-red-500 hover:bg-red-600 text-white shadow-sm hover:shadow-red-500/20";
  } else if (variant === "secondary") {
    variantStyles = "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700";
  } else if (onlyYellow) {
    variantStyles = "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-semibold shadow-md hover:shadow-lg hover:shadow-amber-500/20";
  } else {
    variantStyles = "text-gray-800 dark:text-gray-200";
  }

  const baseStyles = `inline-flex items-center justify-center font-medium transition-all duration-200 
    disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed
    active:scale-[0.98] select-none text-sm`;

  return (
    <button
      type={type}
      className={`${baseStyles} ${padding} ${curve} ${variantStyles} ${className}`}
      disabled={disabled || loading}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      {...props}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2">
          <SpinnerCircular size={18} thickness={120} speed={120} color="currentColor" secondaryColor="rgba(255,255,255,0.2)" />
          {loadingText && <span className="text-xs sm:text-sm font-medium">{loadingText}</span>}
        </div>
      ) : text ? (
        <div className="flex items-center justify-center gap-2 w-full">
          {startIcon && <span className="flex-shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5">{startIcon}</span>}
          <span className="whitespace-nowrap truncate">{text}</span>
          {endIcon && <span className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">{endIcon}</span>}
        </div>
      ) : (
        <>
          {startIcon}
          {endIcon}
        </>
      )}
    </button>
  );
};

export default Button;
